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

// ---------- música: base compuesta por nosotros (scripts/estudio/bases.py), con onda y sin tapar la voz (Lucas, 25/12) ----------
// El Reel puede elegir una con "base" en su JSON (beat, funk, lofi, tech, curioso, acustico, latino, emotivo, jazz, fanfarria); si no, rota por día.
const BASES = ['tech', 'jazz', 'beat', 'curioso', 'funk', 'emotivo', 'latino', 'acustico', 'lofi', 'fanfarria'];
const dia = String(seedArg ?? propsFile).match(/\d{4}-\d{2}-\d{2}/)?.[0];
const base = BASES.includes(props.base) ? props.base : BASES[dia ? Math.floor(Date.parse(dia) / 86400000) % BASES.length : seed % BASES.length];
{
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-stream_loop', '-1', '-i', `public/music/base-${base}.mp3`, '-t', String(DUR), '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-'], {maxBuffer: 1 << 29});
  const pcm = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  for (let i = 0; i < N && i * 2 + 1 < pcm.length; i++) { L[i] = pcm[i * 2]; R[i] = pcm[i * 2 + 1]; }
}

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
const hasVoice = scenes.some((s) => s.audio) && voice.some((v) => v > 0.01);
const rms = (x, on) => { let a = 0, n = 0; for (let i = 0; i < x.length; i++) if (!on || on[i]) { a += x[i] * x[i]; n++; } return Math.sqrt(a / Math.max(1, n)); };
// Dónde se habla: se adelanta 0,18 s a cada frase y no vuelve a subir en pausas de menos de 0,7 s.
const habla = new Uint8Array(N);
let ultimo = -SR;
for (let i = 0; i < N; i++) if (voice[i] > 0.02) { habla.fill(1, Math.max(0, i - ultimo < 0.7 * SR ? ultimo : Math.floor(i - 0.18 * SR)), i + 1); ultimo = i; }
const nVoz = rms(voice, habla), nMus = (rms(L) + rms(R)) / 2 || 1;
// Música 17 dB por debajo de la voz mientras se habla y 8 dB por debajo en las pausas. Sin voz, a nivel normal.
const bajo = nVoz * 10 ** (-17 / 20) / nMus, alto = hasVoice ? nVoz * 10 ** (-8 / 20) / nMus : 0.16 / nMus;
let picoFx = 0;
for (let i = 0; i < N; i++) picoFx = Math.max(picoFx, Math.abs(SL[i]), Math.abs(SRr[i]));
const gFx = Math.min(1, (hasVoice ? 0.26 : 0.5) / (picoFx || 1));
const out = Buffer.alloc(N * 4);
const kB = Math.exp(-1 / (0.05 * SR)), kS = Math.exp(-1 / (0.3 * SR));
let g = hasVoice && habla[0] ? bajo : alto;
for (let i = 0; i < N; i++) {
  const meta = hasVoice && habla[i] ? bajo : alto, k = meta < g ? kB : kS;
  g = k * g + (1 - k) * meta;
  const fo = Math.min(1, (N - i) / (0.8 * SR));
  const m = (x, f) => Math.max(-0.95, Math.min(0.95, (x * g + f * gFx) * fo));
  out.writeInt16LE(Math.round(m(L[i], SL[i]) * 32767), i * 4); out.writeInt16LE(Math.round(m(R[i], SRr[i]) * 32767), i * 4 + 2);
}
const header = Buffer.alloc(44);
header.write('RIFF', 0); header.writeUInt32LE(36 + out.length, 4); header.write('WAVE', 8); header.write('fmt ', 12);
header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22); header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28); header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(out.length, 40);
writeFileSync(outFile, Buffer.concat([header, out]));
console.log('Banda sonora:', outFile, (total / FPS).toFixed(1), 's · música:', base);
