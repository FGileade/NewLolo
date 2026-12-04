/**
 * ADVENTURES OF LOLO - ALBW DIORAMA & GBA EDITION
 * Single persistent ConsoleShell from TITLE through PLAYING, PAUSED, GAME_OVER, and ALL_CLEAR
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameEngine } from './game/useGameEngine';
import { HeroSkin, spriteAtlas } from './game/spriteAtlas';
import { LEVELS } from './game/levels';
import { GameCanvas } from './components/GameCanvas';
import { DioramaCanvas } from './components/DioramaCanvas';
import type { GraphicsMode } from './components/NESHud';
import { ConsoleShell, type ConsolePanel, type SettingsTab } from './components/ConsoleShell';
import { sound } from './game/sound';
import { LevelSelectModal } from './components/LevelSelectModal';
import { StoryModal } from './components/StoryModal';
import { GameOverModal } from './components/GameOverModal';
import { EndingScreen } from './components/EndingScreen';
import { PixelSpriteIcon } from './components/PixelSpriteIcon';

const SKIN_STORAGE_KEY = 'NEW_LOLO_HERO_SKIN_V1';
const GFX_STORAGE_KEY = 'NEW_LOLO_GRAPHICS_MODE_V1';
const RESTART_CONFIRM_MIN_MS = 400;
const RESTART_CONFIRM_MAX_MS = 4000;
const RESTART_CONFIRM_TEXT = 'Toque de novo para reiniciar';

const HERO_OPTIONS: { id: HeroSkin; label: string; spriteKey: 'HERO_BLUE' | 'HERO_SLIME' | 'HERO_NINJA' }[] = [
  { id: 'BLUE_HERO', label: 'Lolo Azul', spriteKey: 'HERO_BLUE' },
  { id: 'BLUE_SLIME', label: 'Lolo Slime', spriteKey: 'HERO_SLIME' },
  { id: 'GREEN_NINJA', label: 'Ninja', spriteKey: 'HERO_NINJA' }
];

export default function App() {
  const [panelStack, setPanelStack] = useState<ConsolePanel[]>([]);
  const [titleMenuOpen, setTitleMenuOpen] = useState(false);
  const [muted, setMuted] = useState(sound.getIsMuted());
  const [restartConfirmVisible, setRestartConfirmVisible] = useState(false);
  const wasPlayingRef = useRef(false);
  const restartConfirmAtRef = useRef<number | null>(null);
  const restartConfirmTimerRef = useRef<number | null>(null);
  const requestRestartRoomRef = useRef<() => void>(() => {});

  const activePanel: ConsolePanel | null = panelStack.length > 0 ? panelStack[panelStack.length - 1] : null;

  const handleToggleMute = useCallback(() => {
    setMuted(sound.toggleMute());
  }, []);

  const pauseFromKeyboard = useCallback(() => {
    wasPlayingRef.current = true;
    setPanelStack(['start']);
    setScreenRef.current('PAUSED');
  }, []);

  const clearRestartConfirm = useCallback(() => {
    if (restartConfirmTimerRef.current !== null) {
      window.clearTimeout(restartConfirmTimerRef.current);
      restartConfirmTimerRef.current = null;
    }
    restartConfirmAtRef.current = null;
    setRestartConfirmVisible(false);
  }, []);

  const triggerRestartShortcut = useCallback(() => {
    requestRestartRoomRef.current();
  }, []);

  const {
    screen,
    setScreen,
    liveRef,
    currentLevel,
    unlockedLevel,
    crtEnabled,
    setCrtEnabled,
    player,
    hearts,
    movePlayer,
    shootMagic,
    useSpecialPower,
    resetRoom,
    undo,
    startGame,
    continueGame
  } = useGameEngine({
    keyboardBlocked: activePanel !== null,
    onPauseShortcut: pauseFromKeyboard,
    onMuteShortcut: handleToggleMute,
    onRestartShortcut: triggerRestartShortcut
  });

  const setScreenRef = useRef(setScreen);
  setScreenRef.current = setScreen;

  const [heroSkin, setHeroSkin] = useState<HeroSkin>(() => {
    try {
      const saved = localStorage.getItem(SKIN_STORAGE_KEY) as HeroSkin | null;
      if (saved === 'BLUE_HERO' || saved === 'BLUE_SLIME' || saved === 'GREEN_NINJA') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'BLUE_HERO';
  });

  const [graphicsMode, setGraphicsMode] = useState<GraphicsMode>(() => {
    try {
      const saved = localStorage.getItem(GFX_STORAGE_KEY) as GraphicsMode | null;
      if (saved === '3D_ALBW' || saved === '2D_GBA') {
        return saved;
      }
    } catch {
      // ignore
    }
    return '3D_ALBW';
  });

  useEffect(() => {
    spriteAtlas.load();
  }, []);

  // Clear start/level panels when transitioning to terminal screens
  useEffect(() => {
    if (screen === 'GAME_OVER' || screen === 'ALL_CLEAR') {
      wasPlayingRef.current = false;
      setPanelStack([]);
    }
  }, [screen]);

  useEffect(() => {
    clearRestartConfirm();
  }, [currentLevel.id, screen, activePanel, player.isDead, player.isVictory, clearRestartConfirm]);

  useEffect(() => clearRestartConfirm, [clearRestartConfirm]);

  const requestRestartRoom = useCallback(() => {
    const livePlayer = liveRef.current.player;
    if (screen !== 'PLAYING' || activePanel !== null || livePlayer.isDead || livePlayer.isVictory) {
      clearRestartConfirm();
      return;
    }
    const now = performance.now();
    const armedAt = restartConfirmAtRef.current;

    if (armedAt !== null) {
      const elapsed = now - armedAt;
      if (elapsed < RESTART_CONFIRM_MIN_MS) return;
      if (elapsed <= RESTART_CONFIRM_MAX_MS) {
        clearRestartConfirm();
        resetRoom();
        return;
      }
    }

    if (restartConfirmTimerRef.current !== null) {
      window.clearTimeout(restartConfirmTimerRef.current);
    }
    restartConfirmAtRef.current = now;
    setRestartConfirmVisible(true);
    restartConfirmTimerRef.current = window.setTimeout(() => {
      restartConfirmTimerRef.current = null;
      restartConfirmAtRef.current = null;
      setRestartConfirmVisible(false);
    }, RESTART_CONFIRM_MAX_MS);
  }, [screen, activePanel, liveRef, clearRestartConfirm, resetRoom]);

  requestRestartRoomRef.current = requestRestartRoom;

  const remainingHearts = hearts.filter(heart => !heart.collected).length;
  const readyPower = Boolean(player.powerType && player.powerAvailable && !player.powerUsed);
  const safeUnlockedIndex = Math.max(0, Math.min(unlockedLevel, LEVELS.length - 1));
  const continueRoom = LEVELS[safeUnlockedIndex] || LEVELS[0];
  const unlockedCount = Math.min(LEVELS.length, safeUnlockedIndex + 1);
  const hasProgress = unlockedLevel > 0;
  const inMatch = screen === 'PLAYING' || screen === 'PAUSED';

  const closeAllPanels = useCallback((resumeIfPaused = true) => {
    setPanelStack([]);
    if (resumeIfPaused && (wasPlayingRef.current || screen === 'PAUSED')) {
      wasPlayingRef.current = false;
      setScreen('PLAYING');
    } else if (!resumeIfPaused) {
      wasPlayingRef.current = false;
    }
  }, [screen, setScreen]);

  const openRootPanel = useCallback((next: ConsolePanel) => {
    if (screen === 'PLAYING') {
      wasPlayingRef.current = true;
      setScreen('PAUSED');
    } else if (screen === 'PAUSED') {
      wasPlayingRef.current = true;
    }
    setPanelStack([next]);
  }, [screen, setScreen]);

  const pushPanel = useCallback((next: ConsolePanel) => {
    if (screen === 'PLAYING') {
      wasPlayingRef.current = true;
      setScreen('PAUSED');
    }
    setPanelStack(prev => [...prev, next]);
  }, [screen, setScreen]);

  const handleBackPanel = useCallback(() => {
    if (panelStack.length === 0) {
      setTitleMenuOpen(false);
      return;
    }
    if (panelStack.length === 1) {
      closeAllPanels(true);
      return;
    }
    setPanelStack(prev => prev.slice(0, -1));
  }, [panelStack.length, closeAllPanels]);

  const handleToggleMenu = useCallback(() => {
    if (panelStack[0] === 'settings') {
      closeAllPanels(true);
    } else {
      openRootPanel('settings');
    }
  }, [panelStack, closeAllPanels, openRootPanel]);

  const handleToggleStart = useCallback(() => {
    if (screen === 'TITLE' && !titleMenuOpen && !activePanel) {
      setTitleMenuOpen(true);
    } else if (activePanel) {
      closeAllPanels(true);
    } else {
      openRootPanel('settings');
    }
  }, [activePanel, screen, titleMenuOpen, closeAllPanels, openRootPanel]);

  const handleSelectHeroSkin = (skin: HeroSkin) => {
    sound.playSelect();
    setHeroSkin(skin);
    try {
      localStorage.setItem(SKIN_STORAGE_KEY, skin);
    } catch {
      // ignore
    }
  };

  const handleToggleGraphicsMode = () => {
    setGraphicsMode(prev => {
      const next: GraphicsMode = prev === '3D_ALBW' ? '2D_GBA' : '3D_ALBW';
      try {
        localStorage.setItem(GFX_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleStartNewGame = () => {
    closeAllPanels(false);
    startGame(0);
  };

  const handleContinueGame = () => {
    closeAllPanels(false);
    continueGame();
  };

  const handleSelectLevel = (levelIndex: number) => {
    closeAllPanels(false);
    startGame(levelIndex);
  };

  const handleRestartRoom = () => {
    clearRestartConfirm();
    if (liveRef.current.player.isDead || liveRef.current.player.isVictory) {
      closeAllPanels(true);
      return;
    }
    closeAllPanels(false);
    resetRoom();
  };

  const handleGoHome = () => {
    closeAllPanels(false);
    sound.stopBgm();
    setTitleMenuOpen(false);
    setScreen('TITLE');
  };

  const statusBar = inMatch ? (
    <>
      <span>M{currentLevel.world}-{currentLevel.roomNumber}</span>
      <span>{remainingHearts} corações</span>
      <span>{player.shots} magia</span>
      <span>{player.lives} vidas</span>
      <span>{player.score} pts</span>
    </>
  ) : screen === 'GAME_OVER' ? (
    <>
      <span>GAME OVER</span>
      <span>{player.score} pts</span>
    </>
  ) : screen === 'ALL_CLEAR' ? (
    <>
      <span>50/50 SALAS</span>
      <span>{player.score} pts</span>
    </>
  ) : null;

  const panelLabel =
    activePanel === 'settings'
      ? 'Configurações'
      : activePanel === 'levels'
      ? 'Seleção de salas'
      : activePanel === 'manual'
      ? 'História e manual'
      : inMatch
      ? 'Partida pausada'
      : 'Menu Start';

  const panelContent =
    activePanel === 'settings' ? (tab: SettingsTab) => {
      if (tab === 'Áudio') {
        return <button type="button" aria-pressed={!muted} onClick={handleToggleMute}>
          Áudio: {muted ? 'Desligado' : 'Ligado'}
        </button>;
      }
      if (tab === 'Personagem') {
        return HERO_OPTIONS.map(option => (
          <button type="button" key={option.id} aria-pressed={heroSkin === option.id}
            onClick={() => handleSelectHeroSkin(option.id)} className="gba-panel-hero-btn">
            <PixelSpriteIcon spriteKey={option.spriteKey} alt="" className="w-8 h-8" />
            {option.label}
          </button>
        ));
      }
      if (tab === 'Console') return null;
      return <>
        {inMatch && <button type="button" onClick={() => closeAllPanels(true)}>Retomar partida</button>}
        <button type="button" onClick={handleToggleGraphicsMode}>
          Modo: {graphicsMode === '3D_ALBW' ? '3D Diorama' : '2D GBA'}
        </button>
        {graphicsMode === '2D_GBA' && (
          <button type="button" aria-pressed={crtEnabled} onClick={() => setCrtEnabled(value => !value)}>
            Efeito CRT: {crtEnabled ? 'Ligado' : 'Desligado'}
          </button>
        )}
        <button type="button" onClick={() => pushPanel('levels')}>Seleção de salas</button>
        <button type="button" onClick={() => pushPanel('manual')}>História e manual</button>
        {inMatch && <button type="button" onClick={() => pushPanel('start')}>Opções da partida</button>}
      </>;
    } : activePanel === 'start' ? (
      <>
        <div className="gba-display-panel-head">
          <h2>{inMatch ? 'Partida pausada' : screen === 'GAME_OVER' ? 'Fim de jogo' : screen === 'ALL_CLEAR' ? 'Vitória' : 'Iniciar'}</h2>
        </div>
        <div className="gba-panel-list">
          {inMatch ? (
            <>
              <button type="button" className="gba-panel-primary" onClick={() => closeAllPanels(true)}>
                Retomar
              </button>
              <button type="button" onClick={handleRestartRoom}>
                Reiniciar sala
              </button>
              <button type="button" onClick={() => pushPanel('levels')}>
                Escolher sala ({unlockedCount}/{LEVELS.length})
              </button>
              <button type="button" onClick={handleGoHome}>
                Voltar ao título
              </button>
            </>
          ) : screen === 'GAME_OVER' ? (
            <>
              <button type="button" className="gba-panel-primary" onClick={handleContinueGame}>
                Continuar (5 vidas)
              </button>
              <button type="button" onClick={() => pushPanel('levels')}>
                Escolher sala ({unlockedCount}/{LEVELS.length})
              </button>
              <button type="button" onClick={handleGoHome}>
                Voltar ao título
              </button>
              <button type="button" onClick={() => closeAllPanels(false)}>
                Fechar
              </button>
            </>
          ) : screen === 'ALL_CLEAR' ? (
            <>
              <button type="button" className="gba-panel-primary" onClick={handleStartNewGame}>
                Novo jogo
              </button>
              <button type="button" onClick={() => pushPanel('levels')}>
                Escolher sala ({unlockedCount}/{LEVELS.length})
              </button>
              <button type="button" onClick={handleGoHome}>
                Voltar ao título
              </button>
              <button type="button" onClick={() => closeAllPanels(false)}>
                Fechar
              </button>
            </>
          ) : (
            <>
              <button type="button" className="gba-panel-primary" onClick={handleStartNewGame}>
                Novo jogo
              </button>
              {hasProgress && (
                <button type="button" onClick={handleContinueGame}>
                  Continuar (M{continueRoom.world}-{continueRoom.roomNumber})
                </button>
              )}
              <button type="button" onClick={() => pushPanel('levels')}>
                Escolher sala ({unlockedCount}/{LEVELS.length})
              </button>
              <button type="button" onClick={() => closeAllPanels(false)}>
                Fechar
              </button>
            </>
          )}
        </div>
      </>
    ) : activePanel === 'levels' ? (
      <LevelSelectModal
        unlockedLevel={unlockedLevel}
        onSelectLevel={handleSelectLevel}
        onClose={handleBackPanel}
        backLabel={panelStack.length > 1 ? 'Voltar' : 'Fechar'}
      />
    ) : activePanel === 'manual' ? (
      <StoryModal
        onClose={handleBackPanel}
        backLabel={panelStack.length > 1 ? 'Voltar' : 'Fechar'}
      />
    ) : null;

  return (
    <main className="lolo-console-page select-none">
      <ConsoleShell
        screen={screen}
        titleMenuOpen={titleMenuOpen}
        activePanel={activePanel}
        panelDepth={panelStack.length}
        panelContent={panelContent}
        panelLabel={panelLabel}
        settingsSummary={
          <div className="lolo-settings-summary">
            <PixelSpriteIcon spriteKey={spriteAtlas.getHeroSpriteKey(heroSkin)} alt="" className="lolo-settings-portrait" />
            <div>
              <strong>{HERO_OPTIONS.find(option => option.id === heroSkin)?.label}</strong>
              <p>{inMatch ? `Mundo ${currentLevel.world} · Sala ${currentLevel.roomNumber}` : `${unlockedCount}/${LEVELS.length} salas liberadas`}</p>
              {inMatch && <p>{player.lives} vidas · {player.score} pontos</p>}
            </div>
          </div>
        }
        hint={currentLevel.hint}
        notice={restartConfirmVisible && !player.isDead && !player.isVictory ? RESTART_CONFIRM_TEXT : null}
        status={statusBar}
        bLabel={readyPower ? 'B: usar poder especial' : 'B: reiniciar sala'}
        onMove={movePlayer}
        onA={shootMagic}
        onB={readyPower ? useSpecialPower : requestRestartRoom}
        onUndo={undo}
        onRestart={requestRestartRoom}
        onToggleMenu={handleToggleMenu}
        onToggleStart={handleToggleStart}
        onBackPanel={handleBackPanel}
        onToggleMuteShortcut={handleToggleMute}
      >
        {inMatch && (
          <div className="gba-lolo-stage">
            {graphicsMode === '3D_ALBW' ? (
              <DioramaCanvas liveRef={liveRef} heroSkin={heroSkin} />
            ) : (
              <GameCanvas
                liveRef={liveRef}
                crtEnabled={crtEnabled}
                heroSkin={heroSkin}
              />
            )}

            {player.isDead && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 font-pixel pointer-events-none">
                <span className="text-[#e0394c] text-base font-bold">DERROTADO!</span>
                <span className="text-[10px] text-[#fce2ca] mt-1 max-w-[240px] text-center px-3">
                  {player.deathReason || 'Tente novamente!'}
                </span>
              </div>
            )}

            {player.isVictory && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#141b1b]/75 font-pixel pointer-events-none">
                <span className="text-[#ffe18d] text-base font-bold">SALA CONCLUÍDA!</span>
                <span className="text-xs text-[#adbc3a] mt-1 font-bold">+500 PONTOS</span>
              </div>
            )}
          </div>
        )}

        {screen === 'TITLE' && (
          <section id="campaign" data-screen={titleMenuOpen ? 'title' : 'press'} aria-label="Menu inicial">
            <div className="illustration" aria-hidden="true">
              <div className="art lolo-title-art">
                <PixelSpriteIcon spriteKey={spriteAtlas.getHeroSpriteKey(heroSkin)} alt="" className="lolo-title-hero" />
                <PixelSpriteIcon spriteKey="PRINCESS_LALA" alt="" className="lolo-title-hero" />
              </div>
            </div>
            <h1 className="lolo-title-name">Adventures of Lolo</h1>
            <div className="content">
              <div className="main-menu">
                {titleMenuOpen ? (
                  <>
                    {hasProgress && <button className="option" type="button" onClick={handleContinueGame}>Continuar</button>}
                    <button className="option" type="button" onClick={handleStartNewGame}>Novo jogo</button>
                  </>
                ) : (
                  <button className="option" type="button" onClick={() => setTitleMenuOpen(true)}>Pressione A ou toque</button>
                )}
              </div>
              {titleMenuOpen && (
                <div className="hints">
                  <span className="hint-info"><kbd>A</kbd> Selecionar</span>
                  <button className="hint" type="button" data-console-shortcut onClick={handleBackPanel}><kbd>B</kbd> Voltar</button>
                </div>
              )}
            </div>
          </section>
        )}

        {screen === 'GAME_OVER' && (
          <div className="gba-lolo-screen">
            <GameOverModal
              score={player.score}
              onContinue={handleContinueGame}
              onGoHome={handleGoHome}
            />
          </div>
        )}

        {screen === 'ALL_CLEAR' && (
          <div className="gba-lolo-screen">
            <EndingScreen
              score={player.score}
              heroSkin={heroSkin}
              onGoHome={handleGoHome}
            />
          </div>
        )}
      </ConsoleShell>
    </main>
  );
}
