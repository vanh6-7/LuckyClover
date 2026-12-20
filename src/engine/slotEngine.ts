import { AUGMENTS } from '../data/augments';
import { CHARMS, CHARM_MAP } from '../data/charms';
import { DEITIES } from '../data/deities';
import {
  getAugmentTierForDeadline,
  getBaseSixChance,
  getDeadlineConfig,
  getLevelConfig,
} from '../data/deadlines';
import { isLShapePattern, PATTERNS, PATTERN_EVAL_ORDER } from '../data/patterns';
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
  BeastState,
  BeastId,
  BeastSpinEvent,
  DragonEvolution,
  FrozenCell,
  ActiveBeastSkillFx,
} from '../types/game';

export interface ActiveRoundBuffs {
  symbolWeightBoost: Partial<Record<CoreSymbolId, number>>;
  symbolMultBonus: number;
  patternMultBonus: number;
  roundLuckBonus: number;
  nextSpinLuckBonus: number;
  blockAllSixesThisRound: boolean;
  doomsdayExtraCellsBonus: number;
  doomsdayForceMaxRoll: boolean;
  chronosPatternMultBonus: number;
  sylvanisFruitValueBonus: number;
  redButtonActivationsThisRound: number;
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
  currentRound: number;
  unlockedDeities?: TraitId[];
  hp: number;
  shield: number;
  beastState?: BeastState;
  ambushSuppressDiagToggle?: boolean;
}

export const INITIAL_MAX_HP = 100;
export const SIX_SIX_SIX_HP_DAMAGE = 13;

export function getSixSixSixHpDamage(
  deadline: number,
  hpDamageReduction = 0
): number {
  const sixHpDmg = SIX_SIX_SIX_HP_DAMAGE + Math.floor(deadline / 2);
  if (hpDamageReduction > 0) {
    return Math.max(
      1,
      Math.round(sixHpDmg * (1 - Math.min(0.75, hpDamageReduction)))
    );
  }
  return sixHpDmg;
}

export const BEAST_MAX_BASE_LEVEL = 10;
export const BEAST_DEITY_MAX_LEVEL = 20;
export const BEAST_XP_PER_LEVEL = 250;
export const BEAST_XP_GROWTH_MULT = 1.0;

export function createEmptyRoundBuffs(): ActiveRoundBuffs {
  return {
    symbolWeightBoost: {},
    symbolMultBonus: 0,
    patternMultBonus: 0,
    roundLuckBonus: 0,
    nextSpinLuckBonus: 0,
    blockAllSixesThisRound: false,
    doomsdayExtraCellsBonus: 0,
    doomsdayForceMaxRoll: false,
    chronosPatternMultBonus: 0,
    sylvanisFruitValueBonus: 0,
    redButtonActivationsThisRound: 0,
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
    smuggledMapSymbolPurchases: 0,
    smuggledMapPatternPurchases: 0,
    smuggledMapLuckPurchases: 0,
    anchorPurchases: 0,
    vaultPurchases: 0,
    traitBonusCounts: {},
  };
}

export function createEmptyContrabandWeapons(): ContrabandWeaponState {
  return {
    roundOverdriveActive: false,
    bossBreakerActive: false,
    silverBulletsActive: false,
  };
}

export function createEmptyBeastState(): BeastState {
  return {
    beastId: null,
    level: 1,
    xp: 0,
    totalEaten: 0,
    evoCounter: 0,
    evolved: false,
    dragonForm: null,
    permanentCloverBonus: 0,
    eatStatStacks: 0,
    tidalPool: 0,
    tidalStacks: 0,
  };
}

export function createBeastStateForId(id: BeastId): BeastState {
  return { ...createEmptyBeastState(), beastId: id };
}

export function isBeastCharmId(id: string): boolean {
  return id === 'beast_deer' || id === 'beast_cat' || id === 'beast_dragon';
}

export function getBeastDisplayName(state?: BeastState, fallbackId?: BeastId): string {
  const id = state?.beastId ?? fallbackId;
  if (!id) return 'Thần Thú';
  if (!state?.evolved) {
    return id === 'beast_deer' ? 'Hươu Con' : id === 'beast_cat' ? 'Mèo Máy' : 'Rồng Con';
  }
  if (id === 'beast_deer') return 'Bạch Lộc Trường Sinh';
  if (id === 'beast_cat') return 'Mèo Thần Tài';
  if (id === 'beast_dragon') {
    return state.dragonForm === 'water'
      ? 'Thủy Long Vương'
      : state.dragonForm === 'ice'
        ? 'Hàn Băng Long'
        : 'Viêm Ngục Long';
  }
  return 'Thần Thú';
}

export function getBeastIconKey(state?: BeastState, fallbackId?: BeastId): string {
  const id = state?.beastId ?? fallbackId;
  if (!id) return 'beast_deer';
  if (!state?.evolved) {
    return id;
  }
  if (id === 'beast_deer') return 'beast_deer_evo';
  if (id === 'beast_cat') return 'beast_cat_evo';
  if (id === 'beast_dragon') {
    return state.dragonForm === 'water'
      ? 'beast_dragon_water'
      : state.dragonForm === 'ice'
        ? 'beast_dragon_ice'
        : 'beast_dragon_fire';
  }
  return id;
}

export function applyDragonEvolution(state: BeastState, form: DragonEvolution): BeastState {
  return {
    ...state,
    evolved: true,
    dragonForm: form,
  };
}

export function getTidalReleaseMultiplier(stacks: number): number {
  if (stacks <= 0) return 0.75;
  if (stacks === 1) return 1.00;
  if (stacks === 2) return 1.18;
  if (stacks === 3) return 1.35;
  return Math.min(1.70, Math.round((1.35 + (stacks - 3) * 0.07) * 100) / 100);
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
  'aegis',
  'bloodfury',
  'four_horsemen',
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
    hp,
    shield,
    beastState,
    ambushSuppressDiagToggle = false,
  } = ctx;

  const unlockedDeitySet = new Set<TraitId>(unlockedDeities.slice(0, 1));

  // 1. Count unique charms per trait (TFT rule: duplicates don't double-count traits)
  const rawTraitCounts: Record<TraitId, number> = {
    orchard: 0, gilded: 0, geometer: 0, fortune: 0, clockwork: 0, tycoon: 0, cursed: 0,
    hex666: 0, scholar: 0, alchemist: 0, ambush: 0, harmony: 0, tribute: 0, contraband: 0,
    blessed: 0, doomsday_dice: 0, aegis: 0, bloodfury: 0, four_horsemen: 0, beast_tamer: 0,
    exorcist: 0, archfiend: 0, sovereign: 0,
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

  // Augment + Unique Sovereign bonus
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
    1,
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

  // Imperator-Ω (Sovereign Deity) applies strictly +1 to multi-tier traits with >= 4 unique charms
  if (unlockedDeitySet.has('sovereign')) {
    for (let i = 0; i < MULTI_TIER_TRAITS.length; i++) {
      const t = MULTI_TIER_TRAITS[i];
      if (rawTraitCounts[t] >= 4) {
        traitCounts[t] += 1;
      }
    }
  }

  // Each unlocked Deity grants +2 count (except Thanatos-IV grants +1, Feralis-Ω grants 0)
  for (const dId of unlockedDeitySet) {
    const dDef = DEITIES[dId];
    traitCounts[dId] = (traitCounts[dId] ?? 0) + (dDef.traitBonus ?? 2);
  }

  // Contraband Black Market permanent trait emblem (+1 count per purchase)
  if (blackMarketBuffs.traitBonusCounts) {
    for (const [tKey, bonus] of Object.entries(blackMarketBuffs.traitBonusCounts)) {
      if (bonus && bonus > 0) {
        const tId = tKey as TraitId;
        traitCounts[tId] = (traitCounts[tId] ?? 0) + bonus;
      }
    }
  }

  // Capstone Lock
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
    const deityBonus = unlockedDeitySet.has(trait.id) ? (DEITIES[trait.id].traitBonus ?? 2) : 0;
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

  const getTraitTier = (id: TraitId) => tierById[id] ?? -1;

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
    l_corner: PATTERNS.l_corner.baseValue,
    l_small: PATTERNS.l_small.baseValue,
    l_grand: PATTERNS.l_grand.baseValue,
  };

  const deadlineDebt = getDeadlineConfig(deadline).debt;
  let symbolMult = 1.0 + blackMarketBuffs.symbolMultBonus + tributeBonusSymMult;
  let patternMult = 1.0 + blackMarketBuffs.patternMultBonus + tributeBonusPatMult;
  let luck = 12 + blackMarketBuffs.luckBonus;
  let bonusSpinsPerRound = blackMarketBuffs.extraSpins;
  let xpCostDiscount = 0;
  let rerollDiscount = 0;
  
  let endOfRoundInterestRate = 0.015; // 1.5%
  let endOfRoundInterestCap = Math.max(10, Math.round(deadlineDebt * 0.03));
  let vaultCarryoverRatio = 0.20; // 20%
  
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
  let full666DamageImmunity = false;
  let sixPayoutPerSymbol = 0;
  let xpBonusPerDeadline = 0;
  let traitFinalBonus = blackMarketBuffs.finalMultBonus;
  let externalFinalMult = 1.0;
  let fortuneTier = 0;
  let fortuneCritChanceBonus = 0;
  let hasVoidBreakerAugment = false;

  let ambushLuckPerDry = 0;
  let ambushBurstPerDry = 0;
  let ambushSuppressHorS = false;
  let ambushCanSuppressDiag = false;
  let ambushSuppressDiag = false;
  let ambushDryFreeSpinChance = 0;
  let ambushKeepStreakRatio = 0;
  let clockworkRedButtonBonus = 0;
  let clockworkActiveRedButtonMult = 1.0;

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

  // New Mechanics (HP & Shield — maxShield is locked to 40% of maxHp after finalization)
  let maxHp = INITIAL_MAX_HP;
  let shieldPerDeadline = 0;
  let shieldPerRound = 0;
  let healOnPayoff = 0;
  let hpCostDiscount = 0;
  let hpDamageReduction = 0;

  let aegisTier = 0;
  let bloodfuryTier = 0;
  let aegisCurrentHpBonusSym = 0;
  let aegisCurrentHpBonusPat = 0;
  let bloodfuryMissingHpBonusSym = 0;
  let bloodfuryMissingHpBonusPat = 0;

  let fourHorsemenTier = 0;
  let fourHorsemenActive = false;
  let hasObsidianWarhorse = false;

  // Beast Tamer Stats
  let beastTamerActive = false;
  let beastDeityUncapped = false;
  let beastBonusSymMult = 0;
  let beastBonusPatMult = 0;
  let beastBonusLuck = 0;
  let beastXpBonusFlat = 0;
  let beastXpMult = 1.0;
  let beastSpitCoinsMult = 1.0;
  let beastSpitPercent = 0.04;
  let beastSpitLevelMult = 1.0;
  let beastPerEatSymScale = 0;
  let beastPerEatPatScale = 0;
  let beastPerLvSymScale = 0;
  let beastPerLvPatScale = 0;
  let beastPerLvLuckScale = 0;
  let beastOvercapLevels = 0;
  let beastOvercapFinalMult = 1.0;
  const beastMaxEatStacks = beastState?.beastId === 'beast_dragon' ? 160 : 800;

  // 3. Apply Active Trait Synergies (Perfectly synced with traits.ts text)
  
  const orchardTier = getTraitTier('orchard');
  if (orchardTier === 0) {
    symbolValues.lemon += 1.2; symbolValues.cherry += 1.2; symbolValues.clover += 1.2;
    symbolWeights.lemon += 2.4; symbolWeights.cherry += 2.4; symbolWeights.clover += 2.4;
    symbolMult += 0.42; patternMult += 0.34;
  } else if (orchardTier === 1) {
    symbolValues.lemon += 2; symbolValues.cherry += 2; symbolValues.clover += 2;
    symbolWeights.lemon += 4; symbolWeights.cherry += 4; symbolWeights.clover += 4;
    symbolMult += 2.2; patternMult += 1.8; luck += 10;
  } else if (orchardTier === 2) {
    symbolValues.lemon += 4; symbolValues.cherry += 4; symbolValues.clover += 4;
    symbolWeights.lemon += 6; symbolWeights.cherry += 6; symbolWeights.clover += 6;
    symbolMult += 7.5; patternMult += 6.0; luck += 22; traitFinalBonus += 0.85;
  } else if (orchardTier === 3) {
    symbolValues.lemon += 9; symbolValues.cherry += 9; symbolValues.clover += 9;
    symbolWeights.lemon += 8; symbolWeights.cherry += 8; symbolWeights.clover += 8;
    symbolMult += 18.0; patternMult += 14.4; luck += 36; traitFinalBonus += 2.0;
  } else if (orchardTier === 4) {
    symbolValues.lemon += 14; symbolValues.cherry += 14; symbolValues.clover += 14;
    symbolWeights.lemon += 11; symbolWeights.cherry += 11; symbolWeights.clover += 11;
    symbolMult += 32.0; patternMult += 25.6; luck += 52; traitFinalBonus += 3.6;
  } else if (orchardTier === 5) {
    symbolValues.lemon += 21; symbolValues.cherry += 21; symbolValues.clover += 21;
    symbolWeights.lemon += 16; symbolWeights.cherry += 16; symbolWeights.clover += 16;
    symbolMult += 54.0; patternMult += 43.2; luck += 72; traitFinalBonus += 6.0;
  } else if (orchardTier >= 6) {
    symbolValues.lemon += 32; symbolValues.cherry += 32; symbolValues.clover += 32;
    symbolWeights.lemon += 22; symbolWeights.cherry += 22; symbolWeights.clover += 22;
    symbolMult += 88.0; patternMult += 70.4; luck += 95; traitFinalBonus += 12.0;
  }

  const gildedTier = getTraitTier('gilded');
  if (gildedTier === 0) {
    symbolValues.bell += 2.5; symbolValues.diamond += 2.5; symbolValues.chest += 2.5; symbolValues.seven += 2.5;
    symbolWeights.bell += 3; symbolWeights.diamond += 3; symbolWeights.chest += 3; symbolWeights.seven += 3;
    symbolMult += 0.81; patternMult += 0.65;
  } else if (gildedTier === 1) {
    symbolValues.bell += 5; symbolValues.diamond += 5; symbolValues.chest += 5; symbolValues.seven += 5;
    symbolWeights.bell += 5; symbolWeights.diamond += 5; symbolWeights.chest += 5; symbolWeights.seven += 5;
    symbolMult += 3.75; patternMult += 3.0; luck += 15;
  } else if (gildedTier === 2) {
    symbolValues.bell += 8; symbolValues.diamond += 8; symbolValues.chest += 8; symbolValues.seven += 8;
    symbolWeights.bell += 6; symbolWeights.diamond += 7; symbolWeights.chest += 8; symbolWeights.seven += 10;
    symbolMult += 8.8; patternMult += 7.0; luck += 24; traitFinalBonus += 0.9;
  } else if (gildedTier === 3) {
    symbolValues.bell += 15; symbolValues.diamond += 15; symbolValues.chest += 15; symbolValues.seven += 15;
    symbolWeights.bell += 8; symbolWeights.diamond += 9; symbolWeights.chest += 11; symbolWeights.seven += 13;
    symbolMult += 18.0; patternMult += 14.4; luck += 38; traitFinalBonus += 2.1;
  } else if (gildedTier === 4) {
    symbolValues.bell += 18; symbolValues.diamond += 18; symbolValues.chest += 18; symbolValues.seven += 18;
    symbolWeights.bell += 11; symbolWeights.diamond += 13; symbolWeights.chest += 15; symbolWeights.seven += 17;
    symbolMult += 32.0; patternMult += 25.6; luck += 54; traitFinalBonus += 3.8;
  } else if (gildedTier === 5) {
    symbolValues.bell += 26; symbolValues.diamond += 26; symbolValues.chest += 26; symbolValues.seven += 26;
    symbolWeights.bell += 14; symbolWeights.diamond += 16; symbolWeights.chest += 19; symbolWeights.seven += 22;
    symbolMult += 52.0; patternMult += 41.6; luck += 74; traitFinalBonus += 6.2;
  } else if (gildedTier >= 6) {
    symbolValues.bell += 38; symbolValues.diamond += 38; symbolValues.chest += 38; symbolValues.seven += 38;
    symbolWeights.bell += 18; symbolWeights.diamond += 21; symbolWeights.chest += 24; symbolWeights.seven += 28;
    symbolMult += 92.0; patternMult += 73.6; luck += 100; traitFinalBonus += 13.5;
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
    symbolMult += 0.55; patternMult += 0.85;
    patternValues.hor_s += 0.3; patternValues.diag += 0.6; patternValues.vert += 0.6;
  } else if (geometerTier === 1) {
    symbolMult += 2.6; patternMult += 4.0; luck += 14; addAllBigPatterns(2.5);
  } else if (geometerTier === 2) {
    symbolMult += 7.5; patternMult += 10.5; luck += 26; addAllBigPatterns(6.5); traitFinalBonus += 0.9;
  } else if (geometerTier === 3) {
    symbolMult += 13.5; patternMult += 18.0; luck += 38; addAllBigPatterns(12.0); traitFinalBonus += 1.7;
  } else if (geometerTier === 4) {
    symbolMult += 23.0; patternMult += 30.0; luck += 52; addAllBigPatterns(16.0); traitFinalBonus += 3.0;
  } else if (geometerTier === 5) {
    symbolMult += 36.0; patternMult += 46.0; luck += 68; addAllBigPatterns(24.0); traitFinalBonus += 4.5;
  } else if (geometerTier >= 6) {
    symbolMult += 48.0; patternMult += 60.0; luck += 84; addAllBigPatterns(34.0); traitFinalBonus += 7.8;
  }

  const fortuneTierIdx = getTraitTier('fortune');
  if (fortuneTierIdx === 0) {
    fortuneTier = 1; luck += 10; symbolMult += 0.5; patternMult += 0.4; extraTicketOnBigPatternChance += 0.06;
  } else if (fortuneTierIdx === 1) {
    fortuneTier = 2; luck += 20; symbolMult += 2.6; patternMult += 2.1; extraTicketOnBigPatternChance += 0.12;
  } else if (fortuneTierIdx === 2) {
    fortuneTier = 3; luck += 34; symbolMult += 7.5; patternMult += 6.0;
    symbolWeights.clover += 2; symbolWeights.diamond += 2; symbolWeights.seven += 3;
    extraTicketOnBigPatternChance += 0.20; traitFinalBonus += 0.85;
  } else if (fortuneTierIdx === 3) {
    fortuneTier = 4; luck += 52; symbolMult += 18.0; patternMult += 14.4;
    symbolWeights.clover += 3; symbolWeights.diamond += 3; symbolWeights.seven += 4;
    extraTicketOnBigPatternChance += 0.28; traitFinalBonus += 2.1;
  } else if (fortuneTierIdx === 4) {
    fortuneTier = 5; luck += 72; symbolMult += 36.0; patternMult += 28.8;
    symbolWeights.clover += 5; symbolWeights.diamond += 5; symbolWeights.seven += 6;
    extraTicketOnBigPatternChance += 0.36; traitFinalBonus += 4.2;
  } else if (fortuneTierIdx === 5) {
    fortuneTier = 6; luck += 100; symbolMult += 64.0; patternMult += 51.2;
    symbolWeights.clover += 7; symbolWeights.diamond += 7; symbolWeights.seven += 9;
    extraTicketOnBigPatternChance += 0.42; traitFinalBonus += 7.4;
  } else if (fortuneTierIdx >= 6) {
    fortuneTier = 7; luck += 135; symbolMult += 124.0; patternMult += 99.2;
    symbolWeights.clover += 10; symbolWeights.diamond += 10; symbolWeights.seven += 12;
    extraTicketOnBigPatternChance += 0.45; traitFinalBonus += 17.5;
  }

  const clockworkTier = getTraitTier('clockwork');
  if (clockworkTier === 0) {
    bonusSpinsPerRound += 1; redButtonBonusCharges += 1; symbolMult += 0.46; patternMult += 0.36;
  } else if (clockworkTier === 1) {
    bonusSpinsPerRound += 2; redButtonBonusCharges += 2; clockworkRedButtonBonus = 0.16; symbolMult += 3.20; patternMult += 2.56; luck += 14;
  } else if (clockworkTier === 2) {
    bonusSpinsPerRound += 3; redButtonBonusCharges += 2; clockworkRedButtonBonus = 0.28; symbolMult += 11.5; patternMult += 9.20; luck += 28; traitFinalBonus += 1.60;
  } else if (clockworkTier === 3) {
    bonusSpinsPerRound += 4; redButtonBonusCharges += 3; clockworkRedButtonBonus = 0.40; symbolMult += 26.0; patternMult += 20.8; luck += 46; traitFinalBonus += 3.80;
  } else if (clockworkTier === 4) {
    bonusSpinsPerRound += 6; redButtonBonusCharges += 4; clockworkRedButtonBonus = 0.55; symbolMult += 48.0; patternMult += 38.4; luck += 68; traitFinalBonus += 7.20;
  } else if (clockworkTier >= 5) {
    bonusSpinsPerRound += 8; redButtonBonusCharges += 5; clockworkRedButtonBonus = 0.65; symbolMult += 82.0; patternMult += 65.6; luck += 90; traitFinalBonus += 11.5;
  }
  if (clockworkRedButtonBonus > 0 && roundBuffs.redButtonActivationsThisRound > 0) {
    clockworkActiveRedButtonMult =
      Math.round((1 + clockworkRedButtonBonus * roundBuffs.redButtonActivationsThisRound) * 100) / 100;
    externalFinalMult *= clockworkActiveRedButtonMult;
  }

  const tycoonTier = getTraitTier('tycoon');
  if (tycoonTier === 0) {
    endOfRoundInterestRate += 0.025;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 400, Math.round(deadlineDebt * 0.02));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.20);
    rerollDiscount += 0.06;
    symbolMult += 0.70;
    patternMult += 0.56;
  } else if (tycoonTier === 1) {
    endOfRoundInterestRate += 0.045;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 1400, Math.round(deadlineDebt * 0.032));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.26);
    xpCostDiscount += 0.12;
    rerollDiscount += 0.12;
    extraEarlyPayoffTickets += 1;
    symbolMult += 3.5;
    patternMult += 2.8;
    luck += 12;
  } else if (tycoonTier === 2) {
    endOfRoundInterestRate += 0.07;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 5000, Math.round(deadlineDebt * 0.045));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.36);
    xpCostDiscount += 0.18;
    rerollDiscount += 0.18;
    extraEarlyPayoffTickets += 2;
    symbolMult += 12.5;
    patternMult += 10.0;
    luck += 26;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 2;
    }
    traitFinalBonus += 1.2;
  } else if (tycoonTier === 3) {
    endOfRoundInterestRate += 0.10;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 16000, Math.round(deadlineDebt * 0.06));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.46);
    xpCostDiscount += 0.24;
    rerollDiscount += 0.24;
    extraEarlyPayoffTickets += 3;
    symbolMult += 26.0;
    patternMult += 20.8;
    luck += 44;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 5;
    }
    traitFinalBonus += 2.6;
  } else if (tycoonTier === 4) {
    endOfRoundInterestRate += 0.13;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 48000, Math.round(deadlineDebt * 0.075));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.48);
    xpCostDiscount += 0.30;
    rerollDiscount += 0.30;
    extraEarlyPayoffTickets += 3;
    symbolMult += 42.0;
    patternMult += 33.6;
    luck += 62;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 8;
    }
    traitFinalBonus += 4.2;
  } else if (tycoonTier >= 5) {
    endOfRoundInterestRate += 0.16;
    endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 120000, Math.round(deadlineDebt * 0.09));
    vaultCarryoverRatio = Math.max(vaultCarryoverRatio, 0.50);
    xpCostDiscount += 0.35;
    rerollDiscount += 0.35;
    extraEarlyPayoffTickets += 4;
    symbolMult += 58.0;
    patternMult += 46.4;
    luck += 80;
    for (let i = 0; i < SYMBOL_LIST.length; i++) {
      symbolValues[SYMBOL_LIST[i].id] += 8;
    }
    traitFinalBonus += 6.5;
  }

  const cursedTier = getTraitTier('cursed');
  if (cursedTier === 0) {
    symbolMult += 1.40; patternMult += 1.12; spinTaxRate += 0.08;
  } else if (cursedTier === 1) {
    symbolMult += 5.50; patternMult += 4.40; luck += 18; spinTaxRate += 0.12;
  } else if (cursedTier === 2) {
    symbolMult += 15.5; patternMult += 12.4; luck += 34; spinTaxRate += 0.16; traitFinalBonus += 1.8;
  } else if (cursedTier === 3) {
    symbolMult += 38.0; patternMult += 30.4; luck += 56; spinTaxRate += 0.22; traitFinalBonus += 4.0;
  } else if (cursedTier === 4) {
    symbolMult += 74.0; patternMult += 59.2; luck += 86; spinTaxRate += 0.26; hpDamageReduction += 0.35; traitFinalBonus += 8.6;
  } else if (cursedTier >= 5) {
    symbolMult += 136.0; patternMult += 108.8; luck += 116; spinTaxRate += 0.32; hpDamageReduction += 0.55; traitFinalBonus += 18.2;
  }

  const hex666Tier = getTraitTier('hex666');
  if (hex666Tier === 0) {
    symbolMult += 2.2 + Math.min(80, sixSeenTotal) * 0.08;
    patternMult += 1.76;
    luck += 12;
    sixWipeReduction += 0.55;
    sixPayoutPerSymbol += Math.max(25, Math.round(deadlineDebt * 0.002));
  } else if (hex666Tier === 1) {
    if (deadline >= 10) sixChancePercent += 2.0;
    symbolMult += 7.5 + Math.min(80, sixSeenTotal) * 0.18;
    patternMult += 6.0 + Math.min(80, sixSeenTotal) * 0.14;
    luck += 26;
    sixWipeReduction += 0.85;
    sixPayoutPerSymbol += Math.max(60, Math.round(deadlineDebt * 0.005));
    traitFinalBonus += 1.0;
  } else if (hex666Tier === 2) {
    if (deadline >= 10) sixChancePercent += 3.0;
    symbolMult += 18.0 + Math.min(80, sixSeenTotal) * 0.26;
    patternMult += 14.4 + Math.min(80, sixSeenTotal) * 0.21;
    luck += 42;
    reverse666 = true;
    full666DamageImmunity = true;
    sixPayoutPerSymbol += Math.max(140, Math.round(deadlineDebt * 0.01));
    traitFinalBonus += 2.0;
  } else if (hex666Tier === 3) {
    if (deadline >= 10) sixChancePercent += 4.2;
    symbolMult += 34.0 + Math.min(80, sixSeenTotal) * 0.36;
    patternMult += 27.2 + Math.min(80, sixSeenTotal) * 0.29;
    luck += 60;
    reverse666 = true;
    full666DamageImmunity = true;
    sixPayoutPerSymbol += Math.max(280, Math.round(deadlineDebt * 0.016));
    traitFinalBonus += 3.8;
  } else if (hex666Tier === 4) {
    if (deadline >= 10) sixChancePercent += 5.5;
    symbolMult += 44.0 + Math.min(80, sixSeenTotal) * 0.38;
    patternMult += 35.2 + Math.min(80, sixSeenTotal) * 0.30;
    luck += 68;
    reverse666 = true;
    full666DamageImmunity = true;
    sixPayoutPerSymbol += Math.max(500, Math.round(deadlineDebt * 0.020));
    traitFinalBonus += 4.8;
  } else if (hex666Tier >= 5) {
    if (deadline >= 10) sixChancePercent += 7.0;
    symbolMult += 62.0 + Math.min(80, sixSeenTotal) * 0.45;
    patternMult += 49.6 + Math.min(80, sixSeenTotal) * 0.36;
    luck += 84;
    reverse666 = true;
    full666DamageImmunity = true;
    sixPayoutPerSymbol += Math.max(900, Math.round(deadlineDebt * 0.025));
    traitFinalBonus += 7.8;
  }

  const scholarTier = getTraitTier('scholar');
  if (scholarTier === 0) {
    xpCostDiscount += 0.12; xpBonusPerDeadline += 2;
    symbolMult += 1.0 + level * 0.16; patternMult += 0.8 + level * 0.12;
  } else if (scholarTier === 1) {
    xpCostDiscount += 0.24; xpBonusPerDeadline += 3;
    symbolMult += 4.0 + level * 0.45; patternMult += 3.2 + level * 0.36; luck += level * 1.5;
  } else if (scholarTier === 2) {
    xpCostDiscount += 0.38; xpBonusPerDeadline += 6;
    symbolMult += 14.0 + level * 1.15; patternMult += 11.2 + level * 0.92; luck += level * 2.8; traitFinalBonus += 2.2;
  } else if (scholarTier === 3) {
    xpCostDiscount += 0.48; xpBonusPerDeadline += 9;
    symbolMult += 26.0 + level * 1.70; patternMult += 20.8 + level * 1.36; luck += level * 3.8; traitFinalBonus += 4.6;
  } else if (scholarTier >= 4) {
    xpCostDiscount += 0.60; xpBonusPerDeadline += 14;
    symbolMult += 62.0 + level * 3.40; patternMult += 49.6 + level * 2.72; luck += level * 5.6; traitFinalBonus += 13.4;
  }

  const alchemistTier = getTraitTier('alchemist');
  if (alchemistTier === 0) {
    symbolMult += 0.8 + augmentIds.length * 0.30; patternMult += 0.64 + augmentIds.length * 0.24;
  } else if (alchemistTier === 1) {
    symbolMult += 3.0 + augmentIds.length * 0.75; patternMult += 2.4 + augmentIds.length * 0.60; luck += 6 + augmentIds.length * 2;
  } else if (alchemistTier === 2) {
    symbolMult += 8.5 + augmentIds.length * 1.35; patternMult += 6.8 + augmentIds.length * 1.08; luck += 14 + augmentIds.length * 3;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 3; }
    traitFinalBonus += 1.4;
  } else if (alchemistTier === 3) {
    symbolMult += 17.0 + augmentIds.length * 2.20; patternMult += 13.6 + augmentIds.length * 1.76; luck += 23 + augmentIds.length * 3.6;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 6; }
    traitFinalBonus += 3.0;
  } else if (alchemistTier === 4) {
    symbolMult += 27.0 + augmentIds.length * 3.20; patternMult += 21.6 + augmentIds.length * 2.56; luck += 34 + augmentIds.length * 4.0;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 10; }
    traitFinalBonus += 5.0;
  } else if (alchemistTier >= 5) {
    symbolMult += 36.0 + augmentIds.length * 3.70; patternMult += 28.8 + augmentIds.length * 2.96; luck += 44 + augmentIds.length * 4.2;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 15; }
    traitFinalBonus += 8.4;
  }

  const ambushTier = getTraitTier('ambush');
  if (ambushTier === 0) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 8;
    ambushBurstPerDry += 0.45;
    symbolMult += 0.8;
    patternMult += 0.64;
  } else if (ambushTier === 1) {
    ambushSuppressHorS = true;
    ambushLuckPerDry += 14;
    ambushBurstPerDry += 0.90;
    ambushDryFreeSpinChance += 0.24;
    symbolMult += 4.0;
    patternMult += 3.2;
  } else if (ambushTier === 2) {
    ambushSuppressHorS = true;
    ambushCanSuppressDiag = true;
    ambushSuppressDiag = ambushSuppressDiagToggle;
    ambushLuckPerDry += 22;
    ambushBurstPerDry += 1.50;
    ambushDryFreeSpinChance += 0.35;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.45);
    symbolMult += 13.0;
    patternMult += 10.4;
    traitFinalBonus += 1.6;
  } else if (ambushTier === 3) {
    ambushSuppressHorS = true;
    ambushCanSuppressDiag = true;
    ambushSuppressDiag = ambushSuppressDiagToggle;
    ambushLuckPerDry += 32;
    ambushBurstPerDry += 2.10;
    ambushDryFreeSpinChance += 0.45;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.45);
    symbolMult += 28.0;
    patternMult += 22.4;
    traitFinalBonus += 4.0;
  } else if (ambushTier >= 4) {
    ambushSuppressHorS = true;
    ambushCanSuppressDiag = true;
    ambushSuppressDiag = ambushSuppressDiagToggle;
    ambushLuckPerDry += 44;
    ambushBurstPerDry += 2.75;
    ambushDryFreeSpinChance += 0.52;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.50);
    symbolMult += 56.0;
    patternMult += 44.8;
    traitFinalBonus += 8.0;
  }

  const harmonyTier = getTraitTier('harmony');
  const harmonyCappedTraits = Math.min(7, activeTraitCount);
  if (harmonyTier === 0) {
    symbolMult += 0.60 + harmonyCappedTraits * 0.40;
    patternMult += 0.48 + harmonyCappedTraits * 0.32;
    luck += harmonyCappedTraits * 2;
  } else if (harmonyTier === 1) {
    symbolMult += 2.50 + harmonyCappedTraits * 0.90;
    patternMult += 2.00 + harmonyCappedTraits * 0.72;
    luck += harmonyCappedTraits * 3;
  } else if (harmonyTier === 2) {
    symbolMult += 7.00 + harmonyCappedTraits * 1.70;
    patternMult += 5.60 + harmonyCappedTraits * 1.36;
    luck += harmonyCappedTraits * 4;
    traitFinalBonus += 0.70 + harmonyCappedTraits * 0.12;
  } else if (harmonyTier === 3) {
    symbolMult += 18.0 + harmonyCappedTraits * 3.60;
    patternMult += 14.4 + harmonyCappedTraits * 2.88;
    luck += harmonyCappedTraits * 5;
    traitFinalBonus += 2.40 + harmonyCappedTraits * 0.30;
  } else if (harmonyTier === 4) {
    symbolMult += 28.0 + harmonyCappedTraits * 5.20;
    patternMult += 22.4 + harmonyCappedTraits * 4.16;
    luck += harmonyCappedTraits * 6;
    traitFinalBonus += 5.00 + harmonyCappedTraits * 0.45;
  } else if (harmonyTier >= 5) {
    symbolMult += 45.0 + harmonyCappedTraits * 7.00;
    patternMult += 36.0 + harmonyCappedTraits * 5.60;
    luck += harmonyCappedTraits * 8;
    traitFinalBonus += 9.20 + harmonyCappedTraits * 0.65;
  }

  const tributeTierIdx = getTraitTier('tribute');
  // At Capstone or with Caishen-Vault deity, the aura limit expands to 14 stacks, otherwise 6
  const tributeHoardMax =
    tributeTierIdx >= 4 || unlockedDeitySet.has('tribute') ? 14 : 6;
  const hoardStacks = Math.min(
    tributeHoardMax,
    Math.floor(Math.max(0, tributePoints) / 100)
  );
  let tributeHoardLuckBonus = 0;
  if (tributeTierIdx === 0) {
    tributeTier = 1; tributePointMultiplier = 1.08; tributeStreakBonusRate = 0.08;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.10 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.08 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks;
    symbolMult += 0.4 + tributeHoardSymBonus; patternMult += 0.32 + tributeHoardPatBonus; luck += tributeHoardLuckBonus;
  } else if (tributeTierIdx === 1) {
    tributeTier = 2; tributePointMultiplier = 1.37; tributeStreakBonusRate = 0.10;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.22 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.18 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks;
    symbolMult += 2.6 + tributeHoardSymBonus; patternMult += 2.08 + tributeHoardPatBonus; luck += 10 + tributeHoardLuckBonus;
  } else if (tributeTierIdx === 2) {
    tributeTier = 3; tributePointMultiplier = 1.77; tributeStreakBonusRate = 0.13;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.40 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.32 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks * 2;
    symbolMult += 9.5 + tributeHoardSymBonus; patternMult += 7.6 + tributeHoardPatBonus; luck += 22 + tributeHoardLuckBonus;
    traitFinalBonus += 0.85;
    if (tributePoints >= 450) traitFinalBonus += 1.15;
  } else if (tributeTierIdx === 3) {
    tributeTier = 4; tributePointMultiplier = 2.29; tributeStreakBonusRate = 0.16;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.80 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.64 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks * 3;
    symbolMult += 32.0 + tributeHoardSymBonus; patternMult += 25.6 + tributeHoardPatBonus; luck += 44 + tributeHoardLuckBonus;
    traitFinalBonus += 4.4;
  } else if (tributeTierIdx >= 4) {
    tributeTier = 5; tributePointMultiplier = 3.00; tributeStreakBonusRate = 0.20;
    tributeHoardSymBonus = Math.round(hoardStacks * 1.25 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 1.00 * 100) / 100;
    tributeHoardLuckBonus = hoardStacks * 4;
    symbolMult += 76.0 + tributeHoardSymBonus; patternMult += 60.8 + tributeHoardPatBonus; luck += 76 + tributeHoardLuckBonus;
    traitFinalBonus += 11.2;
  }
  if (tributeTier > 0 && tributeStreak > 0) {
    const cappedStreak = Math.min(5, tributeStreak);
    tributePointMultiplier += cappedStreak * tributeStreakBonusRate;
  }

  const contrabandTierIdx = getTraitTier('contraband');
  if (contrabandTierIdx === 0) {
    contrabandTier = 1; symbolMult += 0.6; patternMult += 0.48;
    contrabandPerWinTokens += 1; contrabandPerBigPatternTokens += 1; contrabandEndRoundTokens += 3;
    contrabandBossKillTokens += 8; contrabandEarlyPayoffTokens += 6;
  } else if (contrabandTierIdx === 1) {
    contrabandTier = 2; contrabandDiscount += 0.1; symbolMult += 3.2; patternMult += 2.56; luck += 12;
    contrabandPerWinTokens += 2; contrabandPerBigPatternTokens += 2; contrabandEndRoundTokens += 5;
    contrabandBossKillTokens += 14; contrabandEarlyPayoffTokens += 12;
  } else if (contrabandTierIdx === 2) {
    contrabandTier = 3; contrabandDiscount += 0.2; symbolMult += 10.5; patternMult += 8.4; luck += 24; traitFinalBonus += 1.3;
    contrabandPerWinTokens += 3; contrabandPerBigPatternTokens += 4; contrabandEndRoundTokens += 8;
    contrabandBossKillTokens += 22; contrabandEarlyPayoffTokens += 20;
  } else if (contrabandTierIdx === 3) {
    contrabandTier = 4; contrabandDiscount += 0.3; symbolMult += 21.0; patternMult += 16.8; luck += 36; traitFinalBonus += 2.5;
    contrabandPerWinTokens += 5; contrabandPerBigPatternTokens += 6; contrabandEndRoundTokens += 14;
    contrabandBossKillTokens += 34; contrabandEarlyPayoffTokens += 30;
  } else if (contrabandTierIdx >= 4) {
    contrabandTier = 5; contrabandDiscount += 0.40; symbolMult += 54.0; patternMult += 43.2; luck += 68; traitFinalBonus += 6.8;
    contrabandPerWinTokens += 7; contrabandPerBigPatternTokens += 9; contrabandEndRoundTokens += 20;
    contrabandBossKillTokens += 48; contrabandEarlyPayoffTokens += 40;
  }

  const blessedTierIdx = getTraitTier('blessed');
  if (blessedTierIdx === 0) {
    blessedTier = 1; symbolWeights[blessedSymbol] += 3; symbolValues[blessedSymbol] += 1; symbolMult += 0.35; patternMult += 0.28;
  } else if (blessedTierIdx === 1) {
    blessedTier = 2; symbolWeights[blessedSymbol] += 4; symbolValues[blessedSymbol] += 2; symbolMult += 1.30; patternMult += 1.04;
  } else if (blessedTierIdx === 2) {
    blessedTier = 3; symbolWeights[blessedSymbol] += 6; symbolValues[blessedSymbol] += 3; symbolMult += 3.50; patternMult += 2.80; luck += 12;
  } else if (blessedTierIdx === 3) {
    blessedTier = 4; symbolWeights[blessedSymbol] += 7; symbolValues[blessedSymbol] += 4; symbolMult += 7.50; patternMult += 6.00; luck += 20; traitFinalBonus += 1.0;
  } else if (blessedTierIdx === 4) {
    blessedTier = 5; symbolWeights[blessedSymbol] += 10; symbolValues[blessedSymbol] += 6; symbolMult += 14.5; patternMult += 11.6; luck += 30; traitFinalBonus += 2.0;
  } else if (blessedTierIdx === 5) {
    blessedTier = 6; symbolWeights[blessedSymbol] += 11; symbolValues[blessedSymbol] += 7; symbolMult += 19.5; patternMult += 15.6; luck += 36; traitFinalBonus += 2.45;
  } else if (blessedTierIdx === 6) {
    blessedTier = 7; symbolWeights[blessedSymbol] += 12; symbolValues[blessedSymbol] += 8; symbolMult += 25.5; patternMult += 20.4; luck += 44; traitFinalBonus += 3.0;
  } else if (blessedTierIdx === 7) {
    blessedTier = 8; symbolWeights[blessedSymbol] += 14; symbolValues[blessedSymbol] += 9; symbolMult += 33.0; patternMult += 26.4; luck += 52; traitFinalBonus += 3.7;
  } else if (blessedTierIdx >= 8) {
    blessedTier = 9; symbolWeights[blessedSymbol] += 18; symbolValues[blessedSymbol] += 12; symbolMult += 58.0; patternMult += 46.4; luck += 75; traitFinalBonus += 6.4;
  }

  const doomsdayTierIdx = getTraitTier('doomsday_dice');
  if (doomsdayTierIdx === 0) {
    doomsdayDiceTier = 1; doomsdayDiceCount = 1; symbolMult += 0.70; patternMult += 0.55; luck += 6; patternValues.jackpot += 6.0;
  } else if (doomsdayTierIdx === 1) {
    doomsdayDiceTier = 2; doomsdayDiceCount = 1; doomsdayExtraCells += 1; symbolMult += 2.8; patternMult += 2.2; luck += 14; traitFinalBonus += 0.35; patternValues.jackpot += 12.0; doomsdayJackpotBonus += 0.18;
  } else if (doomsdayTierIdx === 2) {
    doomsdayDiceTier = 3; doomsdayDiceCount = 2; symbolMult += 6.2; patternMult += 5.0; luck += 18; traitFinalBonus += 0.75; patternValues.jackpot += 14.0; doomsdayJackpotBonus += 0.18;
  } else if (doomsdayTierIdx >= 3) {
    doomsdayDiceTier = 4; doomsdayDiceCount = 2; doomsdayMinFace = Math.max(doomsdayMinFace, 2); symbolMult += 17.5; patternMult += 14.0; luck += 32; traitFinalBonus += 2.6; patternValues.jackpot += 16.0; doomsdayJackpotBonus += 0.16;
  }

  // Deferred per-10-HP scaling accumulators (resolved AFTER all maxHp modifiers finish)
  let aegisCharmSymPer10 = 0;
  let aegisCharmPatPer10 = 0;
  let bfCharmSymPer10 = 0;
  let bfCharmPatPer10 = 0;
  let bfAugLuckPer10 = 0;
  let hasMartyrDice = false;
  let hasHeartOfCrimsonAbyss = false;
  let hasGoldBerserkerPact = false;
  let hasPrismaticCrimsonAscension = false;

  const aegisTierIdx = getTraitTier('aegis');
  if (aegisTierIdx >= 0) {
    aegisTier = aegisTierIdx + 1;
    let baseMaxHp = 0;
    if (aegisTierIdx === 0) {
      shieldPerDeadline += 5; shieldPerRound += 1; luck += 6;
    } else if (aegisTierIdx === 1) {
      baseMaxHp += 10; shieldPerDeadline += 9; shieldPerRound += 2;
    } else if (aegisTierIdx === 2) {
      baseMaxHp += 20; shieldPerDeadline += 14; shieldPerRound += 3; traitFinalBonus += 1.2;
    } else if (aegisTierIdx === 3) {
      baseMaxHp += 32; shieldPerDeadline += 20; shieldPerRound += 4; traitFinalBonus += 4.8;
    } else {
      baseMaxHp += 50; shieldPerDeadline += 28; shieldPerRound += 6; hpDamageReduction += 0.15; traitFinalBonus += 9.4;
    }
    maxHp += baseMaxHp;
  }

  const bloodfuryTierIdx = getTraitTier('bloodfury');
  if (bloodfuryTierIdx >= 0) {
    bloodfuryTier = bloodfuryTierIdx + 1;
    if (bloodfuryTierIdx === 0) {
      maxHp += 16;
      symbolMult += 0.25;
    } else if (bloodfuryTierIdx === 1) {
      maxHp += 24;
    } else if (bloodfuryTierIdx === 2) {
      maxHp += 36;
      traitFinalBonus += 1.45;
    } else if (bloodfuryTierIdx === 3) {
      maxHp += 52;
      traitFinalBonus += 4.20;
    } else if (bloodfuryTierIdx >= 4) {
      maxHp += 70;
      traitFinalBonus += 10.4;
    }
  }

  const horsemenTier = getTraitTier('four_horsemen');
  if (horsemenTier >= 0) {
    fourHorsemenTier = horsemenTier + 1;
    fourHorsemenActive = true;
    if (horsemenTier === 0) {
      symbolMult += 0.21; patternMult += 0.28; luck += 3;
    } else if (horsemenTier === 1) {
      patternValues.l_corner += 1.2; patternValues.l_small += 2.4; patternValues.l_grand += 5.0;
      symbolMult += 2.2; patternMult += 2.4; luck += 13; bonusSpinsPerRound += 1;
    } else if (horsemenTier === 2) {
      patternValues.l_corner += 0.9; patternValues.l_small += 2.0; patternValues.l_grand += 3.8;
      symbolMult += 5.5; patternMult += 5.5; luck += 20; bonusSpinsPerRound += 1; traitFinalBonus += 1.0;
    } else {
      patternValues.l_corner += 1.1; patternValues.l_small += 2.6; patternValues.l_grand += 4.8;
      symbolMult += 11.0; patternMult += 10.0; luck += 28; bonusSpinsPerRound += 1; traitFinalBonus += 1.5;
    }
  }

  if (getTraitTier('beast_tamer') >= 0) {
    beastTamerActive = true;
    if (beastState?.beastId === 'beast_dragon') {
      beastPerEatSymScale += 0.028;
      beastPerEatPatScale += 0.022;
      beastPerLvSymScale += 0.12;
      beastPerLvPatScale += 0.10;
      beastPerLvLuckScale += 1;
    } else {
      beastPerEatSymScale += 0.003;
      beastPerEatPatScale += 0.002;
      beastPerLvSymScale += 0.25;
      beastPerLvPatScale += 0.20;
      beastPerLvLuckScale += 2;
    }
  }

  const exorcistTier = getTraitTier('exorcist');
  if (exorcistTier === 0) {
    sixNonBlockProb *= 1 - 0.25;
    symbolMult += Math.min(60, sixBlockedTotal) * 0.04;
  } else if (exorcistTier >= 1) {
    sixNonBlockProb *= 1 - 0.50;
    symbolMult += 36.0 + Math.min(60, sixBlockedTotal) * 0.14;
    patternMult += 28.8 + Math.min(60, sixBlockedTotal) * 0.11;
    luck += 38;
    traitFinalBonus += 4.6;
  }

  const archfiendTier = getTraitTier('archfiend');
  if (archfiendTier === 0) {
    reverse666 = true;
    // Mốc 1 Chúa Tể Lục Ấn: giảm 50% sát thương 666 thay vì miễn nhiễm
  } else if (archfiendTier >= 1) {
    reverse666 = true;
    full666DamageImmunity = true;
    if (deadline >= 10) sixChancePercent += 5.0;
    symbolMult += 54.0;
    patternMult += 43.2;
    luck += 56;
    traitFinalBonus += 6.8;
  }

  const sovereignTier = getTraitTier('sovereign');
  if (sovereignTier === 0) {
    externalFinalMult *= 1.02;
  } else if (sovereignTier >= 1) {
    externalFinalMult *= 1.24;
    symbolMult += 34.0;
    patternMult += 27.2;
    luck += 38;
  }

  // 4. Apply Individual Equipped Charms
  for (const owned of ownedCharms) {
    switch (owned.charmId) {
      case 'lemon_picture':
        symbolWeights.lemon += 6;
        symbolMult += 0.30;
        patternMult += 0.15;
        luck += 3;
        break;
      case 'cherry_picture':
        symbolWeights.cherry += 6;
        symbolMult += 0.30;
        patternMult += 0.15;
        break;
      case 'green_pepper':
        symbolMult += 0.25;
        luck += 6;
        ambushLuckPerDry += 6;
        break;
      case 'wooden_ruler':
        patternMult += 0.35;
        symbolMult += 0.20;
        patternValues.hor_s += 0.3;
        patternValues.vert += 0.3;
        patternValues.diag += 0.3;
        break;
      case 'piggy_bank':
        endOfRoundInterestRate += 0.03;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 200);
        symbolMult += 0.35;
        patternMult += 0.25;
        tributeFlatPerSpin += 2;
        break;
      case 'lucky_penny':
        symbolMult += 0.30;
        patternMult += 0.20;
        luck += 6;
        break;
      case 'clover_pin':
        symbolValues.clover += 2;
        symbolWeights.clover += 6;
        break;
      case 'ink_quill':
        xpCostDiscount += 0.10;
        xpBonusPerDeadline += 2;
        patternMult += 0.30;
        symbolMult += 0.20;
        break;
      case 'copper_alembic':
        symbolMult += 0.25 + augmentIds.length * 0.20;
        break;
      case 'wooden_rosary':
        symbolMult += 0.40;
        patternMult += 0.25;
        luck += 4;
        sixWipeReduction += 0.15;
        sixNonBlockProb *= 1 - 0.10;
        break;
      case 'red_candle':
        symbolMult += 0.45;
        patternMult += 0.25;
        sixPayoutPerSymbol += Math.max(20, Math.round(deadlineDebt * 0.0008));
        break;
      case 'chalk_slate':
        patternMult += 0.20 + level * 0.08;
        break;
      case 'coiled_spring':
        symbolMult += 0.25;
        patternMult += 0.25;
        break; // Active skill handled in App.tsx
      case 'tuning_fork':
        symbolMult += 0.5 + activeTraitCount * 0.12;
        break;
      case 'offering_bowl':
        symbolMult += 0.35;
        patternMult += 0.25;
        luck += 3;
        tributeFlatPerSpin += 3;
        break;
      case 'smuggler_coin':
        symbolMult += 0.6;
        luck += 2;
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 3;
        break;
      case 'blessed_ribbon':
        symbolMult += 0.35;
        patternMult += 0.25;
        symbolWeights[blessedSymbol] += 2;
        break;
      case 'cat_food':
        bonusSpinsPerRound += 1;
        symbolMult += 0.45;
        luck += 5;
        break;
      case 'cloverpet':
        symbolMult += 0.35 + Math.min(4.0, Math.floor(tickets / 4) * 0.20);
        break;
      case 'bell_picture':
        symbolValues.bell += 3;
        luck += 6;
        break;
      case 'compass_brass':
        symbolMult += 0.35;
        patternMult += 0.55;
        patternValues.diag += 1.0;
        patternValues.v_shape += 1.0;
        patternValues.inv_v += 1.0;
        break;
      case 'loaded_dice':
        symbolMult += 0.45;
        patternMult += 0.45;
        luck += 14;
        break;
      case 'golden_horseshoe':
        symbolMult += 0.50;
        patternMult += 0.30;
        luck += 10;
        symbolWeights.bell += 6;
        symbolWeights.diamond += 6;
        break;
      case 'merchant_ledger':
        xpCostDiscount += 0.10;
        rerollDiscount += 0.10;
        extraEarlyPayoffTickets += 1;
        symbolMult += 0.55;
        patternMult += 0.40;
        break;
      case 'blood_chalice':
        symbolMult += 1.15;
        patternMult += 0.55;
        spinTaxRate += 0.06;
        break;
      case 'prism_shard':
        patternMult += 0.40 + Math.min(8.0, (owned.stacks || 0) * 0.08);
        break;
      case 'six_ward_amulet':
        symbolMult += 0.40;
        patternMult += 0.55;
        luck += 5;
        sixWipeReduction += 0.2;
        break;
      case 'daemon_bell':
        if (deadline >= 10) sixChancePercent += 0.8;
        symbolMult += 0.45 + Math.min(6.0, (owned.stacks || 0) * 0.05);
        patternMult += 0.30;
        break;
      case 'alchemist_flask':
        symbolMult += 0.35;
        patternMult += 0.35 + augmentIds.length * 0.25;
        luck += 8;
        break;
      case 'hourglass_brass':
        bonusSpinsPerRound += 1;
        patternMult += 0.35;
        xpBonusPerDeadline += 2;
        break;
      case 'hunter_blindfold':
        ambushSuppressHorS = true;
        ambushBurstPerDry += 0.35;
        patternMult += 0.45;
        break;
      case 'ambush_pocketwatch':
        ambushDryFreeSpinChance += 0.25;
        ambushBurstPerDry += 0.25;
        symbolMult += 0.45;
        patternMult += 0.45;
        break;
      case 'harmony_medallion':
        patternMult += activeTraitCount * 0.15;
        rerollDiscount += 0.08;
        break;
      case 'jade_abacus_tribute':
        symbolMult += 0.45;
        patternMult += 0.35;
        tributePointMultiplier += 0.20;
        luck += 6;
        break;
      case 'corsair_compass':
        contrabandPerWinTokens += 1;
        symbolMult += 0.48;
        patternMult += 0.54;
        luck += 6;
        contrabandDiscount += 0.12;
        break;
      case 'tribute_lantern':
        symbolMult += 0.45;
        patternMult += 0.30;
        tributeFlatPerSpin += 2;
        xpBonusPerDeadline += 2;
        break;
      case 'contraband_map':
        bonusSpinsPerRound += 2;
        symbolMult += 0.3;
        luck += 5;
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 2;
        break;
      case 'blessed_incense':
        luck += 5;
        symbolMult += 0.45;
        patternMult += 0.30;
        symbolWeights[blessedSymbol] += 2;
        symbolValues[blessedSymbol] += 1;
        break;
      case 'blessed_bell':
        symbolMult += 0.30;
        symbolWeights[blessedSymbol] += 3;
        break;
      case 'blessed_prism':
        patternMult += 0.35;
        symbolWeights[blessedSymbol] += 2;
        symbolValues[blessedSymbol] += 1;
        break;
      case 'emerald_orchard_crest':
        symbolValues.lemon += 3;
        symbolValues.cherry += 3;
        symbolValues.clover += 3;
        symbolMult += 0.4;
        patternMult += activeTraitCount * 0.08;
        break;
      case 'gilded_scales':
        symbolValues.bell += 3;
        symbolValues.diamond += 3;
        symbolValues.chest += 3;
        symbolValues.seven += 3;
        symbolMult += 0.45;
        rerollDiscount += 0.10;
        break;
      case 'geometer_astrolabe':
        bonusSpinsPerRound += 1;
        patternMult += 0.65;
        patternValues.hor_l += 1.0;
        patternValues.hor_xl += 1.0;
        patternValues.cross += 1.0;
        break;
      case 'fortune_mirror':
        luck += 14;
        patternMult += augmentIds.length * 0.25;
        extraTicketOnBigPatternChance += 0.08;
        break;
      case 'crimson_hourglass':
        bonusSpinsPerRound += 1;
        symbolMult += 0.70;
        patternMult += 0.55;
        if (deadline >= 10) sixChancePercent += 1.0;
        sixWipeReduction += 0.20;
        sixPayoutPerSymbol += Math.max(30, Math.round(deadlineDebt * 0.0012));
        break;
      case 'blood_compass':
        symbolMult += 0.85;
        ambushBurstPerDry += 0.45;
        spinTaxRate += 0.04;
        break;
      case 'scholar_compass':
        xpCostDiscount += 0.10;
        xpBonusPerDeadline += 1;
        symbolMult += level * 0.10;
        break;
      case 'tribute_chalice':
        tributePointMultiplier += 0.15;
        symbolMult += 0.45;
        endOfRoundInterestRate += 0.04;
        break;
      case 'smuggler_spyglass':
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 4;
        ambushDryFreeSpinChance += 0.16;
        patternMult += 0.5;
        break;
      case 'harmony_bell':
        symbolMult += activeTraitCount * 0.10;
        patternMult += activeTraitCount * 0.08;
        luck += 8;
        break;
      case 'golden_pepper':
        luck += 15;
        symbolMult += 1.0 + (lastDeadlineWasEarly ? 0.8 : 0);
        break;
      case 'diamond_lens':
        symbolValues.diamond += 7;
        symbolWeights.diamond += 10;
        patternMult += 1.0;
        symbolMult += 0.5;
        break;
      case 'clockwork_pendulum':
        bonusSpinsPerRound += 1;
        patternMult += 1.0;
        break;
      case 'tarot_wheel':
        extraTicketOnBigPatternChance += 0.12;
        patternMult += 0.9;
        symbolMult += 0.6;
        luck += 10;
        break;
      case 'cursed_mirror':
        patternMult += 1.6;
        symbolMult += 0.8;
        patternValues.zig += 2.5;
        patternValues.zag += 2.5;
        patternValues.cross += 2.5;
        spinTaxRate += 0.04;
        break;
      case 'treasure_magnet':
        symbolValues.chest += 9;
        symbolWeights.chest += 10;
        symbolMult += 0.8;
        endOfRoundInterestRate += 0.06;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 5000);
        break;
      case 'harvest_scythe':
        symbolMult += 0.6 + Math.min(6.0, (owned.stacks || 0) * 0.04);
        break;
      case 'vault_key':
        extraCharmSlots += 1;
        symbolMult += 1.8;
        patternMult += 1.4;
        break;
      case 'hex_pact_scroll':
        if (deadline >= 10) sixChancePercent += 1.2;
        symbolMult += 1.2 + Math.min(12, owned.stacks || 0) * 0.55;
        patternMult += 0.9;
        break;
      case 'sigil_amplifier':
        patternMult += 0.7 + Math.min(6.0, (owned.stacks || 0) * 0.06);
        sixPayoutPerSymbol += Math.max(40, Math.round(deadlineDebt * 0.0014));
        break;
      case 'grand_lexicon':
        symbolMult += level * 0.16;
        patternMult += level * 0.12;
        xpCostDiscount += 0.10;
        break;
      case 'transmutation_stone':
        symbolMult += augmentIds.length * 0.6;
        patternMult += augmentIds.length * 0.45;
        break;
      case 'dean_monocle':
        luck += level * 3;
        symbolMult += level * 0.12;
        break;
      case 'crimson_abacus':
        sixWipeReduction += 0.25;
        symbolMult += 1.8;
        patternMult += 1.4;
        endOfRoundInterestRate += 0.08;
        break;
      case 'patient_blade':
        ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.35);
        symbolMult += 1.2;
        ambushBurstPerDry += 0.55;
        break;
      case 'choir_prism':
        symbolMult += activeTraitCount * 0.14;
        patternMult += activeTraitCount * 0.11;
        luck += 1;
        break;
      case 'gilded_censer':
        tributePointMultiplier += 0.2;
        symbolMult += 0.9;
        patternMult += 0.5;
        break;
      case 'black_flag_ledger':
        contrabandPerWinTokens += 2;
        contrabandEndRoundTokens += 8;
        symbolMult += 1.0;
        patternMult += 0.65;
        break;
      case 'blessed_altar':
        symbolMult += 0.8;
        patternMult += 0.5;
        symbolWeights[blessedSymbol] += 3;
        symbolValues[blessedSymbol] += 1;
        tributePointMultiplier += 0.12;
        break;
      case 'eye_of_providence':
        patternMult += 2.8;
        luck += 22;
        patternValues.eye = Math.round(patternValues.eye * 1.35 * 10) / 10;
        patternValues.frame = Math.round(patternValues.frame * 1.35 * 10) / 10;
        patternValues.jackpot = Math.round(patternValues.jackpot * 1.35 * 10) / 10;
        break;
      case 'crimson_seven_crown':
        symbolValues.seven += 12;
        symbolWeights.seven += 15;
        symbolMult += 2.5;
        patternMult += 1.2;
        break;
      case 'philosopher_clover':
        symbolMult += 2.2;
        patternMult += 1.8;
        luck += 20;
        break;
      case 'grand_chronometer':
        bonusSpinsPerRound += 2;
        symbolMult += 1.8;
        patternMult += 1.2;
        endOfRoundInterestRate += 0.12;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 40000);
        break;
      case 'abyssal_contract':
        symbolMult += 3.8;
        patternMult += 2.6;
        spinTaxRate += 0.08;
        if (deadline >= 10) sixChancePercent += 1.0;
        break;
      case 'celestial_astrolabe':
        symbolMult += level * 0.28;
        patternMult += level * 0.24;
        extraCharmSlots += 1;
        break;
      case 'eclipse_sniper':
        ambushBurstPerDry += 1.10;
        ambushDryFreeSpinChance += 0.25;
        symbolMult += 2.4;
        patternMult += 1.8;
        break;
      case 'symphony_crown':
        symbolMult += activeTraitCount * 0.24;
        patternMult += activeTraitCount * 0.20;
        tributePointMultiplier += 0.50;
        break;
      case 'contraband_admiral':
        contrabandPerWinTokens += 2;
        contrabandPerBigPatternTokens += 2;
        contrabandBossKillTokens += 8;
        contrabandDiscount += 0.12;
        symbolMult += 2.2;
        patternMult += 1.5;
        break;
      case 'contraband_cannon':
        symbolMult += 2.5;
        patternMult += 1.8;
        luck += 12;
        contrabandPerBigPatternTokens += 3;
        contrabandBossKillTokens += 10;
        break;
      case 'blessed_halo':
        symbolMult += 1.8;
        patternMult += 1.4;
        symbolWeights[blessedSymbol] += 5;
        symbolValues[blessedSymbol] += 3;
        break;
      case 'exorcist_cross':
        symbolMult += 0.40;
        patternMult += 0.35;
        break;
      case 'lucifer_mask':
        if (deadline >= 10) sixChancePercent += 2.0;
        symbolMult += 2.5;
        patternMult += 1.5;
        break;
      case 'sovereign_diadem':
        symbolMult += 1.2;
        patternMult += 1.0;
        break;
      case 'cracked_bone_die':
        symbolMult += 0.35;
        patternMult += 0.25;
        luck += 8;
        patternValues.frame += 1.0;
        patternValues.jackpot += 1.0;
        break;
      case 'obsidian_d6':
        symbolMult += 0.45;
        patternMult += 0.55;
        luck += 6;
        patternValues.jackpot += 3.0;
        break;
      case 'apocalypse_shaker':
        bonusSpinsPerRound += 1;
        symbolMult += 0.55;
        patternMult += 0.35;
        luck += 5;
        patternValues.jackpot += 3.0;
        break;
      case 'fated_ivory_die':
        symbolMult += 0.80;
        patternMult += 0.65;
        luck += 6;
        symbolWeights[blessedSymbol] += 3;
        patternValues.jackpot += 5.0;
        doomsdayMinFace += 1;
        break;
      case 'hellfire_cube':
        symbolMult += 1.40;
        patternMult += 1.10;
        doomsdayExtraCells += 1;
        patternValues.jackpot += 8.0;
        doomsdayJackpotBonus += 0.08;
        spinTaxRate += 0.04;
        break;
      case 'cataclysm_prism_die':
        symbolMult += activeTraitCount * 0.18;
        patternMult += activeTraitCount * 0.15;
        patternValues.jackpot += activeTraitCount * 1.5;
        doomsdayMinFace += 1;
        break;
      case 'omega_doomsday_die':
        symbolMult += 3.20;
        patternMult += 2.60;
        luck += 20;
        doomsdayExtraCells += 1;
        patternValues.jackpot += 16.0;
        doomsdayJackpotBonus += 0.15;
        break;
      case 'iron_buckler':
        shieldPerDeadline += 5;
        aegisCharmSymPer10 += 0.05;
        symbolWeights.clover += 2;
        break;
      case 'vital_talisman':
        maxHp += 10;
        shieldPerDeadline += 4;
        aegisCharmPatPer10 += 0.04;
        patternMult += 0.20;
        break;
      case 'bastion_plate':
        shieldPerDeadline += 8;
        shieldPerRound += 3;
        aegisCharmPatPer10 += 0.09;
        break;
      case 'gilded_aegis_coin':
        maxHp += 12;
        shieldPerDeadline += 6;
        aegisCharmSymPer10 += 0.08;
        endOfRoundInterestRate += 0.03;
        break;
      case 'sanctuary_bell':
        maxHp += 15;
        shieldPerDeadline += 6;
        shieldPerRound += 2;
        aegisCharmSymPer10 += 0.16;
        symbolWeights[blessedSymbol] += 3;
        break;
      case 'aegis_prism':
        shieldPerDeadline += 6;
        aegisCharmPatPer10 += 0.16;
        symbolMult += augmentIds.length * 0.28;
        break;
      case 'fortress_heart':
        maxHp += 25;
        shieldPerDeadline += 9;
        shieldPerRound += 3;
        aegisCharmSymPer10 += 0.26;
        aegisCharmPatPer10 += 0.20;
        symbolValues.diamond += 5;
        symbolValues.seven += 5;
        break;
      case 'eternal_citadel_sigil':
        maxHp += 20;
        shieldPerDeadline += 9 + activeTraitCount;
        symbolMult += activeTraitCount * 0.16;
        aegisCharmPatPer10 += 0.22;
        break;
      case 'celestial_bulwark':
        maxHp += 35;
        shieldPerDeadline += 12;
        shieldPerRound += 3;
        aegisCharmSymPer10 += 0.42;
        aegisCharmPatPer10 += 0.34;
        symbolMult += Math.min(200, shield) * 0.06;
        break;
      case 'thorn_band':
        symbolMult += 0.25;
        bfCharmSymPer10 += 0.15;
        bfCharmPatPer10 += 0.12;
        luck += 5;
        break;
      case 'blood_shard':
        symbolMult += 0.25;
        bfCharmSymPer10 += 0.14;
        patternMult += 0.30;
        luck += 6;
        break;
      case 'crimson_fang':
        bfCharmSymPer10 += 0.20;
        bfCharmPatPer10 += 0.16;
        sixWipeReduction += 0.18;
        break;
      case 'scarlet_quill':
        bfCharmPatPer10 += 0.18;
        symbolMult += level * 0.10;
        xpBonusPerDeadline += 2;
        break;
      case 'martyr_dice':
        bfCharmSymPer10 += 0.32;
        bfCharmPatPer10 += 0.25;
        hasMartyrDice = true;
        break;
      case 'crimson_corsair_blade':
        bfCharmSymPer10 += 0.30;
        bfCharmPatPer10 += 0.24;
        contrabandPerWinTokens += 2;
        contrabandEndRoundTokens += 6;
        break;
      case 'soul_socket_pact':
        maxHp -= 25;
        symbolMult += 1.80;
        patternMult += 1.40;
        bfCharmSymPer10 += 0.42;
        extraCharmSlots += 1;
        break;
      case 'hemorrhage_chalice':
        shieldPerDeadline += 8;
        bfCharmSymPer10 += 0.38;
        aegisCharmPatPer10 += 0.22;
        break;
      case 'heart_of_crimson_abyss':
        symbolMult += 2.60;
        patternMult += 2.10;
        bfCharmSymPer10 += 0.72;
        bfCharmPatPer10 += 0.58;
        hasHeartOfCrimsonAbyss = true;
        break;
      case 'pale_warhorse':
        symbolMult += 0.28;
        patternMult += 0.36;
        patternValues.l_corner += 0.32;
        patternValues.l_small += 0.3;
        break;
      case 'crimson_warhorse':
        symbolMult += 2.20;
        patternMult += 2.50;
        patternValues.l_small += 2.4;
        patternValues.l_grand += 5.0;
        bonusSpinsPerRound += 1;
        break;
      case 'obsidian_warhorse':
        symbolMult += 4.80;
        patternMult += 5.40;
        patternValues.l_small += 5.0;
        patternValues.l_grand += 11.0;
        hasObsidianWarhorse = true;
        break;
      case 'beast_deer':
      case 'beast_cat':
      case 'beast_dragon':
        beastTamerActive = true;
        break;
      default:
        break;
    }
  }

  // 5. Apply Augments
  for (const augId of augmentIds) {
    switch (augId) {
      case 'silver_extra_slot':
        extraCharmSlots += 1;
        break;
      case 'silver_fast_learner':
        xpCostDiscount += 0.18;
        break;
      case 'silver_ticket_windfall':
        extraEarlyPayoffTickets += 1;
        break;
      case 'silver_pattern_polish':
        patternMult += 0.20;
        patternValues.hor_l += 0.2;
        patternValues.diag += 0.2;
        break;
      case 'silver_lucky_charm_core':
        luck += 5;
        symbolMult += 0.15;
        break;
      case 'silver_spare_gears':
        bonusSpinsPerRound += 1;
        redButtonBonusCharges += 1;
        break;
      case 'silver_six_ward':
        sixNonBlockProb *= 1 - 0.25;
        sixWipeReduction += 0.30;
        break;
      case 'silver_six_tribute':
        symbolMult += 0.25;
        sixPayoutPerSymbol += Math.max(25, Math.round(deadlineDebt * 0.001));
        break;
      case 'silver_art_of_waiting':
        ambushBurstPerDry += 0.30;
        ambushDryFreeSpinChance += 0.20;
        break;
      case 'silver_smuggler_stash':
        tributePointMultiplier += 0.20;
        break;
      case 'silver_blessed_omen':
        symbolWeights[blessedSymbol] += 10;
        symbolValues[blessedSymbol] += 2;
        symbolMult += 0.25;
        break;
      case 'gold_compound_vault':
        endOfRoundInterestRate += 0.05;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 8000, Math.round(deadlineDebt * 0.05));
        break;
      case 'gold_kaleidoscope':
        patternMult += 1.25;
        patternValues.v_shape += 1.0;
        patternValues.inv_v += 1.0;
        patternValues.zig += 1.0;
        patternValues.zag += 1.0;
        patternValues.cross += 1.0;
        break;
      case 'gold_seven_reactor':
        symbolValues.seven += 5;
        symbolValues.diamond += 5;
        symbolWeights.seven += 6;
        symbolWeights.diamond += 6;
        symbolMult += 1.00;
        break;
      case 'gold_overclocked_lever':
        bonusSpinsPerRound += 2;
        luck += 10;
        break;
      case 'gold_shop_vip':
        rerollDiscount += 0.35;
        extraCharmSlots += 1;
        sellRefundBonus += 0.5;
        break;
      case 'gold_altar_of_six':
        if (deadline >= 10) sixChancePercent += 2.5;
        symbolMult += 1.50;
        patternMult += 1.20;
        sixWipeReduction += 0.35;
        break;
      case 'gold_holy_exorcism':
        sixNonBlockProb *= 1 - 0.40;
        symbolMult += 1.0;
        luck += 12;
        break;
      case 'gold_academy_grant':
        xpCostDiscount += 0.22;
        symbolMult += level * 0.15;
        break;
      case 'gold_storm_coiler':
        ambushSuppressHorS = true;
        ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.45);
        ambushBurstPerDry += 0.55;
        break;
      case 'gold_grand_harmony':
        symbolMult += activeTraitCount * 0.50;
        patternMult += activeTraitCount * 0.40;
        tributePointMultiplier += activeTraitCount * 0.05;
        break;
      case 'gold_divine_favor':
        symbolWeights[blessedSymbol] += 16;
        symbolValues[blessedSymbol] += 5;
        symbolMult += 1.50;
        patternMult += 1.20;
        break;
      case 'prismatic_clover_singularity':
        symbolMult += 4.00;
        patternMult += 3.20;
        luck += 28;
        break;
      case 'prismatic_golden_expansion':
        extraCharmSlots += 2;
        break;
      case 'prismatic_grand_architect':
        patternMult += 3.80;
        patternValues.eye += 3.5;
        patternValues.wings += 3.5;
        patternValues.frame += 3.5;
        patternValues.jackpot += 3.5;
        break;
      case 'prismatic_devils_bargain':
        symbolMult += 6.50;
        patternMult += 5.20;
        spinTaxRate += 0.25;
        break;
      case 'prismatic_infinite_wheel':
        bonusSpinsPerRound += 3;
        luck += 22;
        symbolMult += 3.00;
        break;
      case 'prismatic_omni_synergy':
        symbolMult += 3.40;
        patternMult += 2.70;
        break;
      case 'prismatic_fate_reversal':
        if (deadline >= 10) sixChancePercent += 3.5;
        symbolMult += 3.60;
        reverse666 = true;
        full666DamageImmunity = true;
        break;
      case 'prismatic_demon_lord_seal':
        if (deadline >= 10) sixChancePercent += 4.5;
        externalFinalMult *= 1.18;
        sixWipeReduction += 0.65;
        break;
      case 'prismatic_level13_ascension':
        symbolMult += level * 0.45;
        patternMult += level * 0.36;
        break;
      case 'prismatic_black_armada':
        contrabandDiscount += 0.35;
        contrabandPerWinTokens += 6;
        break;
      case 'prismatic_tribute_overflow':
        tributePointMultiplier *= 1.65;
        patternMult += 3.80;
        break;
      case 'silver_merchant_ledger':
        vaultCarryoverRatio += 0.08;
        rerollDiscount += 0.14;
        break;
      case 'silver_fruit_fertilizer':
        symbolValues.lemon += 2;
        symbolValues.cherry += 2;
        symbolValues.clover += 2;
        symbolWeights.clover += 5;
        symbolMult += 0.25;
        break;
      case 'silver_doom_die_shard':
        patternValues.frame += 4.0;
        patternValues.jackpot += 4.0;
        patternMult += 0.40;
        doomsdayMinFace += 1;
        break;
      case 'silver_crimson_battery':
        redButtonBonusCharges += 1;
        symbolMult += 0.25;
        break;
      case 'gold_vault_monopoly':
        vaultCarryoverRatio += 0.14;
        endOfRoundInterestRate += 0.06;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 8000, Math.round(deadlineDebt * 0.04));
        symbolMult += 1.00;
        break;
      case 'gold_chaos_dice_forge':
        if (doomsdayDiceCount > 0 || unlockedDeitySet.has('doomsday_dice')) {
          doomsdayDiceCount += 1;
        }
        doomsdayExtraCells += 1;
        patternValues.jackpot += 10.0;
        patternMult += 1.20;
        break;
      case 'gold_ticket_mint':
        extraEarlyPayoffTickets += 2;
        extraTicketOnBigPatternChance += 0.14;
        break;
      case 'gold_treasure_vault':
        symbolValues.bell += 6;
        symbolValues.diamond += 6;
        symbolValues.chest += 6;
        symbolValues.seven += 6;
        symbolMult += 1.20;
        luck += 10;
        break;
      case 'gold_chronos_sprint':
        bonusSpinsPerRound += 2;
        patternMult += 1.30;
        sellRefundBonus += 0.18;
        break;
      case 'prismatic_deity_herald':
        externalFinalMult *= unlockedDeitySet.size > 0 ? 1.20 : 1.0;
        luck += 30;
        extraCharmSlots += 1;
        break;
      case 'prismatic_miracle_clover':
        symbolValues.clover += 12;
        symbolWeights.clover += 24;
        symbolMult += 4.60;
        patternMult += 3.70;
        luck += 34;
        break;
      case 'prismatic_apocalypse_engine':
        if (doomsdayDiceCount > 0 || unlockedDeitySet.has('doomsday_dice')) {
          doomsdayDiceCount += 1;
        }
        doomsdayMinFace = Math.max(doomsdayMinFace, 4);
        doomsdayExtraCells += 1;
        doomsdayJackpotBonus += 0.18;
        patternValues.jackpot += 18.0;
        patternMult += 3.80;
        break;
      case 'prismatic_eternal_treasury':
        vaultCarryoverRatio += 0.20;
        endOfRoundInterestRate += 0.12;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 60000, Math.round(deadlineDebt * 0.065));
        rerollDiscount += 0.30;
        symbolMult += 3.60;
        break;
      case 'prismatic_skyfall_patterns':
        for (const pid of [
          'hor_l', 'hor_xl', 'v_shape', 'inv_v', 'zig', 'zag', 'cross', 'wings', 'eye', 'frame', 'jackpot',
        ] as PatternId[]) {
          patternValues[pid] = Math.round(patternValues[pid] * 1.20 * 10) / 10;
        }
        patternMult += 4.20;
        break;
      case 'prismatic_mythic_forge': {
        extraCharmSlots += 2;
        let legendaryCount = 0;
        for (let i = 0; i < ownedCharms.length; i++) {
          const def = CHARM_MAP[ownedCharms[i].charmId];
          if (def?.rarity === 'legendary') legendaryCount += 1;
        }
        symbolMult += legendaryCount * 1.80;
        patternMult += legendaryCount * 1.45;
        break;
      }
      case 'prismatic_golden_harvest':
        for (let i = 0; i < CORE_SYMBOL_IDS.length; i++) {
          const sid = CORE_SYMBOL_IDS[i];
          symbolValues[sid] = Math.round(symbolValues[sid] * 1.20);
        }
        symbolMult += 4.20;
        luck += 22;
        break;
      case 'prismatic_void_breaker':
        hasVoidBreakerAugment = true;
        externalFinalMult *= 1.10;
        bonusSpinsPerRound += 2;
        luck += 22;
        break;
      case 'prismatic_lucky_resonance':
        luck += 50;
        fortuneCritChanceBonus += 0.12;
        patternMult += 3.80;
        symbolMult += 3.20;
        break;
      case 'prismatic_red_overdrive':
        redButtonBonusCharges += 4;
        symbolMult += 4.80;
        patternMult += 3.80;
        bonusSpinsPerRound += 3;
        break;
      case 'prismatic_celestial_blessing':
        symbolWeights[blessedSymbol] += 24;
        symbolValues[blessedSymbol] += 10;
        externalFinalMult *= 1.16;
        symbolMult += 3.60;
        break;
      case 'prismatic_chaos_crown':
        symbolMult += 4.50;
        patternMult += 4.50;
        luck += 34;
        extraCharmSlots += 1;
        bonusSpinsPerRound += 2;
        break;
      case 'silver_iron_ward':
        maxHp += 15;
        shieldPerDeadline += 6;
        break;
      case 'silver_blood_dividend':
        bfCharmSymPer10 += 0.25;
        break;
      case 'silver_vital_spring':
        healOnPayoff += 5;
        aegisCharmPatPer10 += 0.14;
        break;
      case 'silver_beast_treat':
        beastSpitCoinsMult *= 1.15;
        beastXpBonusFlat += 1;
        beastPerEatSymScale += 0.003;
        beastPerEatPatScale += 0.002;
        symbolMult += 0.35;
        break;
      case 'gold_aegis_fortress':
        maxHp += 30;
        shieldPerDeadline += 10;
        shieldPerRound += 2;
        aegisCharmSymPer10 += 0.45;
        aegisCharmPatPer10 += 0.36;
        break;
      case 'gold_berserker_pact':
        bfCharmSymPer10 += 0.85;
        bfCharmPatPer10 += 0.68;
        bfAugLuckPer10 += 4;
        hasGoldBerserkerPact = true;
        break;
      case 'gold_blood_market_vip':
        hpCostDiscount += 0.35;
        extraCharmSlots += 1;
        symbolMult += 1.25;
        break;
      case 'gold_beast_symbiosis':
        extraCharmSlots += 1;
        beastXpMult += 0.25;
        beastSpitCoinsMult *= 1.25;
        beastPerLvSymScale += 0.40;
        beastPerLvPatScale += 0.32;
        beastPerLvLuckScale += 2;
        break;
      case 'prismatic_immortal_citadel':
        maxHp += 45;
        hpDamageReduction += 0.18;
        shieldPerDeadline += 10;
        aegisCharmSymPer10 += 0.45;
        aegisCharmPatPer10 += 0.36;
        break;
      case 'prismatic_crimson_ascension':
        bfCharmSymPer10 += 1.15;
        bfCharmPatPer10 += 0.92;
        bfAugLuckPer10 += 8;
        hasPrismaticCrimsonAscension = true;
        break;
      case 'prismatic_soul_forged_vault':
        maxHp -= 20;
        healOnPayoff += 8;
        shieldPerDeadline += 8;
        symbolMult += 3.60;
        patternMult += 2.90;
        extraCharmSlots += 2;
        break;
      case 'prismatic_beast_overlord':
        bonusSpinsPerRound += 2;
        beastXpMult += 0.40;
        beastSpitCoinsMult *= 1.40;
        beastPerLvSymScale += 0.75;
        beastPerLvPatScale += 0.60;
        beastPerLvLuckScale += 4;
        if (beastState?.evolved) externalFinalMult *= 1.16;
        break;
      default:
        break;
    }
  }

  // Apply Ambush accumulated dry-spin Luck!
  if (drySpinStreak > 0 && ambushLuckPerDry > 0) {
    luck += drySpinStreak * ambushLuckPerDry;
  }

  // Combine Beast Tamer passive stats (separate scaling curves for Dragon vs Deer/Cat)
  if (beastTamerActive && beastState && beastState.beastId) {
    const isDragon = beastState.beastId === 'beast_dragon';
    const cappedEatStacks = Math.min(beastMaxEatStacks, beastState.eatStatStacks);
    const baseSym = isDragon
      ? beastState.evolved ? 0.5 : 0.0
      : beastState.evolved ? 2.0 : 0.4;
    const basePat = isDragon
      ? beastState.evolved ? 0.4 : 0.0
      : beastState.evolved ? 1.5 : 0.3;
    const baseLuck = isDragon
      ? beastState.evolved ? 3 : 0
      : beastState.evolved ? 12 : 4;

    beastBonusSymMult =
      Math.round(
        (baseSym +
          cappedEatStacks * beastPerEatSymScale +
          (beastState.level - 1) * beastPerLvSymScale) *
          100
      ) / 100;
    beastBonusPatMult =
      Math.round(
        (basePat +
          cappedEatStacks * beastPerEatPatScale +
          (beastState.level - 1) * beastPerLvPatScale) *
          100
      ) / 100;
    beastBonusLuck = baseLuck + (beastState.level - 1) * beastPerLvLuckScale;

    symbolMult += beastBonusSymMult;
    patternMult += beastBonusPatMult;
    luck += beastBonusLuck;

    if (beastState.permanentCloverBonus > 0) {
      symbolValues.clover += beastState.permanentCloverBonus;
    }

    beastSpitLevelMult = 1.0 + (beastState.level - 1) * 0.05;
  }

  // 6. Apply Red Button & Consumable round buffs
  const wb = roundBuffs.symbolWeightBoost;
  for (const symId in wb) {
    const add = wb[symId as CoreSymbolId];
    if (add) symbolWeights[symId as CoreSymbolId] += add;
  }
  symbolMult += roundBuffs.symbolMultBonus;
  patternMult += roundBuffs.chronosPatternMultBonus;
  patternMult += roundBuffs.patternMultBonus;
  if (roundBuffs.sylvanisFruitValueBonus > 0) {
    symbolValues.lemon += roundBuffs.sylvanisFruitValueBonus;
    symbolValues.cherry += roundBuffs.sylvanisFruitValueBonus;
    symbolValues.clover += roundBuffs.sylvanisFruitValueBonus;
  }
  luck += roundBuffs.roundLuckBonus + roundBuffs.nextSpinLuckBonus;

  // 6.5. Apply Unlocked Deity Passive Powers
  if (unlockedDeitySet.has('gilded')) {
    symbolValues.bell = Math.round(symbolValues.bell * 1.12);
    symbolValues.diamond = Math.round(symbolValues.diamond * 1.12);
    symbolValues.chest = Math.round(symbolValues.chest * 1.12);
    symbolValues.seven = Math.round(symbolValues.seven * 1.12);
  }
  if (unlockedDeitySet.has('clockwork')) {
    bonusSpinsPerRound += 1;
  }
  if (unlockedDeitySet.has('tycoon')) {
    vaultCarryoverRatio += 0.10;
    rerollDiscount += 0.15;
  }
  if (unlockedDeitySet.has('cursed')) {
    externalFinalMult *= 1.24;
    hpDamageReduction += 0.20;
  }
  if (unlockedDeitySet.has('hex666')) {
    reverse666 = true;
    full666DamageImmunity = true;
    if (deadline >= 10) sixChancePercent += 2.0;
  }
  if (unlockedDeitySet.has('scholar')) {
    symbolMult += level * 0.40;
    patternMult += level * 0.32;
  }
  if (unlockedDeitySet.has('alchemist') && augmentIds.length > 0) {
    externalFinalMult *= 1 + Math.min(13, augmentIds.length) * 0.025;
  }
  if (unlockedDeitySet.has('ambush')) {
    ambushBurstPerDry *= 1.15;
    ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.50);
  }
  if (unlockedDeitySet.has('harmony') && activeTraitCount > 0) {
    externalFinalMult *= 1 + Math.min(9, activeTraitCount) * 0.025;
  }
  if (unlockedDeitySet.has('tribute')) {
    tributePointMultiplier *= 1.4;
    symbolWeights.chest = Math.round(symbolWeights.chest * 1.20);
    const caishenSym = Math.round(hoardStacks * 0.35 * 100) / 100;
    const caishenPat = Math.round(hoardStacks * 0.28 * 100) / 100;
    tributeHoardSymBonus = Math.round((tributeHoardSymBonus + caishenSym) * 100) / 100;
    tributeHoardPatBonus = Math.round((tributeHoardPatBonus + caishenPat) * 100) / 100;
    symbolMult += caishenSym;
    patternMult += caishenPat;
  }
  const effectiveContrabandBossBreaker =
    contrabandBossBreaker || unlockedDeitySet.has('contraband');
  if (unlockedDeitySet.has('contraband')) {
    contrabandPerWinTokens += 2;
    if (activeBoss) externalFinalMult *= 1.18;
  }
  if (unlockedDeitySet.has('blessed')) {
    symbolValues[blessedSymbol] += 3;
  }
  if (unlockedDeitySet.has('doomsday_dice')) {
    doomsdayDiceCount = Math.max(1, doomsdayDiceCount) + 1;
    doomsdayMinFace = Math.max(doomsdayMinFace, 2);
  }
  if (unlockedDeitySet.has('aegis')) {
    maxHp += 20;
    symbolMult += Math.min(200, shield) * 0.25;
  }
  if (unlockedDeitySet.has('bloodfury')) {
    externalFinalMult *= 1.22;
  }
  if (unlockedDeitySet.has('exorcist')) {
    sixNonBlockProb *= 1 - 0.40;
    symbolMult += Math.min(60, sixBlockedTotal) * 0.08;
    externalFinalMult *= 1.15;
  }
  if (unlockedDeitySet.has('archfiend')) {
    reverse666 = true;
    full666DamageImmunity = true;
    if (deadline >= 10) sixChancePercent += 3.0;
  }
  if (unlockedDeitySet.has('beast_tamer')) {
    beastDeityUncapped = true;
    symbolMult += 15.0;
    patternMult += 12.0;
    luck += 28;
    beastXpMult *= 2.0;
    beastSpitCoinsMult *= 1.15;
    if (beastState && beastState.level > BEAST_MAX_BASE_LEVEL) {
      beastOvercapLevels = Math.min(
        BEAST_DEITY_MAX_LEVEL - BEAST_MAX_BASE_LEVEL,
        beastState.level - BEAST_MAX_BASE_LEVEL
      );
      symbolMult += beastOvercapLevels * 1.5;
      patternMult += beastOvercapLevels * 1.2;
      beastOvercapFinalMult = 1 + beastOvercapLevels * 0.07;
      externalFinalMult *= beastOvercapFinalMult;
    }
  }

  // 6.75. Finalize Max HP / Shield Cap (40% Max HP) / Effective HP / Missing HP and resolve ALL Aegis & Bloodfury HP-scaling bonuses ONCE
  maxHp = Math.max(25, maxHp);
  const maxShield = Math.max(20, Math.round(maxHp * 0.40));
  const effectiveHp = Math.min(maxHp, Math.max(0, hp));
  const missingHp = Math.max(0, maxHp - effectiveHp);
  const hpRatio = effectiveHp / maxHp;
  const currentHpTens = Math.floor(effectiveHp / 10);
  const missingHpTens = Math.floor(missingHp / 10);

  const aegisHpStacks = Math.min(20, currentHpTens);
  if (aegisTierIdx === 0) {
    aegisCurrentHpBonusSym += aegisHpStacks * 0.16;
    aegisCurrentHpBonusPat += aegisHpStacks * 0.13;
  } else if (aegisTierIdx === 1) {
    aegisCurrentHpBonusSym += aegisHpStacks * 0.50;
    aegisCurrentHpBonusPat += aegisHpStacks * 0.40;
    luck += currentHpTens * 1.4;
  } else if (aegisTierIdx === 2) {
    aegisCurrentHpBonusSym += aegisHpStacks * 1.25;
    aegisCurrentHpBonusPat += aegisHpStacks * 1.00;
    luck += currentHpTens * 2.2;
  } else if (aegisTierIdx === 3) {
    aegisCurrentHpBonusSym += aegisHpStacks * 3.20;
    aegisCurrentHpBonusPat += aegisHpStacks * 2.56;
    luck += currentHpTens * 3.6;
  } else if (aegisTierIdx >= 4) {
    aegisCurrentHpBonusSym += aegisHpStacks * 5.00;
    aegisCurrentHpBonusPat += aegisHpStacks * 4.00;
    luck += aegisHpStacks * 5.2;
  }
  aegisCurrentHpBonusSym += aegisCharmSymPer10 * aegisHpStacks;
  aegisCurrentHpBonusPat += aegisCharmPatPer10 * aegisHpStacks;
  // Anti-double-dip: Aegis HP scaling drops to 50% effectiveness when HP <= 50%
  if (hpRatio <= 0.50) {
    aegisCurrentHpBonusSym *= 0.5;
    aegisCurrentHpBonusPat *= 0.5;
  }

  const bfTraitStacks = Math.min(14, missingHpTens);
  if (bloodfuryTierIdx === 0) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 0.22;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 0.18;
    luck += bfTraitStacks * 1.26;
  } else if (bloodfuryTierIdx === 1) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 0.63;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 0.50;
    luck += bfTraitStacks * 2.4;
    if (hpRatio <= 0.6) bonusSpinsPerRound += 1;
  } else if (bloodfuryTierIdx === 2) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 1.70;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 1.36;
    luck += bfTraitStacks * 5.0;
    if (hpRatio <= 0.4) externalFinalMult *= 1.10;
  } else if (bloodfuryTierIdx === 3) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 4.10;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 3.28;
    luck += bfTraitStacks * 9.2;
    if (hpRatio <= 0.4) externalFinalMult *= 1.20;
  } else if (bloodfuryTierIdx >= 4) {
    bloodfuryMissingHpBonusSym += bfTraitStacks * 7.80;
    bloodfuryMissingHpBonusPat += bfTraitStacks * 6.24;
    luck += bfTraitStacks * 13.5;
    if (hpRatio <= 0.4) externalFinalMult *= 1.30;
  }
  bloodfuryMissingHpBonusSym += bfCharmSymPer10 * bfTraitStacks;
  bloodfuryMissingHpBonusPat += bfCharmPatPer10 * bfTraitStacks;
  luck += bfAugLuckPer10 * bfTraitStacks;

  if (unlockedDeitySet.has('bloodfury')) {
    bloodfuryMissingHpBonusSym *= 1.15;
    bloodfuryMissingHpBonusPat *= 1.15;
  }

  if (hasMartyrDice && hpRatio <= 0.65) {
    patternValues.jackpot += 6.0;
    doomsdayExtraCells += 1;
  }
  if (hasHeartOfCrimsonAbyss && hpRatio <= 0.4) {
    externalFinalMult *= 1.14;
  }
  if (hasGoldBerserkerPact && hpRatio <= 0.4) {
    bonusSpinsPerRound += 1;
  }
  if (hasPrismaticCrimsonAscension && hpRatio <= 0.4) {
    externalFinalMult *= 1.16;
  }

  aegisCurrentHpBonusSym = Math.round(aegisCurrentHpBonusSym * 100) / 100;
  aegisCurrentHpBonusPat = Math.round(aegisCurrentHpBonusPat * 100) / 100;
  bloodfuryMissingHpBonusSym = Math.round(bloodfuryMissingHpBonusSym * 100) / 100;
  bloodfuryMissingHpBonusPat = Math.round(bloodfuryMissingHpBonusPat * 100) / 100;

  symbolMult += aegisCurrentHpBonusSym + bloodfuryMissingHpBonusSym;
  patternMult += aegisCurrentHpBonusPat + bloodfuryMissingHpBonusPat;

  let sixBlockChance =
    roundBuffs.blockAllSixesThisRound || contrabandSilverBullets
      ? 1.0
      : 1 - sixNonBlockProb;

  // 7. Apply Active Boss Modifiers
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
      case 'golden_gambit':
        // Evaluated during payout phase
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
    externalFinalMult *= 1.25;
  }
  const finalPayoutMultiplier =
    Math.round((1 + traitFinalBonus) * externalFinalMult * 100) / 100;

  // Clamp caps cleanly
  if (hasVoidBreakerAugment) {
    spinTaxRate *= 0.55;
  }
  xpCostDiscount = Math.min(0.75, xpCostDiscount);
  rerollDiscount = Math.min(0.75, rerollDiscount);
  hpCostDiscount = Math.min(0.75, hpCostDiscount);
  hpDamageReduction = Math.min(0.75, hpDamageReduction);
  contrabandDiscount = Math.min(0.75, contrabandDiscount);
  ambushDryFreeSpinChance = Math.min(0.85, ambushDryFreeSpinChance);
  spinTaxRate = Math.min(0.55, spinTaxRate);
  sixBlockChance = Math.min(1.0, Math.max(0, sixBlockChance));
  const sixWipeLossRate = reverse666 ? 0 : Math.max(0.2, 1 - Math.min(0.8, sixWipeReduction));
  sixChancePercent = deadline < 10 ? 0 : Math.max(0, Math.min(24, sixChancePercent));

  symbolMult = Math.round(symbolMult * 100) / 100;
  patternMult = Math.round(patternMult * 100) / 100;
  sixChancePercent = Math.round(sixChancePercent * 100) / 100;

  doomsdayMinFace = Math.min(6, Math.max(1, doomsdayMinFace));
  doomsdayJackpotBonus = Math.round(doomsdayJackpotBonus * 100) / 100;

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

  maxHp = Math.max(25, maxHp);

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
    full666DamageImmunity,
    sixPayoutPerSymbol,
    xpBonusPerDeadline,
    finalPayoutMultiplier,
    ambushLuckPerDry,
    ambushBurstPerDry,
    ambushSuppressHorS,
    ambushCanSuppressDiag,
    ambushSuppressDiag,
    ambushDryFreeSpinChance,
    ambushKeepStreakRatio,
    clockworkRedButtonBonus,
    clockworkActiveRedButtonMult,
    tributeTier,
    tributePointMultiplier,
    tributeFlatPerSpin,
    tributeStreakBonusRate,
    tributeHoardMax,
    tributeHoardSymBonus,
    tributeHoardPatBonus,
    tributeHoardLuckBonus,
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
    maxHp,
    maxShield,
    effectiveHp,
    missingHp,
    currentShield: Math.min(maxShield, shield),
    shieldPerDeadline,
    shieldPerRound,
    healOnPayoff,
    hpCostDiscount,
    hpDamageReduction,
    sixSixSixHpDamage: getSixSixSixHpDamage(deadline, hpDamageReduction),
    aegisTier,
    bloodfuryTier,
    aegisCurrentHpBonusSym,
    aegisCurrentHpBonusPat,
    bloodfuryMissingHpBonusSym,
    bloodfuryMissingHpBonusPat,
    fourHorsemenTier,
    fourHorsemenActive,
    hasObsidianWarhorse,
    beastTamerActive,
    beastDeityUncapped,
    beastOvercapLevels,
    beastOvercapFinalMult,
    beastMaxEatStacks,
    beastBonusSymMult,
    beastBonusPatMult,
    beastBonusLuck,
    beastXpBonusFlat,
    beastXpMult,
    beastSpitCoinsMult,
    beastSpitPercent,
    beastSpitLevelMult,
    beastPerEatSymScale,
    beastPerEatPatScale,
    beastPerLvSymScale,
    beastPerLvPatScale,
    beastPerLvLuckScale,
    unlockedDeities: Array.from(unlockedDeitySet),
    activeTraits,
    drySpinStreak,
  };
}

export function getEffectiveHpCost(baseCost: number | undefined, discount: number): number {
  if (!baseCost || baseCost <= 0) return 0;
  return Math.max(1, Math.round(baseCost * (1 - discount)));
}

export function getHpStatusMeta(hp: number, maxHp: number): {
  tier: 'healthy' | 'caution' | 'critical' | 'dead';
  label: string;
} {
  if (hp <= 0) return { tier: 'dead', label: 'KIỆT SỨC' };
  const pct = hp / maxHp;
  if (pct <= 0.3) return { tier: 'critical', label: 'NGUY KỊCH' };
  if (pct <= 0.5) return { tier: 'caution', label: 'BÁO ĐỘNG' };
  return { tier: 'healthy', label: 'ỔN ĐỊNH' };
}

export function calculateUnpaidDebtHpLoss(
  coins: number,
  debt: number,
  hp: number,
  maxHp: number,
  shield: number,
  hpDamageReduction: number
): import('../types/game').UnpaidDebtPenalty {
  const missing = Math.max(0, debt - coins);
  if (missing <= 0) {
    return {
      missingDebt: 0,
      missingRatio: 0,
      missingPercentExact: 0,
      missingPercentLabel: '0%',
      rawHpLoss: 0,
      shieldAbsorbed: 0,
      remainingShield: shield,
      hpLoss: 0,
      remainingHp: hp,
      isLethal: false,
    };
  }

  const missingRatio = missing / debt;
  const missingPct = missingRatio * 100;
  const label = missingPct % 1 === 0 ? `${missingPct}%` : `${missingPct.toFixed(1)}%`;
  
  const baseHpDamage = Math.max(1, Math.round(maxHp * missingRatio));
  const rawHpLoss = Math.max(1, Math.round(baseHpDamage * (1 - hpDamageReduction)));
  const shieldAbsorbed = Math.min(shield, rawHpLoss);
  const hpLoss = Math.max(0, rawHpLoss - shieldAbsorbed);
  const remainingShield = shield - shieldAbsorbed;
  const remainingHp = Math.max(0, hp - hpLoss);
  
  return {
    missingDebt: missing,
    missingRatio,
    missingPercentExact: missingPct,
    missingPercentLabel: label,
    rawHpLoss,
    shieldAbsorbed,
    remainingShield,
    hpLoss,
    remainingHp,
    isLethal: remainingHp <= 0,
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
  isL?: boolean;
}
const COMPILED_PATTERNS: CompiledPatternEntry[] = PATTERN_EVAL_ORDER.map((patternId) => {
  const def = PATTERNS[patternId];
  return {
    patternId,
    patternName: def.name,
    patternCode: def.code,
    isL: isLShapePattern(patternId),
    instances: def.instances.map((cells) => {
      let mask = 0;
      for (let i = 0; i < cells.length; i++) {
        mask |= 1 << (cells[i].row * 5 + cells[i].col);
      }
      return { cells, mask, c0: cells[0].row * 5 + cells[0].col, length: cells.length };
    }),
  };
});

const _cdfScratch = [0, 0, 0, 0, 0, 0, 0];

export function generateSpinGrid(
  stats: ComputedStats,
  activeBoss: BossDef | null,
  currentRound: number,
  frozenCells: FrozenCell[]
): {
  grid: SymbolId[][];
  lockedCells: PatternCoord[];
  sixesBlockedCount: number;
  purifiedSixCells: PatternCoord[];
} {
  const totalW = buildWeightCDF(stats.symbolWeights, _cdfScratch);
  
  const grid: SymbolId[][] = [
    [
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
    [
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
    [
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW), pickFromCDF(_cdfScratch, totalW),
      pickFromCDF(_cdfScratch, totalW),
    ],
  ];

  for (const fc of frozenCells) {
    if (grid[fc.row] && grid[fc.row][fc.col] !== undefined) {
      grid[fc.row][fc.col] = fc.symbolId;
    }
  }

  const effectiveLuck = stats.luck > 0 ? stats.luck : 0;
  const luckPower = effectiveLuck * 0.68;
  
  // PITY SYSTEM
  let clusterTriggerChance = Math.min(0.95, 0.22 + luckPower * 0.011);
  if (stats.drySpinStreak >= 5) {
    clusterTriggerChance = 1.0; 
  }

  if (Math.random() < clusterTriggerChance) {
    const chosenSym = pickFromCDF(_cdfScratch, totalW);
    const tierRoll = Math.random() * 100;

    const jackpotChance = Math.min(18, Math.max(0.2, (luckPower - 32) * 0.13));
    const grandChance = Math.min(32, Math.max(2, luckPower * 0.2));
    const advChance = Math.min(45, Math.max(9, 7 + luckPower * 0.46));

    let seedPatternId: PatternId = 'hor_s';
    
    if (stats.fourHorsemenActive) {
      if (tierRoll < jackpotChance + grandChance) {
        seedPatternId = 'l_grand';
      } else if (tierRoll < jackpotChance + grandChance + advChance) {
        seedPatternId = 'l_small';
      } else {
        seedPatternId = 'l_corner';
      }
    } else {
      if (tierRoll < jackpotChance) {
        seedPatternId = 'jackpot';
      } else if (tierRoll < jackpotChance + grandChance) {
        seedPatternId = GRAND_POOL[(Math.random() * 4) | 0];
      } else if (tierRoll < jackpotChance + grandChance + advChance) {
        seedPatternId = ADV_POOL[(Math.random() * 6) | 0];
      } else {
        seedPatternId = BASIC_POOL[(Math.random() * 3) | 0];
      }
    }

    const instances = PATTERNS[seedPatternId].instances;
    const picked = instances[(Math.random() * instances.length) | 0];

    for (let i = 0; i < picked.length; i++) {
      const isFrozen = frozenCells.some((fc) => fc.row === picked[i].row && fc.col === picked[i].col);
      if (!isFrozen) {
        grid[picked[i].row][picked[i].col] = chosenSym;
      }
    }

    if (luckPower >= 53 && Math.random() < Math.min(0.62, (luckPower - 53) * 0.0068)) {
      const secondSym = Math.random() < 0.55 ? chosenSym : pickFromCDF(_cdfScratch, totalW);
      let pid: PatternId;
      if (stats.fourHorsemenActive) {
        pid = 'l_corner';
      } else {
        pid = SECOND_POOL[(Math.random() * 4) | 0];
      }
      const inst = PATTERNS[pid].instances;
      const cells = inst[(Math.random() * inst.length) | 0];
      for (let i = 0; i < cells.length; i++) {
        const isFrozen = frozenCells.some((fc) => fc.row === cells[i].row && fc.col === cells[i].col);
        if (!isFrozen) {
          grid[cells[i].row][cells[i].col] = secondSym;
        }
      }
    }
  }

  const lockedCells: PatternCoord[] = [];
  let lockedMask = 0;
  if (activeBoss && !stats.contrabandBossBreaker) {
    if (activeBoss.modifierType === 'lock_cells') {
      const lockCount = Math.min(5, Math.round(activeBoss.modifierPower));
      if (lockCount >= 4) {
        lockedCells.push(
          { row: 0, col: 0 }, { row: 0, col: 4 }, { row: 2, col: 0 }, { row: 2, col: 4 }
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

  let sixesBlockedCount = 0;
  const purifiedSixCells: PatternCoord[] = [];
  const hasMichaelisDeity = stats.unlockedDeities.includes('exorcist');
  if (stats.sixChancePercent > 0) {
    const direct666Roll = Math.random() * 100 < stats.sixChancePercent;

    if (direct666Roll) {
      for (let i = 0; i < 3; i++) {
        const col = CENTER_THREE_COLS[i];
        if ((lockedMask & (1 << (5 + col))) !== 0) continue;
        if (frozenCells.some((fc) => fc.row === 1 && fc.col === col)) continue;
        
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
        if (frozenCells.some((fc) => fc.row === 1 && fc.col === col)) continue;
        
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
const _matchedMasksFlat = new Int32Array(7 * 96);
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
  purifiedSixCells: PatternCoord[] = [],
  beastState: BeastState | undefined,
  nextSpinsRemaining: number,
  frozenCells: FrozenCell[] = []
): SpinResult {
  const hasDeity = (id: TraitId) => stats.unlockedDeities.includes(id);
  const deityEffects: DeitySpinEffect[] = [];
  const beastEv: BeastSpinEvent | undefined = undefined;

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

  const setCellSym = (r: number, c: number, newSym: SymbolId) => {
    const cellIdx = r * 5 + c;
    const bit = 1 << cellIdx;
    const oldIdx = _flatSymScratch[cellIdx];
    if (oldIdx <= 6) {
      _symMaskScratch[oldIdx] &= ~bit;
    }
    const nextIdx = CORE_SYMBOL_INDEX[newSym];
    if (nextIdx <= 6) {
      _symMaskScratch[nextIdx] |= bit;
    }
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

  const bossModType = activeBoss?.modifierType;
  const bossModPow = activeBoss?.modifierPower ?? 0;

  // --- DOOMSDAY DICE PHASE (Runs BEFORE Beast eating & skills so converted cells participate cleanly) ---
  const ambushTierForSpin =
    stats.activeTraits.find((t) => t.trait.id === 'ambush')?.activeTierIndex ?? -1;

  let frozenMask = 0;
  for (let i = 0; i < frozenCells.length; i++) {
    frozenMask |= 1 << (frozenCells[i].row * 5 + frozenCells[i].col);
  }
  const baseBlockedMorphMask = lockedMask | frozenMask;

  let doomsdayDiceRolls: number[] | undefined;
  let doomsdayTargetSymbol: CoreSymbolId | undefined;
  let doomsdayConvertedCells: PatternCoord[] | undefined;

  if (stats.doomsdayDiceTier > 0 && stats.doomsdayDiceCount > 0) {
    let existingPatternMask = 0;
    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;

      if (stats.fourHorsemenActive) {
        if (!entry.isL && patternId !== 'jackpot') continue;
      } else {
        if (entry.isL) continue;
      }

      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      if (ambushTierForSpin >= 1 && patternId === 'vert') continue;
      if (stats.ambushSuppressDiag && patternId === 'diag') continue;

      if (bossModType === 'disable_basic_patterns') {
        if (patternId === 'hor_s' || patternId === 'vert') continue;
        if (bossModPow >= 2 && (patternId === 'diag' || patternId === 'l_corner')) continue;
      }
      if (bossModType === 'rotating_sovereign' && currentRound === 2 && (patternId === 'hor_s' || patternId === 'vert')) {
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
      if ((baseBlockedMorphMask & bit) !== 0) continue;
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

    const toConvert = Math.min(9, convertBudget, eligibleIndices.length);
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

  // --- BEAST TAMER EATING PHASE (Runs AFTER Doomsday Dice, BEFORE other Deity morphs) ---
  let finalBeastEv: BeastSpinEvent | undefined = undefined;
  let nextBeastState = beastState ? { ...beastState } : undefined;
  const blazingSevenCells: PatternCoord[] = [];
  let eatenMask = 0;

  if (stats.beastTamerActive && nextBeastState && nextBeastState.beastId) {
    let existingPatternMask = 0;
    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;

      if (stats.fourHorsemenActive) {
        if (!entry.isL && patternId !== 'jackpot') continue;
      } else {
        if (entry.isL) continue;
      }

      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      if (ambushTierForSpin >= 1 && patternId === 'vert') continue;
      if (stats.ambushSuppressDiag && patternId === 'diag') continue;

      if (bossModType === 'disable_basic_patterns') {
        if (patternId === 'hor_s' || patternId === 'vert') continue;
        if (bossModPow >= 2 && (patternId === 'diag' || patternId === 'l_corner')) continue;
      }
      if (bossModType === 'rotating_sovereign' && currentRound === 2 && (patternId === 'hor_s' || patternId === 'vert')) {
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

    const bId = nextBeastState.beastId;
    let allowedSyms: SymbolId[] = [];
    let xpPerEat = 0;
    const baseSpitMult = stats.beastSpitPercent * stats.beastSpitLevelMult * stats.beastSpitCoinsMult;
    const effectiveSpitScale = stats.symbolMult * stats.patternMult * stats.finalPayoutMultiplier;
    let accentHex = '#A3E635';

    if (bId === 'beast_deer') {
      allowedSyms = ['lemon', 'cherry', 'clover'];
      xpPerEat = 3 + stats.beastXpBonusFlat;
      accentHex = '#4ADE80';
    } else if (bId === 'beast_cat') {
      allowedSyms = ['bell', 'chest', 'diamond'];
      xpPerEat = 4 + stats.beastXpBonusFlat;
      accentHex = '#FACC15';
    } else if (bId === 'beast_dragon') {
      allowedSyms = ['seven', 'six'];
      xpPerEat = 11 + stats.beastXpBonusFlat;
      accentHex = '#F97316';
    }

    const eatenCells: PatternCoord[] = [];
    const eatenSymbols: SymbolId[] = [];
    let actualFedCount = 0;
    let totalXpGained = 0;
    let totalSpitCoins = 0;

    let deerHealedHp = 0;
    let deerShieldGained = 0;
    let deerCloverBonusGained = 0;

    let catTicketsGained = 0;
    let catTributeGained = 0;
    let catBlackCoinsGained = 0;

    const waterMorphCells: PatternCoord[] = [];
    const waterMorphSymbols: SymbolId[] = [];
    let tidalStacksGained = 0;

    const iceFrozenCells: FrozenCell[] = [];
    let iceTargetSymbol: CoreSymbolId | undefined = undefined;
    let iceTriggered = false;

    let fireHpBurned = 0;
    let blazingSevenMask = 0;

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((lockedMask & bit) !== 0) continue;
        if ((frozenMask & bit) !== 0) continue;
        if ((existingPatternMask & bit) !== 0) continue;
        // Never chain-re-eat cells just scorched into Blazing Red 7s in this same loop
        if ((blazingSevenMask & bit) !== 0) continue;

        const sym = grid[r][c];
        if (sym === 'six' && bId === 'beast_dragon' && r === 1 && c >= 1 && c <= 3) {
          // Dragon eats 6s, but CANNOT eat a 6 if it's part of a 6-6-6 trigger
          if (triggered666) continue;
        }

        if (allowedSyms.includes(sym)) {
          actualFedCount += 1;
          eatenCells.push({ row: r, col: c });
          eatenSymbols.push(sym);
          const sVal = sym === 'six' ? 0 : stats.symbolValues[sym as CoreSymbolId] || 0;
          totalSpitCoins += sVal * baseSpitMult * effectiveSpitScale;

          if (nextBeastState.evolved) {
            nextBeastState.evoCounter += 1;

            if (bId === 'beast_deer' && nextBeastState.evoCounter >= 3) {
              nextBeastState.evoCounter = 0;
              deerHealedHp += 1; // +1 HP base
            }
            if (bId === 'beast_cat' && nextBeastState.evoCounter >= 4) {
              nextBeastState.evoCounter = 0;
              // Smart resolve for cat fortune
              if (stats.tributeTier > 0 && stats.tributeTier >= stats.contrabandTier) {
                catTributeGained += 30;
              } else if (stats.contrabandTier > 0 && stats.contrabandTier >= stats.tributeTier) {
                catBlackCoinsGained += 5;
              } else {
                catTicketsGained += 1;
              }
            }
            if (bId === 'beast_dragon') {
              if (nextBeastState.dragonForm === 'water') {
                if (sym === 'six') {
                  // Morph 6 to non-six horizontal neighbor (prefer unlocked left/right, fallback to any non-six neighbor)
                  let targetNeighborSym: CoreSymbolId | null = null;
                  const leftBit = c > 0 ? 1 << (r * 5 + (c - 1)) : 0;
                  const rightBit = c < 4 ? 1 << (r * 5 + (c + 1)) : 0;
                  if (c > 0 && (lockedMask & leftBit) === 0 && grid[r][c - 1] !== 'six') {
                    targetNeighborSym = grid[r][c - 1] as CoreSymbolId;
                  } else if (c < 4 && (lockedMask & rightBit) === 0 && grid[r][c + 1] !== 'six') {
                    targetNeighborSym = grid[r][c + 1] as CoreSymbolId;
                  } else if (c > 0 && grid[r][c - 1] !== 'six') {
                    targetNeighborSym = grid[r][c - 1] as CoreSymbolId;
                  } else if (c < 4 && grid[r][c + 1] !== 'six') {
                    targetNeighborSym = grid[r][c + 1] as CoreSymbolId;
                  }
                  if (targetNeighborSym) {
                    setCellSym(r, c, targetNeighborSym);
                    waterMorphCells.push({ row: r, col: c });
                    waterMorphSymbols.push(targetNeighborSym);
                    eatenCells.pop();
                    eatenSymbols.pop();
                  }
                } else if (sym === 'seven') {
                  // Thủy Long Vương thực sự ăn Số 7 lẻ và tích +1 tầng Thủy Triều
                  tidalStacksGained += 1;
                }
              } else if (nextBeastState.dragonForm === 'ice') {
                // Hàn Băng Long thực sự ăn Số 6/Số 7 lẻ chưa đóng băng, rồi đóng băng các ô chủ lực còn lại
                iceTriggered = true;
              } else if (nextBeastState.dragonForm === 'fire') {
                if (sym === 'six') {
                  setCellSym(r, c, 'seven');
                  fireHpBurned += 3;
                  blazingSevenMask |= bit;
                  blazingSevenCells.push({ row: r, col: c });
                  eatenCells.pop();
                  eatenSymbols.pop();
                } else if (sym === 'seven') {
                  // Viêm Ngục Long thực sự ăn Số 7 lẻ, đồng thời thiêu cháy 2 ô thấp nhất thành Số 7 Đỏ
                  const candidates: { r: number; c: number; val: number }[] = [];
                  for (let fr = 0; fr < 3; fr++) {
                    for (let fc = 0; fc < 5; fc++) {
                      const b = 1 << (fr * 5 + fc);
                      if ((lockedMask & b) !== 0) continue;
                      if ((frozenMask & b) !== 0) continue;
                      if ((blazingSevenMask & b) !== 0) continue;
                      if (eatenCells.some((ec) => ec.row === fr && ec.col === fc)) continue;
                      const s2 = grid[fr][fc];
                      if (s2 === 'six' || s2 === 'seven') continue;
                      candidates.push({ r: fr, c: fc, val: stats.symbolValues[s2 as CoreSymbolId] || 0 });
                    }
                  }
                  candidates.sort((a, b) => a.val - b.val);
                  const burnCount = Math.min(1, candidates.length);
                  for (let i = 0; i < burnCount; i++) {
                    const tar = candidates[i];
                    const tb = 1 << (tar.r * 5 + tar.c);
                    setCellSym(tar.r, tar.c, 'seven');
                    blazingSevenMask |= tb;
                    blazingSevenCells.push({ row: tar.r, col: tar.c });
                  }
                }
              }
            }
          }

          totalXpGained += xpPerEat * stats.beastXpMult;
        }
      }
    }

    // Resolve Deer Overheal to Shield (+1) or Clover Bonus (+1)
    if (deerHealedHp > 0) {
      const missing = Math.max(0, stats.maxHp - stats.effectiveHp);
      if (deerHealedHp > missing) {
        const excess = deerHealedHp - missing;
        deerHealedHp = missing;
        if (Math.random() < 0.5) {
          deerShieldGained = excess;
        } else {
          deerCloverBonusGained = excess;
          nextBeastState.permanentCloverBonus += excess;
        }
      }
    }

    // Populate eatenMask BEFORE Ice Dragon freezes remaining cells so eaten cells are never frozen
    if (eatenCells.length > 0) {
      for (const cell of eatenCells) {
        const cellIdx = cell.row * 5 + cell.col;
        const bit = 1 << cellIdx;
        eatenMask |= bit;
        const oldIdx = _flatSymScratch[cellIdx];
        if (oldIdx <= 6) {
          _symMaskScratch[oldIdx] &= ~bit;
        }
        _flatSymScratch[cellIdx] = 8;
      }
    }

    // Ice Dragon persists up to 2 frozen cells within the round and freezes up to 1 new cell on trigger
    if (nextBeastState.dragonForm === 'ice' && (iceTriggered || frozenCells.length > 0)) {
      let maxW = -1;
      let target: CoreSymbolId = 'seven';
      for (const s of CORE_SYMBOL_IDS) {
        const w = stats.symbolWeights[s] || 0;
        if (w > maxW) {
          maxW = w;
          target = s;
        }
      }
      iceTargetSymbol = target;

      const carriedFrozen: FrozenCell[] = [];
      let carriedMask = 0;
      for (const fc of frozenCells) {
        const b = 1 << (fc.row * 5 + fc.col);
        if (
          carriedFrozen.length < 2 &&
          (lockedMask & b) === 0 &&
          (eatenMask & b) === 0 &&
          grid[fc.row][fc.col] === fc.symbolId
        ) {
          carriedFrozen.push({ row: fc.row, col: fc.col, symbolId: fc.symbolId });
          carriedMask |= b;
        }
      }

      if (iceTriggered && carriedFrozen.length < 2) {
        const newCandidates: FrozenCell[] = [];
        for (let fr = 0; fr < 3; fr++) {
          for (let fc = 0; fc < 5; fc++) {
            const b = 1 << (fr * 5 + fc);
            if (
              (lockedMask & b) === 0 &&
              (eatenMask & b) === 0 &&
              (carriedMask & b) === 0 &&
              grid[fr][fc] === target
            ) {
              newCandidates.push({ row: fr, col: fc, symbolId: target });
            }
          }
        }

        for (let i = newCandidates.length - 1; i > 0; i--) {
          const j = (Math.random() * (i + 1)) | 0;
          const tmp = newCandidates[i];
          newCandidates[i] = newCandidates[j];
          newCandidates[j] = tmp;
        }

        const maxNewAllowed = Math.min(1, Math.max(0, 2 - carriedFrozen.length));
        iceFrozenCells.push(...carriedFrozen, ...newCandidates.slice(0, maxNewAllowed));
      } else {
        iceFrozenCells.push(...carriedFrozen);
      }
    }

    // Update Water Dragon tidal stacks earned on this spin
    if (tidalStacksGained > 0) {
      nextBeastState.tidalStacks += tidalStacksGained;
    }

    let leveledUp = false;
    let justEvolved = false;
    let needsDragonChoice = false;

    if (actualFedCount > 0) {
      const maxEatCap = bId === 'beast_dragon' ? 160 : 800;
      nextBeastState.totalEaten += actualFedCount;
      nextBeastState.eatStatStacks = Math.min(
        maxEatCap,
        nextBeastState.eatStatStacks + actualFedCount
      );
    }

    if (totalXpGained > 0) {
      const maxLv = stats.beastDeityUncapped
        ? BEAST_DEITY_MAX_LEVEL
        : BEAST_MAX_BASE_LEVEL;
      if (nextBeastState.level < maxLv) {
        nextBeastState.xp += totalXpGained;
        while (nextBeastState.xp >= BEAST_XP_PER_LEVEL && nextBeastState.level < maxLv) {
          nextBeastState.xp -= BEAST_XP_PER_LEVEL;
          nextBeastState.level += 1;
          leveledUp = true;
        }
        if (nextBeastState.level >= maxLv) {
          nextBeastState.xp = 0;
        }
      } else {
        nextBeastState.xp = 0;
      }

      if (nextBeastState.level >= BEAST_MAX_BASE_LEVEL && !nextBeastState.evolved) {
        if (bId === 'beast_dragon') {
          needsDragonChoice = true;
          // Evolve is deferred until modal choice
        } else {
          nextBeastState.evolved = true;
          justEvolved = true;
        }
      }
    }

    if (
      actualFedCount > 0 ||
      iceFrozenCells.length > 0 ||
      blazingSevenCells.length > 0 ||
      waterMorphCells.length > 0
    ) {
      finalBeastEv = {
        beastId: bId,
        beastDisplayName: getBeastDisplayName(nextBeastState),
        eatenCells,
        eatenSymbols,
        eatenCount: actualFedCount,
        xpGained: Math.round(totalXpGained),
        levelBefore: beastState.level,
        levelAfter: nextBeastState.level,
        leveledUp,
        justEvolved,
        needsDragonChoice,
        coinsSpit: Math.round(totalSpitCoins),
        accentHex,
        summary: `Thần Thú ăn ${actualFedCount} ô lẻ.`,
        deerHealedHp,
        deerShieldGained,
        deerCloverBonusGained,
        catTicketsGained,
        catTributeGained,
        catBlackCoinsGained,
        waterMorphCells,
        waterMorphSymbols,
        tidalStacksGained,
        tidalPoolAdded: 0, // calculated during payout
        tidalPoolReleased: 0, // calculated after tax & free-spin refund check
        tidalReleaseMultiplier: 1.0,
        iceFrozenCells,
        iceTargetSymbol,
        fireBlazingCells: blazingSevenCells,
        fireHpBurned,
      };
    }
  }

  let jackpotTriggered = false;
  let sylvanisFruitBoostTriggered = false;
  let deityBonusTickets = 0;

  const topTreasureSym: CoreSymbolId =
    stats.symbolValues.seven >= stats.symbolValues.diamond ? 'seven' : 'diamond';

  let blazingSevenMaskForDeity = 0;
  for (let i = 0; i < blazingSevenCells.length; i++) {
    blazingSevenMaskForDeity |= 1 << (blazingSevenCells[i].row * 5 + blazingSevenCells[i].col);
  }
  let iceFrozenMaskForDeity = 0;
  if (finalBeastEv?.iceFrozenCells && finalBeastEv.iceFrozenCells.length > 0) {
    for (let i = 0; i < finalBeastEv.iceFrozenCells.length; i++) {
      const fc = finalBeastEv.iceFrozenCells[i];
      iceFrozenMaskForDeity |= 1 << (fc.row * 5 + fc.col);
    }
  }
  const blockedMorphMask = lockedMask | frozenMask | eatenMask | blazingSevenMaskForDeity | iceFrozenMaskForDeity;

  if (hasDeity('orchard')) {
    const candidates: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((blockedMorphMask & bit) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === 'lemon' || sym === 'cherry' || sym === 'clover') continue;
        candidates.push({ row: r, col: c });
      }
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }
    const sprouted = candidates.slice(0, 1);
    for (const cell of sprouted) {
      setCellSym(cell.row, cell.col, 'clover');
    }
    if (Math.random() < 0.15) {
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

  if (hasDeity('gilded')) {
    const col = (Math.random() * 5) | 0;
    const gildedCells: PatternCoord[] = [];
    for (let r = 0; r < 2; r++) {
      const bit = 1 << (r * 5 + col);
      if ((blockedMorphMask & bit) !== 0) continue;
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
        summary: `Dát vàng 2 ô Cột ${col + 1} thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: gildedCells,
        affectedCol: col,
      });
    }
  }

  if (hasDeity('geometer')) {
    const mirroredCells: PatternCoord[] = [];
    for (let r = 0; r < 2; r++) {
      const bit0 = 1 << (r * 5 + 0);
      const bit4 = 1 << (r * 5 + 4);
      if (((lockedMask | eatenMask) & bit0) !== 0 || (blockedMorphMask & bit4) !== 0) continue;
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
        summary: 'Phản chiếu laser Cột 1 → Cột 5 · ×1.18 Mẫu ≥4 ô!',
        affectedCells: mirroredCells,
      });
    }
  }

  if (hasDeity('scholar')) {
    const upgradable: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((blockedMorphMask & bit) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === topTreasureSym) continue;
        upgradable.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    upgradable.sort((a, b) => a.val - b.val);
    const chosen = upgradable.slice(0, 1);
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

  if (hasDeity('alchemist')) {
    let bestRow = -1;
    let bestSym: CoreSymbolId = topTreasureSym;
    let bestScore = -1;
    for (let r = 0; r < 3; r++) {
      const counts: Partial<Record<CoreSymbolId, number>> = {};
      for (let c = 0; c < 5; c++) {
        if (((lockedMask | eatenMask) & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six') continue;
        counts[sym] = (counts[sym] ?? 0) + 1;
      }
      for (const sKey in counts) {
        const sym = sKey as CoreSymbolId;
        const cnt = counts[sym] ?? 0;
        if (cnt >= 2 && cnt < 3) {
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
        if (((lockedMask | eatenMask) & (1 << (bestRow * 5 + c))) !== 0) continue;
        if (grid[bestRow][c] === bestSym) existing += 1;
      }
      const changed: PatternCoord[] = [];
      for (let c = 0; c < 5 && existing < 3; c++) {
        if ((blockedMorphMask & (1 << (bestRow * 5 + c))) !== 0) continue;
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
          summary: `Giả kim Hàng ${bestRow + 1} thành 3 ô ${SYMBOLS[bestSym].shortName}!`,
          affectedCells: changed,
          affectedRow: bestRow,
        });
      }
    }
  }

  if (hasDeity('ambush') && drySpinStreak >= 3) {
    const slashed: PatternCoord[] = [];
    for (let c = 1; c <= 3; c++) {
      if ((blockedMorphMask & (1 << (5 + c))) !== 0) continue;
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
        summary: `Trảm Ảnh 3 ô giữa Hàng 2 thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: slashed,
        affectedRow: 1,
      });
    }
  }

  if (hasDeity('contraband')) {
    const targets: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((blockedMorphMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === topTreasureSym) continue;
        targets.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    targets.sort((a, b) => a.val - b.val);
    const blasted: PatternCoord[] = [];
    for (const t of targets.slice(0, 1)) {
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

  if (hasDeity('blessed')) {
    const pool: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((blockedMorphMask & (1 << (r * 5 + c))) !== 0) continue;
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
    const beamed = pool.slice(0, 1);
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
        summary: `Thánh Quang hóa ${beamed.length} ô thành ${SYMBOLS[stats.blessedSymbol].shortName} (×1.20)!`,
        affectedCells: beamed,
      });
    }
  }

  // Aegis-Prime active spin power: when Shield >= 25, morph 1 weakest cell into Diamond/Seven
  if (hasDeity('aegis') && stats.currentShield >= 25) {
    const targets: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((blockedMorphMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === topTreasureSym) continue;
        targets.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    targets.sort((a, b) => a.val - b.val);
    if (targets.length > 0) {
      const t = targets[0];
      setCellSym(t.row, t.col, topTreasureSym);
      const d = DEITIES.aegis;
      deityEffects.push({
        traitId: 'aegis',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Quang Thuẫn (≥25 Khiên) hóa 1 ô thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: [{ row: t.row, col: t.col }],
      });
    }
  }

  // Vaelor-Huyết Đế active spin power: when HP <= 55%, morph 1 weakest cell into Seven
  if (hasDeity('bloodfury') && stats.effectiveHp / Math.max(1, stats.maxHp) <= 0.55) {
    const targets: { row: number; col: number; val: number }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((blockedMorphMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === 'seven') continue;
        targets.push({ row: r, col: c, val: stats.symbolValues[sym] });
      }
    }
    targets.sort((a, b) => a.val - b.val);
    if (targets.length > 0) {
      const t = targets[0];
      setCellSym(t.row, t.col, 'seven');
      const d = DEITIES.bloodfury;
      deityEffects.push({
        traitId: 'bloodfury',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: 'Huyết Tế (≤55% Máu) hóa 1 ô thành Số 7!',
        affectedCells: [{ row: t.row, col: t.col }],
      });
    }
  }

  if (hasDeity('sovereign') && (blockedMorphMask & (1 << 7)) === 0 && grid[1][2] !== 'six' && Math.random() < 0.30) {
    const freq: Partial<Record<CoreSymbolId, number>> = {};
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 1 && c === 2) continue;
        if (((lockedMask | eatenMask) & (1 << (r * 5 + c))) !== 0) continue;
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

  if (hasDeity('exorcist') && sixesBlockedCount > 0) {
    const d = DEITIES.exorcist;
    const purgedCells =
      purifiedSixCells.length > 0
        ? purifiedSixCells
        : [{ row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 }];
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

  // Thanatos-IV: carve a genuine 4-cell L-4 pattern from PATTERNS.l_small.instances
  if (hasDeity('four_horsemen')) {
    const validL4: PatternCoord[][] = [];
    for (const inst of PATTERNS.l_small.instances) {
      let ok = true;
      for (const cell of inst) {
        const bit = 1 << (cell.row * 5 + cell.col);
        if ((blockedMorphMask & bit) !== 0 || grid[cell.row][cell.col] === 'six') {
          ok = false;
          break;
        }
      }
      if (ok) validL4.push(inst);
    }
    if (validL4.length > 0) {
      const chosenL4 = validL4[Math.floor(Math.random() * validL4.length)];
      for (const cell of chosenL4) {
        setCellSym(cell.row, cell.col, topTreasureSym);
      }
      const d = DEITIES.four_horsemen;
      deityEffects.push({
        traitId: 'four_horsemen',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Khắc 1 Chữ L-4 thành ${SYMBOLS[topTreasureSym].shortName}!`,
        affectedCells: chosenL4,
      });
    }
  }

  const cappedAmbushDryStreak = Math.min(8, drySpinStreak);
  const ambushBurstMultiplier =
    cappedAmbushDryStreak > 0 && stats.ambushBurstPerDry > 0
      ? Math.round((1 + cappedAmbushDryStreak * stats.ambushBurstPerDry) * 100) / 100
      : 1;

  let fortuneRoll: number | undefined;
  let tycheCritTriggered = false;
  if (stats.fortuneTier > 0) {
    const hasTyche = hasDeity('fortune');
    const critChance = Math.min(0.95, (hasTyche ? 0.56 : 0.5) + stats.fortuneCritChanceBonus);
    const isCrit = Math.random() < critChance;
    const tycheBonus = hasTyche ? 0.25 : 0;
    if (stats.fortuneTier === 1) fortuneRoll = isCrit ? 1.65 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 2) fortuneRoll = isCrit ? 1.90 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 3) fortuneRoll = isCrit ? 2.20 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 4) fortuneRoll = isCrit ? 2.75 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 5) fortuneRoll = isCrit ? 3.25 + tycheBonus : 0.75;
    else if (stats.fortuneTier === 6) fortuneRoll = isCrit ? 4.00 + tycheBonus : 0.75;
    else fortuneRoll = isCrit ? 5.20 + tycheBonus : 0.75;
    if (hasTyche && isCrit) {
      tycheCritTriggered = true;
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
  const hasThanatos = hasDeity('four_horsemen');

  for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
    const entry = COMPILED_PATTERNS[pIdx];
    const patternId = entry.patternId;

    if (stats.fourHorsemenActive) {
      if (!entry.isL && patternId !== 'jackpot') continue;
    } else {
      if (entry.isL) continue;
    }

    if (stats.ambushSuppressHorS && patternId === 'hor_s') {
      continue;
    }

    if (ambushTierForSpin >= 1 && patternId === 'vert') {
      continue;
    }
    if (stats.ambushSuppressDiag && patternId === 'diag') {
      continue;
    }

    if (bossModType === 'disable_basic_patterns') {
      if (patternId === 'hor_s' || patternId === 'vert') continue;
      if (bossModPow >= 2 && (patternId === 'diag' || patternId === 'l_corner')) continue;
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

      const baseOffset = sIdx * 96;
      const existingCount = _matchedMaskCounts[sIdx];
      let isSubset = false;
      for (let e = 0; e < existingCount; e++) {
        if ((_matchedMasksFlat[baseOffset + e] & inst.mask) === inst.mask) {
          isSubset = true;
          break;
        }
      }
      if (isSubset) continue;

      if (existingCount < 96) {
        _matchedMasksFlat[baseOffset + existingCount] = inst.mask;
        _matchedMaskCounts[sIdx] = existingCount + 1;
      }

      const firstSym = CORE_SYMBOL_IDS[sIdx];
      const symVal = stats.symbolValues[firstSym];
      let patVal = basePatVal;
      
      let blazingSevensInMatch = 0;
      for (const c of inst.cells) {
        if (
          grid[c.row][c.col] === 'seven' &&
          blazingSevenCells.some(bc => bc.row === c.row && bc.col === c.col)
        ) {
          blazingSevensInMatch += 1;
        }
      }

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
      
      let frozenCellsInMatch = 0;
      if (frozenCells.length > 0 && nextBeastState?.dragonForm === 'ice') {
        for (const c of inst.cells) {
          if (frozenCells.some((fc) => fc.row === c.row && fc.col === c.col)) {
            frozenCellsInMatch += 1;
          }
        }
      }

      if (blazingSevensInMatch > 0) {
        patVal = Math.round(patVal * (1 + 0.32 * blazingSevensInMatch) * 100) / 100;
      }
      if (frozenCellsInMatch > 0) {
        patVal = Math.round(patVal * (1 + 0.15 * frozenCellsInMatch) * 100) / 100;
      }

      let deityMatchMult = 1;
      if (
        hasSylvanis &&
        (firstSym === 'lemon' || firstSym === 'cherry' || firstSym === 'clover')
      ) {
        deityMatchMult *= 1.18;
      }
      if (hasEuclidon && inst.length >= 4) {
        deityMatchMult *= 1.18;
      }
      if (hasSeraphiel && firstSym === stats.blessedSymbol) {
        deityMatchMult *= 1.12;
      }
      if (hasThanatos && entry.isL) {
        deityMatchMult *= 1.05;
      }
      if (patternId === 'jackpot') {
        if (stats.doomsdayJackpotBonus > 0) {
          deityMatchMult *= 1 + stats.doomsdayJackpotBonus;
        }
        if (hasAzathoth) {
          deityMatchMult *= 1.10;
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
        blazingSevenCount: blazingSevensInMatch,
      });

      if (patternId === 'jackpot') {
        jackpotTriggered = true;
      }
    }
  }

  if (hasOrpheus && matches.length >= 2) {
    for (let i = 1; i < matches.length; i++) {
      matches[i].payout = Math.round(matches[i].payout * 1.18);
    }
    const d = DEITIES.harmony;
    deityEffects.push({
      traitId: 'harmony',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Vang Âm ×1.18 cho ${matches.length - 1} mẫu phụ!`,
      affectedCells: matches[1].cells,
    });
  }

  if (jackpotTriggered) {
    const rankIdx = Math.min(JACKPOT_RANK_LABELS.length - 1, priorJackpotsCount);
    const rankLabel = JACKPOT_RANK_LABELS[rankIdx];
    const baseJp = matches.find((m) => m.patternId === 'jackpot') ?? matches[0];
    const bonusMult = 0.5 + rankIdx * 0.35;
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
      ? Math.round(sixCount * stats.sixPayoutPerSymbol)
      : 0;

  // Obsidian Warhorse passive: when hitting >= 2 L-shape patterns in one spin, x1.12 payout
  if (stats.hasObsidianWarhorse) {
    let lMatchCount = 0;
    for (let i = 0; i < matches.length; i++) {
      if (!matches[i].isJackpotBonus && isLShapePattern(matches[i].patternId)) {
        lMatchCount += 1;
      }
    }
    if (lMatchCount >= 2) {
      for (let i = 0; i < matches.length; i++) {
        if (!matches[i].isJackpotBonus) {
          matches[i].payout = Math.round(matches[i].payout * 1.12);
        }
      }
    }
  }

  let grossPayout = sixBonusPayout;
  if (finalBeastEv && finalBeastEv.coinsSpit > 0) {
    grossPayout += finalBeastEv.coinsSpit;
  }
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

  if (bossModType === 'phantom_reel' && grossPayout > 0) {
    if (bossModPow === 1 && hasLemonMatch) {
      grossPayout = Math.round(grossPayout * 1.3);
    } else if (bossModPow >= 2 && hasCherryMatch) {
      grossPayout = Math.round(grossPayout * 1.4);
    }
  }

  if (bossModType === 'crimson_bounty' && grossPayout > 0) {
    const bountySixes = (triggered666 ? 0 : sixCount) + sixesBlockedCount;
    if (bountySixes > 0) {
      const perSix = bossModPow === 1 ? 0.25 : bossModPow === 2 ? 0.35 : 0.45;
      grossPayout = Math.round(grossPayout * (1 + bountySixes * perSix));
    }
  }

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

  if (hasDeity('hex666') && sixCount > 0 && grossPayout > 0) {
    const mult = Math.pow(1.07, sixCount);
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
        { row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 },
      ],
    });
  }

  if (hasDeity('archfiend') && sixCount > 0 && grossPayout > 0) {
    grossPayout = Math.round(grossPayout * 1.16);
    const d = DEITIES.archfiend;
    deityEffects.push({
      traitId: 'archfiend',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Ngai Vàng Lửa Ngục ×1.16 thưởng!',
      affectedCells: [
        { row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 },
      ],
    });
  }

  let taxDeducted =
    stats.spinTaxRate > 0 ? Math.floor(grossPayout * stats.spinTaxRate) : 0;

  if (hasDeity('cursed') && matches.length > 0 && taxDeducted > 0 && Math.random() < 0.25) {
    taxDeducted = 0;
    grossPayout = Math.round(grossPayout * 1.15);
    const d = DEITIES.cursed;
    deityEffects.push({
      traitId: 'cursed',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Đốt 100% thuế thành lửa huyết tế ×1.15!',
      affectedCells: matches[0].cells,
    });
  }

  let netPayout = Math.max(0, grossPayout - taxDeducted);

  let deityDividendCoins = 0;
  if (hasDeity('tycoon') && matches.length > 0 && currentCoins > 0) {
    const cap = Math.max(100, Math.round((deadlineDebt || 500) * 0.06));
    deityDividendCoins = Math.min(cap, Math.round(currentCoins * 0.035));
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

  if (tycheCritTriggered && matches.length > 0) {
    let extraT = 0;
    if (Math.random() < 0.2) {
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
  if (finalBeastEv && finalBeastEv.catTicketsGained > 0) {
    bonusTickets += finalBeastEv.catTicketsGained;
  }

  let sixBonusTickets = 0;
  if (reversed666) {
    sixBonusTickets = 1;
  }

  const isDrySpin = matches.length === 0;
  const ambushFreeSpinRefunded =
    isDrySpin &&
    stats.ambushDryFreeSpinChance > 0 &&
    Math.random() < stats.ambushDryFreeSpinChance;

  let deityFreeSpinRefunded = false;
  let chronosPatternMultGain = 0;
  if (hasDeity('clockwork') && isDrySpin && !ambushFreeSpinRefunded && Math.random() < 0.25) {
    deityFreeSpinRefunded = true;
    chronosPatternMultGain = 0.3;
    const d = DEITIES.clockwork;
    deityEffects.push({
      traitId: 'clockwork',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Tua Ngược Thời Không: +1 lượt quay & +0.3× Mẫu hình!',
      affectedCells: [],
      freeSpinRefunded: true,
    });
  }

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
  
  if (finalBeastEv && finalBeastEv.catTributeGained > 0) {
    tributePointsGained += finalBeastEv.catTributeGained;
  }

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
  if (finalBeastEv && finalBeastEv.catBlackCoinsGained > 0) {
    blackCoinsGained += finalBeastEv.catBlackCoinsGained;
  }
  
  // Hàn Băng Long: don't trigger a misleading freeze-for-next-spin on the true final spin of a round
  const isFinalSpinOfRoundGlobal =
    nextSpinsRemaining <= 0 && !deityFreeSpinRefunded && !ambushFreeSpinRefunded;
  if (finalBeastEv && finalBeastEv.iceFrozenCells.length > 0) {
    if (isFinalSpinOfRoundGlobal) {
      finalBeastEv.iceFrozenCells = [];
      finalBeastEv.iceTargetSymbol = undefined;
    } else {
      finalBeastEv.iceFrozenCells = finalBeastEv.iceFrozenCells
        .filter((fc) => {
          const b = 1 << (fc.row * 5 + fc.col);
          return (lockedMask & b) === 0 && (eatenMask & b) === 0 && grid[fc.row][fc.col] === fc.symbolId;
        })
        .slice(0, 5);
      if (finalBeastEv.iceFrozenCells.length === 0) {
        finalBeastEv.iceTargetSymbol = undefined;
      }
    }
  }

  // Filter Blazing Red 7s in case an edge-case transform ever changed a cell away from 'seven'
  const verifiedBlazingCells = blazingSevenCells.filter(
    (bc) => grid[bc.row][bc.col] === 'seven'
  );
  if (finalBeastEv) {
    finalBeastEv.fireBlazingCells = verifiedBlazingCells;
  }

  // Thủy Long Vương (Water Dragon) Tidal Pool:
  // - Non-final spins (not 6-6-6): siphon 30% of netPayout into immune Tidal Pool (even if no 6/7 was eaten).
  // - True final spin of the round (nextSpinsRemaining <= 0 and no free-spin refund): release ENTIRE Tidal Pool
  //   with multiplier AFTER tax so it is 100% immune to spin tax & 6-6-6 wipe!
  if (
    stats.beastTamerActive &&
    nextBeastState &&
    nextBeastState.beastId === 'beast_dragon' &&
    nextBeastState.evolved &&
    nextBeastState.dragonForm === 'water'
  ) {
    const isFinalSpinOfRound = isFinalSpinOfRoundGlobal;

    const ensureWaterBeastEv = (): BeastSpinEvent => {
      if (!finalBeastEv) {
        finalBeastEv = {
          beastId: 'beast_dragon',
          beastDisplayName: getBeastDisplayName(nextBeastState),
          eatenCells: [],
          eatenSymbols: [],
          eatenCount: 0,
          xpGained: 0,
          levelBefore: beastState?.level ?? nextBeastState.level,
          levelAfter: nextBeastState.level,
          leveledUp: false,
          justEvolved: false,
          needsDragonChoice: false,
          coinsSpit: 0,
          accentHex: '#38BDF8',
          summary: 'Bể Thủy Triều vận hành.',
          deerHealedHp: 0,
          deerShieldGained: 0,
          deerCloverBonusGained: 0,
          catTicketsGained: 0,
          catTributeGained: 0,
          catBlackCoinsGained: 0,
          waterMorphCells: [],
          tidalStacksGained: 0,
          tidalPoolAdded: 0,
          tidalPoolReleased: 0,
          tidalReleaseMultiplier: 1.0,
          iceFrozenCells: [],
          fireBlazingCells: [],
          fireHpBurned: 0,
        };
      }
      return finalBeastEv;
    };

    if (!isFinalSpinOfRound) {
      if (!triggered666 && netPayout > 0) {
        const toPool = Math.round(netPayout * 0.30);
        if (toPool > 0) {
          netPayout -= toPool;
          nextBeastState.tidalPool += toPool;
          const ev = ensureWaterBeastEv();
          ev.tidalPoolAdded = toPool;
        }
      }
    } else if (nextBeastState.tidalPool > 0) {
      const releaseMult = getTidalReleaseMultiplier(nextBeastState.tidalStacks);
      const releasedTotal = Math.round(nextBeastState.tidalPool * releaseMult);
      nextBeastState.tidalPool = 0;
      nextBeastState.tidalStacks = 0;
      if (releasedTotal > 0) {
        netPayout += releasedTotal;
        const ev = ensureWaterBeastEv();
        ev.tidalPoolReleased = releasedTotal;
        ev.tidalReleaseMultiplier = releaseMult;
      }
    }
  }

  let hpHealed = 0;
  let shieldGained = 0;
  if (hasDeity('aegis')) {
    shieldGained += 2;
  }
  if (hasDeity('bloodfury') && matches.length > 0 && stats.effectiveHp <= 30) {
    hpHealed += 1;
  }
  if (finalBeastEv && finalBeastEv.deerHealedHp > 0) {
    hpHealed += finalBeastEv.deerHealedHp;
  }
  if (finalBeastEv && finalBeastEv.deerShieldGained > 0) {
    shieldGained += finalBeastEv.deerShieldGained;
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
    sixHpDamage: triggered666
      ? !reversed666
        ? stats.sixSixSixHpDamage
        : stats.full666DamageImmunity
          ? 0
          : Math.max(1, Math.round(stats.sixSixSixHpDamage * 0.5))
      : 0,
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
    shieldGained: shieldGained > 0 ? shieldGained : undefined,
    hpHealed: hpHealed > 0 ? hpHealed : undefined,
    beastEvent: finalBeastEv,
    blazingSevenCells: verifiedBlazingCells.length > 0 ? verifiedBlazingCells : undefined,
    frozenCellsUsed: frozenCells.length > 0 ? frozenCells : undefined,
    nextBeastState,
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
const _shopByRarityAll: Record<Rarity, CharmDef[]> = {
  common: CHARMS.filter((c) => c.rarity === 'common' && !c.exclusive),
  uncommon: CHARMS.filter((c) => c.rarity === 'uncommon' && !c.exclusive),
  rare: CHARMS.filter((c) => c.rarity === 'rare' && !c.exclusive),
  epic: CHARMS.filter((c) => c.rarity === 'epic' && !c.exclusive),
  legendary: CHARMS.filter((c) => c.rarity === 'legendary' && !c.exclusive),
};
const _shopByRarityNoBeast: Record<Rarity, CharmDef[]> = {
  common: _shopByRarityAll.common.filter((c) => !c.isBeast),
  uncommon: _shopByRarityAll.uncommon.filter((c) => !c.isBeast),
  rare: _shopByRarityAll.rare.filter((c) => !c.isBeast),
  epic: _shopByRarityAll.epic.filter((c) => !c.isBeast),
  legendary: _shopByRarityAll.legendary.filter((c) => !c.isBeast),
};

export function rollShop(level: number, ownedCharms: OwnedCharm[]): ShopSlot[] {
  const cfg = getLevelConfig(level);
  _shopOwnedSet.clear();
  let ownsBeast = false;
  for (let i = 0; i < ownedCharms.length; i++) {
    const cid = ownedCharms[i].charmId;
    _shopOwnedSet.add(cid);
    if (CHARM_MAP[cid]?.isBeast) ownsBeast = true;
  }

  _shopPickedSet.clear();
  let pickedBeastInRoll = false;
  const slots: ShopSlot[] = [];

  const legCut = cfg.odds.legendary;
  const epicCut = legCut + cfg.odds.epic;
  const rareCut = epicCut + cfg.odds.rare;
  const uncomCut = rareCut + cfg.odds.uncommon;

  for (let i = 0; i < 8; i++) {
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

    const canOfferBeast = !ownsBeast && !pickedBeastInRoll;
    const baseRarityPool = canOfferBeast
      ? _shopByRarityAll[targetRarity]
      : _shopByRarityNoBeast[targetRarity];
    const wantPref = Math.random() < 0.94;
    let chosen: CharmDef | undefined;

    // Fast O(1) rejection-sampling path (mathematically identical uniform distribution!)
    const poolLen = baseRarityPool.length;
    if (poolLen > 0) {
      for (let tries = 0; tries < 6; tries++) {
        const c = baseRarityPool[Math.floor(Math.random() * poolLen)];
        if (_shopPickedSet.has(c.id)) continue;
        if (!wantPref || c.consumable || !_shopOwnedSet.has(c.id)) {
          chosen = c;
          break;
        }
      }
    }

    if (!chosen) {
      _shopPoolScratch.length = 0;
      for (let j = 0; j < poolLen; j++) {
        const c = baseRarityPool[j];
        if (!_shopPickedSet.has(c.id)) _shopPoolScratch.push(c);
      }
      if (_shopPoolScratch.length === 0) {
        for (let j = 0; j < CHARMS.length; j++) {
          const c = CHARMS[j];
          if (
            !c.exclusive &&
            (canOfferBeast || !c.isBeast) &&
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
      const finalArr = wantPref && _shopPrefScratch.length > 0 ? _shopPrefScratch : _shopPoolScratch;
      chosen = finalArr[Math.floor(Math.random() * finalArr.length)];
    }

    _shopPickedSet.add(chosen.id);
    if (chosen.isBeast) pickedBeastInRoll = true;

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
    return `${(rounded / 1_000_000_000_000_000).toFixed(2)}Qa`;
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
