import React from 'react';
import { RotateCcw, ArrowRight, Home } from 'lucide-react';
import { EquippedWeapon, TIER_COLORS, WEAPONS } from '../data/gameData';
import { PixelWeaponIcon } from './PixelWeaponIcon';

interface EndScreenModalProps {
  mode: 'paused' | 'victory' | 'defeat';
  wave: number;
  level: number;
  kills: number;
  gold: number;
  weapons: EquippedWeapon[];
  onResume?: () => void;
  onContinueEndless?: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const EndScreenModal: React.FC<EndScreenModalProps> = ({
  mode,
  wave,
  level,
  kills,
  gold,
  weapons,
  onResume,
  onContinueEndless,
  onRestart,
  onReturnTitle,
}) => {
  const heading =
    mode === 'victory'
      ? 'RAVANA VANQUISHED'
      : mode === 'defeat'
      ? 'PRANA DEPLETED'
      : 'PAUSED';

  const tag =
    mode === 'victory' ? 'VICTORY' : mode === 'defeat' ? 'DEFEAT' : 'PAUSE';

  const blurb =
    mode === 'victory'
      ? 'Lanka has fallen. Dharma is restored across the three worlds.'
      : mode === 'defeat'
      ? `The horde broke through on wave ${wave}. The flame of Dharma awaits your next invocation.`
      : 'The battlefield is suspended. Resume when ready.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-paper/92 backdrop-blur-[2px] p-3">
      <div className="max-w-xl w-full b-panel-hard">
        {/* HEADER */}
        <div className="flex items-stretch border-b-2 border-ink">
          <div
            className={`px-3 py-2 flex items-center ${
              mode === 'defeat' ? 'bg-accent text-paper' : 'b-invert'
            }`}
          >
            <span className="b-label">{tag}</span>
          </div>
          <div className="flex-1 px-3 py-2 flex items-center justify-end">
            <span className="b-label-sm text-muted">RUN SUMMARY</span>
          </div>
        </div>

        <div className="p-3 sm:p-4">
          <h2 className="b-display text-2xl sm:text-3xl leading-none mb-1">
            {heading}
          </h2>
          <p className="text-xs text-ink-soft leading-snug mb-3">{blurb}</p>

          {/* STATS GRID */}
          <div className="grid grid-cols-4 border-2 border-ink mb-3">
            {[
              ['WAVE', String(wave).padStart(2, '0')],
              ['LEVEL', String(level).padStart(2, '0')],
              ['SLAIN', String(kills)],
              ['GOLD', String(gold)],
            ].map(([k, v], i) => (
              <div key={k} className={`px-2 py-1.5 ${i > 0 ? 'border-l-2 border-ink' : ''}`}>
                <div className="b-label-sm text-muted leading-none mb-1">{k}</div>
                <div className="b-num text-base font-extrabold leading-none">{v}</div>
              </div>
            ))}
          </div>

          {/* ARSENAL */}
          <div className="mb-4">
            <div className="b-label-sm text-muted mb-1.5">ARSENAL</div>
            <div className="flex flex-wrap gap-1">
              {weapons.map((w) => {
                const style = TIER_COLORS[w.tier];
                return (
                  <span
                    key={w.uid}
                    className="flex items-center gap-1 px-1.5 py-0.5 border-2 border-ink"
                    style={{ background: style.bg }}
                  >
                    <PixelWeaponIcon weaponId={w.id} size={16} />
                    <span className="b-label-sm text-ink">
                      {WEAPONS[w.id].name.split(' ')[0]}
                    </span>
                    <span className="b-num text-[9px] font-bold text-ink">
                      T{w.tier}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col sm:flex-row gap-2">
            {mode === 'paused' && onResume && (
              <button onClick={onResume} className="b-btn b-btn-primary flex-1">
                RESUME <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {mode === 'victory' && onContinueEndless && (
              <button onClick={onContinueEndless} className="b-btn b-btn-primary flex-1">
                ENDLESS MODE <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button onClick={onRestart} className={`b-btn flex-1 ${mode === 'paused' ? 'b-btn-primary' : ''}`}>
              <RotateCcw className="w-3.5 h-3.5" /> NEW RUN
            </button>

            <button onClick={onReturnTitle} className="b-btn b-btn-ink sm:flex-none">
              <Home className="w-3.5 h-3.5" /> TITLE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
