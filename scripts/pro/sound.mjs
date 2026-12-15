// Banda sonora automática para los Reels premium: música original + efectos sincronizados con cada animación,
// con la música bajando sola cuando habla la voz. Todo se sintetiza acá (sin samples de terceros: libre de licencias).
// Uso: node scripts/pro/sound.mjs queue/AAAA-MM-DD/reel.voiced.json public/audio/reel-bed.wav [semilla]
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {layout, cuesFor, modeOf, PRO_FPS, totalFrames} from '../../src/pro/timing.js';

const [, , propsFile, outFile, seedArg] = process.argv;
const props = JSON.parse(readFileSync(propsFile, 'utf8'));
const scenes = props.scenes;
const SR = 48000;
const FPS = PRO_FPS;
const total = totalFrames(scenes);
const DUR = total / FPS + 0.5;
const N = Math.ceil(DUR * SR);
let seed = 0;
for (const ch of String(seedArg ?? propsFile)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const noiseArr = (n) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = rnd() * 2 - 1; return a; };

// ---------- filtros (biquad RBJ) ----------
function biquad(x, type, f, q = 0.707) {
  const w = 2 * Math.PI * Math.min(f, SR * 0.45) / SR, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; }
  else if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }
  a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al;
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const lp = (x, f, n = 1) => { let y = x; for (let i = 0; i < n; i++) y = biquad(y, 'lp', f); return y; };
const hp = (x, f) => biquad(biquad(x, 'hp', f), 'hp', f);
const bp = (x, lo, hi) => biquad(x, 'bp', Math.sqrt(lo * hi), Math.sqrt(lo * hi) / (hi - lo));
// filtro que barre en el tiempo (por bloques)
function sweepBP(x, fcAt) {
  const y = new Float32Array(x.length), seg = 512;
  for (let i = 0; i < x.length; i += seg) {
    const fc = fcAt(i / x.length);
    y.set(bp(x.subarray(i, i + seg), fc * 0.65, fc * 1.35), i);
  }
  return y;
}

// ---------- utilidades ----------
const mk = (sec) => new Float32Array(Math.max(1, Math.floor(sec * SR)));
const env = (x, decay, attack = 0.002) => { for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= Math.min(1, t / attack) * Math.exp(-t / decay); } return x; };
const gain = (x, g) => { for (let i = 0; i < x.length; i++) x[i] *= g; return x; };
const add = (a, b, g = 1) => { for (let i = 0; i < Math.min(a.length, b.length); i++) a[i] += b[i] * g; return a; };
const sine = (sec, f) => { const x = mk(sec); for (let i = 0; i < x.length; i++) x[i] = Math.sin(2 * Math.PI * f * i / SR); return x; };
const sweep = (sec, f0, f1, curve = 4) => { const x = mk(sec); let ph = 0; for (let i = 0; i < x.length; i++) { const k = i / x.length; const f = f1 + (f0 - f1) * Math.exp(-k * curve); ph += 2 * Math.PI * f / SR; x[i] = Math.sin(ph); } return x; };
const saw = (sec, f, det = 0) => { const x = mk(sec); for (let i = 0; i < x.length; i++) x[i] = 2 * ((i * f * (1 + det) / SR) % 1) - 1; return x; };
const note = (m) => 440 * 2 ** ((m - 69) / 12);

const L = new Float32Array(N), R = new Float32Array(N); // música
const SL = new Float32Array(N), SRr = new Float32Array(N); // efectos
function place(bufL, bufR, sig, atSec, g = 1, pan = 0) {
  const i0 = Math.floor(atSec * SR);
  const gl = Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2 * g, gr = Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2 * g;
  for (let i = 0; i < sig.length; i++) {
    const j = i0 + i;
    if (j < 0) continue;
    if (j >= bufL.length) break;
    bufL[j] += sig[i] * gl; bufR[j] += sig[i] * gr;
  }
}

// ---------- instrumentos ----------
const kick = (g = 1) => { const s = env(sweep(0.45, 150, 42, 18), 0.16); add(s, env(hp(noiseArr(2000), 2500), 0.004), 0.4); return gain(s, g); };
const hat = (open) => env(hp(noiseArr(Math.floor((open ? 0.18 : 0.05) * SR)), 8000), open ? 0.06 : 0.014);
const clap = () => { const n = Math.floor(0.25 * SR); const x = env(bp(noiseArr(n), 900, 3500), 0.06); for (const d of [0.008, 0.017]) { const k = Math.floor(d * SR); const y = env(bp(noiseArr(n - k), 900, 3500), 0.01); for (let i = 0; i < y.length; i++) x[i + k] += y[i] * 0.6; } return gain(x, 0.55); };
const bass = (m, dur, cut, g) => { const x = saw(dur, note(m)); add(gain(x, 0.6), sine(dur, note(m)), 0.4); const y = lp(x, cut, 2); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] *= Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.04) * Math.exp(-t / (dur * 1.2)) * g; } return y; };
const pad = (ms, dur, cut, g) => { const x = mk(dur); for (const m of ms) for (const d of [-0.004, 0, 0.005]) add(x, saw(dur, note(m), d), 1 / (ms.length * 3)); const y = lp(x, cut, 1); for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] *= Math.min(1, t / 0.35) * Math.max(0, Math.min(1, (dur - t) / 0.4)) * g; } return y; };
const pluck = (m, g) => { const x = mk(0.22); const f = note(m); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = Math.sign(Math.sin(2 * Math.PI * f * t)) * 0.5 + Math.sin(4 * Math.PI * f * t) * 0.3; } return gain(env(lp(x, 3200), 0.07), g); };

// ---------- efectos ----------
function fx(kind) {
  switch (kind) {
    case 'key': { const n = 0.12; const b = env(sine(n, 180), 0.02); add(b, env(bp(noiseArr(n * SR), 2500, 7000), 0.006), 1.4); add(b, env(lp(noiseArr(n * SR), 900), 0.015), 0.8); return gain(b, 0.65); }
    case 'pop': return gain(env(sweep(0.14, 300, 1100, -6), 0.035), 0.5);
    case 'select': { const x = bp(noiseArr(0.22 * SR), 3000, 9000); for (let i = 0; i < x.length; i++) x[i] *= (i / x.length) ** 2 * 0.25; return x; }
    case 'whoosh': case 'whoosh_soft': case 'swipe': {
      const d = {whoosh: 0.55, whoosh_soft: 0.4, swipe: 0.3}[kind];
      const x = sweepBP(noiseArr(d * SR), (k) => 400 + 5000 * Math.sin(Math.PI * k) ** 2);
      for (let i = 0; i < x.length; i++) x[i] *= Math.sin(Math.PI * i / x.length) ** 1.5 * {whoosh: 0.9, whoosh_soft: 0.45, swipe: 0.55}[kind];
      return x;
    }
    case 'type': { const x = mk(0.6); for (let k = 0; k < 9; k++) { const c = env(bp(noiseArr(0.04 * SR), 1800, 6000), 0.006); add(x.subarray(Math.floor(k * 0.066 * SR)), c, 0.3 + 0.2 * rnd()); } return x; }
    case 'error': { const n = 0.42; const x = mk(n); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = Math.sign(Math.sin(2 * Math.PI * (t < 0.16 ? 185 : 139) * t)) * 0.5 * Math.min(1, (n - t) / 0.08); } const y = gain(lp(x, 1600), 0.45); add(y, env(sweep(n, 120, 40, 10), 0.12), 0.8); return y; }
    case 'riser': case 'riser_short': {
      const d = kind === 'riser' ? 2 : 1.2; const n = Math.floor(d * SR);
      const nz = sweepBP(noiseArr(n), (k) => 500 + 7000 * k * k); const x = new Float32Array(n); let ph = 0;
      for (let i = 0; i < n; i++) { const k = i / n; ph += 2 * Math.PI * (200 + 900 * k * k) / SR; x[i] = (Math.sin(ph) * 0.15 + nz[i] * 0.5) * k ** 2.2; }
      return gain(x, kind === 'riser' ? 1 : 0.6);
    }
    case 'impact': { const n = 2; const b = gain(env(sweep(n, 90, 32, 3), 0.5), 1.1); add(b, env(hp(noiseArr(n * SR), 3000), 0.6), 0.35); for (const f of [1046.5, 1318.5, 1568, 2093]) add(b, env(sine(n, f), 0.9), 0.05); return b; }
    case 'tick': return gain(env(sine(0.06, 2200), 0.008), 0.3);
    case 'ding': { const x = mk(1.2); for (const [f, d] of [[1567.98, 0.35], [2093, 0.25], [3136, 0.12]]) add(x, env(sine(1.2, f), d), 0.15); return x; }
    case 'data': { const n = Math.floor(0.5 * SR); const x = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const k = i / n; ph += 2 * Math.PI * (500 + 1600 * k) / SR; x[i] = Math.sin(ph) * Math.sin(Math.PI * k) * 0.11; } add(x, fx('swipe'), 0.4); return x; }
    case 'logo': { const x = mk(1.6); for (const f of [523.25, 783.99, 1046.5, 1567.98]) add(x, env(sine(1.6, f), 0.7, 0.12), 0.04); add(x, fx('whoosh_soft')); return x; }
    case 'click': { const x = env(bp(noiseArr(0.1 * SR), 2000, 6000), 0.005); add(x, env(sine(0.1, 900), 0.012), 0.5); return gain(x, 0.8); }
    default: return mk(0.01);
  }
}

// ---------- línea de tiempo ----------
const lay = layout(scenes);
lay.forEach((l, i) => {
  const s = scenes[i];
  if (i > 0) place(SL, SRr, fx(modeOf(s) !== modeOf(scenes[i - 1]) ? 'whoosh' : 'whoosh_soft'), (l.from - 4) / FPS, 1, i % 2 ? 0.2 : -0.2);
  for (const [f, k] of cuesFor(s, l.dur)) place(SL, SRr, fx(k), (l.from + f) / FPS, 0.9, k === 'pop' ? 0.1 : 0);
});

// ---------- música: 120 BPM; tonalidad y progresión cambian según la semilla ----------
const BEAT = 0.5;
const key = [0, 2, 5, -3, -2][Math.floor(rnd() * 5)];
const DARK = [[[45, [57, 60, 64]], [41, [53, 57, 60]]], [[45, [57, 60, 64]], [43, [55, 59, 62]]]][Math.floor(rnd() * 2)];
const BRIGHT = [
  [[41, [57, 60, 64, 65]], [43, [59, 62, 67]], [45, [60, 64, 67, 69]], [48, [60, 64, 67, 71]]],
  [[48, [60, 64, 67, 71]], [45, [60, 64, 67, 69]], [41, [57, 60, 65, 69]], [43, [59, 62, 67, 69]]],
  [[41, [57, 60, 64, 65]], [48, [60, 64, 67]], [43, [59, 62, 67]], [45, [60, 64, 69]]],
][Math.floor(rnd() * 3)];
const modeAt = (sec) => { const fr = sec * FPS; let m = modeOf(scenes[0]); lay.forEach((l, i) => { if (fr >= l.from + 9) m = modeOf(scenes[i]); }); return m; };
const totalBeats = Math.floor((total / FPS) / BEAT);
const endBeat = Math.max(4, totalBeats - 3); // acorde final
for (let bar = 0; bar * 4 < endBeat; bar++) {
  const b0 = bar * 4;
  const mode = modeAt(b0 * BEAT + 0.01);
  const bright = mode === 'dia';
  const [root, ch] = bright ? BRIGHT[bar % BRIGHT.length] : DARK[bar % DARK.length];
  place(L, R, pad(ch.map((m) => m + key), BEAT * 4, bright ? 2600 : 1100, bright ? 0.11 : 0.1), b0 * BEAT);
  for (let b = 0; b < 4 && b0 + b < endBeat; b++) {
    const bb = b0 + b;
    if (bar === 0 && b < 2) { place(L, R, bass(root - 12 + key, BEAT * 0.9, 220, 0.35), bb * BEAT); continue; } // entrada suave
    place(L, R, kick(bright ? 0.8 : 0.72), bb * BEAT);
    if (bright && (b === 1 || b === 3)) place(L, R, clap(), bb * BEAT, 0.75);
    for (const s16 of bright ? [0.25, 0.5, 0.75] : [0.5]) place(L, R, hat(s16 === 0.5 && bright), (bb + s16) * BEAT, s16 === 0.5 ? 0.7 : 0.5, 0.25);
    for (const e of [0, 0.5]) place(L, R, bass(root - 12 + key + (bright && e && b % 2 ? 12 : 0), BEAT * 0.45, bright ? 650 : 380, 0.38), (bb + e) * BEAT);
    if (bright) {
      const arp = ch.slice(-3).map((m) => m + 12 + key);
      place(L, R, pluck(arp[b % arp.length], 0.09), bb * BEAT, 1, 0.3);
      place(L, R, pluck(arp[(b + 1) % arp.length], 0.07), (bb + 0.5) * BEAT, 1, -0.3);
    }
  }
}
const fin = BRIGHT[0][1].map((m) => m + key);
place(L, R, pad([36 + key + 12, ...fin, fin[1] + 12], BEAT * 7, 3000, 0.15), endBeat * BEAT);
place(L, R, kick(0.9), endBeat * BEAT);
place(L, R, gain(fx('impact'), 0.3), endBeat * BEAT);

// ---------- voz: envolvente para bajar la música cuando se habla ----------
const voice = new Float32Array(N);
lay.forEach((l, i) => {
  const a = scenes[i].audio;
  if (!a) return;
  const file = `public/${a}`;
  if (!existsSync(file)) return;
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], {maxBuffer: 1 << 29});
  const pcm = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const i0 = Math.floor(l.voiceAt / FPS * SR);
  for (let k = 0; k < pcm.length && i0 + k < N; k++) voice[i0 + k] = Math.max(voice[i0 + k], Math.abs(pcm[k]));
});
const fxEnv = new Float32Array(N);
for (let i = 0; i < N; i++) fxEnv[i] = Math.max(Math.abs(SL[i]), Math.abs(SRr[i]));
const smooth = (x, att, rel) => { const y = new Float32Array(x.length); let v = 0; const a = Math.exp(-1 / (att * SR)), r = Math.exp(-1 / (rel * SR)); for (let i = 0; i < x.length; i++) { const c = x[i] > v ? a : r; v = c * v + (1 - c) * x[i]; y[i] = v; } return y; };
const vEnv = smooth(voice, 0.02, 0.35), fEnv = smooth(fxEnv, 0.005, 0.2);
const hasVoice = scenes.some((s) => s.audio);
const out = Buffer.alloc(N * 4);
let peak = 0;
const mixL = new Float32Array(N), mixR = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const duck = (1 - Math.min(0.55, vEnv[i] * 4)) * (1 - Math.min(0.3, fEnv[i] * 0.6));
  const musicLevel = hasVoice ? 0.55 : 0.9; // con voz, la música va de fondo
  const fxLevel = hasVoice ? 0.6 : 0.85;
  let l = L[i] * duck * musicLevel + SL[i] * fxLevel, r = R[i] * duck * musicLevel + SRr[i] * fxLevel;
  const fo = Math.min(1, (N - i) / (0.8 * SR));
  l = Math.tanh(l * 1.3 * fo) / Math.tanh(1.3); r = Math.tanh(r * 1.3 * fo) / Math.tanh(1.3);
  mixL[i] = l; mixR[i] = r; peak = Math.max(peak, Math.abs(l), Math.abs(r));
}
const norm = (hasVoice ? 0.5 : 0.7) / (peak || 1);
for (let i = 0; i < N; i++) { out.writeInt16LE(Math.round(mixL[i] * norm * 32767), i * 4); out.writeInt16LE(Math.round(mixR[i] * norm * 32767), i * 4 + 2); }
const header = Buffer.alloc(44);
header.write('RIFF', 0); header.writeUInt32LE(36 + out.length, 4); header.write('WAVE', 8); header.write('fmt ', 12);
header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22); header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28); header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(out.length, 40);
writeFileSync(outFile, Buffer.concat([header, out]));
console.log('Banda sonora:', outFile, (total / FPS).toFixed(1), 's');
