import { PlayerStats } from './gameData';

export interface BoonOption {
  id: string;
  title: string;
  sanskritName: string;
  deity: string;
  rarity: 1 | 2 | 3 | 4;
  description: string;
  statChanges: Partial<PlayerStats>;
  healAmount?: number;
}

export const BOON_POOL: BoonOption[] = [
  {
    id: 'surya_tejas',
    title: 'Surya Tejas (Solar Fury)',
    sanskritName: 'सूर्य तेजस',
    deity: 'Surya Deva',
    rarity: 2,
    description: '+18% All Weapon Damage & +6% Crit Chance.',
    statChanges: { damagePct: 18, critChance: 6 },
  },
  {
    id: 'vayu_vega',
    title: 'Maruta Vayu-Vega (Wind Stride)',
    sanskritName: 'मारुत वायु-वेग',
    deity: 'Vayu Deva',
    rarity: 1,
    description: '+15% Attack Speed & +10% Move Speed.',
    statChanges: { attackSpeedPct: 15, moveSpeed: 10 },
  },
  {
    id: 'agni_krodha',
    title: 'Agni Krodha (Sacred Conflagration)',
    sanskritName: 'अग्नि क्रोध',
    deity: 'Agni Deva',
    rarity: 2,
    description: '+25% Astra Explosion AoE & Elemental Damage.',
    statChanges: { astraAoePct: 25, damagePct: 8 },
  },
  {
    id: 'vishwamitra_diksha',
    title: 'Vishwamitra’s Dhanur-Diksha',
    sanskritName: 'विश्वामित्र धनुर्दीक्षा',
    deity: 'Brahmarshi Vishwamitra',
    rarity: 3,
    description: '+24% Attack Speed, +20% Range & +8% Crit Chance.',
    statChanges: { attackSpeedPct: 24, rangePct: 20, critChance: 8 },
  },
  {
    id: 'hanuman_bhakti',
    title: 'Bajrang Raksha Kavacha',
    sanskritName: 'बजरंग रक्षा कवच',
    deity: 'Veer Hanuman',
    rarity: 2,
    description: '+28 Max HP, +8 Armor & restores 35 Prana immediately.',
    statChanges: { maxHp: 28, armor: 8 },
    healAmount: 35,
  },
  {
    id: 'sita_kripa',
    title: 'Bhumi-Putri Janaki Ashirvad',
    sanskritName: 'जानकी आशीर्वाद',
    deity: 'Mata Sita',
    rarity: 3,
    description: '+50 Punya Magnet Range, +22% Suvarna Gold Luck & +3 HP Regen/sec.',
    statChanges: { punyaMagnet: 50, suvarnaLuck: 22, hpRegen: 3 },
  },
  {
    id: 'shiva_drishti',
    title: 'Rudra Trinetra Focus',
    sanskritName: 'रुद्र त्रिनेत्र',
    deity: 'Lord Mahadeva',
    rarity: 3,
    description: '+18% Critical Strike Chance & +20% Damage.',
    statChanges: { critChance: 18, damagePct: 20 },
  },
  {
    id: 'lakshmana_nishtha',
    title: 'Soumitri’s Unbroken Vigil',
    sanskritName: 'सौमित्री निष्ठा',
    deity: 'Veer Lakshmana',
    rarity: 3,
    description: 'Expands & intensifies the burning Lakshmana Rekha aura (+1 Level) & +10% Dodge.',
    statChanges: { lakshmanaRekhaLevel: 1, dodge: 10 },
  },
  {
    id: 'agastya_varadana',
    title: 'Rishi Agastya’s Divya Tunira',
    sanskritName: 'महर्षि अगस्त्य वरदान',
    deity: 'Sage Agastya',
    rarity: 4,
    description: '+1 Extra Projectile to all weapons & +12% Attack Speed!',
    statChanges: { extraProjectiles: 1, attackSpeedPct: 12 },
  },
  {
    id: 'ashwini_amrita',
    title: 'Ashwini Kumaras’ Amrita',
    sanskritName: 'अश्विनी कुमार अमृत',
    deity: 'Ashwini Devas',
    rarity: 2,
    description: '+4% Lifesteal on Hit, +3.5 HP Regen/sec & full 50 HP heal.',
    statChanges: { lifestealPct: 4, hpRegen: 3.5 },
    healAmount: 50,
  },
];

export function rollThreeBoons(luckPct: number): BoonOption[] {
  const shuffled = [...BOON_POOL].sort(() => Math.random() - 0.5);
  // Weight slightly higher rarity if luckPct is high
  if (luckPct > 25) {
    shuffled.sort((a, b) => (b.rarity * Math.random()) - (a.rarity * Math.random()));
  }
  return shuffled.slice(0, 3);
}
