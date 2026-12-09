import { el, reducedMotion } from "../util.js";
import { tone, chime } from "./kit.js";

// Word guessing (ctx.word, any length, default KAKAO). Diacritics are ignored. No dictionary check.
// Six tries. From the fourth row a hint button appears. After a failed game she can try again.
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
const ROWS = ["QWERTZUIOP", "ASDFGHJKL", "YXCVBNM"];
const TRIES = 6, FLIP = 260;

export function start(box, ctx) {
  const answer = norm(ctx.word || "KAKAO");
  const L = answer.length;
  const hud = el("p", "hud", "Piš na klávesnici nebo klikej");
  const board = el("div", "wd");
  board.style.setProperty("--L", L);
  const kb = el("div", "kb");
  const extra = el("div", "dc-row");
  const hintBtn = el("button", "btn ghost", "Nápověda"); hintBtn.type = "button"; hintBtn.hidden = true;
  const retryBtn = el("button", "btn ghost", "Zkusit znovu"); retryBtn.type = "button"; retryBtn.hidden = true;
  extra.append(hintBtn, retryBtn);
  box.append(hud, board, kb, extra);

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  let rows = [], keyEls = {}, row, cur, over, busy, hintUsed, solvedOnce = false;
  const green = new Set(); // positions she has already found

  const rank = { no: 1, mid: 2, ok: 3 };
  const addKey = (parent, label, onClick, cls) => {
    const k = el("button", "kb-k " + (cls || ""), label); k.type = "button"; k.addEventListener("click", onClick); parent.append(k); return k;
  };
  ROWS.forEach((r, ri) => {
    const line = el("div", "kb-row");
    if (ri === 2) addKey(line, "Enter", submit, "wide");
    [...r].forEach((ch) => { keyEls[ch] = addKey(line, ch, () => type(ch)); });
    if (ri === 2) addKey(line, "⌫", back, "wide");
    kb.append(line);
  });

  function reset() {
    board.textContent = "";
    rows = [];
    for (let r = 0; r < TRIES; r++) {
      const line = el("div", "wd-row");
      const tiles = Array.from({ length: L }, () => el("div", "wd-t"));
      line.append(...tiles); board.append(line); rows.push({ line, tiles });
    }
    Object.values(keyEls).forEach((k) => k.classList.remove("ok", "mid", "no"));
    row = 0; cur = ""; over = false; busy = false; hintUsed = false; green.clear();
    hintBtn.hidden = true; retryBtn.hidden = true;
    hud.textContent = "Piš na klávesnici nebo klikej";
  }

  function paint() {
    rows[row].tiles.forEach((t, i) => {
      const had = t.textContent, now = cur[i] || "";
      t.textContent = now;
      t.classList.toggle("fill", !!now);
      if (now && now !== had) { t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop"); }
    });
  }
  function type(ch) { if (!over && !busy && cur.length < L) { cur += ch; tone(500 + cur.length * 25, { dur: 0.04, vol: 0.04, type: "triangle" }); paint(); } }
  function back() { if (!over && !busy) { cur = cur.slice(0, -1); paint(); } }

  function score(guess) {
    const res = Array(L).fill("no"), left = {};
    for (let i = 0; i < L; i++) { if (guess[i] === answer[i]) res[i] = "ok"; else left[answer[i]] = (left[answer[i]] || 0) + 1; }
    for (let i = 0; i < L; i++) if (res[i] !== "ok" && left[guess[i]] > 0) { res[i] = "mid"; left[guess[i]]--; }
    return res;
  }

  function submit() {
    if (over || busy) return;
    if (cur.length < L) {
      const line = rows[row].line;
      line.classList.remove("shake"); void line.offsetWidth; line.classList.add("shake");
      hud.textContent = `Potřebuju ${L} písmen`;
      tone(170, { type: "triangle", dur: 0.15, vol: 0.1 });
      return;
    }
    busy = true;
    const guess = cur, res = score(guess), thisRow = row, { tiles } = rows[thisRow];
    const instant = reducedMotion();
    tiles.forEach((t, i) => {
      const apply = () => {
        t.classList.add(res[i]);
        const k = keyEls[guess[i]];
        if (k) {
          const old = ["ok", "mid", "no"].find((c) => k.classList.contains(c));
          if (!old || rank[res[i]] > rank[old]) { if (old) k.classList.remove(old); k.classList.add(res[i]); }
        }
        if (res[i] === "ok") green.add(i);
        tone(330 + i * 40 + (res[i] === "ok" ? 200 : res[i] === "mid" ? 90 : 0), { dur: 0.1, vol: 0.05 });
      };
      if (instant) apply();
      else { later(() => t.classList.add("flip"), i * FLIP); later(apply, i * FLIP + FLIP * 0.9); }
    });
    later(() => afterReveal(guess, thisRow), instant ? 0 : L * FLIP + 450);
  }

  function afterReveal(guess, thisRow) {
    busy = false;
    if (guess === answer) {
      over = true;
      rows[thisRow].tiles.forEach((t, i) => { t.style.animationDelay = `${i * 90}ms`; t.classList.add("bounce"); });
      hud.textContent = thisRow === 0 ? "Napoprvé!" : `Správně! Na ${thisRow + 1}. pokus.` + (hintUsed ? " (s nápovědou)" : "");
      hintBtn.hidden = true;
      chime();
      if (!solvedOnce) { solvedOnce = true; ctx.done(); }
      return;
    }
    row++; cur = "";
    if (row >= TRIES) {
      over = true; hintBtn.hidden = true;
      hud.textContent = `Bylo to: ${(ctx.word || answer).toUpperCase()}`;
      retryBtn.hidden = false;
      if (!solvedOnce) { solvedOnce = true; ctx.done(false); }
    } else {
      hud.textContent = `Pokus ${row + 1} / ${TRIES}`;
      if (row >= 3 && !hintUsed) hintBtn.hidden = false;
    }
  }

  hintBtn.addEventListener("click", () => {
    const i = [...Array(L).keys()].find((p) => !green.has(p));
    if (i === undefined) return;
    hintUsed = true; hintBtn.hidden = true;
    hud.textContent = `Nápověda: ${i + 1}. písmeno je ${answer[i]}`;
  });
  retryBtn.addEventListener("click", reset);

  const kd = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") { if (!(e.target instanceof HTMLButtonElement)) { e.preventDefault(); submit(); } }
    else if (e.key === "Backspace") back();
    else { const ch = norm(e.key); if (/^[A-Z]$/.test(ch)) type(ch); }
  };
  window.addEventListener("keydown", kd);
  reset();
  return () => { window.removeEventListener("keydown", kd); timers.forEach(clearTimeout); timers.clear(); };
}
