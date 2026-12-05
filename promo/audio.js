/* ============================================================================
   Supply Chain Workbench — 120 BPM Clean Rhythmic Film Score (Web Audio)
   Musical Design:
     - ZERO continuous low drone / zero oppressive pad hum! Pure transparent air
       between crisp, buoyant, rhythmic plucked/marimba voices.
     - ONE unified 4-bar harmonic cycle (Cmaj9 -> Fmaj9 -> Am9 -> G6/9) based on
       Act 2's airy marimba + brushed shaker + soft round pulse, with seamless
       head (Act 1) and tail (Act 3) variations + subtle tactile foley.
   ============================================================================ */
(function () {
  "use strict";

  const STEP_SEC = 0.125; // 16th note at 120 BPM (0.5s/beat, 2.0s/bar)

  function mtof(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Unified bright, uplifting 4-bar harmonic cycle (8.0s loop)
  const PROGRESSION = [
    // Bar 0: Cmaj9
    { bass: 48, arp: [64, 67, 71, 74, 72, 67] },
    // Bar 1: Fmaj9
    { bass: 53, arp: [69, 72, 76, 72, 74, 72] },
    // Bar 2: Am9
    { bass: 45, arp: [67, 71, 72, 76, 74, 71] },
    // Bar 3: G6/9
    { bass: 43, arp: [67, 71, 74, 76, 79, 74] }
  ];

  // Rhythmic step slots (out of 16 steps/bar) mapped to the 6 marimba notes
  const ARP_SLOTS = { 0: 0, 3: 1, 6: 2, 8: 3, 12: 4, 14: 5 };

  class PromoAudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.comp = null;
      this.reverb = null;
      this.reverbSend = null;
      this.noiseBuf = null;
      this.muted = false;

      // Subtle tactile foley cues woven seamlessly into the unified marimba theme
      this.cues = [
        // Act 1 crisp opening ticks & drop
        { t: 0.25, fn: (a) => a.playTick(0.06, 3800, -0.25) },
        { t: 0.50, fn: (a) => a.playTick(0.07, 4300, 0.20) },
        { t: 0.75, fn: (a) => a.playTick(0.08, 4800, -0.10) },
        { t: 0.95, fn: (a) => a.playDropWhoosh() },
        // 1.50s: Parcel lands cleanly & kicks off the rhythmic theme
        { t: 1.50, fn: (a) => a.playParcelLand() },
        { t: 1.72, fn: (a) => a.playMarimba(72, 0.13, 0.20, -0.06) }, // C5
        { t: 1.92, fn: (a) => a.playMarimba(67, 0.095, 0.18, 0.06) }, // G4
        // 4.35s: Overhead arm places cobalt chip
        { t: 4.35, fn: (a) => a.playMechanicalSnap() },
        // Soft foreground steel column air sweeps
        { t: 5.15, fn: (a) => a.playStereoWhoosh(0.42, 760, 0.075) },
        { t: 8.65, fn: (a) => a.playStereoWhoosh(0.42, 760, 0.075) },
        // 7.70s: Light portal glass shimmer
        { t: 7.70, fn: (a) => a.playPortalShimmer() },

        // Act 1 -> Act 2 light airy horizon curve breath
        { t: 11.20, fn: (a) => a.playAirLift(true) },
        // Act 2 foreground depth occlusion clouds, lighthouse chime & close gull
        { t: 16.00, fn: (a) => a.playStereoWhoosh(1.25, 1100, 0.10) },
        { t: 17.80, fn: (a) => a.playBell(79, 0.10, 1.8, 0.14) }, // G5 lighthouse bell
        { t: 19.65, fn: (a) => a.playStereoWhoosh(1.10, 1200, 0.09) },
        { t: 20.10, fn: (a) => a.playSeagullHarmonic() },

        // Act 2 -> Act 3 light airy horizon settle
        { t: 23.40, fn: (a) => a.playAirLift(false) },
        // Act 3 subtle foreground streetlamp sweeps
        { t: 26.20, fn: (a) => a.playStereoWhoosh(0.30, 1200, 0.055) },
        { t: 28.00, fn: (a) => a.playStereoWhoosh(0.34, 1100, 0.05) },
        // 30.25s: Docked at Arrival Pavilion -> crystal pure-fifth Arrival Chime
        { t: 30.25, fn: (a) => a.playArrivalChime() },

        // Act 4: Pure clean silence -> crisp seam unlock -> airy unfold -> radiant Cmaj9 Finale!
        { t: 36.20, fn: (a) => a.playSeamUnlock() },
        { t: 36.65, fn: (a) => a.playUnfoldBloom() },
        { t: 37.25, fn: (a) => a.playCobaltFinaleChord() }
      ];
    }

    ensureContext() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -14;
      this.comp.knee.value = 18;
      this.comp.ratio.value = 3.0;
      this.comp.attack.value = 0.004;
      this.comp.release.value = 0.18;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;
      this.master.connect(this.comp);
      this.comp.connect(this.ctx.destination);

      // Clean, airy 2.2s stereo hall reverb (high-passed at 260Hz so reverb NEVER gets muddy!)
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = this._createReverbImpulse(2.2, 2.9);

      const revHighpass = this.ctx.createBiquadFilter();
      revHighpass.type = "highpass";
      revHighpass.frequency.value = 260;

      const revLowpass = this.ctx.createBiquadFilter();
      revLowpass.type = "lowpass";
      revLowpass.frequency.value = 4400;

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.36;
      this.reverbSend.connect(this.reverb);
      this.reverb.connect(revHighpass);
      revHighpass.connect(revLowpass);
      revLowpass.connect(this.master);

      this.noiseBuf = this._createNoiseBuffer(2.0);
      return true;
    }

    _createReverbImpulse(duration, decay) {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * duration);
      const buf = this.ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let prev = 0;
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, decay);
          const white = Math.random() * 2 - 1;
          prev = prev * 0.45 + white * 0.55;
          data[i] = prev * env * 0.65;
        }
      }
      return buf;
    }

    _createNoiseBuffer(duration) {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * duration);
      const buf = this.ctx.createBuffer(1, len, rate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    unlock() {
      if (!this.ensureContext()) return false;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    isReady() {
      return !!(this.ctx && this.ctx.state === "running");
    }

    setMuted(flag) {
      this.muted = !!flag;
      if (this.master && this.ctx) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.88, now, 0.02);
      }
    }

    silenceContinuous() {
      // No continuous droning oscillators exist — nothing can linger!
    }

    _getChordAt(t) {
      const bar = Math.max(0, Math.floor(t / 2.0));
      if (t >= 30.0) return PROGRESSION[0];
      return PROGRESSION[bar % 4];
    }

    // ------------------------------------------------------------------------
    // Master Timeline Synchronization: update(prevT, curT, isPlaying)
    // ------------------------------------------------------------------------
    update(prevT, curT, isPlaying) {
      if (!this.ctx || this.ctx.state !== "running") return;
      if (!isPlaying || this.muted) return;
      if (curT <= prevT || curT - prevT > 0.25) return;

      // 1. Fire exact Foley Accents
      for (const cue of this.cues) {
        if (cue.t > prevT && cue.t <= curT) {
          cue.fn(this);
        }
      }

      // 2. Fire Unified 120 BPM Crisp Marimba & Pulse Groove
      const firstStep = Math.floor(prevT / STEP_SEC) + 1;
      const lastStep = Math.floor(curT / STEP_SEC);
      for (let s = firstStep; s <= lastStep; s++) {
        this._fireUnifiedGrooveStep(s, s * STEP_SEC);
      }
    }

    // ------------------------------------------------------------------------
    // ONE CONTINUOUS, LIGHT, BUOYANT 120 BPM GROOVE (2.0s -> 30.15s)
    // ------------------------------------------------------------------------
    _fireUnifiedGrooveStep(stepIndex, t) {
      if (t < 2.0 || t >= 30.15) return;

      const barStep = stepIndex % 16;
      const chord = this._getChordAt(t);

      const introBuild = clamp((t - 2.0) / 8.2, 0, 1);
      const act2Presence = clamp((t - 10.2) / 1.8, 0, 1) * (1 - clamp((t - 23.6) / 1.6, 0, 1));
      const act3Presence = clamp((t - 23.8) / 1.4, 0, 1);
      const brakeFade = t < 28.3 ? 1.0 : clamp(1 - (t - 28.3) / 1.8, 0, 1);

      if (brakeFade <= 0.02) return;

      // A) LIGHT, TIGHT ROUND PULSE KICK (punchy & clean, short decay — never boomy)
      if (barStep === 0) {
        const kickAmp = lerp(0.15, 0.23, Math.max(introBuild * 0.7, act2Presence, act3Presence)) * brakeFade;
        this.playKick(kickAmp, 108, 48);
      } else if (barStep === 10 && t >= 6.0 && t < 29.3) {
        const syncFade = clamp((t - 6.0) / 3.0, 0, 1);
        this.playKick(0.17 * syncFade * brakeFade, 102, 50);
      }

      // B) AIRY BRUSHED SHAKER (crisp rhythmic forward motion)
      if (barStep % 4 === 2 && t < 29.4) {
        const shAmp = lerp(0.052, 0.088, Math.max(act2Presence, act3Presence * 0.85)) * brakeFade;
        this.playShaker(shAmp, 0.068, (stepIndex % 2 === 0 ? -0.24 : 0.24));
      } else if (barStep % 2 === 1 && t >= 10.5 && t < 28.8) {
        this.playShaker(0.030 * brakeFade, 0.038, 0);
      }

      // C) SUBTLE ACT-COLOR MICRO-PERCUSSION
      //    Act 1: whisper-crisp watchmaker conveyor ticks
      if (t < 11.8 && barStep % 4 === 0) {
        const cFade = 1 - clamp((t - 9.8) / 2.0, 0, 1);
        if (cFade > 0.02) {
          this.playTick(0.06 * cFade, barStep === 4 || barStep === 12 ? 4600 : 3600, (barStep - 6) * 0.05);
        }
      }
      //    Act 3: crisp wood-rim tap on beats 2 & 4
      if (act3Presence > 0.05 && (barStep === 4 || barStep === 12) && t < 29.2) {
        this.playRimClick(0.095 * act3Presence * brakeFade, 1850);
      }

      // D) CLEAN SHORT BASS PLUCK (crisp bouncy bass, short decay so it stays light & rhythmic!)
      if (barStep === 0 || (barStep === 8 && t >= 8.0 && t < 29.4)) {
        const bAmp = lerp(0.09, 0.13, Math.max(introBuild, act2Presence, act3Presence)) * brakeFade;
        this.playBassPluck(chord.bass, bAmp, barStep === 0 ? 0.28 : 0.22);
      }

      // E) SIGNATURE BRIGHT DAMPED MARIMBA THEME (Main melodic heartbeat across all 3 acts!)
      const slot = ARP_SLOTS[barStep];
      if (slot !== undefined) {
        const playInAct1 = t >= 10.0 || (slot === 0 || slot === 2 || (t >= 6.0 && slot === 4));
        const playInBrake = t < 28.6 || slot === 0 || slot === 3;

        if (playInAct1 && playInBrake) {
          let midi = chord.arp[slot];
          // Act 3 sunlit variation: bright octave sparkle on select notes!
          if (act3Presence > 0.6 && (slot === 2 || slot === 5) && t < 28.8) {
            midi += 12;
          }
          const mAmp = lerp(0.088, 0.125, Math.max(introBuild * 0.7, act2Presence, act3Presence * 0.92)) * brakeFade;
          const mDur = lerp(0.20, 0.26, act2Presence);
          const pan = ((barStep - 7) / 14) * 0.44;
          this.playMarimba(midi, mAmp, mDur, pan);
        }
      }
    }

    // ------------------------------------------------------------------------
    // Clean, Bright, Tactile Voices
    // ------------------------------------------------------------------------
    playKick(amp, startHz, endHz) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(startHz, now);
      osc.frequency.exponentialRampToValueAtTime(endHz, now + 0.055);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.145);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    playRimClick(amp, freq) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.022);
      g.gain.setValueAtTime(amp, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.042);

      this.playTick(amp * 0.45, freq * 2.1, 0);
    }

    playTick(amp, freq, pan) {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = freq;
      flt.Q.value = 3.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(amp, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.026);

      src.connect(flt);
      flt.connect(g);
      this._connectPanned(g, pan || 0, false);
      src.start(now, Math.random() * 0.8, 0.032);
    }

    playShaker(amp, dur, pan) {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "highpass";
      flt.frequency.value = 5600;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(flt);
      flt.connect(g);
      this._connectPanned(g, pan || 0, false);
      src.start(now, Math.random() * 0.8, dur + 0.02);
    }

    playBassPluck(midi, amp, dur) {
      const now = this.ctx.currentTime;
      const freq = mtof(midi);
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;

      const flt = this.ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(freq * 4.0, now);
      flt.frequency.exponentialRampToValueAtTime(freq * 1.6, now + dur);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playMarimba(midi, amp, dur, pan) {
      const now = this.ctx.currentTime;
      const freq = mtof(midi);
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;

      // Crisp woody 4th-harmonic mallet attack
      const over = this.ctx.createOscillator();
      over.type = "sine";
      over.frequency.value = freq * 4;
      const overG = this.ctx.createGain();
      overG.gain.setValueAtTime(amp * 0.22, now);
      overG.gain.exponentialRampToValueAtTime(0.0005, now + 0.022);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(g);
      over.connect(overG);
      overG.connect(g);
      this._connectPanned(g, pan || 0, true);
      osc.start(now);
      over.start(now);
      osc.stop(now + dur + 0.03);
      over.stop(now + 0.04);
    }

    playBell(midi, amp, dur, pan) {
      const now = this.ctx.currentTime;
      const freq = mtof(midi);
      const ratios = [1, 2.0, 3.01];
      const weights = [1.0, 0.30, 0.12];
      const bus = this.ctx.createGain();

      ratios.forEach((r, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq * r;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(amp * weights[idx], now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0006, now + dur / (idx + 1));
        osc.connect(g);
        g.connect(bus);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      });
      this._connectPanned(bus, pan || 0, true);
    }

    // ------------------------------------------------------------------------
    // Crisp, Airy Foley Accents
    // ------------------------------------------------------------------------
    playDropWhoosh() {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.Q.value = 1.6;
      flt.frequency.setValueAtTime(1600, now);
      flt.frequency.exponentialRampToValueAtTime(420, now + 0.48);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.50);

      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      src.start(now, 0, 0.54);
    }

    playParcelLand() {
      this.playKick(0.34, 132, 48);
      this.playRimClick(0.14, 920);
    }

    playMechanicalSnap() {
      this.playRimClick(0.11, 2100);
      this.playMarimba(76, 0.10, 0.16, 0.06);
    }

    playPortalShimmer() {
      const notes = [72, 79, 86]; // C5, G5, D6
      notes.forEach((n, i) => {
        setTimeout(() => {
          if (this.ctx && this.ctx.state === "running" && !this.muted) {
            this.playBell(n, 0.065, 1.35, (i - 1) * 0.26);
          }
        }, i * 55);
      });
    }

    playStereoWhoosh(dur, peakHz, amp) {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.Q.value = 1.3;
      flt.frequency.setValueAtTime(peakHz * 0.6, now);
      flt.frequency.exponentialRampToValueAtTime(peakHz, now + dur * 0.45);
      flt.frequency.exponentialRampToValueAtTime(peakHz * 0.5, now + dur);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(amp, now + dur * 0.45);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(flt);
      flt.connect(g);

      if (typeof this.ctx.createStereoPanner === "function") {
        const panner = this.ctx.createStereoPanner();
        panner.pan.setValueAtTime(0.85, now);
        panner.pan.linearRampToValueAtTime(-0.85, now + dur);
        g.connect(panner);
        panner.connect(this.master);
        panner.connect(this.reverbSend);
      } else {
        g.connect(this.master);
      }
      src.start(now, Math.random() * 0.5, dur + 0.05);
    }

    playAirLift(upward) {
      // Bright, breezy bandpass air breath (never muddy low-end rumble!)
      const now = this.ctx.currentTime;
      const dur = 1.1;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.Q.value = 1.1;
      flt.frequency.setValueAtTime(upward ? 620 : 2100, now);
      flt.frequency.exponentialRampToValueAtTime(upward ? 2200 : 680, now + dur);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + dur * 0.48);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      g.connect(this.reverbSend);
      src.start(now, 0.1, dur + 0.05);
    }

    playSeagullHarmonic() {
      this.playStereoWhoosh(0.9, 1450, 0.085);
      this.playBell(88, 0.052, 0.85, 0.42);
      setTimeout(() => {
        if (this.ctx && this.ctx.state === "running" && !this.muted) {
          this.playBell(86, 0.044, 0.95, -0.35);
        }
      }, 220);
    }

    playArrivalChime() {
      this.playBell(79, 0.14, 1.9, -0.10);
      setTimeout(() => {
        if (this.ctx && this.ctx.state === "running" && !this.muted) {
          this.playBell(86, 0.16, 2.3, 0.10);
        }
      }, 155);
    }

    playSeamUnlock() {
      this.playRimClick(0.14, 2700);
      this.playTick(0.12, 6000, 0);
    }

    playUnfoldBloom() {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.Q.value = 1.0;
      flt.frequency.setValueAtTime(600, now);
      flt.frequency.exponentialRampToValueAtTime(3000, now + 0.62);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.68);

      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      g.connect(this.reverbSend);
      src.start(now, 0.2, 0.72);
    }

    playCobaltFinaleChord() {
      // Crystal-clear, radiant Apple-style Cmaj9 chime chord (clean, uplifting, zero muddy drone!)
      const now = this.ctx.currentTime;
      const dur = 4.6;

      // Clean warm bass root (C3 = 130.8Hz + subtle soft C2 octave)
      const root = this.ctx.createOscillator();
      root.type = "sine";
      root.frequency.value = mtof(48); // C3
      const rootG = this.ctx.createGain();
      rootG.gain.setValueAtTime(0.001, now);
      rootG.gain.linearRampToValueAtTime(0.24, now + 0.03);
      rootG.gain.exponentialRampToValueAtTime(0.0008, now + 3.8);
      root.connect(rootG);
      rootG.connect(this.master);
      root.start(now);
      root.stop(now + 4.0);

      // Luminous crystalline open voicing (G3, C4, D4, E4, G4, B4) — pure bright clarity!
      const chordMidi = [55, 60, 62, 64, 67, 71];
      const bus = this.ctx.createGain();
      const flt = this.ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(2800, now);
      flt.frequency.exponentialRampToValueAtTime(1100, now + dur);

      bus.connect(flt);
      flt.connect(this.master);
      flt.connect(this.reverbSend);

      chordMidi.forEach((m, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = mtof(m);

        const g = this.ctx.createGain();
        const peak = idx < 2 ? 0.13 : 0.095;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.025 + idx * 0.012);
        g.gain.exponentialRampToValueAtTime(0.0006, now + dur);

        osc.connect(g);
        this._connectPannedTo(g, bus, (idx - 2.5) * 0.20);
        osc.start(now);
        osc.stop(now + dur + 0.1);
      });

      // Pure crystal top harmonic sparkle (G5 + D6)
      this.playBell(79, 0.11, 3.0, -0.15);
      this.playBell(86, 0.075, 2.8, 0.15);
    }

    _connectPanned(node, pan, withReverb) {
      if (typeof this.ctx.createStereoPanner === "function" && Math.abs(pan) > 0.01) {
        const p = this.ctx.createStereoPanner();
        p.pan.value = clamp(pan, -1, 1);
        node.connect(p);
        p.connect(this.master);
        if (withReverb) p.connect(this.reverbSend);
      } else {
        node.connect(this.master);
        if (withReverb) node.connect(this.reverbSend);
      }
    }

    _connectPannedTo(node, dest, pan) {
      if (typeof this.ctx.createStereoPanner === "function" && Math.abs(pan) > 0.01) {
        const p = this.ctx.createStereoPanner();
        p.pan.value = clamp(pan, -1, 1);
        node.connect(p);
        p.connect(dest);
      } else {
        node.connect(dest);
      }
    }
  }

  window.PromoAudio = new PromoAudioEngine();
})();
