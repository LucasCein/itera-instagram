"""Arma src/conjunto/plan.json desde la voz (public/locucion/conjunto/e1..e3.wav).
e2 trae tres palabras: se separan por los silencios. Los huecos entre frases los marca la animación."""
import json, re, subprocess

TEMPO = 1.0


def segments(f):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    log = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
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


def fit(segs, n):
    while len(segs) > n:
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = gaps.index(min(gaps))
        segs[i:i + 2] = [[segs[i][0], segs[i + 1][1]]]
    return segs


base = 'public/locucion/conjunto/'
s1 = fit(segments(base + 'e1.wav'), 1)
s2 = fit(segments(base + 'e2.wav'), 3)
s3 = fit(segments(base + 'e3.wav'), 1)
items = [('d1', 'Cada área de tu negocio trabaja por su lado.', 'e1', s1[0]),
         ('d2', 'Conectamos.', 'e2', s2[0]), ('d3', 'Simplificamos.', 'e2', s2[1]), ('d4', 'Automatizamos.', 'e2', s2[2]),
         ('d5', 'Ítera. Todo funcionando en conjunto.', 'e3', s3[0])]
# momento de cada frase: d1 sobre los primeros planos; después cada etapa necesita su tiempo de animación
lines, t = [], 0.6
after = {'d1': 2.0, 'd2': 2.0, 'd3': 2.4, 'd4': 3.2}
for pid, txt, fid, (a, b) in items:
    a0, b0 = max(0, a - 0.03), b + 0.06
    d = (b0 - a0) / TEMPO
    lines.append({'id': pid, 'text': txt, 'at': round(t, 3), 'dur': round(d, 3), 'file': base + fid + '.wav', 'off': round(a0, 3), 'srcdur': round(b0 - a0, 3)})
    t += d + after.get(pid, 0)
plan = {'tempo': TEMPO, 'end': round(lines[-1]['at'] + lines[-1]['dur'] + 2.0, 2), 'lines': lines}
json.dump(plan, open('src/conjunto/plan.json', 'w'), indent=1, ensure_ascii=False)
for l in lines:
    print(l['id'], l['at'], l['dur'])
print('fin', plan['end'])
