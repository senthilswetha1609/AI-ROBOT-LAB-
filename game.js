"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const positionElement = document.getElementById("robot-position");
const pauseButton = document.getElementById("pause-button");
const resumeButton = document.getElementById("resume-button");
const resetButton = document.getElementById("reset-button");
const sessionStatus = document.getElementById("session-status");
const keys = new Set();

const robot = { x: 0, y: 0, width: 58, height: 64, speed: 180 };
let running = true;
let lastTime = performance.now();
let isMoving = false;
let robotReaction = "idle";
let reactionUntil = 0;
let robotAnimation = "idle";
let robotAnimationUntil = 0;
let soundEnabled = true;
let audioContext = null;

function getAudioContext() {
  if (!soundEnabled) return null;
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playTone(frequency, startOffset, duration, volume = 0.06, type = "sine") {
  const audio = getAudioContext();
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + startOffset;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playSound(effect) {
  if (!soundEnabled) return;
  if (effect === "correct") {
    playTone(523.25, 0, 0.12, 0.055, "triangle");
    playTone(659.25, 0.11, 0.12, 0.055, "triangle");
    playTone(783.99, 0.22, 0.18, 0.055, "triangle");
  } else if (effect === "wrong") {
    playTone(180, 0, 0.16, 0.065, "sawtooth");
    playTone(135, 0.14, 0.22, 0.055, "sawtooth");
  } else if (effect === "collect") {
    playTone(330, 0, 0.09, 0.045, "sine");
    playTone(440, 0.08, 0.09, 0.045, "sine");
    playTone(554.37, 0.16, 0.12, 0.045, "sine");
  } else if (effect === "level") {
    [392, 493.88, 587.33, 783.99].forEach((frequency, index) => {
      playTone(frequency, index * 0.13, 0.22, 0.06, "triangle");
    });
  }
}

function setRobotAnimation(animation, duration = 1800) {
  robotAnimation = animation;
  robotAnimationUntil = performance.now() + duration;
}
const laboratoryObstacles = [
  { x: 0.18, y: 0.32, width: 34, height: 14, speed: 58, axis: "x", phase: 0 },
  { x: 0.72, y: 0.68, width: 14, height: 34, speed: 48, axis: "y", phase: 1.8 },
  { x: 0.48, y: 0.18, width: 38, height: 12, speed: 42, axis: "x", phase: 3.2 },
  { x: 0.28, y: 0.72, width: 18, height: 18, speed: 70, axis: "diagonal", phase: 0.8 },
  { x: 0.82, y: 0.28, width: 30, height: 12, speed: 64, axis: "diagonal", phase: 2.4 },
  { x: 0.58, y: 0.78, width: 12, height: 30, speed: 76, axis: "y", phase: 4.1 },
  { x: 0.12, y: 0.58, width: 42, height: 10, speed: 92, axis: "x", phase: 1.1 },
  { x: 0.88, y: 0.52, width: 10, height: 42, speed: 88, axis: "y", phase: 2.7 },
  { x: 0.42, y: 0.48, width: 16, height: 16, speed: 96, axis: "diagonal", phase: 3.8 },
];

function constrainRobot(bounds) {
  const minX = 3;
  const maxX = Math.max(minX, bounds.width - 61);
  const minY = 7;
  const maxY = Math.max(minY, bounds.height - 63);
  robot.x = Math.max(minX, Math.min(maxX, robot.x));
  robot.y = Math.max(minY, Math.min(maxY, robot.y));
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  constrainRobot(bounds);
  draw();
}

function resetRobot() {
  const bounds = canvas.getBoundingClientRect();
  robot.x = bounds.width / 2 - robot.width / 2;
  robot.y = bounds.height / 2 - robot.height / 2;
  constrainRobot(bounds);
  updatePosition();
  draw();
}

function updatePosition() {
  positionElement.textContent = `X ${String(Math.round(robot.x)).padStart(3, "0")} / Y ${String(Math.round(robot.y)).padStart(3, "0")}`;
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function draw(time = performance.now()) {
  const bounds = canvas.getBoundingClientRect();
  context.clearRect(0, 0, bounds.width, bounds.height);

  context.strokeStyle = "rgba(88,232,224,.13)";
  context.lineWidth = 1;
  for (let x = 0; x < bounds.width; x += 32) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, bounds.height);
    context.stroke();
  }
  for (let y = 0; y < bounds.height; y += 32) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(bounds.width, y);
    context.stroke();
  }

  if (typeof activeLevel !== "undefined" && activeLevel >= 3) {
    laboratoryObstacles.forEach((obstacle) => {
      if (activeLevel === 3 && laboratoryObstacles.indexOf(obstacle) > 2) return;
      if (activeLevel === 4 && laboratoryObstacles.indexOf(obstacle) > 5) return;
      const baseX = obstacle.x * bounds.width;
      const baseY = obstacle.y * bounds.height;
      let x = baseX;
      let y = baseY;
      if (obstacle.axis === "x") x += Math.sin(time / 1000 * obstacle.speed / 25 + obstacle.phase) * bounds.width * 0.12;
      if (obstacle.axis === "y") y += Math.sin(time / 1000 * obstacle.speed / 25 + obstacle.phase) * bounds.height * 0.16;
      if (obstacle.axis === "diagonal") {
        x += Math.sin(time / 1000 * obstacle.speed / 25 + obstacle.phase) * bounds.width * 0.10;
        y += Math.cos(time / 1000 * obstacle.speed / 25 + obstacle.phase) * bounds.height * 0.10;
      }
      obstacle.drawX = x;
      obstacle.drawY = y;

      context.save();
      context.shadowColor = "#d69cff";
      context.shadowBlur = 14;
      context.fillStyle = "#b85fff";
      context.fillRect(x - obstacle.width / 2, y - obstacle.height / 2, obstacle.width, obstacle.height);
      context.fillStyle = "#f1d7ff";
      context.fillRect(x - obstacle.width / 2 + 4, y - obstacle.height / 2 + 4, 5, 5);
      context.restore();
    });
  }

  const idleBob = isMoving ? 0 : Math.sin(time / 420) * 2;
  const gait = isMoving ? Math.sin(time / 85) * 4 : 0;
  const reactionActive = time < reactionUntil;
  if (!reactionActive && robotReaction !== "idle") robotReaction = "idle";
  if (time >= robotAnimationUntil && robotAnimation !== "idle") {
    robotAnimation = "idle";
  }
  const reactionBounce = reactionActive ? Math.sin(time / 55) * (robotReaction === "correct" ? 3 : 1.5) : 0;
  const actionActive = robotAnimation !== "idle";
  const collectionPulse = robotAnimation === "collecting" ? 1 + Math.sin(time / 90) * 0.12 : 1;
  const celebrationSpin = robotAnimation === "levelComplete" ? Math.sin(time / 110) * 0.12 : 0;

  context.save();
  context.translate(robot.x + robot.width / 2, robot.y + robot.height - reactionBounce);
  context.rotate(celebrationSpin);

  context.fillStyle = "rgba(88,232,224,.16)";
  context.beginPath();
  context.ellipse(0, 3, 23 - (isMoving ? 2 : 0), 6, 0, 0, Math.PI * 2);
  context.fill();

  context.translate(0, idleBob);
  context.lineCap = "round";
  context.strokeStyle = "#4acfc8";
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(-13, -18);
  context.lineTo(-16 - gait * 0.35, -3);
  context.moveTo(13, -18);
  context.lineTo(16 + gait * 0.35, -3);
  context.stroke();

  context.fillStyle = "#67f1e5";
  roundedRect(context, -19, -31, 38, 20, 7);
  context.shadowColor = "#58e8e0";
  context.shadowBlur = 12;
  context.fill();
  context.shadowBlur = 0;

  context.fillStyle = "#dffcff";
  roundedRect(context, -23, -60, 46, 34, 12);
  context.fill();
  context.strokeStyle = "#58e8e0";
  context.lineWidth = 2;
  context.stroke();

  const blinkCycle = time % 4200;
  const blinking = blinkCycle > 3950;
  context.fillStyle = "#14283d";
  if (reactionActive && robotReaction === "incorrect") {
    context.lineWidth = 2.5;
    context.strokeStyle = "#ff8292";
    context.beginPath();
    context.moveTo(-14, -43); context.lineTo(-3, -47);
    context.moveTo(14, -43); context.lineTo(3, -47);
    context.stroke();
  } else if (blinking) {
    context.fillRect(-13, -44, 9, 2);
    context.fillRect(4, -44, 9, 2);
  } else {
    context.beginPath();
    context.arc(-8, -44, 4.2, 0, Math.PI * 2);
    context.arc(8, -44, 4.2, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#58e8e0";
    context.beginPath();
    context.arc(-7, -45, 1.3, 0, Math.PI * 2);
    context.arc(9, -45, 1.3, 0, Math.PI * 2);
    context.fill();
  }

  context.strokeStyle = "#1b5261";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, -37, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  context.stroke();

  context.strokeStyle = "#58e8e0";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(0, -60);
  context.lineTo(0, -67);
  context.stroke();
  context.fillStyle = "#9afff5";
  context.beginPath();
  context.arc(0, -69, 3.5, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#58e8e0";
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(-19, -24);
  context.quadraticCurveTo(-30 - gait * 0.25, -18, -31 - gait * 0.55, -8);
  context.moveTo(19, -24);
  context.quadraticCurveTo(30 + gait * 0.25, -18, 31 + gait * 0.55, -8);
  context.stroke();

  if (robotAnimation === "collecting") {
    context.save();
    context.translate(0, -45);
    context.fillStyle = "rgba(88,232,224,.18)";
    context.strokeStyle = "#9afff5";
    context.lineWidth = 2;
    for (let index = 0; index < 5; index += 1) {
      const angle = time / 550 + (index * Math.PI * 2) / 5;
      const radius = 31 * collectionPulse;
      context.beginPath();
      context.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, 3.5, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    }
    context.restore();
  }

  if (robotAnimation === "levelComplete") {
    context.save();
    context.fillStyle = "#ffd38f";
    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2 + time / 600;
      const radius = 38 + Math.sin(time / 180 + index) * 5;
      context.beginPath();
      context.arc(Math.cos(angle) * radius, -48 + Math.sin(angle) * radius, 2.5, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  if (actionActive) {
    context.fillStyle =
      robotAnimation === "levelComplete" ? "#ffd38f" :
      robotAnimation === "collecting" ? "#9afff5" : "#67e6a6";
    context.font = "bold 8px monospace";
    context.textAlign = "center";
    context.fillText(
      robotAnimation === "collecting" ? "COLLECTING DATA" :
      robotAnimation === "levelComplete" ? "LEVEL COMPLETE!" : "CORRECT!",
      0,
      -88
    );
  }

  if (reactionActive) {
    context.fillStyle = robotReaction === "correct" ? "#67e6a6" : "#ff8292";
    context.font = "bold 9px monospace";
    context.textAlign = "center";
    context.fillText(robotReaction === "correct" ? "CORRECT!" : "TRY AGAIN", 0, -82);
  }
  context.restore();
}

function update(delta) {
  const bounds = canvas.getBoundingClientRect();
  let x = 0;
  let y = 0;
  if (keys.has("w") || keys.has("arrowup")) y -= 1;
  if (keys.has("s") || keys.has("arrowdown")) y += 1;
  if (keys.has("a") || keys.has("arrowleft")) x -= 1;
  if (keys.has("d") || keys.has("arrowright")) x += 1;
  if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
  isMoving = running && (x !== 0 || y !== 0);
  robot.x += x * robot.speed * delta;
  robot.y += y * robot.speed * delta;
  constrainRobot(bounds);
  updatePosition();
  if (typeof activeLevel !== "undefined" && activeLevel >= 3) {
    const robotCenterX = robot.x + robot.width / 2;
    const robotCenterY = robot.y + robot.height / 2;
    laboratoryObstacles.forEach((obstacle) => {
      if (activeLevel === 3 && laboratoryObstacles.indexOf(obstacle) > 2) return;
      if (activeLevel === 4 && laboratoryObstacles.indexOf(obstacle) > 5) return;
      if (obstacle.drawX === undefined) return;
      const hit =
        Math.abs(robotCenterX - obstacle.drawX) < (robot.width + obstacle.width) / 2 &&
        Math.abs(robotCenterY - obstacle.drawY) < (robot.height + obstacle.height) / 2;
      if (hit) {
        robot.x = bounds.width / 2 - robot.width / 2;
        robot.y = bounds.height / 2 - robot.height / 2;
        constrainRobot(bounds);
        updatePosition();
      }
    });
  }
}

function frame(time) {
  const delta = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  if (running) update(delta);
  if (running) {
    pausedDrawTime = time;
    draw(time);
  } else {
    isMoving = false;
    draw(pausedDrawTime || time);
  }
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(key)) {
    event.preventDefault();
    keys.add(key);
  }
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());
window.addEventListener("resize", resizeCanvas);

const soundOnButton = document.getElementById("sound-on");
const soundOffButton = document.getElementById("sound-off");

function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  soundOnButton.classList.toggle("active", enabled);
  soundOffButton.classList.toggle("active", !enabled);
  soundOnButton.setAttribute("aria-pressed", String(enabled));
  soundOffButton.setAttribute("aria-pressed", String(!enabled));
  if (enabled) playSound("correct");
}

soundOnButton.addEventListener("click", () => setSoundEnabled(true));
soundOffButton.addEventListener("click", () => setSoundEnabled(false));

function setPaused(paused) {
  running = !paused;
  pauseButton.disabled = paused;
  resumeButton.disabled = !paused;
  sessionStatus.textContent = paused ? "PAUSED" : "ACTIVE";
  if (paused) keys.clear();
}

pauseButton.addEventListener("click", () => setPaused(true));
resumeButton.addEventListener("click", () => setPaused(false));

resetButton.addEventListener("click", () => {
  keys.clear();
  resetRobot();
});

document.querySelectorAll(".module").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".module").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".right-rail .info-panel").forEach((panel) => { panel.hidden = true; });
    document.getElementById(`${button.dataset.panel}-panel`).hidden = false;
  });
});

document.getElementById("diagnostic-button").addEventListener("click", (event) => {
  event.currentTarget.textContent = "CHECK COMPLETE";
  event.currentTarget.style.borderColor = "#58e8e0";
  setTimeout(() => { event.currentTarget.textContent = "RUN CHECK"; }, 1600);
});

document.querySelectorAll(".system-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("off");
  });
});

const stationModes = {
  collection: {
    mode: "DATA COLLECTION",
    title: "Sensor sample capture",
    description: "Gather movement and environment data from RX-07.",
    action: "START COLLECTION",
  },
  training: {
    mode: "MODEL TRAINING",
    title: "Neural pattern training",
    description: "Train navigation patterns using the collected dataset.",
    action: "BEGIN TRAINING",
  },
  testing: {
    mode: "MODEL TESTING",
    title: "Behavior validation",
    description: "Test routes, responses and safety constraints.",
    action: "RUN TEST SUITE",
  },
  prediction: {
    mode: "AI PREDICTION",
    title: "Real-time inference",
    description: "Predict RX-07's next optimal laboratory action.",
    action: "RUN PREDICTION",
  },
};

const stationOptions = document.querySelectorAll(".station-option");
const stationAction = document.getElementById("station-action");
const stationStatus = document.getElementById("station-status");
const stationProgress = document.getElementById("station-progress");
const stationQueue = document.getElementById("station-queue");
const stationOutput = document.getElementById("station-output");
let selectedStationMode = "collection";
let stationTimer = null;

function selectStationMode(mode) {
  if (stationTimer) {
    clearInterval(stationTimer);
    stationTimer = null;
  }
  selectedStationMode = mode;
  const details = stationModes[mode];

  stationOptions.forEach((option) => {
    const active = option.dataset.mode === mode;
    option.classList.toggle("active", active);
    option.setAttribute("aria-selected", String(active));
  });

  document.getElementById("work-mode").textContent = details.mode;
  document.getElementById("work-title").textContent = details.title;
  document.getElementById("work-description").textContent = details.description;
  stationAction.textContent = details.action;
  stationStatus.textContent = "STANDBY";
  stationStatus.classList.remove("running");
  stationAction.disabled = false;
  stationProgress.style.width = "8%";
  stationOutput.textContent = "READY";
}

stationOptions.forEach((option) => {
  option.addEventListener("click", () => selectStationMode(option.dataset.mode));
});

stationAction.addEventListener("click", () => {
  if (stationTimer) return;
  setRobotAnimation("collecting", 2200);
  playSound("collect");

  const details = stationModes[selectedStationMode];
  let progress = 8;
  stationStatus.textContent = "PROCESSING";
  stationStatus.classList.add("running");
  stationAction.textContent = "PROCESSING...";
  stationAction.disabled = true;
  stationOutput.textContent = "RUNNING";
  stationQueue.textContent = String(Object.keys(stationModes).indexOf(selectedStationMode) + 1).padStart(2, "0");
  stationProgress.style.width = `${progress}%`;

  stationTimer = setInterval(() => {
    if (!running) return;
    progress += 8;
    stationProgress.style.width = `${Math.min(progress, 100)}%`;

    if (progress >= 100) {
      clearInterval(stationTimer);
      stationTimer = null;
      stationStatus.textContent = "COMPLETE";
      stationStatus.classList.remove("running");
      stationAction.textContent = details.action;
      stationAction.disabled = false;
      stationOutput.textContent = selectedStationMode === "prediction" ? "ACTION FOUND" : "DATA READY";
    }
  }, 140);
});

const conceptTasks = [
  {
    category: "AI BASICS",
    question: "What helps an AI learn from examples?",
    options: ["Training data", "A magic button", "Patterns", "A random guess"],
    correct: [0, 2],
  },
  {
    category: "DATA",
    question: "Which item is useful data for recognizing a cat?",
    options: ["A cat photo", "A song lyric", "A cat name", "A random number"],
    correct: [0, 2],
  },
  {
    category: "AI USE",
    question: "Which tasks can a simple AI help with?",
    options: ["Sorting objects", "Breaking every rule", "Finding a picture", "Changing gravity"],
    correct: [0, 2],
  },
];

const levelTwoTasks = [
  {
    category: "DATA QUALITY",
    question: "Which steps improve a noisy training dataset?",
    options: ["Remove duplicates", "Keep mislabeled examples", "Normalize features", "Delete validation data"],
    correct: [0, 2],
  },
  {
    category: "MODEL EVALUATION",
    question: "Which metrics help evaluate a classifier?",
    options: ["Precision", "File size only", "Recall", "Random seed value"],
    correct: [0, 2],
  },
  {
    category: "OVERFITTING",
    question: "Which actions can reduce overfitting?",
    options: ["Use regularization", "Memorize every sample", "Use validation data", "Remove all test checks"],
    correct: [0, 2],
  },
  {
    category: "SENSOR FUSION",
    question: "How can unreliable sensor readings be handled?",
    options: ["Combine multiple sensors", "Trust one noisy sensor", "Use calibration", "Ignore timestamps"],
    correct: [0, 2],
  },
  {
    category: "AI SAFETY",
    question: "Which practices support responsible AI deployment?",
    options: ["Test edge cases", "Hide model failures", "Add human oversight", "Use biased unknown data"],
    correct: [0, 2],
  },
];

const levelThreeTasks = [
  {
    category: "REINFORCEMENT LEARNING",
    question: "Which concepts define an RL learning step?",
    options: ["State and action", "Random wallpaper", "Reward and transition", "Unrelated labels"],
    correct: [0, 2],
  },
  {
    category: "GENERALIZATION",
    question: "Which evidence best indicates healthy generalization?",
    options: ["Strong unseen-data performance", "Perfect training memorization", "Low validation gap", "Ignoring edge cases"],
    correct: [0, 2],
  },
  {
    category: "DATA DISTRIBUTION",
    question: "What should be checked when a model is deployed?",
    options: ["Training-serving distribution shift", "Only the UI font", "Drift and confidence", "Hardware price"],
    correct: [0, 2],
  },
  {
    category: "MLOPS",
    question: "Which practices support reliable model operations?",
    options: ["Versioned artifacts", "Undocumented overrides", "Monitoring and rollback", "No performance logs"],
    correct: [0, 2],
  },
  {
    category: "MODEL EXPLAINABILITY",
    question: "Which methods help explain model behavior?",
    options: ["Feature attribution", "Deleting audit logs", "Counterfactual examples", "Guaranteed certainty"],
    correct: [0, 2],
  },
  {
    category: "ADVERSARIAL AI",
    question: "How should a safety-critical AI handle adversarial inputs?",
    options: ["Threat testing", "Blind trust", "Input validation and fallback", "Unlimited access"],
    correct: [0, 2],
  },
];

const levelFourTasks = [
  {
    category: "CAUSAL INFERENCE",
    question: "Which findings support a causal claim rather than only correlation?",
    options: ["Controlled intervention", "Random association", "Temporal precedence", "Confound adjustment"],
    correct: [0, 2, 3],
  },
  {
    category: "BAYESIAN AI",
    question: "Which quantities are required for Bayesian posterior updating?",
    options: ["Prior", "A fixed posterior", "Likelihood", "Evidence or marginal likelihood"],
    correct: [0, 2, 3],
  },
  {
    category: "DISTRIBUTED TRAINING",
    question: "Which techniques address distributed-training instability?",
    options: ["Gradient clipping", "Synchronous unbounded updates", "Mixed precision", "Communication compression"],
    correct: [0, 2, 3],
  },
  {
    category: "RL THEORY",
    question: "Which concepts affect policy learning in partially observable environments?",
    options: ["Belief state", "Complete state visibility", "Memory or recurrence", "History-conditioned policy"],
    correct: [0, 2, 3],
  },
  {
    category: "MODEL ROBUSTNESS",
    question: "Which defenses improve robustness under uncertain deployment?",
    options: ["Adversarial training", "Removing uncertainty estimates", "OOD detection", "Distributional robustness"],
    correct: [0, 2, 3],
  },
  {
    category: "FAIRNESS",
    question: "Which analyses reveal subgroup unfairness?",
    options: ["Group metrics", "Aggregate-only reporting", "Intersectional evaluation", "Counterfactual audit"],
    correct: [0, 2, 3],
  },
  {
    category: "CAPSTONE SYSTEM DESIGN",
    question: "Which elements belong in a safe AI release plan?",
    options: ["Rollback criteria", "No monitoring", "Human escalation", "Incident thresholds"],
    correct: [0, 2, 3],
  },
  {
    category: "SCIENTIFIC VALIDATION",
    question: "Which practices strengthen experimental validity?",
    options: ["Pre-registration", "Repeated p-hacking", "Multiple seeds", "Independent test protocol"],
    correct: [0, 2, 3],
  },
];

const levelFiveTasks = [
  {
    category: "IDENTIFIABILITY",
    question: "Which conditions challenge identifiability of a latent-variable model?",
    options: ["Label switching", "Over-identified constraints", "Symmetric latent representations", "Known full likelihood"],
    correct: [0, 2],
  },
  {
    category: "CONFOUNDING",
    question: "Which causal designs help address unmeasured confounding?",
    options: ["Instrumental variables", "Post-treatment covariate adjustment", "Negative controls", "Randomized encouragement"],
    correct: [0, 2, 3],
  },
  {
    category: "DOUBLY ROBUST ESTIMATION",
    question: "Which components can make an estimator doubly robust?",
    options: ["Outcome model", "Naive unadjusted mean", "Propensity model", "Cross-fitting"],
    correct: [0, 2, 3],
  },
  {
    category: "OFFLINE RL",
    question: "Which techniques address extrapolation error in offline reinforcement learning?",
    options: ["Conservative value estimates", "Unchecked OOD actions", "Behavior constraints", "Pessimistic ensembles"],
    correct: [0, 2, 3],
  },
  {
    category: "DISTRIBUTIONALLY ROBUST OPTIMIZATION",
    question: "Which choices define a DRO robustness objective?",
    options: ["Uncertainty set", "A single empirical point", "Robust loss", "Worst-case distribution"],
    correct: [0, 2, 3],
  },
  {
    category: "DIFFERENTIAL PRIVACY",
    question: "Which mechanisms provide differential-privacy guarantees?",
    options: ["Calibrated noise", "Deleting only outliers", "Composition accounting", "Subsampled mechanisms"],
    correct: [0, 2, 3],
  },
  {
    category: "MULTI-OBJECTIVE ALIGNMENT",
    question: "Which approaches resolve competing alignment objectives?",
    options: ["Pareto analysis", "Ignoring stakeholder tradeoffs", "Constrained optimization", "Explicit preference modeling"],
    correct: [0, 2, 3],
  },
  {
    category: "FOUNDATION MODEL RISK",
    question: "Which controls mitigate high-impact foundation-model risks?",
    options: ["Red-team evaluation", "Capability claims without tests", "Abstention and escalation", "Continuous monitoring"],
    correct: [0, 2, 3],
  },
  {
    category: "FORMAL VERIFICATION",
    question: "Which methods can verify bounded AI system properties?",
    options: ["Reachability analysis", "Informal manual review only", "Symbolic verification", "Counterexample-guided refinement"],
    correct: [0, 2, 3],
  },
  {
    category: "FINAL SYSTEM AUDIT",
    question: "What belongs in a final deployment audit?",
    options: ["Threat model", "Hidden failure backlog", "Reproducible evaluation", "Residual-risk sign-off"],
    correct: [0, 2, 3],
  },
];

let activeLevel = 1;
let conceptTasksActive = conceptTasks;

let highestUnlockedLevel = 1;
try {
  const savedUnlock = Number(localStorage.getItem("aiRobotLabHighestUnlocked") || 1);
  highestUnlockedLevel = Math.max(1, Math.min(5, Number.isFinite(savedUnlock) ? savedUnlock : 1));
} catch {
  highestUnlockedLevel = 1;
}

function saveHighestUnlockedLevel() {
  try {
    localStorage.setItem("aiRobotLabHighestUnlocked", String(highestUnlockedLevel));
  } catch {
    // The level system still works for the current page when storage is unavailable.
  }
}

function updateLevelButtons() {
  document.querySelectorAll(".level-button").forEach((button) => {
    const level = Number(button.dataset.level);
    const unlocked = level >= 1 && level <= 5 && level <= highestUnlockedLevel;
    button.disabled = !unlocked;
    button.classList.toggle("locked", !unlocked);
  });
}

updateLevelButtons();

let currentTaskIndex = 0;
let selectedTaskAnswers = new Set();
let taskSubmitted = false;
let playerScore = 0;
let levelCorrectAnswers = 0;
let levelRequiredCorrectAnswers = conceptTasks.length;
const correctAnswerPoints = 100;

const taskProgress = document.getElementById("task-progress");
const taskCategory = document.getElementById("task-category");
const taskQuestion = document.getElementById("task-question");
const taskOptions = document.getElementById("task-options");
const taskFeedback = document.getElementById("task-feedback");
const submitAnswer = document.getElementById("submit-answer");
const playerScoreElement = document.getElementById("player-score");
const hudScore = document.querySelector(".hud-score");
const levelProgress = document.getElementById("level-progress");
const levelProgressBar = document.getElementById("level-progress-bar");
const timerValue = document.getElementById("timer-value");
const levelTimer = document.getElementById("level-timer");
const completionOverlay = document.getElementById("level-complete-overlay");
const completionCard = completionOverlay.querySelector(".completion-card");
const completionKicker = document.getElementById("completion-kicker");
const completionTitle = document.getElementById("completion-title");
const completionMessage = document.getElementById("completion-message");
const completionScore = document.getElementById("completion-score");
const completionNext = document.getElementById("completion-next");
const completionStay = document.getElementById("completion-stay");
const gameOverOverlay = document.getElementById("game-over-overlay");
const gameOverScore = document.getElementById("game-over-score");
const retryLevelButton = document.getElementById("retry-level");
const backToMenuButton = document.getElementById("back-to-menu");

const levelDurations = { 1: 180, 2: 150, 3: 120, 4: 100, 5: 90 };
let remainingSeconds = levelDurations[1];
let timerInterval = null;
let attemptEnded = false;
let pausedDrawTime = 0;
let lastDrawTimestamp = performance.now();

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updateTimerDisplay() {
  timerValue.textContent = formatTime(remainingSeconds);
  levelTimer.classList.toggle("warning", remainingSeconds <= 30 && remainingSeconds > 10);
  levelTimer.classList.toggle("critical", remainingSeconds <= 10);
}

function endTimedAttempt() {
  if (attemptEnded) return;
  attemptEnded = true;
  clearInterval(timerInterval);
  timerInterval = null;
  remainingSeconds = 0;
  updateTimerDisplay();
  taskFeedback.textContent = "TIME EXPIRED — level attempt ended.";
  taskFeedback.className = "error";
  submitAnswer.disabled = true;
  taskOptions.querySelectorAll("button").forEach((option) => { option.disabled = true; });
  triggerRobotReaction(false);
  running = false;
  gameOverScore.textContent = String(playerScore).padStart(3, "0");
  setTimeout(() => { gameOverOverlay.hidden = false; }, 350);
}

retryLevelButton.addEventListener("click", () => {
  gameOverOverlay.hidden = true;
  running = true;
  sessionStatus.textContent = "ACTIVE";
  switchLevel(activeLevel);
});

backToMenuButton.addEventListener("click", () => {
  window.location.href = "index.html";
});

function showLevelCompletion() {
  const finalLevel = activeLevel === 5;
  completionCard.classList.toggle("victory", finalLevel);
  completionKicker.textContent = finalLevel ? "ALL LAB PROTOCOLS COMPLETE" : "LEVEL PROTOCOL COMPLETE";
  completionTitle.textContent = finalLevel ? "Victory" : `Level ${activeLevel} Complete`;
  completionMessage.textContent = finalLevel
    ? "Final certification achieved. RX-07 is ready for deployment."
    : "Training objectives achieved. The next laboratory level is ready.";
  completionScore.textContent = String(playerScore).padStart(3, "0");
  completionNext.textContent = finalLevel ? "PLAY AGAIN" : "NEXT LEVEL ›";
  completionOverlay.hidden = false;
  running = false;
  setRobotAnimation(finalLevel ? "levelComplete" : "levelComplete", 3500);
  playSound("level");
}

completionStay.addEventListener("click", () => {
  completionOverlay.hidden = true;
  running = true;
  sessionStatus.textContent = "ACTIVE";
});

completionNext.addEventListener("click", () => {
  completionOverlay.hidden = true;
  running = true;
  sessionStatus.textContent = "ACTIVE";
  if (activeLevel >= 5) {
    switchLevel(1);
  } else {
    switchLevel(activeLevel + 1);
  }
});

function startLevelTimer(level) {
  clearInterval(timerInterval);
  remainingSeconds = levelDurations[level] || levelDurations[1];
  attemptEnded = false;
  submitAnswer.disabled = false;
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    if (!running || document.hidden) return;
    remainingSeconds -= 1;
    updateTimerDisplay();
    if (remainingSeconds <= 0) endTimedAttempt();
  }, 1000);
}

function updateLevelProgress() {
  levelProgress.textContent = `${levelCorrectAnswers} / ${levelRequiredCorrectAnswers} correct`;
  levelProgressBar.style.width = `${(levelCorrectAnswers / levelRequiredCorrectAnswers) * 100}%`;
}

function switchLevel(level) {
  if (!Number.isInteger(level) || level < 1 || level > 5 || level > highestUnlockedLevel) {
    taskFeedback.textContent =
      level > 5 ? "Final available level is Level 5." : "Complete the previous level to unlock this level.";
    taskFeedback.className = "error";
    return;
  }
  activeLevel = level;
  conceptTasksActive =
    level === 1 ? conceptTasks :
    level === 2 ? levelTwoTasks :
    level === 3 ? levelThreeTasks :
    level === 4 ? levelFourTasks :
    levelFiveTasks;
  levelRequiredCorrectAnswers = conceptTasksActive.length;
  currentTaskIndex = 0;
  levelCorrectAnswers = 0;
  taskSubmitted = false;
  document.querySelectorAll(".level-button").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.level) === level);
  });
  updateLevelButtons();
  document.querySelector(`[data-level="${level}"]`)?.classList.remove("locked");
  document.querySelector(`[data-level="${level}"]`)?.classList.add("active");
  document.getElementByById("level-2-challenges").hidden = level !== 2;

  document.getElementById("level-3-challenges").hidden = level !== 3;
  document.getElementById("level-4-challenges").hidden = level !== 4;
  document.getElementById("level-5-challenges").hidden = level !== 5;

  const heading = document.querySelector(".concept-task-heading");
  heading.querySelector("p").textContent =
    level === 1 ? "LEVEL 1 // EASY AI TRAINING" :
    level === 2 ? "LEVEL 2 // ADVANCED AI TRAINING" :
    level === 3 ? "LEVEL 3 // EXPERT AI TRAINING" :
    level === 4 ? "LEVEL 4 // MASTER AI TRAINING" :
    "LEVEL 5 // FINAL AI TRAINING";
  heading.querySelector("h3").textContent =
    level === 1 ? "AI Basics Challenge" :
    level === 2 ? "Advanced AI Systems Challenge" :
    level === 3 ? "Expert AI Operations Challenge" :
    level === 4 ? "Master Systems Challenge" :
    "Final Certification Challenge";
  document.querySelector(".level-objective strong").textContent =
    level === 1 ? "Complete the AI basics tasks" :
    level === 2 ? "Complete advanced tasks and laboratory challenges" :
    level === 3 ? "Complete expert tasks while avoiding moving obstacles" :
    level === 4 ? "Complete 8 difficult tasks while navigating 6 moving hazards" :
    "Complete 10 final tasks while navigating 9 complex hazards";
  ["challenge-sensor", "challenge-data", "challenge-model"].forEach((id) => {
    const challenge = document.getElementById(id);
    if (challenge) {
      challenge.textContent = "◇";
      challenge.parentElement.classList.remove("complete");
    }
  });
  updateLevelProgress();
  renderConceptTask();
  startLevelTimer(level);
}

function updateScore(points) {
  playerScore += points;
  playerScoreElement.textContent = String(playerScore).padStart(3, "0");
  hudScore.classList.remove("score-award");
  void hudScore.offsetWidth;
  hudScore.classList.add("score-award");
  setTimeout(() => hudScore.classList.remove("score-award"), 650);
}

function renderConceptTask() {
  const task = conceptTasksActive[currentTaskIndex];
  selectedTaskAnswers = new Set();
  taskSubmitted = false;
  taskProgress.textContent = `TASK ${currentTaskIndex + 1} / ${conceptTasksActive.length}`;
  taskCategory.textContent = task.category;
  taskQuestion.textContent = task.question;
  taskFeedback.textContent = "Select all concepts that apply.";
  taskFeedback.className = "";
  submitAnswer.textContent = "SUBMIT ANSWER";
  taskOptions.innerHTML = "";

  task.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "task-option";
    button.textContent = option;
    button.dataset.index = String(index);
    button.addEventListener("click", () => {
      if (taskSubmitted) return;
      if (selectedTaskAnswers.has(index)) {
        selectedTaskAnswers.delete(index);
        button.classList.remove("selected");
      } else {
        selectedTaskAnswers.add(index);
        button.classList.add("selected");
      }
    });
    taskOptions.appendChild(button);
  });
}

submitAnswer.addEventListener("click", () => {
  if (attemptEnded) return;
  if (!taskSubmitted) {
    if (selectedTaskAnswers.size === 0) {
      taskFeedback.textContent = "Choose at least one concept before submitting.";
      taskFeedback.className = "error";
      triggerRobotReaction(false);
      return;
    }

    const correct = conceptTasksActive[currentTaskIndex].correct;
    const isCorrect =
      selectedTaskAnswers.size === correct.length &&
      correct.every((answer) => selectedTaskAnswers.has(answer));

    Array.from(taskOptions.children).forEach((option, index) => {
      if (correct.includes(index)) option.classList.add("correct");
      else if (selectedTaskAnswers.has(index)) option.classList.add("incorrect");
    });

    taskSubmitted = true;
    if (isCorrect) {
      taskFeedback.textContent =
        currentTaskIndex === conceptTasksActive.length - 1
          ? `Excellent. AI concept challenge complete! +${correctAnswerPoints}`
          : `Correct concepts identified. +${correctAnswerPoints}`;
      taskFeedback.className = "success";
      triggerRobotReaction(true);
      updateScore(correctAnswerPoints);
      levelCorrectAnswers += 1;
      updateLevelProgress();
      if (activeLevel === 2) {
        const challengeIds = ["challenge-sensor", "challenge-data", "challenge-model"];
        const challengeIndex = [0, 2, 4].indexOf(currentTaskIndex);
        if (challengeIndex >= 0) {
          const challenge = document.getElementById(challengeIds[challengeIndex]);
          challenge.textContent = "✓";
          challenge.parentElement.classList.add("complete");
        }
      }
      if (levelCorrectAnswers >= levelRequiredCorrectAnswers) {
        taskFeedback.textContent =
          `LEVEL ${activeLevel} COMPLETE! ` +
          (activeLevel === 1 ? "Easy" : activeLevel === 2 ? "Advanced" : activeLevel === 3 ? "Expert" : activeLevel === 4 ? "Master" : "Final") +
          " AI training objectives achieved.";
        submitAnswer.textContent = "LEVEL COMPLETE";
        setRobotAnimation("levelComplete", 3500);
        clearInterval(timerInterval);
        timerInterval = null;
        if (activeLevel < 5 && highestUnlockedLevel === activeLevel) {
          highestUnlockedLevel = activeLevel + 1;
          saveHighestUnlockedLevel();
          updateLevelButtons();
          taskFeedback.textContent += ` Level ${activeLevel + 1} unlocked!`;
        }
        setTimeout(showLevelCompletion, 650);
      }
    } else {
      taskFeedback.textContent = "Not quite. Review the highlighted concepts.";
      taskFeedback.className = "error";
      triggerRobotReaction(false);
    }
    if (levelCorrectAnswers < levelRequiredCorrectAnswers) {
      submitAnswer.textContent =
        currentTaskIndex === conceptTasksActive.length - 1 ? "RESTART TASKS" : "NEXT TASK";
    }
    return;
  }

  if (levelCorrectAnswers >= levelRequiredCorrectAnswers) return;
  currentTaskIndex =
    currentTaskIndex === conceptTasksActive.length - 1 ? 0 : currentTaskIndex + 1;
  renderConceptTask();
});

document.querySelectorAll(".level-button").forEach((button) => {
  button.addEventListener("click", () => {
    setPaused(false);
    switchLevel(Number(button.dataset.level));
  });
});

startLevelTimer(1);

function triggerRobotReaction(correct) {
  robotReaction = correct ? "correct" : "incorrect";
  reactionUntil = performance.now() + 1800;
  if (correct) setRobotAnimation("correct", 1800);
  playSound(correct ? "correct" : "wrong");
  const labRoom = document.getElementById("lab-room");
  const conceptTask = document.querySelector(".concept-task");
  labRoom.classList.remove("feedback-success", "feedback-error");
  conceptTask.classList.remove("feedback-success", "feedback-error");
  void labRoom.offsetWidth;
  labRoom.classList.add(correct ? "feedback-success" : "feedback-error");
  conceptTask.classList.add(correct ? "feedback-success" : "feedback-error");
  setTimeout(() => labRoom.classList.remove("feedback-success", "feedback-error"), 900);
  setTimeout(() => conceptTask.classList.remove("feedback-success", "feedback-error"), 650);
}

renderConceptTask();
updateLevelProgress();

requestAnimationFrame(() => {
  resizeCanvas();
  resetRobot();
  requestAnimationFrame(frame);
});
