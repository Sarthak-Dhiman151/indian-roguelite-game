import React, { useEffect, useRef } from 'react';
import {
  ENEMIES,
  EnemyDefinition,
  EquippedWeapon,
  PlayerStats,
  WAVE_CONFIGS,
  WEAPONS,
  WeaponId,
  getScaledWeaponStats,
} from '../data/gameData';
import { getSpriteCache } from '../engine/pixelSprites';
import { soundEngine } from '../audio/soundEngine';

interface ArenaCanvasProps {
  paused: boolean;
  wave: number;
  weapons: EquippedWeapon[];
  stats: PlayerStats;
  hp: number;
  setHp: React.Dispatch<React.SetStateAction<number>>;
  onGainXp: (amount: number) => void;
  onGainGold: (amount: number) => void;
  onIncrementKills: (count: number) => void;
  onUpdateTimeRemaining: (sec: number) => void;
  onUpdateBossInfo: (info: { name: string; sanskritName: string; hp: number; maxHp: number } | null) => void;
  onUpdateRamBaanCharge: (charge: number) => void;
  onUpdateDashCooldown: (ratio: number) => void;
  onWaveComplete: () => void;
  onPlayerDefeated: () => void;
  externalDashTrigger: number;
  externalRamBaanTrigger: number;
}

interface ActiveEnemy {
  uid: number;
  def: EnemyDefinition;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
  slowTimer: number;
  rootTimer: number;
  poisonTimer: number;
  poisonDmg: number;
  attackCooldown: number;
  bossPhaseTimer: number;
}

interface SpawnTelegraph {
  x: number;
  y: number;
  timerMs: number;
  def: EnemyDefinition;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  isCrit: boolean;
  pierce: number;
  aoeRadius: number;
  knockback: number;
  color: string;
  secondaryColor: string;
  behavior: WeaponId;
  lifeMs: number;
  maxLifeMs: number;
  hitSet: Set<number>;
  originX: number;
  originY: number;
}

interface EnemyProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  lifeMs: number;
}

interface GroundHazard {
  x: number;
  y: number;
  radius: number;
  damagePerTick: number;
  lifeMs: number;
  tickTimerMs: number;
  color: string;
}

interface PickupItem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'punya' | 'gold' | 'heal';
  value: number;
  magnetized: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  lifeMs: number;
  maxLifeMs: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  isCrit: boolean;
  lifeMs: number;
}

interface LightningBolt {
  points: { x: number; y: number }[];
  color: string;
  lifeMs: number;
}

interface SwordSlashArc {
  x: number;
  y: number;
  angle: number;
  radius: number;
  lifeMs: number;
  maxLifeMs: number;
}

// A much larger battlefield (about 3.4x the original area) so the hordes have
// room to manoeuvre and the player has somewhere to run. 2872x1948 keeps the
// original ~1.47 aspect ratio, so existing movement tuning and wave spawn
// distances still feel right.
const WORLD_WIDTH = 2872;
const WORLD_HEIGHT = 1948;

// Sacred regions painted on the floor. Purely environmental: they give the
// field landmarks and pull the Ramayana theme into the play space itself.
export interface ArenaRegion {
  id: string;
  name: string;
  sanskrit: string;
  /** Centre in world coordinates */
  x: number;
  y: number;
  radius: number;
  stroke: string;
  fill: string;
  /** Concentric ring count for the mandala motif */
  rings: number;
}

export const ARENA_REGIONS: ArenaRegion[] = [
  {
    id: 'ayodhya',
    name: 'Ayodhya',
    sanskrit: 'अयोध्या',
    x: WORLD_WIDTH * 0.5,
    y: WORLD_HEIGHT * 0.5,
    radius: 250,
    stroke: 'rgba(245, 158, 11, 0.30)',
    fill: 'rgba(245, 158, 11, 0.045)',
    rings: 3,
  },
  {
    id: 'dandaka',
    name: 'Dandakaranya',
    sanskrit: 'दण्डकारण्य',
    x: WORLD_WIDTH * 0.16,
    y: WORLD_HEIGHT * 0.2,
    radius: 300,
    stroke: 'rgba(52, 211, 153, 0.28)',
    fill: 'rgba(16, 185, 129, 0.04)',
    rings: 2,
  },
  {
    id: 'panchavati',
    name: 'Panchavati',
    sanskrit: 'पञ्चवटी',
    x: WORLD_WIDTH * 0.84,
    y: WORLD_HEIGHT * 0.2,
    radius: 260,
    stroke: 'rgba(125, 211, 252, 0.28)',
    fill: 'rgba(56, 189, 248, 0.04)',
    rings: 5,
  },
  {
    id: 'kishkindha',
    name: 'Kishkindha',
    sanskrit: 'किष्किन्धा',
    x: WORLD_WIDTH * 0.18,
    y: WORLD_HEIGHT * 0.8,
    radius: 270,
    stroke: 'rgba(253, 224, 71, 0.26)',
    fill: 'rgba(250, 204, 21, 0.04)',
    rings: 2,
  },
  {
    id: 'lanka',
    name: 'Lanka',
    sanskrit: 'लङ्का',
    x: WORLD_WIDTH * 0.84,
    y: WORLD_HEIGHT * 0.8,
    radius: 290,
    stroke: 'rgba(248, 113, 113, 0.30)',
    fill: 'rgba(239, 68, 68, 0.045)',
    rings: 4,
  },
];

export const ArenaCanvas: React.FC<ArenaCanvasProps> = ({
  paused,
  wave,
  weapons,
  stats,
  hp,
  setHp,
  onGainXp,
  onGainGold,
  onIncrementKills,
  onUpdateTimeRemaining,
  onUpdateBossInfo,
  onUpdateRamBaanCharge,
  onUpdateDashCooldown,
  onWaveComplete,
  onPlayerDefeated,
  externalDashTrigger,
  externalRamBaanTrigger,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mutable refs for live game state inside 60fps loop
  const stateRef = useRef({
    playerX: WORLD_WIDTH / 2,
    playerY: WORLD_HEIGHT / 2,
    facingLeft: false,
    invulnMs: 0,
    dashActiveMs: 0,
    dashCooldownMs: 0,
    dashDirX: 1,
    dashDirY: 0,
    ramBaanCharge: 35,
    screenShakeMs: 0,
    screenShakeIntensity: 0,
    regenAccumulatorMs: 0,
    rekhaTickMs: 0,
    waveElapsedMs: 0,
    spawnTimerMs: 0,
    bossSpawned: false,
    nextEnemyUid: 1,
    enemies: [] as ActiveEnemy[],
    telegraphs: [] as SpawnTelegraph[],
    projectiles: [] as Projectile[],
    enemyProjectiles: [] as EnemyProjectile[],
    hazards: [] as GroundHazard[],
    pickups: [] as PickupItem[],
    particles: [] as Particle[],
    floatingTexts: [] as FloatingText[],
    lightningBolts: [] as LightningBolt[],
    swordArcs: [] as SwordSlashArc[],
    afterimages: [] as { x: number; y: number; lifeMs: number }[],
    keys: {} as Record<string, boolean>,
    pointerActive: false,
    pointerScreenX: 0,
    pointerScreenY: 0,
  });

  // Sync latest props into ref for loop access
  const propsRef = useRef({
    paused,
    wave,
    weapons,
    stats,
    hp,
    setHp,
    onGainXp,
    onGainGold,
    onIncrementKills,
    onUpdateTimeRemaining,
    onUpdateBossInfo,
    onUpdateRamBaanCharge,
    onUpdateDashCooldown,
    onWaveComplete,
    onPlayerDefeated,
  });

  useEffect(() => {
    propsRef.current = {
      paused,
      wave,
      weapons,
      stats,
      hp,
      setHp,
      onGainXp,
      onGainGold,
      onIncrementKills,
      onUpdateTimeRemaining,
      onUpdateBossInfo,
      onUpdateRamBaanCharge,
      onUpdateDashCooldown,
      onWaveComplete,
      onPlayerDefeated,
    };
  });

  // Reset arena entities when a new wave starts
  useEffect(() => {
    const st = stateRef.current;
    st.playerX = WORLD_WIDTH / 2;
    st.playerY = WORLD_HEIGHT / 2;
    st.waveElapsedMs = 0;
    st.spawnTimerMs = 200;
    st.bossSpawned = false;
    st.enemies = [];
    st.telegraphs = [];
    st.projectiles = [];
    st.enemyProjectiles = [];
    st.hazards = [];
    st.lightningBolts = [];
    st.swordArcs = [];
    propsRef.current.onUpdateBossInfo(null);
  }, [wave]);

  // Trigger Dash helper
  const triggerDash = () => {
    const st = stateRef.current;
    if (st.dashCooldownMs > 0 || propsRef.current.paused) return;
    st.dashActiveMs = 210;
    st.invulnMs = 380;
    st.dashCooldownMs = 1350;
    soundEngine.playDash();
  };

  // Trigger Ultimate Divya Ram-Baan Barrage helper
  const triggerRamBaan = () => {
    const st = stateRef.current;
    if (st.ramBaanCharge < 100 || propsRef.current.paused) return;
    st.ramBaanCharge = 0;
    propsRef.current.onUpdateRamBaanCharge(0);
    st.screenShakeMs = 480;
    st.screenShakeIntensity = 12;
    st.invulnMs = 800;
    soundEngine.playBrahmastraNuke();

    // Heal 25% of max HP
    const healAmt = Math.round(propsRef.current.stats.maxHp * 0.25);
    propsRef.current.setHp((prev) => Math.min(propsRef.current.stats.maxHp, prev + healAmt));
    st.floatingTexts.push({
      x: st.playerX,
      y: st.playerY - 25,
      vy: -1.5,
      text: `+${healAmt} PRANA • DIVYA ASTRA!`,
      color: '#34D399',
      isCrit: true,
      lifeMs: 1100,
    });

    // Clear all enemy projectiles
    st.enemyProjectiles = [];

    // Fire 24 radial golden Brahmastra arrows
    const baseDmg = Math.round((45 + propsRef.current.wave * 15) * (1 + propsRef.current.stats.damagePct / 100));
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24;
      st.projectiles.push({
        x: st.playerX,
        y: st.playerY,
        vx: Math.cos(angle) * 10.5,
        vy: Math.sin(angle) * 10.5,
        radius: 11,
        damage: baseDmg,
        isCrit: true,
        pierce: 99,
        aoeRadius: 90,
        knockback: 18,
        color: '#FEF08A',
        secondaryColor: '#FF6B1A',
        behavior: 'brahmastra',
        lifeMs: 1400,
        maxLifeMs: 1400,
        hitSet: new Set(),
        originX: st.playerX,
        originY: st.playerY,
      });
    }
  };

  useEffect(() => {
    if (externalDashTrigger > 0) triggerDash();
  }, [externalDashTrigger]);

  useEffect(() => {
    if (externalRamBaanTrigger > 0) triggerRamBaan();
  }, [externalRamBaanTrigger]);

  // Keyboard & Pointer Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      stateRef.current.keys[k] = true;
      if (k === ' ' || k === 'shift') {
        e.preventDefault();
        triggerDash();
      } else if (k === 'q' || k === 'e') {
        triggerRamBaan();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Main 60 FPS Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();
    const spriteCache = getSpriteCache();

    const handleResize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const spawnDamageNumber = (x: number, y: number, dmg: number, isCrit: boolean, customColor?: string) => {
      const st = stateRef.current;
      if (st.floatingTexts.length > 75) st.floatingTexts.shift();
      st.floatingTexts.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 12,
        vy: isCrit ? -1.9 : -1.3,
        text: isCrit ? `${dmg}!` : `${dmg}`,
        color: customColor || (isCrit ? '#FDE047' : '#FFFBEB'),
        isCrit,
        lifeMs: isCrit ? 720 : 520,
      });
    };

    const spawnParticles = (x: number, y: number, color: string, count = 6) => {
      const st = stateRef.current;
      for (let i = 0; i < count; i++) {
        if (st.particles.length > 220) st.particles.shift();
        const ang = Math.random() * Math.PI * 2;
        const spd = 1 + Math.random() * 3.8;
        st.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 3 + Math.floor(Math.random() * 4),
          color,
          lifeMs: 260 + Math.random() * 220,
          maxLifeMs: 480,
        });
      }
    };

    const damageEnemy = (enemy: ActiveEnemy, dmg: number, isCrit: boolean, knockback: number, srcX: number, srcY: number) => {
      const st = stateRef.current;
      const p = propsRef.current;
      enemy.hp -= dmg;
      enemy.hitFlash = 110;
      soundEngine.playHit(isCrit);
      spawnDamageNumber(enemy.x, enemy.y, dmg, isCrit);

      // Lifesteal roll
      if (p.stats.lifestealPct > 0 && Math.random() * 100 < p.stats.lifestealPct) {
        p.setHp((prev) => Math.min(p.stats.maxHp, prev + 1));
      }

      // Knockback
      if (knockback > 0 && enemy.def.role !== 'boss') {
        const dx = enemy.x - srcX;
        const dy = enemy.y - srcY;
        const dist = Math.hypot(dx, dy) || 1;
        const resist = enemy.def.role === 'tank' ? 0.35 : 1;
        enemy.x += (dx / dist) * knockback * resist;
        enemy.y += (dy / dist) * knockback * resist;
      }

      // Check death
      if (enemy.hp <= 0) {
        spawnParticles(enemy.x, enemy.y, enemy.def.color, enemy.def.role === 'boss' ? 28 : 8);
        p.onIncrementKills(1);

        // Charge Ram-Baan Ultimate
        st.ramBaanCharge = Math.min(100, st.ramBaanCharge + (enemy.def.role === 'boss' ? 35 : 2.2));
        p.onUpdateRamBaanCharge(st.ramBaanCharge);

        // Drop Punya Gem
        st.pickups.push({
          x: enemy.x,
          y: enemy.y,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          kind: 'punya',
          value: enemy.def.xpValue,
          magnetized: false,
        });

        // Drop Suvarna Gold Coin
        const goldRoll = Math.random();
        const goldThreshold = enemy.def.goldChance * (1 + p.stats.suvarnaLuck / 100);
        if (goldRoll < goldThreshold) {
          const coinCount = enemy.def.role === 'boss' ? 10 : enemy.def.role === 'illusionist' ? 3 : 1;
          for (let c = 0; c < coinCount; c++) {
            st.pickups.push({
              x: enemy.x + (Math.random() - 0.5) * 18,
              y: enemy.y + (Math.random() - 0.5) * 18,
              vx: (Math.random() - 0.5) * 3,
              vy: (Math.random() - 0.5) * 3,
              kind: 'gold',
              value: Math.round((3 + Math.floor(p.wave * 0.8)) * (1 + p.stats.suvarnaLuck / 200)),
              magnetized: false,
            });
          }
        }

        // Drop Sanjeevani Herb (4% chance or Boss)
        if (enemy.def.role === 'boss' || Math.random() < 0.038) {
          st.pickups.push({
            x: enemy.x,
            y: enemy.y,
            vx: 0,
            vy: 0,
            kind: 'heal',
            value: 18,
            magnetized: false,
          });
        }
      }
    };

    const update = (dtMs: number) => {
      const p = propsRef.current;
      const st = stateRef.current;
      if (p.paused) return;

      const waveCfg = WAVE_CONFIGS[Math.min(WAVE_CONFIGS.length - 1, p.wave - 1)];
      const waveDurationMs = waveCfg.durationSec * 1000;
      st.waveElapsedMs += dtMs;

      const remainingSec = Math.max(0, (waveDurationMs - st.waveElapsedMs) / 1000);
      p.onUpdateTimeRemaining(remainingSec);

      // Check Wave Completion
      if (st.waveElapsedMs >= waveDurationMs) {
        // Auto-collect remaining pickups on floor
        let bonusXp = 0;
        let bonusGold = 0;
        st.pickups.forEach((pk) => {
          if (pk.kind === 'punya') bonusXp += pk.value;
          if (pk.kind === 'gold') bonusGold += pk.value;
        });
        st.pickups = [];
        if (bonusXp > 0) p.onGainXp(bonusXp);
        if (bonusGold > 0) p.onGainGold(bonusGold);
        p.onWaveComplete();
        return;
      }

      // Timers
      if (st.invulnMs > 0) st.invulnMs -= dtMs;
      if (st.dashActiveMs > 0) st.dashActiveMs -= dtMs;
      if (st.dashCooldownMs > 0) {
        st.dashCooldownMs = Math.max(0, st.dashCooldownMs - dtMs);
        p.onUpdateDashCooldown(st.dashCooldownMs / 1350);
      } else {
        p.onUpdateDashCooldown(0);
      }
      if (st.screenShakeMs > 0) st.screenShakeMs -= dtMs;

      // Passive HP Regeneration
      if (p.stats.hpRegen > 0) {
        st.regenAccumulatorMs += dtMs;
        if (st.regenAccumulatorMs >= 1000) {
          st.regenAccumulatorMs -= 1000;
          p.setHp((prev) => Math.min(p.stats.maxHp, prev + p.stats.hpRegen));
        }
      }

      // Player Movement (Keyboard or Pointer)
      let moveX = 0;
      let moveY = 0;
      if (st.keys['w'] || st.keys['arrowup']) moveY -= 1;
      if (st.keys['s'] || st.keys['arrowdown']) moveY += 1;
      if (st.keys['a'] || st.keys['arrowleft']) moveX -= 1;
      if (st.keys['d'] || st.keys['arrowright']) moveX += 1;

      if (moveX === 0 && moveY === 0 && st.pointerActive && canvas) {
        const dx = st.pointerScreenX - canvas.width / 2;
        const dy = st.pointerScreenY - canvas.height / 2;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          moveX = dx / dist;
          moveY = dy / dist;
        }
      }

      if (moveX !== 0 || moveY !== 0) {
        const len = Math.hypot(moveX, moveY);
        moveX /= len;
        moveY /= len;
        st.dashDirX = moveX;
        st.dashDirY = moveY;
        if (moveX < -0.05) st.facingLeft = true;
        if (moveX > 0.05) st.facingLeft = false;
      }

      const basePixelsPerMs = 0.235 * (p.stats.moveSpeed / 100);
      const speedMult = st.dashActiveMs > 0 ? 3.1 : 1.0;

      if (st.dashActiveMs > 0) {
        st.playerX += st.dashDirX * basePixelsPerMs * speedMult * dtMs;
        st.playerY += st.dashDirY * basePixelsPerMs * speedMult * dtMs;
        if (Math.random() < 0.65) {
          st.afterimages.push({ x: st.playerX, y: st.playerY, lifeMs: 220 });
        }
      } else {
        st.playerX += moveX * basePixelsPerMs * dtMs;
        st.playerY += moveY * basePixelsPerMs * dtMs;
      }

      // Clamp Player inside Arena Walls
      const margin = 42;
      st.playerX = Math.max(margin, Math.min(WORLD_WIDTH - margin, st.playerX));
      st.playerY = Math.max(margin, Math.min(WORLD_HEIGHT - margin, st.playerY));

      // Lakshmana Rekha Passive Burning Aura
      if (p.stats.lakshmanaRekhaLevel > 0) {
        st.rekhaTickMs += dtMs;
        const rekhaRadius = 72 + p.stats.lakshmanaRekhaLevel * 18;
        if (st.rekhaTickMs >= 380) {
          st.rekhaTickMs = 0;
          const rekhaDmg = Math.round((9 + p.stats.lakshmanaRekhaLevel * 6) * (1 + p.stats.astraAoePct / 100));
          st.enemies.forEach((en) => {
            const d = Math.hypot(en.x - st.playerX, en.y - st.playerY);
            if (d <= rekhaRadius + en.def.radius) {
              damageEnemy(en, rekhaDmg, false, 6, st.playerX, st.playerY);
            }
          });
        }
      }

      // Boss Spawn Check
      if (waveCfg.bossId && !st.bossSpawned && st.waveElapsedMs >= 3500) {
        st.bossSpawned = true;
        const bossDef = ENEMIES.find((e) => e.id === waveCfg.bossId);
        if (bossDef) {
          const angle = Math.random() * Math.PI * 2;
          const sx = Math.max(90, Math.min(WORLD_WIDTH - 90, st.playerX + Math.cos(angle) * 340));
          const sy = Math.max(90, Math.min(WORLD_HEIGHT - 90, st.playerY + Math.sin(angle) * 340));
          st.telegraphs.push({ x: sx, y: sy, timerMs: 1400, def: bossDef });
        }
      }

      // Regular Demon Wave Spawning via Red Ground Telegraphs
      st.spawnTimerMs -= dtMs;
      if (st.spawnTimerMs <= 0 && st.enemies.length + st.telegraphs.length < waveCfg.maxActiveEnemies) {
        st.spawnTimerMs = waveCfg.spawnIntervalMs;
        const eligible = ENEMIES.filter((e) => e.role !== 'boss' && e.minWave <= p.wave);
        const count = p.wave >= 6 ? 3 : p.wave >= 3 ? 2 : 1;

        for (let i = 0; i < count; i++) {
          const chosen = eligible[Math.floor(Math.random() * eligible.length)];
          const angle = Math.random() * Math.PI * 2;
          const dist = 240 + Math.random() * 260;
          const sx = Math.max(60, Math.min(WORLD_WIDTH - 60, st.playerX + Math.cos(angle) * dist));
          const sy = Math.max(60, Math.min(WORLD_HEIGHT - 60, st.playerY + Math.sin(angle) * dist));
          st.telegraphs.push({
            x: sx,
            y: sy,
            timerMs: 1100,
            def: chosen,
          });
        }
      }

      // Update Spawn Telegraphs
      for (let i = st.telegraphs.length - 1; i >= 0; i--) {
        const tel = st.telegraphs[i];
        tel.timerMs -= dtMs;
        if (tel.timerMs <= 0) {
          const waveHpScale = 1 + (p.wave - 1) * 0.24;
          const maxHp = Math.round(tel.def.hp * waveHpScale);
          st.enemies.push({
            uid: st.nextEnemyUid++,
            def: tel.def,
            x: tel.x,
            y: tel.y,
            vx: 0,
            vy: 0,
            hp: maxHp,
            maxHp,
            hitFlash: 0,
            slowTimer: 0,
            rootTimer: 0,
            poisonTimer: 0,
            poisonDmg: 0,
            attackCooldown: 1200 + Math.random() * 800,
            bossPhaseTimer: 2600,
          });
          spawnParticles(tel.x, tel.y, tel.def.color, 6);
          st.telegraphs.splice(i, 1);
        }
      }

      // Update Orbital Weapons & Auto-Targeting
      const numWeapons = p.weapons.length;
      p.weapons.forEach((eq, idx) => {
        const baseOrbitAngle = (st.waveElapsedMs * 0.0018) + (idx * Math.PI * 2) / Math.max(1, numWeapons);
        eq.orbitAngle = baseOrbitAngle;
        const orbitRadius = 42;
        const wx = st.playerX + Math.cos(baseOrbitAngle) * orbitRadius;
        const wy = st.playerY + Math.sin(baseOrbitAngle) * orbitRadius;

        eq.cooldownTimer -= dtMs;
        if (eq.cooldownTimer <= 0 && st.enemies.length > 0) {
          const scaled = getScaledWeaponStats(eq.id, eq.tier, p.stats);
          const def = WEAPONS[eq.id];

          // Find nearest enemy within weapon range
          let nearest: ActiveEnemy | null = null;
          let minDist = scaled.range;
          for (const en of st.enemies) {
            const d = Math.hypot(en.x - wx, en.y - wy);
            if (d <= minDist) {
              minDist = d;
              nearest = en;
            }
          }

          if (nearest) {
            eq.cooldownTimer = scaled.cooldownMs;
            const aimAngle = Math.atan2(nearest.y - wy, nearest.x - wx);
            const isCrit = Math.random() * 100 < scaled.critChance;
            const finalDamage = isCrit ? Math.round(scaled.damage * 2.0) : scaled.damage;

            if (def.behavior === 'sword_sweep') {
              // Nandaka Khadga wide arc slash + projectile deflection!
              soundEngine.playSwordSlash();
              st.swordArcs.push({
                x: st.playerX,
                y: st.playerY,
                angle: aimAngle,
                radius: scaled.range,
                lifeMs: 220,
                maxLifeMs: 220,
              });

              // Damage enemies in arc
              st.enemies.forEach((en) => {
                const d = Math.hypot(en.x - st.playerX, en.y - st.playerY);
                if (d <= scaled.range + en.def.radius) {
                  const angToEn = Math.atan2(en.y - st.playerY, en.x - st.playerX);
                  let diff = Math.abs(angToEn - aimAngle);
                  if (diff > Math.PI) diff = Math.PI * 2 - diff;
                  if (diff <= 1.45) {
                    damageEnemy(en, finalDamage, isCrit, def.knockback, st.playerX, st.playerY);
                  }
                }
              });

              // Erase nearby enemy projectiles
              st.enemyProjectiles = st.enemyProjectiles.filter((ep) => {
                const d = Math.hypot(ep.x - st.playerX, ep.y - st.playerY);
                return d > scaled.range;
              });
            } else if (def.behavior === 'lightning') {
              // Indrastra Chain Lightning!
              soundEngine.playThunderAstra();
              const chainTargets: ActiveEnemy[] = [nearest];
              const maxJumps = 2 + eq.tier;
              let curr = nearest;

              for (let j = 0; j < maxJumps; j++) {
                let nextTarget: ActiveEnemy | null = null;
                let bestD = 150;
                for (const candidate of st.enemies) {
                  if (!chainTargets.includes(candidate) && candidate.hp > 0) {
                    const d = Math.hypot(candidate.x - curr.x, candidate.y - curr.y);
                    if (d < bestD) {
                      bestD = d;
                      nextTarget = candidate;
                    }
                  }
                }
                if (nextTarget) {
                  chainTargets.push(nextTarget);
                  curr = nextTarget;
                } else {
                  break;
                }
              }

              const pts = [{ x: wx, y: wy }];
              chainTargets.forEach((t, cIdx) => {
                pts.push({ x: t.x, y: t.y });
                const falloffDmg = Math.max(1, Math.round(finalDamage * Math.pow(0.85, cIdx)));
                damageEnemy(t, falloffDmg, isCrit, def.knockback, wx, wy);
              });

              st.lightningBolts.push({
                points: pts,
                color: def.color,
                lifeMs: 210,
              });
            } else {
              // Projectile-based weapons (Kodanda, Agneyastra, Varunastra, Vayuvyastra, Nagapasha, SuryaChakra, Brahmastra)
              if (def.id === 'agneyastra' || def.id === 'brahmastra') {
                soundEngine.playFireAstra();
              } else {
                soundEngine.playBowShot();
              }

              const count = scaled.projectiles;
              const spreadStep = count > 1 ? 0.16 : 0;
              const startSpread = -((count - 1) * spreadStep) / 2;

              for (let pIdx = 0; pIdx < count; pIdx++) {
                const a = aimAngle + startSpread + pIdx * spreadStep;
                st.projectiles.push({
                  x: wx,
                  y: wy,
                  vx: Math.cos(a) * def.projectileSpeed,
                  vy: Math.sin(a) * def.projectileSpeed,
                  radius: def.id === 'brahmastra' ? 12 : def.id === 'varunastra' ? 10 : 6,
                  damage: finalDamage,
                  isCrit,
                  pierce: scaled.pierce,
                  aoeRadius: scaled.aoeRadius,
                  knockback: def.knockback,
                  color: def.color,
                  secondaryColor: def.secondaryColor,
                  behavior: eq.id,
                  lifeMs: def.id === 'vayuvyastra' ? 1350 : 1100,
                  maxLifeMs: def.id === 'vayuvyastra' ? 1350 : 1100,
                  hitSet: new Set(),
                  originX: wx,
                  originY: wy,
                });
              }
            }
          }
        }
      });

      // Update Player Projectiles
      for (let i = st.projectiles.length - 1; i >= 0; i--) {
        const proj = st.projectiles[i];
        proj.lifeMs -= dtMs;
        if (proj.lifeMs <= 0) {
          st.projectiles.splice(i, 1);
          continue;
        }

        // Special flight behaviors
        if (proj.behavior === 'vayuvyastra') {
          // Boomerang wind vortex returns toward Shri Ram in second half of life
          if (proj.lifeMs < proj.maxLifeMs * 0.52) {
            const dx = st.playerX - proj.x;
            const dy = st.playerY - proj.y;
            const d = Math.hypot(dx, dy) || 1;
            proj.vx += (dx / d) * 0.55;
            proj.vy += (dy / d) * 0.55;
          }
        } else if (proj.behavior === 'nagapasha') {
          // Homing serpent seeks nearest enemy
          let target: ActiveEnemy | null = null;
          let minD = 220;
          for (const en of st.enemies) {
            if (!proj.hitSet.has(en.uid)) {
              const d = Math.hypot(en.x - proj.x, en.y - proj.y);
              if (d < minD) {
                minD = d;
                target = en;
              }
            }
          }
          if (target) {
            const desiredA = Math.atan2(target.y - proj.y, target.x - proj.x);
            const spd = Math.hypot(proj.vx, proj.vy);
            proj.vx = proj.vx * 0.85 + Math.cos(desiredA) * spd * 0.15;
            proj.vy = proj.vy * 0.85 + Math.sin(desiredA) * spd * 0.15;
          }
        }

        proj.x += proj.vx * (dtMs / 16.67);
        proj.y += proj.vy * (dtMs / 16.67);

        // Collision with Enemies
        let destroyed = false;
        for (let j = st.enemies.length - 1; j >= 0; j--) {
          const en = st.enemies[j];
          if (en.hp <= 0 || proj.hitSet.has(en.uid)) continue;
          const d = Math.hypot(en.x - proj.x, en.y - proj.y);
          if (d <= proj.radius + en.def.radius) {
            proj.hitSet.add(en.uid);
            damageEnemy(en, proj.damage, proj.isCrit, proj.knockback, proj.x, proj.y);

            // Weapon status effects
            if (proj.behavior === 'varunastra') {
              en.slowTimer = 2200;
            } else if (proj.behavior === 'nagapasha') {
              en.rootTimer = 950;
              en.poisonTimer = 3000;
              en.poisonDmg = Math.max(3, Math.round(proj.damage * 0.25));
            } else if (proj.behavior === 'agneyastra' || proj.behavior === 'brahmastra') {
              // AoE Explosion + Burning Ground Hazard
              const blastRadius = proj.aoeRadius || 68;
              spawnParticles(proj.x, proj.y, proj.color, proj.behavior === 'brahmastra' ? 20 : 10);
              if (proj.behavior === 'brahmastra') {
                st.screenShakeMs = 260;
                st.screenShakeIntensity = 7;
              }
              st.enemies.forEach((other) => {
                if (other.uid !== en.uid && other.hp > 0) {
                  const bd = Math.hypot(other.x - proj.x, other.y - proj.y);
                  if (bd <= blastRadius + other.def.radius) {
                    damageEnemy(other, Math.round(proj.damage * 0.75), proj.isCrit, proj.knockback, proj.x, proj.y);
                  }
                }
              });

              st.hazards.push({
                x: proj.x,
                y: proj.y,
                radius: blastRadius * 0.78,
                damagePerTick: Math.max(4, Math.round(proj.damage * 0.28)),
                lifeMs: 2400,
                tickTimerMs: 350,
                color: proj.color,
              });
            } else if (proj.behavior === 'suryachakra') {
              // Ricochet toward another nearby enemy
              const nextEn = st.enemies.find((o) => !proj.hitSet.has(o.uid) && o.hp > 0 && Math.hypot(o.x - proj.x, o.y - proj.y) < 220);
              if (nextEn) {
                const ra = Math.atan2(nextEn.y - proj.y, nextEn.x - proj.x);
                const spd = Math.hypot(proj.vx, proj.vy);
                proj.vx = Math.cos(ra) * spd;
                proj.vy = Math.sin(ra) * spd;
              }
            }

            if (proj.pierce <= 0) {
              destroyed = true;
              break;
            } else {
              proj.pierce--;
            }
          }
        }

        if (destroyed) {
          st.projectiles.splice(i, 1);
        }
      }

      // Update Ground Fire Hazards
      for (let i = st.hazards.length - 1; i >= 0; i--) {
        const h = st.hazards[i];
        h.lifeMs -= dtMs;
        h.tickTimerMs -= dtMs;
        if (h.tickTimerMs <= 0) {
          h.tickTimerMs = 420;
          st.enemies.forEach((en) => {
            if (en.hp > 0 && Math.hypot(en.x - h.x, en.y - h.y) <= h.radius + en.def.radius) {
              damageEnemy(en, h.damagePerTick, false, 0, h.x, h.y);
            }
          });
        }
        if (h.lifeMs <= 0) st.hazards.splice(i, 1);
      }

      // Update Active Enemies & Boss AI
      let activeBoss: ActiveEnemy | null = null;
      for (let i = st.enemies.length - 1; i >= 0; i--) {
        const en = st.enemies[i];
        if (en.hp <= 0) {
          st.enemies.splice(i, 1);
          continue;
        }
        if (en.def.role === 'boss') activeBoss = en;

        if (en.hitFlash > 0) en.hitFlash -= dtMs;
        if (en.slowTimer > 0) en.slowTimer -= dtMs;
        if (en.rootTimer > 0) en.rootTimer -= dtMs;
        if (en.poisonTimer > 0) {
          en.poisonTimer -= dtMs;
          if (Math.random() < 0.05) {
            damageEnemy(en, en.poisonDmg, false, 0, en.x, en.y);
          }
        }

        const dx = st.playerX - en.x;
        const dy = st.playerY - en.y;
        const dist = Math.hypot(dx, dy) || 1;

        if (en.rootTimer <= 0) {
          const slowMult = en.slowTimer > 0 ? 0.55 : 1.0;
          const spd = en.def.speed * slowMult * (dtMs / 16.67);

          if (en.def.role === 'ranged' && dist < 210) {
            // Ranged demons hold distance
            en.x -= (dx / dist) * spd * 0.5;
            en.y -= (dy / dist) * spd * 0.5;
          } else {
            en.x += (dx / dist) * spd;
            en.y += (dy / dist) * spd;
          }
        }

        // Ranged / Shaman / Boss Projectile Attacks
        if (en.def.role === 'ranged' || en.def.role === 'shaman' || en.def.role === 'boss') {
          en.attackCooldown -= dtMs;
          if (en.attackCooldown <= 0) {
            const aim = Math.atan2(dy, dx);
            if (en.def.role === 'ranged') {
              en.attackCooldown = 2100;
              st.enemyProjectiles.push({
                x: en.x,
                y: en.y,
                vx: Math.cos(aim) * 4.4,
                vy: Math.sin(aim) * 4.4,
                radius: 6,
                damage: en.def.damage,
                color: '#F43F5E',
                lifeMs: 2800,
              });
            } else if (en.def.role === 'shaman') {
              en.attackCooldown = 2700;
              for (let k = 0; k < 6; k++) {
                const a = aim + (k * Math.PI * 2) / 6;
                st.enemyProjectiles.push({
                  x: en.x,
                  y: en.y,
                  vx: Math.cos(a) * 3.8,
                  vy: Math.sin(a) * 3.8,
                  radius: 6,
                  damage: en.def.damage,
                  color: '#C084FC',
                  lifeMs: 2600,
                });
              }
            } else if (en.def.role === 'boss') {
              en.attackCooldown = en.def.id === 'boss_ravana' ? 1550 : 1950;
              const volley = en.def.id === 'boss_ravana' ? 10 : 6;
              for (let k = 0; k < volley; k++) {
                const a = aim + (k * Math.PI * 2) / volley;
                st.enemyProjectiles.push({
                  x: en.x,
                  y: en.y,
                  vx: Math.cos(a) * 5.1,
                  vy: Math.sin(a) * 5.1,
                  radius: 8,
                  damage: en.def.damage,
                  color: '#EF4444',
                  lifeMs: 3000,
                });
              }
            }
          }
        }

        // Player Contact Collision
        if (dist <= en.def.radius + 14 && st.invulnMs <= 0) {
          st.invulnMs = 520;
          const dodgeRoll = Math.random() * 100;
          if (dodgeRoll < Math.min(60, p.stats.dodge)) {
            spawnDamageNumber(st.playerX, st.playerY, 0, false, '#34D399');
            st.floatingTexts[st.floatingTexts.length - 1].text = 'DODGE!';
          } else {
            const mitigated = Math.max(1, Math.round(en.def.damage * (1 - Math.min(75, p.stats.armor) / 100)));
            soundEngine.playPlayerHurt();
            st.screenShakeMs = 180;
            st.screenShakeIntensity = 6;
            spawnDamageNumber(st.playerX, st.playerY, mitigated, true, '#EF4444');
            p.setHp((prev) => {
              const next = prev - mitigated;
              if (next <= 0) {
                p.onPlayerDefeated();
              }
              return Math.max(0, next);
            });
          }
        }
      }

      // Sync Boss HUD Info
      if (activeBoss) {
        p.onUpdateBossInfo({
          name: activeBoss.def.name,
          sanskritName: activeBoss.def.sanskritName,
          hp: activeBoss.hp,
          maxHp: activeBoss.maxHp,
        });
      } else {
        p.onUpdateBossInfo(null);
      }

      // Update Enemy Projectiles
      for (let i = st.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = st.enemyProjectiles[i];
        ep.lifeMs -= dtMs;
        ep.x += ep.vx * (dtMs / 16.67);
        ep.y += ep.vy * (dtMs / 16.67);

        if (Math.hypot(ep.x - st.playerX, ep.y - st.playerY) <= ep.radius + 12 && st.invulnMs <= 0) {
          st.invulnMs = 450;
          const dodgeRoll = Math.random() * 100;
          if (dodgeRoll < Math.min(60, p.stats.dodge)) {
            st.floatingTexts.push({
              x: st.playerX,
              y: st.playerY - 16,
              vy: -1.4,
              text: 'DODGE!',
              color: '#34D399',
              isCrit: false,
              lifeMs: 550,
            });
          } else {
            const mitigated = Math.max(1, Math.round(ep.damage * (1 - Math.min(75, p.stats.armor) / 100)));
            soundEngine.playPlayerHurt();
            spawnDamageNumber(st.playerX, st.playerY, mitigated, true, '#EF4444');
            p.setHp((prev) => {
              const next = prev - mitigated;
              if (next <= 0) p.onPlayerDefeated();
              return Math.max(0, next);
            });
          }
          st.enemyProjectiles.splice(i, 1);
          continue;
        }

        if (ep.lifeMs <= 0) st.enemyProjectiles.splice(i, 1);
      }

      // Update Pickups (Punya Gems, Suvarna Gold, Sanjeevani Herbs)
      for (let i = st.pickups.length - 1; i >= 0; i--) {
        const pk = st.pickups[i];
        const dx = st.playerX - pk.x;
        const dy = st.playerY - pk.y;
        const dist = Math.hypot(dx, dy) || 1;

        if (dist <= p.stats.punyaMagnet || pk.magnetized) {
          pk.magnetized = true;
          const pullSpd = 9.5 * (dtMs / 16.67);
          pk.x += (dx / dist) * pullSpd;
          pk.y += (dy / dist) * pullSpd;
        } else {
          pk.x += pk.vx;
          pk.y += pk.vy;
          pk.vx *= 0.92;
          pk.vy *= 0.92;
        }

        if (dist <= 22) {
          if (pk.kind === 'punya') {
            soundEngine.playPickupPunya();
            p.onGainXp(pk.value);
          } else if (pk.kind === 'gold') {
            soundEngine.playCoinBuy();
            p.onGainGold(pk.value);
          } else if (pk.kind === 'heal') {
            soundEngine.playPickupPunya();
            p.setHp((prev) => Math.min(p.stats.maxHp, prev + pk.value));
            st.floatingTexts.push({
              x: st.playerX,
              y: st.playerY - 18,
              vy: -1.4,
              text: `+${pk.value} SANJEEVANI`,
              color: '#34D399',
              isCrit: false,
              lifeMs: 650,
            });
          }
          st.pickups.splice(i, 1);
        }
      }

      // Update Particles, Floating Texts, Lightning, Sword Arcs, Afterimages
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const pt = st.particles[i];
        pt.lifeMs -= dtMs;
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.lifeMs <= 0) st.particles.splice(i, 1);
      }
      for (let i = st.floatingTexts.length - 1; i >= 0; i--) {
        const ft = st.floatingTexts[i];
        ft.lifeMs -= dtMs;
        ft.y += ft.vy;
        if (ft.lifeMs <= 0) st.floatingTexts.splice(i, 1);
      }
      for (let i = st.lightningBolts.length - 1; i >= 0; i--) {
        st.lightningBolts[i].lifeMs -= dtMs;
        if (st.lightningBolts[i].lifeMs <= 0) st.lightningBolts.splice(i, 1);
      }
      for (let i = st.swordArcs.length - 1; i >= 0; i--) {
        st.swordArcs[i].lifeMs -= dtMs;
        if (st.swordArcs[i].lifeMs <= 0) st.swordArcs.splice(i, 1);
      }
      for (let i = st.afterimages.length - 1; i >= 0; i--) {
        st.afterimages[i].lifeMs -= dtMs;
        if (st.afterimages[i].lifeMs <= 0) st.afterimages.splice(i, 1);
      }
    };

    const render = () => {
      const st = stateRef.current;
      const p = propsRef.current;
      ctx.imageSmoothingEnabled = false;

      // Clear Screen
      ctx.fillStyle = '#090612';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Camera centering on Shri Ram with screen shake
      let shakeX = 0;
      let shakeY = 0;
      if (st.screenShakeMs > 0) {
        shakeX = (Math.random() - 0.5) * st.screenShakeIntensity * 2;
        shakeY = (Math.random() - 0.5) * st.screenShakeIntensity * 2;
      }

      const camX = st.playerX - canvas.width / 2 + shakeX;
      const camY = st.playerY - canvas.height / 2 + shakeY;

      ctx.save();
      ctx.translate(-camX, -camY);

      // 1. Draw Arena Floor Grid & Temple Pavement
      ctx.fillStyle = '#120C20';
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      // Stone Tile Grid
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.065)';
      ctx.lineWidth = 2;
      const tileSize = 64;
      for (let x = 0; x <= WORLD_WIDTH; x += tileSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, WORLD_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= WORLD_HEIGHT; y += tileSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WORLD_WIDTH, y);
        ctx.stroke();
      }

      // Sacred Regions (Ayodhya, Dandakaranya, Panchavati, Kishkindha, Lanka)
      ARENA_REGIONS.forEach((rg) => {
        ctx.save();
        ctx.translate(rg.x, rg.y);

        // Soft ground wash so each region reads as distinct terrain
        ctx.fillStyle = rg.fill;
        ctx.beginPath();
        ctx.arc(0, 0, rg.radius, 0, Math.PI * 2);
        ctx.fill();

        // Concentric mandala rings
        ctx.strokeStyle = rg.stroke;
        for (let i = 1; i <= rg.rings; i++) {
          ctx.lineWidth = i === rg.rings ? 3 : 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, (rg.radius / rg.rings) * i, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Cardinal spokes for a chakra feel
        ctx.lineWidth = 1;
        ctx.strokeStyle = rg.stroke;
        for (let s = 0; s < 8; s++) {
          const a = (Math.PI * 2 * s) / 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (rg.radius * 0.42), Math.sin(a) * (rg.radius * 0.42));
          ctx.lineTo(Math.cos(a) * (rg.radius * 0.92), Math.sin(a) * (rg.radius * 0.92));
          ctx.stroke();
        }

        // Region name in world space
        ctx.font = '600 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = rg.stroke;
        ctx.fillText(rg.name.toUpperCase(), 0, rg.radius * 0.42);
        ctx.restore();
      });

      // Central Surya Mandala of Ayodhya
      ctx.save();
      ctx.translate(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Glowing Golden Lakshmana Rekha Arena Perimeter Wall
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 6;
      ctx.strokeRect(24, 24, WORLD_WIDTH - 48, WORLD_HEIGHT - 48);
      ctx.strokeStyle = 'rgba(255, 107, 26, 0.35)';
      ctx.lineWidth = 14;
      ctx.strokeRect(20, 20, WORLD_WIDTH - 40, WORLD_HEIGHT - 40);

      // 2. Ground Fire Hazards (Agneyastra / Brahmastra)
      st.hazards.forEach((h) => {
        const alpha = Math.min(0.45, h.lifeMs / 2400);
        ctx.fillStyle = `rgba(255, 107, 26, ${alpha})`;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // 3. Red Ground Spawn Telegraphs (Brotato-style warning markers)
      st.telegraphs.forEach((tel) => {
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.018);
        const r = tel.def.role === 'boss' ? 38 : 18;
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + pulse * 0.5})`;
        ctx.lineWidth = tel.def.role === 'boss' ? 3.5 : 2;
        ctx.beginPath();
        ctx.arc(tel.x, tel.y, r, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshair lines
        ctx.beginPath();
        ctx.moveTo(tel.x - r - 5, tel.y);
        ctx.lineTo(tel.x + r + 5, tel.y);
        ctx.moveTo(tel.x, tel.y - r - 5);
        ctx.lineTo(tel.x, tel.y + r + 5);
        ctx.stroke();
      });

      // 4. Pickups (Punya Gems, Suvarna Coins, Sanjeevani Drops)
      st.pickups.forEach((pk) => {
        const sp =
          pk.kind === 'punya'
            ? spriteCache.punyaGem
            : pk.kind === 'gold'
            ? spriteCache.suvarnaCoin
            : spriteCache.sanjeevaniDrop;
        ctx.drawImage(sp, pk.x - sp.width / 2, pk.y - sp.height / 2);
      });

      // 5. Lakshmana Rekha Player Aura
      if (p.stats.lakshmanaRekhaLevel > 0) {
        const rekhaR = 72 + p.stats.lakshmanaRekhaLevel * 18;
        ctx.strokeStyle = 'rgba(255, 107, 26, 0.65)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.arc(st.playerX, st.playerY, rekhaR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 6. Dash Afterimages
      st.afterimages.forEach((img) => {
        ctx.save();
        ctx.globalAlpha = (img.lifeMs / 220) * 0.45;
        ctx.drawImage(spriteCache.ramIdle1, img.x - 16, img.y - 16);
        ctx.restore();
      });

      // 7. Draw Shri Ram Sprite
      ctx.save();
      ctx.translate(st.playerX, st.playerY);
      // Radiant golden underfoot aura
      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 14, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      if (st.facingLeft) ctx.scale(-1, 1);
      const animFrame = Math.floor(performance.now() / 220) % 2;
      const ramSprite =
        st.invulnMs > 0 && Math.floor(performance.now() / 60) % 2 === 0
          ? spriteCache.ramWhiteHit
          : animFrame === 0
          ? spriteCache.ramIdle1
          : spriteCache.ramIdle2;
      ctx.drawImage(ramSprite, -ramSprite.width / 2, -ramSprite.height / 2);
      ctx.restore();

      // 8. Draw 6-Slot Orbital Weapons Floating Around Shri Ram
      p.weapons.forEach((eq) => {
        const wx = st.playerX + Math.cos(eq.orbitAngle) * 42;
        const wy = st.playerY + Math.sin(eq.orbitAngle) * 42;
        const wSprite = spriteCache.weapons[eq.id];
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(eq.orbitAngle + Math.PI / 2);
        ctx.drawImage(wSprite, -wSprite.width / 2, -wSprite.height / 2);
        ctx.restore();
      });

      // 9. Draw Enemies & Bosses
      const enemyFrame = Math.floor(performance.now() / 240) % 2;
      st.enemies.forEach((en) => {
        const pair = spriteCache.enemies[en.def.id] || spriteCache.enemies.kinkara;
        const sp = pair[enemyFrame];
        ctx.save();
        ctx.translate(en.x, en.y);
        if (en.x > st.playerX) ctx.scale(-1, 1);

        if (en.hitFlash > 0) {
          ctx.filter = 'brightness(250%)';
        } else if (en.slowTimer > 0) {
          ctx.filter = 'hue-rotate(170deg)';
        }
        ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
        ctx.restore();

        // Enemy HP Mini-Bar if damaged
        if (en.hp < en.maxHp && en.def.role !== 'boss') {
          const bw = 26;
          ctx.fillStyle = 'rgba(0,0,0,0.7)';
          ctx.fillRect(en.x - bw / 2, en.y - en.def.radius - 10, bw, 4);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(en.x - bw / 2, en.y - en.def.radius - 10, bw * (en.hp / en.maxHp), 4);
        }
      });

      // 10. Nandaka Sword Slash Arcs
      st.swordArcs.forEach((arc) => {
        ctx.save();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 8 * (arc.lifeMs / arc.maxLifeMs);
        ctx.beginPath();
        ctx.arc(arc.x, arc.y, arc.radius * 0.78, arc.angle - 1.25, arc.angle + 1.25);
        ctx.stroke();
        ctx.restore();
      });

      // 11. Indrastra Chain Lightning Bolts
      st.lightningBolts.forEach((bolt) => {
        ctx.save();
        ctx.strokeStyle = '#7DD3FC';
        ctx.lineWidth = 3;
        ctx.beginPath();
        bolt.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x + (Math.random() - 0.5) * 8, pt.y + (Math.random() - 0.5) * 8);
        });
        ctx.stroke();
        ctx.restore();
      });

      // 12. Player Projectiles
      st.projectiles.forEach((proj) => {
        ctx.save();
        ctx.translate(proj.x, proj.y);
        const angle = Math.atan2(proj.vy, proj.vx);
        ctx.rotate(angle);

        ctx.fillStyle = proj.color;
        if (proj.behavior === 'kodanda') {
          // Golden Arrow
          ctx.fillRect(-10, -2, 20, 4);
          ctx.fillStyle = '#FFFBEB';
          ctx.fillRect(6, -3, 5, 6);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = proj.secondaryColor;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      });

      // 13. Enemy Projectiles
      st.enemyProjectiles.forEach((ep) => {
        ctx.fillStyle = ep.color;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // 14. Pixel Particles
      st.particles.forEach((pt) => {
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      });

      // 15. Floating Damage Numbers & Combat Text
      st.floatingTexts.forEach((ft) => {
        ctx.font = ft.isCrit ? 'bold 14px "Press Start 2P", monospace' : 'bold 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#090612';
        ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      });

      ctx.restore();

      // ============ MINIMAP (screen space, after camera restore) ============
      // The battlefield is far larger than the viewport now, so a compass-style
      // minimap keeps the player oriented and shows where each sacred region is.
      {
        const mmW = 168;
        const mmH = Math.round((mmW * WORLD_HEIGHT) / WORLD_WIDTH);
        const mmX = canvas.width - mmW - 14;
        const mmY = canvas.height - mmH - 14;
        const sx = mmW / WORLD_WIDTH;
        const sy = mmH / WORLD_HEIGHT;

        ctx.save();
        // Frame
        ctx.fillStyle = 'rgba(9, 6, 18, 0.82)';
        ctx.fillRect(mmX, mmY, mmW, mmH);
        ctx.strokeStyle = 'rgba(236, 231, 217, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(mmX, mmY, mmW, mmH);

        // Sacred regions as faint discs
        ARENA_REGIONS.forEach((rg) => {
          ctx.beginPath();
          ctx.arc(mmX + rg.x * sx, mmY + rg.y * sy, rg.radius * sx, 0, Math.PI * 2);
          ctx.strokeStyle = rg.stroke;
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Enemies as small dots
        ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
        st.enemies.forEach((en) => {
          ctx.fillRect(mmX + en.x * sx - 1, mmY + en.y * sy - 1, 2, 2);
        });

        // Boss as a brighter, larger marker
        st.enemies.forEach((en) => {
          if (en.def.role !== 'boss') return;
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(mmX + en.x * sx - 2.5, mmY + en.y * sy - 2.5, 5, 5);
        });

        // Player marker
        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.arc(mmX + st.playerX * sx, mmY + st.playerY * sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#090612';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(45, now - lastTime);
      lastTime = now;
      update(dt);
      render();
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onMouseDown={(e) => {
        stateRef.current.pointerActive = true;
        stateRef.current.pointerScreenX = e.clientX;
        stateRef.current.pointerScreenY = e.clientY;
      }}
      onMouseMove={(e) => {
        if (stateRef.current.pointerActive) {
          stateRef.current.pointerScreenX = e.clientX;
          stateRef.current.pointerScreenY = e.clientY;
        }
      }}
      onMouseUp={() => {
        stateRef.current.pointerActive = false;
      }}
      onTouchStart={(e) => {
        if (e.touches[0]) {
          stateRef.current.pointerActive = true;
          stateRef.current.pointerScreenX = e.touches[0].clientX;
          stateRef.current.pointerScreenY = e.touches[0].clientY;
        }
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          stateRef.current.pointerScreenX = e.touches[0].clientX;
          stateRef.current.pointerScreenY = e.touches[0].clientY;
        }
      }}
      onTouchEnd={() => {
        stateRef.current.pointerActive = false;
      }}
      className="fixed inset-0 z-0 block cursor-crosshair"
    />
  );
};
