import { readFileSync } from "node:fs";
import { Interpreter } from "../src/emulator/microscript.ts";
const dir = new URL("../public/jornada/", import.meta.url).pathname;
const proj = JSON.parse(readFileSync(dir + "project.json", "utf8"));
const files = Object.keys(proj.files).filter(f => f.startsWith("ms/"));
const noop = () => 0;
const it = new Interpreter({ screen: new Proxy({ width: 400, height: 700 }, { get: (t: any, k) => k in t ? t[k] : noop }), keyboard: {}, gamepad: {}, touch: {}, audio: {}, storage: { get: () => null, set: noop }, random: { next: Math.random }, min: Math.min, max: Math.max, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, sin: Math.sin, cos: Math.cos });
for (const f of files) { try { it.load(f, readFileSync(dir + f, "utf8")); console.log("ok", f); } catch (e: any) { console.log("ERR", f, e.line, e.message); } }
