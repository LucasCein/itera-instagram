# Campaña "Copiar y pegar" (Reel publicitario)

Reel de 26 s, 1080×1920, 60 fps, H.264. Concepto: *"Tu equipo no se contrató para copiar y pegar."*

| Escena | Tiempo | Qué comunica |
|---|---|---|
| `Hook` | 0–3 s | Ctrl+C / Ctrl+V cada vez más rápido: gancho reconocible al instante |
| `Problem` | 3–8 s | Un pedido pasa a mano por chat, planilla y factura, y se cuela un error (12 → 21) |
| `Turn` | 8–10,5 s | Nace el isotipo de Ítera y "se prenden las luces": del modo noche al modo día |
| `Solution` | 10,5–17 s | El mismo pedido, automático: stock reservado, factura emitida, cliente confirmado |
| `Projects` | 17–21,5 s | Proyectos reales del portfolio (Curnuta, KHAM, Ceyba, Ceyba Interno) |
| `CTA` | 21,5–26 s | "Mostranos cómo lo hacés hoy" + botón "Escribinos por DM" |

## Componentes reutilizables (`components/`)
`Kinetic` (texto que sube por máscara, `*palabra*` = serif itálica de la marca), `Keycap` (tecla 3D),
`Glass` (ventana de UI), `Phone` / `Laptop` (mockups), `Odometer` (número que rueda), `Logo3D` / `LogoMark`
(isotipo con volumen o dibujado), `Cursor` (puntero con clic), `Lights` / `Grain` / `Vignette` / `DotGrid` (fondos).
Tema, curvas de aceleración y zona segura de Reels en `theme.ts`.

## Sonido
`scripts/campaign/make_assets.py` sintetiza música (120 BPM = 1 pulso cada 30 cuadros) y efectos en los
cuadros exactos de `timeline.json`. Es audio 100 % propio: no usa samples ni pistas de terceros, así que
no hay licencias que cuidar. Si cambiás tiempos en `timeline.json`, volvé a correr el script.

## Comandos
```bash
npm ci
pip install numpy scipy pillow
python3 scripts/campaign/make_assets.py          # grano + banda sonora
npm run studio                                     # editar en vivo (composición CampanaCopiarPegar)
node scripts/campaign/frames.mjs 30 400 900        # fotogramas sueltos a out/frames (SAFE=1 muestra la zona segura)
node scripts/campaign/render.mjs out/reel.mp4      # video final
```
Sin acceso a remotion.media, agregá `BROWSER=/ruta/a/chrome-headless-shell` antes de los comandos de node.
