// Publica un carrusel (2 a 10 imágenes) en Instagram con la API oficial.
//   node scripts/publicar-carrusel.mjs <caption.txt> <url1.jpg> <url2.jpg> … [--yes|--validar]
// Sin --yes no publica nada. --validar: Instagram revisa las imágenes y arma el carrusel, sin publicarlo.
// Todas las imágenes toman la proporción de la primera. Un carrusel cuenta como una sola publicación.
// https://developers.facebook.com/docs/instagram-platform/content-publishing/
// Etiquetas a otras cuentas: etiquetas.json al lado del texto, {"carrusel-1.jpg": [{"username": "cuenta", "x": 0.5, "y": 0.5}]}. Solo con el OK de Lucas.
import {existsSync, readFileSync} from 'node:fs';
import {basename, dirname, join} from 'node:path';

const GRAPH = 'https://graph.facebook.com/v25.0';
const args = process.argv.slice(2);
const flag = args.find((a) => a.startsWith('--'));
const [textoArchivo, ...urls] = args.filter((a) => !a.startsWith('--'));
const {IG_USER_ID, IG_ACCESS_TOKEN} = process.env;
if (!textoArchivo || urls.length < 2 || urls.length > 10) throw new Error('Uso: publicar-carrusel.mjs <caption.txt> <2 a 10 urls .jpg> [--yes|--validar]');
const caption = readFileSync(textoArchivo, 'utf8').trim();
const archivoEtiquetas = join(dirname(textoArchivo), 'etiquetas.json');
const etiquetas = existsSync(archivoEtiquetas) ? JSON.parse(readFileSync(archivoEtiquetas, 'utf8')) : {};
if (flag !== '--yes' && flag !== '--validar') {
  console.log(`MODO PRUEBA (carrusel): no se publica nada.\n${urls.join('\n')}\nEtiquetas: ${JSON.stringify(etiquetas)}\nTexto:\n${caption}`);
  process.exit(0);
}
if (!IG_USER_ID || !IG_ACCESS_TOKEN) throw new Error('Faltan IG_USER_ID / IG_ACCESS_TOKEN');

const api = async (path, params = {}, method = 'POST') => {
  const qs = new URLSearchParams({...params, access_token: IG_ACCESS_TOKEN});
  const json = await (await fetch(`${GRAPH}/${path}${method === 'GET' ? '?' + qs : ''}`, method === 'GET' ? {} : {method, body: qs})).json();
  if (json.error) throw new Error(`${path}: ${JSON.stringify(json.error)}`);
  return json;
};
const esperar = async (id, que) => {
  for (let i = 0; i < 40; i++) {
    const {status_code} = await api(id, {fields: 'status_code'}, 'GET');
    if (status_code === 'FINISHED') return;
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`Instagram rechazó ${que}: ${status_code}`);
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`Instagram no terminó de revisar ${que}.`);
};

const hijos = [];
for (const [i, image_url] of urls.entries()) {
  const tags = etiquetas[basename(image_url)];
  const crear = (extra = {}) => api(`${IG_USER_ID}/media`, {image_url, is_carousel_item: 'true', ...extra});
  const {id} = await (tags ? crear({user_tags: JSON.stringify(tags)}).catch((e) => {
    if (flag === '--validar') throw e; // en la validación tiene que verse como error
    console.log(`::warning::Instagram no aceptó la etiqueta de la lámina ${i + 1}; sale sin ella: ${e.message}`);
    return crear();
  }) : crear());
  if (tags) console.log(`Lámina ${i + 1}, etiquetas:`, tags.map((t) => '@' + t.username).join(' '));
  await esperar(id, `la lámina ${i + 1}`);
  hijos.push(id);
}
const {id: carrusel} = await api(`${IG_USER_ID}/media`, {media_type: 'CAROUSEL', children: hijos.join(','), caption});
await esperar(carrusel, 'el carrusel');
if (flag === '--validar') {
  console.log(`VALIDADO: Instagram aceptó el carrusel de ${hijos.length} láminas. No se publicó.`);
  process.exit(0);
}
const {id} = await api(`${IG_USER_ID}/media_publish`, {creation_id: carrusel});
// Ya está publicado: si falla pedir el enlace no es un error (si no, la corrida de respaldo lo publicaría dos veces).
const {permalink} = await api(id, {fields: 'permalink'}, 'GET').catch(() => ({}));
console.log('Publicado:', permalink ?? id);
