#!/usr/bin/env node
// Estudio IA de Ítera: herramienta para pedir, recibir y organizar imágenes de Nano Banana (Gemini).
// Uso: node estudio-ia/cli.mjs <comando> [opciones]   (ver LEEME.md)
import fs from 'node:fs';
import path from 'node:path';
import {crearPedido, pedirCorreccion} from './lib/pedidos.mjs';
import {escribirHoja} from './lib/hoja.mjs';
import {ingresar, marcar} from './lib/ingresar.mjs';
import {leer, buscar, ORIGINALES} from './lib/biblioteca.mjs';
import {proximo, registrar, leerHistorial} from './lib/historial.mjs';
import {ESTILOS} from './lib/direccion.mjs';

const [cmd, ...resto] = process.argv.slice(2);

function opciones(args) {
  const o = {_: []};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const k = a.slice(2);
    const v = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : true;
    if (k in o) o[k] = [].concat(o[k], v); else o[k] = v;
  }
  return o;
}
const lista = (v) => (v === undefined ? [] : [].concat(v));
const dirHojas = () => path.join(path.dirname(ORIGINALES), 'pedidos');

async function hoja(id) {
  const destino = path.join(dirHojas(), `${id}.html`);
  await escribirHoja(id, destino);
  console.log(`Hoja de pedido: ${destino}`);
}

function mostrarPedido(res) {
  for (const r of res.reutilizados) console.log(`♻  reutilizado: ${r.clave} → ${r.archivo}`);
  for (const r of res.nuevos) console.log(`＋ pedido: ${r.clave} (v${r.version})\n   ${r.prompt}`);
  console.log(`Pedido ${res.pedido.id}: ${res.nuevos.length} nuevo(s), ${res.reutilizados.length} reutilizado(s).`);
}

const comandos = {
  // Un recurso suelto: --nombre --descripcion|--prompt --ref --formato --destino --estilo --capa --etiquetas --produccion
  async pedir(a) {
    const o = opciones(a);
    const res = crearPedido({produccion: o.produccion ?? 'suelto', recursos: [{
      nombre: o.nombre, descripcion: o.descripcion, prompt: o.prompt, refs: lista(o.ref), formato: o.formato ?? '9:16',
      destino: o.destino, estilo: o.estilo, capa: o.capa === true ? 'verde' : o.capa,
      etiquetas: o.etiquetas ? String(o.etiquetas).split(',') : [],
    }]}, {forzar: !!o.forzar});
    mostrarPedido(res);
    if (res.nuevos.length) await hoja(res.pedido.id);
  },
  // Lote desde un storyboard JSON (ver ejemplos/storyboard.json)
  async lote(a) {
    const o = opciones(a);
    const lote = JSON.parse(fs.readFileSync(o._[0], 'utf8'));
    const res = crearPedido(lote, {forzar: !!o.forzar});
    mostrarPedido(res);
    if (res.nuevos.length) await hoja(res.pedido.id);
  },
  async corregir(a) {
    const [clave, ...instr] = a;
    const res = pedirCorreccion(clave, instr.join(' '));
    mostrarPedido(res);
    await hoja(res.pedido.id);
  },
  hoja: async (a) => hoja(a[0]),
  // ingresar <pedido> archivo1 archivo2 ... [--asignar nombre=archivo]
  async ingresar(a) {
    const o = opciones(a);
    const [id, ...archivos] = o._;
    const asignar = Object.fromEntries(lista(o.asignar).map((x) => x.split('=')));
    const r = await ingresar(id, archivos, asignar);
    for (const i of r.informe) {
      console.log(`${i.ok ? '✓' : '✗'} ${i.nombre}${i.archivo ? ` → ${i.archivo}` : ''}`);
      for (const e of i.errores) console.log(`   ERROR: ${e}`);
      for (const w of i.avisos) console.log(`   aviso: ${w}`);
    }
    if (r.sinArchivo.length) console.log(`Faltan imágenes para: ${r.sinArchivo.join(', ')}`);
    if (r.contacto) console.log(`Hoja de contacto para revisar a ojo: ${r.contacto}`);
  },
  aprobar: async (a) => { marcar(a, 'listo'); console.log(`Aprobado: ${a.join(', ')}`); },
  rechazar: async (a) => { marcar(a, 'rechazado'); console.log(`Rechazado: ${a.join(', ')}`); },
  async estado(a) {
    const b = leer();
    const ids = a.length ? a : Object.keys(b.pedidos).slice(-5);
    for (const id of ids) {
      console.log(`■ ${id}`);
      for (const k of b.pedidos[id]?.items ?? []) {
        const r = b.recursos[k];
        console.log(`   ${r.estado.padEnd(10)} ${k} v${r.version}${r.archivo ? ` → ${r.archivo}` : ''}`);
      }
    }
  },
  async buscar(a) {
    for (const r of buscar(leer(), a.join(' '))) console.log(`${r.clave} → ${r.archivo}  [${r.etiquetas.join(', ')}]`);
  },
  async proximo() { console.log(JSON.stringify(proximo(), null, 2)); },
  async registrar(a) {
    registrar(JSON.parse(fs.readFileSync(a[0], 'utf8')));
    console.log('Producción registrada en el historial.');
  },
  async historial() {
    for (const p of leerHistorial().producciones) console.log(`${p.fecha}  [${p.estilo}] ${p.titulo} · ${p.servicio} · ${p.publico}`);
  },
  async estilos() {
    for (const [k, e] of Object.entries(ESTILOS)) console.log(`${k.padEnd(15)} ${e.titulo} (${e.referencias.join(', ')})`);
  },
};

if (!comandos[cmd]) {
  console.log(`Comandos: ${Object.keys(comandos).join(', ')}. Ver estudio-ia/LEEME.md`);
  process.exit(cmd ? 1 : 0);
}
await comandos[cmd](resto).catch((e) => { console.error(`Error: ${e.message}`); process.exit(1); });
