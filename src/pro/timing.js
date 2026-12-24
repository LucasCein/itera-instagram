// Tiempos compartidos entre las escenas (React) y el generador de sonido (Node).
// Todo en cuadros a 60 fps. Si cambiás un tiempo acá, la animación y su efecto de sonido se mueven juntos.
export const PRO_FPS = 60;
export const OVERLAP = 18; // cuadros de transición entre escenas

// Duración mínima de cada tipo de escena (segundos) para que la animación se lea completa.
export const MIN_SECONDS = {
  hook: 2.6, bigtext: 2.2, cta: 4.2, project: 4, storm: 3.2, chat: 3.6, loading: 3.4, compare: 3.6, calendar: 3.4,
  phone: 3.2, flow: 3.4, ecommerce: 3.8, sheet: 3, clock: 2.8, automation: 3.4, slider: 3, steps: 3.4, search: 3.6,
  problem: 3.4, dashboard: 3.4, boxes: 3.6, stat: 3, chaos: 5,
  cartel: 2.6, grilla: 3.4, lista: 2.6, pila: 2.8, columnas: 4,
};

// Luz por defecto: noche para el problema, día para la solución.
export const DEFAULT_MODE = {
  hook: 'noche', bigtext: 'noche', cta: 'noche', storm: 'noche', loading: 'noche', clock: 'noche', problem: 'noche', chaos: 'noche',
  compare: 'noche', slider: 'noche', stat: 'noche',
  project: 'dia', chat: 'dia', calendar: 'dia', phone: 'dia', flow: 'dia', ecommerce: 'dia', automation: 'dia', steps: 'dia',
  search: 'dia', dashboard: 'dia', boxes: 'dia',
  cartel: 'dia', grilla: 'dia', lista: 'dia', pila: 'dia', columnas: 'dia',
};
export const modeOf = (s) => s.mode || (s.type === 'sheet' ? (s.mode === 'ok' ? 'dia' : 'noche') : DEFAULT_MODE[s.type]) || 'dia';

// Visual del gancho según de qué habla.
export const hookVisual = (s) => {
  if (s.visual) return s.visual;
  const t = `${s.text || ''} ${s.say || ''}`.toLowerCase();
  if (/copi|excel|planilla|pasar datos|cargar/.test(t)) return 'keys';
  if (/whatsapp|mensaje|consulta|respond|chat|clientes te escrib/.test(t)) return 'notifs';
  if (/stock|inventario|mercader/.test(t)) return 'stock';
  if (/google|busca|encuentra/.test(t)) return 'search';
  if (/turno|agenda|reserva|cita/.test(t)) return 'calendar';
  if (/web|página|pagina|sitio|tienda online/.test(t)) return 'browser';
  if (/hora|tiempo|semana|día/.test(t)) return 'clock';
  return 'orbs';
};

const spread = (n, a, b) => Array.from({length: n}, (_, i) => Math.round(a + (n <= 1 ? 0 : (i * (b - a)) / (n - 1))));
const len = (x) => (Array.isArray(x) ? x.length : 0);

// Momentos clave de cada escena (cuadros desde que empieza). d = duración de la escena.
export const T = {
  hook: (d, s) => {
    const v = hookVisual(s);
    if (v === 'keys') {
      const presses = [];
      let t = 10, gap = 28;
      while (t < d - 24 && presses.length < 16) { presses.push(Math.round(t)); t += gap; gap = Math.max(5, gap * 0.8); }
      return {v, presses};
    }
    if (v === 'notifs') return {v, items: spread(6, 12, Math.max(60, d * 0.62))};
    return {v, beat: 20, items: spread(4, 14, Math.max(50, d * 0.5))};
  },
  bigtext: () => ({}),
  cta: (d) => ({button: Math.round(Math.min(100, d * 0.32)), click: Math.round(Math.min(160, d * 0.55))}),
  project: (d, s) => ({points: spread(len(s.points), Math.round(d * 0.3), Math.round(d * 0.62))}),
  storm: (d, s) => ({items: spread(Math.max(5, len(s.items) * 2), 10, Math.max(40, d * 0.66))}),
  chat: (d, s) => ({msgs: spread(len(s.messages) || 1, 16, Math.max(40, d * 0.7))}),
  loading: (d) => ({stall: Math.round(d * 0.3), fail: Math.round(d * 0.62)}),
  compare: (d, s) => ({rows: spread(Math.max(len(s.before), len(s.after)), 22, Math.round(d * 0.42)), slide: [Math.round(d * 0.48), Math.round(d * 0.66)]}),
  calendar: (d) => ({slots: spread(8, 18, Math.round(d * 0.6)), note: Math.round(d * 0.68)}),
  phone: (d, s) => ({items: spread(len(s.notifications) || 1, 18, Math.max(50, d * 0.62))}),
  flow: (d, s) => ({steps: spread(len(s.steps) || 3, 24, Math.max(60, d - 70))}),
  ecommerce: (d) => ({tap: Math.round(d * 0.24), cart: Math.round(d * 0.32), pay: Math.round(d * 0.5), ok: Math.round(d * 0.62)}),
  sheet: (d) => ({cells: spread(8, 14, Math.round(d * 0.6))}),
  clock: (d) => ({ticks: spread(Math.max(3, Math.floor(d / 30)), 10, d - 20)}),
  automation: (d, s) => ({nodes: spread(len(s.nodes) || 3, 24, Math.max(60, d - 70))}),
  slider: (d) => ({slide: [Math.round(d * 0.28), Math.round(d * 0.58)]}),
  steps: (d, s) => ({steps: spread(len(s.steps) || 3, 22, Math.max(50, d * 0.66))}),
  search: (d, s) => {
    const q = (s.query || '').length;
    const typeEnd = 16 + q * 2;
    return {typeEnd, results: typeEnd + 12, highlight: Math.round(Math.max(typeEnd + 40, d * 0.6))};
  },
  problem: (d, s) => ({items: spread(len(s.items) || 3, 18, Math.max(50, d * 0.62))}),
  dashboard: (d) => ({kpi: 18, chart: 30, alert: Math.round(d * 0.62)}),
  boxes: (d) => ({sales: spread(4, 24, Math.round(d * 0.52)), alert: Math.round(d * 0.62)}),
  stat: (d) => ({roll: [18, Math.round(18 + d * 0.45)]}),
  cartel: (d) => ({tacha: Math.round(d * 0.55)}),
  grilla: (d, s) => {
    const filas = spread(len(s.rows) || 1, 20, Math.round(d * 0.62));
    const hueco = filas.length > 1 ? filas[1] - filas[0] : 40;
    return {filas, paso: Math.max(1, Math.floor((hueco * 0.9) / (s.cells ?? 10)))};
  },
  lista: (d, s) => {
    const nuevos = Math.max(1, len(s.items) - (s.desde ?? 0));
    const entra = spread(nuevos, 14, Math.max(40, d * 0.6));
    return {items: (s.items || []).map((_, i) => (s.listos || i < (s.desde ?? 0) ? 0 : entra[i - (s.desde ?? 0)])), tilde: Math.round(d * (s.listos ? 0.3 : 0.75))};
  },
  pila: (d, s) => ({items: spread(len(s.items) || 1, 6, Math.max(50, d * 0.72)), junta: Math.round(d * 0.2)}),
  columnas: (d, s) => ({items: spread(len(s.items) || 1, 8, Math.round(d * 0.44)), separa: Math.round(d * 0.62)}),
  chaos: (d) => ({w2: Math.round(d * 0.17), w3: Math.round(d * 0.42), sel: Math.round(d * 0.16), fly1: Math.round(d * 0.25),
    type1: Math.round(d * 0.34), fly2: Math.round(d * 0.5), type2: Math.round(d * 0.6), err: Math.round(d * 0.7)}),
};

// Efectos de sonido de cada escena: [cuadro, efecto].
export const cuesFor = (s, d) => {
  const t = T[s.type] ? T[s.type](d, s) : {};
  const c = [];
  const each = (arr, k) => (arr || []).forEach((p) => c.push([p, k]));
  switch (s.type) {
    case 'hook': each(t.presses, 'key'); if (t.v === 'notifs') each(t.items, 'pop'); else if (!t.presses) { c.push([10, 'riser_short']); c.push([t.items?.[t.items.length - 1] ?? 60, 'ding']); } break;
    case 'bigtext': c.push([4, 'whoosh_soft']); break;
    case 'cta': c.push([0, 'logo']); if (s.sub !== false) c.push([t.button, 'pop'], [t.click, 'click']); break;
    case 'project': each(t.points, 'pop'); break;
    case 'storm': each(t.items, 'pop'); break;
    case 'chat': t.msgs.forEach((p, i) => c.push([p, i === t.msgs.length - 1 ? 'ding' : 'pop'])); break;
    case 'loading': c.push([t.fail, 'error']); break;
    case 'compare': each(t.rows, 'tick'); c.push([t.slide[0], 'whoosh'], [t.slide[1], 'ding']); break;
    case 'calendar': each(t.slots, 'tick'); c.push([t.note, 'ding']); break;
    case 'phone': each(t.items, 'pop'); break;
    case 'flow': t.steps.forEach((p, i) => c.push([p, 'data'], [p + 30, i === t.steps.length - 1 ? 'ding' : 'tick'])); break;
    case 'automation': t.nodes.forEach((p, i) => c.push([p, 'data'], [p + 30, i === t.nodes.length - 1 ? 'ding' : 'tick'])); break;
    case 'ecommerce': c.push([t.tap, 'click'], [t.cart, 'pop'], [t.pay, 'click'], [t.ok, 'ding']); break;
    case 'sheet': each(t.cells, s.mode === 'ok' ? 'tick' : 'select'); if (s.mode !== 'ok') c.push([t.cells[t.cells.length - 1] + 10, 'error']); break;
    case 'clock': each(t.ticks, 'tick'); break;
    case 'slider': c.push([t.slide[0], 'whoosh'], [t.slide[1], 'ding']); break;
    case 'steps': each(t.steps, 'pop'); break;
    case 'search': c.push([16, 'type'], [t.results, 'pop'], [t.highlight, s.found === false ? 'error' : 'ding']); break;
    case 'problem': each(t.items, 'pop'); break;
    case 'dashboard': c.push([t.kpi, 'data'], [t.alert, 'ding']); break;
    case 'boxes': each(t.sales, 'tick'); c.push([t.alert, 'pop']); break;
    case 'stat': c.push([t.roll[0], 'riser_short'], [t.roll[1], 'ding']); break;
    case 'cartel': c.push([t.tacha, 'whoosh_soft']); break;
    case 'grilla': each(t.filas, 'tick'); break;
    case 'lista': if (!s.listos) each(t.items.slice(s.desde ?? 0), 'tick'); if (len(s.tildar)) c.push([t.tilde, 'ding']); break;
    case 'pila': if (s.junta) c.push([t.junta, 'whoosh'], [t.junta + 26, 'ding']); else each(t.items, 'pop'); break;
    case 'columnas': each(t.items, 'pop'); c.push([t.separa, 'whoosh'], [t.separa + 36, 'ding']); break;
    case 'chaos': c.push([22, 'pop'], [t.sel, 'select'], [t.fly1, 'whoosh'], [t.type1, 'type'], [t.fly2, 'whoosh'], [t.type2, 'type'], [t.err, 'error']); break;
  }
  return c;
};

// Línea de tiempo del Reel: inicio y duración en cuadros de cada escena (se superponen para la transición).
export const layout = (scenes) => {
  let at = 0;
  const out = scenes.map((s, i) => {
    const sec = Math.max(s.seconds || 0, MIN_SECONDS[s.type] || 2.5);
    const body = Math.round(sec * PRO_FPS);
    const from = i > 0 ? at - OVERLAP : 0;
    const dur = body + (i > 0 ? OVERLAP : 0);
    at = from + dur;
    return {from, dur, voiceAt: from + (i > 0 ? OVERLAP : 0)};
  });
  if (out.length) out[out.length - 1].dur += 40; // cola al final para leer el cierre
  return out;
};
export const totalFrames = (scenes) => {
  const l = layout(scenes);
  return l.length ? l[l.length - 1].from + l[l.length - 1].dur : 60;
};
