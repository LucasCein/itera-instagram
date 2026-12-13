// Publica en Instagram con la API oficial (inicio de sesión unificado / Facebook Login, token de usuario del sistema).
// Uso:
//   node scripts/publish.mjs reel  <archivo.mp4> <caption.txt> [--yes]
//   node scripts/publish.mjs image <url_publica.jpg> <caption.txt> [--yes]
// Sin --yes no publica nada (modo prueba).
// Secretos (variables de entorno): IG_USER_ID, IG_ACCESS_TOKEN
import {readFileSync, statSync} from 'node:fs';

const V = 'v25.0';
const GRAPH = `https://graph.facebook.com/${V}`;
const [kind, media, captionFile, flag] = process.argv.slice(2);
const {IG_USER_ID, IG_ACCESS_TOKEN} = process.env;
if (!['reel', 'image'].includes(kind) || !media || !captionFile) {
  throw new Error('Uso: publish.mjs reel|image <archivo o url> <caption.txt> [--yes]');
}
const caption = readFileSync(captionFile, 'utf8').trim();

if (flag !== '--yes') {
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

let containerId;
if (kind === 'image') {
  ({id: containerId} = await api(`${IG_USER_ID}/media`, {image_url: media, caption}));
} else {
  // Reel: subida directa del archivo (no hace falta URL pública)
  ({id: containerId} = await api(`${IG_USER_ID}/media`, {media_type: 'REELS', upload_type: 'resumable', caption, share_to_feed: 'true'}));
  const res = await fetch(`https://rupload.facebook.com/ig-api-upload/${V}/${containerId}`, {
    method: 'POST',
    headers: {Authorization: `OAuth ${IG_ACCESS_TOKEN}`, offset: '0', file_size: String(statSync(media).size)},
    body: readFileSync(media),
  });
  const up = await res.json();
  if (!up.success) throw new Error('Falló la subida del video: ' + JSON.stringify(up));
}
console.log('Contenedor:', containerId);

for (let i = 0; i < 30; i++) {
  const {status_code} = await api(containerId, {fields: 'status_code'}, 'GET');
  console.log('Estado:', status_code);
  if (status_code === 'FINISHED') break;
  if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error('Instagram rechazó el contenido: ' + status_code);
  await new Promise((r) => setTimeout(r, 20000));
}
const {id: mediaId} = await api(`${IG_USER_ID}/media_publish`, {creation_id: containerId});
const {permalink} = await api(mediaId, {fields: 'permalink'}, 'GET');
console.log('Publicado:', permalink);
