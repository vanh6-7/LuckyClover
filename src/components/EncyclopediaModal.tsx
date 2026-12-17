import React, {
  memo,
  useCallback,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import { AUGMENTS, AUGMENT_TIER_META } from '../data/augments';
import {
  BLACK_MARKET_ITEMS,
  CHARMS,
  RARITY_META,
  TRIBUTE_TIERS,
} from '../data/charms';
import {
  BOSS_LIST,
  FINAL_CAMPAIGN_DEADLINE,
  getDeadlineConfig,
  LEVEL_CONFIGS,
  MAX_LEVEL,
  TOTAL_BOSSES,
} from '../data/deadlines';
import { isLShapePattern, PATTERN_DISPLAY_LIST } from '../data/patterns';
import { SYMBOL_LIST } from '../data/symbols';
import { TRAITS, TRAIT_LIST } from '../data/traits';
import { DEITY_LIST, evaluateDeityQuestStatus } from '../data/deities';
import { formatMoney } from '../engine/slotEngine';
import {
  AugmentDef,
  AugmentTier,
  BossDef,
  CharmDef,
  ComputedStats,
  DeityDef,
  DeityProgress,
  PatternCoord,
  PatternDef,
  Rarity,
  TraitDef,
  TraitId,
} from '../types/game';
import { AugmentCoreIcon, SymbolSvg, TributeChestIcon } from './SymbolIcons';
import { CharmPixelAvatar, TraitPixelAvatar } from './PixelAvatars';
import { BossPixelAvatar } from './BossPixelAvatars';
import { DeityHandsPairPreview } from './DeityHands';
import {
  BookOpen,
  Search,
  X,
  Zap,
  Crown,
  Check,
  AlertTriangle,
  Sparkles,
  Grid3X3,
  Cpu,
  Skull,
  Flame,
  RotateCcw,
  Heart,
  Shield,
} from 'lucide-react';

export type EncyclopediaTab =
  | 'rules'
  | 'patterns'
  | 'charms'
  | 'traits'
  | 'deities'
  | 'augments'
  | 'bosses';

interface EncyclopediaModalProps {
  initialTab?: EncyclopediaTab;
  stats?: ComputedStats;
  currentDeadline?: number;
  currentLevel?: number;
  ownedCharmIds?: string[];
  ownedAugmentIds?: string[];
  deityProgress?: DeityProgress;
  unlockedDeities?: TraitId[];
  tributePoints?: number;
  featuredDeity?: TraitId | null;
  onSelectFeaturedDeity?: (id: TraitId) => void;
  onClose: () => void;
}

const ALL_GRID_COORDS = [0, 1, 2].flatMap((r) =>
  [0, 1, 2, 3, 4].map((col) => ({ r, col, key: `${r},${col}` })),
);

const MiniGrid: React.FC<{ cells: PatternCoord[]; accent?: 'gold' | 'crimson' }> = memo(
  ({ cells, accent = 'gold' }) => {
    const active = useMemo(() => new Set(cells.map((c) => `${c.row},${c.col}`)), [cells]);
    return (
      <div className="grid grid-cols-5 gap-1 rounded-md bg-[#090F17] p-1.5 border border-white/10 shrink-0">
        {ALL_GRID_COORDS.map(({ r, col, key }) => {
          const hit = active.has(key);
          return (
            <div
              key={`${r}-${col}`}
              className={`h-2.5 w-2.5 rounded-[2px] ${
                hit
                  ? accent === 'crimson'
                    ? 'bg-[#F43F5E]'
                    : 'bg-[#E5B959]'
                  : 'bg-[#1A2636]'
              }`}
            />
          );
        })}
      </div>
    );
  },
);
MiniGrid.displayName = 'MiniGrid';

const TABS: { id: EncyclopediaTab; label: string; icon: React.ReactNode }[] = [
  { id: 'rules', label: 'Ký Hiệu & Số 6', icon: <Flame className="h-3.5 w-3.5" /> },
  { id: 'patterns', label: `Mẫu Hình (${PATTERN_DISPLAY_LIST.length})`, icon: <Grid3X3 className="h-3.5 w-3.5" /> },
  { id: 'charms', label: `Bùa (${CHARMS.length})`, icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: 'traits', label: `Tộc Hệ (${TRAIT_LIST.length})`, icon: <Zap className="h-3.5 w-3.5" /> },
  { id: 'deities', label: `Thần (${DEITY_LIST.length})`, icon: <Crown className="h-3.5 w-3.5" /> },
  { id: 'augments', label: `Lõi (${AUGMENTS.length})`, icon: <Cpu className="h-3.5 w-3.5" /> },
  {
    id: 'bosses',
    label: `${TOTAL_BOSSES} Boss & Cấp ${MAX_LEVEL}`,
    icon: <Skull className="h-3.5 w-3.5" />,
  },
];

const SIX_CENTER_CELLS: PatternCoord[] = [
  { row: 1, col: 1 },
  { row: 1, col: 2 },
  { row: 1, col: 3 },
];

const PATTERN_TIER_STYLE: Record<
  PatternDef['tier'],
  { label: string; border: string; bg: string; labelColor: string }
> = {
  basic: {
    label: 'Cơ Bản',
    border: 'border-slate-700/80',
    bg: 'bg-[#0F1724]',
    labelColor: 'text-slate-400',
  },
  advanced: {
    label: 'Nâng Cao',
    border: 'border-cyan-400/35',
    bg: 'bg-[#0E1A2A]',
    labelColor: 'text-cyan-300',
  },
  grand: {
    label: 'Đại Hình',
    border: 'border-purple-400/40',
    bg: 'bg-[#171229]',
    labelColor: 'text-purple-300',
  },
  jackpot: {
    label: 'JACKPOT',
    border: 'border-amber-400/65',
    bg: 'bg-gradient-to-br from-[#281E0D] to-[#131722]',
    labelColor: 'text-amber-300',
  },
};

/* Precomputed static lookups so tab mounts perform zero repeated array filtering */
const CHARMS_BY_TRAIT: Record<TraitId, CharmDef[]> = (() => {
  const map = {} as Record<TraitId, CharmDef[]>;
  for (const t of TRAIT_LIST) {
    map[t.id] = CHARMS.filter((c) => c.traits.includes(t.id) && !c.consumable);
  }
  return map;
})();

const MULTI_TIER_TRAITS = TRAIT_LIST.filter((t) => !t.unique);
const UNIQUE_TRAITS = TRAIT_LIST.filter((t) => t.unique);

const CHARM_SEARCH_HAYSTACK = new Map<string, string>(
  CHARMS.map((c) => [
    c.id,
    `${c.name} ${c.description} ${c.traits.map((t) => TRAITS[t].name).join(' ')}`.toLowerCase(),
  ]),
);

const AUGMENT_SEARCH_HAYSTACK = new Map<string, string>(
  AUGMENTS.map((a) => [a.id, `${a.name} ${a.description} ${a.detail}`.toLowerCase()]),
);

/* ============== MEMOIZED CARD SUBCOMPONENTS ============== */

const CharmCard = memo(({ charm, isOwned }: { charm: CharmDef; isOwned: boolean }) => {
  const rMeta = RARITY_META[charm.rarity];
  return (
    <div
      className={`cv-card-charm rounded-xl border ${rMeta.borderClass} bg-[#0F1824] p-3.5 flex flex-col justify-between transition-colors hover:bg-[#142030]`}
    >
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <CharmPixelAvatar iconKey={charm.iconKey} rarity={charm.rarity} sizeClass="h-10 w-10" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-sm text-[#F5EFE2]">{charm.name}</span>
                {isOwned && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#4ADE80]">
                    <Check className="h-3 w-3" /> Đang đeo
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px]">
                <span style={{ color: rMeta.colorHex }} className="font-semibold">
                  {rMeta.label}
                </span>
                {charm.consumable && (
                  <>
                    <span className="text-slate-600">·</span>
                    <span className="text-sky-300">Tiêu hao (0 ô)</span>
                  </>
                )}
                {charm.exclusive && (
                  <>
                    <span className="text-slate-600">·</span>
                    <span className="text-orange-400 font-semibold">Kho Ngoại Binh</span>
                  </>
                )}
                {charm.traits.map((tid) => (
                  <React.Fragment key={tid}>
                    <span className="text-slate-600">·</span>
                    <span style={{ color: TRAITS[tid].accentHex }}>
                      {TRAITS[tid].name}
                      {TRAITS[tid].unique ? ' ★' : ''}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
          <div className="inline-flex items-center gap-1 font-mono-num text-xs font-bold shrink-0">
            {charm.cost > 0 && <span className="text-[#4ADE80]">{charm.cost}T</span>}
            {charm.cost > 0 && (charm.hpCost ?? 0) > 0 && (
              <span className="text-slate-500">+</span>
            )}
            {(charm.hpCost ?? 0) > 0 && (
              <span className="inline-flex items-center gap-0.5 text-rose-300">
                <Heart className="h-3 w-3 fill-rose-400/50" />
                {charm.hpCost} HP
              </span>
            )}
          </div>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{charm.description}</p>
      </div>

      {charm.redButton && (
        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-rose-300">
          <span className="inline-flex items-center gap-1 min-w-0">
            <Zap className="h-3 w-3 shrink-0" />
            <span className="truncate">Nút Đỏ: {charm.redButton.effectText}</span>
          </span>
          <span className="font-mono-num font-bold text-amber-300 ml-2 shrink-0">
            {charm.redButton.maxEnergy} NL
          </span>
        </div>
      )}
    </div>
  );
});
CharmCard.displayName = 'CharmCard';

const TraitCard = memo(
  ({
    trait,
    members,
    onJump,
  }: {
    trait: TraitDef;
    members: CharmDef[];
    onJump: (id: TraitId) => void;
  }) => {
    if (trait.unique) {
      return (
        <div className="cv-card-trait rounded-xl border border-amber-400/45 bg-gradient-to-b from-amber-500/12 to-[#0F1824] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <TraitPixelAvatar
                traitId={trait.id}
                active
                unique
                accentHex={trait.accentHex}
                sizeClass="h-9 w-9"
              />
              <div>
                <div className="font-bold text-sm text-[#FEF3C7]">{trait.name}</div>
                <div className="text-[11px] text-[#D9A441]">Tộc Độc Nhất (1 / 3★)</div>
              </div>
            </div>
            <div className="mt-2.5 space-y-1.5 text-xs">
              {trait.breakpoints.map((bp) => (
                <div
                  key={bp.count}
                  className={
                    bp.capstone
                      ? 'rounded-lg border border-amber-400/40 bg-amber-950/35 px-2.5 py-1.5 leading-snug text-[#FEF3C7]'
                      : 'leading-relaxed text-[#E5DFD0]'
                  }
                >
                  <span
                    className={`font-mono-num font-bold mr-1 ${
                      bp.capstone ? 'text-[#FBBF24]' : 'text-[#F5CE73]'
                    }`}
                  >
                    {bp.capstone ? `★(${bp.count})` : `(${bp.count})`}
                  </span>
                  {bp.summary}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
            <span className="text-slate-400">
              Bùa: <strong className="text-amber-300">{members[0]?.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => onJump(trait.id)}
              className="text-amber-300 hover:underline cursor-pointer"
            >
              Xem chi tiết →
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="cv-card-trait rounded-xl border border-white/10 bg-[#0F1824] p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <TraitPixelAvatar
                traitId={trait.id}
                active
                unique={trait.unique}
                accentHex={trait.accentHex}
                sizeClass="h-9 w-9"
              />
              <div>
                <div className="font-bold text-sm text-[#F5EFE2]">{trait.name}</div>
                <div className="text-[11px] text-slate-400">{trait.tagline}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onJump(trait.id)}
              className="text-[11px] font-semibold text-amber-300 hover:underline shrink-0 cursor-pointer"
            >
              {members.length} Bùa →
            </button>
          </div>

          <div className="mt-3 space-y-1.5 text-xs">
            {trait.breakpoints.map((bp) => (
              <div
                key={bp.count}
                className={
                  bp.capstone
                    ? 'rounded-lg border border-amber-400/40 bg-amber-950/30 px-2.5 py-1.5 leading-snug text-[#FEF3C7]'
                    : 'leading-snug text-slate-300'
                }
              >
                <span
                  className={`font-mono-num font-bold ${
                    bp.capstone ? 'text-[#FBBF24]' : 'text-[#F5CE73]'
                  }`}
                >
                  {bp.capstone ? `★(${bp.count})` : `(${bp.count})`}
                </span>{' '}
                {bp.summary}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 border-t border-white/8 pt-2 text-[11px] text-slate-400">
          Bùa thuộc tộc:{' '}
          <span className="text-slate-300">{members.map((m) => m.name).join(' · ')}</span>
        </div>
      </div>
    );
  },
);
TraitCard.displayName = 'TraitCard';

const DeityCard = memo(
  ({
    deity,
    isUnlocked,
    anyUnlocked,
    isFeatured,
    qStatus,
    onSelectFeaturedDeity,
  }: {
    deity: DeityDef;
    isUnlocked: boolean;
    anyUnlocked: boolean;
    isFeatured: boolean;
    qStatus: { current: number; target: number } | null;
    onSelectFeaturedDeity?: (id: TraitId) => void;
  }) => {
    const trait = TRAITS[deity.traitId];
    const pct = qStatus
      ? Math.min(100, Math.round((qStatus.current / Math.max(1, qStatus.target)) * 100))
      : 0;

    return (
      <div
        className={`cv-card-deity rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
          isUnlocked
            ? 'bg-gradient-to-b from-[#1A1610] to-[#0D131D]'
            : 'border-white/10 bg-[#0F1722]'
        }`}
        style={
          isUnlocked
            ? {
                borderColor: `${deity.accentHex}88`,
                boxShadow: `0 0 18px ${deity.accentHex}1A`,
              }
            : undefined
        }
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <DeityHandsPairPreview traitId={deity.traitId} unlocked={isUnlocked} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="font-display text-base font-bold" style={{ color: deity.accentHex }}>
                    {deity.name}
                  </h4>
                  <span className="font-mono-num text-[10px] font-bold text-emerald-300">
                    +{deity.traitBonus ?? 2} {trait.name}
                  </span>
                </div>
                <div className="text-xs text-slate-300 font-medium">{deity.title}</div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                  <TraitPixelAvatar
                    traitId={deity.traitId}
                    active={isUnlocked}
                    unique={trait.unique}
                    accentHex={trait.accentHex}
                    sizeClass="h-4 w-4"
                  />
                  <span>Đại diện Tộc {trait.name}</span>
                </div>
              </div>
            </div>

            <span
              className={`rounded px-2 py-0.5 font-mono-num text-[10px] font-bold shrink-0 border ${
                isUnlocked
                  ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-300'
                  : anyUnlocked
                    ? 'border-slate-700 bg-black/50 text-slate-500'
                    : 'border-slate-700 bg-black/40 text-slate-400'
              }`}
            >
              {isUnlocked ? 'ĐANG HỘ MỆNH' : anyUnlocked ? 'ĐÃ KHÓA SLOT THẦN' : 'CHƯA MỞ'}
            </span>
          </div>

          <div className="rounded-lg border border-white/10 bg-black/35 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-amber-200">Nhiệm vụ: {deity.questTitle}</span>
              {qStatus ? (
                <span className="font-mono-num font-bold text-cyan-300 shrink-0">
                  {isUnlocked
                    ? 'Hoàn tất ✓'
                    : `${Math.min(qStatus.current, qStatus.target)} / ${qStatus.target} ${deity.questUnit}`}
                </span>
              ) : (
                <span className="font-mono-num text-slate-400 shrink-0">
                  Mục tiêu: {deity.questTarget} {deity.questUnit}
                </span>
              )}
            </div>
            <p className="text-[11px] leading-snug text-slate-300">{deity.questDescription}</p>
            {qStatus && (
              <div className="h-1.5 w-full rounded-full bg-[#060A11] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${isUnlocked ? 100 : pct}%`,
                    backgroundColor: isUnlocked ? '#34D399' : deity.accentHex,
                  }}
                />
              </div>
            )}
          </div>

          <div className="rounded-lg border border-white/8 bg-[#091019] p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: deity.accentHex }} />
              <span>Quyền năng · {deity.powerName}</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-200">{deity.powerSummary}</p>
          </div>
        </div>

        {isUnlocked && onSelectFeaturedDeity && (
          <div className="flex items-center justify-end border-t border-white/8 pt-2">
            <button
              type="button"
              onClick={() => onSelectFeaturedDeity(deity.traitId)}
              disabled={isFeatured}
              className={`rounded-md px-3 py-1 text-[11px] font-bold transition-colors ${
                isFeatured
                  ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-400/40 cursor-default'
                  : 'bg-amber-400 text-[#120D04] hover:bg-amber-300 cursor-pointer'
              }`}
            >
              {isFeatured ? 'Đang bám trên máy quay ✓' : 'Hiện đôi tay này trên máy quay'}
            </button>
          </div>
        )}
      </div>
    );
  },
);
DeityCard.displayName = 'DeityCard';

const AugmentCard = memo(({ aug, owned }: { aug: AugmentDef; owned: boolean }) => {
  const tMeta = AUGMENT_TIER_META[aug.tier];
  return (
    <div
      className={`cv-card-aug rounded-xl border ${tMeta.borderClass} bg-gradient-to-b ${tMeta.bgGlow} bg-[#0F1824] p-4 flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#070C14]">
              <AugmentCoreIcon tier={aug.tier} className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-bold">
                <span style={{ color: tMeta.colorHex }}>{tMeta.label}</span>
                {owned && <span className="text-emerald-400">· Đang sở hữu</span>}
              </div>
              <h4 className="font-display text-sm font-bold text-[#F5EFE2] truncate">
                {aug.name}
              </h4>
            </div>
          </div>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{aug.description}</p>
      </div>

      <div className="mt-3 rounded-md border border-white/8 bg-[#080E16] px-2.5 py-1.5 font-mono-num text-[11px] font-semibold text-amber-300">
        {aug.detail}
      </div>
    </div>
  );
});
AugmentCard.displayName = 'AugmentCard';

const BossCard = memo(
  ({
    boss,
    defeated,
    isCurrent,
  }: {
    boss: BossDef;
    defeated: boolean;
    isCurrent: boolean;
  }) => {
    const cfg = getDeadlineConfig(boss.deadline);
    return (
      <div
        className={`cv-card-boss rounded-xl border p-3.5 ${
          isCurrent
            ? 'border-[#EF4444] bg-[#221016]'
            : defeated
              ? 'border-[#22C55E]/35 bg-[#0F1E18]'
              : 'border-white/10 bg-[#0F1824]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <BossPixelAvatar
              bossId={boss.id}
              accentHex={boss.accentHex}
              sizeClass="h-16 w-16"
              framed
              label={boss.name}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-mono-num font-bold" style={{ color: boss.accentHex }}>
                  Boss #{boss.index} · Kỳ hạn {boss.deadline}
                </span>
                {defeated && <span className="font-bold text-[#4ADE80]">· Đã hạ</span>}
                {isCurrent && <span className="font-bold text-[#F87171]">· Đang đấu</span>}
              </div>
              <h4 className="mt-0.5 font-display text-sm font-bold text-[#F6EFE0] truncate">
                {boss.name}
              </h4>
              <p className="mt-1 text-xs leading-snug text-slate-300">{boss.mechanicSummary}</p>
            </div>
          </div>
          <div className="text-right font-mono-num text-[11px] shrink-0">
            <div className="font-bold text-amber-300">Nợ: {formatMoney(cfg.debt)} Φ</div>
            <div className="text-rose-400">Số 6 gốc: {cfg.baseSixChance}%</div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-white/8 pt-2 font-mono-num text-[11px] text-slate-400">
          <span>
            Phí quay: {formatMoney(cfg.cost3Spins)} / {formatMoney(cfg.cost7Spins)} Φ
          </span>
          <span className="text-[#4ADE80]">
            Thưởng hạ: +{boss.rewardTickets} Ticket · +{boss.rewardXp} XP
          </span>
        </div>
      </div>
    );
  },
);
BossCard.displayName = 'BossCard';

/* ============== MAIN MODAL ============== */

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({
  initialTab = 'rules',
  stats,
  currentDeadline = 0,
  currentLevel = 1,
  ownedCharmIds = [],
  ownedAugmentIds = [],
  deityProgress,
  unlockedDeities = [],
  tributePoints = 0,
  featuredDeity = null,
  onSelectFeaturedDeity,
  onClose,
}) => {
  const [displayTab, setDisplayTab] = useState<EncyclopediaTab>(initialTab);
  const [activeTab, setActiveTab] = useState<EncyclopediaTab>(initialTab);
  const [, startTransition] = useTransition();

  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all');
  const [traitFilter, setTraitFilter] = useState<TraitId | 'all'>('all');
  const [augTierFilter, setAugTierFilter] = useState<AugmentTier | 'all'>('all');
  const [bossSubView, setBossSubView] = useState<'bosses' | 'levels'>('bosses');
  const [deityFilter, setDeityFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const scrollBodyRef = useRef<HTMLDivElement>(null);

  const deferredSearch = useDeferredValue(search);
  const deferredRarity = useDeferredValue(rarityFilter);
  const deferredTrait = useDeferredValue(traitFilter);
  const deferredAugTier = useDeferredValue(augTierFilter);
  const deferredDeityFilter = useDeferredValue(deityFilter);

  const switchTab = useCallback((nextTab: EncyclopediaTab) => {
    setDisplayTab(nextTab);
    setSearch('');
    scrollBodyRef.current?.scrollTo({ top: 0 });
    startTransition(() => {
      setActiveTab(nextTab);
    });
  }, []);

  const unlockedDeitySet = useMemo(() => new Set(unlockedDeities), [unlockedDeities]);
  const ownedCharmSet = useMemo(() => new Set(ownedCharmIds), [ownedCharmIds]);
  const ownedAugmentSet = useMemo(() => new Set(ownedAugmentIds), [ownedAugmentIds]);

  const filteredCharms = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return CHARMS.filter((c) => {
      if (deferredRarity !== 'all' && c.rarity !== deferredRarity) return false;
      if (deferredTrait !== 'all' && !c.traits.includes(deferredTrait)) return false;
      if (q && !(CHARM_SEARCH_HAYSTACK.get(c.id) ?? '').includes(q)) return false;
      return true;
    });
  }, [deferredSearch, deferredRarity, deferredTrait]);

  const filteredAugments = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return AUGMENTS.filter((a) => {
      if (deferredAugTier !== 'all' && a.tier !== deferredAugTier) return false;
      if (q && !(AUGMENT_SEARCH_HAYSTACK.get(a.id) ?? '').includes(q)) return false;
      return true;
    });
  }, [deferredSearch, deferredAugTier]);

  const filteredDeities = useMemo(() => {
    return DEITY_LIST.filter((d) => {
      const unlocked = unlockedDeitySet.has(d.traitId);
      if (deferredDeityFilter === 'unlocked') return unlocked;
      if (deferredDeityFilter === 'locked') return !unlocked;
      return true;
    });
  }, [deferredDeityFilter, unlockedDeitySet]);

  const jumpToTraitCharms = useCallback((traitId: TraitId) => {
    setTraitFilter(traitId);
    setRarityFilter('all');
    setSearch('');
    setDisplayTab('charms');
    scrollBodyRef.current?.scrollTo({ top: 0 });
    startTransition(() => {
      setActiveTab('charms');
    });
  }, []);

  const totalSymbolWeight = useMemo(() => {
    return SYMBOL_LIST.reduce(
      (sum, s) => sum + (stats ? Math.max(1, stats.symbolWeights[s.id]) : s.baseWeight),
      0,
    );
  }, [stats]);

  const maxSymbolWeight = useMemo(() => {
    return Math.max(
      1,
      ...SYMBOL_LIST.map((s) => (stats ? Math.max(1, stats.symbolWeights[s.id]) : s.baseWeight)),
    );
  }, [stats]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070D]/90 p-3 sm:p-5">
      <div className="flex h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#0A111C] shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-400/15 bg-gradient-to-r from-[#0F1B2E] via-[#0B1422] to-[#0E192A] px-5 py-3.5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/10 text-cyan-300 shadow-[inset_0_0_14px_rgba(34,211,238,0.18)]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-cyan-50">
                Bách Khoa Toàn Thư Hầm Cỏ Bốn Lá
              </h2>
              <p className="text-xs text-slate-400">
                {currentDeadline > 0
                  ? `Đang ở Kỳ hạn ${currentDeadline} · Cấp ${currentLevel} · Đang đeo ${ownedCharmIds.length} Bùa · Sở hữu ${ownedAugmentIds.length} Lõi`
                  : `Tra cứu toàn bộ Ký hiệu · ${PATTERN_DISPLAY_LIST.length} Mẫu Hình · ${CHARMS.length} Bùa · ${TRAIT_LIST.length} Tộc Hệ · ${DEITY_LIST.length} Vị Thần · ${AUGMENTS.length} Lõi · ${TOTAL_BOSSES} Boss`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#09111B] px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:border-cyan-400/50 hover:bg-white/5 hover:text-white cursor-pointer"
            aria-label="Đóng Bách Khoa Toàn Thư"
          >
            <span className="hidden sm:inline font-mono-num text-[10px] text-slate-400">Esc</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Segmented Tab Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-cyan-400/15 bg-[#070C14] px-5 py-2.5">
          {TABS.map((t) => {
            const active = displayTab === t.id;
            return (
              <button
                type="button"
                key={t.id}
                onClick={() => switchTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-cyan-400 to-cyan-600 text-[#04121B] shadow-[0_0_14px_rgba(34,211,238,0.28)]'
                    : 'border border-transparent text-slate-400 hover:border-white/10 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div ref={scrollBodyRef} className="vault-scroll flex-1 overflow-y-auto p-5 sm:p-6">
          {/* ============== TAB 1: RULES, SYMBOLS & 6-6-6 ============== */}
          {activeTab === 'rules' && (
            <div className="space-y-6">
              {/* 100 HP Survival & Debt Penalty Guide */}
              <div className="rounded-xl border border-rose-500/45 bg-gradient-to-br from-[#190B12] to-[#0E131D] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                      Cơ Chế Sinh Tồn Mới · Khởi Đầu 100/100 Máu
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-rose-50">
                      Hệ Thống Máu (HP), Phạt Thiếu Nợ &amp; Sát Thương 6-6-6
                    </h3>
                  </div>
                  <div className="rounded-lg border border-rose-400/40 bg-[#12070D] px-3 py-1.5 font-mono-num text-xs font-bold text-rose-200">
                    Máu khởi đầu: 100 / 100 HP · Thua khi về 0 HP
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-slate-200">
                  <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 space-y-1">
                    <div className="font-bold text-amber-300">1. Phạt Cuối Kỳ Hạn Thiếu Nợ</div>
                    <p className="text-[11px] text-slate-300">
                      Sau hết 3 hiệp mà chưa đủ Xu trả nợ, bạn <strong>không thua ngay</strong> nếu còn đủ
                      Máu: hệ thống trừ thẳng{' '}
                      <strong className="text-rose-300">phần trăm Máu tương ứng với phần trăm nợ còn thiếu</strong>{' '}
                      (làm tròn gần nhất, tối thiểu 1 Máu), thu hồi Xu đang có và chuyển sang kỳ hạn mới với{' '}
                      <strong className="font-mono-num text-amber-200">0 Φ</strong>.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 space-y-1">
                    <div className="font-bold text-rose-300">2. Lời Nguyền 6-6-6 (-13 Máu)</div>
                    <p className="text-[11px] text-slate-300">
                      Mỗi lần 3 ô giữa rơi đúng <strong className="text-rose-300">6-6-6</strong>, ngoài việc
                      bị mất % tiền vừa quay trong hiệp, bạn chịu thêm{' '}
                      <strong className="font-mono-num text-rose-200">-13 Máu</strong>. Nếu kích hoạt{' '}
                      <strong className="text-emerald-300">Đảo Ngược 6-6-6</strong>, bạn được miễn trừ hoàn toàn
                      sát thương Máu!
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 space-y-1">
                    <div className="font-bold text-cyan-300">3. Lật Kèo Khi Còn 0 Φ</div>
                    <p className="text-[11px] text-slate-300">
                      Sau khi chịu phạt nợ để sống sót sang kỳ mới với <strong>0 Φ</strong>, bạn có thể bấm{' '}
                      <strong className="text-amber-300">Tín Dụng (0 Φ)</strong> để quay miễn phí kiếm vốn hoặc{' '}
                      <strong>Bán Bùa</strong> xoay bài. Riêng Boss Chung Kết Kỳ hạn 52 nếu thiếu nợ vẫn phải
                      tái đấu cho tới khi thắng.
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-slate-200">
                  <div className="rounded-lg border border-cyan-400/30 bg-[#071520] p-3.5 space-y-1">
                    <div className="inline-flex items-center gap-1.5 font-bold text-cyan-300">
                      <Shield className="h-3.5 w-3.5" />
                      <span>Tộc Thánh Giáp · Khiên &amp; Máu Hiện Tại</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      <strong>Khiên (Shield)</strong> hấp thụ trực tiếp sát thương từ <strong>6-6-6</strong> và{' '}
                      <strong>Phạt Thiếu Nợ</strong> trước khi chạm vào Máu. Tộc Thánh Giáp tạo Khiên đầu kỳ/cuối hiệp,
                      tăng Máu Tối Đa và tăng Hệ Số tỉ lệ thuận với <strong>số Máu hiện có</strong>.
                      Có thể mua <strong>Bùa Tiêu Hao</strong> để hồi Máu + tạo Khiên.
                    </p>
                  </div>

                  <div className="rounded-lg border border-rose-500/35 bg-[#1C0910] p-3.5 space-y-1">
                    <div className="inline-flex items-center gap-1.5 font-bold text-rose-300">
                      <Heart className="h-3.5 w-3.5" />
                      <span>Tộc Cuồng Huyết · Máu Đã Mất &amp; Hiến Tế</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Tộc Cuồng Huyết khuếch đại sức mạnh tỉ lệ thuận với <strong>lượng Máu đã mất</strong>{' '}
                      (bùng nổ mạnh khi Máu ≤ 50%). Nhiều Bùa được mua bằng <strong>Máu</strong> hoặc{' '}
                      <strong>Ticket + Máu</strong> (luôn chừa tối thiểu 1 HP).{' '}
                      <strong className="text-amber-300">Khế Ước Khoét Hồn</strong> đổi -25 Máu Tối Đa lấy +1 ô Bùa!
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-300/35 bg-[#111726] p-3.5 space-y-1">
                    <div className="inline-flex items-center gap-1.5 font-bold text-slate-100">
                      <Grid3X3 className="h-3.5 w-3.5 text-rose-300" />
                      <span>Tộc Tứ Mã · Độc Quyền Chữ L (1–2–3–★4)</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Gồm 3 Chiến Mã đơn hệ mua hoàn toàn bằng <strong>Máu</strong> (Thường · Rất Hiếm · Huyền Thoại) và Thần{' '}
                      <strong className="text-amber-300">Thanatos-IV (+1 mốc duy nhất)</strong>. Khi kích hoạt,{' '}
                      <strong>CHỈ 3 Mẫu Hình Chữ L (L-3 / L-4 / L-5)</strong> được tính tiền — toàn bộ 14 mẫu hình thường bị vô hiệu hóa!
                    </p>
                  </div>
                </div>
              </div>

              {/* 6-6-6 Dedicated Feature Guide */}
              <div className="rounded-xl border border-[#F43F5E]/40 bg-[#1B1014] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <SymbolSvg symbolId="six" className="h-14 w-14 shrink-0" />
                    <div className="max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#FB7185]">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Cơ Chế Nguyền Rủa · Bắt đầu từ Kỳ Hạn 10</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#FFE4E6]">
                        Ký Hiệu Số 6 & Lời Nguyền 6-6-6
                      </h3>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#E4CDD2]">
                        <li>
                          · <strong>Vị trí xuất hiện:</strong> Số 6{' '}
                          <strong>chỉ có thể rơi ở 3 ô giữa</strong> (Hàng 2 · Cột 2, 3, 4). Không
                          bao giờ xuất hiện ở 12 ô viền ngoài.
                        </li>
                        <li>
                          · <strong>Tỉ lệ khởi điểm & leo thang:</strong> Kỳ hạn 1–9 là{' '}
                          <strong className="font-mono-num">0%</strong>. Từ Kỳ hạn 10 chính thức mở
                          khóa ở <strong className="font-mono-num text-[#FB7185]">2.0%</strong>, tăng
                          thêm <strong className="font-mono-num">+0.45%</strong> mỗi kỳ hạn, và có
                          thể bị Boss hoặc Bùa Huyết Ấn tăng thêm.
                        </li>
                        <li>
                          · <strong>Khi tạo thành 6-6-6:</strong> Nếu cả 3 ô giữa cùng hiển thị Số
                          6, bạn bị <strong className="text-[#FB7185]">trừ -13 Máu</strong> và{' '}
                          <strong>mất số tiền vừa quay được trong hiệp hiện tại</strong>{' '}
                          (không mất tiền đã có trước hiệp đó). Nếu Máu còn &gt; 0, bạn{' '}
                          <strong>vẫn tiếp tục quay các lượt còn lại</strong>.
                        </li>
                        <li>
                          · <strong>Khắc chế & Khai thác:</strong> Dùng <em>Chuỗi Hạt Trừ Tà</em>,{' '}
                          <em>Bùa Hộ Mệnh Số 6</em>, <em>Lọ Nước Thánh</em> hoặc Tộc Độc Nhất{' '}
                          <em>Thánh Tẩy</em> để chặn Số 6; hoặc xây đội hình{' '}
                          <strong>Huyết Ấn 666 (mốc 6)</strong> / <strong>Mặt Nạ Tam Lục</strong> /
                          Lõi <strong>Phản Chuyển Định Mệnh 666</strong> để đảo ngược 6-6-6 thành
                          mưa tiền, Ticket &amp; <strong>miễn trừ -13 Máu</strong>.
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <MiniGrid cells={SIX_CENTER_CELLS} accent="crimson" />
                    <span className="text-[11px] text-[#FDA4AF]">3 ô giữa của bảng 3×5</span>
                  </div>
                </div>
              </div>

              {/* 7 Core Symbols */}
              <div>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#F5E7C6]">
                    7 Ký Hiệu Cơ Bản
                  </h3>
                  <span className="font-mono-num text-xs text-slate-400">
                    Tổng trọng số hiện tại:{' '}
                    <strong className="text-[#5EEAD4]">{totalSymbolWeight}</strong>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {SYMBOL_LIST.map((sym) => {
                    const liveVal = stats ? stats.symbolValues[sym.id] : sym.baseValue;
                    const deltaVal = liveVal - sym.baseValue;
                    const weight = stats ? Math.max(1, stats.symbolWeights[sym.id]) : sym.baseWeight;
                    const pct = ((weight / totalSymbolWeight) * 100).toFixed(1);
                    const barPct = Math.round((weight / maxSymbolWeight) * 100);
                    return (
                      <div
                        key={sym.id}
                        className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0F1824] p-3"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="flex h-13 w-13 items-center justify-center rounded-xl border border-white/10 bg-[#090F18]">
                            <SymbolSvg symbolId={sym.id} className="h-10 w-10" />
                          </div>
                          <span className="mt-2 text-xs font-bold text-[#F4EFE4]">{sym.name}</span>
                          <span
                            className={`mt-0.5 text-[10px] font-semibold ${
                              sym.category === 'fruit' ? 'text-emerald-400/90' : 'text-amber-300/90'
                            }`}
                          >
                            {sym.category === 'fruit' ? 'Trái Cây' : 'Kho Báu'}
                          </span>
                        </div>

                        <div className="mt-2.5 space-y-1.5 border-t border-white/8 pt-2 text-[11px] font-mono-num">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Giá trị</span>
                            <span className="font-bold text-[#F5CE73]">
                              {liveVal} Φ
                              {deltaVal > 0 && (
                                <span className="ml-0.5 text-[10px] text-emerald-300">
                                  (+{deltaVal})
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Tỉ lệ</span>
                            <span className="font-semibold text-cyan-200">
                              {weight} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#070B12]">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(8, barPct)}%`,
                                backgroundColor: sym.accentHex,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dedicated Appearance Weight Guide */}
              <div className="rounded-xl border border-cyan-400/30 bg-[#0D1A22] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      Cơ Chế Xác Suất · Công Thức Quy Đổi %
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-cyan-50">
                      Trọng Số Xuất Hiện (Weight) Hoạt Động Như Thế Nào?
                    </h4>
                  </div>
                  <div className="rounded-lg border border-cyan-400/35 bg-[#081117] px-3 py-1.5 font-mono-num text-xs text-cyan-200">
                    Tỉ lệ (%) = Trọng số ký hiệu ÷ Tổng trọng số ({totalSymbolWeight}) × 100%
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#C4D4DC]">
                  Khác với chỉ số phần trăm cố định, mỗi ký hiệu dùng một điểm{' '}
                  <strong className="text-cyan-200">Trọng Số (Weight)</strong> để bốc thăm trên bảng
                  3×5. Lúc mới vào ván, tổng trọng số của 7 ký hiệu đúng bằng{' '}
                  <strong className="font-mono-num text-amber-200">100</strong> (Chanh 22, Anh Đào 22,
                  Cỏ 4 Lá 16, Chuông 14, Kim Cương 11, Rương 10, Số 7 là 5) nên 22 trọng số = 22%.
                  Khi bạn cộng thêm trọng số cho 1 ký hiệu, tổng trọng số chung cũng tăng theo — tỉ lệ
                  các ký hiệu khác sẽ co nhẹ lại chứ không thể vượt quá 100%.
                </p>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#C4D4DC]">
                  <div className="rounded-lg border border-white/8 bg-[#091219] p-3.5 space-y-1">
                    <div className="font-bold text-fuchsia-300">1. Gieo Ô & Gieo Cụm Pattern</div>
                    <p className="text-[11px] text-[#9EB2BC]">
                      Trọng số tác động ở cả <strong>2 bước</strong>: xác định từng ô ngẫu nhiên
                      trên 15 ô <strong>VÀ</strong> quyết định xem khi <em>May Mắn</em> gieo cụm
                      Pattern sẽ ưu tiên ghép bằng ký hiệu nào. Dồn trọng số giúp bạn dễ nổ bộ giá
                      trị cao (như Số 7, Rương hoặc Cỏ 4 Lá) liên hoàn.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#091219] p-3.5 space-y-1">
                    <div className="font-bold text-amber-300">2. Nguồn Cộng Trọng Số</div>
                    <p className="text-[11px] text-[#9EB2BC]">
                      <strong>Ban Phước (mốc 1–7, tối thượng 9)</strong> cộng trọng số cực lớn cho
                      đúng 1 ký hiệu bạn chọn; các Bùa chuyên biệt (<em>Ảnh Chanh</em>,{' '}
                      <em>Thấu Kính K.Cương</em>, <em>Vương Miện Số 7 Đỏ</em>...) &amp;{' '}
                      <strong>Nút Đỏ</strong> cộng dồn tạm thời suốt Hiệp.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#091219] p-3.5 space-y-1">
                    <div className="font-bold text-rose-300">3. Trọng Số vs. May Mắn vs. Số 6</div>
                    <p className="text-[11px] text-[#9EB2BC]">
                      <strong>Trọng số</strong> quyết định <em>ra ký hiệu nào</em>;{' '}
                      <strong>May Mắn</strong> quyết định <em>có nổ cụm Pattern hay không</em> và hạng
                      Pattern to/nhỏ; còn <strong>Số 6</strong> chạy tỉ lệ % riêng ở 3 ô giữa sau khi
                      sinh bảng (tối thiểu mọi ký hiệu luôn giữ trọng số ≥ 1).
                    </p>
                  </div>
                </div>
              </div>

              {/* Core Rules Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-slate-300">
                <div className="rounded-xl border border-white/10 bg-[#0F1824] p-4 space-y-2">
                  <h4 className="font-display text-sm font-bold text-[#F5CE73]">
                    Kỳ Hạn, Trần Két Dự Trữ &amp; Trả Nợ Sớm (Tối đa 6 Ticket cơ bản)
                  </h4>
                  <p>
                    Mỗi Kỳ hạn gồm <strong>3 Hiệp</strong> và{' '}
                    <strong>bắt buộc quay tối thiểu 1 Hiệp</strong> trước khi được trả nợ. Đầu mỗi
                    hiệp, bạn bỏ Xu mua gói <strong>3 lượt quay (+2 Ticket)</strong> hoặc{' '}
                    <strong>7 lượt quay (+1 Ticket)</strong>. Nếu hết Xu, có thể dùng{' '}
                    <strong>Tín Dụng Khẩn Cấp (0 Φ)</strong> nhưng Nợ kỳ hạn sẽ tăng thêm{' '}
                    <strong>+12%</strong> mỗi lần vay.
                  </p>
                  <p>
                    Cuối mỗi hiệp nhận sẵn <strong>1.5% Lãi suất cơ bản</strong> (tối đa 3% Nợ). Khi
                    qua kỳ mới, Xu dư quá <strong>Trần Két 15% Nợ kế tiếp</strong> sẽ bị thu hồi. Nếu hết
                    3 hiệp vẫn thiếu nợ, bạn chịu phạt trừ <strong>% Máu = % nợ còn thiếu</strong> để sống
                    sót tiếp nếu Máu &gt; 0. <strong>Đặc Quyền:</strong> Trả nợ sớm thưởng ticket và nới rộng
                    trần két kỳ hạn sau.
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-1 font-mono-num text-[11px] text-center">
                    <div className="rounded-lg bg-[#080F18] border border-white/8 p-2">
                      <div className="text-slate-400">Sau Hiệp 1/3</div>
                      <div className="font-bold text-[#4ADE80]">+7 Ticket</div>
                      <div className="font-bold text-[#FBBF24]">+12% Két</div>
                    </div>
                    <div className="rounded-lg bg-[#080F18] border border-white/8 p-2">
                      <div className="text-slate-400">Sau Hiệp 2/3</div>
                      <div className="font-bold text-[#86EFAC]">+3 Ticket</div>
                      <div className="font-bold text-[#FBBF24]">+8% Két</div>
                    </div>
                    <div className="rounded-lg bg-[#080F18] border border-white/8 p-2">
                      <div className="text-slate-400">Hết Hiệp 3/3</div>
                      <div className="font-bold text-[#F87171]">0 Ticket</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0F1824] p-4 space-y-2">
                  <h4 className="font-display text-sm font-bold text-[#F5CE73]">
                    Công Thức Nhân Thưởng & Chiến Thuật Chinh Phục {TOTAL_BOSSES} Boss
                  </h4>
                  <p className="font-mono-num text-[#5EEAD4]">
                    Thưởng = Giá trị Ký hiệu × Hệ số Ký hiệu × Mẫu Hình × Hệ số Pattern
                  </p>
                  <p>
                    · <strong>Cửa hàng 5 ô & 5 bậc Bùa:</strong> Phí mua XP tăng mượt tỉ lệ thuận với
                    đường cong Nợ. Bùa <strong>Rất Hiếm</strong> mở từ <strong>Cấp 2 (10%)</strong>,{' '}
                    <strong>Sử Thi</strong> mở từ <strong>Cấp 4 (12%)</strong>, còn{' '}
                    <strong>Huyền Thoại</strong> xuất hiện từ <strong>Cấp 6 (1%)</strong> lên tới{' '}
                    <strong>20% ở Cấp {MAX_LEVEL}</strong> (tối đa <strong>17 ô Bùa cơ bản</strong>{' '}
                    để đủ sức sưu tập trọn bộ mọi Tộc/Hệ).
                  </p>
                  <p>
                    · <strong>Bán Bùa Xoay Bài (Pivot):</strong> Bán bùa trên kệ hoàn trả tới{' '}
                    <strong>~72% Ticket</strong> để kịp thời đổi đội hình khắc chế Boss kế tiếp.
                  </p>
                  <p>
                    · <strong>Lõi Công Nghệ theo bậc Kỳ hạn:</strong>{' '}
                    <strong>Kỳ hạn 2, 5, 8</strong> mở <strong>Lõi Bạc</strong> ·{' '}
                    <strong>Kỳ hạn 12, 16, 20</strong> mở <strong>Lõi Vàng</strong> ·{' '}
                    <strong>Kỳ hạn 24, 28, 32, 36, 40, 44, 48</strong> & Vô Tận mở{' '}
                    <strong>Lõi Kim Cương</strong>.
                  </p>
                  <p>
                    · <strong>Phím tắt:</strong> Space (Quay) · R (Nút Đỏ) · F (Mua XP) · D (Đổi shop)
                    · P (Mẫu hình) · G (Thần) · E (Bách khoa) · Esc (Đóng).
                  </p>
                </div>
              </div>

              {/* Dedicated Luck Mechanics Guide */}
              <div className="rounded-xl border border-[#4ADE80]/30 bg-[#0F1B18] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#4ADE80]">
                      Giải Mã Chỉ Số · Sức Mạnh Hiệu Dụng 68%
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#ECFDF5]">
                      Cơ Chế Hoạt Động Của May Mắn (Luck)
                    </h4>
                  </div>
                  {stats && (
                    <div className="rounded-lg border border-[#4ADE80]/35 bg-[#0A1411] px-3 py-1.5 font-mono-num text-xs text-[#86EFAC]">
                      Hiện tại: <strong>{Math.round(stats.luck)} Luck</strong> · Tỉ lệ gieo Pattern:{' '}
                      <strong>
                        {Math.min(95, 22 + Math.max(0, stats.luck) * 0.68 * 1.1).toFixed(1)}%
                      </strong>
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#C4D4CA]">
                  Mặc định bạn khởi đầu với{' '}
                  <strong className="font-mono-num text-[#ECFDF5]">12 May Mắn</strong> (và không bao
                  giờ xuống dưới 0 ngay cả khi bị Boss hút). Điểm May Mắn được quy đổi qua hệ số hiệu
                  dụng <strong className="font-mono-num text-[#86EFAC]">×0.68</strong> và chi phối
                  trực tiếp <strong>3 lớp xác suất</strong> ở mỗi lượt quay:
                </p>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#C4D4CA]">
                  <div className="rounded-lg border border-white/8 bg-[#0A1311] p-3.5 space-y-1">
                    <div className="font-bold text-[#86EFAC]">1. Tỉ lệ Gieo Cụm Pattern</div>
                    <p className="font-mono-num text-[11px] text-[#5EEAD4]">
                      22% + (Luck × 0.748%) · Tối đa 95%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      Mỗi lượt quay trước hết sinh ngẫu nhiên 15 ô, sau đó kiểm tra tỉ lệ này. Khi
                      kích hoạt, máy sẽ <strong>gieo trực tiếp 1 mẫu hình trùng ký hiệu</strong> lên
                      bảng (vẫn có thể thắng tự nhiên kể cả khi không kích hoạt).
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#0A1311] p-3.5 space-y-1">
                    <div className="font-bold text-[#F5CE73]">
                      2. Nâng Cấp Hạng Pattern & JACKPOT
                    </div>
                    <p className="font-mono-num text-[11px] text-[#FDE68A]">
                      Nâng Cao: tối đa 45% · Đại Hình: tối đa 32% · JACKPOT: tối đa 18%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      May Mắn càng cao, cụm được gieo càng dễ rơi vào{' '}
                      <strong>Ngang-4/5, V, Zig/Zag</strong> và{' '}
                      <strong>Chữ Thập, Đôi Cánh, Con Mắt, Khung Viền</strong>. Tỉ lệ{' '}
                      <strong>JACKPOT 15 ô</strong> khởi điểm 0.2%, tăng dần và đạt trần 18%.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#0A1311] p-3.5 space-y-1">
                    <div className="font-bold text-[#C084FC]">
                      3. Hiệu Ứng Nổ Kép (Pattern Thứ 2)
                    </div>
                    <p className="font-mono-num text-[11px] text-[#E9D5FF]">
                      Mở khóa từ 53 Luck · Tối đa 62%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      Khi đạt ít nhất <strong>53 May Mắn</strong> (tương đương 36 sức mạnh hiệu
                      dụng), mỗi lần gieo cụm thành công sẽ có cơ hội{' '}
                      <strong>gieo thêm 1 Pattern thứ 2</strong> lên cùng bảng (tỉ lệ tăng +0.68% mỗi
                      điểm Luck vượt ngưỡng 39).
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============== TAB 2: PATTERNS (14 STANDARD + 3 TỨ MÃ L-SHAPE) ============== */}
          {activeTab === 'patterns' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-slate-400">
                <span>
                  14 mẫu hình chuẩn + 3 Mẫu Hình Chữ L độc quyền Tộc Tứ Mã trên bảng 3×5. Mẫu con
                  nằm gọn bên trong mẫu lớn cùng ký hiệu sẽ không bị tính trùng.
                </span>
                {stats && (
                  <span className="font-mono-num text-[#5EEAD4]">
                    Hệ số Pattern hiện tại: ×{stats.patternMult.toFixed(2)}
                  </span>
                )}
              </div>

              {stats?.fourHorsemenActive && (
                <div className="rounded-xl border border-rose-500/45 bg-rose-950/35 px-3.5 py-2.5 text-xs text-rose-100">
                  <strong className="text-rose-300">Chế Độ Tứ Mã Đang Kích Hoạt:</strong> Chỉ 3 Mẫu
                  Hình Chữ L (L-3, L-4, L-5) được tính tiền — toàn bộ 14 mẫu hình thông thường tạm
                  thời bị vô hiệu hóa.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {PATTERN_DISPLAY_LIST.map((p) => {
                  const liveVal = stats ? stats.patternValues[p.id] : p.baseValue;
                  const tStyle = PATTERN_TIER_STYLE[p.tier];
                  const isL = isLShapePattern(p.id);
                  const disabledByHorsemen = Boolean(stats?.fourHorsemenActive && !isL);
                  const lockedUntilHorsemen = Boolean(isL && stats && !stats.fourHorsemenActive);
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center gap-3.5 rounded-xl border p-3.5 transition-opacity ${
                        isL
                          ? 'border-slate-300/45 bg-[#121927]'
                          : `${tStyle.border} ${tStyle.bg}`
                      } ${disabledByHorsemen ? 'opacity-45 grayscale-[35%]' : lockedUntilHorsemen ? 'opacity-70' : ''}`}
                    >
                      <MiniGrid cells={p.previewCells} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider">
                          <span className={isL ? 'text-slate-200' : tStyle.labelColor}>
                            {isL ? 'Độc quyền Tứ Mã' : tStyle.label}
                          </span>
                          <span className="font-mono-num text-slate-400">
                            {disabledByHorsemen
                              ? 'BỊ KHÓA'
                              : `${p.previewCells.length} ô`}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-baseline justify-between gap-2">
                          <span className="text-sm font-bold text-[#F5EFE2] truncate">
                            {p.name}
                          </span>
                          <span className="font-mono-num text-xs font-bold text-[#5EEAD4] shrink-0">
                            ×{liveVal.toFixed(1)}
                            {liveVal > p.baseValue && (
                              <span className="ml-1 text-[10px] text-[#4ADE80]">
                                (gốc ×{p.baseValue})
                              </span>
                            )}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-400">
                          {p.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============== TAB 3: CHARMS ============== */}
          {activeTab === 'charms' && (
            <div className="space-y-4">
              {/* Filter Toolbar */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm tên Bùa, công dụng, Số 6, Nút Đỏ..."
                    className="w-full rounded-lg border border-white/12 bg-[#0F1824] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0F1824] p-1 border border-white/10">
                  {(['all', 'common', 'uncommon', 'rare', 'epic', 'legendary'] as const).map(
                    (r) => (
                      <button
                        type="button"
                        key={r}
                        onClick={() => setRarityFilter(r)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          rarityFilter === r
                            ? 'bg-amber-400 text-[#141008]'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {r === 'all' ? 'Tất cả' : RARITY_META[r].label}
                      </button>
                    ),
                  )}
                </div>

                <select
                  value={traitFilter}
                  onChange={(e) => setTraitFilter(e.target.value as TraitId | 'all')}
                  className="rounded-lg border border-white/12 bg-[#0F1824] px-3 py-2 text-xs text-slate-100 focus:border-cyan-400/60 focus:outline-none cursor-pointer"
                >
                  <option value="all">Mọi Tộc / Hệ</option>
                  {TRAIT_LIST.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.unique ? '(Độc Nhất)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Hiển thị{' '}
                  <strong className="font-mono-num text-slate-100">{filteredCharms.length}</strong> /{' '}
                  {CHARMS.length} Bùa May Mắn
                </span>
                {(search || rarityFilter !== 'all' || traitFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setRarityFilter('all');
                      setTraitFilter('all');
                    }}
                    className="inline-flex items-center gap-1 text-cyan-300 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Đặt lại lọc</span>
                  </button>
                )}
              </div>

              {filteredCharms.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#0C1420] py-12 text-center">
                  <Search className="h-6 w-6 text-slate-500" />
                  <p className="mt-2 text-sm font-semibold text-slate-200">
                    Không tìm thấy Bùa phù hợp
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Thử đổi từ khóa hoặc xóa bộ lọc độ hiếm / Tộc Hệ.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredCharms.map((c) => (
                    <CharmCard key={c.id} charm={c} isOwned={ownedCharmSet.has(c.id)} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============== TAB 4: TRAITS ============== */}
          {activeTab === 'traits' && (
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Crown className="h-4 w-4 text-[#FBBF24]" />
                  <h3 className="font-display text-base font-bold text-[#FDE68A]">
                    {UNIQUE_TRAITS.length} Tộc Độc Nhất (Kích hoạt ngay với 1 Bùa Huyền Thoại · Mốc
                    3★ cần triệu hồi Thần Đại Diện)
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {UNIQUE_TRAITS.map((trait) => (
                    <TraitCard
                      key={trait.id}
                      trait={trait}
                      members={CHARMS_BY_TRAIT[trait.id]}
                      onJump={jumpToTraitCharms}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-display text-base font-bold text-[#F5E7C6]">
                  {MULTI_TIER_TRAITS.length} Tộc / Hệ Đa Mốc (Mốc Tối Thượng ★ yêu cầu sở hữu đủ
                  100% Bùa khác tên của tộc + Triệu hồi Thần Đại Diện)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {MULTI_TIER_TRAITS.map((trait) => (
                    <TraitCard
                      key={trait.id}
                      trait={trait}
                      members={CHARMS_BY_TRAIT[trait.id]}
                      onJump={jumpToTraitCharms}
                    />
                  ))}
                </div>
              </div>

              {/* Dedicated Guides for Tribute Chests & Contraband Black Market */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#FACC15]/35 bg-[#121918] p-4 space-y-3">
                  <div>
                    <h4 className="font-display text-sm font-bold text-[#FEF08A]">
                      {TRIBUTE_TIERS.length} Mốc Hòm Phúc Lộc (Tham Lam · Đánh Chậm)
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      <strong>Khác hẳn Ngoại Binh:</strong> Kéo dài sang{' '}
                      <strong>Hiệp 2 (+35% điểm)</strong> &amp;{' '}
                      <strong>Hiệp 3 (+80% điểm)</strong>, nhịn đập hòm qua nhiều Kỳ hạn để tích{' '}
                      <strong>Chuỗi (tối đa 5)</strong> &amp; bật <strong>Hào Quang Tích Trữ</strong>
                      , rồi <strong>Đập Toàn Phần</strong> (xả sạch điểm về 0) vào đúng rương cao
                      nhất đã mở.
                    </p>
                  </div>
                  <div className="space-y-2 text-xs">
                    {TRIBUTE_TIERS.map((tier, idx) => (
                      <div
                        key={tier.points}
                        className="flex items-center gap-3 rounded-lg border border-white/8 bg-[#0C1216] px-3 py-2"
                      >
                        <TributeChestIcon
                          accentHex={tier.accentHex}
                          tierIndex={idx}
                          className="h-6 w-6 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between font-bold">
                            <span style={{ color: tier.accentHex }}>{tier.label}</span>
                            <span className="font-mono-num text-[#F5CE73]">{tier.points} điểm</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-300">{tier.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#FB923C]/35 bg-[#171416] p-4 space-y-3">
                  <div>
                    <h4 className="font-display text-sm font-bold text-[#FFEDD5]">
                      {BLACK_MARKET_ITEMS.length} Vật Phẩm Kho Ngoại Binh (Tốc Chiến · Săn Boss)
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      <strong>Đối lập hoàn toàn Hòm Phúc Lộc:</strong> Đánh nhanh trả nợ sớm &amp;
                      diệt Boss để gom <strong>Huy Hiệu Đen (HHĐ)</strong>. Tiêu HHĐ liên tục để
                      nạp <strong>3 Vũ Khí Phá Boss</strong> tức thì (×1.40 Hiệp, Phá Xích/Thuế Boss,
                      Đạn Bạc săn Số 6) hoặc mua <strong>4 Hàng Lậu Vĩnh Viễn</strong> chấp nhận đánh
                      đổi Thuế/Số 6.
                    </p>
                  </div>
                  <div className="space-y-2 text-xs">
                    {BLACK_MARKET_ITEMS.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-white/8 bg-[#101014] px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold">
                          <span className="text-[#FFF2E2]">
                            {item.name}{' '}
                            <span className="font-normal text-[10px] text-[#FB923C]">
                              ({item.category === 'tactical' ? 'Vũ Khí' : 'Hàng Lậu'} · Mốc{' '}
                              {item.requiredTier})
                            </span>
                          </span>
                          <span className="font-mono-num text-[#FB923C] shrink-0">
                            {item.cost} HHĐ
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-300">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============== TAB 5: 19 DEITIES ============== */}
          {activeTab === 'deities' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-amber-400/35 bg-gradient-to-r from-[#1D160B] via-[#121622] to-[#0D1623] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <Crown className="h-4 w-4" />
                    <span>
                      Cơ Chế Giáng Lâm · Tối Đa 1 Vị Thần / Ván ({DEITY_LIST.length} Vị Thần Tộc / Hệ)
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Mỗi Tộc/Hệ có một vị <strong className="text-amber-200">Thần Đại Diện</strong>{' '}
                    chỉ xuất hiện khi hoàn thành <strong>Nhiệm Vụ Cực Khó</strong>.{' '}
                    <strong className="text-cyan-300">
                      Mỗi ván chỉ triệu hồi được tối đa 1 Thần duy nhất
                    </strong>{' '}
                    (vị thần đầu tiên hoàn thành nhiệm vụ sẽ giáng lâm), cộng thẳng{' '}
                    <strong className="text-emerald-300">+2 mốc Tộc</strong> (riêng Thần Tứ Mã{' '}
                    <strong className="text-slate-100">Thanatos-IV</strong> cộng{' '}
                    <strong className="text-amber-300">+1 mốc</strong>), bám lấy máy quay và kích
                    hoạt quyền năng.
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#090F18] p-1 border border-white/10 shrink-0">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${DEITY_LIST.length})` },
                      {
                        id: 'unlocked',
                        label: `Đang hộ mệnh (${Math.min(1, unlockedDeities.length)}/1)`,
                      },
                      {
                        id: 'locked',
                        label: `Chưa chọn (${DEITY_LIST.length - unlockedDeities.length})`,
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setDeityFilter(opt.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        deityFilter === opt.id
                          ? 'bg-amber-400 text-[#120D04]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {filteredDeities.map((deity) => {
                  const isUnlocked = unlockedDeitySet.has(deity.traitId);
                  const isFeatured = featuredDeity === deity.traitId;
                  const qStatus =
                    stats && deityProgress
                      ? evaluateDeityQuestStatus(deity.traitId, {
                          progress: deityProgress,
                          activeTraits: stats.activeTraits,
                          level: currentLevel,
                          augmentCount: ownedAugmentIds.length,
                          tributePoints,
                        })
                      : null;

                  return (
                    <DeityCard
                      key={deity.traitId}
                      deity={deity}
                      isUnlocked={isUnlocked}
                      anyUnlocked={unlockedDeities.length >= 1}
                      isFeatured={isFeatured}
                      qStatus={qStatus}
                      onSelectFeaturedDeity={onSelectFeaturedDeity}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* ============== TAB 6: AUGMENTS ============== */}
          {activeTab === 'augments' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm Lõi Công Nghệ (666, XP, Ô Bùa, Pattern...)"
                    className="w-full rounded-lg border border-white/12 bg-[#0F1824] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#0F1824] p-1 border border-white/10">
                  {(['all', 'silver', 'gold', 'prismatic'] as const).map((tier) => (
                    <button
                      type="button"
                      key={tier}
                      onClick={() => setAugTierFilter(tier)}
                      className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        augTierFilter === tier
                          ? 'bg-amber-400 text-[#141008]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tier === 'all' ? 'Tất cả' : AUGMENT_TIER_META[tier].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs text-slate-400">
                Lịch bậc Lõi Công Nghệ:{' '}
                <strong className="font-mono-num text-[#CBD5E1]">Kỳ hạn 2 · 5 · 8 (Lõi Bạc)</strong>{' '}
                ·{' '}
                <strong className="font-mono-num text-[#F59E0B]">
                  Kỳ hạn 12 · 16 · 20 (Lõi Vàng)
                </strong>{' '}
                ·{' '}
                <strong className="font-mono-num text-[#38BDF8]">
                  Kỳ hạn 24 · 28 · 32 · 36 · 40 · 44 · 48 &amp; Vô Tận (Lõi Kim Cương)
                </strong>
                .
              </div>

              {filteredAugments.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#0C1420] py-12 text-center">
                  <Cpu className="h-6 w-6 text-slate-500" />
                  <p className="mt-2 text-sm font-semibold text-slate-200">
                    Không tìm thấy Lõi Công Nghệ phù hợp
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setAugTierFilter('all');
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-xs text-cyan-300 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Đặt lại lọc</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredAugments.map((aug) => (
                    <AugmentCard key={aug.id} aug={aug} owned={ownedAugmentSet.has(aug.id)} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============== TAB 7: 50 BOSSES & LEVEL 1-16 ============== */}
          {activeTab === 'bosses' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-lg bg-[#0F1824] p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setBossSubView('bosses')}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      bossSubView === 'bosses'
                        ? 'bg-[#DC2626] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Danh Sách {TOTAL_BOSSES} Boss (Kỳ hạn 3–{FINAL_CAMPAIGN_DEADLINE})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBossSubView('levels')}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      bossSubView === 'levels'
                        ? 'bg-amber-400 text-[#141008]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Bảng Cấp Độ 1–{MAX_LEVEL} & Tỉ Lệ Cửa Hàng
                  </button>
                </div>

                <span className="text-xs text-slate-400">
                  Đánh bại Boss {TOTAL_BOSSES} tại Kỳ hạn {FINAL_CAMPAIGN_DEADLINE} để Chiến Thắng
                  toàn chiến dịch.
                </span>
              </div>

              {bossSubView === 'bosses' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {BOSS_LIST.map((boss) => (
                    <BossCard
                      key={boss.id}
                      boss={boss}
                      defeated={currentDeadline > boss.deadline}
                      isCurrent={currentDeadline === boss.deadline}
                    />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0F1824]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-[#091019] text-slate-400">
                        <th className="px-4 py-3 font-semibold">Cấp</th>
                        <th className="px-4 py-3 font-semibold">Ô Bùa</th>
                        <th className="px-4 py-3 font-semibold">XP Lên Cấp</th>
                        <th className="px-4 py-3 font-semibold">Giá Mua +4 XP</th>
                        <th className="px-4 py-3 font-semibold text-slate-300">Thường</th>
                        <th className="px-4 py-3 font-semibold text-emerald-400">Hiếm</th>
                        <th className="px-4 py-3 font-semibold text-sky-300">Rất Hiếm</th>
                        <th className="px-4 py-3 font-semibold text-purple-300">Sử Thi</th>
                        <th className="px-4 py-3 font-semibold text-amber-300">Huyền Thoại</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/6 font-mono-num">
                      {LEVEL_CONFIGS.map((lv) => {
                        const isCur = currentLevel === lv.level;
                        return (
                          <tr
                            key={lv.level}
                            className={isCur ? 'bg-amber-400/12' : 'hover:bg-white/3'}
                          >
                            <td className="px-4 py-2.5 font-bold text-[#F5EFE2]">
                              Cấp {lv.level}
                              {isCur && (
                                <span className="ml-1.5 font-sans text-[10px] text-[#F5CE73]">
                                  (Hiện tại)
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-slate-200">{lv.slots} ô</td>
                            <td className="px-4 py-2.5 text-slate-300">
                              {lv.xpToNext > 0 ? `${lv.xpToNext} XP` : 'Tối đa'}
                            </td>
                            <td className="px-4 py-2.5 text-[#F5CE73]">
                              {lv.xpBuyCost > 0 ? `${formatMoney(lv.xpBuyCost)} Φ` : '—'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-300">{lv.odds.common}%</td>
                            <td className="px-4 py-2.5 text-emerald-400">{lv.odds.uncommon}%</td>
                            <td
                              className={`px-4 py-2.5 font-semibold ${
                                lv.odds.rare > 0 ? 'text-sky-300' : 'text-slate-600'
                              }`}
                            >
                              {lv.odds.rare}%
                            </td>
                            <td
                              className={`px-4 py-2.5 font-bold ${
                                lv.odds.epic > 0 ? 'text-purple-300' : 'text-slate-600'
                              }`}
                            >
                              {lv.odds.epic}%
                            </td>
                            <td
                              className={`px-4 py-2.5 font-bold ${
                                lv.odds.legendary > 0 ? 'text-amber-300' : 'text-slate-600'
                              }`}
                            >
                              {lv.odds.legendary}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
