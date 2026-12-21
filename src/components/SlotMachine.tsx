import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { SYMBOLS, SYMBOL_LIST } from '../data/symbols';
import { isLShapePattern, PATTERN_DISPLAY_LIST } from '../data/patterns';
import {
  BOSS_BY_DEADLINE,
  FINAL_CAMPAIGN_DEADLINE,
  TOTAL_BOSSES,
} from '../data/deadlines';
import { DEITIES } from '../data/deities';
import {
  SIX_SIX_SIX_HP_DAMAGE,
  calculateUnpaidDebtHpLoss,
  formatMoney,
  getHpStatusMeta,
  getTidalReleaseMultiplier,
} from '../engine/slotEngine';
import {
  ActiveBeastSkillFx,
  BeastState,
  BossDef,
  ComputedStats,
  DeadlineConfig,
  FrozenCell,
  MatchedPattern,
  PatternCoord,
  SpinFxStage,
  SpinResult,
  SymbolId,
  TraitId,
} from '../types/game';
import { SymbolSvg, CoinPhiIcon, PixelDiceIcon, PixelDieFaceSvg } from './SymbolIcons';
import { BossPixelAvatar } from './BossPixelAvatars';
import { DeityHandsOverlay } from './DeityHands';
import { HologramAnchor } from './HologramPopover';
import {
  SpinFxCanvas,
  FxBurstEvent,
  FxBurstIntensity,
  FxBurstLayer,
  FxFloatingText,
} from './SpinFxCanvas';
import {
  Zap,
  Lock,
  FastForward,
  Sparkles,
  Flame,
  Grid3X3,
  Eye,
  Crown,
  Heart,
  HeartCrack,
  Shield,
  Snowflake,
  Waves,
} from 'lucide-react';

export interface RedButtonCharmDetail {
  uid: string;
  name: string;
  effectText: string;
  energy: number;
  maxEnergy: number;
}

export interface HpDamageFxInfo {
  seq: number;
  amount: number;
  shieldAbsorbed?: number;
  source: '666' | 'debt' | 'blood_pact';
  label: string;
  remainingHp: number;
  isLethal: boolean;
}

interface SlotMachineProps {
  grid: SymbolId[][];
  lockedCells: PatternCoord[];
  isSpinning: boolean;
  settledCols: number;
  lastResult: SpinResult | null;
  spinFxStage?: SpinFxStage;
  activePreEffectIndex?: number;
  highlightedMatchIndex: number;
  shakeMachine: boolean;
  stats: ComputedStats;
  coins: number;
  hp: number;
  maxHp: number;
  shield: number;
  hpDamageFx: HpDamageFxInfo | null;
  roundEarnedCoins: number;
  deadlineConfig: DeadlineConfig;
  roundsUsed: number;
  spinsLeft: number;
  roundInProgress: boolean;
  fastMode: boolean;
  spinSpeed?: 'normal' | 'fast' | 'turbo';
  onToggleFastMode: () => void;
  onStartRound: (baseSpins: 3 | 5 | 7, emergency?: boolean) => void;
  onSpin: () => void;
  onPayDebt: () => void;
  onResolveUnpaidDeadline: () => void;
  earlyPayoffTickets: number;
  redButtonReadyCount: number;
  redButtonTotalCount: number;
  redButtonUsedThisRound: boolean;
  redButtonDetails?: RedButtonCharmDetail[];
  onPressRedButton: () => void;
  activeBoss: BossDef | null;
  currentRound: number;
  drySpinStreak: number;
  sixShieldActive?: boolean;
  tickets?: number;
  onBuyEmergencySixWard?: () => void;
  onOpenPatterns: () => void;
  recentToast: string | null;
  recentToastSeq?: number;
  emergencyCreditUses?: number;
  featuredDeity?: TraitId | null;
  unlockedDeities?: TraitId[];
  deitySurgeSeq?: number;
  deityEmergeKey?: string;
  onSelectFeaturedDeity?: (id: TraitId) => void;
  onOpenDeitiesCodex?: () => void;
  beastState?: BeastState;
  frozenCells?: FrozenCell[];
  eatenCells?: PatternCoord[];
  beastFeedingFlightActive?: boolean;
  beastSkillFx?: ActiveBeastSkillFx | null;
}

/** 60fps imperative DOM counter — prevents re-rendering the entire 3x5 slot grid on every RAF frame */
const AnimatedLedger: React.FC<{
  target: number;
  fastMode: boolean;
  is666Error: boolean;
  resetToZeroKey?: number;
  className: string;
}> = ({ target, fastMode, is666Error, resetToZeroKey = 0, className }) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const currentRef = useRef(target);
  const lastResetKeyRef = useRef(resetToZeroKey);

  useEffect(() => {
    if (is666Error) {
      currentRef.current = 0;
      if (spanRef.current) spanRef.current.textContent = '666';
      return;
    }

    // Reset baseline to 0 cleanly when entering a fresh spin's scoring phase so counter always rolls UP
    if (resetToZeroKey !== lastResetKeyRef.current) {
      lastResetKeyRef.current = resetToZeroKey;
      currentRef.current = 0;
    }

    const startVal = currentRef.current;
    const endVal = target;
    if (startVal === endVal) {
      if (spanRef.current) spanRef.current.textContent = formatMoney(endVal);
      return;
    }

    const duration = fastMode ? 160 : 340;
    const startTs = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (endVal - startVal) * eased);
      currentRef.current = val;
      if (spanRef.current) {
        spanRef.current.textContent = formatMoney(val);
      }
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = endVal;
        if (spanRef.current) {
          spanRef.current.textContent = formatMoney(endVal);
        }
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, fastMode, is666Error, resetToZeroKey]);

  return (
    <span ref={spanRef} className={className}>
      {is666Error ? '666' : formatMoney(currentRef.current)}
    </span>
  );
};

/**
 * 60fps Unified Debt Progress Bar — drives coin number, percentage, bar width (0.01% precision),
 * color shift at 100%, and leading-edge glint in ONE single RAF loop with zero stutter or layout fight.
 */
const AnimatedDebtBar: React.FC<{
  targetCoins: number;
  debt: number;
  deadline: number;
  fastMode: boolean;
  isPenalty: boolean;
  emergencyCreditUses: number;
  pulseSeq: number;
}> = ({
  targetCoins,
  debt,
  deadline,
  fastMode,
  isPenalty,
  emergencyCreditUses,
  pulseSeq,
}) => {
  const readoutWrapRef = useRef<HTMLSpanElement>(null);
  const coinsTextRef = useRef<HTMLSpanElement>(null);
  const pctTextRef = useRef<HTMLSpanElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const glintRef = useRef<HTMLSpanElement>(null);

  const safeDebt = Number.isFinite(debt) && debt > 0 ? debt : 0;
  const safeTargetCoins = Number.isFinite(targetCoins) ? Math.max(0, targetCoins) : 0;
  const computePct = (coinsVal: number): number => {
    if (safeDebt <= 0) return coinsVal > 0 ? 100 : 0;
    if (coinsVal >= safeDebt) return 100;
    return Math.min(99.99, Math.max(0, (coinsVal / safeDebt) * 100));
  };

  const initialPct = computePct(safeTargetCoins);
  const curCoinsRef = useRef(safeTargetCoins);
  const curPctRef = useRef(initialPct);
  const prevDeadlineRef = useRef(deadline);
  const lastPulseSeqRef = useRef(pulseSeq);

  const paint = (cVal: number, pctVal: number, penalty: boolean) => {
    const isComplete = safeDebt > 0 && cVal >= safeDebt;
    const clampedPct = isComplete
      ? 100
      : Math.min(99.99, Math.max(0, Number.isFinite(pctVal) ? pctVal : 0));
    const displayPct = isComplete ? 100 : Math.min(99, Math.round(clampedPct));

    if (coinsTextRef.current) {
      coinsTextRef.current.textContent = formatMoney(Math.round(Math.max(0, cVal)));
    }
    if (pctTextRef.current) {
      pctTextRef.current.textContent = `(${displayPct}%)`;
    }
    if (readoutWrapRef.current) {
      readoutWrapRef.current.style.color = penalty
        ? '#FB7185'
        : isComplete
          ? '#6EE7B7'
          : '#67E8F9';
    }
    if (barFillRef.current) {
      barFillRef.current.style.width = `${clampedPct.toFixed(2)}%`;
      barFillRef.current.style.minWidth = clampedPct > 0 ? '4px' : '0px';
      if (penalty) {
        barFillRef.current.style.background =
          'linear-gradient(90deg, #9F1239, #F43F5E, #FDA4AF)';
        barFillRef.current.style.boxShadow = '0 0 16px rgba(244,63,94,0.8)';
      } else if (isComplete) {
        barFillRef.current.style.background =
          'linear-gradient(90deg, #10B981, #34D399, #A7F3D0)';
        barFillRef.current.style.boxShadow = '0 0 16px rgba(52,211,153,0.75)';
      } else {
        barFillRef.current.style.background =
          'linear-gradient(90deg, #0891B2, #22D3EE, #FBBF24)';
        barFillRef.current.style.boxShadow = '0 0 12px rgba(34,211,238,0.5)';
      }
    }
    if (glintRef.current) {
      glintRef.current.style.opacity = clampedPct > 0.8 && !isComplete ? '1' : '0';
    }
  };

  useLayoutEffect(() => {
    const targetPct = computePct(safeTargetCoins);

    // Snap immediately before paint when entering a new deadline so bar never flashes across debt scales
    if (prevDeadlineRef.current !== deadline) {
      prevDeadlineRef.current = deadline;
      curCoinsRef.current = safeTargetCoins;
      curPctRef.current = targetPct;
      paint(safeTargetCoins, targetPct, isPenalty);
      return;
    }

    // Crisp non-remounting pulse on each scoring beat (Web Animations API)
    if (pulseSeq !== lastPulseSeqRef.current) {
      lastPulseSeqRef.current = pulseSeq;
      if (
        pulseSeq > 0 &&
        readoutWrapRef.current &&
        typeof readoutWrapRef.current.animate === 'function'
      ) {
        readoutWrapRef.current.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.09)' },
            { transform: 'scale(1)' },
          ],
          {
            duration: fastMode ? 150 : 240,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          },
        );
      }
    }

    const startCoins = curCoinsRef.current;
    const startPct = curPctRef.current;

    if (
      Math.abs(startCoins - safeTargetCoins) < 0.01 &&
      Math.abs(startPct - targetPct) < 0.005
    ) {
      curCoinsRef.current = safeTargetCoins;
      curPctRef.current = targetPct;
      paint(safeTargetCoins, targetPct, isPenalty);
      return;
    }

    // Exact same duration & cubic ease-out curve as AnimatedLedger for 1:1 lockstep glide
    const duration = fastMode ? 160 : 340;
    const startTs = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextCoins = startCoins + (safeTargetCoins - startCoins) * eased;
      const nextPct = startPct + (targetPct - startPct) * eased;
      curCoinsRef.current = nextCoins;
      curPctRef.current = nextPct;
      paint(nextCoins, nextPct, isPenalty);

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        curCoinsRef.current = safeTargetCoins;
        curPctRef.current = targetPct;
        paint(safeTargetCoins, targetPct, isPenalty);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [safeTargetCoins, safeDebt, deadline, fastMode, isPenalty, pulseSeq]);

  const renderComplete = safeDebt > 0 && curCoinsRef.current >= safeDebt;
  const renderClampedPct = renderComplete
    ? 100
    : Math.min(99.99, Math.max(0, Number.isFinite(curPctRef.current) ? curPctRef.current : 0));
  const renderDisplayPct = renderComplete ? 100 : Math.min(99, Math.round(renderClampedPct));

  return (
    <div className="flex-1">
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs sm:text-sm">
        <span className="text-slate-300 font-medium flex items-center gap-2">
          <span>Mục tiêu trả nợ:</span>
          <strong className="font-mono-num text-sm sm:text-base font-bold text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.3)]">
            {formatMoney(safeDebt)} Φ
          </strong>
          {emergencyCreditUses > 0 && (
            <span
              className="rounded bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-amber-300"
              title="Đã dùng Tín Dụng Khẩn Cấp (+18% Nợ mỗi lần vay)"
            >
              +{emergencyCreditUses * 18}% Vay nóng
            </span>
          )}
        </span>
        <span
          ref={readoutWrapRef}
          className="inline-block origin-right font-mono-num text-sm sm:text-base font-bold drop-shadow-[0_0_8px_rgba(34,211,238,0.3)] will-change-transform"
          style={{
            color: isPenalty
              ? '#FB7185'
              : renderComplete
                ? '#6EE7B7'
                : '#67E8F9',
          }}
        >
          <span ref={coinsTextRef}>{formatMoney(Math.round(Math.max(0, curCoinsRef.current)))}</span>
          {' / '}
          {formatMoney(safeDebt)} Φ{' '}
          <span ref={pctTextRef}>({renderDisplayPct}%)</span>
        </span>
      </div>
      <div className="h-3 sm:h-3.5 w-full overflow-hidden rounded-full bg-[#05080E] border border-cyan-500/35 p-0.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]">
        <div
          ref={barFillRef}
          className="relative h-full rounded-full will-change-[width]"
          style={{
            width: `${renderClampedPct.toFixed(2)}%`,
            minWidth: renderClampedPct > 0 ? '4px' : '0px',
            background: isPenalty
              ? 'linear-gradient(90deg, #9F1239, #F43F5E, #FDA4AF)'
              : renderComplete
                ? 'linear-gradient(90deg, #10B981, #34D399, #A7F3D0)'
                : 'linear-gradient(90deg, #0891B2, #22D3EE, #FBBF24)',
            boxShadow: isPenalty
              ? '0 0 16px rgba(244,63,94,0.8)'
              : renderComplete
                ? '0 0 16px rgba(52,211,153,0.75)'
                : '0 0 12px rgba(34,211,238,0.5)',
          }}
        >
          <span
            ref={glintRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-2 rounded-full bg-white/90 blur-[1px] transition-opacity duration-150"
            style={{
              opacity: renderClampedPct > 0.8 && !renderComplete ? 1 : 0,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Vital HP Gauge with delayed damage-drain trail, 30%/50% threshold ticks, debt forecast slice, and Shield bar
 */
const AnimatedHpBar: React.FC<{
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  hpDamageFx: HpDamageFxInfo | null;
  incomingPenalty?: {
    hpLoss: number;
    shieldAbsorbed: number;
    remainingHp: number;
    remainingShield: number;
  } | null;
  showDebtForecast?: boolean;
  bloodfuryActive?: boolean;
}> = ({
  hp,
  maxHp,
  shield,
  maxShield,
  hpDamageFx,
  incomingPenalty = null,
  showDebtForecast = false,
  bloodfuryActive = false,
}) => {
  const [trailPct, setTrailPct] = useState(() =>
    maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0
  );
  const currentPct = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;
  const shieldPct =
    shield > 0 && maxShield > 0
      ? Math.max(4, Math.min(100, (shield / maxShield) * 100))
      : 0;
  const status = getHpStatusMeta(hp, maxHp);
  const isFullShieldBlock = Boolean(
    hpDamageFx && hpDamageFx.amount === 0 && (hpDamageFx.shieldAbsorbed ?? 0) > 0
  );

  const hasHpForecast = Boolean(
    showDebtForecast && incomingPenalty && incomingPenalty.hpLoss > 0 && maxHp > 0
  );
  const projectedHpPct = hasHpForecast && incomingPenalty
    ? Math.max(0, Math.min(currentPct, (incomingPenalty.remainingHp / maxHp) * 100))
    : currentPct;
  const forecastHpLossPct = Math.max(0, currentPct - projectedHpPct);

  const hasShieldForecast = Boolean(
    showDebtForecast &&
      incomingPenalty &&
      incomingPenalty.shieldAbsorbed > 0 &&
      shield > 0 &&
      maxShield > 0
  );
  const projectedShieldPct = hasShieldForecast && incomingPenalty
    ? Math.max(0, Math.min(shieldPct, (incomingPenalty.remainingShield / maxShield) * 100))
    : shieldPct;
  const forecastShieldLossPct = Math.max(0, shieldPct - projectedShieldPct);

  useEffect(() => {
    if (currentPct >= trailPct) {
      setTrailPct(currentPct);
      return;
    }
    const timer = window.setTimeout(() => {
      setTrailPct(currentPct);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [currentPct, trailPct]);

  const fillStyle =
    status.tier === 'critical' || status.tier === 'dead'
      ? 'linear-gradient(90deg, #9F1239, #F43F5E, #FB7185)'
      : status.tier === 'caution'
        ? 'linear-gradient(90deg, #D97706, #F59E0B, #FDE047)'
        : 'linear-gradient(90deg, #E11D48, #FB7185, #FDA4AF)';

  const textCls =
    status.tier === 'critical' || status.tier === 'dead'
      ? 'text-rose-300'
      : status.tier === 'caution'
        ? 'text-amber-300'
        : 'text-rose-200';

  const statusTagCls =
    status.tier === 'critical' || status.tier === 'dead'
      ? 'border-rose-400/60 bg-rose-950/80 text-rose-200'
      : status.tier === 'caution'
        ? 'border-amber-400/50 bg-amber-950/70 text-amber-200'
        : 'border-emerald-400/40 bg-emerald-950/55 text-emerald-200';

  return (
    <div
      key={hpDamageFx ? `hp-hit-${hpDamageFx.seq}` : 'hp-idle'}
      className={`w-full ${hpDamageFx ? 'animate-hp-bar-hit' : ''}`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-1.5 text-xs sm:text-sm">
        <div className="flex items-center gap-1.5 min-w-0">
          {status.tier === 'critical' || status.tier === 'dead' ? (
            <HeartCrack className="h-4 w-4 shrink-0 text-rose-400 animate-pulse" />
          ) : (
            <Heart className="h-4 w-4 shrink-0 text-rose-400 fill-rose-500/45" />
          )}
          <span className="font-medium text-slate-300 truncate">Máu</span>
          <span
            className={`rounded border px-1.5 py-px font-mono-num text-[9px] font-bold tracking-wider shrink-0 ${statusTagCls}`}
          >
            {status.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 font-mono-num font-bold">
          {hpDamageFx && (
            <span
              className={`rounded px-1.5 py-px text-[10px] font-black text-white ${
                isFullShieldBlock
                  ? 'bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.85)]'
                  : 'bg-rose-600 shadow-[0_0_10px_rgba(244,63,94,0.85)]'
              }`}
            >
              {isFullShieldBlock
                ? `CHẶN ${hpDamageFx.shieldAbsorbed}`
                : `-${hpDamageFx.amount}`}
            </span>
          )}
          {!hpDamageFx && (hasHpForecast || hasShieldForecast) && incomingPenalty && (
            <span className="rounded border border-rose-400/65 bg-rose-950/90 px-1 py-px text-[9px] font-black text-rose-200 animate-debt-forecast-pulse">
              {incomingPenalty.hpLoss > 0
                ? incomingPenalty.remainingHp <= 0
                  ? `-${incomingPenalty.hpLoss} 💀`
                  : `-${incomingPenalty.hpLoss}`
                : `-${incomingPenalty.shieldAbsorbed} 🛡️`}
            </span>
          )}
          <span className={`text-sm sm:text-base tabular-nums ${textCls}`}>
            {hp}/{maxHp}
          </span>
          {shield > 0 && (
            <span className="inline-flex items-center gap-0.5 rounded border border-cyan-400/50 bg-cyan-950/80 px-1.5 py-px text-[10px] font-bold text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.28)]">
              <Shield className="h-2.5 w-2.5 text-cyan-300 fill-cyan-400/35" />
              <span>+{shield}</span>
            </span>
          )}
        </div>
      </div>

      <div
        className={`relative h-3 sm:h-3.5 w-full overflow-hidden rounded-full bg-[#05080E] border p-0.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)] ${
          hpDamageFx
            ? isFullShieldBlock
              ? 'border-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.75)]'
              : 'border-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.75)]'
            : hasHpForecast
              ? 'border-rose-400/80 shadow-[0_0_12px_rgba(244,63,94,0.45)]'
              : shield > 0
                ? 'border-cyan-400/55 shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                : status.tier === 'critical'
                  ? 'border-rose-500/70'
                  : 'border-rose-500/35'
        }`}
      >
        {/* Delayed white-amber damage drain trail */}
        <div
          aria-hidden="true"
          className="h-full rounded-full bg-amber-200/85 transition-[width] duration-500 ease-out"
          style={{ width: `${trailPct.toFixed(2)}%` }}
        />
        {/* Live HP fill */}
        <div
          className="absolute inset-y-0.5 left-0.5 rounded-full transition-[width] duration-200 ease-out"
          style={{
            width: `calc(${currentPct.toFixed(2)}% - 4px)`,
            minWidth: currentPct > 0 ? '4px' : '0px',
            background: fillStyle,
            boxShadow:
              status.tier === 'critical'
                ? '0 0 14px rgba(244,63,94,0.85)'
                : '0 0 10px rgba(244,63,94,0.45)',
          }}
        />
        {/* Slay the Spire / Darkest Dungeon-style Debt Damage Forecast slice on HP bar */}
        {hasHpForecast && forecastHpLossPct > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0.5 z-10 rounded-r-full border-l border-amber-200/90 animate-debt-forecast-pulse"
            style={{
              left: `calc(${projectedHpPct.toFixed(2)}% + 1px)`,
              width: `calc(${forecastHpLossPct.toFixed(2)}% - 3px)`,
              minWidth: '4px',
              background:
                'repeating-linear-gradient(-45deg, rgba(254,240,138,0.92) 0px, rgba(254,240,138,0.92) 3px, rgba(225,29,72,0.95) 3px, rgba(225,29,72,0.95) 6px)',
              boxShadow: '0 0 10px rgba(251,191,36,0.75)',
            }}
          />
        )}
        {/* Cyan Aegis Shield Top Overlay Band */}
        {shieldPct > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0.5 z-10 h-[4px] rounded-full transition-[width] duration-250 ease-out"
            style={{
              width: `calc(${shieldPct.toFixed(2)}% - 4px)`,
              background: 'linear-gradient(90deg, #06B6D4, #38BDF8, #CFFAFE)',
              boxShadow: '0 0 10px rgba(34,211,238,0.9)',
            }}
          />
        )}
        {/* Shield shatter forecast slice when debt will break shield */}
        {hasShieldForecast && forecastShieldLossPct > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 z-20 h-[4px] rounded-r-full animate-debt-forecast-pulse"
            style={{
              left: `calc(${projectedShieldPct.toFixed(2)}% + 1px)`,
              width: `calc(${Math.max(2, forecastShieldLossPct).toFixed(2)}% - 3px)`,
              minWidth: '4px',
              background: 'linear-gradient(90deg, #FDE047, #FB7185)',
              boxShadow: '0 0 8px rgba(253,224,71,0.95)',
            }}
          />
        )}
        {/* Crisp 30% (Nguy Kịch) & 40% (Cuồng Huyết) Threshold Ticks */}
        <span
          aria-hidden="true"
          title="Ngưỡng Nguy Kịch (30% HP)"
          className="pointer-events-none absolute inset-y-0 left-[30%] z-20 w-[1.5px] -translate-x-1/2 bg-rose-200/80 shadow-[0_0_4px_rgba(0,0,0,0.95)]"
        />
        <span
          aria-hidden="true"
          title="Ngưỡng Cuồng Huyết (40% HP)"
          className={`pointer-events-none absolute inset-y-0 left-[40%] z-20 w-[1.5px] -translate-x-1/2 shadow-[0_0_4px_rgba(0,0,0,0.95)] ${
            bloodfuryActive ? 'bg-amber-300/95' : 'bg-white/55'
          }`}
        />
      </div>
    </div>
  );
};

function coordKey(row: number, col: number): string {
  return `${row},${col}`;
}

/** Pixel 3x5 pattern matrix matching the retro-CRT PATTERNS reference */
const MiniPatternMatrix: React.FC<{
  cells: PatternCoord[];
  tone?: 'amber' | 'cyan' | 'jackpot' | 'crimson';
  size?: 'sm' | 'md';
}> = ({ cells, tone = 'amber', size = 'sm' }) => {
  const active = new Set(cells.map((c) => coordKey(c.row, c.col)));
  const cellCls = size === 'md' ? 'h-[7px] w-[7px]' : 'h-[5px] w-[5px]';
  const litCls =
    tone === 'jackpot'
      ? 'bg-[#FDE047] shadow-[0_0_5px_rgba(253,224,71,0.9)]'
      : tone === 'crimson'
        ? 'bg-[#FB7185] shadow-[0_0_5px_rgba(251,113,133,0.9)]'
        : tone === 'cyan'
          ? 'bg-[#22D3EE] shadow-[0_0_5px_rgba(34,211,238,0.9)]'
          : 'bg-[#FB923C] shadow-[0_0_4px_rgba(251,146,60,0.85)]';

  return (
    <div
      className={`grid grid-cols-5 ${
        size === 'md' ? 'gap-[2.5px] p-1.5 border-cyan-400/35' : 'gap-[2px] p-1 border-cyan-500/20'
      } rounded bg-[#070B11] border shrink-0`}
    >
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4].map((c) => {
          const on = active.has(coordKey(r, c));
          return (
            <span
              key={`${r}-${c}`}
              className={`block ${cellCls} rounded-[1px] ${on ? litCls : 'bg-[#1D2939]'}`}
            />
          );
        }),
      )}
    </div>
  );
};

interface DoomsdayDiceStageProps {
  rolls: number[];
  targetSymbol?: SymbolId;
  convertedCount: number;
  stage: 'pre_glow' | 'morphed';
  isAzathoth?: boolean;
}

const DoomsdayDiceStageOverlay: React.FC<DoomsdayDiceStageProps> = React.memo(({
  rolls,
  targetSymbol,
  convertedCount,
  stage,
  isAzathoth = false,
}) => {
  const isRolling = stage === 'pre_glow';
  const [tumbleFaces, setTumbleFaces] = useState<number[]>(() =>
    rolls.map((_, idx) => ((idx * 2 + 1) % 6) + 1),
  );

  useEffect(() => {
    if (!isRolling) return;
    const id = window.setInterval(() => {
      setTumbleFaces(
        rolls.map(() => Math.floor(Math.random() * 6) + 1),
      );
    }, 68);
    return () => window.clearInterval(id);
  }, [isRolling, rolls]);

  const shownFaces = isRolling ? tumbleFaces : rolls;
  const totalRolls = rolls.reduce((sum, n) => sum + n, 0);
  const hasBigRoll = !isRolling && totalRolls >= rolls.length * 4;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-2"
    >
      <div
        className={`animate-dice-tray-pop flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-3 sm:px-5 sm:py-3.5 ${
          isRolling
            ? 'border-indigo-300/85 bg-[#0A0821]/95 shadow-[0_14px_40px_rgba(0,0,0,0.88),0_0_32px_rgba(99,102,241,0.55)]'
            : hasBigRoll
              ? 'border-amber-300/90 bg-[#140B24]/95 shadow-[0_16px_44px_rgba(0,0,0,0.9),0_0_40px_rgba(251,191,36,0.55)]'
              : 'border-indigo-300/90 bg-[#09091F]/95 shadow-[0_16px_44px_rgba(0,0,0,0.9),0_0_38px_rgba(129,140,248,0.65)]'
        }`}
      >
        <div className="flex items-center gap-2 text-center">
          <span
            className={`font-pixel text-[10px] sm:text-[11px] uppercase tracking-wider ${
              isRolling
                ? 'text-indigo-200'
                : hasBigRoll
                  ? 'text-amber-300'
                  : 'text-cyan-200'
            }`}
          >
            {isRolling
              ? isAzathoth
                ? 'AZATHOTH · ĐANG TUNG XÚC XẮC...'
                : 'ĐANG TUNG XÚC XẮC TẬN THẾ...'
              : isAzathoth
                ? 'AZATHOTH · XÚC XẮC HƯ KHÔNG!'
                : 'XÚC XẮC TẬN THẾ!'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {shownFaces.map((faceVal, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <span className="font-mono-num text-base sm:text-lg font-extrabold text-indigo-300/75">
                  +
                </span>
              )}
              <div className="relative flex flex-col items-center">
                <div
                  key={isRolling ? `roll-${idx}` : `land-${idx}-${faceVal}`}
                  className={
                    isRolling
                      ? 'animate-doomsday-die-tumble'
                      : 'animate-doomsday-die-land'
                  }
                  style={
                    isRolling
                      ? { animationDelay: `${(idx % 4) * 55}ms` }
                      : { animationDelay: `${idx * 45}ms` }
                  }
                >
                  <PixelDieFaceSvg
                    face={faceVal}
                    isRolling={isRolling}
                    isMaxSix={!isRolling && faceVal === 6}
                    className="h-11 w-11 sm:h-14 sm:w-14"
                  />
                </div>
                {!isRolling && (
                  <span
                    className={`-mt-2 rounded-md border px-1.5 py-px font-mono-num text-[11px] font-black leading-none shadow-md ${
                      faceVal === 6
                        ? 'border-amber-200 bg-amber-500 text-[#1F0B00]'
                        : 'border-indigo-300/80 bg-[#1B1848] text-white'
                    }`}
                  >
                    {faceVal}
                  </span>
                )}
              </div>
            </React.Fragment>
          ))}

          {!isRolling && targetSymbol && (
            <>
              <span className="font-mono-num text-lg sm:text-xl font-black text-amber-300 ml-0.5">
                = {totalRolls}
              </span>
              <span className="font-pixel text-sm sm:text-base text-cyan-300">
                →
              </span>
              <div className="flex items-center gap-2 rounded-xl border border-cyan-300/60 bg-[#0D1A2B] px-2.5 py-1.5 shadow-[0_0_16px_rgba(34,211,238,0.28)]">
                <SymbolSvg
                  symbolId={targetSymbol}
                  className="h-9 w-9 sm:h-11 sm:w-11 shrink-0"
                />
                <div className="leading-tight">
                  <div className="font-display text-xs sm:text-sm font-extrabold text-white whitespace-nowrap">
                    {SYMBOLS[targetSymbol].shortName}
                  </div>
                  <div className="font-mono-num text-[10px] sm:text-[11px] font-bold text-indigo-200">
                    Đổi {convertedCount} ô
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
});
DoomsdayDiceStageOverlay.displayName = 'DoomsdayDiceStageOverlay';

interface SlotReelCellsProps {
  grid: SymbolId[][];
  isSpinning: boolean;
  settledCols: number;
  spinFxStage: SpinFxStage;
  activePreEffectIndex: number;
  deitySurgeSeq: number;
  isTransforming: boolean;
  isBeastSkill: boolean;
  is666Strike: boolean;
  isDoomsdayActiveNow: boolean;
  isDoomsdayBadgeRevealed: boolean;
  beastSkillFx: ActiveBeastSkillFx | null;
  lockedSet: Set<string>;
  highlightedCells: Set<string>;
  scoringStepSeq: number;
  isScoringPhase: boolean;
  isJackpotMatchNow: boolean;
  doomsdayConvertedSet: Set<string>;
  beastSkillTargetSet: Set<string>;
  blazingSevenSet: Set<string>;
  frozenCellSet: Set<string>;
  beastEatenSet: Set<string>;
  deityCellFxMap: Map<string, { accentHex: string; deityName: string; animationStyle: string }>;
  persistentDeityBadgeMap: Map<string, string>;
  deadline: number;
  canChooseBlessedSymbol: boolean;
  blessedSymbol: SymbolId;
  symbolValues: ComputedStats['symbolValues'];
}

const SlotReelCells: React.FC<SlotReelCellsProps> = React.memo(({
  grid,
  isSpinning,
  settledCols,
  spinFxStage,
  activePreEffectIndex,
  deitySurgeSeq,
  isTransforming,
  isBeastSkill,
  is666Strike,
  isDoomsdayActiveNow,
  isDoomsdayBadgeRevealed,
  beastSkillFx,
  lockedSet,
  highlightedCells,
  scoringStepSeq,
  isScoringPhase,
  isJackpotMatchNow,
  doomsdayConvertedSet,
  beastSkillTargetSet,
  blazingSevenSet,
  frozenCellSet,
  beastEatenSet,
  deityCellFxMap,
  persistentDeityBadgeMap,
  deadline,
  canChooseBlessedSymbol,
  blessedSymbol,
  symbolValues,
}) => {
  // Localized fast symbol-blur ticker: ONLY these 15 cells re-render while reels spin (zero parent re-renders!)
  const [shuffleTick, setShuffleTick] = useState(0);
  const shouldTickShuffle = isSpinning && settledCols < 5;

  useEffect(() => {
    if (!shouldTickShuffle) return;
    const id = window.setInterval(() => {
      setShuffleTick((t) => (t + 1) % 1024);
    }, 64);
    return () => window.clearInterval(id);
  }, [shouldTickShuffle]);

  return (
    <>
      {grid.map((rowArr, r) =>
        rowArr.map((gridSymId, col) => {
          const key = coordKey(r, col);
          const isLocked = lockedSet.has(key);
          const isFrozenCell = frozenCellSet.has(key) && !isLocked;
          const isColSpinning = isSpinning && col >= settledCols;
          const isJustSettled = isSpinning && col === settledCols - 1;
          const symId =
            isColSpinning && !isFrozenCell
              ? SYMBOL_LIST[(shuffleTick * (col + 2) + r * 3 + col * 5) % SYMBOL_LIST.length].id
              : gridSymId;
          const isHighlighted = highlightedCells.has(key);
          const isDoomsdayConverted =
            doomsdayConvertedSet.has(key) && !isLocked && !isColSpinning;
          const deityCellFx =
            !isLocked && !isColSpinning ? deityCellFxMap.get(key) : undefined;
          const deityBadgeAccent =
            !isLocked && !isColSpinning
              ? (deityCellFx?.accentHex ?? persistentDeityBadgeMap.get(key))
              : undefined;
          const isTransformCellActive =
            isTransforming && Boolean(deityCellFx || (isDoomsdayActiveNow && isDoomsdayConverted));
          const isCenterSixZone = r === 1 && col >= 1 && col <= 3;
          const isSix = symId === 'six';
          const isBlazingSeven =
            blazingSevenSet.has(key) && !isLocked && !isColSpinning && symId === 'seven';
          const isBeastEaten =
            beastEatenSet.has(key) && !isLocked && !isColSpinning;
          const isBeastSkillCell =
            isBeastSkill &&
            Boolean(beastSkillFx) &&
            beastSkillTargetSet.has(key) &&
            !isLocked &&
            !isColSpinning;
          const isFireScorchCharge =
            isBeastSkillCell &&
            beastSkillFx?.kind === 'fire_scorch' &&
            beastSkillFx.phase === 'charge';
          const isBeastMorphResolving =
            spinFxStage === 'beast_skill_resolve' &&
            isBeastSkillCell &&
            (beastSkillFx?.kind === 'fire_scorch' || beastSkillFx?.kind === 'water_morph');
          const isMorphingCellNow =
            isBeastMorphResolving ||
            (spinFxStage === 'morphed' &&
              Boolean(
                deityCellFx || (isDoomsdayActiveNow && isDoomsdayConverted),
              ));
          const activeTransformAccent =
            deityCellFx?.accentHex ??
            (isDoomsdayActiveNow && isDoomsdayConverted ? '#818CF8' : undefined);

          const winPopClass =
            scoringStepSeq % 2 === 0 ? 'animate-win-pop-a' : 'animate-win-pop-b';
          const winSymbolHopClass =
            scoringStepSeq % 2 === 0 ? 'animate-win-symbol-hop-a' : 'animate-win-symbol-hop-b';
          const shouldPlayWinPop =
            isHighlighted && !isColSpinning && (isScoringPhase || scoringStepSeq > 0);
          const highlightBorderClass = isBlazingSeven
            ? 'ring-2 ring-amber-300 shadow-[0_0_26px_rgba(251,113,133,0.92)]'
            : isJackpotMatchNow
              ? 'border-amber-300 bg-[#2B1F06] ring-2 ring-amber-300/95 shadow-[0_0_28px_rgba(251,191,36,0.85),inset_0_0_16px_rgba(251,191,36,0.34)]'
              : 'border-[#22D3EE] bg-[#0B2233] ring-2 ring-cyan-300/90 shadow-[0_0_24px_rgba(34,211,238,0.75),inset_0_0_14px_rgba(34,211,238,0.3)]';

          return (
            <div
              key={`${r}-${col}`}
              data-grid-cell={`${r}-${col}`}
              className={`relative flex min-h-0 min-w-0 h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl border-2 transition-[border-color,background-color] duration-150 ${
                isLocked
                  ? 'border-rose-800/80 bg-[#1B0E13]'
                  : isFireScorchCharge
                    ? 'beast-skill-fire-charge border-orange-400 bg-gradient-to-t from-[#4D1008] via-[#2F0B0B] to-[#1A0708] ring-2 ring-amber-300/90 shadow-[0_0_28px_rgba(249,115,22,0.9),inset_0_0_24px_rgba(239,68,68,0.65)] z-20'
                    : isBeastSkillCell
                      ? 'ring-2 ring-white/75 z-20'
                      : isSix && !isBeastEaten && !isColSpinning
                        ? is666Strike
                          ? spinFxStage === 'six_reverse'
                            ? 'border-emerald-300 bg-[#062B22] ring-2 ring-emerald-300 shadow-[0_0_28px_rgba(52,211,153,0.9)] animate-six-coin-pulse z-10'
                            : spinFxStage === 'six_coin'
                              ? 'border-amber-300 bg-[#261B06] ring-2 ring-amber-300 shadow-[0_0_26px_rgba(251,191,36,0.85)] animate-six-coin-pulse z-10'
                              : spinFxStage === 'six_appear'
                                ? 'border-rose-400 bg-[#320814] ring-2 ring-rose-400 shadow-[0_0_28px_rgba(244,63,94,0.92)] animate-six-stamp z-10'
                                : 'border-rose-400 bg-[#2E0914] ring-2 ring-rose-500 shadow-[0_0_26px_rgba(244,63,94,0.85)] z-10'
                          : `border-rose-500/75 bg-[#220B13] shadow-[inset_0_0_16px_rgba(244,63,94,0.35)] ${
                              isTransformCellActive ? 'ring-2 z-10' : ''
                            }`
                        : isBlazingSeven
                          ? `beast-cell-blazing border-rose-400 bg-gradient-to-b from-[#3A0C16] via-[#260910] to-[#1A080C] ${
                              isHighlighted
                                ? `${highlightBorderClass} ${shouldPlayWinPop ? winPopClass : ''} z-10`
                                : 'ring-1 ring-orange-400/70 z-[5]'
                            }`
                          : isHighlighted
                            ? `${highlightBorderClass} ${shouldPlayWinPop ? winPopClass : ''} z-10`
                            : isTransformCellActive
                              ? 'bg-[#21193A] ring-2 ring-white/55 z-10'
                              : isFrozenCell
                                ? 'beast-cell-frozen border-cyan-300/80 bg-[#0A2233]'
                                : isBeastEaten
                                  ? 'border-lime-400/65 bg-[#102016] shadow-[inset_0_0_14px_rgba(163,230,53,0.22)]'
                                  : isCenterSixZone && deadline >= 10
                                    ? 'border-rose-500/25 bg-[#101824] shadow-[inset_0_3px_10px_rgba(0,0,0,0.65)]'
                                    : 'border-slate-700/70 bg-[#0D1522] shadow-[inset_0_3px_10px_rgba(0,0,0,0.65)]'
              }`}
              style={
                isSix && is666Strike && spinFxStage === 'six_appear' && isCenterSixZone
                  ? { animationDelay: `${Math.max(0, col - 1) * 110}ms` }
                  : isBeastSkillCell && beastSkillFx && !isFireScorchCharge
                    ? {
                        borderColor: beastSkillFx.accentHex,
                        boxShadow: `0 0 30px ${beastSkillFx.accentHex}CC, inset 0 0 22px ${beastSkillFx.accentHex}70`,
                      }
                    : isTransformCellActive && activeTransformAccent && !isHighlighted
                      ? {
                          borderColor: activeTransformAccent,
                          boxShadow: `0 0 36px ${activeTransformAccent}C4, inset 0 0 26px ${activeTransformAccent}77`,
                        }
                      : undefined
              }
              title={
                isBeastEaten
                  ? 'Ô đã bị Thần Thú ăn để tích lũy XP.'
                  : symId === 'six'
                    ? 'Số 6 Nguyền Rủa — 3 Số 6 ở 3 ô giữa tạo thành 6-6-6.'
                    : `${SYMBOLS[symId].name} · Giá trị: ${symbolValues[symId]} Φ${
                        deityCellFx ? ` (Thần ${deityCellFx.deityName} tác động)` : ''
                      }${isDoomsdayConverted ? ' (Đã chuyển hóa bởi Xúc Xắc Tận Thế)' : ''}`
              }
            >
              {/* Pre-Scoring Deity & Doomsday Cell Transformation Overlays (before scoring!) */}
              {isTransformCellActive && activeTransformAccent && (
                <>
                  <span
                    key={`pre-glow-${deitySurgeSeq}-${activePreEffectIndex}-${spinFxStage}-${key}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-md animate-deity-cell-glow"
                    style={{
                      background: `radial-gradient(circle, rgba(255,255,255,0.42) 0%, ${activeTransformAccent}88 38%, ${activeTransformAccent}2A 76%, transparent 100%)`,
                    }}
                  />

                  {spinFxStage === 'morphed' && (
                    <span
                      key={`deity-burst-${deitySurgeSeq}-${activePreEffectIndex}-${key}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1 rounded-md border-2 animate-deity-cell-burst"
                      style={{
                        borderColor: '#FFFFFF',
                        boxShadow: `0 0 18px ${activeTransformAccent}`,
                      }}
                    />
                  )}

                  {spinFxStage === 'morphed' &&
                    deityCellFx?.animationStyle === 'seraphiel_beam' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="h-9 w-9 animate-deity-heart-pop"
                        >
                          <path
                            d="M16 28C16 28 4 20.5 4 11.5C4 7.4 7.2 4.5 11 4.5C13.3 4.5 15.1 5.7 16 7.4C16.9 5.7 18.7 4.5 21 4.5C24.8 4.5 28 7.4 28 11.5C28 20.5 16 28 16 28Z"
                            fill="#F472B6"
                            stroke="#FEF08A"
                            strokeWidth="2"
                          />
                          <circle cx="11.5" cy="10.5" r="2" fill="#FFF1F2" />
                        </svg>
                        <svg
                          viewBox="0 0 24 24"
                          className="absolute h-4 w-4 animate-deity-heart-l"
                        >
                          <path
                            d="M12 21s-8-5.3-8-11.2C4 6.9 6.2 4.8 8.9 4.8c1.6 0 2.6.8 3.1 1.9.5-1.1 1.5-1.9 3.1-1.9 2.7 0 4.9 2.1 4.9 5C20 15.7 12 21 12 21z"
                            fill="#FEF08A"
                            stroke="#DB2777"
                            strokeWidth="1.5"
                          />
                        </svg>
                        <svg
                          viewBox="0 0 24 24"
                          className="absolute h-4 w-4 animate-deity-heart-r"
                        >
                          <path
                            d="M12 21s-8-5.3-8-11.2C4 6.9 6.2 4.8 8.9 4.8c1.6 0 2.6.8 3.1 1.9.5-1.1 1.5-1.9 3.1-1.9 2.7 0 4.9 2.1 4.9 5C20 15.7 12 21 12 21z"
                            fill="#FDA4AF"
                            stroke="#9D174D"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>
                    )}

                  {spinFxStage === 'morphed' &&
                    deityCellFx?.animationStyle === 'vine_sprout' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="h-8 w-8 animate-deity-petal-pop"
                        >
                          <circle cx="12" cy="12" r="5" fill="#4ADE80" stroke="#052E16" strokeWidth="1.6" />
                          <circle cx="20" cy="12" r="5" fill="#4ADE80" stroke="#052E16" strokeWidth="1.6" />
                          <circle cx="12" cy="20" r="5" fill="#22C55E" stroke="#052E16" strokeWidth="1.6" />
                          <circle cx="20" cy="20" r="5" fill="#22C55E" stroke="#052E16" strokeWidth="1.6" />
                          <circle cx="16" cy="16" r="3" fill="#F472B6" />
                        </svg>
                      </div>
                    )}

                  {spinFxStage === 'morphed' &&
                    deityCellFx?.animationStyle === 'michaelis_purge' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="h-10 w-10 animate-deity-cross-flash"
                        >
                          <path
                            d="M14 2h4v12h12v4H18v12h-4V18H2v-4h12z"
                            fill="#FEF08A"
                            stroke="#38BDF8"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>
                    )}

                  {spinFxStage === 'morphed' &&
                    deityCellFx?.animationStyle === 'imperator_crown' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 32 24"
                          className="h-8 w-9 animate-deity-crown-drop"
                        >
                          <path
                            d="M3 20L2 6l7 6 7-9 7 9 7-6-1 14z"
                            fill="#FBBF24"
                            stroke="#78350F"
                            strokeWidth="1.8"
                          />
                          <circle cx="16" cy="14" r="2.2" fill="#22D3EE" />
                        </svg>
                      </div>
                    )}
                </>
              )}

              {isSix && is666Strike && isCenterSixZone && spinFxStage === 'six_reverse' && (
                <span
                  key={`six-purify-${key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-xl border-2 border-emerald-200 animate-six-purify"
                  style={{
                    background: 'radial-gradient(circle, rgba(167,243,208,0.65) 0%, rgba(16,185,129,0.28) 65%, transparent 100%)',
                  }}
                />
              )}

              {deityBadgeAccent && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0.5 left-1 rounded px-1 py-px font-pixel text-[7px] leading-none text-[#06090F] shadow-sm z-10"
                  style={{ backgroundColor: deityBadgeAccent }}
                >
                  ✦
                </span>
              )}

              {isHighlighted && !isColSpinning && (
                <>
                  {shouldPlayWinPop && (
                    <span
                      key={`win-ring-${scoringStepSeq}-${key}`}
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0.5 rounded-lg border-2 animate-win-flash-ring z-10 ${
                        isBlazingSeven
                          ? 'border-amber-200 bg-rose-400/25'
                          : isJackpotMatchNow
                            ? 'border-yellow-200 bg-amber-300/28'
                            : 'border-cyan-100 bg-cyan-300/24'
                      }`}
                    />
                  )}
                  <span
                    className={`pointer-events-none absolute top-0.5 left-0.5 h-2.5 w-2.5 border-t-2 border-l-2 z-10 ${
                      isBlazingSeven
                        ? 'border-amber-200'
                        : isJackpotMatchNow
                          ? 'border-yellow-200'
                          : 'border-cyan-200'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute top-0.5 right-0.5 h-2.5 w-2.5 border-t-2 border-r-2 z-10 ${
                      isBlazingSeven
                        ? 'border-amber-200'
                        : isJackpotMatchNow
                          ? 'border-yellow-200'
                          : 'border-cyan-200'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute bottom-0.5 left-0.5 h-2.5 w-2.5 border-b-2 border-l-2 z-10 ${
                      isBlazingSeven
                        ? 'border-amber-200'
                        : isJackpotMatchNow
                          ? 'border-yellow-200'
                          : 'border-cyan-200'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute bottom-0.5 right-0.5 h-2.5 w-2.5 border-b-2 border-r-2 z-10 ${
                      isBlazingSeven
                        ? 'border-amber-200'
                        : isJackpotMatchNow
                          ? 'border-yellow-200'
                          : 'border-cyan-200'
                    }`}
                  />
                </>
              )}

              <div
                className={`flex h-full w-full min-h-0 items-center justify-center ${
                  isBeastEaten && !isBlazingSeven
                    ? 'opacity-0'
                    : isColSpinning
                      ? 'animate-reel-spin opacity-85'
                      : `${
                          isJustSettled
                            ? 'animate-reel-drop'
                            : isMorphingCellNow
                              ? 'animate-cell-morph'
                              : shouldPlayWinPop && isScoringPhase
                                ? winSymbolHopClass
                                : 'transition-opacity duration-200'
                        }`
                }`}
              >
                <SymbolSvg
                  symbolId={symId}
                  className={`h-[74%] w-auto aspect-square max-h-[76px] max-w-[76px] ${
                    isColSpinning ? '' : 'drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]'
                  } ${isLocked ? 'opacity-25 grayscale' : ''}`}
                />
              </div>

              {/* Divine Beast Active Skill Per-Cell Animations */}
              {isBeastSkillCell && beastSkillFx && (
                <div
                  key={`beast-skill-cell-${beastSkillFx.seq}-${beastSkillFx.phase}-${key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-xl"
                >
                  {/* ── VIÊM NGỤC LONG: Detailed Pixel-Art Infernal Flame Pillar & Blast Frame ── */}
                  {beastSkillFx.kind === 'fire_scorch' &&
                    beastSkillFx.phase === 'charge' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(69,10,10,0.38) 0%, rgba(185,28,28,0.52) 55%, rgba(249,115,22,0.72) 100%)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          preserveAspectRatio="none"
                          shapeRendering="crispEdges"
                          className="beast-skill-fire-flame absolute inset-0 h-full w-full"
                        >
                          {/* Magma floor base */}
                          <rect x="0" y="21" width="24" height="3" fill="#450A0A" />
                          <rect x="1" y="20" width="22" height="3" fill="#991B1B" />
                          <rect x="3" y="21" width="18" height="2" fill="#DC2626" />
                          {/* Outer crimson pixel flame silhouette */}
                          <g className="beast-skill-fire-flicker" style={{ transformOrigin: '12px 12px' }}>
                            <path
                              d="M2 22v-5h1v-3h1v-2h2v-2h1v3h1V8h1V6h1V4h2v2h1v3h1V6h1v3h1v3h1v-2h2v3h1v3h1v6z"
                              fill="#B91C1C"
                            />
                            <path
                              d="M4 22v-4h1v-3h2v-2h1v2h1v-5h1V7h1V5h1v2h1v4h1V8h1v3h1v2h1v2h1v3h1v4z"
                              fill="#EF4444"
                            />
                            {/* Mid magma orange tongue */}
                            <path
                              d="M6 22v-3h1v-3h1v-2h2v-3h1V9h1v2h1v2h1v-1h1v3h1v2h1v5z"
                              fill="#F97316"
                            />
                            {/* Inner solar gold fire */}
                            <path
                              d="M8 22v-2h1v-3h1v-2h1v-2h2v2h1v2h1v3h1v2z"
                              fill="#FACC15"
                            />
                            {/* White-hot core */}
                            <path
                              d="M10 22v-2h1v-3h2v3h1v2z"
                              fill="#FEF9C3"
                            />
                            <rect x="11" y="18" width="2" height="2" fill="#FFFFFF" />
                          </g>
                          {/* Corner magma sparks */}
                          <rect x="1" y="1" width="2" height="2" fill="#DC2626" />
                          <rect x="21" y="1" width="2" height="2" fill="#DC2626" />
                          <rect x="3" y="3" width="1" height="1" fill="#FDE047" />
                          <rect x="20" y="2" width="1" height="1" fill="#FB923C" />
                        </svg>
                        {/* Rising pixel ember blocks */}
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-pixel-ember absolute inset-0 h-full w-full"
                        >
                          <rect x="4" y="13" width="2" height="2" fill="#F97316" />
                          <rect x="4" y="13" width="1" height="1" fill="#FEF08A" />
                          <rect x="18" y="11" width="2" height="2" fill="#EF4444" />
                          <rect x="19" y="11" width="1" height="1" fill="#FDE047" />
                          <rect x="11" y="8" width="2" height="2" fill="#FFFFFF" />
                          <rect x="7" y="6" width="1" height="1" fill="#FDE047" />
                          <rect x="15" y="5" width="1" height="1" fill="#FDBA74" />
                        </svg>
                      </>
                    )}
                  {beastSkillFx.kind === 'fire_scorch' &&
                    beastSkillFx.phase === 'resolve' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background:
                              'rgba(249,115,22,0.28)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-fire-erupt absolute inset-0 h-full w-full"
                        >
                          {/* Stepped pixel explosion square frame */}
                          <path
                            d="M4 2h16v2h2v16h-2v2H4v-2H2V4h2V2zm1 3v14h14V5H5z"
                            fill="#F97316"
                          />
                          <path
                            d="M6 4h12v2h2v12h-2v2H6v-2H4V6h2V4zm1 2v12h10V6H7z"
                            fill="#FEF08A"
                          />
                          {/* Diagonal pixel scorch crossflash */}
                          <path
                            d="M11 1h2v5h-2zM11 18h2v5h-2zM1 11h5v2H1zM18 11h5v2h-5z"
                            fill="#FFFFFF"
                          />
                          <rect x="3" y="3" width="2" height="2" fill="#EF4444" />
                          <rect x="19" y="3" width="2" height="2" fill="#EF4444" />
                          <rect x="3" y="19" width="2" height="2" fill="#EF4444" />
                          <rect x="19" y="19" width="2" height="2" fill="#EF4444" />
                          <rect x="10" y="10" width="4" height="4" fill="#FEF9C3" />
                        </svg>
                      </>
                    )}

                  {/* ── HÀN BĂNG LONG: Detailed Pixel-Art Frost Crystal Lock & Ice Prism Seal ── */}
                  {beastSkillFx.kind === 'ice_freeze' &&
                    beastSkillFx.phase === 'charge' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'rgba(14,165,233,0.28)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-ice-corner absolute inset-0 h-full w-full"
                        >
                          {/* 4 pixel frost corner brackets locking inward */}
                          <path d="M1 1h6v2H3v4H1zM17 1h6v6h-2V3h-4zM1 17h2v4h4v2H1zM21 17h2v6h-6v-2h4z" fill="#E0F2FE" />
                          <path d="M3 3h2v2H3zM19 3h2v2h-2zM3 19h2v2H3zM19 19h2v2h-2z" fill="#38BDF8" />
                          {/* Top & bottom converging pixel icicles */}
                          <path d="M10 1h4v2h-1v2h-2V3h-1zM10 21h4v-2h-1v-2h-2v2h-1z" fill="#67E8F9" />
                          <path d="M1 10h2v4H1zM2 11h3v2H2zM21 10h2v4h-2zM19 11h3v2h-3z" fill="#67E8F9" />
                          {/* Center frost diamond target */}
                          <path d="M11 7h2v2h2v2h2v2h-2v2h-2v2h-2v-2H9v-2H7v-2h2V9h2z" fill="rgba(165,243,252,0.55)" />
                          <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
                        </svg>
                      </>
                    )}
                  {beastSkillFx.kind === 'ice_freeze' &&
                    beastSkillFx.phase === 'resolve' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'rgba(103,232,249,0.28)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-ice-snap absolute inset-0 h-full w-full"
                        >
                          {/* Full pixel ice-prism rim & top icicles */}
                          <path d="M0 0h24v2H0zM0 22h24v2H0zM0 2h2v20H0zM22 2h2v20h-2z" fill="#38BDF8" />
                          <path d="M2 2h20v1H2zM2 21h20v1H2zM2 3h1v18H2zM21 3h1v18h-1z" fill="#E0F2FE" />
                          <path d="M4 2h3v3H6v2H5V5H4zM15 2h4v2h-1v3h-1V4h-2zM9 22h3v-3h-1v-2h-1v2H9z" fill="#BAE6FD" />
                          {/* Crisp 8-point pixel snowflake core */}
                          <path
                            d="M11 4h2v16h-2zM4 11h16v2H4zM6 6h2v2H6zM16 6h2v2h-2zM6 16h2v2H6zM16 16h2v2h-2zM8 8h2v2H8zM14 8h2v2h-2zM8 14h2v2H8zM14 14h2v2h-2z"
                            fill="#0284C7"
                          />
                          <path
                            d="M11 5h2v14h-2zM5 11h14v2H5zM7 7h2v2H7zM15 7h2v2h-2zM7 15h2v2H7zM15 15h2v2h-2z"
                            fill="#E0F2FE"
                          />
                          <rect x="10" y="10" width="4" height="4" fill="#67E8F9" />
                          <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
                        </svg>
                        {/* Pixel diagonal specular glint sweeping across frozen cell */}
                        <span
                          className="beast-skill-ice-glint absolute inset-y-0 left-0 w-3"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 50%, transparent 100%)',
                          }}
                        />
                      </>
                    )}

                  {/* ── THỦY LONG VƯƠNG: Detailed Pixel-Art Whirlpool Vortex & Splash Crown ── */}
                  {beastSkillFx.kind === 'water_morph' &&
                    beastSkillFx.phase === 'charge' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'rgba(14,165,233,0.32)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-water-vortex absolute inset-0 h-full w-full"
                        >
                          {/* Deep cobalt outer spiral arms */}
                          <path d="M6 2h12v2H6zM4 4h2v2H4zM18 4h2v2h-2zM2 6h2v12H2zM20 6h2v12h-2zM4 18h2v2H4zM18 18h2v2h-2zM6 20h12v2H6z" fill="#0369A1" />
                          {/* Bright sky swirling arms */}
                          <path d="M8 3h8v2h-6v2H8zM19 8v8h-2v-6h-2V8zM16 21H8v-2h6v-2h2zM5 16V8h2v6h2v2z" fill="#38BDF8" />
                          {/* Crisp white seafoam leading tips */}
                          <path d="M14 3h3v2h-3zM19 14h2v3h-2zM7 19h3v2H7zM3 7h2v3H3z" fill="#E0F2FE" />
                          {/* Inner vortex ring & eye */}
                          <path d="M9 8h6v2H9zM8 10h2v4H8zM14 10h2v4h-2zM9 14h6v2H9z" fill="#0EA5E9" />
                          <rect x="10" y="10" width="4" height="4" fill="#BAE6FD" />
                          <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
                          {/* Orbiting pixel droplets */}
                          <rect x="1" y="3" width="2" height="2" fill="#BAE6FD" />
                          <rect x="21" y="19" width="2" height="2" fill="#BAE6FD" />
                        </svg>
                      </>
                    )}
                  {beastSkillFx.kind === 'water_morph' &&
                    beastSkillFx.phase === 'resolve' && (
                      <>
                        <span
                          className="absolute inset-0"
                          style={{
                            background: 'rgba(56,189,248,0.28)',
                          }}
                        />
                        <svg
                          viewBox="0 0 24 24"
                          shapeRendering="crispEdges"
                          className="beast-skill-water-splash absolute inset-0 h-full w-full"
                        >
                          {/* Expanding pixel aqua ring */}
                          <path d="M5 3h14v2H5zM3 5h2v14H3zM19 5h2v14h-2zM5 19h14v2H5z" fill="#0EA5E9" />
                          <path d="M7 5h10v2H7zM5 7h2v10H5zM17 7h2v10h-2zM7 17h10v2H7z" fill="#BAE6FD" />
                          {/* Pixel splash crown spikes */}
                          <path d="M11 0h2v4h-2zM11 20h2v4h-2zM0 11h4v2H0zM20 11h4v2h-4z" fill="#E0F2FE" />
                          {/* Outward flying pixel droplets */}
                          <rect x="2" y="2" width="2" height="2" fill="#FFFFFF" />
                          <rect x="20" y="2" width="2" height="2" fill="#38BDF8" />
                          <rect x="2" y="20" width="2" height="2" fill="#38BDF8" />
                          <rect x="20" y="20" width="2" height="2" fill="#FFFFFF" />
                          <rect x="10" y="10" width="4" height="4" fill="#E0F2FE" />
                        </svg>
                      </>
                    )}

                  {beastSkillFx.kind === 'deer_blessing' && (
                    <>
                      <span
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(167,243,208,0.5) 0%, rgba(16,185,129,0.42) 65%, transparent 100%)',
                        }}
                      />
                      <svg
                        viewBox="0 0 48 48"
                        className="beast-skill-clover-float h-11 w-11"
                        fill="none"
                      >
                        <circle cx="18" cy="17" r="7" fill="#4ADE80" stroke="#052E16" strokeWidth="2" />
                        <circle cx="30" cy="17" r="7" fill="#34D399" stroke="#052E16" strokeWidth="2" />
                        <circle cx="18" cy="29" r="7" fill="#22C55E" stroke="#052E16" strokeWidth="2" />
                        <circle cx="30" cy="29" r="7" fill="#4ADE80" stroke="#052E16" strokeWidth="2" />
                        <circle cx="24" cy="23" r="3.5" fill="#FEF08A" />
                      </svg>
                    </>
                  )}

                  {beastSkillFx.kind === 'cat_fortune' && (
                    <>
                      <span
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(254,240,138,0.55) 0%, rgba(250,204,21,0.42) 65%, transparent 100%)',
                        }}
                      />
                      <svg
                        viewBox="0 0 48 48"
                        className="beast-skill-coin-pop h-11 w-11"
                        fill="none"
                      >
                        <circle cx="24" cy="24" r="15" fill="#FACC15" stroke="#78350F" strokeWidth="2.6" />
                        <circle cx="24" cy="24" r="11" stroke="#FEF08A" strokeWidth="1.8" />
                        <rect x="20" y="20" width="8" height="8" rx="1" fill="#78350F" />
                      </svg>
                    </>
                  )}
                </div>
              )}

              {isCenterSixZone &&
                deadline >= 10 &&
                !isLocked &&
                !isSix &&
                !isColSpinning && (
                  <span className="pointer-events-none absolute top-1 left-1.5 font-pixel text-[8px] text-rose-400/55">
                    6
                  </span>
                )}

              {canChooseBlessedSymbol &&
                symId === blessedSymbol &&
                !isLocked &&
                !isBeastEaten &&
                !isColSpinning && (
                  <span
                    className="pointer-events-none absolute top-0.5 right-1.5 text-[11px] font-bold text-fuchsia-400"
                    aria-hidden="true"
                  >
                    ✦
                  </span>
                )}

              {isDoomsdayConverted && isDoomsdayBadgeRevealed && (
                <span
                  className="pointer-events-none absolute bottom-0.5 left-1 inline-flex items-center gap-0.5 rounded bg-indigo-500/30 border border-indigo-300/50 px-1 py-px text-[8px] font-pixel text-indigo-100"
                  aria-hidden="true"
                >
                  D6
                </span>
              )}

              {isBlazingSeven && (
                <span
                  className="pointer-events-none absolute top-0.5 left-1 inline-flex items-center gap-0.5 rounded bg-rose-600/85 border border-amber-300/80 px-1 py-px text-[8px] font-pixel text-amber-100 shadow-[0_0_8px_rgba(244,63,94,0.85)] z-10"
                  aria-hidden="true"
                >
                  7ĐỎ
                </span>
              )}

              {isFrozenCell && !isBlazingSeven && (
                <span
                  className="pointer-events-none absolute top-0.5 left-1 inline-flex items-center rounded bg-cyan-500/35 border border-cyan-200/75 px-1 py-px text-[8px] font-bold text-cyan-100 shadow-[0_0_8px_rgba(34,211,238,0.6)] z-10"
                  aria-hidden="true"
                >
                  ❄
                </span>
              )}

              {isBeastEaten && !isHighlighted && !isBlazingSeven && !isDoomsdayConverted && (
                <span
                  className="pointer-events-none absolute bottom-0.5 left-1 rounded bg-lime-500/30 border border-lime-300/60 px-1 py-px text-[7px] font-pixel text-lime-200 z-10"
                  aria-hidden="true"
                >
                  ĂN
                </span>
              )}

              {!isLocked && !isSix && !isBeastEaten && !isColSpinning && (
                <span className="pointer-events-none absolute bottom-0.5 right-1.5 font-mono-num text-[10px] font-bold text-amber-200/80">
                  {symbolValues[symId]}
                </span>
              )}

              {isLocked && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/60">
                  <Lock className="h-5 w-5 text-rose-400" />
                  <span className="mt-0.5 text-[10px] font-bold text-rose-300">
                    Khóa
                  </span>
                </div>
              )}
            </div>
          );
        }),
      )}
    </>
  );
});
SlotReelCells.displayName = 'SlotReelCells';

export const SlotMachine: React.FC<SlotMachineProps> = React.memo(({
  grid,
  lockedCells,
  isSpinning,
  settledCols,
  lastResult,
  spinFxStage = 'settled',
  activePreEffectIndex = -1,
  highlightedMatchIndex,
  shakeMachine,
  stats,
  coins,
  hp,
  maxHp,
  shield,
  hpDamageFx,
  roundEarnedCoins,
  deadlineConfig,
  roundsUsed,
  spinsLeft,
  roundInProgress,
  fastMode,
  spinSpeed,
  onToggleFastMode,
  onStartRound,
  onSpin,
  onPayDebt,
  onResolveUnpaidDeadline,
  earlyPayoffTickets,
  redButtonReadyCount,
  redButtonTotalCount,
  redButtonUsedThisRound,
  redButtonDetails = [],
  onPressRedButton,
  activeBoss,
  currentRound,
  drySpinStreak,
  sixShieldActive = false,
  tickets = 0,
  onBuyEmergencySixWard,
  onOpenPatterns,
  recentToast,
  recentToastSeq = 0,
  emergencyCreditUses = 0,
  featuredDeity = null,
  unlockedDeities = [],
  deitySurgeSeq = 0,
  deityEmergeKey = 'none',
  onSelectFeaturedDeity,
  onOpenDeitiesCodex,
  beastState,
  frozenCells = [],
  eatenCells = [],
  beastFeedingFlightActive = false,
  beastSkillFx = null,
}) => {
  const featuredDeityDef = featuredDeity ? DEITIES[featuredDeity] : null;
  const nextBoss = BOSS_BY_DEADLINE[deadlineConfig.deadline + 1] ?? null;
  const lockedSet = useMemo(
    () => new Set(lockedCells.map((c) => coordKey(c.row, c.col))),
    [lockedCells],
  );

  const isBeastEating = !isSpinning && spinFxStage === 'beast_eating';
  const isBeastSkill =
    !isSpinning &&
    (spinFxStage === 'beast_skill_charge' || spinFxStage === 'beast_skill_resolve');
  const isTransforming =
    !isSpinning && (spinFxStage === 'pre_glow' || spinFxStage === 'morphed');
  const isSixSequence =
    !isSpinning &&
    (spinFxStage === 'six_appear' ||
      spinFxStage === 'six_reverse' ||
      spinFxStage === 'six_coin' ||
      spinFxStage === 'six_damage');
  const isScoringOrSettled =
    !isSpinning && (spinFxStage === 'scoring' || spinFxStage === 'settled');
  const isWaitingScore =
    !isSpinning &&
    (spinFxStage === 'beast_eating' ||
      spinFxStage === 'beast_skill_charge' ||
      spinFxStage === 'beast_skill_resolve' ||
      spinFxStage === 'pre_glow' ||
      spinFxStage === 'morphed' ||
      spinFxStage === 'scoring' ||
      isSixSequence);
  const isSpinBusy = isSpinning || isWaitingScore;

  // Capture exact pre-spin coin & round balances synchronously while spinning (buttons are locked during spin)
  const startingCoinsRef = useRef(coins);
  const startingRoundCoinsRef = useRef(roundEarnedCoins);
  if (isSpinning) {
    startingCoinsRef.current = coins;
    startingRoundCoinsRef.current = roundEarnedCoins;
  }

  // Track unique scoring session ID so Center LED resets cleanly to 0 before rolling UP on each new spin
  const scoringResetKeyRef = useRef(0);
  const scoringStepSeqRef = useRef(0);
  const prevFxStageRef = useRef<SpinFxStage>(spinFxStage);
  if (spinFxStage === 'scoring' && prevFxStageRef.current !== 'scoring') {
    scoringResetKeyRef.current += 1;
  }
  const enteredSettledFromScoring =
    spinFxStage === 'settled' &&
    prevFxStageRef.current === 'scoring' &&
    Boolean(lastResult && lastResult.matches.length > 0);
  prevFxStageRef.current = spinFxStage;

  // Track step pulse counter for Top Debt Bar AND guaranteed cell pop-restart sequence on every beat
  const debtPulseSeqRef = useRef(0);
  const prevHighlightKeyRef = useRef<string>('idle');
  const currentHighlightKey =
    spinFxStage === 'scoring' && highlightedMatchIndex >= 0
      ? `s-${scoringResetKeyRef.current}-${highlightedMatchIndex}`
      : enteredSettledFromScoring
        ? `settled-${scoringResetKeyRef.current}`
        : 'idle';
  if (
    currentHighlightKey !== 'idle' &&
    currentHighlightKey !== prevHighlightKeyRef.current
  ) {
    scoringStepSeqRef.current += 1;
    if (spinFxStage === 'scoring') {
      debtPulseSeqRef.current += 1;
    }
  }
  prevHighlightKeyRef.current = currentHighlightKey;
  const scoringStepSeq = scoringStepSeqRef.current;

  // ── Zero-delay Settled Total Merge Flash (triggers on the EXACT frame all winning cells light up & "Chờ tính điểm..." ends) ──
  const settledFlashSeqRef = useRef(0);
  const lastFlashedResultRef = useRef<SpinResult | null>(null);
  const [clearedFlashSeq, setClearedFlashSeq] = useState(0);

  if (
    !isSpinning &&
    spinFxStage === 'settled' &&
    lastResult &&
    lastFlashedResultRef.current !== lastResult
  ) {
    lastFlashedResultRef.current = lastResult;
    const spinNetDelta =
      (lastResult.netPayout ?? 0) + (lastResult.sixSixSixCoinDelta ?? 0);
    if (
      spinNetDelta > 0 ||
      (lastResult.matches.length > 0 && !lastResult.triggered666)
    ) {
      settledFlashSeqRef.current += 1;
    }
  }
  const currentSettledFlashSeq = settledFlashSeqRef.current;

  useEffect(() => {
    if (currentSettledFlashSeq === 0) return;
    const timerId = window.setTimeout(() => {
      setClearedFlashSeq(currentSettledFlashSeq);
    }, 650);
    return () => window.clearTimeout(timerId);
  }, [currentSettledFlashSeq]);

  const ledgerFlash =
    !isSpinning &&
    !isTransforming &&
    spinFxStage === 'settled' &&
    currentSettledFlashSeq > clearedFlashSeq;

  const allDeityEffects = useMemo(
    () =>
      !isSpinning && !isBeastEating && !isBeastSkill && lastResult?.deityEffects
        ? lastResult.deityEffects
        : [],
    [isSpinning, isBeastEating, isBeastSkill, lastResult],
  );

  // During rhythmic 1s pre-scoring beats, isolate the currently spotlighted effect step
  const activeDeityEffects = useMemo(() => {
    if (allDeityEffects.length === 0) return [];
    if (isTransforming && activePreEffectIndex >= 0) {
      return activePreEffectIndex < allDeityEffects.length
        ? [allDeityEffects[activePreEffectIndex]]
        : [];
    }
    return isScoringOrSettled ? allDeityEffects : [];
  }, [allDeityEffects, isTransforming, isScoringOrSettled, activePreEffectIndex]);

  const azathothDeityIdx = useMemo(
    () => allDeityEffects.findIndex((e) => e.traitId === 'doomsday_dice'),
    [allDeityEffects],
  );
  const doomsdayStepIdx = azathothDeityIdx >= 0 ? azathothIdxOrLen(azathothDeityIdx, allDeityEffects.length) : allDeityEffects.length;
  function azathothIdxOrLen(idx: number, len: number) {
    return idx >= 0 ? idx : len;
  }

  const isDoomsdayActiveNow = useMemo(() => {
    if (
      isSpinning ||
      isBeastEating ||
      isBeastSkill ||
      !lastResult?.doomsdayConvertedCells?.length
    ) {
      return false;
    }
    if (isTransforming) {
      if (activePreEffectIndex < 0) return false;
      return activePreEffectIndex === doomsdayStepIdx;
    }
    return isScoringOrSettled;
  }, [
    isSpinning,
    isBeastEating,
    isBeastSkill,
    lastResult,
    isTransforming,
    isScoringOrSettled,
    activePreEffectIndex,
    doomsdayStepIdx,
  ]);

  const isDoomsdayBadgeRevealed = useMemo(() => {
    if (isSpinning || !lastResult?.doomsdayConvertedCells?.length) {
      return false;
    }
    const isWaitingForDoomsdayMorph =
      isTransforming &&
      activePreEffectIndex === doomsdayStepIdx &&
      spinFxStage === 'pre_glow';
    return !isWaitingForDoomsdayMorph;
  }, [
    isSpinning,
    lastResult,
    isTransforming,
    activePreEffectIndex,
    doomsdayStepIdx,
    spinFxStage,
  ]);

  const doomsdayConvertedSet = useMemo(
    () =>
      new Set(
        (isDoomsdayActiveNow || isDoomsdayBadgeRevealed) && lastResult?.doomsdayConvertedCells
          ? lastResult.doomsdayConvertedCells.map((c) => coordKey(c.row, c.col))
          : [],
      ),
    [isDoomsdayActiveNow, isDoomsdayBadgeRevealed, lastResult],
  );

  const beastSkillTargetSet = useMemo(
    () =>
      new Set(
        isBeastSkill && beastSkillFx?.targetCells
          ? beastSkillFx.targetCells.map((c) => coordKey(c.row, c.col))
          : [],
      ),
    [isBeastSkill, beastSkillFx],
  );

  const blazingSevenSet = useMemo(
    () =>
      new Set(
        !isSpinning &&
          !isBeastEating &&
          !(beastSkillFx?.kind === 'fire_scorch' && beastSkillFx.phase === 'charge') &&
          lastResult?.blazingSevenCells
          ? lastResult.blazingSevenCells.map((c) => coordKey(c.row, c.col))
          : [],
      ),
    [isSpinning, isBeastEating, beastSkillFx, lastResult],
  );

  const frozenCellSet = useMemo(
    () => new Set(frozenCells.map((c) => coordKey(c.row, c.col))),
    [frozenCells],
  );

  const activeEatenCells = useMemo(
    () =>
      !isSpinning && lastResult?.beastEvent?.eatenCells
        ? lastResult.beastEvent.eatenCells
        : !isSpinning && !lastResult
          ? eatenCells
          : [],
    [isSpinning, lastResult, eatenCells],
  );
  const beastEatenSet = useMemo(
    () => new Set(activeEatenCells.map((c) => coordKey(c.row, c.col))),
    [activeEatenCells],
  );

  const deityCellFxMap = useMemo(() => {
    const map = new Map<string, { accentHex: string; deityName: string; animationStyle: string }>();
    for (const eff of activeDeityEffects) {
      if (eff.affectedCells && eff.affectedCells.length > 0) {
        for (const c of eff.affectedCells) {
          map.set(coordKey(c.row, c.col), {
            accentHex: eff.accentHex,
            deityName: eff.deityName,
            animationStyle: eff.animationStyle,
          });
        }
      }
    }
    return map;
  }, [activeDeityEffects]);

  const persistentDeityBadgeMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!isTransforming && !isScoringOrSettled) return map;
    for (let idx = 0; idx < allDeityEffects.length; idx++) {
      if (isTransforming) {
        if (idx > activePreEffectIndex) continue;
        if (idx === activePreEffectIndex && spinFxStage !== 'morphed') continue;
      }
      const eff = allDeityEffects[idx];
      for (const c of eff.affectedCells ?? []) {
        map.set(coordKey(c.row, c.col), eff.accentHex);
      }
    }
    return map;
  }, [allDeityEffects, isTransforming, isScoringOrSettled, activePreEffectIndex, spinFxStage]);

  const { highlightedCells, activeMatch } = useMemo(() => {
    const cells = new Set<string>();
    let currentMatch: MatchedPattern | null = null;
    if (isScoringOrSettled && lastResult && lastResult.matches.length > 0) {
      if (
        highlightedMatchIndex >= 0 &&
        highlightedMatchIndex < lastResult.matches.length
      ) {
        currentMatch = lastResult.matches[highlightedMatchIndex];
        currentMatch.cells.forEach((c) => cells.add(coordKey(c.row, c.col)));
      } else if (spinFxStage === 'settled') {
        lastResult.matches.forEach((m) =>
          m.cells.forEach((c) => cells.add(coordKey(c.row, c.col))),
        );
      }
    }
    return { highlightedCells: cells, activeMatch: currentMatch };
  }, [isScoringOrSettled, lastResult, highlightedMatchIndex, spinFxStage]);

  // Keep post-spin notifications (e.g. Beast Skills / Evolution) visible for 4.2s even on winning spins!
  const toastSeqAtSpinStartRef = useRef(recentToastSeq);
  if (isSpinning) {
    toastSeqAtSpinStartRef.current = recentToastSeq;
  }
  const [activeSpinNotice, setActiveSpinNotice] = useState<{
    seq: number;
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isSpinning) {
      setActiveSpinNotice(null);
      return;
    }
    if (
      spinFxStage === 'settled' &&
      recentToast &&
      recentToastSeq > toastSeqAtSpinStartRef.current
    ) {
      const capturedSeq = recentToastSeq;
      setActiveSpinNotice({ seq: capturedSeq, text: recentToast });
      const tid = window.setTimeout(() => {
        setActiveSpinNotice((cur) => (cur?.seq === capturedSeq ? null : cur));
      }, 4200);
      return () => window.clearTimeout(tid);
    }
  }, [isSpinning, spinFxStage, recentToast, recentToastSeq]);

  const hasEnoughToPay = coins >= deadlineConfig.debt;
  const canPayDebt = hasEnoughToPay && roundsUsed >= 1 && !isSpinBusy;
  const needsAtLeastOneRound = hasEnoughToPay && roundsUsed === 0 && !isSpinBusy;
  const canAfford3 = coins >= deadlineConfig.cost3Spins;
  const canAfford7 = coins >= deadlineConfig.cost7Spins;
  const canStartPack = !roundInProgress && !isSpinBusy;
  const isOutOfRounds = !roundInProgress && roundsUsed >= 3;
  const needsEmergencyCredit =
    !roundInProgress && roundsUsed < 3 && !canAfford3 && !canPayDebt;
  const canSpinNow = roundInProgress && !isSpinBusy && spinsLeft > 0;
  const is666Strike =
    (isSixSequence || isScoringOrSettled) && Boolean(lastResult?.triggered666);
  const unpaidPenalty = useMemo(
    () =>
      calculateUnpaidDebtHpLoss(
        coins,
        deadlineConfig.debt,
        hp,
        maxHp,
        shield,
        stats.hpDamageReduction,
      ),
    [coins, deadlineConfig.debt, hp, maxHp, shield, stats.hpDamageReduction],
  );
  const isFinalCampaignUnpaid =
    deadlineConfig.deadline === FINAL_CAMPAIGN_DEADLINE;
  const isJackpotAuraActive =
    isScoringOrSettled &&
    Boolean(
      lastResult?.jackpotTriggered ||
        activeMatch?.isJackpotBonus ||
        activeMatch?.patternId === 'jackpot',
    );

  // Synced Vault Carryover preview (matches App.tsx early payoff +6% / +3% bonus)
  const earlyVaultBonus = roundsUsed === 1 ? 0.06 : roundsUsed === 2 ? 0.03 : 0;
  const effectiveVaultRatio = stats.vaultCarryoverRatio + earlyVaultBonus;

  // ── Visual Global Coins for Top Debt Progress Bar (100% locked step-by-step with scoring beats!) ──
  const visualTotalCoins = useMemo(() => {
    if (
      isSpinning ||
      isBeastEating ||
      isBeastSkill ||
      isTransforming ||
      spinFxStage === 'six_appear' ||
      spinFxStage === 'six_reverse'
    ) {
      return startingCoinsRef.current;
    }

    if (spinFxStage === 'scoring' && lastResult && lastResult.matches.length > 0) {
      if (highlightedMatchIndex < 0) {
        return startingCoinsRef.current;
      }
      const upto = Math.min(
        highlightedMatchIndex,
        lastResult.matches.length - 1,
      );
      let rawStepSum = 0;
      let totalRawMatches = 0;
      for (let i = 0; i < lastResult.matches.length; i++) {
        const p = lastResult.matches[i].payout;
        totalRawMatches += p;
        if (i <= upto) {
          rawStepSum += p;
        }
      }

      // Exact +6, +6, +6 when no post-match tax/modifier alters netPayout;
      // monotonically scaled when tax or boss mult applies so bar NEVER overshoots & snaps backward!
      const effectiveStepGain =
        totalRawMatches > 0 && lastResult.netPayout !== totalRawMatches
          ? Math.round(rawStepSum * (lastResult.netPayout / totalRawMatches))
          : rawStepSum;

      return Math.max(0, startingCoinsRef.current + effectiveStepGain);
    }

    // Settled, six_coin, six_damage, or idle/shop/payoff -> show exact truth coins
    return coins;
  }, [isSpinning, isBeastEating, isBeastSkill, isTransforming, spinFxStage, highlightedMatchIndex, lastResult, coins]);

  // ── 3D Mechanical Lever State (click OR drag down) ──
  const [leverPull, setLeverPull] = useState(0); // 0 = upright, 1 = fully pulled down
  const [isDraggingLever, setIsDraggingLever] = useState(false);
  const [nudgePackButtons, setNudgePackButtons] = useState(false);
  const draggingLeverRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragTriggeredRef = useRef(false);
  const prevSpinningRef = useRef(false);

  // Sync lever animation when spin starts via Space / QUAY button (never gets stuck pulled down)
  useEffect(() => {
    if (isSpinning && !prevSpinningRef.current && !draggingLeverRef.current) {
      setLeverPull(1);
      const t = window.setTimeout(() => setLeverPull(0), 280);
      prevSpinningRef.current = isSpinning;
      return () => window.clearTimeout(t);
    }
    if (!isSpinning && !draggingLeverRef.current) {
      setLeverPull(0);
    }
    prevSpinningRef.current = isSpinning;
  }, [isSpinning]);

  const triggerLeverAction = () => {
    if (isSpinBusy) return;
    if (canSpinNow) {
      onSpin();
      return;
    }
    if (!roundInProgress && !isOutOfRounds) {
      setNudgePackButtons(true);
      window.setTimeout(() => setNudgePackButtons(false), 680);
    }
  };

  const handleLeverPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isSpinBusy) return;
    draggingLeverRef.current = true;
    setIsDraggingLever(true);
    dragStartYRef.current = e.clientY;
    dragTriggeredRef.current = false;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
  };

  const handleLeverPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingLeverRef.current) return;
    const dy = Math.max(0, e.clientY - dragStartYRef.current);
    const ratio = Math.min(1, dy / 92);
    setLeverPull(ratio);
    if (ratio >= 0.56 && !dragTriggeredRef.current) {
      dragTriggeredRef.current = true;
      triggerLeverAction();
    }
  };

  const handleLeverPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingLeverRef.current) return;
    draggingLeverRef.current = false;
    setIsDraggingLever(false);
    const dy = Math.abs(e.clientY - dragStartYRef.current);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (!dragTriggeredRef.current && dy < 14) {
      // Simple click -> crisp snap pull
      setLeverPull(1);
      triggerLeverAction();
      window.setTimeout(() => setLeverPull(0), 260);
    } else {
      setLeverPull(0);
    }
  };

  // ── Target Center LED Payout Ticker (merges directly into roundEarnedCoins at the exact 'settled' beat!) ──
  const { targetLedger, displayLabel, displaySubtext } = useMemo(() => {
    if (isSpinning) {
      return {
        targetLedger: startingRoundCoinsRef.current,
        displayLabel: 'ĐANG QUAY',
        displaySubtext: `Hiệp: +${formatMoney(startingRoundCoinsRef.current)} Φ`,
      };
    }

    if (isBeastEating) {
      return {
        targetLedger: startingRoundCoinsRef.current,
        displayLabel: 'THẦN THÚ ĂN',
        displaySubtext: `Hiệp: +${formatMoney(startingRoundCoinsRef.current)} Φ`,
      };
    }

    if (isBeastSkill) {
      return {
        targetLedger: startingRoundCoinsRef.current,
        displayLabel: 'CHIÊU THẦN THÚ',
        displaySubtext: beastSkillFx?.headline ?? 'Đang kích hoạt kỹ năng...',
      };
    }

    if (isTransforming && lastResult) {
      return {
        targetLedger: startingRoundCoinsRef.current,
        displayLabel: 'BIẾN ĐỔI',
        displaySubtext: 'Đang biến đổi ô...',
      };
    }

    if (spinFxStage === 'scoring' && activeMatch && lastResult) {
      let sum = 0;
      const upto = Math.min(
        Math.max(0, highlightedMatchIndex),
        lastResult.matches.length - 1,
      );
      for (let i = 0; i <= upto; i++) {
        sum += lastResult.matches[i]?.payout ?? 0;
      }
      return {
        targetLedger: sum,
        displayLabel: 'LƯỢT TRÚNG',
        displaySubtext: `+${formatMoney(sum)} Φ`,
      };
    }

    if (spinFxStage === 'six_appear') {
      return {
        targetLedger: startingRoundCoinsRef.current,
        displayLabel: 'CẢNH BÁO 6-6-6',
        displaySubtext: 'Lời nguyền 6-6-6 xuất hiện!',
      };
    }

    if (spinFxStage === 'six_reverse') {
      return {
        targetLedger: startingRoundCoinsRef.current,
        displayLabel: 'ĐẢO NGƯỢC 6-6-6',
        displaySubtext:
          lastResult && lastResult.sixBonusTickets > 0
            ? `Thanh tẩy! +${lastResult.sixBonusTickets} Ticket`
            : 'Thanh tẩy lời nguyền!',
      };
    }

    if (spinFxStage === 'six_coin') {
      const coinDelta = lastResult?.sixSixSixCoinDelta ?? 0;
      return {
        targetLedger: roundEarnedCoins,
        displayLabel: coinDelta >= 0 ? 'THƯỞNG ĐẢO NGƯỢC' : 'TRỪ TIỀN HIỆP',
        displaySubtext:
          coinDelta >= 0
            ? `+${formatMoney(coinDelta)} Φ`
            : `-${formatMoney(Math.abs(coinDelta))} Φ`,
      };
    }

    if (spinFxStage === 'six_damage') {
      return {
        targetLedger: roundEarnedCoins,
        displayLabel: lastResult?.reversed666 ? 'SÁT THƯƠNG GIẢM' : 'SÁT THƯƠNG 6-6-6',
        displaySubtext: `-${lastResult?.sixHpDamage ?? 0} ST lên Khiên/Máu`,
      };
    }

    // Exact 'settled' beat (all winning symbols glow together & "Chờ tính điểm..." ends) -> immediately display total!
    return {
      targetLedger: roundEarnedCoins,
      displayLabel:
        is666Strike && !lastResult?.reversed666
          ? 'PHẠT 6-6-6'
          : roundInProgress
            ? 'TÍCH LŨY HIỆP'
            : roundEarnedCoins > 0 && ledgerFlash
              ? 'TỔNG HIỆP'
              : 'SẴN SÀNG',
      displaySubtext: `Hiệp: +${formatMoney(roundEarnedCoins)} Φ`,
    };
  }, [
    isSpinning,
    isBeastEating,
    isBeastSkill,
    beastSkillFx,
    isTransforming,
    spinFxStage,
    activeMatch,
    highlightedMatchIndex,
    lastResult,
    roundEarnedCoins,
    roundInProgress,
    is666Strike,
    ledgerFlash,
  ]);

  // ── Canvas Particle Burst & 60fps Floating Combat Text Synchronization ──
  const burstSeqRef = useRef(0);
  const [fxBurst, setFxBurst] = useState<FxBurstEvent | null>(null);
  const lastTransformBurstRef = useRef<{ result: SpinResult; stepIdx: number } | null>(null);
  const lastBeastBurstSeqRef = useRef<string>('');
  const lastMatchBurstKeyRef = useRef<string>('');
  const lastFiredResultRef = useRef<SpinResult | null>(null);
  const lastSettledFxResultRef = useRef<SpinResult | null>(null);

  const [taxChipFx, setTaxChipFx] = useState<{ seq: number; amount: number } | null>(null);
  const taxChipSeqRef = useRef(0);
  const lastTaxResultRef = useRef<SpinResult | null>(null);

  useEffect(() => {
    if (isSpinning || !lastResult || spinFxStage !== 'settled') return;
    if (lastTaxResultRef.current === lastResult) return;
    lastTaxResultRef.current = lastResult;
    if (lastResult.taxDeducted > 0) {
      taxChipSeqRef.current += 1;
      const nextSeq = taxChipSeqRef.current;
      setTaxChipFx({ seq: nextSeq, amount: lastResult.taxDeducted });
      const t = window.setTimeout(() => {
        setTaxChipFx((prev) => (prev && prev.seq === nextSeq ? null : prev));
      }, 1350);
      return () => window.clearTimeout(t);
    }
  }, [isSpinning, lastResult, spinFxStage]);

  useEffect(() => {
    if (isSpinning || !lastResult) return;

    const getCellsCentroid = (cells: PatternCoord[]) => {
      if (cells.length === 0) return { nx: 0.5, ny: 0.5 };
      let sumC = 0;
      let sumR = 0;
      for (const c of cells) {
        sumC += (c.col + 0.5) / 5;
        sumR += (c.row + 0.5) / 3;
      }
      return { nx: sumC / cells.length, ny: sumR / cells.length };
    };

    // Stage 1: Pre-Scoring Deity & Doomsday Dice Particle Explosion on symbol morph (per beat!)
    if (
      spinFxStage === 'morphed' &&
      (lastTransformBurstRef.current?.result !== lastResult ||
        lastTransformBurstRef.current?.stepIdx !== activePreEffectIndex)
    ) {
      lastTransformBurstRef.current = { result: lastResult, stepIdx: activePreEffectIndex };
      const layers: FxBurstLayer[] = [];

      if (activeDeityEffects.length > 0) {
        for (const eff of activeDeityEffects) {
          layers.push({
            cells:
              eff.affectedCells && eff.affectedCells.length > 0
                ? eff.affectedCells
                : [{ row: 1, col: 2 }],
            intensity: 'deity',
            deityStyle: eff.animationStyle,
            accentHex: eff.accentHex,
          });
        }
      }

      const hasAzathothLayer = activeDeityEffects.some(
        (e) => e.traitId === 'doomsday_dice',
      );
      if (
        !hasAzathothLayer &&
        isDoomsdayActiveNow &&
        lastResult.doomsdayConvertedCells &&
        lastResult.doomsdayConvertedCells.length > 0
      ) {
        layers.push({
          cells: lastResult.doomsdayConvertedCells,
          intensity: 'deity',
          deityStyle: 'doomsday_neutral',
          accentHex: '#818CF8',
        });
      }

      if (layers.length > 0) {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: layers[0].cells,
          intensity: 'deity',
          layers,
        });
      }
      return;
    }

    // Stage 1.5: Evolved Dragon Skill Pixel Particle Bursts on resolve
    if (
      spinFxStage === 'beast_skill_resolve' &&
      beastSkillFx &&
      (beastSkillFx.kind === 'fire_scorch' ||
        beastSkillFx.kind === 'ice_freeze' ||
        beastSkillFx.kind === 'water_morph' ||
        beastSkillFx.kind === 'water_tidal_release')
    ) {
      const beastKey = `${beastSkillFx.seq}-${beastSkillFx.phase}`;
      if (lastBeastBurstSeqRef.current !== beastKey) {
        lastBeastBurstSeqRef.current = beastKey;
        const styleMap = {
          fire_scorch: 'dragon_fire',
          ice_freeze: 'dragon_ice',
          water_morph: 'dragon_water',
          water_tidal_release: 'dragon_tidal',
        } as const;
        const targetCells =
          beastSkillFx.kind === 'water_tidal_release'
            ? [
                { row: 0, col: 1 },
                { row: 1, col: 0 },
                { row: 1, col: 2 },
                { row: 1, col: 4 },
                { row: 2, col: 3 },
              ]
            : beastSkillFx.targetCells.length > 0
              ? beastSkillFx.targetCells
              : [{ row: 1, col: 2 }];
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: targetCells,
          intensity: 'deity',
          deityStyle: styleMap[beastSkillFx.kind],
          accentHex: beastSkillFx.accentHex,
        });
      }
      return;
    }

    // Stage 2A: Strict Sequential 6-6-6 bursts (ONE effect & ONE clean text per beat!)
    if (lastResult.triggered666 && isSixSequence) {
      const sixBurstKey = `${spinFxStage}-${lastResult.sixSixSixCoinDelta ?? 0}-${lastResult.sixHpDamage ?? 0}`;
      if (lastMatchBurstKeyRef.current === sixBurstKey && lastFiredResultRef.current === lastResult) {
        return;
      }
      lastFiredResultRef.current = lastResult;
      lastMatchBurstKeyRef.current = sixBurstKey;
      lastSettledFxResultRef.current = lastResult;

      const centerSixCells: PatternCoord[] = [
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 1, col: 3 },
      ];

      if (spinFxStage === 'six_appear') {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: centerSixCells,
          intensity: '666',
          floatingTexts: [
            {
              nx: 0.5,
              ny: 0.48,
              text: '6 - 6 - 6!',
              color: '#FB7185',
              strokeColor: '#4C0519',
              size: 'lg',
            },
          ],
        });
        return;
      }

      if (spinFxStage === 'six_reverse') {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: centerSixCells,
          intensity: 'reversed666',
          floatingTexts: [
            {
              nx: 0.5,
              ny: 0.46,
              text:
                lastResult.sixBonusTickets > 0
                  ? `ĐẢO NGƯỢC! +${lastResult.sixBonusTickets} TICKET`
                  : 'ĐẢO NGƯỢC 6-6-6!',
              color: '#34D399',
              strokeColor: '#022C22',
              size: 'lg',
            },
          ],
        });
        return;
      }

      if (spinFxStage === 'six_coin') {
        const delta = lastResult.sixSixSixCoinDelta ?? 0;
        if (delta !== 0) {
          burstSeqRef.current += 1;
          setFxBurst({
            seq: burstSeqRef.current,
            cells: centerSixCells,
            intensity: delta > 0 ? 'reversed666' : '666',
            floatingTexts: [
              {
                nx: 0.5,
                ny: 0.48,
                text:
                  delta > 0
                    ? `+${formatMoney(delta)} Φ`
                    : `-${formatMoney(Math.abs(delta))} Φ`,
                color: delta > 0 ? '#FDE047' : '#FCA5A5',
                strokeColor: delta > 0 ? '#422006' : '#4C0519',
                size: 'lg',
              },
            ],
          });
        }
        return;
      }

      // six_damage: let the top full-screen hpDamageFx banner own the text with zero overlap!
      if (spinFxStage === 'six_damage') {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: centerSixCells,
          intensity: '666',
        });
        return;
      }
    }

    if (!isScoringOrSettled) return;

    // Stage 2B: Sequential match pop-off coin/star fountains + 60fps floating payout text
    if (
      spinFxStage === 'scoring' &&
      highlightedMatchIndex >= 0 &&
      highlightedMatchIndex < lastResult.matches.length
    ) {
      const matchBurstKey = `${scoringResetKeyRef.current}-${highlightedMatchIndex}`;
      if (lastMatchBurstKeyRef.current === matchBurstKey) return;
      lastMatchBurstKeyRef.current = matchBurstKey;
      const m = lastResult.matches[highlightedMatchIndex];
      let intensity: FxBurstIntensity = 'normal';
      if (m.isJackpotBonus || m.patternId === 'jackpot' || lastResult.jackpotTriggered) {
        intensity = 'jackpot';
      } else if (
        m.patternId === 'frame' ||
        m.patternId === 'eye' ||
        m.patternId === 'wings' ||
        m.patternId === 'cross' ||
        m.payout >= deadlineConfig.debt * 0.25
      ) {
        intensity = 'big';
      }

      const { nx, ny } = getCellsCentroid(m.cells);
      const floatingTexts: FxFloatingText[] = [
        {
          nx,
          ny: Math.max(0.2, ny - 0.04),
          text: `+${formatMoney(m.payout)} Φ`,
          color:
            intensity === 'jackpot'
              ? '#FEF08A'
              : intensity === 'big'
                ? '#FBBF24'
                : '#67E8F9',
          strokeColor: '#070B12',
          size: intensity === 'jackpot' ? 'lg' : 'md',
        },
      ];

      if (
        highlightedMatchIndex === 0 &&
        lastResult.fortuneMultiplier &&
        lastResult.fortuneMultiplier > 1
      ) {
        floatingTexts.push({
          nx,
          ny: Math.min(0.84, ny + 0.14),
          text: `CRIT ×${lastResult.fortuneMultiplier.toFixed(1).replace(/\.0$/, '')}!`,
          color: '#F472B6',
          strokeColor: '#500724',
          size: 'md',
          delayMs: 95,
        });
      }

      burstSeqRef.current += 1;
      setFxBurst({
        seq: burstSeqRef.current,
        cells: m.cells,
        intensity,
        floatingTexts,
      });
      return;
    }

    // Stage 2C: Spin-settled Shield / HP Heal floating combat text
    if (spinFxStage === 'settled' && lastSettledFxResultRef.current !== lastResult) {
      lastSettledFxResultRef.current = lastResult;
      const settledFloats: FxFloatingText[] = [];
      const shieldGain = lastResult.shieldGained ?? 0;
      const healGain = lastResult.hpHealed ?? 0;

      if (shieldGain > 0) {
        settledFloats.push({
          nx: healGain > 0 ? 0.34 : 0.5,
          ny: 0.38,
          text: `+${shieldGain} KHIÊN`,
          color: '#22D3EE',
          strokeColor: '#083344',
          size: 'md',
        });
      }
      if (healGain > 0) {
        settledFloats.push({
          nx: shieldGain > 0 ? 0.66 : 0.5,
          ny: 0.38,
          text: `+${healGain} MÁU`,
          color: '#4ADE80',
          strokeColor: '#052E16',
          size: 'md',
          delayMs: shieldGain > 0 ? 110 : 0,
        });
      }

      if (settledFloats.length > 0) {
        burstSeqRef.current += 1;
        setFxBurst({
          seq: burstSeqRef.current,
          cells: [{ row: 1, col: 2 }],
          intensity: 'deity',
          deityStyle: shieldGain > 0 ? 'aegis_bulwark' : 'vine_sprout',
          floatingTexts: settledFloats,
        });
      }
    }
  }, [
    isSpinning,
    spinFxStage,
    activePreEffectIndex,
    activeDeityEffects,
    isDoomsdayActiveNow,
    isScoringOrSettled,
    isSixSequence,
    beastSkillFx,
    lastResult,
    highlightedMatchIndex,
    deadlineConfig.debt,
  ]);

  // ── Live Symbol Odds for the Retro-CRT SYMBOLS Hologram Board ──
  const symbolOddsList = useMemo(() => {
    const totalWeight = SYMBOL_LIST.reduce(
      (sum, sym) => sum + Math.max(0.1, stats.symbolWeights[sym.id] ?? sym.baseWeight),
      0,
    );
    return SYMBOL_LIST.map((sym) => {
      const w = Math.max(0.1, stats.symbolWeights[sym.id] ?? sym.baseWeight);
      return {
        def: sym,
        value: stats.symbolValues[sym.id],
        pct: totalWeight > 0 ? (w / totalWeight) * 100 : 0,
        isBlessed: stats.canChooseBlessedSymbol && stats.blessedSymbol === sym.id,
      };
    });
  }, [stats]);

  // ── Corner Pattern Summary Cells (for post-spin summary state) ──
  const summaryPatternCells = useMemo(() => {
    if (isSpinning || !lastResult) return [] as PatternCoord[];
    if (activeMatch) return activeMatch.cells;
    if (lastResult.triggered666) {
      return [
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 1, col: 3 },
      ];
    }
    if (lastResult.matches.length > 0) {
      return lastResult.matches[lastResult.matches.length - 1].cells;
    }
    return [] as PatternCoord[];
  }, [isSpinning, lastResult, activeMatch]);

  // ── Reusable Hologram Contents (memoized so hover portals don't reallocate trees every frame) ──
  const crtPatternsBoardHolo = useMemo(
    () => (
      <div className="crt-dither-board rounded-lg p-2.5 border border-cyan-400/35">
        <div className="flex items-center justify-between text-[10px] font-pixel text-rose-400/90 border-b border-cyan-400/20 pb-1 mb-1.5">
          <span>{stats.fourHorsemenActive ? 'L-ONLY' : '666'}</span>
          <span className="text-cyan-200 tracking-wider">
            {stats.fourHorsemenActive ? '- CHỮ L TỨ MÃ -' : '- PATTERNS -'}
          </span>
          <span>{stats.fourHorsemenActive ? 'L-ONLY' : '666'}</span>
        </div>
        {stats.fourHorsemenActive && (
          <div className="mb-1.5 rounded border border-rose-500/40 bg-rose-950/40 px-2 py-1 text-[10px] font-semibold text-rose-200">
            Tứ Mã đang kích hoạt: Chỉ tính 3 mẫu Chữ L · 14 mẫu thường bị vô hiệu hóa.
          </div>
        )}
        <div className="space-y-1 max-h-[300px] overflow-hidden">
          {(stats.fourHorsemenActive
            ? PATTERN_DISPLAY_LIST.filter((p) => isLShapePattern(p.id))
            : PATTERN_DISPLAY_LIST.filter((p) => !isLShapePattern(p.id)).slice(0, 11)
          ).map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 min-w-0">
                <MiniPatternMatrix cells={p.previewCells} />
                <span className="font-mono-num font-bold text-slate-200 truncate">
                  {p.code}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono-num font-bold text-amber-300 shrink-0">
                <CoinPhiIcon className="h-3 w-3" />
                <span>×{(stats.patternValues[p.id] ?? p.baseValue).toFixed(1)}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-1.5 border-t border-cyan-400/20 flex items-center justify-between text-[11px]">
          <span className="font-display font-bold text-cyan-300 uppercase tracking-wider">
            Hệ Số Mẫu Hình
          </span>
          <span className="inline-flex items-center gap-1 font-pixel text-xs text-amber-300">
            <CoinPhiIcon className="h-3.5 w-3.5" />
            <span>×{stats.patternMult.toFixed(2)}</span>
          </span>
        </div>
      </div>
    ),
    [stats.fourHorsemenActive, stats.patternValues, stats.patternMult],
  );

  const crtSymbolsBoardHolo = useMemo(
    () => (
      <div className="crt-dither-board rounded-lg p-2.5 border border-cyan-400/35">
        <div className="flex items-center justify-between text-[10px] font-pixel text-rose-400/90 border-b border-cyan-400/20 pb-1 mb-1.5">
          <span>666</span>
          <span className="text-cyan-200 tracking-wider">- SYMBOLS -</span>
          <span>666</span>
        </div>
        <div className="space-y-1.5">
          {symbolOddsList.map(({ def, value, pct, isBlessed }) => (
            <div key={def.id} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <SymbolSvg symbolId={def.id} className="h-5 w-5 shrink-0" />
                <span className={`font-medium truncate ${isBlessed ? 'text-fuchsia-300 font-bold' : 'text-slate-200'}`}>
                  {def.shortName}
                  {isBlessed ? ' ✦' : ''}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono-num shrink-0">
                <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                  <CoinPhiIcon className="h-3 w-3" />
                  {value}
                </span>
                <span className="inline-flex items-center gap-1 text-orange-300 w-[56px] justify-end">
                  <PixelDiceIcon className="h-3.5 w-3.5" />
                  {pct.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-1.5 border-t border-cyan-400/20 flex items-center justify-between text-[11px]">
          <span className="font-display font-bold text-cyan-300 uppercase tracking-wider">
            Hệ Số Ký Hiệu
          </span>
          <span className="inline-flex items-center gap-1 font-pixel text-xs text-amber-300">
            <CoinPhiIcon className="h-3.5 w-3.5" />
            <span>×{stats.symbolMult.toFixed(2)}</span>
          </span>
        </div>
      </div>
    ),
    [symbolOddsList, stats.symbolMult],
  );

  const pack3Hologram = useMemo(
    () => (
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-cyan-400/25 pb-1.5">
          <span className="font-display font-bold text-cyan-200 uppercase tracking-wide">
            Gói Quay Nhanh [3]
          </span>
          <span className="font-pixel text-[11px] text-emerald-300">+2T</span>
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono-num">
          <div className="rounded bg-black/35 px-2 py-1.5 border border-cyan-400/20">
            <div className="text-[10px] text-slate-400">Số lượt</div>
            <div className="text-sm font-bold text-white">
              {3 + stats.bonusSpinsPerRound} lượt
            </div>
            {stats.bonusSpinsPerRound > 0 && (
              <div className="text-[10px] text-cyan-300">(3 + {stats.bonusSpinsPerRound} thưởng)</div>
            )}
          </div>
          <div className="rounded bg-black/35 px-2 py-1.5 border border-cyan-400/20">
            <div className="text-[10px] text-slate-400">Phí khởi động</div>
            <div className={`text-sm font-bold ${canAfford3 ? 'text-amber-300' : 'text-rose-400'}`}>
              {formatMoney(deadlineConfig.cost3Spins)} Φ
            </div>
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-300">
          Nhận ngay <strong className="text-emerald-300">+2 Ticket</strong> khi bắt đầu hiệp.
        </p>
        <div className="flex items-center justify-between text-[10px] text-cyan-300/90 border-t border-cyan-400/15 pt-1.5">
          <span>Hiệp còn lại: {Math.max(0, 3 - roundsUsed)}/3</span>
          <span>
            {roundInProgress
              ? 'Đang trong hiệp quay'
              : canAfford3
                ? 'Nhấn phím [3] để mua'
                : 'Không đủ Xu'}
          </span>
        </div>
      </div>
    ),
    [stats.bonusSpinsPerRound, canAfford3, deadlineConfig.cost3Spins, roundsUsed, roundInProgress],
  );

  const pack7Hologram = useMemo(
    () => (
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-amber-400/25 pb-1.5">
          <span className="font-display font-bold text-amber-200 uppercase tracking-wide">
            Gói Quay Sâu [7]
          </span>
          <span className="font-pixel text-[11px] text-emerald-300">+1T</span>
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono-num">
          <div className="rounded bg-black/35 px-2 py-1.5 border border-amber-400/20">
            <div className="text-[10px] text-slate-400">Số lượt</div>
            <div className="text-sm font-bold text-amber-100">
              {7 + stats.bonusSpinsPerRound} lượt
            </div>
            {stats.bonusSpinsPerRound > 0 && (
              <div className="text-[10px] text-amber-300">(7 + {stats.bonusSpinsPerRound} thưởng)</div>
            )}
          </div>
          <div className="rounded bg-black/35 px-2 py-1.5 border border-amber-400/20">
            <div className="text-[10px] text-slate-400">Phí khởi động</div>
            <div className={`text-sm font-bold ${canAfford7 ? 'text-amber-300' : 'text-rose-400'}`}>
              {formatMoney(deadlineConfig.cost7Spins)} Φ
            </div>
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-300">
          Nhận ngay <strong className="text-emerald-300">+1 Ticket</strong> với nhiều lượt quay hơn trong hiệp.
        </p>
        <div className="flex items-center justify-between text-[10px] text-amber-300/90 border-t border-amber-400/15 pt-1.5">
          <span>Hiệp còn lại: {Math.max(0, 3 - roundsUsed)}/3</span>
          <span>
            {roundInProgress
              ? 'Đang trong hiệp quay'
              : canAfford7
                ? 'Nhấn phím [7] để mua'
                : 'Không đủ Xu'}
          </span>
        </div>
      </div>
    ),
    [stats.bonusSpinsPerRound, canAfford7, deadlineConfig.cost7Spins, roundsUsed, roundInProgress],
  );

  const redButtonHologram = useMemo(
    () => (
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-rose-400/25 pb-1.5">
          <span className="font-display font-bold text-rose-200 uppercase tracking-wide">
            Công Tắc Nút Đỏ (R)
          </span>
          <span className="font-mono-num text-[11px] font-bold text-rose-300">
            {redButtonReadyCount}/{redButtonTotalCount} sẵn sàng
          </span>
        </div>
        {stats.redButtonSealed ? (
          <p className="text-[11px] text-rose-300 font-semibold">
            Boss đang phong ấn Nút Đỏ trong toàn bộ Kỳ Hạn này.
          </p>
        ) : redButtonDetails.length === 0 ? (
          <p className="text-[11px] text-slate-300">
            Chưa trang bị Bùa có kỹ năng Nút Đỏ.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
            {redButtonDetails.map((item) => {
              const ready = item.energy > 0;
              return (
                <div
                  key={item.uid}
                  className="rounded bg-black/40 px-2 py-1.5 border border-rose-400/20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-rose-100 truncate">
                      {item.name}
                    </span>
                    <span
                      className={`font-mono-num text-[10px] font-bold shrink-0 ${
                        ready ? 'text-emerald-300' : 'text-slate-400'
                      }`}
                    >
                      {item.energy}/{item.maxEnergy}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] leading-snug text-slate-300">
                    {item.effectText}
                  </p>
                </div>
              );
            })}
          </div>
        )}
        {stats.clockworkRedButtonBonus > 0 && (
          <div className="rounded bg-amber-950/55 border border-amber-400/40 px-2 py-1 text-[10px] font-mono-num text-amber-200">
            Cơ Giới: Mỗi lần bấm Nút Đỏ cộng{' '}
            <strong className="text-amber-300">
              +{Math.round(stats.clockworkRedButtonBonus * 100)}%
            </strong>{' '}
            thưởng cuối phần còn lại của Hiệp
            {stats.clockworkActiveRedButtonMult > 1 && (
              <span className="text-emerald-300 font-bold">
                {' '}· Đang kích ×{stats.clockworkActiveRedButtonMult.toFixed(2)}
              </span>
            )}
          </div>
        )}
        <div className="text-[10px] text-rose-300/85 border-t border-rose-400/15 pt-1">
          {redButtonUsedThisRound
            ? 'Đã kích hoạt trong hiệp này — hồi lại ở hiệp kế tiếp.'
            : !roundInProgress
              ? 'Chọn gói [3] hoặc [7] trước khi kích hoạt.'
              : 'Kích hoạt cùng lúc mọi Bùa Nút Đỏ còn năng lượng (1 lần/hiệp).'}
        </div>
      </div>
    ),
    [
      redButtonReadyCount,
      redButtonTotalCount,
      stats.redButtonSealed,
      stats.clockworkRedButtonBonus,
      stats.clockworkActiveRedButtonMult,
      redButtonDetails,
      redButtonUsedThisRound,
      roundInProgress,
    ],
  );

  const leverHologram = useMemo(
    () => (
      <div className="space-y-1.5 text-xs">
        <div className="font-display font-bold text-cyan-200 uppercase">
          Cần Gạt Cơ Khí 3D
        </div>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          {canSpinNow
            ? `Kéo cần xuống hoặc bấm trực tiếp để quay trục 3×5 (còn ${spinsLeft} lượt). Hỗ trợ phím Space.`
            : isSpinning
              ? 'Trục quay đang vận hành...'
              : isWaitingScore
                ? 'Đang chờ tính điểm...'
                : 'Chọn nút [3] hoặc [7] bên dưới để nạp lượt, sau đó gạt cần để quay.'}
        </p>
      </div>
    ),
    [canSpinNow, spinsLeft, isSpinning, isWaitingScore],
  );

  // Lever swing geometry: swings cleanly from -32deg (upright) to +48deg (pulled down)
  const leverAngleDeg = -32 + leverPull * 80;

  const redButtonEnabled =
    roundInProgress &&
    !stats.redButtonSealed &&
    redButtonReadyCount > 0 &&
    !redButtonUsedThisRound &&
    !isSpinBusy;

  const isDebtBarPenalty =
    is666Strike &&
    !lastResult?.reversed666 &&
    (lastResult?.sixSixSixCoinDelta ?? 0) < 0;

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-1.5 sm:gap-2">
      {/* ── Top Cyber Debt & Boss Header Bar ── */}
      <div className="shrink-0 rounded-2xl border-2 border-cyan-400/35 bg-gradient-to-b from-[#0F1E30]/98 via-[#0A1422]/95 to-[#060B14]/95 px-3.5 sm:px-4 py-2 sm:py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_22px_rgba(34,211,238,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
            <span className="font-display text-base sm:text-xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-cyan-300 drop-shadow-[0_2px_12px_rgba(251,191,36,0.35)] whitespace-nowrap">
              Kỳ Hạn {deadlineConfig.deadline}
            </span>
            <span className="rounded-lg border border-cyan-400/40 bg-cyan-950/70 px-2 py-0.5 text-[11px] sm:text-xs font-mono-num font-bold text-cyan-200 shadow-sm whitespace-nowrap">
              Hiệp {Math.min(3, roundsUsed)}/3
              <span className="text-cyan-400/75 font-normal ml-1">
                {roundInProgress
                  ? '(Đang quay)'
                  : roundsUsed < 3
                    ? `(Còn ${3 - roundsUsed})`
                    : '(Hết hiệp)'}
              </span>
            </span>

            {activeBoss && (
              <>
                <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
                <HologramAnchor
                  placement="bottom"
                  tone="crimson"
                  widthClass="w-80"
                  content={
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2.5 border-b border-rose-400/25 pb-2">
                        <BossPixelAvatar
                          bossId={activeBoss.id}
                          accentHex={activeBoss.accentHex}
                          sizeClass="h-12 w-12"
                          framed
                          label={activeBoss.name}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-display font-bold text-rose-200 truncate">
                            Boss {activeBoss.index}/{TOTAL_BOSSES}: {activeBoss.name}
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px]">
                            <span className="italic text-rose-300/90 truncate">{activeBoss.title}</span>
                            <span className="font-mono-num text-amber-300 shrink-0">
                              +{activeBoss.rewardTickets}T · +{activeBoss.rewardXp}XP
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-200">
                        {activeBoss.mechanicSummary}
                      </p>
                    </div>
                  }
                >
                  <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-rose-500/50 bg-rose-950/60 px-2 py-0.5 text-[11px] font-bold text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.35)] animate-pulse cursor-help whitespace-nowrap">
                    <BossPixelAvatar
                      bossId={activeBoss.id}
                      accentHex={activeBoss.accentHex}
                      sizeClass="h-4 w-4"
                    />
                    <span>
                      Boss {activeBoss.index}: {activeBoss.name}
                    </span>
                  </span>
                </HologramAnchor>
              </>
            )}

            {nextBoss && (
              <HologramAnchor
                placement="bottom"
                tone="amber"
                widthClass="w-80"
                content={
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2.5 border-b border-amber-400/25 pb-2">
                      <BossPixelAvatar
                        bossId={nextBoss.id}
                        accentHex={nextBoss.accentHex}
                        sizeClass="h-12 w-12"
                        framed
                        label={nextBoss.name}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-amber-200 truncate">
                          Kế tiếp · Boss {nextBoss.index}/{TOTAL_BOSSES}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-amber-100 font-semibold truncate">{nextBoss.name}</span>
                          <span className="font-mono-num text-emerald-300 shrink-0">
                            KH {nextBoss.deadline}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      {nextBoss.mechanicSummary}
                    </p>
                  </div>
                }
              >
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/45 px-2 py-0.5 text-[11px] font-semibold text-amber-200/90 cursor-help whitespace-nowrap">
                  <BossPixelAvatar
                    bossId={nextBoss.id}
                    accentHex={nextBoss.accentHex}
                    sizeClass="h-3.5 w-3.5"
                  />
                  <span className="hidden xl:inline text-amber-400/80">Sắp tới:</span>
                  <span className="truncate max-w-[130px] font-bold">{nextBoss.name}</span>
                </span>
              </HologramAnchor>
            )}
          </div>

          {/* Retro-CRT Hover Hologram Boards & Fast Toggle */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <HologramAnchor
              placement="bottom"
              tone="cyan"
              widthClass="w-72"
              content={crtPatternsBoardHolo}
            >
              <button
                type="button"
                onClick={onOpenPatterns}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0 ${
                  stats.fourHorsemenActive
                    ? 'border-rose-400/65 bg-[#221018] text-rose-200 hover:border-rose-300 hover:bg-[#2F1420] hover:text-white'
                    : 'border-cyan-400/40 bg-[#0F1E32] text-cyan-300 hover:border-cyan-300 hover:bg-[#162B46] hover:text-cyan-100'
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
                <span>{stats.fourHorsemenActive ? 'CHỮ L (P)' : 'PATTERNS (P)'}</span>
              </button>
            </HologramAnchor>

            <HologramAnchor
              placement="bottom"
              tone="amber"
              widthClass="w-72"
              content={crtSymbolsBoardHolo}
            >
              <button
                type="button"
                onClick={onOpenPatterns}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-[#1A160F] px-2 py-1 text-[11px] font-bold text-amber-300 hover:border-amber-300 hover:bg-[#282115] hover:text-amber-100 transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>SYMBOLS</span>
              </button>
            </HologramAnchor>

            <button
              type="button"
              onClick={onToggleFastMode}
              title="Đổi tốc độ quay: Thường → Nhanh → Siêu Tốc"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0 ${
                spinSpeed === 'turbo'
                  ? 'border-amber-300/80 bg-gradient-to-r from-amber-950/80 to-cyan-950/80 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                  : fastMode
                    ? 'border-emerald-400/60 bg-emerald-950/65 text-emerald-200'
                    : 'border-slate-700 bg-[#0F1724] text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>
                {spinSpeed === 'turbo'
                  ? 'Siêu Tốc'
                  : fastMode
                    ? 'Nhanh'
                    : 'Thường'}
              </span>
            </button>
          </div>
        </div>

        {/* Rebalanced Vital HP + Shield Gauge + 60fps Synchronized Debt Progress Bar */}
        <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
          <HologramAnchor
            placement="bottom"
            tone={shield > 0 ? 'cyan' : 'crimson'}
            widthClass="w-80"
            content={
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between border-b border-rose-400/25 pb-1">
                  <span className="font-display font-bold text-rose-200">
                    Sinh Lực: {hp}/{maxHp}
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-cyan-300">
                    Khiên: {shield}/{stats.maxShield}
                  </span>
                </div>

                {(stats.shieldPerDeadline > 0 ||
                  stats.shieldPerRound > 0 ||
                  stats.healOnPayoff > 0 ||
                  stats.hpDamageReduction > 0) && (
                  <div className="rounded-lg border border-cyan-400/30 bg-cyan-950/35 px-2.5 py-1.5 text-[10px] font-mono-num text-cyan-200 space-y-0.5">
                    {stats.shieldPerDeadline > 0 && (
                      <div>· Tạo +{stats.shieldPerDeadline} Khiên mỗi Kỳ hạn mới</div>
                    )}
                    {stats.shieldPerRound > 0 && (
                      <div>· Tạo +{stats.shieldPerRound} Khiên khi kết thúc Hiệp</div>
                    )}
                    {stats.healOnPayoff > 0 && (
                      <div className="text-emerald-300">· Hồi +{stats.healOnPayoff} Máu mỗi lần trả nợ</div>
                    )}
                    {stats.hpDamageReduction > 0 && (
                      <div>· Giảm {Math.round(stats.hpDamageReduction * 100)}% sát thương 6-6-6 &amp; Phạt Nợ</div>
                    )}
                  </div>
                )}

                {(stats.aegisCurrentHpBonusSym > 0 || stats.aegisCurrentHpBonusPat > 0) && (
                  <div className="rounded border border-cyan-400/35 bg-[#091826] px-2 py-1 text-[10px] font-mono-num text-cyan-200">
                    <strong>Thánh Giáp</strong> (từ {hp} Máu):{' '}
                    <span className="text-emerald-300">
                      +{stats.aegisCurrentHpBonusSym.toFixed(2)}× Ký hiệu · +{stats.aegisCurrentHpBonusPat.toFixed(2)}× Mẫu hình
                    </span>
                  </div>
                )}

                {(stats.bloodfuryMissingHpBonusSym > 0 || stats.bloodfuryMissingHpBonusPat > 0) && (
                  <div className="rounded border border-rose-500/40 bg-[#220912] px-2 py-1 text-[10px] font-mono-num text-rose-200">
                    <strong>Cuồng Huyết</strong> (mất {stats.missingHp} Máu):{' '}
                    <span className="text-amber-300">
                      +{stats.bloodfuryMissingHpBonusSym.toFixed(2)}× Ký hiệu · +{stats.bloodfuryMissingHpBonusPat.toFixed(2)}× Mẫu hình
                    </span>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-slate-200">
                  · <strong>Thiếu nợ cuối kỳ:</strong> Trừ % Máu theo % nợ còn thiếu.
                </p>
                <p className="text-[11px] leading-relaxed text-slate-200">
                  · <strong>6-6-6:</strong> Mất <strong className="text-rose-300">{stats.sixSixSixHpDamage} Máu</strong>{' '}
                  <span className="text-slate-400">({SIX_SIX_SIX_HP_DAMAGE} + ⌊Kỳ hạn/2⌋{stats.hpDamageReduction > 0 ? `, đã giảm ${Math.round(stats.hpDamageReduction * 100)}%` : ''})</span>. <strong>Khiên</strong> hấp thụ sát thương trước.
                </p>
                {unpaidPenalty.missingDebt > 0 ? (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-2.5 py-1.5 font-mono-num text-[11px] text-rose-200">
                    Thiếu {formatMoney(unpaidPenalty.missingDebt)} Φ ({unpaidPenalty.missingPercentLabel} nợ) →{' '}
                    {unpaidPenalty.shieldAbsorbed > 0 && (
                      <span className="text-cyan-300">Khiên chặn {unpaidPenalty.shieldAbsorbed} · </span>
                    )}
                    <strong className="text-white">-{unpaidPenalty.hpLoss} Máu</strong> (còn {unpaidPenalty.remainingHp}/{maxHp})
                  </div>
                ) : (
                  <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/50 px-2.5 py-1.5 font-mono-num text-[11px] text-emerald-200">
                    Đã đủ 100% Xu trả nợ kỳ hạn này (0 sát thương Máu).
                  </div>
                )}
              </div>
            }
          >
            <div className="w-full sm:w-[225px] xl:w-[248px] shrink-0 cursor-help">
              <AnimatedHpBar
                hp={hp}
                maxHp={maxHp}
                shield={shield}
                maxShield={stats.maxShield}
                hpDamageFx={hpDamageFx}
                incomingPenalty={unpaidPenalty}
                showDebtForecast={isOutOfRounds && !canPayDebt}
                bloodfuryActive={stats.bloodfuryTier > 0}
              />
            </div>
          </HologramAnchor>

          <div className="flex flex-1 min-w-0 items-center gap-3">
            <AnimatedDebtBar
              targetCoins={visualTotalCoins}
              debt={deadlineConfig.debt}
              deadline={deadlineConfig.deadline}
              fastMode={fastMode}
              isPenalty={isDebtBarPenalty}
              emergencyCreditUses={emergencyCreditUses}
              pulseSeq={debtPulseSeqRef.current}
            />

            {needsAtLeastOneRound && (
              <span
                className="rounded-lg border border-amber-400/40 bg-amber-950/60 px-3 py-1.5 text-xs font-semibold text-amber-200 whitespace-nowrap shrink-0 shadow-sm"
                title="Mỗi Kỳ hạn bắt buộc phải quay tối thiểu 1 hiệp trước khi trả nợ."
              >
                Quay ít nhất 1 hiệp để trả nợ
              </span>
            )}

            {canPayDebt && (
              <HologramAnchor
                placement="bottom"
                tone="emerald"
                widthClass="w-72"
                content={
                  <div className="space-y-1 text-xs">
                    <div className="font-display font-bold text-emerald-200">
                      Xác Nhận Trả Nợ Kỳ Hạn {deadlineConfig.deadline}
                    </div>
                    <div className="font-mono-num text-[11px] text-slate-200">
                      Trừ nợ: <strong className="text-rose-300">-{formatMoney(deadlineConfig.debt)} Φ</strong>
                    </div>
                    <div className="font-mono-num text-[11px] text-slate-200">
                      Còn lại: <strong className="text-amber-300">{formatMoney(coins - deadlineConfig.debt)} Φ</strong>
                    </div>
                    <div className="font-mono-num text-[11px] text-cyan-300">
                      Trần Két mang sang kỳ sau:{' '}
                      <strong>{Math.round(effectiveVaultRatio * 100)}% Nợ kế</strong>
                      {earlyVaultBonus > 0 && (
                        <span className="text-amber-300">
                          {' '}
                          (+{Math.round(earlyVaultBonus * 100)}% sớm)
                        </span>
                      )}
                    </div>
                    <div className="font-mono-num text-[11px] text-emerald-300 font-bold">
                      {earlyPayoffTickets > 0
                        ? `Thưởng trả sớm: +${earlyPayoffTickets} Ticket`
                        : 'Hết 3 hiệp: 0 Ticket'}
                    </div>
                  </div>
                }
              >
                <button
                  type="button"
                  onClick={onPayDebt}
                  className="rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-[#04140D] shadow-[0_0_20px_rgba(52,211,153,0.45)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  Trả Nợ (+{earlyPayoffTickets}T)
                </button>
              </HologramAnchor>
            )}
          </div>
        </div>

        {/* Active Boss Mechanic Strip */}
        {activeBoss && (
          <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-rose-950/35 px-2.5 py-1 text-[11px] text-rose-200 border border-rose-500/30">
            <BossPixelAvatar
              bossId={activeBoss.id}
              accentHex={activeBoss.accentHex}
              sizeClass="h-6 w-6"
              framed
              label={activeBoss.name}
            />
            <span className="min-w-0 leading-snug">
              <strong className="text-rose-300">{activeBoss.name}:</strong>{' '}
              {activeBoss.mechanicSummary}
              {(activeBoss.modifierType === 'rotating_sovereign' ||
                activeBoss.modifierType === 'eclipse_sovereign' ||
                activeBoss.modifierType === 'moving_chains' ||
                activeBoss.modifierType === 'overload_pulse') && (
                <span className="ml-1.5 text-amber-300 font-semibold">
                  (Hiệp {Math.max(1, Math.min(3, currentRound))})
                </span>
              )}
              {activeBoss.modifierType === 'dice_chaos' &&
                lastResult?.bossChaosRoll !== undefined &&
                lastResult?.bossChaosMultiplier !== undefined && (
                  <span
                    className={`ml-1.5 font-mono-num font-bold ${
                      lastResult.bossChaosMultiplier > 1
                        ? 'text-emerald-300'
                        : lastResult.bossChaosMultiplier < 1
                          ? 'text-rose-300'
                          : 'text-amber-200'
                    }`}
                  >
                    [Xúc Xắc Boss: {lastResult.bossChaosRoll} → ×{lastResult.bossChaosMultiplier.toFixed(2)}]
                  </span>
                )}
            </span>
          </div>
        )}

        {/* Active Four Horsemen (Tứ Mã) L-Only Mode Strip */}
        {stats.fourHorsemenActive && (
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-300/35 bg-[#121826]/90 px-2.5 py-1 text-[11px] text-slate-200">
            <span className="leading-snug">
              <strong className="text-slate-100">Tứ Mã ({stats.fourHorsemenTier}/4):</strong>{' '}
              Chỉ tính tiền với <strong className="text-amber-300">3 Mẫu Hình Chữ L</strong> — toàn bộ 14 mẫu hình thường đang bị vô hiệu hóa.
            </span>
            <span className="font-mono-num text-[10px] font-bold text-amber-300 whitespace-nowrap">
              L-3 ×{stats.patternValues.l_corner.toFixed(1)} · L-4 ×{stats.patternValues.l_small.toFixed(1)} · L-5 ×{stats.patternValues.l_grand.toFixed(1)}
            </span>
          </div>
        )}
      </div>

      {/* ── 3D CYBERPUNK SLOT MACHINE CABINET + RIGHT PULLABLE LEVER ── */}
      <div
        className={`slot-3d-stage relative min-h-0 flex-1 flex items-stretch justify-center ${
          featuredDeityDef ? 'px-2 sm:px-14 pt-2' : 'pr-0 sm:pr-14'
        }`}
      >
        <div
          className={`slot-3d-cabinet relative min-h-0 flex-1 flex flex-col justify-between rounded-2xl border-2 p-2.5 sm:p-3 transition-colors ${
            is666Strike && !lastResult?.reversed666
              ? 'border-rose-500 shadow-[0_0_38px_rgba(244,63,94,0.45),0_26px_54px_rgba(0,0,0,0.85)]'
              : isJackpotAuraActive
                ? 'border-amber-300 shadow-[0_0_62px_rgba(250,204,21,0.75),0_0_110px_rgba(244,63,94,0.38),0_26px_54px_rgba(0,0,0,0.88)]'
                : featuredDeityDef
                  ? ''
                  : 'border-cyan-400/50'
          } ${shakeMachine ? 'animate-machine-shake' : ''}`}
          style={
            featuredDeityDef &&
            !(is666Strike && !lastResult?.reversed666) &&
            !isJackpotAuraActive
              ? {
                  borderColor: `${featuredDeityDef.accentHex}CC`,
                  boxShadow: `0 0 38px ${featuredDeityDef.accentHex}44, 0 26px 54px rgba(0,0,0,0.85)`,
                }
              : undefined
          }
        >
          {/* Radiant Jackpot Aura Surrounding the Entire Slot Machine */}
          {isJackpotAuraActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3.5 sm:-inset-5 z-0 rounded-[26px] animate-jackpot-aura"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(250,204,21,0.36) 0%, rgba(244,63,94,0.22) 52%, rgba(34,211,238,0.12) 78%, transparent 100%)',
                boxShadow:
                  '0 0 58px rgba(250,204,21,0.68), 0 0 96px rgba(244,63,94,0.38), inset 0 0 36px rgba(254,240,138,0.45)',
                border: '2px solid rgba(253,224,71,0.75)',
              }}
            />
          )}

          {/* Near-Death (<30% HP) / Active Bloodfury (<=40% HP) Heartbeat Crimson Corner Vignette */}
          {hp > 0 &&
            maxHp > 0 &&
            (hp / maxHp <= 0.3 || (stats.bloodfuryTier > 0 && hp / maxHp <= 0.4)) && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-2xl animate-critical-heartbeat"
                style={{
                  background:
                    'radial-gradient(ellipse at center, transparent 58%, rgba(225,29,72,0.24) 84%, rgba(190,18,60,0.48) 100%)',
                  boxShadow: 'inset 0 0 28px rgba(244,63,94,0.45)',
                }}
              />
            )}

          {/* ── 60fps Articulated Vector Deity Hands embracing left & right cabinet flanks ── */}
          {featuredDeity && (
            <DeityHandsOverlay
              traitId={featuredDeity}
              surgeSeq={deitySurgeSeq}
              emergeKey={deityEmergeKey}
            />
          )}

          {/* ── Centered Divine Crest Switcher between the 2 gripping hands ── */}
          {featuredDeityDef && (
            <div className="pointer-events-auto absolute -top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 max-w-[66%]">
              <HologramAnchor
                placement="bottom"
                tone="amber"
                widthClass="w-80"
                content={
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-amber-400/25 pb-1">
                      <span
                        className="font-display font-bold"
                        style={{ color: featuredDeityDef.accentHex }}
                      >
                        {featuredDeityDef.name}
                      </span>
                      <span className="font-mono-num text-[10px] font-bold text-emerald-300">
                        {(featuredDeityDef.traitBonus ?? 2) > 0
                          ? `+${featuredDeityDef.traitBonus ?? 2} mốc Tộc`
                          : 'Phá trần Lv.20'}
                      </span>
                    </div>
                    <div className="text-[11px] italic text-slate-300">
                      {featuredDeityDef.title}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      <strong className="text-amber-200">{featuredDeityDef.powerName}:</strong>{' '}
                      {featuredDeityDef.powerSummary}
                    </p>
                    <p className="text-[10px] text-cyan-300 border-t border-white/10 pt-1">
                      {(featuredDeityDef.traitBonus ?? 2) > 0
                        ? `Thần hộ mệnh duy nhất của ván này — cộng +${featuredDeityDef.traitBonus ?? 2} mốc Tộc và kích hoạt quyền năng mỗi lượt quay.`
                        : 'Thần hộ mệnh duy nhất của ván này — phá trần cấp Thần Thú lên Lv.20 và kích hoạt quyền năng mỗi lượt quay.'}
                    </p>
                  </div>
                }
              >
                <button
                  type="button"
                  onClick={onOpenDeitiesCodex}
                  className="inline-flex items-center gap-1.5 rounded-md border bg-[#070B13]/95 px-2.5 py-0.5 text-[11px] font-bold shadow-[0_4px_14px_rgba(0,0,0,0.85)] cursor-pointer whitespace-nowrap transition-transform hover:scale-[1.03]"
                  style={{
                    borderColor: `${featuredDeityDef.accentHex}AA`,
                    color: featuredDeityDef.accentHex,
                  }}
                >
                  <Crown className="h-3 w-3 shrink-0" />
                  <span className="font-display tracking-wide">{featuredDeityDef.name}</span>
                  <span className="font-mono-num text-[10px] text-amber-200/90">
                    {(featuredDeityDef.traitBonus ?? 2) > 0
                      ? `+${featuredDeityDef.traitBonus ?? 2}`
                      : 'Lv20'}
                  </span>
                </button>
              </HologramAnchor>

              {unlockedDeities.length > 1 && onSelectFeaturedDeity && (
                <div className="hidden sm:flex items-center gap-1 rounded-md border border-white/15 bg-[#070B13]/92 px-1 py-0.5 shadow-md">
                  {unlockedDeities.map((tid) => {
                    const d = DEITIES[tid];
                    const selected = tid === featuredDeity;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onSelectFeaturedDeity(tid)}
                        title={`Hiển thị đôi tay ${d.name} (${d.title})`}
                        className={`h-4 px-1.5 rounded text-[9px] font-mono-num font-bold transition-colors cursor-pointer ${
                          selected
                            ? 'text-[#06090F]'
                            : 'text-slate-300 hover:text-white bg-white/5'
                        }`}
                        style={
                          selected
                            ? { backgroundColor: d.accentHex }
                            : undefined
                        }
                      >
                        {d.name.slice(0, 3).toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Cabinet Top Neon Accent Bevel & Digital LED Payout Marquee */}
          <div className="mb-1.5 shrink-0 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-cyan-400/30 bg-[#050912] px-3 sm:px-4 py-1.5 sm:py-2 shadow-[inset_0_3px_16px_rgba(0,0,0,0.95)]">
            <div className="flex items-center gap-3">
              {/* Enhanced prominent Coin Counter Box — illuminates & merges total at exact final beat */}
              <div
                className={`relative flex items-center gap-2 rounded-xl border-2 px-3.5 sm:px-4 py-1.5 sm:py-2 transition-all duration-300 ${
                  ledgerFlash
                    ? 'border-amber-300 bg-amber-500/30 shadow-[0_0_32px_rgba(251,191,36,0.9),inset_0_0_16px_rgba(251,191,36,0.5)] animate-ledger-flash ring-2 ring-amber-300/75'
                    : is666Strike && !lastResult?.reversed666
                      ? 'border-rose-500/80 bg-rose-950/60 shadow-[0_0_22px_rgba(244,63,94,0.7)]'
                      : activeMatch
                        ? 'border-amber-400/80 bg-[#161208] shadow-[0_0_20px_rgba(251,191,36,0.5)]'
                        : 'border-cyan-400/45 bg-[#09111E] shadow-[inset_0_2px_8px_rgba(0,0,0,0.85),0_0_14px_rgba(34,211,238,0.22)]'
                }`}
              >
                {ledgerFlash && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400/25 via-white/40 to-amber-400/25 animate-pulse"
                  />
                )}
                <AnimatedLedger
                  target={targetLedger}
                  fastMode={fastMode}
                  resetToZeroKey={scoringResetKeyRef.current}
                  is666Error={false}
                  className={`font-pixel text-xl sm:text-2xl lg:text-3xl tracking-wider select-none ${
                    is666Strike && !lastResult?.reversed666
                      ? 'text-rose-400 drop-shadow-[0_0_12px_rgba(244,63,94,0.9)]'
                      : activeMatch || ledgerFlash
                        ? 'text-amber-300 drop-shadow-[0_0_16px_rgba(251,191,36,0.85)]'
                        : 'text-cyan-300 drop-shadow-[0_0_14px_rgba(34,211,238,0.65)]'
                  }`}
                />
                <CoinPhiIcon className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />

                {/* Floating Tax Deduction / Shield Block Feedback Chips beside LED Box */}
                {taxChipFx && (
                  <span
                    key={`led-tax-${taxChipFx.seq}`}
                    className="pointer-events-none absolute -top-3.5 right-0 z-30 inline-flex items-center gap-0.5 rounded-md border border-rose-400/60 bg-[#2A0B14]/95 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.5)] whitespace-nowrap animate-led-float-chip"
                  >
                    -{formatMoney(taxChipFx.amount)} thuế
                  </span>
                )}
                {hpDamageFx && (hpDamageFx.shieldAbsorbed ?? 0) > 0 && (
                  <span
                    key={`led-shield-${hpDamageFx.seq}`}
                    className="pointer-events-none absolute -bottom-3.5 right-0 z-30 inline-flex items-center gap-1 rounded-md border border-cyan-300/75 bg-[#062432]/95 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.6)] whitespace-nowrap animate-led-float-chip"
                  >
                    <Shield className="h-2.5 w-2.5 text-cyan-300 fill-cyan-400/35" />
                    <span>CHẶN {hpDamageFx.shieldAbsorbed}</span>
                  </span>
                )}
              </div>

              {/* Dynamic Label & Subtext synchronized with slot machine state */}
              <div className="flex flex-col text-[11px] sm:text-xs leading-tight">
                <span
                  className={`font-mono-num font-bold uppercase tracking-wider transition-colors duration-200 ${
                    ledgerFlash
                      ? 'text-amber-200'
                      : activeMatch
                        ? 'text-amber-300'
                        : is666Strike && !lastResult?.reversed666
                          ? 'text-rose-400'
                          : 'text-cyan-300/90'
                  }`}
                >
                  {displayLabel}
                </span>
                <span
                  className={`font-mono-num font-semibold transition-colors duration-200 ${
                    ledgerFlash
                      ? 'text-white'
                      : activeMatch
                        ? 'text-amber-100'
                        : 'text-slate-300'
                  }`}
                >
                  {displaySubtext}
                </span>
              </div>
            </div>

            {/* Live Stats Readout */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono-num">
              <span className="text-slate-300">
                Ký hiệu <strong className="text-amber-300">×{stats.symbolMult.toFixed(2)}</strong>
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300">
                Patterns <strong className="text-cyan-300">×{stats.patternMult.toFixed(2)}</strong>
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300">
                May mắn <strong className="text-emerald-300">{Math.round(stats.luck)}</strong>
              </span>
              {stats.endOfRoundInterestRate > 0 && (
                <>
                  <span className="text-slate-600">·</span>
                  <span
                    className="text-teal-300"
                    title={`Lãi suất cuối hiệp trên Xu giữ lại (tối đa ${formatMoney(stats.endOfRoundInterestCap)} Φ)`}
                  >
                    Lãi <strong>{(stats.endOfRoundInterestRate * 100).toFixed(1).replace(/\.0$/, '')}%</strong>
                  </span>
                </>
              )}
              {deadlineConfig.deadline >= 10 && (
                <>
                  <span className="text-slate-600">·</span>
                  <span
                    className={`inline-flex items-center gap-0.5 font-bold ${
                      stats.reverse666 ? 'text-emerald-300' : 'text-rose-400'
                    }`}
                    title="Tỉ lệ xuất hiện 6-6-6 tại 3 ô giữa (Hàng 2, Cột 2-4 · Mở khóa từ Kỳ hạn 10)"
                  >
                    <Flame className="h-3 w-3" />
                    {stats.sixChancePercent.toFixed(1)}%
                  </span>
                </>
              )}
              {sixShieldActive && (
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300 border border-sky-400/35">
                  Khiên 6
                </span>
              )}
              {stats.contrabandRoundOverdrive && (
                <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200 border border-cyan-400/40">
                  Quá Tải ×1.25
                </span>
              )}
              {stats.contrabandBossBreaker && (
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200 border border-emerald-400/40">
                  Phá Boss
                </span>
              )}
              {stats.contrabandSilverBullets && (
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 border border-sky-400/40">
                  Đạn Bạc
                </span>
              )}
              {stats.clockworkActiveRedButtonMult > 1.001 && (
                <span
                  className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 border border-amber-400/45"
                  title="Tộc Cơ Giới: Thưởng cuối tăng thêm cho phần còn lại của Hiệp nhờ kích hoạt Nút Đỏ."
                >
                  Cơ Giới ×{stats.clockworkActiveRedButtonMult.toFixed(2)}
                </span>
              )}
              {drySpinStreak > 0 &&
                (stats.ambushBurstPerDry > 0 || stats.ambushLuckPerDry > 0) && (
                  <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-200 border border-blue-400/35">
                    Chờ ×{(1 + drySpinStreak * stats.ambushBurstPerDry).toFixed(2)}
                  </span>
                )}
              {stats.ambushSuppressDiag && (
                <span
                  className="rounded bg-slate-700/60 px-1.5 py-0.5 text-[10px] font-bold text-blue-200 border border-blue-400/35"
                  title="Phục Kích (6)+: Đang tắt mẫu Chéo-3 để dễ tích chuỗi trượt."
                >
                  Tắt Chéo-3
                </span>
              )}
              {stats.canChooseBlessedSymbol && (
                <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200 border border-fuchsia-400/35">
                  ✦ {SYMBOLS[stats.blessedSymbol].shortName}
                </span>
              )}
              {stats.doomsdayDiceTier > 0 && (
                <span
                  className="inline-flex items-center gap-1 rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-200 border border-indigo-400/40"
                  title={`Xúc Xắc Tận Thế: Tung ${stats.doomsdayDiceCount}d6 (mặt tối thiểu ${stats.doomsdayMinFace}${stats.doomsdayExtraCells > 0 ? `, +${stats.doomsdayExtraCells} ô` : ''}) chuyển ô ngoài mẫu hình thành ${SYMBOLS[stats.doomsdayTopSymbol].name}`}
                >
                  <PixelDiceIcon className="h-3 w-3 shrink-0" />
                  <span>
                    {SYMBOLS[stats.doomsdayTopSymbol].shortName}
                    {stats.doomsdayForceMaxRoll ? ' MAX 6' : ''}
                  </span>
                </span>
              )}
              {beastState?.dragonForm === 'water' && (
                <span
                  className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 border border-sky-400/45"
                  title="Bể Thủy Triều (Thủy Long Vương): Miễn nhiễm 100% mất tiền từ 6-6-6 và thuế. Phóng thích kèm hệ số ở lượt quay cuối hiệp."
                >
                  <Waves className="h-3 w-3 text-sky-300 shrink-0" />
                  <span>
                    {formatMoney(beastState.tidalPool)}Φ · {beastState.tidalStacks}T (×
                    {getTidalReleaseMultiplier(beastState.tidalStacks).toFixed(2)})
                  </span>
                </span>
              )}
              {frozenCells.length > 0 && (
                <span
                  className="inline-flex items-center gap-1 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200 border border-cyan-300/45"
                  title="Hàn Băng Long: Các ô đóng băng sẽ giữ nguyên sang lượt quay kế tiếp."
                >
                  <Snowflake className="h-3 w-3 text-cyan-300 shrink-0" />
                  <span>Băng {frozenCells.length}</span>
                </span>
              )}
              {stats.beastOvercapLevels > 0 && beastState?.beastId && (
                <span
                  className="rounded bg-lime-500/20 px-1.5 py-0.5 text-[10px] font-bold text-lime-200 border border-lime-400/45"
                  title={`Feralis-Ω Phá Trần: Thần Thú Lv.${beastState.level} (+${stats.beastOvercapLevels} cấp vượt ngưỡng → ×${stats.beastOvercapFinalMult.toFixed(2)} thưởng cuối)`}
                >
                  Thú Lv.{beastState.level} ×{stats.beastOvercapFinalMult.toFixed(2)}
                </span>
              )}
              {stats.spinTaxRate > 0 && (
                <span className="text-rose-400 font-bold">
                  -{(stats.spinTaxRate * 100).toFixed(1).replace(/\.0$/, '')}%
                </span>
              )}
              <span className="ml-1 rounded-md border border-amber-400/40 bg-amber-500/12 px-2 py-0.5 font-pixel text-xs text-amber-300">
                {roundInProgress ? `${spinsLeft} SPINS` : 'IDLE'}
              </span>
            </div>
          </div>

          {/* ── Recessed 3x5 CRT Reel Cavity + Canvas Particle FX + Center Popups ── */}
          <div
            className={`relative mx-auto my-auto min-h-0 w-full flex-1 flex items-stretch justify-center max-h-[450px] ${
              featuredDeityDef
                ? 'max-w-[660px] xl:max-w-[720px] 2xl:max-w-[820px]'
                : 'max-w-[740px] xl:max-w-[840px] 2xl:max-w-[920px]'
            }`}
          >
            <div
              className={`crt-scanlines relative flex flex-col w-full flex-1 min-h-[260px] lg:min-h-0 rounded-2xl border-2 p-2 sm:p-2.5 transition-colors duration-300 ${
                stats.fourHorsemenActive
                  ? 'border-rose-500/75 ring-1 ring-slate-200/35 bg-[#09070F] shadow-[inset_0_8px_32px_rgba(159,18,57,0.34),inset_0_0_18px_rgba(226,232,240,0.16),0_0_30px_rgba(225,29,72,0.28)]'
                  : 'border-cyan-500/40 bg-[#050910] shadow-[inset_0_8px_32px_rgba(0,0,0,0.95),0_0_28px_rgba(34,211,238,0.15)]'
              }`}
            >
              {stats.fourHorsemenActive && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 right-2.5 z-20 flex items-center gap-1 rounded border border-rose-400/55 bg-[#190A12]/90 px-1.5 py-0.5 font-pixel text-[9px] tracking-widest text-slate-100 shadow-[0_0_10px_rgba(225,29,72,0.45)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                  <span>L-MODE</span>
                  <span className="text-rose-300/90">· CHỈ CHỮ L</span>
                </div>
              )}
              <div className="relative grid flex-1 min-h-0 h-full grid-cols-5 grid-rows-3 gap-1.5 sm:gap-2.5">
                <SlotReelCells
                  grid={grid}
                  isSpinning={isSpinning}
                  settledCols={settledCols}
                  spinFxStage={spinFxStage}
                  activePreEffectIndex={activePreEffectIndex}
                  deitySurgeSeq={deitySurgeSeq}
                  isTransforming={isTransforming}
                  isBeastSkill={isBeastSkill}
                  is666Strike={is666Strike}
                  isDoomsdayActiveNow={isDoomsdayActiveNow}
                  isDoomsdayBadgeRevealed={isDoomsdayBadgeRevealed}
                  beastSkillFx={beastSkillFx}
                  lockedSet={lockedSet}
                  highlightedCells={highlightedCells}
                  scoringStepSeq={scoringStepSeq}
                  isScoringPhase={spinFxStage === 'scoring'}
                  isJackpotMatchNow={isJackpotAuraActive}
                  doomsdayConvertedSet={doomsdayConvertedSet}
                  beastSkillTargetSet={beastSkillTargetSet}
                  blazingSevenSet={blazingSevenSet}
                  frozenCellSet={frozenCellSet}
                  beastEatenSet={beastEatenSet}
                  deityCellFxMap={deityCellFxMap}
                  persistentDeityBadgeMap={persistentDeityBadgeMap}
                  deadline={deadlineConfig.deadline}
                  canChooseBlessedSymbol={stats.canChooseBlessedSymbol}
                  blessedSymbol={stats.blessedSymbol}
                  symbolValues={stats.symbolValues}
                />

                {/* Pre-Scoring Board-Level Deity FX Overlays (render cleanly BEFORE scoring highlights!) */}
                {isTransforming &&
                  (activeDeityEffects.length > 0 || isDoomsdayActiveNow) && (
                    <div
                      key={`deity-board-fx-${deitySurgeSeq}-${activePreEffectIndex}-${spinFxStage === 'pre_glow' ? 'pre' : 'morph'}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-lg"
                    >
                      {activeDeityEffects.map((eff, idx) => {
                        if (eff.affectedCol !== undefined) {
                          return (
                            <div
                              key={`col-beam-${eff.traitId}-${idx}`}
                              className="absolute inset-y-0 animate-deity-beam rounded-md"
                              style={{
                                left: `${(eff.affectedCol / 5) * 100}%`,
                                width: '20%',
                                background: `linear-gradient(180deg, rgba(255,255,255,0.45) 0%, ${eff.accentHex}AA 25%, ${eff.accentHex}55 60%, ${eff.accentHex}99 100%)`,
                                borderLeft: `2px solid #FFFFFF`,
                                borderRight: `2px solid ${eff.accentHex}`,
                                boxShadow: `0 0 26px ${eff.accentHex}`,
                              }}
                            />
                          );
                        }
                        if (eff.animationStyle === 'nyx_slash' && eff.affectedRow !== undefined) {
                          return (
                            <div
                              key={`nyx-slash-${idx}`}
                              className="absolute inset-x-0 flex items-center animate-deity-katana"
                              style={{
                                top: `${(eff.affectedRow / 3) * 100}%`,
                                height: '33.333%',
                              }}
                            >
                              <div
                                className="h-3 w-full rounded-full"
                                style={{
                                  background:
                                    'linear-gradient(90deg, transparent 0%, #FDE047 18%, #FFFFFF 50%, #F43F5E 82%, transparent 100%)',
                                  boxShadow: '0 0 28px #F43F5E, 0 0 12px #FFFFFF',
                                }}
                              />
                            </div>
                          );
                        }
                        if (eff.affectedRow !== undefined) {
                          return (
                            <div
                              key={`row-slash-${eff.traitId}-${idx}`}
                              className="absolute inset-x-0 animate-deity-laser rounded-md"
                              style={{
                                top: `${(eff.affectedRow / 3) * 100}%`,
                                height: '33.333%',
                                background: `linear-gradient(90deg, transparent 0%, ${eff.accentHex}99 25%, #FFFFFFAA 50%, ${eff.accentHex}99 75%, transparent 100%)`,
                                borderTop: `2px solid #FFFFFF`,
                                borderBottom: `2px solid ${eff.accentHex}`,
                              }}
                            />
                          );
                        }
                        if (eff.animationStyle === 'euclid_mirror') {
                          return (
                            <div
                              key={`mirror-laser-${idx}`}
                              className="absolute inset-0 flex flex-col justify-around py-3 animate-deity-laser"
                            >
                              {[0, 1, 2].map((lineIdx) => (
                                <div
                                  key={lineIdx}
                                  className="h-[4px] w-full"
                                  style={{
                                    background: `linear-gradient(90deg, ${eff.accentHex} 0%, #FFFFFF 50%, ${eff.accentHex} 100%)`,
                                    boxShadow: `0 0 18px ${eff.accentHex}, 0 0 8px #FFFFFF`,
                                  }}
                                />
                              ))}
                            </div>
                          );
                        }
                        if (eff.animationStyle === 'seraphiel_beam') {
                          return eff.affectedCells.map((cell, cIdx) => (
                            <div
                              key={`seraph-shaft-${idx}-${cIdx}`}
                              className="absolute top-0 animate-deity-beam"
                              style={{
                                left: `${(cell.col / 5) * 100}%`,
                                width: '20%',
                                height: `${((cell.row + 1) / 3) * 100}%`,
                                background:
                                  'linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(254,240,138,0.62) 32%, rgba(244,114,182,0.45) 75%, transparent 100%)',
                              }}
                            />
                          ));
                        }
                        return null;
                      })}
                    </div>
                  )}

                {/* Large Centrepiece Tumbling & Slam-Landing Doomsday Dice Stage Overlay */}
                {isTransforming &&
                  isDoomsdayActiveNow &&
                  (spinFxStage === 'pre_glow' || spinFxStage === 'morphed') &&
                  lastResult?.doomsdayDiceRolls &&
                  lastResult.doomsdayDiceRolls.length > 0 && (
                    <DoomsdayDiceStageOverlay
                      rolls={lastResult.doomsdayDiceRolls}
                      targetSymbol={lastResult.doomsdayTargetSymbol}
                      convertedCount={lastResult.doomsdayConvertedCells?.length ?? 0}
                      stage={spinFxStage}
                      isAzathoth={activeDeityEffects.some(
                        (e) => e.traitId === 'doomsday_dice',
                      )}
                    />
                  )}

                {/* Floating High-Visibility Divine Beast Skill Banner over the 3x5 CRT Reels */}
                {isBeastSkill && beastSkillFx && (
                  <div
                    key={`beast-skill-banner-${beastSkillFx.seq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-30 w-max max-w-[94%]"
                  >
                    <div
                      className="animate-beast-skill-banner flex items-center gap-2.5 rounded-xl border-2 bg-[#080E19]/95 px-3.5 py-2"
                      style={{
                        borderColor: beastSkillFx.accentHex,
                        boxShadow: `0 10px 28px rgba(0,0,0,0.85), 0 0 24px ${beastSkillFx.accentHex}66`,
                      }}
                    >
                      <Sparkles
                        className="h-4 w-4 shrink-0"
                        style={{ color: beastSkillFx.accentHex }}
                      />
                      <div className="leading-tight min-w-0">
                        <div
                          className="font-display text-xs sm:text-sm font-black tracking-wide truncate"
                          style={{ color: beastSkillFx.accentHex }}
                        >
                          {beastSkillFx.beastName} · {beastSkillFx.headline}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-100 truncate">
                          {beastSkillFx.subline}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Board-wide Pixel-Art Tsunami Wave Overlay for Thủy Long Vương Tidal Release */}
                {isBeastSkill && beastSkillFx?.kind === 'water_tidal_release' && (
                  <div
                    key={`tidal-sweep-${beastSkillFx.seq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-xl"
                  >
                    <svg
                      viewBox="0 0 96 60"
                      preserveAspectRatio="none"
                      shapeRendering="crispEdges"
                      className="beast-skill-tidal-sweep absolute inset-y-0 left-0 h-full w-[88%]"
                    >
                      {/* Deep cobalt trailing base body */}
                      <path
                        d="M0 16h8v-4h10v-4h12v-3h14v-2h14v4h10v5h8v6h4v42H0z"
                        fill="rgba(3,105,161,0.72)"
                      />
                      {/* Mid azure rolling wave layer */}
                      <path
                        d="M6 20h10v-4h12v-4h12v-3h14v-2h10v4h8v6h4v43H6z"
                        fill="rgba(14,165,233,0.82)"
                      />
                      {/* Bright sky crest & curling pixel lip */}
                      <path
                        d="M24 16h12v-4h14v-4h14v-2h10v4h6v5h2v45H36v-6h6v-8h6v-8h4v-10h-4v-6h-10v-4h-14z"
                        fill="rgba(56,189,248,0.9)"
                      />
                      {/* Stepped pixel seafoam crest & spray blocks */}
                      <g className="beast-skill-tidal-bob">
                        <path
                          d="M46 4h18v3h8v4h6v5h4v4h-6v-3h-8v-3h-10v-3H46z"
                          fill="#E0F2FE"
                        />
                        <path
                          d="M52 2h14v2h8v3h4v3h-6V7h-8V5H52z"
                          fill="#FFFFFF"
                        />
                        {/* Leading white pixel spray droplets */}
                        <rect x="78" y="8" width="3" height="3" fill="#FFFFFF" />
                        <rect x="84" y="14" width="3" height="3" fill="#E0F2FE" />
                        <rect x="82" y="22" width="2" height="2" fill="#BAE6FD" />
                        <rect x="88" y="26" width="2" height="2" fill="#FFFFFF" />
                        <rect x="84" y="34" width="3" height="2" fill="#E0F2FE" />
                        <rect x="80" y="44" width="3" height="3" fill="#BAE6FD" />
                      </g>
                      {/* Pixel bubbles & foam bands inside the wave body */}
                      <rect x="16" y="28" width="8" height="2" fill="#7DD3FC" />
                      <rect x="28" y="38" width="12" height="2" fill="#BAE6FD" />
                      <rect x="44" y="26" width="10" height="2" fill="#E0F2FE" />
                      <rect x="52" y="46" width="10" height="2" fill="#7DD3FC" />
                      <rect x="20" y="46" width="4" height="4" fill="#FFFFFF" />
                      <rect x="36" y="18" width="3" height="3" fill="#FFFFFF" />
                      <rect x="64" y="30" width="4" height="4" fill="#E0F2FE" />
                      <rect x="70" y="42" width="3" height="3" fill="#FFFFFF" />
                      <rect x="42" y="52" width="6" height="2" fill="#E0F2FE" />
                      {/* Dark pixel underside depth */}
                      <rect x="0" y="56" width="80" height="4" fill="rgba(7,89,133,0.68)" />
                    </svg>
                  </div>
                )}

                {/* 60fps Canvas 2D Pixel Particles (Bespoke Deity Hearts/Leaves/Ingots + Scoring Coins) */}
                <SpinFxCanvas burst={fxBurst} />
              </div>
            </div>
          </div>

          {/* ── Bottom-Left Pixel Pattern VFX Corner + Live Formula Bar ── */}
          <div
            className={`mt-1.5 shrink-0 min-h-[44px] flex flex-col justify-center rounded-lg px-3 py-1 border ${
              isBeastSkill && beastSkillFx
                ? 'border-amber-300/75 bg-gradient-to-r from-[#17121E] via-[#131926] to-[#17121E]'
                : is666Strike
                  ? lastResult?.reversed666
                    ? 'border-emerald-400/60 bg-emerald-950/45'
                    : 'border-rose-500/70 bg-rose-950/55'
                  : activeMatch
                    ? activeMatch.isJackpotBonus || activeMatch.patternId === 'jackpot'
                      ? 'border-amber-400/70 bg-amber-950/30'
                      : 'border-cyan-400/60 bg-[#081523]'
                    : 'border-cyan-500/20 bg-[#060B13]'
            }`}
          >
            {isSpinning ? (
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Đang vận hành trục 3×5...</span>
                <span className="font-mono-num text-cyan-300 font-bold">
                  {settledCols}/5 trục đã dừng
                </span>
              </div>
            ) : isBeastEating && lastResult?.beastEvent ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-lime-300" />
                  <span className="font-display font-bold text-lime-200 shrink-0">
                    {lastResult.beastEvent.beastDisplayName}
                  </span>
                  <span className="text-slate-200 truncate">
                    Đang ăn {lastResult.beastEvent.eatenCount} ký hiệu lẻ (+{lastResult.beastEvent.xpGained} XP · +{formatMoney(lastResult.beastEvent.coinsSpit)} Φ) trước khi tính điểm...
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-lime-300 shrink-0">
                  THẦN THÚ ĂN...
                </span>
              </div>
            ) : isBeastSkill && beastSkillFx ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles
                    className="h-4 w-4 shrink-0"
                    style={{ color: beastSkillFx.accentHex }}
                  />
                  <span
                    className="font-display font-bold shrink-0"
                    style={{ color: beastSkillFx.accentHex }}
                  >
                    {beastSkillFx.beastName} · {beastSkillFx.headline}
                  </span>
                  <span className="text-slate-200 truncate">{beastSkillFx.subline}</span>
                </div>
                <span
                  className="font-pixel text-[10px] shrink-0"
                  style={{ color: beastSkillFx.accentHex }}
                >
                  CHIÊU THẦN THÚ!
                </span>
              </div>
            ) : isTransforming && lastResult ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs animate-payout-punch">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="font-display font-bold text-amber-200 shrink-0">
                    {activeDeityEffects.length > 0
                      ? activeDeityEffects[0].powerName
                      : 'Xúc Xắc Tận Thế'}
                  </span>
                  <span className="text-slate-200 truncate">
                    {activeDeityEffects.length > 0
                      ? activeDeityEffects[0].summary
                      : lastResult.doomsdayDiceRolls &&
                          lastResult.doomsdayTargetSymbol
                        ? `Tung [${lastResult.doomsdayDiceRolls.join('+')}] → đổi ${
                            lastResult.doomsdayConvertedCells?.length ?? 0
                          } ô thành ${SYMBOLS[lastResult.doomsdayTargetSymbol].shortName}.`
                        : 'Đang biến đổi các ô trên bảng...'}
                  </span>
                </div>
                <span className="font-pixel text-[10px] text-cyan-300 shrink-0">
                  BIẾN ĐỔI Ô...
                </span>
              </div>
            ) : is666Strike ? (
              <div
                key={`six-bar-${spinFxStage}`}
                className="flex flex-wrap items-center justify-between gap-2.5 text-xs animate-payout-punch"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MiniPatternMatrix
                    cells={summaryPatternCells}
                    tone={
                      spinFxStage === 'six_reverse' ||
                      (spinFxStage !== 'six_appear' &&
                        spinFxStage !== 'six_coin' &&
                        spinFxStage !== 'six_damage' &&
                        lastResult?.reversed666)
                        ? 'cyan'
                        : 'crimson'
                    }
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Flame
                        className={`h-3.5 w-3.5 shrink-0 ${
                          spinFxStage === 'six_reverse' || lastResult?.reversed666
                            ? 'text-emerald-300'
                            : 'text-rose-400'
                        }`}
                      />
                      <span className="font-pixel text-[11px] tracking-wider text-rose-300">
                        {spinFxStage === 'six_appear'
                          ? '6 - 6 - 6'
                          : spinFxStage === 'six_reverse'
                            ? 'PURIFIED 666'
                            : spinFxStage === 'six_coin'
                              ? (lastResult?.sixSixSixCoinDelta ?? 0) >= 0
                                ? 'BONUS 666'
                                : 'PENALTY 666'
                              : spinFxStage === 'six_damage'
                                ? 'IMPACT 666'
                                : lastResult?.reversed666
                                  ? 'PURIFIED 666'
                                  : '6 - 6 - 6'}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] font-bold truncate ${
                        spinFxStage === 'six_reverse' ||
                        (spinFxStage !== 'six_appear' && lastResult?.reversed666)
                          ? 'text-emerald-300'
                          : 'text-rose-200'
                      }`}
                    >
                      {spinFxStage === 'six_appear'
                        ? 'Ba Số 6 thẳng hàng ở trung tâm bảng!'
                        : spinFxStage === 'six_reverse'
                          ? `Đảo ngược lời nguyền 6-6-6${
                              (lastResult?.sixBonusTickets ?? 0) > 0
                                ? ` · +${lastResult!.sixBonusTickets} Ticket`
                                : ''
                            }`
                          : spinFxStage === 'six_coin'
                            ? (lastResult?.sixSixSixCoinDelta ?? 0) >= 0
                              ? `Thưởng đảo ngược: +${formatMoney(Math.max(0, lastResult?.sixSixSixCoinDelta ?? 0))} Φ`
                              : `Phạt tiền hiệp: -${formatMoney(Math.abs(lastResult?.sixSixSixCoinDelta ?? 0))} Φ (${Math.round((lastResult?.sixLossPercent ?? 1) * 100)}%)`
                            : spinFxStage === 'six_damage'
                              ? `Tác động sinh lực: -${lastResult?.sixHpDamage ?? 0} sát thương lên Khiên/Máu`
                              : lastResult?.reversed666
                                ? `ĐẢO NGƯỢC 6-6-6 · ${
                                    (lastResult.sixHpDamage ?? 0) > 0
                                      ? `Mất -${lastResult.sixHpDamage} Máu (giảm 50%)`
                                      : `Miễn -${stats.sixSixSixHpDamage} Máu`
                                  } · +${formatMoney(
                                    Math.max(0, lastResult.sixSixSixCoinDelta ?? 0),
                                  )} Φ`
                                : lastResult &&
                                    (lastResult.sixLossPercent === 0 ||
                                      (lastResult.sixSixSixCoinDelta ?? 0) === 0)
                                  ? `Mất -${lastResult.sixHpDamage || stats.sixSixSixHpDamage} Máu (Không mất Xu trong hiệp này)`
                                  : `Mất -${lastResult?.sixHpDamage || stats.sixSixSixHpDamage} Máu & -${formatMoney(
                                      Math.abs(lastResult?.sixSixSixCoinDelta ?? 0),
                                    )} Φ (${Math.round(
                                      (lastResult?.sixLossPercent ?? 1) * 100,
                                    )}% tiền hiệp)`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {spinFxStage === 'six_damage' && (lastResult?.sixHpDamage ?? 0) > 0 && (
                    <span className="rounded border border-rose-400/60 bg-rose-900/70 px-2 py-0.5 font-mono-num text-[11px] font-extrabold text-rose-100">
                      -{lastResult!.sixHpDamage} ST
                    </span>
                  )}
                  {spinFxStage === 'six_reverse' && (lastResult?.sixBonusTickets ?? 0) > 0 && (
                    <span className="font-mono-num font-bold text-emerald-300 shrink-0">
                      +{lastResult!.sixBonusTickets} Ticket
                    </span>
                  )}
                  {spinFxStage === 'six_coin' && (lastResult?.sixSixSixCoinDelta ?? 0) !== 0 && (
                    <span
                      className={`font-mono-num font-bold shrink-0 ${
                        (lastResult?.sixSixSixCoinDelta ?? 0) > 0
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {(lastResult?.sixSixSixCoinDelta ?? 0) > 0 ? '+' : '-'}
                      {formatMoney(Math.abs(lastResult?.sixSixSixCoinDelta ?? 0))} Φ
                    </span>
                  )}
                  {!isSixSequence && (!lastResult?.reversed666 || (lastResult?.sixHpDamage ?? 0) > 0) && (
                    <span className="rounded border border-rose-400/60 bg-rose-900/70 px-2 py-0.5 font-mono-num text-[11px] font-extrabold text-rose-100">
                      -{lastResult?.reversed666 ? lastResult.sixHpDamage : (lastResult?.sixHpDamage || stats.sixSixSixHpDamage)} MÁU
                    </span>
                  )}
                  {!isSixSequence && lastResult?.reversed666 && lastResult.sixBonusTickets > 0 && (
                    <span className="font-mono-num font-bold text-emerald-300 shrink-0">
                      +{lastResult.sixBonusTickets} Ticket
                    </span>
                  )}
                </div>
              </div>
            ) : activeMatch ? (
              <div
                key={`corner-vfx-${scoringResetKeyRef.current}-${highlightedMatchIndex}-${activeMatch.patternId}-${activeMatch.symbolId}`}
                className="flex flex-wrap items-center justify-between gap-2.5 animate-payout-punch"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MiniPatternMatrix
                    cells={activeMatch.cells}
                    tone={
                      activeMatch.isJackpotBonus || activeMatch.patternId === 'jackpot'
                        ? 'jackpot'
                        : 'cyan'
                    }
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`font-pixel text-[11px] tracking-wider ${
                          activeMatch.isJackpotBonus || activeMatch.patternId === 'jackpot'
                            ? 'text-amber-300'
                            : 'text-cyan-300'
                        }`}
                      >
                        {activeMatch.jackpotRankLabel ||
                          (activeMatch.isJackpotBonus || activeMatch.patternId === 'jackpot'
                            ? 'JACKPOT'
                            : activeMatch.patternCode)}
                      </span>
                      {highlightedMatchIndex > 0 && !activeMatch.isJackpotBonus && (
                        <span className="rounded bg-fuchsia-500/25 border border-fuchsia-400/50 px-1.5 py-0.5 font-pixel text-[9px] text-fuchsia-200">
                          AGAIN
                        </span>
                      )}
                      <span className="text-xs font-bold text-amber-100 truncate">
                        {activeMatch.patternName}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        ({SYMBOLS[activeMatch.symbolId].shortName})
                      </span>
                    </div>
                    {!activeMatch.isJackpotBonus && (
                      <div className="font-mono-num text-[11px] text-cyan-200/85 truncate">
                        {activeMatch.symbolValue} × {activeMatch.symbolMult} ×{' '}
                        {activeMatch.patternValue} × {activeMatch.patternMult}
                        {stats.finalPayoutMultiplier > 1.001 &&
                          ` × ${stats.finalPayoutMultiplier.toFixed(2)}`}
                        {lastResult &&
                          lastResult.ambushBurstMultiplier > 1.001 &&
                          ` × ${lastResult.ambushBurstMultiplier.toFixed(2)}`}
                        {lastResult?.fortuneMultiplier !== undefined &&
                          ` × ${lastResult.fortuneMultiplier.toFixed(2)} (Mệnh)`}
                        {activeMatch.patternId === 'jackpot' &&
                          stats.doomsdayJackpotBonus > 0 &&
                          ` × ${(1 + stats.doomsdayJackpotBonus).toFixed(2)} (Tận Thế JP)`}
                      </div>
                    )}
                  </div>
                </div>

                <span className="font-pixel text-sm text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.45)] shrink-0">
                  +{formatMoney(activeMatch.payout)} Φ
                </span>
              </div>
            ) : isScoringOrSettled &&
              lastResult &&
              (lastResult.matches.length > 0 || lastResult.sixBonusPayout > 0) ? (
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {summaryPatternCells.length > 0 && (
                    <MiniPatternMatrix
                      cells={summaryPatternCells}
                      tone={lastResult.jackpotTriggered ? 'jackpot' : 'amber'}
                      size="md"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-200 min-w-0">
                    <span className="font-semibold text-cyan-300">
                      {lastResult.matches.length > 0
                        ? `Trúng ${lastResult.matches.length} mẫu:`
                        : 'Thưởng Số 6:'}
                    </span>
                    <span className="text-slate-300 truncate">
                      {lastResult.matches
                        .slice(0, 4)
                        .map((m) => m.patternName)
                        .join(' · ')}
                      {lastResult.matches.length > 4
                        ? ` +${lastResult.matches.length - 4}`
                        : ''}
                      {lastResult.sixBonusPayout > 0 &&
                        ` · +${formatMoney(lastResult.sixBonusPayout)} Φ từ ${lastResult.sixCount} Số 6`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 font-mono-num text-xs sm:text-sm shrink-0">
                  <span className="font-bold text-emerald-300">
                    +{formatMoney(lastResult.netPayout)} Φ
                  </span>
                  {lastResult.fortuneMultiplier !== undefined && (
                    <span
                      className={`text-xs font-bold ${
                        lastResult.fortuneMultiplier >= 1
                          ? 'text-fuchsia-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {lastResult.fortuneMultiplier >= 1 ? 'Định Mệnh CRIT' : 'Định Mệnh Xịt'} ×
                      {lastResult.fortuneMultiplier.toFixed(2)}
                    </span>
                  )}
                  {lastResult.taxDeducted > 0 && (
                    <span className="text-xs text-rose-400">
                      (-{formatMoney(lastResult.taxDeducted)} thuế)
                    </span>
                  )}
                  {lastResult.ambushBurstMultiplier > 1 && (
                    <span className="text-xs font-bold text-blue-300">
                      Phục Kích ×{lastResult.ambushBurstMultiplier.toFixed(2)}
                    </span>
                  )}
                  {lastResult.tributePointsGained > 0 && (
                    <span className="text-xs text-amber-300">
                      +{lastResult.tributePointsGained} Phúc Lộc
                    </span>
                  )}
                  {lastResult.blackCoinsGained > 0 && (
                    <span className="text-xs text-orange-300">
                      +{lastResult.blackCoinsGained} Huy Hiệu Đen
                    </span>
                  )}
                  {lastResult.doomsdayDiceRolls && lastResult.doomsdayDiceRolls.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-300">
                      <PixelDiceIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        [{lastResult.doomsdayDiceRolls.join('+')}] →{' '}
                        {lastResult.doomsdayConvertedCells?.length ?? 0} ô{' '}
                        {lastResult.doomsdayTargetSymbol
                          ? SYMBOLS[lastResult.doomsdayTargetSymbol].shortName
                          : ''}
                      </span>
                    </span>
                  )}
                  {lastResult.bonusTickets > 0 && (
                    <span className="text-xs font-bold text-emerald-300">
                      +{lastResult.bonusTickets}T
                    </span>
                  )}
                </div>
              </div>
            ) : recentToast ? (
              <div className="text-xs text-amber-300">{recentToast}</div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <span>Gạt cần bên phải hoặc chọn gói</span>
                  <kbd className="rounded border border-cyan-400/40 bg-cyan-950/50 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-cyan-200">
                    3
                  </kbd>
                  <span>/</span>
                  <kbd className="rounded border border-amber-400/40 bg-amber-950/50 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-amber-200">
                    7
                  </kbd>
                  <span>để bắt đầu</span>
                </span>
                {isScoringOrSettled && lastResult && lastResult.matches.length === 0 && (
                  <span className="text-slate-300">
                    {lastResult.ambushFreeSpinRefunded
                      ? 'Trượt · Chờ Thời hoàn +1 lượt quay.'
                      : lastResult.sixCount > 0
                        ? `Xuất hiện ${lastResult.sixCount} Số 6 ở giữa`
                        : 'Không trúng mẫu hình nào'}
                    {lastResult.tributePointsGained > 0 &&
                      ` · +${lastResult.tributePointsGained} PL`}
                    {lastResult.doomsdayDiceRolls &&
                      lastResult.doomsdayDiceRolls.length > 0 &&
                      ` · Xúc Xắc [${lastResult.doomsdayDiceRolls.join('+')}] đổi ${lastResult.doomsdayConvertedCells?.length ?? 0} ô ${
                        lastResult.doomsdayTargetSymbol
                          ? SYMBOLS[lastResult.doomsdayTargetSymbol].shortName
                          : ''
                      }`}
                  </span>
                )}
              </div>
            )}

            {/* Post-spin Beast Skill / Evolution Notice Strip (never swallowed by winning match text) */}
            {activeSpinNotice &&
              isScoringOrSettled &&
              lastResult &&
              (lastResult.matches.length > 0 || lastResult.sixBonusPayout > 0) && (
                <div className="mt-1 pt-1 border-t border-lime-400/20 flex items-center gap-1.5 text-[11px] text-lime-200 animate-payout-punch">
                  <Sparkles className="h-3 w-3 shrink-0 text-lime-300" />
                  <span className="truncate font-semibold">{activeSpinNotice.text}</span>
                </div>
              )}

            {/* Compact Active Deity Trigger Strip */}
            {activeDeityEffects.length > 0 && (
              <div className="mt-1 pt-1 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
                {activeDeityEffects.slice(0, 3).map((eff, i) => (
                  <span key={`${eff.traitId}-${i}`} className="inline-flex items-center gap-1 min-w-0">
                    <Sparkles
                      className="h-3 w-3 shrink-0"
                      style={{ color: eff.accentHex }}
                    />
                    <strong style={{ color: eff.accentHex }} className="shrink-0">
                      {eff.deityName}:
                    </strong>
                    <span className="text-slate-200 truncate">{eff.summary}</span>
                  </span>
                ))}
                {activeDeityEffects.length > 3 && (
                  <span className="text-[10px] font-mono-num text-amber-300">
                    +{activeDeityEffects.length - 3} Thần khác
                  </span>
                )}
              </div>
            )}
          </div>

          {/* ── 3D SLOPED FRONT CONTROL DECK (RED + [3] + [7] + SPIN/PAYOFF) ── */}
          <div className="slot-3d-deck mt-2 shrink-0 rounded-xl px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Physical 3D Red Dome Button with Floating Hologram Above */}
              <HologramAnchor
                placement="top"
                tone="crimson"
                widthClass="w-72"
                content={redButtonHologram}
              >
                <button
                  type="button"
                  onClick={onPressRedButton}
                  disabled={!redButtonEnabled}
                  style={{ '--key-edge': redButtonEnabled ? '#7F1D1D' : '#1E293B' } as React.CSSProperties}
                  className={`arcade-key-3d group flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left whitespace-nowrap shrink-0 ${
                    redButtonEnabled
                      ? 'border-rose-300/70 bg-gradient-to-b from-rose-500 via-red-600 to-rose-700 text-white shadow-[0_0_20px_rgba(244,63,94,0.45)] hover:brightness-110 cursor-pointer'
                      : 'border-slate-700 bg-[#121A26] text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                      redButtonEnabled
                        ? 'border-rose-200/80 bg-rose-400/25 shadow-[inset_0_2px_6px_rgba(255,255,255,0.4)]'
                        : 'border-slate-700 bg-black/30'
                    }`}
                  >
                    <Zap className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-display text-xs font-bold uppercase tracking-wide leading-tight">
                      Nút Đỏ (R)
                    </div>
                    <div className="font-mono-num text-[10px] opacity-85">
                      {stats.redButtonSealed
                        ? 'Phong ấn'
                        : redButtonTotalCount === 0
                          ? '0 Bùa'
                          : redButtonUsedThisRound
                            ? 'Đã dùng'
                            : `${redButtonReadyCount}/${redButtonTotalCount} sẵn`}
                    </div>
                  </div>
                </button>
              </HologramAnchor>

              {/* Universal Tactical 6-6-6 Counterplay from Deadline 10+ */}
              {deadlineConfig.deadline >= 10 && onBuyEmergencySixWard && (
                <HologramAnchor
                  placement="top"
                  tone={sixShieldActive ? 'emerald' : 'cyan'}
                  widthClass="w-72"
                  content={
                    <div className="space-y-1.5 text-xs">
                      <div className="font-display font-bold text-cyan-200 flex items-center justify-between">
                        <span>Ấn Trừ Tà · Khắc Chế 6-6-6</span>
                        <span className="font-mono-num text-emerald-300">6 Ticket</span>
                      </div>
                      <p className="text-[11px] text-slate-200 leading-relaxed">
                        Kỹ năng khẩn cấp có sẵn cho <strong>mọi đội hình</strong> từ Kỳ hạn 10+.
                        Tiêu <strong>6 Ticket</strong> để dựng Lá Chắn chặn <strong>100% ô Số 6</strong> và lời nguyền 6-6-6 trong suốt Hiệp hiện tại.
                      </p>
                      <div className="text-[10px] font-mono-num text-slate-400">
                        {sixShieldActive
                          ? 'Trạng thái: Hiệp này đã được bảo vệ 100% khỏi 6-6-6.'
                          : !roundInProgress
                            ? 'Bắt đầu một Hiệp để kích hoạt Ấn Trừ Tà.'
                            : tickets < 6
                              ? `Cần thêm ${6 - tickets} Ticket (hiện có ${tickets}T).`
                              : 'Sẵn sàng kích hoạt ngay trong Hiệp này.'}
                      </div>
                    </div>
                  }
                >
                  <button
                    type="button"
                    onClick={onBuyEmergencySixWard}
                    disabled={sixShieldActive || !roundInProgress || isSpinBusy || tickets < 6}
                    style={{
                      '--key-edge': sixShieldActive
                        ? '#065F46'
                        : roundInProgress && !isSpinBusy && tickets >= 6
                          ? '#0E7490'
                          : '#1E293B',
                    } as React.CSSProperties}
                    className={`arcade-key-3d flex items-center gap-2 rounded-xl border px-3 py-2 text-left whitespace-nowrap shrink-0 transition-all ${
                      sixShieldActive
                        ? 'border-emerald-300/75 bg-gradient-to-b from-emerald-600/35 to-emerald-950/75 text-emerald-200 shadow-[0_0_14px_rgba(52,211,153,0.3)] cursor-default'
                        : roundInProgress && !isSpinBusy && tickets >= 6
                          ? 'border-cyan-300/75 bg-gradient-to-b from-cyan-500/30 via-[#0C2A3B] to-[#081A26] text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:border-cyan-200 hover:brightness-110 cursor-pointer'
                          : 'border-slate-700/80 bg-[#111927] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Shield
                      className={`h-4 w-4 shrink-0 ${
                        sixShieldActive
                          ? 'text-emerald-300 fill-emerald-400/30'
                          : roundInProgress && !isSpinBusy && tickets >= 6
                            ? 'text-cyan-300'
                            : 'text-slate-600'
                      }`}
                    />
                    <div className="leading-tight">
                      <div className="font-display text-[11px] font-bold uppercase tracking-wide">
                        {sixShieldActive ? 'Chắn 666' : 'Ấn Trừ Tà'}
                      </div>
                      <div className="font-mono-num text-[10px] opacity-90">
                        {sixShieldActive ? 'Đang bật' : '6T · 1 Hiệp'}
                      </div>
                    </div>
                  </button>
                </HologramAnchor>
              )}

              {/* Physical 3D [3] and [7] Pack Buttons + Primary Spin/Debt Controls */}
              <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5">
                {/* Physical [3] Button — always mounted on the 3D deck with floating hologram above */}
                <HologramAnchor
                  placement="top"
                  tone="cyan"
                  widthClass="w-68"
                  content={pack3Hologram}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (canStartPack && !isOutOfRounds && canAfford3) {
                        onStartRound(3);
                      }
                    }}
                    disabled={!canStartPack || isOutOfRounds || !canAfford3}
                    style={{
                      '--key-edge':
                        canStartPack && !isOutOfRounds && canAfford3
                          ? '#0E7490'
                          : '#172030',
                    } as React.CSSProperties}
                    className={`arcade-key-3d flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-all ${
                      canStartPack && !isOutOfRounds && canAfford3
                        ? `border-cyan-300/85 bg-gradient-to-b from-cyan-500/30 via-[#0E293A] to-[#081A28] text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.28)] hover:border-cyan-200 hover:bg-cyan-500/35 cursor-pointer ${
                            nudgePackButtons ? 'ring-2 ring-cyan-300 scale-[1.04]' : ''
                          }`
                        : 'border-slate-700/70 bg-[#0E1522] text-slate-500 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span className="font-pixel text-2xl leading-none text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.65)]">
                      3
                    </span>
                    <div className="text-left leading-tight">
                      <div className="font-mono-num text-[11px] font-bold text-emerald-300">
                        +2T
                      </div>
                      <div className="font-mono-num text-[10px] text-amber-200/90">
                        {formatMoney(deadlineConfig.cost3Spins)} Φ
                      </div>
                    </div>
                  </button>
                </HologramAnchor>

                {/* Physical [7] Button — always mounted on the 3D deck with floating hologram above */}
                <HologramAnchor
                  placement="top"
                  tone="amber"
                  widthClass="w-68"
                  content={pack7Hologram}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (canStartPack && !isOutOfRounds && canAfford7) {
                        onStartRound(7);
                      }
                    }}
                    disabled={!canStartPack || isOutOfRounds || !canAfford7}
                    style={{
                      '--key-edge':
                        canStartPack && !isOutOfRounds && canAfford7
                          ? '#92400E'
                          : '#172030',
                    } as React.CSSProperties}
                    className={`arcade-key-3d flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-all ${
                      canStartPack && !isOutOfRounds && canAfford7
                        ? `border-amber-300/85 bg-gradient-to-b from-amber-500/30 via-[#2C200D] to-[#1A1308] text-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.26)] hover:border-amber-200 hover:bg-amber-500/35 cursor-pointer ${
                            nudgePackButtons ? 'ring-2 ring-amber-300 scale-[1.04]' : ''
                          }`
                        : 'border-slate-700/70 bg-[#0E1522] text-slate-500 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span className="font-pixel text-2xl leading-none text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.65)]">
                      7
                    </span>
                    <div className="text-left leading-tight">
                      <div className="font-mono-num text-[11px] font-bold text-emerald-300">
                        +1T
                      </div>
                      <div className="font-mono-num text-[10px] text-amber-200/90">
                        {formatMoney(deadlineConfig.cost7Spins)} Φ
                      </div>
                    </div>
                  </button>
                </HologramAnchor>

                {/* Primary Context Action Key (QUAY / TRẢ NỢ / TÍN DỤNG / PHÁ SẢN) */}
                {roundInProgress ? (
                  <button
                    type="button"
                    onClick={onSpin}
                    disabled={!canSpinNow}
                    style={{ '--key-edge': canSpinNow ? '#9D174D' : '#1E293B' } as React.CSSProperties}
                    className={`arcade-key-3d min-w-[168px] rounded-xl border-2 px-5 py-2.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                      canSpinNow
                        ? 'border-fuchsia-300/85 bg-gradient-to-b from-[#F43F9E] via-[#DB2777] to-[#9D174D] text-white shadow-[0_0_24px_rgba(244,63,158,0.45)] hover:brightness-110 cursor-pointer'
                        : 'border-slate-700 bg-[#151E2C] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isSpinning
                      ? 'Đang quay...'
                      : isWaitingScore
                        ? 'Chờ tính điểm...'
                        : `QUAY (${spinsLeft}) · Space`}
                  </button>
                ) : isOutOfRounds ? (
                  canPayDebt ? (
                    <button
                      type="button"
                      onClick={onPayDebt}
                      disabled={isSpinBusy}
                      style={{ '--key-edge': '#065F46' } as React.CSSProperties}
                      className="arcade-key-3d rounded-xl border-2 border-emerald-300 bg-gradient-to-b from-emerald-400 to-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-display font-bold text-[#04140D] shadow-[0_0_22px_rgba(52,211,153,0.45)] hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Nộp Nợ (+{earlyPayoffTickets}T)
                    </button>
                  ) : (
                    <HologramAnchor
                      placement="top"
                      tone={unpaidPenalty.hpLoss === 0 ? 'cyan' : 'crimson'}
                      widthClass="w-80"
                      content={
                        <div className="space-y-1.5 text-xs">
                          <div className="font-display font-bold text-rose-200">
                            {unpaidPenalty.isLethal
                              ? `Thiếu Nợ Chí Mạng (0/${maxHp} Máu)`
                              : unpaidPenalty.hpLoss === 0
                                ? 'Khiên Chặn Toàn Bộ Phạt Thiếu Nợ'
                                : 'Kết Kỳ Chịu Phạt Theo % Nợ Thiếu'}
                          </div>
                          <div className="font-mono-num text-[11px] text-slate-200 space-y-0.5">
                            <div>
                              Còn thiếu:{' '}
                              <strong className="text-amber-300">
                                {formatMoney(unpaidPenalty.missingDebt)} Φ ({unpaidPenalty.missingPercentLabel})
                              </strong>
                            </div>
                            {unpaidPenalty.shieldAbsorbed > 0 && (
                              <div>
                                Khiên chặn:{' '}
                                <strong className="text-cyan-300">
                                  -{unpaidPenalty.shieldAbsorbed} Khiên
                                </strong>{' '}
                                (còn {unpaidPenalty.remainingShield})
                              </div>
                            )}
                            <div>
                              Máu bị trừ:{' '}
                              <strong className={unpaidPenalty.hpLoss === 0 ? 'text-cyan-300' : 'text-rose-300'}>
                                -{unpaidPenalty.hpLoss} Máu
                              </strong>{' '}
                              → Còn{' '}
                              <strong className={unpaidPenalty.isLethal ? 'text-rose-400' : 'text-emerald-300'}>
                                {unpaidPenalty.remainingHp}/{maxHp} HP
                              </strong>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            {unpaidPenalty.isLethal
                              ? 'Sinh lực sẽ giảm về 0 và kết thúc ván chơi.'
                              : isFinalCampaignUnpaid
                                ? 'Toàn bộ Xu hiện có được thu để bù nợ. Giữ nguyên sinh lực còn lại và tái đấu Kỳ hạn 52 với 0 Φ.'
                                : `Toàn bộ Xu hiện có được thu để bù nợ, bước sang Kỳ hạn ${deadlineConfig.deadline + 1} với 0 Φ.`}
                          </p>
                        </div>
                      }
                    >
                      <button
                        type="button"
                        onClick={onResolveUnpaidDeadline}
                        disabled={isSpinBusy}
                        style={{
                          '--key-edge': unpaidPenalty.isLethal
                            ? '#4C0519'
                            : unpaidPenalty.hpLoss === 0
                              ? '#155E75'
                              : '#9F1239',
                        } as React.CSSProperties}
                        className={`arcade-key-3d rounded-xl border-2 px-4 py-2.5 text-xs font-bold hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
                          unpaidPenalty.isLethal
                            ? 'border-rose-400 bg-gradient-to-b from-rose-700 to-rose-950 text-rose-50 shadow-[0_0_20px_rgba(244,63,94,0.45)]'
                            : unpaidPenalty.hpLoss === 0
                              ? 'border-cyan-300 bg-gradient-to-b from-cyan-500 to-sky-700 text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.4)]'
                              : 'border-amber-400/80 bg-gradient-to-b from-rose-600 to-amber-800 text-amber-50 shadow-[0_0_18px_rgba(245,158,11,0.35)]'
                        }`}
                      >
                        {unpaidPenalty.isLethal
                          ? `Kiệt Sức (-${unpaidPenalty.hpLoss} Máu)`
                          : unpaidPenalty.hpLoss === 0
                            ? `Khiên Chặn (0 Máu)`
                            : unpaidPenalty.shieldAbsorbed > 0
                              ? `Chịu Phạt (-${unpaidPenalty.hpLoss} HP · Chặn ${unpaidPenalty.shieldAbsorbed})`
                              : `Chịu Phạt (-${unpaidPenalty.hpLoss} Máu)`}
                      </button>
                    </HologramAnchor>
                  )
                ) : needsEmergencyCredit ? (
                  <HologramAnchor
                    placement="top"
                    tone="amber"
                    widthClass="w-60"
                    content={
                      <div className="space-y-1 text-xs">
                        <div className="font-display font-bold text-amber-200">
                          Tín Dụng Khẩn Cấp (+18% Nợ)
                        </div>
                        <p className="text-[11px] text-slate-300">
                          Không đủ Xu trả phí gói [3]? Vay nóng 0 Φ để nhận{' '}
                          {5 + stats.bonusSpinsPerRound} lượt quay (0 Ticket), nhưng Nợ kỳ hạn này tăng thêm +18%.
                        </p>
                      </div>
                    }
                  >
                    <button
                      type="button"
                      onClick={() => onStartRound(5, true)}
                      disabled={isSpinBusy}
                      style={{ '--key-edge': '#78350F' } as React.CSSProperties}
                      className="arcade-key-3d rounded-xl border-2 border-amber-400/80 bg-gradient-to-b from-amber-600 to-amber-800 px-3.5 py-2 text-xs font-bold text-amber-50 hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Tín Dụng (5 lượt · 0 Φ)
                    </button>
                  </HologramAnchor>
                ) : null}
              </div>
            </div>

            {isOutOfRounds && !canPayDebt && (
              <div className="mt-2 text-center text-[11px] text-rose-200 leading-snug">
                Hết 3 hiệp · Còn thiếu{' '}
                <strong className="font-mono-num text-amber-300">
                  {formatMoney(unpaidPenalty.missingDebt)} Φ ({unpaidPenalty.missingPercentLabel} nợ)
                </strong>{' '}
                →{' '}
                {unpaidPenalty.shieldAbsorbed > 0 && (
                  <>
                    <strong className="font-mono-num text-cyan-300">
                      Khiên chặn {unpaidPenalty.shieldAbsorbed}
                    </strong>{' '}
                    ·{' '}
                  </>
                )}
                Trừ{' '}
                <strong className="font-mono-num text-rose-300">
                  -{unpaidPenalty.hpLoss} Máu
                </strong>{' '}
                (còn{' '}
                <strong className="font-mono-num text-white">
                  {unpaidPenalty.remainingHp}/{maxHp} HP
                </strong>
                ). Bán Bùa bên phải để bù nợ hoặc xác nhận chịu phạt.
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT-SIDE 3D SCULPTED MECHANICAL LEVER ASSEMBLY ── */}
        <div
          className={`hidden sm:flex absolute right-0 z-20 flex-col items-center select-none transition-all duration-300 ${
            featuredDeityDef
              ? 'top-[75%] -translate-y-1/2 scale-[0.88] origin-left'
              : 'top-1/2 -translate-y-1/2'
          }`}
        >
          <HologramAnchor
            placement="left"
            tone={canSpinNow ? 'magenta' : 'cyan'}
            widthClass="w-56"
            content={leverHologram}
          >
            <button
              type="button"
              aria-label="Gạt cần quay máy 3D"
              onPointerDown={handleLeverPointerDown}
              onPointerMove={handleLeverPointerMove}
              onPointerUp={handleLeverPointerUp}
              onPointerCancel={() => {
                draggingLeverRef.current = false;
                setIsDraggingLever(false);
                setLeverPull(0);
              }}
              className={`relative flex h-64 w-14 items-center justify-center focus:outline-none ${
                canSpinNow
                  ? 'cursor-grab active:cursor-grabbing'
                  : isSpinBusy
                    ? 'cursor-not-allowed'
                    : 'cursor-pointer'
              }`}
            >
              {/* Bolted Cyber-Steel Cabinet Mounting Bracket */}
              <div
                aria-hidden="true"
                className="absolute left-0 top-1/2 -translate-y-1/2 h-32 w-6 rounded-r-xl border-y-2 border-r-2 border-cyan-400/50 bg-gradient-to-b from-[#2E3F58] via-[#131D2C] to-[#080D16] shadow-[6px_4px_16px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.2)]"
              >
                <span className="absolute top-2.5 left-1.5 h-1.5 w-1.5 rounded-full bg-slate-300/75 shadow-[0_1px_1px_rgba(0,0,0,0.9)]" />
                <span className="absolute bottom-2.5 left-1.5 h-1.5 w-1.5 rounded-full bg-slate-300/75 shadow-[0_1px_1px_rgba(0,0,0,0.9)]" />
                <div className="absolute right-1.5 top-5 bottom-5 w-1.5 rounded-full bg-[#04070C] border border-slate-700/80 shadow-[inset_0_2px_4px_rgba(0,0,0,1)]" />
                <span
                  className={`absolute left-1.5 top-1/2 -translate-y-1/2 h-8 w-1 rounded-full transition-colors ${
                    canSpinNow
                      ? 'bg-[#F43F9E] shadow-[0_0_8px_#F43F9E]'
                      : roundInProgress
                        ? 'bg-cyan-400 shadow-[0_0_6px_#22D3EE]'
                        : 'bg-slate-600'
                  }`}
                />
              </div>

              {/* Cylindrical Pivot Drum & Collar */}
              <div
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-11 w-6 rounded-r-full border border-slate-300/40 bg-gradient-to-b from-slate-300 via-slate-600 to-slate-900 shadow-[4px_4px_10px_rgba(0,0,0,0.85)]"
              >
                <div className="absolute right-1 top-1/2 -translate-y-1/2 h-5 w-2.5 rounded-full bg-gradient-to-b from-cyan-200/80 to-slate-800 border border-slate-400/50" />
              </div>

              {/* Connected Rotating Steel Shaft + Glossy 3D Grip Orb */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute left-[24px] top-1/2 origin-bottom ${
                  isDraggingLever ? 'transition-none' : 'transition-transform duration-150'
                }`}
                style={{
                  width: '12px',
                  height: '98px',
                  marginTop: '-98px',
                  willChange: 'transform',
                  transform: `rotate(${leverAngleDeg}deg)`,
                }}
              >
                <div
                  className="mx-auto h-full w-3 rounded-full border-x border-slate-900/80 shadow-[2px_4px_10px_rgba(0,0,0,0.8)]"
                  style={{
                    background:
                      'linear-gradient(90deg, #475569 0%, #E2E8F0 34%, #94A3B8 68%, #1E293B 100%)',
                  }}
                />

                <div
                  className="absolute left-1/2 -top-1 -translate-x-1/2 h-3.5 w-5 rounded-sm border border-slate-300/60 shadow-md"
                  style={{
                    background:
                      'linear-gradient(90deg, #334155 0%, #CBD5E1 40%, #475569 100%)',
                  }}
                />

                <div
                  className={`absolute left-1/2 -top-10 -translate-x-1/2 h-11 w-11 rounded-full border-2 transition-all duration-150 ${
                    canSpinNow
                      ? 'border-fuchsia-200/90 shadow-[0_0_24px_rgba(244,63,158,0.85),0_8px_14px_rgba(0,0,0,0.75)]'
                      : 'border-cyan-300/65 shadow-[0_0_14px_rgba(34,211,238,0.35),0_8px_14px_rgba(0,0,0,0.75)]'
                  }`}
                  style={{
                    transform: `rotate(${-leverAngleDeg}deg)`,
                    background: canSpinNow
                      ? 'radial-gradient(circle at 32% 28%, #FDF2F8 0%, #F472B6 24%, #DB2777 62%, #500724 100%)'
                      : 'radial-gradient(circle at 32% 28%, #ECFEFF 0%, #38BDF8 26%, #1E293B 70%, #090D16 100%)',
                  }}
                >
                  <span className="absolute top-1.5 left-2 h-2.5 w-4 -rotate-25 rounded-full bg-white/70 blur-[0.5px]" />
                  <span
                    className={`absolute inset-x-1.5 top-1/2 -translate-y-1/2 h-[2px] rounded-full opacity-55 ${
                      canSpinNow ? 'bg-fuchsia-200' : 'bg-cyan-300/60'
                    }`}
                  />
                </div>
              </div>
            </button>
          </HologramAnchor>
        </div>
      </div>
    </div>
  );
});
SlotMachine.displayName = 'SlotMachine';
