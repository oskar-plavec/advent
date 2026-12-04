import { el } from "../util.js";

// Find the one odd snowflake. 5 rounds; the difference gets subtler each round.
// Flakes are drawn as SVG so the odd one is a real shape difference, not a similar glyph.
const NS = "http://www.w3.org/2000/svg";
const BASE = { arms: 6, at: 0.55, len: 0.32 };
const ROUNDS = [
  { n: 4, odd: { ...BASE, arms: 8 } },               // 8 arms instead of 6
  { n: 5, odd: { ...BASE, len: 0 } },                // no side branches
  { n: 5, odd: { ...BASE, at: 0.3 } },               // branches closer to the centre
  { n: 6, odd: { ...BASE, len: 0.5 } },              // longer branches
  { n: 6, odd: { ...BASE, at: 0.72, len: 0.26 } },   // branches near the tips
];

function flake({ arms, at, len }) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "-50 -50 100 100");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "width:80%;height:80%;pointer-events:none";
  let d = "";
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * Math.PI * 2;
    const ux = Math.cos(a), uy = Math.sin(a), R = 42;
    d += `M0 0L${(ux * R).toFixed(1)} ${(uy * R).toFixed(1)}`;
    if (len > 0) {
      const bx = ux * R * at, by = uy * R * at, bl = R * len;
      for (const s of [-1, 1]) {
        const b = a + s * 0.85;
        d += `M${bx.toFixed(1)} ${by.toFixed(1)}l${(Math.cos(b) * bl).toFixed(1)} ${(Math.sin(b) * bl).toFixed(1)}`;
      }
    }
  }
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", d);
  p.setAttribute("stroke", "#dbe7ff"); p.setAttribute("stroke-width", "4");
  p.setAttribute("stroke-linecap", "round"); p.setAttribute("fill", "none");
  svg.append(p);
  svg.style.transform = `rotate(${Math.floor(Math.random() * 60)}deg)`; // random turn, symmetric so it's fair
  return svg;
}

export function start(box, ctx) {
  const hud = el("p", "hud");
  const grid = el("div", "sp");
  box.append(hud, grid);
  let round = 0;

  function play() {
    const { n, odd } = ROUNDS[round];
    hud.textContent = `Kolo ${round + 1} / ${ROUNDS.length}`;
    grid.textContent = "";
    grid.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    const target = Math.floor(Math.random() * n * n);
    for (let i = 0; i < n * n; i++) {
      const b = el("button", "sp-c");
      b.type = "button";
      b.append(flake(i === target ? odd : BASE));
      b.addEventListener("click", () => {
        if (i !== target) { b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); return; }
        b.classList.add("good");
        setTimeout(() => {
          if (++round >= ROUNDS.length) { hud.textContent = ""; grid.textContent = ""; ctx.done(); } else play();
        }, 400);
      });
      grid.append(b);
    }
  }
  play();
}
