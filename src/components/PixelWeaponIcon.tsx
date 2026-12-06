import React, { useEffect, useRef } from 'react';
import { WeaponId } from '../data/gameData';
import { getSpriteCache } from '../engine/pixelSprites';

interface PixelWeaponIconProps {
  weaponId: WeaponId;
  size?: number;
  className?: string;
}

export const PixelWeaponIcon: React.FC<PixelWeaponIconProps> = ({ weaponId, size = 36, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cache = getSpriteCache();
    const sprite = cache.weapons[weaponId];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    if (sprite) {
      ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
    }
  }, [weaponId]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={20}
      style={{ width: size, height: size * 0.85 }}
      className={`pixelated inline-block ${className}`}
    />
  );
};
