// Guarda las métricas de la cuenta y de cada pieza a las 24 h, 72 h y 7 días (estrategia/metricas.md). Corre con la publicación diaria.
//   node scripts/metricas.mjs             escribe metricas/AAAA-MM-DDTHH-MM.cif (cifrado) y metricas/hecho.json
//   node scripts/metricas.mjs --prueba    solo dice qué métricas permite el token; no escribe ni muestra números
// El registro de GitHub Actions es público: acá nunca se imprimen valores.
import {createCipheriv, publicEncrypt, randomBytes} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {config} from './contenido/comun.mjs';

const {IG_USER_ID, IG_ACCESS_TOKEN} = process.env;
if (!IG_ACCESS_TOKEN) { console.log('Sin token: no se miden métricas.'); process.exit(0); }
const prueba = process.argv.includes('--prueba');
// Hay corridas de respaldo: con una foto cada tres horas alcanza.
const ultima = existsSync('metricas') ? readdirSync('metricas').filter((f) => f.endsWith('.cif')).sort().at(-1) : null;
if (!prueba && ultima && Date.now() - Date.parse(ultima.replace(/T(\d\d)-(\d\d)\.cif$/, 'T$1:$2:00Z')) < 3 * 36e5) { console.log('Las métricas ya se midieron hace un rato.'); process.exit(0); }
const api = async (path, params = {}) => {
  for (let i = 0; ; i++) {
    const r = await fetch(`https://graph.facebook.com/v25.0/${path}?${new URLSearchParams({...params, access_token: IG_ACCESS_TOKEN})}`, {signal: AbortSignal.timeout(20000)}).then((x) => x.json(), (e) => ({error: {message: e.name, is_transient: true}}));
    if (!r.error) return r;
    if (!r.error.is_transient || i === 2) throw new Error(`${r.error.code ?? ''} ${r.error.message}`);
    await new Promise((s) => setTimeout(s, 2000 * 3 ** i));
  }
};

const COMUNES = ['views', 'reach', 'likes', 'comments', 'saved', 'shares', 'reposts', 'total_interactions'];
const POR_TIPO = {
  REELS: [...COMUNES, 'ig_reels_avg_watch_time', 'ig_reels_video_view_total_time', 'reels_skip_rate'],
  FEED: [...COMUNES, 'follows', 'profile_visits', 'profile_activity'],
  STORY: ['views', 'reach', 'replies', 'shares', 'follows', 'profile_visits', 'total_interactions', 'navigation'],
};
const fallas = {};
const leerValor = (m) => m.total_value?.breakdowns ? {total: m.total_value.value, detalle: m.total_value.breakdowns.flatMap((b) => b.results ?? [])} : m.total_value?.value ?? m.values?.at(-1)?.value ?? null;

// Pide todas juntas; si una no existe para ese tipo, de a una, y anota la que falla.
async function medir(id, tipo, extra = {}, lista = POR_TIPO[tipo]) {
  const pedir = async (metric) => Object.fromEntries((await api(`${id}/insights`, {metric, ...extra})).data.map((m) => [m.name, leerValor(m)]));
  try { return await pedir(lista.join(',')); } catch (e) {
    if (/^10 /.test(e.message)) { fallas[`${tipo}: todas`] = 'el token no tiene instagram_manage_insights'; return Object.fromEntries(lista.map((m) => [m, null])); }
  }
  const r = {};
  for (const m of lista) {
    try { Object.assign(r, await pedir(m)); } catch (e) { r[m] = null; fallas[`${tipo} ${m}`] = e.message.slice(0, 140); }
  }
  return r;
}

// «Me gusta» y comentarios vienen con la publicación aunque el token no tenga permiso de estadísticas.
const conBasicas = (m, r) => ({...r, likes: r.likes ?? m.like_count ?? null, comments: r.comments ?? m.comments_count ?? null});

const ahora = Date.now();
const horas = (m) => (ahora - Date.parse(m.timestamp)) / 36e5;
const tipoDe = (m) => ({REELS: 'REELS', STORY: 'STORY'})[m.media_product_type] ?? 'FEED';
const campos = 'id,caption,media_type,media_product_type,timestamp,permalink,like_count,comments_count';
const medios = (await api(`${IG_USER_ID}/media`, {fields: campos, limit: '50'})).data;
const historias = await api(`${IG_USER_ID}/stories`, {fields: campos}).then((r) => r.data, (e) => { fallas['historias'] = e.message.slice(0, 140); return []; });

if (prueba) {
  for (const t of ['REELS', 'FEED']) {
    const m = medios.find((x) => tipoDe(x) === t);
    const r = m ? await medir(m.id, t) : {};
    console.log(`${t}: permitidas ${Object.entries(r).filter(([, v]) => v !== null).map(([k]) => k).join(', ') || 'ninguna'}`);
  }
  if (historias[0]) console.log('STORY:', Object.entries(await medir(historias[0].id, 'STORY')).filter(([, v]) => v !== null).map(([k]) => k).join(', ') || 'ninguna');
}

// La cuenta, del último día completo. follow_type separa el alcance entre quienes siguen la cuenta y quienes no.
const fin = Math.floor(ahora / 1000);
const dia = {period: 'day', metric_type: 'total_value', since: String(fin - 86400), until: String(fin)};
const cuenta = await medir(IG_USER_ID, 'CUENTA', dia, ['reach', 'views', 'profile_views', 'accounts_engaged', 'total_interactions', 'website_clicks', 'follows_and_unfollows']);
cuenta.reach_por_tipo = (await medir(IG_USER_ID, 'CUENTA por seguidor', {...dia, breakdown: 'follow_type'}, ['reach'])).reach;
Object.assign(cuenta, await api(IG_USER_ID, {fields: 'followers_count,media_count'}).then(({followers_count, media_count}) => ({followers_count, media_count}), () => ({})));

if (prueba) {
  console.log('CUENTA:', Object.entries(cuenta).filter(([, v]) => v !== null && v !== undefined).map(([k]) => k).join(', '));
  for (const [k, v] of Object.entries(fallas)) console.log(`no disponible · ${k}: ${v}`);
  process.exit(0);
}

mkdirSync('metricas', {recursive: true});
const hecho = existsSync('metricas/hecho.json') ? JSON.parse(readFileSync('metricas/hecho.json', 'utf8')) : {};
const piezas = [];
for (const m of medios) {
  const h = horas(m);
  // El corte más alto que ya cumplió. Lo publicado antes de empezar a medir entra una sola vez, con sus horas reales.
  const corte = [...config.metricas.cortesHoras].reverse().find((c) => h >= c);
  if (!corte || (hecho[m.id] ?? 0) >= corte) continue;
  const metricas = conBasicas(m, await medir(m.id, tipoDe(m)));
  piezas.push({...m, tipo: tipoDe(m), corte, horas: Math.round(h), metricas});
  // Sin estadísticas (falta de permiso o falla) el corte no se da por hecho: se vuelve a medir en la próxima corrida.
  if (metricas.reach !== null && metricas.reach !== undefined) hecho[m.id] = corte;
}
// Las historias desaparecen a las 24 h: se guarda la última foto antes de que se vayan (hay corridas a la mañana, al mediodía y a la noche).
for (const m of historias) {
  const metricas = await medir(m.id, 'STORY');
  // Adelantos, retrocesos y abandonos por separado.
  metricas.navegacion = (await medir(m.id, 'STORY por acción', {breakdown: 'story_navigation_action_type'}, ['navigation'])).navigation;
  piezas.push({...m, tipo: 'STORY', corte: 0, horas: Math.round(horas(m)), metricas});
}

const foto = JSON.stringify({momento: new Date(ahora).toISOString(), cuenta, piezas, fallas});
const [clave, iv] = [randomBytes(32), randomBytes(12)];
const c = createCipheriv('aes-256-gcm', clave, iv);
const datos = Buffer.concat([c.update(foto, 'utf8'), c.final()]);
const sobre = publicEncrypt(readFileSync('metricas/clave-publica.pem'), clave);
writeFileSync(`metricas/${new Date(ahora).toISOString().slice(0, 16).replace(':', '-')}.cif`, JSON.stringify({clave: sobre.toString('base64'), iv: iv.toString('base64'), firma: c.getAuthTag().toString('base64'), datos: datos.toString('base64')}));
writeFileSync('metricas/hecho.json', JSON.stringify(hecho, null, 1) + '\n');
console.log(`Métricas guardadas: ${piezas.length} piezas y la cuenta.${Object.keys(fallas).length ? ' No disponibles: ' + Object.keys(fallas).join(', ') : ''}`);
