import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  SixUnlockNoticeModal,
} from './components/Modals';
import { getSellRefund, RightRail } from './components/RightRail';
import { SlotMachine } from './components/SlotMachine';
import {
  BlackMarketModal,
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
import { SYMBOL_LIST, SYMBOLS } from './data/symbols';
import {
  audioEngine,
  EffectMusicCategory,
  getEffectMusicCategory,
} from './engine/audio';
import {
  ActiveRoundBuffs,
  computeStats,
  createEmptyBlackMarketBuffs,
  createEmptyContrabandWeapons,
  createEmptyRoundBuffs,
  evaluateSpin,
  formatMoney,
  generateSpinGrid,
  getMaxEnergyForCharm,
  nextUid,
  rollAugmentChoices,
  rollShop,
  rollSingleReplacementAugment,
} from './engine/slotEngine';
import {
  AugmentDef,
  BestRunRecord,
  BlackMarketBuffs,
  ContrabandWeaponState,
  CoreSymbolId,
  DeityProgress,
  GamePhase,
  OwnedCharm,
  PatternCoord,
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
} from 'lucide-react';

const BEST_RUN_STORAGE_KEY = 'ham_co_bon_la_best_run_v2';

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
  return {
    highestDeadline: 0,
    highestBossDefeated: 0,
    highestSingleSpin: 0,
    victories: 0,
  };
}

function saveBestRun(record: BestRunRecord) {
  try {
    localStorage.setItem(BEST_RUN_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // ignore storage errors
  }
}

function createInitialGrid(): SymbolId[][] {
  return [
    ['lemon', 'clover', 'seven', 'clover', 'lemon'],
    ['cherry', 'bell', 'diamond', 'bell', 'cherry'],
    ['clover', 'chest', 'seven', 'chest', 'clover'],
  ];
}

function createRandomVisualGrid(): SymbolId[][] {
  const ids = SYMBOL_LIST.map((s) => s.id);
  return [0, 1, 2].map(() =>
    [0, 1, 2, 3, 4].map(() => ids[Math.floor(Math.random() * ids.length)])
  );
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [bestRun, setBestRun] = useState<BestRunRecord>(() => loadBestRun());

  // Core Run Economy & Progression
  const [coins, setCoins] = useState(28);
  const [tickets, setTickets] = useState(5);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [deadline, setDeadline] = useState(1);
  const [endlessMode, setEndlessMode] = useState(false);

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
  const [fastMode, setFastMode] = useState(false);

  const isWaitingToScore =
    !isSpinning &&
    (spinFxStage === 'pre_glow' ||
      spinFxStage === 'morphed' ||
      spinFxStage === 'scoring');
  const isSpinBusy = isSpinning || isWaitingToScore;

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

  // Deities (19 Representative Trait Gods) State
  const [deityProgress, setDeityProgress] = useState<DeityProgress>(() =>
    createEmptyDeityProgress()
  );
  const [unlockedDeities, setUnlockedDeities] = useState<TraitId[]>([]);
  const [featuredDeity, setFeaturedDeity] = useState<TraitId | null>(null);
  const [deitySurgeSeq, setDeitySurgeSeq] = useState(0);
  const [deityEmergeKey, setDeityEmergeKey] = useState('none');
  const [deityAwakenBanner, setDeityAwakenBanner] = useState<TraitId | null>(null);

  // Refs for immediate accurate values during async spin resolution & pure state updates
  const roundEarnedRef = useRef(0);
  const coinsRef = useRef(coins);
  coinsRef.current = coins;
  const shopLockedRef = useRef(shopLocked);
  shopLockedRef.current = shopLocked;

  // UI Overlays & Feedback
  const [encyclopediaTab, setEncyclopediaTab] = useState<EncyclopediaTab | null>(
    null
  );
  const [muted, setMuted] = useState(false);
  const [recentToast, setRecentToast] = useState<string | null>(null);
  const [pulsingTraits, setPulsingTraits] = useState<Partial<Record<TraitId, number>>>({});
  const [traitFxEvents, setTraitFxEvents] = useState<TraitActivationEvent[]>([]);
  const [traitBanner, setTraitBanner] = useState<TraitActivationEvent | null>(null);

  const timersRef = useRef<number[]>([]);
  const intervalsRef = useRef<number[]>([]);
  const prevTraitTiersRef = useRef<Partial<Record<TraitId, number>> | null>(null);
  const traitEventSeqRef = useRef(0);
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
    intervalsRef.current.forEach((id) => window.clearInterval(id));
    intervalsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      clearTraitEffects();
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

  const scheduleInterval = useCallback((fn: () => void, ms: number) => {
    const id = window.setInterval(fn, ms);
    intervalsRef.current.push(id);
    return id;
  }, []);

  const showToast = useCallback((msg: string) => {
    setRecentToast(msg);
  }, []);

  const baseDeadlineConfig = useMemo(() => getDeadlineConfig(deadline), [deadline]);
  const deadlineConfig = useMemo(
    () =>
      emergencyCreditUses > 0
        ? {
            ...baseDeadlineConfig,
            debt: Math.round(
              baseDeadlineConfig.debt * (1 + emergencyCreditUses * 0.12)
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
    ]
  );

  const levelCfg = useMemo(() => getLevelConfig(level), [level]);
  const maxSlots = levelCfg.slots + stats.extraCharmSlots;

  const baseRerollSeed =
    deadline === 1
      ? 12
      : deadline === 2
        ? 24
        : deadline === 3
          ? 42
          : deadline === 4
            ? 66
            : Math.max(96, Math.round(deadlineConfig.debt * 0.03));
  const baseRerollCost = Math.max(
    12,
    Math.round(baseRerollSeed * (1 + rerollsThisDeadline * 0.45))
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
            ? 'Đạt Cấp 6 · Chính thức mở khóa tỉ lệ xuất hiện Bùa Huyền Thoại (1%).'
            : level < 4 && curLv >= 4
              ? 'Đạt Cấp 4 · Chính thức mở khóa tỉ lệ xuất hiện Bùa Sử Thi (12%).'
              : level < 2 && curLv >= 2
                ? 'Đạt Cấp 2 · Chính thức mở khóa tỉ lệ xuất hiện Bùa Rất Hiếm (10%).'
                : `Lên Cấp ${curLv}/${MAX_LEVEL} · Mở thêm ô Bùa & tăng tỉ lệ Bùa hiếm.`
        );
      }
      return curLv;
    },
    [level, xp, showToast]
  );

  const startNewGame = useCallback(() => {
    clearAllTimers();
    clearTraitEffects();
    audioEngine.stopJackpotSfx();
    prevTraitTiersRef.current = null;
    setCoins(28);
    setTickets(5);
    setLevel(1);
    setXp(0);
    setDeadline(1);
    setEndlessMode(false);
    setRoundsUsed(0);
    setRoundInProgress(false);
    setSpinsLeft(0);
    setRoundEarnedCoins(0);
    roundEarnedRef.current = 0;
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
    setEncyclopediaTab(null);
    setRecentToast(
      `Chào mừng đến Hầm Cỏ Bốn Lá. Từ Kỳ hạn 3 bắt đầu ${TOTAL_BOSSES} Boss & từ Kỳ hạn 10 mở khóa Số 6 (2.0%).`
    );
    setPhase('PLAYING');
    audioEngine.ensureBgmPlaying();
    audioEngine.playBuy();
  }, [clearAllTimers, clearTraitEffects]);

  const enterDeadline = useCallback(
    (nextDeadlineNum: number, currentOwned: OwnedCharm[], currentLv: number) => {
      const nextCfg = getDeadlineConfig(nextDeadlineNum);
      setDeadline(nextDeadlineNum);
      setRoundsUsed(0);
      setRoundInProgress(false);
      setSpinsLeft(0);
      setRoundEarnedCoins(0);
      roundEarnedRef.current = 0;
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

      if (!shopLockedRef.current) {
        setShopSlots(rollShop(currentLv, currentOwned));
      }
      setShopLocked(false);

      updateBestRun({ highestDeadline: nextDeadlineNum });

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
    [updateBestRun]
  );

  // Start a Round (3 spins +2T or 7 spins +1T)
  const handleStartRound = useCallback(
    (baseSpins: 3 | 7, emergency: boolean = false) => {
      if (isSpinBusy || roundInProgress || roundsUsed >= 3) return;
      const fee = emergency
        ? 0
        : baseSpins === 3
          ? deadlineConfig.cost3Spins
          : deadlineConfig.cost7Spins;
      if (!emergency && coins < fee) return;

      const ticketGrant = emergency ? 0 : baseSpins === 3 ? 2 : 1;
      const totalRoundSpins = baseSpins + stats.bonusSpinsPerRound;

      setCoins((c) => c - fee);
      if (ticketGrant > 0) {
        setTickets((t) => t + ticketGrant);
      }
      setRoundsUsed((r) => r + 1);
      setSpinsLeft(totalRoundSpins);
      setRoundEarnedCoins(0);
      roundEarnedRef.current = 0;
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
      audioEngine.playBuy();
      showToast(
        emergency
          ? `Quay Tín Dụng khẩn cấp: ${totalRoundSpins} lượt (0 Ticket · +12% Nợ kỳ hạn này).`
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
    if (isSpinBusy || !roundInProgress || spinsLeft <= 0) return;

    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setIsSpinning(true);
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    setSettledCols(0);
    setHighlightedMatchIndex(-1);
    setShakeMachine(false);

    const nextSpinsRemaining = spinsLeft - 1;
    setSpinsLeft(nextSpinsRemaining);
    setTotalSpins((n) => n + 1);

    const {
      grid: finalGrid,
      lockedCells: finalLocks,
      sixesBlockedCount,
      purifiedSixCells,
    } = generateSpinGrid(stats, activeBoss, currentRoundNumber);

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
      purifiedSixCells
    );
    const preGrid = result.preTransformGrid ?? result.grid;
    const settledGrid = result.grid;

    if (roundBuffs.nextSpinLuckBonus > 0) {
      setRoundBuffs((prev) => ({ ...prev, nextSpinLuckBonus: 0 }));
    }

    audioEngine.playLeverPull();

    // Extended chaotic symbol-jumping phase before columns sequentially lock in
    const shuffleMs = fastMode ? 55 : 70;
    const colDelay = fastMode ? 80 : 165;
    const preSpinTime = fastMode ? 140 : 340;
    let settledUpTo = -1;

    setGrid(createRandomVisualGrid());
    setLockedCells([]);

    const shuffleIntervalId = scheduleInterval(() => {
      setGrid((prev) =>
        prev.map((rowArr, r) =>
          rowArr.map((sym, cIdx) =>
            cIdx <= settledUpTo
              ? preGrid[r][cIdx]
              : SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)].id
          )
        )
      );
    }, shuffleMs);

    for (let col = 0; col < 5; col++) {
      scheduleTimer(() => {
        settledUpTo = col;
        setGrid((prev) =>
          prev.map((rowArr, r) =>
            rowArr.map((sym, cIdx) =>
              cIdx <= col
                ? preGrid[r][cIdx]
                : SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)].id
            )
          )
        );
        setSettledCols(col + 1);
        audioEngine.playReelStop(col);
      }, preSpinTime + col * colDelay);
    }

    const settleTotalMs = preSpinTime + 5 * colDelay + 50;
    scheduleTimer(() => {
      window.clearInterval(shuffleIntervalId);
      intervalsRef.current = intervalsRef.current.filter((id) => id !== shuffleIntervalId);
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

      if (
        (traitCountById('orchard') >= 4 && fruitHits > 0) ||
        (traitCountById('gilded') >= 4 && treasureHits > 0) ||
        (traitCountById('geometer') >= 4 && grandHits > 0) ||
        (traitCountById('fortune') >= 4 && fortuneCritHit > 0) ||
        clockworkSpinHit > 0 ||
        cursedTaxedWinHit > 0 ||
        hexSixesAdd > 0 ||
        ambushStreakNow > 0 ||
        (traitCountById('blessed') >= 4 && blessedHits > 0) ||
        doomsdayConvAdd > 0 ||
        exorcistPurgedAdd > 0 ||
        archfiendReversedAdd > 0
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
          blessedPatternsHit:
            prev.blessedPatternsHit + (traitCountById('blessed') >= 4 ? blessedHits : 0),
          doomsdayCellsConverted: prev.doomsdayCellsConverted + doomsdayConvAdd,
          exorcistSixesPurged: prev.exorcistSixesPurged + exorcistPurgedAdd,
          archfiend666Reversed: prev.archfiend666Reversed + archfiendReversedAdd,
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

      // Handle 6-6-6 Strike economy atomically (audio/shake fire on scoring beat to avoid overlap!)
      let sixSixSixToast: string | null = null;
      if (result.triggered666) {
        setSixSixSixCount((n) => n + 1);

        if (result.reversed666) {
          const hasArchfiend = stats.activeTraits.some(
            (t) => t.trait.id === 'archfiend' && t.activeTierIndex >= 0
          );
          const hasLuciferDeity = unlockedDeities.includes('archfiend');
          const bonusRate = hasLuciferDeity ? 3.5 : hasArchfiend ? 1.8 : 1.5;
          const reversalGain = Math.max(
            Math.round(deadlineConfig.debt * (hasLuciferDeity ? 0.35 : 0.15)),
            Math.round(updatedRoundEarned * bonusRate)
          );
          sixSixSixCoinDelta = reversalGain;
          spinNetDelta += reversalGain;
          updatedRoundEarned += reversalGain;
          if (result.sixBonusTickets > 0) {
            setTickets((t) => t + result.sixBonusTickets);
          }
          sixSixSixToast = `${hasLuciferDeity ? 'LUCIFER-IX ' : ''}ĐẢO NGƯỢC 6-6-6 · Nhận ngay +${formatMoney(reversalGain)}$ & +${result.sixBonusTickets} Ticket.`;
        } else {
          const wipeAmount = Math.round(
            updatedRoundEarned * result.sixLossPercent
          );
          sixSixSixCoinDelta = -wipeAmount;
          spinNetDelta -= wipeAmount;
          updatedRoundEarned = Math.max(0, updatedRoundEarned - wipeAmount);
          sixSixSixToast =
            wipeAmount > 0
              ? `6-6-6. Mất ${formatMoney(wipeAmount)}$ vừa quay trong hiệp này — bạn vẫn được quay tiếp.`
              : '6-6-6 xuất hiện nhưng lá chắn đã bảo vệ toàn bộ tiền hiệp này.';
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
      if (extraSpinRefunds > 0) {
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

      // Stage Rhythmic Pre-Scoring Effect Choreography (1.0s beat per effect -> Musical Cues!)
      type PreStep =
        | { kind: 'deity'; category: EffectMusicCategory }
        | { kind: 'doomsday'; category: 'doomsday' };

      const preSteps: PreStep[] = [];
      if (result.deityEffects && result.deityEffects.length > 0) {
        for (const eff of result.deityEffects) {
          preSteps.push({
            kind: 'deity',
            category: getEffectMusicCategory(eff.traitId),
          });
        }
      }
      const hasAzathothStep = Boolean(
        result.deityEffects?.some((e) => e.traitId === 'doomsday_dice')
      );
      const hasDoomsdayConv = Boolean(
        result.doomsdayConvertedCells && result.doomsdayConvertedCells.length > 0
      );
      if (hasDoomsdayConv && !hasAzathothStep) {
        preSteps.push({ kind: 'doomsday', category: 'doomsday' });
      }

      const startScoringPhase = () => {
        setActivePreEffectIndex(-1);
        if (result.triggered666) {
          setSpinFxStage('settled');
          setShakeMachine(true);
          scheduleTimer(() => setShakeMachine(false), 380);
          if (result.reversed666) {
            audioEngine.playSixReversed();
          } else {
            audioEngine.playSixSixSix();
          }
          if (sixSixSixToast) {
            showToast(sixSixSixToast);
          }
          return;
        }

        if (result.matches.length === 0) {
          setSpinFxStage('settled');
          if (result.sixBonusPayout > 0) {
            audioEngine.playCoinGain();
          } else {
            audioEngine.playDrySpin();
          }
          if (result.deityFreeSpinRefunded) {
            showToast('Chronos-Prime: Tua Ngược hoàn +1 lượt quay & +0.5× Pattern Mult.');
          } else if (result.ambushFreeSpinRefunded) {
            showToast('Phụ trợ Phục Kích: Quay trượt nhưng được hoàn lại +1 lượt quay.');
          }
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
        const stepMs = fastMode ? 320 : 1000;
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
        }, maxSteps * stepMs + 140);
      };

      if (preSteps.length > 0) {
        setGrid(preGrid);
        const beatMs = fastMode ? 420 : 1000;
        const chargeMs = fastMode ? 90 : 180;

        // If Doomsday Dice is a separate step AFTER Deity, hold Doomsday cell flips until its own beat!
        const hasLateDoomsdayStep =
          preSteps.length > 1 &&
          preSteps[preSteps.length - 1].kind === 'doomsday' &&
          Boolean(result.doomsdayConvertedCells?.length);
        const midGrid = hasLateDoomsdayStep
          ? settledGrid.map((rowArr, r) =>
              rowArr.map((sym, c) =>
                result.doomsdayConvertedCells?.some((dc) => dc.row === r && dc.col === c)
                  ? preGrid[r][c]
                  : sym
              )
            )
          : settledGrid;

        preSteps.forEach((step, k) => {
          const stepStartMs = k * beatMs;
          const runPreGlow = () => {
            setActivePreEffectIndex(k);
            setSpinFxStage('pre_glow');
            audioEngine.playEffectCharge(step.category, k);
          };

          if (stepStartMs === 0) {
            runPreGlow();
          } else {
            scheduleTimer(runPreGlow, stepStartMs);
          }

          scheduleTimer(() => {
            setGrid(k === preSteps.length - 1 ? settledGrid : midGrid);
            setSpinFxStage('morphed');
            if (step.kind === 'deity') {
              setDeitySurgeSeq((s) => s + 1);
            }
            audioEngine.playRhythmicEffect(step.category, k);
          }, stepStartMs + chargeMs);
        });

        scheduleTimer(() => {
          startScoringPhase();
        }, preSteps.length * beatMs);
      } else {
        setGrid(settledGrid);
        startScoringPhase();
      }

      // End of Round -> Apply Interest, Chronos Red Button Recharge & Contraband End-of-Round Black Tokens
      const roundEnded =
        nextSpinsRemaining <= 0 &&
        !result.ambushFreeSpinRefunded &&
        !result.deityFreeSpinRefunded;
      if (roundEnded) {
        setRoundInProgress(false);
        setRoundBuffs(createEmptyRoundBuffs());
        setContrabandWeapons((prev) =>
          prev.roundOverdriveActive ? { ...prev, roundOverdriveActive: false } : prev
        );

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

        const endBlackTokens = stats.contrabandEndRoundTokens;
        if (endBlackTokens > 0) {
          setBlackCoins((b) => b + endBlackTokens);
        }

        const rawInterest =
          stats.endOfRoundInterestRate > 0
            ? Math.floor(projectedCoinsAfterSpin * stats.endOfRoundInterestRate)
            : 0;
        const interest = Math.min(stats.endOfRoundInterestCap, rawInterest);

        if (interest > 0) {
          setCoins((c) => c + interest);
          showToast(
            `Hết Hiệp ${currentRoundNumber}: Nhận +${formatMoney(interest)}$ lãi suất${
              endBlackTokens > 0 ? ` & +${endBlackTokens} Huy Hiệu Đen.` : '.'
            }`
          );
        } else if (endBlackTokens > 0) {
          showToast(
            `Hết Hiệp ${currentRoundNumber}: Thu về +${endBlackTokens} Huy Hiệu Đen.`
          );
        }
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
    scheduleTimer,
    scheduleInterval,
    deadlineConfig.debt,
    highestSingleSpin,
    updateBestRun,
    showToast,
    unlockedDeities,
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

    const activatedNames: string[] = [];
    let extraSpinsGranted = 0;
    let bonusXpGranted = 0;
    let dryStreakAdd = 0;
    let tributePointsAdd = 0;
    const weightAdds: Partial<Record<CoreSymbolId, number>> = {};
    let symMultAdd = 0;
    let roundLuckAdd = 0;
    let nextSpinLuckAdd = 0;
    let blockSixes = false;
    let doomsdayExtraCellsAdd = 0;
    let doomsdayForceMax = false;

    const nextOwnedCharms = ownedCharms.map((oc) => {
      const def = CHARM_MAP[oc.charmId];
      if (!def?.redButton || oc.energy <= 0) return oc;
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
          nextSpinLuckAdd += 28;
          break;
        case 'six_ward_amulet':
          blockSixes = true;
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
          dryStreakAdd += 3;
          break;
        case 'eclipse_sniper':
          dryStreakAdd += 6;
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
          doomsdayExtraCellsAdd += 3;
          break;
        case 'omega_doomsday_die':
          doomsdayForceMax = true;
          break;
      }
      return { ...oc, energy: oc.energy - 1 };
    });

    if (activatedNames.length === 0) return;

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
        roundLuckBonus: prev.roundLuckBonus + roundLuckAdd,
        nextSpinLuckBonus: prev.nextSpinLuckBonus + nextSpinLuckAdd,
        blockAllSixesThisRound: prev.blockAllSixesThisRound || blockSixes,
        doomsdayExtraCellsBonus:
          prev.doomsdayExtraCellsBonus + doomsdayExtraCellsAdd,
        doomsdayForceMaxRoll: prev.doomsdayForceMaxRoll || doomsdayForceMax,
      };
    });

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
    }

    setRedButtonUsedThisRound(true);
    audioEngine.playRedButton();
    showToast(`Kích hoạt Nút Đỏ: ${activatedNames.join(', ')}.`);
  }, [
    isSpinBusy,
    roundInProgress,
    stats.redButtonSealed,
    redButtonUsedThisRound,
    redButtonReadyCount,
    ownedCharms,
    blessedSymbol,
    addXpWithLevelUp,
    showToast,
  ]);

  // Pay Debt (Requires >= 1 round played; applies Vault Carryover Cap, Tribute Streak & Contraband bounties)
  const handlePayDebt = useCallback(() => {
    if (isSpinBusy || roundsUsed < 1 || coins < deadlineConfig.debt) return;

    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    const wasEarly = roundsUsed < 3;
    const ticketReward = getEarlyPayoffTicketReward(
      roundsUsed,
      stats.extraEarlyPayoffTickets
    );

    const bossTickets = deadlineConfig.boss?.rewardTickets ?? 0;
    const bossXp = deadlineConfig.boss?.rewardXp ?? 0;
    const bossIndexDefeated = deadlineConfig.boss?.index ?? 0;

    // Vault Carryover Cap prevents infinite coin snowball across deadlines (expanded by Tycoon)
    // Vault Carryover Cap prevents infinite coin snowball across deadlines (expanded by Tycoon)
    const nextDeadlineNum = deadline + 1;
    const nextCfg = getDeadlineConfig(nextDeadlineNum);
    const remainingAfterDebt = Math.max(0, coins - deadlineConfig.debt);
    
    // ĐẶC QUYỀN TRẢ SỚM: Nới trần két cực mạnh để Snowball kinh tế
    const earlyVaultBonus = roundsUsed === 1 ? 0.12 : (roundsUsed === 2 ? 0.08 : 0);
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
    setRoundBuffs(createEmptyRoundBuffs());
    setRedButtonUsedThisRound(false);
    setContrabandWeapons(createEmptyContrabandWeapons());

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

    updateBestRun({
      highestDeadline: deadline,
      highestBossDefeated: bossIndexDefeated,
    });

    // Victory after defeating Boss #50 at Deadline 52!
    if (deadline === FINAL_CAMPAIGN_DEADLINE && !endlessMode) {
      updateBestRun({
        highestDeadline: FINAL_CAMPAIGN_DEADLINE,
        highestBossDefeated: TOTAL_BOSSES,
        victories: 1,
      });
      setPhase('VICTORY');
      return;
    }

    const contrabandNote =
      contrabandBonusTokens > 0 ? ` · +${contrabandBonusTokens} HHĐ` : '';
    const vaultNote =
      sweptExcess > 0
        ? ` · Két giữ tối đa ${formatMoney(keptCoins)} Φ`
        : (wasEarly ? ` · Đặc quyền nới Trần két +${roundsUsed === 1 ? '12%' : '8%'}` : '');

    if (deadlineConfig.grantAugmentAfter) {
      const choices = rollAugmentChoices(deadline, augmentIds);
      if (choices.length > 0) {
        setAugmentChoices(choices);
        setAugmentRerolled([false, false, false]);
        setPendingNextDeadline(nextDeadlineNum);
        setPhase('AUGMENT_PICK');
        showToast(
          `Vượt Kỳ Hạn ${deadline} · +${ticketReward + bossTickets} Ticket${contrabandNote} · Chọn Lõi Công Nghệ.`
        );
        return;
      }
    }

    showToast(
      `Vượt Kỳ Hạn ${deadline} · +${ticketReward + bossTickets} Ticket${
        wasEarly ? ' (Trả sớm)' : ''
      } · +${xpGain} XP${contrabandNote}${vaultNote}.`
    );
    enterDeadline(nextDeadlineNum, updatedCharms, projectedLevel);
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
    tributeClaimedThisDeadline,
    ownedCharms,
    addXpWithLevelUp,
    deadline,
    endlessMode,
    augmentIds,
    updateBestRun,
    enterDeadline,
    showToast,
  ]);

  // Select Augment
  const handleSelectAugment = useCallback(
    (aug: AugmentDef) => {
      setAugmentIds((prev) => [...prev, aug.id]);
      audioEngine.playLevelUp();

      let bonusXp = 0;
      if (aug.id === 'silver_extra_slot') {
        setTickets((t) => t + 1);
      } else if (aug.id === 'silver_fast_learner') {
        bonusXp = 12;
      } else if (aug.id === 'silver_ticket_windfall') {
        setTickets((t) => t + 3);
      } else if (aug.id === 'silver_merchant_ledger') {
        setCoins((c) => c + 250);
      } else if (aug.id === 'gold_compound_vault') {
        setCoins((c) => c + 400);
      } else if (aug.id === 'gold_overclocked_lever') {
        setTickets((t) => t + 2);
      } else if (aug.id === 'gold_ticket_mint') {
        setTickets((t) => t + 5);
      } else if (aug.id === 'gold_academy_grant') {
        bonusXp = 24;
      } else if (aug.id === 'prismatic_golden_expansion') {
        setTickets((t) => t + 4);
        bonusXp = 28;
      } else if (aug.id === 'prismatic_level13_ascension') {
        bonusXp = 40;
      } else if (aug.id === 'prismatic_mythic_forge') {
        setTickets((t) => t + 6);
      } else if (aug.id === 'silver_smuggler_stash') {
        setBlackCoins((b) => b + 24);
      } else if (aug.id === 'prismatic_black_armada') {
        setBlackCoins((b) => b + 60);
      } else if (aug.id === 'prismatic_tribute_overflow') {
        setTributePoints((p) => p + 120);
      }

      const addedRedCharges =
        aug.id === 'silver_crimson_battery'
          ? 2
          : aug.id === 'prismatic_red_overdrive'
            ? 3
            : 0;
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
      enterDeadline(nextD, nextOwnedCharms, nextLevel);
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
      setAugmentChoices((prev) =>
        prev.map((item, idx) => (idx === index ? replacement : item))
      );
      setAugmentRerolled((prev) =>
        prev.map((flag, idx) => (idx === index ? true : flag))
      );
      audioEngine.playBuy();
    },
    [augmentRerolled, augmentChoices, deadline, augmentIds]
  );

  // Shop Actions (5 slots)
  const handleBuyCharm = useCallback(
    (slotUid: string) => {
      if (isSpinBusy) return;
      const slot = shopSlots.find((s) => s.uid === slotUid && !s.sold);
      if (!slot) return;
      const def = CHARM_MAP[slot.charmId];
      if (!def || tickets < def.cost) return;

      if (def.consumable) {
        setTickets((t) => t - def.cost);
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
          showToast('Dùng Ắc Quy Xe Hơi: Nạp đầy 100% năng lượng Nút Đỏ.');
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
        }
        audioEngine.playCharmBuy(def.rarity);
        return;
      }

      if (ownedCharms.length >= maxSlots) {
        showToast('Kệ Bùa đã đầy. Hãy mua XP lên cấp hoặc bán bớt Bùa.');
        return;
      }

      setTickets((t) => t - def.cost);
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
      audioEngine.playCharmBuy(def.rarity);
      showToast(`Đã trang bị ${def.name}.`);
    },
    [
      isSpinBusy,
      shopSlots,
      tickets,
      ownedCharms.length,
      maxSlots,
      stats.redButtonBonusCharges,
      addXpWithLevelUp,
      showToast,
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
      setTickets((t) => t + refund.tickets);
      setCoins((c) => c + refund.coins);
      audioEngine.playCoinGain();
      showToast(
        `Đã bán ${def?.name ?? 'Bùa'}: +${refund.tickets} Ticket & +${formatMoney(refund.coins)}$.`
      );
    },
    [isSpinBusy, ownedCharms, deadline, stats.sellRefundBonus, showToast]
  );

  const handleRerollShop = useCallback(() => {
    if (isSpinBusy || coins < rerollCost) return;
    setCoins((c) => c - rerollCost);
    setRerollsThisDeadline((n) => n + 1);
    setShopSlots(rollShop(level, ownedCharms));
    setShopLocked(false);
    audioEngine.playBuy();
  }, [isSpinBusy, coins, rerollCost, level, ownedCharms]);

  const handleBuyXp = useCallback(() => {
    if (isSpinBusy || level >= MAX_LEVEL) return;
    const cost = Math.max(
      1,
      Math.round(levelCfg.xpBuyCost * (1 - stats.xpCostDiscount))
    );
    if (coins < cost) return;
    setCoins((c) => c - cost);
    addXpWithLevelUp(4);
    audioEngine.playBuy();
  }, [isSpinBusy, level, levelCfg.xpBuyCost, stats.xpCostDiscount, coins, addXpWithLevelUp]);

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
    if (preview.grantsFreeRarity) {
      const ownedSet = new Set(ownedCharms.map((o) => o.charmId));
      const pool = CHARMS.filter(
        (c) =>
          c.rarity === preview.grantsFreeRarity &&
          !c.exclusive &&
          !ownedSet.has(c.id)
      );
      if (ownedCharms.length < nextMaxSlots && pool.length > 0) {
        const picked = pool[Math.floor(Math.random() * pool.length)];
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
  ]);

  // Contraband (Kho Ngoại Binh) Arms Dealer — 3 Tactical Boss-Counter Weapons & 4 High-Risk Smuggled Upgrades
  const handleBuyBlackMarketItem = useCallback(
    (itemId: string) => {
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
      if (item.id === 'bm_smuggled_map' && blackMarketBuffs.smuggledMapPurchases >= 5) return;
      if (item.id === 'bm_iron_anchor' && blackMarketBuffs.anchorPurchases >= 3) return;
      if (item.id === 'bm_admiral_pact' && blackMarketBuffs.vaultPurchases >= 2) return;

      if (item.charmGrantId) {
        if (ownedCharms.some((c) => c.charmId === item.charmGrantId)) return;
        if (ownedCharms.length >= maxSlots) {
          showToast('Kệ Bùa đã đầy. Hãy mở thêm ô trước khi mua Bùa Cấm.');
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
        case 'bm_smuggled_map':
          setBlackMarketBuffs((prev) => ({
            ...prev,
            symbolMultBonus: Math.round((prev.symbolMultBonus + 0.8) * 100) / 100,
            patternMultBonus: Math.round((prev.patternMultBonus + 0.9) * 100) / 100,
            luckBonus: prev.luckBonus + 6,
            taxPenalty: Math.round((prev.taxPenalty + 0.025) * 1000) / 1000,
            smuggledMapPurchases: prev.smuggledMapPurchases + 1,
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
            finalMultBonus: Math.round((prev.finalMultBonus + 0.25) * 100) / 100,
            sixRiskPenalty: Math.round((prev.sixRiskPenalty + 2.0) * 10) / 10,
            vaultPurchases: prev.vaultPurchases + 1,
          }));
          break;
      }

      audioEngine.playCharmBuy(
        item.charmGrantId ? 'legendary' : item.category === 'tactical' ? 'epic' : 'rare'
      );
      showToast(
        item.category === 'tactical'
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
      blackMarketBuffs.smuggledMapPurchases,
      blackMarketBuffs.anchorPurchases,
      blackMarketBuffs.vaultPurchases,
      ownedCharms,
      maxSlots,
      showToast,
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

  const handleGiveUpAfterRound3 = useCallback(() => {
    if (isSpinBusy) return;
    clearAllTimers();
    audioEngine.stopJackpotSfx();
    setSpinFxStage('idle');
    setActivePreEffectIndex(-1);
    audioEngine.playGameOver();
    updateBestRun({
      highestDeadline: deadline,
      highestBossDefeated: Math.max(0, Math.min(30, deadline - 3)),
    });
    setPhase('GAME_OVER');
  }, [isSpinBusy, clearAllTimers, updateBestRun, deadline]);

  const handleContinueEndless = useCallback(() => {
    setEndlessMode(true);
    enterDeadline(FINAL_CAMPAIGN_DEADLINE + 1, ownedCharms, level);
  }, [enterDeadline, ownedCharms, level]);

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
    setFeaturedDeity(chosen);
    setDeityEmergeKey(`${chosen}-${Date.now()}`);
    setDeityAwakenBanner(chosen);
    setShakeMachine(true);
    scheduleTimer(() => setShakeMachine(false), 380);
    audioEngine.playDeityAwaken();
    showToast(
      `THẦN GIÁNG LÂM. ${chosenDef.name} (${chosenDef.title}) là Vị Thần Hộ Mệnh duy nhất của ván này (+2 mốc & ${chosenDef.powerName}).`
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
    scheduleTimer,
    showToast,
  ]);

  const handleSelectFeaturedDeity = useCallback((id: TraitId) => {
    setFeaturedDeity(id);
    setDeityEmergeKey(`${id}-${Date.now()}`);
    audioEngine.playDeityTrigger();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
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

      if (encyclopediaTab !== null || showTributeModal || showBlackMarket) return;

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
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    phase,
    encyclopediaTab,
    showTributeModal,
    showBlackMarket,
    roundInProgress,
    spinsLeft,
    isSpinBusy,
    handleSpin,
    handlePressRedButton,
    handleBuyXp,
    handleRerollShop,
  ]);

  const ownedCharmIds = useMemo(
    () => ownedCharms.map((o) => o.charmId),
    [ownedCharms],
  );

  if (phase === 'TITLE_MENU') {
    return (
      <>
        <TitleScreen
          onStart={startNewGame}
          onOpenEncyclopedia={() => setEncyclopediaTab('rules')}
          bestRun={bestRun}
          disableKeyboard={encyclopediaTab !== null}
        />
        {encyclopediaTab && (
          <EncyclopediaModal
            initialTab={encyclopediaTab}
            onClose={() => setEncyclopediaTab(null)}
          />
        )}
      </>
    );
  }

  const bossesDefeatedCount = Math.max(0, Math.min(TOTAL_BOSSES, deadline - 3));
  const hasOpenModal =
    Boolean(encyclopediaTab) ||
    showTributeModal ||
    showBlackMarket ||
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
            {endlessMode ? 'Chế độ Vô Tận' : `Boss ${bossesDefeatedCount}/${TOTAL_BOSSES}`}
          </span>
        </div>

        {/* Center Resource Counters with Hover Holograms */}
        <div className="flex items-center gap-3.5 sm:gap-5">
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
                  Đơn vị duy nhất để mua Bùa trong Cửa Hàng. Nhận thêm từ gói [3] (+2T), gói [7] (+1T) và trả nợ sớm.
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
                  <strong className="text-emerald-300">+{7 + stats.extraEarlyPayoffTickets}T & +12% Trần Két cho kỳ hạn sau</strong>, Hiệp 2 nhận{' '}
                  <strong className="text-emerald-300">+{3 + stats.extraEarlyPayoffTickets}T & +8% Trần Két cho kỳ hạn sau</strong>, Hiệp 3 nhận 0T.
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
            className="rounded-lg border border-slate-700 bg-[#0C1420] p-2 text-slate-300 transition-colors hover:border-rose-400/60 hover:text-rose-300 cursor-pointer"
            aria-label="Chơi lại ván mới"
            title="Chơi lại ván mới"
          >
            <RotateCcw className="h-4 w-4" />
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
            onOpenTribute={() => setShowTributeModal(true)}
            onOpenBlackMarket={() => setShowBlackMarket(true)}
            onOpenTraitsCodex={() => setEncyclopediaTab('traits')}
            onOpenDeitiesCodex={() => setEncyclopediaTab('deities')}
            deityProgress={deityProgress}
            unlockedDeities={unlockedDeities}
            pulsingTraits={pulsingTraits}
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
            roundEarnedCoins={roundEarnedCoins}
            deadlineConfig={deadlineConfig}
            roundsUsed={roundsUsed}
            spinsLeft={spinsLeft}
            roundInProgress={roundInProgress}
            fastMode={fastMode}
            onToggleFastMode={() => setFastMode((f) => !f)}
            onStartRound={handleStartRound}
            onSpin={handleSpin}
            onPayDebt={handlePayDebt}
            onGiveUpAfterRound3={handleGiveUpAfterRound3}
            earlyPayoffTickets={earlyPayoffTickets}
            redButtonReadyCount={redButtonReadyCount}
            redButtonTotalCount={redButtonCharms.length}
            redButtonUsedThisRound={redButtonUsedThisRound}
            redButtonDetails={redButtonDetails}
            onPressRedButton={handlePressRedButton}
            activeBoss={activeBoss}
            currentRound={currentRoundNumber}
            drySpinStreak={drySpinStreak}
            sixShieldActive={roundBuffs.blockAllSixesThisRound}
            onOpenPatterns={() => setEncyclopediaTab('patterns')}
            recentToast={recentToast}
            emergencyCreditUses={emergencyCreditUses}
            featuredDeity={featuredDeity}
            unlockedDeities={unlockedDeities}
            deitySurgeSeq={deitySurgeSeq}
            deityEmergeKey={deityEmergeKey}
            onSelectFeaturedDeity={handleSelectFeaturedDeity}
            onOpenDeitiesCodex={() => setEncyclopediaTab('deities')}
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
            rerollCost={rerollCost}
            deadline={deadline}
            stats={stats}
            disabled={isSpinBusy}
            onBuyCharm={handleBuyCharm}
            onSellCharm={handleSellCharm}
            onRerollShop={handleRerollShop}
            onToggleLockShop={() => setShopLocked((l) => !l)}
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
          hasCannon={ownedCharms.some((c) => c.charmId === 'contraband_cannon')}
          usedSlots={ownedCharms.length}
          maxSlots={maxSlots}
          disabled={isSpinBusy}
          onBuyItem={handleBuyBlackMarketItem}
          onClose={() => setShowBlackMarket(false)}
        />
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
          totalSpins={totalSpins}
          highestSingleSpin={highestSingleSpin}
          jackpotsHit={jackpotsHit}
          sixSixSixCount={sixSixSixCount}
          onRestart={startNewGame}
          onContinueEndless={
            phase === 'VICTORY' ? handleContinueEndless : undefined
          }
        />
      )}

      <TraitActivationFxOverlay events={traitFxEvents} banner={traitBanner} />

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
                THẦN GIÁNG LÂM · +2 MỐC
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
    </div>
  );
}
