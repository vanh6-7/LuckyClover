
import { AUGMENTS } from '../data/augments';
import { CHARMS, CHARM_MAP } from '../data/charms';
import { DEITIES } from '../data/deities';
import {
  getAugmentTierForDeadline,
  getBaseSixChance,
  getDeadlineConfig,
  getLevelConfig,
} from '../data/deadlines';
import { PATTERNS, PATTERN_EVAL_ORDER } from '../data/patterns';
import { SYMBOL_LIST, SYMBOLS } from '../data/symbols';
import { TRAIT_LIST } from '../data/traits';
import {
  ActiveTraitState,
  AugmentDef,
  AugmentTier,
  BlackMarketBuffs,
  BossDef,
  CharmDef,
  ComputedStats,
  ContrabandWeaponState,
  CoreSymbolId,
  DeitySpinEffect,
  MatchedPattern,
  OwnedCharm,
  PatternCoord,
  PatternId,
  Rarity,
  ShopSlot,
  SpinResult,
  SymbolId,
  TraitId,
} from '../types/game';

export interface ActiveRoundBuffs {
  symbolWeightBoost: Partial<Record<CoreSymbolId, number>>;
  symbolMultBonus: number;
  roundLuckBonus: number;
  nextSpinLuckBonus: number;
  blockAllSixesThisRound: boolean;
  doomsdayExtraCellsBonus: number;
  doomsdayForceMaxRoll: boolean;
  chronosPatternMultBonus: number;
  sylvanisFruitValueBonus: number;
}

export interface StatsContext {
  ownedCharms: OwnedCharm[];
  augmentIds: string[];
  tickets: number;
  level: number;
  deadline: number;
  lastDeadlineWasEarly: boolean;
  drySpinStreak: number;
  sixSeenTotal: number;
  sixBlockedTotal: number;
  roundBuffs: ActiveRoundBuffs;
  blackMarketBuffs: BlackMarketBuffs;
  contrabandWeapons: ContrabandWeaponState;
  tributePoints: number;
  tributeStreak: number;
  tributeBonusSymMult: number;
  tributeBonusPatMult: number;
  tributeBonusSlots: number;
  blessedSymbol: CoreSymbolId;
  activeBoss: BossDef | null;
  currentRound: number; // 1..3
  unlockedDeities?: TraitId[];
}

export function createEmptyRoundBuffs(): ActiveRoundBuffs {
  return {
    symbolWeightBoost: {},
    symbolMultBonus: 0,
    roundLuckBonus: 0,
    nextSpinLuckBonus: 0,
    blockAllSixesThisRound: false,
    doomsdayExtraCellsBonus: 0,
    doomsdayForceMaxRoll: false,
    chronosPatternMultBonus: 0,
    sylvanisFruitValueBonus: 0,
  };
}

export function createEmptyBlackMarketBuffs(): BlackMarketBuffs {
  return {
    symbolMultBonus: 0,
    patternMultBonus: 0,
    luckBonus: 0,
    extraSpins: 0,
    extraSlots: 0,
    finalMultBonus: 0,
    taxPenalty: 0,
    sixRiskPenalty: 0,
    smuggledMapPurchases: 0,
    anchorPurchases: 0,
    vaultPurchases: 0,
  };
}

export function createEmptyContrabandWeapons(): ContrabandWeaponState {
  return {
    roundOverdriveActive: false,
    bossBreakerActive: false,
    silverBulletsActive: false,
  };
}

const MULTI_TIER_TRAITS: TraitId[] = [
  'orchard',
  'gilded',
  'geometer',
  'fortune',
  'clockwork',
  'tycoon',
  'cursed',
  'hex666',
  'scholar',
  'alchemist',
  'ambush',
  'harmony',
  'tribute',
  'contraband',
  'blessed',
  'doomsday_dice',
];

export const TOTAL_UNIQUE_CHARMS_BY_TRAIT: Record<TraitId, number> = (() => {
  const counts = {} as Record<TraitId, number>;
  for (let i = 0; i < TRAIT_LIST.length; i++) {
    counts[TRAIT_LIST[i].id] = 0;
  }
  for (let i = 0; i < CHARMS.length; i++) {
    const c = CHARMS[i];
    if (c.consumable) continue;
    for (let j = 0; j < c.traits.length; j++) {
      counts[c.traits[j]] = (counts[c.traits[j]] ?? 0) + 1;
    }
  }
  return counts;
})();

export function computeStats(ctx: StatsContext): ComputedStats {
  const {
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
    currentRound,
    unlockedDeities = [],
  } = ctx;

  const unlockedDeitySet = new Set<TraitId>(unlockedDeities.slice(0, 1));

  // 1. Count unique charms per trait (TFT rule: duplicates don't double-count traits)
  const rawTraitCounts: Record<TraitId, number> = {
    orchard: 0,
    gilded: 0,
    geometer: 0,
    fortune: 0,
    clockwork: 0,
    tycoon: 0,
    cursed: 0,
    hex666: 0,
    scholar: 0,
    alchemist: 0,
    ambush: 0,
    harmony: 0,
    tribute: 0,
    contraband: 0,
    blessed: 0,
    doomsday_dice: 0,
    exorcist: 0,
    archfiend: 0,
    sovereign: 0,
  };

  for (let i = 0; i < ownedCharms.length; i++) {
    const cid = ownedCharms[i].charmId;
    let isDup = false;
    for (let j = 0; j < i; j++) {
      if (ownedCharms[j].charmId === cid) {
        isDup = true;
        break;
      }
    }
    if (isDup) continue;
    const def = CHARM_MAP[cid];
    if (!def) continue;
    const tr = def.traits;
    for (let k = 0; k < tr.length; k++) {
      rawTraitCounts[tr[k]] += 1;
    }
  }

  const traitCounts: Record<TraitId, number> = { ...rawTraitCounts };

  // Augment + Unique Sovereign bonus (+1 count to every multi-tier trait with >= 3 unique charms, capped at +2)
  let hasGoldTraitCrown = false;
  let hasPrismaticOmni = false;
  let hasBlessedAugment = false;
  for (let i = 0; i < augmentIds.length; i++) {
    const aid = augmentIds[i];
    if (aid === 'gold_trait_crown') hasGoldTraitCrown = true;
    else if (aid === 'prismatic_omni_synergy') hasPrismaticOmni = true;
    else if (
      aid === 'silver_blessed_omen' ||
      aid === 'gold_divine_favor' ||
      aid === 'prismatic_celestial_blessing'
    ) {
      hasBlessedAugment = true;
    }
  }
  const multiTraitBoost = Math.min(
    2,
    (hasGoldTraitCrown ? 1 : 0) +
      (hasPrismaticOmni ? 1 : 0) +
      (traitCounts.sovereign >= 1 ? 1 : 0)
  );

  if (multiTraitBoost > 0) {
    for (let i = 0; i < MULTI_TIER_TRAITS.length; i++) {
      const t = MULTI_TIER_TRAITS[i];
      if (rawTraitCounts[t] >= 3) {
        traitCounts[t] = rawTraitCounts[t] + multiTraitBoost;
      }
    }
  }

  // Imperator-Ω (Sovereign Deity): +1 count to EVERY multi-tier trait currently on board
  if (unlockedDeitySet.has('sovereign')) {
    for (let i = 0; i < MULTI_TIER_TRAITS.length; i++) {
      const t = MULTI_TIER_TRAITS[i];
      if (rawTraitCounts[t] >= 1) {
        traitCounts[t] += 1;
      }
    }
  }

  // Each unlocked Deity grants +2 count to its representative Trait!
  for (const dId of unlockedDeitySet) {
    traitCounts[dId] = (traitCounts[dId] ?? 0) + 2;
  }

  // Capstone Lock: The highest (N + 2) breakpoint of every trait STRICTLY requires
  // owning ALL N unique charms of that trait AND having summoned its representative Deity!
  for (let i = 0; i < TRAIT_LIST.length; i++) {
    const trait = TRAIT_LIST[i];
    const lastBp = trait.breakpoints[trait.breakpoints.length - 1];
    if (!lastBp?.capstone) continue;
    const totalCharms = TOTAL_UNIQUE_CHARMS_BY_TRAIT[trait.id] ?? 0;
    const hasFullSetAndDeity =
      rawTraitCounts[trait.id] >= totalCharms && unlockedDeitySet.has(trait.id);
    if (!hasFullSetAndDeity && traitCounts[trait.id] >= lastBp.count) {
      traitCounts[trait.id] = lastBp.count - 1;
    }
  }

  const tierById = {} as Record<TraitId, number>;
  let activeTraitCount = 0;
  const traitLen = TRAIT_LIST.length;
  const activeTraits: ActiveTraitState[] = new Array(traitLen);
  for (let i = 0; i < traitLen; i++) {
    const trait = TRAIT_LIST[i];
    const count = traitCounts[trait.id];
    const rawCount = rawTraitCounts[trait.id];
    const deityBonus = unlockedDeitySet.has(trait.id) ? 2 : 0;
    let activeTierIndex = -1;
    let activeBreakpoint = 0;
    const bps = trait.breakpoints;
    for (let idx = 0; idx < bps.length; idx++) {
      if (count >= bps[idx].count) {
        activeTierIndex = idx;
        activeBreakpoint = bps[idx].count;
      }
    }
    tierById[trait.id] = activeTierIndex;
    if (activeTierIndex >= 0) activeTraitCount += 1;
    activeTraits[i] = {
      trait,
      count,
      rawCount,
      deityBonus,
      activeTierIndex,
      activeBreakpoint,
    };
  }

  const getTraitTier = (id: TraitId) => tierById[id];

  // 2. Initialize base values
  const symbolValues = {} as Record<CoreSymbolId, number>;
  const symbolWeights = {} as Record<CoreSymbolId, number>;
  for (let i = 0; i < SYMBOL_LIST.length; i++) {
    const sym = SYMBOL_LIST[i];
    symbolValues[sym.id] = sym.baseValue;
    symbolWeights[sym.id] = sym.baseWeight;
  }

  const patternValues: Record<PatternId, number> = {
    hor_s: PATTERNS.hor_s.baseValue,
    hor_l: PATTERNS.hor_l.baseValue,
    hor_xl: PATTERNS.hor_xl.baseValue,
    vert: PATTERNS.vert.baseValue,
    diag: PATTERNS.diag.baseValue,
    v_shape: PATTERNS.v_shape.baseValue,
    inv_v: PATTERNS.inv_v.baseValue,
    zig: PATTERNS.zig.baseValue,
    zag: PATTERNS.zag.baseValue,
    cross: PATTERNS.cross.baseValue,
    wings: PATTERNS.wings.baseValue,
    eye: PATTERNS.eye.baseValue,
    frame: PATTERNS.frame.baseValue,
    jackpot: PATTERNS.jackpot.baseValue,
  };

  const deadlineDebt = getDeadlineConfig(deadline).debt;
  let symbolMult = 1.0 + blackMarketBuffs.symbolMultBonus + tributeBonusSymMult;
  let patternMult = 1.0 + blackMarketBuffs.patternMultBonus + tributeBonusPatMult;
  let luck = 12 + blackMarketBuffs.luckBonus;
  let bonusSpinsPerRound = blackMarketBuffs.extraSpins;
  let xpCostDiscount = 0;
  let rerollDiscount = 0;
  let endOfRoundInterestRate = 0.015; // Base CHỈ CÒN 1.5% (Cũ: 3%)
  let endOfRoundInterestCap = Math.max(10, Math.round(deadlineDebt * 0.03)); // Cap lãi siêu bé nếu không có Tộc Thương Buôn
  let vaultCarryoverRatio = 0.15; // Base giữ Két: CHỈ CÒN 15% nợ kỳ sau (Cũ: 35%). Nếu bạn farm dư 1 tỷ mà nợ kỳ sau chỉ 100k, hệ thống nuốt hết phần thừa!
  let spinTaxRate = blackMarketBuffs.taxPenalty;
  let extraTicketOnBigPatternChance = 0;
  let extraEarlyPayoffTickets = 0;
  let extraCharmSlots = blackMarketBuffs.extraSlots + tributeBonusSlots;
  let sellRefundBonus = 0;
  let redButtonBonusCharges = 0;
  let redButtonSealed = false;
  let sixChancePercent =
    getBaseSixChance(deadline) + (deadline >= 10 ? blackMarketBuffs.sixRiskPenalty : 0);
  let sixNonBlockProb = 1.0;
  let sixWipeReduction = 0;
  let reverse666 = false;
  let sixPayoutPerSymbol = 0;
  let xpBonusPerDeadline = 0;
  // Additive pool for multi-tier trait final payout bonuses (prevents 48x multi-trait exponential runaway!)
  let traitFinalBonus = blackMarketBuffs.finalMultBonus;
  let externalFinalMult = 1.0;
  let fortuneCritChanceBonus = 0;
  let hasVoidBreakerAugment = false;

  // Special mechanics accumulators
  let ambushLuckPerDry = 0;
  let ambushBurstPerDry = 0;
  let ambushSuppressHorS = false;
  let ambushDryFreeSpinChance = 0;
  let ambushKeepStreakRatio = 0;

  let tributeTier = 0;
  let tributePointMultiplier = 1.0;
  let tributeFlatPerSpin = 0;
  let tributeStreakBonusRate = 0;
  let tributeHoardSymBonus = 0;
  let tributeHoardPatBonus = 0;

  let contrabandTier = 0;
  let contrabandDiscount = 0;
  let contrabandPerWinTokens = 0;
  let contrabandPerBigPatternTokens = 0;
  let contrabandEndRoundTokens = 0;
  let contrabandBossKillTokens = 0;
  let contrabandEarlyPayoffTokens = 0;
  const contrabandBossBreaker = contrabandWeapons.bossBreakerActive;
  const contrabandSilverBullets = contrabandWeapons.silverBulletsActive;
  const contrabandRoundOverdrive = contrabandWeapons.roundOverdriveActive;

  let blessedTier = 0;
  const canChooseBlessedSymbol = traitCounts.blessed > 0 || hasBlessedAugment;

  let doomsdayDiceTier = 0;
  let doomsdayDiceCount = 0;
  let doomsdayMinFace = 1;
  let doomsdayExtraCells = roundBuffs.doomsdayExtraCellsBonus;
  const doomsdayForceMaxRoll = roundBuffs.doomsdayForceMaxRoll;
  let doomsdayJackpotBonus = 0;

  // 3. Apply Active Trait Synergies (including Late-Game & Full-Set+Deity Capstone Tiers!)
  const orchardTier = getTraitTier('orchard');
  if (orchardTier === 0) {
    symbolValues.lemon += 1;
    symbolValues.cherry += 1;
    symbolValues.clover += 1;
    symbolWeights.lemon += 3;
    symbolWeights.cherry += 3;
    symbolWeights.clover += 3;
    symbolMult += 0.35;
    patternMult += 0.28;
  } else if (orchardTier === 1) {
    symbolValues.lemon += 3;
    symbolValues.cherry += 3;
    symbolValues.clover += 3;
    symbolWeights.lemon += 5;
    symbolWeights.cherry += 5;
    symbolWeights.clover += 5;
    symbolMult += 2.7;
    patternMult += 2.16;
    luck += 14;
  } else if (orchardTier === 2) {
    symbolValues.lemon += 6;
    symbolValues.cherry += 6;
    symbolValues.clover += 6;
    symbolWeights.lemon += 8;
    symbolWeights.cherry += 8;
    symbolWeights.clover += 8;
    symbolMult += 8.6;
    patternMult += 6.88;
    luck += 28;
    traitFinalBonus += 0.95;
  } else if (orchardTier === 3) {
    symbolValues.lemon += 9;
    symbolValues.cherry += 9;
    symbolValues.clover += 9;
    symbolWeights.lemon += 10;
    symbolWeights.cherry += 10;
    symbolWeights.clover += 10;
    symbolMult += 13.2;
    patternMult += 10.56;
    luck += 40;
    traitFinalBonus += 1.55;
  } else if (orchardTier === 4) {
    symbolValues.lemon += 14;
    symbolValues.cherry += 14;
    symbolValues.clover += 14;
    symbolWeights.lemon += 14;
    symbolWeights.cherry += 14;
    symbolWeights.clover += 14;
    symbolMult += 24.0;
    patternMult += 19.2;
    luck += 54;
    traitFinalBonus += 2.9;
  } else if (orchardTier === 5) {
    symbolValues.lemon += 22;
    symbolValues.cherry += 22;
    symbolValues.clover += 22;
    symbolWeights.lemon += 20;
    symbolWeights.cherry += 20;
    symbolWeights.clover += 20;
    symbolMult += 44.0;
    patternMult += 35.2;
    luck += 72;
    traitFinalBonus += 5.2;
  } else if (orchardTier >= 6) {
    symbolValues.lemon += 36;
    symbolValues.cherry += 36;
    symbolValues.clover += 36;
    symbolWeights.lemon += 28;
    symbolWeights.cherry += 28;
    symbolWeights.clover += 28;
    symbolMult += 92.0;
    patternMult += 73.6;
    luck += 100;
    traitFinalBonus += 11.5;
  }

  const gildedTier = getTraitTier('gilded');
  if (gildedTier === 0) {
    symbolMult += 1.0;
    patternMult += 0.8;
    symbolValues.bell += 3;
    symbolValues.diamond += 3;
    symbolValues.chest += 3;
    symbolValues.seven += 3;
    symbolWeights.bell += 4;
    symbolWeights.diamond += 4;
    symbolWeights.chest += 4;
    symbolWeights.seven += 4;
  } else if (gildedTier === 1) {
    symbolMult += 5.0;
    patternMult += 4.0;
    luck += 18;
    symbolValues.bell += 7;
    symbolValues.diamond += 7;
    symbolValues.chest += 7;
    symbolValues.seven += 7;
    symbolWeights.bell += 6;
    symbolWeights.diamond += 6;
    symbolWeights.chest += 6;
    symbolWeights.seven += 6;
  } else if (gildedTier === 2) {
    symbolMult += 12.5;
    patternMult += 10.0;
    luck += 34;
    symbolValues.bell += 15;
    symbolValues.diamond += 15;
    symbolValues.chest += 15;
    symbolValues.seven += 15;
    symbolWeights.bell += 9;
    symbolWeights.diamond += 11;
    symbolWeights.chest += 12;
    symbolWeights.seven += 14;
    traitFinalBonus += 1.55;
  } else if (gildedTier === 3) {
    symbolMult += 15.5;
    patternMult += 12.4;
    luck += 44;
    symbolValues.bell += 19;
    symbolValues.diamond += 19;
    symbolValues.chest += 19;
    symbolValues.seven += 19;
    symbolWeights.bell += 11;
    symbolWeights.diamond += 13;
    symbolWeights.chest += 15;
    symbolWeights.seven += 17;
    traitFinalBonus += 1.95;
  } else if (gildedTier === 4) {
    symbolMult += 28.0;
    patternMult += 22.4;
    luck += 60;
    symbolValues.bell += 28;
    symbolValues.diamond += 28;
    symbolValues.chest += 28;
    symbolValues.seven += 28;
    symbolWeights.bell += 15;
    symbolWeights.diamond += 18;
    symbolWeights.chest += 20;
    symbolWeights.seven += 22;
    traitFinalBonus += 3.6;
  } else if (gildedTier === 5) {
    symbolMult += 52.0;
    patternMult += 41.6;
    luck += 80;
    symbolValues.bell += 42;
    symbolValues.diamond += 42;
    symbolValues.chest += 42;
    symbolValues.seven += 42;
    symbolWeights.bell += 20;
    symbolWeights.diamond += 24;
    symbolWeights.chest += 26;
    symbolWeights.seven += 30;
    traitFinalBonus += 6.8;
  } else if (gildedTier >= 6) {
    symbolMult += 115.0;
    patternMult += 92.0;
    luck += 115;
    symbolValues.bell += 70;
    symbolValues.diamond += 70;
    symbolValues.chest += 70;
    symbolValues.seven += 70;
    symbolWeights.bell += 28;
    symbolWeights.diamond += 32;
    symbolWeights.chest += 36;
    symbolWeights.seven += 42;
    traitFinalBonus += 15.5;
  }

  const geometerTier = getTraitTier('geometer');
  const addAllBigPatterns = (delta: number) => {
    patternValues.hor_l += delta;
    patternValues.hor_xl += delta;
    patternValues.v_shape += delta;
    patternValues.inv_v += delta;
    patternValues.zig += delta;
    patternValues.zag += delta;
    patternValues.cross += delta;
    patternValues.wings += delta;
    patternValues.eye += delta;
    patternValues.frame += delta;
    patternValues.jackpot += delta;
  };
  if (geometerTier === 0) {
    symbolMult += 0.85;
    patternMult += 1.3;
    patternValues.hor_s += 0.6;
    patternValues.diag += 1.0;
    patternValues.vert += 1.0;
  } else if (geometerTier === 1) {
    symbolMult += 4.0;
    patternMult += 6.8;
    luck += 20;
    addAllBigPatterns(6.5);
  } else if (geometerTier === 2) {
    symbolMult += 11.2;
    patternMult += 19.0;
    luck += 36;
    addAllBigPatterns(18.0);
    traitFinalBonus += 1.7;
  } else if (geometerTier === 3) {
    symbolMult += 17.0;
    patternMult += 28.5;
    luck += 50;
    addAllBigPatterns(31.0);
    traitFinalBonus += 2.55;
  } else if (geometerTier === 4) {
    symbolMult += 28.0;
    patternMult += 46.0;
    luck += 64;
    addAllBigPatterns(52.0);
    traitFinalBonus += 4.4;
  } else if (geometerTier === 5) {
    symbolMult += 50.0;
    patternMult += 82.0;
    luck += 82;
    addAllBigPatterns(95.0);
    traitFinalBonus += 8.2;
  } else if (geometerTier >= 6) {
    symbolMult += 105.0;
    patternMult += 175.0;
    luck += 110;
    addAllBigPatterns(180.0);
    traitFinalBonus += 16.5;
  }

  const fortuneTierIdx = getTraitTier('fortune');
  let fortuneTier = 0;
  if (fortuneTierIdx === 0) {
    fortuneTier = 1;
    luck += 16;
    symbolMult += 0.75;
    patternMult += 0.6;
    extraTicketOnBigPatternChance += 0.1;
  } else if (fortuneTierIdx === 1) {
    fortuneTier = 2;
    luck += 32;
    symbolMult += 4.2;
    patternMult += 3.36;
    extraTicketOnBigPatternChance += 0.18;
  } else if (fortuneTierIdx === 2) {
    fortuneTier = 3;
    luck += 52;
    symbolMult += 12.5;
    patternMult += 10.0;
    symbolWeights.clover += 2;
    symbolWeights.diamond += 2;
    symbolWeights.seven += 3;
    extraTicketOnBigPatternChance += 0.28;
    traitFinalBonus += 1.35;
  } else if (fortuneTierIdx === 3) {
    fortuneTier = 4;
    luck += 76;
    symbolMult += 22.0;
    patternMult += 17.6;
    symbolWeights.clover += 4;
    symbolWeights.diamond += 4;
    symbolWeights.seven += 5;
    extraTicketOnBigPatternChance += 0.4;
    traitFinalBonus += 2.55;
  } else if (fortuneTierIdx === 4) {
    fortuneTier = 5;
    luck += 105;
    symbolMult += 40.0;
    patternMult += 32.0;
    symbolWeights.clover += 6;
    symbolWeights.diamond += 6;
    symbolWeights.seven += 8;
    extraTicketOnBigPatternChance += 0.55;
    traitFinalBonus += 4.8;
  } else if (fortuneTierIdx === 5) {
    fortuneTier = 6;
    luck += 140;
    symbolMult += 75.0;
    patternMult += 60.0;
    symbolWeights.clover += 9;
    symbolWeights.diamond += 9;
    symbolWeights.seven += 12;
    extraTicketOnBigPatternChance += 0.7;
    traitFinalBonus += 9.2;
  } else if (fortuneTierIdx >= 6) {
    fortuneTier = 7;
    luck += 200;
    symbolMult += 160.0;
    patternMult += 128.0;
    symbolWeights.clover += 14;
    symbolWeights.diamond += 14;
    symbolWeights.seven += 18;
    extraTicketOnBigPatternChance += 1.0;
    traitFinalBonus += 21.0;
  }

  const clockworkTier = getTraitTier('clockwork');
  if (clockworkTier === 0) {
    bonusSpinsPerRound += 1;
    redButtonBonusCharges += 1;
    symbolMult += 0.45;
    patternMult += 0.36;
  } else if (clockworkTier === 1) {
    bonusSpinsPerRound += 2;
    redButtonBonusCharges += 2;
    symbolMult += 3.2;
    patternMult += 2.55;
    luck += 12;
  } else if (clockworkTier === 2) {
    bonusSpinsPerRound += 4;
    redButtonBonusCharges += 3;
    symbolMult += 9.8;
    patternMult += 7.85;
    luck += 24;
    traitFinalBonus += 1.2;
  } else if (clockworkTier === 3) {
    bonusSpinsPerRound += 6;
    redButtonBonusCharges += 4;
    symbolMult += 22.0;
    patternMult += 17.6;
    luck += 42;
    traitFinalBonus += 3.1;
  } else if (clockworkTier === 4) {
    bonusSpinsPerRound += 8;
    redButtonBonusCharges += 5;
    symbolMult += 48.0;
    patternMult += 38.4;
    luck += 64;
    traitFinalBonus += 6.8;
  } else if (clockworkTier >= 5) {
    bonusSpinsPerRound += 12;
    redButtonBonusCharges += 7;
    symbolMult += 105.0;
    patternMult += 84.0;
    luck += 95;
    traitFinalBonus += 15.5;
  }

  const tycoonTier = getTraitTier('tycoon');
  if (tycoonTier === 0) {
    endOfRoundInterestRate += 0.05;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 800, Math.round(deadlineDebt * 0.05));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.25);
    rerollDiscount += 0.10;
    symbolMult += 0.85;
    patternMult += 0.65;
  } else if (tycoonTier === 1) {
    endOfRoundInterestRate += 0.10;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 3000, Math.round(deadlineDebt * 0.12));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.40);
    xpCostDiscount += 0.18;
    rerollDiscount += 0.18;
    extraEarlyPayoffTickets += 1;
    symbolMult += 4.2;
    patternMult += 3.36;
    luck += 12;
  } else if (tycoonTier === 2) {
    endOfRoundInterestRate += 0.15;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 12000, Math.round(deadlineDebt * 0.20));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.65);
    xpCostDiscount += 0.32;
    rerollDiscount += 0.32;
    extraEarlyPayoffTickets += 2;
    symbolMult += 18.5;
    patternMult += 14.8;
    luck += 32;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 3;
    }
    traitFinalBonus += 1.8;
  } else if (tycoonTier === 3) {
    endOfRoundInterestRate += 0.22;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 50000, Math.round(deadlineDebt * 0.30));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.90);
    xpCostDiscount += 0.42;
    rerollDiscount += 0.42;
    extraEarlyPayoffTickets += 3;
    symbolMult += 38.0;
    patternMult += 30.4;
    luck += 48;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 6;
    }
    traitFinalBonus += 3.5;
  } else if (tycoonTier === 4) {
    endOfRoundInterestRate += 0.30;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 150000, Math.round(deadlineDebt * 0.45));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 1.25);
    xpCostDiscount += 0.55;
    rerollDiscount += 0.55;
    extraEarlyPayoffTickets += 4;
    symbolMult += 72.0;
    patternMult += 57.6;
    luck += 66;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 10;
    }
    traitFinalBonus += 6.8;
  } else if (tycoonTier >= 5) {
    endOfRoundInterestRate += 0.45;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 500000, Math.round(deadlineDebt * 0.65));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 1.80);
    xpCostDiscount += 0.65;
    rerollDiscount += 0.65;
    extraEarlyPayoffTickets += 5;
    symbolMult += 110.0;
    patternMult += 88.0;
    luck += 95;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 18;
    }
    traitFinalBonus += 15.0;
  }

  const cursedTier = getTraitTier('cursed');
  if (cursedTier === 0) {
    symbolMult += 1.85;
    patternMult += 1.48;
    spinTaxRate += 0.08;
  } else if (cursedTier === 1) {
    symbolMult += 7.5;
    patternMult += 6.0;
    luck += 22;
    spinTaxRate += 0.12;
  } else if (cursedTier === 2) {
    symbolMult += 22.5;
    patternMult += 18.0;
    luck += 42;
    spinTaxRate += 0.16;
    traitFinalBonus += 2.8;
  } else if (cursedTier === 3) {
    symbolMult += 48.0;
    patternMult += 38.4;
    luck += 60;
    spinTaxRate += 0.22;
    traitFinalBonus += 5.2;
  } else if (cursedTier === 4) {
    symbolMult += 85.0;
    patternMult += 68.0;
    luck += 80;
    spinTaxRate += 0.28;
    traitFinalBonus += 9.8;
  } else if (cursedTier >= 5) {
    symbolMult += 145.0;
    patternMult += 116.0;
    luck += 110;
    spinTaxRate += 0.35;
    traitFinalBonus += 16.0;
  }

  const hex666Tier = getTraitTier('hex666');
  if (hex666Tier === 0) {
    symbolMult += 7.5 + sixSeenTotal * 0.55;
    patternMult += 6.0;
    luck += 24;
    sixWipeReduction += 0.75;
    sixPayoutPerSymbol += Math.max(70, Math.round(deadlineDebt * 0.0065));
  } else if (hex666Tier === 1) {
    if (deadline >= 10) sixChancePercent += 2.5;
    symbolMult += 36.0 + sixSeenTotal * 1.8;
    patternMult += 28.8 + sixSeenTotal * 1.44;
    luck += 50;
    sixWipeReduction += 0.98;
    sixPayoutPerSymbol += Math.max(220, Math.round(deadlineDebt * 0.02));
    traitFinalBonus += 3.8;
  } else if (hex666Tier === 2) {
    if (deadline >= 10) sixChancePercent += 4.0;
    symbolMult += 108.0 + sixSeenTotal * 3.8;
    patternMult += 86.4 + sixSeenTotal * 3.04;
    luck += 80;
    reverse666 = true;
    sixPayoutPerSymbol += Math.max(480, Math.round(deadlineDebt * 0.045));
    traitFinalBonus += 11.6;
  } else if (hex666Tier === 3) {
    if (deadline >= 10) sixChancePercent += 5.5;
    symbolMult += 185.0 + sixSeenTotal * 6.0;
    patternMult += 148.0 + sixSeenTotal * 4.8;
    luck += 105;
    reverse666 = true;
    sixPayoutPerSymbol += Math.max(900, Math.round(deadlineDebt * 0.08));
    traitFinalBonus += 19.5;
  } else if (hex666Tier === 4) {
    if (deadline >= 10) sixChancePercent += 7.0;
    symbolMult += 310.0 + sixSeenTotal * 9.5;
    patternMult += 248.0 + sixSeenTotal * 7.6;
    luck += 135;
    reverse666 = true;
    sixPayoutPerSymbol += Math.max(1600, Math.round(deadlineDebt * 0.14));
    traitFinalBonus += 33.0;
  } else if (hex666Tier >= 5) {
    if (deadline >= 10) sixChancePercent += 9.0;
    symbolMult += 580.0 + sixSeenTotal * 16.0;
    patternMult += 464.0 + sixSeenTotal * 12.8;
    luck += 175;
    reverse666 = true;
    sixPayoutPerSymbol += Math.max(3200, Math.round(deadlineDebt * 0.25));
    traitFinalBonus += 62.0;
  }

  const scholarTier = getTraitTier('scholar');
  if (scholarTier === 0) {
    xpCostDiscount += 0.15;
    xpBonusPerDeadline += 2;
    symbolMult += 1.9 + level * 0.24;
    patternMult += 1.52 + level * 0.2;
  } else if (scholarTier === 1) {
    xpCostDiscount += 0.3;
    xpBonusPerDeadline += 4;
    symbolMult += 6.8 + level * 0.72;
    patternMult += 5.44 + level * 0.58;
    luck += Math.round(level * 3.0);
  } else if (scholarTier === 2) {
    xpCostDiscount += 0.5;
    xpBonusPerDeadline += 7;
    symbolMult += 15.0 + level * 1.48;
    patternMult += 12.0 + level * 1.18;
    luck += Math.round(level * 4.8);
    traitFinalBonus += 2.5;
  } else if (scholarTier === 3) {
    xpCostDiscount += 0.6;
    xpBonusPerDeadline += 12;
    symbolMult += 36.0 + level * 3.2;
    patternMult += 28.8 + level * 2.56;
    luck += Math.round(level * 7.0);
    traitFinalBonus += 6.2;
  } else if (scholarTier >= 4) {
    xpCostDiscount += 0.75;
    xpBonusPerDeadline += 20;
    symbolMult += 95.0 + level * 8.0;
    patternMult += 76.0 + level * 6.4;
    luck += Math.round(level * 11.0);
    traitFinalBonus += 18.5;
  }

  const alchemistTier = getTraitTier('alchemist');
  if (alchemistTier === 0) {
    symbolMult += 1.25 + augmentIds.length * 0.45;
    patternMult += 1.0 + augmentIds.length * 0.36;
  } else if (alchemistTier === 1) {
    symbolMult += 4.8 + augmentIds.length * 1.2;
    patternMult += 3.84 + augmentIds.length * 0.96;
    luck += 10 + augmentIds.length * 4;
  } else if (alchemistTier === 2) {
    symbolMult += 13.0 + augmentIds.length * 2.45;
    patternMult += 10.4 + augmentIds.length * 1.96;
    luck += 20 + augmentIds.length * 7;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 5;
    }
    traitFinalBonus += 2.25;
  } else if (alchemistTier === 3) {
    symbolMult += 28.0 + augmentIds.length * 4.8;
    patternMult += 22.4 + augmentIds.length * 3.84;
    luck += 36 + augmentIds.length * 10;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 9;
    }
    traitFinalBonus += 5.2;
  } else if (alchemistTier === 4) {
    symbolMult += 56.0 + augmentIds.length * 8.5;
    patternMult += 44.8 + augmentIds.length * 6.8;
    luck += 56 + augmentIds.length * 14;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 15;
    }
    traitFinalBonus += 10.5;
  } else if (alchemistTier >= 5) {
    symbolMult += 125.0 + augmentIds.length * 16.5;
    patternMult += 100.0 + augmentIds.length * 13.2;
    luck += 90 + augmentIds.length * 20;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 26;
    }
    traitFinalBonus += 24.0;
  }

  // SPECIAL TRAIT 1: Ambush (Phục Kích - Chờ Thời)
  const ambushTier = getTraitTier('ambush');
  if (ambushTier === 0) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 10;
    ambushBurstPerDry += 1.0;
    symbolMult += 1.1;
  } else if (ambushTier === 1) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 18;
    ambushBurstPerDry += 2.4;
    ambushDryFreeSpinChance += 0.28;
    symbolMult += 6.5;
  } else if (ambushTier === 2) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 28;
    ambushBurstPerDry += 3.8;
    ambushDryFreeSpinChance += 0.42;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.5);
    symbolMult += 19.5;
    traitFinalBonus += 2.35;
  } else if (ambushTier === 3) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 42;
    ambushBurstPerDry += 6.5;
    ambushDryFreeSpinChance += 0.55;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.7);
    symbolMult += 45.0;
    traitFinalBonus += 5.6;
  } else if (ambushTier >= 4) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 65;
    ambushBurstPerDry += 12.0;
    ambushDryFreeSpinChance += 0.7;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.9);
    symbolMult += 110.0;
    traitFinalBonus += 15.5;
  }


  // SPECIAL TRAIT 2: Harmony (Hợp Lưu - Đa Tộc)
  const harmonyTier = getTraitTier('harmony');
  if (harmonyTier === 0) {
    symbolMult += 1.5 + activeTraitCount * 1.50;
    patternMult += 1.2 + activeTraitCount * 1.20;
    luck += activeTraitCount * 4;
  } else if (harmonyTier === 1) {
    symbolMult += 6.0 + activeTraitCount * 4.50;
    patternMult += 4.8 + activeTraitCount * 3.60;
    luck += activeTraitCount * 8;
  } else if (harmonyTier === 2) {
    symbolMult += 22.0 + activeTraitCount * 14.5;
    patternMult += 17.6 + activeTraitCount * 11.6;
    luck += activeTraitCount * 15;
    traitFinalBonus += 2.2 + activeTraitCount * 0.8;
  } else if (harmonyTier === 3) {
    symbolMult += 45.0 + activeTraitCount * 28.0;
    patternMult += 36.0 + activeTraitCount * 22.4;
    luck += activeTraitCount * 22;
    traitFinalBonus += 4.5 + activeTraitCount * 1.4;
  } else if (harmonyTier === 4) {
    symbolMult += 85.0 + activeTraitCount * 48.0;
    patternMult += 68.0 + activeTraitCount * 38.4;
    luck += activeTraitCount * 32;
    traitFinalBonus += 8.5 + activeTraitCount * 2.4;
  } else if (harmonyTier >= 5) {
    symbolMult += 160.0 + activeTraitCount * 95.0;
    patternMult += 128.0 + activeTraitCount * 76.0;
    luck += activeTraitCount * 45;
    traitFinalBonus += 16.0 + activeTraitCount * 4.8;
  }


  // SPECIAL TRAIT 3: Tribute (Hòm Phúc Lộc — Greedy Streak Hold + Hoard Aura + All-In Cashout)
  const tributeTierIdx = getTraitTier('tribute');
  const hoardStacks = Math.min(6, Math.floor(Math.max(0, tributePoints) / 100));
  if (tributeTierIdx === 0) {
    tributeTier = 1;
    tributePointMultiplier = 0.3;
    tributeStreakBonusRate = 0.08;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.08 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.06 * 100) / 100;
    symbolMult += tributeHoardSymBonus;
    patternMult += tributeHoardPatBonus;
    luck += hoardStacks;
  } else if (tributeTierIdx === 1) {
    tributeTier = 2;
    tributePointMultiplier = 0.4;
    tributeStreakBonusRate = 0.11;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.16 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.12 * 100) / 100;
    symbolMult += 0.3 + tributeHoardSymBonus;
    patternMult += 0.24 + tributeHoardPatBonus;
    luck += hoardStacks;
  } else if (tributeTierIdx === 2) {
    tributeTier = 3;
    tributePointMultiplier = 0.48;
    tributeStreakBonusRate = 0.13;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.25 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.2 * 100) / 100;
    symbolMult += 0.6 + tributeHoardSymBonus;
    patternMult += 0.48 + tributeHoardPatBonus;
    luck += hoardStacks;
    traitFinalBonus += tributePoints >= 450 ? 0.12 : 0.06;
  } else if (tributeTierIdx === 3) {
    tributeTier = 4;
    tributePointMultiplier = 0.6;
    tributeStreakBonusRate = 0.18;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.6 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.48 * 100) / 100;
    symbolMult += 18.0 + tributeHoardSymBonus;
    patternMult += 14.4 + tributeHoardPatBonus;
    luck += 35 + hoardStacks * 2;
    traitFinalBonus += 3.6;
  } else if (tributeTierIdx >= 4) {
    tributeTier = 5;
    tributePointMultiplier = 0.84;
    tributeStreakBonusRate = 0.25;
    tributeHoardSymBonus = Math.round(hoardStacks * 1.8 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 1.44 * 100) / 100;
    symbolMult += 75.0 + tributeHoardSymBonus;
    patternMult += 60.0 + tributeHoardPatBonus;
    luck += 75 + hoardStacks * 4;
    traitFinalBonus += 13.5;
  }
  // Apply consecutive hold streak bonus (additive, max 5 streaks) to Tribute point gain
  if (tributeTier > 0 && tributeStreak > 0) {
    const cappedStreak = Math.min(5, tributeStreak);
    tributePointMultiplier += cappedStreak * tributeStreakBonusRate;
  }

  // SPECIAL TRAIT 4: Contraband (Ngoại Binh — Fast Tempo Boss-Hunter & Tactical Arms Dealer)
  const contrabandTierIdx = getTraitTier('contraband');
  if (contrabandTierIdx === 0) {
    contrabandTier = 1;
    symbolMult += 0.55;
    patternMult += 0.44;
    contrabandPerWinTokens += 1;
    contrabandPerBigPatternTokens += 1;
    contrabandEndRoundTokens += 3;
    contrabandBossKillTokens += 8;
    contrabandEarlyPayoffTokens += 6;
  } else if (contrabandTierIdx === 1) {
    contrabandTier = 2;
    contrabandDiscount += 0.1;
    symbolMult += 3.3;
    patternMult += 2.64;
    luck += 12;
    contrabandPerWinTokens += 2;
    contrabandPerBigPatternTokens += 2;
    contrabandEndRoundTokens += 5;
    contrabandBossKillTokens += 14;
    contrabandEarlyPayoffTokens += 12;
  } else if (contrabandTierIdx === 2) {
    contrabandTier = 3;
    contrabandDiscount += 0.2;
    symbolMult += 11.2;
    patternMult += 8.96;
    luck += 24;
    traitFinalBonus += 1.38;
    contrabandPerWinTokens += 3;
    contrabandPerBigPatternTokens += 4;
    contrabandEndRoundTokens += 8;
    contrabandBossKillTokens += 22;
    contrabandEarlyPayoffTokens += 20;
  } else if (contrabandTierIdx === 3) {
    contrabandTier = 4;
    contrabandDiscount += 0.3;
    symbolMult += 34.0;
    patternMult += 27.2;
    luck += 42;
    traitFinalBonus += 4.2;
    contrabandPerWinTokens += 5;
    contrabandPerBigPatternTokens += 6;
    contrabandEndRoundTokens += 14;
    contrabandBossKillTokens += 34;
    contrabandEarlyPayoffTokens += 30;
  } else if (contrabandTierIdx >= 4) {
    contrabandTier = 5;
    contrabandDiscount += 0.45;
    symbolMult += 95.0;
    patternMult += 76.0;
    luck += 80;
    traitFinalBonus += 13.8;
    contrabandPerWinTokens += 8;
    contrabandPerBigPatternTokens += 10;
    contrabandEndRoundTokens += 24;
    contrabandBossKillTokens += 55;
    contrabandEarlyPayoffTokens += 45;
  }

  // SPECIAL TRAIT 5: Blessed (Ban Phước — Select 1 Symbol to Boost Weight & Base Value across breakpoints 1..7 & 9)
  const blessedTierIdx = getTraitTier('blessed');
  if (blessedTierIdx === 0) {
    blessedTier = 1;
    symbolWeights[blessedSymbol] += 2;
    symbolValues[blessedSymbol] += 1;
    symbolMult += 0.5;
    patternMult += 0.4;
  } else if (blessedTierIdx === 1) {
    blessedTier = 2;
    symbolWeights[blessedSymbol] += 4;
    symbolValues[blessedSymbol] += 2;
    symbolMult += 1.9;
    patternMult += 1.52;
  } else if (blessedTierIdx === 2) {
    blessedTier = 3;
    symbolWeights[blessedSymbol] += 7;
    symbolValues[blessedSymbol] += 3;
    symbolMult += 5.4;
    patternMult += 4.32;
    luck += 18;
  } else if (blessedTierIdx === 3) {
    blessedTier = 4;
    symbolWeights[blessedSymbol] += 10;
    symbolValues[blessedSymbol] += 5;
    symbolMult += 13.5;
    patternMult += 10.8;
    luck += 26;
    traitFinalBonus += 2.05;
  } else if (blessedTierIdx === 4) {
    blessedTier = 5;
    symbolWeights[blessedSymbol] += 13;
    symbolValues[blessedSymbol] += 7;
    symbolMult += 35.0;
    patternMult += 28.0;
    luck += 42;
    traitFinalBonus += 4.7;
  } else if (blessedTierIdx === 5) {
    blessedTier = 6;
    symbolWeights[blessedSymbol] += 18;
    symbolValues[blessedSymbol] += 14;
    symbolMult += 82.0;
    patternMult += 65.6;
    luck += 66;
    traitFinalBonus += 10.2;
  } else if (blessedTierIdx === 6) {
    blessedTier = 7;
    symbolWeights[blessedSymbol] += 24;
    symbolValues[blessedSymbol] += 22;
    symbolMult += 145.0;
    patternMult += 116.0;
    luck += 90;
    traitFinalBonus += 17.5;
  } else if (blessedTierIdx >= 7) {
    blessedTier = 8;
    symbolWeights[blessedSymbol] += 36;
    symbolValues[blessedSymbol] += 40;
    symbolMult += 290.0;
    patternMult += 232.0;
    luck += 130;
    traitFinalBonus += 36.0;
  }

  // SPECIAL TRAIT 6: Doomsday Dice (Xúc Xắc Tận Thế — Activates at 3 / 5 / 7 / 9 Capstone)
  const doomsdayTierIdx = getTraitTier('doomsday_dice');
  if (doomsdayTierIdx === 0) {
    doomsdayDiceTier = 1;
    doomsdayDiceCount = 1;
    symbolMult += 2.5;
    patternMult += 2.0;
    luck += 12;
    patternValues.jackpot += 18.0;
    doomsdayJackpotBonus += 0.5;
  } else if (doomsdayTierIdx === 1) {
    doomsdayDiceTier = 2;
    doomsdayDiceCount = 1;
    doomsdayExtraCells += 2;
    symbolMult += 11.0;
    patternMult += 8.8;
    luck += 28;
    traitFinalBonus += 1.6;
    patternValues.jackpot += 48.0;
    doomsdayJackpotBonus += 1.5;
  } else if (doomsdayTierIdx === 2) {
    doomsdayDiceTier = 3;
    doomsdayDiceCount = 2;
    symbolMult += 28.0;
    patternMult += 22.4;
    luck += 48;
    traitFinalBonus += 3.8;
    patternValues.jackpot += 110.0;
    doomsdayJackpotBonus += 3.2;
  } else if (doomsdayTierIdx >= 3) {
    doomsdayDiceTier = 4;
    doomsdayDiceCount = 3;
    doomsdayMinFace = Math.max(doomsdayMinFace, 3);
    symbolMult += 95.0;
    patternMult += 76.0;
    luck += 95;
    traitFinalBonus += 14.5;
    patternValues.jackpot += 280.0;
    doomsdayJackpotBonus += 9.0;
  }

  // Unique 1-piece traits (with Capstone (3) when paired with representative Deity!)
  const exorcistTier = getTraitTier('exorcist');
  if (exorcistTier === 0) {
    sixNonBlockProb *= 1 - 0.55;
    symbolMult += sixBlockedTotal * 0.18;
  } else if (exorcistTier >= 1) {
    sixNonBlockProb = 0;
    symbolMult += 35.0 + sixBlockedTotal * 0.55;
    patternMult += 28.0 + sixBlockedTotal * 0.44;
    luck += 50;
    traitFinalBonus += 5.5;
  }
  const archfiendTier = getTraitTier('archfiend');
  if (archfiendTier === 0) {
    reverse666 = true;
  } else if (archfiendTier >= 1) {
    reverse666 = true;
    if (deadline >= 10) sixChancePercent += 4.5;
    symbolMult += 45.0;
    patternMult += 36.0;
    luck += 55;
    traitFinalBonus += 6.5;
  }
  const sovereignTier = getTraitTier('sovereign');
  if (sovereignTier === 0) {
    externalFinalMult *= 1.22;
  } else if (sovereignTier >= 1) {
    externalFinalMult *= 2.0;
    symbolMult += 40.0;
    patternMult += 32.0;
    luck += 60;
    traitFinalBonus += 5.0;
  }

  // 4. Apply Individual Equipped Charms
  for (const owned of ownedCharms) {
    switch (owned.charmId) {
      case 'lemon_picture':
        symbolWeights.lemon += 8;
        symbolMult += 0.25;
        break;
      case 'cherry_picture':
        symbolWeights.cherry += 8;
        symbolMult += 0.25;
        break;
      case 'green_pepper':
        luck += 7;
        ambushLuckPerDry += 7;
        break;
      case 'wooden_ruler':
        patternMult += 0.4;
        patternValues.hor_s += 0.4;
        patternValues.vert += 0.4;
        break;
      case 'piggy_bank':
        endOfRoundInterestRate += 0.08;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 400);
        symbolMult += 0.6;
        patternMult += 0.35;
        tributeFlatPerSpin += 2;
        break;
      case 'lucky_penny':
        symbolMult += 0.25;
        luck += 6;
        break;
      case 'clover_pin':
        symbolValues.clover += 3;
        symbolWeights.clover += 8;
        break;
      case 'ink_quill':
        xpCostDiscount += 0.1;
        xpBonusPerDeadline += 1;
        patternMult += 0.3;
        break;
      case 'copper_alembic':
        symbolMult += augmentIds.length * 0.25;
        break;
      case 'wooden_rosary':
        symbolMult += 0.45;
        sixWipeReduction += 0.2;
        sixNonBlockProb *= 1 - 0.15;
        break;
      case 'red_candle':
        symbolMult += 0.8;
        patternMult += 0.35;
        sixPayoutPerSymbol += Math.max(20, Math.round(deadlineDebt * 0.0008));
        break;
      case 'chalk_slate':
        patternMult += level * 0.08;
        break;
      case 'coiled_spring':
        // Red button adds +3 virtual dry streak
        break;
      case 'tuning_fork':
        symbolMult += activeTraitCount * 0.15;
        break;
      case 'offering_bowl':
        symbolMult += 0.3;
        tributeFlatPerSpin += 2;
        break;
      case 'smuggler_coin':
        symbolMult += 0.5;
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 4;
        break;
      case 'blessed_ribbon':
        symbolMult += 0.55;
        patternMult += 0.35;
        symbolWeights[blessedSymbol] += 2;
        break;
      case 'cat_food':
        bonusSpinsPerRound += 2;
        break;
      case 'cloverpet':
        symbolMult += Math.floor(tickets / 4) * 0.25;
        break;
      case 'bell_picture':
        symbolValues.bell += 4;
        symbolWeights.bell += 6;
        break;
      case 'compass_brass':
        patternMult += 0.55;
        patternValues.diag += 1.2;
        patternValues.v_shape += 1.2;
        patternValues.inv_v += 1.2;
        break;
      case 'loaded_dice':
        luck += 16;
        break;
      case 'golden_horseshoe':
        symbolMult += 0.45;
        luck += 10;
        symbolWeights.bell += 5;
        symbolWeights.diamond += 5;
        break;
      case 'merchant_ledger':
        xpCostDiscount += 0.14;
        rerollDiscount += 0.14;
        extraEarlyPayoffTickets += 1;
        symbolMult += 0.85;
        patternMult += 0.6;
        break;
      case 'blood_chalice':
        symbolMult += 0.9;
        spinTaxRate += 0.05;
        break;
      case 'prism_shard':
        patternMult += owned.stacks * 0.08;
        break;
      case 'six_ward_amulet':
        patternMult += 0.75;
        sixWipeReduction += 0.3;
        break;
      case 'daemon_bell':
        if (deadline >= 10) sixChancePercent += 1.2;
        symbolMult += 0.7 + owned.stacks * 0.08;
        patternMult += 0.45;
        break;
      case 'alchemist_flask':
        patternMult += augmentIds.length * 0.3;
        luck += 8;
        break;
      case 'hourglass_brass':
        bonusSpinsPerRound += 1;
        xpBonusPerDeadline += 2;
        break;
      case 'hunter_blindfold':
        ambushSuppressHorS = true;
        ambushBurstPerDry += 0.65;
        patternMult += 0.7;
        break;
      case 'ambush_pocketwatch':
        ambushDryFreeSpinChance += 0.35;
        symbolMult += 0.4;
        break;
      case 'harmony_medallion':
        patternMult += activeTraitCount * 0.22;
        rerollDiscount += 0.12;
        break;
      case 'jade_abacus_tribute':
        tributePointMultiplier += 0.18;
        luck += 8;
        break;
      case 'corsair_compass':
        contrabandPerWinTokens += 2;
        patternMult += 0.5;
        contrabandDiscount += 0.1;
        break;
      case 'tribute_lantern':
        symbolMult += 0.35;
        tributeFlatPerSpin += 2;
        xpBonusPerDeadline += 1;
        break;
      case 'contraband_map':
        bonusSpinsPerRound += 1;
        contrabandPerWinTokens += 2;
        contrabandEndRoundTokens += 6;
        break;
      case 'blessed_incense':
        luck += 8;
        symbolMult += 0.65;
        patternMult += 0.45;
        symbolWeights[blessedSymbol] += 3;
        symbolValues[blessedSymbol] += 1;
        break;
      case 'blessed_bell':
        symbolMult += 0.45;
        symbolWeights[blessedSymbol] += 4;
        break;
      case 'blessed_prism':
        patternMult += 0.55;
        symbolWeights[blessedSymbol] += 3;
        symbolValues[blessedSymbol] += 1;
        break;
      case 'emerald_orchard_crest':
        symbolValues.lemon += 4;
        symbolValues.cherry += 4;
        symbolValues.clover += 4;
        symbolMult += 0.6;
        patternMult += activeTraitCount * 0.12;
        break;
      case 'gilded_scales':
        symbolValues.bell += 5;
        symbolValues.diamond += 5;
        symbolValues.chest += 5;
        symbolValues.seven += 5;
        symbolMult += 0.65;
        rerollDiscount += 0.15;
        break;
      case 'geometer_astrolabe':
        bonusSpinsPerRound += 1;
        patternMult += 0.95;
        patternValues.hor_l += 1.6;
        patternValues.hor_xl += 1.6;
        patternValues.cross += 1.6;
        break;
      case 'fortune_mirror':
        luck += 18;
        patternMult += augmentIds.length * 0.4;
        extraTicketOnBigPatternChance += 0.1;
        break;
      case 'crimson_hourglass':
        bonusSpinsPerRound += 1;
        symbolMult += 1.1;
        patternMult += 0.9;
        if (deadline >= 10) sixChancePercent += 1.4;
        sixWipeReduction += 0.35;
        sixPayoutPerSymbol += Math.max(30, Math.round(deadlineDebt * 0.0012));
        break;
      case 'blood_compass':
        symbolMult += 1.35;
        ambushBurstPerDry += 0.85;
        spinTaxRate += 0.06;
        break;
      case 'scholar_compass':
        xpCostDiscount += 0.16;
        xpBonusPerDeadline += 2;
        symbolMult += level * 0.16;
        break;
      case 'tribute_chalice':
        tributePointMultiplier += 0.22;
        symbolMult += 0.7;
        endOfRoundInterestRate += 0.08;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 2500);
        break;
      case 'smuggler_spyglass':
        contrabandPerWinTokens += 2;
        contrabandEndRoundTokens += 6;
        ambushDryFreeSpinChance += 0.25;
        patternMult += 0.7;
        break;
      case 'harmony_bell':
        symbolMult += activeTraitCount * 0.14;
        patternMult += activeTraitCount * 0.11;
        luck += 12;
        break;
      case 'golden_pepper':
        luck += 20;
        symbolMult += 1.5 + (lastDeadlineWasEarly ? 1.1 : 0);
        break;
      case 'diamond_lens':
        symbolValues.diamond += 11;
        symbolWeights.diamond += 15;
        patternMult += 1.5;
        symbolMult += 0.7;
        break;
      case 'clockwork_pendulum':
        bonusSpinsPerRound += 2;
        patternMult += 1.6;
        break;
      case 'tarot_wheel':
        extraTicketOnBigPatternChance += 0.18;
        patternMult += 1.4;
        symbolMult += 1.0;
        luck += 14;
        break;
      case 'cursed_mirror':
        patternMult += 2.4;
        symbolMult += 1.2;
        patternValues.zig += 3.5;
        patternValues.zag += 3.5;
        patternValues.cross += 3.5;
        spinTaxRate += 0.06;
        break;
      case 'treasure_magnet':
        symbolValues.chest += 13;
        symbolWeights.chest += 15;
        symbolMult += 1.2;
        endOfRoundInterestRate += 0.14;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 12000);
        break;
      case 'harvest_scythe':
        symbolMult += 1.0 + owned.stacks * 0.06;
        break;
      case 'vault_key':
        extraCharmSlots += 1;
        symbolMult += 2.6;
        patternMult += 2.0;
        break;
      case 'hex_pact_scroll':
        if (deadline >= 10) sixChancePercent += 1.8;
        symbolMult += 1.8 + owned.stacks * 1.1;
        patternMult += 1.4;
        break;
      case 'sigil_amplifier':
        patternMult += 1.1 + owned.stacks * 0.09;
        sixPayoutPerSymbol += Math.max(40, Math.round(deadlineDebt * 0.0014));
        break;
      case 'grand_lexicon':
        symbolMult += level * 0.25;
        patternMult += level * 0.2;
        xpCostDiscount += 0.16;
        break;
      case 'transmutation_stone':
        symbolMult += augmentIds.length * 0.9;
        patternMult += augmentIds.length * 0.7;
        break;
      case 'dean_monocle':
        luck += level * 4;
        symbolMult += level * 0.18;
        break;
      case 'crimson_abacus':
        sixWipeReduction += 0.4;
        symbolMult += 2.8;
        patternMult += 2.2;
        endOfRoundInterestRate += 0.15;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 15000, Math.round(deadlineDebt * 0.14));
        break;
      case 'patient_blade':
        ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.5);
        symbolMult += 1.8;
        ambushBurstPerDry += 1.1;
        break;
      case 'choir_prism':
        symbolMult += activeTraitCount * 0.22;
        patternMult += activeTraitCount * 0.18;
        luck += activeTraitCount * 2;
        break;
      case 'gilded_censer':
        tributePointMultiplier += 0.3;
        symbolMult += 1.4;
        patternMult += 0.8;
        break;
      case 'black_flag_ledger':
        contrabandPerWinTokens += 3;
        contrabandEndRoundTokens += 11;
        symbolMult += 1.6;
        patternMult += 1.0;
        break;
      case 'blessed_altar':
        symbolMult += 1.2;
        patternMult += 0.8;
        symbolWeights[blessedSymbol] += 5;
        symbolValues[blessedSymbol] += 2;
        tributePointMultiplier += 0.18;
        break;
      case 'eye_of_providence':
        patternMult += 4.2;
        luck += 32;
        patternValues.eye *= 2;
        patternValues.frame *= 2;
        patternValues.jackpot *= 2;
        break;
      case 'crimson_seven_crown':
        symbolValues.seven += 20;
        symbolWeights.seven += 22;
        symbolMult += 3.8;
        patternMult += 1.8;
        break;
      case 'philosopher_clover':
        symbolMult += 3.2;
        patternMult += 2.6;
        luck += 30;
        break;
      case 'grand_chronometer':
        bonusSpinsPerRound += 3;
        symbolMult += 2.5;
        patternMult += 1.7;
        endOfRoundInterestRate += 0.2;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 80000);
        break;
      case 'abyssal_contract':
        symbolMult += 5.5;
        patternMult += 3.8;
        spinTaxRate += 0.1;
        if (deadline >= 10) sixChancePercent += 1.5;
        break;
      case 'celestial_astrolabe':
        symbolMult += level * 0.42;
        patternMult += level * 0.36;
        extraCharmSlots += 1;
        break;
      case 'eclipse_sniper':
        ambushBurstPerDry += 3.0;
        ambushDryFreeSpinChance += 0.45;
        symbolMult += 3.5;
        patternMult += 2.6;
        break;
      case 'symphony_crown':
        symbolMult += activeTraitCount * 0.36;
        patternMult += activeTraitCount * 0.3;
        tributePointMultiplier += 1.0;
        break;
      case 'contraband_admiral':
        contrabandPerWinTokens += 3;
        contrabandPerBigPatternTokens += 3;
        contrabandBossKillTokens += 12;
        contrabandDiscount += 0.18;
        symbolMult += 3.2;
        patternMult += 2.2;
        break;
      case 'contraband_cannon':
        symbolMult += 3.6;
        patternMult += 2.6;
        luck += 20;
        contrabandPerBigPatternTokens += 4;
        contrabandBossKillTokens += 14;
        break;
      case 'blessed_halo':
        symbolMult += 2.2;
        patternMult += 1.8;
        symbolWeights[blessedSymbol] += 7;
        symbolValues[blessedSymbol] += 3;
        break;
      case 'exorcist_cross':
        symbolMult += 2.0;
        patternMult += 2.6;
        break;
      case 'lucifer_mask':
        if (deadline >= 10) sixChancePercent += 3.0;
        symbolMult += 3.2;
        patternMult += 2.0;
        break;
      case 'sovereign_diadem':
        symbolMult += 1.6;
        patternMult += 1.2;
        break;
      case 'cracked_bone_die':
        symbolMult += 0.35;
        luck += 8;
        patternValues.jackpot += 4.0;
        break;
      case 'obsidian_d6':
        patternMult += 0.6;
        patternValues.jackpot += 8.0;
        break;
      case 'apocalypse_shaker':
        bonusSpinsPerRound += 1;
        symbolMult += 0.55;
        patternValues.jackpot += 10.0;
        break;
      case 'fated_ivory_die':
        symbolMult += 0.85;
        patternMult += 0.7;
        symbolWeights[blessedSymbol] += 3;
        patternValues.jackpot += 14.0;
        doomsdayMinFace += 1;
        break;
      case 'hellfire_cube':
        symbolMult += 1.6;
        patternMult += 1.3;
        doomsdayExtraCells += 1;
        patternValues.jackpot += 26.0;
        doomsdayJackpotBonus += 0.4;
        spinTaxRate += 0.06;
        break;
      case 'cataclysm_prism_die':
        symbolMult += activeTraitCount * 0.18;
        patternMult += activeTraitCount * 0.15;
        patternValues.jackpot += activeTraitCount * 3.0;
        doomsdayMinFace += 1;
        break;
      case 'omega_doomsday_die':
        symbolMult += 3.4;
        patternMult += 2.8;
        luck += 24;
        doomsdayExtraCells += 2;
        patternValues.jackpot += 60.0;
        doomsdayJackpotBonus += 1.0;
        break;
      default:
        break;
    }
  }

  // 5. Apply Augments (Lõi Công Nghệ)
  for (const augId of augmentIds) {
    switch (augId) {
      case 'silver_extra_slot':
        extraCharmSlots += 1;
        break;
      case 'silver_fast_learner':
        xpCostDiscount += 0.2;
        break;
      case 'silver_ticket_windfall':
        extraEarlyPayoffTickets += 1;
        break;
      case 'silver_pattern_polish':
        patternMult += 0.35;
        patternValues.hor_l += 0.3;
        patternValues.diag += 0.3;
        break;
      case 'silver_lucky_charm_core':
        luck += 7;
        symbolMult += 0.22;
        break;
      case 'silver_spare_gears':
        bonusSpinsPerRound += 1;
        redButtonBonusCharges += 1;
        break;
      case 'silver_six_ward':
        sixNonBlockProb *= 1 - 0.25;
        sixWipeReduction += 0.35;
        break;
      case 'silver_six_tribute':
        symbolMult += 0.45;
        sixPayoutPerSymbol += Math.max(25, Math.round(deadlineDebt * 0.001));
        break;
      case 'silver_art_of_waiting':
        ambushBurstPerDry += 0.6;
        ambushDryFreeSpinChance += 0.3;
        break;
      case 'silver_smuggler_stash':
        tributePointMultiplier += 0.35;
        break;
      case 'silver_blessed_omen':
        symbolWeights[blessedSymbol] += 13;
        symbolValues[blessedSymbol] += 3;
        symbolMult += 0.5;
        break;
      case 'gold_compound_vault':
        endOfRoundInterestRate += 0.08;
        endOfRoundInterestCap = Math.max(
          endOfRoundInterestCap,
          10000,
          Math.round(deadlineDebt * 0.07)
        );
        break;
      case 'gold_kaleidoscope':
        patternMult += 0.65;
        patternValues.v_shape += 1.0;
        patternValues.inv_v += 1.0;
        patternValues.zig += 1.0;
        patternValues.zag += 1.0;
        patternValues.cross += 1.0;
        break;
      case 'gold_seven_reactor':
        symbolValues.seven += 7;
        symbolValues.diamond += 7;
        symbolWeights.seven += 6;
        symbolWeights.diamond += 6;
        symbolMult += 0.75;
        break;
      case 'gold_overclocked_lever':
        bonusSpinsPerRound += 2;
        luck += 12;
        break;
      case 'gold_shop_vip':
        rerollDiscount += 0.5;
        extraCharmSlots += 1;
        sellRefundBonus += 0.5;
        break;
      case 'gold_altar_of_six':
        if (deadline >= 10) sixChancePercent += 2.0;
        symbolMult += 1.05;
        patternMult += 0.75;
        sixWipeReduction += 0.45;
        break;
      case 'gold_holy_exorcism':
        sixNonBlockProb *= 1 - 0.5;
        symbolMult += 0.7;
        luck += 10;
        break;
      case 'gold_academy_grant':
        xpCostDiscount += 0.3;
        symbolMult += level * 0.14;
        break;
      case 'gold_storm_coiler':
        ambushSuppressHorS = true;
        ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.5);
        ambushBurstPerDry += 1.1;
        break;
      case 'gold_grand_harmony':
        symbolMult += activeTraitCount * 0.42;
        patternMult += activeTraitCount * 0.32;
        tributePointMultiplier += activeTraitCount * 0.08;
        break;
      case 'gold_divine_favor':
        symbolWeights[blessedSymbol] += 22;
        symbolValues[blessedSymbol] += 6;
        symbolMult += 1.0;
        patternMult += 0.75;
        break;
      case 'prismatic_clover_singularity':
        symbolMult += 1.25;
        patternMult += 1.0;
        luck += 18;
        break;
      case 'prismatic_golden_expansion':
        extraCharmSlots += 2;
        break;
      case 'prismatic_grand_architect':
        patternMult += 1.3;
        patternValues.eye += 2.0;
        patternValues.wings += 2.0;
        patternValues.frame += 2.0;
        patternValues.jackpot += 2.0;
        break;
      case 'prismatic_devils_bargain':
        symbolMult += 2.25;
        patternMult += 1.35;
        spinTaxRate += 0.16;
        break;
      case 'prismatic_infinite_wheel':
        bonusSpinsPerRound += 2;
        luck += 12;
        symbolMult += 0.75;
        break;
      case 'prismatic_omni_synergy':
        symbolMult += 1.1;
        patternMult += 0.9;
        break;
      case 'prismatic_fate_reversal':
        if (deadline >= 10) sixChancePercent += 2.5;
        symbolMult += 1.3;
        reverse666 = true;
        break;
      case 'prismatic_demon_lord_seal':
        if (deadline >= 10) sixChancePercent += 3.5;
        externalFinalMult *= 1.2;
        sixWipeReduction += 0.5;
        break;
      case 'prismatic_level13_ascension':
        symbolMult += level * 0.22;
        patternMult += level * 0.16;
        break;
      case 'prismatic_black_armada':
        contrabandDiscount += 0.3;
        contrabandPerWinTokens += 4;
        contrabandPerBigPatternTokens += 3;
        break;
      case 'prismatic_tribute_overflow':
        tributePointMultiplier *= 2;
        patternMult += 1.6;
        break;
      case 'silver_merchant_ledger':
        vaultCarryoverRatio += 0.12;
        rerollDiscount += 0.25;
        break;
      case 'silver_fruit_fertilizer':
        symbolValues.lemon += 3;
        symbolValues.cherry += 3;
        symbolValues.clover += 3;
        symbolWeights.clover += 6;
        symbolMult += 0.35;
        break;
      case 'silver_doom_die_shard':
        patternValues.jackpot += 14.0;
        patternMult += 0.4;
        doomsdayMinFace += 1;
        break;
      case 'silver_crimson_battery':
        redButtonBonusCharges += 2;
        symbolMult += 0.35;
        break;
      case 'gold_vault_monopoly':
        vaultCarryoverRatio += 0.25;
        endOfRoundInterestRate += 0.12;
        endOfRoundInterestCap = Math.max(
          endOfRoundInterestCap,
          25000,
          Math.round(deadlineDebt * 0.09)
        );
        symbolMult += 0.65;
        break;
      case 'gold_chaos_dice_forge':
        if (doomsdayDiceCount > 0 || unlockedDeitySet.has('doomsday_dice')) {
          doomsdayDiceCount += 1;
        }
        doomsdayExtraCells += 1;
        patternValues.jackpot += 25.0;
        patternMult += 0.85;
        break;
      case 'gold_ticket_mint':
        extraEarlyPayoffTickets += 2;
        extraTicketOnBigPatternChance += 0.2;
        break;
      case 'gold_treasure_vault':
        symbolValues.bell += 9;
        symbolValues.diamond += 9;
        symbolValues.chest += 9;
        symbolValues.seven += 9;
        symbolMult += 0.9;
        luck += 12;
        break;
      case 'gold_chronos_sprint':
        bonusSpinsPerRound += 2;
        patternMult += 0.95;
        sellRefundBonus += 0.2;
        break;
      case 'prismatic_deity_herald':
        externalFinalMult *= unlockedDeitySet.size > 0 ? 1.32 : 1.18;
        luck += 20;
        extraCharmSlots += 1;
        break;
      case 'prismatic_miracle_clover':
        symbolValues.clover += 14;
        symbolWeights.clover += 28;
        symbolMult += 2.0;
        patternMult += 1.5;
        luck += 24;
        break;
      case 'prismatic_apocalypse_engine':
        if (doomsdayDiceCount > 0 || unlockedDeitySet.has('doomsday_dice')) {
          doomsdayDiceCount += 1;
        }
        doomsdayMinFace = Math.max(doomsdayMinFace, 4);
        doomsdayExtraCells += 2;
        doomsdayJackpotBonus += 0.8;
        patternValues.jackpot += 40.0;
        patternMult += 1.4;
        break;
      case 'prismatic_eternal_treasury':
        vaultCarryoverRatio += 0.45;
        endOfRoundInterestRate += 0.25;
        endOfRoundInterestCap = Math.max(
          endOfRoundInterestCap,
          100000,
          Math.round(deadlineDebt * 0.12)
        );
        rerollDiscount += 0.4;
        symbolMult += 1.35;
        break;
      case 'prismatic_skyfall_patterns':
        for (const pid of [
          'hor_l',
          'hor_xl',
          'v_shape',
          'inv_v',
          'zig',
          'zag',
          'cross',
          'wings',
          'eye',
          'frame',
          'jackpot',
        ] as PatternId[]) {
          patternValues[pid] = Math.round(patternValues[pid] * 1.35 * 10) / 10;
        }
        patternMult += 1.65;
        break;
      case 'prismatic_mythic_forge': {
        extraCharmSlots += 2;
        let legendaryCount = 0;
        for (let i = 0; i < ownedCharms.length; i++) {
          const def = CHARM_MAP[ownedCharms[i].charmId];
          if (def?.rarity === 'legendary') legendaryCount += 1;
        }
        symbolMult += legendaryCount * 0.85;
        patternMult += legendaryCount * 0.65;
        break;
      }
      case 'prismatic_golden_harvest':
        for (let i = 0; i < CORE_SYMBOL_IDS.length; i++) {
          const sid = CORE_SYMBOL_IDS[i];
          symbolValues[sid] = Math.round(symbolValues[sid] * 1.35);
        }
        symbolMult += 1.45;
        luck += 16;
        break;
      case 'prismatic_void_breaker':
        hasVoidBreakerAugment = true;
        externalFinalMult *= 1.25;
        bonusSpinsPerRound += 1;
        luck += 18;
        break;
      case 'prismatic_lucky_resonance':
        luck += 40;
        fortuneCritChanceBonus += 0.12;
        patternMult += 1.4;
        symbolMult += 1.2;
        break;
      case 'prismatic_red_overdrive':
        redButtonBonusCharges += 3;
        symbolMult += 2.1;
        patternMult += 1.5;
        bonusSpinsPerRound += 3;
        break;
      case 'prismatic_celestial_blessing':
        symbolWeights[blessedSymbol] += 32;
        symbolValues[blessedSymbol] += 12;
        externalFinalMult *= 1.22;
        symbolMult += 1.5;
        break;
      case 'prismatic_chaos_crown':
        symbolMult += 1.85;
        patternMult += 1.85;
        luck += 25;
        extraCharmSlots += 1;
        bonusSpinsPerRound += 2;
        break;
      default:
        break;
    }
  }

  // Apply Ambush accumulated dry-spin Luck!
  if (drySpinStreak > 0 && ambushLuckPerDry > 0) {
    luck += drySpinStreak * ambushLuckPerDry;
  }

  // 6. Apply Red Button & Consumable round buffs
  const wb = roundBuffs.symbolWeightBoost;
  for (const symId in wb) {
    const add = wb[symId as CoreSymbolId];
    if (add) symbolWeights[symId as CoreSymbolId] += add;
  }
  symbolMult += roundBuffs.symbolMultBonus;
  patternMult += roundBuffs.chronosPatternMultBonus;
  if (roundBuffs.sylvanisFruitValueBonus > 0) {
    symbolValues.lemon += roundBuffs.sylvanisFruitValueBonus;
    symbolValues.cherry += roundBuffs.sylvanisFruitValueBonus;
    symbolValues.clover += roundBuffs.sylvanisFruitValueBonus;
  }
  luck += roundBuffs.roundLuckBonus + roundBuffs.nextSpinLuckBonus;

  // 6.5. Apply Unlocked Deity Passive Powers (19 Gods)
  if (unlockedDeitySet.has('gilded')) {
    symbolValues.bell = Math.round(symbolValues.bell * 1.25);
    symbolValues.diamond = Math.round(symbolValues.diamond * 1.25);
    symbolValues.chest = Math.round(symbolValues.chest * 1.25);
    symbolValues.seven = Math.round(symbolValues.seven * 1.25);
  }
  if (unlockedDeitySet.has('clockwork')) {
    bonusSpinsPerRound += 2;
  }
  if (unlockedDeitySet.has('tycoon')) {
    vaultCarryoverRatio += 0.4;
    rerollDiscount += 0.3;
  }
  if (unlockedDeitySet.has('cursed')) {
    externalFinalMult *= 1.85;
  }
  if (unlockedDeitySet.has('hex666')) {
    reverse666 = true;
    if (deadline >= 10) sixChancePercent += 3.0;
  }
  if (unlockedDeitySet.has('scholar')) {
    symbolMult += level * 1.2;
    patternMult += level * 1.0;
  }
  if (unlockedDeitySet.has('alchemist') && augmentIds.length > 0) {
    externalFinalMult *= Math.pow(1.15, augmentIds.length);
  }
  if (unlockedDeitySet.has('ambush')) {
    ambushBurstPerDry *= 2;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.75);
  }
  if (unlockedDeitySet.has('harmony') && activeTraitCount > 0) {
    externalFinalMult *= 1 + activeTraitCount * 0.22;
  }
  if (unlockedDeitySet.has('tribute')) {
    tributePointMultiplier *= 2;
    symbolWeights.chest = Math.round(symbolWeights.chest * 1.35);
    const uncappedTiers = Math.floor(tributePoints / 100);
    if (uncappedTiers > 0) {
      symbolMult += uncappedTiers * 1.5;
      patternMult += uncappedTiers * 1.2;
    }
  }
  const effectiveContrabandBossBreaker =
    contrabandBossBreaker || unlockedDeitySet.has('contraband');
  if (unlockedDeitySet.has('contraband')) {
    contrabandPerWinTokens += 3;
    if (activeBoss) externalFinalMult *= 1.65;
  }
  if (unlockedDeitySet.has('blessed')) {
    symbolValues[blessedSymbol] += 8;
  }
  if (unlockedDeitySet.has('doomsday_dice')) {
    doomsdayDiceCount = Math.max(1, doomsdayDiceCount) + 1;
    doomsdayMinFace = Math.max(doomsdayMinFace, 4);
  }
  if (unlockedDeitySet.has('exorcist')) {
    sixNonBlockProb = 0;
    symbolMult += sixBlockedTotal * 0.6;
    externalFinalMult *= 1.5;
  }
  if (unlockedDeitySet.has('archfiend')) {
    reverse666 = true;
    if (deadline >= 10) sixChancePercent += 5.0;
  }
  if (unlockedDeitySet.has('sovereign')) {
    externalFinalMult *= 1.75;
  }

  let sixBlockChance =
    roundBuffs.blockAllSixesThisRound ||
    contrabandSilverBullets ||
    unlockedDeitySet.has('exorcist')
      ? 1.0
      : 1 - sixNonBlockProb;

  // 7. Apply Active Boss Modifiers (Contraband Boss Breaker or Kraken Deity disables Boss Tax & Boss Locked Cells)
  if (activeBoss) {
    switch (activeBoss.modifierType) {
      case 'tax':
        if (!effectiveContrabandBossBreaker) {
          spinTaxRate += activeBoss.modifierPower;
        }
        break;
      case 'six_surge':
        sixChancePercent += activeBoss.modifierPower;
        break;
      case 'fruit_nerf': {
        const mult = 1 - activeBoss.modifierPower;
        symbolValues.lemon = Math.max(1, Math.round(symbolValues.lemon * mult));
        symbolValues.cherry = Math.max(1, Math.round(symbolValues.cherry * mult));
        symbolValues.clover = Math.max(1, Math.round(symbolValues.clover * mult));
        break;
      }
      case 'treasure_nerf': {
        const mult = 1 - activeBoss.modifierPower;
        symbolValues.bell = Math.max(1, Math.round(symbolValues.bell * mult));
        symbolValues.diamond = Math.max(1, Math.round(symbolValues.diamond * mult));
        symbolValues.chest = Math.max(1, Math.round(symbolValues.chest * mult));
        symbolValues.seven = Math.max(1, Math.round(symbolValues.seven * mult));
        break;
      }
      case 'luck_drain':
        luck = Math.max(0, luck - activeBoss.modifierPower);
        break;
      case 'symbol_mult_nerf':
        symbolMult = Math.max(0.5, symbolMult * (1 - activeBoss.modifierPower));
        break;
      case 'pattern_mult_cap':
        patternMult = Math.max(0.5, patternMult * (1 - activeBoss.modifierPower));
        break;
      case 'red_button_seal':
        redButtonSealed = true;
        if (activeBoss.modifierPower >= 2) {
          endOfRoundInterestRate = 0;
        }
        break;
      case 'interest_freeze':
        endOfRoundInterestRate = 0;
        break;
      case 'six_tax_combo':
        if (activeBoss.modifierPower === 1) {
          sixChancePercent += 3.5;
          if (!effectiveContrabandBossBreaker) spinTaxRate += 0.16;
        } else {
          sixChancePercent += 8.5;
          if (!effectiveContrabandBossBreaker) spinTaxRate += 0.22;
        }
        break;
      case 'rotating_sovereign':
        if (currentRound === 1) {
          sixChancePercent += 5.0;
        } else if (currentRound === 2) {
          symbolMult = Math.max(0.5, symbolMult * 0.75);
        } else if (currentRound === 3) {
          if (!effectiveContrabandBossBreaker) spinTaxRate += 0.25;
        }
        break;
      case 'mirror_tax':
        if (activeBoss.modifierPower === 1) {
          symbolValues.lemon = Math.max(1, Math.round(symbolValues.lemon * 0.82));
          symbolValues.cherry = Math.max(1, Math.round(symbolValues.cherry * 0.82));
          symbolValues.clover = Math.max(1, Math.round(symbolValues.clover * 0.82));
          symbolValues.bell = Math.max(1, Math.round(symbolValues.bell * 1.25));
          symbolValues.diamond = Math.max(1, Math.round(symbolValues.diamond * 1.25));
          symbolValues.chest = Math.max(1, Math.round(symbolValues.chest * 1.25));
          symbolValues.seven = Math.max(1, Math.round(symbolValues.seven * 1.25));
        } else {
          symbolValues.bell = Math.max(1, Math.round(symbolValues.bell * 0.82));
          symbolValues.diamond = Math.max(1, Math.round(symbolValues.diamond * 0.82));
          symbolValues.chest = Math.max(1, Math.round(symbolValues.chest * 0.82));
          symbolValues.seven = Math.max(1, Math.round(symbolValues.seven * 0.82));
          symbolValues.lemon = Math.max(1, Math.round(symbolValues.lemon * 1.25));
          symbolValues.cherry = Math.max(1, Math.round(symbolValues.cherry * 1.25));
          symbolValues.clover = Math.max(1, Math.round(symbolValues.clover * 1.25));
        }
        break;
      case 'phantom_reel':
        if (activeBoss.modifierPower === 1) {
          symbolWeights.lemon += 25;
        } else {
          symbolWeights.cherry += 30;
        }
        break;
      case 'crimson_bounty':
        if (activeBoss.modifierPower === 1) sixChancePercent += 4.0;
        else if (activeBoss.modifierPower === 2) sixChancePercent += 5.5;
        else sixChancePercent += 6.5;
        break;
      case 'overload_pulse':
        if (activeBoss.modifierPower === 1) {
          if (currentRound === 1) symbolMult = Math.max(0.5, symbolMult * 0.85);
          else if (currentRound === 2) luck += 12;
          else if (currentRound === 3) {
            patternMult *= 1.4;
            if (!effectiveContrabandBossBreaker) spinTaxRate += 0.15;
          }
        } else {
          if (currentRound === 1) patternMult = Math.max(0.5, patternMult * 0.8);
          else if (currentRound === 2) luck += 16;
          else if (currentRound === 3) {
            symbolMult *= 1.5;
            if (!effectiveContrabandBossBreaker) spinTaxRate += 0.18;
          }
        }
        break;
      case 'eclipse_sovereign':
        if (currentRound === 1) {
          sixChancePercent += 4.0;
        } else if (currentRound === 2) {
          symbolMult = Math.max(0.5, symbolMult * 0.8);
          patternMult = Math.max(0.5, patternMult * 0.8);
          luck += 20;
        } else if (currentRound === 3) {
          if (!effectiveContrabandBossBreaker) spinTaxRate += 0.2;
        }
        break;
      default:
        break;
    }
  }

  // Combine additive trait final bonus pool + external multipliers + Contraband Overdrive
  if (contrabandRoundOverdrive) {
    externalFinalMult *= 1.4;
  }
  const finalPayoutMultiplier =
    Math.round((1 + traitFinalBonus) * externalFinalMult * 100) / 100;

  // Clamp caps cleanly
  if (hasVoidBreakerAugment) {
    spinTaxRate *= 0.5;
  }
  xpCostDiscount = Math.min(0.8, xpCostDiscount);
  rerollDiscount = Math.min(0.8, rerollDiscount);
  contrabandDiscount = Math.min(0.75, contrabandDiscount);
  ambushDryFreeSpinChance = Math.min(0.85, ambushDryFreeSpinChance);
  spinTaxRate = Math.min(0.55, spinTaxRate);
  sixBlockChance = Math.min(1.0, Math.max(0, sixBlockChance));
  const sixWipeLossRate = reverse666 ? 0 : Math.max(0.2, 1 - Math.min(0.8, sixWipeReduction));
  sixChancePercent = deadline < 10 ? 0 : Math.max(0, Math.min(35, sixChancePercent));

  symbolMult = Math.round(symbolMult * 100) / 100;
  patternMult = Math.round(patternMult * 100) / 100;
  sixChancePercent = Math.round(sixChancePercent * 100) / 100;

  doomsdayMinFace = Math.min(6, Math.max(1, doomsdayMinFace));
  doomsdayJackpotBonus = Math.round(doomsdayJackpotBonus * 100) / 100;

  // Determine the symbol with highest appearance weight (for Doomsday Dice conversion)
  let doomsdayTopSymbol: CoreSymbolId = 'lemon';
  let topWeight = -1;
  for (let i = 0; i < CORE_SYMBOL_IDS.length; i++) {
    const symId = CORE_SYMBOL_IDS[i];
    const w = Math.max(1, symbolWeights[symId]);
    if (
      w > topWeight ||
      (w === topWeight &&
        ((canChooseBlessedSymbol && symId === blessedSymbol) ||
          symbolValues[symId] > symbolValues[doomsdayTopSymbol]))
    ) {
      topWeight = w;
      doomsdayTopSymbol = symId;
    }
  }

  return {
    symbolValues,
    symbolWeights,
    symbolMult,
    patternValues,
    patternMult,
    luck,
    bonusSpinsPerRound,
    xpCostDiscount,
    rerollDiscount,
    endOfRoundInterestRate,
    endOfRoundInterestCap,
    vaultCarryoverRatio,
    spinTaxRate,
    extraTicketOnBigPatternChance: Math.min(1.0, extraTicketOnBigPatternChance),
    extraEarlyPayoffTickets,
    extraCharmSlots,
    sellRefundBonus,
    redButtonBonusCharges,
    redButtonSealed,
    sixChancePercent,
    sixBlockChance,
    sixWipeLossRate,
    reverse666,
    sixPayoutPerSymbol,
    xpBonusPerDeadline,
    finalPayoutMultiplier,
    ambushLuckPerDry,
    ambushBurstPerDry,
    ambushSuppressHorS,
    ambushDryFreeSpinChance,
    ambushKeepStreakRatio,
    tributeTier,
    tributePointMultiplier,
    tributeFlatPerSpin,
    tributeStreakBonusRate,
    tributeHoardSymBonus,
    tributeHoardPatBonus,
    contrabandTier,
    contrabandDiscount,
    contrabandPerWinTokens,
    contrabandPerBigPatternTokens,
    contrabandEndRoundTokens,
    contrabandBossKillTokens,
    contrabandEarlyPayoffTokens,
    contrabandBossBreaker: effectiveContrabandBossBreaker,
    contrabandSilverBullets,
    contrabandRoundOverdrive,
    fortuneTier,
    fortuneCritChanceBonus: Math.round(fortuneCritChanceBonus * 100) / 100,
    blessedTier,
    blessedSymbol,
    canChooseBlessedSymbol,
    doomsdayDiceTier,
    doomsdayDiceCount,
    doomsdayMinFace,
    doomsdayExtraCells,
    doomsdayForceMaxRoll,
    doomsdayJackpotBonus,
    doomsdayTopSymbol,
    multiTraitBoost,
    unlockedDeities: Array.from(unlockedDeitySet),
    activeTraits,
  };
}

const CORE_SYMBOL_IDS: CoreSymbolId[] = [
  'lemon',
  'cherry',
  'clover',
  'bell',
  'diamond',
  'chest',
  'seven',
];

const CORE_SYMBOL_INDEX: Record<SymbolId, number> = {
  lemon: 0,
  cherry: 1,
  clover: 2,
  bell: 3,
  diamond: 4,
  chest: 5,
  seven: 6,
  six: 7,
};

function buildWeightCDF(weights: Record<CoreSymbolId, number>, out: number[]): number {
  let total = 0;
  for (let i = 0; i < 7; i++) {
    const w = weights[CORE_SYMBOL_IDS[i]];
    total += w > 1 ? w : 1;
    out[i] = total;
  }
  return total;
}

function pickFromCDF(cdf: number[], total: number): CoreSymbolId {
  const roll = Math.random() * total;
  if (roll <= cdf[0]) return 'lemon';
  if (roll <= cdf[1]) return 'cherry';
  if (roll <= cdf[2]) return 'clover';
  if (roll <= cdf[3]) return 'bell';
  if (roll <= cdf[4]) return 'diamond';
  if (roll <= cdf[5]) return 'chest';
  return 'seven';
}

const CENTER_THREE_COLS = [1, 2, 3];
const GRAND_POOL: PatternId[] = ['cross', 'wings', 'eye', 'frame'];
const ADV_POOL: PatternId[] = ['hor_l', 'hor_xl', 'v_shape', 'inv_v', 'zig', 'zag'];
const BASIC_POOL: PatternId[] = ['hor_s', 'vert', 'diag'];
const SECOND_POOL: PatternId[] = ['hor_s', 'vert', 'diag', 'hor_l'];

// Precompute 15-bit bitmasks for every Pattern instance (row * 5 + col -> bit 0..14)
interface CompiledPatternInstance {
  cells: PatternCoord[];
  mask: number;
  c0: number;
  length: number;
}
interface CompiledPatternEntry {
  patternId: PatternId;
  patternName: string;
  patternCode: string;
  instances: CompiledPatternInstance[];
}
const COMPILED_PATTERNS: CompiledPatternEntry[] = PATTERN_EVAL_ORDER.map((patternId) => {
  const def = PATTERNS[patternId];
  return {
    patternId,
    patternName: def.name,
    patternCode: def.code,
    instances: def.instances.map((cells) => {
      let mask = 0;
      for (let i = 0; i < cells.length; i++) {
        mask |= 1 << (cells[i].row * 5 + cells[i].col);
      }
      return { cells, mask, c0: cells[0].row * 5 + cells[0].col, length: cells.length };
    }),
  };
});

// Pre-group shoppable charms by rarity for O(1) shop rolls
const SHOPPABLE_CHARMS = CHARMS.filter((c) => !c.exclusive);
const SHOPPABLE_BY_RARITY: Record<Rarity, typeof CHARMS> = {
  common: SHOPPABLE_CHARMS.filter((c) => c.rarity === 'common'),
  uncommon: SHOPPABLE_CHARMS.filter((c) => c.rarity === 'uncommon'),
  rare: SHOPPABLE_CHARMS.filter((c) => c.rarity === 'rare'),
  epic: SHOPPABLE_CHARMS.filter((c) => c.rarity === 'epic'),
  legendary: SHOPPABLE_CHARMS.filter((c) => c.rarity === 'legendary'),
};

const _cdfScratch = [0, 0, 0, 0, 0, 0, 0];

export function generateSpinGrid(
  stats: ComputedStats,
  activeBoss: BossDef | null,
  currentRound: number
): {
  grid: SymbolId[][];
  lockedCells: PatternCoord[];
  sixesBlockedCount: number;
  purifiedSixCells: PatternCoord[];
} {
  const totalW = buildWeightCDF(stats.symbolWeights, _cdfScratch);
  const grid: SymbolId[][] = [
    [
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
    [
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
    [
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
  ];

  // Luck power reduced by 20% (0.85 * 0.80 = 0.68x effective scaling across all Luck-driven odds)
  const effectiveLuck = stats.luck > 0 ? stats.luck : 0;
  const luckPower = effectiveLuck * 0.68;
  const clusterTriggerChance = Math.min(0.95, 0.22 + luckPower * 0.011);

  if (Math.random() < clusterTriggerChance) {
    const chosenSym = pickFromCDF(_cdfScratch, totalW);
    const tierRoll = Math.random() * 100;

    const jackpotChance = Math.min(18, Math.max(0.2, (luckPower - 32) * 0.13));
    const grandChance = Math.min(32, Math.max(2, luckPower * 0.2));
    const advChance = Math.min(45, Math.max(9, 7 + luckPower * 0.46));

    let seedPatternId: PatternId = 'hor_s';
    if (tierRoll < jackpotChance) {
      seedPatternId = 'jackpot';
    } else if (tierRoll < jackpotChance + grandChance) {
      seedPatternId = GRAND_POOL[(Math.random() * 4) | 0];
    } else if (tierRoll < jackpotChance + grandChance + advChance) {
      seedPatternId = ADV_POOL[(Math.random() * 6) | 0];
    } else {
      seedPatternId = BASIC_POOL[(Math.random() * 3) | 0];
    }

    const instances = PATTERNS[seedPatternId].instances;
    const picked = instances[(Math.random() * instances.length) | 0];
    for (let i = 0; i < picked.length; i++) {
      grid[picked[i].row][picked[i].col] = chosenSym;
    }

    if (luckPower >= 36 && Math.random() < Math.min(0.62, (luckPower - 26) * 0.01)) {
      const secondSym = Math.random() < 0.55 ? chosenSym : pickFromCDF(_cdfScratch, totalW);
      const pid = SECOND_POOL[(Math.random() * 4) | 0];
      const inst = PATTERNS[pid].instances;
      const cells = inst[(Math.random() * inst.length) | 0];
      for (let i = 0; i < cells.length; i++) {
        grid[cells[i].row][cells[i].col] = secondSym;
      }
    }
  }

  // Boss locked cells (disabled if Contraband Boss Breaker tactical weapon is active!)
  const lockedCells: PatternCoord[] = [];
  let lockedMask = 0;
  if (activeBoss && !stats.contrabandBossBreaker) {
    if (activeBoss.modifierType === 'lock_cells') {
      const lockCount = Math.min(5, Math.round(activeBoss.modifierPower));
      if (lockCount >= 4) {
        lockedCells.push(
          { row: 0, col: 0 },
          { row: 0, col: 4 },
          { row: 2, col: 0 },
          { row: 2, col: 4 }
        );
        lockedMask = (1 << 0) | (1 << 4) | (1 << 10) | (1 << 14);
      } else {
        for (let i = 0; i < lockCount; i++) {
          let cellIdx = (Math.random() * 15) | 0;
          while ((lockedMask & (1 << cellIdx)) !== 0) {
            cellIdx = (cellIdx + 1) % 15;
          }
          lockedMask |= 1 << cellIdx;
          lockedCells.push({ row: (cellIdx / 5) | 0, col: cellIdx % 5 });
        }
      }
    } else if (activeBoss.modifierType === 'col_lock') {
      lockedCells.push({ row: 0, col: 2 }, { row: 2, col: 2 });
      lockedMask = (1 << 2) | (1 << 12);
    } else if (activeBoss.modifierType === 'row_lock') {
      if (Math.random() < 0.5) {
        lockedCells.push({ row: 0, col: 0 }, { row: 2, col: 4 });
        lockedMask = (1 << 0) | (1 << 14);
      } else {
        lockedCells.push({ row: 0, col: 4 }, { row: 2, col: 0 });
        lockedMask = (1 << 4) | (1 << 10);
      }
    } else if (activeBoss.modifierType === 'rotating_sovereign' && currentRound === 1) {
      lockedCells.push({ row: 0, col: 1 }, { row: 2, col: 3 });
      lockedMask = (1 << 1) | (1 << 13);
    } else if (activeBoss.modifierType === 'moving_chains') {
      if (activeBoss.modifierPower === 1) {
        if (currentRound === 1) {
          lockedCells.push({ row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 });
          lockedMask = (1 << 0) | (1 << 5) | (1 << 10);
        } else if (currentRound === 2) {
          lockedCells.push({ row: 0, col: 4 }, { row: 1, col: 4 }, { row: 2, col: 4 });
          lockedMask = (1 << 4) | (1 << 9) | (1 << 14);
        } else {
          lockedCells.push({ row: 0, col: 2 }, { row: 2, col: 2 });
          lockedMask = (1 << 2) | (1 << 12);
        }
      } else {
        if (currentRound === 1) {
          lockedCells.push({ row: 0, col: 1 }, { row: 1, col: 1 }, { row: 2, col: 1 });
          lockedMask = (1 << 1) | (1 << 6) | (1 << 11);
        } else if (currentRound === 2) {
          lockedCells.push({ row: 0, col: 3 }, { row: 1, col: 3 }, { row: 2, col: 3 });
          lockedMask = (1 << 3) | (1 << 8) | (1 << 13);
        } else {
          lockedCells.push({ row: 0, col: 0 }, { row: 2, col: 4 });
          lockedMask = (1 << 0) | (1 << 14);
        }
      }
    } else if (activeBoss.modifierType === 'eclipse_sovereign' && currentRound === 1) {
      lockedCells.push({ row: 0, col: 0 }, { row: 2, col: 4 });
      lockedMask = (1 << 0) | (1 << 14);
    }
  }

  // 6-6-6 Mechanic (From Deadline 10 onward, strictly ONLY in the 3 center cells: row=1, col=1,2,3)
  let sixesBlockedCount = 0;
  const purifiedSixCells: PatternCoord[] = [];
  const hasMichaelisDeity = stats.unlockedDeities.includes('exorcist');
  if (stats.sixChancePercent > 0) {
    const direct666Roll = Math.random() * 100 < stats.sixChancePercent;

    if (direct666Roll) {
      for (let i = 0; i < 3; i++) {
        const col = CENTER_THREE_COLS[i];
        if ((lockedMask & (1 << (5 + col))) !== 0) continue;
        if (stats.sixBlockChance > 0 && Math.random() < stats.sixBlockChance) {
          sixesBlockedCount += 1;
          if (hasMichaelisDeity) {
            grid[1][col] = 'seven';
            purifiedSixCells.push({ row: 1, col });
          }
        } else {
          grid[1][col] = 'six';
        }
      }
    } else {
      const perCellSixChance = Math.min(20, stats.sixChancePercent * 1.45);
      for (let i = 0; i < 3; i++) {
        const col = CENTER_THREE_COLS[i];
        if ((lockedMask & (1 << (5 + col))) !== 0) continue;
        if (Math.random() * 100 < perCellSixChance) {
          if (stats.sixBlockChance > 0 && Math.random() < stats.sixBlockChance) {
            sixesBlockedCount += 1;
            if (hasMichaelisDeity) {
              grid[1][col] = 'seven';
              purifiedSixCells.push({ row: 1, col });
            }
          } else {
            grid[1][col] = 'six';
          }
        }
      }
    }
  }

  return { grid, lockedCells, sixesBlockedCount, purifiedSixCells };
}

const JACKPOT_RANK_LABELS = [
  'JACKPOT',
  'SUPER JACKPOT',
  'MEGA JACKPOT',
  'ULTRA JACKPOT',
  'ULTIMATE JACKPOT',
];

const _flatSymScratch = new Int8Array(15);
const _symMaskScratch = new Int32Array(8);
const _matchedMasksFlat = new Int32Array(7 * 48);
const _matchedMaskCounts = new Int8Array(7);

export function evaluateSpin(
  grid: SymbolId[][],
  lockedCells: PatternCoord[],
  sixesBlockedCount: number,
  stats: ComputedStats,
  activeBoss: BossDef | null,
  currentRound: number,
  priorJackpotsCount: number,
  drySpinStreak: number,
  currentCoins: number = 0,
  deadlineDebt: number = 0,
  purifiedSixCells: PatternCoord[] = []
): SpinResult {
  const hasDeity = (id: TraitId) => stats.unlockedDeities.includes(id);
  const deityEffects: DeitySpinEffect[] = [];

  // Snapshot original rolled board so the UI can show cells visibly morphing BEFORE scoring!
  const preTransformGrid: SymbolId[][] = grid.map((row) => [...row]);
  for (let i = 0; i < purifiedSixCells.length; i++) {
    const cell = purifiedSixCells[i];
    if (preTransformGrid[cell.row] && preTransformGrid[cell.row][cell.col] !== undefined) {
      preTransformGrid[cell.row][cell.col] = 'six';
    }
  }

  let lockedMask = 0;
  for (let i = 0; i < lockedCells.length; i++) {
    lockedMask |= 1 << (lockedCells[i].row * 5 + lockedCells[i].col);
  }

  const syncScratchFromGrid = () => {
    _symMaskScratch.fill(0);
    let cellCounter = 0;
    for (let r = 0; r < 3; r++) {
      const rowArr = grid[r];
      for (let c = 0; c < 5; c++) {
        if ((lockedMask & (1 << cellCounter)) !== 0) {
          _flatSymScratch[cellCounter] = 8;
        } else {
          const sIdx = CORE_SYMBOL_INDEX[rowArr[c]];
          _flatSymScratch[cellCounter] = sIdx;
          _symMaskScratch[sIdx] |= 1 << cellCounter;
        }
        cellCounter += 1;
      }
    }
  };

  const setCellSym = (r: number, c: number, newSym: CoreSymbolId) => {
    const cellIdx = r * 5 + c;
    const bit = 1 << cellIdx;
    const oldIdx = _flatSymScratch[cellIdx];
    if (oldIdx <= 6) {
      _symMaskScratch[oldIdx] &= ~bit;
    }
    const nextIdx = CORE_SYMBOL_INDEX[newSym];
    _symMaskScratch[nextIdx] |= bit;
    _flatSymScratch[cellIdx] = nextIdx;
    grid[r][c] = newSym;
  };

  _matchedMaskCounts.fill(0);
  syncScratchFromGrid();

  const matches: MatchedPattern[] = [];

  let sixCount = 0;
  if (grid[1][1] === 'six') sixCount += 1;
  if (grid[1][2] === 'six') sixCount += 1;
  if (grid[1][3] === 'six') sixCount += 1;
  const triggered666 = sixCount === 3;
  const reversed666 = triggered666 && stats.reverse666;

  let jackpotTriggered = false;
  let sylvanisFruitBoostTriggered = false;
  let deityBonusTickets = 0;

  // Helper: best high-value treasure symbol (seven vs diamond)
  const topTreasureSym: CoreSymbolId =
    stats.symbolValues.seven >= stats.symbolValues.diamond ? 'seven' : 'diamond';

  // ── BOARD-WARPING DEITY POWERS (execute on grid before final pattern scan) ──

  // 1. Sylvanis (Orchard Deity): Sprout 2 non-fruit cells into Clover + 20% fruit value surge
  if (hasDeity('orchard')) {
    const candidates: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((lockedMask & bit) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === 'lemon' || sym === 'cherry' || sym === 'clover') continue;
        candidates.push({ row: r, col: c });
      }
    }
    // Shuffle candidates
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }
    const sprouted = candidates.slice(0, 2);
    for (const cell of sprouted) {
      setCellSym(cell.row, cell.col, 'clover');
    }
    if (Math.random() < 0.2) {
      sylvanisFruitBoostTriggered = true;
    }
    if (sprouted.length > 0 || sylvanisFruitBoostTriggered) {
      const d = DEITIES.orchard;
      deityEffects.push({
        traitId: 'orchard',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Mọc ${sprouted.length} ô Cỏ 4 Lá${sylvanisFruitBoostTriggered ? ' · +1 giá trị Trái Cây!' : ''}`,
        affectedCells: sprouted,
      });
    }
  }

  // 2. Midas-09 (Gilded Deity): Gild 1 entire column into highest treasure (Seven/Diamond)
  if (hasDeity('gilded')) {
    const col = (Math.random() * 5) | 0;
    const gildedCells: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      const bit = 1 << (r * 5 + col);
      if ((lockedMask & bit) !== 0) continue;
      if (grid[r][col] === 'six') continue;
      setCellSym(r, col, topTreasureSym);
      gildedCells.push({ row: r, col });
    }
    if (gildedCells.length > 0) {
      const d = DEITIES.gilded;
      deityEffects.push({
        traitId: 'gilded',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Dát vàng Cột ${col + 1} thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: gildedCells,
        affectedCol: col,
      });
    }
  }

  // 3. Euclidon (Geometer Deity): Laser-mirror Column 1 -> Column 5
  if (hasDeity('geometer')) {
    const mirroredCells: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      const bit0 = 1 << (r * 5 + 0);
      const bit4 = 1 << (r * 5 + 4);
      if ((lockedMask & bit0) !== 0 || (lockedMask & bit4) !== 0) continue;
      const src = grid[r][0];
      if (src === 'six' || grid[r][4] === 'six') continue;
      setCellSym(r, 4, src);
      mirroredCells.push({ row: r, col: 0 }, { row: r, col: 4 });
    }
    if (mirroredCells.length > 0) {
      const d = DEITIES.geometer;
      deityEffects.push({
        traitId: 'geometer',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: 'Phản chiếu laser Cột 1 → Cột 5 · ×1.55 Mẫu ≥4 ô!',
        affectedCells: mirroredCells,
      });
    }
  }

  // 4. Thoth-AI (Scholar Deity): Ascend 2 lowest-value cells into top treasure
  if (hasDeity('scholar')) {
    const upgradable: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((lockedMask & bit) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === topTreasureSym) continue;
        upgradable.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    upgradable.sort((a, b) => a.val - b.val);
    const chosen = upgradable.slice(0, 2);
    const cells: PatternCoord[] = [];
    for (const item of chosen) {
      setCellSym(item.row, item.col, topTreasureSym);
      cells.push({ row: item.row, col: item.col });
    }
    if (cells.length > 0) {
      const d = DEITIES.scholar;
      deityEffects.push({
        traitId: 'scholar',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Thăng hoa ${cells.length} ô thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: cells,
      });
    }
  }

  // 5. Hermes-Core (Alchemist Deity): Transmute a row with >=2 matching symbols into 4 matching cells
  if (hasDeity('alchemist')) {
    let bestRow = -1;
    let bestSym: CoreSymbolId = topTreasureSym;
    let bestScore = -1;
    for (let r = 0; r < 3; r++) {
      const counts: Partial<Record<CoreSymbolId, number>> = {};
      for (let c = 0; c < 5; c++) {
        if ((lockedMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six') continue;
        counts[sym] = (counts[sym] ?? 0) + 1;
      }
      for (const sKey in counts) {
        const sym = sKey as CoreSymbolId;
        const cnt = counts[sym] ?? 0;
        if (cnt >= 2 && cnt < 4) {
          const score = cnt * 100 + stats.symbolValues[sym];
          if (score > bestScore) {
            bestScore = score;
            bestRow = r;
            bestSym = sym;
          }
        }
      }
    }
    if (bestRow >= 0) {
      let existing = 0;
      for (let c = 0; c < 5; c++) {
        if (grid[bestRow][c] === bestSym) existing += 1;
      }
      const changed: PatternCoord[] = [];
      for (let c = 0; c < 5 && existing < 4; c++) {
        if ((lockedMask & (1 << (bestRow * 5 + c))) !== 0) continue;
        const sym = grid[bestRow][c];
        if (sym === 'six' || sym === bestSym) continue;
        setCellSym(bestRow, c, bestSym);
        changed.push({ row: bestRow, col: c });
        existing += 1;
      }
      if (changed.length > 0) {
        const d = DEITIES.alchemist;
        deityEffects.push({
          traitId: 'alchemist',
          deityName: d.name,
          powerName: d.powerName,
          accentHex: d.accentHex,
          animationStyle: d.animationStyle,
          summary: `Giả kim Hàng ${bestRow + 1} thành 4 ô ${SYMBOLS[bestSym].shortName}!`,
          affectedCells: changed,
          affectedRow: bestRow,
        });
      }
    }
  }

  // 6. Nyx-Shadow (Ambush Deity): When drySpinStreak >= 3, slash middle row into top treasure
  if (hasDeity('ambush') && drySpinStreak >= 3) {
    const slashed: PatternCoord[] = [];
    for (let c = 0; c < 5; c++) {
      if ((lockedMask & (1 << (5 + c))) !== 0) continue;
      if (grid[1][c] === 'six') continue;
      setCellSym(1, c, topTreasureSym);
      slashed.push({ row: 1, col: c });
    }
    if (slashed.length > 0) {
      const d = DEITIES.ambush;
      deityEffects.push({
        traitId: 'ambush',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Trảm Ảnh Hàng Giữa thành ${SYMBOLS[topTreasureSym].shortName} (Chuỗi ${drySpinStreak})!`,
        affectedCells: slashed,
        affectedRow: 1,
      });
    }
  }

  // 7. Kraken-Black (Contraband Deity): Blast 2 weakest cells into Seven/Diamond
  if (hasDeity('contraband')) {
    const targets: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((lockedMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === topTreasureSym) continue;
        targets.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    targets.sort((a, b) => a.val - b.val);
    const blasted: PatternCoord[] = [];
    for (const t of targets.slice(0, 2)) {
      setCellSym(t.row, t.col, topTreasureSym);
      blasted.push({ row: t.row, col: t.col });
    }
    if (blasted.length > 0) {
      const d = DEITIES.contraband;
      deityEffects.push({
        traitId: 'contraband',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Đại bác bắn ${blasted.length} ô thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: blasted,
      });
    }
  }

  // 8. Seraphiel (Blessed Deity): Holy beam transforms 3 non-blessed cells into Blessed Symbol
  if (hasDeity('blessed')) {
    const pool: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((lockedMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === stats.blessedSymbol) continue;
        pool.push({ row: r, col: c });
      }
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const beamed = pool.slice(0, 3);
    for (const cell of beamed) {
      setCellSym(cell.row, cell.col, stats.blessedSymbol);
    }
    if (beamed.length > 0) {
      const d = DEITIES.blessed;
      deityEffects.push({
        traitId: 'blessed',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Thánh Quang hóa ${beamed.length} ô thành ${SYMBOLS[stats.blessedSymbol].shortName} (×1.75)!`,
        affectedCells: beamed,
      });
    }
  }

  // 9. Imperator-Ω (Sovereign Deity): Crown center cell (1, 2) with optimal board symbol
  if (hasDeity('sovereign') && (lockedMask & (1 << 7)) === 0 && grid[1][2] !== 'six') {
    const freq: Partial<Record<CoreSymbolId, number>> = {};
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 1 && c === 2) continue;
        if ((lockedMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six') continue;
        freq[sym] = (freq[sym] ?? 0) + 1;
      }
    }
    let bestSym: CoreSymbolId = topTreasureSym;
    let bestScore = -1;
    for (const k in freq) {
      const sym = k as CoreSymbolId;
      const score = (freq[sym] ?? 0) * 100 + stats.symbolValues[sym];
      if (score > bestScore) {
        bestScore = score;
        bestSym = sym;
      }
    }
    setCellSym(1, 2, bestSym);
    const d = DEITIES.sovereign;
    deityEffects.push({
      traitId: 'sovereign',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Chiếu Chỉ đặt ${SYMBOLS[bestSym].shortName} tại Ô Tâm!`,
      affectedCells: [{ row: 1, col: 2 }],
    });
  }

  // 10. Michaelis (Exorcist Deity): Log holy purge when any Six was converted to Seven
  if (hasDeity('exorcist') && sixesBlockedCount > 0) {
    const d = DEITIES.exorcist;
    const purgedCells =
      purifiedSixCells.length > 0
        ? purifiedSixCells
        : [
            { row: 1, col: 1 },
            { row: 1, col: 2 },
            { row: 1, col: 3 },
          ];
    deityEffects.push({
      traitId: 'exorcist',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Thánh Hỏa hóa ${sixesBlockedCount} Số 6 thành Số 7 Đỏ!`,
      affectedCells: purgedCells,
    });
  }

  // Ambush burst multiplier ready for this spin if drySpinStreak > 0
  const ambushBurstMultiplier =
    drySpinStreak > 0 && stats.ambushBurstPerDry > 0
      ? Math.round((1 + drySpinStreak * stats.ambushBurstPerDry) * 100) / 100
      : 1;

  // Fortune RNG Volatility (Tyche-X Deity upgrades CRIT chance to 80% + +1.20x CRIT mult!)
  let fortuneRoll: number | undefined;
  let tycheCritTriggered = false;
  if (stats.fortuneTier > 0) {
    const hasTyche = hasDeity('fortune');
    const critChance = Math.min(0.95, (hasTyche ? 0.8 : 0.5) + stats.fortuneCritChanceBonus);
    const isCrit = Math.random() < critChance;
    const tycheBonus = hasTyche ? 1.2 : 0;
    if (stats.fortuneTier === 1) fortuneRoll = isCrit ? 1.9 + tycheBonus : 0.85;
    else if (stats.fortuneTier === 2) fortuneRoll = isCrit ? 2.3 + tycheBonus : 0.85;
    else if (stats.fortuneTier === 3) fortuneRoll = isCrit ? 2.8 + tycheBonus : 0.85;
    else if (stats.fortuneTier === 4) fortuneRoll = isCrit ? 3.4 + tycheBonus : 0.85;
    else if (stats.fortuneTier === 5) fortuneRoll = isCrit ? 4.1 + tycheBonus : 0.85;
    else if (stats.fortuneTier === 6) fortuneRoll = isCrit ? 5.0 + tycheBonus : 0.85;
    else fortuneRoll = isCrit ? 6.5 + tycheBonus : 0.85;
    if (hasTyche && isCrit) {
      tycheCritTriggered = true;
    }
  }

  const bossModType = activeBoss?.modifierType;
  const bossModPow = activeBoss?.modifierPower ?? 0;

  // Doomsday Dice (Xúc Xắc Tận Thế + Azathoth-D6 Deity)
  let doomsdayDiceRolls: number[] | undefined;
  let doomsdayTargetSymbol: CoreSymbolId | undefined;
  let doomsdayConvertedCells: PatternCoord[] | undefined;

  if (stats.doomsdayDiceTier > 0 && stats.doomsdayDiceCount > 0) {
    let existingPatternMask = 0;
    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;
      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      if (bossModType === 'disable_basic_patterns') {
        if (patternId === 'hor_s' || patternId === 'vert') continue;
        if (bossModPow >= 2 && patternId === 'diag') continue;
      }
      if (
        bossModType === 'rotating_sovereign' &&
        currentRound === 2 &&
        (patternId === 'hor_s' || patternId === 'vert')
      ) {
        continue;
      }
      const instances = entry.instances;
      for (let instIdx = 0; instIdx < instances.length; instIdx++) {
        const inst = instances[instIdx];
        const sIdx = _flatSymScratch[inst.c0];
        if (sIdx <= 6 && (_symMaskScratch[sIdx] & inst.mask) === inst.mask) {
          existingPatternMask |= inst.mask;
        }
      }
    }

    const rolls: number[] = [];
    let rollSum = 0;
    const minFace = stats.doomsdayMinFace;
    const faceSpan = 6 - minFace + 1;
    for (let d = 0; d < stats.doomsdayDiceCount; d++) {
      const face = stats.doomsdayForceMaxRoll
        ? 6
        : minFace + Math.floor(Math.random() * faceSpan);
      rolls.push(face);
      rollSum += face;
    }

    const targetSym = stats.doomsdayTopSymbol;
    const targetSymIdx = CORE_SYMBOL_INDEX[targetSym];
    const convertBudget = rollSum + stats.doomsdayExtraCells;

    const eligibleIndices: number[] = [];
    for (let cellIdx = 0; cellIdx < 15; cellIdx++) {
      const bit = 1 << cellIdx;
      if ((lockedMask & bit) !== 0) continue;
      if ((existingPatternMask & bit) !== 0) continue;
      const sIdx = _flatSymScratch[cellIdx];
      if (sIdx > 6) continue;
      if (sIdx === targetSymIdx) continue;
      eligibleIndices.push(cellIdx);
    }

    for (let i = eligibleIndices.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = eligibleIndices[i];
      eligibleIndices[i] = eligibleIndices[j];
      eligibleIndices[j] = tmp;
    }

    const toConvert = Math.min(convertBudget, eligibleIndices.length);
    const converted: PatternCoord[] = [];
    for (let i = 0; i < toConvert; i++) {
      const cellIdx = eligibleIndices[i];
      const r = (cellIdx / 5) | 0;
      const c = cellIdx % 5;
      setCellSym(r, c, targetSym);
      converted.push({ row: r, col: c });
    }

    doomsdayDiceRolls = rolls;
    doomsdayTargetSymbol = targetSym;
    doomsdayConvertedCells = converted;

    if (hasDeity('doomsday_dice')) {
      const d = DEITIES.doomsday_dice;
      deityEffects.push({
        traitId: 'doomsday_dice',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Tung ${rolls.length}d6 [${rolls.join('+')}] → đổi ${converted.length} ô ${SYMBOLS[targetSym].shortName}!`,
        affectedCells: converted,
      });
    }
  }

  const multCommon =
    stats.symbolMult *
    stats.patternMult *
    stats.finalPayoutMultiplier *
    ambushBurstMultiplier *
    (fortuneRoll ?? 1);

  const hasSylvanis = hasDeity('orchard');
  const hasEuclidon = hasDeity('geometer');
  const hasSeraphiel = hasDeity('blessed');
  const hasAzathoth = hasDeity('doomsday_dice');
  const hasOrpheus = hasDeity('harmony');

  for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
    const entry = COMPILED_PATTERNS[pIdx];
    const patternId = entry.patternId;

    if (stats.ambushSuppressHorS && patternId === 'hor_s') {
      continue;
    }

    if (bossModType === 'disable_basic_patterns') {
      if (patternId === 'hor_s' || patternId === 'vert') continue;
      if (bossModPow >= 2 && patternId === 'diag') continue;
    }
    if (
      bossModType === 'rotating_sovereign' &&
      currentRound === 2 &&
      (patternId === 'hor_s' || patternId === 'vert')
    ) {
      continue;
    }

    const instances = entry.instances;
    const basePatVal = stats.patternValues[patternId];

    for (let instIdx = 0; instIdx < instances.length; instIdx++) {
      const inst = instances[instIdx];
      const sIdx = _flatSymScratch[inst.c0];
      if (sIdx > 6 || (_symMaskScratch[sIdx] & inst.mask) !== inst.mask) continue;

      const baseOffset = sIdx * 48;
      const existingCount = _matchedMaskCounts[sIdx];
      let isSubset = false;
      for (let e = 0; e < existingCount; e++) {
        if ((_matchedMasksFlat[baseOffset + e] & inst.mask) === inst.mask) {
          isSubset = true;
          break;
        }
      }
      if (isSubset) continue;

      if (existingCount < 48) {
        _matchedMasksFlat[baseOffset + existingCount] = inst.mask;
        _matchedMaskCounts[sIdx] = existingCount + 1;
      }

      const firstSym = CORE_SYMBOL_IDS[sIdx];
      const symVal = stats.symbolValues[firstSym];
      let patVal = basePatVal;

      if (
        bossModType === 'rotating_sovereign' &&
        currentRound === 3 &&
        inst.length >= 4
      ) {
        patVal = Math.round(patVal * 1.5 * 100) / 100;
      } else if (bossModType === 'golden_gambit') {
        const smallMult = bossModPow === 1 ? 0.65 : bossModPow === 2 ? 0.6 : 0.55;
        const bigMult = bossModPow === 1 ? 1.35 : bossModPow === 2 ? 1.45 : 1.55;
        patVal = Math.round(patVal * (inst.length >= 4 ? bigMult : smallMult) * 100) / 100;
      } else if (bossModType === 'eclipse_sovereign' && inst.length >= 4) {
        if (currentRound === 1) {
          patVal = Math.round(patVal * 1.25 * 100) / 100;
        } else if (currentRound === 3) {
          patVal = Math.round(patVal * 1.6 * 100) / 100;
        }
      }

      let deityMatchMult = 1;
      if (
        hasSylvanis &&
        (firstSym === 'lemon' || firstSym === 'cherry' || firstSym === 'clover')
      ) {
        deityMatchMult *= 1.65;
      }
      if (hasEuclidon && inst.length >= 4) {
        deityMatchMult *= 1.55;
      }
      if (hasSeraphiel && firstSym === stats.blessedSymbol) {
        deityMatchMult *= 1.75;
      }
      if (patternId === 'jackpot') {
        if (stats.doomsdayJackpotBonus > 0) {
          deityMatchMult *= 1 + stats.doomsdayJackpotBonus;
        }
        if (hasAzathoth) {
          deityMatchMult *= 2.5;
        }
      }

      const rawPayout = symVal * patVal * multCommon * deityMatchMult;
      const payout = rawPayout >= 1 ? Math.round(rawPayout) : 1;

      matches.push({
        patternId,
        patternName: entry.patternName,
        patternCode: entry.patternCode,
        symbolId: firstSym,
        cells: inst.cells,
        symbolValue: symVal,
        symbolMult: stats.symbolMult,
        patternValue: patVal,
        patternMult: stats.patternMult,
        payout,
      });

      if (patternId === 'jackpot') {
        jackpotTriggered = true;
      }
    }
  }

  // Orpheus-∞ (Harmony Deity): Encore multiplies all secondary matches (>= index 1) by 1.60x
  if (hasOrpheus && matches.length >= 2) {
    for (let i = 1; i < matches.length; i++) {
      matches[i].payout = Math.round(matches[i].payout * 1.6);
    }
    const d = DEITIES.harmony;
    deityEffects.push({
      traitId: 'harmony',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Vang Âm ×1.60 cho ${matches.length - 1} mẫu phụ!`,
      affectedCells: matches[1].cells,
    });
  }

  if (jackpotTriggered) {
    const rankIdx = Math.min(JACKPOT_RANK_LABELS.length - 1, priorJackpotsCount);
    const rankLabel = JACKPOT_RANK_LABELS[rankIdx];
    const baseJp = matches.find((m) => m.patternId === 'jackpot') ?? matches[0];
    const bonusMult = 1 + rankIdx * 0.6;
    const bonusPayout = Math.round(baseJp.payout * bonusMult);
    matches.push({
      ...baseJp,
      patternName: rankLabel,
      patternCode: 'BONUS',
      payout: bonusPayout,
      isJackpotBonus: true,
      jackpotRankLabel: rankLabel,
    });
    if (hasAzathoth) {
      deityBonusTickets += 1;
    }
  }

  const sixBonusPayout =
    sixCount > 0 && stats.sixPayoutPerSymbol > 0
      ? Math.round(sixCount * stats.sixPayoutPerSymbol * stats.symbolMult)
      : 0;

  let grossPayout = sixBonusPayout;
  let bigPatternCount = 0;
  let hasLemonMatch = false;
  let hasCherryMatch = false;
  for (let i = 0; i < matches.length; i++) {
    grossPayout += matches[i].payout;
    if (matches[i].symbolId === 'lemon') hasLemonMatch = true;
    if (matches[i].symbolId === 'cherry') hasCherryMatch = true;
    if (matches[i].cells.length >= 4 && !matches[i].isJackpotBonus) {
      bigPatternCount += 1;
    }
  }

  // Boss: Phantom Reel reward bonus when matching the flooded symbol
  if (bossModType === 'phantom_reel' && grossPayout > 0) {
    if (bossModPow === 1 && hasLemonMatch) {
      grossPayout = Math.round(grossPayout * 1.3);
    } else if (bossModPow >= 2 && hasCherryMatch) {
      grossPayout = Math.round(grossPayout * 1.4);
    }
  }

  // Boss: Crimson Bounty bonus per non-666 Six or blocked Six
  if (bossModType === 'crimson_bounty' && grossPayout > 0) {
    const bountySixes = (triggered666 ? 0 : sixCount) + sixesBlockedCount;
    if (bountySixes > 0) {
      const perSix = bossModPow === 1 ? 0.25 : bossModPow === 2 ? 0.35 : 0.45;
      grossPayout = Math.round(grossPayout * (1 + bountySixes * perSix));
    }
  }

  // Boss: Dice Chaos roll (1-6) risk-reward multiplier
  let bossChaosRoll: number | undefined;
  let bossChaosMultiplier: number | undefined;
  if (bossModType === 'dice_chaos') {
    bossChaosRoll = 1 + Math.floor(Math.random() * 6);
    if (bossModPow === 1) {
      bossChaosMultiplier = bossChaosRoll <= 2 ? 0.85 : bossChaosRoll <= 4 ? 1.0 : 1.35;
    } else if (bossModPow === 2) {
      bossChaosMultiplier = bossChaosRoll <= 2 ? 0.8 : bossChaosRoll <= 4 ? 1.0 : 1.5;
    } else {
      bossChaosMultiplier = bossChaosRoll <= 2 ? 0.78 : bossChaosRoll <= 4 ? 1.05 : 1.65;
    }
    if (grossPayout > 0) {
      grossPayout = Math.round(grossPayout * bossChaosMultiplier);
    }
  }

  // Abaddon-666 (Hex666 Deity): Each Six multiplies spin payout by 1.45^sixCount
  if (hasDeity('hex666') && sixCount > 0 && grossPayout > 0) {
    const mult = Math.pow(1.45, sixCount);
    grossPayout = Math.round(grossPayout * mult);
    const d = DEITIES.hex666;
    deityEffects.push({
      traitId: 'hex666',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Lục Ấn ×${mult.toFixed(2)} từ ${sixCount} Số 6!`,
      affectedCells: [
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 1, col: 3 },
      ],
    });
  }

  // Lucifer-IX (Archfiend Deity): x1.60 on any spin with a Six
  if (hasDeity('archfiend') && sixCount > 0 && grossPayout > 0) {
    grossPayout = Math.round(grossPayout * 1.6);
    const d = DEITIES.archfiend;
    deityEffects.push({
      traitId: 'archfiend',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Ngai Vàng Lửa Ngục ×1.60 thưởng!',
      affectedCells: [
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 1, col: 3 },
      ],
    });
  }

  let taxDeducted =
    stats.spinTaxRate > 0 ? Math.floor(grossPayout * stats.spinTaxRate) : 0;

  // Baal-Vex (Cursed Deity): 50% chance to burn all tax on winning spin & boost payout ×1.35
  if (hasDeity('cursed') && matches.length > 0 && taxDeducted > 0 && Math.random() < 0.5) {
    taxDeducted = 0;
    grossPayout = Math.round(grossPayout * 1.35);
    const d = DEITIES.cursed;
    deityEffects.push({
      traitId: 'cursed',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Đốt 100% thuế thành lửa huyết tế ×1.35!',
      affectedCells: matches[0].cells,
    });
  }

  let netPayout = Math.max(0, grossPayout - taxDeducted);

  // Plutus-Rex (Tycoon Deity): +18% dividend on current coins on winning spin (capped at 35% of deadline debt)
  let deityDividendCoins = 0;
  if (hasDeity('tycoon') && matches.length > 0 && currentCoins > 0) {
    const cap = Math.max(100, Math.round((deadlineDebt || 500) * 0.35));
    deityDividendCoins = Math.min(cap, Math.round(currentCoins * 0.18));
    if (deityDividendCoins > 0) {
      netPayout += deityDividendCoins;
      const d = DEITIES.tycoon;
      deityEffects.push({
        traitId: 'tycoon',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Cổ Tức Thần Tài +${formatMoney(deityDividendCoins)} Φ!`,
        affectedCells: [],
        bonusCoins: deityDividendCoins,
      });
    }
  }

  // Tyche-X (Fortune Deity): Log CRIT lightning & 35% +1 Ticket on CRIT
  if (tycheCritTriggered && matches.length > 0) {
    let extraT = 0;
    if (Math.random() < 0.35) {
      deityBonusTickets += 1;
      extraT = 1;
    }
    const d = DEITIES.fortune;
    deityEffects.push({
      traitId: 'fortune',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Đồng Xu CRIT ×${(fortuneRoll ?? 1).toFixed(2)}${extraT > 0 ? ' · +1T!' : '!'}`,
      affectedCells: matches[0].cells,
      bonusTickets: extraT,
    });
  }

  let bonusTickets = deityBonusTickets;
  if (bigPatternCount > 0 && stats.extraTicketOnBigPatternChance > 0) {
    if (Math.random() < stats.extraTicketOnBigPatternChance) {
      bonusTickets += 1;
    }
  }
  if (jackpotTriggered) {
    bonusTickets += 1;
  }

  let sixBonusTickets = 0;
  if (reversed666) {
    sixBonusTickets = hasDeity('archfiend') ? 2 : 1;
  }

  const isDrySpin = matches.length === 0;
  const ambushFreeSpinRefunded =
    isDrySpin &&
    stats.ambushDryFreeSpinChance > 0 &&
    Math.random() < stats.ambushDryFreeSpinChance;

  // Chronos-Prime (Clockwork Deity): 40% rewind time on dry spins -> +1 free spin & +0.5x Pattern Mult for the round
  let deityFreeSpinRefunded = false;
  let chronosPatternMultGain = 0;
  if (hasDeity('clockwork') && isDrySpin && !ambushFreeSpinRefunded && Math.random() < 0.4) {
    deityFreeSpinRefunded = true;
    chronosPatternMultGain = 0.5;
    const d = DEITIES.clockwork;
    deityEffects.push({
      traitId: 'clockwork',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Tua Ngược Thời Không: +1 lượt quay & +0.5× Pattern!',
      affectedCells: [],
      freeSpinRefunded: true,
    });
  }

  // Tribute Points (Hòm Phúc Lộc)
  let tributePointsGained = 0;
  if (stats.tributeTier > 0 || stats.tributeFlatPerSpin > 0) {
    const basePts =
      stats.tributeTier > 0
        ? isDrySpin
          ? 2
          : 2 + matches.length * 1 + bigPatternCount * 2 + (jackpotTriggered ? 15 : 0)
        : 0;
    const roundGreedMult =
      currentRound >= 3 ? 1.8 : currentRound === 2 ? 1.35 : 1.0;
    tributePointsGained = Math.round(
      (basePts + stats.tributeFlatPerSpin) * stats.tributePointMultiplier * roundGreedMult
    );
  }

  // Caishen-Vault (Tribute Deity): Highlight chest cells & double points glow
  if (hasDeity('tribute') && tributePointsGained > 0) {
    const chestCells: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if (grid[r][c] === 'chest') chestCells.push({ row: r, col: c });
      }
    }
    const d = DEITIES.tribute;
    deityEffects.push({
      traitId: 'tribute',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Mưa Kim Nguyên Bảo: +${tributePointsGained} điểm Phúc Lộc!`,
      affectedCells: chestCells,
    });
  }

  // Contraband Black Tokens
  let blackCoinsGained = 0;
  if (!isDrySpin && stats.contrabandPerWinTokens > 0) {
    blackCoinsGained += stats.contrabandPerWinTokens;
  }
  if (bigPatternCount > 0 && stats.contrabandPerBigPatternTokens > 0) {
    blackCoinsGained += bigPatternCount * stats.contrabandPerBigPatternTokens;
  }
  if (sixesBlockedCount > 0 && stats.contrabandSilverBullets) {
    blackCoinsGained += sixesBlockedCount * 6;
  }

  return {
    grid,
    preTransformGrid,
    purifiedSixCells: purifiedSixCells.length > 0 ? purifiedSixCells : undefined,
    lockedCells,
    matches,
    grossPayout,
    taxDeducted,
    netPayout,
    bonusTickets,
    jackpotTriggered,
    sixCount,
    sixesBlockedCount,
    triggered666,
    reversed666,
    sixLossPercent: triggered666 ? stats.sixWipeLossRate : 0,
    sixBonusPayout,
    sixBonusTickets,
    ambushBurstMultiplier: matches.length > 0 ? ambushBurstMultiplier : 1,
    ambushFreeSpinRefunded,
    fortuneMultiplier: matches.length > 0 ? fortuneRoll : undefined,
    doomsdayDiceRolls,
    doomsdayTargetSymbol,
    doomsdayConvertedCells,
    tributePointsGained,
    blackCoinsGained,
    deityEffects: deityEffects.length > 0 ? deityEffects : undefined,
    deityDividendCoins: deityDividendCoins > 0 ? deityDividendCoins : undefined,
    deityFreeSpinRefunded,
    chronosPatternMultGain: chronosPatternMultGain > 0 ? chronosPatternMultGain : undefined,
    sylvanisFruitBoostTriggered,
    bossChaosRoll,
    bossChaosMultiplier,
  };
}

let uidCounter = 1;
export function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

const _shopPoolScratch: CharmDef[] = [];
const _shopPrefScratch: CharmDef[] = [];
const _shopOwnedSet = new Set<string>();
const _shopPickedSet = new Set<string>();

/** Shop displays 5 charms at once. Excludes exclusive Black Market items & enforces Lv2+ Rare, Lv4+ Epic, Lv6+ Legendary. */
export function rollShop(level: number, ownedCharms: OwnedCharm[]): ShopSlot[] {
  const cfg = getLevelConfig(level);
  _shopOwnedSet.clear();
  for (let i = 0; i < ownedCharms.length; i++) {
    _shopOwnedSet.add(ownedCharms[i].charmId);
  }

  _shopPickedSet.clear();
  const slots: ShopSlot[] = [];

  const legCut = cfg.odds.legendary;
  const epicCut = legCut + cfg.odds.epic;
  const rareCut = epicCut + cfg.odds.rare;
  const uncomCut = rareCut + cfg.odds.uncommon;

  for (let i = 0; i < 5; i++) {
    const rRoll = Math.random() * 100;
    let targetRarity: Rarity = 'common';

    if (cfg.odds.legendary > 0 && rRoll < legCut) {
      targetRarity = 'legendary';
    } else if (cfg.odds.epic > 0 && rRoll < epicCut) {
      targetRarity = 'epic';
    } else if (cfg.odds.rare > 0 && rRoll < rareCut) {
      targetRarity = 'rare';
    } else if (rRoll < uncomCut) {
      targetRarity = 'uncommon';
    } else {
      targetRarity = 'common';
    }

    const baseRarityPool = SHOPPABLE_BY_RARITY[targetRarity];
    _shopPoolScratch.length = 0;
    for (let j = 0; j < baseRarityPool.length; j++) {
      const c = baseRarityPool[j];
      if (!_shopPickedSet.has(c.id)) _shopPoolScratch.push(c);
    }
    if (_shopPoolScratch.length === 0) {
      for (let j = 0; j < SHOPPABLE_CHARMS.length; j++) {
        const c = SHOPPABLE_CHARMS[j];
        if (
          !_shopPickedSet.has(c.id) &&
          (cfg.odds.legendary > 0 || c.rarity !== 'legendary') &&
          (cfg.odds.epic > 0 || c.rarity !== 'epic') &&
          (cfg.odds.rare > 0 || c.rarity !== 'rare')
        ) {
          _shopPoolScratch.push(c);
        }
      }
    }

    _shopPrefScratch.length = 0;
    for (let j = 0; j < _shopPoolScratch.length; j++) {
      const c = _shopPoolScratch[j];
      if (c.consumable || !_shopOwnedSet.has(c.id)) _shopPrefScratch.push(c);
    }
    const usePref = _shopPrefScratch.length > 0 && Math.random() < 0.94;
    const finalArr = usePref ? _shopPrefScratch : _shopPoolScratch;
    const chosen = finalArr[Math.floor(Math.random() * finalArr.length)];
    _shopPickedSet.add(chosen.id);

    slots.push({
      uid: nextUid('shop'),
      charmId: chosen.id,
      sold: false,
    });
  }

  return slots;
}

export function rollAugmentChoices(
  deadlineCleared: number,
  ownedAugmentIds: string[]
): AugmentDef[] {
  const ownedSet = new Set(ownedAugmentIds);
  const targetTier: AugmentTier = getAugmentTierForDeadline(deadlineCleared);

  const primaryPool = AUGMENTS.filter(
    (a) => a.tier === targetTier && !ownedSet.has(a.id)
  );
  const secondaryPool = AUGMENTS.filter(
    (a) => a.tier !== targetTier && !ownedSet.has(a.id)
  );

  const chosen: AugmentDef[] = [];
  for (let i = 0; i < 3 && primaryPool.length > 0; i++) {
    const idx = Math.floor(Math.random() * primaryPool.length);
    chosen.push(primaryPool.splice(idx, 1)[0]);
  }
  while (chosen.length < 3 && secondaryPool.length > 0) {
    const idx = Math.floor(Math.random() * secondaryPool.length);
    chosen.push(secondaryPool.splice(idx, 1)[0]);
  }
  return chosen;
}

export function rollSingleReplacementAugment(
  deadlineCleared: number,
  ownedAugmentIds: string[],
  currentChoiceIds: string[]
): AugmentDef | null {
  const excluded = new Set([...ownedAugmentIds, ...currentChoiceIds]);
  const targetTier: AugmentTier = getAugmentTierForDeadline(deadlineCleared);

  const preferred = AUGMENTS.filter(
    (a) => a.tier === targetTier && !excluded.has(a.id)
  );
  const pool =
    preferred.length > 0
      ? preferred
      : AUGMENTS.filter((a) => !excluded.has(a.id));

  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function formatMoney(n: number): string {
  const rounded = Math.round(n);
  const abs = Math.abs(rounded);
  if (abs >= 1_000_000_000_000_000) {
    return `${(rounded / 1_000_000_000_000_000).toFixed(2)}Q`;
  }
  if (abs >= 1_000_000_000_000) {
    return `${(rounded / 1_000_000_000_000).toFixed(2)}T`;
  }
  if (abs >= 1_000_000_000) {
    return `${(rounded / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 10_000_000) {
    return `${(rounded / 1_000_000).toFixed(2)}M`;
  }
  return rounded.toLocaleString('vi-VN');
}

export function getMaxEnergyForCharm(charmId: string, bonusCharges: number): number {
  const def = CHARM_MAP[charmId];
  if (!def?.redButton) return 0;
  return def.redButton.maxEnergy + bonusCharges;
}
