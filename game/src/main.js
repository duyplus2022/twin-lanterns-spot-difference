// Twin Lanterns — Spot the Difference. Game state, input and rendering.

import { LEVELS, W, H, drawScene } from "./scenes.js";
import { playFound, playWrong, playHint, playWin, playClick, setMuted, isMuted } from "./audio.js";
import { SHOTS, readShotName } from "./shots.js";

const POINTS_FOUND = 100;
const POINTS_WRONG = -25;
const POINTS_HINT = -30;
const HINTS_PER_LEVEL = 3;
// Combo streaks pay an escalating bonus: +15, +30, +45 … per consecutive
// find, so a careful run is worth far more than scattered lucky clicks.
function comboBonus(combo) {
  return combo > 1 ? (combo - 1) * 15 : 0;
}

const els = {
  levelName: document.getElementById("levelName"),
  counterPill: document.getElementById("counterPill"),
  timerV: document.getElementById("timerV"),
  scoreV: document.getElementById("scoreV"),
  mistakesV: document.getElementById("mistakesV"),
  hintBtn: document.getElementById("hintBtn"),
  soundBtn: document.getElementById("soundBtn"),
  restartBtn: document.getElementById("restartBtn"),
  dots: document.getElementById("dots"),
  message: document.getElementById("message"),
  titleOverlay: document.getElementById("titleOverlay"),
  completeOverlay: document.getElementById("completeOverlay"),
  completeTitle: document.getElementById("completeTitle"),
  stars: document.getElementById("stars"),
  breakdown: document.getElementById("breakdown"),
  nextBtn: document.getElementById("nextBtn"),
  playBtn: document.getElementById("playBtn"),
  frames: [document.getElementById("frame0"), document.getElementById("frame1")],
  canvases: [document.getElementById("canvas0"), document.getElementById("canvas1")],
};

const ctxs = els.canvases.map((c) => c.getContext("2d"));
// Offscreen scene renders (one per variant) so markers, ripples and the
// magnifier can be composited without repainting the scene every frame.
const sceneCanvases = [document.createElement("canvas"), document.createElement("canvas")];
for (const c of sceneCanvases) { c.width = W; c.height = H; }

const state = {
  screen: "title", // title | playing | complete | final
  level: 0,
  found: new Set(),
  score: 0,
  totalScore: 0,
  mistakes: 0,
  combo: 0,
  hintsLeft: HINTS_PER_LEVEL,
  seconds: 0,
  message: "Find 7 differences between the twin pictures.",
  ripples: [], // {panel, x, y, t0, kind: 'wrong'|'found'}
  hintPulse: null, // {x, y, t0}
  cross: { panel: 0, x: W / 2, y: H / 2, visible: false },
  mouse: { panel: 0, x: -999, y: -999, down: false, inside: false },
  zHeld: false,
  staged: false,
};

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m + ":" + String(sec).padStart(2, "0");
}

function levelData() {
  return LEVELS[state.level];
}

function renderScenes() {
  drawScene(sceneCanvases[0].getContext("2d"), state.level, 0);
  drawScene(sceneCanvases[1].getContext("2d"), state.level, 1);
}

function updateHud() {
  const total = levelData().differences.length;
  const found = state.found.size;
  const toGo = total - found;
  els.levelName.textContent = levelData().name;
  els.counterPill.textContent =
    toGo === 0 ? `Found ${found} / ${total} · all found!` : `Found ${found} / ${total} · ${toGo} to go`;
  els.timerV.textContent = fmtTime(state.seconds);
  els.scoreV.textContent = String(state.score);
  els.mistakesV.textContent = "✕ " + state.mistakes;
  els.hintBtn.textContent = `💡 Hint (${state.hintsLeft})`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || state.screen !== "playing";
  els.soundBtn.textContent = isMuted() ? "🔇 Muted" : "🔊 Sound";
  els.message.textContent = state.message;
  // progress dots
  els.dots.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const d = document.createElement("div");
    d.className = "dot" + (i < found ? " on" : "");
    els.dots.appendChild(d);
  }
}

function drawMarker(ctx, x, y, r, now, fresh) {
  ctx.save();
  ctx.strokeStyle = "#ffd76a";
  ctx.lineWidth = 3.2;
  ctx.shadowColor = "rgba(255,215,106,0.85)";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  // small check badge
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath();
  ctx.arc(x + r * 0.72, y - r * 0.72, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2a1602";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72 - 4.5, y - r * 0.72 + 0.5);
  ctx.lineTo(x + r * 0.72 - 1, y - r * 0.72 + 4);
  ctx.lineTo(x + r * 0.72 + 5, y - r * 0.72 - 4);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(panel, now) {
  const ctx = ctxs[panel];
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(sceneCanvases[panel], 0, 0);
  // found markers on both panels
  for (const idx of state.found) {
    const d = levelData().differences[idx];
    drawMarker(ctx, d.x, d.y, d.r, now, false);
  }
  // hint pulse
  if (state.hintPulse) {
    const age = (now - state.hintPulse.t0) / 1000;
    if (age < 1.2) {
      const t = age / 1.2;
      ctx.save();
      ctx.strokeStyle = `rgba(120,230,255,${1 - t})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(state.hintPulse.x, state.hintPulse.y, 18 + t * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(120,230,255,0.9)";
      ctx.beginPath();
      ctx.arc(state.hintPulse.x, state.hintPulse.y, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // ripples (wrong X / found burst)
  for (const rp of state.ripples) {
    if (rp.panel !== panel) continue;
    const age = (now - rp.t0) / 1000;
    if (age > 0.6) continue;
    const t = age / 0.6;
    ctx.save();
    if (rp.kind === "wrong") {
      ctx.strokeStyle = `rgba(255,80,70,${1 - t * 0.6})`;
      ctx.lineWidth = 3.4;
      ctx.lineCap = "round";
      const s = 10 + t * 5;
      ctx.beginPath();
      ctx.moveTo(rp.x - s, rp.y - s); ctx.lineTo(rp.x + s, rp.y + s);
      ctx.moveTo(rp.x + s, rp.y - s); ctx.lineTo(rp.x - s, rp.y + s);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,80,70,${(1 - t) * 0.7})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, 8 + t * 26, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.strokeStyle = `rgba(255,215,106,${(1 - t) * 0.9})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, 10 + t * 30, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  // magnifier lens: 1.8x circular zoom while mouse is held or Z is pressed.
  // It re-draws the offscreen scene (plus markers) enlarged inside a ring.
  const lensOn = state.screen === "playing" && state.mouse.inside && state.mouse.panel === panel &&
    (state.mouse.down || state.zHeld);
  if (lensOn) {
    const lx = state.mouse.x;
    const ly = state.mouse.y;
    const R = 72;
    const ZOOM = 1.8;
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      sceneCanvases[panel],
      lx - R / ZOOM, ly - R / ZOOM, (R * 2) / ZOOM, (R * 2) / ZOOM,
      lx - R, ly - R, R * 2, R * 2
    );
    // markers inside the lens, scaled to match
    for (const idx of state.found) {
      const d = levelData().differences[idx];
      const mx = lx + (d.x - lx) * ZOOM;
      const my = ly + (d.y - ly) * ZOOM;
      if (Math.hypot(mx - lx, my - ly) < R + d.r * ZOOM) {
        ctx.strokeStyle = "#ffd76a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mx, my, d.r * ZOOM, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
    // lens rim + handle hint
    ctx.save();
    ctx.strokeStyle = "#ffd76a";
    ctx.lineWidth = 3.5;
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(lx, ly, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(lx, ly, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // keyboard crosshair
  if (state.cross.visible && state.cross.panel === panel && state.screen === "playing") {
    ctx.save();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 4;
    const { x, y } = state.cross;
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 20, y); ctx.lineTo(x - 6, y);
    ctx.moveTo(x + 6, y); ctx.lineTo(x + 20, y);
    ctx.moveTo(x, y - 20); ctx.lineTo(x, y - 6);
    ctx.moveTo(x, y + 6); ctx.lineTo(x, y + 20);
    ctx.stroke();
    ctx.restore();
  }
}

function frame(now) {
  drawPanel(0, now);
  drawPanel(1, now);
  requestAnimationFrame(frame);
}

function shakePanel(panel) {
  const f = els.frames[panel];
  f.classList.remove("shake");
  void f.offsetWidth;
  f.classList.add("shake");
}

function markAt(panel, x, y) {
  if (state.screen !== "playing") return;
  state.cross.panel = panel;
  const diffs = levelData().differences;
  let hit = -1;
  let best = Infinity;
  for (let i = 0; i < diffs.length; i++) {
    if (state.found.has(i)) continue;
    const d = diffs[i];
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < best) { best = dist; hit = i; }
  }
  const now = performance.now();
  if (hit >= 0) {
    state.found.add(hit);
    state.combo += 1;
    const bonus = comboBonus(state.combo);
    state.score += POINTS_FOUND + bonus;
    state.ripples.push({ panel, x: diffs[hit].x, y: diffs[hit].y, t0: now, kind: "found" });
    playFound(state.combo - 1);
    const left = diffs.length - state.found.size;
    state.message =
      left === 0 ? "All 7 found — level complete!" :
      state.combo >= 4 ? `On fire! ${state.combo} in a row (+${bonus} combo bonus)!` :
      state.combo >= 2 ? `Nice spot! ${state.combo} in a row (+${bonus})!` : "Nice spot!";
    if (left === 0) {
      setTimeout(completeLevel, 650);
    }
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.score = Math.max(0, state.score + POINTS_WRONG);
    state.ripples.push({ panel, x, y, t0: now, kind: "wrong" });
    playWrong();
    shakePanel(panel);
    state.message = "Not there — try again.";
  }
  updateHud();
}

function useHint() {
  if (state.screen !== "playing" || state.hintsLeft <= 0) return;
  const diffs = levelData().differences;
  const unfound = diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (unfound.length === 0) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score + POINTS_HINT);
  state.hintPulse = { x: diffs[pick].x, y: diffs[pick].y, t0: performance.now() };
  playHint();
  state.message = "A hint sparkles around a hidden difference…";
  updateHud();
}

function starsFor() {
  const penalty = state.mistakes * 18 + Math.max(0, state.seconds - 120) / 6;
  if (penalty <= 20) return 3;
  if (penalty <= 60) return 2;
  return 1;
}

function completeLevel() {
  if (state.screen !== "playing") return;
  state.screen = "complete";
  state.totalScore += state.score;
  playWin();
  const stars = starsFor();
  const isFinal = state.level === LEVELS.length - 1;
  els.completeTitle.textContent = isFinal ? "You Found Them All!" : `${levelData().short} — Complete!`;
  els.stars.innerHTML =
    "★".repeat(stars) + '<span class="off">' + "★".repeat(3 - stars) + "</span>";
  const timeBonus = Math.max(0, 300 - state.seconds * 2);
  els.breakdown.innerHTML =
    `<div class="row"><span>Differences found</span><span>7 / 7</span></div>` +
    `<div class="row"><span>Time</span><span>${fmtTime(state.seconds)}</span></div>` +
    `<div class="row"><span>Mistakes</span><span>${state.mistakes}</span></div>` +
    `<div class="row"><span>Speed bonus</span><span>+${timeBonus}</span></div>` +
    `<div class="row total"><span>Level score</span><span>${state.score + timeBonus}</span></div>` +
    (isFinal ? `<div class="row total"><span>Total score</span><span>${state.totalScore + timeBonus}</span></div>` : "");
  els.nextBtn.textContent = isFinal ? "Play Again" : "Next Level →";
  els.completeOverlay.classList.remove("hidden");
  updateHud();
}

function startLevel(level) {
  state.level = level;
  state.found = new Set();
  state.score = 0;
  state.mistakes = 0;
  state.combo = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.seconds = 0;
  state.ripples = [];
  state.hintPulse = null;
  state.message = "Find 7 differences between the twin pictures.";
  state.screen = "playing";
  els.titleOverlay.classList.add("hidden");
  els.completeOverlay.classList.add("hidden");
  renderScenes();
  updateHud();
}

function canvasPos(evt, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * W,
    y: ((evt.clientY - rect.top) / rect.height) * H,
  };
}

// ---- mouse input ----
els.canvases.forEach((canvas, panel) => {
  canvas.addEventListener("mousedown", (e) => {
    const p = canvasPos(e, canvas);
    state.mouse = { panel, x: p.x, y: p.y, down: true, inside: true };
    state.cross.panel = panel;
  });
  canvas.addEventListener("mousemove", (e) => {
    const p = canvasPos(e, canvas);
    state.mouse.panel = panel;
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
  });
  canvas.addEventListener("mouseup", (e) => {
    const wasDown = state.mouse.down;
    const p = canvasPos(e, canvas);
    state.mouse.down = false;
    if (wasDown && state.screen === "playing") markAt(panel, p.x, p.y);
  });
  canvas.addEventListener("mouseleave", () => {
    state.mouse.inside = false;
    state.mouse.down = false;
  });
});

// ---- keyboard input ----
window.addEventListener("keydown", (e) => {
  const key = e.key;
  if (key === "z" || key === "Z") state.zHeld = true;
  if (state.screen !== "playing") return;
  const step = e.shiftKey ? 22 : 9;
  if (key.startsWith("Arrow")) {
    e.preventDefault();
    state.cross.visible = true;
    if (key === "ArrowLeft") state.cross.x = Math.max(0, state.cross.x - step);
    if (key === "ArrowRight") state.cross.x = Math.min(W, state.cross.x + step);
    if (key === "ArrowUp") state.cross.y = Math.max(0, state.cross.y - step);
    if (key === "ArrowDown") state.cross.y = Math.min(H, state.cross.y + step);
  } else if (key === "Enter" || key === " ") {
    e.preventDefault();
    state.cross.visible = true;
    markAt(state.cross.panel, state.cross.x, state.cross.y);
  } else if (key === "h" || key === "H") {
    useHint();
  } else if (key === "m" || key === "M") {
    toggleSound();
  } else if (key === "r" || key === "R") {
    startLevel(state.level);
  }
});
window.addEventListener("keyup", (e) => {
  if (e.key === "z" || e.key === "Z") state.zHeld = false;
});

function toggleSound() {
  setMuted(!isMuted());
  playClick();
  updateHud();
}

els.hintBtn.addEventListener("click", useHint);
els.soundBtn.addEventListener("click", toggleSound);
els.restartBtn.addEventListener("click", () => { playClick(); startLevel(state.level); });
els.playBtn.addEventListener("click", () => { playClick(); startLevel(0); });
els.nextBtn.addEventListener("click", () => {
  playClick();
  if (state.level >= LEVELS.length - 1) {
    state.totalScore = 0;
    startLevel(0);
  } else {
    startLevel(state.level + 1);
  }
});
document.querySelectorAll("[data-level]").forEach((btn) => {
  btn.addEventListener("click", () => { playClick(); startLevel(Number(btn.dataset.level)); });
});

// ---- timer ----
setInterval(() => {
  if (state.screen === "playing" && !state.staged) {
    state.seconds += 1;
    els.timerV.textContent = fmtTime(state.seconds);
  }
}, 1000);

// ---- screenshot staging (real state + render path) ----
function applyShot(name) {
  const s = SHOTS[name];
  if (!s) return;
  state.staged = true;
  state.level = s.level;
  state.found = new Set(s.found);
  state.seconds = s.seconds;
  state.score = s.score;
  state.mistakes = s.mistakes;
  state.message = s.message;
  state.screen = "playing";
  els.titleOverlay.classList.add("hidden");
  renderScenes();
  updateHud();
  if (s.complete) {
    // show the genuine complete overlay over the fully-marked board
    state.screen = "playing";
    completeLevel();
    state.score = s.score;
    updateHud();
  }
}

// ---- boot ----
renderScenes();
updateHud();
requestAnimationFrame(frame);
const shotName = readShotName();
if (shotName) applyShot(shotName);
