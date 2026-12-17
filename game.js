"use strict";

/**
 * Draws a rounded rectangle path compatible across all HTML5 Canvas browsers.
 */
function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, radius);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Renders the initial Phase 1 placeholder state on the 1000x600 canvas.
 */
function renderPlaceholderStage(canvas, ctx) {
  const { width, height } = canvas;

  // Dark gradient backdrop
  const backdrop = ctx.createLinearGradient(0, 0, width, height);
  backdrop.addColorStop(0, "#090e1f");
  backdrop.addColorStop(0.5, "#0d142b");
  backdrop.addColorStop(1, "#120c24");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient side glows for left/right duel aesthetic
  const leftGlow = ctx.createRadialGradient(width * 0.2, height * 0.5, 10, width * 0.2, height * 0.5, 280);
  leftGlow.addColorStop(0, "rgba(34, 211, 238, 0.12)");
  leftGlow.addColorStop(1, "rgba(34, 211, 238, 0)");
  ctx.fillStyle = leftGlow;
  ctx.fillRect(0, 0, width, height);

  const rightGlow = ctx.createRadialGradient(width * 0.8, height * 0.5, 10, width * 0.8, height * 0.5, 280);
  rightGlow.addColorStop(0, "rgba(236, 72, 153, 0.12)");
  rightGlow.addColorStop(1, "rgba(236, 72, 153, 0)");
  ctx.fillStyle = rightGlow;
  ctx.fillRect(0, 0, width, height);

  // Subtle background grid
  ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
  ctx.lineWidth = 1;
  const gridSize = 40;

  for (let x = gridSize; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = gridSize; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Center duel divider line
  ctx.save();
  ctx.setLineDash([8, 10]);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2, 48);
  ctx.lineTo(width / 2, height - 48);
  ctx.stroke();
  ctx.restore();

  // Placeholder card in the center
  const boxWidth = 460;
  const boxHeight = 140;
  const boxX = (width - boxWidth) / 2;
  const boxY = (height - boxHeight) / 2;

  ctx.fillStyle = "rgba(6, 8, 18, 0.78)";
  ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
  ctx.lineWidth = 1.5;
  drawRoundedRectPath(ctx, boxX, boxY, boxWidth, boxHeight, 12);
  ctx.fill();
  ctx.stroke();

  // Placeholder text
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#f8fafc";
  ctx.font = '700 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText("RHYTHM DUEL", width / 2, height / 2 - 20);

  ctx.fillStyle = "#94a3b8";
  ctx.font = '500 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText("Game Area Placeholder — 1000 × 600 Canvas Ready", width / 2, height / 2 + 18);
}

function initPlaceholder() {
  const canvas = document.getElementById("gameCanvas");
  if (!canvas || typeof canvas.getContext !== "function") {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  renderPlaceholderStage(canvas, ctx);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPlaceholder);
} else {
  initPlaceholder();
}
