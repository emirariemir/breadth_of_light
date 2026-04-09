/**
 * Breath of Light
 * Main orchestration and p5.js setup
 */

let started = false;
let startOverlay, infoBox, controlsBox;

/**
 * p5.js setup function
 */
function setup() {
  // Create fullscreen canvas
  createCanvas(windowWidth, windowHeight);

  // Initialize visual system after canvas is created
  visualSystem.init();

  // Disable built-in p5.js drawing if needed
  noLoop();

  // Get UI elements
  startOverlay = document.getElementById("startOverlay");
  infoBox = document.getElementById("info");
  controlsBox = document.getElementById("controls");

  // Setup start button
  document
    .getElementById("startBtn")
    .addEventListener("click", startExperience);

  // Setup microphone toggle
  document
    .getElementById("toggleMic")
    .addEventListener("click", toggleMicrophone);

  // Handle window resize
  window.addEventListener("resize", () => {
    resizeCanvas(windowWidth, windowHeight);
  });

  // Resume animation loop once everything is ready
  loop();
}

/**
 * Start the experience
 */
async function startExperience() {
  if (started) return;
  started = true;

  // Hide overlay
  startOverlay.classList.add("hidden");

  // Show info and controls
  infoBox.classList.remove("hidden");
  controlsBox.classList.remove("hidden");

  // Keep the experience silent while preserving mic-driven visuals.
  await audioSystem.initialize();

  // Request microphone
  await inputController.enableMicrophone();
  updateMicStatus();
}

/**
 * Toggle microphone on/off
 */
async function toggleMicrophone() {
  if (inputController.micEnabled) {
    inputController.disableMicrophone();
    document.getElementById("micStatus").textContent = "Off";
  } else {
    const success = await inputController.enableMicrophone();
    if (success) {
      document.getElementById("micStatus").textContent = "On";
    } else {
      document.getElementById("micStatus").textContent = "Error";
    }
  }
}

/**
 * Update microphone status display
 */
function updateMicStatus() {
  if (inputController.micEnabled) {
    document.getElementById("micStatus").textContent = "On";
  }
}

/**
 * p5.js draw function - called every frame
 */
function draw() {
  if (!started) {
    background(0);
    return;
  }

  // Get current input state
  const inputState = inputController.getState();

  // Build global parameters for all systems
  const globalParams = {
    amp: inputState.micLevel,
    pointerX: inputState.mouseX,
    pointerY: inputState.mouseY,
    pointerNorm: inputState.pointerNorm,
    pointerVelocity: inputState.pointerVelocity,
    isPressed: inputState.isPressed,
    time: (frameCount * deltaTime) / 1000,
  };

  // Update visual system
  visualSystem.update(globalParams);

  // Update audio system
  audioSystem.update(inputState);

  // Display visuals
  visualSystem.display(globalParams);

  // Display debug info
  displayDebugInfo(globalParams);
}

/**
 * Handle window resizing
 */
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

/**
 * Display debug information (for development)
 */
function displayDebugInfo(params) {
  push();
  fill(0, 200, 255);
  textSize(12);
  text(`FPS: ${frameRate().toFixed(0)}`, 10, 20);
  text(`Particles: ${visualSystem.particles.length}`, 10, 35);
  text(`Mic: ${params.amp.toFixed(2)}`, 10, 50);
  text(`Velocity: ${params.pointerVelocity.toFixed(1)}`, 10, 65);
  pop();
}

/**
 * Handle keyboard shortcuts
 */
function keyPressed() {
  if (key === "d" || key === "D") {
    // Toggle debug info
    // Can implement debug mode here
  }
  if (key === "m" || key === "M") {
    // Toggle microphone
    toggleMicrophone();
  }
}

/**
 * Cleanup on page unload
 */
window.addEventListener("beforeunload", () => {
  if (audioSystem.enabled) {
    audioSystem.stop();
  }
  inputController.disableMicrophone();
});
