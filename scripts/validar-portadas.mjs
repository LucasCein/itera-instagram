// Le hace revisar a Instagram cada Reel con su portada, SIN publicar: node scripts/validar-portadas.mjs [DIA…]
// Sin días: todos los que faltan publicar, desde hoy. Corre en Actions con «portadas [DIA…]» en vista-previa.txt.
import {existsSync, readdirSync} from 'node:fs';
import {execFile} from 'node:child_process';

const hoy = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires'}).format(new Date());
const pedidos = process.argv.slice(2);
const dias = (pedidos.length ? pedidos : readdirSync('queue').filter((d) => d >= hoy)).filter((d) => existsSync(`queue/${d}/reel.mp4`)).sort();
const base = `https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY || 'LucasCein/itera-instagram'}/${process.env.GITHUB_SHA || 'main'}/queue`;
if (!process.env.IG_ACCESS_TOKEN) throw new Error('Falta IG_ACCESS_TOKEN: esta prueba corre en Actions.');

let fallas = 0;
const validar = (d) => new Promise((listo) => {
  if (!existsSync(`queue/${d}/portada.jpg`)) { console.log(`${d}: FALTA portada.jpg`); fallas++; return listo(); }
  execFile('node', ['scripts/publish.mjs', 'reel', `queue/${d}/reel.mp4`, `queue/${d}/reel.txt`, '--validar'],
    {env: {...process.env, PORTADA: `${base}/${d}/portada.jpg`}}, (error, salida, err) => {
      const intento = salida.match(/Portada \(intento (\d)\)/)?.[1];
      const avisos = [...salida.matchAll(/Intento \d fallido \((.*)\)\. Reintento/g)].map((m) => m[1]);
      if (error) fallas++;
      console.log(`${d}: ${error ? 'ERROR ' + err.match(/Error: .*/)?.[0] : `portada aceptada en el intento ${intento}`}${avisos.map((a) => `\n   falló antes: ${a}`).join('')}`);
      listo();
    });
});
const cola = [...dias];
await Promise.all(Array.from({length: 3}, async () => { while (cola.length) await validar(cola.shift()); }));
console.log(`${dias.length} Reels, ${fallas} con problemas. No se publicó nada.`);
process.exit(fallas ? 1 : 0);
