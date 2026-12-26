// KHAM (khammayorista.com): se suman cuatro gorras y el precio mayorista se aplica solo. No se termina la compra.
export default async (g) => {
  const {p} = g;
  await g.abrir('https://khammayorista.com/catalogo');
  const boton = (i) => p.getByRole('button', {name: /agregar/i}).nth(i);
  await g.ir(boton(0), 0.1, 0.74);
  await g.quieto(1);
  for (let i = 0; i < 4; i++) {
    const b = boton(0);
    const y = await b.evaluate((e) => e.getBoundingClientRect().top);
    if (y > 470 || y < 300) await g.ir(b, 0.7, 0.74);
    g.marca(`gorra${i + 1}`);
    await g.tocar(b, i === 3 ? 0.8 : 0.45);
    await g.quieto(i === 3 ? 2.6 : 0.35);
  }
};
