# Estudio IA · imágenes de Nano Banana (Gemini) para los Reels de Ítera

Sistema para sumar imágenes de calidad publicitaria hechas con **Nano Banana** (la cuenta de Google AI Pro de
Lucas) a los videos de Ítera, sin la API paga de Google ni servicios extra.

## Por qué no es 100 % automático

Se verificó el 21/12/2026 antes de implementar:

- `gemini.google.com/robots.txt` dice `User-agent: *` · `Disallow: /app/` · `Disallow: /chat/` (la pantalla del chat).
- Las [Condiciones del Servicio de Google](https://policies.google.com/terms) prohíben «usar medios automatizados
  para acceder a contenido de cualquiera de nuestros servicios infringiendo las instrucciones legibles por máquina
  (por ejemplo, robots.txt)».
- La [API de Gemini](https://ai.google.dev/gemini-api/docs/pricing) no tiene nivel gratis para ningún modelo de
  imagen (Gemini Flash Image, Gemini 3 Pro Image, Imagen 4: «Not available» en Free).

Un bot que maneje gemini.google.com con Playwright o Chrome DevTools pone en riesgo la cuenta de Google de Lucas,
así que **no se implementó** (queda el lugar en `lib/proveedores/gemini-web.mjs`, desactivado y con la explicación).
Se aplicó el plan B que pidió Lucas: un **flujo semiautomático** donde lo único manual es pegar los prompts en
Gemini y bajar las imágenes. Todo lo demás lo hace Claude.

| Paso | Quién |
|---|---|
| Concepto, dirección de arte, storyboard, prompts, referencias | Claude |
| Revisar la biblioteca y reutilizar lo que ya existe | Claude (automático) |
| Pegar cada prompt en Gemini, descargar la imagen | **Lucas** (≈1 minuto por imagen) |
| Arrastrar las descargas al hilo de Claude | **Lucas** |
| Guardar original, evaluar, recortar al formato o recortar el fondo (capas), hoja de contacto | Claude (automático) |
| Revisar a ojo, pedir correcciones, animar, renderizar, control de calidad, registrar | Claude |
| Publicar en Instagram | Solo con OK de Lucas |

**Antes de empezar (una sola vez):** en gemini.google.com → Configuración → *Media Watermark*, apagar la marca de
agua visible ([ayuda de Google](https://support.google.com/gemini/answer/17405358)). Es una opción oficial;
la marca invisible SynthID queda igual. No se borran marcas de agua por otros medios.

**Límites:** en Google AI Pro la generación de imágenes tiene cupo por cómputo que se renueva cada 5 horas, con tope
semanal ([límites de Gemini](https://support.google.com/gemini/answer/16275805)). Pedir 3 a 6 imágenes por Reel y
reutilizar la biblioteca. Si Gemini muestra un captcha, un aviso de límite o de verificación, se frena y se sigue
otro día: no se intenta esquivar.

## «Creá el video de hoy para Itera»: el proceso

1. **Historial:** `node estudio-ia/cli.mjs proximo` → estilo de la rotación, servicio, público y CTA menos usados, y
   la lista de conceptos que no se repiten. Leer también `/mnt/project-files/itera-reels/estudios/referencias-creativas.md`.
2. **Concepto** publicitario original (metáfora nueva, nunca de la lista `noRepetir`).
3. **Referencias:** mirar 2 a 4 trabajos reales de los estudios del estilo (ver «Referencias permanentes») y anotar
   qué principio se toma (luz, materiales, ritmo, composición). Nunca copiar campañas ni recursos.
4. **Dirección de arte** (paleta de la marca, materiales, luz, cámara) y **storyboard** de 5 a 8 planos.
5. **Prompts:** escribir el storyboard de recursos en JSON (ver `ejemplos/prueba.json`). Cada plano que se anima
   por partes va separado: fondo (`formato`), objetos y personajes como **capa** (`"capa": "verde"`, o `"magenta"`
   si el objeto es verde). Para un personaje consistente o varias vistas de un objeto, la primera imagen aprobada
   va como `refs` de las siguientes.
6. `node estudio-ia/cli.mjs lote mi-storyboard.json` → reutiliza lo que ya existe y arma la **hoja de pedido**.
   Claude la actualiza en el artifact fijo «Pedido de imágenes para Gemini» y le avisa a Lucas.
7. Lucas genera y descarga en Gemini, y arrastra las imágenes al hilo.
8. `node estudio-ia/cli.mjs ingresar <pedido> <archivos en orden>` (o `--asignar nombre=archivo`): guarda el
   original, evalúa (resolución, proporción, nitidez, fondo croma limpio), ajusta al formato o recorta la capa y
   arma una hoja de contacto. Claude la mira y:
9. `aprobar <produccion/nombre>` o `corregir <produccion/nombre> "qué cambiar"` (nueva versión con la anterior como
   referencia; vuelve al paso 7). Revisar a ojo: texto o logos inventados, manos/rostros raros, estilo fuera de marca.
10. Los recursos quedan en `public/ia/<produccion>/` para Remotion (`staticFile('ia/<produccion>/<nombre>.png')`).
11. **Animación** con `src/ia/Capas.tsx` (ver abajo) + las herramientas que ya existen (Three.js, Blender, tipografía
    cinética de `src/campaign`). El logo es siempre el real (`LogoMark`/`Logo3D`), nunca uno generado.
12. **Render** local: `BROWSER=<chrome-headless-shell> node scripts/render-ia.mjs <Composicion> out/x.mp4`
    (cuadros sueltos para revisar: `--frames 0,120,240`).
13. **Control de calidad** (cuadros clave, zona segura, ritmo, audio a -14 LUFS) y
    `node estudio-ia/cli.mjs registrar produccion.json` para que no se repita.

## La herramienta (`node estudio-ia/cli.mjs …`)

| Comando | Qué hace |
|---|---|
| `pedir --nombre X --descripcion "…" [--ref a.png] [--formato 9:16] [--destino public/ia/…] [--estilo …] [--capa verde] [--produccion …]` | Pide un recurso suelto (o lo reutiliza si ya existe igual) |
| `lote storyboard.json` | Pide todos los recursos de una producción |
| `hoja <pedido>` | Rehace la hoja de pedido (HTML en `/mnt/project-files/itera-reels/estudio-ia/pedidos/`) |
| `ingresar <pedido> archivos… [--asignar nombre=archivo]` | Recibe las descargas: original, evaluación, procesado, hoja de contacto |
| `aprobar` / `rechazar <produccion/nombre>…` | Resultado de la revisión a ojo |
| `corregir <produccion/nombre> "instrucción"` | Pide una nueva versión con ese cambio |
| `estado [pedido]`, `buscar <palabras>` | Qué hay pedido, listo o para reutilizar |
| `proximo`, `registrar produccion.json`, `historial`, `estilos` | Historial y rotación diaria |

Formatos: `9:16`, `4:5`, `1:1`, `16:9`, `3:4`. Estilos: `motion-tech`, `editorial`, `3d-abstracto`, `personajes`,
`cinematografico` (en `lib/direccion.mjs`, con su prompt de dirección de arte).

Para regenerar algo que ya existe a propósito: `--forzar`.

### Módulos

| Módulo | Archivo |
|---|---|
| Control del navegador / integración con Gemini | `lib/proveedores/gemini-web.mjs` (desactivado, ver arriba) + `lib/hoja.mjs` (flujo semiautomático) |
| Generación y edición (pedidos y correcciones) | `lib/pedidos.mjs` |
| Descarga de recursos al proyecto | `lib/ingresar.mjs` |
| Evaluación visual | `lib/evaluar.mjs` (+ hoja de contacto en `lib/procesar.mjs`) |
| Procesado (formato, recorte de capas) | `lib/procesar.mjs` |
| Almacenamiento y caché | `lib/biblioteca.mjs` → `biblioteca.json` |
| Dirección artística | `lib/direccion.mjs` |
| Producción audiovisual | `src/ia/Capas.tsx`, ejemplo `src/ia/PruebaEstudioIA.tsx` |
| Renderización | `scripts/render-ia.mjs` |
| Historial de contenido | `lib/historial.mjs` → `historial.json` |

Los **originales** de Gemini se guardan en `/mnt/project-files/itera-reels/estudio-ia/originales/` (no en el repo
público). Los recursos procesados van al repo en `public/ia/` porque el render los necesita.

## Animar en capas (`src/ia/Capas.tsx`)

Para que no sea una sucesión de fotos con zoom:

- `Plano`: fondo con movimiento de cámara; `profundidad` distinta por plano = paralaje real.
- `Revelar`: máscaras animadas (`rendija` tipo persiana, `iris`, `diagonal`) para transiciones con sentido.
- `Recorte`: objeto con fondo quitado que entra en 3D con resorte, flota, proyecta sombra y tiene un brillo que
  recorre solo su silueta.
- `HazDeLuz`: barrido de luz sobre la escena.

Combinar con UI real en HTML (avisos, pantallas), tipografía cinética, Three.js/Blender para piezas 3D y el logo real.

## Referencias permanentes

Ordinary Folk (ordinaryfolk.co, caso Webflow E-commerce), BUCK (buck.co/work), Studio Dumbar (demo 2025),
FutureDeluxe, ManvsMachine (mvsm.com), Builders Club. Se toman principios, no campañas ni recursos.
