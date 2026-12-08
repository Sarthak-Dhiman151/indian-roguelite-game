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
    <div className="pointer-events-none fixed inset-x-0 bottom-2 z-20 flex flex-col items-center">
      {/* TOOLTIP */}
      {hoveredIdx !== null && slots[hoveredIdx] && (() => {
        const eq = slots[hoveredIdx]!;
        const def = WEAPONS[eq.id];
        const scaled = getScaledWeaponStats(eq.id, eq.tier, stats);
        const tierStyle = TIER_COLORS[eq.tier];
        return (
          <div className="mb-1.5 w-76 max-w-[92vw] bg-paper border-2 border-ink shadow-[4px_4px_0_0_#000] animate-b-in">
            <div className="flex items-center justify-between px-2 py-1.5 border-b-2 border-ink">
              <span className="b-label text-ink truncate">{def.name}</span>
              <span
                className="b-label-sm px-1 py-0.5 border-2 border-ink text-void shrink-0"
                style={{ background: tierStyle.border }}
              >
                {TIER_NAMES[eq.tier]}
              </span>
            </div>
            <p className="px-2 py-1.5 text-[11px] leading-relaxed text-ink-soft">
              {def.specialEffect}
            </p>
            <div className="grid grid-cols-2 border-t-2 border-ink">
              {[
                ['DAMAGE', scaled.damage],
                ['COOLDOWN', `${(scaled.cooldownMs / 1000).toFixed(2)}s`],
                ['CRIT', `${scaled.critChance}%`],
                ['RANGE', `${scaled.range}px`],
              ].map(([k, v], i) => (
                <div
                  key={k as string}
                  className={`flex justify-between items-baseline px-2 py-1 ${
                    i % 2 === 1 ? 'border-l border-paper-ink' : ''
                  } ${i > 1 ? 'border-t border-paper-ink' : ''}`}
                >
                  <span className="b-label-sm text-muted">{k}</span>
                  <span className="b-num text-[11px] font-bold text-ink">{v}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* DOCK */}
      <div className="pointer-events-auto flex items-stretch b-panel-hard">
        <div className="hidden md:flex flex-col justify-center px-2.5 border-r-2 border-ink">
          <div className="b-label-sm text-muted">WEAPONS</div>
          <div className="b-num text-xs font-bold text-ink">
            {weapons.length}<span className="text-muted">/6</span>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1">
          {slots.map((slot, idx) => {
            if (!slot) {
              return (
                <div
                  key={idx}
                  className="w-11 h-12 sm:w-12 sm:h-13 border-2 border-dashed border-paper-ink flex items-center justify-center"
                >
                  <span className="b-num text-[10px] text-muted">
                    {idx + 1}
                  </span>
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
                className="relative w-11 h-12 sm:w-12 sm:h-13 border-2 border-ink flex flex-col items-center justify-center cursor-pointer transition-transform hover:-translate-y-0.5"
                style={{ background: tierStyle.bg }}
              >
                <PixelWeaponIcon weaponId={slot.id} size={24} />
                <span className="b-label-sm text-[7px] leading-none mt-1 truncate max-w-[92%] text-ink">
                  {def.name.split(' ')[0]}
                </span>
                <span
                  className="absolute -top-2 -right-2 b-num text-[9px] font-extrabold px-1 leading-[12px] border-2 border-ink text-void"
                  style={{ background: tierStyle.border }}
                >
                  {['I', 'II', 'III', 'IV'][slot.tier - 1]}
                </span>
              </div>
            );
          })}
        </div>

        <div className="hidden lg:flex flex-col justify-center pl-2.5 pr-3 border-l-2 border-ink b-label-sm text-muted gap-0.5">
          <span>WASD MOVE</span>
          <span>SPACE DASH</span>
        </div>
      </div>
    </div>
  );
};
