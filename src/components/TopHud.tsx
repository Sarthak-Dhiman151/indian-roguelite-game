import React from 'react';
import { Volume2, VolumeX, Pause, BookOpen, Zap, Shield } from 'lucide-react';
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
  ramBaanCharge: number;
  dashCooldownRatio: number;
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
  const lowTime = timeRemaining <= 5;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-2 sm:p-3">
      <div className="flex items-start justify-between gap-2">
        {/* ===== LEFT: VITALS ===== */}
        <div className="pointer-events-auto w-[210px] sm:w-[260px] b-panel">
          {/* HP */}
          <div className="p-2 border-b-2 border-ink">
            <div className="flex items-baseline justify-between mb-1">
              <span className="b-label-sm text-muted flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-ink inline-block" />
                PRANA
              </span>
              <span className="b-num text-[11px] font-bold">
                {Math.ceil(hp)}
                <span className="text-muted">/{Math.ceil(maxHp)}</span>
                {stats.hpRegen > 0 && (
                  <span className="text-[9px] ml-1 text-muted">
                    +{stats.hpRegen.toFixed(1)}/s
                  </span>
                )}
              </span>
            </div>
            <div className="b-bar h-3">
              <div
                className="b-bar-fill"
                style={{
                  width: `${hpPct}%`,
                  background: hpPct > 45 ? '#111110' : hpPct > 22 ? '#e23d18' : '#8f8a7a',
                }}
              />
            </div>
          </div>

          {/* XP */}
          <div className="p-2 border-b-2 border-ink">
            <div className="flex items-baseline justify-between mb-1">
              <span className="b-label-sm text-muted">
                PUNYA <span className="text-ink">LV {level}</span>
              </span>
              <span className="b-num text-[10px] text-muted">
                {Math.floor(xp)}/{xpToNext}
              </span>
            </div>
            <div className="b-bar h-1.5">
              <div
                className="b-bar-fill bg-accent"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>

          {/* Stats + skills */}
          <div className="flex items-center justify-between px-2 py-1.5 b-label-sm">
            <span className="flex items-center gap-2 text-ink">
              <span className="flex items-center gap-0.5">
                <Shield className="w-2.5 h-2.5" /> {stats.armor}%
              </span>
              <span className="text-muted">DGE {Math.min(60, stats.dodge)}%</span>
            </span>
            <span className="flex items-center gap-1">
              <button
                onClick={onTriggerDash}
                disabled={dashCooldownRatio > 0}
                className={`b-label-sm px-1.5 py-0.5 border-2 border-ink transition-colors cursor-pointer ${
                  dashCooldownRatio <= 0
                    ? 'bg-ink text-paper hover:bg-accent'
                    : 'bg-paper-ink text-muted border-muted cursor-not-allowed'
                }`}
                title="Vayu-Gati Dash (SPACE / SHIFT)"
              >
                DASH
              </button>
              <button
                onClick={onTriggerRamBaan}
                disabled={ramBaanCharge < 100}
                className={`b-label-sm px-1.5 py-0.5 border-2 border-ink flex items-center gap-0.5 transition-colors cursor-pointer ${
                  ramBaanCharge >= 100
                    ? 'bg-accent text-paper animate-b-blink'
                    : 'bg-paper-ink text-muted border-muted cursor-not-allowed'
                }`}
                title="Divya Ram-Baan (Q / E)"
              >
                <Zap className="w-2.5 h-2.5" />
                {Math.floor(ramBaanCharge)}
              </button>
            </span>
          </div>
        </div>

        {/* ===== CENTER: WAVE CLOCK ===== */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5 order-first sm:order-none w-full sm:w-auto sm:mx-auto">
          <div className="b-panel-hard px-4 py-2 text-center min-w-[190px] sm:min-w-[240px]">
            <div className="b-label-sm text-muted flex items-center justify-center gap-1.5">
              <span>WAVE {String(wave).padStart(2, '0')}/10</span>
              <span className="w-2 h-px bg-ink inline-block" />
              <span className="truncate max-w-[110px]">{waveSubtitle}</span>
            </div>
            <div className="b-label text-ink mt-0.5 truncate max-w-[220px]">
              {waveTitle}
            </div>
            <div
              className={`b-num text-2xl sm:text-3xl font-extrabold leading-none mt-1 ${
                lowTime ? 'text-accent animate-b-blink' : 'text-ink'
              }`}
            >
              {timeStr}
            </div>
          </div>

          {/* BOSS BAR */}
          {bossInfo && (
            <div className="b-panel !border-accent w-full max-w-[340px] px-2 py-1.5">
              <div className="flex items-baseline justify-between mb-1">
                <span className="b-label-sm text-accent truncate max-w-[200px]">
                  {bossInfo.name}
                </span>
                <span className="b-num text-[10px] text-ink">
                  {Math.max(0, Math.ceil(bossInfo.hp))}/{bossInfo.maxHp}
                </span>
              </div>
              <div className="b-bar h-2 !border-ink">
                <div
                  className="b-bar-fill bg-accent"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, (bossInfo.hp / bossInfo.maxHp) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ===== RIGHT: SCORE + CONTROLS ===== */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex items-stretch b-panel">
            <div className="px-2 py-1 border-r-2 border-ink">
              <div className="b-label-sm text-muted leading-none mb-1">SUVARNA</div>
              <div className="b-num text-sm font-extrabold leading-none">{gold}</div>
            </div>
            <div className="px-2 py-1 border-r-2 border-ink">
              <div className="b-label-sm text-muted leading-none mb-1">SLAIN</div>
              <div className="b-num text-sm font-extrabold leading-none">{kills}</div>
            </div>
            <div className="flex items-center gap-0.5 px-1">
              <button
                onClick={onOpenCodex}
                className="w-6 h-6 flex items-center justify-center hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                title="Codex (C)"
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onToggleSfx}
                className="w-6 h-6 flex items-center justify-center hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                title="Sound"
              >
                {sfxMuted ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                onClick={onPause}
                className="w-6 h-6 flex items-center justify-center hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                title="Pause (ESC)"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* SYNERGY TAGS */}
          <div className="flex flex-wrap justify-end gap-1">
            {(Object.keys(classCounts) as WeaponClass[]).map((cls) => {
              const count = classCounts[cls];
              if (count === 0) return null;
              const active = count >= 2;
              return (
                <div
                  key={cls}
                  className={`b-label-sm px-1.5 py-0.5 border-2 border-ink flex items-center gap-1 ${
                    active ? 'bg-ink text-paper' : 'bg-paper text-muted'
                  }`}
                  title={WEAPON_SYNERGIES[cls].description}
                >
                  <span>{cls.slice(0, 4)}</span>
                  <span className="b-num">{count}/6</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
