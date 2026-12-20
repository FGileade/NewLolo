import { TERRAIN_COLORS } from '../game/terrainArt';
/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Compact in-display World & Room Select panel (49 rooms across five worlds)
 */

import React, { useRef, useState } from 'react';
import { Lock, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { LEVELS } from '../game/levels';
import type { RoomDefinition } from '../game/types';

interface LevelSelectModalProps {
  unlockedLevel: number;
  onSelectLevel: (levelIndex: number) => void;
  onClose?: () => void;
  backLabel?: string;
}

const CASTLE_MAP = [
  [0, 2], [1, 2], [2, 2], [2, 0], [3, 0],
  [2, 4], [3, 4], [4, 2], [5, 2],
] as const;
const CASTLE_CORRIDORS = [
  '16,80 80,80', '80,80 80,16', '80,16 112,16',
  '112,16 128,16 128,144 80,144', '80,144 112,144',
  '112,144 144,144 144,80', '144,80 176,80',
];

function ChamberThumbnail({ room }: { room: RoomDefinition }) {
  const palette = TERRAIN_COLORS[room.theme];
  return (
    <svg viewBox="0 0 11 12" className="absolute inset-0 size-full" aria-hidden="true" shapeRendering="crispEdges">
      <rect width="11" height="12" fill="#382b21" />
      {room.grid.flatMap((row, y) => row.map((tile, x) => {
        const color = tile === 'WALL' || tile === 'ROCK' ? palette.stone
          : tile === 'WATER' ? '#437a89'
          : tile === 'LAVA' ? '#a95039'
          : tile === 'GRASS' || tile === 'TREE' ? '#617943'
          : tile.startsWith('BRIDGE') ? '#bf9960'
          : tile.startsWith('ARROW') ? '#cab781'
          : palette.floor;
        return <rect key={y * 11 + x} x={x} y={y + 1} width="1" height="1" fill={color} />;
      }))}
      <rect x={room.exitDoor.x} y="0" width="1" height="1" fill="#ffe18d" />
    </svg>
  );
}

const WORLDS_INFO = [
  { id: 1, name: 'Pátio da Vigília' },
  { id: 2, name: 'Jardim das Águas Vivas' },
  { id: 3, name: 'Cavernas do Discernimento' },
  { id: 4, name: 'Templo da Luz' },
  { id: 5, name: 'Torre da Firmeza' }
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

      {selectedWorld === 1 && (
        <div className="relative mx-auto w-full max-w-[360px] bg-[#171624] rounded-lg"
          style={{ aspectRatio: '6 / 5' }} role="group" aria-label="Planta do Pátio da Vigília">
          <svg viewBox="0 0 192 160" className="absolute inset-0 size-full pointer-events-none" aria-hidden="true">
            {CASTLE_CORRIDORS.map(points => (
              <polyline key={points} points={points} fill="none" stroke="#82704d" strokeWidth="3" strokeLinejoin="round" />
            ))}
          </svg>
          {roomsInWorld.map((room, position) => {
            const [x, y] = CASTLE_MAP[position];
            const index = LEVELS.indexOf(room);
            const locked = index > safeUnlockedIndex;
            return (
              <button key={room.id} type="button" disabled={locked}
                aria-label={room.name + ' (M1-' + room.roomNumber + ')' + (locked ? ', bloqueada' : '')}
                title={room.name} onClick={() => onSelectLevel(index)}
                className="absolute -translate-x-1/2 -translate-y-1/2 overflow-hidden !min-h-0 !p-0 flex items-end justify-end !text-[11px]"
                style={{ left: (x + 0.5) / 6 * 100 + '%', top: (y + 0.5) / 5 * 100 + '%', width: '15%', height: '18%' }}>
                <ChamberThumbnail room={room} />
                <span className="relative z-10 flex items-center gap-0.5 rounded bg-black/85 px-1 text-white">
                  {room.roomNumber}{locked && <Lock size={9} aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Room list with full names */}
      <div className="grid grid-cols-2 gap-1.5 min-w-0">
        {roomsInWorld.map((room) => {
          const roomIndex = LEVELS.indexOf(room);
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
