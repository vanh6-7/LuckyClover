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
  const duration = fastMode ? 760 : 1240;
  const staggerMs = fastMode
    ? Math.min(36, Math.floor(140 / count))
    : Math.min(68, Math.floor(260 / count));
  const biteDelayMs = Math.round(duration * 0.16);
  const secondNibbleOffsetMs = Math.round(duration * 0.22);
  const arrivalMs =
    Math.round(duration * 0.94) +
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
      ? Math.max(56, Math.min(window.innerHeight - 56, targetRect.top + targetRect.height / 2))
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
    const arcLift = 95 + (idx % 3) * 20;
    const ctrlX = srcX + dx * 0.42;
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
    style={{ width: 116, height: 60 }}
    className="overflow-visible drop-shadow-[0_6px_12px_rgba(0,0,0,0.98)]"
    fill="none"
  >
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
    <path
      d="M11 25 L22 61 L33 23 L43 49 L53 22 L62 56 L71 22 L81 49 L91 23 L102 61 L113 25 Z"
      fill="#FFFFFF"
      stroke="#020617"
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
  </svg>
);

const LowerFangJawSvg: React.FC<{ accentHex: string }> = ({ accentHex }) => (
  <svg
    viewBox="0 0 124 64"
    style={{ width: 116, height: 60 }}
    className="overflow-visible drop-shadow-[0_-6px_12px_rgba(0,0,0,0.98)]"
    fill="none"
  >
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
    <path
      d="M11 39 L17 15 L29 40 L39 8 L50 41 L62 16 L74 41 L85 8 L95 40 L107 15 L113 39 Z"
      fill="#FFFFFF"
      stroke="#020617"
      strokeWidth="3.4"
      strokeLinejoin="round"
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
      const timings = getBeastEatTimings(flight.items.length, fastMode);
      const duration = timings.duration;
      const staggerMs = timings.staggerMs;
      const maxTotalMs = duration + Math.max(0, flight.items.length - 1) * staggerMs + 120;

      // Đặt vị trí ban đầu ngay trên ô trước frame đầu tiên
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

          // Chờ theo thứ tự stagger: giữ nguyên ký hiệu ở ô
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

          // ── PHASE 1: HÀM RĂNG CẮN RÕ NÉT TRÊN Ô (p: 0.00 -> 0.40) ──
          let jawY = 52;
          let jawScale = 1;
          let jawOpacity = 0;
          let vignetteOpacity = 0;

          if (p < 0.11) {
            const t = easeOutCubic(p / 0.11);
            jawOpacity = t;
            jawY = lerp(54, 34, t);
            jawScale = lerp(0.86, 1.12, t);
            vignetteOpacity = t * 0.78;
          } else if (p < 0.24) {
            // Đớp gọn dứt khoát
            const t = easeOutCubic((p - 0.11) / 0.13);
            jawOpacity = 1;
            jawY = lerp(34, 8, t);
            jawScale = lerp(1.12, 1.18, t);
            vignetteOpacity = 0.88;
          } else if (p < 0.30) {
            // Giữ nhịp cắn ngắn để thấy rõ hàm răng ngay cả ở chế độ Nhanh
            jawOpacity = 1;
            jawY = 8;
            jawScale = 1.18;
            vignetteOpacity = 0.88;
          } else if (p < 0.40) {
            // Mở & tan hàm răng để lộ rõ ký hiệu đang thu nhỏ và bay đi
            const t = easeOutCubic((p - 0.30) / 0.10);
            jawOpacity = 1 - t;
            jawY = lerp(8, 30, t);
            jawScale = lerp(1.18, 0.86, t);
            vignetteOpacity = (1 - t) * 0.88;
          } else {
            jawOpacity = 0;
            vignetteOpacity = 0;
          }

          if (vignetteEl) vignetteEl.style.opacity = vignetteOpacity.toFixed(3);
          if (topJawEl) {
            topJawEl.style.opacity = jawOpacity.toFixed(3);
            topJawEl.style.transform = `translate3d(0, ${(-jawY).toFixed(1)}px, 0) scale(${jawScale.toFixed(3)})`;
          }
          if (botJawEl) {
            botJawEl.style.opacity = jawOpacity.toFixed(3);
            botJawEl.style.transform = `translate3d(0, ${jawY.toFixed(1)}px, 0) scale(${jawScale.toFixed(3)})`;
          }

          // Sóng xung kích ngay cú cắn
          if (flashEl) {
            if (p >= 0.19 && p < 0.40) {
              const t = (p - 0.19) / 0.21;
              flashEl.style.opacity = (1 - t).toFixed(3);
              flashEl.style.transform = `scale(${lerp(0.55, 1.55, easeOutCubic(t)).toFixed(3)})`;
            } else {
              flashEl.style.opacity = '0';
            }
          }

          if (slashEl) {
            if (p >= 0.18 && p < 0.36) {
              const t = (p - 0.18) / 0.18;
              slashEl.style.opacity = (Math.sin(t * Math.PI) * 0.92).toFixed(3);
              slashEl.style.transform = `scale(${lerp(0.72, 1.24, t).toFixed(3)}) rotate(${(rotSign * 8).toFixed(1)}deg)`;
            } else {
              slashEl.style.opacity = '0';
            }
          }

          // ── PHASE 2: KÝ HIỆU THU NHỎ DẦN & BAY VÒNG CUNG TỚI THẦN THÚ (p: 0.34 -> 1.00) ──
          let curX = pt.srcX;
          let curY = pt.srcY;
          let symScaleX = 1;
          let symScaleY = 1;
          let symRot = 0;
          let flyerOpacity = 1;

          if (p < 0.19) {
            symScaleX = 1;
            symScaleY = 1;
          } else if (p < 0.34) {
            // Bị bóp nhẹ khi hàm răng đớp xuống rồi bật nảy lên
            const t = easeOutCubic((p - 0.19) / 0.15);
            symScaleX = lerp(1, 0.86, t);
            symScaleY = lerp(1, 0.72, t);
            symRot = lerp(0, -10 * rotSign, t);
          } else {
            // Thu nhỏ mượt mà từ 0.88 -> 0.32 suốt hành trình bay sang Thần Thú!
            const u = clamp01((p - 0.34) / 0.66);
            const t = easeInOutCubic(u);
            curX = quadBezier(pt.srcX, pt.ctrlX, pt.dstX, t);
            curY = quadBezier(pt.srcY, pt.ctrlY, pt.dstY, t);
            const sc = lerp(0.88, 0.32, easeOutCubic(u));
            symScaleX = sc;
            symScaleY = sc;
            symRot = u * 24 * rotSign;
            flyerOpacity = u < 0.90 ? 1 : clamp01(1 - (u - 0.90) / 0.10);

            // Đuôi sao chổi bay phía sau ký hiệu
            for (let k = 0; k < trails.length; k++) {
              const tr = trails[k];
              if (!tr) continue;
              const lagT = t - (k + 1) * 0.055;
              if (lagT <= 0.01 || u >= 0.96) {
                tr.style.opacity = '0';
              } else {
                const tx = quadBezier(pt.srcX, pt.ctrlX, pt.dstX, lagT);
                const ty = quadBezier(pt.srcY, pt.ctrlY, pt.dstY, lagT);
                const trScale = lerp(0.75, 0.3, k / Math.max(1, trails.length)) * (1 - u * 0.35);
                const trAlpha = (0.65 - k * 0.16) * (u > 0.85 ? (1 - u) / 0.15 : 1);
                tr.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) translate(-50%, -50%) scale(${trScale.toFixed(3)})`;
                tr.style.opacity = clamp01(trAlpha).toFixed(3);
              }
            }

            // Vòng sáng hấp thụ trên avatar Thần Thú khi ký hiệu bay tới nơi
            if (ringEl) {
              if (u >= 0.85) {
                const rt = clamp01((u - 0.85) / 0.15);
                ringEl.style.opacity = (1 - rt).toFixed(3);
                ringEl.style.transform = `translate3d(${pt.dstX}px, ${pt.dstY}px, 0) translate(-50%, -50%) scale(${lerp(0.45, 1.6, easeOutCubic(rt)).toFixed(3)})`;
              } else {
                ringEl.style.opacity = '0';
              }
            }
          }

          if (p < 0.34) {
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
            {/* 1) Đuôi sao chổi bay phía sau */}
            {[0, 1, 2].map((tIdx) => (
              <div
                key={`trail-${tIdx}`}
                ref={(el) => {
                  if (!trailRefs.current[idx]) trailRefs.current[idx] = [];
                  trailRefs.current[idx][tIdx] = el;
                }}
                className="fixed left-0 top-0 h-4 w-4 rounded-full will-change-transform opacity-0"
                style={{
                  background: `radial-gradient(circle, #FFFFFF 0%, ${item.accentHex}EE 48%, transparent 100%)`,
                  boxShadow: `0 0 12px ${item.accentHex}`,
                }}
              />
            ))}

            {/* 2) Ký hiệu thu nhỏ & bay thẳng sang Thần Thú */}
            <div
              ref={(el) => {
                flyerRefs.current[idx] = el;
              }}
              className="fixed left-0 top-0 flex h-24 w-24 items-center justify-center will-change-transform opacity-0"
            >
              <div
                ref={(el) => {
                  symbolRefs.current[idx] = el;
                }}
                className="relative flex items-center justify-center rounded-full p-2 will-change-transform"
                style={{
                  background: `radial-gradient(circle, ${item.accentHex}44 0%, ${item.accentHex}14 55%, transparent 78%)`,
                  boxShadow: `0 0 18px ${item.accentHex}88`,
                }}
              >
                <SymbolSvg
                  symbolId={item.symbolId}
                  className="h-14 w-14 sm:h-15 sm:w-15 drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]"
                />
              </div>
            </div>

            {/* 3) Hàm răng cắn trên ô */}
            <div
              ref={(el) => {
                cellAnchorRefs.current[idx] = el;
              }}
              className="fixed left-0 top-0 flex h-32 w-32 items-center justify-center will-change-transform"
            >
              <div
                ref={(el) => {
                  vignetteRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute inset-2 rounded-2xl border-2 opacity-0"
                style={{
                  borderColor: `${item.accentHex}CC`,
                  background:
                    'radial-gradient(circle, rgba(2,6,23,0.35) 15%, rgba(2,6,23,0.68) 78%, transparent 100%)',
                  boxShadow: `0 0 22px ${item.accentHex}55`,
                }}
              />

              <div
                ref={(el) => {
                  flashRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute inset-4 rounded-full border-[3.5px] will-change-transform opacity-0"
                style={{
                  borderColor: '#FFFFFF',
                  boxShadow: `0 0 24px ${item.accentHex}, inset 0 0 14px ${item.accentHex}`,
                }}
              />

              <div
                ref={(el) => {
                  slashRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform opacity-0"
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

              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  ref={(el) => {
                    topJawRefs.current[idx] = el;
                  }}
                  className="will-change-transform opacity-0"
                >
                  <UpperFangJawSvg accentHex={item.accentHex} />
                </div>
              </div>

              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  ref={(el) => {
                    bottomJawRefs.current[idx] = el;
                  }}
                  className="will-change-transform opacity-0"
                >
                  <LowerFangJawSvg accentHex={item.accentHex} />
                </div>
              </div>
            </div>

            {/* 4) Vòng sáng hấp thụ trên avatar Thần Thú */}
            <div
              ref={(el) => {
                arrivalRingRefs.current[idx] = el;
              }}
              className="fixed left-0 top-0 h-14 w-14 rounded-xl border-[3px] will-change-transform opacity-0"
              style={{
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
