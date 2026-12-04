import { el, clamp } from "../util.js";

// Catch 12 gifts with the basket. Coal costs one point; there is no way to lose.
export function start(box, ctx) {
  const W = 320, H = 400, GOAL = 12, BW = 64;
  const hud = el("p", "hud");
  const c = el("canvas", "game-canvas");
  c.width = W; c.height = H;
  box.append(hud, c);
  const g = c.getContext("2d");

  let x = W / 2, score = 0, items = [], spawn = 0, raf = 0, done = false;
  let last = performance.now();
  const keys = {};

  const move = (e) => {
    const r = c.getBoundingClientRect();
    x = clamp(((e.clientX - r.left) / r.width) * W, BW / 2, W - BW / 2);
  };
  c.addEventListener("pointermove", move);
  c.addEventListener("pointerdown", move);
  const kd = (e) => { keys[e.key] = true; };
  const ku = (e) => { keys[e.key] = false; };
  window.addEventListener("keydown", kd);
  window.addEventListener("keyup", ku);

  function setHud() { hud.textContent = `Dárky: ${score} / ${GOAL}`; }
  setHud();

  function frame(t) {
    if (!c.isConnected) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (keys.ArrowLeft) x = clamp(x - 260 * dt, BW / 2, W - BW / 2);
    if (keys.ArrowRight) x = clamp(x + 260 * dt, BW / 2, W - BW / 2);

    if (!done) {
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.55 + Math.random() * 0.35;
        items.push({ x: 20 + Math.random() * (W - 40), y: -20, v: 110 + Math.random() * 70, ice: Math.random() < 0.22, len: 30 + Math.random() * 14 });
      }
    }
    for (const it of items) it.y += it.v * dt;
    items = items.filter((it) => {
      const hit = it.y > H - 56 && it.y < H - 22 && Math.abs(it.x - x) < BW / 2 + 6;
      if (hit && !done) {
        if (it.ice) score = Math.max(0, score - 1); else score++;
        setHud();
        if (score >= GOAL) { done = true; ctx.done(); }
        return false;
      }
      return it.y < H + 30;
    });

    g.clearRect(0, 0, W, H);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const it of items) {
      if (it.ice) {
        // icicle: wide at the top, sharp tip pointing down
        const hw = 7, top = it.y - it.len / 2, tip = it.y + it.len / 2;
        const grad = g.createLinearGradient(0, top, 0, tip);
        grad.addColorStop(0, "#f2f8ff"); grad.addColorStop(1, "#7fc4e8");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(it.x - hw, top);
        g.quadraticCurveTo(it.x - hw * 0.8, it.y, it.x, tip);
        g.quadraticCurveTo(it.x + hw * 0.8, it.y, it.x + hw, top);
        g.closePath(); g.fill();
        g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(it.x - hw * 0.35, top + 3); g.lineTo(it.x - hw * 0.1, tip - it.len * 0.35); g.stroke(); // shine
      } else { g.font = "28px serif"; g.fillText("🎁", it.x, it.y); }
    }
    g.font = "40px serif"; g.fillText("🧺", x, H - 34);
    if (done) {
      // end screen: freeze the scene under a dim overlay
      g.fillStyle = "rgba(8,12,24,.72)"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#f2b84b"; g.font = "600 38px Georgia, serif"; g.fillText("Máš to!", W / 2, H / 2 - 14);
      g.fillStyle = "#e9e6dc"; g.font = "18px system-ui, sans-serif"; g.fillText(`${GOAL} dárků v košíku`, W / 2, H / 2 + 26);
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf); done = true;
    window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku);
  };
}
