# Referencias creativas de Ítera

Qué estudiamos de cada estudio, cómo lo pudimos ver y qué principio nos llevamos.
Regla: tomamos principios (ritmo, cámara, materiales, composición), nunca personajes, música,
composiciones exactas ni recursos propietarios. Cada video nuevo debe tomar como referencia
principal un estudio distinto al del video anterior (ver `historial-videos.md`).

## Cómo se pudo analizar (diciembre 2026)

| Estudio | Acceso | Qué se vio |
|---|---|---|
| BUCK | Videos completos (Mux, `stream.mux.com/<id>/medium.mp4`) | Nothing Playground (62 s), J.P. Morgan Payments (95 s), Playgrounds InMotion, Comfy, The Outlook Firebrand: hojas de 20 cuadros por pieza |
| Ordinary Folk | Cortes en loop de 3-10 s (`media.ordinary.co`) | Webflow E-commerce, No-code, Manifesto; Gemini (titular + ideas) |
| Builders Club | Solo fotogramas (miniaturas de Mux) | 12 cuadros de su reel |
| Studio Dumbar | Solo fotos del sitio; los videos están en Vimeo y Vimeo bloquea la reproducción desde el servidor | DEMO 2020 y DEMO 2025 |
| FutureDeluxe | Solo fotos del sitio (Vimeo bloqueado) | Squarespace |
| ManvsMachine | Solo fotos del sitio (Vimeo bloqueado) | Born Mercurial, Air Max Day |

Pendiente: ver completos los videos de Vimeo (Dumbar, FutureDeluxe, MvsM) desde el navegador de Lucas.

## Estilo 1 · Motion graphics tecnológico premium

- **Ordinary Folk · Webflow E-commerce / No-code** (https://www.ordinaryfolk.co/project/webflow-ecommerce,
  https://www.ordinaryfolk.co/project/webflow-welcome-to-the-age-of-no-code): la interfaz nunca es plana; son
  losas con espesor, sombra y biseles, vistas desde ángulos bajos y con cámara que viaja entre capas. Un solo
  acento vivo (orbe verde) marca «esto funciona». Fondo cálido neutro con líneas de retícula finas.
- **Ordinary Folk · Gemini** (https://www.ordinaryfolk.co/project/gemini): arranca con una frase que se escribe
  palabra por palabra sobre blanco, corte a negro, y la palabra se disuelve en partículas que forman el logo.
  Constelaciones de esferas con marcos finos = «ideas». Lección: un concepto por plano, transiciones que
  transforman (texto → partículas → logo) en lugar de cortar.
- **BUCK · Nothing Playground** (https://buck.co/work/nothing-playground): collage dentro de una retícula,
  pixelado y transparencias; cierre minimalista negro con elipses de línea fina. Lección: textura secundaria
  (pixeles, grilla) que acompaña sin competir.

## Estilo 2 · Editorial y tipografía cinética

- **Studio Dumbar · DEMO** (https://studiodumbar.com/work/demo, https://studiodumbar.com/work/demo-2025):
  tipografía generativa en pantallas gigantes, repetición, peso variable, contraste máximo.
- **BUCK · J.P. Morgan Payments** (https://buck.co/work/jpmorgan-payments): línea fina de precisión (arcos,
  cruces de retícula, ángulos acotados), degradés de amanecer, números grandes y finos, mucho aire. Planos de
  3-5 s, transiciones por línea que se dibuja.
- **BUCK · Comfy** (https://buck.co/work/comfy-brand-refresh): formas planas de la marca que barren la
  pantalla y construyen el logo letra por letra.
- **BUCK · Playgrounds InMotion / The Outlook** (https://buck.co/work/playgrounds-in-motion,
  https://buck.co/work/the-outlook-firebrand): tipografía como textura repetida que llena el cuadro.

## Estilo 3 · 3D abstracto y publicidad conceptual

- **FutureDeluxe · Squarespace** (https://futuredeluxe.com/work/squarespace): un objeto escultórico orgánico
  sobre cielo degradé; materiales con subsuperficie y brillo; composición centrada, mucho espacio negativo.
- **ManvsMachine · Air Max Day / Born Mercurial** (https://mvsm.com/project/airmax-day,
  https://mvsm.com/project/born-mercurial): objetos táctiles (vidrio, esferas, metal) en escenarios físicos;
  materia que se retuerce como metáfora del producto.
- **BUCK · Comfy** (https://buck.co/work/comfy-brand-refresh) y **Builders Club** (https://builders-club.com/):
  vidrio con esfera adentro, degradés violeta-azul, producto en blanco infinito con macro y profundidad de campo.

## Cómo se aplicaron en «Tu vidriera no cierra» v2

- **Ordinary Folk · Webflow E-commerce**: el producto se muestra con interfaz real y profunda (tienda con fotos,
  talles, carrito), con cámara que cambia de altura y de lente en cada paso en lugar de repetir el mismo encuadre.
- **Ordinary Folk · A new era of no-code (Manifesto)**: transiciones que transforman, no que cortan: la última
  ranura de luz de la persiana se convierte en el canto del teléfono.
- **FutureDeluxe · Squarespace**: set de producto escultórico (podios cerámicos, vitrinas retroiluminadas,
  luz de estudio con recorte) para el cierre, con un solo objeto protagonista.
- **BUCK · Nothing Playground**: textura secundaria discreta (grano, etiquetas mono «01 · ELEGÍS») que acompaña
  sin competir con la imagen.
- Propio de Ítera: violetas de la marca en la luz, DM Sans + Instrument Serif, datos de demostración («Vereda ·
  tienda demo», pedidos ficticios), reloj que avanza de 20:58 a 08:00.

## Aprendizajes de producción

- Blender 5 corre en el container con `pip install bpy` en un Python 3.11 (`/opt/bpyenv`). Cycles CPU:
  ~35 s por cuadro a 864×1536 con 16 muestras + OpenImageDenoise (sin otras tareas en paralelo).
  Renderizar dos cosas a la vez en 4 núcleos multiplica los tiempos: mejor en serie.
- Three.js dentro de Remotion con `GL=swangle`: sombras suaves, RoomEnvironment y texturas de lienzo alcanzan
  un look tipo Ordinary Folk. PCFSoftShadowMap ya no existe en three 0.187 (usa PCF).
- Vidriera v2 en Cycles CPU: la calle (vidrio, luces de interior) cuesta ~37 s por cuadro a 810×1440 y 20 muestras;
  el set de estudio ~10 s. Los style frames a 1080×1920 y 48 muestras, ~1,5 min cada uno.
- La pantalla del teléfono es una imagen por cuadro renderizada en Remotion (`VidrieraPantalla`) y aplicada como
  emisión en Blender; bajar el brillo del reflejo (Layer Weight 0,07) evita que se lave con fondos claros.
- La tipografía de la marca (DM Sans) es variable de 100 a 1000: animar el peso es un recurso propio.
