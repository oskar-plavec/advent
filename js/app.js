import { CONFIG, DAYS } from "./content.js";
import { startSnow } from "./snow.js";
import { el } from "./util.js";
import { confetti } from "./confetti.js";
import { createMusic } from "./music.js";

// never returns null: if an element is missing (old cached HTML + new JS or vice versa) the page still works
const $ = (id) => document.getElementById(id) || document.createElement("div");

/* ---------- date / unlock logic ---------- */
// ?day=N  -> pretend today is December N (preview)
// ?all=1  -> unlock everything (preview)
const params = new URLSearchParams(location.search);
if (params.has("motion")) document.documentElement.classList.add("force-motion"); // preview animations even if the OS says reduce motion
// ?day=N / ?all=1 always work on your own computer; on the hosted site they only work if allowPreview is true
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const preview = CONFIG.allowPreview !== false || isLocal;
const fakeDay = preview ? parseInt(params.get("day"), 10) : NaN;
const unlockAll = preview && params.has("all");

function today() {
  return fakeDay ? new Date(CONFIG.year, 11, fakeDay, 12) : new Date();
}
function isUnlocked(n) {
  return unlockAll || today() >= new Date(CONFIG.year, 11, n);
}
function todayNumber() {
  const t = today();
  return t.getFullYear() === CONFIG.year && t.getMonth() === 11 ? t.getDate() : null;
}

/* ---------- persistent state ---------- */
const KEY = "ana-advent-v1";
const state = (() => {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
})();
if (typeof state.opened !== "object" || !state.opened) state.opened = {};
if (typeof state.redeemed !== "object" || !state.redeemed) state.redeemed = {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

/* ---------- layout ---------- */
// fixed, irregular order so the grid doesn't read 1,2,3...
const ORDER = [14,3,21,8,17,1,24,10,5,19,12,7,22,2,16,9,23,4,13,20,6,18,11,15];
const MONTH = "prosince";

const snow = startSnow($("snow"));
const grid = $("grid"), card = $("card"), toastEl = $("toast");

$("eyebrow").textContent = CONFIG.eyebrow;
$("title").textContent = CONFIG.title;
document.title = CONFIG.title;

function renderGrid() {
  grid.textContent = "";
  const tn = todayNumber();
  for (const n of ORDER) {
    const li = el("li");
    const b = el("button", "door");
    b.type = "button";
    b.dataset.day = n;
    const locked = !isUnlocked(n);
    const opened = !!state.opened[n];
    if (locked) b.classList.add("locked");
    else if (opened) b.classList.add("opened");
    else if (n === tn) b.classList.add("today");
    else b.classList.add("missed");
    b.append(el("span", "num", String(n)));
    b.setAttribute("aria-label", `${n}. ${MONTH}` + (locked ? ", zamčeno" : opened ? ", otevřeno" : ""));
    b.addEventListener("click", () => onDoor(n, b));
    li.append(b);
    grid.append(li);
  }
}

let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
}

function onDoor(n, btn) {
  if (!isUnlocked(n)) {
    btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake");
    toast(`Ještě ne. Tohle se otevře ${n}. ${MONTH}.`);
    return;
  }
  openDay(n);
}

/* ---------- card rendering ---------- */
let cleanup = null;

function paragraphs(text, cls) {
  const wrap = el("div", cls);
  String(text || "").split(/\n\n+/).forEach((p) => {
    const para = el("p");
    p.split("\n").forEach((line, i) => { if (i) para.append(el("br")); para.append(document.createTextNode(line)); });
    wrap.append(para);
  });
  return wrap;
}

const renderers = {
  quote(d, body) {
    body.append(paragraphs(d.text, "quote"));
    if (d.sign) body.append(el("p", "sign", "— " + d.sign));
  },
  photo(d, body) {
    const fig = el("figure", "photo");
    const img = new Image();
    img.alt = d.title || "";
    img.src = d.image || "";
    const ph = el("div", "photo-ph", "Sem přijde fotka\n" + (d.image || ""));
    img.onerror = () => img.replaceWith(ph);
    fig.append(d.image ? img : ph);
    if (d.text) fig.append(el("figcaption", null, d.text));
    body.append(fig);
  },
  coupon(d, body, n) {
    const t = el("div", "coupon");
    t.append(el("p", "coupon-label", "Kupón"), el("p", "coupon-title", d.title), el("p", "coupon-text", d.text));
    const btn = el("button", "btn");
    btn.type = "button";
    const sync = () => {
      const used = !!state.redeemed[n];
      btn.textContent = used ? "Uplatněno ✓" : "Uplatnit";
      btn.disabled = used;
      t.classList.toggle("used", used);
    };
    btn.addEventListener("click", () => { state.redeemed[n] = true; save(); sync(); });
    sync();
    t.append(btn);
    body.append(t);
  },
  song(d, body) {
    body.append(paragraphs(d.text, "plain"));
    if (d.link?.url) {
      const a = el("a", "btn", d.link.label || "Otevřít");
      a.href = d.link.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      body.append(a);
    }
  },
  letter(d, body) {
    body.append(paragraphs(d.text, "letter"));
    if (d.sign) body.append(el("p", "sign", d.sign));
    if (d.questions?.length) { // volitelný kvíz na konci dopisu
      if (d.quizIntro) body.append(el("p", "plain game-intro", d.quizIntro));
      const box = el("div", "game");
      body.append(box);
      import("./games/quiz.js")
        .then((m) => { const c = m.start(box, { ...d, done() { confetti($("card").querySelector(".card-inner")); snow.burst(3000); } }); if (typeof c === "function") cleanup = c; })
        .catch((e) => { console.error(e); });
    }
  },
  game(d, body, n) {
    if (d.text) body.append(el("p", "plain game-intro", d.text));
    const box = el("div", "game");
    body.append(box);
    const after = el("div", "after");
    body.append(after);
    let finished = false;
    const ctx = {
      ...d,
      // done(false) = game over without a win: no confetti
      done(won = true) {
        if (finished) return;
        finished = true;
        const badge = el("div", "done-badge" + (won ? "" : " plain-end"));
        if (won) {
          badge.innerHTML = '<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23" fill="none"/><path d="M15 27l8 8 14-16" fill="none"/></svg>';
        }
        badge.append(el("span", null, won ? "Hotovo!" : "Konec hry"));
        after.append(badge);
        after.classList.add("show");
        if (won) { confetti($("card").querySelector(".card-inner")); snow.burst(3000); }
        setTimeout(() => after.scrollIntoView({ behavior: "smooth", block: "nearest" }), 150);
        state.opened[n] = true; save(); renderGrid();
      },
    };
    import(`./games/${d.game}.js`)
      .then((m) => { const c = m.start(box, ctx); if (typeof c === "function") cleanup = c; })
      .catch((e) => { console.error(e); box.append(el("p", "plain", "Tuhle hru se nepodařilo načíst.")); });
  },
};

function openDay(n) {
  const d = DAYS[n];
  if (!d) return;
  closeCleanup();
  $("card-date").textContent = `${n}. ${MONTH}`;
  $("card-title").textContent = d.title || "";
  const body = $("card-body");
  body.textContent = "";
  body.dataset.type = d.type;
  (renderers[d.type] || renderers.quote)(d, body, n);
  if (d.type !== "game") { state.opened[n] = true; save(); renderGrid(); }
  if (n === 24) snow.burst(6000);
  card.showModal();
  card.focus(); // keep Space/Enter from hitting the close button during games
  card.scrollTop = 0;
}

function closeCleanup() { if (cleanup) { try { cleanup(); } catch {} cleanup = null; } }
function resetCard() { closeCleanup(); $("card-body").textContent = ""; }
function closeCard() { card.close(); resetCard(); } // X button / backdrop: clean up right away
card.addEventListener("close", () => {
  if (card.open) return; // a late close event (e.g. Esc key) must not wipe a card that was opened again meanwhile
  resetCard();
});
$("close").addEventListener("click", closeCard);
let downOnBackdrop = false;
card.addEventListener("pointerdown", (e) => { downOnBackdrop = e.target === card; });
card.addEventListener("click", (e) => { if (e.target === card && downOnBackdrop) closeCard(); }); // backdrop click (only if the press also started there)

renderGrid();
// keep "today" fresh if the page stays open past midnight
setInterval(() => { if (!card.open) renderGrid(); }, 60000);

/* ---------- background music ---------- */
// Browsers block sound until the user taps something, so music starts from the button.
// If she turned it on last time, it starts again at her first tap anywhere on the page.
const musicBtn = $("music");
try {
if (CONFIG.music === false) {
  musicBtn.hidden = true;
} else {
  const MUSIC_KEY = "ana-advent-music";
  const music = createMusic({ file: CONFIG.musicFile });
  let pref = null;
  try { pref = localStorage.getItem(MUSIC_KEY); } catch {}
  let on = pref === "on";
  const renderMusic = () => {
    musicBtn.classList.toggle("on", on);
    musicBtn.classList.toggle("hint", pref === null);
    musicBtn.setAttribute("aria-pressed", String(on));
  };
  const setPref = (v) => { pref = v; try { localStorage.setItem(MUSIC_KEY, v); } catch {} };
  musicBtn.addEventListener("click", () => {
    on = !on;
    setPref(on ? "on" : "off");
    on ? music.start() : music.stop();
    renderMusic();
  });
  if (on) {
    const resume = () => { if (on) music.start(); };
    document.addEventListener("pointerdown", resume, { once: true, capture: true });
    document.addEventListener("keydown", resume, { once: true, capture: true });
  }
  renderMusic();

  // Secret: tap the music note 4 times quickly (each tap within 0.5 s of the last) to wipe saved progress.
  const taps = [];
  musicBtn.addEventListener("click", () => {
    taps.push(Date.now());
    if (taps.length > 4) taps.shift();
    if (taps.length === 4 && taps.every((t, i) => i === 0 || t - taps[i - 1] < 500)) {
      taps.length = 0;
      state.opened = {}; state.redeemed = {};
      try { localStorage.removeItem("ana-advent-best"); } catch {} // game records too
      save(); renderGrid();
      toast("Postup vymazán.");
    }
  });
}
} catch (e) { console.error("music setup failed", e); }

