import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {MONO, SANS, SERIF} from '../tipografia';

// Pantalla de demostración para probar el mockup «laptop» de itera3d: un sistema de gestión ficticio
// («Taller Norte · demo») con fotos reales de producto. Datos inventados y marcados como demo.
const P = (n: string) => staticFile(`estudio/productos/${n}.jpg`);
const filas = [
  {foto: 'zapatilla', nombre: 'Zapatilla Urbana', sku: 'ZU-41', stock: 12, estado: 'OK', c: '#2BA36B'},
  {foto: 'campera', nombre: 'Campera de Jean', sku: 'CJ-M', stock: 3, estado: 'Reponer', c: '#E0742B'},
  {foto: 'buzos', nombre: 'Buzo Frisa', sku: 'BF-L', stock: 27, estado: 'OK', c: '#2BA36B'},
  {foto: 'gorra', nombre: 'Gorra Gabardina', sku: 'GG-U', stock: 0, estado: 'Sin stock', c: '#D6455A'},
];
const barras = [38, 52, 44, 61, 58, 72, 66, 80, 77, 92, 88, 97];

export const TableroDemo: React.FC = () => (
  <AbsoluteFill style={{background: '#F6F4FA', fontFamily: SANS, color: '#16121F', flexDirection: 'row'}}>
    <div style={{width: 250, background: '#17122A', color: '#CFC6EA', padding: '40px 28px', display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{fontWeight: 700, fontSize: 30, color: '#fff', letterSpacing: -1}}>Taller Norte</div>
      <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2, opacity: 0.6}}>SISTEMA · DEMO</div>
      {['Inicio', 'Ventas', 'Stock', 'Pedidos', 'Clientes', 'Informes'].map((x, i) => (
        <div key={x} style={{fontSize: 21, padding: '10px 14px', borderRadius: 12, background: i === 2 ? '#663ADA' : 'transparent', color: i === 2 ? '#fff' : undefined}}>{x}</div>
      ))}
    </div>
    <div style={{flex: 1, padding: '38px 44px', display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
        <div style={{fontSize: 44, fontWeight: 700, letterSpacing: -1.5}}>Stock al día</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 34, color: '#663ADA'}}>lunes 08:00</div>
      </div>
      <div style={{display: 'flex', gap: 20}}>
        {[['Ventas de ayer', '$1.284.300', '+12 %'], ['Pedidos a preparar', '18', '6 urgentes'], ['Productos a reponer', '3', 'aviso enviado']].map(([a, b, c], i) => (
          <div key={a} style={{flex: 1, background: i === 0 ? '#16121F' : '#fff', color: i === 0 ? '#fff' : undefined, borderRadius: 20, padding: '22px 24px', boxShadow: '0 8px 24px rgba(40,20,90,0.08)'}}>
            <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 1.5, opacity: 0.6}}>{a.toUpperCase()}</div>
            <div style={{fontSize: 46, fontWeight: 700, letterSpacing: -1.5, marginTop: 8}}>{b}</div>
            <div style={{fontSize: 18, marginTop: 4, color: i === 0 ? '#B9F5C9' : '#6B6380'}}>{c}</div>
          </div>
        ))}
      </div>
      <div style={{display: 'flex', gap: 20, flex: 1}}>
        <div style={{flex: 1.3, background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 8px 24px rgba(40,20,90,0.08)', display: 'flex', flexDirection: 'column', gap: 14}}>
          <div style={{fontSize: 22, fontWeight: 700}}>Productos</div>
          {filas.map((r) => (
            <div key={r.sku} style={{display: 'flex', alignItems: 'center', gap: 16, borderTop: '1px solid #EEE9F7', paddingTop: 12}}>
              <Img src={P(r.foto)} style={{width: 62, height: 62, borderRadius: 12, objectFit: 'cover'}} />
              <div style={{flex: 1}}>
                <div style={{fontSize: 20, fontWeight: 600}}>{r.nombre}</div>
                <div style={{fontFamily: MONO, fontSize: 13, color: '#8A8299'}}>{r.sku}</div>
              </div>
              <div style={{fontSize: 22, fontWeight: 700, width: 50, textAlign: 'right'}}>{r.stock}</div>
              <div style={{fontSize: 15, fontWeight: 600, color: r.c, background: r.c + '1A', padding: '6px 12px', borderRadius: 30, width: 96, textAlign: 'center'}}>{r.estado}</div>
            </div>
          ))}
        </div>
        <div style={{flex: 1, background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 8px 24px rgba(40,20,90,0.08)', display: 'flex', flexDirection: 'column'}}>
          <div style={{fontSize: 22, fontWeight: 700}}>Ventas · últimos 12 días</div>
          <div style={{flex: 1, display: 'flex', alignItems: 'flex-end', gap: 10, marginTop: 20}}>
            {barras.map((h, i) => (
              <div key={i} style={{flex: 1, height: `${h}%`, borderRadius: 8, background: i === barras.length - 1 ? '#663ADA' : '#DCD2FA'}} />
            ))}
          </div>
        </div>
      </div>
    </div>
  </AbsoluteFill>
);
