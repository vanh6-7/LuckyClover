import type { ActiveRoundBuffs } from '../engine/slotEngine';

export type SymbolId =
  | 'lemon'
  | 'cherry'
  | 'clover'
  | 'bell'
  | 'diamond'
  | 'chest'
  | 'seven'
  | 'six';

export type CoreSymbolId = Exclude<SymbolId, 'six'>;

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type TraitId =
  | 'orchard'
  | 'gilded'
  | 'geometer'
  | 'fortune'
  | 'clockwork'
  | 'tycoon'
  | 'cursed'
  | 'hex666'
  | 'scholar'
  | 'alchemist'
  | 'ambush'
  | 'harmony'
  | 'tribute'
  | 'contraband'
  | 'blessed'
  | 'doomsday_dice'
  | 'aegis'
  | 'bloodfury'
  | 'four_horsemen'
  | 'beast_tamer'
  | 'exorcist'
  | 'archfiend'
  | 'sovereign';

export type BeastId = 'beast_deer' | 'beast_cat' | 'beast_dragon';

export type DragonEvolution = 'water' | 'ice' | 'fire';

export interface FrozenCell {
  row: number;
  col: number;
  symbolId: CoreSymbolId;
}

export interface BeastState {
  beastId: BeastId | null;
  level: number;
  xp: number;
  totalEaten: number;
  /** Counter for evolved triggers (every 3 fruits for Deer, every 4 treasures for Cat) */
  evoCounter: number;
  evolved: boolean;
  dragonForm: DragonEvolution | null;
  /** Permanent +1 base value stacks for Clover granted by Bạch Lộc Trường Sinh */
  permanentCloverBonus: number;
  /** Permanent stat growth accrued from eating (number of eaten cells) */
  eatStatStacks: number;
  /** Thủy Long Vương round-scoped tidal pool (immune to tax & 6-6-6) */
  tidalPool: number;
  /** Thủy Long Vương round-scoped tidal stacks from eating 7s */
  tidalStacks: number;
}

export interface BeastSpinEvent {
  beastId: BeastId;
  beastDisplayName: string;
  eatenCells: PatternCoord[];
  eatenSymbols?: SymbolId[];
  eatenCount: number;
  xpGained: number;
  levelBefore: number;
  levelAfter: number;
  leveledUp: boolean;
  justEvolved: boolean;
  needsDragonChoice: boolean;
  coinsSpit: number;
  accentHex: string;
  /** Summary log entries for evolved/feeding effects */
  summary: string;
  /** Bạch Lộc Trường Sinh rewards */
  deerHealedHp: number;
  deerShieldGained: number;
  deerCloverBonusGained: number;
  /** Mèo Thần Tài rewards */
  catTicketsGained: number;
  catTributeGained: number;
  catBlackCoinsGained: number;
  /** Thủy Long Vương effects */
  waterMorphCells: PatternCoord[];
  waterMorphSymbols?: SymbolId[];
  tidalStacksGained: number;
  tidalPoolAdded: number;
  tidalPoolReleased: number;
  tidalReleaseMultiplier: number;
  /** Hàn Băng Long effects */
  iceFrozenCells: FrozenCell[];
  iceTargetSymbol?: CoreSymbolId;
  /** Viêm Ngục Long effects */
  fireBlazingCells: PatternCoord[];
  fireHpBurned: number;
}

export type PatternId =
  | 'hor_s'
  | 'hor_l'
  | 'hor_xl'
  | 'vert'
  | 'diag'
  | 'v_shape'
  | 'inv_v'
  | 'zig'
  | 'zag'
  | 'cross'
  | 'wings'
  | 'eye'
  | 'frame'
  | 'jackpot'
  | 'l_corner'
  | 'l_small'
  | 'l_grand';

export type AugmentTier = 'silver' | 'gold' | 'prismatic';

export type BossModifierType =
  | 'tax'
  | 'lock_cells'
  | 'disable_basic_patterns'
  | 'six_surge'
  | 'fruit_nerf'
  | 'treasure_nerf'
  | 'luck_drain'
  | 'pattern_mult_cap'
  | 'symbol_mult_nerf'
  | 'red_button_seal'
  | 'interest_freeze'
  | 'row_lock'
  | 'col_lock'
  | 'six_tax_combo'
  | 'rotating_sovereign'
  | 'golden_gambit'
  | 'mirror_tax'
  | 'moving_chains'
  | 'phantom_reel'
  | 'crimson_bounty'
  | 'overload_pulse'
  | 'dice_chaos'
  | 'eclipse_sovereign';

export type GamePhase =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'AUGMENT_PICK'
  | 'BOSS_INTRO'
  | 'VICTORY'
  | 'GAME_OVER';

export interface SymbolDef {
  id: CoreSymbolId;
  name: string;
  shortName: string;
  baseValue: number;
  baseWeight: number;
  accentHex: string;
  category: 'fruit' | 'treasure';
}

export interface PatternCoord {
  row: number;
  col: number;
}

export interface PatternDef {
  id: PatternId;
  name: string;
  code: string;
  description: string;
  baseValue: number;
  tier: 'basic' | 'advanced' | 'grand' | 'jackpot';
  /** If set, this pattern is exclusive to the given trait (e.g. L-shape patterns for four_horsemen) */
  exclusiveTrait?: TraitId;
  previewCells: PatternCoord[];
  instances: PatternCoord[][];
}

export interface TraitBreakpoint {
  count: number;
  summary: string;
  capstone?: boolean;
}

export interface TraitDef {
  id: TraitId;
  name: string;
  tagline: string;
  accentHex: string;
  unique?: boolean;
  breakpoints: TraitBreakpoint[];
}

export interface CharmDef {
  id: string;
  name: string;
  rarity: Rarity;
  cost: number; // Ticket cost
  /** Optional direct HP cost to purchase (can be pure HP when cost=0, or hybrid Ticket + HP) */
  hpCost?: number;
  traits: TraitId[];
  description: string;
  consumable?: boolean;
  /** Exclusive items only obtainable via Contraband Black Market or Tribute Cashout */
  exclusive?: boolean;
  redButton?: {
    maxEnergy: number;
    effectText: string;
  };
  /** True for Thần Thú charms (Luyện Thú — shop exclusive to 1 owned beast) */
  isBeast?: boolean;
  iconKey: string;
}

export interface OwnedCharm {
  uid: string;
  charmId: string;
  energy: number;
  stacks: number;
}

export interface ShopSlot {
  uid: string;
  charmId: string;
  sold: boolean;
}

export interface AugmentDef {
  id: string;
  name: string;
  tier: AugmentTier;
  description: string;
  detail: string;
  iconKey: string;
}

export interface BossDef {
  index: number;
  id: string;
  name: string;
  title: string;
  deadline: number;
  modifierType: BossModifierType;
  modifierPower: number;
  mechanicSummary: string;
  rewardTickets: number;
  rewardXp: number;
  accentHex: string;
}

export interface DeadlineConfig {
  deadline: number;
  debt: number;
  cost3Spins: number;
  cost7Spins: number;
  boss: BossDef | null;
  grantAugmentAfter: boolean;
  baseSixChance: number;
}

export interface LevelConfig {
  level: number;
  slots: number;
  xpToNext: number;
  xpBuyCost: number;
  odds: Record<Rarity, number>;
}

export interface MatchedPattern {
  patternId: PatternId;
  patternName: string;
  patternCode: string;
  symbolId: CoreSymbolId;
  cells: PatternCoord[];
  symbolValue: number;
  symbolMult: number;
  patternValue: number;
  patternMult: number;
  payout: number;
  isJackpotBonus?: boolean;
  jackpotRankLabel?: string;
  /** Number of Blazing Red 7 cells contributing to this pattern (Viêm Ngục Long) */
  blazingSevenCount?: number;
}

export type DeityHandMotion =
  | 'float'
  | 'grip'
  | 'clockwork'
  | 'eldritch'
  | 'flame'
  | 'harmonic';

export interface DeityDef {
  traitId: TraitId;
  name: string;
  title: string;
  accentHex: string;
  secondaryHex: string;
  handMotion: DeityHandMotion;
  questTitle: string;
  questDescription: string;
  questTarget: number;
  questUnit: string;
  /** Trait breakpoint bonus granted when awakened (defaults to 2; Thanatos-IV grants 1; Feralis-Ω grants 0) */
  traitBonus?: number;
  powerName: string;
  powerSummary: string;
  animationStyle:
    | 'vine_sprout'
    | 'midas_column'
    | 'euclid_mirror'
    | 'tyche_lightning'
    | 'chronos_rewind'
    | 'plutus_dividend'
    | 'baal_bloodfire'
    | 'abaddon_hex'
    | 'thoth_ascend'
    | 'hermes_transmute'
    | 'nyx_slash'
    | 'orpheus_encore'
    | 'caishen_shower'
    | 'kraken_cannon'
    | 'seraphiel_beam'
    | 'azathoth_dice'
    | 'aegis_bulwark'
    | 'vaelor_bloodrage'
    | 'horsemen_charge'
    | 'beast_roar'
    | 'michaelis_purge'
    | 'lucifer_inferno'
    | 'imperator_crown';
}

export interface DeityProgress {
  fruitPatternsHit: number; // orchard (560)
  treasurePatternsHit: number; // gilded (380)
  grandPatternsHit: number; // geometer (125)
  fortuneCritsHit: number; // fortune (210)
  clockworkSpins: number; // clockwork (560)
  tycoonEarlyPayoffs: number; // tycoon (23)
  cursedTaxedWins: number; // cursed (310)
  hexSixesSeen: number; // hex666 (140)
  maxAmbushBurstStreak: number; // peak single ambush streak record
  ambushDryBurstsConsumed: number; // ambush (175 cumulative dry spins burst while Ambush >= 4)
  harmonyWinningSpins: number; // harmony (280 winning spins while Harmony >= 4 & >= 6 active traits)
  tributePointsEarned: number; // tribute (4800 cumulative Tribute points earned while Tribute >= 4)
  blackCoinsSpent: number; // contraband (1050)
  blessedPatternsHit: number; // blessed (450)
  doomsdayCellsConverted: number; // doomsday_dice (1150)
  aegisShieldGained: number; // aegis (1200)
  bloodfuryHpLost: number; // bloodfury (450)
  horsemenLPatternsHit: number; // four_horsemen (450)
  beastXpGained: number; // beast_tamer (3200)
  exorcistSixesPurged: number; // exorcist (165)
  archfiend666Reversed: number; // archfiend (14)
  sovereignDeadlinesCleared: number; // sovereign (27)
}

export interface DeitySpinEffect {
  traitId: TraitId;
  deityName: string;
  powerName: string;
  accentHex: string;
  animationStyle: DeityDef['animationStyle'];
  summary: string;
  affectedCells: PatternCoord[];
  affectedCol?: number;
  affectedRow?: number;
  bonusCoins?: number;
  bonusTickets?: number;
  freeSpinRefunded?: boolean;
}

export type SpinFxStage =
  | 'idle'
  | 'beast_eating'
  | 'beast_skill_charge'
  | 'beast_skill_resolve'
  | 'pre_glow'
  | 'morphed'
  | 'scoring'
  | 'six_appear'
  | 'six_reverse'
  | 'six_coin'
  | 'six_damage'
  | 'settled';

export type BeastSkillKind =
  | 'fire_scorch'
  | 'ice_freeze'
  | 'water_morph'
  | 'water_tidal_release'
  | 'deer_blessing'
  | 'cat_fortune';

export interface ActiveBeastSkillFx {
  seq: number;
  kind: BeastSkillKind;
  phase: 'charge' | 'resolve';
  beastName: string;
  headline: string;
  subline: string;
  accentHex: string;
  targetCells: PatternCoord[];
}

export interface SpinResult {
  grid: SymbolId[][];
  /** Grid snapshot immediately after reel stop, BEFORE Deity & Doomsday cell conversions */
  preTransformGrid?: SymbolId[][];
  /** Exact center cells purified from cursed 6 -> 7 by Michaelis Deity */
  purifiedSixCells?: PatternCoord[];
  lockedCells: PatternCoord[];
  matches: MatchedPattern[];
  grossPayout: number;
  taxDeducted: number;
  netPayout: number;
  bonusTickets: number;
  jackpotTriggered: boolean;
  sixCount: number;
  sixesBlockedCount: number;
  triggered666: boolean;
  reversed666: boolean;
  sixLossPercent: number;
  sixBonusPayout: number;
  sixBonusTickets: number;
  /** Ambush (Chờ Thời) metadata */
  ambushBurstMultiplier: number;
  ambushFreeSpinRefunded: boolean;
  /** Tribute points gained on this spin */
  tributePointsGained: number;
  /** Black Market tokens gained on this spin */
  blackCoinsGained: number;
  /** Exact coin gain (positive) or loss (negative) from 6-6-6 trigger */
  sixSixSixCoinDelta?: number;
  /** HP lost on this spin when non-reversed 6-6-6 triggers */
  sixHpDamage?: number;
  /** Fortune RNG roll multiplier applied on winning spins (1 if inactive) */
  fortuneMultiplier?: number;
  /** Doomsday Dice (Xúc Xắc Tận Thế) roll & converted non-pattern cells metadata */
  doomsdayDiceRolls?: number[];
  doomsdayTargetSymbol?: CoreSymbolId;
  doomsdayConvertedCells?: PatternCoord[];
  /** Triggered Deity effects on this spin */
  deityEffects?: DeitySpinEffect[];
  /** Extra flat dividend coins granted by Plutus or similar deities */
  deityDividendCoins?: number;
  /** Free spin refunded by Chronos deity */
  deityFreeSpinRefunded?: boolean;
  /** Chronos round pattern mult boost triggered */
  chronosPatternMultGain?: number;
  /** Sylvanis fruit value boost triggered */
  sylvanisFruitBoostTriggered?: boolean;
  /** Boss Chaos Die roll (1-6) & payout multiplier when fighting dice_chaos bosses */
  bossChaosRoll?: number;
  bossChaosMultiplier?: number;
  /** Shield gained during this spin (e.g. from Aegis-Prime deity or charms) */
  shieldGained?: number;
  /** HP healed during this spin (e.g. from Vaelor bloodfury deity or Bạch Lộc Trường Sinh) */
  hpHealed?: number;
  /** Beast Tamer (Luyện Thú) feeding & evolution outcome on this spin */
  beastEvent?: BeastSpinEvent;
  /** Coordinates of Blazing Red 7 cells created by Viêm Ngục Long on this spin */
  blazingSevenCells?: PatternCoord[];
  /** Cells that were frozen from Hàn Băng Long into THIS spin */
  frozenCellsUsed?: FrozenCell[];
  /** Updated BeastState snapshot produced by this spin */
  nextBeastState?: BeastState;
}

export interface ActiveTraitState {
  trait: TraitDef;
  count: number;
  rawCount: number;
  deityBonus: number;
  activeTierIndex: number;
  activeBreakpoint: number;
}

export interface BlackMarketBuffs {
  symbolMultBonus: number;
  patternMultBonus: number;
  luckBonus: number;
  extraSpins: number;
  extraSlots: number;
  finalMultBonus: number;
  taxPenalty: number;
  sixRiskPenalty: number;
  smuggledMapPurchases: number;
  smuggledMapSymbolPurchases?: number;
  smuggledMapPatternPurchases?: number;
  smuggledMapLuckPurchases?: number;
  anchorPurchases: number;
  vaultPurchases: number;
  traitBonusCounts?: Partial<Record<TraitId, number>>;
}

export interface ContrabandWeaponState {
  roundOverdriveActive: boolean;
  bossBreakerActive: boolean;
  silverBulletsActive: boolean;
}

export interface BlackMarketItemDef {
  id: string;
  name: string;
  cost: number; // Base cost in Black Tokens (Huy Hiệu Đen)
  requiredTier: 2 | 4 | 6;
  category: 'tactical' | 'smuggled';
  description: string;
  maxPurchases?: number;
  charmGrantId?: string;
}

export interface TributeRewardTier {
  points: number;
  label: string;
  summary: string;
  accentHex: string;
}

export interface ComputedStats {
  symbolValues: Record<CoreSymbolId, number>;
  symbolWeights: Record<CoreSymbolId, number>;
  symbolMult: number;
  patternValues: Record<PatternId, number>;
  patternMult: number;
  luck: number;
  bonusSpinsPerRound: number;
  xpCostDiscount: number;
  rerollDiscount: number;
  endOfRoundInterestRate: number;
  endOfRoundInterestCap: number;
  vaultCarryoverRatio: number; // Max % of next deadline's debt kept after paying current debt
  spinTaxRate: number;
  extraTicketOnBigPatternChance: number;
  extraEarlyPayoffTickets: number;
  extraCharmSlots: number;
  sellRefundBonus: number;
  redButtonBonusCharges: number;
  redButtonSealed: boolean;
  sixChancePercent: number;
  sixBlockChance: number;
  sixWipeLossRate: number;
  reverse666: boolean;
  full666DamageImmunity: boolean;
  sixPayoutPerSymbol: number;
  xpBonusPerDeadline: number;
  finalPayoutMultiplier: number;
  // Fortune RNG Risk-Reward tier
  fortuneTier: number;
  fortuneCritChanceBonus: number;
  // Ambush (Phục Kích)
  ambushLuckPerDry: number;
  ambushBurstPerDry: number;
  ambushSuppressHorS: boolean;
  ambushCanSuppressDiag: boolean;
  ambushSuppressDiag: boolean;
  ambushDryFreeSpinChance: number;
  ambushKeepStreakRatio: number;
  drySpinStreak: number;
  // Clockwork (Cơ Giới — Red Button Round Synergy)
  clockworkRedButtonBonus: number;
  clockworkActiveRedButtonMult: number;
  // Tribute (Hòm Phúc Lộc — Streak Cashout + Hoard Aura)
  tributeTier: number;
  tributePointMultiplier: number;
  tributeFlatPerSpin: number;
  tributeStreakBonusRate: number;
  tributeHoardMax: number;
  tributeHoardSymBonus: number;
  tributeHoardPatBonus: number;
  tributeHoardLuckBonus: number;
  // Contraband (Ngoại Binh — Tactical Black Market Arms Dealer)
  contrabandTier: number;
  contrabandDiscount: number;
  contrabandPerWinTokens: number;
  contrabandPerBigPatternTokens: number;
  contrabandEndRoundTokens: number;
  contrabandBossKillTokens: number;
  contrabandEarlyPayoffTokens: number;
  contrabandBossBreaker: boolean;
  contrabandSilverBullets: boolean;
  contrabandRoundOverdrive: boolean;
  // Blessed (Ban Phước)
  blessedTier: number;
  blessedSymbol: CoreSymbolId;
  canChooseBlessedSymbol: boolean;
  // Doomsday Dice (Xúc Xắc Tận Thế)
  doomsdayDiceTier: number;
  doomsdayDiceCount: number;
  doomsdayMinFace: number;
  doomsdayExtraCells: number;
  doomsdayForceMaxRoll: boolean;
  doomsdayJackpotBonus: number;
  doomsdayTopSymbol: CoreSymbolId;
  multiTraitBoost: number; // +N count added to every multi-tier trait with >=3 unique charms
  // HP & Shield mechanics (Thánh Giáp & Cuồng Huyết)
  maxHp: number;
  maxShield: number;
  effectiveHp: number;
  missingHp: number;
  currentShield: number;
  shieldPerDeadline: number;
  shieldPerRound: number;
  healOnPayoff: number;
  hpCostDiscount: number; // 0..0.75 discount on HP-cost charm purchases
  hpDamageReduction: number; // 0..0.75 reduction on HP damage from 6-6-6 & unpaid debt
  sixSixSixHpDamage: number; // Deadline-scaled 6-6-6 HP damage (after hpDamageReduction)
  aegisTier: number;
  bloodfuryTier: number;
  aegisCurrentHpBonusSym: number;
  aegisCurrentHpBonusPat: number;
  bloodfuryMissingHpBonusSym: number;
  bloodfuryMissingHpBonusPat: number;
  // Four Horsemen (Tứ Mã — L-shape exclusive mode)
  fourHorsemenTier: number;
  fourHorsemenActive: boolean;
  hasObsidianWarhorse: boolean;
  // Beast Tamer (Luyện Thú)
  beastTamerActive: boolean;
  beastDeityUncapped: boolean;
  beastOvercapLevels: number;
  beastOvercapFinalMult: number;
  beastMaxEatStacks: number;
  beastBonusSymMult: number;
  beastBonusPatMult: number;
  beastBonusLuck: number;
  beastXpBonusFlat: number;
  beastXpMult: number;
  beastSpitCoinsMult: number;
  beastSpitPercent: number;
  beastSpitLevelMult: number;
  beastPerEatSymScale: number;
  beastPerEatPatScale: number;
  beastPerLvSymScale: number;
  beastPerLvPatScale: number;
  beastPerLvLuckScale: number;
  unlockedDeities: TraitId[];
  activeTraits: ActiveTraitState[];
}

export interface BestRunRecord {
  highestDeadline: number;
  highestBossDefeated: number;
  highestSingleSpin: number;
  victories: number;
}

export interface UnpaidDebtPenalty {
  missingDebt: number;
  missingRatio: number;
  missingPercentExact: number;
  missingPercentLabel: string;
  /** Raw HP damage after damage reduction, before shield absorption */
  rawHpLoss: number;
  /** Damage absorbed by current Shield */
  shieldAbsorbed: number;
  /** Remaining Shield after absorption */
  remainingShield: number;
  /** Actual HP lost after Shield absorption */
  hpLoss: number;
  remainingHp: number;
  isLethal: boolean;
}

export interface GameOverDetails {
  reason: 'six_six_six' | 'unpaid_debt';
  hpLoss: number;
  missingDebt?: number;
  missingPercentLabel?: string;
}

export interface DeadlineRunStat {
  deadline: number;
  coinsEarned: number;
  spinsUsed: number;
  early: boolean;
  bossId?: string;
}

export interface RunHistoryTraitSnap {
  traitId: TraitId;
  count: number;
  isCapstone: boolean;
}

export interface RunHistoryCharmSnap {
  charmId: string;
  stacks: number;
}

export interface RunHistoryEntry {
  id: string;
  endedAt: number;
  victory: boolean;
  deadlineReached: number;
  bossesDefeated: number;
  level: number;
  finalHp: number;
  maxHp: number;
  coinsEarned: number;
  totalSpins: number;
  winningSpins: number;
  drySpins: number;
  highestSingleSpin: number;
  jackpotsHit: number;
  sixSixSixCount: number;
  sixBlockedCount: number;
  tributeCashouts: number;
  blackCoinsSpent: number;
  durationMs: number;
  defeatReason?: 'six_six_six' | 'unpaid_debt';
  missingPercentLabel?: string;
  guardianDeityId?: TraitId;
  activeTraits: RunHistoryTraitSnap[];
  charms: RunHistoryCharmSnap[];
  augmentIds: string[];
  deadlineStats: DeadlineRunStat[];
  isNewDeadlineRecord?: boolean;
  isNewSpinRecord?: boolean;
}

export interface SavedRunSnapshot {
  version: number;
  savedAt: number;
  phase: 'PLAYING' | 'BOSS_INTRO' | 'AUGMENT_PICK';
  coins: number;
  tickets: number;
  hp: number;
  shield: number;
  level: number;
  xp: number;
  deadline: number;
  bossesDefeatedCount: number;
  roundsUsed: number;
  roundInProgress: boolean;
  spinsLeft: number;
  roundEarnedCoins: number;
  grid: SymbolId[][];
  lockedCells: PatternCoord[];
  ownedCharms: OwnedCharm[];
  shopSlots: ShopSlot[];
  shopLocked: boolean;
  rerollsThisDeadline: number;
  augmentIds: string[];
  augmentChoices: AugmentDef[];
  augmentRerolled: boolean[];
  pendingNextDeadline: number | null;
  roundBuffs: ActiveRoundBuffs;
  redButtonUsedThisRound: boolean;
  emergencyCreditUses: number;
  lastDeadlineWasEarly: boolean;
  drySpinStreak: number;
  sixSeenTotal: number;
  sixBlockedTotal: number;
  sixSixSixCount: number;
  totalSpins: number;
  highestSingleSpin: number;
  jackpotsHit: number;
  tributePoints: number;
  tributeStreak: number;
  tributeBonusSymMult: number;
  tributeBonusPatMult: number;
  tributeBonusSlots: number;
  tributeClaimedThisDeadline: boolean;
  blackCoins: number;
  blackMarketBuffs: BlackMarketBuffs;
  contrabandWeapons: ContrabandWeaponState;
  blessedSymbol: CoreSymbolId;
  deityProgress: DeityProgress;
  unlockedDeities: TraitId[];
  featuredDeity: TraitId | null;
  pinnedDeityId: TraitId | null;
  ambushSuppressDiagToggle: boolean;
  beastState: BeastState;
  frozenCells: FrozenCell[];
  runStartedAt: number;
  runCoinsEarned: number;
  runWinningSpins: number;
  runDrySpins: number;
  runTributeCashouts: number;
  runBlackCoinsSpent: number;
  runTookHpDamage: boolean;
  runHadUnpaidDebt: boolean;
  runConsecutiveUnpaid: number;
  deadlineSpinsUsed: number;
  deadlineCoinsEarned: number;
  deadlineStats: DeadlineRunStat[];
}

