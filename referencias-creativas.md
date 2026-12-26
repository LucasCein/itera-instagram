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

## Referencias sumadas el 22/12/2026 (estrategia de diversidad)

Vistas en 12 cuadros por pieza, sin sonido, salvo la nota de stop motion, que se leyó.

- **BUCK · Asana Silos** (https://buck.co/work/asana-silos): seis silos reales y deteriorados, filmados como
  retratos, son el chiste de las áreas que no se hablan; el producto aparece recién en el último tercio. Lección:
  un objeto real y feo, encuadrado con seriedad, hace humor sin personajes dibujados. Sirve para `personajes` y `cine`.
- **BUCK · Dunkin' Munchkins** (https://buck.co/work/dunkin-munchkin-holiday): objetos con cara en un local
  completo, cámara a la altura del objeto, materiales de tejido y masa, paleta rosa y naranja, y cierre oscuro con
  una sola frase. Lección: el personaje es el producto y todo el set responde a su escala.
- **BUCK · Alinta True Power** (https://buck.co/work/alinta-true-power): una misma construcción escultórica quieta
  mientras cambia el paisaje entero (desierto, playa, ciudad al atardecer). Lección: un objeto fijo y un mundo que
  cambia dan variedad y continuidad a la vez.
- **BUCK · Bluevine** (https://buck.co/work/bluevine), marca para pequeñas empresas: del plano técnico del logo a
  formas llenas, con fondos plenos de color distinto en cada plano. Lección: color pleno y formas grandes para `editorial`.
- **BUCK · The return of stop motion** (https://pencilsdown.buck.co/p/the-return-of-stop-motion): la gente valora
  lo que se nota hecho a mano; el detrás de cámara valida el truco. Lección para `experimental`: papel, tiza y
  maquetas con textura visible, y mostrar a veces cómo se hizo.

Pendientes de mirar: Ordinary Folk (Techless «Less is more», Introducing Spline, Minima Manifesto), Studio Dumbar
(Google Sans Flex, DEMO 2025), FutureDeluxe (Reel 2026, Arc'teryx S25).

## Referencias de ritmo y atención sumadas el 22/12/2026

Se leyeron análisis de terceros y las guías de TikTok; los videos de estos creadores no se vieron (YouTube no se puede
abrir desde este entorno). Son técnicas para adaptar, no estilos para copiar.

- **TikTok for Business** (https://ads.tiktok.com/business/en-US/blog/creative-best-practices-top-performing-ads): según
  TikTok, el 90 % del recuerdo de un anuncio se juega en los primeros seis segundos. Estructura gancho, desarrollo y cierre.
- **Johnny Harris** (https://medium.com/@LMK_writing/how-johnny-harris-mastered-visual-storytelling-on-youtube-343ddf9160ec):
  primero la prueba visual y después la explicación; el comienzo hace una promesa y el resto la cumple; el guion
  explica lo que ya se está viendo. Sirve para `educativo-agil` y `progresivo`.
- **Iman Gadzhi** (https://sozai.app/transcript/ai-edit-iman-gadzhi-videos/): más animación en la introducción que en el
  desarrollo; se anima lo que importa (una cifra, una promesa, una prueba) y no todo; escenas solo con efectos, sin música.
- **Alex Hormozi** (https://joyspace.ai/hormozi-editing-style-2026-analysis, nota de una empresa que vende subtítulos):
  sacar los tiempos muertos y abrir con texto grande sigue funcionando; las letras amarillas gigantes, los emojis y los
  «whoosh» genéricos ya cansan. No usarlos.
- **Daniel Schiffer** (https://lensvid.com/technique/reacting-to-daniel-schiffers-take-on-my-handheld-broll-piece/): planos
  de acción muy cerca, foco que cambia en movimiento, y un plano que termina como empieza el siguiente (misma dirección, color o
  desenfoque); esta última idea es del autor de la nota. Sirve para `retencion` y `3d-hipnotico`.
- **MagnatesMedia:** no se encontró un análisis confiable para leer. Pendiente.

## Qué hace que un Reel llegue a más gente (leído el 22/12/2026)

- Adam Mosseri, de Instagram: las tres señales principales son tiempo de visualización, «me gusta» y envíos; los envíos pesan
  un poco más para llegar a quienes no siguen la cuenta
  (https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-for-2025/738034/).
- Instagram para creadores: para ser recomendado, video original, vertical, sin marcas de agua de otras apps, de hasta 3
  minutos y con un gancho en los primeros 3 segundos
  (https://creators.instagram.com/blog/instagram-recommendations-eligibility-tips-creators).
- Buffer: hacer piezas para mandarle a un amigo concreto y publicar una continuación cuando una funciona
  (https://buffer.com/resources//instagram-algorithms/).

## Formatos que funcionan (leído el 26/12/2026)

- **Revid** (https://www.revid.ai/blog/short-form-video-trends): 176.367 videos de TikTok con más de mil «me gusta» (oct 2025 a oct
  2026). Humor: mediana de 155 mil vistas; punto de vista en primera persona: 107 mil; sin cara a cámara: 114 mil contra 67 mil con cara.
  Los de menos de 15 segundos son los que más se comparten por vista. La muestra solo tiene videos que ya habían andado y la empresa
  vende videos sin cara: es una pista, no una prueba.
- **SocialPilot** (https://www.socialpilot.co/blog/social-media-content-series-guide): las series funcionan con una premisa que se
  repite, un personaje que la sostiene y una frecuencia que se cumple. Prueba útil: si no salen seis episodios de la premisa, no alcanza.
- **Mean CEO** (https://blog.mean.ceo/instagram-reels-trends-december-2026/): textos con un mensaje escondido que obligan a volver a
  mirar, y trabajos de antes y de ahora lado a lado.
- No encontramos datos confiables de agencias de desarrollo web en particular. Los números de nuestra cuenta mandan sobre estos.
