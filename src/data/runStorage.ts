import {
  BestRunRecord,
  RunHistoryEntry,
  SavedRunSnapshot,
  TraitId,
} from '../types/game';
import {
  ACHIEVEMENTS_STORAGE_KEY,
  AchievementSaveState,
  loadAchievementSave,
  saveAchievementSave,
} from './achievements';
import { TRAITS } from './traits';

export const RUN_HISTORY_STORAGE_KEY = 'ham_co_bon_la_run_history_v1';
export const ACTIVE_RUN_STORAGE_KEY = 'ham_co_bon_la_active_run_v1';
export const PINNED_TRAITS_STORAGE_KEY = 'ham_co_bon_la_pinned_traits_v1';
export const MAX_RUN_HISTORY_ENTRIES = 50;

export function loadRunHistory(): RunHistoryEntry[] {
  try {
    const raw = localStorage.getItem(RUN_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RunHistoryEntry =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.endedAt === 'number' &&
          typeof item.deadlineReached === 'number'
      )
      .slice(0, MAX_RUN_HISTORY_ENTRIES);
  } catch {
    return [];
  }
}

export function saveRunHistory(entries: RunHistoryEntry[]) {
  try {
    localStorage.setItem(
      RUN_HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_RUN_HISTORY_ENTRIES))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function clearRunHistory(): RunHistoryEntry[] {
  try {
    localStorage.removeItem(RUN_HISTORY_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  return [];
}

export function loadSavedRun(): SavedRunSnapshot | null {
  try {
    const raw = localStorage.getItem(ACTIVE_RUN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedRunSnapshot>;
    if (
      !parsed ||
      parsed.version !== 1 ||
      (parsed.phase !== 'PLAYING' &&
        parsed.phase !== 'BOSS_INTRO' &&
        parsed.phase !== 'AUGMENT_PICK') ||
      typeof parsed.deadline !== 'number' ||
      !Array.isArray(parsed.grid) ||
      !Array.isArray(parsed.ownedCharms) ||
      !Array.isArray(parsed.shopSlots)
    ) {
      return null;
    }
    return parsed as SavedRunSnapshot;
  } catch {
    return null;
  }
}

export function saveActiveRun(snapshot: SavedRunSnapshot) {
  try {
    localStorage.setItem(ACTIVE_RUN_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSavedRun() {
  try {
    localStorage.removeItem(ACTIVE_RUN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadPinnedTraits(): TraitId[] {
  try {
    const raw = localStorage.getItem(PINNED_TRAITS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (id): id is TraitId => typeof id === 'string' && Boolean(TRAITS[id as TraitId])
    );
  } catch {
    return [];
  }
}

export function savePinnedTraits(traits: TraitId[]) {
  try {
    localStorage.setItem(PINNED_TRAITS_STORAGE_KEY, JSON.stringify(traits));
  } catch {
    // ignore storage errors
  }
}

export function formatRunDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}g ${String(mins).padStart(2, '0')}p`;
  }
  if (mins > 0) {
    return `${mins}p ${String(secs).padStart(2, '0')}s`;
  }
  return `${secs}s`;
}

export interface FullBackupPayload {
  app: 'ham_co_bon_la';
  version: 1;
  exportedAt: number;
  bestRun: BestRunRecord;
  achievements: AchievementSaveState;
  runHistory: RunHistoryEntry[];
  activeRun: SavedRunSnapshot | null;
  pinnedTraits: TraitId[];
}

export function buildBackupPayload(
  bestRun: BestRunRecord,
  achievements: AchievementSaveState,
  runHistory: RunHistoryEntry[],
  activeRun: SavedRunSnapshot | null,
  pinnedTraits: TraitId[]
): FullBackupPayload {
  return {
    app: 'ham_co_bon_la',
    version: 1,
    exportedAt: Date.now(),
    bestRun,
    achievements,
    runHistory: runHistory.slice(0, MAX_RUN_HISTORY_ENTRIES),
    activeRun,
    pinnedTraits,
  };
}

export function downloadBackupJson(payload: FullBackupPayload) {
  const d = new Date(payload.exportedAt);
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ham-co-bon-la-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseAndApplyBackupJson(rawText: string): {
  ok: true;
  payload: FullBackupPayload;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawText) as Partial<FullBackupPayload>;
    if (!parsed || typeof parsed !== 'object' || parsed.app !== 'ham_co_bon_la') {
      return {
        ok: false,
        error: 'File sao lưu không đúng định dạng của Hầm Cỏ Bốn Lá.',
      };
    }

    const bestRun: BestRunRecord = {
      highestDeadline: Number(parsed.bestRun?.highestDeadline) || 0,
      highestBossDefeated: Number(parsed.bestRun?.highestBossDefeated) || 0,
      highestSingleSpin: Number(parsed.bestRun?.highestSingleSpin) || 0,
      victories: Number(parsed.bestRun?.victories) || 0,
    };

    const runHistory: RunHistoryEntry[] = Array.isArray(parsed.runHistory)
      ? parsed.runHistory
          .filter(
            (item): item is RunHistoryEntry =>
              Boolean(item) &&
              typeof item.id === 'string' &&
              typeof item.endedAt === 'number' &&
              typeof item.deadlineReached === 'number'
          )
          .slice(0, MAX_RUN_HISTORY_ENTRIES)
      : [];

    const pinnedTraits: TraitId[] = Array.isArray(parsed.pinnedTraits)
      ? parsed.pinnedTraits.filter(
          (id): id is TraitId => typeof id === 'string' && Boolean(TRAITS[id as TraitId])
        )
      : [];

    // Persist achievements first and reload via loadAchievementSave to sanitize fields
    if (parsed.achievements && typeof parsed.achievements === 'object') {
      localStorage.setItem(
        ACHIEVEMENTS_STORAGE_KEY,
        JSON.stringify(parsed.achievements)
      );
    }
    const sanitizedAchievements = loadAchievementSave();
    saveAchievementSave(sanitizedAchievements);

    saveRunHistory(runHistory);
    savePinnedTraits(pinnedTraits);

    let activeRun: SavedRunSnapshot | null = null;
    if (
      parsed.activeRun &&
      typeof parsed.activeRun === 'object' &&
      parsed.activeRun.version === 1 &&
      typeof parsed.activeRun.deadline === 'number' &&
      Array.isArray(parsed.activeRun.grid)
    ) {
      activeRun = parsed.activeRun;
      saveActiveRun(activeRun);
    } else {
      clearSavedRun();
    }

    return {
      ok: true,
      payload: {
        app: 'ham_co_bon_la',
        version: 1,
        exportedAt: Number(parsed.exportedAt) || Date.now(),
        bestRun,
        achievements: sanitizedAchievements,
        runHistory,
        activeRun,
        pinnedTraits,
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Không thể đọc file JSON. Vui lòng kiểm tra lại file sao lưu.',
    };
  }
}
