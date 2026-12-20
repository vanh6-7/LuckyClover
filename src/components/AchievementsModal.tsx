import React, { useEffect, useMemo, useState } from 'react';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORY_META,
  AchievementCategory,
  AchievementDef,
  AchievementDifficulty,
  AchievementSaveState,
  DIFFICULTY_META,
} from '../data/achievements';
import { TOTAL_BOSSES } from '../data/deadlines';
import { CHARMS } from '../data/charms';
import { DEITY_LIST, maskDeityNamesInText } from '../data/deities';
import { formatMoney } from '../engine/slotEngine';
import { AchievementPixelIcon } from './AchievementPixelIcons';
import { Crown, History, Search, Trash2, Trophy, X } from 'lucide-react';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  save: AchievementSaveState;
  onOpenTrueVictory: () => void;
  onOpenHistory?: () => void;
  onRequestResetProgress?: () => void;
}

type StatusFilter = 'all' | 'unlocked' | 'locked';

const DIFFICULTY_ORDER: AchievementDifficulty[] = [
  'easy',
  'medium',
  'hard',
  'very_hard',
  'nightmare',
];

const CATEGORY_ORDER: AchievementCategory[] = [
  'spins',
  'economy',
  'survival',
  'bosses',
  'traits',
  'deities',
  'pop_culture',
];

function formatProgressValue(val: number, target: number): string {
  if (target >= 10000) {
    return formatMoney(Math.floor(val));
  }
  return Math.floor(val).toLocaleString('vi-VN');
}

function formatUnlockDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  } catch {
    return '';
  }
}

interface AchievementCardProps {
  def: AchievementDef;
  unlockedAt: number | undefined;
  progressCurrent: number;
  progressTarget: number;
  hasNumericProgress: boolean;
  awakenedDeitySet: ReadonlySet<string>;
}

const AchievementCard = React.memo<AchievementCardProps>(
  ({
    def,
    unlockedAt,
    progressCurrent,
    progressTarget,
    hasNumericProgress,
    awakenedDeitySet,
  }) => {
    const isUnlocked = unlockedAt !== undefined;
    const displayTitle = isUnlocked
      ? def.title
      : maskDeityNamesInText(def.title, awakenedDeitySet);
    const displayDescription = isUnlocked
      ? def.description
      : maskDeityNamesInText(def.description, awakenedDeitySet);
    const displayQuote = isUnlocked
      ? def.quote
      : maskDeityNamesInText(def.quote, awakenedDeitySet);
    const meta = DIFFICULTY_META[def.difficulty];
    const catMeta = ACHIEVEMENT_CATEGORY_META[def.category];
    const ratio =
      progressTarget > 0
        ? Math.max(0, Math.min(1, progressCurrent / progressTarget))
        : isUnlocked
        ? 1
        : 0;
    const clampedCurrent = Math.min(progressCurrent, progressTarget);

    return (
      <article
        className={`group flex items-start gap-3.5 rounded-lg border p-3.5 transition-colors ${
          def.isTrueVictory
            ? isUnlocked
              ? 'border-amber-300/75 bg-gradient-to-br from-[#19140A] via-[#130E1A] to-[#0A141E]'
              : 'border-amber-400/35 bg-[#0C121D]'
            : isUnlocked
            ? `${meta.borderClass} bg-[#0D1624]`
            : 'border-slate-800/85 bg-[#080E17]/90'
        }`}
      >
        {/* 16x16 Handcrafted Pixel Art Icon */}
        <div
          className={`relative mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-md border ${
            isUnlocked
              ? def.isTrueVictory
                ? 'border-amber-300/85 bg-gradient-to-br from-amber-500/30 via-fuchsia-500/20 to-cyan-400/25'
                : meta.squareBgClass
              : 'border-slate-700/70 bg-[#060A11]'
          }`}
          style={
            isUnlocked
              ? { boxShadow: `inset 0 0 12px ${meta.accentHex}2C` }
              : undefined
          }
        >
          <AchievementPixelIcon
            achievementId={def.id}
            unlocked={isUnlocked}
            sizeClass="h-10 w-10"
            label={displayTitle}
          />
        </div>

        <div className="min-w-0 flex-1">
          {/* Unboxed metadata row (zero pills) */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono-num text-[10px]">
            <div className="flex flex-wrap items-center gap-x-1.5 text-slate-400">
              <span className={`font-semibold uppercase tracking-wider ${meta.textClass}`}>
                {meta.label}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>{catMeta.shortLabel}</span>
              {def.referenceTag && (
                <>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="text-cyan-300/85">Ref: {def.referenceTag}</span>
                </>
              )}
            </div>

            <span
              className={`font-semibold uppercase tracking-wider ${
                isUnlocked ? 'text-emerald-300' : 'text-slate-500'
              }`}
            >
              {isUnlocked ? `Đã mở · ${formatUnlockDate(unlockedAt)}` : 'Chưa mở'}
            </span>
          </div>

          <h3
            className={`mt-1 font-display text-[14px] font-bold leading-snug ${
              isUnlocked
                ? def.isTrueVictory
                  ? 'text-amber-200'
                  : 'text-slate-50'
                : 'text-slate-300'
            }`}
          >
            {displayTitle}
          </h3>

          <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
            {displayDescription}
          </p>

          {/* Numeric progress bar when applicable */}
          {hasNumericProgress && progressTarget > 1 && (
            <div className="mt-2">
              <div className="mb-1 flex items-center justify-between font-mono-num text-[10px] text-slate-400">
                <span>Tiến độ</span>
                <span className={isUnlocked ? 'text-emerald-300' : 'text-slate-300'}>
                  {formatProgressValue(isUnlocked ? progressTarget : clampedCurrent, progressTarget)} /{' '}
                  {formatProgressValue(progressTarget, progressTarget)}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                <div
                  className={`h-full rounded-full ${
                    isUnlocked ? meta.barClass : 'bg-slate-500/80'
                  }`}
                  style={{ width: `${Math.round((isUnlocked ? 1 : ratio) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Witty / sarcastic quote */}
          <p
            className={`mt-2 text-[11px] italic leading-relaxed ${
              isUnlocked ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            “{displayQuote}”
          </p>
        </div>
      </article>
    );
  }
);

AchievementCard.displayName = 'AchievementCard';

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  save,
  onOpenTrueVictory,
  onRequestResetProgress,
  onOpenHistory,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<AchievementDifficulty | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<AchievementCategory | 'all'>('all');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const summary = useMemo(() => {
    const total = ACHIEVEMENTS.length;
    let unlockedTotal = 0;
    let unlockedNonMeta = 0;

    const byDifficulty: Record<AchievementDifficulty, { unlocked: number; total: number }> = {
      easy: { unlocked: 0, total: 0 },
      medium: { unlocked: 0, total: 0 },
      hard: { unlocked: 0, total: 0 },
      very_hard: { unlocked: 0, total: 0 },
      nightmare: { unlocked: 0, total: 0 },
    };

    const byCategory: Record<AchievementCategory, { unlocked: number; total: number }> = {
      spins: { unlocked: 0, total: 0 },
      economy: { unlocked: 0, total: 0 },
      survival: { unlocked: 0, total: 0 },
      bosses: { unlocked: 0, total: 0 },
      traits: { unlocked: 0, total: 0 },
      deities: { unlocked: 0, total: 0 },
      pop_culture: { unlocked: 0, total: 0 },
    };

    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const a = ACHIEVEMENTS[i];
      const isDone = save.unlocked[a.id] !== undefined;
      byDifficulty[a.difficulty].total += 1;
      byCategory[a.category].total += 1;
      if (isDone) {
        unlockedTotal += 1;
        if (!a.isTrueVictory) unlockedNonMeta += 1;
        byDifficulty[a.difficulty].unlocked += 1;
        byCategory[a.category].unlocked += 1;
      }
    }

    const percent = total > 0 ? (unlockedTotal / total) * 100 : 0;
    const isTrueVictory = Boolean(save.unlocked['true_victory_100']);

    return {
      total,
      unlockedTotal,
      unlockedNonMeta,
      percent,
      isTrueVictory,
      byDifficulty,
      byCategory,
    };
  }, [save.unlocked]);

  const awakenedDeitySet = useMemo(
    () => new Set(save.stats.awakenedDeityIds),
    [save.stats.awakenedDeityIds]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ACHIEVEMENTS.filter((a) => {
      const isUnlocked = save.unlocked[a.id] !== undefined;
      if (statusFilter === 'unlocked' && !isUnlocked) return false;
      if (statusFilter === 'locked' && isUnlocked) return false;
      if (difficultyFilter !== 'all' && a.difficulty !== difficultyFilter) return false;
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
      if (q) {
        const title = isUnlocked ? a.title : maskDeityNamesInText(a.title, awakenedDeitySet);
        const desc = isUnlocked
          ? a.description
          : maskDeityNamesInText(a.description, awakenedDeitySet);
        const quote = isUnlocked ? a.quote : maskDeityNamesInText(a.quote, awakenedDeitySet);
        const hay = `${title} ${desc} ${quote} ${a.referenceTag ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, statusFilter, difficultyFilter, categoryFilter, save.unlocked, awakenedDeitySet]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bảng Thành Tựu Hầm Cỏ Bốn Lá"
      className="fixed inset-0 z-[72] flex items-center justify-center bg-black/80 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex h-[min(92dvh,860px)] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-cyan-400/25 bg-[#070C14] text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.8)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Header */}
        <header className="shrink-0 border-b border-slate-800/90 bg-[#0A111C] px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-5 w-5 shrink-0 text-amber-300" />
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-50">
                  Thành Tựu Hầm Cỏ Bốn Lá
                </h2>
                <span className="font-mono-num text-sm font-bold text-amber-300">
                  {summary.unlockedTotal}/{summary.total} ({summary.percent.toFixed(1)}%)
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Chinh phục toàn bộ {summary.total} thành tựu từ Dễ đến Ác Mộng để đạt 100% — Chiến Thắng Thật Sự của trò chơi.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onOpenHistory && (
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-950/45 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-900/55 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                  title="Mở Lịch Sử Ván Chơi & Xuất/Nhập Sao Lưu"
                >
                  <History className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Lịch Sử &amp; Sao Lưu</span>
                </button>
              )}
              {onRequestResetProgress && (
                <button
                  type="button"
                  onClick={onRequestResetProgress}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-1.5 text-xs font-semibold text-rose-200 transition-colors hover:border-rose-400 hover:bg-rose-900/70 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                  title="Xóa sạch toàn bộ tiến trình chơi & thành tựu"
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                  <span>Reset Tiến Trình</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" />
                <span>Đóng</span>
                <span className="font-mono-num text-[10px] text-slate-500">Esc</span>
              </button>
            </div>
          </div>

          {/* Master Progress Bar */}
          <div className="mt-3.5">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${
                  summary.isTrueVictory
                    ? 'bg-gradient-to-r from-amber-300 via-fuchsia-400 to-cyan-300'
                    : 'bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-300'
                }`}
                style={{ width: `${Math.min(100, summary.percent)}%` }}
              />
            </div>

            {/* Unboxed difficulty breakdown */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono-num text-[11px] text-slate-400">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {DIFFICULTY_ORDER.map((diff, idx) => {
                  const meta = DIFFICULTY_META[diff];
                  const dStat = summary.byDifficulty[diff];
                  return (
                    <React.Fragment key={diff}>
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-slate-700">
                          ·
                        </span>
                      )}
                      <span>
                        <span className={meta.textClass}>{meta.label}</span>{' '}
                        <span className="text-slate-200">
                          {dStat.unlocked}/{dStat.total}
                        </span>
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400">
                <span>
                  Lượt quay:{' '}
                  <strong className="text-slate-200">
                    {save.stats.totalSpins.toLocaleString('vi-VN')}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-700">
                  ·
                </span>
                <span>
                  Thắng/Ván:{' '}
                  <strong className="text-emerald-300">
                    {save.stats.totalVictories}/{save.stats.totalRunsStarted}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-700">
                  ·
                </span>
                <span>
                  Boss độc nhất:{' '}
                  <strong className="text-amber-300">
                    {save.stats.defeatedBossIds.length}/{TOTAL_BOSSES}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-700">
                  ·
                </span>
                <span>
                  Đỉnh 1 lượt:{' '}
                  <strong className="text-cyan-300">
                    {formatMoney(save.stats.maxSingleSpinPayout)} Φ
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* True Victory Honor Strip when 100% achieved */}
          {summary.isTrueVictory && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300/60 bg-gradient-to-r from-amber-500/15 via-fuchsia-500/10 to-cyan-500/15 px-4 py-2.5">
              <div className="flex items-center gap-2.5 text-xs">
                <Crown className="h-4 w-4 shrink-0 text-amber-300" />
                <span className="font-display font-bold text-amber-200">
                  100% CHIẾN THẮNG THẬT SỰ ĐÃ ĐƯỢC XÁC LẬP!
                </span>
                <span className="hidden sm:inline text-slate-300">
                  Bạn đã chinh phục mọi khía cạnh của Hầm Cỏ Bốn Lá.
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenTrueVictory}
                className="rounded-md border border-amber-300/70 bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-100 hover:bg-amber-400/30 cursor-pointer whitespace-nowrap shrink-0"
              >
                Xem Vinh Danh 100%
              </button>
            </div>
          )}

          {/* Filter Toolbar */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên thành tựu, trích dẫn, phim / pop culture..."
                className="w-full rounded-lg border border-slate-700/80 bg-[#060B12] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center rounded-lg border border-slate-800 bg-[#060B12] p-0.5 text-xs">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'unlocked', label: `Đã mở (${summary.unlockedTotal})` },
                  {
                    id: 'locked',
                    label: `Chưa mở (${summary.total - summary.unlockedTotal})`,
                  },
                ] as { id: StatusFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === tab.id
                      ? 'bg-cyan-400/20 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Difficulty Filter */}
            <select
              value={difficultyFilter}
              onChange={(e) =>
                setDifficultyFilter(e.target.value as AchievementDifficulty | 'all')
              }
              aria-label="Lọc theo độ khó"
              className="rounded-lg border border-slate-700/80 bg-[#060B12] px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400/70 focus:outline-none cursor-pointer"
            >
              <option value="all">Mọi độ khó</option>
              {DIFFICULTY_ORDER.map((diff) => (
                <option key={diff} value={diff}>
                  {DIFFICULTY_META[diff].label} ({summary.byDifficulty[diff].unlocked}/
                  {summary.byDifficulty[diff].total})
                </option>
              ))}
            </select>
          </div>

          {/* Single-line Category Tabs */}
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                categoryFilter === 'all'
                  ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200'
                  : 'border-slate-800 bg-[#080E18] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              Tất cả ({summary.unlockedTotal}/{summary.total})
            </button>
            {CATEGORY_ORDER.map((cat) => {
              const cStat = summary.byCategory[cat];
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200'
                      : 'border-slate-800 bg-[#080E18] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {ACHIEVEMENT_CATEGORY_META[cat].shortLabel} ({cStat.unlocked}/{cStat.total})
                </button>
              );
            })}
          </div>
        </header>

        {/* Scrollable Grid Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {filteredItems.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center text-slate-400">
              <p className="text-sm font-medium text-slate-300">
                Không tìm thấy thành tựu nào khớp bộ lọc.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  setDifficultyFilter('all');
                  setCategoryFilter('all');
                }}
                className="mt-3 rounded-md border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-400/20 cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredItems.map((def) => {
                const prog = def.progress
                  ? def.progress(save.stats, summary.unlockedNonMeta)
                  : { current: save.unlocked[def.id] !== undefined ? 1 : 0, target: 1 };
                return (
                  <AchievementCard
                    key={def.id}
                    def={def}
                    unlockedAt={save.unlocked[def.id]}
                    progressCurrent={prog.current}
                    progressTarget={prog.target}
                    hasNumericProgress={Boolean(def.progress)}
                    awakenedDeitySet={awakenedDeitySet}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface TrueVictoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  save: AchievementSaveState;
}

export const TrueVictoryModal: React.FC<TrueVictoryModalProps> = ({
  isOpen,
  onClose,
  save,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const total = ACHIEVEMENTS.length;
  const s = save.stats;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chiến Thắng Thật Sự 100%"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-xl border border-amber-300/75 bg-gradient-to-b from-[#17120A] via-[#0B101B] to-[#070B12] p-6 sm:p-8 text-slate-100 shadow-[0_0_80px_rgba(251,191,36,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full rounded-full bg-gradient-to-r from-amber-300 via-fuchsia-400 to-cyan-300 mb-6" />

        <div className="flex flex-col items-center text-center">
          {/* 16x16 Prismatic True Victory Pixel Emblem */}
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-lg border-2 border-amber-300/85 bg-gradient-to-br from-amber-400/25 via-fuchsia-400/15 to-cyan-400/20 shadow-[0_0_32px_rgba(251,191,36,0.3)]">
            <AchievementPixelIcon
              achievementId="true_victory_100"
              unlocked
              sizeClass="h-14 w-14"
              label="Chủ Nhân Đích Thực Của Hầm Cỏ Bốn Lá"
            />
          </div>

          <div className="font-mono-num text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
            100.0% · {total}/{total} THÀNH TỰU
          </div>

          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-cyan-200">
            CHIẾN THẮNG THẬT SỰ
          </h2>

          <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
            Bạn đã chinh phục trọn vẹn mọi thử thách từ Dễ đến Ác Mộng, thu thập mọi Bùa, triệu hồi toàn bộ Thần Linh và phá đảo mọi giới hạn của <strong className="text-amber-200">Hầm Cỏ Bốn Lá</strong>.
          </p>

          <p className="mt-2 max-w-md text-xs italic text-amber-200/90">
            “Bạn đã làm được điều gần như bất khả thi. Giờ hãy tắt máy, ra ngoài chạm cỏ bốn lá ngoài đời thật đi nhé!”
          </p>

          <div className="mt-6 grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 text-left font-mono-num">
            <div className="rounded-lg border border-slate-800 bg-[#080E18] p-3">
              <div className="text-[10px] uppercase text-slate-400">Tổng lượt quay</div>
              <div className="mt-0.5 text-base font-bold text-cyan-300">
                {s.totalSpins.toLocaleString('vi-VN')}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#080E18] p-3">
              <div className="text-[10px] uppercase text-slate-400">Tổng Xu kiếm được</div>
              <div className="mt-0.5 text-base font-bold text-amber-300">
                {formatMoney(s.totalCoinsEarned)} Φ
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#080E18] p-3">
              <div className="text-[10px] uppercase text-slate-400">Ván thắng / Tổng ván</div>
              <div className="mt-0.5 text-base font-bold text-emerald-300">
                {s.totalVictories} / {s.totalRunsStarted}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#080E18] p-3">
              <div className="text-[10px] uppercase text-slate-400">Boss đã hạ</div>
              <div className="mt-0.5 text-base font-bold text-rose-300">
                {s.defeatedBossIds.length}/{TOTAL_BOSSES}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#080E18] p-3">
              <div className="text-[10px] uppercase text-slate-400">Bùa sưu tầm</div>
              <div className="mt-0.5 text-base font-bold text-sky-300">
                {s.discoveredCharmIds.length}/{CHARMS.length}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#080E18] p-3">
              <div className="text-[10px] uppercase text-slate-400">Thần đã triệu hồi</div>
              <div className="mt-0.5 text-base font-bold text-fuchsia-300">
                {s.awakenedDeityIds.length}/{DEITY_LIST.length}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 rounded-lg border border-amber-300/75 bg-gradient-to-b from-amber-300 to-amber-500 px-6 py-2.5 font-display text-sm font-bold text-[#140D02] transition-all hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
          >
            Nhận Vinh Quang & Quay Lại Hầm
          </button>
        </div>
      </div>
    </div>
  );
};
