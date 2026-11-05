// Interpretador mínimo de MicroScript v2 (microStudio), compilando AST -> closures.
// Cobre o subconjunto usado por "A Última Jornada".

type Tok = { t: string; v: any; line: number; file: string };
type Env = any;
type Sig = undefined | typeof BREAK | typeof CONTINUE | { ret: any };
type Stmt = ((e: Env) => Sig) & { line?: number; file?: string };
type Expr = (e: Env) => any;

const BREAK = { b: 1 } as const;
const CONTINUE = { c: 1 } as const;
const KEYWORDS = new Set([
  "if", "then", "elsif", "elseif", "else", "end", "for", "to", "by", "in", "while", "do", "function",
  "return", "break", "continue", "local", "and", "or", "not", "null", "true", "false", "var",
]);

export class MSError extends Error {
  file = "";
  line = 0;
  constructor(msg: string, file = "", line = 0) {
    super(msg);
    this.file = file;
    this.line = line;
  }
}

// ---------------- Lexer ----------------
function lex(src: string, file: string): Tok[] {
  const out: Tok[] = [];
  let i = 0, line = 1, depth = 0;
  const push = (t: string, v: any) => out.push({ t, v, line, file });
  while (i < src.length) {
    const c = src[i];
    if (c === "\n") {
      if (depth <= 0) push("nl", null);
      line++; i++; continue;
    }
    if (c === " " || c === "\t" || c === "\r") { i++; continue; }
    if (c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (c === '"') {
      let s = ""; i++;
      while (i < src.length && src[i] !== '"') {
        if (src[i] === "\\" && i + 1 < src.length) {
          const n = src[i + 1];
          s += n === "n" ? "\n" : n === "t" ? "\t" : n; i += 2;
        } else { if (src[i] === "\n") line++; s += src[i++]; }
      }
      i++; push("str", s); continue;
    }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] || ""))) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) {
        if (src[j] === "." && !/[0-9]/.test(src[j + 1] || "")) break;
        j++;
      }
      push("num", parseFloat(src.slice(i, j))); i = j; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
      const w = src.slice(i, j);
      push(KEYWORDS.has(w) ? w : "id", w); i = j; continue;
    }
    const two = src.substr(i, 2);
    if (["==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "^="].includes(two)) { push("op", two); i += 2; continue; }
    if ("+-*/%^<>=()[]{},.:".includes(c)) {
      if (c === "(" || c === "[" || c === "{") depth++;
      if (c === ")" || c === "]" || c === "}") depth--;
      push("op", c); i++; continue;
    }
    throw new MSError(`Caractere inesperado '${c}'`, file, line);
  }
  push("nl", null); push("eof", null);
  return out;
}

// ---------------- Helpers de valor ----------------
export const truthy = (v: any) => v !== null && v !== undefined && v !== 0 && v !== false && v === v;
const toStr = (v: any): string => {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(+v.toFixed(10)).replace(/\.?0+$/, "") || "0";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (Array.isArray(v)) return "[" + v.map(toStr).join(",") + "]";
  if (typeof v === "function") return "<function>";
  if (typeof v === "object") return "{" + Object.keys(v).map(k => k + ":" + toStr(v[k])).join(",") + "}";
  return String(v);
};
const toNum = (v: any): number => {
  if (typeof v === "number") return v;
  if (v === true) return 1;
  if (v === false || v === null || v === undefined) return 0;
  if (typeof v === "string") { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
  return 0;
};
const looseEq = (a: any, b: any) => {
  if (a === b) return true;
  if (a == null || b == null) return a == null && b == null;
  if (typeof a === "boolean" || typeof b === "boolean") return toNum(a) === toNum(b) && typeof a !== "string" && typeof b !== "string";
  return false;
};
const add = (a: any, b: any) => {
  if (typeof a === "number" && typeof b === "number") return a + b;
  if (typeof a === "string" || typeof b === "string") return toStr(a) + toStr(b);
  if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
  return toNum(a) + toNum(b);
};
const mul = (a: any, b: any) => {
  if (typeof a === "string" && typeof b === "number" && isNaN(parseFloat(a))) return a.repeat(Math.max(0, b | 0));
  return toNum(a) * toNum(b);
};

const stringMethods: Record<string, (s: string, ...a: any[]) => any> = {
  substring: (s, a, b) => s.substring(toNum(a), b === undefined ? undefined : toNum(b)),
  indexOf: (s, x) => s.indexOf(toStr(x)),
  startsWith: (s, x) => s.startsWith(toStr(x)),
  endsWith: (s, x) => s.endsWith(toStr(x)),
  toUpperCase: s => s.toUpperCase(),
  toLowerCase: s => s.toLowerCase(),
  split: (s, d) => s.split(toStr(d)),
  replace: (s, a, b) => s.split(toStr(a)).join(toStr(b)),
  contains: (s, x) => s.includes(toStr(x)),
  trim: s => s.trim(),
  charAt: (s, i) => s.charAt(toNum(i)),
  charCodeAt: (s, i) => s.charCodeAt(toNum(i)),
};
const listMethods: Record<string, (l: any[], ...a: any[]) => any> = {
  push: (l, v) => { l.push(v); return v; },
  pop: l => { const v = l.pop(); return v === undefined ? null : v; },
  shift: l => { const v = l.shift(); return v === undefined ? null : v; },
  unshift: (l, v) => { l.unshift(v); return v; },
  indexOf: (l, v) => l.findIndex(x => looseEq(x, v)),
  contains: (l, v) => l.some(x => looseEq(x, v)),
  insert: (l, v, i) => { l.splice(i === undefined ? 0 : toNum(i), 0, v); return v; },
  insertAt: (l, i, v) => { l.splice(toNum(i), 0, v); return v; },
  removeAt: (l, i) => { const r = l.splice(toNum(i), 1); return r.length ? r[0] : null; },
  remove: (l, i) => { const r = l.splice(toNum(i), 1); return r.length ? r[0] : null; },
  removeElement: (l, v) => { const i = l.findIndex(x => looseEq(x, v)); if (i >= 0) l.splice(i, 1); return i >= 0 ? 1 : 0; },
  join: (l, d) => l.map(toStr).join(d === undefined ? "" : toStr(d)),
  slice: (l, a, b) => l.slice(toNum(a), b === undefined ? undefined : toNum(b)),
  concat: (l, o) => l.concat(o),
  reverse: l => l.reverse(),
  sortList: l => l.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
  sort: (l, f) => l.sort(typeof f === "function" ? (a, b) => toNum(f(a, b)) : (a, b) => (a < b ? -1 : a > b ? 1 : 0)),
  clone: l => l.slice(),
};

export function getProp(o: any, name: any): any {
  if (o === null || o === undefined) return null;
  if (typeof o === "string") {
    if (name === "length") return o.length;
    const m = stringMethods[name];
    if (m) return (...a: any[]) => m(o, ...a);
    return null;
  }
  if (Array.isArray(o)) {
    if (name === "length") return o.length;
    if (typeof name === "number") { const v = o[name]; return v === undefined ? null : v; }
    const m = listMethods[name];
    if (m) return (...a: any[]) => m(o, ...a);
    return null;
  }
  if (typeof o === "object") {
    const v = o[name];
    return v === undefined ? null : v;
  }
  return null;
}
function setProp(o: any, name: any, v: any) {
  if (o === null || o === undefined) throw new MSError("Atribuição em valor null");
  if (Array.isArray(o) && typeof name === "number") { o[name] = v; return; }
  if (typeof o === "object") { o[name] = v; return; }
  throw new MSError("Não é possível atribuir propriedade");
}

// ---------------- Parser/Compiler ----------------
class Parser {
  p = 0;
  constructor(private toks: Tok[]) {}
  get cur() { return this.toks[this.p]; }
  err(msg: string): never { throw new MSError(msg, this.cur.file, this.cur.line); }
  isOp(v: string) { return this.cur.t === "op" && this.cur.v === v; }
  eatOp(v: string) { if (!this.isOp(v)) this.err(`Esperado '${v}'`); this.p++; }
  eat(t: string) { if (this.cur.t !== t) this.err(`Esperado '${t}', encontrado '${this.cur.v ?? this.cur.t}'`); return this.toks[this.p++]; }
  skipNl() { while (this.cur.t === "nl") this.p++; }

  program(): Stmt[] {
    const out: Stmt[] = [];
    this.skipNl();
    while (this.cur.t !== "eof") { out.push(this.statement()); this.skipNl(); }
    return out;
  }
  block(...stops: string[]): Stmt[] {
    const out: Stmt[] = [];
    this.skipNl();
    while (!stops.includes(this.cur.t)) {
      if (this.cur.t === "eof") this.err("Fim de arquivo inesperado (falta 'end'?)");
      out.push(this.statement()); this.skipNl();
    }
    return out;
  }

  statement(): Stmt {
    const tk = this.cur, line = tk.line;
    const s = this.statement0();
    s.line = line;
    s.file = tk.file;
    return s;
  }
  statement0(): Stmt {
    const tk = this.cur;
    switch (tk.t) {
      case "if": return this.ifStmt();
      case "for": return this.forStmt();
      case "while": {
        this.p++;
        const cond = this.expr();
        if (this.cur.t === "do") this.p++;
        const body = this.block("end"); this.p++;
        const run = runBlock(body);
        return e => {
          while (truthy(cond(e))) {
            const r = run(e);
            if (r === BREAK) break;
            if (r && r !== CONTINUE) return r;
          }
        };
      }
      case "return": {
        this.p++;
        if (["nl", "end", "else", "elsif", "elseif", "eof"].includes(this.cur.t)) return () => ({ ret: null });
        const x = this.expr();
        return e => ({ ret: x(e) });
      }
      case "break": this.p++; return () => BREAK;
      case "continue": this.p++; return () => CONTINUE;
      case "local": case "var": {
        this.p++;
        const name = this.eat("id").v;
        if (this.isOp("=")) { this.p++; const x = this.expr(); return e => { e[name] = x(e); }; }
        return e => { e[name] = null; };
      }
    }
    // atribuição ou chamada
    const target = this.postfix();
    if (this.cur.t === "op" && ["=", "+=", "-=", "*=", "/=", "%=", "^="].includes(this.cur.v)) {
      const op = this.cur.v; this.p++;
      const rhs = this.expr();
      return this.assignment(target, op, rhs);
    }
    // identificador solto que seja função -> chama
    if (target.kind === "id") {
      const get = target.fn, nm = target.name;
      return e => { const v = get(e); if (typeof v === "function") v(); else if (v === null && false) throw new MSError(nm); };
    }
    const f = target.fn;
    return e => { f(e); };
  }

  assignment(target: Node, op: string, rhs: Expr): Stmt {
    const combine = (a: any, b: any) => {
      switch (op) {
        case "+=": return add(a, b);
        case "-=": return toNum(a) - toNum(b);
        case "*=": return mul(a, b);
        case "/=": return toNum(a) / toNum(b);
        case "%=": return toNum(a) % toNum(b);
        case "^=": return Math.pow(toNum(a), toNum(b));
      }
    };
    const simple = op === "=";
    if (target.kind === "id") {
      const name = target.name;
      return e => {
        const v = simple ? rhs(e) : combine(target.fn(e), rhs(e));
        let s = e;
        while (s && !Object.prototype.hasOwnProperty.call(s, name)) s = Object.getPrototypeOf(s);
        (s || GLOBAL_OF(e))[name] = v;
      };
    }
    if (target.kind === "prop") {
      const obj = target.obj!, key = target.key!;
      return e => {
        const o = obj(e), k = key(e);
        setProp(o, k, simple ? rhs(e) : combine(getProp(o, k), rhs(e)));
      };
    }
    this.err("Alvo de atribuição inválido");
  }

  ifStmt(): Stmt {
    this.p++; // if
    const branches: { c: Expr; b: (e: Env) => Sig }[] = [];
    let cond = this.expr(); this.eat("then");
    let body = runBlock(this.block("elsif", "elseif", "else", "end"));
    branches.push({ c: cond, b: body });
    let els: ((e: Env) => Sig) | null = null;
    for (;;) {
      if (this.cur.t === "elsif" || this.cur.t === "elseif") {
        this.p++; cond = this.expr(); this.eat("then");
        body = runBlock(this.block("elsif", "elseif", "else", "end"));
        branches.push({ c: cond, b: body });
      } else if (this.cur.t === "else") {
        this.p++; els = runBlock(this.block("end"));
      } else { this.eat("end"); break; }
    }
    return e => {
      for (let i = 0; i < branches.length; i++) if (truthy(branches[i].c(e))) return branches[i].b(e);
      if (els) return els(e);
    };
  }

  forStmt(): Stmt {
    this.p++; // for
    const name = this.eat("id").v;
    if (this.cur.t === "in") {
      this.p++;
      const it = this.expr();
      if (this.cur.t === "do") this.p++;
      const body = runBlock(this.block("end")); this.p++;
      return e => {
        let coll = it(e);
        if (coll === null || coll === undefined) return;
        const items = Array.isArray(coll) ? coll.slice() : typeof coll === "string" ? coll.split("") : Object.keys(coll);
        for (const v of items) {
          e[name] = v;
          const r = body(e);
          if (r === BREAK) break;
          if (r && r !== CONTINUE) return r;
        }
      };
    }
    this.eatOp("=");
    const from = this.expr(); this.eat("to");
    const to = this.expr();
    let by: Expr | null = null;
    if (this.cur.t === "by") { this.p++; by = this.expr(); }
    if (this.cur.t === "do") this.p++;
    const body = runBlock(this.block("end")); this.p++;
    return e => {
      const a = toNum(from(e)), b = toNum(to(e)), st = by ? toNum(by(e)) : (a <= b ? 1 : -1);
      if (st === 0) return;
      for (let i = a; st > 0 ? i <= b : i >= b; i += st) {
        e[name] = i;
        const r = body(e);
        if (r === BREAK) break;
        if (r && r !== CONTINUE) return r;
      }
    };
  }

  // ---- expressões ----
  expr(): Expr { return this.orExpr(); }
  skipNlAfterOp() { this.skipNl(); }
  orExpr(): Expr {
    let l = this.andExpr();
    while (this.cur.t === "or") { this.p++; this.skipNl(); const r = this.andExpr(); const a = l; l = e => { const v = a(e); return truthy(v) ? v : r(e); }; }
    return l;
  }
  andExpr(): Expr {
    let l = this.notExpr();
    while (this.cur.t === "and") { this.p++; this.skipNl(); const r = this.notExpr(); const a = l; l = e => { const v = a(e); return truthy(v) ? r(e) : v; }; }
    return l;
  }
  notExpr(): Expr {
    if (this.cur.t === "not") { this.p++; const x = this.notExpr(); return e => !truthy(x(e)); }
    return this.cmpExpr();
  }
  cmpExpr(): Expr {
    let l = this.addExpr();
    while (this.cur.t === "op" && ["==", "!=", "<", ">", "<=", ">="].includes(this.cur.v)) {
      const op = this.cur.v; this.p++; this.skipNl();
      const r = this.addExpr(), a = l;
      switch (op) {
        case "==": l = e => looseEq(a(e), r(e)); break;
        case "!=": l = e => !looseEq(a(e), r(e)); break;
        case "<": l = e => cmp(a(e), r(e)) < 0; break;
        case ">": l = e => cmp(a(e), r(e)) > 0; break;
        case "<=": l = e => cmp(a(e), r(e)) <= 0; break;
        case ">=": l = e => cmp(a(e), r(e)) >= 0; break;
      }
    }
    return l;
  }
  addExpr(): Expr {
    let l = this.mulExpr();
    while (this.cur.t === "op" && (this.cur.v === "+" || this.cur.v === "-")) {
      const op = this.cur.v; this.p++; this.skipNl();
      const r = this.mulExpr(), a = l;
      l = op === "+" ? e => add(a(e), r(e)) : e => toNum(a(e)) - toNum(r(e));
    }
    return l;
  }
  mulExpr(): Expr {
    let l = this.unary();
    while (this.cur.t === "op" && (this.cur.v === "*" || this.cur.v === "/" || this.cur.v === "%")) {
      const op = this.cur.v; this.p++; this.skipNl();
      const r = this.unary(), a = l;
      l = op === "*" ? e => mul(a(e), r(e)) : op === "/" ? e => toNum(a(e)) / toNum(r(e)) : e => toNum(a(e)) % toNum(r(e));
    }
    return l;
  }
  unary(): Expr {
    if (this.isOp("-")) { this.p++; const x = this.unary(); return e => -toNum(x(e)); }
    if (this.isOp("+")) { this.p++; return this.unary(); }
    return this.power();
  }
  power(): Expr {
    const l = this.postfix().fn;
    if (this.isOp("^")) { this.p++; const r = this.unary(); return e => Math.pow(toNum(l(e)), toNum(r(e))); }
    return l;
  }

  postfix(): Node {
    let n = this.primary();
    for (;;) {
      if (this.isOp("(")) {
        this.p++;
        const args: Expr[] = [];
        while (!this.isOp(")")) { args.push(this.expr()); if (this.isOp(",")) this.p++; else break; }
        this.eatOp(")");
        const f = n, fn = f.fn;
        let call: Expr;
        if (f.kind === "prop") {
          const obj = f.obj!, key = f.key!;
          call = e => {
            const o = obj(e), k = key(e);
            const m = getProp(o, k);
            if (typeof m !== "function") throw new MSError(`'${toStr(k)}' não é uma função`);
            const a = new Array(args.length);
            for (let i = 0; i < args.length; i++) a[i] = args[i](e);
            return m.apply(o, a);
          };
        } else {
          const nm = f.name || "(expr)";
          call = e => {
            const m = fn(e);
            if (typeof m !== "function") throw new MSError(`'${nm}' não é uma função`);
            const a = new Array(args.length);
            for (let i = 0; i < args.length; i++) a[i] = args[i](e);
            return m(...a);
          };
        }
        n = { kind: "call", fn: call };
      } else if (this.isOp(".")) {
        this.p++;
        const t = this.cur;
        if (t.t !== "id" && !KEYWORDS.has(String(t.v))) this.err("Nome esperado após '.'");
        this.p++;
        const name = t.v, o = n.fn;
        n = { kind: "prop", fn: e => getProp(o(e), name), obj: o, key: () => name };
      } else if (this.isOp("[")) {
        this.p++;
        const idx = this.expr(); this.eatOp("]");
        const o = n.fn;
        n = { kind: "prop", fn: e => getProp(o(e), idx(e)), obj: o, key: idx };
      } else break;
    }
    return n;
  }

  primary(): Node {
    const t = this.cur;
    switch (t.t) {
      case "num": this.p++; return { kind: "lit", fn: () => t.v };
      case "str": this.p++; return { kind: "lit", fn: () => t.v };
      case "null": this.p++; return { kind: "lit", fn: () => null };
      case "true": this.p++; return { kind: "lit", fn: () => 1 };
      case "false": this.p++; return { kind: "lit", fn: () => 0 };
      case "id": {
        this.p++;
        const name = t.v;
        return { kind: "id", name, fn: e => { const v = e[name]; return v === undefined ? null : v; } };
      }
      case "function": return { kind: "fn", fn: this.funcExpr() };
      case "op":
        if (t.v === "(") { this.p++; const x = this.expr(); this.eatOp(")"); return { kind: "paren", fn: x }; }
        if (t.v === "[") {
          this.p++;
          const items: Expr[] = [];
          while (!this.isOp("]")) { items.push(this.expr()); if (this.isOp(",")) this.p++; else break; }
          this.eatOp("]");
          return { kind: "list", fn: e => items.map(i => i(e)) };
        }
        if (t.v === "{") {
          this.p++;
          const ents: [string, Expr][] = [];
          while (!this.isOp("}")) {
            const k = this.cur; this.p++;
            this.eatOp(":");
            ents.push([String(k.v), this.expr()]);
            if (this.isOp(",")) this.p++; else break;
          }
          this.eatOp("}");
          return { kind: "obj", fn: e => { const o: any = {}; for (const [k, v] of ents) o[k] = v(e); return o; } };
        }
    }
    this.err(`Expressão inesperada '${t.v ?? t.t}'`);
  }

  funcExpr(): Expr {
    this.p++; // function
    const params: { name: string; def: Expr | null }[] = [];
    if (this.isOp("(")) {
      this.p++;
      while (!this.isOp(")")) {
        const n = this.eat("id").v;
        let def: Expr | null = null;
        if (this.isOp("=")) { this.p++; def = this.expr(); }
        params.push({ name: n, def });
        if (this.isOp(",")) this.p++; else break;
      }
      this.eatOp(")");
    }
    const body = runBlock(this.block("end")); this.p++;
    return env => (...args: any[]) => {
      const e = Object.create(env);
      for (let i = 0; i < params.length; i++) {
        let v = args[i];
        if ((v === undefined || v === null) && params[i].def) v = params[i].def!(e);
        e[params[i].name] = v === undefined ? null : v;
      }
      const r = body(e);
      return r && (r as any).ret !== undefined ? (r as any).ret : null;
    };
  }
}

type Node = { kind: string; fn: Expr; name?: string; obj?: Expr; key?: Expr };

const cmp = (a: any, b: any) => {
  if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
  const x = toNum(a), y = toNum(b);
  return x < y ? -1 : x > y ? 1 : x === y ? 0 : NaN;
};

function runBlock(stmts: Stmt[]): (e: Env) => Sig {
  const n = stmts.length;
  return e => {
    let i = 0;
    try {
      for (; i < n; i++) {
        const r = stmts[i](e);
        if (r !== undefined) return r;
      }
    } catch (err: any) {
      if (err instanceof MSError && !err.line) { err.line = stmts[i].line || 0; err.file = stmts[i].file || ""; }
      throw err;
    }
  };
}

const GLOBALS = new WeakMap<object, any>();
function GLOBAL_OF(e: any) {
  let s = e;
  for (;;) { const p = Object.getPrototypeOf(s); if (p === null || p === Object.prototype) return s; s = p; }
}

/** Interpretador: carrega arquivos em ordem e executa no escopo global. */
export class Interpreter {
  global: any = Object.create(null);
  constructor(builtins: Record<string, any>) {
    for (const k of Object.keys(builtins)) this.global[k] = builtins[k];
    GLOBALS.set(this.global, true);
  }
  load(file: string, src: string) {
    const toks = lex(src, file);
    const prog = new Parser(toks).program();
    const run = runBlock(prog);
    try { run(this.global); } catch (err: any) {
      if (err instanceof MSError && !err.file) err.file = file;
      throw err;
    }
  }
  call(name: string) {
    const f = this.global[name];
    if (typeof f === "function") return f();
  }
}
