import { reducedMotion } from "./util.js";

// One-shot confetti burst on a canvas that covers `host`. Removes itself when finished.
const COLORS = ["#f2b84b", "#e4572e", "#76b041", "#3b8ea5", "#c77dff", "#f4f7fb"];

export function confetti(host) {
  if (reducedMotion()) return;
  const c = document.createElement("canvas");
  c.className = "confetti";
  const w = host.clientWidth, h = host.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr;
  host.append(c);
  const g = c.getContext("2d");
  g.scale(dpr, dpr);

  const originY = Math.min(h * 0.45, 320);
  const bits = Array.from({ length: 90 }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const s = 260 + Math.random() * 380;
    return {
      x: w / 2, y: originY, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 14,
      w: 5 + Math.random() * 5, h: 3 + Math.random() * 4,
      col: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  });

  let last = performance.now(), age = 0;
  (function frame(t) {
    if (!c.isConnected) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t; age += dt;
    g.clearRect(0, 0, w, h);
    for (const b of bits) {
      b.vy += 700 * dt; b.vx *= 1 - 0.9 * dt; b.vy *= 1 - 0.5 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, 2.6 - age));
      g.translate(b.x, b.y); g.rotate(b.r);
      g.fillStyle = b.col; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      g.restore();
    }
    if (age < 2.6) requestAnimationFrame(frame); else c.remove();
  })(last);
}
