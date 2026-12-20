import React from 'react';
import { AUGMENT_MAP, AUGMENT_TIER_META } from '../data/augments';
import { CHARM_MAP } from '../data/charms';
import {
  FINAL_CAMPAIGN_DEADLINE,
  TOTAL_BOSSES,
  getAugmentTierForDeadline,
} from '../data/deadlines';
import { DEITIES } from '../data/deities';
import { INITIAL_MAX_HP, SIX_SIX_SIX_HP_DAMAGE, getSixSixSixHpDamage, formatMoney } from '../engine/slotEngine';
import {
  ActiveTraitState,
  AugmentDef,
  BossDef,
  DeadlineRunStat,
  GameOverDetails,
  OwnedCharm,
  TraitId,
} from '../types/game';
import { formatRunDuration } from '../data/runStorage';
import {
  RefreshCw,
  ShieldAlert,
  Trophy,
  Skull,
  X,
  AlertOctagon,
  Heart,
  Crown,
  Trash2,
  Clock,
  History,
  Home,
} from 'lucide-react';
import { AugmentCoreIcon, SymbolSvg } from './SymbolIcons';
import { BossPixelAvatar } from './BossPixelAvatars';
import { CharmPixelAvatar, TraitPixelAvatar } from './PixelAvatars';
import { DeadlinePayoutChart } from './RunHistoryModal';

/* ===================== AUGMENT PICK MODAL ===================== */
interface AugmentModalProps {
  choices: AugmentDef[];
  rerolledIndices: boolean[];
  deadlineCleared: number;
  onSelect: (aug: AugmentDef) => void;
  onRerollSlot: (index: number) => void;
}

export const AugmentModal: React.FC<AugmentModalProps> = ({
  choices,
  rerolledIndices,
  deadlineCleared,
  onSelect,
  onRerollSlot,
}) => {
  const scheduledTierMeta = AUGMENT_TIER_META[getAugmentTierForDeadline(deadlineCleared)];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070D]/90 p-4">
      <div className="max-h-[92dvh] w-full max-w-4xl overflow-y-auto vault-scroll rounded-2xl border border-cyan-400/45 bg-[#0B121D] p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.88)]">
        <div className="flex flex-col items-center text-center">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#070C14]">
            <AugmentCoreIcon
              tier={getAugmentTierForDeadline(deadlineCleared)}
              className="h-8 w-8"
            />
          </div>
          <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <span className="text-cyan-300">Phần Thưởng Vượt Kỳ Hạn {deadlineCleared}</span>
            <span className="text-slate-500">·</span>
            <span style={{ color: scheduledTierMeta.colorHex }}>{scheduledTierMeta.label}</span>
          </div>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            Chọn 1 Lõi Công Nghệ
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Lõi Công Nghệ có hiệu lực vĩnh viễn suốt ván chơi. Mỗi ô được phép Đổi Lại 1 lần miễn phí.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {choices.map((aug, idx) => {
            const tierMeta = AUGMENT_TIER_META[aug.tier];
            const alreadyRerolled = rerolledIndices[idx];
            return (
              <div
                key={aug.id}
                className={`flex flex-col justify-between rounded-xl border ${tierMeta.borderClass} bg-gradient-to-b ${tierMeta.bgGlow} bg-[#101A29] p-5 transition-colors hover:brightness-105`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#070C14]">
                        <AugmentCoreIcon tier={aug.tier} className="h-7 w-7" />
                      </div>
                      <span
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: tierMeta.colorHex }}
                      >
                        {tierMeta.label}
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-3.5 font-display text-lg font-bold text-white">
                    {aug.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {aug.description}
                  </p>
                  <div className="mt-3 rounded-lg border border-white/10 bg-[#070C14]/80 px-2.5 py-2 font-mono-num text-[11px] font-semibold text-amber-300">
                    {aug.detail}
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onSelect(aug)}
                    className="w-full rounded-lg bg-gradient-to-b from-cyan-400 to-cyan-600 py-2.5 text-xs font-bold text-[#04121B] transition-all hover:brightness-110 cursor-pointer"
                  >
                    Chọn Lõi Này
                  </button>
                  <button
                    type="button"
                    onClick={() => onRerollSlot(idx)}
                    disabled={alreadyRerolled}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition-colors ${
                      alreadyRerolled
                        ? 'border-white/5 text-slate-600 cursor-not-allowed'
                        : 'border-cyan-400/25 bg-[#080E18] text-slate-300 hover:border-cyan-300 hover:text-white cursor-pointer'
                    }`}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{alreadyRerolled ? 'Đã dùng lượt đổi' : 'Đổi Lại (1/1)'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ===================== BOSS INTRO MODAL ===================== */
interface BossIntroModalProps {
  boss: BossDef;
  debt: number;
  baseSixChance: number;
  onContinue: () => void;
}

export const BossIntroModal: React.FC<BossIntroModalProps> = ({
  boss,
  debt,
  baseSixChance,
  onContinue,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070D]/90 p-4">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto vault-scroll rounded-2xl border border-rose-500/60 bg-[#140B12] p-6 sm:p-7 shadow-[0_24px_60px_rgba(244,63,94,0.22)]">
        <div className="flex flex-col items-center text-center">
          <BossPixelAvatar
            bossId={boss.id}
            accentHex={boss.accentHex}
            sizeClass="h-32 w-32"
            framed
            animated
            glow
            label={boss.name}
          />

          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-rose-400">
            <ShieldAlert className="h-4 w-4" />
            <span>{boss.title}</span>
          </div>

          <h2 className="mt-1 font-display text-2xl font-bold text-rose-50">
            {boss.name}
          </h2>

          <div className="mt-4 w-full rounded-xl border border-rose-500/35 bg-[#1D0F18] p-4 text-left space-y-2.5 text-xs">
            <div>
              <span className="font-semibold text-rose-300">Cơ chế Boss: </span>
              <span className="text-slate-200 leading-relaxed">{boss.mechanicSummary}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-amber-300">Mục tiêu nợ: </span>
                <span className="font-mono-num font-bold text-amber-200">
                  {formatMoney(debt)} Φ
                </span>
              </div>
              <div>
                <span className="font-semibold text-rose-400">Số 6 gốc: </span>
                <span className="font-mono-num font-bold text-rose-200">
                  {baseSixChance}%
                </span>
              </div>
            </div>
            <div>
              <span className="font-semibold text-emerald-300">Phần thưởng hạ gục: </span>
              <span className="font-mono-num text-emerald-100">
                +{boss.rewardTickets} Ticket · +{boss.rewardXp} XP
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onContinue}
            className="mt-6 w-full rounded-xl bg-gradient-to-b from-rose-500 to-rose-700 py-3 text-sm font-display font-bold text-white shadow-[0_6px_22px_rgba(244,63,94,0.4)] transition-all hover:brightness-110 cursor-pointer"
          >
            Bước Vào Thử Thách Boss #{boss.index}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===================== VICTORY / GAME OVER MODAL ===================== */
interface EndGameModalProps {
  victory: boolean;
  deadlineReached: number;
  bossesDefeated: number;
  totalSpins: number;
  highestSingleSpin: number;
  jackpotsHit: number;
  sixSixSixCount: number;
  finalHp?: number;
  maxHp?: number;
  level?: number;
  ownedCharms?: OwnedCharm[];
  activeTraits?: ActiveTraitState[];
  augmentIds?: string[];
  unlockedDeities?: TraitId[];
  gameOverDetails?: GameOverDetails | null;
  runCoinsEarned?: number;
  winningSpins?: number;
  sixBlockedCount?: number;
  tributeCashouts?: number;
  blackCoinsSpent?: number;
  durationMs?: number;
  deadlineStats?: DeadlineRunStat[];
  isNewDeadlineRecord?: boolean;
  isNewSpinRecord?: boolean;
  onOpenHistory?: () => void;
  onExitToTitle?: () => void;
  onRestart: () => void;
}

export const EndGameModal: React.FC<EndGameModalProps> = ({
  victory,
  deadlineReached,
  bossesDefeated,
  totalSpins,
  highestSingleSpin,
  jackpotsHit,
  sixSixSixCount,
  finalHp = INITIAL_MAX_HP,
  maxHp = INITIAL_MAX_HP,
  level = 1,
  ownedCharms = [],
  activeTraits = [],
  augmentIds = [],
  unlockedDeities = [],
  gameOverDetails = null,
  runCoinsEarned = 0,
  winningSpins = 0,
  sixBlockedCount = 0,
  tributeCashouts = 0,
  blackCoinsSpent = 0,
  durationMs = 0,
  deadlineStats = [],
  isNewDeadlineRecord = false,
  isNewSpinRecord = false,
  onOpenHistory,
  onExitToTitle,
  onRestart,
}) => {
  const hitRate = totalSpins > 0 ? Math.round((winningSpins / totalSpins) * 100) : 0;
  const defeatTitle =
    gameOverDetails?.reason === 'six_six_six'
      ? 'Gục Ngã Trước 6-6-6'
      : 'Kiệt Sức Vì Nợ Kỳ Hạn';

  const defeatSubtitle =
    gameOverDetails?.reason === 'six_six_six'
      ? `Lời nguyền 6-6-6 (-${gameOverDetails.hpLoss} Máu) đã rút cạn sinh lực cuối cùng tại Kỳ hạn ${deadlineReached}.`
      : gameOverDetails?.missingPercentLabel
        ? `Thiếu ${gameOverDetails.missingPercentLabel} nợ và mất ${gameOverDetails.hpLoss} Máu, đưa sinh lực về 0/${maxHp} tại Kỳ hạn ${deadlineReached}.`
        : `Sinh lực đã giảm về 0/${maxHp} tại Kỳ hạn ${deadlineReached}.`;

  const activatedTraits = activeTraits
    .filter((t) => t.activeTierIndex >= 0)
    .sort((a, b) => {
      const aMax = a.activeTierIndex === a.trait.breakpoints.length - 1 ? 1 : 0;
      const bMax = b.activeTierIndex === b.trait.breakpoints.length - 1 ? 1 : 0;
      if (bMax !== aMax) return bMax - aMax;
      return b.count - a.count;
    });
  const guardianDeity = unlockedDeities.length > 0 ? DEITIES[unlockedDeities[0]] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070D]/90 p-3 sm:p-4">
      <div
        className={`max-h-[92dvh] w-full max-w-2xl overflow-y-auto vault-scroll rounded-2xl border p-5 sm:p-7 text-center shadow-2xl ${
          victory
            ? 'border-amber-400/65 bg-gradient-to-b from-[#171610] to-[#0B141D]'
            : 'border-rose-500/55 bg-gradient-to-b from-[#1D0C14] to-[#10090E]'
        }`}
      >
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 ${
            victory
              ? 'border-amber-300/70 bg-amber-950/60 text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.28)]'
              : 'border-rose-500/65 bg-rose-950/60 text-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.25)]'
          }`}
        >
          {victory ? <Trophy className="h-7 w-7" /> : <Skull className="h-7 w-7" />}
        </div>

        <h2 className="mt-3 font-display text-2xl font-bold text-white">
          {victory ? `Chinh Phục Toàn Bộ ${TOTAL_BOSSES} Boss` : defeatTitle}
        </h2>
        <p className="mt-1 text-xs text-slate-300 leading-relaxed">
          {victory
            ? `Bạn đã đánh bại Đế Vương Hố Sâu Vĩnh Hằng tại Kỳ hạn ${FINAL_CAMPAIGN_DEADLINE} và làm chủ Hầm Cỏ Bốn Lá.`
            : defeatSubtitle}
        </p>

        {(isNewDeadlineRecord || isNewSpinRecord || durationMs > 0) && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px]">
            {durationMs > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#090F18] px-2 py-0.5 font-mono-num text-slate-300">
                <Clock className="h-3 w-3 text-cyan-300" />
                {formatRunDuration(durationMs)}
              </span>
            )}
            {isNewDeadlineRecord && (
              <span className="rounded-md border border-amber-400/50 bg-amber-950/50 px-2 py-0.5 font-bold text-amber-200">
                Kỷ lục Kỳ hạn mới
              </span>
            )}
            {isNewSpinRecord && (
              <span className="rounded-md border border-emerald-400/50 bg-emerald-950/50 px-2 py-0.5 font-bold text-emerald-200">
                Kỷ lục Thưởng lượt mới
              </span>
            )}
          </div>
        )}

        {/* Core Run KPIs */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 text-left text-xs">
          <div className="rounded-xl border border-amber-400/25 bg-[#090F18] p-2.5">
            <div className="text-[10px] text-slate-400">Kỳ hạn · Cấp độ</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-amber-300">
              KH {deadlineReached} · Lv.{level}
            </div>
          </div>
          <div className="rounded-xl border border-rose-400/25 bg-[#090F18] p-2.5">
            <div className="text-[10px] text-slate-400">Boss đã hạ</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-rose-400">
              {bossesDefeated} / {TOTAL_BOSSES}
            </div>
          </div>
          <div className="rounded-xl border border-rose-400/25 bg-[#090F18] p-2.5 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Heart className="h-3 w-3 text-rose-400" />
              <span>Máu cuối ván</span>
            </div>
            <div className={`mt-0.5 font-mono-num text-sm font-bold ${finalHp > 0 ? 'text-emerald-300' : 'text-rose-400'}`}>
              {finalHp} / {maxHp}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-400/25 bg-[#090F18] p-2.5">
            <div className="text-[10px] text-slate-400">Thưởng cao nhất</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-emerald-300 truncate">
              {formatMoney(highestSingleSpin)} Φ
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#090F18] p-2.5">
            <div className="text-[10px] text-slate-400">Tổng lượt / Jackpot</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-cyan-300">
              {totalSpins} · {jackpotsHit} JP
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#090F18] p-2.5">
            <div className="text-[10px] text-slate-400">Số lần 6-6-6 · Chặn 6</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-rose-300">
              {sixSixSixCount} · {sixBlockedCount}
            </div>
          </div>
          <div className="rounded-xl border border-amber-400/20 bg-[#090F18] p-2.5">
            <div className="text-[10px] text-slate-400">Tổng Xu kiếm ván này</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-amber-300 truncate">
              {formatMoney(runCoinsEarned)} Φ
            </div>
          </div>
          <div className="rounded-xl border border-cyan-400/20 bg-[#090F18] p-2.5">
            <div className="text-[10px] text-slate-400">Tỉ lệ trúng</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-cyan-300">
              {hitRate}% ({winningSpins}/{totalSpins})
            </div>
          </div>
          <div className="rounded-xl border border-orange-400/20 bg-[#090F18] p-2.5 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-slate-400">Đập Hòm · HHĐ tiêu</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-orange-300">
              {tributeCashouts} · {blackCoinsSpent}
            </div>
          </div>
        </div>

        {deadlineStats.length > 0 && (
          <div className="mt-4 text-left">
            <DeadlinePayoutChart stats={deadlineStats} compact />
          </div>
        )}

        {/* Run Summary Build Card (Screenshot-friendly Showcase) */}
        <div className="mt-4 rounded-xl border border-cyan-400/25 bg-[#070D16]/95 p-3.5 text-left space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-cyan-200">
              Tổng Kết Đội Hình Ván Này
            </span>
            {guardianDeity ? (
              <span
                className="inline-flex items-center gap-1 font-display text-xs font-bold"
                style={{ color: guardianDeity.accentHex }}
              >
                <Crown className="h-3.5 w-3.5" />
                <span>Thần Hộ Mệnh: {guardianDeity.name}</span>
              </span>
            ) : (
              <span className="text-[11px] text-slate-500">Chưa triệu hồi Thần</span>
            )}
          </div>

          {/* Active & Capstone Traits */}
          <div>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Tộc / Hệ Đã Kích ({activatedTraits.length})
            </div>
            {activatedTraits.length === 0 ? (
              <p className="text-[11px] text-slate-500">Chưa kích hoạt mốc Tộc/Hệ nào.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {activatedTraits.map((t) => {
                  const isMax =
                    t.activeTierIndex === t.trait.breakpoints.length - 1 &&
                    Boolean(t.trait.breakpoints[t.activeTierIndex]?.capstone);
                  return (
                    <div
                      key={t.trait.id}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] ${
                        isMax
                          ? 'border-amber-300/70 bg-amber-950/45 text-amber-100'
                          : 'border-cyan-400/30 bg-[#0D1624] text-slate-200'
                      }`}
                    >
                      <TraitPixelAvatar
                        traitId={t.trait.id}
                        active
                        unique={Boolean(t.trait.unique)}
                        accentHex={t.trait.accentHex}
                        sizeClass="h-4 w-4"
                      />
                      <span className="font-semibold" style={{ color: t.trait.accentHex }}>
                        {t.trait.name}
                      </span>
                      <span className="font-mono-num text-[10px] font-bold text-white">
                        ({t.count}{isMax ? '★' : ''})
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Equipped Charms Strip */}
          <div>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Bùa Đã Đeo ({ownedCharms.length})
            </div>
            {ownedCharms.length === 0 ? (
              <p className="text-[11px] text-slate-500">Không có Bùa nào trên kệ.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {ownedCharms.map((oc) => {
                  const def = CHARM_MAP[oc.charmId];
                  if (!def) return null;
                  return (
                    <div
                      key={oc.uid}
                      title={`${def.name}${oc.stacks > 0 ? ` (+${oc.stacks})` : ''}`}
                      className="relative"
                    >
                      <CharmPixelAvatar
                        iconKey={def.iconKey}
                        rarity={def.rarity}
                        sizeClass="h-9 w-9"
                      />
                      {oc.stacks > 0 && (
                        <span className="pointer-events-none absolute -top-1 -right-1 rounded bg-emerald-950 border border-emerald-400/60 px-1 font-mono-num text-[8px] font-bold text-emerald-300">
                          +{oc.stacks}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Augments Strip */}
          <div>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Lõi Công Nghệ ({augmentIds.length})
            </div>
            {augmentIds.length === 0 ? (
              <p className="text-[11px] text-slate-500">Chưa sở hữu Lõi Công Nghệ nào.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {augmentIds.map((augId) => {
                  const aug = AUGMENT_MAP[augId];
                  if (!aug) return null;
                  const meta = AUGMENT_TIER_META[aug.tier];
                  return (
                    <div
                      key={augId}
                      className={`inline-flex items-center gap-1.5 rounded-md border ${meta.borderClass} bg-[#0B1320] px-2 py-1 text-[11px]`}
                    >
                      <AugmentCoreIcon tier={aug.tier} className="h-3.5 w-3.5 shrink-0" />
                      <span className="font-semibold" style={{ color: meta.colorHex }}>
                        {aug.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          {onExitToTitle && (
            <button
              type="button"
              onClick={onExitToTitle}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-600/80 bg-[#0A1320] px-5 py-3 text-sm font-display font-bold text-slate-200 hover:border-amber-300/70 hover:bg-[#141D2E] hover:text-amber-100 cursor-pointer whitespace-nowrap"
            >
              <Home className="h-4 w-4 text-amber-300" />
              <span>Về Màn Hình Chính</span>
            </button>
          )}
          {onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-[#0A1320] px-5 py-3 text-sm font-display font-bold text-cyan-100 hover:border-cyan-300 hover:bg-[#102033] cursor-pointer whitespace-nowrap"
            >
              <History className="h-4 w-4 text-cyan-300" />
              <span>Xem Lịch Sử</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 rounded-xl bg-gradient-to-b from-cyan-400 to-cyan-600 py-3 text-sm font-display font-bold text-[#04121B] hover:brightness-110 cursor-pointer"
          >
            Chơi Lại Ván Mới
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===================== SIX UNLOCK NOTICE MODAL (DEADLINE 10) ===================== */
interface SixUnlockNoticeModalProps {
  onClose: () => void;
}

export const SixUnlockNoticeModal: React.FC<SixUnlockNoticeModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#04070D]/92 p-4 animate-in fade-in duration-200">
      <div className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto vault-scroll rounded-2xl border-2 border-rose-500/80 bg-[#12070D] p-6 sm:p-7 shadow-[0_0_60px_rgba(244,63,94,0.35)]">
        {/* Glow ambient background */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-rose-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-56 w-56 rounded-full bg-purple-600/25 blur-3xl" />

        {/* Top-right X button to close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-950/60 text-rose-300 hover:bg-rose-900/80 hover:text-white transition-all cursor-pointer shadow-md"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative z-1 flex flex-col items-center text-center">
          {/* Animated 6 Badge */}
          <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-rose-500/90 bg-gradient-to-b from-rose-950 to-purple-950 shadow-[0_0_35px_rgba(244,63,94,0.6)] animate-pulse">
            <SymbolSvg symbolId="six" className="h-16 w-16 drop-shadow-[0_0_12px_rgba(244,63,94,0.9)]" />
            <div className="absolute -bottom-2 -right-2 rounded-full border border-rose-400 bg-rose-600 px-2 py-0.5 text-[10px] font-black uppercase text-white shadow">
              D10+
            </div>
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-950/50 px-3 py-1 text-xs font-bold text-rose-300 tracking-wider uppercase">
            <AlertOctagon className="h-4 w-4 text-rose-400" />
            <span>Cảnh Báo Kỳ Hạn 10</span>
          </div>

          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white tracking-wide">
            KÝ HIỆU SỐ 6 ĐÃ XUẤT HIỆN
          </h2>

          <p className="mt-2 text-xs sm:text-sm text-rose-200/90 leading-relaxed font-sans">
            Từ <strong>Kỳ Hạn 10</strong>, ký hiệu <strong>Số 6</strong> bắt đầu xuất hiện tại 3 ô trung tâm của máy quay.
          </p>

          {/* Details list */}
          <div className="mt-4 w-full rounded-xl border border-rose-500/35 bg-[#1C0B14]/90 p-4 text-left space-y-2.5 text-xs text-slate-200">
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-rose-400 shrink-0">✦ Vị trí:</span>
              <span>Chỉ xuất hiện ở <strong>3 ô giữa</strong> (Hàng 2 · Cột 2, 3, 4).</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-rose-400 shrink-0">✦ Tỉ lệ:</span>
              <span>Khởi điểm <strong>2.0%</strong> ở Kỳ hạn 10, tăng <strong>+0.45%</strong> mỗi kỳ hạn.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-rose-400 shrink-0">✦ 6-6-6:</span>
              <span>Cả 3 ô giữa cùng ra Số 6 sẽ mất <strong className="text-rose-300">{getSixSixSixHpDamage(10)} Máu</strong> tại Kỳ hạn 10 <span className="text-rose-200/80">({SIX_SIX_SIX_HP_DAMAGE} + ⌊Kỳ hạn / 2⌋, tăng dần mỗi 2 kỳ hạn)</span> và <strong>mất toàn bộ Xu kiếm được trong hiệp hiện tại</strong>.</span>
            </div>
          </div>

          {/* Action button */}
          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 py-3 text-sm font-display font-bold text-white shadow-[0_6px_25px_rgba(244,63,94,0.45)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
          >
            Đã Hiểu · Tiếp Tục Chiến Đấu
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===================== FULL PROGRESS RESET CONFIRMATION MODAL ===================== */
interface ResetProgressModalProps {
  isOpen: boolean;
  unlockedAchievements: number;
  totalAchievements: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetProgressModal: React.FC<ResetProgressModalProps> = ({
  isOpen,
  unlockedAchievements,
  totalAchievements,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xác nhận xóa toàn bộ tiến trình chơi"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4"
      onClick={onCancel}
    >
      <div
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto vault-scroll rounded-2xl border-2 border-rose-500/75 bg-[#12080E] p-6 text-slate-100 shadow-[0_24px_70px_rgba(244,63,94,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-400/55 bg-rose-950/75 text-rose-300">
              <Trash2 className="h-5 w-5" />
            </div>
            <div>
              <div className="font-pixel text-[10px] uppercase tracking-wider text-rose-400">
                Thao Tác Không Thể Hoàn Tác
              </div>
              <h2 className="font-display text-lg font-bold text-white">
                Reset Toàn Bộ Tiến Trình?
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng"
            className="rounded-lg border border-slate-700/80 bg-slate-900/90 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-300">
          Toàn bộ dữ liệu lưu trên trình duyệt sẽ bị xóa sạch và đưa trò chơi về trạng thái ban đầu như mới:
        </p>

        <ul className="mt-3 space-y-1.5 rounded-xl border border-rose-500/30 bg-[#1A0B13] p-3.5 text-xs text-rose-100/90">
          <li>
            · Thành Tựu đã mở (<strong className="font-mono-num text-amber-300">{unlockedAchievements}/{totalAchievements}</strong>) &amp; huy hiệu Chiến Thắng Thật Sự
          </li>
          <li>· Lịch sử mở khóa toàn bộ Bùa &amp; Vị Thần (sẽ ẩn lại thành ?)</li>
          <li>· Kỷ lục Kỳ hạn cao nhất, số Boss đã hạ &amp; thống kê tích lũy</li>
          <li>· Ván chơi hiện tại (quay về màn hình chính)</li>
        </ul>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-700 bg-[#0B121D] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white cursor-pointer transition-colors"
          >
            Hủy Bỏ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-rose-500 to-rose-700 px-4 py-2.5 text-xs font-bold text-white shadow-[0_0_22px_rgba(244,63,94,0.45)] hover:brightness-110 active:scale-[0.98] cursor-pointer transition-all"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xác Nhận Reset Toàn Bộ</span>
          </button>
        </div>
      </div>
    </div>
  );
};
