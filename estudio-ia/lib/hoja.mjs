// Hoja de pedido: una página con cada prompt listo para copiar y las referencias listas para arrastrar
// a Gemini. Es el único paso manual del flujo (ver LEEME.md, "Por qué no es 100 % automático").
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {leer, RAIZ_REPO} from './biblioteca.mjs';
import {FORMATOS} from './direccion.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

async function miniatura(ref) {
  const p = path.resolve(RAIZ_REPO, ref);
  const buf = await sharp(p).resize({width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true}).png().toBuffer();
  return `data:image/png;base64,${buf.toString('base64')}`;
}

export async function armarHoja(idPedido) {
  const b = leer();
  const pedido = b.pedidos[idPedido];
  if (!pedido) throw new Error(`No existe el pedido ${idPedido}`);
  const items = pedido.items.map((k) => b.recursos[k]).filter((r) => r && r.estado === 'pendiente');
  const tarjetas = [];
  let n = 0;
  for (const r of items) {
    n++;
    const refs = [];
    for (const [i, ref] of r.refs.entries()) {
      refs.push(`<figure><img src="${await miniatura(ref)}" alt="referencia ${i + 1}" draggable="true">`
        + `<figcaption>Referencia ${i + 1}</figcaption><button class="sec" onclick="copiarImg(this)">Copiar imagen</button></figure>`);
    }
    tarjetas.push(`
<article>
  <header><span class="num">${n}</span><h2>${esc(r.nombre)}</h2>
    <span class="tag">${esc(r.formato)} · ${FORMATOS[r.formato]?.w ?? ''}×${FORMATOS[r.formato]?.h ?? ''}</span>
    ${r.capa ? `<span class="tag capa">capa suelta (fondo ${esc(r.capa)})</span>` : ''}
    ${r.correccion ? '<span class="tag corr">corrección</span>' : ''}
  </header>
  ${r.correccion ? `<p class="nota">Si seguís en el mismo chat donde salió esta imagen, alcanza con pegar el texto. Si es un chat nuevo, adjuntá la referencia 1 (la versión anterior).</p>` : ''}
  ${refs.length ? `<div class="refs">${refs.join('')}</div>` : ''}
  <textarea readonly rows="6">${esc(r.prompt)}</textarea>
  <button onclick="copiar(this)">Copiar prompt</button>
</article>`);
  }
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pedido de imágenes · ${esc(idPedido)}</title>
<meta name="claude:search" content="Hoja de pedido de imágenes para generar con Gemini (Nano Banana). Cada tarjeta trae un prompt listo para copiar y, si hace falta, imágenes de referencia para pegar. Fondo lavanda con tarjetas blancas y botones violeta.">
<style>
  :root{--v:#663ADA;--p:#382078;--l:#F4F0FC;--t:#15102B;color-scheme:light}
  *{box-sizing:border-box} body{margin:0;font:16px/1.5 system-ui,-apple-system,"DM Sans",sans-serif;background:var(--l);color:var(--t)}
  main{max-width:860px;margin:0 auto;padding:32px 20px 80px}
  h1{font-size:28px;margin:0 0 4px;color:var(--p)} .sub{margin:0 0 24px;color:#5b5373}
  ol.pasos{background:#fff;border-radius:14px;padding:18px 18px 18px 38px;margin:0 0 28px;border:1px solid #e3dcf5}
  ol.pasos li{margin:4px 0}
  article{background:#fff;border-radius:16px;padding:20px;margin:0 0 18px;border:1px solid #e3dcf5}
  article header{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}
  .num{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--v);color:#fff;font-weight:700}
  h2{font-size:18px;margin:0 8px 0 0}
  .tag{font-size:12px;padding:3px 9px;border-radius:99px;background:var(--l);color:var(--p)}
  .tag.capa{background:#e6f7ec;color:#0a6b33} .tag.corr{background:#fff1e0;color:#8a4b00}
  textarea{width:100%;font:14px/1.45 ui-monospace,Menlo,monospace;border:1px solid #d9d0f2;border-radius:10px;padding:10px;resize:vertical;background:#faf8ff}
  button{margin-top:8px;background:var(--v);color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:600;cursor:pointer}
  button.ok{background:#0a8a45} button.sec{background:#fff;color:var(--v);border:1px solid var(--v);padding:6px 12px;font-size:13px}
  .refs{display:flex;gap:12px;flex-wrap:wrap;margin:0 0 10px} figure{margin:0;width:180px}
  figure img{width:180px;border-radius:10px;border:1px solid #e3dcf5;cursor:grab} figcaption{font-size:12px;color:#5b5373}
  .nota{font-size:14px;background:#fff8ef;border-radius:10px;padding:8px 12px;margin:0 0 10px}
</style></head><body><main>
<h1>Pedido de imágenes para Gemini</h1>
<p class="sub">${esc(idPedido)} · ${items.length} imagen${items.length === 1 ? '' : 'es'}</p>
<ol class="pasos">
  <li>Abrí <b>gemini.google.com</b> en el Chrome de tu laptop (con tu cuenta de Google AI Pro) y elegí la herramienta <b>Crear imágenes</b> 🍌.</li>
  <li>Para cada tarjeta, en orden: <b>Copiar prompt</b> y pegalo en Gemini. Si la tarjeta trae referencias, tocá <b>Copiar imagen</b> y pegala (Ctrl+V) en el mismo mensaje. Enviá.</li>
  <li>Cuando salga, descargala en tamaño completo (botón de descarga de la imagen).</li>
  <li>Al terminar, arrastrá todas las descargas al hilo de Claude, en el mismo orden, y escribí «listo». Del resto me ocupo yo.</li>
</ol>
${tarjetas.join('\n') || '<p>No hay imágenes pendientes en este pedido: todo se reutilizó de la biblioteca.</p>'}
</main>
<script>
async function copiarImg(btn){
  const img = btn.parentElement.querySelector('img');
  try {
    const blob = await (await fetch(img.src)).blob();
    await navigator.clipboard.write([new ClipboardItem({[blob.type]: blob})]);
    btn.textContent = 'Copiada ✓';
  } catch (e) { btn.textContent = 'Clic derecho → Copiar imagen'; }
}
function copiar(btn){
  const ta = btn.previousElementSibling;
  const hecho = () => { btn.textContent = 'Copiado ✓'; btn.classList.add('ok'); setTimeout(()=>{btn.textContent='Copiar prompt';btn.classList.remove('ok')},1800); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(ta.value).then(hecho, () => { ta.select(); document.execCommand('copy'); hecho(); });
  else { ta.select(); document.execCommand('copy'); hecho(); }
}
</script></body></html>`;
}

export async function escribirHoja(idPedido, destino) {
  const html = await armarHoja(idPedido);
  fs.mkdirSync(path.dirname(destino), {recursive: true});
  fs.writeFileSync(destino, html);
  return destino;
}
