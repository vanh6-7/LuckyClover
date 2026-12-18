import { TraitDef, TraitId } from '../types/game';

export const TRAITS: Record<TraitId, TraitDef> = {
  orchard: {
    id: 'orchard',
    name: 'Vườn Quả',
    tagline: 'Chuyên Chanh, Anh Đào và Cỏ 4 Lá — ra đều, ổn định và dễ ghép chuỗi',
    accentHex: '#22C55E',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1 Giá trị gốc Trái Cây · +2 trọng số xuất hiện · +0.25× Ký hiệu · +0.20× Mẫu hình',
      },
      {
        count: 4,
        summary:
          '+2 Giá trị gốc Trái Cây · +4 trọng số · +1.80× Ký hiệu · +1.50× Mẫu hình · +10 May Mắn',
      },
      {
        count: 6,
        summary:
          '+4 Giá trị gốc Trái Cây · +6 trọng số · +6.20× Ký hiệu · +5.00× Mẫu hình · +22 May Mắn · +65% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+7 Giá trị gốc Trái Cây · +8 trọng số · +11.50× Ký hiệu · +8.80× Mẫu hình · +32 May Mắn · +110% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+11 Giá trị gốc Trái Cây · +11 trọng số · +20.00× Ký hiệu · +16.00× Mẫu hình · +45 May Mắn · +210% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+16 Giá trị gốc Trái Cây · +16 trọng số · +36.00× Ký hiệu · +28.00× Mẫu hình · +60 May Mắn · +380% thưởng cuối',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 13 Bùa + Thần Sylvanis): +28 Giá trị gốc Trái Cây · +24 trọng số · +75.00× Ký hiệu · +60.00× Mẫu hình · +85 May Mắn · +1300% thưởng cuối',
      },
    ],
  },
  gilded: {
    id: 'gilded',
    name: 'Hoàng Kim',
    tagline: 'Chuyên Chuông, Kim Cương, Rương và Số 7 — đẩy giá trị gốc lên cực cao',
    accentHex: '#EAB308',
    breakpoints: [
      {
        count: 2,
        summary:
          '+2 Giá trị gốc Chuông, Kim Cương, Rương, Số 7 (+3 trọng số) · +0.80× Ký hiệu · +0.60× Mẫu hình',
      },
      {
        count: 4,
        summary:
          '+5 Giá trị gốc nhóm Kho Báu (+5 trọng số) · +3.50× Ký hiệu · +2.80× Mẫu hình · +14 May Mắn',
      },
      {
        count: 6,
        summary:
          '+11 Giá trị gốc nhóm Kho Báu (+7 đến +12 trọng số) · +9.50× Ký hiệu · +7.60× Mẫu hình · +28 May Mắn · +110% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+15 Giá trị gốc nhóm Kho Báu (+9 đến +15 trọng số) · +13.50× Ký hiệu · +10.80× Mẫu hình · +36 May Mắn · +150% thưởng cuối',
      },
      {
        count: 11,
        summary:
          '+22 Giá trị gốc nhóm Kho Báu (+12 đến +20 trọng số) · +22.00× Ký hiệu · +17.60× Mẫu hình · +50 May Mắn · +280% thưởng cuối',
      },
      {
        count: 14,
        summary:
          '+34 Giá trị gốc nhóm Kho Báu (+16 đến +26 trọng số) · +42.00× Ký hiệu · +33.60× Mẫu hình · +68 May Mắn · +450% thưởng cuối',
      },
      {
        count: 19,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 17 Bùa + Thần Midas-09): +55 Giá trị gốc nhóm Kho Báu (+24 đến +38 trọng số) · +85.0× Ký hiệu · +68.0× Mẫu hình · +100 May Mắn · +1450% thưởng cuối',
      },
    ],
  },
  geometer: {
    id: 'geometer',
    name: 'Hình Học',
    tagline: 'Tăng mạnh thưởng cho các Mẫu hình từ 4 ô trở lên và Mẫu hình Đại hình',
    accentHex: '#38BDF8',
    breakpoints: [
      {
        count: 2,
        summary:
          '+0.70× Ký hiệu · +1.00× Mẫu hình · Cộng +0.4 giá trị Ngang-3 và +0.8 Chéo-3, Dọc-3',
      },
      {
        count: 4,
        summary:
          '+3.50× Ký hiệu · +5.50× Mẫu hình · +15 May Mắn · Cộng +4.5 giá trị cho mọi Mẫu hình từ 4 ô trở lên',
      },
      {
        count: 6,
        summary:
          '+9.50× Ký hiệu · +15.00× Mẫu hình · +28 May Mắn · Cộng +12.0 giá trị mọi Mẫu hình từ 4 ô · +140% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+14.00× Ký hiệu · +24.00× Mẫu hình · +40 May Mắn · Cộng +22.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +210% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+22.00× Ký hiệu · +38.00× Mẫu hình · +55 May Mắn · Cộng +38.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +350% thưởng cuối',
      },
      {
        count: 13,
        summary:
          '+42.00× Ký hiệu · +68.00× Mẫu hình · +70 May Mắn · Cộng +72.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +650% thưởng cuối',
      },
      {
        count: 17,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 15 Bùa + Thần Euclidon): +85.0× Ký hiệu · +140.0× Mẫu hình · +95 May Mắn · Cộng +140.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +1400% thưởng cuối',
      },
    ],
  },
  fortune: {
    id: 'fortune',
    name: 'Mệnh Số',
    tagline: 'Rủi ro cao, thưởng lớn: mỗi lượt trúng tung đồng xu Định Mệnh để nhân Bạo kích hoặc giảm nhẹ, kèm cơ hội rơi Ticket',
    accentHex: '#A855F7',
    breakpoints: [
      {
        count: 2,
        summary:
          '+12 May Mắn · +0.60× Ký hiệu · +0.48× Mẫu hình · 8% rơi +1 Ticket khi trúng mẫu từ 4 ô · Định Mệnh: 50% Bạo kích ×1.90 / 50% ×0.85',
      },
      {
        count: 4,
        summary:
          '+24 May Mắn · +3.50× Ký hiệu · +2.80× Mẫu hình · 15% rơi +1 Ticket · Định Mệnh: 50% Bạo kích ×2.30 / 50% ×0.85',
      },
      {
        count: 6,
        summary:
          '+42 May Mắn · +10.00× Ký hiệu · +8.00× Mẫu hình · +2 giá trị Cỏ 4 Lá/Kim Cương & +3 Số 7 · 25% rơi +1 Ticket · +110% thưởng cuối · Bạo kích ×2.80',
      },
      {
        count: 8,
        summary:
          '+60 May Mắn · +18.00× Ký hiệu · +14.40× Mẫu hình · +3 giá trị Cỏ 4 Lá/Kim Cương & +4 Số 7 · 35% rơi +1 Ticket · +200% thưởng cuối · Bạo kích ×3.40',
      },
      {
        count: 11,
        summary:
          '+85 May Mắn · +32.00× Ký hiệu · +25.60× Mẫu hình · +5 giá trị Cỏ 4 Lá/Kim Cương & +7 Số 7 · 50% rơi +1 Ticket · +380% thưởng cuối · Bạo kích ×4.10',
      },
      {
        count: 15,
        summary:
          '+115 May Mắn · +60.00× Ký hiệu · +48.00× Mẫu hình · +7 giá trị Cỏ 4 Lá/Kim Cương & +10 Số 7 · 65% rơi +1 Ticket · +750% thưởng cuối · Bạo kích ×5.00',
      },
      {
        count: 20,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 18 Bùa + Thần Tyche-X): +160 May Mắn · +120.0× Ký hiệu · +96.0× Mẫu hình · +12 Cỏ 4 Lá/Kim Cương & +16 Số 7 · 90% rơi +1 Ticket · +1600% thưởng cuối · Bạo kích ×6.50',
      },
    ],
  },
  clockwork: {
    id: 'clockwork',
    name: 'Cơ Giới',
    tagline: 'Tăng thêm nhiều lượt quay trong mỗi Hiệp và tăng sức chứa năng lượng Nút Đỏ',
    accentHex: '#F97316',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1 lượt quay mỗi Hiệp · +1 năng lượng tối đa Nút Đỏ · +0.35× Ký hiệu · +0.28× Mẫu hình',
      },
      {
        count: 4,
        summary:
          '+2 lượt quay mỗi Hiệp · +2 năng lượng tối đa Nút Đỏ · +2.50× Ký hiệu · +2.00× Mẫu hình · +10 May Mắn',
      },
      {
        count: 6,
        summary:
          '+4 lượt quay mỗi Hiệp · +3 năng lượng tối đa Nút Đỏ · +8.00× Ký hiệu · +6.40× Mẫu hình · +20 May Mắn · +100% thưởng cuối',
      },
      {
        count: 9,
        summary:
          '+6 lượt quay mỗi Hiệp · +4 năng lượng tối đa Nút Đỏ · +18.00× Ký hiệu · +14.40× Mẫu hình · +35 May Mắn · +250% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+8 lượt quay mỗi Hiệp · +5 năng lượng tối đa Nút Đỏ · +38.00× Ký hiệu · +30.40× Mẫu hình · +55 May Mắn · +550% thưởng cuối',
      },
      {
        count: 17,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 15 Bùa + Thần Chronos-Prime): +12 lượt quay mỗi Hiệp · +7 năng lượng Nút Đỏ · +85.0× Ký hiệu · +68.0× Mẫu hình · +80 May Mắn · +1350% thưởng cuối',
      },
    ],
  },
  tycoon: {
    id: 'tycoon',
    name: 'Thương Buôn',
    tagline: 'Sinh lãi Xu cuối mỗi Hiệp, giảm giá mua XP/Đổi Cửa Hàng và giữ lại nhiều Xu hơn khi sang Kỳ hạn mới',
    accentHex: '#14B8A6',
    breakpoints: [
      {
        count: 2,
        summary:
          'Lãi +5% Xu cuối Hiệp · Giảm 10% phí Đổi Cửa Hàng · Két giữ tối đa 25% Nợ kỳ sau · +0.85× Ký hiệu · +0.65× Mẫu hình',
      },
      {
        count: 4,
        summary:
          'Lãi +10% Xu cuối Hiệp · Giảm 18% giá mua XP & Đổi Cửa Hàng · +1 Ticket khi trả nợ sớm · Két giữ tối đa 40% Nợ kỳ sau · +4.20× Ký hiệu · +3.36× Mẫu hình · +12 May Mắn',
      },
      {
        count: 6,
        summary:
          'Lãi +15% Xu cuối Hiệp · Giảm 32% giá XP & Đổi Cửa Hàng · +2 Ticket trả sớm · Két giữ tối đa 65% Nợ kỳ sau · +3 giá trị mọi Ký hiệu · +18.5× Ký hiệu · +14.8× Mẫu hình · +32 May Mắn · +180% thưởng cuối',
      },
      {
        count: 9,
        summary:
          'Lãi +22% Xu cuối Hiệp · Giảm 42% giá XP & Đổi Cửa Hàng · +3 Ticket trả sớm · Két giữ tối đa 90% Nợ kỳ sau · +6 giá trị mọi Ký hiệu · +38.0× Ký hiệu · +30.4× Mẫu hình · +48 May Mắn · +350% thưởng cuối',
      },
      {
        count: 12,
        summary:
          'Lãi +30% Xu cuối Hiệp · Giảm 55% giá XP & Đổi Cửa Hàng · +4 Ticket trả sớm · Két giữ tối đa 125% Nợ kỳ sau · +10 giá trị mọi Ký hiệu · +72.0× Ký hiệu · +57.6× Mẫu hình · +66 May Mắn · +680% thưởng cuối',
      },
      {
        count: 16,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 14 Bùa + Thần Plutus-Rex): Lãi +45% Xu cuối Hiệp · Giảm 65% giá XP & Đổi Cửa Hàng · +5 Ticket trả sớm · Két giữ tối đa 180% Nợ kỳ sau · +18 mọi Ký hiệu · +110× Ký hiệu · +88× Mẫu hình · +95 May Mắn · +1500% thưởng cuối',
      },
    ],
  },
  cursed: {
    id: 'cursed',
    name: 'Huyết Ước',
    tagline: 'Chấp nhận nộp thêm thuế trên tiền thưởng mỗi lượt quay để đổi lấy hệ số nhân cực lớn',
    accentHex: '#EF4444',
    breakpoints: [
      {
        count: 2,
        summary: '+1.85× Ký hiệu và +1.48× Mẫu hình · Chịu thêm 8% thuế mỗi lượt quay',
      },
      {
        count: 4,
        summary: '+7.50× Ký hiệu và +6.00× Mẫu hình · +22 May Mắn · Chịu thêm 12% thuế mỗi lượt',
      },
      {
        count: 6,
        summary: '+22.50× Ký hiệu và +18.00× Mẫu hình · +42 May Mắn · +280% thưởng cuối · Chịu thêm 16% thuế',
      },
      {
        count: 8,
        summary: '+48.00× Ký hiệu và +38.40× Mẫu hình · +60 May Mắn · +520% thưởng cuối · Chịu thêm 22% thuế',
      },
      {
        count: 11,
        summary: '+85.0× Ký hiệu và +68.00× Mẫu hình · +80 May Mắn · +980% thưởng cuối · Chịu thêm 28% thuế',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 13 Bùa + Thần Baal-Vex): +145.0× Ký hiệu và +116.0× Mẫu hình · +110 May Mắn · +1600% thưởng cuối · Chịu thêm 35% thuế',
      },
    ],
  },
  hex666: {
    id: 'hex666',
    name: 'Huyết Ấn 666',
    tagline: 'Tận dụng các ô Số 6 (xuất hiện từ Kỳ hạn 10) để tăng sức mạnh và biến lời nguyền 6-6-6 thành tiền thưởng',
    accentHex: '#F43F5E',
    breakpoints: [
      {
        count: 2,
        summary:
          '+6.0× Ký hiệu (cộng thêm +0.40× cho mỗi Số 6 đã thấy) · +4.8× Mẫu hình · +18 May Mắn · Giảm 75% tiền mất khi dính 6-6-6 · Mỗi Số 6 xuất hiện tự trả thêm Xu',
      },
      {
        count: 4,
        summary:
          '+2.5% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +28.0× Ký hiệu (+1.40× mỗi Số 6) · +22.4× Mẫu hình (+1.12× mỗi Số 6) · +40 May Mắn · +300% thưởng cuối · Giảm 98% tiền mất khi dính 6-6-6',
      },
      {
        count: 6,
        summary:
          '+4.0% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +85.0× Ký hiệu (+3.00× mỗi Số 6) · +68.0× Mẫu hình (+2.40× mỗi Số 6) · +65 May Mắn · +950% thưởng cuối · ĐẢO NGƯỢC 6-6-6 thành tiền thưởng',
      },
      {
        count: 8,
        summary:
          '+5.5% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +145.0× Ký hiệu (+4.50× mỗi Số 6) · +116.0× Mẫu hình (+3.60× mỗi Số 6) · +85 May Mắn · +1550% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
      },
      {
        count: 10,
        summary:
          '+7.0% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +245.0× Ký hiệu (+7.50× mỗi Số 6) · +196.0× Mẫu hình (+6.00× mỗi Số 6) · +110 May Mắn · +2650% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
      },
      {
        count: 13,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 11 Bùa + Thần Abaddon-666): +9.0% tỉ lệ Số 6 · +450.0× Ký hiệu (+12.0× mỗi Số 6) · +360.0× Mẫu hình (+9.60× mỗi Số 6) · +145 May Mắn · +5000% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
      },
    ],
  },
  scholar: {
    id: 'scholar',
    name: 'Học Giả',
    tagline: 'Giúp bạn lên cấp nhanh hơn để mở nhiều ô Bùa và cộng thêm chỉ số theo từng Cấp độ hiện tại',
    accentHex: '#60A5FA',
    breakpoints: [
      {
        count: 2,
        summary:
          'Giảm 12% giá mua XP · Nhận thêm +2 XP mỗi Kỳ hạn · +1.50× Ký hiệu (+0.18× mỗi Cấp) và +1.20× Mẫu hình (+0.14× mỗi Cấp)',
      },
      {
        count: 4,
        summary:
          'Giảm 25% giá mua XP · Nhận thêm +4 XP mỗi Kỳ hạn · +5.50× Ký hiệu (+0.50× mỗi Cấp) · +4.40× Mẫu hình (+0.40× mỗi Cấp) · +2.0 May Mắn mỗi Cấp',
      },
      {
        count: 6,
        summary:
          'Giảm 45% giá mua XP · Nhận thêm +7 XP mỗi Kỳ hạn · +12.0× Ký hiệu (+1.00× mỗi Cấp) · +9.60× Mẫu hình (+0.80× mỗi Cấp) · +3.5 May Mắn mỗi Cấp · +200% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Giảm 55% giá mua XP · Nhận thêm +12 XP mỗi Kỳ hạn · +28.0× Ký hiệu (+2.20× mỗi Cấp) · +22.4× Mẫu hình (+1.76× mỗi Cấp) · +5.0 May Mắn mỗi Cấp · +500% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 10 Bùa + Thần Thoth-AI): Giảm 70% giá mua XP · +20 XP mỗi Kỳ hạn · +75.0× Ký hiệu (+6.0× mỗi Cấp) · +60.0× Mẫu hình (+4.8× mỗi Cấp) · +8.0 May Mắn mỗi Cấp · +1450% thưởng cuối',
      },
    ],
  },
  alchemist: {
    id: 'alchemist',
    name: 'Giả Kim',
    tagline: 'Càng sở hữu nhiều Lõi Công Nghệ thì chỉ số cộng thêm càng mạnh',
    accentHex: '#C084FC',
    breakpoints: [
      {
        count: 2,
        summary: '+1.00× Ký hiệu (+0.35× mỗi Lõi) và +0.80× Mẫu hình (+0.28× mỗi Lõi)',
      },
      {
        count: 4,
        summary:
          '+3.80× Ký hiệu (+0.90× mỗi Lõi), +3.00× Mẫu hình (+0.72× mỗi Lõi) và +8 May Mắn (+3 mỗi Lõi)',
      },
      {
        count: 6,
        summary:
          '+10.5× Ký hiệu (+1.80× mỗi Lõi), +8.40× Mẫu hình (+1.44× mỗi Lõi), +16 May Mắn (+5 mỗi Lõi) · +4 giá trị mọi Ký hiệu · +180% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+22.0× Ký hiệu (+3.60× mỗi Lõi), +17.6× Mẫu hình (+2.88× mỗi Lõi), +28 May Mắn (+8 mỗi Lõi) · +8 giá trị mọi Ký hiệu · +400% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+45.0× Ký hiệu (+6.50× mỗi Lõi), +36.0× Mẫu hình (+5.20× mỗi Lõi), +45 May Mắn (+11 mỗi Lõi) · +12 giá trị mọi Ký hiệu · +820% thưởng cuối',
      },
      {
        count: 13,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 11 Bùa + Thần Hermes-Core): +95.0× Ký hiệu (+12.5× mỗi Lõi), +76.0× Mẫu hình (+10.0× mỗi Lõi), +75 May Mắn (+16 mỗi Lõi) · +20 mọi Ký hiệu · +1950% thưởng cuối',
      },
    ],
  },

  // ============ 8 SPECIAL MECHANIC TRAITS ============
  ambush: {
    id: 'ambush',
    name: 'Phục Kích',
    tagline: 'Bỏ qua mẫu nhỏ để tích chuỗi lượt quay trượt, rồi dồn toàn bộ sức mạnh bùng nổ ở lượt trúng tiếp theo',
    accentHex: '#FB923C',
    breakpoints: [
      {
        count: 2,
        summary:
          'Bỏ qua mẫu Ngang-3 · +1.10× Ký hiệu · +0.88× Mẫu hình · Mỗi lượt quay trượt cộng +10 May Mắn và +1.0× hệ số bùng nổ cho lượt trúng tiếp theo',
      },
      {
        count: 4,
        summary:
          'Bỏ qua Ngang-3 & Dọc-3 · +6.50× Ký hiệu · +5.20× Mẫu hình · Mỗi lượt trượt cộng +18 May Mắn và +2.4× bùng nổ · 28% cơ hội hoàn lại +1 lượt quay khi trượt',
      },
      {
        count: 6,
        summary:
          '+19.50× Ký hiệu · +15.60× Mẫu hình · +235% thưởng cuối · Mỗi lượt trượt cộng +28 May Mắn & +3.8× bùng nổ · 42% hoàn lượt khi trượt · Giữ lại 50% chuỗi sau khi nổ',
      },
      {
        count: 8,
        summary:
          '+45.00× Ký hiệu · +36.00× Mẫu hình · +560% thưởng cuối · Mỗi lượt trượt cộng +42 May Mắn & +6.5× bùng nổ · 55% hoàn lượt · Giữ lại 70% chuỗi sau khi nổ',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Nyx-Shadow): +110.0× Ký hiệu · +88.0× Mẫu hình · +1550% thưởng cuối · Mỗi lượt trượt +65 May Mắn & +12.0× bùng nổ · 70% hoàn lượt · Giữ 90% chuỗi',
      },
    ],
  },
  harmony: {
    id: 'harmony',
    name: 'Hợp Lưu',
    tagline: 'Lối chơi đa tộc: kích hoạt càng nhiều Tộc/Hệ khác nhau trên kệ thì đội hình càng mạnh',
    accentHex: '#2DD4BF',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1.5× Ký hiệu, +1.2× Mẫu hình · Mỗi Tộc/Hệ đang kích hoạt cộng thêm +1.50× Ký hiệu, +1.20× Mẫu hình và +4 May Mắn',
      },
      {
        count: 4,
        summary:
          '+6.0× Ký hiệu, +4.8× Mẫu hình · Mỗi Tộc/Hệ đang kích hoạt cộng thêm +4.50× Ký hiệu, +3.60× Mẫu hình và +8 May Mắn',
      },
      {
        count: 6,
        summary:
          '+22.0× Ký hiệu, +17.6× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +14.5× Ký hiệu, +11.6× Mẫu hình, +15 May Mắn · +220% (+80% mỗi tộc) thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+45.0× Ký hiệu, +36.0× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +28.0× Ký hiệu, +22.4× Mẫu hình, +22 May Mắn · +450% (+140% mỗi tộc) thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+85.0× Ký hiệu, +68.0× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +48.0× Ký hiệu, +38.4× Mẫu hình, +32 May Mắn · +850% (+240% mỗi tộc) thưởng cuối',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 12 Bùa + Thần Orpheus-∞): +160× Ký hiệu, +128× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +95× Ký hiệu, +76× Mẫu hình, +45 May Mắn · +1600% (+480% mỗi tộc) thưởng cuối',
      },
    ],
  },
  tribute: {
    id: 'tribute',
    name: 'Hòm Phúc Lộc',
    tagline: 'Tích Điểm Phúc Lộc qua mỗi lượt quay (tăng mạnh ở Hiệp 2 và Hiệp 3), giữ điểm để nuôi Hào Quang hoặc Đập Hòm đổi quà lớn',
    accentHex: '#FACC15',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở quyền Đập Hòm Phúc Lộc · Giữ điểm qua kỳ tăng +8% tốc độ điểm mỗi kỳ (tối đa 5 kỳ) · Hào Quang (tối đa 6 tầng, mỗi 100 điểm = 1 tầng): +0.05× Ký hiệu, +0.04× Mẫu hình, +1 May Mắn mỗi tầng',
      },
      {
        count: 4,
        summary:
          'Tốc độ nhận điểm +33% (+11% mỗi kỳ giữ) · +0.20× Ký hiệu, +0.16× Mẫu hình · Hào Quang: +0.12× Ký hiệu, +0.09× Mẫu hình, +1 May Mắn mỗi 100 điểm (tối đa 6 tầng)',
      },
      {
        count: 6,
        summary:
          'Tốc độ nhận điểm +60% (+13% mỗi kỳ giữ) · +0.40× Ký hiệu, +0.32× Mẫu hình · Hào Quang: +0.20× Ký hiệu, +0.16× Mẫu hình, +1 May Mắn mỗi 100 điểm · Khi giữ từ 450 điểm trở lên: +8% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Tốc độ nhận điểm +100% (+18% mỗi kỳ giữ) · +14.0× Ký hiệu, +11.2× Mẫu hình, +28 May Mắn · Hào Quang: +0.45× Ký hiệu, +0.36× Mẫu hình, +2 May Mắn mỗi 100 điểm · +280% thưởng cuối',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Caishen-Vault): Tốc độ điểm +180% (+25% mỗi kỳ giữ) · +60.0× Ký hiệu, +48.0× Mẫu hình, +60 May Mắn · Hào Quang: +1.20× Ký hiệu, +0.96× Mẫu hình, +4 May Mắn mỗi 100 điểm · +1050% thưởng cuối',
      },
    ],
  },
  contraband: {
    id: 'contraband',
    name: 'Ngoại Binh',
    tagline: 'Kiếm Huy Hiệu Đen từ quay trúng, trả nợ sớm và hạ Boss để mua Vũ Khí Phá Boss và Hàng Lậu trong Chợ Đen',
    accentHex: '#34D399',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mở Kho Ngoại Binh Bậc 1 · +0.40× Ký hiệu, +0.32× Mẫu hình · Nhận +1 Huy Hiệu Đen mỗi lượt trúng & mẫu từ 4 ô, +3 cuối Hiệp, +8 khi hạ Boss, +6 khi trả nợ sớm',
      },
      {
        count: 4,
        summary:
          'Giảm 10% giá Kho Ngoại Binh · Mở Bậc 2 · +2.50× Ký hiệu, +2.00× Mẫu hình, +10 May Mắn · Nhận +2 Huy Hiệu Đen mỗi lượt trúng & mẫu từ 4 ô, +5 cuối Hiệp, +14 hạ Boss, +12 trả sớm',
      },
      {
        count: 6,
        summary:
          'Giảm 20% giá Kho Ngoại Binh · Mở Bậc 3 · +8.80× Ký hiệu, +7.04× Mẫu hình, +20 May Mắn · +110% thưởng cuối · Nhận +3 mỗi lượt trúng, +4 mẫu từ 4 ô, +8 cuối Hiệp, +22 hạ Boss, +20 trả sớm',
      },
      {
        count: 8,
        summary:
          'Giảm 32% giá Kho Ngoại Binh · +28.0× Ký hiệu, +22.4× Mẫu hình, +38 May Mắn · +360% thưởng cuối · Nhận +5 mỗi lượt trúng, +6 mẫu từ 4 ô, +14 cuối Hiệp, +36 hạ Boss, +32 trả sớm',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Kraken-Black): Giảm 45% giá Kho Ngoại Binh · +75.0× Ký hiệu, +60.0× Mẫu hình, +65 May Mắn · +1150% thưởng cuối · +8/trúng, +10/mẫu lớn, +24/Hiệp, +55/Boss, +45 trả sớm',
      },
    ],
  },
  blessed: {
    id: 'blessed',
    name: 'Ban Phước',
    tagline: 'Cho phép chọn 1 trong 7 Ký hiệu để Ban Phước — giúp ký hiệu đó xuất hiện dày hơn và có giá trị gốc cao hơn',
    accentHex: '#F472B6',
    breakpoints: [
      {
        count: 1,
        summary:
          'Chọn 1 Ký hiệu Ban Phước: +2 trọng số xuất hiện · +1 Giá trị gốc · +0.40× Ký hiệu và +0.32× Mẫu hình',
      },
      {
        count: 2,
        summary:
          'Ký hiệu Ban Phước nhận +4 trọng số · +2 Giá trị gốc · +1.50× Ký hiệu và +1.20× Mẫu hình',
      },
      {
        count: 3,
        summary:
          'Ký hiệu Ban Phước nhận +7 trọng số · +3 Giá trị gốc · +4.20× Ký hiệu · +3.36× Mẫu hình và +15 May Mắn',
      },
      {
        count: 4,
        summary:
          'Ký hiệu Ban Phước nhận +10 trọng số · +5 Giá trị gốc · +10.50× Ký hiệu · +8.40× Mẫu hình · +22 May Mắn · +160% thưởng cuối',
      },
      {
        count: 5,
        summary:
          'Ký hiệu Ban Phước nhận +13 trọng số · +7 Giá trị gốc · +28.00× Ký hiệu · +22.40× Mẫu hình · +35 May Mắn · +380% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Ký hiệu Ban Phước nhận +18 trọng số · +14 Giá trị gốc · +65.00× Ký hiệu · +52.00× Mẫu hình · +55 May Mắn · +820% thưởng cuối',
      },
      {
        count: 7,
        summary:
          'Ký hiệu Ban Phước nhận +24 trọng số · +22 Giá trị gốc · +115.0× Ký hiệu · +92.0× Mẫu hình · +75 May Mắn · +1400% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Ký hiệu Ban Phước nhận +30 trọng số · +30 Giá trị gốc · +165.0× Ký hiệu · +132.0× Mẫu hình · +92 May Mắn · +2050% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Seraphiel): Ký hiệu Ban Phước nhận +38 trọng số · +42 Giá trị gốc · +240.0× Ký hiệu · +192.0× Mẫu hình · +115 May Mắn · +2900% thưởng cuối',
      },
    ],
  },
  doomsday_dice: {
    id: 'doomsday_dice',
    name: 'Xúc Xắc Tận Thế',
    tagline: 'Mỗi lượt quay tung xúc xắc (1–6) để biến các ô lẻ chưa ghép mẫu thành Ký hiệu có tỉ lệ xuất hiện cao nhất, rất dễ nổ JACKPOT',
    accentHex: '#818CF8',
    breakpoints: [
      {
        count: 3,
        summary:
          'Tung 1 Xúc Xắc (1–6): biến 1–6 ô chưa thuộc Mẫu hình thành Ký hiệu có tỉ lệ cao nhất · +2.0× Ký hiệu, +1.6× Mẫu hình, +10 May Mắn · +15 Giá trị & +40% thưởng JACKPOT',
      },
      {
        count: 5,
        summary:
          'Tung 1 Xúc Xắc (1–6) và cộng thêm 2 ô (biến 3–8 ô thành Ký hiệu có tỉ lệ cao nhất) · +8.5× Ký hiệu, +6.8× Mẫu hình, +22 May Mắn · +120% thưởng cuối · +40 Giá trị & +120% thưởng JACKPOT',
      },
      {
        count: 7,
        summary:
          'Tung 2 Xúc Xắc (biến 2–12 ô thành Ký hiệu có tỉ lệ cao nhất) · +22.0× Ký hiệu, +17.6× Mẫu hình, +40 May Mắn · +300% thưởng cuối · +90 Giá trị & +250% thưởng JACKPOT',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Azathoth-D6): Tung 3 Xúc Xắc (mặt nhỏ nhất luôn từ 3 trở lên, biến 9–18 ô) · +80.0× Ký hiệu, +64.0× Mẫu hình, +85 May Mắn · +1200% thưởng cuối · +240 Giá trị & +750% thưởng JACKPOT',
      },
    ],
  },
  aegis: {
    id: 'aegis',
    name: 'Thánh Giáp',
    tagline: 'Tạo lớp Khiên bảo vệ giúp đỡ sát thương từ 6-6-6 hoặc thiếu nợ, đồng thời cộng thêm sức mạnh theo lượng Máu bạn đang có',
    accentHex: '#06B6D4',
    breakpoints: [
      {
        count: 2,
        summary:
          '+12 Khiên mỗi Kỳ hạn và +3 Khiên cuối Hiệp · Mỗi 10 Máu hiện tại cộng +0.18× Ký hiệu và +0.14× Mẫu hình · +6 May Mắn',
      },
      {
        count: 4,
        summary:
          '+22 Khiên mỗi Kỳ hạn và +6 Khiên cuối Hiệp · +10 Máu tối đa · Mỗi 10 Máu hiện tại cộng +0.55× Ký hiệu, +0.44× Mẫu hình và +1.5 May Mắn',
      },
      {
        count: 6,
        summary:
          '+36 Khiên mỗi Kỳ hạn và +10 Khiên cuối Hiệp · +20 Máu tối đa · Mỗi 10 Máu hiện tại cộng +1.45× Ký hiệu, +1.16× Mẫu hình, +2.5 May Mắn · +160% thưởng cuối',
      },
      {
        count: 9,
        summary:
          '+55 Khiên mỗi Kỳ hạn và +16 Khiên cuối Hiệp · +35 Máu tối đa · Mỗi 10 Máu hiện tại cộng +3.60× Ký hiệu, +2.88× Mẫu hình, +4.0 May Mắn · +480% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 10 Bùa + Thần Aegis-Prime): +90 Khiên mỗi Kỳ hạn và +28 Khiên cuối Hiệp · +60 Máu tối đa · Mỗi 10 Máu hiện tại cộng +8.50× Ký hiệu, +6.80× Mẫu hình, +6.5 May Mắn · Giảm 35% sát thương Máu · +1450% thưởng cuối',
      },
    ],
  },
  bloodfury: {
    id: 'bloodfury',
    name: 'Cuồng Huyết',
    tagline: 'Mất càng nhiều Máu thì hệ số nhân càng cao — đánh đổi sinh lực để lấy sức mạnh bùng nổ',
    accentHex: '#E11D48',
    breakpoints: [
      {
        count: 2,
        summary:
          'Mỗi 10 Máu đã mất cộng +0.55× Ký hiệu, +0.44× Mẫu hình và +3 May Mắn · Cộng thêm +0.60× Ký hiệu gốc',
      },
      {
        count: 4,
        summary:
          'Mỗi 10 Máu đã mất cộng +1.85× Ký hiệu, +1.48× Mẫu hình và +6 May Mắn · Khi Máu từ 60% trở xuống được cộng thêm +1 lượt quay mỗi Hiệp',
      },
      {
        count: 6,
        summary:
          'Mỗi 10 Máu đã mất cộng +4.80× Ký hiệu, +3.84× Mẫu hình và +10 May Mắn · +240% thưởng cuối · Khi Máu từ 50% trở xuống nhân thêm ×1.35 tổng thưởng',
      },
      {
        count: 8,
        summary:
          'Mỗi 10 Máu đã mất cộng +10.50× Ký hiệu, +8.40× Mẫu hình và +16 May Mắn · +620% thưởng cuối · Khi Máu từ 50% trở xuống nhân thêm ×1.60 tổng thưởng',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Vaelor-Huyết Đế): Mỗi 10 Máu đã mất cộng +24.0× Ký hiệu, +19.2× Mẫu hình và +25 May Mắn · +1650% thưởng cuối · Khi Máu từ 50% trở xuống nhân thêm ×2.10 tổng thưởng',
      },
    ],
  },
  four_horsemen: {
    id: 'four_horsemen',
    name: 'Tứ Mã',
    tagline: 'CHỈ tính tiền cho 3 Mẫu hình Chữ L (L-3, L-4, L-5) — toàn bộ 14 mẫu hình thường sẽ bị tắt khi kích hoạt tộc này',
    accentHex: '#CBD5E1',
    breakpoints: [
      {
        count: 1,
        summary:
          'CHẾ ĐỘ CHỮ L: Mở 3 Mẫu hình Chữ L (L-3, L-4, L-5) và tắt toàn bộ 14 mẫu hình thường · +1.20× Ký hiệu · +1.50× Mẫu hình · +15 May Mắn',
      },
      {
        count: 2,
        summary:
          'Tăng giá trị Chữ L (+1.5 L-3, +3.0 L-4, +6.5 L-5) · +3.80× Ký hiệu · +4.40× Mẫu hình · +28 May Mắn · +1 lượt quay mỗi Hiệp',
      },
      {
        count: 3,
        summary:
          'Tăng mạnh Chữ L (+3.5 L-3, +7.5 L-4, +16.0 L-5) · +10.50× Ký hiệu · +12.00× Mẫu hình · +45 May Mắn · +2 lượt quay mỗi Hiệp · +320% thưởng cuối',
      },
      {
        count: 4,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 3 Chiến Mã + Thần Thanatos-IV): +8.0 L-3, +18.0 L-4, +40.0 L-5 · +32.0× Ký hiệu · +36.0× Mẫu hình · +80 May Mắn · +3 lượt quay mỗi Hiệp · +1550% thưởng cuối',
      },
    ],
  },
  beast_tamer: {
    id: 'beast_tamer',
    name: 'Luyện Thú',
    tagline: 'Nuôi tối đa 1 Thần Thú trên kệ. Trước khi tính tiền mỗi lượt quay, Thần Thú ăn các ký hiệu lẻ không thuộc mẫu hình nào để nhả một phần Xu, tăng chỉ số và tiến hóa ở Cấp 10',
    accentHex: '#A3E635',
    breakpoints: [
      {
        count: 1,
        summary:
          'Chỉ nuôi tối đa 1 Thần Thú trên kệ · Trước khi tính tiền, Thần Thú ăn các ký hiệu lẻ hợp khẩu vị (không ăn 6-6-6), nhả lại 20% giá trị ô nhân với hệ số tăng theo cấp, đồng thời tích XP và tăng vĩnh viễn Hệ số Ký hiệu, Hệ số Mẫu hình và May Mắn. Đạt Cấp 10 sẽ Tiến Hóa mở kỹ năng đặc biệt.',
      },
    ],
  },

  exorcist: {
    id: 'exorcist',
    name: 'Thánh Tẩy',
    tagline: 'Tộc Độc Nhất — khắc tinh tuyệt đối của Số 6 và lời nguyền 6-6-6',
    accentHex: '#FEF08A',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          '55% cơ hội tự xóa mọi ô Số 6 và đổi thành ký hiệu khác. Mỗi Số 6 bị xóa cộng vĩnh viễn +0.25× Hệ số Ký hiệu.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Michaelis): Chặn 100% mọi ô Số 6 · Mỗi Số 6 bị xóa cộng +0.85× Ký hiệu và +0.68× Mẫu hình · +65.0× Ký hiệu, +52.0× Mẫu hình, +60 May Mắn · +1850% thưởng cuối',
      },
    ],
  },
  archfiend: {
    id: 'archfiend',
    name: 'Chúa Tể Lục Ấn',
    tagline: 'Tộc Độc Nhất — đảo ngược hoàn toàn lời nguyền 6-6-6 thành phần thưởng khổng lồ',
    accentHex: '#FB7185',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          'Miễn nhiễm sát thương và không mất tiền khi dính 6-6-6. Ngược lại, thưởng ngay +180% tổng tiền đã quay trong Hiệp và +1 Ticket.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Lucifer-IX): ĐẢO NGƯỢC 6-6-6 tối thượng · +5.5% tỉ lệ Số 6 (từ Kỳ hạn 10) · +85.0× Ký hiệu, +68.0× Mẫu hình, +65 May Mắn · +1100% thưởng cuối',
      },
    ],
  },
  sovereign: {
    id: 'sovereign',
    name: 'Đế Vương Vô Cực',
    tagline: 'Tộc Độc Nhất — khuếch đại toàn bộ các Tộc/Hệ khác và nhân thẳng tổng tiền thưởng cuối cùng',
    accentHex: '#FBBF24',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          'Cộng thêm +1 mốc cho mọi Tộc/Hệ nhiều mốc mà bạn đã có ít nhất 3 Bùa (cộng dồn tối đa +2 mốc tổng) · Nhân ×1.35 tổng tiền thưởng cuối cùng.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Imperator-Ω): Nhân ×2.50 tổng tiền thưởng cuối cùng · +80.0× Ký hiệu, +64.0× Mẫu hình, +75 May Mắn · +1750% thưởng cuối',
      },
    ],
  },
};

export const TRAIT_LIST: TraitDef[] = Object.values(TRAITS);
