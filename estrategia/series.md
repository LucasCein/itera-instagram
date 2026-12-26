# Series, secciones y formatos

## Las siete series (campo `serie`; Lucas, 26/12/2026)

Se suman a lo que ya hacíamos. Nunca la misma serie dos días seguidos. Una serie repite la premisa, no el aspecto: cambian el rubro, el lugar,
la técnica, el gancho y el final. Prueba: si no salen seis episodios de la premisa, no es una serie.

| Serie | Premisa | Reglas propias | `formato` habitual |
|---|---|---|---|
| **Dos negocios, dos destinos** | Dos comercios parecidos toman una decisión distinta y se ven los dos resultados a la vez | Dice «simulación»; sin cifras inventadas; el que pierde no es un tonto | `comparacion` |
| **Si este negocio fuera nuestro** | Agarramos un rubro y le cambiamos una cosa concreta | Solo lo que Ítera hace de verdad; el negocio es imaginado y se dice | `desafio`, `transformacion` |
| **Cosas que solo entiende un emprendedor** | Situaciones exageradas que el dueño le manda al socio | Nos reímos con él; nada genérico | `humor`, `personajes` |
| **La venta que nunca ocurrió** | Alguien quiso comprar y se fue: seguimos la pista hasta encontrar por qué | Primera persona del cliente o reconstrucción; el problema es la experiencia | `cliente`, `historia` |
| **Detrás de cada negocio** | Lo que cuesta y lo que emociona de tener un local | Sin frases motivacionales; dos de cada tres terminan con la solución | `emocional`, `historia` |
| **La tecnología que no estás aprovechando** | Primero el problema, después el resultado; el cómo, en palabras de todos los días | Nada de código ni siglas; se verifica todo | `clasico`, `transformacion` |
| **Hecho por Ítera** | Un trabajo real y la decisión que lo hizo mejor | Solo `proyectos.json`, con lo que dice el portfolio; sin números que no tengamos | `clasico` |

Un video puede no pertenecer a ninguna: análisis de marcas, experimentos, curiosidades, hipótesis, futuro, opiniones, piezas sin diálogo.
Una sección propia puede vivir adentro de una serie: «La cuadra» y «Diccionario de mostrador» son «Cosas que solo entiende un emprendedor»;
«Detrás del mostrador» y «La primera vez», «Detrás de cada negocio»; «En criollo», «La tecnología que no estás aprovechando».

## Secciones propias (campo `seccion`)

Tienen nombre, un rasgo fijo que se reconoce y todo lo demás cambia (idea, lugar, técnica, música). No salen todos
los días ni con menos de cuatro publicaciones en el medio, y no todo pertenece a una serie:

| Sección | Qué es | Rasgo fijo | Cómo termina |
|---|---|---|---|
| **Detrás del mostrador** | Momentos que nadie ve: comer parado, cerrar tarde, las cuentas en la cocina | Abre con una hora («14:10») y pasa en un solo lugar | Solución o logo |
| **Diccionario de mostrador** | Frases que solo entiende quien atiende público («Ahora te lo paso») | Una entrada de diccionario que se define sola | Logo o compartir |
| **Lo resolvés hoy** | Una idea práctica, sin gastar y sin contratarnos | Un problema, un método corto y algo listo para copiar | Guardar |
| **En criollo** | Un concepto de tecnología explicado con un objeto de todos los días | «X es como…», y qué revisar hoy | Guardar o compartir |
| **La primera vez** | Pequeñas victorias: la primera venta, la primera llave que le das a otro | Un objeto que guarda el recuerdo | Solución o logo |
| **Puertas adentro** | Cómo trabajamos y qué pensamos, incluso cuando no nos conviene | Primera persona, sin solemnidad | Seguir o pregunta |
| **La cuadra** | Episodios con Beba, Tito, Nico y el perro (más abajo) | Los mismos personajes de papel en la misma cuadra | Pregunta, seguir o solución |

Si una sección se agota, se cierra y se propone otra (se agrega acá y en `config.json`).

## Formatos (campo `formato`; Lucas, 26/12/2026)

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
dos días seguidos (lo controla `revisar.mjs`). Si aparece un formato nuevo, se agrega acá y en `config.json`.

**«La cuadra»: personajes propios que vuelven.** Una cuadra comercial de barrio, en papel y cartón a 12 cuadros por segundo, con
diálogos cortos. Cada episodio se entiende solo; el que sigue la serie reconoce manías y guiños.

- **Beba**, la del kiosco: se entera de todo antes que nadie y anota todo en un cuaderno que nadie más entiende.
- **Tito**, el de la ferretería: «siempre se hizo así». Sabe dónde está cada tornillo, y ese es el problema: lo sabe solo él.
- **Nico**, el sobrino que «sabe de computación»: con entusiasmo, soluciones de tres cables y una cinta.
- **Un perro sin nombre**, que duerme en cada local un día distinto y aparece en todos los episodios.

Nadie es el tonto del chiste, no son clientes reales y no venden: si Ítera aparece, es por la puerta y al final. El presentador y
Loop son otra cosa y no se mezclan. Si después de cuatro episodios no suma envíos ni seguidores, se cambia o se cierra.
