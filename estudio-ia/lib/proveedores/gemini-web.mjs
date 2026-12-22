// Control del navegador / integración directa con gemini.google.com: DESACTIVADO a propósito.
//
// Verificado el 21/12/2026:
// - gemini.google.com/robots.txt dice "User-agent: *  Disallow: /app/  Disallow: /chat/" (la pantalla del chat).
// - Las Condiciones de Google prohíben "usar medios automatizados para acceder a contenido de cualquiera de
//   nuestros servicios infringiendo las instrucciones legibles por máquina (por ejemplo, robots.txt)".
// - La API con generación de imágenes no tiene nivel gratis (todo modelo de imagen figura "Not available" en Free).
//
// Por eso el proveedor que se usa es "manual" (hoja de pedido + ingreso automático): Lucas genera y descarga
// en su sesión de Gemini, y todo lo demás (prompts, referencias, evaluación, recorte, caché, animación,
// render, historial) es automático. Si Google publica una vía permitida (por ejemplo, un nivel gratis de la
// API de imágenes o una integración oficial), se implementa acá con la misma interfaz:
//   generar({prompt, refs, formato}) → Promise<string[]> (rutas de las imágenes descargadas)

export async function generar() {
  throw new Error('La automatización directa de gemini.google.com está desactivada: sus condiciones y su '
    + 'robots.txt no la permiten. Usá el flujo de hoja de pedido (node cli.mjs hoja <pedido>).');
}
