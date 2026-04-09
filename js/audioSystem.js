/**
 * Audio System
 * Reactive audio using Tone.js
 */

class AudioSystem {
  constructor() {
    this.enabled = false;
    this.synth = null;
    this.noise = null;
    this.filter = null;
    this.reverb = null;
    this.merger = null;
    this.volume = null;

    this.currentPitch = 80;
    this.targetPitch = 80;
    this.filterFreq = 2000;
    this.targetFilterFreq = 2000;
    this.reverbWet = 0.4;
  }

  /**
   * Initialize audio system (call after user interaction)
   */
  async initialize() {
    if (this.enabled) return;

    try {
      // Create master volume
      this.volume = new Tone.Volume(-6);

      // Create reverb
      this.reverb = new Tone.Reverb({
        decay: 3,
        wet: this.reverbWet,
      });

      // Create synth - smooth drone with modulation
      this.synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: {
          type: "sine",
          partials: [1, 2, 3, 4, 5], // harmonic series
        },
        envelope: {
          attack: 0.1,
          decay: 0.3,
          sustain: 0.7,
          release: 0.5,
        },
      });

      // Create noise layer for texture
      this.noise = new Tone.Synth({
        oscillator: { type: "sawtooth" },
        envelope: {
          attack: 0.05,
          decay: 0.1,
          sustain: 0.3,
          release: 0.2,
        },
      });

      // Create filter
      this.filter = new Tone.Filter({
        frequency: this.filterFreq,
        type: "lowpass",
        rolloff: -48,
      });

      // Setup routing: synth -> filter -> reverb -> volume -> out
      this.synth.connect(this.filter);
      this.synth.connect(this.reverb);

      this.filter.connect(this.reverb);
      this.reverb.connect(this.volume);
      this.volume.toDestination();

      // Route noise similarly
      this.noise.connect(this.filter);
      this.noise.connect(this.reverb);

      // Start base notes
      this.synth.triggerAttack("C2");
      this.synth.triggerAttack("E2");
      this.noise.triggerAttack("A1", 0.05);

      this.enabled = true;

      return true;
    } catch (err) {
      console.error("Audio initialization failed:", err);
      return false;
    }
  }

  /**
   * Update audio based on input parameters
   */
  update(state) {
    if (!this.enabled) return;

    const { micLevel, pointerNorm, pointerVelocity } = state;

    // Map microphone to pitch and volume
    // Lower frequencies for calm state, higher for active
    this.targetPitch = 60 + micLevel * 30; // 60 Hz to 90 Hz range

    // Smooth pitch transition
    this.currentPitch += (this.targetPitch - this.currentPitch) * 0.1;

    // Update synth notes
    try {
      this.synth.frequency.rampTo(this.currentPitch, 0.1);
    } catch (e) {
      // Synth might not be in correct state
    }

    // Map pointer X to filter frequency
    this.targetFilterFreq = 600 + pointerNorm.x * 3000; // 600Hz to 3600Hz
    this.filterFreq += (this.targetFilterFreq - this.filterFreq) * 0.15;
    this.filter.frequency.rampTo(this.filterFreq, 0.2);

    // Map pointer Y to reverb wetness
    this.reverbWet = 0.2 + pointerNorm.y * 0.6;
    this.reverb.wet.rampTo(this.reverbWet, 0.3);

    // Map microphone to volume
    this.volume.volume.value = -6 + micLevel * 12; // -6dB to 6dB

    // Movement speed can trigger accents
    if (pointerVelocity > 5) {
      this.addAccent(pointerNorm.x);
    }
  }

  /**
   * Add a transient accent (burst)
   */
  addAccent(normalizedX) {
    if (!this.enabled) return;

    // Trigger a short noise burst at a pitch influenced by X position
    const pitch = 100 + normalizedX * 200;

    try {
      const now = Tone.now();
      this.synth.triggerAttackRelease("8n", now);
    } catch (e) {
      // Silently fail if not in proper state
    }
  }

  /**
   * Stop audio
   */
  stop() {
    if (this.synth) this.synth.triggerRelease();
    if (this.noise) this.noise.triggerRelease();
    this.enabled = false;
  }
}

// Create global instance
const audioSystem = new AudioSystem();
