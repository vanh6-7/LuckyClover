import React, { useMemo } from 'react';

/* ============================================================================
 * 50 DARK-FANTASY ELDRITCH PIXEL-ART BOSS AVATARS (36x42 Crisp Pixel Canvas)
 *
 * Inspired by symmetrical 16-bit dark-fantasy boss sprites:
 * - Deep abyssal obsidian/indigo chitin silhouettes with crisp 1px dark outlines
 * - Subtle checkerboard pixel dithering & metallic bone-slate claw highlights
 * - Vibrant magma/arcane/cursed-energy crest markings & recessed glowing eyes
 * - Pre-compiled horizontal run-length merged SVG <rect> caching for 60fps
 * ========================================================================== */

type PaletteId =
  | 'ember'
  | 'crimson'
  | 'gilded'
  | 'venom'
  | 'arcane'
  | 'frost'
  | 'iron'
  | 'bloodgold'
  | 'acid'
  | 'rose'
  | 'jade'
  | 'eclipse';

type TopStyle =
  | 'eldritch_antlers'
  | 'great_bull_horns'
  | 'crown_spires'
  | 'halo_sigil'
  | 'moth_antennae'
  | 'keyhole_crest'
  | 'clockwork_gears'
  | 'serpent_hood'
  | 'crystal_prisms'
  | 'wraith_cowl'
  | 'dice_monolith'
  | 'emperor_antlers';

type BodyStyle =
  | 'beetle_carapace'
  | 'winged_fiend'
  | 'ribcage_husk'
  | 'iron_fortress'
  | 'cloaked_wraith'
  | 'spider_thorax'
  | 'gilded_reliquary'
  | 'clockwork_boiler'
  | 'crystal_golem'
  | 'abyss_leviathan';

type CoreStyle =
  | 'magma_v_crest'
  | 'hex_666_brand'
  | 'keyhole_core'
  | 'all_seeing_eye'
  | 'diamond_lattice'
  | 'golden_scales'
  | 'shattered_hourglass'
  | 'furnace_ribs'
  | 'eclipse_ring'
  | 'dice_pips';

type EyeStyle =
  | 'recessed_duals'
  | 'spider_six'
  | 'slit_visor'
  | 'cyclops_gaze'
  | 'hollow_skull'
  | 'vertical_demon'
  | 'weeping_runes'
  | 'tri_crown_eyes'
  | 'mechanical_optics'
  | 'sovereign_blaze';

type LowerStyle =
  | 'serrated_mandibles'
  | 'hanging_chains'
  | 'scythe_talons'
  | 'wraith_tendrils'
  | 'spider_fangs'
  | 'coin_claws'
  | 'furnace_jaws'
  | 'crystal_spurs'
  | 'twin_halberds'
  | 'emperor_claws';

interface BossSpriteRecipe {
  palette: PaletteId;
  top: TopStyle;
  body: BodyStyle;
  core: CoreStyle;
  eyes: EyeStyle;
  lower: LowerStyle;
  flankSpikes?: boolean;
}

interface BossPalette {
  O: string; // Deepest outline
  K: string; // Abyssal void body core
  D: string; // Dark bruised carapace
  M: string; // Mid carapace / ridge
  S: string; // Steel / bone shadow
  B: string; // Bright bone / steel blade gleam
  A: string; // Dark accent base
  F: string; // Primary accent glow / flame
  H: string; // High accent highlight
  G: string; // Eye / spark white-hot glint
}

const PALETTES: Record<PaletteId, BossPalette> = {
  // Reference exact palette: abyssal indigo-black + vermilion magma + cool bone-slate claws
  ember: {
    O: '#05040D',
    K: '#0B081A',
    D: '#1D1531',
    M: '#32254D',
    S: '#555070',
    B: '#898FA8',
    A: '#7A200F',
    F: '#C8421B',
    H: '#F0712E',
    G: '#FFD28A',
  },
  crimson: {
    O: '#07030A',
    K: '#120718',
    D: '#28112D',
    M: '#411B45',
    S: '#614866',
    B: '#A38DA8',
    A: '#881337',
    F: '#E11D48',
    H: '#FB7185',
    G: '#FFE4E6',
  },
  gilded: {
    O: '#06050D',
    K: '#100C1C',
    D: '#231A35',
    M: '#3B2D52',
    S: '#685E7A',
    B: '#ABA4BA',
    A: '#854D0E',
    F: '#D97706',
    H: '#FBBF24',
    G: '#FEF9C3',
  },
  venom: {
    O: '#04070B',
    K: '#091118',
    D: '#162530',
    M: '#263D4A',
    S: '#4E6570',
    B: '#8FA6AE',
    A: '#14532D',
    F: '#22C55E',
    H: '#84CC16',
    G: '#ECFCCB',
  },
  arcane: {
    O: '#05030E',
    K: '#0D0820',
    D: '#1E143D',
    M: '#352463',
    S: '#5D5285',
    B: '#9E96C4',
    A: '#6B21A8',
    F: '#A855F7',
    H: '#D8B4FE',
    G: '#FAF5FF',
  },
  frost: {
    O: '#04060E',
    K: '#091022',
    D: '#14223D',
    M: '#233A61',
    S: '#4E6B8F',
    B: '#95B5D6',
    A: '#0E7490',
    F: '#06B6D4',
    H: '#38BDF8',
    G: '#E0F2FE',
  },
  iron: {
    O: '#05050B',
    K: '#0F111A',
    D: '#1E2233',
    M: '#333A52',
    S: '#5B647D',
    B: '#9AA5BD',
    A: '#7C2D12',
    F: '#C2591C',
    H: '#F59E0B',
    G: '#FEF3C7',
  },
  bloodgold: {
    O: '#07030A',
    K: '#140819',
    D: '#2B122C',
    M: '#471E42',
    S: '#785A6C',
    B: '#BCA4AC',
    A: '#991B1B',
    F: '#DC2626',
    H: '#F59E0B',
    G: '#FEF08A',
  },
  acid: {
    O: '#06060D',
    K: '#11101E',
    D: '#242138',
    M: '#3A3554',
    S: '#63607D',
    B: '#A1A0BA',
    A: '#713F12',
    F: '#CA8A04',
    H: '#FACC15',
    G: '#FEFCE8',
  },
  rose: {
    O: '#07030C',
    K: '#14091E',
    D: '#2B143B',
    M: '#47215C',
    S: '#725385',
    B: '#B69CC7',
    A: '#9D174D',
    F: '#EC4899',
    H: '#F472B6',
    G: '#FCE7F3',
  },
  jade: {
    O: '#04070B',
    K: '#09141A',
    D: '#132833',
    M: '#1F4252',
    S: '#4A707D',
    B: '#8FB5BF',
    A: '#115E59',
    F: '#14B8A6',
    H: '#5EEAD4',
    G: '#CCFBF1',
  },
  eclipse: {
    O: '#04020B',
    K: '#0B061C',
    D: '#1C113A',
    M: '#342063',
    S: '#6B5C94',
    B: '#C2B8E0',
    A: '#9F1239',
    F: '#F43F5E',
    H: '#FBBF24',
    G: '#FFFFFF',
  },
};

/* ============================================================================
 * 50 HAND-CURATED BOSS RECIPES (1 unique silhouette per Boss #1..#50!)
 * ========================================================================== */
const BOSS_RECIPES: Record<string, BossSpriteRecipe> = {
  // ACT I: HẦM NGOẠI VI (1-6)
  boss_01_tax_warden: {
    palette: 'gilded',
    top: 'crown_spires',
    body: 'iron_fortress',
    core: 'golden_scales',
    eyes: 'slit_visor',
    lower: 'coin_claws',
    flankSpikes: true,
  },
  boss_02_rust_locksmith: {
    palette: 'iron',
    top: 'keyhole_crest',
    body: 'beetle_carapace',
    core: 'keyhole_core',
    eyes: 'hollow_skull',
    lower: 'hanging_chains',
    flankSpikes: true,
  },
  boss_03_blight_orchardist: {
    palette: 'ember',
    top: 'eldritch_antlers',
    body: 'beetle_carapace',
    core: 'magma_v_crest',
    eyes: 'recessed_duals',
    lower: 'serrated_mandibles',
    flankSpikes: true,
  },
  boss_04_luck_leech: {
    palette: 'venom',
    top: 'moth_antennae',
    body: 'spider_thorax',
    core: 'magma_v_crest',
    eyes: 'spider_six',
    lower: 'spider_fangs',
    flankSpikes: true,
  },
  boss_05_drought_broker: {
    palette: 'jade',
    top: 'wraith_cowl',
    body: 'cloaked_wraith',
    core: 'shattered_hourglass',
    eyes: 'weeping_runes',
    lower: 'wraith_tendrils',
  },
  boss_06_iron_locksmith: {
    palette: 'iron',
    top: 'great_bull_horns',
    body: 'iron_fortress',
    core: 'keyhole_core',
    eyes: 'mechanical_optics',
    lower: 'hanging_chains',
    flankSpikes: true,
  },

  // ACT II: KHO BẠC SẮT (7-12)
  boss_07_pattern_devourer: {
    palette: 'arcane',
    top: 'crystal_prisms',
    body: 'crystal_golem',
    core: 'diamond_lattice',
    eyes: 'cyclops_gaze',
    lower: 'crystal_spurs',
  },
  boss_08_six_whisperer: {
    palette: 'crimson',
    top: 'halo_sigil',
    body: 'cloaked_wraith',
    core: 'hex_666_brand',
    eyes: 'tri_crown_eyes',
    lower: 'wraith_tendrils',
  },
  boss_09_gilded_auditor: {
    palette: 'gilded',
    top: 'dice_monolith',
    body: 'gilded_reliquary',
    core: 'golden_scales',
    eyes: 'mechanical_optics',
    lower: 'coin_claws',
  },
  boss_10_wire_cutter: {
    palette: 'ember',
    top: 'clockwork_gears',
    body: 'clockwork_boiler',
    core: 'furnace_ribs',
    eyes: 'slit_visor',
    lower: 'scythe_talons',
    flankSpikes: true,
  },
  boss_11_column_jailer: {
    palette: 'iron',
    top: 'keyhole_crest',
    body: 'ribcage_husk',
    core: 'furnace_ribs',
    eyes: 'hollow_skull',
    lower: 'twin_halberds',
  },
  boss_12_crimson_collector: {
    palette: 'crimson',
    top: 'eldritch_antlers',
    body: 'winged_fiend',
    core: 'magma_v_crest',
    eyes: 'vertical_demon',
    lower: 'serrated_mandibles',
    flankSpikes: true,
  },

  // ACT III: MÊ CUNG HÌNH HỌC (13-18)
  boss_13_six_herald: {
    palette: 'crimson',
    top: 'great_bull_horns',
    body: 'winged_fiend',
    core: 'hex_666_brand',
    eyes: 'sovereign_blaze',
    lower: 'scythe_talons',
  },
  boss_14_symbol_suppressor: {
    palette: 'ember',
    top: 'clockwork_gears',
    body: 'iron_fortress',
    core: 'furnace_ribs',
    eyes: 'mechanical_optics',
    lower: 'furnace_jaws',
    flankSpikes: true,
  },
  boss_15_shackle_master: {
    palette: 'iron',
    top: 'serpent_hood',
    body: 'spider_thorax',
    core: 'keyhole_core',
    eyes: 'spider_six',
    lower: 'hanging_chains',
    flankSpikes: true,
  },
  boss_16_geometry_censor: {
    palette: 'frost',
    top: 'crystal_prisms',
    body: 'gilded_reliquary',
    core: 'diamond_lattice',
    eyes: 'slit_visor',
    lower: 'crystal_spurs',
  },
  boss_17_edge_warden: {
    palette: 'arcane',
    top: 'crown_spires',
    body: 'iron_fortress',
    core: 'diamond_lattice',
    eyes: 'tri_crown_eyes',
    lower: 'twin_halberds',
  },
  boss_18_hex_taxman: {
    palette: 'bloodgold',
    top: 'halo_sigil',
    body: 'gilded_reliquary',
    core: 'hex_666_brand',
    eyes: 'weeping_runes',
    lower: 'coin_claws',
  },

  // ACT IV: TẾ ĐÀN TAM LỤC (19-24)
  boss_19_void_eater: {
    palette: 'arcane',
    top: 'eldritch_antlers',
    body: 'abyss_leviathan',
    core: 'all_seeing_eye',
    eyes: 'cyclops_gaze',
    lower: 'wraith_tendrils',
    flankSpikes: true,
  },
  boss_20_eclipse_leech: {
    palette: 'eclipse',
    top: 'moth_antennae',
    body: 'beetle_carapace',
    core: 'eclipse_ring',
    eyes: 'spider_six',
    lower: 'spider_fangs',
    flankSpikes: true,
  },
  boss_21_rot_harvest: {
    palette: 'venom',
    top: 'wraith_cowl',
    body: 'ribcage_husk',
    core: 'magma_v_crest',
    eyes: 'hollow_skull',
    lower: 'scythe_talons',
  },
  boss_22_vault_embezzler: {
    palette: 'gilded',
    top: 'serpent_hood',
    body: 'beetle_carapace',
    core: 'golden_scales',
    eyes: 'vertical_demon',
    lower: 'serrated_mandibles',
    flankSpikes: true,
  },
  boss_23_infernal_caller: {
    palette: 'crimson',
    top: 'emperor_antlers',
    body: 'ribcage_husk',
    core: 'hex_666_brand',
    eyes: 'sovereign_blaze',
    lower: 'furnace_jaws',
  },
  boss_24_clock_breaker: {
    palette: 'ember',
    top: 'clockwork_gears',
    body: 'clockwork_boiler',
    core: 'shattered_hourglass',
    eyes: 'mechanical_optics',
    lower: 'twin_halberds',
    flankSpikes: true,
  },

  // ACT V: NGAI VÀNG HỐ CỎ (25-30)
  boss_25_tyrant_collector: {
    palette: 'bloodgold',
    top: 'crown_spires',
    body: 'abyss_leviathan',
    core: 'golden_scales',
    eyes: 'sovereign_blaze',
    lower: 'coin_claws',
    flankSpikes: true,
  },
  boss_26_iron_fortress: {
    palette: 'iron',
    top: 'keyhole_crest',
    body: 'iron_fortress',
    core: 'furnace_ribs',
    eyes: 'slit_visor',
    lower: 'hanging_chains',
    flankSpikes: true,
  },
  boss_27_null_architect: {
    palette: 'frost',
    top: 'halo_sigil',
    body: 'crystal_golem',
    core: 'all_seeing_eye',
    eyes: 'tri_crown_eyes',
    lower: 'crystal_spurs',
  },
  boss_28_symbol_executioner: {
    palette: 'ember',
    top: 'great_bull_horns',
    body: 'ribcage_husk',
    core: 'magma_v_crest',
    eyes: 'vertical_demon',
    lower: 'twin_halberds',
    flankSpikes: true,
  },
  boss_29_archon_of_six: {
    palette: 'crimson',
    top: 'halo_sigil',
    body: 'abyss_leviathan',
    core: 'hex_666_brand',
    eyes: 'sovereign_blaze',
    lower: 'emperor_claws',
    flankSpikes: true,
  },
  boss_30_clover_sovereign: {
    palette: 'bloodgold',
    top: 'emperor_antlers',
    body: 'winged_fiend',
    core: 'magma_v_crest',
    eyes: 'sovereign_blaze',
    lower: 'serrated_mandibles',
    flankSpikes: true,
  },

  // ACT VI: HẦM CỔ CƠ KHÍ (31-37)
  boss_31_golden_scales: {
    palette: 'gilded',
    top: 'halo_sigil',
    body: 'gilded_reliquary',
    core: 'golden_scales',
    eyes: 'recessed_duals',
    lower: 'twin_halberds',
  },
  boss_32_silver_dice_lord: {
    palette: 'arcane',
    top: 'dice_monolith',
    body: 'beetle_carapace',
    core: 'dice_pips',
    eyes: 'tri_crown_eyes',
    lower: 'serrated_mandibles',
    flankSpikes: true,
  },
  boss_33_chain_weaver: {
    palette: 'iron',
    top: 'eldritch_antlers',
    body: 'clockwork_boiler',
    core: 'keyhole_core',
    eyes: 'spider_six',
    lower: 'hanging_chains',
    flankSpikes: true,
  },
  boss_34_orchard_mirror: {
    palette: 'venom',
    top: 'crystal_prisms',
    body: 'winged_fiend',
    core: 'diamond_lattice',
    eyes: 'vertical_demon',
    lower: 'crystal_spurs',
  },
  boss_35_lemon_mirage: {
    palette: 'acid',
    top: 'moth_antennae',
    body: 'cloaked_wraith',
    core: 'all_seeing_eye',
    eyes: 'cyclops_gaze',
    lower: 'wraith_tendrils',
  },
  boss_36_hex_bounty_hunter: {
    palette: 'rose',
    top: 'serpent_hood',
    body: 'iron_fortress',
    core: 'hex_666_brand',
    eyes: 'slit_visor',
    lower: 'scythe_talons',
    flankSpikes: true,
  },
  boss_37_pulse_automaton: {
    palette: 'frost',
    top: 'clockwork_gears',
    body: 'clockwork_boiler',
    core: 'eclipse_ring',
    eyes: 'mechanical_optics',
    lower: 'furnace_jaws',
  },

  // ACT VII: THÁNH ĐƯỜNG BÓNG ĐÊM (38-44)
  boss_38_treasure_mirror: {
    palette: 'gilded',
    top: 'crystal_prisms',
    body: 'crystal_golem',
    core: 'golden_scales',
    eyes: 'hollow_skull',
    lower: 'coin_claws',
  },
  boss_39_phantom_pillars: {
    palette: 'arcane',
    top: 'wraith_cowl',
    body: 'cloaked_wraith',
    core: 'keyhole_core',
    eyes: 'weeping_runes',
    lower: 'hanging_chains',
  },
  boss_40_velvet_croupier: {
    palette: 'rose',
    top: 'crown_spires',
    body: 'winged_fiend',
    core: 'dice_pips',
    eyes: 'vertical_demon',
    lower: 'coin_claws',
  },
  boss_41_sacred_balancer: {
    palette: 'frost',
    top: 'halo_sigil',
    body: 'abyss_leviathan',
    core: 'diamond_lattice',
    eyes: 'recessed_duals',
    lower: 'crystal_spurs',
    flankSpikes: true,
  },
  boss_42_scarlet_cantor: {
    palette: 'crimson',
    top: 'wraith_cowl',
    body: 'ribcage_husk',
    core: 'hex_666_brand',
    eyes: 'weeping_runes',
    lower: 'wraith_tendrils',
  },
  boss_43_chrono_resonator: {
    palette: 'jade',
    top: 'clockwork_gears',
    body: 'gilded_reliquary',
    core: 'shattered_hourglass',
    eyes: 'mechanical_optics',
    lower: 'scythe_talons',
  },
  boss_44_cherry_alchemist: {
    palette: 'rose',
    top: 'moth_antennae',
    body: 'beetle_carapace',
    core: 'magma_v_crest',
    eyes: 'spider_six',
    lower: 'spider_fangs',
    flankSpikes: true,
  },

  // ACT VIII: ĐỈNH CAO VỰC THẲM (45-50)
  boss_45_obsidian_inquisitor: {
    palette: 'bloodgold',
    top: 'crown_spires',
    body: 'iron_fortress',
    core: 'furnace_ribs',
    eyes: 'slit_visor',
    lower: 'twin_halberds',
    flankSpikes: true,
  },
  boss_46_iron_cross_warden: {
    palette: 'iron',
    top: 'great_bull_horns',
    body: 'abyss_leviathan',
    core: 'keyhole_core',
    eyes: 'hollow_skull',
    lower: 'emperor_claws',
    flankSpikes: true,
  },
  boss_47_bloodmoon_knight: {
    palette: 'crimson',
    top: 'eldritch_antlers',
    body: 'iron_fortress',
    core: 'eclipse_ring',
    eyes: 'sovereign_blaze',
    lower: 'scythe_talons',
    flankSpikes: true,
  },
  boss_48_grand_arbiter: {
    palette: 'arcane',
    top: 'emperor_antlers',
    body: 'crystal_golem',
    core: 'diamond_lattice',
    eyes: 'tri_crown_eyes',
    lower: 'crystal_spurs',
    flankSpikes: true,
  },
  boss_49_abyss_gambler: {
    palette: 'ember',
    top: 'dice_monolith',
    body: 'abyss_leviathan',
    core: 'dice_pips',
    eyes: 'cyclops_gaze',
    lower: 'serrated_mandibles',
    flankSpikes: true,
  },
  boss_50_abyss_emperor: {
    palette: 'eclipse',
    top: 'emperor_antlers',
    body: 'abyss_leviathan',
    core: 'eclipse_ring',
    eyes: 'sovereign_blaze',
    lower: 'emperor_claws',
    flankSpikes: true,
  },
};

/* ============================================================================
 * PIXEL MATRIX CANVAS HELPERS (Half-Width = 18 -> Mirrored Full Width = 36, H = 42)
 * ========================================================================== */
const HALF_W = 18;
const FULL_W = HALF_W * 2; // 36
const FULL_H = 42;

type PixelCode = '' | keyof BossPalette;

function createHalfCanvas(): PixelCode[][] {
  return Array.from({ length: FULL_H }, () => Array<PixelCode>(HALF_W).fill(''));
}

function px(g: PixelCode[][], x: number, y: number, c: PixelCode) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (iy < 0 || iy >= FULL_H || ix < 0 || ix >= HALF_W) return;
  g[iy][ix] = c;
}

function hline(g: PixelCode[][], x0: number, x1: number, y: number, c: PixelCode) {
  const a = Math.min(x0, x1);
  const b = Math.max(x0, x1);
  for (let x = a; x <= b; x++) px(g, x, y, c);
}

function vline(g: PixelCode[][], x: number, y0: number, y1: number, c: PixelCode) {
  const a = Math.min(y0, y1);
  const b = Math.max(y0, y1);
  for (let y = a; y <= b; y++) px(g, x, y, c);
}

function line(g: PixelCode[][], x0: number, y0: number, x1: number, y1: number, c: PixelCode, thick = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    px(g, x, y, c);
    if (thick >= 2) {
      px(g, x + 1, y, c);
    }
  }
}

function fillEllipseHalf(
  g: PixelCode[][],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  c: PixelCode
) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1.0) {
        px(g, x, y, c);
      }
    }
  }
}

/* ── 12 HAND-CRAFTED TOP CROWN / HORN / ANTENNAE LAYERS (x in 0..17, center at 17) ── */
function drawTop(g: PixelCode[][], style: TopStyle) {
  switch (style) {
    case 'eldritch_antlers': {
      // Exact reference DNA: tall curving inner serrated antennae + outer S-curved hook feelers
      // Inner curving horn rising from (13,15) -> (11,8) -> (13,2) -> (15,1)
      const innerPts: [number, number][] = [
        [13, 15], [13, 14], [12, 13], [12, 12], [11, 11], [11, 10],
        [11, 9], [11, 8], [11, 7], [12, 6], [12, 5], [12, 4], [13, 3], [14, 2], [15, 1],
      ];
      for (const [x, y] of innerPts) {
        px(g, x, y, 'K');
        px(g, x + 1, y, y > 6 ? 'D' : 'K');
        if (y % 2 === 0 && y >= 3 && y <= 11) px(g, x + 2, y, 'M'); // serrated inner teeth!
      }
      // Outer S-curved feeler rising from (9,15) -> (5,11) -> (3,8) -> (6,5) -> (9,6)
      const outerPts: [number, number][] = [
        [9, 16], [8, 15], [7, 14], [6, 13], [5, 12], [4, 11],
        [3, 10], [3, 9], [4, 8], [5, 7], [6, 6], [7, 6], [8, 6], [9, 7],
      ];
      for (const [x, y] of outerPts) {
        px(g, x, y, 'K');
        if (y > 9) px(g, x + 1, y, 'D');
        if (x <= 5 && y % 2 === 1) px(g, x + 1, y + 1, 'D'); // delicate serrations
      }
      break;
    }
    case 'great_bull_horns': {
      line(g, 11, 15, 5, 11, 'K', 2);
      line(g, 5, 11, 3, 6, 'K', 2);
      line(g, 3, 6, 7, 2, 'D', 2);
      line(g, 7, 2, 11, 3, 'M', 1);
      // Bone-steel inner horn sheen
      line(g, 5, 10, 4, 6, 'S', 1);
      line(g, 4, 6, 7, 3, 'B', 1);
      // Center brow spike
      vline(g, 17, 7, 14, 'D');
      vline(g, 16, 10, 14, 'K');
      px(g, 17, 6, 'F');
      break;
    }
    case 'crown_spires': {
      // 3-spire gothic iron crown (mirrored = 5 spires!)
      vline(g, 17, 2, 14, 'D');
      vline(g, 16, 5, 14, 'K');
      px(g, 17, 1, 'H');
      px(g, 17, 4, 'F');
      // Mid spire
      vline(g, 12, 4, 14, 'K');
      vline(g, 13, 6, 14, 'D');
      px(g, 12, 3, 'B');
      px(g, 12, 6, 'F');
      // Outer angled spire
      line(g, 8, 14, 5, 6, 'K', 2);
      px(g, 5, 5, 'S');
      // Crown headband
      hline(g, 8, 17, 12, 'M');
      hline(g, 8, 17, 13, 'F');
      hline(g, 9, 17, 14, 'A');
      break;
    }
    case 'halo_sigil': {
      // Floating dark-ritual spiked halo behind head
      for (let a = 0; a <= 180; a += 10) {
        const rad = (a * Math.PI) / 180;
        const hx = Math.round(17 - Math.sin(rad) * 9.5);
        const hy = Math.round(10 - Math.cos(rad) * 7.5);
        px(g, hx, hy, a % 30 === 0 ? 'H' : 'F');
        px(g, hx + 1, hy, 'A');
      }
      // Radiating dark spikes from halo
      line(g, 17, 1, 17, 4, 'H', 1);
      line(g, 11, 2, 13, 5, 'F', 1);
      line(g, 7, 6, 9, 8, 'F', 1);
      line(g, 5, 11, 8, 11, 'A', 1);
      // Inner dark horns
      line(g, 13, 14, 11, 8, 'K', 2);
      px(g, 11, 7, 'S');
      break;
    }
    case 'moth_antennae': {
      // Sweeping feathery moth/insect antennae
      line(g, 14, 14, 9, 7, 'K', 2);
      line(g, 9, 7, 4, 3, 'D', 1);
      // Feathered side fronds
      for (let i = 0; i < 5; i++) {
        const bx = 13 - i * 2;
        const by = 12 - i * 2;
        line(g, bx, by, bx - 3, by - 1, i % 2 === 0 ? 'F' : 'M', 1);
        line(g, bx, by, bx + 2, by - 2, 'D', 1);
      }
      // Twin forehead tufts
      vline(g, 16, 10, 14, 'M');
      vline(g, 17, 11, 14, 'H');
      break;
    }
    case 'keyhole_crest': {
      // Heavy iron padlock arch crowning the boss
      for (let y = 3; y <= 14; y++) {
        if (y >= 6) {
          px(g, 10, y, 'S');
          px(g, 11, y, 'D');
          px(g, 12, y, 'K');
        }
      }
      hline(g, 11, 17, 3, 'S');
      hline(g, 10, 17, 4, 'B');
      hline(g, 10, 17, 5, 'D');
      // Barbed spikes on arch
      px(g, 9, 4, 'M');
      px(g, 13, 2, 'B');
      px(g, 17, 1, 'F');
      px(g, 17, 2, 'H');
      // Side iron rivets
      px(g, 9, 9, 'F');
      px(g, 9, 12, 'F');
      break;
    }
    case 'clockwork_gears': {
      // Notched dark brass gear halo + central pendulum needle
      for (let y = 3; y <= 14; y++) {
        for (let x = 7; x <= 17; x++) {
          const d = Math.hypot(x - 17, y - 11);
          if (d >= 6.2 && d <= 8.5) {
            px(g, x, y, d > 7.4 ? 'S' : 'D');
          }
        }
      }
      // Gear teeth
      const teeth: [number, number][] = [
        [17, 1], [17, 2], [13, 2], [12, 3], [9, 5], [8, 6], [7, 10], [8, 10],
      ];
      for (const [tx, ty] of teeth) {
        px(g, tx, ty, 'B');
        px(g, tx + 1, ty, 'M');
      }
      // Inner clock hands
      vline(g, 17, 5, 13, 'H');
      line(g, 17, 11, 13, 8, 'F', 1);
      break;
    }
    case 'serpent_hood': {
      // Flared cobra/serpent hood with jagged bone edges
      for (let y = 5; y <= 15; y++) {
        const span = Math.round(4 + Math.sin(((y - 4) / 12) * Math.PI) * 9);
        hline(g, 17 - span, 17, y, 'K');
        px(g, 17 - span, y, y % 2 === 0 ? 'M' : 'D');
        if (y >= 7 && y <= 13) {
          px(g, 17 - span + 2, y, 'F');
          if (y === 9 || y === 11) px(g, 17 - span + 3, y, 'H');
        }
      }
      // Twin crown fangs at apex
      vline(g, 15, 2, 6, 'B');
      vline(g, 16, 4, 6, 'S');
      break;
    }
    case 'crystal_prisms': {
      // Sharp faceted crystal spires rising asymmetrically in tiers
      // Central tall prism
      for (let y = 2; y <= 14; y++) {
        const w = y < 6 ? Math.floor((y - 1) / 2) : 2;
        hline(g, 17 - w, 17, y, y < 8 ? 'H' : 'F');
        px(g, 17 - w, y, 'B');
      }
      // Mid prism
      line(g, 12, 14, 9, 4, 'D', 2);
      line(g, 9, 4, 11, 14, 'F', 1);
      px(g, 9, 3, 'G');
      // Outer sharp shard
      line(g, 8, 15, 4, 8, 'K', 2);
      line(g, 4, 8, 6, 13, 'H', 1);
      break;
    }
    case 'wraith_cowl': {
      // Tall peaked necromancer hood with floating ember wisps
      for (let y = 3; y <= 15; y++) {
        const w = Math.min(10, Math.round((y - 2) * 0.85));
        hline(g, 17 - w, 17, y, 'K');
        px(g, 17 - w, y, 'M');
        if (w >= 2) px(g, 17 - w + 1, y, 'D');
      }
      px(g, 17, 2, 'M');
      // Floating dark-flame wisps beside hood
      px(g, 8, 5, 'F');
      px(g, 7, 6, 'H');
      px(g, 7, 7, 'F');
      px(g, 6, 9, 'A');
      px(g, 5, 11, 'F');
      break;
    }
    case 'dice_monolith': {
      // Floating angled cube/polyhedron crown with glowing pips
      for (let y = 3; y <= 13; y++) {
        const dist = Math.abs(y - 8);
        const w = Math.max(1, 7 - dist);
        hline(g, 17 - w, 17, y, y < 8 ? 'M' : 'D');
        px(g, 17 - w, y, 'B');
      }
      // Glowing dice pips on the floating monolith
      px(g, 15, 6, 'G');
      px(g, 13, 8, 'H');
      px(g, 16, 9, 'G');
      px(g, 15, 11, 'H');
      // Twin side horns framing the die
      line(g, 8, 14, 5, 7, 'K', 2);
      px(g, 5, 6, 'F');
      break;
    }
    case 'emperor_antlers': {
      // Colossal Sovereign triple-branched abyssal horns + floating eclipse sun
      // Main soaring antler
      line(g, 12, 15, 7, 8, 'K', 2);
      line(g, 7, 8, 4, 2, 'K', 2);
      line(g, 4, 2, 8, 1, 'B', 1);
      // Secondary outer branch
      line(g, 8, 11, 2, 7, 'D', 2);
      px(g, 2, 6, 'F');
      // Inner crown tine
      line(g, 11, 11, 11, 4, 'D', 2);
      px(g, 11, 3, 'H');
      // Floating Eclipse Orb between horns
      fillEllipseHalf(g, 17, 7, 2.8, 2.8, 'F');
      fillEllipseHalf(g, 17, 7, 1.6, 1.6, 'K');
      px(g, 17, 3, 'G');
      px(g, 14, 7, 'H');
      break;
    }
  }
}

/* ── 10 HAND-CRAFTED CARAPACE / TORSO / WING BODIES (y = 12..32) ── */
function drawBody(g: PixelCode[][], style: BodyStyle, flankSpikes?: boolean) {
  switch (style) {
    case 'beetle_carapace': {
      // Iconic reference bulbous armored carapace with spiky top ridge & twin lower side lobes!
      fillEllipseHalf(g, 12, 23, 9.2, 8.2, 'K');
      fillEllipseHalf(g, 17, 21, 5.5, 8.0, 'K');
      // Upper jagged carapace crown fur/spines (matching reference y=13..18)
      for (let x = 4; x <= 17; x += 2) {
        const spikeTop = 14 + Math.round(Math.abs(x - 14) * 0.45);
        vline(g, x, spikeTop, spikeTop + 3, x % 4 === 0 ? 'M' : 'D');
      }
      // Subtle bone-slate chitin knobs on outer rounded shell flank (exact reference touch!)
      px(g, 3, 24, 'F');
      px(g, 3, 25, 'H');
      px(g, 4, 27, 'B');
      px(g, 5, 29, 'S');
      px(g, 7, 30, 'B');
      px(g, 8, 30, 'S');
      px(g, 11, 29, 'S');
      break;
    }
    case 'winged_fiend': {
      // Sweeping jagged demon wings arching wide around an armored torso
      fillEllipseHalf(g, 17, 22, 6.2, 8.5, 'K');
      // Upper wing arm
      line(g, 12, 17, 3, 13, 'M', 2);
      line(g, 3, 13, 2, 25, 'K', 2);
      // Wing membrane fill
      for (let x = 3; x <= 12; x++) {
        const topY = Math.round(14 + (x - 3) * 0.4);
        const botY = Math.round(28 - Math.abs(x - 7) * 0.6);
        vline(g, x, topY, botY, x < 6 ? 'D' : 'K');
        px(g, x, topY, 'M');
      }
      // Wing membrane glowing ribs
      line(g, 12, 19, 4, 18, 'A', 1);
      line(g, 12, 22, 3, 23, 'A', 1);
      // Wing tip claws
      px(g, 2, 12, 'B');
      px(g, 2, 26, 'S');
      break;
    }
    case 'ribcage_husk': {
      // Skeletal ribcage arching around a hollow dark-energy core
      fillEllipseHalf(g, 17, 21, 5.2, 8.5, 'K');
      // Heavy dark pauldrons
      fillEllipseHalf(g, 8, 18, 4.5, 3.8, 'D');
      px(g, 4, 16, 'B');
      px(g, 5, 15, 'S');
      // 4 curved bone-steel ribs arching out from center
      for (let i = 0; i < 4; i++) {
        const ry = 18 + i * 3;
        const rx = 5 + i;
        hline(g, rx, 14, ry, 'S');
        hline(g, rx + 1, 13, ry + 1, 'D');
        px(g, rx, ry, 'B');
      }
      break;
    }
    case 'iron_fortress': {
      // Broad hexagonal/battlement heavy armor carapace
      for (let y = 14; y <= 30; y++) {
        const indent = y < 17 ? (17 - y) * 2 : y > 27 ? (y - 27) * 2 : 0;
        const left = 3 + indent;
        hline(g, left, 17, y, 'K');
        px(g, left, y, 'S');
        px(g, left + 1, y, 'D');
      }
      // Shoulder battlement notches
      vline(g, 4, 13, 16, 'B');
      vline(g, 7, 12, 15, 'S');
      // Armor plate rivets
      px(g, 6, 19, 'B');
      px(g, 6, 23, 'B');
      px(g, 6, 27, 'B');
      break;
    }
    case 'cloaked_wraith': {
      // Tall billowing tattered shadow cloak flaring downward
      for (let y = 13; y <= 31; y++) {
        const w = Math.min(14, Math.round(5 + (y - 13) * 0.52));
        hline(g, 17 - w, 17, y, 'K');
        px(g, 17 - w, y, 'D');
        if (y % 3 === 0) px(g, 17 - w + 1, y, 'M');
      }
      // Dramatic draped cloak folds
      line(g, 12, 15, 7, 30, 'D', 1);
      line(g, 14, 17, 11, 30, 'M', 1);
      break;
    }
    case 'spider_thorax': {
      // Wide segmented arachnid carapace with articulated side leg-shoulders
      fillEllipseHalf(g, 14, 22, 7.5, 7.2, 'K');
      fillEllipseHalf(g, 17, 22, 4.5, 8.2, 'K');
      // Articulated side chitin legs arching outward & down
      line(g, 9, 18, 3, 15, 'D', 2);
      line(g, 3, 15, 2, 23, 'K', 2);
      px(g, 2, 24, 'B');
      line(g, 8, 23, 3, 25, 'D', 2);
      line(g, 3, 25, 3, 30, 'S', 1);
      px(g, 3, 31, 'B');
      break;
    }
    case 'gilded_reliquary': {
      // Ornate winged treasure vault / ceremonial armor chest
      for (let y = 14; y <= 30; y++) {
        const w = y < 18 ? 8 + (y - 14) : y > 26 ? 12 - (y - 26) * 2 : 12;
        hline(g, 17 - w, 17, y, 'K');
        px(g, 17 - w, y, 'H');
        px(g, 17 - w + 1, y, 'A');
      }
      // Ornamental side fin plumes
      line(g, 5, 18, 2, 15, 'F', 2);
      line(g, 5, 22, 2, 22, 'H', 1);
      line(g, 5, 26, 3, 28, 'F', 1);
      break;
    }
    case 'clockwork_boiler': {
      // Heavy riveted industrial cylinder torso with exhaust pipes
      for (let y = 15; y <= 29; y++) {
        hline(g, 6, 17, y, 'K');
        px(g, 6, y, 'S');
        px(g, 7, y, 'D');
      }
      // Top & bottom boiler rings
      hline(g, 6, 17, 15, 'M');
      hline(g, 6, 17, 29, 'M');
      // Exhaust pipes on flank
      vline(g, 3, 14, 26, 'D');
      vline(g, 4, 15, 27, 'S');
      px(g, 3, 13, 'F');
      px(g, 4, 13, 'H');
      hline(g, 4, 6, 19, 'M');
      hline(g, 4, 6, 25, 'M');
      break;
    }
    case 'crystal_golem': {
      // Angular faceted obsidian diamond-torso with floating flank shards
      for (let y = 13; y <= 31; y++) {
        const dist = Math.abs(y - 22);
        const w = Math.max(3, 13 - Math.round(dist * 1.05));
        hline(g, 17 - w, 17, y, 'K');
        px(g, 17 - w, y, y < 22 ? 'B' : 'S');
        if (w >= 3) px(g, 17 - w + 1, y, 'D');
      }
      // Floating flank crystal shard
      line(g, 3, 16, 2, 24, 'M', 1);
      px(g, 2, 18, 'H');
      px(g, 2, 20, 'F');
      break;
    }
    case 'abyss_leviathan': {
      // Grand multi-layered Sovereign carapace + sweeping shadow mantle blades
      fillEllipseHalf(g, 13, 22, 9.0, 8.6, 'K');
      fillEllipseHalf(g, 17, 21, 6.0, 9.0, 'K');
      // Outer levitating obsidian mantle wings
      line(g, 5, 16, 1, 13, 'M', 2);
      line(g, 1, 13, 1, 27, 'K', 2);
      line(g, 1, 27, 4, 30, 'S', 1);
      px(g, 1, 12, 'H');
      px(g, 2, 18, 'F');
      px(g, 2, 23, 'H');
      break;
    }
  }

  // Optional spiky vertical bristles along upper shoulders (reference signature texture!)
  if (flankSpikes) {
    px(g, 4, 16, 'M');
    px(g, 4, 17, 'D');
    px(g, 6, 15, 'M');
    px(g, 8, 14, 'D');
    px(g, 10, 13, 'M');
  }
}

/* ── 10 HAND-CRAFTED GLOWING CORE / CREST MARKINGS (y = 14..29) ── */
function drawCore(g: PixelCode[][], style: CoreStyle) {
  switch (style) {
    case 'magma_v_crest': {
      // Exact reference iconic blazing V-crown & central forked ember flame!
      // Sweeping jagged flame band from shoulder (4,20) dipping down to chest center (17,27)
      for (let x = 4; x <= 17; x++) {
        const t = (x - 4) / 13;
        const baseY = Math.round(19 + t * 5.5 - Math.sin(t * Math.PI * 2.5) * 1.4);
        px(g, x, baseY - 2, x % 2 === 0 ? 'H' : 'F');
        px(g, x, baseY - 1, 'F');
        px(g, x, baseY, x % 3 === 0 ? 'A' : 'F');
        px(g, x, baseY + 1, 'A');
      }
      // Tall central flame tongue rising up center (x = 15..17, y = 16..28)
      vline(g, 17, 16, 27, 'F');
      vline(g, 16, 17, 26, 'H');
      vline(g, 15, 19, 25, 'F');
      vline(g, 14, 21, 24, 'A');
      px(g, 17, 18, 'H');
      px(g, 17, 28, 'A');
      px(g, 16, 27, 'A');
      break;
    }
    case 'hex_666_brand': {
      // Blazing cursed 666 rune brand across the thorax
      // Glowing crown bar + central stylized '6' rune
      hline(g, 9, 17, 16, 'A');
      hline(g, 10, 17, 17, 'F');
      // Twin side cursed marks
      vline(g, 10, 19, 24, 'F');
      hline(g, 10, 12, 22, 'H');
      hline(g, 10, 12, 24, 'F');
      px(g, 12, 23, 'H');
      // Center blazing rune pillar
      vline(g, 16, 18, 26, 'H');
      vline(g, 17, 17, 27, 'F');
      px(g, 17, 22, 'G');
      px(g, 15, 25, 'A');
      break;
    }
    case 'keyhole_core': {
      // Glowing iron vault keyhole + horizontal energy cracks
      fillEllipseHalf(g, 17, 19, 2.3, 2.3, 'H');
      px(g, 17, 19, 'G');
      // Tapered bottom slot
      for (let y = 22; y <= 27; y++) {
        const w = y < 25 ? 1 : 2;
        hline(g, 17 - w, 17, y, 'F');
        px(g, 17, y, 'H');
      }
      // Side crack fractures
      line(g, 14, 20, 8, 18, 'A', 1);
      px(g, 10, 19, 'F');
      line(g, 14, 24, 9, 26, 'A', 1);
      px(g, 11, 25, 'F');
      break;
    }
    case 'all_seeing_eye': {
      // Huge horizontal glowing chest-eye with vertical slit pupil
      for (let x = 10; x <= 17; x++) {
        const span = Math.round(Math.sin(((x - 9) / 8) * (Math.PI / 2)) * 3.8);
        vline(g, x, 22 - span, 22 + span, 'F');
        if (span >= 2) vline(g, x, 22 - span + 1, 22 + span - 1, 'H');
      }
      // Vertical abyssal pupil slit
      vline(g, 17, 19, 25, 'K');
      px(g, 16, 22, 'G');
      // Radiant eyelashes
      px(g, 13, 17, 'F');
      px(g, 17, 16, 'H');
      px(g, 13, 27, 'A');
      px(g, 17, 28, 'A');
      break;
    }
    case 'diamond_lattice': {
      // Crisp glowing geometric diamond sigil & cross-lines
      for (let d = 0; d <= 5; d++) {
        px(g, 17 - d, 17 + d, 'H');
        px(g, 17 - d, 27 - d, 'F');
        if (d < 4) {
          px(g, 17 - d, 18 + d, 'A');
          px(g, 17 - d, 26 - d, 'A');
        }
      }
      px(g, 17, 22, 'G');
      hline(g, 8, 14, 22, 'F');
      px(g, 10, 22, 'H');
      break;
    }
    case 'golden_scales': {
      // Glowing ornate balance beam & hanging scale pan on each side
      hline(g, 8, 17, 18, 'H');
      hline(g, 9, 17, 19, 'A');
      vline(g, 17, 16, 27, 'F');
      px(g, 17, 16, 'G');
      // Hanging pan chains + glowing scale dish
      vline(g, 9, 19, 23, 'F');
      hline(g, 7, 11, 24, 'H');
      hline(g, 8, 10, 25, 'F');
      px(g, 9, 23, 'G');
      break;
    }
    case 'shattered_hourglass': {
      // Glowing X-shaped hourglass leaking temporal sand
      hline(g, 12, 17, 16, 'H');
      hline(g, 12, 17, 28, 'H');
      line(g, 13, 17, 17, 22, 'F', 1);
      line(g, 17, 22, 13, 27, 'F', 1);
      px(g, 16, 18, 'G');
      px(g, 17, 22, 'G');
      px(g, 16, 26, 'H');
      px(g, 17, 25, 'F');
      break;
    }
    case 'furnace_ribs': {
      // 3 blazing magma furnace vents across the armored chest
      for (let i = 0; i < 3; i++) {
        const y = 18 + i * 3;
        hline(g, 9 + i, 16, y, 'F');
        hline(g, 11 + i, 15, y, 'H');
        px(g, 16, y, 'A');
      }
      vline(g, 17, 17, 27, 'H');
      px(g, 17, 21, 'G');
      break;
    }
    case 'eclipse_ring': {
      // Dramatic dark void eclipse orb ringed by blazing corona & light beam
      for (let y = 16; y <= 28; y++) {
        for (let x = 11; x <= 17; x++) {
          const d = Math.hypot(x - 17, y - 22);
          if (d >= 3.2 && d <= 5.2) {
            px(g, x, y, d < 4.2 ? 'H' : 'F');
          } else if (d < 3.2) {
            px(g, x, y, 'K');
          }
        }
      }
      // Vertical solar flare beam
      vline(g, 17, 14, 17, 'G');
      vline(g, 17, 27, 30, 'H');
      px(g, 12, 22, 'G');
      break;
    }
    case 'dice_pips': {
      // Glowing 6-pip constellation + diagonal magic frame
      line(g, 10, 17, 17, 17, 'A', 1);
      line(g, 10, 17, 10, 26, 'A', 1);
      line(g, 10, 26, 17, 26, 'A', 1);
      const pips: [number, number][] = [
        [12, 19], [15, 19], [12, 22], [15, 22], [12, 25], [15, 25],
      ];
      for (const [x, y] of pips) {
        px(g, x, y, 'H');
        px(g, x + 1, y, 'F');
      }
      px(g, 15, 22, 'G');
      break;
    }
  }
}

/* ── 10 HAND-CRAFTED EYE CLUSTERS ── */
function drawEyes(g: PixelCode[][], style: EyeStyle) {
  switch (style) {
    case 'recessed_duals':
      // Reference style: subtle piercing wide-set glints embedded in the dark carapace
      px(g, 9, 25, 'B');
      px(g, 9, 26, 'S');
      px(g, 10, 25, 'G');
      break;
    case 'spider_six':
      // 3 glowing arachnid eyes on each side (6 total!)
      px(g, 10, 22, 'G');
      px(g, 11, 22, 'H');
      px(g, 8, 24, 'H');
      px(g, 12, 24, 'G');
      px(g, 10, 25, 'F');
      break;
    case 'slit_visor':
      hline(g, 9, 13, 21, 'G');
      hline(g, 8, 14, 22, 'H');
      px(g, 8, 21, 'F');
      break;
    case 'cyclops_gaze':
      // Single blazing central eye (mirrored across x=17)
      hline(g, 15, 17, 21, 'G');
      hline(g, 14, 17, 22, 'H');
      px(g, 17, 22, 'K'); // slit pupil
      px(g, 16, 21, 'G');
      break;
    case 'hollow_skull':
      fillEllipseHalf(g, 12, 22, 2.2, 2.0, 'O');
      px(g, 12, 22, 'G');
      px(g, 13, 22, 'H');
      break;
    case 'vertical_demon':
      vline(g, 12, 20, 23, 'H');
      px(g, 12, 21, 'G');
      px(g, 11, 21, 'F');
      px(g, 13, 22, 'F');
      break;
    case 'weeping_runes':
      px(g, 12, 20, 'G');
      px(g, 11, 20, 'H');
      vline(g, 12, 21, 25, 'F');
      px(g, 12, 26, 'A');
      break;
    case 'tri_crown_eyes':
      px(g, 17, 17, 'G');
      px(g, 16, 17, 'H');
      px(g, 11, 22, 'G');
      px(g, 12, 22, 'H');
      px(g, 10, 21, 'F');
      break;
    case 'mechanical_optics':
      hline(g, 11, 13, 20, 'H');
      hline(g, 11, 13, 22, 'H');
      px(g, 11, 21, 'H');
      px(g, 13, 21, 'H');
      px(g, 12, 21, 'G');
      break;
    case 'sovereign_blaze':
      // Fierce upturned glowing eyes with trailing flame-brows
      line(g, 9, 19, 13, 22, 'H', 1);
      px(g, 12, 21, 'G');
      px(g, 13, 22, 'G');
      px(g, 8, 18, 'F');
      px(g, 10, 21, 'F');
      break;
  }
}

/* ── 10 HAND-CRAFTED LOWER MANDIBLES / CLAWS / CHAINS (y = 29..40) ── */
function drawLower(g: PixelCode[][], style: LowerStyle) {
  switch (style) {
    case 'serrated_mandibles': {
      // Exact reference signature: sweeping curved lower pincers with jagged inner teeth & bone-steel outer blade!
      for (let y = 30; y <= 39; y++) {
        const t = (y - 30) / 9;
        const cx = Math.round(12 - Math.sin(t * Math.PI) * 1.5 + t * 2.5);
        px(g, cx, y, 'K');
        px(g, cx + 1, y, 'D');
        px(g, cx + 2, y, 'K');
        // Gleaming bone-slate outer crescent blade (matching reference bottom grey blade!)
        if (y >= 33 && y <= 39) {
          px(g, cx - 1, y, y >= 37 ? 'B' : 'S');
          if (y >= 35 && y <= 38) px(g, cx - 2, y, 'B');
        }
        // Serrated inner jaw teeth!
        if (y % 2 === 1 && y <= 37) {
          px(g, cx + 3, y, 'M');
        }
      }
      // Sharp inward mandible tip
      hline(g, 13, 15, 39, 'B');
      hline(g, 12, 15, 40, 'S');
      break;
    }
    case 'hanging_chains': {
      // Twin dangling pixel iron chains + heavy glowing shackle weight
      for (const cx of [8, 13]) {
        for (let y = 30; y <= 38; y++) {
          if (y % 2 === 0) {
            px(g, cx, y, 'S');
            px(g, cx + 1, y, 'B');
          } else {
            px(g, cx, y, 'D');
          }
        }
        // Heavy weight block at bottom
        hline(g, cx - 1, cx + 1, 38, 'M');
        hline(g, cx - 1, cx + 1, 39, 'S');
        px(g, cx, 39, 'F');
      }
      break;
    }
    case 'scythe_talons': {
      // Wicked curving scythe claws hooking inward
      line(g, 11, 29, 7, 35, 'K', 2);
      line(g, 7, 35, 11, 39, 'S', 2);
      line(g, 11, 39, 15, 38, 'B', 1);
      // Gleaming outer edge
      line(g, 6, 35, 10, 39, 'B', 1);
      px(g, 15, 37, 'G');
      break;
    }
    case 'wraith_tendrils': {
      // Sinuous ghostly tentacles undulating downward
      for (const baseX of [7, 11, 15]) {
        for (let y = 30; y <= 39; y++) {
          const wave = Math.round(Math.sin((y + baseX) * 0.65) * 1.4);
          const tx = baseX + wave;
          px(g, tx, y, y > 36 ? 'M' : 'K');
          if (y < 36) px(g, tx + 1, y, 'D');
          if (y === 39) px(g, tx, y, 'F');
        }
      }
      break;
    }
    case 'spider_fangs': {
      // Twin venomous fangs + outer chitinous legs
      line(g, 13, 30, 14, 38, 'D', 2);
      px(g, 15, 38, 'B');
      px(g, 15, 39, 'G'); // venom drip
      px(g, 14, 36, 'S');
      // Outer angled legs
      line(g, 9, 29, 5, 35, 'K', 2);
      line(g, 5, 35, 7, 39, 'S', 1);
      px(g, 8, 39, 'B');
      break;
    }
    case 'coin_claws': {
      // Grasping skeletal claws cradling a glowing golden orb/coin
      line(g, 10, 30, 8, 36, 'D', 2);
      line(g, 8, 36, 12, 39, 'B', 1);
      line(g, 14, 30, 14, 36, 'S', 1);
      // Glowing orb/coin held in the claw
      fillEllipseHalf(g, 11, 35, 1.8, 1.8, 'H');
      px(g, 11, 35, 'G');
      break;
    }
    case 'furnace_jaws': {
      // Wide serrated metallic lower jaw with glowing magma between fangs
      hline(g, 9, 17, 31, 'D');
      hline(g, 10, 17, 32, 'K');
      hline(g, 10, 17, 36, 'S');
      hline(g, 11, 17, 37, 'M');
      hline(g, 12, 17, 38, 'D');
      // Vertical steel fangs + magma glow in gaps
      for (let x = 10; x <= 17; x += 2) {
        vline(g, x, 32, 36, 'B');
        if (x + 1 <= 17) vline(g, x + 1, 33, 35, 'F');
      }
      px(g, 15, 34, 'H');
      break;
    }
    case 'crystal_spurs': {
      // Twin sharp crystalline blades pointing downward & inward
      line(g, 10, 30, 12, 39, 'M', 2);
      line(g, 11, 31, 13, 39, 'H', 1);
      px(g, 13, 40, 'G');
      // Secondary outer crystal spur
      line(g, 7, 29, 5, 35, 'D', 1);
      px(g, 5, 36, 'F');
      break;
    }
    case 'twin_halberds': {
      // Ceremonial dark-iron crescent axe blades
      vline(g, 12, 29, 39, 'S');
      vline(g, 13, 29, 37, 'D');
      // Curved crescent blade on outer side
      line(g, 11, 32, 7, 35, 'B', 1);
      line(g, 7, 35, 11, 39, 'B', 1);
      vline(g, 9, 34, 37, 'M');
      px(g, 7, 35, 'G');
      break;
    }
    case 'emperor_claws': {
      // Colossal Sovereign triple-taloned gauntlets + central spine spike!
      // Outer massive talon
      line(g, 9, 29, 6, 35, 'K', 2);
      line(g, 6, 35, 9, 39, 'B', 2);
      // Inner serrated claw
      line(g, 13, 30, 11, 37, 'D', 2);
      line(g, 11, 37, 14, 40, 'B', 1);
      px(g, 14, 40, 'G');
      // Central Sovereign spear tail
      vline(g, 17, 30, 39, 'F');
      px(g, 17, 40, 'G');
      px(g, 16, 36, 'H');
      break;
    }
  }
}

/* ============================================================================
 * FULL 36x42 COMPILER: Mirror + Organic Dithering + Crisp 1px Abyssal Outline
 * ========================================================================== */
interface CompiledPath {
  fill: string;
  d: string;
}

const BOSS_PATH_CACHE = new Map<string, CompiledPath[]>();

function compileBossSprite(bossId: string): CompiledPath[] {
  const cached = BOSS_PATH_CACHE.get(bossId);
  if (cached) return cached;

  const recipe: BossSpriteRecipe = BOSS_RECIPES[bossId] ?? {
    palette: 'ember',
    top: 'eldritch_antlers',
    body: 'beetle_carapace',
    core: 'magma_v_crest',
    eyes: 'recessed_duals',
    lower: 'serrated_mandibles',
    flankSpikes: true,
  };
  const pal = PALETTES[recipe.palette];

  // 1. Draw all layers onto half-canvas (0..17)
  const half = createHalfCanvas();
  drawTop(half, recipe.top);
  drawBody(half, recipe.body, recipe.flankSpikes);
  drawCore(half, recipe.core);
  drawLower(half, recipe.lower);
  drawEyes(half, recipe.eyes);

  // 2. Mirror half-canvas (18 cols) -> full 36x42 matrix
  const full: PixelCode[][] = Array.from({ length: FULL_H }, (_, y) => {
    const row = Array<PixelCode>(FULL_W).fill('');
    for (let x = 0; x < HALF_W; x++) {
      const code = half[y][x];
      row[x] = code;
      row[FULL_W - 1 - x] = code;
    }
    return row;
  });

  // 3. Organic 16-bit dark-fantasy checkerboard dithering on 'K' pixels adjacent to 'D'/'M'/'A'/'F'
  const dithered: PixelCode[][] = full.map((row) => [...row]);
  for (let y = 1; y < FULL_H - 1; y++) {
    for (let x = 1; x < FULL_W - 1; x++) {
      if (full[y][x] === 'K' && (x + y) % 2 === 0) {
        const up = full[y - 1][x];
        const dn = full[y + 1][x];
        const lt = full[y][x - 1];
        const rt = full[y][x + 1];
        if (
          up === 'M' ||
          up === 'D' ||
          up === 'F' ||
          dn === 'S' ||
          lt === 'M' ||
          rt === 'M'
        ) {
          dithered[y][x] = 'D';
        }
      }
    }
  }

  // 4. Crisp 1px Abyssal Outline ('O') wrapping every silhouette edge
  const finalGrid: PixelCode[][] = dithered.map((row) => [...row]);
  for (let y = 0; y < FULL_H; y++) {
    for (let x = 0; x < FULL_W; x++) {
      if (dithered[y][x] !== '') continue;
      const touchesBody =
        (y > 0 && dithered[y - 1][x] !== '') ||
        (y < FULL_H - 1 && dithered[y + 1][x] !== '') ||
        (x > 0 && dithered[y][x - 1] !== '') ||
        (x < FULL_W - 1 && dithered[y][x + 1] !== '');
      if (touchesBody) {
        finalGrid[y][x] = 'O';
      }
    }
  }

  // 5. Horizontal run-length merge grouped by fill color (~8 SVG paths instead of ~300 rects)
  const pathPartsByFill = new Map<string, string[]>();
  for (let y = 0; y < FULL_H; y++) {
    const row = finalGrid[y];
    let x = 0;
    while (x < FULL_W) {
      const code = row[x];
      if (!code) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < FULL_W && row[end] === code) {
        end++;
      }
      const fill = pal[code];
      const w = end - x;
      let parts = pathPartsByFill.get(fill);
      if (!parts) {
        parts = [];
        pathPartsByFill.set(fill, parts);
      }
      parts.push(`M${x} ${y}h${w}v1h-${w}z`);
      x = end;
    }
  }

  const paths: CompiledPath[] = [];
  pathPartsByFill.forEach((parts, fill) => {
    paths.push({ fill, d: parts.join('') });
  });

  BOSS_PATH_CACHE.set(bossId, paths);
  return paths;
}

export interface BossPixelAvatarProps {
  bossId: string;
  accentHex?: string;
  sizeClass?: string;
  framed?: boolean;
  animated?: boolean;
  glow?: boolean;
  label?: string;
}

export const BossPixelAvatar: React.FC<BossPixelAvatarProps> = React.memo(({
  bossId,
  accentHex = '#F43F5E',
  sizeClass = 'h-12 w-12',
  framed = false,
  animated = false,
  glow = false,
  label,
}) => {
  const paths = useMemo(() => compileBossSprite(bossId), [bossId]);

  const svg = (
    <svg
      viewBox={`0 0 ${FULL_W} ${FULL_H}`}
      className={framed ? 'h-full w-full' : sizeClass}
      shapeRendering="crispEdges"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        imageRendering: 'pixelated',
        filter: glow ? `drop-shadow(0 0 8px ${accentHex}66)` : undefined,
      }}
    >
      {paths.map((p, idx) => (
        <path key={idx} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );

  if (!framed) return svg;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border bg-[#0A0814] p-1.5 shrink-0 ${sizeClass} ${
        animated ? 'animate-boss-pixel-float' : ''
      }`}
      style={{
        borderColor: `${accentHex}88`,
        boxShadow: `inset 0 0 18px ${accentHex}26, 0 0 16px ${accentHex}28`,
        backgroundImage: `radial-gradient(circle at 50% 42%, ${accentHex}22 0%, #0A0814 72%)`,
      }}
    >
      {svg}
    </div>
  );
});

BossPixelAvatar.displayName = 'BossPixelAvatar';

