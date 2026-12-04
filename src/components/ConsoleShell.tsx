import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { Direction, GameScreen } from '../game/types';
import './console-reference.css';
import './console-shell.css';

export type ConsolePanel = 'settings' | 'start' | 'levels' | 'manual';
export const settingsTabs = ['Jogo', 'Personagem', 'Áudio', 'Console'] as const;
export type SettingsTab = typeof settingsTabs[number];
type Theme = 'mario' | 'blue' | 'zelda' | 'metroid';

const THEME_STORAGE_KEY = 'NEW_LOLO_CONSOLE_THEME';
const DEFAULT_THEME: Theme = 'mario';
const themes: { id: Theme; label: string }[] = [
  { id: 'mario', label: 'Vermelho' },
  { id: 'blue', label: 'Azul' },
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
  screen: GameScreen;
  titleMenuOpen: boolean;
  activePanel: ConsolePanel | null;
  panelDepth: number;
  panelContent: ReactNode | ((tab: SettingsTab) => ReactNode);
  panelLabel?: string;
  settingsSummary: ReactNode;
  hint: string;
  notice?: string | null;
  bLabel: string;
  onMove: (direction: Direction) => void;
  onA: () => void;
  onB: () => void;
  onUndo: () => void;
  onRestart: () => void;
  onToggleMenu: (origin?: HTMLButtonElement) => void;
  onToggleStart: (origin?: HTMLButtonElement) => void;
  onBackPanel: () => void;
  onToggleMuteShortcut?: () => void;
}

export function ConsoleShell({
  children, status, screen, titleMenuOpen, activePanel, panelDepth, panelContent, panelLabel, settingsSummary,
  hint, notice, bLabel, onMove, onA, onB, onUndo, onRestart,
  onToggleMenu, onToggleStart, onBackPanel, onToggleMuteShortcut,
}: ConsoleShellProps) {
  const shell = useRef<HTMLElement>(null);
  const displayEl = useRef<HTMLDivElement>(null);
  const panelEl = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const subReturnFocus = useRef<HTMLElement | null>(null);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);
  const prevPanelRef = useRef<ConsolePanel | null>(null);
  const prevDepthRef = useRef<number>(0);
  const repeat = useRef<number | undefined>(undefined);
  const pointer = useRef<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('Jogo');
  const [fullscreenFallback, setFullscreenFallback] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      return themes.find(({ id }) => id === savedTheme)?.id ?? DEFAULT_THEME;
    } catch { return DEFAULT_THEME; }
  });

  const hasPanel = activePanel !== null;
  const boardInteractive = screen === 'PLAYING' && !hasPanel;
  const boardInteractiveRef = useRef(boardInteractive);
  boardInteractiveRef.current = boardInteractive;
  const activePanelRef = useRef(activePanel);
  activePanelRef.current = activePanel;

  function chooseTheme(next: Theme) {
    setTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch { /* keep theme for this session */ }
  }

  function stopDirection() {
    window.clearTimeout(repeat.current);
    repeat.current = undefined;
    pointer.current = null;
  }

  function startDirection(event: PointerEvent<HTMLButtonElement>, direction: Direction) {
    if (!boardInteractive || event.button !== 0 || pointer.current !== null) return;
    pointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    onMove(direction);
    repeat.current = window.setTimeout(function move() {
      if (!boardInteractiveRef.current) {
        stopDirection();
        return;
      }
      onMove(direction);
      repeat.current = window.setTimeout(move, 155);
    }, 280);
  }

  function getInteractiveContainer(): HTMLElement | null {
    return activePanelRef.current ? panelEl.current : displayEl.current;
  }

  function changeSettingsTab(delta: number) {
    const index = settingsTabs.indexOf(settingsTab);
    selectSettingsTab(settingsTabs[(index + delta + settingsTabs.length) % settingsTabs.length]);
  }

  function selectSettingsTab(tab: SettingsTab) {
    setSettingsTab(tab);
    panelEl.current?.querySelector<HTMLButtonElement>(`[data-tab="${tab}"]`)?.focus({ preventScroll: true });
  }

  function navigateDisplay(delta: number) {
    if (activePanelRef.current === 'manual' && panelEl.current) {
      panelEl.current.scrollBy({ top: delta * 72, behavior: 'smooth' });
      return;
    }
    const container = getInteractiveContainer();
    const items = Array.from(container?.querySelectorAll<HTMLButtonElement>('button:not(:disabled, [data-console-shortcut])') ?? []);
    if (items.length === 0) return;
    const current =
      items.includes(document.activeElement as HTMLButtonElement)
        ? (document.activeElement as HTMLButtonElement)
        : items.includes(activeItemRef.current as HTMLButtonElement)
        ? activeItemRef.current
        : null;
    const index = current ? items.indexOf(current) : (delta > 0 ? -1 : 0);
    const next = items[(index + delta + items.length) % items.length];
    activeItemRef.current = next;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  }

  function confirmDisplay() {
    const container = getInteractiveContainer();
    const items = Array.from(container?.querySelectorAll<HTMLButtonElement>('button:not(:disabled, [data-console-shortcut])') ?? []);
    if (items.length === 0) return;
    const target =
      items.includes(document.activeElement as HTMLButtonElement)
        ? (document.activeElement as HTMLButtonElement)
        : items.includes(activeItemRef.current as HTMLButtonElement)
        ? activeItemRef.current
        : items[0];
    target?.click();
  }

  useEffect(() => {
    window.addEventListener('blur', stopDirection);
    return () => {
      window.removeEventListener('blur', stopDirection);
      stopDirection();
    };
  }, []);

  useEffect(() => {
    if (!boardInteractive) stopDirection();
  }, [boardInteractive]);

  useEffect(() => {
    setShowHint(false);
  }, [hint, screen]);

  // Focus management across panel open / submenu push / submenu pop / close
  useEffect(() => {
    const prevPanel = prevPanelRef.current;
    const prevDepth = prevDepthRef.current;
    prevPanelRef.current = activePanel;
    prevDepthRef.current = panelDepth;

    if (activePanel) {
      stopDirection();
      if (prevPanel === null) {
        if (!returnFocus.current && document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
          returnFocus.current = document.activeElement;
        }
        const first = panelEl.current?.querySelector<HTMLButtonElement>('button:not(:disabled, [data-console-shortcut])') ?? null;
        activeItemRef.current = first;
        first?.focus({ preventScroll: true });
      } else if (panelDepth > prevDepth) {
        subReturnFocus.current = activeItemRef.current;
        const first = panelEl.current?.querySelector<HTMLButtonElement>('button:not(:disabled, [data-console-shortcut])') ?? null;
        activeItemRef.current = first;
        first?.focus({ preventScroll: true });
      } else if (panelDepth < prevDepth) {
        const sub = subReturnFocus.current;
        if (sub && sub.isConnected && panelEl.current?.contains(sub) && !(sub as HTMLButtonElement).disabled) {
          activeItemRef.current = sub as HTMLButtonElement;
          sub.focus({ preventScroll: true });
        } else {
          const first = panelEl.current?.querySelector<HTMLButtonElement>('button:not(:disabled, [data-console-shortcut])') ?? null;
          activeItemRef.current = first;
          first?.focus({ preventScroll: true });
        }
        subReturnFocus.current = null;
      } else if (prevPanel !== activePanel) {
        const first = panelEl.current?.querySelector<HTMLButtonElement>('button:not(:disabled, [data-console-shortcut])') ?? null;
        activeItemRef.current = first;
        first?.focus({ preventScroll: true });
      }
      return;
    }

    if (prevPanel !== null) {
      subReturnFocus.current = null;
      const target = returnFocus.current;
      returnFocus.current = null;
      if (target && target.isConnected && !(target as HTMLButtonElement).disabled) {
        target.focus({ preventScroll: true });
      } else if (screen !== 'PLAYING') {
        const first = displayEl.current?.querySelector<HTMLButtonElement>('button:not(:disabled, [data-console-shortcut])') ?? null;
        activeItemRef.current = first;
        first?.focus({ preventScroll: true });
      }
    }
  }, [activePanel, panelDepth, screen]);

  // Auto-focus first button on non-playing screens when no panel is open
  useEffect(() => {
    if (activePanel || screen === 'PLAYING' || screen === 'PAUSED') return;
    const first = displayEl.current?.querySelector<HTMLButtonElement>('button:not(:disabled, [data-console-shortcut])') ?? null;
    activeItemRef.current = first;
    first?.focus({ preventScroll: true });
  }, [screen, activePanel, titleMenuOpen]);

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

  // Keyboard routing when a panel is open or on Title / Game Over / Ending
  const keyActionRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyActionRef.current = (event: KeyboardEvent) => {
      if (boardInteractiveRef.current) return;
      const key = event.key.toLowerCase();
      const isInteractiveTarget = event.target instanceof HTMLElement && Boolean(event.target.closest('button, a, input, select'));

      if (activePanelRef.current === 'settings' && (key === 'l' || key === 'r')) {
        event.preventDefault();
        if (!event.repeat) changeSettingsTab(key === 'l' ? -1 : 1);
        return;
      }
      if ((key === 'arrowleft' || key === 'arrowright') && event.target instanceof HTMLElement && event.target.matches('[role="tab"]')) {
        event.preventDefault();
        changeSettingsTab(key === 'arrowleft' ? -1 : 1);
        return;
      }
      if (key === 'arrowup' || key === 'arrowleft' || key === 'w' || key === 'a') {
        event.preventDefault();
        navigateDisplay(-1);
        return;
      }
      if (key === 'arrowdown' || key === 'arrowright' || key === 's' || key === 'd') {
        event.preventDefault();
        navigateDisplay(1);
        return;
      }
      if (key === 'z') {
        event.preventDefault();
        if (!event.repeat) confirmDisplay();
        return;
      }
      if (key === 'enter' || key === ' ') {
        if (isInteractiveTarget) return;
        event.preventDefault();
        if (!event.repeat) confirmDisplay();
        return;
      }
      if (key === 'escape' || key === 'backspace' || key === 'x' || key === 'b') {
        if (!activePanelRef.current && !(screen === 'TITLE' && titleMenuOpen)) return;
        event.preventDefault();
        if (!event.repeat) onBackPanel();
        return;
      }
      if (key === 'p' && activePanelRef.current === 'start') {
        event.preventDefault();
        if (!event.repeat) onBackPanel();
        return;
      }
      if (key === 'm' && onToggleMuteShortcut) {
        if (!event.repeat) onToggleMuteShortcut();
      }
    };
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => keyActionRef.current(event);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Gamepad routing
  const gamepadAction = useRef<(key: string) => void>(() => {});
  useEffect(() => {
    gamepadAction.current = (key) => {
      if (key === 'MENU') {
        onToggleMenu();
        return;
      }
      if (key === 'START') {
        onToggleStart();
        return;
      }
      if (!boardInteractiveRef.current) {
        if (activePanelRef.current === 'settings' && (key === 'L' || key === 'R')) {
          changeSettingsTab(key === 'L' ? -1 : 1);
          return;
        }
        if (key === 'UP' || key === 'LEFT') navigateDisplay(-1);
        if (key === 'DOWN' || key === 'RIGHT') navigateDisplay(1);
        if (key === 'A') confirmDisplay();
        if (key === 'B' && (activePanelRef.current || (screen === 'TITLE' && titleMenuOpen))) onBackPanel();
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
    let lastInteractive = boardInteractiveRef.current;
    let lastPanel = activePanelRef.current;

    function poll(now: number) {
      let pad: Gamepad | null | undefined;
      try {
        pad = Array.from(navigator.getGamepads?.() ?? []).find(candidate => candidate?.connected);
      }
      catch { pad = null; }

      if (lastInteractive !== boardInteractiveRef.current || lastPanel !== activePanelRef.current) {
        lastInteractive = boardInteractiveRef.current;
        lastPanel = activePanelRef.current;
        repeatAt.clear();
      }

      if (!document.hidden && pad) {
        // Use the left face button for settings even when the system button is reserved.
        const bindings = ['A', 'B', 'MENU', '', 'L', 'R', '', '', 'SELECT', 'START', '', '', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'MENU'];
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
      id="lolo-console"
      className={`gba${fullscreenFallback ? ' pseudo' : ''}`}
      data-theme={theme === 'blue' ? undefined : theme}
      aria-label="Console Guardiões do Castelo"
    >
      <div data-area="l">
        <button type="button" className="gba-ombro" aria-label="L: desfazer ou aba anterior" onClick={() => {
          if (activePanel === 'settings') changeSettingsTab(-1);
          else if (boardInteractive) onUndo();
        }}>L</button>
      </div>
      <div data-area="r">
        <button type="button" className="gba-ombro" aria-label="R: reiniciar sala ou próxima aba" onClick={() => {
          if (activePanel === 'settings') changeSettingsTab(1);
          else if (boardInteractive) onRestart();
        }}>R</button>
      </div>
      <div className="gba-peq gba-gear">
        <button id="j-gear" type="button" aria-label="Abrir configurações" aria-expanded={activePanel === 'settings'} onClick={event => {
          if (!hasPanel) returnFocus.current = event.currentTarget;
          onToggleMenu(event.currentTarget);
        }}><span className="gba-config-mark" aria-hidden="true"><i className="gba-logo-img" /></span></button>
      </div>
      <div data-area="screen">
        <div className="gba-tela">
          {status && <div className="gba-lolo-status">{status}</div>}
          <div
            ref={displayEl}
            className="gba-lolo-board"
            onFocusCapture={(event) => {
              if (!activePanel && event.target instanceof HTMLButtonElement) {
                activeItemRef.current = event.target;
              }
            }}
          >
            {children}
          </div>
          {showHint && boardInteractive && <p className="gba-lolo-hint" role="status">{hint}</p>}
          {notice && boardInteractive && <p className="gba-lolo-notice" role="status" aria-live="polite">{notice}</p>}
        </div>
      </div>
      {activePanel && (
            <section
              ref={panelEl}
              id="j-painel"
              className="gba-menu gba-display-panel"
              role="dialog"
              aria-label={panelLabel ?? 'Menu do console'}
              onFocusCapture={(event) => {
                if (event.target instanceof HTMLButtonElement && !event.target.hasAttribute('data-console-shortcut')) {
                  activeItemRef.current = event.target;
                }
              }}
            >
              <header className="console-menu-header">
                <h2>{panelLabel ?? 'Menu do console'}</h2>
                <button type="button" data-console-shortcut aria-label="Voltar" onClick={onBackPanel}>×</button>
              </header>
              {activePanel === 'settings' && settingsSummary}
              {activePanel === 'settings' && <div className="gba-menu-tabs" role="tablist" aria-label="Configurações">
                {settingsTabs.map(tab => (
                  <button type="button" role="tab" key={tab} id={`tab-${tab}`} data-tab={tab} aria-selected={settingsTab === tab}
                    aria-controls="lolo-settings-panel" onClick={() => selectSettingsTab(tab)}>{tab}</button>
                ))}
              </div>}
              <div className="gba-menu-panel" id={activePanel === 'settings' ? 'lolo-settings-panel' : undefined}
                role={activePanel === 'settings' ? 'tabpanel' : undefined}
                aria-labelledby={activePanel === 'settings' ? `tab-${settingsTab}` : undefined}>
                {typeof panelContent === 'function' ? panelContent(settingsTab) : panelContent}
                {activePanel === 'settings' && settingsTab === 'Console' && <>
                  <h3>Cor do console</h3>
                  {themes.map(({ id, label }) => (
                    <button type="button" key={id} aria-pressed={theme === id} onClick={() => chooseTheme(id)}>{label}</button>
                  ))}
                  <button type="button" onClick={toggleFullscreen}>Alternar tela cheia</button>
                </>}
              </div>
              <footer className="lolo-menu-hints">
                <button type="button" data-console-shortcut onClick={confirmDisplay}><kbd>A</kbd> Confirmar</button>
                <button type="button" data-console-shortcut onClick={onBackPanel}><kbd>B</kbd> Voltar</button>
              </footer>
            </section>
      )}
      <a data-area="logo" className="gba-logo" href="./" aria-label="Ir para o início"><span className="gba-logo-img" /></a>
      <div data-area="dpad">
        <div className="gba-dpad" role="group" aria-label="Direcional">
          {directions.map(([direction, className, arrow, label]) => (
            <button
              type="button"
              key={direction}
              className={className}
              aria-label={label}
              onPointerDown={event => {
                if (boardInteractive) startDirection(event, direction);
              }}
              onPointerUp={stopDirection}
              onPointerCancel={stopDirection}
              onLostPointerCapture={stopDirection}
              onMouseDown={event => {
                if (!boardInteractive) event.preventDefault();
              }}
              onClick={event => {
                if (boardInteractive) {
                  if (event.detail === 0) onMove(direction);
                } else {
                  navigateDisplay(direction === 'UP' || direction === 'LEFT' ? -1 : 1);
                }
              }}
            >
              {arrow}
            </button>
          ))}
        </div>
      </div>
      <div data-area="ab">
        <div className="gba-ab">
          <button
            type="button"
            className="b"
            aria-label={hasPanel ? 'B: voltar ou fechar' : bLabel}
            disabled={!boardInteractive && !hasPanel && !(screen === 'TITLE' && titleMenuOpen)}
            onMouseDown={event => {
              if (!boardInteractive) event.preventDefault();
            }}
            onClick={() => {
              if (boardInteractive) onB();
              else if (hasPanel || titleMenuOpen) onBackPanel();
            }}
          >
            B
          </button>
          <button
            type="button"
            className="a"
            aria-label={boardInteractive ? 'A: magia' : 'A: confirmar'}
            onMouseDown={event => {
              if (!boardInteractive) event.preventDefault();
            }}
            onClick={() => {
              if (boardInteractive) onA();
              else confirmDisplay();
            }}
          >
            A
          </button>
        </div>
      </div>
      <div data-area="meta" className="gba-meta">
        <div className="gba-peq">
          <button
            type="button"
            id="j-select"
            aria-label="Select: dica da sala"
            aria-expanded={showHint && boardInteractive}
            disabled={!boardInteractive}
            onClick={() => setShowHint(value => !value)}
          ><i className="gba-control-icon gba-control-icon--view" aria-hidden="true" /></button>
        </div>
        <div className="gba-peq">
          <button
            type="button"
            id="j-start"
            aria-label="Start: abrir menu"
            aria-expanded={hasPanel}
            onClick={event => {
              if (!hasPanel) returnFocus.current = event.currentTarget;
              onToggleStart(event.currentTarget);
            }}
          ><i className="gba-control-icon gba-control-icon--menu" aria-hidden="true" /></button>
        </div>
      </div>
      <div data-area="spk" className="gba-spk" aria-hidden="true"><i /><i /><i /><i /><i /></div>
    </section>
  );
}
