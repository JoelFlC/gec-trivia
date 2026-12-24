/**
 * Sintetizador de efectos de sonido con Web Audio API pura.
 * Cero archivos MP3/WAV externos: 100% offline e instantáneo.
 */
class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    startOffset = 0,
    endFreq?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playTap(): void {
    this.playTone(520, 0.045, 'triangle', 0.06, 0, 380);
  }

  public playPowerup(): void {
    // Crisp ascending sparkle when activating a lifeline power-up
    this.playTone(587.33, 0.1, 'triangle', 0.1, 0, 783.99);
    this.playTone(880, 0.18, 'sine', 0.1, 0.06, 1174.66);
  }

  public playTick(step = 0): void {
    const freq = 660 + (step % 7) * 28;
    this.playTone(freq, 0.032, 'triangle', 0.075, 0, 420);
  }

  public playCorrect(): void {
    // Warm C major arpeggio
    this.playTone(523.25, 0.14, 'sine', 0.1, 0);
    this.playTone(659.25, 0.16, 'sine', 0.1, 0.07);
    this.playTone(783.99, 0.24, 'triangle', 0.09, 0.14);
  }

  public playWrong(): void {
    // Soft low descending tone
    this.playTone(290, 0.16, 'triangle', 0.09, 0, 240);
    this.playTone(220, 0.22, 'sine', 0.08, 0.11, 180);
  }

  public playCrown(): void {
    // Short celebratory fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.36 : 0.14, 'triangle', 0.11, idx * 0.085);
    });
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
    const offsets = [0, 0.09, 0.18, 0.27, 0.38];
    notes.forEach((n, idx) => {
      this.playTone(
        n,
        idx === notes.length - 1 ? 0.55 : 0.15,
        'triangle',
        0.12,
        offsets[idx] ?? 0,
      );
    });
  }
}

export const sfx = new SoundEffectsEngine();
