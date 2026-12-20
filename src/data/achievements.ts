import { AUGMENTS } from './augments';
import { CHARMS } from './charms';
import { TOTAL_BOSSES } from './deadlines';
import { DEITIES, DEITY_LIST } from './deities';
import { TRAITS, TRAIT_LIST } from './traits';
import type { TraitId } from '../types/game';

export type AchievementDifficulty =
  | 'easy'
  | 'medium'
  | 'hard'
  | 'very_hard'
  | 'nightmare';

export type AchievementCategory =
  | 'spins'
  | 'economy'
  | 'survival'
  | 'bosses'
  | 'traits'
  | 'deities'
  | 'pop_culture';

export interface AchievementCareerStats {
  // Cumulative lifetime counters
  totalRunsStarted: number;
  totalVictories: number;
  totalGameOvers: number;
  totalSpins: number;
  totalWinningSpins: number;
  totalDrySpins: number;
  totalPatternsHit: number;
  totalGrandPatternsHit: number;
  totalLPatternsHit: number;
  totalJackpotsHit: number;
  totalSevenJackpotsHit: number;
  totalChestPatternsHit: number;
  totalCoinsEarned: number;
  totalRerolls: number;
  totalCharmsBought: number;
  totalCharmsSold: number;
  totalHpCharmsBought: number;
  totalConsumablesBought: number;
  totalRedButtonPresses: number;
  totalEarlyPayoffs: number;
  totalRound1Payoffs: number;
  totalBossesDefeated: number;
  totalSixesSeen: number;
  totalSixesBlocked: number;
  total666Triggered: number;
  total666Reversed: number;
  totalHpLost: number;
  totalHpHealed: number;
  totalShieldBlockedFullHits: number;
  totalBlackCoinsSpent: number;
  totalContrabandWeaponsUsed: number;
  totalTributeCashouts: number;
  totalDeityTriggers: number;
  totalAugmentsPicked: number;
  totalXpBuys: number;

  // All-time single-event / peak records
  maxSingleSpinPayout: number;
  maxPatternsInOneSpin: number;
  maxLPatternsInOneSpin: number;
  maxDryStreak: number;
  maxDeadlineReached: number;
  maxLevelReached: number;
  maxTicketsHeld: number;
  maxShieldHeld: number;
  maxHpHeld: number;
  minMaxHpReached: number;
  maxActiveTraitsSimultaneous: number;
  maxCharmsOwnedSimultaneous: number;
  maxLuckReached: number;
  maxCombinedMultReached: number;
  maxTributeCashoutPoints: number;
  maxConsecutiveUnpaidPenalties: number;

  // Special feat flags
  survivedAtOneHp: boolean;
  survivedAtFiveHpOrLess: boolean;
  clearedDeadlineAtOneHp: boolean;
  exactZeroLeftoverPayoff: boolean;
  oneSpinBossKill: boolean;
  diedTo666: boolean;
  diedToUnpaidDebt: boolean;
  diedAtDeadline52: boolean;
  wonRunNoDamage: boolean;
  wonRunNoUnpaidDebt: boolean;
  wonRunWithFourHorsemen: boolean;
  wonRunAtOneHp: boolean;
  wonRunAtExact50Hp: boolean;
  hitJackpotAfterDryStreak4: boolean;
  ambushBurstAfterDry10: boolean;
  doomsdayTripleSixRoll: boolean;
  ownedAllThreeHorsemen: boolean;
  ownedUniqueCharm: boolean;
  reachedFourHorsemenCapstone: boolean;
  awakenedThanatos: boolean;

  // Unique collection sets (stored as deduplicated string arrays)
  discoveredCharmIds: string[];
  discoveredAugmentIds: string[];
  encounteredAugmentIds: string[];
  defeatedBossIds: string[];
  encounteredBossIds: string[];
  awakenedDeityIds: string[];
  capstoneTraitIds: string[];
  wonRunCapstoneTraitIds: string[];

  // Beast Tamer (Luyện Thú) career stats
  totalBeastSymbolsEaten: number;
  totalBeastEvolutions: number;
  maxBeastLevelReached: number;
  maxBeastTidalPoolReleased: number;
  totalBeastBlazingSevensCreated: number;
  beastFormsEvolved: string[];
}

export interface AchievementProgressInfo {
  current: number;
  target: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  quote: string;
  referenceTag?: string;
  spoilerDeityId?: TraitId;
  category: AchievementCategory;
  difficulty: AchievementDifficulty;
  isTrueVictory?: boolean;
  check: (s: AchievementCareerStats, unlockedNonMetaCount: number) => boolean;
  progress?: (
    s: AchievementCareerStats,
    unlockedNonMetaCount: number
  ) => AchievementProgressInfo;
}

export interface AchievementSaveState {
  version: number;
  stats: AchievementCareerStats;
  /** Map of achievementId -> Unix timestamp (ms) when unlocked */
  unlocked: Record<string, number>;
  trueVictoryCelebrated: boolean;
}

export const DIFFICULTY_META: Record<
  AchievementDifficulty,
  {
    label: string;
    accentHex: string;
    textClass: string;
    borderClass: string;
    squareBgClass: string;
    barClass: string;
  }
> = {
  easy: {
    label: 'Dễ',
    accentHex: '#34D399',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-400/35',
    squareBgClass: 'bg-emerald-950/55 border-emerald-400/55',
    barClass: 'bg-emerald-400',
  },
  medium: {
    label: 'Trung Bình',
    accentHex: '#38BDF8',
    textClass: 'text-sky-300',
    borderClass: 'border-sky-400/35',
    squareBgClass: 'bg-sky-950/55 border-sky-400/55',
    barClass: 'bg-sky-400',
  },
  hard: {
    label: 'Khó',
    accentHex: '#FBBF24',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-400/40',
    squareBgClass: 'bg-amber-950/55 border-amber-400/60',
    barClass: 'bg-amber-400',
  },
  very_hard: {
    label: 'Rất Khó',
    accentHex: '#FB7185',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-400/45',
    squareBgClass: 'bg-rose-950/55 border-rose-400/65',
    barClass: 'bg-rose-400',
  },
  nightmare: {
    label: 'Ác Mộng',
    accentHex: '#E879F9',
    textClass: 'text-fuchsia-300',
    borderClass: 'border-fuchsia-400/55',
    squareBgClass: 'bg-fuchsia-950/60 border-fuchsia-300/75',
    barClass: 'bg-gradient-to-r from-fuchsia-400 via-amber-300 to-cyan-300',
  },
};

export const ACHIEVEMENT_CATEGORY_META: Record<
  AchievementCategory,
  { label: string; shortLabel: string }
> = {
  spins: { label: 'Quay & Mẫu Hình', shortLabel: 'Quay & Mẫu' },
  economy: { label: 'Tài Phú & Shop', shortLabel: 'Tài Phú' },
  survival: { label: 'Máu, Khiên & 666', shortLabel: 'Máu & 666' },
  bosses: { label: 'Kỳ Hạn & Boss', shortLabel: 'Kỳ Hạn & Boss' },
  traits: { label: 'Tộc Hệ & Bùa', shortLabel: 'Tộc & Bùa' },
  deities: { label: 'Thần Linh & Lõi', shortLabel: 'Thần & Lõi' },
  pop_culture: { label: 'Phim Ảnh & Pop Culture', shortLabel: 'Phim & Meme' },
};

export function createEmptyCareerStats(): AchievementCareerStats {
  return {
    totalRunsStarted: 0,
    totalVictories: 0,
    totalGameOvers: 0,
    totalSpins: 0,
    totalWinningSpins: 0,
    totalDrySpins: 0,
    totalPatternsHit: 0,
    totalGrandPatternsHit: 0,
    totalLPatternsHit: 0,
    totalJackpotsHit: 0,
    totalSevenJackpotsHit: 0,
    totalChestPatternsHit: 0,
    totalCoinsEarned: 0,
    totalRerolls: 0,
    totalCharmsBought: 0,
    totalCharmsSold: 0,
    totalHpCharmsBought: 0,
    totalConsumablesBought: 0,
    totalRedButtonPresses: 0,
    totalEarlyPayoffs: 0,
    totalRound1Payoffs: 0,
    totalBossesDefeated: 0,
    totalSixesSeen: 0,
    totalSixesBlocked: 0,
    total666Triggered: 0,
    total666Reversed: 0,
    totalHpLost: 0,
    totalHpHealed: 0,
    totalShieldBlockedFullHits: 0,
    totalBlackCoinsSpent: 0,
    totalContrabandWeaponsUsed: 0,
    totalTributeCashouts: 0,
    totalDeityTriggers: 0,
    totalAugmentsPicked: 0,
    totalXpBuys: 0,

    maxSingleSpinPayout: 0,
    maxPatternsInOneSpin: 0,
    maxLPatternsInOneSpin: 0,
    maxDryStreak: 0,
    maxDeadlineReached: 0,
    maxLevelReached: 1,
    maxTicketsHeld: 0,
    maxShieldHeld: 0,
    maxHpHeld: 100,
    minMaxHpReached: 100,
    maxActiveTraitsSimultaneous: 0,
    maxCharmsOwnedSimultaneous: 0,
    maxLuckReached: 0,
    maxCombinedMultReached: 0,
    maxTributeCashoutPoints: 0,
    maxConsecutiveUnpaidPenalties: 0,

    survivedAtOneHp: false,
    survivedAtFiveHpOrLess: false,
    clearedDeadlineAtOneHp: false,
    exactZeroLeftoverPayoff: false,
    oneSpinBossKill: false,
    diedTo666: false,
    diedToUnpaidDebt: false,
    diedAtDeadline52: false,
    wonRunNoDamage: false,
    wonRunNoUnpaidDebt: false,
    wonRunWithFourHorsemen: false,
    wonRunAtOneHp: false,
    wonRunAtExact50Hp: false,
    hitJackpotAfterDryStreak4: false,
    ambushBurstAfterDry10: false,
    doomsdayTripleSixRoll: false,
    ownedAllThreeHorsemen: false,
    ownedUniqueCharm: false,
    reachedFourHorsemenCapstone: false,
    awakenedThanatos: false,

    discoveredCharmIds: [],
    discoveredAugmentIds: [],
    encounteredAugmentIds: [],
    defeatedBossIds: [],
    encounteredBossIds: [],
    awakenedDeityIds: [],
    capstoneTraitIds: [],
    wonRunCapstoneTraitIds: [],

    totalBeastSymbolsEaten: 0,
    totalBeastEvolutions: 0,
    maxBeastLevelReached: 0,
    maxBeastTidalPoolReleased: 0,
    totalBeastBlazingSevensCreated: 0,
    beastFormsEvolved: [],
  };
}

const TOTAL_CHARMS_TARGET = CHARMS.length;
const TOTAL_AUGMENTS_TARGET = AUGMENTS.length;
const TOTAL_DEITIES_TARGET = DEITY_LIST.length;
const TOTAL_TRAITS_TARGET = TRAIT_LIST.length;

const CHARM_IDS_BY_TRAIT: Record<TraitId, string[]> = (() => {
  const map = {} as Record<TraitId, string[]>;
  for (const t of TRAIT_LIST) {
    map[t.id] = [];
  }
  for (const c of CHARMS) {
    for (const tId of c.traits) {
      map[tId].push(c.id);
    }
  }
  return map;
})();

const NON_META_ACHIEVEMENTS: AchievementDef[] = [
  // =========================================================================
  // 1. QUAY & MẪU HÌNH (SPINS & PATTERNS — 15)
  // =========================================================================
  {
    id: 'first_spin',
    title: 'Cú Gạt Định Mệnh',
    description: 'Thực hiện lượt quay đầu tiên trong Hầm Cỏ Bốn Lá.',
    quote: '“Chỉ quay thử một phát thôi mà...” — câu nói dối kinh điển nhất lịch sử.',
    category: 'spins',
    difficulty: 'easy',
    check: (s) => s.totalSpins >= 1,
    progress: (s) => ({ current: s.totalSpins, target: 1 }),
  },
  {
    id: 'first_win_spin',
    title: 'Tiếng Xu Đầu Đời',
    description: 'Trúng Mẫu Hình đầu tiên trên bảng 3×5.',
    quote: 'Nghe leng keng là thấy dopamin chảy rần rần rồi đó.',
    category: 'spins',
    difficulty: 'easy',
    check: (s) => s.totalWinningSpins >= 1,
    progress: (s) => ({ current: s.totalWinningSpins, target: 1 }),
  },
  {
    id: 'spins_100',
    title: 'Khởi Động Cổ Tay',
    description: 'Thực hiện tổng cộng 250 lượt quay.',
    quote: 'Cần gạt bắt đầu nóng máy, còn ví tiền thì vẫn lạnh toát.',
    category: 'spins',
    difficulty: 'easy',
    check: (s) => s.totalSpins >= 250,
    progress: (s) => ({ current: s.totalSpins, target: 250 }),
  },
  {
    id: 'spins_1000',
    title: 'Cư Dân Chính Thức Hầm Sâu',
    description: 'Thực hiện tổng cộng 2.500 lượt quay.',
    quote: 'Chủ hầm ngầm bảo bạn nên đăng ký tạm trú luôn đi cho tiện.',
    category: 'spins',
    difficulty: 'medium',
    check: (s) => s.totalSpins >= 2500,
    progress: (s) => ({ current: s.totalSpins, target: 2500 }),
  },
  {
    id: 'spins_10000',
    title: 'Cỗ Máy Vĩnh Cửu',
    description: 'Thực hiện tổng cộng 25.000 lượt quay.',
    quote: 'Phím Space của bạn vừa nộp đơn xin nghỉ phép có lương.',
    category: 'spins',
    difficulty: 'very_hard',
    check: (s) => s.totalSpins >= 25000,
    progress: (s) => ({ current: s.totalSpins, target: 25000 }),
  },
  {
    id: 'patterns_500',
    title: 'Mắt Nhìn Hình Học',
    description: 'Trúng tổng cộng 1.000 Mẫu Hình các loại.',
    quote: 'Nhắm mắt lại vẫn thấy hàng ngang 3 quả chanh bay qua đầu.',
    category: 'spins',
    difficulty: 'medium',
    check: (s) => s.totalPatternsHit >= 1000,
    progress: (s) => ({ current: s.totalPatternsHit, target: 1000 }),
  },
  {
    id: 'patterns_10000',
    title: 'Kiến Trúc Sư Ma Trận',
    description: 'Trúng tổng cộng 35.000 Mẫu Hình các loại.',
    quote: 'Euclid mà sống dậy cũng phải cúi đầu xin bạn chỉ bài.',
    category: 'spins',
    difficulty: 'very_hard',
    check: (s) => s.totalPatternsHit >= 35000,
    progress: (s) => ({ current: s.totalPatternsHit, target: 35000 }),
  },
  {
    id: 'combo_4_patterns',
    title: 'Tứ Trụ Khai Hoa',
    description: 'Trúng đồng thời ít nhất 4 Mẫu Hình trong cùng 1 lượt quay.',
    quote: 'Bảng 3×5 tự dưng trông sáng như cây thông Noel.',
    category: 'spins',
    difficulty: 'medium',
    check: (s) => s.maxPatternsInOneSpin >= 4,
    progress: (s) => ({ current: s.maxPatternsInOneSpin, target: 4 }),
  },
  {
    id: 'combo_8_patterns',
    title: 'Cơn Địa Chấn 15 Ô',
    description: 'Trúng đồng thời ít nhất 8 Mẫu Hình trong cùng 1 lượt quay.',
    quote: 'Màn hình tính tiền chạy lâu đến mức pha xong ly mì vẫn chưa dừng.',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => s.maxPatternsInOneSpin >= 8,
    progress: (s) => ({ current: s.maxPatternsInOneSpin, target: 8 }),
  },
  {
    id: 'grand_patterns_50',
    title: 'Thợ Săn Đại Hình',
    description: 'Trúng tổng cộng 250 Mẫu Hình Đại Hình (Chữ Thập, Đôi Cánh, Con Mắt, Khung Viền, Đại Chữ L).',
    quote: 'Mấy cái Ngang-3 vặt vãnh giờ không lọt nổi vào mắt xanh nữa rồi.',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => s.totalGrandPatternsHit >= 250,
    progress: (s) => ({ current: s.totalGrandPatternsHit, target: 250 }),
  },
  {
    id: 'first_jackpot',
    title: '15 Ô Một Tình Yêu',
    description: 'Trúng JACKPOT toàn bảng 15 ô lần đầu tiên.',
    quote: 'Loa máy tính rung lên, tim đập thình thịch, nhân phẩm chính thức bốc hơi cho 3 tháng tới.',
    category: 'spins',
    difficulty: 'medium',
    check: (s) => s.totalJackpotsHit >= 1,
    progress: (s) => ({ current: s.totalJackpotsHit, target: 1 }),
  },
  {
    id: 'jackpots_25',
    title: 'Khách VIP Phòng Jackpot',
    description: 'Trúng tổng cộng 50 lần JACKPOT.',
    quote: 'Máy quay nghi ngờ bạn có gắn nam châm dưới bàn phím.',
    category: 'spins',
    difficulty: 'hard',
    check: (s) => s.totalJackpotsHit >= 50,
    progress: (s) => ({ current: s.totalJackpotsHit, target: 50 }),
  },
  {
    id: 'jackpots_150',
    title: 'Kẻ Hủy Diệt Nhà Cái',
    description: 'Trúng tổng cộng 400 lần JACKPOT trong sự nghiệp.',
    quote: 'Nhà cái vừa gửi thư cầu xin bạn qua game khác chơi hộ cái.',
    category: 'spins',
    difficulty: 'nightmare',
    check: (s) => s.totalJackpotsHit >= 400,
    progress: (s) => ({ current: s.totalJackpotsHit, target: 400 }),
  },
  {
    id: 'l_combo_10',
    title: 'Đội Hình Kỵ Sĩ Chữ L',
    description: 'Trúng ít nhất 10 Mẫu Hình Chữ L trong đúng 1 lượt quay bằng Tộc Tứ Mã.',
    quote: 'Ai bảo đi nước chữ L là khó ăn? Bàn cờ này giờ là sân nhà của Quân Mã.',
    category: 'spins',
    difficulty: 'very_hard',
    check: (s) => s.maxLPatternsInOneSpin >= 10,
    progress: (s) => ({ current: s.maxLPatternsInOneSpin, target: 10 }),
  },
  {
    id: 'dry_streak_8',
    title: 'Bàn Tay Vàng Trong Làng Xịt',
    description: 'Quay trượt 8 lượt liên tiếp mà không trúng mẫu nào.',
    quote: 'Xác suất để xui cỡ này còn hiếm hơn cả trúng Jackpot. Chúc mừng... chắc vậy?',
    category: 'spins',
    difficulty: 'medium',
    check: (s) => s.maxDryStreak >= 8,
    progress: (s) => ({ current: s.maxDryStreak, target: 8 }),
  },

  // =========================================================================
  // 2. TÀI PHÚ & SHOP (ECONOMY — 15)
  // =========================================================================
  {
    id: 'first_charm_buy',
    title: 'Nghiện Mua Sắm Giai Đoạn 1',
    description: 'Mua Bùa đầu tiên trong Cửa Hàng.',
    quote: '“Mua đúng một cái cho có tụ” — 5 phút sau hết sạch Ticket.',
    category: 'economy',
    difficulty: 'easy',
    check: (s) => s.totalCharmsBought >= 1,
    progress: (s) => ({ current: s.totalCharmsBought, target: 1 }),
  },
  {
    id: 'first_sell_charm',
    title: 'Cầm Đồ Tạm Thời',
    description: 'Bán một Bùa bất kỳ để xoay vòng vốn.',
    quote: 'Đừng buồn, chia tay là để đón Bùa Huyền Thoại về nhà.',
    category: 'economy',
    difficulty: 'easy',
    check: (s) => s.totalCharmsSold >= 1,
    progress: (s) => ({ current: s.totalCharmsSold, target: 1 }),
  },
  {
    id: 'rerolls_50',
    title: 'Lướt Shop Không Mỏi Tay',
    description: 'Đổi Cửa Hàng (Reroll) tổng cộng 100 lần.',
    quote: 'Đổi thêm một phát nữa thôi, chắc chắn ra Bùa mình cần mà!',
    category: 'economy',
    difficulty: 'easy',
    check: (s) => s.totalRerolls >= 100,
    progress: (s) => ({ current: s.totalRerolls, target: 100 }),
  },
  {
    id: 'single_spin_10k',
    title: 'Cú Chốt Bốn Chữ Số',
    description: 'Kiếm ít nhất 10.000 Φ trong một lượt quay duy nhất.',
    quote: 'Bắt đầu thấy mùi tiền thơm hơn mùi mồ hôi rồi đó.',
    category: 'economy',
    difficulty: 'easy',
    check: (s) => s.maxSingleSpinPayout >= 10_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 10_000 }),
  },
  {
    id: 'single_spin_100m',
    title: 'Triệu Phú Hầm Ngầm',
    description: 'Kiếm ít nhất 100.000.000 Φ (100 Triệu) trong một lượt quay.',
    quote: 'Máy đếm tiền vừa bốc khói ở góc bên trái màn hình.',
    category: 'economy',
    difficulty: 'hard',
    check: (s) => s.maxSingleSpinPayout >= 100_000_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 100_000_000 }),
  },
  {
    id: 'single_spin_1t',
    title: 'Sáu Trăm Triệu Một Cú Gạt',
    description: 'Kiếm ít nhất 600.000.000 Φ (600 Triệu) trong một lượt quay duy nhất.',
    quote: 'Kinh tế toàn hầm ngầm vừa chao đảo chỉ vì bạn bấm Space một nhịp.',
    category: 'economy',
    difficulty: 'very_hard',
    check: (s) => s.maxSingleSpinPayout >= 600_000_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 600_000_000 }),
  },
  {
    id: 'single_spin_1qa',
    title: 'Vượt Ngưỡng Khoa Học Máy Tính',
    description: 'Kiếm ít nhất 2.500.000.000 Φ (2,5 Tỷ) trong một lượt quay duy nhất.',
    quote: 'Một cú nổ gần xóa sổ luôn cả món nợ Boss Chung Kết trong nháy mắt.',
    category: 'economy',
    difficulty: 'nightmare',
    check: (s) => s.maxSingleSpinPayout >= 2_500_000_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 2_500_000_000 }),
  },
  {
    id: 'tickets_60',
    title: 'Đại Gia Vé Ticket',
    description: 'Sở hữu đồng thời ít nhất 60 Ticket trong một ván.',
    quote: 'Cầm cả xấp vé dày cộp mà shop vẫn toàn bán đồ không cần.',
    category: 'economy',
    difficulty: 'medium',
    check: (s) => s.maxTicketsHeld >= 60,
    progress: (s) => ({ current: s.maxTicketsHeld, target: 60 }),
  },
  {
    id: 'tickets_250',
    title: 'Kho Bạc Hoàng Gia',
    description: 'Sở hữu đồng thời ít nhất 200 Ticket trong một ván.',
    quote: 'Bạn tính mua đứt luôn cái Cửa Hàng lẫn ông chủ shop à?',
    category: 'economy',
    difficulty: 'very_hard',
    check: (s) => s.maxTicketsHeld >= 200,
    progress: (s) => ({ current: s.maxTicketsHeld, target: 200 }),
  },
  {
    id: 'exact_zero_payoff',
    title: 'Vừa Khít Không Thừa Một Xu',
    description: 'Trả nợ thành công với số Xu dư đúng bằng 0 Φ (vừa khít mục tiêu nợ).',
    quote: 'Kế toán trưởng nhìn bảng cân đối thu chi mà rơi nước mắt cảm động.',
    category: 'economy',
    difficulty: 'hard',
    check: (s) => s.exactZeroLeftoverPayoff,
  },
  {
    id: 'early_payoffs_30',
    title: 'Con Nợ Gương Mẫu',
    description: 'Trả nợ sớm (trước khi hết 3 hiệp) tổng cộng 100 lần.',
    quote: 'Ngân hàng thích bạn lắm, vừa vay xong đã trả sớm lấy lãi Ticket.',
    category: 'economy',
    difficulty: 'medium',
    check: (s) => s.totalEarlyPayoffs >= 100,
    progress: (s) => ({ current: s.totalEarlyPayoffs, target: 100 }),
  },
  {
    id: 'round1_payoffs_100',
    title: 'Tốc Chiến Không Cần Hiệp 2',
    description: 'Trả xong nợ ngay sau Hiệp 1 tổng cộng 300 lần.',
    quote: 'Hiệp 2 và Hiệp 3 tồn tại chỉ để làm nền cho sự vội vàng của bạn.',
    category: 'economy',
    difficulty: 'very_hard',
    check: (s) => s.totalRound1Payoffs >= 300,
    progress: (s) => ({ current: s.totalRound1Payoffs, target: 300 }),
  },
  {
    id: 'charms_bought_500',
    title: 'Tín Đồ Sưu Tầm',
    description: 'Mua tổng cộng 1.500 Bùa trong lịch sử chơi.',
    quote: 'Shop mở cửa sáng sớm chỉ để đợi mỗi một mình bạn ghé.',
    category: 'economy',
    difficulty: 'hard',
    check: (s) => s.totalCharmsBought >= 1500,
    progress: (s) => ({ current: s.totalCharmsBought, target: 1500 }),
  },
  {
    id: 'xp_buys_250',
    title: 'Học Mãi Không Chán',
    description: 'Bấm Mua XP tổng cộng 1.200 lần trong lịch sử.',
    quote: 'Tiền không mua được hạnh phúc, nhưng mua được ô Bùa thì quá hạnh phúc.',
    category: 'economy',
    difficulty: 'hard',
    check: (s) => s.totalXpBuys >= 1200,
    progress: (s) => ({ current: s.totalXpBuys, target: 1200 }),
  },
  {
    id: 'consumables_30',
    title: 'Bình Thuốc Di Động',
    description: 'Mua và sử dụng tổng cộng 120 Bùa Tiêu Hao.',
    quote: 'Uống thuốc hồi máu nhiều hơn cả uống nước lọc mỗi ngày.',
    category: 'economy',
    difficulty: 'medium',
    check: (s) => s.totalConsumablesBought >= 120,
    progress: (s) => ({ current: s.totalConsumablesBought, target: 120 }),
  },

  // =========================================================================
  // 3. MÁU, KHIÊN & 666 (SURVIVAL — 14)
  // =========================================================================
  {
    id: 'first_666',
    title: 'Chào Mừng Đến Địa Ngục',
    description: 'Trúng chuỗi lời nguyền 6-6-6 lần đầu tiên.',
    quote: '3 con số 6 thẳng hàng: bay sạch tiền hiệp, rút thẳng 18–39 Máu. Đẹp đôi ghê.',
    category: 'survival',
    difficulty: 'easy',
    check: (s) => s.total666Triggered >= 1,
    progress: (s) => ({ current: s.total666Triggered, target: 1 }),
  },
  {
    id: 'died_to_666',
    title: 'Chết Dưới Ánh Đỏ 666',
    description: 'Thua cuộc vì trúng cú kết liễu từ lời nguyền 6-6-6.',
    quote: 'Quỷ dữ không cần đánh bạn nhiều, chỉ cần một nhát 6-6-6 gặt nốt giọt máu cuối cùng.',
    category: 'survival',
    difficulty: 'easy',
    check: (s) => s.diedTo666,
  },
  {
    id: 'died_to_debt',
    title: 'Xiết Nợ Tận Cửa',
    description: 'Thua cuộc vì thiếu nợ cuối kỳ hạn dẫn đến cạn Máu.',
    quote: 'Đừng lo, kỳ sau ta làm lại... với khoản nợ mới tươi sáng hơn.',
    category: 'survival',
    difficulty: 'easy',
    check: (s) => s.diedToUnpaidDebt,
  },
  {
    id: 'survive_1_hp',
    title: 'Sợi Chỉ Mành Treo Chuông',
    description: 'Sống sót sau khi nhận sát thương hoặc trả máu với đúng 1 HP còn lại.',
    quote: 'Bác sĩ bảo nhịp tim còn đúng 1 nhịp, nhưng vẫn đủ sức gạt cần quay tiếp!',
    category: 'survival',
    difficulty: 'medium',
    check: (s) => s.survivedAtOneHp,
  },
  {
    id: 'clear_deadline_1_hp',
    title: 'Thở Oxy Qua Kỳ Hạn',
    description: 'Trả xong nợ và vượt qua một Kỳ hạn khi chỉ còn đúng 1 HP.',
    quote: 'Máu thì 1 giọt nhưng khí thế thì 100%.',
    category: 'survival',
    difficulty: 'hard',
    check: (s) => s.clearedDeadlineAtOneHp,
  },
  {
    id: 'shield_120',
    title: 'Lô Cốt Bất Khả Xâm Phạm',
    description: 'Tích lũy đồng thời ít nhất 50 Khiên trong một ván.',
    quote: '6-6-6 đấm vào lớp giáp này xong quay ra đau tay ngược lại.',
    category: 'survival',
    difficulty: 'medium',
    check: (s) => s.maxShieldHeld >= 50,
    progress: (s) => ({ current: s.maxShieldHeld, target: 50 }),
  },
  {
    id: 'max_hp_180',
    title: 'Trâu Bò Hầm Ngầm',
    description: 'Nâng Máu Tối Đa lên ít nhất 180 HP trong một ván.',
    quote: 'Người ta có 100 Máu, bạn mang hẳn thanh máu Boss vào chơi.',
    category: 'survival',
    difficulty: 'hard',
    check: (s) => s.maxHpHeld >= 180,
    progress: (s) => ({ current: s.maxHpHeld, target: 180 }),
  },
  {
    id: 'low_max_hp_50',
    title: 'Bán Thân Nuôi Ô Bùa',
    description: 'Giảm Máu Tối Đa xuống từ 50 HP trở xuống (nhờ Khế Ước Khoét Hồn).',
    quote: 'Sống lâu làm gì khi bạn có thêm ô đeo Bùa Huyền Thoại?',
    category: 'survival',
    difficulty: 'hard',
    check: (s) => s.minMaxHpReached <= 50,
  },
  {
    id: 'block_sixes_150',
    title: 'Thầy Cúng Chuyên Nghiệp',
    description: 'Chặn hoặc thanh tẩy tổng cộng 500 ô Số 6.',
    quote: 'Số 6 vừa thò đầu ra đã bị đuổi thẳng cổ không kịp trăn trối.',
    category: 'survival',
    difficulty: 'hard',
    check: (s) => s.totalSixesBlocked >= 500,
    progress: (s) => ({ current: s.totalSixesBlocked, target: 500 }),
  },
  {
    id: 'reverse_666_25',
    title: 'Chủ Tịch Hội Quỷ Vương',
    description: 'Đảo ngược lời nguyền 6-6-6 thành công tổng cộng 60 lần.',
    quote: 'Mỗi lần thấy 6-6-6 bạn không sợ nữa mà cười khoái chí.',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.total666Reversed >= 60,
    progress: (s) => ({ current: s.total666Reversed, target: 60 }),
  },
  {
    id: 'hp_lost_5000',
    title: 'Hiến Máu Nhân Đạo Cấp Quốc Gia',
    description: 'Mất tổng cộng 12.000 Máu trong toàn bộ lịch sử chơi.',
    quote: 'Hội Chữ Thập Đỏ vừa gọi hỏi bạn còn giọt máu nào trong người không.',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.totalHpLost >= 12000,
    progress: (s) => ({ current: s.totalHpLost, target: 12000 }),
  },
  {
    id: 'hp_lost_25000',
    title: 'Biển Máu Vô Tận',
    description: 'Mất tổng cộng 60.000 Máu trong toàn bộ lịch sử chơi.',
    quote: 'Bạn đã hiến đủ máu để hồi sinh 600 người chơi mới.',
    category: 'survival',
    difficulty: 'nightmare',
    check: (s) => s.totalHpLost >= 60000,
    progress: (s) => ({ current: s.totalHpLost, target: 60000 }),
  },
  {
    id: 'shield_full_blocks_25',
    title: 'Tấm Khiên Không Vết Xước',
    description: 'Dùng Khiên chặn sạch 100% sát thương 6-6-6 hoặc Phạt Nợ (mất 0 HP) tổng cộng 80 lần.',
    quote: 'Gãi ngứa hơi nhẹ tay đấy, lần sau đánh mạnh hơn đi!',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.totalShieldBlockedFullHits >= 80,
    progress: (s) => ({ current: s.totalShieldBlockedFullHits, target: 80 }),
  },
  {
    id: 'survive_5_unpaid_streak',
    title: 'Chây Ì Có Tổ Chức',
    description: 'Sống sót qua 5 Kỳ hạn thiếu nợ liên tiếp trong cùng một ván.',
    quote: 'Không trả đồng nào suốt 5 kỳ mà vẫn ngồi gạt cần tỉnh bơ. Nể thật sự.',
    category: 'survival',
    difficulty: 'very_hard',
    check: (s) => s.maxConsecutiveUnpaidPenalties >= 5,
    progress: (s) => ({ current: s.maxConsecutiveUnpaidPenalties, target: 5 }),
  },

  // =========================================================================
  // 4. KỲ HẠN & BOSS (DEADLINES & BOSSES — 14)
  // =========================================================================
  {
    id: 'first_boss',
    title: 'Hạ Bệ Kẻ Gác Ngục',
    description: 'Đánh bại Boss đầu tiên của bạn.',
    quote: 'Tưởng Boss hầm ngầm ghê gớm thế nào, hóa ra cũng sợ máy quay nổ tiền.',
    category: 'bosses',
    difficulty: 'easy',
    check: (s) => s.totalBossesDefeated >= 1,
    progress: (s) => ({ current: s.totalBossesDefeated, target: 1 }),
  },
  {
    id: 'deadline_10',
    title: 'Ngưỡng Cửa Lục Ấn',
    description: 'Đặt chân tới Kỳ hạn 10 (nơi Số 6 bắt đầu thức tỉnh).',
    quote: 'Từ đây trở đi, cỗ máy không còn hiền lành nữa đâu.',
    category: 'bosses',
    difficulty: 'easy',
    check: (s) => s.maxDeadlineReached >= 10,
    progress: (s) => ({ current: s.maxDeadlineReached, target: 10 }),
  },
  {
    id: 'deadline_30',
    title: 'Chinh Phục Tầng Sâu',
    description: 'Đặt chân tới Kỳ hạn 30.',
    quote: 'Không khí dưới này loãng lắm, chỉ có mùi tiền mới giúp bạn thở tiếp.',
    category: 'bosses',
    difficulty: 'medium',
    check: (s) => s.maxDeadlineReached >= 30,
    progress: (s) => ({ current: s.maxDeadlineReached, target: 30 }),
  },
  {
    id: 'first_victory',
    title: 'Vượt Ngục Thành Công',
    description: 'Đánh bại Boss Chung Kết Kỳ hạn 52 và chiến thắng chiến dịch lần đầu tiên.',
    quote: 'Chúc mừng bạn đã trả sạch nợ! Nhưng bạn biết thừa là mình sẽ lại chui xuống hầm chơi tiếp mà.',
    category: 'bosses',
    difficulty: 'hard',
    check: (s) => s.totalVictories >= 1,
    progress: (s) => ({ current: s.totalVictories, target: 1 }),
  },
  {
    id: 'victories_10',
    title: 'Khách Quen Ghế Vô Địch',
    description: 'Chiến thắng chiến dịch Kỳ hạn 52 tổng cộng 15 lần.',
    quote: 'Boss Kỳ hạn 52 thấy bạn bước vào liền tự động ký giấy nhận thua.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.totalVictories >= 15,
    progress: (s) => ({ current: s.totalVictories, target: 15 }),
  },
  {
    id: 'victories_30',
    title: 'Huyền Thoại Sống Của Hầm Sâu',
    description: 'Chiến thắng chiến dịch Kỳ hạn 52 tổng cộng 75 lần.',
    quote: 'Tới nước này thì bạn không phải tù nhân nữa, bạn là cổ đông lớn nhất hầm ngầm.',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => s.totalVictories >= 75,
    progress: (s) => ({ current: s.totalVictories, target: 75 }),
  },
  {
    id: 'unique_bosses_25',
    title: 'Sổ Tay Săn Boss',
    description: 'Đánh bại 25 Boss khác nhau trong danh sách 50 Boss hầm ngầm.',
    quote: 'Một nửa dàn quản ngục đã xin chuyển công tác vì sợ gặp bạn.',
    category: 'bosses',
    difficulty: 'medium',
    check: (s) => s.defeatedBossIds.length >= 25,
    progress: (s) => ({ current: s.defeatedBossIds.length, target: 25 }),
  },
  {
    id: 'unique_bosses_all',
    title: 'Quét Sạch 50 Quản Ngục',
    description: `Đánh bại đủ toàn bộ ${TOTAL_BOSSES} Boss khác nhau trong chiến dịch.`,
    quote: '50 cái tên trong sổ tử thần, không sót một ai.',
    category: 'bosses',
    difficulty: 'hard',
    check: (s) => s.defeatedBossIds.length >= TOTAL_BOSSES,
    progress: (s) => ({ current: s.defeatedBossIds.length, target: TOTAL_BOSSES }),
  },
  {
    id: 'total_bosses_250',
    title: 'Thợ Săn Quản Ngục Chuyên Nghiệp',
    description: 'Đánh bại tổng cộng 500 Boss trong lịch sử chơi.',
    quote: 'Mỗi sáng thức dậy, làm tách cà phê, hạ vài con Boss cho khỏe người.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.totalBossesDefeated >= 500,
    progress: (s) => ({ current: s.totalBossesDefeated, target: 500 }),
  },
  {
    id: 'deadline_20',
    title: 'Xuyên Thủng Ngục Trung Tầng',
    description: 'Đạt tới Kỳ hạn 20 trong hành trình chinh phục 52 kỳ hạn.',
    quote: 'Nợ bắt đầu nhảy lên hàng chục triệu, nhưng tay bạn vẫn chưa run.',
    category: 'bosses',
    difficulty: 'medium',
    check: (s) => s.maxDeadlineReached >= 20,
    progress: (s) => ({ current: s.maxDeadlineReached, target: 20 }),
  },
  {
    id: 'total_bosses_500',
    title: 'Nỗi Ám Ảnh Của Mọi Quản Ngục',
    description: 'Đánh bại tổng cộng 2.500 Boss tích lũy qua mọi ván chơi.',
    quote: 'Cứ nghe tiếng bước chân bạn xuống hầm là 50 ông Boss tự giác xin nghỉ phép.',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => s.totalBossesDefeated >= 2500,
    progress: (s) => ({ current: s.totalBossesDefeated, target: 2500 }),
  },
  {
    id: 'win_no_unpaid',
    title: 'Điểm Tín Dụng Hoàn Hảo',
    description: 'Chiến thắng Kỳ hạn 52 mà không bỏ lỡ bất kỳ kỳ trả nợ nào trong suốt ván.',
    quote: '52/52 kỳ đóng tiền đúng hạn. Ngân hàng nào cũng muốn mời bạn làm đại sứ.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.wonRunNoUnpaidDebt,
  },
  {
    id: 'win_four_horsemen',
    title: 'Khải Huyền Toàn Thắng',
    description: 'Chiến thắng Kỳ hạn 52 trong trạng thái đang kích hoạt Tộc Tứ Mã (chỉ tính Chữ L).',
    quote: 'Bỏ hết 14 mẫu hình thường mà vẫn hạ Boss cuối — đúng chuẩn dị nhân.',
    category: 'bosses',
    difficulty: 'very_hard',
    check: (s) => s.wonRunWithFourHorsemen,
  },
  {
    id: 'win_at_1_hp',
    title: 'Vô Địch Với Đúng 1 Giọt Máu',
    description: 'Chiến thắng Boss Chung Kết Kỳ hạn 52 khi chỉ còn đúng 1 HP.',
    quote: 'Kịch tính hơn cả chung kết World Cup phút 120+4.',
    category: 'bosses',
    difficulty: 'nightmare',
    check: (s) => s.wonRunAtOneHp,
  },

  // =========================================================================
  // 5. TỘC HỆ & BÙA (TRAITS & CHARMS — 19)
  // =========================================================================
  {
    id: 'first_red_button',
    title: 'Đừng Bấm Nút Đỏ! (Đã Bấm)',
    description: 'Kích hoạt Nút Đỏ (R) lần đầu tiên.',
    quote: 'Càng ghi chữ ĐỎ chói mắt thì tay người chơi càng không kìm được.',
    category: 'traits',
    difficulty: 'easy',
    check: (s) => s.totalRedButtonPresses >= 1,
    progress: (s) => ({ current: s.totalRedButtonPresses, target: 1 }),
  },
  {
    id: 'red_button_500',
    title: 'Nghiện Phím R',
    description: 'Kích hoạt Nút Đỏ tổng cộng 1.500 lần.',
    quote: 'Cái nút đỏ mòn vẹt cả lớp sơn nhưng niềm vui thì vẫn nguyên vẹn.',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => s.totalRedButtonPresses >= 1500,
    progress: (s) => ({ current: s.totalRedButtonPresses, target: 1500 }),
  },
  {
    id: 'traits_6_active',
    title: 'Bậc Thầy Ghép Đội Hình',
    description: 'Kích hoạt đồng thời ít nhất 6 Tộc/Hệ khác nhau trong cùng một ván.',
    quote: 'Chơi máy quay mà xây đội hình cầu kỳ hơn cả cờ nhân phẩm.',
    category: 'traits',
    difficulty: 'medium',
    check: (s) => s.maxActiveTraitsSimultaneous >= 6,
    progress: (s) => ({ current: s.maxActiveTraitsSimultaneous, target: 6 }),
  },
  {
    id: 'own_14_charms',
    title: 'Đeo Bùa Nặng Cả Cổ',
    description: 'Sở hữu đồng thời ít nhất 14 Bùa trong cùng một ván.',
    quote: 'Đi đâu cũng nghe tiếng bùa va vào nhau lách cách như gian hàng lưu niệm.',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => s.maxCharmsOwnedSimultaneous >= 14,
    progress: (s) => ({ current: s.maxCharmsOwnedSimultaneous, target: 14 }),
  },
  {
    id: 'own_unique_charm',
    title: 'Báu Vật Độc Nhất Vô Nhị',
    description: 'Sở hữu một Bùa thuộc nhóm Tộc Độc Nhất (Thánh Tẩy, Chúa Tể Lục Ấn, hoặc Đế Vương Vô Cực).',
    quote: 'Hào quang vàng chói lọi đến mức phải đeo kính râm khi nhìn Cửa Hàng.',
    category: 'traits',
    difficulty: 'medium',
    check: (s) => s.ownedUniqueCharm,
  },
  {
    id: 'own_all_3_horsemen',
    title: 'Tam Kỵ Sĩ Tề Tựu',
    description: 'Sở hữu đồng thời đủ cả 3 Chiến Mã (Bạch Mã, Xích Mã, Hắc Mã) trong cùng một ván.',
    quote: 'Ba con chiến mã ăn hết 60 Máu nhưng nhìn chuồng ngựa oai thật sự.',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => s.ownedAllThreeHorsemen,
  },
  {
    id: 'first_capstone',
    title: 'Chạm Đỉnh Tối Thượng',
    description: 'Kích hoạt mốc Tối Thượng ★ đầu tiên của bất kỳ Tộc/Hệ nào.',
    quote: 'Cảm giác ghép đủ cả bộ Bùa lẫn Thần Đại Diện nó đã gì đâu!',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => s.capstoneTraitIds.length >= 1,
    progress: (s) => ({ current: s.capstoneTraitIds.length, target: 1 }),
  },
  {
    id: 'capstones_8',
    title: 'Chuyên Gia Đa Trường Phái',
    description: 'Từng kích hoạt mốc Tối Thượng ★ của 8 Tộc/Hệ khác nhau.',
    quote: 'Hệ nào bạn cũng chơi tới nóc, không có bài nào làm khó được.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.capstoneTraitIds.length >= 8,
    progress: (s) => ({ current: s.capstoneTraitIds.length, target: 8 }),
  },
  {
    id: 'capstones_all',
    title: `Đại Tông Sư ${TOTAL_TRAITS_TARGET} Tộc Hệ`,
    description: `Từng kích hoạt mốc Tối Thượng ★ của toàn bộ ${TOTAL_TRAITS_TARGET} Tộc/Hệ.`,
    quote: 'Cảnh giới này không còn là chơi game nữa, mà là tu tiên đắc đạo rồi.',
    category: 'traits',
    difficulty: 'nightmare',
    check: (s) => s.capstoneTraitIds.length >= TOTAL_TRAITS_TARGET,
    progress: (s) => ({ current: s.capstoneTraitIds.length, target: TOTAL_TRAITS_TARGET }),
  },
  {
    id: 'discover_charms_60',
    title: 'Thủ Thư Kho Bùa',
    description: 'Từng sở hữu 60 Bùa khác nhau qua các ván chơi.',
    quote: 'Nửa cuốn Bách Khoa Toàn Thư giờ bạn thuộc làu không cần mở.',
    category: 'traits',
    difficulty: 'medium',
    check: (s) => s.discoveredCharmIds.length >= 60,
    progress: (s) => ({ current: s.discoveredCharmIds.length, target: 60 }),
  },
  {
    id: 'black_coins_2000',
    title: 'Ông Trùm Chợ Đen',
    description: 'Chi tiêu tổng cộng 8.000 Huy Hiệu Đen tại Kho Ngoại Binh.',
    quote: 'Hải quan hầm ngầm đang đặt lệnh truy nã bạn ở 52 kỳ hạn.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.totalBlackCoinsSpent >= 8000,
    progress: (s) => ({ current: s.totalBlackCoinsSpent, target: 8000 }),
  },
  {
    id: 'doomsday_666_roll',
    title: 'Thánh Nhân Gieo Xúc Xắc',
    description: 'Tung Xúc Xắc Tận Thế ra 3 mặt 6 liên tiếp [6+6+6] trong một lượt quay.',
    quote: 'Ba hột xí ngầu cùng đổ 6 — bàn quay 15 ô biến sạch thành một màu.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.doomsdayTripleSixRoll,
  },
  {
    id: 'beast_first_feed',
    title: 'Bữa Ăn Đầu Tiên',
    description: 'Cho Thần Thú ăn ít nhất 50 ký hiệu hợp khẩu vị trên bảng quay.',
    quote: 'Đừng tưởng ký hiệu trượt pattern là đồ bỏ — Thần Thú ăn sạch không chừa mảnh nào!',
    category: 'traits',
    difficulty: 'easy',
    check: (s) => s.totalBeastSymbolsEaten >= 50,
    progress: (s) => ({ current: s.totalBeastSymbolsEaten, target: 50 }),
  },
  {
    id: 'beast_gourmand_300',
    title: 'Thực Thần Hầm Sâu',
    description: 'Cho Thần Thú ăn tổng cộng 5.000 ký hiệu trong sự nghiệp.',
    quote: 'Mỗi lần trống quay ngừng là một bữa tiệc buffet 5 sao cho bé thú cưng.',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => s.totalBeastSymbolsEaten >= 5000,
    progress: (s) => ({ current: s.totalBeastSymbolsEaten, target: 5000 }),
  },
  {
    id: 'beast_first_evolve',
    title: 'Lột Xác Thành Thần',
    description: 'Nuôi một Thần Thú đạt Cấp 10 và Tiến Hóa thành công lần đầu tiên.',
    quote: 'Ánh hào quang bùng nổ — thú cưng ngày nào giờ gánh còng lưng cả bảng quay.',
    category: 'traits',
    difficulty: 'hard',
    check: (s) => s.totalBeastEvolutions >= 1,
    progress: (s) => ({ current: s.totalBeastEvolutions, target: 1 }),
  },
  {
    id: 'beast_blazing_50',
    title: 'Hỏa Ngục Thất Ấn',
    description: 'Tạo ra tổng cộng 250 ô Số 7 Đỏ rực lửa từ kỹ năng của Viêm Ngục Long.',
    quote: 'Ô cùi bắp hay Số 6 đáng ghét? Đốt hết thành Số 7 Đỏ để tính tiền cho đã!',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.totalBeastBlazingSevensCreated >= 250,
    progress: (s) => ({ current: s.totalBeastBlazingSevensCreated, target: 250 }),
  },
  {
    id: 'beast_tidal_master',
    title: 'Sóng Thần Thủy Long',
    description: 'Phóng thích Bể Thủy Triều của Thủy Long Vương đạt từ 250.000.000 Φ (250M) trở lên trong một lần.',
    quote: 'Cất 30% cả hiệp, nhịn 6-6-6 không mất đồng nào, tới lượt cuối xả lũ ngập hầm.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.maxBeastTidalPoolReleased >= 250_000_000,
    progress: (s) => ({ current: s.maxBeastTidalPoolReleased, target: 250_000_000 }),
  },
  {
    id: 'beast_overcap_13',
    title: 'Phá Trần Luyện Thú',
    description: 'Với Thần Feralis-Ω, nuôi Thần Thú vượt ngưỡng Cấp 10 lên từ Cấp 13 trở lên.',
    quote: 'Cấp 10 chỉ là khởi đầu — mỗi cấp vượt trần là thêm cả khúc thưởng cuối.',
    spoilerDeityId: 'beast_tamer',
    category: 'deities',
    difficulty: 'very_hard',
    check: (s) => s.maxBeastLevelReached >= 13,
    progress: (s) => ({ current: s.maxBeastLevelReached, target: 13 }),
  },
  {
    id: 'beast_all_forms',
    title: 'Ngũ Linh Quy Tụ',
    description: 'Từng tiến hóa đủ cả 5 dạng Thần Thú: Bạch Lộc, Mèo Thần Tài, Thủy Long, Băng Long và Viêm Long.',
    quote: 'Hươu, Mèo, Tam Long đủ mặt — sổ tay Luyện Thú không còn ô nào bị khóa.',
    category: 'traits',
    difficulty: 'very_hard',
    check: (s) => s.beastFormsEvolved.length >= 5,
    progress: (s) => ({ current: s.beastFormsEvolved.length, target: 5 }),
  },

  // =========================================================================
  // 6. THẦN LINH & LÕI CÔNG NGHỆ (DEITIES & AUGMENTS — 8)
  // =========================================================================
  {
    id: 'first_augment',
    title: 'Cấy Ghép Lõi Đầu Tiên',
    description: 'Chọn Lõi Công Nghệ đầu tiên của bạn.',
    quote: 'Nâng cấp nhẹ một chút cho máy quay bớt phũ phàng.',
    category: 'deities',
    difficulty: 'easy',
    check: (s) => s.totalAugmentsPicked >= 1,
    progress: (s) => ({ current: s.totalAugmentsPicked, target: 1 }),
  },
  {
    id: 'discover_augments_25',
    title: 'Kỹ Sư Lõi Công Nghệ',
    description: 'Từng chọn 25 Lõi Công Nghệ khác nhau qua các ván chơi.',
    quote: 'Cái lõi nào cũng thử qua, chỉ thiếu nước tự hàn thêm lõi thứ 14.',
    category: 'deities',
    difficulty: 'medium',
    check: (s) => s.discoveredAugmentIds.length >= 25,
    progress: (s) => ({ current: s.discoveredAugmentIds.length, target: 25 }),
  },
  {
    id: 'discover_augments_all',
    title: 'Toàn Thư Lõi Hầm Sâu',
    description: `Từng sở hữu toàn bộ ${TOTAL_AUGMENTS_TARGET} Lõi Công Nghệ khác nhau trong game.`,
    quote: 'Không còn bất kỳ công nghệ cấm nào ngoài tầm tay bạn nữa.',
    category: 'deities',
    difficulty: 'very_hard',
    check: (s) => s.discoveredAugmentIds.length >= TOTAL_AUGMENTS_TARGET,
    progress: (s) => ({
      current: s.discoveredAugmentIds.length,
      target: TOTAL_AUGMENTS_TARGET,
    }),
  },
  {
    id: 'first_deity',
    title: 'Bàn Tay Của Thần',
    description: 'Hoàn thành nhiệm vụ và triệu hồi Vị Thần Đại Diện đầu tiên giáng lâm.',
    quote: 'Hai bàn tay thần thánh ôm lấy máy quay — lúc này mới thấy mình có chống lưng.',
    category: 'deities',
    difficulty: 'hard',
    check: (s) => s.awakenedDeityIds.length >= 1,
    progress: (s) => ({ current: s.awakenedDeityIds.length, target: 1 }),
  },
  {
    id: 'deities_7',
    title: 'Sứ Giả Thất Thần',
    description: 'Từng triệu hồi 7 Vị Thần Đại Diện khác nhau.',
    quote: 'Bạn có hẳn nhóm chat riêng với các vị thần hầm sâu rồi đấy.',
    category: 'deities',
    difficulty: 'hard',
    check: (s) => s.awakenedDeityIds.length >= 7,
    progress: (s) => ({ current: s.awakenedDeityIds.length, target: 7 }),
  },
  {
    id: 'deities_15',
    title: 'Điện Thờ Bách Thần',
    description: 'Từng triệu hồi 15 Vị Thần Đại Diện khác nhau.',
    quote: 'Chỉ còn vài vị thần khó tính nữa là đủ mặt cả hội đồng.',
    category: 'deities',
    difficulty: 'very_hard',
    check: (s) => s.awakenedDeityIds.length >= 15,
    progress: (s) => ({ current: s.awakenedDeityIds.length, target: 15 }),
  },
  {
    id: 'deity_triggers_1000',
    title: 'Phép Màu Mỗi Giây',
    description: 'Kích hoạt quyền năng của Thần Đại Diện tổng cộng 5.000 lần khi quay.',
    quote: 'Thần hộ mệnh của bạn xứng đáng được tăng lương và đóng bảo hiểm.',
    category: 'deities',
    difficulty: 'very_hard',
    check: (s) => s.totalDeityTriggers >= 5000,
    progress: (s) => ({ current: s.totalDeityTriggers, target: 5000 }),
  },
  {
    id: 'awaken_thanatos',
    title: 'Memento Mori',
    description: 'Triệu hồi thành công Thanatos-IV — Thần Tộc Tứ Mã (+1 mốc Tứ Mã).',
    quote: 'Các vị thần khác cộng +2, riêng ngài cộng đúng +1 cho chuẩn đội hình Tứ Kỵ Sĩ.',
    referenceTag: 'Four Horsemen',
    spoilerDeityId: 'four_horsemen',
    category: 'deities',
    difficulty: 'very_hard',
    check: (s) => s.awakenedThanatos || s.awakenedDeityIds.includes('four_horsemen'),
  },

  // =========================================================================
  // 6B. TRIỆU HỒI TỪNG VỊ THẦN LẦN ĐẦU TIÊN (22 VỊ THẦN CÒN LẠI)
  // =========================================================================
  ...(
    [
      {
        traitId: 'orchard',
        title: 'Tiếng Gọi Cổ Thụ',
        quote: 'Cây cổ thụ mọc rễ xuyên thẳng qua máy quay 3×5 và đẻ toàn Cỏ 4 Lá.',
        difficulty: 'hard',
      },
      {
        traitId: 'gilded',
        title: 'Bàn Tay Hoàng Kim',
        quote: 'Chạm tới đâu dát vàng tới đó — cả bảng quay sáng lóa muốn đau mắt.',
        difficulty: 'hard',
      },
      {
        traitId: 'geometer',
        title: 'Chân Lý Đối Xứng',
        quote: 'Tia laser quét từ Cột 1 sang Cột 5, biến hình học thành tiền mặt.',
        difficulty: 'hard',
      },
      {
        traitId: 'fortune',
        title: 'Nữ Thần Đảo Mệnh',
        quote: 'Tung đồng xu với xác suất CRIT 56% — nhà cái bắt đầu toát mồ hôi.',
        difficulty: 'hard',
      },
      {
        traitId: 'clockwork',
        title: 'Nhịp Đập Bánh Răng',
        quote: 'Quay trượt? Không sao, tua ngược thời gian quay lại như chưa có gì xảy ra.',
        difficulty: 'hard',
      },
      {
        traitId: 'tycoon',
        title: 'Chủ Tịch Hội Đồng',
        quote: 'Chưa cần trúng Jackpot, chỉ riêng tiền cổ tức mỗi lượt đã giúp xoay vòng vốn cực gắt.',
        difficulty: 'hard',
      },
      {
        traitId: 'cursed',
        title: 'Ngọn Lửa Đốt Thuế',
        quote: 'Thuế cao thì kệ thuế, thỉnh ngài xuống đốt giấy báo thuế làm sát thương.',
        difficulty: 'hard',
      },
      {
        traitId: 'hex666',
        title: 'Chúa Quỷ Lục Ấn',
        quote: 'Người ta thấy 6-6-6 là chạy mất dép, còn bạn trải thảm đỏ mời vào.',
        difficulty: 'hard',
      },
      {
        traitId: 'scholar',
        title: 'Siêu Trí Tuệ Hầm Sâu',
        quote: 'Học giỏi quá nên Thần Tri Thức cũng xuống ký tên vào học bạ.',
        difficulty: 'hard',
      },
      {
        traitId: 'alchemist',
        title: 'Thuật Giả Kim Tối Cổ',
        quote: 'Từ mấy mảnh Lõi sắt vụn luyện thẳng ra vàng ròng trên hàng ngang.',
        difficulty: 'hard',
      },
      {
        traitId: 'ambush',
        title: 'Lưỡi Kiếm Bóng Đêm',
        quote: 'Nhẫn nhịn quay trượt đủ chuỗi rồi chém một nhát nát bét cả kỳ hạn.',
        difficulty: 'hard',
      },
      {
        traitId: 'harmony',
        title: 'Giai Điệu Vô Cực',
        quote: 'Nhiều tộc hệ đứng chung một sân khấu mà vẫn hòa âm không trật nhịp nào.',
        difficulty: 'hard',
      },
      {
        traitId: 'tribute',
        title: 'Mưa Vàng Tài Lộc',
        quote: 'Thần Tài gõ cửa hầm ngầm — kim nguyên bảo rơi đầy cả màn hình.',
        difficulty: 'hard',
      },
      {
        traitId: 'contraband',
        title: 'Quái Vật Biển Đen',
        quote: 'Vòi bạch tuộc thò thẳng lên đập nát mọi ổ khóa gian lận của Boss.',
        difficulty: 'hard',
      },
      {
        traitId: 'blessed',
        title: 'Thiên Sứ Giáng Lâm',
        quote: 'Cột thánh quang rọi xuống — cả bảng quay đồng loạt chuyển đạo.',
        difficulty: 'hard',
      },
      {
        traitId: 'doomsday_dice',
        title: 'Xúc Xắc Hỗn Mang',
        quote: 'Tung một phát ba viên xúc xắc tận thế — chữ JACKPOT run bần bật.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'aegis',
        title: 'Lá Chắn Vĩnh Hằng',
        quote: 'Khiên dày đến mức 6-6-6 gõ vào chỉ nghe tiếng leng keng vui tai.',
        difficulty: 'hard',
      },
      {
        traitId: 'bloodfury',
        title: 'Huyết Đế Thức Tỉnh',
        quote: 'Đổi máu lấy sức mạnh tuyệt đối — càng gần cửa tử càng đánh khét lẹt.',
        difficulty: 'hard',
      },
      {
        traitId: 'exorcist',
        title: 'Thánh Hỏa Thanh Tẩy',
        quote: 'Mọi con Số 6 dám thò mặt lên bảng đều lập tức bị đốt thành Số 7 Đỏ.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'archfiend',
        title: 'Sa Đọa Ngai Vàng',
        quote: 'Địa ngục mở cửa chào đón chủ nhân mới của những cú Đảo Ngược 6-6-6.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'sovereign',
        title: 'Chiếu Chỉ Đế Vương',
        quote: 'Chỉ một cái phất tay, toàn bộ tộc hệ đa mốc đều tự động thăng cấp.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'beast_tamer',
        title: 'Thống Lĩnh Muông Thú',
        quote: 'Feralis-Ω gầm vang — trần cấp 10 vỡ vụn, Thần Thú ăn càng nhiều thưởng cuối càng khủng.',
        difficulty: 'hard',
      },
    ] as Array<{
      traitId: TraitId;
      title: string;
      quote: string;
      difficulty: AchievementDifficulty;
    }>
  ).map((cfg): AchievementDef => {
    const deity = DEITIES[cfg.traitId];
    const trait = TRAITS[cfg.traitId];
    return {
      id: `summon_deity_${cfg.traitId}`,
      title: cfg.title,
      description: `Triệu hồi thành công ${deity.name} — Thần Đại Diện Tộc ${trait.name} lần đầu tiên.`,
      quote: cfg.quote,
      spoilerDeityId: cfg.traitId,
      category: 'deities',
      difficulty: cfg.difficulty,
      check: (s) => s.awakenedDeityIds.includes(cfg.traitId),
    };
  }),

  // =========================================================================
  // 6C. CHIẾN THẮNG KỲ HẠN 52 VỚI MỐC TỐI THƯỢNG ★ CỦA TỪNG TỘC HỆ (23)
  // =========================================================================
  ...(
    [
      {
        traitId: 'orchard',
        title: 'Vua Miệt Vườn',
        quote: 'Ai bảo trái cây chỉ để ăn tráng miệng? Đủ bộ Vườn Quả là nghiền nát cả Kỳ hạn 52!',
        difficulty: 'very_hard',
      },
      {
        traitId: 'gilded',
        title: 'Đế Chế Dát Vàng',
        quote: 'Toàn bộ hầm ngầm từ tường đến máy quay giờ đều làm bằng vàng ròng.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'geometer',
        title: 'Định Lý Tối Thượng',
        quote: 'Mỗi cú gạt cần là một bài toán hình học hoàn mỹ giải ra hàng tỷ Xu.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'fortune',
        title: 'Con Cưng Của Định Mệnh',
        quote: 'Xúc xắc định mệnh giờ chẳng còn may rủi nữa — toàn nổ CRIT đến tận kỳ cuối.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'clockwork',
        title: 'Chúa Tể Thời Không',
        quote: 'Quay mãi không hết lượt, bánh răng xoay nghiền nát cả Boss Kỳ hạn 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'tycoon',
        title: 'Tỷ Phú Độc Quyền',
        quote: 'Tiền lãi cuối hiệp đẻ ra nhiều hơn cả tiền gốc — tư bản tối thượng là đây.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'cursed',
        title: 'Thuế Má Cũng Phải Cúi Đầu',
        quote: 'Nộp thuế 35% mà vẫn giàu nứt đố đổ vách để phá đảo Kỳ hạn 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'hex666',
        title: 'Khế Ước Lục Ấn Toàn Năng',
        quote: 'Lấy độc trị độc — biến con số bị nguyền rủa nhất game thành cỗ máy in tiền thắng trận.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'scholar',
        title: 'Giáo Sư Đầu Ngành',
        quote: 'Học vị Tiến Sĩ Hầm Ngầm — lấy kiến thức cấp độ đè bẹp mọi Boss.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'alchemist',
        title: 'Hòn Đá Triết Gia Hoàn Mỹ',
        quote: 'Độ đầy Lõi Công Nghệ kết hợp Giả Kim Tối Thượng biến mọi lượt quay thành phép màu.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'ambush',
        title: 'Nhất Kích Tất Sát',
        quote: 'Ẩn nhẫn quay trượt rồi tung một nhát chém kết liễu toàn bộ Boss cuối.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'harmony',
        title: 'Bản Giao Hưởng Độc Tôn',
        quote: 'Cầm chừng cả dàn tộc hệ phức tạp nhất game lên thẳng mốc tối thượng để chiến thắng.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'tribute',
        title: 'Ông Hoàng Đập Hòm',
        quote: 'Một cú đập Hòm Phúc Lộc Tối Thượng dư sức trả sạch mọi khoản nợ cuối game.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'contraband',
        title: 'Bố Già Chợ Đen',
        quote: 'Mọi Boss đều bị nã pháo Ngoại Binh cho không kịp ngáp tới tận Kỳ hạn 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'blessed',
        title: 'Thánh Tử Giáng Trần',
        quote: 'Cả bảng 3×5 chỉ toàn một ký hiệu được ban phước — xác suất bị bẻ cong hoàn toàn.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'doomsday_dice',
        title: 'Xúc Xắc Hủy Diệt',
        quote: 'Ba viên D6 lăn tới đâu, Jackpot nổ tan xác Boss tới đó.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'aegis',
        title: 'Bức Tường Bất Khả Xâm Phạm',
        quote: 'Máu trâu Khiên dày, vừa bất tử trước mọi lời nguyền vừa dư sức thắng Kỳ hạn 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'bloodfury',
        title: 'Bá Chủ Cuồng Huyết',
        quote: 'Chơi dao có ngày đứt tay, nhưng đứt tay xong lại đấm bay Boss Kỳ hạn 52.',
        difficulty: 'very_hard',
      },
      {
        traitId: 'four_horsemen',
        title: 'Kỵ Sĩ Khải Huyền Chung Cuộc',
        quote: 'Chỉ dùng đúng 3 Mẫu Chữ L mà vẫn cán đích Kỳ hạn 52 ở mốc ★(4) — huyền thoại sống!',
        difficulty: 'nightmare',
      },
      {
        traitId: 'exorcist',
        title: 'Đại Thẩm Phán Thánh Quang',
        quote: 'Sở hữu Thánh Tẩy Tối Thượng và thanh trừng hoàn toàn tà khí tới tận chiến thắng.',
        difficulty: 'nightmare',
      },
      {
        traitId: 'archfiend',
        title: 'Ma Vương Ngồi Ngai Vàng',
        quote: 'Thống trị 6-6-6 ở mốc tối thượng và bước ra khỏi hầm với tư cách Ma Vương.',
        difficulty: 'nightmare',
      },
      {
        traitId: 'sovereign',
        title: 'Hoàng Đế Độc Tôn',
        quote: 'Sở hữu Đế Vương Vô Cực mốc tối thượng — ngai vàng Hầm Cỏ Bốn Lá đã thuộc về bạn.',
        difficulty: 'nightmare',
      },
      {
        traitId: 'beast_tamer',
        title: 'Thuần Thú Đại Sư',
        quote: 'Nuôi Thần Thú từ Lv.1 nhỏ xíu tới khi tiến hóa và đạp đổ luôn Boss Kỳ hạn 52.',
        difficulty: 'very_hard',
      },
    ] as Array<{
      traitId: TraitId;
      title: string;
      quote: string;
      difficulty: AchievementDifficulty;
    }>
  ).map((cfg): AchievementDef => {
    const trait = TRAITS[cfg.traitId];
    const capCount =
      trait.breakpoints[trait.breakpoints.length - 1]?.count ?? 1;
    return {
      id: `win_capstone_${cfg.traitId}`,
      title: cfg.title,
      description:
        cfg.traitId === 'beast_tamer'
          ? 'Chiến thắng Kỳ hạn 52 với Tộc Luyện Thú (Thần Thú đạt Tiến Hóa Cấp 10+).'
          : `Chiến thắng Kỳ hạn 52 khi đạt mốc Tối Thượng ★(${capCount}) của Tộc ${trait.name}.`,
      quote: cfg.quote,
      category: 'traits',
      difficulty: cfg.difficulty,
      check: (s) => s.wonRunCapstoneTraitIds.includes(cfg.traitId),
    };
  }),

  // =========================================================================
  // 6b. SƯU TẦM TRỌN BỘ BÙA THEO TỘC/HỆ (23)
  // =========================================================================
  ...(
    [
      {
        traitId: 'orchard',
        title: 'Nhà Vườn Bách Quả',
        quote: 'Mọi quả chanh, anh đào và cỏ bốn lá trong hầm đều mang tên bạn.',
      },
      {
        traitId: 'gilded',
        title: 'Kho Báu Midas',
        quote: 'Không sót một đồng vàng hay vương miện nào chưa từng qua tay bạn.',
      },
      {
        traitId: 'geometer',
        title: 'Thư Viện Hình Học',
        quote: 'Đủ bộ thước compa, lăng kính và đồ hình — góc nào cũng tính ra Xu.',
      },
      {
        traitId: 'fortune',
        title: 'Từ Điển Vận May',
        quote: 'Toàn bộ bùa may rủi đã quy tụ — xác suất đứng về phía bạn.',
      },
      {
        traitId: 'clockwork',
        title: 'Bảo Tàng Cơ Khí',
        quote: 'Mọi bánh răng, đồng hồ và lò xo cổ đại đều đã vào đúng khớp.',
      },
      {
        traitId: 'tycoon',
        title: 'Bộ Sưu Tập Phố Wall',
        quote: 'Từ sổ cái đến ấn tỷ phú — tủ trưng bày ngập mùi tiền tươi.',
      },
      {
        traitId: 'cursed',
        title: 'Thư Khố Huyết Ước',
        quote: 'Mọi khế ước nguyền rủa đều đã ký tên, máu thì tính sau.',
      },
      {
        traitId: 'hex666',
        title: 'Bộ Ấn Lục Tà',
        quote: 'Cầm đủ toàn bộ bùa 666 mà chưa hóa tro là cả một kỳ tích.',
      },
      {
        traitId: 'scholar',
        title: 'Thư Viện Đại Học Hầm Ngầm',
        quote: 'Đọc nát mọi giáo trình trong hầm, chỉ chờ bằng tiến sĩ danh dự.',
      },
      {
        traitId: 'alchemist',
        title: 'Tủ Thuốc Giả Kim',
        quote: 'Bình nào cũng đã nếm thử, lõi nào cũng đã trộn qua.',
      },
      {
        traitId: 'ambush',
        title: 'Kho Ám Khí Phục Kích',
        quote: 'Im lặng gom đủ toàn bộ đồ nghề chờ thời bung một cú chí mạng.',
      },
      {
        traitId: 'harmony',
        title: 'Dàn Nhạc Giao Hưởng',
        quote: 'Đủ mọi nhạc cụ và âm thoa — chỉ cần gõ nhịp là nổ tiền.',
      },
      {
        traitId: 'tribute',
        title: 'Tế Đàn Phúc Lộc Viên Mãn',
        quote: 'Bát hương, đèn lồng, rương cống vật — không thiếu một món lễ nào.',
      },
      {
        traitId: 'contraband',
        title: 'Kho Hàng Lậu Đầy Đủ',
        quote: 'Từ đồng xu hải tặc đến đại bác cấm — hải quan nhìn xong cũng ngất.',
      },
      {
        traitId: 'blessed',
        title: 'Thánh Điện Ban Phước',
        quote: 'Đủ bộ nhang trầm, dải lụa và chuông thánh — ký hiệu nào cũng sáng rực.',
      },
      {
        traitId: 'doomsday_dice',
        title: 'Hộp Xúc Xắc Tận Thế',
        quote: 'Tất cả những viên xúc xắc nguy hiểm nhất hầm đã nằm gọn trong túi.',
      },
      {
        traitId: 'aegis',
        title: 'Kho Khí Tài Thánh Giáp',
        quote: 'Mọi tấm khiên và giáp cổ đều đã thử qua lửa đạn Boss cuối.',
      },
      {
        traitId: 'bloodfury',
        title: 'Binh Khí Cuồng Huyết',
        quote: 'Món nào cũng dính chút máu — nhưng càng chảy máu càng giàu.',
      },
      {
        traitId: 'four_horsemen',
        title: 'Triệu Hồi Tam Kỵ Sĩ',
        quote: 'Cả ba chiến mã Khải Huyền đã cùng tụ họp dưới trướng bạn.',
      },
      {
        traitId: 'beast_tamer',
        title: 'Sổ Tay Thuần Thú',
        quote: 'Hươu Con, Mèo Máy, Rồng Con — đủ bộ thần thú trấn giữ hầm ngầm!',
      },
      {
        traitId: 'exorcist',
        title: 'Người Giữ Ấn Thánh Tẩy',
        quote: 'Thánh vật độc nhất vô nhị đã nằm trong tay nhà trừ tà.',
      },
      {
        traitId: 'archfiend',
        title: 'Sở Hữu Ấn Ma Vương',
        quote: 'Bùa độc bản của Chúa Tể Lục Ấn đã thần phục trước bạn.',
      },
      {
        traitId: 'sovereign',
        title: 'Chủ Nhân Ấn Đế Vương',
        quote: 'Vật phẩm tối thượng tượng trưng cho ngôi vương Hầm Cỏ Bốn Lá.',
      },
    ] as Array<{
      traitId: TraitId;
      title: string;
      quote: string;
    }>
  ).map((cfg): AchievementDef => {
    const trait = TRAITS[cfg.traitId];
    const reqIds = CHARM_IDS_BY_TRAIT[cfg.traitId] ?? [];
    const target = reqIds.length;
    const difficulty: AchievementDifficulty =
      target >= 11 ? 'very_hard' : 'hard';
    return {
      id: `collect_trait_${cfg.traitId}`,
      title: cfg.title,
      description:
        target === 1
          ? `Từng sở hữu Bùa độc bản duy nhất của Tộc ${trait.name}.`
          : `Từng sở hữu toàn bộ ${target} Bùa thuộc Tộc ${trait.name} qua các ván chơi.`,
      quote: cfg.quote,
      category: 'traits',
      difficulty,
      check: (s) =>
        target > 0 && reqIds.every((id) => s.discoveredCharmIds.includes(id)),
      progress: (s) => {
        let current = 0;
        for (let i = 0; i < reqIds.length; i++) {
          if (s.discoveredCharmIds.includes(reqIds[i])) current += 1;
        }
        return { current, target };
      },
    };
  }),

  // =========================================================================
  // 7. PHIM ẢNH & POP CULTURE (CINEMA, GAMES & MEMES — 22)
  // =========================================================================
  {
    id: 'ref_godfather',
    title: 'Lời Đề Nghị Không Thể Từ Chối',
    description: 'Trả sạch nợ ngay trong Hiệp 1 lần đầu tiên.',
    quote: '“I’m gonna make him an offer he can’t refuse.” — Ném bọc tiền lên bàn rồi quay lưng bỏ đi.',
    referenceTag: 'The Godfather',
    category: 'pop_culture',
    difficulty: 'easy',
    check: (s) => s.totalRound1Payoffs >= 1,
    progress: (s) => ({ current: s.totalRound1Payoffs, target: 1 }),
  },
  {
    id: 'ref_gandalf',
    title: 'You Shall Not Pass!',
    description: 'Dùng Khiên chặn hoàn toàn một cú sát thương 6-6-6 hoặc Phạt Nợ mà không mất giọt Máu nào.',
    quote: 'Chống gậy xuống sàn, bật Khiên lên và hét thẳng vào mặt con 6-6-6.',
    referenceTag: 'The Lord of the Rings',
    category: 'pop_culture',
    difficulty: 'easy',
    check: (s) => s.totalShieldBlockedFullHits >= 1,
    progress: (s) => ({ current: s.totalShieldBlockedFullHits, target: 1 }),
  },
  {
    id: 'ref_monty_python',
    title: '’Tis But a Scratch!',
    description: 'Sống sót sau một đòn mất máu với còn lại từ 5 HP trở xuống.',
    quote: 'Còn đúng mấy giọt máu mà vẫn lớn giọng: “Chỉ là vết xước ngoài da thôi!”',
    referenceTag: 'Monty Python',
    category: 'pop_culture',
    difficulty: 'easy',
    check: (s) => s.survivedAtFiveHpOrLess,
  },
  {
    id: 'ref_call_ambulance',
    title: 'Gọi Cấp Cứu... Nhưng Không Phải Cho Tôi!',
    description: 'Đảo ngược lời nguyền 6-6-6 thành công lần đầu tiên.',
    quote: '“Call an ambulance! ...But not for me!” — Rút thẻ bài ngược cướp luôn tiền của quỷ.',
    referenceTag: 'Internet Meme',
    category: 'pop_culture',
    difficulty: 'medium',
    check: (s) => s.total666Reversed >= 1,
    progress: (s) => ({ current: s.total666Reversed, target: 1 }),
  },
  {
    id: 'ref_jerry_maguire',
    title: 'Show Me The Money!',
    description: 'Kiếm ít nhất 1.000.000 Φ (1 Triệu) trong một lượt quay duy nhất.',
    quote: 'Hét to lên nữa đi, hàng xóm tầng trên chưa nghe thấy tiếng tiền rơi!',
    referenceTag: 'Jerry Maguire',
    category: 'pop_culture',
    difficulty: 'medium',
    check: (s) => s.maxSingleSpinPayout >= 1_000_000,
    progress: (s) => ({ current: s.maxSingleSpinPayout, target: 1_000_000 }),
  },
  {
    id: 'ref_this_is_fine',
    title: 'This Is Fine',
    description: 'Sống sót qua 3 Kỳ hạn thiếu nợ liên tiếp trong cùng một ván.',
    quote: 'Xung quanh đang cháy rực mùi nợ nần, nhưng cứ ngồi uống trà bình tĩnh đã.',
    referenceTag: 'KC Green Meme',
    category: 'pop_culture',
    difficulty: 'medium',
    check: (s) => s.maxConsecutiveUnpaidPenalties >= 3,
    progress: (s) => ({ current: s.maxConsecutiveUnpaidPenalties, target: 3 }),
  },
  {
    id: 'ref_terminator',
    title: 'I’ll Be Back',
    description: 'Thua trận 100 lần nhưng vẫn quay lại chinh chiến.',
    quote: 'Chết 100 lần chưa là gì, miễn còn nút Chơi Lại là còn hy vọng.',
    referenceTag: 'The Terminator',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.totalGameOvers >= 100,
    progress: (s) => ({ current: s.totalGameOvers, target: 100 }),
  },
  {
    id: 'ref_greed_is_good',
    title: 'Greed Is Good',
    description: 'Đập Hòm Phúc Lộc ở mốc tối đa (Hòm Thần Tài · từ 2.200 điểm trở lên).',
    quote: 'Nhịn ăn nhịn mặc tích rương mấy kỳ liền chỉ để nghe một tiếng vỡ tung trời.',
    referenceTag: 'Wall Street',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.maxTributeCashoutPoints >= 2200,
    progress: (s) => ({ current: s.maxTributeCashoutPoints, target: 2200 }),
  },
  {
    id: 'ref_lets_go_gambling',
    title: 'Let’s Go Gambling! Aw Dang It!',
    description: 'Quay trượt tổng cộng 5.000 lượt trong sự nghiệp.',
    quote: 'Aw dang it! Aw dang it! Aw dang it! — Nhạc nền quen thuộc của mọi con nghiện.',
    referenceTag: 'Raxdflipnote Meme',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.totalDrySpins >= 5000,
    progress: (s) => ({ current: s.totalDrySpins, target: 5000 }),
  },
  {
    id: 'ref_blood_for_blood_god',
    title: 'Blood for the Blood God!',
    description: 'Mua tổng cộng 150 Bùa có trả bằng Máu trong lịch sử chơi.',
    quote: 'Sợ gì mất máu, miễn lực quay to là chấp hết!',
    referenceTag: 'Warhammer 40K',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.totalHpCharmsBought >= 150,
    progress: (s) => ({ current: s.totalHpCharmsBought, target: 150 }),
  },
  {
    id: 'ref_what_in_the_box',
    title: 'What’s In The Box?!',
    description: 'Trúng tổng cộng 1.000 Mẫu Hình bằng ký hiệu Rương Kho Báu.',
    quote: 'Yên tâm, trong chiếc rương này chỉ có tiền chứ không có plot twist đen tối đâu.',
    referenceTag: 'Se7en',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.totalChestPatternsHit >= 1000,
    progress: (s) => ({ current: s.totalChestPatternsHit, target: 1000 }),
  },
  {
    id: 'ref_the_matrix',
    title: 'There Is No Spoon',
    description: 'Đạt Cấp Độ 16 Tối Đa trong một ván chơi.',
    quote: 'Bạn đã nhìn xuyên qua mã nguồn của cỗ máy quay 3×5.',
    referenceTag: 'The Matrix',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.maxLevelReached >= 16,
    progress: (s) => ({ current: s.maxLevelReached, target: 16 }),
  },
  {
    id: 'ref_hunger_games',
    title: 'May the Odds Be Ever in Your Favor',
    description: 'Đạt ít nhất 250 May Mắn trong cùng một ván.',
    quote: 'Tỉ lệ lúc này không còn là ngẫu nhiên nữa, mà là định mệnh viết sẵn cho bạn.',
    referenceTag: 'The Hunger Games',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.maxLuckReached >= 250,
    progress: (s) => ({ current: s.maxLuckReached, target: 250 }),
  },
  {
    id: 'ref_over_9000',
    title: 'It’s Over 9000!',
    description: 'Đạt tích hệ số (Hệ số Ký hiệu × Hệ số Mẫu hình) vượt quá 9.000×.',
    quote: 'Máy đo chỉ số sức mạnh vừa nổ tan tành ngay trên tay chủ hầm ngầm.',
    referenceTag: 'Dragon Ball Z',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.maxCombinedMultReached >= 9000,
    progress: (s) => ({
      current: Math.floor(s.maxCombinedMultReached),
      target: 9000,
    }),
  },
  {
    id: 'ref_scarface',
    title: 'Say Hello to My Little Friend',
    description: 'Mua và kích hoạt Vũ Khí Tác Chiến Kho Ngoại Binh tổng cộng 100 lần.',
    quote: 'Đàm phán với Boss bằng lý lẽ không xong thì dùng Đại Bác Phá Boss cho nhanh.',
    referenceTag: 'Scarface',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.totalContrabandWeaponsUsed >= 100,
    progress: (s) => ({ current: s.totalContrabandWeaponsUsed, target: 100 }),
  },
  {
    id: 'ref_omae_wa',
    title: 'Omae Wa Mou Shindeiru',
    description: 'Trả đủ nợ để đánh bại một Boss chỉ sau ĐÚNG 1 lượt quay trong kỳ hạn đó.',
    quote: 'Boss: “Nani?!” — Chưa kịp thi triển chiêu đã thấy hóa đơn thanh toán.',
    referenceTag: 'Fist of the North Star',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.oneSpinBossKill,
  },
  {
    id: 'ref_gamblers_quit',
    title: '99% Người Chơi Bỏ Cuộc Trước Khi Nổ Lớn',
    description: 'Trúng JACKPOT ngay sau chuỗi từ 4 lượt quay trượt liên tiếp trở lên.',
    quote: 'Đấy, đã bảo cứ quay thêm phát nữa đi mà không ai nghe!',
    referenceTag: 'Gambler Meme',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.hitJackpotAfterDryStreak4,
  },
  {
    id: 'ref_seven_jackpot',
    title: 'Seven Deadly Spins',
    description: 'Trúng JACKPOT toàn bảng 15 ô bằng ký hiệu Số 7 Đỏ.',
    quote: 'Mười lăm con số 7 rực lửa — giấc mơ ướt át nhất của mọi tay quay.',
    referenceTag: 'Se7en / Lucky 7',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.totalSevenJackpotsHit >= 1,
    progress: (s) => ({ current: s.totalSevenJackpotsHit, target: 1 }),
  },
  {
    id: 'ref_dark_knight_die52',
    title: 'You Either Die a Hero...',
    description: 'Thua cuộc ngay trước ngưỡng cửa thiên đường tại Boss Chung Kết Kỳ hạn 52.',
    quote: 'Đi 51 kỳ hạn không sao, đúng kỳ cuối trượt chân. Nỗi đau này thấu tận tâm can.',
    referenceTag: 'The Dark Knight',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (s) => s.diedAtDeadline52,
  },
  {
    id: 'ref_unlimited_power',
    title: 'Unlimited Power!',
    description: 'Kích hoạt đồng thời ít nhất 10 Tộc/Hệ khác nhau trong cùng một ván.',
    quote: 'Tia sét tím bắn tung tóe khắp màn hình, bảng Tộc Hệ bên trái cuộn mỏi tay.',
    referenceTag: 'Star Wars',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.maxActiveTraitsSimultaneous >= 10,
    progress: (s) => ({ current: s.maxActiveTraitsSimultaneous, target: 10 }),
  },
  {
    id: 'ref_why_so_serious',
    title: 'Why So Serious?',
    description: 'Tích chuỗi quay trượt ≥ 10 lượt rồi tung cú nổ Phục Kích thành công.',
    quote: 'Càng trượt nhiều cười càng to — đến lúc nổ một phát là bay màu cả kỳ hạn.',
    referenceTag: 'The Dark Knight',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.ambushBurstAfterDry10,
  },
  {
    id: 'ref_highway_to_hell',
    title: 'Highway to Hell',
    description: 'Kích hoạt lời nguyền 6-6-6 tổng cộng 66 lần trong sự nghiệp.',
    quote: 'Không cần bản đồ, đường xuống địa ngục bạn đi quen hơn đường ra chợ.',
    referenceTag: 'AC/DC',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.total666Triggered >= 66,
    progress: (s) => ({ current: s.total666Triggered, target: 66 }),
  },

  // =========================================================================
  // 8. CỰC KỲ KHÓ / HÀNG TRĂM — HÀNG NGHÌN VÁN CHƠI & POP CULTURE NIGHTMARE (14)
  // =========================================================================
  {
    id: 'ref_astronaut_all_l',
    title: 'Wait, It’s All L? Always Has Been.',
    description: 'Trúng tổng cộng 2.500 Mẫu Hình Chữ L bằng Tộc Tứ Mã.',
    quote: 'Chĩa súng từ sau lưng: “Cỗ máy này từ đầu đến cuối chỉ có Chữ L thôi.”',
    referenceTag: 'Always Has Been Meme',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.totalLPatternsHit >= 2500,
    progress: (s) => ({ current: s.totalLPatternsHit, target: 2500 }),
  },
  {
    id: 'ref_i_am_inevitable',
    title: 'I Am Inevitable',
    description: 'Đạt mốc Tối Thượng ★(4) Tứ Mã (đủ 3 Chiến Mã + Thần Thanatos-IV).',
    quote: 'Búng tay một cái, 14 mẫu hình thường tan thành tro bụi, chỉ còn Đại Chữ L ngự trị.',
    referenceTag: 'Avengers: Endgame',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.reachedFourHorsemenCapstone,
  },
  {
    id: 'ref_winter_is_coming',
    title: 'Winter Is Coming',
    description: 'Tích lũy đồng thời ít nhất 70 Khiên trong một ván.',
    quote: 'Bức tường băng Phương Bắc dày còn chưa bằng thanh Khiên của bạn.',
    referenceTag: 'Game of Thrones',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.maxShieldHeld >= 70,
    progress: (s) => ({ current: s.maxShieldHeld, target: 70 }),
  },
  {
    id: 'ref_mad_max_heal',
    title: 'I Live, I Die, I Live Again!',
    description: 'Hồi phục tổng cộng 8.000 Máu trong lịch sử chơi.',
    quote: 'Tưởng sắp đăng xuất rồi hả? Uống bình huyết thanh vào lại nhảy tưng tưng!',
    referenceTag: 'Mad Max: Fury Road',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.totalHpHealed >= 8000,
    progress: (s) => ({ current: s.totalHpHealed, target: 8000 }),
  },
  {
    id: 'ref_dormammu',
    title: 'Dormammu, Tôi Đến Để Thương Lượng',
    description: 'Đổi Cửa Hàng (Reroll) tổng cộng 5.000 lần trong lịch sử chơi.',
    quote: 'Vòng lặp thời gian vô tận cho tới khi shop chịu nhả đúng lá Bùa Huyền Thoại.',
    referenceTag: 'Doctor Strange',
    category: 'pop_culture',
    difficulty: 'very_hard',
    check: (s) => s.totalRerolls >= 5000,
    progress: (s) => ({ current: s.totalRerolls, target: 5000 }),
  },
  {
    id: 'ref_portal_cake',
    title: 'The Cake Is a Lie',
    description: 'Bắt đầu tổng cộng 500 ván chơi trong Hầm Cỏ Bốn Lá.',
    quote: 'Người ta hứa thắng xong có bánh kem, mà bạn chơi 500 ván vẫn chỉ thấy nợ.',
    referenceTag: 'Portal',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalRunsStarted >= 500,
    progress: (s) => ({ current: s.totalRunsStarted, target: 500 }),
  },
  {
    id: 'ref_thanos_50',
    title: 'Perfectly Balanced, As All Things Should Be',
    description: 'Mở khóa cột mốc 50 Thành Tựu đầu tiên.',
    quote: 'Cột mốc 50 Thành Tựu vừa mở — một cú búng tay gọn gàng trên hành trình chinh phục Hầm Cỏ Bốn Lá.',
    referenceTag: 'Avengers: Infinity War',
    category: 'pop_culture',
    difficulty: 'hard',
    check: (_s, unlockedNonMeta) => unlockedNonMeta >= 50,
    progress: (_s, unlockedNonMeta) => ({ current: unlockedNonMeta, target: 50 }),
  },
  {
    id: 'ref_wolf_clover_street',
    title: 'Sói Già Phố Cỏ Bốn Lá',
    description: 'Kiếm tổng cộng 1.000.000.000.000 Φ (1 Nghìn Tỷ) tích lũy qua mọi ván chơi.',
    quote: '“I’m not leaving!” — Đứng trên bàn máy quay gào thét giữa cơn mưa Xu.',
    referenceTag: 'The Wolf of Wall Street',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalCoinsEarned >= 1_000_000_000_000,
    progress: (s) => ({
      current: s.totalCoinsEarned,
      target: 1_000_000_000_000,
    }),
  },
  {
    id: 'ref_one_does_not_simply',
    title: 'One Does Not Simply Take Zero Damage',
    description: 'Chiến thắng Kỳ hạn 52 mà KHÔNG mất một giọt Máu nào xuyên suốt cả 52 kỳ hạn.',
    quote: 'Chưa từng dính 1 sát thương máu suốt 52 kỳ — bạn né còn mượt hơn cả Neo.',
    referenceTag: 'The Lord of the Rings',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.wonRunNoDamage,
  },
  {
    id: 'ref_pokemon_all_charms',
    title: 'Gotta Catch ’Em All!',
    description: `Từng sở hữu toàn bộ ${TOTAL_CHARMS_TARGET} loại Bùa khác nhau trong trò chơi.`,
    quote: 'Bách Khoa Toàn Thư Bùa đã kín trang — bạn chính thức thành Bậc Thầy Bắt Bùa.',
    referenceTag: 'Pokémon',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.discoveredCharmIds.length >= TOTAL_CHARMS_TARGET,
    progress: (s) => ({
      current: s.discoveredCharmIds.length,
      target: TOTAL_CHARMS_TARGET,
    }),
  },
  {
    id: 'ref_god_of_war',
    title: 'God of Vaults',
    description: `Triệu hồi thành công toàn bộ ${TOTAL_DEITIES_TARGET} Vị Thần Đại Diện (bao gồm cả Thanatos-IV và Feralis-Ω).`,
    quote: `Cả ${TOTAL_DEITIES_TARGET} vị thần từ Ánh Sáng đến Tận Thế đều từng nghe lệnh gạt cần của bạn.`,
    referenceTag: 'God of War',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.awakenedDeityIds.length >= TOTAL_DEITIES_TARGET,
    progress: (s) => ({
      current: s.awakenedDeityIds.length,
      target: TOTAL_DEITIES_TARGET,
    }),
  },
  {
    id: 'ref_iron_maiden_666',
    title: 'The Number of the Beast',
    description: 'Trúng lời nguyền 6-6-6 tổng cộng 666 lần trong toàn bộ lịch sử chơi.',
    quote: 'Sáu trăm sáu mươi sáu lần 6-6-6... Tới mức này thì quỷ dữ gọi bạn bằng sư phụ.',
    referenceTag: 'Iron Maiden',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.total666Triggered >= 666,
    progress: (s) => ({ current: s.total666Triggered, target: 666 }),
  },
  {
    id: 'ref_just_one_more_turn',
    title: 'Just One More Spin...',
    description: 'Thực hiện tổng cộng 150.000 lượt quay trong sự nghiệp.',
    quote: '“Quay nốt lượt này rồi đi ngủ” — và mặt trời đã mọc lần thứ tư.',
    referenceTag: 'Civilization',
    category: 'pop_culture',
    difficulty: 'nightmare',
    check: (s) => s.totalSpins >= 150000,
    progress: (s) => ({ current: s.totalSpins, target: 150000 }),
  },
];

export const NON_META_ACHIEVEMENT_COUNT = NON_META_ACHIEVEMENTS.length;

// =========================================================================
// THÀNH TỰU CUỐI CÙNG — CHIẾN THẮNG THẬT SỰ (TRUE VICTORY 100%)
// =========================================================================
const TRUE_VICTORY_ACHIEVEMENT: AchievementDef = {
  id: 'true_victory_100',
  title: 'Chủ Nhân Đích Thực Của Hầm Cỏ Bốn Lá',
  description: `Mở khóa toàn bộ ${NON_META_ACHIEVEMENT_COUNT} thành tựu còn lại để đạt 100% và hoàn thành Chiến Thắng Thật Sự.`,
  quote: 'Bạn đã làm được điều gần như bất khả thi. Giờ hãy tắt máy, ra ngoài chạm cỏ bốn lá ngoài đời thật đi nhé!',
  referenceTag: 'True Ending · 100%',
  category: 'pop_culture',
  difficulty: 'nightmare',
  isTrueVictory: true,
  check: (_s, unlockedNonMeta) => unlockedNonMeta >= NON_META_ACHIEVEMENT_COUNT,
  progress: (_s, unlockedNonMeta) => ({
    current: unlockedNonMeta,
    target: NON_META_ACHIEVEMENT_COUNT,
  }),
};

export const ACHIEVEMENTS: AchievementDef[] = [
  ...NON_META_ACHIEVEMENTS,
  TRUE_VICTORY_ACHIEVEMENT,
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a])
);

export const ACHIEVEMENTS_STORAGE_KEY = 'ham_co_bon_la_achievements_v1';

export function createEmptyAchievementSave(): AchievementSaveState {
  return {
    version: 1,
    stats: createEmptyCareerStats(),
    unlocked: {},
    trueVictoryCelebrated: false,
  };
}

export function loadAchievementSave(): AchievementSaveState {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return createEmptyAchievementSave();
    const parsed = JSON.parse(raw) as Partial<AchievementSaveState>;
    const baseStats = createEmptyCareerStats();
    const discoveredAugmentIds = Array.isArray(parsed.stats?.discoveredAugmentIds)
      ? Array.from(new Set(parsed.stats.discoveredAugmentIds))
      : [];
    const defeatedBossIds = Array.isArray(parsed.stats?.defeatedBossIds)
      ? Array.from(new Set(parsed.stats.defeatedBossIds))
      : [];
    const encounteredAugmentIds = Array.from(
      new Set([
        ...(Array.isArray(parsed.stats?.encounteredAugmentIds)
          ? parsed.stats.encounteredAugmentIds
          : []),
        ...discoveredAugmentIds,
      ])
    );
    const encounteredBossIds = Array.from(
      new Set([
        ...(Array.isArray(parsed.stats?.encounteredBossIds)
          ? parsed.stats.encounteredBossIds
          : []),
        ...defeatedBossIds,
      ])
    );
    const mergedStats: AchievementCareerStats = {
      ...baseStats,
      ...(parsed.stats ?? {}),
      discoveredCharmIds: Array.isArray(parsed.stats?.discoveredCharmIds)
        ? Array.from(new Set(parsed.stats.discoveredCharmIds))
        : [],
      discoveredAugmentIds,
      encounteredAugmentIds,
      defeatedBossIds,
      encounteredBossIds,
      awakenedDeityIds: Array.isArray(parsed.stats?.awakenedDeityIds)
        ? Array.from(new Set(parsed.stats.awakenedDeityIds))
        : [],
      capstoneTraitIds: Array.isArray(parsed.stats?.capstoneTraitIds)
        ? Array.from(new Set(parsed.stats.capstoneTraitIds))
        : [],
      wonRunCapstoneTraitIds: Array.isArray(parsed.stats?.wonRunCapstoneTraitIds)
        ? Array.from(new Set(parsed.stats.wonRunCapstoneTraitIds))
        : [],
      beastFormsEvolved: Array.isArray(parsed.stats?.beastFormsEvolved)
        ? Array.from(new Set(parsed.stats.beastFormsEvolved))
        : [],
    };
    const unlocked: Record<string, number> = {};
    if (parsed.unlocked && typeof parsed.unlocked === 'object') {
      for (const [k, v] of Object.entries(parsed.unlocked)) {
        if (ACHIEVEMENT_MAP[k] && typeof v === 'number') {
          unlocked[k] = v;
        }
      }
    }
    return {
      version: 1,
      stats: mergedStats,
      unlocked,
      trueVictoryCelebrated: Boolean(parsed.trueVictoryCelebrated),
    };
  } catch {
    return createEmptyAchievementSave();
  }
}

export function saveAchievementSave(state: AchievementSaveState) {
  try {
    localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAchievementSave(): AchievementSaveState {
  try {
    localStorage.removeItem(ACHIEVEMENTS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return createEmptyAchievementSave();
}

/**
 * Pure, deterministic evaluator that computes all newly unlocked achievements
 * in a stable multi-pass loop (so meta-achievements like 50 and 100% True Victory
 * unlock immediately on the exact same update that fulfills them!).
 */
export function evaluateAchievementUnlocks(
  save: AchievementSaveState,
  nowMs: number = Date.now()
): {
  nextSave: AchievementSaveState;
  newlyUnlocked: AchievementDef[];
  triggeredTrueVictory: boolean;
} {
  const unlocked = { ...save.unlocked };
  const newlyUnlocked: AchievementDef[] = [];

  for (let pass = 0; pass < 3; pass++) {
    let unlockedNonMetaCount = 0;
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const a = ACHIEVEMENTS[i];
      if (!a.isTrueVictory && unlocked[a.id] !== undefined) {
        unlockedNonMetaCount += 1;
      }
    }

    let addedThisPass = 0;
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const a = ACHIEVEMENTS[i];
      if (unlocked[a.id] !== undefined) continue;
      if (a.check(save.stats, unlockedNonMetaCount)) {
        unlocked[a.id] = nowMs;
        newlyUnlocked.push(a);
        addedThisPass += 1;
        if (!a.isTrueVictory) {
          unlockedNonMetaCount += 1;
        }
      }
    }
    if (addedThisPass === 0) break;
  }

  if (newlyUnlocked.length === 0) {
    return { nextSave: save, newlyUnlocked: [], triggeredTrueVictory: false };
  }

  const triggeredTrueVictory = newlyUnlocked.some((a) => a.isTrueVictory);
  return {
    nextSave: {
      ...save,
      unlocked,
    },
    newlyUnlocked,
    triggeredTrueVictory,
  };
}
