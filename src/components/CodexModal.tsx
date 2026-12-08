import React, { useState } from 'react';
import { X } from 'lucide-react';
import { ENEMIES, RELIC_ITEMS, WEAPONS, WeaponId } from '../data/gameData';
import { PixelWeaponIcon } from './PixelWeaponIcon';

interface CodexModalProps {
  onClose: () => void;
}

type Tab = 'weapons' | 'demons' | 'relics';

export const CodexModal: React.FC<CodexModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<Tab>('weapons');

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'weapons', label: 'ASTRAS', count: Object.keys(WEAPONS).length },
    { id: 'demons', label: 'RAKSHASAS', count: ENEMIES.length },
    { id: 'relics', label: 'RELICS', count: RELIC_ITEMS.length },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-void/90 backdrop-blur-[2px] p-2 sm:p-4">
      <div className="max-w-5xl w-full b-panel-hard flex flex-col max-h-[92vh]">
        {/* HEADER */}
        <div className="flex items-stretch border-b-2 border-ink shrink-0">
          <div className="b-invert px-3 py-2 flex items-center">
            <span className="b-label">CODEX</span>
          </div>
          <div className="flex-1 px-3 py-2 flex flex-col justify-center min-w-0">
            <span className="b-label-sm text-muted leading-none mb-0.5">REFERENCE GUIDE</span>
            <span className="b-label truncate text-ink">WEAPONS, ENEMIES, RELICS</span>
          </div>
          <button
            onClick={onClose}
            className="w-10 border-l-2 border-ink flex items-center justify-center hover:bg-ink hover:text-paper transition-colors cursor-pointer shrink-0"
            aria-label="Close codex"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TABS */}
        <div className="flex items-stretch border-b-2 border-ink shrink-0">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 flex items-center justify-between px-2.5 py-1.5 border-r-2 border-ink last:border-r-0 transition-colors cursor-pointer ${
                  active ? 'b-invert' : 'hover:bg-paper-dim text-ink-soft'
                }`}
              >
                <span className="b-label-sm">{t.label}</span>
                <span className="b-num text-[10px] opacity-60">
                  {String(t.count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        {/* CONTENT */}
        <div className="overflow-y-auto p-2.5 sm:p-3">
          {tab === 'weapons' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {(Object.keys(WEAPONS) as WeaponId[]).map((id, i) => {
                const w = WEAPONS[id];
                return (
                  <div key={w.id} className="b-panel flex flex-col">
                    <div className="flex items-center gap-2 p-2 border-b-2 border-ink">
                      <div className="w-9 h-9 border-2 border-paper-ink bg-paper-dim flex items-center justify-center shrink-0">
                        <PixelWeaponIcon weaponId={w.id} size={24} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="b-label truncate text-ink">{w.name}</div>
                        <div className="b-label-sm text-muted truncate">
                          {w.sanskritName}
                        </div>
                      </div>
                      <span className="b-num text-[10px] text-paper-ink shrink-0">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="p-2 flex-1">
                      <div className="flex flex-wrap gap-1 mb-1.5">
                        {w.classes.map((c) => (
                          <span
                            key={c}
                            className="b-label-sm px-1 py-0.5 border border-ink"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] leading-snug text-ink-soft mb-1.5">
                        {w.description}
                      </p>
                      <p className="text-[11px] font-bold leading-snug">
                        {w.specialEffect}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 border-t-2 border-ink b-num text-[10px]">
                      {[
                        ['DMG', w.baseDamage],
                        ['CD', `${(w.cooldownMs / 1000).toFixed(2)}s`],
                        ['PRC', w.pierce],
                      ].map(([k, v], j) => (
                        <div
                          key={k as string}
                          className={`px-1.5 py-1 flex justify-between ${
                            j > 0 ? 'border-l border-paper-ink' : ''
                          }`}
                        >
                          <span className="text-muted">{k}</span>
                          <span className="font-bold">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'demons' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {ENEMIES.map((e, i) => (
                <div key={e.id} className="b-panel flex flex-col">
                  <div className="flex items-center justify-between gap-2 p-2 border-b-2 border-ink">
                    <div className="min-w-0">
                      <div className="b-label truncate text-ink">{e.name}</div>
                      <div className="b-label-sm text-muted truncate">
                        {e.sanskritName}
                      </div>
                    </div>
                    <span className="b-num text-[10px] text-paper-ink shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="p-2 flex-1">
                    <span className="b-label-sm px-1 py-0.5 border border-ink inline-block mb-1.5">
                      WAVE {e.minWave}+ / {e.role}
                    </span>
                    <p className="text-[11px] leading-snug text-ink-soft">
                      {e.description}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 border-t-2 border-ink b-num text-[10px]">
                    {[
                      ['HP', e.hp],
                      ['DMG', e.damage],
                      ['XP', e.xpValue],
                    ].map(([k, v], j) => (
                      <div
                        key={k as string}
                        className={`px-1.5 py-1 flex justify-between ${
                          j > 0 ? 'border-l border-paper-ink' : ''
                        }`}
                      >
                        <span className="text-muted">{k}</span>
                        <span className="font-bold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'relics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {RELIC_ITEMS.map((r, i) => (
                <div key={r.id} className="b-panel flex flex-col">
                  <div className="flex items-center justify-between gap-2 p-2 border-b-2 border-ink">
                    <div className="min-w-0">
                      <div className="b-label truncate text-ink">{r.name}</div>
                      <div className="b-label-sm text-muted truncate">
                        {r.sanskritName}
                      </div>
                    </div>
                    <span className="b-num text-[10px] font-bold shrink-0">
                      {r.cost}
                    </span>
                  </div>
                  <div className="p-2 flex-1">
                    <p className="text-[11px] font-bold leading-snug mb-1.5">
                      {r.description}
                    </p>
                    <p className="text-[10px] italic leading-snug text-muted">
                      &ldquo;{r.lore}&rdquo;
                    </p>
                  </div>
                  <div className="px-2 py-1 border-t-2 border-ink b-label-sm text-muted">
                    RELIC {String(i + 1).padStart(2, '0')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
