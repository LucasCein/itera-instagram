// Contesta por privado los comentarios que tienen una palabra de comentarios.json. Una sola respuesta por comentario y hasta 7 días después (límites de Instagram).
//   node scripts/comentarios.mjs            palabras con «activo»
//   node scripts/comentarios.mjs --prueba   solo las palabras de «prueba»
// El registro de GitHub Actions es público: nunca se imprimen nombres, textos ni identificadores.
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';

const {IG_USER_ID, IG_ACCESS_TOKEN} = process.env;
if (!IG_ACCESS_TOKEN) { console.log('Sin token: no se contestan comentarios.'); process.exit(0); }
const prueba = process.argv.includes('--prueba');
const RESPONDIDOS = 'comentarios-respondidos.json';
const palabras = JSON.parse(readFileSync('comentarios.json', 'utf8')).palabras.filter((p) => (prueba ? p.prueba : p.activo));
if (!palabras.length) { console.log('No hay palabras activas.'); process.exit(0); }

const api = async (path, params = {}, cuerpo) => {
  const url = `https://graph.facebook.com/v25.0/${path}?${new URLSearchParams(params)}`;
  const r = await fetch(url, {
    method: cuerpo ? 'POST' : 'GET', signal: AbortSignal.timeout(20000),
    headers: {Authorization: `Bearer ${IG_ACCESS_TOKEN}`, ...(cuerpo && {'Content-Type': 'application/json'})},
    ...(cuerpo && {body: JSON.stringify(cuerpo)}),
  }).then((x) => x.json());
  if (r.error) throw new Error(`${r.error.code ?? ''}/${r.error.error_subcode ?? ''} ${r.error.message}`);
  return r;
};
const limpiar = (t) => ` ${(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
const huella = (id) => createHash('sha256').update(id).digest('hex').slice(0, 16);

const respondidos = new Set(existsSync(RESPONDIDOS) ? JSON.parse(readFileSync(RESPONDIDOS, 'utf8')) : []);
const desde = Date.now() - 7 * 864e5;
const medios = (await api(`${IG_USER_ID}/media`, {fields: 'id,timestamp,comments_count', limit: '30'})).data.filter((m) => m.comments_count > 0);
let [leidos, mandados, fallidos] = [0, 0, 0];
for (const m of medios) {
  const dia = new Date(Date.parse(m.timestamp) - 3 * 36e5).toISOString().slice(0, 10); // fecha de Argentina
  const valen = palabras.filter((p) => !p.dias || p.dias.includes(dia));
  if (!valen.length) continue;
  const {data} = await api(`${m.id}/comments`, {fields: 'id,text,timestamp,from', limit: '50'});
  for (const c of data) {
    leidos++;
    if (Date.parse(c.timestamp) < desde || c.from?.id === IG_USER_ID || respondidos.has(huella(c.id))) continue;
    // Solo comentarios cortos: «¡qué linda obra hicieron el año pasado!» no es un pedido.
    const texto = limpiar(c.text);
    const p = texto.trim().split(' ').length <= 5 && valen.find((x) => texto.includes(limpiar(x.palabra)));
    if (!p) continue;
    try {
      await api(`${IG_USER_ID}/messages`, {}, {recipient: {comment_id: c.id}, message: {text: p.mensaje}});
      respondidos.add(huella(c.id)); mandados++;
    } catch (e) { fallidos++; console.log(`No se pudo mandar: ${e.message.replaceAll(c.id, '…').slice(0, 200)}`); }
  }
}
if (!prueba && mandados) writeFileSync(RESPONDIDOS, JSON.stringify([...respondidos], null, 1) + '\n');
console.log(`Publicaciones con comentarios: ${medios.length} · comentarios leídos: ${leidos} · mensajes mandados: ${mandados} · fallidos: ${fallidos}`);
if (fallidos) process.exitCode = 1;
