import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { Direction } from '../game/types';
import './console-shell.css';

type Theme = 'mario' | 'zelda' | 'metroid';
type Panel = 'settings' | 'pause' | null;

const themes: { id: Theme; label: string }[] = [
  { id: 'mario', label: 'Vermelho' },
  { id: 'zelda', label: 'Verde' },
  { id: 'metroid', label: 'Roxo' },
];
const directions = [
  ['UP', 'u', '▲', 'Cima'],
  ['LEFT', 'l', '◀', 'Esquerda'],
  ['RIGHT', 'r', '▶', 'Direita'],
  ['DOWN', 'd', '▼', 'Baixo'],
] as const;

interface ConsoleShellProps {
  children: ReactNode;
  status: ReactNode;
  settings: ReactNode;
  pauseActions: ReactNode;
  paused: boolean;
  hint: string;
  bLabel: string;
  onMove: (direction: Direction) => void;
  onA: () => void;
  onB: () => void;
  onUndo: () => void;
  onRestart: () => void;
  onPause: () => void;
  onResume: () => void;
}

export function ConsoleShell({
  children, status, settings, pauseActions, paused, hint, bLabel,
  onMove, onA, onB, onUndo, onRestart, onPause, onResume,
}: ConsoleShellProps) {
  const shell = useRef<HTMLElement>(null);
  const panelEl = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const repeat = useRef<number | undefined>(undefined);
  const pointer = useRef<number | null>(null);
  const [menu, setMenu] = useState<Panel>(null);
  const [showHint, setShowHint] = useState(false);
  const [fullscreenFallback, setFullscreenFallback] = useState(false);
  const [theme, setTheme] = useState<Theme | undefined>(() => {
    try { return themes.find(({ id }) => id === localStorage.getItem('NEW_LOLO_CONSOLE_THEME'))?.id; }
    catch { return undefined; }
  });
  const panel = menu ?? (paused ? 'pause' : null);

  function chooseTheme(next?: Theme) {
    setTheme(next);
    try {
      if (next) localStorage.setItem('NEW_LOLO_CONSOLE_THEME', next);
      else localStorage.removeItem('NEW_LOLO_CONSOLE_THEME');
    } catch { /* keep theme for this session */ }
  }

  function stopDirection() {
    window.clearTimeout(repeat.current);
    repeat.current = undefined;
    pointer.current = null;
  }

  function startDirection(event: PointerEvent<HTMLButtonElement>, direction: Direction) {
    if (event.button !== 0 || panel || pointer.current !== null) return;
    pointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    onMove(direction);
    repeat.current = window.setTimeout(function move() {
      onMove(direction);
      repeat.current = window.setTimeout(move, 155);
    }, 280);
  }

  useEffect(() => {
    window.addEventListener('blur', stopDirection);
    return () => {
      window.removeEventListener('blur', stopDirection);
      stopDirection();
    };
  }, []);

  useEffect(() => { setShowHint(false); }, [hint]);

  useEffect(() => {
    if (!panel) return;
    stopDirection();
    panelEl.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [panel]);

  function open(next: NonNullable<Panel>, origin?: HTMLButtonElement) {
    returnFocus.current = origin ?? null;
    setMenu(next === 'settings' ? next : null);
    onPause();
  }

  function close() {
    setMenu(null);
    onResume();
    returnFocus.current?.focus({ preventScroll: true });
  }

  async function toggleFullscreen() {
    if (fullscreenFallback) {
      setFullscreenFallback(false);
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      try { await shell.current?.requestFullscreen(); }
      catch { setFullscreenFallback(true); }
    }
  }

  function navigatePanel(direction: number) {
    const items = Array.from(panelEl.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(index + direction + items.length) % items.length].focus();
  }

  const gamepadAction = useRef<(key: string) => void>(() => {});
  useEffect(() => {
    gamepadAction.current = (key) => {
      if (document.querySelector('[data-new-lolo-level-select]')) return;
      if (key === 'START' || key === 'MENU') {
        const next = key === 'MENU' ? 'settings' : 'pause';
        if (panel === next) close();
        else open(next);
        return;
      }
      if (panel) {
        if (key === 'UP' || key === 'LEFT') navigatePanel(-1);
        if (key === 'DOWN' || key === 'RIGHT') navigatePanel(1);
        if (key === 'A' && panelEl.current?.contains(document.activeElement)) (document.activeElement as HTMLButtonElement).click();
        if (key === 'B') close();
        return;
      }
      if (key === 'A') onA();
      if (key === 'B') onB();
      if (key === 'L') onUndo();
      if (key === 'R') onRestart();
      if (key === 'SELECT') setShowHint(value => !value);
      const direction = directions.find(([value]) => value === key)?.[0];
      if (direction) onMove(direction);
    };
  });

  useEffect(() => {
    let frame = 0;
    let previous = new Set<string>();
    let repeatAt = new Map<string, number>();
    function poll(now: number) {
      let pad: Gamepad | null | undefined;
      try { pad = navigator.getGamepads?.().find(candidate => candidate?.connected); }
      catch { return; }
      if (!document.hidden && pad) {
        const bindings = ['A', 'B', '', '', 'L', 'R', '', '', 'SELECT', 'START', '', '', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'MENU'];
        const pressed = new Set(bindings.filter((key, index) => key && pad.buttons[index]?.pressed));
        if (pad.axes[0] > .55) pressed.add('RIGHT');
        if (pad.axes[0] < -.55) pressed.add('LEFT');
        if (pad.axes[1] > .55) pressed.add('DOWN');
        if (pad.axes[1] < -.55) pressed.add('UP');
        for (const key of pressed) {
          const direction = directions.some(([value]) => value === key);
          if (!previous.has(key) || (direction && now >= (repeatAt.get(key) ?? Infinity))) {
            gamepadAction.current(key);
            repeatAt.set(key, now + (previous.has(key) ? 155 : 280));
          }
        }
        previous = pressed;
      } else {
        previous = new Set();
        repeatAt = new Map();
      }
      frame = requestAnimationFrame(poll);
    }
    frame = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section
      ref={shell}
      className={`gba${fullscreenFallback ? ' pseudo' : ''}`}
      data-theme={theme}
      aria-label="Console NewLolo"
      onKeyDown={(event) => {
        if (!panel) return;
        if (event.key === 'Escape') { event.preventDefault(); close(); }
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          navigatePanel(event.key === 'ArrowDown' ? 1 : -1);
        }
      }}
    >
      <button type="button" className="gba-fullscreen" aria-label="Alternar tela cheia" onClick={toggleFullscreen}>⛶</button>
      <div data-area="l"><button type="button" className="gba-ombro" aria-label="L: desfazer" disabled={Boolean(panel)} onClick={onUndo}>L</button></div>
      <div data-area="r"><button type="button" className="gba-ombro" aria-label="R: reiniciar sala" disabled={Boolean(panel)} onClick={onRestart}>R</button></div>
      <div data-area="screen">
        <div className="gba-tela">
          <div className="gba-lolo-status">{status}</div>
          <div className="gba-lolo-board">{children}</div>
          {showHint && <p className="gba-lolo-hint" role="status">{hint}</p>}
        </div>
      </div>
      <div data-area="logo" className="gba-logo">NewLolo</div>
      <div data-area="dpad"><div className="gba-dpad" role="group" aria-label="Direcional">
        {directions.map(([direction, className, arrow, label]) => (
          <button type="button" key={direction} className={className} aria-label={label} disabled={Boolean(panel)}
            onPointerDown={event => startDirection(event, direction)} onPointerUp={stopDirection}
            onPointerCancel={stopDirection} onLostPointerCapture={stopDirection}
            onClick={event => { if (event.detail === 0) onMove(direction); }}>{arrow}</button>
        ))}
      </div></div>
      <div data-area="ab"><div className="gba-ab">
        <button type="button" className="b" aria-label={bLabel} disabled={Boolean(panel)} onClick={onB}>B</button>
        <button type="button" className="a" aria-label="A: magia" disabled={Boolean(panel)} onClick={onA}>A</button>
      </div></div>
      <div data-area="menu" className="gba-peq">
        <button type="button" aria-label="Abrir menu" aria-expanded={panel === 'settings'} onClick={event => panel === 'settings' ? close() : open('settings', event.currentTarget)}>☰</button>
        <span>MENU</span>
      </div>
      <div data-area="meta" className="gba-meta">
        <div className="gba-peq"><button type="button" aria-label="Select: dica da sala" aria-expanded={showHint} disabled={Boolean(panel)} onClick={() => setShowHint(value => !value)} /><span>SELECT</span></div>
        <div className="gba-peq"><button type="button" aria-label="Start: menu da partida" aria-expanded={panel === 'pause'} onClick={event => panel === 'pause' ? close() : open('pause', event.currentTarget)} /><span>START</span></div>
      </div>
      <div data-area="spk" className="gba-spk" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      {panel && (
        <section ref={panelEl} className="gba-menu" role="dialog" aria-label={panel === 'settings' ? 'Configurações' : 'Partida'}>
          <h2>{panel === 'settings' ? 'Configurações' : 'Partida pausada'}</h2>
          <button type="button" onClick={close}>Continuar</button>
          {panel === 'settings' ? <>
            {settings}
            <h3>Cor do console</h3>
            <button type="button" aria-pressed={!theme} onClick={() => chooseTheme()}>Azul</button>
            {themes.map(({ id, label }) => <button type="button" key={id} aria-pressed={theme === id} onClick={() => chooseTheme(id)}>{label}</button>)}
          </> : pauseActions}
        </section>
      )}
    </section>
  );
}
