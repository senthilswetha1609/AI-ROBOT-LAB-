"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const positionElement = document.getElementById("robot-position");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");
const sessionStatus = document.getElementById("session-status");
const keys = new Set();

const robot = { x: 0, y: 0, width: 42, height: 42, speed: 180 };
let running = true;
let lastTime = performance.now();

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  robot.x = Math.max(0, Math.min(bounds.width - robot.width, robot.x));
  robot.y = Math.max(0, Math.min(bounds.height - robot.height, robot.y));
  draw();
}

function resetRobot() {
  const bounds = canvas.getBoundingClientRect();
  robot.x = bounds.width / 2 - robot.width / 2;
  robot.y = bounds.height / 2 - robot.height / 2;
  updatePosition();
  draw();
}

function updatePosition() {
  positionElement.textContent = `X ${String(Math.round(robot.x)).padStart(3, "0")} / Y ${String(Math.round(robot.y)).padStart(3, "0")}`;
}

function draw() {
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

  context.save();
  context.translate(robot.x, robot.y);
  context.shadowColor = "#58e8e0";
  context.shadowBlur = 16;
  context.fillStyle = "#58e8e0";
  context.fillRect(7, 9, 28, 27);
  context.shadowBlur = 0;
  context.fillStyle = "#081426";
  context.fillRect(12, 15, 7, 6);
  context.fillRect(23, 15, 7, 6);
  context.fillStyle = "#9afff5";
  context.fillRect(16, 28, 10, 3);
  context.strokeStyle = "#58e8e0";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(21, 9);
  context.lineTo(21, 2);
  context.stroke();
  context.beginPath();
  context.arc(21, 2, 3, 0, Math.PI * 2);
  context.fill();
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
  robot.x += x * robot.speed * delta;
  robot.y += y * robot.speed * delta;
  robot.x = Math.max(0, Math.min(bounds.width - robot.width, robot.x));
  robot.y = Math.max(0, Math.min(bounds.height - robot.height, robot.y));
  updatePosition();
}

function frame(time) {
  const delta = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  if (running) update(delta);
  draw();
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

pauseButton.addEventListener("click", () => {
  running = !running;
  pauseButton.textContent = running ? "PAUSE" : "RESUME";
  sessionStatus.textContent = running ? "ACTIVE" : "PAUSED";
});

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

requestAnimationFrame(() => {
  resizeCanvas();
  resetRobot();
  requestAnimationFrame(frame);
});
