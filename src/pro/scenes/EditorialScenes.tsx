import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F, ease, tw, SceneProps, Stage, Title, clean} from '../kit';
import {T} from '../timing.js';
import {hit} from '../../campaign/theme';

// Escenas editoriales (papel, tinta y un marcador violeta) para el Reel de las 19:00.
//   cartel    un cartel colgado que se tacha           {title, text: "CERRADO POR|INVENTARIO", tachar}
//   grilla    una fila de casilleros por día           {title, rows: ["Lun", …], cells: 10, total}
//   lista     renglones que se escriben; se tildan     {title, items: [], tildar: [0], desde: 0, listos, renglones: 4 (deja renglones vacíos), letra: 52}
//   pila      nombres de archivo que se amontonan      {title, items: [], junta: "nombre", detalle: [""]}
//   columnas  gastos mezclados que se separan en dos   {title, left, right, items: [{t, lado: 0|1}]}
const MONO = "ui-monospace, 'DejaVu Sans Mono', Menlo, Consolas, monospace";
const tinta = (mode: string) => (mode === 'noche' ? '#F3EFE6' : '#17122B');
const acento = (mode: string) => (mode === 'noche' ? C.lilac : C.violet);
const hoja: React.CSSProperties = {background: 'linear-gradient(165deg, #FFFDF8, #F6F0E4)', color: '#17122B', boxShadow: '0 40px 80px rgba(23,18,43,0.22), 0 4px 10px rgba(23,18,43,0.12)'};

// Trazo de marcador: dos pasadas irregulares que se dibujan.
const Marcador: React.FC<{w: number; h: number; p: number; color: string; grosor?: number}> = ({w, h, p, color, grosor = 22}) => (
  <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <path d={`M ${-w * 0.03} ${h * 0.62} C ${w * 0.3} ${h * 0.42}, ${w * 0.6} ${h * 0.6}, ${w * 1.03} ${h * 0.38}`} fill="none" stroke={color} strokeWidth={grosor}
      strokeLinecap="round" pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - Math.min(1, p)} opacity={p > 0 ? 0.92 : 0} />
  </svg>
);

export const Cartel: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.cartel(d);
  const lines = clean(s.text || '').split('|');
  const swing = Math.sin(f / 13) * 7 * Math.exp(-f / 70) + hit(f, t.tacha, 6, 24) * 2.5;
  const size = Math.min(150, 1180 / Math.max(...lines.map((l) => l.length)));
  return (
    <Stage mode={mode} d={d}>
      <div style={{position: 'absolute', left: 110, top: 690, width: 860, transformOrigin: '430px -40px', transform: `translateY(${(1 - tw(f, 0, 22, 0, 1, ease.out)) * -260}px) rotate(${swing}deg)`}}>
        <svg width={860} height={150} style={{position: 'absolute', top: -146, left: 0, overflow: 'visible'}}>
          <path d="M 120 150 L 430 6 L 740 150" fill="none" stroke={tinta(mode)} strokeWidth={5} /><circle cx={430} cy={4} r={15} fill={tinta(mode)} />
        </svg>
        <div style={{...hoja, borderRadius: 18, padding: '70px 40px', textAlign: 'center', border: '10px solid #17122B'}}>
          {lines.map((l, i) => (
            <div key={i} style={{position: 'relative', width: 'fit-content', margin: '0 auto', fontFamily: F.sans, fontWeight: 850, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}>
              {l}
              {s.tachar !== false && <Marcador w={size * l.length * 0.6} h={size * 1.12} p={tw(f, t.tacha + i * 12, t.tacha + 16 + i * 12, 0, 1, ease.inOut)} color={C.violet} />}
            </div>
          ))}
        </div>
      </div>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

export const Grilla: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const rows = (s.rows || []) as string[];
  const cells = s.cells ?? 10;
  const {filas, paso} = T.grilla(d, s);
  const hechos = rows.reduce((a, _, r) => a + Math.max(0, Math.min(cells, Math.floor((f - filas[r]) / paso) + 1)), 0);
  return (
    <Stage mode={mode} d={d}>
      <div style={{position: 'absolute', left: 90, right: 90, top: 640, fontFamily: F.sans, color: tinta(mode)}}>
        {rows.map((r, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', height: 104, borderTop: `2px solid ${tinta(mode)}26`, opacity: tw(f, i * 4, i * 4 + 16)}}>
            <div style={{width: 130, fontSize: 40, fontWeight: 750, letterSpacing: '-0.02em'}}>{clean(r)}</div>
            {Array.from({length: cells}, (_, c) => {
              const p = tw(f, filas[i] + c * paso, filas[i] + c * paso + 12, 0, 1, ease.back);
              return (
                <div key={c} style={{width: 58, height: 58, marginRight: 17, borderRadius: 12, border: `3px solid ${tinta(mode)}55`, position: 'relative'}}>
                  <div style={{position: 'absolute', inset: -3, borderRadius: 12, background: i === 0 ? acento(mode) : tinta(mode), transform: `scale(${p})`}} />
                </div>
              );
            })}
          </div>
        ))}
        <div style={{borderTop: `4px solid ${tinta(mode)}`, paddingTop: 24, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
          <span style={{fontSize: 36, fontWeight: 650}}>{clean(s.total || 'Total')}</span>
          <span style={{fontSize: 130, lineHeight: 1, fontWeight: 850, letterSpacing: '-0.05em', color: acento(mode), fontVariantNumeric: 'tabular-nums'}}>{hechos}</span>
        </div>
      </div>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

export const Lista: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const items = ((s.items || []) as string[]).map(clean);
  const t = T.lista(d, s);
  const tildar = (s.tildar || []) as number[];
  const renglones = Math.max(items.length, s.renglones ?? 0);
  const alto = renglones > 4 ? 142 : renglones > 3 ? 172 : 210;
  const largo = Math.max(...items.map((x) => x.length));
  const letra = s.letra ?? (largo > 30 ? 44 : largo > 24 ? 52 : 60);
  return (
    <Stage mode={mode} d={d}>
      <div style={{position: 'absolute', left: 90, right: 90, top: 650, fontFamily: F.sans, color: tinta(mode)}}>
        {items.map((it, i) => {
          const at = t.items[i];
          const p = s.listos || i < (s.desde ?? 0) ? 1 : tw(f, at, at + 26, 0, 1, ease.out);
          const k = tildar.indexOf(i);
          const c = k < 0 ? 0 : tw(f, t.tilde + k * 20, t.tilde + k * 20 + 22, 0, 1, ease.inOut);
          const apagado = tildar.length > 0 && k < 0 ? tw(f, t.tilde + 10, t.tilde + 34, 1, 0.42) : 1;
          return (
            <div key={i} style={{height: alto, display: 'flex', alignItems: 'center', gap: 34, borderTop: `2px solid ${tinta(mode)}30`, opacity: Math.min(1, p * 1.6) * apagado}}>
              <div style={{width: 72, height: 72, border: `4px solid ${tinta(mode)}`, borderRadius: 14, flexShrink: 0, position: 'relative', transform: `scale(${0.6 + p * 0.4})`}}>
                <svg viewBox="0 0 72 72" width={108} height={108} style={{position: 'absolute', left: -8, top: -38, overflow: 'visible'}}>
                  <path d="M12 44 L30 62 L70 6" fill="none" stroke={acento(mode)} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - c} opacity={c > 0 ? 1 : 0} />
                </svg>
              </div>
              <div style={{overflow: 'hidden', flex: 1, padding: '6px 0'}}>
                <div style={{fontSize: letra, fontWeight: 740, letterSpacing: '-0.03em', lineHeight: 1.08, transform: `translateY(${(1 - p) * 110}%)`}}>{it}</div>
              </div>
            </div>
          );
        })}
        {Array.from({length: renglones - items.length}, (_, i) => (
          <div key={`v${i}`} style={{height: alto, display: 'flex', alignItems: 'center', borderTop: `2px solid ${tinta(mode)}30`, opacity: tw(f, 6 + i * 5, 26 + i * 5)}}>
            <div style={{width: 72, height: 72, border: `4px solid ${tinta(mode)}`, borderRadius: 14, opacity: 0.35}} />
          </div>
        ))}
      </div>
      <Title text={s.title} mode={mode} start={s.listos ? 2 : 8} />
    </Stage>
  );
};

export const Pila: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const items = (s.items || []) as string[];
  const t = T.pila(d, s);
  const junta = s.junta ? tw(f, t.junta, t.junta + 26, 0, 1, ease.inOut) : 0;
  const listo = tw(f, t.junta + 20, t.junta + 40, 0, 1, ease.back);
  const giro = [-3, 2.4, -1.6, 3.4, -2.6, 1.8];
  return (
    <Stage mode={mode} d={d}>
      <AbsoluteFill>
        {items.map((it, i) => {
          if (!s.junta && f < t.items[i]) return null;
          const p = s.junta ? 1 : tw(f, t.items[i], t.items[i] + 9, 0, 1, ease.out);
          const y = 660 + i * (s.junta ? 118 : 138);
          return (
            <div key={i} style={{...hoja, position: 'absolute', left: 90 + (i % 2) * 40, top: interpolate(junta, [0, 1], [y, 800]), width: 850, padding: '34px 34px', borderRadius: 12, zIndex: i,
              fontFamily: MONO, fontWeight: 700, fontSize: Math.min(42, 1270 / it.length), whiteSpace: 'nowrap', opacity: s.junta ? 1 - tw(f, t.junta + 18, t.junta + 28) : 1,
              transform: `scale(${1 + (1 - p) * 0.35}) rotate(${giro[i % 6] * (1 - junta)}deg)`, borderLeft: `14px solid ${i === items.length - 1 ? C.violet : '#17122B'}`}}>{it}</div>
          );
        })}
        {s.junta && (
          <div style={{...hoja, position: 'absolute', left: 90, width: 900, top: 760, borderRadius: 18, padding: '50px 46px', borderLeft: `18px solid ${C.violet}`, opacity: Math.min(1, listo * 2), transform: `scale(${0.85 + listo * 0.15})`}}>
            <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 68, letterSpacing: '-0.03em'}}>{clean(s.junta)}</div>
            {((s.detalle || []) as string[]).map((x, i) => (
              <div key={i} style={{fontFamily: F.sans, fontSize: 38, fontWeight: 560, marginTop: 20, paddingTop: 20, borderTop: '2px solid #17122B22', color: i ? '#6B6283' : C.violet, opacity: tw(f, t.junta + 44 + i * 14, t.junta + 58 + i * 14)}}>{clean(x)}</div>
            ))}
          </div>
        )}
      </AbsoluteFill>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

export const Columnas: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const items = (s.items || []) as {t: string; lado: 0 | 1}[];
  const t = T.columnas(d, s);
  const sep = tw(f, t.separa, t.separa + 36, 0, 1, ease.inOut);
  const orden = [0, 0];
  return (
    <Stage mode={mode} d={d}>
      <div style={{position: 'absolute', left: 539, top: 650, width: 3, height: 740 * sep, background: tinta(mode)}} />
      {[s.left, s.right].map((h, k) => (
        <div key={k} style={{position: 'absolute', left: k ? 580 : 90, top: 645, fontFamily: F.serif, fontStyle: 'italic', fontSize: 76, color: k ? tinta(mode) : acento(mode), opacity: tw(f, t.separa + 20, t.separa + 40)}}>{clean(h || '')}</div>
      ))}
      {items.map((it, i) => {
        if (f < t.items[i]) return null;
        const p = tw(f, t.items[i], t.items[i] + 14, 0, 1, ease.back);
        const n = orden[it.lado]++;
        const x0 = 100 + ((i * 197) % 330), y0 = 660 + i * 118;
        const x1 = it.lado ? 580 : 90, y1 = 780 + n * 150;
        const r = [-5, 4, -3, 6, -6, 3][i % 6] * (1 - sep);
        return (
          <div key={i} style={{...hoja, position: 'absolute', left: x0 + (x1 - x0) * sep, top: y0 + (y1 - y0) * sep, width: 410, height: 120, boxSizing: 'border-box', borderRadius: 12, padding: '0 26px', display: 'flex', alignItems: 'center',
            fontFamily: F.sans, fontSize: 36, fontWeight: 720, lineHeight: 1.08, letterSpacing: '-0.02em', transform: `scale(${p}) rotate(${r}deg)`,
            borderLeft: `12px solid ${sep > 0.5 && !it.lado ? C.violet : '#17122B'}`}}>{clean(it.t)}</div>
        );
      })}
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};
