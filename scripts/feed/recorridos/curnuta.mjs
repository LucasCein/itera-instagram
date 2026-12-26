// Curnuta (www.curnuta.com): elegir otra tapa y ver el cuaderno armado, por afuera y por adentro.
export default async (g) => {
  const {p} = g;
  await g.abrir('https://www.curnuta.com/index.html?producto=cuaderno-a5');
  const hoja = p.getByText('Hojas', {exact: true}).first();
  await g.ir(p.getByText('Vista de la tapa'), 0.1, 0.06);
  const arriba = await p.evaluate(() => scrollY);
  await g.quieto(1.3);
  await g.ir(p.getByText('Elegí un diseño'), 1.1);
  await g.quieto(0.4);
  g.marca('elige');
  await g.tocar(p.getByText(/^Vinilo/).first().locator('xpath=ancestor::*[self::button or self::label or self::li][1]'), 0.7);
  await g.quieto(0.4);
  await g.ir(arriba, 1.0);
  g.marca('ve');
  await g.mirar(1.5);
  await g.quieto(1.2);
  await g.tocar(hoja, 0.2);
  g.marca('abre');
  await g.mirar(1.5);
  await g.quieto(2);
};
