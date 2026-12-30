// Publica en la página de Facebook de Ítera, vía Buffer, lo mismo que ya salió en Instagram: Reel, publicación (imagen o
// carrusel) e historias.
//   node scripts/facebook-buffer.mjs [AAAA-MM-DD] [--prueba]     (sin día: hoy en Argentina; --prueba: muestra qué haría, sin publicar)
// Mira published.md: lo que figura publicado ese día en Instagram y no tiene su línea "- DIA facebook <pieza>" se publica y se
// registra. Si una corrida falla, la siguiente completa lo que quedó. Sin BUFFER_API_KEY o sin la página conectada no hace nada.
import {appendFileSync, existsSync, readFileSync} from 'node:fs';
import {basename} from 'node:path';
import {laminas} from './contenido/feed.mjs';

const args = process.argv.slice(2);
const prueba = args.includes('--prueba');
const dia = args.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a))
  || new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires'}).format(new Date());
const dir = `queue/${dia}`;
const KEY = process.env.BUFFER_API_KEY;
const q = JSON.stringify; // los valores van escritos en la consulta, como en tiktok-buffer.mjs
const dormir = (seg) => new Promise((r) => setTimeout(r, seg * 1000));

// La respuesta automática a comentarios y las @ de los clientes son de Instagram: acá se pide escribir por mensaje.
const adaptar = (t) => t
  .replace(/\s*\(@[\w.]+\)/g, '')
  .replace(/Coment[aá] [«"]([^»"]+)[»"][^\n]*/gi, (_, w) => `Escribinos ${w.toUpperCase()} por mensaje y te contamos.`)
  .replace(/por DM\b/g, 'por mensaje')
  .replace(/(^|\s)@(?=\w)/g, '$1')
  .trim();
const leerTexto = (f) => (existsSync(`${dir}/${f}`) ? adaptar(readFileSync(`${dir}/${f}`, 'utf8')) : '');

/** Qué archivos, qué texto y qué tipo de publicación le toca a cada pieza de published.md. */
function armar(nombre) {
  if (/^reel\d?$/.test(nombre)) return {tipo: 'reel', archivos: [`${dir}/${nombre}.mp4`], texto: leerTexto(`${nombre}.txt`) || leerTexto('reel.txt')};
  if (nombre === 'imagen') return {tipo: 'post', archivos: [`${dir}/post.jpg`], texto: leerTexto('post.txt')};
  if (nombre === 'carrusel') return {tipo: 'post', archivos: laminas(dia).map((f) => `${dir}/${f}`), texto: leerTexto('post.txt')};
  if (/^historia\d+$/.test(nombre)) return {tipo: 'story', archivos: [['mp4', 'jpg'].map((e) => `${dir}/${nombre}.${e}`).find(existsSync)], texto: ''};
  return null; // líneas de otras redes
}

const lineas = existsSync('published.md') ? readFileSync('published.md', 'utf8').split('\n') : [];
const salieron = [...new Set(lineas.filter((l) => l.startsWith(`- ${dia} `)).map((l) => l.slice(13).split(':')[0].trim()))];
const pendientes = salieron.filter((n) => armar(n) && !lineas.includes(`- ${dia} facebook ${n}`));
if (!pendientes.length) { console.log(`Facebook: nada pendiente del ${dia}.`); process.exit(0); }
if (prueba) {
  for (const n of pendientes) { const p = armar(n); console.log(`\n== ${n} (${p.tipo}) ${p.archivos.join(' ')}\n${p.texto}`); }
  process.exit(0);
}
if (!KEY) { console.log('Facebook: falta BUFFER_API_KEY, no publico.'); process.exit(0); }

const gql = async (query) => {
  const r = await fetch('https://api.buffer.com', {method: 'POST',
    headers: {Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json'}, body: JSON.stringify({query})});
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`Buffer ${r.status}: ${JSON.stringify(j.errors || j).slice(0, 400)}`);
  return j.data;
};
const {account} = await gql('query { account { organizations { id } } }');
const org = account.organizations[0].id;
const {channels} = await gql(`query { channels(input: {organizationId: ${q(org)}}) { id service name } }`);
const canal = channels.find((c) => c.service === 'facebook');
if (!canal) { console.log('Facebook: la página todavía no está conectada en Buffer.'); process.exit(0); }

const b64 = (s) => Buffer.from(s).toString('base64');
async function subir(archivo) {
  const datos = readFileSync(archivo);
  const r = await fetch('https://uploads.buffer.com/uploads', {method: 'POST', body: datos, headers: {
    Authorization: `Bearer ${KEY}`, 'Tus-Resumable': '1.0.0', 'Content-Type': 'application/offset+octet-stream',
    'Upload-Length': String(datos.length), 'Upload-Metadata': `filename ${b64(basename(archivo))},organizationId ${b64(org)}`}});
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new Error(`Buffer no aceptó ${archivo} (${r.status}): ${JSON.stringify(j).slice(0, 300)}`);
  return j.id;
}
const portadas = existsSync('historias/portadas.json') ? JSON.parse(readFileSync('historias/portadas.json', 'utf8')) : {};
const miniatura = Math.round((portadas[dia]?.seg ?? 1.8) * 1000); // Facebook toma la portada de un cuadro del video

let fallas = 0;
const creados = [];
for (const nombre of pendientes) {
  try {
    const {tipo, archivos, texto} = armar(nombre);
    if (!archivos.length || archivos.some((f) => !f || !existsSync(f))) throw new Error('faltan los archivos');
    const assets = [];
    for (const f of archivos) {
      const id = await subir(f);
      assets.push(f.endsWith('.mp4')
        ? `{video: {id: ${q(id)}${tipo === 'reel' ? `, metadata: {thumbnailOffset: ${miniatura}}` : ''}}}`
        : `{image: {id: ${q(id)}}}`);
    }
    const dueAt = new Date(Date.now() + 90e3).toISOString();
    const {createPost} = await gql(`mutation { createPost(input: {text: ${q(texto)}, channelId: ${q(canal.id)},
      schedulingType: automatic, mode: customScheduled, dueAt: ${q(dueAt)},
      metadata: {facebook: {type: ${tipo}}}, assets: [${assets.join(', ')}]}) {
      ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }`);
    if (!createPost?.post) throw new Error(createPost?.message || 'Buffer no creó la publicación');
    appendFileSync('published.md', `- ${dia} facebook ${nombre}\n`);
    creados.push({nombre, id: createPost.post.id});
    console.log(`Facebook: ${nombre} del ${dia} programado para ${createPost.post.dueAt}.`);
  } catch (e) {
    fallas++;
    console.log(`::warning::Facebook: no salió ${nombre} del ${dia}: ${e.message}`);
  }
}

// Buffer publica después de aceptar: se confirma que hayan salido (pocas consultas, el plan gratis tiene cupo mensual).
let faltan = creados;
for (let i = 0; i < 3 && faltan.length; i++) {
  await dormir(i ? 60 : 150);
  try {
    const siguen = [];
    for (const p of faltan) {
      const {post} = await gql(`query { post(input: {id: ${q(p.id)}}) { status externalLink error { message } } }`);
      if (post.status === 'sent') console.log(`Facebook: ${p.nombre} publicado ${post.externalLink ?? ''}`);
      else if (post.status === 'error') { fallas++; console.log(`::error::Facebook rechazó ${p.nombre}: ${post.error?.message ?? 'sin detalle'}`); }
      else siguen.push(p);
    }
    faltan = siguen;
  } catch (e) { console.log(`::warning::Facebook: no se pudo confirmar (${e.message}).`); break; }
}
if (faltan.length) console.log(`::warning::Facebook: sin confirmar todavía: ${faltan.map((p) => p.nombre).join(', ')}.`);
process.exitCode = fallas ? 1 : 0;
