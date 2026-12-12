/**
 * Procedural Web Audio ambient engine + portal/interaction sound effects.
 * Generates lush, zero-asset soundscapes tailored to each world and crossfades smoothly.
 */

const PRESETS = {
  hub: {
    baseFreqs: [110, 138.59, 164.81, 207.65, 246.94], // Warm dreamy Amaj9 analog synth pad
    filterFreq: 460,
    noiseLevel: 0.022,
    noiseFreq: 540,
    chimeNotes: [329.63, 415.3, 493.88, 554.37, 659.25, 830.61],
    chimeInterval: [2.6, 5.8],
    waveform: 'triangle',
    padGain: 0.072,
  },
  grove: {
    baseFreqs: [130.81, 196.0, 246.94, 329.63], // Cmaj7 ethereal
    filterFreq: 680,
    noiseLevel: 0.025,
    noiseFreq: 700,
    chimeNotes: [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5],
    chimeInterval: [1.8, 4.5],
    waveform: 'triangle',
    padGain: 0.065,
  },
  rain: {
    baseFreqs: [98.0, 146.83, 185.0, 220.0], // Gmaj9 cozy lo-fi pad
    filterFreq: 390,
    noiseLevel: 0.095,
    noiseFreq: 1350,
    chimeNotes: [293.66, 369.99, 440.0, 587.33],
    chimeInterval: [4.5, 9.0],
    waveform: 'sine',
    padGain: 0.075,
  },
  monolith: {
    baseFreqs: [55.0, 82.41, 110.0, 164.81], // Deep cosmic A1/E2/A2/E3 drone
    filterFreq: 310,
    noiseLevel: 0.04,
    noiseFreq: 260,
    chimeNotes: [220.0, 329.63, 440.0, 659.25],
    chimeInterval: [4.0, 8.5],
    waveform: 'sawtooth',
    padGain: 0.04,
  },
};

export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.currentPreset = null;
    this.activeGroup = null;
    this.chimeTimer = null;
    this.noiseBuffer = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);
      this.noiseBuffer = this._createPinkNoiseBuffer(3.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.currentPreset && !this.activeGroup) {
      this.setSoundscape(this.currentPreset);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, now, 0.08);
    }
    return !this.muted;
  }

  _createPinkNoiseBuffer(durationSec) {
    const length = Math.floor(this.ctx.sampleRate * durationSec);
    const buffer = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  setSoundscape(presetName) {
    this.currentPreset = presetName;
    if (!this.ctx || !this.master) return;

    const preset = PRESETS[presetName] || PRESETS.hub;
    const now = this.ctx.currentTime;

    // Fade out previous soundscape cleanly
    if (this.activeGroup) {
      const old = this.activeGroup;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0.0001, now + 1.1);
      setTimeout(() => {
        old.nodes.forEach((n) => {
          try { n.stop?.(); } catch {}
          try { n.disconnect?.(); } catch {}
        });
      }, 1300);
      this.activeGroup = null;
    }

    if (this.chimeTimer) {
      clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }

    const groupGain = this.ctx.createGain();
    groupGain.gain.setValueAtTime(0.0001, now);
    groupGain.gain.linearRampToValueAtTime(1.0, now + 1.4);
    groupGain.connect(this.master);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(preset.filterFreq, now);
    filter.Q.value = 1.2;
    filter.connect(groupGain);

    // Subtle slow LFO modulating filter warmth
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = preset.filterFreq * 0.25;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    const nodes = [lfo, lfoGain, filter, groupGain];

    // Pad voices with gentle detune
    const padBus = this.ctx.createGain();
    padBus.gain.value = preset.padGain;
    padBus.connect(filter);
    nodes.push(padBus);

    preset.baseFreqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = preset.waveform;
      osc.frequency.value = freq;
      osc.detune.value = (idx % 2 === 0 ? 1 : -1) * (3 + idx * 1.5);
      osc.connect(padBus);
      osc.start(now);
      nodes.push(osc);
    });

    // Filtered pink noise bed (air / breeze / rain)
    if (this.noiseBuffer && preset.noiseLevel > 0) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = presetName === 'rain' ? 'bandpass' : 'lowpass';
      noiseFilter.frequency.value = preset.noiseFreq;
      noiseFilter.Q.value = presetName === 'rain' ? 0.55 : 0.9;

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.value = preset.noiseLevel;

      src.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(groupGain);
      src.start(now);
      nodes.push(src, noiseFilter, noiseGain);
    }

    this.activeGroup = { gain: groupGain, nodes, preset };
    this._scheduleNextChime(preset);
  }

  _scheduleNextChime(preset) {
    const [minS, maxS] = preset.chimeInterval;
    const delayMs = (minS + Math.random() * (maxS - minS)) * 1000;
    this.chimeTimer = setTimeout(() => {
      if (!this.activeGroup || this.activeGroup.preset !== preset) return;
      const note = preset.chimeNotes[Math.floor(Math.random() * preset.chimeNotes.length)];
      this.playChime(note, 0.042, 2.8);
      this._scheduleNextChime(preset);
    }, delayMs);
  }

  playChime(freq = 528, volume = 0.08, duration = 1.9) {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.0, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.16;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    osc2.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(this.master);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  playPortalHover() {
    this.playChime(659.25, 0.038, 0.65);
  }

  playTeleport() {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.14);
    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(0.075, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(env);
    env.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playPortalWarp() {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;

    // Shimmering upward harmonic chord + airy whoosh
    [220, 329.63, 440, 659.25].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.85, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + 0.9);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.05 / (i * 0.35 + 1), now + 0.18);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      osc.connect(env);
      env.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.4);
    });

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.8;
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(1900, now + 0.55);
      filter.frequency.exponentialRampToValueAtTime(320, now + 1.25);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.18, now + 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);

      src.connect(filter);
      filter.connect(env);
      env.connect(this.master);
      src.start(now);
      src.stop(now + 1.35);
    }
  }
}
