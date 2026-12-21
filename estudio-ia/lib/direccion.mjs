// Dirección de arte: estilos de la rotación diaria y armado de prompts para Nano Banana.
// Los principios vienen de los estudios de referencia (ver LEEME.md), adaptados a la marca de Ítera.
// Nunca se copia una campaña: se toman criterios (luz, materiales, ritmo, composición).

export const MARCA = {
  nombre: 'Ítera',
  colores: {violeta: '#663ADA', profundo: '#382078', medio: '#6235D5', lavanda: '#F4F0FC', tinta: '#15102B'},
  tipografias: ['DM Sans', 'Instrument Serif itálica', 'IBM Plex Mono'],
  // El logo NUNCA lo dibuja la IA: se superpone el isotipo real (src/campaign/components/Logo.tsx).
  logo: 'src/campaign/components/Logo.tsx',
};

// Reglas que se agregan a todos los prompts.
export const REGLAS = [
  'Sin texto, sin letras, sin números legibles, sin logotipos ni marcas comerciales.',
  'Sin marcas de agua ni firmas.',
  'Calidad publicitaria: iluminación cuidada, materiales realistas, composición limpia con aire.',
];

// Los 5 estilos de la rotación diaria (en este orden).
export const ESTILOS = {
  'motion-tech': {
    titulo: 'Motion graphics tecnológico premium',
    referencias: ['Ordinary Folk (Webflow E-commerce)', 'BUCK'],
    principios: 'Interfaces como objetos físicos con espesor, luz suave de estudio, cámara que viaja entre capas, ritmo preciso.',
    prompt: 'Fotografía de estudio de producto, objetos de interfaz y dispositivos con espesor real sobre set lavanda (#F4F0FC) con acentos violeta (#663ADA), luz suave lateral, sombras de contacto, profundidad de campo corta, estética premium minimalista.',
    capaPrompt: 'Fotografía de producto de estudio premium, luz suave lateral con contraluz fino que recorta el borde, materiales realistas, acentos violeta (#663ADA), estética minimalista.',
    capas: true,
  },
  editorial: {
    titulo: 'Publicidad editorial y tipografía cinética',
    referencias: ['Studio Dumbar', 'BUCK (J.P. Morgan)'],
    principios: 'La tipografía la pone Remotion; la IA aporta texturas, papel, objetos recortados y fotos editoriales con mucho espacio negativo.',
    prompt: 'Fotografía editorial de revista, fondo de papel liso color hueso, un único objeto protagonista recortado con sombra dura de mediodía, paleta limitada a violeta (#663ADA) y tinta oscura, mucho espacio negativo para tipografía.',
    capaPrompt: 'Fotografía editorial de producto, sombra dura de mediodía sobre el propio objeto, paleta limitada a violeta (#663ADA) y tinta oscura.',
    capas: true,
  },
  '3d-abstracto': {
    titulo: 'Animación 3D abstracta',
    referencias: ['FutureDeluxe', 'ManvsMachine', 'Builders Club'],
    principios: 'Materiales táctiles (cerámica, vidrio, laca, goma), formas simples que cuentan la metáfora, luz de estudio y macro.',
    prompt: 'Render 3D abstracto de alta gama, formas geométricas suaves de cerámica y vidrio esmerilado en violeta (#663ADA) y lavanda, iluminación de estudio con reflejos suaves, fondo limpio degradado sutil, macro con profundidad de campo, estilo octane/cycles.',
    capaPrompt: 'Render 3D de alta gama, cerámica y vidrio esmerilado en violeta (#663ADA) y lavanda, reflejos suaves de estudio, estilo octane/cycles.',
    capas: true,
  },
  personajes: {
    titulo: 'Animación con personajes',
    referencias: ['BUCK (personajes)', 'Builders Club'],
    principios: 'Personaje consistente (mismo diseño en todas las vistas), poses claras, se genera por partes para animar en capas.',
    prompt: 'Ilustración de personaje estilo animación 3D estilizada, formas redondeadas, materiales mate, paleta violeta y lavanda con un acento cálido, iluminación suave, pose clara y legible, cuerpo entero.',
    capaPrompt: 'Personaje estilo animación 3D estilizada, formas redondeadas, materiales mate, paleta violeta y lavanda con un acento cálido, luz suave, pose clara, cuerpo entero.',
    capas: true,
  },
  cinematografico: {
    titulo: 'Publicidad cinematográfica',
    referencias: ['FutureDeluxe', 'ManvsMachine'],
    principios: 'Escenarios reales de comercios argentinos, luz de hora dorada o noche urbana, lente anamórfica, planos que se pueden separar en capas para paralaje.',
    prompt: 'Fotograma cinematográfico, lente anamórfica 35 mm, luz natural motivada, gradación de color cálida con sombras violeta, grano fino de película, composición con primer plano, plano medio y fondo bien separados.',
    capaPrompt: 'Fotografía cinematográfica de objeto, luz motivada cálida con sombras violeta, materiales realistas, grano fino.',
    capas: true,
  },
};

export const ORDEN_ESTILOS = Object.keys(ESTILOS);

export const FORMATOS = {
  '9:16': {w: 1080, h: 1920, texto: 'formato vertical 9:16'},
  '4:5': {w: 1080, h: 1350, texto: 'formato vertical 4:5'},
  '1:1': {w: 1080, h: 1080, texto: 'formato cuadrado 1:1'},
  '16:9': {w: 1920, h: 1080, texto: 'formato horizontal 16:9'},
  '3:4': {w: 1080, h: 1440, texto: 'formato vertical 3:4'},
};

// Fondo para recursos sueltos (capas): croma uniforme que después se quita en ingresar.
export const FONDOS_CROMA = {
  verde: {hex: '#00B140', texto: 'aislado sobre fondo verde croma plano y uniforme (#00B140), sin sombras en el fondo, bordes nítidos'},
  magenta: {hex: '#FF00FF', texto: 'aislado sobre fondo magenta plano y uniforme (#FF00FF), sin sombras en el fondo, bordes nítidos'},
};

/**
 * Arma el prompt final en español para pegar en Gemini.
 * @param {{descripcion:string, estilo?:string, formato?:string, capa?:'verde'|'magenta'|null, extra?:string[], conReferencias?:boolean}} o
 */
export function armarPrompt(o) {
  const partes = [];
  partes.push(`Generá una imagen: ${o.descripcion.trim().replace(/\.$/, '')}.`);
  if (o.conReferencias) partes.push('Usá las imágenes adjuntas como referencia (mantené diseño, proporciones y colores del objeto o personaje).');
  const est = o.estilo && ESTILOS[o.estilo];
  if (est) partes.push(`Dirección de arte: ${o.capa ? est.capaPrompt : est.prompt}`);
  if (o.capa) partes.push(`Recurso para animar por separado: ${FONDOS_CROMA[o.capa].texto}. El objeto entero dentro del cuadro, con margen.`);
  for (const e of o.extra ?? []) partes.push(e);
  partes.push(...REGLAS);
  if (o.formato && FORMATOS[o.formato]) partes.push(`Imagen en ${FORMATOS[o.formato].texto}, máxima resolución.`);
  return partes.join(' ');
}
