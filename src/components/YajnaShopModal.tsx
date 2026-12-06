import React from 'react';
import {
  RefreshCw,
  Lock,
  Unlock,
  Hammer,
  Trash2,
  Swords,
  Sparkles,
  Shield,
  Flame,
  ArrowRightCircle,
} from 'lucide-react';
import {
  EquippedWeapon,
  PlayerStats,
  RelicItem,
  TIER_COLORS,
  TIER_NAMES,
  WEAPONS,
  WEAPON_SYNERGIES,
  WeaponClass,
  WeaponId,
  getScaledWeaponStats,
} from '../data/gameData';
import { PixelWeaponIcon } from './PixelWeaponIcon';

export interface ShopCardItem {
  slotId: string;
  kind: 'weapon' | 'relic';
  weaponId?: WeaponId;
  weaponTier?: 1 | 2 | 3 | 4;
  relic?: RelicItem;
  cost: number;
  locked: boolean;
  purchased: boolean;
}

interface YajnaShopModalProps {
  completedWave: number;
  nextWaveTitle: string;
  gold: number;
  rerollCost: number;
  shopItems: ShopCardItem[];
  weapons: EquippedWeapon[];
  stats: PlayerStats;
  relicsOwned: string[];
  onBuyShopItem: (index: number) => void;
  onToggleLock: (index: number) => void;
  onReroll: () => void;
  onMergeEquipped: (uidA: string, uidB: string) => void;
  onSellEquipped: (uid: string) => void;
  onStartNextWave: () => void;
}

export const YajnaShopModal: React.FC<YajnaShopModalProps> = ({
  completedWave,
  nextWaveTitle,
  gold,
  rerollCost,
  shopItems,
  weapons,
  stats,
  onBuyShopItem,
  onToggleLock,
  onReroll,
  onMergeEquipped,
  onSellEquipped,
  onStartNextWave,
}) => {
  // Calculate class counts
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

  // Helper to check if a weapon in arsenal has a twin for merging
  const findMergePartner = (w: EquippedWeapon): EquippedWeapon | undefined => {
    if (w.tier >= 4) return undefined;
    return weapons.find((other) => other.uid !== w.uid && other.id === w.id && other.tier === w.tier);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090612]/92 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto">
      <div className="max-w-6xl w-full bg-[#120C24] temple-card gold-frame p-4 sm:p-6 flex flex-col gap-4 max-h-[95vh] overflow-y-auto">
        {/* TOP HEADER BAR */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-500/30">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>YAJNA SANCTUM & SHASTRA FORGE • WAVE {completedWave} CLEARED</span>
            </div>
            <h2 className="font-pixel text-base sm:text-xl text-yellow-300 mt-0.5">
              PREPARE FOR WAVE {completedWave + 1}: {nextWaveTitle.toUpperCase()}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Gold Counter */}
            <div className="flex items-center gap-2 bg-[#090612] border-2 border-yellow-400/80 px-3.5 py-1.5 rounded">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-yellow-300 to-amber-600 flex items-center justify-center text-xs font-black text-amber-950">
                ₹
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold leading-none">
                  Suvarna Mudra
                </div>
                <div className="font-mono-num text-lg font-extrabold text-yellow-300 leading-tight">
                  {gold}
                </div>
              </div>
            </div>

            {/* Reroll Button */}
            <button
              onClick={onReroll}
              disabled={gold < rerollCost}
              className={`flex items-center gap-2 px-3.5 py-2 rounded font-bold text-xs uppercase tracking-wider border-2 transition cursor-pointer ${
                gold >= rerollCost
                  ? 'bg-amber-900/70 hover:bg-amber-800 border-amber-400 text-yellow-200'
                  : 'bg-slate-900/70 border-slate-700 text-slate-500 cursor-not-allowed'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reroll (₹{rerollCost})</span>
            </button>
          </div>
        </div>

        {/* MAIN 2-COLUMN BODY: LEFT (SHOP CARDS + EQUIPPED ARSENAL), RIGHT (12-STAT SHEET & SYNERGIES) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT 8 COLUMNS: SHOP OFFERINGS + 6-SLOT ARSENAL */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {/* 4 SHOP CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {shopItems.map((item, idx) => {
                if (item.purchased) {
                  return (
                    <div
                      key={item.slotId}
                      className="min-h-[215px] rounded bg-[#090612]/60 border border-dashed border-amber-800/40 flex flex-col items-center justify-center text-amber-600/60 text-xs font-bold uppercase tracking-widest"
                    >
                      OFFERING ACQUIRED
                    </div>
                  );
                }

                const tier = item.kind === 'weapon' ? item.weaponTier! : item.relic!.tier;
                const style = TIER_COLORS[tier];

                // Check if weapon can auto-merge with an equipped weapon
                const canAutoMerge =
                  item.kind === 'weapon' &&
                  item.weaponTier! < 4 &&
                  weapons.some((w) => w.id === item.weaponId && w.tier === item.weaponTier);

                const canAfford = gold >= item.cost && (item.kind === 'relic' || weapons.length < 6 || canAutoMerge);

                return (
                  <div
                    key={item.slotId}
                    className="flex flex-col justify-between p-3 rounded bg-[#18102C] temple-card-sm relative transition-all"
                    style={{
                      border: `2px solid ${style.border}`,
                      boxShadow: `0 4px 16px ${style.glow}`,
                    }}
                  >
                    <div>
                      {/* Top Tag + Lock Icon */}
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span
                          className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded font-bold bg-black/50"
                          style={{ color: style.text }}
                        >
                          {item.kind === 'weapon' ? TIER_NAMES[tier] : 'SACRED RELIC'}
                        </span>

                        <button
                          onClick={() => onToggleLock(idx)}
                          className={`p-1 rounded border text-[10px] flex items-center gap-1 cursor-pointer ${
                            item.locked
                              ? 'bg-amber-500/30 border-amber-400 text-yellow-300'
                              : 'bg-black/40 border-slate-700 text-slate-400 hover:text-amber-200'
                          }`}
                          title="Lock this offering for next reroll/wave"
                        >
                          {item.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        </button>
                      </div>

                      {/* Weapon or Relic Content */}
                      {item.kind === 'weapon' && item.weaponId && (() => {
                        const def = WEAPONS[item.weaponId];
                        const scaled = getScaledWeaponStats(item.weaponId, item.weaponTier!, stats);
                        return (
                          <>
                            <div className="flex items-center gap-2.5 mb-2">
                              <div
                                className="w-11 h-11 rounded flex items-center justify-center shrink-0"
                                style={{ backgroundColor: style.bg, border: `1px solid ${style.border}` }}
                              >
                                <PixelWeaponIcon weaponId={def.id} size={32} />
                              </div>
                              <div>
                                <h4 className="font-bold text-sm leading-tight" style={{ color: style.text }}>
                                  {def.name}
                                </h4>
                                <div className="text-[11px] text-amber-400/90">{def.sanskritName}</div>
                              </div>
                            </div>

                            {/* Synergy Tags */}
                            <div className="flex flex-wrap gap-1 mb-2">
                              {def.classes.map((c) => (
                                <span
                                  key={c}
                                  className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-amber-950/80 border border-amber-500/40 text-amber-200"
                                >
                                  {c}
                                </span>
                              ))}
                            </div>

                            <p className="text-[11px] text-amber-100/80 leading-snug mb-2">
                              {def.specialEffect}
                            </p>

                            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono-num bg-black/40 p-1.5 rounded border border-amber-500/15">
                              <span>DMG: <b className="text-yellow-300">{scaled.damage}</b></span>
                              <span>CD: <b className="text-sky-300">{(scaled.cooldownMs / 1000).toFixed(2)}s</b></span>
                            </div>
                          </>
                        );
                      })()}

                      {item.kind === 'relic' && item.relic && (
                        <>
                          <div className="flex items-center gap-2.5 mb-2">
                            <div
                              className="w-11 h-11 rounded flex items-center justify-center shrink-0 text-yellow-300"
                              style={{ backgroundColor: style.bg, border: `1px solid ${style.border}` }}
                            >
                              <Sparkles className="w-6 h-6" />
                            </div>
                            <div>
                              <h4 className="font-bold text-sm leading-tight" style={{ color: style.text }}>
                                {item.relic.name}
                              </h4>
                              <div className="text-[11px] text-amber-400/90">{item.relic.sanskritName}</div>
                            </div>
                          </div>
                          <p className="text-xs text-emerald-300 font-semibold leading-snug mb-1.5 bg-black/40 p-2 rounded border border-emerald-500/30">
                            {item.relic.description}
                          </p>
                          <p className="text-[10px] italic text-amber-200/70 leading-snug">
                            “{item.relic.lore}”
                          </p>
                        </>
                      )}
                    </div>

                    {/* Purchase / Combine Button */}
                    <button
                      onClick={() => onBuyShopItem(idx)}
                      disabled={!canAfford}
                      className={`mt-3 w-full py-2 px-2 rounded font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        canAfford
                          ? canAutoMerge
                            ? 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                            : 'bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white'
                          : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {canAutoMerge ? (
                        <>
                          <Hammer className="w-3.5 h-3.5" />
                          <span>BUY & MERGE (₹{item.cost})</span>
                        </>
                      ) : (
                        <span>ACQUIRE • ₹{item.cost}</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* 6-SLOT EQUIPPED ORBITAL ARSENAL WITH MERGE & RECYCLE */}
            <div className="bg-[#18102C] p-3.5 rounded temple-card-sm border border-amber-500/35">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <Swords className="w-4 h-4 text-amber-400" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-200">
                    Equipped Orbital Shastras ({weapons.length} / 6 Slots)
                  </h3>
                </div>
                <span className="text-[11px] text-amber-300/75">
                  Tip: Identical weapons of the same Tier can be Forged into a higher Tier!
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {Array.from({ length: 6 }, (_, idx) => {
                  const eq = weapons[idx];
                  if (!eq) {
                    return (
                      <div
                        key={idx}
                        className="h-36 rounded bg-[#090612]/60 border border-dashed border-amber-700/35 flex flex-col items-center justify-center text-amber-700/60 text-xs font-mono-num"
                      >
                        <span>EMPTY SLOT</span>
                        <span>0{idx + 1}</span>
                      </div>
                    );
                  }

                  const def = WEAPONS[eq.id];
                  const style = TIER_COLORS[eq.tier];
                  const partner = findMergePartner(eq);
                  const sellValue = Math.max(8, Math.round(def.baseCost * eq.tier * 0.55));

                  return (
                    <div
                      key={eq.uid}
                      className="h-36 rounded p-2 flex flex-col justify-between relative"
                      style={{
                        backgroundColor: style.bg,
                        border: `2px solid ${style.border}`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[10px] font-mono-num font-bold px-1.5 py-0.2 rounded bg-black/60"
                          style={{ color: style.text }}
                        >
                          Tier {['I', 'II', 'III', 'IV'][eq.tier - 1]}
                        </span>
                        <button
                          onClick={() => onSellEquipped(eq.uid)}
                          disabled={weapons.length <= 1}
                          className={`p-1 rounded text-[10px] flex items-center gap-0.5 ${
                            weapons.length > 1
                              ? 'bg-rose-950/80 hover:bg-rose-800 text-rose-200 cursor-pointer'
                              : 'opacity-30 cursor-not-allowed'
                          }`}
                          title={`Sell/Recycle for ₹${sellValue}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>₹{sellValue}</span>
                        </button>
                      </div>

                      <div className="flex flex-col items-center text-center my-1">
                        <PixelWeaponIcon weaponId={eq.id} size={34} />
                        <span className="text-xs font-bold leading-tight mt-1" style={{ color: style.text }}>
                          {def.name}
                        </span>
                      </div>

                      {partner ? (
                        <button
                          onClick={() => onMergeEquipped(eq.uid, partner.uid)}
                          className="w-full py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1 shadow-[0_0_10px_#10b981] cursor-pointer animate-pulse"
                        >
                          <Hammer className="w-3 h-3" />
                          <span>FORGE UPGRADE</span>
                        </button>
                      ) : (
                        <div className="text-[10px] text-center font-mono-num text-amber-200/75 bg-black/40 py-0.5 rounded">
                          {getScaledWeaponStats(eq.id, eq.tier, stats).damage} DMG
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLUMNS: CHARACTER STAT SHEET & CLASS SYNERGIES */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-3 bg-[#18102C] p-4 rounded temple-card-sm border border-amber-500/35">
            <div>
              <div className="flex items-center gap-2 pb-2 mb-3 border-b border-amber-500/25">
                <Shield className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-yellow-300">
                  Shri Ram’s Dharma Attributes
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Max Prana:</span>
                  <span className="font-mono-num font-bold text-emerald-400">{Math.round(stats.maxHp)}</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">HP Regen:</span>
                  <span className="font-mono-num font-bold text-emerald-400">+{stats.hpRegen.toFixed(1)}/s</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Damage Bonus:</span>
                  <span className="font-mono-num font-bold text-yellow-300">+{stats.damagePct}%</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Astra AoE:</span>
                  <span className="font-mono-num font-bold text-orange-400">+{stats.astraAoePct}%</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Attack Speed:</span>
                  <span className="font-mono-num font-bold text-sky-300">+{stats.attackSpeedPct}%</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Crit Chance:</span>
                  <span className="font-mono-num font-bold text-yellow-300">{stats.critChance}%</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Armor:</span>
                  <span className="font-mono-num font-bold text-amber-200">{stats.armor}%</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Dodge:</span>
                  <span className="font-mono-num font-bold text-emerald-300">{Math.min(60, stats.dodge)}%</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Move Speed:</span>
                  <span className="font-mono-num font-bold text-sky-200">{stats.moveSpeed}%</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Lifesteal:</span>
                  <span className="font-mono-num font-bold text-rose-300">{stats.lifestealPct}%</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Extra Arrows:</span>
                  <span className="font-mono-num font-bold text-yellow-300">+{stats.extraProjectiles}</span>
                </div>
                <div className="flex justify-between py-1 px-2 rounded bg-black/35">
                  <span className="text-amber-200/80">Suvarna Luck:</span>
                  <span className="font-mono-num font-bold text-yellow-300">+{stats.suvarnaLuck}%</span>
                </div>
              </div>

              {/* CLASS SYNERGY BREAKDOWN */}
              <div className="mt-4 pt-3 border-t border-amber-500/25">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                  Vedic Class Synergies
                </h4>
                <div className="flex flex-col gap-2">
                  {(Object.keys(WEAPON_SYNERGIES) as WeaponClass[]).map((cls) => {
                    const count = classCounts[cls];
                    const syn = WEAPON_SYNERGIES[cls];
                    return (
                      <div
                        key={cls}
                        className={`p-2 rounded border text-xs ${
                          count >= 2
                            ? 'bg-amber-950/50 border-amber-400/70 text-amber-100'
                            : 'bg-black/30 border-slate-800 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className={count >= 2 ? 'text-yellow-300' : 'text-slate-300'}>
                            {syn.name}
                          </span>
                          <span className="font-mono-num px-1.5 py-0.2 rounded bg-black/50">
                            {count} Equipped
                          </span>
                        </div>
                        <div className="text-[10px] mt-1 space-y-0.5">
                          {syn.bonuses.map((b) => (
                            <div
                              key={b.count}
                              className={count >= b.count ? 'text-emerald-300 font-semibold' : 'text-slate-500'}
                            >
                              ({b.count}) {b.label}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* MARCH TO NEXT WAVE BUTTON */}
            <button
              onClick={onStartNextWave}
              className="w-full py-3.5 px-4 rounded bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-pixel text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(245,158,11,0.65)] cursor-pointer transition transform hover:scale-[1.01]"
            >
              <span>ENTER WAVE {completedWave + 1}</span>
              <ArrowRightCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
