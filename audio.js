/**
 * Romantic ambient acoustic guitar / music-box synthesizer (Web Audio API)
 * Also seamlessly plays `config.musicUrl` (e.g., audio/song.mp3) if provided.
 */

export class RomanticAudio {
  constructor(config = {}) {
    this.musicUrl = config.musicUrl || null;
    this.ctx = null;
    this.master = null;
    this.audioEl = null;
    this.isPlaying = false;
    this.loopTimer = null;
    this.stepIndex = 0;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    this.play();
    return true;
  }

  play() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    if (this.musicUrl) {
      if (!this.audioEl) {
        this.audioEl = new Audio(this.musicUrl);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.55;
        this.audioEl.addEventListener('error', () => {
          this.musicUrl = null;
          if (this.isPlaying) this._startSynth();
        });
      }
      this.audioEl.play().catch(() => {
        this._startSynth();
      });
      return;
    }

    this._startSynth();
  }

  pause() {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  _pluck(freq, startTime, duration = 1.6, volume = 0.22, type = 'triangle') {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  _startSynth() {
    this._ensureContext();
    if (this.loopTimer) clearInterval(this.loopTimer);

    // Warm romantic progression: G - Em - C - D (similar chill acoustic feel)
    const chords = [
      [196.0, 293.66, 392.0, 493.88, 587.33], // Gmaj
      [164.81, 246.94, 329.63, 392.0, 493.88], // Em
      [130.81, 261.63, 329.63, 392.0, 523.25], // Cmaj
      [146.83, 220.0, 293.66, 369.99, 440.0]  // Dmaj
    ];
    const pattern = [0, 1, 2, 3, 2, 4, 3, 1];
    const beatMs = 420;

    const tick = () => {
      if (!this.isPlaying || !this.ctx) return;
      const chordIdx = Math.floor(this.stepIndex / 8) % chords.length;
      const notePos = this.stepIndex % 8;
      const chord = chords[chordIdx];
      const now = this.ctx.currentTime + 0.02;

      // Bass note on beat 1
      if (notePos === 0) {
        this._pluck(chord[0], now, 3.1, 0.25, 'sine');
      }
      // Arpeggiated gentle acoustic pluck
      const freq = chord[pattern[notePos]];
      this._pluck(freq, now, 1.5, notePos === 5 ? 0.16 : 0.12, 'triangle');

      // Occasional soft high music-box sparkle
      if (notePos === 4 && chordIdx % 2 === 0) {
        this._pluck(chord[3] * 2, now + 0.12, 1.4, 0.06, 'sine');
      }
      if (notePos === 7 && chordIdx === 3) {
        this._pluck(587.33 * 1.5, now + 0.05, 1.2, 0.055, 'sine');
      }
      this.stepIndex++;
    };

    tick();
    this.loopTimer = setInterval(tick, beatMs);
  }

  playChime(pitch = 587.33) {
    try {
      this._ensureContext();
      const now = this.ctx.currentTime + 0.01;
      this._pluck(pitch, now, 0.9, 0.18, 'sine');
      this._pluck(pitch * 1.25, now + 0.08, 1.1, 0.14, 'sine');
      this._pluck(pitch * 1.5, now + 0.16, 1.3, 0.11, 'sine');
    } catch {
      // Ignore audio errors on restricted devices
    }
  }
}
