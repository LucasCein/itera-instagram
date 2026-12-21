"""Arma src/collage/plan.json a partir de la voz (public/locucion/collage/c1..c4.wav).

Cada archivo trae varias frases: se cortan por los silencios (ffmpeg silencedetect) y se ubican en la
línea de tiempo con pausas cortas, acelerando la voz con TEMPO.
"""
import json, re, subprocess

TEMPO = 1.1
PHRASES = {
    'c1': ['¿Seguís haciendo todo a mano?'],
    'c2': ['Contestar mensajes.', 'Cambiar precios.', 'Anotar ventas.', 'Contar el stock.', 'Armar pedidos.'],
    'c3': ['Todos los días.', 'Todo el día.', '¡A mano!'],
    'c4': ['Ítera lo automatiza.', 'Automatizá lo repetitivo.', 'Enfocate en lo importante.', 'Ítera. Escribinos.'],
}
GAP_AFTER = {'p1': 0.3, 'p6': 0.25, 'p9': 0.75, 'p10': 0.35, 'p11': 0.3, 'p12': 0.35}  # el resto: 0.12
START, TAIL = 0.35, 1.6


def segments(f):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    log = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    segs, cur = [], 0.0
    for a, b in zip(st, en):
        if a - cur > 0.08:
            segs.append([cur, a])
        cur = b
    if dur - cur > 0.08:
        segs.append([cur, dur])
    return segs


lines, t, n = [], START, 0
for cid, texts in PHRASES.items():
    f = f'public/locucion/collage/{cid}.wav'
    segs = segments(f)
    while len(segs) > len(texts):  # unir los cortes más chicos
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = gaps.index(min(gaps))
        segs[i:i + 2] = [[segs[i][0], segs[i + 1][1]]]
    if len(segs) < len(texts):  # sin silencios claros: repartir por cantidad de letras
        a, b = segs[0][0], segs[-1][1]
        tot = sum(len(x) for x in texts)
        segs, c = [], a
        for x in texts:
            d = (b - a) * len(x) / tot
            segs.append([c, c + d]); c += d
    for txt, (a, b) in zip(texts, segs):
        n += 1
        pid = f'p{n}'
        a0, b0 = max(0, a - 0.03), b + 0.05
        d = (b0 - a0) / TEMPO
        lines.append({'id': pid, 'text': txt, 'at': round(t, 3), 'dur': round(d, 3), 'file': f, 'off': round(a0, 3), 'srcdur': round(b0 - a0, 3)})
        t += d + GAP_AFTER.get(pid, 0.12)
plan = {'tempo': TEMPO, 'end': round(lines[-1]['at'] + lines[-1]['dur'] + TAIL, 2), 'lines': lines}
json.dump(plan, open('src/collage/plan.json', 'w'), indent=1, ensure_ascii=False)
for l in lines:
    print(l['id'], l['at'], l['dur'], l['text'])
print('fin', plan['end'])
