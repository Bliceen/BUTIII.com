/**
 * Ambient bed: a 22 s field recording looped seamlessly with Web Audio.
 *
 * - Never autoplays. Starts only from a user gesture (the header toggle), and
 *   the file is fetched only then (≈ 230 KB Opus, MP3 fallback for Safari).
 * - Loops by overlapping copies with equal-power cross-fades, so the seam is
 *   inaudible even though the recording has a natural fade at both ends.
 * - Level follows the story: chapters set a multiplier (quieter while the buyer
 *   reads specs or fills the quote form), and it fades out when the tab hides.
 */
const SRC_OPUS = "/audio/ambient.webm";
const SRC_MP3 = "/audio/ambient.mp3";
const MASTER = 0.55;
const XFADE = 3.2;

type Ctx = { ac: AudioContext; master: GainNode; scene: GainNode; buffer: AudioBuffer };
let ctx: Ctx | null = null;
let loading: Promise<Ctx> | null = null;
let playing = false;
let timer = 0;
let sceneLevel = 1;

const canOpus = () => typeof Audio !== "undefined" && new Audio().canPlayType('audio/webm; codecs="opus"') !== "";

async function init(): Promise<Ctx> {
  if (ctx) return ctx;
  if (!loading) {
    loading = (async () => {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ac = new AC();
      const res = await fetch(canOpus() ? SRC_OPUS : SRC_MP3);
      const buffer = await ac.decodeAudioData(await res.arrayBuffer());
      const master = ac.createGain();
      const scene = ac.createGain();
      master.gain.value = 0;
      scene.gain.value = sceneLevel;
      scene.connect(master).connect(ac.destination);
      ctx = { ac, master, scene, buffer };
      document.addEventListener("visibilitychange", () => {
        if (!ctx || !playing) return;
        ramp(ctx.master.gain, document.hidden ? 0 : MASTER, 0.6);
      });
      return ctx;
    })();
  }
  return loading;
}

function ramp(param: AudioParam, to: number, secs: number) {
  if (!ctx) return;
  const now = ctx.ac.currentTime;
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(to, now + secs);
}

/** Schedule one copy of the bed with fade-in/out, and the next copy before it ends. */
function voice(at: number) {
  if (!ctx || !playing) return;
  const { ac, buffer, scene } = ctx;
  const src = ac.createBufferSource();
  const g = ac.createGain();
  src.buffer = buffer;
  const dur = buffer.duration;
  // Equal-power-ish curves for the overlap.
  const n = 32;
  const up = new Float32Array(n);
  const down = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    up[i] = Math.sin(((i / (n - 1)) * Math.PI) / 2);
    down[i] = Math.cos(((i / (n - 1)) * Math.PI) / 2);
  }
  g.gain.setValueAtTime(0, at);
  g.gain.setValueCurveAtTime(up, at, XFADE);
  g.gain.setValueCurveAtTime(down, at + dur - XFADE, XFADE);
  src.connect(g).connect(scene);
  src.start(at);
  src.stop(at + dur);
  const next = at + dur - XFADE;
  timer = window.setTimeout(() => voice(next), Math.max(0, (next - ac.currentTime - 1) * 1000));
}

export async function setAmbient(on: boolean) {
  if (on) {
    playing = true;
    const c = await init();
    if (!playing) return;
    if (c.ac.state === "suspended") await c.ac.resume();
    window.clearTimeout(timer);
    voice(c.ac.currentTime + 0.05);
    ramp(c.master.gain, MASTER, 1.6);
  } else {
    playing = false;
    window.clearTimeout(timer);
    if (ctx) {
      const c = ctx;
      ramp(c.master.gain, 0, 0.8);
      window.setTimeout(() => !playing && c.ac.suspend(), 900);
    }
  }
}

/** Chapter level multiplier, 0..1. */
export function setSceneLevel(level: number) {
  sceneLevel = level;
  if (ctx) ramp(ctx.scene.gain, level, 1.2);
}
