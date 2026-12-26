# Publicaciones y carruseles

Pedidos de Lucas del 26/12/2026 (01:27 y **ajuste de las 08:11, que manda donde difieran**). El Reel nos hace conocidos; la publicación demuestra lo que
sabemos hacer; la historia nos acerca y abre la consulta. Números en `config.json` → `contenido` y `publicaciones`. Marca y límites: `marca.md`.

## Qué tiene que entender quien entra al perfil

Que somos una marca creativa y distinta, que entendemos los problemas de un negocio y que sabemos resolverlos con tecnología: página, tienda, sistema o
automatización. El riesgo que marcó Lucas: que el conjunto parezca «una cuenta creativa sobre emprendedores en lugar de una consultora tecnológica». No se
arregla con placas oscuras, degradados e íconos: se arregla **poniendo un producto digital de protagonista de una idea imaginativa**.

## Mezcla (publicaciones e historias juntas, 30 días)

| `mezcla` | Meta | Qué entra |
|---|---|---|
| `tecnologia` | 35 % | Proyectos reales, demostraciones, funciones, diseños conceptuales, antes y después, automatizaciones |
| `educacion` | 25 % | Problemas que el dueño no había visto y algo práctico para hacer, cerca de lo que resolvemos |
| `humor` | 20 % | Personajes, campañas, exageraciones, situaciones que se reconocen |
| `venta` | 15 % | Pedido directo de contacto, y las historias de una secuencia comercial |
| `emocional` | 5 % | Fechas, saludos y vida cotidiana, solo con una vuelta propia. No se llena el calendario con feriados |

Guía, no rigidez: `revisar-feed.mjs` avisa a los 7 puntos y frena a los 14. Cuando haya métricas propias se ajusta y se anota por qué en `metricas.md`.

## Cuándo y cuánto

- De tres a cuatro por semana, a las 19:00. Lo habitual: lunes, miércoles y viernes; sábado, solo si hay algo bueno. Nunca dos seguidas del mismo tipo.
- **Al menos una de `tecnologia` por semana.** Si nada llega al nivel, ese día no sale nada.

## Proyectos reales, fuente permanente

KHAM, Curnuta, Ceyba y Ceyba Interno (demo con datos ficticios) se capturan de sus páginas públicas. PulsePadel bloquea visitas automáticas: hace falta
material de Lucas. Ozzi Socks e inmobiliarias: Lucas los nombró, pero todavía no hay material ni permiso confirmado; no se usan hasta tenerlos.

- Un proyecto da muchas piezas: una función, una decisión de diseño, el problema que resolvía, el celular, el proceso, una comparación. No se repite el ángulo.
- Solo lo que se ve o lo que Lucas contó. Sin resultados, cifras, testimonios ni funciones inventadas; sin datos de clientes ni paneles privados.
- La captura nunca va pelada en un celular genérico: entra en una idea (la varilla que atraviesa el sistema, el cuaderno que es la tienda).
- Los conceptos propios («una ferretería, tres páginas») son bienvenidos y dicen «de ejemplo».

## Idea

1. `node scripts/contenido/revisar-feed.mjs` y mirar `CALENDARIO.md`: qué Reel sale esos días, qué falta en la mezcla, qué se hizo.
2. Tres propuestas por pieza, con puntaje sobre 100 (mínimo 70): originalidad 20, interés para un comerciante 20, fuerza visual 20, guardar o compartir 15,
   utilidad comercial 15, marca 10. Las que quedan afuera y valen van a `ideas-reserva.json`.
3. **Ocho preguntas antes de diseñar** (Lucas, 26/12). Si una de las cinco primeras da «no», se cambia la idea:
   ¿aporta algo interesante?, ¿tiene una razón clara para existir?, ¿fortalece la identidad de Ítera?, ¿entretiene, educa, da confianza o vende?, ¿le importa a
   alguien que podría contratarnos?, ¿se diferencia de lo reciente?, ¿venimos mostrando capacidad tecnológica lo suficiente?, ¿la ejecución está a la altura?
4. Con el tema de un Reel: solo desde otro ángulo, con `relacion`. El Reel cuenta la historia, el carrusel la analiza o muestra el sistema real, las historias preguntan y demuestran.
5. La ficha va en `planificacion-feed.json`. Siempre 30 días por delante. Con `espera`, no se puede aprobar hasta el OK de Lucas.

**Educativo:** que abra una duda («¿probaste comprarte a vos mismo?»), no que dé una lista genérica. **Humor:** además del cliente fantasma, inventar otros
personajes y miniseries (consultas que nunca compran, el que pregunta lo que está escrito, la tarea que se repite); ninguno aparece en todo.

## Diseño

- **El piso son las mejores piezas ya publicadas o en cola:** Nochebuena y Navidad (24 y 25/12), «El cliente fantasma», «Una constructora en seis pulgadas»,
  «Bingo de mostrador», «Está abierto», «Falta hierro» y «Un cuaderno, 4 decisiones». Nada sale si se ve peor al lado de esas, y no se simplifica para llegar.
- **Se reconoce sin mirar el nombre, sin una plantilla única:** titulares cortos con carácter, humor seco en el texto, objetos y materiales reales, un detalle hecho a mano
  y el logo chico, metido en la escena. Paleta, fondo, letra y composición cambian siempre.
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

Material real: `scripts/feed/curnuta.mjs` y `erp.mjs` (capturas a 3x) y `grabar.mjs` (pantalla en movimiento). Varilla 3D: `hierro.py`.

1. `src/feed/piezas/<pieza>.tsx` exporta `laminas`; se agrega en `src/feed/index.tsx`.
2. `node scripts/feed/render.mjs <pieza> queue/DIA --previa` → `carrusel-N.jpg` o `post.jpg`. Texto en `queue/DIA/post.txt`.
3. `node scripts/contenido/revisar-feed.mjs DIA`, mirar `/tmp/hoja-DIA.jpg` y cada lámina a tamaño real, al lado de las del piso.
   Control: originalidad, calidad gráfica, composición, tipografía, legibilidad, ortografía, jerarquía, impacto, marca, interés para un cliente posible y cero errores visuales.
   Preguntas: ¿la guardaría un ferretero?, ¿se lee en el celular?, ¿parece plantilla o hecha con IA?, ¿algo se corta o se pisa?, ¿todo es cierto?
4. Corregir y `revisar-feed.mjs DIA --aprobar "qué se miró"`. **Sin aprobación no se publica**, y si el archivo cambia hay que mirarlo de nuevo.
5. `revisar-feed.mjs` sin errores, `memoria.mjs`, PR y a `main`.

Si la publicación falla, el turno de respaldo lo reintenta; `published.md` evita que salga dos veces. Las viejas de tarjetas quedaron en `queue-backlog/feed-anterior/`.
