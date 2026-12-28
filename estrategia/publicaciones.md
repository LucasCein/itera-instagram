# Publicaciones y carruseles

El Reel nos hace conocidos; la publicación demuestra lo que sabemos hacer; la historia nos acerca y abre la consulta. Lo que Lucas pidió el 26, 27 y
28/12/2026 ya está integrado acá: esta es la versión que vale. Los números viven en `config.json`; la marca y los límites, en `marca.md`; lo que
aprendemos, en `metricas.md`.

## Qué publicar

Cada pieza tiene una sola función. La mezcla se mira sumando publicaciones e historias, en 30 días:

| `categoria` | Referencia | Qué entra |
|---|---|---|
| `atraccion` | 35 % | Historias reales de negocios, psicología del cliente, curiosidades, humor, juegos. No vende, pero le importa a un dueño |
| `necesidades` | 25 % | Alguien reconoce un problema o una oportunidad y se lleva algo para hacer |
| `autoridad` | 25 % | Proyectos reales, demostraciones, simulaciones dichas como tales, decisiones de diseño |
| `venta` | 15 % | Invitación a consultar, dirigida a un rubro concreto |

**Es un punto de partida, no una cuota.** El control avisa cuando algo se aleja, pero no frena. Se cambia con evidencia: `metricas.md`, «Cuándo se mueven los porcentajes».
Cerca de una de cada cinco piezas prueba algo nuevo: lleva en la ficha `prueba` con lo que queremos averiguar.

De tres a cuatro por semana, a las 19:00, casi siempre lunes, miércoles y viernes, con un proyecto o una demostración entre ellas. **Si nada llega al nivel, ese día no sale nada.**

## La idea

1. Mirar `CALENDARIO.md` (qué Reel sale, qué falta) y comparar varias ideas distintas de verdad con `revisar-feed.mjs --ideas`, que ordena la `reserva` y
   castiga lo repetido en 60 días. El mismo problema con otro rubro u otro dibujo no es una idea nueva.
2. Tres preguntas; con un «no», se cambia la idea: ¿le importa a alguien que podría contratarnos?, ¿aporta algo que no dijimos?, ¿se puede ejecutar muy bien?
3. Si toma el tema de un Reel, lo mira desde otro ángulo y lleva `relacion`: el carrusel analiza o muestra el sistema, no vuelve a contar la escena.
4. La ficha va en `planificacion-feed.json`, con 30 días por delante. Lo que lleva `espera` depende del OK de Lucas.

Las historias reales llevan dos `fuentes`. No todo es urgencia ni «lo estás haciendo mal»: también oportunidad, admiración y sorpresa.

## Proyectos reales

- KHAM, Curnuta, Ceyba, Ozzi Socks (www.ozzisocks.com) y Ceyba Interno (demo con datos ficticios) se capturan de sus páginas públicas. PulsePadel frena las
  visitas automáticas: se mira con el Chrome de Lucas y se recorta la columna que muestra su cuenta. Primeras capturas en `/mnt/project-files/itera-reels/material/`.
- Solo lo que se ve o lo que Lucas contó; sin resultados, cifras ni funciones inventadas, ni datos de clientes. Lo propio dice «de ejemplo».
- Un proyecto da muchas piezas (una función, una decisión, el proceso), y la captura siempre entra en una idea.
- El texto menciona una vez la cuenta del cliente (Lucas, 28/12): `@curnutacuadernos`, `@kham_mayorista`, `@somos.ceyba`, `@ozzisocks`. Etiquetar en la imagen, solo con el OK
  de Lucas para esa pieza (lo dio para la bienvenida a Ozzi): va en `queue/DIA/etiquetas.json`. Invitar como coautor necesita otro permiso.

## Diseño

- **El piso son las mejores que ya hicimos:** «El cliente fantasma», «Falta hierro», «Un cuaderno, 4 decisiones», «Está abierto», «Una constructora en seis pulgadas» y «El
  almacén donde nadie te atendía». Se abren y se comparan. Si la nueva se ve peor al lado, no sale.
- **La idea elige el lenguaje visual** (`lenguaje` en la ficha; los principios de cada uno están en `lenguajes.md`). Son herramientas: se combinan, se cambian o se dejan de lado.

| Lenguaje | En el feed y en las historias suele servir para |
|---|---|
| Collage documental | carruseles de historias reales: foto de época, papel, un dato hecho dibujo |
| Motion tecnológico | historias en video donde una pantalla se arma o se ordena sola |
| Miniatura 3D | un rubro entero en una maqueta: imagen única o arranque de una secuencia |
| Mixed media | humor, comparaciones, cosas para compartir |
| Cinematográfico | una escena que se entiende sin leer, en imagen o en secuencia |
| Surrealista | una metáfora en una sola imagen, conectada con el mensaje |

- Una ejecución simple y con intención vale tanto como una compleja. Lo que no vale es la plantilla: tarjetas numeradas, filas de íconos, oficinas genéricas.
- Cada pieza tiene mundo propio. Se reutilizan herramientas (`src/feed/base.tsx`, `recortar.py`, `itera3d`), nunca la composición. No es un cuadro sacado del Reel.
- 1080×1350, nada importante a menos de 45 px de los costados, se entiende en chico.
- **Carrusel de 4 a 8 láminas:** tapa corta que dé curiosidad, segunda que funcione como otra tapa, una idea por lámina, y al final algo para usar.

## Texto

Suma a la imagen, no la repite. Primera línea con gancho (125 caracteres), rioplatense hablado, hasta cinco hashtags del tema. El cierre sale del objetivo
(compartir, guardar, conocer el proyecto, contar qué necesita) y a veces no hace falta. Sin precios, descuentos ni nada gratis.

## Producción

1. `src/feed/piezas/<pieza>.tsx` exporta `laminas`; se suma en `src/feed/index.tsx`. Material: `fotos.sh`, `curnuta.mjs`, `erp.mjs`, `grabar.mjs` y los modelos de Blender (`hierro.py`, `puerta.py`, `cabana.py`, `chicle.py`).
2. `node scripts/feed/render.mjs <pieza> queue/DIA --previa`, y el texto en `queue/DIA/post.txt`.
3. `node scripts/contenido/revisar-feed.mjs DIA` y mirar cada lámina a tamaño real, al lado de las del piso: ¿se lee en el celular?, ¿algo se corta o se pisa?, ¿parece plantilla o
   hecha con IA?, ¿todo es cierto?, ¿la guardaría un ferretero?
4. Corregir y `--aprobar "qué se miró"`. **Sin aprobación no se publica**; si un archivo cambia, se mira de nuevo.
5. `revisar-feed.mjs` sin errores, `memoria.mjs`, PR y a `main`. Se publica solo.
