// Twin Lanterns — procedural scenes + difference data.
// Canvas logical size: 600 x 520. All art is drawn with Canvas2D vector
// shapes, gradients and glows. No external assets. A seeded RNG keeps every
// render identical, which makes the staged screenshots deterministic.

export const W = 600;
export const H = 520;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function crescent(ctx, x, y, r, color, bg) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(x + r * 0.45, y - r * 0.25, r * 0.82, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function lantern(ctx, x, y, rx, ry, color, glowColor) {
  glow(ctx, x, y, rx * 2.6, glowColor, 0.55);
  ctx.save();
  ctx.strokeStyle = "rgba(40,25,10,0.85)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y - ry - 16);
  ctx.lineTo(x, y - ry);
  ctx.stroke();
  const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 2, x, y, rx * 1.3);
  g.addColorStop(0, "#fff6d8");
  g.addColorStop(0.45, color);
  g.addColorStop(1, color);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(90,50,10,0.5)";
  ctx.lineWidth = 1;
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, rx * Math.abs(f) + 2), ry, 0, 0, Math.PI * 2);
    if (f !== 0) ctx.stroke();
  }
  ctx.fillStyle = "#3a2410";
  ctx.fillRect(x - 4, y - ry - 3, 8, 4);
  ctx.fillRect(x - 4, y + ry - 1, 8, 4);
  ctx.strokeStyle = "#c0392b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + ry + 3);
  ctx.lineTo(x, y + ry + 13);
  ctx.stroke();
  ctx.restore();
}

function crate(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#a06a33";
  ctx.fillRect(x, y, w, 5);
  ctx.strokeStyle = "rgba(40,22,6,0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
  ctx.stroke();
  ctx.restore();
}

/* ---------------- Level 1: Lantern Market ---------------- */

export const LEVELS = [
  {
    id: "market",
    name: "Level 1 · Lantern Market",
    short: "Lantern Market",
    seed: 1201,
    differences: [
      { x: 118, y: 208, r: 36, label: "A lantern changed from amber to teal" },
      { x: 300, y: 92, r: 36, label: "A string-light bulb is missing" },
      { x: 474, y: 406, r: 36, label: "The cat lost its bell" },
      { x: 300, y: 258, r: 36, label: "The middle awning stripes swapped color" },
      { x: 300, y: 148, r: 36, label: "The sign shows a moon instead of a star" },
      { x: 540, y: 458, r: 36, label: "An extra crate appeared" },
      { x: 448, y: 52, r: 36, label: "Extra stars twinkle near the moon" },
    ],
  },
  {
    id: "harbor",
    name: "Level 2 · Harbor at Dusk",
    short: "Harbor at Dusk",
    seed: 2202,
    differences: [
      { x: 152, y: 306, r: 36, label: "The sail stripe changed color" },
      { x: 402, y: 88, r: 36, label: "A gull flew away" },
      { x: 496, y: 168, r: 38, label: "The lighthouse beam went dark" },
      { x: 252, y: 432, r: 36, label: "The buoy turned from red to green" },
      { x: 108, y: 76, r: 36, label: "An extra cloud drifted in" },
      { x: 356, y: 330, r: 36, label: "The boat flag is missing" },
      { x: 302, y: 472, r: 36, label: "An extra sparkle glitters on the water" },
    ],
  },
  {
    id: "garden",
    name: "Level 3 · Garden Tea House",
    short: "Garden Tea House",
    seed: 3303,
    differences: [
      { x: 342, y: 258, r: 36, label: "One paper window went dark" },
      { x: 222, y: 462, r: 36, label: "The koi turned from orange to white" },
      { x: 84, y: 138, r: 36, label: "A blossom cluster vanished" },
      { x: 480, y: 352, r: 36, label: "The stone lantern stopped glowing" },
      { x: 300, y: 108, r: 36, label: "The roof ornament is gone" },
      { x: 522, y: 198, r: 36, label: "Extra fireflies gathered" },
      { x: 382, y: 322, r: 36, label: "The teapot left the porch table" },
    ],
  },
];

function drawMarket(ctx, variant) {
  const rng = mulberry32(1201);
  // Sky
  ctx.fillStyle = vgrad(ctx, 0, 360, [[0, "#1b1f4b"], [0.55, "#3a2a63"], [0.85, "#8a4a6b"], [1, "#d98a5a"]]);
  ctx.fillRect(0, 0, W, 360);
  // Stars (seeded, same in both variants)
  ctx.fillStyle = "#ffeec9";
  for (let i = 0; i < 70; i++) {
    const sx = rng() * W;
    const sy = rng() * 200;
    const sr = 0.7 + rng() * 1.5;
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Difference 7: extra star cluster near moon (twin only)
  if (variant === 1) {
    star(ctx, 448, 52, 7, "#fff3b0");
    star(ctx, 462, 40, 4.5, "#ffeec9");
    star(ctx, 436, 38, 4, "#ffffff");
    star(ctx, 458, 64, 3.5, "#ffe9a8");
  }
  // Moon
  glow(ctx, 505, 66, 70, "#ffe9a8", 0.35);
  crescent(ctx, 505, 66, 26, "#f7e8b0", "#232257");
  // Rooftops silhouette
  ctx.fillStyle = "#241a3e";
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.lineTo(0, 268); ctx.lineTo(60, 240); ctx.lineTo(130, 268);
  ctx.lineTo(190, 238); ctx.lineTo(270, 268); ctx.lineTo(340, 242);
  ctx.lineTo(420, 270); ctx.lineTo(480, 244); ctx.lineTo(540, 268);
  ctx.lineTo(600, 246); ctx.lineTo(600, 330);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,214,120,0.85)";
  for (const [wx, wy] of [[70, 282], [210, 284], [360, 286], [500, 284], [140, 296], [440, 298]]) {
    ctx.fillRect(wx, wy, 9, 12);
  }
  // Ground: planks
  ctx.fillStyle = vgrad(ctx, 360, 520, [[0, "#5a3a22"], [1, "#3c2413"]]);
  ctx.fillRect(0, 360, W, 160);
  ctx.strokeStyle = "rgba(20,10,2,0.55)";
  ctx.lineWidth = 2;
  for (let y = 384; y < 520; y += 26) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let x = 30; x < W; x += 74) {
    ctx.beginPath(); ctx.moveTo(x, 362); ctx.lineTo(x - 14, 520); ctx.stroke();
  }
  // String lights (catenary-ish curves with bulbs)
  const strings = [
    { x0: -10, y0: 60, x1: 610, y1: 40, sag: 52, bulbs: 11 },
    { x0: -10, y0: 120, x1: 610, y1: 100, sag: 44, bulbs: 9 },
  ];
  for (const s of strings) {
    ctx.strokeStyle = "rgba(15,10,25,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo(W / 2, Math.max(s.y0, s.y1) + s.sag * 2, s.x1, s.y1);
    ctx.stroke();
    for (let i = 1; i < s.bulbs; i++) {
      const t = i / s.bulbs;
      const bx = (1 - t) * (1 - t) * s.x0 + 2 * (1 - t) * t * (W / 2) + t * t * s.x1;
      const by = (1 - t) * (1 - t) * s.y0 + 2 * (1 - t) * t * (Math.max(s.y0, s.y1) + s.sag * 2) + t * t * s.y1;
      // Difference 2: middle bulb of the top string missing in twin
      if (variant === 1 && s.bulbs === 11 && i === 5) continue;
      glow(ctx, bx, by + 7, 16, "#ffd76a", 0.6);
      ctx.fillStyle = "#ffe9a8";
      ctx.beginPath(); ctx.arc(bx, by + 7, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2a1a08";
      ctx.fillRect(bx - 2, by - 1, 4, 4);
    }
  }
  // Hanging sign (difference 5: star -> moon)
  ctx.strokeStyle = "#1a1028"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(300, 104); ctx.lineTo(300, 122); ctx.stroke();
  ctx.fillStyle = "#6b3f1d";
  roundRect(ctx, 264, 122, 72, 52, 8); ctx.fill();
  ctx.strokeStyle = "#e8b34b"; ctx.lineWidth = 2.5;
  roundRect(ctx, 270, 128, 60, 40, 6); ctx.stroke();
  if (variant === 0) star(ctx, 300, 148, 13, "#ffd76a");
  else crescent(ctx, 300, 148, 12, "#ffd76a", "#6b3f1d");
  // Stalls
  const stalls = [
    { x: 28, awning: ["#c0392b", "#f5e6c8"] },
    { x: 222, awning: variant === 0 ? ["#1f7a6d", "#f5e6c8"] : ["#7a3b8f", "#f5e6c8"] },
    { x: 416, awning: ["#d98a2b", "#f5e6c8"] },
  ];
  for (const st of stalls) {
    const sx = st.x;
    // posts + counter
    ctx.fillStyle = "#4a2c14";
    ctx.fillRect(sx + 4, 286, 8, 96);
    ctx.fillRect(sx + 144, 286, 8, 96);
    ctx.fillStyle = "#7a4a22";
    ctx.fillRect(sx, 344, 156, 14);
    ctx.fillStyle = "#5d3717";
    ctx.fillRect(sx + 6, 358, 144, 30);
    // goods on counter
    ctx.fillStyle = "#e8b34b";
    ctx.beginPath(); ctx.arc(sx + 34, 336, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.arc(sx + 58, 338, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7ab648";
    ctx.beginPath(); ctx.arc(sx + 118, 337, 8.5, 0, Math.PI * 2); ctx.fill();
    // awning (difference 4: middle stall stripe color swap)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = st.awning[i % 2];
      ctx.beginPath();
      ctx.moveTo(sx - 6 + i * 28, 258);
      ctx.lineTo(sx + 22 + i * 28, 258);
      ctx.lineTo(sx + 28 + i * 28, 286);
      ctx.lineTo(sx - 12 + i * 28, 286);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(sx - 10, 282, 176, 5);
  }
  // Lanterns (difference 1: left lantern amber -> teal)
  lantern(ctx, 118, 208, 20, 24, variant === 0 ? "#f2a33c" : "#2bb3a3", variant === 0 ? "#ffb84d" : "#4dd8c8");
  lantern(ctx, 300, 206, 15, 20, "#e86a5e", "#ff9a7a");
  lantern(ctx, 492, 208, 19, 23, "#f2c14e", "#ffd76a");
  lantern(ctx, 206, 196, 12, 15, "#e86a5e", "#ff9a7a");
  lantern(ctx, 398, 198, 12, 15, "#f2a33c", "#ffb84d");
  // Crates (difference 6: extra crate in twin)
  crate(ctx, 36, 442, 52, 44);
  crate(ctx, 92, 458, 44, 36);
  crate(ctx, 250, 452, 50, 42);
  crate(ctx, 440, 438, 54, 46);
  if (variant === 1) crate(ctx, 514, 438, 52, 42);
  // Cat silhouette on the right crate (difference 3: bell)
  ctx.save();
  ctx.fillStyle = "#17102a";
  ctx.beginPath(); ctx.ellipse(472, 420, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(474, 402, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(467, 396); ctx.lineTo(465, 386); ctx.lineTo(472, 393);
  ctx.moveTo(481, 396); ctx.lineTo(483, 386); ctx.lineTo(476, 393);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#17102a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(490, 424); ctx.quadraticCurveTo(506, 412, 502, 398); ctx.stroke();
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.arc(470, 401, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(478, 401, 1.6, 0, Math.PI * 2); ctx.fill();
  if (variant === 0) {
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath(); ctx.arc(474, 410, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b8860b"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(474, 410, 3.4, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

/* ---------------- Level 2: Harbor at Dusk ---------------- */

function drawHarbor(ctx, variant) {
  const rng = mulberry32(2202);
  ctx.fillStyle = vgrad(ctx, 0, 280, [[0, "#2a2a5e"], [0.5, "#7a4a7a"], [0.85, "#e08a5a"], [1, "#f2b06a"]]);
  ctx.fillRect(0, 0, W, 280);
  // Sun
  glow(ctx, 185, 252, 120, "#ffb84d", 0.55);
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.arc(185, 252, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff3c9";
  ctx.beginPath(); ctx.arc(185, 252, 25, 0, Math.PI * 2); ctx.fill();
  // Clouds (difference 5: extra cloud in twin)
  function cloud(cx, cy, s, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#f7d9c9";
    for (const [ox, oy, r] of [[0, 0, 22], [-24, 4, 16], [24, 4, 17], [-8, -8, 15], [12, -7, 14]]) {
      ctx.beginPath(); ctx.arc(cx + ox * s, cy + oy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  cloud(320, 66, 1.1, 0.85);
  cloud(500, 110, 0.8, 0.7);
  cloud(70, 150, 0.75, 0.6);
  if (variant === 1) cloud(108, 76, 0.95, 0.9);
  // Gulls (difference 2: one gull missing in twin)
  function gull(gx, gy, s) {
    ctx.save(); ctx.strokeStyle = "#2a1f3d"; ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(gx - 14 * s, gy);
    ctx.quadraticCurveTo(gx - 5 * s, gy - 7 * s, gx, gy);
    ctx.quadraticCurveTo(gx + 5 * s, gy - 7 * s, gx + 14 * s, gy);
    ctx.stroke(); ctx.restore();
  }
  gull(120, 70, 1);
  gull(250, 110, 0.8);
  gull(520, 60, 0.9);
  if (variant === 0) gull(402, 88, 1.05);
  // Sea
  ctx.fillStyle = vgrad(ctx, 280, 520, [[0, "#e8a06a"], [0.12, "#7a5a8a"], [0.45, "#33477a"], [1, "#1d2c52"]]);
  ctx.fillRect(0, 280, W, 240);
  // Sun light path
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#ffd76a";
  for (let i = 0; i < 26; i++) {
    const yy = 288 + i * 9;
    const ww = 26 + i * 3.2 + rng() * 18;
    ctx.globalAlpha = 0.14 + rng() * 0.3;
    ctx.fillRect(185 - ww / 2 + (rng() - 0.5) * 10, yy, ww, 2.6);
  }
  ctx.restore();
  // Wave sparkles (seeded)
  ctx.strokeStyle = "rgba(255,240,200,0.5)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i++) {
    const wx = rng() * W;
    const wy = 292 + rng() * 210;
    const wl = 8 + rng() * 20;
    ctx.globalAlpha = 0.15 + rng() * 0.4;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + wl, wy); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Difference 7: extra sparkle star in twin
  if (variant === 1) star(ctx, 302, 472, 9, "#fff3b0");
  // Lighthouse on rocks (difference 3: beam off in twin)
  ctx.fillStyle = "#3a2f4a";
  ctx.beginPath();
  ctx.moveTo(438, 520); ctx.lineTo(458, 400); ctx.lineTo(492, 372);
  ctx.lineTo(540, 392); ctx.lineTo(568, 520);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4a3d5e";
  ctx.beginPath();
  ctx.moveTo(458, 400); ctx.lineTo(492, 372); ctx.lineTo(516, 396); ctx.lineTo(486, 420);
  ctx.closePath(); ctx.fill();
  // beam first (behind lamp glow)
  if (variant === 0) {
    ctx.save();
    ctx.globalAlpha = 0.32;
    const bg = ctx.createLinearGradient(496, 168, 180, 210);
    bg.addColorStop(0, "#fff3b0"); bg.addColorStop(1, "rgba(255,243,176,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(496, 158); ctx.lineTo(170, 196); ctx.lineTo(170, 232); ctx.lineTo(496, 180);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // tower
  ctx.fillStyle = "#f2ede2";
  ctx.beginPath();
  ctx.moveTo(478, 378); ctx.lineTo(484, 196); ctx.lineTo(510, 196); ctx.lineTo(518, 378);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath(); ctx.moveTo(481, 330); ctx.lineTo(515, 330); ctx.lineTo(513, 298); ctx.lineTo(483, 298); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(484, 252); ctx.lineTo(511, 252); ctx.lineTo(510, 224); ctx.lineTo(485, 224); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2a2438";
  ctx.fillRect(480, 186, 34, 12);
  ctx.fillStyle = variant === 0 ? "#ffe9a8" : "#8a8a9a";
  ctx.fillRect(488, 164, 18, 20);
  ctx.fillStyle = "#2a2438";
  ctx.beginPath(); ctx.moveTo(483, 164); ctx.lineTo(497, 148); ctx.lineTo(511, 164); ctx.closePath(); ctx.fill();
  if (variant === 0) glow(ctx, 497, 174, 46, "#ffe9a8", 0.7);
  // Sailboat A (difference 1: sail stripe color)
  function sailboat(bx, by, s, stripe, withFlag) {
    ctx.save();
    ctx.translate(bx, by); ctx.scale(s, s);
    ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(0, 6); ctx.stroke();
    // main sail
    ctx.fillStyle = "#fdf6e3";
    ctx.beginPath(); ctx.moveTo(2, -62); ctx.lineTo(2, 2); ctx.lineTo(38, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = stripe;
    ctx.beginPath(); ctx.moveTo(2, -40); ctx.lineTo(2, -26); ctx.lineTo(24, -26); ctx.closePath(); ctx.fill();
    // jib
    ctx.fillStyle = "#f2e3c2";
    ctx.beginPath(); ctx.moveTo(-2, -58); ctx.lineTo(-2, 2); ctx.lineTo(-30, 2); ctx.closePath(); ctx.fill();
    // hull
    ctx.fillStyle = "#6b3f1d";
    ctx.beginPath(); ctx.moveTo(-40, 6); ctx.lineTo(44, 6); ctx.lineTo(32, 22); ctx.lineTo(-28, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-40, 6, 84, 5);
    if (withFlag) {
      ctx.fillStyle = "#e86a5e";
      ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(16, -59); ctx.lineTo(0, -54); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.25; ctx.fillStyle = "#0d1830";
    ctx.beginPath(); ctx.ellipse(bx, by + 30 * s, 44 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  sailboat(152, 340, 1, variant === 0 ? "#c0392b" : "#2bb3a3", true);
  // Sailboat B (difference 6: flag missing in twin)
  sailboat(356, 392, 0.78, "#3a6bc0", variant === 0);
  // Buoy (difference 4: red -> green)
  ctx.save();
  ctx.translate(252, 432);
  ctx.fillStyle = variant === 0 ? "#d43a2e" : "#2e9e5b";
  ctx.beginPath(); ctx.moveTo(-13, 12); ctx.lineTo(13, 12); ctx.lineTo(8, -8); ctx.lineTo(-8, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2ede2"; ctx.fillRect(-10, 1, 20, 5);
  ctx.fillStyle = "#2a2438"; ctx.fillRect(-2, -18, 4, 11);
  ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(0, -20, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.3; ctx.strokeStyle = "#ffeec9"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 16, 20, 4, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Dock posts bottom-left
  ctx.fillStyle = "#2c1c0e";
  for (const px of [18, 58, 98]) {
    ctx.fillRect(px, 452, 10, 68);
    ctx.fillRect(px - 3, 446, 16, 8);
  }
  ctx.fillRect(0, 466, 130, 8);
}

/* ---------------- Level 3: Garden Tea House ---------------- */

function drawGarden(ctx, variant) {
  const rng = mulberry32(3303);
  ctx.fillStyle = vgrad(ctx, 0, 520, [[0, "#1e2a4a"], [0.5, "#2c3a5e"], [1, "#22331f"]]);
  ctx.fillRect(0, 0, W, 520);
  ctx.fillStyle = "#ffeec9";
  for (let i = 0; i < 36; i++) {
    ctx.globalAlpha = 0.2 + rng() * 0.6;
    ctx.beginPath(); ctx.arc(rng() * W, rng() * 130, 0.7 + rng() * 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  crescent(ctx, 530, 56, 20, "#f7e8b0", "#222d52");
  // Bamboo fence
  ctx.fillStyle = "#5a6b3a";
  for (let x = 6; x < W; x += 22) {
    ctx.fillRect(x, 318, 9, 74);
    ctx.fillStyle = "#6b7d44";
    ctx.fillRect(x, 318, 3, 74);
    ctx.fillStyle = "#5a6b3a";
  }
  ctx.fillStyle = "#43522c";
  ctx.fillRect(0, 334, W, 5);
  ctx.fillRect(0, 364, W, 5);
  // Ground
  ctx.fillStyle = vgrad(ctx, 392, 520, [[0, "#2e4a2c"], [1, "#1d3319"]]);
  ctx.fillRect(0, 392, W, 128);
  // Cherry tree (difference 3: blossom cluster missing)
  ctx.strokeStyle = "#3a2415"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(96, 400); ctx.quadraticCurveTo(88, 300, 104, 220); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(100, 260); ctx.quadraticCurveTo(60, 220, 44, 180); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(102, 240); ctx.quadraticCurveTo(140, 205, 168, 176); ctx.stroke();
  function blossom(cx, cy, r) {
    for (let i = 0; i < 9; i++) {
      const a = rng() * Math.PI * 2;
      const d = rng() * r;
      ctx.fillStyle = ["#f7c8d8", "#f2a8c0", "#fce0ea"][i % 3];
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 8 + rng() * 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  blossom(120, 168, 46);
  blossom(56, 196, 32);
  blossom(176, 150, 34);
  if (variant === 0) blossom(84, 138, 30);
  // falling petals
  ctx.fillStyle = "#f7c8d8";
  for (let i = 0; i < 14; i++) {
    ctx.globalAlpha = 0.5 + rng() * 0.5;
    ctx.beginPath(); ctx.arc(40 + rng() * 200, 220 + rng() * 150, 2 + rng() * 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Tea house
  const hx = 196, hy = 196, hw = 220, hh = 150;
  ctx.fillStyle = "#e8dcc2";
  ctx.fillRect(hx, hy, hw, hh);
  ctx.fillStyle = "#6b4a2a";
  ctx.fillRect(hx, hy + hh - 10, hw, 10);
  ctx.fillRect(hx - 14, hy + hh, hw + 28, 10); // porch
  ctx.fillStyle = "#4a3018";
  ctx.fillRect(hx - 10, hy + hh + 10, 10, 16);
  ctx.fillRect(hx + hw, hy + hh + 10, 10, 16);
  // tiled roof
  ctx.fillStyle = "#3d4a63";
  ctx.beginPath();
  ctx.moveTo(hx - 30, hy + 6); ctx.lineTo(hx + hw / 2, hy - 62); ctx.lineTo(hx + hw + 30, hy + 6);
  ctx.lineTo(hx + hw + 14, hy + 18); ctx.lineTo(hx - 14, hy + 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(15,20,35,0.6)"; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(hx - 30 + i * 14, hy + 6 - i * 2);
    ctx.lineTo(hx + hw / 2, hy - 62 + i * 12);
    ctx.lineTo(hx + hw + 30 - i * 14, hy + 6 - i * 2);
    ctx.stroke();
  }
  // roof ornament (difference 5)
  if (variant === 0) {
    ctx.fillStyle = "#e8b34b";
    ctx.beginPath(); ctx.arc(300, 108, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(300, 92); ctx.lineTo(305, 104); ctx.lineTo(295, 104); ctx.closePath(); ctx.fill();
    glow(ctx, 300, 106, 20, "#ffd76a", 0.4);
  }
  // paper windows (difference 1: right window unlit in twin)
  function paperWindow(wx, wy, lit) {
    if (lit) glow(ctx, wx + 22, wy + 30, 44, "#ffb84d", 0.5);
    ctx.fillStyle = lit ? "#ffd98a" : "#5a6070";
    ctx.fillRect(wx, wy, 44, 60);
    ctx.strokeStyle = "#4a3018"; ctx.lineWidth = 3;
    ctx.strokeRect(wx, wy, 44, 60);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wx + 22, wy); ctx.lineTo(wx + 22, wy + 60);
    ctx.moveTo(wx, wy + 20); ctx.lineTo(wx + 44, wy + 20);
    ctx.moveTo(wx, wy + 40); ctx.lineTo(wx + 44, wy + 40);
    ctx.stroke();
  }
  paperWindow(228, 228, true);
  paperWindow(320, 228, variant === 0);
  // door
  ctx.fillStyle = "#6b4a2a";
  ctx.fillRect(282, 252, 32, 84);
  ctx.fillStyle = "#e8b34b";
  ctx.beginPath(); ctx.arc(306, 296, 3, 0, Math.PI * 2); ctx.fill();
  // porch table + teapot (difference 7)
  ctx.fillStyle = "#4a3018";
  ctx.fillRect(360, 334, 46, 6);
  ctx.fillRect(364, 340, 5, 14);
  ctx.fillRect(397, 340, 5, 14);
  if (variant === 0) {
    ctx.fillStyle = "#2c4a6b";
    ctx.beginPath(); ctx.ellipse(382, 326, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(394, 324); ctx.lineTo(404, 318); ctx.lineTo(396, 330); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#2c4a6b"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(368, 324, 6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = "#e8b34b";
    ctx.beginPath(); ctx.arc(382, 317, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(382, 312); ctx.quadraticCurveTo(378, 302, 384, 294); ctx.stroke();
  }
  // Stone lantern (difference 4: glow off in twin)
  ctx.fillStyle = "#7a7f8a";
  ctx.fillRect(468, 386, 24, 10);
  ctx.fillRect(476, 356, 8, 30);
  ctx.fillRect(464, 346, 32, 12);
  ctx.fillRect(468, 328, 24, 18);
  ctx.beginPath(); ctx.moveTo(460, 328); ctx.lineTo(480, 312); ctx.lineTo(500, 328); ctx.closePath(); ctx.fill();
  if (variant === 0) {
    glow(ctx, 480, 337, 40, "#ffb84d", 0.65);
    ctx.fillStyle = "#ffd98a";
    ctx.fillRect(474, 332, 12, 10);
  } else {
    ctx.fillStyle = "#4a4f5a";
    ctx.fillRect(474, 332, 12, 10);
  }
  // Pond with koi (difference 2: koi color)
  ctx.fillStyle = vgrad(ctx, 430, 520, [[0, "#2c4a6b"], [1, "#16283d"]]);
  ctx.beginPath(); ctx.ellipse(260, 478, 210, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(180,220,255,0.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(260, 478, 210, 44, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(200, 470, 60, 14, 0, 0, Math.PI * 2); ctx.stroke();
  function koi(kx, ky, color, flip) {
    ctx.save(); ctx.translate(kx, ky); ctx.scale(flip, 1);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-30, -8); ctx.lineTo(-30, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(20,20,30,0.8)";
    ctx.beginPath(); ctx.arc(13, -2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  koi(222, 462, variant === 0 ? "#f28c3c" : "#f2ede2", 1);
  koi(330, 488, "#e86a5e", -1);
  koi(150, 492, "#f2c14e", 1);
  // lily pads
  ctx.fillStyle = "#3a7a4a";
  ctx.beginPath(); ctx.arc(390, 462, 13, 0.4, Math.PI * 2 - 0.4); ctx.lineTo(390, 462); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(110, 468, 10, 0.4, Math.PI * 2 - 0.4); ctx.lineTo(110, 468); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f7c8d8";
  ctx.beginPath(); ctx.arc(390, 458, 4.5, 0, Math.PI * 2); ctx.fill();
  // Stepping stones
  ctx.fillStyle = "#6a707c";
  for (const [sx, sy, sr] of [[452, 428, 16], [486, 452, 19], [520, 482, 22], [430, 486, 15]]) {
    ctx.beginPath(); ctx.ellipse(sx, sy, sr, sr * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Fireflies (difference 6: extra group in twin)
  function fireflies(cx, cy, n) {
    for (let i = 0; i < n; i++) {
      const fx = cx + (rng() - 0.5) * 70;
      const fy = cy + (rng() - 0.5) * 60;
      glow(ctx, fx, fy, 9, "#d8f26a", 0.8);
      ctx.fillStyle = "#f2ffb0";
      ctx.beginPath(); ctx.arc(fx, fy, 1.9, 0, Math.PI * 2); ctx.fill();
    }
  }
  fireflies(150, 300, 7);
  fireflies(430, 250, 5);
  if (variant === 1) fireflies(522, 198, 9);
}

const PAINTERS = [drawMarket, drawHarbor, drawGarden];

export function drawScene(ctx, levelIndex, variant) {
  ctx.clearRect(0, 0, W, H);
  PAINTERS[levelIndex](ctx, variant);
  // subtle vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.85);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(8,6,20,0.28)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
