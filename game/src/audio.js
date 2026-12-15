// Twin Lanterns — WebAudio synthesized sounds. No audio files.

let actx = null;
let muted = false;

function ensure() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
  }
  if (actx.state === "suspended") actx.resume();
  return actx;
}

export function setMuted(m) {
  muted = m;
}

export function isMuted() {
  return muted;
}

function tone(freq, t0, dur, type, vol, glideTo) {
  const ctx = ensure();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime + t0);
  if (glideTo) {
    osc.frequency.exponentialRampToValueAtTime(glideTo, ctx.currentTime + t0 + dur);
  }
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + t0);
  gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + t0);
  osc.stop(ctx.currentTime + t0 + dur + 0.05);
}

// Pleasant chime; pitch rises with the combo streak (0..6).
export function playFound(combo) {
  const base = 523.25; // C5
  const steps = [0, 2, 4, 7, 9, 12, 14];
  const semi = steps[Math.min(combo, steps.length - 1)];
  const f = base * Math.pow(2, semi / 12);
  tone(f, 0, 0.28, "sine", 0.22);
  tone(f * 2, 0, 0.18, "sine", 0.07);
  tone(f * 1.5, 0.05, 0.22, "triangle", 0.08);
}

// Soft low thock for a wrong click.
export function playWrong() {
  tone(150, 0, 0.16, "sine", 0.2, 90);
  tone(90, 0, 0.12, "triangle", 0.12, 60);
}

// Gentle sparkle for a hint.
export function playHint() {
  tone(880, 0, 0.2, "sine", 0.12);
  tone(1174.66, 0.09, 0.24, "sine", 0.1);
  tone(1567.98, 0.18, 0.3, "sine", 0.08);
}

// Win arpeggio.
export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((f, i) => {
    tone(f, i * 0.11, 0.42, "triangle", 0.18);
    tone(f * 2, i * 0.11, 0.25, "sine", 0.05);
  });
}

// UI click.
export function playClick() {
  tone(660, 0, 0.07, "triangle", 0.1);
}
