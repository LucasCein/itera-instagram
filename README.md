## Cómo entran los Reels desde el 21/12 (IMPORTANTE)
- Solo se publican videos YA PRODUCIDOS con el estándar audiovisual (estandares/ESTANDAR_AUDIOVISUAL.md):
  `queue/AAAA-MM-DD/reel.mp4` + `reel.txt` → 12:00 (video completo, junto con la imagen `post`)
  y `queue/AAAA-MM-DD/portada.jpg` + `calidad.json` (portada y revisión aprobada)
- Cargarlos con al menos un día de adelanto (commit en main). Si falta el mp4, ese turno no publica Reel (la imagen sale igual).
- **Un solo Reel por día, a las 12:00** (Lucas, 26/12/2026), siempre producido con el estándar completo. A las 19:00 salen la publicación del feed (tres o cuatro días por semana) y las historias. Para volver a dos: variable `REELS_POR_DIA=2`.

# Ítera · Instagram automático

Todos los días este repositorio arma y publica en **@iteraconsultora**:

- **9:00**: historias.
- **12:00**: historias + el Reel (`reel`).
- **19:00**: publicación del feed (carrusel o imagen, tres o cuatro por semana) + historias. Qué sale cada día: [`CALENDARIO.md`](CALENDARIO.md).

Los Reels llevan el presentador de Ítera, voz en off y música propia de fondo (rota entre las bases `public/music/base-*.mp3`).

## Cómo funciona
1. El contenido de cada día está en `queue/AAAA-MM-DD/`:
   - `reel.json` (escenas del video) y `reel.txt` (texto de la publicación)
   - `post.json` (diseño de la imagen) y `post.txt` (texto)
   - (hasta el 25/12/2026 había un segundo Reel, `reel2.json`: ya no se usa)
   - `carrusel-1.jpg`, `carrusel-2.jpg`… o `post.jpg` (1080×1350) + `post.txt`: publicación del feed (`estrategia/publicaciones.md`).
   - `historia1.jpg`, `historia2.jpg`… (JPEG de 1080×1920, sin stickers: la API de Meta no los admite). La hora de cada una está en `historias/DIA.json` (`estrategia/historias.md`).
   - `revision-feed.json`: aprobación de publicaciones e historias. Lo que no está aprobado, o cambió después, no se publica.
2. GitHub Actions (`.github/workflows/daily.yml`) corre todos los días, arma el video y la imagen y los sube a Instagram con la API oficial de Meta.
3. Claude carga el contenido de la semana siguiente en `queue/`.

## Interruptor de publicación
La variable del repo `AUTO_PUBLISH` (Settings → Secrets and variables → Actions → Variables):
- `true`: publica de verdad.
- cualquier otro valor o vacía: arma todo pero **no publica** (modo prueba). El video y la imagen quedan para descargar en la pestaña Actions.

## Secretos (Settings → Secrets and variables → Actions)
- `IG_ACCESS_TOKEN`: token de la app de Meta "Itera Publicador" (no vence).
- `GEMINI_API_KEY`: voz en off gratis de Google (aistudio.google.com/apikey). Variable opcional `GEMINI_VOICE` (por defecto Puck).
- Alternativas pagas: `OPENAI_API_KEY`, `ELEVENLABS_API_KEY` (+ variable `ELEVENLABS_VOICE_ID`) o `AZURE_SPEECH_KEY` (+ `AZURE_SPEECH_REGION`). Sin ninguna, el Reel sale sin voz.

## Para probar en tu compu
```bash
npm ci
npm run studio            # ver y editar las plantillas
DAY=2026-12-14 npm run daily   # arma el contenido de ese día sin publicar
```

## Reels premium (desde el 15/12/2026)

Pedido de Lucas: **todos** los Reels se hacen con la calidad de la campaña "Copiar y pegar" (`src/campaign`).
Por eso `scripts/daily.mjs` ahora arma cada Reel con la composición **`ReelPro`** (`src/pro/`, 1080×1920 a 60 fps):

- Usa **los mismos guiones** de `queue/` (mismos tipos de escena y campos: `hook`, `chat`, `flow`, `project`, `cta`, etc.). La tarea semanal sigue escribiendo igual que siempre.
- Cada tipo de escena está rediseñado: mockups 3D de celular y notebook, tipografía cinética con la serif itálica de la marca, luces, transiciones (circular cuando cambia de noche a día), microinteracciones y cámara.
- **Luz**: el problema va en "noche" (fondo oscuro) y la solución en "día" (lavanda). Cada tipo ya trae su luz; se puede forzar con `"mode": "noche"` o `"dia"` en una escena.
- **Presentador**: en formato `presentador` el personaje original abre (gancho) y cierra (llamado a la acción) hablando con la voz, con luz de estudio. Rota solo: 2 de cada 5 Reels.
- **Sonido**: `scripts/pro/sound.mjs` compone música original y efectos sincronizados con cada animación, y baja la música cuando habla la voz. Es audio propio, sin licencias de terceros. Al final se normaliza a -14 LUFS (lo que pide Instagram).
- En `chat`, `badge` cambia la etiqueta "⚡ Respuesta automática" (texto propio, o `false` para ocultarla) cuando el chat no es un bot.
- En `phone` se puede poner la hora y la fecha de la pantalla bloqueada: `time` (ej. `"23:14"`) y `date` (ej. `"Esta noche"`), para que coincidan con lo que dice la voz. Si no vienen, sale 9:41.
- Escenas nuevas opcionales: `stat` (`from`, `to`, `prefix`, `suffix`, `label`: número grande que rueda). En `hook` se puede elegir `visual`: `keys`, `notifs`, `stock`, `search`, `calendar`, `browser`, `clock`, `orbs` (si no, se elige solo por el tema).
- Para que se luzcan: títulos cortos (hasta ~30 letras, lo destacado después de `|`), 3 o 4 ítems por lista, textos de botón cortos (`sub` de `cta`, hasta ~20 letras).
- Revisar fotogramas sin renderizar todo: `node scripts/pro/frames.mjs queue/AAAA-MM-DD/reel.json /tmp/hoja.png 2`.
- Si la plantilla premium fallara en GitHub, el día no se pierde: sale con la plantilla clásica (`Reel`). `PRO=false` fuerza la clásica.

## Que los videos no sean todos iguales (plantilla clásica)

- **Estilo visual (`look`)**: cada Reel usa uno de 4 estilos (0 lavanda, 1 noche, 2 cuadrícula, 3 violeta, 4 neón: fondo negro, títulos gruesos en mayúsculas y brillo violeta), con fondo, colores, transición, animación del gancho y lugar del presentador distintos. Si el JSON no trae `look`, rota solo.
- **Íconos automáticos**: cuando la voz dice palabras como WhatsApp, venta, tiempo, stock, Google, turno o cliente, salta un ícono animado en ese momento.
- **Más cortes**: preferí escenas de 3 a 4 segundos; si una frase es larga, partila en dos escenas con visuales distintos.
- **Formato (`format`)**: `podcast` (arriba la animación, en el medio la palabra que se dice y abajo el presentador en su escritorio con micrófono, auriculares, mate y la mascota; cortes entre plano general y primer plano), `presentador` (con el personaje) o `pantalla` (sin personaje: animación a pantalla completa, barra de progreso y subtítulos grandes palabra por palabra). Si no viene, rota: 3 de cada 5 Reels van sin personaje. No lo pongas en el JSON salvo que quieras forzarlo.
- **Escenas que muestran lo que se dice**: elegí la escena que ilustra la frase de la voz.
  - `chat` (WhatsApp con mensajes que llegan), `calendar` (agenda que se llena de turnos), `sheet` (planilla caótica u ordenada),
    `search` (búsqueda en Google, aparecés o no), `phone` (celular que recibe avisos), `compare` (antes/después),
    `clock` (horas que se van), `loading` (web que no carga), `bigtext` (frase grande),
    `storm` (lluvia de mensajes), `flow` (un pedido que recorre los pasos, con íconos), `boxes` (cajas de stock que se venden), `slider` (deslizador antes/después),
    y las de siempre: `hook`, `problem`, `steps`, `automation`, `ecommerce`, `dashboard`, `stat`, `cta`.
  - Escenas editoriales para `reel2` con `"estilo": "editorial"` (papel, tinta y un acento; `src/pro/scenes/EditorialScenes.tsx`): `cartel` (`text` con `|` por renglón, se tacha con marcador), `grilla` (`rows`, `cells`, `total`: casilleros que se llenan y suman), `lista` (`items`; `tildar`: índices que se tildan, `desde`, `listos`, `renglones`: continúan la lista de la escena anterior), `pila` (`items`: nombres de archivo que se amontonan; con `junta` y `detalle` se vuelven uno solo) y `columnas` (`left`, `right`, `items: [{t, lado}]`: papeles mezclados que se separan en dos).
  - `chat` y `phone` aceptan `time` (hora de la pantalla). `project` acepta `scrollFrom` (desde qué % de la captura arranca). El corte de línea de un título lo decide el largo: probá mover el `|` para que no quede una palabra suelta.
- **Reglas de contenido:** están en [`estrategia/`](estrategia/README.md), un tema por archivo. Los Reels los produce el hilo de producción (uno por día, 12:00).
- **Para la tarea semanal (IMPORTANTE, manda sobre su texto)**: desde el 26/12/2026 hay **un solo Reel por día** y se produce aparte. **No crear `reel.json`, `reel2.json` ni `reel3.json`.** **Tampoco `post.json`** (la plantilla vieja quedó apagada). La tarea se ocupa de las publicaciones del feed y las historias de los siete días siguientes, según `estrategia/publicaciones.md` y `estrategia/historias.md`, y de la revisión semanal (`estrategia/metricas.md`).
- El código soporta un turno `tarde` (reel3, 16:00) pero está apagado: no hay cron ni archivos reel3.
- **Videos de proyectos reales (casos de éxito)**: escena `project` muestra la página real en un navegador (`device: web`) o celular (`device: movil`) que se desplaza sola. Campos: `image` (`projects/{id}-web.jpg` o `-movil.jpg`), `url`, `title`, `tag`, `points`, `scroll` (cuánto baja, en %; páginas largas en celular: 5-12). Las capturas se sacan solas: editá `proyectos.json` y pusheá (workflow shots). Usar `"format": "pantalla"`. Al menos 1 Reel de proyecto por semana, rotando proyectos; textos SOLO con lo que dice el portfolio de iteraconsultora.com.ar (no inventar números). PulsePadel bloquea robots: no hay captura.
  - Regla: no repetir la misma combinación de escenas en el mismo día, y que cada escena tenga que ver con su `say`.
  - **Variedad de contenido (Lucas, 21/12)**: hay demasiados Reels con planillas y temas parecidos. Antes de escribir, leer `published.md` de las últimas 4 semanas y no repetir tema, problema ni gancho. La escena `sheet` (planilla) como mucho 1 vez por semana. No repetir el mismo tipo de escena central (chat, ecommerce, calendar, dashboard, flow, compare…) en Reels de días seguidos. Rotar rubros (comercio, gastronomía, salud, servicios profesionales, oficios, educación, industria, logística) y ángulos (historia de un cliente, dato curioso, mito, error común, antes/después, detrás de escena de cómo trabajamos, pregunta frecuente). Todos con voz (`say` en cada escena).

Plantillas: `src/Reel.tsx` (escenas), `src/Character.tsx` (presentador), `src/Post.tsx` (imagen), `src/brand.ts` (colores y fuentes).
Remotion se usa con licencia gratuita (equipo de 3 personas o menos).

## TikTok (a mano)

Cada Reel que se publica en Instagram queda también en la release
[`tiktok`](https://github.com/LucasCein/itera-instagram/releases/tag/tiktok) (`AAAA-MM-DD-reel.mp4`, `-reel2`, `-reel3`).
El texto está en `queue/AAAA-MM-DD/<reel>.txt`. Claude los pasa al hilo del proyecto y Lucas los sube a TikTok desde el celular.

## Estudio IA (imágenes de Nano Banana / Gemini)

Para sumar imágenes de calidad publicitaria generadas con la cuenta de Google AI Pro a los Reels: ver
[`estudio-ia/LEEME.md`](estudio-ia/LEEME.md) (pedidos, caché, evaluación, recorte de capas, historial y el proceso
de «Creá el video de hoy»). Instalar con `cd estudio-ia && npm ci`.

## TikTok automático (Buffer)

Desde el 29/12 cada Reel que sale en Instagram se publica solo en TikTok (@itera.consultora) a través de
Buffer (plan gratis, programador aprobado por TikTok): `scripts/tiktok-buffer.mjs`, paso "Publicar en TikTok" de
`daily.yml`. Secreto `BUFFER_API_KEY` (clave personal, vence el 28/12/2027: renovarla en publish.buffer.com/settings/api
con los permisos account:read, posts, assets e insights:read). El texto se adapta: el «Comentá X» de Instagram pasa a
«Escribinos X por mensaje» y se sacan las @ de Instagram. Registro en published.md (`- DIA tiktok reel`).
Métricas de TikTok: `metricas/tiktok/ultimo.cif` (cifrado, como las de Instagram), se actualiza en cada corrida; `scripts/metricas-leer.mjs` lo abre como `tiktok.json`. Si falta el secreto, no hace nada.

## Facebook automático (Buffer)

Desde el 30/12 lo que sale en Instagram se publica también en la página de Facebook «Itera Consultora»
(facebook.com/profile.php?id=61598139276536): Reel, publicación (imagen o carrusel) e historias. Lo hace `scripts/facebook-buffer.mjs`,
paso "Publicar en Facebook" de `daily.yml`, con el mismo `BUFFER_API_KEY` que TikTok. Lee `published.md`: lo que ya salió ese día en
Instagram y no tiene su línea `- DIA facebook <pieza>` se publica y se registra. Si falla, la corrida siguiente del día lo reintenta.
Ver qué haría, sin publicar: `node scripts/facebook-buffer.mjs DIA --prueba`.
