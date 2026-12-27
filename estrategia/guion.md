# Guion, gancho y ritmo

## Gancho y estructura

- Los dos primeros segundos muestran la idea **y** se leen sin sonido. Tipos (campo `tipoGancho`, nunca el mismo dos días seguidos):
  `situacion` (lo reconozco), `contraste` (dos cosas a la vez), `misterio` (¿qué es eso?), `pregunta` (concreta, no «¿querés vender más?»),
  `accion` (algo ya está pasando), `afirmacion` (inesperada y cierta), `objeto` (una imagen rara).
- Prohibido empezar con logo, presentación, introducción lenta, explicación larga, pregunta genérica o un párrafo en pantalla. El gancho
  promete algo y el video lo cumple.
- Cada 3 a 6 segundos hay una razón nueva para quedarse: una vuelta, una pregunta abierta, algo que se acerca.
- La última imagen vale por sí sola: remate, revelación o un final que engancha con el principio.

## Duración

8 a 15 segundos para un chiste, una imagen o un dato; 15 a 30 para una idea con desarrollo; 25 a 50 para una historia. Más solo si la
historia lo pide; el límite es 60. Los de más de 35 necesitan un giro antes de la mitad.

## Cierres (campo `cierre`, sin repetir tres seguidos)

Pregunta, reflexión, remate, invitación a seguir, guardar, mandárselo a alguien, solución, consulta, o **ningún pedido** (`ninguno`). La marca
no siempre es un logo final: puede ser la vidriera, una etiqueta o la caja que aparece en la escena. Nunca un anuncio pegado en los últimos segundos.

**Comentá una palabra (Lucas, 27/12/2026: «Quiero que en cada video que pida mandar algún mensaje en los comentarios pase lo del mensaje
automático»).** Si una pieza pide una palabra, el texto dice «Comentá «palabra» y te escribimos por privado» y la palabra se carga en
`comentarios.json` con su día y su mensaje: qué hacemos, una pregunta fácil de contestar y el aviso de que el primer mensaje es automático. Sin
precios ni cosas gratis que Lucas no haya aprobado. Solo cuando el cierre es `consulta`; en TikTok y Shorts no hay respuesta automática y se dice «escribinos».

## Guiones (Lucas, 22/12/2026)

- **Dinámicos** (`guion: dinamico`, al menos la mitad): como los primeros Reels, con la calidad nueva. Pregunta o dato en los
  primeros dos segundos, frases cortas, cosas concretas («precio, horarios, dirección»), sin silencios largos, 55 a 75 palabras
  en 20 a 25 segundos. La palabra clave («Escribinos *encargos*») va solo cuando el cierre es `consulta`. La velocidad de los cortes la decide el `ritmo` (más abajo).
- **Pausados** para piezas emocionales o de marca.
- **Casos con nombre** (`caso`): 2 o 3 por semana, «Bruno tiene una panadería…». Son ejemplos inventados: se dice («pongamos
  que», «imaginate a») o se ve en pantalla «Caso de ejemplo», y nunca se presentan como clientes ni con resultados.

## Ritmo y edición (Lucas, 22/12/2026)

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

- `revisar.mjs` controla la variedad: nunca el mismo ritmo dos publicaciones seguidas, hasta 3 veces en 10 y al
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
  música tiene onda y ritmo, pero siempre de fondo y por debajo de la voz (`audio.md`); nada de zumbidos ni soplidos constantes.
- **Emoción no es lentitud:** una historia puede contarse con una secuencia de detalles y cambios de perspectiva.

**Qué miramos de otros** (técnicas, nunca su diseño ni su contenido; notas y fuentes en `referencias-creativas.md`): Daniel
Schiffer, Johnny Harris, MagnatesMedia, Iman Gadzhi y Alex Hormozi para la atención; Ordinary Folk, BUCK, Studio
Dumbar y FutureDeluxe para la dirección artística.

## Narrativa

No repetir siempre problema → solución → logo. Alternar pequeñas historias, antes y después, demostraciones,
metáforas visuales, preguntas provocadoras, humor, transformaciones sorprendentes, explicaciones educativas,
publicidad emocional, videos aspiracionales, recorridos por proyectos reales e historias desde la perspectiva de un
comerciante. Experimentar con ganchos, ritmos, duraciones, encuadres, tipografías, sonido y formas de presentar la marca.
