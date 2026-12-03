/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Grand Ending & Victory Screen with extracted Ninja Adventure sprites
 */

import React, { useEffect } from 'react';
import { Sparkles, Home } from 'lucide-react';
import { sound } from '../game/sound';
import { HeroSkin, spriteAtlas } from '../game/spriteAtlas';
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
    <div className="relative w-full max-w-lg min-h-[580px] flex flex-col items-center justify-between p-6 bg-gradient-to-b from-[#3b3643] via-[#543c52] to-[#141b1b] border-4 border-[#f1c471] rounded-2xl shadow-2xl text-slate-100 overflow-hidden font-pixel text-center">
      <div className="flex items-center gap-2 text-[#ffe18d] text-xs mt-2 animate-pulse">
        <Sparkles size={16} />
        <span>VITÓRIA SUPREMA!</span>
        <Sparkles size={16} />
      </div>

      {/* Hero Characters Reunited */}
      <div className="flex flex-col items-center gap-4 my-4">
        <div className="flex items-center justify-center gap-6 my-2 px-6 py-4 rounded-2xl bg-[#141b1b]/65 border-2 border-[#f1c471]/60">
          <PixelSpriteIcon spriteKey={heroKey} alt="Herói Lolo" className="w-16 h-16 animate-bounce" />
          <PixelSpriteIcon spriteKey="HEART_FULL" alt="Coração" className="w-10 h-10 animate-pulse" />
          <PixelSpriteIcon
            spriteKey="PRINCESS_LALA"
            alt="Princesa Lala"
            className="w-16 h-16 animate-bounce [animation-delay:0.2s]"
          />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#fce2ca] via-[#ffe18d] to-[#f1c471] drop-shadow">
          A PRINCESA ESTÁ SALVA!
        </h1>

        <p className="text-[10px] text-[#fce2ca]/90 max-w-xs leading-relaxed">
          Com bravura e inteligência, você superou os 5 mundos e todas as 50 salas do Rei Egger, trazendo a paz de volta ao Reino de Eden!
        </p>

        {/* Final Statistics Box */}
        <div className="w-full max-w-xs p-4 bg-[#141b1b]/90 border-2 border-[#d78b4a]/70 rounded-xl flex flex-col gap-2 text-xs">
          <div className="flex items-center justify-between text-slate-300">
            <span>SALAS RESOLVIDAS:</span>
            <span className="text-[#adbc3a] font-bold">50 / 50</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span>PONTUAÇÃO FINAL:</span>
            <span className="text-[#ffe18d] font-bold tabular-nums">
              {score.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span>CLASSIFICAÇÃO:</span>
            <span className="text-[#71ddee] font-bold">MESTRE DO PUZZLE</span>
          </div>
        </div>
      </div>

      <button
        onClick={onGoHome}
        className="w-full max-w-xs py-3 px-4 bg-gradient-to-r from-[#56864c] to-[#74a334] hover:brightness-110 rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-white shadow-lg active:scale-95 transition-transform"
      >
        <Home size={16} />
        <span>MENU PRINCIPAL</span>
      </button>
    </div>
  );
};
