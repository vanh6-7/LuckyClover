import React from 'react';
import { AugmentTier, SymbolId, TraitId } from '../types/game';

interface SymbolIconProps {
  symbolId: SymbolId;
  className?: string;
}

/**
 * Crisp 16x16 pixel-art SVG sprites inspired by CloverPit + subtle cyberpunk neon rim highlights.
 * Uses shapeRendering="crispEdges" so every pixel stays razor sharp at any scale.
 */
export const SymbolSvg: React.FC<SymbolIconProps> = React.memo(({
  symbolId,
  className = 'w-10 h-10',
}) => {
  switch (symbolId) {
    case 'lemon':
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Chanh Vàng"
        >
          {/* Crisp dark pixel outline + neon rim */}
          <rect x="9" y="1" width="4" height="1" fill="#0B2E1B" />
          <rect x="8" y="2" width="1" height="2" fill="#0B2E1B" />
          <rect x="13" y="2" width="1" height="2" fill="#0B2E1B" />
          {/* Leaf */}
          <rect x="9" y="2" width="3" height="1" fill="#4ADE80" />
          <rect x="10" y="3" width="3" height="1" fill="#16A34A" />
          <rect x="9" y="3" width="1" height="1" fill="#15803D" />
          {/* Lemon body outline */}
          <rect x="6" y="3" width="4" height="1" fill="#451A03" />
          <rect x="4" y="4" width="2" height="1" fill="#451A03" />
          <rect x="11" y="4" width="2" height="1" fill="#451A03" />
          <rect x="3" y="5" width="1" height="2" fill="#451A03" />
          <rect x="13" y="5" width="1" height="4" fill="#451A03" />
          <rect x="2" y="7" width="1" height="4" fill="#451A03" />
          <rect x="12" y="9" width="1" height="2" fill="#451A03" />
          <rect x="1" y="11" width="2" height="2" fill="#451A03" />
          <rect x="3" y="13" width="6" height="1" fill="#451A03" />
          <rect x="9" y="12" width="2" height="1" fill="#451A03" />
          <rect x="11" y="11" width="1" height="1" fill="#451A03" />
          {/* Lemon fill */}
          <rect x="6" y="4" width="5" height="1" fill="#FEF08A" />
          <rect x="4" y="5" width="9" height="2" fill="#FACC15" />
          <rect x="3" y="7" width="10" height="2" fill="#FACC15" />
          <rect x="3" y="9" width="9" height="2" fill="#EAB308" />
          <rect x="3" y="11" width="8" height="1" fill="#CA8A04" />
          <rect x="4" y="12" width="5" height="1" fill="#CA8A04" />
          {/* Pixel specular shine */}
          <rect x="5" y="5" width="3" height="1" fill="#FEF9C3" />
          <rect x="4" y="6" width="2" height="1" fill="#FEF9C3" />
          <rect x="4" y="7" width="1" height="2" fill="#FEF08A" />
          {/* Pixel dither shade */}
          <rect x="10" y="8" width="2" height="1" fill="#CA8A04" />
          <rect x="9" y="10" width="2" height="1" fill="#A16207" />
          <rect x="2" y="11" width="1" height="1" fill="#EAB308" />
        </svg>
      );

    case 'cherry':
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Anh Đào"
        >
          {/* Stems */}
          <rect x="8" y="1" width="2" height="1" fill="#14532D" />
          <rect x="7" y="2" width="1" height="2" fill="#22C55E" />
          <rect x="9" y="2" width="1" height="3" fill="#16A34A" />
          <rect x="6" y="4" width="1" height="2" fill="#22C55E" />
          <rect x="5" y="6" width="1" height="2" fill="#16A34A" />
          <rect x="10" y="5" width="1" height="3" fill="#15803D" />
          {/* Leaf */}
          <rect x="10" y="1" width="3" height="1" fill="#4ADE80" />
          <rect x="10" y="2" width="4" height="1" fill="#22C55E" />
          <rect x="11" y="3" width="2" height="1" fill="#15803D" />
          {/* Left cherry outline */}
          <rect x="3" y="8" width="4" height="1" fill="#4C0519" />
          <rect x="2" y="9" width="1" height="4" fill="#4C0519" />
          <rect x="7" y="9" width="1" height="4" fill="#4C0519" />
          <rect x="3" y="13" width="4" height="1" fill="#4C0519" />
          {/* Left cherry body */}
          <rect x="3" y="9" width="4" height="4" fill="#E11D48" />
          <rect x="3" y="9" width="2" height="1" fill="#FB7185" />
          <rect x="3" y="10" width="1" height="1" fill="#FFE4E6" />
          <rect x="5" y="12" width="2" height="1" fill="#9F1239" />
          {/* Right cherry outline */}
          <rect x="9" y="8" width="4" height="1" fill="#4C0519" />
          <rect x="8" y="9" width="1" height="4" fill="#4C0519" />
          <rect x="13" y="9" width="1" height="4" fill="#4C0519" />
          <rect x="9" y="13" width="4" height="1" fill="#4C0519" />
          {/* Right cherry body */}
          <rect x="9" y="9" width="4" height="4" fill="#F43F5E" />
          <rect x="9" y="9" width="2" height="1" fill="#FDA4AF" />
          <rect x="9" y="10" width="1" height="1" fill="#FFF1F2" />
          <rect x="11" y="12" width="2" height="1" fill="#9F1239" />
          <rect x="12" y="11" width="1" height="1" fill="#BE123C" />
        </svg>
      );

    case 'clover':
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Cỏ 4 Lá"
        >
          {/* Dark pixel silhouette */}
          <rect x="6" y="1" width="4" height="1" fill="#052E16" />
          <rect x="5" y="2" width="6" height="4" fill="#052E16" />
          <rect x="1" y="5" width="14" height="5" fill="#052E16" />
          <rect x="5" y="9" width="6" height="4" fill="#052E16" />
          <rect x="6" y="13" width="4" height="1" fill="#052E16" />
          {/* Stem */}
          <rect x="7" y="13" width="1" height="2" fill="#15803D" />
          <rect x="5" y="14" width="2" height="1" fill="#22C55E" />
          {/* Top leaf */}
          <rect x="6" y="2" width="4" height="4" fill="#22C55E" />
          <rect x="6" y="2" width="2" height="2" fill="#86EFAC" />
          {/* Left leaf */}
          <rect x="2" y="6" width="4" height="3" fill="#16A34A" />
          <rect x="2" y="6" width="2" height="1" fill="#4ADE80" />
          {/* Right leaf */}
          <rect x="10" y="6" width="4" height="3" fill="#22C55E" />
          <rect x="11" y="6" width="2" height="1" fill="#86EFAC" />
          {/* Bottom leaf */}
          <rect x="6" y="9" width="4" height="4" fill="#16A34A" />
          <rect x="7" y="11" width="2" height="2" fill="#15803D" />
          {/* Center glowing cyberpunk core */}
          <rect x="6" y="6" width="4" height="3" fill="#15803D" />
          <rect x="7" y="7" width="2" height="1" fill="#FEF08A" />
        </svg>
      );

    case 'bell':
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Chuông Vàng"
        >
          {/* Top ring */}
          <rect x="7" y="1" width="2" height="1" fill="#451A03" />
          <rect x="6" y="2" width="4" height="1" fill="#FDE047" />
          {/* Bell silhouette */}
          <rect x="5" y="3" width="6" height="1" fill="#451A03" />
          <rect x="4" y="4" width="8" height="2" fill="#451A03" />
          <rect x="3" y="6" width="10" height="4" fill="#451A03" />
          <rect x="2" y="10" width="12" height="3" fill="#451A03" />
          {/* Inner brass body */}
          <rect x="6" y="3" width="4" height="1" fill="#F59E0B" />
          <rect x="5" y="4" width="6" height="2" fill="#FBBF24" />
          <rect x="4" y="6" width="8" height="4" fill="#F59E0B" />
          <rect x="3" y="10" width="10" height="2" fill="#D97706" />
          {/* Highlights */}
          <rect x="5" y="4" width="2" height="2" fill="#FEF08A" />
          <rect x="4" y="6" width="2" height="3" fill="#FDE047" />
          <rect x="3" y="10" width="10" height="1" fill="#FBBF24" />
          {/* Deep shade */}
          <rect x="10" y="6" width="2" height="4" fill="#B45309" />
          <rect x="11" y="10" width="2" height="2" fill="#92400E" />
          {/* Clapper */}
          <rect x="6" y="13" width="4" height="1" fill="#78350F" />
          <rect x="7" y="13" width="2" height="2" fill="#FBBF24" />
          <rect x="6" y="14" width="1" height="1" fill="#451A03" />
          <rect x="9" y="14" width="1" height="1" fill="#451A03" />
        </svg>
      );

    case 'diamond':
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Kim Cương"
        >
          {/* Dark cyber-navy outline */}
          <rect x="4" y="2" width="8" height="1" fill="#082F49" />
          <rect x="3" y="3" width="10" height="2" fill="#082F49" />
          <rect x="1" y="5" width="14" height="2" fill="#082F49" />
          <rect x="2" y="7" width="12" height="2" fill="#082F49" />
          <rect x="4" y="9" width="8" height="2" fill="#082F49" />
          <rect x="6" y="11" width="4" height="2" fill="#082F49" />
          <rect x="7" y="13" width="2" height="2" fill="#082F49" />
          {/* Top crown facets */}
          <rect x="4" y="3" width="8" height="2" fill="#38BDF8" />
          <rect x="5" y="3" width="4" height="2" fill="#BAE6FD" />
          <rect x="6" y="3" width="2" height="1" fill="#F0F9FF" />
          {/* Middle neon belt */}
          <rect x="2" y="5" width="12" height="2" fill="#22D3EE" />
          <rect x="3" y="5" width="4" height="2" fill="#E0F2FE" />
          <rect x="10" y="5" width="4" height="2" fill="#0284C7" />
          {/* Lower pavilion */}
          <rect x="3" y="7" width="10" height="2" fill="#0EA5E9" />
          <rect x="5" y="7" width="4" height="2" fill="#67E8F9" />
          <rect x="5" y="9" width="6" height="2" fill="#0284C7" />
          <rect x="6" y="9" width="2" height="2" fill="#38BDF8" />
          <rect x="7" y="11" width="2" height="2" fill="#0369A1" />
        </svg>
      );

    case 'chest':
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Rương Báu"
        >
          {/* Outer frame */}
          <rect x="2" y="3" width="12" height="1" fill="#291202" />
          <rect x="1" y="4" width="14" height="9" fill="#291202" />
          <rect x="2" y="13" width="12" height="1" fill="#291202" />
          {/* Golden upper rim & lid */}
          <rect x="2" y="4" width="12" height="3" fill="#B45309" />
          <rect x="3" y="4" width="10" height="1" fill="#F59E0B" />
          {/* Gold vertical bands */}
          <rect x="2" y="4" width="2" height="9" fill="#FBBF24" />
          <rect x="12" y="4" width="2" height="9" fill="#F59E0B" />
          {/* Lower wood */}
          <rect x="4" y="8" width="8" height="5" fill="#92400E" />
          <rect x="4" y="11" width="8" height="2" fill="#78350F" />
          {/* Center gold belt */}
          <rect x="2" y="7" width="12" height="2" fill="#FACC15" />
          <rect x="2" y="7" width="12" height="1" fill="#FEF08A" />
          {/* Glowing latch */}
          <rect x="6" y="6" width="4" height="4" fill="#451A03" />
          <rect x="7" y="7" width="2" height="2" fill="#FEF08A" />
          <rect x="7" y="8" width="2" height="1" fill="#22D3EE" />
          {/* Shine pixels */}
          <rect x="2" y="4" width="1" height="2" fill="#FEF9C3" />
          <rect x="13" y="4" width="1" height="2" fill="#FDE047" />
        </svg>
      );

    case 'seven':
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Số 7 Đỏ"
        >
          {/* Neon-gold / dark-crimson outer silhouette */}
          <rect x="2" y="1" width="12" height="1" fill="#450A0A" />
          <rect x="1" y="2" width="14" height="4" fill="#450A0A" />
          <rect x="8" y="6" width="5" height="2" fill="#450A0A" />
          <rect x="7" y="8" width="5" height="2" fill="#450A0A" />
          <rect x="6" y="10" width="5" height="2" fill="#450A0A" />
          <rect x="5" y="12" width="5" height="2" fill="#450A0A" />
          <rect x="4" y="14" width="5" height="1" fill="#450A0A" />
          {/* Bold gold rim + fiery red core */}
          <rect x="2" y="2" width="12" height="3" fill="#EF4444" />
          <rect x="2" y="2" width="12" height="1" fill="#FDE047" />
          <rect x="3" y="3" width="10" height="1" fill="#FCA5A5" />
          <rect x="9" y="5" width="3" height="2" fill="#EF4444" />
          <rect x="8" y="7" width="3" height="2" fill="#DC2626" />
          <rect x="7" y="9" width="3" height="2" fill="#EF4444" />
          <rect x="6" y="11" width="3" height="2" fill="#DC2626" />
          <rect x="5" y="13" width="3" height="1" fill="#B91C1C" />
          {/* Hot neon highlight edge */}
          <rect x="9" y="5" width="1" height="2" fill="#FDE047" />
          <rect x="8" y="7" width="1" height="2" fill="#FDE047" />
          <rect x="7" y="9" width="1" height="2" fill="#FBBF24" />
          <rect x="6" y="11" width="1" height="2" fill="#FBBF24" />
        </svg>
      );

    case 'six':
      return (
        <svg
          viewBox="0 0 16 16"
          className={className}
          shapeRendering="crispEdges"
          aria-label="Số 6 Nguyền Rủa"
        >
          {/* Glitchy dark-crimson backdrop */}
          <rect x="2" y="1" width="12" height="14" fill="#1F0510" />
          <rect x="1" y="2" width="14" height="12" fill="#1F0510" />
          {/* Neon crimson border pixels */}
          <rect x="2" y="1" width="12" height="1" fill="#F43F5E" />
          <rect x="2" y="14" width="12" height="1" fill="#F43F5E" />
          <rect x="1" y="2" width="1" height="12" fill="#BE123C" />
          <rect x="14" y="2" width="1" height="12" fill="#BE123C" />
          {/* Pixel "6" glyph */}
          <rect x="6" y="3" width="5" height="2" fill="#FB7185" />
          <rect x="5" y="4" width="2" height="2" fill="#F43F5E" />
          <rect x="4" y="6" width="2" height="6" fill="#E11D48" />
          <rect x="5" y="7" width="6" height="2" fill="#F43F5E" />
          <rect x="10" y="8" width="2" height="4" fill="#E11D48" />
          <rect x="5" y="11" width="6" height="2" fill="#BE123C" />
          {/* Inner dark eye */}
          <rect x="6" y="9" width="4" height="2" fill="#1F0510" />
          {/* Glitch cyan pixel artifact */}
          <rect x="11" y="3" width="1" height="1" fill="#22D3EE" />
          <rect x="3" y="12" width="1" height="1" fill="#22D3EE" />
        </svg>
      );
  }
});
SymbolSvg.displayName = 'SymbolSvg';

/** Pixel-art Phi Coin icon (Φ) matching CloverPit reference boards */
export const CoinPhiIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg
    viewBox="0 0 12 12"
    className={className}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="5" y="1" width="2" height="10" fill="#FACC15" />
    <rect x="3" y="3" width="6" height="1" fill="#FDE047" />
    <rect x="3" y="8" width="6" height="1" fill="#EAB308" />
    <rect x="2" y="4" width="1" height="4" fill="#FACC15" />
    <rect x="9" y="4" width="1" height="4" fill="#CA8A04" />
  </svg>
);

/** Pixel-art Dice icon matching the reference SYMBOLS board */
export const PixelDiceIcon: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5',
}) => (
  <svg
    viewBox="0 0 12 12"
    className={className}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="8" height="8" fill="#EA580C" />
    <rect x="2" y="2" width="8" height="1" fill="#FB923C" />
    <rect x="2" y="9" width="8" height="1" fill="#9A3412" />
    <rect x="4" y="4" width="1" height="1" fill="#1C0A00" />
    <rect x="7" y="4" width="1" height="1" fill="#1C0A00" />
    <rect x="5" y="6" width="2" height="1" fill="#1C0A00" />
    <rect x="4" y="7" width="1" height="1" fill="#1C0A00" />
    <rect x="7" y="7" width="1" height="1" fill="#1C0A00" />
  </svg>
);

const DIE_PIPS: Record<number, ReadonlyArray<readonly [number, number]>> = {
  1: [[7, 7]],
  2: [
    [4, 4],
    [10, 10],
  ],
  3: [
    [4, 4],
    [7, 7],
    [10, 10],
  ],
  4: [
    [4, 4],
    [10, 4],
    [4, 10],
    [10, 10],
  ],
  5: [
    [4, 4],
    [10, 4],
    [7, 7],
    [4, 10],
    [10, 10],
  ],
  6: [
    [4, 3],
    [10, 3],
    [4, 7],
    [10, 7],
    [4, 11],
    [10, 11],
  ],
};

/** Large, crisp 16x16 pixel-art D6 cube face with selectable 1-6 pips for Doomsday Dice */
export const PixelDieFaceSvg: React.FC<{
  face: number;
  className?: string;
  isMaxSix?: boolean;
  isRolling?: boolean;
}> = React.memo(({ face, className = 'h-12 w-12', isMaxSix = false, isRolling = false }) => {
  const clamped = Math.max(1, Math.min(6, Math.round(face)));
  const pips = DIE_PIPS[clamped] ?? DIE_PIPS[1];

  const outerBorder = isRolling ? '#1E1B4B' : isMaxSix ? '#451A03' : '#1E1B4B';
  const topBevel = isRolling ? '#A5B4FC' : isMaxSix ? '#FEF08A' : '#C7D2FE';
  const bodyFill = isRolling ? '#4338CA' : isMaxSix ? '#F59E0B' : '#4F46E5';
  const bottomShade = isRolling ? '#312E81' : isMaxSix ? '#B45309' : '#312E81';
  const innerFace = isRolling ? '#EEF2FF' : isMaxSix ? '#FFFBEB' : '#F8FAFC';
  const pipColor = isRolling ? '#312E81' : isMaxSix ? '#B91C1C' : '#0F172A';
  const pipGlow = isRolling ? '#6366F1' : isMaxSix ? '#F59E0B' : '#4338CA';

  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-label={`Xúc xắc mặt ${clamped}`}
    >
      {/* Crisp pixel outer outline */}
      <rect x="2" y="1" width="12" height="1" fill={outerBorder} />
      <rect x="1" y="2" width="1" height="12" fill={outerBorder} />
      <rect x="14" y="2" width="1" height="12" fill={outerBorder} />
      <rect x="2" y="14" width="12" height="1" fill={outerBorder} />
      {/* 3D beveled frame */}
      <rect x="2" y="2" width="12" height="12" fill={bodyFill} />
      <rect x="2" y="2" width="12" height="1" fill={topBevel} />
      <rect x="2" y="2" width="1" height="12" fill={topBevel} />
      <rect x="2" y="13" width="12" height="1" fill={bottomShade} />
      <rect x="13" y="2" width="1" height="12" fill={bottomShade} />
      {/* High-contrast cream/ivory die face */}
      <rect x="3" y="3" width="10" height="10" fill={innerFace} />
      <rect x="3" y="3" width="10" height="1" fill="#FFFFFF" />
      <rect x="3" y="12" width="10" height="1" fill="#CBD5E1" />
      {/* 2x2 crisp pips */}
      {pips.map(([px, py], idx) => (
        <g key={idx}>
          <rect x={px} y={py} width="2" height="2" fill={pipColor} />
          <rect x={px} y={py} width="1" height="1" fill={pipGlow} />
        </g>
      ))}
    </svg>
  );
});
PixelDieFaceSvg.displayName = 'PixelDieFaceSvg';

export const TraitIcon: React.FC<{ traitId: TraitId; className?: string }> = ({
  traitId,
  className = 'w-4 h-4',
}) => {
  switch (traitId) {
    case 'orchard':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20V11" strokeLinecap="round" />
          <path d="M12 11C12 6 17 4 20 5C20 9 17 13 12 11Z" fill="currentColor" fillOpacity="0.25" />
          <path d="M12 13C12 8 7 6 4 7C4 11 7 15 12 13Z" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );
    case 'gilded':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 18L5 8L10 12L12 5L14 12L19 8L21 18H3Z" fill="currentColor" fillOpacity="0.25" strokeLinejoin="round" />
        </svg>
      );
    case 'geometer':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12,3 21,19 3,19" fill="currentColor" fillOpacity="0.2" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="2.2" />
        </svg>
      );
    case 'fortune':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fillOpacity="0.2" />
          <circle cx="9" cy="9" r="1.2" fill="currentColor" />
          <circle cx="15" cy="15" r="1.2" fill="currentColor" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'clockwork':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="7" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 8V12L15 14" strokeLinecap="round" />
          <path d="M12 2V5M12 19V22M2 12H5M19 12H22" strokeLinecap="round" />
        </svg>
      );
    case 'tycoon':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 7V17M9.5 10C9.5 8.8 10.6 8 12 8C13.4 8 14.5 8.8 14.5 10C14.5 11.4 13 11.8 12 12C11 12.2 9.5 12.6 9.5 14C9.5 15.2 10.6 16 12 16C13.4 16 14.5 15.2 14.5 14" strokeLinecap="round" />
        </svg>
      );
    case 'cursed':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3C7.5 3 4 6.5 4 11C4 15.5 7 19 12 21C17 19 20 15.5 20 11C20 6.5 16.5 3 12 3Z" fill="currentColor" fillOpacity="0.22" />
          <path d="M9 11L12 8L15 11L12 16L9 11Z" fill="currentColor" />
        </svg>
      );
    case 'hex666':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.18" />
          <path d="M15 7.5C11.5 7.5 8.5 10 8.5 13.5C8.5 16 10.2 17.5 12.2 17.5C14.2 17.5 15.5 16.1 15.5 14.3C15.5 12.6 14.1 11.4 12.2 11.4C10.8 11.4 9.5 12 8.7 13" strokeLinecap="round" />
        </svg>
      );
    case 'scholar':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6C7 5 10 5.5 12 7C14 5.5 17 5 20 6V18C17 17 14 17.5 12 19C10 17.5 7 17 4 18V6Z" fill="currentColor" fillOpacity="0.2" strokeLinejoin="round" />
          <path d="M12 7V19" />
        </svg>
      );
    case 'alchemist':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 3H15M10 3V8.5L5.5 17.5C4.8 18.8 5.7 20.5 7.2 20.5H16.8C18.3 20.5 19.2 18.8 18.5 17.5L14 8.5V3" fill="currentColor" fillOpacity="0.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ambush':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="7" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 2V6M12 18V22M2 12H6M18 12H22" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      );
    case 'harmony':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="9" cy="12" r="5" fill="currentColor" fillOpacity="0.18" />
          <circle cx="15" cy="12" r="5" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 'tribute':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="8" width="18" height="12" rx="2" fill="currentColor" fillOpacity="0.2" />
          <path d="M3 12H21M12 8V20" />
          <path d="M8 8C8 5.5 10.5 5 12 8C13.5 5 16 5.5 16 8" strokeLinecap="round" />
        </svg>
      );
    case 'contraband':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3V19M5 13C5 17 8 20 12 20C16 20 19 17 19 13" strokeLinecap="round" />
          <circle cx="12" cy="5.5" r="2.2" fill="currentColor" fillOpacity="0.25" />
          <path d="M8 9H16" strokeLinecap="round" />
        </svg>
      );
    case 'blessed':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2.5L14.4 9.6L21.5 12L14.4 14.4L12 21.5L9.6 14.4L2.5 12L9.6 9.6L12 2.5Z" fill="currentColor" fillOpacity="0.25" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'doomsday_dice':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="currentColor" fillOpacity="0.22" />
          <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" />
          <circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" />
          <circle cx="8.5" cy="12" r="1.3" fill="currentColor" />
          <circle cx="15.5" cy="12" r="1.3" fill="currentColor" />
          <circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" />
          <circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" />
        </svg>
      );
    case 'aegis':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M12 3L4.5 6.2V12.2C4.5 16.8 7.8 20.1 12 21.5C16.2 20.1 19.5 16.8 19.5 12.2V6.2L12 3Z"
            fill="currentColor"
            fillOpacity="0.24"
            strokeLinejoin="round"
          />
          <path d="M12 7.5V16.5M8.5 11.5H15.5" strokeLinecap="round" />
        </svg>
      );
    case 'bloodfury':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M12 3C12 3 6 10.2 6 14.5C6 18 8.7 21 12 21C15.3 21 18 18 18 14.5C18 10.2 12 3 12 3Z"
            fill="currentColor"
            fillOpacity="0.28"
            strokeLinejoin="round"
          />
          <path d="M10 14.5L12 11.5L14 14.5L12 17.5Z" fill="currentColor" />
        </svg>
      );
    case 'four_horsemen':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M7 20H18L16.8 14.2C17.8 12.2 18.2 9.4 16.5 6.8L14.5 4L12.5 5.6C10.5 5.4 8.2 6.6 6.8 8.6L5.5 11.4L8.5 12.2L10.4 10.4C10.2 12.6 8.4 14.4 7 16.5V20Z"
            fill="currentColor"
            fillOpacity="0.26"
            strokeLinejoin="round"
          />
          <circle cx="11.2" cy="8.2" r="1" fill="currentColor" />
          <path d="M5.5 20H19.5" strokeLinecap="round" />
        </svg>
      );
    case 'beast_tamer':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="7.2" cy="8.5" r="2" fill="currentColor" fillOpacity="0.28" />
          <circle cx="12" cy="6.2" r="2.1" fill="currentColor" fillOpacity="0.28" />
          <circle cx="16.8" cy="8.5" r="2" fill="currentColor" fillOpacity="0.28" />
          <path
            d="M7.5 14.2C7.5 12.1 9.5 10.8 12 10.8C14.5 10.8 16.5 12.1 16.5 14.2C16.5 16.8 15 19.2 12 19.2C9 19.2 7.5 16.8 7.5 14.2Z"
            fill="currentColor"
            fillOpacity="0.28"
          />
        </svg>
      );
    case 'exorcist':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 3V21M6 9H18" strokeLinecap="round" />
          <circle cx="12" cy="9" r="3.5" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );
    case 'archfiend':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 4L8 10L12 7L16 10L19 4L18 15C18 18.5 15.3 21 12 21C8.7 21 6 18.5 6 15L5 4Z" fill="currentColor" fillOpacity="0.25" strokeLinejoin="round" />
          <circle cx="9.5" cy="14" r="1" fill="currentColor" />
          <circle cx="14.5" cy="14" r="1" fill="currentColor" />
        </svg>
      );
    case 'sovereign':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2.5 17L5 7L9.5 11.5L12 4L14.5 11.5L19 7L21.5 17H2.5Z" fill="currentColor" fillOpacity="0.3" strokeLinejoin="round" />
          <path d="M4 20H20" strokeLinecap="round" />
        </svg>
      );
  }
};

/** Bespoke geometric Hex/Crystal core emblem for Silver, Gold, and Prismatic Augments */
export const AugmentCoreIcon: React.FC<{
  tier: AugmentTier;
  className?: string;
}> = React.memo(({ tier, className = 'h-7 w-7' }) => {
  if (tier === 'prismatic') {
    return (
      <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
        <polygon
          points="14,1.5 25,8 25,20 14,26.5 3,20 3,8"
          fill="#0B1628"
          stroke="#38BDF8"
          strokeWidth="1.6"
        />
        <polygon
          points="14,4.5 21.5,14 14,23.5 6.5,14"
          fill="#22D3EE"
          fillOpacity="0.28"
          stroke="#E879F9"
          strokeWidth="1.4"
        />
        <polygon
          points="14,8.5 18.5,14 14,19.5 9.5,14"
          fill="#F0ABFC"
          fillOpacity="0.7"
        />
        <circle cx="14" cy="14" r="2.2" fill="#FFFFFF" />
      </svg>
    );
  }
  if (tier === 'gold') {
    return (
      <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
        <polygon
          points="14,2 23.5,6.5 26,16.5 19.5,25 8.5,25 2,16.5 4.5,6.5"
          fill="#1E1405"
          stroke="#FBBF24"
          strokeWidth="1.6"
        />
        <circle cx="14" cy="14" r="6.5" fill="#F59E0B" fillOpacity="0.25" stroke="#FDE047" strokeWidth="1.4" />
        <polygon points="14,9 18,14 14,19 10,14" fill="#FDE047" />
        <circle cx="14" cy="14" r="1.8" fill="#FFFBEB" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <polygon
        points="14,2.5 24,8.5 24,19.5 14,25.5 4,19.5 4,8.5"
        fill="#0F172A"
        stroke="#94A3B8"
        strokeWidth="1.6"
      />
      <polygon
        points="14,6.5 20,10.5 20,17.5 14,21.5 8,17.5 8,10.5"
        fill="#64748B"
        fillOpacity="0.3"
        stroke="#E2E8F0"
        strokeWidth="1.2"
      />
      <circle cx="14" cy="14" r="2.5" fill="#E2E8F0" />
    </svg>
  );
});
AugmentCoreIcon.displayName = 'AugmentCoreIcon';

/** Progressive Tier Chest icon for Tribute (Hòm Phúc Lộc) tiers */
export const TributeChestIcon: React.FC<{
  accentHex: string;
  tierIndex: number;
  unlocked?: boolean;
  className?: string;
}> = React.memo(({ accentHex, tierIndex, unlocked = true, className = 'h-6 w-6' }) => {
  const crown = tierIndex >= 5;
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={unlocked ? undefined : { opacity: 0.55 }}
      aria-hidden="true"
    >
      {crown && (
        <path
          d="M7 6.5L9 3.5L12 5.5L15 3.5L17 6.5Z"
          fill={accentHex}
        />
      )}
      <rect
        x="3.5"
        y="7.5"
        width="17"
        height="12.5"
        rx="2.5"
        fill="#11161E"
        stroke={accentHex}
        strokeWidth="1.6"
      />
      <path d="M3.5 12H20.5" stroke={accentHex} strokeWidth="1.6" />
      <rect x="10.2" y="10" width="3.6" height="4.2" rx="1" fill={accentHex} />
      {tierIndex >= 3 && (
        <circle cx="12" cy="12.1" r="0.9" fill="#090D14" />
      )}
    </svg>
  );
});
TributeChestIcon.displayName = 'TributeChestIcon';

