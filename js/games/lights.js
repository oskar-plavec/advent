import { el } from "../util.js";
import { s, drawTree, TREE_VIEWBOX } from "../tree.js";
import { getBest, saveBest, tone, chime } from "./kit.js";

// Simon-style: watch the bulbs, repeat the order. The sequence grows by one each round and gets faster.
// A mistake just replays the same sequence; the number of mistakes is the score (fewer is better).
const COLORS = ["#e4572e", "#f2b84b", "#76b041", "#3b8ea5", "#c77dff", "#ff8fb1"];
const NOTES = [523, 587, 659, 784, 880, 1047];
// bulb centres in tree coordinates (see js/tree.js)
const POS = [[160, 118], [124, 176], [196, 176], [108, 236], [212, 236], [160, 236]];
const START = 3, END = 8;
const stepMs = (len) => Math.max(400, 660 - (len - START) * 45);
// the first bars of a very well-known song, played when she taps the star at the end (only with sound on)
const JINGLE = [[330, 0], [330, 0.28], [330, 0.56], [330, 1.0], [330, 1.28], [330, 1.56], [330, 2.0], [392, 2.28], [262, 2.56], [294, 2.84], [330, 3.12]];

export function start(box, ctx) {
  const hud = el("p", "hud");
  const tree = el("div", "tree");
  const svg = s("svg", { viewBox: TREE_VIEWBOX, class: "tree-svg", "aria-hidden": "true" });
  const star = drawTree(svg);
  tree.append(svg);
  const again = el("button", "btn ghost", "Zkusit znovu"); again.type = "button"; again.hidden = true;
  box.append(hud, tree, again);

  // bulbs are HTML buttons laid over the SVG tree (1 unit of the viewBox = 1px)
  const bulbs = [];
  POS.forEach(([x, y], i) => {
    const b = el("button", "bulb"); b.type = "button"; b.style.setProperty("--c", COLORS[i]);
    b.style.left = `${((x - 30) / 260) * 100}%`; b.style.top = `${((y - 14) / 296) * 100}%`; // centre of the bulb
    b.setAttribute("aria-label", "žárovka " + (i + 1));
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(i); });
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(i); } });
    bulbs[i] = b; tree.append(b);
  });

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const flash = (i, ms = 380, sound = true) => {
    bulbs[i].classList.add("on");
    if (sound) tone(NOTES[i], { dur: 0.45, vol: 0.09 });
    later(() => bulbs[i].classList.remove("on"), ms);
  };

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

  let seq = [], pos = 0, accepting = false, len = START, mistakes = 0, finished = false, finishedOnce = false;
  const extend = () => { while (seq.length < len) seq.push(Math.floor(Math.random() * COLORS.length)); };

  // first = full 3-2-1 countdown; later rounds only get a short cue
  function show(first) {
    accepting = false; pos = 0;
    const gap = stepMs(len);
    hud.textContent = `Kolo ${len - START + 1} / ${END - START + 1}`;
    let t = 200;
    if (first) {
      hud.textContent = "Připrav se…";
      ["3", "2", "1"].forEach((n, k) => later(() => say(n, 650), 300 + k * 800));
      t = 300 + 3 * 800;
    }
    later(() => { say("Sleduj!", 900); allOn(700); }, t);
    t += 1200;
    seq.forEach((v, i) => later(() => flash(v, gap * 0.6), t + i * gap));
    t += seq.length * gap + 150;
    later(() => { accepting = true; say("Teď ty!", 900); hud.textContent = `Zopakuj pořadí (${seq.length})`; }, t);
  }

  function press(i) {
    if (finished) return;
    if (!accepting) return;
    flash(i, 220);
    if (i !== seq[pos]) {
      accepting = false; mistakes++;
      tone(150, { type: "triangle", dur: 0.3, vol: 0.14 });
      hud.textContent = "Ups, ještě jednou";
      later(() => show(false), 900); return;
    }
    if (++pos === seq.length) {
      accepting = false;
      if (len >= END) { later(win, 450); return; }
      len++; extend(); later(() => show(false), 800);
    }
  }

  function win() {
    finished = true;
    tree.classList.add("lit", "finale");
    chime([523, 659, 784, 1047, 1319]);
    const record = saveBest("lights", mistakes);
    const best = getBest("lights");
    hud.textContent = `Stromek svítí. Chyb: ${mistakes}.` + (record ? " Nejlepší výsledek!" : ` Nejméně chyb: ${best}.`);
    again.hidden = false;
    if (!finishedOnce) { finishedOnce = true; ctx.done(); }
  }

  star.addEventListener("pointerdown", () => { if (finished) JINGLE.forEach(([f, d]) => tone(f, { delay: d, dur: 0.3, vol: 0.09, type: "triangle" })); });

  function begin() {
    timers.forEach(clearTimeout); timers.clear();
    finished = false; again.hidden = true; mistakes = 0; len = START; seq = []; extend();
    tree.classList.remove("lit", "finale");
    bulbs.forEach((b) => b.classList.remove("on"));
    show(true);
  }
  again.addEventListener("click", begin);
  begin();
  return () => { timers.forEach(clearTimeout); timers.clear(); accepting = false; finished = true; };
}
