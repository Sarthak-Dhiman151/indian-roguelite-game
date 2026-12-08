import React from 'react';
import { Volume2, VolumeX, Pause, BookOpen, Zap, Shield, Heart, Star } from 'lucide-react';
import { EquippedWeapon, PlayerStats, WAVE_CONFIGS, WEAPONS, WEAPON_SYNERGIES, WeaponClass } from '../data/gameData';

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

  // Bar colours tuned for a dark surface: bone-white while healthy,
  // accent when wounded, muted grey when critical.
  const hpColor = hpPct > 45 ? '#ece7d9' : hpPct > 22 ? '#ff8c1a' : '#ff4d22';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-2 sm:p-3">
      <div className="flex items-start justify-between gap-2">
        {/* ================= LEFT: VITALS ================= */}
        <div className="pointer-events-auto w-[212px] sm:w-[268px] b-panel">
          {/* HP */}
          <div className="px-2 pt-2 pb-1.5 border-b-2 border-ink">
            <div className="flex items-center justify-between mb-1">
              <span className="b-label-sm text-ink-soft flex items-center gap-1">
                <Heart className="w-3 h-3" />
                HEALTH
              </span>
              <span className="b-num text-[13px] font-extrabold text-ink leading-none">
                {Math.ceil(hp)}
                <span className="text-muted text-[10px]"> / {Math.ceil(maxHp)}</span>
              </span>
            </div>
            <div className="b-bar h-3.5">
              <div
                className="b-bar-fill"
                style={{ width: `${hpPct}%`, background: hpColor }}
              />
            </div>
            {stats.hpRegen > 0 && (
              <div className="b-label-sm text-muted mt-0.5">
                REGEN +{stats.hpRegen.toFixed(1)}/SEC
              </div>
            )}
          </div>

          {/* XP */}
          <div className="px-2 pt-1.5 pb-1.5 border-b-2 border-ink">
            <div className="flex items-center justify-between mb-1">
              <span className="b-label-sm text-ink-soft flex items-center gap-1">
                <Star className="w-3 h-3" />
                LEVEL {level}
              </span>
              <span className="b-num text-[10px] text-muted leading-none">
                {Math.floor(xp)}<span className="opacity-60">/{xpToNext}</span>
              </span>
            </div>
            <div className="b-bar h-1.5">
              <div className="b-bar-fill" style={{ width: `${xpPct}%`, background: '#8ab4f8' }} />
            </div>
          </div>

          {/* SKILLS — big, labelled, with keybinds */}
          <div className="p-1.5 flex flex-col gap-1">
            <button
              onClick={onTriggerDash}
              disabled={dashCooldownRatio > 0}
              className={`b-btn w-full !justify-between !py-1.5 !text-[9px] ${
                dashCooldownRatio > 0
                  ? '!bg-paper !text-muted !border-muted !cursor-not-allowed'
                  : ''
              }`}
              title="Vayu-Gati Dash"
            >
              <span className="flex items-center gap-1.5">
                <Shield className="w-3 h-3" />
                DASH
              </span>
              <span className="b-num text-[8px] opacity-70">
                {dashCooldownRatio > 0 ? 'CHARGING' : 'SPACE'}
              </span>
            </button>

            <button
              onClick={onTriggerRamBaan}
              disabled={ramBaanCharge < 100}
              className={`b-btn w-full !justify-between !py-1.5 !text-[9px] ${
                ramBaanCharge >= 100
                  ? 'b-btn-primary animate-b-blink'
                  : '!bg-paper !text-muted !border-muted !cursor-not-allowed'
              }`}
              title="Divya Ram-Baan — screen-clearing attack"
            >
              <span className="flex items-center gap-1.5">
                <Zap className="w-3 h-3" />
                RAM-BAAN
              </span>
              <span className="b-num text-[8px]">
                {ramBaanCharge >= 100 ? 'READY' : `${Math.floor(ramBaanCharge)}%`}
              </span>
            </button>
          </div>

          {/* secondary stats */}
          <div className="flex items-center justify-between px-2 py-1 border-t-2 border-ink b-label-sm text-muted">
            <span>ARMOR {stats.armor}%</span>
            <span>DODGE {Math.min(60, stats.dodge)}%</span>
          </div>
        </div>

        {/* ================= CENTER: WAVE + TIMER ================= */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5 order-first sm:order-none w-full sm:w-auto sm:mx-auto">
          <div className="b-panel-hard px-4 py-2 text-center min-w-[190px] sm:min-w-[250px]">
            <div className="b-label-sm text-ink-soft">
              WAVE {String(wave).padStart(2, '0')} OF {WAVE_CONFIGS.length}
            </div>
            <div className="b-label text-ink mt-0.5 truncate max-w-[230px]">
              {waveTitle}
            </div>
            <div
              className={`b-num text-3xl sm:text-4xl font-extrabold leading-none mt-1.5 ${
                lowTime ? 'text-accent animate-b-blink' : 'text-ink'
              }`}
            >
              {timeStr}
            </div>
            <div className="b-label-sm text-muted mt-1">{waveSubtitle}</div>
          </div>

          {/* BOSS BAR */}
          {bossInfo && (
            <div className="b-panel !border-accent w-full max-w-[360px] px-2 py-1.5">
              <div className="flex items-baseline justify-between mb-1">
                <span className="b-label-sm text-accent truncate max-w-[220px]">
                  {bossInfo.name}
                </span>
                <span className="b-num text-[10px] text-ink">
                  {Math.max(0, Math.ceil(bossInfo.hp))}
                  <span className="text-muted">/{bossInfo.maxHp}</span>
                </span>
              </div>
              <div className="b-bar h-2.5">
                <div
                  className="b-bar-fill"
                  style={{
                    width: `${Math.max(0, Math.min(100, (bossInfo.hp / bossInfo.maxHp) * 100))}%`,
                    background: '#ff4d22',
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ================= RIGHT: SCORE + TOOLS ================= */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex items-stretch b-panel">
            <div className="px-2.5 py-1.5 border-r-2 border-ink">
              <div className="b-label-sm text-muted leading-none mb-1">GOLD</div>
              <div className="b-num text-base font-extrabold leading-none text-ink">{gold}</div>
            </div>
            <div className="px-2.5 py-1.5 border-r-2 border-ink">
              <div className="b-label-sm text-muted leading-none mb-1">KILLS</div>
              <div className="b-num text-base font-extrabold leading-none text-ink">{kills}</div>
            </div>
            <div className="flex items-center gap-0.5 px-1">
              <button
                onClick={onOpenCodex}
                className="w-7 h-7 flex items-center justify-center hover:bg-ink hover:text-void transition-colors cursor-pointer"
                title="Codex (C)"
                aria-label="Open codex"
              >
                <BookOpen className="w-4 h-4" />
              </button>
              <button
                onClick={onToggleSfx}
                className="w-7 h-7 flex items-center justify-center hover:bg-ink hover:text-void transition-colors cursor-pointer"
                title="Toggle sound"
                aria-label="Toggle sound"
              >
                {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={onPause}
                className="w-7 h-7 flex items-center justify-center hover:bg-ink hover:text-void transition-colors cursor-pointer"
                title="Pause (ESC)"
                aria-label="Pause game"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* SYNERGIES */}
          <div className="flex flex-wrap justify-end gap-1">
            {(Object.keys(classCounts) as WeaponClass[]).map((cls) => {
              const count = classCounts[cls];
              if (count === 0) return null;
              const active = count >= 2;
              return (
                <div
                  key={cls}
                  className={`b-label-sm px-1.5 py-0.5 border-2 flex items-center gap-1 ${
                    active
                      ? 'bg-accent text-void border-accent font-extrabold'
                      : 'bg-paper text-muted border-muted'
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
