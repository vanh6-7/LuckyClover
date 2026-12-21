import React, { useEffect, useRef } from 'react';
import { DeityDef, PatternCoord } from '../types/game';

export type FxBurstIntensity =
  | 'normal'
  | 'big'
  | 'jackpot'
  | '666'
  | 'reversed666'
  | 'deity';

export type DeityParticleStyle =
  | DeityDef['animationStyle']
  | 'doomsday_neutral'
  | 'dragon_fire'
  | 'dragon_ice'
  | 'dragon_water'
  | 'dragon_tidal';

export interface FxBurstLayer {
  cells: PatternCoord[];
  intensity: FxBurstIntensity;
  deityStyle?: DeityParticleStyle;
  accentHex?: string;
}

export interface FxFloatingText {
  /** Normalized grid x position in [0..1] across the 5-column reel grid */
  nx: number;
  /** Normalized grid y position in [0..1] across the 3-row reel grid */
  ny: number;
  text: string;
  color: string;
  strokeColor?: string;
  size?: 'sm' | 'md' | 'lg';
  delayMs?: number;
}

export interface FxBurstEvent {
  seq: number;
  cells: PatternCoord[];
  intensity: FxBurstIntensity;
  deityStyle?: DeityParticleStyle;
  accentHex?: string;
  layers?: FxBurstLayer[];
  floatingTexts?: FxFloatingText[];
}

interface SpinFxCanvasProps {
  burst: FxBurstEvent | null;
}

type ParticleKind =
  | 'coin'
  | 'star'
  | 'spark'
  | 'heart'
  | 'leaf'
  | 'ingot'
  | 'prism'
  | 'die'
  | 'cross'
  | 'crown'
  | 'note'
  | 'flame'
  | 'orb'
  | 'slash'
  | 'bolt'
  | 'gear'
  | 'cannon'
  | 'pixel_ember'
  | 'pixel_frost'
  | 'pixel_drop';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  kind: ParticleKind;
  color: string;
  outline: string;
  phase: number;
  spinSpeed: number;
  swayAmp?: number;
  luminous?: boolean;
}

interface FloatingTextParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
  strokeColor: string;
  fontSize: number;
}

const COIN_COLORS = ['#FDE047', '#FBBF24', '#F59E0B'];
const STAR_COLORS = ['#F43F9E', '#FDE047', '#22D3EE', '#FFFFFF', '#FB7185'];
const CURSE_COLORS = ['#F43F5E', '#EF4444', '#FB7185', '#991B1B'];
const PURIFY_COLORS = ['#34D399', '#22D3EE', '#FDE047', '#A7F3D0'];
const HEART_COLORS = ['#F472B6', '#FB7185', '#FDA4AF', '#FEF08A'];
const LEAF_COLORS = ['#4ADE80', '#22C55E', '#F472B6', '#A7F3D0'];
const PRISM_COLORS = ['#38BDF8', '#E0F2FE', '#60A5FA', '#BAE6FD'];
const DICE_COLORS = ['#818CF8', '#6366F1', '#F43F5E', '#C7D2FE'];
const FLAME_COLORS = ['#EF4444', '#FB923C', '#F43F5E', '#FDE047'];
const ALCHEMY_COLORS = ['#A855F7', '#E879F9', '#34D399', '#F5D0FE'];
const HARMONY_COLORS = ['#2DD4BF', '#F472B6', '#FEF08A', '#67E8F9'];
const DRAGON_FIRE_COLORS = ['#FEF08A', '#F97316', '#EF4444', '#FB7185'];
const DRAGON_ICE_COLORS = ['#FFFFFF', '#E0F2FE', '#67E8F9', '#38BDF8'];
const DRAGON_WATER_COLORS = ['#F0F9FF', '#BAE6FD', '#38BDF8', '#0EA5E9'];

function drawPixelCoin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  const spinW = Math.max(0.22, Math.abs(Math.cos(phase)));
  const w = Math.max(2, Math.round(size * spinW));
  const h = Math.max(4, Math.round(size));
  const px = Math.round(x - w / 2);
  const py = Math.round(y - h / 2);

  ctx.fillStyle = '#18100A';
  ctx.fillRect(px - 1, py - 1, w + 2, h + 2);
  ctx.fillStyle = color;
  ctx.fillRect(px, py, w, h);

  if (w >= 4) {
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(
      px + 1,
      py + 1,
      Math.max(1, Math.floor(w * 0.35)),
      Math.max(2, Math.floor(h * 0.4)),
    );
  }
  if (w >= 6 && h >= 8) {
    ctx.fillStyle = '#92400E';
    ctx.fillRect(Math.round(x - 0.5), py + 2, 1, h - 4);
  }
}

function drawPixelStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const s = Math.max(2, Math.round(size / 3));
  const cx = Math.round(x);
  const cy = Math.round(y);

  ctx.fillStyle = '#0B0F17';
  ctx.fillRect(cx - s * 2 - 1, cy - s / 2 - 1, s * 4 + 2, s + 2);
  ctx.fillRect(cx - s / 2 - 1, cy - s * 2 - 1, s + 2, s * 4 + 2);

  ctx.fillStyle = color;
  ctx.fillRect(cx - s * 2, cy - Math.floor(s / 2), s * 4, s);
  ctx.fillRect(cx - Math.floor(s / 2), cy - s * 2, s, s * 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - Math.floor(s / 2), cy - Math.floor(s / 2), s, s);
}

/** Crisp radiant glowing Heart particle for Seraphiel! */
function drawHeartParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  const pulse = 1 + Math.sin(phase) * 0.12;
  const r = size * 0.58 * pulse;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.35);
  ctx.bezierCurveTo(-r * 0.15, -r * 0.35, -r * 1.15, -r * 0.28, -r * 1.15, r * 0.32);
  ctx.bezierCurveTo(-r * 1.15, r * 0.85, -r * 0.35, r * 1.25, 0, r * 1.55);
  ctx.bezierCurveTo(r * 0.35, r * 1.25, r * 1.15, r * 0.85, r * 1.15, r * 0.32);
  ctx.bezierCurveTo(r * 1.15, -r * 0.28, r * 0.15, -r * 0.35, 0, r * 0.35);
  ctx.closePath();
  ctx.translate(0, -r * 0.65);

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#3B0722';
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();

  // Bright top-left heart glint
  ctx.fillStyle = '#FFF1F2';
  ctx.beginPath();
  ctx.arc(-r * 0.48, r * 0.2, Math.max(1.2, r * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeafParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(phase * 0.6);
  const r = size * 0.52;
  ctx.fillStyle = '#052E16';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.2 + 1, r * 0.65 + 1, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.15, r * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#DCFCE7';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, 0);
  ctx.lineTo(r * 0.75, 0);
  ctx.stroke();
  ctx.restore();
}

function drawIngotParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(phase) * 0.25);
  const w = size * 1.25;
  const h = size * 0.65;
  ctx.fillStyle = '#451A03';
  ctx.beginPath();
  ctx.moveTo(-w * 0.55 - 1, -h * 0.35 - 1);
  ctx.lineTo(w * 0.55 + 1, -h * 0.35 - 1);
  ctx.lineTo(w * 0.35 + 1, h * 0.55 + 1);
  ctx.lineTo(-w * 0.35 - 1, h * 0.55 + 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.55, -h * 0.35);
  ctx.lineTo(w * 0.55, -h * 0.35);
  ctx.lineTo(w * 0.35, h * 0.55);
  ctx.lineTo(-w * 0.35, h * 0.55);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(-w * 0.24, -h * 0.45, w * 0.48, h * 0.28);
  ctx.restore();
}

function drawPrismParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(phase * 0.7);
  const r = size * 0.65;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.85, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.85, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

function drawDieParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(phase * 0.5);
  const s = Math.round(size * 0.95);
  ctx.fillStyle = '#0F0C29';
  ctx.fillRect(-s / 2 - 1, -s / 2 - 1, s + 2, s + 2);
  ctx.fillStyle = color;
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.strokeStyle = '#C7D2FE';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-s / 2, -s / 2, s, s);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-1.5, -1.5, 3, 3);
  ctx.restore();
}

function drawCrossParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const w = Math.max(2, Math.round(size * 0.28));
  const l = Math.max(6, Math.round(size * 0.95));
  const cx = Math.round(x);
  const cy = Math.round(y);
  ctx.fillStyle = '#082F49';
  ctx.fillRect(cx - w / 2 - 1, cy - l / 2 - 1, w + 2, l + 2);
  ctx.fillRect(cx - l / 2 - 1, cy - w / 2 - 1, l + 2, w + 2);
  ctx.fillStyle = color;
  ctx.fillRect(cx - w / 2, cy - l / 2, w, l);
  ctx.fillRect(cx - l / 2, cy - w / 2, l, w);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}

function drawCrownParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(phase) * 0.22);
  const s = size * 0.52;
  ctx.beginPath();
  ctx.moveTo(-s, s * 0.5);
  ctx.lineTo(-s, -s * 0.45);
  ctx.lineTo(-s * 0.4, s * 0.05);
  ctx.lineTo(0, -s * 0.75);
  ctx.lineTo(s * 0.4, s * 0.05);
  ctx.lineTo(s, -s * 0.45);
  ctx.lineTo(s, s * 0.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#78350F';
  ctx.stroke();
  ctx.restore();
}

function drawNoteParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(phase) * 0.2);
  const r = size * 0.28;
  ctx.fillStyle = color;
  ctx.strokeStyle = '#090D16';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-r * 0.6, r * 1.1, r, r * 0.75, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(r * 0.1, -r * 2.1, Math.max(2, r * 0.55), r * 3.1);
  ctx.beginPath();
  ctx.moveTo(r * 0.1, -r * 2.1);
  ctx.quadraticCurveTo(r * 2.2, -r * 1.5, r * 1.6, -r * 0.3);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}

function drawFlameParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  const flicker = 1 + Math.sin(phase) * 0.18;
  const r = size * 0.45 * flicker;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.4);
  ctx.quadraticCurveTo(r * 1.1, -r * 0.1, 0, r);
  ctx.quadraticCurveTo(-r * 1.1, -r * 0.1, 0, -r * 1.4);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, r * 0.25, r * 0.38, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fill();
  ctx.restore();
}

function drawOrbParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const r = size * 0.42;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, Math.max(1, r * 0.28), 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
}

function drawSlashParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.45 + (phase % 0.6));
  const l = size * 1.4;
  ctx.beginPath();
  ctx.moveTo(-l, 0);
  ctx.lineTo(0, -2.5);
  ctx.lineTo(l, 0);
  ctx.lineTo(0, 2.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawBoltParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const s = size * 0.55;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(s * 0.3, -s);
  ctx.lineTo(-s * 0.45, 0);
  ctx.lineTo(s * 0.1, 0);
  ctx.lineTo(-s * 0.35, s);
  ctx.lineTo(s * 0.5, -s * 0.12);
  ctx.lineTo(-s * 0.05, -s * 0.12);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

function drawPixelEmberParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const s = Math.max(2, Math.round(size * 0.42));
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.fillStyle = '#450A0A';
  ctx.fillRect(px - s - 1, py - s - 1, s * 2 + 2, s * 2 + 2);
  ctx.fillStyle = color;
  ctx.fillRect(px - s, py - s, s * 2, s * 2);
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(px - Math.floor(s / 2), py - Math.floor(s / 2), Math.max(2, s), Math.max(2, s));
}

function drawPixelFrostParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const u = Math.max(2, Math.round(size * 0.28));
  const cx = Math.round(x);
  const cy = Math.round(y);
  ctx.fillStyle = '#082F49';
  ctx.fillRect(cx - u * 2 - 1, cy - Math.floor(u / 2) - 1, u * 4 + 2, u + 2);
  ctx.fillRect(cx - Math.floor(u / 2) - 1, cy - u * 2 - 1, u + 2, u * 4 + 2);
  ctx.fillStyle = color;
  ctx.fillRect(cx - u * 2, cy - Math.floor(u / 2), u * 4, u);
  ctx.fillRect(cx - Math.floor(u / 2), cy - u * 2, u, u * 4);
  ctx.fillRect(cx - u, cy - u, u, u);
  ctx.fillRect(cx, cy, u, u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - Math.floor(u / 2), cy - Math.floor(u / 2), u, u);
}

function drawPixelDropParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const u = Math.max(2, Math.round(size * 0.28));
  const cx = Math.round(x);
  const cy = Math.round(y);
  ctx.fillStyle = '#0C4A6E';
  ctx.fillRect(cx - u - 1, cy - u * 2 - 1, u * 2 + 2, u * 4 + 2);
  ctx.fillStyle = color;
  ctx.fillRect(cx - Math.floor(u / 2), cy - u * 2, u, u);
  ctx.fillRect(cx - u, cy - u, u * 2, u * 2);
  ctx.fillRect(cx - u, cy + u, u * 2, u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - u + 1, cy - u + 1, Math.max(1, u - 1), Math.max(1, u - 1));
}

function pickDeityParticleVisual(
  style: DeityParticleStyle,
  index: number,
): { kind: ParticleKind; color: string; gravity: number; upBoost: number; swayAmp?: number } {
  switch (style) {
    case 'seraphiel_beam':
      return {
        kind: index % 4 === 3 ? 'star' : 'heart',
        color: HEART_COLORS[index % HEART_COLORS.length],
        gravity: 95,
        upBoost: 90,
        swayAmp: 22,
      };
    case 'vine_sprout':
      return {
        kind: index % 3 === 2 ? 'heart' : 'leaf',
        color: LEAF_COLORS[index % LEAF_COLORS.length],
        gravity: 130,
        upBoost: 75,
        swayAmp: 16,
      };
    case 'midas_column':
      return {
        kind: index % 2 === 0 ? 'ingot' : 'coin',
        color: COIN_COLORS[index % COIN_COLORS.length],
        gravity: 420,
        upBoost: 55,
      };
    case 'euclid_mirror':
    case 'thoth_ascend':
      return {
        kind: index % 3 === 2 ? 'star' : 'prism',
        color: PRISM_COLORS[index % PRISM_COLORS.length],
        gravity: 140,
        upBoost: 70,
      };
    case 'azathoth_dice':
    case 'doomsday_neutral':
      return {
        kind: index % 3 === 2 ? 'star' : 'die',
        color: DICE_COLORS[index % DICE_COLORS.length],
        gravity: 210,
        upBoost: 75,
      };
    case 'michaelis_purge':
      return {
        kind: index % 2 === 0 ? 'cross' : 'star',
        color: PURIFY_COLORS[index % PURIFY_COLORS.length],
        gravity: 90,
        upBoost: 95,
      };
    case 'imperator_crown':
      return {
        kind: index % 3 === 0 ? 'crown' : index % 3 === 1 ? 'coin' : 'star',
        color: index % 3 === 2 ? '#22D3EE' : COIN_COLORS[index % COIN_COLORS.length],
        gravity: 220,
        upBoost: 95,
      };
    case 'orpheus_encore':
      return {
        kind: index % 3 === 2 ? 'star' : 'note',
        color: HARMONY_COLORS[index % HARMONY_COLORS.length],
        gravity: 85,
        upBoost: 95,
        swayAmp: 18,
      };
    case 'baal_bloodfire':
    case 'abaddon_hex':
    case 'lucifer_inferno':
      return {
        kind: index % 3 === 2 ? 'star' : 'flame',
        color: FLAME_COLORS[index % FLAME_COLORS.length],
        gravity: -40,
        upBoost: 105,
        swayAmp: 14,
      };
    case 'hermes_transmute':
      return {
        kind: index % 3 === 2 ? 'star' : 'orb',
        color: ALCHEMY_COLORS[index % ALCHEMY_COLORS.length],
        gravity: 95,
        upBoost: 85,
        swayAmp: 15,
      };
    case 'nyx_slash':
      return {
        kind: index % 3 === 2 ? 'flame' : 'slash',
        color: index % 2 === 0 ? '#FB923C' : '#F43F5E',
        gravity: 160,
        upBoost: 55,
      };
    case 'tyche_lightning':
      return {
        kind: index % 2 === 0 ? 'bolt' : 'star',
        color: index % 2 === 0 ? '#C084FC' : '#FDE047',
        gravity: 150,
        upBoost: 75,
      };
    case 'caishen_shower':
    case 'plutus_dividend':
      return {
        kind: index % 2 === 0 ? 'ingot' : 'coin',
        color: COIN_COLORS[index % COIN_COLORS.length],
        gravity: 480,
        upBoost: 80,
      };
    case 'chronos_rewind':
      return {
        kind: index % 2 === 0 ? 'prism' : 'star',
        color: index % 2 === 0 ? '#FB923C' : '#FED7AA',
        gravity: 130,
        upBoost: 70,
      };
    case 'kraken_cannon':
      return {
        kind: index % 2 === 0 ? 'orb' : 'flame',
        color: index % 2 === 0 ? '#34D399' : '#FB923C',
        gravity: 200,
        upBoost: 85,
      };
    case 'aegis_bulwark':
      return {
        kind: index % 3 === 2 ? 'star' : 'prism',
        color: index % 2 === 0 ? '#06B6D4' : '#FEF08A',
        gravity: 110,
        upBoost: 88,
        swayAmp: 12,
      };
    case 'vaelor_bloodrage':
      return {
        kind: index % 2 === 0 ? 'slash' : 'flame',
        color: index % 2 === 0 ? '#E11D48' : '#FDA4AF',
        gravity: 80,
        upBoost: 100,
        swayAmp: 14,
      };
    case 'horsemen_charge':
      return {
        kind: index % 3 === 0 ? 'prism' : 'slash',
        color: index % 2 === 0 ? '#E2E8F0' : '#DC2626',
        gravity: 95,
        upBoost: 110,
        swayAmp: 10,
      };
    case 'beast_roar':
      return {
        kind: index % 3 === 0 ? 'star' : index % 2 === 0 ? 'leaf' : 'flame',
        color: index % 3 === 0 ? '#A3E635' : index % 2 === 0 ? '#4ADE80' : '#FACC15',
        gravity: 110,
        upBoost: 105,
        swayAmp: 18,
      };
    case 'dragon_fire':
      return {
        kind: index % 4 === 3 ? 'star' : 'pixel_ember',
        color: DRAGON_FIRE_COLORS[index % DRAGON_FIRE_COLORS.length],
        gravity: -85,
        upBoost: 130,
        swayAmp: 20,
      };
    case 'dragon_ice':
      return {
        kind: index % 3 === 2 ? 'star' : 'pixel_frost',
        color: DRAGON_ICE_COLORS[index % DRAGON_ICE_COLORS.length],
        gravity: 115,
        upBoost: 85,
        swayAmp: 14,
      };
    case 'dragon_water':
    case 'dragon_tidal':
      return {
        kind: index % 4 === 3 ? 'star' : 'pixel_drop',
        color: DRAGON_WATER_COLORS[index % DRAGON_WATER_COLORS.length],
        gravity: style === 'dragon_tidal' ? 240 : 280,
        upBoost: style === 'dragon_tidal' ? 120 : 105,
        swayAmp: 16,
      };
  }
}

export const SpinFxCanvas: React.FC<SpinFxCanvasProps> = React.memo(({ burst }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const textsRef = useRef<FloatingTextParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const canvasSizeRef = useRef({ cw: 600, ch: 340, dpr: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || 600;
      const ch = canvas.clientHeight || 340;
      canvasSizeRef.current = { cw, ch, dpr };
      const targetW = Math.max(1, Math.floor(cw * dpr));
      const targetH = Math.max(1, Math.floor(ch * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncSize);
      ro.observe(canvas);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, []);

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      const { cw, ch, dpr } = canvasSizeRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, cw, ch);

      const list = particlesRef.current;
      let writeIdx = 0;

      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.maxLife) continue;

        const sway = p.swayAmp ? Math.sin(p.phase * 1.4) * p.swayAmp * dt : 0;
        p.x += p.vx * dt + sway;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.985;
        p.phase += p.spinSpeed * dt;

        const progress = p.life / p.maxLife;
        const alpha = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;

        if (p.luminous && alpha >= 0.14) {
          ctx.globalAlpha = alpha * 0.24;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = alpha;
        switch (p.kind) {
          case 'coin':
            drawPixelCoin(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'star':
            drawPixelStar(ctx, p.x, p.y, p.size, p.color);
            break;
          case 'heart':
            drawHeartParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'leaf':
            drawLeafParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'ingot':
            drawIngotParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'prism':
            drawPrismParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'die':
            drawDieParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'cross':
            drawCrossParticle(ctx, p.x, p.y, p.size, p.color);
            break;
          case 'crown':
            drawCrownParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'note':
            drawNoteParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'flame':
            drawFlameParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'orb':
            drawOrbParticle(ctx, p.x, p.y, p.size, p.color);
            break;
          case 'slash':
            drawSlashParticle(ctx, p.x, p.y, p.size, p.phase, p.color);
            break;
          case 'bolt':
            drawBoltParticle(ctx, p.x, p.y, p.size, p.color);
            break;
          case 'pixel_ember':
            drawPixelEmberParticle(ctx, p.x, p.y, p.size, p.color);
            break;
          case 'pixel_frost':
            drawPixelFrostParticle(ctx, p.x, p.y, p.size, p.color);
            break;
          case 'pixel_drop':
            drawPixelDropParticle(ctx, p.x, p.y, p.size, p.color);
            break;
          default: {
            const s = Math.max(2, Math.round(p.size));
            ctx.fillStyle = p.outline;
            ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, s + 2, s + 2);
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
          }
        }

        list[writeIdx++] = p;
      }

      list.length = writeIdx;

      const texts = textsRef.current;
      let writeTextIdx = 0;
      for (let i = 0; i < texts.length; i++) {
        const ft = texts[i];
        ft.life += dt;
        if (ft.life < 0) {
          texts[writeTextIdx++] = ft;
          continue;
        }
        if (ft.life >= ft.maxLife) continue;

        ft.x += ft.vx * dt;
        ft.y += ft.vy * dt;
        ft.vy *= Math.pow(0.28, dt);

        const p = ft.life / ft.maxLife;
        const scale =
          p < 0.14
            ? 0.62 + (p / 0.14) * 0.54
            : p < 0.28
              ? 1.16 - ((p - 0.14) / 0.14) * 0.16
              : 1;
        const alpha =
          p > 0.72
            ? Math.max(0, 1 - (p - 0.72) / 0.28)
            : Math.min(1, p / 0.08);

        ctx.save();
        ctx.translate(Math.round(ft.x), Math.round(ft.y));
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha;
        ctx.font = `700 ${ft.fontSize}px 'Silkscreen', 'JetBrains Mono', monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(3.5, Math.round(ft.fontSize * 0.28));
        ctx.strokeStyle = ft.strokeColor;
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = '#05080F';
        ctx.fillText(ft.text, 1.5, 2);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();

        texts[writeTextIdx++] = ft;
      }
      texts.length = writeTextIdx;
      ctx.globalAlpha = 1;

      if (list.length > 0 || texts.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (!burst) return;
    const isReducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    const canvas = canvasRef.current;
    const cw = canvas?.clientWidth || 600;
    const ch = canvas?.clientHeight || 340;
    const list = particlesRef.current;

    const layers: FxBurstLayer[] =
      burst.layers && burst.layers.length > 0
        ? burst.layers
        : [
            {
              cells: burst.cells,
              intensity: burst.intensity,
              deityStyle: burst.deityStyle,
              accentHex: burst.accentHex,
            },
          ];

    const densityScale = isReducedMotion ? 0.55 : 1;

    for (const layer of layers) {
      const origins =
        layer.cells.length > 0
          ? layer.cells.map((c) => ({
              x: ((c.col + 0.5) / 5) * cw,
              y: ((c.row + 0.5) / 3) * ch,
            }))
          : [{ x: cw * 0.5, y: ch * 0.5 }];

      const baseCount =
        layer.intensity === 'jackpot'
          ? 86
          : layer.intensity === 'big'
            ? 44
            : layer.intensity === 'reversed666'
              ? 56
              : layer.intensity === '666'
                ? 42
                : layer.intensity === 'deity'
                  ? Math.max(24, Math.min(44, origins.length * 11))
                  : 20;

      const totalCount = Math.max(8, Math.round(baseCount * densityScale));

      for (let i = 0; i < totalCount; i++) {
        const origin = origins[i % origins.length];
        const angle =
          layer.intensity === 'deity'
            ? -Math.PI / 2 + (Math.random() - 0.5) * 3.2
            : -Math.PI / 2 + (Math.random() - 0.5) * 2.5;

        const speed =
          layer.intensity === 'jackpot'
            ? 160 + Math.random() * 290
            : layer.intensity === 'big'
              ? 130 + Math.random() * 230
              : layer.intensity === 'deity'
                ? 85 + Math.random() * 175
                : 95 + Math.random() * 190;

        let kind: ParticleKind = 'coin';
        let color = COIN_COLORS[i % COIN_COLORS.length];
        let gravity = 560;
        let upBoost = 40;
        let swayAmp: number | undefined;

        if (layer.intensity === 'deity' && layer.deityStyle) {
          const vis = pickDeityParticleVisual(layer.deityStyle, i);
          kind = vis.kind;
          color = vis.color;
          gravity = vis.gravity;
          upBoost = vis.upBoost;
          swayAmp = vis.swayAmp;
        } else if (layer.intensity === '666') {
          kind = i % 3 === 0 ? 'star' : 'spark';
          color = CURSE_COLORS[i % CURSE_COLORS.length];
          gravity = 340;
        } else if (layer.intensity === 'reversed666') {
          kind = i % 2 === 0 ? 'coin' : 'star';
          color = PURIFY_COLORS[i % PURIFY_COLORS.length];
          gravity = 420;
        } else {
          const roll = Math.random();
          if (roll < 0.48) {
            kind = 'coin';
            color = COIN_COLORS[i % COIN_COLORS.length];
            gravity = 560;
          } else if (roll < 0.8) {
            kind = 'star';
            color = STAR_COLORS[i % STAR_COLORS.length];
            gravity = 340;
          } else {
            kind = 'spark';
            color = i % 2 === 0 ? '#22D3EE' : '#F43F9E';
            gravity = 340;
          }
          if (layer.intensity === 'jackpot') upBoost = 85;
        }

        list.push({
          x: origin.x + (Math.random() - 0.5) * 28,
          y: origin.y + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - upBoost,
          gravity,
          life: 0,
          maxLife:
            layer.intensity === 'jackpot'
              ? 0.95 + Math.random() * 0.65
              : layer.intensity === 'deity'
                ? 0.78 + Math.random() * 0.42
                : 0.58 + Math.random() * 0.42,
          size:
            (kind === 'heart' || kind === 'crown' || kind === 'ingot'
              ? 11 + Math.random() * 5.5
              : kind === 'coin' || kind === 'leaf' || kind === 'die' || kind === 'note'
                ? 10 + Math.random() * 4.5
                : kind === 'star' || kind === 'cross' || kind === 'prism' || kind === 'bolt'
                  ? 9 + Math.random() * 5
                  : 5.5 + Math.random() * 3.5) *
            (layer.intensity === 'deity' || layer.intensity === 'jackpot' ? 1.12 : 1),
          kind,
          color,
          outline: '#090D16',
          phase: Math.random() * Math.PI * 2,
          spinSpeed: 6 + Math.random() * 8,
          swayAmp,
          luminous: layer.intensity === 'deity' || layer.intensity === 'jackpot',
        });
      }
    }

    if (list.length > 200) {
      list.splice(0, list.length - 200);
    }

    if (burst.floatingTexts && burst.floatingTexts.length > 0) {
      const texts = textsRef.current;
      const pad = 16;
      const innerW = Math.max(120, cw - pad * 2);
      const innerH = Math.max(90, ch - pad * 2);
      const compactFont = cw < 420;

      for (const ft of burst.floatingTexts) {
        const fontSize =
          ft.size === 'lg'
            ? compactFont
              ? 16
              : 20
            : ft.size === 'md'
              ? compactFont
                ? 13
                : 15
              : compactFont
                ? 11
                : 13;
        const rawX = pad + ft.nx * innerW;
        const rawY = pad + ft.ny * innerH;
        const clampedX = Math.max(52, Math.min(cw - 52, rawX));
        const clampedY = Math.max(26, Math.min(ch - 20, rawY));

        texts.push({
          x: clampedX,
          y: clampedY,
          vx: (Math.random() - 0.5) * 10,
          vy: ft.size === 'lg' ? -58 : -50,
          life: ft.delayMs ? -(ft.delayMs / 1000) : 0,
          maxLife: ft.size === 'lg' ? 1.25 : 1.05,
          text: ft.text,
          color: ft.color,
          strokeColor: ft.strokeColor ?? '#090D16',
          fontSize,
        });
      }

      if (texts.length > 24) {
        texts.splice(0, texts.length - 24);
      }
    }

    ensureLoop();
  }, [burst]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-4 z-30 h-[calc(100%+2rem)] w-[calc(100%+2rem)]"
    />
  );
});
SpinFxCanvas.displayName = 'SpinFxCanvas';
