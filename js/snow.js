// Quiet canvas snowfall. Does nothing if the user prefers reduced motion.
import { reducedMotion } from "./util.js";

export function startSnow(canvas) {
  const reduce = reducedMotion();
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, flakes = [], burstUntil = 0, last = performance.now();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, (w * h) / 14000));
    flakes = Array.from({ length: n }, () => make(true));
  }
  function make(anywhere) {
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.8 + Math.random() * 2.2,
      v: 12 + Math.random() * 28,
      drift: Math.random() * Math.PI * 2,
    };
  }
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    const boost = t < burstUntil ? 4 : 1;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (const f of flakes) {
      f.y += f.v * boost * dt;
      f.drift += dt * 0.8;
      f.x += Math.sin(f.drift) * 12 * dt;
      if (f.y > h + 5) Object.assign(f, make(false));
      ctx.globalAlpha = 0.25 + f.r / 4;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  if (reduce) return { burst() {} };
  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(frame);
  return { burst(ms = 4000) { burstUntil = performance.now() + ms; } };
}
