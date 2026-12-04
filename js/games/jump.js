import { el } from "../util.js";

// One-button runner. Tap/Space to start and to jump.
// Hitting a snowdrift only slows you down for a moment; there is no game over.
export function start(box, ctx) {
  const W = 320, H = 190, GROUND = 150, GOAL = 2600, DX = 56;
  const SPEED = 170, GRAV = 1500, JUMP_V = 540;
  const hud = el("p", "hud", "Klepni nebo mezerník = skok");
  const c = el("canvas", "game-canvas");
  c.width = W; c.height = H;
  box.append(hud, c);
  const g = c.getContext("2d");

  const obstacles = [];
  for (let p = 460; p < GOAL - 200; p += 240 + Math.random() * 160) {
    obstacles.push({ x: p, w: 24 + Math.random() * 10, h: 22 + Math.random() * 12, hit: false });
  }

  let mode = "ready"; // ready | run | won
  let dist = 0, y = 0, vy = 0, slow = 0, inv = 0, buffer = 0, raf = 0, last = performance.now();

  function press(e) {
    if (e) e.preventDefault();
    if (mode === "ready") { mode = "run"; hud.textContent = "Přeskoč závěje"; return; }
    if (mode !== "run") return;
    if (y === 0) { vy = JUMP_V; buffer = 0; } else buffer = 0.15; // remember a tap just before landing
  }
  c.addEventListener("pointerdown", press);
  const kd = (e) => { if (e.code === "Space" || e.key === "ArrowUp") press(e); };
  window.addEventListener("keydown", kd);

  function frame(t) {
    if (!c.isConnected) return;
    const dt = Math.min(0.033, (t - last) / 1000); last = t;

    if (mode === "run") {
      slow = Math.max(0, slow - dt);
      inv = Math.max(0, inv - dt);
      // stumble slows you down smoothly, then speed eases back in
      const speed = SPEED * (slow > 0 ? 0.35 : 1);
      dist += speed * dt;

      vy -= GRAV * dt; y += vy * dt;
      if (y <= 0) {
        y = 0; vy = 0;
        if (buffer > 0) { vy = JUMP_V; buffer = 0; }
      }
      buffer = Math.max(0, buffer - dt);

      for (const o of obstacles) {
        const left = o.x - dist + DX, right = left + o.w;
        // narrow, forgiving hitbox for the deer (x: DX+6..DX+22)
        if (!o.hit && right > DX + 6 && left < DX + 22 && y < o.h * 0.7) {
          o.hit = true; slow = 0.6; inv = 0.9;
        }
      }
      if (dist >= GOAL) { mode = "won"; hud.textContent = ""; ctx.done(); }
    }

    draw();
    if (mode === "won") return;
    raf = requestAnimationFrame(frame);
  }

  function draw() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 24; i++) g.fillRect((((i * 97) - dist * 0.1) % W + W) % W, (i * 37) % 90, 1.5, 1.5);
    g.fillStyle = "#16203a";
    for (let i = -1; i < 4; i++) {
      const hx = i * 140 - ((dist * 0.3) % 140);
      g.beginPath(); g.moveTo(hx, GROUND); g.quadraticCurveTo(hx + 70, 70, hx + 140, GROUND); g.fill();
    }
    g.fillStyle = "#e8eef8"; g.fillRect(0, GROUND, W, H - GROUND);

    for (const o of obstacles) {
      const sx = o.x - dist + DX;
      if (sx < -60 || sx > W + 60) continue;
      g.fillStyle = o.hit ? "#b9c4d6" : "#fff";
      g.beginPath(); g.moveTo(sx - 4, GROUND); g.quadraticCurveTo(sx + o.w / 2, GROUND - o.h * 1.6, sx + o.w + 4, GROUND); g.fill();
    }
    const fx = GOAL - dist + DX + 20;
    if (fx < W + 30) { g.fillStyle = "#f2b84b"; g.fillRect(fx, GROUND - 56, 3, 56); g.fillRect(fx, GROUND - 56, 24, 14); }

    if (!(inv > 0 && Math.floor(inv * 12) % 2)) {
      g.save(); g.translate(DX + 14, GROUND - y - 14); g.scale(-1, 1);
      g.font = "34px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🦌", 0, 0); g.restore();
    }

    g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(16, 12, W - 32, 5);
    g.fillStyle = "#f2b84b"; g.fillRect(16, 12, (W - 32) * Math.min(1, dist / GOAL), 5);

    g.textAlign = "center"; g.textBaseline = "middle";
    if (mode === "ready") {
      g.fillStyle = "rgba(8,12,24,.6)"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#e9e6dc"; g.font = "600 22px Georgia, serif"; g.fillText("Klepni pro start", W / 2, H / 2);
    } else if (mode === "won") {
      g.fillStyle = "rgba(8,12,24,.6)"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#f2b84b"; g.font = "600 28px Georgia, serif"; g.fillText("V cíli!", W / 2, H / 2);
    }
  }

  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); mode = "won"; window.removeEventListener("keydown", kd); };
}
