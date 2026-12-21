"""Busca fotos libres para uso comercial en Wikimedia Commons (solo CC0, dominio público y CC BY, sin SA ni NC).

  python3 scripts/fotos/commons.py <carpeta> <id> "<búsqueda>" [n]
→ <carpeta>/candidatos/<id>/NN.jpg, hoja-<id>.jpg numerada y créditos en <carpeta>/candidatos/creditos.json.
"""
import io, json, os, re, sys, urllib.parse, urllib.request
from PIL import Image, ImageDraw

UA = {'User-Agent': 'itera-reels-collage/1.0 (contact via github.com/LucasCein/itera-instagram)'}
OK = re.compile(r'^(cc0|public domain|pd.*|cc by \d(\.\d)?( \w+)?)$', re.I)


def get(url, tries=10):
    import time
    for i in range(tries):
        try:
            b = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
            if b'too-busy' in b[:200]:
                raise RuntimeError('busy')
            return b
        except Exception as e:
            if i == tries - 1:
                raise
            time.sleep(30 + i * 20)


def main(folder, cid, q, n=12):
    base = f'{folder}/candidatos'
    d = f'{base}/{cid}'
    os.makedirs(d, exist_ok=True)
    cp = f'{base}/creditos.json'
    cred = json.load(open(cp)) if os.path.exists(cp) else {}
    if q.startswith('cat:'):
        params = {'action': 'query', 'generator': 'categorymembers', 'gcmtitle': 'Category:' + q[4:], 'gcmtype': 'file', 'gcmlimit': 60,
                  'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'format': 'json'}
    else:
        params = {'action': 'query', 'generator': 'search', 'gsrsearch': f'{q} filetype:bitmap', 'gsrnamespace': 6, 'gsrlimit': 50,
                  'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'format': 'json'}
    pages = json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)))['query']['pages']
    pages = sorted(pages.values(), key=lambda p: p.get('index', 0))
    got = []
    for p in pages:
        if len(got) >= n:
            break
        ii = p['imageinfo'][0]
        md = ii.get('extmetadata', {})
        lic = md.get('LicenseShortName', {}).get('value', '')
        if not OK.match(lic.strip()) or ii.get('width', 0) < 900 or ii.get('size', 0) > 30e6 or not ii['url'].lower().endswith(('.jpg', '.jpeg', '.png')):
            continue
        try:
            im = Image.open(io.BytesIO(get(ii['url'], 2))); im.draft('RGB', (1800, 1800)); im = im.convert('RGB'); im.thumbnail((1800, 1800))
        except Exception:
            continue
        k = f'{len(got):02d}'
        im.save(f'{d}/{k}.jpg', quality=85)
        artist = re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', '')).strip()
        cred[f'{cid}/{k}'] = {'titulo': p['title'], 'autor': artist, 'licencia': lic, 'pagina': ii['descriptionurl'], 'original': ii['url']}
        got.append(im)
    json.dump(cred, open(cp, 'w'), indent=1, ensure_ascii=False)
    if got:
        cols = 4
        sh = Image.new('RGB', (cols * 300, ((len(got) + cols - 1) // cols) * 300), 'white')
        dr = ImageDraw.Draw(sh)
        for i, im in enumerate(got):
            t = im.copy(); t.thumbnail((296, 296))
            x, y = (i % cols) * 300, (i // cols) * 300
            sh.paste(t, (x + 2, y + 2))
            dr.rectangle([x, y, x + 30, y + 20], fill='black'); dr.text((x + 6, y + 4), f'{i:02d}', fill='white')
        sh.save(f'{base}/hoja-{cid}.jpg', quality=80)
    print(cid, len(got))


if __name__ == '__main__':
    a = sys.argv[1:]
    main(a[0], a[1], a[2], int(a[3]) if len(a) > 3 else 12)
