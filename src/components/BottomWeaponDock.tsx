import React, { useState } from 'react';
import { EquippedWeapon, PlayerStats, TIER_COLORS, TIER_NAMES, WEAPONS, getScaledWeaponStats } from '../data/gameData';
import { PixelWeaponIcon } from './PixelWeaponIcon';

interface BottomWeaponDockProps {
  weapons: EquippedWeapon[];
  stats: PlayerStats;
}

export const BottomWeaponDock: React.FC<BottomWeaponDockProps> = ({ weapons, stats }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const slots = Array.from({ length: 6 }, (_, i) => weapons[i] || null);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2.5 z-20 flex flex-col items-center">
      {/* Tooltip for Hovered Weapon Slot */}
      {hoveredIdx !== null && slots[hoveredIdx] && (() => {
        const eq = slots[hoveredIdx]!;
        const def = WEAPONS[eq.id];
        const scaled = getScaledWeaponStats(eq.id, eq.tier, stats);
        const tierStyle = TIER_COLORS[eq.tier];
        return (
          <div
            className="mb-2 w-72 bg-[#120C24]/95 backdrop-blur-md p-3 temple-card-sm border-2 text-xs shadow-2xl"
            style={{ borderColor: tierStyle.border }}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm" style={{ color: tierStyle.text }}>
                {def.name}
              </span>
              <span className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded bg-black/50" style={{ color: tierStyle.text }}>
                {TIER_NAMES[eq.tier]}
              </span>
            </div>
            <div className="text-[11px] text-amber-300/80 mb-1">{def.sanskritName} • {def.deity}</div>
            <p className="text-amber-100/80 text-[11px] leading-snug mb-2">{def.specialEffect}</p>
            <div className="grid grid-cols-2 gap-1 font-mono-num text-[11px] bg-black/40 p-1.5 rounded border border-amber-500/20">
              <div>Damage: <span className="text-yellow-300 font-bold">{scaled.damage}</span></div>
              <div>Cooldown: <span className="text-sky-300 font-bold">{(scaled.cooldownMs / 1000).toFixed(2)}s</span></div>
              <div>Crit: <span className="text-emerald-300 font-bold">{scaled.critChance}%</span></div>
              <div>Range: <span className="text-amber-200 font-bold">{scaled.range}px</span></div>
            </div>
          </div>
        );
      })()}

      {/* 6-Slot Dock Bar */}
      <div className="pointer-events-auto flex items-center gap-2 bg-[#120C24]/90 backdrop-blur-md px-3 py-2 temple-card-sm gold-frame-subtle">
        <div className="hidden md:flex flex-col pr-2 border-r border-amber-500/25 text-right">
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Divya Shastra</span>
          <span className="text-[11px] font-mono-num text-amber-200/80">{weapons.length} / 6 Slots</span>
        </div>

        <div className="flex items-center gap-2">
          {slots.map((slot, idx) => {
            if (!slot) {
              return (
                <div
                  key={idx}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded bg-[#090612]/80 border border-dashed border-amber-700/40 flex flex-col items-center justify-center text-[10px] text-amber-700/60 font-mono-num"
                >
                  <span>SLOT</span>
                  <span>0{idx + 1}</span>
                </div>
              );
            }

            const def = WEAPONS[slot.id];
            const tierStyle = TIER_COLORS[slot.tier];

            return (
              <div
                key={slot.uid}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative w-12 h-12 sm:w-14 sm:h-14 rounded flex flex-col items-center justify-center cursor-pointer transition-transform hover:-translate-y-1"
                style={{
                  backgroundColor: tierStyle.bg,
                  border: `2px solid ${tierStyle.border}`,
                  boxShadow: `0 0 12px ${tierStyle.glow}`,
                }}
              >
                <PixelWeaponIcon weaponId={slot.id} size={32} />
                <span
                  className="text-[9px] font-bold truncate max-w-[90%] mt-0.5 leading-none"
                  style={{ color: tierStyle.text }}
                >
                  {def.name.split(' ')[0]}
                </span>
                {/* Tier Roman Numeral Badge */}
                <span
                  className="absolute -top-1.5 -right-1.5 px-1 py-0.2 rounded text-[9px] font-mono-num font-extrabold bg-[#090612] border"
                  style={{ borderColor: tierStyle.border, color: tierStyle.text }}
                >
                  {['I', 'II', 'III', 'IV'][slot.tier - 1]}
                </span>
              </div>
            );
          })}
        </div>

        <div className="hidden lg:flex flex-col pl-2 border-l border-amber-500/25 text-left text-[10px] text-amber-300/70">
          <span>WASD / Arrows: Move</span>
          <span>SPACE: Dash • Q: Ram-Baan</span>
        </div>
      </div>
    </div>
  );
};
