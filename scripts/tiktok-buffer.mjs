// Publica en TikTok, vía Buffer (programador aprobado por TikTok), el Reel que acaba de salir en Instagram.
// Uso: node scripts/tiktok-buffer.mjs out/AAAA-MM-DD-reel.mp4 [...]
// El texto sale de queue/AAAA-MM-DD/<reel>.txt, adaptado a TikTok. Registra "- DIA tiktok <reel>" en published.md
// para no repetir. Sin BUFFER_API_KEY no hace nada.
// Métricas: node scripts/tiktok-buffer.mjs --metricas  → metricas/tiktok/ultimo.cif (cifrado como el resto: el repo es público).
// Se abren con scripts/metricas-leer.mjs, que deja tiktok.json junto a las de Instagram.
import {readFileSync, existsSync, appendFileSync, statSync, writeFileSync, mkdirSync} from 'node:fs';
import {createCipheriv, publicEncrypt, randomBytes} from 'node:crypto';
import {basename} from 'node:path';

const KEY = process.env.BUFFER_API_KEY;
if (!KEY) { console.log('TikTok: falta BUFFER_API_KEY, no publico en TikTok.'); process.exit(0); }

const gql = async (query, variables = {}) => {
  const r = await fetch('https://api.buffer.com', {method: 'POST',
    headers: {Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({query, variables})});
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`Buffer ${r.status}: ${JSON.stringify(j.errors || j).slice(0, 400)}`);
  return j.data;
};

const {account} = await gql('query { account { organizations { id } } }');
const org = account.organizations[0].id;
const q = JSON.stringify; // los ids van escritos en la consulta (evita depender de los nombres de tipos del esquema)
const {channels} = await gql(`query { channels(input: {organizationId: ${q(org)}}) { id service name } }`);
const canal = channels.find((c) => c.service === 'tiktok');
if (!canal) throw new Error('No hay un canal de TikTok conectado en Buffer.');

if (process.argv[2] === '--metricas') {
  const {posts} = await gql(`query { posts(first: 30, input: {organizationId: ${q(org)}, filter: {status: [sent], channelIds: [${q(canal.id)}]}}) {
    edges { node { id text dueAt metrics { type name value unit } metricsUpdatedAt } } } }`);
  const filas = posts.edges.map(({node: p}) => ({fecha: p.dueAt, texto: (p.text || '').split('\n')[0].slice(0, 80),
    metricas: Object.fromEntries((p.metrics || []).map((m) => [m.type || m.name, m.value])), actualizado: p.metricsUpdatedAt}));
  const foto = JSON.stringify({momento: new Date().toISOString(), red: 'tiktok', piezas: filas});
  const [clave, iv] = [randomBytes(32), randomBytes(12)];
  const c = createCipheriv('aes-256-gcm', clave, iv);
  const datos = Buffer.concat([c.update(foto, 'utf8'), c.final()]);
  const sobre = publicEncrypt(readFileSync('metricas/clave-publica.pem'), clave);
  mkdirSync('metricas/tiktok', {recursive: true});
  writeFileSync('metricas/tiktok/ultimo.cif', JSON.stringify({clave: sobre.toString('base64'), iv: iv.toString('base64'),
    firma: c.getAuthTag().toString('base64'), datos: datos.toString('base64')}));
  console.log(`Métricas de TikTok guardadas (cifradas): ${filas.length} publicaciones.`);
  process.exit(0);
}

// En TikTok no está la respuesta automática a comentarios ni las @ de Instagram: el cierre pide escribir por mensaje.
const adaptar = (t) => t
  .replace(/\s*\(@[\w.]+\)/g, '')
  .replace(/Coment[aá] «([^»]+)»[^\n]*/gi, (_, w) => `Escribinos ${w.toUpperCase()} por mensaje y te contamos.`)
  .replace(/Coment[aá] "([^"]+)"[^\n]*/gi, (_, w) => `Escribinos ${w.toUpperCase()} por mensaje y te contamos.`)
  .trim().slice(0, 2200);

const hechos = existsSync('published.md') ? readFileSync('published.md', 'utf8') : '';
for (const mp4 of process.argv.slice(2)) {
  const m = basename(mp4).match(/^(\d{4}-\d{2}-\d{2})-(reel\d?)\.mp4$/);
  if (!m) continue;
  const [, dia, nombre] = m;
  const marca = `- ${dia} tiktok ${nombre}`;
  if (hechos.split('\n').includes(marca)) { console.log(`TikTok: ${nombre} del ${dia} ya estaba publicado.`); continue; }
  const txt = `queue/${dia}/${nombre}.txt`;
  const texto = adaptar(existsSync(txt) ? readFileSync(txt, 'utf8') : '');

  // Subida del video a Buffer (tus, un solo pedido: hasta 100 MB).
  const b64 = (s) => Buffer.from(s).toString('base64');
  const up = await fetch('https://uploads.buffer.com/uploads', {method: 'POST', body: readFileSync(mp4), headers: {
    Authorization: `Bearer ${KEY}`, 'Tus-Resumable': '1.0.0', 'Content-Type': 'application/offset+octet-stream',
    'Upload-Length': String(statSync(mp4).size), 'Upload-Metadata': `filename ${b64(basename(mp4))},organizationId ${b64(org)}`}});
  const asset = await up.json().catch(() => ({}));
  if (!up.ok || !asset.id) throw new Error(`Buffer no aceptó el video (${up.status}): ${JSON.stringify(asset).slice(0, 300)}`);

  // Sale enseguida: se programa para dentro de 2 minutos.
  const dueAt = new Date(Date.now() + 2 * 60e3).toISOString();
  const thumb = Number(process.env.MINIATURA || 1800);
  const {createPost} = await gql(`mutation { createPost(input: {text: ${q(texto)}, channelId: ${q(canal.id)},
    schedulingType: automatic, mode: customScheduled, dueAt: ${q(dueAt)},
    assets: [{video: {id: ${q(asset.id)}, metadata: {thumbnailOffset: ${thumb}}}}]}) {
    ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }`);
  if (!createPost?.post) throw new Error(`Buffer no creó la publicación: ${createPost?.message}`);
  appendFileSync('published.md', marca + '\n');
  console.log(`TikTok: ${nombre} del ${dia} programado en Buffer para ${createPost.post.dueAt}.`);
}
