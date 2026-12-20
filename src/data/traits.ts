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
          '+1.2 Giá trị gốc Trái Cây · +2.4 trọng số xuất hiện · +0.42× Ký hiệu · +0.34× Mẫu hình',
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
          '+9 Giá trị gốc Trái Cây · +8 trọng số · +18.00× Ký hiệu · +14.40× Mẫu hình · +36 May Mắn · +200% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+14 Giá trị gốc Trái Cây · +11 trọng số · +32.00× Ký hiệu · +25.60× Mẫu hình · +52 May Mắn · +360% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+21 Giá trị gốc Trái Cây · +16 trọng số · +54.00× Ký hiệu · +43.20× Mẫu hình · +72 May Mắn · +600% thưởng cuối',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 13 Bùa + Thần Sylvanis): +32 Giá trị gốc Trái Cây · +22 trọng số · +88.0× Ký hiệu · +70.4× Mẫu hình · +95 May Mắn · +1200% thưởng cuối',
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
          '+2.5 Giá trị gốc Chuông, Kim Cương, Rương, Số 7 (+3 trọng số) · +0.81× Ký hiệu · +0.65× Mẫu hình',
      },
      {
        count: 4,
        summary:
          '+5 Giá trị gốc nhóm Kho Báu (+5 trọng số) · +3.75× Ký hiệu · +3.00× Mẫu hình · +15 May Mắn',
      },
      {
        count: 6,
        summary:
          '+8 Giá trị gốc nhóm Kho Báu (+6 đến +10 trọng số) · +8.80× Ký hiệu · +7.00× Mẫu hình · +24 May Mắn · +90% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+15 Giá trị gốc nhóm Kho Báu (+8 đến +13 trọng số) · +18.00× Ký hiệu · +14.40× Mẫu hình · +38 May Mắn · +210% thưởng cuối',
      },
      {
        count: 11,
        summary:
          '+18 Giá trị gốc nhóm Kho Báu (+11 đến +17 trọng số) · +32.00× Ký hiệu · +25.60× Mẫu hình · +54 May Mắn · +380% thưởng cuối',
      },
      {
        count: 14,
        summary:
          '+26 Giá trị gốc nhóm Kho Báu (+14 đến +22 trọng số) · +52.00× Ký hiệu · +41.60× Mẫu hình · +74 May Mắn · +620% thưởng cuối',
      },
      {
        count: 19,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 17 Bùa + Thần Midas-09): +38 Giá trị gốc nhóm Kho Báu (+18 đến +28 trọng số) · +92.0× Ký hiệu · +73.6× Mẫu hình · +100 May Mắn · +1350% thưởng cuối',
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
          '+7.50× Ký hiệu · +10.50× Mẫu hình · +26 May Mắn · Cộng +6.5 giá trị mọi Mẫu hình từ 4 ô · +90% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+13.50× Ký hiệu · +18.00× Mẫu hình · +38 May Mắn · Cộng +12.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +170% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+23.00× Ký hiệu · +30.00× Mẫu hình · +52 May Mắn · Cộng +16.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +300% thưởng cuối',
      },
      {
        count: 13,
        summary:
          '+36.00× Ký hiệu · +46.00× Mẫu hình · +68 May Mắn · Cộng +24.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +450% thưởng cuối',
      },
      {
        count: 17,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 15 Bùa + Thần Euclidon): +48.0× Ký hiệu · +60.0× Mẫu hình · +84 May Mắn · Cộng +34.0 giá trị mọi Mẫu hình từ 4 ô & JACKPOT · +780% thưởng cuối',
      },
    ],
  },
  fortune: {
    id: 'fortune',
    name: 'Mệnh Số',
    tagline: 'Rủi ro cao, thưởng lớn: mỗi lượt trúng tung đồng xu Định Mệnh để nhân Bạo kích cực mạnh hoặc giảm xuống ×0.75, kèm cơ hội rơi Ticket',
    accentHex: '#A855F7',
    breakpoints: [
      {
        count: 2,
        summary:
          '+10 May Mắn · +0.50× Ký hiệu · +0.40× Mẫu hình · 6% rơi +1 Ticket khi trúng mẫu từ 4 ô · Định Mệnh: 50% Bạo kích ×1.65 / 50% ×0.75',
      },
      {
        count: 4,
        summary:
          '+20 May Mắn · +2.60× Ký hiệu · +2.10× Mẫu hình · 12% rơi +1 Ticket · Định Mệnh: 50% Bạo kích ×1.90 / 50% ×0.75',
      },
      {
        count: 6,
        summary:
          '+34 May Mắn · +7.50× Ký hiệu · +6.00× Mẫu hình · +2 trọng số Cỏ 4 Lá/Kim Cương & +3 Số 7 · 20% rơi +1 Ticket · +85% thưởng cuối · Bạo kích ×2.20 / ×0.75',
      },
      {
        count: 8,
        summary:
          '+52 May Mắn · +18.00× Ký hiệu · +14.40× Mẫu hình · +3 trọng số Cỏ 4 Lá/Kim Cương & +4 Số 7 · 28% rơi +1 Ticket · +210% thưởng cuối · Bạo kích ×2.75 / ×0.75',
      },
      {
        count: 11,
        summary:
          '+72 May Mắn · +36.00× Ký hiệu · +28.80× Mẫu hình · +5 trọng số Cỏ 4 Lá/Kim Cương & +6 Số 7 · 36% rơi +1 Ticket · +420% thưởng cuối · Bạo kích ×3.25 / ×0.75',
      },
      {
        count: 15,
        summary:
          '+100 May Mắn · +64.00× Ký hiệu · +51.20× Mẫu hình · +7 trọng số Cỏ 4 Lá/Kim Cương & +9 Số 7 · 42% rơi +1 Ticket · +740% thưởng cuối · Bạo kích ×4.00 / ×0.75',
      },
      {
        count: 20,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 18 Bùa + Thần Tyche-X): +135 May Mắn · +124.0× Ký hiệu · +99.2× Mẫu hình · +10 trọng số Cỏ 4 Lá/Kim Cương & +12 Số 7 · 45% rơi +1 Ticket · +1750% thưởng cuối · Bạo kích ×5.20 / ×0.75',
      },
    ],
  },
  clockwork: {
    id: 'clockwork',
    name: 'Cơ Giới',
    tagline: 'Tăng thêm nhiều lượt quay trong mỗi Hiệp, mở rộng sức chứa Nút Đỏ và khuếch đại thưởng cuối khi kích hoạt Nút Đỏ',
    accentHex: '#F97316',
    breakpoints: [
      {
        count: 2,
        summary:
          '+1 lượt quay mỗi Hiệp · +1 năng lượng tối đa Nút Đỏ · +0.46× Ký hiệu · +0.36× Mẫu hình',
      },
      {
        count: 4,
        summary:
          '+2 lượt quay mỗi Hiệp · +2 năng lượng Nút Đỏ · Kích hoạt Nút Đỏ cộng +16% tổng thưởng suốt Hiệp · +3.20× Ký hiệu · +2.56× Mẫu hình · +14 May Mắn',
      },
      {
        count: 6,
        summary:
          '+3 lượt quay mỗi Hiệp · +2 năng lượng Nút Đỏ · Kích hoạt Nút Đỏ cộng +28% tổng thưởng suốt Hiệp · +11.50× Ký hiệu · +9.20× Mẫu hình · +28 May Mắn · +160% thưởng cuối',
      },
      {
        count: 9,
        summary:
          '+4 lượt quay mỗi Hiệp · +3 năng lượng Nút Đỏ · Kích hoạt Nút Đỏ cộng +40% tổng thưởng suốt Hiệp · +26.00× Ký hiệu · +20.80× Mẫu hình · +46 May Mắn · +380% thưởng cuối',
      },
      {
        count: 12,
        summary:
          '+6 lượt quay mỗi Hiệp · +4 năng lượng Nút Đỏ · Kích hoạt Nút Đỏ cộng +55% tổng thưởng suốt Hiệp · +48.00× Ký hiệu · +38.40× Mẫu hình · +68 May Mắn · +720% thưởng cuối',
      },
      {
        count: 17,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 15 Bùa + Thần Chronos-Prime): +8 lượt quay mỗi Hiệp · +5 năng lượng Nút Đỏ · Kích hoạt Nút Đỏ cộng +65% tổng thưởng suốt Hiệp · +82.0× Ký hiệu · +65.6× Mẫu hình · +90 May Mắn · +1150% thưởng cuối',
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
          'Lãi +2.5% Xu cuối Hiệp (trần 2% Nợ) · Giảm 6% phí Đổi Cửa Hàng · Két giữ tối đa 20% Nợ kỳ sau · +0.70× Ký hiệu · +0.56× Mẫu hình',
      },
      {
        count: 4,
        summary:
          'Lãi +4.5% Xu cuối Hiệp (trần 3.2% Nợ) · Giảm 12% giá mua XP & Đổi Cửa Hàng · +1 Ticket khi trả nợ sớm · Két giữ tối đa 26% Nợ kỳ sau · +3.50× Ký hiệu · +2.80× Mẫu hình · +12 May Mắn',
      },
      {
        count: 6,
        summary:
          'Lãi +7% Xu cuối Hiệp (trần 4.5% Nợ) · Giảm 18% giá XP & Đổi Cửa Hàng · +2 Ticket trả sớm · Két giữ tối đa 36% Nợ kỳ sau · +2 giá trị mọi Ký hiệu · +12.5× Ký hiệu · +10.0× Mẫu hình · +26 May Mắn · +120% thưởng cuối',
      },
      {
        count: 9,
        summary:
          'Lãi +10% Xu cuối Hiệp (trần 6% Nợ) · Giảm 24% giá XP & Đổi Cửa Hàng · +3 Ticket trả sớm · Két giữ tối đa 46% Nợ kỳ sau · +5 giá trị mọi Ký hiệu · +26.0× Ký hiệu · +20.8× Mẫu hình · +44 May Mắn · +260% thưởng cuối',
      },
      {
        count: 12,
        summary:
          'Lãi +13% Xu cuối Hiệp (trần 7.5% Nợ) · Giảm 30% giá XP & Đổi Cửa Hàng · +3 Ticket trả sớm · Két giữ tối đa 48% Nợ kỳ sau · +8 giá trị mọi Ký hiệu · +42.0× Ký hiệu · +33.6× Mẫu hình · +62 May Mắn · +420% thưởng cuối',
      },
      {
        count: 16,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 14 Bùa + Thần Plutus-Rex): Lãi +16% Xu cuối Hiệp (trần 9% Nợ) · Giảm 35% giá XP & Đổi Cửa Hàng · +4 Ticket trả sớm · Két giữ tối đa 50% Nợ kỳ sau · +8 mọi Ký hiệu · +58.0× Ký hiệu · +46.4× Mẫu hình · +80 May Mắn · +650% thưởng cuối',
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
        summary: '+15.50× Ký hiệu và +12.40× Mẫu hình · +34 May Mắn · +180% thưởng cuối · Chịu thêm 16% thuế',
      },
      {
        count: 8,
        summary: '+38.00× Ký hiệu và +30.40× Mẫu hình · +56 May Mắn · +400% thưởng cuối · Chịu thêm 22% thuế',
      },
      {
        count: 11,
        summary: '+74.00× Ký hiệu và +59.20× Mẫu hình · +86 May Mắn · +860% thưởng cuối · Giảm 35% sát thương Máu · Chịu thêm 26% thuế',
      },
      {
        count: 15,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 13 Bùa + Thần Baal-Vex): +136.0× Ký hiệu và +108.8× Mẫu hình · +116 May Mắn · +1820% thưởng cuối · Giảm 55% sát thương Máu · Chịu thêm 32% thuế',
      },
    ],
  },
  hex666: {
    id: 'hex666',
    name: 'Huyết Ấn 666',
    tagline: 'Tận dụng các ô Số 6 (xuất hiện từ Kỳ hạn 10, trần 24%) để tăng sức mạnh và đảo ngược lời nguyền 6-6-6 thành tiền thưởng',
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
          '+2.0% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +7.50× Ký hiệu (+0.18× mỗi Số 6) · +6.00× Mẫu hình (+0.14× mỗi Số 6) · +26 May Mắn · +100% thưởng cuối · Giảm 85% tiền mất khi dính 6-6-6',
      },
      {
        count: 6,
        summary:
          '+3.0% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +18.0× Ký hiệu (+0.26× mỗi Số 6) · +14.4× Mẫu hình (+0.21× mỗi Số 6) · +42 May Mắn · +200% thưởng cuối · ĐẢO NGƯỢC 6-6-6 (+65% tiền hiệp, tối đa 12% Nợ, giảm 50%/25% nếu lặp trong Hiệp)',
      },
      {
        count: 8,
        summary:
          '+4.2% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +34.0× Ký hiệu (+0.36× mỗi Số 6) · +27.2× Mẫu hình (+0.29× mỗi Số 6) · +60 May Mắn · +380% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
      },
      {
        count: 10,
        summary:
          '+5.5% tỉ lệ ra Số 6 (từ Kỳ hạn 10) · +44.0× Ký hiệu (+0.38× mỗi Số 6) · +35.2× Mẫu hình (+0.30× mỗi Số 6) · +68 May Mắn · +480% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 10 Bùa + Thần Abaddon-666): +7.0% tỉ lệ Số 6 · +62.0× Ký hiệu (+0.45× mỗi Số 6, tối đa 80) · +49.6× Mẫu hình (+0.36× mỗi Số 6) · +84 May Mắn · +780% thưởng cuối · ĐẢO NGƯỢC 6-6-6',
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
          'Giảm 38% giá mua XP · Nhận thêm +6 XP mỗi Kỳ hạn · +14.0× Ký hiệu (+1.15× mỗi Cấp) · +11.2× Mẫu hình (+0.92× mỗi Cấp) · +2.8 May Mắn mỗi Cấp · +220% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Giảm 48% giá mua XP · Nhận thêm +9 XP mỗi Kỳ hạn · +26.0× Ký hiệu (+1.70× mỗi Cấp) · +20.8× Mẫu hình (+1.36× mỗi Cấp) · +3.8 May Mắn mỗi Cấp · +460% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 10 Bùa + Thần Thoth-AI): Giảm 60% giá mua XP · +14 XP mỗi Kỳ hạn · +62.0× Ký hiệu (+3.40× mỗi Cấp) · +49.6× Mẫu hình (+2.72× mỗi Cấp) · +5.6 May Mắn mỗi Cấp · +1340% thưởng cuối',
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
          '+8.50× Ký hiệu (+1.35× mỗi Lõi), +6.80× Mẫu hình (+1.08× mỗi Lõi), +14 May Mắn (+3 mỗi Lõi) · +3 giá trị mọi Ký hiệu · +140% thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+17.0× Ký hiệu (+2.20× mỗi Lõi), +13.6× Mẫu hình (+1.76× mỗi Lõi), +23 May Mắn (+3.6 mỗi Lõi) · +6 giá trị mọi Ký hiệu · +300% thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+27.0× Ký hiệu (+3.20× mỗi Lõi), +21.6× Mẫu hình (+2.56× mỗi Lõi), +34 May Mắn (+4 mỗi Lõi) · +10 giá trị mọi Ký hiệu · +500% thưởng cuối',
      },
      {
        count: 13,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 11 Bùa + Thần Hermes-Core): +36.0× Ký hiệu (+3.70× mỗi Lõi), +28.8× Mẫu hình (+2.96× mỗi Lõi), +44 May Mắn (+4.2 mỗi Lõi) · +15 mọi Ký hiệu · +840% thưởng cuối',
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
          'Mở công tắc bật/tắt bỏ qua thêm Chéo-3 · +13.00× Ký hiệu · +10.40× Mẫu hình · +160% thưởng cuối · Mỗi lượt trượt cộng +22 May Mắn & +1.50× bùng nổ · 35% hoàn lượt · Giữ lại 45% chuỗi sau khi nổ',
      },
      {
        count: 8,
        summary:
          'Tùy chọn bỏ qua Chéo-3 · +28.00× Ký hiệu · +22.40× Mẫu hình · +400% thưởng cuối · Mỗi lượt trượt (tối đa 8 tầng) cộng +32 May Mắn & +2.10× bùng nổ · 45% hoàn lượt · Giữ lại 45% chuỗi sau khi nổ',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Nyx-Shadow): +56.0× Ký hiệu · +44.8× Mẫu hình · +800% thưởng cuối · Mỗi lượt trượt (tối đa 8 tầng) +44 May Mắn & +2.75× bùng nổ · 52% hoàn lượt · Giữ 50% chuỗi',
      },
    ],
  },
  harmony: {
    id: 'harmony',
    name: 'Hợp Lưu',
    tagline: 'Lối chơi đa tộc: kích hoạt càng nhiều Tộc/Hệ khác nhau trên kệ thì đội hình càng mạnh (tối đa 7 tộc)',
    accentHex: '#2DD4BF',
    breakpoints: [
      {
        count: 2,
        summary:
          '+0.60× Ký hiệu, +0.48× Mẫu hình · Mỗi Tộc/Hệ kích hoạt (tối đa 7) cộng thêm +0.40× Ký hiệu, +0.32× Mẫu hình và +2 May Mắn',
      },
      {
        count: 4,
        summary:
          '+2.50× Ký hiệu, +2.00× Mẫu hình · Mỗi Tộc/Hệ kích hoạt (tối đa 7) cộng thêm +0.90× Ký hiệu, +0.72× Mẫu hình và +3 May Mắn',
      },
      {
        count: 6,
        summary:
          '+7.00× Ký hiệu, +5.60× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +1.70× Ký hiệu, +1.36× Mẫu hình, +4 May Mắn · +70% (+12% mỗi tộc) thưởng cuối',
      },
      {
        count: 8,
        summary:
          '+18.0× Ký hiệu, +14.4× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +3.60× Ký hiệu, +2.88× Mẫu hình, +5 May Mắn · +240% (+30% mỗi tộc) thưởng cuối',
      },
      {
        count: 10,
        summary:
          '+28.0× Ký hiệu, +22.4× Mẫu hình · Mỗi Tộc/Hệ kích hoạt cộng +5.20× Ký hiệu, +4.16× Mẫu hình, +6 May Mắn · +500% (+45% mỗi tộc) thưởng cuối',
      },
      {
        count: 14,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 12 Bùa + Thần Orpheus-∞): +45.0× Ký hiệu, +36.0× Mẫu hình · Mỗi Tộc/Hệ kích hoạt (tối đa 7) cộng +7.00× Ký hiệu, +5.60× Mẫu hình, +8 May Mắn · +920% (+65% mỗi tộc) thưởng cuối',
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
          'Tốc độ nhận điểm +77% (+13% mỗi kỳ giữ) · +9.50× Ký hiệu, +7.60× Mẫu hình, +22 May Mắn · Hào Quang: +0.40× Ký hiệu, +0.32× Mẫu hình, +2 May Mắn mỗi 100 điểm · +85% thưởng cuối (+115% khi giữ ≥ 450 điểm)',
      },
      {
        count: 8,
        summary:
          'Tốc độ nhận điểm +129% (+16% mỗi kỳ giữ) · +32.0× Ký hiệu, +25.6× Mẫu hình, +44 May Mắn · Hào Quang: +0.80× Ký hiệu, +0.64× Mẫu hình, +3 May Mắn mỗi 100 điểm · +440% thưởng cuối',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Caishen-Vault): Tốc độ điểm +200% (+20% mỗi kỳ giữ) · +76.0× Ký hiệu, +60.8× Mẫu hình, +76 May Mắn · Hào Quang (tối đa 14 tầng): +1.25× Ký hiệu, +1.00× Mẫu hình, +4 May Mắn mỗi 100 điểm · +1120% thưởng cuối',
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
          'Mở Kho Ngoại Binh Bậc 1 · +0.60× Ký hiệu, +0.48× Mẫu hình · Nhận +1 Huy Hiệu Đen mỗi lượt trúng & mẫu từ 4 ô, +3 cuối Hiệp, +8 khi hạ Boss, +6 khi trả nợ sớm',
      },
      {
        count: 4,
        summary:
          'Giảm 10% giá Kho Ngoại Binh · Mở Bậc 2 · +3.20× Ký hiệu, +2.56× Mẫu hình, +12 May Mắn · Nhận +2 Huy Hiệu Đen mỗi lượt trúng & mẫu từ 4 ô, +5 cuối Hiệp, +14 hạ Boss, +12 trả sớm',
      },
      {
        count: 6,
        summary:
          'Giảm 20% giá Kho Ngoại Binh · Mở Bậc 3 · +10.5× Ký hiệu, +8.40× Mẫu hình, +24 May Mắn · +130% thưởng cuối · Nhận +3 mỗi lượt trúng, +4 mẫu từ 4 ô, +8 cuối Hiệp, +22 hạ Boss, +20 trả sớm',
      },
      {
        count: 8,
        summary:
          'Giảm 30% giá Kho Ngoại Binh · +21.0× Ký hiệu, +16.8× Mẫu hình, +36 May Mắn · +250% thưởng cuối · Nhận +5 mỗi lượt trúng, +6 mẫu từ 4 ô, +14 cuối Hiệp, +34 hạ Boss, +30 trả sớm',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Kraken-Black): Giảm 40% giá Kho Ngoại Binh · +54.0× Ký hiệu, +43.2× Mẫu hình, +68 May Mắn · +680% thưởng cuối · +7/trúng, +9/mẫu lớn, +20/Hiệp, +48/Boss, +40 trả sớm',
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
          'Chọn 1 Ký hiệu Ban Phước: +3 trọng số xuất hiện · +1 Giá trị gốc · +0.35× Ký hiệu và +0.28× Mẫu hình',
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
          'Ký hiệu Ban Phước nhận +7 trọng số · +4 Giá trị gốc · +7.50× Ký hiệu · +6.00× Mẫu hình · +20 May Mắn · +100% thưởng cuối',
      },
      {
        count: 5,
        summary:
          'Ký hiệu Ban Phước nhận +10 trọng số · +6 Giá trị gốc · +14.50× Ký hiệu · +11.60× Mẫu hình · +30 May Mắn · +200% thưởng cuối',
      },
      {
        count: 6,
        summary:
          'Ký hiệu Ban Phước nhận +11 trọng số · +7 Giá trị gốc · +19.50× Ký hiệu · +15.60× Mẫu hình · +36 May Mắn · +245% thưởng cuối',
      },
      {
        count: 7,
        summary:
          'Ký hiệu Ban Phước nhận +12 trọng số · +8 Giá trị gốc · +25.50× Ký hiệu · +20.40× Mẫu hình · +44 May Mắn · +300% thưởng cuối',
      },
      {
        count: 8,
        summary:
          'Ký hiệu Ban Phước nhận +14 trọng số · +9 Giá trị gốc · +33.00× Ký hiệu · +26.40× Mẫu hình · +52 May Mắn · +370% thưởng cuối',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Seraphiel): Ký hiệu Ban Phước nhận +18 trọng số · +12 Giá trị gốc · +58.0× Ký hiệu · +46.4× Mẫu hình · +75 May Mắn · +640% thưởng cuối',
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
          'Tung 1 Xúc Xắc (1–6) và cộng thêm 1 ô (biến 2–7 ô thành Ký hiệu có tỉ lệ cao nhất) · +2.80× Ký hiệu, +2.20× Mẫu hình, +14 May Mắn · +35% thưởng cuối · +12.0 Giá trị & +18% thưởng JACKPOT',
      },
      {
        count: 7,
        summary:
          'Tung 2 Xúc Xắc (biến 2–9 ô thành Ký hiệu có tỉ lệ cao nhất, tối đa 9 ô/lượt) · +6.2× Ký hiệu, +5.00× Mẫu hình, +18 May Mắn · +75% thưởng cuối · +14.0 Giá trị & +18% thưởng JACKPOT',
      },
      {
        count: 10,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 8 Bùa + Thần Azathoth-D6): Tung 2 Xúc Xắc (mặt nhỏ nhất từ 2 trở lên; kết hợp Azathoth-D6 thành 3 viên, trần tối đa 9 ô/lượt) · +17.5× Ký hiệu, +14.0× Mẫu hình, +32 May Mắn · +260% thưởng cuối · +16.0 Giá trị & +16% thưởng JACKPOT',
      },
    ],
  },
  aegis: {
    id: 'aegis',
    name: 'Thánh Giáp',
    tagline: 'Tạo lớp Khiên bảo vệ (trần 40% Máu tối đa, hao 50% qua Kỳ hạn) đỡ sát thương 6-6-6/thiếu nợ, đồng thời cộng sức mạnh theo Máu hiện có (còn 50% hiệu lực khi Máu ≤ 50%)',
    accentHex: '#06B6D4',
    breakpoints: [
      {
        count: 2,
        summary:
          '+5 Khiên mỗi Kỳ hạn và +1 Khiên cuối Hiệp · Mỗi 10 Máu hiện tại (tối đa 200 Máu) cộng +0.16× Ký hiệu và +0.13× Mẫu hình · +6 May Mắn',
      },
      {
        count: 4,
        summary:
          '+9 Khiên mỗi Kỳ hạn và +2 Khiên cuối Hiệp · +10 Máu tối đa · Mỗi 10 Máu hiện tại cộng +0.50× Ký hiệu, +0.40× Mẫu hình và +1.4 May Mắn',
      },
      {
        count: 6,
        summary:
          '+14 Khiên mỗi Kỳ hạn và +3 Khiên cuối Hiệp · +20 Máu tối đa · Mỗi 10 Máu hiện tại cộng +1.25× Ký hiệu, +1.00× Mẫu hình, +2.2 May Mắn · +120% thưởng cuối',
      },
      {
        count: 9,
        summary:
          '+20 Khiên mỗi Kỳ hạn và +4 Khiên cuối Hiệp · +32 Máu tối đa · Mỗi 10 Máu hiện tại cộng +3.20× Ký hiệu, +2.56× Mẫu hình, +3.6 May Mắn · +480% thưởng cuối',
      },
      {
        count: 12,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 10 Bùa + Thần Aegis-Prime): +28 Khiên mỗi Kỳ hạn và +6 Khiên cuối Hiệp · +50 Máu tối đa · Mỗi 10 Máu hiện tại (tối đa 200 Máu) cộng +5.00× Ký hiệu, +4.00× Mẫu hình, +5.2 May Mắn · Giảm 15% sát thương Máu · +940% thưởng cuối',
      },
    ],
  },
  bloodfury: {
    id: 'bloodfury',
    name: 'Cuồng Huyết',
    tagline: 'Mất càng nhiều Máu thì hệ số nhân càng cao (tối đa 14 tầng / 140 Máu đã mất) — đánh đổi sinh lực để lấy sức mạnh bùng nổ',
    accentHex: '#E11D48',
    breakpoints: [
      {
        count: 2,
        summary:
          '+16 Máu tối đa · Mỗi 10 Máu đã mất (tối đa 140 Máu / 14 tầng) cộng +0.22× Ký hiệu, +0.18× Mẫu hình và +1.26 May Mắn · Cộng thêm +0.25× Ký hiệu gốc',
      },
      {
        count: 4,
        summary:
          '+24 Máu tối đa · Mỗi 10 Máu đã mất cộng +0.63× Ký hiệu, +0.50× Mẫu hình và +2.4 May Mắn · Khi Máu từ 60% trở xuống được cộng thêm +1 lượt quay mỗi Hiệp',
      },
      {
        count: 6,
        summary:
          '+36 Máu tối đa · Mỗi 10 Máu đã mất cộng +1.70× Ký hiệu, +1.36× Mẫu hình và +5.0 May Mắn · +145% thưởng cuối · Khi Máu từ 40% trở xuống nhân thêm ×1.10 tổng thưởng',
      },
      {
        count: 8,
        summary:
          '+52 Máu tối đa · Mỗi 10 Máu đã mất cộng +4.10× Ký hiệu, +3.28× Mẫu hình và +9.2 May Mắn · +420% thưởng cuối · Khi Máu từ 40% trở xuống nhân thêm ×1.20 tổng thưởng',
      },
      {
        count: 11,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 9 Bùa + Thần Vaelor-Huyết Đế): +70 Máu tối đa · Mỗi 10 Máu đã mất (tối đa 14 tầng) cộng +7.80× Ký hiệu, +6.24× Mẫu hình và +13.5 May Mắn · +1040% thưởng cuối · Khi Máu từ 40% trở xuống nhân thêm ×1.30 tổng thưởng',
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
          'CHẾ ĐỘ CHỮ L: Mở 3 Mẫu hình Chữ L (L-3, L-4, L-5) và tắt toàn bộ 14 mẫu hình thường · +0.21× Ký hiệu · +0.28× Mẫu hình · +3 May Mắn',
      },
      {
        count: 2,
        summary:
          'Tăng giá trị Chữ L (+1.2 L-3, +2.4 L-4, +5.0 L-5) · +2.20× Ký hiệu · +2.40× Mẫu hình · +13 May Mắn · +1 lượt quay mỗi Hiệp',
      },
      {
        count: 3,
        summary:
          'Tăng mạnh Chữ L (+0.9 L-3, +2.0 L-4, +3.8 L-5) · +5.50× Ký hiệu · +5.50× Mẫu hình · +20 May Mắn · +1 lượt quay mỗi Hiệp · +100% thưởng cuối',
      },
      {
        count: 4,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (Đủ 3 Chiến Mã + Thần Thanatos-IV): +1.1 L-3, +2.6 L-4, +4.8 L-5 · +11.0× Ký hiệu · +10.0× Mẫu hình · +28 May Mắn · +1 lượt quay mỗi Hiệp · +150% thưởng cuối',
      },
    ],
  },
  beast_tamer: {
    id: 'beast_tamer',
    name: 'Luyện Thú',
    tagline: 'Nuôi tối đa 1 Thần Thú trên kệ. Trước khi tính tiền mỗi lượt quay, Thần Thú ăn ký hiệu lẻ hợp khẩu vị để nhả Xu, tăng chỉ số theo hệ riêng và tiến hóa ở Cấp 10',
    accentHex: '#A3E635',
    breakpoints: [
      {
        count: 1,
        summary:
          'Chỉ nuôi tối đa 1 Thần Thú trên kệ · Hươu Con & Mèo Máy: ổn định từ Cấp 1 (+0.25× KH/+0.20× MH mỗi cấp, tối đa 800 ô ăn) · Rồng Con: khởi đầu yếu (0 chỉ số gốc), nuôi bùng nổ theo từng ô ăn (+0.028× KH/+0.022× MH mỗi ô, trần 160 ô). Đạt Cấp 10 Tiến Hóa mở kỹ năng đặc biệt.',
      },
    ],
  },

  exorcist: {
    id: 'exorcist',
    name: 'Thánh Tẩy',
    tagline: 'Tộc Độc Nhất — khắc tinh của Số 6 và lời nguyền 6-6-6',
    accentHex: '#FEF08A',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          '25% cơ hội tự xóa mọi ô Số 6 và đổi thành ký hiệu khác. Mỗi Số 6 bị xóa (tối đa 60) cộng vĩnh viễn +0.04× Hệ số Ký hiệu.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Michaelis): Chặn 50% mỗi ô Số 6 (tổng 70% khi cộng dồn với Michaelis) · Mỗi Số 6 bị xóa (tối đa 60) cộng +0.14× Ký hiệu và +0.11× Mẫu hình · +36.0× Ký hiệu, +28.8× Mẫu hình, +38 May Mắn · +460% thưởng cuối',
      },
    ],
  },
  archfiend: {
    id: 'archfiend',
    name: 'Chúa Tể Lục Ấn',
    tagline: 'Tộc Độc Nhất — đảo ngược hoàn toàn lời nguyền 6-6-6 thành phần thưởng lớn',
    accentHex: '#FB7185',
    unique: true,
    breakpoints: [
      {
        count: 1,
        summary:
          'Giảm 50% sát thương Máu và không mất tiền khi dính 6-6-6 (không miễn nhiễm sát thương). Ngược lại, thưởng ngay +80% tổng tiền đã quay trong Hiệp (tối đa 12% Mục tiêu nợ, giảm 50%/25% nếu lặp lại trong cùng Hiệp) và +1 Ticket.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Lucifer-IX): ĐẢO NGƯỢC 6-6-6 tối thượng (+115%, trần 16% Nợ) · +5.0% tỉ lệ Số 6 (từ Kỳ hạn 10) · +54.0× Ký hiệu, +43.2× Mẫu hình, +56 May Mắn · +680% thưởng cuối',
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
          'Cộng thêm +1 mốc cho mọi Tộc/Hệ đa mốc mà bạn đã có ít nhất 3 Bùa (tối đa +1 mốc từ Bùa/Lõi, tổng +2 khi có Imperator-Ω với tộc từ 4 Bùa) · Nhân ×1.02 tổng tiền thưởng cuối cùng.',
      },
      {
        count: 3,
        capstone: true,
        summary:
          'MỐC TỐI THƯỢNG (1 Bùa + Thần Imperator-Ω): Nhân ×1.24 tổng tiền thưởng cuối cùng · +34.0× Ký hiệu, +27.2× Mẫu hình, +38 May Mắn',
      },
    ],
  },
};

export const TRAIT_LIST: TraitDef[] = Object.values(TRAITS);
