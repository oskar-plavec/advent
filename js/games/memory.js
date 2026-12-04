import { el, shuffle } from "../util.js";

// Pexeso. Optional ctx.images (6 photo paths) replaces the icons.
export function start(box, ctx) {
  const faces = ctx.images && ctx.images.length >= 2 ? ctx.images : ["🎄", "🧦", "🍪", "⛄", "🔔", "🕯️"];
  const isImg = (s) => /\.(jpe?g|png|webp|gif)$/i.test(s);
  const hud = el("p", "hud");
  const grid = el("div", "mem");
  box.append(hud, grid);

  let first = null, lock = false, moves = 0, matched = 0;
  const setHud = () => { hud.textContent = `Tahy: ${moves}`; };
  setHud();

  shuffle([...faces, ...faces]).forEach((f) => {
    const b = el("button", "mem-card");
    b.type = "button"; b.dataset.f = f;
    const inner = el("span", "mem-in");
    inner.append(el("span", "mem-face mem-front", "?"));
    const back = el("span", "mem-face mem-back");
    if (isImg(f)) { const i = new Image(); i.src = f; i.alt = ""; back.append(i); } else back.textContent = f;
    inner.append(back);
    b.append(inner);
    b.addEventListener("click", () => {
      if (lock || b.classList.contains("flip") || b.classList.contains("match")) return;
      b.classList.add("flip");
      if (!first) { first = b; return; }
      moves++; setHud();
      const a = first; first = null;
      if (a.dataset.f === b.dataset.f) {
        a.classList.replace("flip", "match"); b.classList.replace("flip", "match");
        if (++matched === faces.length) ctx.done();
      } else {
        lock = true;
        setTimeout(() => { a.classList.remove("flip"); b.classList.remove("flip"); lock = false; }, 800);
      }
    });
    grid.append(b);
  });
}
