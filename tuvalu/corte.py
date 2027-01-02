# El corte de la isla a escala real: 1 unidad = 10 m. Arriba la isla de Fongafale, abajo arrecife hasta -600 m y el volcan
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
A=args(); s,CO=inicia(A,.25); r=random.Random(7); g=np.random.default_rng(7)
ZV=-60.
def ruido2(h,w,sg,k): 
    a=gf(np.random.default_rng(k).standard_normal((h,w)),sg,mode='reflect'); return a/a.std()
# perfil de la superficie (x en unidades): laguna a la izquierda, mar abierto a la derecha
XS=np.array([-95,-60,-34,-22,-15,-12.5,-11,-8,0,6,9,10.5,12,17,19.5,21,23,27,34,46,70,95]); ZS=np.array([-3.6,-3.4,-3.,-2.,-.5,-.02,.22,.30,.26,.34,.52,.28,-.05,-.10,-.14,-.9,-4.2,-10,-22,-40,-66,-88])
top=lambda x:np.interp(x,XS,ZS)
# --- pared del corte
W,H=1500,1150; X=np.linspace(-42,48,W); ZZ=np.r_[np.linspace(.9,-4,140)[:-1],np.linspace(-4,-78,H-139)]; xx,zz=np.meshgrid(X,ZZ); H=len(ZZ)
n1,n2,n3,n4=ruido2(H,W,42,1),ruido2(H,W,13,2),ruido2(H,W,4,3),ruido2(H,W,1.0,4); n5=ruido2(H,W,(3,70),5)
T=top(xx); roca=zz<=T; volc=ZV+3.2*n1+1.2*n2-.018*(xx-4)**2; esv=zz<volc
estr=.30*n5+.24*n2+.13*n3+.05*n4; cue=np.clip((ruido2(H,W,(7,13),9)-1.55)/.5,0,1)*(zz<-.8)*(~esv)   # cuevas llenas de arena
yy=-.55*estr+1.1*cue-.25*n1; yy=np.where(esv,-.75*np.abs(n2)**.8*np.sign(n2)-.30*n3-.09*n4+.3,yy); yy=yy*np.clip((T-zz)/.55,0,1)**.7+.02
tx0=.62   # x del pozo
_w=np.exp(-((xx-tx0)/.62)**4); yy=yy*(1-_w)+np.maximum(yy,-.22)*_w
d=np.abs(xx-tx0); 
c_=lambda h:lin(h)[None,None]
pr=np.clip(-zz/60,0,1)[...,None]; cam=.5+.5*np.tanh(n5*1.3)[...,None]
col=(c_('fff0cf')*(1-cam)+c_('f2b98a')*cam)*(1-pr)+(c_('e9d6c6')*(1-cam)+c_('b98fa0')*cam)*pr
man=np.clip((n2-.7)/.9,0,1)[...,None]; col=col*(1-man*.35)+c_('d98a72')*man*.35; man=np.clip((-n2-.9)/.9,0,1)[...,None]; col=col*(1-man*.35)+c_('8f8f86')*man*.35
col=col*(1-.75*cue[...,None])+c_('ffe3a0')*.75*cue[...,None]; are=np.clip((zz+1.1+.3*n3)/.5,0,1)[...,None]; col=col*(1-are)+c_('ffeec4')*are
bas=c_('17151c')*(1+.5*n3[...,None])+c_('3a2a35')*np.clip(n2,0,2)[...,None]*.35; rj=np.clip(1-np.abs(ruido2(H,W,9,12))*16,0,1)[...,None]; col=np.where(esv[...,None],np.maximum(bas,0),col)
F=rej(H,W); ok=np.ones(len(F),bool); MP=mat('pared',vc='c',ru=.82,bump=(2.6,.75,.10,.30)); 
poroso(MP)
PA=malla('pared',np.stack([xx,yy,np.minimum(zz,T)],-1),F[ok][:,::-1],MP,True,col)
# --- superficie hacia atras
w2,h2=700,260; x2=np.linspace(-95,95,w2); y2=np.linspace(0,1,h2)**1.8*150; X2,Y2=np.meshgrid(x2,y2); m1,m2,m3=ruido2(h2,w2,16,21),ruido2(h2,w2,4,22),ruido2(h2,w2,1.3,23); cur=.0016*Y2**2*np.sign(1)+2.2*np.sin(Y2*.045); XX=X2+cur
Z2=top(X2)+np.where((X2>-12)&(X2<11.5),.07*m2+.025*m3,.35*m1+.14*m2)*np.clip(1-(X2>18)*0,0,1); pl=(X2>11.5)&(X2<20); Z2=np.where(pl,top(X2)+.03*m2,Z2); rb=np.clip(Y2/.5,0,1); Z2=top(X2)*(1-rb)+Z2*rb; XX=X2+cur*rb
a=Z2; dp=np.clip(-a/3.4,0,1)[...,None]; c2=np.where(a[...,None]>.0,c_('fff0c9'),c_('f3e3b0')*(1-dp)+c_('3e9aa6')*dp); ver=np.clip((a-.16)/.1,0,1)*np.clip(.6+.6*m2,0,1); c2=c2*(1-.82*ver[...,None])+c_('4f9a22')*.82*ver[...,None]; mc=(np.clip(m2-.6,0,1)*(a<-.3))[...,None]; c2=c2*(1-mc)+c_('b8664f')*mc
SU=malla('suelo',np.stack([XX,Y2+.0,Z2],-1),rej(h2,w2),mat('arena',vc='c',ru=.9,bump=(5,.5,.05,.12)),True,c2)
# --- agua: superficie y cara del corte
MA=mat('agua',vc='c',ru=.07,bump=(1.15,.28,.10)); b=MA.node_tree.nodes['Principled BSDF']; b.inputs['IOR'].default_value=1.33
OL=[n for n in MA.node_tree.nodes if n.type=='TEX_NOISE'][0]; OL.noise_dimensions='4D'; OL.inputs['Detail'].default_value=4
pf=np.clip(-top(X2)/9,0,1)[...,None]; ca=c_('3ff0d6')*(1-pf**.45)+c_('0a46b4')*pf**.45; esp=np.clip(1-np.abs(X2-20.2-.5*m1)/.9,0,1)*np.clip(.55+.5*m3,0,1)+np.clip(1-np.abs(X2+12.4)/.25,0,1)*.6; ca=ca*(1-esp[...,None])+esp[...,None]
aq=MA.node_tree; al=np.clip(.30+pf[...,0]*.68+esp,0,1); me=malla('agua',np.stack([XX,Y2+.0,np.zeros_like(XX)],-1),rej(h2,w2),MA,True,ca); at=me.data.attributes.new('al','FLOAT','POINT'); at.data.foreach_set('value',al.astype('f4').ravel()); an=aq.nodes.new('ShaderNodeAttribute'); an.attribute_name='al'; aq.links.new(an.outputs['Fac'],b.inputs['Alpha'])
def cara(x0,x1,n):
    xs=np.linspace(x0,x1,n); k=60; v=np.linspace(0,1,k)[:,None]; zt=np.maximum(top(xs),-78); Z=v*zt[None]; X_=np.broadcast_to(xs,(k,n)); p=np.clip(-Z/42,0,1)[...,None]; c=c_('35e6de')*(1-p)**2+c_('0d6fd0')*2*p*(1-p)+c_('04123f')*p**2
    m=mat('cara',vc='c',ru=.05); b=m.node_tree.nodes['Principled BSDF']; v_=[q for q in m.node_tree.nodes if q.type=='VERTEX_COLOR'][0]; m.node_tree.links.new(v_.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55; b.inputs['Alpha'].default_value=.50; return malla('cara',np.stack([X_,np.full_like(Z,-.02),Z],-1),rej(k,n)[:,::-1],m,True,c)
CA=[cara(11.9,95,160),cara(-95,-12.4,120)]
# fondo de agua profunda detras
fo=malla('fondo',[(-400,160,-120),(400,160,-120),(400,160,0),(-400,160,0)],[[0,1,2,3]],mat('fondoagua','083c86',1,'0a4fb0',.5))
# --- corales incrustados en la pared
CC=['ff7f6a','ffb35c','f7e2b8','e86a92','7fd0b8','fff3dc','c58be0']; MC=[mat('cor',h,.65,bump=(9,.6,.08,.22)) for h in CC]
BK=[coral(k,'cerebro',MC[k%7]) for k in range(7)]+[coral(20+k,'rama',MC[(k*3+1)%7]) for k in range(7)]
FO=['efe2c8','d9bfa0','cfae98','e6d3bd','bfa294','dcc7b4','c9b6a8']; MF=[mat('fosil',h,.85,bump=(9,.9,.10,.22)) for h in FO]; BF=[coral(k,'cerebro',MF[k%7]) for k in range(7)]+[coral(40+k,'rama',MF[(k*3+1)%7]) for k in range(11)]
def enpared(x,z): i=min(max(int(np.searchsorted(-ZZ,-z)),0),H-1); j=min(max(int((x+42)/90*(W-1)),0),W-1); return yy[i,j],roca[i,j],esv[i,j]
k=0
while k<7500:
    u=r.random(); x=r.gauss(tx0,6) if u<.62 else r.uniform(-40,40); z=-r.random()**.9*62
    y,ro,ev=enpared(x,z)
    if not ro or ev or z>top(x)-.35: continue
    e=r.choice((.07,.09,.12,.16,.22,.30))*r.uniform(.8,1.3)
    if abs(x-tx0)<.34+e: continue
    viva=z>-3.2 and (x>11.5 or x<-13) and r.random()<.6; q=inst(r.choice(BK if viva else BF),(x,y+e*(.25 if viva else .55),z),(-r.uniform(.3,1.5),r.uniform(-.7,.7),r.random()*6.3),e); k+=1
for _ in range(900):   # jardin vivo en el borde del mar y la laguna
    x=r.choice((r.uniform(19.4,24),r.uniform(-30,-14))); y=r.random()**2*26; inst(r.choice(BK),(x+.0016*y*y+2.2*math.sin(y*.045),y+.1,float(top(x))+.02),(0,0,r.random()*6),r.uniform(.10,.34))
# --- isla
mt=mat('tronco','8a6a4a',.9,bump=(14,.5,.05,.2)); mh=mat('hoja','3f9a2e',.45,bump=(3,.2,.02,.35)); PL=[palma(r,h,mt,mh) for h in(7.5,9.5,11,8.3,6.)]; MCo=[mat('mata',h,.7,bump=(5,.9,.3,.4)) for h in('2f8f3a','5aa83a','1f7440')]; CP=[copa(k,MCo[k%3]) for k in range(6)]
def sup(x,y): return float(top(x))
for _ in range(1500):
    y=.35+r.random()**1.7*120; x=r.uniform(-10.6,10.2)
    if y<7 and -4.5<x<5.2: continue
    X0=x+.0016*y*y+2.2*math.sin(y*.045); inst(r.choice(PL),(X0,y,sup(x,y)-.03),(r.uniform(-.1,.1),r.uniform(-.1,.1),r.random()*6.3),r.uniform(.12,.19))
for _ in range(2600):
    y=.3+r.random()**1.7*120; x=r.uniform(-10.6,10.6)
    if y<7.5 and -5<x<5.6: continue
    X0=x+.0016*y*y+2.2*math.sin(y*.045); e=r.uniform(.10,.36); inst(r.choice(CP),(X0,y,sup(x,y)-.06),(0,0,r.random()*6.3),(e,e,e*r.uniform(.7,1.2)))

def mata_(k,m,n=26):
    g_=random.Random(k); co=[];fa=[]
    for _ in range(n):
        a=g_.random()*6.28; d=V((math.cos(a),math.sin(a),0)); p=d*g_.uniform(0,.35); L=g_.uniform(.5,1.1); w=V((-d.y,d.x,0))*.045; i=len(co); q1=p+d*.18*L+V((0,0,.6*L)); q2=p+d*.5*L+V((0,0,.95*L)); co+=[tuple(p-w),tuple(p+w),tuple(q1+w*.8),tuple(q1-w*.8),tuple(q2)]; fa+=[(i,i+1,i+2,i+3),(i+3,i+2,i+4)]
    o=malla('pasto',co,fa,m,False); o.hide_render=True; return o
MPa=[mat('pasto',h,.7) for h in('6fa83a','8fbb4a','4f8f34','b8a860')]; PS=[mata_(k,MPa[k%4]) for k in range(8)]
for _ in range(5200):
    y=.05+r.random()**2.2*26; x=r.uniform(-10.4,10.4); X0=x+.0016*y*y+2.2*math.sin(y*.045)
    if abs(X0-.9)<1.2 and y<2.4: continue
    if noise.noise((x*.5,y*.5,0))<-.05: continue
    inst(r.choice(PS),(X0,y,sup(x,y)-.01),(0,0,r.random()*6.3),r.uniform(.05,.14))
pj=mat('paja','caa25a',.9,bump=(22,.9,.06,.3)); ma=mat('madera','7d5636',.8,bump=(12,.5,.03,.25)); bl=mat('cal','fff6e6',.8,bump=(10,.3,.02,.06)); hi=mat('hierro','3a3d45',.38,me=.85,bump=(16,.25,.02,.3)); ht=mat('oxido','b4562a',.7,me=.3,bump=(18,.5,.03,.4))
def choza(x,y,w=.62,l=.9,h=.34,rz=0,m=pj):
    b_=sup(x,y); c=caja('c',(x,y,b_+h/2),(w*.86,l*.9,h),m if m is bl else ma,0,rz); co=[(-w/2,-l/2,h*.8),(w/2,-l/2,h*.8),(w/2,l/2,h*.8),(-w/2,l/2,h*.8),(0,-l/2*.8,h*2.1),(0,l/2*.8,h*2.1)]; o=malla('techo',co,[(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)],pj,False); o.location=(x,y,b_); o.rotation_euler[2]=rz; o.modifiers.new('s','SOLIDIFY').thickness=.05
for x,y,z in((-3.6,4.2,.2),(-2.5,5.6,-.3),(3.9,5.2,.5),(4.6,3.4,1.2),(-4.2,2.2,.1)): choza(x,y,rz=z)
choza(-1.5,7.6,1.1,1.9,.55,.15,bl)
zs=sup(tx0,0); 
def palo(a,b,rr=.022,m=ma): return tubo('palo',[a,tuple(V(a).lerp(V(b),.5)),b],rr,m,8)
cu=(tx0,.05,zs+1.5)
for a in((tx0-.42,-.12,zs-.03),(tx0+.42,-.12,zs-.03),(tx0+.42,.62,zs-.03),(tx0-.42,.62,zs-.03)): palo(a,(cu[0]+(a[0]-tx0)*.12,cu[1]+(a[1]-.25)*.12,cu[2]))
for h_ in(.45,.85,1.2):
    k=1-h_/1.5*.88; q=[(tx0-.42*k,.25-.37*k,zs+h_),(tx0+.42*k,.25-.37*k,zs+h_),(tx0+.42*k,.25+.37*k,zs+h_),(tx0-.42*k,.25+.37*k,zs+h_)]
    for i in range(4): palo(q[i],q[(i+1)%4],.013)
ca_=tubo('caldera',[(1.5,.9,zs+.22),(1.5,.91,zs+.22),(1.5,1.9,zs+.22),(1.5,1.91,zs+.22)],[.02,.21,.21,.02],hi,24); tubo('chim',[(1.5,1.75,zs+.3),(1.5,1.75,zs+1.0),(1.5,1.75,zs+1.06)],[.055,.05,.07],hi,14)
RU=rueda(.20,26,.22,ht); RU.location=(tx0+.33,.0,zs+.34); RU.rotation_euler=(math.pi/2,0,0); R2=rueda(.09,12,.3,hi); R2.location=(tx0+.33-.305,.0,zs+.34); R2.rotation_euler=(math.pi/2,0,0)
hum=[]; mhu=mat('humo','ffffff',1); humo_suave(mhu,.62,1.5)
for k in range(34): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1); o=bpy.context.object; co=np.array([v.co for v in o.data.vertices]); co*=(1+.22*np.array([noise.noise(V(c)*1.8+V((k*3,0,0))) for c in co]))[:,None]; o.data.vertices.foreach_set('co',co.astype('f4').ravel()); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool)); o.data.materials.append(mhu); hum.append(o)
# --- pozo: canal abierto, caño de acero y punta encendida
NZ=900; zc=np.linspace(zs,-64,NZ); M=14; an_=np.linspace(0,math.pi,M); MR_=mat('canal','2b1d1a',.9,bump=(6,.8,.05,.3)); PY=-.62
ac=mat('acero','aeb6c2',.25,me=1.,bump=(8,.15,.01,.2)); lat=mat('laton','a8763a',.42,me=.9,bump=(14,.4,.02,.35))
CAN=tubo('cano',[(tx0,PY,zs+1.3),(tx0,PY,zs),(tx0,PY,-30),(tx0,PY,-64)],.055,ac,16)
FUN=tubo('funda',[(tx0,PY,zs+.1),(tx0,PY,-1),(tx0,PY,-11.8)],.10,lat,18)
JU=[tubo('junta',[(tx0,PY,z-.06),(tx0,PY,z-.059),(tx0,PY,z+.059),(tx0,PY,z+.06)],[.05,.083,.083,.05],ac,16) for z in np.arange(0,-64,-.9)]
for o in JU: o.data.polygons.foreach_set('use_smooth',np.zeros(len(o.data.polygons),bool))
br=mat('brasa','c98a4a',.32,'ff4a00',.35,me=.9,bump=(16,.5,.01,.3)); PUN=rueda(.125,7,1.1,br,rayos=0); PUN.rotation_euler=(0,0,0); LZ=punto((tx0,PY-.35,-30),26,(1,.42,.10),.06); LZ2=punto((tx0,PY-1.6,-30),0,(1,.72,.45),.5)
CH=[]; mch=mat('chispa','ffb04a',.5,'ff8010',12); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); ch0=bpy.context.object; ch0.data.materials.append(mch); ch0.hide_render=True
for k in range(70): CH.append((inst(ch0,(0,0,-900)),r.random(),r.uniform(-1,1),r.uniform(.2,1),r.uniform(.5,1.6),r.uniform(.006,.016)))
# marcas de profundidad, letras de bronce apoyadas en la pared
FU='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'; mm=mat('marca','ffe6b0',.4,'ffc060',.45); MK=[]
for dm in(50,100,150,200,250,300,340,400,500,600):
    t=D.curves.new('t','FONT'); t.body=f'{dm} m'; t.size=.95 if A['w']>A['h'] else .56; t.extrude=.05 if A['w']>A['h'] else .006; t.bevel_depth=.012 if A['w']>A['h'] else .003; t.align_x='LEFT'; t.align_y='CENTER'
    if os.path.exists(FU): t.font=D.fonts.load(FU,check_existing=True)
    o=D.objects.new('t',t); s.collection.objects.link(o); o.location=(tx0+(.75 if A['w']>A['h'] else .62),-1.35,-dm/10); o.rotation_euler=(math.pi/2,0,0); t.materials.append(mm); MK.append((dm/10,o)); q=caja('ray',(tx0+.36,-1.3,-dm/10),(.5,.05,.05),mm)
    if A['w']<A['h']: bpy.context.view_layer.update(); w_=o.dimensions.x; mch_=D.materials.get('chapa_') or mat('chapa_','1d2530',.5,me=.4); mm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.1; caja('chapa',(tx0+.62+w_/2,-1.27,-dm/10),(w_+.22,.07,.66),mch_,.03)
# --- luz
SO=sol((.74,.52,-.50),5.6,(1,.82,.58)); LM=cielo()
def punta(z):
    PUN.location=(tx0,PY,z); LZ.location=(tx0-.1,PY-.38,z-.02); LZ2.location=(tx0,PY-2.2,z+.5)
    for o,j in((CAN,0),): pass
    # el caño termina en la punta
    v=FUN.data.vertices; zf=min(-.35,max(z*.55,-11.8))
    for i in range(2*18,3*18): v[i].co.z=zf
    for i in range(18,2*18): v[i].co.z=zs*.3
    v=CAN.data.vertices; n=16
    for i in range(3*n,4*n): v[i].co.z=z+.05
    for i in range(2*n,3*n): v[i].co.z=z*.5
    for o,zz_ in zip(JU,np.arange(0,-64,-.9)): o.hide_render=zz_<z+.15
CORRE=[0]
def vida(t,z,giro=7.,chis=1):
    punta(z); PUN.rotation_euler[2]=t*giro; RU.rotation_euler[1]=t*giro*.35; R2.rotation_euler[1]=-t*giro*.35*26/12; OL.inputs['W'].default_value=t*.55
    LZ.data.energy=26*(1+.25*noise.noise((t*9,0,0)))*(1 if chis else .6)
    for o,f,dx,dy,vv,e in CH:
        u=(t*vv+f)%1; o.location=(tx0+dx*(.1+.9*u),PY-dy*.9*u,z+.05+1.1*u*vv*.6-1.5*u*u) if chis else (0,0,-900); k=e*(1-u); o.scale=(k,)*3
    for i,o in enumerate(hum): u=((t*.22+i/34)%1); o.location=(1.5+.9*u**1.4,1.75+.3*u,zs+1.1+2.1*u); o.scale=(.06+.46*u,)*3; o.location.x+=.10*u*math.sin(i*2.4); o.location.y+=.10*u*math.cos(i*1.7); o.rotation_euler=(u*2,i,u); 
def osc(z): return 1-.90*S(-z/34)   # cuanto sol llega segun hondura de camara
def luzprof(zc):
    k=osc(zc); SO.data.energy=.12+5.1*k; LZ2.data.energy=150*(1-k); LM.inputs[3].default_value=.05+.40*k
