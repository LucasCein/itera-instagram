# Loop, mascota 3D de Itera (bocetos)

Tres conceptos modelados en Three.js con partes independientes (ojos con párpados, iris, cejas, boca dinámica, manos con dedos) y una biblioteca de poses compartida (`src/poses.js`: neutral, happy, surprise, confused, focus, point, present, thumbs) más capa procedural de respiración y parpadeo.

- `src/conceptA.js` Burbuja · `src/conceptB.js` Isotipo vivo · `src/conceptC.js` Cursor
- Render local: `npm i three playwright`, después `node still.cjs <a|b|c> out.png '[{"expr":"happy"}]'` o `node clip.cjs ...`

Cuando se elija un concepto, se integra a Remotion con @remotion/three.
