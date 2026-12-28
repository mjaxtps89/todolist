export type AmbientSoundId = 'rain' | 'water' | 'fire' | 'birds' | 'wind' | 'waves' | 'guitar' | 'piano' | 'music-box' | 'brown';

interface ActiveSound {
  gain: GainNode;
  stop: () => void;
}

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private active = new Map<AmbientSoundId, ActiveSound>();
  private masterGain: GainNode | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!this.ctx) {
      this.ctx = new Ctx();
    }
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'white' | 'pink' | 'brown'): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    } else {
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i] ?? 0;
        data[i] = (data[i] ?? 0) * 3.2;
      }
    }
    return buffer;
  }

  private buildSound(ctx: AudioContext, id: AmbientSoundId, gain: GainNode): () => void {
    const cleanups: Array<() => void> = [];

    const startNoise = (type: 'white' | 'pink' | 'brown') => {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, type);
      src.loop = true;
      src.start();
      cleanups.push(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      return src;
    };

    if (id === 'rain') {
      const src = startNoise('pink');
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.6;
      src.connect(filter);
      filter.connect(gain);
    } else if (id === 'water') {
      const src = startNoise('pink');
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 580;
      filter.Q.value = 1.2;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.25;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 220;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      cleanups.push(() => {
        try {
          lfo.stop();
          lfo.disconnect();
        } catch {
          // ignore
        }
      });

      src.connect(filter);
      filter.connect(gain);
    } else if (id === 'fire') {
      // Warm roaring ember bed
      const baseSrc = startNoise('brown');
      const baseFilter = ctx.createBiquadFilter();
      baseFilter.type = 'lowpass';
      baseFilter.frequency.value = 240;

      const baseLfo = ctx.createOscillator();
      baseLfo.type = 'sine';
      baseLfo.frequency.value = 0.35;
      const baseLfoGain = ctx.createGain();
      baseLfoGain.gain.value = 55;
      baseLfo.connect(baseLfoGain);
      baseLfoGain.connect(baseFilter.frequency);
      baseLfo.start();
      cleanups.push(() => {
        try {
          baseLfo.stop();
          baseLfo.disconnect();
        } catch {
          // ignore
        }
      });

      const baseGain = ctx.createGain();
      baseGain.gain.value = 0.85;
      baseSrc.connect(baseFilter);
      baseFilter.connect(baseGain);
      baseGain.connect(gain);

      // Soft flame hiss
      const hissSrc = startNoise('pink');
      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = 'bandpass';
      hissFilter.frequency.value = 520;
      hissFilter.Q.value = 0.7;
      const hissGain = ctx.createGain();
      hissGain.gain.value = 0.14;
      hissSrc.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(gain);

      // Irregular, warm crackles (no steady ticking)
      let stopped = false;
      let crackleTimeout: number | undefined;
      const scheduleCrackle = () => {
        if (stopped) return;
        const delay = 140 + Math.random() * 1100;
        crackleTimeout = window.setTimeout(() => {
          if (stopped) return;
          if (this.ctx?.state === 'running' && Math.random() > 0.25) {
            const durSec = 0.012 + Math.random() * 0.028;
            const pop = ctx.createBufferSource();
            const popBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * durSec), ctx.sampleRate);
            const d = popBuf.getChannelData(0);
            const decay = 0.18 + Math.random() * 0.25;
            for (let i = 0; i < d.length; i++) {
              d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * decay));
            }
            pop.buffer = popBuf;

            const popFilter = ctx.createBiquadFilter();
            popFilter.type = 'bandpass';
            popFilter.frequency.value = 950 + Math.random() * 1400;
            popFilter.Q.value = 1.6;

            const popGain = ctx.createGain();
            popGain.gain.value = 0.025 + Math.random() * 0.065;

            pop.connect(popFilter);
            popFilter.connect(popGain);
            popGain.connect(gain);
            pop.start();
          }
          scheduleCrackle();
        }, delay);
      };
      scheduleCrackle();
      cleanups.push(() => {
        stopped = true;
        if (crackleTimeout !== undefined) window.clearTimeout(crackleTimeout);
      });
    } else if (id === 'wind') {
      const src = startNoise('pink');
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 3.5;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      cleanups.push(() => {
        try {
          lfo.stop();
          lfo.disconnect();
        } catch {
          // ignore
        }
      });

      src.connect(filter);
      filter.connect(gain);
    } else if (id === 'waves') {
      const src = startNoise('brown');
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;

      const swellGain = ctx.createGain();
      swellGain.gain.value = 0.6;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.4;
      lfo.connect(lfoGain);
      lfoGain.connect(swellGain.gain);
      lfo.start();
      cleanups.push(() => {
        try {
          lfo.stop();
          lfo.disconnect();
        } catch {
          // ignore
        }
      });

      src.connect(filter);
      filter.connect(swellGain);
      swellGain.connect(gain);
    } else if (id === 'birds') {
      let stopped = false;
      let timeout: number | undefined;
      const chirp = () => {
        if (stopped) return;
        const start = ctx.currentTime;
        const osc = ctx.createOscillator();
        const chirpGain = ctx.createGain();
        osc.type = 'sine';
        const base = 1100 + Math.random() * 900;
        osc.frequency.setValueAtTime(base, start);
        osc.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * 0.35), start + 0.12);
        osc.frequency.exponentialRampToValueAtTime(base * 0.82, start + 0.24);
        chirpGain.gain.setValueAtTime(0.0001, start);
        chirpGain.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
        chirpGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
        osc.connect(chirpGain); chirpGain.connect(gain); osc.start(start); osc.stop(start + 0.3);
        timeout = window.setTimeout(chirp, 1800 + Math.random() * 5500);
      };
      chirp();
      cleanups.push(() => { stopped = true; if (timeout) window.clearTimeout(timeout); });
    } else if (id === 'guitar' || id === 'piano' || id === 'music-box') {
      let stopped = false;
      let timeout: number | undefined;
      const scale = id === 'guitar' ? [196, 220, 247, 294, 330, 392, 440] : [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
      const playNote = () => {
        if (stopped) return;
        const start = ctx.currentTime;
        const root = scale[Math.floor(Math.random() * scale.length)]!;
        const osc = ctx.createOscillator(); const noteGain = ctx.createGain();
        osc.type = id === 'guitar' ? 'triangle' : id === 'piano' ? 'sine' : 'square';
        osc.frequency.setValueAtTime(root * (Math.random() > 0.7 ? 2 : 1), start);
        const duration = id === 'music-box' ? 1.2 : id === 'piano' ? 1.7 : 2.4;
        noteGain.gain.setValueAtTime(0.0001, start);
        noteGain.gain.exponentialRampToValueAtTime(id === 'music-box' ? 0.055 : 0.08, start + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(noteGain); noteGain.connect(gain); osc.start(start); osc.stop(start + duration + 0.05);
        timeout = window.setTimeout(playNote, (id === 'guitar' ? 1700 : 1100) + Math.random() * 2600);
      };
      playNote();
      cleanups.push(() => { stopped = true; if (timeout) window.clearTimeout(timeout); });
    } else {
      // Soft brown noise for deep focus
      const src = startNoise('brown');
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      src.connect(filter);
      filter.connect(gain);
    }

    return () => {
      cleanups.forEach((fn) => fn());
      gain.disconnect();
    };
  }

  public setSound(id: AmbientSoundId, enabled: boolean, volume: number): void {
    if (!enabled || volume <= 0) {
      this.stopSound(id);
      return;
    }
    const ctx = this.getContext();
    if (!ctx) return;

    const existing = this.active.get(id);
    if (existing) {
      existing.gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.08);
      return;
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.15);
    gain.connect(this.masterGain ?? ctx.destination);

    const stop = this.buildSound(ctx, id, gain);
    this.active.set(id, { gain, stop });
  }

  public stopSound(id: AmbientSoundId): void {
    const existing = this.active.get(id);
    if (!existing) return;
    existing.stop();
    this.active.delete(id);
  }

  public stopAll(): void {
    Array.from(this.active.keys()).forEach((id) => this.stopSound(id));
  }

  public getActiveSound(): AmbientSoundId | null {
    return this.active.keys().next().value ?? null;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    const ctx = this.getContext();
    if (!ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.03);
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const ambientAudio = new AmbientAudioEngine();
