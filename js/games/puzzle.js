import { el } from "../util.js";

// 3x3 sliding puzzle. Uses ctx.image, or a generated picture if it's missing.
function fallbackImage() {
  const c = document.createElement("canvas");
  c.width = c.height = 600;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 600);
  grad.addColorStop(0, "#1b2a55"); grad.addColorStop(1, "#0b1226");
  g.fillStyle = grad; g.fillRect(0, 0, 600, 600);
  g.fillStyle = "#fff";
  for (let i = 0; i < 70; i++) { g.globalAlpha = 0.3 + Math.random() * 0.7; g.fillRect(Math.random() * 600, Math.random() * 600, 2, 2); }
  g.globalAlpha = 1; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "300px serif"; g.fillText("🎄", 300, 300);
  g.font = "60px serif"; g.fillText("⭐", 120, 110); g.fillText("⭐", 490, 160);
  return c.toDataURL();
}

export function start(box, ctx) {
  const N = 3, TOTAL = N * N, BLANK = TOTAL - 1;
  const hud = el("p", "hud");
  const board = el("div", "pz");
  box.append(hud, board);

  let tiles = [...Array(TOTAL).keys()], moves = 0, solved = false, showNums = false;

  function build(src) {
    // shuffle by random legal moves so it's always solvable
    let blank = BLANK, prev = -1;
    for (let i = 0; i < 120; i++) {
      const r = Math.floor(blank / N), cc = blank % N, opts = [];
      if (r > 0) opts.push(blank - N); if (r < N - 1) opts.push(blank + N);
      if (cc > 0) opts.push(blank - 1); if (cc < N - 1) opts.push(blank + 1);
      const choices = opts.filter((o) => o !== prev);
      const pick = choices[Math.floor(Math.random() * choices.length)];
      [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
      prev = blank; blank = pick;
    }
    if (tiles.every((t, i) => t === i)) { [tiles[0], tiles[1]] = [tiles[1], tiles[0]]; [tiles[2], tiles[3]] = [tiles[3], tiles[2]]; }

    function render() {
      board.textContent = "";
      tiles.forEach((t, pos) => {
        const b = el("button", "pz-t" + (t === BLANK && !solved ? " blank" : ""));
        b.type = "button";
        b.style.backgroundImage = `url("${src}")`;
        b.style.backgroundSize = `${N * 100}% ${N * 100}%`;
        b.style.backgroundPosition = `${(t % N) * (100 / (N - 1))}% ${Math.floor(t / N) * (100 / (N - 1))}%`;
        if (showNums && t !== BLANK) b.textContent = t + 1;
        b.addEventListener("click", () => tap(pos));
        board.append(b);
      });
      board.classList.toggle("solved", solved);
      hud.textContent = solved ? `Hotovo za ${moves} tahů` : `Tahy: ${moves}`;
    }
    function tap(pos) {
      if (solved) return;
      const bp = tiles.indexOf(BLANK);
      const near = Math.abs(pos - bp) === N || (Math.abs(pos - bp) === 1 && Math.floor(pos / N) === Math.floor(bp / N));
      if (!near) return;
      [tiles[pos], tiles[bp]] = [tiles[bp], tiles[pos]];
      moves++;
      if (tiles.every((t, i) => t === i)) { solved = true; render(); ctx.done(); } else render();
    }
    render();
  }

  if (!ctx.image) { showNums = true; build(fallbackImage()); return; }
  const img = new Image();
  img.onload = () => build(ctx.image);
  img.onerror = () => { showNums = true; build(fallbackImage()); };
  img.src = ctx.image;
}
