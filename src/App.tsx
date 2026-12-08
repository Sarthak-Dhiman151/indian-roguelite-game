import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  AVATARS,
  AvatarDefinition,
  EquippedWeapon,
  PlayerStats,
  RELIC_ITEMS,
  WAVE_CONFIGS,
  WEAPONS,
  WEAPON_SYNERGIES,
  WeaponClass,
  WeaponId,
} from './data/gameData';
import { BoonOption, rollThreeBoons } from './data/boonData';

// Derived so adding waves in gameData never needs a matching edit here.
const TOTAL_WAVES = WAVE_CONFIGS.length;
import { soundEngine } from './audio/soundEngine';
import { ArenaCanvas } from './components/ArenaCanvas';
import { TopHud } from './components/TopHud';
import { BottomWeaponDock } from './components/BottomWeaponDock';
import { LevelUpModal } from './components/LevelUpModal';
import { YajnaShopModal, ShopCardItem } from './components/YajnaShopModal';
import { CodexModal } from './components/CodexModal';
import { TitleScreen } from './components/TitleScreen';
import { EndScreenModal } from './components/EndScreenModal';

const BASE_PLAYER_STATS: PlayerStats = {
  maxHp: 110,
  hpRegen: 1.5,
  armor: 6,
  dodge: 8,
  moveSpeed: 100,
  damagePct: 10,
  astraAoePct: 10,
  attackSpeedPct: 10,
  critChance: 8,
  rangePct: 0,
  punyaMagnet: 115,
  suvarnaLuck: 10,
  lifestealPct: 1,
  extraProjectiles: 0,
  lakshmanaRekhaLevel: 0,
};

function generateShopItems(
  wave: number,
  luckPct: number,
  existingItems: ShopCardItem[] = []
): ShopCardItem[] {
  const weaponIds = Object.keys(WEAPONS) as WeaponId[];
  const result: ShopCardItem[] = [];

  for (let i = 0; i < 4; i++) {
    const prev = existingItems[i];
    if (prev && prev.locked && !prev.purchased) {
      result.push(prev);
      continue;
    }

    const isWeapon = i < 2 || Math.random() < 0.62;
    const luckFactor = luckPct / 100;

    if (isWeapon) {
      // Pick weapon; Brahmastra only appears Wave 4+
      const pool = weaponIds.filter((id) => (id === 'brahmastra' ? wave >= 4 : true));
      const wid = pool[Math.floor(Math.random() * pool.length)];
      const def = WEAPONS[wid];

      let tier: 1 | 2 | 3 | 4 = 1;
      const roll = Math.random() + wave * 0.05 + luckFactor * 0.15;
      if (roll > 1.32 && wave >= 6) tier = 4;
      else if (roll > 0.98 && wave >= 3) tier = 3;
      else if (roll > 0.58) tier = 2;

      const cost = Math.round(def.baseCost * Math.pow(1.55, tier - 1) * (1 + (wave - 1) * 0.08));
      result.push({
        slotId: `shop-${Date.now()}-${i}-${Math.random()}`,
        kind: 'weapon',
        weaponId: wid,
        weaponTier: tier,
        cost,
        locked: false,
        purchased: false,
      });
    } else {
      const relic = RELIC_ITEMS[Math.floor(Math.random() * RELIC_ITEMS.length)];
      const cost = Math.round(relic.cost * (1 + (wave - 1) * 0.08));
      result.push({
        slotId: `shop-${Date.now()}-${i}-${Math.random()}`,
        kind: 'relic',
        relic,
        cost,
        locked: false,
        purchased: false,
      });
    }
  }

  return result;
}

export function App() {
  const [screen, setScreen] = useState<'title' | 'playing' | 'levelup' | 'shop' | 'paused' | 'victory' | 'defeat'>('title');
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(AVATARS[0].id);
  const [codexOpen, setCodexOpen] = useState<boolean>(false);
  const [sfxMuted, setSfxMuted] = useState<boolean>(false);

  // Core Run State
  const [wave, setWave] = useState<number>(1);
  const [hp, setHp] = useState<number>(110);
  const [xp, setXp] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [gold, setGold] = useState<number>(35);
  const [kills, setKills] = useState<number>(0);
  const [baseStats, setBaseStats] = useState<PlayerStats>(BASE_PLAYER_STATS);
  const [weapons, setWeapons] = useState<EquippedWeapon[]>([]);
  const [relicsOwned, setRelicsOwned] = useState<string[]>([]);

  // Live HUD State
  const [timeRemaining, setTimeRemaining] = useState<number>(28);
  const [bossInfo, setBossInfo] = useState<{ name: string; sanskritName: string; hp: number; maxHp: number } | null>(null);
  const [ramBaanCharge, setRamBaanCharge] = useState<number>(35);
  const [dashCooldownRatio, setDashCooldownRatio] = useState<number>(0);

  // Level-Up & Shop State
  const [pendingLevelUps, setPendingLevelUps] = useState<number>(0);
  const [boonOptions, setBoonOptions] = useState<BoonOption[]>([]);
  const [shopItems, setShopItems] = useState<ShopCardItem[]>([]);
  const [rerollCount, setRerollCount] = useState<number>(0);

  // External Button Triggers for Canvas
  const [dashTrigger, setDashTrigger] = useState<number>(0);
  const [ramBaanTrigger, setRamBaanTrigger] = useState<number>(0);

  const xpToNext = useMemo(() => Math.round(28 + (level - 1) * 22 + Math.pow(level, 1.45) * 6), [level]);
  const rerollCost = useMemo(() => Math.round(6 + wave * 2 + rerollCount * 4), [wave, rerollCount]);

  // Compute Effective Player Stats including Class Synergies
  const effectiveStats = useMemo<PlayerStats>(() => {
    const computed: PlayerStats = { ...baseStats };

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

    (Object.keys(WEAPON_SYNERGIES) as WeaponClass[]).forEach((cls) => {
      const count = classCounts[cls];
      WEAPON_SYNERGIES[cls].bonuses.forEach((b) => {
        if (count >= b.count) {
          b.apply(computed);
        }
      });
    });

    return computed;
  }, [baseStats, weapons]);

  // Start a New Run with Chosen Avatar
  const handleStartGame = useCallback((avatar: AvatarDefinition) => {
    const mergedStats: PlayerStats = { ...BASE_PLAYER_STATS };
    (Object.keys(avatar.statModifiers) as (keyof PlayerStats)[]).forEach((k) => {
      const val = avatar.statModifiers[k];
      if (typeof val === 'number') {
        if (k === 'maxHp' || k === 'moveSpeed' || k === 'punyaMagnet') {
          mergedStats[k] = val;
        } else {
          mergedStats[k] += val;
        }
      }
    });

    const initialWeapons: EquippedWeapon[] = avatar.startingWeapons.map((sw, idx) => ({
      uid: `init-${idx}-${Date.now()}`,
      id: sw.id,
      tier: sw.tier,
      cooldownTimer: 150,
      orbitAngle: (idx * Math.PI * 2) / avatar.startingWeapons.length,
      totalDamageDealt: 0,
    }));

    setBaseStats(mergedStats);
    setHp(mergedStats.maxHp);
    setWave(1);
    setXp(0);
    setLevel(1);
    setGold(35);
    setKills(0);
    setWeapons(initialWeapons);
    setRelicsOwned([]);
    setPendingLevelUps(0);
    setRamBaanCharge(35);
    setBossInfo(null);
    setScreen('playing');
    soundEngine.playShankhaLevelUp();
    soundEngine.startBattleMusic();
  }, []);

  // Gain XP & Check Level Up
  const handleGainXp = useCallback(
    (amount: number) => {
      setXp((prev) => {
        let nextXp = prev + amount;
        const threshold = Math.round(28 + (level - 1) * 22 + Math.pow(level, 1.45) * 6);
        if (nextXp >= threshold) {
          nextXp -= threshold;
          setLevel((l) => l + 1);
          setPendingLevelUps((p) => p + 1);
          soundEngine.playShankhaLevelUp();
        }
        return nextXp;
      });
    },
    [level]
  );

  // Trigger Level-Up Modal if pendingLevelUps > 0 while playing
  useEffect(() => {
    if (screen === 'playing' && pendingLevelUps > 0) {
      setBoonOptions(rollThreeBoons(effectiveStats.suvarnaLuck));
      setScreen('levelup');
    }
  }, [screen, pendingLevelUps, effectiveStats.suvarnaLuck]);

  // Select Divine Blessing (Ashirvad)
  const handleSelectBoon = (boon: BoonOption) => {
    soundEngine.playForgeMerge();
    setBaseStats((prev) => {
      const next = { ...prev };
      (Object.keys(boon.statChanges) as (keyof PlayerStats)[]).forEach((k) => {
        const delta = boon.statChanges[k];
        if (typeof delta === 'number') {
          next[k] += delta;
        }
      });
      return next;
    });

    if (boon.statChanges.maxHp) {
      setHp((h) => h + boon.statChanges.maxHp!);
    }
    if (boon.healAmount) {
      setHp((h) => Math.min(effectiveStats.maxHp + (boon.statChanges.maxHp || 0), h + boon.healAmount!));
    }

    setPendingLevelUps((p) => Math.max(0, p - 1));
    setScreen('playing');
  };

  // Wave Complete -> Open Yajna Sanctum Shop (or Victory on Wave 10)
  const handleWaveComplete = useCallback(() => {
    soundEngine.playShankhaLevelUp();
    // Wave clear Suvarna bonus
    const waveBonusGold = 20 + wave * 6;
    setGold((g) => g + waveBonusGold);
    // Heal 30% of max HP at Yajna Altar
    setHp((h) => Math.min(effectiveStats.maxHp, h + Math.round(effectiveStats.maxHp * 0.3)));

    if (wave >= TOTAL_WAVES) {
      setScreen('victory');
      return;
    }

    setRerollCount(0);
    setShopItems((prev) => generateShopItems(wave, effectiveStats.suvarnaLuck, prev));
    setScreen('shop');
  }, [wave, effectiveStats.maxHp, effectiveStats.suvarnaLuck]);

  // Buy Item in Yajna Shop
  const handleBuyShopItem = (index: number) => {
    const item = shopItems[index];
    if (!item || item.purchased || gold < item.cost) return;

    if (item.kind === 'weapon' && item.weaponId && item.weaponTier) {
      // Check if can auto-merge with an identical weapon of the same tier
      const matchIdx = weapons.findIndex(
        (w) => w.id === item.weaponId && w.tier === item.weaponTier && w.tier < 4
      );

      if (weapons.length >= 6 && matchIdx === -1) return;

      soundEngine.playForgeMerge();
      setGold((g) => g - item.cost);

      if (matchIdx !== -1 && weapons.length >= 6) {
        // Auto-upgrade existing weapon to next tier
        setWeapons((prev) =>
          prev.map((w, idx) =>
            idx === matchIdx ? { ...w, tier: Math.min(4, w.tier + 1) as 1 | 2 | 3 | 4 } : w
          )
        );
      } else {
        // Add to 6-slot arsenal
        setWeapons((prev) => [
          ...prev,
          {
            uid: `w-${Date.now()}-${Math.random()}`,
            id: item.weaponId!,
            tier: item.weaponTier!,
            cooldownTimer: 150,
            orbitAngle: 0,
            totalDamageDealt: 0,
          },
        ]);
      }

      setShopItems((prev) => prev.map((it, i) => (i === index ? { ...it, purchased: true, locked: false } : it)));
    } else if (item.kind === 'relic' && item.relic) {
      soundEngine.playCoinBuy();
      setGold((g) => g - item.cost);
      const relic = item.relic;
      setRelicsOwned((prev) => [...prev, relic.id]);

      setBaseStats((prev) => {
        const next = { ...prev };
        (Object.keys(relic.stats) as (keyof PlayerStats)[]).forEach((k) => {
          const delta = relic.stats[k];
          if (typeof delta === 'number') {
            next[k] += delta;
          }
        });
        return next;
      });

      if (relic.stats.maxHp) {
        setHp((h) => h + relic.stats.maxHp!);
      }

      setShopItems((prev) => prev.map((it, i) => (i === index ? { ...it, purchased: true, locked: false } : it)));
    }
  };

  // Merge Two Equipped Weapons in the 6-Slot Bar
  const handleMergeEquipped = (uidA: string, uidB: string) => {
    soundEngine.playForgeMerge();
    setWeapons((prev) => {
      const a = prev.find((w) => w.uid === uidA);
      if (!a || a.tier >= 4) return prev;
      return prev
        .filter((w) => w.uid !== uidB)
        .map((w) => (w.uid === uidA ? { ...w, tier: (w.tier + 1) as 1 | 2 | 3 | 4 } : w));
    });
  };

  // Sell / Recycle Equipped Weapon
  const handleSellEquipped = (uid: string) => {
    if (weapons.length <= 1) return;
    const target = weapons.find((w) => w.uid === uid);
    if (!target) return;
    const refund = Math.max(8, Math.round(WEAPONS[target.id].baseCost * target.tier * 0.55));
    soundEngine.playCoinBuy();
    setGold((g) => g + refund);
    setWeapons((prev) => prev.filter((w) => w.uid !== uid));
  };

  // Global Keyboard Shortcuts for Pause & Level-Up Selection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (screen === 'playing') setScreen('paused');
        else if (screen === 'paused') setScreen('playing');
      } else if (e.key.toLowerCase() === 'c' && (screen === 'playing' || screen === 'paused')) {
        setCodexOpen((o) => !o);
      } else if (screen === 'levelup') {
        if (e.key === '1' && boonOptions[0]) handleSelectBoon(boonOptions[0]);
        if (e.key === '2' && boonOptions[1]) handleSelectBoon(boonOptions[1]);
        if (e.key === '3' && boonOptions[2]) handleSelectBoon(boonOptions[2]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, boonOptions]);

  const currentWaveConfig = WAVE_CONFIGS[Math.min(WAVE_CONFIGS.length - 1, wave - 1)];
  const nextWaveConfig = WAVE_CONFIGS[Math.min(WAVE_CONFIGS.length - 1, wave)];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#090612] select-none">
      {/* TITLE SCREEN */}
      {screen === 'title' && (
        <TitleScreen
          selectedAvatarId={selectedAvatarId}
          onSelectAvatar={setSelectedAvatarId}
          onStartGame={handleStartGame}
          onOpenCodex={() => setCodexOpen(true)}
        />
      )}

      {/* ACTIVE COMBAT CANVAS & HUD */}
      {screen !== 'title' && (
        <>
          <ArenaCanvas
            paused={screen !== 'playing' || codexOpen}
            wave={wave}
            weapons={weapons}
            stats={effectiveStats}
            hp={hp}
            setHp={setHp}
            onGainXp={handleGainXp}
            onGainGold={(amt) => setGold((g) => g + amt)}
            onIncrementKills={(cnt) => setKills((k) => k + cnt)}
            onUpdateTimeRemaining={setTimeRemaining}
            onUpdateBossInfo={setBossInfo}
            onUpdateRamBaanCharge={setRamBaanCharge}
            onUpdateDashCooldown={setDashCooldownRatio}
            onWaveComplete={handleWaveComplete}
            onPlayerDefeated={() => setScreen('defeat')}
            externalDashTrigger={dashTrigger}
            externalRamBaanTrigger={ramBaanTrigger}
          />

          <TopHud
            hp={hp}
            maxHp={effectiveStats.maxHp}
            xp={xp}
            xpToNext={xpToNext}
            level={level}
            gold={gold}
            kills={kills}
            wave={wave}
            waveTitle={currentWaveConfig.title}
            waveSubtitle={currentWaveConfig.sanskritSubtitle}
            timeRemaining={timeRemaining}
            bossInfo={bossInfo}
            weapons={weapons}
            stats={effectiveStats}
            ramBaanCharge={ramBaanCharge}
            dashCooldownRatio={dashCooldownRatio}
            sfxMuted={sfxMuted}
            onToggleSfx={() => {
              const next = !sfxMuted;
              setSfxMuted(next);
              soundEngine.sfxMuted = next;
              soundEngine.musicMuted = next;
            }}
            onPause={() => setScreen(screen === 'paused' ? 'playing' : 'paused')}
            onOpenCodex={() => setCodexOpen(true)}
            onTriggerRamBaan={() => setRamBaanTrigger((t) => t + 1)}
            onTriggerDash={() => setDashTrigger((t) => t + 1)}
          />

          <BottomWeaponDock weapons={weapons} stats={effectiveStats} />
        </>
      )}

      {/* LEVEL-UP DIVINE BLESSINGS MODAL */}
      {screen === 'levelup' && (
        <LevelUpModal
          level={level}
          options={boonOptions}
          onSelectBoon={handleSelectBoon}
        />
      )}

      {/* INTER-WAVE YAJNA SANCTUM SHOP & FORGE MODAL */}
      {screen === 'shop' && (
        <YajnaShopModal
          completedWave={wave}
          nextWaveTitle={nextWaveConfig.title}
          gold={gold}
          rerollCost={rerollCost}
          shopItems={shopItems}
          weapons={weapons}
          stats={effectiveStats}
          relicsOwned={relicsOwned}
          onBuyShopItem={handleBuyShopItem}
          onToggleLock={(idx) =>
            setShopItems((prev) =>
              prev.map((it, i) => (i === idx ? { ...it, locked: !it.locked } : it))
            )
          }
          onReroll={() => {
            if (gold < rerollCost) return;
            soundEngine.playCoinBuy();
            setGold((g) => g - rerollCost);
            setRerollCount((r) => r + 1);
            setShopItems((prev) => generateShopItems(wave, effectiveStats.suvarnaLuck, prev));
          }}
          onMergeEquipped={handleMergeEquipped}
          onSellEquipped={handleSellEquipped}
          onStartNextWave={() => {
            soundEngine.playShankhaLevelUp();
            setWave((w) => w + 1);
            setScreen('playing');
          }}
        />
      )}

      {/* PAUSE / VICTORY / DEFEAT MODAL */}
      {(screen === 'paused' || screen === 'victory' || screen === 'defeat') && (
        <EndScreenModal
          mode={screen}
          wave={wave}
          level={level}
          kills={kills}
          gold={gold}
          weapons={weapons}
          onResume={() => setScreen('playing')}
          onContinueEndless={() => {
            setRerollCount(0);
            setShopItems((prev) => generateShopItems(wave, effectiveStats.suvarnaLuck, prev));
            setScreen('shop');
          }}
          onRestart={() => {
            const av = AVATARS.find((a) => a.id === selectedAvatarId) || AVATARS[0];
            handleStartGame(av);
          }}
          onReturnTitle={() => {
            soundEngine.stopBattleMusic();
            setScreen('title');
          }}
        />
      )}

      {/* VALMIKI DHANURVEDA CODEX MODAL */}
      {codexOpen && <CodexModal onClose={() => setCodexOpen(false)} />}
    </div>
  );
}

export default App;
