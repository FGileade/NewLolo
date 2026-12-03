/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Game Boy Advance Status Header & HUD with extracted Ninja Adventure pixel sprites
 * Displays Lives, Hearts Remaining, Magic Shots, and Room Special Powers (Hammer, Bridge, Arrow Rotate)
 */

import React, { useState } from 'react';
import { RoomDefinition, PlayerState, HeartFramer, SpecialPowerType } from '../game/types';
import { HeroSkin, spriteAtlas, SpriteKey } from '../game/spriteAtlas';
import { sound } from '../game/sound';
import { Volume2, VolumeX, RotateCcw, Undo2, HelpCircle, Pause, RefreshCw, Box } from 'lucide-react';
import { PixelSpriteIcon } from './PixelSpriteIcon';

export type GraphicsMode = '3D_ALBW' | '2D_GBA';

interface NESHudProps {
  currentLevel: RoomDefinition;
  player: PlayerState;
  hearts: HeartFramer[];
  heroSkin: HeroSkin;
  graphicsMode: GraphicsMode;
  onToggleGraphicsMode: () => void;
  onResetRoom: () => void;
  onUndo: () => void;
  onUsePower: () => void;
  onPause: () => void;
  showHint: boolean;
  onToggleHint: () => void;
  crtEnabled: boolean;
  onToggleCrt: () => void;
}

function getPowerMeta(type: SpecialPowerType): { label: string; sprite?: SpriteKey } {
  if (type === 'HAMMER') return { label: 'MARTELO', sprite: 'POWER_HAMMER' };
  if (type === 'BRIDGE') return { label: 'PONTE', sprite: 'RAFT_BOAT' };
  return { label: 'GIRAR SETA' };
}

export const NESHud: React.FC<NESHudProps> = ({
  currentLevel,
  player,
  hearts,
  heroSkin,
  graphicsMode,
  onToggleGraphicsMode,
  onResetRoom,
  onUndo,
  onUsePower,
  onPause,
  showHint,
  onToggleHint
}) => {
  const [isMuted, setIsMuted] = useState(sound.getIsMuted());

  const collectedHearts = hearts.filter(h => h.collected).length;
  const remainingHearts = hearts.length - collectedHearts;
  const heroSpriteKey = spriteAtlas.getHeroSpriteKey(heroSkin);
  const powerMeta = player.powerType ? getPowerMeta(player.powerType) : null;

  const toggleMute = () => {
    const next = sound.toggleMute();
    setIsMuted(next);
  };

  return (
    <div className="w-full min-w-0 flex flex-col gap-2 font-pixel text-xs text-amber-100">
      {/* Top Banner: World Name & Room */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-gradient-to-r from-[#141b1b] via-[#3b3643] to-[#141b1b] border-2 border-[#d78b4a]/80 rounded-xl shadow-lg">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-[#d78b4a]/25 text-[#ffe18d] border border-[#f1c471]/50 rounded text-[10px] font-bold">
            M{currentLevel.world}-{currentLevel.roomNumber}
          </span>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-[#fce2ca] truncate max-w-[155px] sm:max-w-[190px]">
              {currentLevel.name}
            </span>
            <span className="text-[9px] text-[#ffbc75] truncate max-w-[155px]">
              {currentLevel.worldName}
            </span>
          </div>
        </div>

        {/* Score Readout */}
        <div className="flex items-center gap-1.5 tabular-nums">
          <span className="text-slate-400 text-[9px]">PTS</span>
          <span className="text-[#adbc3a] font-bold text-xs">{player.score.toString().padStart(6, '0')}</span>
        </div>
      </div>

      {/* Main Status Row: Lives, Hearts Remaining, Magic Power */}
      <div className="grid grid-cols-3 gap-2 px-3 py-2 bg-[#1e1b26]/95 border-2 border-[#695953]/80 rounded-xl shadow-md">
        {/* Lives with real Hero sprite */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#141b1b] border border-[#695953] flex items-center justify-center p-0.5">
            <PixelSpriteIcon spriteKey={heroSpriteKey} alt="Herói" className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] text-slate-400">VIDAS</span>
            <span className="text-xs font-bold text-[#ffe18d] tabular-nums">×{player.lives}</span>
          </div>
        </div>

        {/* Hearts Remaining */}
        <div className="flex items-center justify-center gap-2 border-x border-[#4e484a] px-2">
          <PixelSpriteIcon
            spriteKey={remainingHearts > 0 ? 'HEART_FULL' : 'HEART_EMPTY'}
            alt="Corações"
            className="w-6 h-6"
          />
          <div className="flex flex-col">
            <span className="text-[8px] text-slate-400">RESTAM</span>
            <span className="text-xs font-bold text-[#ef9597] tabular-nums">{remainingHearts}</span>
          </div>
        </div>

        {/* Magic Shots */}
        <div className="flex items-center justify-end gap-2">
          <div className="flex flex-col text-right">
            <span className="text-[8px] text-slate-400">MAGIA</span>
            <div className="flex items-center gap-1 justify-end">
              <span className="text-xs font-bold text-[#71ddee] tabular-nums">{player.shots}</span>
              <PixelSpriteIcon spriteKey="SHURIKEN" alt="Magia" className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Room Special Power Bar (only shown on rooms with Hammer / Bridge / Arrow Rotate) */}
      {player.powerType && powerMeta && (
        <div
          className={`flex items-center justify-between px-3 py-1.5 rounded-xl border-2 transition-all ${
            player.powerAvailable && !player.powerUsed
              ? 'bg-[#3b3643] border-[#ffe18d] shadow-md shadow-amber-900/40'
              : 'bg-[#141b1b]/90 border-[#4e484a]'
          }`}
        >
          <div className="flex items-center gap-2">
            {powerMeta.sprite ? (
              <PixelSpriteIcon spriteKey={powerMeta.sprite} alt={powerMeta.label} className="w-5 h-5" />
            ) : (
              <RefreshCw size={15} className="text-[#ffe18d]" />
            )}
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-[#ffe18d]">PODER: {powerMeta.label}</span>
              <span className="text-[8px] text-slate-400">
                {player.powerUsed
                  ? 'Já utilizado nesta sala'
                  : player.powerAvailable
                  ? 'Vire para o alvo e pressione C ou botão B'
                  : `Colete ${Math.min(collectedHearts, player.powerHeartsNeeded)}/${player.powerHeartsNeeded} corações`}
              </span>
            </div>
          </div>

          <button
            onClick={onUsePower}
            disabled={!player.powerAvailable || player.powerUsed}
            className={`px-2.5 py-1 rounded-lg text-[9px] font-bold transition-all ${
              player.powerAvailable && !player.powerUsed
                ? 'bg-[#f1c471] hover:bg-[#ffe18d] text-[#141b1b] active:scale-95'
                : 'bg-[#2a2633] text-slate-500 cursor-not-allowed'
            }`}
          >
            {player.powerUsed ? 'USADO' : player.powerAvailable ? 'USAR (C)' : 'BLOQ.'}
          </button>
        </div>
      )}

      {/* Quick Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
        <div className="flex items-center gap-1.5">
          <button
            onClick={onUndo}
            title="Desfazer movimento (U)"
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-700 hover:border-amber-400/50 rounded-lg text-slate-200 transition-colors"
          >
            <Undo2 size={13} className="text-amber-400" />
            <span className="text-[9px]">DESFAZER</span>
          </button>

          <button
            onClick={onResetRoom}
            title="Reiniciar sala (R ou X)"
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-700 hover:border-red-400/50 rounded-lg text-slate-200 transition-colors"
          >
            <RotateCcw size={13} className="text-red-400" />
            <span className="text-[9px]">REINICIAR</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onToggleGraphicsMode}
            title="Alternar gráfico: 3D Diorama (A Link Between Worlds) / 2D Pixel Art"
            className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border transition-colors ${
              graphicsMode === '3D_ALBW'
                ? 'bg-[#3b3643] border-[#f1c471]/80 text-[#ffe18d]'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
            }`}
          >
            <Box size={13} />
            <span className="text-[9px] font-bold">{graphicsMode === '3D_ALBW' ? '3D' : '2D'}</span>
          </button>

          <button
            onClick={onToggleHint}
            aria-expanded={showHint}
            aria-controls="room-hint"
            title="Dica do quebra-cabeça"
            className={`p-1.5 rounded-lg border transition-colors ${showHint ? 'bg-amber-900/60 border-amber-500 text-amber-300' : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'}`}
          >
            <HelpCircle size={14} />
          </button>

          <button
            onClick={toggleMute}
            title="Mudo / Som (M)"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 transition-colors"
          >
            {isMuted ? <VolumeX size={14} className="text-red-400" /> : <Volume2 size={14} className="text-emerald-400" />}
          </button>

          <button
            onClick={onPause}
            title="Pausar jogo (Esc)"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 transition-colors"
          >
            <Pause size={14} />
          </button>
        </div>
      </div>

      {/* Puzzle Hint Banner */}
      <div id="room-hint" hidden={!showHint} className="p-3 bg-amber-950/90 border border-amber-500/80 rounded-xl text-[10px] text-amber-100 leading-relaxed shadow-lg">
          <span className="font-bold text-amber-400 mr-1.5">DICA:</span>
          {currentLevel.hint}
      </div>
    </div>
  );
};
