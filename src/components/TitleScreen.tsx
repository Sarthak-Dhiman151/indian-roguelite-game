import React from 'react';
import { BookOpen, ArrowRight } from 'lucide-react';
import { AVATARS, AvatarDefinition, WEAPONS } from '../data/gameData';
import { PixelWeaponIcon } from './PixelWeaponIcon';

interface TitleScreenProps {
  selectedAvatarId: string;
  onSelectAvatar: (id: string) => void;
  onStartGame: (avatar: AvatarDefinition) => void;
  onOpenCodex: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedAvatarId,
  onSelectAvatar,
  onStartGame,
  onOpenCodex,
}) => {
  const currentAvatar = AVATARS.find((a) => a.id === selectedAvatarId) || AVATARS[0];

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto b-grid-bg">
      <div className="min-h-full flex items-start justify-center p-3 sm:p-6">
        <div className="w-full max-w-6xl">
          {/* TOP META STRIP */}
          <div className="flex items-stretch border-2 border-ink bg-paper mb-3">
            <div className="b-label px-3 py-2 b-invert flex items-center">RANN-BHOOMI</div>
            <div className="b-label px-3 py-2 flex-1 flex items-center border-l-2 border-ink tracking-[0.2em]">
              ARENA SURVIVAL / ROGUELITE
            </div>
            <div className="b-label px-3 py-2 border-l-2 border-ink hidden sm:flex items-center">
              10 WAVES / 03 BOSSES
            </div>
            <button
              onClick={onOpenCodex}
              className="b-label px-3 py-2 border-l-2 border-ink flex items-center gap-1.5 hover:bg-ink hover:text-paper transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              CODEX
            </button>
          </div>

          {/* HERO SHEET */}
          <div className="b-panel-hard p-4 sm:p-6 mb-3">
            <div className="flex flex-col lg:flex-row lg:items-end gap-4">
              <div className="flex-1">
                <div className="b-label text-accent mb-2">कॊदण्ड राम</div>
                <h1 className="b-display text-[13vw] sm:text-6xl lg:text-7xl xl:text-8xl text-ink">
                  KODANDA
                  <br />
                  RAMA
                </h1>
              </div>
              <div className="lg:w-64 shrink-0 border-t-2 lg:border-t-0 lg:border-l-2 border-ink pt-3 lg:pt-0 lg:pl-4">
                <div className="b-label mb-1.5">BRIEF</div>
                <p className="text-xs sm:text-[13px] leading-snug text-ink-soft">
                  Wield six orbiting Astras. Hold the line against Lanka&apos;s
                  Rakshasa hordes. Forge weapons between waves and bring down
                  ten-headed Ravana.
                </p>
              </div>
            </div>
          </div>

          {/* ASPECT SELECTION */}
          <div className="flex items-baseline justify-between mb-2">
            <div className="b-label flex items-center gap-2">
              <span className="bg-ink text-paper px-1.5 py-0.5">01</span>
              SELECT ASPECT
            </div>
            <div className="b-label-sm text-muted hidden sm:block">
              {AVATARS.length} AVAILABLE
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 mb-3">
            {AVATARS.map((av, i) => {
              const isSelected = av.id === selectedAvatarId;
              return (
                <button
                  key={av.id}
                  onClick={() => onSelectAvatar(av.id)}
                  className={`text-left p-3 flex flex-col justify-between transition-transform duration-75 cursor-pointer min-h-[210px] ${
                    isSelected
                      ? 'b-panel-accent -translate-x-0.5 -translate-y-0.5 shadow-[5px_5px_0_0_#111110]'
                      : 'b-panel hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_#111110]'
                  }`}
                  style={{ borderColor: '#111110', borderWidth: 2 }}
                >
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <span
                        className={`b-label-sm ${
                          isSelected ? 'text-paper' : 'text-muted'
                        }`}
                      >
                        {av.sanskritTitle}
                      </span>
                      <span
                        className={`b-num text-[11px] leading-none ${
                          isSelected ? 'text-paper' : 'text-paper-ink'
                        }`}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="b-display text-lg leading-none mb-1">
                      {av.name}
                    </h3>
                    <div
                      className={`b-label-sm mb-2 ${
                        isSelected ? 'text-paper/80' : 'text-muted'
                      }`}
                    >
                      {av.subtitle}
                    </div>
                    <p
                      className={`text-[11px] leading-snug mb-3 ${
                        isSelected ? 'text-paper/90' : 'text-ink-soft'
                      }`}
                    >
                      {av.description}
                    </p>
                  </div>

                  <div
                    className={`pt-2 border-t-2 ${
                      isSelected ? 'border-paper/40' : 'border-ink'
                    }`}
                  >
                    <div
                      className={`b-label-sm mb-1.5 ${
                        isSelected ? 'text-paper/70' : 'text-muted'
                      }`}
                    >
                      LOADOUT
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {av.startingWeapons.map((sw, idx) => (
                        <span
                          key={idx}
                          className={`flex items-center gap-1 px-1.5 py-0.5 border-2 ${
                            isSelected
                              ? 'border-paper/50 bg-black/15'
                              : 'border-ink bg-paper-dim'
                          }`}
                        >
                          <PixelWeaponIcon weaponId={sw.id} size={18} />
                          <span className="b-label-sm">
                            {WEAPONS[sw.id].name.split(' ')[0]}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* CONTROLS + CTA */}
          <div className="flex flex-col lg:flex-row items-stretch gap-2.5">
            <div className="flex-1 grid grid-cols-3 border-2 border-ink bg-paper">
              {[
                { k: 'MOVE', v: 'WASD / ARROWS' },
                { k: 'DASH', v: 'SPACE / SHIFT' },
                { k: 'ASTRA', v: 'Q / E' },
              ].map((c, i) => (
                <div
                  key={c.k}
                  className={`p-2.5 ${i > 0 ? 'border-l-2 border-ink' : ''}`}
                >
                  <div className="b-label-sm text-muted mb-0.5">{c.k}</div>
                  <div className="b-num text-[11px] text-ink">{c.v}</div>
                </div>
              ))}
            </div>

            <button
              onClick={() => onStartGame(currentAvatar)}
              className="b-btn b-btn-primary !text-[11px] !px-6 !py-4 lg:w-72 justify-between"
            >
              <span>DRAW THE BOW</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* FOOTNOTE */}
          <div className="flex items-center justify-between mt-3 b-label-sm text-muted">
            <span>FAN TRIBUTE / NON-COMMERCIAL</span>
            <span className="hidden sm:block">
              SELECTED: {currentAvatar.name.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
