// Shared Christmas tree drawing, used by day 1 (decorate) and day 20 (lights) so they match.
// Coordinate space: viewBox "30 14 260 296" (tree centred on x=160, base of foliage at y=280).
const NS = "http://www.w3.org/2000/svg";
export const TREE_VIEWBOX = "30 14 260 296";

export const s = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.append(n);
  return n;
};

let uid = 0;

// Draws the tree into `svg` and returns the star polygon (class "tree-star-poly").
export function drawTree(svg) {
  const id = `tr${++uid}`;
  const defs = s("defs", {}, svg);
  const leaf = s("linearGradient", { id: `${id}-leaf`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  s("stop", { offset: "0", "stop-color": "#1f7a4f" }, leaf);
  s("stop", { offset: "1", "stop-color": "#0d3b27" }, leaf);
  const bark = s("linearGradient", { id: `${id}-bark`, x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
  s("stop", { offset: "0", "stop-color": "#4a2f1b" }, bark);
  s("stop", { offset: "0.45", "stop-color": "#7a5232" }, bark);
  s("stop", { offset: "1", "stop-color": "#3d2616" }, bark);

  // ground shadow + trunk
  s("ellipse", { cx: 160, cy: 301, rx: 78, ry: 6, fill: "rgba(0,0,0,.35)" }, svg);
  s("rect", { x: 145, y: 270, width: 30, height: 30, rx: 3, fill: `url(#${id}-bark)` }, svg);
  s("rect", { x: 145, y: 270, width: 30, height: 6, fill: "rgba(0,0,0,.35)" }, svg); // shade under foliage

  // three foliage tiers, bottom first so upper tiers overlap the lower ones
  const tiers = [
    { top: 150, base: 280, half: 112 },
    { top: 95, base: 215, half: 82 },
    { top: 52, base: 148, half: 58 },
  ];
  tiers.forEach(({ top, base, half }) => {
    const pts = `160,${top} ${160 + half},${base} ${160 - half},${base}`;
    s("polygon", { points: pts, fill: `url(#${id}-leaf)`, stroke: "#0a2c1d", "stroke-width": 5, "stroke-linejoin": "round" }, svg);
    // soft highlight on the left half, shadow band along the bottom edge
    s("polygon", { points: `160,${top + 4} 160,${base - 3} ${160 - half + 5},${base - 3}`, fill: "#fff", opacity: 0.06 }, svg);
    s("rect", { x: 160 - half + 6, y: base - 9, width: half * 2 - 12, height: 5, rx: 2.5, fill: "#000", opacity: 0.14 }, svg);
  });

  // five-point star
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 7.5 : 17;
    const a = (-90 + k * 36) * (Math.PI / 180);
    pts.push(`${(160 + r * Math.cos(a)).toFixed(1)},${(38 + r * Math.sin(a)).toFixed(1)}`);
  }
  return s("polygon", { points: pts.join(" "), fill: "#f2b84b", stroke: "#c98f1f", "stroke-width": 1.2, "stroke-linejoin": "round", class: "tree-star-poly" }, svg);
}
