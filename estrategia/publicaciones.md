# Publicaciones y carruseles

Pedidos de Lucas del 26/12/2026 (01:27 y 08:11) y **la optimización del 27/12 (23:49), que manda donde difieran**: «No somos una cuenta de entretenimiento que
ocasionalmente vende tecnología. Somos una consultora tecnológica que utiliza contenido de calidad excepcional para crecer y vender.» El Reel nos hace
conocidos; la publicación demuestra lo que sabemos hacer; la historia nos acerca y abre la consulta. Números en `config.json` → `contenido`,
`publicaciones` y `memoria`. Marca y límites: `marca.md`.

## Mezcla (publicaciones e historias juntas, 30 días; las mismas cuatro categorías que los Reels)

| `categoria` | Meta | Qué entra |
|---|---|---|
| `atraccion` | 35 % | Historias reales de negocios, psicología del cliente, curiosidades, comparaciones inesperadas, humor, juegos. No nombra servicios, pero le importa a un dueño |
| `necesidades` | 25 % | Que alguien reconozca un problema o una oportunidad que no había visto, con algo para hacer |
| `autoridad` | 25 % | Proyectos reales, demostraciones, simulaciones dichas como tales, conceptos por rubro, decisiones de diseño |
| `venta` | 15 % | Invitación directa a consultar, dirigida a un rubro concreto |

Guía, no rigidez: `revisar-feed.mjs` avisa a los 7 puntos y frena a los 14. No todo es urgencia ni «lo estás haciendo mal»: también oportunidades,
admiración, sorpresa. Fechas y saludos, solo con una vuelta propia.

## Cuándo y cuánto

- De tres a cuatro por semana, a las 19:00. Lo habitual: lunes, miércoles y viernes; sábado, solo si hay algo bueno. Nunca dos seguidas de la misma categoría con la misma emoción, ni tres de la misma categoría.
- **Al menos una de `autoridad` por semana.** Si nada llega al nivel, ese día no sale nada.

## Proyectos reales, fuente permanente

KHAM, Curnuta, Ceyba y Ceyba Interno (demo con datos ficticios) se capturan de sus páginas públicas. PulsePadel bloquea visitas automáticas: hace falta
material de Lucas. Ozzi Socks e inmobiliarias: Lucas los nombró, pero todavía no hay material ni permiso confirmado; no se usan hasta tenerlos.

- Un proyecto da muchas piezas: una función, una decisión de diseño, el problema que resolvía, el celular, el proceso, una comparación. No se repite el ángulo.
- Solo lo que se ve o lo que Lucas contó. Sin resultados, cifras, testimonios ni funciones inventadas; sin datos de clientes ni paneles privados.
- La captura nunca va pelada en un celular genérico: entra en una idea (la varilla que atraviesa el sistema, el cuaderno que es la tienda).
- Los conceptos propios («una ferretería, tres páginas») son bienvenidos y dicen «de ejemplo».

### Mención al cliente (Lucas, 28/12/2026: «Sí, mencionarlos en el texto»)

Cuando una pieza muestra un proyecto, el texto nombra la cuenta del cliente una sola vez, en la frase que habla de él. Cuentas, tomadas del
enlace de sus propias webs: Curnuta `@curnutacuadernos`, KHAM `@kham_mayorista`, Ceyba `@somos.ceyba`. Un cliente nuevo se agrega acá cuando se
comprueba su cuenta. Es mención en el texto: no se etiqueta ni se invita como coautor sin otro permiso.

## Idea

1. `node scripts/contenido/revisar-feed.mjs` y mirar `CALENDARIO.md`: qué Reel sale esos días, qué falta en la mezcla, qué se hizo.
2. **Varias ideas de verdad distintas, no la primera.** Se comparan con `node scripts/contenido/revisar-feed.mjs --ideas`, que ordena la `reserva` y castiga lo que
   repite un problema o un concepto de los últimos 60 días. Puntaje sobre 100: gancho 15, retención 20, comercial 20, originalidad 15, crecimiento 15, audiovisual 15.
   Mínimo 70; `venta` 66 y `autoridad` 68, porque una buena pieza comercial no se descarta por ser menos viral. Lo que atrae y no le importa a un dueño de negocio
   (comercial menor que 8) tampoco entra. Las que quedan afuera vuelven a `reserva` con el motivo.
   La ficha lleva `categoria`, `rubro`, `problema`, `beneficio`, `emocion`, `narrativa` y un solo `objetivo`. **Si el problema es el mismo, otro rubro u otro dibujo no la vuelve original.**
   Historias reales: dos fuentes en el campo `fuentes`. Lo hipotético se dice.
3. **Ocho preguntas antes de diseñar** (Lucas, 26/12). Si una de las cinco primeras da «no», se cambia la idea:
   ¿aporta algo interesante?, ¿tiene una razón clara para existir?, ¿fortalece la identidad de Ítera?, ¿entretiene, educa, da confianza o vende?, ¿le importa a
   alguien que podría contratarnos?, ¿se diferencia de lo reciente?, ¿la mezcla del mes lo necesita?, ¿la ejecución está a la altura?
4. Con el tema de un Reel: solo desde otro ángulo, con `relacion`. El Reel cuenta la historia, el carrusel la analiza o muestra el sistema real, las historias preguntan y demuestran.
5. La ficha va en `planificacion-feed.json`. Siempre 30 días por delante. Con `espera`, no se puede aprobar hasta el OK de Lucas.

**Necesidades:** que abra una duda («¿probaste comprarte a vos mismo?»), no que dé una lista genérica. **Atracción:** una historia que valga aunque nunca se nombre a Ítera («El almacén donde nadie te atendía»). **Humor:** además del cliente fantasma, inventar otros
personajes y miniseries (consultas que nunca compran, el que pregunta lo que está escrito, la tarea que se repite); ninguno aparece en todo.

## Diseño

- **El piso son las mejores piezas ya publicadas o en cola:** Nochebuena y Navidad (24 y 25/12), «El cliente fantasma», «Una constructora en seis pulgadas»,
  «Bingo de mostrador», «El almacén donde nadie te atendía», «Está abierto», «Falta hierro» y «Un cuaderno, 4 decisiones». Nada sale si se ve peor al lado de esas, y no se simplifica para llegar.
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
que cambian con el tema. El cierre sale del `objetivo`: compartidos → mandárselo a alguien; educacion → guardar o
hacer algo hoy; autoridad → conocer el proyecto o preguntar; conversion → contar qué necesita; y a veces ninguno, si la historia ya cerró. Dos seguidas no cierran igual. No se prometen precios, descuentos ni nada gratis.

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
