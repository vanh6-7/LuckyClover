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
          '+1 Giá trị gốc Trái Cây · +2 trọng số xuất hiện · +0.35× Ký hiệu · +0.28× Mẫu hình',
      },
      {
        count: 4,
        summary:
          '+2 Giá trị gốc Trái Cây · +4 trọng số · +2.20× Ký hiệu · +1.80× Mẫu hình · +10 May Mắn',
      },
      {
        count: 6,
        summary:
          '+4 Giá trị gốc Trái Cây · +6 trọng số · +7.50× Ký hiệu · +6.00× Mẫu hình · +22 May Mắn · +85% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+7 Giá trị gốc Trái Cây · +8 trọng số · +15.00× Ký hiệu · +12.00× Mẫu hình · +34 May Mắn · +180% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+11 Giá trị gốc Trái Cây · +11 trọng số · +28.00× Ký hiệu · +22.40× Mẫu hình · +48 May Mắn · +340% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+16 Giá trị gốc Trái Cây · +16 trọng số · +50.00× Ký hiệu · +40.00× Mẫu hình · +64 May Mắn · +620% thưởng cuối',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 13 Bùa + Thần Sylvanis): +24 Giá trị gốc Trái Cây · +22 trọng số · +90.0× Ký hiệu · +72.0× Mẫu hình · +80 May Mắn · +1350% thưởng cuối',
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
          '+2 Giá trị gốc Chuông, Kim Cương, Rương, Số 7 (+2 trọng số) · +0.65× Ký hiệu · +0.52× Mẫu hình',
      },
      {
        count: 4,
        summary:
          '+4 Giá trị gốc nhóm Kho Báu (+4 trọng số) · +3.00× Ký hiệu · +2.40× Mẫu hình · +12 May Mắn',
      },
      {
        count: 6,
        summary:
          '+8 Giá trị gốc nhóm Kho Báu (+6 đến +10 trọng số) · +8.80× Ký hiệu · +7.00× Mẫu hình · +24 May Mắn · +100% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+13 Giá trị gốc nhóm Kho Báu (+8 đến +13 trọng số) · +16.00× Ký hiệu · +12.80× Mẫu hình · +36 May Mắn · +190% thưởng cuối',
      },
      {
        count: 11,
        summary:
          '+20 Giá trị gốc nhóm Kho Báu (+11 đến +17 trọng số) · +28.00× Ký hiệu · +22.40× Mẫu hình · +50 May Mắn · +350% thưởng cuối',
      },
      {
        count: 14,
        summary:
          '+28 Giá trị gốc nhóm Kho Báu (+14 đến +22 trọng số) · +48.00× Ký hiệu · +38.40× Mẫu hình · +66 May Mắn · +620% thưởng cuối',
      },
      {
        count: 19,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 17 Bùa + Thần Midas-09): +42 Giá trị gốc nhóm Kho Báu (+18 đến +28 trọng số) · +82.0× Ký hiệu · +66.0× Mẫu hình · +85 May Mắn · +1300% thưởng cuối',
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
          '+0.55× Ký hiệu · +0.85× Mẫu hình · Cộng +0.3 giá trị Ngang-3 và +0.6 Chéo-3, Dọc-3',
      },
      {
        count: 4,
        summary:
          '+2.60× Ký hiệu · +4.00× Mẫu hình · +14 May Mắn · Cộng +2.5 giá trị cho mọi Mẫu hình từ 4 ô trở lên',
      },
      {
        count: 6,
        summary:
          '+7.50× Ký hiệu · +10.50× Mẫu hình · +26 May Mắn · Cộng +6.5 giá trị mọi Mẫu hình từ 4 ô · +100% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+14.00× Ký hiệu · +19.00× Mẫu hình · +38 May Mắn · Cộng +12.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +200% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+25.00× Ký hiệu · +33.00× Mẫu hình · +52 May Mắn · Cộng +20.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +360% thưởng cuối',
      },
      {
        count: 13,
        summary:
          '+42.00× Ký hiệu · +54.00× Mẫu hình · +66 May Mắn · Cộng +30.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +620% thưởng cuối',
      },
      {
        count: 17,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 15 Bùa + Thần Euclidon): +70.0× Ký hiệu · +85.0× Mẫu hình · +80 May Mắn · Cộng +45.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +1200% thưởng cuối',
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
          '+10 May Mắn · +0.50× Ký hiệu · +0.40× Mẫu hình · 6% rơi +1 Ticket khi trúng mẫu từ 4 ô · Định Mệnh: 50% Bạo kích ×1.55 / 50% ×0.82',
      },
      {
        count: 4,
        summary:
          '+20 May Mắn · +2.60× Ký hiệu · +2.10× Mẫu hình · 12% rơi +1 Ticket · Định Mệnh: 50% Bạo kích ×1.75 / 50% ×0.82',
      },
      {
        count: 6,
        summary:
          '+34 May Mắn · +7.50× Ký hiệu · +6.00× Mẫu hình · +2 trọng số Cỏ 4 Lá/Kim Cương & +3 Số 7 · 20% rơi +1 Ticket · +90% thưởng cuối · Bạo kích ×2.00 / ×0.82',
      },
      {
        count: 8,
        summary:
          '+50 May Mắn · +14.50× Ký hiệu · +11.60× Mẫu hình · +3 trọng số Cỏ 4 Lá/Kim Cương & +4 Số 7 · 28% rơi +1 Ticket · +180% thưởng cuối · Bạo kích ×2.25 / ×0.80',
      },
      {
        count: 11,
        summary:
          '+68 May Mắn · +26.00× Ký hiệu · +20.80× Mẫu hình · +5 trọng số Cỏ 4 Lá/Kim Cương & +6 Số 7 · 38% rơi +1 Ticket · +320% thưởng cuối · Bạo kích ×2.55 / ×0.80',
      },
      {
        count: 15,
        summary:
          '+90 May Mắn · +44.00× Ký hiệu · +35.20× Mẫu hình · +7 trọng số Cỏ 4 Lá/Kim Cương & +9 Số 7 · 50% rơi +1 Ticket · +580% thưởng cuối · Bạo kích ×2.85 / ×0.80',
      },
      {
        count: 20,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 18 Bùa + Thần Tyche-X): +115 May Mắn · +75.0× Ký hiệu · +60.0× Mẫu hình · +10 trọng số Cỏ 4 Lá/Kim Cương & +12 Số 7 · 65% rơi +1 Ticket · +1050% thưởng cuối · Bạo kích ×3.20 / ×0.80',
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
          '+2 lượt quay mỗi Hiệp · +2 năng lượng tối đa Nút Đỏ · +2.20× Ký hiệu · +1.76× Mẫu hình · +10 May Mắn',
      },
      {
        count: 6,
        summary:
          '+3 lượt quay mỗi Hiệp · +2 năng lượng tối đa Nút Đỏ · +7.20× Ký hiệu · +5.76× Mẫu hình · +20 May Mắn · +90% thưởng cuối',
      },
      {
        count: 9,
        summary:
          '+4 lượt quay mỗi Hiệp · +3 năng lượng tối đa Nút Đỏ · +17.00× Ký hiệu · +13.60× Mẫu hình · +34 May Mắn · +220% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+6 lượt quay mỗi Hiệp · +4 năng lượng tối đa Nút Đỏ · +36.00× Ký hiệu · +28.80× Mẫu hình · +50 May Mắn · +480% thưởng cuối',
      },
      {
        count: 17,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 15 Bùa + Thần Chronos-Prime): +8 lượt quay mỗi Hiệp · +5 năng lượng Nút Đỏ · +72.0× Ký hiệu · +58.0× Mẫu hình · +70 May Mắn · +1050% thưởng cuối',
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
          'Lãi +3.5% Xu cuối Hiệp · Giảm 8% phí Đổi Cửa Hàng · Két giữ tối đa 22% Nợ kỳ sau · +0.70× Ký hiệu · +0.56× Mẫu hình',
      },
      {
        count: 4,
        summary:
          'Lãi +7% Xu cuối Hiệp · Giảm 14% giá mua XP & Đổi Cửa Hàng · +1 Ticket khi trả nợ sớm · Két giữ tối đa 34% Nợ kỳ sau · +3.50× Ký hiệu · +2.80× Mẫu hình · +12 May Mắn',
      },
      {
        count: 6,
        summary:
          'Lãi +11% Xu cuối Hiệp · Giảm 24% giá XP & Đổi Cửa Hàng · +2 Ticket trả sớm · Két giữ tối đa 52% Nợ kỳ sau · +2 giá trị mọi Ký hiệu · +12.5× Ký hiệu · +10.0× Mẫu hình · +26 May Mắn · +140% thưởng cuối',
      },
      {
        count: 9,
        summary:
          'Lãi +16% Xu cuối Hiệp · Giảm 34% giá XP & Đổi Cửa Hàng · +3 Ticket trả sớm · Két giữ tối đa 72% Nợ kỳ sau · +5 giá trị mọi Ký hiệu · +28.0× Ký hiệu · +22.4× Mẫu hình · +44 May Mắn · +320% thưởng cuối',
      },
      {
        count: 12,
        summary:
          'Lãi +22% Xu cuối Hiệp · Giảm 44% giá XP & Đổi Cửa Hàng · +3 Ticket trả sớm · Két giữ tối đa 95% Nợ kỳ sau · +8 giá trị mọi Ký hiệu · +52.0× Ký hiệu · +41.6× Mẫu hình · +62 May Mắn · +600% thưởng cuối',
      },
      {
        count: 16,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 14 Bùa + Thần Plutus-Rex): Lãi +30% Xu cuối Hiệp · Giảm 50% giá XP & Đổi Cửa Hàng · +4 Ticket trả sớm · Két giữ tối đa 125% Nợ kỳ sau · +12 mọi Ký hiệu · +92.0× Ký hiệu · +74.0× Mẫu hình · +80 May Mắn · +1250% thưởng cuối',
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
        summary: '+1.40× Ký hiệu và +1.12× Mẫu hình · Chịu thêm 8% thuế mỗi lượt quay',
      },
      {
        count: 4,
        summary: '+5.50× Ký hiệu và +4.40× Mẫu hình · +18 May Mắn · Chịu thêm 12% thuế mỗi lượt',
      },
      {
        count: 6,
        summary: '+16.50× Ký hiệu và +13.20× Mẫu hình · +34 May Mắn · +220% thưởng cuối · Chịu thêm 16% thuế',
      },
      {
        count: 8,
        summary: '+36.00× Ký hiệu và +28.80× Mẫu hình · +52 May Mắn · +460% thưởng cuối · Chịu thêm 22% thuế',
      },
      {
        count: 11,
        summary: '+68.00× Ký hiệu và +54.40× Mẫu hình · +72 May Mắn · +860% thưởng cuối · Chịu thêm 28% thuế',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 13 Bùa + Thần Baal-Vex): +125.0× Ký hiệu và +100.0× Mẫu hình · +95 May Mắn · +1600% thưởng cuối · Chịu thêm 35% thuế',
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
          '+2.20× Ký hiệu (+0.08× mỗi Số 6 đã thấy, tối đa 80) · +1.76× Mẫu hình · +12 May Mắn · Giảm 55% tiền mất khi dính 6-6-6 · Mỗi Số 6 xuất hiện tự trả thêm Xu',
      },
      {
        count: 4,
        summary:
          '+2.0% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +7.50× Ký hiệu (+0.18× mỗi Số 6) · +6.00× Mẫu hình (+0.14× mỗi Số 6) · +26 May Mắn · +110% thưởng cuối · Giảm 85% tiền mất khi dính 6-6-6',
      },
      {
        count: 6,
        summary:
          '+3.0% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +19.0× Ký hiệu (+0.28× mỗi Số 6) · +15.2× Mẫu hình (+0.22× mỗi Số 6) · +42 May Mắn · +260% thưởng cuối · ĐẢO NGƯỢC 6-6-6 thành tiền thưởng',
      },
      {
        count: 8,
        summary:
          '+4.2% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +36.0× Ký hiệu (+0.38× mỗi Số 6) · +28.8× Mẫu hình (+0.30× mỗi Số 6) · +58 May Mắn · +500% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
      },
      {
        count: 10,
        summary:
          '+5.5% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +56.0× Ký hiệu (+0.48× mỗi Số 6) · +44.8× Mẫu hình (+0.38× mỗi Số 6) · +76 May Mắn · +820% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
      },
      {
        count: 13,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 11 Bùa + Thần Abaddon-666): +7.0% tỉ lệ Số 6 · +80.0× Ký hiệu (+0.60× mỗi Số 6, tối đa 80) · +64.0× Mẫu hình (+0.48× mỗi Số 6) · +95 May Mắn · +1350% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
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
          'Giảm 12% giá mua XP · Nhận thêm +2 XP mỗi Kỳ hạn · +1.00× Ký hiệu (+0.16× mỗi Cấp) và +0.80× Mẫu hình (+0.12× mỗi Cấp)',
      },
      {
        count: 4,
        summary:
          'Giảm 24% giá mua XP · Nhận thêm +3 XP mỗi Kỳ hạn · +4.00× Ký hiệu (+0.45× mỗi Cấp) · +3.20× Mẫu hình (+0.36× mỗi Cấp) · +1.5 May Mắn mỗi Cấp',
      },
      {
        count: 6,
        summary:
          'Giảm 38% giá mua XP · Nhận thêm +6 XP mỗi Kỳ hạn · +11.0× Ký hiệu (+0.95× mỗi Cấp) · +8.80× Mẫu hình (+0.76× mỗi Cấp) · +2.5 May Mắn mỗi Cấp · +180% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Giảm 48% giá mua XP · Nhận thêm +9 XP mỗi Kỳ hạn · +25.0× Ký hiệu (+1.80× mỗi Cấp) · +20.0× Mẫu hình (+1.44× mỗi Cấp) · +3.8 May Mắn mỗi Cấp · +480% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 10 Bùa + Thần Thoth-AI): Giảm 60% giá mua XP · +14 XP mỗi Kỳ hạn · +48.0× Ký hiệu (+3.50× mỗi Cấp) · +38.4× Mẫu hình (+2.80× mỗi Cấp) · +5.0 May Mắn mỗi Cấp · +1400% thưởng cuối',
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
        summary: '+0.80× Ký hiệu (+0.30× mỗi Lõi) và +0.64× Mẫu hình (+0.24× mỗi Lõi)',
      },
      {
        count: 4,
        summary:
          '+3.00× Ký hiệu (+0.75× mỗi Lõi), +2.40× Mẫu hình (+0.60× mỗi Lõi) và +6 May Mắn (+2 mỗi Lõi)',
      },
      {
        count: 6,
        summary:
          '+8.50× Ký hiệu (+1.40× mỗi Lõi), +6.80× Mẫu hình (+1.12× mỗi Lõi), +14 May Mắn (+3 mỗi Lõi) · +3 giá trị mọi Ký hiệu · +160% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+18.0× Ký hiệu (+2.40× mỗi Lõi), +14.4× Mẫu hình (+1.92× mỗi Lõi), +22 May Mắn (+3.5 mỗi Lõi) · +6 giá trị mọi Ký hiệu · +380% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+30.0× Ký hiệu (+3.60× mỗi Lõi), +24.0× Mẫu hình (+2.88× mỗi Lõi), +32 May Mắn (+4 mỗi Lõi) · +10 giá trị mọi Ký hiệu · +720% thưởng cuối',
      },
      {
        count: 13,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 11 Bùa + Thần Hermes-Core): +45.0× Ký hiệu (+5.00× mỗi Lõi), +36.0× Mẫu hình (+4.00× mỗi Lõi), +40 May Mắn (+4 mỗi Lõi) · +14 mọi Ký hiệu · +1350% thưởng cuối',
      },
    ],
  },

  // ============ SPECIAL MECHANIC TRAITS ============
  ambush: {
    id: 'ambush',
    name: 'Phục Kích',
    tagline: 'Bỏ qua mẫu nhỏ để tích chuỗi lượt quay trượt, rồi dồn toàn bộ sức mạnh bùng nổ ở lượt trúng tiếp theo',
    accentHex: '#FB923C',
    breakpoints: [
      {
        count: 2,
        summary:
          'Bỏ qua mẫu Ngang-3 · +0.80× Ký hiệu · +0.64× Mẫu hình · Mỗi lượt quay trượt cộng +8 May Mắn và +0.45× hệ số bùng nổ cho lượt trúng tiếp theo',
      },
      {
        count: 4,
        summary:
          'Bỏ qua Ngang-3 & Dọc-3 · +4.00× Ký hiệu · +3.20× Mẫu hình · Mỗi lượt trượt cộng +14 May Mắn và +0.90× bùng nổ · 24% cơ hội hoàn lại +1 lượt quay khi trượt',
      },
      {
        count: 6,
        summary:
          '+13.50× Ký hiệu · +10.80× Mẫu hình · +180% thưởng cuối · Mỗi lượt trượt cộng +22 May Mắn & +1.50× bùng nổ · 35% hoàn lượt khi trượt · Giữ lại 45% chuỗi sau khi nổ',
      },
      {
        count: 8,
        summary:
          '+30.00× Ký hiệu · +24.00× Mẫu hình · +450% thưởng cuối · Mỗi lượt trượt cộng +32 May Mắn & +2.40× bùng nổ · 45% hoàn lượt · Giữ lại 60% chuỗi sau khi nổ',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Nyx-Shadow): +65.0× Ký hiệu · +52.0× Mẫu hình · +1050% thưởng cuối · Mỗi lượt trượt +45 May Mắn & +4.00× bùng nổ · 55% hoàn lượt · Giữ 75% chuỗi',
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
          '+0.60× Ký hiệu, +0.48× Mẫu hình · Mỗi Tộc/Hệ kích hoạt (tối đa 12) cộng thêm +0.40× Ký hiệu, +0.32× Mẫu hình và +2 May Mắn',
      },
      {
        count: 4,
        summary:
          '+2.50× Ký hiệu, +2.00× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng thêm +1.00× Ký hiệu, +0.80× Mẫu hình và +3 May Mắn',
      },
      {
        count: 6,
        summary:
          '+7.50× Ký hiệu, +6.00× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +2.00× Ký hiệu, +1.60× Mẫu hình, +4 May Mắn · +80% (+14% mỗi tộc) thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+14.0× Ký hiệu, +11.2× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +3.50× Ký hiệu, +2.80× Mẫu hình, +5 May Mắn · +200% (+25% mỗi tộc) thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+22.0× Ký hiệu, +17.6× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +5.20× Ký hiệu, +4.16× Mẫu hình, +5 May Mắn · +400% (+40% mỗi tộc) thưởng cuối',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 12 Bùa + Thần Orpheus-∞): +32.0× Ký hiệu, +25.6× Mẫu hình · Mỗi Tộc/Hệ kích hoạt (tối đa 12) cộng +8.00× Ký hiệu, +6.40× Mẫu hình, +6 May Mắn · +750% (+65% mỗi tộc) thưởng cuối',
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
          'Mở quyền Đập Hòm Phúc Lộc · +0.40× Ký hiệu, +0.32× Mẫu hình · Giữ điểm qua kỳ tăng +8% tốc độ điểm mỗi kỳ (tối đa 5 kỳ) · Hào Quang (tối đa 6 tầng, mỗi 100 điểm): +0.10× Ký hiệu, +0.08× Mẫu hình, +1 May Mắn',
      },
      {
        count: 4,
        summary:
          'Tốc độ nhận điểm +37% (+10% mỗi kỳ giữ) · +2.60× Ký hiệu, +2.08× Mẫu hình, +10 May Mắn · Hào Quang: +0.22× Ký hiệu, +0.18× Mẫu hình, +1 May Mắn mỗi 100 điểm (tối đa 6 tầng)',
      },
      {
        count: 6,
        summary:
          'Tốc độ nhận điểm +77% (+13% mỗi kỳ giữ) · +9.50× Ký hiệu, +7.60× Mẫu hình, +22 May Mắn · Hào Quang: +0.40× Ký hiệu, +0.32× Mẫu hình, +2 May Mắn mỗi 100 điểm · +90% thưởng cuối (+140% khi giữ ≥ 450 điểm)',
      },
      {
        count: 8,
        summary:
          'Tốc độ nhận điểm +129% (+16% mỗi kỳ giữ) · +32.0× Ký hiệu, +25.6× Mẫu hình, +44 May Mắn · Hào Quang: +0.70× Ký hiệu, +0.56× Mẫu hình, +3 May Mắn mỗi 100 điểm · +420% thưởng cuối',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Caishen-Vault): Tốc độ điểm +200% (+20% mỗi kỳ giữ) · +92.0× Ký hiệu, +74.0× Mẫu hình, +75 May Mắn · Hào Quang: +1.10× Ký hiệu, +0.88× Mẫu hình, +4 May Mắn mỗi 100 điểm · +1350% thưởng cuối',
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
          'Mở Kho Ngoại Binh Bậc 1 · +0.50× Ký hiệu, +0.40× Mẫu hình · Nhận +1 Huy Hiệu Đen mỗi lượt trúng & mẫu từ 4 ô, +3 cuối Hiệp, +8 khi hạ Boss, +6 khi trả nợ sớm',
      },
      {
        count: 4,
        summary:
          'Giảm 10% giá Kho Ngoại Binh · Mở Bậc 2 · +3.20× Ký hiệu, +2.56× Mẫu hình, +12 May Mắn · Nhận +2 Huy Hiệu Đen mỗi lượt trúng & mẫu từ 4 ô, +5 cuối Hiệp, +14 hạ Boss, +12 trả sớm',
      },
      {
        count: 6,
        summary:
          'Giảm 20% giá Kho Ngoại Binh · Mở Bậc 3 · +11.0× Ký hiệu, +8.80× Mẫu hình, +24 May Mắn · +140% thưởng cuối · Nhận +3 mỗi lượt trúng, +4 mẫu từ 4 ô, +8 cuối Hiệp, +22 hạ Boss, +20 trả sớm',
      },
      {
        count: 8,
        summary:
          'Giảm 30% giá Kho Ngoại Binh · +34.0× Ký hiệu, +27.2× Mẫu hình, +44 May Mắn · +440% thưởng cuối · Nhận +5 mỗi lượt trúng, +6 mẫu từ 4 ô, +14 cuối Hiệp, +34 hạ Boss, +30 trả sớm',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Kraken-Black): Giảm 40% giá Kho Ngoại Binh · +90.0× Ký hiệu, +72.0× Mẫu hình, +75 May Mắn · +1300% thưởng cuối · +7/trúng, +9/mẫu lớn, +20/Hiệp, +48/Boss, +40 trả sớm',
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
          'Chọn 1 Ký hiệu Ban Phước: +2 trọng số xuất hiện · +1 Giá trị gốc · +0.35× Ký hiệu và +0.28× Mẫu hình',
      },
      {
        count: 2,
        summary:
          'Ký hiệu Ban Phước nhận +4 trọng số · +2 Giá trị gốc · +1.30× Ký hiệu và +1.04× Mẫu hình',
      },
      {
        count: 3,
        summary:
          'Ký hiệu Ban Phước nhận +6 trọng số · +3 Giá trị gốc · +3.50× Ký hiệu · +2.80× Mẫu hình và +12 May Mắn',
      },
      {
        count: 4,
        summary:
          'Ký hiệu Ban Phước nhận +9 trọng số · +5 Giá trị gốc · +8.20× Ký hiệu · +6.56× Mẫu hình · +20 May Mắn · +110% thưởng cuối',
      },
      {
        count: 5,
        summary:
          'Ký hiệu Ban Phước nhận +12 trọng số · +7 Giá trị gốc · +16.50× Ký hiệu · +13.20× Mẫu hình · +30 May Mắn · +230% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Ký hiệu Ban Phước nhận +15 trọng số · +11 Giá trị gốc · +29.00× Ký hiệu · +23.20× Mẫu hình · +44 May Mắn · +420% thưởng cuối',
      },
      {
        count: 7,
        summary:
          'Ký hiệu Ban Phước nhận +19 trọng số · +15 Giá trị gốc · +46.00× Ký hiệu · +36.80× Mẫu hình · +58 May Mắn · +680% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Ký hiệu Ban Phước nhận +24 trọng số · +20 Giá trị gốc · +66.00× Ký hiệu · +52.80× Mẫu hình · +72 May Mắn · +980% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Seraphiel): Ký hiệu Ban Phước nhận +30 trọng số · +26 Giá trị gốc · +92.0× Ký hiệu · +74.0× Mẫu hình · +85 May Mắn · +1350% thưởng cuối',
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
          'Tung 1 Xúc Xắc (1–6): biến 1–6 ô chưa thuộc Mẫu hình thành Ký hiệu có tỉ lệ cao nhất · +0.70× Ký hiệu, +0.55× Mẫu hình, +6 May Mắn · +6.0 Giá trị JACKPOT',
      },
      {
        count: 5,
        summary:
          'Tung 1 Xúc Xắc (1–6) và cộng thêm 1 ô (biến 2–7 ô thành Ký hiệu có tỉ lệ cao nhất) · +3.00× Ký hiệu, +2.40× Mẫu hình, +14 May Mắn · +50% thưởng cuối · +14.0 Giá trị & +25% thưởng JACKPOT',
      },
      {
        count: 7,
        summary:
          'Tung 2 Xúc Xắc (biến 2–12 ô thành Ký hiệu có tỉ lệ cao nhất) · +10.5× Ký hiệu, +8.40× Mẫu hình, +26 May Mắn · +160% thưởng cuối · +28.0 Giá trị & +60% thưởng JACKPOT',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Azathoth-D6): Tung 2 Xúc Xắc và cộng thêm 2 ô (mặt nhỏ nhất luôn từ 3 trở lên, biến 8–14 ô; kết hợp Azathoth-D6 thành 3 viên) · +48.0× Ký hiệu, +38.0× Mẫu hình, +55 May Mắn · +750% thưởng cuối · +55.0 Giá trị & +110% thưởng JACKPOT',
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
          '+10 Khiên mỗi Kỳ hạn và +3 Khiên cuối Hiệp · Mỗi 10 Máu hiện tại (tối đa 200 Máu) cộng +0.16× Ký hiệu và +0.13× Mẫu hình · +6 May Mắn',
      },
      {
        count: 4,
        summary:
          '+18 Khiên mỗi Kỳ hạn và +5 Khiên cuối Hiệp · +10 Máu tối đa · Mỗi 10 Máu hiện tại cộng +0.50× Ký hiệu, +0.40× Mẫu hình và +1.4 May Mắn',
      },
      {
        count: 6,
        summary:
          '+30 Khiên mỗi Kỳ hạn và +8 Khiên cuối Hiệp · +20 Máu tối đa · Mỗi 10 Máu hiện tại cộng +1.35× Ký hiệu, +1.08× Mẫu hình, +2.2 May Mắn · +160% thưởng cuối',
      },
      {
        count: 9,
        summary:
          '+48 Khiên mỗi Kỳ hạn và +14 Khiên cuối Hiệp · +32 Máu tối đa · Mỗi 10 Máu hiện tại cộng +3.10× Ký hiệu, +2.48× Mẫu hình, +3.4 May Mắn · +460% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 10 Bùa + Thần Aegis-Prime): +75 Khiên mỗi Kỳ hạn và +22 Khiên cuối Hiệp · +50 Máu tối đa · Mỗi 10 Máu hiện tại cộng +6.20× Ký hiệu, +5.00× Mẫu hình, +5.0 May Mắn · Giảm 30% sát thương Máu · +1350% thưởng cuối',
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
          'Mỗi 10 Máu đã mất (tối đa 120 Máu) cộng +0.45× Ký hiệu, +0.36× Mẫu hình và +2.5 May Mắn · Cộng thêm +0.50× Ký hiệu gốc',
      },
      {
        count: 4,
        summary:
          'Mỗi 10 Máu đã mất cộng +1.35× Ký hiệu, +1.08× Mẫu hình và +4.5 May Mắn · Khi Máu từ 60% trở xuống được cộng thêm +1 lượt quay mỗi Hiệp',
      },
      {
        count: 6,
        summary:
          'Mỗi 10 Máu đã mất cộng +3.20× Ký hiệu, +2.56× Mẫu hình và +7 May Mắn · +200% thưởng cuối · Khi Máu từ 50% trở xuống nhân thêm ×1.15 tổng thưởng',
      },
      {
        count: 8,
        summary:
          'Mỗi 10 Máu đã mất cộng +6.50× Ký hiệu, +5.20× Mẫu hình và +10 May Mắn · +520% thưởng cuối · Khi Máu từ 50% trở xuống nhân thêm ×1.22 tổng thưởng',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Vaelor-Huyết Đế): Mỗi 10 Máu đã mất cộng +13.0× Ký hiệu, +10.4× Mẫu hình và +14 May Mắn · +1350% thưởng cuối · Khi Máu từ 50% trở xuống nhân thêm ×1.30 tổng thưởng',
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
          'CHẾ ĐỘ CHỮ L: Mở 3 Mẫu hình Chữ L (L-3, L-4, L-5) và tắt toàn bộ 14 mẫu hình thường · +0.30× Ký hiệu · +0.40× Mẫu hình · +6 May Mắn',
      },
      {
        count: 2,
        summary:
          'Tăng giá trị Chữ L (+1.2 L-3, +2.4 L-4, +5.0 L-5) · +4.20× Ký hiệu · +4.60× Mẫu hình · +26 May Mắn · +1 lượt quay mỗi Hiệp',
      },
      {
        count: 3,
        summary:
          'Tăng mạnh Chữ L (+2.8 L-3, +6.0 L-4, +12.5 L-5) · +14.50× Ký hiệu · +15.50× Mẫu hình · +42 May Mắn · +1 lượt quay mỗi Hiệp · +300% thưởng cuối',
      },
      {
        count: 4,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 3 Chiến Mã + Thần Thanatos-IV): +5.5 L-3, +12.5 L-4, +26.0 L-5 · +55.0× Ký hiệu · +52.0× Mẫu hình · +70 May Mắn · +2 lượt quay mỗi Hiệp · +1250% thưởng cuối',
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
          'Chỉ nuôi tối đa 1 Thần Thú trên kệ · Trước khi tính tiền, Thần Thú ăn các ký hiệu lẻ hợp khẩu vị (không ăn 6-6-6), nhả lại 20% giá trị ô nhân với hệ số tăng theo cấp, tích XP và tăng chỉ số vĩnh viễn (tối đa 800 ô tích lũy). Đạt Cấp 10 sẽ Tiến Hóa mở kỹ năng đặc biệt.',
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
          '55% cơ hội tự xóa mọi ô Số 6 và đổi thành ký hiệu khác. Mỗi Số 6 bị xóa (tối đa 120) cộng vĩnh viễn +0.22× Hệ số Ký hiệu.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Michaelis): Chặn 100% mọi ô Số 6 · Mỗi Số 6 bị xóa cộng +0.45× Ký hiệu và +0.36× Mẫu hình · +75.0× Ký hiệu, +60.0× Mẫu hình, +65 May Mắn · +1500% thưởng cuối',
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
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Lucifer-IX): ĐẢO NGƯỢC 6-6-6 tối thượng · +5.0% tỉ lệ Số 6 (từ Kỳ hạn 10) · +105.0× Ký hiệu, +84.0× Mẫu hình, +75 May Mắn · +1550% thưởng cuối',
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
          'Cộng thêm +1 mốc cho mọi Tộc/Hệ đa mốc mà bạn đã có ít nhất 3 Bùa (cộng dồn tối đa +2 mốc tổng) · Nhân ×1.25 tổng tiền thưởng cuối cùng.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Imperator-Ω): Nhân ×1.50 tổng tiền thưởng cuối cùng · +95.0× Ký hiệu, +76.0× Mẫu hình, +75 May Mắn · +1450% thưởng cuối',
      },
    ],
  },
};

export const TRAIT_LIST: TraitDef[] = Object.values(TRAITS);
