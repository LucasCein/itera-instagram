# reparte: --list i = numero de parte. plan.json: {"linea":"linea","paso":1,"partes":24,"solo":[...]}
import sys,os,json,subprocess,importlib,shutil
AQ=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQ); a=sys.argv; g=lambda k,d=None:a[a.index('--'+k)+1] if '--'+k in a else d
P=json.load(open(AQ+'/plan.json')); L=importlib.import_module(P['linea']); out=os.path.abspath(g('out')); os.makedirs(out,exist_ok=True)
CO={'t_corte':1.5,'t_b':1.,'satelite':.7,'t_mesa':.6,'c_rueda':1.1,'c_maq':1.1,'c_costa':1.,'islote':1.3}; CARGA=18
F=[]   # (global, script, toma, local)
for f0,f1,sc,to,d in L.tramos():
    if P.get('solo') and to not in P['solo']: continue
    F+=[(f,sc,to,f-f0+d) for f in range(f0,f1) if f%P['paso']==P.get('fase',0) and f not in P.get('hechos',[])]
tot=sum(CO[x[1]] for x in F); n=P['partes']
for i in map(int,g('list').split(',')):
    ac=0;M=[]
    for x in F:
        if i*tot/n<=ac<(i+1)*tot/n: M.append(x)
        ac+=CO[x[1]]
    gr={}
    for x in M: gr.setdefault((x[1],x[2]),[]).append(x)
    for (sc,to),X in gr.items():
        t=f'{out}/../tmp_{sc}_{to}'; l={x[3]:x[0] for x in X}; w,h=(int(g('w')),int(g('h')))
        for _ in range(2):
            subprocess.run([sys.executable,f'{AQ}/{sc}.py','--toma',to,'--out',t,'--w',str(w),'--h',str(h),'--samples',g('samples'),'--list',','.join(map(str,sorted(l)))])
            if all(os.path.exists(f'{t}/{k:05d}.jpg') for k in l): break
        for k,v in l.items():
            if os.path.exists(f'{t}/{k:05d}.jpg'): shutil.move(f'{t}/{k:05d}.jpg',f'{out}/{v:05d}.jpg')
            else: print('FALTA',v,sc,to)
