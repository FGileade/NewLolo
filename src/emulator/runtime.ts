// Runtime do emulador microStudio: canvas, input, áudio, storage e carga do projeto.
import { Interpreter, MSError } from "./microscript";

export type EmuOptions = {
  canvas: HTMLCanvasElement;
  base?: string; // URL base do projeto (ex: /jornada/)
  width: number;
  height: number;
  onError?: (msg: string) => void;
  onLog?: (msg: string) => void;
};

const zeroProxy = (obj: Record<string, any>) =>
  new Proxy(obj, { get: (t, k) => (typeof k === "string" && !(k in t) ? 0 : (t as any)[k]) });

const KEYMAP: Record<string, string> = {
  Enter: "ENTER", Escape: "ESCAPE", Space: "SPACE", ArrowUp: "UP", ArrowDown: "DOWN", ArrowLeft: "LEFT", ArrowRight: "RIGHT",
  Backspace: "BACKSPACE", Tab: "TAB", ShiftLeft: "SHIFT", ShiftRight: "SHIFT", ControlLeft: "CTRL", ControlRight: "CTRL",
};
function keyName(e: KeyboardEvent): string | null {
  if (KEYMAP[e.code]) return KEYMAP[e.code];
  if (/^Key[A-Z]$/.test(e.code)) return e.code.slice(3);
  if (/^Digit[0-9]$/.test(e.code)) return e.code.slice(5);
  return null;
}

// ---- Áudio: "square volume 20 tempo 280 duration 60 span 55 loop 0 C4 E4 end" ----
const NOTE_BASE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function noteFreq(tok: string): number | null {
  const m = /^([A-G])([#b]?)(\d)$/.exec(tok);
  if (!m) return null;
  const semis = NOTE_BASE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (parseInt(m[3]) + 1) * 12;
  return 440 * Math.pow(2, (semis - 69) / 12);
}

class Beeper {
  ctx: AudioContext | null = null;
  timers: number[] = [];
  gain: GainNode | null = null;
  ensure() {
    if (!this.ctx) {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.gain = this.ctx!.createGain();
      this.gain.gain.value = 0.25;
      this.gain.connect(this.ctx!.destination);
    }
    if (this.ctx!.state === "suspended") this.ctx!.resume().catch(() => {});
    return this.ctx;
  }
  cancel() { this.timers.forEach(clearTimeout); this.timers = []; }
  beep(spec: string) {
    const ctx = this.ensure();
    if (!ctx) return;
    const toks = String(spec).trim().split(/\s+/);
    let wave: OscillatorType = "square", volume = 50, tempo = 120, duration = 0, span = 0, loop: number | null = null;
    const notes: string[] = [];
    let inLoop = false;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t === "sine" || t === "square" || t === "triangle") wave = t;
      else if (t === "saw") wave = "sawtooth";
      else if (t === "noise") wave = "sawtooth";
      else if (t === "volume") volume = parseFloat(toks[++i]);
      else if (t === "tempo") tempo = parseFloat(toks[++i]);
      else if (t === "duration") duration = parseFloat(toks[++i]);
      else if (t === "span") span = parseFloat(toks[++i]);
      else if (t === "loop") { loop = parseFloat(toks[++i]); inLoop = true; }
      else if (t === "end") inLoop = false;
      else if (noteFreq(t) !== null || /^\d+$/.test(t) || t === "R") notes.push(t);
    }
    void inLoop;
    const step = 60000 / (tempo || 120);
    const noteMs = duration || step;
    const vol = Math.max(0, Math.min(100, volume)) / 100;
    const playNote = (freq: number, when: number) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = wave; o.frequency.value = freq;
      const len = noteMs / 1000, rel = Math.max(0.02, (span || noteMs) / 1000);
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(vol, when + 0.005);
      g.gain.linearRampToValueAtTime(0.0001, when + Math.min(len, rel) + 0.01);
      o.connect(g); g.connect(this.gain!);
      o.start(when); o.stop(when + len + 0.05);
    };
    const playSeq = () => {
      const t0 = ctx.currentTime + 0.01;
      notes.forEach((n, i) => { const f = noteFreq(n); if (f) playNote(f, t0 + (i * step) / 1000); });
      return notes.length * step;
    };
    if (!notes.length) return;
    const total = playSeq();
    if (loop !== null) {
      const again = () => { const id = window.setTimeout(() => { playSeq(); again(); }, total); this.timers.push(id); };
      again();
    }
  }
}

export class Emulator {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  W: number; H: number;
  interp!: Interpreter;
  images = new Map<string, HTMLImageElement>();
  base: string;
  beeper = new Beeper();
  running = false;
  raf = 0;
  frame = 0;
  errors: string[] = [];
  onError: (m: string) => void;
  onLog: (m: string) => void;
  // input
  held = new Set<string>();
  pressed = new Set<string>();
  keyboardObj: any; keyboardPress: any;
  touchObj: any;
  pointers = new Map<number, { x: number; y: number }>();
  touchPressed = false;
  // screen state
  tx = 0; ty = 0; alpha = 1; lineW = 1;
  storageKey = "emu_jornada_";
  cleanup: (() => void)[] = [];
  private acc = 0; private last = 0;

  constructor(o: EmuOptions) {
    this.canvas = o.canvas;
    this.base = o.base || "/jornada/";
    this.W = o.width; this.H = o.height;
    this.onError = o.onError || (() => {});
    this.onLog = o.onLog || (() => {});
    this.ctx = this.canvas.getContext("2d")!;
    this.resize(o.width, o.height);
    this.bindInput();
  }

  resize(w: number, h: number) {
    this.W = w; this.H = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    if (this.screenObj) { this.screenObj.width = w; this.screenObj.height = h; }
  }

  screenObj: any;

  private fail(e: any) {
    const msg = e instanceof MSError ? `${e.file}:${e.line}: ${e.message}` : String(e?.stack || e);
    if (!this.errors.includes(msg)) { this.errors.push(msg); this.onError(msg); console.error("[emu]", msg); }
  }

  private cx(x: number) { return this.W / 2 + x + this.tx; }
  private cy(y: number) { return this.H / 2 - y - this.ty; }

  private buildApi() {
    const ctx = this.ctx;
    const self = this;
    const col = (c: any) => (typeof c === "string" ? c : "#fff");
    const screen: any = {
      width: this.W, height: this.H,
      clear(c?: any) { ctx.globalAlpha = 1; ctx.fillStyle = c ? col(c) : "#000"; ctx.fillRect(0, 0, self.W, self.H); },
      setAlpha(a: number) { self.alpha = Math.max(0, Math.min(1, +a)); ctx.globalAlpha = self.alpha; },
      setTranslation(x: number, y: number) { self.tx = +x || 0; self.ty = +y || 0; },
      setLineWidth(w: number) { self.lineW = +w || 1; },
      setColor() {}, setFont() {}, setPen() {}, setDrawAnchor() {}, setDrawRotation() {}, setDrawScale() {}, setLinearGradient() {},
      fillRect(x: number, y: number, w: number, h: number, c: any) {
        ctx.fillStyle = col(c); ctx.fillRect(self.cx(x) - w / 2, self.cy(y) - h / 2, w, h);
      },
      drawRect(x: number, y: number, w: number, h: number, c: any) {
        ctx.strokeStyle = col(c); ctx.lineWidth = self.lineW; ctx.strokeRect(self.cx(x) - w / 2, self.cy(y) - h / 2, w, h);
      },
      fillRoundRect(x: number, y: number, w: number, h: number, r: number, c: any) {
        ctx.fillStyle = col(c); rr(ctx, self.cx(x) - w / 2, self.cy(y) - h / 2, w, h, r); ctx.fill();
      },
      drawRoundRect(x: number, y: number, w: number, h: number, r: number, c: any) {
        ctx.strokeStyle = col(c); ctx.lineWidth = self.lineW; rr(ctx, self.cx(x) - w / 2, self.cy(y) - h / 2, w, h, r); ctx.stroke();
      },
      fillRound(x: number, y: number, w: number, h: number, c: any) {
        ctx.fillStyle = col(c); ctx.beginPath(); ctx.ellipse(self.cx(x), self.cy(y), Math.abs(w) / 2, Math.abs(h) / 2, 0, 0, 7); ctx.fill();
      },
      drawRound(x: number, y: number, w: number, h: number, c: any) {
        ctx.strokeStyle = col(c); ctx.lineWidth = self.lineW; ctx.beginPath(); ctx.ellipse(self.cx(x), self.cy(y), Math.abs(w) / 2, Math.abs(h) / 2, 0, 0, 7); ctx.stroke();
      },
      drawLine(x1: number, y1: number, x2: number, y2: number, c: any) {
        ctx.strokeStyle = col(c); ctx.lineWidth = self.lineW; ctx.beginPath();
        ctx.moveTo(self.cx(x1), self.cy(y1)); ctx.lineTo(self.cx(x2), self.cy(y2)); ctx.stroke();
      },
      drawText(t: any, x: number, y: number, size: number, c: any) {
        const s = String(t ?? ""); if (!s) return;
        ctx.fillStyle = col(c);
        ctx.font = `bold ${Math.max(1, size)}px "Courier New", ui-monospace, monospace`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(s, self.cx(x), self.cy(y));
      },
      drawSprite(name: string, x: number, y: number, w: number, h?: number) {
        const img = self.images.get(name);
        if (!img || !img.complete || !img.naturalWidth) return;
        const ww = +w, hh = h === undefined || h === null ? ww * (img.naturalHeight / img.naturalWidth) : +h;
        ctx.drawImage(img, self.cx(x) - ww / 2, self.cy(y) - hh / 2, ww, hh);
      },
    };
    screen.drawImage = screen.drawSprite;
    this.screenObj = screen;

    this.keyboardPress = zeroProxy({});
    this.keyboardObj = zeroProxy({ press: this.keyboardPress, release: zeroProxy({}) });
    const gpPress = zeroProxy({});
    const gamepad = zeroProxy({ press: gpPress });
    this.touchObj = { x: 0, y: 0, press: 0, release: 0, touching: 0, touches: [] as any[], mouse: { x: 0, y: 0, pressed: 0 } };

    const store = this.storageKey;
    const storage = {
      get(k: string) { try { const v = localStorage.getItem(store + k); return v === null ? null : JSON.parse(v); } catch { return null; } },
      set(k: string, v: any) { try { localStorage.setItem(store + k, JSON.stringify(v)); } catch {} },
    };
    const audio = {
      beep: (s: string) => this.beeper.beep(s),
      cancelBeeps: () => this.beeper.cancel(),
      playSound: () => 0, playMusic: () => 0,
    };
    const random = { next: () => Math.random(), nextInt: (n: number) => Math.floor(Math.random() * n) };
    const num = (f: (...a: number[]) => number) => (...a: any[]) => f(...a.map(Number));

    const builtins: Record<string, any> = {
      screen, keyboard: this.keyboardObj, gamepad, touch: this.touchObj, mouse: this.touchObj, storage, audio, random,
      system: { time: () => Date.now(), language: "pt", inputs: { keyboard: 1, touch: 1, gamepad: 1, mouse: 1 }, pause() {}, exit() {} },
      min: num(Math.min), max: num(Math.max), abs: num(Math.abs), floor: num(Math.floor), ceil: num(Math.ceil), round: num(Math.round),
      sqrt: num(Math.sqrt), sin: num(Math.sin), cos: num(Math.cos), tan: num(Math.tan), atan2: num(Math.atan2), atan: num(Math.atan),
      pow: num(Math.pow), log: num(Math.log), exp: num(Math.exp), sign: num(Math.sign), PI: Math.PI,
      print: (...a: any[]) => { const m = a.map(String).join(" "); this.onLog(m); console.log("[ms]", m); },
    };
    this.gpPress = gpPress; this.gamepadObj = gamepad;
    return builtins;
  }
  gpPress: any; gamepadObj: any;

  async load() {
    const proj = await (await fetch(this.base + "project.json?t=" + Date.now())).json();
    const msFiles: string[] = Object.keys(proj.files).filter(f => f.startsWith("ms/"));
    const sprites: string[] = Object.keys(proj.files).filter(f => f.startsWith("sprites/") && f.endsWith(".png"));
    this.images.clear();
    await Promise.all(sprites.map(f => new Promise<void>(res => {
      const img = new Image();
      img.onload = img.onerror = () => res();
      img.src = this.base + f + "?t=1";
      this.images.set(f.replace(/^sprites\//, "").replace(/\.png$/, ""), img);
    })));
    const sources = await Promise.all(msFiles.map(async f => [f, await (await fetch(this.base + f + "?t=" + Date.now())).text()] as const));
    this.errors = [];
    this.interp = new Interpreter(this.buildApi());
    this.resize(this.W, this.H);
    for (const [f, src] of sources) {
      try { this.interp.load(f, src); } catch (e) { this.fail(e); }
    }
    try { this.interp.call("init"); } catch (e) { this.fail(e); }
  }

  private bindInput() {
    const kd = (e: KeyboardEvent) => {
      const n = keyName(e); if (!n) return;
      if (["UP", "DOWN", "LEFT", "RIGHT", "SPACE", "TAB"].includes(n)) e.preventDefault();
      if (!this.held.has(n)) this.pressed.add(n);
      this.held.add(n);
      this.beeper.ensure();
    };
    const ku = (e: KeyboardEvent) => { const n = keyName(e); if (n) this.held.delete(n); };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    const pos = (e: PointerEvent) => {
      const r = this.canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (this.W / r.width) - this.W / 2, y: this.H / 2 - (e.clientY - r.top) * (this.H / r.height) };
    };
    const pd = (e: PointerEvent) => { this.pointers.set(e.pointerId, pos(e)); this.touchPressed = true; this.canvas.setPointerCapture?.(e.pointerId); this.beeper.ensure(); };
    const pm = (e: PointerEvent) => { if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, pos(e)); };
    const pu = (e: PointerEvent) => { this.pointers.delete(e.pointerId); };
    this.canvas.addEventListener("pointerdown", pd); this.canvas.addEventListener("pointermove", pm);
    this.canvas.addEventListener("pointerup", pu); this.canvas.addEventListener("pointercancel", pu);
    this.cleanup.push(() => {
      window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku);
      this.canvas.removeEventListener("pointerdown", pd); this.canvas.removeEventListener("pointermove", pm);
      this.canvas.removeEventListener("pointerup", pu); this.canvas.removeEventListener("pointercancel", pu);
    });
  }

  /** Injeta input programaticamente (para testes). */
  tap(key: string) { this.pressed.add(key); this.held.add(key); setTimeout(() => this.held.delete(key), 50); }

  private syncInput() {
    const GP: Record<string, string[]> = {
      UP: ["UP", "W"], DOWN: ["DOWN", "S"], LEFT: ["LEFT", "A"], RIGHT: ["RIGHT", "D"],
      A: ["K"], B: ["J"], X: ["I"], Y: ["U"], MENU: ["ENTER"], VIEW: ["ESCAPE"],
    };
    const kb = this.keyboardObj, kp = this.keyboardPress;
    for (const k of Object.keys(kb)) if (k !== "press" && k !== "release") delete kb[k];
    for (const k of Object.keys(kp)) delete kp[k];
    this.held.forEach(k => (kb[k] = 1));
    this.pressed.forEach(k => (kp[k] = 1));
    const gp = this.gamepadObj;
    for (const k of Object.keys(gp)) if (k !== "press") delete gp[k];
    for (const k of Object.keys(this.gpPress)) delete this.gpPress[k];
    for (const [g, keys] of Object.entries(GP)) {
      if (keys.some(k => this.held.has(k))) gp[g] = 1;
      if (keys.some(k => this.pressed.has(k))) this.gpPress[g] = 1;
    }
    const t = this.touchObj;
    const pts = [...this.pointers.values()];
    t.touching = pts.length ? 1 : 0;
    t.touches = pts.map(p => ({ x: p.x, y: p.y }));
    if (pts.length) { t.x = pts[0].x; t.y = pts[0].y; }
    t.press = this.touchPressed ? 1 : 0;
  }

  step() {
    this.frame++;
    this.syncInput();
    try { this.interp.call("update"); } catch (e) { this.fail(e); }
    this.pressed.clear(); this.touchPressed = false;
    this.ctx.globalAlpha = 1; this.alpha = 1; this.tx = 0; this.ty = 0;
    this.ctx.fillStyle = "#000"; this.ctx.fillRect(0, 0, this.W, this.H);
    try { this.interp.call("draw"); } catch (e) { this.fail(e); }
  }

  start() {
    if (this.running) return;
    this.running = true; this.last = performance.now(); this.acc = 0;
    const loop = (now: number) => {
      if (!this.running) return;
      this.acc += Math.min(100, now - this.last); this.last = now;
      let n = 0;
      while (this.acc >= 1000 / 60 && n < 4) { this.step(); this.acc -= 1000 / 60; n++; }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.beeper.cancel(); }
  destroy() { this.stop(); this.cleanup.forEach(f => f()); }
  async reload() { this.stop(); this.beeper.cancel(); await this.load(); this.start(); }
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y); ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad); ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h); ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad); ctx.arcTo(x, y, x + rad, y, rad); ctx.closePath();
}
