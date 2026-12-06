import React from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { BoonOption } from '../data/boonData';
import { TIER_COLORS } from '../data/gameData';

interface LevelUpModalProps {
  level: number;
  options: BoonOption[];
  onSelectBoon: (boon: BoonOption) => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ level, options, onSelectBoon }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="max-w-4xl w-full bg-[#120C24] temple-card gold-frame p-5 sm:p-7 flex flex-col items-center">
        {/* Header */}
        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
          <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" />
          <span>SHANKHA NADA • DIVINE ASCENSION</span>
          <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" />
        </div>
        <h2 className="font-pixel text-lg sm:text-2xl text-yellow-300 text-center tracking-wide">
          PUNYA LEVEL {level} ATTAINED!
        </h2>
        <p className="text-xs sm:text-sm text-amber-200/80 mt-1 mb-5 text-center">
          Choose a Sacred Ashirvad Blessing from the Vedic Devas to empower Shri Ram:
        </p>

        {/* 3 Stone Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          {options.map((boon, idx) => {
            const style = TIER_COLORS[boon.rarity];
            return (
              <button
                key={boon.id + idx}
                onClick={() => onSelectBoon(boon)}
                className="group relative flex flex-col justify-between text-left p-4 rounded bg-[#191130] hover:bg-[#231842] transition-all duration-150 hover:-translate-y-1.5 cursor-pointer temple-card-sm"
                style={{
                  border: `2px solid ${style.border}`,
                  boxShadow: `0 6px 20px ${style.glow}`,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="text-[10px] font-mono-num uppercase px-2 py-0.5 rounded font-bold bg-black/50"
                      style={{ color: style.text }}
                    >
                      {boon.deity}
                    </span>
                    <span className="text-[10px] font-mono-num text-amber-300/70">
                      [{idx + 1}]
                    </span>
                  </div>

                  <h3 className="font-bold text-base sm:text-lg leading-tight" style={{ color: style.text }}>
                    {boon.title}
                  </h3>
                  <div className="text-xs text-amber-400 font-semibold mb-2">
                    {boon.sanskritName}
                  </div>
                  <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed bg-black/35 p-2.5 rounded border border-amber-500/20">
                    {boon.description}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-amber-500/20 flex items-center justify-between text-xs font-bold text-yellow-300 group-hover:text-white">
                  <span>RECEIVE ASHIRVAD</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
