import React from 'react';
import { BookOpen, Play, Shield, Sparkles, Swords, Zap } from 'lucide-react';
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
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[radial-gradient(ellipse_at_top,#1e1238_0%,#090612_75%)] p-3 sm:p-6 overflow-y-auto">
      {/* Subtle Mandala Background Ring */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center opacity-10">
        <div className="w-[650px] h-[650px] rounded-full border-[6px] border-amber-500 border-dashed animate-[spin_60s_linear_infinite]" />
      </div>

      <div className="relative z-10 max-w-5xl w-full bg-[#120C24]/95 backdrop-blur-xl temple-card gold-frame p-5 sm:p-8 flex flex-col items-center">
        {/* Top Mythic Badge */}
        <div className="flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/50 text-amber-300 text-xs font-bold uppercase tracking-widest mb-2">
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span>16-BIT VEDIC PIXEL ACTION-ROGUELITE • BULLET HEAVEN</span>
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
        </div>

        {/* Game Title */}
        <h1 className="font-pixel text-2xl sm:text-4xl md:text-5xl text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-orange-600 text-center tracking-wider animate-saffron-glow">
          KODANDA RAMA
        </h1>
        <div className="font-pixel text-xs sm:text-base text-amber-300 mt-1 tracking-widest text-center">
          कोदण्ड राम : रणभूमि • ARENA OF LANKA
        </div>

        <p className="max-w-2xl text-center text-xs sm:text-sm text-amber-100/80 mt-2.5 mb-5 leading-relaxed">
          Wield up to 6 orbiting Divine Astras simultaneously. Slay waves of Lanka’s Rakshasa hordes, gather Punya Gems, forge & merge mythical weapons in the Yajna Sanctum, and vanquish Ten-Headed Dashanana Ravana!
        </p>

        {/* 4 PLAYABLE ASPECTS OF SHRI RAM */}
        <div className="w-full mb-5">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <Swords className="w-4 h-4" />
              Select Aspect & Starting Shastra Loadout:
            </span>
            <button
              onClick={onOpenCodex}
              className="flex items-center gap-1.5 px-3 py-1 rounded bg-amber-950/80 hover:bg-amber-800 border border-amber-400/50 text-xs font-bold text-yellow-300 cursor-pointer transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>View Full Astra & Demon Codex</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {AVATARS.map((av) => {
              const isSelected = av.id === selectedAvatarId;
              return (
                <div
                  key={av.id}
                  onClick={() => onSelectAvatar(av.id)}
                  className={`p-3.5 rounded temple-card-sm cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#22163F] border-2 border-yellow-400 shadow-[0_0_22px_rgba(245,158,11,0.45)] -translate-y-1'
                      : 'bg-[#170F2B] border border-amber-500/30 hover:border-amber-400/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-amber-400">{av.sanskritTitle}</span>
                      {isSelected && (
                        <span className="text-[9px] font-mono-num uppercase px-1.5 py-0.5 rounded bg-yellow-400 text-black font-black">
                          SELECTED
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-base text-yellow-200 leading-tight">{av.name}</h3>
                    <div className="text-[11px] text-orange-300 font-medium mb-2">{av.subtitle}</div>
                    <p className="text-xs text-amber-100/80 leading-snug mb-3">{av.description}</p>
                  </div>

                  {/* Starting Weapons Preview */}
                  <div className="pt-2.5 border-t border-amber-500/20">
                    <div className="text-[10px] uppercase tracking-wider text-amber-400/80 font-bold mb-1.5">
                      Starting Arsenal:
                    </div>
                    <div className="flex items-center gap-2">
                      {av.startingWeapons.map((sw, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-black/50 border border-amber-500/40 text-xs text-amber-200"
                        >
                          <PixelWeaponIcon weaponId={sw.id} size={22} />
                          <span className="text-[11px] font-semibold">{WEAPONS[sw.id].name.split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM ACTION BAR & CONTROLS SUMMARY */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-amber-500/30">
          <div className="grid grid-cols-3 gap-3 text-xs text-amber-200/85 w-full sm:w-auto">
            <div className="flex items-center gap-2 bg-black/40 px-3 py-2 rounded border border-amber-500/20">
              <Shield className="w-4 h-4 text-sky-400 shrink-0" />
              <div>
                <div className="font-bold text-amber-300">Move</div>
                <div className="text-[10px] font-mono-num">WASD / Arrows / Drag</div>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-black/40 px-3 py-2 rounded border border-amber-500/20">
              <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="font-bold text-amber-300">Vayu Dash</div>
                <div className="text-[10px] font-mono-num">SPACE / SHIFT (i-Frames)</div>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-black/40 px-3 py-2 rounded border border-amber-500/20">
              <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
              <div>
                <div className="font-bold text-amber-300">Divya Astra</div>
                <div className="text-[10px] font-mono-num">Press Q or E at 100%</div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onStartGame(currentAvatar)}
            className="w-full sm:w-auto px-8 py-4 rounded bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-pixel text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(245,158,11,0.7)] cursor-pointer transition transform hover:scale-105"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>DRAW THE KODANDA BOW</span>
          </button>
        </div>
      </div>
    </div>
  );
};
