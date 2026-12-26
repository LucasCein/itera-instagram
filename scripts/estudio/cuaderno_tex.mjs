// Hojas y tapas de «Tu cuaderno»: node scripts/estudio/cuaderno_tex.mjs → public/estudio/cuaderno/tex/*.png (con troquel transparente).
// Las tapas rehacen en grande los diseños que se ven en la tienda de Curnuta; la «imagen suya» es un dibujo infantil hecho acá.
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const dir = 'public/estudio/cuaderno/tex';
mkdirSync(dir, {recursive: true});
const W = 1000, H = 1400, N = 9;
const cy = (i) => H * (0.075 + (i * 0.85) / (N - 1));
// troquel con forma de hongo para los discos
const hongos = Array.from({length: N}, (_, i) => `<path d="M-5 ${cy(i) - 11} H26 V${cy(i) - 24} Q64 ${cy(i) - 26} 64 ${cy(i)} Q64 ${cy(i) + 26} 26 ${cy(i) + 24} V${cy(i) + 11} H-5Z" fill="#000"/>`).join('');
const hoja = (dentro, papel, r = 46) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
<mask id="m"><path d="M0 14 Q0 0 14 0 H${W - r} Q${W} 0 ${W} ${r} V${H - r} Q${W} ${H} ${W - r} ${H} H14 Q0 ${H} 0 ${H - 14}Z" fill="#fff"/>${hongos}</mask>
<filter id="cera" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="13" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.35 0.5" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.4" result="h"/><feComposite in="d" in2="h" operator="in"/></filter></defs>
<g mask="url(#m)"><rect width="${W}" height="${H}" fill="${papel}"/>${dentro}</g></svg>`;
const rep = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
const LINEA = '#7FA9D8', T = {
  rayada: hoja(rep(17, (i) => `<path d="M120 ${230 + i * 64} H${W - 60}" stroke="${LINEA}" stroke-width="5"/>`) + `<path d="M170 0 V${H}" stroke="#F08BA0" stroke-width="5"/>`, '#FFFDF6'),
  cuadriculada: hoja(rep(17, (i) => `<path d="M${110 + i * 52} 60 V${H - 60}" stroke="${LINEA}" stroke-width="3.5"/>`) + rep(25, (i) => `<path d="M110 ${76 + i * 52} H942" stroke="${LINEA}" stroke-width="3.5"/>`), '#FFFDF6'),
  punteada: hoja(rep(24, (j) => rep(16, (i) => `<circle cx="${130 + i * 53}" cy="${90 + j * 53}" r="6.5" fill="#6E8FB8"/>`)), '#FFFDF6'),
  lisa: hoja('', '#FFFDF6'),
  sol: hoja(rep(22, (i) => { const a = (i * Math.PI * 2) / 22, b = a + Math.PI / 22, q = (g, k) => `${640 + Math.cos(g) * 1700 + k * Math.sin(g) * 0} ${980 + Math.sin(g) * 1700}`; return `<path d="M640 980 Q${640 + Math.cos(a + 0.09) * 700} ${980 + Math.sin(a + 0.09) * 700} ${q(a, 0)} L${q(b, 0)} Q${640 + Math.cos(b + 0.09) * 700} ${980 + Math.sin(b + 0.09) * 700} 640 980Z" fill="#A90F2E"/>`; })
    + `<g transform="translate(640 985)">${[[1.5, '#A90F2E'], [1.18, '#F7A9C4'], [0.72, '#FFE3EC']].map(([s, c]) => `<path transform="scale(${s})" d="M0 92 C-120 10 -112 -84 -50 -84 C-18 -84 0 -58 0 -42 C0 -58 18 -84 50 -84 C112 -84 120 10 0 92Z" fill="${c}"/>`).join('')}</g>`, '#F7A9C4', 70),
  lunares: hoja(rep(9, (j) => rep(6, (i) => `<ellipse cx="${60 + i * 210 + (j % 2) * 105}" cy="${50 + j * 168}" rx="66" ry="62" fill="#4A1127"/>`)) + `<text transform="translate(720 1180) rotate(-78)" font-family="Fraunces,'Instrument Serif',serif" font-weight="900" font-style="italic" font-size="430" letter-spacing="-22" fill="#FBF3B8" stroke="#FBF3B8" stroke-width="10">2027</text>`, '#F58BC0', 70),
  rayas: hoja(rep(26, (i) => `<rect x="${i * 40}" width="20" height="${H}" fill="#9DBBD3"/>`) + `<g transform="translate(560 640)">${rep(36, (i) => { const p = i < 9 ? [-270 + i * 67, -370] : i < 18 ? [270, -370 + (i - 9) * 92] : i < 27 ? [270 - (i - 18) * 67, 370] : [-270, 370 - (i - 27) * 92]; return `<circle cx="${p[0]}" cy="${p[1]}" r="38" fill="#9B2A2A"/>`; })}<rect x="-270" y="-370" width="540" height="740" fill="#9B2A2A"/><rect x="-215" y="-315" width="430" height="630" rx="10" fill="#FBF3DC"/><g font-family="Caveat" font-weight="700" font-size="118" text-anchor="middle" fill="#33251F"><text y="-90">One Day</text><text y="40">At</text><text y="170">A Time</text></g></g>`, '#EAF1F4', 70),
  dibujo: hoja(`<g filter="url(#cera)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="26">
    <g stroke="#7CC46A" stroke-width="30">${rep(24, (i) => `<path d="M${90 + i * 38} ${1190 - (i % 3) * 18} l${16 + (i % 2) * 8} 130"/>`)}</g>
    <g stroke="#F6B51E"><circle cx="710" cy="215" r="82" fill="#FFD84A"/>${rep(9, (i) => { const a = (i * Math.PI * 2) / 9; return `<path d="M${710 + Math.cos(a) * 124} ${215 + Math.sin(a) * 124} L${710 + Math.cos(a) * 184} ${215 + Math.sin(a) * 184}"/>`; })}</g>
    <g stroke="#6A3A22"><path d="M300 830 C290 690 420 660 560 680 C740 690 810 760 800 900 C800 1010 760 1050 700 1050 H400 C320 1050 300 960 300 830Z" fill="#D99A5B"/><path d="M400 1050 V1190 M480 1050 V1190 M640 1050 V1190 M720 1050 V1190"/><path d="M800 800 Q910 740 900 630"/>
      <path d="M170 620 C160 480 280 430 380 440 C500 450 560 540 540 650 C520 770 440 810 340 800 C230 790 175 730 170 620Z" fill="#E8B075"/><path d="M200 520 C110 480 90 600 130 700 C170 740 200 690 196 640 M510 510 C600 470 630 590 590 690 C560 740 520 690 530 640" fill="#8A4B2A"/><path d="M300 700 Q350 760 410 700 M352 650 V716"/></g>
    <path d="M352 726 q-4 64 22 62 q26 -4 14 -66" stroke="#E4506B" fill="#F58BA0"/><ellipse cx="354" cy="640" rx="34" ry="22" fill="#2A1A14" stroke="#2A1A14"/>
    <path d="M330 815 Q420 850 510 780" stroke="#D8352E" stroke-width="34"/>
    <g stroke="#3B6FD0" stroke-width="30"><path d="M130 130 H270 M200 130 V290 M350 210 m-66 0 a66 80 0 1 0 132 0 a66 80 0 1 0 -132 0"/></g><g stroke="#D8352E" stroke-width="30"><path d="M440 130 H570 M505 130 V290"/></g></g>
    <g fill="#2A1A14"><circle cx="290" cy="582" r="27"/><circle cx="420" cy="580" r="28"/></g><g fill="#fff"><circle cx="299" cy="572" r="8"/><circle cx="429" cy="570" r="8"/></g>`, '#FFFEFA', 70),
};
// paño vichy (cuadrado): franjas rosas cruzadas, con la trama a la vista
T.vichy = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1000 1000" preserveAspectRatio="none"><rect width="1000" height="1000" fill="#FFF4F7"/>${rep(16, (i) => `<rect x="${i * 62.5}" width="31.25" height="1000" fill="#EE7FA8" opacity=".55"/><rect y="${i * 62.5}" height="31.25" width="1000" fill="#EE7FA8" opacity=".55"/>`)}</svg>`;
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: W, height: H}});
for (const [k, s] of Object.entries(T)) {
  await p.setContent(`<style>@font-face{font-family:Caveat;font-weight:700;src:url(data:font/woff2;base64,${(await import('node:fs')).readFileSync('public/fonts/caveat.woff2').toString('base64')})}body{margin:0;background:transparent}</style>${s}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({path: `${dir}/${k}.png`, omitBackground: true});
}
await b.close();
