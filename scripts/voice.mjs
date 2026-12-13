// Genera la voz en off de cada escena y ajusta la duración al audio.
// Uso: node scripts/voice.mjs content/AAAA-MM-DD.json
// Proveedor: gemini si hay GEMINI_API_KEY (gratis); si no openai si hay OPENAI_API_KEY; si no elevenlabs si hay ELEVENLABS_API_KEY (+ ELEVENLABS_VOICE_ID), si no azure
// (AZURE_SPEECH_KEY + AZURE_SPEECH_REGION). VOICE_PROVIDER=espeak solo para pruebas locales.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {basename} from 'node:path';

const file = process.argv[2];
const props = JSON.parse(readFileSync(file, 'utf8'));
const name = basename(file, '.json');
const provider = process.env.VOICE_PROVIDER ||
  (process.env.GEMINI_API_KEY ? 'gemini' : process.env.OPENAI_API_KEY ? 'openai' : process.env.ELEVENLABS_API_KEY ? 'elevenlabs' : 'azure');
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

// Gemini (Google): plan gratuito. Prueba el endpoint nuevo y, si falla, el clásico.
const GEMINI_STYLE = 'Español rioplatense de Argentina, con voseo y acento porteño natural. ' +
  'Tono cálido, cercano y con energía, como un presentador joven de redes sociales. Ritmo ágil, sin sonar leído.';
async function gemini(text, out) {
  const key = process.env.GEMINI_API_KEY;
  const voice = process.env.GEMINI_VOICE || 'Puck';
  const raw = out.replace(/\.mp3$/, '.raw');
  const errors = [];
  const tryInteractions = async (model) => {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {'x-goog-api-key': key, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        model,
        input: [{type: 'user_input', content: [{type: 'text', text,
          annotations: [{type: 'speech_metadata', style: GEMINI_STYLE}]}]}],
        response_format: {type: 'audio'},
        generation_config: {speech_config: [{voice}]},
      }),
    });
    const j = await res.json();
    if (!res.ok) throw new Error(`${model} ${res.status}: ${JSON.stringify(j.error || j).slice(0, 300)}`);
    const audio = (j.steps || []).filter((s) => s.type === 'model_output')
      .flatMap((s) => s.content || []).filter((c) => c.type === 'audio').pop();
    if (!audio?.data) throw new Error(`${model}: respuesta sin audio`);
    writeFileSync(raw, Buffer.from(audio.data, 'base64'));
    return audio.data.startsWith('UklGR'); // "RIFF" en base64 = ya es WAV
  };
  const tryGenerate = async (model) => {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: {'x-goog-api-key': key, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        contents: [{parts: [{text: `${GEMINI_STYLE}\nDecí exactamente este texto: ${text}`}]}],
        generationConfig: {responseModalities: ['AUDIO'],
          speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: voice}}}},
      }),
    });
    const j = await res.json();
    if (!res.ok) throw new Error(`${model} ${res.status}: ${JSON.stringify(j.error || j).slice(0, 300)}`);
    const data = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (!data) throw new Error(`${model}: respuesta sin audio`);
    writeFileSync(raw, Buffer.from(data, 'base64'));
    return data.startsWith('UklGR');
  };
  const attempts = [
    () => tryInteractions(process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts'),
    () => tryInteractions('gemini-3.8-flash-lite-tts'),
    () => tryGenerate('gemini-3.1-flash-tts-preview'),
    () => tryGenerate('gemini-2.5-flash-preview-tts'),
  ];
  for (const attempt of attempts) {
    try {
      const isWav = await attempt();
      const input = isWav ? ['-i', raw] : ['-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw];
      execFileSync('ffmpeg', ['-v', 'error', '-y', ...input, '-b:a', '128k', out]);
      return;
    } catch (e) { errors.push(e.message); }
  }
  throw new Error('Gemini TTS falló:\n' + errors.join('\n'));
}

async function openai(text, out) {
  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
      voice: process.env.OPENAI_VOICE || 'ash',
      input: text,
      instructions: 'Hablá en español rioplatense de Argentina, con voseo y acento porteño natural. ' +
        'Tono cálido, cercano y con energía, como un presentador joven de redes sociales. Ritmo ágil, sin sonar leído.',
      response_format: 'mp3',
    }),
  });
  if (!res.ok) throw new Error(`OpenAI TTS ${res.status}: ${await res.text()}`);
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
}

async function elevenlabs(text, out) {
  const voice = process.env.ELEVENLABS_VOICE_ID;
  if (!voice) throw new Error('Falta ELEVENLABS_VOICE_ID');
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: {'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json'},
    body: JSON.stringify({text, model_id: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2',
      voice_settings: {stability: 0.45, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true}}),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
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
  if (provider === 'espeak') espeak(s.say, out);
  else if (provider === 'gemini') await gemini(s.say, out);
  else if (provider === 'openai') await openai(s.say, out);
  else if (provider === 'elevenlabs') await elevenlabs(s.say, out);
  else await azure(s.say, out);
  const d = duration(out);
  s.audio = rel;
  s.seconds = Math.max(s.minSeconds || 0, Math.round((d + 0.5) * 10) / 10);
  console.log(`escena ${i}: ${d.toFixed(1)}s de voz`);
}
const outFile = file.replace(/\.json$/, '.voiced.json');
writeFileSync(outFile, JSON.stringify(props, null, 2));
console.log('Listo:', outFile, '· total', props.scenes.reduce((a, s) => a + s.seconds, 0).toFixed(1), 's');
