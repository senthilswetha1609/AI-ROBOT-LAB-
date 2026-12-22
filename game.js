"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const positionElement = document.getElementById("robot-position");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");
const sessionStatus = document.getElementById("session-status");
const keys = new Set();

const robot = { x: 0, y: 0, width: 58, height: 64, speed: 180 };
let running = true;
let lastTime = performance.now();
let isMoving = false;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  robot.x = Math.max(0, Math.min(bounds.width - robot.width, robot.x));
  robot.y = Math.max(7, Math.min(bounds.height - robot.height, robot.y));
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

  const idleBob = isMoving ? 0 : Math.sin(time / 420) * 2;
  const gait = isMoving ? Math.sin(time / 85) * 4 : 0;

  context.save();
  context.translate(robot.x + robot.width / 2, robot.y + robot.height);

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
  if (blinking) {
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

  context.fillStyle = "rgba(154,255,245,.9)";
  context.font = "7px monospace";
  context.textAlign = "center";
  context.fillText("RX-07", 0, 15);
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
  robot.x = Math.max(0, Math.min(bounds.width - robot.width, robot.x));
  robot.y = Math.max(7, Math.min(bounds.height - robot.height, robot.y));
  updatePosition();
}

function frame(time) {
  const delta = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  if (running) update(delta);
  else isMoving = false;
  draw(time);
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
