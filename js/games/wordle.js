import { el } from "../util.js";

// Five-letter word guessing. Diacritics are ignored. No dictionary check.
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
const ROWS = ["QWERTZUIOP", "ASDFGHJKL", "YXCVBNM"];

export function start(box, ctx) {
  const answer = norm(ctx.word || "KAKAO");
  const L = answer.length, TRIES = 6;
  const hud = el("p", "hud", "Piš na klávesnici nebo klikej");
  const board = el("div", "wd");
  const kb = el("div", "kb");
  box.append(hud, board, kb);

  const rows = [];
  for (let r = 0; r < TRIES; r++) {
    const row = el("div", "wd-row");
    row.style.gridTemplateColumns = `repeat(${L}, 48px)`;
    const tiles = Array.from({ length: L }, () => el("div", "wd-t"));
    row.append(...tiles); board.append(row); rows.push(tiles);
  }
  const keyEls = {};
  const addKey = (parent, label, onClick, cls) => {
    const k = el("button", "kb-k " + (cls || ""), label); k.type = "button"; k.addEventListener("click", onClick); parent.append(k); return k;
  };
  ROWS.forEach((r, ri) => {
    const row = el("div", "kb-row");
    if (ri === 2) addKey(row, "Enter", submit, "wide");
    [...r].forEach((ch) => { keyEls[ch] = addKey(row, ch, () => type(ch)); });
    if (ri === 2) addKey(row, "⌫", back, "wide");
    kb.append(row);
  });

  let row = 0, cur = "", over = false;
  function paint() { rows[row].forEach((t, i) => { t.textContent = cur[i] || ""; t.classList.toggle("fill", !!cur[i]); }); }
  function type(ch) { if (!over && cur.length < L) { cur += ch; paint(); } }
  function back() { if (!over) { cur = cur.slice(0, -1); paint(); } }
  function submit() {
    if (over) return;
    if (cur.length < L) { hud.textContent = `Potřebuju ${L} písmen`; return; }
    const res = Array(L).fill("no"), left = {};
    for (let i = 0; i < L; i++) { if (cur[i] === answer[i]) res[i] = "ok"; else left[answer[i]] = (left[answer[i]] || 0) + 1; }
    for (let i = 0; i < L; i++) if (res[i] !== "ok" && left[cur[i]] > 0) { res[i] = "mid"; left[cur[i]]--; }
    const rank = { no: 1, mid: 2, ok: 3 };
    rows[row].forEach((t, i) => {
      t.classList.add(res[i]);
      const k = keyEls[cur[i]];
      if (k) { const old = ["ok", "mid", "no"].find((c) => k.classList.contains(c)); if (!old || rank[res[i]] > rank[old]) { if (old) k.classList.remove(old); k.classList.add(res[i]); } }
    });
    if (cur === answer) { over = true; hud.textContent = "Správně!"; ctx.done(); return; }
    row++; cur = "";
    if (row >= TRIES) { over = true; hud.textContent = `Bylo to: ${(ctx.word || answer).toUpperCase()}`; ctx.done(false); }
    else hud.textContent = `Pokus ${row + 1} / ${TRIES}`;
  }

  const kd = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") { e.preventDefault(); submit(); }
    else if (e.key === "Backspace") back();
    else { const ch = norm(e.key); if (/^[A-Z]$/.test(ch)) type(ch); }
  };
  window.addEventListener("keydown", kd);
  return () => window.removeEventListener("keydown", kd);
}
