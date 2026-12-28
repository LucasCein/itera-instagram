# Biblioteca de lenguajes audiovisuales (campo `lenguaje`)

Lucas, 28/12/2026: seis lenguajes que se suman a lo que ya hacíamos. **No son plantillas ni cuotas:** cada uno trae principios de dirección, y el
video se diseña de cero. El oficio común (piso, voz, tipografía, control) está en el estándar; acá está solo lo propio de cada lenguaje.

| `lenguaje` | Partida | Sirve sobre todo para | Con qué lo hacemos |
|---|---|---|---|
| `collage-documental` | 25 % | Historias reales, comparaciones, el detrás de un problema | Fotos recortadas + Remotion |
| `motion-tecnologico` | 25 % | Mostrar un sistema o una tienda, explicar un proceso | Capturas reales + Remotion, Blender si hay dispositivo |
| `miniatura-3d` | 15 % | Hacer visible cómo funciona un negocio entero | Blender en GitHub Actions |
| `mixed-media` | 15 % | Consejos, opiniones, contrastes | Remotion: foto, dibujo, tipografía, papel, 3D |
| `cinematografico` | 10 % | Emoción, humor, clientes con nombre | Blender o ilustración, personajes propios |
| `surrealista` | 10 % (con los experimentos) | Frenar con una imagen imposible que explica el mensaje | Blender, fotomontaje |
| `otro` | libre | Papel, trazo, sellos, gouache, plastilina, lo que haga falta | lo que pida la idea |

## Cómo se elige

1. **Primero la idea, después la forma.** Se imagina la idea en tres lenguajes y gana el que la hace más clara, más rara y más fácil de contar.
2. Se miran juntos: idea, objetivo, público, emoción, formato narrativo, gancho, ritmo, duración, lo que salió hace poco, retención, originalidad y si se puede
   producir bien a tiempo. `node scripts/contenido/lenguajes.mjs DIA` muestra los últimos usados, la cuenta del mes y qué dio cada uno.
3. Si el mismo lenguaje sale cerca, cambian el escenario, la paleta, la cámara, la tipografía y el sonido. Si dos videos pegados se confunden, uno se rehace.
4. Se pueden mezclar: uno manda (`lenguaje`) y los demás acompañan (`secundarios`). Más de dos secundarios suele ser ruido.
5. Un lenguaje que no llega al piso con lo que tenemos no se fuerza: se simplifica la idea o se cambia de lenguaje.

## 1. Collage documental animado

- **Dirección.** Archivo con autor: papel, trama de imprenta, cinta, fibrón, sellos. Fotos reales recortadas con borde irregular; dos o tres tintas por pieza.
- **Composición y luz.** Capas a distintas profundidades con sombra corta y real; un recorte gigante y lo demás chico. Luz de mesa, del mismo lado en todos los recortes.
- **Movimiento.** Cada recorte se mueve como lo que es (un auto rueda, una mano firma), a 12 cuadros; la cámara viaja por el tablero. Nunca una foto quieta con zoom.
- **Relato y ritmo.** Causa y consecuencia, una prueba por vez, cambio cada 1 a 2 s. Transición por el objeto: se arranca un papel y abajo está lo que sigue.
- **Gráfica y sonido.** Palabras sueltas dentro del collage, no subtítulos. Tijera, papel, cinta, proyector.
- **Cuidado.** Hechos con dos fuentes; sin logos ajenos; fotos con licencia. Una foto de banco no se presenta como la persona real.

## 2. Motion tecnológico premium

- **Dirección.** Una interfaz verdadera es la protagonista (Curnuta, KHAM, Ceyba, o una de ejemplo rotulada), desarmada en capas y vuelta a armar.
- **Composición y luz.** Un dato gigante, el resto afuera de foco. Fondo con materia (papel, tela, vidrio, degradé con grano). Sin violeta por costumbre.
- **Movimiento.** Una sola pieza se transforma de punta a punta: el botón es la caja, la caja es la fila del panel. Aceleraciones marcadas y frenadas suaves.
- **Relato y ritmo.** Una acción del usuario y todo lo que dispara. El texto son dos o tres palabras.
- **Sonido.** Diseño fino de interfaz: toque, deslizamiento, encastre. Nada de «whoosh» en cada corte.
- **Cuidado.** Prohibido: partículas porque sí, neón, código flotando, tarjetas sueltas, teléfono girando en el vacío. No se muestra una función que el proyecto no tiene.

## 3. Mundos en miniatura 3D

- **Dirección.** Una maqueta que dan ganas de tocar: madera, cartón, cerámica, tela, con cosas de ese rubro y no de una oficina genérica.
- **Composición y luz.** Corte de casa de muñecas o isla; lente larga, poca profundidad de campo. Luz cálida de ventana más lámparas adentro que se prenden con la acción.
- **Movimiento.** Pasan varias cosas chicas a la vez y una principal; cámara lenta que entra y encuentra. Personas con ropa, peso y tarea.
- **Relato y ritmo.** Tres momentos: así está, algo cambia, así queda. Detalles para volver a mirar.
- **Sonido.** El lugar en chiquito: caja, camión, campanita.
- **Cuidado.** Nada de cubos con ojos ni piezas sin textura. Si de cerca parece plástico vacío, falta modelo o material.

## 4. Mixed media dinámico

- **Dirección.** Materiales que no deberían convivir (foto, tiza, 3D, letra de imprenta), unidos por una paleta corta y un mismo grano.
- **Composición.** Escalas que chocan; dibujo que reacciona a la foto; la letra es un objeto de la escena.
- **Movimiento y ritmo.** El cambio de material cuenta el cambio de idea. Cortes al golpe de la voz, con pausas que respiran.
- **Sonido.** Percusión de materiales: fibrón, cartón, metal.
- **Cuidado.** Tres materiales con función valen más que siete de adorno. Si se saca uno y no se nota, sobraba.

## 5. Cortometraje cinematográfico

- **Dirección.** Una persona que quiere algo y tiene un problema. Personajes propios, adultos, con gestos y manías; no de dibujitos infantiles.
- **Composición y luz.** Plano general que ubica, medio que actúa, detalle que revela. Luz con motivo (heladera, vidriera, mediodía).
- **Movimiento.** Actuación: anticipan, dudan, miran. La cámara se mueve cuando cambia lo que se sabe.
- **Relato y ritmo.** Gancho, un giro y un final que resuelve. Misma cara, ropa y objetos en todos los planos.
- **Sonido.** Ambiente, silencio y un tema chico; diálogo si suma.
- **Cuidado.** Es ficción y se nota. El negocio no es el tonto. Loop y el presentador, solo de vez en cuando.

## 6. CGI surrealista y experimentos

- **Dirección.** **Una sola regla rota** en un mundo por lo demás normal y creíble: un pedido que pesa como una heladera, operarios diminutos armando un producto.
- **Composición y luz.** Fotografía de verdad: luz de ventana, foco, manos o cosas conocidas para dar escala.
- **Movimiento.** Lo imposible obedece a la física: pesa, gotea, hace sombra.
- **Relato y ritmo.** La imagen imposible ES el mensaje; se entiende sin explicarla dos veces. 8 a 20 segundos.
- **Cuidado.** Prueba: si se cambia el servicio y la imagen sirve igual, es decoración. Si puede confundirse con un hecho real, se aclara que es animación.

## Técnicas secundarias

Plastilina, papel calado, ilustración editorial 2D, tipografía cinética, visualización de datos, isométrico, mapas, infografía 3D, low-poly con terminación, procedural,
metamorfosis, simulación física. Partículas solo si son algo (harina, lluvia, viruta).

## Referencias miradas (se estudia el oficio, no se copia)

Se vuelven a buscar una vez por mes, con `tendencias.md`. Ninguna se toma por viral sin un dato que lo pruebe.

- **Collage:** [Reel animado con Remotion](https://www.youtube.com/watch?v=xOhh274Ayac): seis escenas atadas a la voz y texto dentro de la imagen.
- **Motion:** [Matt Loui](https://www.youtube.com/watch?v=Ll45R_Z8tQc): partir de pantallas grabadas y describir el movimiento, con sonido propio.
- **Miniatura:** [Post Ready](https://postreadygo.com): cuarto cálido visto de arriba, tres momentos, una frase. [Aarunverse](https://www.aarunverse.com/studio): cuadros sueltos corregidos antes de animar.
- **Corto:** [danitaro.ai](https://danitaro.ai): gancho, personaje querible y final firme.
- **Surrealista:** [Lane Nomad](https://lanenomad.com), el producto como parte del hecho; [Miniature Magic](https://vimeo.com/1118311989), operarios diminutos cuidando una maceta;
  [Mini Republic](https://welcon.kocca.kr), ciudadanos diminutos cosechando fruta.
- **No se pudieron abrir** el 28/12: youtube 6FX_fJBxGp4 (mixed media), mndr.ai (motion) y el Instagram tinyplanetlab (miniatura).
