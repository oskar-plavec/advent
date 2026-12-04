import { el, shuffle } from "../util.js";
import { s, drawTree, TREE_VIEWBOX } from "../tree.js";

// Memory game: a decorated tree is shown for a few seconds, then hidden.
// Rebuild it from memory: tap a spot to cycle empty -> colours -> empty.
// Tree look and colours match the day-20 lights game.
const COLORS = ["#e4572e", "#f2b84b", "#76b041", "#3b8ea5"];
// 1 + 2 + 3 + 3 spots, all inside the triangle
const SPOTS = [[160, 120], [130, 170], [190, 170], [112, 225], [160, 225], [208, 225], [95, 260], [160, 260], [225, 260]];
const BAUBLES = 6;     // how many spots carry a bauble in the template
const SHOW_SECONDS = 6;
const PEEK_SECONDS = 3;
const PEEKS = 2;

function drawBall(parent, cls) {
  const g = s("g", { class: cls }, parent);
  const body = s("circle", { r: 13, class: "dc-body" }, g);
  s("rect", { x: -3, y: -17, width: 6, height: 5, fill: "#c9a24a", rx: 1 }, g);
  s("circle", { cx: -4, cy: -4, r: 3.2, fill: "#fff", opacity: 0.5 }, g);
  return { g, body };
}

export function start(box, ctx) {
  const hud = el("p", "hud");
  const svg = s("svg", { viewBox: TREE_VIEWBOX, class: "dc" });
  const row = el("div", "dc-row");
  const checkBtn = el("button", "btn ghost", "Zkontrolovat");
  const peekBtn = el("button", "btn ghost");
  checkBtn.type = peekBtn.type = "button";
  row.append(checkBtn, peekBtn);
  row.hidden = true;
  box.append(hud, svg, row);

  drawTree(svg);

  // template: BAUBLES random spots, random colours
  const template = SPOTS.map(() => -1);
  shuffle(SPOTS.map((_, i) => i)).slice(0, BAUBLES).forEach((i) => { template[i] = Math.floor(Math.random() * COLORS.length); });
  const mine = SPOTS.map(() => -1);

  const cells = SPOTS.map(([x, y], i) => {
    const g = s("g", { class: "dc-spot", transform: `translate(${x} ${y})`, role: "button", "aria-label": `Místo ${i + 1}` }, svg);
    s("circle", { r: 20, fill: "transparent" }, g); // larger tap target
    s("circle", { r: 13, class: "dc-ring" }, g);
    const user = drawBall(g, "dc-ball empty");
    const tpl = drawBall(g, "dc-tpl");
    if (template[i] >= 0) { tpl.body.setAttribute("fill", COLORS[template[i]]); } else tpl.g.style.display = "none";
    g.addEventListener("click", () => tap(i));
    return { g, user };
  });

  let phase = "show", peeksLeft = PEEKS, timer = 0;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  function paint(i) {
    const { g, user } = cells[i];
    const v = mine[i];
    user.g.classList.toggle("empty", v < 0);
    g.classList.toggle("filled", v >= 0);
    if (v >= 0) { user.body.setAttribute("fill", COLORS[v]); user.g.style.color = COLORS[v]; }
    user.g.classList.remove("pop"); void user.g.getBoundingClientRect(); if (v >= 0) user.g.classList.add("pop");
  }
  const same = () => mine.every((v, i) => v === template[i]);

  function tap(i) {
    if (phase !== "play") return;
    // cycle: empty -> colour 0..n-1 -> empty
    mine[i] = mine[i] + 1 >= COLORS.length ? -1 : mine[i] + 1;
    paint(i);
    cells.forEach((c) => c.g.classList.remove("bad"));
    if (same()) win();
  }

  // show the template for `seconds`, then hand control to the player
  function reveal(seconds, label) {
    phase = "show"; row.hidden = true;
    svg.classList.add("peek");
    let left = seconds;
    const tick = () => {
      if (left <= 0) return play();
      hud.textContent = `${label} ${left--}`;
      later(tick, 1000);
    };
    tick();
  }
  function play() {
    phase = "play";
    svg.classList.remove("peek");
    row.hidden = false;
    peekBtn.textContent = `Ukázat znovu (${peeksLeft})`;
    peekBtn.disabled = peeksLeft <= 0;
    hud.textContent = "Teď ty. Klepáním střídej barvy.";
  }
  function win() {
    phase = "won"; row.hidden = true;
    svg.classList.add("lit");
    hud.textContent = "Přesně tak!";
    ctx.done();
  }

  peekBtn.addEventListener("click", () => {
    if (phase !== "play" || peeksLeft <= 0) return;
    peeksLeft--;
    reveal(PEEK_SECONDS, "Dívej se…");
  });
  checkBtn.addEventListener("click", () => {
    if (phase !== "play") return;
    if (same()) return win();
    let wrong = 0;
    cells.forEach((c, i) => { const bad = mine[i] !== template[i]; c.g.classList.toggle("bad", bad); if (bad) wrong++; });
    hud.textContent = wrong === 1 ? "Jedno místo je špatně" : `Špatně: ${wrong}`;
    later(() => cells.forEach((c) => c.g.classList.remove("bad")), 1600);
  });

  reveal(SHOW_SECONDS, "Zapamatuj si stromek:");
  return () => { timers.forEach(clearTimeout); timers.clear(); phase = "won"; };
}
