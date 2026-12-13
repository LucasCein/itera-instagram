// Genera la voz en off de cada escena y ajusta la duración al audio.
// Uso: node scripts/voice.mjs content/AAAA-MM-DD.json
// Proveedor: VOICE_PROVIDER=azure (por defecto) o espeak (voz robótica, solo para probar).
// Azure necesita AZURE_SPEECH_KEY y AZURE_SPEECH_REGION (guardarlas como secretos).
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {basename} from 'node:path';

const file = process.argv[2];
const props = JSON.parse(readFileSync(file, 'utf8'));
const name = basename(file, '.json');
const provider = process.env.VOICE_PROVIDER || 'azure';
const VOICE = process.env.AZURE_VOICE || 'es-AR-TomasNeural';
mkdirSync('public/audio', {recursive: true});

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function azure(text, out) {
  const {AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region} = process.env;
  if (!key || !region) throw new Error('Faltan AZURE_SPEECH_KEY / AZURE_SPEECH_REGION');
  const ssml = `<speak version="1.0" xml:lang="es-AR"><voice name="${VOICE}"><prosody rate="+8%">${esc(text)}</prosody></voice></speak>`;
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3', 'User-Agent': 'itera-reels'},
    body: ssml,
  });
  if (!res.ok) throw new Error(`Azure TTS ${res.status}: ${await res.text()}`);
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
}

function espeak(text, out) {
  const wav = out.replace(/\.mp3$/, '.wav');
  execFileSync('espeak-ng', ['-v', 'es-419', '-s', '165', '-w', wav, text]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, out]);
}

const duration = (f) => parseFloat(execFileSync('ffprobe',
  ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

for (const [i, s] of props.scenes.entries()) {
  if (!s.say) continue;
  const rel = `audio/${name}-${i}.mp3`;
  const out = `public/${rel}`;
  if (provider === 'espeak') espeak(s.say, out); else await azure(s.say, out);
  const d = duration(out);
  s.audio = rel;
  s.seconds = Math.max(s.minSeconds || 0, Math.round((d + 0.5) * 10) / 10);
  console.log(`escena ${i}: ${d.toFixed(1)}s de voz`);
}
const outFile = file.replace(/\.json$/, '.voiced.json');
writeFileSync(outFile, JSON.stringify(props, null, 2));
console.log('Listo:', outFile, '· total', props.scenes.reduce((a, s) => a + s.seconds, 0).toFixed(1), 's');
