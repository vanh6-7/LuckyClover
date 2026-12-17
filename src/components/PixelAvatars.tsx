import React, { useMemo } from 'react';
import { Rarity, TraitId } from '../types/game';

interface PixelSpriteSpec {
  grid: string[]; // 12 rows x 12 chars ('.' = transparent)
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
  return (
    <svg
      viewBox="0 0 12 12"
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
    palette: { o: '#431407', c: '#FB923C', l: '#FED7AA', d: '#9A3412', w: '#22D3EE' },
    grid: [
      '....oooo....',
      '..ooccccoo..',
      '.ocllccclco.',
      '.oclcwccddo.',
      'ooccwwcccdoo',
      'occccwccdddo',
      'occcccccdddo',
      'ooccccccddoo',
      '.occcddddco.',
      '.oocddddcoo.',
      '..oooooooo..',
      '............',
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
    palette: { o: '#1F0510', p: '#E11D48', l: '#FDA4AF', d: '#881337', w: '#FEF08A' },
    grid: [
      '...oooooo...',
      '..oppppppo..',
      '.oppllllppo.',
      '.oplddddlpo.',
      '.opdoodoodo.',
      '.opdowowdpo.',
      '..oppppppo..',
      '...opddpo...',
      '...oppppo...',
      '...opoopo...',
      '....oooo....',
      '............',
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
    palette: { o: '#0F172A', c: '#22D3EE', m: '#F43F9E', w: '#FFFFFF' },
    grid: [
      '............',
      '..ooo..ooo..',
      '.occco.mmmo.',
      'occccommmmmo',
      'occwcommwmmmo'.slice(0, 12),
      'occcwwmmmmmmo'.slice(0, 12),
      'occccommmmmo',
      '.occco.mmmo.',
      '..ooo..ooo..',
      '............',
      '............',
      '............',
    ],
  },
  tribute: {
    palette: { o: '#451A03', g: '#FACC15', l: '#FEF08A', r: '#EF4444', d: '#B45309' },
    grid: [
      '...oo..oo...',
      '..orrggro...',
      '.oooooooooo.',
      '.ogllrrggdo.',
      '.ogggllggdo.',
      '.oooooooooo.',
      '.ogddrrdddo.',
      '.ogddrrdddo.',
      '.ogdddddddo.',
      '.oooooooooo.',
      '............',
      '............',
    ],
  },
  contraband: {
    palette: { o: '#1C1917', g: '#FB923C', l: '#FED7AA', d: '#9A3412', c: '#94A3B8' },
    grid: [
      '....oooo....',
      '...ocllco...',
      '....occo....',
      '..ooggggoo..',
      '....oggo....',
      '.o..oggo..o.',
      'ogo.oggo.ogo',
      '.oggggggggo.',
      '..ooggggoo..',
      '....oooo....',
      '............',
      '............',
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
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', r: '#F43F5E', c: '#22D3EE' },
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
    palette: { o: '#4C0519', p: '#F472B6', l: '#FBCFE8', d: '#DB2777', y: '#FDE047' },
    grid: [
      '....oooo....',
      '..ooyyyyo...',
      '.opppppppo..',
      'opplppppppo.',
      'oppkppppppo.',
      'opppppppddo.',
      'opppppppddo.',
      '.opppppddo..',
      '..oopooopo..',
      '..oo....oo..',
      '............',
      '............',
    ].map((r) => r.replace(/k/g, 'o')),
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
      '...oo..oo...',
      '..ollooggo..',
      '..oggggggo..',
      '.ooggyyggoo.',
      'olggggggggdo',
      'oggddyyddggo',
      '.ooddddddoo.',
      '..oggo.ogdo.',
      '...oo..ooo..',
      '......oo....',
      '............',
      '............',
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
    palette: { o: '#431407', b: '#D97706', l: '#FCD34D', c: '#22D3EE' },
    grid: [
      '....oooo....',
      '....ollo....',
      '....obbo....',
      '...obccbo...',
      '..obccccbo..',
      '..obcclcboooo'.slice(0, 12),
      '..obccccbooo',
      '..obbbbbbo..',
      '...oooooo...',
      '............',
      '............',
      '............',
    ],
  },
  rosary: {
    palette: { o: '#271005', b: '#B45309', l: '#FBBF24', r: '#E11D48' },
    grid: [
      '...oooooo...',
      '..obllllbo..',
      '.obooooooob.',
      '.ob......bo.',
      '.or......ro.',
      '..ob....bo..',
      '...obbbbo...',
      '.....oo.....',
      '....ollo....',
      '.....oo.....',
      '............',
      '............',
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
    palette: { o: '#0F172A', s: '#94A3B8', l: '#E2E8F0', c: '#38BDF8' },
    grid: [
      '..oooooooo..',
      '..ollllllo..',
      '...osssso...',
      '..ollllllo..',
      '...occcco...',
      '..ollllllo..',
      '...osssso...',
      '..ollllllo..',
      '..oooooooo..',
      '............',
      '............',
      '............',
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
    palette: { o: '#1C1917', c: '#FB923C', l: '#FED7AA', s: '#475569' },
    grid: [
      '...oooooo...',
      '..occcccco..',
      '.ocllssllco.',
      '.ocssllssco.',
      '.ocslcclsco.',
      '.ocssllssco.',
      '..occcccco..',
      '...oooooo...',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  ribbon: {
    palette: { o: '#500724', p: '#F472B6', l: '#FCE7F3', d: '#BE185D' },
    grid: [
      '..ooo..ooo..',
      '.olppo.pppo.',
      '.opplppplpo.',
      '..oooppyoo..'.replace('y', 'p'),
      '...oppppo...',
      '..opplppo...',
      '.opdo..opdo.',
      '.ooo....ooo.',
      '............',
      '............',
      '............',
      '............',
    ],
  },

  // --- UNCOMMON ---
  catfood: {
    palette: { o: '#0F172A', r: '#F97316', l: '#FED7AA', s: '#94A3B8', y: '#FACC15' },
    grid: [
      '..oooooooo..',
      '.osssssssso.',
      '.oooooooooo.',
      '.orrrryrrro.',
      '.orrllyrrro.',
      '.orrrrrrrro.',
      '.osssssssso.',
      '..oooooooo..',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  cloverpet: {
    palette: { o: '#052E16', g: '#22C55E', l: '#86EFAC', w: '#FFFFFF', k: '#0F172A' },
    grid: [
      '..oo....oo..',
      '.oggo..oggo.',
      '.oggggggggo.',
      'oogllllllgoo',
      'ogwkgggwkgdo',
      'oggkgggkgddo',
      'oggggyggggdo',
      '.ogggggggdo.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ].map((r) => r.replace(/y/g, 'o')),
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
    palette: { o: '#0F172A', d: '#334155', r: '#F43F5E', s: '#94A3B8' },
    grid: [
      '............',
      '............',
      '.oooooooooo.',
      'odddorrodss.',
      'odddrrrrddd.',
      'odddorrodss.',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
      '............',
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
    palette: { o: '#064E3B', g: '#34D399', c: '#22D3EE', y: '#FDE047' },
    grid: [
      '....oooo....',
      '..ooccccoo..',
      '.occgyygcco.',
      '.ocgyyyygco.',
      '.ocgyyyygco.',
      '.occgyygcco.',
      '..ooccccoo..',
      '....oooo....',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  jade: {
    palette: { o: '#052E16', g: '#10B981', l: '#6EE7B7', y: '#FACC15' },
    grid: [
      '..oooooooo..',
      '.ogllllllgo.',
      '.ogoyyyoggo.',
      '.oggoyogggo.',
      '.oggoyogggo.',
      '.ogoyyyoggo.',
      '.ogggggddgo.',
      '..oooooooo..',
      '.....oy.....',
      '.....oo.....',
      '............',
      '............',
    ],
  },
  corsair: {
    palette: { o: '#1C1917', c: '#FB923C', l: '#FED7AA', s: '#94A3B8' },
    grid: [
      '...oooooo...',
      '..osssssso..',
      '.osllccssso.',
      '.osscclssso.',
      '.oscccsccso.',
      '.osssllssso.',
      '..osssssso..',
      '...oooooo...',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  lantern: {
    palette: { o: '#451A03', r: '#EF4444', y: '#FDE047', l: '#FEF9C3' },
    grid: [
      '.....oo.....',
      '....oooo....',
      '...orrrro...',
      '..orlyylro..',
      '..oryllyro..',
      '..orlyylro..',
      '...orrrro...',
      '....oooo....',
      '.....oy.....',
      '.....oo.....',
      '............',
      '............',
    ],
  },
  map: {
    palette: { o: '#451A03', p: '#FDE68A', d: '#D97706', r: '#EF4444' },
    grid: [
      '.oooooooooo.',
      'oppppdppddpo',
      'oprppdpppppo',
      'opppppppprpo',
      'opdppppprppo',
      'opddppppprpo',
      'oppppppppppo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  incense: {
    palette: { o: '#4C0519', p: '#F472B6', l: '#FCE7F3', g: '#FBBF24' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '.....oppo...',
      '....ollo....',
      '...oooooo...',
      '..oggggggo..',
      '..ogggggdo..',
      '...oooooo...',
      '............',
      '............',
      '............',
      '............',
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
    palette: { o: '#052E16', g: '#34D399', l: '#A7F3D0', c: '#22D3EE', y: '#FDE047' },
    grid: [
      '..oooooooo..',
      '.occcccccco.',
      '.ocgllllgco.',
      '.ocggggggco.',
      '.ocggyyggco.',
      '..ocggggco..',
      '..occyycco..',
      '...occooo...',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  scales: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', c: '#38BDF8' },
    grid: [
      '.....oo.....',
      '.oooooooooo.',
      '.og..oo..go.',
      'o.o..og..o.o',
      'oloo.og.oolo',
      'occo.og.occo',
      '.oo..og..oo.',
      '....oggo....',
      '...oooooo...',
      '............',
      '............',
      '............',
    ],
  },
  starcompass: {
    palette: { o: '#082F49', c: '#38BDF8', l: '#E0F2FE', y: '#FDE047' },
    grid: [
      '.....oo.....',
      '....oyyo....',
      '..ooccccoo..',
      '.occlccclco.',
      'ooccyyyyccoo',
      '.occlccclco.',
      '..ooccccoo..',
      '....oyyo....',
      '.....oo.....',
      '............',
      '............',
      '............',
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
    palette: { o: '#2E0412', r: '#F43F5E', l: '#FDA4AF', c: '#38BDF8' },
    grid: [
      '.....oo.....',
      '....orro....',
      '..ooccccoo..',
      '.occrrrrcco.',
      'oocrrllrrcco',
      '.occrrrrcco.',
      '..ooccccoo..',
      '....orro....',
      '.....oo.....',
      '............',
      '............',
      '............',
    ],
  },
  scholarcompass: {
    palette: { o: '#082F49', b: '#38BDF8', l: '#E0F2FE', y: '#FDE047' },
    grid: [
      '...oooooo...',
      '..obllllbo..',
      '.oblyyyylbo.',
      '.obbyccybbo.',
      '.obbyccybbo.',
      '.oblyyyylbo.',
      '..obbbbbbo..',
      '...oooooo...',
      '............',
      '............',
      '............',
      '............',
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
    palette: { o: '#2E1065', g: '#FBBF24', l: '#FEF08A', p: '#A855F7', b: '#78350F' },
    grid: [
      '.oooooooooo.',
      'oggpppppgggo',
      'ogbbbbbbbggo',
      'oggggggggggo',
      'ogggllllgggo',
      'ogbbbbbbbggo',
      'obbbbbbbbbbo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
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
    palette: { o: '#1E1B4B', s: '#E2E8F0', p: '#C084FC', c: '#22D3EE' },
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
    palette: { o: '#2E0412', r: '#F43F5E', p: '#E9D5FF', l: '#C084FC' },
    grid: [
      '.oooooooooo.',
      'ollllllllllo',
      '.opprrrpppo.',
      '.opprrrpppo.',
      '.oprrrrrppo.',
      '.opprrrpppo.',
      'ollllllllllo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  sigil: {
    palette: { o: '#2E1065', p: '#C084FC', r: '#F43F5E', c: '#22D3EE' },
    grid: [
      '....oooo....',
      '..ooppppoo..',
      '.opccccccpo.',
      '.opcrllrcpo.',
      '.opcrrrrcco.',
      '.opcrllrcpo.',
      '.opccccccpo.',
      '..ooppppoo..',
      '....oooo....',
      '............',
      '............',
      '............',
    ],
  },
  lexicon: {
    palette: { o: '#2E1065', p: '#A855F7', l: '#F3E8FF', g: '#FBBF24' },
    grid: [
      '.oooooooooo.',
      'ogpppppppppo',
      'ogpyypplyypo',
      'ogplllllllpo',
      'ogpppppppppo',
      'ogggggggggpo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  stone: {
    palette: { o: '#2E1065', p: '#C084FC', l: '#F3E8FF', r: '#F43F9E', g: '#FBBF24' },
    grid: [
      '....oooo....',
      '...olllpo...',
      '..olppprpo..',
      '.olppggrppo.',
      '.opppggrppo.',
      '..opprrppo..',
      '...oppppo...',
      '....oooo....',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  monocle: {
    palette: { o: '#2E1065', g: '#FBBF24', c: '#22D3EE', l: '#E0F2FE' },
    grid: [
      '...oooooo...',
      '..oggggggo..',
      '.ogclllccgo.',
      '.ogccccccgo.',
      '.ogccccccgo.',
      '..oggggggo..',
      '....ooooog..',
      '........og..',
      '........oo..',
      '............',
      '............',
      '............',
    ],
  },
  abacus: {
    palette: { o: '#2E0412', g: '#FBBF24', r: '#F43F5E', p: '#C084FC' },
    grid: [
      '.oooooooooo.',
      'oggggggggggo',
      'ogoorroogggo',
      'oggggoorrggo',
      'ogoorroogggo',
      'oggggggggggo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  blade: {
    palette: { o: '#1E1B4B', s: '#E2E8F0', c: '#22D3EE', g: '#FBBF24' },
    grid: [
      '.........oo.',
      '........olso',
      '.......olsco',
      '......olsco.',
      '.....olsco..',
      '...ooggoo...',
      '..ogggo.....',
      '.oggdo......',
      '.ooo........',
      '............',
      '............',
      '............',
    ],
  },
  choir: {
    palette: { o: '#2E1065', p: '#C084FC', c: '#22D3EE', l: '#F8FAFC', m: '#F43F9E' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '...olccmo...',
      '..olcmmmmo..',
      '..olcppmmo..',
      '.olccpppmmo.',
      'oooooooooooo',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  censer: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF08A', p: '#C084FC' },
    grid: [
      '.....oo.....',
      '....oppo....',
      '...oggggo...',
      '..olllllgo..',
      '..ogggggdo..',
      '...ogggdo...',
      '....oggo....',
      '...oooooo...',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  blackflag: {
    palette: { o: '#090D16', s: '#334155', l: '#E2E8F0', g: '#FBBF24', r: '#F43F5E' },
    grid: [
      '.oooooooooo.',
      '.osssssssso.',
      '.ossllssslo.',
      '.ossrllrsso.',
      '.ossllssslo.',
      '.oggggggggo.',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  altar: {
    palette: { o: '#2E1065', p: '#F472B6', l: '#FCE7F3', g: '#FBBF24' },
    grid: [
      '.....oo.....',
      '....ollo....',
      '...oppppo...',
      '.oooooooooo.',
      'oggggggggggo',
      'olllpppppllo',
      'oggggggggggo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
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
    palette: { o: '#450A0A', r: '#EF4444', g: '#FDE047', l: '#FEF9C3', d: '#991B1B' },
    grid: [
      '.oooooooooo.',
      'olllllllllgo',
      'ogrrrrrrrrgo',
      '.oooorrrggo.',
      '....orrggo..',
      '...orrggo...',
      '..orrggo....',
      '..orrrdo....',
      '..ooooo.....',
      '............',
      '............',
      '............',
    ],
  },
  goldclover: {
    palette: { o: '#451A03', g: '#FACC15', l: '#FEF9C3', e: '#34D399', d: '#B45309' },
    grid: [
      '...oo..oo...',
      '..ollooggo..',
      '..oggggggo..',
      '.ooggeeggoo.',
      'olgggeeeegdo',
      'oggddeeddggo',
      '..oogddgoo..',
      '..oggo.ogdo.',
      '...oo..ooo..',
      '......oo....',
      '............',
      '............',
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
    palette: { o: '#2E0412', p: '#FEF3C7', r: '#F43F5E', g: '#FBBF24' },
    grid: [
      '.oooooooooo.',
      'oggggggggggo',
      '.oprrrrrppo.',
      '.opprrrpppo.',
      '.opprrrpppo.',
      '.opgggggppo.',
      'oggggggggggo',
      '.oooooooooo.',
      '............',
      '............',
      '............',
      '............',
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
    palette: { o: '#19040C', r: '#F43F5E', g: '#FBBF24', c: '#22D3EE', l: '#FFE4E6' },
    grid: [
      '.....oo.....',
      '..ooorrooo..',
      '.orrllllrro.',
      '.oroccccoro.',
      'oorcggggcroo',
      '.oroccccoro.',
      '.orrllllrro.',
      '..ooorrooo..',
      '.....oo.....',
      '............',
      '............',
      '............',
    ],
  },
  symphony: {
    palette: { o: '#451A03', g: '#FBBF24', l: '#FEF9C3', c: '#22D3EE', m: '#F43F9E' },
    grid: [
      '.oo..oo..oo.',
      '.og..ol..go.',
      '.oggollgggo.',
      '.ogcggggmgo.',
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
  admiral: {
    palette: { o: '#1C1917', g: '#FBBF24', l: '#FEF9C3', r: '#F43F5E' },
    grid: [
      '...oooooo...',
      '..olllllgo..',
      '.oggrrrrggo.',
      '.oggllllggo.',
      '.oggggggggo.',
      '..oggggggo..',
      '...oggggo...',
      '....oooo....',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  cannon: {
    palette: { o: '#1C1917', g: '#FBBF24', s: '#475569', r: '#F43F5E', l: '#FEF08A' },
    grid: [
      '............',
      '....ooooooo.',
      '..ooggsssso.',
      '.orlgssssso.',
      '.oorgssssso.',
      '...ooggggoo.',
      '...oo.oo.oo.',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  halo: {
    palette: { o: '#451A03', g: '#FDE047', l: '#FEF9C3', c: '#22D3EE', p: '#F472B6' },
    grid: [
      '..oooooooo..',
      '.olllllllgo.',
      'olggccccggdo',
      'ogccccccccgo',
      'olggppppggdo',
      '.olllllllgo.',
      '..oooooooo..',
      '.....oo.....',
      '....ollo....',
      '.....oo.....',
      '............',
      '............',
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
    palette: { o: '#19040C', r: '#F43F5E', g: '#FBBF24', l: '#FDA4AF', d: '#881337' },
    grid: [
      '.oo......oo.',
      '.ogo....ogo.',
      '.orgoooogro.',
      '..orrrrrro..',
      '..orgggrro..',
      '..orrdddro..',
      '...orrrro...',
      '...oddddo...',
      '....oooo....',
      '............',
      '............',
      '............',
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
    palette: { o: '#2A040C', r: '#EF4444', f: '#FB923C', y: '#FEF08A', d: '#991B1B' },
    grid: [
      '....oo.oo...',
      '..oorffroo..',
      '.orffffffro.',
      '.ofyrrrrfyo.',
      '.orrrffrrro.',
      '.ofyrrrrfyo.',
      '.orddddddro.',
      '.ooddddddoo.',
      '..oooooooo..',
      '............',
      '............',
      '............',
    ],
  },
  cataclysmdie: {
    palette: { o: '#17153B', i: '#818CF8', c: '#22D3EE', p: '#E879F9', l: '#F8FAFC' },
    grid: [
      '.....oo.....',
      '...oolloo...',
      '..occiippo..',
      '.oclliiplpo.',
      '.ociillippo.',
      '.oclliiplpo.',
      '..occiippo..',
      '...ooiioo...',
      '.....oo.....',
      '............',
      '............',
      '............',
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
}> = React.memo(({ iconKey, rarity, sizeClass = 'h-9 w-9', label }) => {
  const spec = CHARM_SPRITES[iconKey] ?? CHARM_SPRITES.coin;
  const frame = RARITY_FRAME_STYLE[rarity];

  return (
    <div
      className={`relative flex ${sizeClass} shrink-0 items-center justify-center rounded-lg p-1 ${frame.outerClass}`}
    >
      {/* Higher rarity corner pixel prongs */}
      {frame.corners && (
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

      {/* Legendary pixel crown glint */}
      {frame.topCrest && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 h-1.5 w-3 bg-amber-300 shadow-[0_0_8px_#FDE047]"
          style={{ clipPath: 'polygon(0% 100%, 20% 0%, 50% 60%, 80% 0%, 100% 100%)' }}
        />
      )}

      {/* Epic & Legendary corner sparkle pixel */}
      {(rarity === 'epic' || rarity === 'legendary') && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 ${
            rarity === 'legendary'
              ? 'bg-cyan-300 shadow-[0_0_6px_#22D3EE]'
              : 'bg-fuchsia-300 shadow-[0_0_5px_#F0ABFC]'
          }`}
        />
      )}

      <div className={`flex h-full w-full items-center justify-center rounded ${frame.innerBg}`}>
        <PixelMatrixSvg
          cacheKey={`charm-${iconKey}`}
          spec={spec}
          className="h-[88%] w-[88%]"
          label={label}
        />
      </div>
    </div>
  );
});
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
