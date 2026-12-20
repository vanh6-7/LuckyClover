import React from 'react';
import { ACHIEVEMENT_SPRITES_A, type PixelSprite16 } from '../data/achievementSpritesA';
import { ACHIEVEMENT_SPRITES_B } from '../data/achievementSpritesB';
import { TRAIT_SPRITES } from '../data/traitSprites';

const COLLECT_TRAIT_SPRITES: Record<string, PixelSprite16> = Object.fromEntries(
  Object.entries(TRAIT_SPRITES).map(([traitId, spec]) => [`collect_trait_${traitId}`, spec])
);

export const ACHIEVEMENT_SPRITE_MAP: Record<string, PixelSprite16> = {
  ...ACHIEVEMENT_SPRITES_A,
  ...ACHIEVEMENT_SPRITES_B,
  ...COLLECT_TRAIT_SPRITES,
};

interface CompiledSpritePath {
  fill: string;
  d: string;
}

const FALLBACK_SPRITE: PixelSprite16 = {
  palette: {
    o: '#0B111C',
    y: '#FACC15',
    g: '#D97706',
    w: '#FEF9C3',
  },
  grid: [
    '......oooo......',
    '.....oyyyyo.....',
    '....oywyygyo....',
    '...oywyyyygyo...',
    '..oyyyyyyyygyo..',
    '.oyyyyyyyyyygyo.',
    '.oyyyyyyyyyygyo.',
    '..oyyyyyyyygyo..',
    '...oyyyyyygyo...',
    '....oyyyygyo....',
    '.....oyygyo.....',
    '......oooo......',
    '................',
    '................',
    '................',
    '................',
  ],
};

const SPRITE_PATH_CACHE = new Map<string, CompiledSpritePath[]>();

function compileSprite16(cacheKey: string, sprite: PixelSprite16): CompiledSpritePath[] {
  const cached = SPRITE_PATH_CACHE.get(cacheKey);
  if (cached) return cached;

  const byColor = new Map<string, string[]>();
  const rows = sprite.grid;
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') {
        x++;
        continue;
      }
      const fill = sprite.palette[ch];
      if (!fill) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) {
        end++;
      }
      const w = end - x;
      let segs = byColor.get(fill);
      if (!segs) {
        segs = [];
        byColor.set(fill, segs);
      }
      segs.push(`M${x} ${y}h${w}v1h-${w}z`);
      x = end;
    }
  }

  const compiled: CompiledSpritePath[] = [];
  byColor.forEach((segs, fill) => {
    compiled.push({ fill, d: segs.join('') });
  });
  SPRITE_PATH_CACHE.set(cacheKey, compiled);
  return compiled;
}

export interface AchievementPixelIconProps {
  achievementId: string;
  unlocked?: boolean;
  sizeClass?: string;
  className?: string;
  label?: string;
}

export const AchievementPixelIcon: React.FC<AchievementPixelIconProps> = React.memo(
  ({ achievementId, unlocked = true, sizeClass = 'h-10 w-10', className = '', label }) => {
    const sprite = ACHIEVEMENT_SPRITE_MAP[achievementId] ?? FALLBACK_SPRITE;
    const paths = compileSprite16(
      ACHIEVEMENT_SPRITE_MAP[achievementId] ? achievementId : '__fallback__',
      sprite
    );

    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={`shrink-0 [image-rendering:pixelated] transition-[filter,opacity] duration-200 ${sizeClass} ${
          unlocked ? 'opacity-100' : 'opacity-35 grayscale contrast-125'
        } ${className}`}
      >
        {paths.map((p) => (
          <path key={p.fill} d={p.d} fill={p.fill} />
        ))}
      </svg>
    );
  }
);

AchievementPixelIcon.displayName = 'AchievementPixelIcon';
