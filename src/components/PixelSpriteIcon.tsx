/**
 * Reusable crisp pixel-art sprite viewer for HUD, Title Screen & Modals
 */

import React, { useEffect, useState } from 'react';
import { spriteAtlas, SpriteKey } from '../game/spriteAtlas';

interface PixelSpriteIconProps {
  spriteKey: SpriteKey;
  alt: string;
  className?: string;
}

export const PixelSpriteIcon: React.FC<PixelSpriteIconProps> = ({
  spriteKey,
  alt,
  className = 'w-8 h-8'
}) => {
  const [src, setSrc] = useState<string | null>(() => spriteAtlas.getDataUrl(spriteKey));

  useEffect(() => {
    const existing = spriteAtlas.getDataUrl(spriteKey);
    if (existing) {
      setSrc(existing);
      return;
    }
    return spriteAtlas.onLoaded(() => {
      setSrc(spriteAtlas.getDataUrl(spriteKey));
    });
  }, [spriteKey]);

  if (!src) {
    return <span className={`inline-block ${className}`} aria-hidden="true" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      referrerPolicy="no-referrer"
      className={`pixelated object-contain select-none ${className}`}
    />
  );
};
