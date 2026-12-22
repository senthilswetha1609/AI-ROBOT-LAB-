"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const statusElement = document.getElementById("game-status");
const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");
const robotXElement = document.getElementById("robot-x");
const robotYElement = document.getElementById("robot-y");
const titleScreen = document.getElementById("title-screen");
const gameScreen = document.getElementById("game-screen");
const titleStartButton = document.getElementById("title-start-button");
const instructionsButton = document.getElementById("instructions-button");
const instructionsDialog = document.getElementById("instructions-dialog");
const closeInstructionsButton = document.getElementById("close-instructions");
const dialogStartButton = document.getElementById("dialog-start-button");
const backButton = document.getElementById("back-button");

const keys = new Set();
const robot = {
  x: 0,
  y: 0,
  width: 38,
  height: 38,
  speed: 220,
};

let isRunning = false;
let lastTime = 0;
let animationFrameId = null;

function resizeCanvas() {
  const wrapper = canvas.parentElement;
  const bounds = wrapper.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  canvas.style.width = `${bounds.width}px`;
  canvas.style.height = `${bounds.height}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  robot.x = Math.min(robot.x || bounds.width / 2, bounds.width - robot.width);
  robot.y = Math.min(robot.y || bounds.height / 2, bounds.height - robot.height);
  draw();
}

function resetRobot() {
  const bounds = canvas.getBoundingClientRect();
  robot.x = bounds.width / 2 - robot.width / 2;
  robot.y = bounds.height / 2 - robot.height / 2;
  updateStats();
  draw();
}

function setRunning(running) {
  isRunning = running;
  statusElement.textContent = isRunning ? "Running" : "Paused";
  startButton.textContent = isRunning ? "Pause" : "Start";

  if (isRunning) {
    lastTime = performance.now();
    animationFrameId = requestAnimationFrame(gameLoop);
  } else if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

function getMovement() {
  let horizontal = 0;
  let vertical = 0;

  if (keys.has("w") || keys.has("arrowup")) vertical -= 1;
  if (keys.has("s") || keys.has("arrowdown")) vertical += 1;
  if (keys.has("a") || keys.has("arrowleft")) horizontal -= 1;
  if (keys.has("d") || keys.has("arrowright")) horizontal += 1;

  if (horizontal !== 0 && vertical !== 0) {
    horizontal *= Math.SQRT1_2;
    vertical *= Math.SQRT1_2;
  }

  return { horizontal, vertical };
}

function update(deltaTime) {
  const bounds = canvas.getBoundingClientRect();
  const movement = getMovement();
  robot.x += movement.horizontal * robot.speed * deltaTime;
  robot.y += movement.vertical * robot.speed * deltaTime;
  robot.x = Math.max(0, Math.min(bounds.width - robot.width, robot.x));
  robot.y = Math.max(0, Math.min(bounds.height - robot.height, robot.y));
  updateStats();
}

function drawGrid(bounds) {
  context.fillStyle = "#0d1322";
  context.fillRect(0, 0, bounds.width, bounds.height);

  context.strokeStyle = "rgba(151, 163, 186, 0.09)";
  context.lineWidth = 1;
  for (let x = 0; x < bounds.width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, bounds.height);
    context.stroke();
  }
  for (let y = 0; y < bounds.height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(bounds.width, y);
    context.stroke();
  }
}

function drawRobot() {
  context.save();
  context.translate(robot.x, robot.y);

  context.fillStyle = "#66e3c4";
  context.fillRect(5, 8, robot.width - 10, robot.height - 13);
  context.fillStyle = "#edf2ff";
  context.fillRect(10, 13, 7, 7);
  context.fillRect(21, 13, 7, 7);
  context.fillStyle = "#1ba58a";
  context.fillRect(14, 25, 10, 4);

  context.strokeStyle = "#66e3c4";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(robot.width / 2, 8);
  context.lineTo(robot.width / 2, 2);
  context.stroke();
  context.beginPath();
  context.arc(robot.width / 2, 2, 3, 0, Math.PI * 2);
  context.fill();

  context.restore();
}

function draw() {
  const bounds = canvas.getBoundingClientRect();
  drawGrid(bounds);
  drawRobot();
}

function updateStats() {
  robotXElement.textContent = Math.round(robot.x);
  robotYElement.textContent = Math.round(robot.y);
}

function gameLoop(timestamp) {
  if (!isRunning) return;

  const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;
  update(deltaTime);
  draw();
  animationFrameId = requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    event.preventDefault();
    keys.add(key);
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => keys.clear());
window.addEventListener("resize", resizeCanvas);

startButton.addEventListener("click", () => setRunning(!isRunning));
resetButton.addEventListener("click", () => {
  keys.clear();
  resetRobot();
  setRunning(false);
  statusElement.textContent = "Ready";
});

function showGame() {
  if (instructionsDialog.open) instructionsDialog.close();
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  requestAnimationFrame(() => {
    resizeCanvas();
    resetRobot();
    setRunning(true);
  });
}

function showTitle() {
  setRunning(false);
  keys.clear();
  gameScreen.hidden = true;
  titleScreen.hidden = false;
  statusElement.textContent = "Ready";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

titleStartButton.addEventListener("click", showGame);
dialogStartButton.addEventListener("click", showGame);
backButton.addEventListener("click", showTitle);

instructionsButton.addEventListener("click", () => {
  if (typeof instructionsDialog.showModal === "function") {
    instructionsDialog.showModal();
  } else {
    instructionsDialog.setAttribute("open", "");
  }
});

closeInstructionsButton.addEventListener("click", () => {
  if (typeof instructionsDialog.close === "function") {
    instructionsDialog.close();
  } else {
    instructionsDialog.removeAttribute("open");
  }
});

instructionsDialog.addEventListener("click", (event) => {
  if (event.target === instructionsDialog) instructionsDialog.close();
});
