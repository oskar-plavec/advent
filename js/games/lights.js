import { el } from "../util.js";
import { s, drawTree, TREE_VIEWBOX } from "../tree.js";

// Simon-style: watch the bulbs, repeat the order. A mistake just replays the sequence.
const COLORS = ["#e4572e", "#f2b84b", "#76b041", "#3b8ea5", "#c77dff"];
// bulb centres in tree coordinates (see js/tree.js)
const POS = [[160, 118], [124, 176], [196, 176], [108, 236], [212, 236]];
const START = 2, END = 6;

export function start(box, ctx) {
  const hud = el("p", "hud");
  const tree = el("div", "tree");
  const svg = s("svg", { viewBox: TREE_VIEWBOX, class: "tree-svg", "aria-hidden": "true" });
  drawTree(svg);
  tree.append(svg);
  box.append(hud, tree);

  // bulbs are HTML buttons laid over the SVG tree (1 unit of the viewBox = 1px)
  const bulbs = [];
  POS.forEach(([x, y], i) => {
    const b = el("button", "bulb"); b.type = "button"; b.style.setProperty("--c", COLORS[i]);
    b.style.left = `${((x - 30) / 260) * 100}%`; b.style.top = `${((y - 14) / 296) * 100}%`; // centre of the bulb
    b.setAttribute("aria-label", "žárovka " + (i + 1));
    b.addEventListener("click", () => press(i));
    bulbs[i] = b; tree.append(b);
  });

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const flash = (i, ms = 380) => { bulbs[i].classList.add("on"); later(() => bulbs[i].classList.remove("on"), ms); };

  // big centred cue so it's always clear what phase we're in
  const msg = el("div", "tree-msg");
  tree.append(msg);
  function say(text, ms = 700) {
    msg.textContent = text;
    msg.classList.remove("show"); void msg.offsetWidth; msg.classList.add("show");
    later(() => msg.classList.remove("show"), ms);
  }
  function allOn(ms = 600) {
    bulbs.forEach((b) => b.classList.add("on"));
    later(() => bulbs.forEach((b) => b.classList.remove("on")), ms);
  }

  let seq = [], pos = 0, accepting = false, len = START;
  const fresh = () => { seq = Array.from({ length: len }, () => Math.floor(Math.random() * COLORS.length)); };

  // first = full 3-2-1 countdown; later rounds only get a short cue
  function show(first) {
    accepting = false; pos = 0;
    hud.textContent = `Kolo ${len - START + 1} / ${END - START + 1}`;
    let t = 200;
    if (first) {
      hud.textContent = "Připrav se…";
      ["3", "2", "1"].forEach((n, k) => later(() => say(n, 650), 300 + k * 800));
      t = 300 + 3 * 800;
    }
    later(() => { say("Sleduj!", 900); allOn(700); }, t);
    t += 1200;
    seq.forEach((v, i) => later(() => flash(v), t + i * 650));
    t += seq.length * 650 + 150;
    later(() => { accepting = true; say("Teď ty!", 900); hud.textContent = "Zopakuj pořadí"; }, t);
  }
  function press(i) {
    if (!accepting) return;
    flash(i, 220);
    if (i !== seq[pos]) {
      accepting = false; hud.textContent = "Ups, ještě jednou";
      later(() => show(false), 900); return;
    }
    if (++pos === seq.length) {
      accepting = false;
      if (len >= END) { later(() => { tree.classList.add("lit"); hud.textContent = ""; ctx.done(); }, 400); return; }
      len++; fresh(); later(() => show(false), 800);
    }
  }
  fresh(); show(true);
  return () => { timers.forEach(clearTimeout); timers.clear(); accepting = false; };
}
