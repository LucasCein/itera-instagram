import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '../../brand';

// Texturas de «Hecha a mano» (taller de imprenta → web a medida). La marca «Brasa» es una panadería de
// DEMOSTRACIÓN. Fotos de Pexels (scripts/estudio/productos.sh, no se commitean). Las mismas piezas salen
// como web viva (ImpWeb, pantalla de la notebook) y como prueba de imprenta en tinta violeta (ImpPliego).

const SERIF = '"Instrument Serif", Georgia, serif';
const SANS = '"DM Sans", Arial, sans-serif';
const P = (n: string) => staticFile(`estudio/productos/${n}`);

type Modo = 'web' | 'pliego';
const TINTA = '#3B1F9A';
const PRODUCTOS = [
  {n: 'Hogaza de campo', p: '$ 6.800', img: 'pan-hogaza'},
  {n: 'Pan con semillas', p: '$ 7.400', img: 'pan-semillas'},
  {n: 'Miga abierta', p: '$ 5.900', img: 'pan-miga'},
];

const Foto: React.FC<{img: string; modo: Modo; style: React.CSSProperties}> = ({img, modo, style}) =>
  modo === 'web' ? (
    <Img src={P(`${img}.jpg`)} style={{...style, objectFit: 'cover'}} />
  ) : (
    // semitono: la máscara son los puntos, el color es la tinta
    <div style={{...style, background: TINTA, WebkitMaskImage: `url(${P(`${img}-semitono.png`)})`, WebkitMaskSize: 'cover', WebkitMaskPosition: 'center', opacity: 0.92}} />
  );

const Sitio: React.FC<{modo: Modo}> = ({modo}) => {
  const web = modo === 'web';
  const ink = web ? '#2A1A12' : TINTA;
  const acento = web ? '#663ADA' : TINTA;
  const fondo = web ? '#FBF6EE' : 'transparent';
  const linea = web ? 'rgba(42,26,18,0.12)' : `${TINTA}55`;
  return (
    <AbsoluteFill style={{background: fondo, color: ink, fontFamily: SANS, padding: '34px 56px'}}>
      {/* menú */}
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `2px solid ${linea}`, paddingBottom: 22}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 58, letterSpacing: -1}}>Brasa</div>
        <div style={{display: 'flex', gap: 44, fontSize: 24, fontWeight: 600}}>
          <span>Panes</span><span>Pedidos</span><span>Nuestro horno</span><span>Contacto</span>
        </div>
        <div style={{border: `2.5px solid ${ink}`, borderRadius: 40, padding: '10px 24px', fontSize: 22, fontWeight: 700}}>Carrito · 2</div>
      </div>
      {/* hero */}
      <div style={{display: 'flex', gap: 46, marginTop: 40, height: 480}}>
        <div style={{flex: 1.05, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontSize: 22, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color: acento}}>Masa madre · Barracas</div>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 112, lineHeight: 0.98, marginTop: 18, letterSpacing: -2}}>
            Pan de verdad,<br />hecho despacio.
          </div>
          <div style={{fontSize: 27, lineHeight: 1.4, marginTop: 22, opacity: web ? 0.75 : 0.9, maxWidth: 600}}>
            48 horas de fermentación, harina agroecológica y horno a leña. Pedí hoy, retirá mañana.
          </div>
          <div style={{display: 'flex', gap: 18, marginTop: 34}}>
            <div style={{background: acento, color: web ? '#fff' : '#F6F1E6', borderRadius: 40, padding: '18px 34px', fontSize: 26, fontWeight: 700}}>Hacé tu pedido</div>
            <div style={{border: `2.5px solid ${ink}`, borderRadius: 40, padding: '16px 32px', fontSize: 26, fontWeight: 700}}>Ver panes</div>
          </div>
        </div>
        <Foto img="pan-hero" modo={modo} style={{flex: 0.95, height: '100%', borderRadius: web ? 28 : 6}} />
      </div>
      {/* productos */}
      <div style={{display: 'flex', gap: 30, marginTop: 40}}>
        {PRODUCTOS.map((p) => (
          <div key={p.n} style={{flex: 1, display: 'flex', gap: 18, alignItems: 'center', border: `2px solid ${linea}`, borderRadius: web ? 22 : 4, padding: 14, background: web ? '#fff' : 'transparent'}}>
            <Foto img={p.img} modo={modo} style={{width: 120, height: 120, borderRadius: web ? 14 : 2}} />
            <div>
              <div style={{fontSize: 25, fontWeight: 700}}>{p.n}</div>
              <div style={{fontSize: 23, marginTop: 6, opacity: 0.7}}>{p.p}</div>
              <div style={{fontSize: 20, marginTop: 8, fontWeight: 700, color: acento}}>Agregar +</div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// pantalla de la notebook (1600×1000)
export const ImpWeb: React.FC = () => <Sitio modo="web" />;

// prueba impresa sobre papel de algodón (1600×1000 de área impresa + margen de papel), con tinta irregular
export const ImpPliego: React.FC = () => (
  <AbsoluteFill style={{background: '#F3EDE1'}}>
    <svg width="0" height="0" style={{position: 'absolute'}}>
      <filter id="tinta">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.3" result="m" />
        <feComposite in="SourceGraphic" in2="m" operator="in" result="g" />
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="3" result="d" />
        <feDisplacementMap in="g" in2="d" scale="3" />
      </filter>
    </svg>
    <div style={{position: 'absolute', left: 90, top: 70, width: 1600, height: 1000, filter: 'url(#tinta)'}}>
      <Sitio modo="pliego" />
    </div>
    {/* marcas de registro y pie de imprenta */}
    {[[40, 40], [1740, 40], [40, 1100], [1740, 1100]].map(([x, y], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, width: 40, height: 40, color: TINTA, opacity: 0.7}}>
        <div style={{position: 'absolute', left: 19, top: 0, width: 2, height: 40, background: 'currentColor'}} />
        <div style={{position: 'absolute', top: 19, left: 0, height: 2, width: 40, background: 'currentColor'}} />
        <div style={{position: 'absolute', left: 10, top: 10, width: 20, height: 20, borderRadius: 20, border: '2px solid currentColor'}} />
      </div>
    ))}
    <div style={{position: 'absolute', left: 90, bottom: 34, fontFamily: SANS, fontSize: 20, letterSpacing: 3, color: TINTA, opacity: 0.6}}>
      PRUEBA 01 · BRASA · INICIO · 1/1
    </div>
  </AbsoluteFill>
);
