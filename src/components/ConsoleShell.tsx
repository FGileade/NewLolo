import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Gamepad2 } from 'lucide-react';
import type { Direction, GameScreen } from '../game/types';
import './console-reference.css';
import './console-shell.css';
import './pausa.css';

/* PAUSA no padrão oficial Gileade GB: abas Mochila / Configurações / Jornada. */
export type PauseTab = 'mochila' | 'config' | 'jornada';
export const pauseTabs: { id: PauseTab; label: string }[] = [
  { id: 'mochila', label: 'Mochila' },
  { id: 'config', label: 'Configurações' },
  { id: 'jornada', label: 'Jornada' },
];
export const configTabs = ['Jogo', 'Personagem', 'Áudio', 'Console'] as const;
export type ConfigTab = typeof configTabs[number];
export const journeyTabs = ['Partida', 'Fases', 'Guia'] as const;
export type JourneyTab = typeof journeyTabs[number];
export interface ConsolePanel {
  tab: PauseTab;
  config: ConfigTab;
  jornada: JourneyTab;
}
export const DEFAULT_PANEL: ConsolePanel = { tab: 'jornada', config: 'Jogo', jornada: 'Partida' };

type Theme = 'mario' | 'blue' | 'zelda' | 'metroid';

const THEME_STORAGE_KEY = 'NEW_LOLO_CONSOLE_THEME';
const DEFAULT_THEME: Theme = 'mario';
const themes: { id: Theme; label: string; swatch: string }[] = [
  { id: 'mario', label: 'Vermelho', swatch: '#d9473f' },
  { id: 'blue', label: 'Azul', swatch: '#405fb0' },
  { id: 'zelda', label: 'Verde', swatch: '#5ca866' },
  { id: 'metroid', label: 'Roxo', swatch: '#75409a' },
];
const directions = [
  ['UP', 'u', '▲', 'Cima'],
  ['LEFT', 'l', '◀', 'Esquerda'],
  ['RIGHT', 'r', '▶', 'Direita'],
  ['DOWN', 'd', '▼', 'Baixo'],
] as const;
const ITEM_SELECTOR = 'button:not(:disabled, [data-console-shortcut])';

function subTabsOf(tab: PauseTab): readonly string[] {
  if (tab === 'config') return configTabs;
  if (tab === 'jornada') return journeyTabs;
  return [];
}

interface ConsoleShellProps {
  children: ReactNode;
  status: ReactNode;
  screen: GameScreen;
  titleMenuOpen: boolean;
  activePanel: ConsolePanel | null;
  panelContent: (panel: ConsolePanel) => ReactNode;
  pauseHero: ReactNode;
  hint: string;
  onMove: (direction: Direction) => void;
  onDirectionHoldChange?: (direction: Direction, pressed: boolean) => void;
  onA: () => void;
  onB: () => void;
  onL: () => void;
  onR: () => void;
  onSelect?: () => void;
  onPanelChange: (next: ConsolePanel) => void;
  onToggleMenu: (origin?: HTMLButtonElement) => void;
  onToggleStart: (origin?: HTMLButtonElement) => void;
  onBackPanel: () => void;
  onToggleMuteShortcut?: () => void;
  directBoardControl?: boolean;
  consoleExtraContent?: ReactNode;
  tabLabels?: Partial<Record<PauseTab, string>>;
  subTabLabels?: Record<string, string>;
  appAriaLabel?: string;
  controlLabels?: {
    a?: string;
    b?: string;
    l?: string;
    r?: string;
    select?: string;
  };
}

export function ConsoleShell({
  children, status, screen, titleMenuOpen, activePanel, panelContent, pauseHero,
  hint, onMove, onDirectionHoldChange, onA, onB, onL, onR, onSelect,
  onPanelChange, onToggleMenu, onToggleStart, onBackPanel, onToggleMuteShortcut,
  directBoardControl = false, consoleExtraContent, tabLabels, subTabLabels,
  appAriaLabel = 'Console Guardiões do Castelo', controlLabels,
}: ConsoleShellProps) {
  const shell = useRef<HTMLElement>(null);
  const displayEl = useRef<HTMLDivElement>(null);
  const panelEl = useRef<HTMLElement>(null);
  const contentEl = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);
  const repeat = useRef<number | undefined>(undefined);
  const pointer = useRef<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [fullscreenFallback, setFullscreenFallback] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      return themes.find(({ id }) => id === savedTheme)?.id ?? DEFAULT_THEME;
    } catch { return DEFAULT_THEME; }
  });

  const heldDirectionRef = useRef<Direction | null>(null);
  const directControlRef = useRef(directBoardControl);
  directControlRef.current = directBoardControl;
  const holdCallbackRef = useRef(onDirectionHoldChange);
  holdCallbackRef.current = onDirectionHoldChange;

  const hasPanel = activePanel !== null;
  const boardInteractive = directBoardControl ? !hasPanel : (screen === 'PLAYING' && !hasPanel);
  const boardInteractiveRef = useRef(boardInteractive);
  boardInteractiveRef.current = boardInteractive;
  const activePanelRef = useRef(activePanel);
  activePanelRef.current = activePanel;
  const currentSub = activePanel?.tab === 'config' ? activePanel.config : activePanel?.tab === 'jornada' ? activePanel.jornada : null;
  const panelKey = activePanel ? `${activePanel.tab}:${currentSub ?? ''}` : '';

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
    if (heldDirectionRef.current !== null) {
      const released = heldDirectionRef.current;
      heldDirectionRef.current = null;
      holdCallbackRef.current?.(released, false);
    }
  }

  function startDirection(event: PointerEvent<HTMLButtonElement>, direction: Direction) {
    if (!boardInteractive || event.button !== 0 || pointer.current !== null) return;
    pointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (directControlRef.current && holdCallbackRef.current) {
      heldDirectionRef.current = direction;
      holdCallbackRef.current(direction, true);
      return;
    }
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
    return activePanelRef.current ? contentEl.current : displayEl.current;
  }

  function changeTab(delta: number) {
    const panel = activePanelRef.current;
    if (!panel) return;
    const index = pauseTabs.findIndex(({ id }) => id === panel.tab);
    const next = pauseTabs[(index + delta + pauseTabs.length) % pauseTabs.length].id;
    onPanelChange({ ...panel, tab: next });
  }

  function selectTab(tab: PauseTab) {
    const panel = activePanelRef.current;
    if (panel) onPanelChange({ ...panel, tab });
  }

  function changeSubTab(delta: number) {
    const panel = activePanelRef.current;
    if (!panel) return;
    if (panel.tab === 'config') {
      const index = configTabs.indexOf(panel.config);
      onPanelChange({ ...panel, config: configTabs[(index + delta + configTabs.length) % configTabs.length] });
    } else if (panel.tab === 'jornada') {
      const index = journeyTabs.indexOf(panel.jornada);
      onPanelChange({ ...panel, jornada: journeyTabs[(index + delta + journeyTabs.length) % journeyTabs.length] });
    }
  }

  function selectSubTab(sub: string) {
    const panel = activePanelRef.current;
    if (!panel) return;
    if (panel.tab === 'config') onPanelChange({ ...panel, config: sub as ConfigTab });
    if (panel.tab === 'jornada') onPanelChange({ ...panel, jornada: sub as JourneyTab });
  }

  function navigateDisplay(delta: number) {
    const panel = activePanelRef.current;
    if (panel?.tab === 'jornada' && panel.jornada === 'Guia' && panelEl.current) {
      panelEl.current.scrollBy({ top: delta * 72, behavior: 'smooth' });
      return;
    }
    const container = getInteractiveContainer();
    const items = Array.from(container?.querySelectorAll<HTMLButtonElement>(ITEM_SELECTOR) ?? []);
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
    const items = Array.from(container?.querySelectorAll<HTMLButtonElement>(ITEM_SELECTOR) ?? []);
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

  // Foco: ao abrir a PAUSA e a cada troca de aba ou sub-aba vai para o primeiro item.
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (activePanel) {
      stopDirection();
      if (!wasOpenRef.current) {
        wasOpenRef.current = true;
        if (!returnFocus.current && document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
          returnFocus.current = document.activeElement;
        }
      }
      panelEl.current?.scrollTo({ top: 0 });
      const first = contentEl.current?.querySelector<HTMLButtonElement>(ITEM_SELECTOR)
        ?? panelEl.current?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')
        ?? null;
      activeItemRef.current = first;
      first?.focus({ preventScroll: true });
      return;
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const target = returnFocus.current;
      returnFocus.current = null;
      if (target && target.isConnected && !(target as HTMLButtonElement).disabled) {
        target.focus({ preventScroll: true });
      } else if (screen !== 'PLAYING') {
        const first = displayEl.current?.querySelector<HTMLButtonElement>(ITEM_SELECTOR) ?? null;
        activeItemRef.current = first;
        first?.focus({ preventScroll: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelKey, screen]);

  // Auto-focus first button on non-playing screens when no panel is open
  useEffect(() => {
    if (activePanel || screen === 'PLAYING' || screen === 'PAUSED') return;
    const first = displayEl.current?.querySelector<HTMLButtonElement>(ITEM_SELECTOR) ?? null;
    activeItemRef.current = first;
    first?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, hasPanel, titleMenuOpen]);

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

  // Teclado com a PAUSA aberta ou nas telas de título, fim de jogo e vitória
  const keyActionRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyActionRef.current = (event: KeyboardEvent) => {
      if (boardInteractiveRef.current) return;
      const key = event.key.toLowerCase();
      const isInteractiveTarget = event.target instanceof HTMLElement && Boolean(event.target.closest('button, a, input, select'));
      const panel = activePanelRef.current;

      if (panel) {
        if (key === 'l' || key === 'q' || key === 'r' || key === 'e') {
          event.preventDefault();
          if (!event.repeat) changeTab(key === 'l' || key === 'q' ? -1 : 1);
          return;
        }
        if (key === 'arrowleft' || key === 'arrowright' || key === 'a' || key === 'd') {
          event.preventDefault();
          changeSubTab(key === 'arrowleft' || key === 'a' ? -1 : 1);
          return;
        }
        if (key === 'c') {
          event.preventDefault();
          if (!event.repeat) selectTab('mochila');
          return;
        }
        if (key === 'p' && panel.tab === 'jornada') {
          event.preventDefault();
          if (!event.repeat) onBackPanel();
          return;
        }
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
        if (!panel && !(screen === 'TITLE' && titleMenuOpen)) return;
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

  // Controle físico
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
        if (activePanelRef.current) {
          if (key === 'L' || key === 'R') { changeTab(key === 'L' ? -1 : 1); return; }
          if (key === 'LEFT' || key === 'RIGHT') { changeSubTab(key === 'LEFT' ? -1 : 1); return; }
          if (key === 'SELECT') { selectTab('mochila'); return; }
        }
        if (key === 'UP' || key === 'LEFT') navigateDisplay(-1);
        if (key === 'DOWN' || key === 'RIGHT') navigateDisplay(1);
        if (key === 'A') confirmDisplay();
        if (key === 'B' && (activePanelRef.current || (screen === 'TITLE' && titleMenuOpen))) onBackPanel();
        return;
      }
      if (key === 'A') onA();
      if (key === 'B') onB();
      if (key === 'L') onL();
      if (key === 'R') onR();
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

      if (directControlRef.current && !activePanelRef.current) {
        previous = new Set();
        repeatAt.clear();
        frame = requestAnimationFrame(poll);
        return;
      }

      const panelJustChanged = lastInteractive !== boardInteractiveRef.current || lastPanel !== activePanelRef.current;
      if (panelJustChanged) {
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
        if (panelJustChanged) {
          previous = pressed;
          frame = requestAnimationFrame(poll);
          return;
        }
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

  const subTabs = activePanel ? subTabsOf(activePanel.tab) : [];
  const pauseTitle = activePanel?.tab === 'config' ? 'Configurações' : 'Pausa';

  return (
    <section
      ref={shell}
      id="lolo-console"
      className={`gba${fullscreenFallback ? ' pseudo' : ''}`}
      data-theme={theme === 'blue' ? undefined : theme}
      aria-label={appAriaLabel}
      onContextMenu={event => event.preventDefault()}
      onDragStart={event => event.preventDefault()}
    >
      <div data-area="l">
        <button type="button" className="gba-ombro" aria-label={controlLabels?.l ?? 'L: magia ou aba anterior'} onClick={() => {
          if (hasPanel) changeTab(-1);
          else if (boardInteractive) onL();
        }}>L</button>
      </div>
      <div data-area="r">
        <button type="button" className="gba-ombro" aria-label={controlLabels?.r ?? 'R: poder especial ou próxima aba'} onClick={() => {
          if (hasPanel) changeTab(1);
          else if (boardInteractive) onR();
        }}>R</button>
      </div>
      <div className="gba-peq gba-gear">
        <button id="j-gear" type="button" aria-label="Abrir configurações" aria-expanded={activePanel?.tab === 'config'} onClick={event => {
          if (!hasPanel) returnFocus.current = event.currentTarget;
          onToggleMenu(event.currentTarget);
        }}><Gamepad2 className="gba-gear-icon" size={22} strokeWidth={2.2} aria-hidden="true" /></button>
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
        </div>
      </div>
      {activePanel && (
        <section
          ref={panelEl}
          id="lolo-pausa"
          className="lolo-pausa"
          role="dialog"
          aria-modal="true"
          aria-label={pauseTitle}
          onFocusCapture={(event) => {
            if (event.target instanceof HTMLButtonElement && contentEl.current?.contains(event.target)) {
              activeItemRef.current = event.target;
            }
          }}
        >
          <header className="pausa-header">
            <h2>{pauseTitle}</h2>
            <button type="button" className="pausa-close" data-console-shortcut aria-label="Fechar" onClick={onBackPanel}>✕</button>
          </header>
          <div className="pause-body">
            <aside className="pause-hero">{pauseHero}</aside>
            <div className="pause-main">
              <div className="pausa-tabs" role="tablist" aria-label="Menu">
                {pauseTabs.map(({ id, label }) => (
                  <button type="button" role="tab" key={id} id={`pausa-tab-${id}`} data-console-shortcut
                    aria-selected={activePanel.tab === id} aria-controls="lolo-pausa-panel"
                    onClick={() => selectTab(id)}>{tabLabels?.[id] ?? label}</button>
                ))}
              </div>
              {subTabs.length > 0 && (
                <div className="pausa-subtabs" role="tablist" aria-label={activePanel.tab === 'config' ? 'Configurações' : 'Jornada'}>
                  {subTabs.map(sub => (
                    <button type="button" role="tab" key={sub} data-console-shortcut aria-selected={currentSub === sub}
                      aria-controls="lolo-pausa-panel" onClick={() => selectSubTab(sub)}>{subTabLabels?.[sub] ?? sub}</button>
                  ))}
                </div>
              )}
              <div ref={contentEl} className="pausa-panel" id="lolo-pausa-panel" role="tabpanel"
                aria-labelledby={`pausa-tab-${activePanel.tab}`}>
                {panelContent(activePanel)}
                {activePanel.tab === 'config' && activePanel.config === 'Console' && <>
                  <h3 className="pause-section">Cor do console</h3>
                  {themes.map(({ id, label, swatch }) => (
                    <button type="button" key={id} className="pause-item pause-theme" aria-pressed={theme === id} onClick={() => chooseTheme(id)}>
                      <span className="theme-swatch" style={{ background: swatch }} aria-hidden="true" />{label}
                    </button>
                  ))}
                  <button type="button" className="pause-item" onClick={toggleFullscreen}>
                    Tela cheia<small>Liga ou desliga</small>
                  </button>
                  {consoleExtraContent}
                </>}
              </div>
            </div>
          </div>
          <footer className="pausa-footer">
            <div className="pausa-hints">
              <button type="button" data-console-shortcut onClick={confirmDisplay}><kbd>A</kbd> Confirmar</button>
              <button type="button" data-console-shortcut onClick={onBackPanel}><kbd>B</kbd> Voltar</button>
            </div>
            <p className="pausa-signature">Developed by <a href="https://gileadehub.com.br" target="_blank" rel="noopener noreferrer">Gileade HUB</a></p>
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
              onPointerMove={event => {
                if (pointer.current !== event.pointerId) return;
                const bounds = event.currentTarget.getBoundingClientRect();
                if (event.clientX < bounds.left || event.clientX > bounds.right ||
                    event.clientY < bounds.top || event.clientY > bounds.bottom) {
                  stopDirection();
                }
              }}
              onPointerUp={event => {
                if (pointer.current === event.pointerId) stopDirection();
              }}
              onPointerCancel={event => { if (pointer.current === event.pointerId) stopDirection(); }}
              onLostPointerCapture={event => { if (pointer.current === event.pointerId) stopDirection(); }}
              onMouseDown={event => {
                if (!boardInteractive) event.preventDefault();
              }}
              onClick={event => {
                if (boardInteractive) {
                  if (event.detail === 0) onMove(direction);
                } else if (hasPanel && (direction === 'LEFT' || direction === 'RIGHT')) {
                  changeSubTab(direction === 'LEFT' ? -1 : 1);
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
            aria-label={hasPanel ? 'B: voltar ou fechar' : (controlLabels?.b ?? 'B: puxar')}
            disabled={!boardInteractive && !hasPanel && !(screen === 'TITLE' && titleMenuOpen)}
            onPointerDown={event => {
              if (directBoardControl && boardInteractive && event.button === 0) {
                event.preventDefault();
                onB();
              }
            }}
            onMouseDown={event => {
              if (!boardInteractive) event.preventDefault();
            }}
            onClick={event => {
              if (directBoardControl && boardInteractive) {
                if (event.detail === 0) onB();
              } else if (boardInteractive) {
                onB();
              } else if (hasPanel || titleMenuOpen) {
                onBackPanel();
              }
            }}
          >
            B
          </button>
          <button
            type="button"
            className="a"
            aria-label={boardInteractive ? (controlLabels?.a ?? 'A: empurrar') : 'A: confirmar'}
            onPointerDown={event => {
              if (directBoardControl && boardInteractive && event.button === 0) {
                event.preventDefault();
                onA();
              }
            }}
            onMouseDown={event => {
              if (!boardInteractive) event.preventDefault();
            }}
            onClick={event => {
              if (directBoardControl && boardInteractive) {
                if (event.detail === 0) onA();
              } else if (boardInteractive) {
                onA();
              } else {
                confirmDisplay();
              }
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
            aria-label={hasPanel ? 'Select: abrir resumo' : (controlLabels?.select ?? 'Select: dica da sala')}
            aria-expanded={!onSelect && showHint && boardInteractive}
            disabled={!boardInteractive && !hasPanel}
            onClick={() => {
              if (hasPanel) selectTab('mochila');
              else if (onSelect) onSelect();
              else setShowHint(value => !value);
            }}
          ><i className="gba-control-icon gba-control-icon--view" aria-hidden="true" /></button>
        </div>
        <div className="gba-peq">
          <button
            type="button"
            id="j-start"
            aria-label="Start: abrir ou fechar a pausa"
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
