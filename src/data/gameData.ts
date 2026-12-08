export type WeaponClass = 'Dhanurvidya' | 'Deva-Astra' | 'Gupt-Shastra';

export type WeaponId =
  | 'kodanda'
  | 'agneyastra'
  | 'varunastra'
  | 'vayuvyastra'
  | 'nagapasha'
  | 'nandaka'
  | 'indrastra'
  | 'suryachakra'
  | 'brahmastra'
  | 'hanumandanda'
  | 'sharanga';

export interface WeaponDefinition {
  id: WeaponId;
  name: string;
  sanskritName: string;
  deity: string;
  classes: WeaponClass[];
  description: string;
  specialEffect: string;
  baseCost: number;
  baseDamage: number;
  cooldownMs: number;
  range: number;
  projectileSpeed: number;
  pierce: number;
  projectiles: number;
  aoeRadius: number;
  knockback: number;
  critBonus: number;
  color: string;
  secondaryColor: string;
  behavior: 'arrow' | 'fireball' | 'frostcone' | 'vortex' | 'homing_serpent' | 'sword_sweep' | 'lightning' | 'orbit_disc' | 'cosmic_nuke';
}

export interface EquippedWeapon {
  uid: string;
  id: WeaponId;
  tier: 1 | 2 | 3 | 4; // 1=Common, 2=Uncommon, 3=Rare, 4=Mythic/Divya
  cooldownTimer: number;
  orbitAngle: number;
  totalDamageDealt: number;
}

export interface PlayerStats {
  maxHp: number;
  hpRegen: number; // HP per second
  armor: number; // Flat damage mitigation %
  dodge: number; // % chance to negate hit (capped at 60%)
  moveSpeed: number; // Multiplier, base 100
  damagePct: number; // % bonus to all weapons
  astraAoePct: number; // % bonus to Deva-Astra damage & explosion size
  attackSpeedPct: number; // % faster attack rate
  critChance: number; // % chance for 2x damage
  rangePct: number; // % extra range
  punyaMagnet: number; // Pickup radius in pixels
  suvarnaLuck: number; // % extra gold & shop luck
  lifestealPct: number; // % chance on hit to heal 1 HP
  extraProjectiles: number; // Bonus projectiles for ranged weapons
  lakshmanaRekhaLevel: number; // Passive burning holy ring around Shri Ram
}

export interface AvatarDefinition {
  id: string;
  name: string;
  sanskritTitle: string;
  subtitle: string;
  description: string;
  startingWeapons: { id: WeaponId; tier: 1 | 2 }[];
  statModifiers: Partial<PlayerStats>;
  accentColor: string;
}

export interface RelicItem {
  id: string;
  name: string;
  sanskritName: string;
  tier: 1 | 2 | 3 | 4;
  cost: number;
  description: string;
  lore: string;
  stats: Partial<PlayerStats>;
  iconType: 'anklet' | 'armor' | 'herb' | 'ring' | 'quiver' | 'feather' | 'jewel' | 'rekha' | 'conch' | 'fruit';
}

export interface EnemyDefinition {
  id: string;
  name: string;
  sanskritName: string;
  role: 'swarm' | 'charger' | 'ranged' | 'tank' | 'illusionist' | 'shaman' | 'boss';
  hp: number;
  speed: number;
  damage: number;
  radius: number;
  xpValue: number;
  goldChance: number;
  color: string;
  secondaryColor: string;
  description: string;
  minWave: number;
}

export const TIER_NAMES: Record<1 | 2 | 3 | 4, string> = {
  1: 'Prathama (I)',
  2: 'Madhyama (II)',
  3: 'Uttama (III)',
  4: 'Divya-Siddha (IV)',
};

export const TIER_COLORS: Record<1 | 2 | 3 | 4, { border: string; bg: string; text: string; glow: string }> = {
  1: { border: '#94A3B8', bg: 'rgba(148, 163, 184, 0.12)', text: '#E2E8F0', glow: 'rgba(148,163,184,0.25)' },
  2: { border: '#10B981', bg: 'rgba(16, 185, 129, 0.14)', text: '#34D399', glow: 'rgba(16,185,129,0.35)' },
  3: { border: '#38BDF8', bg: 'rgba(56, 189, 248, 0.16)', text: '#7DD3FC', glow: 'rgba(56,189,248,0.4)' },
  4: { border: '#F59E0B', bg: 'rgba(245, 158, 11, 0.22)', text: '#FDE047', glow: 'rgba(245,158,11,0.6)' },
};

export const WEAPON_SYNERGIES: Record<WeaponClass, {
  name: string;
  description: string;
  bonuses: { count: number; label: string; apply: (stats: PlayerStats) => void }[];
}> = {
  'Dhanurvidya': {
    name: 'Dhanurvidya (Master Archery)',
    description: 'Sacred science of the bow taught by Sage Vishwamitra.',
    bonuses: [
      { count: 2, label: '+18% Attack Speed & +15% Range', apply: (s) => { s.attackSpeedPct += 18; s.rangePct += 15; } },
      { count: 4, label: '+40% Attack Speed & +30% Range', apply: (s) => { s.attackSpeedPct += 22; s.rangePct += 15; } },
      { count: 6, label: '+70% Attack Speed & +1 Extra Arrow', apply: (s) => { s.attackSpeedPct += 30; s.extraProjectiles += 1; } },
    ],
  },
  'Deva-Astra': {
    name: 'Deva-Astra (Celestial Invocations)',
    description: 'Elemental weapons blessed by the Vedic Devas.',
    bonuses: [
      { count: 2, label: '+20% Astra AoE & Elemental Damage', apply: (s) => { s.astraAoePct += 20; s.damagePct += 10; } },
      { count: 4, label: '+45% Astra AoE & +3 HP Regen/s', apply: (s) => { s.astraAoePct += 25; s.hpRegen += 3; } },
      { count: 6, label: '+85% Astra AoE & Divya Overcharge', apply: (s) => { s.astraAoePct += 40; s.damagePct += 25; } },
    ],
  },
  'Gupt-Shastra': {
    name: 'Gupt-Shastra (Divine Blades & Chakras)',
    description: 'Lethal close-quarters & seeking celestial armaments.',
    bonuses: [
      { count: 2, label: '+12% Crit Chance & +8% Move Speed', apply: (s) => { s.critChance += 12; s.moveSpeed += 8; } },
      { count: 4, label: '+28% Crit Chance & +10% Dodge', apply: (s) => { s.critChance += 16; s.dodge += 10; } },
      { count: 6, label: '+50% Crit Chance & +8% Lifesteal', apply: (s) => { s.critChance += 22; s.lifestealPct += 8; } },
    ],
  },
};

export const WEAPONS: Record<WeaponId, WeaponDefinition> = {
  kodanda: {
    id: 'kodanda',
    name: 'Kodanda Bow',
    sanskritName: 'कोदण्ड धनुष',
    deity: 'Shri Ram (Surya Vamsha)',
    classes: ['Dhanurvidya'],
    description: 'Shri Ram’s signature unbreakable bow. Rapidly looses razor-sharp golden arrows that pierce through Rakshasa ranks.',
    specialEffect: 'High fire rate & pierces multiple enemies in a line.',
    baseCost: 22,
    baseDamage: 16,
    cooldownMs: 480,
    range: 340,
    projectileSpeed: 9.8,
    pierce: 2,
    projectiles: 1,
    aoeRadius: 0,
    knockback: 4,
    critBonus: 8,
    color: '#FDE047',
    secondaryColor: '#F59E0B',
    behavior: 'arrow',
  },
  agneyastra: {
    id: 'agneyastra',
    name: 'Agneyastra',
    sanskritName: 'आग्नेयास्त्र',
    deity: 'Agni Deva (Lord of Fire)',
    classes: ['Deva-Astra', 'Dhanurvidya'],
    description: 'Blazing solar missile that detonates on impact, leaving a sacred Agni fire pit that scorches all nearby demons.',
    specialEffect: 'Explodes on hit & creates burning ground patches.',
    baseCost: 30,
    baseDamage: 24,
    cooldownMs: 920,
    range: 310,
    projectileSpeed: 7.4,
    pierce: 0,
    projectiles: 1,
    aoeRadius: 68,
    knockback: 7,
    critBonus: 5,
    color: '#FF6B1A',
    secondaryColor: '#EF4444',
    behavior: 'fireball',
  },
  varunastra: {
    id: 'varunastra',
    name: 'Varunastra',
    sanskritName: 'वरुणास्त्र',
    deity: 'Varuna Deva (Lord of Oceans)',
    classes: ['Deva-Astra'],
    description: 'Unleashes a high-pressure crescent wave of celestial waters that chills and slows demon movement by 45%.',
    specialEffect: 'Wide hydro-crescent wave that slows & pierces swarms.',
    baseCost: 28,
    baseDamage: 18,
    cooldownMs: 740,
    range: 265,
    projectileSpeed: 7.2,
    pierce: 4,
    projectiles: 1,
    aoeRadius: 36,
    knockback: 6,
    critBonus: 5,
    color: '#38BDF8',
    secondaryColor: '#0284C7',
    behavior: 'frostcone',
  },
  vayuvyastra: {
    id: 'vayuvyastra',
    name: 'Vayuvyastra',
    sanskritName: 'वायव्यास्त्र',
    deity: 'Vayu Deva (Lord of Winds)',
    classes: ['Deva-Astra', 'Dhanurvidya'],
    description: 'Launches an emerald tempest vortex that spirals outward and boomerangs back, hurling demons away from Shri Ram.',
    specialEffect: 'Boomerang cyclone with heavy knockback & infinite pierce.',
    baseCost: 28,
    baseDamage: 15,
    cooldownMs: 820,
    range: 280,
    projectileSpeed: 6.8,
    pierce: 99,
    projectiles: 1,
    aoeRadius: 44,
    knockback: 14,
    critBonus: 10,
    color: '#34D399',
    secondaryColor: '#10B981',
    behavior: 'vortex',
  },
  nagapasha: {
    id: 'nagapasha',
    name: 'Nagapasha',
    sanskritName: 'नागपाश',
    deity: 'Vasuki & Naga Devas',
    classes: ['Gupt-Shastra', 'Dhanurvidya'],
    description: 'Fires living emerald serpent-arrows that aggressively home in on demons, binding them and injecting lethal venom.',
    specialEffect: 'Homing projectiles that root enemies & inflict poison.',
    baseCost: 32,
    baseDamage: 21,
    cooldownMs: 690,
    range: 360,
    projectileSpeed: 8.2,
    pierce: 1,
    projectiles: 2,
    aoeRadius: 0,
    knockback: 2,
    critBonus: 14,
    color: '#10B981',
    secondaryColor: '#A3E635',
    behavior: 'homing_serpent',
  },
  nandaka: {
    id: 'nandaka',
    name: 'Nandaka Khadga',
    sanskritName: 'नन्दक खड्ग',
    deity: 'Lord Vishnu (Sword of Truth)',
    classes: ['Gupt-Shastra'],
    description: 'Sacred golden broadsword that sweeps in a huge 160° arc around Shri Ram, cleaving hordes and destroying enemy arrows.',
    specialEffect: 'Wide melee arc that erases enemy projectiles & crits often.',
    baseCost: 25,
    baseDamage: 28,
    cooldownMs: 620,
    range: 128,
    projectileSpeed: 12,
    pierce: 99,
    projectiles: 1,
    aoeRadius: 85,
    knockback: 12,
    critBonus: 18,
    color: '#FDE047',
    secondaryColor: '#FFFBEB',
    behavior: 'sword_sweep',
  },
  indrastra: {
    id: 'indrastra',
    name: 'Indrastra Vajra',
    sanskritName: 'इन्द्रास्त्र वज्र',
    deity: 'Indra Deva (King of Heaven)',
    classes: ['Deva-Astra'],
    description: 'Strikes the highest-threat Rakshasa with instant sky-lightning that chains across up to 5 nearby demons.',
    specialEffect: 'Instant chain-lightning with high crit multiplier.',
    baseCost: 36,
    baseDamage: 30,
    cooldownMs: 960,
    range: 350,
    projectileSpeed: 16,
    pierce: 4,
    projectiles: 1,
    aoeRadius: 95,
    knockback: 5,
    critBonus: 15,
    color: '#60A5FA',
    secondaryColor: '#E0F2FE',
    behavior: 'lightning',
  },
  suryachakra: {
    id: 'suryachakra',
    name: 'Surya-Chakra',
    sanskritName: 'सूर्य चक्र',
    deity: 'Surya Narayana (Solar Discus)',
    classes: ['Gupt-Shastra', 'Deva-Astra'],
    description: 'Spinning serrated solar discus that ricochets between Rakshasa targets, slicing through heavy armor.',
    specialEffect: 'Ricochets between enemies up to 4 times per throw.',
    baseCost: 34,
    baseDamage: 22,
    cooldownMs: 760,
    range: 300,
    projectileSpeed: 8.6,
    pierce: 4,
    projectiles: 1,
    aoeRadius: 32,
    knockback: 6,
    critBonus: 16,
    color: '#F59E0B',
    secondaryColor: '#FEF08A',
    behavior: 'orbit_disc',
  },
  brahmastra: {
    id: 'brahmastra',
    name: 'Brahmastra',
    sanskritName: 'ब्रह्मास्त्र',
    deity: 'Lord Brahma (The Creator)',
    classes: ['Deva-Astra', 'Dhanurvidya', 'Gupt-Shastra'],
    description: 'The supreme celestial weapon. Launches a radiant golden lotus mandala that triggers a cataclysmic solar shockwave.',
    specialEffect: 'Massive screen-shaking AoE blast & counts toward ALL synergies!',
    baseCost: 58,
    baseDamage: 72,
    cooldownMs: 2100,
    range: 380,
    projectileSpeed: 6.2,
    pierce: 99,
    projectiles: 1,
    aoeRadius: 145,
    knockback: 22,
    critBonus: 20,
    color: '#FEF08A',
    secondaryColor: '#FF6B1A',
    behavior: 'cosmic_nuke',
  },
  hanumandanda: {
    id: 'hanumandanda',
    name: 'Hanumad Danda',
    sanskritName: 'हनुमद् दण्ड',
    deity: 'Hanuman (Son of Vayu)',
    classes: ['Gupt-Shastra'],
    description: 'A fragment of the gada Hanuman carried across the ocean to Lanka. Swings in a wide arc, staggering everything in front of Shri Ram.',
    specialEffect: 'Wide melee arc with heavy knockback — excellent crowd control.',
    baseCost: 26,
    baseDamage: 30,
    cooldownMs: 620,
    range: 132,
    projectileSpeed: 0,
    pierce: 99,
    projectiles: 1,
    aoeRadius: 0,
    knockback: 18,
    critBonus: 6,
    color: '#FBBF24',
    secondaryColor: '#DC2626',
    behavior: 'sword_sweep',
  },
  sharanga: {
    id: 'sharanga',
    name: 'Sharanga',
    sanskritName: 'शारङ्ग धनुष',
    deity: 'Vishnu (Eternal Preserver)',
    classes: ['Dhanurvidya', 'Deva-Astra'],
    description: 'The celestial bow of Vishnu himself, strung with a beam of pure light. Each loosing splits into a fan of three radiant shafts.',
    specialEffect: 'Fires a 3-arrow fan that pierces and carries divine radiance.',
    baseCost: 34,
    baseDamage: 21,
    cooldownMs: 700,
    range: 400,
    projectileSpeed: 10.4,
    pierce: 3,
    projectiles: 3,
    aoeRadius: 0,
    knockback: 5,
    critBonus: 10,
    color: '#A78BFA',
    secondaryColor: '#FDE047',
    behavior: 'arrow',
  },
};

export const AVATARS: AvatarDefinition[] = [
  {
    id: 'kousalya_nandana',
    name: 'Kodanda-Dhari Ram',
    sanskritTitle: 'कोदण्डधारी श्रीराम',
    subtitle: 'Balanced Master Archer of Ayodhya',
    description: 'Excels with all bows and Astras. High fire rate, swift footwork, and widened Punya collection aura.',
    startingWeapons: [
      { id: 'kodanda', tier: 1 },
      { id: 'kodanda', tier: 1 },
    ],
    statModifiers: {
      attackSpeedPct: 15,
      moveSpeed: 108,
      punyaMagnet: 135,
      critChance: 10,
    },
    accentColor: '#F59E0B',
  },
  {
    id: 'vishwamitra_shishya',
    name: 'Siddha-Astra Rishi-Vira',
    sanskritTitle: 'सिद्धास्त्र ऋषि-वीर',
    subtitle: 'Wielder of Vishwamitra’s Celestial Astras',
    description: 'Begins with Agneyastra and Varunastra. +30% Elemental Astra explosion radius and damage.',
    startingWeapons: [
      { id: 'agneyastra', tier: 1 },
      { id: 'varunastra', tier: 1 },
    ],
    statModifiers: {
      astraAoePct: 30,
      damagePct: 12,
      rangePct: 15,
      maxHp: 95,
    },
    accentColor: '#FF6B1A',
  },
  {
    id: 'janasthana_slayer',
    name: 'Rakshasa-Mardana Vira',
    sanskritTitle: 'राक्षस-मर्दन वीर',
    subtitle: 'Vanquisher of the 14,000 Demons of Janasthana',
    description: 'Starts with Nandaka Broadsword & Surya-Chakra. Heavy armor, +35 Max HP, and passive Lakshmana Rekha aura.',
    startingWeapons: [
      { id: 'nandaka', tier: 1 },
      { id: 'suryachakra', tier: 1 },
    ],
    statModifiers: {
      maxHp: 135,
      armor: 12,
      lifestealPct: 4,
      lakshmanaRekhaLevel: 1,
    },
    accentColor: '#38BDF8',
  },
  {
    id: 'dharma_chakravarti',
    name: 'Maryada Purushottama',
    sanskritTitle: 'मर्यादा पुरुषोत्तम',
    subtitle: 'Ascetic Sovereign of Supreme Dharma',
    description: 'Starts with Indrastra & Nagapasha. +35% Suvarna Gold & Punya Luck, +18% Dodge, and rapid Prana regeneration.',
    startingWeapons: [
      { id: 'indrastra', tier: 1 },
      { id: 'nagapasha', tier: 1 },
    ],
    statModifiers: {
      suvarnaLuck: 35,
      dodge: 18,
      hpRegen: 3,
      critChance: 15,
    },
    accentColor: '#10B981',
  },
];

export const RELIC_ITEMS: RelicItem[] = [
  {
    id: 'hanuman_anklet',
    name: 'Hanuman’s Vayu-Anklet',
    sanskritName: 'हनुमत् वायु-नूपुर',
    tier: 1,
    cost: 20,
    description: '+10% Move Speed & +8% Dodge Chance.',
    lore: 'Forged with the blessing of Maruta; grants wind-borne agility.',
    stats: { moveSpeed: 10, dodge: 8 },
    iconType: 'anklet',
  },
  {
    id: 'surya_kavacha',
    name: 'Surya-Vamsha Kavacha',
    sanskritName: 'सूर्यवंश कवच',
    tier: 2,
    cost: 28,
    description: '+25 Max Prana (HP) & +8 Armor.',
    lore: 'Radiant solar breastplate of the Ikshvaku dynasty.',
    stats: { maxHp: 25, armor: 8 },
    iconType: 'armor',
  },
  {
    id: 'sanjeevani_booti',
    name: 'Sanjeevani Herb',
    sanskritName: 'संजीवनी बूटी',
    tier: 2,
    cost: 30,
    description: '+3.5 HP Regen/sec & +3% Lifesteal.',
    lore: 'Bioluminescent Himalayan herb carried by Hanuman from Dronagiri.',
    stats: { hpRegen: 3.5, lifestealPct: 3 },
    iconType: 'herb',
  },
  {
    id: 'agastya_quiver',
    name: 'Agastya’s Akshaya Tunira',
    sanskritName: 'अगस्त्य अक्षय तूणीर',
    tier: 3,
    cost: 46,
    description: '+1 Extra Projectile to all weapons & +15% Attack Speed.',
    lore: 'The inexhaustible quiver gifted by Sage Agastya in Dandakaranya.',
    stats: { extraProjectiles: 1, attackSpeedPct: 15 },
    iconType: 'quiver',
  },
  {
    id: 'lakshmana_rekha',
    name: 'Lakshmana Rekha Ring',
    sanskritName: 'लक्ष्मण रेखा वलय',
    tier: 2,
    cost: 34,
    description: 'Summons or upgrades a burning sacred circle around Shri Ram that scorches approaching demons.',
    lore: 'No Rakshasa may cross the boundary of sacred Vedic fire unharmed.',
    stats: { lakshmanaRekhaLevel: 1, astraAoePct: 12 },
    iconType: 'rekha',
  },
  {
    id: 'sita_chudamani',
    name: 'Sita’s Chudamani Crest',
    sanskritName: 'सीता चूडामणि',
    tier: 3,
    cost: 38,
    description: '+55 Punya Magnet Radius, +25% Suvarna Luck & +12% Crit Chance.',
    lore: 'Divine crest-jewel of Mata Janaki that illuminates the darkness of Lanka.',
    stats: { punyaMagnet: 55, suvarnaLuck: 25, critChance: 12 },
    iconType: 'jewel',
  },
  {
    id: 'pinaka_fragment',
    name: 'Pinaka Bowstring Shard',
    sanskritName: 'पिनाक प्रत्यञ्चा',
    tier: 3,
    cost: 42,
    description: '+24% All Damage & +15% Crit Chance.',
    lore: 'Remnant of Lord Shiva’s mighty bow broken by Shri Ram in Mithila.',
    stats: { damagePct: 24, critChance: 15 },
    iconType: 'ring',
  },
  {
    id: 'garuda_feather',
    name: 'Garuda’s Golden Plume',
    sanskritName: 'गरुड़ सुवर्ण पंख',
    tier: 2,
    cost: 26,
    description: '+18% Attack Speed, +12% Move Speed & +6% Dodge.',
    lore: 'Shatters serpent binds and accelerates every arrow loose.',
    stats: { attackSpeedPct: 18, moveSpeed: 12, dodge: 6 },
    iconType: 'feather',
  },
  {
    id: 'shabri_berries',
    name: 'Shabri’s Sacred Berries',
    sanskritName: 'शबरी के बेर',
    tier: 1,
    cost: 18,
    description: '+20 Max HP, +2 HP Regen/sec & +10% Suvarna Luck.',
    lore: 'Offered with pure devotion at Pampa Sarovar; restores spirit and vigor.',
    stats: { maxHp: 20, hpRegen: 2, suvarnaLuck: 10 },
    iconType: 'fruit',
  },
  {
    id: 'panchajanya_shankha',
    name: 'Vijaya Shankha Warhorn',
    sanskritName: 'विजय शंख',
    tier: 4,
    cost: 55,
    description: '+30% Damage, +30% Astra AoE & +20% Attack Speed.',
    lore: 'Its cosmic resonance strikes terror into the hearts of Lanka’s legions.',
    stats: { damagePct: 30, astraAoePct: 30, attackSpeedPct: 20 },
    iconType: 'conch',
  },
  {
    id: 'hanuman_gada',
    name: 'Hanuman’s Gada Shard',
    sanskritName: 'हनुमद् गदा खण्ड',
    tier: 3,
    cost: 42,
    description: '+25% Damage, +15% Attack Speed & +8% Crit Chance.',
    lore: 'A splinter of the mace that shattered Aksha Kumar in the halls of Lanka.',
    stats: { damagePct: 25, attackSpeedPct: 15, critChance: 8 },
    iconType: 'jewel',
  },
  {
    id: 'sugriva_crown',
    name: 'Sugriva’s Vanara Crown',
    sanskritName: 'सुग्रीव मुकुट',
    tier: 2,
    cost: 30,
    description: '+18% Move Speed, +10% Dodge & +12% Suvarna Luck.',
    lore: 'Kin to the wind, the Vanara king was never caught flat-footed.',
    stats: { moveSpeed: 18, dodge: 10, suvarnaLuck: 12 },
    iconType: 'jewel',
  },
  {
    id: 'jambavan_ring',
    name: 'Jambavan’s Ancient Ring',
    sanskritName: 'जाम्बवान मुद्रिका',
    tier: 3,
    cost: 44,
    description: '+60 Max HP, +6% Armor & +3 HP Regen/sec.',
    lore: 'The bear-king who lived through the ages lends his endurance.',
    stats: { maxHp: 60, armor: 6, hpRegen: 3 },
    iconType: 'ring',
  },
  {
    id: 'vibhishana_counsel',
    name: 'Vibhishana’s Counsel',
    sanskritName: 'विभीषण मंत्र',
    tier: 4,
    cost: 58,
    description: '+2 Extra Projectiles, +20% Range & +25% Attack Speed.',
    lore: 'The one righteous voice in Lanka knew exactly where to strike.',
    stats: { extraProjectiles: 2, rangePct: 20, attackSpeedPct: 25 },
    iconType: 'feather',
  },
];

export const ENEMIES: EnemyDefinition[] = [
  {
    id: 'kinkara',
    name: 'Kinkara Imp',
    sanskritName: 'किंकर राक्षस',
    role: 'swarm',
    hp: 26,
    speed: 1.95,
    damage: 8,
    radius: 11,
    xpValue: 5,
    goldChance: 0.32,
    color: '#A855F7',
    secondaryColor: '#EF4444',
    description: 'Frenzied vanguard demon of Lanka that swarms in dense packs.',
    minWave: 1,
  },
  {
    id: 'pisacha',
    name: 'Dandaka Pisacha',
    sanskritName: 'दण्डक पिशाच',
    role: 'charger',
    hp: 38,
    speed: 2.55,
    damage: 11,
    radius: 12,
    xpValue: 7,
    goldChance: 0.38,
    color: '#EC4899',
    secondaryColor: '#F43F5E',
    description: 'Swift shadow-fiend of the dark forest that lunges rapidly.',
    minWave: 1,
  },
  {
    id: 'mayavi_archer',
    name: 'Mayavi Dhanurdhar',
    sanskritName: 'मायावी धनुर्धर',
    role: 'ranged',
    hp: 42,
    speed: 1.45,
    damage: 12,
    radius: 13,
    xpValue: 9,
    goldChance: 0.45,
    color: '#F43F5E',
    secondaryColor: '#FDE047',
    description: 'Sorcerer-archer who maintains distance and fires dark crimson Maya orbs.',
    minWave: 2,
  },
  {
    id: 'subahu_brute',
    name: 'Subahu Iron-Brute',
    sanskritName: 'सुबाहु दैत्य',
    role: 'tank',
    hp: 115,
    speed: 1.25,
    damage: 18,
    radius: 18,
    xpValue: 18,
    goldChance: 0.65,
    color: '#7C3AED',
    secondaryColor: '#F59E0B',
    description: 'Colossal armored demon desecrator of Yajnas with massive vitality.',
    minWave: 3,
  },
  {
    id: 'maricha_stag',
    name: 'Maricha Illusionist',
    sanskritName: 'स्वर्ण-मृग मारीच',
    role: 'illusionist',
    hp: 65,
    speed: 2.85,
    damage: 13,
    radius: 13,
    xpValue: 22,
    goldChance: 0.95,
    color: '#FACC15',
    secondaryColor: '#A855F7',
    description: 'Shapeshifting golden demon who darts across the battlefield and drops rich Suvarna gold.',
    minWave: 3,
  },
  {
    id: 'tataka_shaman',
    name: 'Tataka’s Sorcerer',
    sanskritName: 'ताड़का मायावी',
    role: 'shaman',
    hp: 95,
    speed: 1.4,
    damage: 15,
    radius: 15,
    xpValue: 20,
    goldChance: 0.55,
    color: '#C084FC',
    secondaryColor: '#22D3EE',
    description: 'Unleashes radial rings of dark Tamas bolts.',
    minWave: 5,
  },
  {
    id: 'boss_khardushan',
    name: 'General Khara & Dushana',
    sanskritName: 'सेनापति खर-दूषण',
    role: 'boss',
    hp: 1450,
    speed: 1.75,
    damage: 24,
    radius: 26,
    xpValue: 150,
    goldChance: 1.0,
    color: '#EF4444',
    secondaryColor: '#F59E0B',
    description: 'Warlord of Janasthana! Charges furiously and hurls radial blood-axes.',
    minWave: 4,
  },
  {
    id: 'simhika_grasper',
    name: 'Simhika the Grasper',
    sanskritName: 'सिंहिका ग्राहिणी',
    role: 'charger',
    hp: 78,
    speed: 2.35,
    damage: 16,
    radius: 15,
    xpValue: 16,
    goldChance: 0.5,
    color: '#0891B2',
    secondaryColor: '#22D3EE',
    description: 'Shadow-demoness who snatches at the moving from below. Lunges in long, sudden dashes.',
    minWave: 4,
  },
  {
    id: 'akampana_charger',
    name: 'Akampana Berserker',
    sanskritName: 'अकम्पन योद्धा',
    role: 'charger',
    hp: 130,
    speed: 2.9,
    damage: 21,
    radius: 16,
    xpValue: 24,
    goldChance: 0.6,
    color: '#B91C1C',
    secondaryColor: '#F59E0B',
    description: 'One of Ravana\'s swiftest generals. Builds speed relentlessly and never circles back.',
    minWave: 6,
  },
  {
    id: 'virupaksha_sorcerer',
    name: 'Virupaksha Sorcerer',
    sanskritName: 'विरूपाक्ष मायावी',
    role: 'shaman',
    hp: 150,
    speed: 1.3,
    damage: 19,
    radius: 16,
    xpValue: 28,
    goldChance: 0.7,
    color: '#5B21B6',
    secondaryColor: '#C084FC',
    description: 'Fierce-eyed rakshasa mage who weaves curses into brilliant violet rings of Astras.',
    minWave: 7,
  },
  {
    id: 'kabandha',
    name: 'Kabandha the Headless',
    sanskritName: 'कबन्ध राक्षस',
    role: 'tank',
    hp: 265,
    speed: 1.05,
    damage: 27,
    radius: 21,
    xpValue: 42,
    goldChance: 0.9,
    color: '#78350F',
    secondaryColor: '#D97706',
    description: 'A monstrous torso-demon with arms longer than trees. Absorbs punishment and keeps walking.',
    minWave: 8,
  },
  {
    id: 'boss_kumbhakarna',
    name: 'Kumbhakarna, The Colossal',
    sanskritName: 'महाकाय कुम्भकर्ण',
    role: 'boss',
    hp: 3600,
    speed: 1.35,
    damage: 32,
    radius: 34,
    xpValue: 320,
    goldChance: 1.0,
    color: '#9333EA',
    secondaryColor: '#FDE047',
    description: 'Awakened brother of Ravana! Slams the earth to create shockwaves of destruction.',
    minWave: 7,
  },
  {
    id: 'boss_ravana',
    name: 'Dashanana Ravana, King of Lanka',
    sanskritName: 'दशानन लंकापति रावण',
    role: 'boss',
    hp: 7500,
    speed: 1.85,
    damage: 38,
    radius: 32,
    xpValue: 800,
    goldChance: 1.0,
    color: '#DC2626',
    secondaryColor: '#FACC15',
    description: 'The Ten-Headed Emperor of Lanka wielding the Chandrahasa sword and Maya Astras!',
    minWave: 10,
  },
  {
    id: 'boss_indrajit',
    name: 'Indrajit, Conqueror of Indra',
    sanskritName: 'इन्द्रजित् मेघनाद',
    role: 'boss',
    hp: 5200,
    speed: 2.15,
    damage: 34,
    radius: 28,
    xpValue: 520,
    goldChance: 1.0,
    color: '#4C1D95',
    secondaryColor: '#A78BFA',
    description: 'Ravana\'s eldest son, who once bound the king of the gods in Nagapasha. Strikes from storm-cloud cover.',
    minWave: 9,
  },
];

export interface WaveConfig {
  wave: number;
  title: string;
  sanskritSubtitle: string;
  durationSec: number;
  spawnIntervalMs: number;
  maxActiveEnemies: number;
  bossId?: string;
}

export const WAVE_CONFIGS: WaveConfig[] = [
  { wave: 1, title: 'Dandakaranya Outskirts', sanskritSubtitle: 'दण्डकारण्य प्रवेश', durationSec: 28, spawnIntervalMs: 880, maxActiveEnemies: 34 },
  { wave: 2, title: 'Panchavati Ambush', sanskritSubtitle: 'पञ्चवटी संग्राम', durationSec: 32, spawnIntervalMs: 740, maxActiveEnemies: 48 },
  { wave: 3, title: 'Illusion of the Golden Stag', sanskritSubtitle: 'स्वर्ण मृग माया', durationSec: 35, spawnIntervalMs: 640, maxActiveEnemies: 62 },
  { wave: 4, title: 'Siege of Janasthana (BOSS)', sanskritSubtitle: 'खर-दूषण वध', durationSec: 42, spawnIntervalMs: 620, maxActiveEnemies: 70, bossId: 'boss_khardushan' },
  { wave: 5, title: 'Kabandha’s Forest Road', sanskritSubtitle: 'कबन्ध वनमार्ग', durationSec: 36, spawnIntervalMs: 570, maxActiveEnemies: 78 },
  { wave: 6, title: 'Shores of Setubandha', sanskritSubtitle: 'रामसेतु तट', durationSec: 38, spawnIntervalMs: 540, maxActiveEnemies: 84 },
  { wave: 7, title: 'Kishkindha Vanara Muster', sanskritSubtitle: 'किष्किन्धा वानर सेना', durationSec: 40, spawnIntervalMs: 505, maxActiveEnemies: 92 },
  { wave: 8, title: 'Awakening of the Giant (BOSS)', sanskritSubtitle: 'कुम्भकर्ण रणभूमि', durationSec: 48, spawnIntervalMs: 490, maxActiveEnemies: 96, bossId: 'boss_kumbhakarna' },
  { wave: 9, title: 'Nikumbhila Yajna Sanctum', sanskritSubtitle: 'निकुम्भिला यज्ञ विध्वंस', durationSec: 42, spawnIntervalMs: 430, maxActiveEnemies: 108 },
  { wave: 10, title: 'Nagapasha: Serpent Snare (BOSS)', sanskritSubtitle: 'इन्द्रजित् नागपाश', durationSec: 52, spawnIntervalMs: 410, maxActiveEnemies: 115, bossId: 'boss_indrajit' },
  { wave: 11, title: 'Royal Citadel Vanguard', sanskritSubtitle: 'लंका राजप्रासाद', durationSec: 45, spawnIntervalMs: 380, maxActiveEnemies: 124 },
  { wave: 12, title: 'Sanjeevani Descent', sanskritSubtitle: 'संजीवनी अवतरण', durationSec: 46, spawnIntervalMs: 350, maxActiveEnemies: 132 },
  { wave: 13, title: 'Shattered Chariot of Indra', sanskritSubtitle: 'इन्द्र रथ भंग', durationSec: 48, spawnIntervalMs: 330, maxActiveEnemies: 140 },
  { wave: 14, title: 'Dashanana Ravana Showdown (FINAL BOSS)', sanskritSubtitle: 'रावण महासंग्राम', durationSec: 70, spawnIntervalMs: 360, maxActiveEnemies: 150, bossId: 'boss_ravana' },
];

export function getScaledWeaponStats(weaponId: WeaponId, tier: 1 | 2 | 3 | 4, stats: PlayerStats) {
  const def = WEAPONS[weaponId];
  const tierDamageMult = [1, 1.48, 2.15, 3.25][tier - 1];
  const tierCooldownMult = [1, 0.9, 0.8, 0.68][tier - 1];

  const isAstra = def.classes.includes('Deva-Astra');
  const totalDmgBonus = 1 + (stats.damagePct + (isAstra ? stats.astraAoePct * 0.65 : 0)) / 100;
  const damage = Math.round(def.baseDamage * tierDamageMult * totalDmgBonus);

  const speedFactor = 1 + Math.max(-0.5, stats.attackSpeedPct / 100);
  const cooldownMs = Math.max(110, Math.round((def.cooldownMs * tierCooldownMult) / speedFactor));

  const range = Math.round(def.range * (1 + stats.rangePct / 100));
  const aoeRadius = def.aoeRadius > 0 ? Math.round(def.aoeRadius * (1 + stats.astraAoePct / 100) * (1 + (tier - 1) * 0.14)) : 0;
  const projectiles = def.projectiles + (def.behavior !== 'sword_sweep' ? stats.extraProjectiles : 0) + (tier === 4 ? 1 : 0);
  const pierce = def.pierce + (tier >= 3 ? 1 : 0);
  const critChance = Math.min(100, stats.critChance + def.critBonus + (tier - 1) * 4);

  return {
    damage,
    cooldownMs,
    range,
    aoeRadius,
    projectiles,
    pierce,
    critChance,
  };
}
