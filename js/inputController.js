/**
 * Input Controller
 * Handles microphone, pointer, and optional gesture input
 */
class InputController {
  constructor() {
    this.mouseX = window.innerWidth * 0.5;
    this.mouseY = window.innerHeight * 0.5;
    this.prevMouseX = this.mouseX;
    this.prevMouseY = this.mouseY;
    this.pointerVelocity = 0;

    this.micLevel = 0;
    this.smoothedMicLevel = 0;
    this.micAttackFactor = 0.35;
    this.micReleaseFactor = 0.08;
    this.micNoiseFloor = 0.015;
    this.micMaxRms = 0.18;
    this.micEnabled = false;
    this.micStream = null;
    this.analyser = null;
    this.timeDomainData = null;

    this.handX = 0;
    this.handY = 0;
    this.handEnabled = false;

    this.setupPointerListeners();
  }

  /**
   * Setup pointer (mouse/touch) event listeners
   */
  setupPointerListeners() {
    document.addEventListener("mousemove", (e) => {
      this.setPointerPosition(e.clientX, e.clientY);
    });

    document.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length > 0) {
          this.setPointerPosition(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true },
    );

    document.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length > 0) {
          this.setPointerPosition(
            e.touches[0].clientX,
            e.touches[0].clientY,
            false,
          );
        }
      },
      { passive: true },
    );

    window.addEventListener("resize", () => {
      this.mouseX = constrain(this.mouseX, 0, window.innerWidth);
      this.mouseY = constrain(this.mouseY, 0, window.innerHeight);
      this.prevMouseX = this.mouseX;
      this.prevMouseY = this.mouseY;
    });
  }

  /**
   * Update pointer position and optionally track its movement speed
   */
  setPointerPosition(x, y, trackVelocity = true) {
    this.prevMouseX = this.mouseX;
    this.prevMouseY = this.mouseY;
    this.mouseX = x;
    this.mouseY = y;

    if (trackVelocity) {
      this.updatePointerVelocity();
      return;
    }

    this.pointerVelocity = 0;
  }

  /**
   * Calculate pointer velocity
   */
  updatePointerVelocity() {
    const dx = this.mouseX - this.prevMouseX;
    const dy = this.mouseY - this.prevMouseY;
    this.pointerVelocity = Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Request and enable microphone input
   */
  async enableMicrophone() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      this.micStream = stream;
      const audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();
      const source = audioContext.createMediaStreamSource(stream);
      this.analyser = audioContext.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.2;
      this.timeDomainData = new Uint8Array(this.analyser.fftSize);
      source.connect(this.analyser);

      this.micEnabled = true;
      this.updateMicLevel();

      return true;
    } catch (err) {
      console.error("Microphone access denied:", err);
      return false;
    }
  }

  /**
   * Disable microphone
   */
  disableMicrophone() {
    if (this.micStream) {
      this.micStream.getTracks().forEach((track) => track.stop());
    }
    this.micEnabled = false;
    this.micLevel = 0;
    this.smoothedMicLevel = 0;
  }

  /**
   * Update microphone level from analyser
   */
  updateMicLevel() {
    if (!this.micEnabled || !this.analyser) return;

    this.analyser.getByteTimeDomainData(this.timeDomainData);

    let sumSquares = 0;
    for (let i = 0; i < this.timeDomainData.length; i++) {
      const centeredSample = (this.timeDomainData[i] - 128) / 128;
      sumSquares += centeredSample * centeredSample;
    }
    const rms = Math.sqrt(sumSquares / this.timeDomainData.length);
    const gatedLevel = max(0, rms - this.micNoiseFloor);
    const normalizedLevel = constrain(
      gatedLevel / (this.micMaxRms - this.micNoiseFloor),
      0,
      1,
    );

    // A gentle boost makes normal speaking more visible without making silence noisy.
    this.micLevel = Math.pow(normalizedLevel, 0.75);

    // Fast attack, slower release keeps speech reactive while avoiding jitter.
    const smoothingFactor =
      this.micLevel > this.smoothedMicLevel
        ? this.micAttackFactor
        : this.micReleaseFactor;
    this.smoothedMicLevel =
      this.smoothedMicLevel * (1 - smoothingFactor) +
      this.micLevel * smoothingFactor;
  }

  /**
   * Get normalized pointer position (0 to 1)
   */
  getPointerNorm() {
    return {
      x: this.mouseX / window.innerWidth,
      y: this.mouseY / window.innerHeight,
    };
  }

  /**
   * Get current state as an object
   */
  getState() {
    this.updateMicLevel();
    this.pointerVelocity *= 0.82;

    if (this.pointerVelocity < 0.01) {
      this.pointerVelocity = 0;
    }

    return {
      mouseX: this.mouseX,
      mouseY: this.mouseY,
      pointerNorm: this.getPointerNorm(),
      pointerVelocity: this.pointerVelocity,
      micLevel: this.smoothedMicLevel,
      micEnabled: this.micEnabled,
      handEnabled: this.handEnabled,
    };
  }
}

// Create global instance
const inputController = new InputController();
