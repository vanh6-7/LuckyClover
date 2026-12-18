import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { SymbolId } from '../types/game';
import { SymbolSvg } from './SymbolIcons';

export interface BeastFlightItem {
  row: number;
  col: number;
  symbolId: SymbolId;
  accentHex: string;
}

export interface BeastFlightEvent {
  seq: number;
  items: BeastFlightItem[];
}

interface BeastFeedFlightOverlayProps {
  flight: BeastFlightEvent | null;
  fastMode: boolean;
}

interface FlightCoords {
  srcX: number;
  srcY: number;
  dstX: number;
  dstY: number;
  ctrlX: number;
  ctrlY: number;
}

export function getBeastEatTimings(itemCount: number, fastMode: boolean) {
  const count = Math.max(1, itemCount);
  const duration = fastMode ? 700 : 1140;
  const staggerMs = fastMode
    ? Math.min(34, Math.floor(130 / count))
    : Math.min(64, Math.floor(250 / count));
  const biteDelayMs = Math.round(duration * 0.16);
  const secondNibbleOffsetMs = Math.round(duration * 0.19);
  const arrivalMs =
    Math.round(duration * 0.92) +
    Math.min(count - 1, 3) * Math.round(staggerMs * 0.55);
  const totalPhaseMs =
    duration + Math.max(0, count - 1) * staggerMs + (fastMode ? 80 : 140);
  return {
    duration,
    staggerMs,
    biteDelayMs,
    secondNibbleOffsetMs,
    arrivalMs,
    totalPhaseMs,
  };
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function quadBezier(p0: number, p1: number, p2: number, t: number): number {
  const inv = 1 - t;
  return inv * inv * p0 + 2 * inv * t * p1 + t * t * p2;
}

function measureFlightCoords(items: BeastFlightItem[]): FlightCoords[] {
  const targetCandidates = Array.from(
    document.querySelectorAll<HTMLElement>('[data-beast-target="true"]')
  );
  const visibleTarget = targetCandidates.find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  const targetRect = visibleTarget?.getBoundingClientRect();
  const dstX =
    targetRect && targetRect.width > 0
      ? targetRect.left + targetRect.width / 2
      : window.innerWidth * 0.86;
  const dstY =
    targetRect && targetRect.height > 0
      ? targetRect.top + targetRect.height / 2
      : window.innerHeight * 0.34;

  return items.map((item, idx) => {
    const cellEl = document.querySelector<HTMLElement>(
      `[data-grid-cell="${item.row}-${item.col}"]`
    );
    const cellRect = cellEl?.getBoundingClientRect();
    const srcX =
      cellRect && cellRect.width > 0
        ? cellRect.left + cellRect.width / 2
        : window.innerWidth * 0.48;
    const srcY =
      cellRect && cellRect.height > 0
        ? cellRect.top + cellRect.height / 2
        : window.innerHeight * 0.52;

    const dx = dstX - srcX;
    // Graceful high arc out of the 3x5 slot grid toward the Beast card
    const arcLift = 86 + (idx % 3) * 18;
    const ctrlX = srcX + dx * 0.36;
    const ctrlY = Math.min(srcY, dstY) - arcLift;

    return {
      srcX,
      srcY,
      dstX,
      dstY,
      ctrlX,
      ctrlY,
    };
  });
}

const UpperFangJawSvg: React.FC<{ accentHex: string }> = ({ accentHex }) => (
  <svg
    viewBox="0 0 124 64"
    className="h-[60px] w-[118px] overflow-visible drop-shadow-[0_6px_12px_rgba(0,0,0,0.98)]"
    fill="none"
  >
    {/* Heavy dark predatory jaw ridge + crimson gumline */}
    <path
      d="M4 20 C24 2, 100 2, 120 20 L114 31 C93 19, 31 19, 10 31 Z"
      fill="#9F1239"
      stroke="#020617"
      strokeWidth="3.8"
      strokeLinejoin="round"
    />
    <path
      d="M12 18 C30 7, 94 7, 112 18"
      stroke={accentHex}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    {/* Razor-sharp interlocking white upper canines & fangs */}
    <path
      d="M11 25 L22 61 L33 23 L43 49 L53 22 L62 56 L71 22 L81 49 L91 23 L102 61 L113 25 Z"
      fill="#FFFFFF"
      stroke="#020617"
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
    {/* Enamel gleam lines */}
    <path
      d="M22 52 L25 27 M43 43 L45 26 M62 48 L64 25 M81 43 L79 26 M102 52 L99 27"
      stroke="#94A3B8"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

const LowerFangJawSvg: React.FC<{ accentHex: string }> = ({ accentHex }) => (
  <svg
    viewBox="0 0 124 64"
    className="h-[60px] w-[118px] overflow-visible drop-shadow-[0_-6px_12px_rgba(0,0,0,0.98)]"
    fill="none"
  >
    {/* Lower curved jaw ridge + crimson gumline */}
    <path
      d="M4 44 C24 62, 100 62, 120 44 L114 33 C93 45, 31 45, 10 33 Z"
      fill="#9F1239"
      stroke="#020617"
      strokeWidth="3.8"
      strokeLinejoin="round"
    />
    <path
      d="M12 46 C30 57, 94 57, 112 46"
      stroke={accentHex}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    {/* Offset razor-sharp lower fangs (interlock cleanly with upper fangs) */}
    <path
      d="M11 39 L17 15 L29 40 L39 8 L50 41 L62 16 L74 41 L85 8 L95 40 L107 15 L113 39 Z"
      fill="#FFFFFF"
      stroke="#020617"
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
    {/* Enamel gleam lines */}
    <path
      d="M39 16 L41 36 M62 22 L62 36 M85 16 L83 36"
      stroke="#94A3B8"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

export const BeastFeedFlightOverlay: React.FC<BeastFeedFlightOverlayProps> = React.memo(
  ({ flight, fastMode }) => {
    const cellAnchorRefs = useRef<(HTMLDivElement | null)[]>([]);
    const vignetteRefs = useRef<(HTMLDivElement | null)[]>([]);
    const topJawRefs = useRef<(HTMLDivElement | null)[]>([]);
    const bottomJawRefs = useRef<(HTMLDivElement | null)[]>([]);
    const flashRefs = useRef<(HTMLDivElement | null)[]>([]);
    const slashRefs = useRef<(HTMLDivElement | null)[]>([]);

    const flyerRefs = useRef<(HTMLDivElement | null)[]>([]);
    const symbolRefs = useRef<(HTMLDivElement | null)[]>([]);
    const trailRefs = useRef<(HTMLDivElement | null)[][]>([]);
    const arrivalRingRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
      if (!flight || flight.items.length === 0) return;

      const coords = measureFlightCoords(flight.items);
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const timings = getBeastEatTimings(flight.items.length, fastMode);
      const duration = reducedMotion ? 260 : timings.duration;
      const staggerMs = reducedMotion ? 0 : timings.staggerMs;
      const maxTotalMs = duration + Math.max(0, flight.items.length - 1) * staggerMs + 120;

      // Position static cell-anchored jaw hosts & arrival rings immediately
      flight.items.forEach((_, idx) => {
        const pt = coords[idx];
        if (!pt) return;
        const anchor = cellAnchorRefs.current[idx];
        if (anchor) {
          anchor.style.transform = `translate3d(${pt.srcX}px, ${pt.srcY}px, 0) translate(-50%, -50%)`;
        }
        const ring = arrivalRingRefs.current[idx];
        if (ring) {
          ring.style.transform = `translate3d(${pt.dstX}px, ${pt.dstY}px, 0) translate(-50%, -50%) scale(0.3)`;
          ring.style.opacity = '0';
        }
        const flyer = flyerRefs.current[idx];
        if (flyer) {
          flyer.style.transform = `translate3d(${pt.srcX}px, ${pt.srcY}px, 0) translate(-50%, -50%)`;
          flyer.style.opacity = '1';
        }
      });

      const startTime = performance.now();
      let rafId = 0;

      const tick = (now: number) => {
        const elapsed = now - startTime;

        flight.items.forEach((_, idx) => {
          const pt = coords[idx];
          if (!pt) return;

          const localMs = elapsed - idx * staggerMs;
          const p = clamp01(localMs / duration);
          const rotSign = idx % 2 === 0 ? 1 : -1;

          const vignetteEl = vignetteRefs.current[idx];
          const topJawEl = topJawRefs.current[idx];
          const botJawEl = bottomJawRefs.current[idx];
          const flashEl = flashRefs.current[idx];
          const slashEl = slashRefs.current[idx];
          const flyerEl = flyerRefs.current[idx];
          const symEl = symbolRefs.current[idx];
          const ringEl = arrivalRingRefs.current[idx];
          const trails = trailRefs.current[idx] ?? [];

          // Before this cell's stagger begins: keep symbol visible cleanly in cell, jaws hidden
          if (localMs < 0) {
            if (flyerEl) {
              flyerEl.style.transform = `translate3d(${pt.srcX}px, ${pt.srcY}px, 0) translate(-50%, -50%)`;
              flyerEl.style.opacity = '1';
            }
            if (symEl) {
              symEl.style.transform = 'scale(1) rotate(0deg)';
            }
            if (vignetteEl) vignetteEl.style.opacity = '0';
            if (topJawEl) topJawEl.style.opacity = '0';
            if (botJawEl) botJawEl.style.opacity = '0';
            if (flashEl) flashEl.style.opacity = '0';
            if (slashEl) slashEl.style.opacity = '0';
            for (let k = 0; k < trails.length; k++) {
              const tr = trails[k];
              if (tr) tr.style.opacity = '0';
            }
            return;
          }

          if (reducedMotion) {
            if (flyerEl) {
              flyerEl.style.transform = `translate3d(${pt.srcX}px, ${pt.srcY}px, 0) translate(-50%, -50%)`;
              flyerEl.style.opacity = String(1 - p);
            }
            if (symEl) {
              symEl.style.transform = `scale(${lerp(1, 0.3, p).toFixed(3)})`;
            }
            return;
          }

          // ── PHASE 1: PREDATORY JAWS BITE DIRECTLY ON THE CELL (p: 0.00 -> 0.52) ──
          let jawY = 46;
          let jawScale = 1;
          let jawOpacity = 0;
          let vignetteOpacity = 0;

          if (p < 0.14) {
            // Open wide above & below the symbol so player immediately sees both jaws
            const t = easeOutCubic(p / 0.14);
            jawOpacity = t;
            jawY = lerp(52, 34, t);
            jawScale = lerp(0.86, 1.12, t);
            vignetteOpacity = t * 0.85;
          } else if (p < 0.24) {
            // CHOMP #1: slam shut hard onto the symbol!
            const t = easeOutCubic((p - 0.14) / 0.10);
            jawOpacity = 1;
            jawY = lerp(34, 11, t);
            jawScale = lerp(1.12, 1.18, t);
            vignetteOpacity = 0.9;
          } else if (p < 0.33) {
            // Brief jaw rebound so teeth stay crystal-clear & unmistakable
            const t = easeInOutCubic((p - 0.24) / 0.09);
            jawOpacity = 1;
            jawY = lerp(11, 28, t);
            jawScale = lerp(1.18, 1.04, t);
            vignetteOpacity = 0.82;
          } else if (p < 0.43) {
            // CHOMP #2: second deep crunch that shrinks the symbol into a glowing morsel
            const t = easeOutCubic((p - 0.33) / 0.10);
            jawOpacity = 1;
            jawY = lerp(28, 9, t);
            jawScale = lerp(1.04, 1.12, t);
            vignetteOpacity = 0.85;
          } else if (p < 0.54) {
            // Smoothly dissolve jaws as the shrunken symbol launches away
            const t = easeOutCubic((p - 0.43) / 0.11);
            jawOpacity = 1 - t;
            jawY = lerp(9, 26, t);
            jawScale = lerp(1.12, 0.84, t);
            vignetteOpacity = (1 - t) * 0.85;
          } else {
            jawOpacity = 0;
            vignetteOpacity = 0;
          }

          if (vignetteEl) {
            vignetteEl.style.opacity = vignetteOpacity.toFixed(3);
          }
          if (topJawEl) {
            topJawEl.style.opacity = jawOpacity.toFixed(3);
            topJawEl.style.transform = `translate3d(0, ${(-jawY).toFixed(1)}px, 0) scale(${jawScale.toFixed(3)})`;
          }
          if (botJawEl) {
            botJawEl.style.opacity = jawOpacity.toFixed(3);
            botJawEl.style.transform = `translate3d(0, ${jawY.toFixed(1)}px, 0) scale(${jawScale.toFixed(3)})`;
          }

          // Bite impact shockwave ring (bursts on Chomp #1 and subtle pulse on Chomp #2)
          if (flashEl) {
            if (p >= 0.19 && p < 0.35) {
              const t = (p - 0.19) / 0.16;
              flashEl.style.opacity = (1 - t).toFixed(3);
              flashEl.style.transform = `scale(${lerp(0.55, 1.55, easeOutCubic(t)).toFixed(3)})`;
            } else if (p >= 0.38 && p < 0.52) {
              const t = (p - 0.38) / 0.14;
              flashEl.style.opacity = ((1 - t) * 0.85).toFixed(3);
              flashEl.style.transform = `scale(${lerp(0.5, 1.38, easeOutCubic(t)).toFixed(3)})`;
            } else {
              flashEl.style.opacity = '0';
            }
          }

          // Crisp cross-fang slash sparks on bite impact
          if (slashEl) {
            if (p >= 0.18 && p < 0.34) {
              const t = (p - 0.18) / 0.16;
              slashEl.style.opacity = (Math.sin(t * Math.PI) * 0.95).toFixed(3);
              slashEl.style.transform = `scale(${lerp(0.7, 1.25, t).toFixed(3)}) rotate(${(rotSign * 8).toFixed(1)}deg)`;
            } else if (p >= 0.37 && p < 0.49) {
              const t = (p - 0.37) / 0.12;
              slashEl.style.opacity = (Math.sin(t * Math.PI) * 0.78).toFixed(3);
              slashEl.style.transform = `scale(${lerp(0.65, 1.15, t).toFixed(3)}) rotate(${(-rotSign * 10).toFixed(1)}deg)`;
            } else {
              slashEl.style.opacity = '0';
            }
          }

          // ── PHASE 2: SYMBOL SHRINK & BUTTER-SMOOTH CURVED FLIGHT TO THẦN THÚ ──
          let curX = pt.srcX;
          let curY = pt.srcY;
          let symScaleX = 1;
          let symScaleY = 1;
          let symRot = 0;
          let flyerOpacity = 1;

          if (p < 0.18) {
            // Anticipation before Chomp #1
            symScaleX = 1;
            symScaleY = 1;
          } else if (p < 0.25) {
            // Squashed hard by Chomp #1!
            const t = easeOutCubic((p - 0.18) / 0.07);
            symScaleX = lerp(1, 0.86, t);
            symScaleY = lerp(1, 0.56, t);
            symRot = lerp(0, -10 * rotSign, t);
          } else if (p < 0.35) {
            // Recoil smaller between bites
            const t = easeInOutCubic((p - 0.25) / 0.10);
            symScaleX = lerp(0.86, 0.72, t);
            symScaleY = lerp(0.56, 0.72, t);
            symRot = lerp(-10 * rotSign, 6 * rotSign, t);
          } else if (p < 0.45) {
            // Crunched & shrunk down by Chomp #2!
            const t = easeOutCubic((p - 0.35) / 0.10);
            symScaleX = lerp(0.72, 0.54, t);
            symScaleY = lerp(0.72, 0.42, t);
            symRot = lerp(6 * rotSign, -7 * rotSign, t);
          } else if (p < 0.51) {
            // Pop into clean shrunken glowing orb & lift out of the cell
            const t = easeOutCubic((p - 0.45) / 0.06);
            symScaleX = lerp(0.54, 0.50, t);
            symScaleY = lerp(0.42, 0.50, t);
            symRot = lerp(-7 * rotSign, 0, t);
            curY = pt.srcY - lerp(0, 12, t);
          } else {
            // Smooth quadratic Bézier arc directly to [data-beast-target="true"]!
            const u = clamp01((p - 0.51) / 0.49);
            const t = easeInOutCubic(u);
            curX = quadBezier(pt.srcX, pt.ctrlX, pt.dstX, t);
            curY = quadBezier(pt.srcY - 12, pt.ctrlY, pt.dstY, t);
            const sc = lerp(0.50, 0.25, u);
            symScaleX = sc;
            symScaleY = sc;
            symRot = u * 16 * rotSign;
            flyerOpacity = u < 0.88 ? 1 : clamp01(1 - (u - 0.88) / 0.12);

            // Luminous comet trail orbs following the exact curve behind the flying symbol
            for (let k = 0; k < trails.length; k++) {
              const tr = trails[k];
              if (!tr) continue;
              const lagT = t - (k + 1) * 0.065;
              if (lagT <= 0.01 || u >= 0.96) {
                tr.style.opacity = '0';
              } else {
                const tx = quadBezier(pt.srcX, pt.ctrlX, pt.dstX, lagT);
                const ty = quadBezier(pt.srcY - 12, pt.ctrlY, pt.dstY, lagT);
                const trScale = lerp(0.78, 0.34, k / Math.max(1, trails.length)) * (1 - u * 0.35);
                const trAlpha = (0.72 - k * 0.17) * (u > 0.82 ? (1 - u) / 0.18 : 1);
                tr.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) translate(-50%, -50%) scale(${trScale.toFixed(3)})`;
                tr.style.opacity = clamp01(trAlpha).toFixed(3);
              }
            }

            // Arrival absorption ring at the Thần Thú avatar!
            if (ringEl) {
              if (u >= 0.84) {
                const rt = clamp01((u - 0.84) / 0.16);
                ringEl.style.opacity = (1 - rt).toFixed(3);
                ringEl.style.transform = `translate3d(${pt.dstX}px, ${pt.dstY}px, 0) translate(-50%, -50%) scale(${lerp(0.4, 1.55, easeOutCubic(rt)).toFixed(3)})`;
              } else {
                ringEl.style.opacity = '0';
              }
            }
          }

          // Hide trails during Phase 1
          if (p <= 0.51) {
            for (let k = 0; k < trails.length; k++) {
              const tr = trails[k];
              if (tr) tr.style.opacity = '0';
            }
            if (ringEl) ringEl.style.opacity = '0';
          }

          if (flyerEl) {
            flyerEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
            flyerEl.style.opacity = flyerOpacity.toFixed(3);
          }
          if (symEl) {
            symEl.style.transform = `scale(${symScaleX.toFixed(3)}, ${symScaleY.toFixed(3)}) rotate(${symRot.toFixed(1)}deg)`;
          }
        });

        if (elapsed < maxTotalMs) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
      return () => {
        window.cancelAnimationFrame(rafId);
      };
    }, [flight, fastMode]);

    if (!flight || flight.items.length === 0) return null;
    if (typeof document === 'undefined') return null;

    return createPortal(
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      >
        {flight.items.map((item, idx) => (
          <React.Fragment key={`${flight.seq}-${item.row}-${item.col}-${idx}`}>
            {/* 1) Luminous comet trail orbs */}
            {[0, 1, 2].map((tIdx) => (
              <div
                key={`trail-${tIdx}`}
                ref={(el) => {
                  if (!trailRefs.current[idx]) trailRefs.current[idx] = [];
                  trailRefs.current[idx][tIdx] = el;
                }}
                className="fixed left-0 top-0 h-5 w-5 rounded-full will-change-transform"
                style={{
                  opacity: 0,
                  background: `radial-gradient(circle, #FFFFFF 0%, ${item.accentHex}EE 48%, transparent 100%)`,
                  boxShadow: `0 0 14px ${item.accentHex}`,
                }}
              />
            ))}

            {/* 2) Shrinking & flying eaten symbol */}
            <div
              ref={(el) => {
                flyerRefs.current[idx] = el;
              }}
              className="fixed left-0 top-0 flex h-24 w-24 items-center justify-center will-change-transform"
              style={{ opacity: 0 }}
            >
              <div
                ref={(el) => {
                  symbolRefs.current[idx] = el;
                }}
                className="relative flex items-center justify-center rounded-full p-2.5 will-change-transform"
                style={{
                  background: `radial-gradient(circle, ${item.accentHex}66 0%, ${item.accentHex}22 55%, transparent 78%)`,
                  boxShadow: `0 0 24px ${item.accentHex}AA`,
                }}
              >
                <SymbolSvg
                  symbolId={item.symbolId}
                  className="h-14 w-14 sm:h-15 sm:w-15 drop-shadow-[0_4px_12px_rgba(0,0,0,0.92)]"
                />
              </div>
            </div>

            {/* 3) Cell-anchored Predatory Biting Jaws (renders ABOVE the symbol directly on the cell!) */}
            <div
              ref={(el) => {
                cellAnchorRefs.current[idx] = el;
              }}
              className="fixed left-0 top-0 flex h-32 w-32 items-center justify-center will-change-transform"
            >
              {/* High-contrast dark backdrop ring so white fangs pop unmistakably on every cell */}
              <div
                ref={(el) => {
                  vignetteRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute inset-2 rounded-2xl border-2"
                style={{
                  opacity: 0,
                  borderColor: `${item.accentHex}CC`,
                  background:
                    'radial-gradient(circle, rgba(2,6,23,0.42) 15%, rgba(2,6,23,0.72) 78%, transparent 100%)',
                  boxShadow: `0 0 24px ${item.accentHex}66, inset 0 0 18px ${item.accentHex}44`,
                }}
              />

              {/* Bite crunch impact shockwave */}
              <div
                ref={(el) => {
                  flashRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute inset-4 rounded-full border-[3.5px] will-change-transform"
                style={{
                  opacity: 0,
                  borderColor: '#FFFFFF',
                  boxShadow: `0 0 26px ${item.accentHex}, inset 0 0 16px ${item.accentHex}`,
                }}
              />

              {/* Cross-fang impact spark lines */}
              <div
                ref={(el) => {
                  slashRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
                style={{ opacity: 0 }}
              >
                <svg viewBox="0 0 120 120" className="h-28 w-28 overflow-visible" fill="none">
                  <path
                    d="M16 42 L44 58 M104 42 L76 58 M16 78 L44 62 M104 78 L76 62"
                    stroke="#FFFFFF"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M22 36 L42 52 M98 36 L78 52 M22 84 L42 68 M98 84 L78 68"
                    stroke={item.accentHex}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Upper razor-sharp jaw */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  ref={(el) => {
                    topJawRefs.current[idx] = el;
                  }}
                  className="will-change-transform"
                  style={{ opacity: 0 }}
                >
                  <UpperFangJawSvg accentHex={item.accentHex} />
                </div>
              </div>

              {/* Lower razor-sharp jaw */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  ref={(el) => {
                    bottomJawRefs.current[idx] = el;
                  }}
                  className="will-change-transform"
                  style={{ opacity: 0 }}
                >
                  <LowerFangJawSvg accentHex={item.accentHex} />
                </div>
              </div>
            </div>

            {/* 4) Arrival absorption pulse ring at the Thần Thú avatar */}
            <div
              ref={(el) => {
                arrivalRingRefs.current[idx] = el;
              }}
              className="fixed left-0 top-0 h-14 w-14 rounded-xl border-[3px] will-change-transform"
              style={{
                opacity: 0,
                borderColor: '#FFFFFF',
                boxShadow: `0 0 24px ${item.accentHex}, inset 0 0 12px ${item.accentHex}`,
              }}
            />
          </React.Fragment>
        ))}
      </div>,
      document.body
    );
  }
);
BeastFeedFlightOverlay.displayName = 'BeastFeedFlightOverlay';
