/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Story & Authentic Lolo 1-3 Player Manual Modal
 */

import React from 'react';
import { X, Sparkles } from 'lucide-react';
import { PixelSpriteIcon } from './PixelSpriteIcon';

interface StoryModalProps {
  onClose: () => void;
}

export const StoryModal: React.FC<StoryModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm font-pixel">
      <div className="relative w-full max-w-lg bg-[#1e1b26] border-4 border-[#d78b4a] rounded-2xl p-6 text-slate-100 shadow-2xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#4e484a] pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="text-[#f1c471]" size={16} />
            <span className="text-[#ffe18d] text-xs font-bold">MANUAL: ADVENTURES OF LOLO 1-3</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 hover:bg-[#3b3643] rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Story Intro */}
        <div className="p-3 bg-[#141b1b]/80 border border-[#695953] rounded-xl flex flex-col gap-2 text-[10px] text-[#fce2ca]/90 leading-relaxed">
          <span className="font-bold text-[#ffe18d]">A LENDA DO REINO DE EDEN</span>
          <p>
            O maléfico Rei Egger aprisionou a Princesa Lala no topo da Torre Sombria. Vença 50 quebra-cabeças com as mecânicas autênticas de Adventures of Lolo 1, 2 e 3 para resgatá-la!
          </p>
        </div>

        {/* Core Mechanics */}
        <div className="flex flex-col gap-2 text-[10px]">
          <span className="font-bold text-[#adbc3a]">REGRAS AUTÊNTICAS DE LOLO:</span>

          <div className="grid grid-cols-1 gap-2 text-slate-300">
            <div className="p-2.5 bg-[#141b1b] rounded-lg border border-[#4e484a] flex items-center gap-3">
              <PixelSpriteIcon spriteKey="HEART_FULL" alt="Coração" className="w-8 h-8 shrink-0" />
              <div className="flex flex-col gap-1">
                <span className="text-[#ffe18d] font-bold">1. Corações, Joia & Limpeza da Sala</span>
                <p className="text-[9px] text-slate-400">
                  Colete todos os corações para abrir o Baú. Ao pegar a Joia, TODOS os inimigos desaparecem e a saída se abre!
                </p>
              </div>
            </div>

            <div className="p-2.5 bg-[#141b1b] rounded-lg border border-[#4e484a] flex items-center gap-3">
              <PixelSpriteIcon spriteKey="RAFT_BOAT" alt="Balsa" className="w-8 h-8 shrink-0" />
              <div className="flex flex-col gap-1">
                <span className="text-[#71ddee] font-bold">2. Ovos Mágicos & Balsas na Água</span>
                <p className="text-[9px] text-slate-400">
                  Dispare (<span className="text-white font-bold">A / Z</span>) para selar inimigos em ovos. Empurre o ovo na água para criar uma balsa temporária — saia antes que ela pisque e afunde!
                </p>
              </div>
            </div>

            <div className="p-2.5 bg-[#141b1b] rounded-lg border border-[#4e484a] flex items-center gap-3">
              <PixelSpriteIcon spriteKey="POWER_HAMMER" alt="Poderes" className="w-8 h-8 shrink-0" />
              <div className="flex flex-col gap-1">
                <span className="text-[#ffbc75] font-bold">3. Poderes Especiais, Grama & Areia</span>
                <p className="text-[9px] text-slate-400">
                  Ative <span className="text-white font-bold">Martelo</span>, <span className="text-white font-bold">Ponte</span> ou <span className="text-white font-bold">Girar Seta</span> com <span className="text-white font-bold">C / Botão B</span>. A grama verde protege contra perseguidores; a areia reduz sua velocidade!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Enemy Bestiary */}
        <div className="flex flex-col gap-2 text-[10px]">
          <span className="font-bold text-[#ef9597]">BESTIÁRIO COMPLETO:</span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[9px] text-slate-300">
            <div className="p-2 bg-[#141b1b] rounded border border-[#4e484a] flex items-center gap-2.5">
              <PixelSpriteIcon spriteKey="SNAKEY" alt="Snakey" className="w-7 h-7 shrink-0" />
              <div>
                <span className="text-[#adbc3a] font-bold block">SNAKEY</span>
                <span>Dócil; ideal para virar ovo-balsa ou escudo.</span>
              </div>
            </div>

            <div className="p-2 bg-[#141b1b] rounded border border-[#4e484a] flex items-center gap-2.5">
              <PixelSpriteIcon spriteKey="MEDUSA_EYE" alt="Medusa" className="w-7 h-7 shrink-0" />
              <div>
                <span className="text-[#d3a2c0] font-bold block">MEDUSA / DON MEDUSA</span>
                <span>Imunes a magia! Árvores NÃO bloqueiam seus raios.</span>
              </div>
            </div>

            <div className="p-2 bg-[#141b1b] rounded border border-[#4e484a] flex items-center gap-2.5">
              <PixelSpriteIcon spriteKey="GOLG_DRAGON" alt="Golg" className="w-7 h-7 shrink-0" />
              <div>
                <span className="text-[#ff9554] font-bold block">GOLG</span>
                <span>Acorda no último coração e cospe fogo só para onde olha.</span>
              </div>
            </div>

            <div className="p-2 bg-[#141b1b] rounded border border-[#4e484a] flex items-center gap-2.5">
              <PixelSpriteIcon spriteKey="SKULL" alt="Skull" className="w-7 h-7 shrink-0" />
              <div>
                <span className="text-[#b8dce5] font-bold block">SKULL</span>
                <span>Persegue após o último coração, mas não pisa na grama.</span>
              </div>
            </div>

            <div className="p-2 bg-[#141b1b] rounded border border-[#4e484a] flex items-center gap-2.5">
              <PixelSpriteIcon spriteKey="ALMA" alt="Alma" className="w-7 h-7 shrink-0" />
              <div>
                <span className="text-[#e0394c] font-bold block">ALMA</span>
                <span>Patrulha e rola velozmente ao se alinhar com você.</span>
              </div>
            </div>

            <div className="p-2 bg-[#141b1b] rounded border border-[#4e484a] flex items-center gap-2.5">
              <PixelSpriteIcon spriteKey="ROCKY" alt="Rocky" className="w-7 h-7 shrink-0" />
              <div>
                <span className="text-[#ffbc75] font-bold block">ROCKY</span>
                <span>Inofensivo; empurra Lolo e bloqueia raios da Medusa!</span>
              </div>
            </div>

            <div className="p-2 bg-[#141b1b] rounded border border-[#4e484a] flex items-center gap-2.5 sm:col-span-2">
              <PixelSpriteIcon spriteKey="LEEPER" alt="Leeper" className="w-7 h-7 shrink-0" />
              <div>
                <span className="text-[#71ddee] font-bold block">LEEPER</span>
                <span>Persegue você e dorme permanentemente ao encostar — vira um obstáculo fixo que bloqueia corredores e raios!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 mt-2 bg-gradient-to-r from-[#56864c] to-[#74a334] hover:brightness-110 rounded-xl text-xs font-bold text-white transition-colors"
        >
          INICIAR AVENTURA
        </button>
      </div>
    </div>
  );
};
