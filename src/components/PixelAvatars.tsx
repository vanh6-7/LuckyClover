import React, { useMemo, useState } from 'react';
import { Rarity, TraitId } from '../types/game';
import deerBabyPixelImg from '../assets/images/pixel_deer_baby_1797589244072.jpg';
import deerEvoPixelImg from '../assets/images/pixel_deer_evo_1797589244127.jpg';
import catBabyPixelImg from '../assets/images/pixel_cat_baby_1797589243872.jpg';
import catEvoPixelImg from '../assets/images/pixel_cat_evo_1797589246678.jpg';
import dragonBabyPixelImg from '../assets/images/pixel_dragon_baby_1797588534620.jpg';
import dragonWaterPixelImg from '../assets/images/pixel_dragon_water_1797588536077.jpg';
import dragonIcePixelImg from '../assets/images/pixel_dragon_ice_1797588537724.jpg';
import dragonFirePixelImg from '../assets/images/pixel_dragon_fire_1797588539030.jpg';

interface BeastPortraitSpec {
  src: string;
  borderClass: string;
  bgClass: string;
  auraGradient: string;
  sheenColor: string;
  sparkTopClass: string;
  sparkBottomClass: string;
  cropScaleClass?: string;
}

const BEAST_PORTRAIT_MEDIA: Record<string, BeastPortraitSpec> = {
  beast_deer: {
    src: deerBabyPixelImg,
    borderClass:
      'border-2 border-lime-400/95 shadow-[0_0_14px_rgba(74,222,128,0.52)]',
    bgClass: 'bg-[#06160D]',
    auraGradient:
      'radial-gradient(circle at 52% 72%, rgba(74,222,128,0.28), transparent 68%)',
    sheenColor: 'rgba(134,239,172,0.34)',
    sparkTopClass: 'bg-lime-300',
    sparkBottomClass: 'bg-emerald-400',
    cropScaleClass: 'scale-[1.05]',
  },
  beast_deer_evo: {
    src: deerEvoPixelImg,
    borderClass:
      'border-2 border-emerald-300/95 shadow-[0_0_18px_rgba(52,211,153,0.68)]',
    bgClass: 'bg-[#041711]',
    auraGradient:
      'radial-gradient(circle at 50% 78%, rgba(52,211,153,0.36), transparent 68%)',
    sheenColor: 'rgba(167,243,208,0.44)',
    sparkTopClass: 'bg-emerald-200',
    sparkBottomClass: 'bg-amber-300',
    cropScaleClass: 'scale-[1.04]',
  },
  beast_cat: {
    src: catBabyPixelImg,
    borderClass:
      'border-2 border-amber-300/95 shadow-[0_0_14px_rgba(251,191,36,0.52)]',
    bgClass: 'bg-[#170F05]',
    auraGradient:
      'radial-gradient(circle at 50% 75%, rgba(251,191,36,0.28), transparent 68%)',
    sheenColor: 'rgba(254,240,138,0.36)',
    sparkTopClass: 'bg-amber-200',
    sparkBottomClass: 'bg-rose-400',
    cropScaleClass: 'scale-[1.06]',
  },
  beast_cat_evo: {
    src: catEvoPixelImg,
    borderClass:
      'border-2 border-amber-300/95 shadow-[0_0_18px_rgba(250,204,21,0.7)]',
    bgClass: 'bg-[#1A1004]',
    auraGradient:
      'radial-gradient(circle at 50% 78%, rgba(250,204,21,0.38), transparent 68%)',
    sheenColor: 'rgba(254,240,138,0.48)',
    sparkTopClass: 'bg-amber-200',
    sparkBottomClass: 'bg-emerald-300',
    cropScaleClass: 'scale-[1.04]',
  },
  beast_dragon: {
    src: dragonBabyPixelImg,
    borderClass:
      'border-2 border-amber-400/95 shadow-[0_0_14px_rgba(251,146,60,0.55)]',
    bgClass: 'bg-[#160A05]',
    auraGradient:
      'radial-gradient(circle at 55% 78%, rgba(251,146,60,0.28), transparent 68%)',
    sheenColor: 'rgba(253,186,116,0.34)',
    sparkTopClass: 'bg-amber-300',
    sparkBottomClass: 'bg-emerald-400',
    cropScaleClass: 'scale-[1.08]',
  },
  beast_dragon_water: {
    src: dragonWaterPixelImg,
    borderClass:
      'border-2 border-sky-400/95 shadow-[0_0_18px_rgba(56,189,248,0.65)]',
    bgClass: 'bg-[#041322]',
    auraGradient:
      'radial-gradient(circle at 50% 75%, rgba(34,211,238,0.32), transparent 68%)',
    sheenColor: 'rgba(125,211,252,0.4)',
    sparkTopClass: 'bg-cyan-300',
    sparkBottomClass: 'bg-amber-300',
    cropScaleClass: 'scale-[1.04]',
  },
  beast_dragon_ice: {
    src: dragonIcePixelImg,
    borderClass:
      'border-2 border-cyan-200/95 shadow-[0_0_18px_rgba(103,232,249,0.68)]',
    bgClass: 'bg-[#051524]',
    auraGradient:
      'radial-gradient(circle at 50% 62%, rgba(165,243,252,0.32), transparent 68%)',
    sheenColor: 'rgba(224,242,254,0.44)',
    sparkTopClass: 'bg-white',
    sparkBottomClass: 'bg-cyan-300',
    cropScaleClass: 'scale-[1.03]',
  },
  beast_dragon_fire: {
    src: dragonFirePixelImg,
    borderClass:
      'border-2 border-orange-400/95 shadow-[0_0_18px_rgba(249,115,22,0.72)]',
    bgClass: 'bg-[#1A0505]',
    auraGradient:
      'radial-gradient(circle at 48% 76%, rgba(249,115,22,0.36), transparent 68%)',
    sheenColor: 'rgba(253,186,116,0.42)',
    sparkTopClass: 'bg-amber-300',
    sparkBottomClass: 'bg-rose-500',
    cropScaleClass: 'scale-[1.03]',
  },
};

interface PixelSpriteSpec {
  grid: string[]; // Dynamic NxN pixel grid (12x12 or 16x16, '.' = transparent)
  palette: Record<string, string>;
}

interface CompiledSpritePath {
  fill: string;
  d: string;
}

const SPRITE_PATH_CACHE = new Map<string, CompiledSpritePath[]>();

function compileSprite(id: string, spec: PixelSpriteSpec): CompiledSpritePath[] {
  const cached = SPRITE_PATH_CACHE.get(id);
  if (cached) return cached;

  const byFill = new Map<string, string[]>();
  for (let y = 0; y < spec.grid.length; y++) {
    const row = spec.grid[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = spec.palette[ch];
      if (ch === '.' || !fill) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) {
        end++;
      }
      const w = end - x;
      let parts = byFill.get(fill);
      if (!parts) {
        parts = [];
        byFill.set(fill, parts);
      }
      parts.push(`M${x} ${y}h${w}v1h-${w}z`);
      x = end;
    }
  }

  const paths: CompiledSpritePath[] = [];
  byFill.forEach((parts, fill) => {
    paths.push({ fill, d: parts.join('') });
  });
  SPRITE_PATH_CACHE.set(id, paths);
  return paths;
}

const PixelMatrixSvg: React.FC<{
  cacheKey: string;
  spec: PixelSpriteSpec;
  className?: string;
  label?: string;
}> = React.memo(({ cacheKey, spec, className = 'w-7 h-7', label }) => {
  const paths = useMemo(() => compileSprite(cacheKey, spec), [cacheKey, spec]);
  const rows = spec.grid.length || 12;
  const cols = spec.grid[0]?.length || rows;
  return (
    <svg
      viewBox={`0 0 ${cols} ${rows}`}
      className={className}
      shapeRendering="crispEdges"
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
});
PixelMatrixSvg.displayName = 'PixelMatrixSvg';

/* ============================================================================
 * 18 BESPOKE 12x12 PIXEL-ART TRAIT AVATARS
 * ========================================================================== */
const TRAIT_SPRITES: Record<TraitId, PixelSpriteSpec> = {
  orchard: {
    palette: { o: '#052E16', g: '#22C55E', l: '#86EFAC', d: '#15803D', b: '#78350F', r: '#F43F5E', y: '#FACC15' },
    grid: [
      '....oooo....',
      '...ogllgo...',
      '..oggllggo..',
      '..ogrgdygo..',
      '..oggggggo..',
      '...odggdo...',
      '....oooo....',
      '.....ob.....',
      '.....ob.....',
      '....obbo....',
      '...obbbbo...',
      '............',
    ],
  },
  gilded: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', d: '#B45309', r: '#22D3EE' },
    grid: [
      '............',
      '.o...oo...o.',
      '.og..ol..go.',
      '.oggollgggo.',
      '.oglgggglgo.',
      '.oggrggrggo.',
      '.odggggggdo.',
      '.oooooooooo.',
      '..ollllllo..',
      '..oddddddo..',
      '..oooooooo..',
      '............',
    ],
  },
  geometer: {
    palette: { o: '#082F49', c: '#22D3EE', l: '#A5F3FC', d: '#0284C7', y: '#FDE047' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '...olccco...',
      '...ocddco...',
      '..occyycco..',
      '..ocyyyyco..',
      '.olccyycclo.',
      '.occcccccco.',
      'oocddddddcoo',
      'oooooooooooo',
      '............',
      '............',
    ],
  },
  fortune: {
    palette: { o: '#052E16', g: '#34D399', l: '#D1FAE5', d: '#059669', w: '#FFFFFF', k: '#0F172A' },
    grid: [
      '.oooooooooo.',
      'olllllllllgo',
      'olwkkllwkkgo',
      'olwkkllwkkgo',
      'olllllllllgo',
      'ollllkklllgo',
      'ollllkklllgo',
      'olllllllllgo',
      'oggkkggkkdgo',
      'oggkkggkkdgo',
      'oddddddddddo',
      '.oooooooooo.',
    ],
  },
  clockwork: {
    palette: { o: '#431407', c: '#FB923C', l: '#FED7AA', d: '#9A3412', w: '#22D3EE', g: '#FACC15' },
    grid: [
      '......oooo......',
      '......ollo......',
      '..oo..occo..oo..',
      '.olcooccccooclo.',
      '.occcccccccddco.',
      '..occloooolcdo..',
      'oooccoowwooccdoo',
      'olcccoowwooccdlo',
      'occccoowwooccdco',
      'oooccoowwooccdoo',
      '..occloooolcdo..',
      '.occcddddddccco.',
      '.odcoocddcoocdo.',
      '..oo..oddo..oo..',
      '......oddo......',
      '......oooo......',
    ],
  },
  tycoon: {
    palette: { o: '#451A03', g: '#FACC15', l: '#FEF9C3', d: '#CA8A04', e: '#34D399' },
    grid: [
      '...oooooo...',
      '..olllllgo..',
      '.olggggggdo.',
      '.olggeeegdo.',
      'olgggeeeegdo',
      'olgggeggdddo',
      'olgggeeegddo',
      'olggggeggddo',
      '.olggggdddo.',
      '.olddddddo..',
      '..oooooooo..',
      '............',
    ],
  },
  cursed: {
    palette: { o: '#1A040A', r: '#E11D48', l: '#FDA4AF', d: '#881337', y: '#FDE047', w: '#FFF1F2' },
    grid: [
      '.oo..........oo.',
      '.oro........oro.',
      '.olro..oo..orlo.',
      '..orroorrorrro..',
      '..orllrrrrllro..',
      '..orrrrrrrrrro..',
      '..orooooroooro..',
      '..oroyyrooyyro..',
      '..orooooroooro..',
      '...orrrddrrro...',
      '...orrdoodrro...',
      '....orrrrrdo....',
      '....owowowwo....',
      '....orororro....',
      '.....oooooo.....',
      '................',
    ],
  },
  hex666: {
    palette: { o: '#1A040A', r: '#F43F5E', l: '#FDA4AF', d: '#9F1239', c: '#22D3EE' },
    grid: [
      '....oooo....',
      '..oorrrroo..',
      '.orllllrcco.',
      '.orlrrroooo.',
      '.orrro......',
      '.orrrrrroo..',
      '.orllrrllro.',
      '.orroooorro.',
      '.orrddddrro.',
      '..oorrrroo..',
      '....oooo....',
      '............',
    ],
  },
  scholar: {
    palette: { o: '#172554', b: '#60A5FA', l: '#DBEAFE', p: '#FEF3C7', d: '#1D4ED8' },
    grid: [
      '.oooooooooo.',
      'obbppppppbbo',
      'obpppppbbppo',
      'obppppppppbo',
      'obppppppppbo',
      'obppppppppbo',
      'obppppppppbo',
      'obbbbbbbbbbo',
      '.ooddddddoo.',
      '..oooooooo..',
      '............',
      '............',
    ],
  },
  alchemist: {
    palette: { o: '#2E1065', g: '#C084FC', l: '#E9D5FF', p: '#A855F7', c: '#34D399' },
    grid: [
      '....oooo....',
      '....ollg....',
      '....oggo....',
      '....oppo....',
      '...oppppo...',
      '..opccccpo..',
      '.opccccccpo.',
      '.opccclccpo.',
      '.opccccccpo.',
      '.ooppppppoo.',
      '..oooooooo..',
      '............',
    ],
  },
  ambush: {
    palette: { o: '#082F49', c: '#38BDF8', l: '#E0F2FE', r: '#F43F5E' },
    grid: [
      '.....oo.....',
      '....occo....',
      '..ooccccoo..',
      '.occlccclco.',
      '.occoccooco.',
      'ooccorroccoo',
      '.occoccooco.',
      '.occlccclco.',
      '..ooccccoo..',
      '....occo....',
      '.....oo.....',
      '............',
    ],
  },
  harmony: {
    palette: { o: '#0F172A', c: '#22D3EE', l: '#A5F3FC', m: '#F43F9E', p: '#FBCFE8', y: '#FDE047' },
    grid: [
      '................',
      '....ooooo.......',
      '..ooclllloo.....',
      '.oclloooolco....',
      '.oclco..oclooo..',
      '.occo..oompppmo.',
      '.occo.ompooompmo',
      '.oclo.ommo..ommo',
      '.oclloooyy..ommo',
      '..ooccccooompmo.',
      '....ooooooommo..',
      '........omppmo..',
      '.........oooo...',
      '................',
      '................',
      '................',
    ],
  },
  tribute: {
    palette: { o: '#450A0A', r: '#DC2626', d: '#991B1B', g: '#FACC15', l: '#FEF08A' },
    grid: [
      '....oo....oo....',
      '...olgo..oglo...',
      '...oggloolggo...',
      '....ooggggoo....',
      '.oooooooooooooo.',
      'orrrrrglgrrrrrro',
      'orrrrrglgrrrrrro',
      'oooooooooooooooo',
      '.orrrrglgrrrrdo.',
      '.orrrrglgrrrrdo.',
      '.orrrrglgrrrrdo.',
      '.orrrrglgrrrrdo.',
      '.oddddggddggggo.',
      '.oddddddddddddo.',
      '..oooooooooooo..',
      '................',
    ],
  },
  contraband: {
    palette: { o: '#1C1917', g: '#FB923C', l: '#FED7AA', d: '#9A3412', s: '#CBD5E1' },
    grid: [
      '......oooo......',
      '.....osllso.....',
      '.....os..so.....',
      '.....osssso.....',
      '...oooggggooo...',
      '...olggggggdo...',
      '......oggo......',
      '......oggo......',
      '.oo...oggo...oo.',
      'olgo..oggo..ogdo',
      'oggo..oggo..ogdo',
      '.oggo.oggo.ogdo.',
      '..ogggggggggdo..',
      '...oogggggdoo...',
      '.....oooooo.....',
      '................',
    ],
  },
  blessed: {
    palette: { o: '#500724', p: '#F472B6', l: '#FCE7F3', y: '#FDE047' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '....oppo....',
      '..ooppppoo..',
      'oolppyypppol'.slice(0, 12),
      'olppyyyypppo',
      'oolppyypppol'.slice(0, 12),
      '..ooppppoo..',
      '....oppo....',
      '....ollo....',
      '.....oo.....',
      '............',
    ],
  },
  doomsday_dice: {
    palette: { o: '#1E1B4B', i: '#818CF8', l: '#E0E7FF', r: '#F43F5E', d: '#4338CA' },
    grid: [
      '..oooooooo..',
      '.oliiiiiiio.',
      '.oiriiiirio.',
      '.oiiiiiiiio.',
      '.oirirririo.',
      '.oiiiiiiiio.',
      '.oiriiiirio.',
      '.oidddddido.',
      '.ooddddddoo.',
      '..oooooooo..',
      '............',
      '............',
    ],
  },
  aegis: {
    palette: { o: '#082F49', c: '#06B6D4', l: '#CFFAFE', d: '#0E7490', g: '#FBBF24' },
    grid: [
      '....oooo....',
      '..oocllcoo..',
      '.occlgglcco.',
      '.ocllggllco.',
      '.occggggcco.',
      '.occcllccco.',
      '..occllcco..',
      '..odcclddo..',
      '...oddddo...',
      '....oddo....',
      '.....oo.....',
      '............',
    ],
  },
  bloodfury: {
    palette: { o: '#2A040C', r: '#E11D48', l: '#FDA4AF', d: '#881337', y: '#FDE047' },
    grid: [
      '.....oo.....',
      '....orro....',
      '...orllro...',
      '..orllrrro..',
      '..orlrrrro..',
      '.orrrryrrro.',
      '.orrrryrrro.',
      '.orrrrrddro.',
      '..orrrdddo..',
      '...oddddo...',
      '....oooo....',
      '............',
    ],
  },
  four_horsemen: {
    palette: { o: '#0F172A', w: '#F8FAFC', l: '#FFFFFF', s: '#CBD5E1', d: '#64748B', r: '#EF4444', g: '#FBBF24' },
    grid: [
      '.......oo.oo....',
      '......owwowso...',
      '.....owwwwwwso..',
      '....owwllwwwwdo.',
      '...owwrwwwwwwsdo',
      '..owwwwwwgwwwsdo',
      '.owwwwwwggwwwsdo',
      '.owwddwwgwwwwsdo',
      '..ooo..owwwwwsdo',
      '......owwwwwwsdo',
      '.....owwwwwwwsdo',
      '....owwgggggwsdo',
      '....owwwwwwwwddo',
      '...owssssssssddo',
      '...ooooooooooooo',
      '................',
    ],
  },
  beast_tamer: {
    palette: { o: '#1A2E05', g: '#A3E635', l: '#ECFCCB', y: '#FACC15', d: '#4D7C0F' },
    grid: [
      '................',
      '....oo....oo....',
      '...olgo..oglo...',
      '.oooggo..oggooo.',
      'olgooo....oooglo',
      'oggo..oooo..ogdo',
      '.oo..olgglo..oo.',
      '....olgggggo....',
      '...olggyyggdo...',
      '...oggyyyyggo...',
      '...ogggggggdo...',
      '...odggggdddo...',
      '....ooddddoo....',
      '......oooo......',
      '................',
      '................',
    ],
  },
  exorcist: {
    palette: { o: '#082F49', l: '#FEF9C3', y: '#FDE047', c: '#38BDF8' },
    grid: [
      '....oooo....',
      '....ollo....',
      '....oyyo....',
      '.oooolloooo.',
      'olllyyyyccco',
      'oyyyyyyyccco',
      '.ooooyyoooo.',
      '....oyyo....',
      '....oyyo....',
      '....oyyo....',
      '....oooo....',
      '............',
    ],
  },
  archfiend: {
    palette: { o: '#19040C', r: '#F43F5E', l: '#FDA4AF', y: '#FDE047', d: '#881337' },
    grid: [
      '.oo......oo.',
      '.oro....oro.',
      '.orroooorro.',
      '..orrdddro..',
      '..orrrrrro..',
      '..oryrryro..',
      '..orrrrrro..',
      '...orrrro...',
      '...oddddo...',
      '....oooo....',
      '............',
      '............',
    ],
  },
  sovereign: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', d: '#B45309', r: '#F43F5E', c: '#22D3EE' },
    grid: [
      '.....oo.....',
      '.oo.ollo.oo.',
      '.oloolloogo.',
      '.oggggggggo.',
      '.ogcgrrgcgo.',
      '.oggggggggo.',
      '.olllllllgo.',
      '.oddddddddo.',
      '.oooooooooo.',
      '..ollllllo..',
      '..oooooooo..',
      '............',
    ],
  },
};

/* ============================================================================
 * 87 BESPOKE 12x12 PIXEL-ART CHARM AVATARS (COVERING EVERY CHARM ICONKEY)
 * ========================================================================== */
const CHARM_SPRITES: Record<string, PixelSpriteSpec> = {
  // --- COMMON ---
  lemon: {
    palette: { o: '#3B2502', y: '#FACC15', l: '#FEF08A', d: '#CA8A04', g: '#22C55E' },
    grid: [
      '......ooo...',
      '.....ogggo..',
      '...ooooggo..',
      '..ollllyyo..',
      '.ollllyyyyo.',
      '.ollyyyyyyo.',
      '.oyyyyyddyo.',
      '..oyyddddo..',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  cherry: {
    palette: { o: '#3F0516', r: '#F43F5E', l: '#FDA4AF', d: '#9F1239', g: '#22C55E' },
    grid: [
      '.....oooo...',
      '....oggggo..',
      '...ogooog...',
      '..ogo...og..',
      '.oooo..oooo.',
      'olrro..olrro',
      'orrro..orrro',
      'orrdo..orrdo',
      '.ooo....ooo.',
      '............',
      '............',
      '............',
    ],
  },
  ticket: {
    palette: { o: '#064E3B', g: '#34D399', l: '#A7F3D0', d: '#059669', y: '#FDE047' },
    grid: [
      '............',
      '.oooooooooo.',
      'ogllllllllgo',
      'oggyyyyyyggo',
      'ogg.gllg.ggo',
      'ogggyyyygggo',
      'oddddddddddo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  battery: {
    palette: { o: '#0F172A', c: '#22D3EE', g: '#34D399', y: '#FDE047', s: '#94A3B8' },
    grid: [
      '...oo..oo...',
      '...os..so...',
      '.oooooooooo.',
      '.osssssssso.',
      '.osccyyccso.',
      '.oscyyyycso.',
      '.osggyyggso.',
      '.osggggggso.',
      '.osssssssso.',
      '.oooooooooo.',
      '............',
      '............',
    ],
  },
  pepper: {
    palette: { o: '#052E16', g: '#22C55E', l: '#86EFAC', d: '#15803D', t: '#84CC16' },
    grid: [
      '.......oo...',
      '......otto..',
      '.....oggo...',
      '....olggo...',
      '...ollggo...',
      '..ollggdo...',
      '..olggddo...',
      '..oggddo....',
      '...oddo.....',
      '....oo......',
      '............',
      '............',
    ],
  },
  ruler: {
    palette: { o: '#451A03', w: '#D97706', l: '#FCD34D', k: '#78350F' },
    grid: [
      '............',
      '.oooooooooo.',
      'ollllllllllo',
      'owkwkwkwkwwo',
      'owwwwwwwwwwo',
      'okkkkkkkkkko',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  piggy: {
    palette: { o: '#4C0519', p: '#F472B6', l: '#FBCFE8', d: '#DB2777', y: '#FDE047', g: '#F59E0B', n: '#BE185D' },
    grid: [
      '......oooo......',
      '.....oyyggo.....',
      '.....oyyygo.....',
      '....oooooooo....',
      '...opplllpppo...',
      '..opploooolppo..',
      '.ooplppppppppo.o',
      'onnpoppppppppdoo',
      'onnnpppppppppdo.',
      '.ooopppppppppdo.',
      '..opppppppppddo.',
      '...opdddddddoo..',
      '...opdo..opdo...',
      '...oooo..oooo...',
      '................',
      '................',
    ],
  },
  coin: {
    palette: { o: '#451A03', g: '#FACC15', l: '#FEF9C3', d: '#CA8A04' },
    grid: [
      '...oooooo...',
      '..olllllgo..',
      '.olggggggdo.',
      '.olggllggdo.',
      '.olggllggdo.',
      '.olggllggdo.',
      '.olggggdddo.',
      '..ogdddddo..',
      '...oooooo...',
      '............',
      '............',
      '............',
    ],
  },
  clover: {
    palette: { o: '#052E16', g: '#22C55E', l: '#86EFAC', d: '#15803D', y: '#FDE047' },
    grid: [
      '....ooo..ooo....',
      '...ollgoogggo...',
      '..olllgoogggdo..',
      '..olgggddgggdo..',
      '...ogggyyggdo...',
      '.ooooggyyggoooo.',
      'ollgggyyyygggddo',
      'olggggyyyyggggdo',
      'oggggddyyddggggo',
      '.ooooggddggoooo.',
      '...ogggddggdo...',
      '..olgggddgggdo..',
      '...ooddoogddo...',
      '....ooo.ogdo....',
      '........ogdo....',
      '.........oo.....',
    ],
  },
  quill: {
    palette: { o: '#1E293B', w: '#F8FAFC', s: '#CBD5E1', c: '#38BDF8', g: '#FBBF24' },
    grid: [
      '........ooo.',
      '.......owwo.',
      '......owwso.',
      '.....owwsso.',
      '....owwsso..',
      '...owwsso...',
      '..owggso....',
      '..oggo......',
      '.occo.......',
      '.oo.........',
      '............',
      '............',
    ],
  },
  alembic: {
    palette: { o: '#431407', b: '#D97706', l: '#FCD34D', c: '#22D3EE', w: '#E0F2FE', d: '#92400E' },
    grid: [
      '....ooooo.......',
      '...olllbo.......',
      '...obbbbboooo...',
      '....obbbllllbo..',
      '...obbbo..oobbo.',
      '..obllbo.....obo',
      '.oblcccbbo....oo',
      '.obccwcccbo...oc',
      '.obccccccbo...oc',
      '.obccccccdo....c',
      '.obbbbbbbdo.....',
      '..obdddddo......',
      '...oooooo.......',
      '..obbbbbbo......',
      '..oooooooo......',
      '................',
    ],
  },
  rosary: {
    palette: { o: '#271005', b: '#B45309', l: '#FBBF24', r: '#E11D48', y: '#FEF08A', g: '#F59E0B' },
    grid: [
      '.....oooooo.....',
      '...oobllllboo...',
      '..oboo....ooro..',
      '.oro........obo.',
      '.obo........oro.',
      '.oro........obo.',
      '..obo......oro..',
      '...oorboobroo...',
      '.....oobbbo.....',
      '......ollo......',
      '....oolyyllo....',
      '....olyyyygo....',
      '....oooyyooo....',
      '......oyyo......',
      '......oyyo......',
      '......oooo......',
    ],
  },
  candle: {
    palette: { o: '#2E0412', y: '#FDE047', f: '#FB7185', r: '#E11D48', w: '#FDA4AF' },
    grid: [
      '.....oo.....',
      '....oyyo....',
      '....offo....',
      '.....oo.....',
      '....owwo....',
      '....orro....',
      '....orro....',
      '....orro....',
      '...oorroo...',
      '..oooooooo..',
      '............',
      '............',
    ],
  },
  slate: {
    palette: { o: '#0F172A', s: '#334155', w: '#E2E8F0', c: '#22D3EE', b: '#92400E' },
    grid: [
      '.oooooooooo.',
      'obbbbbbbbbbo',
      'obssssssssbo',
      'obswccssswbo',
      'obsccccsswbo',
      'obswccssswbo',
      'obssssssssbo',
      'obbbbbbbbbbo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
    ],
  },
  spring: {
    palette: { o: '#0F172A', s: '#94A3B8', l: '#E2E8F0', c: '#38BDF8', d: '#475569' },
    grid: [
      '...oooooooooo...',
      '..olllllllllso..',
      '..oooooooooooo..',
      '....oolllllloo..',
      '...olccssddso...',
      '...oooooooooo...',
      '..oolllllloo....',
      '...osddssccco...',
      '...oooooooooo...',
      '....oolllllloo..',
      '...olccssddso...',
      '...oooooooooo...',
      '..olllllllllso..',
      '..osddddddddso..',
      '...oooooooooo...',
      '................',
    ],
  },
  fork: {
    palette: { o: '#082F49', s: '#94A3B8', l: '#E2E8F0', c: '#22D3EE' },
    grid: [
      '..oo....oo..',
      '..ol....ol..',
      '..oc....oc..',
      '..ol....ol..',
      '..occcccco..',
      '...ollllo...',
      '.....ol.....',
      '.....oc.....',
      '.....ol.....',
      '....oooo....',
      '............',
      '............',
    ],
  },
  bowl: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', d: '#B45309', s: '#34D399' },
    grid: [
      '....oooo....',
      '...osssoo...',
      '.oooooooooo.',
      'ollllllllllo',
      'ogggggggggdo',
      '.oggggggddo.',
      '..ogdddddo..',
      '...oooooo...',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  smuggler: {
    palette: { o: '#1C1917', c: '#FB923C', l: '#FED7AA', d: '#9A3412', w: '#E2E8F0' },
    grid: [
      '....oooooooo....',
      '..oocllllllcoo..',
      '.oclccccccccddo.',
      '.occcooooooocdo.',
      'occcowwwwwwoocdo',
      'occcowwwwwwoocdo',
      'occcowowowwoocdo',
      'occcowwwwwwoocdo',
      'occccowwwwwoocdo',
      'occccowowowoocdo',
      '.occccoooooccdo.',
      '.occcccccdddddo.',
      '..oocddddddcoo..',
      '....oooooooo....',
      '................',
      '................',
    ],
  },
  ribbon: {
    palette: { o: '#500724', p: '#F472B6', l: '#FCE7F3', d: '#BE185D', y: '#FDE047' },
    grid: [
      '................',
      '..oooo....oooo..',
      '.olllpo..oplllo.',
      'ollppppo.opppplo',
      'olpppddoopddpppo',
      '.opppddyyddpppo.',
      '..oooppyyppooo..',
      '.....oppppo.....',
      '....opplpppo....',
      '...opppo.opdo...',
      '..opppo...opdo..',
      '..opdo.....opdo.',
      '.opdo.......opdo',
      '.o.oo.......oo.o',
      '................',
      '................',
    ],
  },

  // --- UNCOMMON ---
  catfood: {
    palette: { o: '#0F172A', r: '#F97316', l: '#FED7AA', s: '#CBD5E1', d: '#64748B', c: '#38BDF8', w: '#FFFFFF' },
    grid: [
      '....oooooooo....',
      '..oossssssssoo..',
      '.osllllllllllso.',
      '.osssssssssssso.',
      '.oooooooooooooo.',
      '.orrrrrrrrrrrro.',
      '.orrlrrrrrrooro.',
      '.orrrrooooorrro.',
      '.orrrwccccwcrro.',
      '.orrrwccccwcrro.',
      '.orrrrooooorrro.',
      '.orrrrrrrrrrrro.',
      '.osddddddddddso.',
      '..oooooooooooo..',
      '................',
      '................',
    ],
  },
  cloverpet: {
    palette: { o: '#052E16', g: '#22C55E', l: '#86EFAC', d: '#15803D', w: '#FFFFFF', k: '#0F172A', p: '#F472B6' },
    grid: [
      '...ooo....ooo...',
      '..ollgo..ogllo..',
      '..olgggooggglo..',
      '...ogggggggdo...',
      '..oogllllllgoo..',
      '.ogggggggggggdo.',
      '.ogllggggggllgo.',
      'oglwkggggggwkggo',
      'ogkkggggggggkggo',
      'ogpggggooggpgddo',
      '.oggggggggggddo.',
      '..oggggggggddo..',
      '..oogdggggdgoo..',
      '..oggdo..oggdo..',
      '...ooo....ooo...',
      '................',
    ],
  },
  bell: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', d: '#B45309' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '...olgggo...',
      '...olggdo...',
      '..olgggddo..',
      '..olgggddo..',
      '.olggggdddo.',
      '.oooooooooo.',
      '.....og.....',
      '.....oo.....',
      '............',
      '............',
    ],
  },
  compass: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', c: '#22D3EE', s: '#E2E8F0' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '....oggo....',
      '...ogccgo...',
      '..ogc..cgo..',
      '..og....go..',
      '.og......go.',
      '.os......so.',
      '..o......o..',
      '............',
      '............',
      '............',
    ],
  },
  dice: {
    palette: { o: '#1E1B4B', r: '#F43F5E', l: '#FDA4AF', w: '#FEF08A', d: '#9F1239' },
    grid: [
      '.oooooooooo.',
      'olllllllllro',
      'olwrrrlrwlro',
      'olrrrrrrrlro',
      'olrrrwrrrlro',
      'olrrrrrrrlro',
      'olwrrrlrwlro',
      'oddddddddddo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
    ],
  },
  horseshoe: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', d: '#B45309' },
    grid: [
      '..oo....oo..',
      '.olgo..ogdo.',
      '.oggo..ogdo.',
      '.oggo..ogdo.',
      '.oggo..ogdo.',
      '..oggoogdo..',
      '..olggggdo..',
      '...ogdddo...',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  ledger: {
    palette: { o: '#064E3B', g: '#10B981', l: '#A7F3D0', y: '#FACC15', p: '#FEF3C7' },
    grid: [
      '.oooooooooo.',
      'ogggggggggpo',
      'ogyyggggggpo',
      'ogggggllggpo',
      'ogggggggggpo',
      'ogyyggggggpo',
      'ogggggggggpo',
      'oppppppppppo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
    ],
  },
  chalice: {
    palette: { o: '#450A0A', r: '#EF4444', l: '#FCA5A5', g: '#FBBF24', d: '#991B1B' },
    grid: [
      '..oooooooo..',
      '..orrrrrro..',
      '..olrrrrdo..',
      '...orrrdo...',
      '....oggo....',
      '....oggo....',
      '....oggo....',
      '...oggggo...',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  prism: {
    palette: { o: '#082F49', c: '#22D3EE', l: '#E0F2FE', p: '#C084FC', d: '#0284C7' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '...olccpo...',
      '..olccpppo..',
      '..occcppdo..',
      '.olcccppddo.',
      '.occcccdddo.',
      'oooooooooooo',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  book: {
    palette: { o: '#172554', b: '#3B82F6', l: '#93C5FD', y: '#FDE047', p: '#FEF3C7' },
    grid: [
      '..oooooooo..',
      '.obbbbbbbpo.',
      '.oblyybbbpo.',
      '.obbyybbbpo.',
      '.obbbbbbbpo.',
      '.obllllbbpo.',
      '.obbbbbbbpo.',
      '.oppppppppo.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  ward6: {
    palette: { o: '#082F49', c: '#38BDF8', l: '#E0F2FE', r: '#F43F5E' },
    grid: [
      '...oooooo...',
      '..occcccco..',
      '.oclcccccco.',
      '.occorrcoco.',
      '.occrccrcco.',
      '.occorrcoco.',
      '..occcccco..',
      '...occcco...',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  daemonbell: {
    palette: { o: '#2E0412', r: '#F43F5E', l: '#FDA4AF', d: '#881337', y: '#FDE047' },
    grid: [
      '..oo....oo..',
      '...or..ro...',
      '..oorrrroo..',
      '..orllrrdo..',
      '.oorrrrrdoo.',
      '.oryrrrrddo.',
      '.oorrrrrddo.',
      '..oooooooo..',
      '.....or.....',
      '.....oo.....',
      '............',
      '............',
    ],
  },
  flask: {
    palette: { o: '#064E3B', g: '#34D399', l: '#A7F3D0', c: '#22D3EE', s: '#E2E8F0' },
    grid: [
      '....oooo....',
      '....osso....',
      '....occo....',
      '...occcco...',
      '..oggggggo..',
      '.ogllgggggo.',
      '.oggggggggo.',
      '.ooggggggoo.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  hourglass: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', c: '#38BDF8' },
    grid: [
      '..oooooooo..',
      '..oggggggo..',
      '...occcco...',
      '....ollo....',
      '.....oo.....',
      '....oggo....',
      '...olgggo...',
      '..oggggggo..',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  holywater: {
    palette: { o: '#0C4A6E', c: '#38BDF8', l: '#E0F2FE', y: '#FDE047' },
    grid: [
      '....oooo....',
      '....oyyo....',
      '....occo....',
      '...olccco...',
      '..olccccco..',
      '..occyycco..',
      '..occcccco..',
      '...occcco...',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  blindfold: {
    palette: { o: '#090D16', d: '#1E293B', s: '#475569', l: '#94A3B8', r: '#F43F5E', y: '#FDA4AF' },
    grid: [
      '................',
      '................',
      '................',
      '..ooooooooooo...',
      '.osllllllllldo..',
      'osdddooooodddoo.',
      'odddorrrrodddsso',
      'odddoryyrodddooo',
      'odddorrrrodddso.',
      'oddddooooodddo..',
      '.osdddddddddo.oo',
      '..oooooooooo.odo',
      '............odo.',
      '.............oo.',
      '................',
      '................',
    ],
  },
  watch: {
    palette: { o: '#1E293B', g: '#FBBF24', l: '#FEF08A', w: '#F8FAFC', c: '#38BDF8' },
    grid: [
      '....oooo....',
      '....oggo....',
      '..oooooooo..',
      '.olwwwwwwgo.',
      '.owwcoowwgo.',
      '.owwwccwwgo.',
      '.owwwwwwwgo.',
      '..oggggggo..',
      '...oooooo...',
      '............',
      '............',
      '............',
    ],
  },
  medallion: {
    palette: { o: '#064E3B', g: '#FACC15', l: '#FEF08A', y: '#FDE047', c: '#22D3EE', m: '#F43F9E', d: '#B45309' },
    grid: [
      '...ooo....ooo...',
      '...occo..ommo...',
      '....occoommo....',
      '.....occmmo.....',
      '.....ooggoo.....',
      '...oogllllgoo...',
      '..oglccccccggo..',
      '..ogcllyyccggo..',
      '..ogcyyggmmggo..',
      '..ogcmmmmmmggo..',
      '..oggggggggddo..',
      '...oogddddgoo...',
      '.....oooooo.....',
      '................',
      '................',
      '................',
    ],
  },
  jade: {
    palette: { o: '#052E16', g: '#10B981', l: '#6EE7B7', d: '#047857', y: '#FACC15', r: '#F43F5E' },
    grid: [
      '......oooo......',
      '......oyyo......',
      '....oooooooo....',
      '...ogllllllgo...',
      '..oglggggggddo..',
      '..ogggooooggdo..',
      '..oggo...oggdo..',
      '..oggo...oggdo..',
      '..ogggooooggdo..',
      '..oggggggggddo..',
      '...ogdddddddo...',
      '....oooooooo....',
      '......oyyo......',
      '.....orrrro.....',
      '.....or..ro.....',
      '.....oo..oo.....',
    ],
  },
  corsair: {
    palette: { o: '#1C1917', g: '#F59E0B', l: '#FEF08A', y: '#FDE047', d: '#0F172A', r: '#EF4444', w: '#F8FAFC' },
    grid: [
      '......oooo......',
      '....oogllgoo....',
      '...ogddddddgo...',
      '..ogdddrddddgo..',
      '.ogdddrrrddddgo.',
      '.ogdddrlrddddgo.',
      'ogddddrlrdddddgo',
      'ogddgggygggdgdgo',
      'ogddddwlwdddddgo',
      '.ogdddwlwddddgo.',
      '.ogdddwwwddddgo.',
      '..ogdddwddddgo..',
      '...ogddddddgo...',
      '....ooggggoo....',
      '......oooo......',
      '................',
    ],
  },
  lantern: {
    palette: { o: '#450A0A', r: '#EF4444', d: '#B91C1C', y: '#FACC15', l: '#FEF08A' },
    grid: [
      '......oooo......',
      '.....oy..yo.....',
      '....oooooooo....',
      '....oyyyyyyo....',
      '..oorrrrrrrroo..',
      '.orrrlyyyylrrdo.',
      '.orrrlylllyrrdo.',
      '.orrryllllryrdo.',
      '.orrrlylllyrrdo.',
      '.orrrlyyyylrrdo.',
      '..oorrrrrrrdoo..',
      '....oyyyyyyo....',
      '....oooooooo....',
      '......oyyo......',
      '.....orrrro.....',
      '......oooo......',
    ],
  },
  map: {
    palette: { o: '#451A03', p: '#FEF3C7', d: '#D97706', c: '#38BDF8', r: '#EF4444', k: '#78350F' },
    grid: [
      '................',
      '.oooooooooooooo.',
      'opppddppppddpppo',
      'oppccccppppppppo',
      'oppcccppppprrppo',
      'opppppkpppprpppo',
      'oppppkppprppprpo',
      'opppppkppprrrppo',
      'oppppkppprppprpo',
      'oppppppppprrpppo',
      'opppddppppppccpo',
      'opppddppppccccpo',
      'oddddddddddddddo',
      '.oooooooooooooo.',
      '................',
      '................',
    ],
  },
  incense: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', d: '#B45309', p: '#F472B6', w: '#FCE7F3', r: '#EF4444' },
    grid: [
      '......oo........',
      '.....owwo...oo..',
      '......oppo.owwo.',
      '.....owwo..oppo.',
      '......or....or..',
      '......oo....oo..',
      '.....oog....go..',
      '...oooggggggooo.',
      '..ollllllllllldo',
      '..ogggggggggggdo',
      '..ogggddddddggdo',
      '...ogggggggggdo.',
      '....oogddddgoo..',
      '...oggo....ogdo.',
      '...ooo......ooo.',
      '................',
    ],
  },

  // --- RARE (RẤT HIẾM) ---
  blessedbell: {
    palette: { o: '#082F49', c: '#38BDF8', l: '#E0F2FE', p: '#F472B6', y: '#FDE047' },
    grid: [
      '....oooo....',
      '....oyyo....',
      '...olccco...',
      '..olccppco..',
      '..occpppco..',
      '.olcccppcco.',
      '.olccccccco.',
      '.oooooooooo.',
      '.....oy.....',
      '.....oo.....',
      '............',
      '............',
    ],
  },
  blessedprism: {
    palette: { o: '#082F49', c: '#22D3EE', l: '#E0F2FE', p: '#F472B6', y: '#FDE047' },
    grid: [
      '.....oo.....',
      '....oyyo....',
      '...olccpo...',
      '..olccpppo..',
      '.olccyyccpo.',
      '.occcyyccco.',
      'oooooooooooo',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  orchardcrest: {
    palette: { o: '#052E16', g: '#22C55E', l: '#86EFAC', d: '#15803D', c: '#22D3EE', y: '#FACC15', w: '#FEF9C3' },
    grid: [
      '..oooooooooooo..',
      '.ocllllllllllco.',
      '.ocggggggggggco.',
      '.ocggoo..oogdco.',
      '.ocgoyyggyygdco.',
      '.ocgoywggywgdco.',
      '.ocggyyyyyygdco.',
      '.ocggoyyyyogdco.',
      '..ocgggyyggdco..',
      '..ocgggyyggdco..',
      '...ocgggggdco...',
      '...ocgddddcco...',
      '....occcccco....',
      '.....ooccoo.....',
      '......oooo......',
      '................',
    ],
  },
  scales: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', d: '#B45309', c: '#38BDF8', w: '#E0F2FE' },
    grid: [
      '.......oo.......',
      '......ollo......',
      '.oooooooooooooo.',
      '.ogllgggggglldo.',
      '..o....og....o..',
      '.o.o...og...o.o.',
      'o..o...og...o..o',
      'olco...og...oclo',
      'occco..og..occco',
      '.ooo...og...ooo.',
      '.......og.......',
      '......oggo......',
      '.....ogllgo.....',
      '...oogggggdoo...',
      '..oooooooooooo..',
      '................',
    ],
  },
  starcompass: {
    palette: { o: '#082F49', c: '#38BDF8', l: '#E0F2FE', y: '#FDE047', g: '#F59E0B', d: '#0369A1' },
    grid: [
      '.......oo.......',
      '......oyyo......',
      '......oyyo......',
      '....oocyycoo....',
      '...occlgglcco...',
      '..ocllgyygllco..',
      '..oclgyllgycco..',
      'ooyygyllllgyyyoo',
      'ooyygyllllgyyyoo',
      '..occgyllgydco..',
      '..occcgyygddco..',
      '...occdggddco...',
      '....oocyycoo....',
      '......oyyo......',
      '......oyyo......',
      '.......oo.......',
    ],
  },
  fortunemirror: {
    palette: { o: '#082F49', c: '#22D3EE', l: '#E0F2FE', g: '#FBBF24' },
    grid: [
      '...oooooo...',
      '..oggggggo..',
      '.oglccccggo.',
      '.ogclllccgo.',
      '.ogclccccgo.',
      '.ogccccccgo.',
      '..oggggggo..',
      '....oggo....',
      '....oggo....',
      '....oooo....',
      '............',
      '............',
    ],
  },
  crimsonhour: {
    palette: { o: '#2E0412', r: '#F43F5E', l: '#FDA4AF', c: '#22D3EE' },
    grid: [
      '..oooooooo..',
      '..occcccco..',
      '...orrrro...',
      '....ollo....',
      '.....oo.....',
      '....orro....',
      '...olrrro...',
      '..occcccco..',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  bloodcompass: {
    palette: { o: '#2E0412', r: '#F43F5E', l: '#FDA4AF', d: '#881337', c: '#38BDF8', w: '#FFF1F2' },
    grid: [
      '......oooo......',
      '....oorllroo....',
      '...orddddddro...',
      '..ordddwwddddo..',
      '.ordddwrrwddddo.',
      '.ordddrrrrddddo.',
      'ordddrrllrrddddo',
      'orddcrrllrrccddo',
      'ordddrrllrrddddo',
      '.ordddrrrrddddo.',
      '.ordddwrrwddddo.',
      '..ordddwwddddo..',
      '...orddddddro...',
      '....oorrrroo....',
      '......oooo......',
      '................',
    ],
  },
  scholarcompass: {
    palette: { o: '#082F49', b: '#3B82F6', c: '#38BDF8', l: '#E0F2FE', y: '#FDE047', g: '#F59E0B' },
    grid: [
      '......oooo......',
      '.....ogllgo.....',
      '...oogbbbbgoo...',
      '..ogbbccccbbgo..',
      '..ogbccllccggo..',
      '.ogbbcllllcbbgo.',
      '.ogbcclgglcbbgo.',
      '.ogbbcyyyycbbgo.',
      '.ogbcclgglcbbgo.',
      '.ogbbcllllcbbgo.',
      '..ogbccllccbgo..',
      '..ogbbccccbbgo..',
      '...oogbbbbgoo...',
      '.....oggggo.....',
      '......oooo......',
      '................',
    ],
  },
  tributechalice: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', c: '#38BDF8' },
    grid: [
      '..oooooooo..',
      '..olllllgo..',
      '..oggccggo..',
      '...oggggo...',
      '....oggo....',
      '....oggo....',
      '...ogccgo...',
      '..oggggggo..',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  spyglass: {
    palette: { o: '#082F49', g: '#FBBF24', c: '#38BDF8', l: '#E0F2FE', b: '#92400E' },
    grid: [
      '.......oooo.',
      '......occlo.',
      '.....ogccco.',
      '....ogggo...',
      '...obbbo....',
      '..ogggo.....',
      '.oggbo......',
      '.oooo.......',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  harmonybell: {
    palette: { o: '#082F49', c: '#22D3EE', m: '#F43F9E', l: '#E0F2FE' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '...occcmo...',
      '...occmmmo..',
      '..olccmmmmo.',
      '..occmmmmmo.',
      '.olcccmmmmo.',
      '.oooooooooo.',
      '.....ol.....',
      '.....oo.....',
      '............',
      '............',
    ],
  },

  // --- EPIC (SỬ THI) ---
  goldpepper: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF9C3', p: '#A855F7', d: '#B45309' },
    grid: [
      '.......oo...',
      '......oppo..',
      '.....oggo...',
      '....ollgo...',
      '...ollggo...',
      '..ollggdo...',
      '..olggddo...',
      '..oggddo....',
      '...oddo.....',
      '....oo......',
      '............',
      '............',
    ],
  },
  diamond: {
    palette: { o: '#2E1065', c: '#22D3EE', l: '#F0F9FF', p: '#C084FC', d: '#0284C7' },
    grid: [
      '...oooooo...',
      '..olllllco..',
      '.olcccpppco.',
      'olcccppppddo',
      '.occcpppddo.',
      '..occppddo..',
      '...ocppdo...',
      '....oddo....',
      '.....oo.....',
      '............',
      '............',
      '............',
    ],
  },
  pendulum: {
    palette: { o: '#2E1065', g: '#FBBF24', p: '#C084FC', l: '#E9D5FF' },
    grid: [
      '..oooooooo..',
      '..oggggggo..',
      '.....oo.....',
      '.....og.....',
      '.....og.....',
      '....oppo....',
      '...oplppo...',
      '...oppppo...',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  tarot: {
    palette: { o: '#2E1065', p: '#A855F7', l: '#F3E8FF', y: '#FDE047', c: '#22D3EE' },
    grid: [
      '..oooooooo..',
      '.oyyyyyyyyo.',
      '.oyppccppyo.',
      '.oypllllpyo.',
      '.oypyyyypoy.'.slice(0, 12),
      '.oypllllpyo.',
      '.oyppccppyo.',
      '.oyyyyyyyyo.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  mirror: {
    palette: { o: '#2E1065', p: '#C084FC', r: '#F43F5E', l: '#F3E8FF' },
    grid: [
      '...oooooo...',
      '..oppppppo..',
      '.oprllllrpo.',
      '.oprlrrlrpo.',
      '.oprrrrrrpo.',
      '..oppppppo..',
      '....oppo....',
      '....oppo....',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  chest: {
    palette: { o: '#1E1B4B', r: '#EF4444', l: '#FCA5A5', d: '#991B1B', s: '#E2E8F0', c: '#38BDF8', g: '#FACC15', y: '#FEF08A' },
    grid: [
      '......oooo......',
      '.....oyggyo.....',
      '......oooo......',
      '..oooo....oooo..',
      '.osllso..osllso.',
      '.osssso..osssso.',
      '.oooooo..oooooo.',
      '.orllro..orrrdo.',
      '.orrrro..orrrdo.',
      '.orrrro..orrrdo.',
      '.orrrro..orrrdo.',
      '..orrrroorrrdo..',
      '..oorrrrrrrdoo..',
      '...oorrrrrdoo...',
      '.....oooooo.....',
      '................',
    ],
  },
  scythe: {
    palette: { o: '#1E1B4B', g: '#FBBF24', l: '#FEF08A', p: '#C084FC', b: '#78350F' },
    grid: [
      '..oooooooo..',
      '.olllllgggo.',
      '.ogggppgggo.',
      '..ooo...obo.',
      '.......obo..',
      '......obo...',
      '.....obo....',
      '....obo.....',
      '...ooo......',
      '............',
      '............',
      '............',
    ],
  },
  key: {
    palette: { o: '#1E1B4B', s: '#E2E8F0', l: '#FFFFFF', p: '#C084FC', c: '#22D3EE' },
    grid: [
      '..oooo......',
      '.olsslo.....',
      '.oscclo.....',
      '.olssloooooo',
      '..ooooosslso',
      '.......os.so',
      '.......o..oo',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  scroll666: {
    palette: { o: '#2E0412', p: '#FEF3C7', d: '#D97706', r: '#F43F5E', l: '#FDA4AF', g: '#FBBF24' },
    grid: [
      '.oooooooooooooo.',
      'ogllllllllllllgo',
      'oddddddddddddddo',
      '.ooppppppppppoo.',
      '..opprrprrpprpo.',
      '..opprpprppprpo.',
      '..opprrprrpprpo.',
      '..opppprppprppo.',
      '..opprrprrpprpo.',
      '..oppppllllpppo.',
      '..opppplrrlpppo.',
      '..oppppllllpppo.',
      '.ooppppppppppoo.',
      'ogllllllllllllgo',
      'oddddddddddddddo',
      '.oooooooooooooo.',
    ],
  },
  sigil: {
    palette: { o: '#1E1B4B', p: '#C084FC', r: '#F43F5E', c: '#22D3EE', l: '#F8FAFC', d: '#6D28D9' },
    grid: [
      '......oooo......',
      '.....ocllco.....',
      '...oopccccpoo...',
      '..opccooooocpo..',
      '..ocoooorrooco..',
      '.opcorrrrrroppo.',
      '.occooorllrocco.',
      '.oclrrllllrrlco.',
      '.occooorllrocco.',
      '.opcorrrrrroppo.',
      '..ocoooorrooco..',
      '..opccooooocpo..',
      '...oopccccpoo...',
      '.....ocddco.....',
      '......oooo......',
      '................',
    ],
  },
  lexicon: {
    palette: { o: '#2E1065', p: '#9333EA', d: '#581C87', l: '#E9D5FF', g: '#FBBF24', y: '#FEF08A', w: '#FEF3C7' },
    grid: [
      '..oooooooooooo..',
      '.oggggggggggggo.',
      '.ogppppppppppwo.',
      '.ogplpppppppgwo.',
      '.ogppppypppppwo.',
      '.ogpppyyyppppwo.',
      '.ogppyyyyypppwo.',
      '.ogpppyyyppppwo.',
      '.ogppppypppppwo.',
      '.ogppppppppppwo.',
      '.ogplddddddpgwo.',
      '.ogggggggggggwo.',
      '.odwwwwwwwwwwwo.',
      '..oooooooooooo..',
      '................',
      '................',
    ],
  },
  stone: {
    palette: { o: '#2E1065', p: '#C084FC', d: '#7E22CE', l: '#F3E8FF', r: '#F43F9E', g: '#FACC15', y: '#FEF08A' },
    grid: [
      '......oooo......',
      '.....olllpo.....',
      '....ollppppo....',
      '...olppggppdo...',
      '..olppgyygppdo..',
      '.olpppryyrrppdo.',
      '.olpprryyrrppdo.',
      '.oppprggggpppdo.',
      '.opppprggppppdo.',
      '..oppppggpppdo..',
      '...opppggppdo...',
      '....opppppdo....',
      '.....opdddo.....',
      '......oooo......',
      '................',
      '................',
    ],
  },
  monocle: {
    palette: { o: '#2E1065', g: '#FBBF24', l: '#FEF08A', d: '#B45309', c: '#22D3EE', w: '#E0F2FE' },
    grid: [
      '....oooooooo....',
      '..oogllllllgoo..',
      '.oglccccccccggo.',
      '.ogccwwwcccccgo.',
      '.ogccwwccccccgo.',
      '.ogcwccccccccgo.',
      '.ogccccccccddgo.',
      '.ogccccccccddgo.',
      '..oggddddddggo..',
      '....ooooooooog..',
      '............og..',
      '...........ogo..',
      '...........og...',
      '...........og...',
      '............oo..',
      '................',
    ],
  },
  abacus: {
    palette: { o: '#2E0412', g: '#FBBF24', d: '#92400E', r: '#F43F5E', l: '#FDA4AF', s: '#CBD5E1' },
    grid: [
      '................',
      '.oooooooooooooo.',
      'oggggggggggggggo',
      'ogssrrssrrssssgo',
      'ogssllssllssssgo',
      'ogssssssssssssgo',
      'ogssssssrrssrrgo',
      'ogssssssllssllgo',
      'ogssssssssssssgo',
      'ogssrrssrrssssgo',
      'ogssllssllssssgo',
      'oddddddddddddddo',
      '.oooooooooooooo.',
      '................',
      '................',
      '................',
    ],
  },
  blade: {
    palette: { o: '#0F172A', s: '#E2E8F0', l: '#FFFFFF', c: '#22D3EE', g: '#FBBF24', d: '#64748B', r: '#F43F5E' },
    grid: [
      '.............oo.',
      '............olso',
      '...........olsco',
      '..........olscdo',
      '.........olscdo.',
      '........olscdo..',
      '.......olscdo...',
      '......olscdo....',
      '....ooolscdo....',
      '...oggggggo.....',
      '....ooggdo......',
      '...orroo........',
      '..orro..........',
      '.oggo...........',
      '.ooo............',
      '................',
    ],
  },
  choir: {
    palette: { o: '#1E1B4B', c: '#22D3EE', p: '#C084FC', m: '#F43F9E', l: '#F8FAFC', y: '#FDE047' },
    grid: [
      '.......oo.......',
      '......ollo......',
      '.....olccmo.....',
      '....olccmmmo....',
      '...olccppmmmo...',
      '..olccppppmmmo..',
      '.ollcppyyppmmmo.',
      '.occcpyyyypmmmo.',
      'olcccppyypppmmmo',
      'occcccppppmmmmmo',
      'oooooooooooooooo',
      '....cc.yy.mm....',
      '...cc..yy..mm...',
      '..cc...yy...mm..',
      '................',
      '................',
    ],
  },
  censer: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', d: '#B45309', p: '#C084FC', w: '#F3E8FF' },
    grid: [
      '.......oo.......',
      '......owwo......',
      '.....oppo.......',
      '......owwo......',
      '....oooooooo....',
      '..oogllllllgoo..',
      '.o.oggggggggo.o.',
      'og.ogllggllgo.go',
      '.oooggggggggooo.',
      '...ogggggggdo...',
      '....ogdddddo....',
      '....oooooooo....',
      '...oggo..ogdo...',
      '...oggo..ogdo...',
      '...ooo....ooo...',
      '................',
    ],
  },
  blackflag: {
    palette: { o: '#090D16', s: '#334155', d: '#1E293B', l: '#F8FAFC', g: '#FBBF24', r: '#F43F5E' },
    grid: [
      '..oooooooooooo..',
      '.ogssssssssssgo.',
      '.ogddddddddddgo.',
      '.ogdddlllldddgo.',
      '.ogddllllllddgo.',
      '.ogddlrllrlddgo.',
      '.ogddllllllddgo.',
      '.ogdddlllldddgo.',
      '.ogdddlololddgo.',
      '.ogddddddddddgo.',
      '.oggggggggggggo.',
      '.ogddggggggddgo.',
      '..oooooooooooo..',
      '................',
      '................',
      '................',
    ],
  },
  altar: {
    palette: { o: '#2E1065', p: '#F472B6', l: '#FCE7F3', g: '#FBBF24', y: '#FEF08A', s: '#CBD5E1', d: '#64748B' },
    grid: [
      '.......oo.......',
      '......oyyo......',
      '.....oyppyo.....',
      '.....olppl......',
      '......oggo......',
      '.....oggggo.....',
      '..oooooooooooo..',
      '.osllllllllllso.',
      '.osggggggggggso.',
      '..osddppppddso..',
      '..osddpllpddso..',
      '..osddppppddso..',
      '.osggggggggggso.',
      'osddddddddddddso',
      'oooooooooooooooo',
      '................',
    ],
  },

  // --- LEGENDARY (HUYỀN THOẠI) ---
  eye: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF9C3', c: '#22D3EE', w: '#FFFFFF' },
    grid: [
      '.....oo.....',
      '....oggo....',
      '..oogllgoo..',
      '.ogwwwwwwgo.',
      'oogwwccwwgoo',
      'olwwwccwwwlo',
      '.ogwwwwwwgo.',
      '..oogllgoo..',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  seven: {
    palette: { o: '#450A0A', r: '#EF4444', p: '#FCA5A5', g: '#FACC15', l: '#FEF9C3', d: '#B45309' },
    grid: [
      '.....oooooo.....',
      '....olppppgo....',
      '....orrrrrro....',
      '.......oorro....',
      '......orrrdo....',
      '.oo..orrrdo..oo.',
      '.ogo.orrrdo.ogo.',
      '.oggooorroooggo.',
      '.oglgggggggglgo.',
      '.oggrggllggrggo.',
      '.ogggggggggggdo.',
      '.ollllllllllldo.',
      '.oddddddddddddo.',
      '..oooooooooooo..',
      '................',
      '................',
    ],
  },
  goldclover: {
    palette: { o: '#451A03', g: '#FACC15', l: '#FEF9C3', e: '#34D399', d: '#B45309' },
    grid: [
      '....ooo..ooo....',
      '...ollgoogggo...',
      '..olllgoogggdo..',
      '..olgggddgggdo..',
      '...ogggeeggdo...',
      '.ooooggeeggoooo.',
      'ollgggeeeegggddo',
      'olggggeeeeggggdo',
      'oggggddeeddggggo',
      '.ooooggddggoooo.',
      '...ogggddggdo...',
      '..olgggddgggdo..',
      '...ooddoogddo...',
      '....ooo.ogdo....',
      '........ogdo....',
      '.........oo.....',
    ],
  },
  chronometer: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', c: '#22D3EE', w: '#FFFFFF' },
    grid: [
      '....oooo....',
      '..ooggggoo..',
      '.ogwwwwwwgo.',
      '.owwcoowwgo.',
      '.owwwccwwgo.',
      '.owwwoowwgo.',
      '.ogwwwwwwgo.',
      '..ooggggoo..',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  contract: {
    palette: { o: '#2E0412', p: '#FEF3C7', d: '#B45309', r: '#EF4444', l: '#FDA4AF', g: '#FBBF24' },
    grid: [
      '.oooooooooooooo.',
      'oggggggggggggggo',
      'oddddddddddddddo',
      '.ooppppppppppoo.',
      '..opprrrrrrpppo.',
      '..opppppppppppo.',
      '..opprrrrpppppo.',
      '..opppppppppppo.',
      '..oppppprrppppo.',
      '..opppprllrpppo.',
      '..opppprrrrpppo.',
      '..oppppprrppppo.',
      '.ooppppppppppoo.',
      'oggggggggggggggo',
      'oddddddddddddddo',
      '.oooooooooooooo.',
    ],
  },
  astrolabe: {
    palette: { o: '#082F49', g: '#FBBF24', c: '#22D3EE', l: '#FEF9C3' },
    grid: [
      '...oooooo...',
      '..ogllllgo..',
      '.ogccooocgo.',
      '.ogcggggcgo.',
      '.ogcglggcgo.',
      '.ogccooocgo.',
      '..oggggggo..',
      '...oooooo...',
      '....oggo....',
      '...oooooo...',
      '............',
      '............',
    ],
  },
  sniper: {
    palette: { o: '#0F172A', c: '#22D3EE', r: '#F43F5E', l: '#FDA4AF', d: '#9F1239', w: '#FFF1F2' },
    grid: [
      '.......oo.......',
      '......occo......',
      '...oooccccooo...',
      '..occloooolcco..',
      '.oclooorrroolco.',
      '.ocooorllrrooco.',
      'occoorlrooooccoo',
      'occoorlrooooccoo',
      'occoorlrooooccoo',
      '.ocooorllrrooco.',
      '.oclooorrroolco.',
      '..occloooolcco..',
      '...oooccccooo...',
      '......occo......',
      '.......oo.......',
      '................',
    ],
  },
  symphony: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF9C3', d: '#B45309', c: '#22D3EE', m: '#F43F9E', e: '#34D399' },
    grid: [
      '.......oo.......',
      '..oo..ollo..oo..',
      '.ollo.oggo.ollo.',
      '.ogggoogggooggo.',
      '.oggggggggggggo.',
      '.oglggcggmgglgo.',
      '.ogggggggggggdo.',
      '.oggeggccggegdo.',
      '.ogggggggggggdo.',
      '.ollllllllllldo.',
      '.oddddddddddddo.',
      '..oooooooooooo..',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  admiral: {
    palette: { o: '#0F172A', n: '#1E293B', g: '#FBBF24', l: '#FEF9C3', d: '#B45309', r: '#EF4444' },
    grid: [
      '......oooo......',
      '....oorrrroo....',
      '....oorllroo....',
      '...ooggggggoo...',
      '..oggnnnnnnggo..',
      '.ognnnnllnnnngo.',
      'ognnnnllllnnnngo',
      'ognnnnnllnnnnngo',
      'oggggggggggggggo',
      '.oglllllllllldo.',
      '..oogddddddgoo..',
      '....oooooooo....',
      '.....og..go.....',
      '.....oo..oo.....',
      '................',
      '................',
    ],
  },
  cannon: {
    palette: { o: '#0F172A', s: '#475569', d: '#1E293B', g: '#FBBF24', b: '#92400E', r: '#EF4444', y: '#FEF08A' },
    grid: [
      '................',
      '.............yo.',
      '............ryo.',
      '....oooooooo.o..',
      '..ooggggggsso...',
      '.ogggsssssssso..',
      '.ogggssssddddo..',
      '.ogggddddddddo..',
      '..oogggggddoo...',
      '....oobbbboo....',
      '...obboooobbo...',
      '..obbooggoobbo..',
      '..obbooggoobbo..',
      '...obboooobbo...',
      '....oooooooo....',
      '................',
    ],
  },
  halo: {
    palette: { o: '#451A03', g: '#FDE047', l: '#FEF9C3', d: '#D97706', c: '#22D3EE', p: '#F472B6' },
    grid: [
      '.......oo.......',
      '......occo......',
      '................',
      '...oooooooooo...',
      '.oogllllllllgoo.',
      'ogllooooooooogdo',
      'oglo........ogdo',
      'oglo...pp...ogdo',
      'oglo........ogdo',
      'ogllooooooooogdo',
      '.oogggggggggdoo.',
      '...oooooooooo...',
      '......occo......',
      '.......oo.......',
      '................',
      '................',
    ],
  },
  cross: {
    palette: { o: '#082F49', g: '#FDE047', l: '#FEF9C3', c: '#22D3EE' },
    grid: [
      '....oooo....',
      '....ollo....',
      '.oooolloooo.',
      'olllcccccllo',
      'ogggccccgggo',
      '.ooooggoooo.',
      '....oggo....',
      '....oggo....',
      '....oggo....',
      '....oooo....',
      '............',
      '............',
    ],
  },
  lucifer: {
    palette: { o: '#19040C', r: '#E11D48', l: '#FDA4AF', d: '#881337', g: '#FACC15', y: '#FEF08A' },
    grid: [
      '.oo..........oo.',
      '.ogo........ogo.',
      '.orgo......ogro.',
      '.orrgooooogrrro.',
      '..orllrrrrllro..',
      '..orrrrrrrrrro..',
      '..orroorrrrooo..',
      '..oroygrogyrdo..',
      '..orrrrrrrrddo..',
      '...orrrddrrdo...',
      '...orrroorrdo...',
      '....orrrrrdo....',
      '....ordddddo....',
      '.....oooooo.....',
      '................',
      '................',
    ],
  },
  sovereign: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF9C3', c: '#22D3EE', r: '#F43F5E' },
    grid: [
      '.....oo.....',
      '.oo.olco.oo.',
      '.ogoolloogo.',
      '.ogcgrrgcgo.',
      '.oglgggglgo.',
      '.oggggggggo.',
      '.olllllllgo.',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  bonedie: {
    palette: { o: '#1C1917', w: '#F5F5F4', d: '#A8A29E', r: '#EF4444' },
    grid: [
      '..oooooooo..',
      '.owwwwwwwwo.',
      '.owrwwwwrwo.',
      '.owwwdwwwwo.',
      '.owwwrwwwwo.',
      '.owwwdwwwwo.',
      '.owrwwwwrwo.',
      '.owddddddwo.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  obsidiandie: {
    palette: { o: '#09090B', k: '#27272A', i: '#818CF8', l: '#C7D2FE', c: '#22D3EE' },
    grid: [
      '..oooooooo..',
      '.okiiiiiiio.',
      '.okikkkkiko.',
      '.oklkkklkko.',
      '.okkkckkkko.',
      '.oklkkklkko.',
      '.okikkkkiko.',
      '.okkkkkkkko.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  diceshaker: {
    palette: { o: '#1E1B4B', m: '#6366F1', l: '#C7D2FE', d: '#312E81', g: '#FBBF24' },
    grid: [
      '...oooooo...',
      '..ollllllo..',
      '..oggggggo..',
      '..ommmmmmo..',
      '.oomlmmlmoo.',
      '.ommmmmmmmo.',
      '.omddmmddmo.',
      '..omddddmo..',
      '..ooddddoo..',
      '...oooooo...',
      '............',
      '............',
    ],
  },
  ivorydie: {
    palette: { o: '#3B0764', w: '#FEFCE8', p: '#F472B6', g: '#FACC15', d: '#E5E7EB' },
    grid: [
      '..oooooooo..',
      '.owwwwwwwwo.',
      '.owpwwwwpwo.',
      '.owwwggwwwo.',
      '.owwgpggwwo.',
      '.owwwggwwwo.',
      '.owpwwwwpwo.',
      '.oddddddddo.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  hellcube: {
    palette: { o: '#1F050B', k: '#27272A', r: '#EF4444', f: '#F97316', y: '#FEF08A', d: '#991B1B' },
    grid: [
      '......oooo......',
      '....ookffkoo....',
      '..ookkkyykkkoo..',
      '.okkkkffkkkkkko.',
      '.okffkkkkkkffko.',
      '.okfkyykkfykfko.',
      '.okkkffkkffkkko.',
      '.okkkrrffrrkkko.',
      '.okffrryyrrffko.',
      '.okkkrrffrrkkko.',
      '.okddkrrrrkddko.',
      '..ookddrrddkoo..',
      '....ookrrkoo....',
      '......oooo......',
      '................',
      '................',
    ],
  },
  cataclysmdie: {
    palette: { o: '#17153B', i: '#818CF8', c: '#22D3EE', p: '#E879F9', l: '#F8FAFC', d: '#4338CA' },
    grid: [
      '.......oo.......',
      '.....oolloo.....',
      '...ooccllppoo...',
      '..occlciipplpo..',
      '.occlcciiplpppo.',
      '.occclciiplpppo.',
      '.occcciillipppo.',
      '.occcciillipppo.',
      '.occcddiipddppo.',
      '.occcddiipddppo.',
      '..occddiipddpo..',
      '...ooddiipdoo...',
      '.....ooddoo.....',
      '.......oo.......',
      '................',
      '................',
    ],
  },
  omegadie: {
    palette: { o: '#2E1065', g: '#FBBF24', l: '#FEF08A', i: '#818CF8', r: '#F43F5E' },
    grid: [
      '..oooooooo..',
      '.ogllllllgo.',
      '.olrgggglro.',
      '.ogiiiiiigo.',
      '.ogirrrirgo.',
      '.ogiiiiiigo.',
      '.olrgggglro.',
      '.oggggggggo.',
      '..oooooooo..',
      '....oggo....',
      '............',
      '............',
    ],
  },
  vitalelixir: {
    palette: { o: '#1A0A12', w: '#E2E8F0', r: '#F43F5E', l: '#FDA4AF', g: '#34D399' },
    grid: [
      '....oooo....',
      '....owwo....',
      '....oggo....',
      '...oowwoo...',
      '..owrllwwo..',
      '.owrrllrrwo.',
      '.owrrrrrrwo.',
      '.owrrrrrrwo.',
      '..owrrrrwo..',
      '...oooooo...',
      '............',
      '............',
    ],
  },
  bloodbag: {
    palette: { o: '#1F050B', w: '#E2E8F0', l: '#FDA4AF', r: '#E11D48', d: '#9F1239', c: '#38BDF8' },
    grid: [
      '......oooo......',
      '.....oc..co.....',
      '....ooccccoo....',
      '...owwwwwwwwo...',
      '..owwllllllwwo..',
      '..owrrrrrrrrwo..',
      '..owrrwwwwrrwo..',
      '..owrrwrrwrrwo..',
      '..owrwwwwwwrwo..',
      '..owrrwrrwrrwo..',
      '..owrrrrrrrrwo..',
      '..owddddddddwo..',
      '...oooooooooo...',
      '.......or.......',
      '.......or.......',
      '.......oo.......',
    ],
  },
  ironbuckler: {
    palette: { o: '#1E293B', s: '#94A3B8', l: '#E2E8F0', b: '#92400E', c: '#22D3EE' },
    grid: [
      '...oooooo...',
      '..osllllso..',
      '.osbbbbbbso.',
      '.osbbccbbso.',
      '.osbccccbso.',
      '.osbbccbbso.',
      '.osbbbbbbso.',
      '..osssssso..',
      '...oooooo...',
      '............',
      '............',
      '............',
    ],
  },
  vitaltalisman: {
    palette: { o: '#082F49', g: '#34D399', l: '#A7F3D0', c: '#06B6D4', y: '#FBBF24' },
    grid: [
      '....oooo....',
      '...oyyyyo...',
      '..oyocccyo..',
      '..occllcco..',
      '.occlgglcco.',
      '.occggggcco.',
      '.occlgglcco.',
      '..occcccco..',
      '...ooccoo...',
      '....oooo....',
      '............',
      '............',
    ],
  },
  bastionplate: {
    palette: { o: '#0F172A', c: '#06B6D4', l: '#CFFAFE', s: '#64748B', d: '#164E63' },
    grid: [
      '.oooooooooo.',
      '.osllccclso.',
      '.osccccccso.',
      '.oscllllcso.',
      '.osccddccso.',
      '..osccccso..',
      '..osddddso..',
      '...osddso...',
      '....osso....',
      '.....oo.....',
      '............',
      '............',
    ],
  },
  aegiscoin: {
    palette: { o: '#422006', g: '#FBBF24', l: '#FEF08A', c: '#06B6D4', d: '#B45309' },
    grid: [
      '...oooooo...',
      '..ogllllgo..',
      '.oglccccglo.',
      '.ogccllccgo.',
      '.ogcllllcgo.',
      '.ogccccccgo.',
      '.ogddccddgo.',
      '..ogddddgo..',
      '...oooooo...',
      '............',
      '............',
      '............',
    ],
  },
  sanctuarybell: {
    palette: { o: '#1E1B4B', c: '#22D3EE', l: '#E0F2FE', p: '#F472B6', g: '#FBBF24' },
    grid: [
      '.....oo.....',
      '....oggo....',
      '...ocllco...',
      '..occllcco..',
      '..occppcco..',
      '.occpcppcco.',
      '.occcccccco.',
      '.ollllllllo.',
      '..oooggooo..',
      '....oggo....',
      '.....oo.....',
      '............',
    ],
  },
  aegisprism: {
    palette: { o: '#17153B', c: '#06B6D4', l: '#CFFAFE', p: '#C084FC', w: '#FFFFFF' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '...oclcco...',
      '..occlwcco..',
      '.occlwwpcco.',
      '.occlwwppco.',
      '..occpppco..',
      '...ocppco...',
      '....occo....',
      '.....oo.....',
      '............',
      '............',
    ],
  },
  fortressheart: {
    palette: { o: '#082F49', c: '#06B6D4', l: '#A5F3FC', g: '#FBBF24', r: '#F43F5E' },
    grid: [
      '..ooo..ooo..',
      '.occloocclo.',
      '.oclgrrglco.',
      '.ocgrrrrrco.',
      '.ocgrlrrrco.',
      '..ocgrrgco..',
      '...ocggco...',
      '....occo....',
      '.....oo.....',
      '............',
      '............',
      '............',
    ],
  },
  citadelsigil: {
    palette: { o: '#042F2E', c: '#06B6D4', t: '#2DD4BF', l: '#CCFBF1', g: '#FDE047' },
    grid: [
      '....oooo....',
      '..oocllcoo..',
      '.octtggttco.',
      '.oclgllglco.',
      '.octgllgtco.',
      '.occtggttco.',
      '..ooccccoo..',
      '...otttto...',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  celestialbulwark: {
    palette: { o: '#082F49', g: '#FBBF24', l: '#FEF9C3', c: '#22D3EE', w: '#FFFFFF' },
    grid: [
      '....oooo....',
      '.ooogllgooo.',
      '.ogccllccgo.',
      '.ogclwwlcgo.',
      '.ogcwwwwcgo.',
      '.ogclwwlcgo.',
      '..ogccccgo..',
      '..ogcllcgo..',
      '...ogccgo...',
      '....oggo....',
      '.....oo.....',
      '............',
    ],
  },
  thornband: {
    palette: { o: '#1F050B', s: '#94A3B8', l: '#E2E8F0', r: '#E11D48', d: '#881337' },
    grid: [
      '....oo....oo....',
      '...osro..orso...',
      '..osroooooosro..',
      '.osro......osro.',
      'osro........osro',
      '.oso........oso.',
      '.oro........oro.',
      'osro........osro',
      '.osro......osro.',
      '..osroooooosro..',
      '...osrllrrsro...',
      '....oorrrroo....',
      '.....or..ro.....',
      '.....or.........',
      '.....oo.........',
      '................',
    ],
  },
  bloodshard: {
    palette: { o: '#2A040C', r: '#E11D48', l: '#FDA4AF', p: '#A855F7', d: '#881337' },
    grid: [
      '.....oo.....',
      '....orlo....',
      '...orllro...',
      '..orlprrro..',
      '..orprrrdo..',
      '...orrrdo...',
      '...orrddo...',
      '....oddo....',
      '.....oo.....',
      '............',
      '............',
      '............',
    ],
  },
  crimsonfang: {
    palette: { o: '#1F050B', w: '#F8FAFC', s: '#CBD5E1', r: '#E11D48', l: '#FDA4AF', d: '#881337' },
    grid: [
      '.....oooooo.....',
      '....owwwwwwo....',
      '....owwwwwswo...',
      '.....owwwwswo...',
      '.....owwwwswo...',
      '......owwwswo...',
      '......owrrswo...',
      '.......orrrdo...',
      '.......orlrrdo..',
      '........orrrdo..',
      '.........orrdo..',
      '..........orro..',
      '...........or...',
      '..........orro..',
      '..........oooo..',
      '................',
    ],
  },
  scarletquill: {
    palette: { o: '#1E1B4B', r: '#E11D48', l: '#FDA4AF', b: '#60A5FA', w: '#F8FAFC' },
    grid: [
      '.......ooo..',
      '......orllo.',
      '.....orrrlo.',
      '....orrbro..',
      '...orrbbro..',
      '..orrrbro...',
      '..orwwro....',
      '.owwroo.....',
      '.oroo.......',
      '..oo........',
      '............',
      '............',
    ],
  },
  martyrdice: {
    palette: { o: '#19040C', r: '#E11D48', l: '#FDA4AF', i: '#818CF8', w: '#F8FAFC' },
    grid: [
      '..oooooooo..',
      '.orrrrrrrro.',
      '.orwrrrrwro.',
      '.orrriirrro.',
      '.orrrwwrrro.',
      '.orrriirrro.',
      '.orwrrrrwro.',
      '.orrrrrrrro.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  crimsonblade: {
    palette: { o: '#1F050B', r: '#E11D48', l: '#FDA4AF', g: '#34D399', s: '#CBD5E1' },
    grid: [
      '.........oo.',
      '........olro',
      '.......olrro',
      '......osrro.',
      '.....osrro..',
      '....osrro...',
      '..ooggoo....',
      '...oggo.....',
      '..orro......',
      '.orro.......',
      '.oo.........',
      '............',
    ],
  },
  soulsocket: {
    palette: { o: '#19040C', r: '#E11D48', d: '#881337', p: '#C084FC', l: '#F5D0FE', y: '#FEF08A' },
    grid: [
      '...oo......oo...',
      '..orro....orro..',
      '..orroooooooro..',
      '...orppppppro...',
      '..orppplllppdo..',
      '.orpplyyyylppdo.',
      '.orpplylllyppdo.',
      '.orpplyyyylppdo.',
      '..orppplllppdo..',
      '...orppppppdo...',
      '..orroooooooro..',
      '..oddo....oddo..',
      '...oo......oo...',
      '................',
      '................',
      '................',
    ],
  },
  bloodchalice: {
    palette: { o: '#1F050B', g: '#FBBF24', r: '#E11D48', l: '#FDA4AF', c: '#22D3EE' },
    grid: [
      '..oooooooo..',
      '.ogrllllrgo.',
      '.ogrrrrrrgo.',
      '..ogrrrrgo..',
      '...ogccgo...',
      '....oggo....',
      '....oggo....',
      '...ogccgo...',
      '..oggggggo..',
      '..oooooooo..',
      '............',
      '............',
    ],
  },
  crimsonheart: {
    palette: { o: '#19040C', r: '#E11D48', l: '#FDA4AF', d: '#881337', y: '#FDE047' },
    grid: [
      '.oooo..oooo.',
      'orllroorllro',
      'orlyyrrryrro',
      'orrryyyrrrro',
      'orrrryrrrrdo',
      '.orrrrrrrdo.',
      '..orrrrrdo..',
      '...orrrdo...',
      '....oddo....',
      '.....oo.....',
      '............',
      '............',
    ],
  },
  horse_pestilence: {
    palette: { o: '#0F172A', w: '#F8FAFC', l: '#FFFFFF', s: '#CBD5E1', d: '#64748B', e: '#34D399' },
    grid: [
      '.......oo.oo....',
      '......owwowso...',
      '.....owwwwwwso..',
      '....owwllwwwwdo.',
      '...owwewwwwwwsdo',
      '..owwwwwwewwwsdo',
      '.owwwwwwwewwwsdo',
      '.owwddwwwewwwsdo',
      '..ooo..owwwwwsdo',
      '......owwwwwwsdo',
      '.....owwwwwwwsdo',
      '....owweeeeeesdo',
      '....owwwwwwwwddo',
      '...owssssssssddo',
      '...ooooooooooooo',
      '................',
    ],
  },
  horse_war: {
    palette: { o: '#1F0409', r: '#EF4444', l: '#FCA5A5', d: '#991B1B', y: '#FDE047', g: '#F59E0B' },
    grid: [
      '.......oo.oo....',
      '......olroorgo..',
      '.....olrrrrrrdo.',
      '....olrllrrrrrdo',
      '...olryrrrrrrrdo',
      '..olrrrrrgrrrrdo',
      '.olrrrrrggrrrrdo',
      '.olrddrrgrrrrrdo',
      '..ooo..orrrrrrdo',
      '......orrrrrrrdo',
      '.....orrrrrrrrdo',
      '....orryyyyyyrdo',
      '....orrrrrrrrddo',
      '...orrrrrrrrrddo',
      '...ooooooooooooo',
      '................',
    ],
  },
  horse_famine: {
    palette: { o: '#090714', b: '#334155', l: '#94A3B8', d: '#1E1B4B', r: '#F43F5E', g: '#FBBF24' },
    grid: [
      '......og.og.....',
      '......olboobdo..',
      '.....olbbbbbbdo.',
      '....olbllbbbbbdo',
      '...olbrbbbbbbbdo',
      '..olbbbbbgbbbbdo',
      '.olbbbbbggbbbbdo',
      '.olbddbbgbbbbbdo',
      '..ooo..obbbbbbdo',
      '......obbbbbbbdo',
      '.....obbbbbbbbdo',
      '....obbggggggbdo',
      '....obbbbbbbbddo',
      '...obdddddddddoo',
      '...ooooooooooooo',
      '................',
    ],
  },
  // --- THẦN THÚ (BEAST TAMER — 16x16 ANIMATED PIXEL SPRITES FRAME A) ---
  beast_deer: {
    palette: {
      o: '#3B1D0A',
      b: '#EA8B28',
      d: '#B45309',
      l: '#FDE68A',
      w: '#FFFDF0',
      e: '#0F172A',
      a: '#FCD34D',
      n: '#1C0D04',
    },
    grid: [
      '.........a..a...',
      '........oaooao..',
      '.......olbbbbbo.',
      '.......obbbbbbo.',
      '........obwebbn.',
      '........obbbbbo.',
      '........obllbo..',
      '..w...ooobbbbo..',
      '.owboobwbbwbbbo.',
      '..oobbbbwbwbbbo.',
      '...obbbbbbbbbdo.',
      '...olllllllllbo.',
      '...obbdo..obbdo.',
      '...obdo....obdo.',
      '...ob.d....ob.d.',
      '...on.n....on.n.',
    ],
  },
  beast_deer_evo: {
    palette: {
      o: '#064E3B',
      w: '#F8FAFC',
      s: '#CBD5E1',
      l: '#ECFDF5',
      g: '#FACC15',
      y: '#FEF08A',
      c: '#34D399',
      e: '#06B6D4',
      n: '#022C22',
    },
    grid: [
      '......g.y..y.g..',
      '.......gyoogy...',
      '......oswwwwso..',
      '.......wwwewwn..',
      '.......wwwwcwo..',
      '.......owwccwo..',
      '..l..ooowwwwwo..',
      '.lsoowwwccwwwwo.',
      '..oowwwwwccwwwo.',
      '...owwwwwwwwwso.',
      '...osssssssssso.',
      '...owwso..owwso.',
      '...owso....owso.',
      '...ow.s....ow.s.',
      '...og.g....og.g.',
      '................',
    ],
  },
  beast_cat: {
    palette: {
      o: '#0F172A',
      s: '#94A3B8',
      l: '#E2E8F0',
      d: '#475569',
      c: '#22D3EE',
      w: '#E0F2FE',
      y: '#FACC15',
      r: '#F43F5E',
    },
    grid: [
      '.......oo.......',
      '......oyco......',
      '..oo...oo...oo..',
      '.oslo..oo..olso.',
      '.osrsoooooosrso.',
      '.osllllllllllso.',
      '.osssssssssssso.',
      '.osoocwoowcooso.',
      '.osooccssccooso.',
      '.osssssrrssssso.',
      '..osssllllssso..',
      '..osssyyyyssso..',
      '..oosddddddsoo..',
      '...osdo..osdo...',
      '...ooo....ooo...',
      '................',
    ],
  },
  beast_cat_evo: {
    palette: { o: '#451A03', w: '#FFFBEB', g: '#FACC15', l: '#FEF08A', r: '#EF4444', e: '#0F172A', c: '#34D399' },
    grid: [
      '..oo........oo..',
      '.oroo......ooro.',
      '.owwroooooowwro.',
      '.owwwwwwwwwwwwo.',
      '.owwwewllwewwwo.',
      '.owwwwwrrwwwwwo.',
      '..orrrrrrrrrro..',
      '..oggggggggggo..',
      'ooowwggllggwwwo.',
      'ogwwgglgglggwwo.',
      '.oowwggggggwwo..',
      '...owggccggwo...',
      '...owwwwwwwwo...',
      '....oooooooo....',
      '................',
      '................',
    ],
  },
  // 24x24 Western Baby Drake (Rồng Con) - Frame A
  beast_dragon: {
    palette: {
      o: '#2A0B04',
      r: '#F97316',
      d: '#C2410C',
      l: '#FDBA74',
      m: '#9A3412',
      g: '#34D399',
      y: '#FDE047',
      w: '#FFFBEB',
    },
    grid: [
      '........................',
      '..ooo......oo...oo......',
      '.ommoo....oyyo.oyyo.....',
      '.ommmmo...ooyoooyoo.....',
      '.omdmmmo.oorrrrrrroo....',
      '.ommddmmooorlrrrrlrro...',
      '..omdmmmooorrrwyorrrroo.',
      '..oommmmooorrrwyorrlrrro',
      '...oommmooorrrrrrrrrrrro',
      '....oommooorrryyroorwyoo',
      '.....ooo.oorrryyyoo.ooo.',
      '....ogoo.oorrryyyyo.....',
      '...oggo.oorrrryyyyo.....',
      '...ogo.oorrrrrryyyoo....',
      '..oogo.orrrrrdryyyoo....',
      '.ooro..orrrrddryyyo.....',
      'oorlo.oorrrrddryyro.....',
      'orlloooorrrdddroooy.....',
      '.oooo.oorrrddro...o.....',
      '.......oordddoo.........',
      '.......orrrrorro........',
      '.......oyyoooyyo........',
      '........ooo..ooo........',
      '........................',
    ],
  },
  // 24x24 Eastern Azure Sea Dragon / Oriental Lung (Thủy Long Vương) - Frame A
  beast_dragon_water: {
    palette: {
      o: '#041C32',
      b: '#0284C7',
      c: '#38BDF8',
      d: '#0369A1',
      l: '#BAE6FD',
      t: '#2DD4BF',
      y: '#FDE047',
      w: '#F0F9FF',
    },
    grid: [
      '........................',
      '..oo...oo...............',
      '.oyoo.ooyo....oooo......',
      '..oyoooyoo..oottttoo....',
      '..oottttoo.ooccccccoo...',
      '.ooccccccooocbllllbcoo..',
      '.occywccbbcoobccccbbco..',
      'oocccccbbbcoocbllcbbcoo.',
      'ocllcccbbbcooobccbbccco.',
      'oolo.oocbbco..oocbbccco.',
      '.ol...oocbboo...oocbbco.',
      '..l....ocbbcoo.oyyocbco.',
      '.......oocbbcooywyocbco.',
      '....ooo.oocbbo.oyyocbco.',
      '...ottttoocbbcoo.oocbco.',
      '..otlltttocbllcooocbbco.',
      '..oottttoocblllcccbboo..',
      '...oocccoocbbllllbboo...',
      '....ooccccbbccccbboo....',
      '.....oocbbbbbbbbboo.....',
      '......ooocccccccoo......',
      '........ooooooooo.......',
      '........................',
      '........................',
    ],
  },
  // 24x24 Crystalline Frost Wyvern (Hàn Băng Long) - Frame A
  beast_dragon_ice: {
    palette: {
      o: '#082F49',
      b: '#0284C7',
      i: '#67E8F9',
      c: '#22D3EE',
      l: '#CFFAFE',
      w: '#FFFFFF',
      d: '#0369A1',
    },
    grid: [
      '.o....................o.',
      'owo.....oo....oo.....owo',
      'olwo...olio..oilo...owlo',
      'oliwo..ollloolllo..owilo',
      'olbiwo.oibbbbbbio.owiblo',
      '.olbiwooibwbbwbioowiblo.',
      '.olbbiwoibccbbcioowibblo',
      '..olbbiwoiibllbioowiblo.',
      '..oolbbio.oillio.oibloo.',
      '...oolbio.oibbio.oiboo..',
      '....ooliooibllbiooiloo..',
      '.....ooooiblwlbiooooo...',
      '........oibllbio........',
      '.......oibbbbbbio.......',
      '......oibbo..obbio......',
      '.....oiboo.oo.oobio.....',
      '....owwo..oibio..owwo...',
      '....ooo...oiblio..ooo...',
      '.........oibllio........',
      '.......ooibllio.........',
      '......owllwwio..........',
      '......oowwwoo...........',
      '........oooo............',
      '........................',
    ],
  },
  // 24x24 Infernal Obsidian-Magma Great Dragon (Viêm Ngục Long) - Frame A
  beast_dragon_fire: {
    palette: {
      o: '#1C0404',
      k: '#450A0A',
      d: '#991B1B',
      r: '#EF4444',
      f: '#F97316',
      y: '#FACC15',
      w: '#FEF9C3',
    },
    grid: [
      '.....oo..........oo.....',
      '....oyko........okyo....',
      '.oo.okko..o..o..okko.oo.',
      'okrookkkoorkkrookkkoorko',
      'okfrokdkoorddrookdkorfko',
      'okfrokkoorrrrrrookkorfko',
      'okdfrooorryrryrrooorfdko',
      'okdfrooordrrrrdrooorfdko',
      '.okdrooorwryyrwrooordko.',
      '.okddro.orwyywro.orddko.',
      '..okddo.orwffwro.oddko..',
      '..ookdo.oorrrroo.odkoo..',
      '...ooko.okryyrko.okoo...',
      '....oo.okkffrkkko.oo....',
      '......okkkfffrkkko......',
      '.....okkrkkyykkkrko.....',
      '.....okrkkryyrkkrko.....',
      '....okro.okddko.orko....',
      '....okyo.okrrko.oyko....',
      '...oyyyo.okddko.oyyyo...',
      '...oooo.okroorko.oooo...',
      '........oykooyko........',
      '........ooo..ooo........',
      '........................',
    ],
  },
};

/* Second animation frame for the 8 animated 16x16 Thần Thú pixel sprites */
const BEAST_FRAME_B_SPRITES: Record<string, PixelSpriteSpec> = {
  beast_deer: {
    palette: {
      o: '#3B1D0A',
      b: '#EA8B28',
      d: '#B45309',
      l: '#FDE68A',
      w: '#FFFDF0',
      e: '#0F172A',
      a: '#FCD34D',
      n: '#1C0D04',
    },
    grid: [
      '................',
      '.........a..a...',
      '........oaooao..',
      '.......olbbbbbo.',
      '.......obbbbbbo.',
      '........obwebbn.',
      '........obbbbbo.',
      '...w..ooobllbo..',
      '.owboobwbbwbbbo.',
      '..oobbbbwbwbbbo.',
      '...obbbbbbbbbdo.',
      '...olllllllllbo.',
      '...obbdooobbdo..',
      '...obdo...obdo..',
      '...ob.d....obd..',
      '...on.n....o.n..',
    ],
  },
  beast_deer_evo: {
    palette: {
      o: '#064E3B',
      w: '#F8FAFC',
      s: '#CBD5E1',
      l: '#ECFDF5',
      g: '#FACC15',
      y: '#FEF08A',
      c: '#34D399',
      e: '#06B6D4',
      n: '#022C22',
    },
    grid: [
      '......y.g..g.y..',
      '.......ygoogy...',
      '......oswwwwso..',
      '.......wwwewwn..',
      '.......wwwwcwo..',
      '...l...owwccwo..',
      '.ls..ooowwwwwo..',
      '.lsoowwwccwwwwo.',
      '..oowwwwwccwwwo.',
      '...owwwwwwwwwso.',
      '...osssssssssso.',
      '...owwsooowwso..',
      '...owso...owso..',
      '...ow.s....ows..',
      '...og.g....o.g..',
      '................',
    ],
  },
  beast_cat: {
    palette: {
      o: '#0F172A',
      s: '#94A3B8',
      l: '#E2E8F0',
      d: '#475569',
      c: '#22D3EE',
      w: '#E0F2FE',
      y: '#FACC15',
      r: '#F43F5E',
    },
    grid: [
      '......ooy.......',
      '......occo......',
      '..oo...oo...oo..',
      '.oslo..oo..olso.',
      '.osrsoooooosrso.',
      '.osllllllllllso.',
      '.osssssssssssso.',
      '.osoowcoocwooso.',
      '.osooccssccooso.',
      '.osssssyyssssso.',
      '..osssllllssso..',
      '.oosssyyyyssso..',
      '.olssddddddsoo..',
      '..oosdo..osdo...',
      '....oo....ooo...',
      '................',
    ],
  },
  beast_cat_evo: {
    palette: { o: '#451A03', w: '#FFFBEB', g: '#FACC15', l: '#FEF08A', r: '#EF4444', e: '#0F172A', c: '#34D399' },
    grid: [
      '..oo........oo..',
      '.oroo......ooro.',
      '.owwroooooowwro.',
      '.owwwwwwwwwwwwo.',
      'oowwwewllwewwwo.',
      'ogwwwwwrrwwwwwo.',
      '.oorrrrrrrrrro..',
      '..oggggggggggo..',
      '...owggllggwwwo.',
      '...owgglgglgwwo.',
      '...owggggggwwo..',
      '...owggccggwo...',
      '...owwwwwwwwo...',
      '....oooooooo....',
      '................',
      '................',
    ],
  },
  // 24x24 Western Baby Drake (Rồng Con) - Frame B (wing beat up + tiny ember puff)
  beast_dragon: {
    palette: {
      o: '#2A0B04',
      r: '#F97316',
      d: '#C2410C',
      l: '#FDBA74',
      m: '#9A3412',
      g: '#34D399',
      y: '#FDE047',
      w: '#FFFBEB',
    },
    grid: [
      '.oooo...................',
      'ommmmo.....oo...oo......',
      'omdmmmo...oyyo.oyyo.....',
      '.ommddmo..ooyoooyoo.....',
      '..omdmmmooorrrrrrroo....',
      '..oommmmooorlrrrrlrro...',
      '...oommmooorrrwyorrrroo.',
      '....oommooorrrwyorrlrrro',
      '.....ooo.oorrrrrrrrrrryo',
      '.........oorrryyroor.wyw',
      '....ogoo.oorrryyyoo..ryr',
      '...oggo.oorrrryyyyo...y.',
      '...ogo.oorrrrrryyyoo....',
      '..oogo.orrrrrdryyyoo....',
      'oorlo..orrrrddryyyo.....',
      'orllo.oorrrrddryyro.....',
      '.oooo.oorrrdddroooy.....',
      '......oorrrddro...o.....',
      '.......oordddoo.........',
      '.......orrrrorro........',
      '.......oyyoooyyo........',
      '........ooo..ooo........',
      '........................',
      '........................',
    ],
  },
  // 24x24 Eastern Azure Sea Dragon / Oriental Lung (Thủy Long Vương) - Frame B (whisker wave + glowing pearl)
  beast_dragon_water: {
    palette: {
      o: '#041C32',
      b: '#0284C7',
      c: '#38BDF8',
      d: '#0369A1',
      l: '#BAE6FD',
      t: '#2DD4BF',
      y: '#FDE047',
      w: '#F0F9FF',
    },
    grid: [
      '.............w..........',
      '..oo...oo...............',
      '.oyoo.ooyo....oooo......',
      '..oyoooyoo..ootlltoo....',
      '..ootlltoo.ooccccccoo...',
      '.ooccccccooocbllllbcoo..',
      '.occywccbbcoobccccbbco..',
      'oocccccbbbcoocbllcbbcoo.',
      'ocllcccbbbcooobccbbccco.',
      '.olo.oocbbco..oocbbccco.',
      'ol....oocbboo..woocbbco.',
      'l......ocbbcoo.oywocbco.',
      '.l.....oocbbcooywwocbco.',
      '....ooo.oocbbo.oywocbco.',
      '...ottttoocbbcoo.oocbco.',
      '..otlltttocbllcooocbbco.',
      '..oottttoocblllcccbboo..',
      '...oocccoocbbllllbboo.w.',
      '....ooccccbbccccbboo....',
      '.....oocbbbbbbbbboo.....',
      '......ooocccccccoo......',
      '........ooooooooo.......',
      '........................',
      '........................',
    ],
  },
  // 24x24 Crystalline Frost Wyvern (Hàn Băng Long) - Frame B (wings shimmer + ice shards)
  beast_dragon_ice: {
    palette: {
      o: '#082F49',
      b: '#0284C7',
      i: '#67E8F9',
      c: '#22D3EE',
      l: '#CFFAFE',
      w: '#FFFFFF',
      d: '#0369A1',
    },
    grid: [
      'ow....................wo',
      'olwo....oo....oo....owlo',
      'oliwo..olio..oilo..owilo',
      'olbiwo.ollloolllo.owiblo',
      '.olbiwooibbbbbbioowiblo.',
      '.olbbiwoibwbbwbioowibblo',
      '..olbbiwoibccbbcioowiblo',
      '..oolbbioiibllbiooibloo.',
      '...oolbio.oillio.oiboo..',
      '....oolio.oibbio.oiloo..',
      '.w...ooooiibllbiioooo.w.',
      '........oibwwlbio.......',
      '........oibllbio........',
      '.......oibbbbbbio.......',
      '......oibbo..obbio......',
      '.....oiboo.oo.oobio.....',
      '....owwo..oibio..owwo...',
      '....ooo...oiblio..ooo...',
      '.........oibllio.....l..',
      '.......ooibllio.........',
      '......owllwwio..........',
      '......oowwwoo...........',
      '....w...oooo............',
      '........................',
    ],
  },
  // 24x24 Infernal Obsidian-Magma Great Dragon (Viêm Ngục Long) - Frame B (roaring flames + rising embers)
  beast_dragon_fire: {
    palette: {
      o: '#1C0404',
      k: '#450A0A',
      d: '#991B1B',
      r: '#EF4444',
      f: '#F97316',
      y: '#FACC15',
      w: '#FEF9C3',
    },
    grid: [
      '.y...oo....fy....oo...y.',
      '....oyko...wf...okyo....',
      '.oo.okko..oyyo..okko.oo.',
      'okrookkkoorkkrookkkoorko',
      'okfrokdkoorddrookdkorfko',
      'okfrokkoorrrrrrookkorfko',
      'okdfrooorryrryrrooorfdko',
      'okdfrooordrrrrdrooorfdko',
      '.okdrooorwryyrwrooordko.',
      '.okddro.orwywwro.orddko.',
      '..okddo.orwyywro.oddko..',
      '..ookdo.oorffroo.odkoo..',
      '...ooko.okryyrko.okoo...',
      '....oo.okkffrkkko.oo....',
      '......okkkwywrkkko......',
      '.....okkrkkyykkkrko.....',
      '.....okrkkryyrkkrko.....',
      '....okro.okddko.orko....',
      '....okyo.okrrko.oyko....',
      '...oyyyo.okddko.oyyyo...',
      '...oooo.okroorko.oooo...',
      '....f...oykooyko...f....',
      '........ooo..ooo........',
      '........................',
    ],
  },
};

const RARITY_FRAME_STYLE: Record<
  Rarity,
  {
    outerClass: string;
    innerBg: string;
    corners?: string;
    topCrest?: boolean;
  }
> = {
  common: {
    outerClass: 'border border-slate-600/75 bg-[#0A1018]',
    innerBg: 'bg-[#0E1520]',
  },
  uncommon: {
    outerClass:
      'border border-emerald-400/75 bg-[#071814] shadow-[0_0_8px_rgba(52,211,153,0.22)]',
    innerBg: 'bg-[#0B2019]',
    corners: 'border-emerald-300/70',
  },
  rare: {
    outerClass:
      'border-2 border-cyan-400/85 bg-[#061829] shadow-[0_0_12px_rgba(34,211,238,0.34)]',
    innerBg: 'bg-[#0A2238]',
    corners: 'border-cyan-200',
  },
  epic: {
    outerClass:
      'border-2 border-purple-400 bg-gradient-to-br from-[#2B1049] via-[#150A28] to-[#2B1049] shadow-[0_0_15px_rgba(168,85,247,0.48)]',
    innerBg: 'bg-[#1D0C33]',
    corners: 'border-fuchsia-300',
  },
  legendary: {
    outerClass:
      'border-2 border-amber-300 bg-gradient-to-br from-[#422006] via-[#1C0D18] to-[#3B1D06] shadow-[0_0_18px_rgba(251,191,36,0.58),inset_0_0_10px_rgba(251,191,36,0.24)]',
    innerBg: 'bg-[#291308]',
    corners: 'border-amber-200',
    topCrest: true,
  },
};

export const CharmPixelAvatar: React.FC<{
  iconKey: string;
  rarity: Rarity;
  sizeClass?: string;
  label?: string;
  /** Incremented whenever this Thần Thú eats on a spin — triggers scale(1.18) + glow flash */
  chompSeq?: number;
  /** Border flash accent color matching the eaten food */
  chompAccentHex?: string;
  /** Floating +XP badge shown at the corner when chomp triggers */
  chompXp?: number;
  /** Subtle idle vocalization bubble trigger for active Thần Thú */
  idleCrySeq?: number;
  idleCryText?: string;
  idleCryAccentHex?: string;
}> = React.memo(
  ({
    iconKey,
    rarity,
    sizeClass = 'h-9 w-9',
    label,
    chompSeq = 0,
    chompAccentHex,
    chompXp,
    idleCrySeq = 0,
    idleCryText,
    idleCryAccentHex,
  }) => {
    const [failedIconKey, setFailedIconKey] = useState<string | null>(null);
    const portraitFailed = failedIconKey === iconKey;
    const spec = CHARM_SPRITES[iconKey] ?? CHARM_SPRITES.coin;
    const frameBSpec = BEAST_FRAME_B_SPRITES[iconKey];
    const portraitMedia = !portraitFailed ? BEAST_PORTRAIT_MEDIA[iconKey] : undefined;
    const isAnimatedBeast = Boolean(frameBSpec || portraitMedia);
    const frame = RARITY_FRAME_STYLE[rarity];
    const isChomping = isAnimatedBeast && chompSeq > 0;

    return (
      <div
        key={isChomping ? `chomp-${chompSeq}` : undefined}
        className={`relative flex ${sizeClass} shrink-0 items-center justify-center rounded-lg ${
          portraitMedia
            ? `p-0.5 ${portraitMedia.borderClass} ${portraitMedia.bgClass}`
            : isAnimatedBeast
              ? 'p-1 border-2 border-lime-400/80 bg-[#0B1B0F] shadow-[0_0_10px_rgba(163,230,53,0.32)]'
              : `p-1 ${frame.outerClass}`
        } ${isChomping ? 'animate-beast-chomp' : ''}`}
        style={
          isChomping && chompAccentHex
            ? {
                borderColor: chompAccentHex,
                boxShadow: `0 0 18px ${chompAccentHex}CC, inset 0 0 8px ${chompAccentHex}66`,
              }
            : undefined
        }
      >
        {/* Higher rarity corner pixel prongs */}
        {!isAnimatedBeast && frame.corners && (
          <>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 left-0.5 h-1.5 w-1.5 border-t border-l ${frame.corners}`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 right-0.5 h-1.5 w-1.5 border-t border-r ${frame.corners}`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 left-0.5 h-1.5 w-1.5 border-b border-l ${frame.corners}`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 right-0.5 h-1.5 w-1.5 border-b border-r ${frame.corners}`}
            />
          </>
        )}

        {/* Animated Beast corner sparks */}
        {isAnimatedBeast && (
          <>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 left-0.5 z-10 h-1 w-1 ${
                portraitMedia ? portraitMedia.sparkTopClass : 'bg-lime-300'
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0.5 right-0.5 z-10 h-1 w-1 ${
                portraitMedia ? portraitMedia.sparkBottomClass : 'bg-amber-300'
              }`}
            />
          </>
        )}

        {/* Legendary pixel crown glint */}
        {!isAnimatedBeast && frame.topCrest && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 h-1.5 w-3 bg-amber-300 shadow-[0_0_8px_#FDE047]"
            style={{ clipPath: 'polygon(0% 100%, 20% 0%, 50% 60%, 80% 0%, 100% 100%)' }}
          />
        )}

        {/* Epic & Legendary corner sparkle pixel */}
        {!isAnimatedBeast && (rarity === 'epic' || rarity === 'legendary') && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 ${
              rarity === 'legendary'
                ? 'bg-cyan-300 shadow-[0_0_6px_#22D3EE]'
                : 'bg-fuchsia-300 shadow-[0_0_5px_#F0ABFC]'
            }`}
          />
        )}

        {portraitMedia ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[6px]">
            <img
              src={portraitMedia.src}
              alt={label ?? ''}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              onError={() => setFailedIconKey(iconKey)}
              className={`h-full w-full object-cover beast-portrait-breathe ${
                portraitMedia.cropScaleClass ?? ''
              }`}
            />
            {/* Living elemental pulsing glow */}
            <span
              aria-hidden="true"
              className="beast-portrait-aura pointer-events-none absolute inset-0"
              style={{ background: portraitMedia.auraGradient }}
            />
            {/* Subtle diagonal metallic/elemental shimmer */}
            <span
              aria-hidden="true"
              className="beast-portrait-sheen pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
              style={{
                background: `linear-gradient(90deg, transparent, ${portraitMedia.sheenColor}, transparent)`,
              }}
            />
          </div>
        ) : (
          <div
            className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded ${
              isAnimatedBeast ? 'bg-[#0D1E13] beast-idle-bob' : frame.innerBg
            }`}
          >
            {isAnimatedBeast && frameBSpec ? (
              <>
                <PixelMatrixSvg
                  cacheKey={`charm-${iconKey}-a`}
                  spec={spec}
                  className="beast-sprite-frame-a absolute inset-0 z-[1] m-auto h-[94%] w-[94%]"
                  label={label}
                />
                <PixelMatrixSvg
                  cacheKey={`charm-${iconKey}-b`}
                  spec={frameBSpec}
                  className="beast-sprite-frame-b absolute inset-0 z-[1] m-auto h-[94%] w-[94%]"
                  label={label}
                />
              </>
            ) : (
              <PixelMatrixSvg
                cacheKey={`charm-${iconKey}`}
                spec={spec}
                className="h-[88%] w-[88%]"
                label={label}
              />
            )}
          </div>
        )}

        {/* Floating +XP badge at card corner when beast just chomped */}
        {isChomping && chompXp && chompXp > 0 && (
          <span
            key={`xp-${chompSeq}`}
            className="animate-beast-xp-pop pointer-events-none absolute -top-2.5 -right-2.5 z-20 rounded border border-lime-300/80 bg-[#07190E]/95 px-1 py-0.5 font-mono text-[9px] font-extrabold leading-none text-lime-200 shadow-[0_0_8px_rgba(163,230,53,0.75)]"
          >
            +{chompXp}XP
          </span>
        )}

        {/* Subtle ambient idle vocalization bubble */}
        {isAnimatedBeast && idleCrySeq > 0 && idleCryText && (
          <span
            key={`cry-${idleCrySeq}`}
            className="animate-beast-cry-pop pointer-events-none absolute -top-5 left-1/2 z-30 whitespace-nowrap rounded-md border bg-[#070E18]/95 px-1.5 py-0.5 text-[9px] font-bold leading-none shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
            style={{
              borderColor: `${idleCryAccentHex ?? '#A3E635'}AA`,
              color: idleCryAccentHex ?? '#D9F99D',
              boxShadow: `0 0 10px ${idleCryAccentHex ?? '#A3E635'}55`,
            }}
          >
            {idleCryText}
          </span>
        )}
      </div>
    );
  }
);
CharmPixelAvatar.displayName = 'CharmPixelAvatar';

export const TraitPixelAvatar: React.FC<{
  traitId: TraitId;
  active?: boolean;
  unique?: boolean;
  accentHex?: string;
  sizeClass?: string;
}> = React.memo(({
  traitId,
  active = true,
  unique = false,
  accentHex = '#22D3EE',
  sizeClass = 'h-7 w-7',
}) => {
  const spec = TRAIT_SPRITES[traitId];

  return (
    <div
      className={`relative flex ${sizeClass} shrink-0 items-center justify-center rounded-md p-0.5 transition-all ${
        unique && active
          ? 'border-2 border-amber-300 bg-[#271506] shadow-[0_0_12px_rgba(251,191,36,0.45)]'
          : active
            ? 'border bg-[#0C1726]'
            : 'border border-slate-700/70 bg-[#080D15] opacity-65 grayscale-[35%]'
      }`}
      style={
        active && !unique
          ? {
              borderColor: accentHex,
              boxShadow: `0 0 10px ${accentHex}38`,
            }
          : undefined
      }
    >
      {unique && active && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 h-1 w-2.5 bg-amber-300"
        />
      )}
      <PixelMatrixSvg
        cacheKey={`trait-${traitId}`}
        spec={spec}
        className="h-[88%] w-[88%]"
      />
    </div>
  );
});
TraitPixelAvatar.displayName = 'TraitPixelAvatar';
