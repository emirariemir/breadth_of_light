/**
 * Breath of Light
 * Main orchestration and p5.js setup
 */

let started = false;
let gameOverOverlayShown = false;

let startOverlay;
let endOverlay;
let infoBox;
let controlsBox;
let gameHud;

let scoreValue;
let coreValue;
let enemyValue;
let powerValue;
let endLabel;
let finalScore;
let endSummary;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("monospace");

  visualSystem.init();
  noLoop();

  startOverlay = document.getElementById("startOverlay");
  endOverlay = document.getElementById("endOverlay");
  infoBox = document.getElementById("info");
  controlsBox = document.getElementById("controls");
  gameHud = document.getElementById("gameHud");

  scoreValue = document.getElementById("scoreValue");
  coreValue = document.getElementById("coreValue");
  enemyValue = document.getElementById("enemyValue");
  powerValue = document.getElementById("powerValue");
  endLabel = document.getElementById("endLabel");
  finalScore = document.getElementById("finalScore");
  endSummary = document.getElementById("endSummary");

  document
    .getElementById("startBtn")
    .addEventListener("click", startExperience);

  document.getElementById("replayBtn").addEventListener("click", replayGame);

  document
    .getElementById("toggleMic")
    .addEventListener("click", toggleMicrophone);

  window.addEventListener("resize", () => {
    resizeCanvas(windowWidth, windowHeight);
  });

  loop();
}

async function startExperience() {
  if (started) return;

  started = true;
  gameOverOverlayShown = false;
  visualSystem.resetGame();

  startOverlay.classList.add("hidden");
  endOverlay.classList.add("hidden");
  infoBox.classList.remove("hidden");
  controlsBox.classList.remove("hidden");
  gameHud.classList.remove("hidden");

  await audioSystem.initialize();

  let micReady = inputController.micEnabled;
  if (!micReady) {
    micReady = await inputController.enableMicrophone();
  }
  setMicStatus(micReady ? "On" : "Error");
}

async function replayGame() {
  if (!started) {
    await startExperience();
    return;
  }

  gameOverOverlayShown = false;
  visualSystem.resetGame();
  endOverlay.classList.add("hidden");
  gameHud.classList.remove("hidden");
  infoBox.classList.remove("hidden");

  let micReady = inputController.micEnabled;
  if (!micReady) {
    micReady = await inputController.enableMicrophone();
  }
  setMicStatus(micReady ? "On" : "Error");
}

async function toggleMicrophone() {
  if (inputController.micEnabled) {
    inputController.disableMicrophone();
    document.getElementById("micStatus").textContent = "Off";
    return;
  }

  const success = await inputController.enableMicrophone();
  setMicStatus(success ? "On" : "Error");
}

function updateMicStatus() {
  setMicStatus(inputController.micEnabled ? "On" : "Off");
}

function setMicStatus(value) {
  document.getElementById("micStatus").textContent = value;
}

function draw() {
  if (!started) {
    background(0);
    return;
  }

  const inputState = inputController.getState();
  const globalParams = {
    amp: inputState.micLevel,
    pointerX: inputState.mouseX,
    pointerY: inputState.mouseY,
    pointerNorm: inputState.pointerNorm,
    pointerVelocity: inputState.pointerVelocity,
    time: (frameCount * deltaTime) / 1000,
  };

  visualSystem.update(globalParams);
  audioSystem.update(inputState);
  visualSystem.display(globalParams);

  updateHud(inputState.micLevel);
}

function updateHud(micLevel) {
  const gameState = visualSystem.getGameState();

  scoreValue.textContent = `${gameState.score}`;
  coreValue.textContent = `${Math.round(gameState.coreHealth)}%`;
  enemyValue.textContent = `${gameState.activeEnemies}`;
  powerValue.textContent = `${Math.round(micLevel * 100)}%`;

  if (gameState.gameOver && !gameOverOverlayShown) {
    gameOverOverlayShown = true;
    endLabel.textContent = "Core Collapsed";
    finalScore.textContent = `Score ${gameState.score}`;
    endSummary.textContent = `You dissolved ${gameState.destroyedEnemies} blobs before the center fell.`;
    endOverlay.classList.remove("hidden");
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function keyPressed() {
  if (key === "m" || key === "M") {
    toggleMicrophone();
  }

  if ((key === "r" || key === "R") && visualSystem.getGameState().gameOver) {
    replayGame();
  }
}

window.addEventListener("beforeunload", () => {
  if (audioSystem.enabled) {
    audioSystem.stop();
  }
  inputController.disableMicrophone();
});
