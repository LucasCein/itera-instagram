# "Beto": corto animado 2D (Ítera)

Reel de 29,5 s, 1080×1920, 30 fps. Un almacenero se ahoga entre WhatsApp, planillas y papelitos;
Ítera ordena todo y Beto recupera su tiempo. Remate: «Menos tareas. Más tiempo para crecer.»

- Personaje reutilizable: `src/personajes/Beto.tsx` (rig articulado: hombros, codos, cabeza, ojos, cejas,
  8 bocas, pelo despeinado, sudor, bigote con rebote). Hoja de expresiones: composición `HojaBeto`.
- Herramientas de animación: `src/personajes/anim.ts` (claves con easing, rebote amortiguado, respiración).
- Corto: `src/beto/Corto.tsx` (composición `CortoBeto`). Los tiempos salen de la voz: `src/beto/plan.json`.

Flujo: `locucion/beto.json` → voz (workflow locucion) → `node scripts/beto/plan.mjs` → `python3 scripts/beto/sound.py`
→ `BROWSER=… node scripts/beto/render.mjs` (≈1,5 min). Cuadros sueltos: `node scripts/beto/frames.mjs 5.5 12`.
