import React, { useMemo } from 'react';
import { AUGMENT_MAP, AUGMENT_TIER_META } from '../data/augments';
import { RARITY_META, TRIBUTE_TIERS } from '../data/charms';
import { getLevelConfig, MAX_LEVEL } from '../data/deadlines';
import { DEITIES, evaluateDeityQuestStatus, maskDeityNamesInText } from '../data/deities';
import { SYMBOL_LIST, SYMBOLS } from '../data/symbols';
import { TRAITS } from '../data/traits';
import {
  BEAST_DEITY_MAX_LEVEL,
  BEAST_MAX_BASE_LEVEL,
  BEAST_XP_PER_LEVEL,
  formatMoney,
  getBeastDisplayName,
  getTidalReleaseMultiplier,
  TOTAL_UNIQUE_CHARMS_BY_TRAIT,
} from '../engine/slotEngine';
import {
  ActiveTraitState,
  BeastState,
  ComputedStats,
  CoreSymbolId,
  DeityProgress,
  Rarity,
  TraitId,
} from '../types/game';
import { AugmentCoreIcon, SymbolSvg } from './SymbolIcons';
import { TraitPixelAvatar } from './PixelAvatars';
import { HologramAnchor } from './HologramPopover';
import { ArrowUpCircle, Sparkles, Gift, Anchor, BookOpen, Lock, Crown, Cpu, Layers, Pin, PinOff, Target } from 'lucide-react';

interface LeftRailProps {
  level: number;
  xp: number;
  maxSlots: number;
  usedSlots: number;
  coins: number;
  stats: ComputedStats;
  augmentIds: string[];
  tributePoints: number;
  tributeStreak: number;
  tributeClaimedThisDeadline: boolean;
  blackCoins: number;
  blessedSymbol: CoreSymbolId;
  onSelectBlessedSymbol: (sym: CoreSymbolId) => void;
  onBuyXp: () => void;
  onBuyXpBulk?: (clicks: number) => void;
  onBuyXpToNextLevel?: () => void;
  onOpenTribute: () => void;
  onOpenBlackMarket: () => void;
  onOpenTraitsCodex: () => void;
  onOpenDeitiesCodex: () => void;
  deityProgress: DeityProgress;
  unlockedDeities: TraitId[];
  awakenedDeityIds?: string[];
  pinnedDeityId?: TraitId | null;
  onTogglePinDeity?: (traitId: TraitId) => void;
  pinnedShopTraits?: TraitId[];
  onTogglePinShopTrait?: (traitId: TraitId) => void;
  pulsingTraits?: Partial<Record<TraitId, number>>;
  beastState?: BeastState;
  ambushSuppressDiagToggle?: boolean;
  onToggleAmbushDiag?: () => void;
  disabled: boolean;
}

const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

const RARITY_UNLOCK_HINT: Record<Rarity, string> = {
  common: 'Cấp 1+',
  uncommon: 'Cấp 1+',
  rare: 'Cấp 2+',
  epic: 'Cấp 5+',
  legendary: 'Cấp 8+',
};

export const LeftRail: React.FC<LeftRailProps> = React.memo(({
  level,
  xp,
  maxSlots,
  usedSlots,
  coins,
  stats,
  augmentIds,
  tributePoints,
  tributeStreak,
  tributeClaimedThisDeadline,
  blackCoins,
  blessedSymbol,
  onSelectBlessedSymbol,
  onBuyXp,
  onBuyXpBulk,
  onBuyXpToNextLevel,
  onOpenTribute,
  onOpenBlackMarket,
  onOpenTraitsCodex,
  onOpenDeitiesCodex,
  deityProgress,
  unlockedDeities,
  awakenedDeityIds = [],
  pinnedDeityId = null,
  onTogglePinDeity,
  pinnedShopTraits = [],
  onTogglePinShopTrait,
  pulsingTraits = {},
  beastState,
  ambushSuppressDiagToggle = false,
  onToggleAmbushDiag,
  disabled,
}) => {
  const awakenedDeitySet = useMemo(
    () => new Set([...awakenedDeityIds, ...unlockedDeities]),
    [awakenedDeityIds, unlockedDeities]
  );
  const levelCfg = getLevelConfig(level);
  const nextLevelCfg = level < MAX_LEVEL ? getLevelConfig(level + 1) : null;
  const isMaxLevel = level >= MAX_LEVEL;
  const effectiveXpCost = Math.max(
    1,
    Math.round(levelCfg.xpBuyCost * (1 - stats.xpCostDiscount)),
  );
  const canBuyXp = !isMaxLevel && !disabled && coins >= effectiveXpCost;
  const clicksToNextLevel = isMaxLevel
    ? 0
    : Math.max(1, Math.ceil((levelCfg.xpToNext - xp) / 4));
  const costToNextLevel = clicksToNextLevel * effectiveXpCost;
  const cost5Clicks = useMemo(() => {
    if (isMaxLevel) return 0;
    let total = 0;
    let simLv = level;
    let simXp = xp;
    for (let i = 0; i < 5 && simLv < MAX_LEVEL; i++) {
      const cfg = getLevelConfig(simLv);
      total += Math.max(1, Math.round(cfg.xpBuyCost * (1 - stats.xpCostDiscount)));
      simXp += 4;
      while (simLv < MAX_LEVEL && simXp >= getLevelConfig(simLv).xpToNext) {
        simXp -= getLevelConfig(simLv).xpToNext;
        simLv += 1;
      }
    }
    return total;
  }, [isMaxLevel, level, xp, stats.xpCostDiscount]);
  const canBuy5Xp = !isMaxLevel && !disabled && coins >= cost5Clicks && cost5Clicks > 0;
  const canBuyLevelUp =
    !isMaxLevel && !disabled && clicksToNextLevel > 1 && coins >= costToNextLevel;
  const xpPercent = isMaxLevel
    ? 100
    : Math.min(100, Math.round((xp / levelCfg.xpToNext) * 100));

  const visibleTraits: ActiveTraitState[] = useMemo(
    () =>
      [...stats.activeTraits]
        .filter((t) => t.count > 0)
        .sort((a, b) => {
          const aUniqueActive = a.trait.unique && a.activeTierIndex >= 0 ? 1 : 0;
          const bUniqueActive = b.trait.unique && b.activeTierIndex >= 0 ? 1 : 0;
          if (bUniqueActive !== aUniqueActive) return bUniqueActive - aUniqueActive;
          const aActive = a.activeTierIndex >= 0 ? 1 : 0;
          const bActive = b.activeTierIndex >= 0 ? 1 : 0;
          if (bActive !== aActive) return bActive - aActive;
          if (b.activeTierIndex !== a.activeTierIndex) {
            return b.activeTierIndex - a.activeTierIndex;
          }
          if (b.count !== a.count) return b.count - a.count;
          return 0;
        }),
    [stats.activeTraits],
  );

  const activeTraitCount = useMemo(
    () => visibleTraits.filter((t) => t.activeTierIndex >= 0).length,
    [visibleTraits],
  );

  const showTributeCard = stats.tributeTier > 0 || tributePoints > 0;
  const showContrabandCard = stats.contrabandTier > 0 || blackCoins > 0;
  const showBlessedCard = stats.canChooseBlessedSymbol;
  const nextTributeGoal =
    TRIBUTE_TIERS.find((t) => tributePoints < t.points)?.points ??
    TRIBUTE_TIERS[TRIBUTE_TIERS.length - 1].points;
  const tributeTierReady = stats.tributeTier >= 1;
  const contrabandTierReady = stats.contrabandTier >= 1;
  const canClaimTribute = tributeTierReady && tributePoints >= TRIBUTE_TIERS[0].points;
  const totalSymWeight = useMemo(
    () =>
      SYMBOL_LIST.reduce(
        (sum, s) => sum + Math.max(1, stats.symbolWeights[s.id]),
        0,
      ),
    [stats.symbolWeights],
  );
  const blessedPct = (
    (Math.max(1, stats.symbolWeights[blessedSymbol]) / totalSymWeight) *
    100
  ).toFixed(1);

  const levelHologramContent = (
    <div className="space-y-2.5 text-xs">
      <div className="flex items-center justify-between border-b border-cyan-400/25 pb-1.5">
        <span className="font-display font-bold text-cyan-200 uppercase tracking-wide">
          Cấp {level}/{MAX_LEVEL} · Cửa Hàng
        </span>
        <span className="font-mono-num text-[11px] text-amber-300 font-bold">
          {usedSlots}/{maxSlots} ô Bùa
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
          Tỉ lệ xuất hiện Bùa theo độ hiếm
        </div>
        {RARITY_ORDER.map((r) => {
          const pct = levelCfg.odds[r];
          const nextPct = nextLevelCfg ? nextLevelCfg.odds[r] : pct;
          const diff = nextPct - pct;
          return (
            <div key={r} className="space-y-0.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-xs"
                    style={{ backgroundColor: RARITY_META[r].colorHex }}
                  />
                  <span style={{ color: RARITY_META[r].colorHex }} className="font-semibold">
                    {RARITY_META[r].label}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    ({RARITY_UNLOCK_HINT[r]})
                  </span>
                </span>
                <span className="font-mono-num font-bold text-slate-100">
                  {pct}%
                  {nextLevelCfg && diff !== 0 && (
                    <span
                      className={`ml-1 text-[10px] ${
                        diff > 0 ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      ({diff > 0 ? `+${diff}` : diff}%)
                    </span>
                  )}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-black/50 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: RARITY_META[r].colorHex,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-cyan-400/20 pt-1.5 text-[11px] text-slate-300 flex items-center justify-between">
        {nextLevelCfg ? (
          <>
            <span>
              Cấp {level + 1}: <strong className="text-emerald-300">{nextLevelCfg.slots + stats.extraCharmSlots} ô Bùa</strong>
            </span>
            <span className="font-mono-num text-amber-300">Phím F: +4 XP</span>
          </>
        ) : (
          <span className="text-amber-300 font-semibold">Đã đạt Cấp tối đa {MAX_LEVEL}/{MAX_LEVEL}</span>
        )}
      </div>
    </div>
  );

  return (
    <aside className="flex h-full flex-col gap-2.5 overflow-hidden">
      {/* ── Level 1-16 & XP Module with Floating Hologram ── */}
      <HologramAnchor
        placement="right"
        tone="cyan"
        widthClass="w-80"
        content={levelHologramContent}
      >
        <section className="rounded-xl border border-cyan-400/25 bg-[#0B121D]/95 p-3 shadow-[0_6px_18px_rgba(0,0,0,0.4)] transition-colors hover:border-cyan-300/50">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-base font-bold text-cyan-50">
                  Cấp {level}/{MAX_LEVEL}
                </span>
                <span className="font-mono-num text-xs text-slate-400">
                  {isMaxLevel ? 'MAX' : `${xp}/${levelCfg.xpToNext} XP`}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                Ô Bùa:{' '}
                <span className="font-mono-num font-semibold text-cyan-200">
                  {usedSlots}/{maxSlots}
                </span>
                {stats.extraCharmSlots > 0 && (
                  <span className="text-emerald-300 font-mono-num">
                    {' '}
                    (+{stats.extraCharmSlots})
                  </span>
                )}
              </div>
            </div>

            {!isMaxLevel && (
              <button
                type="button"
                onClick={onBuyXp}
                disabled={!canBuyXp}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 ${
                  canBuyXp
                    ? 'border-amber-400/60 bg-gradient-to-b from-amber-500/25 to-amber-900/35 text-amber-200 hover:border-amber-300 hover:brightness-110 active:scale-[0.97] cursor-pointer'
                    : 'border-slate-700 bg-[#101826] text-slate-500 cursor-not-allowed'
                }`}
              >
                <ArrowUpCircle className="h-3.5 w-3.5" />
                <span className="font-mono-num">+4 XP · {formatMoney(effectiveXpCost)} Φ</span>
              </button>
            )}
          </div>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#060A11] border border-cyan-500/20">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${xpPercent}%`,
                background: 'linear-gradient(90deg, #06B6D4, #FBBF24)',
              }}
            />
          </div>

          {!isMaxLevel && clicksToNextLevel > 1 && (onBuyXpBulk || onBuyXpToNextLevel) && (
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {onBuyXpBulk && (
                <button
                  type="button"
                  onClick={() => onBuyXpBulk(5)}
                  disabled={!canBuy5Xp}
                  title="Mua nhanh 5 lần (+20 XP)"
                  className={`flex items-center justify-between rounded-md border px-2 py-1 text-[10px] font-bold transition-all whitespace-nowrap ${
                    canBuy5Xp
                      ? 'border-cyan-400/45 bg-cyan-950/45 text-cyan-100 hover:border-cyan-300 hover:bg-cyan-900/50 active:scale-[0.98] cursor-pointer'
                      : 'border-slate-800 bg-[#0B111C] text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span>×5 (+20 XP)</span>
                  <span className="font-mono-num text-amber-300/90">
                    {formatMoney(cost5Clicks)} Φ
                  </span>
                </button>
              )}
              {onBuyXpToNextLevel && (
                <button
                  type="button"
                  onClick={onBuyXpToNextLevel}
                  disabled={!canBuyLevelUp}
                  title={`Mua đủ ${clicksToNextLevel} lần để lên thẳng Cấp ${level + 1}`}
                  className={`flex items-center justify-between rounded-md border px-2 py-1 text-[10px] font-bold transition-all whitespace-nowrap ${
                    canBuyLevelUp
                      ? 'border-amber-400/55 bg-amber-950/45 text-amber-100 hover:border-amber-300 hover:bg-amber-900/50 active:scale-[0.98] cursor-pointer'
                      : 'border-slate-800 bg-[#0B111C] text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span>Lên Cấp {level + 1}</span>
                  <span className="font-mono-num text-amber-300/90">
                    {formatMoney(costToNextLevel)} Φ
                  </span>
                </button>
              )}
            </div>
          )}

          <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[#060A11] border border-white/10">
            {RARITY_ORDER.map((r) => {
              const pct = levelCfg.odds[r];
              if (pct <= 0) return null;
              return (
                <div
                  key={r}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: RARITY_META[r].colorHex,
                  }}
                />
              );
            })}
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono-num">
            {RARITY_ORDER.map((r) => (
              <div key={r} className="flex items-center gap-1">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-xs shrink-0"
                  style={{ backgroundColor: RARITY_META[r].colorHex }}
                />
                <span
                  className={
                    r === 'legendary' && levelCfg.odds[r] > 0
                      ? 'font-bold text-amber-300'
                      : r === 'epic' && levelCfg.odds[r] > 0
                        ? 'font-semibold text-purple-300'
                        : r === 'rare' && levelCfg.odds[r] > 0
                          ? 'text-sky-300'
                          : 'text-slate-400'
                  }
                >
                  {levelCfg.odds[r]}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </HologramAnchor>

      {/* ── Active Special Trait Vaults (Ban Phước, Hòm Phúc Lộc, Kho Ngoại Binh & Phục Kích) ── */}
      {(showBlessedCard || showTributeCard || showContrabandCard || stats.ambushCanSuppressDiag) && (
        <section className="space-y-2">
          {showBlessedCard && (
            <HologramAnchor
              placement="right"
              tone="magenta"
              widthClass="w-72"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="font-display font-bold text-fuchsia-200 uppercase">
                    Ban Phước · {SYMBOLS[blessedSymbol].name}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Chọn 1 ký hiệu bất kỳ để dồn trọng số xuất hiện và gia tăng giá trị gốc theo mốc Ban Phước đang kích hoạt.
                  </p>
                  <div className="font-mono-num text-[11px] text-fuchsia-300">
                    Tỉ lệ hiện tại: <strong>{blessedPct}%</strong> · Giá trị:{' '}
                    <strong>{stats.symbolValues[blessedSymbol]} Φ</strong>
                  </div>
                </div>
              }
            >
              <div className="rounded-xl border border-fuchsia-400/45 bg-[#190F22]/95 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      key={pulsingTraits.blessed ? `blessed-card-${pulsingTraits.blessed}` : 'blessed-card'}
                      className={`rounded-lg ${pulsingTraits.blessed ? 'animate-trait-icon-jump ring-2 ring-fuchsia-300/80' : ''}`}
                      style={
                        pulsingTraits.blessed
                          ? { boxShadow: '0 0 14px #F472B6' }
                          : undefined
                      }
                    >
                      <TraitPixelAvatar
                        traitId="blessed"
                        active
                        accentHex="#E879F9"
                        sizeClass="h-6 w-6"
                      />
                    </div>
                    <span className="truncate text-xs font-bold text-fuchsia-100">
                      Ban Phước: {SYMBOLS[blessedSymbol].shortName}
                    </span>
                  </div>
                  <span className="font-mono-num text-[10px] font-bold text-fuchsia-300 whitespace-nowrap shrink-0">
                    {blessedPct}% · {stats.symbolValues[blessedSymbol]} Φ
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-7 gap-1">
                  {SYMBOL_LIST.map((sym) => {
                    const selected = sym.id === blessedSymbol;
                    return (
                      <button
                        type="button"
                        key={sym.id}
                        onClick={() => onSelectBlessedSymbol(sym.id)}
                        disabled={disabled}
                        className={`flex flex-col items-center justify-center rounded-md border p-1 transition-all ${
                          selected
                            ? 'border-fuchsia-400 bg-fuchsia-900/50 ring-1 ring-fuchsia-400/70'
                            : 'border-slate-700 bg-[#0D131F] hover:border-fuchsia-400/55 hover:bg-fuchsia-950/40'
                        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                        title={`Ban Phước cho ${sym.name}`}
                      >
                        <SymbolSvg symbolId={sym.id} className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </HologramAnchor>
          )}

          {showTributeCard && (
            <HologramAnchor
              placement="right"
              tone="amber"
              widthClass="w-72"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="font-display font-bold text-amber-200 uppercase">
                    Hòm Phúc Lộc ({tributePoints} điểm · Chuỗi {Math.min(5, tributeStreak)}/5)
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Điểm tăng thêm ở <strong>Hiệp 2 (+35%)</strong> và <strong>Hiệp 3 (+80%)</strong>. Giữ điểm tích <strong>Chuỗi &amp; Hào Quang</strong>; Đập Hòm tiêu thụ toàn bộ điểm.
                  </p>
                  <div className="font-mono-num text-[11px] text-amber-300">
                    Hào Quang: +{stats.tributeHoardSymBonus.toFixed(2)}× Ký hiệu · +{stats.tributeHoardPatBonus.toFixed(2)}× Mẫu hình
                  </div>
                </div>
              }
            >
              <div className="rounded-xl border border-amber-400/45 bg-[#1B170D]/95 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Gift className="h-4 w-4 shrink-0 text-amber-300" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-100">
                        <span>Hòm Phúc Lộc</span>
                        {tributeStreak > 0 && (
                          <span className="font-mono-num text-[10px] text-emerald-300">
                            🔥{Math.min(5, tributeStreak)}
                          </span>
                        )}
                      </div>
                      <div className="font-mono-num text-[11px] text-amber-300/85">
                        {tributePoints} / {nextTributeGoal} điểm
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenTribute}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !tributeTierReady
                        ? 'border border-rose-500/40 bg-rose-950/50 text-rose-300 hover:bg-rose-900/50'
                        : canClaimTribute && !tributeClaimedThisDeadline
                          ? 'bg-amber-400 text-[#120E05] hover:bg-amber-300'
                          : 'border border-amber-400/40 bg-[#14120B] text-amber-300 hover:bg-amber-950/50'
                    }`}
                  >
                    {!tributeTierReady ? (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Cần (2)</span>
                      </>
                    ) : tributeClaimedThisDeadline ? (
                      'Đã Đập'
                    ) : canClaimTribute ? (
                      'Đập Hòm'
                    ) : (
                      'Xem Hòm'
                    )}
                  </button>
                </div>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-black/55">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((tributePoints / nextTributeGoal) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </HologramAnchor>
          )}

          {showContrabandCard && (
            <HologramAnchor
              placement="right"
              tone="amber"
              widthClass="w-72"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="font-display font-bold text-orange-200 uppercase">
                    Kho Ngoại Binh ({blackCoins} Huy Hiệu Đen)
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Nhận Huy Hiệu Đen khi trả nợ sớm hoặc hạ Boss để nạp <strong>Vũ Khí Tác Chiến</strong> hoặc mua <strong>Hàng Lậu Vĩnh Viễn</strong>.
                  </p>
                  {(stats.contrabandRoundOverdrive ||
                    stats.contrabandBossBreaker ||
                    stats.contrabandSilverBullets) && (
                    <div className="font-mono-num text-[11px] text-emerald-300">
                      Đang nạp:{' '}
                      {[
                        stats.contrabandRoundOverdrive ? 'Quá Tải ×1.25' : '',
                        stats.contrabandBossBreaker ? 'Phá Boss' : '',
                        stats.contrabandSilverBullets ? 'Đạn Bạc' : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  )}
                </div>
              }
            >
              <div className="rounded-xl border border-orange-400/45 bg-[#1D130E]/95 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Anchor className="h-4 w-4 shrink-0 text-orange-400" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-orange-100">Kho Ngoại Binh</div>
                      <div className="font-mono-num text-[11px] text-orange-300">
                        {blackCoins} Huy Hiệu Đen
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBlackMarket}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      contrabandTierReady
                        ? 'bg-orange-500 text-white hover:bg-orange-400'
                        : 'border border-rose-500/40 bg-rose-950/50 text-rose-300 hover:bg-rose-900/50'
                    }`}
                  >
                    {contrabandTierReady ? (
                      'Chợ Đen'
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Cần (2)</span>
                      </>
                    )}
                  </button>
                </div>
                {(stats.contrabandRoundOverdrive ||
                  stats.contrabandBossBreaker ||
                  stats.contrabandSilverBullets) && (
                  <div className="mt-1.5 flex flex-wrap gap-1 text-[10px] font-mono-num">
                    {stats.contrabandRoundOverdrive && (
                      <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-cyan-200 border border-cyan-400/35">
                        ×1.25 Hiệp
                      </span>
                    )}
                    {stats.contrabandBossBreaker && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-200 border border-emerald-400/35">
                        Phá Boss
                      </span>
                    )}
                    {stats.contrabandSilverBullets && (
                      <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-200 border border-sky-400/35">
                        Đạn Bạc
                      </span>
                    )}
                  </div>
                )}
              </div>
            </HologramAnchor>
          )}

          {stats.ambushCanSuppressDiag && onToggleAmbushDiag && (
            <HologramAnchor
              placement="right"
              tone="cyan"
              widthClass="w-72"
              content={
                <div className="space-y-1.5 text-xs">
                  <div className="font-display font-bold text-blue-200 uppercase">
                    Phục Kích (6)+ · Tắt Chéo-3
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Khi <strong>BẬT</strong>, hệ thống bỏ qua thêm mẫu <strong>Chéo-3</strong> (bên cạnh Ngang-3 / Dọc-3) để dễ dàng tích chuỗi lượt trượt cao hơn cho cú nổ Phục Kích &amp; Nyx-Shadow.
                  </p>
                </div>
              }
            >
              <div className="rounded-xl border border-blue-400/45 bg-[#0D1728]/95 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-blue-100">
                      Phục Kích · Tắt Chéo-3
                    </div>
                    <div className="font-mono-num text-[10px] text-blue-300/85">
                      {ambushSuppressDiagToggle
                        ? 'Đang bỏ qua Chéo-3 để gom chuỗi'
                        : 'Đang giữ Chéo-3 bình thường'}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={onToggleAmbushDiag}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      ambushSuppressDiagToggle
                        ? 'bg-blue-500 text-white hover:bg-blue-400'
                        : 'border border-blue-400/40 bg-[#0B1220] text-blue-200 hover:bg-blue-950/60'
                    }`}
                  >
                    {ambushSuppressDiagToggle ? 'BẬT' : 'TẮT'}
                  </button>
                </div>
              </div>
            </HologramAnchor>
          )}
        </section>
      )}

      {/* ── Traits Panel (Hologram on hover for every Trait!) ── */}
      <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-cyan-400/25 bg-[#0B121D]/95 p-3 shadow-[0_6px_18px_rgba(0,0,0,0.4)]">
        <div className="mb-1 flex items-center justify-between gap-1.5">
          <h2 className="font-display text-sm font-bold text-cyan-50 tracking-wide truncate">
            Tộc / Hệ{' '}
            {activeTraitCount > 0 && (
              <span className="font-mono-num text-emerald-300">({activeTraitCount})</span>
            )}
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDeitiesCodex}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                unlockedDeities.length > 0
                  ? 'text-amber-300 hover:text-amber-100'
                  : 'text-amber-300/80 hover:text-amber-200'
              }`}
              title="Mỗi ván chỉ triệu hồi được tối đa 1 Vị Thần Đại Diện"
            >
              <Crown className="h-3 w-3" />
              <span>Thần ({Math.min(1, unlockedDeities.length)}/1)</span>
            </button>
            <button
              type="button"
              onClick={onOpenTraitsCodex}
              className="inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-100 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="h-3 w-3" />
              <span>Tộc</span>
            </button>
          </div>
        </div>

        {/* Active Pinned Target Deity Banner (Anti-Accidental Summon Guard) */}
        {unlockedDeities.length === 0 && pinnedDeityId && (
          <div className="mb-1.5 flex items-center justify-between gap-2 rounded-md border border-amber-400/45 bg-amber-950/35 px-2 py-1 text-[10px]">
            <span className="truncate text-amber-200">
              <strong className="text-amber-300">Ghim Thần:</strong>{' '}
              {awakenedDeitySet.has(pinnedDeityId)
                ? DEITIES[pinnedDeityId].name
                : `??? (Tộc ${TRAITS[pinnedDeityId].name})`}{' '}
              (chỉ triệu hồi Thần này)
            </span>
            {onTogglePinDeity && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePinDeity(pinnedDeityId);
                }}
                className="inline-flex items-center gap-0.5 text-amber-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                title="Bỏ ghim Thần mục tiêu"
              >
                <PinOff className="h-3 w-3" />
                <span>Bỏ</span>
              </button>
            )}
          </div>
        )}

        <div className="vault-scroll flex-1 space-y-1.5 overflow-y-auto pt-5 pb-3 px-2 -mx-2">
          {visibleTraits.length === 0 ? (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center rounded-lg border border-dashed border-cyan-500/20 bg-[#070D16] px-4 py-5 text-center">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/20 bg-[#0B1522] text-cyan-400/70">
                <Layers className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-slate-300">
                Chưa có Tộc / Hệ nào trên kệ
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Tộc và Hệ sẽ xuất hiện khi trang bị Bùa.
              </p>
              <button
                type="button"
                onClick={onOpenTraitsCodex}
                className="mt-2.5 text-[11px] font-semibold text-cyan-300 underline underline-offset-4 hover:text-cyan-100 cursor-pointer"
              >
                Tra cứu {stats.activeTraits.length} Tộc / Hệ
              </button>
            </div>
          ) : (
            visibleTraits.map((item) => {
              const isActive = item.activeTierIndex >= 0;
              const isUnique = Boolean(item.trait.unique);
              const pulseSeq = pulsingTraits[item.trait.id];
              const isPulsing = Boolean(pulseSeq);
              const deity = DEITIES[item.trait.id];
              const deityUnlocked = unlockedDeities.includes(item.trait.id);
              const isDeityEverSummoned = deityUnlocked || awakenedDeitySet.has(item.trait.id);
              const displayDeityName = isDeityEverSummoned ? deity.name : '???';
              const deityQuest = evaluateDeityQuestStatus(item.trait.id, {
                progress: deityProgress,
                activeTraits: stats.activeTraits,
                level,
                augmentCount: augmentIds.length,
                tributePoints,
              });
              const deityPct = Math.min(
                100,
                Math.round((deityQuest.current / Math.max(1, deityQuest.target)) * 100),
              );

              const traitHologram = (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2 border-b border-cyan-400/25 pb-1.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TraitPixelAvatar
                        traitId={item.trait.id}
                        active={isActive}
                        unique={isUnique}
                        accentHex={item.trait.accentHex}
                        sizeClass="h-8 w-8"
                      />
                      <span className="font-display font-bold text-white truncate">
                        {item.trait.name}
                      </span>
                    </div>
                    <span className="font-pixel text-xs text-amber-300 shrink-0">
                      {item.count}
                      {isUnique ? ' ★' : ''}
                    </span>
                  </div>

                  <p className="text-[11px] leading-snug text-slate-300">
                    {item.trait.tagline}
                  </p>

                  <div className="text-[10px] text-cyan-200/85 font-mono-num">
                    Bùa khác tên: {item.rawCount}/{TOTAL_UNIQUE_CHARMS_BY_TRAIT[item.trait.id]}
                    {item.deityBonus > 0 ? ` + ${item.deityBonus} Thần` : ''}
                    {!isUnique && item.count - item.rawCount - item.deityBonus > 0
                      ? ` + ${item.count - item.rawCount - item.deityBonus} Lõi/Đế Vương/Chợ Đen`
                      : ''}
                  </div>

                  {item.trait.id === 'aegis' && (
                    <div className="rounded border border-cyan-400/35 bg-cyan-950/40 px-2 py-1.5 font-mono-num text-[10px] text-cyan-100 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span>Máu: {stats.effectiveHp}/{stats.maxHp}</span>
                        <span className="text-cyan-300 font-bold">Khiên: {stats.currentShield}/{stats.maxShield}</span>
                      </div>
                      <div className="text-emerald-300">
                        Cộng từ Máu: +{stats.aegisCurrentHpBonusSym.toFixed(2)}× Ký hiệu · +{stats.aegisCurrentHpBonusPat.toFixed(2)}× Mẫu hình
                      </div>
                      {(stats.shieldPerDeadline > 0 || stats.shieldPerRound > 0) && (
                        <div className="text-sky-200">
                          Tạo Khiên: +{stats.shieldPerDeadline}/Kỳ · +{stats.shieldPerRound}/Hiệp
                        </div>
                      )}
                    </div>
                  )}

                  {item.trait.id === 'bloodfury' && (
                    <div className="rounded border border-rose-500/40 bg-rose-950/45 px-2 py-1.5 font-mono-num text-[10px] text-rose-100 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span>Máu đã mất: <strong className="text-rose-300">{stats.missingHp} Máu</strong></span>
                        <span>({stats.effectiveHp}/{stats.maxHp})</span>
                      </div>
                      <div className="text-amber-300">
                        Cuồng Huyết: +{stats.bloodfuryMissingHpBonusSym.toFixed(2)}× Ký hiệu · +{stats.bloodfuryMissingHpBonusPat.toFixed(2)}× Mẫu hình
                      </div>
                      {stats.hpCostDiscount > 0 && (
                        <div className="text-rose-200">
                          Giảm giá máu Cửa Hàng: -{Math.round(stats.hpCostDiscount * 100)}%
                        </div>
                      )}
                    </div>
                  )}

                  {item.trait.id === 'four_horsemen' && (
                    <div className="rounded border border-slate-300/40 bg-slate-900/70 px-2 py-1.5 font-mono-num text-[10px] text-slate-100 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-rose-300">
                          {stats.fourHorsemenActive ? 'CHẾ ĐỘ KHÓA CHỮ L: BẬT' : 'CHƯA KÍCH HOẠT'}
                        </span>
                        <span className="text-slate-300">
                          Thần +1 mốc
                        </span>
                      </div>
                      <div className="text-amber-300">
                        L-3: ×{stats.patternValues.l_corner.toFixed(1)} · L-4: ×{stats.patternValues.l_small.toFixed(1)} · L-5: ×{stats.patternValues.l_grand.toFixed(1)}
                      </div>
                      <div className="text-slate-300">
                        {stats.fourHorsemenActive
                          ? 'Chỉ tính tiền 3 mẫu Chữ L · 14 mẫu thường bị vô hiệu hóa'
                          : 'Kích (1) sẽ bật Chữ L và vô hiệu hóa toàn bộ mẫu thường'}
                      </div>
                    </div>
                  )}

                  {item.trait.id === 'clockwork' && stats.clockworkRedButtonBonus > 0 && (
                    <div className="rounded border border-amber-400/40 bg-amber-950/40 px-2 py-1.5 font-mono-num text-[10px] text-amber-100 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span>Nút Đỏ Cơ Giới:</span>
                        <span className="font-bold text-amber-300">
                          +{Math.round(stats.clockworkRedButtonBonus * 100)}%/lần bấm
                        </span>
                      </div>
                      {stats.clockworkActiveRedButtonMult > 1.001 && (
                        <div className="text-emerald-300 font-bold">
                          Đang kích hoạt Hiệp này: ×{stats.clockworkActiveRedButtonMult.toFixed(2)} thưởng cuối
                        </div>
                      )}
                    </div>
                  )}

                  {item.trait.id === 'beast_tamer' && beastState?.beastId && (
                    <div className="rounded border border-lime-400/45 bg-lime-950/40 px-2 py-1.5 font-mono-num text-[10px] text-lime-100 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-lime-300">
                          {getBeastDisplayName(beastState)}
                        </span>
                        <span className="text-amber-300">
                          Lv.{beastState.level}/
                          {stats.beastDeityUncapped
                            ? BEAST_DEITY_MAX_LEVEL
                            : BEAST_MAX_BASE_LEVEL}
                        </span>
                      </div>
                      <div className="text-slate-200">
                        XP:{' '}
                        {beastState.level >= BEAST_DEITY_MAX_LEVEL
                          ? `MAX (Đỉnh Lv.${BEAST_DEITY_MAX_LEVEL})`
                          : beastState.level >= BEAST_MAX_BASE_LEVEL && !stats.beastDeityUncapped
                            ? 'MAX (Triệu hồi Thần để phá trần)'
                            : `${beastState.xp}/${BEAST_XP_PER_LEVEL}`}{' '}
                        · Đã ăn: {beastState.totalEaten} ô{' '}
                        <span className="text-slate-400">
                          (tích lũy {Math.min(stats.beastMaxEatStacks, beastState.eatStatStacks)}/{stats.beastMaxEatStacks})
                        </span>
                      </div>
                      <div className="text-emerald-200">
                        Đang cộng: <strong className="text-amber-300">+{stats.beastBonusSymMult.toFixed(2)}× Ký hiệu</strong> ·{' '}
                        <strong className="text-cyan-300">+{stats.beastBonusPatMult.toFixed(2)}× Mẫu hình</strong> ·{' '}
                        <strong className="text-lime-300">+{stats.beastBonusLuck} May Mắn</strong>
                      </div>
                      <div className="text-amber-200/95 text-[9.5px]">
                        Nhả Xu khi ăn: {Math.round(stats.beastSpitPercent * 100)}% giá trị ô × {(stats.beastSpitLevelMult * stats.beastSpitCoinsMult).toFixed(2)}×
                      </div>
                      <div className="text-slate-300 text-[9.5px]">
                        Tăng trưởng: +{stats.beastPerEatSymScale.toFixed(3)}× Ký hiệu, +{stats.beastPerEatPatScale.toFixed(3)}× Mẫu hình/ô · +
                        {stats.beastPerLvSymScale.toFixed(2)}× Ký hiệu, +{stats.beastPerLvPatScale.toFixed(2)}× Mẫu hình, +
                        {stats.beastPerLvLuckScale} May Mắn/cấp
                      </div>
                      {beastState.permanentCloverBonus > 0 && (
                        <div className="text-emerald-300">
                          Bạch Lộc: +{beastState.permanentCloverBonus} giá trị gốc Cỏ 4 Lá
                        </div>
                      )}
                      {beastState.dragonForm === 'water' && (
                        <div className="text-sky-300">
                          Bể Thủy Triều: {formatMoney(beastState.tidalPool)}Φ · {beastState.tidalStacks} tầng (×
                          {getTidalReleaseMultiplier(beastState.tidalStacks).toFixed(2)})
                        </div>
                      )}
                      {stats.beastOvercapLevels > 0 && (
                        <div className="text-amber-300">
                          Feralis-Ω Phá Trần (+{stats.beastOvercapLevels} cấp): ×
                          {stats.beastOvercapFinalMult.toFixed(2)} thưởng cuối
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-1.5 pt-0.5">
                    {item.trait.breakpoints.map((bp, idx) => {
                      const reached = item.activeTierIndex >= idx;
                      const currentTier = item.activeTierIndex === idx;
                      const isCapstone = Boolean(bp.capstone);
                      return (
                        <div
                          key={bp.count}
                          className={`rounded px-2 py-1 text-[11px] leading-snug border ${
                            isCapstone
                              ? currentTier
                                ? 'border-amber-300/75 bg-amber-950/55 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                                : 'border-amber-400/25 bg-amber-950/15 text-amber-200/60'
                              : currentTier
                                ? 'border-emerald-400/50 bg-emerald-950/45 text-emerald-100'
                                : reached
                                  ? 'border-cyan-400/25 bg-black/35 text-slate-200'
                                  : 'border-white/5 bg-black/20 text-slate-500'
                          }`}
                        >
                          <span
                            className={`font-mono-num font-bold mr-1.5 ${
                              isCapstone
                                ? currentTier
                                  ? 'text-amber-300'
                                  : 'text-amber-400/75'
                                : currentTier
                                  ? 'text-emerald-300'
                                  : reached
                                    ? 'text-amber-300'
                                    : 'text-slate-500'
                            }`}
                          >
                            {isCapstone ? `★(${bp.count})` : `(${bp.count})`}
                          </span>
                          {maskDeityNamesInText(bp.summary, awakenedDeitySet)}
                        </div>
                      );
                    })}
                  </div>

                  {/* Representative Deity & Ultra-Hard Quest Progress */}
                  <div
                    className={`rounded-lg border p-2 space-y-1 ${
                      deityUnlocked
                        ? 'border-amber-400/55 bg-amber-950/35'
                        : 'border-white/12 bg-black/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 font-display text-[11px] font-bold"
                        style={{ color: deity.accentHex }}
                      >
                        <Crown className="h-3 w-3 shrink-0" />
                        <span>Thần: {displayDeityName}</span>
                      </span>
                      <span
                        className={`font-mono-num text-[10px] font-bold shrink-0 ${
                          deityUnlocked
                            ? 'text-emerald-300'
                            : unlockedDeities.length >= 1
                              ? 'text-slate-400'
                              : 'text-amber-300'
                        }`}
                      >
                        {deityUnlocked
                          ? (deity.traitBonus ?? 2) > 0
                            ? `GIÁNG LÂM (+${deity.traitBonus ?? 2})`
                            : 'GIÁNG LÂM (PHÁ TRẦN)'
                          : unlockedDeities.length >= 1
                            ? 'ĐÃ KHÓA (1/1)'
                            : `${Math.min(deityQuest.current, deityQuest.target)}/${deityQuest.target}`}
                      </span>
                    </div>
                    {deityUnlocked ? (
                      <p className="text-[10px] leading-snug text-amber-100/95">
                        <strong>{deity.powerName}:</strong> {deity.powerSummary}
                      </p>
                    ) : unlockedDeities.length >= 1 ? (
                      <div className="space-y-0.5 text-[10px] leading-snug text-slate-400">
                        {!isDeityEverSummoned && (
                          <p className="text-slate-300">
                            Sức mạnh: <strong className="font-mono-num text-amber-300">?</strong> (Chưa từng triệu hồi)
                          </p>
                        )}
                        <p>
                          Ván này đã triệu hồi {DEITIES[unlockedDeities[0]].name} (tối đa 1 Thần/ván).
                        </p>
                      </div>
                    ) : (
                      <>
                        <p className="text-[10px] leading-snug text-slate-300">
                          {deity.questDescription}
                        </p>
                        {!isDeityEverSummoned && (
                          <p className="text-[10px] italic text-slate-400">
                            Sức mạnh: <strong className="not-italic font-mono-num text-amber-300">?</strong> (Triệu hồi lần đầu để mở khóa)
                          </p>
                        )}
                        <div className="h-1 w-full rounded-full bg-black/60 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${deityPct}%`,
                              backgroundColor: deity.accentHex,
                            }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );

              return (
                <HologramAnchor
                  key={item.trait.id}
                  placement="right"
                  tone={isUnique && isActive ? 'amber' : 'cyan'}
                  widthClass="w-80"
                  content={traitHologram}
                >
                  <div
                    data-trait-id={item.trait.id}
                    data-trait-pulsing={isPulsing ? 'true' : 'false'}
                    style={
                      isPulsing
                        ? {
                            borderColor: item.trait.accentHex,
                            boxShadow: `0 0 26px ${item.trait.accentHex}AA, inset 0 0 16px ${item.trait.accentHex}44`,
                          }
                        : undefined
                    }
                    className={`relative overflow-hidden rounded-lg border transition-all duration-300 px-2.5 py-2 cursor-help ${
                      isPulsing ? 'animate-trait-card-activate z-20 ' : ''
                    }${
                      deityUnlocked
                        ? 'border-amber-400/75 bg-gradient-to-r from-amber-500/20 via-[#151822] to-[#0F1826] shadow-[0_0_12px_rgba(251,191,36,0.16)]'
                        : pinnedDeityId === item.trait.id && unlockedDeities.length === 0
                          ? 'border-amber-300/70 bg-gradient-to-r from-amber-500/12 to-[#101C2C]'
                          : isUnique && isActive
                            ? 'border-amber-400/65 bg-gradient-to-r from-amber-500/18 to-[#0F1826]'
                            : isActive
                              ? 'border-cyan-400/40 bg-[#101C2C] hover:border-cyan-300/70'
                              : 'border-slate-800 bg-[#0C1420] opacity-80 hover:opacity-100 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          key={pulseSeq ?? 0}
                          className={`relative shrink-0 rounded-lg ${isPulsing ? 'animate-trait-icon-jump' : ''}`}
                          style={
                            isPulsing
                              ? {
                                  boxShadow: `0 0 16px ${item.trait.accentHex}`,
                                }
                              : undefined
                          }
                        >
                          {isPulsing && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-1 rounded-lg opacity-65"
                              style={{ backgroundColor: item.trait.accentHex }}
                            />
                          )}
                          <div className="relative z-10">
                            <TraitPixelAvatar
                              traitId={item.trait.id}
                              active={isActive}
                              unique={isUnique}
                              accentHex={item.trait.accentHex}
                              sizeClass="h-7 w-7"
                            />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {deityUnlocked && (
                              <Crown
                                className="h-3 w-3 shrink-0"
                                style={{ color: deity.accentHex }}
                              />
                            )}
                            {!deityUnlocked &&
                              unlockedDeities.length === 0 &&
                              deityPct >= 80 && (
                                <span
                                  title={`Nhiệm vụ Thần ${isDeityEverSummoned ? deity.name : `??? (Tộc ${item.trait.name})`} đã đạt ${deityPct}%`}
                                  className="inline-flex shrink-0 animate-pulse"
                                >
                                  <Crown className="h-3.5 w-3.5 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
                                </span>
                              )}
                            <span
                              className={`truncate text-xs font-semibold ${
                                deityUnlocked || (isUnique && isActive)
                                  ? 'text-amber-200'
                                  : isActive
                                    ? 'text-cyan-50'
                                    : 'text-slate-400'
                              }`}
                            >
                              {item.trait.name}
                            </span>
                            <span
                              className={`font-mono-num text-xs font-bold ${
                                isActive ? 'text-amber-300' : 'text-slate-500'
                              }`}
                            >
                              {item.count}
                            </span>
                            {item.deityBonus > 0 ? (
                              <span
                                className="font-mono-num text-[10px] font-bold"
                                style={{ color: deity.accentHex }}
                              >
                                (+{item.deityBonus} Thần)
                              </span>
                            ) : (
                              !isUnique &&
                              item.count > item.rawCount && (
                                <span className="font-mono-num text-[10px] font-semibold text-cyan-300">
                                  (+{item.count - item.rawCount})
                                </span>
                              )
                            )}
                          </div>
                          <div className="font-mono-num text-[10px] text-slate-500 flex flex-wrap items-center">
                            {isUnique && (
                              <span className="text-amber-300 font-sans font-semibold mr-1.5">
                                Độc Nhất
                              </span>
                            )}
                            {item.trait.breakpoints.map((bp, idx) => (
                              <React.Fragment key={bp.count}>
                                {idx > 0 && <span className="mx-1">/</span>}
                                <span
                                  className={
                                    bp.capstone
                                      ? item.activeTierIndex === idx
                                        ? 'font-bold text-amber-300'
                                        : 'text-amber-400/60'
                                      : item.activeTierIndex === idx
                                        ? 'font-bold text-emerald-300'
                                        : ''
                                  }
                                >
                                  {bp.count}
                                  {bp.capstone ? '★' : ''}
                                </span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {onTogglePinShopTrait && (() => {
                          const isShopPinned = pinnedShopTraits.includes(item.trait.id);
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTogglePinShopTrait(item.trait.id);
                              }}
                              title={
                                isShopPinned
                                  ? `Bỏ đánh dấu ${item.trait.name} trong Cửa Hàng`
                                  : `Đánh dấu ${item.trait.name} để làm nổi bật Bùa trong Cửa Hàng`
                              }
                              aria-label={`Đánh dấu ${item.trait.name} trong Cửa Hàng`}
                              className={`flex h-5 w-5 items-center justify-center rounded border transition-colors cursor-pointer ${
                                isShopPinned
                                  ? 'border-cyan-300/85 bg-cyan-500/25 text-cyan-200'
                                  : 'border-slate-700/70 bg-[#080E18] text-slate-500 hover:border-cyan-400/50 hover:text-cyan-300'
                              }`}
                            >
                              <Target className="h-2.5 w-2.5" />
                            </button>
                          );
                        })()}
                        {/* Target Deity Pin/Lock button to prevent accidentally summoning the wrong God */}
                        {unlockedDeities.length === 0 && onTogglePinDeity && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePinDeity(item.trait.id);
                            }}
                            title={
                              pinnedDeityId === item.trait.id
                                ? `Đang ghim Thần ${isDeityEverSummoned ? deity.name : `??? (Tộc ${item.trait.name})`} — Bấm để bỏ ghim`
                                : `Ghim Thần ${isDeityEverSummoned ? deity.name : `??? (Tộc ${item.trait.name})`} (chỉ triệu hồi Thần này)`
                            }
                            aria-label={`Ghim Thần ${isDeityEverSummoned ? deity.name : `??? (${item.trait.name})`}`}
                            className={`flex h-5 w-5 items-center justify-center rounded border transition-colors cursor-pointer ${
                              pinnedDeityId === item.trait.id
                                ? 'border-amber-300/80 bg-amber-500/25 text-amber-200'
                                : 'border-slate-700/70 bg-[#080E18] text-slate-500 hover:border-amber-400/50 hover:text-amber-300'
                            }`}
                          >
                            <Pin className="h-2.5 w-2.5" />
                          </button>
                        )}
                        {(() => {
                          const isCapstoneActive =
                            item.activeTierIndex === item.trait.breakpoints.length - 1 &&
                            Boolean(item.trait.breakpoints[item.activeTierIndex]?.capstone);
                          return (
                            <span
                              className={`font-mono-num text-[10px] font-bold shrink-0 ${
                                isCapstoneActive
                                  ? 'text-amber-300'
                                  : isActive
                                    ? 'text-emerald-300'
                                    : 'text-slate-600'
                              }`}
                            >
                              {isCapstoneActive ? 'MAX ★' : isActive ? 'ACTIVE' : '—'}
                            </span>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Ultra-slim 2px Deity Quest Progress Bar along bottom edge */}
                    {!deityUnlocked &&
                      unlockedDeities.length === 0 &&
                      deityQuest.current > 0 && (
                        <div
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-black/50"
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full transition-[width] duration-300 ${
                              deityPct >= 80 ? 'animate-pulse' : ''
                            }`}
                            style={{
                              width: `${deityPct}%`,
                              backgroundColor:
                                deityPct >= 80 ? '#FBBF24' : deity.accentHex,
                            }}
                          />
                        </div>
                      )}
                  </div>
                </HologramAnchor>
              );
            })
          )}
        </div>
      </section>

      {/* ── Active Augments (Hologram on hover for every Augment!) ── */}
      <section className="rounded-xl border border-cyan-400/25 bg-[#0B121D]/95 p-3 shadow-[0_6px_18px_rgba(0,0,0,0.4)]">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-xs font-bold text-cyan-50 tracking-wide">
            Lõi Công Nghệ ({augmentIds.length})
          </h2>
          <span className="font-mono-num text-[10px] text-slate-500">KH 2·5·8·12…</span>
        </div>

        {augmentIds.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-slate-700/80 bg-[#070C14] px-3 py-2 text-[11px] text-slate-400">
            <Cpu className="h-4 w-4 shrink-0 text-cyan-400/60" />
            <span>Vượt Kỳ hạn 2 để mở khóa Lõi Công Nghệ đầu tiên.</span>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-[124px] overflow-y-auto vault-scroll pr-1">
            {augmentIds.map((id) => {
              const aug = AUGMENT_MAP[id];
              if (!aug) return null;
              const tierMeta = AUGMENT_TIER_META[aug.tier];
              const holoTone =
                aug.tier === 'prismatic'
                  ? 'magenta'
                  : aug.tier === 'gold'
                    ? 'amber'
                    : 'cyan';

              return (
                <HologramAnchor
                  key={id}
                  placement="right"
                  tone={holoTone}
                  widthClass="w-72"
                  content={
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <AugmentCoreIcon tier={aug.tier} className="h-5 w-5 shrink-0" />
                          <span className="font-display font-bold text-white truncate">
                            {aug.name}
                          </span>
                        </div>
                        <span
                          className="text-[10px] font-bold uppercase shrink-0"
                          style={{ color: tierMeta.colorHex }}
                        >
                          {tierMeta.label}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-200">
                        {aug.description}
                      </p>
                      <div className="rounded bg-black/40 px-2 py-1 text-[10px] font-mono-num text-cyan-200 border border-white/10">
                        {aug.detail}
                      </div>
                    </div>
                  }
                >
                  <div
                    className={`rounded-lg border ${tierMeta.borderClass} bg-[#0D1624] px-2.5 py-1.5 transition-colors hover:bg-[#132033] cursor-help`}
                  >
                    <div className="flex items-center justify-between gap-1.5 text-xs font-semibold">
                      <div className="flex items-center gap-2 min-w-0">
                        <AugmentCoreIcon tier={aug.tier} className="h-4 w-4 shrink-0" />
                        <span className="truncate text-slate-100">{aug.name}</span>
                      </div>
                      <span
                        className="text-[9px] font-bold uppercase shrink-0"
                        style={{ color: tierMeta.colorHex }}
                      >
                        {tierMeta.label}
                      </span>
                    </div>
                  </div>
                </HologramAnchor>
              );
            })}
          </div>
        )}
      </section>
    </aside>
  );
});
LeftRail.displayName = 'LeftRail';
