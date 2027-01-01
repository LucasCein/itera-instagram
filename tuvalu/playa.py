# Modelo C: la arena de Fongafale, la palmera de Tili y las ruedas. 1 unidad = 1 m
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
A=args(); s,CO=inicia(A,.15); r=random.Random(4); g=np.random.default_rng(4)
def arena(x0,x1,y0,y1,nx,ny,f):
    X,Y=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(y0,y1,ny)); n1=gf(g.standard_normal((ny,nx)),nx/26); n1/=n1.std(); n2=gf(g.standard_normal((ny,nx)),nx/120); n2/=n2.std(); n3=gf(g.standard_normal((ny,nx)),1.1); n3/=n3.std(); Z=.045*n1+.012*n2+.0022*n3; Z=f(X,Y,Z); c=lin('f7e2b6')*(1+.05*n2[...,None]+.05*n3[...,None]); return X,Y,Z,c
MAr=mat('arena',vc='c',ru=.95,bump=(60,.5,.006,.20))
hi=mat('hierro','53565e',.36,me=.9,bump=(14,.5,.006,.35)); ox=mat('oxido','a4532c',.8,me=.2,bump=(16,.9,.012,.5)); ma=mat('madera','8a5c38',.75,bump=(9,.6,.01,.3)); bro=mat('bronce','c08a42',.3,me=1,bump=(14,.3,.004,.25))
def trozos(n,f,e=(.006,.03)):   # coral molido sobre la arena
    M_=[mat('resto',h,.8,bump=(30,.6,.01,.3)) for h in('fff4e0','ecd3b8','efe0c6','dfae94','d8c9b4')]; B_=[(coral if k%3 else lambda a,_,m:cascote(a,m))(k,'rama',M_[k%5]) for k in range(10)]
    for _ in range(n):
        x,y,z=f(r); q=inst(r.choice(B_),(x,y,z),(r.random()*6,r.random()*6,r.random()*6),r.uniform(*e)*(2.2 if r.random()<.05 else 1))
def pastos(n,f,e=(.10,.3)):
    M_=[mat('pasto',h,.65) for h in('5f9a30','86b43c','3f7f2c')]; B_=[]
    for k in range(6):
        co=[];fa=[];q=random.Random(k)
        for _ in range(34):
            a=q.random()*6.28; d=V((math.cos(a),math.sin(a),0)); p=d*q.uniform(0,.25); L=q.uniform(.5,1.1); w_=V((-d.y,d.x,0))*.022; i=len(co); q1=p+d*.15*L+V((0,0,.55*L)); q2=p+d*.5*L+V((0,0,.85*L)); co+=[tuple(p-w_),tuple(p+w_),tuple(q1+w_*.9),tuple(q1-w_*.9),tuple(q2)]; fa+=[(i,i+1,i+2,i+3),(i+3,i+2,i+4)]
        o=malla('pasto',co,fa,M_[k%3],False); o.hide_render=True; B_.append(o)
    for _ in range(n): x,y,z=f(r); inst(r.choice(B_),(x,y,z),(0,0,r.random()*6.3),r.uniform(*e))
mt=mat('tronco','93745a',.92,bump=(5,.9,.02,.35)); mh=mat('hoja','3c9428',.4,bump=(3,.2,.02,.35))
def hojaseca(x,y,z,e,rz): pass
SO=sol((.70,.45,-.50),5.2,(1,.83,.60),.012); LM=cielo()
