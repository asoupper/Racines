import { Soundscape } from '../scene/Soundscape';

class SoundEngine {
  private scene = new Soundscape();

  public unlock() {
    const ctx = this.ensureContext();
    if (ctx) this.scene.start(ctx, this.output!);
  }

  public setProgress(progress: number) {
    this.scene.setProgress(progress);
  }

  public stopScene() {
    this.scene.dispose();
  }

  private ctx: AudioContext | null = null;
  private muted = false;
  private output?: GainNode;
  private volume = 0.7;

  public setVolume(value: number) {
    this.volume = Math.min(1, Math.max(0, value));
    if (this.output && this.ctx) {
      this.output.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.015);
    }
  }
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;

  // Pentatonic scale frequencies (C4..E5) so root length is audible
  private readonly scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try { this.ctx = new AudioCtx(); } catch { return null; }
      this.output = this.ctx.createGain();
      this.output.gain.value = this.volume;
      this.output.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.setVolume(this.volume);
    this.scene.setMuted(muted);
    if (!muted) this.unlock();
    if (muted) {
      this.setHeldPlateActive(false);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playGrow(segmentIndex: number): void {
    void this.scene.play('sprout');
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freq = this.scale[Math.min(segmentIndex, this.scale.length - 1)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.96, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.04);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc.connect(gain);
    gain.connect(this.output!);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playRetract(segmentIndex: number): void {
    void this.scene.play('retract');
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freq = this.scale[Math.max(0, Math.min(segmentIndex, this.scale.length - 1))];

    // Descending woody note
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.output!);
    osc.start(now);
    osc.stop(now + 0.17);

    // Liquid droplet pluck ("pincement liquide")
    const dropOsc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    dropOsc.type = 'sine';
    dropOsc.frequency.setValueAtTime(620, now + 0.03);
    dropOsc.frequency.exponentialRampToValueAtTime(980, now + 0.095);

    dropGain.gain.setValueAtTime(0.001, now + 0.03);
    dropGain.gain.linearRampToValueAtTime(0.075, now + 0.045);
    dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    dropOsc.connect(dropGain);
    dropGain.connect(this.output!);
    dropOsc.start(now + 0.03);
    dropOsc.stop(now + 0.13);
  }

  /** À l'entrée d'une salle, une note par goutte révélée, au rythme de la jauge. */
  public playAwakening(drops: number, delayMs: number, gapMs: number): void {
    // Avant le premier geste, le navigateur retient le son et le jouerait en retard.
    if (typeof navigator !== 'undefined' && navigator.userActivation?.hasBeenActive === false) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.scale.slice(3, 3 + drops).forEach((freq, i) => {
      const at = ctx.currentTime + (delayMs + i * gapMs) / 1000;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.8, at);
      osc.frequency.exponentialRampToValueAtTime(freq, at + 0.05);
      gain.gain.setValueAtTime(0.001, at);
      gain.gain.linearRampToValueAtTime(0.06, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
      osc.connect(gain);
      gain.connect(this.output!);
      osc.start(at);
      osc.stop(at + 0.37);
    });
  }

  public playDryCrack(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Short filtered noise burst ("craquement sec")
    const bufferSize = Math.floor(ctx.sampleRate * 0.065);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(2.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.output!);
    noise.start(now);
  }

  public playBlocked(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.07);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.output!);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playLatchSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Heavy stone clack ("claquement lourd")
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.09);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(850, now);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.output!);
    osc.start(now);
    osc.stop(now + 0.15);

    // Metallic/stone chime accent
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(523.25, now + 0.02);
    chimeGain.gain.setValueAtTime(0.09, now + 0.02);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    chime.connect(chimeGain);
    chimeGain.connect(this.output!);
    chime.start(now + 0.02);
    chime.stop(now + 0.3);
  }

  public setHeldPlateActive(active: boolean): void {
    if (!active || this.muted) {
      if (this.humOsc && this.humGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.humGain.gain.setTargetAtTime(0.0001, now, 0.05);
        const osc = this.humOsc;
        setTimeout(() => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // already stopped
          }
        }, 120);
      }
      this.humOsc = null;
      this.humGain = null;
      return;
    }

    if (this.humOsc) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(146.83, now); // D3 warm hum

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.12);

    osc.connect(gain);
    gain.connect(this.output!);
    osc.start(now);

    this.humOsc = osc;
    this.humGain = gain;
  }

  public playBlockThud(): void {
    void this.scene.play('stone');
  }

  public playStep(): void {
    void this.scene.play('step');
  }

  public playWin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, i) => {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.connect(gain);
      gain.connect(this.output!);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }
}

export const soundEngine = new SoundEngine();
