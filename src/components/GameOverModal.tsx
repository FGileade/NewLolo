/**
 * NEW LOLO - Compact in-display Game Over Screen
 */

import React from 'react';
import { RotateCcw, Home } from 'lucide-react';

interface GameOverModalProps {
  score: number;
  onContinue: () => void;
  onGoHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  onContinue,
  onGoHome
}) => {
  return (
    <div className="w-full min-h-full flex flex-col items-center justify-center gap-2.5 p-3 bg-gradient-to-b from-[#231219] via-[#171320] to-[#0c0e14] text-slate-100 font-pixel text-center">
      {/* Sad Lolo */}
      <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-500 flex items-center justify-center shadow-inner">
        <div className="flex gap-2">
          <span className="text-white text-xs font-bold">×</span>
          <span className="text-white text-xs font-bold">×</span>
        </div>
      </div>

      <h2 className="text-base font-bold text-red-500 tracking-wider m-0">GAME OVER</h2>
      <p className="text-[9px] text-slate-300 m-0">Suas vidas se esgotaram no castelo!</p>

      <div className="text-[10px] text-amber-300 tabular-nums">
        PONTOS: {score.toString().padStart(6, '0')}
      </div>

      <div className="w-full max-w-[230px] flex flex-col gap-1.5 mt-1">
        <button
          type="button"
          onClick={onContinue}
          className="w-full py-2 px-3 bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-500 hover:to-green-600 rounded-lg flex items-center justify-center gap-1.5 text-[10px] font-bold text-white shadow-md active:scale-95 transition-transform"
        >
          <RotateCcw size={13} />
          <span>CONTINUAR (5 VIDAS)</span>
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg flex items-center justify-center gap-1.5 text-[10px] text-slate-200 transition-colors"
        >
          <Home size={13} />
          <span>TELA INICIAL</span>
        </button>
      </div>
    </div>
  );
};
