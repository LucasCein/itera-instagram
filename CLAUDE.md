# CLAUDE.md — Ítera Consultora · producción audiovisual

## Regla obligatoria antes de producir cualquier video

Antes de escribir un guion, un storyboard, una escena o una línea de código de **cualquier** video, Reel,
anuncio o pieza animada de Ítera (incluidos los de la rotación diaria y los de la tarea semanal):

1. Leé completo [`estandares/ESTANDAR_AUDIOVISUAL.md`](estandares/ESTANDAR_AUDIOVISUAL.md).
2. Mirá el video de referencia [`estandares/referencia/itera-vidriera-v2.mp4`](estandares/referencia/itera-vidriera-v2.mp4)
   y sus cuadros clave en `estandares/referencia/cuadros/` (abrí las imágenes; no alcanza con leer su descripción).
3. Revisá `historial-videos.md` para no repetir concepto, universo visual ni estilo principal.

Ese video es el **piso mínimo** de calidad que pidió Lucas (21/12/2026), no el techo. Reglas que no se negocian:

- No se entrega como definitivo un video que se vea peor que la referencia. Antes de entregar, corré
  `bash scripts/estudio/comparar.sh <video.mp4>` y mirá la hoja completa.
- Proceso obligatorio: concepto → storyboard → 4 a 6 style frames a 1080×1920 → inspección visual y comparación
  con la referencia → rediseño de lo que esté por debajo → recursos definitivos → animatic → render → QC.
- Nada de productos, personas u objetos representados con formas geométricas, siluetas o placeholders:
  fotos reales con licencia, imágenes de Nano Banana revisadas (flujo de `estudio-ia/`) o modelos 3D detallados.
- Reutilizá la infraestructura (`scripts/estudio/itera3d/`, `src/estudio/lib/`), nunca el diseño completo de un
  video anterior. Variedad obligatoria de concepto, universo visual y estilo.
- Calidad antes que cantidad: tres videos extraordinarios por semana valen más que siete básicos. No priorizar
  frecuencia, velocidad ni ahorro de tokens por encima del resultado.

## Datos del repo

- Publicación automática de Instagram: ver `README.md` (GitHub Actions, `queue/`, `daily.mjs`).
- Producción de estudio: `scripts/estudio/` (Blender por Python) + `src/estudio/` (Remotion). Render con
  `scripts/estudio/render.mjs` (`AUDIO=1` incluye sonido).
- Las fotos de Pexels no se commitean (repo público): `scripts/estudio/productos.sh` las descarga.

## Estrategia permanente de diversidad creativa y de contenido (pedido de Lucas, 22/12/2026)

Complementa los estándares de arriba, no los reemplaza ni los modifica. La originalidad, la diversidad y la
renovación creativa son obligatorias, pero nunca a costa de la calidad: todo mantiene o supera
`itera-vidriera-v2.mp4`. Los videos no pueden convertirse en variaciones de una misma plantilla: cada publicación
tiene personalidad propia, un concepto original y un motivo comercial para existir.

### Antes de cada video (obligatorio)

1. Leé las últimas 20 producciones: `node scripts/contenido/revisar.mjs --ultimas`.
2. Mirá la fila del día en `planificacion.json` (legible en `PLAN-30-DIAS.md`).
3. Desarrollá **tres propuestas creativas internas** (la del plan puede ser una) y elegí la de mayor potencial
   publicitario, originalidad y diferencia con lo reciente. Anotá las descartadas en el `CONCEPTO.md` del video.
4. Al terminar: agregá la pieza a `historial-contenidos.json` (y a `historial-videos.md`), sacala del plan, completá
   el plan hasta tener 30 días por delante y corré `node scripts/contenido/revisar.mjs`. Tiene que dar sin errores.

Lucas no aprueba cada concepto: hay autonomía creativa dentro de los estándares.

### 1. Estilos (campo `estilo`)

- `motion-tech`: motion graphics tecnológico premium; software, interfaces, dispositivos, webs y sistemas reales.
- `editorial`: tipografía cinética, composiciones gráficas sofisticadas, mensajes contundentes, contrastes.
- `3d-conceptual`: metáforas visuales, mecanismos, objetos, materiales realistas, transformaciones, física.
- `cine`: escenarios realistas, situaciones comerciales, iluminación cuidada, narrativa emocional.
- `personajes`: situaciones cotidianas, humor inteligente, personajes expresivos (el presentador y Loop, muy de vez en cuando).
- `experimental`: técnicas mixtas, composiciones originales, recursos inesperados.
- `showcase`: proyectos reales desarrollados por Ítera.

No usar siempre teléfonos flotantes, notebooks, dashboards, tarjetas, fondos violetas ni las mismas transiciones.
El estilo se elige por lo que mejor comunica el mensaje.

### 1 bis. Técnica de animación (Lucas, 22/12/2026: «el estilo me refiero a la animación en sí»)

El `estilo` dice de qué va el video; la `tecnica` dice cómo está hecho lo que se mueve. Cambiar el tema y volver a filmar un
set 3D con cámara lenta se ve igual. Desde el 29/12 el Reel de las 12:00 **no repite técnica dos días seguidos**, usa al menos
4 técnicas en 7 días y como mucho 3 veces 3D (lo controla `revisar.mjs`):

- `3d`: escenas de Blender. · `collage-foto`: fotos reales recortadas, papel, marcador. · `ilustracion-2d`: dibujo animado con
  personajes articulados, luz, textura y fondos ilustrados (nunca vectores planos sobre un fondo liso).
- `tipografia`: letras que actúan, ritmo rápido. · `papel-stop-motion`: papel y cartón a 12 cuadros por segundo.
- `pantallas`: productos y sistemas reales o demo, filmados de cerca. · `trazo`: una línea dibujada a mano que se transforma.

Cambian también el ritmo de cortes, la cámara, la tipografía y la forma de presentar el logo. El piso de calidad es el mismo.

### 1 ter. Guiones (Lucas, 22/12/2026)

- **Dinámicos** (`guion: dinamico`, al menos la mitad): como los primeros Reels, con la calidad nueva. Pregunta o dato en los
  primeros dos segundos, frases cortas, cosas concretas («precio, horarios, dirección»), sin silencios largos, 55 a 75 palabras
  en 20 a 25 segundos y cierre con palabra clave («Escribinos *encargos*»). Corte o cambio visual cada 1 a 2 segundos.
- **Pausados** para piezas emocionales o de marca.
- **Casos con nombre** (`caso`): 2 o 3 por semana, «Bruno tiene una panadería…». Son ejemplos inventados: se dice («pongamos
  que», «imaginate a») o se ve en pantalla «Caso de ejemplo», y nunca se presentan como clientes ni con resultados.

### 2. Temas (punto de partida, no lista cerrada; investigar y proponer ideas nuevas todo el tiempo)

No todo puede hablar de ahorrar tiempo, automatizar o digitalizar de manera genérica.

- **Desarrollo web:** primera impresión, credibilidad, experiencia de usuario, páginas desactualizadas, captación de clientes, visibilidad en Google, adaptación a celulares.
- **Ecommerce:** ventas fuera de horario, organización de productos, experiencia de compra, catálogos mayoristas, gestión de pedidos, integraciones de pagos, control de stock, abandono del carrito.
- **Software personalizado:** necesidades específicas, varias sucursales, control administrativo, compras y proveedores, contabilidad, reportes, inventarios, turnos.
- **Automatizaciones e integraciones:** tareas repetitivas, comunicación entre sistemas, reportes automáticos, organización de información, consultas, notificaciones, sincronización de datos.
- **Experiencia y confianza:** proyectos reales, cómo desarrollamos, proceso de trabajo, errores al contratar software, genérico vs. personalizado, preguntas frecuentes, beneficios de trabajar con un equipo tecnológico.

### 3. Públicos

Tiendas de ropa, mayoristas, constructoras, inmobiliarias, restaurantes, profesionales independientes, centros de
estética, gimnasios y clubes, comercios minoristas, distribuidoras, empresas de servicios y pymes en crecimiento.
Mostrar problemas particulares de cada sector y cómo Ítera podría resolverlos.

**No inventar clientes, testimonios ni resultados.** Las demostraciones conceptuales se distinguen con claridad de
los proyectos reales (los reales están en `proyectos.json`; el sistema de Ceyba se muestra como demo con datos ficticios).

### 4. Narrativa

No repetir siempre problema → solución → logo. Alternar pequeñas historias, antes y después, demostraciones,
metáforas visuales, preguntas provocadoras, humor, transformaciones sorprendentes, explicaciones educativas,
publicidad emocional, videos aspiracionales, recorridos por proyectos reales e historias desde la perspectiva de un
comerciante. Experimentar con ganchos, ritmos, duraciones, encuadres, tipografías, sonido y formas de presentar la marca.

### 5. Objetivos de marketing

No todos venden directamente. Alternar: conseguir clientes, reconocimiento de marca, demostrar capacidad técnica,
educar, generar confianza, mostrar portfolio, alcance orgánico, resolver dudas frecuentes, generar identificación e
incentivar consultas comerciales. Algunos emocionales, otros comerciales, otros educativos, otros puramente visuales.

### 6. Reglas contra la repetición

`historial-contenidos.json` registra de cada pieza: fecha, estilo audiovisual, servicio, público objetivo, objetivo de
marketing, concepto creativo, gancho, mensaje principal, estructura narrativa, dirección artística, música, llamada a
la acción, referencias utilizadas y archivo final.

- No usar el mismo estilo principal más de dos veces consecutivas.
- No repetir el mismo mensaje comercial dentro de las últimas diez publicaciones.
- No repetir ganchos ni composiciones recientes.
- No reutilizar el mismo storyboard cambiando solo el texto.
- No usar siempre el mismo tipo de música (siempre tranquila y muy por debajo de la voz: ver «Música y mezcla» en el estándar).
- No promocionar constantemente el mismo servicio.

Solo se exceptúa una campaña deliberada de varias piezas relacionadas, con el motivo escrito en el campo `excepcion`.
El control automático compara campos y textos; que dos storyboards no se parezcan se juzga mirando los videos.

### 7. Planificación

Mantener siempre una planificación móvil de 30 días en `planificacion.json`, con conceptos, estilos, servicios y
públicos distintos. Es una guía: si aparece una idea mejor, se cambia.

### 7 bis. Fechas festivas e historias (Lucas, 22/12/2026)

- Lucas quiere que se juegue con las fechas festivas: Reel, imagen e historias del día tienen que hablar de la fecha.
  La imagen festiva se hace con escenas propias (`Festiva` + `historias/festivas.json`) o en collage
  (`FestivaCollage` + `scripts/estudio/festivas_recortes.py`) y va en `queue/DIA/post.jpg`.
- Dos historias por día (`historias/DIA.json` + `node scripts/historias.mjs DIA --foto`), como imágenes (Lucas no las quiere en video).
  Se publican solas, sin stickers (Lucas, 22/12): `queue/DIA/historia1.jpg` a las 12:00 y `historia2.jpg` a las 19:00.
  Cada una se ve completa sin sticker ni hueco vacío; una puede invitar a responder por mensaje y la otra es útil, de marca o de la fecha. No repetir idea ni fondo de los días previos.

### 8. Libertad creativa y herramientas

Usar Nano Banana (solo con el flujo de `estudio-ia/`), Blender, Remotion, Three.js y lo que haga falta. Investigar
referencias nuevas de Ordinary Folk, BUCK, Studio Dumbar, FutureDeluxe y otros estudios, y sumarlas a
`referencias-creativas.md`. No limitarse a las técnicas ya dominadas: experimentar y ampliar la capacidad
audiovisual, **sin generar gastos no autorizados**.

### 9. Identidad

Aunque cambien contenido y estilo, se mantienen la identidad, el logotipo original, la personalidad, la calidad
profesional y el tono de Ítera, en español argentino natural. Cada video sorprende, pero todos se reconocen como de Ítera.

> «No somos una fábrica de videos repetitivos. Somos una marca tecnológica que necesita campañas publicitarias
> originales, memorables y profesionales.» — Lucas
