"""Matriz del QR de «Adentro del QR» (17/1). Es un QR de verdad: lleva a iteraconsultora.com.ar. Corrección H: aguanta casas borradas."""
import json, segno
q = segno.make('HTTPS://ITERACONSULTORA.COM.AR', error='h', micro=False, boost_error=False)
m = [''.join(str(int(c)) for c in f) for f in q.matrix]
json.dump(m, open('src/estudio/qr/matriz.json', 'w'), indent=0)
print(q.designator, len(m)); print('\n'.join(f.replace('1', '██').replace('0', '  ') for f in m))
