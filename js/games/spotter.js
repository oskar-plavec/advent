import { el } from "../util.js";
import { getBest, saveBest, tone, chime } from "./kit.js";

// Find the one odd snowflake. 8 rounds, bigger grids and subtler differences as it goes.
// The clock runs; a wrong tap costs 2 seconds. Nothing can be lost, so it always ends with a win.
// Flakes are SVG, so the odd one is a real shape difference. Every flake gets a random turn.
const NS = "http://www.w3.org/2000/svg";
const BASE = { arms: 6, at: 0.55, len: 0.32, ang: 0.85, hub: false };
const ROUNDS = [
  { n: 3, odd: { arms: 8 } },                  // 8 arms instead of 6
  { n: 4, odd: { len: 0 } },                   // no side branches
  { n: 4, odd: { at: 0.3 } },                  // branches close to the centre
  { n: 5, odd: { len: 0.5 } },                 // longer branches
  { n: 5, odd: { ang: 0.5 }, egg: true },      // branches at a different angle
  { n: 6, odd: { hub: true } },                // a tiny ring in the middle
  { n: 6, odd: { len: 0.4, at: 0.6 } },        // slightly longer, slightly further out
  { n: 7, odd: { at: 0.63, len: 0.37 } },      // very subtle
];
const PENALTY = 2, HINT_AFTER = 22;

function flake({ arms, at, len, ang, hub }, egg) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "-50 -50 100 100");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "width:80%;height:80%;pointer-events:none";
  const path = (d, width = 4, color = "#dbe7ff", fill = "none") => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d); p.setAttribute("stroke", color); p.setAttribute("stroke-width", width);
    p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); p.setAttribute("fill", fill);
    svg.append(p); return p;
  };
  let d = "";
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * Math.PI * 2, ux = Math.cos(a), uy = Math.sin(a), R = 42;
    d += `M0 0L${(ux * R).toFixed(1)} ${(uy * R).toFixed(1)}`;
    if (len > 0) {
      const bx = ux * R * at, by = uy * R * at, bl = R * len;
      for (const s of [-1, 1]) {
        const b = a + s * ang;
        d += `M${bx.toFixed(1)} ${by.toFixed(1)}l${(Math.cos(b) * bl).toFixed(1)} ${(Math.sin(b) * bl).toFixed(1)}`;
      }
    }
  }
  path(d);
  if (hub) path("M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0", 2.6);
  if (egg) { // a familiar summit with three discs, much too small to notice unless you look for it
    path("M-8 5L-2 -4L2 -4L8 5", 1.8, "#9fb0d8");
    path("M-3 -6h6M-2 -8.5h4", 1.6, "#9fb0d8");
  }
  svg.style.transform = `rotate(${Math.floor(Math.random() * 360)}deg)`;
  return svg;
}

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function start(box, ctx) {
  const hud = el("p", "hud");
  const grid = el("div", "sp");
  const note = el("p", "hud sp-note");
  const again = el("button", "btn ghost", "Zkusit znovu"); again.type = "button"; again.hidden = true;
  box.append(hud, grid, note, again);

  let round = 0, mistakes = 0, t0 = 0, penalty = 0, tick = 0, hintTimer = 0, locked = false, finishedOnce = false;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const elapsed = () => (performance.now() - t0) / 1000 + penalty;
  const label = () => `Kolo ${round + 1} / ${ROUNDS.length}  •  ${clock(elapsed())}`;

  function begin() {
    round = 0; mistakes = 0; penalty = 0; locked = false; again.hidden = true; note.textContent = "";
    t0 = performance.now();
    clearInterval(tick); tick = setInterval(() => { if (!locked) hud.textContent = label(); }, 500);
    play();
  }

  function play() {
    const { n, odd, egg } = ROUNDS[round];
    hud.textContent = label();
    grid.textContent = "";
    grid.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    const target = Math.floor(Math.random() * n * n);
    let eggCell = -1;
    if (egg) do { eggCell = Math.floor(Math.random() * n * n); } while (eggCell === target);
    const cells = [];
    for (let i = 0; i < n * n; i++) {
      const b = el("button", "sp-c"); b.type = "button";
      b.append(flake(i === target ? { ...BASE, ...odd } : BASE, i === eggCell));
      b.addEventListener("click", () => {
        if (locked) return;
        if (i === eggCell) { note.textContent = "Tohle není vločka, to je kopec. Hledej dál."; return; }
        if (i !== target) {
          mistakes++; penalty += PENALTY; tone(170, { type: "triangle", dur: 0.2, vol: 0.12 });
          note.textContent = `Ne tak úplně. +${PENALTY} s`;
          b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
          return;
        }
        locked = true; note.textContent = "";
        b.classList.add("good"); tone(700 + round * 70, { dur: 0.25, vol: 0.1 });
        clearTimeout(hintTimer);
        later(() => { if (++round >= ROUNDS.length) finish(); else { locked = false; play(); } }, 450);
      });
      cells.push(b); grid.append(b);
    }
    clearTimeout(hintTimer);
    hintTimer = later(() => cells[target].classList.add("hint"), HINT_AFTER * 1000); // stuck for a while: a soft glow
  }

  function finish() {
    clearInterval(tick);
    const time = Math.round(elapsed() * 10) / 10;
    const record = saveBest("spotter", time);
    grid.textContent = "";
    hud.textContent = "";
    const best = getBest("spotter");
    note.textContent = `Čas ${clock(time)}, chyb ${mistakes}.` + (record ? " Nový rekord!" : ` Rekord ${clock(best)}.`);
    chime();
    again.hidden = false;
    if (!finishedOnce) { finishedOnce = true; ctx.done(); }
  }

  again.addEventListener("click", begin);
  begin();
  return () => { clearInterval(tick); clearTimeout(hintTimer); timers.forEach(clearTimeout); timers.clear(); };
}
