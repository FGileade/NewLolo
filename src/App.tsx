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
import { ConsoleShell, DEFAULT_PANEL, type ConsolePanel, type PauseTab } from './components/ConsoleShell';
import type { SpecialPowerType } from './game/types';
import { sound } from './game/sound';
import { LevelSelectModal } from './components/LevelSelectModal';
import { StoryModal } from './components/StoryModal';
import { GameOverModal } from './components/GameOverModal';
import { EndingScreen } from './components/EndingScreen';
import { PixelSpriteIcon } from './components/PixelSpriteIcon';
import { getNextStep, ONBOARDING_ROOM_ID, readOnboardingDone, writeOnboardingDone } from './game/onboarding';

const SKIN_STORAGE_KEY = 'NEW_LOLO_HERO_SKIN_V1';
const GFX_STORAGE_KEY = 'NEW_LOLO_GRAPHICS_MODE_V1';
const RESTART_CONFIRM_MIN_MS = 400;
const RESTART_CONFIRM_MAX_MS = 4000;
const RESTART_CONFIRM_TEXT = 'Toque de novo para reiniciar';

const HERO_OPTIONS: { id: HeroSkin; label: string; spriteKey: 'HERO_BLUE' | 'HERO_NINJA' }[] = [
  { id: 'BLUE_HERO', label: 'Guardião Azul', spriteKey: 'HERO_BLUE' },
  { id: 'GREEN_NINJA', label: 'Ninja', spriteKey: 'HERO_NINJA' }
];

const POWER_LABEL: Record<SpecialPowerType, string> = {
  HAMMER: 'Martelo',
  BRIDGE: 'Ponte',
  ARROW_ROTATE: 'Girar seta',
};

export default function App() {
  const [activePanel, setActivePanel] = useState<ConsolePanel | null>(null);
  const [restartArmed, setRestartArmed] = useState(false);
  const [titleMenuOpen, setTitleMenuOpen] = useState(false);
  const [muted, setMuted] = useState(sound.getIsMuted());
  const [restartConfirmVisible, setRestartConfirmVisible] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(readOnboardingDone);
  const wasPlayingRef = useRef(false);
  const restartConfirmAtRef = useRef<number | null>(null);
  const restartConfirmTimerRef = useRef<number | null>(null);
  const requestRestartRoomRef = useRef<() => void>(() => {});

  const handleToggleMute = useCallback(() => {
    setMuted(sound.toggleMute());
  }, []);

  const pauseFromKeyboard = useCallback(() => {
    wasPlayingRef.current = true;
    setActivePanel(DEFAULT_PANEL);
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
      const saved = localStorage.getItem(SKIN_STORAGE_KEY);
      if (saved === 'BLUE_HERO' || saved === 'GREEN_NINJA') {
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
      setActivePanel(null);
    }
  }, [screen]);

  // A confirmação de "Reiniciar sala" na PAUSA vale só enquanto a aba Partida está aberta.
  useEffect(() => {
    setRestartArmed(false);
  }, [activePanel?.tab, activePanel?.jornada]);

  useEffect(() => {
    clearRestartConfirm();
  }, [currentLevel.id, screen, activePanel === null, player.isDead, player.isVictory, clearRestartConfirm]);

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

  // Onboarding: só no 1º jogo (sala 1-1) e enquanto não foi concluído/desligado.
  const guideActive = !onboardingDone && screen === 'PLAYING' && currentLevel.id === ONBOARDING_ROOM_ID
    && !player.isDead && !player.isVictory;
  const guideTip = guideActive ? getNextStep(liveRef.current)?.tip ?? null : null;

  const finishOnboarding = useCallback(() => {
    setOnboardingDone(true);
    writeOnboardingDone(true);
  }, []);

  useEffect(() => {
    if (!onboardingDone && player.isVictory && currentLevel.id === ONBOARDING_ROOM_ID) finishOnboarding();
  }, [onboardingDone, player.isVictory, currentLevel.id, finishOnboarding]);

  const closeAllPanels = useCallback((resumeIfPaused = true) => {
    setActivePanel(null);
    if (resumeIfPaused && (wasPlayingRef.current || screen === 'PAUSED')) {
      wasPlayingRef.current = false;
      setScreen('PLAYING');
    } else if (!resumeIfPaused) {
      wasPlayingRef.current = false;
    }
  }, [screen, setScreen]);

  const openPause = useCallback((tab: PauseTab) => {
    if (screen === 'PLAYING') {
      wasPlayingRef.current = true;
      setScreen('PAUSED');
    } else if (screen === 'PAUSED') {
      wasPlayingRef.current = true;
    }
    setActivePanel(prev => ({ ...(prev ?? DEFAULT_PANEL), tab }));
  }, [screen, setScreen]);

  const handleBackPanel = useCallback(() => {
    if (!activePanel) {
      setTitleMenuOpen(false);
      return;
    }
    closeAllPanels(true);
  }, [activePanel, closeAllPanels]);

  // Botão central: Configurações. Start / ☰: Jornada › Partida.
  const handleToggleMenu = useCallback(() => {
    if (activePanel?.tab === 'config') {
      closeAllPanels(true);
    } else {
      openPause('config');
    }
  }, [activePanel, closeAllPanels, openPause]);

  const handleToggleStart = useCallback(() => {
    if (screen === 'TITLE' && !titleMenuOpen && !activePanel) {
      setTitleMenuOpen(true);
    } else if (activePanel) {
      closeAllPanels(true);
    } else {
      setActivePanel(DEFAULT_PANEL);
      openPause('jornada');
    }
  }, [activePanel, screen, titleMenuOpen, closeAllPanels, openPause]);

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

  const heroLabel = HERO_OPTIONS.find(option => option.id === heroSkin)?.label ?? 'Guardião';
  const emeraldCount = currentLevel.emeralds.length;
  const powerLabel = player.powerType ? POWER_LABEL[player.powerType] : null;
  const powerState = !player.powerType
    ? 'Sem poder nesta sala'
    : player.powerUsed
    ? 'Já usado'
    : player.powerAvailable
    ? 'Pronto: aperte B'
    : `Libera com ${player.powerHeartsNeeded} corações`;
  const item = (label: string, onClick: () => void, sub?: string, variant?: 'primary' | 'save' | 'quit', pressed?: boolean) => (
    <button type="button" className={`pause-item${variant ? ` pause-item--${variant}` : ''}`} aria-pressed={pressed} onClick={onClick}>
      {label}{sub && <small>{sub}</small>}
    </button>
  );

  const pauseHero = (
    <>
      <div className="pause-portrait">
        <PixelSpriteIcon spriteKey={spriteAtlas.getHeroSpriteKey(heroSkin)} alt="" className="pause-portrait-img" />
      </div>
      <div className="pause-info">
        <strong>{heroLabel}</strong>
        <dl>
          <dt>Vidas</dt>
          <dd className="pause-hp">{'♥'.repeat(Math.min(player.lives, 5))}{player.lives > 5 ? ` ${player.lives}` : ''}</dd>
          <dt>Esmeraldas</dt>
          <dd className="pause-gold">{inMatch ? emeraldCount : '–'}</dd>
          <dt>Pontos</dt>
          <dd className="pause-gold">{player.score}</dd>
        </dl>
        {inMatch && powerLabel && (
          <ul className="pause-tags" aria-label="Poderes">
            <li>{powerLabel}{player.powerUsed ? ' (usado)' : player.powerAvailable ? ' (pronto)' : ''}</li>
          </ul>
        )}
      </div>
    </>
  );

  const partidaContent = inMatch ? (
    <>
      <div className="pause-game">
        <div>
          <strong>Guardiões do Castelo</strong>
          <span>M{currentLevel.world}-{currentLevel.roomNumber} · {currentLevel.name}</span>
        </div>
        <span className="pause-game-hp" aria-label={`${remainingHearts} corações restantes`}>{remainingHearts} ♥</span>
      </div>
      {item('Continuar partida', () => closeAllPanels(true), undefined, 'primary')}
      {item('Desfazer', () => { closeAllPanels(true); undo(); }, 'Volta o último passo')}
      {item(restartArmed ? RESTART_CONFIRM_TEXT : 'Reiniciar sala', () => {
        if (restartArmed) handleRestartRoom();
        else setRestartArmed(true);
      }, restartArmed ? 'A sala volta ao começo' : 'Pede confirmação')}
      {item('Sair para o título', handleGoHome, 'As salas liberadas ficam guardadas', 'quit')}
    </>
  ) : screen === 'GAME_OVER' ? (
    <>
      {item('Continuar', handleContinueGame, '5 vidas', 'primary')}
      {item('Sair para o título', handleGoHome, undefined, 'quit')}
    </>
  ) : screen === 'ALL_CLEAR' ? (
    <>
      {item('Novo jogo', handleStartNewGame, undefined, 'primary')}
      {item('Sair para o título', handleGoHome, undefined, 'quit')}
    </>
  ) : (
    <>
      {item('Novo jogo', handleStartNewGame, undefined, 'primary')}
      {hasProgress && item('Continuar', handleContinueGame, `M${continueRoom.world}-${continueRoom.roomNumber}`)}
    </>
  );

  const panelContent = (panel: ConsolePanel) => {
    if (panel.tab === 'mochila') {
      if (!inMatch) return <p className="pause-note">Comece uma partida para ver a mochila.</p>;
      return (
        <>
          <h3 className="pause-section pause-section--plain">Mochila</h3>
          <div className="bag-list">
            <div className="bag-slot"><strong>{player.shots}</strong>Tiros mágicos</div>
            <div className="bag-slot"><strong>{remainingHearts}</strong>Corações a pegar</div>
            <div className="bag-slot"><strong>{emeraldCount}</strong>Esmeraldas na sala</div>
          </div>
          <h3 className="pause-section">Poder da sala</h3>
          <dl className="pause-dl">
            <dt>{powerLabel ?? 'Nenhum'}</dt>
            <dd>{powerState}</dd>
          </dl>
        </>
      );
    }
    if (panel.tab === 'config') {
      if (panel.config === 'Áudio') return item('Som', handleToggleMute, muted ? 'Desligado' : 'Ligado', undefined, !muted);
      if (panel.config === 'Personagem') {
        return HERO_OPTIONS.map(option => (
          <button type="button" key={option.id} aria-pressed={heroSkin === option.id}
            onClick={() => handleSelectHeroSkin(option.id)} className="pause-item pause-theme">
            <PixelSpriteIcon spriteKey={option.spriteKey} alt="" className="w-8 h-8" />
            {option.label}
          </button>
        ));
      }
      if (panel.config === 'Console') return null;
      return <>
        {item('Visual', handleToggleGraphicsMode, graphicsMode === '3D_ALBW' ? '3D Diorama' : '2D GBA')}
        {item('Dicas de início', () => {
          const next = !onboardingDone;
          setOnboardingDone(next);
          writeOnboardingDone(next);
        }, onboardingDone ? 'Desligado' : 'Ligado', undefined, !onboardingDone)}
        {graphicsMode === '2D_GBA' && item('Efeito CRT', () => setCrtEnabled(value => !value), crtEnabled ? 'Ligado' : 'Desligado', undefined, crtEnabled)}
      </>;
    }
    if (panel.jornada === 'Fases') {
      return <LevelSelectModal unlockedLevel={unlockedLevel} onSelectLevel={handleSelectLevel} />;
    }
    if (panel.jornada === 'Guia') return <StoryModal />;
    return partidaContent;
  };

  return (
    <main className="lolo-console-page select-none">
      <ConsoleShell
        screen={screen}
        titleMenuOpen={titleMenuOpen}
        activePanel={activePanel}
        panelContent={panelContent}
        pauseHero={pauseHero}
        onPanelChange={setActivePanel}
        hint={currentLevel.hint}
        tip={guideTip}
        tipAtTop={player.y > 5}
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
              <DioramaCanvas liveRef={liveRef} heroSkin={heroSkin} guideEnabled={guideActive} />
            ) : (
              <GameCanvas
                liveRef={liveRef}
                crtEnabled={crtEnabled}
                heroSkin={heroSkin}
                guideEnabled={guideActive}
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
            <h1 className="lolo-title-name">Guardiões do Castelo</h1>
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
