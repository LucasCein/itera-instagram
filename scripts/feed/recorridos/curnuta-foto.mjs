// Curnuta (www.curnuta.com): se sube una foto propia de prueba (el perro de Pexels, bash scripts/feed/fotos.sh) y el cuaderno aparece armado. No se guarda ni se compra nada.
export default async (g) => {
  const {p} = g;
  await g.abrir('https://www.curnuta.com/index.html?producto=cuaderno-a5');
  const boton = p.getByText('Con mi foto').first();
  await g.ir(p.getByText('Elegí tu tapa').first(), 0.1, 0.2);
  await g.quieto(1.3);
  g.marca('toca');
  await g.tocar(boton, 0.4);
  await g.quieto(0.5);
  const caja = p.getByText('Elegí tu imagen').first();
  const b = await caja.boundingBox();
  await p.evaluate(([x, y]) => Object.assign(document.getElementById('dedo').style, {left: x + 'px', top: y + 'px', opacity: 1}), [b.x + b.width / 2, b.y + 12]);
  await g.quieto(0.35);
  await p.locator('input[type=file]').first().setInputFiles('public/estudio/feed/fotos/perro.jpg');
  await p.waitForTimeout(3500);
  await p.evaluate(() => { document.getElementById('dedo').style.opacity = 0; });
  g.marca('foto');
  await g.quieto(1.3);
  g.marca('sube');
  await g.ir(p.getByText('Vista de la tapa').first(), 1.3, 0.05);
  g.marca('listo');
  await g.mirar(1);
  await g.quieto(2.6);
};
