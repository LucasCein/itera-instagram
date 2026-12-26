// Qué falta para los próximos días:  node scripts/contenido/estado.mjs [días=14] [desde=AAAA-MM-DD]
import {existsSync, readdirSync} from 'node:fs';
import {leer, raiz} from './comun.mjs';

const dias = Number(process.argv[2] ?? 14);
const hoy = process.argv[3] ?? new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires'}).format(new Date());
const plan = Object.fromEntries(leer('planificacion.json').plan.map((p) => [p.fecha, p]));
const hist = Object.fromEntries(leer('historial-contenidos.json').producciones.filter((p) => p.turno === 'reel').map((p) => [p.fecha, p]));
let faltas = 0;
for (let i = 0; i < dias; i++) {
  const dia = new Date(Date.parse(hoy) + i * 864e5).toISOString().slice(0, 10);
  const cola = `${raiz}queue/${dia}/`;
  const hay = (f) => existsSync(cola + f);
  const c = hay('calidad.json') ? leer(`queue/${dia}/calidad.json`) : null;
  const falta = [];
  if (!hay('reel.mp4')) falta.push('video'); else {
    if (!hay('reel.txt')) falta.push('texto');
    if (!hay('portada.jpg')) falta.push('portada');
    if (!c) falta.push('revisión'); else if (c.aprobado !== true) falta.push(c.aprobado === false ? 'RECHAZADO' : 'aprobar');
  }
  // Imagen y carrusel no salen todos los días: solo se informa. Las historias, sí.
  const historias = existsSync(cola) ? readdirSync(cola).filter((f) => /^historia\d+\.(jpg|mp4)$/.test(f)).length : 0;
  faltas += falta.length ? 1 : 0;
  const p = hist[dia] ?? plan[dia];
  console.log(`${dia} ${falta.length ? '✗' : '✓'} ${p?.titulo ?? '(sin idea)'} [${hist[dia] ? hist[dia].estado : plan[dia]?.estado ?? '—'}]${falta.length ? ' · falta: ' + falta.join(', ') : ''} · historias ${historias} · imagen ${hay('post.jpg') || hay('post.json') ? 'sí' : 'no'}`);
}
console.log(`${dias - faltas} de ${dias} Reels listos.`);
