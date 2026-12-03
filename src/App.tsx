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
import { NESHud, GraphicsMode } from './components/NESHud';
import { MobileControls } from './components/MobileControls';
import { TitleScreen } from './components/TitleScreen';
import { LevelSelectModal } from './components/LevelSelectModal';
import { StoryModal } from './components/StoryModal';
import { PauseModal } from './components/PauseModal';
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
  const [hintRoom, setHintRoom] = useState<typeof currentLevel | null>(null);
  const showHint = hintRoom === currentLevel;
  const toggleHint = () => setHintRoom(showHint ? null : currentLevel);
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
    setHintRoom(null);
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
          onStartGame={() => { setHintRoom(null); startGame(0); }}
          onContinue={continueGame}
          onOpenLevelSelect={() => setShowLevelSelect(true)}
          onOpenStory={() => setShowStory(true)}
        />
      )}

      {/* ACTIVE PLAYING VIEW */}
      {(screen === 'PLAYING' || screen === 'PAUSED') && (
        <section className="handheld" aria-label="Console NewLolo">
          <div className="handheld-screen">
            {/* HUD Status Header */}
            <NESHud
              currentLevel={currentLevel}
              player={player}
              hearts={hearts}
              heroSkin={heroSkin}
              graphicsMode={graphicsMode}
              onToggleGraphicsMode={handleToggleGraphicsMode}
              onResetRoom={resetRoom}
              onUndo={undo}
              onUsePower={useSpecialPower}
              onPause={() => setScreen('PAUSED')}
              showHint={showHint}
              onToggleHint={toggleHint}
              crtEnabled={crtEnabled}
              onToggleCrt={() => setCrtEnabled(prev => !prev)}
            />

            {/* Dedicated Playfield Canvas (3D ALBW Diorama or 2D GBA Pixel Art) */}
            <div className="handheld-playfield">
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
            </div>

          </div>

          {/* Controls stay outside the playfield. */}
          <MobileControls
            onMove={movePlayer}
            onShoot={shootMagic}
            onUsePower={useSpecialPower}
            onReset={resetRoom}
            onToggleHint={toggleHint}
            onPause={() => setScreen('PAUSED')}
            hintOpen={showHint}
            disabled={screen === 'PAUSED'}
            powerType={player.powerType}
            powerAvailable={player.powerAvailable && !player.powerUsed}
          />
        </section>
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
      {screen === 'PAUSED' && (
        <PauseModal
          onResume={() => setScreen('PLAYING')}
          onResetRoom={resetRoom}
          onOpenLevelSelect={() => setShowLevelSelect(true)}
          onGoHome={() => setScreen('TITLE')}
        />
      )}

      {showLevelSelect && (
        <LevelSelectModal
          unlockedLevel={unlockedLevel}
          onSelectLevel={handleSelectLevel}
          onClose={() => setShowLevelSelect(false)}
        />
      )}

      {showStory && (
        <StoryModal onClose={() => setShowStory(false)} />
      )}
    </main>
  );
}
