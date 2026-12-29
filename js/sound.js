/**
 * Tactile Web Audio synthesizer + Study Desk Ambient Noise for Mindflux.
 */
(function (global) {
  'use strict';

  const MARIMBA_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77];

  class TactileAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.ambientActive = false;
      this.ambientTrack = 'off';
      this.ambientVolume = 0.45;
      this.ambientNodes = [];
      this.ambientTimers = [];
      this.ambientGain = null;
      this.ambientAudioEl = null;
      this.ambientReqId = 0;
      this._clickIdx = 0;
      this._lastFxAt = 0;
      this._globalBound = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
    }

    _markFx() {
      this._lastFxAt = typeof global.performance?.now === 'function' ? global.performance.now() : Date.now();
    }

    /**
     * Soft creamy mechanical-kalimba tap with warm low-passed body and subtle pentatonic harmonic.
     */
    playClick() {
      this._markFx();
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Creamy tactile low-mid wood tap
      const body = ctx.createOscillator();
      const bodyFlt = ctx.createBiquadFilter();
      const bodyGain = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(290, now);
      body.frequency.exponentialRampToValueAtTime(115, now + 0.032);
      bodyFlt.type = 'lowpass';
      bodyFlt.frequency.value = 1150;
      bodyGain.gain.setValueAtTime(0.001, now);
      bodyGain.gain.linearRampToValueAtTime(0.085, now + 0.004);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      body.connect(bodyFlt);
      bodyFlt.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(now);
      body.stop(now + 0.046);

      // 2. Subtle pastel kalimba overtone rotating gently across Cmaj9 notes
      const noteFreq = MARIMBA_SCALE[this._clickIdx % MARIMBA_SCALE.length];
      this._clickIdx += 1;
      const chime = ctx.createOscillator();
      const chimeFlt = ctx.createBiquadFilter();
      const chimeGain = ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(noteFreq, now);
      chimeFlt.type = 'lowpass';
      chimeFlt.frequency.value = 2200;
      chimeGain.gain.setValueAtTime(0.001, now);
      chimeGain.gain.linearRampToValueAtTime(0.026, now + 0.005);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      chime.connect(chimeFlt);
      chimeFlt.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start(now);
      chime.stop(now + 0.08);
    }

    /**
     * Bright pastel dual-note glass bell confirmation for switches, tabs & selections.
     */
    playSelect() {
      this._markFx();
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        const t = now + i * 0.028;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        flt.type = 'lowpass';
        flt.frequency.value = 2600;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(i === 0 ? 0.045 : 0.055, t + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        osc.connect(flt);
        flt.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
      });
    }

    /**
     * Gentle downward marimba droplet when unchecking or collapsing.
     */
    playUncheck() {
      this._markFx();
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    }

    playPress() {
      this._markFx();
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(145, now);
      sub.frequency.exponentialRampToValueAtTime(52, now + 0.16);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.18, now + 0.008);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.19);

      // Warm Cmaj9 bloom through a gentle lowpass filter
      [261.63, 392.0, 493.88, 587.33, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        const t = now + 0.045 + idx * 0.036;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        flt.type = 'lowpass';
        flt.frequency.value = 1850;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.055, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(flt);
        flt.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    }

    /**
     * Warm felt ink-stamp thump (smooth triangle body — zero harsh buzzer waves).
     */
    playStamp() {
      this._markFx();
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(76, now + 0.075);
      flt.type = 'lowpass';
      flt.frequency.value = 900;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    }

    /**
     * Crisp bubbly water-drop confirm sound with harmonic overtone shimmer.
     */
    playPop() {
      this._markFx();
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.065);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);

      const over = ctx.createOscillator();
      const overGain = ctx.createGain();
      over.type = 'sine';
      over.frequency.setValueAtTime(1140, now + 0.015);
      overGain.gain.setValueAtTime(0.001, now + 0.015);
      overGain.gain.linearRampToValueAtTime(0.032, now + 0.025);
      overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      over.connect(overGain);
      overGain.connect(ctx.destination);
      over.start(now + 0.015);
      over.stop(now + 0.12);
    }

    playVictory() {
      this._markFx();
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        const t = now + i * 0.068;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        flt.type = 'lowpass';
        flt.frequency.value = 2800;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.085, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        osc.connect(flt);
        flt.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.32);
      });
    }

    bindGlobalClickAudio() {
      if (this._globalBound || typeof global.document === 'undefined') return;
      this._globalBound = true;
      global.document.addEventListener('click', (ev) => {
        if (!this.enabled || !ev.isTrusted) return;
        const hit = ev.target?.closest?.(
          'button, [role="button"], select, summary, input[type="checkbox"], input[type="radio"], a.btn, [data-cal-day]'
        );
        if (!hit || hit.disabled) return;
        const now = typeof global.performance?.now === 'function' ? global.performance.now() : Date.now();
        if (now - this._lastFxAt < 80) return;
        if (hit.classList.contains('view-btn') || hit.classList.contains('proj-pill') || hit.dataset.megaTheme) {
          this.playSelect();
        } else {
          this.playClick();
        }
      }, false);
    }

    stopAmbient() {
      this.ambientReqId += 1;
      if (this.ambientAudioEl) {
        try { this.ambientAudioEl.pause(); } catch (_) {}
        try { this.ambientAudioEl.src = ''; } catch (_) {}
        this.ambientAudioEl = null;
      }
      this.ambientTimers.forEach((id) => clearInterval(id));
      this.ambientTimers = [];
      this.ambientNodes.forEach((node) => {
        try { if (typeof node.stop === 'function') node.stop(); } catch (_) {}
        try { node.disconnect(); } catch (_) {}
      });
      this.ambientNodes = [];
      this.ambientGain = null;
      this.ambientActive = false;
      this.ambientTrack = 'off';
    }

    setAmbientVolume(vol) {
      const clamped = Math.max(0.05, Math.min(1, Number(vol) || 0.45));
      this.ambientVolume = clamped;
      if (this.ambientAudioEl) {
        this.ambientAudioEl.volume = Math.max(0.03, Math.min(1, clamped * 0.85));
      }
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(clamped * 0.45, this.ctx.currentTime, 0.06);
      }
    }

    setAmbientTrack(trackId, vol) {
      if (vol !== undefined) {
        this.ambientVolume = Math.max(0.05, Math.min(1, Number(vol) || 0.45));
      }
      if (!trackId || trackId === 'off') {
        this.stopAmbient();
        return false;
      }

      this.stopAmbient();
      const reqId = this.ambientReqId;
      this.ambientActive = true;
      this.ambientTrack = trackId;

      const AUDIO_FILES = {
        lofi: 'audio/lofi.mp3',
        fire: 'audio/fire.mp3',
        white: 'audio/white.mp3',
        pink: 'audio/pink.mp3',
        rain: 'audio/rain.mp3',
        ocean: 'audio/ocean.mp3',
        forest: 'audio/forest.mp3',
      };

      const fileUrl = AUDIO_FILES[trackId];
      if (fileUrl && typeof global.Audio === 'function') {
        const audio = new global.Audio(fileUrl);
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = Math.max(0.03, Math.min(1, this.ambientVolume * 0.85));
        const fallback = () => {
          if (this.ambientReqId !== reqId) return;
          if (this.ambientAudioEl === audio) this.ambientAudioEl = null;
          this.startSynthAmbient(trackId);
        };
        audio.addEventListener('error', fallback, { once: true });
        this.ambientAudioEl = audio;
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(fallback);
        }
        return true;
      }

      return this.startSynthAmbient(trackId);
    }

    startSynthAmbient(trackId) {
      const ctx = this.ensureContext();
      if (!ctx) return false;
      const master = ctx.createGain();
      master.gain.value = this.ambientVolume * 0.45;
      master.connect(ctx.destination);
      this.ambientGain = master;
      this.ambientNodes.push(master);

      const makeNoiseBuffer = (mode, seconds = 3) => {
        const len = Math.floor(ctx.sampleRate * seconds);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, lastOut = 0;
        for (let i = 0; i < len; i += 1) {
          const w = Math.random() * 2 - 1;
          if (mode === 'white') {
            data[i] = w * 0.28;
          } else if (mode === 'brown') {
            lastOut = (lastOut + 0.02 * w) / 1.02;
            data[i] = lastOut * 2.2;
          } else {
            b0 = 0.997 * b0 + w * 0.029;
            b1 = 0.985 * b1 + w * 0.032;
            b2 = 0.950 * b2 + w * 0.048;
            data[i] = (b0 + b1 + b2 + w * 0.02) * 0.28;
          }
        }
        return buf;
      };

      const startFilteredNoise = (mode, filterType, freq, q = 0.7, gainScale = 1) => {
        const src = ctx.createBufferSource();
        src.buffer = makeNoiseBuffer(mode, 3);
        src.loop = true;
        const flt = ctx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.value = freq;
        flt.Q.value = q;
        const g = ctx.createGain();
        g.gain.value = gainScale;
        src.connect(flt);
        flt.connect(g);
        g.connect(master);
        src.start(0);
        this.ambientNodes.push(src, flt, g);
        return { src, flt, g };
      };

      if (trackId === 'rain') {
        startFilteredNoise('pink', 'lowpass', 1200, 0.7, 0.95);
        startFilteredNoise('white', 'bandpass', 2400, 0.9, 0.14);
      } else if (trackId === 'white') {
        startFilteredNoise('white', 'lowpass', 4200, 0.5, 0.55);
      } else if (trackId === 'pink') {
        startFilteredNoise('pink', 'lowpass', 1800, 0.55, 0.72);
      } else if (trackId === 'brown') {
        startFilteredNoise('brown', 'lowpass', 460, 0.7, 1.15);
      } else if (trackId === 'forest') {
        const { flt } = startFilteredNoise('pink', 'bandpass', 580, 0.85, 0.48);
        const breezeLfo = ctx.createOscillator();
        const breezeGain = ctx.createGain();
        breezeLfo.frequency.value = 0.16;
        breezeGain.gain.value = 220;
        breezeLfo.connect(breezeGain);
        breezeGain.connect(flt.frequency);
        breezeLfo.start(0);
        this.ambientNodes.push(breezeLfo, breezeGain);
        const chimeNotes = [523.25, 587.33, 659.25, 783.99, 880.0];
        const playChime = () => {
          if (!this.ambientActive || this.ambientTrack !== 'forest') return;
          const now = ctx.currentTime;
          const freq = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
          const osc = ctx.createOscillator();
          const cg = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          cg.gain.setValueAtTime(0.001, now);
          cg.gain.linearRampToValueAtTime(0.055, now + 0.04);
          cg.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
          osc.connect(cg);
          cg.connect(master);
          osc.start(now);
          osc.stop(now + 1.85);
        };
        playChime();
        const chimeTimer = setInterval(playChime, 2900);
        this.ambientTimers.push(chimeTimer);
      } else if (trackId === 'ocean') {
        const { flt, g } = startFilteredNoise('pink', 'lowpass', 520, 0.8, 0.85);
        const lfo = ctx.createOscillator();
        const lfoFreqGain = ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoFreqGain.gain.value = 340;
        lfo.connect(lfoFreqGain);
        lfoFreqGain.connect(flt.frequency);
        const ampLfo = ctx.createGain();
        ampLfo.gain.value = 0.25;
        lfo.connect(ampLfo);
        ampLfo.connect(g.gain);
        lfo.start(0);
        this.ambientNodes.push(lfo, lfoFreqGain, ampLfo);
      } else if (trackId === 'fire') {
        startFilteredNoise('brown', 'lowpass', 260, 0.8, 1.05);
        startFilteredNoise('pink', 'bandpass', 850, 1.1, 0.22);
        const crackleTimer = setInterval(() => {
          if (!this.ambientActive || this.ambientTrack !== 'fire') return;
          if (Math.random() > 0.55) return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const cg = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1100 + Math.random() * 2400, now);
          osc.frequency.exponentialRampToValueAtTime(180, now + 0.032);
          cg.gain.setValueAtTime(0.08 + Math.random() * 0.12, now);
          cg.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
          osc.connect(cg);
          cg.connect(master);
          osc.start(now);
          osc.stop(now + 0.042);
        }, 170);
        this.ambientTimers.push(crackleTimer);
      } else if (trackId === 'lofi') {
        // Warm dreamy lofi Rhodes pad + faint vinyl crackle
        startFilteredNoise('pink', 'highpass', 3200, 0.7, 0.05);
        const chords = [
          [261.63, 329.63, 392.00, 493.88], // Cmaj7
          [220.00, 261.63, 329.63, 392.00], // Am7
          [174.61, 220.00, 261.63, 329.63], // Fmaj7
          [196.00, 246.94, 293.66, 349.23], // G7sus/6
        ];
        let step = 0;
        const playChord = () => {
          if (!this.ambientActive || this.ambientTrack !== 'lofi') return;
          const now = ctx.currentTime;
          const notes = chords[step % chords.length];
          step += 1;
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const flt = ctx.createBiquadFilter();
            const g = ctx.createGain();
            osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, now);
            flt.type = 'lowpass';
            flt.frequency.value = 920;
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.065, now + 0.45);
            g.gain.exponentialRampToValueAtTime(0.001, now + 3.7);
            osc.connect(flt);
            flt.connect(g);
            g.connect(master);
            osc.start(now);
            osc.stop(now + 3.8);
          });
        };
        playChord();
        const chordTimer = setInterval(playChord, 3600);
        this.ambientTimers.push(chordTimer);
      }

      this.ambientActive = true;
      this.ambientTrack = trackId;
      return true;
    }

    toggleAmbientRain() {
      if (this.ambientActive) {
        this.stopAmbient();
        return false;
      }
      return this.setAmbientTrack('rain');
    }
  }

  global.MindfluxAudio = new TactileAudio();
  global.MindfluxAudio.bindGlobalClickAudio();
})(window);
