/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Compact in-display World & Room Select panel (5 Worlds x 10 Rooms = 50 Rooms)
 */

import React, { useRef, useState } from 'react';
import { Lock, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { LEVELS } from '../game/levels';

interface LevelSelectModalProps {
  unlockedLevel: number;
  onSelectLevel: (levelIndex: number) => void;
  onClose?: () => void;
  backLabel?: string;
}

const WORLDS_INFO = [
  { id: 1, name: 'Castelo Esmeralda' },
  { id: 2, name: 'Jardins Encantados' },
  { id: 3, name: 'Cavernas de Cristal' },
  { id: 4, name: 'Templo Solar' },
  { id: 5, name: 'Torre do Rei Egger' }
];

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  unlockedLevel,
  onSelectLevel,
  onClose,
  backLabel = 'Voltar'
}) => {
  const safeUnlockedIndex = Math.max(0, Math.min(unlockedLevel, LEVELS.length - 1));
  const unlockedCount = Math.min(LEVELS.length, safeUnlockedIndex + 1);

  const [selectedWorld, setSelectedWorld] = useState<number>(() => {
    return LEVELS[safeUnlockedIndex]?.world ?? 1;
  });

  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const roomsInWorld = LEVELS.filter(lvl => lvl.world === selectedWorld);
  const currentWorldInfo = WORLDS_INFO[selectedWorld - 1] || WORLDS_INFO[0];

  const goPrevWorld = () => {
    const nextWorld = Math.max(1, selectedWorld - 1);
    setSelectedWorld(nextWorld);
    if (nextWorld <= 1) {
      requestAnimationFrame(() => nextBtnRef.current?.focus({ preventScroll: true }));
    }
  };

  const goNextWorld = () => {
    const nextWorld = Math.min(5, selectedWorld + 1);
    setSelectedWorld(nextWorld);
    if (nextWorld >= 5) {
      requestAnimationFrame(() => prevBtnRef.current?.focus({ preventScroll: true }));
    }
  };

  return (
    <div className="flex flex-col gap-2 min-w-0">
      {/* Header */}
      <div className="gba-display-panel-head">
        <h2>Salas ({unlockedCount}/{LEVELS.length})</h2>
      </div>

      {/* World Carousel (1 to 5) */}
      <div className="grid grid-cols-[36px_minmax(0,1fr)_36px] items-center gap-1.5 bg-[#0b132b] p-1.5 rounded-lg border border-[#4a64b4]/50">
        <button
          ref={prevBtnRef}
          type="button"
          aria-label="Mundo anterior"
          disabled={selectedWorld <= 1}
          onClick={goPrevWorld}
          className="!min-h-[32px] !p-1 flex items-center justify-center"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex flex-col items-center text-center min-w-0 px-1">
          <span className="text-[11px] font-bold text-[#ffe18d] truncate w-full">
            M{selectedWorld}: {currentWorldInfo.name}
          </span>
        </div>

        <button
          ref={nextBtnRef}
          type="button"
          aria-label="Próximo mundo"
          disabled={selectedWorld >= 5}
          onClick={goNextWorld}
          className="!min-h-[32px] !p-1 flex items-center justify-center"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* 10 Rooms Grid */}
      <div className="grid grid-cols-2 gap-1.5 min-w-0">
        {roomsInWorld.map((room) => {
          const roomIndex = room.id - 1;
          const isUnlocked = roomIndex <= safeUnlockedIndex;

          return (
            <button
              key={room.id}
              type="button"
              disabled={!isUnlocked}
              onClick={() => onSelectLevel(roomIndex)}
              className="!min-h-[38px] !px-2 !py-1.5 !text-left flex items-center justify-between gap-1.5 min-w-0"
            >
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-bold text-[#ffe18d] leading-tight">
                  M{room.world}-{room.roomNumber}
                </span>
                <span className="text-[9px] text-[#c7d6fa] truncate leading-tight">
                  {room.name}
                </span>
              </div>

              {isUnlocked ? (
                <Play size={11} className="text-[#63d6a2] shrink-0" fill="currentColor" />
              ) : (
                <Lock size={11} className="text-slate-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Back Button */}
      {onClose && (
        <button type="button" onClick={onClose} className="w-full">
          {backLabel}
        </button>
      )}
    </div>
  );
};
