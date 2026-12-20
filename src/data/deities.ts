import { ActiveTraitState, DeityDef, DeityProgress, TraitId } from '../types/game';

export function createEmptyDeityProgress(): DeityProgress {
  return {
    fruitPatternsHit: 0,
    treasurePatternsHit: 0,
    grandPatternsHit: 0,
    fortuneCritsHit: 0,
    clockworkSpins: 0,
    tycoonEarlyPayoffs: 0,
    cursedTaxedWins: 0,
    hexSixesSeen: 0,
    maxAmbushBurstStreak: 0,
    ambushDryBurstsConsumed: 0,
    harmonyWinningSpins: 0,
    tributePointsEarned: 0,
    blackCoinsSpent: 0,
    blessedPatternsHit: 0,
    doomsdayCellsConverted: 0,
    aegisShieldGained: 0,
    bloodfuryHpLost: 0,
    horsemenLPatternsHit: 0,
    beastXpGained: 0,
    exorcistSixesPurged: 0,
    archfiend666Reversed: 0,
    sovereignDeadlinesCleared: 0,
  };
}

export const DEITIES: Record<TraitId, DeityDef> = {
  orchard: {
    traitId: 'orchard',
    name: 'Sylvanis',
    title: 'Nữ Thần Cổ Thụ Phồn Thực',
    accentHex: '#4ADE80',
    secondaryHex: '#F472B6',
    handMotion: 'float',
    questTitle: 'Mùa Vụ Bất Tận',
    questDescription:
      'Kích hoạt Vườn Quả mốc (4) trở lên và trúng tổng cộng 560 mẫu hình Trái Cây (Chanh, Anh Đào hoặc Cỏ 4 Lá).',
    questTarget: 560,
    questUnit: 'mẫu Trái Cây',
    powerName: 'Rễ Thần Nảy Mầm',
    powerSummary:
      '+2 mốc Vườn Quả. Mỗi lượt quay biến 1 ô thường thành Cỏ 4 Lá, nhân ×1.18 thưởng mọi mẫu hình Trái Cây và có 15% cộng +1 giá trị mọi Trái Cây suốt Hiệp.',
    animationStyle: 'vine_sprout',
  },
  gilded: {
    traitId: 'gilded',
    name: 'Midas-09',
    title: 'Kim Đế Hoàng Kim',
    accentHex: '#FACC15',
    secondaryHex: '#FEF08A',
    handMotion: 'grip',
    questTitle: 'Chạm Tay Hóa Vàng',
    questDescription:
      'Kích hoạt Hoàng Kim mốc (4) trở lên và trúng tổng cộng 380 mẫu hình Ký hiệu Quý (Chuông, Kim Cương, Rương Báu hoặc Số 7).',
    questTarget: 380,
    questUnit: 'mẫu Ký hiệu Quý',
    powerName: 'Cột Dát Vàng Tối Thượng',
    powerSummary:
      '+2 mốc Hoàng Kim. Mỗi lượt quay dát vàng 2 ô trên cùng 1 cột thành Số 7 hoặc Kim Cương và tăng +12% giá trị gốc mọi Ký hiệu Quý.',
    animationStyle: 'midas_column',
  },
  geometer: {
    traitId: 'geometer',
    name: 'Euclidon',
    title: 'Kiến Trúc Sư Hư Không',
    accentHex: '#38BDF8',
    secondaryHex: '#E0F2FE',
    handMotion: 'float',
    questTitle: 'Thánh Điện Đối Xứng',
    questDescription:
      'Kích hoạt Hình Học mốc (4) trở lên và trúng tổng cộng 125 Đại Mẫu hình (Chữ Thập, Đôi Cánh, Con Mắt, Khung Viền hoặc JACKPOT).',
    questTarget: 125,
    questUnit: 'Đại Mẫu hình',
    powerName: 'Phản Chiếu Trục Laser',
    powerSummary:
      '+2 mốc Hình Học. Mỗi lượt quay sao chép 2 hàng từ Cột 1 sang Cột 5 để dễ ghép mẫu hình lớn, đồng thời nhân ×1.18 mọi mẫu hình từ 4 ô trở lên.',
    animationStyle: 'euclid_mirror',
  },
  fortune: {
    traitId: 'fortune',
    name: 'Tyche-X',
    title: 'Nữ Thần Khí Vận Tinh Vân',
    accentHex: '#C084FC',
    secondaryHex: '#FDE047',
    handMotion: 'eldritch',
    questTitle: 'Nghịch Chuyển Thiên Mệnh',
    questDescription:
      'Kích hoạt Mệnh Số mốc (4) trở lên và kích hoạt Bạo kích Mệnh Số thành công 210 lần trong ván.',
    questTarget: 210,
    questUnit: 'lần Bạo kích',
    powerName: 'Đồng Xu Định Mệnh 56%',
    powerSummary:
      '+2 mốc Mệnh Số. Nâng tỉ lệ Bạo kích Mệnh Số từ 50% lên 56%, cộng thêm +0.25× hệ số Bạo kích và mỗi lần Bạo kích có 20% rơi ngay +1 Ticket.',
    animationStyle: 'tyche_lightning',
  },
  clockwork: {
    traitId: 'clockwork',
    name: 'Chronos-Prime',
    title: 'Thần Thời Gian Cơ Giới',
    accentHex: '#FB923C',
    secondaryHex: '#FED7AA',
    handMotion: 'clockwork',
    questTitle: 'Động Cơ Vĩnh Cửu',
    questDescription:
      'Kích hoạt Cơ Giới mốc (4) trở lên và quay tổng cộng 560 lượt khi đang bật Cơ Giới.',
    questTarget: 560,
    questUnit: 'lượt quay',
    powerName: 'Tua Ngược Thời Không',
    powerSummary:
      '+2 mốc Cơ Giới. Cộng +1 lượt mỗi Hiệp, tự sạc +1 năng lượng Nút Đỏ sau mỗi Hiệp; mỗi lượt trượt có 25% hoàn lại +1 lượt quay và cộng +0.3× Hệ số Mẫu hình suốt Hiệp.',
    animationStyle: 'chronos_rewind',
  },
  tycoon: {
    traitId: 'tycoon',
    name: 'Plutus-Rex',
    title: 'Tài Phiệt Vô Hạn',
    accentHex: '#2DD4BF',
    secondaryHex: '#FACC15',
    handMotion: 'grip',
    questTitle: 'Đế Chế Thanh Khoản',
    questDescription:
      'Kích hoạt Thương Buôn mốc (4) trở lên và trả nợ sớm (trong Hiệp 1 hoặc 2) tổng cộng 18 Kỳ hạn.',
    questTarget: 18,
    questUnit: 'kỳ trả sớm',
    powerName: 'Cổ Tức Thần Tài',
    powerSummary:
      '+2 mốc Thương Buôn. Mỗi lượt thắng thưởng thêm +3.5% cổ tức theo số Xu đang có (tối đa 6% Mục tiêu nợ), nới trần két giữ Xu thêm +10% và giảm thêm 15% phí Đổi Cửa Hàng.',
    animationStyle: 'plutus_dividend',
  },
  cursed: {
    traitId: 'cursed',
    name: 'Baal-Vex',
    title: 'Ác Thần Huyết Khế',
    accentHex: '#EF4444',
    secondaryHex: '#FB923C',
    handMotion: 'flame',
    questTitle: 'Huyết Thuế Bất Diệt',
    questDescription:
      'Kích hoạt Huyết Ước mốc (4) trở lên và nộp thuế lượt quay tổng cộng 310 lượt thắng.',
    questTarget: 310,
    questUnit: 'lượt chịu thuế',
    powerName: 'Hỏa Ngục Đốt Thuế',
    powerSummary:
      '+2 mốc Huyết Ước. Nhân ×1.24 tổng thưởng cuối cùng, giảm thêm 20% sát thương Máu, đồng thời mỗi lượt thắng có 25% miễn thuế hoàn toàn và biến thuế thành thưởng ×1.15.',
    animationStyle: 'baal_bloodfire',
  },
  hex666: {
    traitId: 'hex666',
    name: 'Abaddon-666',
    title: 'Ma Vương Lục Ấn',
    accentHex: '#F43F5E',
    secondaryHex: '#FDA4AF',
    handMotion: 'flame',
    questTitle: 'Triệu Hồi Lục Ấn',
    questDescription:
      'Kích hoạt Huyết Ấn 666 mốc (4) trở lên và chứng kiến tổng cộng 125 ô Số 6 xuất hiện trên trục quay.',
    questTarget: 125,
    questUnit: 'ô Số 6',
    powerName: 'Lục Ấn Chuyển Hóa',
    powerSummary:
      '+2 mốc Huyết Ấn 666. Tự động đảo ngược 100% cú 6-6-6 thành tiền thưởng, cộng +2% tỉ lệ Số 6 từ Kỳ hạn 10 và mỗi ô Số 6 trên bảng nhân thẳng ×1.07 tổng thưởng lượt đó.',
    animationStyle: 'abaddon_hex',
  },
  scholar: {
    traitId: 'scholar',
    name: 'Thoth-AI',
    title: 'Đại Hiền Triết Toàn Tri',
    accentHex: '#60A5FA',
    secondaryHex: '#BAE6FD',
    handMotion: 'float',
    questTitle: 'Đỉnh Cao Học Viện',
    questDescription:
      'Kích hoạt Học Giả mốc (4) trở lên và đạt Cấp Độ 14/17 trở lên trong ván.',
    questTarget: 14,
    questUnit: 'Cấp độ',
    powerName: 'Thăng Hoa Tri Thức',
    powerSummary:
      '+2 mốc Học Giả. Cộng thêm +0.40× Ký hiệu và +0.32× Mẫu hình cho mỗi Cấp Độ, và mỗi lượt quay tự nâng cấp 1 ô giá trị thấp nhất thành Số 7 hoặc Kim Cương.',
    animationStyle: 'thoth_ascend',
  },
  alchemist: {
    traitId: 'alchemist',
    name: 'Hermes-Core',
    title: 'Thần Giả Kim Thủy Ngân',
    accentHex: '#A855F7',
    secondaryHex: '#E879F9',
    handMotion: 'eldritch',
    questTitle: 'Hòn Đá Triết Gia',
    questDescription:
      'Kích hoạt Giả Kim mốc (4) trở lên và sở hữu đồng thời ít nhất 9 Lõi Công Nghệ.',
    questTarget: 9,
    questUnit: 'Lõi Công Nghệ',
    powerName: 'Đồng Bộ Nguyên Tố',
    powerSummary:
      '+2 mốc Giả Kim. Mỗi Lõi Công Nghệ (tối đa 13) cộng thêm +2.5% hệ số nhân tổng thưởng cuối, và mỗi lượt quay biến 1 hàng ngang có 2 ô giống nhau thành 3 ô giống nhau.',
    animationStyle: 'hermes_transmute',
  },
  ambush: {
    traitId: 'ambush',
    name: 'Nyx-Shadow',
    title: 'Ảnh Thần Phục Kích',
    accentHex: '#FB923C',
    secondaryHex: '#F43F5E',
    handMotion: 'grip',
    questTitle: 'Nhát Chém Định Đoạt',
    questDescription:
      'Kích hoạt Phục Kích mốc (4) trở lên và kích nổ thành công tổng cộng 140 lượt trượt tích lũy trong ván.',
    questTarget: 140,
    questUnit: 'lượt trượt nổ',
    powerName: 'Trảm Ảnh Xuyên Màn Đêm',
    powerSummary:
      '+2 mốc Phục Kích. Nhân ×1.15 toàn bộ sức nổ Phục Kích, giữ lại tối thiểu 50% chuỗi sau khi nổ, và khi chuỗi từ 3 trở lên sẽ biến 3 ô giữa Hàng 2 thành 1 Ký hiệu Quý giống nhau.',
    animationStyle: 'nyx_slash',
  },
  harmony: {
    traitId: 'harmony',
    name: 'Orpheus-∞',
    title: 'Nhạc Trưởng Vũ Trụ',
    accentHex: '#2DD4BF',
    secondaryHex: '#F472B6',
    handMotion: 'harmonic',
    questTitle: 'Đại Hợp Xướng Vạn Tộc',
    questDescription:
      'Kích hoạt Hợp Lưu mốc (4) trở lên và thắng tổng cộng 260 lượt quay trong trạng thái bật đồng thời ít nhất 4 Tộc/Hệ.',
    questTarget: 260,
    questUnit: 'lượt thắng đa tộc',
    powerName: 'Vang Âm Giao Hưởng',
    powerSummary:
      '+2 mốc Hợp Lưu. Mỗi Tộc/Hệ đang kích hoạt (tối đa 9) cộng thêm +2.5% hệ số nhân tổng thưởng cuối, và mọi lượt trúng từ 2 mẫu hình trở lên sẽ nhân ×1.18 toàn bộ các mẫu hình phụ.',
    animationStyle: 'orpheus_encore',
  },
  tribute: {
    traitId: 'tribute',
    name: 'Caishen-Vault',
    title: 'Thần Kho Báu Tài Lộc',
    accentHex: '#FACC15',
    secondaryHex: '#EF4444',
    handMotion: 'grip',
    questTitle: 'Lòng Tham Tuyệt Đối',
    questDescription:
      'Kích hoạt Hòm Phúc Lộc mốc (4) trở lên và tích lũy kiếm được tổng cộng 3.200 điểm Phúc Lộc (không mất tiến độ khi Đập Hòm).',
    questTarget: 3200,
    questUnit: 'điểm tích lũy',
    powerName: 'Mưa Kim Nguyên Bảo',
    powerSummary:
      '+2 mốc Hòm Phúc Lộc. Nhân ×1.4 tốc độ tích điểm Phúc Lộc, tăng +20% trọng số Rương Báu và nới Hào Quang tới 14 tầng (+0.35× Ký hiệu và +0.28× Mẫu hình mỗi 100 điểm giữ).',
    animationStyle: 'caishen_shower',
  },
  contraband: {
    traitId: 'contraband',
    name: 'Kraken-Black',
    title: 'Đô Đốc Hải Quái Chợ Đen',
    accentHex: '#34D399',
    secondaryHex: '#FB923C',
    handMotion: 'eldritch',
    questTitle: 'Bá Chủ Biển Đen',
    questDescription:
      'Kích hoạt Ngoại Binh mốc (4) trở lên và chi tiêu tổng cộng 1.050 Huy Hiệu Đen tại Kho Ngoại Binh.',
    questTarget: 1050,
    questUnit: 'Huy Hiệu Đen đã tiêu',
    powerName: 'Đại Bác Xúc Tu Phá Boss',
    powerSummary:
      '+2 mốc Ngoại Binh. Vĩnh viễn phá 100% ô khóa của Boss, mỗi lượt quay biến 1 ô yếu nhất thành Số 7 hoặc Kim Cương, thưởng +2 Huy Hiệu Đen mỗi lượt thắng và ×1.18 thưởng khi đấu Boss.',
    animationStyle: 'kraken_cannon',
  },
  blessed: {
    traitId: 'blessed',
    name: 'Seraphiel',
    title: 'Thiên Sứ Tối Cao',
    accentHex: '#F472B6',
    secondaryHex: '#FEF08A',
    handMotion: 'harmonic',
    questTitle: 'Thánh Điển Tín Ngưỡng',
    questDescription:
      'Kích hoạt Ban Phước mốc (4) trở lên và trúng tổng cộng 450 mẫu hình của đúng Ký hiệu đang Ban Phước.',
    questTarget: 450,
    questUnit: 'mẫu Ban Phước',
    powerName: 'Cột Thánh Quang Giáng Thế',
    powerSummary:
      '+2 mốc Ban Phước. Mỗi lượt quay biến 1 ô ngẫu nhiên thành Ký hiệu Ban Phước, cộng +3 giá trị gốc cho ký hiệu đó và nhân ×1.12 mọi mẫu hình của nó.',
    animationStyle: 'seraphiel_beam',
  },
  doomsday_dice: {
    traitId: 'doomsday_dice',
    name: 'Azathoth-D6',
    title: 'Tận Thế Chi Thần',
    accentHex: '#818CF8',
    secondaryHex: '#F43F5E',
    handMotion: 'eldritch',
    questTitle: 'Vận Mệnh Tận Thế',
    questDescription:
      'Kích hoạt Xúc Xắc Tận Thế mốc (3) trở lên và chuyển hóa tổng cộng 1.150 ô bằng Xúc Xắc Tận Thế.',
    questTarget: 1150,
    questUnit: 'ô chuyển hóa',
    powerName: 'Xúc Xắc Hỗn Mang Tối Thượng',
    powerSummary:
      '+2 mốc Xúc Xắc Tận Thế. Cộng thêm +1 viên xúc xắc, mặt tung tối thiểu từ 2 trở lên và mọi cú JACKPOT được nhân ×1.10 thưởng kèm +1 Ticket.',
    animationStyle: 'azathoth_dice',
  },
  aegis: {
    traitId: 'aegis',
    name: 'Aegis-Prime',
    title: 'Vệ Thần Thánh Giáp Bất Hoại',
    accentHex: '#06B6D4',
    secondaryHex: '#A5F3FC',
    handMotion: 'grip',
    questTitle: 'Pháo Đài Thánh Giáp',
    questDescription:
      'Kích hoạt Thánh Giáp mốc (4) trở lên và tích lũy tổng cộng 650 điểm Khiên trong ván.',
    questTarget: 650,
    questUnit: 'Khiên tích lũy',
    powerName: 'Thành Lũy Quang Thuẫn',
    powerSummary:
      '+2 mốc Thánh Giáp. Tăng +20 Máu tối đa, mỗi lượt quay tạo +2 Khiên, chuyển 25% Khiên hiện có thành điểm cộng Ký hiệu; khi Khiên từ 25 trở lên hóa 1 ô yếu nhất thành Kim Cương hoặc Số 7.',
    animationStyle: 'aegis_bulwark',
  },
  bloodfury: {
    traitId: 'bloodfury',
    name: 'Vaelor-Huyết Đế',
    title: 'Chiến Thần Cuồng Huyết',
    accentHex: '#E11D48',
    secondaryHex: '#FDA4AF',
    handMotion: 'flame',
    questTitle: 'Hiến Tế Không Khoan Nhượng',
    questDescription:
      'Kích hoạt Cuồng Huyết mốc (4) trở lên và tiêu hao hoặc chịu sát thương tổng cộng 420 Máu trong ván.',
    questTarget: 420,
    questUnit: 'Máu đã mất',
    powerName: 'Huyết Tế Tối Thượng',
    powerSummary:
      '+2 mốc Cuồng Huyết. Nhân ×1.15 toàn bộ chỉ số cộng thêm từ Máu đã mất, lượt thắng hồi +1 Máu nếu Máu từ 30 trở xuống, biến 1 ô thành Số 7 khi Máu từ 55% trở xuống và nhân ×1.22 tổng thưởng cuối.',
    animationStyle: 'vaelor_bloodrage',
  },
  exorcist: {
    traitId: 'exorcist',
    name: 'Michaelis',
    title: 'Tổng Lãnh Thiên Thần Thánh Tẩy',
    accentHex: '#FEF08A',
    secondaryHex: '#38BDF8',
    handMotion: 'harmonic',
    questTitle: 'Tịnh Hóa Tuyệt Đối',
    questDescription:
      'Trang bị Thánh Tẩy (Độc Nhất) và thanh tẩy hoặc chặn thành công 90 ô Số 6.',
    questTarget: 90,
    questUnit: 'Số 6 bị chặn',
    powerName: 'Thánh Hỏa Hóa Thất',
    powerSummary:
      '+2 mốc Thánh Tẩy. Tăng thêm 40% khả năng chặn ô Số 6 (tổng 70% mỗi ô khi đủ Mốc Tối Thượng), biến mỗi Số 6 bị chặn thành Số 7 Đỏ ngay trên trục, tích +0.08× Ký hiệu mỗi ô (tối đa 60) và nhân ×1.15 tổng thưởng cuối.',
    animationStyle: 'michaelis_purge',
  },
  archfiend: {
    traitId: 'archfiend',
    name: 'Lucifer-IX',
    title: 'Chúa Quỷ Nguyên Thủy',
    accentHex: '#FB7185',
    secondaryHex: '#EF4444',
    handMotion: 'flame',
    questTitle: 'Khế Ước Đảo Ngược Địa Ngục',
    questDescription:
      'Trang bị Chúa Tể Lục Ấn (Độc Nhất) và đảo ngược 6-6-6 thành công 9 lần trong ván.',
    questTarget: 9,
    questUnit: 'lần đảo 6-6-6',
    powerName: 'Ngai Vàng Lửa Ngục',
    powerSummary:
      '+2 mốc Chúa Tể Lục Ấn. Cộng +3% tỉ lệ Số 6, mỗi lần đảo ngược 6-6-6 thưởng +115% tiền hiệp (trần 16% Mục tiêu nợ, giảm dần nếu lặp trong Hiệp) kèm +1 Ticket, và nhân ×1.16 thưởng mọi lượt có xuất hiện Số 6.',
    animationStyle: 'lucifer_inferno',
  },
  sovereign: {
    traitId: 'sovereign',
    name: 'Imperator-Ω',
    title: 'Hoàng Đế Vô Cực',
    accentHex: '#FBBF24',
    secondaryHex: '#22D3EE',
    handMotion: 'grip',
    questTitle: 'Chinh Phạt Ngai Vàng',
    questDescription:
      'Trang bị Đế Vương Vô Cực (Độc Nhất) và vượt qua 15 Kỳ hạn kể từ khi sở hữu nó.',
    questTarget: 15,
    questUnit: 'Kỳ hạn vượt',
    powerName: 'Chiếu Chỉ Tối Thượng',
    powerSummary:
      '+2 mốc Đế Vương. Cộng +1 mốc cho mọi Tộc/Hệ đa mốc đang có ít nhất 4 Bùa và mỗi lượt có 30% cơ hội biến ô giữa bảng (Hàng 2, Cột 3) thành ký hiệu dễ ghép mẫu nhất.',
    animationStyle: 'imperator_crown',
  },
  four_horsemen: {
    traitId: 'four_horsemen',
    name: 'Thanatos-IV',
    title: 'Kỵ Sĩ Thứ Tư · Chúa Tể Tứ Mã',
    accentHex: '#CBD5E1',
    secondaryHex: '#DC2626',
    handMotion: 'eldritch',
    traitBonus: 1,
    questTitle: 'Khải Huyền Chữ L',
    questDescription:
      'Kích hoạt Tứ Mã mốc (2) trở lên và trúng tổng cộng 450 mẫu hình Chữ L (L-3, L-4 hoặc L-5) trong ván.',
    questTarget: 450,
    questUnit: 'mẫu Chữ L',
    powerName: 'Vó Ngựa Khải Huyền',
    powerSummary:
      '+1 mốc Tứ Mã. Mỗi lượt quay khắc 1 hình Chữ L-4 (4 ô) thành Kim Cương hoặc Số 7 trên bảng, và nhân ×1.05 thưởng mọi mẫu hình Chữ L.',
    animationStyle: 'horsemen_charge',
  },
  beast_tamer: {
    traitId: 'beast_tamer',
    name: 'Feralis-Ω',
    title: 'Thú Hoàng Khởi Nguyên',
    accentHex: '#A3E635',
    secondaryHex: '#FACC15',
    handMotion: 'grip',
    traitBonus: 0,
    questTitle: 'Khế Ước Tiến Hóa',
    questDescription:
      'Kích hoạt Luyện Thú (1) và nuôi Thần Thú tích lũy tổng cộng 3.200 XP từ việc ăn ký hiệu trong ván.',
    questTarget: 3200,
    questUnit: 'XP Thần Thú',
    powerName: 'Phá Giới Hạn Thần Thú',
    powerSummary:
      'Không cộng mốc tộc. Cộng thẳng +15.0× Ký hiệu, +12.0× Mẫu hình, +28 May Mắn, nhân ×2.0 tốc độ XP Thần Thú, ×1.15 hệ số nhả Xu và phá trần Cấp 10: Thần Thú tiếp tục lên Cấp 11–20, mỗi cấp vượt 10 cộng thêm +1.5× Ký hiệu, +1.2× Mẫu hình và +7% tổng thưởng cuối (tối đa +30× KH, +24× MH và ×1.70).',
    animationStyle: 'beast_roar',
  },
};

export const DEITY_LIST: DeityDef[] = Object.values(DEITIES);

const DEITY_NAME_ALIASES: Array<{ traitId: TraitId; alias: string }> = [
  ...DEITY_LIST.map((d) => ({ traitId: d.traitId as TraitId, alias: d.name })),
  { traitId: 'exorcist' as TraitId, alias: 'Michaelis-7' },
].sort((a, b) => b.alias.length - a.alias.length);

/**
 * Replaces any unawakened Deity name inside UI strings with "???"
 * so players cannot spoil undiscovered Deities before summoning them.
 */
export function maskDeityNamesInText(
  text: string,
  awakenedDeityIds: ReadonlySet<string>
): string {
  let out = text;
  for (let i = 0; i < DEITY_NAME_ALIASES.length; i++) {
    const entry = DEITY_NAME_ALIASES[i];
    if (awakenedDeityIds.has(entry.traitId)) continue;
    if (out.includes(entry.alias)) {
      out = out.split(entry.alias).join('???');
    }
  }
  return out;
}

export interface DeityQuestEvalContext {
  progress: DeityProgress;
  activeTraits: ActiveTraitState[];
  level: number;
  augmentCount: number;
  tributePoints: number;
}

export interface DeityQuestStatus {
  current: number;
  target: number;
  traitGateMet: boolean;
  readyToUnlock: boolean;
  gateLabel: string;
}

export function evaluateDeityQuestStatus(
  traitId: TraitId,
  ctx: DeityQuestEvalContext
): DeityQuestStatus {
  const def = DEITIES[traitId];
  const traitState = ctx.activeTraits.find((t) => t.trait.id === traitId);
  const count = traitState?.count ?? 0;

  const minReq =
    traitId === 'exorcist' ||
    traitId === 'archfiend' ||
    traitId === 'sovereign' ||
    traitId === 'beast_tamer'
      ? 1
      : traitId === 'four_horsemen'
        ? 2
        : traitId === 'doomsday_dice'
          ? 3
          : 4;
  const traitGateMet = count >= minReq;
  const gateLabel = `Yêu cầu Tộc ≥ (${minReq})`;

  let current = 0;
  switch (traitId) {
    case 'orchard':
      current = ctx.progress.fruitPatternsHit;
      break;
    case 'gilded':
      current = ctx.progress.treasurePatternsHit;
      break;
    case 'geometer':
      current = ctx.progress.grandPatternsHit;
      break;
    case 'fortune':
      current = ctx.progress.fortuneCritsHit;
      break;
    case 'clockwork':
      current = ctx.progress.clockworkSpins;
      break;
    case 'tycoon':
      current = ctx.progress.tycoonEarlyPayoffs;
      break;
    case 'cursed':
      current = ctx.progress.cursedTaxedWins;
      break;
    case 'hex666':
      current = ctx.progress.hexSixesSeen;
      break;
    case 'scholar':
      current = ctx.level;
      break;
    case 'alchemist':
      current = ctx.augmentCount;
      break;
    case 'ambush':
      current = ctx.progress.ambushDryBurstsConsumed;
      break;
    case 'harmony':
      current = ctx.progress.harmonyWinningSpins;
      break;
    case 'tribute':
      current = ctx.progress.tributePointsEarned;
      break;
    case 'contraband':
      current = ctx.progress.blackCoinsSpent;
      break;
    case 'blessed':
      current = ctx.progress.blessedPatternsHit;
      break;
    case 'doomsday_dice':
      current = ctx.progress.doomsdayCellsConverted;
      break;
    case 'aegis':
      current = ctx.progress.aegisShieldGained;
      break;
    case 'bloodfury':
      current = ctx.progress.bloodfuryHpLost;
      break;
    case 'four_horsemen':
      current = ctx.progress.horsemenLPatternsHit;
      break;
    case 'beast_tamer':
      current = ctx.progress.beastXpGained;
      break;
    case 'exorcist':
      current = ctx.progress.exorcistSixesPurged;
      break;
    case 'archfiend':
      current = ctx.progress.archfiend666Reversed;
      break;
    case 'sovereign':
      current = ctx.progress.sovereignDeadlinesCleared;
      break;
  }

  return {
    current,
    target: def.questTarget,
    traitGateMet,
    readyToUnlock: traitGateMet && current >= def.questTarget,
    gateLabel,
  };
}
