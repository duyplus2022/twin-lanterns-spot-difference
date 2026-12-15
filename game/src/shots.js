// Twin Lanterns — deterministic screenshot staging via ?shot= query.
// Staging drives the real game state and render path: it sets the level,
// pre-found differences, timer and score, then lets the normal renderer
// draw. The same seed and state on every load keep captures identical.

export const SHOTS = {
  market: { level: 0, found: [0, 3, 4], seconds: 47, score: 325, mistakes: 1, message: "Nice spot!" },
  harbor: { level: 1, found: [0, 3], seconds: 31, score: 175, mistakes: 1, message: "Nice spot!" },
  garden: { level: 2, found: [0, 1, 3, 6], seconds: 72, score: 430, mistakes: 2, message: "Nice spot!" },
  win: { level: 0, found: [0, 1, 2, 3, 4, 5, 6], seconds: 96, score: 760, mistakes: 1, message: "All 7 found — level complete!", complete: true },
};

export function readShotName() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get("shot");
  return name && SHOTS[name] ? name : null;
}
