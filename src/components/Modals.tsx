import React from 'react';
import { AUGMENT_TIER_META } from '../data/augments';
import {
  FINAL_CAMPAIGN_DEADLINE,
  TOTAL_BOSSES,
  getAugmentTierForDeadline,
} from '../data/deadlines';
import { INITIAL_MAX_HP, SIX_SIX_SIX_HP_DAMAGE, formatMoney } from '../engine/slotEngine';
import { AugmentDef, BossDef, GameOverDetails } from '../types/game';
import { RefreshCw, ShieldAlert, Trophy, Skull, X, AlertOctagon, Heart } from 'lucide-react';
import { AugmentCoreIcon, SymbolSvg } from './SymbolIcons';
import { BossPixelAvatar } from './BossPixelAvatars';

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
      <div className="w-full max-w-4xl rounded-2xl border border-cyan-400/45 bg-[#0B121D] p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.88)]">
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
      <div className="w-full max-w-lg rounded-2xl border border-rose-500/60 bg-[#140B12] p-6 sm:p-7 shadow-[0_24px_60px_rgba(244,63,94,0.22)]">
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
  gameOverDetails?: GameOverDetails | null;
  onRestart: () => void;
  onContinueEndless?: () => void;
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
  gameOverDetails = null,
  onRestart,
  onContinueEndless,
}) => {
  const defeatTitle =
    gameOverDetails?.reason === 'six_six_six'
      ? 'Gục Ngã Trước 6-6-6'
      : 'Kiệt Sức Vì Nợ Kỳ Hạn';

  const defeatSubtitle =
    gameOverDetails?.reason === 'six_six_six'
      ? `Lời nguyền 6-6-6 (-${gameOverDetails.hpLoss} Máu) đã rút cạn sinh lực cuối cùng tại Kỳ hạn ${deadlineReached}.`
      : gameOverDetails?.missingPercentLabel
        ? `Thiếu ${gameOverDetails.missingPercentLabel} nợ nên bị trừ -${gameOverDetails.hpLoss} Máu, đưa sinh lực về 0/${maxHp} tại Kỳ hạn ${deadlineReached}.`
        : `Sinh lực đã giảm về 0/${maxHp} tại Kỳ hạn ${deadlineReached}.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070D]/90 p-4">
      <div
        className={`w-full max-w-lg rounded-2xl border p-7 text-center shadow-2xl ${
          victory
            ? 'border-amber-400/65 bg-gradient-to-b from-[#171610] to-[#0B141D]'
            : 'border-rose-500/55 bg-gradient-to-b from-[#1D0C14] to-[#10090E]'
        }`}
      >
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 ${
            victory
              ? 'border-amber-300/70 bg-amber-950/60 text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.28)]'
              : 'border-rose-500/65 bg-rose-950/60 text-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.25)]'
          }`}
        >
          {victory ? <Trophy className="h-8 w-8" /> : <Skull className="h-8 w-8" />}
        </div>

        <h2 className="mt-4 font-display text-2xl font-bold text-white">
          {victory ? `Chinh Phục Toàn Bộ ${TOTAL_BOSSES} Boss` : defeatTitle}
        </h2>
        <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
          {victory
            ? `Bạn đã đánh bại Đế Vương Hố Sâu Vĩnh Hằng tại Kỳ hạn ${FINAL_CAMPAIGN_DEADLINE} và làm chủ Hầm Cỏ Bốn Lá.`
            : defeatSubtitle}
        </p>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-left text-xs">
          <div className="rounded-xl border border-amber-400/25 bg-[#090F18] p-3">
            <div className="text-[11px] text-slate-400">Kỳ hạn đạt được</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-amber-300">
              KH {deadlineReached}
            </div>
          </div>
          <div className="rounded-xl border border-rose-400/25 bg-[#090F18] p-3">
            <div className="text-[11px] text-slate-400">Boss đã hạ</div>
            <div className="mt-0.5 font-mono-num text-base font-bold text-rose-400">
              {bossesDefeated} / {TOTAL_BOSSES}
            </div>
          </div>
          <div className="rounded-xl border border-rose-400/25 bg-[#090F18] p-3 col-span-2 sm:col-span-1">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Heart className="h-3 w-3 text-rose-400" />
              <span>Máu cuối ván</span>
            </div>
            <div className={`mt-0.5 font-mono-num text-base font-bold ${finalHp > 0 ? 'text-emerald-300' : 'text-rose-400'}`}>
              {finalHp} / {maxHp}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-400/25 bg-[#090F18] p-3">
            <div className="text-[11px] text-slate-400">Thưởng cao nhất</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-emerald-300 truncate">
              {formatMoney(highestSingleSpin)} Φ
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#090F18] p-3">
            <div className="text-[11px] text-slate-400">Tổng lượt / Jackpot</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-cyan-300">
              {totalSpins} · {jackpotsHit} JP
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#090F18] p-3">
            <div className="text-[11px] text-slate-400">Số lần 6-6-6</div>
            <div className="mt-0.5 font-mono-num text-sm font-bold text-rose-300">
              {sixSixSixCount}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {victory && onContinueEndless && (
            <button
              type="button"
              onClick={onContinueEndless}
              className="w-full rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 py-3 text-sm font-display font-bold text-[#04140D] hover:brightness-110 cursor-pointer"
            >
              Tiếp Tục Chế Độ Vô Tận (Kỳ hạn {FINAL_CAMPAIGN_DEADLINE + 1}+)
            </button>
          )}
          <button
            type="button"
            onClick={onRestart}
            className="w-full rounded-xl bg-gradient-to-b from-cyan-400 to-cyan-600 py-3 text-sm font-display font-bold text-[#04121B] hover:brightness-110 cursor-pointer"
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
      <div className="relative w-full max-w-lg rounded-2xl border-2 border-rose-500/80 bg-[#12070D] p-6 sm:p-7 shadow-[0_0_60px_rgba(244,63,94,0.35)] overflow-hidden">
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
            Kể từ <strong>Kỳ Hạn 10</strong> trở đi, hầm ngầm chính thức giải phóng lời nguyền <strong>Số 6 Đỏ</strong> tại 3 ô trung tâm của máy quay.
          </p>

          {/* Details list */}
          <div className="mt-4 w-full rounded-xl border border-rose-500/35 bg-[#1C0B14]/90 p-4 text-left space-y-2.5 text-xs text-slate-200">
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-rose-400 shrink-0">✦ Tỉ lệ xuất hiện:</span>
              <span>Bắt đầu từ <strong>2.0%</strong> ở Kỳ hạn 10 và tăng thêm <strong>+0.45%</strong> mỗi kỳ hạn tiếp theo.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-rose-400 shrink-0">✦ Lời nguyền 6-6-6:</span>
              <span>Nếu cả 3 ô trung tâm đều rơi vào Số 6, bạn bị <strong className="text-rose-300">trừ thẳng -{SIX_SIX_SIX_HP_DAMAGE} Máu</strong> và <strong>mất tiền tích lũy của hiệp hiện tại</strong>. Nếu Máu chạm 0 sẽ thua ngay!</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="font-mono-num font-bold text-emerald-400 shrink-0">✦ Cách khắc chế:</span>
              <span>Dùng Bùa hộ mệnh, tăng <strong>May Mắn</strong>, hoặc kích hoạt <strong>Đảo Ngược 6-6-6</strong> (Tộc Huyết Ấn / Chúa Tể Lục Ấn) để miễn trừ -13 Máu và biến lời nguyền thành thưởng lớn.</span>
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

