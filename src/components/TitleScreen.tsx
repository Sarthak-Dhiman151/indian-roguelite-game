import React from 'react';
import { BookOpen, ArrowRight, Play } from 'lucide-react';
import { AVATARS, AvatarDefinition, WAVE_CONFIGS, WEAPONS } from '../data/gameData';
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
          {/* META STRIP */}
          <div className="flex items-stretch border-2 border-ink bg-paper mb-3">
            <div className="b-label px-3 py-2 b-invert flex items-center">RANN-BHOOMI</div>
            <div className="b-label px-3 py-2 flex-1 flex items-center border-l-2 border-ink text-muted">
              SURVIVE {WAVE_CONFIGS.length} WAVES
            </div>
            <button
              onClick={onOpenCodex}
              className="b-label px-3 py-2 border-l-2 border-ink flex items-center gap-1.5 hover:bg-ink hover:text-void transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              CODEX
            </button>
          </div>

          {/* HERO */}
          <div className="b-panel-hard p-4 sm:p-6 mb-3">
            <div className="flex flex-col lg:flex-row lg:items-end gap-4">
              <div className="flex-1">
                <div className="b-label text-accent mb-2">A RAMAYANA ARENA ROGUELITE</div>
                <h1 className="b-display text-[13vw] sm:text-6xl lg:text-7xl xl:text-8xl text-ink">
                  KODANDA
                  <br />
                  RAMA
                </h1>
              </div>
              <div className="lg:w-72 shrink-0 border-t-2 lg:border-t-0 lg:border-l-2 border-ink pt-3 lg:pt-0 lg:pl-4">
                <div className="b-label text-ink mb-1.5">WHAT YOU DO</div>
                <p className="text-[13px] leading-relaxed text-ink-soft">
                  Your weapons fire on their own. Focus on moving, dodging and
                  positioning. Survive each wave, spend gold on upgrades between
                  waves, and defeat Ravana on the final wave.
                </p>
              </div>
            </div>
          </div>

          {/* STEP 1 */}
          <div className="flex items-baseline justify-between mb-2">
            <div className="b-label flex items-center gap-2 text-ink">
              <span className="bg-ink text-void px-1.5 py-0.5">1</span>
              PICK YOUR HERO
            </div>
            <div className="b-label-sm text-muted hidden sm:block">
              {AVATARS.length} HEROES
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 mb-4">
            {AVATARS.map((av) => {
              const isSelected = av.id === selectedAvatarId;
              return (
                <button
                  key={av.id}
                  onClick={() => onSelectAvatar(av.id)}
                  className={`text-left p-3 flex flex-col justify-between transition-transform duration-75 cursor-pointer min-h-[200px] border-2 ${
                    isSelected
                      ? 'bg-accent border-accent shadow-[5px_5px_0_0_#000] -translate-y-0.5'
                      : 'b-panel hover:border-ink hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_#000]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <span
                        className={`b-label-sm ${
                          isSelected ? 'text-void/70' : 'text-muted'
                        }`}
                      >
                        {av.sanskritTitle}
                      </span>
                      {isSelected && (
                        <span className="b-label-sm bg-void text-ink px-1 py-0.5 shrink-0">
                          SELECTED
                        </span>
                      )}
                    </div>

                    <h3
                      className={`b-display text-base leading-none mb-1 ${
                        isSelected ? 'text-void' : 'text-ink'
                      }`}
                    >
                      {av.name}
                    </h3>
                    <div
                      className={`b-label-sm mb-2 ${
                        isSelected ? 'text-void/70' : 'text-accent'
                      }`}
                    >
                      {av.subtitle}
                    </div>
                    <p
                      className={`text-[11px] leading-snug mb-3 ${
                        isSelected ? 'text-void/80' : 'text-ink-soft'
                      }`}
                    >
                      {av.description}
                    </p>
                  </div>

                  <div
                    className={`pt-2 border-t-2 ${
                      isSelected ? 'border-void/30' : 'border-paper-ink'
                    }`}
                  >
                    <div
                      className={`b-label-sm mb-1.5 ${
                        isSelected ? 'text-void/70' : 'text-muted'
                      }`}
                    >
                      STARTS WITH
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {av.startingWeapons.map((sw, idx) => (
                        <span
                          key={idx}
                          className={`flex items-center gap-1 px-1.5 py-0.5 border ${
                            isSelected
                              ? 'border-void/40 bg-void/10'
                              : 'border-ink/30 bg-paper-dim'
                          }`}
                        >
                          <PixelWeaponIcon weaponId={sw.id} size={16} />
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

          {/* STEP 2 — CONTROLS + CTA */}
          <div className="flex items-baseline mb-2">
            <div className="b-label flex items-center gap-2 text-ink">
              <span className="bg-ink text-void px-1.5 py-0.5">2</span>
              LEARN THE 3 CONTROLS
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 mb-3">
            {[
              {
                key: 'MOVE',
                keys: 'WASD or ARROWS',
                note: 'On mobile, drag anywhere',
              },
              {
                key: 'DASH',
                keys: 'SPACE or SHIFT',
                note: 'Brief invulnerability',
              },
              {
                key: 'ULTIMATE',
                keys: 'Q or E',
                note: 'Only when charge is 100%',
              },
            ].map((c) => (
              <div key={c.key} className="b-panel p-2.5 flex items-center gap-3">
                <div className="b-num text-lg font-extrabold text-accent leading-none shrink-0 w-14">
                  {c.key === 'ULTIMATE' ? 'ULT' : c.key}
                </div>
                <div className="min-w-0">
                  <div className="b-num text-[11px] font-bold text-ink">{c.keys}</div>
                  <div className="b-label-sm text-muted">{c.note}</div>
                </div>
              </div>
            ))}
          </div>

          {/* BIG CTA */}
          <button
            onClick={() => onStartGame(currentAvatar)}
            className="b-btn b-btn-primary w-full !py-4 !text-[13px] !justify-between mb-3"
          >
            <span className="flex items-center gap-2">
              <Play className="w-4 h-4" />
              START RUN AS {currentAvatar.name.toUpperCase()}
            </span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-between pb-2 b-label-sm text-muted">
            <span>FAN TRIBUTE / NOT AFFILIATED</span>
            <span className="hidden sm:block">WEAPONS FIRE AUTOMATICALLY</span>
          </div>
        </div>
      </div>
    </div>
  );
};
