// Adapta el texto del Reel para TikTok y Shorts:  node scripts/contenido/plataformas.mjs DIA…
// Escribe queue/DIA/tiktok.txt y shorts.txt. No publica nada: TikTok se sube a mano y Shorts espera autorización.
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {leer, raiz} from './comun.mjs';

const portadas = leer('historias/portadas.json');
for (const dia of process.argv.slice(2)) {
  const f = `${raiz}queue/${dia}/reel.txt`;
  if (!existsSync(f)) { console.log(`${dia}: no hay reel.txt`); continue; }
  const original = readFileSync(f, 'utf8').trim();
  const tags = original.match(/#[\p{L}\d_]+/gu) ?? [];
  // La cuenta de Instagram del cliente no existe con ese nombre en otras redes: queda el nombre sin el @.
  const cuerpo = original.replace(/ \(@[\w.]+\)/g, '').replace(/#[\p{L}\d_]+/gu, '').replace(/por DM/g, 'por mensaje').trim();
  const [gancho] = cuerpo.split('\n');
  writeFileSync(`${raiz}queue/${dia}/tiktok.txt`, `${cuerpo}\n\n${tags.slice(0, 5).join(' ')}\n`);
  // Shorts: primera línea = título de hasta 100 caracteres, que es lo que se busca y se lee.
  const titulo = [(portadas[dia]?.titulo ?? []).join(' '), gancho].filter(Boolean).find((t) => t.length <= 90) ?? gancho.slice(0, 88).replace(/\s+\S*$/, '…');
  writeFileSync(`${raiz}queue/${dia}/shorts.txt`, `${titulo} #Shorts\n\n${cuerpo}\n\niteraconsultora.com.ar\n${tags.slice(0, 3).join(' ')}\n`);
  console.log(`${dia}: ${titulo}`);
}
