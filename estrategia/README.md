# Sistema de contenido de Ítera

Un tema por archivo. Se lee lo que hace falta para la tarea, no todo.

| Paso | Archivo | Herramienta |
|---|---|---|
| 1. Marca y límites | `marca.md` | |
| 2. Objetivos, mezcla, 90 días | `estrategia.md`, `config.json` | |
| 3. Series y formatos | `series.md` | |
| 4. Tendencias, ideas y puntaje | `tendencias.md`, `ideas.md` | `scripts/contenido/ideas.mjs` |
| 5. Calendario | `planificacion.json` → `PLAN-30-DIAS.md` | `scripts/contenido/revisar.mjs` |
| 6. Guion, gancho y ritmo | `guion.md` (siempre) | |
| 7. Lenguaje, arte y animación | `lenguajes.md`, `arte.md`, `../estandares/ESTANDAR_AUDIOVISUAL.md` | `lenguajes.mjs`, `scripts/estudio/`, `src/estudio/` |
| 8. Voz, música y mezcla | `audio.md` | `locucion/`, `musica_reels.py`, `mezclar.py` |
| 9. Calidad | `calidad.md` | `scripts/calidad.py`, `ritmo.py`, `comparar.sh` |
| 10. Portada, textos y publicación | `publicacion.md` | `scripts/portada.mjs`, `plataformas.mjs`, `daily.mjs` |
| 11. Memoria y estados | `memoria.md` | `memoria.mjs`, `estado.mjs` |
| 12. Métricas y aprendizaje | `metricas.md`, `aprendizajes.md` (se lee también antes de idear) | `scripts/metricas.mjs`, `metricas-leer.mjs` |

Qué cambió el 28/12 y por qué: `OPTIMIZACION-2026-12-28.md`.

Publicaciones e historias: `publicaciones.md`, `historias.md`, `scripts/contenido/revisar-feed.mjs` (control, `--ideas`, `--aprobar`) y `scripts/feed/` (los mantiene su propio hilo; comparten marca, historial, calendario y métricas).

## Un Reel, de punta a punta

1. `estado.mjs`: qué falta. `revisar.mjs --ultimas`: qué se hizo. `ideas.mjs`: qué hay en el banco.
2. Tres propuestas con puntaje, gana una de 70 o más; se la imagina en tres lenguajes. `CONCEPTO.md` en `src/estudio/<x>/` con las descartadas y lo que pide `guion.md`.
3. Guion → storyboard → style frames → recursos → animación → voz → música y mezcla (proceso del estándar).
4. `queue/DIA/reel.mp4` y `reel.txt`, portada, `calidad.py DIA`, verlo y escucharlo, corregir, `--aprobar`.
5. Pasarlo del plan al historial, `memoria.mjs`, completar el plan a 30 días, `revisar.mjs` sin errores, subir a `main`.
6. Se publica solo. A los 7 días queda evaluado y se anota en `aprendizajes.md`, de donde sale la idea siguiente.

**Si se corta a la mitad:** `estado.mjs` dice en qué paso quedó cada video; los renders de GitHub se retoman con `scripts/estudio/bajar.sh`. En una
máquina nueva, `bash scripts/estudio/revisar-equipo.sh` dice qué programa falta y cómo instalarlo.
