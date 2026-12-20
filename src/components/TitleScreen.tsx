/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Compact in-display Title Screen for the unified console shell
 */

import React from 'react';
import { Play, RotateCcw, Compass, BookOpen } from 'lucide-react';
import { LEVELS } from '../game/levels';
import { HeroSkin, spriteAtlas } from '../game/spriteAtlas';
import { PixelSpriteIcon } from './PixelSpriteIcon';

interface TitleScreenProps {
  unlockedLevel: number;
  highScore: number;
  heroSkin: HeroSkin;
  onSelectHeroSkin?: (skin: HeroSkin) => void;
  onStartGame: () => void;
  onContinue: () => void;
  onOpenLevelSelect: () => void;
  onOpenStory: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  unlockedLevel,
  highScore,
  heroSkin,
  onStartGame,
  onContinue,
  onOpenLevelSelect,
  onOpenStory
}) => {
  const safeUnlockedIndex = Math.max(0, Math.min(unlockedLevel, LEVELS.length - 1));
  const continueRoom = LEVELS[safeUnlockedIndex] || LEVELS[0];
  const unlockedCount = Math.min(LEVELS.length, safeUnlockedIndex + 1);
  const hasProgress = unlockedLevel > 0;
  const activeHeroKey = spriteAtlas.getHeroSpriteKey(heroSkin);

  return (
    <div className="relative w-full min-h-full flex flex-col items-center justify-between gap-2 p-2.5 bg-gradient-to-b from-[#1e1b26] via-[#2b2634] to-[#141b1b] text-slate-100 font-pixel text-center">
      {/* Subtle warm pixel grid */}
      <div className="absolute inset-0 pointer-events-none opacity-15 bg-[radial-gradient(#ffcb8d_1.5px,transparent_1.5px)] [background-size:18px_18px]" />

      {/* Live Pixel Art Characters Stage */}
      <div className="relative z-10 flex items-end justify-center gap-4 px-4 py-2 rounded-xl bg-[#141b1b]/70 border border-[#695953]/75 w-full max-w-[260px]">
        <PixelSpriteIcon spriteKey={activeHeroKey} alt="O Guardião" className="w-10 h-10 animate-bounce" />
        <div className="flex flex-col items-center justify-center pb-1 gap-0.5">
          <PixelSpriteIcon spriteKey="HEART_FULL" alt="Coração" className="w-5 h-5 animate-pulse" />
          <PixelSpriteIcon spriteKey="CHEST_OPEN" alt="Baú" className="w-5 h-5" />
        </div>
        <PixelSpriteIcon
          spriteKey="PRINCESS_LALA"
          alt="A Guardiã"
          className="w-10 h-10 animate-bounce [animation-delay:0.2s]"
        />
      </div>

      {/* Title Lockup */}
      <div className="relative z-10 flex flex-col items-center gap-0.5">
        <span className="text-[7px] text-[#71ddee] font-bold tracking-widest uppercase">
          GAME BOY ADVANCE EDITION
        </span>
        <h1 className="text-sm sm:text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-[#fce2ca] via-[#ffbc75] to-[#d14b34] drop-shadow-[0_2px_2px_rgba(20,27,27,0.95)] tracking-tight leading-snug">
          GUARDIÕES DO CASTELO
        </h1>
        <div className="flex items-center justify-center gap-1.5 text-[7px] text-[#f1c471] tabular-nums">
          <span>5 MUNDOS</span>
          <span aria-hidden="true">·</span>
          <span>{LEVELS.length} ANDARES</span>
          {highScore > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#adbc3a]">REC {highScore.toString().padStart(6, '0')}</span>
            </>
          )}
        </div>
        <p className="text-[6.5px] text-[#fce2ca]/85 italic max-w-[240px] leading-snug m-0 mt-0.5">
          Provérbios 4:23 (NAA) · 4 partes do coração por andar
        </p>
      </div>

      {/* Main Actions */}
      <div className="relative z-10 w-full max-w-[260px] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={onStartGame}
          className="w-full py-2 px-3 bg-gradient-to-r from-[#56864c] via-[#74a334] to-[#56864c] hover:brightness-110 active:scale-[0.98] border-2 border-[#adbc3a] rounded-lg flex items-center justify-center gap-1.5 text-[10px] font-bold text-white shadow-md transition-all"
        >
          <Play size={13} fill="white" />
          <span>NOVO JOGO</span>
        </button>

        {hasProgress && (
          <button
            type="button"
            onClick={onContinue}
            className="w-full py-2 px-3 bg-gradient-to-r from-[#2d697b] to-[#4a5270] hover:brightness-110 active:scale-[0.98] border-2 border-[#71ddee] rounded-lg flex items-center justify-center gap-1.5 text-[10px] font-bold text-white shadow-md transition-all"
          >
            <RotateCcw size={13} />
            <span>CONTINUAR (M{continueRoom.world}-{continueRoom.roomNumber})</span>
          </button>
        )}

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onOpenLevelSelect}
            className="w-full py-2 px-2 bg-[#141b1b]/90 hover:bg-[#3b3643] border border-[#695953] hover:border-[#f1c471] rounded-lg flex items-center justify-center gap-1 text-[8px] text-[#fce2ca] transition-all"
          >
            <Compass size={12} className="text-[#f1c471] shrink-0" />
            <span className="truncate">SALAS {unlockedCount}/{LEVELS.length}</span>
          </button>

          <button
            type="button"
            onClick={onOpenStory}
            className="w-full py-2 px-2 bg-[#141b1b]/90 hover:bg-[#3b3643] border border-[#695953] hover:border-[#71ddee] rounded-lg flex items-center justify-center gap-1 text-[8px] text-[#fce2ca] transition-all"
          >
            <BookOpen size={12} className="text-[#71ddee] shrink-0" />
            <span className="truncate">MANUAL</span>
          </button>
        </div>
      </div>

      {/* Compact Control Hint */}
      <div className="relative z-10 w-full border-t border-[#4e484a]/70 pt-1.5 text-[7px] text-slate-400">
        START: OPÇÕES · MENU: CONFIGURAÇÕES
      </div>
    </div>
  );
};
