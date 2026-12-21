# «Tu negocio no es talle único» (Reel premium, 60 fps)

Concepto: una cinta métrica atraviesa todo el Reel. Una plantilla genérica ("talle único") se rompe en
herramientas sueltas que no encajan; la cinta las ordena en un plano ("medimos cómo trabajás"), el plano se
vuelve una notebook con la web real de KHAM, una tarjeta salta al celular, aparecen KHAM, Curnuta y Ceyba
con su etiqueta propia, el celular se transforma en el sistema de gestión de Ceyba (demo con datos ficticios)
y la pantalla se pliega en el isotipo de Ítera.

- Composición: `Medida` (1080x1920, 60 fps, 26 s). Código: `Medida.tsx` (escenas y tiempos), `parts.tsx`
  (cinta, etiqueta, titulares con máscara, herramientas, plano, recortes de capturas, desenfoque de movimiento).
- Capturas reales: `public/projects/*.jpg`.
- Sonido: `python3 scripts/medida/sound.py` → `public/medida/sonido.wav` (sintetizado, sin licencias de terceros).
- Fotogramas de prueba: `node scripts/medida/frames.mjs 1.5 9.2 ...` → `out/medida/`.
- Render: `BROWSER=/ruta/chrome-headless-shell node scripts/medida/render.mjs` (~2,5 min con 4 núcleos).
