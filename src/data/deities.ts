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
    blackCoinsSpent: 0,
    blessedPatternsHit: 0,
    doomsdayCellsConverted: 0,
    aegisShieldGained: 0,
    bloodfuryHpLost: 0,
    horsemenLPatternsHit: 0,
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
    questDescription: 'Kích Vườn Quả ≥ (4) và trúng tổng cộng 140 Mẫu Hình Trái Cây (Chanh / Anh Đào / Cỏ 4 Lá).',
    questTarget: 140,
    questUnit: 'mẫu Trái Cây',
    powerName: 'Rễ Thần Nảy Mầm',
    powerSummary: '+2 mốc Vườn Quả · Mỗi lượt rễ cổ thụ mọc xuyên máy biến 2 ô thường thành Cỏ 4 Lá, nhân ×1.65 mọi Mẫu Hình Trái Cây và có 20% +1 giá trị mọi Trái Cây suốt hiệp.',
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
    questDescription: 'Kích Hoàng Kim ≥ (4) và trúng tổng cộng 95 Mẫu Hình Ký Hiệu Quý (Chuông / Kim Cương / Rương / Số 7).',
    questTarget: 95,
    questUnit: 'mẫu Quý',
    powerName: 'Cột Dát Vàng Tối Thượng',
    powerSummary: '+2 mốc Hoàng Kim · Mỗi lượt chạm tay dát vàng nguyên 1 cột (3 ô) thành Số 7 hoặc Kim Cương (ký hiệu giá trị cao nhất) và tăng +25% giá trị gốc mọi Ký Hiệu Quý.',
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
    questDescription: 'Kích Hình Học ≥ (4) và trúng tổng cộng 55 Mẫu Hình Đại Hình (Chữ Thập / Đôi Cánh / Con Mắt / Khung Viền / JACKPOT).',
    questTarget: 55,
    questUnit: 'Đại Hình',
    powerName: 'Phản Chiếu Trục Laser',
    powerSummary: '+2 mốc Hình Học · Mỗi lượt chiếu tia laser đồng bộ toàn bộ Cột 1 sang Cột 5 để dễ kích Khung Viền/Đôi Cánh/Ngang-5, đồng thời nhân ×1.55 mọi Mẫu Hình ≥ 4 ô.',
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
    questDescription: 'Kích Mệnh Số ≥ (4) và kích hoạt Định Mệnh CRIT thành công 45 lần trong ván.',
    questTarget: 45,
    questUnit: 'lần CRIT',
    powerName: 'Đồng Xu Định Mệnh 80%',
    powerSummary: '+2 mốc Mệnh Số · Nâng tỉ lệ Định Mệnh CRIT từ 50% lên 80%, cộng thêm +1.20× hệ số CRIT và mỗi lượt CRIT có 35% rơi ngay +1 Ticket.',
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
    questDescription: 'Kích Cơ Giới ≥ (4) và thực hiện tổng cộng 180 lượt quay khi đang bật Cơ Giới.',
    questTarget: 180,
    questUnit: 'lượt quay',
    powerName: 'Tua Ngược Thời Không',
    powerSummary: '+2 mốc Cơ Giới · Cộng +2 lượt/hiệp, tự sạc +1 NL Nút Đỏ sau MỖI HIỆP và mỗi lượt trượt có 40% Tua Ngược hoàn +1 lượt quay + tăng +0.5× Pattern Mult suốt hiệp.',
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
    questDescription: 'Kích Thương Buôn ≥ (4) và trả nợ sớm (trong Hiệp 1 hoặc 2) tổng cộng 12 Kỳ Hạn.',
    questTarget: 12,
    questUnit: 'kỳ trả sớm',
    powerName: 'Cổ Tức Thần Tài',
    powerSummary: '+2 mốc Thương Buôn · Mỗi lượt thắng chia thêm +18% Cổ Tức tính trên Xu hiện có (tối đa +35% Nợ kỳ), nới trần Két giữ thêm +40% và giảm thêm 30% phí Đổi Shop.',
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
    questDescription: 'Kích Huyết Ước ≥ (4) và chịu nộp thuế lượt quay tổng cộng 85 lượt thắng.',
    questTarget: 85,
    questUnit: 'lượt chịu thuế',
    powerName: 'Hỏa Ngục Đốt Thuế',
    powerSummary: '+2 mốc Huyết Ước · Nhân ×1.85 tổng thưởng cuối cùng, đồng thời mỗi lượt thắng có 50% đốt cháy hoàn toàn thuế lượt đó và biến nó thành ×1.35 sát thương thưởng thêm.',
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
    questDescription: 'Kích Huyết Ấn 666 ≥ (4) và chứng kiến tổng cộng 50 ô Số 6 xuất hiện trên trục quay.',
    questTarget: 50,
    questUnit: 'ô Số 6',
    powerName: 'Lục Ấn Chuyển Hóa',
    powerSummary: '+2 mốc Huyết Ấn 666 · Tự động ĐẢO NGƯỢC 100% cú 6-6-6, +3% tỉ lệ Số 6 (KH10+) và mỗi ô Số 6 trên bảng nhân thẳng ×1.45 tổng thưởng lượt đó.',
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
    questDescription: 'Kích Học Giả ≥ (4) và đạt Cấp Độ 13/16 trở lên trong ván.',
    questTarget: 13,
    questUnit: 'Cấp độ',
    powerName: 'Thăng Hoa Tri Thức',
    powerSummary: '+2 mốc Học Giả · Cộng thêm +1.2× Ký hiệu & +1.0× Pattern theo MỖI Cấp Độ, và mỗi lượt quay tự nâng cấp 2 ô giá trị thấp nhất thành Số 7 hoặc Kim Cương.',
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
    questDescription: 'Kích Giả Kim ≥ (4) và sở hữu đồng thời ít nhất 7 Lõi Công Nghệ.',
    questTarget: 7,
    questUnit: 'Lõi Công Nghệ',
    powerName: 'Đồng Bộ Nguyên Tố',
    powerSummary: '+2 mốc Giả Kim · Mỗi Lõi Công Nghệ nhân cấp số nhân ×1.15 tổng thưởng cuối, và mỗi lượt quay biến 1 hàng ngang có ≥ 2 ô giống nhau thành 4 ô đồng bộ.',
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
    questDescription: 'Kích Phục Kích ≥ (4) và tung 1 cú nổ Phục Kích thắng khi chuỗi quay trượt đạt ≥ 8.',
    questTarget: 8,
    questUnit: 'chuỗi nổ',
    powerName: 'Trảm Ảnh Xuyên Màn Đêm',
    powerSummary: '+2 mốc Phục Kích · Nhân đôi (×2) toàn bộ sức nổ Phục Kích, giữ lại 75% chuỗi sau khi nổ, và khi chuỗi ≥ 3 sẽ đóng đinh toàn bộ Hàng Giữa thành 1 ký hiệu quý đồng nhất',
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
    questDescription: 'Kích Hợp Lưu ≥ (4) và kích hoạt đồng thời ít nhất 9 Tộc/Hệ khác nhau trên kệ.',
    questTarget: 9,
    questUnit: 'Tộc kích hoạt',
    powerName: 'Vang Âm Giao Hưởng',
    powerSummary: '+2 mốc Hợp Lưu · Mỗi Tộc/Hệ đang kích hoạt cộng thêm +22% tổng thưởng cuối, và mọi lượt trúng ≥ 2 Mẫu Hình kích hoạt Vang Âm nhân ×1.60 toàn bộ mẫu hình phụ',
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
    questDescription: 'Kích Hòm Phúc Lộc ≥ (4) và tích Hòm đạt tối thiểu 1800 điểm Phúc Lộc cùng lúc.',
    questTarget: 1800,
    questUnit: 'điểm PL',
    powerName: 'Mưa Kim Nguyên Bảo',
    powerSummary: '+2 mốc Hòm Phúc Lộc · Nhân đôi (×2) tốc độ nhận điểm Phúc Lộc, xóa giới hạn Hào Quang (+1.5× KH & +1.2× Pat mỗi 100 điểm giữ) và +35% trọng số Rương Báu.',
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
    questDescription: 'Kích Ngoại Binh ≥ (4) và chi tiêu tổng cộng 400 Huy Hiệu Đen tại Chợ Đen.',
    questTarget: 400,
    questUnit: 'HHĐ đã tiêu',
    powerName: 'Đại Bác Xúc Tu Phá Boss',
    powerSummary: '+2 mốc Ngoại Binh · Vĩnh viễn phá 100% ô khóa của Boss, mỗi lượt bắn đại bác biến 2 ô yếu nhất thành Số 7/Kim Cương, +3 HHĐ/lượt thắng và ×1.65 thưởng khi đấu Boss.',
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
    questDescription: 'Kích Ban Phước ≥ (4) và trúng tổng cộng 110 Mẫu Hình của đúng Ký Hiệu đang Ban Phước.',
    questTarget: 110,
    questUnit: 'mẫu Ban Phước',
    powerName: 'Cột Thánh Quang Giáng Thế',
    powerSummary: '+2 mốc Ban Phước · Mỗi lượt chiếu Thánh Quang biến 3 ô ngẫu nhiên thành Ký Hiệu Ban Phước, +8 Giá trị gốc cho ký hiệu đó và nhân ×1.75 mọi Mẫu Hình của nó',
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
    questDescription: 'Kích Xúc Xắc Tận Thế ≥ (3) và chuyển hóa tổng cộng 320 ô bằng Xúc Xắc Tận Thế.',
    questTarget: 320,
    questUnit: 'ô chuyển hóa',
    powerName: 'Xúc Xắc Hỗn Mang Tối Thượng',
    powerSummary: '+2 mốc Xúc Xắc Tận Thế · Cộng thêm +1 viên D6 (lên tới 3 viên), khóa mặt tối thiểu ≥ 4 và mọi cú JACKPOT được nhân thêm ×2.50 thưởng + 1 Ticket',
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
    questDescription: 'Kích Thánh Giáp ≥ (4) và tích lũy tổng cộng 180 điểm Khiên trong ván.',
    questTarget: 180,
    questUnit: 'Khiên tích lũy',
    powerName: 'Thành Lũy Quang Thuẫn',
    powerSummary: '+2 mốc Thánh Giáp · +30 Máu tối đa, mỗi lượt quay tạo +4 Khiên, chuyển 50% Khiên hiện có thành điểm cộng Ký hiệu & khi Khiên ≥ 30 hóa 2 ô yếu nhất thành Kim Cương / Số 7.',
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
    questDescription: 'Kích Cuồng Huyết ≥ (4) và đã tiêu hao hoặc gánh chịu tổng cộng 90 điểm Máu trong ván.',
    questTarget: 90,
    questUnit: 'Máu đã mất',
    powerName: 'Huyết Tế Tối Thượng',
    powerSummary: '+2 mốc Cuồng Huyết · Nhân đôi (×2) toàn bộ chỉ số cộng thêm từ Máu đã mất, lượt thắng hồi +1 Máu nếu Máu ≤ 35, hóa 2 ô thành Số 7 khi Máu ≤ 65% & nhân ×1.55 tổng thưởng cuối.',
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
    questDescription: 'Trang bị Thánh Tẩy (Độc Nhất) và thanh tẩy hoặc chặn thành công 35 ô Số 6.',
    questTarget: 35,
    questUnit: 'Số 6 bị tẩy',
    powerName: 'Thánh Hỏa Hóa Thất',
    powerSummary: '+2 mốc Thánh Tẩy · Chặn 100% mọi ô Số 6, biến mọi Số 6 bị chặn thành Số 7 Đỏ ngay trên trục, tích +0.60× Ký hiệu vĩnh viễn/ô và ×1.50 thưởng cuối',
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
    questDescription: 'Trang bị Chúa Tể Lục Ấn (Độc Nhất) và đảo ngược 6-6-6 thành công 5 lần trong ván.',
    questTarget: 5,
    questUnit: 'lần đảo 6-6-6',
    powerName: 'Ngai Vàng Lửa Ngục',
    powerSummary: '+2 mốc Chúa Tể Lục Ấn · Cộng +5% tỉ lệ 6-6-6, mỗi cú Đảo Ngược 6-6-6 thưởng +350% tiền hiệp & +2 Ticket, và nhân ×1.60 mọi lượt có xuất hiện Số 6',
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
    questDescription: 'Trang bị Đế Vương Vô Cực (Độc Nhất) và vượt qua 8 Kỳ Hạn kể từ khi sở hữu nó.',
    questTarget: 8,
    questUnit: 'Kỳ hạn vượt',
    powerName: 'Chiếu Chỉ Tối Thượng',
    powerSummary: '+2 mốc Đế Vương · Cộng +1 mốc cho MỌI Tộc/Hệ đa mốc đang có, biến ô tâm (Hàng 2, Cột 3) thành ký hiệu khớp bảng tốt nhất mỗi lượt và ×1.75 tổng thưởng cuối',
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
    questDescription: 'Kích Tứ Mã ≥ (2) và trúng tổng cộng 45 Mẫu Hình Chữ L (L-3 / L-4 / L-5) trong ván.',
    questTarget: 45,
    questUnit: 'mẫu Chữ L',
    powerName: 'Vó Ngựa Khải Huyền',
    powerSummary: '+1 mốc Tứ Mã · Mỗi lượt quay khắc 1 hình Đại Chữ L (5 ô) thành Kim Cương hoặc Số 7 trên bảng, và nhân ×1.85 mọi Mẫu Hình Chữ L.',
    animationStyle: 'horsemen_charge',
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
  const activeTraitTotal = ctx.activeTraits.filter(
    (t) => t.activeTierIndex >= 0
  ).length;

  const minReq =
    traitId === 'exorcist' || traitId === 'archfiend' || traitId === 'sovereign'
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
      current = ctx.progress.maxAmbushBurstStreak;
      break;
    case 'harmony':
      current = activeTraitTotal;
      break;
    case 'tribute':
      current = ctx.tributePoints;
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
