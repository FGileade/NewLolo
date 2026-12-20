/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Compact in-display Story & Authentic Lolo 1-3 Player Manual
 */

import React from 'react';
import { PixelSpriteIcon } from './PixelSpriteIcon';

interface StoryModalProps {
  onClose?: () => void;
  backLabel?: string;
}

export const StoryModal: React.FC<StoryModalProps> = ({
  onClose,
  backLabel = 'Voltar'
}) => {
  return (
    <div className="flex flex-col gap-2.5 min-w-0 text-left">
      {/* Header */}
      <div className="gba-display-panel-head">
        <h2>História e manual</h2>
      </div>

      {onClose && (
        <button type="button" onClick={onClose} className="gba-panel-primary w-full">
          {backLabel}
        </button>
      )}

      {/* Biblical Foundation Verse */}
      <div className="p-2.5 bg-[#0b132b] border border-[#ffe18d]/60 rounded-lg flex flex-col gap-1 text-[10px] text-[#dce7ff] leading-snug">
        <strong className="text-[#ffe18d] text-[11px]">Provérbios 4:23 (NAA)</strong>
        <p className="m-0 italic text-[#fff3cc]">
          “De tudo o que se deve guardar, guarde bem o seu coração, porque dele procedem as fontes da vida.”
        </p>
        <p className="m-0 text-[#c7d6fa]">
          Entre no Castelo, recupere as 4 partes do coração em cada andar e suba até o topo.
        </p>
      </div>

      {/* Controls Quick Reference */}
      <div className="p-2 bg-[#0b132b] border border-[#4a64b4]/50 rounded-lg flex flex-col gap-1 text-[10px] text-[#c7d6fa] leading-snug">
        <strong className="text-[#71ddee] text-[11px]">Controles</strong>
        <p className="m-0">Direcional / Setas / WASD: mover · A / Z: empurrar · B / X: puxar · L / Q: magia · R / E: poder especial · SELECT: dica · START: pausa e reiniciar.</p>
      </div>

      {/* Core Mechanics */}
      <div className="flex flex-col gap-1.5 text-[10px]">
        <strong className="text-[#adbc3a] text-[11px]">Regras do Guardião</strong>

        <div className="p-2 bg-[#0b132b] rounded-lg border border-[#4a64b4]/40 flex items-start gap-2">
          <PixelSpriteIcon spriteKey="HEART_FULL" alt="Coração" className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <strong className="text-[#ffe18d] block">1. As 4 Partes do Coração</strong>
            <span className="text-[#c7d6fa]">
              Resolva os enigmas para coletar a 1ª, 2ª e 3ª partes. A 4ª parte está sempre dentro do baú, que abre ao reunir as três primeiras. Com o coração completo (4/4), os inimigos somem e a escada para o próximo andar se abre!
            </span>
          </div>
        </div>

        <div className="p-2 bg-[#0b132b] rounded-lg border border-[#4a64b4]/40 flex items-start gap-2">
          <PixelSpriteIcon spriteKey="RAFT_BOAT" alt="Balsa" className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <strong className="text-[#71ddee] block">2. Ovos e Balsas</strong>
            <span className="text-[#c7d6fa]">
              Use magia (L/Q) para selar inimigos em ovos. Empurre na água para cruzar antes de afundar.
            </span>
          </div>
        </div>

        <div className="p-2 bg-[#0b132b] rounded-lg border border-[#4a64b4]/40 flex items-start gap-2">
          <PixelSpriteIcon spriteKey="POWER_HAMMER" alt="Poderes" className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <strong className="text-[#ffbc75] block">3. Poderes, Grama e Areia</strong>
            <span className="text-[#c7d6fa]">
              Ative Martelo, Ponte ou Girar Seta com R/E. Grama protege de perseguidores; areia desacelera.
            </span>
          </div>
        </div>
      </div>

      {/* Enemy Bestiary */}
      <div className="flex flex-col gap-1.5 text-[10px]">
        <strong className="text-[#ef9597] text-[11px]">Bestiário</strong>

        <div className="flex flex-col gap-1.5 text-[#c7d6fa]">
          <div className="p-1.5 bg-[#0b132b] rounded border border-[#4a64b4]/35 flex items-center gap-2">
            <PixelSpriteIcon spriteKey="SNAKEY" alt="Snakey" className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <strong className="text-[#adbc3a] block">SNAKEY</strong>
              <span>Dócil; ideal para ovo-balsa ou escudo.</span>
            </div>
          </div>

          <div className="p-1.5 bg-[#0b132b] rounded border border-[#4a64b4]/35 flex items-center gap-2">
            <PixelSpriteIcon spriteKey="MEDUSA_EYE" alt="Medusa" className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <strong className="text-[#d3a2c0] block">MEDUSA / DON MEDUSA</strong>
              <span>Imunes a magia; árvores não bloqueiam seus raios.</span>
            </div>
          </div>

          <div className="p-1.5 bg-[#0b132b] rounded border border-[#4a64b4]/35 flex items-center gap-2">
            <PixelSpriteIcon spriteKey="GOLG_DRAGON" alt="Golg" className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <strong className="text-[#ff9554] block">GOLG</strong>
              <span>Acorda na 3ª parte e cospe fogo na direção em que olha.</span>
            </div>
          </div>

          <div className="p-1.5 bg-[#0b132b] rounded border border-[#4a64b4]/35 flex items-center gap-2">
            <PixelSpriteIcon spriteKey="SKULL" alt="Skull" className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <strong className="text-[#b8dce5] block">SKULL</strong>
              <span>Persegue após a 3ª parte, mas não entra na grama.</span>
            </div>
          </div>

          <div className="p-1.5 bg-[#0b132b] rounded border border-[#4a64b4]/35 flex items-center gap-2">
            <PixelSpriteIcon spriteKey="ALMA" alt="Alma" className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <strong className="text-[#e0394c] block">ALMA</strong>
              <span>Patrulha e rola rápido ao se alinhar com o Guardião.</span>
            </div>
          </div>

          <div className="p-1.5 bg-[#0b132b] rounded border border-[#4a64b4]/35 flex items-center gap-2">
            <PixelSpriteIcon spriteKey="ROCKY" alt="Rocky" className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <strong className="text-[#ffbc75] block">ROCKY</strong>
              <span>Inofensivo; empurra o Guardião e bloqueia raios da Medusa.</span>
            </div>
          </div>

          <div className="p-1.5 bg-[#0b132b] rounded border border-[#4a64b4]/35 flex items-center gap-2">
            <PixelSpriteIcon spriteKey="LEEPER" alt="Leeper" className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <strong className="text-[#71ddee] block">LEEPER</strong>
              <span>Dorme ao encostar e vira obstáculo fixo contra raios e passagem.</span>
            </div>
          </div>
        </div>
      </div>

      {onClose && (
        <button type="button" onClick={onClose} className="w-full">
          {backLabel}
        </button>
      )}
    </div>
  );
};
