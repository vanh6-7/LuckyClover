import { AUGMENTS } from '../data/augments';
import { BEAST_CHARM_IDS, CHARMS, CHARM_MAP } from '../data/charms';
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
  BeastId,
  BeastSpinEvent,
  BeastState,
  BlackMarketBuffs,
  BossDef,
  CharmDef,
  ComputedStats,
  ContrabandWeaponState,
  CoreSymbolId,
  DeitySpinEffect,
  DragonEvolution,
  FrozenCell,
  MatchedPattern,
  OwnedCharm,
  PatternCoord,
  PatternId,
  Rarity,
  ShopSlot,
  SpinResult,
  SymbolId,
  TraitId,
  UnpaidDebtPenalty,
} from '../types/game';

export const BEAST_MAX_BASE_LEVEL = 10;
export const BEAST_XP_PER_LEVEL = 6;
/** Thần Thú nhả 20% giá trị gốc của ký hiệu bị ăn, nhân với hệ số riêng tăng theo cấp */
export const BEAST_SPIT_VALUE_PERCENT = 0.2;

export function getBeastSpitLevelMultiplier(
  level: number,
  evolved: boolean,
  isUncapped: boolean
): number {
  const lv = Math.max(1, level);
  const baseLevels = Math.min(lv, BEAST_MAX_BASE_LEVEL) - 1;
  const overcapLevels = Math.max(0, lv - BEAST_MAX_BASE_LEVEL);
  let mult = 1 + baseLevels * 0.35 + overcapLevels * 0.5;
  if (evolved) mult += 0.85;
  if (isUncapped) mult *= 1.5;
  return Math.round(mult * 100) / 100;
}

const BEAST_ID_SET = new Set<string>(BEAST_CHARM_IDS);

export function isBeastCharmId(charmId: string): charmId is BeastId {
  return BEAST_ID_SET.has(charmId);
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

export function createBeastStateForId(beastId: BeastId): BeastState {
  return {
    beastId,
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

export function getBeastDisplayName(
  beast: BeastState | null | undefined,
  fallbackId?: BeastId
): string {
  const id = beast?.beastId ?? fallbackId;
  if (id === 'beast_deer') {
    return beast?.evolved ? 'Bạch Lộc Trường Sinh' : 'Hươu Con';
  }
  if (id === 'beast_cat') {
    return beast?.evolved ? 'Mèo Thần Tài' : 'Mèo Máy';
  }
  if (id === 'beast_dragon') {
    if (beast?.evolved && beast.dragonForm === 'water') return 'Thủy Long Vương';
    if (beast?.evolved && beast.dragonForm === 'ice') return 'Hàn Băng Long';
    if (beast?.evolved && beast.dragonForm === 'fire') return 'Viêm Ngục Long';
    return 'Rồng Con';
  }
  return 'Thần Thú';
}

export function getBeastIconKey(
  beast: BeastState | null | undefined,
  fallbackId?: BeastId
): string {
  const id = beast?.beastId ?? fallbackId;
  if (id === 'beast_deer') {
    return beast?.evolved ? 'beast_deer_evo' : 'beast_deer';
  }
  if (id === 'beast_cat') {
    return beast?.evolved ? 'beast_cat_evo' : 'beast_cat';
  }
  if (id === 'beast_dragon') {
    if (beast?.evolved && beast.dragonForm === 'water') return 'beast_dragon_water';
    if (beast?.evolved && beast.dragonForm === 'ice') return 'beast_dragon_ice';
    if (beast?.evolved && beast.dragonForm === 'fire') return 'beast_dragon_fire';
    return 'beast_dragon';
  }
  return 'beast_deer';
}

export function getTidalReleaseMultiplier(stacks: number): number {
  if (stacks <= 0) return 0.8;
  if (stacks === 1) return 1.15;
  if (stacks === 2) return 1.55;
  if (stacks === 3) return 2.0;
  return Math.round((2.0 + (stacks - 3) * 0.45) * 100) / 100;
}

export function applyDragonEvolution(
  beast: BeastState,
  form: DragonEvolution
): BeastState {
  return {
    ...beast,
    evolved: true,
    dragonForm: form,
    tidalPool: 0,
    tidalStacks: 0,
  };
}

export const INITIAL_MAX_HP = 100;
export const SIX_SIX_SIX_HP_DAMAGE = 13;

export function getEffectiveHpCost(
  baseHpCost: number | undefined,
  hpCostDiscount: number = 0
): number {
  if (!baseHpCost || baseHpCost <= 0) return 0;
  const clamped = Math.min(0.75, Math.max(0, hpCostDiscount));
  return Math.max(1, Math.round(baseHpCost * (1 - clamped)));
}

export function calculateUnpaidDebtHpLoss(
  coins: number,
  debt: number,
  currentHp: number,
  maxHp: number = INITIAL_MAX_HP,
  currentShield: number = 0,
  damageReduction: number = 0
): UnpaidDebtPenalty {
  const safeHp = Math.max(0, Math.round(currentHp));
  const safeShield = Math.max(0, Math.round(currentShield));
  const safeDebt = Math.max(0, Math.round(debt));
  const safeCoins = Math.max(0, Math.round(coins));
  const missingDebt = Math.max(0, safeDebt - safeCoins);

  if (missingDebt <= 0 || safeDebt <= 0) {
    return {
      missingDebt: 0,
      missingRatio: 0,
      missingPercentExact: 0,
      missingPercentLabel: '0%',
      rawHpLoss: 0,
      shieldAbsorbed: 0,
      remainingShield: safeShield,
      hpLoss: 0,
      remainingHp: safeHp,
      isLethal: safeHp <= 0,
    };
  }

  const missingRatio = Math.min(1, missingDebt / safeDebt);
  const missingPercentExact = missingRatio * 100;
  const missingPercentLabel =
    missingPercentExact >= 99.95
      ? '100%'
      : missingPercentExact % 1 === 0
        ? `${missingPercentExact.toFixed(0)}%`
        : `${missingPercentExact.toFixed(1)}%`;

  // Deduct the exact percentage of Max HP matching missing debt %, after damage reduction, then Shield absorbs first
  const clampedDr = Math.min(0.75, Math.max(0, damageReduction));
  const rawHpLoss = Math.min(
    maxHp,
    Math.max(1, Math.round(missingRatio * maxHp * (1 - clampedDr)))
  );
  const shieldAbsorbed = Math.min(safeShield, rawHpLoss);
  const remainingShield = safeShield - shieldAbsorbed;
  const hpLoss = Math.max(0, rawHpLoss - shieldAbsorbed);
  const remainingHp = Math.max(0, safeHp - hpLoss);

  return {
    missingDebt,
    missingRatio,
    missingPercentExact,
    missingPercentLabel,
    rawHpLoss,
    shieldAbsorbed,
    remainingShield,
    hpLoss,
    remainingHp,
    isLethal: remainingHp <= 0,
  };
}

export function getHpStatusMeta(
  hp: number,
  maxHp: number = INITIAL_MAX_HP
): {
  label: 'ỔN ĐỊNH' | 'CẢNH BÁO' | 'NGUY KỊCH' | 'KIỆT SỨC';
  tier: 'healthy' | 'caution' | 'critical' | 'dead';
} {
  if (hp <= 0) return { label: 'KIỆT SỨC', tier: 'dead' };
  const pct = maxHp > 0 ? (hp / maxHp) * 100 : 0;
  if (pct < 30) return { label: 'NGUY KỊCH', tier: 'critical' };
  if (pct < 60) return { label: 'CẢNH BÁO', tier: 'caution' };
  return { label: 'ỔN ĐỊNH', tier: 'healthy' };
}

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
  hp?: number;
  shield?: number;
  beastState?: BeastState;
}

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
  'aegis',
  'bloodfury',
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
    beastState,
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

  // Imperator-Ω (Sovereign Deity)
  if (unlockedDeitySet.has('sovereign')) {
    for (let i = 0; i < MULTI_TIER_TRAITS.length; i++) {
      const t = MULTI_TIER_TRAITS[i];
      if (rawTraitCounts[t] >= 1) {
        traitCounts[t] += 1;
      }
    }
  }

  // Each unlocked Deity grants its configured trait bonus (+2 default, +1 for Thanatos-IV)
  for (const dId of unlockedDeitySet) {
    traitCounts[dId] = (traitCounts[dId] ?? 0) + (DEITIES[dId].traitBonus ?? 2);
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
    const deityBonus = unlockedDeitySet.has(trait.id)
      ? (DEITIES[trait.id].traitBonus ?? 2)
      : 0;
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
  
  // ANTI-SNOWBALL NERF CORE
  let endOfRoundInterestRate = 0.015; // 1.5%
  let endOfRoundInterestCap = Math.max(10, Math.round(deadlineDebt * 0.03));
  let vaultCarryoverRatio = 0.15; // 15%
  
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
  let traitFinalBonus = blackMarketBuffs.finalMultBonus;
  let externalFinalMult = 1.0;
  let fortuneCritChanceBonus = 0;
  let hasVoidBreakerAugment = false;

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

  // Pre-compute dynamic Max HP so current HP & missing HP scaling are exact on every frame
  let maxHpDelta = 0;
  const aegisTierIdxPre = getTraitTier('aegis');
  if (aegisTierIdxPre === 1) maxHpDelta += 10;
  else if (aegisTierIdxPre === 2) maxHpDelta += 20;
  else if (aegisTierIdxPre === 3) maxHpDelta += 35;
  else if (aegisTierIdxPre >= 4) maxHpDelta += 60;
  if (unlockedDeitySet.has('aegis')) maxHpDelta += 30;
  for (let i = 0; i < ownedCharms.length; i++) {
    switch (ownedCharms[i].charmId) {
      case 'vital_talisman': maxHpDelta += 10; break;
      case 'gilded_aegis_coin': maxHpDelta += 12; break;
      case 'sanctuary_bell': maxHpDelta += 15; break;
      case 'fortress_heart': maxHpDelta += 25; break;
      case 'eternal_citadel_sigil': maxHpDelta += 20; break;
      case 'celestial_bulwark': maxHpDelta += 35; break;
      case 'soul_socket_pact': maxHpDelta -= 25; break;
      default: break;
    }
  }
  for (let i = 0; i < augmentIds.length; i++) {
    switch (augmentIds[i]) {
      case 'silver_iron_ward': maxHpDelta += 15; break;
      case 'gold_aegis_fortress': maxHpDelta += 30; break;
      case 'prismatic_immortal_citadel': maxHpDelta += 50; break;
      case 'prismatic_soul_forged_vault': maxHpDelta -= 20; break;
      default: break;
    }
  }
  const maxHp = Math.max(25, INITIAL_MAX_HP + maxHpDelta);
  const maxShield = Math.max(100, maxHp);
  const effectiveHp = Math.min(maxHp, Math.max(0, Math.round(ctx.hp ?? INITIAL_MAX_HP)));
  const missingHp = Math.max(0, maxHp - effectiveHp);
  const currentShield = Math.min(maxShield, Math.max(0, Math.round(ctx.shield ?? 0)));
  const hpRatio = maxHp > 0 ? effectiveHp / maxHp : 1;
  const currentHpStacks = effectiveHp / 10;
  const missingHpStacks = missingHp / 10;
  const shieldStacks = currentShield / 10;
  const bloodfuryScaleMult = unlockedDeitySet.has('bloodfury') ? 2 : 1;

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

  let beastXpBonusFlat = 0;
  let beastXpMult = 1;
  let beastSpitCoinsMult = 1;
  let beastPerEatSymScale = 0.04;
  let beastPerEatPatScale = 0.03;
  let beastPerLvSymScale = 0.35;
  let beastPerLvPatScale = 0.28;
  let beastPerLvLuckScale = 2;
  let beastEvolvedFinalMult = 1;

  // 3. Apply Active Trait Synergies
  
  const orchardTier = getTraitTier('orchard');
  if (orchardTier === 0) {
    symbolValues.lemon += 1; symbolValues.cherry += 1; symbolValues.clover += 1;
    symbolWeights.lemon += 2; symbolWeights.cherry += 2; symbolWeights.clover += 2;
    symbolMult += 0.25; patternMult += 0.20;
  } else if (orchardTier === 1) {
    symbolValues.lemon += 2; symbolValues.cherry += 2; symbolValues.clover += 2;
    symbolWeights.lemon += 4; symbolWeights.cherry += 4; symbolWeights.clover += 4;
    symbolMult += 1.8; patternMult += 1.5; luck += 10;
  } else if (orchardTier === 2) {
    symbolValues.lemon += 4; symbolValues.cherry += 4; symbolValues.clover += 4;
    symbolWeights.lemon += 6; symbolWeights.cherry += 6; symbolWeights.clover += 6;
    symbolMult += 6.2; patternMult += 5.0; luck += 22; traitFinalBonus += 0.65;
  } else if (orchardTier === 3) {
    symbolValues.lemon += 7; symbolValues.cherry += 7; symbolValues.clover += 7;
    symbolWeights.lemon += 8; symbolWeights.cherry += 8; symbolWeights.clover += 8;
    symbolMult += 11.5; patternMult += 8.8; luck += 32; traitFinalBonus += 1.1;
  } else if (orchardTier === 4) {
    symbolValues.lemon += 11; symbolValues.cherry += 11; symbolValues.clover += 11;
    symbolWeights.lemon += 11; symbolWeights.cherry += 11; symbolWeights.clover += 11;
    symbolMult += 20.0; patternMult += 16.0; luck += 45; traitFinalBonus += 2.1;
  } else if (orchardTier === 5) {
    symbolValues.lemon += 16; symbolValues.cherry += 16; symbolValues.clover += 16;
    symbolWeights.lemon += 16; symbolWeights.cherry += 16; symbolWeights.clover += 16;
    symbolMult += 36.0; patternMult += 28.0; luck += 60; traitFinalBonus += 3.8;
  } else if (orchardTier >= 6) {
    symbolValues.lemon += 28; symbolValues.cherry += 28; symbolValues.clover += 28;
    symbolWeights.lemon += 24; symbolWeights.cherry += 24; symbolWeights.clover += 24;
    symbolMult += 75.0; patternMult += 60.0; luck += 85; traitFinalBonus += 13.0;
  }

  const gildedTier = getTraitTier('gilded');
  if (gildedTier === 0) {
    symbolMult += 0.8; patternMult += 0.6;
    symbolValues.bell += 2; symbolValues.diamond += 2; symbolValues.chest += 2; symbolValues.seven += 2;
    symbolWeights.bell += 3; symbolWeights.diamond += 3; symbolWeights.chest += 3; symbolWeights.seven += 3;
  } else if (gildedTier === 1) {
    symbolMult += 3.5; patternMult += 2.8; luck += 14;
    symbolValues.bell += 5; symbolValues.diamond += 5; symbolValues.chest += 5; symbolValues.seven += 5;
    symbolWeights.bell += 5; symbolWeights.diamond += 5; symbolWeights.chest += 5; symbolWeights.seven += 5;
  } else if (gildedTier === 2) {
    symbolMult += 9.5; patternMult += 7.6; luck += 28;
    symbolValues.bell += 11; symbolValues.diamond += 11; symbolValues.chest += 11; symbolValues.seven += 11;
    symbolWeights.bell += 7; symbolWeights.diamond += 9; symbolWeights.chest += 10; symbolWeights.seven += 12;
    traitFinalBonus += 1.1;
  } else if (gildedTier === 3) {
    symbolMult += 13.5; patternMult += 10.8; luck += 36;
    symbolValues.bell += 15; symbolValues.diamond += 15; symbolValues.chest += 15; symbolValues.seven += 15;
    symbolWeights.bell += 9; symbolWeights.diamond += 11; symbolWeights.chest += 13; symbolWeights.seven += 15;
    traitFinalBonus += 1.5;
  } else if (gildedTier === 4) {
    symbolMult += 22.0; patternMult += 17.6; luck += 50;
    symbolValues.bell += 22; symbolValues.diamond += 22; symbolValues.chest += 22; symbolValues.seven += 22;
    symbolWeights.bell += 12; symbolWeights.diamond += 15; symbolWeights.chest += 18; symbolWeights.seven += 20;
    traitFinalBonus += 2.8;
  } else if (gildedTier === 5) {
    symbolMult += 42.0; patternMult += 33.6; luck += 68;
    symbolValues.bell += 34; symbolValues.diamond += 34; symbolValues.chest += 34; symbolValues.seven += 34;
    symbolWeights.bell += 16; symbolWeights.diamond += 20; symbolWeights.chest += 22; symbolWeights.seven += 26;
    traitFinalBonus += 4.5;
  } else if (gildedTier >= 6) {
    symbolMult += 85.0; patternMult += 68.0; luck += 100;
    symbolValues.bell += 55; symbolValues.diamond += 55; symbolValues.chest += 55; symbolValues.seven += 55;
    symbolWeights.bell += 24; symbolWeights.diamond += 28; symbolWeights.chest += 32; symbolWeights.seven += 38;
    traitFinalBonus += 14.5;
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
    symbolMult += 0.7; patternMult += 1.0;
    patternValues.hor_s += 0.4; patternValues.diag += 0.8; patternValues.vert += 0.8;
  } else if (geometerTier === 1) {
    symbolMult += 3.5; patternMult += 5.5; luck += 15; addAllBigPatterns(4.5);
  } else if (geometerTier === 2) {
    symbolMult += 9.5; patternMult += 15.0; luck += 28; addAllBigPatterns(12.0); traitFinalBonus += 1.4;
  } else if (geometerTier === 3) {
    symbolMult += 14.0; patternMult += 24.0; luck += 40; addAllBigPatterns(22.0); traitFinalBonus += 2.1;
  } else if (geometerTier === 4) {
    symbolMult += 22.0; patternMult += 38.0; luck += 55; addAllBigPatterns(38.0); traitFinalBonus += 3.5;
  } else if (geometerTier === 5) {
    symbolMult += 42.0; patternMult += 68.0; luck += 70; addAllBigPatterns(72.0); traitFinalBonus += 6.5;
  } else if (geometerTier >= 6) {
    symbolMult += 85.0; patternMult += 140.0; luck += 95; addAllBigPatterns(140.0); traitFinalBonus += 14.0;
  }

  let fortuneTier = 0;
  const fortuneTierIdx = getTraitTier('fortune');
  if (fortuneTierIdx === 0) {
    fortuneTier = 1; luck += 12; symbolMult += 0.6; patternMult += 0.48; extraTicketOnBigPatternChance += 0.08;
  } else if (fortuneTierIdx === 1) {
    fortuneTier = 2; luck += 24; symbolMult += 3.5; patternMult += 2.8; extraTicketOnBigPatternChance += 0.15;
  } else if (fortuneTierIdx === 2) {
    fortuneTier = 3; luck += 42; symbolMult += 10.0; patternMult += 8.0;
    symbolWeights.clover += 2; symbolWeights.diamond += 2; symbolWeights.seven += 3;
    extraTicketOnBigPatternChance += 0.25; traitFinalBonus += 1.1;
  } else if (fortuneTierIdx === 3) {
    fortuneTier = 4; luck += 60; symbolMult += 18.0; patternMult += 14.4;
    symbolWeights.clover += 3; symbolWeights.diamond += 3; symbolWeights.seven += 4;
    extraTicketOnBigPatternChance += 0.35; traitFinalBonus += 2.0;
  } else if (fortuneTierIdx === 4) {
    fortuneTier = 5; luck += 85; symbolMult += 32.0; patternMult += 25.6;
    symbolWeights.clover += 5; symbolWeights.diamond += 5; symbolWeights.seven += 7;
    extraTicketOnBigPatternChance += 0.50; traitFinalBonus += 3.8;
  } else if (fortuneTierIdx === 5) {
    fortuneTier = 6; luck += 115; symbolMult += 60.0; patternMult += 48.0;
    symbolWeights.clover += 7; symbolWeights.diamond += 7; symbolWeights.seven += 10;
    extraTicketOnBigPatternChance += 0.65; traitFinalBonus += 7.5;
  } else if (fortuneTierIdx >= 6) {
    fortuneTier = 7; luck += 160; symbolMult += 120.0; patternMult += 96.0;
    symbolWeights.clover += 12; symbolWeights.diamond += 12; symbolWeights.seven += 16;
    extraTicketOnBigPatternChance += 0.90; traitFinalBonus += 16.0;
  }

  const clockworkTier = getTraitTier('clockwork');
  if (clockworkTier === 0) {
    bonusSpinsPerRound += 1; redButtonBonusCharges += 1; symbolMult += 0.35; patternMult += 0.28;
  } else if (clockworkTier === 1) {
    bonusSpinsPerRound += 2; redButtonBonusCharges += 2; symbolMult += 2.5; patternMult += 2.0; luck += 10;
  } else if (clockworkTier === 2) {
    bonusSpinsPerRound += 4; redButtonBonusCharges += 3; symbolMult += 8.0; patternMult += 6.4; luck += 20; traitFinalBonus += 1.0;
  } else if (clockworkTier === 3) {
    bonusSpinsPerRound += 6; redButtonBonusCharges += 4; symbolMult += 18.0; patternMult += 14.4; luck += 35; traitFinalBonus += 2.5;
  } else if (clockworkTier === 4) {
    bonusSpinsPerRound += 8; redButtonBonusCharges += 5; symbolMult += 38.0; patternMult += 30.4; luck += 55; traitFinalBonus += 5.5;
  } else if (clockworkTier >= 5) {
    bonusSpinsPerRound += 12; redButtonBonusCharges += 7; symbolMult += 85.0; patternMult += 68.0; luck += 80; traitFinalBonus += 13.5;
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
    symbolMult += 6.0 + sixSeenTotal * 0.4; patternMult += 4.8; luck += 18; sixWipeReduction += 0.75;
    sixPayoutPerSymbol += Math.max(60, Math.round(deadlineDebt * 0.005));
  } else if (hex666Tier === 1) {
    if (deadline >= 10) sixChancePercent += 2.5;
    symbolMult += 28.0 + sixSeenTotal * 1.4; patternMult += 22.4 + sixSeenTotal * 1.12; luck += 40; sixWipeReduction += 0.98;
    sixPayoutPerSymbol += Math.max(200, Math.round(deadlineDebt * 0.015)); traitFinalBonus += 3.0;
  } else if (hex666Tier === 2) {
    if (deadline >= 10) sixChancePercent += 4.0;
    symbolMult += 85.0 + sixSeenTotal * 3.0; patternMult += 68.0 + sixSeenTotal * 2.4; luck += 65; reverse666 = true;
    sixPayoutPerSymbol += Math.max(400, Math.round(deadlineDebt * 0.035)); traitFinalBonus += 9.5;
  } else if (hex666Tier === 3) {
    if (deadline >= 10) sixChancePercent += 5.5;
    symbolMult += 145.0 + sixSeenTotal * 4.5; patternMult += 116.0 + sixSeenTotal * 3.6; luck += 85; reverse666 = true;
    sixPayoutPerSymbol += Math.max(800, Math.round(deadlineDebt * 0.065)); traitFinalBonus += 15.5;
  } else if (hex666Tier === 4) {
    if (deadline >= 10) sixChancePercent += 7.0;
    symbolMult += 245.0 + sixSeenTotal * 7.5; patternMult += 196.0 + sixSeenTotal * 6.0; luck += 110; reverse666 = true;
    sixPayoutPerSymbol += Math.max(1400, Math.round(deadlineDebt * 0.12)); traitFinalBonus += 26.5;
  } else if (hex666Tier >= 5) {
    if (deadline >= 10) sixChancePercent += 9.0;
    symbolMult += 450.0 + sixSeenTotal * 12.0; patternMult += 360.0 + sixSeenTotal * 9.6; luck += 145; reverse666 = true;
    sixPayoutPerSymbol += Math.max(2800, Math.round(deadlineDebt * 0.22)); traitFinalBonus += 50.0;
  }

  const scholarTier = getTraitTier('scholar');
  if (scholarTier === 0) {
    xpCostDiscount += 0.12; xpBonusPerDeadline += 2; symbolMult += 1.5 + level * 0.18; patternMult += 1.2 + level * 0.14;
  } else if (scholarTier === 1) {
    xpCostDiscount += 0.25; xpBonusPerDeadline += 4; symbolMult += 5.5 + level * 0.5; patternMult += 4.4 + level * 0.4; luck += Math.round(level * 2.0);
  } else if (scholarTier === 2) {
    xpCostDiscount += 0.45; xpBonusPerDeadline += 7; symbolMult += 12.0 + level * 1.0; patternMult += 9.6 + level * 0.8; luck += Math.round(level * 3.5); traitFinalBonus += 2.0;
  } else if (scholarTier === 3) {
    xpCostDiscount += 0.55; xpBonusPerDeadline += 12; symbolMult += 28.0 + level * 2.2; patternMult += 22.4 + level * 1.76; luck += Math.round(level * 5.0); traitFinalBonus += 5.0;
  } else if (scholarTier >= 4) {
    xpCostDiscount += 0.70; xpBonusPerDeadline += 20; symbolMult += 75.0 + level * 6.0; patternMult += 60.0 + level * 4.8; luck += Math.round(level * 8.0); traitFinalBonus += 14.5;
  }

  const alchemistTier = getTraitTier('alchemist');
  if (alchemistTier === 0) {
    symbolMult += 1.0 + augmentIds.length * 0.35; patternMult += 0.8 + augmentIds.length * 0.28;
  } else if (alchemistTier === 1) {
    symbolMult += 3.8 + augmentIds.length * 0.9; patternMult += 3.0 + augmentIds.length * 0.72; luck += 8 + augmentIds.length * 3;
  } else if (alchemistTier === 2) {
    symbolMult += 10.5 + augmentIds.length * 1.8; patternMult += 8.4 + augmentIds.length * 1.44; luck += 16 + augmentIds.length * 5;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 4; }
    traitFinalBonus += 1.8;
  } else if (alchemistTier === 3) {
    symbolMult += 22.0 + augmentIds.length * 3.6; patternMult += 17.6 + augmentIds.length * 2.88; luck += 28 + augmentIds.length * 8;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 8; }
    traitFinalBonus += 4.0;
  } else if (alchemistTier === 4) {
    symbolMult += 45.0 + augmentIds.length * 6.5; patternMult += 36.0 + augmentIds.length * 5.2; luck += 45 + augmentIds.length * 11;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 12; }
    traitFinalBonus += 8.2;
  } else if (alchemistTier >= 5) {
    symbolMult += 95.0 + augmentIds.length * 12.5; patternMult += 76.0 + augmentIds.length * 10.0; luck += 75 + augmentIds.length * 16;
    for (let i = 0; i < SYMBOL_LIST.length; i++) { symbolValues[SYMBOL_LIST[i].id] += 20; }
    traitFinalBonus += 19.5;
  }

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

  const tributeTierIdx = getTraitTier('tribute');
  const hoardStacks = Math.min(6, Math.floor(Math.max(0, tributePoints) / 100));
  if (tributeTierIdx === 0) {
    tributeTier = 1; tributePointMultiplier = 0.3; tributeStreakBonusRate = 0.08;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.05 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.04 * 100) / 100;
    symbolMult += tributeHoardSymBonus; patternMult += tributeHoardPatBonus; luck += hoardStacks;
  } else if (tributeTierIdx === 1) {
    tributeTier = 2; tributePointMultiplier = 0.4; tributeStreakBonusRate = 0.11;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.12 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.09 * 100) / 100;
    symbolMult += 0.2 + tributeHoardSymBonus; patternMult += 0.16 + tributeHoardPatBonus; luck += hoardStacks;
  } else if (tributeTierIdx === 2) {
    tributeTier = 3; tributePointMultiplier = 0.48; tributeStreakBonusRate = 0.13;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.20 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.16 * 100) / 100;
    symbolMult += 0.4 + tributeHoardSymBonus; patternMult += 0.32 + tributeHoardPatBonus; luck += hoardStacks;
    traitFinalBonus += tributePoints >= 450 ? 0.08 : 0.04;
  } else if (tributeTierIdx === 3) {
    tributeTier = 4; tributePointMultiplier = 0.6; tributeStreakBonusRate = 0.18;
    tributeHoardSymBonus = Math.round(hoardStacks * 0.45 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.36 * 100) / 100;
    symbolMult += 14.0 + tributeHoardSymBonus; patternMult += 11.2 + tributeHoardPatBonus; luck += 28 + hoardStacks * 2;
    traitFinalBonus += 2.8;
  } else if (tributeTierIdx >= 4) {
    tributeTier = 5; tributePointMultiplier = 0.84; tributeStreakBonusRate = 0.25;
    tributeHoardSymBonus = Math.round(hoardStacks * 1.2 * 100) / 100;
    tributeHoardPatBonus = Math.round(hoardStacks * 0.96 * 100) / 100;
    symbolMult += 60.0 + tributeHoardSymBonus; patternMult += 48.0 + tributeHoardPatBonus; luck += 60 + hoardStacks * 4;
    traitFinalBonus += 10.5;
  }
  if (tributeTier > 0 && tributeStreak > 0) {
    const cappedStreak = Math.min(5, tributeStreak);
    tributePointMultiplier += cappedStreak * tributeStreakBonusRate;
  }

  const contrabandTierIdx = getTraitTier('contraband');
  if (contrabandTierIdx === 0) {
    contrabandTier = 1; symbolMult += 0.4; patternMult += 0.32;
    contrabandPerWinTokens += 1; contrabandPerBigPatternTokens += 1; contrabandEndRoundTokens += 3;
    contrabandBossKillTokens += 8; contrabandEarlyPayoffTokens += 6;
  } else if (contrabandTierIdx === 1) {
    contrabandTier = 2; contrabandDiscount += 0.1; symbolMult += 2.5; patternMult += 2.0; luck += 10;
    contrabandPerWinTokens += 2; contrabandPerBigPatternTokens += 2; contrabandEndRoundTokens += 5;
    contrabandBossKillTokens += 14; contrabandEarlyPayoffTokens += 12;
  } else if (contrabandTierIdx === 2) {
    contrabandTier = 3; contrabandDiscount += 0.2; symbolMult += 8.8; patternMult += 7.04; luck += 20; traitFinalBonus += 1.1;
    contrabandPerWinTokens += 3; contrabandPerBigPatternTokens += 4; contrabandEndRoundTokens += 8;
    contrabandBossKillTokens += 22; contrabandEarlyPayoffTokens += 20;
  } else if (contrabandTierIdx === 3) {
    contrabandTier = 4; contrabandDiscount += 0.32; symbolMult += 28.0; patternMult += 22.4; luck += 38; traitFinalBonus += 3.6;
    contrabandPerWinTokens += 5; contrabandPerBigPatternTokens += 6; contrabandEndRoundTokens += 14;
    contrabandBossKillTokens += 36; contrabandEarlyPayoffTokens += 32;
  } else if (contrabandTierIdx >= 4) {
    contrabandTier = 5; contrabandDiscount += 0.45; symbolMult += 75.0; patternMult += 60.0; luck += 65; traitFinalBonus += 11.5;
    contrabandPerWinTokens += 8; contrabandPerBigPatternTokens += 10; contrabandEndRoundTokens += 24;
    contrabandBossKillTokens += 55; contrabandEarlyPayoffTokens += 45;
  }

  const blessedTierIdx = getTraitTier('blessed');
  if (blessedTierIdx === 0) {
    blessedTier = 1; symbolWeights[blessedSymbol] += 2; symbolValues[blessedSymbol] += 1; symbolMult += 0.4; patternMult += 0.32;
  } else if (blessedTierIdx === 1) {
    blessedTier = 2; symbolWeights[blessedSymbol] += 4; symbolValues[blessedSymbol] += 2; symbolMult += 1.5; patternMult += 1.2;
  } else if (blessedTierIdx === 2) {
    blessedTier = 3; symbolWeights[blessedSymbol] += 7; symbolValues[blessedSymbol] += 3; symbolMult += 4.2; patternMult += 3.36; luck += 15;
  } else if (blessedTierIdx === 3) {
    blessedTier = 4; symbolWeights[blessedSymbol] += 10; symbolValues[blessedSymbol] += 5; symbolMult += 10.5; patternMult += 8.4; luck += 22; traitFinalBonus += 1.6;
  } else if (blessedTierIdx === 4) {
    blessedTier = 5; symbolWeights[blessedSymbol] += 13; symbolValues[blessedSymbol] += 7; symbolMult += 28.0; patternMult += 22.4; luck += 35; traitFinalBonus += 3.8;
  } else if (blessedTierIdx === 5) {
    blessedTier = 6; symbolWeights[blessedSymbol] += 18; symbolValues[blessedSymbol] += 14; symbolMult += 65.0; patternMult += 52.0; luck += 55; traitFinalBonus += 8.2;
  } else if (blessedTierIdx === 6) {
    blessedTier = 7; symbolWeights[blessedSymbol] += 24; symbolValues[blessedSymbol] += 22; symbolMult += 115.0; patternMult += 92.0; luck += 75; traitFinalBonus += 14.0;
  } else if (blessedTierIdx === 7) {
    blessedTier = 8; symbolWeights[blessedSymbol] += 30; symbolValues[blessedSymbol] += 30; symbolMult += 165.0; patternMult += 132.0; luck += 92; traitFinalBonus += 20.5;
  } else if (blessedTierIdx >= 8) {
    blessedTier = 9; symbolWeights[blessedSymbol] += 38; symbolValues[blessedSymbol] += 42; symbolMult += 240.0; patternMult += 192.0; luck += 115; traitFinalBonus += 29.0;
  }

  const doomsdayTierIdx = getTraitTier('doomsday_dice');
  if (doomsdayTierIdx === 0) {
    doomsdayDiceTier = 1; doomsdayDiceCount = 1; symbolMult += 2.0; patternMult += 1.6; luck += 10; patternValues.jackpot += 15.0; doomsdayJackpotBonus += 0.4;
  } else if (doomsdayTierIdx === 1) {
    doomsdayDiceTier = 2; doomsdayDiceCount = 1; doomsdayExtraCells += 2; symbolMult += 8.5; patternMult += 6.8; luck += 22; traitFinalBonus += 1.2; patternValues.jackpot += 40.0; doomsdayJackpotBonus += 1.2;
  } else if (doomsdayTierIdx === 2) {
    doomsdayDiceTier = 3; doomsdayDiceCount = 2; symbolMult += 22.0; patternMult += 17.6; luck += 40; traitFinalBonus += 3.0; patternValues.jackpot += 90.0; doomsdayJackpotBonus += 2.5;
  } else if (doomsdayTierIdx >= 3) {
    doomsdayDiceTier = 4; doomsdayDiceCount = 3; doomsdayMinFace = Math.max(doomsdayMinFace, 3); symbolMult += 80.0; patternMult += 64.0; luck += 85; traitFinalBonus += 12.0; patternValues.jackpot += 240.0; doomsdayJackpotBonus += 7.5;
  }

  const aegisTierIdx = getTraitTier('aegis');
  if (aegisTierIdx === 0) {
    aegisTier = 1; shieldPerDeadline += 12; shieldPerRound += 3;
    const sAdd = currentHpStacks * 0.18; const pAdd = currentHpStacks * 0.14;
    aegisCurrentHpBonusSym += sAdd; aegisCurrentHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += 6;
  } else if (aegisTierIdx === 1) {
    aegisTier = 2; shieldPerDeadline += 22; shieldPerRound += 6;
    const sAdd = currentHpStacks * 0.55; const pAdd = currentHpStacks * 0.44;
    aegisCurrentHpBonusSym += sAdd; aegisCurrentHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += Math.round(currentHpStacks * 1.5);
  } else if (aegisTierIdx === 2) {
    aegisTier = 3; shieldPerDeadline += 36; shieldPerRound += 10;
    const sAdd = currentHpStacks * 1.45; const pAdd = currentHpStacks * 1.16;
    aegisCurrentHpBonusSym += sAdd; aegisCurrentHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += Math.round(currentHpStacks * 2.5);
    traitFinalBonus += 1.6;
  } else if (aegisTierIdx === 3) {
    aegisTier = 4; shieldPerDeadline += 55; shieldPerRound += 16;
    const sAdd = currentHpStacks * 3.60; const pAdd = currentHpStacks * 2.88;
    aegisCurrentHpBonusSym += sAdd; aegisCurrentHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += Math.round(currentHpStacks * 4.0);
    traitFinalBonus += 4.8;
  } else if (aegisTierIdx >= 4) {
    aegisTier = 5; shieldPerDeadline += 90; shieldPerRound += 28;
    const sAdd = currentHpStacks * 8.50; const pAdd = currentHpStacks * 6.80;
    aegisCurrentHpBonusSym += sAdd; aegisCurrentHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += Math.round(currentHpStacks * 6.5);
    hpDamageReduction += 0.35;
    traitFinalBonus += 14.5;
  }

  const bloodfuryTierIdx = getTraitTier('bloodfury');
  if (bloodfuryTierIdx === 0) {
    bloodfuryTier = 1;
    const sAdd = missingHpStacks * 0.55 * bloodfuryScaleMult;
    const pAdd = missingHpStacks * 0.44 * bloodfuryScaleMult;
    bloodfuryMissingHpBonusSym += sAdd; bloodfuryMissingHpBonusPat += pAdd;
    symbolMult += 0.60 + sAdd; patternMult += pAdd; luck += Math.round(missingHpStacks * 3 * bloodfuryScaleMult);
  } else if (bloodfuryTierIdx === 1) {
    bloodfuryTier = 2;
    const sAdd = missingHpStacks * 1.85 * bloodfuryScaleMult;
    const pAdd = missingHpStacks * 1.48 * bloodfuryScaleMult;
    bloodfuryMissingHpBonusSym += sAdd; bloodfuryMissingHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += Math.round(missingHpStacks * 6 * bloodfuryScaleMult);
    if (hpRatio <= 0.60) bonusSpinsPerRound += 1;
  } else if (bloodfuryTierIdx === 2) {
    bloodfuryTier = 3;
    const sAdd = missingHpStacks * 4.80 * bloodfuryScaleMult;
    const pAdd = missingHpStacks * 3.84 * bloodfuryScaleMult;
    bloodfuryMissingHpBonusSym += sAdd; bloodfuryMissingHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += Math.round(missingHpStacks * 10 * bloodfuryScaleMult);
    traitFinalBonus += 2.4;
    if (hpRatio <= 0.50) externalFinalMult *= 1.35;
  } else if (bloodfuryTierIdx === 3) {
    bloodfuryTier = 4;
    const sAdd = missingHpStacks * 10.50 * bloodfuryScaleMult;
    const pAdd = missingHpStacks * 8.40 * bloodfuryScaleMult;
    bloodfuryMissingHpBonusSym += sAdd; bloodfuryMissingHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += Math.round(missingHpStacks * 16 * bloodfuryScaleMult);
    traitFinalBonus += 6.2;
    if (hpRatio <= 0.50) externalFinalMult *= 1.60;
  } else if (bloodfuryTierIdx >= 4) {
    bloodfuryTier = 5;
    const sAdd = missingHpStacks * 24.0 * bloodfuryScaleMult;
    const pAdd = missingHpStacks * 19.2 * bloodfuryScaleMult;
    bloodfuryMissingHpBonusSym += sAdd; bloodfuryMissingHpBonusPat += pAdd;
    symbolMult += sAdd; patternMult += pAdd; luck += Math.round(missingHpStacks * 25 * bloodfuryScaleMult);
    traitFinalBonus += 16.5;
    if (hpRatio <= 0.50) externalFinalMult *= 2.10;
  }

  let fourHorsemenTier = 0;
  let hasObsidianWarhorse = false;
  const fourHorsemenTierIdx = getTraitTier('four_horsemen');
  if (fourHorsemenTierIdx === 0) {
    fourHorsemenTier = 1;
    symbolMult += 1.20;
    patternMult += 1.50;
    luck += 15;
  } else if (fourHorsemenTierIdx === 1) {
    fourHorsemenTier = 2;
    patternValues.l_corner += 1.5;
    patternValues.l_small += 3.0;
    patternValues.l_grand += 6.5;
    symbolMult += 3.80;
    patternMult += 4.40;
    luck += 28;
    bonusSpinsPerRound += 1;
  } else if (fourHorsemenTierIdx === 2) {
    fourHorsemenTier = 3;
    patternValues.l_corner += 3.5;
    patternValues.l_small += 7.5;
    patternValues.l_grand += 16.0;
    symbolMult += 10.50;
    patternMult += 12.00;
    luck += 45;
    bonusSpinsPerRound += 2;
    traitFinalBonus += 3.2;
  } else if (fourHorsemenTierIdx >= 3) {
    fourHorsemenTier = 4;
    patternValues.l_corner += 8.0;
    patternValues.l_small += 18.0;
    patternValues.l_grand += 40.0;
    symbolMult += 32.0;
    patternMult += 36.0;
    luck += 80;
    bonusSpinsPerRound += 3;
    traitFinalBonus += 15.5;
  }
  const fourHorsemenActive = fourHorsemenTier >= 1;

  const exorcistTier = getTraitTier('exorcist');
  if (exorcistTier === 0) {
    sixNonBlockProb *= 1 - 0.55;
    symbolMult += sixBlockedTotal * 0.25;
  } else if (exorcistTier >= 1) {
    sixNonBlockProb = 0;
    symbolMult += 65.0 + sixBlockedTotal * 0.85;
    patternMult += 52.0 + sixBlockedTotal * 0.68;
    luck += 60;
    traitFinalBonus += 18.5;
  }

  const archfiendTier = getTraitTier('archfiend');
  if (archfiendTier === 0) {
    reverse666 = true;
  } else if (archfiendTier >= 1) {
    reverse666 = true;
    if (deadline >= 10) sixChancePercent += 5.5;
    symbolMult += 85.0;
    patternMult += 68.0;
    luck += 65;
    traitFinalBonus += 11.0;
  }

  const sovereignTier = getTraitTier('sovereign');
  if (sovereignTier === 0) {
    externalFinalMult *= 1.35;
  } else if (sovereignTier >= 1) {
    externalFinalMult *= 2.5;
    symbolMult += 80.0;
    patternMult += 64.0;
    luck += 75;
    traitFinalBonus += 17.5;
  }

  // 4. Apply Individual Equipped Charms
  for (const owned of ownedCharms) {
    switch (owned.charmId) {
      case 'lemon_picture':
        symbolWeights.lemon += 6;
        symbolMult += 0.15;
        break;
      case 'cherry_picture':
        symbolWeights.cherry += 6;
        symbolMult += 0.15;
        break;
      case 'green_pepper':
        luck += 5;
        ambushLuckPerDry += 5;
        break;
      case 'wooden_ruler':
        patternMult += 0.25;
        patternValues.hor_s += 0.2;
        patternValues.vert += 0.2;
        break;
      case 'piggy_bank':
        endOfRoundInterestRate += 0.04;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 250);
        symbolMult += 0.35;
        patternMult += 0.25;
        tributeFlatPerSpin += 2;
        break;
      case 'lucky_penny':
        symbolMult += 0.15;
        luck += 4;
        break;
      case 'clover_pin':
        symbolValues.clover += 2;
        symbolWeights.clover += 6;
        break;
      case 'ink_quill':
        xpCostDiscount += 0.08;
        xpBonusPerDeadline += 1;
        patternMult += 0.2;
        break;
      case 'copper_alembic':
        symbolMult += augmentIds.length * 0.15;
        break;
      case 'wooden_rosary':
        symbolMult += 0.25;
        sixWipeReduction += 0.15;
        sixNonBlockProb *= 1 - 0.10;
        break;
      case 'red_candle':
        symbolMult += 0.45;
        patternMult += 0.25;
        sixPayoutPerSymbol += Math.max(20, Math.round(deadlineDebt * 0.0008));
        break;
      case 'chalk_slate':
        patternMult += level * 0.06;
        break;
      case 'coiled_spring':
        break;
      case 'tuning_fork':
        symbolMult += activeTraitCount * 0.10;
        break;
      case 'offering_bowl':
        symbolMult += 0.2;
        tributeFlatPerSpin += 1;
        break;
      case 'smuggler_coin':
        symbolMult += 0.3;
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
        break;
      case 'cloverpet':
        symbolMult += Math.floor(tickets / 4) * 0.15;
        break;
      case 'bell_picture':
        symbolValues.bell += 3;
        symbolWeights.bell += 6;
        break;
      case 'compass_brass':
        patternMult += 0.40;
        patternValues.diag += 0.8;
        patternValues.v_shape += 0.8;
        patternValues.inv_v += 0.8;
        break;
      case 'loaded_dice':
        luck += 12;
        break;
      case 'golden_horseshoe':
        symbolMult += 0.30;
        luck += 8;
        symbolWeights.bell += 5;
        symbolWeights.diamond += 5;
        break;
      case 'merchant_ledger':
        xpCostDiscount += 0.10;
        rerollDiscount += 0.10;
        extraEarlyPayoffTickets += 1;
        symbolMult += 0.55;
        patternMult += 0.40;
        break;
      case 'blood_chalice':
        symbolMult += 0.7;
        spinTaxRate += 0.06;
        break;
      case 'prism_shard':
        patternMult += owned.stacks * 0.05;
        break;
      case 'six_ward_amulet':
        patternMult += 0.45;
        sixWipeReduction += 0.2;
        break;
      case 'daemon_bell':
        if (deadline >= 10) sixChancePercent += 0.8;
        symbolMult += 0.45 + owned.stacks * 0.05;
        patternMult += 0.30;
        break;
      case 'alchemist_flask':
        patternMult += augmentIds.length * 0.2;
        luck += 6;
        break;
      case 'hourglass_brass':
        bonusSpinsPerRound += 1;
        xpBonusPerDeadline += 1;
        break;
      case 'hunter_blindfold':
        ambushSuppressHorS = true;
        ambushBurstPerDry += 0.45;
        patternMult += 0.45;
        break;
      case 'ambush_pocketwatch':
        ambushDryFreeSpinChance += 0.25;
        symbolMult += 0.25;
        break;
      case 'harmony_medallion':
        patternMult += activeTraitCount * 0.15;
        rerollDiscount += 0.08;
        break;
      case 'jade_abacus_tribute':
        tributePointMultiplier += 0.12;
        luck += 5;
        break;
      case 'corsair_compass':
        contrabandPerWinTokens += 1;
        patternMult += 0.35;
        contrabandDiscount += 0.08;
        break;
      case 'tribute_lantern':
        symbolMult += 0.25;
        tributeFlatPerSpin += 1;
        xpBonusPerDeadline += 1;
        break;
      case 'contraband_map':
        bonusSpinsPerRound += 1;
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 4;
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
        ambushBurstPerDry += 0.60;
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
        endOfRoundInterestRate += 0.05;
        break;
      case 'smuggler_spyglass':
        contrabandPerWinTokens += 1;
        contrabandEndRoundTokens += 4;
        ambushDryFreeSpinChance += 0.18;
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
        endOfRoundInterestRate += 0.08;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 6000);
        break;
      case 'harvest_scythe':
        symbolMult += 0.6 + owned.stacks * 0.04;
        break;
      case 'vault_key':
        extraCharmSlots += 1;
        symbolMult += 1.8;
        patternMult += 1.4;
        break;
      case 'hex_pact_scroll':
        if (deadline >= 10) sixChancePercent += 1.2;
        symbolMult += 1.2 + owned.stacks * 0.7;
        patternMult += 0.9;
        break;
      case 'sigil_amplifier':
        patternMult += 0.7 + owned.stacks * 0.06;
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
        endOfRoundInterestRate += 0.10;
        break;
      case 'patient_blade':
        ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.35);
        symbolMult += 1.2;
        ambushBurstPerDry += 0.7;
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
        patternValues.eye *= 1.5;
        patternValues.frame *= 1.5;
        patternValues.jackpot *= 1.5;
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
        endOfRoundInterestRate += 0.15;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 50000);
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
        ambushBurstPerDry += 2.0;
        ambushDryFreeSpinChance += 0.30;
        symbolMult += 2.4;
        patternMult += 1.8;
        break;
      case 'symphony_crown':
        symbolMult += activeTraitCount * 0.24;
        patternMult += activeTraitCount * 0.20;
        tributePointMultiplier += 0.65;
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
        symbolMult += 1.5;
        patternMult += 1.8;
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
        symbolMult += 0.20;
        luck += 5;
        patternValues.jackpot += 2.0;
        break;
      case 'obsidian_d6':
        patternMult += 0.4;
        patternValues.jackpot += 5.0;
        break;
      case 'apocalypse_shaker':
        bonusSpinsPerRound += 1;
        symbolMult += 0.35;
        patternValues.jackpot += 6.0;
        break;
      case 'fated_ivory_die':
        symbolMult += 0.55;
        patternMult += 0.45;
        symbolWeights[blessedSymbol] += 2;
        patternValues.jackpot += 9.0;
        doomsdayMinFace += 1;
        break;
      case 'hellfire_cube':
        symbolMult += 1.0;
        patternMult += 0.8;
        doomsdayExtraCells += 1;
        patternValues.jackpot += 16.0;
        doomsdayJackpotBonus += 0.25;
        spinTaxRate += 0.04;
        break;
      case 'cataclysm_prism_die':
        symbolMult += activeTraitCount * 0.12;
        patternMult += activeTraitCount * 0.10;
        patternValues.jackpot += activeTraitCount * 2.0;
        doomsdayMinFace += 1;
        break;
      case 'omega_doomsday_die':
        symbolMult += 2.4;
        patternMult += 1.9;
        luck += 16;
        doomsdayExtraCells += 2;
        patternValues.jackpot += 40.0;
        doomsdayJackpotBonus += 0.65;
        break;
      // --- AEGIS CHARMS ---
      case 'iron_buckler': {
        shieldPerDeadline += 5;
        const sAdd = currentHpStacks * 0.05;
        aegisCurrentHpBonusSym += sAdd;
        symbolMult += sAdd;
        symbolWeights.clover += 2;
        break;
      }
      case 'vital_talisman': {
        shieldPerDeadline += 4;
        const pAdd = currentHpStacks * 0.04;
        aegisCurrentHpBonusPat += pAdd;
        patternMult += 0.20 + pAdd;
        break;
      }
      case 'bastion_plate': {
        shieldPerDeadline += 8;
        shieldPerRound += 3;
        const pAdd = currentHpStacks * 0.09;
        aegisCurrentHpBonusPat += pAdd;
        patternMult += pAdd;
        break;
      }
      case 'gilded_aegis_coin': {
        shieldPerDeadline += 6;
        const sAdd = currentHpStacks * 0.08;
        aegisCurrentHpBonusSym += sAdd;
        symbolMult += sAdd;
        endOfRoundInterestRate += 0.04;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 400);
        break;
      }
      case 'sanctuary_bell': {
        shieldPerDeadline += 12;
        shieldPerRound += 4;
        const sAdd = currentHpStacks * 0.16;
        aegisCurrentHpBonusSym += sAdd;
        symbolMult += sAdd;
        symbolWeights[blessedSymbol] += 3;
        break;
      }
      case 'aegis_prism': {
        shieldPerDeadline += 10;
        const pAdd = currentHpStacks * 0.16;
        aegisCurrentHpBonusPat += pAdd;
        patternMult += pAdd;
        symbolMult += augmentIds.length * 0.28;
        break;
      }
      case 'fortress_heart': {
        shieldPerDeadline += 18;
        shieldPerRound += 6;
        const sAdd = currentHpStacks * 0.28;
        const pAdd = currentHpStacks * 0.22;
        aegisCurrentHpBonusSym += sAdd;
        aegisCurrentHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        symbolValues.diamond += 5;
        symbolValues.seven += 5;
        break;
      }
      case 'eternal_citadel_sigil': {
        shieldPerDeadline += 20 + activeTraitCount * 3;
        symbolMult += activeTraitCount * 0.16;
        const pAdd = currentHpStacks * 0.24;
        aegisCurrentHpBonusPat += pAdd;
        patternMult += pAdd;
        break;
      }
      case 'celestial_bulwark': {
        shieldPerDeadline += 30;
        shieldPerRound += 10;
        const sAdd = currentHpStacks * 0.48;
        const pAdd = currentHpStacks * 0.38;
        aegisCurrentHpBonusSym += sAdd;
        aegisCurrentHpBonusPat += pAdd;
        symbolMult += sAdd + currentShield * 0.08;
        patternMult += pAdd;
        break;
      }
      // --- BLOODFURY CHARMS ---
      case 'thorn_band': {
        const sAdd = missingHpStacks * 0.12 * bloodfuryScaleMult;
        const pAdd = missingHpStacks * 0.09 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        bloodfuryMissingHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        luck += 4;
        break;
      }
      case 'blood_shard': {
        const sAdd = missingHpStacks * 0.11 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        symbolMult += sAdd;
        luck += 6;
        patternMult += 0.20;
        break;
      }
      case 'crimson_fang': {
        const sAdd = missingHpStacks * 0.22 * bloodfuryScaleMult;
        const pAdd = missingHpStacks * 0.17 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        bloodfuryMissingHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        sixWipeReduction += 0.18;
        break;
      }
      case 'scarlet_quill': {
        const pAdd = missingHpStacks * 0.20 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusPat += pAdd;
        patternMult += pAdd;
        symbolMult += level * 0.10;
        xpBonusPerDeadline += 2;
        break;
      }
      case 'martyr_dice': {
        const sAdd = missingHpStacks * 0.36 * bloodfuryScaleMult;
        const pAdd = missingHpStacks * 0.28 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        bloodfuryMissingHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        patternValues.jackpot += 12.0;
        if (hpRatio <= 0.65) doomsdayExtraCells += 1;
        break;
      }
      case 'crimson_corsair_blade': {
        const sAdd = missingHpStacks * 0.34 * bloodfuryScaleMult;
        const pAdd = missingHpStacks * 0.26 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        bloodfuryMissingHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        contrabandPerWinTokens += 2;
        contrabandEndRoundTokens += 6;
        break;
      }
      case 'soul_socket_pact': {
        extraCharmSlots += 1;
        const sAdd = missingHpStacks * 0.46 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        symbolMult += 1.80 + sAdd;
        patternMult += 1.40;
        break;
      }
      case 'hemorrhage_chalice': {
        shieldPerDeadline += 20;
        const sAdd = missingHpStacks * 0.42 * bloodfuryScaleMult;
        const pAdd = currentHpStacks * 0.24;
        bloodfuryMissingHpBonusSym += sAdd;
        aegisCurrentHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        break;
      }
      case 'heart_of_crimson_abyss': {
        const sAdd = missingHpStacks * 0.85 * bloodfuryScaleMult;
        const pAdd = missingHpStacks * 0.68 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        bloodfuryMissingHpBonusPat += pAdd;
        symbolMult += 3.00 + sAdd;
        patternMult += 2.40 + pAdd;
        if (hpRatio <= 0.50) externalFinalMult *= 1.38;
        break;
      }
      case 'pale_warhorse': {
        symbolMult += 0.65;
        patternMult += 0.85;
        patternValues.l_corner += 1.0;
        patternValues.l_small += 1.6;
        break;
      }
      case 'crimson_warhorse': {
        symbolMult += 2.40;
        patternMult += 2.80;
        patternValues.l_small += 2.8;
        patternValues.l_grand += 6.5;
        bonusSpinsPerRound += 1;
        break;
      }
      case 'obsidian_warhorse': {
        hasObsidianWarhorse = true;
        symbolMult += 5.80;
        patternMult += 6.80;
        patternValues.l_small += 6.5;
        patternValues.l_grand += 15.0;
        break;
      }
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
        xpCostDiscount += 0.2;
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
        ambushBurstPerDry += 0.4;
        ambushDryFreeSpinChance += 0.25;
        break;
      case 'silver_smuggler_stash':
        tributePointMultiplier += 0.25;
        break;
      case 'silver_blessed_omen':
        symbolWeights[blessedSymbol] += 10;
        symbolValues[blessedSymbol] += 2;
        symbolMult += 0.25;
        break;
      case 'gold_compound_vault':
        endOfRoundInterestRate += 0.06;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 10000, Math.round(deadlineDebt * 0.06));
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
        rerollDiscount += 0.4;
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
        xpCostDiscount += 0.25;
        symbolMult += level * 0.15;
        break;
      case 'gold_storm_coiler':
        ambushSuppressHorS = true;
        ambushKeepStreakRatio = Math.max(ambushKeepStreakRatio, 0.45);
        ambushBurstPerDry += 0.8;
        break;
      case 'gold_grand_harmony':
        symbolMult += activeTraitCount * 0.60;
        patternMult += activeTraitCount * 0.45;
        tributePointMultiplier += activeTraitCount * 0.06;
        break;
      case 'gold_divine_favor':
        symbolWeights[blessedSymbol] += 18;
        symbolValues[blessedSymbol] += 5;
        symbolMult += 1.50;
        patternMult += 1.20;
        break;
      case 'prismatic_clover_singularity':
        symbolMult += 6.50;
        patternMult += 5.00;
        luck += 30;
        break;
      case 'prismatic_golden_expansion':
        extraCharmSlots += 2;
        break;
      case 'prismatic_grand_architect':
        patternMult += 6.00;
        patternValues.eye += 4.0;
        patternValues.wings += 4.0;
        patternValues.frame += 4.0;
        patternValues.jackpot += 4.0;
        break;
      case 'prismatic_devils_bargain':
        symbolMult += 10.50;
        patternMult += 8.50;
        spinTaxRate += 0.25;
        break;
      case 'prismatic_infinite_wheel':
        bonusSpinsPerRound += 3;
        luck += 25;
        symbolMult += 4.50;
        break;
      case 'prismatic_omni_synergy':
        symbolMult += 5.50;
        patternMult += 4.50;
        break;
      case 'prismatic_fate_reversal':
        if (deadline >= 10) sixChancePercent += 3.5;
        symbolMult += 6.00;
        reverse666 = true;
        break;
      case 'prismatic_demon_lord_seal':
        if (deadline >= 10) sixChancePercent += 4.5;
        externalFinalMult *= 1.45;
        sixWipeReduction += 0.65;
        break;
      case 'prismatic_level13_ascension':
        symbolMult += level * 0.65;
        patternMult += level * 0.50;
        break;
      case 'prismatic_black_armada':
        contrabandDiscount += 0.40;
        contrabandPerWinTokens += 10;
        break;
      case 'prismatic_tribute_overflow':
        tributePointMultiplier *= 2.5;
        patternMult += 6.50;
        break;
      case 'silver_merchant_ledger':
        vaultCarryoverRatio += 0.08;
        rerollDiscount += 0.15;
        break;
      case 'silver_fruit_fertilizer':
        symbolValues.lemon += 2;
        symbolValues.cherry += 2;
        symbolValues.clover += 2;
        symbolWeights.clover += 5;
        symbolMult += 0.25;
        break;
      case 'silver_doom_die_shard':
        patternValues.jackpot += 10.0;
        patternMult += 0.25;
        doomsdayMinFace += 1;
        break;
      case 'silver_crimson_battery':
        redButtonBonusCharges += 1;
        symbolMult += 0.25;
        break;
      case 'gold_vault_monopoly':
        vaultCarryoverRatio += 0.20;
        endOfRoundInterestRate += 0.10;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 10000, Math.round(deadlineDebt * 0.08));
        symbolMult += 1.00;
        break;
      case 'gold_chaos_dice_forge':
        if (doomsdayDiceCount > 0 || unlockedDeitySet.has('doomsday_dice')) {
          doomsdayDiceCount += 1;
        }
        doomsdayExtraCells += 1;
        patternValues.jackpot += 20.0;
        patternMult += 1.20;
        break;
      case 'gold_ticket_mint':
        extraEarlyPayoffTickets += 2;
        extraTicketOnBigPatternChance += 0.15;
        break;
      case 'gold_treasure_vault':
        symbolValues.bell += 7;
        symbolValues.diamond += 7;
        symbolValues.chest += 7;
        symbolValues.seven += 7;
        symbolMult += 1.20;
        luck += 10;
        break;
      case 'gold_chronos_sprint':
        bonusSpinsPerRound += 2;
        patternMult += 1.35;
        sellRefundBonus += 0.2;
        break;
      case 'prismatic_deity_herald':
        externalFinalMult *= unlockedDeitySet.size > 0 ? 1.65 : 1.0;
        luck += 35;
        extraCharmSlots += 1;
        break;
      case 'prismatic_miracle_clover':
        symbolValues.clover += 22;
        symbolWeights.clover += 40;
        symbolMult += 8.50;
        patternMult += 6.50;
        luck += 40;
        break;
      case 'prismatic_apocalypse_engine':
        if (doomsdayDiceCount > 0 || unlockedDeitySet.has('doomsday_dice')) {
          doomsdayDiceCount += 1;
        }
        doomsdayMinFace = Math.max(doomsdayMinFace, 5);
        doomsdayExtraCells += 3;
        doomsdayJackpotBonus += 1.20;
        patternValues.jackpot += 60.0;
        patternMult += 6.50;
        break;
      case 'prismatic_eternal_treasury':
        vaultCarryoverRatio += 0.60;
        endOfRoundInterestRate += 0.35;
        endOfRoundInterestCap = Math.max(endOfRoundInterestCap, 100000, Math.round(deadlineDebt * 0.15));
        rerollDiscount += 0.50;
        symbolMult += 6.00;
        break;
      case 'prismatic_skyfall_patterns':
        for (const pid of [
          'hor_l', 'hor_xl', 'v_shape', 'inv_v', 'zig', 'zag', 'cross', 'wings', 'eye', 'frame', 'jackpot',
        ] as PatternId[]) {
          patternValues[pid] = Math.round(patternValues[pid] * 1.55 * 10) / 10;
        }
        patternMult += 7.50;
        break;
      case 'prismatic_mythic_forge': {
        extraCharmSlots += 2;
        let legendaryCount = 0;
        for (let i = 0; i < ownedCharms.length; i++) {
          const def = CHARM_MAP[ownedCharms[i].charmId];
          if (def?.rarity === 'legendary') legendaryCount += 1;
        }
        symbolMult += legendaryCount * 3.50;
        patternMult += legendaryCount * 2.80;
        break;
      }
      case 'prismatic_golden_harvest':
        for (let i = 0; i < CORE_SYMBOL_IDS.length; i++) {
          const sid = CORE_SYMBOL_IDS[i];
          symbolValues[sid] = Math.round(symbolValues[sid] * 1.55);
        }
        symbolMult += 7.00;
        luck += 25;
        break;
      case 'prismatic_void_breaker':
        hasVoidBreakerAugment = true;
        externalFinalMult *= 1.50;
        bonusSpinsPerRound += 2;
        luck += 25;
        break;
      case 'prismatic_lucky_resonance':
        luck += 65;
        fortuneCritChanceBonus += 0.20;
        patternMult += 6.50;
        symbolMult += 5.50;
        break;
      case 'prismatic_red_overdrive':
        redButtonBonusCharges += 5;
        symbolMult += 8.50;
        patternMult += 6.50;
        bonusSpinsPerRound += 4;
        break;
      case 'prismatic_celestial_blessing':
        symbolWeights[blessedSymbol] += 50;
        symbolValues[blessedSymbol] += 20;
        externalFinalMult *= 1.45;
        symbolMult += 6.50;
        break;
      case 'prismatic_chaos_crown':
        symbolMult += 8.00;
        patternMult += 8.00;
        luck += 40;
        extraCharmSlots += 1;
        bonusSpinsPerRound += 3;
        break;
      // --- HP & SHIELD AUGMENTS (3 Silver / 3 Gold / 3 Prismatic) ---
      case 'silver_iron_ward':
        shieldPerDeadline += 8;
        break;
      case 'silver_blood_dividend': {
        const sAdd = missingHpStacks * 0.28 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        symbolMult += sAdd;
        break;
      }
      case 'silver_vital_spring': {
        healOnPayoff += 6;
        const pAdd = currentHpStacks * 0.14;
        aegisCurrentHpBonusPat += pAdd;
        patternMult += pAdd;
        break;
      }
      case 'gold_aegis_fortress':
        shieldPerDeadline += 20;
        shieldPerRound += 6;
        symbolMult += shieldStacks * 0.50;
        patternMult += shieldStacks * 0.40;
        break;
      case 'gold_berserker_pact': {
        const sAdd = missingHpStacks * 0.95 * bloodfuryScaleMult;
        const pAdd = missingHpStacks * 0.76 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        bloodfuryMissingHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        luck += Math.round(missingHpStacks * 5 * bloodfuryScaleMult);
        if (hpRatio <= 0.50) bonusSpinsPerRound += 1;
        break;
      }
      case 'gold_blood_market_vip':
        hpCostDiscount += 0.40;
        extraCharmSlots += 1;
        symbolMult += 1.25;
        break;
      case 'prismatic_immortal_citadel': {
        shieldPerDeadline += 30;
        hpDamageReduction += 0.50;
        const sAdd = currentHpStacks * 0.70;
        const pAdd = currentHpStacks * 0.56;
        aegisCurrentHpBonusSym += sAdd;
        aegisCurrentHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        break;
      }
      case 'prismatic_crimson_ascension': {
        const sAdd = missingHpStacks * 2.50 * bloodfuryScaleMult;
        const pAdd = missingHpStacks * 2.00 * bloodfuryScaleMult;
        bloodfuryMissingHpBonusSym += sAdd;
        bloodfuryMissingHpBonusPat += pAdd;
        symbolMult += sAdd;
        patternMult += pAdd;
        luck += Math.round(missingHpStacks * 12 * bloodfuryScaleMult);
        if (hpRatio <= 0.50) externalFinalMult *= 1.65;
        break;
      }
      case 'prismatic_soul_forged_vault':
        extraCharmSlots += 2;
        healOnPayoff += 10;
        shieldPerDeadline += 15;
        symbolMult += 5.80;
        patternMult += 4.60;
        break;
      case 'silver_beast_treat':
        symbolMult += 0.35;
        beastPerEatSymScale += 0.03;
        beastPerEatPatScale += 0.02;
        beastXpBonusFlat += 2;
        beastSpitCoinsMult *= 1.5;
        break;
      case 'gold_beast_symbiosis':
        extraCharmSlots += 1;
        beastXpMult *= 2;
        beastPerLvSymScale += 0.45;
        beastPerLvPatScale += 0.35;
        beastPerLvLuckScale += 3;
        beastSpitCoinsMult *= 1.8;
        break;
      case 'prismatic_beast_overlord':
        bonusSpinsPerRound += 2;
        beastXpMult *= 2;
        beastPerLvSymScale += 1.30;
        beastPerLvPatScale += 1.00;
        beastPerLvLuckScale += 6;
        beastSpitCoinsMult *= 2.5;
        beastEvolvedFinalMult *= 1.45;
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
  patternMult += roundBuffs.patternMultBonus + roundBuffs.chronosPatternMultBonus;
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
  if (unlockedDeitySet.has('aegis')) {
    symbolMult += currentShield * 0.5;
  }
  if (unlockedDeitySet.has('bloodfury')) {
    externalFinalMult *= 1.55;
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

  // 6.6. Apply Beast Tamer (Luyện Thú) active beast growth & Feralis-Ω Deity overcap
  const beastTamerActive = tierById.beast_tamer >= 0 && Boolean(beastState?.beastId);
  const beastDeityUncapped = unlockedDeitySet.has('beast_tamer');
  let beastOvercapLevels = 0;
  let beastOvercapFinalMult = 1;
  let beastBonusSymMult = 0;
  let beastBonusPatMult = 0;
  let beastBonusLuck = 0;

  if (beastTamerActive && beastState) {
    const lv = Math.max(1, beastState.level);
    const eatStacks = Math.max(0, beastState.eatStatStacks);
    let addSym = 0.4 + (lv - 1) * beastPerLvSymScale + eatStacks * beastPerEatSymScale;
    let addPat = 0.3 + (lv - 1) * beastPerLvPatScale + eatStacks * beastPerEatPatScale;
    let addLuck = 4 + (lv - 1) * beastPerLvLuckScale;
    if (beastState.evolved) {
      addSym += 1.6;
      addPat += 1.2;
      addLuck += 8;
      if (beastEvolvedFinalMult > 1) {
        externalFinalMult *= beastEvolvedFinalMult;
      }
    }
    symbolMult += addSym;
    patternMult += addPat;
    luck += addLuck;
    beastBonusSymMult += addSym;
    beastBonusPatMult += addPat;
    beastBonusLuck += addLuck;
    if (beastState.permanentCloverBonus > 0) {
      symbolValues.clover += beastState.permanentCloverBonus;
    }
  }

  const beastSpitLevelMult =
    beastTamerActive && beastState
      ? getBeastSpitLevelMultiplier(
          beastState.level,
          beastState.evolved,
          beastDeityUncapped
        )
      : 1;

  if (beastDeityUncapped) {
    symbolMult += 12.0;
    patternMult += 9.6;
    luck += 25;
    beastBonusSymMult += 12.0;
    beastBonusPatMult += 9.6;
    beastBonusLuck += 25;
    if (beastState?.beastId && beastState.level > BEAST_MAX_BASE_LEVEL) {
      beastOvercapLevels = beastState.level - BEAST_MAX_BASE_LEVEL;
      beastOvercapFinalMult = Math.round((1 + beastOvercapLevels * 0.25) * 100) / 100;
      externalFinalMult *= beastOvercapFinalMult;
    }
  }

  let sixBlockChance =
    roundBuffs.blockAllSixesThisRound ||
    contrabandSilverBullets ||
    unlockedDeitySet.has('exorcist')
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
    spinTaxRate *= 0.4; // Updated from 0.5 to match 60% reduction in Void Breaker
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
    drySpinStreak,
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
    maxHp,
    maxShield,
    effectiveHp,
    missingHp,
    currentShield,
    shieldPerDeadline,
    shieldPerRound,
    healOnPayoff,
    hpCostDiscount: Math.min(0.75, Math.round(hpCostDiscount * 100) / 100),
    hpDamageReduction: Math.min(0.75, Math.round(hpDamageReduction * 100) / 100),
    aegisTier,
    bloodfuryTier,
    aegisCurrentHpBonusSym: Math.round(aegisCurrentHpBonusSym * 100) / 100,
    aegisCurrentHpBonusPat: Math.round(aegisCurrentHpBonusPat * 100) / 100,
    bloodfuryMissingHpBonusSym: Math.round(bloodfuryMissingHpBonusSym * 100) / 100,
    bloodfuryMissingHpBonusPat: Math.round(bloodfuryMissingHpBonusPat * 100) / 100,
    fourHorsemenTier,
    fourHorsemenActive,
    hasObsidianWarhorse,
    beastTamerActive,
    beastDeityUncapped,
    beastOvercapLevels,
    beastOvercapFinalMult,
    beastBonusSymMult: Math.round(beastBonusSymMult * 100) / 100,
    beastBonusPatMult: Math.round(beastBonusPatMult * 100) / 100,
    beastBonusLuck,
    beastXpBonusFlat,
    beastXpMult,
    beastSpitCoinsMult: Math.round(beastSpitCoinsMult * 100) / 100,
    beastSpitPercent: BEAST_SPIT_VALUE_PERCENT,
    beastSpitLevelMult,
    beastPerEatSymScale: Math.round(beastPerEatSymScale * 100) / 100,
    beastPerEatPatScale: Math.round(beastPerEatPatScale * 100) / 100,
    beastPerLvSymScale: Math.round(beastPerLvSymScale * 100) / 100,
    beastPerLvPatScale: Math.round(beastPerLvPatScale * 100) / 100,
    beastPerLvLuckScale,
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
  currentRound: number,
  frozenCells: FrozenCell[] = []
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

    let seedPatternId: PatternId = stats.fourHorsemenActive ? 'l_corner' : 'hor_s';
    if (stats.fourHorsemenActive) {
      if (tierRoll < jackpotChance + grandChance) {
        seedPatternId = 'l_grand';
      } else if (tierRoll < jackpotChance + grandChance + advChance) {
        seedPatternId = 'l_small';
      } else {
        seedPatternId = 'l_corner';
      }
    } else if (tierRoll < jackpotChance) {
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
      const pid: PatternId = stats.fourHorsemenActive
        ? Math.random() < 0.55
          ? 'l_small'
          : 'l_corner'
        : SECOND_POOL[(Math.random() * 4) | 0];
      const inst = PATTERNS[pid].instances;
      const cells = inst[(Math.random() * inst.length) | 0];
      for (let i = 0; i < cells.length; i++) {
        grid[cells[i].row][cells[i].col] = secondSym;
      }
    }
  }

  // Restore Hàn Băng Long frozen cells so they stay locked in place from the previous spin
  let frozenMask = 0;
  if (frozenCells.length > 0) {
    for (let i = 0; i < frozenCells.length; i++) {
      const fc = frozenCells[i];
      if (fc.row >= 0 && fc.row < 3 && fc.col >= 0 && fc.col < 5) {
        grid[fc.row][fc.col] = fc.symbolId;
        frozenMask |= 1 << (fc.row * 5 + fc.col);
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
        const bit = 1 << (5 + col);
        if ((lockedMask & bit) !== 0 || (frozenMask & bit) !== 0) continue;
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
        const bit = 1 << (5 + col);
        if ((lockedMask & bit) !== 0 || (frozenMask & bit) !== 0) continue;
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
  purifiedSixCells: PatternCoord[] = [],
  beastState?: BeastState,
  spinsRemainingAfterSpend: number = 0,
  frozenCellsUsed?: FrozenCell[]
): SpinResult {
  const hasDeity = (id: TraitId) => stats.unlockedDeities.includes(id);
  const deityEffects: DeitySpinEffect[] = [];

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

  const topTreasureSym: CoreSymbolId =
    stats.symbolValues.seven >= stats.symbolValues.diamond ? 'seven' : 'diamond';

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
        summary: `Mọc ${sprouted.length} ô Cỏ 4 Lá${sylvanisFruitBoostTriggered ? ' · +1 giá trị Trái Cây' : ''}`,
        affectedCells: sprouted,
      });
    }
  }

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
        summary: `Dát vàng Cột ${col + 1} thành ${SYMBOLS[topTreasureSym].shortName}`,
        affectedCells: gildedCells,
        affectedCol: col,
      });
    }
  }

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
        summary: 'Phản chiếu laser Cột 1 → Cột 5 · ×1.55 Mẫu ≥4 ô',
        affectedCells: mirroredCells,
      });
    }
  }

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
        summary: `Thăng hoa ${cells.length} ô thành ${SYMBOLS[topTreasureSym].shortName}`,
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
          summary: `Giả kim Hàng ${bestRow + 1} thành 4 ô ${SYMBOLS[bestSym].shortName}`,
          affectedCells: changed,
          affectedRow: bestRow,
        });
      }
    }
  }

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
        summary: `Trảm Ảnh Hàng Giữa thành ${SYMBOLS[topTreasureSym].shortName} (Chuỗi ${drySpinStreak})`,
        affectedCells: slashed,
        affectedRow: 1,
      });
    }
  }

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
        summary: `Đại bác bắn ${blasted.length} ô thành ${SYMBOLS[topTreasureSym].shortName}`,
        affectedCells: blasted,
      });
    }
  }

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
        summary: `Thánh Quang hóa ${beamed.length} ô thành ${SYMBOLS[stats.blessedSymbol].shortName} (×1.75)`,
        affectedCells: beamed,
      });
    }
  }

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
      summary: `Chiếu Chỉ đặt ${SYMBOLS[bestSym].shortName} tại Ô Tâm`,
      affectedCells: [{ row: 1, col: 2 }],
    });
  }

  let shieldGained = 0;
  let hpHealed = 0;

  if (hasDeity('aegis')) {
    shieldGained += 4;
    const transformed: PatternCoord[] = [];
    if (stats.currentShield >= 30) {
      const candidates: { row: number; col: number; val: number }[] = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          if ((lockedMask & (1 << (r * 5 + c))) !== 0) continue;
          const sym = grid[r][c];
          if (sym === 'six' || sym === topTreasureSym) continue;
          candidates.push({ row: r, col: c, val: stats.symbolValues[sym] });
        }
      }
      candidates.sort((a, b) => a.val - b.val);
      for (const cand of candidates.slice(0, 2)) {
        setCellSym(cand.row, cand.col, topTreasureSym);
        transformed.push({ row: cand.row, col: cand.col });
      }
    }
    const d = DEITIES.aegis;
    deityEffects.push({
      traitId: 'aegis',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary:
        transformed.length > 0
          ? `Quang Thuẫn +4 Khiên & hóa ${transformed.length} ô thành ${SYMBOLS[topTreasureSym].shortName}`
          : 'Thành Lũy Quang Thuẫn tạo +4 Khiên bảo vệ',
      affectedCells: transformed,
    });
  }

  if (hasDeity('bloodfury') && stats.effectiveHp <= stats.maxHp * 0.65) {
    const candidates: PatternCoord[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if ((lockedMask & (1 << (r * 5 + c))) !== 0) continue;
        const sym = grid[r][c];
        if (sym === 'six' || sym === 'seven') continue;
        candidates.push({ row: r, col: c });
      }
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }
    const forged = candidates.slice(0, 2);
    for (const cell of forged) {
      setCellSym(cell.row, cell.col, 'seven');
    }
    if (forged.length > 0) {
      const d = DEITIES.bloodfury;
      deityEffects.push({
        traitId: 'bloodfury',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Huyết Tế hóa ${forged.length} ô thành Số 7 Đỏ (×1.55)`,
        affectedCells: forged,
      });
    }
  }

  if (hasDeity('four_horsemen') && stats.fourHorsemenActive) {
    const targetSym: CoreSymbolId =
      stats.symbolValues.seven >= stats.symbolValues.diamond ? 'seven' : 'diamond';
    const grandInstances = PATTERNS.l_grand.instances;
    const cleanInstances: PatternCoord[][] = [];
    for (let i = 0; i < grandInstances.length; i++) {
      const inst = grandInstances[i];
      let blocked = false;
      for (let j = 0; j < inst.length; j++) {
        const cell = inst[j];
        if (
          (lockedMask & (1 << (cell.row * 5 + cell.col))) !== 0 ||
          grid[cell.row][cell.col] === 'six'
        ) {
          blocked = true;
          break;
        }
      }
      if (!blocked) cleanInstances.push(inst);
    }
    const pool = cleanInstances.length > 0 ? cleanInstances : grandInstances;
    const pickedL = pool[(Math.random() * pool.length) | 0];
    const carved: PatternCoord[] = [];
    for (let i = 0; i < pickedL.length; i++) {
      const cell = pickedL[i];
      if ((lockedMask & (1 << (cell.row * 5 + cell.col))) !== 0) continue;
      if (grid[cell.row][cell.col] === 'six') continue;
      setCellSym(cell.row, cell.col, targetSym);
      carved.push({ row: cell.row, col: cell.col });
    }
    if (carved.length > 0) {
      const d = DEITIES.four_horsemen;
      deityEffects.push({
        traitId: 'four_horsemen',
        deityName: d.name,
        powerName: d.powerName,
        accentHex: d.accentHex,
        animationStyle: d.animationStyle,
        summary: `Khắc Đại Chữ L (${carved.length} ô ${SYMBOLS[targetSym].shortName}) · ×1.85 Chữ L`,
        affectedCells: carved,
      });
    }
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
      summary: `Thánh Hỏa hóa ${sixesBlockedCount} Số 6 thành Số 7 Đỏ`,
      affectedCells: purgedCells,
    });
  }

  const ambushBurstMultiplier =
    drySpinStreak > 0 && stats.ambushBurstPerDry > 0
      ? Math.round((1 + drySpinStreak * stats.ambushBurstPerDry) * 100) / 100
      : 1;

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

  let doomsdayDiceRolls: number[] | undefined;
  let doomsdayTargetSymbol: CoreSymbolId | undefined;
  let doomsdayConvertedCells: PatternCoord[] | undefined;

  if (stats.doomsdayDiceTier > 0 && stats.doomsdayDiceCount > 0) {
    let existingPatternMask = 0;
    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;
      if (stats.fourHorsemenActive) {
        if (!isLShapePattern(patternId)) continue;
      } else {
        if (isLShapePattern(patternId)) continue;
      }
      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      
      const ambushTier = stats.activeTraits.find(t => t.trait.id === 'ambush')?.activeTierIndex ?? -1;
      if (ambushTier >= 1 && patternId === 'vert') continue;

      if (bossModType === 'disable_basic_patterns') {
        if (patternId === 'hor_s' || patternId === 'vert') continue;
        if (bossModPow >= 2 && patternId === 'diag') continue;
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
        summary: `Tung ${rolls.length}d6 [${rolls.join('+')}] → đổi ${converted.length} ô ${SYMBOLS[targetSym].shortName}`,
        affectedCells: converted,
      });
    }
  }

  // ============ BEAST TAMER (LUYỆN THÚ) — FEEDS ON NON-PATTERN SYMBOLS BEFORE SCORING ============
  let beastEvent: BeastSpinEvent | undefined;
  let nextBeastState: BeastState | undefined = beastState ? { ...beastState } : undefined;
  let blazingSevenMask = 0;
  const blazingSevenCells: PatternCoord[] = [];
  let beastCoinsSpit = 0;
  let beastCatTickets = 0;
  let beastCatTribute = 0;
  let beastCatBlackCoins = 0;

  if (nextBeastState?.beastId && stats.beastTamerActive) {
    const beastId = nextBeastState.beastId;
    // Determine cells already belonging to any active scoring pattern
    let preFeedPatternMask = 0;
    const ambushTierForFeed =
      stats.activeTraits.find((t) => t.trait.id === 'ambush')?.activeTierIndex ?? -1;
    for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
      const entry = COMPILED_PATTERNS[pIdx];
      const patternId = entry.patternId;
      if (stats.fourHorsemenActive) {
        if (!isLShapePattern(patternId)) continue;
      } else {
        if (isLShapePattern(patternId)) continue;
      }
      if (stats.ambushSuppressHorS && patternId === 'hor_s') continue;
      if (ambushTierForFeed >= 1 && patternId === 'vert') continue;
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
          preFeedPatternMask |= inst.mask;
        }
      }
    }

    const eatenCells: PatternCoord[] = [];
    const eatenSymbols: SymbolId[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const bit = 1 << (r * 5 + c);
        if ((lockedMask & bit) !== 0) continue;
        if ((preFeedPatternMask & bit) !== 0) continue;
        const sym = grid[r][c];
        // 6-6-6 can NEVER be eaten
        if (sym === 'six' && triggered666) continue;
        let matchesDiet = false;
        if (beastId === 'beast_deer') {
          matchesDiet = sym === 'lemon' || sym === 'cherry' || sym === 'clover';
        } else if (beastId === 'beast_cat') {
          matchesDiet = sym === 'bell' || sym === 'chest' || sym === 'diamond';
        } else if (beastId === 'beast_dragon') {
          matchesDiet = sym === 'seven' || sym === 'six';
        }
        if (matchesDiet) {
          eatenCells.push({ row: r, col: c });
          eatenSymbols.push(sym);
        }
      }
    }

    const levelBefore = nextBeastState.level;
    const isUncapped = hasDeity('beast_tamer');
    const xpPerCell = beastId === 'beast_deer' ? 1 : beastId === 'beast_cat' ? 2 : 4;
    let xpGained = 0;
    let justEvolved = false;
    let needsDragonChoice = false;
    let deerHealedHp = 0;
    let deerShieldGained = 0;
    let deerCloverBonusGained = 0;
    const waterMorphCells: PatternCoord[] = [];
    let tidalStacksGained = 0;
    const iceFrozenCells: FrozenCell[] = [];
    let iceTargetSymbol: CoreSymbolId | undefined;
    let fireHpBurned = 0;

    if (eatenCells.length > 0) {
      xpGained = Math.max(
        1,
        Math.round((eatenCells.length * xpPerCell + stats.beastXpBonusFlat) * stats.beastXpMult)
      );
      nextBeastState.totalEaten += eatenCells.length;
      nextBeastState.eatStatStacks += eatenCells.length;

      // Apply XP & leveling (capped at Lv.10 without Feralis-Ω Deity)
      if (nextBeastState.level < BEAST_MAX_BASE_LEVEL || isUncapped) {
        nextBeastState.xp += xpGained;
        while (
          nextBeastState.xp >= BEAST_XP_PER_LEVEL &&
          (nextBeastState.level < BEAST_MAX_BASE_LEVEL || isUncapped)
        ) {
          nextBeastState.xp -= BEAST_XP_PER_LEVEL;
          nextBeastState.level += 1;
        }
        if (!isUncapped && nextBeastState.level >= BEAST_MAX_BASE_LEVEL) {
          nextBeastState.level = BEAST_MAX_BASE_LEVEL;
          nextBeastState.xp = 0;
        }
      }

      // Check Lv.10 Evolution
      if (!nextBeastState.evolved && nextBeastState.level >= BEAST_MAX_BASE_LEVEL) {
        if (beastId === 'beast_deer' || beastId === 'beast_cat') {
          nextBeastState.evolved = true;
          justEvolved = true;
        } else if (beastId === 'beast_dragon' && !nextBeastState.dragonForm) {
          needsDragonChoice = true;
        }
      }

      // Spit out a small % of each eaten symbol's coin value, multiplied by Beast's own level-scaling multiplier
      let eatenValSum = 0;
      for (let i = 0; i < eatenSymbols.length; i++) {
        const s = eatenSymbols[i];
        eatenValSum += s === 'six' ? 10 : stats.symbolValues[s];
      }
      const spitLevelMult = getBeastSpitLevelMultiplier(
        nextBeastState.level,
        nextBeastState.evolved,
        isUncapped
      );
      beastCoinsSpit = Math.max(
        1,
        Math.round(
          eatenValSum *
            BEAST_SPIT_VALUE_PERCENT *
            spitLevelMult *
            stats.beastSpitCoinsMult
        )
      );

      // Evolved passive triggers
      if (nextBeastState.evolved) {
        if (beastId === 'beast_deer') {
          // Bạch Lộc Trường Sinh: every 3 fruits eaten -> +1 HP; if full HP -> +2 Shield or +1 permanent Clover base value
          nextBeastState.evoCounter += eatenCells.length;
          while (nextBeastState.evoCounter >= 3) {
            nextBeastState.evoCounter -= 3;
            if (stats.effectiveHp + deerHealedHp < stats.maxHp) {
              deerHealedHp += 1;
              hpHealed += 1;
            } else if (Math.random() < 0.5) {
              deerShieldGained += 2;
              shieldGained += 2;
            } else {
              deerCloverBonusGained += 1;
              nextBeastState.permanentCloverBonus += 1;
            }
          }
        } else if (beastId === 'beast_cat') {
          // Mèo Thần Tài: every 4 treasure cells eaten -> +1 Ticket, OR Tribute / Black Coins if active
          const tributeTierIdx =
            stats.activeTraits.find((t) => t.trait.id === 'tribute')?.activeTierIndex ?? -1;
          const contrabandTierIdx =
            stats.activeTraits.find((t) => t.trait.id === 'contraband')?.activeTierIndex ?? -1;
          const tLevel = tributeTierIdx + 1;
          const cLevel = contrabandTierIdx + 1;
          nextBeastState.evoCounter += eatenCells.length;
          while (nextBeastState.evoCounter >= 4) {
            nextBeastState.evoCounter -= 4;
            if (tLevel === 0 && cLevel === 0) {
              beastCatTickets += 1;
            } else if (tLevel > cLevel) {
              beastCatTribute += 45;
            } else if (cLevel > tLevel) {
              beastCatBlackCoins += 8;
            } else if (Math.random() < 0.5) {
              beastCatTribute += 45;
            } else {
              beastCatBlackCoins += 8;
            }
          }
        } else if (beastId === 'beast_dragon') {
          if (nextBeastState.dragonForm === 'water') {
            // Thủy Long Vương: eating 6 transforms it to left/right neighbor; eating 7 adds +1 Tidal Stack
            for (let i = 0; i < eatenCells.length; i++) {
              const cell = eatenCells[i];
              const origSym = eatenSymbols[i];
              if (origSym === 'six') {
                const candidates: CoreSymbolId[] = [];
                if (cell.col > 0) {
                  const leftBit = 1 << (cell.row * 5 + (cell.col - 1));
                  const leftSym = grid[cell.row][cell.col - 1];
                  if ((lockedMask & leftBit) === 0 && leftSym !== 'six') {
                    candidates.push(leftSym);
                  }
                }
                if (cell.col < 4) {
                  const rightBit = 1 << (cell.row * 5 + (cell.col + 1));
                  const rightSym = grid[cell.row][cell.col + 1];
                  if ((lockedMask & rightBit) === 0 && rightSym !== 'six') {
                    candidates.push(rightSym);
                  }
                }
                const targetSym: CoreSymbolId =
                  candidates.length > 0
                    ? candidates[(Math.random() * candidates.length) | 0]
                    : stats.doomsdayTopSymbol;
                setCellSym(cell.row, cell.col, targetSym);
                waterMorphCells.push({ row: cell.row, col: cell.col });
              } else if (origSym === 'seven') {
                tidalStacksGained += 1;
                nextBeastState.tidalStacks += 1;
              }
            }
          } else if (nextBeastState.dragonForm === 'ice') {
            // Hàn Băng Long: freeze all cells of highest-weight symbol for the next spin
            iceTargetSymbol = stats.doomsdayTopSymbol;
            for (let r = 0; r < 3; r++) {
              for (let c = 0; c < 5; c++) {
                const bit = 1 << (r * 5 + c);
                if ((lockedMask & bit) !== 0) continue;
                if (grid[r][c] === iceTargetSymbol) {
                  iceFrozenCells.push({ row: r, col: c, symbolId: iceTargetSymbol });
                }
              }
            }
          } else if (nextBeastState.dragonForm === 'fire') {
            // Viêm Ngục Long:
            // - Eating 6 -> transform into Blazing Red 7 + burn 2 HP
            // - Eating 7 -> ignite 2 lowest-value cells into Blazing Red 7
            let igniteQuota = 0;
            for (let i = 0; i < eatenCells.length; i++) {
              const cell = eatenCells[i];
              const origSym = eatenSymbols[i];
              if (origSym === 'six') {
                setCellSym(cell.row, cell.col, 'seven');
                const bit = 1 << (cell.row * 5 + cell.col);
                if ((blazingSevenMask & bit) === 0) {
                  blazingSevenMask |= bit;
                  blazingSevenCells.push({ row: cell.row, col: cell.col });
                }
                fireHpBurned += 2;
              } else if (origSym === 'seven') {
                igniteQuota += 2;
              }
            }
            if (igniteQuota > 0) {
              const nonSevenTargets: Array<{ row: number; col: number; val: number }> = [];
              const regularSevenTargets: Array<{ row: number; col: number; val: number }> = [];
              for (let r = 0; r < 3; r++) {
                for (let c = 0; c < 5; c++) {
                  const bit = 1 << (r * 5 + c);
                  if ((lockedMask & bit) !== 0) continue;
                  if ((blazingSevenMask & bit) !== 0) continue;
                  const s = grid[r][c];
                  if (s === 'six') continue;
                  if (s === 'seven') {
                    regularSevenTargets.push({ row: r, col: c, val: stats.symbolValues.seven });
                  } else {
                    nonSevenTargets.push({ row: r, col: c, val: stats.symbolValues[s] });
                  }
                }
              }
              nonSevenTargets.sort((a, b) => a.val - b.val);
              const pool = [...nonSevenTargets, ...regularSevenTargets];
              const toIgnite = Math.min(igniteQuota, pool.length);
              for (let i = 0; i < toIgnite; i++) {
                const target = pool[i];
                setCellSym(target.row, target.col, 'seven');
                const bit = 1 << (target.row * 5 + target.col);
                if ((blazingSevenMask & bit) === 0) {
                  blazingSevenMask |= bit;
                  blazingSevenCells.push({ row: target.row, col: target.col });
                }
              }
            }
          }
        }
      }

      // Recalculate sixCount if Thủy Long or Viêm Ngục Long transformed any 6s before scoring
      if (waterMorphCells.length > 0 || blazingSevenCells.length > 0) {
        sixCount = 0;
        if (grid[1][1] === 'six') sixCount += 1;
        if (grid[1][2] === 'six') sixCount += 1;
        if (grid[1][3] === 'six') sixCount += 1;
      }

      const displayName = getBeastDisplayName(nextBeastState);
      const accentHex =
        beastId === 'beast_deer'
          ? '#4ADE80'
          : beastId === 'beast_cat'
            ? '#FACC15'
            : nextBeastState.dragonForm === 'water'
              ? '#38BDF8'
              : nextBeastState.dragonForm === 'ice'
                ? '#67E8F9'
                : nextBeastState.dragonForm === 'fire'
                  ? '#FB7185'
                  : '#F97316';

      const parts: string[] = [
        `${displayName} ăn ${eatenCells.length} ô (+${xpGained} XP · +${formatMoney(beastCoinsSpit)} Φ)`,
      ];
      if (justEvolved) parts.push(`TIẾN HÓA → ${displayName}!`);
      if (needsDragonChoice) parts.push('Đạt Cấp 10 — Chọn dạng Rồng Tiến Hóa!');
      if (deerHealedHp > 0) parts.push(`+${deerHealedHp} Máu`);
      if (deerShieldGained > 0) parts.push(`+${deerShieldGained} Khiên`);
      if (deerCloverBonusGained > 0) parts.push(`+${deerCloverBonusGained} G.trị Cỏ 4 Lá`);
      if (beastCatTickets > 0) parts.push(`+${beastCatTickets} Ticket`);
      if (beastCatTribute > 0) parts.push(`+${beastCatTribute} Phúc Lộc`);
      if (beastCatBlackCoins > 0) parts.push(`+${beastCatBlackCoins} HHĐ`);
      if (waterMorphCells.length > 0) parts.push(`Biến ${waterMorphCells.length} Số 6`);
      if (tidalStacksGained > 0) parts.push(`+${tidalStacksGained} Thủy Triều`);
      if (iceFrozenCells.length > 0 && iceTargetSymbol) {
        parts.push(`Đóng băng ${iceFrozenCells.length} ô ${SYMBOLS[iceTargetSymbol].shortName}`);
      }
      if (blazingSevenCells.length > 0) {
        parts.push(`Hóa ${blazingSevenCells.length} Số 7 Đỏ${fireHpBurned > 0 ? ` (-${fireHpBurned} Máu)` : ''}`);
      }

      beastEvent = {
        beastId,
        beastDisplayName: displayName,
        eatenCells,
        eatenSymbols: [...eatenSymbols],
        eatenCount: eatenCells.length,
        xpGained,
        levelBefore,
        levelAfter: nextBeastState.level,
        leveledUp: nextBeastState.level > levelBefore,
        justEvolved,
        needsDragonChoice,
        coinsSpit: beastCoinsSpit,
        accentHex,
        summary: parts.join(' · '),
        deerHealedHp,
        deerShieldGained,
        deerCloverBonusGained,
        catTicketsGained: beastCatTickets,
        catTributeGained: beastCatTribute,
        catBlackCoinsGained: beastCatBlackCoins,
        waterMorphCells,
        tidalStacksGained,
        tidalPoolAdded: 0,
        tidalPoolReleased: 0,
        tidalReleaseMultiplier: 1,
        iceFrozenCells,
        iceTargetSymbol,
        fireBlazingCells: [...blazingSevenCells],
        fireHpBurned,
      };

      if (isUncapped) {
        const d = DEITIES.beast_tamer;
        deityEffects.push({
          traitId: 'beast_tamer',
          deityName: d.name,
          powerName: d.powerName,
          accentHex: d.accentHex,
          animationStyle: d.animationStyle,
          summary:
            nextBeastState.level > BEAST_MAX_BASE_LEVEL
              ? `Phá trần Lv.${nextBeastState.level} (×${(1 + (nextBeastState.level - BEAST_MAX_BASE_LEVEL) * 0.25).toFixed(2)} thưởng cuối)`
              : `Cường hóa ${displayName} ăn ${eatenCells.length} ô (+${formatMoney(beastCoinsSpit)} Φ)`,
          affectedCells: eatenCells,
        });
      }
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

  const ambushTier =
    stats.activeTraits.find((t) => t.trait.id === 'ambush')?.activeTierIndex ?? -1;

  for (let pIdx = 0; pIdx < COMPILED_PATTERNS.length; pIdx++) {
    const entry = COMPILED_PATTERNS[pIdx];
    const patternId = entry.patternId;

    // Exclusive Tứ Mã Mode: ONLY L-shape patterns score; ALL 14 standard patterns are disabled!
    if (stats.fourHorsemenActive) {
      if (!isLShapePattern(patternId)) continue;
    } else {
      if (isLShapePattern(patternId)) continue;
    }

    if (stats.ambushSuppressHorS && patternId === 'hor_s') {
      continue;
    }

    if (ambushTier >= 1 && patternId === 'vert') {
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
      if (hasThanatos && isLShapePattern(patternId)) {
        deityMatchMult *= 1.85;
      }
      if (patternId === 'jackpot') {
        if (stats.doomsdayJackpotBonus > 0) {
          deityMatchMult *= 1 + stats.doomsdayJackpotBonus;
        }
        if (hasAzathoth) {
          deityMatchMult *= 2.5;
        }
      }

      let blazingSevenCount = 0;
      if (firstSym === 'seven' && blazingSevenMask !== 0) {
        let overlap = inst.mask & blazingSevenMask;
        while (overlap !== 0) {
          overlap &= overlap - 1;
          blazingSevenCount += 1;
        }
        if (blazingSevenCount > 0) {
          patVal = Math.round(patVal * (1 + blazingSevenCount * 0.55) * 100) / 100;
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
        blazingSevenCount: blazingSevenCount > 0 ? blazingSevenCount : undefined,
      });

      if (patternId === 'jackpot') {
        jackpotTriggered = true;
      }
    }
  }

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
      summary: `Vang Âm ×1.60 cho ${matches.length - 1} mẫu phụ`,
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

  if (
    stats.hasObsidianWarhorse &&
    stats.fourHorsemenActive &&
    matches.length >= 2 &&
    grossPayout > 0
  ) {
    grossPayout = Math.round(grossPayout * 1.45);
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
    const mult = Math.pow(1.45, sixCount);
    grossPayout = Math.round(grossPayout * mult);
    const d = DEITIES.hex666;
    deityEffects.push({
      traitId: 'hex666',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: `Lục Ấn ×${mult.toFixed(2)} từ ${sixCount} Số 6`,
      affectedCells: [
        { row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 },
      ],
    });
  }

  if (hasDeity('archfiend') && sixCount > 0 && grossPayout > 0) {
    grossPayout = Math.round(grossPayout * 1.6);
    const d = DEITIES.archfiend;
    deityEffects.push({
      traitId: 'archfiend',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Ngai Vàng Lửa Ngục ×1.60 thưởng',
      affectedCells: [
        { row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 },
      ],
    });
  }

  // Add beast spit-out coins (from eating before scoring)
  if (beastCoinsSpit > 0) {
    grossPayout += beastCoinsSpit;
  }

  // Thủy Long Vương 70% release / 30% untaxed & 666-immune Tidal Pool
  const isWaterDragon =
    nextBeastState?.beastId === 'beast_dragon' &&
    nextBeastState.evolved &&
    nextBeastState.dragonForm === 'water';
  let tidalPoolAdded = 0;
  let taxableGross = grossPayout;
  if (isWaterDragon && grossPayout > 0) {
    tidalPoolAdded = Math.floor(grossPayout * 0.3);
    taxableGross = Math.max(0, grossPayout - tidalPoolAdded);
    nextBeastState!.tidalPool += tidalPoolAdded;
  }

  let taxDeducted =
    stats.spinTaxRate > 0 ? Math.floor(taxableGross * stats.spinTaxRate) : 0;

  if (hasDeity('cursed') && matches.length > 0 && taxDeducted > 0 && Math.random() < 0.5) {
    taxDeducted = 0;
    taxableGross = Math.round(taxableGross * 1.35);
    grossPayout = taxableGross + tidalPoolAdded;
    const d = DEITIES.cursed;
    deityEffects.push({
      traitId: 'cursed',
      deityName: d.name,
      powerName: d.powerName,
      accentHex: d.accentHex,
      animationStyle: d.animationStyle,
      summary: 'Đốt 100% thuế thành lửa huyết tế ×1.35',
      affectedCells: matches[0].cells,
    });
  }

  let netPayout = Math.max(0, taxableGross - taxDeducted);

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
        summary: `Cổ Tức Thần Tài +${formatMoney(deityDividendCoins)} Φ`,
        affectedCells: [],
        bonusCoins: deityDividendCoins,
      });
    }
  }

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
      summary: `Đồng Xu CRIT ×${(fortuneRoll ?? 1).toFixed(2)}${extraT > 0 ? ' · +1T' : ''}`,
      affectedCells: matches[0].cells,
      bonusTickets: extraT,
    });
  }

  let bonusTickets = deityBonusTickets + beastCatTickets;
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
      summary: 'Tua Ngược Thời Không: +1 lượt quay & +0.5× Pattern',
      affectedCells: [],
      freeSpinRefunded: true,
    });
  }

  // Thủy Long Vương final-spin Tidal Pool release (immune to tax & 6-6-6)
  const isTrueFinalSpinOfRound =
    spinsRemainingAfterSpend <= 0 && !ambushFreeSpinRefunded && !deityFreeSpinRefunded;
  if (isWaterDragon && nextBeastState) {
    let tidalPoolReleased = 0;
    let tidalReleaseMultiplier = 1;
    if (isTrueFinalSpinOfRound && nextBeastState.tidalPool > 0) {
      tidalReleaseMultiplier = getTidalReleaseMultiplier(nextBeastState.tidalStacks);
      tidalPoolReleased = Math.max(
        1,
        Math.round(nextBeastState.tidalPool * tidalReleaseMultiplier)
      );
      netPayout += tidalPoolReleased;
      nextBeastState.tidalPool = 0;
      nextBeastState.tidalStacks = 0;
    }

    if (tidalPoolAdded > 0 || tidalPoolReleased > 0) {
      if (beastEvent) {
        beastEvent.tidalPoolAdded = tidalPoolAdded;
        beastEvent.tidalPoolReleased = tidalPoolReleased;
        beastEvent.tidalReleaseMultiplier = tidalReleaseMultiplier;
        if (tidalPoolReleased > 0) {
          beastEvent.summary += ` · Phóng Bể Thủy Triều ×${tidalReleaseMultiplier.toFixed(2)} (+${formatMoney(tidalPoolReleased)} Φ)`;
        } else if (tidalPoolAdded > 0) {
          beastEvent.summary += ` · Cất +${formatMoney(tidalPoolAdded)} Φ vào Bể`;
        }
      } else {
        const displayName = getBeastDisplayName(nextBeastState);
        beastEvent = {
          beastId: 'beast_dragon',
          beastDisplayName: displayName,
          eatenCells: [],
          eatenCount: 0,
          xpGained: 0,
          levelBefore: nextBeastState.level,
          levelAfter: nextBeastState.level,
          leveledUp: false,
          justEvolved: false,
          needsDragonChoice: false,
          coinsSpit: 0,
          accentHex: '#38BDF8',
          summary:
            tidalPoolReleased > 0
              ? `${displayName} phóng thích Bể Thủy Triều ×${tidalReleaseMultiplier.toFixed(2)} → +${formatMoney(tidalPoolReleased)} Φ!`
              : `${displayName} cất 30% (+${formatMoney(tidalPoolAdded)} Φ) vào Bể Thủy Triều (miễn thuế & 6-6-6)`,
          deerHealedHp: 0,
          deerShieldGained: 0,
          deerCloverBonusGained: 0,
          catTicketsGained: 0,
          catTributeGained: 0,
          catBlackCoinsGained: 0,
          waterMorphCells: [],
          tidalStacksGained: 0,
          tidalPoolAdded,
          tidalPoolReleased,
          tidalReleaseMultiplier,
          iceFrozenCells: [],
          fireBlazingCells: [],
          fireHpBurned: 0,
        };
      }
    }
  }

  // On the true final spin of a round, frozen cells cannot carry into a non-existent next spin
  if (isTrueFinalSpinOfRound && beastEvent && beastEvent.iceFrozenCells.length > 0) {
    beastEvent.iceFrozenCells = [];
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
  if (beastCatTribute > 0) {
    tributePointsGained += beastCatTribute;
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
      summary: `Mưa Kim Nguyên Bảo: +${tributePointsGained} điểm Phúc Lộc`,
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
  if (beastCatBlackCoins > 0) {
    blackCoinsGained += beastCatBlackCoins;
  }

  if (hasDeity('bloodfury') && matches.length > 0 && stats.effectiveHp <= 35) {
    hpHealed += 1;
  }

  const effectiveSixHpDamage =
    triggered666 && !reversed666
      ? Math.max(1, Math.round(SIX_SIX_SIX_HP_DAMAGE * (1 - stats.hpDamageReduction)))
      : 0;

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
    sixHpDamage: effectiveSixHpDamage,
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
    beastEvent,
    blazingSevenCells: blazingSevenCells.length > 0 ? blazingSevenCells : undefined,
    frozenCellsUsed: frozenCellsUsed && frozenCellsUsed.length > 0 ? frozenCellsUsed : undefined,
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

export function rollShop(level: number, ownedCharms: OwnedCharm[]): ShopSlot[] {
  const cfg = getLevelConfig(level);
  _shopOwnedSet.clear();
  let ownsAnyBeast = false;
  for (let i = 0; i < ownedCharms.length; i++) {
    const cid = ownedCharms[i].charmId;
    _shopOwnedSet.add(cid);
    if (isBeastCharmId(cid)) {
      ownsAnyBeast = true;
    }
  }

  _shopPickedSet.clear();
  // Shop exclusivity: once a Thần Thú is owned, NO Thần Thú can appear in the shop until sold!
  if (ownsAnyBeast) {
    for (let i = 0; i < BEAST_CHARM_IDS.length; i++) {
      _shopPickedSet.add(BEAST_CHARM_IDS[i]);
    }
  }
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
    // Avoid rolling 2 Thần Thú in the same shop roll
    if (chosen.isBeast) {
      for (let b = 0; b < BEAST_CHARM_IDS.length; b++) {
        _shopPickedSet.add(BEAST_CHARM_IDS[b]);
      }
    }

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
