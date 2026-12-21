// Almacenamiento y caché: un manifiesto (biblioteca.json) con cada recurso pedido, su prompt,
// referencias, estado y archivos. Si se pide algo igual a lo que ya existe, se reutiliza.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

export const RAIZ_IA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RAIZ_REPO = path.resolve(RAIZ_IA, '..');
const MANIFIESTO = path.join(RAIZ_IA, 'biblioteca.json');

// Los originales de Gemini (sin procesar) no van al repo público: van a la carpeta del proyecto,
// que sobrevive a los contenedores. Se puede cambiar con ESTUDIO_IA_ORIGINALES.
const PROYECTO = '/mnt/project-files/itera-reels/estudio-ia';
export const ORIGINALES = process.env.ESTUDIO_IA_ORIGINALES
  ?? (fs.existsSync('/mnt/project-files/') ? path.join(PROYECTO, 'originales') : path.join(RAIZ_IA, '.originales'));

export function leer() {
  if (!fs.existsSync(MANIFIESTO)) return {version: 1, recursos: {}, pedidos: {}};
  return JSON.parse(fs.readFileSync(MANIFIESTO, 'utf8'));
}

export function guardar(b) {
  fs.writeFileSync(MANIFIESTO, JSON.stringify(b, null, 2) + '\n');
}

export function hashArchivo(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 16);
}

// Huella de un pedido: mismo prompt + mismas referencias + mismo formato y capa = mismo recurso.
export function huella({prompt, refs = [], formato, capa}) {
  const h = crypto.createHash('sha256');
  h.update(JSON.stringify({prompt: prompt.trim(), formato: formato ?? null, capa: capa ?? null}));
  for (const r of [...refs].map((r) => hashArchivo(path.resolve(RAIZ_REPO, r))).sort()) h.update(r);
  return h.digest('hex').slice(0, 16);
}

export function slug(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Busca un recurso reutilizable: misma huella y archivo presente.
export function buscarReutilizable(b, firma) {
  return Object.values(b.recursos).find((r) => r.huella === firma && r.estado === 'listo'
    && r.archivo && fs.existsSync(path.join(RAIZ_REPO, r.archivo)));
}

// Búsqueda libre por etiquetas o palabras del prompt (para reutilizar fondos, texturas, etc.).
export function buscar(b, texto) {
  const q = slug(texto).split('-').filter(Boolean);
  return Object.values(b.recursos).filter((r) => {
    const heno = slug(`${r.nombre} ${r.descripcion ?? ''} ${(r.etiquetas ?? []).join(' ')}`);
    return r.estado === 'listo' && q.every((w) => heno.includes(w));
  });
}
