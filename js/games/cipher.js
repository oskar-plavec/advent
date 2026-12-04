import { el } from "../util.js";

// Caesar cipher. ctx: message (plain text), shift (1-25 key), hint, sign.
// She turns the dial until the text becomes readable; the right shift solves it.
const strip = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const A = 65;
function shiftText(text, k) {
  return text.replace(/[A-Z]/g, (ch) => String.fromCharCode(((ch.charCodeAt(0) - A + k) % 26 + 26) % 26 + A));
}

export function start(box, ctx) {
  const plain = String(ctx.message || "");
  const key = (((ctx.shift | 0) % 26) + 26) % 26 || 7;
  const cipher = shiftText(strip(plain).toUpperCase(), key);

  const view = el("p", "cph-text");
  const ctl = el("div", "cph-ctl");
  const minus = el("button", "btn ghost cph-btn", "◀"); minus.type = "button"; minus.setAttribute("aria-label", "Posun zpět");
  const plus = el("button", "btn ghost cph-btn", "▶"); plus.type = "button"; plus.setAttribute("aria-label", "Posun vpřed");
  const label = el("span", "cph-shift");
  ctl.append(minus, label, plus);

  const map = el("div", "cph-map");
  const rowTop = el("div", "cph-row"), rowBot = el("div", "cph-row");
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const topCells = letters.map((l) => rowTop.appendChild(el("span", null, l)));
  const botCells = letters.map(() => rowBot.appendChild(el("span", "cph-b")));
  map.append(rowTop, rowBot);

  box.append(view, ctl, map);
  if (ctx.hint) box.append(el("p", "hud cph-hint", ctx.hint));

  let s = 0, solved = false;
  function render() {
    label.textContent = `Posun: ${s}`;
    view.textContent = shiftText(cipher, -s);
    letters.forEach((l, i) => { botCells[i].textContent = shiftText(l, -s); });
    topCells.forEach((c) => c.classList.toggle("same", s === 0));
  }
  function turn(d) {
    if (solved) return;
    s = (s + d + 26) % 26;
    render();
    if (s === key) {
      solved = true;
      view.textContent = plain; // original, with diacritics
      view.classList.add("solved");
      minus.disabled = plus.disabled = true;
      if (ctx.sign) view.append(el("span", "cph-sign", "— " + ctx.sign));
      ctx.done();
    }
  }
  minus.addEventListener("click", () => turn(-1));
  plus.addEventListener("click", () => turn(1));
  const kd = (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); turn(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); turn(1); }
  };
  window.addEventListener("keydown", kd);
  render();
  return () => window.removeEventListener("keydown", kd);
}
