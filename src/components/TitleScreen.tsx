import React, { useEffect, useState } from 'react';
import { TOTAL_BOSSES } from '../data/deadlines';
import { formatMoney } from '../engine/slotEngine';
import { audioEngine } from '../engine/audio';
import { BestRunRecord, SavedRunSnapshot } from '../types/game';
import { CoinPhiIcon, SymbolSvg } from './SymbolIcons';
import { BookOpen, Crown, History, Play, RotateCcw, Trash2, Trophy } from 'lucide-react';
import backdropUrl from '../assets/images/title_vault_backdrop_1797299004104.jpg';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  onStart: () => void;
  onResume?: () => void;
  savedRun?: SavedRunSnapshot | null;
  onOpenEncyclopedia: () => void;
  onOpenAchievements: () => void;
  onOpenHistory?: () => void;
  runHistoryCount?: number;
  onRequestResetProgress?: () => void;
  achievementsUnlocked: number;
  achievementsTotal: number;
  isTrueVictory: boolean;
  bestRun: BestRunRecord;
  disableKeyboard?: boolean;
}

/**
 * Hand-crafted Vietnamese pixel-art bitmap for "HẦM CỎ BỐN LÁ"
 * (16 rows tall: rows 0..4 diacritics, row 5 air gap, rows 6..15 chunky 2px-stroke capitals).
 * Guarantees razor-sharp, unambiguous Vietnamese pixel letters (including B, Ầ, Ỏ, Ố, Á)
 * with zero webfont fallback or diacritic clipping!
 */
const PIXEL_GLYPHS: Record<string, string[]> = {
  H: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
  ],
  Ầ: [
    '##.....',
    '.##....',
    '.......',
    '..###..',
    '.##.##.',
    '.......',
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '#######',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
  ],
  M: [
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '##.....##',
    '###...###',
    '####.####',
    '##.###.##',
    '##..#..##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
  ],
  C: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '.#####.',
    '#######',
    '##...##',
    '##.....',
    '##.....',
    '##.....',
    '##.....',
    '##...##',
    '#######',
    '.#####.',
  ],
  Ỏ: [
    '.......',
    '..###..',
    '.#..##.',
    '...##..',
    '...#...',
    '.......',
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
  ],
  B: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '######.',
    '#######',
    '##...##',
    '##...##',
    '######.',
    '######.',
    '##...##',
    '##...##',
    '#######',
    '######.',
  ],
  Ố: [
    '.....##',
    '....##.',
    '.......',
    '..###..',
    '.##.##.',
    '.......',
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
  ],
  N: [
    '........',
    '........',
    '........',
    '........',
    '........',
    '........',
    '##....##',
    '###...##',
    '####..##',
    '####..##',
    '##.##.##',
    '##.##.##',
    '##..####',
    '##..####',
    '##...###',
    '##....##',
  ],
  L: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '##.....',
    '##.....',
    '##.....',
    '##.....',
    '##.....',
    '##.....',
    '##.....',
    '##.....',
    '#######',
    '#######',
  ],
  Á: [
    '.......',
    '....##.',
    '...##..',
    '..##...',
    '.......',
    '.......',
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '#######',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
  ],
};

interface PixelLetterBitmap {
  index: number;
  char: string;
  cx: number;
  mainPath: string;
  topHighlightPath: string;
  bottomShadowPath: string;
}

function buildPixelTitlePaths(text: string): {
  width: number;
  height: number;
  mainPath: string;
  letters: PixelLetterBitmap[];
} {
  const height = 16;
  let xCursor = 0;
  const chars = Array.from(text);
  const letters: PixelLetterBitmap[] = [];
  const allMainSegs: string[] = [];

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === ' ') {
      xCursor += 4;
      continue;
    }
    const glyph = PIXEL_GLYPHS[ch];
    if (!glyph) continue;
    const gw = glyph[0].length;
    const rows: boolean[][] = Array.from({ length: height }, () => Array(gw).fill(false));

    for (let y = 0; y < height; y++) {
      const line = glyph[y];
      for (let x = 0; x < gw; x++) {
        if (line[x] === '#') {
          rows[y][x] = true;
        }
      }
    }

    const mainSegs: string[] = [];
    const topSegs: string[] = [];
    const botSegs: string[] = [];

    for (let y = 0; y < height; y++) {
      let x = 0;
      while (x < gw) {
        if (!rows[y][x]) {
          x++;
          continue;
        }
        const start = x;
        while (x < gw && rows[y][x]) x++;
        const seg = `M${xCursor + start} ${y}h${x - start}v1h-${x - start}z`;
        mainSegs.push(seg);
        allMainSegs.push(seg);
      }

      for (let px = 0; px < gw; px++) {
        if (!rows[y][px]) continue;
        if (y === 0 || !rows[y - 1][px]) {
          topSegs.push(`M${xCursor + px} ${y}h1v0.35h-1z`);
        }
        if (y === height - 1 || !rows[y + 1][px]) {
          botSegs.push(`M${xCursor + px} ${y + 0.68}h1v0.32h-1z`);
        }
      }
    }

    letters.push({
      index: letters.length,
      char: ch,
      cx: xCursor + gw / 2,
      mainPath: mainSegs.join(''),
      topHighlightPath: topSegs.join(''),
      bottomShadowPath: botSegs.join(''),
    });

    xCursor += gw;
    if (i < chars.length - 1 && chars[i + 1] !== ' ') {
      xCursor += 1;
    }
  }

  return {
    width: xCursor,
    height,
    mainPath: allMainSegs.join(''),
    letters,
  };
}

const TITLE_BITMAP = buildPixelTitlePaths('HẦM CỎ BỐN LÁ');
const LETTER_BASE_DELAY_MS = 70;
const LETTER_STAGGER_MS = 90;
const LETTER_DROP_DURATION_MS = 380;
const LETTER_IMPACT_OFFSET_MS = 215;
const TITLE_INTRO_COMPLETE_MS =
  LETTER_BASE_DELAY_MS +
  (TITLE_BITMAP.letters.length - 1) * LETTER_STAGGER_MS +
  LETTER_DROP_DURATION_MS +
  60;

const PIXEL_MOTES: ReadonlyArray<{
  left: string;
  top: string;
  size: number;
  color: string;
  delay: string;
  duration: string;
}> = [
  { left: '14%', top: '76%', size: 4, color: '#FBBF24', delay: '0s', duration: '9.5s' },
  { left: '24%', top: '62%', size: 3, color: '#22D3EE', delay: '2.1s', duration: '8.2s' },
  { left: '38%', top: '82%', size: 4, color: '#FDE047', delay: '4.0s', duration: '10.4s' },
  { left: '64%', top: '78%', size: 3, color: '#22D3EE', delay: '1.2s', duration: '8.8s' },
  { left: '78%', top: '66%', size: 4, color: '#FBBF24', delay: '3.3s', duration: '9.2s' },
  { left: '86%', top: '80%', size: 3, color: '#F472B6', delay: '5.1s', duration: '10.0s' },
];

const PixelSparkStar: React.FC<{
  className?: string;
  delay?: string;
  color?: string;
}> = ({ className = '', delay = '0s', color = '#FEF08A' }) => (
  <svg
    viewBox="0 0 9 9"
    aria-hidden="true"
    className={`pixel-title-glint pointer-events-none select-none ${className}`}
    style={{ animationDelay: delay, shapeRendering: 'crispEdges' }}
  >
    <rect x="4" y="0" width="1" height="9" fill={color} />
    <rect x="0" y="4" width="9" height="1" fill={color} />
    <rect x="3" y="3" width="3" height="3" fill="#FFFFFF" />
  </svg>
);

export const TitleScreen: React.FC<TitleScreenProps> = React.memo(({
  onStart,
  onResume,
  savedRun = null,
  onOpenEncyclopedia,
  onOpenAchievements,
  onOpenHistory,
  runHistoryCount = 0,
  onRequestResetProgress,
  achievementsUnlocked,
  achievementsTotal,
  isTrueVictory,
  bestRun,
  disableKeyboard = false,
}) => {
  const [introComplete, setIntroComplete] = useState(false);
  const [introReplayKey, setIntroReplayKey] = useState(0);

  const achievementPct =
    achievementsTotal > 0
      ? ((achievementsUnlocked / achievementsTotal) * 100).toFixed(1)
      : '0.0';

  useEffect(() => {
    setIntroComplete(false);
    const timers: number[] = [];

    const handleGestureUnlock = () => {
      audioEngine.unlockAudio();
    };
    window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
    window.addEventListener('keydown', handleGestureUnlock, { passive: true });

    TITLE_BITMAP.letters.forEach((_, idx) => {
      const impactAt =
        LETTER_BASE_DELAY_MS + idx * LETTER_STAGGER_MS + LETTER_IMPACT_OFFSET_MS;
      const t = window.setTimeout(() => {
        audioEngine.playTitleLetterDrop(idx);
      }, impactAt);
      timers.push(t);
    });

    const doneTimer = window.setTimeout(() => {
      setIntroComplete(true);
      audioEngine.playTitleCompleteShimmer();
    }, TITLE_INTRO_COMPLETE_MS);
    timers.push(doneTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('pointerdown', handleGestureUnlock);
      window.removeEventListener('keydown', handleGestureUnlock);
    };
  }, [introReplayKey]);

  useEffect(() => {
    if (disableKeyboard) return;
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStart, disableKeyboard]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#060A11] text-slate-100 select-none">
      {/* Illustrated Key Art Backdrop centered cleanly behind focal stage */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,#132B3D_0%,#08111B_56%,#04070D_100%)]">
        <img
          src={backdropUrl}
          alt="Hầm Cỏ Bốn Lá — Cỗ máy quay 3×5 trong hầm ngầm cyberpunk"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-55 saturate-110 scale-[1.02]"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>

      {/* Symmetrical radial contrast scrim + subtle CRT scanlines & warm-cool vault rim lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 64% at 50% 48%, rgba(6,10,18,0.82) 0%, rgba(7,12,21,0.72) 52%, rgba(4,7,13,0.94) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 crt-scanlines opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 48% 34% at 50% 42%, rgba(251,191,36,0.14), transparent 72%), radial-gradient(circle at 22% 30%, rgba(34,211,238,0.10), transparent 44%), radial-gradient(circle at 78% 72%, rgba(244,63,158,0.09), transparent 44%)',
        }}
      />

      {/* Lightweight CSS-only floating pixel motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {PIXEL_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="title-pixel-mote absolute"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              backgroundColor: m.color,
              boxShadow: `0 0 8px ${m.color}`,
              animationDelay: m.delay,
              animationDuration: m.duration,
            }}
          />
        ))}
      </div>

      {/* Balanced Full-Height 3-Band Layout: Top Meta / Center Hero / Bottom Controls */}
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1360px] flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
        {/* Top Bar: Quiet unboxed metadata */}
        <header className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-cyan-300">Roguelike Máy Quay 3D 3×5</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Chiến Thuật Tộc Hệ</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Bùa &amp; Lõi Công Nghệ</span>
            {isTrueVictory && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="inline-flex items-center gap-1 font-mono-num font-bold text-amber-300">
                  <Crown className="h-3.5 w-3.5" />
                  <span>100% CHIẾN THẮNG THẬT SỰ</span>
                </span>
              </>
            )}
          </div>

          {bestRun.highestDeadline > 0 && (
            <div className="hidden sm:flex items-center gap-3 font-mono-num text-amber-300/95">
              <span>Kỷ lục Kỳ hạn {bestRun.highestDeadline}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>
                Hạ {bestRun.highestBossDefeated}/{TOTAL_BOSSES} Boss
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="inline-flex items-center gap-1">
                <span>Đỉnh {formatMoney(bestRun.highestSingleSpin)}</span>
                <CoinPhiIcon className="h-3.5 w-3.5" />
              </span>
            </div>
          )}
        </header>

        {/* Center Hero Focal Stage */}
        <main className="my-auto flex flex-col items-center justify-center text-center px-2">
          {/* Pixel Crest Emblem above Title */}
          <div className="mb-3 flex items-center justify-center gap-3 sm:gap-4">
            <div className="flex items-center gap-1.5">
              <span className="h-[2px] w-10 sm:w-16 bg-gradient-to-r from-transparent via-cyan-400/70 to-amber-300/90" />
              <span className="h-1.5 w-1.5 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 px-2 py-1">
              <SymbolSvg
                symbolId="clover"
                className="h-7 w-7 sm:h-8 sm:w-8 drop-shadow-[0_4px_10px_rgba(52,211,153,0.45)]"
              />
              <SymbolSvg
                symbolId="seven"
                className="h-8 w-8 sm:h-9 sm:w-9 drop-shadow-[0_4px_12px_rgba(251,191,36,0.55)]"
              />
              <SymbolSvg
                symbolId="diamond"
                className="h-7 w-7 sm:h-8 sm:w-8 drop-shadow-[0_4px_10px_rgba(34,211,238,0.45)]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
              <span className="h-[2px] w-10 sm:w-16 bg-gradient-to-l from-transparent via-cyan-400/70 to-amber-300/90" />
            </div>
          </div>

          {/* 3D Raised, Sequential Drop-In -> Swaying & Left-to-Right Shimmering Pixel-Art Hero Title */}
          <div className="relative flex w-full max-w-[780px] flex-col items-center justify-center py-1">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-full blur-2xl transition-opacity duration-500 ${
                introComplete ? 'opacity-80' : 'opacity-25'
              }`}
              style={{
                background:
                  'radial-gradient(ellipse at 50% 54%, rgba(251,191,36,0.24) 0%, rgba(34,211,238,0.11) 50%, transparent 74%)',
              }}
            />

            <h1 className="sr-only">Hầm Cỏ Bốn Lá</h1>

            <div
              onClick={() => {
                audioEngine.unlockAudio();
                setIntroReplayKey((k) => k + 1);
              }}
              className={`relative w-full px-3 sm:px-6 cursor-pointer ${
                introComplete ? 'pixel-title-sway' : ''
              }`}
            >
              {/* Twinkling pixel diamond sparkles appear only after all letters have landed */}
              {introComplete && (
                <>
                  <PixelSparkStar
                    className="absolute top-[8%] left-[1%] sm:left-[2%] h-4 w-4 sm:h-5 sm:w-5"
                    delay="0.1s"
                    color="#FEF08A"
                  />
                  <PixelSparkStar
                    className="absolute bottom-[4%] left-[27%] h-3 w-3 sm:h-3.5 sm:w-3.5"
                    delay="0.5s"
                    color="#67E8F9"
                  />
                  <PixelSparkStar
                    className="absolute top-[2%] right-[25%] h-3.5 w-3.5 sm:h-4 sm:w-4"
                    delay="0.9s"
                    color="#FFFFFF"
                  />
                  <PixelSparkStar
                    className="absolute bottom-[6%] right-[1%] sm:right-[2%] h-4 w-4 sm:h-5 sm:w-5"
                    delay="1.25s"
                    color="#FDE047"
                  />
                </>
              )}

              <svg
                key={introReplayKey}
                viewBox={`-3 -2 ${TITLE_BITMAP.width + 6} ${TITLE_BITMAP.height + 6}`}
                role="img"
                aria-label="Hầm Cỏ Bốn Lá"
                className="mx-auto block h-auto w-full max-w-[720px] overflow-visible drop-shadow-[0_14px_26px_rgba(0,0,0,0.9)]"
                shapeRendering="crispEdges"
              >
                <defs>
                  {/* Golden arcade pixel metallic face gradient spanning full 0..16 height uniformly */}
                  <linearGradient
                    id="titlePixelGoldGrad"
                    gradientUnits="userSpaceOnUse"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="16"
                  >
                    <stop offset="0%" stopColor="#FFFDF2" />
                    <stop offset="28%" stopColor="#FEF08A" />
                    <stop offset="56%" stopColor="#FACC15" />
                    <stop offset="82%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>

                  {/* Crisp diagonal left-to-right luminous glint beam */}
                  <linearGradient id="titlePixelShineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="28%" stopColor="#FEF9C3" stopOpacity="0.28" />
                    <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.98" />
                    <stop offset="68%" stopColor="#67E8F9" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>

                  <clipPath id="titlePixelClip">
                    <path d={TITLE_BITMAP.mainPath} />
                  </clipPath>
                </defs>

                {/* Sequential dropping letters forming "HẦM CỎ BỐN LÁ" */}
                {TITLE_BITMAP.letters.map((letter) => (
                  <g
                    key={letter.index}
                    className="pixel-letter-drop"
                    style={{
                      transformOrigin: `${letter.cx}px 16px`,
                      animationDelay: `${LETTER_BASE_DELAY_MS + letter.index * LETTER_STAGGER_MS}ms`,
                      animationDuration: `${LETTER_DROP_DURATION_MS}ms`,
                    }}
                  >
                    {/* Layer 1: Heavy obsidian pixel contour around bottom extrusion */}
                    <path
                      d={letter.mainPath}
                      transform="translate(0, 2.4)"
                      fill="#07090F"
                      stroke="#07090F"
                      strokeWidth="2.1"
                      strokeLinejoin="miter"
                    />

                    {/* Layer 2: Stepped 3D raised arcade pixel extrusion block */}
                    <path d={letter.mainPath} transform="translate(0, 2.2)" fill="#451A03" />
                    <path d={letter.mainPath} transform="translate(0, 1.45)" fill="#92400E" />
                    <path d={letter.mainPath} transform="translate(0, 0.75)" fill="#C2410C" />

                    {/* Layer 3: Sharp dark contour directly behind front pixel face */}
                    <path
                      d={letter.mainPath}
                      fill="#09060E"
                      stroke="#09060E"
                      strokeWidth="1.5"
                      strokeLinejoin="miter"
                    />

                    {/* Layer 4: Sunlit golden metallic pixel front face */}
                    <path d={letter.mainPath} fill="url(#titlePixelGoldGrad)" />

                    {/* Layer 5: Crisp pixel bevel highlights on top edges & dark lip on bottom edges */}
                    <path d={letter.topHighlightPath} fill="#FFFFFF" fillOpacity="0.55" />
                    <path d={letter.bottomShadowPath} fill="#78350F" fillOpacity="0.48" />
                  </g>
                ))}

                {/* Layer 6: Intense left-to-right luminous shine beam starts only after letters finish landing */}
                {introComplete && (
                  <g clipPath="url(#titlePixelClip)">
                    <g className="pixel-title-beam-sweep">
                      <polygon
                        points="0,-4 20,-4 10,22 -10,22"
                        fill="url(#titlePixelShineGrad)"
                        shapeRendering="geometricPrecision"
                      />
                    </g>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Concise Story Hook */}
          <p className="mt-4 max-w-xl text-balance text-sm sm:text-[15px] leading-relaxed text-slate-300/95">
            Mắc kẹt dưới căn hầm neon với món nợ chất chồng và cỗ máy quay 3×5. Thu thập Bùa, đánh thức các Tộc Hệ và vượt qua {TOTAL_BOSSES} kẻ gác ngục trước khi cạn sinh lực.
          </p>

          {/* Balanced Action Dock: Dominant Primary Start/Resume CTA + Symmetrical Secondary Row */}
          <div className="mt-7 flex w-full max-w-2xl flex-col items-center gap-3.5">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {savedRun && onResume && (
                <button
                  type="button"
                  onClick={onResume}
                  style={{ ['--key-edge' as string]: '#14532D' }}
                  className="arcade-key-3d group relative inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl border-2 border-emerald-200/90 bg-gradient-to-b from-[#6EE7B7] via-[#10B981] to-[#059669] px-7 py-3.5 font-display text-base sm:text-[17px] font-bold tracking-wide text-[#041D13] shadow-[0_0_28px_rgba(16,185,129,0.42)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-emerald-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4.5 w-4.5 transition-transform duration-150 group-hover:-rotate-12" />
                  <span>Tiếp Tục KH {savedRun.deadline}</span>
                  <span className="ml-0.5 border-l border-[#041D13]/25 pl-2.5 font-mono-num text-xs font-bold opacity-85">
                    Lv.{savedRun.level} · {savedRun.hp} HP
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={onStart}
                style={{ ['--key-edge' as string]: '#0E5D70' }}
                className="arcade-key-3d group relative inline-flex min-h-[54px] min-w-[230px] sm:min-w-[260px] items-center justify-center gap-3 rounded-xl border-2 border-cyan-200/90 bg-gradient-to-b from-[#67E8F9] via-[#22D3EE] to-[#0891B2] px-8 py-3.5 font-display text-base sm:text-[17px] font-bold tracking-wide text-[#04121B] shadow-[0_0_32px_rgba(34,211,238,0.42)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="h-4.5 w-4.5 fill-[#04121B] transition-transform duration-150 group-hover:translate-x-0.5" />
                <span>{savedRun ? 'Ván Mới' : 'Bắt Đầu Ván Mới'}</span>
                <span className="ml-1 border-l border-[#04121B]/25 pl-2.5 font-mono-num text-xs font-bold opacity-80">
                  Enter
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenEncyclopedia}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-cyan-400/35 bg-[#0A1320]/88 px-4.5 py-2.5 text-sm font-medium text-cyan-100 transition-colors duration-150 hover:border-cyan-300/80 hover:bg-[#102033] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-4 w-4 text-amber-300" />
                <span>Bách Khoa Toàn Thư</span>
              </button>

              <button
                type="button"
                onClick={onOpenAchievements}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border px-4.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap shrink-0 ${
                  isTrueVictory
                    ? 'border-amber-300/75 bg-amber-500/18 text-amber-100 hover:bg-amber-500/28'
                    : 'border-amber-400/35 bg-[#0A1320]/88 text-amber-100 hover:border-amber-300/80 hover:bg-[#151D2B]'
                }`}
              >
                <Trophy className="h-4 w-4 text-amber-300" />
                <span>Thành Tựu</span>
                <span className="font-mono-num text-xs text-amber-300/95">
                  {achievementsUnlocked}/{achievementsTotal} ({achievementPct}%)
                </span>
              </button>

              {onOpenHistory && (
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-emerald-400/35 bg-[#0A1320]/88 px-4.5 py-2.5 text-sm font-medium text-emerald-100 transition-colors duration-150 hover:border-emerald-300/80 hover:bg-[#0D211C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <History className="h-4 w-4 text-emerald-300" />
                  <span>Lịch Sử</span>
                  {runHistoryCount > 0 && (
                    <span className="font-mono-num text-xs text-emerald-300/95">
                      {runHistoryCount}
                    </span>
                  )}
                </button>
              )}

              <PWAInstallButton />

              {onRequestResetProgress && (
                <button
                  type="button"
                  onClick={onRequestResetProgress}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-[#120A10]/82 px-4 py-2.5 text-sm font-medium text-rose-200/90 transition-colors duration-150 hover:border-rose-400/80 hover:bg-rose-950/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 cursor-pointer whitespace-nowrap shrink-0"
                  title="Xóa sạch toàn bộ thành tựu, kỷ lục và dữ liệu mở khóa để chơi lại từ đầu"
                >
                  <Trash2 className="h-4 w-4 text-rose-400" />
                  <span>Reset Tiến Trình</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Best Run summary */}
          {bestRun.highestDeadline > 0 && (
            <div className="mt-5 flex sm:hidden flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono-num text-[11px] text-amber-300/90">
              <span>Kỷ lục KH {bestRun.highestDeadline}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>
                {bestRun.highestBossDefeated}/{TOTAL_BOSSES} Boss
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="inline-flex items-center gap-1">
                <span>Đỉnh {formatMoney(bestRun.highestSingleSpin)}</span>
                <CoinPhiIcon className="h-3 w-3" />
              </span>
            </div>
          )}
        </main>

        {/* Bottom Single Flat Control Hint Bar */}
        <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-cyan-400/15 pt-3.5 text-xs text-slate-400">
          <span>Space / Gạt cần: Quay</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>R: Nút Đỏ</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>F: Mua XP</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>D: Đổi cửa hàng</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>P: Mẫu hình</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>E: Bách khoa</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>A: Thành tựu</span>
        </footer>
      </div>
    </div>
  );
});
TitleScreen.displayName = 'TitleScreen';
