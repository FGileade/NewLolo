/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Title Screen featuring extracted Ninja Adventure pixel-art sprites & hero selector
 */

import React from 'react';
import { Play, RotateCcw, Compass, BookOpen, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { sound } from '../game/sound';
import { HeroSkin, spriteAtlas } from '../game/spriteAtlas';
import { PixelSpriteIcon } from './PixelSpriteIcon';

interface TitleScreenProps {
  unlockedLevel: number;
  highScore: number;
  heroSkin: HeroSkin;
  onSelectHeroSkin: (skin: HeroSkin) => void;
  onStartGame: () => void;
  onContinue: () => void;
  onOpenLevelSelect: () => void;
  onOpenStory: () => void;
}

const HERO_OPTIONS: { id: HeroSkin; label: string; spriteKey: 'HERO_BLUE' | 'HERO_SLIME' | 'HERO_NINJA' }[] = [
  { id: 'BLUE_HERO', label: 'Lolo Azul', spriteKey: 'HERO_BLUE' },
  { id: 'BLUE_SLIME', label: 'Lolo Slime', spriteKey: 'HERO_SLIME' },
  { id: 'GREEN_NINJA', label: 'Ninja', spriteKey: 'HERO_NINJA' }
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  unlockedLevel,
  highScore,
  heroSkin,
  onSelectHeroSkin,
  onStartGame,
  onContinue,
  onOpenLevelSelect,
  onOpenStory
}) => {
  const [isMuted, setIsMuted] = React.useState(sound.getIsMuted());

  const toggleSound = () => {
    const next = sound.toggleMute();
    setIsMuted(next);
  };

  const unlockedWorld = Math.floor((unlockedLevel - 1) / 10) + 1;
  const unlockedRoom = ((unlockedLevel - 1) % 10) + 1;
  const activeHeroKey = spriteAtlas.getHeroSpriteKey(heroSkin);

  return (
    <div className="relative w-full max-w-lg min-h-[590px] flex flex-col items-center justify-between p-6 bg-gradient-to-b from-[#1e1b26] via-[#2b2634] to-[#141b1b] border-4 border-[#d78b4a] rounded-3xl shadow-2xl text-slate-100 overflow-hidden font-pixel">
      {/* Subtle warm pixel grid */}
      <div className="absolute inset-0 pointer-events-none opacity-15 bg-[radial-gradient(#ffcb8d_1.5px,transparent_1.5px)] [background-size:20px_20px]" />

      {/* Top Bar: High Score & Sound */}
      <div className="w-full flex items-center justify-between text-[10px] text-[#ffe18d] z-10">
        <div className="flex items-center gap-1.5 tabular-nums">
          <Sparkles size={13} className="text-[#f1c471]" />
          <span>RECORDE:</span>
          <span className="text-[#adbc3a] font-bold">{highScore.toString().padStart(6, '0')}</span>
        </div>

        <button
          onClick={toggleSound}
          title="Alternar Áudio"
          className="p-1.5 bg-[#141b1b] hover:bg-[#3b3643] border border-[#695953] rounded-lg text-slate-300 transition-colors"
        >
          {isMuted ? <VolumeX size={14} className="text-[#e0394c]" /> : <Volume2 size={14} className="text-[#adbc3a]" />}
        </button>
      </div>

      {/* Hero Characters & Title Lockup */}
      <div className="flex flex-col items-center gap-3 my-2 z-10 text-center">
        {/* Live Pixel Art Characters Stage */}
        <div className="flex items-end justify-center gap-6 my-1 px-6 py-4 rounded-2xl bg-[#141b1b]/65 border-2 border-[#695953]/70">
          <div className="flex flex-col items-center gap-1">
            <PixelSpriteIcon spriteKey={activeHeroKey} alt="Lolo" className="w-16 h-16 animate-bounce" />
          </div>

          <div className="flex flex-col items-center justify-center pb-3 gap-1">
            <PixelSpriteIcon spriteKey="HEART_FULL" alt="Coração" className="w-9 h-9 animate-pulse" />
            <PixelSpriteIcon spriteKey="CHEST_OPEN" alt="Baú" className="w-8 h-8" />
          </div>

          <div className="flex flex-col items-center gap-1">
            <PixelSpriteIcon
              spriteKey="PRINCESS_LALA"
              alt="Princesa Lala"
              className="w-16 h-16 animate-bounce [animation-delay:0.2s]"
            />
          </div>
        </div>

        {/* Title Lockup */}
        <div className="relative mt-1">
          <span className="text-[9px] text-[#71ddee] font-bold tracking-widest uppercase">
            GAME BOY ADVANCE EDITION
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-[#fce2ca] via-[#ffbc75] to-[#d14b34] drop-shadow-[0_4px_4px_rgba(20,27,27,0.95)] tracking-tight mt-1">
            ADVENTURES OF LOLO
          </h1>
          <div className="flex items-center justify-center gap-2 text-[9px] text-[#f1c471] mt-1.5">
            <span>5 MUNDOS</span>
            <span aria-hidden="true">·</span>
            <span>50 SALAS</span>
            <span aria-hidden="true">·</span>
            <span>NOVOS SPRITES</span>
          </div>
        </div>

        {/* Hero Sprite Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-[#141b1b]/80 border border-[#695953] rounded-xl">
          {HERO_OPTIONS.map((opt) => {
            const active = heroSkin === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => {
                  sound.playSelect();
                  onSelectHeroSkin(opt.id);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[9px] transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#d78b4a]/30 border border-[#ffe18d] text-[#ffe18d]'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <PixelSpriteIcon spriteKey={opt.spriteKey} alt={opt.label} className="w-5 h-5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Menu Actions */}
      <div className="w-full flex flex-col gap-2.5 z-10 max-w-xs my-2">
        <button
          onClick={onStartGame}
          className="w-full py-3 px-4 bg-gradient-to-r from-[#56864c] via-[#74a334] to-[#56864c] hover:brightness-110 active:scale-[0.98] border-2 border-[#adbc3a] rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-white shadow-xl transition-all"
        >
          <Play size={16} fill="white" />
          <span>NOVO JOGO</span>
        </button>

        {unlockedLevel > 1 && (
          <button
            onClick={onContinue}
            className="w-full py-3 px-4 bg-gradient-to-r from-[#2d697b] to-[#4a5270] hover:brightness-110 active:scale-[0.98] border-2 border-[#71ddee] rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-white shadow-xl transition-all"
          >
            <RotateCcw size={16} />
            <span>CONTINUAR (M{unlockedWorld}-{unlockedRoom})</span>
          </button>
        )}

        <button
          onClick={onOpenLevelSelect}
          className="w-full py-2.5 px-4 bg-[#141b1b]/90 hover:bg-[#3b3643] border border-[#695953] hover:border-[#f1c471] rounded-xl flex items-center justify-center gap-2 text-[11px] text-[#fce2ca] transition-all"
        >
          <Compass size={14} className="text-[#f1c471]" />
          <span>SELEÇÃO DE MUNDOS ({unlockedLevel}/50)</span>
        </button>

        <button
          onClick={onOpenStory}
          className="w-full py-2.5 px-4 bg-[#141b1b]/90 hover:bg-[#3b3643] border border-[#695953] hover:border-[#71ddee] rounded-xl flex items-center justify-center gap-2 text-[11px] text-[#fce2ca] transition-all"
        >
          <BookOpen size={14} className="text-[#71ddee]" />
          <span>HISTÓRIA & MANUAL</span>
        </button>
      </div>

      {/* Control Hints Footer */}
      <div className="w-full border-t border-[#4e484a]/80 pt-3 text-center text-[9px] text-slate-400 z-10 leading-normal">
        <div>SETAS / WASD MOVER · Z MAGIA · X REINICIAR · U DESFAZER</div>
      </div>
    </div>
  );
};
