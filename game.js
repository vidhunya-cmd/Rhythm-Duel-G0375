"use strict";

/* ==========================================================================
   Rhythm Duel (G0375) - Phase 1 Placeholder + Phase 3 Rhythm Pattern System
   ========================================================================== */

const RHYTHM_CONFIG = {
  travelTimeMs: 1650,
  challengeBreakMs: 1300,
  timingWindows: {
    perfectMs: 95,
    goodMs: 190,
    earlyLimitMs: 280
  },
  points: {
    perfect: 100,
    good: 50
  },
  track: {
    hitX: 210,
    emitX: 830,
    laneY: 315
  },
  // Beginner-friendly rhythmic step patterns (values are beat multipliers)
  patternTemplates: [
    { name: "Steady Pulse", bpm: 92, steps: [1, 1, 1, 1] },
    { name: "Double Beat", bpm: 96, steps: [1, 0.5, 0.5, 1, 1] },
    { name: "Counter Groove", bpm: 100, steps: [1, 1, 0.5, 0.5, 1, 1] },
    { name: "Syncopated Rush", bpm: 104, steps: [0.75, 0.75, 1, 0.5, 0.5, 1] },
    { name: "Duel Combo", bpm: 108, steps: [1, 0.5, 0.5, 0.75, 0.75, 1, 1] }
  ]
};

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

  drawArenaBackdrop(ctx, width, height);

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

/**
 * Shared dark rhythm-arena gradient, side glows, and grid background.
 */
function drawArenaBackdrop(ctx, width, height) {
  const backdrop = ctx.createLinearGradient(0, 0, width, height);
  backdrop.addColorStop(0, "#090e1f");
  backdrop.addColorStop(0.5, "#0d142b");
  backdrop.addColorStop(1, "#120c24");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, width, height);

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
}

/* ==========================================================================
   Optional Web Audio Cue Helper (safe fallback if AudioContext unavailable)
   ========================================================================== */

const SoundCue = {
  audioCtx: null,

  unlock() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        return;
      }
      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(() => {});
      }
    } catch (_) {
      this.audioCtx = null;
    }
  },

  play(kind) {
    if (!this.audioCtx || this.audioCtx.state !== "running") {
      return;
    }
    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      const presets = {
        emit: { freq: 330, endFreq: 260, duration: 0.07, volume: 0.05, type: "triangle" },
        perfect: { freq: 660, endFreq: 880, duration: 0.11, volume: 0.09, type: "sine" },
        good: { freq: 520, endFreq: 620, duration: 0.09, volume: 0.07, type: "sine" },
        miss: { freq: 190, endFreq: 130, duration: 0.12, volume: 0.07, type: "sawtooth" }
      };

      const preset = presets[kind] || presets.emit;
      osc.type = preset.type;
      osc.frequency.setValueAtTime(preset.freq, now);
      osc.frequency.exponentialRampToValueAtTime(preset.endFreq, now + preset.duration);

      gain.gain.setValueAtTime(preset.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + preset.duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + preset.duration);
    } catch (_) {
      // Ignore audio errors so rhythm gameplay never breaks
    }
  }
};

/* ==========================================================================
   Opponent Rhythm Pattern Generator
   ========================================================================== */

/**
 * Generates a challenge with a timed sequence of beats for the opponent.
 */
function createOpponentChallenge(challengeNumber, startTimeMs) {
  const templates = RHYTHM_CONFIG.patternTemplates;
  const templateIndex = (challengeNumber - 1) % templates.length;
  const template = templates[templateIndex];

  // Keep tempo beginner-friendly while adding gentle progression across challenges
  const tempoBoost = Math.min((challengeNumber - 1) * 2, 16);
  const bpm = template.bpm + tempoBoost;
  const beatUnitMs = 60000 / bpm;

  const beats = [];
  let currentTargetMs = RHYTHM_CONFIG.travelTimeMs + 350;

  for (let i = 0; i < template.steps.length; i += 1) {
    if (i > 0) {
      currentTargetMs += template.steps[i] * beatUnitMs;
    }

    beats.push({
      index: i + 1,
      stepMultiplier: template.steps[i],
      emitTimeMs: currentTargetMs - RHYTHM_CONFIG.travelTimeMs,
      targetTimeMs: currentTargetMs,
      emitted: false,
      status: "pending", // "pending" | "hit" | "missed"
      judgment: null,    // "PERFECT" | "GOOD" | "TOO EARLY" | "MISS"
      deltaMs: null
    });
  }

  return {
    number: challengeNumber,
    patternName: template.name,
    bpm,
    beats,
    startTimeMs,
    completedAtMs: null
  };
}

/* ==========================================================================
   Game State & Timing System
   ========================================================================== */

function createInitialState() {
  return {
    isRunning: false,
    rafId: null,
    sessionStartMs: 0,
    lastRenderedSecond: -1,
    lastRenderedScore: -1,
    lastRenderedAccuracy: "__INIT__",
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfectCount: 0,
    goodCount: 0,
    hitsCount: 0,
    missesCount: 0,
    offBeatCount: 0,
    challenge: null,
    opponentPulse: 0,
    playerPulse: 0,
    hitFlash: {
      active: false,
      color: "#22d3ee",
      progress: 0
    },
    missShake: 0,
    lastInput: {
      label: "",
      deltaMs: null,
      status: "",
      untilMs: 0
    },
    feedback: {
      text: "",
      detail: "",
      color: "#22d3ee",
      untilMs: 0
    }
  };
}

function calculateAccuracyPercent(state) {
  const totalAttempts = state.hitsCount + state.missesCount + state.offBeatCount;
  if (totalAttempts === 0) {
    return null;
  }
  return Math.round((state.hitsCount / totalAttempts) * 100);
}

function formatAccuracy(accuracyPercent) {
  return accuracyPercent === null ? "--%" : `${accuracyPercent}%`;
}

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatScore(score) {
  return String(score).padStart(4, "0");
}

function syncHudDisplays(state, dom, nowMs) {
  if (dom.scoreDisplay && state.score !== state.lastRenderedScore) {
    dom.scoreDisplay.textContent = formatScore(state.score);
    state.lastRenderedScore = state.score;
  }

  if (dom.accuracyDisplay) {
    const accuracyText = formatAccuracy(calculateAccuracyPercent(state));
    if (accuracyText !== state.lastRenderedAccuracy) {
      dom.accuracyDisplay.textContent = accuracyText;
      state.lastRenderedAccuracy = accuracyText;
    }
  }

  if (dom.timerDisplay && state.isRunning) {
    const elapsedSeconds = Math.max(0, Math.floor((nowMs - state.sessionStartMs) / 1000));
    if (elapsedSeconds !== state.lastRenderedSecond) {
      dom.timerDisplay.textContent = formatTimer(elapsedSeconds);
      state.lastRenderedSecond = elapsedSeconds;
    }
  }
}

function setFeedback(state, text, detail, color, nowMs) {
  state.feedback = {
    text,
    detail,
    color,
    untilMs: nowMs + 750
  };
}

/**
 * Marks any beats whose hit window has passed as missed, and emits upcoming beats.
 */
function resolveBeatTimeline(state, nowMs) {
  const challenge = state.challenge;
  if (!challenge) {
    return true;
  }

  const challengeElapsedMs = nowMs - challenge.startTimeMs;
  let allResolved = true;

  for (let i = 0; i < challenge.beats.length; i += 1) {
    const beat = challenge.beats[i];

    if (!beat.emitted && challengeElapsedMs >= beat.emitTimeMs) {
      beat.emitted = true;
      state.opponentPulse = 1;
      SoundCue.play("emit");
    }

    if (beat.status === "pending") {
      if (challengeElapsedMs > beat.targetTimeMs + RHYTHM_CONFIG.timingWindows.goodMs) {
        beat.status = "missed";
        beat.judgment = "MISS";
        state.combo = 0;
        state.missesCount += 1;
        state.missShake = 1;
        setFeedback(state, "MISS", `Beat ${beat.index} passed`, "#f43f5e", nowMs);
        SoundCue.play("miss");
      } else {
        allResolved = false;
      }
    }
  }

  return allResolved;
}

/**
 * Updates beat emission, missed-beat detection, and challenge transitions.
 */
function updateTimingSystem(state, nowMs) {
  const challenge = state.challenge;
  if (!challenge) {
    return;
  }

  const allResolved = resolveBeatTimeline(state, nowMs);

  // Smoothly decay visual pulse, flash, and shake indicators once per frame
  state.opponentPulse = Math.max(0, state.opponentPulse - 0.045);
  state.playerPulse = Math.max(0, state.playerPulse - 0.055);
  state.missShake = Math.max(0, state.missShake - 0.07);

  if (state.hitFlash.active) {
    state.hitFlash.progress += 0.065;
    if (state.hitFlash.progress >= 1) {
      state.hitFlash.active = false;
      state.hitFlash.progress = 0;
    }
  }

  if (allResolved) {
    if (challenge.completedAtMs === null) {
      challenge.completedAtMs = nowMs;
    } else if (nowMs - challenge.completedAtMs >= RHYTHM_CONFIG.challengeBreakMs) {
      state.challenge = createOpponentChallenge(challenge.number + 1, nowMs);
    }
  }
}

/**
 * Maps keyboard or pointer events to a clear visual input label.
 */
function getPlayerInputLabel(event) {
  if (!event || event.type === "pointerdown") {
    return "TAP";
  }
  const keyMap = {
    Space: "SPACE",
    Enter: "ENTER",
    ArrowUp: "▲ UP",
    ArrowDown: "▼ DOWN",
    ArrowLeft: "◀ LEFT",
    ArrowRight: "▶ RIGHT"
  };
  return keyMap[event.code] || (event.key === " " ? "SPACE" : "KEY");
}

function triggerHitFlash(state, color) {
  state.hitFlash = {
    active: true,
    color,
    progress: 0
  };
}

/**
 * Evaluates a player's beat response against the next pending beat.
 */
function handlePlayerResponse(state, dom, nowMs, inputLabel = "SPACE") {
  if (!state.isRunning || !state.challenge) {
    return;
  }

  // Ensure any beat whose timing window already expired is resolved before judging input
  resolveBeatTimeline(state, nowMs);

  state.playerPulse = 1;

  const challengeElapsedMs = nowMs - state.challenge.startTimeMs;
  const nextBeat = state.challenge.beats.find((beat) => beat.status === "pending");

  if (!nextBeat) {
    state.lastInput = {
      label: inputLabel,
      deltaMs: null,
      status: "idle",
      untilMs: nowMs + 900
    };
    setFeedback(state, "CHALLENGE CLEAR", "Next rhythm incoming...", "#a855f7", nowMs);
    syncHudDisplays(state, dom, nowMs);
    return;
  }

  const deltaMs = challengeElapsedMs - nextBeat.targetTimeMs;
  const absDeltaMs = Math.abs(deltaMs);
  const { perfectMs, goodMs, earlyLimitMs } = RHYTHM_CONFIG.timingWindows;

  if (absDeltaMs <= perfectMs) {
    nextBeat.status = "hit";
    nextBeat.judgment = "PERFECT";
    nextBeat.deltaMs = Math.round(deltaMs);
    state.score += RHYTHM_CONFIG.points.perfect;
    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.perfectCount += 1;
    state.hitsCount += 1;
    triggerHitFlash(state, "#22d3ee");
    state.lastInput = {
      label: inputLabel,
      deltaMs: nextBeat.deltaMs,
      status: "perfect",
      untilMs: nowMs + 1400
    };
    setFeedback(
      state,
      "PERFECT! +100",
      `${inputLabel} • ${formatTimingOffset(nextBeat.deltaMs)}`,
      "#22d3ee",
      nowMs
    );
    SoundCue.play("perfect");
  } else if (absDeltaMs <= goodMs) {
    nextBeat.status = "hit";
    nextBeat.judgment = "GOOD";
    nextBeat.deltaMs = Math.round(deltaMs);
    state.score += RHYTHM_CONFIG.points.good;
    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.goodCount += 1;
    state.hitsCount += 1;
    triggerHitFlash(state, "#34d399");
    state.lastInput = {
      label: inputLabel,
      deltaMs: nextBeat.deltaMs,
      status: "good",
      untilMs: nowMs + 1400
    };
    setFeedback(
      state,
      "GOOD! +50",
      `${inputLabel} • ${formatTimingOffset(nextBeat.deltaMs)}`,
      "#34d399",
      nowMs
    );
    SoundCue.play("good");
  } else if (deltaMs >= -earlyLimitMs && deltaMs < -goodMs) {
    nextBeat.status = "missed";
    nextBeat.judgment = "TOO EARLY";
    nextBeat.deltaMs = Math.round(deltaMs);
    state.combo = 0;
    state.missesCount += 1;
    state.missShake = 1;
    state.lastInput = {
      label: inputLabel,
      deltaMs: nextBeat.deltaMs,
      status: "miss",
      untilMs: nowMs + 1400
    };
    setFeedback(state, "TOO EARLY", `${inputLabel} • Wait for the target ring`, "#fbbf24", nowMs);
    SoundCue.play("miss");
  } else {
    // Pressed well outside any beat window: record an off-beat mistake without skipping the future beat
    state.combo = 0;
    state.offBeatCount += 1;
    state.missShake = 1;
    state.lastInput = {
      label: inputLabel,
      deltaMs: null,
      status: "miss",
      untilMs: nowMs + 1400
    };
    setFeedback(state, "OFF-BEAT", `${inputLabel} • No beat in hit zone`, "#f43f5e", nowMs);
    SoundCue.play("miss");
  }

  syncHudDisplays(state, dom, nowMs);
}

function formatTimingOffset(deltaMs) {
  if (Math.abs(deltaMs) <= 12) {
    return "Right on the beat!";
  }
  return deltaMs < 0 ? `${Math.abs(deltaMs)}ms early` : `${deltaMs}ms late`;
}

/* ==========================================================================
   Canvas Visual Indicators Renderer
   ========================================================================== */

function renderChallengeHeader(ctx, width, state) {
  const { challenge } = state;

  // Top challenge info pill
  ctx.fillStyle = "rgba(6, 10, 24, 0.8)";
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 1;
  drawRoundedRectPath(ctx, 40, 26, width - 80, 62, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#22d3ee";
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`CHALLENGE #${challenge.number}`, 62, 48);

  ctx.fillStyle = "#94a3b8";
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${challenge.patternName}  •  ${challenge.bpm} BPM  •  ${challenge.beats.length} Beats`, 62, 70);

  // Combo & accuracy summary on the right of the header
  const accuracyText = formatAccuracy(calculateAccuracyPercent(state));
  ctx.textAlign = "right";
  ctx.fillStyle = "#f8fafc";
  ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`COMBO: ${state.combo}x   •   ACCURACY: ${accuracyText}`, width - 62, 48);

  ctx.fillStyle = "#94a3b8";
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    `PERFECT: ${state.perfectCount}   GOOD: ${state.goodCount}   MISS: ${state.missesCount + state.offBeatCount}`,
    width - 62,
    70
  );
}

function renderSequenceStrip(ctx, width, challenge, challengeElapsedMs) {
  const beats = challenge.beats;
  const pillWidth = 74;
  const pillHeight = 36;
  const gap = 14;
  const totalWidth = beats.length * pillWidth + (beats.length - 1) * gap;
  const startX = (width - totalWidth) / 2;
  const y = 114;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < beats.length; i += 1) {
    const beat = beats[i];
    const x = startX + i * (pillWidth + gap);
    const timeToHit = beat.targetTimeMs - challengeElapsedMs;
    const isNextUp = beat.status === "pending" && timeToHit <= RHYTHM_CONFIG.travelTimeMs && timeToHit >= -190;

    let fill = "rgba(15, 23, 42, 0.85)";
    let stroke = "rgba(148, 163, 184, 0.25)";
    let labelColor = "#94a3b8";
    let statusText = "WAIT";

    if (beat.status === "hit") {
      fill = "rgba(34, 211, 238, 0.2)";
      stroke = "#22d3ee";
      labelColor = "#e0f2fe";
      statusText = beat.judgment;
    } else if (beat.status === "missed") {
      fill = "rgba(244, 63, 94, 0.18)";
      stroke = "#f43f5e";
      labelColor = "#fecdd3";
      statusText = "MISS";
    } else if (isNextUp) {
      fill = "rgba(236, 72, 153, 0.22)";
      stroke = "#ec4899";
      labelColor = "#fdf2f8";
      statusText = "NOW";
    }

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = isNextUp ? 2 : 1.2;
    drawRoundedRectPath(ctx, x, y, pillWidth, pillHeight, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = labelColor;
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`BEAT ${beat.index}`, x + pillWidth / 2, y + 12);
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(statusText, x + pillWidth / 2, y + 26);
  }
}

function renderRhythmTrack(ctx, width, state, nowMs) {
  const { hitX, emitX, laneY } = RHYTHM_CONFIG.track;
  const challenge = state.challenge;
  const challengeElapsedMs = nowMs - challenge.startTimeMs;

  // Main horizontal track bar
  const trackGradient = ctx.createLinearGradient(hitX, laneY, emitX, laneY);
  trackGradient.addColorStop(0, "rgba(34, 211, 238, 0.7)");
  trackGradient.addColorStop(0.5, "rgba(168, 85, 247, 0.45)");
  trackGradient.addColorStop(1, "rgba(236, 72, 153, 0.7)");

  ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 1.5;
  drawRoundedRectPath(ctx, hitX - 65, laneY - 56, emitX - hitX + 130, 112, 56);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = trackGradient;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(hitX, laneY);
  ctx.lineTo(emitX, laneY);
  ctx.stroke();

  // Opponent Emitter (Right side)
  const emitRadius = 38 + state.opponentPulse * 10;
  ctx.save();
  ctx.fillStyle = `rgba(236, 72, 153, ${0.18 + state.opponentPulse * 0.28})`;
  ctx.strokeStyle = "#ec4899";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(emitX, laneY, emitRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fdf2f8";
  ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText("OPPONENT", emitX, laneY - 8);
  ctx.fillStyle = "#f9a8d4";
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText("PATTERN", emitX, laneY + 9);
  ctx.restore();

  // Player Target Hit Zone (Left side) with success shockwave & miss shake feedback
  const shakeX = state.missShake > 0 ? Math.sin(nowMs * 0.09) * 7 * state.missShake : 0;
  const effectiveHitX = hitX + shakeX;
  const hitRadius = 42 + state.playerPulse * 8;

  ctx.save();
  if (state.hitFlash.active) {
    const flashAlpha = Math.max(0, 1 - state.hitFlash.progress);
    const flashRadius = 44 + state.hitFlash.progress * 52;
    ctx.strokeStyle = state.hitFlash.color;
    ctx.globalAlpha = flashAlpha * 0.85;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(effectiveHitX, laneY, flashRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const isMissActive = state.missShake > 0.2;
  ctx.fillStyle = isMissActive
    ? `rgba(244, 63, 94, ${0.18 + state.missShake * 0.22})`
    : `rgba(34, 211, 238, ${0.15 + state.playerPulse * 0.28})`;
  ctx.strokeStyle = isMissActive ? "#f43f5e" : "#22d3ee";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(effectiveHitX, laneY, hitRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner timing sweet-spot ring
  ctx.strokeStyle = "rgba(248, 250, 252, 0.7)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(effectiveHitX, laneY, 22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ecfeff";
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText("HIT", effectiveHitX, laneY - 7);
  ctx.fillText("ZONE", effectiveHitX, laneY + 7);

  if (nowMs < state.lastInput.untilMs && state.lastInput.label) {
    ctx.fillStyle = state.lastInput.status === "miss" ? "#fda4af" : "#67e8f9";
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(state.lastInput.label, effectiveHitX, laneY + 66);
  }
  ctx.restore();

  // Upcoming Beat Orbs traveling from Opponent (right) to Player Hit Zone (left)
  for (let i = 0; i < challenge.beats.length; i += 1) {
    const beat = challenge.beats[i];
    if (beat.status !== "pending") {
      continue;
    }

    const timeSinceEmit = challengeElapsedMs - beat.emitTimeMs;
    if (timeSinceEmit < 0) {
      continue;
    }

    const progress = timeSinceEmit / RHYTHM_CONFIG.travelTimeMs;
    const x = emitX - (emitX - hitX) * progress;
    if (x < hitX - 75) {
      continue;
    }

    const distanceToTarget = Math.abs(challengeElapsedMs - beat.targetTimeMs);
    const inGoodWindow = distanceToTarget <= RHYTHM_CONFIG.timingWindows.goodMs;
    const inPerfectWindow = distanceToTarget <= RHYTHM_CONFIG.timingWindows.perfectMs;

    // Beginner-friendly shrinking approach halo near the hit zone
    if (progress > 0.55 && progress <= 1.08) {
      const ringRadius = 22 + Math.max(0, 1 - progress) * 52;
      ctx.strokeStyle = inPerfectWindow
        ? "rgba(34, 211, 238, 0.9)"
        : "rgba(236, 72, 153, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, laneY, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    const orbGradient = ctx.createRadialGradient(x, laneY, 4, x, laneY, 24);
    if (inPerfectWindow) {
      orbGradient.addColorStop(0, "#ffffff");
      orbGradient.addColorStop(0.55, "#22d3ee");
      orbGradient.addColorStop(1, "#0891b2");
    } else if (inGoodWindow) {
      orbGradient.addColorStop(0, "#ffffff");
      orbGradient.addColorStop(0.55, "#a855f7");
      orbGradient.addColorStop(1, "#7e22ce");
    } else {
      orbGradient.addColorStop(0, "#fdf2f8");
      orbGradient.addColorStop(0.55, "#ec4899");
      orbGradient.addColorStop(1, "#be185d");
    }

    ctx.fillStyle = orbGradient;
    ctx.beginPath();
    ctx.arc(x, laneY, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#090e1f";
    ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(String(beat.index), x, laneY + 1);
  }

  // Center status banner / timing feedback
  if (challenge.completedAtMs !== null) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#22d3ee";
    ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`CHALLENGE #${challenge.number} COMPLETE!`, width / 2, laneY + 95);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText("Preparing next opponent rhythm pattern...", width / 2, laneY + 122);
  } else if (nowMs < state.feedback.untilMs && state.feedback.text) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = state.feedback.color;
    ctx.font = '800 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(state.feedback.text, width / 2, laneY + 95);

    if (state.feedback.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(state.feedback.detail, width / 2, laneY + 123);
    }
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#94a3b8";
    ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText("Match each incoming beat when it enters the cyan Hit Zone", width / 2, laneY + 104);
  }
  renderTimingMeter(ctx, width, laneY + 154, state, nowMs);
}

/**
 * Draws a beginner-friendly timing gauge showing early/on-beat/late accuracy.
 */
function renderTimingMeter(ctx, width, centerY, state, nowMs) {
  const barWidth = 320;
  const barHeight = 8;
  const startX = (width - barWidth) / 2;
  const maxRangeMs = RHYTHM_CONFIG.timingWindows.earlyLimitMs;

  // Base track
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 1;
  drawRoundedRectPath(ctx, startX, centerY - barHeight / 2, barWidth, barHeight, 4);
  ctx.fill();
  ctx.stroke();

  // GOOD window band
  const goodRatio = RHYTHM_CONFIG.timingWindows.goodMs / maxRangeMs;
  const goodWidth = barWidth * goodRatio;
  ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
  ctx.fillRect(width / 2 - goodWidth / 2, centerY - barHeight / 2, goodWidth, barHeight);

  // PERFECT sweet-spot band
  const perfectRatio = RHYTHM_CONFIG.timingWindows.perfectMs / maxRangeMs;
  const perfectWidth = barWidth * perfectRatio;
  ctx.fillStyle = "rgba(34, 211, 238, 0.7)";
  ctx.fillRect(width / 2 - perfectWidth / 2, centerY - barHeight / 2, perfectWidth, barHeight);

  // Center beat line
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2, centerY - 8);
  ctx.lineTo(width / 2, centerY + 8);
  ctx.stroke();

  // Labels
  ctx.textBaseline = "middle";
  ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = "#94a3b8";
  ctx.textAlign = "right";
  ctx.fillText("EARLY", startX - 10, centerY);
  ctx.textAlign = "left";
  ctx.fillText("LATE", startX + barWidth + 10, centerY);

  // Last timing marker
  if (nowMs < state.lastInput.untilMs && state.lastInput.deltaMs !== null) {
    const clamped = Math.max(-maxRangeMs, Math.min(maxRangeMs, state.lastInput.deltaMs));
    const markerX = width / 2 + (clamped / maxRangeMs) * (barWidth / 2);
    ctx.fillStyle = state.lastInput.status === "miss" ? "#fbbf24" : "#22d3ee";
    ctx.beginPath();
    ctx.arc(markerX, centerY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function renderControlFooter(ctx, width, height) {
  ctx.fillStyle = "rgba(6, 10, 24, 0.82)";
  ctx.strokeStyle = "rgba(34, 211, 238, 0.25)";
  ctx.lineWidth = 1;
  drawRoundedRectPath(ctx, 110, height - 82, width - 220, 48, 10);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText("CONTROLS: Press [SPACE] or [ARROW KEYS] (▲ ▼ ◀ ▶) — or Click / Tap Arena", width / 2, height - 58);
}

function renderBattleArena(canvas, ctx, state, nowMs) {
  const { width, height } = canvas;
  const challengeElapsedMs = nowMs - state.challenge.startTimeMs;

  drawArenaBackdrop(ctx, width, height);
  renderChallengeHeader(ctx, width, state);
  renderSequenceStrip(ctx, width, state.challenge, challengeElapsedMs);
  renderRhythmTrack(ctx, width, state, nowMs);
  renderControlFooter(ctx, width, height);
}

/* ==========================================================================
   Initialization & Lifecycle Wiring
   ========================================================================== */

function initGame() {
  const canvas = document.getElementById("gameCanvas");
  if (!canvas || typeof canvas.getContext !== "function") {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  canvas.style.touchAction = "manipulation";

  const dom = {
    startBtn: document.getElementById("startBtn"),
    restartBtn: document.getElementById("restartBtn"),
    scoreDisplay: document.getElementById("scoreDisplay"),
    accuracyDisplay: document.getElementById("accuracyDisplay"),
    timerDisplay: document.getElementById("timerDisplay")
  };

  let state = createInitialState();

  // Preserve Phase 1 placeholder until START GAME is clicked
  renderPlaceholderStage(canvas, ctx);

  function gameLoop(nowMs) {
    if (!state.isRunning) {
      return;
    }

    updateTimingSystem(state, nowMs);
    syncHudDisplays(state, dom, nowMs);
    renderBattleArena(canvas, ctx, state, nowMs);

    state.rafId = window.requestAnimationFrame(gameLoop);
  }

  function startSession() {
    if (state.rafId !== null) {
      window.cancelAnimationFrame(state.rafId);
    }

    SoundCue.unlock();

    const nowMs = performance.now();
    state = createInitialState();
    state.isRunning = true;
    state.sessionStartMs = nowMs;
    state.challenge = createOpponentChallenge(1, nowMs);

    if (dom.scoreDisplay) {
      dom.scoreDisplay.textContent = formatScore(0);
      state.lastRenderedScore = 0;
    }
    if (dom.accuracyDisplay) {
      dom.accuracyDisplay.textContent = "--%";
      state.lastRenderedAccuracy = "--%";
    }
    if (dom.timerDisplay) {
      dom.timerDisplay.textContent = formatTimer(0);
      state.lastRenderedSecond = 0;
    }
    if (dom.startBtn) {
      dom.startBtn.disabled = true;
      dom.startBtn.blur();
    }
    if (dom.restartBtn) {
      dom.restartBtn.disabled = false;
      dom.restartBtn.blur();
    }

    state.rafId = window.requestAnimationFrame(gameLoop);
  }

  if (dom.startBtn) {
    dom.startBtn.addEventListener("click", startSession);
  }

  if (dom.restartBtn) {
    dom.restartBtn.addEventListener("click", startSession);
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!state.isRunning) {
      return;
    }
    event.preventDefault();
    handlePlayerResponse(state, dom, performance.now(), getPlayerInputLabel(event));
  });

  const supportedKeys = new Set([
    "Space",
    "Enter",
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight"
  ]);

  window.addEventListener("keydown", (event) => {
    if (!state.isRunning) {
      return;
    }
    if (supportedKeys.has(event.code) || event.key === " ") {
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      handlePlayerResponse(state, dom, performance.now(), getPlayerInputLabel(event));
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGame);
} else {
  initGame();
}
