import React, { useMemo, useState } from 'react';
import { CHARM_MAP, RARITY_META } from '../data/charms';
import { maskDeityNamesInText } from '../data/deities';
import { TRAITS } from '../data/traits';
import {
  BEAST_DEITY_MAX_LEVEL,
  BEAST_MAX_BASE_LEVEL,
  BEAST_XP_PER_LEVEL,
  formatMoney,
  getBeastDisplayName,
  getBeastIconKey,
  getEffectiveHpCost,
  getMaxEnergyForCharm,
  getTidalReleaseMultiplier,
  isBeastCharmId,
} from '../engine/slotEngine';
import { BeastId, BeastState, ComputedStats, OwnedCharm, ShopSlot, TraitId } from '../types/game';
import { HologramAnchor, HologramTone } from './HologramPopover';
import { CharmPixelAvatar } from './PixelAvatars';
import {
  Lock,
  Unlock,
  RefreshCw,
  Zap,
  Trash2,
  Sparkles,
  PackageOpen,
  Check,
  Heart,
  LayoutGrid,
  List,
  AlertTriangle,
  Target,
} from 'lucide-react';

interface RightRailProps {
  ownedCharms: OwnedCharm[];
  maxSlots: number;
  shopSlots: ShopSlot[];
  shopLocked: boolean;
  tickets: number;
  coins: number;
  hp: number;
  rerollCost: number;
  deadline: number;
  stats: ComputedStats;
  beastState?: BeastState;
  beastChompSeq?: number;
  beastChompXp?: number;
  beastChompAccentHex?: string;
  beastIdleCryFx?: { seq: number; text: string; accentHex: string } | null;
  discoveredCharmIds?: string[];
  awakenedDeityIds?: string[];
  pinnedShopTraits?: TraitId[];
  disabled: boolean;
  onBuyCharm: (slotUid: string) => void;
  onSellCharm: (ownedUid: string) => void;
  onRerollShop: () => void;
  onToggleLockShop: () => void;
}

export function getSellRefund(
  charmId: string,
  deadline: number,
  sellRefundBonus: number,
): { tickets: number; coins: number } {
  const def = CHARM_MAP[charmId];
  if (!def) return { tickets: 0, coins: 0 };
  if (def.cost <= 0) {
    // Bùa mua 100% bằng Máu: hoàn 0 Ticket để tránh lỗi đổi Máu lấy Ticket vô hạn (hoàn 60% Xu)
    const hpBase = Math.max(4, Math.round((def.hpCost ?? 6) * 0.65));
    const coins = Math.round(hpBase * (3 + deadline * deadline * 2) * (1 + sellRefundBonus) * 0.6);
    return { tickets: 0, coins };
  }
  const tickets = Math.max(0, def.cost - 1);
  const coinBase = def.cost + Math.round((def.hpCost ?? 0) * 0.4);
  const coins = Math.round(coinBase * (3 + deadline * deadline * 2) * (1 + sellRefundBonus) * 0.6);
  return { tickets, coins };
}

function rarityToHoloTone(rarity: string): HologramTone {
  if (rarity === 'legendary') return 'amber';
  if (rarity === 'epic') return 'magenta';
  if (rarity === 'rare') return 'cyan';
  if (rarity === 'uncommon') return 'emerald';
  return 'cyan';
}

export const RightRail: React.FC<RightRailProps> = React.memo(({
  ownedCharms,
  maxSlots,
  shopSlots,
  shopLocked,
  tickets,
  coins,
  hp,
  rerollCost,
  deadline,
  stats,
  beastState,
  beastChompSeq = 0,
  beastChompXp = 0,
  beastChompAccentHex,
  beastIdleCryFx = null,
  discoveredCharmIds = [],
  awakenedDeityIds = [],
  pinnedShopTraits = [],
  disabled,
  onBuyCharm,
  onSellCharm,
  onRerollShop,
  onToggleLockShop,
}) => {
  const [rackView, setRackView] = useState<'list' | 'grid'>('list');
  const canReroll = !disabled && coins >= rerollCost;
  const slotsFull = ownedCharms.length >= maxSlots;
  const ownedCharmCounts: Record<string, number> = {};
  let ownsAnyBeast = Boolean(beastState?.beastId);
  for (const oc of ownedCharms) {
    ownedCharmCounts[oc.charmId] = (ownedCharmCounts[oc.charmId] || 0) + 1;
    if (isBeastCharmId(oc.charmId)) ownsAnyBeast = true;
  }
  const seenEquippedIds = new Set<string>();
  const discoveredCharmSet = useMemo(
    () => new Set([...discoveredCharmIds, ...ownedCharms.map((c) => c.charmId)]),
    [discoveredCharmIds, ownedCharms]
  );
  const awakenedDeitySet = useMemo(
    () => new Set(awakenedDeityIds),
    [awakenedDeityIds]
  );
  const pinnedShopTraitSet = useMemo(
    () => new Set(pinnedShopTraits),
    [pinnedShopTraits]
  );

  // Map current trait count for instant Shop Synergy Hologram previews
  const traitStateMap = new Map(stats.activeTraits.map((t) => [t.trait.id, t]));

  const renderTraitSynergyPreview = (traitIds: TraitId[], isDuplicate: boolean) => {
    if (traitIds.length === 0) return null;
    return (
      <div className="space-y-1 border-t border-cyan-400/20 pt-1.5">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Cộng hưởng Tộc / Hệ
        </div>
        {traitIds.map((tId) => {
          const def = TRAITS[tId];
          const cur = traitStateMap.get(tId);
          const curCount = cur?.count ?? 0;
          const nextCount = isDuplicate ? curCount : curCount + 1;
          const willUnlockTier =
            !isDuplicate &&
            def.breakpoints.some((bp) => curCount < bp.count && nextCount >= bp.count);
          const nextBp =
            def.breakpoints.find((bp) => nextCount <= bp.count) ??
            def.breakpoints[def.breakpoints.length - 1];

          return (
            <div
              key={tId}
              className={`rounded px-2 py-1 text-[11px] border ${
                willUnlockTier
                  ? 'border-emerald-400/55 bg-emerald-950/45 text-emerald-100'
                  : 'border-white/10 bg-black/30 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold" style={{ color: def.accentHex }}>
                  {def.name}
                  {def.unique ? ' ★' : ''}
                </span>
                <span className="font-mono-num text-[10px] font-bold">
                  {isDuplicate ? (
                    <span className="text-amber-300">{curCount} (trùng tên)</span>
                  ) : (
                    <>
                      <span className="text-slate-400">{curCount}</span>
                      <span className="mx-1 text-cyan-300">→</span>
                      <span className={willUnlockTier ? 'text-emerald-300' : 'text-white'}>
                        {nextCount}
                      </span>
                      {willUnlockTier && (
                        <span className="ml-1 text-amber-300">★ KÍCH MỐC</span>
                      )}
                    </>
                  )}
                </span>
              </div>
              {nextBp && (
                <div className="mt-0.5 text-[10px] text-slate-400 leading-snug">
                  ({nextBp.count}) {maskDeityNamesInText(nextBp.summary, awakenedDeitySet)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <aside className="flex h-full flex-col gap-2.5 overflow-hidden">
      {/* ── Equipped Charms Rack (Hologram on hover for every Charm!) ── */}
      <section className="flex min-h-0 flex-[0.95] flex-col rounded-xl border border-cyan-400/25 bg-[#0B121D]/95 p-3 shadow-[0_6px_18px_rgba(0,0,0,0.4)]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="font-display text-sm font-bold text-cyan-50 tracking-wide truncate">
              Bùa Đang Đeo
            </h2>
            <span className="font-mono-num text-xs text-cyan-300 shrink-0">
              {ownedCharms.length}/{maxSlots}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setRackView((v) => (v === 'list' ? 'grid' : 'list'))}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              rackView === 'grid'
                ? 'border-cyan-400/60 bg-cyan-950/55 text-cyan-200'
                : 'border-slate-700 bg-[#0D1522] text-slate-300 hover:border-cyan-400/45 hover:text-cyan-100'
            }`}
            title={
              rackView === 'grid'
                ? 'Chuyển sang chế độ Danh sách chi tiết'
                : 'Chuyển sang chế độ Lưới gọn 4 cột (nhìn trọn tới 17+ Bùa)'
            }
          >
            {rackView === 'grid' ? (
              <>
                <List className="h-3 w-3" />
                <span>Danh sách</span>
              </>
            ) : (
              <>
                <LayoutGrid className="h-3 w-3" />
                <span>Lưới 4 cột</span>
              </>
            )}
          </button>
        </div>

        <div
          className={`vault-scroll flex-1 overflow-y-auto pr-1 ${
            rackView === 'grid' && ownedCharms.length > 0
              ? 'grid grid-cols-4 auto-rows-max gap-1.5 content-start'
              : 'space-y-1.5'
          }`}
        >
          {ownedCharms.length === 0 ? (
            <div className="flex h-full min-h-[104px] flex-col items-center justify-center rounded-lg border border-dashed border-cyan-500/20 bg-[#070D16] px-4 text-center">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/20 bg-[#0B1522] text-cyan-400/70">
                <PackageOpen className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-slate-300">Kệ Bùa đang trống</p>
              <p className="mt-1 text-[11px] text-slate-500">
                Mua Bùa ở Cửa Hàng bên dưới để trang bị.
              </p>
            </div>
          ) : (
            ownedCharms.map((owned) => {
              const def = CHARM_MAP[owned.charmId];
              if (!def) return null;
              const isDuplicateCopy = seenEquippedIds.has(owned.charmId);
              seenEquippedIds.add(owned.charmId);
              const rarityMeta = RARITY_META[def.rarity];
              const maxEnergy = getMaxEnergyForCharm(
                owned.charmId,
                stats.redButtonBonusCharges,
              );
              const refund = getSellRefund(
                owned.charmId,
                deadline,
                stats.sellRefundBonus,
              );

              const isActiveBeast =
                Boolean(def.isBeast) && beastState?.beastId === owned.charmId;
              const effectiveIconKey = isActiveBeast
                ? getBeastIconKey(beastState, owned.charmId as BeastId)
                : def.iconKey;
              const effectiveName = isActiveBeast
                ? getBeastDisplayName(beastState, owned.charmId as BeastId)
                : def.name;
              const beastCapLevel = stats.beastDeityUncapped
                ? BEAST_DEITY_MAX_LEVEL
                : BEAST_MAX_BASE_LEVEL;
              const beastMaxed =
                isActiveBeast && beastState!.level >= beastCapLevel;
              const beastXpPct = isActiveBeast
                ? beastMaxed
                  ? 100
                  : Math.min(100, Math.round((beastState!.xp / BEAST_XP_PER_LEVEL) * 100))
                : 0;

              const equippedHolo = (
                <div className="space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2.5 border-b border-white/15 pb-1.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CharmPixelAvatar
                        iconKey={effectiveIconKey}
                        rarity={def.rarity}
                        sizeClass="h-10 w-10"
                      />
                      <div className="min-w-0">
                        <div className="font-display font-bold text-white leading-tight">
                          {effectiveName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px]">
                          <span className="font-bold" style={{ color: rarityMeta.colorHex }}>
                            {rarityMeta.label}
                          </span>
                          {def.traits.map((t) => (
                            <React.Fragment key={t}>
                              <span className="text-slate-600">·</span>
                              <span style={{ color: TRAITS[t].accentHex }}>
                                {TRAITS[t].name}
                                {TRAITS[t].unique ? ' ★' : ''}
                              </span>
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                    {isActiveBeast && beastState ? (
                      <span className="rounded bg-lime-500/20 border border-lime-400/40 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-lime-200 shrink-0">
                        Lv.{beastState.level}/{beastCapLevel}
                      </span>
                    ) : owned.stacks > 0 ? (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-emerald-300 shrink-0">
                        +{owned.stacks} tích lũy
                      </span>
                    ) : null}
                  </div>

                  {isActiveBeast && beastState && (
                    <div className="rounded border border-lime-400/35 bg-lime-950/35 px-2.5 py-1.5 space-y-1 text-[10px] font-mono-num text-lime-100">
                      <div className="flex items-center justify-between">
                        <span>
                          {beastState.evolved ? 'Đã Tiến Hóa ★' : 'Chưa tiến hóa (Cấp 10)'}
                        </span>
                        <span className="text-amber-300">
                          {beastMaxed
                            ? `MAX Lv.${beastCapLevel}`
                            : `${beastState.xp}/${BEAST_XP_PER_LEVEL} XP`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/55">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-lime-400 to-amber-300 transition-all duration-300"
                          style={{ width: `${beastXpPct}%` }}
                        />
                      </div>
                      <div className="text-emerald-200">
                        Đang cộng:{' '}
                        <strong className="text-amber-300">
                          +{stats.beastBonusSymMult.toFixed(2)}× Ký hiệu
                        </strong>
                        {' · '}
                        <strong className="text-cyan-300">
                          +{stats.beastBonusPatMult.toFixed(2)}× Mẫu hình
                        </strong>
                        {' · '}
                        <strong className="text-lime-300">
                          +{stats.beastBonusLuck} May Mắn
                        </strong>
                      </div>
                      <div className="text-slate-300/90 text-[9.5px] leading-snug">
                        Mỗi ô ăn: +{stats.beastPerEatSymScale.toFixed(3)}× Ký hiệu, +
                        {stats.beastPerEatPatScale.toFixed(3)}× Mẫu hình · Mỗi cấp: +
                        {stats.beastPerLvSymScale.toFixed(2)}× Ký hiệu, +
                        {stats.beastPerLvPatScale.toFixed(2)}× Mẫu hình, +
                        {stats.beastPerLvLuckScale} May Mắn
                      </div>
                      <div className="text-amber-200/95 text-[9.5px]">
                        Nhả Xu khi ăn:{' '}
                        <strong className="text-amber-300">
                          {Math.round(stats.beastSpitPercent * 100)}% giá trị ô ×{' '}
                          {(stats.beastSpitLevelMult * stats.beastSpitCoinsMult).toFixed(2)}×
                        </strong>{' '}
                        <span className="text-slate-400">(hệ số tăng theo cấp)</span>
                      </div>
                      <div className="text-slate-200">
                        Đã ăn: <strong className="text-lime-300">{beastState.totalEaten}</strong> ô{' '}
                        <span className="text-slate-400">
                          (tích lũy {Math.min(stats.beastMaxEatStacks, beastState.eatStatStacks)}/{stats.beastMaxEatStacks})
                        </span>
                        {beastState.permanentCloverBonus > 0 && (
                          <span> · Cỏ 4 Lá +{beastState.permanentCloverBonus} giá trị</span>
                        )}
                        {beastState.dragonForm === 'water' && (
                          <span className="text-sky-300">
                            {' '}· Bể Thủy Triều: {formatMoney(beastState.tidalPool)} Φ ({beastState.tidalStacks} tầng ×
                            {getTidalReleaseMultiplier(beastState.tidalStacks).toFixed(2)})
                          </span>
                        )}
                        {stats.beastOvercapLevels > 0 && (
                          <span className="text-amber-300">
                            {' '}· Phá trần ×{stats.beastOvercapFinalMult.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {isActiveBeast && beastState ? (
                    <div className="space-y-1.5">
                      <p className="text-[11px] leading-relaxed text-slate-200">
                        {owned.charmId === 'beast_deer'
                          ? 'Trước khi tính tiền thưởng sau mỗi lượt quay, Hươu Con ăn Chanh, Anh Đào và Cỏ 4 Lá nếu chúng không thuộc bất kỳ mẫu hình nào để nhả một phần Xu và nhận +3 XP mỗi ô.'
                          : owned.charmId === 'beast_cat'
                            ? 'Trước khi tính tiền thưởng sau mỗi lượt quay, Mèo Máy ăn Chuông, Rương và Kim Cương nếu chúng không thuộc bất kỳ mẫu hình nào để nhả một phần Xu và nhận +4 XP mỗi ô.'
                            : 'Trước khi tính tiền thưởng sau mỗi lượt quay, Rồng Con ăn Số 7 và Số 6 nếu chúng không thuộc bất kỳ mẫu hình nào (không ăn 6-6-6) để nhả một phần Xu và nhận +11 XP mỗi ô.'}
                        {!beastState.evolved && (
                          <span className="text-lime-300">
                            {owned.charmId === 'beast_dragon'
                              ? ' Đạt Cấp 10 (2.250 XP) chọn 1 trong 3 dạng rồng để tiến hóa.'
                              : ' Đạt Cấp 10 (2.250 XP) sẽ tự tiến hóa.'}
                          </span>
                        )}
                      </p>
                      {beastState.evolved && (
                        <div className="rounded border border-amber-300/40 bg-amber-950/35 px-2.5 py-1.5 text-[10.5px] leading-snug text-amber-100">
                          <div className="font-bold text-amber-300 mb-0.5">
                            Kỹ năng Tiến Hóa ★
                          </div>
                          {owned.charmId === 'beast_deer' && (
                            <span>
                              Cứ mỗi 3 ô Trái Cây ăn được sẽ hồi +1 Máu. Nếu Máu đã đầy, tự chuyển thành +1 Khiên hoặc +1 giá trị gốc vĩnh viễn cho Cỏ 4 Lá trong ván này.
                            </span>
                          )}
                          {owned.charmId === 'beast_cat' && (
                            <span>
                              Cứ mỗi 4 ô Kho Báu ăn được sẽ vẫy tay tặng +1 Ticket. Nếu bạn đang kích hoạt Hòm Phúc Lộc hoặc Ngoại Binh, sẽ đổi sang tặng Điểm Phúc Lộc hoặc Huy Hiệu Đen theo tộc có mốc cao hơn.
                            </span>
                          )}
                          {owned.charmId === 'beast_dragon' && beastState.dragonForm === 'water' && (
                            <span>
                              Khi ăn Số 6 sẽ biến ô đó thành ký hiệu giống ô bên cạnh; khi ăn Số 7 sẽ tích thêm 1 tầng Thủy Triều. Mỗi lượt thường cất 30% tiền thưởng vào Bể Thủy Triều (miễn thuế và không mất khi dính 6-6-6), rồi phóng thích toàn bộ ở lượt cuối Hiệp (0/1/2/3 tầng: ×0.75/×1.00/×1.20/×1.40, +0.08×/tầng thêm, tối đa ×1.72).
                            </span>
                          )}
                          {owned.charmId === 'beast_dragon' && beastState.dragonForm === 'ice' && (
                            <span>
                              Sau khi ăn Số 7 hoặc Số 6, thổi hơi lạnh đóng băng tối đa 2 ô mới ký hiệu có trọng số cao nhất trên bảng (trần tối đa 3 ô đóng băng cùng lúc) để chúng đứng yên sang lượt quay kế tiếp.
                            </span>
                          )}
                          {owned.charmId === 'beast_dragon' && beastState.dragonForm === 'fire' && (
                            <span>
                              Khi ăn Số 6 sẽ đốt 2 Máu của bạn và biến ô đó thành Số 7 Đỏ; khi ăn Số 7 sẽ thiêu cháy 1 ô giá trị thấp nhất thành Số 7 Đỏ. Số 7 Đỏ vẫn ghép mẫu hình cùng Số 7 thường và cộng +32% giá trị mẫu hình cho mỗi ô Số 7 Đỏ.
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      {def.description}
                    </p>
                  )}

                  {def.redButton && (
                    <div className="rounded bg-rose-950/55 border border-rose-400/35 px-2.5 py-1.5 text-[11px]">
                      <div className="flex items-center justify-between text-rose-200 font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <Zap className="h-3.5 w-3.5 text-rose-400" />
                          Kỹ năng Nút Đỏ
                        </span>
                        <span className="font-mono-num text-amber-300">
                          {owned.energy}/{maxEnergy} Năng lượng
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-rose-100/90 leading-snug">
                        {def.redButton.effectText}
                      </p>
                    </div>
                  )}

                  {isDuplicateCopy && (
                    <div className="rounded bg-amber-950/50 border border-amber-400/35 px-2 py-1 text-[10px] text-amber-200">
                      Bản sao trùng tên: vẫn cộng đầy đủ chỉ số riêng nhưng chỉ tính 1 lần cho mốc Tộc/Hệ.
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-white/10 pt-1.5 text-[10px] font-mono-num text-slate-300">
                    <span>Giá bán lại:</span>
                    <span className="font-bold text-amber-300">
                      {refund.tickets > 0 ? `+${refund.tickets} Ticket · ` : ''}
                      +{formatMoney(refund.coins)} Φ
                    </span>
                  </div>
                </div>
              );

              if (rackView === 'grid') {
                const dotCount = Math.min(4, Math.max(0, maxEnergy));
                return (
                  <HologramAnchor
                    key={owned.uid}
                    placement="left"
                    tone={rarityToHoloTone(def.rarity)}
                    widthClass="w-80"
                    content={equippedHolo}
                  >
                    <div
                      className={`group relative flex flex-col items-center justify-center rounded-lg border ${
                        isActiveBeast ? 'border-lime-400/65 bg-[#0C1A12]' : `${rarityMeta.borderClass} bg-[#0F1826]`
                      } p-1.5 transition-colors hover:bg-[#16243A]`}
                    >
                      <div data-beast-target={isActiveBeast ? 'true' : undefined}>
                        <CharmPixelAvatar
                          iconKey={effectiveIconKey}
                          rarity={def.rarity}
                          sizeClass="h-10 w-10"
                          chompSeq={isActiveBeast ? beastChompSeq : 0}
                          chompAccentHex={isActiveBeast ? beastChompAccentHex : undefined}
                          chompXp={isActiveBeast ? beastChompXp : undefined}
                          idleCrySeq={isActiveBeast && beastIdleCryFx ? beastIdleCryFx.seq : 0}
                          idleCryText={isActiveBeast && beastIdleCryFx ? beastIdleCryFx.text : undefined}
                          idleCryAccentHex={
                            isActiveBeast && beastIdleCryFx ? beastIdleCryFx.accentHex : undefined
                          }
                        />
                      </div>

                      {/* Stack count / Beast Level top-left */}
                      {isActiveBeast && beastState ? (
                        <span className="pointer-events-none absolute top-0.5 left-0.5 rounded bg-lime-950/95 border border-lime-400/55 px-1 font-mono-num text-[8px] font-bold leading-tight text-lime-200">
                          L{beastState.level}
                        </span>
                      ) : owned.stacks > 0 ? (
                        <span className="pointer-events-none absolute top-0.5 left-0.5 rounded bg-emerald-950/90 border border-emerald-400/50 px-1 font-mono-num text-[9px] font-bold leading-tight text-emerald-300">
                          +{owned.stacks}
                        </span>
                      ) : null}

                      {/* Duplicate marker bottom-right */}
                      {isDuplicateCopy && (
                        <span className="pointer-events-none absolute bottom-0.5 right-0.5 rounded bg-amber-950/90 px-1 font-mono-num text-[8px] font-bold leading-tight text-amber-300">
                          2×
                        </span>
                      )}

                      {/* Red Button energy dots bottom-left */}
                      {def.redButton && dotCount > 0 && (
                        <div className="pointer-events-none mt-1 flex items-center justify-center gap-0.5">
                          {Array.from({ length: dotCount }).map((_, dIdx) => (
                            <span
                              key={dIdx}
                              className={`h-1.5 w-1.5 rounded-full ${
                                dIdx < owned.energy
                                  ? 'bg-rose-400 shadow-[0_0_5px_rgba(251,113,133,0.9)]'
                                  : 'bg-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      )}

                      {/* Quick-sell overlay button on hover/focus */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSellCharm(owned.uid);
                        }}
                        disabled={disabled}
                        aria-label={`Bán ${def.name}`}
                        title={`Bán ${def.name} (${refund.tickets > 0 ? `+${refund.tickets}T · ` : ''}+${formatMoney(refund.coins)} Φ)`}
                        className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded border border-rose-500/60 bg-[#080E18]/95 text-rose-300 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 hover:bg-rose-950 hover:text-rose-100 disabled:opacity-0 cursor-pointer"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </HologramAnchor>
                );
              }

              return (
                <HologramAnchor
                  key={owned.uid}
                  placement="left"
                  tone={rarityToHoloTone(def.rarity)}
                  widthClass="w-80"
                  content={equippedHolo}
                >
                  <div
                    className={`rounded-lg border ${
                      isActiveBeast
                        ? 'border-lime-400/55 bg-gradient-to-r from-lime-950/35 to-[#0F1826]'
                        : `${rarityMeta.borderClass} bg-[#0F1826]`
                    } p-2 transition-colors hover:bg-[#152236]`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="shrink-0"
                          data-beast-target={isActiveBeast ? 'true' : undefined}
                        >
                          <CharmPixelAvatar
                            iconKey={effectiveIconKey}
                            rarity={def.rarity}
                            sizeClass="h-9 w-9"
                            chompSeq={isActiveBeast ? beastChompSeq : 0}
                            chompAccentHex={isActiveBeast ? beastChompAccentHex : undefined}
                            chompXp={isActiveBeast ? beastChompXp : undefined}
                            idleCrySeq={isActiveBeast && beastIdleCryFx ? beastIdleCryFx.seq : 0}
                            idleCryText={
                              isActiveBeast && beastIdleCryFx ? beastIdleCryFx.text : undefined
                            }
                            idleCryAccentHex={
                              isActiveBeast && beastIdleCryFx
                                ? beastIdleCryFx.accentHex
                                : undefined
                            }
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="truncate text-xs font-bold text-slate-100">
                              {effectiveName}
                            </span>
                            {isActiveBeast && beastState && (
                              <span className="rounded border border-lime-400/45 bg-lime-950/70 px-1 py-px font-mono-num text-[9px] font-bold text-lime-200">
                                Lv.{beastState.level}
                                {beastState.evolved ? '★' : ''}
                              </span>
                            )}
                            {!isActiveBeast && owned.stacks > 0 && (
                              <span className="font-mono-num text-[10px] font-bold text-emerald-300">
                                +{owned.stacks}
                              </span>
                            )}
                            {isDuplicateCopy && (
                              <span className="text-[10px] font-semibold text-amber-400">
                                (Bản sao)
                              </span>
                            )}
                          </div>
                          {isActiveBeast && beastState ? (
                            <div className="mt-1 space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/60">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-lime-400 to-amber-300 transition-all duration-300"
                                    style={{ width: `${beastXpPct}%` }}
                                  />
                                </div>
                                <span className="font-mono-num text-[9px] text-lime-200/90 shrink-0">
                                  {beastMaxed ? 'MAX' : `${beastState.xp}/${BEAST_XP_PER_LEVEL}`}
                                </span>
                              </div>
                              {beastState.dragonForm === 'water' && beastState.tidalPool > 0 && (
                                <div className="font-mono-num text-[9px] text-sky-300">
                                  Bể: {formatMoney(beastState.tidalPool)}Φ · {beastState.tidalStacks} tầng
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-slate-400">
                              <span style={{ color: rarityMeta.colorHex }}>
                                {rarityMeta.label}
                              </span>
                              {def.traits.map((t) => (
                                <React.Fragment key={t}>
                                  <span aria-hidden="true">·</span>
                                  <span style={{ color: TRAITS[t].accentHex }}>
                                    {TRAITS[t].name}
                                    {TRAITS[t].unique ? ' ★' : ''}
                                  </span>
                                </React.Fragment>
                              ))}
                              {def.redButton && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-0.5 font-mono-num text-rose-300">
                                    <Zap className="h-2.5 w-2.5 text-rose-400" />
                                    {owned.energy}/{maxEnergy}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSellCharm(owned.uid)}
                        disabled={disabled}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#080E18] px-1.5 py-1 text-[10px] font-medium text-slate-300 transition-colors hover:border-rose-400/70 hover:text-rose-300 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                        title={`Bán thu hồi ${refund.tickets > 0 ? `+${refund.tickets}T & ` : ''}+${formatMoney(refund.coins)} Φ`}
                      >
                        <Trash2 className="h-3 w-3" />
                        <span className="font-mono-num">
                          {refund.tickets > 0
                            ? `+${refund.tickets}T·${formatMoney(refund.coins)}Φ`
                            : `+${formatMoney(refund.coins)}Φ`}
                        </span>
                      </button>
                    </div>
                  </div>
                </HologramAnchor>
              );
            })
          )}
        </div>
      </section>

      {/* ── 7-Slot Cyber Vending Charm Shop (Hologram + Synergy Preview on hover!) ── */}
      <section className="flex min-h-0 flex-[1.25] flex-col rounded-xl border border-amber-400/30 bg-[#0B121D]/95 p-3 shadow-[0_6px_18px_rgba(0,0,0,0.4)]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-amber-100 tracking-wide">
              Cửa Hàng Bùa (8 Ô)
            </h2>
            <div className="text-[10px] text-slate-400">
              {pinnedShopTraits.length > 0
                ? `Đang lọc mục tiêu: ${pinnedShopTraits.map((t) => TRAITS[t]?.name).filter(Boolean).join(', ')}`
                : 'Mua bằng Ticket / Máu · Đổi bằng Xu (D)'}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <HologramAnchor
              placement="top"
              tone="amber"
              widthClass="w-56"
              content={
                <div className="text-[11px] text-slate-200 leading-relaxed">
                  <div className="font-display font-bold text-amber-200 mb-0.5">
                    {shopLocked ? 'Cửa Hàng Đang Khóa' : 'Khóa Cửa Hàng'}
                  </div>
                  Giữ nguyên 8 Bùa hiện tại sang Kỳ hạn kế tiếp (không tự động đổi mới).
                </div>
              }
            >
              <button
                type="button"
                onClick={onToggleLockShop}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  shopLocked
                    ? 'border-amber-400/70 bg-amber-950/55 text-amber-200'
                    : 'border-slate-700 bg-[#111A29] text-slate-300 hover:border-cyan-400/50 hover:text-white'
                }`}
              >
                {shopLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                <span>{shopLocked ? 'Khóa' : 'Giữ'}</span>
              </button>
            </HologramAnchor>

            <HologramAnchor
              placement="top"
              tone="cyan"
              widthClass="w-56"
              content={
                <div className="text-[11px] text-slate-200 leading-relaxed">
                  <div className="font-display font-bold text-cyan-200 mb-0.5">
                    Làm Mới Cửa Hàng (Phím D)
                  </div>
                  Chi <strong className="font-mono-num text-amber-300">{formatMoney(rerollCost)} Φ</strong> để quay ra 8 Bùa mới theo tỉ lệ Cấp hiện tại.
                </div>
              }
            >
              <button
                type="button"
                onClick={onRerollShop}
                disabled={!canReroll}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                  canReroll
                    ? 'border-cyan-400/60 bg-cyan-950/55 text-cyan-200 hover:border-cyan-300 hover:bg-cyan-900/55 cursor-pointer'
                    : 'border-slate-800 bg-[#0D1420] text-slate-600 cursor-not-allowed'
                }`}
              >
                <RefreshCw className="h-3 w-3" />
                <span className="font-mono-num">Đổi · {formatMoney(rerollCost)} Φ</span>
              </button>
            </HologramAnchor>
          </div>
        </div>

        <div className="vault-scroll flex-1 space-y-1.5 overflow-y-auto pr-1">
          {shopSlots.map((slot) => {
            if (slot.sold) {
              return (
                <div
                  key={slot.uid}
                  className="flex h-[52px] items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-800/90 bg-[#070C14] text-[11px] text-slate-500"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-500/70" />
                  <span>Đã mua ô này</span>
                </div>
              );
            }

            const def = CHARM_MAP[slot.charmId];
            if (!def) return null;
            const isDiscovered = discoveredCharmSet.has(def.id);
            const showCharmInfo = isDiscovered || Boolean(def.consumable);
            const rarityMeta = RARITY_META[def.rarity];
            const needsSlot = !def.consumable;
            const alreadyOwned = !def.consumable && (ownedCharmCounts[def.id] || 0) > 0;
            const blockedByOwnedBeast = Boolean(def.isBeast) && ownsAnyBeast;
            const cannotFit = needsSlot && slotsFull;
            const effectiveHpCost = getEffectiveHpCost(def.hpCost, stats.hpCostDiscount);
            const hasTicketCost = def.cost > 0;
            const hasHpCost = effectiveHpCost > 0;
            const isPureHp = !hasTicketCost && hasHpCost;
            const isHybridCost = hasTicketCost && hasHpCost;
            const canAffordTickets = tickets >= def.cost;
            const canAffordHp = !hasHpCost || hp > effectiveHpCost;
            const canAfford = canAffordTickets && canAffordHp;
            const canBuy = !disabled && canAfford && !cannotFit && !blockedByOwnedBeast;

            // Check if buying unlocks a new trait breakpoint for a subtle visual cue
            const unlocksTraitMilestone =
              !alreadyOwned &&
              def.traits.some((tId) => {
                const cur = traitStateMap.get(tId)?.count ?? 0;
                return TRAITS[tId].breakpoints.some((bp) => cur < bp.count && cur + 1 >= bp.count);
              });

            const shopHolo = (
              <div className="space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2.5 border-b border-white/15 pb-1.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <CharmPixelAvatar
                      iconKey={def.iconKey}
                      rarity={def.rarity}
                      sizeClass="h-10 w-10"
                    />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-white leading-tight">
                        {def.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
                        <span className="font-bold" style={{ color: rarityMeta.colorHex }}>
                          {rarityMeta.label}
                        </span>
                        {def.consumable && (
                          <span className="text-sky-300 font-semibold">· Tiêu hao (0 ô)</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-0.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono-num text-[11px] font-bold ${
                        !canAfford
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-500/40'
                          : isPureHp
                            ? 'bg-rose-500/20 text-rose-200 border border-rose-400/50'
                            : isHybridCost
                              ? 'bg-amber-500/20 text-amber-200 border border-rose-400/45'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      }`}
                    >
                      {hasTicketCost && <span>{def.cost}T</span>}
                      {isHybridCost && <span className="text-slate-400">+</span>}
                      {hasHpCost && (
                        <span className="inline-flex items-center gap-0.5 text-rose-300">
                          <Heart className="h-3 w-3 fill-rose-400/60" />
                          {effectiveHpCost} HP
                        </span>
                      )}
                    </span>
                    {def.hpCost && effectiveHpCost < def.hpCost && (
                      <span className="font-mono-num text-[9px] text-rose-300/80 line-through">
                        Gốc {def.hpCost} HP (-{Math.round(stats.hpCostDiscount * 100)}%)
                      </span>
                    )}
                  </div>
                </div>

                {showCharmInfo ? (
                  <>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      {def.description}
                    </p>

                    {hasHpCost && (
                      <div className="rounded bg-rose-950/45 border border-rose-500/35 px-2 py-1 text-[10px] text-rose-200 leading-snug">
                        Hiến tế trực tiếp <strong className="font-mono-num">{effectiveHpCost} Máu</strong> (bỏ qua Khiên, cần giữ tối thiểu 1 HP).
                      </div>
                    )}

                    {def.redButton && (
                      <div className="rounded bg-rose-950/55 border border-rose-400/35 px-2.5 py-1.5 text-[11px]">
                        <div className="flex items-center justify-between text-rose-200 font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <Zap className="h-3.5 w-3.5 text-rose-400" />
                            Kỹ năng Nút Đỏ
                          </span>
                          <span className="font-mono-num text-amber-300">
                            {def.redButton.maxEnergy} NL
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-rose-100/90 leading-snug">
                          {def.redButton.effectText}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-lg border border-amber-400/30 bg-[#0A111D] px-3 py-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-base font-bold text-amber-300">?</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-200/80">
                        Chưa từng mua
                      </span>
                    </div>
                    <p className="text-[10px] italic text-slate-400 leading-snug">
                      Mua Bùa này lần đầu để xem công dụng.
                    </p>
                    {def.redButton && (
                      <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-1 text-[10px] text-rose-200/80">
                        <span className="inline-flex items-center gap-1">
                          <Zap className="h-3 w-3 text-rose-400" />
                          Nút Đỏ: ?
                        </span>
                        <span className="font-mono-num text-amber-300">
                          {def.redButton.maxEnergy} NL
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {renderTraitSynergyPreview(def.traits, alreadyOwned)}

                <div className="flex items-center justify-between border-t border-white/10 pt-1 text-[10px]">
                  <span className="text-slate-400">
                    {cannotFit
                      ? 'Kệ Bùa đã đầy'
                      : !canAffordTickets
                        ? `Thiếu ${def.cost - tickets} Ticket`
                        : !canAffordHp
                          ? `Cần > ${effectiveHpCost} Máu để mua`
                          : 'Sẵn sàng trang bị'}
                  </span>
                  <span className="font-mono-num text-cyan-300">
                    {hasHpCost
                      ? `${hp}/${stats.maxHp} HP${hasTicketCost ? ` · ${tickets}T` : ''}`
                      : `Ticket: ${tickets}T`}
                  </span>
                </div>
              </div>
            );

            const matchesPinnedTrait = def.traits.some((tId) =>
              pinnedShopTraitSet.has(tId)
            );
            const isUncollected = !isDiscovered;

            return (
              <HologramAnchor
                key={slot.uid}
                placement="left"
                tone={
                  unlocksTraitMilestone
                    ? 'emerald'
                    : hasHpCost
                      ? 'crimson'
                      : matchesPinnedTrait
                        ? 'amber'
                        : rarityToHoloTone(def.rarity)
                }
                widthClass="w-80"
                content={shopHolo}
              >
                <div
                  className={`rounded-lg border ${
                    unlocksTraitMilestone
                      ? 'border-emerald-400/65 bg-gradient-to-r from-emerald-950/35 to-[#0F1826]'
                      : matchesPinnedTrait
                        ? 'border-amber-300/80 ring-1 ring-amber-300/40 bg-gradient-to-r from-amber-950/35 to-[#0F1826]'
                        : hasHpCost
                          ? 'border-rose-500/45 bg-gradient-to-r from-rose-950/25 to-[#0F1826]'
                          : `${rarityMeta.borderClass} bg-[#0F1826]`
                  } p-2 transition-all hover:bg-[#152236]`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CharmPixelAvatar
                        iconKey={def.iconKey}
                        rarity={def.rarity}
                        sizeClass="h-10 w-10"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="truncate text-xs font-bold text-slate-100">
                            {def.name}
                          </span>
                          {matchesPinnedTrait && (
                            <span
                              className="inline-flex items-center text-amber-300 shrink-0"
                              title="Khớp Tộc/Hệ mục tiêu đã ghim"
                            >
                              <Target className="h-3 w-3" />
                            </span>
                          )}
                          {unlocksTraitMilestone && (
                            <Sparkles className="h-3 w-3 text-emerald-300 shrink-0" />
                          )}
                          {def.consumable && (
                            <span className="text-[10px] font-semibold text-sky-300">
                              Tiêu hao
                            </span>
                          )}
                          {alreadyOwned && (
                            <span className="text-[10px] font-semibold text-amber-400">
                              Đã có
                            </span>
                          )}
                          {isUncollected && (
                            <span
                              className="rounded border border-amber-400/50 bg-amber-950/60 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-amber-200"
                              title="Chưa từng sở hữu — giúp hoàn thành thành tựu sưu tầm Tộc/Hệ"
                            >
                              Chưa sưu tầm
                            </span>
                          )}
                        </div>
                        {/* Front-face Risk Warning Tag (hidden until first purchase so mechanics aren't spoiled) */}
                        {showCharmInfo && (() => {
                          let riskLabel: string | null = null;
                          let riskClass =
                            'border-rose-500/55 bg-rose-950/70 text-rose-200';
                          if (def.id === 'soul_socket_pact') {
                            riskLabel = '-25 MAX HP';
                          } else if (def.traits.includes('four_horsemen')) {
                            riskLabel = 'CHỈ TÍNH CHỮ L';
                            riskClass =
                              'border-fuchsia-400/55 bg-fuchsia-950/65 text-fuchsia-200';
                          } else if (
                            def.description.includes('thuế') &&
                            def.description.includes('Số 6')
                          ) {
                            riskLabel = '+THUẾ & SỐ 6';
                            riskClass =
                              'border-amber-400/55 bg-amber-950/65 text-amber-200';
                          } else if (def.description.includes('thuế')) {
                            riskLabel = '+THUẾ QUAY';
                            riskClass =
                              'border-amber-400/45 bg-amber-950/55 text-amber-200';
                          }
                          if (!riskLabel) return null;
                          return (
                            <div className="mt-0.5 flex items-center">
                              <span
                                className={`inline-flex items-center gap-1 rounded border px-1.5 py-px font-mono-num text-[9px] font-bold tracking-wide ${riskClass}`}
                              >
                                <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                                <span>{riskLabel}</span>
                              </span>
                            </div>
                          );
                        })()}
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-slate-400">
                          <span style={{ color: rarityMeta.colorHex }}>
                            {rarityMeta.label}
                          </span>
                          {def.traits.map((t) => (
                            <React.Fragment key={t}>
                              <span aria-hidden="true">·</span>
                              <span style={{ color: TRAITS[t].accentHex }}>
                                {TRAITS[t].name}
                                {TRAITS[t].unique ? ' ★' : ''}
                              </span>
                            </React.Fragment>
                          ))}
                          {def.redButton && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5 font-mono-num text-rose-300">
                                <Zap className="h-2.5 w-2.5 text-rose-400" />
                                {def.redButton.maxEnergy}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onBuyCharm(slot.uid)}
                      disabled={!canBuy}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono-num text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 ${
                        canBuy
                          ? isPureHp
                            ? 'bg-gradient-to-b from-rose-500 to-rose-700 text-rose-50 shadow-[0_0_12px_rgba(244,63,94,0.35)] hover:brightness-110 active:scale-[0.97] cursor-pointer'
                            : isHybridCost
                              ? 'bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-600 text-white shadow-[0_0_12px_rgba(244,63,94,0.3)] hover:brightness-110 active:scale-[0.97] cursor-pointer'
                              : 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-[#04140D] shadow-[0_0_12px_rgba(52,211,153,0.3)] hover:brightness-110 active:scale-[0.97] cursor-pointer'
                          : 'bg-[#141D2B] text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {blockedByOwnedBeast ? (
                        'Đã có Thú'
                      ) : cannotFit ? (
                        'Đầy ô'
                      ) : isPureHp ? (
                        <>
                          <Heart className="h-3 w-3 fill-current" />
                          <span>{effectiveHpCost} HP</span>
                        </>
                      ) : isHybridCost ? (
                        <>
                          <span>{def.cost}T+</span>
                          <Heart className="h-3 w-3 fill-current" />
                          <span>{effectiveHpCost}</span>
                        </>
                      ) : (
                        `${def.cost}T`
                      )}
                    </button>
                  </div>
                </div>
              </HologramAnchor>
            );
          })}
        </div>
      </section>
    </aside>
  );
});
RightRail.displayName = 'RightRail';
