import { useCallback, useEffect, useRef } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Direction, SpecialPowerType } from '../game/types';

interface MobileControlsProps {
  onMove: (dir: Direction) => void;
  onShoot: () => void;
  onUsePower: () => void;
  onReset: () => void;
  onToggleHint: () => void;
  onPause: () => void;
  hintOpen: boolean;
  disabled: boolean;
  powerType: SpecialPowerType | null;
  powerAvailable: boolean;
}

const directions = [
  { dir: 'UP', label: 'Cima', Icon: ChevronUp },
  { dir: 'DOWN', label: 'Baixo', Icon: ChevronDown },
  { dir: 'LEFT', label: 'Esquerda', Icon: ChevronLeft },
  { dir: 'RIGHT', label: 'Direita', Icon: ChevronRight },
] as const;

const powerLabels: Record<SpecialPowerType, string> = {
  HAMMER: 'Martelo',
  BRIDGE: 'Ponte',
  ARROW_ROTATE: 'Girar seta',
};

export function MobileControls({
  onMove, onShoot, onUsePower, onReset, onToggleHint, onPause,
  hintOpen, disabled, powerType, powerAvailable,
}: MobileControlsProps) {
  const repeat = useRef<number | null>(null);
  const activePointer = useRef<number | null>(null);

  const stopRepeat = useCallback(() => {
    if (repeat.current !== null) window.clearTimeout(repeat.current);
    repeat.current = null;
    activePointer.current = null;
  }, []);

  useEffect(() => {
    if (disabled) stopRepeat();
    window.addEventListener('blur', stopRepeat);
    return () => {
      window.removeEventListener('blur', stopRepeat);
      stopRepeat();
    };
  }, [disabled, stopRepeat]);

  function startRepeat(dir: Direction) {
    onMove(dir);
    repeat.current = window.setTimeout(function step() {
      onMove(dir);
      repeat.current = window.setTimeout(step, 155);
    }, 280);
  }

  const readyPower = powerAvailable && powerType;
  const bLabel = readyPower ? powerLabels[readyPower] : 'Reset';

  return (
    <fieldset className="handheld-controls font-pixel" aria-label="Controles do console" disabled={disabled}>
      <div className="handheld-system">
        <button type="button" onClick={onToggleHint} aria-label="Select: dica da sala" aria-expanded={hintOpen} aria-controls="room-hint">SELECT</button>
        <button type="button" onClick={onPause} aria-label="Start: pausar jogo">START</button>
      </div>
      <div className="handheld-dpad" role="group" aria-label="Direcional">
        {directions.map(({ dir, label, Icon }) => (
          <button
            key={dir}
            type="button"
            data-direction={dir}
            aria-label={label}
            onPointerDown={(event) => {
              if (event.button !== 0 || activePointer.current !== null) return;
              activePointer.current = event.pointerId;
              event.currentTarget.setPointerCapture(event.pointerId);
              startRepeat(dir);
            }}
            onPointerUp={stopRepeat}
            onPointerCancel={stopRepeat}
            onLostPointerCapture={stopRepeat}
            onClick={(event) => { if (event.detail === 0) onMove(dir); }}
          >
            <Icon size={19} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="handheld-actions" role="group" aria-label="Botões de ação">
        <div>
          <button type="button" data-power={Boolean(readyPower)} onClick={readyPower ? onUsePower : onReset} aria-label={`Botão B (${bLabel})`}>B</button>
          <span aria-hidden="true">{bLabel}</span>
        </div>
        <div>
          <button type="button" onClick={onShoot} aria-label="Botão A (Magia)">A</button>
          <span aria-hidden="true">Magia</span>
        </div>
      </div>
    </fieldset>
  );
}
