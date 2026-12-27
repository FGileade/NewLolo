/**
 * ADVENTURES OF LOLO - GBA EDITION
 * Game Boy Advance Polyphonic Audio Synthesizer
 * Inspired by the rich soundscapes of The Legend of Zelda: The Minish Cap & Golden Sun
 */

import { WorldTheme } from './types';

export type VolumeLevel = 'Alto' | 'Médio' | 'Baixo';
const VOLUME_KEY = 'NEW_LOLO_VOLUME';
const VOLUME_GAIN: Record<VolumeLevel, number> = { Alto: 1, Médio: 0.55, Baixo: 0.25 };

function readVolume(): VolumeLevel {
  try {
    const saved = localStorage.getItem(VOLUME_KEY);
    return saved === 'Médio' || saved === 'Baixo' ? saved : 'Alto';
  } catch {
    return 'Alto';
  }
}

class GBASoundManager {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;

  private isMuted: boolean = false;
  private isMusicMuted: boolean = false;
  private volume: VolumeLevel = readVolume();
  private sfxVolume: number = 0.55;
  private musicVolume: number = 0.4;

  private isPlayingBgm: boolean = false;
  private bgmIntervalId: number | null = null;
  private bgmNoteIndex: number = 0;
  private currentWorld: WorldTheme = 'CASTLE';

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : VOLUME_GAIN[this.volume], this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // GBA warm DAC output filter (simulates GBA speaker / headphone warmth ~9kHz lowpass)
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(8500, this.ctx.currentTime);
      this.filterNode.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.filterNode);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.isMusicMuted ? 0 : this.musicVolume, this.ctx.currentTime);
      this.musicGain.connect(this.filterNode);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public enableAudio() {
    this.initContext();
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : VOLUME_GAIN[this.volume], this.ctx.currentTime);
    }
  }

  public getVolume(): VolumeLevel {
    return this.volume;
  }

  /** Passa para o próximo nível: Alto, Médio, Baixo. */
  public cycleVolume(): VolumeLevel {
    this.volume = this.volume === 'Alto' ? 'Médio' : this.volume === 'Médio' ? 'Baixo' : 'Alto';
    try { localStorage.setItem(VOLUME_KEY, this.volume); } catch { /* vale só nesta visita */ }
    this.setMute(this.isMuted);
    return this.volume;
  }

  public toggleMute(): boolean {
    this.setMute(!this.isMuted);
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setMusicMute(muted: boolean) {
    this.isMusicMuted = muted;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(muted ? 0 : this.musicVolume, this.ctx.currentTime);
    }
  }

  public toggleMusic(): boolean {
    this.setMusicMute(!this.isMusicMuted);
    return this.isMusicMuted;
  }

  public getIsMusicMuted(): boolean {
    return this.isMusicMuted;
  }

  // --- GBA SOUND EFFECTS ---

  public playStep() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    // Soft GBA leather boot step
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const t = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140 + Math.random() * 20, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.05);

    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.05);
  }

  public playHeart() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    // Golden Sun / Minish Cap crystal harp glissando
    const notes = [880.0, 1174.66, 1318.51, 1760.0]; // A5, D6, E6, A6
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const t = this.ctx!.currentTime + i * 0.045;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  public playShoot() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    // Magic energy shot whoosh
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1100, t);
    osc.frequency.exponentialRampToValueAtTime(280, t + 0.12);

    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.12);
  }

  public playEggHit() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.08);

    gain.gain.setValueAtTime(0.26, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.08);
  }

  public playEggLaunch() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(1600, t + 0.35);

    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.35);
  }

  public playEggSplash() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, t);
    osc.frequency.exponentialRampToValueAtTime(160, t + 0.2);

    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.2);
  }

  public playPush() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    // Heavy stone friction rumble
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(65, t + 0.14);

    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.14);
  }

  public playLaser() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.linearRampToValueAtTime(180, t + 0.28);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.28);
  }

  public playChestOpen() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    // Triumphant GBA treasure fanfares (Zelda chest opening chords!)
    const notes = [
      { f: 587.33, d: 0.08 }, // D5
      { f: 659.25, d: 0.08 }, // E5
      { f: 783.99, d: 0.08 }, // G5
      { f: 880.00, d: 0.08 }, // A5
      { f: 1174.66, d: 0.3 }  // D6 (sustained shine)
    ];

    let time = this.ctx.currentTime;
    notes.forEach((note) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, time);

      gain.gain.setValueAtTime(0.24, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + note.d);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(time);
      osc.stop(time + note.d);

      time += note.d * 0.9;
    });
  }

  public playDoorOpen() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.2);

    gain.gain.setValueAtTime(0.26, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.2);
  }

  public playStageClear() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    // Joyful Minish Cap style room cleared fanfare
    const melody = [
      { f: 587.33, d: 0.1 },  // D5
      { f: 739.99, d: 0.1 },  // F#5
      { f: 880.00, d: 0.1 },  // A5
      { f: 1174.66, d: 0.2 }, // D6
      { f: 987.77, d: 0.1 },  // B5
      { f: 1174.66, d: 0.35 } // D6
    ];

    let time = this.ctx.currentTime;
    melody.forEach((note) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, time);

      gain.gain.setValueAtTime(0.25, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + note.d);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(time);
      osc.stop(time + note.d);

      time += note.d * 1.05;
    });
  }

  public playDeath() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(380, t);
    osc.frequency.linearRampToValueAtTime(95, t + 0.45);

    gain.gain.setValueAtTime(0.26, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.45);
  }

  public playSelect() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(659.25, t);

    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.06);
  }

  // --- GBA BGM ENGINE (Themed per World) ---

  public startBgm(theme: WorldTheme = 'CASTLE') {
    this.currentWorld = theme;
    if (this.isPlayingBgm) return;
    this.initContext();
    this.isPlayingBgm = true;

    const stepTime = 120; // ms per step
    this.bgmNoteIndex = 0;

    // Melodies per world
    const castleMelody = [
      587.33, 0, 739.99, 0, 880.00, 0, 739.99, 0,
      659.25, 0, 739.99, 0, 587.33, 0, 440.00, 0,
      587.33, 0, 659.25, 0, 739.99, 0, 880.00, 0,
      987.77, 0, 880.00, 0, 739.99, 0, 0, 0
    ];
    const castleBass = [
      146.83, 146.83, 220.00, 146.83, 146.83, 146.83, 220.00, 146.83,
      164.81, 164.81, 246.94, 164.81, 146.83, 146.83, 220.00, 146.83,
      196.00, 196.00, 293.66, 196.00, 220.00, 220.00, 329.63, 220.00,
      146.83, 146.83, 220.00, 146.83, 146.83, 220.00, 146.83, 0
    ];

    const shadowTowerMelody = [
      440.00, 0, 440.00, 493.88, 523.25, 0, 440.00, 0,
      392.00, 0, 440.00, 0, 329.63, 0, 0, 0,
      440.00, 0, 523.25, 0, 659.25, 0, 587.33, 0,
      523.25, 0, 493.88, 0, 440.00, 0, 0, 0
    ];
    const shadowTowerBass = [
      110.00, 110.00, 164.81, 110.00, 110.00, 110.00, 164.81, 110.00,
      98.00, 98.00, 146.83, 98.00, 82.41, 82.41, 123.47, 82.41,
      110.00, 110.00, 164.81, 110.00, 130.81, 130.81, 196.00, 130.81,
      123.47, 123.47, 185.00, 123.47, 110.00, 110.00, 164.81, 0
    ];

    this.bgmIntervalId = window.setInterval(() => {
      if (this.isMuted || this.isMusicMuted || !this.ctx || !this.musicGain) {
        this.bgmNoteIndex++;
        return;
      }

      const isBoss = this.currentWorld === 'SHADOW_TOWER';
      const melody = isBoss ? shadowTowerMelody : castleMelody;
      const bass = isBoss ? shadowTowerBass : castleBass;

      const mIdx = this.bgmNoteIndex % melody.length;
      const bIdx = this.bgmNoteIndex % bass.length;

      const mFreq = melody[mIdx];
      const bFreq = bass[bIdx];
      const t = this.ctx.currentTime;

      if (mFreq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // GBA warm filtered triangle / square synth
        osc.type = isBoss ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(mFreq, t);

        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

        osc.connect(gain);
        gain.connect(this.musicGain);

        osc.start(t);
        osc.stop(t + 0.11);
      }

      if (bFreq > 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();

        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(bFreq, t);

        bassGain.gain.setValueAtTime(0.14, t);
        bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

        bassOsc.connect(bassGain);
        bassGain.connect(this.musicGain);

        bassOsc.start(t);
        bassOsc.stop(t + 0.11);
      }

      this.bgmNoteIndex++;
    }, stepTime);
  }

  public stopBgm() {
    this.isPlayingBgm = false;
    if (this.bgmIntervalId !== null) {
      clearInterval(this.bgmIntervalId);
      this.bgmIntervalId = null;
    }
  }
}

export const sound = new GBASoundManager();

/**
 * Sintetizador 8-bit inspirado na APU do Game Boy DMG (ondas quadradas, triângulo e ruído)
 * via Web Audio API pura, desbloqueado somente após gesto do usuário.
 */
class DMGSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private sfxEnabled = true;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicPlaying = false;
  private currentLevel = 0;

  // Melodia chiptune clássica (Korobeiniki / Type-A simplificada em Hz, 0 = pausa)
  private readonly leadNotes: readonly number[] = [
    659.25, 0, 493.88, 523.25, 587.33, 0, 523.25, 493.88,
    440.0, 0, 440.0, 523.25, 659.25, 0, 587.33, 523.25,
    493.88, 0, 493.88, 523.25, 587.33, 0, 659.25, 0,
    523.25, 0, 440.0, 0, 440.0, 0, 0, 0,
    0, 587.33, 0, 698.46, 880.0, 0, 783.99, 698.46,
    659.25, 0, 0, 523.25, 659.25, 0, 587.33, 523.25,
    493.88, 0, 493.88, 523.25, 587.33, 0, 659.25, 0,
    523.25, 0, 440.0, 0, 440.0, 0, 0, 0,
  ];

  private readonly bassNotes: readonly number[] = [
    164.81, 329.63, 164.81, 329.63, 164.81, 329.63, 164.81, 329.63,
    110.0, 220.0, 110.0, 220.0, 110.0, 220.0, 110.0, 220.0,
    123.47, 246.94, 123.47, 246.94, 164.81, 329.63, 164.81, 329.63,
    110.0, 220.0, 110.0, 220.0, 110.0, 130.81, 164.81, 0,
    146.83, 293.66, 146.83, 293.66, 146.83, 293.66, 146.83, 293.66,
    130.81, 261.63, 130.81, 261.63, 130.81, 261.63, 130.81, 261.63,
    123.47, 246.94, 123.47, 246.94, 164.81, 329.63, 164.81, 329.63,
    110.0, 220.0, 110.0, 220.0, 110.0, 0, 110.0, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxEnabled ? 0.35 : 0, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.musicEnabled ? 0.16 : 0, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      // Buffer curto de ruído branco estilo canal 4 do DMG
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(enabled ? 0.35 : 0, this.ctx.currentTime);
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(enabled ? 0.16 : 0, this.ctx.currentTime);
    }
    if (!enabled) {
      this.stopMusic();
    }
  }

  public setLevel(level: number): void {
    const next = Math.max(0, Math.min(15, level));
    if (next !== this.currentLevel) {
      this.currentLevel = next;
      if (this.musicPlaying) {
        this.restartMusicInterval();
      }
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'square',
    volume = 0.35,
    delaySec = 0,
    endFreq?: number,
    target: 'sfx' | 'music' = 'sfx',
  ): void {
    if (target === 'sfx' && !this.sfxEnabled) return;
    if (target === 'music' && !this.musicEnabled) return;
    const ctx = this.ensureContext();
    const bus = target === 'sfx' ? this.sfxGain : this.musicGain;
    if (!ctx || !bus || ctx.state !== 'running') return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  private playNoise(durationSec: number, volume = 0.25, delaySec = 0): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuffer || ctx.state !== 'running') return;

    const now = ctx.currentTime + delaySec;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + durationSec + 0.01);
  }

  public playMove(): void {
    this.playTone(260, 0.028, 'square', 0.2, 0, 340);
  }

  public playRotate(): void {
    this.playTone(460, 0.03, 'square', 0.24, 0, 620);
    this.playTone(680, 0.032, 'square', 0.2, 0.025);
  }

  public playSoftDrop(): void {
    this.playTone(170, 0.018, 'triangle', 0.2, 0, 140);
  }

  public playHardDrop(): void {
    this.playTone(230, 0.075, 'square', 0.34, 0, 68);
    this.playNoise(0.055, 0.22);
  }

  public playLock(): void {
    this.playTone(190, 0.042, 'triangle', 0.3, 0, 110);
  }

  public playLineClear(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.085, 'square', 0.3, i * 0.055);
    });
  }

  public playTetris(): void {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.11, 'square', 0.36, i * 0.052);
      this.playTone(freq / 2, 0.11, 'triangle', 0.24, i * 0.052);
    });
  }

  public playLevelUp(): void {
    const notes = [659.25, 830.61, 987.77, 1318.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.09, 'square', 0.28, i * 0.06);
    });
  }

  public playGameOver(): void {
    this.stopMusic();
    const notes = [587.33, 523.25, 440.0, 369.99, 293.66];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.14, 'square', 0.3, i * 0.11, freq * 0.92);
    });
  }

  public playStart(): void {
    this.playTone(523.25, 0.06, 'square', 0.28, 0);
    this.playTone(783.99, 0.08, 'square', 0.28, 0.065);
    this.playTone(1046.5, 0.11, 'square', 0.3, 0.13);
  }

  public playUiBlip(): void {
    this.playTone(620, 0.032, 'square', 0.2, 0, 740);
  }

  private getStepMs(): number {
    // Ritmo clássico 144 BPM (~208 ms por colcheia) acelerando levemente em níveis altos
    return Math.max(135, 205 - this.currentLevel * 5);
  }

  private restartMusicInterval(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (!this.musicPlaying || !this.musicEnabled) return;

    const stepMs = this.getStepMs();
    this.musicTimer = window.setInterval(() => {
      if (!this.musicPlaying || !this.musicEnabled || document.hidden) return;
      const idx = this.musicStep % this.leadNotes.length;
      const lead = this.leadNotes[idx];
      const bass = this.bassNotes[idx];
      const dur = (stepMs / 1000) * 0.85;
      if (lead > 0) {
        this.playTone(lead, dur, 'square', 0.24, 0, undefined, 'music');
      }
      if (bass > 0) {
        this.playTone(bass, dur * 0.9, 'triangle', 0.32, 0, undefined, 'music');
      }
      this.musicStep = (this.musicStep + 1) % this.leadNotes.length;
    }, stepMs);
  }

  public startMusic(): void {
    if (!this.musicEnabled) return;
    this.ensureContext();
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    this.restartMusicInterval();
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public resetMusic(): void {
    this.musicStep = 0;
  }
}

export const dmgSound = new DMGSoundEngine();

