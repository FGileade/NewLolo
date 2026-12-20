/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Compact in-display Grand Ending & Victory Screen
 */

import React, { useEffect } from 'react';
import { Sparkles, Home } from 'lucide-react';
import { sound } from '../game/sound';
import { HeroSkin, spriteAtlas } from '../game/spriteAtlas';
import { LEVELS } from '../game/levels';
import { PixelSpriteIcon } from './PixelSpriteIcon';

interface EndingScreenProps {
  score: number;
  heroSkin: HeroSkin;
  onGoHome: () => void;
}

export const EndingScreen: React.FC<EndingScreenProps> = ({ score, heroSkin, onGoHome }) => {
  useEffect(() => {
    sound.playStageClear();
  }, []);

  const heroKey = spriteAtlas.getHeroSpriteKey(heroSkin);

  return (
    <div className="w-full min-h-full flex flex-col items-center justify-between gap-2 p-2.5 bg-gradient-to-b from-[#3b3643] via-[#543c52] to-[#141b1b] text-slate-100 font-pixel text-center">
      <div className="flex items-center gap-1.5 text-[#ffe18d] text-[9px] animate-pulse">
        <Sparkles size={12} />
        <span>VITÓRIA SUPREMA!</span>
        <Sparkles size={12} />
      </div>

      {/* Hero Characters Reunited */}
      <div className="flex items-center justify-center gap-4 px-4 py-2 rounded-xl bg-[#141b1b]/70 border border-[#f1c471]/65 w-full max-w-[250px]">
        <PixelSpriteIcon spriteKey={heroKey} alt="O Guardião" className="w-10 h-10 animate-bounce" />
        <PixelSpriteIcon spriteKey="HEART_FULL" alt="Coração" className="w-6 h-6 animate-pulse" />
        <PixelSpriteIcon
          spriteKey="PRINCESS_LALA"
          alt="A Guardiã"
          className="w-10 h-10 animate-bounce [animation-delay:0.2s]"
        />
      </div>

      <div className="flex flex-col items-center gap-1">
        <h1 className="text-xs sm:text-sm font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#fce2ca] via-[#ffe18d] to-[#f1c471] m-0">
          TOPO DO CASTELO ALCANÇADO!
        </h1>
        <p className="text-[7px] text-[#ffe18d]/95 italic max-w-[260px] leading-relaxed m-0">
          “De tudo o que se deve guardar, guarde bem o seu coração, porque dele procedem as fontes da vida.” — Provérbios 4:23 (NAA)
        </p>
      </div>

      {/* Final Statistics Box */}
      <div className="w-full max-w-[250px] p-2 bg-[#141b1b]/90 border border-[#d78b4a]/70 rounded-lg flex flex-col gap-1 text-[9px]">
        <div className="flex items-center justify-between text-slate-300">
          <span>ANDARES:</span>
          <span className="text-[#adbc3a] font-bold">{LEVELS.length} / {LEVELS.length}</span>
        </div>
        <div className="flex items-center justify-between text-slate-300">
          <span>PONTOS:</span>
          <span className="text-[#ffe18d] font-bold tabular-nums">
            {score.toString().padStart(6, '0')}
          </span>
        </div>
        <div className="flex items-center justify-between text-slate-300">
          <span>RANK:</span>
          <span className="text-[#71ddee] font-bold">MESTRE DO PUZZLE</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onGoHome}
        className="w-full max-w-[250px] py-2 px-3 bg-gradient-to-r from-[#56864c] to-[#74a334] hover:brightness-110 rounded-lg flex items-center justify-center gap-1.5 text-[10px] font-bold text-white shadow-md active:scale-95 transition-transform"
      >
        <Home size={13} />
        <span>MENU PRINCIPAL</span>
      </button>
    </div>
  );
};
