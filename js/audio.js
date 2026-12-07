// Procedural Web Audio Synthesizer for Momma Aurelia's Harp & Meadow Cats
// Zero external audio files needed — warm plucked harp strings, celebratory glissando, and soft purr/meow!

class MeadowAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.harpGain = null;
    this.enabled = false;
    this.muted = false;
    this.loopTimer = null;
    this.stepIndex = 0;
    this.proximityGain = 0.7;

    // Gentle Celtic / Lydian-Pentatonic harp arpeggio frequencies (Hz)
    // D major / pentatonic warm lullaby
    this.scale = [
      293.66, // D4
      329.63, // E4
      369.99, // F#4
      440.0,  // A4
      493.88, // B4
      587.33, // D5
      659.25, // E5
      739.99, // F#5
      880.0,  // A5
      987.77, // B5
    ];

    this.melodyPattern = [
      0, 3, 5, 6, 7, 5, 3, 4,
      1, 4, 6, 8, 7, 6, 4, 3,
      2, 5, 7, 9, 8, 7, 5, 3,
      0, 2, 3, 5, 6, 5, 3, 1,
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.42;
      this.masterGain.connect(this.ctx.destination);

      this.harpGain = this.ctx.createGain();
      this.harpGain.gain.value = 0.65;
      this.harpGain.connect(this.masterGain);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  startAmbientHarp() {
    if (this.muted) return;
    if (!this.ensureContext()) return;
    this.enabled = true;
    if (this.loopTimer) return;

    const tick = () => {
      if (!this.enabled || this.muted) return;
      const noteIdx = this.melodyPattern[this.stepIndex % this.melodyPattern.length];
      const freq = this.scale[noteIdx];
      this.pluckHarpString(freq, 0.14 * this.proximityGain, 2.2);

      // Soft warm bass accompaniment every 4 notes
      if (this.stepIndex % 4 === 0) {
        const bassFreq = this.scale[noteIdx % 3] * 0.5;
        this.pluckHarpString(bassFreq, 0.11 * this.proximityGain, 3.0);
      }

      this.stepIndex++;
      const jitter = 460 + (this.stepIndex % 4 === 0 ? 180 : 0) + Math.random() * 55;
      this.loopTimer = window.setTimeout(tick, jitter);
    };

    tick();
  }

  setMuted(mute) {
    this.muted = mute;
    if (mute) {
      this.enabled = false;
      if (this.loopTimer) {
        clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
    } else {
      if (this.ensureContext()) {
        this.masterGain.gain.setTargetAtTime(0.42, this.ctx.currentTime, 0.1);
        this.startAmbientHarp();
      }
    }
  }

  // Smoothly adjust harp loudness as Isla walks closer to or farther from Momma Cat
  updateDistanceToMomma(distance) {
    const t = Math.max(0.18, Math.min(1.0, 1.08 - distance / 24));
    this.proximityGain = t;
  }

  pluckHarpString(freq, volume = 0.15, duration = 2.0, delaySec = 0) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime + delaySec;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = "triangle";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(4800, freq * 5), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.4), now + duration * 0.8);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.25;

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.harpGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  playCelebrationGlissando() {
    if (this.muted) return;
    if (!this.ensureContext()) return;
    const notes = [293.66, 369.99, 440.0, 587.33, 659.25, 739.99, 880.0, 1174.66];
    notes.forEach((f, idx) => {
      this.pluckHarpString(f, 0.18, 2.5, idx * 0.075);
    });
  }

  playGentleMeow(pitchOffset = 0) {
    if (this.muted) return;
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    const base = 540 + pitchOffset * 60;
    osc.frequency.setValueAtTime(base * 0.88, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(base * 0.78, now + 0.36);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.value = 2.4;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.05);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.42);
  }
}

export const meadowAudio = new MeadowAudio();
