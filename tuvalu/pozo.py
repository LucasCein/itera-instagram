# Short 3: caida en primera persona por el pozo. vertical. tomas: cae (0-38.4) / sube (48.4-57.5)
from base import *
A=args(); s,CO=inicia(A,.45); r=random.Random(21); T0=A['toma'] or 'cae'; DUR=dict(cae=38.6,sube=9.3)[T0]; E_=.33
NT,ZT=170,-212; zr=np.r_[np.linspace(.0,-10,500)[:-1],np.linspace(-10,ZT,3900)]; NZ=len(zr); th=np.linspace(0,math.tau,NT,endpoint=False)
if T0=='cae': 
    pass
def rt(sz,st,k): a=gf(np.random.default_rng(k).standard_normal((NZ,NT)),(sz,st),mode=('reflect','wrap')); return a/a.std()
n1,n2,n3,n5=rt(26,9,1),rt(8,5,2),rt(2.2,2.2,3),rt(5,60,5); R=1.25+.16*n1+.09*n2+.035*n3-.13*np.tanh(n5*1.2); TH,ZZ=np.meshgrid(th,zr); bs=(-ZZ/E_)>603+3.5*n1; R=np.where(bs,1.25+.17*np.abs(rt(3,3,8))-.12*np.abs(rt(9,4,9)),R); R=np.where(-ZZ/E_<2,1.2+.05*n3,R); kl=np.clip(1+ZZ/.3,0,1)**2; R=R+.72*kl; ZZ0=ZZ; ZZ=ZZ+.24*np.sin(np.pi*np.clip(kl,0,1)**.8)-.12*kl
c_=lambda h:lin(h)[None,None]; pr=np.clip(-ZZ/120,0,1)[...,None]; b=.5+.5*np.tanh(n5*1.4)[...,None]; col=(c_('ffeecb')*(1-b)+c_('f0b27e')*b)*(1-pr)+(c_('efd8c4')*(1-b)+c_('c08a90')*b)*pr; m=np.clip(n2-.7,0,1)[...,None]; col=col*(1-m*.6)+c_('c9785c')*m*.6; ar=np.clip((ZZ0+1.6)/1.3,0,1)[...,None]; col=col*(1-ar)+c_('fae0a6')*ar; hb=c_('54465a')*(1+.35*n3[...,None])+c_('7a3a28')*np.clip(n1-.3,0,1)[...,None]*.5; col=np.where(bs[...,None],np.maximum(hb,0),col)
I=np.arange(NZ*NT).reshape(NZ,NT); F=np.stack([I[:-1],np.roll(I,-1,1)[:-1],np.roll(I,-1,1)[1:],I[1:]],-1).reshape(-1,4); MP=mat('pared',vc='c',ru=.82,bump=(5,.8,.05,.25)); poroso(MP,5.); bpy.ops.mesh.primitive_circle_add(vertices=48,radius=3,fill_type='NGON',location=(0,0,ZT+.5)); bpy.context.object.data.materials.append(mat('fin','050308',1)); malla('pozo',np.stack([R*np.cos(TH),R*np.sin(TH),ZZ],-1),F,MP,True,np.maximum(col,0))
def rad(z,a): i=int(np.argmin(abs(zr-z))); return float(R[i,int(a/math.tau*NT)%NT])
# playa arriba
n=420; X,Y=np.meshgrid(np.sign(np.linspace(-1,1,n))*np.abs(np.linspace(-1,1,n))**1.8*40,np.sign(np.linspace(-1,1,n))*np.abs(np.linspace(-1,1,n))**1.8*40); q=np.hypot(X,Y); g=np.random.default_rng(3); from scipy.ndimage import map_coordinates as mc_; _im=g.standard_normal((1024,1024)); _sm=lambda sg,esc:(lambda a:mc_(a/a.std(),[(Y*esc)%1024,(X*esc)%1024],order=1,mode='grid-wrap'))(gf(_im,sg,mode='wrap')); k1=_sm(9,12); k2=_sm(2.5,30)+.6*_sm(7,20); Z=.06*k1+.022*k2+.22*np.exp(-((q-1.75)/.35)**2)-.04; Z=np.where(q<1.32,-.10,Z)-.35*np.clip((1.62-q)/.25,0,1); f=rej(n,n)[:,::-1]; ok=(q.ravel()[f]>1.42).all(1); malla('playa',np.stack([X,Y,Z],-1),f[ok],mat('arena',vc='c',ru=.95,bump=(18,.5,.02,.2)),True,lin('f7d592')*(1+.05*k2[...,None]))
mt=mat('tronco','93745a',.92,bump=(5,.9,.02,.35)); mh=mat('hoja','3c9428',.4,bump=(3,.2,.02,.35)); PL=[palma(random.Random(k),h,mt,mh) for k,h in enumerate((7,8.5))]
for a,d,e in((.4,4.6,.8),(1.7,4.9,.9),(5.3,4.9,.8),(1.0,5.5,1),(4.8,5.9,1),(2.3,6,1)): inst(PL[r.randrange(2)],(d*math.cos(a),d*math.sin(a),-.1),(-.22*math.sin(a),.22*math.cos(a),r.random()*6) if 0 else (.20*math.sin(a),-.20*math.cos(a),r.random()*6),e)
CA_=[cascote(880+k,mat('pied',h,.85,bump=(8,.7,.04,.2))) for k,h in enumerate(('efe0c4','c9a98a','8f7f74','f4ead8','d98f6a'))]
for k in range(170): a=r.random()*6.283; d=1.75+5.5*r.random()**.8; i_=np.argmin(np.abs(X[0]-d*math.cos(a))); j_=np.argmin(np.abs(Y[:,0]-d*math.sin(a))); inst(r.choice(CA_),(d*math.cos(a),d*math.sin(a),float(Z[j_,i_])+.01),(r.random()*6,r.random()*6,r.random()*6),r.uniform(.02,.085))
for a,d,e in((3.95,4.3,.62),(3.2,5.2,.7)): inst(PL[0],(d*math.cos(a),d*math.sin(a),-.1),(.12*math.sin(a),-.12*math.cos(a),a*3),e)
# fosiles que sobresalen
FO=['efe2c8','d9bfa0','cfae98','e6d3bd','dcc7b4']; MF=[mat('fosil',h,.85,bump=(9,.9,.10,.22)) for h in FO]; VI=[mat('vivo',h,.6,bump=(9,.6,.08,.22)) for h in('ff7f6a','ffb35c','e86a92','7fd0b8','c58be0')]; BF=[coral(k,'cerebro',MF[k%5]) for k in range(5)]+[coral(40+k,'rama',MF[k%5]) for k in range(9)]; BV=[coral(70+k,'rama' if k%3 else 'cerebro',VI[k%5]) for k in range(8)]
for k in range(3600):
    d=2+r.random()**1.15*586; z=-d*E_; a=r.random()*math.tau; rr=rad(z,a); e=r.choice((.06,.09,.13,.2,.3))*r.uniform(.8,1.3); o=BV if d<45 and r.random()<.5 else BF; inst(r.choice(o),((rr+e*.25)*math.cos(a),(rr+e*.25)*math.sin(a),z),(0,-math.pi/2+r.uniform(-.5,.5),a) ,e)
# marcas: numeros de bronce contra la pared, mirando hacia arriba
FU=os.path.dirname(os.path.abspath(__file__))+'/fu/InterDisplay-Black.otf'; mm=mat('marca','ffdf9a',.35,'ffb040',1.1); MK={}
for d_ in(10,30,100,200,340,400,500,600):
    t=D.curves.new('t','FONT'); t.body=f'{d_} m'; t.size=.40; t.extrude=.05; t.bevel_depth=.012; t.align_x='CENTER'; t.align_y='CENTER'; t.font=D.fonts.load(FU,check_existing=True); o=D.objects.new('t',t); s.collection.objects.link(o); o.location=(0,-.55,-(d_+3)*E_); t.materials.append(mm); MK[d_]=o; a=np.linspace(0,math.tau,61); tubo('aro',[(1.12*math.cos(x),1.12*math.sin(x),-(d_+3)*E_-.02) for x in a],.022,mm,8)
hi=mat('hierro','4a4d55',.35,me=.9,bump=(14,.4,.01,.35)); ox=mat('oxido','b4562a',.7,me=.3,bump=(18,.7,.02,.4)); dia=mat('dia','eaf6ff',.05,'9fdcff',1.8)
# 30 m: el caño trabado de 1896; 340: la punta gastada
tubo('ca1',[(.55,.55,-30*E_-7),(.55,.5,-30*E_-4),(.5,.5,-30*E_-2.)],.10,ox,16); q=rueda(.34,16,.3,ox,gast=.5); q.location=(-.45,.45,-30*E_-1.2); q.rotation_euler=(.5,.3,0)
tubo('ca2',[(-.5,.45,-340*E_-1.5),(-.48,.45,-340*E_+2),(-.45,.45,-340*E_+6)],.09,hi,16); q=rueda(.24,9,.9,mat('punta','c98a4a',.32,'ff4a00',.5,me=.9),rayos=0); q.location=(-.5,.45,-340*E_-1.6)
DI=[(inst(cascote(400+k%5,dia),(0,0,-900),(0,0,0),.045),r.uniform(-.8,.8),r.uniform(-.8,.8),r.uniform(-4,5),r.random()*6) for k in range(36)]
PO=[(inst(cascote(300+k%5,MF[k%5]),(0,0,-900)),r.uniform(-1,1),r.uniform(-1,1),r.random(),r.uniform(.008,.035)) for k in range(150)]   # polvo que cae con uno
SO=sol((.28,.20,-.93),5.8,(1,.90,.72)); LM=cielo(); LA=punto((0,0,0),60,(1,.80,.55),.15); LB=punto((0,0,0),60,(1,.62,.35),.3)
if T0=='cae':
    P=[(0,-4.2),(.9,-2.2),(2.2,2.),(4.0,5.5),(6.3,10.5),(8.9,29),(10.5,33),(13.3,99),(15.8,135),(19,185),(21.6,235),(23.7,337),(26.2,345),(30.9,357),(31.8,402),(32.6,500),(33.6,597),(35.2,606),(38.6,622)]
    prof=lambda t:float(claves(P,t)[0])
    def cam(t): d=prof(t); z=-d*E_; w=.16*S(t/3); return (w*math.sin(t*.7),w*math.cos(t*.53)+.10,z+1.1,.25*math.sin(t*.45),.25*math.sin(t*.6+1),z-3.2)
else:
    P=[(0,610),(1.3,606),(3.6,560),(6.9,90),(8.3,8),(9.3,-4.2)]; prof=lambda t:float(claves(P,t)[0])
    def cam(t):
        z=-prof(t)*E_; k=S((t-.0)/1.2)*(1-S((t-8.0)/1.2)); an=-math.pi/2+math.pi*k; w=.12*(1-S((t-8)/1)); return (w*math.sin(t*.7),.10+w*math.cos(t*.5),z+1.1,w*math.sin(t*.7)+.05,.10+4.3*math.cos(an)*1.0,z+1.1+4.3*math.sin(an))
K=[(i/12,*cam(i/12),17,(.35*math.sin(i/12*.33) if T0=='cae' else 0)) for i in range(int(DUR*12)+2)]
if T0=='cae':
    K=[(k[0],*k[1:7],17-2*S((k[0]-31)/1),k[8]) for k in K]
# camara propia, sin vuelcos: cuaternion directo
ca=CO.data; ca.dof.use_dof=False; qa=None
for fr in range(-1,int(DUR*24)+2):
    t=max(0,fr/24); x=cam(t); a,b_=V(x[:3]),V(x[3:]); d=(b_-a).normalized(); up=V((0,1,0)) if T0=='cae' else V((0,math.sin(-0) ,0))
    if T0=='sube': kk=S(t/1.2)*(1-S((t-8.0)/1.2)); an=-math.pi/2+math.pi*kk; up=V((0,-math.sin(an),math.cos(an)))
    ri=d.cross(up).normalized(); u2=ri.cross(d); from_=__import__('mathutils').Matrix((ri,u2,-d)).transposed(); qq=from_.to_quaternion()@Q((0,0,1),.30*math.sin(t*.37)*(1 if T0=='cae' else 0)*S(t/2)); 
    if qa and qa.dot(qq)<0: qq.negate()
    qa=qq; vel=abs(prof(t+.05)-prof(t-.05))*10; sac=min(.012,vel*.00006); CO.location=a+V((sac*math.sin(t*61),sac*math.sin(t*53),0)); CO.rotation_quaternion=qq; ca.lens=17; CO.keyframe_insert('location',frame=fr); CO.keyframe_insert('rotation_quaternion',frame=fr)
bruma('0a1a3a',9,46,.96,.16,('marca','dia','luzarriba'))
bpy.ops.mesh.primitive_circle_add(vertices=64,radius=1,fill_type='NGON'); DL=bpy.context.object; DL.data.materials.append(mat('luzarriba','dff4ff',1,'cfeeff',7)); LU=punto((0,0,0),0,(.75,.92,1),.5)
def an(t):
    d=prof(t); z=-d*E_; L=1-S(d/70); SO.data.energy=5.8*L+.0; LM.inputs[3].default_value=.34*L+.01; LA.location=(.3,-.3,z+.7); LA.data.energy=(10+38*(1-L))*(1+.1*noise.noise((t*5,0,0))); LB.location=(0,0,z-3.5); LB.data.energy=70*(1-L)+ (120*S((d-590)/12) if d>580 else 0)
    LB.data.color=(1,.62,.35) if d<590 else (1,.36,.14)
    for k,o in MK.items():
        rz=CO.rotation_quaternion.to_euler().z; o.rotation_euler=(0,0,rz); o.location.x=.55*math.sin(rz)+.6*CO.location.x; o.location.y=-.55*math.cos(rz)+.6*CO.location.y; o.hide_render=T0=='sube' or -(k+3)*E_>z-.15
    DL.hide_render=T0=='cae' or d<22
    if T0=='sube': DL.location=(0,0,z+13); DL.scale=(.10+.95*S((420-d)/400)**2,)*2+(1,); LU.location=(0,0,z+9); LU.data.energy=60+500*S((450-d)/430)
    for o,x,y,dz,f in DI: o.location=(x,y,-340*E_+dz+.12*math.sin(t*1.3+f)); o.rotation_euler=(t*1.5+f,t,f)
    for o,x,y,f,e in PO: u=(f+t*.16)%1; o.location=(x,y,z-5+6*u) if T0=='cae' else (x,y,z+1.6+7*(1-u)); o.scale=(e,)*3; o.rotation_euler=(t*3+f*9,t*2,f*6)
A['N']=int(DUR*24); rinde(A,an)
