import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F, ease, tw, SceneProps, Stage, Title, Card, Icon, clean, pop, rise, iconFor, FlowLine, ICONS} from '../kit';
import {T} from '../timing.js';
import {Check} from '../../campaign/components/Devices';
import {Odometer} from '../../campaign/components/Odometer';
import {hit, jitter} from '../../campaign/theme';

const Space: React.FC<{d: number; children: React.ReactNode; from?: number; to?: number}> = ({d, children, from = -6, to = 6}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{perspective: 1900}}>
      <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateX(6deg) rotateY(${interpolate(f, [0, d], [from, to])}deg)`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
const labelOf = (x: any) => clean(typeof x === 'string' ? x : x?.label || x?.text || '');

// ---------- PASOS CONECTADOS (flow / automation) ----------
const Chain: React.FC<SceneProps & {items: any[]; at: number[]}> = ({s, d, mode, items, at}) => {
  const f = useCurrentFrame();
  const n = items.length;
  const top = 640, gap = n > 3 ? 190 : 230;
  const dark = mode === 'noche';
  return (
    <Stage mode={mode} d={d}>
      <Space d={d}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {items.slice(1).map((_, i) => {
            const y1 = top + i * gap + 130, y2 = top + (i + 1) * gap;
            const x1 = i % 2 ? 640 : 440, x2 = (i + 1) % 2 ? 640 : 440;
            return <FlowLine key={i} d={`M ${x1} ${y1} C ${x1} ${y1 + 60}, ${x2} ${y2 - 60}, ${x2} ${y2}`} at={at[i] + 24} dur={at[i + 1] - at[i] - 18} dark={dark} keep />;
          })}
        </svg>
        {items.map((it, i) => {
          const active = tw(f, at[i], at[i] + 14) * (i < n - 1 ? 1 - tw(f, at[i + 1] + 10, at[i + 1] + 30, 0, 0.7) : 1);
          const done = f > at[i] + 26;
          const lab = labelOf(it);
          return (
            <div key={i} style={{position: 'absolute', left: i % 2 ? 300 : 100, top: top + i * gap, width: 680, transform: `translateZ(${active * 40}px)`}}>
             <div style={rise(f, 8 + i * 6, 80)}>
              <Card mode={mode} active={active} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '28px 30px'}}>
                <div style={{width: 74, height: 74, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  background: done ? C.violet : dark ? 'rgba(142,107,255,0.2)' : C.lav2, transition: 'none'}}>
                  <svg viewBox="0 0 24 24" width={38} height={38}><path d={done ? 'M4 12.5l5 5L20 6.5' : require_icon(iconFor(lab, typeof it === 'object' ? it.icon : ''))}
                    fill="none" stroke={done ? '#fff' : dark ? C.lilac : C.violet} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 22, fontWeight: 650, color: dark ? 'rgba(255,255,255,0.5)' : C.muted}}>Paso {i + 1}</div>
                  <div style={{fontSize: lab.length > 22 ? 34 : 40, fontWeight: 760, letterSpacing: '-0.02em', lineHeight: 1.1}}>{lab}</div>
                </div>
                <div style={{opacity: done ? 1 : 0.2}}><Check size={40} color={dark ? C.lilac : C.green} draw={tw(f, at[i] + 26, at[i] + 40)} /></div>
              </Card>
             </div>
            </div>
          );
        })}
      </Space>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};
const require_icon = (k: string) => ICONS[k] || ICONS.bolt;

export const Flow: React.FC<SceneProps> = (p) => <Chain {...p} items={p.s.steps || []} at={T.flow(p.d, p.s).steps} />;
export const Automation: React.FC<SceneProps> = (p) => <Chain {...p} items={p.s.nodes || []} at={T.automation(p.d, p.s).nodes} />;

// ---------- LISTA DE PASOS / BENEFICIOS ----------
export const Steps: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.steps(d, s);
  const items = (s.steps || []).map(labelOf);
  return (
    <Stage mode={mode} d={d}>
      <Space d={d}>
        {items.map((it: string, i: number) => {
          const p = tw(f, t.steps[i], t.steps[i] + 26, 0, 1, ease.out);
          return (
            <div key={i} style={{position: 'absolute', left: 100, right: 100, top: 660 + i * 200, opacity: Math.min(1, p * 1.5),
              transform: `translateX(${(1 - p) * 200}px) rotateY(${(1 - p) * -30}deg)`}}>
              <Card mode={mode} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '30px 34px'}}>
                <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 96, lineHeight: 0.8, color: mode === 'noche' ? C.lilac : C.violet, width: 70}}>{i + 1}</div>
                <div style={{fontSize: it.length > 22 ? 38 : 44, fontWeight: 760, letterSpacing: '-0.02em', lineHeight: 1.1, flex: 1}}>{it}</div>
                <Check size={44} color={mode === 'noche' ? C.lilac : C.green} draw={tw(f, t.steps[i] + 16, t.steps[i] + 30)} />
              </Card>
            </div>
          );
        })}
      </Space>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- PROBLEMA: tareas a mano que se apilan ----------
export const Problem: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.problem(d, s);
  const items = (s.items || []).map(labelOf);
  return (
    <Stage mode={mode} d={d} red={0.25 * tw(f, t.items[t.items.length - 1] ?? 0, (t.items[t.items.length - 1] ?? 0) + 20)}>
      <Space d={d} from={8} to={-6}>
        {items.map((it: string, i: number) => {
          const p = tw(f, t.items[i], t.items[i] + 22, 0, 1, ease.back);
          const rot = [-4, 3, -2, 4][i % 4];
          return (
            <div key={i} style={{position: 'absolute', left: 90 + (i % 2) * 70, top: 700 + i * 240, width: 830, opacity: Math.min(1, p * 2),
              transform: `translateY(${(1 - p) * -110}px) rotate(${rot * p}deg) translateZ(${i * 20}px)`}}>
              <Card mode="noche" style={{display: 'flex', alignItems: 'center', gap: 24, padding: '36px 34px'}}>
                <Icon name={iconFor(it)} bg="rgba(255,77,94,0.18)" color="#FF8A95" box={80} size={40} />
                <div style={{fontSize: it.length > 22 ? 40 : 48, fontWeight: 740, flex: 1, lineHeight: 1.1}}>{it}</div>
                <div style={{padding: '8px 16px', borderRadius: 20, background: 'rgba(255,77,94,0.18)', color: '#FF8A95', fontWeight: 750, fontSize: 22, whiteSpace: 'nowrap'}}>A mano</div>
              </Card>
            </div>
          );
        })}
      </Space>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- TORMENTA DE MENSAJES ----------
export const Storm: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.storm(d, s);
  const base = (s.items || []).map(labelOf);
  const n = t.items.length;
  const count = t.items.filter((x: number) => f >= x).length;
  return (
    <Stage mode={mode} d={d} glow={Math.max(0, ...t.items.map((x: number) => hit(f, x, 2, 14))) * 0.6}>
      <AbsoluteFill style={{perspective: 1200}}>
        {Array.from({length: n}, (_, i) => {
          const at = t.items[i];
          if (f < at) return null;
          const p = tw(f, at, at + 20, 0, 1, ease.back);
          const col = i % 2;
          const x = (col ? 470 : 90) + jitter(0, `x${i}`, 30);
          const y = 640 + Math.floor(i / 2) * 140 + (col ? 60 : 0) + (f - at) * 0.3;
          const z = -((i * 37) % 160);
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translateZ(${z}px) scale(${p}) rotate(${jitter(0, `r${i}`, 6)}deg)`, transformOrigin: '0 0'}}>
              <div style={{padding: '22px 28px', borderRadius: '8px 30px 30px 30px', background: 'rgba(255,255,255,0.1)', border: '1.5px solid rgba(255,255,255,0.12)',
                color: '#fff', fontFamily: F.sans, fontWeight: 650, fontSize: 36, whiteSpace: 'nowrap', boxShadow: '0 24px 60px rgba(0,0,0,0.45)', backdropFilter: 'none'}}>
                {base[i % Math.max(1, base.length)]}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1360, display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '16px 30px', borderRadius: 50, background: 'rgba(255,77,94,0.16)', border: '1.5px solid rgba(255,77,94,0.4)',
          color: '#fff', fontFamily: F.sans, fontSize: 32, fontWeight: 600, opacity: tw(f, 20, 34)}}>
          Sin responder <span style={{fontWeight: 800, color: '#FF8A95', transform: `scale(${1 + Math.max(0, ...t.items.map((x: number) => hit(f, x, 2, 10))) * 0.25})`, display: 'inline-block'}}>{count * 3 + 4}</span>
        </div>
      </div>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- PLANILLAS ----------
export const Sheet: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.sheet(d);
  const ok = s.mode === 'ok';
  const cols = ['Cliente', 'Producto', 'Cant.', 'Estado'];
  const rows = [['Almacén Güemes', 'Caja Pino', '8'], ['Kiosco Centro', 'Caja Cedro', '30'], ['Super Norte', 'Caja Roble', '15'], ['Distrib. Sur', 'Caja Roble', '12'], ['Dietética Sol', 'Caja Pino', '6']];
  const sheets = ok ? [0] : [0, 1, 2];
  return (
    <Stage mode={mode} d={d} red={ok ? 0 : 0.3 * tw(f, t.cells[7], t.cells[7] + 20)}>
      <Space d={d} from={ok ? -6 : 10} to={ok ? 6 : -8}>
        {sheets.map((k) => (
          <div key={k} style={{position: 'absolute', left: 60 + k * 30, top: 650 + k * 130, transform: `translateZ(${k * 60}px) rotate(${ok ? 0 : [-3, 2, -1][k]}deg)`}}>
           <div style={rise(f, k * 10, 100)}>
            <Card mode={ok ? 'dia' : 'noche'} style={{width: ok ? 940 : 880}}>
              <div style={{height: 70, display: 'flex', alignItems: 'center', gap: 12, padding: '0 26px', borderBottom: `1px solid ${ok ? '#EEE8FA' : 'rgba(255,255,255,0.08)'}`, fontSize: 26, fontWeight: 650}}>
                <Icon name="doc" box={42} size={22} bg={ok ? C.lav2 : 'rgba(255,255,255,0.08)'} color={ok ? C.violet : '#fff'} />
                {ok ? 'Ventas · todo en un lugar' : ['clientes_final.xlsx', 'ventas_v2_REAL.xlsx', 'stock (copia).xlsx'][k]}
              </div>
              {[cols, ...rows].map((r, i) => (
                <div key={i} style={{display: 'grid', gridTemplateColumns: '1.4fr 1.1fr 0.5fr 0.8fr', height: 62, alignItems: 'center', padding: '0 26px', fontSize: 26,
                  borderBottom: `1px solid ${ok ? '#F2EEFB' : 'rgba(255,255,255,0.06)'}`, color: i === 0 ? (ok ? C.muted : 'rgba(255,255,255,0.45)') : undefined, fontWeight: i === 0 ? 650 : 500}}>
                  {r.slice(0, 3).map((c, j) => {
                    const ci = (i * 3 + j + k * 2) % 8;
                    const bad = !ok && i > 0 && (i + j + k) % 4 === 0 && f > t.cells[ci];
                    return <div key={j} style={{color: bad ? '#FF8A95' : undefined, background: bad ? 'rgba(255,77,94,0.16)' : undefined, borderRadius: 8, padding: '2px 6px',
                      transform: bad ? `translateX(${jitter(f, `c${i}${j}`, hit(f, t.cells[ci], 2, 14) * 6)}px)` : undefined}}>{bad ? (j === 2 ? '#¡REF!' : '¿?') : c}</div>;
                  })}
                  <div>{i === 0 ? r[3] : ok ? (f > (t.cells[i - 1] ?? 0) ? <span style={{display: 'inline-flex', alignItems: 'center', gap: 6, color: '#138A5B', fontWeight: 700}}>
                    <Check size={24} color="#138A5B" draw={tw(f, t.cells[i - 1], t.cells[i - 1] + 14)} />OK</span> : '') : <span style={{opacity: 0.5}}>pendiente</span>}</div>
                </div>
              ))}
            </Card>
           </div>
          </div>
        ))}
      </Space>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- STOCK QUE SE VENDE ----------
export const Boxes: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.boxes(d);
  const prods = [['Caja Roble', 48, 8], ['Caja Pino', 31, 5], ['Caja Cedro', 9, 6]];
  return (
    <Stage mode={mode} d={d}>
      <Space d={d}>
        {prods.map(([name, start, sold], i) => {
          const v = (start as number) - Math.round((sold as number) * tw(f, t.sales[0], t.sales[3] + 20, 0, 1, ease.inOut));
          const low = i === 2 && f > t.alert;
          return (
            <div key={i} style={{position: 'absolute', left: 100, right: 100, top: 660 + i * 210, ...rise(f, 6 + i * 8, 90)}}>
              <Card mode="dia" active={low ? 0.6 : 0} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '28px 32px'}}>
                <Icon name="box" box={80} size={42} />
                <div style={{flex: 1}}>
                  <div style={{fontSize: 38, fontWeight: 760}}>{name}</div>
                  <div style={{height: 12, borderRadius: 6, background: C.lav2, marginTop: 14, overflow: 'hidden'}}>
                    <div style={{height: '100%', width: `${Math.min(100, (v / 50) * 100)}%`, borderRadius: 6, background: low ? C.red : `linear-gradient(90deg, ${C.violet}, ${C.glow})`}} />
                  </div>
                </div>
                <Odometer value={v} digits={2} style={{fontSize: 80, fontWeight: 800, letterSpacing: '-0.04em', color: low ? C.red : C.text}} />
              </Card>
            </div>
          );
        })}
      </Space>
      {s.alert && (
        <div style={{position: 'absolute', left: 140, right: 140, top: 1330, transform: `translateY(${(1 - tw(f, t.alert, t.alert + 22, 0, 1, ease.back)) * 60}px)`, opacity: tw(f, t.alert, t.alert + 10)}}>
          <Card mode="dia" style={{display: 'flex', alignItems: 'center', gap: 18, padding: '20px 26px', borderRadius: 30}}>
            <Icon name="bell" bg="rgba(255,77,94,0.14)" color={C.red} /><div style={{fontSize: 30, fontWeight: 700}}>{clean(s.alert)}</div>
          </Card>
        </div>
      )}
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- ANTES / DESPUÉS ----------
export const Compare: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.compare(d, s);
  const before = (s.before || []).map(labelOf), after = (s.after || []).map(labelOf);
  const split = tw(f, t.slide[0], t.slide[1], 0, 1, ease.inOut);
  const Col: React.FC<{items: string[]; good: boolean; label: string}> = ({items, good, label}) => (
    <Card mode={good ? 'dia' : 'noche'} style={{width: 860, padding: '30px 36px', position: 'absolute', left: 0, top: 0}}>
      <div style={{fontSize: 26, fontWeight: 750, letterSpacing: '0.08em', textTransform: 'uppercase', color: good ? C.violet : '#FF8A95', marginBottom: 14}}>{label}</div>
      {items.map((it, i) => (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 0', fontSize: 40, fontWeight: 700, opacity: tw(f, t.rows[i] ?? 0, (t.rows[i] ?? 0) + 14)}}>
          {good ? <Check size={42} color={C.green} draw={tw(f, t.slide[1] + i * 6, t.slide[1] + i * 6 + 14)} /> :
            <svg viewBox="0 0 24 24" width={42} height={42}><path d="M6 6l12 12M18 6 6 18" stroke="#FF6B7A" strokeWidth={3} strokeLinecap="round" /></svg>}
          {it}
        </div>
      ))}
    </Card>
  );
  return (
    <AbsoluteFill>
    <Stage mode="noche" d={d}><></></Stage>
    <AbsoluteFill style={{opacity: split}}><Stage mode="dia" d={d}><></></Stage></AbsoluteFill>
    <AbsoluteFill>
      <Space d={d}>
        <div style={{position: 'absolute', left: 110, top: 680, width: 860, height: 600}}>
          <div style={{position: 'absolute', inset: 0, ...rise(f, 6, 80)}}><Col items={before} good={false} label={clean(s.beforeLabel || 'Antes')} /></div>
          <div style={{position: 'absolute', inset: '-40px -40px', clipPath: `inset(0 ${(1 - split) * 100}% 0 0 round 32px)`}}>
            <div style={{position: 'absolute', left: 40, top: 40}}><Col items={after} good label={clean(s.afterLabel || 'Después')} /></div>
          </div>
          <div style={{position: 'absolute', top: -30, bottom: -30, left: split * 860 - 3, width: 6, borderRadius: 3, background: C.lilac, opacity: split > 0.01 && split < 0.99 ? 1 : 0,
            boxShadow: `0 0 30px ${C.glow}`}} />
        </div>
      </Space>
      <AbsoluteFill style={{opacity: 1 - split}}><Title text={s.title || `${clean(s.beforeLabel || '')} |vs. ${clean(s.afterLabel || '')}`} mode="noche" /></AbsoluteFill>
      <AbsoluteFill style={{opacity: split}}><Title text={s.title || `${clean(s.beforeLabel || '')} |vs. ${clean(s.afterLabel || '')}`} mode="dia" start={-40} /></AbsoluteFill>
    </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- DESLIZADOR ANTES / DESPUÉS ----------
export const Slider: React.FC<SceneProps> = ({s, d}) => {
  const f = useCurrentFrame();
  const t = T.slider(d);
  const p = tw(f, t.slide[0], t.slide[1], 0, 1, ease.inOut);
  const x = 1080 * (1 - p);
  const big = (txt: string, dark: boolean) => (
    <div style={{position: 'absolute', left: 90, right: 90, top: 720, fontFamily: F.sans, fontWeight: 800, fontSize: clean(txt).length > 14 ? 110 : 140, lineHeight: 1,
      letterSpacing: '-0.045em', color: dark ? '#fff' : C.text}}>{clean(txt)}</div>
  );
  return (
    <AbsoluteFill>
      <Stage mode="noche" d={d} red={0.25}>
        {big(s.before || 'Antes', true)}
        <div style={{position: 'absolute', left: 90, top: 600, fontFamily: F.sans, fontSize: 30, fontWeight: 750, letterSpacing: '0.1em', color: '#FF8A95'}}>ANTES</div>
      </Stage>
      <AbsoluteFill style={{clipPath: `inset(0 0 0 ${x}px)`}}>
        <Stage mode="dia" d={d}>
          {big(s.after || 'Después', false)}
          <div style={{position: 'absolute', left: 90, top: 600, fontFamily: F.sans, fontSize: 30, fontWeight: 750, letterSpacing: '0.1em', color: C.violet}}>DESPUÉS</div>
        </Stage>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: x - 3, width: 6, background: '#fff', boxShadow: `0 0 40px ${C.glow}`, opacity: p > 0 && p < 1 ? 1 : 0}}>
        <div style={{position: 'absolute', top: 920, left: -46, width: 98, height: 98, borderRadius: 49, background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.violet, fontSize: 40, fontWeight: 800}}>⇆</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- RELOJ: horas que se van ----------
export const Clock: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const spin = tw(f, 0, d, 0, 1, ease.in);
  const hours = Array.from({length: 7}, (_, i) => i);
  return (
    <Stage mode={mode} d={d}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', perspective: 1200}}>
        <div style={{width: 560, height: 560, borderRadius: '50%', position: 'relative', transform: `rotateX(14deg) rotateY(${interpolate(f, [0, d], [-12, 12])}deg)`,
          background: 'radial-gradient(circle at 35% 30%, #3A2F5C, #140F26 70%)', border: '2px solid rgba(255,255,255,0.14)',
          boxShadow: '0 50px 100px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.15), 0 0 120px rgba(102,58,218,0.35)', opacity: tw(f, 0, 20)}}>
          {Array.from({length: 60}, (_, i) => <div key={i} style={{position: 'absolute', left: 278, top: 18, width: i % 5 ? 3 : 7, height: i % 5 ? 14 : 30, marginLeft: i % 5 ? 0 : -2,
            borderRadius: 3, background: i % 5 ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.7)', transformOrigin: `${i % 5 ? 1.5 : 3.5}px 262px`, transform: `rotate(${i * 6}deg)`}} />)}
          <div style={{position: 'absolute', left: 273, top: 140, width: 14, height: 150, borderRadius: 7, background: '#fff', transformOrigin: '7px 140px',
            transform: `rotate(${spin * 720}deg)`}} />
          <div style={{position: 'absolute', left: 276, top: 70, width: 8, height: 220, borderRadius: 4, background: C.lilac, transformOrigin: '4px 210px',
            transform: `rotate(${spin * 8640}deg)`, boxShadow: `0 0 20px ${C.glow}`}} />
          <div style={{position: 'absolute', left: 264, top: 264, width: 32, height: 32, borderRadius: 16, background: '#fff'}} />
        </div>
      </div>
      {hours.map((i) => {
        const at = 20 + i * ((d - 40) / hours.length);
        const p = tw(f, at, at + 50, 0, 1, ease.out);
        if (f < at) return null;
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(i * 1.7) * 380 * p - 60, top: 920 + Math.sin(i * 1.7) * 380 * p, opacity: (1 - p) * 0.9,
          fontFamily: F.sans, fontWeight: 800, fontSize: 52, color: C.lilac}}>−1 h</div>;
      })}
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- NÚMERO GRANDE ----------
export const Stat: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.stat(d);
  const v = interpolate(f, t.roll, [s.from ?? 0, s.to ?? s.value ?? 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.inOut});
  const digits = String(Math.round(s.to ?? s.value ?? 100)).length;
  return (
    <Stage mode={mode} d={d}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 10, fontFamily: F.sans,
        color: mode === 'noche' ? '#fff' : C.text}}>
        {s.prefix && <span style={{fontSize: 140, fontWeight: 800}}>{s.prefix}</span>}
        <Odometer value={v} digits={digits} style={{fontSize: 300, fontWeight: 800, letterSpacing: '-0.06em'}} />
        {s.suffix && <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 160, color: mode === 'noche' ? C.lilac : C.violet}}>{s.suffix}</span>}
      </div>
      {s.label && <div style={{position: 'absolute', left: 90, right: 90, top: 1100, textAlign: 'center', fontFamily: F.sans, fontSize: 44, fontWeight: 600,
        color: mode === 'noche' ? 'rgba(255,255,255,0.75)' : C.muted, ...rise(f, 30, 30)}}>{clean(s.label)}</div>}
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};
