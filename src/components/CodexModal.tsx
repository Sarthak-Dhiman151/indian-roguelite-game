import React, { useState } from 'react';
import { X, Swords, Skull, Sparkles } from 'lucide-react';
import { ENEMIES, RELIC_ITEMS, WEAPONS, WeaponId } from '../data/gameData';
import { PixelWeaponIcon } from './PixelWeaponIcon';

interface CodexModalProps {
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'weapons' | 'demons' | 'relics'>('weapons');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6">
      <div className="max-w-5xl w-full bg-[#120C24] temple-card gold-frame p-4 sm:p-6 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-500/30">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
              VALMIKI DHANURVEDA COMPENDIUM
            </div>
            <h2 className="font-pixel text-base sm:text-xl text-yellow-300 mt-0.5">
              SACRED CODEX OF ASTRAS & RAKSHASAS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded bg-amber-950/80 hover:bg-amber-800 border border-amber-500/40 text-amber-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 my-3">
          <button
            onClick={() => setTab('weapons')}
            className={`px-4 py-2 rounded font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border ${
              tab === 'weapons'
                ? 'bg-amber-500/25 border-amber-400 text-yellow-300'
                : 'bg-black/40 border-slate-800 text-slate-400 hover:text-amber-200'
            }`}
          >
            <Swords className="w-4 h-4" />
            <span>9 Divya Weapons & Astras</span>
          </button>
          <button
            onClick={() => setTab('demons')}
            className={`px-4 py-2 rounded font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border ${
              tab === 'demons'
                ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                : 'bg-black/40 border-slate-800 text-slate-400 hover:text-rose-200'
            }`}
          >
            <Skull className="w-4 h-4" />
            <span>Rakshasa Bestiary ({ENEMIES.length})</span>
          </button>
          <button
            onClick={() => setTab('relics')}
            className={`px-4 py-2 rounded font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border ${
              tab === 'relics'
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : 'bg-black/40 border-slate-800 text-slate-400 hover:text-emerald-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Sacred Relics ({RELIC_ITEMS.length})</span>
          </button>
        </div>

        {/* Content Grid */}
        <div className="overflow-y-auto pr-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {tab === 'weapons' &&
            (Object.keys(WEAPONS) as WeaponId[]).map((id) => {
              const w = WEAPONS[id];
              return (
                <div
                  key={w.id}
                  className="p-3.5 rounded bg-[#18102C] border border-amber-500/35 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 rounded bg-black/50 border border-amber-500/40 flex items-center justify-center">
                        <PixelWeaponIcon weaponId={w.id} size={36} />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-yellow-300">{w.name}</h4>
                        <div className="text-xs text-amber-400">{w.sanskritName}</div>
                        <div className="text-[10px] text-amber-200/70">Deity: {w.deity}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {w.classes.map((c) => (
                        <span
                          key={c}
                          className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-950 border border-amber-500/40 text-amber-200"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-amber-100/85 leading-relaxed mb-2">{w.description}</p>
                    <p className="text-[11px] text-emerald-300 font-semibold">{w.specialEffect}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-amber-500/20 grid grid-cols-3 gap-1 text-[10px] font-mono-num text-amber-200">
                    <span>Base DMG: {w.baseDamage}</span>
                    <span>CD: {(w.cooldownMs / 1000).toFixed(2)}s</span>
                    <span>Pierce: {w.pierce}</span>
                  </div>
                </div>
              );
            })}

          {tab === 'demons' &&
            ENEMIES.map((e) => (
              <div
                key={e.id}
                className="p-3.5 rounded bg-[#18102C] border border-rose-500/35 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm text-rose-300">{e.name}</h4>
                    <span className="text-[10px] font-mono-num uppercase px-2 py-0.5 rounded bg-rose-950 border border-rose-500/40 text-rose-200">
                      Wave {e.minWave}+ ({e.role})
                    </span>
                  </div>
                  <div className="text-xs text-amber-400 mb-2">{e.sanskritName}</div>
                  <p className="text-xs text-amber-100/85 leading-relaxed">{e.description}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-rose-500/20 grid grid-cols-3 gap-1 text-[10px] font-mono-num text-rose-200">
                  <span>Base HP: {e.hp}</span>
                  <span>DMG: {e.damage}</span>
                  <span>XP: {e.xpValue}</span>
                </div>
              </div>
            ))}

          {tab === 'relics' &&
            RELIC_ITEMS.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded bg-[#18102C] border border-emerald-500/35 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm text-emerald-300">{r.name}</h4>
                    <span className="text-[10px] font-mono-num text-yellow-300">₹{r.cost}</span>
                  </div>
                  <div className="text-xs text-amber-400 mb-2">{r.sanskritName}</div>
                  <p className="text-xs font-semibold text-emerald-200 mb-1.5">{r.description}</p>
                  <p className="text-[11px] italic text-amber-200/70">“{r.lore}”</p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
