import { el } from "../util.js";

// ctx.questions: [{ q, options[], answer (index), right, wrong }]
export function start(box, ctx) {
  const qs = ctx.questions || [];
  const wrap = el("div", "qz");
  const hud = el("p", "hud");
  box.append(hud, wrap);
  let i = 0, score = 0;

  function show() {
    const q = qs[i];
    hud.textContent = `Otázka ${i + 1} / ${qs.length}`;
    wrap.textContent = "";
    wrap.append(el("p", "qz-q", q.q));
    const fb = el("p", "qz-fb");
    const next = el("button", "btn", i === qs.length - 1 ? "Výsledek" : "Dál");
    next.type = "button"; next.hidden = true;
    const btns = q.options.map((text, idx) => {
      const b = el("button", "qz-o", text); b.type = "button";
      b.addEventListener("click", () => {
        btns.forEach((x) => (x.disabled = true));
        btns[q.answer].classList.add("right");
        if (idx === q.answer) { score++; fb.textContent = q.right || "Správně."; }
        else { b.classList.add("wrong"); fb.textContent = q.wrong || "Ne tak úplně."; }
        next.hidden = false;
      });
      return b;
    });
    wrap.append(...btns, fb, next);
    next.addEventListener("click", () => { if (++i < qs.length) show(); else finish(); });
  }
  function finish() {
    hud.textContent = "";
    wrap.textContent = "";
    wrap.append(el("p", "qz-q", `Skóre: ${score} z ${qs.length}`));
    ctx.done();
  }
  qs.length ? show() : ctx.done();
}
