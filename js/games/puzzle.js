import { el, reducedMotion } from "../util.js";
import { getBest, saveBest, tone, chime } from "./kit.js";

// Sliding puzzle with a photo (ctx.image) or a drawn picture if the photo is missing.
// Tap a tile (or swipe it toward the gap, or use the arrow keys); tiles in the gap's row/column slide together.
// 3×3 first; after the first win she can try 4×4. Best move counts are remembered.

function fallbackImage() {
  const S = 600, c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, S);
  sky.addColorStop(0, "#0a1128"); sky.addColorStop(0.6, "#2a3b6e"); sky.addColorStop(1, "#4a5f94");
  g.fillStyle = sky; g.fillRect(0, 0, S, S);
  g.fillStyle = "#fff";
  for (let i = 0; i < 90; i++) { g.globalAlpha = 0.25 + ((i * 37) % 10) / 14; g.fillRect((i * 211) % S, (i * 97) % 300, 2, 2); }
  g.globalAlpha = 1;
  const moon = g.createRadialGradient(470, 110, 10, 470, 110, 90);
  moon.addColorStop(0, "rgba(255,244,205,.9)"); moon.addColorStop(1, "rgba(255,244,205,0)");
  g.fillStyle = moon; g.fillRect(350, 0, 250, 250);
  g.fillStyle = "#f6edcc"; g.beginPath(); g.arc(470, 110, 30, 0, 7); g.fill();

  // ridge with one familiar summit on the left
  g.fillStyle = "#1c2a52"; g.beginPath(); g.moveTo(0, 400);
  for (let x = 0; x <= S; x += 10) g.lineTo(x, 300 - Math.sin(x / 90) * 28 - Math.sin(x / 37) * 9);
  g.lineTo(S, 400); g.fill();
  g.fillStyle = "#26376a"; g.beginPath(); g.moveTo(10, 330); g.quadraticCurveTo(80, 270, 118, 190); g.lineTo(168, 190); g.quadraticCurveTo(205, 270, 290, 330); g.fill();
  g.fillStyle = "#9aa7cc"; g.beginPath(); g.ellipse(143, 183, 24, 6, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(143, 172, 17, 5, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(143, 163, 9, 4, 0, 0, 7); g.fill();
  g.fillStyle = "#c9d6f2"; g.beginPath(); g.moveTo(118, 196); g.lineTo(168, 196); g.lineTo(178, 222); g.lineTo(150, 212); g.lineTo(132, 224); g.lineTo(108, 214); g.fill();

  g.fillStyle = "#e8eef8"; g.beginPath(); g.moveTo(0, 410);
  for (let x = 0; x <= S; x += 10) g.lineTo(x, 400 + Math.sin(x / 70) * 14);
  g.lineTo(S, S); g.lineTo(0, S); g.fill();

  const spruce = (x, y, h, fill) => {
    for (let i = 0; i < 4; i++) {
      const top = y - h + i * h * 0.2, bottom = y - h * 0.42 + i * h * 0.2, half = h * (0.14 + i * 0.06);
      g.fillStyle = fill; g.beginPath(); g.moveTo(x, top); g.lineTo(x + half, bottom); g.lineTo(x - half, bottom); g.fill();
      g.fillStyle = "rgba(235,242,255,.75)"; g.beginPath(); g.moveTo(x, top); g.lineTo(x + half * 0.5, top + (bottom - top) * 0.5); g.lineTo(x - half * 0.5, top + (bottom - top) * 0.5); g.fill();
    }
    g.fillStyle = "#3a2616"; g.fillRect(x - 3, y - h * 0.2, 6, h * 0.2);
  };
  spruce(520, 470, 170, "#173a35"); spruce(570, 480, 120, "#1d4a3f"); spruce(60, 485, 140, "#173a35"); spruce(30, 470, 100, "#1d4a3f");

  // the cabin
  const cx = 250, base = 470;
  g.fillStyle = "rgba(255,200,90,.16)"; g.beginPath(); g.ellipse(cx + 20, base + 22, 170, 36, 0, 0, 7); g.fill(); // light on the snow
  g.fillStyle = "#6d4326"; g.fillRect(cx - 105, base - 120, 210, 120);
  g.fillStyle = "#5a361e";
  for (let y = base - 110; y < base; y += 20) g.fillRect(cx - 105, y, 210, 2.5);
  g.fillStyle = "#4a2d19"; g.fillRect(cx + 50, base - 175, 24, 50); // chimney
  g.fillStyle = "#e8eef8"; g.fillRect(cx + 47, base - 180, 30, 9);
  g.fillStyle = "rgba(230,238,255,.5)"; [[cx + 62, base - 200, 12], [cx + 74, base - 225, 17], [cx + 90, base - 256, 22]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.fillStyle = "#3a2214"; g.beginPath(); g.moveTo(cx - 128, base - 112); g.lineTo(cx, base - 202); g.lineTo(cx + 128, base - 112); g.fill();
  g.fillStyle = "#f3f7ff"; g.beginPath(); g.moveTo(cx - 132, base - 108); g.lineTo(cx, base - 206); g.lineTo(cx + 132, base - 108); g.lineTo(cx + 118, base - 108); g.lineTo(cx, base - 188); g.lineTo(cx - 118, base - 108); g.fill();
  const win = g.createRadialGradient(cx - 50, base - 70, 4, cx - 50, base - 70, 44);
  win.addColorStop(0, "#ffe9a8"); win.addColorStop(1, "#f2b84b");
  g.fillStyle = win; g.fillRect(cx - 80, base - 95, 60, 46);
  g.strokeStyle = "#3a2214"; g.lineWidth = 5; g.strokeRect(cx - 80, base - 95, 60, 46);
  g.beginPath(); g.moveTo(cx - 50, base - 95); g.lineTo(cx - 50, base - 49); g.moveTo(cx - 80, base - 72); g.lineTo(cx - 20, base - 72); g.stroke();
  g.fillStyle = "#3a2214"; g.fillRect(cx + 20, base - 86, 46, 86);
  g.fillStyle = "#f2b84b"; g.beginPath(); g.arc(cx + 56, base - 42, 3, 0, 7); g.fill();
  g.fillStyle = "#c9976a"; g.fillRect(cx + 74, base - 70, 24, 13); // small sign by the door
  g.fillStyle = "#2c1c12"; g.font = "700 7px sans-serif"; g.textAlign = "center"; g.fillText("HOUSKY", cx + 86, base - 61);
  g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(cx - 90, base - 100, 80, 5); // snow on the sill

  g.fillStyle = "rgba(130,150,200,.35)";
  for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(120 + i * 38, 520 + (i % 2) * 14, 7, 3.5, 0, 0, 7); g.fill(); } // footprints
  return c.toDataURL();
}

// centre-crop any photo to a square, so a portrait or landscape picture isn't squashed
function squareImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const side = Math.min(img.naturalWidth, img.naturalHeight), out = Math.min(900, side);
        const c = document.createElement("canvas"); c.width = c.height = out;
        c.getContext("2d").drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out);
        resolve(c.toDataURL("image/jpeg", 0.9));
      } catch { resolve(src); }
    };
    img.onerror = reject;
    img.src = src;
  });
}

export function start(box, ctx) {
  const hud = el("p", "hud");
  const board = el("div", "pz");
  const peek = el("div", "pz-peek");
  board.append(peek);
  const row = el("div", "dc-row");
  const mk = (text, cls = "btn ghost") => { const b = el("button", cls, text); b.type = "button"; row.append(b); return b; };
  const peekBtn = mk("Ukázat obrázek");
  const shuffleBtn = mk("Zamíchat znovu");
  const sizeBtn = mk("Zkusit 4×4"); sizeBtn.hidden = true;
  box.append(hud, board, row);

  let N = 3, order = [], tiles = [], moves = 0, solved = false, firstWin = false, fake = false, src = "";
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const BLANK = () => N * N - 1;

  function build() {
    board.classList.remove("solved");
    [...board.querySelectorAll(".pz-t")].forEach((n) => n.remove());
    peek.style.backgroundImage = `url("${src}")`;
    tiles = [];
    for (let id = 0; id < N * N; id++) {
      const t = el("div", "pz-t"), inner = el("div", "pz-i");
      t.style.width = t.style.height = `${100 / N}%`;
      inner.style.backgroundImage = `url("${src}")`;
      inner.style.backgroundSize = `${N * 100}% ${N * 100}%`;
      inner.style.backgroundPosition = `${(id % N) * (100 / (N - 1))}% ${Math.floor(id / N) * (100 / (N - 1))}%`;
      if (fake && id !== BLANK()) inner.textContent = id + 1;
      t.append(inner);
      if (id === BLANK()) t.classList.add("blank");
      board.insertBefore(t, peek);
      tiles[id] = t;
    }
    scramble();
    moves = 0; solved = false;
    layout(true);
    sizeBtn.hidden = !firstWin;
    sizeBtn.textContent = N === 3 ? "Zkusit 4×4" : "Zpět na 3×3";
    update();
  }

  // shuffle with random legal moves so it is always solvable, and never almost finished
  function scramble() {
    order = [...Array(N * N).keys()];
    let blank = BLANK(), prev = -1;
    const need = N === 3 ? 10 : 20;
    for (let i = 0; i < (N === 3 ? 90 : 220) || distance() < need; i++) {
      const r = Math.floor(blank / N), c = blank % N, opts = [];
      if (r > 0) opts.push(blank - N); if (r < N - 1) opts.push(blank + N);
      if (c > 0) opts.push(blank - 1); if (c < N - 1) opts.push(blank + 1);
      const ch = opts.filter((o) => o !== prev), pick = ch[Math.floor(Math.random() * ch.length)];
      [order[blank], order[pick]] = [order[pick], order[blank]];
      prev = blank; blank = pick;
    }
  }
  function distance() { // how far the tiles are from home (Manhattan)
    let d = 0;
    order.forEach((id, p) => { if (id !== BLANK()) d += Math.abs((id % N) - (p % N)) + Math.abs(Math.floor(id / N) - Math.floor(p / N)); });
    return d;
  }

  function layout(instant) {
    order.forEach((id, p) => {
      const t = tiles[id];
      if (instant) t.style.transition = "none";
      t.style.transform = `translate(${(p % N) * 100}%, ${Math.floor(p / N) * 100}%)`;
      if (instant) { void t.offsetWidth; t.style.transition = ""; }
    });
  }
  function update() {
    const best = getBest("puzzle" + N);
    hud.textContent = solved
      ? `Hotovo za ${moves} tahů` + (best != null && best < moves ? ` (rekord ${best})` : " — rekord!")
      : `Tahy: ${moves}` + (best != null ? `  •  Rekord: ${best}` : "");
  }

  // move tile at `pos` toward the gap; every tile between them slides along
  function move(pos) {
    if (solved) return false;
    const bp = order.indexOf(BLANK());
    const sameRow = Math.floor(pos / N) === Math.floor(bp / N), sameCol = pos % N === bp % N;
    if (pos === bp || (!sameRow && !sameCol)) return false;
    const dir = (pos < bp ? -1 : 1) * (sameRow ? 1 : N);
    let cur = bp, n = 0;
    while (cur !== pos) { const nxt = cur + dir; order[cur] = order[nxt]; cur = nxt; n++; }
    order[pos] = BLANK();
    moves += n;
    tone(420 + Math.random() * 60, { dur: 0.06, vol: 0.05, type: "triangle" });
    layout();
    if (order.every((id, p) => id === p)) win(); else update();
    return true;
  }

  function win() {
    solved = true;
    const record = saveBest("puzzle" + N, moves);
    board.classList.add("solved");
    chime();
    update();
    if (!record) hud.textContent = hud.textContent.replace(" — rekord!", "");
    if (!firstWin) { firstWin = true; ctx.done(); }
    later(() => { sizeBtn.hidden = false; sizeBtn.textContent = N === 3 ? "Zkusit 4×4" : "Zpět na 3×3"; }, 600);
  }

  // input: tap, or swipe toward the gap
  let down = null;
  board.addEventListener("pointerdown", (e) => {
    const t = e.target.closest(".pz-t");
    if (!t) return;
    e.preventDefault();
    down = { id: tiles.indexOf(t), x: e.clientX, y: e.clientY };
  });
  const release = (e) => {
    if (!down) return;
    const { id, x, y } = down; down = null;
    const pos = order.indexOf(id), dx = e.clientX - x, dy = e.clientY - y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) { move(pos); return; } // a tap
    const bp = order.indexOf(BLANK());
    const horizontal = Math.abs(dx) > Math.abs(dy);
    const toward = horizontal
      ? Math.floor(pos / N) === Math.floor(bp / N) && Math.sign(dx) === Math.sign(bp - pos)
      : pos % N === bp % N && Math.sign(dy) === Math.sign(bp - pos);
    if (toward) move(pos);
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", () => (down = null));
  const kd = (e) => {
    const bp = order.indexOf(BLANK()), r = Math.floor(bp / N), c = bp % N;
    let pos = -1;
    if (e.key === "ArrowLeft" && c < N - 1) pos = bp + 1;
    else if (e.key === "ArrowRight" && c > 0) pos = bp - 1;
    else if (e.key === "ArrowUp" && r < N - 1) pos = bp + N;
    else if (e.key === "ArrowDown" && r > 0) pos = bp - N;
    else return;
    e.preventDefault(); move(pos);
  };
  window.addEventListener("keydown", kd);

  peekBtn.addEventListener("click", () => {
    peek.classList.add("show");
    later(() => peek.classList.remove("show"), 1800);
  });
  shuffleBtn.addEventListener("click", build);
  sizeBtn.addEventListener("click", () => { N = N === 3 ? 4 : 3; build(); });

  hud.textContent = "";
  (ctx.image ? squareImage(ctx.image) : Promise.reject()).catch(() => { fake = true; return fallbackImage(); })
    .then((s) => { src = s; build(); });

  return () => {
    window.removeEventListener("pointerup", release);
    window.removeEventListener("keydown", kd);
    timers.forEach(clearTimeout); timers.clear();
  };
}
