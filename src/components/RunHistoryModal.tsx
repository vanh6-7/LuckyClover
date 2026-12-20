import React, { useMemo, useRef, useState } from 'react';
import { AUGMENT_MAP, AUGMENT_TIER_META } from '../data/augments';
import { CHARM_MAP } from '../data/charms';
import { FINAL_CAMPAIGN_DEADLINE, TOTAL_BOSSES } from '../data/deadlines';
import { DEITIES } from '../data/deities';
import { formatRunDuration } from '../data/runStorage';
import { TRAITS } from '../data/traits';
import { formatMoney } from '../engine/slotEngine';
import {
  DeadlineRunStat,
  RunHistoryEntry,
  TraitId,
} from '../types/game';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Crown,
  Download,
  History,
  Skull,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { CharmPixelAvatar, TraitPixelAvatar } from './PixelAvatars';
import { AugmentCoreIcon } from './SymbolIcons';

export const DeadlinePayoutChart: React.FC<{
  stats: DeadlineRunStat[];
  compact?: boolean;
}> = ({ stats, compact = false }) => {
  if (!stats || stats.length === 0) return null;
  const maxVal = Math.max(1, ...stats.map((d) => d.coinsEarned));
  const useLogScale = maxVal / Math.max(1, Math.min(...stats.map((d) => Math.max(1, d.coinsEarned)))) > 40;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[10px] text-slate-400">
        <span className="font-semibold uppercase tracking-wider">
          Xu Kiếm Được Theo Kỳ Hạn ({stats.length})
        </span>
        <span className="font-mono-num">
          Đỉnh: <strong className="text-amber-300">{formatMoney(maxVal)} Φ</strong>
          {useLogScale ? ' (thang log)' : ''}
        </span>
      </div>
      <div
        className={`flex items-end gap-1 overflow-x-auto rounded-lg border border-white/10 bg-[#060B13] px-2.5 pt-3 pb-2 vault-scroll ${
          compact ? 'h-20' : 'h-24'
        }`}
      >
        {stats.map((d) => {
          const ratio = useLogScale
            ? Math.log10(Math.max(1, d.coinsEarned) + 1) / Math.log10(maxVal + 1)
            : d.coinsEarned / maxVal;
          const pct = Math.max(8, Math.min(100, Math.round(ratio * 100)));
          const isBoss = Boolean(d.bossId);
          return (
            <div
              key={d.deadline}
              className="group relative flex h-full min-w-[14px] flex-1 flex-col items-center justify-end"
              title={`KH ${d.deadline}${isBoss ? ' (Boss)' : ''}: +${formatMoney(d.coinsEarned)} Φ · ${d.spinsUsed} lượt${d.early ? ' · Trả sớm' : ''}`}
            >
              <div
                className={`w-full rounded-t-[2px] transition-all ${
                  isBoss
                    ? 'bg-gradient-to-t from-rose-600 to-rose-400 group-hover:brightness-125'
                    : d.early
                      ? 'bg-gradient-to-t from-emerald-600 to-emerald-300 group-hover:brightness-125'
                      : 'bg-gradient-to-t from-cyan-700 to-cyan-400 group-hover:brightness-125'
                }`}
                style={{ height: `${pct}%` }}
              />
              {(stats.length <= 16 || d.deadline === 1 || isBoss || d.deadline === stats[stats.length - 1]?.deadline) && (
                <span className={`mt-1 font-mono-num text-[8px] leading-none ${isBoss ? 'font-bold text-rose-300' : 'text-slate-500'}`}>
                  {d.deadline}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[9px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-cyan-400" />
          Thường
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-emerald-400" />
          Trả sớm
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-rose-400" />
          Boss
        </span>
      </div>
    </div>
  );
};

interface RunHistoryModalProps {
  entries: RunHistoryEntry[];
  onClose: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawText: string) => void;
  onClearHistory: () => void;
}

type ResultFilter = 'all' | 'win' | 'loss';
type SortMode = 'recent' | 'deadline' | 'spin';

export const RunHistoryModal: React.FC<RunHistoryModalProps> = ({
  entries,
  onClose,
  onExportBackup,
  onImportBackup,
  onClearHistory,
}) => {
  const [filter, setFilter] = useState<ResultFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [expandedId, setExpandedId] = useState<string | null>(
    entries[0]?.id ?? null
  );
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const summary = useMemo(() => {
    const total = entries.length;
    const wins = entries.filter((e) => e.victory).length;
    const avgDeadline =
      total > 0
        ? entries.reduce((sum, e) => sum + e.deadlineReached, 0) / total
        : 0;
    const bestDeadline =
      total > 0 ? Math.max(...entries.map((e) => e.deadlineReached)) : 0;
    const bestSpin =
      total > 0 ? Math.max(...entries.map((e) => e.highestSingleSpin)) : 0;

    const traitUsage = new Map<TraitId, number>();
    for (const e of entries) {
      for (const t of e.activeTraits) {
        traitUsage.set(t.traitId, (traitUsage.get(t.traitId) ?? 0) + 1);
      }
    }
    let topTraitId: TraitId | null = null;
    let topTraitCount = 0;
    traitUsage.forEach((cnt, tid) => {
      if (cnt > topTraitCount && TRAITS[tid]) {
        topTraitId = tid;
        topTraitCount = cnt;
      }
    });

    return {
      total,
      wins,
      winRate: total > 0 ? (wins / total) * 100 : 0,
      avgDeadline,
      bestDeadline,
      bestSpin,
      topTraitId,
      topTraitCount,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const list = entries.filter((e) => {
      if (filter === 'win') return e.victory;
      if (filter === 'loss') return !e.victory;
      return true;
    });
    const sorted = [...list];
    if (sortMode === 'deadline') {
      sorted.sort((a, b) => b.deadlineReached - a.deadlineReached || b.endedAt - a.endedAt);
    } else if (sortMode === 'spin') {
      sorted.sort((a, b) => b.highestSingleSpin - a.highestSingleSpin || b.endedAt - a.endedAt);
    } else {
      sorted.sort((a, b) => b.endedAt - a.endedAt);
    }
    return sorted;
  }, [entries, filter, sortMode]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lịch Sử Ván Chơi"
      className="fixed inset-0 z-[74] flex items-center justify-center bg-black/82 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex h-[min(92dvh,860px)] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-cyan-400/30 bg-[#070C14] text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Header */}
        <header className="shrink-0 border-b border-slate-800/90 bg-[#0A111C] px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <History className="h-5 w-5 text-cyan-300" />
                <h2 className="font-display text-xl font-bold text-slate-50">
                  Lịch Sử Ván Chơi &amp; Sao Lưu
                </h2>
                <span className="font-mono-num text-xs font-bold text-cyan-300">
                  {entries.length}/50 ván gần nhất
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Xem lại biểu đồ Xu theo Kỳ hạn, đội hình đã chơi và xuất/nhập file sao lưu toàn bộ tiến độ.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-950/45 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-300 hover:bg-emerald-900/55 cursor-pointer whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Xuất Sao Lưu</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-950/45 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-900/55 cursor-pointer whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Nhập Sao Lưu</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white cursor-pointer whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                <span>Đóng</span>
              </button>
            </div>
          </div>

          {/* Lifetime Run KPI Strip */}
          <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-lg border border-white/10 bg-[#080E18] px-3 py-2">
              <div className="text-[10px] text-slate-400">Tổng ván · Tỉ lệ thắng</div>
              <div className="mt-0.5 font-mono-num font-bold text-emerald-300">
                {summary.wins}/{summary.total}{' '}
                <span className="text-[11px] text-slate-400">
                  ({summary.winRate.toFixed(0)}%)
                </span>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#080E18] px-3 py-2">
              <div className="text-[10px] text-slate-400">KH trung bình / Cao nhất</div>
              <div className="mt-0.5 font-mono-num font-bold text-amber-300">
                {summary.avgDeadline.toFixed(1)} · KH {summary.bestDeadline}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#080E18] px-3 py-2">
              <div className="text-[10px] text-slate-400">Cú quay đỉnh nhất</div>
              <div className="mt-0.5 font-mono-num font-bold text-cyan-300 truncate">
                {formatMoney(summary.bestSpin)} Φ
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#080E18] px-3 py-2">
              <div className="text-[10px] text-slate-400">Tộc/Hệ tủ</div>
              {summary.topTraitId ? (
                <div className="mt-0.5 flex items-center gap-1.5 min-w-0">
                  <TraitPixelAvatar
                    traitId={summary.topTraitId}
                    active
                    accentHex={TRAITS[summary.topTraitId].accentHex}
                    sizeClass="h-4 w-4"
                  />
                  <span
                    className="truncate font-bold"
                    style={{ color: TRAITS[summary.topTraitId].accentHex }}
                  >
                    {TRAITS[summary.topTraitId].name}
                  </span>
                  <span className="font-mono-num text-[10px] text-slate-400">
                    ({summary.topTraitCount})
                  </span>
                </div>
              ) : (
                <div className="mt-0.5 text-slate-500">Chưa có</div>
              )}
            </div>
          </div>

          {/* Filter & Sort Row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              {([
                { id: 'all', label: 'Tất cả' },
                { id: 'win', label: 'Thắng' },
                { id: 'loss', label: 'Thua' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    filter === tab.id
                      ? 'border-cyan-400/60 bg-cyan-950/60 text-cyan-200'
                      : 'border-slate-800 bg-[#080E18] text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>Sắp xếp:</span>
                {([
                  { id: 'recent', label: 'Mới nhất' },
                  { id: 'deadline', label: 'KH cao' },
                  { id: 'spin', label: 'Đỉnh Xu' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortMode(opt.id)}
                    className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      sortMode === opt.id
                        ? 'border-amber-400/50 bg-amber-950/45 text-amber-200'
                        : 'border-slate-800 bg-[#080E18] text-slate-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {entries.length > 0 && (
                confirmClear ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClearHistory();
                        setConfirmClear(false);
                        setExpandedId(null);
                      }}
                      className="rounded-md border border-rose-400/70 bg-rose-600/80 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-500 cursor-pointer"
                    >
                      Xác nhận xóa
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-950/35 px-2 py-1 text-[11px] text-rose-300 hover:border-rose-400 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Xóa lịch sử</span>
                  </button>
                )
              )}
            </div>
          </div>
        </header>

        {/* Scrollable History List */}
        <div className="vault-scroll flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          {filteredEntries.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0A111D]/60 text-center p-6">
              <History className="h-8 w-8 text-slate-600 mb-2" />
              <div className="text-sm font-semibold text-slate-300">
                Chưa có ván chơi nào trong mục này
              </div>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Mỗi khi hoàn thành hoặc kết thúc một ván chơi, toàn bộ đội hình, biểu đồ Xu và thống kê chi tiết sẽ được tự động lưu lại tại đây.
              </p>
            </div>
          ) : (
            filteredEntries.map((entry) => {
              const isOpen = expandedId === entry.id;
              const dateLabel = new Date(entry.endedAt).toLocaleString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              });
              const hitRate =
                entry.totalSpins > 0
                  ? Math.round((entry.winningSpins / entry.totalSpins) * 100)
                  : 0;
              const deity = entry.guardianDeityId ? DEITIES[entry.guardianDeityId] : null;

              return (
                <div
                  key={entry.id}
                  className={`rounded-xl border transition-colors ${
                    entry.victory
                      ? 'border-amber-400/40 bg-gradient-to-r from-[#1A160C] to-[#0B121D]'
                      : 'border-white/10 bg-[#0B121D]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : entry.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                          entry.victory
                            ? 'border-amber-300/60 bg-amber-950/60 text-amber-300'
                            : 'border-rose-500/45 bg-rose-950/50 text-rose-400'
                        }`}
                      >
                        {entry.victory ? <Trophy className="h-4.5 w-4.5" /> : <Skull className="h-4.5 w-4.5" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`font-display text-sm font-bold ${entry.victory ? 'text-amber-200' : 'text-slate-100'}`}>
                            {entry.victory
                              ? `Chiến Thắng KH ${FINAL_CAMPAIGN_DEADLINE}`
                              : `Gục tại KH ${entry.deadlineReached}`}
                          </span>
                          <span className="font-mono-num text-[11px] font-semibold text-cyan-300">
                            Lv.{entry.level}
                          </span>
                          <span className="font-mono-num text-[11px] text-rose-300">
                            {entry.bossesDefeated}/{TOTAL_BOSSES} Boss
                          </span>
                          {entry.isNewDeadlineRecord && (
                            <span className="rounded bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                              Kỷ lục KH
                            </span>
                          )}
                          {entry.isNewSpinRecord && (
                            <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[9px] font-bold text-emerald-200">
                              Kỷ lục Xu
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-num text-[11px] text-slate-400">
                          <span>{dateLabel}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatRunDuration(entry.durationMs)}
                          </span>
                          <span>·</span>
                          <span className="text-emerald-300">
                            Đỉnh {formatMoney(entry.highestSingleSpin)} Φ
                          </span>
                          <span>·</span>
                          <span>{entry.totalSpins} lượt ({hitRate}% trúng)</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="hidden sm:flex items-center -space-x-1">
                        {entry.activeTraits.slice(0, 4).map((t) =>
                          TRAITS[t.traitId] ? (
                            <TraitPixelAvatar
                              key={t.traitId}
                              traitId={t.traitId}
                              active
                              accentHex={TRAITS[t.traitId].accentHex}
                              sizeClass="h-6 w-6"
                            />
                          ) : null
                        )}
                      </div>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-white/10 px-4 py-3.5 space-y-3 bg-[#080E18]/65">
                      {/* Cause & Detailed KPIs */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-num text-[11px]">
                        <div className="rounded-lg border border-white/8 bg-[#0A111D] p-2">
                          <div className="text-[10px] text-slate-400">Tổng Xu kiếm</div>
                          <div className="font-bold text-amber-300">{formatMoney(entry.coinsEarned)} Φ</div>
                        </div>
                        <div className="rounded-lg border border-white/8 bg-[#0A111D] p-2">
                          <div className="text-[10px] text-slate-400">Máu cuối · Jackpot</div>
                          <div className="font-bold text-slate-100">
                            {entry.finalHp}/{entry.maxHp} · {entry.jackpotsHit} JP
                          </div>
                        </div>
                        <div className="rounded-lg border border-white/8 bg-[#0A111D] p-2">
                          <div className="text-[10px] text-slate-400">6-6-6 · Chặn Số 6</div>
                          <div className="font-bold text-rose-300">
                            {entry.sixSixSixCount} · {entry.sixBlockedCount}
                          </div>
                        </div>
                        <div className="rounded-lg border border-white/8 bg-[#0A111D] p-2">
                          <div className="text-[10px] text-slate-400">Đập Hòm · HHĐ tiêu</div>
                          <div className="font-bold text-orange-300">
                            {entry.tributeCashouts} · {entry.blackCoinsSpent}
                          </div>
                        </div>
                      </div>

                      {!entry.victory && entry.defeatReason && (
                        <div className="rounded-lg border border-rose-500/30 bg-rose-950/25 px-3 py-1.5 text-[11px] text-rose-200">
                          Nguyên nhân thua:{' '}
                          <strong>
                            {entry.defeatReason === 'six_six_six'
                              ? 'Lời nguyền 6-6-6'
                              : `Thiếu nợ Kỳ hạn${entry.missingPercentLabel ? ` (${entry.missingPercentLabel})` : ''}`}
                          </strong>
                        </div>
                      )}

                      {entry.deadlineStats.length > 0 && (
                        <DeadlinePayoutChart stats={entry.deadlineStats} compact />
                      )}

                      {/* Build snapshot */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                          <span className="font-semibold uppercase tracking-wider">
                            Đội hình ({entry.activeTraits.length} Tộc · {entry.charms.length} Bùa · {entry.augmentIds.length} Lõi)
                          </span>
                          {deity && (
                            <span
                              className="inline-flex items-center gap-1 font-display font-bold"
                              style={{ color: deity.accentHex }}
                            >
                              <Crown className="h-3 w-3" />
                              {deity.name}
                            </span>
                          )}
                        </div>

                        {entry.activeTraits.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {entry.activeTraits.map((t) => {
                              const def = TRAITS[t.traitId];
                              if (!def) return null;
                              return (
                                <div
                                  key={t.traitId}
                                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] ${
                                    t.isCapstone
                                      ? 'border-amber-300/65 bg-amber-950/45 text-amber-100'
                                      : 'border-white/10 bg-[#0D1624] text-slate-200'
                                  }`}
                                >
                                  <TraitPixelAvatar
                                    traitId={t.traitId}
                                    active
                                    accentHex={def.accentHex}
                                    sizeClass="h-3.5 w-3.5"
                                  />
                                  <span style={{ color: def.accentHex }} className="font-semibold">
                                    {def.name}
                                  </span>
                                  <span className="font-mono-num text-white">
                                    ({t.count}{t.isCapstone ? '★' : ''})
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {entry.charms.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {entry.charms.map((oc, idx) => {
                              const def = CHARM_MAP[oc.charmId];
                              if (!def) return null;
                              return (
                                <div
                                  key={`${oc.charmId}-${idx}`}
                                  title={`${def.name}${oc.stacks > 0 ? ` (+${oc.stacks})` : ''}`}
                                  className="relative"
                                >
                                  <CharmPixelAvatar
                                    iconKey={def.iconKey}
                                    rarity={def.rarity}
                                    sizeClass="h-8 w-8"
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

                        {entry.augmentIds.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {entry.augmentIds.map((augId) => {
                              const aug = AUGMENT_MAP[augId];
                              if (!aug) return null;
                              const meta = AUGMENT_TIER_META[aug.tier];
                              return (
                                <span
                                  key={augId}
                                  className={`inline-flex items-center gap-1 rounded border ${meta.borderClass} bg-[#0B1320] px-1.5 py-0.5 text-[10px]`}
                                >
                                  <AugmentCoreIcon tier={aug.tier} className="h-3 w-3 shrink-0" />
                                  <span style={{ color: meta.colorHex }}>{aug.name}</span>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
