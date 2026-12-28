# Preparar y publicar

**En la cola:** `queue/DIA/` con `reel.mp4`, `reel.txt`, `portada.jpg` y `calidad.json`, en `main` al menos un día antes. `daily.mjs` publica a las
12:00; hay dos horarios de respaldo y la tarea de Claude, y `published.md` evita repetir. Nada se publica en una cuenta o plataforma que Lucas no
haya autorizado: hoy, solo Instagram (`iteraconsultora`).

**Portada** (Lucas, 26/12/2026: «ponérselas a los videos siempre»). `historias/portadas.json` + `node scripts/portada.mjs DIA`: el mejor cuadro del
video, un título de dos a cinco palabras que dé curiosidad, siempre en el mismo lugar, y letra según el mundo del video. En el perfil se recorta
arriba y abajo: lo importante va al centro. Mirarla en chico.

**Texto.** Primera línea con gancho, hasta 125 caracteres, que no repita la portada; amplía la idea; cierra según `cierre`; hasta cinco hashtags, que
cambian con el tema. Pocos emojis y nada de frases de folleto.

**Otras plataformas.** El mismo archivo sirve para TikTok y Shorts (9:16, zonas seguras de las tres, sin marcas de agua). `node
scripts/contenido/plataformas.mjs DIA` escribe `tiktok.txt` y `shorts.txt`. TikTok lo sube Lucas a mano; Shorts espera a que exista el canal
y él lo autorice.

**Si algo falla.** La subida falla o rechaza la portada: tres intentos con ella y recién después sale sin portada, con el mismo cuadro del video. Para probar toda la
cola sin publicar: «portadas» en `vista-previa.txt`. Reel rechazado en la revisión: no sale. Corrida cortada: la de respaldo sigue desde lo que
falta. Volver a dos Reels: variable `REELS_POR_DIA=2`. Reglas anteriores: `/mnt/project-files/respaldos/` y el historial de git.

## Fechas festivas e historias (Lucas, 22/12/2026)

- Lucas quiere que se juegue con las fechas festivas: Reel, imagen e historias del día tienen que hablar de la fecha.
  La imagen festiva se hace con escenas propias (`Festiva` + `historias/festivas.json`) o en collage
  (`FestivaCollage` + `scripts/estudio/festivas_recortes.py`) y va en `queue/DIA/post.jpg` y sale a las 19:00.
- Publicaciones del feed e historias: `publicaciones.md` e `historias.md` (desde el 26/12/2026 reemplazan la imagen diaria y las dos historias por día).

## Mencionar al cliente

Lucas, 28/12/2026 («Sí, mencionarlos en el texto»): cuando una pieza muestra el proyecto de un cliente, su cuenta va en el texto, pegada al nombre. Son
@kham_mayorista, @curnutacuadernos y @somos.ceyba (sacadas de la web de cada uno). Una cuenta nueva se confirma en la web del cliente antes de escribirla.
