import { el } from "../util.js";

// Drag the parts onto the dashed outlines.
const NS = "http://www.w3.org/2000/svg";
const s = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.append(n);
  return n;
};
const SNOW = { fill: "#f4f7fb", stroke: "#b8c4d6", "stroke-width": 1.5 };

// shape builders: centred on their own origin, drawn at full scale
const SHAPES = {
  bottom: (g) => s("circle", { r: 52, ...SNOW }, g),
  middle: (g) => s("circle", { r: 40, ...SNOW }, g),
  head: (g) => s("circle", { r: 30, ...SNOW }, g),
  eyes: (g) => { s("circle", { cx: -10, r: 3.5, fill: "#222" }, g); s("circle", { cx: 10, r: 3.5, fill: "#222" }, g); },
  nose: (g) => s("polygon", { points: "0,-4 30,0 0,4", fill: "#f28c28" }, g),
  hat: (g) => {
    s("rect", { x: -34, y: -4, width: 68, height: 8, rx: 3, fill: "#23232b" }, g);
    s("rect", { x: -20, y: -34, width: 40, height: 31, rx: 3, fill: "#23232b" }, g);
    s("rect", { x: -20, y: -12, width: 40, height: 7, fill: "#f2b84b" }, g);
  },
  scarf: (g) => s("rect", { x: -34, y: -7, width: 68, height: 14, rx: 6, fill: "#d0453a" }, g),
  buttons: (g) => [-22, 0, 22].forEach((y) => s("circle", { cy: y, r: 4, fill: "#23232b" }, g)),
};
// id, target position on stage, tray scale, tray slot. Order = z-order.
const PARTS = [
  { id: "bottom", tx: 160, ty: 250, ts: 0.42 },
  { id: "middle", tx: 160, ty: 168, ts: 0.5 },
  { id: "head", tx: 160, ty: 104, ts: 0.62 },
  { id: "scarf", tx: 160, ty: 134, ts: 0.8 },
  { id: "eyes", tx: 160, ty: 96, ts: 1.1, hit: [0, 0, 20] },
  { id: "nose", tx: 160, ty: 106, ts: 0.9, hit: [15, 0, 20] },
  { id: "hat", tx: 160, ty: 70, ts: 0.8 },
  { id: "buttons", tx: 160, ty: 168, ts: 1, hit: [0, 0, 30] },
];
const SLOTS = [[50, 350], [125, 350], [200, 350], [275, 350], [50, 410], [125, 410], [200, 410], [275, 410]];


// Night-time winter backdrop behind the snowman. Purely decorative.
function scene(svg) {
  const defs = s("defs", {}, svg);
  const sky = s("linearGradient", { id: "sm-sky", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  s("stop", { offset: "0", "stop-color": "#070b1c" }, sky);
  s("stop", { offset: "0.7", "stop-color": "#1b2a55" }, sky);
  s("stop", { offset: "1", "stop-color": "#2d4177" }, sky);
  const glow = s("radialGradient", { id: "sm-moon" }, defs);
  s("stop", { offset: "0", "stop-color": "#fff6d6", "stop-opacity": ".55" }, glow);
  s("stop", { offset: "1", "stop-color": "#fff6d6", "stop-opacity": "0" }, glow);

  s("rect", { x: 0, y: 0, width: 320, height: 450, fill: "url(#sm-sky)" }, svg);
  // stars
  for (const [x, y, r] of [[22,24,1.2],[60,70,1],[98,30,1.4],[140,58,1],[190,22,1.2],[225,76,1],[300,34,1.2],[40,120,1],[285,110,1],[120,110,0.9],[205,130,0.9],[170,40,0.8]]) {
    s("circle", { cx: x, cy: y, r, fill: "#fff", opacity: 0.8 }, svg);
  }
  // moon
  s("circle", { cx: 262, cy: 62, r: 46, fill: "url(#sm-moon)" }, svg);
  s("circle", { cx: 262, cy: 62, r: 18, fill: "#fbf3d5" }, svg);
  s("circle", { cx: 255, cy: 57, r: 3.2, fill: "#e6dcb6" }, svg);
  s("circle", { cx: 270, cy: 68, r: 2.4, fill: "#e6dcb6" }, svg);
  // far hills
  s("path", { d: "M0 250 Q70 200 150 240 T320 225 V300 H0Z", fill: "#1f2f5c" }, svg);
  // pines
  const pine = (x, y, k) => {
    const g = s("g", { transform: `translate(${x} ${y}) scale(${k})` }, svg);
    s("rect", { x: -3, y: 0, width: 6, height: 14, fill: "#0f1a33" }, g);
    [[-20, 0, 20, 0, -30], [-16, -18, 16, -18, -48], [-11, -36, 11, -36, -64]].forEach(([x1, y1, x2, y2, top]) => {
      s("polygon", { points: `${x1},${y1} 0,${top} ${x2},${y2}`, fill: "#12263f" }, g);
      s("polygon", { points: `${x1 * 0.55},${y1 - 8} 0,${top} ${x2 * 0.55},${y2 - 8}`, fill: "#e8eef8", opacity: 0.85 }, g);
    });
  };
  pine(34, 262, 1); pine(70, 270, 0.7); pine(292, 258, 1.1); pine(255, 272, 0.65);
  // snowy ground
  s("path", { d: "M0 284 Q90 268 170 282 T320 276 V318 H0Z", fill: "#c3d1e8" }, svg);
  s("path", { d: "M0 296 Q100 284 200 296 T320 292 V318 H0Z", fill: "#dfe8f5" }, svg);
  // falling snow
  for (const [x, y] of [[20,90],[75,160],[130,210],[180,100],[245,170],[300,210],[110,60],[210,40],[50,230],[265,240]]) {
    s("circle", { cx: x, cy: y, r: 1.6, fill: "#fff", opacity: 0.6 }, svg);
  }
  // tray
  s("rect", { x: 0, y: 318, width: 320, height: 132, fill: "#121a2f" }, svg);
  s("line", { x1: 0, y1: 318, x2: 320, y2: 318, stroke: "#2a3858", "stroke-width": 2 }, svg);
}

export function start(box, ctx) {
  const hud = el("p", "hud");
  const svg = s("svg", { viewBox: "0 0 320 450", class: "sm" });
  box.append(hud, svg);
  scene(svg);

  let placed = 0;
  const setHud = () => { hud.textContent = `Dílky: ${placed} / ${PARTS.length}`; };
  setHud();

  // ghosts
  PARTS.forEach((p) => {
    const gh = s("g", { class: "ghost", transform: `translate(${p.tx} ${p.ty})` }, svg);
    SHAPES[p.id](gh);
  });

  const nodes = PARTS.map((p, i) => {
    const g = s("g", { class: "part" }, svg);
    if (p.hit) s("circle", { cx: p.hit[0], cy: p.hit[1], r: p.hit[2], fill: "transparent" }, g); // easier to grab small parts
    SHAPES[p.id](g);
    p.home = SLOTS[i]; p.node = g; p.done = false;
    place(p, p.home[0], p.home[1], p.ts);
    return g;
  });

  function place(p, x, y, sc) { p.node.setAttribute("transform", `translate(${x} ${y}) scale(${sc})`); }
  function toSvg(e) {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  function restack() { PARTS.forEach((p) => svg.append(p.node)); }

  PARTS.forEach((p) => {
    p.node.addEventListener("pointerdown", (e) => {
      if (p.done) return;
      e.preventDefault();
      svg.append(p.node); // bring to front first: re-parenting would drop pointer capture
      try { p.node.setPointerCapture(e.pointerId); } catch {} // keeps the drag even if the finger leaves the part
      p.node.classList.add("drag");
      const pos = toSvg(e);
      place(p, pos.x, pos.y, 1);
      const mv = (ev) => { const q = toSvg(ev); place(p, q.x, q.y, 1); };
      const up = (ev) => {
        p.node.removeEventListener("pointermove", mv);
        p.node.removeEventListener("pointerup", up);
        p.node.removeEventListener("pointercancel", up);
        p.node.classList.remove("drag");
        const q = toSvg(ev);
        if (Math.hypot(q.x - p.tx, q.y - p.ty) < 38) {
          place(p, p.tx, p.ty, 1); p.done = true; p.node.style.cursor = "default"; p.node.style.pointerEvents = "none";
          restack(); placed++; setHud();
          if (placed === PARTS.length) ctx.done();
        } else place(p, p.home[0], p.home[1], p.ts);
      };
      p.node.addEventListener("pointermove", mv);
      p.node.addEventListener("pointerup", up);
      p.node.addEventListener("pointercancel", up);
    });
  });
}
