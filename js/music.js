// Background music. Two modes:
//  - file mode: CONFIG.musicFile = "music/track.mp3" plays that file on loop
//  - built-in mode (default): public-domain carols synthesised in the browser (music-box sound + reverb),
//    so there is no audio file and no licensing question.
// Browsers only allow sound after a user gesture, so start() must be called from a tap/click.

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(name) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// "G4:1.5 A4:.5 R:2" -> [{m:67, d:1.5}, {m:69, d:.5}, {m:null, d:2}]   (d = beats)
export const parse = (str) => str.trim().split(/\s+/).map((tok) => {
  const [n, d] = tok.split(":");
  return { m: n === "R" ? null : midi(n), d: parseFloat(d) };
});

// Silent Night (Gruber, 1818) and Jingle Bells (Pierpont, 1857): both public domain.
export const TUNES = [
  {
    name: "Silent Night", beat: 0.7, gap: 3,
    notes: parse(`
      G4:1.5 A4:.5 G4:1  E4:3   G4:1.5 A4:.5 G4:1  E4:3
      D5:2 D5:1  B4:3   C5:2 C5:1  G4:3
      A4:2 A4:1  C5:1.5 B4:.5 A4:1  G4:1.5 A4:.5 G4:1  E4:3
      A4:2 A4:1  C5:1.5 B4:.5 A4:1  G4:1.5 A4:.5 G4:1  E4:3
      D5:2 D5:1  F5:1.5 D5:.5 B4:1  C5:3  E5:3
      C5:1.5 G4:.5 E4:1  G4:1.5 F4:.5 D4:1  C4:3`),
  },
  {
    name: "Jingle Bells", beat: 0.42, gap: 3,
    notes: parse(`
      E4:1 E4:1 E4:2   E4:1 E4:1 E4:2   E4:1 G4:1 C4:1.5 D4:.5  E4:4
      F4:1 F4:1 F4:1.5 F4:.5   F4:1 E4:1 E4:1 E4:.5 E4:.5   E4:1 D4:1 D4:1 E4:1  D4:2 G4:2
      E4:1 E4:1 E4:2   E4:1 E4:1 E4:2   E4:1 G4:1 C4:1.5 D4:.5  E4:4
      F4:1 F4:1 F4:1.5 F4:.5   F4:1 E4:1 E4:1 E4:.5 E4:.5   G4:1 G4:1 F4:1 D4:1  C4:4`),
  },
];

// One bell/music-box note: a few sine partials with a fast attack and a long soft decay.
export function playNote(ctx, dest, freq, t, beats, beat) {
  const ring = Math.min(3.2, Math.max(0.9, beats * beat + 0.9));
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.5, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t + ring);
  env.connect(dest);
  for (const [mult, amp] of [[0.5, 0.18], [1, 1], [2.01, 0.28], [3.99, 0.09]]) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq * mult;
    const g = ctx.createGain();
    g.gain.value = amp;
    o.connect(g); g.connect(env);
    o.start(t); o.stop(t + ring + 0.05);
  }
}

// Schedules a whole tune starting at time t0; returns the time it ends.
export function scheduleTune(ctx, dest, tune, t0) {
  let t = t0;
  for (const { m, d } of tune.notes) {
    if (m !== null) playNote(ctx, dest, hz(m), t, d, tune.beat);
    t += d * tune.beat;
  }
  return t;
}

function makeReverb(ctx, secs = 2.8, decay = 3) {
  const len = Math.floor(ctx.sampleRate * secs);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}

export function createMusic({ file } = {}) {
  const VOLUME = 0.32;
  let ctx = null, master = null, bus = null, timer = 0, nextStart = 0, tuneIdx = 0;
  let audio = null, wanted = false;

  function ensureCtx() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    bus = ctx.createGain();
    const dry = ctx.createGain(); dry.gain.value = 0.8;
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    const verb = makeReverb(ctx);
    bus.connect(dry); dry.connect(master);
    bus.connect(verb); verb.connect(wet); wet.connect(master);
  }
  function scheduleNext() {
    const tune = TUNES[tuneIdx++ % TUNES.length];
    const t0 = Math.max(ctx.currentTime + 0.3, nextStart);
    nextStart = scheduleTune(ctx, bus, tune, t0) + tune.gap;
  }
  function tick() {
    // ctx.currentTime stands still while suspended, so this stays correct across pauses
    if (ctx && ctx.state === "running" && ctx.currentTime > nextStart - 8) scheduleNext();
  }
  function fadeTo(v, secs) {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
    master.gain.exponentialRampToValueAtTime(Math.max(v, 0.0001), now + secs);
  }
  async function play() {
    if (file) {
      if (!audio) { audio = new Audio(file); audio.loop = true; audio.volume = VOLUME; }
      try { await audio.play(); } catch {}
      return;
    }
    ensureCtx();
    await ctx.resume();
    if (!timer) { scheduleNext(); timer = setInterval(tick, 500); }
    fadeTo(VOLUME, 1.2);
  }
  function pause() {
    if (file) { audio && audio.pause(); return; }
    if (!ctx) return;
    fadeTo(0.0001, 0.35);
    setTimeout(() => { if (!wanted && ctx.state === "running") ctx.suspend(); }, 400);
  }

  // be polite: silence when the tab is in the background
  document.addEventListener("visibilitychange", () => {
    if (!wanted) return;
    if (document.hidden) pause(); else play();
  });

  return {
    start() { wanted = true; return play(); },
    stop() { wanted = false; pause(); },
  };
}
