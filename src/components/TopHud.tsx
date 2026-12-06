import React from 'react';
import { Volume2, VolumeX, Pause, BookOpen, Zap, Shield, Sparkles } from 'lucide-react';
import { EquippedWeapon, PlayerStats, WEAPONS, WEAPON_SYNERGIES, WeaponClass } from '../data/gameData';

interface TopHudProps {
  hp: number;
  maxHp: number;
  xp: number;
  xpToNext: number;
  level: number;
  gold: number;
  kills: number;
  wave: number;
  waveTitle: string;
  waveSubtitle: string;
  timeRemaining: number;
  bossInfo: { name: string; sanskritName: string; hp: number; maxHp: number } | null;
  weapons: EquippedWeapon[];
  stats: PlayerStats;
  ramBaanCharge: number; // 0 to 100
  dashCooldownRatio: number; // 0 (ready) to 1
  sfxMuted: boolean;
  onToggleSfx: () => void;
  onPause: () => void;
  onOpenCodex: () => void;
  onTriggerRamBaan: () => void;
  onTriggerDash: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  hp,
  maxHp,
  xp,
  xpToNext,
  level,
  gold,
  kills,
  wave,
  waveTitle,
  waveSubtitle,
  timeRemaining,
  bossInfo,
  weapons,
  stats,
  ramBaanCharge,
  dashCooldownRatio,
  sfxMuted,
  onToggleSfx,
  onPause,
  onOpenCodex,
  onTriggerRamBaan,
  onTriggerDash,
}) => {
  const hpPct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));
  const xpPct = Math.max(0, Math.min(100, (xp / Math.max(1, xpToNext)) * 100));

  // Count weapon classes for active synergies
  const classCounts: Record<WeaponClass, number> = {
    'Dhanurvidya': 0,
    'Deva-Astra': 0,
    'Gupt-Shastra': 0,
  };
  weapons.forEach((w) => {
    WEAPONS[w.id].classes.forEach((c) => {
      classCounts[c]++;
    });
  });

  const mins = Math.floor(timeRemaining / 60);
  const secs = Math.ceil(timeRemaining % 60);
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-2.5 sm:p-4 flex flex-col gap-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* LEFT CLUSTER: PRANA (HP), PUNYA (XP), ACTIVE SKILLS */}
        <div className="pointer-events-auto flex flex-col gap-1.5 w-64 sm:w-80 bg-[#120C24]/90 backdrop-blur-md p-2.5 rounded temple-card-sm gold-frame-subtle">
          {/* HP Bar */}
          <div className="flex items-center justify-between text-xs font-bold tracking-wider">
            <span className="text-amber-300 flex items-center gap-1">
              <span className="inline-block w-2 h-2 bg-emerald-400 rotate-45" />
              PRANA (HP)
            </span>
            <span className="font-mono-num text-amber-100">
              {Math.ceil(hp)} / {Math.ceil(maxHp)}
              {stats.hpRegen > 0 && (
                <span className="text-emerald-400 text-[11px] ml-1.5">+{stats.hpRegen.toFixed(1)}/s</span>
              )}
            </span>
          </div>
          <div className="relative h-4 w-full bg-[#090612] border border-amber-500/50 overflow-hidden rounded-xs">
            <div
              className="h-full transition-all duration-150"
              style={{
                width: `${hpPct}%`,
                background:
                  hpPct > 45
                    ? 'linear-gradient(90deg, #059669 0%, #10B981 60%, #34D399 100%)'
                    : hpPct > 22
                    ? 'linear-gradient(90deg, #D97706 0%, #F59E0B 100%)'
                    : 'linear-gradient(90deg, #991B1B 0%, #EF4444 100%)',
              }}
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_90%,rgba(0,0,0,0.4)_90%)] bg-[length:10%_100%]" />
          </div>

          {/* XP Bar */}
          <div className="flex items-center justify-between text-[11px] font-semibold mt-0.5">
            <span className="text-sky-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-sky-400" />
              PUNYA LVL {level}
            </span>
            <span className="font-mono-num text-sky-200">
              {Math.floor(xp)} / {xpToNext} XP
            </span>
          </div>
          <div className="relative h-2.5 w-full bg-[#090612] border border-sky-500/40 overflow-hidden rounded-xs">
            <div
              className="h-full bg-gradient-to-r from-sky-600 via-sky-400 to-cyan-200 transition-all duration-150"
              style={{ width: `${xpPct}%` }}
            />
          </div>

          {/* Quick Defensive & Active Skill Row */}
          <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-amber-500/20 text-[11px]">
            <div className="flex items-center gap-2 text-amber-200/80 font-mono-num">
              <span title="Armor Damage Reduction" className="flex items-center gap-0.5">
                <Shield className="w-3 h-3 text-amber-400" /> {stats.armor}%
              </span>
              <span title="Dodge Chance" className="text-emerald-300">
                Dodge {Math.min(60, stats.dodge)}%
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Vayu-Dash Button */}
              <button
                onClick={onTriggerDash}
                disabled={dashCooldownRatio > 0}
                className={`px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider border transition cursor-pointer ${
                  dashCooldownRatio <= 0
                    ? 'bg-sky-950/90 border-sky-400 text-sky-200 hover:bg-sky-900'
                    : 'bg-slate-900/80 border-slate-700 text-slate-500'
                }`}
                title="Vayu-Gati Dash (Shortcut: SPACE or SHIFT)"
              >
                [SPACE] DASH
              </button>

              {/* Ultimate Divya Ram-Baan Button */}
              <button
                onClick={onTriggerRamBaan}
                disabled={ramBaanCharge < 100}
                className={`px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider border transition cursor-pointer flex items-center gap-1 ${
                  ramBaanCharge >= 100
                    ? 'bg-gradient-to-r from-amber-600 to-orange-500 border-yellow-300 text-white animate-pulse shadow-[0_0_12px_#f59e0b]'
                    : 'bg-amber-950/50 border-amber-700/40 text-amber-400/70'
                }`}
                title="Unleash Screen-Clearing Divya Ram-Baan Barrage! (Shortcut: Q or E)"
              >
                <Zap className="w-3 h-3" />
                [Q] ASTRA {Math.floor(ramBaanCharge)}%
              </button>
            </div>
          </div>
        </div>

        {/* CENTER BANNER: WAVE CLOCK & STAGE TITLE */}
        <div className="pointer-events-auto flex flex-col items-center mx-auto order-first sm:order-none w-full sm:w-auto">
          <div className="bg-[#120C24]/92 backdrop-blur-md px-5 py-2 temple-card gold-frame flex flex-col items-center min-w-[250px] sm:min-w-[310px]">
            <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-widest uppercase text-amber-400">
              <span>WAVE {wave} / 10</span>
              <span className="text-amber-600">•</span>
              <span className="text-orange-300">{waveSubtitle}</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-amber-100 tracking-wide">
              {waveTitle}
            </div>
            <div
              className={`font-pixel text-xl sm:text-2xl mt-1 tracking-wider ${
                timeRemaining <= 5 ? 'text-emerald-400 animate-bounce' : 'text-yellow-300'
              }`}
            >
              {timeStr}
            </div>
          </div>

          {/* BOSS HEALTH BAR IF PRESENT */}
          {bossInfo && (
            <div className="mt-2 w-full max-w-md bg-[#1F0918]/95 border-2 border-red-500 px-3 py-1.5 rounded shadow-[0_0_20px_rgba(239,68,68,0.45)]">
              <div className="flex items-center justify-between text-xs font-bold text-red-200 mb-1">
                <span className="uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                  {bossInfo.name} ({bossInfo.sanskritName})
                </span>
                <span className="font-mono-num text-yellow-300">
                  {Math.max(0, Math.ceil(bossInfo.hp))} / {bossInfo.maxHp}
                </span>
              </div>
              <div className="w-full h-3 bg-black/80 border border-red-400/50 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-700 via-red-500 to-amber-400 transition-all duration-100"
                  style={{ width: `${Math.max(0, Math.min(100, (bossInfo.hp / bossInfo.maxHp) * 100))}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT CLUSTER: GOLD, KILLS, SYNERGIES & CONTROLS */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2 bg-[#120C24]/90 backdrop-blur-md px-3 py-2 temple-card-sm gold-frame-subtle">
            {/* Gold */}
            <div className="flex items-center gap-1.5 pr-2.5 border-r border-amber-500/25">
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-yellow-300 to-amber-600 border border-yellow-100 flex items-center justify-center text-[10px] font-black text-amber-950">
                ₹
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-wider text-amber-400 font-bold">Suvarna</span>
                <span className="font-mono-num text-sm font-extrabold text-yellow-300 leading-none">{gold}</span>
              </div>
            </div>

            {/* Slain */}
            <div className="flex flex-col pr-2.5 border-r border-amber-500/25">
              <span className="text-[9px] uppercase tracking-wider text-rose-400 font-bold">Slain</span>
              <span className="font-mono-num text-sm font-extrabold text-rose-200 leading-none">{kills}</span>
            </div>

            {/* Action Buttons */}
            <button
              onClick={onOpenCodex}
              className="p-1.5 rounded bg-amber-950/60 hover:bg-amber-800/70 border border-amber-500/40 text-amber-200 transition cursor-pointer"
              title="Open Astra & Rakshasa Codex (C)"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleSfx}
              className="p-1.5 rounded bg-amber-950/60 hover:bg-amber-800/70 border border-amber-500/40 text-amber-200 transition cursor-pointer"
              title="Toggle Sound Effects & Music"
            >
              {sfxMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
            <button
              onClick={onPause}
              className="p-1.5 rounded bg-amber-950/60 hover:bg-amber-800/70 border border-amber-500/40 text-amber-200 transition cursor-pointer"
              title="Pause Game (ESC / P)"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          {/* Active Synergy Pills */}
          <div className="flex flex-wrap justify-end gap-1.5">
            {(Object.keys(classCounts) as WeaponClass[]).map((cls) => {
              const count = classCounts[cls];
              if (count === 0) return null;
              const isActive = count >= 2;
              return (
                <div
                  key={cls}
                  className={`px-2 py-0.5 rounded-xs text-[10px] font-bold tracking-wider border flex items-center gap-1 ${
                    isActive
                      ? 'bg-amber-950/90 border-amber-400 text-yellow-300 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                      : 'bg-slate-900/80 border-slate-700 text-slate-400'
                  }`}
                  title={WEAPON_SYNERGIES[cls].description}
                >
                  <span>{cls}</span>
                  <span className="font-mono-num px-1 rounded bg-black/50 text-amber-200">
                    {count}/6
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
