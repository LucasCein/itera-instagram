// Arma la línea de tiempo del corto de Beto a partir de las voces: node scripts/beto/plan.mjs
// Cada frase arranca en un pulso de la música (120 BPM = 0,5 s) y las escenas se derivan de ahí.
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';

const BEAT = 0.5;
const TEMPO = 1.08; // la voz se acelera apenas para que el ritmo sea más publicitario
const spec = JSON.parse(readFileSync('locucion/beto.json', 'utf8'));
// silencio mínimo después de cada frase (segundos), para que respiren las transiciones
const gapAfter = {b1: 0.3, b2: 0.35, b3: 0.25, b4: 0.45, b5: 0.7, b6: 0.45, b7: 0.4, b8: 0.7, b9: 0.35};
const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
let t = 0.6;
const lines = [];
for (const l of spec.lines) {
  const d = dur(`public/locucion/beto/${l.id}.wav`) / TEMPO;
  const at = Math.ceil(t / (BEAT / 2) - 1e-6) * (BEAT / 2); // en corcheas
  lines.push({id: l.id, text: l.text, at, dur: +d.toFixed(3)});
  t = at + d + (gapAfter[l.id] ?? 0.2);
}
const last = lines[lines.length - 1];
const end = Math.ceil((last.at + last.dur + 1.8) / BEAT) * BEAT;
writeFileSync('src/beto/plan.json', JSON.stringify({beat: BEAT, tempo: TEMPO, end, lines}, null, 1));
console.log(lines.map((l) => `${l.id} ${l.at.toFixed(2)} +${l.dur.toFixed(2)}`).join('\n'), '\nfin', end);
