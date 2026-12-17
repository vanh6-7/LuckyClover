import React from 'react';
import { CHARM_MAP, RARITY_META } from '../data/charms';
import { TRAITS } from '../data/traits';
import { formatMoney, getMaxEnergyForCharm } from '../engine/slotEngine';
import { ComputedStats, OwnedCharm, ShopSlot, TraitId } from '../types/game';
import { HologramAnchor, HologramTone } from './HologramPopover';
import { CharmPixelAvatar } from './PixelAvatars';
import { Lock, Unlock, RefreshCw, Zap, Trash2, Sparkles, PackageOpen, Check } from 'lucide-react';

interface RightRailProps {
  ownedCharms: OwnedCharm[];
  maxSlots: number;
  shopSlots: ShopSlot[];
  shopLocked: boolean;
  tickets: number;
  coins: number;
  rerollCost: number;
  deadline: number;
  stats: ComputedStats;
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
  const ticketRate = Math.min(1, 0.72 + sellRefundBonus * 0.28);
  const tickets = Math.max(1, Math.round(def.cost * ticketRate));
  const coins = Math.round(def.cost * (3 + deadline * deadline * 2));
  return { tickets, coins };
}

function rarityToHoloTone(rarity: string): HologramTone {
  if (rarity === 'legendary') return 'amber';
  if (rarity === 'epic') return 'magenta';
  if (rarity === 'rare') return 'cyan';
  if (rarity === 'uncommon') return 'emerald';
  return 'cyan';
}

export const RightRail: React.FC<RightRailProps> = ({
  ownedCharms,
  maxSlots,
  shopSlots,
  shopLocked,
  tickets,
  coins,
  rerollCost,
  deadline,
  stats,
  disabled,
  onBuyCharm,
  onSellCharm,
  onRerollShop,
  onToggleLockShop,
}) => {
  const canReroll = !disabled && coins >= rerollCost;
  const slotsFull = ownedCharms.length >= maxSlots;
  const ownedCharmCounts: Record<string, number> = {};
  for (const oc of ownedCharms) {
    ownedCharmCounts[oc.charmId] = (ownedCharmCounts[oc.charmId] || 0) + 1;
  }
  const seenEquippedIds = new Set<string>();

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
                  ({nextBp.count}) {nextBp.summary}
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
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-display text-sm font-bold text-cyan-50 tracking-wide">
            Bùa Đang Đeo
          </h2>
          <span className="font-mono-num text-xs text-cyan-300">
            {ownedCharms.length} / {maxSlots} ô
          </span>
        </div>

        <div className="vault-scroll flex-1 space-y-1.5 overflow-y-auto pr-1">
          {ownedCharms.length === 0 ? (
            <div className="flex h-full min-h-[104px] flex-col items-center justify-center rounded-lg border border-dashed border-cyan-500/20 bg-[#070D16] px-4 text-center">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/20 bg-[#0B1522] text-cyan-400/70">
                <PackageOpen className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-slate-300">Kệ Bùa đang trống</p>
              <p className="mt-1 text-[11px] text-slate-500">
                Mua Bùa ở Cửa Hàng 5 ô bên dưới để kích Tộc Hệ.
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

              const equippedHolo = (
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
                    {owned.stacks > 0 && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-emerald-300 shrink-0">
                        +{owned.stacks} tích lũy
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] leading-relaxed text-slate-200">
                    {def.description}
                  </p>

                  {def.redButton && (
                    <div className="rounded bg-rose-950/55 border border-rose-400/35 px-2.5 py-1.5 text-[11px]">
                      <div className="flex items-center justify-between text-rose-200 font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <Zap className="h-3.5 w-3.5 text-rose-400" />
                          Kỹ năng Nút Đỏ
                        </span>
                        <span className="font-mono-num text-amber-300">
                          {owned.energy}/{maxEnergy} NL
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
                      +{refund.tickets}T · +{formatMoney(refund.coins)} Φ
                    </span>
                  </div>
                </div>
              );

              return (
                <HologramAnchor
                  key={owned.uid}
                  placement="left"
                  tone={rarityToHoloTone(def.rarity)}
                  widthClass="w-80"
                  content={equippedHolo}
                >
                  <div
                    className={`rounded-lg border ${rarityMeta.borderClass} bg-[#0F1826] p-2 transition-colors hover:bg-[#152236]`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CharmPixelAvatar
                          iconKey={def.iconKey}
                          rarity={def.rarity}
                          sizeClass="h-9 w-9"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="truncate text-xs font-bold text-slate-100">
                              {def.name}
                            </span>
                            {owned.stacks > 0 && (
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
                                <span className="inline-flex items-center gap-0.5 font-mono-num font-bold text-rose-300">
                                  <Zap className="h-2.5 w-2.5 text-rose-400" />
                                  {owned.energy}/{maxEnergy}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSellCharm(owned.uid)}
                        disabled={disabled}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#080E18] px-1.5 py-1 text-[10px] font-medium text-slate-300 transition-colors hover:border-rose-400/70 hover:text-rose-300 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                        title={`Bán thu hồi +${refund.tickets}T & +${formatMoney(refund.coins)} Φ`}
                      >
                        <Trash2 className="h-3 w-3" />
                        <span className="font-mono-num">
                          +{refund.tickets}T·{formatMoney(refund.coins)}Φ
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

      {/* ── 5-Slot Cyber Vending Charm Shop (Hologram + Synergy Preview on hover!) ── */}
      <section className="flex min-h-0 flex-[1.25] flex-col rounded-xl border border-amber-400/30 bg-[#0B121D]/95 p-3 shadow-[0_6px_18px_rgba(0,0,0,0.4)]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-amber-100 tracking-wide">
              Cửa Hàng Bùa (5 Ô)
            </h2>
            <div className="text-[10px] text-slate-400">
              Mua bằng Ticket · Đổi bằng Xu (D)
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
                  Giữ nguyên 5 Bùa hiện tại sang Kỳ hạn kế tiếp (không tự động đổi mới).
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
                  Chi <strong className="font-mono-num text-amber-300">{formatMoney(rerollCost)} Φ</strong> để quay ra 5 Bùa mới theo tỉ lệ Cấp hiện tại.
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
            const rarityMeta = RARITY_META[def.rarity];
            const needsSlot = !def.consumable;
            const alreadyOwned = !def.consumable && (ownedCharmCounts[def.id] || 0) > 0;
            const cannotFit = needsSlot && slotsFull;
            const canAfford = tickets >= def.cost;
            const canBuy = !disabled && canAfford && !cannotFit;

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
                  <span
                    className={`rounded px-2 py-0.5 font-pixel text-xs shrink-0 ${
                      canAfford
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-rose-950/60 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {def.cost}T
                  </span>
                </div>

                <p className="text-[11px] leading-relaxed text-slate-200">
                  {def.description}
                </p>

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

                {renderTraitSynergyPreview(def.traits, alreadyOwned)}

                <div className="flex items-center justify-between border-t border-white/10 pt-1 text-[10px]">
                  <span className="text-slate-400">
                    {cannotFit
                      ? 'Đầy ô Bùa — cần lên cấp hoặc bán bớt'
                      : !canAfford
                        ? `Thiếu ${def.cost - tickets} Ticket`
                        : 'Sẵn sàng trang bị'}
                  </span>
                  <span className="font-mono-num text-cyan-300">
                    Ticket hiện có: {tickets}T
                  </span>
                </div>
              </div>
            );

            return (
              <HologramAnchor
                key={slot.uid}
                placement="left"
                tone={unlocksTraitMilestone ? 'emerald' : rarityToHoloTone(def.rarity)}
                widthClass="w-80"
                content={shopHolo}
              >
                <div
                  className={`rounded-lg border ${
                    unlocksTraitMilestone
                      ? 'border-emerald-400/65 bg-gradient-to-r from-emerald-950/35 to-[#0F1826]'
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
                        </div>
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
                      className={`rounded-lg px-2.5 py-1.5 font-mono-num text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 ${
                        canBuy
                          ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-[#04140D] shadow-[0_0_12px_rgba(52,211,153,0.3)] hover:brightness-110 active:scale-[0.97] cursor-pointer'
                          : 'bg-[#141D2B] text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {cannotFit ? 'Đầy ô' : `${def.cost}T`}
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
};
