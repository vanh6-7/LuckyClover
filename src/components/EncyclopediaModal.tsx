import React, {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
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
import { DEITY_LIST, evaluateDeityQuestStatus, maskDeityNamesInText } from '../data/deities';
import { formatMoney } from '../engine/slotEngine';
import {
  AugmentDef,
  AugmentTier,
  BeastId,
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
  discoveredCharmIds?: string[];
  discoveredBeastEvolutions?: string[];
  encounteredAugmentIds?: string[];
  encounteredBossIds?: string[];
  awakenedDeityIds?: string[];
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
  { id: 'rules', label: 'Mechanics', icon: <Flame className="h-3.5 w-3.5" /> },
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

interface BeastEvolutionCodexEntry {
  formKey: string;
  iconKey: string;
  name: string;
  badge: string;
  subtitle: string;
  accentHex: string;
  borderClass: string;
  bgClass: string;
  bullets: string[];
}

const BEAST_EVOLUTION_CODEX: Record<BeastId, BeastEvolutionCodexEntry[]> = {
  beast_deer: [
    {
      formKey: 'deer',
      iconKey: 'beast_deer_evo',
      name: 'Bạch Lộc Trường Sinh',
      badge: 'TIẾN HÓA CẤP 10 · SINH MỆNH',
      subtitle: 'Hồi Máu · Tạo Khiên · Tăng Giá Trị Cỏ 4 Lá Vĩnh Viễn',
      accentHex: '#34D399',
      borderClass: 'border-emerald-400/65',
      bgClass: 'from-emerald-950/75 via-[#071C15] to-[#06110E]',
      bullets: [
        'Mỗi 3 quả lẻ ăn được (Chanh / Anh Đào / Cỏ 4 Lá) sẽ lập tức kích hoạt Thánh Lộc Ban Phước.',
        'Nếu chưa đầy Máu: hồi +1 Máu trực tiếp ngay trong lượt quay.',
        'Nếu đã đầy Máu: ngẫu nhiên tặng +1 Khiên bảo vệ HOẶC tăng +1 Giá Trị Gốc vĩnh viễn cho Cỏ 4 Lá suốt ván chơi.',
        'Nhân thêm hệ số nhả Xu theo cấp độ tiến hóa khi ăn ký hiệu lẻ.',
      ],
    },
  ],
  beast_cat: [
    {
      formKey: 'cat',
      iconKey: 'beast_cat_evo',
      name: 'Mèo Thần Tài',
      badge: 'TIẾN HÓA CẤP 10 · CHIÊU TÀI',
      subtitle: 'Chiêu Tài Ticket · Phúc Lộc · Huy Hiệu Đen',
      accentHex: '#FACC15',
      borderClass: 'border-amber-400/70',
      bgClass: 'from-amber-950/75 via-[#1C1406] to-[#110C05]',
      bullets: [
        'Mỗi 4 ô báu vật lẻ ăn được (Chuông / Rương / Kim Cương) sẽ lập tức kích hoạt Chiêu Tài Phát Lộc.',
        'Mặc định thưởng +1 Ticket mua Bùa; nếu đang kích Tộc Hòm Phúc Lộc hoặc Chợ Đen, sẽ ưu tiên tặng +30 Phúc Lộc hoặc +5 Huy Hiệu Đen tùy theo mốc Tộc nào cao hơn.',
        'Nhân thêm hệ số nhả Xu theo cấp độ tiến hóa khi ăn báu vật lẻ.',
      ],
    },
  ],
  beast_dragon: [
    {
      formKey: 'dragon_water',
      iconKey: 'beast_dragon_water',
      name: 'Thủy Long Vương',
      badge: 'THỦY HỆ · BỂ THỦY TRIỀU',
      subtitle: 'Tích Bể Miễn Thuế & 6-6-6 · Rửa Trôi Số 6',
      accentHex: '#38BDF8',
      borderClass: 'border-sky-400/70',
      bgClass: 'from-sky-950/80 via-[#071A2B] to-[#06131E]',
      bullets: [
        'Ăn Số 6: biến ô Số 6 thành ký hiệu giống hệt ô bên trái hoặc bên phải nó trước khi tính điểm.',
        'Ăn Số 7: tích +1 tầng Thủy Triều cho Hiệp hiện tại.',
        'Lượt thường giải phóng 70% tiền thưởng, cất 30% vào Bể Thủy Triều (miễn nhiễm 100% mất tiền từ 6-6-6 và thuế).',
        'Lượt quay cuối của Hiệp: phóng thích toàn bộ Bể kèm hệ số nhân (0 tầng ×0.75 · 1 tầng ×1.00 · 2 tầng ×1.18 · 3 tầng ×1.35 · +0.07× mỗi tầng thêm, tối đa ×1.70).',
      ],
    },
    {
      formKey: 'dragon_ice',
      iconKey: 'beast_dragon_ice',
      name: 'Hàn Băng Long',
      badge: 'BĂNG HỆ · PHONG ẤN TRỌNG SỐ',
      subtitle: 'Đóng Băng Ký Hiệu Chủ Lực (+15% Giá Trị/Ô Đóng Băng)',
      accentHex: '#67E8F9',
      borderClass: 'border-cyan-300/70',
      bgClass: 'from-cyan-950/80 via-[#071D26] to-[#06131A]',
      bullets: [
        'Sau khi ăn Số 7 hoặc Số 6 ở lượt này, Hàn Băng Long đóng băng tối đa 1 ô mới của ký hiệu có trọng số cao nhất hiện tại trên bảng (trần tối đa 2 ô đóng băng cùng lúc, duy trì đến hết Hiệp).',
        'Các ô bị đóng băng giữ nguyên vị trí sang lượt quay kế tiếp, không bị cuộn quay hay 6-6-6 ghi đè, đồng thời cộng +15% giá trị mẫu hình cho mỗi ô đóng băng góp mặt.',
        'Phối hợp cực mạnh với Ban Phước, Vườn Quả hoặc Hoàng Kim để dễ ghép Đại Hình & JACKPOT.',
      ],
    },
    {
      formKey: 'dragon_fire',
      iconKey: 'beast_dragon_fire',
      name: 'Viêm Ngục Long',
      badge: 'HỎA HỆ · SỐ 7 RỰC LỬA',
      subtitle: 'Thiêu Cháy Ô Hóa Số 7 Đỏ (+32% Giá Trị/Ô)',
      accentHex: '#FB7185',
      borderClass: 'border-rose-400/75',
      bgClass: 'from-rose-950/80 via-[#250A0E] to-[#130709]',
      bullets: [
        'Ăn Số 6: thiêu cháy ô Số 6 hóa thành Số 7 Đỏ ngay trước khi tính điểm và đốt 2 Máu.',
        'Ăn Số 7: thiêu cháy 1 ô giá trị thấp nhất trên bảng thành Số 7 Đỏ.',
        'Số 7 Đỏ ghép mẫu hình chung với Số 7 thường và cộng thêm +32% giá trị mẫu hình cho mỗi ô Số 7 Đỏ góp mặt.',
      ],
    },
  ],
};

function isBeastCodexId(id: string): id is BeastId {
  return id === 'beast_deer' || id === 'beast_cat' || id === 'beast_dragon';
}

/* ============== MEMOIZED CARD SUBCOMPONENTS ============== */

const CharmCard = memo(
  ({
    charm,
    isOwned,
    isDiscovered,
    discoveredBeastEvoSet,
    onInspectBeastEvo,
  }: {
    charm: CharmDef;
    isOwned: boolean;
    isDiscovered: boolean;
    discoveredBeastEvoSet: ReadonlySet<string>;
    onInspectBeastEvo: (beastId: BeastId) => void;
  }) => {
    if (!isDiscovered) {
      return (
        <div className="cv-card-charm rounded-xl border border-slate-800/90 bg-[#0A101A] p-3.5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-[#060A12] font-mono-num text-lg font-bold text-slate-400">
                  ?
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-300">???</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Bùa chưa từng sở hữu
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-slate-500 shrink-0">
                ?
              </span>
            </div>
            <p className="mt-2.5 text-xs italic leading-relaxed text-slate-500">
              Mua Bùa này trong Cửa Hàng để mở khóa thông tin trong Bách Khoa Toàn Thư.
            </p>
          </div>
        </div>
      );
    }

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

        {isBeastCodexId(charm.id) && (() => {
          const allEvos = BEAST_EVOLUTION_CODEX[charm.id];
          const foundCount = allEvos.filter((e) => discoveredBeastEvoSet.has(e.formKey)).length;
          return (
            <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
              <span className="text-[10px] font-mono-num text-slate-400">
                Tiến hóa đã tìm thấy:{' '}
                <strong className={foundCount > 0 ? 'text-lime-300' : 'text-slate-400'}>
                  {foundCount}/{allEvos.length}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onInspectBeastEvo(charm.id as BeastId)}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  foundCount > 0
                    ? 'border-lime-400/55 bg-lime-950/55 text-lime-200 hover:bg-lime-900/70'
                    : 'border-slate-600/70 bg-slate-900/70 text-slate-300 hover:border-slate-400 hover:text-white'
                }`}
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>Xem tiến hóa</span>
              </button>
            </div>
          );
        })()}
      </div>
    );
  },
);
CharmCard.displayName = 'CharmCard';

const TraitCard = memo(
  ({
    trait,
    members,
    discoveredCharmSet,
    awakenedDeitySet,
    onJump,
  }: {
    trait: TraitDef;
    members: CharmDef[];
    discoveredCharmSet: ReadonlySet<string>;
    awakenedDeitySet: ReadonlySet<string>;
    onJump: (id: TraitId) => void;
  }) => {
    const maskMember = (m?: CharmDef) =>
      m && discoveredCharmSet.has(m.id) ? m.name : '???';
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
                  {maskDeityNamesInText(bp.summary, awakenedDeitySet)}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
            <span className="text-slate-400">
              Bùa: <strong className="text-amber-300">{maskMember(members[0])}</strong>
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
                {maskDeityNamesInText(bp.summary, awakenedDeitySet)}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 border-t border-white/8 pt-2 text-[11px] text-slate-400">
          Bùa thuộc tộc:{' '}
          <span className="text-slate-300">{members.map((m) => maskMember(m)).join(' · ')}</span>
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
    everSummoned,
    anyUnlocked,
    isFeatured,
    qStatus,
    onSelectFeaturedDeity,
  }: {
    deity: DeityDef;
    isUnlocked: boolean;
    everSummoned: boolean;
    anyUnlocked: boolean;
    isFeatured: boolean;
    qStatus: { current: number; target: number } | null;
    onSelectFeaturedDeity?: (id: TraitId) => void;
  }) => {
    const trait = TRAITS[deity.traitId];
    const revealed = isUnlocked || everSummoned;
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
              <DeityHandsPairPreview traitId={deity.traitId} unlocked={revealed} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4
                    className="font-display text-base font-bold"
                    style={{ color: revealed ? deity.accentHex : '#CBD5E1' }}
                  >
                    {revealed ? deity.name : '???'}
                  </h4>
                  <span className="font-mono-num text-[10px] font-bold text-emerald-300">
                    {(deity.traitBonus ?? 2) > 0
                      ? `+${deity.traitBonus ?? 2} ${trait.name}`
                      : '0 mốc · Phá Trần Lv.10+'}
                  </span>
                </div>
                <div className="text-xs text-slate-300 font-medium">
                  {revealed ? deity.title : `Thần Đại Diện Tộc ${trait.name} (Chưa triệu hồi)`}
                </div>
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
              <span>Quyền năng · {revealed ? deity.powerName : '???'}</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-200">
              {revealed
                ? deity.powerSummary
                : '? — Hoàn thành nhiệm vụ và triệu hồi vị thần này lần đầu để mở khóa quyền năng.'}
            </p>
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

const AugmentCard = memo(
  ({
    aug,
    owned,
    discovered,
  }: {
    aug: AugmentDef;
    owned: boolean;
    discovered: boolean;
  }) => {
    if (!discovered) {
      return (
        <div className="cv-card-aug rounded-xl border border-slate-800/90 bg-[#0A101A] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-[#060A12] font-mono-num text-lg font-bold text-slate-400">
                  ?
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                    Lõi chưa từng gặp
                  </div>
                  <h4 className="font-display text-sm font-bold text-slate-300 truncate">
                    ???
                  </h4>
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-xs italic leading-relaxed text-slate-500">
              Bắt gặp Lõi Công Nghệ này khi vượt Kỳ hạn để mở khóa thông tin trong Bách Khoa Toàn Thư.
            </p>
          </div>

          <div className="mt-3 rounded-md border border-white/6 bg-[#070B12] px-2.5 py-1.5 font-mono-num text-[11px] font-semibold text-slate-500">
            ?
          </div>
        </div>
      );
    }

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
  },
);
AugmentCard.displayName = 'AugmentCard';

const BossCard = memo(
  ({
    boss,
    defeated,
    isCurrent,
    encountered,
  }: {
    boss: BossDef;
    defeated: boolean;
    isCurrent: boolean;
    encountered: boolean;
  }) => {
    if (!encountered) {
      return (
        <div className="cv-card-boss rounded-xl border border-slate-800/90 bg-[#0A101A] p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-[#060A12] font-mono-num text-2xl font-bold text-slate-500">
                ?
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-mono-num font-bold text-slate-400">
                    Boss #{boss.index} · Kỳ hạn {boss.deadline}
                  </span>
                </div>
                <h4 className="mt-0.5 font-display text-sm font-bold text-slate-300 truncate">
                  ???
                </h4>
                <p className="mt-1 text-xs italic leading-snug text-slate-500">
                  Chạm trán Boss này tại Kỳ hạn {boss.deadline} để mở khóa thông tin trong Bách Khoa Toàn Thư.
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num text-[11px] shrink-0">
              <div className="font-bold text-slate-500">Nợ: ?</div>
              <div className="text-slate-600">Số 6: ?</div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-white/6 pt-2 font-mono-num text-[11px] text-slate-500">
            <span>Phí quay: ?</span>
            <span>Thưởng hạ: ?</span>
          </div>
        </div>
      );
    }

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
  discoveredCharmIds = [],
  discoveredBeastEvolutions = [],
  encounteredAugmentIds = [],
  encounteredBossIds = [],
  awakenedDeityIds = [],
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
  const [inspectedBeastEvoId, setInspectedBeastEvoId] = useState<BeastId | null>(null);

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

  useEffect(() => {
    setDisplayTab(initialTab);
    setActiveTab(initialTab);
    scrollBodyRef.current?.scrollTo({ top: 0 });
  }, [initialTab]);

  const unlockedDeitySet = useMemo(() => new Set(unlockedDeities), [unlockedDeities]);
  const awakenedDeitySet = useMemo(
    () => new Set([...awakenedDeityIds, ...unlockedDeities]),
    [awakenedDeityIds, unlockedDeities],
  );
  const ownedCharmSet = useMemo(() => new Set(ownedCharmIds), [ownedCharmIds]);
  const discoveredCharmSet = useMemo(
    () => new Set([...discoveredCharmIds, ...ownedCharmIds]),
    [discoveredCharmIds, ownedCharmIds],
  );
  const discoveredBeastEvoSet = useMemo(
    () => new Set(discoveredBeastEvolutions),
    [discoveredBeastEvolutions],
  );
  const ownedAugmentSet = useMemo(() => new Set(ownedAugmentIds), [ownedAugmentIds]);
  const discoveredAugmentSet = useMemo(
    () => new Set([...encounteredAugmentIds, ...ownedAugmentIds]),
    [encounteredAugmentIds, ownedAugmentIds],
  );
  const encounteredBossSet = useMemo(() => new Set(encounteredBossIds), [encounteredBossIds]);

  const filteredCharms = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const hasFilterOrSearch =
      q.length > 0 || deferredRarity !== 'all' || deferredTrait !== 'all';
    return CHARMS.filter((c) => {
      const isDiscovered = discoveredCharmSet.has(c.id);
      if (!isDiscovered) {
        return !hasFilterOrSearch;
      }
      if (deferredRarity !== 'all' && c.rarity !== deferredRarity) return false;
      if (deferredTrait !== 'all' && !c.traits.includes(deferredTrait)) return false;
      if (q && !(CHARM_SEARCH_HAYSTACK.get(c.id) ?? '').includes(q)) return false;
      return true;
    });
  }, [deferredSearch, deferredRarity, deferredTrait, discoveredCharmSet]);

  const filteredAugments = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const hasFilterOrSearch = q.length > 0 || deferredAugTier !== 'all';
    return AUGMENTS.filter((a) => {
      const isDiscovered = discoveredAugmentSet.has(a.id);
      if (!isDiscovered) {
        return !hasFilterOrSearch;
      }
      if (deferredAugTier !== 'all' && a.tier !== deferredAugTier) return false;
      if (q && !(AUGMENT_SEARCH_HAYSTACK.get(a.id) ?? '').includes(q)) return false;
      return true;
    });
  }, [deferredSearch, deferredAugTier, discoveredAugmentSet]);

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
      <div className="relative flex h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#0A111C] shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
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
                  : `Tra cứu toàn bộ Mechanics · ${PATTERN_DISPLAY_LIST.length} Mẫu Hình · ${CHARMS.length} Bùa · ${TRAIT_LIST.length} Tộc Hệ · ${DEITY_LIST.length} Vị Thần · ${AUGMENTS.length} Lõi · ${TOTAL_BOSSES} Boss`}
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
          {/* ============== TAB 1: MECHANICS ============== */}
          {activeTab === 'rules' && (
            <div className="space-y-6">
              {/* 1. 7 Core Symbols */}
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
                              {deltaVal < 0 && (
                                <span className="ml-0.5 text-[10px] text-rose-400">
                                  ({deltaVal})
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

              {/* 2. 6-6-6 Dedicated Feature Guide */}
              <div className="rounded-xl border border-[#F43F5E]/40 bg-[#1B1014] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <SymbolSvg symbolId="six" className="h-14 w-14 shrink-0" />
                    <div className="max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#FB7185]">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Xuất Hiện Từ Kỳ Hạn 10</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#FFE4E6]">
                        Ký Hiệu Số 6 &amp; Lời Nguyền 6-6-6
                      </h3>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#E4CDD2]">
                        <li>
                          · <strong>Vị trí xuất hiện:</strong> Chỉ rơi tại{' '}
                          <strong>3 ô giữa</strong> (Hàng 2 · Cột 2, 3, 4), không xuất hiện ở 12 ô
                          viền ngoài.
                        </li>
                        <li>
                          · <strong>Tỉ lệ theo kỳ hạn:</strong> Kỳ hạn 1–9 là{' '}
                          <strong className="font-mono-num">0%</strong>. Từ Kỳ hạn 10 bắt đầu ở{' '}
                          <strong className="font-mono-num text-[#FB7185]">2.0%</strong> và tăng{' '}
                          <strong className="font-mono-num">+0.45%</strong> mỗi kỳ hạn (tối đa{' '}
                          <strong className="font-mono-num">14.0%</strong> gốc).
                        </li>
                        <li>
                          · <strong>Khi rơi 6-6-6:</strong> Mất{' '}
                          <strong className="text-[#FB7185]">13 + ⌊Kỳ hạn / 2⌋ Máu</strong>{' '}
                          <span className="text-slate-400">(18 ở KH 10 → 39 ở KH 52)</span> và{' '}
                          <strong>số Xu vừa kiếm trong hiệp hiện tại</strong> (giữ nguyên Xu đã có
                          từ trước hiệp). Nếu Máu còn &gt; 0, tiếp tục các lượt quay còn lại trong
                          hiệp.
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

              {/* 3. Deadlines, Vault Cap & Early Payoff */}
              <div className="rounded-xl border border-amber-400/35 bg-[#0F1824] p-5 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Nhịp Độ Vòng Đấu
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#F5CE73]">
                      Kỳ Hạn, Trần Két &amp; Trả Nợ Sớm
                    </h4>
                  </div>
                  <div className="rounded-lg border border-amber-400/35 bg-[#09111B] px-3 py-1.5 font-mono-num text-xs font-bold text-amber-200">
                    Mỗi Kỳ hạn: 3 Hiệp · Tối thiểu 1 Hiệp để trả nợ
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed text-slate-300">
                  <div className="rounded-lg border border-white/8 bg-[#0A111B] p-3.5 space-y-1.5">
                    <p>
                      · Đầu mỗi hiệp chọn gói <strong>3 lượt quay (+2 Ticket)</strong> hoặc{' '}
                      <strong>7 lượt quay (+1 Ticket)</strong>.
                    </p>
                    <p>
                      · Khi hết Xu, có thể dùng <strong>Tín Dụng Khẩn Cấp (0 Φ)</strong> để nhận{' '}
                      <strong>5 lượt quay</strong> (0 Ticket) với mức tăng nợ{' '}
                      <strong className="font-mono-num text-rose-300">+18%</strong> mỗi lần vay.
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/8 bg-[#0A111B] p-3.5 space-y-1.5">
                    <p>
                      · Cuối mỗi hiệp nhận <strong className="text-emerald-300">1.5% lãi suất cơ bản</strong>{' '}
                      trên Xu giữ lại (tối đa 3% Nợ).
                    </p>
                    <p>
                      · Trả nợ xong từ <strong>Hiệp 1</strong> hoặc <strong>Hiệp 2</strong> sẽ được
                      thưởng thêm <strong>Ticket</strong> và nới rộng <strong>Trần Két</strong> cho
                      kỳ hạn tiếp theo.
                    </p>
                  </div>
                </div>

                {/* Clear Vault Cap (Trần Két) Explanation */}
                <div className="rounded-lg border border-amber-400/25 bg-[#09111B] p-3.5 text-xs leading-relaxed text-slate-300 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-amber-300">
                      Trần Két là gì? (Giới hạn Xu mang sang kỳ sau)
                    </span>
                    <span className="font-mono-num text-[11px] text-amber-200/90">
                      Mặc định: 20% Nợ kỳ kế tiếp (tối thiểu 2× phí gói 7 lượt)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Sau khi trả đủ nợ hiện tại, số Xu còn dư không được giữ lại toàn bộ mà chỉ được
                    mang sang kỳ mới tối đa bằng mức <strong className="text-amber-200">Trần Két</strong>{' '}
                    (phần dư vượt mức sẽ bị thu hồi). Ví dụ: nếu Nợ kỳ sau là{' '}
                    <strong className="font-mono-num text-slate-100">1.000 Φ</strong> với Trần Két{' '}
                    <strong className="font-mono-num text-amber-200">20%</strong>, bạn giữ được tối
                    đa <strong className="font-mono-num text-emerald-300">200 Φ</strong>; nếu trả
                    nợ sớm sau Hiệp 1 (<strong className="font-mono-num text-amber-300">+6% Két</strong>{' '}
                    → tổng <strong className="font-mono-num">26%</strong>), bạn mang sang được tới{' '}
                    <strong className="font-mono-num text-emerald-300">260 Φ</strong>.{' '}
                    <span className="text-cyan-300 font-semibold">
                      (Tộc Thương Buôn giúp nới Trần Két gốc lên tới 20% / 26% / 36% / 46% / 48% / 50%!)
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-0.5 font-mono-num text-[11px] text-center">
                  <div className="rounded-lg bg-[#080F18] border border-white/8 p-2.5">
                    <div className="text-slate-400">Sau Hiệp 1/3</div>
                    <div className="font-bold text-[#4ADE80]">+7 Ticket</div>
                    <div className="font-bold text-[#FBBF24]">+6% Két</div>
                  </div>
                  <div className="rounded-lg bg-[#080F18] border border-white/8 p-2.5">
                    <div className="text-slate-400">Sau Hiệp 2/3</div>
                    <div className="font-bold text-[#86EFAC]">+4 Ticket</div>
                    <div className="font-bold text-[#FBBF24]">+3% Két</div>
                  </div>
                  <div className="rounded-lg bg-[#080F18] border border-white/8 p-2.5">
                    <div className="text-slate-400">Hết Hiệp 3/3</div>
                    <div className="font-bold text-[#F87171]">0 Ticket</div>
                    <div className="text-slate-500">+0% Két</div>
                  </div>
                </div>
              </div>

              {/* 4. Survival, HP, Shield & Debt Penalty */}
              <div className="rounded-xl border border-rose-500/45 bg-gradient-to-br from-[#190B12] to-[#0E131D] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                      Sinh Lực &amp; Khiên
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-rose-50">
                      Máu, Khiên &amp; Phạt Nợ Kỳ Hạn
                    </h3>
                  </div>
                  <div className="rounded-lg border border-rose-400/40 bg-[#12070D] px-3 py-1.5 font-mono-num text-xs font-bold text-rose-200">
                    Khởi đầu: 100 / 100 Máu · Thua khi về 0
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-slate-200">
                  <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 space-y-1">
                    <div className="font-bold text-amber-300">1. Phạt Thiếu Nợ Cuối Kỳ</div>
                    <p className="text-[11px] text-slate-300">
                      Hết 3 hiệp mà chưa đủ Xu trả nợ sẽ trừ{' '}
                      <strong className="text-rose-300">% Máu tương ứng với % nợ còn thiếu</strong>{' '}
                      (làm tròn gần nhất, tối thiểu 1 Máu). Toàn bộ Xu hiện có được thu để bù nợ và
                      bước sang kỳ hạn kế tiếp với{' '}
                      <strong className="font-mono-num text-amber-200">0 Φ</strong>. Riêng Kỳ hạn 52
                      nếu thiếu nợ sẽ giữ nguyên sinh lực còn lại và tái đấu Kỳ hạn 52.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 space-y-1">
                    <div className="font-bold text-rose-300">2. Sát Thương 6-6-6</div>
                    <p className="text-[11px] text-slate-300">
                      Mỗi lần 3 ô giữa rơi đúng <strong className="text-rose-300">6-6-6</strong>,
                      bạn mất <strong className="font-mono-num text-rose-200">13 + ⌊Kỳ hạn / 2⌋ Máu</strong>{' '}
                      <span className="text-slate-400">(18 ở KH 10 → 39 ở KH 52)</span> và
                      mất số Xu vừa quay được trong hiệp hiện tại. Hiệu ứng{' '}
                      <strong className="text-emerald-300">Đảo Ngược 6-6-6</strong> miễn trừ sát
                      thương Máu này.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 space-y-1">
                    <div className="font-bold text-cyan-300">3. Khiên &amp; Chi Phí Máu</div>
                    <p className="text-[11px] text-slate-300">
                      <strong className="text-cyan-200">Khiên</strong> (trần{' '}
                      <strong className="font-mono-num text-cyan-200">40% Máu tối đa</strong>,
                      giảm <strong className="font-mono-num text-amber-200">50%</strong> khi sang
                      Kỳ hạn mới) hấp thụ sát thương từ <strong>6-6-6</strong> và{' '}
                      <strong>Phạt Thiếu Nợ</strong> trước khi trừ vào Máu. Bùa mua bằng{' '}
                      <strong>Máu</strong> bỏ qua Khiên và luôn giữ tối thiểu{' '}
                      <strong className="font-mono-num">1 HP</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* 5. Reward Formula */}
              <div className="rounded-xl border border-indigo-400/30 bg-[#0F1824] p-5 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                      Tính Điểm
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#F5CE73]">
                      Công Thức Thưởng
                    </h4>
                  </div>
                </div>

                <div className="rounded-lg border border-cyan-400/25 bg-[#08101A] px-3.5 py-2.5 font-mono-num text-xs text-[#5EEAD4]">
                  Thưởng = Giá trị Ký hiệu × Hệ số Ký hiệu × Mẫu Hình × Hệ số Pattern × Thưởng Cuối
                  × Bùng Nổ (− Thuế lượt quay)
                </div>
              </div>

              {/* 6. Dedicated Luck Mechanics Guide */}
              <div className="rounded-xl border border-[#4ADE80]/30 bg-[#0F1B18] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#4ADE80]">
                      Chỉ Số May Mắn
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#ECFDF5]">
                      Cơ Chế Hoạt Động Của May Mắn
                    </h4>
                  </div>
                  {stats && (
                    <div className="rounded-lg border border-[#4ADE80]/35 bg-[#0A1411] px-3 py-1.5 font-mono-num text-xs text-[#86EFAC]">
                      Hiện tại: <strong>{Math.round(stats.luck)} May Mắn</strong> · Tỉ lệ gieo mẫu hình:{' '}
                      <strong>
                        {stats.drySpinStreak >= 5
                          ? '100.0% (Bảo hộ ≥5 trượt)'
                          : `${Math.min(95, 22 + Math.max(0, stats.luck) * 0.68 * 1.1).toFixed(1)}%`}
                      </strong>
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#C4D4CA]">
                  Khởi đầu với <strong className="font-mono-num text-[#ECFDF5]">12 May Mắn</strong>{' '}
                  (tối thiểu 0). Điểm May Mắn quy đổi qua hệ số{' '}
                  <strong className="font-mono-num text-[#86EFAC]">×0.68</strong> và tác động lên 3
                  lớp xác suất ở mỗi lượt quay:
                </p>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#C4D4CA]">
                  <div className="rounded-lg border border-white/8 bg-[#0A1311] p-3.5 space-y-1">
                    <div className="font-bold text-[#86EFAC]">1. Tỉ Lệ Gieo Cụm Mẫu Hình</div>
                    <p className="font-mono-num text-[11px] text-[#5EEAD4]">
                      22% + (May Mắn × 0.748%) · Tối đa 95%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      Sau khi quay ngẫu nhiên 15 ô, máy kiểm tra tỉ lệ này để gieo trực tiếp một cụm
                      Mẫu Hình đồng nhất lên bảng. Từ <strong>5 lượt trượt liên tiếp</strong> trở
                      lên sẽ đảm bảo <strong>100%</strong> gieo cụm.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#0A1311] p-3.5 space-y-1">
                    <div className="font-bold text-[#F5CE73]">
                      2. Hạng Mẫu Hình &amp; JACKPOT
                    </div>
                    <p className="font-mono-num text-[11px] text-[#FDE68A]">
                      Nâng Cao: ≤45% · Đại Hình: ≤32% · JACKPOT: ≤18%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      May Mắn cao tăng tỉ lệ xuất hiện các mẫu <strong>Nâng Cao</strong>,{' '}
                      <strong>Đại Hình</strong> và <strong>JACKPOT 15 ô</strong> (khởi điểm 0.2%,
                      tối đa 18%).
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#0A1311] p-3.5 space-y-1">
                    <div className="font-bold text-[#C084FC]">
                      3. Nổ Kép (Mẫu Hình Thứ 2)
                    </div>
                    <p className="font-mono-num text-[11px] text-[#E9D5FF]">
                      Từ 53 May Mắn · Tối đa 62%
                    </p>
                    <p className="text-[11px] text-[#9FB2A7]">
                      Từ <strong>53 May Mắn</strong> trở lên (khởi điểm ~10%), mỗi lần gieo cụm
                      thành công có thêm xác suất gieo Mẫu Hình thứ 2 trên cùng bảng (+0.68% mỗi
                      điểm May Mắn thêm).
                    </p>
                  </div>
                </div>
              </div>

              {/* 7. Appearance Weight Reference */}
              <div className="rounded-xl border border-cyan-400/30 bg-[#0D1A22] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      Xác Suất Ký Hiệu
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-cyan-50">
                      Trọng Số Xuất Hiện (Weight)
                    </h4>
                  </div>
                  <div className="rounded-lg border border-cyan-400/35 bg-[#081117] px-3 py-1.5 font-mono-num text-xs text-cyan-200">
                    Tỉ lệ (%) = Trọng số ÷ Tổng trọng số ({totalSymbolWeight}) × 100%
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#C4D4DC]">
                  Mỗi ký hiệu có một điểm <strong className="text-cyan-200">Trọng Số</strong> (khởi
                  điểm tổng bằng <strong className="font-mono-num text-amber-200">100</strong>:
                  Chanh 22, Anh Đào 22, Cỏ 4 Lá 16, Chuông 14, Kim Cương 11, Rương 10, Số 7 là 5).
                  Khi tăng trọng số một ký hiệu, tổng trọng số tăng theo nên tỉ lệ các ký hiệu còn
                  lại tự động chia lại theo tỉ lệ mới.
                </p>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#C4D4DC]">
                  <div className="rounded-lg border border-white/8 bg-[#091219] p-3.5 space-y-1">
                    <div className="font-bold text-fuchsia-300">1. Sinh Ô &amp; Cụm Mẫu Hình</div>
                    <p className="text-[11px] text-[#9EB2BC]">
                      Trọng số được dùng ở cả hai bước: quay ngẫu nhiên 15 ô trên bảng và chọn ký
                      hiệu cho cụm Mẫu Hình khi <em>May Mắn</em> kích hoạt.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#091219] p-3.5 space-y-1">
                    <div className="font-bold text-amber-300">2. Thay Đổi Trọng Số</div>
                    <p className="text-[11px] text-[#9EB2BC]">
                      Trọng số có thể thay đổi cố định từ Bùa, Tộc Hệ (như <strong>Ban Phước</strong>),
                      Lõi Công Nghệ hoặc tăng tạm thời trong hiệp khi kích hoạt <strong>Nút Đỏ</strong>.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#091219] p-3.5 space-y-1">
                    <div className="font-bold text-rose-300">3. Phân Biệt Chỉ Số</div>
                    <p className="text-[11px] text-[#9EB2BC]">
                      <strong>Trọng số</strong> quyết định ký hiệu nào xuất hiện;{' '}
                      <strong>May Mắn</strong> quyết định xác suất và hạng cụm Mẫu Hình;{' '}
                      <strong>Số 6</strong> tính theo tỉ lệ % riêng tại 3 ô giữa (mọi ký hiệu luôn
                      giữ trọng số ≥ 1).
                    </p>
                  </div>
                </div>
              </div>

              {/* 8. Burst Index & Dry-Spin Streak Mechanics */}
              <div className="rounded-xl border border-[#FB923C]/35 bg-[#19120D] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#FB923C]">
                      Tích Lũy &amp; Bùng Nổ
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#FFF1E6]">
                      Chỉ Số Bùng Nổ &amp; Chuỗi Quay Trượt
                    </h4>
                  </div>
                  {stats && (
                    <div className="rounded-lg border border-[#FB923C]/35 bg-[#120C08] px-3 py-1.5 font-mono-num text-xs text-[#FDBA74]">
                      Chuỗi trượt: <strong>{stats.drySpinStreak}</strong>
                      {stats.ambushBurstPerDry > 0 && (
                        <>
                          {' '}
                          · Bùng nổ: <strong>+{stats.ambushBurstPerDry.toFixed(2)}×/trượt</strong>
                          {stats.drySpinStreak > 0 && (
                            <>
                              {' '}
                              (Chờ{' '}
                              <strong className="text-amber-300">
                                ×{(1 + stats.drySpinStreak * stats.ambushBurstPerDry).toFixed(2)}
                              </strong>
                              )
                            </>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#E2CFC2]">
                  Mỗi lượt quay không trúng bất kỳ Mẫu Hình nào sẽ cộng{' '}
                  <strong className="font-mono-num text-[#FDBA74]">+1</strong> vào{' '}
                  <strong>Chuỗi quay trượt</strong>. Khi sở hữu trang bị hoặc hiệu ứng có{' '}
                  <strong className="text-[#FB923C]">Chỉ Số Bùng Nổ</strong>, chuỗi trượt này tích
                  lũy thành hệ số nhân trực tiếp cho lần nổ thưởng tiếp theo:
                </p>

                <div className="mt-2.5 rounded-lg border border-[#FB923C]/25 bg-[#110B07] px-3.5 py-2 font-mono-num text-xs text-[#FDBA74]">
                  Hệ số Bùng Nổ = 1 + (Số lượt trượt tích lũy × Chỉ số Bùng Nổ mỗi trượt)
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#E2CFC2]">
                  <div className="rounded-lg border border-white/8 bg-[#120C08] p-3.5 space-y-1">
                    <div className="font-bold text-[#FDBA74]">1. Tích Lũy Khi Quay Trượt</div>
                    <p className="text-[11px] text-[#C7B3A5]">
                      Mỗi lượt trượt cộng dồn <strong>Chỉ số Bùng Nổ</strong> (và có thể cộng thêm{' '}
                      <strong>May Mắn tạm thời</strong> nếu có hiệu ứng cộng May Mắn theo lượt trượt),
                      tạo hệ số nhân chờ sẵn trên máy quay.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#120C08] p-3.5 space-y-1">
                    <div className="font-bold text-[#FDE68A]">2. Kích Nổ &amp; Hoàn Lượt</div>
                    <p className="text-[11px] text-[#C7B3A5]">
                      Ngay khi có lượt quay trúng Mẫu Hình, toàn bộ tiền thưởng lượt đó được nhân
                      với <strong>Hệ số Bùng Nổ</strong>. Một số hiệu ứng còn có tỉ lệ{' '}
                      <strong>hoàn +1 lượt quay</strong> mỗi khi trượt (tối đa{' '}
                      <strong className="font-mono-num">85%</strong>).
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/8 bg-[#120C08] p-3.5 space-y-1">
                    <div className="font-bold text-[#FCA5A5]">3. Giữ Chuỗi &amp; Né Mẫu Nhỏ</div>
                    <p className="text-[11px] text-[#C7B3A5]">
                      Sau khi nổ thưởng, chuỗi trượt mặc định trở về <strong className="font-mono-num">0</strong>.
                      Hiệu ứng <strong>giữ chuỗi</strong> giữ lại{' '}
                      <strong className="font-mono-num">⌊Chuỗi × % giữ⌋</strong> lượt để tiếp tục
                      nuôi chuỗi, còn hiệu ứng <strong>bỏ qua mẫu nhỏ</strong> (Ngang-3 / Dọc-3)
                      tránh làm đứt chuỗi sớm.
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
                    Hệ số Mẫu hình hiện tại: ×{stats.patternMult.toFixed(2)}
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
                    <CharmCard
                      key={c.id}
                      charm={c}
                      isOwned={ownedCharmSet.has(c.id)}
                      isDiscovered={discoveredCharmSet.has(c.id)}
                      discoveredBeastEvoSet={discoveredBeastEvoSet}
                      onInspectBeastEvo={setInspectedBeastEvoId}
                    />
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
                      discoveredCharmSet={discoveredCharmSet}
                      awakenedDeitySet={awakenedDeitySet}
                      onJump={jumpToTraitCharms}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-display text-base font-bold text-[#F5E7C6]">
                  {MULTI_TIER_TRAITS.length} Tộc / Hệ Tiêu Chuẩn &amp; Đa Mốc
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {MULTI_TIER_TRAITS.map((trait) => (
                    <TraitCard
                      key={trait.id}
                      trait={trait}
                      members={CHARMS_BY_TRAIT[trait.id]}
                      discoveredCharmSet={discoveredCharmSet}
                      awakenedDeitySet={awakenedDeitySet}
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
                      {TRIBUTE_TIERS.length} Mốc Hòm Phúc Lộc
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Điểm Phúc Lộc tăng thêm ở <strong>Hiệp 2 (+35%)</strong> và{' '}
                      <strong>Hiệp 3 (+80%)</strong>. Giữ điểm qua kỳ hạn tăng{' '}
                      <strong>Chuỗi (tối đa 5)</strong> và <strong>Hào Quang Tích Trữ</strong>; Đập
                      Hòm tiêu thụ toàn bộ điểm về 0 và nhận phần thưởng ở mốc cao nhất đã mở.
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
                      {BLACK_MARKET_ITEMS.length} Vật Phẩm Kho Ngoại Binh
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Nhận <strong>Huy Hiệu Đen</strong> khi trả nợ sớm hoặc hạ Boss. Dùng Huy Hiệu Đen
                      mua <strong>Vũ Khí Tác Chiến</strong> (hiệu lực tạm thời) hoặc{' '}
                      <strong>Hàng Lậu Vĩnh Viễn</strong> kèm tác dụng phụ.
                    </p>
                  </div>
                  <div className="space-y-2 text-xs">
                    {BLACK_MARKET_ITEMS.map((item) => {
                      const isHiddenCharm = Boolean(
                        item.charmGrantId && !discoveredCharmSet.has(item.charmGrantId),
                      );
                      return (
                        <div
                          key={item.id}
                          className="rounded-lg border border-white/8 bg-[#101014] px-3 py-2"
                        >
                          <div className="flex items-center justify-between gap-2 font-bold">
                            <span className="text-[#FFF2E2]">
                              {isHiddenCharm ? 'Hàng Lậu Cấm: ???' : item.name}{' '}
                              <span className="font-normal text-[10px] text-[#FB923C]">
                                ({item.category === 'tactical' ? 'Vũ Khí' : 'Hàng Lậu'} · Mốc{' '}
                                {item.requiredTier})
                              </span>
                            </span>
                            <span className="font-mono-num text-[#FB923C] shrink-0">
                              {item.cost} HHĐ
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-300">
                            {isHiddenCharm
                              ? '? — Chưa từng sở hữu; mua tại Chợ Đen để mở khóa thông tin.'
                              : item.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============== TAB 5: 22 DEITIES ============== */}
          {activeTab === 'deities' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-amber-400/35 bg-gradient-to-r from-[#1D160B] via-[#121622] to-[#0D1623] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <Crown className="h-4 w-4" />
                    <span>
                      Đền Thần · Tối Đa 1 Vị Thần / Ván ({DEITY_LIST.length} Vị Thần)
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Mỗi Tộc/Hệ có một <strong className="text-amber-200">Thần Đại Diện</strong>{' '}
                    giáng lâm khi hoàn thành nhiệm vụ. Mỗi ván chỉ triệu hồi tối đa{' '}
                    <strong className="text-cyan-300">1 Vị Thần</strong>, cộng{' '}
                    <strong className="text-emerald-300">+2 mốc Tộc</strong> (Thần Tứ Mã{' '}
                    <strong className="text-slate-100">
                      {maskDeityNamesInText('Thanatos-IV', awakenedDeitySet)}
                    </strong>{' '}
                    cộng <strong className="text-amber-300">+1 mốc</strong>; Thần Ngự Thú{' '}
                    <strong className="text-lime-200">
                      {maskDeityNamesInText('Feralis-Ω', awakenedDeitySet)}
                    </strong>{' '}
                    phá trần Thần Thú lên <strong className="text-lime-300">Lv.20</strong>) và kích
                    hoạt quyền năng riêng trên máy quay.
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
                      everSummoned={awakenedDeitySet.has(deity.traitId)}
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
                  Kỳ hạn 24 · 28 · 32 · 36 · 40 · 44 · 48 (Lõi Kim Cương)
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
                    <AugmentCard
                      key={aug.id}
                      aug={aug}
                      owned={ownedAugmentSet.has(aug.id)}
                      discovered={discoveredAugmentSet.has(aug.id)}
                    />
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
                  {BOSS_LIST.map((boss) => {
                    const defeated = currentDeadline > boss.deadline;
                    const isCurrent = currentDeadline === boss.deadline;
                    const encountered =
                      defeated || isCurrent || encounteredBossSet.has(boss.id);
                    return (
                      <BossCard
                        key={boss.id}
                        boss={boss}
                        defeated={defeated}
                        isCurrent={isCurrent}
                        encountered={encountered}
                      />
                    );
                  })}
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

        {/* Discovered Beast Evolutions Viewer Sub-Modal */}
        {inspectedBeastEvoId && (() => {
          const baseCharm = CHARMS.find((c) => c.id === inspectedBeastEvoId);
          const allForms = BEAST_EVOLUTION_CODEX[inspectedBeastEvoId];
          const discoveredForms = allForms.filter((f) => discoveredBeastEvoSet.has(f.formKey));
          const hiddenCount = allForms.length - discoveredForms.length;
          return (
            <div
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm"
              onClick={() => setInspectedBeastEvoId(null)}
            >
              <div
                className="relative flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border-2 border-lime-400/55 bg-[#09121B] shadow-[0_0_45px_rgba(0,0,0,0.9)]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#0F2014] via-[#0B1722] to-[#1A1308] px-5 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    {baseCharm && (
                      <CharmPixelAvatar
                        iconKey={baseCharm.iconKey}
                        rarity={baseCharm.rarity}
                        sizeClass="h-11 w-11"
                        label={baseCharm.name}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-widest text-lime-300">
                        Bách Khoa Tiến Hóa Thần Thú
                      </div>
                      <h3 className="font-display text-lg font-extrabold text-white truncate">
                        {baseCharm?.name ?? 'Thần Thú'} · Đã tìm thấy {discoveredForms.length}/
                        {allForms.length} dạng
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedBeastEvoId(null)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-slate-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                    aria-label="Đóng bảng tiến hóa"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="vault-scroll flex-1 overflow-y-auto p-5 space-y-4">
                  {discoveredForms.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/90 bg-[#070D14] px-6 py-10 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-700 bg-[#0B141F] font-mono-num text-2xl font-bold text-slate-500">
                        ?
                      </div>
                      <div className="mt-3 font-display text-base font-bold text-slate-200">
                        Chưa tìm thấy dạng tiến hóa nào
                      </div>
                      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                        Hãy sở hữu <strong className="text-lime-200">{baseCharm?.name}</strong> và
                        nuôi đạt <strong className="text-amber-300">Cấp 10</strong> trong trận để
                        tiến hóa và mở khóa hồ sơ dạng tiến hóa tại đây.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div
                        className={`grid grid-cols-1 gap-4 ${
                          discoveredForms.length >= 2 ? 'md:grid-cols-2' : ''
                        }`}
                      >
                        {discoveredForms.map((evo) => (
                          <div
                            key={evo.formKey}
                            className={`rounded-xl border-2 bg-gradient-to-b p-4 ${evo.borderClass} ${evo.bgClass}`}
                          >
                            <div className="flex items-center gap-3.5">
                              <CharmPixelAvatar
                                iconKey={evo.iconKey}
                                rarity="epic"
                                sizeClass="h-20 w-20"
                                label={evo.name}
                              />
                              <div className="min-w-0">
                                <div
                                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider"
                                  style={{
                                    backgroundColor: `${evo.accentHex}22`,
                                    color: evo.accentHex,
                                    border: `1px solid ${evo.accentHex}55`,
                                  }}
                                >
                                  <Sparkles className="h-3 w-3 shrink-0" />
                                  <span>{evo.badge}</span>
                                </div>
                                <div className="mt-1 font-display text-lg font-extrabold text-white">
                                  {evo.name}
                                </div>
                                <div className="text-[11px] text-slate-300">{evo.subtitle}</div>
                              </div>
                            </div>

                            <ul className="mt-3.5 space-y-2 border-t border-white/10 pt-3 text-xs leading-relaxed text-slate-200">
                              {evo.bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span
                                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: evo.accentHex }}
                                  />
                                  <span>{b}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {hiddenCount > 0 && (
                        <div className="rounded-lg border border-slate-700/80 bg-[#070D14] px-3.5 py-2.5 text-center text-xs text-slate-400">
                          Còn{' '}
                          <strong className="font-mono-num text-amber-300">
                            {hiddenCount} dạng tiến hóa bí ẩn
                          </strong>{' '}
                          chưa tìm thấy — hãy chọn nhánh tiến hóa khác khi đạt Cấp 10 trong trận để
                          mở khóa thêm.
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
