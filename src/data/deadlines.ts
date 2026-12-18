import { AugmentTier, BossDef, DeadlineConfig, LevelConfig } from '../types/game';

/**
 * Hardcore Level 1..16 Progression Curve:
 * - Total XP needed Lv.1 -> Lv.16 = 1,472 XP (~462 passive XP across D1..D51 + ~1,010 bought XP)
 * - xpBuyCost scales cleanly with the 52-deadline debt curve so disciplined min-maxers
 *   reach Level 16 precisely in the final few deadlines (D48..D51).
 */
export const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, slots: 2, xpToNext: 4, xpBuyCost: 28, odds: { common: 76, uncommon: 24, rare: 0, epic: 0, legendary: 0 } },
  { level: 2, slots: 3, xpToNext: 8, xpBuyCost: 65, odds: { common: 58, uncommon: 32, rare: 10, epic: 0, legendary: 0 } },
  { level: 3, slots: 4, xpToNext: 14, xpBuyCost: 160, odds: { common: 42, uncommon: 36, rare: 22, epic: 0, legendary: 0 } },
  { level: 4, slots: 5, xpToNext: 22, xpBuyCost: 480, odds: { common: 28, uncommon: 32, rare: 28, epic: 12, legendary: 0 } },
  { level: 5, slots: 6, xpToNext: 32, xpBuyCost: 1600, odds: { common: 22, uncommon: 28, rare: 35, epic: 15, legendary: 0 } },
  { level: 6, slots: 7, xpToNext: 44, xpBuyCost: 7500, odds: { common: 17, uncommon: 25, rare: 39, epic: 18, legendary: 1 } },
  { level: 7, slots: 8, xpToNext: 58, xpBuyCost: 35000, odds: { common: 13, uncommon: 23, rare: 42, epic: 20, legendary: 2 } },
  { level: 8, slots: 9, xpToNext: 74, xpBuyCost: 160000, odds: { common: 11, uncommon: 20, rare: 44, epic: 22, legendary: 3 } },
  { level: 9, slots: 10, xpToNext: 92, xpBuyCost: 750000, odds: { common: 10, uncommon: 18, rare: 44, epic: 24, legendary: 4 } },
  { level: 10, slots: 11, xpToNext: 112, xpBuyCost: 3200000, odds: { common: 9, uncommon: 16, rare: 44, epic: 26, legendary: 5 } },
  { level: 11, slots: 12, xpToNext: 136, xpBuyCost: 12000000, odds: { common: 8, uncommon: 14, rare: 43, epic: 29, legendary: 6 } },
  { level: 12, slots: 13, xpToNext: 164, xpBuyCost: 32000000, odds: { common: 6, uncommon: 14, rare: 42, epic: 30, legendary: 8 } },
  { level: 13, slots: 14, xpToNext: 196, xpBuyCost: 65000000, odds: { common: 5, uncommon: 12, rare: 41, epic: 32, legendary: 10 } },
  { level: 14, slots: 15, xpToNext: 236, xpBuyCost: 115000000, odds: { common: 4, uncommon: 10, rare: 39, epic: 34, legendary: 13 } },
  { level: 15, slots: 16, xpToNext: 280, xpBuyCost: 185000000, odds: { common: 3, uncommon: 9, rare: 36, epic: 36, legendary: 16 } },
  { level: 16, slots: 17, xpToNext: 0, xpBuyCost: 0, odds: { common: 2, uncommon: 8, rare: 34, epic: 36, legendary: 20 } },
];

export const MAX_LEVEL = LEVEL_CONFIGS.length;

export const BOSS_LIST: BossDef[] = [
  // ACT I: HẦM NGOẠI VI (Boss 1-6 · Deadlines 3-8)
  {
    index: 1,
    id: 'boss_01_tax_warden',
    name: 'Quản Ngục Thuế Má',
    title: 'Boss 1/50 · Kỳ Hạn 3',
    deadline: 3,
    modifierType: 'tax',
    modifierPower: 0.15,
    mechanicSummary: 'Đánh thuế 15% tiền thưởng mọi lượt quay trong kỳ hạn này.',
    rewardTickets: 1,
    rewardXp: 2,
    accentHex: '#F59E0B',
  },
  {
    index: 2,
    id: 'boss_02_rust_locksmith',
    name: 'Thợ Khóa Rỉ Sét',
    title: 'Boss 2/50 · Kỳ Hạn 4',
    deadline: 4,
    modifierType: 'lock_cells',
    modifierPower: 1,
    mechanicSummary: 'Mỗi lượt quay khóa ngẫu nhiên 1 ô thành Ô Xích Sắt không thể ghép mẫu hình.',
    rewardTickets: 1,
    rewardXp: 2,
    accentHex: '#94A3B8',
  },
  {
    index: 3,
    id: 'boss_03_blight_orchardist',
    name: 'Kẻ Đốt Vườn Quả',
    title: 'Boss 3/50 · Kỳ Hạn 5',
    deadline: 5,
    modifierType: 'fruit_nerf',
    modifierPower: 0.3,
    mechanicSummary: 'Giảm 30% giá trị cơ bản của Chanh, Anh Đào và Cỏ 4 Lá trong kỳ hạn này.',
    rewardTickets: 1,
    rewardXp: 2,
    accentHex: '#84CC16',
  },
  {
    index: 4,
    id: 'boss_04_luck_leech',
    name: 'Đỉa Hút Vận May',
    title: 'Boss 4/50 · Kỳ Hạn 6',
    deadline: 6,
    modifierType: 'luck_drain',
    modifierPower: 14,
    mechanicSummary: 'Hút mất 14 điểm May Mắn của bạn trong suốt kỳ hạn.',
    rewardTickets: 1,
    rewardXp: 3,
    accentHex: '#22C55E',
  },
  {
    index: 5,
    id: 'boss_05_drought_broker',
    name: 'Trùm Cho Vay Khô Hạn',
    title: 'Boss 5/50 · Kỳ Hạn 7',
    deadline: 7,
    modifierType: 'interest_freeze',
    modifierPower: 1,
    mechanicSummary: 'Đóng băng hoàn toàn tiền lãi suất cuối hiệp trong kỳ hạn này.',
    rewardTickets: 2,
    rewardXp: 3,
    accentHex: '#14B8A6',
  },
  {
    index: 6,
    id: 'boss_06_iron_locksmith',
    name: 'Gã Thợ Khóa Sắt',
    title: 'Boss 6/50 · Kỳ Hạn 8',
    deadline: 8,
    modifierType: 'lock_cells',
    modifierPower: 2,
    mechanicSummary: 'Khóa ngẫu nhiên 2 ô thành Ô Xích Sắt ở mỗi lượt quay.',
    rewardTickets: 2,
    rewardXp: 3,
    accentHex: '#CBD5E1',
  },

  // ACT II: KHO BẠC SẮT (Boss 7-12 · Deadlines 9-14)
  {
    index: 7,
    id: 'boss_07_pattern_devourer',
    name: 'Kẻ Ăn Hình Học',
    title: 'Boss 7/50 · Kỳ Hạn 9',
    deadline: 9,
    modifierType: 'disable_basic_patterns',
    modifierPower: 1,
    mechanicSummary: 'Vô hiệu hóa hoàn toàn Ngang-3 và Dọc-3. Chỉ tính thưởng từ Chéo-3 và các mẫu hình lớn hơn.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#A855F7',
  },
  {
    index: 8,
    id: 'boss_08_six_whisperer',
    name: 'Kẻ Thì Thầm Số 6',
    title: 'Boss 8/50 · Kỳ Hạn 10',
    deadline: 10,
    modifierType: 'six_surge',
    modifierPower: 3.0,
    mechanicSummary: 'Mở khóa Số 6 (gốc 2.0% từ Kỳ hạn 10) và tăng thêm +3.0% tỉ lệ Số 6 tại 3 ô giữa.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#F43F5E',
  },
  {
    index: 9,
    id: 'boss_09_gilded_auditor',
    name: 'Kiểm Toán Hoàng Kim',
    title: 'Boss 9/50 · Kỳ Hạn 11',
    deadline: 11,
    modifierType: 'treasure_nerf',
    modifierPower: 0.3,
    mechanicSummary: 'Giảm 30% giá trị cơ bản của Chuông, Kim Cương, Rương và Số 7.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#EAB308',
  },
  {
    index: 10,
    id: 'boss_10_wire_cutter',
    name: 'Kẻ Cắt Dây Nút Đỏ',
    title: 'Boss 10/50 · Kỳ Hạn 12',
    deadline: 12,
    modifierType: 'red_button_seal',
    modifierPower: 1,
    mechanicSummary: 'Phong ấn hoàn toàn Nút Đỏ — không thể kích hoạt Bùa Nút Đỏ trong kỳ hạn này.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#EF4444',
  },
  {
    index: 11,
    id: 'boss_11_column_jailer',
    name: 'Cai Ngục Cột Giữa',
    title: 'Boss 11/50 · Kỳ Hạn 13',
    deadline: 13,
    modifierType: 'col_lock',
    modifierPower: 2,
    mechanicSummary: 'Khóa cứng ô trên & dưới của cột giữa (hàng 1 & 3, cột 3) mỗi lượt quay.',
    rewardTickets: 2,
    rewardXp: 4,
    accentHex: '#64748B',
  },
  {
    index: 12,
    id: 'boss_12_crimson_collector',
    name: 'Kẻ Thu Nợ Huyết Sắc',
    title: 'Boss 12/50 · Kỳ Hạn 14',
    deadline: 14,
    modifierType: 'tax',
    modifierPower: 0.22,
    mechanicSummary: 'Thu thẳng 22% thuế trên mọi khoản tiền thưởng quay được.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#DC2626',
  },

  // ACT III: MÊ CUNG HÌNH HỌC (Boss 13-18 · Deadlines 15-20)
  {
    index: 13,
    id: 'boss_13_six_herald',
    name: 'Sứ Giả Tam Lục',
    title: 'Boss 13/50 · Kỳ Hạn 15',
    deadline: 15,
    modifierType: 'six_surge',
    modifierPower: 4.5,
    mechanicSummary: 'Tăng mạnh +4.5% tỉ lệ xuất hiện Số 6 tại 3 ô giữa mỗi lượt quay.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#E11D48',
  },
  {
    index: 14,
    id: 'boss_14_symbol_suppressor',
    name: 'Cỗ Máy Nghiền Ký Hiệu',
    title: 'Boss 14/50 · Kỳ Hạn 16',
    deadline: 16,
    modifierType: 'symbol_mult_nerf',
    modifierPower: 0.25,
    mechanicSummary: 'Cắt giảm 25% tổng Hệ số Ký hiệu của bạn trong kỳ hạn này.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#F97316',
  },
  {
    index: 15,
    id: 'boss_15_shackle_master',
    name: 'Bậc Thầy Xiềng Xích',
    title: 'Boss 15/50 · Kỳ Hạn 17',
    deadline: 17,
    modifierType: 'lock_cells',
    modifierPower: 3,
    mechanicSummary: 'Khóa ngẫu nhiên tới 3 ô trên bảng 3×5 mỗi lượt quay.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#94A3B8',
  },
  {
    index: 16,
    id: 'boss_16_geometry_censor',
    name: 'Quan Kiểm Duyệt Hình Học',
    title: 'Boss 16/50 · Kỳ Hạn 18',
    deadline: 18,
    modifierType: 'pattern_mult_cap',
    modifierPower: 0.28,
    mechanicSummary: 'Giảm 28% tổng Hệ số Mẫu hình trong suốt kỳ hạn.',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#38BDF8',
  },
  {
    index: 17,
    id: 'boss_17_edge_warden',
    name: 'Kẻ Gác Biên Giới',
    title: 'Boss 17/50 · Kỳ Hạn 19',
    deadline: 19,
    modifierType: 'row_lock',
    modifierPower: 2,
    mechanicSummary: 'Khóa 2 góc đối diện của bảng 3×5 ở mỗi lượt quay (phá Khung Viền & Jackpot).',
    rewardTickets: 3,
    rewardXp: 5,
    accentHex: '#818CF8',
  },
  {
    index: 18,
    id: 'boss_18_hex_taxman',
    name: 'Pháp Sư Thuế Lục Ấn',
    title: 'Boss 18/50 · Kỳ Hạn 20',
    deadline: 20,
    modifierType: 'six_tax_combo',
    modifierPower: 1,
    mechanicSummary: 'Vừa tăng +3.5% tỉ lệ Số 6, vừa thu thêm 16% thuế mỗi lượt quay.',
    rewardTickets: 3,
    rewardXp: 6,
    accentHex: '#F43F5E',
  },

  // ACT IV: TẾ ĐÀN TAM LỤC (Boss 19-24 · Deadlines 21-26)
  {
    index: 19,
    id: 'boss_19_void_eater',
    name: 'Hư Không Nuốt Đường',
    title: 'Boss 19/50 · Kỳ Hạn 21',
    deadline: 21,
    modifierType: 'disable_basic_patterns',
    modifierPower: 2,
    mechanicSummary: 'Vô hiệu hóa Ngang-3, Dọc-3 và Chéo-3. Chỉ tính thưởng mẫu hình từ 4 ô trở lên.',
    rewardTickets: 3,
    rewardXp: 6,
    accentHex: '#C084FC',
  },
  {
    index: 20,
    id: 'boss_20_eclipse_leech',
    name: 'Nhật Thực Đoạt Mệnh',
    title: 'Boss 20/50 · Kỳ Hạn 22',
    deadline: 22,
    modifierType: 'luck_drain',
    modifierPower: 28,
    mechanicSummary: 'Hút mất 28 điểm May Mắn của bạn suốt cả kỳ hạn.',
    rewardTickets: 3,
    rewardXp: 6,
    accentHex: '#6366F1',
  },
  {
    index: 21,
    id: 'boss_21_rot_harvest',
    name: 'Bóng Ma Mùa Úng',
    title: 'Boss 21/50 · Kỳ Hạn 23',
    deadline: 23,
    modifierType: 'fruit_nerf',
    modifierPower: 0.2,
    mechanicSummary: 'Giảm 20% giá trị toàn bộ ký hiệu Trái Cây trong kỳ hạn này.',
    rewardTickets: 4,
    rewardXp: 6,
    accentHex: '#4ADE80',
  },
  {
    index: 22,
    id: 'boss_22_vault_embezzler',
    name: 'Kẻ Tham Ô Kho Báu',
    title: 'Boss 22/50 · Kỳ Hạn 24',
    deadline: 24,
    modifierType: 'treasure_nerf',
    modifierPower: 0.25,
    mechanicSummary: 'Giảm 25% giá trị của Chuông, Kim Cương, Rương và Số 7.',
    rewardTickets: 4,
    rewardXp: 6,
    accentHex: '#FBBF24',
  },
  {
    index: 23,
    id: 'boss_23_infernal_caller',
    name: 'Tế Tư Địa Ngục 666',
    title: 'Boss 23/50 · Kỳ Hạn 25',
    deadline: 25,
    modifierType: 'six_surge',
    modifierPower: 7.0,
    mechanicSummary: 'Bão Số 6: Tăng tới +7.0% tỉ lệ xuất hiện Số 6 tại 3 ô giữa.',
    rewardTickets: 4,
    rewardXp: 7,
    accentHex: '#E11D48',
  },
  {
    index: 24,
    id: 'boss_24_clock_breaker',
    name: 'Kẻ Đập Vỡ Đồng Hồ',
    title: 'Boss 24/50 · Kỳ Hạn 26',
    deadline: 26,
    modifierType: 'red_button_seal',
    modifierPower: 2,
    mechanicSummary: 'Phong ấn Nút Đỏ và đóng băng tiền lãi cuối hiệp suốt kỳ hạn.',
    rewardTickets: 4,
    rewardXp: 7,
    accentHex: '#FB923C',
  },

  // ACT V: NGAI VÀNG HỐ CỎ (Boss 25-30 · Deadlines 27-32)
  {
    index: 25,
    id: 'boss_25_tyrant_collector',
    name: 'Bạo Quan Tận Thu',
    title: 'Boss 25/50 · Kỳ Hạn 27',
    deadline: 27,
    modifierType: 'tax',
    modifierPower: 0.3,
    mechanicSummary: 'Đánh thuế tàn khốc 30% tổng tiền thưởng mỗi lượt quay.',
    rewardTickets: 4,
    rewardXp: 7,
    accentHex: '#EF4444',
  },
  {
    index: 26,
    id: 'boss_26_iron_fortress',
    name: 'Pháo Đài Xích Sắt',
    title: 'Boss 26/50 · Kỳ Hạn 28',
    deadline: 28,
    modifierType: 'lock_cells',
    modifierPower: 4,
    mechanicSummary: 'Khóa cứng cả 4 góc của máy quay 3×5 ở mỗi lượt quay (phong ấn Khung Viền & Jackpot).',
    rewardTickets: 4,
    rewardXp: 8,
    accentHex: '#CBD5E1',
  },
  {
    index: 27,
    id: 'boss_27_null_architect',
    name: 'Kiến Trúc Sư Hư Vô',
    title: 'Boss 27/50 · Kỳ Hạn 29',
    deadline: 29,
    modifierType: 'pattern_mult_cap',
    modifierPower: 0.36,
    mechanicSummary: 'Cắt giảm 36% tổng Hệ số Mẫu hình của toàn bộ đội hình.',
    rewardTickets: 4,
    rewardXp: 8,
    accentHex: '#38BDF8',
  },
  {
    index: 28,
    id: 'boss_28_symbol_executioner',
    name: 'Đao Phủ Ký Hiệu',
    title: 'Boss 28/50 · Kỳ Hạn 30',
    deadline: 30,
    modifierType: 'symbol_mult_nerf',
    modifierPower: 0.35,
    mechanicSummary: 'Cắt giảm 35% tổng Hệ số Ký hiệu của toàn bộ đội hình.',
    rewardTickets: 5,
    rewardXp: 8,
    accentHex: '#F97316',
  },
  {
    index: 29,
    id: 'boss_29_archon_of_six',
    name: 'Đại Chấp Chính 666',
    title: 'Boss 29/50 · Kỳ Hạn 31',
    deadline: 31,
    modifierType: 'six_tax_combo',
    modifierPower: 2,
    mechanicSummary: 'Cơn ác mộng tiền chung kết: +8.5% tỉ lệ Số 6 & thu 22% thuế mỗi lượt quay.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#F43F5E',
  },
  {
    index: 30,
    id: 'boss_30_clover_sovereign',
    name: 'Bạo Chúa Hố Cỏ Tối Thượng',
    title: 'Boss 30/50 · Kỳ Hạn 32',
    deadline: 32,
    modifierType: 'rotating_sovereign',
    modifierPower: 1,
    mechanicSummary:
      'Xoay vòng lời nguyền: Hiệp 1 khóa 2 ô và +5% Số 6 · Hiệp 2 giảm 25% Hệ số Ký hiệu và vô hiệu Ngang-3/Dọc-3 · Hiệp 3 thu 25% thuế nhưng nhân 1.5× mọi mẫu hình từ 4 ô trở lên.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#DC2626',
  },

  // ACT VI: HẦM CỔ CƠ KHÍ (Boss 31-37 · Deadlines 33-39)
  {
    index: 31,
    id: 'boss_31_golden_scales',
    name: 'Kẻ Cân Đĩa Vàng',
    title: 'Boss 31/50 · Kỳ Hạn 33',
    deadline: 33,
    modifierType: 'golden_gambit',
    modifierPower: 1,
    mechanicSummary:
      'Khế Ước Mạo Hiểm: Mẫu 3 ô giảm 35% thưởng, nhưng mọi Mẫu ≥ 4 ô & Đại Hình được thưởng thêm +35%.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#F59E0B',
  },
  {
    index: 32,
    id: 'boss_32_silver_dice_lord',
    name: 'Chúa Tể Xúc Xắc Bạc',
    title: 'Boss 32/50 · Kỳ Hạn 34',
    deadline: 34,
    modifierType: 'dice_chaos',
    modifierPower: 1,
    mechanicSummary:
      'Mỗi lượt quay tung Xúc Xắc Boss (1–6): ra 1–2 giảm 15% thưởng, 3–4 bình thường, ra 5–6 thưởng bùng nổ ×1.35.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#A855F7',
  },
  {
    index: 33,
    id: 'boss_33_chain_weaver',
    name: 'Thợ Rèn Xích Chuyển Động',
    title: 'Boss 33/50 · Kỳ Hạn 35',
    deadline: 35,
    modifierType: 'moving_chains',
    modifierPower: 1,
    mechanicSummary:
      'Xiềng xích xoay nhịp dễ đoán: Hiệp 1 khóa Cột 1 · Hiệp 2 khóa Cột 5 · Hiệp 3 khóa 2 ô đầu-cuối Cột giữa.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#94A3B8',
  },
  {
    index: 34,
    id: 'boss_34_orchard_mirror',
    name: 'Thẩm Phán Gương Trái Cây',
    title: 'Boss 34/50 · Kỳ Hạn 36',
    deadline: 36,
    modifierType: 'mirror_tax',
    modifierPower: 1,
    mechanicSummary:
      'Lệch cân Trái Cây – Kho Báu: Ký hiệu Trái Cây giảm 18% giá trị, nhưng toàn bộ Kho Báu được tăng +25% giá trị.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#10B981',
  },
  {
    index: 35,
    id: 'boss_35_lemon_mirage',
    name: 'Kẻ Đúc Chanh Ảo Ảnh',
    title: 'Boss 35/50 · Kỳ Hạn 37',
    deadline: 37,
    modifierType: 'phantom_reel',
    modifierPower: 1,
    mechanicSummary:
      'Trộn thêm +25 trọng số Chanh vào bảng quay, nhưng mỗi lượt quay trúng mẫu hình Chanh được thưởng thêm +30% tổng tiền.',
    rewardTickets: 5,
    rewardXp: 9,
    accentHex: '#FACC15',
  },
  {
    index: 36,
    id: 'boss_36_hex_bounty_hunter',
    name: 'Thợ Săn Tiền Thưởng 666',
    title: 'Boss 36/50 · Kỳ Hạn 38',
    deadline: 38,
    modifierType: 'crimson_bounty',
    modifierPower: 1,
    mechanicSummary:
      'Tăng +4.0% tỉ lệ Số 6, nhưng mỗi Số 6 lẻ hoặc Số 6 bị chặn sẽ thưởng thêm +25% tiền thưởng cho lượt quay đó.',
    rewardTickets: 5,
    rewardXp: 10,
    accentHex: '#FB7185',
  },
  {
    index: 37,
    id: 'boss_37_pulse_automaton',
    name: 'Lõi Xung Nhịp Động',
    title: 'Boss 37/50 · Kỳ Hạn 39',
    deadline: 39,
    modifierType: 'overload_pulse',
    modifierPower: 1,
    mechanicSummary:
      'Xung nhịp 3 Hiệp: Hiệp 1 giảm 15% Hệ số Ký hiệu · Hiệp 2 tặng +12 May Mắn · Hiệp 3 tăng +40% Hệ số Mẫu hình nhưng thu 15% thuế.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#06B6D4',
  },

  // ACT VII: THÁNH ĐƯỜNG BÓNG ĐÊM (Boss 38-44 · Deadlines 40-46)
  {
    index: 38,
    id: 'boss_38_treasure_mirror',
    name: 'Thẩm Phán Gương Kho Báu',
    title: 'Boss 38/50 · Kỳ Hạn 40',
    deadline: 40,
    modifierType: 'mirror_tax',
    modifierPower: 2,
    mechanicSummary:
      'Gương Nghịch Đảo: Ký hiệu Kho Báu giảm 18% giá trị, nhưng toàn bộ Trái Cây được tăng +25% giá trị gốc.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#EAB308',
  },
  {
    index: 39,
    id: 'boss_39_phantom_pillars',
    name: 'Bóng Ma Cột Xoay',
    title: 'Boss 39/50 · Kỳ Hạn 41',
    deadline: 41,
    modifierType: 'moving_chains',
    modifierPower: 2,
    mechanicSummary:
      'Cột bóng ma dịch chuyển theo hiệp: Hiệp 1 khóa Cột 2 · Hiệp 2 khóa Cột 4 · Hiệp 3 khóa 2 góc đối diện.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#818CF8',
  },
  {
    index: 40,
    id: 'boss_40_velvet_croupier',
    name: 'Nữ Hoàng Sòng Bạc Ngầm',
    title: 'Boss 40/50 · Kỳ Hạn 42',
    deadline: 42,
    modifierType: 'dice_chaos',
    modifierPower: 2,
    mechanicSummary:
      'Ván cược hoàng gia mỗi lượt: Xúc Xắc Boss ra 1–2 giảm 20% thưởng, 3–4 bình thường, ra 5–6 thưởng cực đại ×1.50.',
    rewardTickets: 6,
    rewardXp: 10,
    accentHex: '#EC4899',
  },
  {
    index: 41,
    id: 'boss_41_sacred_balancer',
    name: 'Kẻ Cân Thánh Hình',
    title: 'Boss 41/50 · Kỳ Hạn 43',
    deadline: 43,
    modifierType: 'golden_gambit',
    modifierPower: 2,
    mechanicSummary:
      'Khế Ước Đại Hình: Mẫu 3 ô giảm 40% thưởng, nhưng mọi Mẫu ≥ 4 ô, Đại Hình & Jackpot tăng mạnh +45%.',
    rewardTickets: 6,
    rewardXp: 11,
    accentHex: '#38BDF8',
  },
  {
    index: 42,
    id: 'boss_42_scarlet_cantor',
    name: 'Đạo Sĩ Ấn Chú Đỏ',
    title: 'Boss 42/50 · Kỳ Hạn 44',
    deadline: 44,
    modifierType: 'crimson_bounty',
    modifierPower: 2,
    mechanicSummary:
      'Tăng +5.5% tỉ lệ Số 6 tại 3 ô giữa, nhưng mỗi Số 6 lẻ hoặc bị chặn sẽ thưởng thêm +35% tổng tiền lượt quay.',
    rewardTickets: 6,
    rewardXp: 11,
    accentHex: '#F43F5E',
  },
  {
    index: 43,
    id: 'boss_43_chrono_resonator',
    name: 'Cỗ Máy Cộng Hưởng Nhịp',
    title: 'Boss 43/50 · Kỳ Hạn 45',
    deadline: 45,
    modifierType: 'overload_pulse',
    modifierPower: 2,
    mechanicSummary:
      'Xung nhịp cao áp: Hiệp 1 giảm 20% Hệ số Mẫu hình · Hiệp 2 tặng +16 May Mắn · Hiệp 3 tăng +50% Hệ số Ký hiệu nhưng thu 18% thuế.',
    rewardTickets: 6,
    rewardXp: 11,
    accentHex: '#2DD4BF',
  },
  {
    index: 44,
    id: 'boss_44_cherry_alchemist',
    name: 'Nhà Giả Kim Hư Ảnh',
    title: 'Boss 44/50 · Kỳ Hạn 46',
    deadline: 46,
    modifierType: 'phantom_reel',
    modifierPower: 2,
    mechanicSummary:
      'Trộn thêm +30 trọng số Anh Đào vào bảng quay, nhưng mỗi lượt quay trúng mẫu hình Anh Đào được thưởng thêm +40% tổng tiền.',
    rewardTickets: 7,
    rewardXp: 11,
    accentHex: '#FB7185',
  },

  // ACT VIII: ĐỈNH CAO VỰC THẲM (Boss 45-50 · Deadlines 47-52)
  {
    index: 45,
    id: 'boss_45_obsidian_inquisitor',
    name: 'Quan Tòa Thuế Hắc Diện',
    title: 'Boss 45/50 · Kỳ Hạn 47',
    deadline: 47,
    modifierType: 'tax',
    modifierPower: 0.28,
    mechanicSummary:
      'Đánh thuế thẳng 28% trên mọi lượt quay nhưng không khóa bất kỳ ô nào — thử thách thuần sức mạnh đội hình.',
    rewardTickets: 7,
    rewardXp: 12,
    accentHex: '#EF4444',
  },
  {
    index: 46,
    id: 'boss_46_iron_cross_warden',
    name: 'Hộ Vệ Thập Tự Sắt',
    title: 'Boss 46/50 · Kỳ Hạn 48',
    deadline: 48,
    modifierType: 'lock_cells',
    modifierPower: 3,
    mechanicSummary:
      'Khóa ngẫu nhiên 3 ô trên bảng 3×5 mỗi lượt quay (có thể phá bằng Vũ Khí Phá Boss / Thần Kraken).',
    rewardTickets: 7,
    rewardXp: 12,
    accentHex: '#CBD5E1',
  },
  {
    index: 47,
    id: 'boss_47_bloodmoon_knight',
    name: 'Kỵ Sĩ Tam Lục Huyết Nguyệt',
    title: 'Boss 47/50 · Kỳ Hạn 49',
    deadline: 49,
    modifierType: 'crimson_bounty',
    modifierPower: 3,
    mechanicSummary:
      'Trăng Máu rực cháy: +6.5% tỉ lệ Số 6, nhưng mỗi Số 6 lẻ hoặc bị chặn thưởng cực lớn +45% tổng tiền lượt quay.',
    rewardTickets: 7,
    rewardXp: 12,
    accentHex: '#E11D48',
  },
  {
    index: 48,
    id: 'boss_48_grand_arbiter',
    name: 'Kiến Trúc Sư Đại Cân Bằng',
    title: 'Boss 48/50 · Kỳ Hạn 50',
    deadline: 50,
    modifierType: 'golden_gambit',
    modifierPower: 3,
    mechanicSummary:
      'Thử thách Đại Hình: Mẫu 3 ô giảm 45% thưởng, nhưng mọi Mẫu ≥ 4 ô, Đại Hình & Jackpot tăng vọt +55% thưởng.',
    rewardTickets: 8,
    rewardXp: 13,
    accentHex: '#A78BFA',
  },
  {
    index: 49,
    id: 'boss_49_abyss_gambler',
    name: 'Sứ Giả Vực Thẳm Vĩnh Cửu',
    title: 'Boss 49/50 · Kỳ Hạn 51',
    deadline: 51,
    modifierType: 'dice_chaos',
    modifierPower: 3,
    mechanicSummary:
      'Xúc Xắc Vực Thẳm mỗi lượt: ra 1–2 giảm 22% thưởng, 3–4 tăng nhẹ ×1.05, ra 5–6 bùng nổ ×1.65 thưởng.',
    rewardTickets: 8,
    rewardXp: 13,
    accentHex: '#F97316',
  },
  {
    index: 50,
    id: 'boss_50_abyss_emperor',
    name: 'Đế Vương Hố Sâu Vĩnh Hằng',
    title: 'Boss Chung Kết 50/50 · Kỳ Hạn 52',
    deadline: 52,
    modifierType: 'eclipse_sovereign',
    modifierPower: 1,
    mechanicSummary:
      'Nhật Thực 3 Hiệp: Hiệp 1 khóa 2 góc, +4% Số 6 nhưng mẫu hình từ 4 ô trở lên nhân ×1.25 · Hiệp 2 giảm 20% Ký hiệu & Mẫu hình nhưng +20 May Mắn · Hiệp 3 thu 20% thuế nhưng nhân ×1.60 mọi mẫu hình từ 4 ô trở lên và JACKPOT.',
    rewardTickets: 10,
    rewardXp: 15,
    accentHex: '#DC2626',
  },
];

export const TOTAL_BOSSES = BOSS_LIST.length;
export const FINAL_CAMPAIGN_DEADLINE = BOSS_LIST[BOSS_LIST.length - 1].deadline;

export const BOSS_BY_DEADLINE: Record<number, BossDef> = Object.fromEntries(
  BOSS_LIST.map((b) => [b.deadline, b])
);

const AUGMENT_DEADLINES = new Set([2, 5, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48]);

export function getAugmentTierForDeadline(deadlineCleared: number): AugmentTier {
  if (deadlineCleared <= 8) return 'silver';
  if (deadlineCleared <= 20) return 'gold';
  return 'prismatic';
}

/**
 * Hand-Calibrated Hardcore Debt Curve across all 52 Campaign Deadlines:
 * - Every deadline has real weight; a single sloppy economic mistake cascades into HP loss.
 * - Calibrated tightly against the unified 23-trait endgame ceiling (~6B–11B over 3 rounds at D52),
 *   making Boss #50 (7.0B) clearable by every min-maxed build with just enough margin.
 */
const DEBT_TABLE: number[] = [
  115,            // D1  (Setup)
  260,            // D2  (Setup -> Aug #1 Silver)
  560,            // D3  (Boss 1)
  1200,           // D4  (Boss 2)
  2500,           // D5  (Boss 3 -> Aug #2 Silver)
  5400,           // D6  (Boss 4)
  11500,          // D7  (Boss 5)
  24000,          // D8  (Boss 6 -> Aug #3 Silver)
  48000,          // D9  (Boss 7)
  95000,          // D10 (Boss 8 — 6-6-6 Unlock!)
  175000,         // D11 (Boss 9)
  320000,         // D12 (Boss 10 -> Aug #4 Gold)
  600000,         // D13 (Boss 11)
  1100000,        // D14 (Boss 12)
  1950000,        // D15 (Boss 13)
  3400000,        // D16 (Boss 14 -> Aug #5 Gold)
  5800000,        // D17 (Boss 15)
  9500000,        // D18 (Boss 16)
  15500000,       // D19 (Boss 17)
  25000000,       // D20 (Boss 18 -> Aug #6 Gold)
  39000000,       // D21 (Boss 19)
  60000000,       // D22 (Boss 20)
  90000000,       // D23 (Boss 21)
  135000000,      // D24 (Boss 22 -> Aug #7 Prismatic)
  200000000,      // D25 (Boss 23 — Beast Lv.10 window opens)
  290000000,      // D26 (Boss 24)
  410000000,      // D27 (Boss 25)
  560000000,      // D28 (Boss 26 -> Aug #8 Prismatic)
  740000000,      // D29 (Boss 27)
  960000000,      // D30 (Boss 28)
  1220000000,     // D31 (Boss 29)
  1550000000,     // D32 (Boss 30 -> Aug #9 Prismatic — Deity window opens)
  1720000000,     // D33 (Boss 31)
  1900000000,     // D34 (Boss 32)
  2100000000,     // D35 (Boss 33)
  2320000000,     // D36 (Boss 34 -> Aug #10 Prismatic)
  2550000000,     // D37 (Boss 35)
  2800000000,     // D38 (Boss 36)
  3050000000,     // D39 (Boss 37)
  3320000000,     // D40 (Boss 38 -> Aug #11 Prismatic)
  3600000000,     // D41 (Boss 39)
  3880000000,     // D42 (Boss 40)
  4160000000,     // D43 (Boss 41)
  4450000000,     // D44 (Boss 42 -> Aug #12 Prismatic)
  4750000000,     // D45 (Boss 43)
  5050000000,     // D46 (Boss 44)
  5350000000,     // D47 (Boss 45)
  5650000000,     // D48 (Boss 46 -> Aug #13 Prismatic)
  5950000000,     // D49 (Boss 47)
  6250000000,     // D50 (Boss 48)
  6550000000,     // D51 (Boss 49)
  7000000000,     // D52 (Boss 50 — Final Boss!)
];

/**
 * Per-spin base unit cost across all 52 Deadlines:
 * cost3Spins = unit * 3 (~3.7% of Debt), cost7Spins = unit * 7 (~8.7% of Debt).
 */
const SPIN_UNIT_COST_TABLE: number[] = [
  1.5,            // D1  (5 / 11)
  3.0,            // D2  (9 / 21)
  6.5,            // D3  (20 / 46)
  14,             // D4  (42 / 98)
  30,             // D5  (90 / 210)
  65,             // D6  (195 / 455)
  140,            // D7  (420 / 980)
  290,            // D8  (870 / 2,030)
  580,            // D9
  1150,           // D10
  2100,           // D11
  3900,           // D12
  7200,           // D13
  13500,          // D14
  24000,          // D15
  42000,          // D16
  72000,          // D17
  118000,         // D18
  195000,         // D19
  310000,         // D20
  480000,         // D21
  740000,         // D22
  1100000,        // D23
  1650000,        // D24
  2450000,        // D25
  3600000,        // D26
  5100000,        // D27
  7000000,        // D28
  9200000,        // D29
  12000000,       // D30
  15200000,       // D31
  19200000,       // D32
  21500000,       // D33
  23800000,       // D34
  26200000,       // D35
  29000000,       // D36
  31800000,       // D37
  35000000,       // D38
  38000000,       // D39
  41500000,       // D40
  45000000,       // D41
  48500000,       // D42
  52000000,       // D43
  55600000,       // D44
  59400000,       // D45
  63000000,       // D46
  66800000,       // D47
  70600000,       // D48
  74400000,       // D49
  78000000,       // D50
  82000000,       // D51
  88000000,       // D52
];

export function getBaseSixChance(deadline: number): number {
  if (deadline < 10) return 0;
  const raw = 2.0 + (deadline - 10) * 0.45;
  return Math.round(Math.min(14.0, raw) * 100) / 100;
}

export function getDeadlineConfig(deadline: number): DeadlineConfig {
  let debt: number;
  let unitSpinCost: number;
  if (deadline <= DEBT_TABLE.length) {
    debt = DEBT_TABLE[Math.max(0, deadline - 1)];
    unitSpinCost = SPIN_UNIT_COST_TABLE[Math.max(0, deadline - 1)];
  } else {
    const extra = deadline - DEBT_TABLE.length;
    const baseD52 = DEBT_TABLE[DEBT_TABLE.length - 1];
    const baseSpinD52 = SPIN_UNIT_COST_TABLE[SPIN_UNIT_COST_TABLE.length - 1];
    debt = Math.round((baseD52 * Math.pow(1.15, extra)) / 100000) * 100000;
    unitSpinCost = Math.max(
      baseSpinD52,
      Math.round((baseSpinD52 * Math.pow(1.15, extra)) / 10000) * 10000
    );
  }

  const cost3Spins = Math.round(unitSpinCost * 3);
  const cost7Spins = Math.round(unitSpinCost * 7);

  const boss: BossDef | null = BOSS_BY_DEADLINE[deadline] ?? null;
  const grantAugmentAfter = AUGMENT_DEADLINES.has(deadline);

  return {
    deadline,
    debt,
    cost3Spins,
    cost7Spins,
    boss,
    grantAugmentAfter,
    baseSixChance: getBaseSixChance(deadline),
  };
}

export function getLevelConfig(level: number): LevelConfig {
  const idx = Math.max(0, Math.min(LEVEL_CONFIGS.length - 1, level - 1));
  return LEVEL_CONFIGS[idx];
}

/**
 * Early payoff Ticket reward (requires >= 1 round played in the deadline):
 * High-risk high-reward: clearing debt in Round 1 skips 2 rounds of Beast/Deity/Tribute farming,
 * so it grants +7T (+10% Vault Cap); Round 2 grants +3T (+5% Vault Cap); Round 3 grants 0T.
 */
export function getEarlyPayoffTicketReward(
  roundsUsed: number,
  extraBonus: number
): number {
  if (roundsUsed <= 0) return 0;
  const remainingRounds = Math.max(0, 3 - roundsUsed);
  if (remainingRounds <= 0) return 0;
  const base = remainingRounds >= 2 ? 7 : 3;
  return base + extraBonus;
}
