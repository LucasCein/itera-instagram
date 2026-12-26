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
tiene personalidad propia, un concepto original y un motivo para que alguien la mire, la guarde o la comparta.

### 0. Comunidad antes que venta (pedido de Lucas, 22/12/2026) — manda sobre todo lo que sigue

El objetivo no es solo vender servicios: es construir una comunidad de emprendedores, comerciantes y empresarios que se
identifiquen con la marca y tengan motivos para seguirla **aunque todavía no necesiten contratar nada**. Ítera tiene que
sentirse como una marca que entiende a los emprendedores, no como una empresa que vende páginas web y sistemas.
Alcanza a todo lo que se publica: los dos Reels, la imagen y las historias.

**De qué hablamos.** De las personas que están detrás de los negocios: dificultades, aspiraciones, sacrificios y pequeñas
victorias. El propósito aparece solo cuando viene al caso: *ayudar a las personas a construir mejores negocios mediante la
tecnología*.

**Para qué sirve la pieza (campo `proposito`).** Se elige antes que el estilo:

- `emocional`: historias sobre emprender. · `cotidiano`: situaciones de todos los días de quien tiene un negocio.
- `humor`: chistes de adentro, nunca burlas al comerciante. · `consejo`: tecnología fácil de entender.
- `idea`: algo práctico para hacer hoy, gratis y sin contratarnos. · `educativo`: cómo funciona algo.
- `crecimiento`: sostener, crecer, superarse. · `proyecto`: trabajos reales. · `detras`: Ítera por dentro. · `venta`: publicidad directa.

**Mezcla** (la controla `revisar.mjs` sobre los dos turnos juntos, de a 10 publicaciones): hasta 3 ventas directas, hasta 4
entre venta y proyectos, nunca dos ventas seguidas, al menos 5 propósitos distintos y hasta 4 cierres que pidan una consulta (6 contando los `solucion`).

**Cómo termina (campo `cierre`).** `logo` (solo el logo y una frase para recordar), `pregunta`, `guardar`, `compartir`,
`seguir`, `consulta` o `solucion` (cómo lo resolvemos nosotros). La mención comercial no se fuerza: si la historia termina bien sin ella, termina sin ella. En los
Reels de las 19:00, `"sub": false` en la escena `cta` deja solo el logo y la frase.

**Los sentimentales venden al final (Lucas, 23/12/2026: «Los sentimentales esos si necesito que la conclusion sea de como
resolveriamos el problema… Tal vez no siempre… pero que si ayude a nuestra marca a vender mas al final»).** Vale para `emocional`,
`cotidiano` y `crecimiento`. De cada tres seguidos, al menos dos cierran con `solucion`: después de la historia, 5 a 9 segundos
en los que se ve y se dice cómo lo resolveríamos nosotros, siempre con algo que Ítera hace de verdad (página web, tienda online,
sistema a medida, turnos, automatización, integraciones). Se anota en el campo `solucion`.

- La solución sale de esa misma historia (al ticket que se borra, un sistema que guarda cada venta), se muestra funcionando y termina
  con el logo, qué hacemos en cinco palabras y «Escribinos». Sin discurso, sin promesas ni resultados inventados; la interfaz se
  marca «de ejemplo».
- Los demás pueden terminar en `logo`, `pregunta` o `compartir`: suman seguidores y vistas, con la marca bien clara.

**Series.** Tienen nombre, un rasgo fijo que se reconoce y todo lo demás cambia (idea, lugar, técnica, música). No salen todos
los días ni con menos de cuatro publicaciones en el medio, y no todo pertenece a una serie:

| Serie | Qué es | Rasgo fijo | Cómo termina |
|---|---|---|---|
| **Detrás del mostrador** | Momentos que nadie ve: comer parado, cerrar tarde, las cuentas en la cocina | Abre con una hora («14:10») y pasa en un solo lugar | Solución o logo |
| **Diccionario de mostrador** | Frases que solo entiende quien atiende público («Ahora te lo paso») | Una entrada de diccionario que se define sola | Logo o compartir |
| **Lo resolvés hoy** | Una idea práctica, sin gastar y sin contratarnos | Un problema, un método corto y algo listo para copiar | Guardar |
| **En criollo** | Un concepto de tecnología explicado con un objeto de todos los días | «X es como…», y qué revisar hoy | Guardar o compartir |
| **La primera vez** | Pequeñas victorias: la primera venta, la primera llave que le das a otro | Un objeto que guarda el recuerdo | Solución o logo |
| **Puertas adentro** | Cómo trabajamos y qué pensamos, incluso cuando no nos conviene | Primera persona, sin solemnidad | Seguir o pregunta |
| **La cuadra** | Episodios con Beba, Tito, Nico y el perro (0 ter) | Los mismos personajes de papel en la misma cuadra | Pregunta, seguir o solución |

Si una serie se agota, se cierra y se propone otra (se agrega acá y en `revisar.mjs`).

**Cómo está escrito.** Español argentino natural, con detalles concretos: una hora, un plato, un mensaje. Se escribe lo que
diría un comerciante a otro. **Prohibido:** frases motivacionales vacías («seguí tus sueños», «el límite sos vos»), mensajes
artificiales, clichés corporativos («soluciones integrales», «llevá tu negocio al siguiente nivel»), romantizar el
agotamiento y sacar la moraleja en voz alta.

**Prueba antes de producir:** ¿alguien que no va a contratarnos lo guardaría, lo compartiría o se lo mandaría a un amigo?
Si la respuesta es no y no es una venta directa, se busca otra idea.

**Verdad.** No se inventan testimonios ni historias reales de clientes, y tampoco anécdotas de Lucas, Gastón o Ítera: en
«Puertas adentro» va solo lo que ellos contaron o lo que se ve en el trabajo. Las historias de ficción no se presentan como
reales; si llevan nombre propio, valen las reglas de los casos (1 ter). Los consejos se verifican antes de publicarse.

**Emoción y forma.** La dirección artística, la música, el ritmo y la narrativa se adaptan a la emoción que se busca. El piso
de calidad audiovisual no cambia.

### 0 bis. Hecho para que lo compartan (Lucas, 22/12/2026: «Quiero que nos volvamos virales con estos videos. Hay que buscar eso.»)

Ningún video se puede garantizar viral; sí se puede hacer cada uno para que alguien lo mire hasta el final y se lo mande a otro.
Según Instagram, lo que más pesa es el tiempo de visualización, los «me gusta» y los envíos, y los envíos pesan un poco más para llegar a
gente que todavía no nos sigue (fuentes en `referencias-creativas.md`). Antes de producir, en el `CONCEPTO.md`:

1. **El envío, en una frase:** quién se lo manda a quién y qué le escribe. «Un mozo al grupo del restaurante: "somos nosotros"».
   Si la frase no sale sola, la idea todavía no está. En una venta directa, la frase puede ser «mirá, esto te sirve».
2. **Una sola idea que se pueda contar** en diez palabras, con un detalle tan preciso que alguien diga «me pasó ayer».
3. **Un momento para volver a ver:** un remate, un detalle escondido o un final que engancha con el principio.
4. **Se entiende sin sonido** y desde el primer cuadro, con el tema escrito en pantalla.
5. **Dura lo justo:** si se puede contar en 12 segundos, no dura 20.

No vale todo: nada de polémica buscada, promesas falsas, «comentá SÍ», audios o memes ajenos sin permiso ni burlas a comerciantes.

**Aprender de los datos.** Cuando haya números de los Reels (sin publicidad), se comparan envíos y guardados sobre alcance, y
tiempo promedio sobre duración. Lo que funciona tiene una continuación con otra idea y otra forma, no una copia; lo que no
funciona dos veces se cambia. La mezcla y la variedad siguen valiendo.

### 0 ter. Formatos nuevos con potencial viral (pedido de Lucas, 26/12/2026)

**Es un agregado: nada de lo anterior se reemplaza.** Los formatos, series, estilos y estándares de siempre siguen; estos se
intercalan de a poco para sumar variedad, comunidad y clientes posibles. El público son dueños de negocios, comerciantes y
emprendedores, no programadores. No hace falta vender en cada video, pero siempre hay una conexión con nuestro rubro.

**Formato (campo `formato` del plan).** Inspiración, no lista cerrada: se investigan y se suman otros.

| `formato` | Qué es | Cuidado |
|---|---|---|
| `historia` | Corto animado de un negocio con principio, conflicto y desenlace | Es ficción y se nota |
| `comparacion` | Dos negocios parecidos, dos decisiones, dos resultados, a la vez en pantalla | Se rotula «simulación»; sin cifras inventadas |
| `humor` | Exageración, personajes, diálogo, remate inesperado | Nos reímos con el comerciante |
| `desafio` | «Qué le haríamos a una ferretería»: transformamos un rubro o resolvemos un problema concreto | Solo lo que Ítera hace de verdad |
| `transformacion` | Antes y después espectacular de una web, un sistema o una tienda | Si no es un proyecto real, dice «de ejemplo» |
| `emocional` | El esfuerzo, la primera venta, la frustración, el logro chico | Sin frases motivacionales |
| `cliente` | En primera persona del que quiere comprar y no puede, o puede | El problema es la experiencia, no el comerciante |
| `marca` | Una decisión real de una empresa y qué puede usar un negocio chico | Dos fuentes en el `CONCEPTO.md`; sin su logo ni sugerir vínculo |
| `futuro` | Cómo podría ser un negocio en unos años | Se dice que es imaginado |
| `personajes` | Episodios de «La cuadra» | Ver abajo |
| `clasico` | Los formatos que ya veníamos haciendo | Siguen siendo la base |

Desde el 15/1, en las 12:00: entre 2 y 5 de cada 7 videos son de formatos nuevos (todo lo que no es `clasico`), sin repetir formato
dos días seguidos (lo controla `revisar.mjs`). Si aparece un formato nuevo, se agrega acá y en el control.

**«La cuadra»: personajes propios que vuelven.** Una cuadra comercial de barrio, en papel y cartón a 12 cuadros por segundo, con
diálogos cortos. Cada episodio se entiende solo; el que sigue la serie reconoce manías y guiños.

- **Beba**, la del kiosco: se entera de todo antes que nadie y anota todo en un cuaderno que nadie más entiende.
- **Tito**, el de la ferretería: «siempre se hizo así». Sabe dónde está cada tornillo, y ese es el problema: lo sabe solo él.
- **Nico**, el sobrino que «sabe de computación»: con entusiasmo, soluciones de tres cables y una cinta.
- **Un perro sin nombre**, que duerme en cada local un día distinto y aparece en todos los episodios.

Nadie es el tonto del chiste, no son clientes reales y no venden: si Ítera aparece, es por la puerta y al final. El presentador y
Loop son otra cosa y no se mezclan. Si después de cuatro episodios no suma envíos ni seguidores, se cambia o se cierra.

**Sonido y voz (campo `voz`).** `off` (español argentino, sigue siendo lo habitual), `dialogo` (los personajes hablan) o `sin-voz`
(se cuenta con imagen, música y efectos; cada tanto y solo si se entiende igual).

**Duración:** de 8 a 60 segundos, la que pida la historia. Los de más de 35 necesitan un giro antes de la mitad.

**Lenguajes para alternar,** además de los de siempre: isométrico, documental, futurista, interfaz interactiva, corto animado, relato sin diálogos.

**Seis preguntas antes de producir** (se contestan en el `CONCEPTO.md`; si una no tiene respuesta, se cambia la idea):
1. ¿Por qué alguien frenaría el scroll? 2. ¿Qué da curiosidad en los primeros segundos? 3. ¿Por qué se queda hasta el final?
4. ¿Por qué se lo manda a un amigo o a un socio? 5. ¿Por qué nos seguiría después? 6. ¿Le interesa a alguien que podría contratarnos?
El video cumple lo que promete el comienzo.

**Problemas del público para partir de algo real:** falta de tiempo, consultas sin responder, pedidos desordenados, compras
abandonadas, crecer, tareas repetidas, mala presencia digital, desorganización, todo depende del dueño, no transmitir confianza.

**No se entrega:** texto animado sin historia, diapositivas, escenas largas sin cambios, fondos genéricos, exceso de tarjetas,
íconos y rectángulos flotantes, guion previsible, publicidad corporativa ni nada con cara de «hecho con IA».

**Mejora continua.** Una vez por mes se miran los formatos que funcionan en Reels, TikTok y Shorts (agencias, tecnología,
marketing, negocios) y se anotan en `referencias-creativas.md`: se adapta el mecanismo, nunca el contenido. Con métricas se comparan
retención, envíos, seguidores ganados y consultas, por `formato`. Las ideas que salen del plan van a `ideas-reserva.json`.

### Antes de cada video (obligatorio)

1. Leé las últimas 20 producciones: `node scripts/contenido/revisar.mjs --ultimas`.
2. Mirá la fila del día en `planificacion.json` (legible en `PLAN-30-DIAS.md`).
3. Desarrollá **tres propuestas creativas internas** (la del plan puede ser una) y elegí la que más ganas dé
   de guardar o compartir (o de consultar, si es una venta), con originalidad y diferencia con lo reciente. Anotá las descartadas en el `CONCEPTO.md` del video.
4. Al terminar: agregá la pieza a `historial-contenidos.json` (y a `historial-videos.md`), sacala del plan, completá
   el plan hasta tener 30 días por delante y corré `node scripts/contenido/revisar.mjs`. Tiene que dar sin errores.

Lucas no aprueba cada concepto: hay autonomía creativa dentro de los estándares.

### 1. Estilos (campo `estilo`)

- `motion-tech`: motion graphics tecnológico premium; software, interfaces, dispositivos, webs y sistemas reales.
- `editorial`: tipografía cinética, composiciones gráficas sofisticadas, mensajes contundentes, contrastes.
- `3d-conceptual`: metáforas visuales, mecanismos, objetos, materiales realistas, transformaciones, física.
- `cine`: escenarios realistas, situaciones comerciales, iluminación cuidada, narrativa emocional.
- `personajes`: situaciones cotidianas, humor inteligente, personajes expresivos (ver «Presentador y Loop»).
- `experimental`: técnicas mixtas, composiciones originales, recursos inesperados.
- `showcase`: proyectos reales desarrollados por Ítera.

**Presentador y Loop (Lucas, 22/12/2026: «puede seguir apareciendo el personaje, la mascota, y el personaje vendedor… que peguen
con el video»).** Siguen apareciendo, muy de vez en cuando (alrededor de uno cada veinte videos) y solo si suman a la historia: tienen un papel (el guía, el que se equivoca, el que
explica), no un saludo pegado al principio. Están integrados a la escena, con la misma luz, escala y técnica, y cumplen el
estándar como todo lo demás. Se anota en el campo `personaje` del plan (`presentador` o `loop`).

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
  en 20 a 25 segundos. La palabra clave («Escribinos *encargos*») va solo cuando el cierre es `consulta`. La velocidad de los cortes la decide el `ritmo` (1 quater).
- **Pausados** para piezas emocionales o de marca.
- **Casos con nombre** (`caso`): 2 o 3 por semana, «Bruno tiene una panadería…». Son ejemplos inventados: se dice («pongamos
  que», «imaginate a») o se ve en pantalla «Caso de ejemplo», y nunca se presentan como clientes ni con resultados.

### 1 quater. Ritmo y edición (Lucas, 22/12/2026)

Contenido pensado para detener el scroll y mantener la atención, no anuncios corporativos en formato vertical: la calidad visual
de una agencia premium con el oficio de un buen creador. **La edición rápida es una alternativa, no una obligación.** Hay videos
rápidos y sorprendentes, y hay videos elegantes, contemplativos o minimalistas. «Variedad sin monotonía, dinamismo sin
saturación y sofisticación sin aburrimiento.»

**El ritmo se elige (campo `ritmo`)** según el concepto, el público, la emoción y el propósito, no por costumbre:

| `ritmo` | Cómo se siente | Para qué suele servir |
|---|---|---|
| `retencion` | Algo cambia cada 0,5 a 2 s; escalas y encuadres que contrastan; interrupciones de patrón; sin pausas | Ideas prácticas, ventas, trucos |
| `tech-fluido` | Un solo movimiento que se transforma, sin cortes duros; interfaces precisas | Proyectos, sistemas |
| `cine-emocional` | Planos que respiran, detalles, cambios de punto de vista; el silencio cuenta | Historias |
| `educativo-agil` | Una pregunta y respuestas de a una; cada idea tiene su imagen | Conceptos, consejos |
| `3d-hipnotico` | Mecanismo, materia o bucle satisfactorio; poco texto | Metáforas, marca |
| `editorial-minimal` | Pocas palabras, mucho aire, un gesto exacto | Mensajes contundentes |
| `humor-corte` | Preparación corta, corte seco, remate; la pausa es parte del chiste | Humor |
| `progresivo` | Empieza tranquilo y acelera, o al revés; cambia de intensidad | Historias con giro |

- `revisar.mjs` controla la variedad en los dos turnos: nunca el mismo ritmo dos publicaciones seguidas, hasta 3 veces en 10 y al
  menos 5 distintos en 10. La `duracion` también varía.
- **Se varía cada cosa por separado:** mensaje, dirección artística, narrativa, música, duración y velocidad. No hay
  parejas fijas (emocional no es sinónimo de lento; tecnología no es sinónimo de rápido) ni estructura rígida.
- **No se aplican en automático** zooms, subtítulos dinámicos, efectos de sonido, cortes rápidos ni cambios de escena.

**Vale para todos los ritmos**

- **Los primeros dos segundos** ya son la idea: una pregunta que intriga, una afirmación inesperada, una situación reconocible,
  una transformación o un movimiento que sorprende. Nunca el logo ni una presentación. En un video pausado puede ser una imagen
  rara y quieta, pero tiene que dar curiosidad.
- Ninguna composición se queda sin que pase algo que importe. Cambio no es corte: también vale una transformación, un
  movimiento interno o una revelación. En un pausado, lo que sostiene es la tensión.
- Lo que se ve muestra lo que se dice, en el momento en que se dice.
- **Voz:** natural, argentina, con ganas; ni lenta, ni robótica, ni solemne. Frases cortas, palabras de todos los días,
  información de a poco y un remate que no se veía venir.
- **Sonido:** impactos, clics, ambiente y movimientos que correspondan a algo que se ve, sincronizados con la voz y el corte. La
  música tiene onda y ritmo, pero siempre de fondo y por debajo de la voz («Música y mezcla»); nada de zumbidos ni soplidos constantes.
- **Emoción no es lentitud:** una historia puede contarse con una secuencia de detalles y cambios de perspectiva.

**Qué miramos de otros** (técnicas, nunca su diseño ni su contenido; notas y fuentes en `referencias-creativas.md`): Daniel
Schiffer, Johnny Harris, MagnatesMedia, Iman Gadzhi y Alex Hormozi para la atención; Ordinary Folk, BUCK, Studio
Dumbar y FutureDeluxe para la dirección artística.

**Control antes de entregar:** `python3 scripts/estudio/ritmo.py VIDEO` y mirar la hoja entera, primero sin sonido.

1. ¿El comienzo da curiosidad? 2. ¿Dónde se aburriría alguien? 3. ¿Qué se puede acortar? 4. ¿Las animaciones acompañan la
historia? 5. ¿Se sostiene sin sonido? 6. ¿Hay suficientes cambios visuales *para el ritmo elegido*? 7. ¿El cierre se recuerda?

Se corrige todo tramo que haga caer el interés sin motivo. Un video pausado que sostiene el interés no se acelera, y la calidad
visual de la referencia no se cambia por velocidad.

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
marketing, propósito, serie, cierre, ritmo, duración, concepto creativo, gancho, mensaje principal, estructura narrativa, dirección artística, música, llamada a
la acción, referencias utilizadas y archivo final.

- No usar el mismo estilo principal más de dos veces consecutivas.
- No repetir el mismo mensaje comercial dentro de las últimas diez publicaciones.
- No repetir ganchos ni composiciones recientes.
- No reutilizar el mismo storyboard cambiando solo el texto.
- No usar siempre el mismo tipo de música: marketinera, que pegue con el video y nunca tape la voz (ver «Música y mezcla» en el estándar).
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
- **Imagen diaria e historias (Lucas, 22/12):** siguen la misma mezcla de «Comunidad antes que venta». De cada 7 imágenes, como
  mucho 2 venden; las demás son una frase que un comerciante compartiría, una idea para guardar, humor o un dato útil. De las dos
  historias del día, como mucho una habla de Ítera. Nunca repetir el tema del Reel del mismo día.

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
