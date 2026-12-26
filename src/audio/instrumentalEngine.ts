import type { SongItem } from '../data/songsData';

/**
 * Lightweight Web Audio API instrumental synthesizer so every song in the
 * interactive TK.TEV preview actually plays a pleasant musical progression
 * with accurate timing, seeking, pause/resume, and real-time waveform energy.
 */
class InstrumentalEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private currentSong: SongItem | null = null;
  private isPlaying = false;
  private positionSec = 0;
  private lastTickMs = 0;
  private stepTimer: number | null = null;
  private chordStep = 0;
  private onEndedCallback: (() => void) | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.22;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.78;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setOnEnded(cb: () => void) {
    this.onEndedCallback = cb;
  }

  public loadAndPlay(song: SongItem, startAtSec = 0) {
    this.currentSong = song;
    this.positionSec = Math.max(0, Math.min(startAtSec, song.durationSec));
    this.isPlaying = true;
    this.lastTickMs = performance.now();
    this.chordStep = Math.floor((this.positionSec / this.getBeatDuration(song)) / 4);
    this.ensureContext();
    this.restartScheduler();
  }

  public pause() {
    this.updateClock();
    this.isPlaying = false;
    this.clearScheduler();
  }

  public resume() {
    if (!this.currentSong) return;
    this.isPlaying = true;
    this.lastTickMs = performance.now();
    this.ensureContext();
    this.restartScheduler();
  }

  public stop() {
    this.isPlaying = false;
    this.positionSec = 0;
    this.clearScheduler();
  }

  public seek(sec: number) {
    if (!this.currentSong) return;
    this.positionSec = Math.max(0, Math.min(sec, this.currentSong.durationSec));
    this.lastTickMs = performance.now();
    this.chordStep = Math.floor((this.positionSec / this.getBeatDuration(this.currentSong)) / 2);
  }

  public getPosition(): number {
    this.updateClock();
    return this.positionSec;
  }

  public getFrequencyBars(count: number): number[] {
    if (!this.analyser || !this.isPlaying) {
      return Array.from({ length: count }, (_, i) => 0.14 + Math.sin(i * 0.65) * 0.06);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    const result: number[] = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.floor((i / count) * Math.min(data.length, 24));
      const val = data[idx] / 255;
      result.push(Math.max(0.15, Math.min(1, val * 1.15)));
    }
    return result;
  }

  private getBeatDuration(song: SongItem): number {
    return 60 / Math.max(60, song.bpm);
  }

  private updateClock() {
    if (!this.isPlaying || !this.currentSong) return;
    const now = performance.now();
    const delta = (now - this.lastTickMs) / 1000;
    this.lastTickMs = now;
    this.positionSec += delta;
    if (this.positionSec >= this.currentSong.durationSec) {
      this.positionSec = this.currentSong.durationSec;
      this.isPlaying = false;
      this.clearScheduler();
      if (this.onEndedCallback) {
        this.onEndedCallback();
      }
    }
  }

  private clearScheduler() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private restartScheduler() {
    this.clearScheduler();
    if (!this.currentSong) return;
    const beatMs = this.getBeatDuration(this.currentSong) * 1000;
    this.triggerStep();
    this.stepTimer = window.setInterval(() => {
      if (!this.isPlaying || !this.currentSong) return;
      this.updateClock();
      this.triggerStep();
    }, beatMs);
  }

  private semitoneToHz(rootHz: number, semi: number): number {
    return rootHz * Math.pow(2, semi / 12);
  }

  private triggerStep() {
    const ctx = this.ctx;
    const master = this.masterGain;
    const song = this.currentSong;
    if (!ctx || !master || !song || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const beatSec = this.getBeatDuration(song);
    const barIdx = Math.floor(this.chordStep / 4) % song.chords.length;
    const beatInBar = this.chordStep % 4;
    const chord = song.chords[barIdx];

    // Warm electric-piano pad on beat 0
    if (beatInBar === 0) {
      chord.forEach((semi, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(this.semitoneToHz(song.keyRootHz, semi), now);

        const peak = idx === 0 ? 0.16 : 0.08;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peak, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + beatSec * 3.8);

        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + beatSec * 3.9);
      });

      // Soft bass pulse
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(this.semitoneToHz(song.keyRootHz, chord[0] - 12), now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.24, now + 0.04);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + beatSec * 2.5);
      bass.connect(bassGain);
      bassGain.connect(master);
      bass.start(now);
      bass.stop(now + beatSec * 2.6);
    }

    // Gentle arpeggio pluck every beat
    const arpSemi = chord[beatInBar % chord.length] + (beatInBar === 3 ? 12 : 0);
    const arpOsc = ctx.createOscillator();
    const arpGain = ctx.createGain();
    arpOsc.type = 'triangle';
    arpOsc.frequency.setValueAtTime(this.semitoneToHz(song.keyRootHz, arpSemi), now);
    arpGain.gain.setValueAtTime(0.0001, now);
    arpGain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    arpGain.gain.exponentialRampToValueAtTime(0.0001, now + beatSec * 0.9);
    arpOsc.connect(arpGain);
    arpGain.connect(master);
    arpOsc.start(now);
    arpOsc.stop(now + beatSec * 0.95);

    this.chordStep += 1;
  }
}

export const instrumentalEngine = new InstrumentalEngine();
