/**
 * Input Controller
 * Handles microphone, pointer, and optional gesture input
 */
class InputController {
  constructor() {
    this.mouseX = 0;
    this.mouseY = 0;
    this.prevMouseX = 0;
    this.prevMouseY = 0;
    this.pointerVelocity = 0;
    this.isPressed = false;

    this.micLevel = 0;
    this.smoothedMicLevel = 0;
    this.micSmoothFactor = 0.15;
    this.micEnabled = false;
    this.micStream = null;
    this.analyser = null;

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
      this.prevMouseX = this.mouseX;
      this.prevMouseY = this.mouseY;
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      this.updatePointerVelocity();
    });

    document.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length > 0) {
          this.prevMouseX = this.mouseX;
          this.prevMouseY = this.mouseY;
          this.mouseX = e.touches[0].clientX;
          this.mouseY = e.touches[0].clientY;
          this.updatePointerVelocity();
        }
      },
      { passive: true },
    );

    document.addEventListener("mousedown", () => {
      this.isPressed = true;
    });

    document.addEventListener("mouseup", () => {
      this.isPressed = false;
    });

    document.addEventListener("touchstart", () => {
      this.isPressed = true;
    });

    document.addEventListener("touchend", () => {
      this.isPressed = false;
    });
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

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);

    // Calculate average level
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    this.micLevel = sum / dataArray.length / 255;

    // Smooth the level
    this.smoothedMicLevel =
      this.smoothedMicLevel * (1 - this.micSmoothFactor) +
      this.micLevel * this.micSmoothFactor;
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

    return {
      mouseX: this.mouseX,
      mouseY: this.mouseY,
      pointerNorm: this.getPointerNorm(),
      pointerVelocity: this.pointerVelocity,
      isPressed: this.isPressed,
      micLevel: this.smoothedMicLevel,
      micEnabled: this.micEnabled,
      handEnabled: this.handEnabled,
    };
  }
}

// Create global instance
const inputController = new InputController();
