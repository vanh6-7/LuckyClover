import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AchievementToastQueue } from './components/AchievementToastQueue';
import {
  AchievementsModal,
  TrueVictoryModal,
} from './components/AchievementsModal';
import {
  EncyclopediaModal,
  EncyclopediaTab,
} from './components/EncyclopediaModal';
import { HologramAnchor } from './components/HologramPopover';
import { LeftRail } from './components/LeftRail';
import {
  AugmentModal,
  BossIntroModal,
  EndGameModal,
  ResetProgressModal,
  SixUnlockNoticeModal,
} from './components/Modals';
import { getSellRefund, RightRail } from './components/RightRail';
import { HpDamageFxInfo, SlotMachine } from './components/SlotMachine';
import {
  BeastFeedFlightOverlay,
  BeastFlightEvent,
  getBeastEatTimings,
} from './components/BeastFeedFlightOverlay';
import {
  BlackMarketModal,
  DragonEvolutionModal,
  getTributeAllInPreview,
  TributeModal,
} from './components/SpecialTraitModals';
import { CoinPhiIcon } from './components/SymbolIcons';
import { DeityPixelHandSvg } from './components/DeityHands';
import { TitleScreen } from './components/TitleScreen';
import {
  TraitActivationEvent,
  TraitActivationFxOverlay,
} from './components/TraitActivationFxOverlay';
import {
  ACHIEVEMENTS,
  AchievementCareerStats,
  AchievementDef,
  AchievementSaveState,
  clearAchievementSave,
  evaluateAchievementUnlocks,
  loadAchievementSave,
  saveAchievementSave,
} from './data/achievements';
import {
  buildBackupPayload,
  clearRunHistory,
  clearSavedRun,
  downloadBackupJson,
  loadPinnedTraits,
  loadRunHistory,
  loadSavedRun,
  MAX_RUN_HISTORY_ENTRIES,
  parseAndApplyBackupJson,
  saveActiveRun,
  savePinnedTraits,
  saveRunHistory,
} from './data/runStorage';
import { RunHistoryModal } from './components/RunHistoryModal';
import { BLACK_MARKET_ITEMS, CHARMS, CHARM_MAP } from './data/charms';
import {
  FINAL_CAMPAIGN_DEADLINE,
  getDeadlineConfig,
  getEarlyPayoffTicketReward,
  getLevelConfig,
  MAX_LEVEL,
  TOTAL_BOSSES,
} from './data/deadlines';
import {
  DEITIES,
  DEITY_LIST,
  createEmptyDeityProgress,
  evaluateDeityQuestStatus,
} from './data/deities';
import { isLShapePattern } from './data/patterns';
import { SYMBOL_LIST, SYMBOLS } from './data/symbols';
import { TRAITS } from './data/traits';
import {
  audioEngine,
  EffectMusicCategory,
  getBeastIdleCryMeta,
  getEffectMusicCategory,
} from './engine/audio';
import {
  ActiveRoundBuffs,
  INITIAL_MAX_HP,
  SIX_SIX_SIX_HP_DAMAGE,
  applyDragonEvolution,
  calculateUnpaidDebtHpLoss,
  computeStats,
  createBeastStateForId,
  createEmptyBeastState,
  createEmptyBlackMarketBuffs,
  createEmptyContrabandWeapons,
  createEmptyRoundBuffs,
  evaluateSpin,
  formatMoney,
  generateSpinGrid,
  getBeastDisplayName,
  getEffectiveHpCost,
  getHpStatusMeta,
  getMaxEnergyForCharm,
  isBeastCharmId,
  nextUid,
  rollAugmentChoices,
  rollShop,
  rollSingleReplacementAugment,
} from './engine/slotEngine';
import {
  ActiveBeastSkillFx,
  AugmentDef,
  BeastId,
  BeastSkillKind,
  BeastState,
  BestRunRecord,
  BlackMarketBuffs,
  ContrabandWeaponState,
  CoreSymbolId,
  DeadlineRunStat,
  DeityProgress,
  DragonEvolution,
  FrozenCell,
  GameOverDetails,
  GamePhase,
  OwnedCharm,
  PatternCoord,
  RunHistoryEntry,
  SavedRunSnapshot,
  ShopSlot,
  SpinFxStage,
  SpinResult,
  SymbolId,
  TraitId,
} from './types/game';
import {
  Volume2,
  VolumeX,
  BookOpen,
  Grid3X3,
  Ticket,
  RotateCcw,
  Gift,
  Anchor,
  Crown,
  Heart,
  HeartCrack,
  Shield,
  Trophy,
  Trash2,
  History,
  Home,
} from 'lucide-react';

const BEST_RUN_STORAGE_KEY = 'ham_co_bon_la_best_run_v2';

function createEmptyBestRun(): BestRunRecord {
  return {
    highestDeadline: 0,
    highestBossDefeated: 0,
    highestSingleSpin: 0,
    victories: 0,
  };
}

function loadBestRun(): BestRunRecord {
  try {
    const raw = localStorage.getItem(BEST_RUN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BestRunRecord>;
      return {
        highestDeadline: Number(parsed.highestDeadline) || 0,
        highestBossDefeated: Number(parsed.highestBossDefeated) || 0,
        highestSingleSpin: Number(parsed.highestSingleSpin) || 0,
        victories: Number(parsed.victories) || 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return createEmptyBestRun();
}

function saveBestRun(record: BestRunRecord) {
  try {
    localStorage.setItem(BEST_RUN_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // ignore storage errors
  }
}

function clearBestRun(): BestRunRecord {
  try {
    localStorage.removeItem(BEST_RUN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  return createEmptyBestRun();
}

function createInitialGrid(): SymbolId[][] {
  return [
    ['lemon', 'clover', 'seven', 'clover', 'lemon'],
    ['cherry', 'bell', 'diamond', 'bell', 'cherry'],
    ['clover', 'chest', 'seven', 'chest', 'clover'],
  ];
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [bestRun, setBestRun] = useState<BestRunRecord>(() => loadBestRun());

  // Core Run Economy & Progression
  const [coins, setCoins] = useState(28);
  const [tickets, setTickets] = useState(5);
  const [hp, setHp] = useState(INITIAL_MAX_HP);
  const [shield, setShield] = useState(0);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [deadline, setDeadline] = useState(1);
  const [bossesDefeatedCount, setBossesDefeatedCount] = useState(0);
  const [gameOverDetails, setGameOverDetails] = useState<GameOverDetails | null>(null);
  const [isResolvingFatalDamage, setIsResolvingFatalDamage] = useState(false);
  const [hpDamageFx, setHpDamageFx] = useState<HpDamageFxInfo | null>(null);

  // Round & Spin State
  const [roundsUsed, setRoundsUsed] = useState(0);
  const [roundInProgress, setRoundInProgress] = useState(false);
  const [spinsLeft, setSpinsLeft] = useState(0);
  const [roundEarnedCoins, setRoundEarnedCoins] = useState(0);
  const [grid, setGrid] = useState<SymbolId[][]>(() => createInitialGrid());
  const [lockedCells, setLockedCells] = useState<PatternCoord[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [settledCols, setSettledCols] = useState(5);
  const [lastResult, setLastResult] = useState<SpinResult | null>(null);
  const [spinFxStage, setSpinFxStage] = useState<SpinFxStage>('idle');
  const [activePreEffectIndex, setActivePreEffectIndex] = useState(-1);
  const [highlightedMatchIndex, setHighlightedMatchIndex] = useState(-1);
  const [shakeMachine, setShakeMachine] = useState(false);
  const [spinSpeed, setSpinSpeed] = useState<'normal' | 'fast' | 'turbo'>(() => {
    try {
      const saved = window.localStorage.getItem('clover_spin_speed_v1');
      if (saved === 'fast' || saved === 'turbo' || saved === 'normal') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'normal';
  });
  const fastMode = spinSpeed !== 'normal';
  const isTurboMode = spinSpeed === 'turbo';

  // Inventory, Shop & Augments
  const [ownedCharms, setOwnedCharms] = useState<OwnedCharm[]>([]);
  const [shopSlots, setShopSlots] = useState<ShopSlot[]>(() => rollShop(1, []));
  const [shopLocked, setShopLocked] = useState(false);
  const [rerollsThisDeadline, setRerollsThisDeadline] = useState(0);
  const [augmentIds, setAugmentIds] = useState<string[]>([]);
  const [augmentChoices, setAugmentChoices] = useState<AugmentDef[]>([]);
  const [augmentRerolled, setAugmentRerolled] = useState<boolean[]>([
    false,
    false,
    false,
  ]);
  const [pendingNextDeadline, setPendingNextDeadline] = useState<number | null>(
    null
  );

  // Dynamic Buffs, 6-6-6 Counters & Run Stats
  const [roundBuffs, setRoundBuffs] = useState<ActiveRoundBuffs>(() =>
    createEmptyRoundBuffs()
  );
  const [redButtonUsedThisRound, setRedButtonUsedThisRound] = useState(false);
  const [emergencyCreditUses, setEmergencyCreditUses] = useState(0);
  const [lastDeadlineWasEarly, setLastDeadlineWasEarly] = useState(false);
  const [drySpinStreak, setDrySpinStreak] = useState(0);
  const [sixSeenTotal, setSixSeenTotal] = useState(0);
  const [sixBlockedTotal, setSixBlockedTotal] = useState(0);
  const [sixSixSixCount, setSixSixSixCount] = useState(0);
  const [totalSpins, setTotalSpins] = useState(0);
  const [highestSingleSpin, setHighestSingleSpin] = useState(0);
  const [jackpotsHit, setJackpotsHit] = useState(0);

  // Tribute (Hòm Phúc Lộc) & Contraband (Kho Ngoại Binh) State
  const [tributePoints, setTributePoints] = useState(0);
  const [tributeStreak, setTributeStreak] = useState(0);
  const [tributeBonusSymMult, setTributeBonusSymMult] = useState(0);
  const [tributeBonusPatMult, setTributeBonusPatMult] = useState(0);
  const [tributeBonusSlots, setTributeBonusSlots] = useState(0);
  const [tributeClaimedThisDeadline, setTributeClaimedThisDeadline] =
    useState(false);
  const [blackCoins, setBlackCoins] = useState(0);
  const [blackMarketBuffs, setBlackMarketBuffs] = useState<BlackMarketBuffs>(
    () => createEmptyBlackMarketBuffs()
  );
  const [contrabandWeapons, setContrabandWeapons] =
    useState<ContrabandWeaponState>(() => createEmptyContrabandWeapons());
  const [showTributeModal, setShowTributeModal] = useState(false);
  const [showBlackMarket, setShowBlackMarket] = useState(false);
  const [blessedSymbol, setBlessedSymbol] = useState<CoreSymbolId>('clover');
  const [showSixUnlockNotice, setShowSixUnlockNotice] = useState(false);

  // Deities (23 Representative Trait Gods) State
  const [deityProgress, setDeityProgress] = useState<DeityProgress>(() =>
    createEmptyDeityProgress()
  );
  const [unlockedDeities, setUnlockedDeities] = useState<TraitId[]>([]);
  const [featuredDeity, setFeaturedDeity] = useState<TraitId | null>(null);
  const [deitySurgeSeq, setDeitySurgeSeq] = useState(0);
  const [deityEmergeKey, setDeityEmergeKey] = useState('none');
  const [deityAwakenBanner, setDeityAwakenBanner] = useState<TraitId | null>(null);
  const [pinnedDeityId, setPinnedDeityId] = useState<TraitId | null>(null);
  const [ambushSuppressDiagToggle, setAmbushSuppressDiagToggle] = useState(false);

  // Beast Tamer (Luyện Thú) State
  const [beastState, setBeastState] = useState<BeastState>(() =>
    createEmptyBeastState()
  );
  const [frozenCells, setFrozenCells] = useState<FrozenCell[]>([]);
  const [eatenCellsDisplay, setEatenCellsDisplay] = useState<PatternCoord[]>([]);
  const [pendingDragonEvolution, setPendingDragonEvolution] = useState(false);
  const [beastChompFx, setBeastChompFx] = useState<{
    seq: number;
    xp: number;
    accentHex: string;
  }>({ seq: 0, xp: 0, accentHex: '#A3E635' });
  const [beastFlightFx, setBeastFlightFx] = useState<BeastFlightEvent | null>(null);
  const [beastFeedingFlightActive, setBeastFeedingFlightActive] = useState(false);
  const [beastSkillFx, setBeastSkillFx] = useState<ActiveBeastSkillFx | null>(null);
  const [beastIdleCryFx, setBeastIdleCryFx] = useState<{
    seq: number;
    text: string;
    accentHex: string;
  } | null>(null);
  const lastUserActivityAtRef = useRef<number>(Date.now());
  const beastIdleCrySeqRef = useRef<number>(0);

  const isWaitingToScore =
    !isSpinning &&
    (spinFxStage === 'beast_eating' ||
      spinFxStage === 'beast_skill_charge' ||
      spinFxStage === 'beast_skill_resolve' ||
      spinFxStage === 'pre_glow' ||
      spinFxStage === 'morphed' ||
      spinFxStage === 'scoring');
  const isSpinBusy =
    isSpinning || isWaitingToScore || isResolvingFatalDamage || pendingDragonEvolution;

  // Refs for immediate accurate values during async spin resolution & pure state updates
  const roundEarnedRef = useRef(0);
  const sixReversalsThisRoundRef = useRef(0);
  const sixReversalCoinsThisRoundRef = useRef(0);
  const coinsRef = useRef(coins);
  coinsRef.current = coins;
  const hpRef = useRef(hp);
  hpRef.current = hp;
  const shieldRef = useRef(shield);
  shieldRef.current = shield;
  const maxHpRef = useRef(INITIAL_MAX_HP);
  const maxShieldRef = useRef(Math.max(20, Math.round(INITIAL_MAX_HP * 0.40)));
  const aegisCountRef = useRef(0);
  const bloodfuryCountRef = useRef(0);
  const bossesDefeatedRef = useRef(bossesDefeatedCount);
  bossesDefeatedRef.current = bossesDefeatedCount;
  const shopLockedRef = useRef(shopLocked);
  shopLockedRef.current = shopLocked;

  // UI Overlays & Feedback
  const [encyclopediaTab, setEncyclopediaTab] = useState<EncyclopediaTab | null>(
    null
  );
  const [showAchievements, setShowAchievements] = useState(false);
  const [showRunHistory, setShowRunHistory] = useState(false);
  const [showTrueVictory, setShowTrueVictory] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [runHistory, setRunHistory] = useState<RunHistoryEntry[]>(() =>
    loadRunHistory()
  );
  const [savedRun, setSavedRun] = useState<SavedRunSnapshot | null>(() =>
    loadSavedRun()
  );
  const [pinnedShopTraits, setPinnedShopTraits] = useState<TraitId[]>(() =>
    loadPinnedTraits()
  );
  const [lastFinishedRun, setLastFinishedRun] = useState<RunHistoryEntry | null>(
    null
  );
  const [achievementSave, setAchievementSave] = useState<AchievementSaveState>(() =>
    loadAchievementSave()
  );
  const [achievementToastQueue, setAchievementToastQueue] = useState<AchievementDef[]>(
    []
  );
  const achievementSaveRef = useRef<AchievementSaveState>(achievementSave);
  achievementSaveRef.current = achievementSave;
  const enqueuedAchievementIdsRef = useRef<Set<string>>(
    new Set(Object.keys(achievementSave.unlocked))
  );
  const runTookHpDamageRef = useRef(false);
  const runHadUnpaidDebtRef = useRef(false);
  const runConsecutiveUnpaidRef = useRef(0);
  const deadlineSpinsUsedRef = useRef(0);
  const deadlineCoinsEarnedRef = useRef(0);
  const deadlineStatsRef = useRef<DeadlineRunStat[]>([]);
  const runStartedAtRef = useRef<number>(Date.now());
  const runCoinsEarnedRef = useRef(0);
  const runWinningSpinsRef = useRef(0);
  const runDrySpinsRef = useRef(0);
  const runTributeCashoutsRef = useRef(0);
  const runBlackCoinsSpentRef = useRef(0);
  const runRecordedRef = useRef(false);
  const runStartBestDeadlineRef = useRef(bestRun.highestDeadline);
  const runStartBestSpinRef = useRef(bestRun.highestSingleSpin);

  const [muted, setMuted] = useState(false);
  const [recentToast, setRecentToast] = useState<string | null>(null);
  const [recentToastSeq, setRecentToastSeq] = useState(0);
  const [pulsingTraits, setPulsingTraits] = useState<Partial<Record<TraitId, number>>>({});
  const [traitFxEvents, setTraitFxEvents] = useState<TraitActivationEvent[]>([]);
  const [traitBanner, setTraitBanner] = useState<TraitActivationEvent | null>(null);

  const timersRef = useRef<number[]>([]);
  const prevTraitTiersRef = useRef<Partial<Record<TraitId, number>> | null>(null);
  const traitEventSeqRef = useRef(0);
  const hpDamageSeqRef = useRef(0);
  const hpDamageTimerRef = useRef<number | null>(null);
  const traitPulseTimersRef = useRef<Partial<Record<TraitId, number>>>({});
  const traitBannerTimerRef = useRef<number | null>(null);
  const deityBannerTimerRef = useRef<number | null>(null);
  const traitAudioTimersRef = useRef<number[]>([]);

  const clearTraitEffects = useCallback(() => {
    (Object.values(traitPulseTimersRef.current) as (number | undefined)[]).forEach(
      (id) => {
        if (id !== undefined) window.clearTimeout(id);
      }
    );
    traitPulseTimersRef.current = {};
    traitAudioTimersRef.current.forEach((id) => window.clearTimeout(id));
    traitAudioTimersRef.current = [];
    if (traitBannerTimerRef.current !== null) {
      window.clearTimeout(traitBannerTimerRef.current);
      traitBannerTimerRef.current = null;
    }
    if (deityBannerTimerRef.current !== null) {
      window.clearTimeout(deityBannerTimerRef.current);
      deityBannerTimerRef.current = null;
    }
    setPulsingTraits({});
    setTraitFxEvents([]);
    setTraitBanner(null);
    setDeityAwakenBanner(null);
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      clearTraitEffects();
      if (hpDamageTimerRef.current !== null) {
        window.clearTimeout(hpDamageTimerRef.current);
      }
      audioEngine.stopJackpotSfx();
    };
  }, [clearAllTimers, clearTraitEffects]);

  // Start background music on the first user gesture anywhere in the viewport (respecting mute)
  useEffect(() => {
    const startBgmOnGesture = () => {
      if (!audioEngine.isMuted()) {
        audioEngine.ensureBgmPlaying();
      }
    };
    window.addEventListener('pointerdown', startBgmOnGesture, { passive: true });
    window.addEventListener('keydown', startBgmOnGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', startBgmOnGesture);
      window.removeEventListener('keydown', startBgmOnGesture);
    };
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const recordCareerStats = useCallback(
    (updater: (prev: AchievementCareerStats) => AchievementCareerStats) => {
      const current = achievementSaveRef.current;
      const nextStats = updater(current.stats);
      const candidate: AchievementSaveState = {
        ...current,
        stats: nextStats,
      };
      const evaluated = evaluateAchievementUnlocks(candidate);
      let finalSave = evaluated.nextSave;

      const freshToEnqueue: AchievementDef[] = [];
      for (const ach of evaluated.newlyUnlocked) {
        if (!enqueuedAchievementIdsRef.current.has(ach.id)) {
          enqueuedAchievementIdsRef.current.add(ach.id);
          freshToEnqueue.push(ach);
        }
      }

      if (evaluated.triggeredTrueVictory && !finalSave.trueVictoryCelebrated) {
        finalSave = { ...finalSave, trueVictoryCelebrated: true };
        setShowTrueVictory(true);
      }

      achievementSaveRef.current = finalSave;
      saveAchievementSave(finalSave);
      setAchievementSave(finalSave);

      if (freshToEnqueue.length > 0) {
        setAchievementToastQueue((prev) => [...prev, ...freshToEnqueue]);
      }
    },
    []
  );

  const shiftAchievementToast = useCallback(() => {
    setAchievementToastQueue((prev) => (prev.length > 0 ? prev.slice(1) : prev));
  }, []);

  const gainShield = useCallback((rawAmount: number, capOverride?: number): number => {
    const add = Math.max(0, Math.round(rawAmount));
    if (add <= 0) return 0;
    const cap = capOverride ?? maxShieldRef.current;
    const prev = shieldRef.current;
    const next = Math.min(cap, prev + add);
    const actual = Math.max(0, next - prev);
    shieldRef.current = next;
    setShield(next);
    if (aegisCountRef.current >= 4) {
      setDeityProgress((p) => ({
        ...p,
        aegisShieldGained: p.aegisShieldGained + add,
      }));
    }
    if (actual > 0) {
      audioEngine.playShieldGain();
    }
    return actual;
  }, []);

  const healHp = useCallback(
    (rawAmount: number, capOverride?: number): number => {
      const add = Math.max(0, Math.round(rawAmount));
      if (add <= 0) return 0;
      const cap = capOverride ?? maxHpRef.current;
      const prev = hpRef.current;
      const next = Math.min(cap, prev + add);
      const actual = Math.max(0, next - prev);
      hpRef.current = next;
      setHp(next);
      if (actual > 0) {
        audioEngine.playHeal();
        recordCareerStats((s) => ({
          ...s,
          totalHpHealed: s.totalHpHealed + actual,
          maxHpHeld: Math.max(s.maxHpHeld, next),
        }));
      }
      return actual;
    },
    [recordCareerStats]
  );

  const spendHpDirect = useCallback(
    (
      rawAmount: number,
      label?: string,
      forceTrackBloodfury = false,
      deferVisuals = false
    ): number => {
      const cost = Math.max(0, Math.round(rawAmount));
      if (cost <= 0) return 0;
      const prev = hpRef.current;
      const next = Math.max(1, prev - cost);
      const actual = Math.max(0, prev - next);
      hpRef.current = next;
      setHp(next);
      if (actual > 0) {
        runTookHpDamageRef.current = true;
        recordCareerStats((s) => ({
          ...s,
          totalHpLost: s.totalHpLost + actual,
          survivedAtOneHp: s.survivedAtOneHp || next === 1,
          survivedAtFiveHpOrLess: s.survivedAtFiveHpOrLess || (next >= 1 && next <= 3),
        }));
      }
      if (actual > 0 && (bloodfuryCountRef.current >= 4 || forceTrackBloodfury)) {
        setDeityProgress((p) => ({
          ...p,
          bloodfuryHpLost: p.bloodfuryHpLost + actual,
        }));
      }
      if (actual > 0 && !deferVisuals) {
        audioEngine.playBloodPact();
        if (label) {
          hpDamageSeqRef.current += 1;
          const seq = hpDamageSeqRef.current;
          setHpDamageFx({
            seq,
            amount: actual,
            shieldAbsorbed: 0,
            source: 'blood_pact',
            label,
            remainingHp: next,
            isLethal: false,
          });
          if (hpDamageTimerRef.current !== null) {
            window.clearTimeout(hpDamageTimerRef.current);
          }
          hpDamageTimerRef.current = window.setTimeout(() => {
            setHpDamageFx((cur) => (cur?.seq === seq ? null : cur));
            hpDamageTimerRef.current = null;
          }, 1150);
        }
      }
      return actual;
    },
    [recordCareerStats]
  );

  const playDeferredHpBurnFx = useCallback((actualLoss: number, label: string) => {
    if (actualLoss <= 0) return;
    audioEngine.playBloodPact();
    hpDamageSeqRef.current += 1;
    const seq = hpDamageSeqRef.current;
    setHpDamageFx({
      seq,
      amount: actualLoss,
      shieldAbsorbed: 0,
      source: 'blood_pact',
      label,
      remainingHp: hpRef.current,
      isLethal: false,
    });
    if (hpDamageTimerRef.current !== null) {
      window.clearTimeout(hpDamageTimerRef.current);
    }
    hpDamageTimerRef.current = window.setTimeout(() => {
      setHpDamageFx((cur) => (cur?.seq === seq ? null : cur));
      hpDamageTimerRef.current = null;
    }, 1050);
  }, []);

  const triggerHpDamage = useCallback(
    (
      rawDamageAmount: number,
      source: '666' | 'debt',
      label: string
    ): {
      nextHp: number;
      nextShield: number;
      actualHpLoss: number;
      shieldAbsorbed: number;
      isLethal: boolean;
    } => {
      const safeRaw = Math.max(0, Math.round(rawDamageAmount));
      const prevShield = shieldRef.current;
      const shieldAbsorbed = Math.min(prevShield, safeRaw);
      const actualHpLoss = Math.max(0, safeRaw - shieldAbsorbed);
      const nextShield = prevShield - shieldAbsorbed;
      const prevHp = hpRef.current;
      const nextHp = Math.max(0, prevHp - actualHpLoss);
      const isLethal = nextHp <= 0;

      shieldRef.current = nextShield;
      setShield(nextShield);
      hpRef.current = nextHp;
      setHp(nextHp);

      if (safeRaw > 0) {
        const fullBlock = actualHpLoss === 0 && shieldAbsorbed > 0;
        if (actualHpLoss > 0) {
          runTookHpDamageRef.current = true;
        }
        recordCareerStats((s) => ({
          ...s,
          totalHpLost: s.totalHpLost + actualHpLoss,
          totalShieldBlockedFullHits:
            s.totalShieldBlockedFullHits + (fullBlock ? 1 : 0),
          survivedAtOneHp: s.survivedAtOneHp || (!isLethal && nextHp === 1),
          survivedAtFiveHpOrLess:
            s.survivedAtFiveHpOrLess || (!isLethal && nextHp >= 1 && nextHp <= 3),
        }));
      }

      if (actualHpLoss > 0 && bloodfuryCountRef.current >= 4) {
        setDeityProgress((p) => ({
          ...p,
          bloodfuryHpLost: p.bloodfuryHpLost + actualHpLoss,
        }));
      }

      if (safeRaw > 0) {
        hpDamageSeqRef.current += 1;
        const seq = hpDamageSeqRef.current;
        setHpDamageFx({
          seq,
          amount: actualHpLoss,
          shieldAbsorbed,
          source,
          label,
          remainingHp: nextHp,
          isLethal,
        });

        if (actualHpLoss > 0) {
          setShakeMachine(true);
          scheduleTimer(() => setShakeMachine(false), isLethal ? 560 : 420);
        }

        if (hpDamageTimerRef.current !== null) {
          window.clearTimeout(hpDamageTimerRef.current);
        }
        hpDamageTimerRef.current = window.setTimeout(() => {
          setHpDamageFx((cur) => (cur?.seq === seq ? null : cur));
          hpDamageTimerRef.current = null;
        }, isLethal ? 1800 : 1500);

        if (actualHpLoss === 0 && shieldAbsorbed > 0) {
          audioEngine.playShieldBlock();
        } else {
          audioEngine.playHpDamage(isLethal);
        }
      }

      return { nextHp, nextShield, actualHpLoss, shieldAbsorbed, isLethal };
    },
    [scheduleTimer, recordCareerStats]
  );

  const showToast = useCallback((msg: string) => {
    setRecentToast(msg);
    setRecentToastSeq((s) => s + 1);
  }, []);

  const baseDeadlineConfig = useMemo(() => getDeadlineConfig(deadline), [deadline]);
  const deadlineConfig = useMemo(
    () =>
      emergencyCreditUses > 0
        ? {
            ...baseDeadlineConfig,
            debt: Math.round(
              baseDeadlineConfig.debt * (1 + emergencyCreditUses * 0.18)
            ),
          }
        : baseDeadlineConfig,
    [baseDeadlineConfig, emergencyCreditUses]
  );
  const activeBoss = deadlineConfig.boss;
  const currentRoundNumber = roundInProgress
    ? Math.max(1, roundsUsed)
    : Math.min(3, roundsUsed + 1);

  const stats = useMemo(
    () =>
      computeStats({
        ownedCharms,
        augmentIds,
        tickets,
        level,
        deadline,
        lastDeadlineWasEarly,
        drySpinStreak,
        sixSeenTotal,
        sixBlockedTotal,
        roundBuffs,
        blackMarketBuffs,
        contrabandWeapons,
        tributePoints,
        tributeStreak,
        tributeBonusSymMult,
        tributeBonusPatMult,
        tributeBonusSlots,
        blessedSymbol,
        activeBoss,
        currentRound: currentRoundNumber,
        unlockedDeities,
        hp,
        shield,
        beastState,
        ambushSuppressDiagToggle,
      }),
    [
      ownedCharms,
      augmentIds,
      tickets,
      level,
      deadline,
      lastDeadlineWasEarly,
      drySpinStreak,
      sixSeenTotal,
      sixBlockedTotal,
      roundBuffs,
      blackMarketBuffs,
      contrabandWeapons,
      tributePoints,
      tributeStreak,
      tributeBonusSymMult,
      tributeBonusPatMult,
      tributeBonusSlots,
      blessedSymbol,
      activeBoss,
      currentRoundNumber,
      unlockedDeities,
      hp,
      shield,
      beastState,
      ambushSuppressDiagToggle,
    ]
  );

  const maxHp = stats.maxHp;
  maxHpRef.current = stats.maxHp;
  maxShieldRef.current = stats.maxShield;
  aegisCountRef.current =
    stats.activeTraits.find((t) => t.trait.id === 'aegis')?.count ?? 0;
  bloodfuryCountRef.current =
    stats.activeTraits.find((t) => t.trait.id === 'bloodfury')?.count ?? 0;

  // Clamp HP and Shield immediately if Max HP / Max Shield shrinks (e.g. equipping Khế Ước Khoét Hồn)
  useEffect(() => {
    if (hpRef.current > stats.maxHp) {
      hpRef.current = stats.maxHp;
      setHp(stats.maxHp);
    }
    if (shieldRef.current > stats.maxShield) {
      shieldRef.current = stats.maxShield;
      setShield(stats.maxShield);
    }
  }, [stats.maxHp, stats.maxShield]);

  const levelCfg = useMemo(() => getLevelConfig(level), [level]);
  const maxSlots = levelCfg.slots + stats.extraCharmSlots;

  const baseRerollSeed =
    deadline === 1
      ? 6
      : deadline === 2
        ? 14
        : deadline === 3
          ? 24
          : deadline === 4
            ? 42
            : deadline <= 10
              ? Math.max(55, Math.round(deadlineConfig.debt * 0.015))
              : deadline <= 35
                ? Math.round(deadlineConfig.debt * 0.022)
                : deadline <= 47
                  ? Math.round(deadlineConfig.debt * 0.026)
                  : Math.round(deadlineConfig.debt * 0.032);
  const rerollStepRate =
    deadline <= 10
      ? 0.22
      : deadline <= 35
        ? 0.28
        : deadline <= 47
          ? 0.32
          : 0.35;
  const baseRerollCost = Math.max(
    6,
    Math.round(baseRerollSeed * (1 + rerollsThisDeadline * rerollStepRate))
  );
  const rerollCost = Math.max(
    1,
    Math.round(baseRerollCost * (1 - stats.rerollDiscount))
  );

  const earlyPayoffTickets = getEarlyPayoffTicketReward(
    roundsUsed,
    stats.extraEarlyPayoffTickets
  );

  const redButtonCharms = useMemo(
    () => ownedCharms.filter((c) => Boolean(CHARM_MAP[c.charmId]?.redButton)),
    [ownedCharms]
  );
  const redButtonReadyCount = useMemo(
    () => redButtonCharms.filter((c) => c.energy > 0).length,
    [redButtonCharms]
  );
  const redButtonDetails = useMemo(
    () =>
      redButtonCharms
        .filter((c) => Boolean(CHARM_MAP[c.charmId]?.redButton))
        .map((c) => {
          const def = CHARM_MAP[c.charmId]!;
          return {
            uid: c.uid,
            name: def.name,
            effectText: def.redButton!.effectText,
            energy: c.energy,
            maxEnergy: getMaxEnergyForCharm(
              c.charmId,
              stats.redButtonBonusCharges
            ),
          };
        }),
    [redButtonCharms, stats.redButtonBonusCharges]
  );

  const updateBestRun = useCallback((patch: Partial<BestRunRecord>) => {
    setBestRun((prev) => {
      const next: BestRunRecord = {
        highestDeadline: Math.max(
          prev.highestDeadline,
          patch.highestDeadline ?? 0
        ),
        highestBossDefeated: Math.max(
          prev.highestBossDefeated,
          patch.highestBossDefeated ?? 0
        ),
        highestSingleSpin: Math.max(
          prev.highestSingleSpin,
          patch.highestSingleSpin ?? 0
        ),
        victories: prev.victories + (patch.victories ?? 0),
      };
      saveBestRun(next);
      return next;
    });
  }, []);

  const addXpWithLevelUp = useCallback(
    (amount: number) => {
      if (amount <= 0) return level;
      let curLv = level;
      let nextXp = xp + amount;
      let leveledUp = false;

      while (curLv < MAX_LEVEL) {
        const need = getLevelConfig(curLv).xpToNext;
        if (nextXp >= need) {
          nextXp -= need;
          curLv += 1;
          leveledUp = true;
        } else {
          break;
        }
      }
      if (curLv >= MAX_LEVEL) nextXp = 0;

      setLevel(curLv);
      setXp(nextXp);
      if (leveledUp) {
        audioEngine.playLevelUp();
        showToast(
          level < 6 && curLv >= 6
            ? 'Đạt Cấp 6 · Mở khóa Bùa Huyền Thoại (1%).'
            : level < 4 && curLv >= 4
              ? 'Đạt Cấp 4 · Mở khóa Bùa Sử Thi (12%).'
              : level < 2 && curLv >= 2
                ? 'Đạt Cấp 2 · Mở khóa Bùa Rất Hiếm (10%).'
                : `Đạt Cấp ${curLv}/${MAX_LEVEL} · Thêm ô Bùa & tăng tỉ lệ Bùa hiếm.`
        );
      }
      return curLv;
    },
    [level, xp, showToast]
  );

  const resetRunStates = useCallback(() => {
    clearAllTimers();
    clearTraitEffects();
    if (hpDamageTimerRef.current !== null) {
      window.clearTimeout(hpDamageTimerRef.current);
      hpDamageTimerRef.current = null;
    }
    audioEngine.stopJackpotSfx();
    prevTraitTiersRef.current = null;
    setCoins(28);
    setTickets(5);
    setHp(INITIAL_MAX_HP);
    hpRef.current = INITIAL_MAX_HP;
    setShield(0);
    shieldRef.current = 0;
    setHpDamageFx(null);
    setIsResolvingFatalDamage(false);
    setGameOverDetails(null);
    setBossesDefeatedCount(0);
    bossesDefeatedRef.current = 0;
    setLevel(1);
    setXp(0);
    setDeadline(1);
    setRoundsUsed(0);
    setRoundInProgress(false);
    setSpinsLeft(0);
    setRoundEarnedCoins(0);
    roundEarnedRef.current = 0;
    sixReversalsThisRoundRef.current = 0;
    sixReversalCoinsThisRoundRef.current = 0;
    setGrid(createInitialGrid());
    setLockedCells([]);
    setIsSpinning(false);
    setSettledCols(5);
    setLastResult(null);
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setHighlightedMatchIndex(-1);
    setShakeMachine(false);
    setOwnedCharms([]);
    setShopSlots(rollShop(1, []));
    setShopLocked(false);
    setRerollsThisDeadline(0);
    setAugmentIds([]);
    setAugmentChoices([]);
    setAugmentRerolled([false, false, false]);
    setPendingNextDeadline(null);
    setRoundBuffs(createEmptyRoundBuffs());
    setRedButtonUsedThisRound(false);
    setEmergencyCreditUses(0);
    setLastDeadlineWasEarly(false);
    setDrySpinStreak(0);
    setAmbushSuppressDiagToggle(false);
    setSixSeenTotal(0);
    setSixBlockedTotal(0);
    setSixSixSixCount(0);
    setTotalSpins(0);
    setHighestSingleSpin(0);
    setJackpotsHit(0);
    setTributePoints(0);
    setTributeStreak(0);
    setTributeBonusSymMult(0);
    setTributeBonusPatMult(0);
    setTributeBonusSlots(0);
    setTributeClaimedThisDeadline(false);
    setBlackCoins(0);
    setBlackMarketBuffs(createEmptyBlackMarketBuffs());
    setContrabandWeapons(createEmptyContrabandWeapons());
    setShowTributeModal(false);
    setShowBlackMarket(false);
    setShowSixUnlockNotice(false);
    setBlessedSymbol('clover');
    setDeityProgress(createEmptyDeityProgress());
    setUnlockedDeities([]);
    setFeaturedDeity(null);
    setDeitySurgeSeq(0);
    setDeityEmergeKey('none');
    setDeityAwakenBanner(null);
    setPinnedDeityId(null);
    setBeastState(createEmptyBeastState());
    setFrozenCells([]);
    setEatenCellsDisplay([]);
    setPendingDragonEvolution(false);
    setBeastChompFx({ seq: 0, xp: 0, accentHex: '#A3E635' });
    setBeastFlightFx(null);
    setBeastFeedingFlightActive(false);
    setBeastSkillFx(null);
    setEncyclopediaTab(null);
    setShowAchievements(false);
    setShowRunHistory(false);
    setShowTrueVictory(false);
    setShowResetConfirm(false);
    setLastFinishedRun(null);
    runTookHpDamageRef.current = false;
    runHadUnpaidDebtRef.current = false;
    runConsecutiveUnpaidRef.current = 0;
    deadlineSpinsUsedRef.current = 0;
    deadlineCoinsEarnedRef.current = 0;
    deadlineStatsRef.current = [];
    runStartedAtRef.current = Date.now();
    runCoinsEarnedRef.current = 0;
    runWinningSpinsRef.current = 0;
    runDrySpinsRef.current = 0;
    runTributeCashoutsRef.current = 0;
    runBlackCoinsSpentRef.current = 0;
    runRecordedRef.current = false;
  }, [clearAllTimers, clearTraitEffects]);

  const startNewGame = useCallback(() => {
    clearSavedRun();
    setSavedRun(null);
    runStartBestDeadlineRef.current = bestRun.highestDeadline;
    runStartBestSpinRef.current = bestRun.highestSingleSpin;
    resetRunStates();
    recordCareerStats((s) => ({
      ...s,
      totalRunsStarted: s.totalRunsStarted + 1,
      maxDeadlineReached: Math.max(s.maxDeadlineReached, 1),
    }));
    setRecentToast(null);
    setPhase('PLAYING');
    audioEngine.ensureBgmPlaying();
    audioEngine.playBuy();
  }, [resetRunStates, recordCareerStats, bestRun.highestDeadline, bestRun.highestSingleSpin]);

  const resumeSavedRun = useCallback(() => {
    const snap = loadSavedRun();
    if (!snap) {
      setSavedRun(null);
      return;
    }
    clearAllTimers();
    clearTraitEffects();
    setCoins(snap.coins);
    coinsRef.current = snap.coins;
    setTickets(snap.tickets);
    setHp(snap.hp);
    hpRef.current = snap.hp;
    setShield(snap.shield);
    shieldRef.current = snap.shield;
    setLevel(snap.level);
    setXp(snap.xp);
    setDeadline(snap.deadline);
    setBossesDefeatedCount(snap.bossesDefeatedCount);
    bossesDefeatedRef.current = snap.bossesDefeatedCount;
    setGameOverDetails(null);
    setIsResolvingFatalDamage(false);
    setRoundsUsed(snap.roundsUsed);
    setRoundInProgress(snap.roundInProgress);
    setSpinsLeft(snap.spinsLeft);
    setRoundEarnedCoins(snap.roundEarnedCoins);
    roundEarnedRef.current = snap.roundEarnedCoins;
    setGrid(snap.grid);
    setLockedCells(snap.lockedCells ?? []);
    setIsSpinning(false);
    setSettledCols(5);
    setLastResult(null);
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setHighlightedMatchIndex(-1);
    setShakeMachine(false);
    setOwnedCharms(snap.ownedCharms ?? []);
    setShopSlots(snap.shopSlots ?? rollShop(snap.level, snap.ownedCharms ?? []));
    setShopLocked(Boolean(snap.shopLocked));
    setRerollsThisDeadline(snap.rerollsThisDeadline ?? 0);
    setAugmentIds(snap.augmentIds ?? []);
    setAugmentChoices(snap.augmentChoices ?? []);
    setAugmentRerolled(snap.augmentRerolled ?? [false, false, false]);
    setPendingNextDeadline(snap.pendingNextDeadline ?? null);
    setRoundBuffs(snap.roundBuffs ?? createEmptyRoundBuffs());
    setRedButtonUsedThisRound(Boolean(snap.redButtonUsedThisRound));
    setEmergencyCreditUses(snap.emergencyCreditUses ?? 0);
    setLastDeadlineWasEarly(Boolean(snap.lastDeadlineWasEarly));
    setDrySpinStreak(snap.drySpinStreak ?? 0);
    setSixSeenTotal(snap.sixSeenTotal ?? 0);
    setSixBlockedTotal(snap.sixBlockedTotal ?? 0);
    setSixSixSixCount(snap.sixSixSixCount ?? 0);
    setTotalSpins(snap.totalSpins ?? 0);
    setHighestSingleSpin(snap.highestSingleSpin ?? 0);
    setJackpotsHit(snap.jackpotsHit ?? 0);
    setTributePoints(snap.tributePoints ?? 0);
    setTributeStreak(snap.tributeStreak ?? 0);
    setTributeBonusSymMult(snap.tributeBonusSymMult ?? 0);
    setTributeBonusPatMult(snap.tributeBonusPatMult ?? 0);
    setTributeBonusSlots(snap.tributeBonusSlots ?? 0);
    setTributeClaimedThisDeadline(Boolean(snap.tributeClaimedThisDeadline));
    setBlackCoins(snap.blackCoins ?? 0);
    setBlackMarketBuffs({
      ...createEmptyBlackMarketBuffs(),
      ...(snap.blackMarketBuffs ?? {}),
      traitBonusCounts: snap.blackMarketBuffs?.traitBonusCounts ?? {},
    });
    setContrabandWeapons(snap.contrabandWeapons ?? createEmptyContrabandWeapons());
    setBlessedSymbol(snap.blessedSymbol ?? 'clover');
    setDeityProgress({
      ...createEmptyDeityProgress(),
      ...(snap.deityProgress ?? {}),
    });
    setUnlockedDeities(snap.unlockedDeities ?? []);
    setFeaturedDeity(snap.featuredDeity ?? null);
    setPinnedDeityId(snap.pinnedDeityId ?? null);
    setAmbushSuppressDiagToggle(Boolean(snap.ambushSuppressDiagToggle));
    setBeastState(snap.beastState ?? createEmptyBeastState());
    setFrozenCells(snap.frozenCells ?? []);
    setEatenCellsDisplay([]);
    setPendingDragonEvolution(false);
    setLastFinishedRun(null);

    runStartedAtRef.current = snap.runStartedAt || Date.now();
    runCoinsEarnedRef.current = snap.runCoinsEarned ?? 0;
    runWinningSpinsRef.current = snap.runWinningSpins ?? 0;
    runDrySpinsRef.current = snap.runDrySpins ?? 0;
    runTributeCashoutsRef.current = snap.runTributeCashouts ?? 0;
    runBlackCoinsSpentRef.current = snap.runBlackCoinsSpent ?? 0;
    runTookHpDamageRef.current = Boolean(snap.runTookHpDamage);
    runHadUnpaidDebtRef.current = Boolean(snap.runHadUnpaidDebt);
    runConsecutiveUnpaidRef.current = snap.runConsecutiveUnpaid ?? 0;
    deadlineSpinsUsedRef.current = snap.deadlineSpinsUsed ?? 0;
    deadlineCoinsEarnedRef.current = snap.deadlineCoinsEarned ?? 0;
    deadlineStatsRef.current = Array.isArray(snap.deadlineStats)
      ? snap.deadlineStats
      : [];
    runRecordedRef.current = false;
    runStartBestDeadlineRef.current = bestRun.highestDeadline;
    runStartBestSpinRef.current = bestRun.highestSingleSpin;

    setRecentToast(`Đã khôi phục ván chơi tại Kỳ hạn ${snap.deadline} (Lv.${snap.level}).`);
    setPhase(snap.phase);
    audioEngine.ensureBgmPlaying();
    audioEngine.playBuy();
  }, [clearAllTimers, clearTraitEffects, bestRun.highestDeadline, bestRun.highestSingleSpin]);

  const handleTogglePinShopTrait = useCallback((traitId: TraitId) => {
    setPinnedShopTraits((prev) => {
      const next = prev.includes(traitId)
        ? prev.filter((id) => id !== traitId)
        : [...prev, traitId];
      savePinnedTraits(next);
      return next;
    });
  }, []);

  const handleResetAllProgress = useCallback(() => {
    resetRunStates();
    clearSavedRun();
    setSavedRun(null);
    setRunHistory(clearRunHistory());
    setPinnedShopTraits([]);
    savePinnedTraits([]);
    const emptySave = clearAchievementSave();
    achievementSaveRef.current = emptySave;
    enqueuedAchievementIdsRef.current = new Set();
    setAchievementSave(emptySave);
    setAchievementToastQueue([]);
    setBestRun(clearBestRun());
    setRecentToast(null);
    setPhase('TITLE_MENU');
    audioEngine.playBuy();
  }, [resetRunStates]);

  const enterDeadline = useCallback(
    (
      nextDeadlineNum: number,
      currentOwned: OwnedCharm[],
      currentLv: number,
      deadlineShieldGrant = 0,
      shieldCapOverride?: number
    ) => {
      const nextCfg = getDeadlineConfig(nextDeadlineNum);
      setDeadline(nextDeadlineNum);
      setRoundsUsed(0);
      setRoundInProgress(false);
      setSpinsLeft(0);
      setRoundEarnedCoins(0);
      roundEarnedRef.current = 0;
      sixReversalsThisRoundRef.current = 0;
      sixReversalCoinsThisRoundRef.current = 0;
      setLockedCells([]);
      setLastResult(null);
      setSpinFxStage('idle');
      setActivePreEffectIndex(-1);
      setHighlightedMatchIndex(-1);
      setRoundBuffs(createEmptyRoundBuffs());
      setRedButtonUsedThisRound(false);
      setContrabandWeapons(createEmptyContrabandWeapons());
      setEmergencyCreditUses(0);
      setRerollsThisDeadline(0);
      setTributeClaimedThisDeadline(false);
      setPendingNextDeadline(null);
      setFrozenCells([]);
      setEatenCellsDisplay([]);
      setBeastState((prev) =>
        prev.tidalPool !== 0 || prev.tidalStacks !== 0
          ? { ...prev, tidalPool: 0, tidalStacks: 0 }
          : prev
      );
      deadlineSpinsUsedRef.current = 0;
      deadlineCoinsEarnedRef.current = 0;

      // Carried-over Shield decays by 50% when entering a new Deadline BEFORE new deadline Shield is granted
      const nextShieldCap = shieldCapOverride ?? maxShieldRef.current;
      if (shieldRef.current > 0) {
        const decayedShield = Math.min(
          nextShieldCap,
          Math.floor(shieldRef.current * 0.5)
        );
        shieldRef.current = decayedShield;
        setShield(decayedShield);
      }
      if (deadlineShieldGrant > 0) {
        gainShield(deadlineShieldGrant, nextShieldCap);
      }

      if (!shopLockedRef.current) {
        setShopSlots(rollShop(currentLv, currentOwned));
      }
      setShopLocked(false);

      updateBestRun({ highestDeadline: nextDeadlineNum });
      const bossId = nextCfg.boss?.id;
      recordCareerStats((s) => ({
        ...s,
        maxDeadlineReached: Math.max(s.maxDeadlineReached, nextDeadlineNum),
        encounteredBossIds:
          bossId && !s.encounteredBossIds.includes(bossId)
            ? [...s.encounteredBossIds, bossId]
            : s.encounteredBossIds,
      }));

      if (nextDeadlineNum === 10) {
        setShowSixUnlockNotice(true);
      }

      if (nextCfg.boss) {
        audioEngine.playBossWarning();
        setPhase('BOSS_INTRO');
      } else {
        setPhase('PLAYING');
      }
    },
    [gainShield, updateBestRun, recordCareerStats]
  );

  // Start a Round (3 spins +2T, 7 spins +1T, or Emergency Credit: 5 spins +0T)
  const handleStartRound = useCallback(
    (baseSpins: 3 | 5 | 7, emergency: boolean = false) => {
      if (isSpinBusy || roundInProgress || roundsUsed >= 3) return;
      const effectiveBaseSpins = emergency ? 5 : baseSpins;
      const fee = emergency
        ? 0
        : effectiveBaseSpins === 3
          ? deadlineConfig.cost3Spins
          : deadlineConfig.cost7Spins;
      if (!emergency && coins < fee) return;

      const ticketGrant = emergency ? 0 : effectiveBaseSpins === 3 ? 2 : 1;
      const totalRoundSpins = effectiveBaseSpins + stats.bonusSpinsPerRound;

      setCoins((c) => c - fee);
      if (ticketGrant > 0) {
        setTickets((t) => t + ticketGrant);
      }
      setRoundsUsed((r) => r + 1);
      setSpinsLeft(totalRoundSpins);
      setRoundEarnedCoins(0);
      roundEarnedRef.current = 0;
      sixReversalsThisRoundRef.current = 0;
      sixReversalCoinsThisRoundRef.current = 0;
      setRoundInProgress(true);
      setRedButtonUsedThisRound(false);
      if (emergency) {
        setEmergencyCreditUses((n) => n + 1);
      }
      setLastResult(null);
      setSpinFxStage('idle');
      setActivePreEffectIndex(-1);
      setHighlightedMatchIndex(-1);
      setLockedCells([]);
      setFrozenCells([]);
      setEatenCellsDisplay([]);
      setBeastState((prev) =>
        prev.tidalPool !== 0 || prev.tidalStacks !== 0
          ? { ...prev, tidalPool: 0, tidalStacks: 0 }
          : prev
      );
      audioEngine.playBuy();
      showToast(
        emergency
          ? `Quay Tín Dụng khẩn cấp: ${totalRoundSpins} lượt (0 Ticket · +18% Nợ kỳ hạn này).`
          : `Bắt đầu Hiệp ${roundsUsed + 1}/3: ${totalRoundSpins} lượt quay · +${ticketGrant} Ticket.`
      );
    },
    [
      isSpinBusy,
      roundInProgress,
      roundsUsed,
      deadlineConfig,
      coins,
      stats.bonusSpinsPerRound,
      showToast,
    ]
  );

  // Spin Execution
  const handleSpin = useCallback(() => {
    if (isSpinBusy || !roundInProgress || spinsLeft <= 0 || pendingDragonEvolution) return;

    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setIsSpinning(true);
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setSettledCols(0);
    setHighlightedMatchIndex(-1);
    setShakeMachine(false);
    setBeastFlightFx(null);
    setBeastFeedingFlightActive(false);
    setBeastSkillFx(null);

    const nextSpinsRemaining = spinsLeft - 1;
    setSpinsLeft(nextSpinsRemaining);
    setTotalSpins((n) => n + 1);
    deadlineSpinsUsedRef.current += 1;

    const activeFrozenMap = new Map<string, SymbolId>();
    for (const fc of frozenCells) {
      activeFrozenMap.set(`${fc.row}-${fc.col}`, fc.symbolId);
    }

    const {
      grid: finalGrid,
      lockedCells: finalLocks,
      sixesBlockedCount,
      purifiedSixCells,
    } = generateSpinGrid(stats, activeBoss, currentRoundNumber, frozenCells);

    const result = evaluateSpin(
      finalGrid,
      finalLocks,
      sixesBlockedCount,
      stats,
      activeBoss,
      currentRoundNumber,
      jackpotsHit,
      drySpinStreak,
      coinsRef.current,
      deadlineConfig.debt,
      purifiedSixCells,
      beastState,
      nextSpinsRemaining,
      frozenCells
    );
    const preGrid = result.preTransformGrid ?? result.grid;
    const settledGrid = result.grid;

    if (roundBuffs.nextSpinLuckBonus > 0) {
      setRoundBuffs((prev) => ({ ...prev, nextSpinLuckBonus: 0 }));
    }

    audioEngine.playLeverPull();

    // Isolate 65ms symbol-blur shuffles inside SlotMachine's grid so only 5 column stops update App state!
    const colDelay = isTurboMode ? 22 : fastMode ? 80 : 165;
    const preSpinTime = isTurboMode ? 35 : fastMode ? 140 : 340;

    setGrid(
      preGrid.map((rowArr, r) =>
        rowArr.map((sym, cIdx) => activeFrozenMap.get(`${r}-${cIdx}`) ?? sym)
      )
    );
    setLockedCells([]);
    setEatenCellsDisplay([]);

    for (let col = 0; col < 5; col++) {
      scheduleTimer(() => {
        setSettledCols(col + 1);
        audioEngine.playReelStop(col);
      }, preSpinTime + col * colDelay);
    }

    const settleTotalMs =
      preSpinTime + 4 * colDelay + (isTurboMode ? 45 : fastMode ? 205 : colDelay + 50);
    scheduleTimer(() => {
      setLockedCells(finalLocks);
      setIsSpinning(false);

      // Update global 6 counters
      if (result.sixCount > 0) {
        setSixSeenTotal((s) => s + result.sixCount);
      }
      if (result.sixesBlockedCount > 0) {
        setSixBlockedTotal((b) => b + result.sixesBlockedCount);
      }

      // Apply round-persistent Deity buffs (Sylvanis fruit boost & Chronos rewind Pattern Mult)
      if (result.sylvanisFruitBoostTriggered || (result.chronosPatternMultGain ?? 0) > 0) {
        setRoundBuffs((prev) => ({
          ...prev,
          sylvanisFruitValueBonus:
            prev.sylvanisFruitValueBonus + (result.sylvanisFruitBoostTriggered ? 1 : 0),
          chronosPatternMultBonus:
            Math.round(
              (prev.chronosPatternMultBonus + (result.chronosPatternMultGain ?? 0)) * 100
            ) / 100,
        }));
      }

      // Track Ultra-Hard Deity Quest Progress for this spin
      const traitCountById = (tid: TraitId): number =>
        stats.activeTraits.find((t) => t.trait.id === tid)?.count ?? 0;
      const nonBonusMatches = result.matches.filter((m) => !m.isJackpotBonus);
      const fruitHits = nonBonusMatches.filter(
        (m) => m.symbolId === 'lemon' || m.symbolId === 'cherry' || m.symbolId === 'clover'
      ).length;
      const treasureHits = nonBonusMatches.filter(
        (m) =>
          m.symbolId === 'bell' ||
          m.symbolId === 'diamond' ||
          m.symbolId === 'chest' ||
          m.symbolId === 'seven'
      ).length;
      const grandHits = nonBonusMatches.filter(
        (m) =>
          m.patternId === 'cross' ||
          m.patternId === 'wings' ||
          m.patternId === 'eye' ||
          m.patternId === 'frame' ||
          m.patternId === 'jackpot'
      ).length;
      const blessedHits = nonBonusMatches.filter(
        (m) => m.symbolId === stats.blessedSymbol
      ).length;
      const fortuneCritHit =
        result.matches.length > 0 && (result.fortuneMultiplier ?? 0) > 1 ? 1 : 0;
      const clockworkSpinHit = traitCountById('clockwork') >= 4 ? 1 : 0;
      const cursedTaxedWinHit =
        traitCountById('cursed') >= 4 &&
        result.matches.length > 0 &&
        (result.taxDeducted > 0 || stats.spinTaxRate > 0)
          ? 1
          : 0;
      const hexSixesAdd = traitCountById('hex666') >= 4 ? result.sixCount : 0;
      const ambushStreakNow =
        traitCountById('ambush') >= 4 && result.matches.length > 0 ? drySpinStreak : 0;
      const ambushBurstAdd = ambushStreakNow;
      const activeTraitCountNow = stats.activeTraits.filter(
        (t) => t.activeTierIndex >= 0
      ).length;
      const harmonyWinAdd =
        traitCountById('harmony') >= 4 &&
        result.matches.length > 0 &&
        activeTraitCountNow >= 4
          ? 1
          : 0;
      const tributePtsAdd =
        traitCountById('tribute') >= 4 ? result.tributePointsGained : 0;
      const doomsdayConvAdd =
        traitCountById('doomsday_dice') >= 3
          ? (result.doomsdayConvertedCells?.length ?? 0)
          : 0;
      const exorcistPurgedAdd =
        traitCountById('exorcist') >= 1 ? result.sixesBlockedCount : 0;
      const archfiendReversedAdd =
        traitCountById('archfiend') >= 1 && result.triggered666 && result.reversed666
          ? 1
          : 0;
      const horsemenLHits = nonBonusMatches.filter((m) =>
        isLShapePattern(m.patternId)
      ).length;
      const horsemenLAdd =
        traitCountById('four_horsemen') >= 2 ? horsemenLHits : 0;
      const beastXpAdd =
        traitCountById('beast_tamer') >= 1
          ? (result.beastEvent?.xpGained ?? 0)
          : 0;

      // Clear previous frozen cells when reels settle; new Ice Dragon frozen cells reveal on the ice_freeze resolve beat.
      const beastEv = result.beastEvent;
      setFrozenCells([]);
      setEatenCellsDisplay(beastEv?.eatenCells ?? []);
      if (!(beastEv && beastEv.eatenCells.length > 0)) {
        if (result.nextBeastState) {
          setBeastState(result.nextBeastState);
        }
        if (beastEv?.justEvolved) {
          audioEngine.playBeastEvolve();
        }
      }

      if (
        (traitCountById('orchard') >= 4 && fruitHits > 0) ||
        (traitCountById('gilded') >= 4 && treasureHits > 0) ||
        (traitCountById('geometer') >= 4 && grandHits > 0) ||
        (traitCountById('fortune') >= 4 && fortuneCritHit > 0) ||
        clockworkSpinHit > 0 ||
        cursedTaxedWinHit > 0 ||
        hexSixesAdd > 0 ||
        ambushStreakNow > 0 ||
        harmonyWinAdd > 0 ||
        tributePtsAdd > 0 ||
        (traitCountById('blessed') >= 4 && blessedHits > 0) ||
        doomsdayConvAdd > 0 ||
        horsemenLAdd > 0 ||
        exorcistPurgedAdd > 0 ||
        archfiendReversedAdd > 0 ||
        beastXpAdd > 0
      ) {
        setDeityProgress((prev) => ({
          ...prev,
          fruitPatternsHit:
            prev.fruitPatternsHit + (traitCountById('orchard') >= 4 ? fruitHits : 0),
          treasurePatternsHit:
            prev.treasurePatternsHit + (traitCountById('gilded') >= 4 ? treasureHits : 0),
          grandPatternsHit:
            prev.grandPatternsHit + (traitCountById('geometer') >= 4 ? grandHits : 0),
          fortuneCritsHit:
            prev.fortuneCritsHit + (traitCountById('fortune') >= 4 ? fortuneCritHit : 0),
          clockworkSpins: prev.clockworkSpins + clockworkSpinHit,
          cursedTaxedWins: prev.cursedTaxedWins + cursedTaxedWinHit,
          hexSixesSeen: prev.hexSixesSeen + hexSixesAdd,
          maxAmbushBurstStreak: Math.max(prev.maxAmbushBurstStreak, ambushStreakNow),
          ambushDryBurstsConsumed: prev.ambushDryBurstsConsumed + ambushBurstAdd,
          harmonyWinningSpins: prev.harmonyWinningSpins + harmonyWinAdd,
          tributePointsEarned: prev.tributePointsEarned + tributePtsAdd,
          blessedPatternsHit:
            prev.blessedPatternsHit + (traitCountById('blessed') >= 4 ? blessedHits : 0),
          doomsdayCellsConverted: prev.doomsdayCellsConverted + doomsdayConvAdd,
          horsemenLPatternsHit: prev.horsemenLPatternsHit + horsemenLAdd,
          exorcistSixesPurged: prev.exorcistSixesPurged + exorcistPurgedAdd,
          archfiend666Reversed: prev.archfiend666Reversed + archfiendReversedAdd,
          beastXpGained: prev.beastXpGained + beastXpAdd,
        }));
      }

      // Update dynamic stacking charms (Prism Shard, Harvest Scythe, Daemon Bell, Hex Pact Scroll, Sigil Amplifier)
      const hitFruit = fruitHits > 0;
      const hitMultiPattern = nonBonusMatches.length >= 2;
      if (hitFruit || hitMultiPattern || result.sixCount > 0 || result.triggered666) {
        setOwnedCharms((prev) =>
          prev.map((oc) => {
            if (oc.charmId === 'prism_shard' && hitMultiPattern) {
              return { ...oc, stacks: oc.stacks + 1 };
            }
            if (oc.charmId === 'harvest_scythe' && hitFruit) {
              return { ...oc, stacks: oc.stacks + 1 };
            }
            if (oc.charmId === 'daemon_bell' && result.sixCount > 0) {
              return { ...oc, stacks: oc.stacks + result.sixCount };
            }
            if (oc.charmId === 'sigil_amplifier' && result.sixCount > 0) {
              return { ...oc, stacks: oc.stacks + result.sixCount };
            }
            if (oc.charmId === 'hex_pact_scroll' && result.triggered666) {
              return { ...oc, stacks: oc.stacks + 1 };
            }
            return oc;
          })
        );
      }

      // First credit regular pattern + six bonus payout from this spin
      let spinNetDelta = result.netPayout;
      let updatedRoundEarned = roundEarnedRef.current + result.netPayout;
      let sixSixSixCoinDelta: number | undefined;

      // Apply Deity / Beast / Spin Shield & Heal BEFORE evaluating 6-6-6 lethality
      if ((result.shieldGained ?? 0) > 0) {
        gainShield(result.shieldGained ?? 0);
      }
      if ((result.hpHealed ?? 0) > 0) {
        healHp(result.hpHealed ?? 0);
      }
      // Viêm Ngục Long burns 2 HP per Số 6 eaten (non-lethal direct HP burn, visuals deferred to fire_scorch resolve!)
      let deferredFireBurnLoss = 0;
      const deferredFireBurnLabel =
        (beastEv?.fireHpBurned ?? 0) > 0
          ? `Viêm Ngục Long đốt -${beastEv!.fireHpBurned} Máu (ăn Số 6 → Số 7 Đỏ)`
          : '';
      if ((beastEv?.fireHpBurned ?? 0) > 0) {
        deferredFireBurnLoss = spendHpDirect(
          beastEv!.fireHpBurned,
          deferredFireBurnLabel,
          false,
          true
        );
      }

      // Handle 6-6-6 Strike economy & HP atomically (audio/shake/damage FX fire on scoring beat!)
      let sixSixSixToast: string | null = null;
      let sixSixSixWipeAmount = 0;
      const effective666Dmg = result.sixHpDamage ?? 0;
      const is666HpDamage = result.triggered666 && effective666Dmg > 0;
      const projected666HpLoss = Math.max(0, effective666Dmg - shieldRef.current);
      const willBeFatal666 =
        is666HpDamage && hpRef.current - projected666HpLoss <= 0;

      if (willBeFatal666) {
        setIsResolvingFatalDamage(true);
      }

      if (result.triggered666) {
        setSixSixSixCount((n) => n + 1);

        if (result.reversed666) {
          const hasArchfiend = stats.activeTraits.some(
            (t) => t.trait.id === 'archfiend' && t.activeTierIndex >= 0
          );
          const hasLuciferDeity = unlockedDeities.includes('archfiend');
          const hasFateReversal = augmentIds.includes('prismatic_fate_reversal');
          const bonusRate = hasLuciferDeity
            ? 1.15
            : hasFateReversal
              ? 0.95
              : hasArchfiend
                ? 0.80
                : 0.65;
          const reversalIdx = sixReversalsThisRoundRef.current;
          const diminishingFactor =
            reversalIdx === 0 ? 1.0 : reversalIdx === 1 ? 0.5 : 0.25;
          const nonReversalRoundEarned = Math.max(
            0,
            updatedRoundEarned - sixReversalCoinsThisRoundRef.current
          );
          const maxReversalCap = Math.round(
            deadlineConfig.debt * (hasLuciferDeity ? 0.16 : 0.12)
          );
          const minReversalFloor = Math.round(
            deadlineConfig.debt * (hasLuciferDeity ? 0.05 : 0.03)
          );
          const baseReversalGain = Math.min(
            maxReversalCap,
            Math.max(minReversalFloor, Math.round(nonReversalRoundEarned * bonusRate))
          );
          const reversalGain = Math.round(baseReversalGain * diminishingFactor);
          sixReversalsThisRoundRef.current = reversalIdx + 1;
          sixReversalCoinsThisRoundRef.current += reversalGain;
          sixSixSixCoinDelta = reversalGain;
          spinNetDelta += reversalGain;
          updatedRoundEarned += reversalGain;
          if (result.sixBonusTickets > 0) {
            setTickets((t) => t + result.sixBonusTickets);
          }
          const dimNote =
            diminishingFactor < 1
              ? ` (${Math.round(diminishingFactor * 100)}% lần ${reversalIdx + 1})`
              : '';
          const archfiendDmgNote =
            effective666Dmg > 0
              ? `Chịu ${effective666Dmg} sát thương (giảm 50%)`
              : 'Miễn sát thương Máu';
          sixSixSixToast = `${hasLuciferDeity ? 'LUCIFER-IX ' : ''}ĐẢO NGƯỢC 6-6-6${dimNote} · ${archfiendDmgNote} & nhận ngay +${formatMoney(reversalGain)} Φ · +${result.sixBonusTickets} Ticket.`;
        } else {
          // Thủy Long Vương's Tidal Pool release is 100% IMMUNE to 6-6-6 coin wipe!
          const immuneTidalRelease = beastEv?.tidalPoolReleased ?? 0;
          const wipeableRoundCoins = Math.max(
            0,
            updatedRoundEarned - immuneTidalRelease
          );
          const wipeAmount = Math.round(
            wipeableRoundCoins * result.sixLossPercent
          );
          sixSixSixWipeAmount = wipeAmount;
          sixSixSixCoinDelta = -wipeAmount;
          spinNetDelta -= wipeAmount;
          updatedRoundEarned = Math.max(0, updatedRoundEarned - wipeAmount);
          sixSixSixToast =
            wipeAmount > 0
              ? `6-6-6! Mất ${effective666Dmg} sát thương & mất ${formatMoney(wipeAmount)} Φ vừa quay trong hiệp này.`
              : `6-6-6! Chịu ${effective666Dmg} sát thương (lá chắn đã giữ toàn bộ tiền hiệp này).`;
        }
      }

      setLastResult(
        sixSixSixCoinDelta !== undefined
          ? { ...result, sixSixSixCoinDelta }
          : result
      );

      roundEarnedRef.current = updatedRoundEarned;
      setRoundEarnedCoins(updatedRoundEarned);

      const projectedCoinsAfterSpin = Math.max(0, coinsRef.current + spinNetDelta);
      if (spinNetDelta !== 0) {
        setCoins((prev) => Math.max(0, prev + spinNetDelta));
      }

      if (result.bonusTickets > 0) {
        setTickets((prev) => prev + result.bonusTickets);
      }
      if (result.tributePointsGained > 0) {
        setTributePoints((prev) => prev + result.tributePointsGained);
      }
      if (result.blackCoinsGained > 0) {
        setBlackCoins((prev) => prev + result.blackCoinsGained);
      }
      const extraSpinRefunds =
        (result.ambushFreeSpinRefunded ? 1 : 0) + (result.deityFreeSpinRefunded ? 1 : 0);
      if (extraSpinRefunds > 0 && !willBeFatal666) {
        setSpinsLeft((s) => s + extraSpinRefunds);
      }

      if (spinNetDelta > highestSingleSpin) {
        setHighestSingleSpin(spinNetDelta);
        updateBestRun({ highestSingleSpin: spinNetDelta });
      }

      // Ambush dry-spin streak tracking (always updated, with optional streak retention after burst!)
      if (result.matches.length === 0) {
        setDrySpinStreak((s) => s + 1);
      } else {
        if (stats.ambushKeepStreakRatio > 0) {
          setDrySpinStreak((s) => Math.floor(s * stats.ambushKeepStreakRatio));
        } else {
          setDrySpinStreak(0);
        }
      }

      // Precompute end-of-round rewards/interest outside startScoringPhase so 6-6-6 toast never gets clobbered
      const roundEnded =
        willBeFatal666 ||
        (nextSpinsRemaining <= 0 &&
          !result.ambushFreeSpinRefunded &&
          !result.deityFreeSpinRefunded);
      const endBlackTokens = roundEnded && !willBeFatal666 ? stats.contrabandEndRoundTokens : 0;
      const rawInterest =
        roundEnded && !willBeFatal666 && stats.endOfRoundInterestRate > 0
          ? Math.floor(projectedCoinsAfterSpin * stats.endOfRoundInterestRate)
          : 0;
      const interest = Math.min(stats.endOfRoundInterestCap, rawInterest);

      // Career stats & achievements update for this settled spin
      const chestHits = nonBonusMatches.filter((m) => m.symbolId === 'chest').length;
      const sevenJackpotHit =
        result.jackpotTriggered &&
        result.matches.some(
          (m) => m.patternId === 'jackpot' && m.symbolId === 'seven'
        )
          ? 1
          : 0;
      const deityTriggerCount = result.deityEffects?.length ?? 0;
      const nextDryStreakValue =
        result.matches.length === 0 ? drySpinStreak + 1 : drySpinStreak;
      const isTripleSixDice = Boolean(
        result.doomsdayDiceRolls &&
          result.doomsdayDiceRolls.length >= 3 &&
          result.doomsdayDiceRolls.filter((r) => r === 6).length >= 3
      );
      const earnedThisSpin = Math.max(0, spinNetDelta) + Math.max(0, interest);
      const beastEatenAdd = beastEv?.eatenCount ?? 0;
      const beastJustEvolvedAdd = beastEv?.justEvolved ? 1 : 0;
      const beastBlazingAdd = beastEv?.fireBlazingCells?.length ?? 0;
      const beastTidalReleasedNow = beastEv?.tidalPoolReleased ?? 0;
      const beastLvNow = result.nextBeastState?.beastId ? result.nextBeastState.level : 0;
      const beastAutoEvolvedForm =
        beastEv?.justEvolved && result.nextBeastState
          ? result.nextBeastState.beastId === 'beast_deer'
            ? 'deer'
            : result.nextBeastState.beastId === 'beast_cat'
              ? 'cat'
              : null
          : null;

      runCoinsEarnedRef.current += earnedThisSpin;
      deadlineCoinsEarnedRef.current += earnedThisSpin;
      if (result.matches.length > 0) runWinningSpinsRef.current += 1;
      else runDrySpinsRef.current += 1;

      recordCareerStats((s) => ({
        ...s,
        totalSpins: s.totalSpins + 1,
        totalWinningSpins:
          s.totalWinningSpins + (result.matches.length > 0 ? 1 : 0),
        totalDrySpins: s.totalDrySpins + (result.matches.length === 0 ? 1 : 0),
        totalPatternsHit: s.totalPatternsHit + nonBonusMatches.length,
        totalGrandPatternsHit: s.totalGrandPatternsHit + grandHits,
        totalLPatternsHit: s.totalLPatternsHit + horsemenLHits,
        totalJackpotsHit: s.totalJackpotsHit + (result.jackpotTriggered ? 1 : 0),
        totalSevenJackpotsHit: s.totalSevenJackpotsHit + sevenJackpotHit,
        totalChestPatternsHit: s.totalChestPatternsHit + chestHits,
        totalCoinsEarned: s.totalCoinsEarned + earnedThisSpin,
        totalSixesSeen: s.totalSixesSeen + result.sixCount,
        totalSixesBlocked: s.totalSixesBlocked + result.sixesBlockedCount,
        total666Triggered: s.total666Triggered + (result.triggered666 ? 1 : 0),
        total666Reversed:
          s.total666Reversed +
          (result.triggered666 && result.reversed666 ? 1 : 0),
        totalDeityTriggers: s.totalDeityTriggers + deityTriggerCount,
        maxSingleSpinPayout: Math.max(s.maxSingleSpinPayout, spinNetDelta),
        maxPatternsInOneSpin: Math.max(
          s.maxPatternsInOneSpin,
          nonBonusMatches.length
        ),
        maxLPatternsInOneSpin: Math.max(s.maxLPatternsInOneSpin, horsemenLHits),
        maxDryStreak: Math.max(s.maxDryStreak, nextDryStreakValue),
        hitJackpotAfterDryStreak4:
          s.hitJackpotAfterDryStreak4 ||
          (result.jackpotTriggered && drySpinStreak >= 7),
        ambushBurstAfterDry10:
          s.ambushBurstAfterDry10 ||
          (result.matches.length > 0 &&
            drySpinStreak >= 15 &&
            result.ambushBurstMultiplier > 1),
        doomsdayTripleSixRoll: s.doomsdayTripleSixRoll || isTripleSixDice,
        totalBeastSymbolsEaten: s.totalBeastSymbolsEaten + beastEatenAdd,
        totalBeastEvolutions: s.totalBeastEvolutions + beastJustEvolvedAdd,
        maxBeastLevelReached: Math.max(s.maxBeastLevelReached, beastLvNow),
        maxBeastTidalPoolReleased: Math.max(
          s.maxBeastTidalPoolReleased,
          beastTidalReleasedNow
        ),
        totalBeastBlazingSevensCreated:
          s.totalBeastBlazingSevensCreated + beastBlazingAdd,
        beastFormsEvolved:
          beastAutoEvolvedForm && !s.beastFormsEvolved.includes(beastAutoEvolvedForm)
            ? [...s.beastFormsEvolved, beastAutoEvolvedForm]
            : s.beastFormsEvolved,
      }));

      // Stage Rhythmic Pre-Scoring Effect Choreography:
      // Doomsday Dice runs FIRST (before Beast eating & skills); all other Deities run AFTER Beast skills.
      type PreStep =
        | { kind: 'deity'; index: number; category: EffectMusicCategory; isDoomsday: boolean }
        | { kind: 'doomsday'; index: number; category: 'doomsday'; isDoomsday: true };

      const allDeityEffs = result.deityEffects ?? [];
      const azathothDeityIdx = allDeityEffs.findIndex(
        (e) => e.traitId === 'doomsday_dice'
      );
      const hasDoomsdayConv = Boolean(
        result.doomsdayConvertedCells && result.doomsdayConvertedCells.length > 0
      );
      const doomsdayLeadStep: PreStep | null =
        azathothDeityIdx >= 0
          ? {
              kind: 'deity',
              index: azathothDeityIdx,
              category: 'doomsday',
              isDoomsday: true,
            }
          : hasDoomsdayConv
            ? {
                kind: 'doomsday',
                index: allDeityEffs.length,
                category: 'doomsday',
                isDoomsday: true,
              }
            : null;

      const postBeastDeitySteps: PreStep[] = [];
      for (let idx = 0; idx < allDeityEffs.length; idx++) {
        const eff = allDeityEffs[idx];
        if (eff.traitId === 'doomsday_dice') continue;
        postBeastDeitySteps.push({
          kind: 'deity',
          index: idx,
          category: getEffectMusicCategory(eff.traitId),
          isDoomsday: false,
        });
      }

      const postDoomsdayGrid =
        hasDoomsdayConv && result.doomsdayTargetSymbol
          ? preGrid.map((rowArr, r) =>
              rowArr.map((sym, c) =>
                result.doomsdayConvertedCells?.some(
                  (dc) => dc.row === r && dc.col === c
                )
                  ? result.doomsdayTargetSymbol!
                  : sym
              )
            )
          : preGrid;

      const buildBeastSummaryToast = (): string | null => {
        if (!beastEv) return null;
        if (beastEv.justEvolved && result.nextBeastState) {
          return `TIẾN HÓA THẦN THÚ! ${getBeastDisplayName(result.nextBeastState)} đã thức tỉnh kỹ năng tiến hóa!`;
        }
        const notes: string[] = [];
        if (beastEv.tidalPoolReleased > 0) {
          notes.push(
            `Bể Thủy Triều phóng thích +${formatMoney(beastEv.tidalPoolReleased)} Φ (×${beastEv.tidalReleaseMultiplier.toFixed(2)})`
          );
        }
        if (beastEv.waterMorphCells.length > 0) {
          notes.push(`Rửa trôi ${beastEv.waterMorphCells.length} ô Số 6`);
        }
        if (beastEv.tidalStacksGained > 0) {
          notes.push(`+${beastEv.tidalStacksGained} tầng Thủy Triều`);
        }
        if (beastEv.deerHealedHp > 0) notes.push(`+${beastEv.deerHealedHp} Máu`);
        if (beastEv.deerShieldGained > 0) notes.push(`+${beastEv.deerShieldGained} Khiên`);
        if (beastEv.deerCloverBonusGained > 0)
          notes.push(`+${beastEv.deerCloverBonusGained} giá trị Cỏ 4 Lá`);
        if (beastEv.catTicketsGained > 0) notes.push(`+${beastEv.catTicketsGained} Ticket`);
        if (beastEv.catTributeGained > 0) notes.push(`+${beastEv.catTributeGained} Phúc Lộc`);
        if (beastEv.catBlackCoinsGained > 0)
          notes.push(`+${beastEv.catBlackCoinsGained} Huy Hiệu Đen`);
        if (!roundEnded && beastEv.iceFrozenCells && beastEv.iceFrozenCells.length > 0) {
          notes.push(`Đóng băng ${beastEv.iceFrozenCells.length} ô sang lượt sau`);
        }
        if (beastEv.fireBlazingCells && beastEv.fireBlazingCells.length > 0) {
          notes.push(`Thiêu cháy ${beastEv.fireBlazingCells.length} ô → Số 7 Đỏ`);
        }
        if (notes.length === 0) return null;
        return `${beastEv.beastDisplayName}: ${notes.join(' · ')}.`;
      };

      const finalizeRoundEnd = (isFatal: boolean) => {
        if (beastEv?.needsDragonChoice && !isFatal) {
          audioEngine.playBeastEvolve();
          setPendingDragonEvolution(true);
        }
        if (!roundEnded) return;
        setRoundInProgress(false);
        sixReversalsThisRoundRef.current = 0;
        sixReversalCoinsThisRoundRef.current = 0;
        setRoundBuffs(createEmptyRoundBuffs());
        setFrozenCells([]);
        setBeastState((prev) =>
          prev.tidalPool !== 0 || prev.tidalStacks !== 0
            ? { ...prev, tidalPool: 0, tidalStacks: 0 }
            : prev
        );
        setContrabandWeapons((prev) =>
          prev.roundOverdriveActive ? { ...prev, roundOverdriveActive: false } : prev
        );

        if (!isFatal) {
          // Chronos-Prime Deity: recharge +1 Red Button energy after EVERY round!
          if (unlockedDeities.includes('clockwork')) {
            setOwnedCharms((prev) =>
              prev.map((oc) => {
                const maxE = getMaxEnergyForCharm(oc.charmId, stats.redButtonBonusCharges);
                if (maxE <= 0) return oc;
                return { ...oc, energy: Math.min(maxE, oc.energy + 1) };
              })
            );
          }

          if (endBlackTokens > 0) {
            setBlackCoins((b) => b + endBlackTokens);
          }

          if (stats.shieldPerRound > 0) {
            gainShield(stats.shieldPerRound);
          }

          if (interest > 0) {
            setCoins((c) => c + interest);
            if (!result.triggered666) {
              showToast(
                `Hết Hiệp ${currentRoundNumber}: Nhận +${formatMoney(interest)} Φ lãi suất${
                  stats.shieldPerRound > 0 ? ` · +${stats.shieldPerRound} Khiên` : ''
                }${endBlackTokens > 0 ? ` & +${endBlackTokens} Huy Hiệu Đen.` : '.'}`
              );
            }
          } else if (endBlackTokens > 0 && !result.triggered666) {
            showToast(
              `Hết Hiệp ${currentRoundNumber}: Thu về +${endBlackTokens} Huy Hiệu Đen${
                stats.shieldPerRound > 0 ? ` & +${stats.shieldPerRound} Khiên.` : '.'
              }`
            );
          } else if (stats.shieldPerRound > 0 && !result.triggered666) {
            showToast(
              `Hết Hiệp ${currentRoundNumber}: Thánh Giáp tạo +${stats.shieldPerRound} Khiên.`
            );
          }
        }
      };

      const startScoringPhase = () => {
        setActivePreEffectIndex(-1);
        if (result.triggered666) {
          // Clear any lingering earlier HP banner (e.g. Fire Dragon self-burn) before 6-6-6 starts
          if (hpDamageTimerRef.current !== null) {
            window.clearTimeout(hpDamageTimerRef.current);
            hpDamageTimerRef.current = null;
          }
          setHpDamageFx(null);

          const beatMs = isTurboMode ? 130 : fastMode ? 420 : 820;
          const damageHoldMs = isTurboMode ? 180 : fastMode ? 560 : 1080;
          const hasCoinBeat = (sixSixSixCoinDelta ?? 0) !== 0;
          const hasDamageBeat = effective666Dmg > 0;

          // Build strict sequential 6-6-6 timeline:
          //   six_appear -> (six_reverse) -> (six_coin) -> (six_damage) -> settled
          type SixStageStep = { stage: SpinFxStage; durationMs: number };
          const sixSteps: SixStageStep[] = [{ stage: 'six_appear', durationMs: beatMs }];
          if (result.reversed666) {
            sixSteps.push({ stage: 'six_reverse', durationMs: beatMs });
          }
          if (hasCoinBeat) {
            sixSteps.push({ stage: 'six_coin', durationMs: beatMs });
          }
          if (hasDamageBeat) {
            sixSteps.push({ stage: 'six_damage', durationMs: damageHoldMs });
          }

          let cursorMs = 0;
          let lastSixDmgRes: {
            nextHp: number;
            nextShield: number;
            actualHpLoss: number;
            shieldAbsorbed: number;
            isLethal: boolean;
          } | null = null;

          sixSteps.forEach((step) => {
            const runAt = cursorMs;
            cursorMs += step.durationMs;

            const execStep = () => {
              setSpinFxStage(step.stage);

              if (step.stage === 'six_appear') {
                setShakeMachine(true);
                scheduleTimer(() => setShakeMachine(false), isTurboMode ? 110 : 320);
                audioEngine.playSixSixSix();
                return;
              }

              if (step.stage === 'six_reverse') {
                setShakeMachine(true);
                scheduleTimer(() => setShakeMachine(false), isTurboMode ? 110 : 280);
                audioEngine.playSixReversed();
                return;
              }

              if (step.stage === 'six_coin') {
                if ((sixSixSixCoinDelta ?? 0) > 0) {
                  audioEngine.playCoinGain();
                } else {
                  audioEngine.playDrySpin();
                }
                return;
              }

              if (step.stage === 'six_damage') {
                const dmgRes = triggerHpDamage(
                  effective666Dmg,
                  '666',
                  result.reversed666
                    ? `Đảo ngược 6-6-6 (giảm 50%: -${effective666Dmg} sát thương)`
                    : `Lời nguyền 6-6-6 (-${effective666Dmg} sát thương)`
                );
                lastSixDmgRes = dmgRes;
                if (dmgRes.isLethal) {
                  setRoundInProgress(false);
                  setSpinsLeft(0);
                  setGameOverDetails({
                    reason: 'six_six_six',
                    hpLoss: dmgRes.actualHpLoss,
                  });
                  showToast(
                    result.reversed666
                      ? `6-6-6 CHÍ MẠNG! Dù đã giảm 50% sát thương vẫn mất ${dmgRes.actualHpLoss} Máu — Sinh lực chạm 0/${maxHp}!`
                      : `6-6-6 CHÍ MẠNG! Mất ${dmgRes.actualHpLoss} Máu — Sinh lực chạm 0/${maxHp}!`
                  );
                }
              }
            };

            if (runAt === 0) {
              execStep();
            } else {
              scheduleTimer(execStep, runAt);
            }
          });

          // Final settled beat after ALL 6-6-6 beats finish displaying cleanly
          scheduleTimer(() => {
            if (willBeFatal666) {
              audioEngine.playGameOver();
              updateBestRun({
                highestDeadline: deadline,
                highestBossDefeated: bossesDefeatedRef.current,
              });
              recordCareerStats((s) => ({
                ...s,
                totalGameOvers: s.totalGameOvers + 1,
                diedTo666: true,
                diedAtDeadline52:
                  s.diedAtDeadline52 || deadline === FINAL_CAMPAIGN_DEADLINE,
              }));
              setIsResolvingFatalDamage(false);
              setSpinFxStage('settled');
              setPhase('GAME_OVER');
              finalizeRoundEnd(true);
              return;
            }

            setSpinFxStage('settled');
            const dmgText = !lastSixDmgRes
              ? 'Miễn sát thương Máu'
              : lastSixDmgRes.actualHpLoss === 0 && lastSixDmgRes.shieldAbsorbed > 0
                ? `Khiên chặn trọn ${lastSixDmgRes.shieldAbsorbed} sát thương (còn ${lastSixDmgRes.nextShield} Khiên)`
                : lastSixDmgRes.shieldAbsorbed > 0
                  ? `Khiên chặn ${lastSixDmgRes.shieldAbsorbed}, mất ${lastSixDmgRes.actualHpLoss} Máu (còn ${lastSixDmgRes.nextHp}/${maxHp} HP)`
                  : `Mất ${lastSixDmgRes.actualHpLoss} Máu (còn ${lastSixDmgRes.nextHp}/${maxHp} HP)`;

            if (result.reversed666) {
              if (sixSixSixToast) {
                showToast(
                  `${sixSixSixToast} · ${dmgText}${interest > 0 ? ` · Lãi hiệp +${formatMoney(interest)} Φ` : ''}`
                );
              }
            } else {
              const wipeSuffix =
                sixSixSixWipeAmount > 0
                  ? ` & mất ${formatMoney(sixSixSixWipeAmount)} Φ tiền hiệp`
                  : ' (lá chắn giữ toàn bộ tiền hiệp)';
              const interestSuffix =
                interest > 0 ? ` · Lãi hết hiệp +${formatMoney(interest)} Φ` : '';
              showToast(`6-6-6! ${dmgText}${wipeSuffix}${interestSuffix}.`);
            }
            finalizeRoundEnd(false);
          }, cursorMs);
          return;
        }

        if (result.matches.length === 0) {
          setSpinFxStage('settled');
          if (result.sixBonusPayout > 0 || (beastEv?.coinsSpit ?? 0) > 0 || (beastEv?.tidalPoolReleased ?? 0) > 0) {
            audioEngine.playCoinGain();
          } else {
            audioEngine.playDrySpin();
          }
          const beastToast = buildBeastSummaryToast();
          if (result.deityFreeSpinRefunded) {
            showToast('Chronos-Prime: Tua Ngược hoàn +1 lượt quay & +0.3× Mẫu hình.');
          } else if (result.ambushFreeSpinRefunded) {
            showToast('Phụ trợ Phục Kích: Quay trượt nhưng được hoàn lại +1 lượt quay.');
          } else if (beastToast) {
            showToast(beastToast);
          }
          finalizeRoundEnd(false);
          return;
        }

        setSpinFxStage('scoring');
        if (result.jackpotTriggered) {
          audioEngine.playJackpot();
          setJackpotsHit((j) => j + 1);
          setShakeMachine(true);
        } else if (
          result.matches.length >= 3 ||
          result.ambushBurstMultiplier >= 2 ||
          result.netPayout >= deadlineConfig.debt * 0.25
        ) {
          setShakeMachine(true);
        }

        // Strict 1-second rhythmic beat per pattern hit (4/4 bar max 4 showcase beats -> full highlight)
        const stepMs = isTurboMode ? 80 : fastMode ? 320 : 1000;
        const maxSteps = Math.min(result.matches.length, 4);
        if (maxSteps > 0) {
          setHighlightedMatchIndex(0);
          if (!result.jackpotTriggered) {
            const firstMatch = result.matches[0];
            audioEngine.playPatternHit(
              0,
              firstMatch.cells.length >= 4 || Boolean(firstMatch.isJackpotBonus),
              firstMatch.symbolId
            );
          }
        }
        for (let i = 1; i < maxSteps; i++) {
          scheduleTimer(() => {
            setHighlightedMatchIndex(i);
            const m = result.matches[i];
            audioEngine.playPatternHit(
              i,
              m.cells.length >= 4 || Boolean(m.isJackpotBonus),
              m.symbolId
            );
          }, i * stepMs);
        }

        scheduleTimer(() => {
          setHighlightedMatchIndex(-1);
          setShakeMachine(false);
          setSpinFxStage('settled');
          if (result.netPayout > 0 && !result.jackpotTriggered) {
            audioEngine.playCoinGain();
          }
          const beastToast = buildBeastSummaryToast();
          if (beastToast && !roundEnded) {
            showToast(beastToast);
          }
          finalizeRoundEnd(false);
        }, maxSteps * stepMs + (isTurboMode ? 40 : 140));
      };

      const runPostBeastDeityStepsAndScoring = (startingGrid: SymbolId[][]) => {
        if (postBeastDeitySteps.length > 0) {
          setGrid(startingGrid);

          let cursorMs = 0;
          postBeastDeitySteps.forEach((step, k) => {
            const stepStartMs = cursorMs;
            const stepChargeMs = isTurboMode ? 30 : fastMode ? 95 : 180;
            const stepBeatMs = isTurboMode ? 95 : fastMode ? 420 : 1000;
            cursorMs += stepBeatMs;

            const runPreGlow = () => {
              setActivePreEffectIndex(step.index);
              setSpinFxStage('pre_glow');
              audioEngine.playEffectCharge(step.category, k);
            };

            if (stepStartMs === 0) {
              runPreGlow();
            } else {
              scheduleTimer(runPreGlow, stepStartMs);
            }

            scheduleTimer(() => {
              setGrid(settledGrid);
              setSpinFxStage('morphed');
              if (step.kind === 'deity') {
                setDeitySurgeSeq((s) => s + 1);
              }
              audioEngine.playRhythmicEffect(step.category, k);
            }, stepStartMs + stepChargeMs);
          });

          scheduleTimer(() => {
            startScoringPhase();
          }, cursorMs);
        } else {
          setGrid(settledGrid);
          startScoringPhase();
        }
      };

      // Phase 1.5: Evolved Divine Beast Signature Skill Animations (charge -> morph/resolve BEFORE scoring!)
      type BeastSkillStep = {
        kind: BeastSkillKind;
        headline: string;
        subline: string;
        accentHex: string;
        targetCells: PatternCoord[];
        applyMorphOnResolve?: (cur: SymbolId[][]) => SymbolId[][];
        applyFrozenOnResolve?: boolean;
      };

      const beastSkillQueue: BeastSkillStep[] = [];
      if (beastEv) {
        if (beastEv.fireBlazingCells.length > 0) {
          const fireCells = beastEv.fireBlazingCells;
          beastSkillQueue.push({
            kind: 'fire_scorch',
            headline: 'HỎA NGỤC THIÊU ĐỐT',
            subline: `Thiêu cháy ${fireCells.length} ô hóa Số 7 Đỏ (+32% giá trị/ô)${
              beastEv.fireHpBurned > 0 ? ` · -${beastEv.fireHpBurned} Máu` : ''
            }`,
            accentHex: '#FB7185',
            targetCells: fireCells,
            applyMorphOnResolve: (cur) => {
              const next = cur.map((r) => [...r]);
              for (const cell of fireCells) {
                next[cell.row][cell.col] = 'seven';
              }
              return next;
            },
          });
        }
        if (beastEv.waterMorphCells.length > 0) {
          const morphCells = beastEv.waterMorphCells;
          beastSkillQueue.push({
            kind: 'water_morph',
            headline: 'THỦY LƯU TẨY UẾ',
            subline: `Rửa trôi ${morphCells.length} ô Số 6 thành ký hiệu kế bên`,
            accentHex: '#38BDF8',
            targetCells: morphCells,
            applyMorphOnResolve: (cur) => {
              const next = cur.map((r) => [...r]);
              morphCells.forEach((cell, idx) => {
                next[cell.row][cell.col] =
                  beastEv.waterMorphSymbols?.[idx] ?? settledGrid[cell.row][cell.col];
              });
              return next;
            },
          });
        }
        if (beastEv.iceFrozenCells.length > 0) {
          beastSkillQueue.push({
            kind: 'ice_freeze',
            headline: 'HÀN BĂNG PHONG ẤN',
            subline: `Đóng băng ${beastEv.iceFrozenCells.length} ô ${
              beastEv.iceTargetSymbol ? SYMBOLS[beastEv.iceTargetSymbol].shortName : ''
            } sang lượt quay kế tiếp`,
            accentHex: '#67E8F9',
            targetCells: beastEv.iceFrozenCells.map((c) => ({ row: c.row, col: c.col })),
            applyFrozenOnResolve: true,
          });
        }
        if (
          beastEv.deerHealedHp > 0 ||
          beastEv.deerShieldGained > 0 ||
          beastEv.deerCloverBonusGained > 0
        ) {
          const deerParts: string[] = [];
          if (beastEv.deerHealedHp > 0) deerParts.push(`+${beastEv.deerHealedHp} Máu`);
          if (beastEv.deerShieldGained > 0) deerParts.push(`+${beastEv.deerShieldGained} Khiên`);
          if (beastEv.deerCloverBonusGained > 0) {
            deerParts.push(`+${beastEv.deerCloverBonusGained} Giá trị Cỏ 4 Lá`);
          }
          beastSkillQueue.push({
            kind: 'deer_blessing',
            headline: 'THÁNH LỘC BAN PHƯỚC',
            subline: deerParts.join(' · '),
            accentHex: '#34D399',
            targetCells: beastEv.eatenCells,
          });
        }
        if (
          beastEv.catTicketsGained > 0 ||
          beastEv.catTributeGained > 0 ||
          beastEv.catBlackCoinsGained > 0
        ) {
          const catParts: string[] = [];
          if (beastEv.catTicketsGained > 0) catParts.push(`+${beastEv.catTicketsGained} Ticket`);
          if (beastEv.catTributeGained > 0) catParts.push(`+${beastEv.catTributeGained} Phúc Lộc`);
          if (beastEv.catBlackCoinsGained > 0) {
            catParts.push(`+${beastEv.catBlackCoinsGained} HHĐ`);
          }
          beastSkillQueue.push({
            kind: 'cat_fortune',
            headline: 'CHIÊU TÀI PHÁT LỘC',
            subline: catParts.join(' · '),
            accentHex: '#FACC15',
            targetCells: beastEv.eatenCells,
          });
        }
        if (beastEv.tidalPoolReleased > 0) {
          beastSkillQueue.push({
            kind: 'water_tidal_release',
            headline: 'PHÓNG THÍCH BỂ THỦY TRIỀU',
            subline: `Nhân ×${beastEv.tidalReleaseMultiplier.toFixed(2)} → +${formatMoney(
              beastEv.tidalPoolReleased
            )} Φ`,
            accentHex: '#38BDF8',
            targetCells: [],
          });
        }
      }

      const runBeastSkillsThenPreSteps = (boardBeforeBeast: SymbolId[][]) => {
        if (
          beastEv &&
          beastEv.eatenCells.length === 0 &&
          (beastEv.xpGained > 0 ||
            beastEv.tidalStacksGained > 0 ||
            beastEv.tidalPoolReleased > 0 ||
            beastEv.waterMorphCells.length > 0 ||
            beastEv.iceFrozenCells.length > 0 ||
            beastEv.fireBlazingCells.length > 0)
        ) {
          setBeastChompFx((prev) => ({
            seq: prev.seq + 1,
            xp: beastEv.xpGained,
            accentHex: beastEv.accentHex,
          }));
          if (beastSkillQueue.length === 0) {
            audioEngine.playBeastChomp(
              beastEv.beastId,
              Boolean(beastState.evolved),
              beastState.dragonForm
            );
          }
        }

        if (beastSkillQueue.length === 0 || !beastEv) {
          setBeastSkillFx(null);
          runPostBeastDeityStepsAndScoring(boardBeforeBeast);
          return;
        }

        const chargeMs = isTurboMode ? 85 : fastMode ? 360 : 640;
        const resolveMs = isTurboMode ? 115 : fastMode ? 480 : 920;
        const stepTotalMs = chargeMs + resolveMs;
        let workingGrid = boardBeforeBeast.map((rowArr) => [...rowArr]);

        beastSkillQueue.forEach((step, idx) => {
          const startAt = idx * stepTotalMs;
          const runCharge = () => {
            setSpinFxStage('beast_skill_charge');
            setBeastSkillFx((prev) => ({
              seq: (prev?.seq ?? 0) + 1,
              kind: step.kind,
              phase: 'charge',
              beastName: beastEv.beastDisplayName,
              headline: step.headline,
              subline: step.subline,
              accentHex: step.accentHex,
              targetCells: step.targetCells,
            }));
            audioEngine.playBeastSkill(step.kind);
          };

          if (startAt === 0) {
            runCharge();
          } else {
            scheduleTimer(runCharge, startAt);
          }

          if (step.applyMorphOnResolve) {
            workingGrid = step.applyMorphOnResolve(workingGrid);
          }
          const resolvedGridSnapshot = workingGrid.map((rowArr) => [...rowArr]);

          scheduleTimer(() => {
            if (step.applyMorphOnResolve) {
              setGrid(resolvedGridSnapshot);
            }
            if (step.kind === 'fire_scorch' && deferredFireBurnLoss > 0) {
              playDeferredHpBurnFx(deferredFireBurnLoss, deferredFireBurnLabel);
            }
            if (step.applyFrozenOnResolve) {
              setFrozenCells(beastEv.iceFrozenCells.slice(0, 2));
            }
            setSpinFxStage('beast_skill_resolve');
            setBeastSkillFx((prev) =>
              prev
                ? {
                    ...prev,
                    phase: 'resolve',
                  }
                : null
            );
          }, startAt + chargeMs);
        });

        const finalPostSkillGrid = workingGrid.map((rowArr) => [...rowArr]);
        scheduleTimer(() => {
          setBeastSkillFx(null);
          runPostBeastDeityStepsAndScoring(finalPostSkillGrid);
        }, beastSkillQueue.length * stepTotalMs);
      };

      // Phase 1: Thần Thú ăn ký hiệu lẻ (SAU Xúc Xắc Tận Thế, TRƯỚC chiêu thức & các vị Thần khác)
      const runBeastEatingPhase = (boardBeforeBeast: SymbolId[][]) => {
        setActivePreEffectIndex(-1);
        if (beastEv && beastEv.eatenCells.length > 0) {
          const beastWasEvolved = Boolean(beastState.evolved);
          const flightItems = beastEv.eatenCells.map((cell, i) => ({
            row: cell.row,
            col: cell.col,
            symbolId: beastEv.eatenSymbols?.[i] ?? boardBeforeBeast[cell.row][cell.col],
            accentHex: beastEv.accentHex,
          }));
          const timings = isTurboMode
            ? { biteDelayMs: 30, arrivalMs: 95, totalPhaseMs: 140 }
            : getBeastEatTimings(flightItems.length, fastMode);

          setGrid(boardBeforeBeast);
          setSpinFxStage('beast_eating');
          setBeastFeedingFlightActive(true);
          setBeastFlightFx((prev) => ({
            seq: (prev?.seq ?? 0) + 1,
            items: flightItems,
          }));

          scheduleTimer(() => {
            audioEngine.playBeastBite(
              beastEv.beastId,
              beastWasEvolved,
              beastState.dragonForm
            );
          }, timings.biteDelayMs);

          scheduleTimer(() => {
            if (result.nextBeastState) {
              setBeastState(result.nextBeastState);
            }
            setBeastChompFx((prev) => ({
              seq: prev.seq + 1,
              xp: beastEv.xpGained,
              accentHex: beastEv.accentHex,
            }));
            audioEngine.playBeastChomp(
              beastEv.beastId,
              beastWasEvolved,
              beastState.dragonForm
            );
            if (beastEv.justEvolved) {
              audioEngine.playBeastEvolve();
            }
          }, timings.arrivalMs);

          scheduleTimer(() => {
            setBeastFeedingFlightActive(false);
            setBeastFlightFx(null);
            runBeastSkillsThenPreSteps(boardBeforeBeast);
          }, timings.totalPhaseMs);
        } else {
          runBeastSkillsThenPreSteps(boardBeforeBeast);
        }
      };

      // Phase 0: Xúc Xắc Tận Thế tung & chuyển hóa ô TRƯỚC KHI Thần Thú ăn và dùng chiêu
      if (doomsdayLeadStep) {
        const diceChargeMs = isTurboMode ? 90 : fastMode ? 400 : 680;
        const diceBeatMs = isTurboMode ? 190 : fastMode ? 960 : 1780;

        setGrid(preGrid);
        setActivePreEffectIndex(doomsdayLeadStep.index);
        setSpinFxStage('pre_glow');
        audioEngine.playEffectCharge(doomsdayLeadStep.category, 0);

        scheduleTimer(() => {
          setGrid(postDoomsdayGrid);
          setSpinFxStage('morphed');
          if (doomsdayLeadStep.kind === 'deity') {
            setDeitySurgeSeq((s) => s + 1);
          }
          audioEngine.playRhythmicEffect(doomsdayLeadStep.category, 0);
        }, diceChargeMs);

        scheduleTimer(() => {
          runBeastEatingPhase(postDoomsdayGrid);
        }, diceBeatMs);
      } else {
        runBeastEatingPhase(preGrid);
      }
    }, settleTotalMs);
  }, [
    isSpinBusy,
    roundInProgress,
    spinsLeft,
    clearAllTimers,
    stats,
    activeBoss,
    currentRoundNumber,
    jackpotsHit,
    drySpinStreak,
    roundBuffs.nextSpinLuckBonus,
    fastMode,
    isTurboMode,
    scheduleTimer,
    deadlineConfig.debt,
    deadline,
    maxHp,
    highestSingleSpin,
    updateBestRun,
    showToast,
    triggerHpDamage,
    spendHpDirect,
    playDeferredHpBurnFx,
    gainShield,
    healHp,
    unlockedDeities,
    augmentIds,
    recordCareerStats,
    beastState,
    frozenCells,
    pendingDragonEvolution,
  ]);

  // Press Red Button (R) — compute all effects synchronously BEFORE setState (React 18/19 StrictMode safe)
  const handlePressRedButton = useCallback(() => {
    if (
      isSpinBusy ||
      !roundInProgress ||
      stats.redButtonSealed ||
      redButtonUsedThisRound ||
      redButtonReadyCount === 0
    ) {
      return;
    }

    const RED_BUTTON_HP_COSTS: Partial<Record<string, number>> = {
      crimson_fang: 6,
      hemorrhage_chalice: 10,
      heart_of_crimson_abyss: 12,
      crimson_warhorse: 8,
      obsidian_warhorse: 12,
    };

    const activatedNames: string[] = [];
    const skippedForHp: string[] = [];
    let remainingHpBudget = Math.max(0, hpRef.current - 1);
    let extraSpinsGranted = 0;
    let bonusXpGranted = 0;
    let dryStreakAdd = 0;
    let tributePointsAdd = 0;
    const weightAdds: Partial<Record<CoreSymbolId, number>> = {};
    let symMultAdd = 0;
    let patMultAdd = 0;
    let roundLuckAdd = 0;
    let nextSpinLuckAdd = 0;
    let blockSixes = false;
    let doomsdayExtraCellsAdd = 0;
    let doomsdayForceMax = false;
    let shieldToGain = 0;
    let hpToHeal = 0;
    let hpSacrifice = 0;

    const nextOwnedCharms = ownedCharms.map((oc) => {
      const def = CHARM_MAP[oc.charmId];
      if (!def?.redButton || oc.energy <= 0) return oc;
      const sacrificeCost = RED_BUTTON_HP_COSTS[oc.charmId] ?? 0;
      if (sacrificeCost > 0) {
        if (remainingHpBudget < sacrificeCost) {
          skippedForHp.push(def.name);
          return oc;
        }
        remainingHpBudget -= sacrificeCost;
      }
      activatedNames.push(def.name);

      switch (oc.charmId) {
        case 'lemon_picture':
          weightAdds.lemon = (weightAdds.lemon || 0) + 16;
          break;
        case 'cherry_picture':
          weightAdds.cherry = (weightAdds.cherry || 0) + 16;
          break;
        case 'bell_picture':
          weightAdds.bell = (weightAdds.bell || 0) + 18;
          symMultAdd += 0.5;
          break;
        case 'loaded_dice':
          nextSpinLuckAdd += 32;
          break;
        case 'six_ward_amulet':
          blockSixes = true;
          symMultAdd += 0.60;
          break;
        case 'clockwork_pendulum':
          extraSpinsGranted += 3;
          break;
        case 'dean_monocle':
          bonusXpGranted += 8;
          break;
        case 'philosopher_clover':
          weightAdds.clover = (weightAdds.clover || 0) + 32;
          roundLuckAdd += 45;
          break;
        case 'coiled_spring':
          dryStreakAdd += 2;
          break;
        case 'eclipse_sniper':
          dryStreakAdd += 3;
          break;
        case 'gilded_censer':
          tributePointsAdd += 25;
          break;
        case 'blessed_bell':
          weightAdds[blessedSymbol] = (weightAdds[blessedSymbol] || 0) + 12;
          break;
        case 'blessed_halo':
          weightAdds[blessedSymbol] = (weightAdds[blessedSymbol] || 0) + 18;
          roundLuckAdd += 35;
          break;
        case 'obsidian_d6':
          doomsdayExtraCellsAdd += 1;
          roundLuckAdd += 14;
          patMultAdd += 0.60;
          break;
        case 'omega_doomsday_die':
          doomsdayForceMax = true;
          break;
        case 'bastion_plate':
          shieldToGain += 14;
          break;
        case 'aegis_prism':
          hpToHeal += 8;
          shieldToGain += 10;
          break;
        case 'celestial_bulwark':
          shieldToGain += 16;
          hpToHeal += 15;
          break;
        case 'crimson_fang':
          hpSacrifice += 6;
          symMultAdd += 1.05;
          roundLuckAdd += 13;
          break;
        case 'hemorrhage_chalice':
          hpSacrifice += 10;
          shieldToGain += 14;
          symMultAdd += 2.8;
          break;
        case 'heart_of_crimson_abyss':
          hpSacrifice += 12;
          extraSpinsGranted += 3;
          roundLuckAdd += 45;
          break;
        case 'crimson_warhorse':
          hpSacrifice += 8;
          patMultAdd += 3.5;
          roundLuckAdd += 25;
          break;
        case 'obsidian_warhorse':
          hpSacrifice += 12;
          extraSpinsGranted += 2;
          symMultAdd += 6.0;
          break;
      }
      return { ...oc, energy: oc.energy - 1 };
    });

    if (activatedNames.length === 0) {
      if (skippedForHp.length > 0) {
        showToast(
          `Không đủ Máu để hiến tế Nút Đỏ (${skippedForHp.join(', ')}) — cần giữ tối thiểu 1 HP.`
        );
      }
      return;
    }

    setOwnedCharms(nextOwnedCharms);
    setRoundBuffs((prev) => {
      const mergedWeights = { ...prev.symbolWeightBoost };
      (Object.keys(weightAdds) as CoreSymbolId[]).forEach((sym) => {
        mergedWeights[sym] = (mergedWeights[sym] || 0) + (weightAdds[sym] || 0);
      });
      return {
        ...prev,
        symbolWeightBoost: mergedWeights,
        symbolMultBonus: prev.symbolMultBonus + symMultAdd,
        patternMultBonus: prev.patternMultBonus + patMultAdd,
        roundLuckBonus: prev.roundLuckBonus + roundLuckAdd,
        nextSpinLuckBonus: prev.nextSpinLuckBonus + nextSpinLuckAdd,
        blockAllSixesThisRound: prev.blockAllSixesThisRound || blockSixes,
        doomsdayExtraCellsBonus:
          prev.doomsdayExtraCellsBonus + doomsdayExtraCellsAdd,
        doomsdayForceMaxRoll: prev.doomsdayForceMaxRoll || doomsdayForceMax,
        redButtonActivationsThisRound: prev.redButtonActivationsThisRound + 1,
      };
    });

    if (hpSacrifice > 0) {
      spendHpDirect(hpSacrifice, 'Hiến tế kỹ năng Nút Đỏ');
    }
    if (hpToHeal > 0) {
      healHp(hpToHeal);
    }
    if (shieldToGain > 0) {
      gainShield(shieldToGain);
    }
    if (extraSpinsGranted > 0) {
      setSpinsLeft((s) => s + extraSpinsGranted);
    }
    if (bonusXpGranted > 0) {
      addXpWithLevelUp(bonusXpGranted);
    }
    if (dryStreakAdd > 0) {
      setDrySpinStreak((s) => s + dryStreakAdd);
    }
    if (tributePointsAdd > 0) {
      setTributePoints((p) => p + tributePointsAdd);
      const tributeCount =
        stats.activeTraits.find((t) => t.trait.id === 'tribute')?.count ?? 0;
      if (tributeCount >= 4) {
        setDeityProgress((prev) => ({
          ...prev,
          tributePointsEarned: prev.tributePointsEarned + tributePointsAdd,
        }));
      }
    }

    setRedButtonUsedThisRound(true);
    recordCareerStats((s) => ({
      ...s,
      totalRedButtonPresses: s.totalRedButtonPresses + 1,
    }));
    audioEngine.playRedButton();
    const clockworkNote =
      stats.clockworkRedButtonBonus > 0
        ? ` · Cơ Giới +${Math.round(stats.clockworkRedButtonBonus * 100)}% thưởng cuối cả Hiệp`
        : '';
    showToast(
      skippedForHp.length > 0
        ? `Kích hoạt Nút Đỏ: ${activatedNames.join(', ')}${clockworkNote} (bỏ qua ${skippedForHp.join(', ')} do không đủ Máu).`
        : `Kích hoạt Nút Đỏ: ${activatedNames.join(', ')}${clockworkNote}.`
    );
  }, [
    isSpinBusy,
    roundInProgress,
    stats.redButtonSealed,
    stats.activeTraits,
    stats.clockworkRedButtonBonus,
    redButtonUsedThisRound,
    redButtonReadyCount,
    ownedCharms,
    blessedSymbol,
    addXpWithLevelUp,
    spendHpDirect,
    healHp,
    gainShield,
    showToast,
    recordCareerStats,
  ]);

  // Universal 6-6-6 Tactical Counterplay: ẤN TRỪ TÀ (6 Tickets, Deadline >= 10, blocks 100% of Số 6 for current round)
  const handleBuyEmergencySixWard = useCallback(() => {
    const WARD_COST = 6;
    if (isSpinBusy || !roundInProgress || deadline < 10) return;
    if (roundBuffs.blockAllSixesThisRound || contrabandWeapons.silverBulletsActive) {
      showToast('Hiệp này đã có Lá Chắn chặn 100% Số 6 rồi.');
      return;
    }
    if (tickets < WARD_COST) {
      showToast(`Cần ${WARD_COST} Ticket để kích hoạt Ấn Trừ Tà trong hiệp này.`);
      return;
    }
    setTickets((t) => t - WARD_COST);
    setRoundBuffs((prev) => ({ ...prev, blockAllSixesThisRound: true }));
    audioEngine.playBuy();
    showToast(
      `Ấn Trừ Tà (-${WARD_COST}T): Chặn 100% ô Số 6 & lời nguyền 6-6-6 trong suốt hiệp này!`
    );
  }, [
    isSpinBusy,
    roundInProgress,
    deadline,
    roundBuffs.blockAllSixesThisRound,
    contrabandWeapons.silverBulletsActive,
    tickets,
    showToast,
  ]);

  // Pay Debt (Requires >= 1 round played; applies Vault Carryover Cap, Tribute Streak & Contraband bounties)
  const handlePayDebt = useCallback(() => {
    if (isSpinBusy || roundsUsed < 1 || coins < deadlineConfig.debt) return;

    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setEatenCellsDisplay([]);
    setBeastFlightFx(null);
    setBeastFeedingFlightActive(false);
    setBeastSkillFx(null);
    const wasEarly = roundsUsed < 3;
    const ticketReward = getEarlyPayoffTicketReward(
      roundsUsed,
      stats.extraEarlyPayoffTickets
    );

    const bossTickets = deadlineConfig.boss?.rewardTickets ?? 0;
    const bossXp = deadlineConfig.boss?.rewardXp ?? 0;
    const bossIndexDefeated = deadlineConfig.boss?.index ?? 0;

    // Vault Carryover Cap prevents infinite coin snowball across deadlines (expanded by Tycoon)
    const nextDeadlineNum = deadline + 1;
    const nextCfg = getDeadlineConfig(nextDeadlineNum);
    const remainingAfterDebt = Math.max(0, coins - deadlineConfig.debt);
    
    // ĐẶC QUYỀN TRẢ SỚM: Nới trần két vừa phải (+6% Hiệp 1 / +3% Hiệp 2)
    const earlyVaultBonus = roundsUsed === 1 ? 0.06 : (roundsUsed === 2 ? 0.03 : 0);
    const finalVaultRatio = stats.vaultCarryoverRatio + earlyVaultBonus;

    const maxCarryover = Math.max(
      nextCfg.cost7Spins * 2,
      Math.round(nextCfg.debt * finalVaultRatio)
    );
    const keptCoins = Math.min(remainingAfterDebt, maxCarryover);
    const sweptExcess = Math.max(0, remainingAfterDebt - keptCoins);

    setCoins(keptCoins);
    setTickets((t) => t + ticketReward + bossTickets);
    setLastDeadlineWasEarly(wasEarly);
    setRoundInProgress(false);
    setSpinsLeft(0);
    setRoundEarnedCoins(0);
    roundEarnedRef.current = 0;
    sixReversalsThisRoundRef.current = 0;
    sixReversalCoinsThisRoundRef.current = 0;
    setRoundBuffs(createEmptyRoundBuffs());
    setRedButtonUsedThisRound(false);
    setContrabandWeapons(createEmptyContrabandWeapons());
    setFrozenCells([]);
    setBeastState((prev) =>
      prev.tidalPool !== 0 || prev.tidalStacks !== 0
        ? { ...prev, tidalPool: 0, tidalStacks: 0 }
        : prev
    );

    // Tribute Hold Streak increments when passing a deadline WITHOUT cashing out
    if (stats.tributeTier > 0) {
      if (!tributeClaimedThisDeadline) {
        setTributeStreak((s) => Math.min(5, s + 1));
      }
    } else {
      setTributeStreak(0);
    }

    // Contraband aggressive bounties: Boss Kill + Early Payoff Black Tokens
    let contrabandBonusTokens = 0;
    if (deadlineConfig.boss && stats.contrabandBossKillTokens > 0) {
      contrabandBonusTokens += stats.contrabandBossKillTokens;
    }
    if (wasEarly && stats.contrabandEarlyPayoffTokens > 0) {
      contrabandBonusTokens += stats.contrabandEarlyPayoffTokens;
    }
    if (contrabandBonusTokens > 0) {
      setBlackCoins((b) => b + contrabandBonusTokens);
    }

    // Deity Quest Progress on Deadline Payoff (Plutus-Rex early payoff & Imperator-Ω deadline clear)
    const tycoonCount =
      stats.activeTraits.find((t) => t.trait.id === 'tycoon')?.count ?? 0;
    const sovereignCount =
      stats.activeTraits.find((t) => t.trait.id === 'sovereign')?.count ?? 0;
    if ((wasEarly && tycoonCount >= 4) || sovereignCount >= 1) {
      setDeityProgress((prev) => ({
        ...prev,
        tycoonEarlyPayoffs:
          prev.tycoonEarlyPayoffs + (wasEarly && tycoonCount >= 4 ? 1 : 0),
        sovereignDeadlinesCleared:
          prev.sovereignDeadlinesCleared + (sovereignCount >= 1 ? 1 : 0),
      }));
    }

    // Recharge Red Button charms
    const rechargeAmt = 1 + stats.redButtonBonusCharges;
    const updatedCharms = ownedCharms.map((oc) => {
      const maxE = getMaxEnergyForCharm(oc.charmId, stats.redButtonBonusCharges);
      if (maxE <= 0) return oc;
      return { ...oc, energy: Math.min(maxE, oc.energy + rechargeAmt) };
    });
    setOwnedCharms(updatedCharms);

    // XP gain: +2 base + Boss XP + Scholar/Charm deadline XP
    const xpGain = 2 + bossXp + stats.xpBonusPerDeadline;
    const projectedLevel = addXpWithLevelUp(xpGain);

    audioEngine.playDeadlineClear();

    const nextBossesDefeated = deadlineConfig.boss
      ? Math.min(TOTAL_BOSSES, bossesDefeatedRef.current + 1)
      : bossesDefeatedRef.current;
    if (deadlineConfig.boss) {
      setBossesDefeatedCount(nextBossesDefeated);
      bossesDefeatedRef.current = nextBossesDefeated;
    }

    updateBestRun({
      highestDeadline: deadline,
      highestBossDefeated: Math.max(bossIndexDefeated, nextBossesDefeated),
    });

    // Victory after defeating Boss #50 at Deadline 52!
    const wasExactZero = deadline >= 10 && remainingAfterDebt === 0;
    const wasAtOneHp = deadline >= 20 && hpRef.current === 1;
    const wasOneSpinBossKill =
      deadline >= 20 && Boolean(deadlineConfig.boss) && deadlineSpinsUsedRef.current === 1;
    const defeatedBossId = deadlineConfig.boss?.id;
    const hasFourHorsemenActive = stats.activeTraits.some(
      (t) => t.trait.id === 'four_horsemen' && t.activeTierIndex >= 0
    );
    runConsecutiveUnpaidRef.current = 0;

    deadlineStatsRef.current = [
      ...deadlineStatsRef.current,
      {
        deadline,
        coinsEarned: deadlineCoinsEarnedRef.current,
        spinsUsed: deadlineSpinsUsedRef.current,
        early: wasEarly,
        bossId: defeatedBossId,
      },
    ];

    if (deadline === FINAL_CAMPAIGN_DEADLINE) {
      const wonCapstones = stats.activeTraits
        .filter(
          (t) =>
            t.activeTierIndex >= 0 &&
            t.activeTierIndex === t.trait.breakpoints.length - 1 &&
            Boolean(t.trait.breakpoints[t.activeTierIndex]?.capstone)
        )
        .map((t) => t.trait.id);
      if (stats.beastTamerActive && beastState.evolved && !wonCapstones.includes('beast_tamer')) {
        wonCapstones.push('beast_tamer');
      }
      updateBestRun({
        highestDeadline: FINAL_CAMPAIGN_DEADLINE,
        highestBossDefeated: TOTAL_BOSSES,
        victories: 1,
      });
      recordCareerStats((s) => ({
        ...s,
        totalVictories: s.totalVictories + 1,
        totalEarlyPayoffs: s.totalEarlyPayoffs + (wasEarly ? 1 : 0),
        totalRound1Payoffs: s.totalRound1Payoffs + (roundsUsed === 1 ? 1 : 0),
        totalBossesDefeated: s.totalBossesDefeated + (defeatedBossId ? 1 : 0),
        defeatedBossIds:
          defeatedBossId && !s.defeatedBossIds.includes(defeatedBossId)
            ? [...s.defeatedBossIds, defeatedBossId]
            : s.defeatedBossIds,
        encounteredBossIds:
          defeatedBossId && !s.encounteredBossIds.includes(defeatedBossId)
            ? [...s.encounteredBossIds, defeatedBossId]
            : s.encounteredBossIds,
        wonRunCapstoneTraitIds:
          wonCapstones.length > 0
            ? Array.from(new Set([...s.wonRunCapstoneTraitIds, ...wonCapstones]))
            : s.wonRunCapstoneTraitIds,
        exactZeroLeftoverPayoff: s.exactZeroLeftoverPayoff || wasExactZero,
        clearedDeadlineAtOneHp: s.clearedDeadlineAtOneHp || wasAtOneHp,
        oneSpinBossKill: s.oneSpinBossKill || wasOneSpinBossKill,
        wonRunNoDamage: s.wonRunNoDamage || !runTookHpDamageRef.current,
        wonRunNoUnpaidDebt: s.wonRunNoUnpaidDebt || !runHadUnpaidDebtRef.current,
        wonRunWithFourHorsemen: s.wonRunWithFourHorsemen || hasFourHorsemenActive,
        wonRunAtOneHp: s.wonRunAtOneHp || hpRef.current === 1,
        wonRunAtExact50Hp: s.wonRunAtExact50Hp || hpRef.current === 50,
      }));
      setPhase('VICTORY');
      return;
    }

    recordCareerStats((s) => ({
      ...s,
      totalEarlyPayoffs: s.totalEarlyPayoffs + (wasEarly ? 1 : 0),
      totalRound1Payoffs: s.totalRound1Payoffs + (roundsUsed === 1 ? 1 : 0),
      totalBossesDefeated: s.totalBossesDefeated + (defeatedBossId ? 1 : 0),
      defeatedBossIds:
        defeatedBossId && !s.defeatedBossIds.includes(defeatedBossId)
          ? [...s.defeatedBossIds, defeatedBossId]
          : s.defeatedBossIds,
      encounteredBossIds:
        defeatedBossId && !s.encounteredBossIds.includes(defeatedBossId)
          ? [...s.encounteredBossIds, defeatedBossId]
          : s.encounteredBossIds,
      exactZeroLeftoverPayoff: s.exactZeroLeftoverPayoff || wasExactZero,
      clearedDeadlineAtOneHp: s.clearedDeadlineAtOneHp || wasAtOneHp,
      oneSpinBossKill: s.oneSpinBossKill || wasOneSpinBossKill,
    }));

    const healedOnPayoff = stats.healOnPayoff > 0 ? healHp(stats.healOnPayoff) : 0;
    const healNote = healedOnPayoff > 0 ? ` · +${healedOnPayoff} Máu` : '';
    const contrabandNote =
      contrabandBonusTokens > 0 ? ` · +${contrabandBonusTokens} HHĐ` : '';
    const vaultNote =
      sweptExcess > 0
        ? ` · Két giữ tối đa ${formatMoney(keptCoins)} Φ`
        : (wasEarly ? ` · Đặc quyền nới Trần két +${roundsUsed === 1 ? '6%' : '3%'}` : '');

    if (deadlineConfig.grantAugmentAfter) {
      const choices = rollAugmentChoices(deadline, augmentIds);
      if (choices.length > 0) {
        const offeredIds = choices.map((c) => c.id);
        recordCareerStats((s) => {
          const missing = offeredIds.filter(
            (id) => !s.encounteredAugmentIds.includes(id)
          );
          return missing.length > 0
            ? {
                ...s,
                encounteredAugmentIds: [...s.encounteredAugmentIds, ...missing],
              }
            : s;
        });
        setAugmentChoices(choices);
        setAugmentRerolled([false, false, false]);
        setPendingNextDeadline(nextDeadlineNum);
        setPhase('AUGMENT_PICK');
        showToast(
          `Vượt Kỳ Hạn ${deadline} · +${ticketReward + bossTickets} Ticket${healNote}${contrabandNote} · Chọn Lõi Công Nghệ.`
        );
        return;
      }
    }

    showToast(
      `Vượt Kỳ Hạn ${deadline} · +${ticketReward + bossTickets} Ticket${
        wasEarly ? ' (Trả sớm)' : ''
      } · +${xpGain} XP${healNote}${contrabandNote}${vaultNote}.`
    );
    enterDeadline(nextDeadlineNum, updatedCharms, projectedLevel, stats.shieldPerDeadline);
  }, [
    isSpinBusy,
    roundsUsed,
    coins,
    deadlineConfig,
    clearAllTimers,
    stats.activeTraits,
    stats.extraEarlyPayoffTickets,
    stats.vaultCarryoverRatio,
    stats.tributeTier,
    stats.contrabandBossKillTokens,
    stats.contrabandEarlyPayoffTokens,
    stats.redButtonBonusCharges,
    stats.xpBonusPerDeadline,
    stats.healOnPayoff,
    stats.shieldPerDeadline,
    stats.beastTamerActive,
    beastState.evolved,
    tributeClaimedThisDeadline,
    ownedCharms,
    addXpWithLevelUp,
    healHp,
    deadline,
    augmentIds,
    updateBestRun,
    enterDeadline,
    showToast,
    recordCareerStats,
  ]);

  // Select Augment
  const handleSelectAugment = useCallback(
    (aug: AugmentDef) => {
      setAugmentIds((prev) => [...prev, aug.id]);
      recordCareerStats((s) => ({
        ...s,
        totalAugmentsPicked: s.totalAugmentsPicked + 1,
        discoveredAugmentIds: s.discoveredAugmentIds.includes(aug.id)
          ? s.discoveredAugmentIds
          : [...s.discoveredAugmentIds, aug.id],
        encounteredAugmentIds: s.encounteredAugmentIds.includes(aug.id)
          ? s.encounteredAugmentIds
          : [...s.encounteredAugmentIds, aug.id],
      }));
      audioEngine.playLevelUp();

      let bonusXp = 0;
      let extraMaxHpDelta = 0;
      let extraDeadlineShield = 0;
      let instantShield = 0;
      let instantHeal = 0;
      let fullHeal = false;
      let addedRedCharges = 0;

      if (aug.id === 'silver_extra_slot') {
        setTickets((t) => t + 1);
      } else if (aug.id === 'silver_fast_learner') {
        bonusXp = 12;
      } else if (aug.id === 'silver_ticket_windfall') {
        setTickets((t) => t + 3);
      } else if (aug.id === 'silver_merchant_ledger') {
        setCoins((c) => c + 200);
      } else if (aug.id === 'gold_compound_vault') {
        setCoins((c) => c + 300);
      } else if (aug.id === 'gold_overclocked_lever') {
        setTickets((t) => t + 2);
      } else if (aug.id === 'gold_ticket_mint') {
        setTickets((t) => t + 5);
      } else if (aug.id === 'gold_academy_grant') {
        bonusXp = 20;
      } else if (aug.id === 'prismatic_golden_expansion') {
        setTickets((t) => t + 6);
        bonusXp = 35;
      } else if (aug.id === 'prismatic_level13_ascension') {
        bonusXp = 50;
      } else if (aug.id === 'prismatic_mythic_forge') {
        setTickets((t) => t + 8);
      } else if (aug.id === 'silver_smuggler_stash') {
        setBlackCoins((b) => b + 100);
      } else if (aug.id === 'prismatic_black_armada') {
        setBlackCoins((b) => b + 80);
      } else if (aug.id === 'prismatic_tribute_overflow') {
        setTributePoints((p) => p + 180);
        const tributeCount =
          stats.activeTraits.find((t) => t.trait.id === 'tribute')?.count ?? 0;
        if (tributeCount >= 4) {
          setDeityProgress((prev) => ({
            ...prev,
            tributePointsEarned: prev.tributePointsEarned + 180,
          }));
        }
      } else if (aug.id === 'silver_iron_ward') {
        extraMaxHpDelta = 15;
        instantShield = 12;
        extraDeadlineShield = 6;
      } else if (aug.id === 'silver_blood_dividend') {
        spendHpDirect(10, 'Cổ Tức Huyết Mạch (-10 Máu)');
        setTickets((t) => t + 4);
      } else if (aug.id === 'silver_vital_spring') {
        instantHeal = 25;
      } else if (aug.id === 'gold_aegis_fortress') {
        extraMaxHpDelta = 30;
        extraDeadlineShield = 10;
      } else if (aug.id === 'gold_blood_market_vip') {
        instantHeal = 20;
      } else if (aug.id === 'prismatic_immortal_citadel') {
        extraMaxHpDelta = 45;
        fullHeal = true;
        instantShield = 20;
        extraDeadlineShield = 10;
      } else if (aug.id === 'prismatic_crimson_ascension') {
        const targetHp = Math.max(15, Math.round(maxHpRef.current * 0.35));
        if (hpRef.current > targetHp) {
          spendHpDirect(hpRef.current - targetHp, 'Thăng Hoa Huyết Thần');
        }
        instantShield = 18;
      } else if (aug.id === 'prismatic_soul_forged_vault') {
        extraMaxHpDelta = -20;
        extraDeadlineShield = 8;
        setTickets((t) => t + 5);
      } else if (aug.id === 'silver_crimson_battery') {
        addedRedCharges = 1;
      } else if (aug.id === 'prismatic_red_overdrive') {
        addedRedCharges = 4;
      }

      const nextMaxHpCap = Math.max(25, maxHpRef.current + extraMaxHpDelta);
      const nextMaxShieldCap = Math.max(20, Math.round(nextMaxHpCap * 0.40));
      if (hpRef.current > nextMaxHpCap) {
        hpRef.current = nextMaxHpCap;
        setHp(nextMaxHpCap);
      }
      if (shieldRef.current > nextMaxShieldCap) {
        shieldRef.current = nextMaxShieldCap;
        setShield(nextMaxShieldCap);
      }
      if (fullHeal) {
        healHp(nextMaxHpCap, nextMaxHpCap);
      } else if (instantHeal > 0) {
        healHp(instantHeal, nextMaxHpCap);
      }

      let nextOwnedCharms = ownedCharms;
      if (addedRedCharges > 0) {
        nextOwnedCharms = ownedCharms.map((oc) => {
          const def = CHARM_MAP[oc.charmId];
          if (!def?.redButton) return oc;
          const maxE = getMaxEnergyForCharm(
            oc.charmId,
            stats.redButtonBonusCharges + addedRedCharges
          );
          return { ...oc, energy: maxE };
        });
        setOwnedCharms(nextOwnedCharms);
      }

      const nextLevel = bonusXp > 0 ? addXpWithLevelUp(bonusXp) : level;
      const nextD = pendingNextDeadline ?? deadline + 1;
      showToast(`Đã kích hoạt Lõi Công Nghệ: ${aug.name}.`);
      // Pass instantShield into enterDeadline so carried-over Shield decays 50% first, then new Shield + Augment Shield is granted cleanly
      enterDeadline(
        nextD,
        nextOwnedCharms,
        nextLevel,
        stats.shieldPerDeadline + extraDeadlineShield + instantShield,
        nextMaxShieldCap
      );
    },
    [
      addXpWithLevelUp,
      level,
      pendingNextDeadline,
      deadline,
      showToast,
      enterDeadline,
      ownedCharms,
      stats.redButtonBonusCharges,
      stats.shieldPerDeadline,
      stats.activeTraits,
      spendHpDirect,
      healHp,
      gainShield,
      recordCareerStats,
    ]
  );

  const handleRerollAugmentSlot = useCallback(
    (index: number) => {
      if (augmentRerolled[index]) return;
      const currentIds = augmentChoices.map((a) => a.id);
      const replacement = rollSingleReplacementAugment(
        deadline,
        augmentIds,
        currentIds
      );
      if (!replacement) return;
      recordCareerStats((s) =>
        s.encounteredAugmentIds.includes(replacement.id)
          ? s
          : {
              ...s,
              encounteredAugmentIds: [...s.encounteredAugmentIds, replacement.id],
            }
      );
      setAugmentChoices((prev) =>
        prev.map((item, idx) => (idx === index ? replacement : item))
      );
      setAugmentRerolled((prev) =>
        prev.map((flag, idx) => (idx === index ? true : flag))
      );
      audioEngine.playBuy();
    },
    [augmentRerolled, augmentChoices, deadline, augmentIds, recordCareerStats]
  );

  // Shop Actions (5 slots)
  const handleBuyCharm = useCallback(
    (slotUid: string) => {
      if (isSpinBusy) return;
      const slot = shopSlots.find((s) => s.uid === slotUid && !s.sold);
      if (!slot) return;
      const def = CHARM_MAP[slot.charmId];
      if (!def) return;
      const effectiveHpCost = getEffectiveHpCost(def.hpCost, stats.hpCostDiscount);
      if (tickets < def.cost) return;
      if (effectiveHpCost > 0 && hpRef.current <= effectiveHpCost) {
        showToast(`Cần hơn ${effectiveHpCost} Máu để mua ${def.name} (không thể tự sát).`);
        return;
      }

      if (def.consumable) {
        if (def.cost > 0) {
          setTickets((t) => t - def.cost);
        }
        if (effectiveHpCost > 0) {
          spendHpDirect(effectiveHpCost, `Mua ${def.name}`);
        }
        setShopSlots((prev) =>
          prev.map((s) => (s.uid === slotUid ? { ...s, sold: true } : s))
        );
        if (def.id === 'clover_voucher') {
          setTickets((t) => t + 4);
          showToast('Dùng Phiếu Cỏ 4 Lá: Nhận ngay +4 Ticket.');
        } else if (def.id === 'car_battery') {
          setOwnedCharms((prev) =>
            prev.map((oc) => {
              const maxE = getMaxEnergyForCharm(
                oc.charmId,
                stats.redButtonBonusCharges
              );
              return maxE > 0 ? { ...oc, energy: maxE } : oc;
            })
          );
          setRedButtonUsedThisRound(false);
          showToast('Dùng Ắc Quy Xe Hơi: Nạp đầy 100% năng lượng & mở khóa lại Nút Đỏ hiệp này.');
        } else if (def.id === 'xp_tome') {
          addXpWithLevelUp(8);
          showToast('Đọc Sách Tri Thức Cổ: Nhận ngay +8 XP.');
        } else if (def.id === 'holy_water') {
          setRoundBuffs((prev) => ({
            ...prev,
            blockAllSixesThisRound: true,
            roundLuckBonus: prev.roundLuckBonus + 16,
          }));
          showToast('Dùng Lọ Nước Thánh: Chặn 100% Số 6 trong hiệp & +16 May Mắn.');
        } else if (def.id === 'vital_elixir') {
          const healed = healHp(28);
          const shielded = gainShield(8);
          showToast(
            `Uống Bình Sinh Lực Cổ: Hồi +${healed} Máu & tạo +${shielded} Khiên.`
          );
        } else if (def.id === 'crimson_transfusion') {
          const healed = healHp(50);
          const shielded = gainShield(18);
          setRoundBuffs((prev) => ({
            ...prev,
            roundLuckBonus: prev.roundLuckBonus + 12,
          }));
          showToast(
            `Truyền Túi Huyết Thanh Đỏ: Hồi +${healed} Máu · +${shielded} Khiên · +12 May Mắn hiệp này.`
          );
        }
        audioEngine.playCharmBuy(def.rarity);
        recordCareerStats((s) => ({
          ...s,
          totalConsumablesBought: s.totalConsumablesBought + 1,
          totalHpCharmsBought: s.totalHpCharmsBought + (effectiveHpCost > 0 ? 1 : 0),
          discoveredCharmIds: s.discoveredCharmIds.includes(def.id)
            ? s.discoveredCharmIds
            : [...s.discoveredCharmIds, def.id],
        }));
        return;
      }

      if (ownedCharms.length >= maxSlots) {
        showToast('Kệ Bùa đã đầy.');
        return;
      }

      if (def.isBeast && ownedCharms.some((c) => isBeastCharmId(c.charmId))) {
        showToast('Bạn chỉ có thể sở hữu tối đa 1 Thần Thú! Hãy bán Thần Thú hiện tại trước.');
        return;
      }

      if (def.cost > 0) {
        setTickets((t) => t - def.cost);
      }
      if (effectiveHpCost > 0) {
        const pushesBloodfury =
          def.traits.includes('bloodfury') && bloodfuryCountRef.current >= 3;
        spendHpDirect(effectiveHpCost, `Hiến máu mua ${def.name}`, pushesBloodfury);
      }
      setShopSlots((prev) =>
        prev.map((s) => (s.uid === slotUid ? { ...s, sold: true } : s))
      );

      const newCharm: OwnedCharm = {
        uid: nextUid('owned'),
        charmId: def.id,
        energy: getMaxEnergyForCharm(def.id, stats.redButtonBonusCharges),
        stacks: 0,
      };
      setOwnedCharms((prev) => [...prev, newCharm]);
      if (def.isBeast) {
        setBeastState(createBeastStateForId(def.id as BeastId));
        setFrozenCells([]);
        setPendingDragonEvolution(false);
      }
      recordCareerStats((s) => ({
        ...s,
        totalCharmsBought: s.totalCharmsBought + 1,
        totalHpCharmsBought: s.totalHpCharmsBought + (effectiveHpCost > 0 ? 1 : 0),
        discoveredCharmIds: s.discoveredCharmIds.includes(def.id)
          ? s.discoveredCharmIds
          : [...s.discoveredCharmIds, def.id],
      }));
      audioEngine.playCharmBuy(def.rarity);
      showToast(
        def.isBeast
          ? `Đã thu phục Thần Thú: ${def.name}! Các Thần Thú khác sẽ tạm ẩn khỏi Cửa Hàng.`
          : effectiveHpCost > 0
            ? `Đã trang bị ${def.name} (hiến tế -${effectiveHpCost} Máu).`
            : `Đã trang bị ${def.name}.`
      );
    },
    [
      isSpinBusy,
      shopSlots,
      tickets,
      ownedCharms,
      maxSlots,
      stats.redButtonBonusCharges,
      stats.hpCostDiscount,
      addXpWithLevelUp,
      spendHpDirect,
      healHp,
      gainShield,
      showToast,
      recordCareerStats,
    ]
  );

  const handleSellCharm = useCallback(
    (ownedUid: string) => {
      if (isSpinBusy) return;
      const target = ownedCharms.find((o) => o.uid === ownedUid);
      if (!target) return;
      const def = CHARM_MAP[target.charmId];
      const refund = getSellRefund(
        target.charmId,
        deadline,
        stats.sellRefundBonus
      );
      setOwnedCharms((prev) => prev.filter((o) => o.uid !== ownedUid));
      if (isBeastCharmId(target.charmId)) {
        setBeastState(createEmptyBeastState());
        setFrozenCells([]);
        setPendingDragonEvolution(false);
      }
      if (refund.tickets > 0) {
        setTickets((t) => t + refund.tickets);
      }
      setCoins((c) => c + refund.coins);
      recordCareerStats((s) => ({
        ...s,
        totalCharmsSold: s.totalCharmsSold + 1,
      }));
      audioEngine.playCoinGain();
      showToast(
        refund.tickets > 0
          ? `Đã bán ${def?.name ?? 'Bùa'}: +${refund.tickets} Ticket & +${formatMoney(refund.coins)} Φ.`
          : `Đã bán ${def?.name ?? 'Bùa'}: +${formatMoney(refund.coins)} Φ.`
      );
    },
    [isSpinBusy, ownedCharms, deadline, stats.sellRefundBonus, showToast, recordCareerStats]
  );

  const handleSelectDragonEvolution = useCallback(
    (form: DragonEvolution) => {
      const nextEvolved = applyDragonEvolution(beastState, form);
      setBeastState(nextEvolved);
      setPendingDragonEvolution(false);
      const formKey = `dragon_${form}`;
      recordCareerStats((s) => ({
        ...s,
        totalBeastEvolutions: s.totalBeastEvolutions + (!beastState.evolved ? 1 : 0),
        beastFormsEvolved: s.beastFormsEvolved.includes(formKey)
          ? s.beastFormsEvolved
          : [...s.beastFormsEvolved, formKey],
      }));
      showToast(
        `RỒNG CON TIẾN HÓA! ${getBeastDisplayName(nextEvolved)} đã thức tỉnh toàn lực!`
      );
      audioEngine.playBeastEvolve();
    },
    [beastState, recordCareerStats, showToast]
  );

  const handleRerollShop = useCallback(() => {
    if (isSpinBusy || coins < rerollCost) return;
    setCoins((c) => c - rerollCost);
    setRerollsThisDeadline((n) => n + 1);
    setShopSlots(rollShop(level, ownedCharms));
    setShopLocked(false);
    recordCareerStats((s) => ({
      ...s,
      totalRerolls: s.totalRerolls + 1,
    }));
    audioEngine.playBuy();
  }, [isSpinBusy, coins, rerollCost, level, ownedCharms, recordCareerStats]);

  const handleBuyXpBulk = useCallback(
    (maxClicks: number) => {
      if (isSpinBusy || level >= MAX_LEVEL || maxClicks <= 0) return;
      let curLv = level;
      let curXp = xp;
      let remCoins = coins;
      let clicksDone = 0;
      let leveledUp = false;

      for (let i = 0; i < maxClicks && curLv < MAX_LEVEL; i++) {
        const cfg = getLevelConfig(curLv);
        const clickCost = Math.max(
          1,
          Math.round(cfg.xpBuyCost * (1 - stats.xpCostDiscount))
        );
        if (remCoins < clickCost) break;
        remCoins -= clickCost;
        curXp += 4;
        clicksDone += 1;

        while (curLv < MAX_LEVEL) {
          const need = getLevelConfig(curLv).xpToNext;
          if (curXp >= need) {
            curXp -= need;
            curLv += 1;
            leveledUp = true;
          } else {
            break;
          }
        }
        if (curLv >= MAX_LEVEL) curXp = 0;
      }

      if (clicksDone === 0) return;

      setCoins(remCoins);
      setLevel(curLv);
      setXp(curXp);
      recordCareerStats((s) => ({
        ...s,
        totalXpBuys: s.totalXpBuys + clicksDone,
      }));

      if (leveledUp) {
        audioEngine.playLevelUp();
        showToast(
          level < 8 && curLv >= 8
            ? 'Đạt Cấp 8 · Mở khóa Bùa Huyền Thoại!'
            : level < 5 && curLv >= 5
              ? 'Đạt Cấp 5 · Mở khóa Bùa Sử Thi!'
              : level < 2 && curLv >= 2
                ? 'Đạt Cấp 2 · Mở khóa Bùa Rất Hiếm!'
                : `Đạt Cấp ${curLv}/${MAX_LEVEL} · Thêm ô Bùa & tăng tỉ lệ Bùa hiếm.`
        );
      } else {
        audioEngine.playBuy();
      }
    },
    [isSpinBusy, level, xp, coins, stats.xpCostDiscount, recordCareerStats, showToast]
  );

  const handleBuyXp = useCallback(() => {
    handleBuyXpBulk(1);
  }, [handleBuyXpBulk]);

  const handleBuyXpToNextLevel = useCallback(() => {
    if (isSpinBusy || level >= MAX_LEVEL) return;
    const clicksNeeded = Math.max(1, Math.ceil((levelCfg.xpToNext - xp) / 4));
    handleBuyXpBulk(clicksNeeded);
  }, [isSpinBusy, level, levelCfg.xpToNext, xp, handleBuyXpBulk]);

  // Tribute (Hòm Phúc Lộc) All-In Cashout — consumes ALL points into highest unlocked chest & resets Hold Streak
  const handleCashoutTribute = useCallback(() => {
    if (isSpinBusy) return;
    if (stats.tributeTier < 1) {
      showToast('Cần kích hoạt mốc (2) Tộc Hòm Phúc Lộc trở lên mới có thể Đập Hòm.');
      return;
    }
    if (tributeClaimedThisDeadline) {
      showToast('Bạn đã Đập Hòm Phúc Lộc trong Kỳ hạn này rồi. Qua Kỳ hạn sau để tiếp tục.');
      return;
    }

    const preview = getTributeAllInPreview(tributePoints, deadlineConfig.debt);
    if (!preview) return;

    setTributeClaimedThisDeadline(true);
    setTributePoints(0);
    setTributeStreak(0);
    setCoins((c) => c + preview.coins);
    setTickets((t) => t + preview.tickets);

    const nextLevel = addXpWithLevelUp(preview.xp);
    let slotDelta = 0;
    if (preview.grantsSlot && tributeBonusSlots < 1) {
      setTributeBonusSlots(1);
      slotDelta = 1;
    }
    if (preview.permSymMult > 0) {
      setTributeBonusSymMult(
        (v) => Math.round((v + preview.permSymMult) * 100) / 100
      );
    }
    if (preview.permPatMult > 0) {
      setTributeBonusPatMult(
        (v) => Math.round((v + preview.permPatMult) * 100) / 100
      );
    }

    const nextMaxSlots =
      getLevelConfig(nextLevel).slots + stats.extraCharmSlots + slotDelta;
    let extraCharmMsg = '';
    let grantedCharmId: string | null = null;
    if (preview.grantsFreeRarity) {
      const ownedSet = new Set(ownedCharms.map((o) => o.charmId));
      const pool = CHARMS.filter(
        (c) =>
          c.rarity === preview.grantsFreeRarity &&
          !c.consumable &&
          !c.exclusive &&
          !c.isBeast &&
          !ownedSet.has(c.id)
      );
      if (ownedCharms.length < nextMaxSlots && pool.length > 0) {
        const picked = pool[Math.floor(Math.random() * pool.length)];
        grantedCharmId = picked.id;
        setOwnedCharms((prev) => [
          ...prev,
          {
            uid: nextUid('owned'),
            charmId: picked.id,
            energy: getMaxEnergyForCharm(picked.id, stats.redButtonBonusCharges),
            stacks: 0,
          },
        ]);
        extraCharmMsg = ` · Tặng Bùa: ${picked.name}.`;
      } else {
        const fallbackTickets = preview.grantsFreeRarity === 'legendary' ? 5 : 3;
        setTickets((t) => t + fallbackTickets);
        extraCharmMsg = ` · Kệ đầy nên đổi thành +${fallbackTickets} Ticket.`;
      }
    }

    const cashedOutPoints = tributePoints;
    runTributeCashoutsRef.current += 1;
    if (preview.coins > 0) {
      runCoinsEarnedRef.current += preview.coins;
      deadlineCoinsEarnedRef.current += preview.coins;
    }
    recordCareerStats((s) => ({
      ...s,
      totalTributeCashouts: s.totalTributeCashouts + 1,
      maxTributeCashoutPoints: Math.max(s.maxTributeCashoutPoints, cashedOutPoints),
      totalCoinsEarned: s.totalCoinsEarned + Math.max(0, preview.coins),
      discoveredCharmIds:
        grantedCharmId && !s.discoveredCharmIds.includes(grantedCharmId)
          ? [...s.discoveredCharmIds, grantedCharmId]
          : s.discoveredCharmIds,
    }));
    audioEngine.playLevelUp();
    showToast(
      `Đập ${preview.tierLabel} Toàn Phần: +${formatMoney(preview.coins)} Φ · +${preview.tickets}T · +${preview.xp} XP${extraCharmMsg}`
    );
  }, [
    isSpinBusy,
    tributeClaimedThisDeadline,
    tributePoints,
    tributeBonusSlots,
    stats.tributeTier,
    stats.extraCharmSlots,
    stats.redButtonBonusCharges,
    deadlineConfig.debt,
    addXpWithLevelUp,
    ownedCharms,
    showToast,
    recordCareerStats,
  ]);

  // Contraband (Kho Ngoại Binh) Arms Dealer — 3 Tactical Boss-Counter Weapons & 4 High-Risk Smuggled Upgrades
  const handleBuyBlackMarketItem = useCallback(
    (itemId: string, selectedTraitId?: TraitId) => {
      if (isSpinBusy) return;
      if (stats.contrabandTier < 1) {
        showToast('Cần kích hoạt mốc (2) Tộc Ngoại Binh trở lên mới có thể mua tại Chợ Đen.');
        return;
      }
      const item = BLACK_MARKET_ITEMS.find((i) => i.id === itemId);
      if (!item) return;

      const activeBreakpointNum =
        stats.contrabandTier >= 3
          ? 6
          : stats.contrabandTier === 2
            ? 4
            : stats.contrabandTier === 1
              ? 2
              : 0;
      if (activeBreakpointNum < item.requiredTier) return;

      const effectiveCost = Math.max(
        3,
        Math.round(item.cost * (1 - stats.contrabandDiscount))
      );
      if (blackCoins < effectiveCost) return;

      // Prevent duplicate tactical activations or exceeding smuggled limits
      if (item.id === 'bm_overdrive' && contrabandWeapons.roundOverdriveActive) return;
      if (item.id === 'bm_boss_breaker' && contrabandWeapons.bossBreakerActive) return;
      if (item.id === 'bm_silver_bullets' && contrabandWeapons.silverBulletsActive) return;
      if (item.id === 'bm_smuggled_map_symbol' && (blackMarketBuffs.smuggledMapSymbolPurchases ?? 0) >= 10) return;
      if (item.id === 'bm_smuggled_map_pattern' && (blackMarketBuffs.smuggledMapPatternPurchases ?? 0) >= 10) return;
      if (item.id === 'bm_smuggled_map_luck' && (blackMarketBuffs.smuggledMapLuckPurchases ?? 0) >= 10) return;
      if (item.id === 'bm_iron_anchor' && blackMarketBuffs.anchorPurchases >= 3) return;
      if (item.id === 'bm_admiral_pact' && blackMarketBuffs.vaultPurchases >= 2) return;
      const totalTraitEmblemsBought = Object.values(
        blackMarketBuffs.traitBonusCounts ?? {}
      ).reduce((sum, count) => sum + (count ?? 0), 0);
      if (
        item.id === 'bm_trait_emblem' &&
        (totalTraitEmblemsBought >= 1 || !selectedTraitId || !TRAITS[selectedTraitId])
      ) {
        return;
      }

      if (item.charmGrantId) {
        if (ownedCharms.some((c) => c.charmId === item.charmGrantId)) return;
        if (ownedCharms.length >= maxSlots) {
          showToast('Kệ Bùa đã đầy.');
          return;
        }
      }

      setBlackCoins((b) => b - effectiveCost);
      const contrabandCount =
        stats.activeTraits.find((t) => t.trait.id === 'contraband')?.count ?? 0;
      if (contrabandCount >= 4) {
        setDeityProgress((prev) => ({
          ...prev,
          blackCoinsSpent: prev.blackCoinsSpent + effectiveCost,
        }));
      }

      switch (item.id) {
        case 'bm_overdrive':
          setContrabandWeapons((prev) => ({ ...prev, roundOverdriveActive: true }));
          break;
        case 'bm_boss_breaker':
          setContrabandWeapons((prev) => ({ ...prev, bossBreakerActive: true }));
          break;
        case 'bm_silver_bullets':
          setContrabandWeapons((prev) => ({ ...prev, silverBulletsActive: true }));
          break;
        case 'bm_smuggled_map_symbol':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            symbolMultBonus: Math.round((prev.symbolMultBonus + 0.64) * 100) / 100,
            taxPenalty: Math.round((prev.taxPenalty + 0.01) * 1000) / 1000,
            smuggledMapSymbolPurchases: (prev.smuggledMapSymbolPurchases ?? 0) + 1,
          }));
          break;
        case 'bm_smuggled_map_pattern':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            patternMultBonus: Math.round((prev.patternMultBonus + 0.72) * 100) / 100,
            taxPenalty: Math.round((prev.taxPenalty + 0.01) * 1000) / 1000,
            smuggledMapPatternPurchases: (prev.smuggledMapPatternPurchases ?? 0) + 1,
          }));
          break;
        case 'bm_smuggled_map_luck':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            luckBonus: Math.round((prev.luckBonus + 4.8) * 10) / 10,
            taxPenalty: Math.round((prev.taxPenalty + 0.01) * 1000) / 1000,
            smuggledMapLuckPurchases: (prev.smuggledMapLuckPurchases ?? 0) + 1,
          }));
          break;
        case 'bm_iron_anchor':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            extraSpins: prev.extraSpins + 1,
            anchorPurchases: prev.anchorPurchases + 1,
          }));
          break;
        case 'bm_gilded_cannon':
          if (item.charmGrantId) {
            setOwnedCharms((prev) => [
              ...prev,
              {
                uid: nextUid('owned'),
                charmId: item.charmGrantId!,
                energy: getMaxEnergyForCharm(
                  item.charmGrantId!,
                  stats.redButtonBonusCharges
                ),
                stacks: 0,
              },
            ]);
          }
          break;
        case 'bm_admiral_pact':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            extraSlots: prev.extraSlots + 1,
            finalMultBonus: Math.round((prev.finalMultBonus + 0.18) * 100) / 100,
            sixRiskPenalty: Math.round((prev.sixRiskPenalty + 3.0) * 10) / 10,
            vaultPurchases: prev.vaultPurchases + 1,
          }));
          break;
        case 'bm_trait_emblem':
          if (selectedTraitId) {
            setBlackMarketBuffs((prev) => ({
              ...prev,
              traitBonusCounts: {
                ...(prev.traitBonusCounts ?? {}),
                [selectedTraitId]: (prev.traitBonusCounts?.[selectedTraitId] ?? 0) + 1,
              },
            }));
          }
          break;
      }

      runBlackCoinsSpentRef.current += effectiveCost;
      recordCareerStats((s) => ({
        ...s,
        totalBlackCoinsSpent: s.totalBlackCoinsSpent + effectiveCost,
        totalContrabandWeaponsUsed:
          s.totalContrabandWeaponsUsed + (item.category === 'tactical' ? 1 : 0),
        discoveredCharmIds:
          item.charmGrantId && !s.discoveredCharmIds.includes(item.charmGrantId)
            ? [...s.discoveredCharmIds, item.charmGrantId]
            : s.discoveredCharmIds,
      }));
      audioEngine.playCharmBuy(
        item.charmGrantId ? 'legendary' : item.category === 'tactical' ? 'epic' : 'rare'
      );
      showToast(
        item.id === 'bm_trait_emblem' && selectedTraitId
          ? `Ấn Ký Vạn Tộc: +1 mốc ${TRAITS[selectedTraitId].name}.`
          : item.category === 'tactical'
            ? `Vũ Khí Ngoại Binh đã nạp: ${item.name}.`
            : `Hàng Lậu Chợ Đen: Đã mua ${item.name}.`
      );
    },
    [
      isSpinBusy,
      stats.activeTraits,
      stats.contrabandTier,
      stats.contrabandDiscount,
      stats.redButtonBonusCharges,
      blackCoins,
      contrabandWeapons,
      blackMarketBuffs.smuggledMapSymbolPurchases,
      blackMarketBuffs.smuggledMapPatternPurchases,
      blackMarketBuffs.smuggledMapLuckPurchases,
      blackMarketBuffs.anchorPurchases,
      blackMarketBuffs.vaultPurchases,
      blackMarketBuffs.traitBonusCounts,
      ownedCharms,
      maxSlots,
      showToast,
      recordCareerStats,
    ]
  );

  const handleSelectBlessedSymbol = useCallback(
    (sym: CoreSymbolId) => {
      if (isSpinBusy) return;
      setBlessedSymbol(sym);
      audioEngine.playBuy();
      showToast(
        `Ban Phước đã chọn: ${SYMBOLS[sym].name} (+tỉ lệ xuất hiện & giá trị gốc).`
      );
    },
    [isSpinBusy, showToast]
  );

  const handleResolveUnpaidDeadline = useCallback(() => {
    if (
      isSpinBusy ||
      roundInProgress ||
      roundsUsed < 3 ||
      coins >= deadlineConfig.debt
    ) {
      return;
    }

    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setEatenCellsDisplay([]);
    setBeastFlightFx(null);
    setBeastFeedingFlightActive(false);
    setBeastSkillFx(null);

    const penalty = calculateUnpaidDebtHpLoss(
      coins,
      deadlineConfig.debt,
      hpRef.current,
      maxHp,
      shieldRef.current,
      stats.hpDamageReduction
    );

    // Collect remaining coins toward partial debt
    setCoins(0);
    setRoundInProgress(false);
    setSpinsLeft(0);
    setRoundEarnedCoins(0);
    roundEarnedRef.current = 0;
    sixReversalsThisRoundRef.current = 0;
    sixReversalCoinsThisRoundRef.current = 0;
    setRoundBuffs(createEmptyRoundBuffs());
    setRedButtonUsedThisRound(false);
    setContrabandWeapons(createEmptyContrabandWeapons());
    setFrozenCells([]);
    setBeastState((prev) =>
      prev.tidalPool !== 0 || prev.tidalStacks !== 0
        ? { ...prev, tidalPool: 0, tidalStacks: 0 }
        : prev
    );
    setLastDeadlineWasEarly(false);
    setTributeStreak(0);

    const dmgRes = triggerHpDamage(
      penalty.rawHpLoss,
      'debt',
      penalty.shieldAbsorbed > 0 && penalty.hpLoss === 0
        ? `Thiếu ${penalty.missingPercentLabel} nợ · Khiên chặn toàn bộ (${penalty.shieldAbsorbed})`
        : `Thiếu ${penalty.missingPercentLabel} nợ (-${penalty.hpLoss} Máu)`
    );

    runHadUnpaidDebtRef.current = true;

    if (dmgRes.isLethal) {
      setIsResolvingFatalDamage(true);
      setGameOverDetails({
        reason: 'unpaid_debt',
        hpLoss: dmgRes.actualHpLoss,
        missingDebt: penalty.missingDebt,
        missingPercentLabel: penalty.missingPercentLabel,
      });
      showToast(
        `Thiếu ${penalty.missingPercentLabel} nợ · Trừ ${dmgRes.actualHpLoss} Máu — Kiệt sức (0/${maxHp} HP)!`
      );
      scheduleTimer(() => {
        audioEngine.playGameOver();
        updateBestRun({
          highestDeadline: deadline,
          highestBossDefeated: bossesDefeatedRef.current,
        });
        recordCareerStats((s) => ({
          ...s,
          totalGameOvers: s.totalGameOvers + 1,
          diedToUnpaidDebt: true,
          diedAtDeadline52:
            s.diedAtDeadline52 || deadline === FINAL_CAMPAIGN_DEADLINE,
        }));
        setIsResolvingFatalDamage(false);
        setPhase('GAME_OVER');
      }, 800);
      return;
    }

    runConsecutiveUnpaidRef.current += 1;
    const streakNow = runConsecutiveUnpaidRef.current;
    recordCareerStats((s) => ({
      ...s,
      maxConsecutiveUnpaidPenalties: Math.max(
        s.maxConsecutiveUnpaidPenalties,
        streakNow
      ),
    }));

    // Survived with HP > 0: recharge Red Button charms and proceed
    const rechargeAmt = 1 + stats.redButtonBonusCharges;
    const updatedCharms = ownedCharms.map((oc) => {
      const maxE = getMaxEnergyForCharm(oc.charmId, stats.redButtonBonusCharges);
      if (maxE <= 0) return oc;
      return { ...oc, energy: Math.min(maxE, oc.energy + rechargeAmt) };
    });
    setOwnedCharms(updatedCharms);

    const isFinalBossUnpaid = deadline === FINAL_CAMPAIGN_DEADLINE;
    const nextDeadlineNum = isFinalBossUnpaid ? deadline : deadline + 1;

    const dmgDesc =
      dmgRes.actualHpLoss === 0 && dmgRes.shieldAbsorbed > 0
        ? `Khiên chặn trọn ${dmgRes.shieldAbsorbed} sát thương (còn ${dmgRes.nextShield} Khiên)`
        : dmgRes.shieldAbsorbed > 0
          ? `Khiên chặn ${dmgRes.shieldAbsorbed}, mất ${dmgRes.actualHpLoss} Máu (còn ${dmgRes.nextHp}/${maxHp} HP)`
          : `Mất ${dmgRes.actualHpLoss} Máu (còn ${dmgRes.nextHp}/${maxHp} HP)`;

    showToast(
      isFinalBossUnpaid
        ? `Thiếu ${penalty.missingPercentLabel} nợ Boss Chung Kết! ${dmgDesc} — Tái đấu Kỳ hạn ${deadline} với 0 Φ.`
        : `Chịu phạt thiếu ${penalty.missingPercentLabel} nợ · ${dmgDesc}. Bước sang Kỳ hạn ${nextDeadlineNum} với 0 Φ.`
    );
    deadlineStatsRef.current = [
      ...deadlineStatsRef.current,
      {
        deadline,
        coinsEarned: deadlineCoinsEarnedRef.current,
        spinsUsed: deadlineSpinsUsedRef.current,
        early: false,
        bossId: deadlineConfig.boss?.id,
      },
    ];
    enterDeadline(nextDeadlineNum, updatedCharms, level, stats.shieldPerDeadline);
  }, [
    isSpinBusy,
    roundInProgress,
    roundsUsed,
    coins,
    deadlineConfig.debt,
    maxHp,
    stats.hpDamageReduction,
    stats.shieldPerDeadline,
    clearAllTimers,
    triggerHpDamage,
    scheduleTimer,
    updateBestRun,
    deadline,
    stats.redButtonBonusCharges,
    ownedCharms,
    enterDeadline,
    level,
    showToast,
    recordCareerStats,
  ]);

  const handleTogglePinDeity = useCallback(
    (traitId: TraitId) => {
      if (unlockedDeities.length >= 1) return;
      setPinnedDeityId((cur) => {
        const next = cur === traitId ? null : traitId;
        if (next) {
          const isKnownDeity =
            achievementSaveRef.current.stats.awakenedDeityIds.includes(next);
          const deityLabel = isKnownDeity
            ? DEITIES[next].name
            : `Thần ??? (${TRAITS[next].name})`;
          showToast(
            `Đã ghim Thần mục tiêu: ${deityLabel}. Các Thần khác sẽ bị khóa triệu hồi cho tới khi bỏ ghim.`
          );
        } else {
          showToast('Đã bỏ ghim Thần mục tiêu — mọi Thần đạt nhiệm vụ đều có thể giáng lâm.');
        }
        return next;
      });
    },
    [unlockedDeities.length, showToast]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioEngine.setMuted(next);
      if (!next) {
        audioEngine.ensureBgmPlaying();
      }
      return next;
    });
  }, []);

  // Detect Trait Breakpoint Activations / Upgrades -> Sound + Jump/Glow + Screen FX
  useEffect(() => {
    if (phase === 'TITLE_MENU') {
      prevTraitTiersRef.current = null;
      return;
    }

    const currMap: Partial<Record<TraitId, number>> = {};
    for (const item of stats.activeTraits) {
      currMap[item.trait.id] = item.activeTierIndex;
    }

    if (prevTraitTiersRef.current === null) {
      prevTraitTiersRef.current = currMap;
      return;
    }

    const prevMap = prevTraitTiersRef.current;
    const newlyActivated: TraitActivationEvent[] = [];

    for (const item of stats.activeTraits) {
      const prevTier = prevMap[item.trait.id] ?? -1;
      if (item.activeTierIndex > prevTier && item.activeTierIndex >= 0) {
        traitEventSeqRef.current += 1;
        newlyActivated.push({
          uid: traitEventSeqRef.current,
          traitId: item.trait.id,
          traitName: item.trait.name,
          tierCount: item.activeBreakpoint,
          isUnique: Boolean(item.trait.unique),
          accentHex: item.trait.accentHex,
          blessedSymbol,
        });
      }
    }

    prevTraitTiersRef.current = currMap;

    if (newlyActivated.length === 0) return;

    newlyActivated.forEach((ev, idx) => {
      const audioTimerId = window.setTimeout(() => {
        traitAudioTimersRef.current = traitAudioTimersRef.current.filter(
          (id) => id !== audioTimerId
        );
        audioEngine.playTraitActivate(ev.traitId);
      }, 200 + idx * 260);
      traitAudioTimersRef.current.push(audioTimerId);

      const prevPulseTimer = traitPulseTimersRef.current[ev.traitId];
      if (prevPulseTimer !== undefined) {
        window.clearTimeout(prevPulseTimer);
      }
      setPulsingTraits((prev) => ({ ...prev, [ev.traitId]: ev.uid }));
      traitPulseTimersRef.current[ev.traitId] = window.setTimeout(() => {
        setPulsingTraits((prev) => {
          if (prev[ev.traitId] !== ev.uid) return prev;
          const next = { ...prev };
          delete next[ev.traitId];
          return next;
        });
        delete traitPulseTimersRef.current[ev.traitId];
      }, 2350);
    });

    setTraitFxEvents((prev) => [...prev.slice(-16), ...newlyActivated]);

    const featured = newlyActivated[newlyActivated.length - 1];
    setTraitBanner(featured);
    if (traitBannerTimerRef.current !== null) {
      window.clearTimeout(traitBannerTimerRef.current);
    }
    traitBannerTimerRef.current = window.setTimeout(() => {
      setTraitBanner((cur) => (cur?.uid === featured.uid ? null : cur));
      traitBannerTimerRef.current = null;
    }, 2500);
  }, [phase, stats.activeTraits, blessedSymbol]);

  // Detect Deity Awakening when any Trait's Ultra-Hard Quest is fulfilled (MAX 1 Deity per run)
  useEffect(() => {
    if (phase === 'TITLE_MENU' || unlockedDeities.length >= 1) return;

    const newlyUnlocked: TraitId[] = [];
    for (const deity of DEITY_LIST) {
      if (unlockedDeities.includes(deity.traitId)) continue;
      if (pinnedDeityId !== null && deity.traitId !== pinnedDeityId) continue;
      const status = evaluateDeityQuestStatus(deity.traitId, {
        progress: deityProgress,
        activeTraits: stats.activeTraits,
        level,
        augmentCount: augmentIds.length,
        tributePoints,
      });
      if (status.readyToUnlock) {
        newlyUnlocked.push(deity.traitId);
        break;
      }
    }

    if (newlyUnlocked.length === 0) return;

    const chosen = newlyUnlocked[0];
    const chosenDef = DEITIES[chosen];
    setUnlockedDeities([chosen]);
    setPinnedDeityId(null);
    setFeaturedDeity(chosen);
    setDeityEmergeKey(`${chosen}-${Date.now()}`);
    setDeityAwakenBanner(chosen);
    setShakeMachine(true);
    scheduleTimer(() => setShakeMachine(false), 380);
    audioEngine.playDeityAwaken();
    recordCareerStats((s) => ({
      ...s,
      awakenedDeityIds: s.awakenedDeityIds.includes(chosen)
        ? s.awakenedDeityIds
        : [...s.awakenedDeityIds, chosen],
      awakenedThanatos: s.awakenedThanatos || chosen === 'four_horsemen',
    }));
    showToast(
      (chosenDef.traitBonus ?? 2) > 0
        ? `THẦN GIÁNG LÂM. ${chosenDef.name} (${chosenDef.title}) là Vị Thần Hộ Mệnh duy nhất của ván này (+${chosenDef.traitBonus ?? 2} mốc & ${chosenDef.powerName}).`
        : `THẦN GIÁNG LÂM. ${chosenDef.name} (${chosenDef.title}) là Vị Thần Hộ Mệnh duy nhất của ván này (Phá Trần Lv.10+ & ${chosenDef.powerName}).`
    );

    if (deityBannerTimerRef.current !== null) {
      window.clearTimeout(deityBannerTimerRef.current);
    }
    deityBannerTimerRef.current = window.setTimeout(() => {
      setDeityAwakenBanner((cur) => (cur === chosen ? null : cur));
      deityBannerTimerRef.current = null;
    }, 3600);
  }, [
    phase,
    deityProgress,
    stats.activeTraits,
    level,
    augmentIds.length,
    tributePoints,
    unlockedDeities,
    pinnedDeityId,
    scheduleTimer,
    showToast,
    recordCareerStats,
  ]);

  // Reactive Career Peak & Collection Tracker (only writes when a record/collection actually advances)
  useEffect(() => {
    if (phase === 'TITLE_MENU') return;

    const prev = achievementSaveRef.current.stats;
    const activeTraitCount = stats.activeTraits.filter(
      (t) => t.activeTierIndex >= 0
    ).length;
    const combinedMult =
      Math.round(stats.symbolMult * stats.patternMult * 100) / 100;
    const ownedIds = ownedCharms.map((o) => o.charmId);
    const hasAllThreeHorsemen =
      ownedIds.includes('pale_warhorse') &&
      ownedIds.includes('crimson_warhorse') &&
      ownedIds.includes('obsidian_warhorse');
    const hasUniqueTrait = stats.activeTraits.some(
      (t) => Boolean(t.trait.unique) && t.count >= 1
    );
    const hasFourHorsemenMax = stats.activeTraits.some(
      (t) => t.trait.id === 'four_horsemen' && t.count >= 4
    );

    const missingCharms = ownedIds.filter(
      (id) => !prev.discoveredCharmIds.includes(id)
    );
    const newCapstoneTraits = stats.activeTraits
      .filter(
        (t) =>
          t.activeTierIndex >= 0 &&
          t.activeTierIndex === t.trait.breakpoints.length - 1 &&
          Boolean(t.trait.breakpoints[t.activeTierIndex]?.capstone) &&
          !prev.capstoneTraitIds.includes(t.trait.id)
      )
      .map((t) => t.trait.id);
    if (
      stats.beastTamerActive &&
      beastState.evolved &&
      !prev.capstoneTraitIds.includes('beast_tamer') &&
      !newCapstoneTraits.includes('beast_tamer')
    ) {
      newCapstoneTraits.push('beast_tamer');
    }

    const needsUpdate =
      level > prev.maxLevelReached ||
      tickets > prev.maxTicketsHeld ||
      shield > prev.maxShieldHeld ||
      hp > prev.maxHpHeld ||
      stats.maxHp < prev.minMaxHpReached ||
      activeTraitCount > prev.maxActiveTraitsSimultaneous ||
      ownedCharms.length > prev.maxCharmsOwnedSimultaneous ||
      stats.luck > prev.maxLuckReached ||
      combinedMult > prev.maxCombinedMultReached ||
      (hasAllThreeHorsemen && !prev.ownedAllThreeHorsemen) ||
      (hasUniqueTrait && !prev.ownedUniqueCharm) ||
      (hasFourHorsemenMax && !prev.reachedFourHorsemenCapstone) ||
      missingCharms.length > 0 ||
      newCapstoneTraits.length > 0;

    if (!needsUpdate) return;

    recordCareerStats((s) => ({
      ...s,
      maxLevelReached: Math.max(s.maxLevelReached, level),
      maxTicketsHeld: Math.max(s.maxTicketsHeld, tickets),
      maxShieldHeld: Math.max(s.maxShieldHeld, shield),
      maxHpHeld: Math.max(s.maxHpHeld, hp),
      minMaxHpReached: Math.min(s.minMaxHpReached, stats.maxHp),
      maxActiveTraitsSimultaneous: Math.max(
        s.maxActiveTraitsSimultaneous,
        activeTraitCount
      ),
      maxCharmsOwnedSimultaneous: Math.max(
        s.maxCharmsOwnedSimultaneous,
        ownedCharms.length
      ),
      maxLuckReached: Math.max(s.maxLuckReached, stats.luck),
      maxCombinedMultReached: Math.max(s.maxCombinedMultReached, combinedMult),
      ownedAllThreeHorsemen: s.ownedAllThreeHorsemen || hasAllThreeHorsemen,
      ownedUniqueCharm: s.ownedUniqueCharm || hasUniqueTrait,
      reachedFourHorsemenCapstone:
        s.reachedFourHorsemenCapstone || hasFourHorsemenMax,
      discoveredCharmIds:
        missingCharms.length > 0
          ? Array.from(new Set([...s.discoveredCharmIds, ...missingCharms]))
          : s.discoveredCharmIds,
      capstoneTraitIds:
        newCapstoneTraits.length > 0
          ? Array.from(new Set([...s.capstoneTraitIds, ...newCapstoneTraits]))
          : s.capstoneTraitIds,
    }));
  }, [
    phase,
    level,
    tickets,
    shield,
    hp,
    stats.maxHp,
    stats.luck,
    stats.symbolMult,
    stats.patternMult,
    stats.activeTraits,
    stats.beastTamerActive,
    beastState.evolved,
    ownedCharms,
    recordCareerStats,
  ]);

  const handleSelectFeaturedDeity = useCallback((id: TraitId) => {
    setFeaturedDeity(id);
    setDeityEmergeKey(`${id}-${Date.now()}`);
    audioEngine.playDeityTrigger();
  }, []);

  const handleOpenTribute = useCallback(() => setShowTributeModal(true), []);
  const handleOpenBlackMarket = useCallback(() => setShowBlackMarket(true), []);
  const handleOpenTraitsCodex = useCallback(() => setEncyclopediaTab('traits'), []);
  const handleOpenDeitiesCodex = useCallback(() => setEncyclopediaTab('deities'), []);
  const handleOpenPatternsCodex = useCallback(() => setEncyclopediaTab('patterns'), []);
  const handleToggleFastMode = useCallback(() => {
    setSpinSpeed((cur) => {
      const next: 'normal' | 'fast' | 'turbo' =
        cur === 'normal' ? 'fast' : cur === 'fast' ? 'turbo' : 'normal';
      try {
        window.localStorage.setItem('clover_spin_speed_v1', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);
  const handleToggleLockShop = useCallback(() => setShopLocked((l) => !l), []);

  // Keyboard shortcuts
  useEffect(() => {
    if (phase !== 'PLAYING' && phase !== 'TITLE_MENU') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (phase === 'TITLE_MENU') {
        if (e.key === 'Escape') {
          if (showResetConfirm) {
            e.preventDefault();
            setShowResetConfirm(false);
            return;
          }
          if (showTrueVictory) {
            e.preventDefault();
            setShowTrueVictory(false);
            return;
          }
          if (showAchievements) {
            e.preventDefault();
            setShowAchievements(false);
            return;
          }
          if (encyclopediaTab !== null) {
            e.preventDefault();
            setEncyclopediaTab(null);
            return;
          }
          return;
        }
        if (
          (e.key === 'e' || e.key === 'E') &&
          !showAchievements &&
          !showTrueVictory &&
          !showResetConfirm
        ) {
          e.preventDefault();
          setEncyclopediaTab((cur) => (cur ? null : 'rules'));
          return;
        }
        if (
          (e.key === 'a' || e.key === 'A') &&
          encyclopediaTab === null &&
          !showTrueVictory &&
          !showResetConfirm
        ) {
          e.preventDefault();
          setShowAchievements((cur) => !cur);
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (pendingDragonEvolution) {
          return;
        }
        if (showResetConfirm) {
          setShowResetConfirm(false);
          return;
        }
        if (showSixUnlockNotice) {
          setShowSixUnlockNotice(false);
          return;
        }
        if (showTrueVictory) {
          setShowTrueVictory(false);
          return;
        }
        if (showAchievements) {
          setShowAchievements(false);
          return;
        }
        if (showTributeModal) {
          setShowTributeModal(false);
          return;
        }
        if (showBlackMarket) {
          setShowBlackMarket(false);
          return;
        }
        setEncyclopediaTab((cur) => (cur ? null : 'rules'));
        return;
      }

      if (
        encyclopediaTab !== null ||
        showAchievements ||
        showTrueVictory ||
        showTributeModal ||
        showBlackMarket ||
        showSixUnlockNotice ||
        showResetConfirm ||
        pendingDragonEvolution
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (roundInProgress && spinsLeft > 0 && !isSpinBusy) {
          handleSpin();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        handlePressRedButton();
      } else if (e.key === 'f' || e.key === 'F') {
        handleBuyXp();
      } else if (e.key === 'd' || e.key === 'D') {
        handleRerollShop();
      } else if (e.key === 'p' || e.key === 'P') {
        setEncyclopediaTab('patterns');
      } else if (e.key === 'e' || e.key === 'E') {
        setEncyclopediaTab('rules');
      } else if (e.key === 'g' || e.key === 'G') {
        setEncyclopediaTab('deities');
      } else if (e.key === 'a' || e.key === 'A') {
        setShowAchievements(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    phase,
    encyclopediaTab,
    showAchievements,
    showTrueVictory,
    showTributeModal,
    showBlackMarket,
    showSixUnlockNotice,
    showResetConfirm,
    pendingDragonEvolution,
    roundInProgress,
    spinsLeft,
    isSpinBusy,
    handleSpin,
    handlePressRedButton,
    handleBuyXp,
    handleRerollShop,
  ]);

  // Track last user interaction so Thần Thú only vocalizes during genuine quiet idle moments
  useEffect(() => {
    const markActivity = () => {
      lastUserActivityAtRef.current = Date.now();
    };
    window.addEventListener('pointerdown', markActivity, { passive: true });
    window.addEventListener('keydown', markActivity, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', markActivity);
      window.removeEventListener('keydown', markActivity);
    };
  }, []);

  useEffect(() => {
    lastUserActivityAtRef.current = Date.now();
    if (isSpinBusy || phase !== 'PLAYING' || !beastState.beastId) {
      setBeastIdleCryFx(null);
    }
  }, [isSpinBusy, phase, beastState.beastId]);

  // Ambient idle vocalizations for active Thần Thú (cat meows, dragon growls, deer calls)
  useEffect(() => {
    const isModalBlocking =
      Boolean(encyclopediaTab) ||
      showAchievements ||
      showTrueVictory ||
      showTributeModal ||
      showBlackMarket ||
      showResetConfirm ||
      pendingDragonEvolution ||
      showSixUnlockNotice;

    if (
      phase !== 'PLAYING' ||
      !beastState.beastId ||
      muted ||
      isSpinBusy ||
      isModalBlocking
    ) {
      return;
    }

    const activeBeastId = beastState.beastId;
    const isEvolved = beastState.evolved;
    const dragonForm = beastState.dragonForm;

    let cryTimer: ReturnType<typeof setTimeout> | null = null;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const MIN_IDLE_MS = 8500;

    const scheduleNextCry = (delayMs: number) => {
      if (cancelled) return;
      cryTimer = setTimeout(() => {
        if (cancelled) return;
        const idleElapsed = Date.now() - lastUserActivityAtRef.current;
        if (document.hidden || idleElapsed < MIN_IDLE_MS) {
          const waitRemaining = Math.max(3500, MIN_IDLE_MS - idleElapsed + 2000);
          scheduleNextCry(waitRemaining);
          return;
        }

        audioEngine.playBeastIdleCry(activeBeastId, isEvolved, dragonForm);
        const meta = getBeastIdleCryMeta(activeBeastId, isEvolved, dragonForm);
        beastIdleCrySeqRef.current += 1;
        const nextSeq = beastIdleCrySeqRef.current;
        setBeastIdleCryFx({
          seq: nextSeq,
          text: meta.text,
          accentHex: meta.accentHex,
        });

        if (hideTimer !== null) clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
          setBeastIdleCryFx((cur) => (cur && cur.seq === nextSeq ? null : cur));
        }, 1800);

        // Wait 14–23 seconds before next ambient idle vocalization
        scheduleNextCry(14000 + Math.floor(Math.random() * 9000));
      }, delayMs);
    };

    // First idle check after 10–15 seconds of quiet
    scheduleNextCry(10000 + Math.floor(Math.random() * 5000));

    return () => {
      cancelled = true;
      if (cryTimer !== null) clearTimeout(cryTimer);
      if (hideTimer !== null) clearTimeout(hideTimer);
    };
  }, [
    phase,
    beastState.beastId,
    beastState.evolved,
    beastState.dragonForm,
    muted,
    isSpinBusy,
    encyclopediaTab,
    showAchievements,
    showTrueVictory,
    showTributeModal,
    showBlackMarket,
    showResetConfirm,
    pendingDragonEvolution,
    showSixUnlockNotice,
  ]);

  const unlockedAchievementCount = useMemo(
    () => Object.keys(achievementSave.unlocked).length,
    [achievementSave.unlocked]
  );
  const totalAchievementCount = ACHIEVEMENTS.length;
  const isTrueVictoryUnlocked = Boolean(achievementSave.unlocked['true_victory_100']);

  const ownedCharmIds = useMemo(
    () => ownedCharms.map((o) => o.charmId),
    [ownedCharms],
  );
  const hpStatusMeta = useMemo(() => getHpStatusMeta(hp, maxHp), [hp, maxHp]);
  const unpaidPreview = useMemo(
    () =>
      calculateUnpaidDebtHpLoss(
        coins,
        deadlineConfig.debt,
        hp,
        maxHp,
        shield,
        stats.hpDamageReduction
      ),
    [coins, deadlineConfig.debt, hp, maxHp, shield, stats.hpDamageReduction]
  );

  // Record completed run to Run History & clear mid-run auto-save once when reaching VICTORY / GAME_OVER
  useEffect(() => {
    if (phase !== 'VICTORY' && phase !== 'GAME_OVER') return;
    if (runRecordedRef.current) return;
    runRecordedRef.current = true;
    clearSavedRun();
    setSavedRun(null);

    const victory = phase === 'VICTORY';
    const dStats = [...deadlineStatsRef.current];
    if (!victory && (deadlineCoinsEarnedRef.current > 0 || deadlineSpinsUsedRef.current > 0)) {
      const alreadyHasCurrent = dStats.some((s) => s.deadline === deadline);
      if (!alreadyHasCurrent) {
        dStats.push({
          deadline,
          coinsEarned: deadlineCoinsEarnedRef.current,
          spinsUsed: deadlineSpinsUsedRef.current,
          early: false,
          bossId: deadlineConfig.boss?.id,
        });
      }
    }

    const activeTraitsSnap = stats.activeTraits
      .filter((t) => t.activeTierIndex >= 0)
      .sort((a, b) => b.count - a.count)
      .map((t) => ({
        traitId: t.trait.id,
        count: t.count,
        isCapstone:
          t.activeTierIndex === t.trait.breakpoints.length - 1 &&
          Boolean(t.trait.breakpoints[t.activeTierIndex]?.capstone),
      }));

    const entry: RunHistoryEntry = {
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      endedAt: Date.now(),
      victory,
      deadlineReached: deadline,
      bossesDefeated: victory ? TOTAL_BOSSES : bossesDefeatedCount,
      level,
      finalHp: hp,
      maxHp,
      coinsEarned: runCoinsEarnedRef.current,
      totalSpins,
      winningSpins: runWinningSpinsRef.current,
      drySpins: runDrySpinsRef.current,
      highestSingleSpin,
      jackpotsHit,
      sixSixSixCount,
      sixBlockedCount: sixBlockedTotal,
      tributeCashouts: runTributeCashoutsRef.current,
      blackCoinsSpent: runBlackCoinsSpentRef.current,
      durationMs: Math.max(0, Date.now() - runStartedAtRef.current),
      defeatReason: victory ? undefined : gameOverDetails?.reason,
      missingPercentLabel: victory ? undefined : gameOverDetails?.missingPercentLabel,
      guardianDeityId: unlockedDeities[0],
      activeTraits: activeTraitsSnap,
      charms: ownedCharms.map((c) => ({ charmId: c.charmId, stacks: c.stacks })),
      augmentIds: [...augmentIds],
      deadlineStats: dStats,
      isNewDeadlineRecord:
        deadline > 1 && deadline > runStartBestDeadlineRef.current,
      isNewSpinRecord:
        highestSingleSpin > 0 && highestSingleSpin > runStartBestSpinRef.current,
    };

    setLastFinishedRun(entry);
    setRunHistory((prev) => {
      const next = [entry, ...prev].slice(0, MAX_RUN_HISTORY_ENTRIES);
      saveRunHistory(next);
      return next;
    });
  }, [
    phase,
    deadline,
    deadlineConfig.boss?.id,
    bossesDefeatedCount,
    level,
    hp,
    maxHp,
    totalSpins,
    highestSingleSpin,
    jackpotsHit,
    sixSixSixCount,
    sixBlockedTotal,
    gameOverDetails,
    unlockedDeities,
    stats.activeTraits,
    ownedCharms,
    augmentIds,
  ]);

  const buildCurrentRunSnapshot = useCallback(
    (snapshotPhase: 'PLAYING' | 'BOSS_INTRO' | 'AUGMENT_PICK'): SavedRunSnapshot => ({
      version: 1,
      savedAt: Date.now(),
      phase: snapshotPhase,
      coins,
      tickets,
      hp,
      shield,
      level,
      xp,
      deadline,
      bossesDefeatedCount,
      roundsUsed,
      roundInProgress,
      spinsLeft,
      roundEarnedCoins,
      grid,
      lockedCells,
      ownedCharms,
      shopSlots,
      shopLocked,
      rerollsThisDeadline,
      augmentIds,
      augmentChoices,
      augmentRerolled,
      pendingNextDeadline,
      roundBuffs,
      redButtonUsedThisRound,
      emergencyCreditUses,
      lastDeadlineWasEarly,
      drySpinStreak,
      sixSeenTotal,
      sixBlockedTotal,
      sixSixSixCount,
      totalSpins,
      highestSingleSpin,
      jackpotsHit,
      tributePoints,
      tributeStreak,
      tributeBonusSymMult,
      tributeBonusPatMult,
      tributeBonusSlots,
      tributeClaimedThisDeadline,
      blackCoins,
      blackMarketBuffs,
      contrabandWeapons,
      blessedSymbol,
      deityProgress,
      unlockedDeities,
      featuredDeity,
      pinnedDeityId,
      ambushSuppressDiagToggle,
      beastState,
      frozenCells,
      runStartedAt: runStartedAtRef.current,
      runCoinsEarned: runCoinsEarnedRef.current,
      runWinningSpins: runWinningSpinsRef.current,
      runDrySpins: runDrySpinsRef.current,
      runTributeCashouts: runTributeCashoutsRef.current,
      runBlackCoinsSpent: runBlackCoinsSpentRef.current,
      runTookHpDamage: runTookHpDamageRef.current,
      runHadUnpaidDebt: runHadUnpaidDebtRef.current,
      runConsecutiveUnpaid: runConsecutiveUnpaidRef.current,
      deadlineSpinsUsed: deadlineSpinsUsedRef.current,
      deadlineCoinsEarned: deadlineCoinsEarnedRef.current,
      deadlineStats: deadlineStatsRef.current,
    }),
    [
      coins,
      tickets,
      hp,
      shield,
      level,
      xp,
      deadline,
      bossesDefeatedCount,
      roundsUsed,
      roundInProgress,
      spinsLeft,
      roundEarnedCoins,
      grid,
      lockedCells,
      ownedCharms,
      shopSlots,
      shopLocked,
      rerollsThisDeadline,
      augmentIds,
      augmentChoices,
      augmentRerolled,
      pendingNextDeadline,
      roundBuffs,
      redButtonUsedThisRound,
      emergencyCreditUses,
      lastDeadlineWasEarly,
      drySpinStreak,
      sixSeenTotal,
      sixBlockedTotal,
      sixSixSixCount,
      totalSpins,
      highestSingleSpin,
      jackpotsHit,
      tributePoints,
      tributeStreak,
      tributeBonusSymMult,
      tributeBonusPatMult,
      tributeBonusSlots,
      tributeClaimedThisDeadline,
      blackCoins,
      blackMarketBuffs,
      contrabandWeapons,
      blessedSymbol,
      deityProgress,
      unlockedDeities,
      featuredDeity,
      pinnedDeityId,
      ambushSuppressDiagToggle,
      beastState,
      frozenCells,
    ]
  );

  // Debounced mid-run auto-save during safe phases
  useEffect(() => {
    if (
      (phase !== 'PLAYING' && phase !== 'BOSS_INTRO' && phase !== 'AUGMENT_PICK') ||
      isSpinBusy ||
      isResolvingFatalDamage
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      const snap = buildCurrentRunSnapshot(phase);
      saveActiveRun(snap);
      setSavedRun(snap);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [phase, isSpinBusy, isResolvingFatalDamage, buildCurrentRunSnapshot]);

  const handleExitToTitle = useCallback(() => {
    if (
      (phase === 'PLAYING' || phase === 'BOSS_INTRO' || phase === 'AUGMENT_PICK') &&
      !isSpinBusy &&
      !isResolvingFatalDamage
    ) {
      const snap = buildCurrentRunSnapshot(phase);
      saveActiveRun(snap);
      setSavedRun(snap);
    }
    clearAllTimers();
    clearTraitEffects();
    setEncyclopediaTab(null);
    setShowAchievements(false);
    setShowRunHistory(false);
    setShowTributeModal(false);
    setShowBlackMarket(false);
    setShowTrueVictory(false);
    setShowResetConfirm(false);
    setShowSixUnlockNotice(false);
    setPendingDragonEvolution(false);
    setRecentToast(null);
    setPhase('TITLE_MENU');
    audioEngine.playBuy();
  }, [
    phase,
    isSpinBusy,
    isResolvingFatalDamage,
    buildCurrentRunSnapshot,
    clearAllTimers,
    clearTraitEffects,
  ]);

  const handleExportBackup = useCallback(() => {
    const payload = buildBackupPayload(
      bestRun,
      achievementSaveRef.current,
      runHistory,
      loadSavedRun(),
      pinnedShopTraits
    );
    downloadBackupJson(payload);
    showToast('Đã xuất file sao lưu tiến độ (.json).');
  }, [bestRun, runHistory, pinnedShopTraits, showToast]);

  const handleImportBackup = useCallback(
    (rawText: string) => {
      const res = parseAndApplyBackupJson(rawText);
      if ('error' in res) {
        showToast(res.error);
        return;
      }
      saveBestRun(res.payload.bestRun);
      setBestRun(res.payload.bestRun);
      achievementSaveRef.current = res.payload.achievements;
      enqueuedAchievementIdsRef.current = new Set(
        Object.keys(res.payload.achievements.unlocked)
      );
      setAchievementSave(res.payload.achievements);
      setRunHistory(res.payload.runHistory);
      setSavedRun(res.payload.activeRun);
      setPinnedShopTraits(res.payload.pinnedTraits);
      audioEngine.playLevelUp();
      showToast('Đã khôi phục toàn bộ tiến độ, thành tựu và lịch sử ván chơi!');
    },
    [showToast]
  );

  const handleClearRunHistory = useCallback(() => {
    setRunHistory(clearRunHistory());
    showToast('Đã xóa lịch sử ván chơi.');
  }, [showToast]);

  if (phase === 'TITLE_MENU') {
    return (
      <>
        <TitleScreen
          onStart={startNewGame}
          onResume={resumeSavedRun}
          savedRun={savedRun}
          onOpenEncyclopedia={() => setEncyclopediaTab('rules')}
          onOpenAchievements={() => setShowAchievements(true)}
          onOpenHistory={() => setShowRunHistory(true)}
          runHistoryCount={runHistory.length}
          onRequestResetProgress={() => setShowResetConfirm(true)}
          achievementsUnlocked={unlockedAchievementCount}
          achievementsTotal={totalAchievementCount}
          isTrueVictory={isTrueVictoryUnlocked}
          bestRun={bestRun}
          disableKeyboard={
            encyclopediaTab !== null ||
            showAchievements ||
            showRunHistory ||
            showTrueVictory ||
            showResetConfirm
          }
        />
        {encyclopediaTab && (
          <EncyclopediaModal
            initialTab={encyclopediaTab}
            discoveredCharmIds={achievementSave.stats.discoveredCharmIds}
            discoveredBeastEvolutions={achievementSave.stats.beastFormsEvolved}
            encounteredAugmentIds={achievementSave.stats.encounteredAugmentIds}
            encounteredBossIds={achievementSave.stats.encounteredBossIds}
            awakenedDeityIds={achievementSave.stats.awakenedDeityIds}
            onClose={() => setEncyclopediaTab(null)}
          />
        )}
        <AchievementsModal
          isOpen={showAchievements}
          onClose={() => setShowAchievements(false)}
          save={achievementSave}
          onOpenTrueVictory={() => setShowTrueVictory(true)}
          onOpenHistory={() => {
            setShowAchievements(false);
            setShowRunHistory(true);
          }}
          onRequestResetProgress={() => setShowResetConfirm(true)}
        />
        {showRunHistory && (
          <RunHistoryModal
            entries={runHistory}
            onClose={() => setShowRunHistory(false)}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onClearHistory={handleClearRunHistory}
          />
        )}
        <TrueVictoryModal
          isOpen={showTrueVictory}
          onClose={() => setShowTrueVictory(false)}
          save={achievementSave}
        />
        <ResetProgressModal
          isOpen={showResetConfirm}
          unlockedAchievements={unlockedAchievementCount}
          totalAchievements={totalAchievementCount}
          onConfirm={handleResetAllProgress}
          onCancel={() => setShowResetConfirm(false)}
        />
        <AchievementToastQueue
          queue={achievementToastQueue}
          unlockedCount={unlockedAchievementCount}
          totalCount={totalAchievementCount}
          onShift={shiftAchievementToast}
          onOpenAchievements={() => setShowAchievements(true)}
        />
      </>
    );
  }

  const hasOpenModal =
    Boolean(encyclopediaTab) ||
    showAchievements ||
    showTrueVictory ||
    showTributeModal ||
    showBlackMarket ||
    showResetConfirm ||
    pendingDragonEvolution ||
    phase !== 'PLAYING' ||
    showSixUnlockNotice;

  return (
    <div
      className={`felt-surface flex h-dvh w-full flex-col overflow-hidden text-slate-100 ${
        hasOpenModal ? 'modal-open-pause-bg' : ''
      }`}
    >
      {/* Slim Top Cyber-CRT Game HUD */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-cyan-400/22 bg-[#070C14]/95 px-4 py-2 sm:px-6 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <span className="font-display text-base sm:text-lg font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#FEF08A] via-[#FBBF24] to-[#22D3EE]">
            Hầm Cỏ Bốn Lá
          </span>
          <span className="hidden xl:inline text-xs font-mono-num text-cyan-300/80">
            Boss {bossesDefeatedCount}/{TOTAL_BOSSES}
          </span>
        </div>

        {/* Center Resource Counters with Hover Holograms */}
        <div className="flex items-center gap-3 sm:gap-4">
          <HologramAnchor
            placement="bottom"
            tone="amber"
            widthClass="w-60"
            content={
              <div className="space-y-1 text-xs">
                <div className="font-display font-bold text-amber-200">
                  Ngân Quỹ Xu (Φ)
                </div>
                <p className="text-[11px] text-slate-300">
                  Dùng để mua gói quay [3]/[7], trả nợ Kỳ hạn, mua XP (+4 XP) và đổi mới Cửa Hàng.
                </p>
              </div>
            }
          >
            <div className="flex items-center gap-1.5 cursor-help">
              <CoinPhiIcon className="h-4 w-4 shrink-0" />
              <span className="font-mono-num text-sm sm:text-base font-bold text-amber-200">
                {formatMoney(coins)}
              </span>
            </div>
          </HologramAnchor>

          <span className="text-slate-700" aria-hidden="true">·</span>

          <HologramAnchor
            placement="bottom"
            tone="emerald"
            widthClass="w-60"
            content={
              <div className="space-y-1 text-xs">
                <div className="font-display font-bold text-emerald-200">
                  Vé Ticket ({tickets}T)
                </div>
                <p className="text-[11px] text-slate-300">
                  Dùng để mua Bùa trong Cửa Hàng. Nhận thêm từ gói [3] (+2T), gói [7] (+1T) và trả nợ sớm.
                </p>
              </div>
            }
          >
            <div className="flex items-center gap-1.5 cursor-help">
              <Ticket className="h-4 w-4 text-emerald-400" />
              <span className="font-mono-num text-sm sm:text-base font-bold text-emerald-300">
                {tickets}
              </span>
            </div>
          </HologramAnchor>

          <span className="text-slate-700" aria-hidden="true">·</span>

          <HologramAnchor
            placement="bottom"
            tone={shield > 0 ? 'cyan' : 'crimson'}
            widthClass="w-80"
            content={
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between border-b border-rose-400/25 pb-1">
                  <span className="font-display font-bold text-rose-200">
                    Sinh Lực: {hp}/{maxHp}
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-cyan-300">
                    Khiên: {shield}/{stats.maxShield} · {hpStatusMeta.label}
                  </span>
                </div>
                {(stats.aegisCurrentHpBonusSym > 0 || stats.aegisCurrentHpBonusPat > 0) && (
                  <p className="rounded bg-cyan-950/50 border border-cyan-400/35 px-2 py-1 text-[10px] font-mono-num text-cyan-200">
                    Thánh Giáp: +{stats.aegisCurrentHpBonusSym.toFixed(2)}× KH · +{stats.aegisCurrentHpBonusPat.toFixed(2)}× Pat
                  </p>
                )}
                {(stats.bloodfuryMissingHpBonusSym > 0 || stats.bloodfuryMissingHpBonusPat > 0) && (
                  <p className="rounded bg-rose-950/55 border border-rose-500/40 px-2 py-1 text-[10px] font-mono-num text-rose-200">
                    Cuồng Huyết (-{stats.missingHp} HP): +{stats.bloodfuryMissingHpBonusSym.toFixed(2)}× KH · +{stats.bloodfuryMissingHpBonusPat.toFixed(2)}× Pat
                  </p>
                )}
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  · <strong>Luật Khiên:</strong> Trần Khiên = <strong>40% Máu tối đa</strong>. Khi sang Kỳ hạn mới, Khiên cũ <strong>giảm 50%</strong> trước khi cộng Khiên đầu kỳ mới.
                </p>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  · <strong>Thiếu nợ cuối kỳ:</strong> Trừ % Máu theo % nợ còn thiếu.
                </p>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  · <strong>6-6-6:</strong> Mất <strong>{stats.sixSixSixHpDamage} Máu</strong>{' '}
                  <span className="text-slate-400">({SIX_SIX_SIX_HP_DAMAGE} + ⌊Kỳ hạn/2⌋)</span>. <strong>Khiên</strong> hấp thụ sát thương trước.
                </p>
                {unpaidPreview.missingDebt > 0 && (
                  <p className="rounded bg-rose-950/60 border border-rose-500/35 px-2 py-1 text-[11px] font-mono-num text-rose-200">
                    Thiếu {unpaidPreview.missingPercentLabel} nợ →{' '}
                    {unpaidPreview.shieldAbsorbed > 0 && (
                      <span className="text-cyan-300">Chặn {unpaidPreview.shieldAbsorbed} · </span>
                    )}
                    <strong>-{unpaidPreview.hpLoss} Máu</strong>
                  </p>
                )}
              </div>
            }
          >
            <div
              className={`flex items-center gap-1.5 cursor-help ${
                hpDamageFx ? 'animate-hp-bar-hit' : ''
              }`}
            >
              {hpStatusMeta.tier === 'critical' || hpStatusMeta.tier === 'dead' ? (
                <HeartCrack className="h-4 w-4 text-rose-400 animate-pulse shrink-0" />
              ) : (
                <Heart
                  className={`h-4 w-4 shrink-0 ${
                    hpStatusMeta.tier === 'caution'
                      ? 'text-amber-400'
                      : 'text-rose-400 fill-rose-500/40'
                  }`}
                />
              )}
              <span
                className={`font-mono-num text-sm sm:text-base font-bold ${
                  hpStatusMeta.tier === 'critical' || hpStatusMeta.tier === 'dead'
                    ? 'text-rose-300'
                    : hpStatusMeta.tier === 'caution'
                      ? 'text-amber-300'
                      : 'text-rose-200'
                }`}
              >
                {hp}/{maxHp}
              </span>
              {shield > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded border border-cyan-400/45 bg-cyan-950/75 px-1.5 py-px font-mono-num text-[11px] font-bold text-cyan-200">
                  <Shield className="h-3 w-3 text-cyan-300 fill-cyan-400/30" />
                  <span>+{shield}</span>
                </span>
              )}
            </div>
          </HologramAnchor>

          <span className="hidden md:inline text-slate-700" aria-hidden="true">·</span>

          <HologramAnchor
            placement="bottom"
            tone="cyan"
            widthClass="w-64"
            content={
              <div className="space-y-1 text-xs">
                <div className="font-display font-bold text-cyan-200">
                  Thưởng Trả Nợ Sớm
                </div>
                <p className="text-[11px] text-slate-300">
                  Mỗi kỳ hạn cần quay ít nhất 1 hiệp. Trả sau Hiệp 1 nhận{' '}
                  <strong className="text-emerald-300">+{7 + stats.extraEarlyPayoffTickets}T & +6% Trần Két cho kỳ hạn sau</strong>, Hiệp 2 nhận{' '}
                  <strong className="text-emerald-300">+{4 + stats.extraEarlyPayoffTickets}T & +3% Trần Két cho kỳ hạn sau</strong>, Hiệp 3 nhận 0T.
                </p>
              </div>
            }
          >
            <div className="hidden md:flex items-baseline gap-1.5 text-xs cursor-help">
              <span className="text-slate-400">Trả sớm:</span>
              <span className="font-mono-num font-bold text-emerald-300">
                {roundsUsed === 0 ? '≥1 hiệp' : `+${earlyPayoffTickets}T`}
              </span>
            </div>
          </HologramAnchor>

          {(stats.tributeTier > 0 || tributePoints > 0) && (
            <button
              type="button"
              onClick={() => setShowTributeModal(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-950/45 px-2.5 py-1 text-xs font-bold text-amber-200 hover:bg-amber-900/50 cursor-pointer whitespace-nowrap shrink-0"
              title="Mở Hòm Phúc Lộc"
            >
              <Gift className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-mono-num">{tributePoints} PL</span>
            </button>
          )}

          {(stats.contrabandTier > 0 || blackCoins > 0) && (
            <button
              type="button"
              onClick={() => setShowBlackMarket(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-orange-400/50 bg-orange-950/50 px-2.5 py-1 text-xs font-bold text-orange-200 hover:bg-orange-900/55 cursor-pointer whitespace-nowrap shrink-0"
              title="Mở Kho Ngoại Binh (Chợ Đen)"
            >
              <Anchor className="h-3.5 w-3.5 text-orange-400" />
              <span className="font-mono-num">{blackCoins} HHĐ</span>
            </button>
          )}
        </div>

        {/* Right Functional Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAchievements(true)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isTrueVictoryUnlocked
                ? 'border-amber-300/75 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                : 'border-amber-400/35 bg-[#12141E] text-amber-200 hover:border-amber-300 hover:text-amber-100'
            }`}
            title={`Bảng Thành Tựu (${unlockedAchievementCount}/${totalAchievementCount} · ${((unlockedAchievementCount / totalAchievementCount) * 100).toFixed(1)}%) — Phím A`}
          >
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden xl:inline">Thành Tựu</span>
            <span className="font-mono-num text-[11px] text-amber-300">
              {unlockedAchievementCount}/{totalAchievementCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setEncyclopediaTab('deities')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              unlockedDeities.length > 0
                ? 'border-amber-400/60 bg-amber-950/45 text-amber-200 hover:border-amber-300'
                : 'border-amber-400/35 bg-[#12141E] text-amber-300/90 hover:border-amber-300 hover:text-amber-100'
            }`}
            title="Đền Thần — Triệu hồi tối đa 1 Vị Thần Hộ Mệnh mỗi ván (Phím G)"
          >
            <Crown className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">
              {unlockedDeities.length > 0
                ? DEITIES[unlockedDeities[0]].name
                : 'Thần'}
            </span>
            <span className="font-mono-num text-[11px]">
              ({Math.min(1, unlockedDeities.length)}/1)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setEncyclopediaTab('rules')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-[#0E1928] px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-[#14253B] cursor-pointer whitespace-nowrap shrink-0"
            title="Mở Bách Khoa Toàn Thư (Phím E)"
          >
            <BookOpen className="h-3.5 w-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Bách Khoa (E)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRunHistory(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0C1420] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/60 hover:text-emerald-200 cursor-pointer whitespace-nowrap shrink-0"
            title="Lịch Sử Ván Chơi & Sao Lưu"
          >
            <History className="h-3.5 w-3.5 text-emerald-300" />
            <span className="hidden xl:inline">Lịch Sử</span>
          </button>

          <button
            type="button"
            onClick={() => setEncyclopediaTab('patterns')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0C1420] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200 cursor-pointer whitespace-nowrap shrink-0"
            title="Bảng Mẫu Hình (Phím P)"
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Mẫu Hình</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="rounded-lg border border-slate-700 bg-[#0C1420] p-2 text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white cursor-pointer"
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-rose-400" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={startNewGame}
            className="rounded-lg border border-slate-700 bg-[#0C1420] p-2 text-slate-300 transition-colors hover:border-cyan-400/60 hover:text-cyan-200 cursor-pointer"
            aria-label="Chơi lại ván mới"
            title="Chơi lại ván mới"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleExitToTitle}
            disabled={isSpinBusy || isResolvingFatalDamage}
            className="rounded-lg border border-slate-700 bg-[#0C1420] p-2 text-slate-300 transition-colors hover:border-amber-400/60 hover:text-amber-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Về màn hình chính"
            title="Lưu ván hiện tại & Về màn hình chính"
          >
            <Home className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="rounded-lg border border-rose-500/35 bg-[#120A10] p-2 text-rose-300 transition-colors hover:border-rose-400 hover:bg-rose-950/60 hover:text-white cursor-pointer"
            aria-label="Reset toàn bộ tiến trình chơi"
            title="Reset toàn bộ tiến trình chơi"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main 3-Column Cyberpunk Casino Workspace */}
      <main className="mx-auto grid min-h-0 w-full max-w-[1880px] 2xl:max-w-none flex-1 grid-cols-1 gap-3.5 sm:gap-4 overflow-y-auto lg:overflow-hidden p-2 sm:p-3 lg:px-4 xl:px-6 lg:grid-cols-[292px_minmax(0,1fr)_364px] xl:grid-cols-[316px_minmax(0,1fr)_396px] 2xl:grid-cols-[336px_minmax(0,1fr)_424px]">
        <div className="min-h-0 order-2 lg:order-1">
          <LeftRail
            level={level}
            xp={xp}
            maxSlots={maxSlots}
            usedSlots={ownedCharms.length}
            coins={coins}
            stats={stats}
            augmentIds={augmentIds}
            tributePoints={tributePoints}
            tributeStreak={tributeStreak}
            tributeClaimedThisDeadline={tributeClaimedThisDeadline}
            blackCoins={blackCoins}
            blessedSymbol={blessedSymbol}
            onSelectBlessedSymbol={handleSelectBlessedSymbol}
            onBuyXp={handleBuyXp}
            onBuyXpBulk={handleBuyXpBulk}
            onBuyXpToNextLevel={handleBuyXpToNextLevel}
            onOpenTribute={handleOpenTribute}
            onOpenBlackMarket={handleOpenBlackMarket}
            onOpenTraitsCodex={handleOpenTraitsCodex}
            onOpenDeitiesCodex={handleOpenDeitiesCodex}
            deityProgress={deityProgress}
            unlockedDeities={unlockedDeities}
            awakenedDeityIds={achievementSave.stats.awakenedDeityIds}
            pinnedDeityId={pinnedDeityId}
            onTogglePinDeity={handleTogglePinDeity}
            pinnedShopTraits={pinnedShopTraits}
            onTogglePinShopTrait={handleTogglePinShopTrait}
            pulsingTraits={pulsingTraits}
            beastState={beastState}
            ambushSuppressDiagToggle={ambushSuppressDiagToggle}
            onToggleAmbushDiag={() => setAmbushSuppressDiagToggle((v) => !v)}
            disabled={isSpinBusy}
          />
        </div>

        <div className="min-h-0 order-1 lg:order-2">
          <SlotMachine
            grid={grid}
            lockedCells={lockedCells}
            isSpinning={isSpinning}
            settledCols={settledCols}
            lastResult={lastResult}
            spinFxStage={spinFxStage}
            activePreEffectIndex={activePreEffectIndex}
            highlightedMatchIndex={highlightedMatchIndex}
            shakeMachine={shakeMachine}
            stats={stats}
            coins={coins}
            hp={hp}
            maxHp={maxHp}
            shield={shield}
            hpDamageFx={hpDamageFx}
            roundEarnedCoins={roundEarnedCoins}
            deadlineConfig={deadlineConfig}
            roundsUsed={roundsUsed}
            spinsLeft={spinsLeft}
            roundInProgress={roundInProgress}
            fastMode={fastMode}
            spinSpeed={spinSpeed}
            onToggleFastMode={handleToggleFastMode}
            onStartRound={handleStartRound}
            onSpin={handleSpin}
            onPayDebt={handlePayDebt}
            onResolveUnpaidDeadline={handleResolveUnpaidDeadline}
            earlyPayoffTickets={earlyPayoffTickets}
            redButtonReadyCount={redButtonReadyCount}
            redButtonTotalCount={redButtonCharms.length}
            redButtonUsedThisRound={redButtonUsedThisRound}
            redButtonDetails={redButtonDetails}
            onPressRedButton={handlePressRedButton}
            activeBoss={activeBoss}
            currentRound={currentRoundNumber}
            drySpinStreak={drySpinStreak}
            sixShieldActive={
              roundBuffs.blockAllSixesThisRound || contrabandWeapons.silverBulletsActive
            }
            tickets={tickets}
            onBuyEmergencySixWard={handleBuyEmergencySixWard}
            onOpenPatterns={handleOpenPatternsCodex}
            recentToast={recentToast}
            recentToastSeq={recentToastSeq}
            emergencyCreditUses={emergencyCreditUses}
            featuredDeity={featuredDeity}
            unlockedDeities={unlockedDeities}
            deitySurgeSeq={deitySurgeSeq}
            deityEmergeKey={deityEmergeKey}
            onSelectFeaturedDeity={handleSelectFeaturedDeity}
            onOpenDeitiesCodex={handleOpenDeitiesCodex}
            beastState={beastState}
            frozenCells={frozenCells}
            eatenCells={eatenCellsDisplay}
            beastFeedingFlightActive={beastFeedingFlightActive}
            beastSkillFx={beastSkillFx}
          />
        </div>

        <div className="min-h-0 order-3">
          <RightRail
            ownedCharms={ownedCharms}
            maxSlots={maxSlots}
            shopSlots={shopSlots}
            shopLocked={shopLocked}
            tickets={tickets}
            coins={coins}
            hp={hp}
            rerollCost={rerollCost}
            deadline={deadline}
            stats={stats}
            discoveredCharmIds={achievementSave.stats.discoveredCharmIds}
            awakenedDeityIds={achievementSave.stats.awakenedDeityIds}
            pinnedShopTraits={pinnedShopTraits}
            disabled={isSpinBusy}
            onBuyCharm={handleBuyCharm}
            onSellCharm={handleSellCharm}
            onRerollShop={handleRerollShop}
            onToggleLockShop={handleToggleLockShop}
            beastState={beastState}
            beastChompSeq={beastChompFx.seq}
            beastChompXp={beastChompFx.xp}
            beastChompAccentHex={beastChompFx.accentHex}
            beastIdleCryFx={beastIdleCryFx}
          />
        </div>
      </main>

      {/* Tribute (Hòm Phúc Lộc) Modal */}
      {showTributeModal && (
        <TributeModal
          tributePoints={tributePoints}
          tributeTier={stats.tributeTier}
          tributeStreak={tributeStreak}
          tributeStreakBonusRate={stats.tributeStreakBonusRate}
          tributeHoardSymBonus={stats.tributeHoardSymBonus}
          tributeHoardPatBonus={stats.tributeHoardPatBonus}
          tributeHoardMax={stats.tributeHoardMax}
          tributeHoardLuckBonus={stats.tributeHoardLuckBonus}
          deadlineDebt={deadlineConfig.debt}
          usedSlots={ownedCharms.length}
          maxSlots={maxSlots}
          claimedThisDeadline={tributeClaimedThisDeadline}
          disabled={isSpinBusy}
          onCashoutAllIn={handleCashoutTribute}
          onClose={() => setShowTributeModal(false)}
        />
      )}

      {/* Contraband (Kho Ngoại Binh) Black Market Modal */}
      {showBlackMarket && (
        <BlackMarketModal
          blackCoins={blackCoins}
          contrabandTier={stats.contrabandTier}
          contrabandDiscount={stats.contrabandDiscount}
          buffs={blackMarketBuffs}
          weapons={contrabandWeapons}
          activeTraits={stats.activeTraits}
          hasCannon={ownedCharms.some((c) => c.charmId === 'contraband_cannon')}
          discoveredCharmIds={achievementSave.stats.discoveredCharmIds}
          usedSlots={ownedCharms.length}
          maxSlots={maxSlots}
          disabled={isSpinBusy}
          onBuyItem={handleBuyBlackMarketItem}
          onClose={() => setShowBlackMarket(false)}
        />
      )}

      {/* Dragon Evolution Choice Modal (Rồng Con Lv.10) */}
      {pendingDragonEvolution && (
        <DragonEvolutionModal onSelect={handleSelectDragonEvolution} />
      )}

      {/* Comprehensive Encyclopedia Modal */}
      {encyclopediaTab && (
        <EncyclopediaModal
          initialTab={encyclopediaTab}
          stats={stats}
          currentDeadline={deadline}
          currentLevel={level}
          ownedCharmIds={ownedCharmIds}
          ownedAugmentIds={augmentIds}
          discoveredCharmIds={achievementSave.stats.discoveredCharmIds}
          discoveredBeastEvolutions={achievementSave.stats.beastFormsEvolved}
          encounteredAugmentIds={achievementSave.stats.encounteredAugmentIds}
          encounteredBossIds={achievementSave.stats.encounteredBossIds}
          awakenedDeityIds={achievementSave.stats.awakenedDeityIds}
          deityProgress={deityProgress}
          unlockedDeities={unlockedDeities}
          tributePoints={tributePoints}
          featuredDeity={featuredDeity}
          onSelectFeaturedDeity={handleSelectFeaturedDeity}
          onClose={() => setEncyclopediaTab(null)}
        />
      )}

      {phase === 'AUGMENT_PICK' && augmentChoices.length > 0 && (
        <AugmentModal
          choices={augmentChoices}
          rerolledIndices={augmentRerolled}
          deadlineCleared={deadline}
          onSelect={handleSelectAugment}
          onRerollSlot={handleRerollAugmentSlot}
        />
      )}

      {phase === 'BOSS_INTRO' && activeBoss && (
        <BossIntroModal
          boss={activeBoss}
          debt={deadlineConfig.debt}
          baseSixChance={deadlineConfig.baseSixChance}
          onContinue={() => {
            setPhase('PLAYING');
            showToast(
              `Đối đầu Boss #${activeBoss.index}: ${activeBoss.name}.`
            );
          }}
        />
      )}

      {showSixUnlockNotice && (
        <SixUnlockNoticeModal onClose={() => setShowSixUnlockNotice(false)} />
      )}

      {(phase === 'VICTORY' || phase === 'GAME_OVER') && (
        <EndGameModal
          victory={phase === 'VICTORY'}
          deadlineReached={deadline}
          bossesDefeated={phase === 'VICTORY' ? TOTAL_BOSSES : bossesDefeatedCount}
          level={level}
          totalSpins={totalSpins}
          highestSingleSpin={highestSingleSpin}
          jackpotsHit={jackpotsHit}
          sixSixSixCount={sixSixSixCount}
          finalHp={hp}
          maxHp={maxHp}
          ownedCharms={ownedCharms}
          activeTraits={stats.activeTraits}
          augmentIds={augmentIds}
          unlockedDeities={unlockedDeities}
          gameOverDetails={gameOverDetails}
          runCoinsEarned={lastFinishedRun?.coinsEarned ?? runCoinsEarnedRef.current}
          winningSpins={lastFinishedRun?.winningSpins ?? runWinningSpinsRef.current}
          sixBlockedCount={lastFinishedRun?.sixBlockedCount ?? sixBlockedTotal}
          tributeCashouts={lastFinishedRun?.tributeCashouts ?? runTributeCashoutsRef.current}
          blackCoinsSpent={lastFinishedRun?.blackCoinsSpent ?? runBlackCoinsSpentRef.current}
          durationMs={lastFinishedRun?.durationMs ?? 0}
          deadlineStats={lastFinishedRun?.deadlineStats ?? deadlineStatsRef.current}
          isNewDeadlineRecord={lastFinishedRun?.isNewDeadlineRecord ?? false}
          isNewSpinRecord={lastFinishedRun?.isNewSpinRecord ?? false}
          onOpenHistory={() => setShowRunHistory(true)}
          onExitToTitle={handleExitToTitle}
          onRestart={startNewGame}
        />
      )}

      <TraitActivationFxOverlay events={traitFxEvents} banner={traitBanner} />
      <BeastFeedFlightOverlay flight={beastFlightFx} fastMode={fastMode} />

      {/* Unmistakable Crimson Damage / Cyan Shield Block Vignette & Callout Overlay */}
      {hpDamageFx && (() => {
        const isFullShieldBlock =
          hpDamageFx.amount === 0 && (hpDamageFx.shieldAbsorbed ?? 0) > 0;
        const isBloodPact = hpDamageFx.source === 'blood_pact';
        return (
          <div
            key={`hp-dmg-fx-${hpDamageFx.seq}`}
            aria-live="assertive"
            className="pointer-events-none fixed inset-0 z-[85] overflow-hidden"
          >
            {/* Edge flash vignette (GPU opacity only) */}
            <div
              className="animate-hp-damage-vignette absolute inset-0"
              style={{
                background: isFullShieldBlock
                  ? 'radial-gradient(ellipse at center, transparent 48%, rgba(6,182,212,0.28) 82%, rgba(8,145,178,0.62) 100%)'
                  : hpDamageFx.isLethal
                    ? 'radial-gradient(ellipse at center, rgba(127,29,29,0.12) 32%, rgba(225,29,72,0.58) 76%, rgba(136,19,55,0.92) 100%)'
                    : isBloodPact
                      ? 'radial-gradient(ellipse at center, transparent 54%, rgba(225,29,72,0.24) 84%, rgba(159,18,57,0.52) 100%)'
                      : 'radial-gradient(ellipse at center, transparent 44%, rgba(244,63,94,0.36) 80%, rgba(190,18,60,0.72) 100%)',
                boxShadow: isFullShieldBlock
                  ? 'inset 0 0 56px rgba(34,211,238,0.7)'
                  : 'inset 0 0 64px rgba(244,63,94,0.8)',
              }}
            />

            {/* Floating High-Contrast Callout */}
            <div className="absolute inset-x-0 top-16 flex justify-center px-4">
              <div
                className={`animate-hp-damage-banner flex items-center gap-3 rounded-2xl border-2 px-5 py-3 shadow-[0_18px_40px_rgba(0,0,0,0.9)] ${
                  isFullShieldBlock
                    ? 'border-cyan-300 bg-[#061824]/96 shadow-[0_0_40px_rgba(34,211,238,0.65),0_18px_40px_rgba(0,0,0,0.9)]'
                    : 'border-rose-300 bg-[#1B060E]/96 shadow-[0_0_40px_rgba(244,63,94,0.75),0_18px_40px_rgba(0,0,0,0.9)]'
                }`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    isFullShieldBlock
                      ? 'border-cyan-400/60 bg-cyan-950/90 text-cyan-300'
                      : 'border-rose-400/60 bg-rose-950/90 text-rose-300'
                  }`}
                >
                  {isFullShieldBlock ? (
                    <Shield className="h-6 w-6" />
                  ) : (
                    <HeartCrack className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`font-pixel text-lg sm:text-xl font-black ${
                        isFullShieldBlock
                          ? 'text-cyan-300 drop-shadow-[0_0_10px_rgba(34,211,238,0.95)]'
                          : 'text-rose-300 drop-shadow-[0_0_10px_rgba(244,63,94,0.95)]'
                      }`}
                    >
                      {isFullShieldBlock
                        ? `KHIÊN CHẶN ${hpDamageFx.shieldAbsorbed}`
                        : `-${hpDamageFx.amount} MÁU`}
                    </span>
                    <span className="font-mono-num text-xs font-bold text-amber-200">
                      ({hpDamageFx.remainingHp}/{maxHp} HP)
                    </span>
                  </div>
                  <div
                    className={`text-[11px] font-semibold ${
                      isFullShieldBlock ? 'text-cyan-100' : 'text-rose-100'
                    }`}
                  >
                    {hpDamageFx.label}
                    {!isFullShieldBlock && (hpDamageFx.shieldAbsorbed ?? 0) > 0
                      ? ` · Khiên đỡ ${hpDamageFx.shieldAbsorbed}`
                      : ''}
                    {hpDamageFx.isLethal ? ' · SINH LỰC CẠN KIỆT!' : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Dramatic Non-Blocking Deity Awakening Overlay Banner */}
      {deityAwakenBanner && (
        <div
          key={`deity-awaken-${deityAwakenBanner}`}
          className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4"
        >
          <div
            className="animate-deity-awaken flex items-center gap-4 rounded-2xl border-2 bg-[#070B13]/96 px-5 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.92)] max-w-xl"
            style={{
              borderColor: DEITIES[deityAwakenBanner].accentHex,
              boxShadow: `0 0 38px ${DEITIES[deityAwakenBanner].accentHex}55, 0 18px 50px rgba(0,0,0,0.92)`,
            }}
          >
            <DeityPixelHandSvg
              traitId={deityAwakenBanner}
              side="left"
              className="w-16 h-20 shrink-0"
            />
            <div className="min-w-0 text-center">
              <div className="font-pixel text-[10px] tracking-widest text-amber-300">
                {(DEITIES[deityAwakenBanner].traitBonus ?? 2) > 0
                  ? `THẦN GIÁNG LÂM · +${DEITIES[deityAwakenBanner].traitBonus ?? 2} MỐC`
                  : 'THẦN GIÁNG LÂM · PHÁ TRẦN LV.10+'}
              </div>
              <div
                className="font-display text-lg sm:text-xl font-bold tracking-wide"
                style={{ color: DEITIES[deityAwakenBanner].accentHex }}
              >
                {DEITIES[deityAwakenBanner].name}
              </div>
              <div className="text-[11px] font-medium text-slate-200">
                {DEITIES[deityAwakenBanner].title} ·{' '}
                <strong className="text-amber-200">
                  {DEITIES[deityAwakenBanner].powerName}
                </strong>
              </div>
            </div>
            <DeityPixelHandSvg
              traitId={deityAwakenBanner}
              side="right"
              className="w-16 h-20 shrink-0"
            />
          </div>
        </div>
      )}

      {/* Achievements Gallery, True Victory 100% Celebration & Top-Down FIFO Toast Queue */}
      <AchievementsModal
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
        save={achievementSave}
        onOpenTrueVictory={() => setShowTrueVictory(true)}
        onOpenHistory={() => {
          setShowAchievements(false);
          setShowRunHistory(true);
        }}
        onRequestResetProgress={() => setShowResetConfirm(true)}
      />
      {showRunHistory && (
        <RunHistoryModal
          entries={runHistory}
          onClose={() => setShowRunHistory(false)}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onClearHistory={handleClearRunHistory}
        />
      )}
      <TrueVictoryModal
        isOpen={showTrueVictory}
        onClose={() => setShowTrueVictory(false)}
        save={achievementSave}
      />
      <ResetProgressModal
        isOpen={showResetConfirm}
        unlockedAchievements={unlockedAchievementCount}
        totalAchievements={totalAchievementCount}
        onConfirm={handleResetAllProgress}
        onCancel={() => setShowResetConfirm(false)}
      />
      <AchievementToastQueue
        queue={achievementToastQueue}
        unlockedCount={unlockedAchievementCount}
        totalCount={totalAchievementCount}
        paused={Boolean(deityAwakenBanner)}
        onShift={shiftAchievementToast}
        onOpenAchievements={() => setShowAchievements(true)}
      />
    </div>
  );
}
