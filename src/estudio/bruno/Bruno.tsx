// «Bruno tiene una panadería» (29/12) — caso de ejemplo en collage de fotos recortadas, a 12 cuadros por segundo.
// Cada escena entra como una hoja que tapa a la anterior, al ritmo de la voz. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {CierreItera, E, SANS, tw} from '../lib';
import {a12, ANTON, C, CARPETA, Cinta, circulo, Globo, Harina, Hoja, MARCADOR, Papel, Recorte, Textura, tiembla, Tira, Trazo} from './piezas';
import {Q, BRUNO_DUR, VOZ} from './tiempos';

loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});
export {BRUNO_DUR};

type P = {u: number};
const seg = (cx: number, cy: number, r: number, n: number, giro: number, color: string) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}, (_, i) => {
      const a = (i / n) * Math.PI * 2 + giro;
      const b = a + Math.PI / n;
      return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a) * r},${cy + Math.sin(a) * r} ${cx + Math.cos(b) * r},${cy + Math.sin(b) * r}`} fill={color} />;
    })}
  </svg>
);

const Presentacion: React.FC<P> = ({u}) => (
  <Hoja u={u + 1} color={C.mostaza} seed="s1">
    {seg(540, 1080, 1700, 13, Math.floor(u * 6) * 0.05, '#F7C659')}
    <Textura fuerza={0.5} />
    <Papel pts={circulo(540, 1060, 470, 'sol')} color={C.tomate} sombra={14} />
    <Tira u={u} a={-1} texto="BRUNO" x={540} y={385} size={375} rot={-3} seed="bru" />
    <Recorte u={u} a={-1} img="bruno.png" x={540} y={1240} w={860} entra="abajo" temblor={0.45} />
    <Tira u={u} a={1.0} texto="TIENE UNA PANADERÍA" x={540} y={1430} size={118} rot={2.5} fondo={C.tinta} color={C.crema} desde={-1} />
    <Tira u={u} a={0.15} texto="Caso de ejemplo" x={280} y={1590} size={50} rot={-3} marcador />
    <Globo u={u} a={0.5} texto={'¿Abrís hoy?'} x={245} y={690} size={66} rot={-6} />
    <Globo u={u} a={1.35} texto={'¿Precio?'} x={835} y={820} size={74} rot={5} cola="der" fondo="#FFFDF7" />
    <Globo u={u} a={1.65} texto={'¿Hola?'} x={215} y={1010} size={84} rot={-4} fondo="#F7B7A3" />
    <Globo u={u} a={1.9} texto={'¿¿Estás??'} x={795} y={1130} size={84} rot={6} cola="der" fondo="#BFE4D0" />
  </Hoja>
);

const Madrugada: React.FC<P> = ({u}) => {
  const k = tw(u, 0.08, 0.5, 0, 1, E.io);
  const min = 60 - 1140 * k; // de 10:10 a 4:00, hacia atrás
  const hora = 305 - 185 * k;
  const aguja = (g: number, l: number, w: number, c: string) => (
    <polygon points={`${-w},${26} ${-w * 0.7},${-l * 0.72} 0,${-l} ${w * 0.7},${-l * 0.72} ${w},${26}`} fill={c} transform={`translate(302 441) rotate(${g})`} />
  );
  return (
    <Hoja u={u} color={C.noche} desde="arriba" seed="s2">
      <Papel pts={circulo(850, 330, 150, 'luna')} color="#F8EBC4" />
      <Papel pts={circulo(915, 290, 135, 'luna2')} color={C.noche} sombra={0} />
      {[[150, 300], [330, 210], [560, 330], [200, 560], [940, 640], [110, 900], [980, 1010]].map(([x, y], i) => (
        <Papel key={i} pts={[[0, -1], [0.28, -0.28], [1, 0], [0.28, 0.28], [0, 1], [-0.28, 0.28], [-1, 0], [-0.28, -0.28]].map(([a, b]) => [x + a * (20 + (i % 3) * 9), y + b * (20 + (i % 3) * 9)])} color="#F8EBC4" sombra={4}
          style={{opacity: Math.floor(u * 6 + i) % 5 === 0 ? 0.55 : 1}} />
      ))}
      <Recorte u={u} a={0.06} img="reloj-vacio.png" x={540} y={930} w={800} entra="cae" rot={k > 0.98 ? tiembla(u, 'rr', 3.5) : 0} temblor={1}>
        <svg viewBox="0 0 570 732" style={{position: 'absolute', inset: 0, width: '100%', filter: 'drop-shadow(2px 5px 3px rgba(20,10,5,.4))'}}>
          {aguja(hora, 108, 13, C.tomate)}
          {aguja(min, 158, 9, C.tinta)}
          <circle cx={302} cy={441} r={17} fill={C.tinta} />
        </svg>
      </Recorte>
      <Tira u={u} a={0.15} texto="4 DE LA MAÑANA" x={540} y={1505} size={146} rot={-2.5} />
    </Hoja>
  );
};

const Amasa: React.FC<P> = ({u}) => {
  const p = Math.abs(Math.sin(u * 7.2));
  return (
    <Hoja u={u} color={C.tomate} desde="izq" seed="s3">
      <Papel pts={[[-40, 1130], [300, 1105], [760, 1140], [1130, 1100], [1130, 1990], [-40, 1990]]} color={C.kraft} />
      <Papel pts={circulo(500, 1240, 400, 'har', 18)} color="#FFFBF0" sombra={3} style={{opacity: 0.55}} />
      <Recorte u={u} a={0.05} img="masa.png" x={590 + 26 * p} y={1090} w={1180} entra="der" escala={[1 + 0.05 * p, 1 - 0.11 * p]} origen="50% 100%" temblor={0.7} />
      <Harina u={u} a={0.3} x={380} y={1130} seed="h1" />
      <Harina u={u} a={0.8} x={470} y={1130} seed="h2" fuerza={0.85} />
      <Tira u={u} a={0.12} texto="YA ESTÁ" x={350} y={320} size={185} rot={-4} />
      <Tira u={u} a={0.3} texto="AMASANDO" x={545} y={580} size={215} rot={2} fondo={C.tinta} color={C.crema} desde={-1} />
    </Hoja>
  );
};

const Celular: React.FC<P> = ({u}) => {
  const m = [Q.m1 - Q.celu, Q.m2 - Q.celu, Q.m3 - Q.celu];
  const vibra = Math.floor(u * 12) % 2 ? 1 : -1;
  // cada mensaje es un golpe de cámara: se acerca, gira y se acomoda
  const paso = (a: number) => tw(u, a, a + 0.17, 0, 1, E.out);
  const zoom = 1 + 0.1 * paso(Q.explota - Q.celu) + 0.1 * paso(m[0]) + 0.08 * paso(m[1]) - 0.16 * paso(m[2]);
  const giro = -5 * paso(m[0]) + 10 * paso(m[1]) - 7 * paso(m[2]);
  const n = Math.min(47, Math.floor(3 + u * u * 2.6 + u * 3));
  return (
    <Hoja u={u} color={C.cielo} desde="abajo" seed="s4">
      {seg(540, 1000, 1700, 16, Math.floor(u * 6) * -0.05, '#A9DAE7')}
      <Textura fuerza={0.45} />
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${giro}deg) scale(${zoom})`, transformOrigin: '50% 58%'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${vibra * 9}px, 0) rotate(${vibra * 1.6}deg)`, transformOrigin: '50% 60%'}}>
          <div style={{position: 'absolute', left: 302, top: 640, width: 476, height: 990, background: '#FFFDF7', borderRadius: 66, boxShadow: '10px 34px 40px rgba(25,12,5,.35)'}} />
          <Recorte u={u} a={0} img="celular.png" x={540} y={1135} w={500} entra="ya" temblor={0}>
            <div style={{position: 'absolute', left: 0, right: 0, top: '15%', textAlign: 'center', fontFamily: ANTON, fontSize: 150, color: C.tinta}}>8:00</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: '33%', textAlign: 'center', fontFamily: MARCADOR, fontSize: 48, color: C.tomate}}>mensajes nuevos</div>
            {[['Marta', '¿Tenés facturas?'], ['Nico', '¿Abrís hoy?'], ['Laura', '¿Precio de la docena?'], ['Tomi', '¿Hacés envíos?'], ['Sofi', '¿Hola? ¿Estás?']].map(([n1, m1], i) => u > 0.35 + i * 0.4 && (
              <div key={n1} style={{position: 'absolute', left: '10%', right: '10%', top: `${42.5 + i * 10.4}%`, background: ['#FFE08A', '#F7B7A3', '#BFE3CF', '#D9CDF6', '#FFE08A'][i], padding: '11px 20px 13px', borderRadius: 14, fontFamily: SANS, color: C.tinta,
                transform: `scale(${1.35 - 0.35 * paso(0.35 + i * 0.4)}) rotate(${i % 2 ? 1.2 : -1.2}deg)`, boxShadow: '0 5px 8px rgba(25,12,5,.22)'}}>
                <div style={{fontWeight: 800, fontSize: 27, letterSpacing: -0.6}}>{n1}</div>
                <div style={{fontWeight: 550, fontSize: 30, letterSpacing: -0.8}}>{m1}</div>
              </div>
            ))}
          </Recorte>
        </div>
        <Trazo u={u} a={0.1} id="v1" d="M205 900 C160 960 160 1030 205 1090 M130 850 C60 950 60 1050 130 1150" color={C.tomate} ancho={15} />
        <Trazo u={u} a={0.1} id="v2" d="M875 900 C920 960 920 1030 875 1090 M950 850 C1020 950 1020 1050 950 1150" color={C.tomate} ancho={15} />
        <Papel pts={circulo(790, 700, 118 + 8 * vibra, 'glob')} color={C.tomate} sombra={16} />
        <div style={{position: 'absolute', left: 640, top: 606, width: 300, textAlign: 'center', fontFamily: ANTON, fontSize: 150, lineHeight: '188px', color: C.crema}}>{n}</div>
      </div>
      {u < m[0] && <Tira u={u} a={Q.explota - Q.celu} texto="EXPLOTA" x={540} y={370} size={250} rot={-4} fondo={C.tomate} color={C.crema} />}
      <Globo u={u} a={m[0]} texto={'¿Me guardás\n2 docenas?'} x={350} y={375} size={82} rot={-5} />
      <Globo u={u} a={m[1]} texto={'¿Hacés tortas\npara el sábado?'} x={655} y={1130} size={78} rot={4} cola="der" fondo="#FFE08A" />
      <Globo u={u} a={m[2]} texto={'¿Hasta qué\nhora estás?'} x={390} y={1490} size={84} rot={-4} fondo="#F7B7A3" />
    </Hoja>
  );
};

const Manos: React.FC<P> = ({u}) => (
  <Hoja u={u} color={C.kraft} seed="s5">
    <div style={{position: 'absolute', left: 540, top: 1080, transform: `translate(-50%,-50%) rotate(${-3 + tiembla(u, 'mn', 0.4)}deg) scale(${1.02 + 0.02 * a12(u)})`, background: '#FBF7EE', padding: 26, boxShadow: '8px 30px 40px rgba(25,12,5,.42)'}}>
      <Img src={staticFile(`${CARPETA}/manos.jpg`)} style={{width: 960, height: 900, objectFit: 'cover', objectPosition: '50% 20%', display: 'block'}} />
    </div>
    <Cinta x={200} y={640} rot={-38} />
    <Cinta x={905} y={590} rot={34} />
    <Harina u={u} a={0.15} x={320} y={900} seed="g1" fuerza={0.9} />
    <Harina u={u} a={0.7} x={770} y={900} seed="g2" fuerza={0.9} />
    <Tira u={u} a={0.08} texto="¿Y QUIÉN" x={350} y={240} size={165} rot={-3} />
    <Tira u={u} a={0.24} texto="CONTESTA?" x={575} y={472} size={190} rot={2} fondo={C.tomate} color={C.crema} desde={-1} />
    <Tira u={u} a={0.75} texto="con las manos así" x={600} y={1610} size={80} rot={-2.5} marcador />
  </Hoja>
);

const Nadie: React.FC<P> = ({u}) => (
  <Hoja u={u} color={C.tinta} desde="arriba" seed="s6">
    <Tira u={u} a={0.02} texto="NADIE." x={540} y={900} size={400} rot={-4} />
    <Trazo u={u} a={0.3} dur={0.2} id="n1" d="M130 1235 C400 1190 700 1165 980 1140 C760 1195 480 1235 300 1290" color={C.tomate} ancho={34} />
  </Hoja>
);

const OPeor: React.FC<P> = ({u}) => (
  <Hoja u={u} color="#2F8F83" desde="izq" seed="s7">
    <Papel pts={circulo(430, 1100, 440, 'c7')} color="#46A79A" />
    <Recorte u={u} a={0} img="bruno.png" x={410} y={1300} w={830} entra="izq" rot={-3} />
    <div style={{position: 'absolute', inset: 0, transform: `rotate(${tiembla(u, 'cc', 2.2)}deg)`, transformOrigin: '80% 60%'}}>
      {u > 0.1 && <div style={{position: 'absolute', left: 688, top: 880, width: 286, height: 600, background: '#FFFDF7', borderRadius: 42, transform: 'rotate(9deg)'}} />}
      <Recorte u={u} a={0.1} img="celular.png" x={831} y={1180} w={304} rot={9} entra="ya" temblor={0} />
    </div>
    <Trazo u={u} a={0.35} id="g7" d="M640 640 C665 600 690 610 676 660 C668 690 636 684 640 640 M735 740 C760 700 785 710 771 760 C763 790 731 784 735 740" color="#E8F6FF" ancho={12} />
    <Tira u={u} a={0.05} texto="O PEOR:" x={330} y={260} size={170} rot={-4} fondo={C.mostaza} />
    <Tira u={u} a={0.7} texto="CONTESTA BRUNO" x={540} y={480} size={138} rot={2} desde={-1} />
  </Hoja>
);

const Quemado: React.FC<P> = ({u}) => {
  const golpe = u < 0.35 ? Math.sin(u * 60) * 14 * (1 - u / 0.35) : 0;
  const humo = (x: number, i: number) => {
    const y = 760 - ((u * 420 + i * 170) % 520);
    return `M${x} ${y + 260} C${x - 70} ${y + 190} ${x + 80} ${y + 130} ${x} ${y + 60} C${x - 60} ${y} ${x + 60} ${y - 40} ${x + 10} ${y - 90}`;
  };
  return (
    <Hoja u={u} color="#A81E14" desde="abajo" seed="s8">
      <div style={{position: 'absolute', inset: 0, transform: `translate(${golpe}px, ${-golpe * 0.6}px)`}}>
        {seg(540, 1130, 1700, 11, Math.floor(u * 6) * 0.08, '#C42B1C')}
        <Textura fuerza={0.5} />
        {[300, 540, 770].map((x, i) => <Trazo key={x} u={u} a={0.1 + i * 0.08} dur={0.3} id={`h${i}`} d={humo(x, i)} color="#EFE6DA" ancho={26} opacidad={0.85} />)}
        <Recorte u={u} a={0} img="tostada.png" x={540} y={1130} w={1010} rot={4} temblor={1.2} />
      </div>
      <Tira u={u} a={0.12} texto="SE LE QUEMA" x={500} y={270} size={160} rot={-3} />
      <Tira u={u} a={0.35} texto="EL PAN" x={600} y={520} size={225} rot={3} fondo={C.tinta} color={C.mostaza} desde={-1} />
    </Hoja>
  );
};

// el cliente desliza el catálogo hasta encontrar lo suyo (reedición 22/12: antes la página quedaba quieta dos segundos)
const CATALOGO: [string, string, string, string][] = [['Pancitos', 'canasta.png', '#E9CFA6', 'contain'], ['Baguettes', 'baguettes.png', '#BFD8C6', 'contain'], ['Medialunas', 'medialunas.jpg', '#fff', 'cover']];
const DESLIZA = [1.05, 1.75];

const Pagina: React.FC<P> = ({u}) => {
  const pos = tw(u, DESLIZA[0], DESLIZA[0] + 0.32, 0, 1, E.io) + tw(u, DESLIZA[1], DESLIZA[1] + 0.32, 0, 1, E.io);
  const desliza = DESLIZA.find((a) => u > a - 0.12 && u < a + 0.4);
  const [q, c, d] = [Q.que - Q.pagina, Q.cuanto - Q.pagina, Q.cuando - Q.pagina];
  const cant = Math.min(24, Math.max(0, Math.floor((u - c) * 48)));
  const chip = (t: string, on: boolean): React.ReactNode => (
    <div style={{flex: 1, textAlign: 'center', padding: '17px 0', borderRadius: 20, background: on ? C.violeta : '#F1ECFB', color: on ? '#fff' : '#3B3347', fontWeight: 700, fontSize: 34}}>{t}</div>
  );
  return (
    <Hoja u={u} color={C.lavanda} seed="s9">
      <Papel pts={circulo(560, 1060, 560, 'c9', 30)} color="#EFE7FF" sombra={6} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${tw(u, 0.05, 0.4, 1500, 0, E.out)}px) rotate(${2 + tiembla(u, 'pg', 0.25)}deg)`, transformOrigin: '50% 60%'}}>
        <div style={{position: 'absolute', left: 265, top: 418, width: 580, height: 1206, borderRadius: 82, background: '#FFFFFF', boxShadow: '14px 44px 60px rgba(40,20,90,.35)', overflow: 'hidden', fontFamily: SANS, color: '#1B1226'}}>
          <div style={{padding: '88px 36px 0', fontWeight: 800, fontSize: 48, letterSpacing: -1.6}}>Panadería Bruno</div>
          <div style={{padding: '2px 36px 20px', fontWeight: 500, fontSize: 28, color: '#746B82'}}>Encargá y pasá a buscar</div>
          <div style={{position: 'relative', height: 390, overflow: 'hidden'}}>
            {CATALOGO.map(([n, img, fondo, fit], i) => (
              <div key={n} style={{position: 'absolute', inset: 0, background: fondo, transform: `translateX(${(i - pos) * 100}%)`}}>
                <Img src={staticFile(`${CARPETA}/${img}`)} style={{width: '100%', height: '100%', objectFit: fit as 'cover', padding: fit === 'contain' ? 26 : 0, boxSizing: 'border-box', display: 'block'}} />
              </div>
            ))}
            <div style={{position: 'absolute', bottom: 16, left: 0, right: 0, display: 'flex', gap: 10, justifyContent: 'center'}}>
              {CATALOGO.map(([n], i) => <div key={n} style={{width: Math.round(pos) === i ? 34 : 12, height: 12, borderRadius: 8, background: Math.round(pos) === i ? C.violeta : 'rgba(27,18,38,.35)'}} />)}
            </div>
          </div>
          <div style={{padding: '24px 36px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 750, fontSize: 40, letterSpacing: -1}}>
              {CATALOGO[Math.round(pos)][0]}
              <div style={{width: 50, height: 50, borderRadius: 25, border: `4px solid ${C.violeta}`, background: u > q ? C.violeta : 'transparent', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 32}}>{u > q ? '✓' : ''}</div>
            </div>
            <div style={{marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F6F2FD', borderRadius: 26, padding: '14px 26px', fontWeight: 750, fontSize: 50}}>
              <span style={{color: C.violeta}}>−</span><span>{cant}</span><span style={{color: C.violeta}}>+</span>
            </div>
            <div style={{marginTop: 22, display: 'flex', gap: 12}}>{chip('Vie', false)}{chip('Sáb 9 h', u > d)}{chip('Dom', false)}</div>
            <div style={{marginTop: 20, textAlign: 'center', fontWeight: 600, fontSize: 30, color: '#746B82', opacity: u > d ? 1 : 0}}>Listo para el sábado a las 9</div>
            <div style={{marginTop: 18, background: C.violeta, color: '#fff', borderRadius: 26, textAlign: 'center', padding: '24px 0', fontWeight: 750, fontSize: 40}}>Encargar</div>
          </div>
        </div>
        <Recorte u={u + 1} a={0} img="celular.png" x={555} y={1015} w={616} entra="ya" temblor={0} />
        {desliza !== undefined && <div style={{position: 'absolute', left: tw(u, desliza - 0.1, desliza + 0.3, 720, 370, E.io), top: 790, width: 92, height: 92, borderRadius: 60, background: 'rgba(29,25,27,.38)', border: '7px solid rgba(255,255,255,.9)', boxSizing: 'border-box'}} />}
      </div>
      {u < Q.encargos - Q.pagina + 0.1 && <Tira u={u} a={0.02} texto="AHORA MIRÁ" x={540} y={290} size={180} rot={-2.5} fondo={C.tinta} color={C.crema} />}
      <Tira u={u} a={Q.encargos - Q.pagina} texto="PÁGINA DE ENCARGOS" x={540} y={310} size={122} rot={2} fondo={C.mostaza} desde={-1} />
      <Tira u={u} a={q} texto="QUÉ" x={160} y={1060} size={130} rot={-7} fondo={C.mostaza} />
      <Tira u={u} a={c} texto="CUÁNTO" x={845} y={1300} size={112} rot={5} fondo={C.tomate} color={C.crema} desde={-1} />
      <Tira u={u} a={d} texto="CUÁNDO" x={215} y={1610} size={110} rot={-4} fondo={C.menta} />
    </Hoja>
  );
};

const FILAS: [string, string, string][] = [['8:30', 'Marta', '12 medialunas'], ['9:00', 'Sofi', '24 medialunas'], ['9:15', 'Tomi', '3 panes de campo'], ['10:00', 'Laura', '1 torta de ricota'], ['11:30', 'Nico', '2 docenas de facturas']];
const Lista: React.FC<P> = ({u}) => {
  const sale = tw(a12(u), 0.0, 0.85, 0, 1, E.io);
  return (
    <Hoja u={u} color={C.violeta} desde="arriba" seed="s10">
      {seg(540, 960, 1700, 14, 0.1, '#7148DF')}
      <Textura fuerza={0.45} />
      <div style={{position: 'absolute', left: 130, top: 560, width: 820, height: 1080 * sale, overflow: 'hidden', transform: `rotate(${-1.5 + tiembla(u, 'ls', 0.25)}deg)`, transformOrigin: '50% 0', filter: 'drop-shadow(10px 30px 30px rgba(15,5,40,.5))'}}>
        <div style={{position: 'absolute', left: 0, bottom: 0, width: 820, height: 1080, background: C.crema, clipPath: `polygon(0 0,100% 0,${Array.from({length: 33}, (_, i) => `${100 - i * 3.125}% ${i % 2 ? 100 : 98.4}%`).join(',')})`, color: C.tinta}}>
          <div style={{fontFamily: ANTON, fontSize: 104, textAlign: 'center', paddingTop: 42}}>SÁBADO</div>
          <div style={{margin: '8px 60px 14px', borderTop: `6px dashed ${C.tinta}`}} />
          {FILAS.map(([h, n, p], i) => (
            <div key={h} style={{display: 'flex', alignItems: 'center', margin: '0 60px', height: 146, borderBottom: '3px solid rgba(29,25,27,.18)'}}>
              <div style={{width: 178, fontFamily: ANTON, fontSize: 66}}>{h}</div>
              <div style={{flex: 1}}>
                <div style={{fontFamily: MARCADOR, fontSize: 56, lineHeight: 1}}>{n}</div>
                <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 34, letterSpacing: -0.8, color: '#5B5160', marginTop: 4}}>{p}</div>
              </div>
              <div style={{fontFamily: MARCADOR, fontSize: 92, color: '#2C8C5E', transform: `scale(${tw(u, 0.95 + i * 0.13, 1.1 + i * 0.13, 0, 1, E.back)}) rotate(-8deg)`}}>✓</div>
            </div>
          ))}
          <Textura fuerza={0.7} />
        </div>
      </div>
      <Papel pts={[[60, 470], [1020, 452], [1032, 600], [50, 612]]} color={C.tinta} sombra={16} />
      <Tira u={u} a={0.08} texto="LA LISTA, ORDENADA" x={540} y={330} size={138} rot={-2} fondo={C.mostaza} />
    </Hoja>
  );
};

const ConNombre: React.FC<P> = ({u}) => (
  <Hoja u={u} color={C.menta} desde="izq" seed="s11">
    <Papel pts={[[-40, 1380], [420, 1355], [1130, 1395], [1130, 1990], [-40, 1990]]} color={C.kraft} />
    <Recorte u={u} a={0.02} img="baguettes.png" x={355} y={1000} w={420} entra="abajo" rot={-3} />
    <Papel pts={[[92, 1010], [140, 985], [190, 1012], [250, 984], [310, 1010], [372, 982], [430, 1010], [492, 986], [548, 1010], [600, 988], [632, 1012], [612, 1560], [120, 1566]]} color="#D8B384" sombra={18}
      style={{transform: `translateY(${tw(u, 0.02, 0.32, 1300, 0, E.out)}px)`}} />
    <Recorte u={u} a={0.25} img="canasta.png" x={760} y={1300} w={640} entra="der" rot={3} />
    <Tira u={u} a={0.45} texto="Sofi" x={360} y={1290} size={150} rot={-6} marcador />
    <Tira u={u} a={0.7} texto="Tomi" x={800} y={1475} size={130} rot={5} marcador desde={-1} />
    <Tira u={u} a={0.05} texto="EL PAN SALE" x={470} y={250} size={155} rot={-3} />
    <Tira u={u} a={0.3} texto="CON NOMBRE" x={555} y={470} size={178} rot={2} fondo={C.violeta} color={C.crema} desde={-1} />
  </Hoja>
);

const Final: React.FC<P> = ({u}) => {
  const c = Q.cierre - Q.final;
  const k = tw(u, c, c + 0.35, 1, 0, E.out);
  return (
    <Hoja u={u} color={C.mostaza} seed="s12">
      {seg(540, 1000, 1700, 13, Math.floor(u * 6) * 0.05, '#F7C659')}
      <Textura fuerza={0.5} />
      <Papel pts={circulo(540, 1010, 450, 'fin')} color={C.violeta} sombra={14} />
      <Recorte u={u} a={0} img="bruno.png" x={370} y={1335} w={720} entra="abajo" temblor={0.45} />
      <Recorte u={u} a={0.12} img="canasta.png" x={800} y={1250} w={540} entra="der" rot={4} />
      <Tira u={u} a={0.05} texto="¿TE SUENA?" x={530} y={250} size={180} rot={-3} />
      <Tira u={u} a={Q.palabra - Q.final - 0.6} texto="Escribinos" x={310} y={424} size={84} rot={-4} marcador />
      <Tira u={u} a={Q.palabra - Q.final} texto="ENCARGOS" x={575} y={612} size={190} rot={2} fondo={C.tomate} color={C.crema} desde={-1} />
      {u >= c && (
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${700 * k}px)`}}>
          <Papel pts={[[-40, 1392], [180, 1372], [420, 1398], [700, 1370], [930, 1394], [1130, 1374], [1130, 1990], [-40, 1990]]} color="#F6F1FD" sombra={22} />
          <CierreItera t={u} a={c + 0.1} servicio="Páginas de encargos a medida" top={1448} />
        </div>
      )}
    </Hoja>
  );
};

const ESCENAS: [number, React.FC<P>][] = [[0, Presentacion], [Q.cuatro, Madrugada], [Q.amasa, Amasa], [Q.celu, Celular], [Q.manos, Manos], [Q.nadie, Nadie], [Q.peor, OPeor], [Q.quema, Quemado],
  [Q.pagina, Pagina], [Q.lista, Lista], [Q.nombre, ConNombre], [Q.final, Final]];

export const Bruno: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = a12(frame / fps);
  const i = ESCENAS.reduce((m, [a], j) => (t >= a - 0.001 ? j : m), 0);
  const [a, Esc] = ESCENAS[i];
  const Previa = i > 0 && t - a < 0.3 ? ESCENAS[i - 1] : null;
  return (
    <AbsoluteFill style={{background: C.mostaza, overflow: 'hidden'}}>
      {Previa && React.createElement(Previa[1], {u: t - Previa[0]})}
      <Esc u={t - a} />
      {withAudio && <Audio src={staticFile('estudio/bruno/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, s]) => <Sequence key={id} from={Math.round(s * fps)}><Audio src={staticFile(`locucion/bruno/${id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
