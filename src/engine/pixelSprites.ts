import { WeaponId } from '../data/gameData';

// Pixel art palette map helper
function createPixelCanvas(grid: string[], palette: Record<string, string>, scale = 2): HTMLCanvasElement {
  const height = grid.length;
  const width = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < height; y++) {
    const row = grid[y];
    for (let x = 0; x < width; x++) {
      const char = row[x];
      if (char !== '.' && palette[char]) {
        ctx.fillStyle = palette[char];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
  return canvas;
}

export interface SpriteCache {
  ramIdle1: HTMLCanvasElement;
  ramIdle2: HTMLCanvasElement;
  ramWhiteHit: HTMLCanvasElement;
  enemies: Record<string, [HTMLCanvasElement, HTMLCanvasElement]>;
  weapons: Record<WeaponId, HTMLCanvasElement>;
  punyaGem: HTMLCanvasElement;
  suvarnaCoin: HTMLCanvasElement;
  sanjeevaniDrop: HTMLCanvasElement;
}

let cachedSprites: SpriteCache | null = null;

export function getSpriteCache(): SpriteCache {
  if (cachedSprites) return cachedSprites;

  const ramPalette: Record<string, string> = {
    'G': '#F59E0B', // Royal Crown Gold
    'Y': '#FDE047', // Bright Gold Highlight
    'H': '#1E1B4B', // Dark Matted Hair (Jatamukuta)
    'B': '#38BDF8', // Divine Azure/Cerulean Skin
    'D': '#0284C7', // Skin Shading
    'W': '#FFFBEB', // Eyes / Sacred Thread (Janeu)
    'R': '#EF4444', // Tilak / Kumkum
    'S': '#FF6B1A', // Saffron Dhoti
    'O': '#C2410C', // Dhoti Shadow
    'Q': '#92400E', // Quiver on shoulder
  };

  const ramGrid1 = [
    '......GGGG......',
    '.....GYYYYG.....',
    '....HHHHHHHH....',
    '....HBBBBBBH....',
    '...QHBWRRWBHQ...',
    '...QHBBBBBBHQ...',
    '....QDDDDDDQ....',
    '...BBBBWBBBBB...',
    '..BBBSWWWWBBB...',
    '..BBSSSSSSSSBB..',
    '....SSSSSSSS....',
    '....SSOOOOSS....',
    '...SSSO..OSSS...',
    '...BB......BB...',
    '...DD......DD...',
    '..GGG......GGG..',
  ];

  const ramGrid2 = [
    '.....GGGGGG.....',
    '....GYYYYYYG....',
    '....HHHHHHHH....',
    '....HBBBBBBH....',
    '...QHBWRRWBHQ...',
    '...QHBBBBBBHQ...',
    '....QDDDDDDQ....',
    '..BBBBBWBBBBBB..',
    '..BBBSWWWWBBBB..',
    '...BSSSSSSSSB...',
    '....SSSSSSSS....',
    '...SSSOOOOSS....',
    '..SSS......SSS..',
    '..BB........BB..',
    '..GGG......GGG..',
    '................',
  ];

  const whitePalette: Record<string, string> = {};
  Object.keys(ramPalette).forEach((k) => { whitePalette[k] = '#FFFBEB'; });

  // Enemy Sprites
  const makeDemonSprite = (c1: string, c2: string, hornColor: string, isBig = false): [HTMLCanvasElement, HTMLCanvasElement] => {
    const p = {
      'H': hornColor,
      'M': c1,
      'S': c2,
      'E': '#FFFBEB',
      'R': '#EF4444',
      'K': '#1E1B4B',
    };
    const g1 = [
      '..HH........HH..',
      '.H..H......H..H.',
      '..HHMMMMMMMMHH..',
      '...MMMMMMMMMM...',
      '..MMEERMMREEMM..',
      '..MMMMMMMMMMMM..',
      '...MMSSSSSSMM...',
      '..KKKKKKKKKKKK..',
      '.KMMMMMMMMMMMMK.',
      '.KMMSSSSSSSSMMK.',
      '..MMMMMMMMMMMM..',
      '...MMMM..MMMM...',
      '...MMM....MMM...',
      '..KKK......KKK..',
    ];
    const g2 = [
      '.HH..........HH.',
      '..H.H......H.H..',
      '..HHMMMMMMMMHH..',
      '...MMMMMMMMMM...',
      '..MMEERMMREEMM..',
      '..MMMMMMMMMMMM..',
      '...MMSSSSSSMM...',
      '.KKKKKKKKKKKKKK.',
      '..MMMMMMMMMMMM..',
      '..MMSSSSSSSSMM..',
      '...MMMMMMMMMM...',
      '..MMM......MMM..',
      '.KKK........KKK.',
      '................',
    ];
    const scale = isBig ? 3 : 2;
    return [createPixelCanvas(g1, p, scale), createPixelCanvas(g2, p, scale)];
  };

  // Boss Ravana 10-Headed Crown Sprite
  const ravanaPalette = {
    'G': '#FACC15',
    'R': '#EF4444',
    'M': '#991B1B',
    'P': '#7C3AED',
    'W': '#FFFBEB',
    'K': '#110B1F',
  };
  const ravanaGrid1 = [
    'G.G.G.GGGG.G.G.G',
    'GGGGGGGGGGGGGGGG',
    'RRRRMMMMMMMMRRRR',
    'RWRRMMWRRWMMRRWR',
    'RRRRMMMMMMMMRRRR',
    '.GGGGGGGGGGGGGG.',
    '..PPPPGGGGPPPP..',
    '.PPPPGGGGGGPPPP.',
    'PPPPGGGGGGGGPPPP',
    'PPP.MMMMMMMM.PPP',
    '....MMMMMMMM....',
    '...GGGGGGGGGG...',
    '..MMMM....MMMM..',
    '..GGGG....GGGG..',
  ];
  const ravanaGrid2 = [
    '.G.G.GGGGGG.G.G.',
    'GGGGGGGGGGGGGGGG',
    'RRRRMMMMMMMMRRRR',
    'RWRRMMWRRWMMRRWR',
    'RRRRMMMMMMMMRRRR',
    '.GGGGGGGGGGGGGG.',
    '.PPPPGGGGGGPPPP.',
    'PPPPGGGGGGGGPPPP',
    '.PPPGGGGGGGGPPP.',
    '....MMMMMMMM....',
    '...MMMMMMMMMM...',
    '..GGGGGGGGGGGG..',
    '.MMMM......MMMM.',
    '.GGGG......GGGG.',
  ];

  // Weapon Pixel Sprites (12x12)
  const weaponGrids: Record<WeaponId, { grid: string[]; pal: Record<string, string> }> = {
    kodanda: {
      pal: { 'G': '#F59E0B', 'Y': '#FDE047', 'W': '#FFFBEB', 'S': '#FF6B1A' },
      grid: [
        '....GGG.....',
        '..GG..WG....',
        '.G....W.G...',
        'G.....W..YYY',
        'S.....W..YWY',
        'G.....W..YYY',
        '.G....W.G...',
        '..GG..WG....',
        '....GGG.....',
        '............',
      ],
    },
    agneyastra: {
      pal: { 'R': '#EF4444', 'O': '#FF6B1A', 'Y': '#FDE047', 'W': '#FFFBEB' },
      grid: [
        '.....RR.....',
        '...RROORR...',
        '..ROYYYYOR..',
        '.ROYYWWYYOR.',
        '.ROYWWWWYOR.',
        '.ROYYWWYYOR.',
        '..ROYYYYOR..',
        '...RROORR...',
        '....RRRR....',
        '............',
      ],
    },
    varunastra: {
      pal: { 'B': '#0284C7', 'C': '#38BDF8', 'W': '#E0F2FE' },
      grid: [
        '....CCCC....',
        '..CCWWWWCC..',
        '.CWWBBBBWWC.',
        'CWB......BWC',
        'CWB..CC..BWC',
        'CWB......BWC',
        '.CWWBBBBWWC.',
        '..CCWWWWCC..',
        '....CCCC....',
        '............',
      ],
    },
    vayuvyastra: {
      pal: { 'E': '#10B981', 'L': '#34D399', 'W': '#ECFDF5' },
      grid: [
        '...EEEEEE...',
        '.EELLLLLLEE.',
        'ELL..WW..LLE',
        'EL..WWWW..LE',
        'EL.WW..WW.LE',
        'EL..WWWW..LE',
        'ELL..WW..LLE',
        '.EELLLLLLEE.',
        '...EEEEEE...',
        '............',
      ],
    },
    nagapasha: {
      pal: { 'G': '#10B981', 'Y': '#A3E635', 'R': '#EF4444' },
      grid: [
        '....GGGG....',
        '..GGYYYYGG..',
        '.GYRYYYYRYG.',
        '.GYYYYYYYYG.',
        '...GGYYGG...',
        '....GYYG....',
        '..GGGYYGGG..',
        '.GYYYYYYYYG.',
        '..GGGGGGGG..',
        '............',
      ],
    },
    nandaka: {
      pal: { 'G': '#F59E0B', 'Y': '#FDE047', 'W': '#FFFBEB', 'R': '#EF4444' },
      grid: [
        '.........WW.',
        '........IWW.',
        '.......YYW..',
        '......YYW...',
        '.....YYW....',
        '..G.YYW.....',
        '..GGYW......',
        '.GRGG.......',
        'GG..G.......',
        '............',
      ],
    },
    indrastra: {
      pal: { 'B': '#38BDF8', 'W': '#FFFBEB', 'G': '#FACC15' },
      grid: [
        '....WWWW....',
        '...WBBBBW...',
        '....GGGG....',
        '..BWWWWWWB..',
        '.BWBBBBBBWB.',
        '....GGGG....',
        '...WBBBBW...',
        '....WWWW....',
        '.....WW.....',
        '............',
      ],
    },
    suryachakra: {
      pal: { 'O': '#FF6B1A', 'G': '#F59E0B', 'Y': '#FEF08A', 'W': '#FFFBEB' },
      grid: [
        '.O..GGGG..O.',
        '..GGYYYYGG..',
        '.GYYWWWWYYG.',
        'GYWW....WWYG',
        'GYW..OO..WYG',
        'GYWW....WWYG',
        '.GYYWWWWYYG.',
        '..GGYYYYGG..',
        '.O..GGGG..O.',
        '............',
      ],
    },
    brahmastra: {
      pal: { 'R': '#EF4444', 'O': '#FF6B1A', 'Y': '#FDE047', 'W': '#FFFBEB' },
      grid: [
        '....YYYY....',
        '..YYOOOOYY..',
        '.YOOWWWWOOY.',
        'YOWWRRRRWWOY',
        'YOWRWWWWROJY',
        'YOWWRRRRWWOY',
        '.YOOWWWWOOY.',
        '..YYOOOOYY..',
        '....YYYY....',
        '............',
      ],
    },
    hanumandanda: {
      pal: { 'Y': '#FBBF24', 'O': '#F59E0B', 'R': '#DC2626', 'W': '#FFFBEB', 'K': '#78350F' },
      grid: [
        '..RRRRRRRR..',
        '..RYYYYYYR..',
        '.RYOWWWWOYR.',
        '.RYOWWWWOYR.',
        '.RYOWWWWOYR.',
        '..RYYYYYYR..',
        '..RYYYYYYR..',
        '..RKYYYYKR..',
        '...RR..RR...',
        '...K....K...',
        '............',
        '............',
      ],
    },
    sharanga: {
      pal: { 'V': '#A78BFA', 'P': '#7C3AED', 'Y': '#FDE047', 'W': '#FFFBEB' },
      grid: [
        '....VVVV....',
        '..VVYYYYVV..',
        '.VVYWWWWYVV.',
        '.VYYWWWWYYV.',
        '.VYYWWWWYYV.',
        '.VVYWWWWYVV.',
        '..VVYYYYVV..',
        '....VVVV....',
        '...PP..PP...',
        '...P....P...',
        '............',
        '............',
      ],
    },
  };

  const weapons = {} as Record<WeaponId, HTMLCanvasElement>;
  (Object.keys(weaponGrids) as WeaponId[]).forEach((id) => {
    weapons[id] = createPixelCanvas(weaponGrids[id].grid, weaponGrids[id].pal, 2);
  });

  // Collectibles
  const punyaGem = createPixelCanvas(
    [
      '...CC...',
      '..CWWC..',
      '.CWBBWC.',
      'CWBBBBWC',
      '.CWBBWC.',
      '..CWWC..',
      '...CC...',
    ],
    { 'C': '#38BDF8', 'W': '#E0F2FE', 'B': '#0284C7' },
    2
  );

  const suvarnaCoin = createPixelCanvas(
    [
      '..GGGG..',
      '.GYYYYG.',
      'GYWGGWYG',
      'GYWGGWYG',
      '.GYYYYG.',
      '..GGGG..',
    ],
    { 'G': '#D97706', 'Y': '#FDE047', 'W': '#FFFBEB' },
    2
  );

  const sanjeevaniDrop = createPixelCanvas(
    [
      '.EE..EE.',
      'EWWEEWWE',
      'EGGGGGGW',
      '.EGGGGE.',
      '..EGGE..',
      '...EE...',
    ],
    { 'E': '#10B981', 'G': '#34D399', 'W': '#ECFDF5' },
    2
  );

  cachedSprites = {
    ramIdle1: createPixelCanvas(ramGrid1, ramPalette, 2),
    ramIdle2: createPixelCanvas(ramGrid2, ramPalette, 2),
    ramWhiteHit: createPixelCanvas(ramGrid1, whitePalette, 2),
    enemies: {
      kinkara: makeDemonSprite('#A855F7', '#EF4444', '#FDE047', false),
      pisacha: makeDemonSprite('#EC4899', '#F43F5E', '#FFFBEB', false),
      mayavi_archer: makeDemonSprite('#F43F5E', '#FDE047', '#38BDF8', false),
      subahu_brute: makeDemonSprite('#7C3AED', '#F59E0B', '#EF4444', true),
      maricha_stag: makeDemonSprite('#FACC15', '#FF6B1A', '#FFFBEB', false),
      tataka_shaman: makeDemonSprite('#C084FC', '#22D3EE', '#F43F5E', false),
      boss_khardushan: makeDemonSprite('#EF4444', '#F59E0B', '#FDE047', true),
      boss_kumbhakarna: makeDemonSprite('#9333EA', '#FACC15', '#EF4444', true),
      simhika_grasper: makeDemonSprite('#0891B2', '#22D3EE', '#FDE047', false),
      akampana_charger: makeDemonSprite('#B91C1C', '#F59E0B', '#FFFBEB', false),
      virupaksha_sorcerer: makeDemonSprite('#5B21B6', '#C084FC', '#22D3EE', false),
      kabandha: makeDemonSprite('#78350F', '#D97706', '#EF4444', true),
      boss_indrajit: makeDemonSprite('#4C1D95', '#A78BFA', '#FDE047', true),
      boss_ravana: [
        createPixelCanvas(ravanaGrid1, ravanaPalette, 3),
        createPixelCanvas(ravanaGrid2, ravanaPalette, 3),
      ],
    },
    weapons,
    punyaGem,
    suvarnaCoin,
    sanjeevaniDrop,
  };

  return cachedSprites;
}
