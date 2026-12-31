/**
 * Web Audio API Sound Engine for UNO! Official Arena
 * Synthesizes realistic card sounds, UNO callout, win/lose fanfares with volume control.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = 0.8;
    this.muted = false;
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this._createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _createNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  _playNoiseBurst({ duration = 0.08, freq = 1800, q = 1.5, gainVal = 0.35, startOffset = 0, endFreq = null }) {
    this.ensureContext();
    const t = this.ctx.currentTime + startOffset;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    if (endFreq) {
      filter.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
    }
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(t);
    src.stop(t + duration + 0.01);
  }

  _playTone({ freq = 440, endFreq = null, type = 'triangle', duration = 0.15, gainVal = 0.25, startOffset = 0 }) {
    this.ensureContext();
    const t = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  // Card Draw Sound: crisp paper slide + flick
  playDraw() {
    this._playNoiseBurst({ duration: 0.1, freq: 1400, endFreq: 3200, q: 1.4, gainVal: 0.34 });
    this._playTone({ freq: 240, endFreq: 420, type: 'sine', duration: 0.07, gainVal: 0.1 });
  }

  // Card Drop/Play Sound: satisfying table slap + snap
  playDrop() {
    this._playTone({ freq: 185, endFreq: 68, type: 'triangle', duration: 0.09, gainVal: 0.36 });
    this._playNoiseBurst({ duration: 0.065, freq: 2200, endFreq: 950, q: 1.1, gainVal: 0.4 });
  }

  // Card Shuffle Sound: rapid riffle flutter
  playShuffle() {
    const count = 11;
    for (let i = 0; i < count; i++) {
      const offset = i * 0.042;
      const pitch = 1500 + (i % 3) * 450 + Math.random() * 250;
      this._playNoiseBurst({
        duration: 0.04,
        freq: pitch,
        q: 1.8,
        gainVal: 0.28,
        startOffset: offset
      });
    }
  }

  // UNO! Callout Sound: energetic 3-note fanfare + sparkle
  playUno() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this._playTone({
        freq: f,
        type: 'triangle',
        duration: idx === 3 ? 0.45 : 0.14,
        gainVal: 0.3,
        startOffset: idx * 0.075
      });
    });
    this._playTone({ freq: 1046.5, type: 'sine', duration: 0.5, gainVal: 0.18, startOffset: 0.24 });
  }

  // Special Action Card Stingers
  playSpecial(type) {
    if (type === 'skip') {
      this._playTone({ freq: 440, endFreq: 220, type: 'sawtooth', duration: 0.18, gainVal: 0.16 });
    } else if (type === 'reverse') {
      this._playTone({ freq: 330, endFreq: 660, type: 'sine', duration: 0.16, gainVal: 0.22 });
      this._playTone({ freq: 660, endFreq: 330, type: 'sine', duration: 0.16, gainVal: 0.18, startOffset: 0.12 });
    } else if (type === 'draw2' || type === 'wild4') {
      this._playTone({ freq: 220, type: 'sawtooth', duration: 0.14, gainVal: 0.18 });
      this._playTone({ freq: 277.18, type: 'sawtooth', duration: 0.24, gainVal: 0.2, startOffset: 0.1 });
    } else if (type === 'wild') {
      this._playTone({ freq: 587.33, type: 'sine', duration: 0.22, gainVal: 0.2 });
    }
  }

  // Victory Fanfare
  playWin() {
    const melody = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.12, d: 0.14 },
      { f: 783.99, t: 0.24, d: 0.14 },
      { f: 1046.5, t: 0.38, d: 0.55 }
    ];
    melody.forEach((n) => {
      this._playTone({ freq: n.f, type: 'triangle', duration: n.d, gainVal: 0.3, startOffset: n.t });
    });
  }

  // Defeat Sound
  playLose() {
    const notes = [
      { f: 392.0, t: 0, d: 0.22 },
      { f: 349.23, t: 0.2, d: 0.22 },
      { f: 311.13, t: 0.4, d: 0.24 },
      { f: 261.63, t: 0.62, d: 0.5 }
    ];
    notes.forEach((n) => {
      this._playTone({ freq: n.f, type: 'triangle', duration: n.d, gainVal: 0.25, startOffset: n.t });
    });
  }

  playClick() {
    this._playTone({ freq: 620, endFreq: 480, type: 'sine', duration: 0.045, gainVal: 0.12 });
  }
}

window.soundEngine = new SoundEngine();
