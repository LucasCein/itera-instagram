## Cómo entran los Reels desde el 21/12 (IMPORTANTE)
- Solo se publican videos YA PRODUCIDOS con el estándar audiovisual (estandares/ESTANDAR_AUDIOVISUAL.md):
  `queue/AAAA-MM-DD/reel.mp4` + `reel.txt` → 12:00 (video completo, junto con la imagen `post`)
  `queue/AAAA-MM-DD/reel2.mp4` + `reel2.txt` → 19:00 (versión corta; si no hay reel2.txt usa reel.txt)
- Cargarlos con al menos un día de adelanto (commit en main). Si falta el mp4, ese turno no publica Reel (la imagen sale igual).
- 12:00 (reel): solo mp4 producido con el estándar completo. 19:00 (reel2): si hay reel2.mp4 (nivel intermedio, más liviano) sale ese; si no, se renderiza reel2.json con la plantilla actual, para no dejar el turno vacío.

# Ítera · Instagram automático

Todos los días este repositorio arma y publica en **@iteraconsultora**:

- **12:00**: 1 publicación de imagen + 1 historia (`historia1.jpg`) + 1 Reel animado (`reel`).
- **19:00**: 1 historia (`historia2.jpg`) + un segundo Reel animado (`reel2`).

Los Reels llevan el presentador de Ítera, voz en off y música propia de fondo (rota entre las bases `public/music/base-*.mp3`).

## Cómo funciona
1. El contenido de cada día está en `queue/AAAA-MM-DD/`:
   - `reel.json` (escenas del video) y `reel.txt` (texto de la publicación)
   - `post.json` (diseño de la imagen) y `post.txt` (texto)
   - `reel2.json` y `reel2.txt` (segundo Reel del día)
   - `historia1.jpg` y `historia2.jpg` (JPEG de 1080×1920, sin stickers: la API de Meta no los admite). Si falta una, ese turno sale sin historia.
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
- **Diversidad (pedido de Lucas del 22/12, para todo Reel de las 12:00 o las 19:00)**: antes de escribir, leé «Estrategia permanente de diversidad creativa y de contenido» en `CLAUDE.md`, corré `node scripts/contenido/revisar.mjs --ultimas`, mirá `PLAN-30-DIAS.md` para no pisar el tema de las 12:00, anotá cada Reel nuevo en `historial-contenidos.json` y terminá con `node scripts/contenido/revisar.mjs` sin errores.
- **Para la tarea semanal (IMPORTANTE, manda sobre su texto)**: 2 Reels por día (reel 12:00 y reel2 19:00) + imagen; NO crear reel3 (Lucas eligió 2 por día el 14/12). **Mezcla (Lucas, 22/12: comunidad antes que venta; reemplaza cualquier mezcla anterior):** leé «0. Comunidad antes que venta» en `CLAUDE.md`. De cada 10 publicaciones, hasta 3 de venta directa y hasta 4 entre venta y proyectos; el resto son ideas prácticas, consejos, humor, situaciones de dueños de negocio e historias. Seguí `proposito`, `serie` y `cierre` de la fila del plan: si `cierre` no es `consulta`, no pidas un DM; si es `solucion`, las dos últimas escenas muestran cómo lo resuelve Ítera con lo que dice el campo `solucion` y cierran con logo y «Escribinos»; si es `logo`, la escena `cta` lleva una frase para recordar y `"sub": false` (sin botón). La imagen diaria (`post.json`) también: como mucho 2 de cada 7 venden. **Que se comparta:** aplicá «0 bis» de `CLAUDE.md`: antes de escribir cada Reel, quién se lo mandaría a quién y qué le diría. **Ritmo:** seguí `ritmo` y `duracion` de la fila («1 quater» en `CLAUDE.md`): los rápidos llevan escenas de 1 a 2 s y frases cortas; los pausados, menos escenas y más largas. La primera escena ya es la idea, nunca una presentación. Nada de frases motivacionales vacías ni clichés, y no inventes testimonios, historias reales de clientes ni anécdotas de Ítera. Variar ganchos, escenas, formato con/sin personaje y largo. Hay Reels de reserva listos en queue-backlog/: se pueden reusar (revisar que no se repitan con published.md). No usar formatos podcast ni guia. Desde el 15/12 todos los Reels salen con la plantilla premium (ver "Reels premium"): mantener las mismas ideas y el mismo calendario, con títulos cortos y listas de 3-4 ítems.
- El código soporta un turno `tarde` (reel3, 16:00) pero está apagado: no hay cron ni archivos reel3.
- **Videos de proyectos reales (casos de éxito)**: escena `project` muestra la página real en un navegador (`device: web`) o celular (`device: movil`) que se desplaza sola. Campos: `image` (`projects/{id}-web.jpg` o `-movil.jpg`), `url`, `title`, `tag`, `points`, `scroll` (cuánto baja, en %; páginas largas en celular: 5-12). Las capturas se sacan solas: editá `proyectos.json` y pusheá (workflow shots). Usar `"format": "pantalla"`. Al menos 1 Reel de proyecto por semana, rotando proyectos; textos SOLO con lo que dice el portfolio de iteraconsultora.com.ar (no inventar números). PulsePadel bloquea robots: no hay captura.
  - Regla: no repetir la misma combinación de escenas en el mismo día, y que cada escena tenga que ver con su `say`.
  - **Variedad de contenido (Lucas, 21/12)**: hay demasiados Reels con planillas y temas parecidos. Antes de escribir, leer `published.md` de las últimas 4 semanas y no repetir tema, problema ni gancho. La escena `sheet` (planilla) como mucho 1 vez por semana. No repetir el mismo tipo de escena central (chat, ecommerce, calendar, dashboard, flow, compare…) en Reels de días seguidos. Rotar rubros (comercio, gastronomía, salud, servicios profesionales, oficios, educación, industria, logística) y ángulos (historia de un cliente, dato curioso, mito, error común, antes/después, detrás de escena de cómo trabajamos, pregunta frecuente). Todos con voz (`say` en cada escena).
  - **Formatos nuevos (Lucas, 26/12):** leer «0 ter» de CLAUDE.md. Al completar `planificacion-reel2.json`, sumar de a poco comparaciones, primera persona del cliente, desafíos y transformaciones que la plantilla pueda contar bien; «La cuadra» es solo de las 12:00.
  - **reel2 (19:00) desde `planificacion-reel2.json`** (estrategia de diversidad, 22/12): cada `queue/DIA/reel2.json` sale de la fila de ese día del plan (propósito, serie, concepto, gancho, mensaje, público, narrativa, cierre y CTA) y lleva `"estilo"` igual al del plan. Si la fila tiene `personaje` (`presentador`, `loop` o `duo`), copialo como `"personaje"` y dale un papel en el guion; si no lo tiene, el Reel va sin personajes. Estilos posibles en ese turno: `motion-tech` (escenas con teléfono o laptop: chat, phone, search, ecommerce, dashboard, project), `editorial` (SOLO escenas sin equipo: hook, bigtext, problem, steps, compare, stat, slider, clock, cta; salen sobre papel y grilla tipográfica) y `showcase` (escena `project` con capturas reales, textos solo del portfolio). Se puede cambiar una fila por otra idea mejor si sigue pasando el control. Al escribir cada reel2, mové su fila del plan a `historial-contenidos.json` (sacala del plan) con `"archivo"` = ruta del reel2.json, agregá filas al final del plan para mantener 30 días y corré `node scripts/contenido/revisar.mjs` hasta que no haya errores.
  - El reel2 (19:00) se renderiza en el nivel intermedio (sets fotorrealistas, ver `src/pro/intermedio.tsx`); el reel de las 12:00 lo produce aparte el hilo de producción con el estándar completo (`reel.mp4`).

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
