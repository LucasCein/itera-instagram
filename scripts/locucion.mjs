// Locuciones para los Reels de autor: node scripts/locucion.mjs locucion/<nombre>.json
// El JSON: {"voice": "Puck", "style": "cómo tiene que sonar", "lines": [{"id": "l1", "text": "..."}]}
// Genera public/locucion/<nombre>/<id>.wav (48 kHz mono) con Gemini TTS (gratis, GEMINI_API_KEY).
// Solo regenera las líneas cuyo texto cambió (guarda un registro en public/locucion/<nombre>/hecho.json).
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {basename} from 'node:path';

const file = process.argv[2];
const spec = JSON.parse(readFileSync(file, 'utf8'));
const name = basename(file, '.json');
const dir = `public/locucion/${name}`;
mkdirSync(dir, {recursive: true});
const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error('Falta GEMINI_API_KEY');
const voice = spec.voice || process.env.GEMINI_VOICE || 'Puck';
const style = spec.style || 'Español rioplatense de Argentina, con voseo y acento porteño natural. Tono cálido y cercano.';
const doneFile = `${dir}/hecho.json`;
const done = existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, 'utf8')) : {};

async function interactions(model, text) {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {'x-goog-api-key': key, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      model,
      input: [{type: 'user_input', content: [{type: 'text', text, annotations: [{type: 'speech_metadata', style}]}]}],
      response_format: {type: 'audio'},
      generation_config: {speech_config: [{voice}]},
    }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`${model} ${res.status}: ${JSON.stringify(j.error || j).slice(0, 300)}`);
  const audio = (j.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).filter((c) => c.type === 'audio').pop();
  if (!audio?.data) throw new Error(`${model}: respuesta sin audio`);
  return audio.data;
}
async function generate(model, text) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: {'x-goog-api-key': key, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      contents: [{parts: [{text: `${style}\nDecí exactamente este texto: ${text}`}]}],
      generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: voice}}}},
    }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`${model} ${res.status}: ${JSON.stringify(j.error || j).slice(0, 300)}`);
  const data = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
  if (!data) throw new Error(`${model}: respuesta sin audio`);
  return data;
}

const MODELOS = [[interactions, 'gemini-3.8-flash-tts'], [interactions, 'gemini-3.8-flash-lite-tts'],
  [generate, 'gemini-3.1-flash-tts-preview'], [generate, 'gemini-2.5-flash-preview-tts']];
for (const line of spec.lines) {
  const sig = `${voice}|${style}|${line.text}`;
  const out = `${dir}/${line.id}.wav`;
  if (done[line.id] === sig && existsSync(out)) continue;
  const errors = [];
  let ok = false;
  for (const [fn, model] of [...MODELOS]) {
    try {
      const data = await fn(model, line.text);
      const raw = `${dir}/${line.id}.raw`;
      writeFileSync(raw, Buffer.from(data, 'base64'));
      const input = data.startsWith('UklGR') ? ['-i', raw] : ['-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw];
      // recorta silencios de punta y deja 48 kHz mono
      execFileSync('ffmpeg', ['-v', 'error', '-y', ...input, '-af',
        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
        '-ar', '48000', '-ac', '1', out]);
      execFileSync('rm', ['-f', raw]);
      done[line.id] = sig;
      writeFileSync(doneFile, JSON.stringify(done, null, 1));     // lo hecho queda aunque después se corte el cupo diario
      console.log(`${line.id}: ${model}`);
      ok = true;
      break;
    } catch (e) {
      errors.push(e.message);
      if (/ 429:/.test(e.message)) MODELOS.splice(MODELOS.findIndex((m) => m[1] === model), 1);     // sin cupo por hoy: no insistir
    }
  }
  if (!ok) throw new Error(`${line.id} falló:\n${errors.join('\n')}`);
  await new Promise((r) => setTimeout(r, 1500));
}
writeFileSync(doneFile, JSON.stringify(done, null, 1));
