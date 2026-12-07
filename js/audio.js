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

    // 8 distinct short celebratory harp songs Momma Aurelia plays for each new cat!
    this.celebrationSongs = [
      {
        title: "Sunbeam Waltz",
        tempo: 0.24,
        notes: [
          [293.66, 0, 1.5], [369.99, 1, 1.2], [440.0, 2, 1.4],
          [587.33, 3, 2.0], [523.25, 4.5, 1.0], [493.88, 5.5, 1.4],
          [440.0, 6.5, 1.5], [369.99, 7.5, 1.2], [440.0, 8.5, 1.4],
          [587.33, 9.5, 2.6], [739.99, 10.2, 2.8], [880.0, 11.0, 3.2],
        ],
        bass: [[146.83, 0, 3.0], [196.0, 4.5, 2.8], [146.83, 9.5, 3.4]],
      },
      {
        title: "Clover Meadow Jig",
        tempo: 0.19,
        notes: [
          [392.0, 0, 1.0], [493.88, 1, 1.0], [587.33, 2, 1.2], [783.99, 3, 1.6],
          [659.25, 4.5, 1.0], [587.33, 5.5, 1.0], [493.88, 6.5, 1.2],
          [587.33, 7.5, 1.2], [659.25, 8.5, 1.2], [739.99, 9.5, 1.4],
          [783.99, 10.5, 2.8], [987.77, 11.2, 3.0],
        ],
        bass: [[196.0, 0, 2.5], [246.94, 4.5, 2.5], [196.0, 10.5, 3.2]],
      },
      {
        title: "Dragonfly Lullaby",
        tempo: 0.27,
        notes: [
          [349.23, 0, 1.6], [440.0, 1, 1.6], [523.25, 2, 1.8], [659.25, 3, 2.2],
          [587.33, 4.5, 1.6], [523.25, 5.5, 1.6], [440.0, 6.5, 1.8],
          [523.25, 8.0, 1.6], [659.25, 9.0, 2.0], [698.46, 10.2, 3.0],
          [880.0, 11.0, 3.2],
        ],
        bass: [[174.61, 0, 3.2], [220.0, 4.5, 3.0], [174.61, 10.2, 3.5]],
      },
      {
        title: "Starlight Explorer Fanfare",
        tempo: 0.21,
        notes: [
          [261.63, 0, 1.2], [329.63, 1, 1.2], [392.0, 2, 1.4], [523.25, 3, 1.8],
          [392.0, 4.5, 1.0], [523.25, 5.5, 1.2], [659.25, 6.5, 1.8],
          [587.33, 8.0, 1.2], [659.25, 9.0, 1.4], [783.99, 10.0, 2.2],
          [1046.5, 11.0, 3.4],
        ],
        bass: [[130.81, 0, 2.8], [196.0, 6.5, 2.8], [261.63, 11.0, 3.5]],
      },
      {
        title: "Whispering Blossoms",
        tempo: 0.25,
        notes: [
          [659.25, 0, 1.4], [587.33, 1, 1.4], [523.25, 2, 1.4], [440.0, 3, 1.8],
          [493.88, 4.5, 1.4], [587.33, 5.5, 1.4], [659.25, 6.5, 1.8],
          [783.99, 8.0, 1.8], [659.25, 9.2, 1.6], [783.99, 10.4, 2.4],
          [880.0, 11.4, 3.2],
        ],
        bass: [[220.0, 0, 3.0], [196.0, 4.5, 3.0], [220.0, 11.4, 3.4]],
      },
      {
        title: "Paws in the Clover",
        tempo: 0.2,
        notes: [
          [329.63, 0, 1.1], [392.0, 1, 1.1], [440.0, 2, 1.2], [523.25, 3, 1.5],
          [440.0, 4.2, 1.0], [392.0, 5.2, 1.1], [523.25, 6.2, 1.4],
          [587.33, 7.4, 1.2], [659.25, 8.4, 1.6], [783.99, 9.6, 2.2],
          [659.25, 10.8, 2.6], [1046.5, 11.5, 3.2],
        ],
        bass: [[164.81, 0, 2.6], [196.0, 6.2, 2.6], [130.81, 11.5, 3.2]],
      },
      {
        title: "Golden Lantern Dance",
        tempo: 0.22,
        notes: [
          [440.0, 0, 1.3], [554.37, 1, 1.3], [659.25, 2, 1.5], [880.0, 3, 2.0],
          [739.99, 4.5, 1.3], [659.25, 5.5, 1.3], [554.37, 6.5, 1.5],
          [659.25, 7.8, 1.4], [739.99, 8.8, 1.5], [830.61, 9.8, 1.6],
          [880.0, 10.8, 3.2], [1108.73, 11.4, 3.4],
        ],
        bass: [[220.0, 0, 3.0], [185.0, 4.5, 2.8], [220.0, 10.8, 3.4]],
      },
      {
        title: "Moonlit Storyteller",
        tempo: 0.24,
        notes: [
          [293.66, 0, 1.4], [440.0, 1, 1.4], [587.33, 2, 1.6], [659.25, 3, 1.8],
          [739.99, 4.2, 1.6], [659.25, 5.4, 1.4], [587.33, 6.4, 1.5],
          [493.88, 7.6, 1.4], [587.33, 8.6, 1.6], [739.99, 9.8, 2.0],
          [880.0, 10.8, 2.6], [1174.66, 11.6, 3.5],
        ],
        bass: [[146.83, 0, 3.2], [185.0, 4.2, 3.0], [146.83, 10.8, 3.6]],
      },
    ];
    this.songResumeTimer = null;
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

  playNewCatSong(catNumber = 1, bookTitle = "") {
    const idx = Math.max(0, (catNumber - 1) % this.celebrationSongs.length);
    const song = this.celebrationSongs[idx];
    if (this.muted) return song.title;
    if (!this.ensureContext()) return song.title;

    // Pause ambient loop briefly so Momma Aurelia's dedicated short song shines clearly!
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.songResumeTimer) {
      clearTimeout(this.songResumeTimer);
      this.songResumeTimer = null;
    }

    // Subtle harmonic transpose after cycling through all 8 songs so every cat feels fresh!
    const cycle = Math.floor(Math.max(0, catNumber - 1) / this.celebrationSongs.length);
    const transpose = cycle > 0 ? Math.pow(2, ((cycle * 2 + bookTitle.length) % 5) / 12) : 1;

    let maxEndSec = 0;
    for (const [freq, beat, dur] of song.notes) {
      const delay = beat * song.tempo;
      this.pluckHarpString(freq * transpose, 0.2, dur, delay);
      maxEndSec = Math.max(maxEndSec, delay + dur);
    }
    for (const [freq, beat, dur] of song.bass) {
      const delay = beat * song.tempo;
      this.pluckHarpString(freq * transpose, 0.14, dur, delay);
    }

    // Gently resume ambient clearing harp after the song finishes
    this.songResumeTimer = window.setTimeout(() => {
      if (!this.muted && !this.videoPaused) {
        this.enabled = true;
        this.startAmbientHarp();
      }
    }, Math.round((maxEndSec + 0.6) * 1000));

    return song.title;
  }

  playCelebrationGlissando() {
    return this.playNewCatSong(1);
  }

  playStarChime() {
    if (this.muted) return;
    if (!this.ensureContext()) return;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((f, idx) => {
      this.pluckHarpString(f, 0.14, 1.8, idx * 0.065);
    });
  }

  pauseForVideo() {
    this.videoPaused = true;
    this.enabled = false;
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
    }
  }

  resumeAfterVideo() {
    if (!this.videoPaused) return;
    this.videoPaused = false;
    if (!this.muted && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.42, this.ctx.currentTime, 0.12);
      this.startAmbientHarp();
    }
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

  playJumpBoing() {
    if (this.muted) return;
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.16);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  playTennisThrow() {
    if (this.muted) return;
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.14);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playPlayfulBark(happy = false) {
    if (this.muted) return;
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const barks = happy ? [0, 0.17] : [0, 0.22];
    barks.forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      const startF = happy ? 340 + idx * 50 : 260 + idx * 30;
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(startF * 1.45, t + 0.045);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.65, t + 0.14);

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(950, t);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.12, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }
}

export const meadowAudio = new MeadowAudio();
