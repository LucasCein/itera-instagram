# Publicaciones y carruseles

Pedido de Lucas del 26/12/2026 (01:27). El Reel nos hace conocidos; la publicación demuestra que sabemos y se guarda; la historia nos acerca.
Números en `config.json` → `publicaciones`. Marca y límites: `marca.md`. Tono: `guion.md`.

## Cuándo y cuánto

- De tres a cuatro por semana, a las 19:00, lejos del Reel de las 12:00. Lo habitual: lunes, miércoles y viernes; el sábado, solo si hay humor bueno.
  Las fechas festivas van aparte. Si nada llega al nivel, ese día no sale nada: nunca se rellena.
- Mezcla en 30 días: 30 % educativo, 25 % proyectos, 20 % publicidad conceptual, 15 % humor, 10 % venta. Nunca dos seguidas del mismo tipo.

## Idea

1. `node scripts/contenido/revisar-feed.mjs` y mirar `CALENDARIO.md`: qué Reel sale esos días y qué se hizo.
2. Tres propuestas por pieza, con puntaje sobre 100 (mínimo 70): originalidad 20, interés para un comerciante 20, ganas de guardar o compartir 20,
   fuerza visual 20, marca 10, utilidad comercial 10. Gana una; las otras dos se guardan si valen (`ideas-reserva.json`).
3. Con el mismo tema de un Reel: solo si agrega algo (los pasos, el detrás de escena, la decisión de diseño), con `relacion`. Repetir su frase, no.
4. La ficha va en `planificacion-feed.json`. Siempre 30 días por delante.

## Diseño

- **El piso son las mejores piezas ya publicadas o en cola:** Nochebuena y Navidad (24 y 25/12), «El cliente fantasma», «Una constructora en seis pulgadas»,
  «Bingo de mostrador» y «Está abierto». Nada sale si se ve peor al lado de esas.
- Cada pieza tiene su propio mundo: collage, foto 3D, plano, editorial, afiche, objeto recortado, infografía, ilustración. No se repite el estilo de la
  anterior. Se reutilizan las herramientas (`src/feed/base.tsx`, `recortar.py`, `itera3d`), nunca la composición.
- Prohibido: la plantilla lavanda con tarjetas numeradas, filas de íconos, degradados porque sí, dos textos compitiendo, imágenes genéricas de oficina.
- 1080×1350. Nada importante a menos de 45 px de los costados (el perfil recorta a 3:4). Tiene que entenderse en chico.
- **Carrusel:** de 4 a 8 láminas, variando. Tapa de pocas palabras que dé curiosidad; la segunda lámina funciona como otra tapa, porque Instagram la vuelve a
  mostrar desde ahí; una idea por lámina; algo que empuje a la siguiente; la última deja algo para usar. Sin «deslizá» escrito.
- Proyectos: solo lo que se ve en la página o Lucas contó. Demos y ejemplos, dichos como tales.

## Texto

No repite lo que dice la imagen: suma. Primera línea con gancho (hasta 125 caracteres), rioplatense hablado, uno o dos emojis como mucho, hasta cinco hashtags
que cambian con el tema. El cierre varía: pregunta, guardar, mandárselo a alguien, mirar la propia página, consultar. No se prometen precios, descuentos ni nada gratis.

## Producción

1. `src/feed/piezas/<pieza>.tsx` exporta `laminas`; se agrega en `src/feed/index.tsx`.
2. `node scripts/feed/render.mjs <pieza> queue/DIA --previa` → `carrusel-N.jpg` o `post.jpg`. Texto en `queue/DIA/post.txt`.
3. `node scripts/contenido/revisar-feed.mjs DIA`, mirar `/tmp/hoja-DIA.jpg` y cada lámina a tamaño real, al lado de las del piso.
   Preguntas: ¿la guardaría un ferretero?, ¿se lee en el celular?, ¿parece plantilla o hecha con IA?, ¿algo se corta o se pisa?, ¿todo es cierto?
4. Corregir y `revisar-feed.mjs DIA --aprobar "qué se miró"`. **Sin aprobación no se publica**, y si el archivo cambia hay que mirarlo de nuevo.
5. `revisar-feed.mjs` sin errores, `memoria.mjs`, PR y a `main`.

Si la publicación falla, el turno de respaldo lo reintenta; `published.md` evita que salga dos veces. Las viejas de tarjetas quedaron en `queue-backlog/feed-anterior/`.
