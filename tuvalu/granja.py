# reparte: --list i = numero de parte. plan.json: {"linea":"linea","paso":1,"partes":24,"solo":[...]}
import sys,os,json,subprocess,importlib,shutil,time
T0=time.time(); LIM=155*60   # corta antes del limite de 3 h de la maquina y sube lo hecho
AQ=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQ); a=sys.argv; g=lambda k,d=None:a[a.index('--'+k)+1] if '--'+k in a else d
P=json.load(open(AQ+'/plan.json')); L=importlib.import_module(P['linea']); out=os.path.abspath(g('out')); os.makedirs(out,exist_ok=True)
CO={'t_corte':1.5,'t_b':1.,'satelite':.7,'t_mesa':.6,'c_rueda':1.1,'c_maq':1.1,'c_costa':1.,'islote':1.3,'pozo':1.3}; CARGA=18
F=[]   # (global, script, toma, local)
for f0,f1,sc,to,d,*op in L.tramos():
    op=op[0] if op else {}
    if P.get('solo') and to not in P['solo']: continue
    F+=[(f,sc,to,(f-f0+d) if not op.get('rev') else d-(f-f0),op.get('cam','')) for f in range(f0,f1) if f%P['paso']==P.get('fase',0) and f not in P.get('hechos',[])]
co=lambda x:4. if x[2]=='bomba' and 213<=x[3]<300 else CO[x[1]]
tot=sum(co(x) for x in F); n=P['partes']
for i in map(int,g('list').split(',')):
    i+=P.get('off',0)
    ac=0;M=[]
    for x in F:
        if i*tot/n<=ac<(i+1)*tot/n: M.append(x)
        ac+=co(x)
    gr={}
    for x in M: gr.setdefault((x[1],x[2],x[4]),[]).append(x)
    for (sc,to,cv),X in gr.items():
        t=f'{out}/../tmp_{sc}_{to}_{cv}'; l={x[3]:x[0] for x in X}; w,h=(int(g('w')),int(g('h')))
        for _ in range(2):
            if time.time()-T0>LIM-60: break
            try: subprocess.run([sys.executable,f'{AQ}/{sc}.py','--toma',to,'--out',t,'--w',str(w),'--h',str(h),'--samples',g('samples'),'--list',','.join(map(str,sorted(l)))],env={**os.environ,'CAMV':cv},timeout=LIM-(time.time()-T0))
            except subprocess.TimeoutExpired: print('TIEMPO',sc,to)
            if all(os.path.exists(f'{t}/{k:05d}.jpg') for k in l): break
        for k,v in l.items():
            if os.path.exists(f'{t}/{k:05d}.jpg'): shutil.move(f'{t}/{k:05d}.jpg',f'{out}/{v:05d}.jpg')
            else: print('FALTA',v,sc,to)
