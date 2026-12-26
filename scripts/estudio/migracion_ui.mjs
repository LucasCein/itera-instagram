// Pantalla bloqueada del teléfono de «No puedo atender»: node scripts/estudio/migracion_ui.mjs → public/estudio/migracion/ui/NN.png
// Una imagen por cantidad de mensajes sin leer (28 a 33) y por estado (a: quieta, b: recién llegó uno).
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');

const M = [
  ['Caro', 'tenés lugar hoy??', '#E88FB1'], ['Flor · esmaltado', '¿cuánto el semi?', '#F2B84B'], ['Romi', '?', '#7CC4B8'], ['Sofi R.', 'se me salió una uña 😭', '#9B8CF0'],
  ['Mamá', 'comiste?', '#E8785A'], ['Lu (nueva)', 'hacés francesitas?', '#6FA8DC'], ['Caro', 'holaaaa', '#E88FB1'], ['Jime', 'llego 10 min tarde', '#B7A06A'],
  ['Romi', '??', '#7CC4B8'], ['Vale', '¿a las 5 puede ser?', '#D98BD0'], ['Flor · esmaltado', 'y el retiro?', '#F2B84B'],
];
const dir = 'public/estudio/migracion/ui';
mkdirSync(dir, {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 720, height: 1560}});
for (let n = 28; n <= 33; n++) for (const e of ['a', 'b']) {
  const lista = Array.from({length: 5}, (_, i) => M[(n - i) % M.length]);
  await p.setContent(`<style>
  *{box-sizing:border-box;margin:0;font-family:Inter,sans-serif}body{background:#000;width:720px;height:1560px}
  .s{position:absolute;inset:0;border-radius:92px;overflow:hidden;background:radial-gradient(120% 60% at 20% 8%,#FFD9C2,transparent 70%),radial-gradient(90% 60% at 95% 40%,#C9A4F2,transparent 70%),linear-gradient(#F49AB6,#5D3FA6 85%);color:#fff}
  .i{position:absolute;top:26px;left:270px;width:180px;height:50px;border-radius:30px;background:#000}
  .h{position:absolute;top:128px;width:100%;text-align:center;font-weight:700;font-size:176px;letter-spacing:-8px;line-height:1}
  .f{position:absolute;top:98px;width:100%;text-align:center;font-size:34px;font-weight:600;opacity:.92}
  .g{position:absolute;top:352px;left:36px;right:36px;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:46px}
  .n{background:#FF3B3F;border-radius:60px;padding:6px 34px;font-size:84px;line-height:1.1;font-weight:900;box-shadow:0 10px 30px #0004}
  .c{position:absolute;left:28px;right:28px;height:190px;border-radius:44px;background:#fffffff2;color:#1B1424;padding:28px 30px;display:flex;gap:26px;align-items:center;box-shadow:0 14px 40px #2a124033}
  .a{width:112px;height:112px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:54px;font-weight:800;color:#fff;flex:none}
  b{font-size:42px;display:block;margin-bottom:8px}span{font-size:41px;color:#3a3145;white-space:nowrap}
  </style><div class=s><div class=i></div><div class=f>martes</div><div class=h>11:${String(n - 26).padStart(2, '0')}</div>
  <div class=g><i style="font-style:normal">Sin leer</i><i class=n style="font-style:normal">${n}</i></div>
  ${lista.map(([q, t, c], i) => `<div class=c style="top:${(e === 'b' ? 492 : 500) + i * 208}px;opacity:${1 - i * .06};${i === 0 && e === 'b' ? 'transform:scale(1.045);background:#fff' : ''}"><div class=a style="background:${c}">${q[0]}</div><div><b>${q}</b><span>${t}</span></div></div>`).join('')}</div>`);
  await p.screenshot({path: `${dir}/${n}${e}.png`});
}
await b.close();
