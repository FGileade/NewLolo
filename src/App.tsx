/**
 * ADVENTURES OF LOLO - ALBW DIORAMA & GBA EDITION
 * Main Application Entry featuring Three.js 2.5D Diorama (A Link Between Worlds style)
 * with 1-click toggle to classic 2D GBA Pixel Art mode
 */

import React, { useState, useEffect } from 'react';
import { useGameEngine } from './game/useGameEngine';
import { HeroSkin, spriteAtlas } from './game/spriteAtlas';
import { GameCanvas } from './components/GameCanvas';
import { DioramaCanvas } from './components/DioramaCanvas';
import type { GraphicsMode } from './components/NESHud';
import { ConsoleShell } from './components/ConsoleShell';
import { sound } from './game/sound';
import { TitleScreen } from './components/TitleScreen';
import { LevelSelectModal } from './components/LevelSelectModal';
import { StoryModal } from './components/StoryModal';
import { GameOverModal } from './components/GameOverModal';
import { EndingScreen } from './components/EndingScreen';

const SKIN_STORAGE_KEY = 'NEW_LOLO_HERO_SKIN_V1';
const GFX_STORAGE_KEY = 'NEW_LOLO_GRAPHICS_MODE_V1';

export default function App() {
  const {
    screen,
    setScreen,
    liveRef,
    currentLevel,
    unlockedLevel,
    highScore,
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
  } = useGameEngine();

  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [showStory, setShowStory] = useState(false);
  const [muted, setMuted] = useState(sound.getIsMuted());
  const remainingHearts = hearts.filter(heart => !heart.collected).length;
  const readyPower = Boolean(player.powerType && player.powerAvailable && !player.powerUsed);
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

  const handleSelectHeroSkin = (skin: HeroSkin) => {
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

  const handleSelectLevel = (levelIndex: number) => {
    setShowLevelSelect(false);
    startGame(levelIndex);
  };

  return (
    <main className="min-h-screen w-full bg-[#141b1b] text-slate-100 flex flex-col items-center justify-center p-2 sm:p-4 select-none overflow-x-hidden">
      {/* TITLE SCREEN */}
      {screen === 'TITLE' && (
        <TitleScreen
          unlockedLevel={unlockedLevel}
          highScore={highScore}
          heroSkin={heroSkin}
          onSelectHeroSkin={handleSelectHeroSkin}
          onStartGame={() => startGame(0)}
          onContinue={continueGame}
          onOpenLevelSelect={() => setShowLevelSelect(true)}
          onOpenStory={() => setShowStory(true)}
        />
      )}

      {/* ACTIVE PLAYING VIEW */}
      {(screen === 'PLAYING' || screen === 'PAUSED') && (
        <ConsoleShell
          paused={screen === 'PAUSED'}
          hint={currentLevel.hint}
          status={<>
            <span>M{currentLevel.world}-{currentLevel.roomNumber}</span>
            <span>{remainingHearts} corações</span>
            <span>{player.shots} magia</span>
            <span>{player.lives} vidas</span>
            <span>{player.score} pts</span>
          </>}
          settings={<>
            <button type="button" aria-pressed={!muted} onClick={() => setMuted(sound.toggleMute())}>Áudio {muted ? 'desligado' : 'ligado'}</button>
            <button type="button" onClick={handleToggleGraphicsMode}>Modo {graphicsMode === '3D_ALBW' ? '3D' : '2D'}</button>
            {graphicsMode === '2D_GBA' && <button type="button" aria-pressed={crtEnabled} onClick={() => setCrtEnabled(value => !value)}>Efeito CRT</button>}
          </>}
          pauseActions={<>
            <button type="button" onClick={resetRoom}>Reiniciar sala</button>
            <button type="button" onClick={() => setShowLevelSelect(true)}>Escolher sala</button>
            <button type="button" onClick={() => setScreen('TITLE')}>Tela inicial</button>
          </>}
          bLabel={readyPower ? 'B: usar poder especial' : 'B: reiniciar sala'}
          onMove={movePlayer}
          onA={shootMagic}
          onB={readyPower ? useSpecialPower : resetRoom}
          onUndo={undo}
          onRestart={resetRoom}
          onPause={() => setScreen('PAUSED')}
          onResume={() => setScreen('PLAYING')}
        >
            {graphicsMode === '3D_ALBW' ? (
              <DioramaCanvas liveRef={liveRef} heroSkin={heroSkin} />
            ) : (
              <GameCanvas
                liveRef={liveRef}
                crtEnabled={crtEnabled}
                heroSkin={heroSkin}
              />
            )}

            {/* Victory / Death Overlay Badges */}
            {player.isDead && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 rounded-2xl font-pixel pointer-events-none">
                <span className="text-[#e0394c] text-lg font-bold">DERROTADO!</span>
                <span className="text-[10px] text-[#fce2ca] mt-1 max-w-[240px] text-center px-3">
                  {player.deathReason || 'Tente novamente!'}
                </span>
              </div>
            )}

            {player.isVictory && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#141b1b]/75 rounded-2xl font-pixel pointer-events-none">
                <span className="text-[#ffe18d] text-xl font-bold">SALA CONCLUÍDA!</span>
                <span className="text-xs text-[#adbc3a] mt-1 font-bold">+500 PONTOS</span>
              </div>
            )}
        </ConsoleShell>
      )}

      {/* GAME OVER SCREEN */}
      {screen === 'GAME_OVER' && (
        <GameOverModal
          score={player.score}
          onContinue={continueGame}
          onGoHome={() => setScreen('TITLE')}
        />
      )}

      {/* ALL CLEAR / ENDING SCREEN */}
      {screen === 'ALL_CLEAR' && (
        <EndingScreen
          score={player.score}
          heroSkin={heroSkin}
          onGoHome={() => setScreen('TITLE')}
        />
      )}

      {/* MODALS */}
      {showLevelSelect && (
        <div data-new-lolo-level-select><LevelSelectModal
          unlockedLevel={unlockedLevel}
          onSelectLevel={handleSelectLevel}
          onClose={() => setShowLevelSelect(false)}
        /></div>
      )}

      {showStory && (
        <StoryModal onClose={() => setShowStory(false)} />
      )}
    </main>
  );
}
