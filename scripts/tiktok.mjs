// Manda el Reel recién publicado al Telegram de Itera, listo para subirlo a TikTok con un toque.
// TikTok no deja publicar en público desde apps sin auditar, así que el video llega al celular
// con su texto aparte (para copiar y pegar) y se publica desde la app de TikTok.
// Uso: node scripts/tiktok.mjs <archivo.mp4> <caption.txt> [etiqueta]
// Secretos: TELEGRAM_BOT_TOKEN (de @BotFather) y TELEGRAM_CHAT_ID (opcional: si falta, se toma
// del último mensaje que le escribiste al bot). Sin token no hace nada y no frena la publicación.
import {readFileSync, statSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const [mp4, captionFile, label = ''] = process.argv.slice(2);
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) { console.log('TikTok: falta TELEGRAM_BOT_TOKEN, no se manda el video al celular.'); process.exit(0); }
const api = `https://api.telegram.org/bot${token}`;

let chat = process.env.TELEGRAM_CHAT_ID;
if (!chat) {
  const up = await (await fetch(`${api}/getUpdates`)).json();
  const last = (up.result || []).map((u) => u.message || u.channel_post).filter(Boolean).pop();
  if (!last) throw new Error('escribile cualquier cosa al bot de Telegram para que sepa a quién mandarle los videos.');
  chat = String(last.chat.id);
  console.log(`TikTok: chat de Telegram detectado (${chat}). Conviene guardarlo como TELEGRAM_CHAT_ID.`);
}

// Los bots de Telegram aceptan videos de hasta 50 MB: si pesa más, se comprime solo para el envío.
let file = mp4;
if (statSync(mp4).size > 48e6) {
  file = mp4.replace(/\.mp4$/, '.tiktok.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-c:v', 'libx264', '-preset', 'medium', '-b:v', '5M', '-maxrate', '6M', '-bufsize', '12M',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', file]);
}

const caption = existsSync(captionFile) ? readFileSync(captionFile, 'utf8').trim() : '';
const form = new FormData();
form.append('chat_id', chat);
form.append('supports_streaming', 'true');
form.append('caption', `🎬 Para TikTok ${label}\n1) Guardá el video  2) Subilo en TikTok  3) Pegá el texto del mensaje de abajo`);
form.append('video', new Blob([readFileSync(file)], {type: 'video/mp4'}), file.split('/').pop());
const sent = await (await fetch(`${api}/sendVideo`, {method: 'POST', body: form})).json();
if (!sent.ok) throw new Error(`Telegram rechazó el video: ${sent.description}`);

if (caption) {
  const r = await (await fetch(`${api}/sendMessage`, {method: 'POST', headers: {'content-type': 'application/json'},
    body: JSON.stringify({chat_id: chat, text: caption.slice(0, 4000)})})).json();
  if (!r.ok) throw new Error(`Telegram rechazó el texto: ${r.description}`);
}
console.log('TikTok: video y texto enviados al Telegram.');
