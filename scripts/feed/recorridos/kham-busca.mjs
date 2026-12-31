// KHAM (khammayorista.com): del catálogo entero a una sola gorra, con el talle y dos palabras en el buscador. No se agrega nada al carrito.
export default async (g) => {
  const {p} = g;
  await g.abrir('https://khammayorista.com/catalogo');
  const campo = p.getByPlaceholder(/Modelo, color/);
  const escribir = async (t) => { for (const c of t) { await campo.press(c === ' ' ? 'Space' : c); await p.waitForTimeout(60); await g.quieto(0.1); } await p.waitForTimeout(1500); };
  await g.ir(p.getByText('Elegí tus gorras').first(), 0.1, 0.05);
  await g.quieto(1.4);
  g.marca('talle');
  await g.tocar(p.getByRole('button', {name: '7 1/4', exact: true}).first(), 0.3);
  await p.waitForTimeout(1500);
  g.marca('talle2');
  await g.quieto(1.2);
  await g.tocar(campo, 0.2);
  g.marca('rojo');
  await escribir('rojo');
  g.marca('rojo2');
  await g.quieto(1.1);
  g.marca('chicago');
  await escribir(' chicago');
  g.marca('una');
  await g.quieto(0.7);
  await campo.blur();
  await p.evaluate(() => { document.getElementById('dedo').style.opacity = 0; });
  await g.ir(p.getByText(/1 gorra para/).first(), 0.8, 0.06);
  g.marca('ficha');
  await g.quieto(2.4);
};
