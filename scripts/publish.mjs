// Publica en Instagram con la API oficial (inicio de sesión unificado / Facebook Login, token de usuario del sistema).
// Uso:
//   node scripts/publish.mjs reel  <archivo.mp4> <caption.txt> [--yes|--validar]
//       PORTADA=<url pública .jpg>  portada del Reel · MINIATURA=<ms>  cuadro del video si no hay portada (sin nada: el primero)
//       Si Instagram rechaza la portada, el Reel sale igual, sin ella.
//   node scripts/publish.mjs image <url_publica.jpg> <caption.txt> [--yes]
//   node scripts/publish.mjs story <url_publica.jpg | archivo.mp4> [--yes|--validar]
// Sin --yes no publica nada (modo prueba). --validar le hace revisar el contenido a Instagram, sin publicarlo.
// Las historias no llevan texto ni stickers: la API de Meta no los admite.
// Secretos (variables de entorno): IG_USER_ID, IG_ACCESS_TOKEN
import {readFileSync, statSync} from 'node:fs';

const V = 'v25.0';
const GRAPH = `https://graph.facebook.com/${V}`;
const args = process.argv.slice(2);
const flag = args.find((a) => a.startsWith('--'));
const [kind, media, captionFile] = args.filter((a) => !a.startsWith('--'));
const {IG_USER_ID, IG_ACCESS_TOKEN} = process.env;
if (!['reel', 'image', 'story'].includes(kind) || !media || (kind !== 'story' && !captionFile)) {
  throw new Error('Uso: publish.mjs reel|image <archivo o url> <caption.txt> [--yes] · publish.mjs story <url> [--yes|--validar]');
}
const caption = kind === 'story' ? '' : readFileSync(captionFile, 'utf8').trim();

if (flag !== '--yes' && flag !== '--validar') {
  console.log(`MODO PRUEBA (${kind}): no se publica nada.\nMedia: ${media}\nCaption:\n${caption}`);
  process.exit(0);
}
if (!IG_USER_ID || !IG_ACCESS_TOKEN) throw new Error('Faltan IG_USER_ID / IG_ACCESS_TOKEN');

const api = async (path, params = {}, method = 'POST') => {
  const qs = new URLSearchParams({...params, access_token: IG_ACCESS_TOKEN});
  const res = await fetch(`${GRAPH}/${path}${method === 'GET' ? '?' + qs : ''}`, method === 'GET' ? {} : {method, body: qs});
  const json = await res.json();
  if (json.error) throw new Error(`${path}: ${JSON.stringify(json.error)}`);
  return json;
};

async function crear(tapa) {
  if (kind === 'image') return (await api(`${IG_USER_ID}/media`, {image_url: media, caption})).id;
  if (kind === 'story' && !media.endsWith('.mp4')) return (await api(`${IG_USER_ID}/media`, {media_type: 'STORIES', image_url: media})).id;
  // Videos: subida directa del archivo (no hace falta URL pública)
  const datos = kind === 'story' ? {media_type: 'STORIES'} : {media_type: 'REELS', caption, share_to_feed: 'true', ...tapa};
  const {id} = await api(`${IG_USER_ID}/media`, {...datos, upload_type: 'resumable'});
  const res = await fetch(`https://rupload.facebook.com/ig-api-upload/${V}/${id}`, {
    method: 'POST',
    headers: {Authorization: `OAuth ${IG_ACCESS_TOKEN}`, offset: '0', file_size: String(statSync(media).size)},
    body: readFileSync(media),
  });
  const up = await res.json();
  if (!up.success) throw new Error('Falló la subida del video: ' + JSON.stringify(up));
  return id;
}

let listo = false;
async function preparar(tapa) {
  const id = await crear(tapa);
  console.log('Contenedor:', id);
  for (let i = 0; i < 30 && !listo; i++) {
    const {status_code} = await api(id, {fields: 'status_code'}, 'GET');
    console.log('Estado:', status_code);
    if (status_code === 'FINISHED') { listo = true; break; }
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error('Instagram rechazó el contenido: ' + status_code);
    await new Promise((r) => setTimeout(r, 20000));
  }
  return id;
}

const {PORTADA, MINIATURA} = process.env;
const tapa = kind !== 'reel' ? {} : PORTADA ? {cover_url: PORTADA} : MINIATURA ? {thumb_offset: MINIATURA} : {};
let containerId;
try {
  containerId = await preparar(tapa);
  if (kind === 'reel') console.log('Portada:', JSON.stringify(tapa));
} catch (e) {
  // Todavía no se publicó nada: solo se prepara de nuevo, sin portada.
  if (!Object.keys(tapa).length || flag === '--validar') throw e;
  console.log(`::warning::No se pudo usar la portada (${e.message}). Sigo sin ella.`);
  containerId = await preparar({});
}
if (flag === '--validar') {
  if (!listo) throw new Error('Instagram no terminó de revisar el contenido.');
  console.log('VALIDADO: Instagram aceptó el contenido. No se publicó.');
  process.exit(0);
}
const {id: mediaId} = await api(`${IG_USER_ID}/media_publish`, {creation_id: containerId});
// Ya está publicado: si falla pedir el enlace no es un error (si no, la corrida de respaldo lo publicaría dos veces).
const {permalink} = await api(mediaId, {fields: 'permalink'}, 'GET').catch(() => ({}));
console.log('Publicado:', permalink ?? mediaId);
