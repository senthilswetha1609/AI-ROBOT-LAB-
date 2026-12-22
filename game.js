"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const taskOptions = document.getElementById("task-options");
const taskFeedback = document.getElementById("task-feedback");
const submitAnswer = document.getElementById("submit-answer");
const taskProgress = document.getElementById("task-progress");
const taskCategory = document.getElementById("task-category");
const taskQuestion = document.getElementById("task-question");
const levelProgress = document.getElementById("level-progress");
const levelProgressBar = document.getElementById("level-progress-bar");
const objectiveText = document.getElementById("objective-text");
const levelKicker = document.getElementById("level-kicker");
const missionTitle = document.getElementById("mission-title");
const playerScoreElement = document.getElementById("player-score");
const timerValue = document.getElementById("timer-value");
const levelTimer = document.getElementById("level-timer");
const sessionStatus = document.getElementById("session-status");
const pauseButton = document.getElementById("pause-button");
const resumeButton = document.getElementById("resume-button");
const soundOnButton = document.getElementById("sound-on");
const soundOffButton = document.getElementById("sound-off");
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

const levels = [
  [
    { category: "AI BASICS", question: "What helps an AI learn from examples?", options: ["Training data", "A magic button", "Patterns", "A random guess"], correct: [0, 2] },
    { category: "DATA", question: "Which item is useful data for recognizing a cat?", options: ["A cat photo", "A song lyric", "A cat name", "A random number"], correct: [0, 2] },
    { category: "AI USE", question: "Which tasks can a simple AI help with?", options: ["Sorting objects", "Breaking every rule", "Finding a picture", "Changing gravity"], correct: [0, 2] },
  ],
  [
    { category: "DATA QUALITY", question: "Which steps improve a noisy training dataset?", options: ["Remove duplicates", "Keep mislabeled examples", "Normalize features", "Delete validation data"], correct: [0, 2] },
    { category: "MODEL EVALUATION", question: "Which metrics help evaluate a classifier?", options: ["Precision", "File size only", "Recall", "Random seed value"], correct: [0, 2] },
    { category: "OVERFITTING", question: "Which actions can reduce overfitting?", options: ["Use regularization", "Memorize every sample", "Use validation data", "Remove all test checks"], correct: [0, 2] },
    { category: "SENSOR FUSION", question: "How can unreliable sensor readings be handled?", options: ["Combine multiple sensors", "Trust one noisy sensor", "Use calibration", "Ignore timestamps"], correct: [0, 2] },
    { category: "AI SAFETY", question: "Which practices support responsible AI deployment?", options: ["Test edge cases", "Hide model failures", "Add human oversight", "Use biased unknown data"], correct: [0, 2] },
  ],
  [
    { category: "REINFORCEMENT LEARNING", question: "Which concepts define an RL learning step?", options: ["State and action", "Random wallpaper", "Reward and transition", "Unrelated labels"], correct: [0, 2] },
    { category: "GENERALIZATION", question: "Which evidence indicates healthy generalization?", options: ["Strong unseen-data performance", "Perfect training memorization", "Low validation gap", "Ignoring edge cases"], correct: [0, 2] },
    { category: "DATA DISTRIBUTION", question: "What should be checked after deployment?", options: ["Training-serving distribution shift", "Only the UI font", "Drift and confidence", "Hardware price"], correct: [0, 2] },
    { category: "MLOPS", question: "Which practices support reliable model operations?", options: ["Versioned artifacts", "Undocumented overrides", "Monitoring and rollback", "No performance logs"], correct: [0, 2] },
    { category: "EXPLAINABILITY", question: "Which methods help explain model behavior?", options: ["Feature attribution", "Deleting audit logs", "Counterfactual examples", "Guaranteed certainty"], correct: [0, 2] },
    { category: "ADVERSARIAL AI", question: "How should safety-critical AI handle adversarial inputs?", options: ["Threat testing", "Blind trust", "Input validation and fallback", "Unlimited access"], correct: [0, 2] },
  ],
  [
    { category: "CAUSAL INFERENCE", question: "Which findings support a causal claim?", options: ["Controlled intervention", "Random association", "Temporal precedence", "Confound adjustment"], correct: [0, 2, 3] },
    { category: "BAYESIAN AI", question: "Which quantities are needed for Bayesian updating?", options: ["Prior", "A fixed posterior", "Likelihood", "Evidence"], correct: [0, 2, 3] },
    { category: "DISTRIBUTED TRAINING", question: "Which techniques address distributed instability?", options: ["Gradient clipping", "Synchronous unbounded updates", "Mixed precision", "Communication compression"], correct: [0, 2, 3] },
    { category: "RL THEORY", question: "What affects policy learning in partially observable environments?", options: ["Belief state", "Complete state visibility", "Memory or recurrence", "History-conditioned policy"], correct: [0, 2, 3] },
    { category: "ROBUSTNESS", question: "Which defenses improve uncertain-deployment robustness?", options: ["Adversarial training", "Removing uncertainty estimates", "OOD detection", "Distributional robustness"], correct: [0, 2, 3] },
    { category: "FAIRNESS", question: "Which analyses reveal subgroup unfairness?", options: ["Group metrics", "Aggregate-only reporting", "Intersectional evaluation", "Counterfactual audit"], correct: [0, 2, 3] },
    { category: "SYSTEM DESIGN", question: "Which elements belong in a safe AI release plan?", options: ["Rollback criteria", "No monitoring", "Human escalation", "Incident thresholds"], correct: [0, 2, 3] },
    { category: "VALIDATION", question: "Which practices strengthen experimental validity?", options: ["Pre-registration", "Repeated p-hacking", "Multiple seeds", "Independent test protocol"], correct: [0, 2, 3] },
  ],
  [
    { category: "IDENTIFIABILITY", question: "Which conditions challenge latent-model identifiability?", options: ["Label switching", "Over-identified constraints", "Symmetric latent representations", "Known full likelihood"], correct: [0, 2] },
    { category: "CONFOUNDING", question: "Which causal designs address unmeasured confounding?", options: ["Instrumental variables", "Post-treatment adjustment", "Negative controls", "Randomized encouragement"], correct: [0, 2, 3] },
    { category: "DOUBLY ROBUST", question: "Which components can make an estimator doubly robust?", options: ["Outcome model", "Naive unadjusted mean", "Propensity model", "Cross-fitting"], correct: [0, 2, 3] },
    { category: "OFFLINE RL", question: "Which techniques address offline-RL extrapolation error?", options: ["Conservative values", "Unchecked OOD actions", "Behavior constraints", "Pessimistic ensembles"], correct: [0, 2, 3] },
    { category: "DRO", question: "Which choices define a DRO objective?", options: ["Uncertainty set", "A single empirical point", "Robust loss", "Worst-case distribution"], correct: [0, 2, 3] },
    { category: "DIFFERENTIAL PRIVACY", question: "Which mechanisms provide differential privacy?", options: ["Calibrated noise", "Deleting only outliers", "Composition accounting", "Subsampled mechanisms"], correct: [0, 2, 3] },
    { category: "ALIGNMENT", question: "Which approaches resolve competing alignment objectives?", options: ["Pareto analysis", "Ignoring stakeholder tradeoffs", "Constrained optimization", "Explicit preferences"], correct: [0, 2, 3] },
    { category: "FOUNDATION MODEL RISK", question: "Which controls mitigate foundation-model risks?", options: ["Red-team evaluation", "Capability claims without tests", "Abstention and escalation", "Continuous monitoring"], correct: [0, 2, 3] },
    { category: "VERIFICATION", question: "Which methods verify bounded AI properties?", options: ["Reachability analysis", "Informal review only", "Symbolic verification", "Counterexample refinement"], correct: [0, 2, 3] },
    { category: "FINAL AUDIT", question: "What belongs in a final deployment audit?", options: ["Threat model", "Hidden failure backlog", "Reproducible evaluation", "Residual-risk sign-off"], correct: [0, 2, 3] },
  ],
];

const levelMeta = [
  ["LEVEL 1 // EASY AI TRAINING", "AI Basics Challenge", "Complete the AI basics tasks"],
  ["LEVEL 2 // ADVANCED AI TRAINING", "Advanced AI Systems Challenge", "Complete advanced tasks"],
  ["LEVEL 3 // EXPERT AI TRAINING", "Expert AI Operations Challenge", "Complete expert tasks"],
  ["LEVEL 4 // MASTER AI TRAINING", "Master Systems Challenge", "Complete difficult master tasks"],
  ["LEVEL 5 // FINAL AI TRAINING", "Final Certification Challenge", "Complete 10 final tasks"],
];
const durations = [180, 150, 120, 100, 90];

let activeLevel = 1;
let taskIndex = 0;
let levelCorrect = 0;
let selectedAnswers = new Set();
let taskSubmitted = false;
let playerScore = 0;
let running = true;
let attemptEnded = false;
let remainingSeconds = durations[0];
let timerInterval = null;
let soundEnabled = true;
let audioContext = null;
let reactionUntil = 0;
let reaction = "idle";
let highestUnlocked = 1;

try {
  highestUnlocked = Math.max(1, Math.min(5, Number(localStorage.getItem("aiRobotLabHighestUnlocked") || 1)));
} catch {}

function saveUnlock() {
  try { localStorage.setItem("aiRobotLabHighestUnlocked", String(highestUnlocked)); } catch {}
}

function updateUnlockButtons() {
  document.querySelectorAll(".level-button").forEach((button) => {
    const level = Number(button.dataset.level);
    const unlocked = level >= 1 && level <= 5 && level <= highestUnlocked;
    button.disabled = !unlocked;
    button.classList.toggle("locked", !unlocked);
  });
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function updateTimer() {
  timerValue.textContent = formatTime(remainingSeconds);
  levelTimer.classList.toggle("warning", remainingSeconds <= 30 && remainingSeconds > 10);
  levelTimer.classList.toggle("critical", remainingSeconds <= 10);
}

function startTimer() {
  clearInterval(timerInterval);
  remainingSeconds = durations[activeLevel - 1];
  attemptEnded = false;
  submitAnswer.disabled = false;
  updateTimer();
  timerInterval = setInterval(() => {
    if (!running || attemptEnded) return;
    remainingSeconds -= 1;
    updateTimer();
    if (remainingSeconds <= 0) endAttempt();
  }, 1000);
}

function setPaused(paused) {
  running = !paused;
  pauseButton.disabled = paused;
  resumeButton.disabled = !paused;
  sessionStatus.textContent = paused ? "PAUSED" : "ACTIVE";
}

pauseButton.addEventListener("click", () => setPaused(true));
resumeButton.addEventListener("click", () => setPaused(false));

function getAudioContext() {
  if (!soundEnabled) return null;
  if (!audioContext) {
    const ClassName = window.AudioContext || window.webkitAudioContext;
    if (!ClassName) return null;
    audioContext = new ClassName();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone(frequency, offset, duration, volume = 0.055) {
  const audio = getAudioContext();
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + offset;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + .015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + .02);
}

function playSound(kind) {
  if (!soundEnabled) return;
  if (kind === "correct") [523.25,659.25,783.99].forEach((f,i) => tone(f,i*.11,.16));
  if (kind === "wrong") [180,135].forEach((f,i) => tone(f,i*.14,.22,.065));
  if (kind === "level") [392,493.88,587.33,783.99].forEach((f,i) => tone(f,i*.13,.22,.06));
}

function setSound(enabled) {
  soundEnabled = enabled;
  soundOnButton.classList.toggle("active", enabled);
  soundOffButton.classList.toggle("active", !enabled);
  soundOnButton.setAttribute("aria-pressed", String(enabled));
  soundOffButton.setAttribute("aria-pressed", String(!enabled));
  if (enabled) playSound("correct");
}

soundOnButton.addEventListener("click", () => setSound(true));
soundOffButton.addEventListener("click", () => setSound(false));

function setReaction(kind) {
  reaction = kind;
  reactionUntil = performance.now() + 1800;
  playSound(kind === "correct" ? "correct" : "wrong");
}

function updateProgress() {
  const required = levels[activeLevel - 1].length;
  levelProgress.textContent = `${levelCorrect} / ${required} correct`;
  levelProgressBar.style.width = `${required ? levelCorrect / required * 100 : 0}%`;
}

function renderTask() {
  const task = levels[activeLevel - 1][taskIndex];
  selectedAnswers = new Set();
  taskSubmitted = false;
  taskProgress.textContent = `TASK ${taskIndex + 1} / ${levels[activeLevel - 1].length}`;
  taskCategory.textContent = task.category;
  taskQuestion.textContent = task.question;
  taskFeedback.textContent = "Select all concepts that apply.";
  taskFeedback.className = "";
  submitAnswer.textContent = "SUBMIT ANSWER";
  submitAnswer.disabled = false;
  taskOptions.innerHTML = "";

  task.options.forEach((text, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "task-option";
    button.textContent = text;
    button.addEventListener("click", () => {
      if (taskSubmitted || attemptEnded) return;
      if (selectedAnswers.has(index)) {
        selectedAnswers.delete(index);
        button.classList.remove("selected");
      } else {
        selectedAnswers.add(index);
        button.classList.add("selected");
      }
    });
    taskOptions.appendChild(button);
  });
  updateProgress();
}

submitAnswer.addEventListener("click", () => {
  if (attemptEnded) return;
  if (!taskSubmitted) {
    if (!selectedAnswers.size) {
      taskFeedback.textContent = "Choose at least one concept.";
      taskFeedback.className = "error";
      setReaction("wrong");
      return;
    }
    const task = levels[activeLevel - 1][taskIndex];
    const correct = task.correct.length === selectedAnswers.size && task.correct.every((answer) => selectedAnswers.has(answer));
    Array.from(taskOptions.children).forEach((button, index) => {
      if (task.correct.includes(index)) button.classList.add("correct");
      else if (selectedAnswers.has(index)) button.classList.add("incorrect");
    });
    taskSubmitted = true;
    if (correct) {
      levelCorrect += 1;
      playerScore += 100;
      playerScoreElement.textContent = String(playerScore).padStart(3, "0");
      taskFeedback.textContent = "Correct concepts identified. +100";
      taskFeedback.className = "success";
      setReaction("correct");
      updateProgress();
      if (levelCorrect >= levels[activeLevel - 1].length) showCompletion();
    } else {
      taskFeedback.textContent = "Not quite. Review the highlighted concepts.";
      taskFeedback.className = "error";
      setReaction("wrong");
    }
    submitAnswer.textContent = levelCorrect >= levels[activeLevel - 1].length ? "LEVEL COMPLETE" : "NEXT TASK";
  } else {
    if (levelCorrect >= levels[activeLevel - 1].length) return;
    taskIndex = taskIndex === levels[activeLevel - 1].length - 1 ? 0 : taskIndex + 1;
    renderTask();
  }
});

function showCompletion() {
  clearInterval(timerInterval);
  running = false;
  pauseButton.disabled = true;
  resumeButton.disabled = true;
  if (activeLevel < 5 && highestUnlocked === activeLevel) {
    highestUnlocked = activeLevel + 1;
    saveUnlock();
  }
  updateUnlockButtons();
  completionKicker.textContent = activeLevel === 5 ? "ALL LAB PROTOCOLS COMPLETE" : "LEVEL PROTOCOL COMPLETE";
  completionTitle.textContent = activeLevel === 5 ? "Victory" : `Level ${activeLevel} Complete`;
  completionMessage.textContent = activeLevel === 5 ? "Final certification achieved." : "Training objectives achieved.";
  completionScore.textContent = String(playerScore).padStart(3, "0");
  completionNext.textContent = activeLevel === 5 ? "PLAY AGAIN" : "NEXT LEVEL ›";
  completionCard.classList.toggle("victory", activeLevel === 5);
  playSound("level");
  setTimeout(() => { completionOverlay.hidden = false; }, 450);
}

function endAttempt() {
  if (attemptEnded) return;
  attemptEnded = true;
  clearInterval(timerInterval);
  remainingSeconds = 0;
  updateTimer();
  running = false;
  submitAnswer.disabled = true;
  taskOptions.querySelectorAll("button").forEach((button) => { button.disabled = true; });
  gameOverScore.textContent = String(playerScore).padStart(3, "0");
  setReaction("wrong");
  setTimeout(() => { gameOverOverlay.hidden = false; }, 350);
}

completionStay.addEventListener("click", () => {
  completionOverlay.hidden = true;
  setPaused(false);
});

completionNext.addEventListener("click", () => {
  completionOverlay.hidden = true;
  switchLevel(activeLevel === 5 ? 1 : activeLevel + 1);
});

retryLevelButton.addEventListener("click", () => {
  gameOverOverlay.hidden = true;
  switchLevel(activeLevel);
});

backToMenuButton.addEventListener("click", () => { window.location.href = "index.html"; });

function switchLevel(level) {
  if (!Number.isInteger(level) || level < 1 || level > 5 || level > highestUnlocked) return;
  activeLevel = level;
  taskIndex = 0;
  levelCorrect = 0;
  taskSubmitted = false;
  setPaused(false);
  document.querySelectorAll(".level-button").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.level) === level);
  });
  levelKicker.textContent = levelMeta[level - 1][0];
  missionTitle.textContent = levelMeta[level - 1][1];
  objectiveText.textContent = levelMeta[level - 1][2];
  renderTask();
  startTimer();
  updateUnlockButtons();
}

document.querySelectorAll(".level-button").forEach((button) => {
  button.addEventListener("click", () => switchLevel(Number(button.dataset.level)));
});

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function drawRobot(time) {
  const bounds = canvas.getBoundingClientRect();
  context.clearRect(0, 0, bounds.width, bounds.height);
  const active = time < reactionUntil;
  const bob = running ? Math.sin(time / 420) * 3 : 0;
  const celebration = reaction === "correct" && active ? Math.sin(time / 70) * 4 : 0;
  const x = bounds.width * .5;
  const y = bounds.height * .72 + bob - celebration;

  context.save();
  context.translate(x, y);
  context.scale(.58, .58);
  context.fillStyle = "rgba(99,245,223,.16)";
  context.beginPath();
  context.ellipse(0, 85, 62, 16, 0, 0, Math.PI * 2);
  context.fill();

  context.shadowColor = "#63f5df";
  context.shadowBlur = 18;
  context.fillStyle = "#63f5df";
  context.fillRect(-47, 0, 94, 75);
  context.shadowBlur = 0;
  context.fillStyle = "#dffcff";
  context.beginPath();
  context.roundRect(-58, -82, 116, 82, 24);
  context.fill();
  context.strokeStyle = "#63f5df";
  context.lineWidth = 4;
  context.stroke();

  context.fillStyle = "#14283d";
  context.beginPath();
  context.arc(-22, -48, 8, 0, Math.PI * 2);
  context.arc(22, -48, 8, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = reaction === "wrong" && active ? "#ff8292" : "#63f5df";
  context.beginPath();
  context.arc(-22, -50, 3, 0, Math.PI * 2);
  context.arc(22, -50, 3, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#63f5df";
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(-47, 18);
  context.lineTo(-82, 52);
  context.moveTo(47, 18);
  context.lineTo(82, 52);
  context.stroke();

  context.strokeStyle = "#63f5df";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-24, 75);
  context.lineTo(-24, 94);
  context.moveTo(24, 75);
  context.lineTo(24, 94);
  context.stroke();

  context.strokeStyle = "#63f5df";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(0, -82);
  context.lineTo(0, -104);
  context.stroke();
  context.fillStyle = "#b4fff3";
  context.beginPath();
  context.arc(0, -108, 7, 0, Math.PI * 2);
  context.fill();

  if (active) {
    context.fillStyle = reaction === "correct" ? "#67e6a6" : "#ff8292";
    context.font = "bold 12px monospace";
    context.textAlign = "center";
    context.fillText(reaction === "correct" ? "CORRECT!" : "TRY AGAIN", 0, -130);
  }
  context.restore();
}

function animate(time) {
  drawRobot(time);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", resizeCanvas);
updateUnlockButtons();
resizeCanvas();
switchLevel(1);
requestAnimationFrame(animate);
