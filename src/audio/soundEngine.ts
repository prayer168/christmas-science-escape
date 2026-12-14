/**
 * 程式化 Web Audio API 聖誕八音盒與觸覺互動音效引擎（零外部音檔依賴，立即發聲）
 */
import { AudioMode } from '../store/gameStore';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private noteIdx = 0;

  // 柔和療癒＋微懸疑八音盒旋律（小調與聖誕鐘聲交織）
  private readonly melody = [
    523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 659.25, 493.88,
    523.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 392.0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public syncBgm(mode: AudioMode): void {
    if (mode !== 'full') {
      if (this.bgmTimer !== null) {
        window.clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      return;
    }
    if (this.bgmTimer !== null) return;
    this.bgmTimer = window.setInterval(() => {
      const freq = this.melody[this.noteIdx % this.melody.length];
      this.noteIdx += 1;
      this.playTone(freq, 0.55, 'sine', 0.025);
    }, 680);
  }

  public playClick(mode: AudioMode): void {
    if (mode === 'mute') return;
    this.playTone(620, 0.06, 'triangle', 0.06);
  }

  public playStep(mode: AudioMode): void {
    if (mode === 'mute') return;
    this.playTone(180, 0.09, 'sine', 0.07);
    setTimeout(() => this.playTone(220, 0.07, 'sine', 0.05), 70);
  }

  public playSparkle(mode: AudioMode): void {
    if (mode === 'mute') return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.28, 'sine', 0.07), i * 85);
    });
  }

  public playError(mode: AudioMode): void {
    if (mode === 'mute') return;
    this.playTone(210, 0.18, 'sawtooth', 0.045);
    setTimeout(() => this.playTone(170, 0.22, 'sawtooth', 0.04), 110);
  }

  private playTone(freq: number, duration: number, type: OscillatorType, volume: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  }
}

export const soundEngine = new SoundEngine();
