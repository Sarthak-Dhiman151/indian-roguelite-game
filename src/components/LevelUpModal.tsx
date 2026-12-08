import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BoonOption } from '../data/boonData';
import { TIER_COLORS } from '../data/gameData';

interface LevelUpModalProps {
  level: number;
  options: BoonOption[];
  onSelectBoon: (boon: BoonOption) => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ level, options, onSelectBoon }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-void/90 backdrop-blur-[2px] p-3 sm:p-4">
      <div className="max-w-4xl w-full b-panel-hard">
        {/* HEADER */}
        <div className="flex items-stretch border-b-2 border-ink">
          <div className="b-invert px-3 py-2 flex items-center gap-1.5 shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="b-label">LEVEL UP</span>
          </div>
          <div className="flex-1 px-3 py-2 flex items-center min-w-0">
            <span className="b-label-sm text-muted truncate">
              CHOOSE ONE UPGRADE
            </span>
          </div>
          <div className="px-3 py-2 border-l-2 border-ink flex flex-col justify-center items-end shrink-0">
            <span className="b-label-sm text-muted leading-none">LEVEL</span>
            <span className="b-num text-lg font-extrabold leading-none text-ink">
              {String(level).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="p-3 sm:p-4">
          <p className="text-xs text-ink-soft mb-3 leading-relaxed">
            Pick one blessing. Each one permanently strengthens your run.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {options.map((boon, idx) => {
              const style = TIER_COLORS[boon.rarity];
              return (
                <button
                  key={boon.id + idx}
                  onClick={() => onSelectBoon(boon)}
                  className="group relative flex flex-col justify-between text-left b-panel hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_#000] transition-transform duration-75 cursor-pointer"
                >
                  {/* rarity stripe */}
                  <div
                    className="h-1.5 w-full border-b-2 border-ink"
                    style={{ background: style.border }}
                  />

                  <div className="p-2.5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="b-label-sm text-accent">{boon.deity}</span>
                      <span className="b-num text-[10px] text-muted leading-none">
                        {idx + 1}
                      </span>
                    </div>

                    <h3 className="b-display text-base leading-tight mb-1 text-ink">
                      {boon.title}
                    </h3>
                    <div className="b-label-sm text-muted mb-2">
                      {boon.sanskritName}
                    </div>

                    <p className="text-[11px] leading-relaxed text-ink-soft flex-1">
                      {boon.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between px-2.5 py-1.5 border-t-2 border-ink group-hover:bg-accent transition-colors">
                    <span className="b-label-sm text-ink group-hover:text-void">
                      TAKE THIS
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-ink group-hover:text-void" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
