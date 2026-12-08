// Small helpers shared by the games: best scores, tiny sound effects, sharp canvases.
export const BEST_KEY = "ana-advent-best";

function readAll() {
  try { const v = JSON.parse(localStorage.getItem(BEST_KEY)); return v && typeof v === "object" ? v : {}; } catch { return {}; }
}
export const getBest = (id) => { const v = readAll()[id]; return typeof v === "number" ? v : null; };
// Lower is better (times, moves, mistakes). Returns true if `value` is a new record.
export function saveBest(id, value) {
  const all = readAll();
  if (typeof all[id] === "number" && all[id] <= value) return false;
  all[id] = value;
  try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch {}
  return true;
}

// Sound effects follow the music button: silent unless she has turned the music on.
let audio = null;
function soundOn() {
  try { return localStorage.getItem("ana-advent-music") === "on"; } catch { return false; }
}
export function tone(freq, { dur = 0.18, type = "sine", vol = 0.12, slide = 0, delay = 0 } = {}) {
  if (!soundOn()) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime + delay;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(audio.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch {}
}
export const chime = (notes = [659, 784, 988, 1319]) =>
  notes.forEach((f, i) => tone(f, { delay: i * 0.09, dur: 0.35, vol: 0.1 }));

// Canvas with logical size w×h that stays sharp on high-density phone screens.
export function hiDpiCanvas(canvas, w, h) {
  const r = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * r);
  canvas.height = Math.round(h * r);
  const g = canvas.getContext("2d");
  g.setTransform(r, 0, 0, r, 0, 0);
  return g;
}

export const seconds = (s) => s.toFixed(2) + " s";
