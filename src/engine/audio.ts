import {
  BeastId,
  BeastSkillKind,
  CoreSymbolId,
  DragonEvolution,
  Rarity,
  TraitId,
} from '../types/game';

const BGM_PATH = '/assets/aistudio/Neon_Pixel_Arcade_2a6bc507.mp3';
const JACKPOT_SFX_PATH =
  '/assets/aistudio/Casino_jackpot_win_Sound_Effect_-_Soundboard_Link__ca1253a2.mp3';

export type EffectMusicCategory =
  | 'celestial'
  | 'nature'
  | 'wealth'
  | 'cosmic'
  | 'shadow'
  | 'doomsday';

export function getEffectMusicCategory(traitId?: TraitId): EffectMusicCategory {
  switch (traitId) {
    case 'blessed':
    case 'exorcist':
    case 'sovereign':
    case 'aegis':
      return 'celestial';
    case 'orchard':
    case 'harmony':
    case 'beast_tamer':
      return 'nature';
    case 'gilded':
    case 'tycoon':
    case 'tribute':
    case 'alchemist':
      return 'wealth';
    case 'geometer':
    case 'fortune':
    case 'clockwork':
    case 'scholar':
      return 'cosmic';
    case 'ambush':
    case 'cursed':
    case 'hex666':
    case 'archfiend':
    case 'contraband':
    case 'bloodfury':
    case 'four_horsemen':
      return 'shadow';
    case 'doomsday_dice':
    default:
      return 'doomsday';
  }
}

export function getBeastIdleCryMeta(
  beastId: BeastId,
  evolved: boolean,
  dragonForm: DragonEvolution | null = null
): { text: string; accentHex: string } {
  const pick = (items: string[]) => items[Math.floor(Math.random() * items.length)];
  if (beastId === 'beast_cat') {
    return evolved
      ? { text: pick(['Myaoo~', 'Meo~ ♪']), accentHex: '#FDE047' }
      : { text: pick(['Meo~', 'Meo meo~']), accentHex: '#FBBF24' };
  }
  if (beastId === 'beast_deer') {
    return evolved
      ? { text: pick(['Lộc âm~', 'Hươu~']), accentHex: '#A7F3D0' }
      : { text: pick(['Hí~', 'Bíp~']), accentHex: '#6EE7B7' };
  }
  if (!evolved) {
    return { text: pick(['Gừm~', 'Khè~']), accentHex: '#FB923C' };
  }
  if (dragonForm === 'water') {
    return { text: pick(['Gầm~', 'Ừm~']), accentHex: '#38BDF8' };
  }
  if (dragonForm === 'ice') {
    return { text: pick(['Gừu~', 'Rít~']), accentHex: '#BAE6FD' };
  }
  return { text: pick(['Gừm~', 'Gầm~']), accentHex: '#FB7185' };
}

class VaultAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmWanted: boolean = false;
  private bgmPlaying: boolean = false;
  private bgmVolume: number = 0.15;
  private bgmDuckTimer: ReturnType<typeof setTimeout> | null = null;
  private jackpotAudio: HTMLAudioElement | null = null;
  private jackpotStopTimer: ReturnType<typeof setTimeout> | null = null;
  private jackpotFadeInterval: ReturnType<typeof setInterval> | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public ensureBgmPlaying() {
    this.bgmWanted = true;
    if (this.muted) return;
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

    if (!this.bgmAudio) {
      const audio = new Audio(BGM_PATH);
      audio.loop = true;
      audio.volume = this.bgmVolume;
      audio.preload = 'auto';
      this.bgmAudio = audio;
    }

    if (!this.bgmAudio.paused && this.bgmPlaying) return;

    this.bgmAudio.muted = false;
    this.bgmAudio.volume = this.bgmVolume;
    try {
      const playPromise = this.bgmAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.bgmPlaying = true;
          })
          .catch(() => {
            this.bgmPlaying = false;
          });
      } else {
        this.bgmPlaying = true;
      }
    } catch {
      this.bgmPlaying = false;
    }
  }

  private duckBgm(durationMs: number = 1000) {
    if (!this.bgmAudio || this.muted) return;
    try {
      this.bgmAudio.volume = Math.max(0.035, this.bgmVolume * 0.28);
      if (this.bgmDuckTimer !== null) {
        clearTimeout(this.bgmDuckTimer);
      }
      this.bgmDuckTimer = setTimeout(() => {
        if (this.bgmAudio && !this.muted) {
          this.bgmAudio.volume = this.bgmVolume;
        }
        this.bgmDuckTimer = null;
      }, durationMs);
    } catch {
      // ignore audio volume errors
    }
  }

  public pauseBgm() {
    if (this.bgmAudio) {
      try {
        this.bgmAudio.pause();
      } catch {
        // ignore audio errors
      }
    }
    this.bgmPlaying = false;
  }

  public isBgmActive(): boolean {
    return this.bgmPlaying && !this.muted;
  }

  public stopJackpotSfx() {
    if (this.jackpotStopTimer !== null) {
      clearTimeout(this.jackpotStopTimer);
      this.jackpotStopTimer = null;
    }
    if (this.jackpotFadeInterval !== null) {
      clearInterval(this.jackpotFadeInterval);
      this.jackpotFadeInterval = null;
    }
    if (this.jackpotAudio) {
      try {
        this.jackpotAudio.pause();
        this.jackpotAudio.currentTime = 0;
      } catch {
        // ignore audio cleanup errors
      }
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopJackpotSfx();
    }
    if (this.bgmAudio) {
      this.bgmAudio.muted = muted;
      if (muted) {
        this.pauseBgm();
      } else if (this.bgmWanted) {
        this.ensureBgmPlaying();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume: number = 0.16,
    delay: number = 0,
    endFreq?: number,
    sustainRatio: number = 0.35
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration
      );
    }
    const attackEnd = now + Math.min(0.015, duration * 0.2);
    const sustainEnd = now + Math.max(0.02, duration * sustainRatio);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, attackEnd);
    gain.gain.setValueAtTime(volume * 0.85, sustainEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /**
   * Warm filtered synth voice with optional 3-point pitch glide, filter sweep, and organic vibrato.
   * Keeps animal vocalizations and evolved bites natural, musical, and completely free of harsh buzz.
   */
  private playFilteredTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume: number = 0.12,
    delay: number = 0,
    options?: {
      midFreq?: number;
      midTimeRatio?: number;
      endFreq?: number;
      filterType?: BiquadFilterType;
      filterFreq?: number;
      filterMidFreq?: number;
      filterEndFreq?: number;
      filterQ?: number;
      vibratoRate?: number;
      vibratoDepth?: number;
      attackSec?: number;
      sustainRatio?: number;
    }
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), now);

      const midRatio = options?.midTimeRatio ?? 0.42;
      if (options?.midFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, options.midFreq),
          now + duration * midRatio
        );
      }
      if (options?.endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, options.endFreq),
          now + duration
        );
      }

      let lfo: OscillatorNode | null = null;
      if (options?.vibratoRate && options?.vibratoDepth) {
        lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(options.vibratoRate, now);
        lfoGain.gain.setValueAtTime(options.vibratoDepth, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(now);
        lfo.stop(now + duration + 0.04);
      }

      const attackSec = Math.min(options?.attackSec ?? 0.022, duration * 0.42);
      const sustainRatio = options?.sustainRatio ?? 0.45;
      const attackEnd = now + Math.max(0.008, attackSec);
      const sustainEnd = Math.max(attackEnd + 0.01, now + duration * sustainRatio);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, attackEnd);
      gain.gain.linearRampToValueAtTime(volume * 0.84, sustainEnd);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      if (typeof ctx.createBiquadFilter === 'function' && options?.filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = options.filterType ?? 'lowpass';
        filter.Q.setValueAtTime(options.filterQ ?? 1.2, now);
        filter.frequency.setValueAtTime(Math.max(40, options.filterFreq), now);
        if (options.filterMidFreq !== undefined) {
          filter.frequency.exponentialRampToValueAtTime(
            Math.max(40, options.filterMidFreq),
            now + duration * midRatio
          );
        }
        if (options.filterEndFreq !== undefined) {
          filter.frequency.exponentialRampToValueAtTime(
            Math.max(40, options.filterEndFreq),
            now + duration
          );
        }
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    } catch {
      // ignore unsupported WebAudio node errors
    }
  }

  private playNoiseBurst(
    duration: number,
    volume: number = 0.16,
    delay: number = 0,
    filterFreq: number = 900,
    filterType: BiquadFilterType = 'bandpass',
    attackSec: number = 0.01,
    filterQ: number = 1.0
  ) {
    const ctx = this.ensureContext();
    if (!ctx || typeof ctx.createBuffer !== 'function') return;
    try {
      const sampleRate = ctx.sampleRate || 44100;
      const frameCount = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frameCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const gain = ctx.createGain();
      const now = ctx.currentTime + delay;
      const atk = Math.min(Math.max(0.006, attackSec), duration * 0.45);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      if (typeof ctx.createBiquadFilter === 'function') {
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(filterFreq, now);
        filter.Q.setValueAtTime(filterQ, now);
        src.connect(filter);
        filter.connect(gain);
      } else {
        src.connect(gain);
      }

      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch {
      // ignore fallback environments without AudioBuffer
    }
  }

  public playLeverPull() {
    this.playTone(170, 0.1, 'sawtooth', 0.14, 0, 95);
    this.playTone(280, 0.08, 'triangle', 0.12, 0.05, 420);
  }

  public playReelStop(colIndex: number) {
    const baseFreq = 140 + colIndex * 24;
    this.playTone(baseFreq, 0.08, 'triangle', 0.14, 0, baseFreq * 0.72);
  }

  /** Musical harmonic pattern hit tuned by symbol group and step index */
  public playPatternHit(
    stepIndex: number,
    isBig: boolean,
    symbolId?: CoreSymbolId
  ) {
    // Cohesive C-Major Pentatonic / Lydian scale across 2 octaves
    const majorScale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const brightScale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const richScale = [329.63, 392.0, 440.0, 523.25, 659.25, 783.99, 987.77, 1174.66];

    const isTreasure = symbolId === 'seven' || symbolId === 'diamond';
    const isMedium = symbolId === 'bell' || symbolId === 'chest';
    const activeScale = isTreasure ? brightScale : isMedium ? richScale : majorScale;
    const freq = activeScale[Math.min(stepIndex, activeScale.length - 1)];

    const leadOsc: OscillatorType = isTreasure ? 'sine' : isMedium ? 'triangle' : 'triangle';
    this.playTone(freq, isBig ? 0.34 : 0.22, leadOsc, isBig ? 0.2 : 0.16, 0, undefined, 0.45);
    // Gentle fifth/octave overtone for musical richness
    this.playTone(
      freq * (isTreasure ? 2 : 1.5),
      isBig ? 0.32 : 0.2,
      'sine',
      isBig ? 0.12 : 0.08,
      0.035,
      undefined,
      0.4
    );
    if (isBig) {
      this.playTone(freq * 1.25, 0.28, 'sine', 0.1, 0.075, undefined, 0.45);
    }
  }

  /** Play attached Casino Jackpot audio (~1.5s) + radiant synth swell */
  public playJackpot() {
    this.duckBgm(1750);
    if (this.muted) return;

    let playedCustomFile = false;
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      try {
        this.stopJackpotSfx();
        if (!this.jackpotAudio) {
          const audio = new Audio(JACKPOT_SFX_PATH);
          audio.preload = 'auto';
          this.jackpotAudio = audio;
        }
        const audio = this.jackpotAudio;
        audio.currentTime = 0;
        const peakVol = 0.56;
        audio.volume = peakVol;
        audio.muted = false;
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
        playedCustomFile = true;

        // Smooth fade-out around 1.25s -> 1.55s so the ~1.5s jackpot burst cuts cleanly
        this.jackpotStopTimer = setTimeout(() => {
          const startFade = Date.now();
          const fadeMs = 260;
          this.jackpotFadeInterval = setInterval(() => {
            const elapsed = Date.now() - startFade;
            const ratio = Math.max(0, 1 - elapsed / fadeMs);
            if (this.jackpotAudio) {
              this.jackpotAudio.volume = peakVol * ratio;
            }
            if (ratio <= 0) {
              this.stopJackpotSfx();
            }
          }, 30);
        }, 1260);
      } catch {
        playedCustomFile = false;
      }
    }

    if (!playedCustomFile) {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.36, 'triangle', 0.22, idx * 0.065);
        this.playTone(n * 0.5, 0.36, 'sine', 0.14, idx * 0.065);
      });
    }
  }

  public playCoinGain() {
    this.playTone(783.99, 0.12, 'sine', 0.13, 0, undefined, 0.4);
    this.playTone(987.77, 0.14, 'sine', 0.14, 0.055, undefined, 0.4);
    this.playTone(1318.51, 0.22, 'sine', 0.16, 0.11, undefined, 0.45);
  }

  /** Heavy tactile Red Button dome slam + plasma surge */
  public playRedButton() {
    this.duckBgm(750);
    this.playNoiseBurst(0.08, 0.22, 0, 500, 'lowpass');
    this.playTone(140, 0.14, 'square', 0.24, 0, 48);
    this.playTone(88, 0.18, 'triangle', 0.26, 0.01, 42);
    this.playTone(230, 0.28, 'sawtooth', 0.18, 0.04, 920);
    this.playTone(920, 0.18, 'triangle', 0.2, 0.16, 1380);
    this.playTone(1380, 0.24, 'sine', 0.18, 0.22);
  }

  /** Crisp ticket-register latch + rarity chime when buying a Charm */
  public playCharmBuy(rarity: Rarity = 'common') {
    this.playTone(340, 0.05, 'square', 0.13, 0, 580);
    this.playTone(720, 0.07, 'triangle', 0.15, 0.03);

    if (rarity === 'legendary') {
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.28, 'triangle', 0.18, 0.05 + idx * 0.042);
      });
    } else if (rarity === 'epic') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.22, 'triangle', 0.17, 0.05 + idx * 0.042);
      });
    } else if (rarity === 'rare') {
      this.playTone(587.33, 0.14, 'triangle', 0.16, 0.05);
      this.playTone(880, 0.18, 'sine', 0.17, 0.095);
    } else {
      this.playTone(523.25, 0.11, 'triangle', 0.15, 0.05);
      this.playTone(783.99, 0.15, 'sine', 0.16, 0.09);
    }
  }

  public playBuy() {
    this.playTone(440, 0.09, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.16, 0.055);
  }

  /**
   * Distinct, unmistakable signature audio cue for each of the 19 Traits.
   * Ducks BGM briefly so every instrument & rhythm stands out cleanly.
   */
  public playTraitActivate(traitId: TraitId) {
    this.duckBgm(1050);

    switch (traitId) {
      case 'orchard': {
        this.playTone(220, 0.08, 'sine', 0.28, 0, 720, 0.2);
        this.playTone(280, 0.08, 'sine', 0.28, 0.08, 860, 0.2);
        this.playTone(340, 0.09, 'sine', 0.28, 0.16, 980, 0.2);
        this.playNoiseBurst(0.14, 0.14, 0.05, 2400, 'highpass');
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
          this.playTone(n, 0.28, 'triangle', 0.22, 0.22 + i * 0.055, undefined, 0.45);
        });
        break;
      }
      case 'gilded': {
        [880, 1318.51, 1760, 2093].forEach((n, i) => {
          this.playTone(n, 0.55, 'sine', 0.24, i * 0.065, undefined, 0.4);
          this.playTone(n * 1.498, 0.42, 'triangle', 0.13, i * 0.065, undefined, 0.3);
        });
        this.playTone(2637, 0.45, 'sine', 0.15, 0.26);
        break;
      }
      case 'geometer': {
        this.playTone(1320, 0.18, 'square', 0.16, 0, 330, 0.3);
        this.playTone(330, 0.22, 'sawtooth', 0.18, 0.14, 1320, 0.4);
        [440, 659.25, 987.77, 1318.51].forEach((n, i) => {
          this.playTone(n, 0.22, 'square', 0.13, 0.28 + i * 0.05, undefined, 0.45);
        });
        break;
      }
      case 'fortune': {
        [0, 0.045, 0.09, 0.135].forEach((t, idx) => {
          this.playNoiseBurst(0.03, 0.2, t, 1800 + idx * 300, 'bandpass');
          this.playTone(540 + idx * 90, 0.035, 'square', 0.12, t);
        });
        [587.33, 739.99, 880, 1174.66, 1479.98, 1760].forEach((n, i) => {
          this.playTone(n, 0.34, 'sine', 0.22, 0.18 + i * 0.045, undefined, 0.5);
        });
        break;
      }
      case 'clockwork': {
        [0, 0.07, 0.13, 0.18, 0.225].forEach((t, i) => {
          this.playNoiseBurst(0.028, 0.22, t, 2600, 'highpass');
          this.playTone(340 + i * 75, 0.045, 'square', 0.18, t, 210);
        });
        this.playTone(587.33, 0.32, 'triangle', 0.25, 0.28, 880, 0.5);
        this.playTone(1174.66, 0.42, 'sine', 0.22, 0.34, undefined, 0.5);
        break;
      }
      case 'tycoon': {
        this.playNoiseBurst(0.09, 0.24, 0, 1200, 'bandpass');
        this.playTone(185, 0.11, 'square', 0.22, 0, 110);
        [1318.51, 1760, 2093, 2637.02].forEach((n, i) => {
          this.playTone(n, 0.35, 'sine', 0.22, 0.11 + i * 0.055, undefined, 0.45);
          this.playTone(n * 0.5, 0.26, 'triangle', 0.12, 0.11 + i * 0.055);
        });
        break;
      }
      case 'cursed': {
        this.playTone(82, 0.16, 'sine', 0.34, 0, 48);
        this.playTone(95, 0.22, 'sine', 0.36, 0.16, 44);
        this.playTone(110, 0.48, 'sawtooth', 0.2, 0.18, 92, 0.5);
        this.playTone(233.08, 0.42, 'sawtooth', 0.16, 0.22, 220, 0.5);
        this.playTone(329.63, 0.45, 'triangle', 0.18, 0.26);
        break;
      }
      case 'hex666': {
        this.playNoiseBurst(0.25, 0.18, 0, 400, 'lowpass');
        this.playTone(92.5, 0.52, 'sawtooth', 0.24, 0, 73.42, 0.55);
        this.playTone(185, 0.48, 'sawtooth', 0.2, 0.08, undefined, 0.5);
        this.playTone(261.63, 0.5, 'square', 0.15, 0.14);
        this.playTone(554.37, 0.48, 'sine', 0.2, 0.18);
        break;
      }
      case 'scholar': {
        this.playNoiseBurst(0.16, 0.18, 0, 3200, 'bandpass');
        [392, 493.88, 587.33, 739.99, 987.77].forEach((n, i) => {
          this.playTone(n, 0.42, 'triangle', 0.21, 0.08 + i * 0.06, undefined, 0.5);
          this.playTone(n * 0.5, 0.36, 'sine', 0.12, 0.08 + i * 0.06);
        });
        break;
      }
      case 'alchemist': {
        [0, 0.075, 0.15, 0.22].forEach((t, i) => {
          this.playTone(220 + i * 90, 0.09, 'sine', 0.26, t, 520 + i * 160, 0.25);
        });
        this.playTone(987.77, 0.42, 'triangle', 0.22, 0.28, undefined, 0.5);
        this.playTone(1479.98, 0.45, 'sine', 0.2, 0.34, undefined, 0.5);
        break;
      }
      case 'ambush': {
        this.playNoiseBurst(0.2, 0.26, 0, 4200, 'highpass');
        this.playTone(1600, 0.22, 'sawtooth', 0.18, 0.02, 420, 0.25);
        this.playTone(1864.66, 0.32, 'triangle', 0.22, 0.09, 1760, 0.4);
        this.playTone(98, 0.26, 'triangle', 0.32, 0.16, 42);
        break;
      }
      case 'harmony': {
        [261.63, 329.63, 392, 493.88, 587.33, 783.99].forEach((n, i) => {
          this.playTone(n, 0.72, 'sine', 0.16, i * 0.035, undefined, 0.55);
          this.playTone(n * 1.005, 0.65, 'triangle', 0.1, i * 0.035, undefined, 0.55);
        });
        break;
      }
      case 'tribute': {
        this.playTone(145, 0.12, 'triangle', 0.26, 0, 230);
        [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
          this.playTone(n, 0.36, 'triangle', 0.24, 0.09 + i * 0.07, undefined, 0.5);
          this.playTone(n * 0.5, 0.32, 'sine', 0.14, 0.09 + i * 0.07);
        });
        break;
      }
      case 'contraband': {
        this.playNoiseBurst(0.32, 0.34, 0, 320, 'lowpass');
        this.playTone(115, 0.32, 'sawtooth', 0.3, 0, 34, 0.3);
        this.playTone(392, 0.26, 'square', 0.16, 0.16, undefined, 0.45);
        this.playTone(587.33, 0.36, 'sawtooth', 0.18, 0.24, undefined, 0.5);
        break;
      }
      case 'blessed': {
        [659.25, 783.99, 987.77, 1318.51, 1567.98, 1975.53].forEach((n, i) => {
          this.playTone(n, 0.45, 'sine', 0.21, i * 0.055, undefined, 0.5);
          this.playTone(n * 0.5, 0.4, 'triangle', 0.11, i * 0.055, undefined, 0.45);
        });
        break;
      }
      case 'exorcist': {
        this.playTone(523.25, 0.65, 'sine', 0.24, 0, undefined, 0.45);
        this.playTone(1046.5, 0.65, 'sine', 0.22, 0.05, undefined, 0.45);
        this.playTone(1567.98, 0.6, 'triangle', 0.16, 0.1, undefined, 0.45);
        this.playTone(2093, 0.65, 'sine', 0.18, 0.16, undefined, 0.5);
        break;
      }
      case 'archfiend': {
        this.playNoiseBurst(0.22, 0.24, 0, 480, 'lowpass');
        this.playTone(73.42, 0.58, 'sawtooth', 0.28, 0, 58, 0.55);
        [220, 329.63, 440, 659.25].forEach((n, i) => {
          this.playTone(n, 0.48, 'sawtooth', 0.17, 0.1 + i * 0.06, undefined, 0.55);
        });
        break;
      }
      case 'sovereign': {
        this.playNoiseBurst(0.14, 0.2, 0, 1200, 'bandpass');
        [392, 523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((n, i) => {
          this.playTone(n, 0.52, 'sawtooth', 0.18, i * 0.075, undefined, 0.55);
          this.playTone(n * 0.5, 0.52, 'triangle', 0.2, i * 0.075, undefined, 0.55);
        });
        break;
      }
      case 'doomsday_dice': {
        [0, 0.05, 0.1].forEach((t, i) => {
          this.playNoiseBurst(0.035, 0.18, t, 1800 + i * 400, 'bandpass');
          this.playTone(392 + i * 110, 0.07, 'triangle', 0.16, t);
        });
        [523.25, 659.25, 987.77].forEach((n, i) => {
          this.playTone(n, 0.34, 'sine', 0.18, 0.14 + i * 0.055, undefined, 0.45);
        });
        break;
      }
      case 'aegis': {
        this.playNoiseBurst(0.1, 0.16, 0, 2200, 'bandpass');
        [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
          this.playTone(n, 0.38, 'triangle', 0.2, i * 0.055, undefined, 0.45);
          this.playTone(n * 1.5, 0.28, 'sine', 0.1, 0.02 + i * 0.055, undefined, 0.45);
        });
        break;
      }
      case 'bloodfury': {
        this.playNoiseBurst(0.18, 0.24, 0, 520, 'lowpass');
        this.playTone(98, 0.42, 'sawtooth', 0.24, 0, 72, 0.5);
        [246.94, 311.13, 392, 493.88].forEach((n, i) => {
          this.playTone(n, 0.36, 'sawtooth', 0.16, 0.06 + i * 0.05, undefined, 0.5);
        });
        break;
      }
      case 'four_horsemen': {
        // Galloping hoofbeats + apocalyptic war-horn fifths
        [0, 0.065, 0.115, 0.21, 0.275].forEach((t, i) => {
          this.playNoiseBurst(0.04, 0.22, t, 680 + (i % 2) * 260, 'bandpass');
        });
        [146.83, 220, 293.66, 349.23, 440].forEach((n, i) => {
          this.playTone(n, 0.42, 'sawtooth', 0.15, 0.08 + i * 0.055, undefined, 0.5);
        });
        break;
      }
      case 'beast_tamer': {
        // Playful primal chirp + ascending wild spirit chord
        this.playTone(392, 0.14, 'triangle', 0.2, 0, 587.33);
        [440, 554.37, 659.25, 880, 1108.73].forEach((n, i) => {
          this.playTone(n, 0.34, 'triangle', 0.17, 0.06 + i * 0.05, undefined, 0.45);
        });
        break;
      }
    }
  }

  /**
   * Single unified eating SFX per spin (never stacks/repeats even when eating multiple cells).
   * Species-tailored, warm, and pleasant for both baby and evolved Thần Thú.
   */
  public playBeastBite(
    beastId: BeastId = 'beast_deer',
    evolved: boolean = false,
    dragonForm: DragonEvolution | null = null
  ) {
    if (!evolved) {
      this.duckBgm(460);
      if (beastId === 'beast_cat') {
        // Cute kitten "nyam-pop!" + soft crispy nibble + tiny happy mew
        this.playFilteredTone(450, 0.085, 'sine', 0.18, 0, {
          endFreq: 720,
          filterFreq: 1800,
          attackSec: 0.012,
        });
        this.playNoiseBurst(0.032, 0.1, 0.016, 2600, 'bandpass', 0.008, 1.4);
        this.playFilteredTone(680, 0.15, 'triangle', 0.12, 0.06, {
          midFreq: 860,
          midTimeRatio: 0.4,
          endFreq: 620,
          filterFreq: 1450,
          filterEndFreq: 1050,
          attackSec: 0.022,
        });
        return;
      }

      if (beastId === 'beast_dragon') {
        // Playful baby drake crunchy nibble + warm puff + cheerful little chirp
        this.playFilteredTone(260, 0.095, 'triangle', 0.18, 0, {
          endFreq: 420,
          filterFreq: 820,
          attackSec: 0.012,
        });
        this.playNoiseBurst(0.045, 0.12, 0.014, 1500, 'bandpass', 0.008, 1.2);
        this.playFilteredTone(460, 0.12, 'triangle', 0.13, 0.06, {
          midFreq: 640,
          midTimeRatio: 0.45,
          endFreq: 520,
          filterFreq: 1200,
          attackSec: 0.018,
        });
        return;
      }

      // Baby Deer (Hươu Con): crisp fresh fruit/leaf nibble + sweet fawn pop
      this.playFilteredTone(420, 0.08, 'sine', 0.18, 0, {
        endFreq: 660,
        filterFreq: 1650,
        attackSec: 0.012,
      });
      this.playNoiseBurst(0.036, 0.11, 0.015, 2200, 'bandpass', 0.008, 1.5);
      this.playFilteredTone(740, 0.12, 'sine', 0.14, 0.06, {
        midFreq: 940,
        midTimeRatio: 0.42,
        endFreq: 840,
        filterFreq: 1900,
        attackSec: 0.018,
      });
      return;
    }

    // Evolved Thần Thú eating SFX: distinct, dignified, and genuinely pleasant per species
    this.duckBgm(640);

    if (beastId === 'beast_deer') {
      // Bạch Lộc Trường Sinh: serene sacred forest spirit absorption — warm harp + leafy whisper + emerald chime
      this.playFilteredTone(261.63, 0.22, 'triangle', 0.16, 0, {
        endFreq: 329.63,
        filterFreq: 860,
        filterEndFreq: 620,
        attackSec: 0.018,
        sustainRatio: 0.4,
      });
      this.playNoiseBurst(0.08, 0.075, 0.01, 1550, 'bandpass', 0.022, 1.8);
      this.playFilteredTone(523.25, 0.2, 'sine', 0.14, 0.04, {
        endFreq: 659.25,
        filterFreq: 1900,
        attackSec: 0.016,
      });
      this.playTone(987.77, 0.24, 'sine', 0.095, 0.085, 1046.5, 0.4);
      return;
    }

    if (beastId === 'beast_cat') {
      // Mèo Thần Tài: crisp playful lucky-cat bite + auspicious golden shrine bell & coin clink
      this.playFilteredTone(340, 0.095, 'triangle', 0.17, 0, {
        endFreq: 540,
        filterFreq: 1250,
        attackSec: 0.012,
      });
      this.playNoiseBurst(0.045, 0.11, 0.012, 1950, 'bandpass', 0.008, 1.6);
      this.playTone(1046.5, 0.22, 'sine', 0.13, 0.045, undefined, 0.45);
      this.playTone(1567.98, 0.26, 'sine', 0.1, 0.085, undefined, 0.48);
      this.playFilteredTone(520, 0.15, 'triangle', 0.085, 0.06, {
        midFreq: 660,
        midTimeRatio: 0.42,
        endFreq: 480,
        filterFreq: 1250,
        attackSec: 0.02,
      });
      return;
    }

    // Evolved Dragons (Water / Ice / Fire)
    if (dragonForm === 'water') {
      // Thủy Long Vương: smooth oceanic wave gulp + watery bubble sweep + jade pearl chime
      this.playFilteredTone(138, 0.24, 'sine', 0.2, 0, {
        midFreq: 188,
        midTimeRatio: 0.4,
        endFreq: 118,
        filterFreq: 420,
        attackSec: 0.022,
      });
      this.playNoiseBurst(0.14, 0.1, 0.012, 760, 'bandpass', 0.025, 1.8);
      this.playFilteredTone(330, 0.15, 'sine', 0.14, 0.045, {
        endFreq: 640,
        filterFreq: 1400,
        attackSec: 0.015,
      });
      this.playTone(783.99, 0.22, 'sine', 0.09, 0.1, 880, 0.4);
      return;
    }

    if (dragonForm === 'ice') {
      // Hàn Băng Long: crisp glacial frost-crystal crunch + frosty glassy bell sparkle
      this.playFilteredTone(148, 0.18, 'triangle', 0.18, 0, {
        endFreq: 86,
        filterFreq: 380,
        attackSec: 0.012,
      });
      this.playNoiseBurst(0.075, 0.13, 0.01, 2900, 'bandpass', 0.008, 2.2);
      this.playTone(1174.66, 0.2, 'sine', 0.12, 0.04, 1046.5, 0.42);
      this.playTone(1760.0, 0.24, 'sine', 0.09, 0.08, 1567.98, 0.45);
      return;
    }

    // Viêm Ngục Long (Fire Dragon, or default evolved dragon): deep warm volcanic jaw chomp — rich, zero harsh buzz
    this.playFilteredTone(112, 0.26, 'sine', 0.22, 0, {
      endFreq: 56,
      filterFreq: 260,
      attackSec: 0.014,
      sustainRatio: 0.35,
    });
    this.playFilteredTone(158, 0.24, 'sawtooth', 0.12, 0.012, {
      midFreq: 142,
      midTimeRatio: 0.4,
      endFreq: 96,
      filterType: 'lowpass',
      filterFreq: 340,
      filterEndFreq: 210,
      filterQ: 1.4,
      vibratoRate: 17,
      vibratoDepth: 6,
      attackSec: 0.02,
    });
    this.playNoiseBurst(0.16, 0.14, 0.014, 520, 'lowpass', 0.022, 1.0);
    this.playFilteredTone(293.66, 0.16, 'triangle', 0.09, 0.07, {
      endFreq: 220,
      filterFreq: 680,
      attackSec: 0.018,
    });
  }

  /** Subtle species-matched XP absorption shimmer when eaten orbs arrive at the Beast card */
  public playBeastChomp(
    beastId: BeastId = 'beast_deer',
    evolved: boolean = false,
    dragonForm: DragonEvolution | null = null
  ) {
    if (!evolved) {
      // Gentle cute twinkling XP chime
      this.playTone(880, 0.095, 'sine', 0.11, 0, 1174.66, 0.35);
      this.playTone(1318.51, 0.13, 'sine', 0.09, 0.042, 1567.98, 0.4);
      return;
    }

    if (beastId === 'beast_deer') {
      this.playTone(587.33, 0.16, 'sine', 0.11, 0, 783.99, 0.4);
      this.playTone(1174.66, 0.2, 'sine', 0.08, 0.045, undefined, 0.45);
      return;
    }

    if (beastId === 'beast_cat') {
      this.playTone(1046.5, 0.14, 'sine', 0.11, 0, 1318.51, 0.4);
      this.playTone(1567.98, 0.18, 'sine', 0.085, 0.045, undefined, 0.45);
      return;
    }

    if (dragonForm === 'water') {
      this.playTone(440, 0.16, 'sine', 0.11, 0, 587.33, 0.4);
      this.playTone(880, 0.18, 'sine', 0.08, 0.05, 987.77, 0.4);
      return;
    }

    if (dragonForm === 'ice') {
      this.playTone(1318.51, 0.14, 'sine', 0.1, 0, 1567.98, 0.4);
      this.playTone(2093.0, 0.18, 'sine', 0.07, 0.045, undefined, 0.45);
      return;
    }

    // Fire dragon warm resonant XP absorb
    this.playFilteredTone(220, 0.18, 'triangle', 0.13, 0, {
      endFreq: 293.66,
      filterFreq: 680,
      attackSec: 0.015,
    });
    this.playTone(587.33, 0.18, 'sine', 0.09, 0.045, 659.25, 0.4);
  }

  /**
   * Gentle, pleasant ambient idle vocalization for the player's active Thần Thú.
   * Carefully volume-balanced (~0.075–0.11) to sit cozily alongside the 0.15 BGM.
   */
  public playBeastIdleCry(
    beastId: BeastId,
    evolved: boolean = false,
    dragonForm: DragonEvolution | null = null
  ) {
    if (this.muted) return;

    if (beastId === 'beast_cat') {
      if (!evolved) {
        // Adorable soft kitten "meo~ meo~" with warm vocal formant sweep
        const doubleMeow = Math.random() < 0.62;
        this.playFilteredTone(590, 0.24, 'triangle', 0.09, 0, {
          midFreq: 830,
          midTimeRatio: 0.38,
          endFreq: 510,
          filterType: 'lowpass',
          filterFreq: 1150,
          filterMidFreq: 1750,
          filterEndFreq: 880,
          filterQ: 2.0,
          vibratoRate: 6.5,
          vibratoDepth: 8,
          attackSec: 0.038,
          sustainRatio: 0.55,
        });
        this.playFilteredTone(1180, 0.2, 'sine', 0.032, 0.015, {
          midFreq: 1660,
          midTimeRatio: 0.38,
          endFreq: 1020,
          filterFreq: 2200,
          attackSec: 0.04,
        });

        if (doubleMeow) {
          this.playFilteredTone(630, 0.26, 'triangle', 0.082, 0.3, {
            midFreq: 880,
            midTimeRatio: 0.36,
            endFreq: 530,
            filterType: 'lowpass',
            filterFreq: 1200,
            filterMidFreq: 1850,
            filterEndFreq: 900,
            filterQ: 2.0,
            vibratoRate: 6.5,
            vibratoDepth: 8,
            attackSec: 0.038,
            sustainRatio: 0.52,
          });
        }
        return;
      }

      // Mèo Thần Tài: warm aristocratic "myaoo~" + delicate tiny lucky shrine bell
      this.playFilteredTone(435, 0.34, 'triangle', 0.095, 0, {
        midFreq: 625,
        midTimeRatio: 0.38,
        endFreq: 385,
        filterType: 'lowpass',
        filterFreq: 920,
        filterMidFreq: 1450,
        filterEndFreq: 760,
        filterQ: 1.9,
        vibratoRate: 5.8,
        vibratoDepth: 7,
        attackSec: 0.045,
        sustainRatio: 0.58,
      });
      this.playFilteredTone(870, 0.28, 'sine', 0.035, 0.02, {
        midFreq: 1250,
        midTimeRatio: 0.38,
        endFreq: 770,
        filterFreq: 1800,
        attackSec: 0.045,
      });
      this.playTone(1567.98, 0.22, 'sine', 0.048, 0.26, undefined, 0.45);
      return;
    }

    if (beastId === 'beast_deer') {
      if (!evolved) {
        // Sweet gentle baby fawn bleat
        this.playFilteredTone(485, 0.26, 'triangle', 0.088, 0, {
          midFreq: 615,
          midTimeRatio: 0.4,
          endFreq: 515,
          filterType: 'lowpass',
          filterFreq: 1120,
          filterMidFreq: 1480,
          filterEndFreq: 980,
          filterQ: 1.6,
          vibratoRate: 7.5,
          vibratoDepth: 11,
          attackSec: 0.035,
          sustainRatio: 0.56,
        });
        this.playFilteredTone(970, 0.2, 'sine', 0.03, 0.02, {
          midFreq: 1230,
          midTimeRatio: 0.4,
          endFreq: 1030,
          filterFreq: 1900,
          attackSec: 0.035,
        });
        return;
      }

      // Bạch Lộc Trường Sinh: serene ethereal forest stag flute-call + faint emerald chime
      this.playFilteredTone(329.63, 0.42, 'sine', 0.095, 0, {
        midFreq: 440.0,
        midTimeRatio: 0.44,
        endFreq: 392.0,
        filterType: 'lowpass',
        filterFreq: 980,
        filterEndFreq: 760,
        vibratoRate: 5.2,
        vibratoDepth: 6,
        attackSec: 0.06,
        sustainRatio: 0.62,
      });
      this.playFilteredTone(659.25, 0.36, 'triangle', 0.042, 0.03, {
        midFreq: 880.0,
        midTimeRatio: 0.44,
        endFreq: 783.99,
        filterFreq: 1350,
        attackSec: 0.06,
      });
      this.playTone(1174.66, 0.28, 'sine', 0.038, 0.28, undefined, 0.45);
      return;
    }

    // Beast Dragon
    if (!evolved) {
      // Cute playful baby dragon purr-growl + tiny warm breath puff
      this.playFilteredTone(188, 0.32, 'triangle', 0.1, 0, {
        midFreq: 235,
        midTimeRatio: 0.42,
        endFreq: 168,
        filterType: 'lowpass',
        filterFreq: 480,
        filterMidFreq: 620,
        filterEndFreq: 360,
        filterQ: 1.5,
        vibratoRate: 18,
        vibratoDepth: 9,
        attackSec: 0.045,
        sustainRatio: 0.58,
      });
      this.playFilteredTone(94, 0.3, 'sine', 0.08, 0.01, {
        midFreq: 118,
        midTimeRatio: 0.42,
        endFreq: 84,
        filterFreq: 260,
        attackSec: 0.045,
      });
      this.playNoiseBurst(0.11, 0.042, 0.22, 680, 'lowpass', 0.025, 1.0);
      return;
    }

    // Evolved Dragons: warm, smooth, resonant low dragon growl (heavily lowpass-filtered — cozy & majestic, never harsh)
    const baseFreq = dragonForm === 'ice' ? 112 : dragonForm === 'water' ? 98 : 90;
    const peakFreq = dragonForm === 'ice' ? 132 : dragonForm === 'water' ? 116 : 106;
    const endFreq = dragonForm === 'ice' ? 92 : dragonForm === 'water' ? 80 : 72;

    this.playFilteredTone(baseFreq, 0.48, 'sine', 0.11, 0, {
      midFreq: peakFreq,
      midTimeRatio: 0.38,
      endFreq,
      filterType: 'lowpass',
      filterFreq: 240,
      vibratoRate: 15,
      vibratoDepth: 4,
      attackSec: 0.065,
      sustainRatio: 0.62,
    });
    this.playFilteredTone(baseFreq * 1.5, 0.44, 'sawtooth', 0.068, 0.015, {
      midFreq: peakFreq * 1.5,
      midTimeRatio: 0.38,
      endFreq: endFreq * 1.5,
      filterType: 'lowpass',
      filterFreq: 300,
      filterMidFreq: 360,
      filterEndFreq: 210,
      filterQ: 1.4,
      vibratoRate: 16,
      vibratoDepth: 6,
      attackSec: 0.07,
      sustainRatio: 0.58,
    });

    // Subtle elemental exhale tail matching Water / Ice / Fire
    if (dragonForm === 'water') {
      this.playNoiseBurst(0.18, 0.048, 0.18, 700, 'bandpass', 0.04, 1.8);
      this.playTone(587.33, 0.22, 'sine', 0.042, 0.3, 659.25, 0.4);
    } else if (dragonForm === 'ice') {
      this.playNoiseBurst(0.15, 0.045, 0.16, 2300, 'bandpass', 0.035, 2.2);
      this.playTone(1318.51, 0.22, 'sine', 0.04, 0.28, 1174.66, 0.42);
    } else {
      // Fire Dragon warm hearth ember exhale
      this.playNoiseBurst(0.22, 0.065, 0.16, 460, 'lowpass', 0.045, 1.0);
    }
  }

  /** Signature elemental SFX when an evolved Divine Beast triggers its active grid skill */
  public playBeastSkill(kind: BeastSkillKind) {
    this.duckBgm(950);
    switch (kind) {
      case 'fire_scorch': {
        // Blazing hellfire ignition roar + crackling embers + molten burst
        this.playNoiseBurst(0.36, 0.34, 0, 520, 'lowpass');
        this.playNoiseBurst(0.18, 0.22, 0.06, 2900, 'highpass');
        this.playTone(165, 0.32, 'sawtooth', 0.24, 0, 420, 0.45);
        this.playTone(110, 0.42, 'sawtooth', 0.26, 0.12, 58, 0.4);
        this.playTone(587.33, 0.24, 'triangle', 0.16, 0.22, 880, 0.4);
        break;
      }
      case 'ice_freeze': {
        // Piercing glacial wind + crystalline shattering freeze chimes
        this.playNoiseBurst(0.28, 0.24, 0, 3600, 'highpass');
        [1567.98, 2093.0, 2637.02, 3135.96].forEach((n, idx) => {
          this.playTone(n, 0.32, 'sine', 0.16, idx * 0.045, n * 0.96, 0.45);
          this.playTone(n * 0.5, 0.26, 'triangle', 0.09, idx * 0.045);
        });
        break;
      }
      case 'water_morph': {
        // Swirling aquatic cleanse wave + shimmering droplet pop
        this.playNoiseBurst(0.26, 0.22, 0, 950, 'bandpass');
        [329.63, 440, 587.33, 880].forEach((n, idx) => {
          this.playTone(n, 0.24, 'sine', 0.17, idx * 0.045, n * 1.18, 0.4);
        });
        break;
      }
      case 'water_tidal_release': {
        // Grand crashing tsunami surge + radiant ocean chord
        this.playNoiseBurst(0.55, 0.34, 0, 620, 'lowpass');
        this.playTone(98, 0.45, 'triangle', 0.26, 0, 146.83, 0.5);
        [392, 493.88, 587.33, 783.99, 1046.5, 1318.51].forEach((n, idx) => {
          this.playTone(n, 0.42, 'sine', 0.18, 0.08 + idx * 0.045, undefined, 0.48);
        });
        break;
      }
      case 'deer_blessing': {
        // Ethereal sacred forest emerald harp cascade
        [523.25, 659.25, 783.99, 987.77, 1318.51].forEach((n, idx) => {
          this.playTone(n, 0.38, 'sine', 0.17, idx * 0.05, undefined, 0.5);
          this.playTone(n * 0.5, 0.3, 'triangle', 0.1, idx * 0.05);
        });
        break;
      }
      case 'cat_fortune': {
        // Auspicious Maneki-Neko shrine bell + cascading golden coin chimes
        [1046.5, 1318.51, 1567.98, 2093.0].forEach((n, idx) => {
          this.playTone(n, 0.34, 'sine', 0.18, idx * 0.048, undefined, 0.45);
          this.playTone(n * 1.498, 0.22, 'triangle', 0.09, idx * 0.048);
        });
        break;
      }
    }
  }

  /** Radiant evolution fanfare when a Thần Thú reaches Lv.10 and evolves */
  public playBeastEvolve() {
    this.duckBgm(1100);
    [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((n, i) => {
      this.playTone(n, 0.36, 'triangle', 0.18, i * 0.065);
      this.playTone(n * 1.5, 0.24, 'sine', 0.09, 0.02 + i * 0.065);
    });
  }

  public playShieldGain() {
    this.playTone(587.33, 0.16, 'triangle', 0.16, 0, 783.99);
    this.playTone(1174.66, 0.22, 'sine', 0.12, 0.06, 1318.51);
  }

  public playShieldBlock() {
    this.playNoiseBurst(0.08, 0.22, 0, 2400, 'bandpass');
    this.playTone(440, 0.16, 'triangle', 0.2, 0, 659.25);
    this.playTone(880, 0.22, 'sine', 0.15, 0.04, 1046.5);
  }

  public playHeal() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this.playTone(n, 0.22, 'sine', 0.15, i * 0.045);
    });
  }

  public playBloodPact() {
    this.playNoiseBurst(0.09, 0.18, 0, 420, 'lowpass');
    this.playTone(146.83, 0.22, 'sawtooth', 0.18, 0, 98);
    this.playTone(220, 0.18, 'triangle', 0.13, 0.05, 164.81);
  }

  public playLevelUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'triangle', 0.18, i * 0.07);
    });
  }

  public playDeadlineClear() {
    this.duckBgm(800);
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      this.playTone(n, 0.3, 'sine', 0.2, i * 0.08);
    });
  }

  public playBossWarning() {
    this.duckBgm(800);
    this.playTone(110, 0.34, 'sawtooth', 0.18, 0, 92);
    this.playTone(104, 0.4, 'sawtooth', 0.16, 0.24, 82);
  }

  public playGameOver() {
    const notes = [330, 293.66, 246.94, 196];
    notes.forEach((n, i) => {
      this.playTone(n, 0.32, 'triangle', 0.18, i * 0.13);
    });
  }

  public playDrySpin() {
    this.playTone(165, 0.11, 'sine', 0.08, 0, 130);
  }

  public playSixSixSix() {
    this.duckBgm(900);
    this.playTone(130.81, 0.28, 'sawtooth', 0.22, 0, 92.5);
    this.playTone(185.0, 0.28, 'sawtooth', 0.18, 0.09, 130.81);
    this.playTone(92.5, 0.46, 'sawtooth', 0.24, 0.18, 65.41);
  }

  public playSixReversed() {
    this.duckBgm(900);
    const notes = [293.66, 440, 587.33, 880, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, 0.32, 'sawtooth', 0.16, i * 0.055);
      this.playTone(n * 0.5, 0.32, 'triangle', 0.15, i * 0.055);
    });
  }

  public playDeityAwaken() {
    this.duckBgm(1500);
    this.playTone(98.0, 0.72, 'triangle', 0.24, 0, 82.41);
    this.playTone(146.83, 0.65, 'sawtooth', 0.11, 0.05);
    const notes = [293.66, 369.99, 440, 587.33, 659.25, 880, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, 0.42, 'triangle', 0.17, 0.08 + i * 0.065);
      this.playTone(n * 1.5, 0.28, 'sine', 0.08, 0.11 + i * 0.065);
    });
  }

  public playDeityTrigger() {
    this.playTone(587.33, 0.16, 'triangle', 0.13, 0, 880);
    this.playTone(880, 0.2, 'sine', 0.1, 0.055, 1174.66);
  }

  /** Distinct metallic-chime achievement unlock cue scaled by difficulty tier */
  public playAchievementUnlock(
    difficulty: 'easy' | 'medium' | 'hard' | 'very_hard' | 'nightmare',
    isTrueVictory: boolean = false
  ) {
    if (isTrueVictory) {
      this.duckBgm(2200);
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
      chord.forEach((n, i) => {
        this.playTone(n, 0.58, 'triangle', 0.16, i * 0.065);
        this.playTone(n * 1.5, 0.38, 'sine', 0.09, 0.03 + i * 0.065);
      });
      this.playTone(1567.98, 0.72, 'sine', 0.14, 0.56);
      return;
    }

    if (difficulty === 'nightmare') {
      this.duckBgm(1200);
      const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
      notes.forEach((n, i) => {
        this.playTone(n, 0.34, 'triangle', 0.15, i * 0.055);
        this.playTone(n * 0.5, 0.32, 'sine', 0.08, i * 0.055);
      });
      return;
    }

    if (difficulty === 'very_hard') {
      this.duckBgm(800);
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => {
        this.playTone(n, 0.26, 'triangle', 0.14, i * 0.05);
        this.playTone(n * 2, 0.14, 'sine', 0.05, 0.02 + i * 0.05);
      });
      return;
    }

    if (difficulty === 'hard') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, 0.22, 'triangle', 0.13, i * 0.055);
      });
      return;
    }

    if (difficulty === 'medium') {
      this.playTone(587.33, 0.16, 'triangle', 0.13, 0);
      this.playTone(739.99, 0.18, 'triangle', 0.13, 0.065);
      this.playTone(880.0, 0.26, 'sine', 0.12, 0.13);
      return;
    }

    // easy
    this.playTone(523.25, 0.14, 'sine', 0.13, 0);
    this.playTone(783.99, 0.22, 'triangle', 0.13, 0.075);
  }

  /** Anticipation pre-glow cue when a slot effect begins charging */
  public playEffectCharge(category: EffectMusicCategory, stepIndex: number = 0) {
    const transpose = Math.pow(1.059463, Math.min(stepIndex * 2, 7));
    switch (category) {
      case 'celestial':
        this.playTone(523.25 * transpose, 0.18, 'sine', 0.11, 0, 659.25 * transpose);
        break;
      case 'nature':
        this.playTone(392.0 * transpose, 0.16, 'triangle', 0.12, 0, 493.88 * transpose);
        break;
      case 'wealth':
        this.playTone(587.33 * transpose, 0.16, 'sine', 0.12, 0, 783.99 * transpose);
        break;
      case 'cosmic':
        this.playTone(440.0 * transpose, 0.16, 'triangle', 0.11, 0, 659.25 * transpose);
        break;
      case 'shadow':
        this.playTone(220.0 * transpose, 0.18, 'sawtooth', 0.09, 0, 293.66 * transpose);
        break;
      case 'doomsday':
        this.playNoiseBurst(0.035, 0.12, 0, 1750, 'bandpass');
        this.playTone(392.0 * transpose, 0.14, 'triangle', 0.11, 0.02, 523.25 * transpose);
        break;
    }
  }

  /** Musical rhythmic motif tailored per slot-effect category */
  public playRhythmicEffect(category: EffectMusicCategory, stepIndex: number = 0) {
    this.duckBgm(850);
    const stepShift = Math.pow(1.059463, (stepIndex % 4) * 2);

    switch (category) {
      case 'celestial': {
        // Ascending crystal harp triad + luminous high bell (Seraphiel / Michaelis / Imperator)
        [659.25, 783.99, 987.77, 1318.51].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.36, 'sine', 0.17, idx * 0.05, undefined, 0.45);
          this.playTone(f * 0.5, 0.28, 'triangle', 0.09, idx * 0.05, undefined, 0.4);
        });
        break;
      }
      case 'nature': {
        // Warm wooden marimba pentatonic arpeggio (Sylvanis / Orpheus)
        [392.0, 493.88, 587.33, 783.99].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.3, 'triangle', 0.18, idx * 0.055, undefined, 0.42);
          this.playTone(f * 1.5, 0.22, 'sine', 0.08, idx * 0.055 + 0.02);
        });
        break;
      }
      case 'wealth': {
        // Treasury chime & bright gold bell cascade (Midas / Plutus / Caishen / Hermes)
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.32, 'sine', 0.16, idx * 0.045, undefined, 0.4);
          this.playTone(f * 1.498, 0.2, 'triangle', 0.07, idx * 0.045);
        });
        break;
      }
      case 'cosmic': {
        // Quantized melodic synth + geometric sparkle (Euclidon / Thoth / Chronos / Tyche)
        [440.0, 554.37, 659.25, 880.0].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.26, 'triangle', 0.16, idx * 0.05, undefined, 0.45);
          this.playTone(f * 2, 0.2, 'sine', 0.07, idx * 0.05 + 0.02);
        });
        break;
      }
      case 'shadow': {
        // Crisp resonant slash chord resolving to clear musical fifth (Nyx / Baal / Abaddon / Lucifer / Kraken)
        this.playNoiseBurst(0.08, 0.14, 0, 3200, 'highpass');
        [293.66, 349.23, 440.0, 587.33].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.32, 'triangle', 0.16, idx * 0.045, undefined, 0.45);
          this.playTone(f * 0.5, 0.28, 'sawtooth', 0.08, idx * 0.045, undefined, 0.35);
        });
        break;
      }
      case 'doomsday': {
        // Playful rhythmic D6 percussive roll into harmonic cosmic chord (Azathoth / Doomsday Dice)
        [0, 0.05, 0.1].forEach((t, idx) => {
          this.playNoiseBurst(0.03, 0.15, t, 1900 + idx * 350, 'bandpass');
          this.playTone((440 + idx * 90) * stepShift, 0.055, 'triangle', 0.12, t);
        });
        [523.25, 659.25, 987.77, 1318.51].forEach((n, idx) => {
          this.playTone(n * stepShift, 0.32, 'sine', 0.15, 0.13 + idx * 0.045, undefined, 0.45);
        });
        break;
      }
    }
  }

  public playDiceRoll() {
    this.playRhythmicEffect('doomsday', 0);
  }

  /** Resume/unlock WebAudio context on first user gesture if browser started suspended */
  public unlockAudio() {
    this.ensureContext();
  }

  /** Play crisp retro pixel block drop + ascending musical blip for each title letter */
  public playTitleLetterDrop(letterIndex: number = 0): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    const pentatonicNotes = [
      392.0,   // H  (G4)
      440.0,   // Ầ  (A4)
      523.25,  // M  (C5)
      587.33,  // C  (D5)
      659.25,  // Ỏ  (E5)
      783.99,  // B  (G5)
      880.0,   // Ố  (A5)
      1046.5,  // N  (C6)
      1174.66, // L  (D6)
      1318.51, // Á  (E6)
    ];
    const note = pentatonicNotes[Math.max(0, Math.min(pentatonicNotes.length - 1, letterIndex))];

    // Subtle pixel landing thud
    this.playTone(155, 0.065, 'triangle', 0.12, 0, 68, 0.25);
    // Snappy arcade jump/bounce chime
    this.playTone(note * 0.78, 0.095, 'triangle', 0.14, 0.005, note, 0.45);
    this.playTone(note * 2, 0.06, 'sine', 0.045, 0.012, undefined, 0.35);
    return true;
  }

  /** Bright golden shimmer chord once all title letters have landed */
  public playTitleCompleteShimmer(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((freq, idx) => {
      this.playTone(freq, 0.42, 'sine', 0.11, idx * 0.036, undefined, 0.42);
      this.playTone(freq * 0.5, 0.3, 'triangle', 0.05, idx * 0.036, undefined, 0.35);
    });
    return true;
  }

  /** Unmistakable visceral impact + metallic alarm chime when losing HP */
  public playHpDamage(lethal: boolean = false) {
    this.duckBgm(lethal ? 1500 : 950);
    // Heavy low sub-bass thump
    this.playTone(115, lethal ? 0.55 : 0.34, 'sawtooth', 0.28, 0, lethal ? 38 : 48);
    // Crisp high impact transient crack
    this.playNoiseBurst(lethal ? 0.24 : 0.14, 0.24, 0.01, 1450, 'bandpass');
    // Sharp dissonant downward warning tones
    this.playTone(392, 0.18, 'square', 0.14, 0.03, 220);
    this.playTone(277.18, 0.24, 'sawtooth', 0.16, 0.11, 146.83);
    if (lethal) {
      this.playTone(146.83, 0.65, 'sawtooth', 0.22, 0.22, 65.41);
    }
  }
}

export const audioEngine = new VaultAudioEngine();
