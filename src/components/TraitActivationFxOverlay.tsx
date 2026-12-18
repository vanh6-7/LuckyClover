import React, { useEffect, useRef } from 'react';
import { CoreSymbolId, TraitId } from '../types/game';
import { TraitPixelAvatar } from './PixelAvatars';

export interface TraitActivationEvent {
  uid: number;
  traitId: TraitId;
  traitName: string;
  tierCount: number;
  isUnique: boolean;
  accentHex: string;
  blessedSymbol: CoreSymbolId;
}

interface TraitActivationFxOverlayProps {
  events: TraitActivationEvent[];
  banner: TraitActivationEvent | null;
}

type SpriteKind =
  | 'lemon'
  | 'cherry'
  | 'clover'
  | 'bell'
  | 'diamond'
  | 'chest'
  | 'seven'
  | 'coin'
  | 'gear'
  | 'dice'
  | 'ticket'
  | 'prism'
  | 'six'
  | 'blade'
  | 'note'
  | 'book'
  | 'vial'
  | 'bubble'
  | 'cannonball'
  | 'anchor'
  | 'halo'
  | 'cross'
  | 'crown'
  | 'spark';

interface ScreenParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  life: number;
  maxLife: number;
  size: number;
  rot: number;
  rotSpeed: number;
  bounce: number;
  bouncesLeft: number;
  kind: SpriteKind;
  color: string;
  secondary: string;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'circle' | 'diamond' | 'triangle' | 'hex' | 'beam';
}

function drawPixelSprite(
  ctx: CanvasRenderingContext2D,
  p: ScreenParticle
) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  const s = p.size;
  const px = Math.max(2.2, s / 7);

  switch (p.kind) {
    case 'lemon': {
      // Juicy pixel lemon with pointed ends and green leaf
      ctx.fillStyle = '#422006';
      ctx.fillRect(-5 * px, -3 * px, 10 * px, 6 * px);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-4 * px, -2.5 * px, 8 * px, 5 * px);
      ctx.fillRect(-5.5 * px, -1 * px, 11 * px, 2 * px);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-2.5 * px, -1.8 * px, 4 * px, 1.5 * px);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(2 * px, -4 * px, 3 * px, 2 * px);
      break;
    }
    case 'cherry': {
      // Twin cherries with curved stems
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(-1 * px, -5 * px, 1.5 * px, 3.5 * px);
      ctx.fillRect(0.5 * px, -4.5 * px, 2.5 * px, 1.5 * px);
      ctx.fillRect(-3 * px, -2.5 * px, 2 * px, 1.5 * px);
      ctx.fillStyle = '#450A0A';
      ctx.fillRect(-4.5 * px, -0.5 * px, 4 * px, 4 * px);
      ctx.fillRect(0.5 * px, 0, 4 * px, 4 * px);
      ctx.fillStyle = '#F43F5E';
      ctx.fillRect(-4 * px, 0, 3 * px, 3 * px);
      ctx.fillRect(1 * px, 0.5 * px, 3 * px, 3 * px);
      ctx.fillStyle = '#FFE4E6';
      ctx.fillRect(-3.3 * px, 0.5 * px, 1.2 * px, 1.2 * px);
      ctx.fillRect(1.7 * px, 1 * px, 1.2 * px, 1.2 * px);
      break;
    }
    case 'clover': {
      // Crisp 4-leaf emerald clover + stem
      ctx.fillStyle = '#052E16';
      ctx.fillRect(-4.5 * px, -4.5 * px, 9 * px, 9 * px);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(-4 * px, -4 * px, 3.3 * px, 3.3 * px);
      ctx.fillRect(0.7 * px, -4 * px, 3.3 * px, 3.3 * px);
      ctx.fillRect(-4 * px, 0.7 * px, 3.3 * px, 3.3 * px);
      ctx.fillRect(0.7 * px, 0.7 * px, 3.3 * px, 3.3 * px);
      ctx.fillStyle = '#86EFAC';
      ctx.fillRect(-1 * px, -1 * px, 2 * px, 2 * px);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(-0.7 * px, 3.5 * px, 1.4 * px, 3 * px);
      break;
    }
    case 'bell': {
      ctx.fillStyle = '#451A03';
      ctx.fillRect(-4 * px, -4 * px, 8 * px, 7 * px);
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(-3 * px, -3.5 * px, 6 * px, 4.5 * px);
      ctx.fillRect(-4.2 * px, 1 * px, 8.4 * px, 2 * px);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-2 * px, -2.5 * px, 1.8 * px, 3 * px);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-1.2 * px, 3 * px, 2.4 * px, 1.8 * px);
      break;
    }
    case 'diamond': {
      ctx.beginPath();
      ctx.moveTo(0, -5 * px);
      ctx.lineTo(5 * px, -1 * px);
      ctx.lineTo(0, 5.2 * px);
      ctx.lineTo(-5 * px, -1 * px);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.strokeStyle = '#082F49';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(-2 * px, -2.5 * px, 2.2 * px, 2 * px);
      break;
    }
    case 'chest': {
      ctx.fillStyle = '#271306';
      ctx.fillRect(-5 * px, -4 * px, 10 * px, 8 * px);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-4.3 * px, -3.2 * px, 8.6 * px, 6.4 * px);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-4.3 * px, -0.8 * px, 8.6 * px, 1.6 * px);
      ctx.fillRect(-1.2 * px, -1.6 * px, 2.4 * px, 3.2 * px);
      break;
    }
    case 'seven': {
      ctx.fillStyle = '#450A0A';
      ctx.fillRect(-4 * px, -5 * px, 8 * px, 10 * px);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-3.4 * px, -4.3 * px, 6.8 * px, 2.2 * px);
      ctx.fillRect(0.5 * px, -2.1 * px, 2.5 * px, 2.2 * px);
      ctx.fillRect(-0.8 * px, 0, 2.5 * px, 2.4 * px);
      ctx.fillRect(-2 * px, 2.3 * px, 2.5 * px, 2.2 * px);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(-2.8 * px, -3.8 * px, 4 * px, 0.8 * px);
      break;
    }
    case 'coin': {
      ctx.fillStyle = '#451A03';
      ctx.fillRect(-3.5 * px, -4 * px, 7 * px, 8 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-2.8 * px, -3.3 * px, 5.6 * px, 6.6 * px);
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(-1.8 * px, -2.4 * px, 1.6 * px, 2 * px);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(-0.6 * px, -2 * px, 1.2 * px, 4 * px);
      break;
    }
    case 'gear': {
      ctx.fillStyle = '#431407';
      ctx.fillRect(-5 * px, -1.5 * px, 10 * px, 3 * px);
      ctx.fillRect(-1.5 * px, -5 * px, 3 * px, 10 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-4.5 * px, -1.2 * px, 9 * px, 2.4 * px);
      ctx.fillRect(-1.2 * px, -4.5 * px, 2.4 * px, 9 * px);
      ctx.fillRect(-3.2 * px, -3.2 * px, 6.4 * px, 6.4 * px);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-1.3 * px, -1.3 * px, 2.6 * px, 2.6 * px);
      break;
    }
    case 'dice': {
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(-4.5 * px, -4.5 * px, 9 * px, 9 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.8 * px, -3.8 * px, 7.6 * px, 7.6 * px);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(-2.4 * px, -2.4 * px, 1.5 * px, 1.5 * px);
      ctx.fillRect(0.9 * px, -2.4 * px, 1.5 * px, 1.5 * px);
      ctx.fillRect(-0.75 * px, -0.75 * px, 1.5 * px, 1.5 * px);
      ctx.fillRect(-2.4 * px, 0.9 * px, 1.5 * px, 1.5 * px);
      ctx.fillRect(0.9 * px, 0.9 * px, 1.5 * px, 1.5 * px);
      break;
    }
    case 'ticket': {
      ctx.fillStyle = '#052E16';
      ctx.fillRect(-5.5 * px, -3 * px, 11 * px, 6 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-4.8 * px, -2.3 * px, 9.6 * px, 4.6 * px);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-1.5 * px, -1.2 * px, 3 * px, 2.4 * px);
      break;
    }
    case 'prism': {
      ctx.beginPath();
      ctx.moveTo(0, -5.5 * px);
      ctx.lineTo(4.5 * px, 4 * px);
      ctx.lineTo(-4.5 * px, 4 * px);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }
    case 'six': {
      ctx.fillStyle = '#1F050B';
      ctx.fillRect(-4.5 * px, -5 * px, 9 * px, 10 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.5 * px, -4 * px, 7 * px, 2 * px);
      ctx.fillRect(-3.5 * px, -4 * px, 2 * px, 8 * px);
      ctx.fillRect(-3.5 * px, -0.6 * px, 7 * px, 2 * px);
      ctx.fillRect(1.5 * px, -0.6 * px, 2 * px, 4.6 * px);
      ctx.fillRect(-3.5 * px, 2.2 * px, 7 * px, 2 * px);
      break;
    }
    case 'blade': {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-6 * px, -1 * px, 8 * px, 2 * px);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(2 * px, -0.7 * px, 3 * px, 1.4 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-7.5 * px, -2.5 * px, 2 * px, 5 * px);
      ctx.fillRect(-9.5 * px, -1 * px, 2 * px, 2 * px);
      break;
    }
    case 'note': {
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.5 * px, 1 * px, 3.2 * px, 3 * px);
      ctx.fillRect(-1.2 * px, -4.5 * px, 1.6 * px, 7.5 * px);
      ctx.fillRect(0.2 * px, -4.5 * px, 3.6 * px, 1.8 * px);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-3 * px, 1.4 * px, 1.2 * px, 1.2 * px);
      break;
    }
    case 'book': {
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(-5 * px, -3.8 * px, 10 * px, 7.6 * px);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-4.2 * px, -3 * px, 3.8 * px, 6 * px);
      ctx.fillRect(0.4 * px, -3 * px, 3.8 * px, 6 * px);
      ctx.fillStyle = '#60A5FA';
      ctx.fillRect(-3.4 * px, -1.6 * px, 2.4 * px, 1 * px);
      ctx.fillRect(1.2 * px, 0.2 * px, 2.4 * px, 1 * px);
      break;
    }
    case 'vial': {
      ctx.fillStyle = '#4C1D95';
      ctx.fillRect(-1.5 * px, -5 * px, 3 * px, 2.5 * px);
      ctx.fillRect(-3.8 * px, -2.5 * px, 7.6 * px, 6.8 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-2.8 * px, 0, 5.6 * px, 3.5 * px);
      ctx.fillStyle = '#F5D0FE';
      ctx.fillRect(-1.8 * px, -1.5 * px, 1.4 * px, 1.4 * px);
      break;
    }
    case 'bubble': {
      ctx.beginPath();
      ctx.arc(0, 0, 3.8 * px, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-1.8 * px, -2 * px, 1.4 * px, 1.4 * px);
      break;
    }
    case 'cannonball': {
      ctx.fillStyle = '#090D16';
      ctx.fillRect(-4 * px, -4 * px, 8 * px, 8 * px);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-3 * px, -3 * px, 6 * px, 6 * px);
      ctx.fillStyle = '#FB923C';
      ctx.fillRect(-2 * px, -2 * px, 2 * px, 2 * px);
      break;
    }
    case 'anchor': {
      ctx.fillStyle = p.color;
      ctx.fillRect(-1 * px, -4.5 * px, 2 * px, 8.5 * px);
      ctx.fillRect(-3 * px, -2.5 * px, 6 * px, 1.4 * px);
      ctx.fillRect(-4 * px, 2.5 * px, 8 * px, 1.8 * px);
      ctx.fillRect(-4.5 * px, 1 * px, 1.5 * px, 2 * px);
      ctx.fillRect(3 * px, 1 * px, 1.5 * px, 2 * px);
      break;
    }
    case 'halo': {
      ctx.beginPath();
      ctx.ellipse(0, 0, 5 * px, 2.2 * px, 0, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      break;
    }
    case 'cross': {
      ctx.fillStyle = '#422006';
      ctx.fillRect(-1.8 * px, -5 * px, 3.6 * px, 10 * px);
      ctx.fillRect(-4.5 * px, -2.5 * px, 9 * px, 3.6 * px);
      ctx.fillStyle = p.color;
      ctx.fillRect(-1.2 * px, -4.3 * px, 2.4 * px, 8.6 * px);
      ctx.fillRect(-3.8 * px, -1.9 * px, 7.6 * px, 2.4 * px);
      break;
    }
    case 'crown': {
      ctx.fillStyle = '#451A03';
      ctx.fillRect(-5 * px, -3.5 * px, 10 * px, 7.5 * px);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-4.3 * px, 0, 8.6 * px, 3.2 * px);
      ctx.fillRect(-4.3 * px, -3 * px, 2 * px, 3.2 * px);
      ctx.fillRect(-1 * px, -4 * px, 2 * px, 4.2 * px);
      ctx.fillRect(2.3 * px, -3 * px, 2 * px, 3.2 * px);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-0.8 * px, 0.8 * px, 1.6 * px, 1.6 * px);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-3.5 * px, 0.8 * px, 1.2 * px, 1.2 * px);
      ctx.fillRect(2.3 * px, 0.8 * px, 1.2 * px, 1.2 * px);
      break;
    }
    case 'spark':
    default: {
      ctx.fillStyle = p.color;
      ctx.fillRect(-3.5 * px, -0.9 * px, 7 * px, 1.8 * px);
      ctx.fillRect(-0.9 * px, -3.5 * px, 1.8 * px, 7 * px);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1 * px, -1 * px, 2 * px, 2 * px);
      break;
    }
  }

  ctx.restore();
}

function getBlessedSprite(sym: CoreSymbolId): SpriteKind {
  return sym;
}

export const TraitActivationFxOverlay: React.FC<TraitActivationFxOverlayProps> = ({
  events,
  banner,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ScreenParticle[]>([]);
  const ringsRef = useRef<ShockwaveRing[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const processedUidsRef = useRef<Set<number>>(new Set());
  const wave2TimersRef = useRef<number[]>([]);

  const canvasSizeRef = useRef({ cw: 1280, ch: 720, dpr: 1 });

  useEffect(() => {
    const syncSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = window.innerWidth || canvas.clientWidth || 1280;
      const ch = window.innerHeight || canvas.clientHeight || 720;
      canvasSizeRef.current = { cw, ch, dpr };
      const targetW = Math.max(1, Math.floor(cw * dpr));
      const targetH = Math.max(1, Math.floor(ch * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    syncSize();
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

      // Update & render expanding geometric shockwaves / light beams
      const rings = ringsRef.current;
      let ringWrite = 0;
      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        r.life += dt;
        if (r.life >= r.maxLife) continue;
        const t = r.life / r.maxLife;
        const alpha = (1 - t) * 0.72;
        const curR = r.radius + (r.maxRadius - r.radius) * (1 - Math.pow(1 - t, 3));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.shape === 'beam' ? 6 : 2.5;
        if (r.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(r.x, r.y, curR, 0, Math.PI * 2);
          ctx.stroke();
        } else if (r.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(r.x, r.y - curR);
          ctx.lineTo(r.x + curR, r.y);
          ctx.lineTo(r.x, r.y + curR);
          ctx.lineTo(r.x - curR, r.y);
          ctx.closePath();
          ctx.stroke();
        } else if (r.shape === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(r.x, r.y - curR);
          ctx.lineTo(r.x + curR * 0.88, r.y + curR * 0.65);
          ctx.lineTo(r.x - curR * 0.88, r.y + curR * 0.65);
          ctx.closePath();
          ctx.stroke();
        } else if (r.shape === 'hex') {
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k + t * 0.6;
            const px = r.x + Math.cos(ang) * curR;
            const py = r.y + Math.sin(ang) * curR;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        } else if (r.shape === 'beam') {
          ctx.fillStyle = r.color;
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillRect(r.x - curR * 0.14, 0, curR * 0.28, ch);
        }
        ctx.restore();

        rings[ringWrite++] = r;
      }
      rings.length = ringWrite;

      // Update & render bursting screen sprites
      const list = particlesRef.current;
      let writeIdx = 0;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.maxLife) continue;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= p.drag;
        p.rot += p.rotSpeed * dt;

        // Soft floor bounce so tossed fruits/coins bounce playfully before dropping off!
        if (p.bouncesLeft > 0 && p.y > ch - 26 && p.vy > 0) {
          p.y = ch - 26;
          p.vy = -p.vy * p.bounce;
          p.vx *= 0.82;
          p.bouncesLeft -= 1;
        }

        const progress = p.life / p.maxLife;
        const alpha = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : 1;
        ctx.globalAlpha = alpha;
        drawPixelSprite(ctx, p);

        list[writeIdx++] = p;
      }
      list.length = writeIdx;
      ctx.globalAlpha = 1;

      if (list.length > 0 || rings.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (events.length === 0) return;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

    const spawnBurst = (ev: TraitActivationEvent, waveScale: number = 1) => {
      const list = particlesRef.current;
      const rings = ringsRef.current;
      const scale = Math.min(1.5, 0.95 + ev.tierCount * 0.1) * waveScale;
      const count = Math.round(32 * scale);

      const pushParticle = (
        kind: SpriteKind,
        opts?: {
          x?: number;
          y?: number;
          vx?: number;
          vy?: number;
          gravity?: number;
          size?: number;
          color?: string;
          bounce?: number;
          bouncesLeft?: number;
          maxLife?: number;
        }
      ) => {
        list.push({
          x: opts?.x ?? vw * (0.14 + Math.random() * 0.72),
          y: opts?.y ?? vh * 0.9,
          vx: opts?.vx ?? (Math.random() - 0.5) * 540,
          vy: opts?.vy ?? -(720 + Math.random() * 540),
          gravity: opts?.gravity ?? 940,
          drag: 0.994,
          life: 0,
          maxLife: opts?.maxLife ?? 2.1 + Math.random() * 0.85,
          size: opts?.size ?? 28 + Math.random() * 14,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 10,
          bounce: opts?.bounce ?? 0.46,
          bouncesLeft: opts?.bouncesLeft ?? 1,
          kind,
          color: opts?.color ?? ev.accentHex,
          secondary: '#FFFFFF',
        });
      };

      switch (ev.traitId) {
        case 'orchard': {
          // Lemons, Cherries, and 4-Leaf Clovers bursting upward and falling!
          const orchardPool: SpriteKind[] = ['lemon', 'cherry', 'clover'];
          for (let i = 0; i < count + 10; i++) {
            const fromLeft = i % 3 === 0;
            const fromRight = i % 3 === 1;
            const originX = fromLeft
              ? vw * (0.14 + Math.random() * 0.18)
              : fromRight
                ? vw * (0.68 + Math.random() * 0.18)
                : vw * (0.35 + Math.random() * 0.3);
            pushParticle(orchardPool[i % orchardPool.length], {
              x: originX,
              y: vh * 0.92,
              vx: (Math.random() - 0.5) * 560,
              vy: -(760 + Math.random() * 520),
              gravity: 960,
              size: 28 + Math.random() * 12,
              bouncesLeft: 1,
              bounce: 0.48,
            });
          }
          break;
        }
        case 'gilded': {
          const pool: SpriteKind[] = ['bell', 'diamond', 'chest', 'seven', 'coin'];
          for (let i = 0; i < count + 6; i++) {
            pushParticle(pool[i % pool.length], {
              x: vw * (0.22 + Math.random() * 0.56),
              y: vh * 0.9,
              vx: (Math.random() - 0.5) * 520,
              vy: -(720 + Math.random() * 480),
              size: 28 + Math.random() * 11,
              color: '#FBBF24',
            });
          }
          rings.push({
            x: vw * 0.5,
            y: vh * 0.5,
            radius: 30,
            maxRadius: 380,
            life: 0,
            maxLife: 0.85,
            color: '#FACC15',
            shape: 'circle',
          });
          break;
        }
        case 'geometer': {
          ['diamond', 'triangle', 'hex'].forEach((shape, idx) => {
            rings.push({
              x: vw * 0.5,
              y: vh * 0.5,
              radius: 20 + idx * 24,
              maxRadius: 400 + idx * 75,
              life: 0,
              maxLife: 0.9,
              color: idx % 2 === 0 ? '#38BDF8' : '#22D3EE',
              shape: shape as ShockwaveRing['shape'],
            });
          });
          for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count;
            const spd = 280 + Math.random() * 380;
            pushParticle(i % 2 === 0 ? 'prism' : 'diamond', {
              x: vw * 0.5,
              y: vh * 0.5,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 140,
              gravity: 420,
              size: 26 + Math.random() * 10,
              color: i % 3 === 0 ? '#FDE047' : '#38BDF8',
              bouncesLeft: 0,
            });
          }
          break;
        }
        case 'fortune': {
          const pool: SpriteKind[] = ['dice', 'ticket', 'spark'];
          for (let i = 0; i < count; i++) {
            pushParticle(pool[i % pool.length], {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 460,
              vy: -(680 + Math.random() * 440),
              gravity: 780,
              color: i % 2 === 0 ? '#A855F7' : '#4ADE80',
              size: 27 + Math.random() * 11,
            });
          }
          break;
        }
        case 'clockwork': {
          for (let i = 0; i < count; i++) {
            const ang = -Math.PI + Math.random() * Math.PI;
            const spd = 280 + Math.random() * 400;
            pushParticle(i % 3 === 0 ? 'spark' : 'gear', {
              x: vw * (0.25 + (i % 2) * 0.5),
              y: vh * 0.82,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 260,
              gravity: 820,
              color: i % 2 === 0 ? '#F97316' : '#FBBF24',
              size: 28 + Math.random() * 12,
            });
          }
          break;
        }
        case 'tycoon': {
          for (let i = 0; i < count + 6; i++) {
            const left = i % 2 === 0;
            pushParticle(i % 5 === 0 ? 'chest' : i % 4 === 0 ? 'ticket' : 'coin', {
              x: left ? vw * 0.22 : vw * 0.78,
              y: vh * 0.9,
              vx: (left ? 1 : -1) * (100 + Math.random() * 320),
              vy: -(720 + Math.random() * 440),
              gravity: 900,
              color: i % 4 === 0 ? '#14B8A6' : '#FACC15',
              size: 27 + Math.random() * 11,
            });
          }
          break;
        }
        case 'cursed':
        case 'hex666':
        case 'archfiend': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 30,
            maxRadius: 440,
            life: 0,
            maxLife: 0.78,
            color: ev.traitId === 'archfiend' ? '#FBBF24' : '#F43F5E',
            shape: 'hex',
          });
          for (let i = 0; i < count + 4; i++) {
            const ang = (Math.PI * 2 * i) / count;
            const spd = 240 + Math.random() * 380;
            pushParticle(
              ev.traitId === 'archfiend' && i % 4 === 0
                ? 'crown'
                : i % 3 === 0
                  ? 'spark'
                  : 'six',
              {
                x: vw * 0.5,
                y: vh * 0.5,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 180,
                gravity: 680,
                color: i % 2 === 0 ? '#F43F5E' : '#EF4444',
                size: 28 + Math.random() * 11,
              }
            );
          }
          break;
        }
        case 'scholar': {
          for (let i = 0; i < count; i++) {
            pushParticle(i % 2 === 0 ? 'book' : 'spark', {
              x: vw * (0.12 + Math.random() * 0.76),
              y: vh * 0.92,
              vx: (Math.random() - 0.5) * 300,
              vy: -(640 + Math.random() * 420),
              gravity: 620,
              color: i % 2 === 0 ? '#60A5FA' : '#93C5FD',
              size: 26 + Math.random() * 10,
            });
          }
          break;
        }
        case 'alchemist': {
          for (let i = 0; i < count + 6; i++) {
            const isBubble = i % 2 === 0;
            pushParticle(isBubble ? 'bubble' : 'vial', {
              x: vw * (0.15 + Math.random() * 0.7),
              y: vh * 0.94,
              vx: (Math.random() - 0.5) * 280,
              vy: isBubble ? -(280 + Math.random() * 300) : -(660 + Math.random() * 380),
              gravity: isBubble ? -90 : 860,
              color: i % 3 === 0 ? '#22D3EE' : '#C084FC',
              size: 26 + Math.random() * 11,
              bouncesLeft: isBubble ? 0 : 1,
            });
          }
          break;
        }
        case 'ambush': {
          for (let i = 0; i < count; i++) {
            const fromLeft = i % 2 === 0;
            pushParticle(i % 3 === 0 ? 'spark' : 'blade', {
              x: fromLeft ? -24 : vw + 24,
              y: vh * (0.2 + Math.random() * 0.6),
              vx: (fromLeft ? 1 : -1) * (640 + Math.random() * 480),
              vy: -(180 + Math.random() * 260),
              gravity: 480,
              color: '#FB923C',
              size: 28 + Math.random() * 10,
              bouncesLeft: 0,
            });
          }
          break;
        }
        case 'harmony': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.52,
            radius: 25,
            maxRadius: 450,
            life: 0,
            maxLife: 0.95,
            color: '#2DD4BF',
            shape: 'circle',
          });
          const noteColors = ['#2DD4BF', '#38BDF8', '#F472B6', '#FACC15'];
          for (let i = 0; i < count; i++) {
            pushParticle(i % 3 === 0 ? 'spark' : 'note', {
              x: vw * (0.15 + Math.random() * 0.7),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 380,
              vy: -(580 + Math.random() * 400),
              gravity: 640,
              color: noteColors[i % noteColors.length],
              size: 28 + Math.random() * 10,
            });
          }
          break;
        }
        case 'tribute': {
          for (let i = 0; i < count + 4; i++) {
            pushParticle(i % 3 === 0 ? 'chest' : 'coin', {
              x: vw * (0.22 + Math.random() * 0.56),
              y: vh * 0.9,
              vx: (Math.random() - 0.5) * 520,
              vy: -(720 + Math.random() * 460),
              gravity: 920,
              color: '#FACC15',
              size: 28 + Math.random() * 11,
            });
          }
          break;
        }
        case 'contraband': {
          for (let i = 0; i < count; i++) {
            const left = i % 2 === 0;
            pushParticle(i % 3 === 0 ? 'cannonball' : i % 3 === 1 ? 'anchor' : 'spark', {
              x: left ? vw * 0.08 : vw * 0.92,
              y: vh * 0.86,
              vx: (left ? 1 : -1) * (320 + Math.random() * 450),
              vy: -(700 + Math.random() * 420),
              gravity: 880,
              color: i % 3 === 2 ? '#FB923C' : '#34D399',
              size: 28 + Math.random() * 11,
            });
          }
          break;
        }
        case 'blessed': {
          const blessedSprite = getBlessedSprite(ev.blessedSymbol);
          rings.push({
            x: vw * 0.5,
            y: vh * 0.45,
            radius: 30,
            maxRadius: 420,
            life: 0,
            maxLife: 0.9,
            color: '#F472B6',
            shape: 'circle',
          });
          for (let i = 0; i < count + 6; i++) {
            const kind: SpriteKind =
              i % 3 === 0 ? 'halo' : i % 4 === 3 ? 'spark' : blessedSprite;
            pushParticle(kind, {
              x: vw * (0.18 + Math.random() * 0.64),
              y: vh * 0.9,
              vx: (Math.random() - 0.5) * 480,
              vy: -(700 + Math.random() * 450),
              gravity: 780,
              color: i % 2 === 0 ? '#F472B6' : '#FDE047',
              size: 28 + Math.random() * 11,
            });
          }
          break;
        }
        case 'doomsday_dice': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 26,
            maxRadius: 460,
            life: 0,
            maxLife: 0.92,
            color: '#818CF8',
            shape: 'diamond',
          });
          for (let i = 0; i < count + 8; i++) {
            pushParticle(i % 3 === 0 ? 'dice' : i % 3 === 1 ? 'prism' : 'spark', {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 560,
              vy: -(680 + Math.random() * 480),
              gravity: 800,
              color: i % 2 === 0 ? '#818CF8' : '#F43F5E',
              size: 28 + Math.random() * 12,
            });
          }
          break;
        }
        case 'exorcist': {
          [0.25, 0.5, 0.75].forEach((xr) => {
            rings.push({
              x: vw * xr,
              y: vh * 0.5,
              radius: 20,
              maxRadius: 260,
              life: 0,
              maxLife: 0.82,
              color: '#FEF08A',
              shape: 'beam',
            });
          });
          for (let i = 0; i < count; i++) {
            pushParticle(i % 2 === 0 ? 'cross' : 'halo', {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 380,
              vy: -(640 + Math.random() * 400),
              gravity: 680,
              color: '#FEF08A',
              size: 28 + Math.random() * 11,
            });
          }
          break;
        }
        case 'sovereign': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.42,
            radius: 30,
            maxRadius: 500,
            life: 0,
            maxLife: 1.0,
            color: '#FBBF24',
            shape: 'diamond',
          });
          for (let i = 0; i < count + 10; i++) {
            pushParticle(i % 3 === 0 ? 'crown' : i % 3 === 1 ? 'coin' : 'spark', {
              x: vw * 0.5 + (Math.random() - 0.5) * 160,
              y: vh * 0.45,
              vx: (Math.random() - 0.5) * 660,
              vy: -(500 + Math.random() * 460),
              gravity: 820,
              color: i % 2 === 0 ? '#FBBF24' : '#22D3EE',
              size: 30 + Math.random() * 12,
            });
          }
          break;
        }
        case 'aegis': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.46,
            radius: 26,
            maxRadius: 480,
            life: 0,
            maxLife: 0.92,
            color: '#06B6D4',
            shape: 'circle',
          });
          for (let i = 0; i < count + 6; i++) {
            pushParticle(i % 3 === 0 ? 'prism' : i % 3 === 1 ? 'halo' : 'spark', {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.85,
              vx: (Math.random() - 0.5) * 420,
              vy: -(620 + Math.random() * 420),
              gravity: 700,
              color: i % 2 === 0 ? '#06B6D4' : '#FEF08A',
              size: 26 + Math.random() * 12,
            });
          }
          break;
        }
        case 'bloodfury': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 24,
            maxRadius: 460,
            life: 0,
            maxLife: 0.88,
            color: '#E11D48',
            shape: 'diamond',
          });
          for (let i = 0; i < count + 8; i++) {
            pushParticle(i % 2 === 0 ? 'blade' : 'spark', {
              x: vw * (0.2 + Math.random() * 0.6),
              y: vh * 0.88,
              vx: (Math.random() - 0.5) * 580,
              vy: -(680 + Math.random() * 460),
              gravity: 780,
              color: i % 2 === 0 ? '#E11D48' : '#FDA4AF',
              size: 28 + Math.random() * 13,
            });
          }
          break;
        }
        case 'four_horsemen': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 26,
            maxRadius: 500,
            life: 0,
            maxLife: 0.9,
            color: '#CBD5E1',
            shape: 'diamond',
          });
          for (let i = 0; i < count + 10; i++) {
            const fromLeft = i % 2 === 0;
            pushParticle(i % 3 === 0 ? 'crown' : i % 3 === 1 ? 'blade' : 'spark', {
              x: fromLeft ? vw * 0.08 : vw * 0.92,
              y: vh * (0.25 + Math.random() * 0.5),
              vx: (fromLeft ? 1 : -1) * (540 + Math.random() * 440),
              vy: -(240 + Math.random() * 320),
              gravity: 540,
              color: i % 3 === 0 ? '#F8FAFC' : i % 3 === 1 ? '#DC2626' : '#CBD5E1',
              size: 28 + Math.random() * 14,
            });
          }
          break;
        }
        case 'beast_tamer': {
          rings.push({
            x: vw * 0.5,
            y: vh * 0.48,
            radius: 22,
            maxRadius: 460,
            life: 0,
            maxLife: 0.85,
            color: '#A3E635',
            shape: 'circle',
          });
          for (let i = 0; i < count + 8; i++) {
            const angle = (Math.PI * 2 * i) / (count + 8);
            const speed = 260 + Math.random() * 360;
            pushParticle(i % 3 === 0 ? 'clover' : i % 3 === 1 ? 'spark' : 'halo', {
              x: vw * 0.5,
              y: vh * 0.48,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 120,
              gravity: 420,
              color: i % 3 === 0 ? '#A3E635' : i % 3 === 1 ? '#FACC15' : '#4ADE80',
              size: 24 + Math.random() * 12,
            });
          }
          break;
        }
      }

      if (list.length > 220) {
        list.splice(0, list.length - 220);
      }
    };

    let spawnedAny = false;
    for (const ev of events) {
      if (!processedUidsRef.current.has(ev.uid)) {
        processedUidsRef.current.add(ev.uid);
        if (processedUidsRef.current.size > 120) {
          processedUidsRef.current.clear();
          processedUidsRef.current.add(ev.uid);
        }
        spawnBurst(ev, 1.0);
        const tId = window.setTimeout(() => {
          wave2TimersRef.current = wave2TimersRef.current.filter((id) => id !== tId);
          spawnBurst(ev, 0.72);
          ensureLoop();
        }, 190);
        wave2TimersRef.current.push(tId);
        spawnedAny = true;
      }
    }

    if (spawnedAny) {
      ensureLoop();
    }
  }, [events]);

  useEffect(() => {
    return () => {
      wave2TimersRef.current.forEach((id) => window.clearTimeout(id));
      wave2TimersRef.current = [];
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="h-full w-full" />

      {banner && (
        <div
          key={banner.uid}
          className="animate-trait-banner fixed top-14 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-xl border bg-[#070E18]/95 px-4 py-2 backdrop-blur-md"
          style={{
            borderColor: banner.accentHex,
            boxShadow: `0 0 24px ${banner.accentHex}66, 0 12px 30px rgba(0,0,0,0.75)`,
          }}
        >
          <TraitPixelAvatar
            traitId={banner.traitId}
            active
            unique={banner.isUnique}
            accentHex={banner.accentHex}
            sizeClass="h-8 w-8"
          />
          <div className="leading-tight">
            <div
              className="font-mono-num text-[10px] font-bold uppercase tracking-wider"
              style={{ color: banner.accentHex }}
            >
              {banner.isUnique
                ? 'Kích Hoạt Tộc Độc Nhất'
                : `Kích Hoạt Mốc (${banner.tierCount})`}
            </div>
            <div className="font-display text-sm font-bold text-white whitespace-nowrap">
              {banner.traitName}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
