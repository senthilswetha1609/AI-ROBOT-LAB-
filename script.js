"use strict";

const instructionsButton = document.getElementById("instructions-button");
const instructionsDialog = document.getElementById("instructions-dialog");
const closeInstructionsButton = document.getElementById("close-instructions");

function openGame() {
  if (instructionsDialog.open) instructionsDialog.close();
  window.location.href = "game.html";
}

document.getElementById("title-start-button").addEventListener("click", openGame);
document.getElementById("dialog-start-button").addEventListener("click", openGame);

instructionsButton.addEventListener("click", () => {
  if (typeof instructionsDialog.showModal === "function") {
    instructionsDialog.showModal();
  } else {
    instructionsDialog.setAttribute("open", "");
  }
});

closeInstructionsButton.addEventListener("click", () => {
  if (typeof instructionsDialog.close === "function") instructionsDialog.close();
  else instructionsDialog.removeAttribute("open");
});

instructionsDialog.addEventListener("click", (event) => {
  if (event.target === instructionsDialog && typeof instructionsDialog.close === "function") {
    instructionsDialog.close();
  }
});
