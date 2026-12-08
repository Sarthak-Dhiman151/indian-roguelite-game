import React from 'react';
import { RefreshCw, Lock, Unlock, Hammer, Trash2, ArrowRight } from 'lucide-react';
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

  const findMergePartner = (w: EquippedWeapon): EquippedWeapon | undefined => {
    if (w.tier >= 4) return undefined;
    return weapons.find((other) => other.uid !== w.uid && other.id === w.id && other.tier === w.tier);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-start sm:items-center justify-center bg-void/92 backdrop-blur-[2px] p-2 sm:p-4 overflow-y-auto">
      <div className="max-w-6xl w-full b-panel-hard flex flex-col my-2 sm:my-0 max-h-[95vh]">
        {/* HEADER */}
        <div className="flex items-stretch border-b-2 border-ink shrink-0">
          <div className="b-invert px-3 py-2 flex items-center shrink-0">
            <span className="b-label">FORGE</span>
          </div>
          <div className="flex-1 px-3 py-2 flex flex-col justify-center min-w-0">
            <span className="b-label-sm text-muted leading-none mb-0.5 truncate">
              WAVE {String(completedWave).padStart(2, '0')} CLEARED
            </span>
            <span className="b-label truncate">
              NEXT: {nextWaveTitle.toUpperCase()}
            </span>
          </div>
          <div className="flex items-stretch border-l-2 border-ink shrink-0">
            <div className="px-2.5 py-1.5">
              <div className="b-label-sm text-muted leading-none mb-1">GOLD</div>
              <div className="b-num text-base font-extrabold leading-none">{gold}</div>
            </div>
            <button
              onClick={onReroll}
              disabled={gold < rerollCost}
              className="b-btn !rounded-none !border-0 !border-l-2 !border-ink !shadow-none !px-2.5 !py-0 !text-[10px] disabled:!shadow-none"
              title={`Reroll offerings (${rerollCost})`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {rerollCost}
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="overflow-y-auto p-2.5 sm:p-3 flex flex-col gap-2.5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
            {/* LEFT: OFFERINGS + ARSENAL */}
            <div className="lg:col-span-8 flex flex-col gap-2.5">
              <div>
                <div className="b-label-sm text-muted mb-1.5">BUY UPGRADES</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                  {shopItems.map((item, idx) => {
                    if (item.purchased) {
                      return (
                        <div
                          key={item.slotId}
                          className="min-h-[190px] border-2 border-dashed border-paper-ink flex flex-col items-center justify-center"
                        >
                          <span className="b-label-sm text-muted">ACQUIRED</span>
                        </div>
                      );
                    }

                    const tier = item.kind === 'weapon' ? item.weaponTier! : item.relic!.tier;
                    const style = TIER_COLORS[tier];

                    const canAutoMerge =
                      item.kind === 'weapon' &&
                      item.weaponTier! < 4 &&
                      weapons.some((w) => w.id === item.weaponId && w.tier === item.weaponTier);

                    const canAfford =
                      gold >= item.cost &&
                      (item.kind === 'relic' || weapons.length < 6 || canAutoMerge);

                    return (
                      <div key={item.slotId} className="b-panel flex flex-col">
                        {/* tier strip + lock */}
                        <div className="flex items-stretch border-b-2 border-ink">
                          <div
                            className="flex-1 px-1.5 py-1 flex items-center"
                            style={{ background: style.border }}
                          >
                            <span className="b-label-sm !text-[7px] !text-void">
                              {item.kind === 'weapon' ? TIER_NAMES[tier] : 'RELIC'}
                            </span>
                          </div>
                          <button
                            onClick={() => onToggleLock(idx)}
                            className={`w-7 flex items-center justify-center border-l-2 border-ink transition-colors cursor-pointer ${
                              item.locked
                                ? 'bg-ink text-paper'
                                : 'hover:bg-paper-dim'
                            }`}
                            title="Lock for next reroll"
                          >
                            {item.locked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                          </button>
                        </div>

                        <div className="p-2 flex-1 flex flex-col">
                          {item.kind === 'weapon' && item.weaponId && (() => {
                            const def = WEAPONS[item.weaponId];
                            const scaled = getScaledWeaponStats(item.weaponId, item.weaponTier!, stats);
                            return (
                              <>
                                <div className="flex items-center gap-1.5 mb-1.5">
                                  <div className="w-8 h-8 border-2 border-paper-ink bg-paper-dim flex items-center justify-center shrink-0">
                                    <PixelWeaponIcon weaponId={def.id} size={20} />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="b-label !text-[10px] truncate leading-tight">
                                      {def.name}
                                    </div>
                                    <div className="b-label-sm text-muted truncate">
                                      {def.sanskritName}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap gap-1 mb-1.5">
                                  {def.classes.map((c) => (
                                    <span key={c} className="b-label-sm !text-[7px] px-1 border border-ink">
                                      {c}
                                    </span>
                                  ))}
                                </div>

                                <p className="text-[10px] leading-relaxed text-ink-soft mb-1.5 flex-1">
                                  {def.specialEffect}
                                </p>

                                <div className="grid grid-cols-2 border-t-2 border-ink b-num text-[9px] -mx-2 -mb-2 mt-auto">
                                  <div className="px-1.5 py-0.5 flex justify-between">
                                    <span className="text-muted">DMG</span>
                                    <span className="font-bold">{scaled.damage}</span>
                                  </div>
                                  <div className="px-1.5 py-0.5 flex justify-between border-l border-paper-ink">
                                    <span className="text-muted">CD</span>
                                    <span className="font-bold">
                                      {(scaled.cooldownMs / 1000).toFixed(1)}s
                                    </span>
                                  </div>
                                </div>
                              </>
                            );
                          })()}

                          {item.kind === 'relic' && item.relic && (
                            <>
                              <div className="flex items-center gap-1.5 mb-1.5">
                                <div className="w-8 h-8 border-2 border-paper-ink bg-paper-dim flex items-center justify-center shrink-0">
                                  <span className="b-num text-[11px] font-extrabold">R</span>
                                </div>
                                <div className="min-w-0">
                                  <div className="b-label !text-[10px] truncate leading-tight">
                                    {item.relic.name}
                                  </div>
                                  <div className="b-label-sm text-muted truncate">
                                    {item.relic.sanskritName}
                                  </div>
                                </div>
                              </div>
                              <p className="text-[10px] font-bold leading-snug mb-1">
                                {item.relic.description}
                              </p>
                              <p className="text-[9px] italic leading-snug text-muted flex-1">
                                &ldquo;{item.relic.lore}&rdquo;
                              </p>
                            </>
                          )}
                        </div>

                        <button
                          onClick={() => onBuyShopItem(idx)}
                          disabled={!canAfford}
                          className={`b-btn !border-0 !border-t-2 !border-ink !shadow-none !rounded-none w-full !py-1.5 !text-[9px] ${
                            canAfford ? (canAutoMerge ? 'b-btn-primary' : '') : ''
                          }`}
                        >
                          {canAutoMerge ? (
                            <>
                              <Hammer className="w-3 h-3" /> UPGRADE / {item.cost}
                            </>
                          ) : (
                            <>BUY / {item.cost}</>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ARSENAL */}
              <div className="b-inset p-2">
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="b-label">
                    YOUR WEAPONS <span className="text-muted">{weapons.length}/6</span>
                  </span>
                  <span className="b-label-sm text-muted hidden sm:block">
                    SAME WEAPON + SAME TIER = UPGRADE
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1.5">
                  {Array.from({ length: 6 }, (_, idx) => {
                    const eq = weapons[idx];
                    if (!eq) {
                      return (
                        <div
                          key={idx}
                          className="h-28 border-2 border-dashed border-paper-ink flex flex-col items-center justify-center"
                        >
                          <span className="b-num text-[10px] text-muted">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                      );
                    }

                    const def = WEAPONS[eq.id];
                    const style = TIER_COLORS[eq.tier];
                    const partner = findMergePartner(eq);
                    const sellValue = Math.max(8, Math.round(def.baseCost * eq.tier * 0.55));

                    return (
                      <div key={eq.uid} className="h-28 bg-paper border-2 border-ink flex flex-col">
                        <div className="flex items-stretch border-b-2 border-ink">
                          <div
                            className="flex-1 px-1 py-0.5"
                            style={{ background: style.border }}
                          >
                            <span className="b-num text-[8px] font-extrabold !text-void">
                              T{['I', 'II', 'III', 'IV'][eq.tier - 1]}
                            </span>
                          </div>
                          <button
                            onClick={() => onSellEquipped(eq.uid)}
                            disabled={weapons.length <= 1}
                            className={`px-1 flex items-center gap-0.5 border-l-2 border-ink b-num text-[8px] font-bold transition-colors ${
                              weapons.length > 1
                                ? 'hover:bg-accent hover:text-paper cursor-pointer'
                                : 'text-muted cursor-not-allowed'
                            }`}
                            title={`Sell for ${sellValue}`}
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                            {sellValue}
                          </button>
                        </div>

                        <div className="flex-1 flex flex-col items-center justify-center px-1">
                          <PixelWeaponIcon weaponId={eq.id} size={24} />
                          <span className="b-label-sm !text-[7px] text-center leading-tight mt-0.5 truncate max-w-full">
                            {def.name.split(' ')[0]}
                          </span>
                        </div>

                        {partner ? (
                          <button
                            onClick={() => onMergeEquipped(eq.uid, partner.uid)}
                            className="b-btn !border-0 !border-t-2 !border-ink !shadow-none !rounded-none w-full !py-0.5 !text-[8px] b-btn-primary animate-b-blink"
                          >
                            <Hammer className="w-2.5 h-2.5" /> FORGE
                          </button>
                        ) : (
                          <div className="border-t-2 border-ink px-1 py-0.5 b-num text-[8px] text-center text-muted">
                            {getScaledWeaponStats(eq.id, eq.tier, stats).damage} DMG
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: STATS + SYNERGIES + CTA */}
            <div className="lg:col-span-4 flex flex-col gap-2.5">
              <div className="b-panel flex-1">
                <div className="flex items-stretch border-b-2 border-ink">
                  <div className="b-invert px-2 py-1.5 flex items-center">
                    <span className="b-label-sm">STATS</span>
                  </div>
                  <div className="flex-1 px-2 py-1.5 flex items-center justify-end">
                    <span className="b-label-sm text-muted">YOUR STATS</span>
                  </div>
                </div>

                <div className="grid grid-cols-2">
                  {[
                    ['PRANA', Math.round(stats.maxHp)],
                    ['REGEN', `+${stats.hpRegen.toFixed(1)}`],
                    ['DMG', `+${stats.damagePct}%`],
                    ['AOE', `+${stats.astraAoePct}%`],
                    ['ATK SPD', `+${stats.attackSpeedPct}%`],
                    ['CRIT', `${stats.critChance}%`],
                    ['ARMOR', `${stats.armor}%`],
                    ['DODGE', `${Math.min(60, stats.dodge)}%`],
                    ['MOVE', `${stats.moveSpeed}%`],
                    ['LEECH', `${stats.lifestealPct}%`],
                    ['ARROWS', `+${stats.extraProjectiles}`],
                    ['LUCK', `+${stats.suvarnaLuck}%`],
                  ].map(([k, v], i) => (
                    <div
                      key={k as string}
                      className={`flex justify-between items-baseline px-2 py-1 b-num text-[10px] ${
                        i % 2 === 1 ? 'border-l border-paper-ink' : ''
                      } ${i > 1 ? 'border-t border-paper-ink' : ''}`}
                    >
                      <span className="b-label-sm text-muted">{k}</span>
                      <span className="font-bold">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* SYNERGIES */}
              <div className="b-panel">
                <div className="px-2 py-1.5 border-b-2 border-ink">
                  <span className="b-label-sm">SET BONUSES</span>
                </div>
                <div className="flex flex-col">
                  {(Object.keys(WEAPON_SYNERGIES) as WeaponClass[]).map((cls) => {
                    const count = classCounts[cls];
                    const syn = WEAPON_SYNERGIES[cls];
                    const on = count >= 2;
                    return (
                      <div
                        key={cls}
                        className={`px-2 py-1.5 border-b border-paper-ink last:border-b-0 ${
                          on ? 'bg-paper-dim' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`b-label-sm ${on ? 'text-ink' : 'text-muted'}`}>
                            {cls}
                          </span>
                          <span
                            className={`b-num text-[9px] font-bold px-1 border border-ink ${
                              on ? 'b-invert' : 'text-muted'
                            }`}
                          >
                            {count}
                          </span>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          {syn.bonuses.map((b) => (
                            <div
                              key={b.count}
                              className={`b-num text-[9px] leading-tight ${
                                count >= b.count ? 'text-ink font-bold' : 'text-muted'
                              }`}
                            >
                              {count >= b.count ? '■' : '□'} {b.count} &mdash; {b.label}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button onClick={onStartNextWave} className="b-btn b-btn-primary !py-3 justify-between shrink-0">
                <span>ENTER WAVE {String(completedWave + 1).padStart(2, '0')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
