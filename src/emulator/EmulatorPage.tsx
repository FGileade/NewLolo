import React, { useEffect, useRef, useState } from "react";
import { Emulator } from "./runtime";

const PRESETS: Record<string, [number, number]> = {
  "Celular (retrato)": [390, 740],
  "Celular (paisagem)": [820, 390],
  "Desktop": [960, 600],
};

export default function EmulatorPage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const emu = useRef<Emulator | null>(null);
  const q = new URLSearchParams(location.search);
  const [preset, setPreset] = useState(q.get("w") ? "Custom" : "Celular (retrato)");
  const [errs, setErrs] = useState<string[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const size: [number, number] = q.get("w") ? [+q.get("w")!, +(q.get("h") || 740)] : PRESETS[preset];

  useEffect(() => {
    const e = new Emulator({
      canvas: ref.current!, width: size[0], height: size[1],
      onError: m => setErrs(p => [...p, m].slice(-20)),
      onLog: m => setLogs(p => [...p, m].slice(-30)),
    });
    emu.current = e;
    (window as any).__emu = e;
    e.load().then(() => e.start());
    return () => e.destroy();
  }, []);

  useEffect(() => { emu.current?.resize(size[0], size[1]); }, [preset]);

  return (
    <div style={{ minHeight: "100vh", background: "#0b0b12", color: "#ddd", font: "13px system-ui", padding: 12 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
        <b>A Última Jornada — Emulador</b>
        <select value={preset} onChange={e => setPreset(e.target.value)}>
          {Object.keys(PRESETS).map(k => <option key={k}>{k}</option>)}
          {preset === "Custom" && <option>Custom</option>}
        </select>
        <button onClick={() => { setErrs([]); emu.current?.reload(); }}>Recarregar (.ms)</button>
        <span style={{ opacity: 0.6 }}>Teclas: setas/WASD, Enter, Esc, Z, R, Espaço</span>
      </div>
      <canvas ref={ref} style={{ background: "#000", border: "1px solid #333", touchAction: "none", display: "block" }} />
      {errs.length > 0 && <pre style={{ color: "#ff8a8a", whiteSpace: "pre-wrap" }}>{errs.join("\n")}</pre>}
      {logs.length > 0 && <pre style={{ color: "#9fd" }}>{logs.join("\n")}</pre>}
    </div>
  );
}
