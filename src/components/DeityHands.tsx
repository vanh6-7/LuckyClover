import React, { useId } from 'react';
import { DEITIES } from '../data/deities';
import { DeityHandMotion, TraitId } from '../types/game';

type HandArchetype =
  | 'celestial_grace'
  | 'armored_gauntlet'
  | 'demon_claw'
  | 'bark_vine'
  | 'crystal_prism'
  | 'clockwork_mech'
  | 'abyssal_tentacle'
  | 'cosmic_void';

interface DeityHandVisualSpec {
  archetype: HandArchetype;
  skinLight: string;
  skinMid: string;
  skinDark: string;
  outline: string;
  cuffPrimary: string;
  cuffSecondary: string;
  trimGold: string;
  nailColor: string;
  nailGlow: string;
  auraColor: string;
  veinColor: string;
  hasRing?: boolean;
  ringColor?: string;
}

/**
 * 19 completely distinct high-detail vector visual palettes & anatomical archetypes
 * — one bespoke divine hand design for every Trait Deity.
 */
const DEITY_HAND_SPECS: Record<TraitId, DeityHandVisualSpec> = {
  // 1. Sylvanis (Vườn Quả): Living ancient oak bark + glowing emerald moss + cherry blossoms
  orchard: {
    archetype: 'bark_vine',
    skinLight: '#8B5E3C',
    skinMid: '#5C3A21',
    skinDark: '#2E1B0E',
    outline: '#140D07',
    cuffPrimary: '#166534',
    cuffSecondary: '#22C55E',
    trimGold: '#86EFAC',
    nailColor: '#4ADE80',
    nailGlow: '#BBF7D0',
    auraColor: '#22C55E',
    veinColor: '#4ADE80',
    hasRing: true,
    ringColor: '#F472B6',
  },
  // 2. Midas-09 (Hoàng Kim): Heavy royal hammered gold gauntlet + diamond core + ruby ring
  gilded: {
    archetype: 'armored_gauntlet',
    skinLight: '#FEF08A',
    skinMid: '#EAB308',
    skinDark: '#854D0E',
    outline: '#2A1604',
    cuffPrimary: '#A16207',
    cuffSecondary: '#FDE047',
    trimGold: '#FEF9C3',
    nailColor: '#E0F2FE',
    nailGlow: '#38BDF8',
    auraColor: '#FACC15',
    veinColor: '#FEF9C3',
    hasRing: true,
    ringColor: '#F43F5E',
  },
  // 3. Euclidon (Hình Học): Floating faceted cyan hologram prism hand + laser joints
  geometer: {
    archetype: 'crystal_prism',
    skinLight: '#A5F3FC',
    skinMid: '#0EA5E9',
    skinDark: '#0C4A6E',
    outline: '#041C2C',
    cuffPrimary: '#0369A1',
    cuffSecondary: '#22D3EE',
    trimGold: '#E0F2FE',
    nailColor: '#ECFEFF',
    nailGlow: '#22D3EE',
    auraColor: '#22D3EE',
    veinColor: '#67E8F9',
  },
  // 4. Tyche-X (Mệnh Số): Starry royal-violet silk & astral ivory hand + golden fate coin
  fortune: {
    archetype: 'celestial_grace',
    skinLight: '#F3E8FF',
    skinMid: '#C084FC',
    skinDark: '#581C87',
    outline: '#1E0836',
    cuffPrimary: '#6B21A8',
    cuffSecondary: '#A855F7',
    trimGold: '#FDE047',
    nailColor: '#FEF08A',
    nailGlow: '#FACC15',
    auraColor: '#C084FC',
    veinColor: '#FDE047',
    hasRing: true,
    ringColor: '#FACC15',
  },
  // 5. Chronos-Prime (Cơ Giới): Articulated brass & copper steampunk gauntlet + spinning gears
  clockwork: {
    archetype: 'clockwork_mech',
    skinLight: '#FED7AA',
    skinMid: '#C26728',
    skinDark: '#5C290B',
    outline: '#1C0D05',
    cuffPrimary: '#7C2D12',
    cuffSecondary: '#EA580C',
    trimGold: '#FBBF24',
    nailColor: '#FDBA74',
    nailGlow: '#FB923C',
    auraColor: '#FB923C',
    veinColor: '#FDE68A',
  },
  // 6. Plutus-Rex (Thương Buôn): Emerald-jade & brushed gold sovereign financier gauntlet
  tycoon: {
    archetype: 'armored_gauntlet',
    skinLight: '#99F6E4',
    skinMid: '#0D9488',
    skinDark: '#115E59',
    outline: '#042F2E',
    cuffPrimary: '#064E3B',
    cuffSecondary: '#14B8A6',
    trimGold: '#FACC15',
    nailColor: '#FEF08A',
    nailGlow: '#FACC15',
    auraColor: '#2DD4BF',
    veinColor: '#5EEAD4',
    hasRing: true,
    ringColor: '#FACC15',
  },
  // 7. Baal-Vex (Huyết Ước): Charred crimson demon claw + iron shackles + molten blood veins
  cursed: {
    archetype: 'demon_claw',
    skinLight: '#B91C1C',
    skinMid: '#6D1119',
    skinDark: '#26060B',
    outline: '#0D0204',
    cuffPrimary: '#475569',
    cuffSecondary: '#94A3B8',
    trimGold: '#FB923C',
    nailColor: '#FEF08A',
    nailGlow: '#EF4444',
    auraColor: '#EF4444',
    veinColor: '#FB923C',
  },
  // 8. Abaddon-666 (Huyết Ấn 666): Obsidian volcanic lord claw + blazing 666 magma cracks
  hex666: {
    archetype: 'demon_claw',
    skinLight: '#4C1D2D',
    skinMid: '#240B16',
    skinDark: '#0D0409',
    outline: '#050103',
    cuffPrimary: '#881337',
    cuffSecondary: '#F43F5E',
    trimGold: '#FDA4AF',
    nailColor: '#F43F5E',
    nailGlow: '#FFE4E6',
    auraColor: '#F43F5E',
    veinColor: '#F43F5E',
  },
  // 9. Thoth-AI (Học Giả): Arcane sapphire crystal-tech sage hand + holographic astrolabe
  scholar: {
    archetype: 'crystal_prism',
    skinLight: '#DBEAFE',
    skinMid: '#3B82F6',
    skinDark: '#1E3A8A',
    outline: '#0A193C',
    cuffPrimary: '#1D4ED8',
    cuffSecondary: '#60A5FA',
    trimGold: '#93C5FD',
    nailColor: '#EFF6FF',
    nailGlow: '#60A5FA',
    auraColor: '#60A5FA',
    veinColor: '#BAE6FD',
  },
  // 10. Hermes-Core (Giả Kim): Liquid-mercury silver & violet alchemical void hand
  alchemist: {
    archetype: 'cosmic_void',
    skinLight: '#F1F5F9',
    skinMid: '#94A3B8',
    skinDark: '#3B1E54',
    outline: '#170B24',
    cuffPrimary: '#581C87',
    cuffSecondary: '#A855F7',
    trimGold: '#E879F9',
    nailColor: '#F5D0FE',
    nailGlow: '#C084FC',
    auraColor: '#A855F7',
    veinColor: '#E879F9',
    hasRing: true,
    ringColor: '#22D3EE',
  },
  // 11. Nyx-Shadow (Phục Kích): Midnight assassin shadow-claw + crimson-amber blade cuff
  ambush: {
    archetype: 'demon_claw',
    skinLight: '#334155',
    skinMid: '#1E293B',
    skinDark: '#090D16',
    outline: '#020408',
    cuffPrimary: '#9A3412',
    cuffSecondary: '#FB923C',
    trimGold: '#FDBA74',
    nailColor: '#FB923C',
    nailGlow: '#F43F5E',
    auraColor: '#FB923C',
    veinColor: '#F43F5E',
  },
  // 12. Orpheus-∞ (Hợp Lưu): Iridescent teal-rose maestro hand + golden harp strings
  harmony: {
    archetype: 'celestial_grace',
    skinLight: '#CCFBF1',
    skinMid: '#2DD4BF',
    skinDark: '#115E59',
    outline: '#042F2E',
    cuffPrimary: '#0F766E',
    cuffSecondary: '#F472B6',
    trimGold: '#FEF08A',
    nailColor: '#FBCFE8',
    nailGlow: '#2DD4BF',
    auraColor: '#2DD4BF',
    veinColor: '#F472B6',
    hasRing: true,
    ringColor: '#FDE047',
  },
  // 13. Caishen-Vault (Hòm Phúc Lộc): Imperial scarlet-gold prosperity gauntlet + Yuanbao ingot
  tribute: {
    archetype: 'armored_gauntlet',
    skinLight: '#FDE68A',
    skinMid: '#D97706',
    skinDark: '#78350F',
    outline: '#2B1004',
    cuffPrimary: '#B91C1C',
    cuffSecondary: '#EF4444',
    trimGold: '#FEF08A',
    nailColor: '#FEF9C3',
    nailGlow: '#FACC15',
    auraColor: '#FACC15',
    veinColor: '#FDE047',
    hasRing: true,
    ringColor: '#10B981',
  },
  // 14. Kraken-Black (Ngoại Binh): Abyssal bioluminescent deep-sea claw + writhing tentacles
  contraband: {
    archetype: 'abyssal_tentacle',
    skinLight: '#2DD4BF',
    skinMid: '#0F766E',
    skinDark: '#062E2B',
    outline: '#021514',
    cuffPrimary: '#7C2D12',
    cuffSecondary: '#FB923C',
    trimGold: '#34D399',
    nailColor: '#A7F3D0',
    nailGlow: '#34D399',
    auraColor: '#34D399',
    veinColor: '#FB923C',
  },
  // 15. Seraphiel (Ban Phước): Radiant ivory-rose Seraphim hand + layered feathered angel wings
  blessed: {
    archetype: 'celestial_grace',
    skinLight: '#FFF5F8',
    skinMid: '#FBCFE8',
    skinDark: '#BE185D',
    outline: '#4A0724',
    cuffPrimary: '#F472B6',
    cuffSecondary: '#FEF08A',
    trimGold: '#FDE047',
    nailColor: '#FEF9C3',
    nailGlow: '#F472B6',
    auraColor: '#F472B6',
    veinColor: '#FEF08A',
    hasRing: true,
    ringColor: '#FDE047',
  },
  // 16. Azathoth-D6 (Xúc Xắc Tận Thế): Cosmic indigo-void eldritch hand + floating D6 & staring eye
  doomsday_dice: {
    archetype: 'cosmic_void',
    skinLight: '#818CF8',
    skinMid: '#312E81',
    skinDark: '#0F0C29',
    outline: '#050312',
    cuffPrimary: '#4338CA',
    cuffSecondary: '#F43F5E',
    trimGold: '#C7D2FE',
    nailColor: '#FDA4AF',
    nailGlow: '#818CF8',
    auraColor: '#818CF8',
    veinColor: '#F43F5E',
  },
  // 17. Michaelis (Thánh Tẩy): Pure platinum-ivory Archangel hand + blazing holy wings & cross
  exorcist: {
    archetype: 'celestial_grace',
    skinLight: '#FFFFFF',
    skinMid: '#E0F2FE',
    skinDark: '#0284C7',
    outline: '#082F49',
    cuffPrimary: '#F59E0B',
    cuffSecondary: '#FEF08A',
    trimGold: '#FFFFFF',
    nailColor: '#FEF08A',
    nailGlow: '#38BDF8',
    auraColor: '#FEF08A',
    veinColor: '#38BDF8',
    hasRing: true,
    ringColor: '#38BDF8',
  },
  // 18. Lucifer-IX (Chúa Tể Lục Ấn): Horned Hell-King crimson-obsidian claw + molten gold hellfire
  archfiend: {
    archetype: 'demon_claw',
    skinLight: '#9F1239',
    skinMid: '#3B0716',
    skinDark: '#120208',
    outline: '#050002',
    cuffPrimary: '#B91C1C',
    cuffSecondary: '#FBBF24',
    trimGold: '#FDE047',
    nailColor: '#FDE047',
    nailGlow: '#FB7185',
    auraColor: '#FB7185',
    veinColor: '#FBBF24',
    hasRing: true,
    ringColor: '#FDE047',
  },
  // 19. Imperator-Ω (Đế Vương Vô Cực): Celestial ivory & sovereign gold imperial gauntlet + crown
  sovereign: {
    archetype: 'armored_gauntlet',
    skinLight: '#F8FAFC',
    skinMid: '#CBD5E1',
    skinDark: '#475569',
    outline: '#0F172A',
    cuffPrimary: '#B45309',
    cuffSecondary: '#FBBF24',
    trimGold: '#FEF08A',
    nailColor: '#22D3EE',
    nailGlow: '#FEF08A',
    auraColor: '#FBBF24',
    veinColor: '#22D3EE',
    hasRing: true,
    ringColor: '#22D3EE',
  },
  // 20. Aegis-Prime (Thánh Giáp): Radiant steel-cyan paladin bulwark gauntlet
  aegis: {
    archetype: 'armored_gauntlet',
    skinLight: '#E0F2FE',
    skinMid: '#38BDF8',
    skinDark: '#0E7490',
    outline: '#082F49',
    cuffPrimary: '#0891B2',
    cuffSecondary: '#FBBF24',
    trimGold: '#FEF08A',
    nailColor: '#CFFAFE',
    nailGlow: '#06B6D4',
    auraColor: '#06B6D4',
    veinColor: '#67E8F9',
    hasRing: true,
    ringColor: '#FBBF24',
  },
  // 21. Vaelor-Huyết Đế (Cuồng Huyết): Scarlet blood-forged berserker claw with crimson veins
  bloodfury: {
    archetype: 'demon_claw',
    skinLight: '#FB7185',
    skinMid: '#BE123C',
    skinDark: '#4C0519',
    outline: '#190208',
    cuffPrimary: '#881337',
    cuffSecondary: '#E11D48',
    trimGold: '#FDA4AF',
    nailColor: '#FFE4E6',
    nailGlow: '#E11D48',
    auraColor: '#E11D48',
    veinColor: '#FDA4AF',
    hasRing: true,
    ringColor: '#E11D48',
  },
  // 22. Thanatos-IV (Tứ Mã): Pale bone-armored knight gauntlet with crimson apocalyptic L-seal
  four_horsemen: {
    archetype: 'armored_gauntlet',
    skinLight: '#F8FAFC',
    skinMid: '#94A3B8',
    skinDark: '#334155',
    outline: '#090D16',
    cuffPrimary: '#1E293B',
    cuffSecondary: '#DC2626',
    trimGold: '#E2E8F0',
    nailColor: '#F1F5F9',
    nailGlow: '#DC2626',
    auraColor: '#CBD5E1',
    veinColor: '#EF4444',
    hasRing: true,
    ringColor: '#DC2626',
  },
  // 23. Feralis-Ω (Luyện Thú): Primal emerald-gold beastlord gauntlet with glowing spirit paw sigil
  beast_tamer: {
    archetype: 'demon_claw',
    skinLight: '#ECFCCB',
    skinMid: '#65A30D',
    skinDark: '#1A2E05',
    outline: '#091403',
    cuffPrimary: '#365314',
    cuffSecondary: '#A3E635',
    trimGold: '#FACC15',
    nailColor: '#FEF08A',
    nailGlow: '#A3E635',
    auraColor: '#A3E635',
    veinColor: '#FACC15',
    hasRing: true,
    ringColor: '#FACC15',
  },
};

/**
 * Renders 19 completely distinct bespoke SVG ornaments (cuff wings, spinning gears,
 * floating D6, imperial crowns, demon chains, blossoms, tentacles, sacred geometry, etc.)
 */
function renderDeitySignature(traitId: TraitId, spec: DeityHandVisualSpec): React.ReactNode {
  switch (traitId) {
    case 'orchard':
      return (
        <g>
          {/* Wrapping emerald vines & leaves around wrist and dorsum */}
          <path
            d="M8,118 C28,108 42,134 62,124 C78,116 86,144 108,136"
            fill="none"
            stroke="#22C55E"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M12,168 C34,158 50,174 72,158 C88,146 100,164 114,156"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Glowing 4-leaf clover emblem on back of hand */}
          <g transform="translate(86, 138)">
            <circle cx="-7" cy="-7" r="7" fill="#22C55E" stroke="#14532D" strokeWidth="1.5" />
            <circle cx="7" cy="-7" r="7" fill="#4ADE80" stroke="#14532D" strokeWidth="1.5" />
            <circle cx="-7" cy="7" r="7" fill="#4ADE80" stroke="#14532D" strokeWidth="1.5" />
            <circle cx="7" cy="7" r="7" fill="#22C55E" stroke="#14532D" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="4" fill="#FEF08A" />
          </g>
          {/* Blooming cherry blossoms along wrist cuff */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '36px 104px' }}>
            <circle cx="36" cy="96" r="6" fill="#F472B6" />
            <circle cx="44" cy="102" r="6" fill="#F9A8D4" />
            <circle cx="40" cy="110" r="6" fill="#F472B6" />
            <circle cx="31" cy="109" r="6" fill="#F9A8D4" />
            <circle cx="29" cy="100" r="6" fill="#F472B6" />
            <circle cx="36" cy="104" r="3.5" fill="#FEF08A" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 178px', animationDelay: '-0.8s' }}>
            <circle cx="42" cy="172" r="5" fill="#F9A8D4" />
            <circle cx="48" cy="177" r="5" fill="#F472B6" />
            <circle cx="44" cy="184" r="5" fill="#F9A8D4" />
            <circle cx="37" cy="182" r="5" fill="#F472B6" />
            <circle cx="42" cy="178" r="2.8" fill="#FEF08A" />
          </g>
        </g>
      );

    case 'gilded':
      return (
        <g>
          {/* Royal hammered gold cuff plates with studs */}
          <path
            d="M16,102 L48,96 L54,186 L16,180 Z"
            fill="#A16207"
            stroke="#FEF08A"
            strokeWidth="2.5"
          />
          <line x1="34" y1="100" x2="38" y2="183" stroke="#FEF9C3" strokeWidth="2" opacity="0.7" />
          <circle cx="26" cy="116" r="3" fill="#FEF08A" />
          <circle cx="26" cy="142" r="3.5" fill="#F43F5E" />
          <circle cx="26" cy="166" r="3" fill="#FEF08A" />
          {/* Faceted Diamond Emblem on dorsum */}
          <g transform="translate(86, 138)">
            <polygon
              points="0,-20 16,-4 0,20 -16,-4"
              fill="#38BDF8"
              stroke="#FEF9C3"
              strokeWidth="2.2"
            />
            <polygon points="0,-16 11,-4 0,14 -11,-4" fill="#E0F2FE" opacity="0.85" />
            <line x1="-16" y1="-4" x2="16" y2="-4" stroke="#0284C7" strokeWidth="1.4" />
          </g>
          {/* Specular sparkle */}
          <path d="M98,108 L101,116 L109,119 L101,122 L98,130 L95,122 L87,119 L95,116 Z" fill="#FEF9C3" />
        </g>
      );

    case 'geometer':
      return (
        <g>
          {/* Spinning cyber-sacred geometry halo behind wrist */}
          <g className="deity-ornament-spin" style={{ transformOrigin: '42px 140px' }}>
            <polygon
              points="42,96 78,118 78,162 42,184 6,162 6,118"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="2"
              strokeDasharray="6 4"
              opacity="0.85"
            />
            <rect
              x="22"
              y="120"
              width="40"
              height="40"
              fill="none"
              stroke="#A5F3FC"
              strokeWidth="1.6"
              transform="rotate(45 42 140)"
              opacity="0.75"
            />
          </g>
          {/* Glowing dorsal prism diamond */}
          <g transform="translate(86, 138)">
            <polygon points="0,-18 15,0 0,18 -15,0" fill="#082F49" stroke="#22D3EE" strokeWidth="2.2" />
            <polygon points="0,-10 8,0 0,10 -8,0" fill="#A5F3FC" />
            <line x1="-22" y1="0" x2="22" y2="0" stroke="#67E8F9" strokeWidth="1.2" opacity="0.7" />
          </g>
        </g>
      );

    case 'fortune':
      return (
        <g>
          {/* Orbiting Fate Coin & Starry Crescent on wrist */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '36px 138px' }}>
            <circle cx="36" cy="138" r="21" fill="#4C1D95" stroke="#FDE047" strokeWidth="2.4" />
            <path d="M40,124 A14,14 0 1,0 40,152 A10,10 0 1,1 40,124 Z" fill="#FDE047" />
          </g>
          {/* Dorsal glowing Fortune Star */}
          <path
            d="M86,119 L91,132 L105,134 L94,142 L97,156 L86,148 L75,156 L78,142 L67,134 L81,132 Z"
            fill="#FDE047"
            stroke="#581C87"
            strokeWidth="1.8"
          />
          <circle cx="64" cy="108" r="3" fill="#FEF08A" />
          <circle cx="104" cy="166" r="2.5" fill="#FDE047" />
        </g>
      );

    case 'clockwork':
      return (
        <g>
          {/* Counter-rotating interlocking brass clockwork gears! */}
          <g className="deity-ornament-spin" style={{ transformOrigin: '34px 124px' }}>
            <circle cx="34" cy="124" r="17" fill="#7C2D12" stroke="#FBBF24" strokeWidth="3.5" strokeDasharray="6 4" />
            <circle cx="34" cy="124" r="10" fill="#B45309" stroke="#FED7AA" strokeWidth="1.8" />
            <circle cx="34" cy="124" r="4" fill="#1C0D05" />
          </g>
          <g className="deity-ornament-spin-rev" style={{ transformOrigin: '42px 158px' }}>
            <circle cx="42" cy="158" r="14" fill="#9A3412" stroke="#FDBA74" strokeWidth="3" strokeDasharray="5 3.5" />
            <circle cx="42" cy="158" r="7" fill="#EA580C" stroke="#FEF08A" strokeWidth="1.5" />
            <circle cx="42" cy="158" r="3" fill="#1C0D05" />
          </g>
          {/* Chronometer dial on back of hand */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="16" fill="#1C0D05" stroke="#FBBF24" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="12" fill="none" stroke="#FB923C" strokeWidth="1" strokeDasharray="2 3" />
            <line x1="0" y1="0" x2="0" y2="-9" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="0" y1="0" x2="7" y2="4" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" />
            <circle cx="0" cy="0" r="2.4" fill="#FEF08A" />
          </g>
        </g>
      );

    case 'tycoon':
      return (
        <g>
          {/* Emerald Jade Sovereign Cuff with gold bars */}
          <rect x="16" y="102" width="32" height="76" rx="8" fill="#064E3B" stroke="#FACC15" strokeWidth="2.6" />
          <line x1="22" y1="118" x2="42" y2="118" stroke="#5EEAD4" strokeWidth="2.2" />
          <line x1="22" y1="140" x2="42" y2="140" stroke="#FACC15" strokeWidth="2.8" />
          <line x1="22" y1="162" x2="42" y2="162" stroke="#5EEAD4" strokeWidth="2.2" />
          {/* Golden Φ (Phi) Currency Medallion on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="16" fill="#042F2E" stroke="#FACC15" strokeWidth="2.4" />
            <circle cx="0" cy="0" r="8" fill="none" stroke="#FEF08A" strokeWidth="2.4" />
            <line x1="0" y1="-12" x2="0" y2="12" stroke="#FEF08A" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'cursed':
      return (
        <g>
          {/* Heavy iron shackle cuff + broken chain links */}
          <rect x="14" y="102" width="30" height="76" rx="6" fill="#334155" stroke="#94A3B8" strokeWidth="2.4" />
          <ellipse cx="28" cy="192" rx="8" ry="11" fill="none" stroke="#94A3B8" strokeWidth="3.5" />
          <ellipse cx="26" cy="212" rx="7" ry="10" fill="none" stroke="#64748B" strokeWidth="3.2" />
          {/* Burning Blood-Pact Rune & Magma Cracks */}
          <path d="M54,122 L76,134 L62,150 L98,142" fill="none" stroke="#FB923C" strokeWidth="2.2" />
          <g transform="translate(86, 138)">
            <polygon points="0,-16 14,12 -14,12" fill="none" stroke="#EF4444" strokeWidth="2.6" />
            <circle cx="0" cy="2" r="5" fill="#FB923C" />
          </g>
        </g>
      );

    case 'hex666':
      return (
        <g>
          {/* Spiked Obsidian Demon Bracer */}
          <polygon points="10,104 42,96 46,184 10,176" fill="#2A0815" stroke="#F43F5E" strokeWidth="2.4" />
          <polygon points="16,96 28,74 36,98" fill="#F43F5E" stroke="#0D0409" strokeWidth="1.6" />
          <polygon points="16,182 28,204 36,180" fill="#F43F5E" stroke="#0D0409" strokeWidth="1.6" />
          {/* Blazing 666 Dorsal Seal */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#19040C" stroke="#F43F5E" strokeWidth="2.4" />
            <text
              x="0"
              y="5"
              textAnchor="middle"
              fill="#FDA4AF"
              fontSize="12"
              fontWeight="900"
              fontFamily="monospace"
            >
              666
            </text>
          </g>
        </g>
      );

    case 'scholar':
      return (
        <g>
          {/* Orbiting Arcane Astrolabe Ring */}
          <g className="deity-ornament-spin" style={{ transformOrigin: '36px 140px' }}>
            <circle cx="36" cy="140" r="24" fill="none" stroke="#60A5FA" strokeWidth="2" strokeDasharray="8 5" />
            <circle cx="36" cy="116" r="3.5" fill="#BAE6FD" />
            <circle cx="36" cy="164" r="3.5" fill="#BAE6FD" />
          </g>
          {/* All-Knowing Sapphire Eye on back of hand */}
          <g transform="translate(86, 138)">
            <path
              d="M-19,0 Q0,-16 19,0 Q0,16 -19,0 Z"
              fill="#0A193C"
              stroke="#93C5FD"
              strokeWidth="2.2"
            />
            <circle cx="0" cy="0" r="7" fill="#3B82F6" />
            <circle cx="0" cy="0" r="3.2" fill="#EFF6FF" />
          </g>
        </g>
      );

    case 'alchemist':
      return (
        <g>
          {/* Rotating Philosopher's Transmutation Circle */}
          <g className="deity-ornament-spin" style={{ transformOrigin: '86px 138px' }}>
            <circle cx="86" cy="138" r="19" fill="none" stroke="#E879F9" strokeWidth="2" />
            <polygon points="86,121 101,147 71,147" fill="none" stroke="#C084FC" strokeWidth="1.6" />
            <polygon points="86,155 101,129 71,129" fill="none" stroke="#22D3EE" strokeWidth="1.6" />
          </g>
          {/* Floating liquid mercury & amethyst drops */}
          <circle cx="34" cy="114" r="7" fill="#A855F7" stroke="#F5D0FE" strokeWidth="1.8" />
          <circle cx="30" cy="144" r="9" fill="#CBD5E1" stroke="#E879F9" strokeWidth="1.8" />
          <circle cx="38" cy="170" r="6" fill="#22D3EE" stroke="#E0F2FE" strokeWidth="1.5" />
        </g>
      );

    case 'ambush':
      return (
        <g>
          {/* Swept Crimson-Steel Assassin Forearm Blade */}
          <path
            d="M4,96 L52,102 L40,74 L14,82 Z"
            fill="#FB923C"
            stroke="#020408"
            strokeWidth="2"
          />
          <path
            d="M4,182 L52,176 L38,206 L14,196 Z"
            fill="#F43F5E"
            stroke="#020408"
            strokeWidth="2"
          />
          {/* Sniper Crosshair Crest on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="14" fill="none" stroke="#FB923C" strokeWidth="2.2" />
            <line x1="-20" y1="0" x2="20" y2="0" stroke="#F43F5E" strokeWidth="1.8" />
            <line x1="0" y1="-20" x2="0" y2="20" stroke="#F43F5E" strokeWidth="1.8" />
            <circle cx="0" cy="0" r="4" fill="#FEF08A" />
          </g>
        </g>
      );

    case 'harmony':
      return (
        <g>
          {/* Golden Harp Lyre Cuff & Resonant Strings */}
          <path d="M16,98 C34,94 46,112 46,140 C46,168 34,186 16,182" fill="none" stroke="#FDE047" strokeWidth="3.5" />
          <line x1="20" y1="112" x2="42" y2="112" stroke="#FBCFE8" strokeWidth="1.5" />
          <line x1="20" y1="126" x2="44" y2="126" stroke="#FEF08A" strokeWidth="1.5" />
          <line x1="20" y1="140" x2="45" y2="140" stroke="#5EEAD4" strokeWidth="1.5" />
          <line x1="20" y1="154" x2="44" y2="154" stroke="#FEF08A" strokeWidth="1.5" />
          <line x1="20" y1="168" x2="42" y2="168" stroke="#FBCFE8" strokeWidth="1.5" />
          {/* Glowing Infinity (∞) Wave on dorsum */}
          <path
            d="M71,138 C71,128 82,128 86,138 C90,148 101,148 101,138 C101,128 90,128 86,138 C82,148 71,148 71,138 Z"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="3.2"
          />
        </g>
      );

    case 'tribute':
      return (
        <g>
          {/* Imperial Crimson Silk Cuff + Golden Cloud Trim */}
          <rect x="14" y="100" width="34" height="80" rx="8" fill="#B91C1C" stroke="#FEF08A" strokeWidth="2.8" />
          <circle cx="31" cy="122" r="6" fill="none" stroke="#FACC15" strokeWidth="2" />
          <circle cx="31" cy="140" r="6" fill="#FACC15" />
          <circle cx="31" cy="158" r="6" fill="none" stroke="#FACC15" strokeWidth="2" />
          {/* Golden Yuanbao Treasure Ingot on dorsum */}
          <g transform="translate(86, 138)">
            <path
              d="M-18,2 Q-12,16 0,16 Q12,16 18,2 L12,-4 Q0,2 -12,-4 Z"
              fill="#FACC15"
              stroke="#78350F"
              strokeWidth="2"
            />
            <ellipse cx="0" cy="-4" rx="9" ry="6" fill="#FEF08A" stroke="#92400E" strokeWidth="1.6" />
          </g>
        </g>
      );

    case 'contraband':
      return (
        <g>
          {/* Writhing Bioluminescent Kraken Tentacles with Suction Cups! */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '36px 104px' }}>
            <path
              d="M12,104 C20,76 48,66 64,84 C74,94 60,104 52,96"
              fill="none"
              stroke="#14B8A6"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="28" cy="84" r="3" fill="#FB923C" />
            <circle cx="42" cy="78" r="3" fill="#FB923C" />
            <circle cx="56" cy="84" r="2.8" fill="#FB923C" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '36px 176px', animationDelay: '-1.1s' }}>
            <path
              d="M12,176 C22,204 50,214 68,196 C78,186 64,176 56,184"
              fill="none"
              stroke="#0D9488"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="30" cy="196" r="3" fill="#FB923C" />
            <circle cx="46" cy="200" r="3" fill="#FB923C" />
          </g>
          {/* Golden Corsair Anchor Emblem */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="-12" r="4" fill="none" stroke="#FB923C" strokeWidth="2.4" />
            <line x1="0" y1="-8" x2="0" y2="14" stroke="#FB923C" strokeWidth="2.8" />
            <line x1="-10" y1="-2" x2="10" y2="-2" stroke="#FB923C" strokeWidth="2.4" />
            <path d="M-13,6 Q0,20 13,6" fill="none" stroke="#34D399" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'blessed':
      return (
        <g>
          {/* Layered Luminous Feathered Seraphim Wings fluttering gracefully from wrist! */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 104px' }}>
            <path
              d="M44,106 C30,72 8,54 2,34 C22,44 42,60 56,88 Z"
              fill="#FFF1F2"
              stroke="#F472B6"
              strokeWidth="2"
            />
            <path
              d="M48,112 C28,88 12,78 4,62 C26,68 46,80 60,100 Z"
              fill="#FBCFE8"
              stroke="#FDE047"
              strokeWidth="1.6"
            />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 176px', animationDelay: '-0.9s' }}>
            <path
              d="M44,174 C30,208 8,226 2,246 C22,236 42,220 56,192 Z"
              fill="#FFF1F2"
              stroke="#F472B6"
              strokeWidth="2"
            />
            <path
              d="M48,168 C28,192 12,202 4,218 C26,212 46,200 60,180 Z"
              fill="#FBCFE8"
              stroke="#FDE047"
              strokeWidth="1.6"
            />
          </g>
          {/* Golden Halo Ring + Sacred 8-point Star on dorsum */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="17" fill="none" stroke="#FDE047" strokeWidth="2.2" />
            <path
              d="M0,-15 L4,-4 L15,0 L4,4 L0,15 L-4,4 L-15,0 L-4,-4 Z"
              fill="#FEF08A"
              stroke="#DB2777"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'doomsday_dice':
      return (
        <g>
          {/* Floating 3D Cosmic D6 Die & Eldritch Staring Eye */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '34px 104px' }}>
            <rect
              x="14"
              y="84"
              width="34"
              height="34"
              rx="6"
              fill="#1E1B4B"
              stroke="#818CF8"
              strokeWidth="2.4"
              transform="rotate(-12 31 101)"
            />
            <circle cx="24" cy="94" r="2.6" fill="#F43F5E" />
            <circle cx="38" cy="94" r="2.6" fill="#F43F5E" />
            <circle cx="24" cy="102" r="2.6" fill="#C7D2FE" />
            <circle cx="38" cy="102" r="2.6" fill="#C7D2FE" />
            <circle cx="24" cy="110" r="2.6" fill="#F43F5E" />
            <circle cx="38" cy="110" r="2.6" fill="#F43F5E" />
          </g>
          {/* Eldritch Crimson-Indigo Eye on back of hand */}
          <g transform="translate(86, 138)">
            <path d="M-20,0 Q0,-17 20,0 Q0,17 -20,0 Z" fill="#0F0C29" stroke="#818CF8" strokeWidth="2.4" />
            <circle cx="0" cy="0" r="8" fill="#F43F5E" />
            <ellipse cx="0" cy="0" rx="2.5" ry="7" fill="#050312" />
            <circle cx="-2.5" cy="-2.5" r="2" fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'exorcist':
      return (
        <g>
          {/* Blazing Archangel Wings */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 106px' }}>
            <path d="M46,108 C28,74 10,56 4,38 C28,48 48,66 60,92 Z" fill="#FEF9C3" stroke="#38BDF8" strokeWidth="2" />
          </g>
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 174px', animationDelay: '-0.8s' }}>
            <path d="M46,172 C28,206 10,224 4,242 C28,232 48,214 60,188 Z" fill="#FEF9C3" stroke="#38BDF8" strokeWidth="2" />
          </g>
          {/* Radiant Templar Purifying Cross */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="17" fill="#082F49" stroke="#FEF08A" strokeWidth="2.4" />
            <path d="M-4,-14 L4,-14 L4,-4 L14,-4 L14,4 L4,4 L4,14 L-4,14 L-4,4 L-14,4 L-14,-4 L-4,-4 Z" fill="#FEF08A" />
            <circle cx="0" cy="0" r="3.2" fill="#38BDF8" />
          </g>
        </g>
      );

    case 'archfiend':
      return (
        <g>
          {/* Swept Demon-King Curved Obsidian Horns on wrist */}
          <path d="M46,104 C28,78 14,68 4,48 C22,58 40,70 58,94 Z" fill="#1E050E" stroke="#FB7185" strokeWidth="2.2" />
          <path d="M46,176 C28,202 14,212 4,232 C22,222 40,210 58,186 Z" fill="#1E050E" stroke="#FB7185" strokeWidth="2.2" />
          {/* Blazing Hellfire Crown Pentagram */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#140208" stroke="#FBBF24" strokeWidth="2.2" />
            <polygon
              points="0,-14 9,12 -13,-4 13,-4 -9,12"
              fill="none"
              stroke="#FB7185"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="3.5" fill="#FDE047" />
          </g>
        </g>
      );

    case 'sovereign':
      return (
        <g>
          {/* Imperial 5-point Sovereign Crown cuff */}
          <path
            d="M16,100 L30,78 L36,98 L48,84 L52,104 L52,176 L48,196 L36,182 L30,202 L16,180 Z"
            fill="#FBBF24"
            stroke="#78350F"
            strokeWidth="2.2"
          />
          <circle cx="34" cy="140" r="7" fill="#22D3EE" stroke="#FEF08A" strokeWidth="2" />
          {/* Glowing Omega (Ω) Crest on back of hand */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="18" fill="#0F172A" stroke="#FBBF24" strokeWidth="2.6" />
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill="#FEF08A"
              fontSize="19"
              fontWeight="900"
              fontFamily="serif"
            >
              Ω
            </text>
          </g>
        </g>
      );

    case 'aegis':
      return (
        <g>
          {/* Winged Paladin Shield Cuff */}
          <path
            d="M18,104 L46,92 L54,140 L46,188 L18,176 Z"
            fill="#0E7490"
            stroke="#67E8F9"
            strokeWidth="2.2"
          />
          <g transform="translate(86, 138)">
            <path
              d="M0,-18 L15,-11 L13,6 L0,18 L-13,6 L-15,-11 Z"
              fill="#082F49"
              stroke="#67E8F9"
              strokeWidth="2.4"
            />
            <path d="M0,-11 L0,11 M-8,-2 L8,-2" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'bloodfury':
      return (
        <g>
          {/* Serrated Crimson Thorn Cuff */}
          <path
            d="M16,102 L34,82 L44,104 L54,90 L52,190 L44,176 L34,198 L16,178 Z"
            fill="#881337"
            stroke="#FDA4AF"
            strokeWidth="2"
          />
          {/* Glowing Blood-Drop Heart Crest */}
          <g transform="translate(86, 138)">
            <circle cx="0" cy="0" r="17" fill="#1F040A" stroke="#E11D48" strokeWidth="2.4" />
            <path
              d="M0,-12 C6,-3 10,2 10,6 C10,11 5.5,14 0,14 C-5.5,14 -10,11 -10,6 C-10,2 -6,-3 0,-12 Z"
              fill="#E11D48"
              stroke="#FDA4AF"
              strokeWidth="1.6"
            />
            <circle cx="-2.5" cy="4" r="2.2" fill="#FFE4E6" />
          </g>
        </g>
      );

    case 'four_horsemen':
      return (
        <g>
          {/* Steel-bone armored vambrace plates */}
          <path
            d="M16,98 L48,88 L56,108 L56,172 L48,192 L16,182 Z"
            fill="#1E293B"
            stroke="#CBD5E1"
            strokeWidth="2.2"
          />
          <path d="M24,112 L48,106 M24,168 L48,174" stroke="#DC2626" strokeWidth="2.6" strokeLinecap="round" />
          {/* Glowing Apocalyptic L-Crest on dorsal gauntlet */}
          <g transform="translate(86, 138)">
            <rect
              x="-16"
              y="-16"
              width="32"
              height="32"
              rx="6"
              fill="#0B1120"
              stroke="#CBD5E1"
              strokeWidth="2.2"
            />
            <path
              d="M-7,-10 L-7,9 L9,9"
              fill="none"
              stroke="#EF4444"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="-7" cy="-10" r="2.4" fill="#F8FAFC" />
            <circle cx="-7" cy="9" r="2.4" fill="#F8FAFC" />
            <circle cx="9" cy="9" r="2.4" fill="#F8FAFC" />
          </g>
        </g>
      );

    case 'beast_tamer':
      return (
        <g>
          {/* Primal Spirit Totem Crest + Glowing Paw Emblem */}
          <g className="deity-ornament-flutter" style={{ transformOrigin: '42px 140px' }}>
            <path
              d="M16,112 C32,96 54,100 66,116"
              fill="none"
              stroke="#A3E635"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M16,168 C32,184 54,180 66,164"
              fill="none"
              stroke="#FACC15"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
          <g transform="translate(86, 139)">
            <circle cx="0" cy="4" r="9" fill="#1A2E05" stroke="#A3E635" strokeWidth="2.2" />
            <circle cx="-9" cy="-9" r="3.4" fill="#A3E635" />
            <circle cx="0" cy="-13" r="3.6" fill="#FACC15" />
            <circle cx="9" cy="-9" r="3.4" fill="#A3E635" />
            <circle cx="0" cy="4" r="4" fill="#ECFCCB" />
          </g>
        </g>
      );
  }
}

interface FingerConfig {
  id: string;
  pivotX: number;
  pivotY: number;
  delay: string;
  bodyPath: string;
  highlightPath: string;
  knucklePath: string;
  nailPath: string;
  ringX?: number;
  ringY?: number;
}

/**
 * Anatomically sculpted side-gripping 4 fingers (Index, Middle, Ring, Pinky)
 * adapting silhouette to each Deity's archetype (slender grace, armored plate, razor claws, etc.)
 */
function getFingerConfigs(archetype: HandArchetype): FingerConfig[] {
  const isClaw = archetype === 'demon_claw' || archetype === 'abyssal_tentacle';
  const isPrism = archetype === 'crystal_prism';

  if (isClaw) {
    return [
      {
        id: 'index',
        pivotX: 112,
        pivotY: 96,
        delay: '0s',
        bodyPath: 'M108,85 C132,78 158,82 178,94 C188,100 184,112 170,111 C152,107 132,108 110,111 Z',
        highlightPath: 'M116,90 C138,85 158,88 172,96',
        knucklePath: 'M140,84 L138,107 M162,88 L159,108',
        nailPath: 'M172,91 L202,106 L170,110 Z',
      },
      {
        id: 'middle',
        pivotX: 116,
        pivotY: 124,
        delay: '-0.48s',
        bodyPath: 'M112,113 C138,108 166,112 186,124 C196,130 192,142 176,141 C156,138 136,138 114,140 Z',
        highlightPath: 'M120,118 C144,114 166,117 180,126',
        knucklePath: 'M146,113 L144,137 M170,117 L166,138',
        nailPath: 'M179,120 L209,136 L176,140 Z',
      },
      {
        id: 'ring',
        pivotX: 114,
        pivotY: 152,
        delay: '-0.96s',
        bodyPath: 'M110,141 C134,138 160,142 178,153 C188,159 183,170 168,169 C150,166 132,166 112,167 Z',
        highlightPath: 'M118,146 C140,144 160,147 172,155',
        knucklePath: 'M142,142 L140,164 M164,146 L160,166',
        nailPath: 'M171,149 L200,165 L168,168 Z',
        ringX: 132,
        ringY: 154,
      },
      {
        id: 'pinky',
        pivotX: 108,
        pivotY: 178,
        delay: '-1.44s',
        bodyPath: 'M104,168 C126,166 146,170 162,180 C170,186 165,196 152,195 C136,192 120,191 104,191 Z',
        highlightPath: 'M112,173 C130,172 146,175 156,182',
        knucklePath: 'M132,170 L130,190',
        nailPath: 'M156,177 L184,193 L152,194 Z',
      },
    ];
  }

  if (isPrism) {
    return [
      {
        id: 'index',
        pivotX: 112,
        pivotY: 96,
        delay: '0s',
        bodyPath: 'M110,86 L152,82 L182,94 L180,108 L148,108 L110,109 Z',
        highlightPath: 'M114,91 L150,87 L176,97',
        knucklePath: 'M148,83 L146,108 M168,89 L166,108',
        nailPath: 'M176,92 L196,99 L176,108 Z',
      },
      {
        id: 'middle',
        pivotX: 116,
        pivotY: 124,
        delay: '-0.48s',
        bodyPath: 'M114,114 L158,111 L190,123 L187,138 L154,138 L114,138 Z',
        highlightPath: 'M118,119 L156,116 L184,126',
        knucklePath: 'M154,112 L152,138 M174,117 L172,138',
        nailPath: 'M184,121 L204,129 L183,138 Z',
      },
      {
        id: 'ring',
        pivotX: 114,
        pivotY: 152,
        delay: '-0.96s',
        bodyPath: 'M112,142 L152,140 L182,152 L179,166 L148,166 L112,165 Z',
        highlightPath: 'M116,147 L150,145 L176,155',
        knucklePath: 'M148,141 L146,166 M168,146 L166,166',
        nailPath: 'M176,150 L195,158 L175,166 Z',
        ringX: 134,
        ringY: 153,
      },
      {
        id: 'pinky',
        pivotX: 108,
        pivotY: 178,
        delay: '-1.44s',
        bodyPath: 'M106,169 L140,168 L166,179 L163,192 L136,192 L106,190 Z',
        highlightPath: 'M110,174 L138,173 L160,182',
        knucklePath: 'M138,169 L136,192',
        nailPath: 'M160,177 L178,185 L159,192 Z',
      },
    ];
  }

  // Sculpted Realistic Human / Armored Gauntlet / Steampunk / Living Bark Anatomy
  return [
    {
      id: 'index',
      pivotX: 112,
      pivotY: 96,
      delay: '0s',
      bodyPath: 'M108,86 C132,81 160,84 180,92 C191,97 190,111 176,112 C156,112 132,110 110,111 Z',
      highlightPath: 'M116,91 C138,87 160,89 176,96',
      knucklePath: 'M142,85 Q145,98 141,110 M165,88 Q168,99 164,111',
      nailPath: 'M173,93 C182,94 188,99 186,106 C181,108 175,107 172,104 Z',
    },
    {
      id: 'middle',
      pivotX: 116,
      pivotY: 124,
      delay: '-0.48s',
      bodyPath: 'M112,114 C138,110 168,113 189,121 C200,126 199,141 184,142 C162,142 136,140 114,140 Z',
      highlightPath: 'M120,119 C144,116 168,118 184,125',
      knucklePath: 'M148,114 Q151,127 147,140 M172,117 Q175,129 171,141',
      nailPath: 'M181,122 C191,123 197,128 195,136 C189,138 183,137 180,133 Z',
    },
    {
      id: 'ring',
      pivotX: 114,
      pivotY: 152,
      delay: '-0.96s',
      bodyPath: 'M110,142 C134,139 162,142 180,150 C191,155 190,169 176,170 C154,170 132,167 112,167 Z',
      highlightPath: 'M118,147 C140,145 162,147 176,154',
      knucklePath: 'M144,142 Q147,155 143,167 M166,146 Q169,157 165,169',
      nailPath: 'M173,151 C182,152 188,157 186,164 C180,166 175,165 172,162 Z',
      ringX: 132,
      ringY: 154,
    },
    {
      id: 'pinky',
      pivotX: 108,
      pivotY: 178,
      delay: '-1.44s',
      bodyPath: 'M104,169 C126,167 148,170 164,178 C174,183 173,195 160,196 C142,196 122,193 104,192 Z',
      highlightPath: 'M112,174 C130,173 148,175 160,181',
      knucklePath: 'M134,170 Q137,181 133,193',
      nailPath: 'M157,179 C165,180 170,184 168,191 C163,192 158,192 156,189 Z',
    },
  ];
}

/**
 * High-Detail Layered Vector SVG Deity Hand (anatomical side-embracing silhouette with
 * individually articulated 60fps animated fingers, opposable thumb, realistic shading,
 * and bespoke per-Deity ornaments). Export name preserved for seamless imports.
 */
export const DeityPixelHandSvg: React.FC<{
  traitId: TraitId;
  side: 'left' | 'right';
  className?: string;
  animated?: boolean;
}> = React.memo(({ traitId, side, className = 'w-40 h-52', animated = true }) => {
  const uid = useId().replace(/:/g, '');
  const deity = DEITIES[traitId];
  const spec = DEITY_HAND_SPECS[traitId];
  const fingers = getFingerConfigs(spec.archetype);
  const isClaw = spec.archetype === 'demon_claw' || spec.archetype === 'abyssal_tentacle';
  const isArmored =
    spec.archetype === 'armored_gauntlet' || spec.archetype === 'clockwork_mech';

  const skinGradId = `dh-skin-${uid}`;
  const fingerGradId = `dh-fgr-${uid}`;
  const auraGradId = `dh-aura-${uid}`;
  const cuffGradId = `dh-cuff-${uid}`;

  return (
    <svg
      viewBox="0 0 214 268"
      className={className}
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
      aria-label={`Bàn tay ${side === 'left' ? 'trái' : 'phải'} của ${deity.name}`}
    >
      <defs>
        <linearGradient id={skinGradId} x1="0%" y1="12%" x2="95%" y2="88%">
          <stop offset="0%" stopColor={spec.skinLight} />
          <stop offset="48%" stopColor={spec.skinMid} />
          <stop offset="100%" stopColor={spec.skinDark} />
        </linearGradient>
        <linearGradient id={fingerGradId} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor={spec.skinLight} />
          <stop offset="55%" stopColor={spec.skinMid} />
          <stop offset="100%" stopColor={spec.skinDark} />
        </linearGradient>
        <linearGradient id={cuffGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={spec.cuffSecondary} />
          <stop offset="55%" stopColor={spec.cuffPrimary} />
          <stop offset="100%" stopColor={spec.outline} />
        </linearGradient>
        <radialGradient id={auraGradId} cx="46%" cy="50%" r="52%">
          <stop offset="0%" stopColor={spec.auraColor} stopOpacity="0.62" />
          <stop offset="55%" stopColor={spec.auraColor} stopOpacity="0.18" />
          <stop offset="100%" stopColor={spec.auraColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Layer 1: Breathing Ambient Divine Aura */}
      <ellipse
        cx="94"
        cy="138"
        rx="88"
        ry="104"
        fill={`url(#${auraGradId})`}
        className={animated ? 'deity-aura-breathe' : undefined}
        style={animated ? { transformOrigin: '94px 138px' } : undefined}
      />

      {/* Layer 2: Opposable Thumb (articulated independently at top-inner grip) */}
      <g
        className={animated ? 'deity-thumb-anim' : undefined}
        style={animated ? { transformOrigin: '84px 92px' } : undefined}
      >
        {/* Cast shadow of thumb gripping the bezel */}
        <path
          d="M74,88 C94,64 122,42 150,42 C164,42 168,55 156,64 C138,74 118,84 96,100 Z"
          fill="#000000"
          opacity="0.38"
          transform="translate(2, 6)"
        />
        <path
          d="M72,88 C92,62 120,38 148,38 C162,38 166,52 154,62 C136,72 116,84 94,98 Z"
          fill={`url(#${fingerGradId})`}
          stroke={spec.outline}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Thumb highlight ridge & joint */}
        <path
          d="M84,82 C104,61 124,45 144,44"
          fill="none"
          stroke={spec.skinLight}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M118,56 Q125,65 123,74"
          fill="none"
          stroke={spec.outline}
          strokeWidth="1.8"
          opacity="0.55"
        />
        {/* Sculpted Thumbnail / Claw */}
        {isClaw ? (
          <path
            d="M148,39 L178,34 L154,58 Z"
            fill={spec.nailColor}
            stroke={spec.outline}
            strokeWidth="2"
          />
        ) : (
          <path
            d="M142,41 C152,40 160,44 159,53 C153,56 146,55 142,51 Z"
            fill={spec.nailColor}
            stroke={spec.nailGlow}
            strokeWidth="1.3"
          />
        )}
      </g>

      {/* Layer 3: Sculpted Forearm, Wrist & Anatomical Back-of-Hand (Dorsum) */}
      <g>
        {/* Deep drop-shadow under forearm & palm */}
        <path
          d="M4,108 L46,100 C66,86 92,82 116,86 C126,102 126,174 114,192 C92,198 66,192 46,180 L4,174 Z"
          fill="#000000"
          opacity="0.45"
          transform="translate(4, 7)"
        />

        {/* Forearm base */}
        <path
          d="M2,106 L52,98 L56,180 L2,174 Z"
          fill={`url(#${cuffGradId})`}
          stroke={spec.outline}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />

        {/* Anatomical Hand Dorsum / Metacarpals */}
        <path
          d="M46,98 C66,84 94,81 116,85 C124,96 126,120 126,138 C126,158 122,180 112,192 C92,197 66,192 46,180 C41,158 41,120 46,98 Z"
          fill={`url(#${skinGradId})`}
          stroke={spec.outline}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />

        {/* Realistic Dorsal Tendons & Specular Rim Lighting */}
        <path
          d="M54,106 C74,95 96,93 114,96"
          fill="none"
          stroke={spec.skinLight}
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M58,124 C78,121 98,121 118,124"
          fill="none"
          stroke={spec.veinColor}
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M58,152 C78,154 98,154 116,153"
          fill="none"
          stroke={spec.veinColor}
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M54,174 C76,181 96,182 110,180"
          fill="none"
          stroke={spec.outline}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.5"
        />

        {/* Armored Knuckle Plate Bridge (for gauntlets & clockwork) */}
        {isArmored && (
          <path
            d="M104,88 L119,92 L122,182 L104,187 L109,138 Z"
            fill={spec.trimGold}
            stroke={spec.outline}
            strokeWidth="2"
            opacity="0.88"
          />
        )}

        {/* Sculpted Knuckle Mounds */}
        {[98, 126, 154, 180].map((ky, i) => (
          <ellipse
            key={i}
            cx={i === 1 ? 116 : i === 3 ? 108 : 113}
            cy={ky}
            rx="6"
            ry="7.5"
            fill={spec.skinLight}
            stroke={spec.outline}
            strokeWidth="1.6"
            opacity="0.72"
          />
        ))}
      </g>

      {/* Layer 4: Bespoke Per-Deity Wrist Cuff & Dorsal Signature Artwork */}
      {renderDeitySignature(traitId, spec)}

      {/* Layer 5: 4 Individually Articulated Gripping Fingers (60fps staggered flex!) */}
      {fingers.map((f) => (
        <g
          key={f.id}
          className={animated ? 'deity-finger-anim' : undefined}
          style={
            animated
              ? {
                  transformOrigin: `${f.pivotX}px ${f.pivotY}px`,
                  animationDelay: f.delay,
                }
              : undefined
          }
        >
          {/* Contact shadow cast onto the slot machine cabinet bezel */}
          <path
            d={f.bodyPath}
            fill="#000000"
            opacity="0.42"
            transform="translate(3, 6)"
          />
          {/* Finger body */}
          <path
            d={f.bodyPath}
            fill={`url(#${fingerGradId})`}
            stroke={spec.outline}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Top specular highlight along finger length */}
          <path
            d={f.highlightPath}
            fill="none"
            stroke={spec.skinLight}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.78"
          />
          {/* Anatomical knuckle creases / armor plate joints */}
          <path
            d={f.knucklePath}
            fill="none"
            stroke={isArmored ? spec.trimGold : spec.outline}
            strokeWidth={isArmored ? '2.2' : '1.8'}
            strokeLinecap="round"
            opacity={isArmored ? '0.9' : '0.52'}
          />
          {/* Royal Ring / Band on Ring Finger when applicable */}
          {spec.hasRing && f.ringX !== undefined && f.ringY !== undefined && (
            <g>
              <rect
                x={f.ringX - 4}
                y={f.ringY - 11}
                width="8"
                height="22"
                rx="3"
                fill={spec.trimGold}
                stroke={spec.outline}
                strokeWidth="1.6"
              />
              <circle
                cx={f.ringX}
                cy={f.ringY}
                r="4.2"
                fill={spec.ringColor || spec.trimGold}
                stroke="#FFFFFF"
                strokeWidth="1"
              />
            </g>
          )}
          {/* Sculpted Fingernail / Razor Talon / Crystal Tip */}
          <path
            d={f.nailPath}
            fill={spec.nailColor}
            stroke={isClaw ? spec.outline : spec.nailGlow}
            strokeWidth={isClaw ? '2' : '1.3'}
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
});

DeityPixelHandSvg.displayName = 'DeityPixelHandSvg';

function getIdleClass(motion: DeityHandMotion, side: 'left' | 'right'): string {
  const dir = side === 'left' ? 'l' : 'r';
  switch (motion) {
    case 'float':
      return `deity-hand-idle-float-${dir}`;
    case 'grip':
      return `deity-hand-idle-grip-${dir}`;
    case 'clockwork':
      return `deity-hand-idle-clockwork-${dir}`;
    case 'eldritch':
      return `deity-hand-idle-eldritch-${dir}`;
    case 'flame':
      return `deity-hand-idle-flame-${dir}`;
    case 'harmonic':
      return `deity-hand-idle-harmonic-${dir}`;
  }
}

interface DeityHandsOverlayProps {
  traitId: TraitId;
  surgeSeq: number;
  emergeKey: string;
}

/**
 * Renders the 2 LARGE, detailed, articulated vector SVG hands of the featured Deity
 * emerging from the left and right shadows to embrace the slot machine cabinet from both sides
 * at a smooth 60fps! Positioned symmetrically on the upper-mid left & right flanks so they
 * hug the cabinet bezel dramatically without ever covering reels or colliding with the lever.
 */
export const DeityHandsOverlay: React.FC<DeityHandsOverlayProps> = React.memo(({
  traitId,
  surgeSeq,
  emergeKey,
}) => {
  const deity = DEITIES[traitId];
  const leftIdle = getIdleClass(deity.handMotion, 'left');
  const rightIdle = getIdleClass(deity.handMotion, 'right');

  return (
    <>
      {/* LEFT DEITY HAND — Large articulated hand embracing the left flank of the slot machine */}
      <div
        key={`emerge-l-${emergeKey}`}
        aria-hidden="true"
        className="pointer-events-none absolute top-[17%] sm:top-[15%] -left-[64px] sm:-left-[80px] xl:-left-[90px] z-30 select-none deity-hand-emerge-l"
      >
        <div
          key={surgeSeq > 0 ? `surge-l-${surgeSeq}` : 'idle-l'}
          className={surgeSeq > 0 ? 'deity-hand-surge-l' : ''}
        >
          <div className={`relative ${leftIdle}`}>
            <DeityPixelHandSvg
              traitId={traitId}
              side="left"
              className="relative w-[124px] h-[156px] sm:w-[158px] sm:h-[198px] xl:w-[178px] xl:h-[222px] drop-shadow-[0_14px_20px_rgba(0,0,0,0.88)]"
            />
          </div>
        </div>
      </div>

      {/* RIGHT DEITY HAND — Large symmetrical hand embracing the right flank above the lever */}
      <div
        key={`emerge-r-${emergeKey}`}
        aria-hidden="true"
        className="pointer-events-none absolute top-[17%] sm:top-[15%] -right-[64px] sm:-right-[80px] xl:-right-[90px] z-30 select-none deity-hand-emerge-r"
      >
        <div
          key={surgeSeq > 0 ? `surge-r-${surgeSeq}` : 'idle-r'}
          className={surgeSeq > 0 ? 'deity-hand-surge-r' : ''}
        >
          <div className={`relative ${rightIdle}`}>
            <DeityPixelHandSvg
              traitId={traitId}
              side="right"
              className="relative w-[124px] h-[156px] sm:w-[158px] sm:h-[198px] xl:w-[178px] xl:h-[222px] drop-shadow-[0_14px_20px_rgba(0,0,0,0.88)]"
            />
          </div>
        </div>
      </div>
    </>
  );
});
DeityHandsOverlay.displayName = 'DeityHandsOverlay';

/** Dual-hand side-embrace showcase used inside the Deity Codex modal (static by default for 60fps scrolling) */
export const DeityHandsPairPreview: React.FC<{
  traitId: TraitId;
  unlocked?: boolean;
  animated?: boolean;
}> = React.memo(({ traitId, unlocked = true, animated = false }) => {
  const deity = DEITIES[traitId];
  const leftIdle = animated ? getIdleClass(deity.handMotion, 'left') : '';
  const rightIdle = animated ? getIdleClass(deity.handMotion, 'right') : '';

  return (
    <div
      className={`relative flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 overflow-hidden shrink-0 ${
        animated ? '' : 'deity-preview-static'
      } ${
        unlocked
          ? 'border-white/15 bg-[#070B13]'
          : 'border-slate-800 bg-[#06090F]'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${deity.accentHex}66, transparent 74%)`,
        }}
      />
      <div className={leftIdle}>
        <DeityPixelHandSvg
          traitId={traitId}
          side="left"
          animated={animated}
          className={`w-14 h-[70px] ${unlocked ? '' : 'opacity-85'}`}
        />
      </div>
      <div className={rightIdle}>
        <DeityPixelHandSvg
          traitId={traitId}
          side="right"
          animated={animated}
          className={`w-14 h-[70px] ${unlocked ? '' : 'opacity-85'}`}
        />
      </div>
    </div>
  );
});
DeityHandsPairPreview.displayName = 'DeityHandsPairPreview';

