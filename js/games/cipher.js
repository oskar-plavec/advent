import { el, reducedMotion } from "../util.js";
import { s as svg } from "../tree.js";
import { tone, chime } from "./kit.js";

// Caesar cipher with a decoder wheel. ctx: message (plain text), shift (1-25 key), hint, sign.
// The cipher text is shown as unbroken 5-letter blocks (no spaces or punctuation) and nothing decodes while she turns
// the wheel: she has to read the wheel herself and confirm the key. Help appears after wrong tries, so it can always be solved:
// 2 wrong = the first letter, 4 = one block decoded live, 6 = three blocks decoded live.
const strip = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
const A = 65, STEP = 360 / 26;
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const mod = (n) => ((n % 26) + 26) % 26;
const shiftText = (text, k) => text.replace(/[A-Z]/g, (ch) => String.fromCharCode(mod(ch.charCodeAt(0) - A + k) + A));

const group = (t) => t.replace(/(.{5})(?=.)/g, "$1 ");

export function start(box, ctx) {
  const plain = String(ctx.message || "Veselé Vánoce.");
  const key = mod(ctx.shift | 0) || 7;
  const letters = strip(plain).toUpperCase().replace(/[^A-Z]/g, "");
  const cipher = shiftText(letters, key);

  const view = el("p", "cph-text");
  const sample = el("span", "cph-sample"), rest = el("span", "cph-rest");
  view.append(sample, rest);

  // ---- wheel ----
  const wheel = svg("svg", { viewBox: "-150 -150 300 300", class: "cph-wheel", role: "slider", tabindex: "0", "aria-label": "Dekódovací kolo", "aria-valuemin": 0, "aria-valuemax": 25 });
  svg("circle", { r: 148, class: "cph-outer" }, wheel);
  svg("circle", { r: 117, class: "cph-inner" }, wheel);
  svg("circle", { r: 82, class: "cph-hub" }, wheel);
  const place = (parent, ch, i, r, cls) => {
    const g = svg("g", { transform: `rotate(${i * STEP}) translate(0 ${-r})` }, parent);
    const t = svg("text", { class: cls }, g);
    t.textContent = ch;
    return t;
  };
  const outer = [...LETTERS].map((ch, i) => place(wheel, ch, i, 132, "cph-o"));
  const ring = svg("g", { class: "cph-ring" }, wheel);
  [...LETTERS].forEach((ch, i) => place(ring, ch, i, 100, "cph-i"));
  // window at the top shows which pair is lined up
  svg("path", { d: "M-15 -146 H15 V-86 H-15 Z", class: "cph-window" }, wheel);
  // hub: a tiny familiar summit, and the current key
  svg("path", { d: "M-48 -14 L-14 -44 L-6 -44 L6 -44 L14 -44 L48 -14", class: "cph-peak" }, wheel);
  [[9, -48], [6, -52], [3.5, -55.5]].forEach(([rx, y]) => svg("ellipse", { cx: -4, cy: y, rx, ry: 2.2, class: "cph-disc" }, wheel));
  const num = svg("text", { y: 12, class: "cph-num" }, wheel);
  const cap = svg("text", { y: 44, class: "cph-cap" }, wheel); cap.textContent = "POSUN";

  const ctl = el("div", "cph-ctl");
  const mk = (cls, text, label) => { const b = el("button", cls, text); b.type = "button"; if (label) b.setAttribute("aria-label", label); return b; };
  const minus = mk("btn ghost cph-btn", "◀", "Posun zpět");
  const ok = mk("btn", "Rozšifrovat");
  const plus = mk("btn ghost cph-btn", "▶", "Posun vpřed");
  ctl.append(minus, ok, plus);

  const status = el("p", "hud", "Venku je šifra, uvnitř skutečné písmeno. Najdi posun, který dává smysl, a potvrď ho.");
  const help = el("p", "hud cph-help");
  box.append(view, wheel, ctl, status, help);
  if (ctx.hint) box.append(el("p", "hud cph-hint", ctx.hint));

  let k = 0, tries = 0, solved = false;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  function render() {
    const shift = mod(k);
    ring.style.transform = `rotate(${k * STEP}deg)`;
    num.textContent = shift;
    wheel.setAttribute("aria-valuenow", shift);
    showText(previewLetters(), shift);
  }
  // first n letters decoded with the current wheel position, the rest still scrambled
  function showText(n, shift) {
    n = Math.min(n, cipher.length);
    sample.textContent = n ? group(shiftText(cipher.slice(0, n), -shift)) : "";
    rest.textContent = (n && n < cipher.length ? " " : "") + group(cipher.slice(n));
  }
  const previewLetters = () => (tries >= 6 ? 15 : tries >= 4 ? 5 : 0);
  function turn(d) {
    if (solved || !d) return;
    k += d;
    tone(520 + mod(k) * 14, { dur: 0.05, vol: 0.05, type: "triangle" });
    render();
  }

  function confirmKey() {
    if (solved) return;
    if (mod(k) !== key) {
      tries++;
      view.classList.remove("shake"); void view.offsetWidth; view.classList.add("shake");
      tone(170, { type: "triangle", dur: 0.25, vol: 0.14 });
      status.textContent = `Tohle není ono. Pokusů: ${tries}`;
      if (tries >= 6) help.textContent = "Pomůcka: první tři bloky se teď rozšifrují, jak otáčíš kolem.";
      else if (tries >= 4) help.textContent = "Pomůcka: první blok se teď rozšifruje, jak otáčíš kolem.";
      else if (tries >= 2) help.textContent = `Pomůcka: zpráva začíná písmenem ${letters[0] ?? "?"}.`;
      render();
      return;
    }
    solved = true;
    minus.disabled = plus.disabled = ok.disabled = true;
    wheel.classList.add("done");
    help.textContent = "";
    status.textContent = tries === 0 ? "Napoprvé!" : "Máš to.";
    chime();
    reveal();
  }

  // letters unscramble from left to right, then the real text (with diacritics) appears
  function reveal() {
    const finish = () => {
      view.textContent = plain;
      view.classList.add("solved");
      if (ctx.sign) view.append(el("span", "cph-sign", "— " + ctx.sign));
      ctx.done();
      // the app scrolls down to "Hotovo!"; bring her back to the message, which is the point
      later(() => view.scrollIntoView({ behavior: "smooth", block: "nearest" }), 900);
    };
    if (reducedMotion()) return finish();
    const frames = 40, size = Math.max(1, Math.ceil(letters.length / frames));
    let n = 0;
    const tick = () => {
      n = Math.min(letters.length, n + size);
      sample.textContent = group(letters.slice(0, n));
      rest.textContent = (n < letters.length ? " " : "") + group(cipher.slice(n));
      if (n < letters.length) later(tick, 45); else later(finish, 350);
    };
    tick();
  }

  // drag the wheel with a finger or mouse
  let dragging = false, lastAngle = 0, carry = 0;
  const angle = (e) => {
    const r = wheel.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  wheel.addEventListener("pointerdown", (e) => {
    if (solved) return;
    e.preventDefault();
    dragging = true; carry = 0; lastAngle = angle(e);
    try { wheel.setPointerCapture(e.pointerId); } catch {}
  });
  wheel.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const a = angle(e);
    let d = a - lastAngle;
    if (d > 180) d -= 360; else if (d < -180) d += 360;
    lastAngle = a; carry += d;
    const steps = Math.trunc(carry / STEP);
    if (steps) { carry -= steps * STEP; turn(steps); }
  });
  const stop = () => (dragging = false);
  wheel.addEventListener("pointerup", stop);
  wheel.addEventListener("pointercancel", stop);

  minus.addEventListener("click", () => turn(-1));
  plus.addEventListener("click", () => turn(1));
  ok.addEventListener("click", confirmKey);
  const kd = (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); turn(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); turn(1); }
    else if (e.key === "Enter") { e.preventDefault(); confirmKey(); }
  };
  window.addEventListener("keydown", kd);
  render();
  return () => { window.removeEventListener("keydown", kd); timers.forEach(clearTimeout); timers.clear(); };
}
