# Optimización integral (pedido de Lucas del 27/12/2026, 23:49)

**Qué cambió**
- Mezcla de contenido: 35 % atracción, 25 % necesidades, 25 % autoridad, 15 % venta, igual para Reels, publicaciones e historias.
- Puntaje nuevo sobre 100: gancho 15, retención 20, potencial comercial 20, originalidad 15, crecimiento 15, audiovisual 15. Menos de 70 no se produce.
- Memoria de 60 días por problema, rubro y emoción. El mismo problema con otro rubro ya no pasa como idea nueva.
- Un solo objetivo por pieza, y un pedido final acorde. Preguntas de control antes de aprobar.
- La lectura de métricas mira primero consultas y visitas al perfil, después seguidores, y al final vistas.
- Cola: 3 Reels reemplazados, 1 mejorado, 3 cambiados de fecha (`auditoria-2026-12-27.md`).

**Qué se conservó**
- El piso de calidad de «Tu vidriera no cierra» v2, un Reel por día a las 12:00, portada siempre, voz por encima de la música.
- La publicación automática, la respuesta a comentarios y las métricas: no se tocaron.
- Los formatos que venían funcionando y 16 de los 20 Reels cargados. Nada de lo publicado se borró ni se editó.

**Dónde está aplicado, no solo escrito**
- `scripts/contenido/revisar.mjs` frena la subida si falta la categoría, el objetivo, el problema, el rubro o la emoción, o si se repite dentro de los 60 días.
- `scripts/contenido/ideas.mjs` ordena el banco con el puntaje nuevo; `scripts/calidad.py` mide el video y no deja salir uno sin aprobar.
- `scripts/metricas-leer.mjs` usa el orden comercial.

**Contradicciones resueltas**
- La mezcla del 26/12 (35/25/20/10/10) y las de publicaciones quedaron reemplazadas en `estrategia.md`, `publicaciones.md`, `CLAUDE.md` y `config.json`.
- El objetivo «conseguir clientes» y el de «volverse viral» conviven por categoría: la atracción no vende, la venta no se disfraza.

**Pendiente**
- Todavía no hay 5 Reels de estudio medidos a siete días por grupo: los puntajes son juicio nuestro hasta que haya números.
- «Las cinco preguntas» (21/1) necesita que Lucas o Gastón confirmen cómo contesta Ítera; si no, sale solo con las preguntas.
- Las historias reales de febrero se verifican con dos fuentes antes de producirse.

## Consolidación y biblioteca de lenguajes (Lucas, 28/12/2026, 00:24)

- **Se simplificó.** `CLAUDE.md` quedó en ocho reglas; `visualizaciones.md` se unió a `guion.md`; estrategia, arte, memoria, calidad y estándar perdieron lo repetido. Copia de lo anterior en los archivos del proyecto,
  `respaldos/2026-12-28-antes-de-consolidar`.
- **Contradicciones que se fueron.** «Al menos 5 planos con 3 lentes» o «nada de fondo liso» frenaban videos simples muy buenos; ahora vale lo simple bien resuelto. Las repeticiones de forma y las mezclas pasaron de
  error a aviso. Siguen siendo error: idea repetida, datos que faltan, puntaje bajo y un pedido de comentario sin respuesta cargada.
- **Se sumó.** `lenguajes.md` (seis lenguajes y las técnicas secundarias), el campo `lenguaje` en historial y plan, `lenguajes.mjs` para elegir, resultados por lenguaje en `metricas-leer.mjs`, y una sola regla para mover
  porcentajes en `metricas.md`.
- **No se tocó.** La publicación automática, los mensajes a quien comenta, el puntaje, la memoria de 60 días ni el piso de calidad.

## Muestra de los seis lenguajes

Hechas como Reels reales y cargadas con fecha; ninguna se publicó para probar.

| Lenguaje | Pieza | Qué aporta | Qué se corrigió al revisarla |
|---|---|---|---|
| Collage documental | 18/1 «El invento del cajón» | Un objeto de cartón que se arma y gira, no fotos con zoom | Pausas de la voz; portada |
| Corto animado | 19/1 «El turno de las diez» | Personajes propios y la misma toma del techo para antes y después | Textos sobre el ventanal, toma quieta |
| Miniatura 3D | 20/1 «La habitación 12» | Casa de muñecas con un rebobinado que explica la solución | El cartel tapaba el calendario |
| Motion tecnológico | 24/1 «La tinta se levanta» | El papel se vuelve pantalla sin corte | Ritmo de la voz |
| Surrealista | 28/1 «El traje de otro» | Una metáfora que se entiende sin sonido | Tres textos que no se leían |
| Mixed media | 10/2 «Hay, no hay» | Foto, tipos de madera, tiza y dibujo en la misma escena | Dos segundos de pantalla quieta |

- **Medido en las seis:** voz al menos 18 dB por encima de la música, sin cuadros negros ni imagen congelada, textos lejos de los botones, portada propia.
- **Comparación con «Tu vidriera no cierra» v2:** cuadro a cuadro, al mismo nivel de terminación. Si retienen más se sabe a los siete días de cada una, no antes.
- **Límite honesto:** el sonido se controla con mediciones y sincronía, no con un oído humano. Si algo suena raro, el comentario de Lucas manda.

## Muestra de 14 días (17 al 30 de enero)

| Día | Reel | Categoría | Rubro | Objetivo | Emoción | Idea que deja |
|---|---|---|---|---|---|---|
| 17/1 | Adentro del QR | atraccion | general | alcance | curiosidad | El QR no guarda tu carta: guarda una dirección. Si la dirección es tuya, cambiás los precios sin volver a imprimir |
| 18/1 | El invento del cajón | atraccion | industria | alcance | sorpresa | Guardar una idea buena porque el negocio de hoy anda bien también es una decisión |
| 19/1 | El turno de las diez | necesidades | gimnasio | identificacion | suspenso | Acordarse de todo también cansa |
| 20/1 | La habitación 12 | venta | hotel | conversion | intriga | Un solo calendario para la web, el teléfono y los portales |
| 21/1 | Las cinco preguntas que deberías hacernos | autoridad | general | autoridad | debate | El que hace buen software contesta estas cinco sin mirar al costado |
| 22/1 | El presupuesto llegó el jueves | necesidades | taller | identificacion | identificacion | El primero que contesta con un número claro suele quedarse el trabajo en la cabeza del cliente |
| 23/1 | Un almacén con torre de control | atraccion | logistica | alcance | curiosidad | El orden no lo da el espacio: lo da saber qué sale primero |
| 24/1 | La tinta se levanta | autoridad | distribuidora | demanda | admiracion | Tu forma de trabajar ya está en ese cuaderno: le damos una pantalla |
| 25/1 | El sistema de Nico | atraccion | kiosco-almacen | seguidores | humor | Antes de automatizar algo hay que mirar cómo trabaja el que atiende |
| 26/1 | La sala de espera | necesidades | salud | demanda | empatia | Avisar un atraso con media hora es devolverle media hora al paciente |
| 27/1 | ¿Cuánto sale una web? | autoridad | general | autoridad | curiosidad | Depende de lo que tenga que hacer: preguntá qué incluye |
| 28/1 | El traje de otro | venta | general | conversion | humor | Cuando el sistema es genérico, el que se adapta sos vos |
| 29/1 | El juguete que tenía demasiadas piezas | atraccion | industria | compartidos | inspiracion | A veces crecer empieza por sacar |
| 30/1 | Quiero comprarte y no puedo | necesidades | ecommerce | demanda | identificacion | Comprate a vos mismo desde el celular y anotá dónde te trabás |
