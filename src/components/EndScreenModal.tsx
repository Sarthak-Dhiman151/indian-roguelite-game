import React from 'react';
import { RotateCcw, Trophy, Skull, Play, Home } from 'lucide-react';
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
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="max-w-lg w-full bg-[#120C24] temple-card gold-frame p-6 flex flex-col items-center text-center">
        {mode === 'victory' && (
          <>
            <div className="w-14 h-14 rounded-full bg-amber-500/20 border-2 border-yellow-400 flex items-center justify-center text-yellow-300 mb-3 shadow-[0_0_25px_#f59e0b]">
              <Trophy className="w-8 h-8" />
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
              DHARMA VIJAYA • LANKA CONQUERED!
            </div>
            <h2 className="font-pixel text-xl sm:text-2xl text-yellow-300 mt-1">
              DASHANANA RAVANA VANQUISHED!
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/85 mt-2">
              With the grace of the Kodanda bow and the celestial Astras, Shri Ram has triumphed over the legions of Lanka and restored Dharma across the three worlds!
            </p>
          </>
        )}

        {mode === 'defeat' && (
          <>
            <div className="w-14 h-14 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center text-rose-400 mb-3">
              <Skull className="w-8 h-8" />
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-rose-400">
              RANN-BHOOMI FALLEN
            </div>
            <h2 className="font-pixel text-xl sm:text-2xl text-rose-300 mt-1">
              PRANA DEPLETED ON WAVE {wave}
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/80 mt-2">
              The Rakshasa hordes overwhelmed the arena, yet the eternal flame of Dharma awaits your next invocation.
            </p>
          </>
        )}

        {mode === 'paused' && (
          <>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
              MEDITATION PAUSE
            </div>
            <h2 className="font-pixel text-xl sm:text-2xl text-yellow-300 mt-1">
              BATTLEFIELD SUSPENDED
            </h2>
          </>
        )}

        {/* Run Statistics Box */}
        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 my-5 bg-black/45 p-3 rounded border border-amber-500/25 font-mono-num">
          <div>
            <div className="text-[10px] text-amber-400 uppercase">Wave</div>
            <div className="text-base font-bold text-yellow-300">{wave}</div>
          </div>
          <div>
            <div className="text-[10px] text-sky-400 uppercase">Punya Lvl</div>
            <div className="text-base font-bold text-sky-300">{level}</div>
          </div>
          <div>
            <div className="text-[10px] text-rose-400 uppercase">Slain</div>
            <div className="text-base font-bold text-rose-300">{kills}</div>
          </div>
          <div>
            <div className="text-[10px] text-amber-400 uppercase">Suvarna</div>
            <div className="text-base font-bold text-yellow-300">₹{gold}</div>
          </div>
        </div>

        {/* Equipped Arsenal Snapshot */}
        <div className="w-full mb-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-2">
            Equipped Orbital Arsenal:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {weapons.map((w) => {
              const style = TIER_COLORS[w.tier];
              return (
                <div
                  key={w.uid}
                  className="px-2.5 py-1.5 rounded flex items-center gap-1.5 text-xs"
                  style={{ backgroundColor: style.bg, border: `1px solid ${style.border}`, color: style.text }}
                >
                  <PixelWeaponIcon weaponId={w.id} size={22} />
                  <span className="font-bold">{WEAPONS[w.id].name}</span>
                  <span className="font-mono-num text-[10px]">T{w.tier}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col sm:flex-row gap-2.5">
          {mode === 'paused' && onResume && (
            <button
              onClick={onResume}
              className="flex-1 py-3 px-4 rounded bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Resume Battle</span>
            </button>
          )}

          {mode === 'victory' && onContinueEndless && (
            <button
              onClick={onContinueEndless}
              className="flex-1 py-3 px-4 rounded bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_#10b981]"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Enter Endless Yajna Mode</span>
            </button>
          )}

          <button
            onClick={onRestart}
            className="flex-1 py-3 px-4 rounded bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Run</span>
          </button>

          <button
            onClick={onReturnTitle}
            className="py-3 px-4 rounded bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-200 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Title</span>
          </button>
        </div>
      </div>
    </div>
  );
};
