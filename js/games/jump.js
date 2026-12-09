import { el, reducedMotion } from "../util.js";
import { getBest, saveBest, tone, chime, hiDpiCanvas, seconds } from "./kit.js";

// One-button 400 m reindeer race. Tap to jump, hold for a higher jump.
// Hitting something only costs time, so she always finishes; the clock is the challenge.

const W = 360, H = 240, GROUND = 196, DEER_X = 70;
const PX_PER_M = 27, METRES = 400, GOAL = METRES * PX_PER_M;
const V0 = 170, V1 = 265;            // running speed at the start / at the finish
const GRAV = 1700, HOLD_GRAV = 800, HOLD_TIME = 0.22, JUMP_V = 465;
const TARGET = 57.29;                // a number Ana might recognise

const KINDS = {
  drift:   { w: 34, h: 22 },
  log:     { w: 38, h: 18 },
  rock:    { w: 28, h: 28 },
  snowman: { w: 30, h: 56 },         // needs a held (high) jump
};

// ---- simulation (no drawing, so it can be tested on its own) ----------------
export function createRun(rng = Math.random) {
  const speedAt = (d) => V0 + (V1 - V0) * Math.min(1, d / GOAL);

  const obstacles = [];
  let p = 620, snowmen = 0;
  while (p < GOAL - 420) {
    const progress = p / GOAL;
    const pool = progress < 0.18 ? ["drift", "log"] : ["drift", "log", "rock", "snowman"];
    let kind = pool[Math.floor(rng() * pool.length)];
    if (progress > 0.18 && snowmen === 0) kind = "snowman"; // make sure the high jump gets used
    if (kind === "snowman") snowmen++;
    obstacles.push({ kind, x: p, ...KINDS[kind], hit: false });
    p += speedAt(p) * (1.05 + rng() * (progress < 0.5 ? 0.95 : 0.65));
  }

  // icicles hanging in some of the longer gaps: here the right move is NOT to jump
  const hanging = [];
  let last = 0;
  for (let i = 0; i < obstacles.length - 1; i++) {
    const a = obstacles[i], b = obstacles[i + 1], v = speedAt(a.x);
    if (a.x < GOAL * 0.3 || a.x - last < v * 6 || b.x - a.x < v * 1.55) continue;
    hanging.push({ x: a.x + v * 0.98, w: 34, hit: false });
    last = a.x;
  }

  // gingerbread arcs over some obstacles, plus one hidden treat high up
  const treats = [];
  obstacles.forEach((o, i) => {
    if (i % 3 !== 1) return;
    const top = o.h + 34;
    [-30, 0, 30].forEach((dx, k) => treats.push({ x: o.x + o.w / 2 + dx, y: top - (k === 1 ? 0 : 12), kind: "ginger", got: false }));
  });
  const rollAt = obstacles.find((o) => o.x > GOAL * 0.66) || obstacles[obstacles.length - 1];
  treats.push({ x: rollAt.x + rollAt.w / 2, y: 112, kind: "roll", got: false });

  const s = {
    dist: 0, y: 0, vy: 0, time: 0, slow: 0, inv: 0, buffer: 0, hold: 0,
    hits: 0, ginger: 0, roll: false, won: false, obstacles, hanging, treats,
  };

  function jump() { s.vy = JUMP_V; s.hold = HOLD_TIME; s.buffer = 0; }

  return {
    state: s,
    speed: () => speedAt(s.dist) * (s.slow > 0 ? 0.3 : 1),
    press() {
      if (s.won) return false;
      if (s.y === 0) { jump(); return true; }
      s.buffer = 0.13; // remember a tap just before landing
      return false;
    },
    release() { s.hold = 0; },
    step(dt) {
      const ev = [];
      if (s.won) return ev;
      s.time += dt;
      s.slow = Math.max(0, s.slow - dt);
      s.inv = Math.max(0, s.inv - dt);
      s.dist += this.speed() * dt;

      if (s.y > 0 || s.vy > 0) {
        const g = s.hold > 0 && s.vy > 0 ? HOLD_GRAV : GRAV;
        s.hold = Math.max(0, s.hold - dt);
        s.vy -= g * dt;
        s.y += s.vy * dt;
        if (s.y <= 0) {
          s.y = 0; s.vy = 0; s.hold = 0; ev.push("land");
          if (s.buffer > 0) { jump(); ev.push("jump"); }
        }
      }
      s.buffer = Math.max(0, s.buffer - dt);

      // forgiving hitbox: the deer's body only
      const left = s.dist - 12, right = s.dist + 12;
      for (const o of obstacles) {
        if (o.hit) continue;
        if (o.x + o.w - 4 > left && o.x + 4 < right && s.y < o.h * 0.72) {
          o.hit = true; s.hits++; s.slow = 1; s.inv = 1.25; ev.push("hit");
        }
      }
      for (const o of hanging) {
        if (!o.hit && o.x + o.w - 4 > left && o.x + 4 < right && s.y > 22) {
          o.hit = true; s.hits++; s.slow = 1; s.inv = 1.25; s.hold = 0; s.vy = Math.min(s.vy, 0); ev.push("hit");
        }
      }
      for (const t of treats) {
        if (t.got || Math.abs(t.x - s.dist) > 20) continue;
        const cy = s.y + 22;
        if (Math.abs(cy - t.y) < 24) {
          t.got = true;
          if (t.kind === "roll") { s.roll = true; ev.push("roll"); } else { s.ginger++; ev.push("ginger"); }
        }
      }
      if (s.dist >= GOAL) { s.dist = GOAL; s.won = true; ev.push("won"); }
      return ev;
    },
  };
}

// ---- drawing ----------------------------------------------------------------
function ellipse(g, x, y, rx, ry, fill, rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill();
}
function line(g, pts, width, color) {
  g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.lineWidth = width; g.strokeStyle = color; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
}

// Reindeer with its feet at (x, y). phase drives the gallop.
function drawDeer(g, x, y, phase, airborne) {
  const bob = airborne ? 0 : Math.sin(phase * 2) * 1.2;
  const leg = (hipX, offset, color) => {
    let a, knee;
    if (airborne) { a = hipX > 0 ? 0.85 : -0.85; knee = hipX > 0 ? -0.9 : 0.5; }
    else { a = Math.sin(phase + offset) * 0.65; knee = Math.max(0, Math.cos(phase + offset)) * -0.9; }
    const hx = x + hipX, hy = y - 19 + bob;
    const kx = hx + Math.sin(a) * 10, ky = hy + Math.cos(a) * 10;
    const fx = kx + Math.sin(a + knee) * 10, fy = ky + Math.cos(a + knee) * 10;
    line(g, [hx, hy, kx, ky, fx, fy], 3.4, color);
    ellipse(g, fx, fy, 2.4, 1.8, "#2c1c12");
  };
  leg(-11, 0.6, "#6d4326"); leg(11, 2.6, "#6d4326");              // far legs
  ellipse(g, x - 19, y - 28 + bob, 4, 5, "#f3e7d3", -0.5);        // tail
  ellipse(g, x, y - 23 + bob, 19, 10.5, "#9a6439");               // body
  ellipse(g, x - 2, y - 18 + bob, 13, 5, "#c9976a");              // belly
  leg(-8, 0, "#8a5731"); leg(13, 2, "#8a5731");                   // near legs
  line(g, [x + 12, y - 27 + bob, x + 20, y - 41 + bob], 9, "#9a6439"); // neck
  const hx = x + 23, hy = y - 43 + bob;
  line(g, [hx - 2, hy - 5, hx - 7, hy - 17, hx - 14, hy - 19], 2.2, "#e3c9a0"); // antlers
  line(g, [hx - 6, hy - 14, hx - 2, hy - 20], 2.2, "#e3c9a0");
  line(g, [hx + 1, hy - 5, hx + 2, hy - 16, hx - 3, hy - 23], 2.2, "#f0dab4");
  line(g, [hx + 2, hy - 14, hx + 8, hy - 19], 2.2, "#f0dab4");
  ellipse(g, hx - 6, hy - 4, 2.6, 5.5, "#8a5731", -0.9);          // ear
  ellipse(g, hx + 1, hy, 8.5, 7, "#a86f42");                      // head
  ellipse(g, hx + 8, hy + 2.5, 6, 4.5, "#c9976a");                // muzzle
  ellipse(g, hx + 13, hy + 1.5, 3, 2.8, "#e4572e");               // red nose
  ellipse(g, hx + 3, hy - 2, 1.6, 1.8, "#1a100a");                // eye
  ellipse(g, hx + 3.5, hy - 2.6, 0.5, 0.5, "#fff");
  g.fillStyle = "#f6f1e4"; g.fillRect(x - 8, y - 28 + bob, 15, 11); // race bib
  g.fillStyle = "#c0392b"; g.font = "700 8.5px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("57", x - 0.5, y - 22 + bob);
}

function spruce(g, x, base, h, fill, snow) {
  for (let i = 0; i < 3; i++) {
    const top = base - h + i * h * 0.24, bottom = base - h * 0.5 + i * h * 0.24, half = h * (0.17 + i * 0.07);
    g.beginPath(); g.moveTo(x, top); g.lineTo(x + half, bottom); g.lineTo(x - half, bottom); g.closePath();
    g.fillStyle = fill; g.fill();
  }
  if (snow) line(g, [x - h * 0.05, base - h * 0.84, x, base - h, x + h * 0.05, base - h * 0.84], 1.5, snow);
}

function drawScenery(g, d, sky) {
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = "#fff";
  for (let i = 0; i < 34; i++) {
    g.globalAlpha = 0.25 + (i % 5) * 0.13;
    g.fillRect(((i * 97 - d * 0.015) % W + W) % W, (i * 41) % 96 + 6, 1.4, 1.4);
  }
  g.globalAlpha = 1;
  ellipse(g, 300, 42, 14, 14, "#f4ecd0"); ellipse(g, 306, 38, 12, 12, "#111b36");

  // far ridge: long, rounded mountains, with one familiar summit that drifts into view near the finish
  const sx = 590 - d * 0.04;
  g.fillStyle = "#1a2747";
  g.beginPath(); g.moveTo(0, GROUND);
  for (let x = 0; x <= W + 8; x += 8) {
    const wx = x + d * 0.04;
    g.lineTo(x, 132 - Math.sin(wx / 74) * 13 - Math.sin(wx / 31) * 5);
  }
  g.lineTo(W, GROUND); g.closePath(); g.fill();
  if (sx > -90 && sx < W + 90) {
    g.beginPath(); g.moveTo(sx - 92, 150); g.quadraticCurveTo(sx - 34, 112, sx - 14, 80);
    g.lineTo(sx + 16, 80); g.quadraticCurveTo(sx + 38, 114, sx + 96, 150); g.closePath(); g.fillStyle = "#223260"; g.fill();
    line(g, [sx - 22, 92, sx - 12, 82, sx - 4, 89, sx + 5, 82, sx + 17, 86, sx + 24, 96], 3, "#c9d6f2");
    ellipse(g, sx - 5, 76, 10, 3.2, "#8d9ac0"); ellipse(g, sx - 5, 71, 7, 2.6, "#a9b4d4"); ellipse(g, sx - 5, 67, 4, 2, "#c3cce4"); // the three discs
    g.fillStyle = "#c3cce4"; g.fillRect(sx + 9, 73, 7, 7);
    line(g, [sx + 9, 73, sx + 12.5, 68, sx + 16, 73], 1.5, "#c3cce4");
    ellipse(g, sx + 12.5, 77, 1.2, 1.6, "#f2b84b");
  }

  // nearer hills with spruces
  g.fillStyle = "#101a33";
  g.beginPath(); g.moveTo(0, GROUND);
  for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, 168 - Math.sin((x + d * 0.18) / 52) * 11);
  g.lineTo(W, GROUND); g.closePath(); g.fill();
  const span = 520;
  for (let i = 0; i < 9; i++) {
    const x = ((i * 61 + (i % 3) * 17 - d * 0.35) % span + span) % span - 40;
    spruce(g, x, GROUND + 1, 34 + (i * 13) % 22, "#16304a", "rgba(220,232,255,.55)");
  }
}

function drawObstacle(g, o, sx) {
  const cx = sx + o.w / 2;
  g.globalAlpha = o.hit ? 0.55 : 1;
  if (o.kind === "drift") {
    g.beginPath(); g.moveTo(sx - 6, GROUND + 2);
    g.bezierCurveTo(sx + 2, GROUND - o.h * 1.25, sx + o.w * 0.6, GROUND - o.h * 1.35, sx + o.w + 7, GROUND + 2);
    g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#a9bbdd"; g.lineWidth = 1.4; g.stroke();
  } else if (o.kind === "log") {
    const r = 8, x0 = sx, y0 = GROUND - o.h, x1 = sx + o.w, y1 = GROUND;
    g.fillStyle = "#6d4326"; g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x1, y0, x1, y1, r); g.arcTo(x1, y1, x0, y1, r); g.arcTo(x0, y1, x0, y0, r); g.arcTo(x0, y0, x1, y0, r); g.closePath(); g.fill();
    ellipse(g, sx + 7, GROUND - o.h / 2, 6, o.h / 2 - 1, "#c9976a");
    ellipse(g, sx + 7, GROUND - o.h / 2, 3, o.h / 4, "#a86f42");
    line(g, [sx + 14, GROUND - o.h + 2, sx + o.w - 5, GROUND - o.h + 2], 4, "#fff");
  } else if (o.kind === "rock") {
    g.beginPath(); g.moveTo(sx - 2, GROUND + 1); g.lineTo(sx + 4, GROUND - o.h * 0.7); g.lineTo(cx + 2, GROUND - o.h);
    g.lineTo(sx + o.w - 3, GROUND - o.h * 0.6); g.lineTo(sx + o.w + 3, GROUND + 1); g.closePath(); g.fillStyle = "#58627d"; g.fill();
    line(g, [sx + 5, GROUND - o.h * 0.72, cx + 2, GROUND - o.h, sx + o.w - 4, GROUND - o.h * 0.62], 3.5, "#eef3ff");
  } else {
    ellipse(g, cx, GROUND - 13, 15, 14, "#fff"); ellipse(g, cx, GROUND - 32, 11, 10.5, "#f6f9ff"); ellipse(g, cx, GROUND - 47, 8, 8, "#fff");
    ellipse(g, cx - 3, GROUND - 49, 1.2, 1.2, "#222"); ellipse(g, cx + 1, GROUND - 49, 1.2, 1.2, "#222");
    line(g, [cx - 1, GROUND - 46, cx - 10, GROUND - 45], 2.4, "#f08a2e");
    line(g, [cx - 8, GROUND - 40, cx + 8, GROUND - 40], 4, "#c0392b"); line(g, [cx + 5, GROUND - 40, cx + 10, GROUND - 31], 3.5, "#c0392b");
    g.fillStyle = "#222a40"; g.fillRect(cx - 9, GROUND - 55, 18, 3); g.fillRect(cx - 6, GROUND - 63, 12, 9);
  }
  g.globalAlpha = 1;
}

function drawIcicles(g, o, sx) {
  g.globalAlpha = o.hit ? 0.55 : 1;
  const y = GROUND - 92;
  line(g, [sx + o.w + 26, -4, sx + o.w + 8, y - 8, sx - 6, y], 7, "#4a2f1b");
  for (let i = 0; i < 5; i++) spruce(g, sx + i * 10 - 2, y + 4, 20, "#1d5c41");
  line(g, [sx - 6, y - 3, sx + o.w + 6, y - 6], 4, "#fff");
  for (let i = 0; i < 5; i++) {
    const x = sx + 2 + i * 7.5, len = [13, 17, 11, 16, 12][i];
    g.beginPath(); g.moveTo(x - 3, y + 1); g.lineTo(x + 3, y + 1); g.lineTo(x, y + len); g.closePath(); g.fillStyle = "#bfe3ff"; g.fill();
  }
  g.globalAlpha = 1;
}

function drawTreat(g, t, x, y) {
  if (t.kind === "roll") { // a bread roll with a slice of cheese
    ellipse(g, x, y + 4, 12, 5, "#c8852f");
    g.fillStyle = "#f5cd47"; g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.lineTo(x + 9, y + 5); g.lineTo(x + 3, y + 2); g.lineTo(x - 13, y + 3); g.fill();
    g.beginPath(); g.ellipse(x, y - 1, 12, 8, 0, Math.PI, Math.PI * 2); g.fillStyle = "#e0a24a"; g.fill();
    line(g, [x - 4, y - 7, x - 6, y - 3], 1.4, "#f6d9a0"); line(g, [x + 3, y - 7, x + 1, y - 3], 1.4, "#f6d9a0");
    return;
  }
  ellipse(g, x, y - 5, 4, 4, "#b8763a");                          // gingerbread figure
  line(g, [x - 6, y, x + 6, y], 4, "#b8763a"); line(g, [x, y - 2, x, y + 3], 5, "#b8763a");
  line(g, [x, y + 3, x - 4, y + 8], 3.6, "#b8763a"); line(g, [x, y + 3, x + 4, y + 8], 3.6, "#b8763a");
  ellipse(g, x, y + 1, 1, 1, "#fff"); ellipse(g, x - 1.4, y - 5.5, 0.7, 0.7, "#fff"); ellipse(g, x + 1.4, y - 5.5, 0.7, 0.7, "#fff");
}

// ---- the game ---------------------------------------------------------------
export function start(box, ctx) {
  const hud = el("p", "hud", "Klepni = skok, podrž = vyšší skok");
  const c = el("canvas", "game-canvas");
  const again = el("button", "btn ghost", "Zkusit znovu"); again.type = "button"; again.hidden = true;
  box.append(hud, c, again);
  const g = hiDpiCanvas(c, W, H);
  const sky = g.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, "#0a1128"); sky.addColorStop(1, "#27386a");

  const motion = !reducedMotion();
  let run, mode, phase, popup, flakes = [], dust = [], raf = 0, last = 0, acc = 0, dead = false, record = false, shown = "";

  function reset() {
    run = createRun(); mode = "ready"; phase = 0; popup = null; dust = []; record = false; again.hidden = true;
    flakes = Array.from({ length: motion ? 30 : 0 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.4 }));
    say("Klepni = skok, podrž = vyšší skok");
    last = performance.now(); acc = 0;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }
  const say = (t) => { if (t !== shown) { shown = t; hud.textContent = t; } };
  const pop = (text) => (popup = { text, t: 1.4 });

  function press() {
    if (mode === "ready") { mode = "run"; last = performance.now(); say(""); return; }
    if (mode === "run" && run.press()) tone(300, { dur: 0.12, slide: 260, vol: 0.07 });
  }
  const down = (e) => { e.preventDefault(); press(); };
  const up = () => run.release();
  const kd = (e) => { if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); if (!e.repeat) press(); } };
  const ku = (e) => { if (e.code === "Space" || e.key === "ArrowUp") up(); };
  c.addEventListener("pointerdown", down);
  c.addEventListener("contextmenu", (e) => e.preventDefault()); // long press must not open a menu
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("keydown", kd);
  window.addEventListener("keyup", ku);
  again.addEventListener("click", reset);

  function handle(events) {
    const s = run.state;
    for (const ev of events) {
      if (ev === "hit") { tone(150, { type: "triangle", dur: 0.25, slide: -80, vol: 0.16 }); pop("Au!"); }
      else if (ev === "ginger") tone(1000 + s.ginger * 20, { dur: 0.14, vol: 0.08 });
      else if (ev === "roll") { chime([784, 1047, 1319]); pop("Houska se sýrem!"); }
      else if (ev === "land" && motion) for (let i = 0; i < 5; i++) dust.push({ x: DEER_X - 10 + i * 5, y: GROUND, vx: -40 - Math.random() * 60, vy: -Math.random() * 40, t: 0.35 });
      else if (ev === "won") finish();
    }
  }
  function finish() {
    mode = "won";
    record = saveBest("jump", Math.round(run.state.time * 100) / 100);
    chime();
    say("V cíli!");
    again.hidden = false;
    ctx.done();
  }

  function frame(t) {
    if (dead || !c.isConnected) return;
    const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t;
    if (mode === "run") {
      acc += dt;
      while (acc >= 1 / 120 && mode === "run") { acc -= 1 / 120; handle(run.step(1 / 120)); }
      if (!run.state.y) phase += dt * run.speed() * 0.085;
    }
    for (const f of flakes) { f.y += (14 + f.r * 12) * dt; f.x -= (mode === "run" ? 40 : 6) * dt * f.r; if (f.y > H) f.y = -2; if (f.x < 0) f.x += W; }
    for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }
    dust = dust.filter((p) => p.t > 0);
    if (popup && (popup.t -= dt) <= 0) popup = null;
    draw();
    raf = requestAnimationFrame(frame);
  }

  function draw() {
    const s = run.state, d = s.dist;
    drawScenery(g, d, sky);

    // snowy track
    g.fillStyle = "#e8eef8"; g.fillRect(0, GROUND, W, H - GROUND);
    g.fillStyle = "#d3ddf0";
    for (let i = 0; i < 12; i++) ellipse(g, ((i * 83 - d) % 460 + 460) % 460 - 40, GROUND + 12 + (i * 17) % 28, 9, 2, "#cfdaee");

    // distance boards every 100 m
    for (let m = 100; m < METRES; m += 100) {
      const x = m * PX_PER_M - d + DEER_X;
      if (x < -30 || x > W + 30) continue;
      g.fillStyle = "#6d4326"; g.fillRect(x - 1.5, GROUND - 30, 3, 30);
      g.fillStyle = "#c9976a"; g.fillRect(x - 17, GROUND - 42, 34, 15);
      g.fillStyle = "#2c1c12"; g.font = "700 9px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(m + " m", x, GROUND - 34);
    }
    const fx = GOAL - d + DEER_X + 14;
    if (fx < W + 60) { // finish gate
      g.fillStyle = "#c0392b"; g.fillRect(fx - 2, GROUND - 82, 4, 82); g.fillRect(fx + 38, GROUND - 82, 4, 82);
      g.fillStyle = "#f2b84b"; g.fillRect(fx - 8, GROUND - 94, 56, 17);
      g.fillStyle = "#1a1405"; g.font = "700 11px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CÍL", fx + 20, GROUND - 85);
    }

    for (const o of s.obstacles) {
      const x = o.x - d + DEER_X;
      if (x > -60 && x < W + 60) drawObstacle(g, o, x);
    }
    for (const o of s.hanging) {
      const x = o.x - d + DEER_X;
      if (x > -60 && x < W + 60) drawIcicles(g, o, x);
    }
    for (const t of s.treats) {
      const x = t.x - d + DEER_X;
      if (!t.got && x > -30 && x < W + 30) drawTreat(g, t, x, GROUND - t.y + (motion ? Math.sin(s.time * 4 + t.x) * 2 : 0));
    }

    ellipse(g, DEER_X, GROUND + 3, Math.max(8, 20 - s.y * 0.1), 3, "rgba(40,60,110,.25)");
    if (!(s.inv > 0 && Math.floor(s.inv * 12) % 2)) drawDeer(g, DEER_X, GROUND - s.y, mode === "ready" ? 1.2 : phase, s.y > 0);
    for (const p of dust) ellipse(g, p.x, p.y, 2.5, 2.5, `rgba(190,205,235,${p.t * 2.5})`);
    for (const f of flakes) ellipse(g, f.x, f.y, f.r, f.r, "rgba(255,255,255,.55)");

    // top bar: progress, distance, clock, gingerbread
    g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(12, 10, W - 24, 4);
    g.fillStyle = "#f2b84b"; g.fillRect(12, 10, (W - 24) * (d / GOAL), 4);
    g.font = "600 12px system-ui, sans-serif"; g.textBaseline = "top"; g.fillStyle = "#e9e6dc";
    g.textAlign = "left"; g.fillText(`${Math.floor(d / PX_PER_M)} / ${METRES} m`, 12, 20);
    g.textAlign = "center"; g.fillText(seconds(s.time), W / 2, 20);
    g.textAlign = "right"; g.fillText(`perníčky ${s.ginger}`, W - 12, 20);

    g.textAlign = "center"; g.textBaseline = "middle";
    if (popup && mode === "run") {
      g.globalAlpha = Math.min(1, popup.t * 2); g.fillStyle = "#f2b84b"; g.font = "600 17px Georgia, serif";
      g.fillText(popup.text, W / 2, 62); g.globalAlpha = 1;
    }
    if (mode === "ready") {
      g.fillStyle = "rgba(8,12,24,.62)"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#e9e6dc"; g.font = "600 24px Georgia, serif"; g.fillText("Klepni pro start", W / 2, 96);
      g.font = "13px system-ui, sans-serif"; g.fillStyle = "#b8c2d8";
      g.fillText("Sněhuláka přeskočíš jen s podržením.", W / 2, 122);
      g.fillText("Pod rampouchy neskákej.", W / 2, 140);
      const best = getBest("jump");
      if (best != null) g.fillText("Tvůj rekord: " + seconds(best), W / 2, 166);
    } else if (mode === "won") {
      g.fillStyle = "rgba(8,12,24,.72)"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#f2b84b"; g.font = "600 34px Georgia, serif"; g.fillText(seconds(s.time), W / 2, 72);
      g.fillStyle = "#e9e6dc"; g.font = "14px system-ui, sans-serif";
      g.fillText(record ? "Nový rekord!" : "Rekord: " + seconds(getBest("jump") ?? s.time), W / 2, 104);
      const total = s.treats.filter((t) => t.kind === "ginger").length;
      g.fillText(`Nárazy: ${s.hits}   •   Perníčky: ${s.ginger} / ${total}`, W / 2, 128);
      if (s.roll) g.fillText("A jedna houska se sýrem.", W / 2, 150);
      g.font = "italic 13px Georgia, serif"; g.fillStyle = "#b8c2d8";
      g.fillText(s.time < TARGET ? "Pod 57.29. To číslo ti něco říká?" : "Zkus se dostat pod 57.29.", W / 2, 178);
    }
  }

  reset();
  return () => {
    dead = true; cancelAnimationFrame(raf);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    window.removeEventListener("keydown", kd);
    window.removeEventListener("keyup", ku);
  };
}
