# toma C1: la rueda cae al hoyo, la arena la tapa, la palmera crece y las raices la agarran. corte del suelo
from playa import *
from gente import Persona
T0=A['toma'] or 'entierra'
# suelo con corte en y=0
def f(X,Y,Z): 
    return Z*np.clip(Y/.25,0,1)*.8+.10*np.exp(-((X-.05)**2+(Y-.5)**2)/.25)*0
X,Y,Z,c=arena(-9,9,0,9,1000,420,f); hoyo0=-.62*np.clip(1-((X-.0)/.46)**2-((Y+.0)/.50)**2,0,1)**.5
SU=malla('suelo',np.stack([X,Y,Z],-1),rej(420,1000),MAr,True,c)
nz,nx=300,1500; xs=np.linspace(-9,9,nx); gx,gz=np.meshgrid(xs,np.linspace(0,1,nz)); n_=gf(g.standard_normal((nz,nx)),(3,24)); n_/=n_.std(); m_=gf(g.standard_normal((nz,nx)),1.3); m_/=m_.std(); k_=gf(g.standard_normal((nz,nx)),(9,14)); k_/=k_.std()
CAR=malla('cara',np.zeros((nz,nx,3)),rej(nz,nx)[:,::-1],mat('tierra',vc='c',ru=.95,bump=(38,.7,.010,.25)),True,np.ones((nz,nx,3)))
ZN=-.35 if T0=='saca' else -.55
def suelo(ho,mont=0.):
    """ho 1=hoyo abierto, 0=tapado"""
    z=Z+hoyo0*ho+mont*.09*np.exp(-((X/.5)**2+(Y/.55)**2))+.05*ho*np.exp(-((np.hypot(X/.46,Y/.5)-1.15)/.16)**2); me=SU.data; me.vertices.foreach_set('co',np.stack([X,Y,z],-1).astype('f4').ravel()); me.update()
    zt=np.interp(xs,X[0],z[0]); ZZ=-2.6+(zt+2.6)*(1-gz); pr=zt-ZZ; col=lin('f2dcae')*(1+.05*m_[...,None])+0; h2=np.clip((pr-.18-.05*n_)/.16,0,1)[...,None]; col=col*(1-h2)+lin('c99a68')*h2*(1+.12*n_[...,None]); h3=np.clip((pr-.95-.09*n_)/.2,0,1)[...,None]; col=col*(1-h3)+lin('e6cfae')*(1+.15*k_[...,None])*h3
    me=CAR.data; me.vertices.foreach_set('co',np.stack([gx,-.0+.035*n_*np.clip(pr/.1,0,1)*.6+.02*k_*np.clip(pr/.1,0,1)+.075*(1-ho)*np.clip((.36-np.hypot(gx,ZZ-ZN))/.07,0,1),ZZ],-1).astype('f4').ravel()); pinta(me,np.maximum(col,0)); me.update()
RU=rueda(.26,26,.20,ox,gast=.55,rot=(4,5,15)); 
trozos(2600,lambda r:((lambda x,y:(x,y,.01+.0*y))(r.uniform(-4.5,4.5),r.random()**1.6*5)),(.008,.035)); trozos(700,lambda r:(lambda x,z:(x,-.01,z) if math.hypot(x/.62,z/.95)>1 else (x,1.,-3))(r.uniform(-4,4),-r.random()*2.1-.12),(.015,.06)); pastos(420,lambda r:(lambda x,y:(x,y,0))(r.choice((-1,1))*r.uniform(.8,7),.1+r.random()*6),(.10,.34))
PL=[palma(random.Random(k),h,mt,mh) for k,h in enumerate((8,9.5,11,8.6))]
for _ in range(60): y=r.uniform(5.5,34); x=r.uniform(-1,1)*(4+y*.6); inst(r.choice(PL),(x,y,0),(0,0,r.random()*6),r.uniform(.8,1.1))
malla('lejos',[(-60,8.9,0),(60,8.9,0),(60,70,0),(-60,70,0)],[[0,1,2,3]],mat('arena2','efdcae',.9)); malla('mar',[(-300,40,.05),(300,40,.05),(300,600,.05),(-300,600,.05)],[[0,1,2,3]],mat('mar','1f8fc0',.15,bump=(.6,.3,.1)))
# la palmera de Tili, que crece
TI=palma(random.Random(11),7.5,mt,mh); TI.hide_render=False; TI.location=(.55,.55,0)
rz=[]; mr=mat('raiz','c89a6a',.8,bump=(20,.6,.008,.3)); q=random.Random(2)
for k in range(44):
    p=np.array([.55+q.uniform(-.12,.12),.03,-.02]); d=np.array([q.uniform(-1.1,.9)-.25,0,-q.uniform(.5,1.2)]); P=[]; n=34
    for i in range(n): P.append(p.copy()); hacia=np.array([0.,0,-.55])-p; w=.5*math.exp(-np.hypot(*hacia[[0,2]])*2.2); d=d+hacia*w*.5+np.array([q.gauss(0,.22),0,q.gauss(0,.16)-.05]); d/=np.linalg.norm(d); p=p+d*.05; p[1]=-.035+.03*math.sin(i*.5+k)
    rz.append((tubo('raiz',P,np.linspace(.020,.003,n)*q.uniform(.6,1.2),mr,7),n,np.array(P),k))
def raices(u):
    for o,n,P,k in rz:
        v=np.clip(u*1.25-k*.005,0,1)*(n-1); me=o.data; co=np.empty(len(me.vertices)*3,'f4'); 
        if not hasattr(raices,'b'): raices.b={}
        if k not in raices.b: me.vertices.foreach_get('co',co); raices.b[k]=co.reshape(-1,3).copy()
        b=raices.b[k].reshape(n,-1,3); e=np.clip(v-np.arange(n),0,1)[:,None,None]; lim=P[int(v)]; c=np.where(np.arange(n)[:,None,None]<=v,P[:,None]+(b-P[:,None])*np.minimum(1,.25+(v-np.arange(n))[:,None,None]/9),lim[None,None]); me.vertices.foreach_set('co',c.astype('f4').ravel()); me.update(); o.hide_render=u<=0.01
gr=[inst(ch,(0,0,-9),(0,0,0),1) for ch in [coral(60+k,'rama',mat('g','fff0d0',.9)) for k in range(1)] for _ in range(160)]; gv=[(q.gauss(0,.22),q.gauss(.02,.12),q.random(),q.uniform(.01,.028)) for _ in gr]
"""entierra: 0-5.8 s"""
DUR={'entierra':5.8,'saca':2.4,'crece':7.2,'crece2':9.7}[T0]
def alza(z,ab=.27,y=-.0): return [(-ab,y,z),(ab,y,z)]
if T0 in('entierra','saca'): PT=Persona(tela='1c6fd6',tela2='ffd23f')
def mez(a,b,k): return [tuple(np.array(p)*(1-k)+np.array(q)*k) for p,q in zip(a,b)]
def tili(t):
    # suelta la rueda, se agacha, empuja la arena con las manos, se para y se va
    ag=S((t-.35)/.55)*(1-S((t-3.0)/.6)); w=t*7.5; em=.10*math.sin(w)*(1-S((t-2.7)/.3)); x=-.06; yaw=0; an_=0
    sol_=[(-.27-.16*S(t/.35),.05+.22*S(t/.35),.98-.05*S(t/.4)),(.27+.16*S(t/.35),.05+.22*S(t/.35),.98-.05*S(t/.4))]; cav=[(-.25+.04*math.sin(w*.5),.34+em,.07+.05*math.cos(w)),(.22+.04*math.sin(w*.5+1),.34-em,.07-.05*math.cos(w))]; h=mez(sol_,cav,ag)
    u=max(0,t-3.5); 
    if t>3.3: x=-.06-1.5*max(0,u-.15)**1.25; yaw=-math.pi/2*S((t-3.3)/.5); an_=math.sin(u*8.5)*min(1,u*3); h=[None,None]; pies=[(x-.30*an_*(1),.72-.09,.06*max(0,math.cos(u*8.5))),(x+.30*an_,.72+.09,.06*max(0,-math.cos(u*8.5)))]
    else: pies=[(x-.17,.72,0),(x+.17,.74,0)]
    c=max(ag,.0); PT.pose(x,.72+.14*ag,yaw,cad=.90-.40*ag-.02*abs(an_),inc=.36*(1-S((t-3.1)/.4))+.60*ag+.05*(t>3.3),manos=h,pies=pies,dm=[(0,-.55,-.75)]*2 if ag>.5 else ([(0,-.9,-.35)]*2 if t<3.1 else None),nm=([(0,-.5,.4)]*2 if ag>.5 else [(1,0,0),(-1,0,0)]) if t<3.1 else None,cab=.28,cierre=(.35+.5*(t<.15),)*2)
if T0=='saca':   # desentierra la rueda y la alza
    K=[(0,.15,-2.1,.75, 0,0,.05, 30,.03),(.9,.05,-1.8,.35, 0,0,-.25, 30,0),(2.4,-.15,-2.2,.75, 0,0,.75, 30,-.03)]; TI.scale=(.30*.7,)*2+(.30,); TI.location=(.62,.70,0); raices(.42); tg=.92
    def an(t):
        ho=S(t/.9); suelo(ho*1.0,.9*(1-ho)); k=S((t-tg-.08)/.75); z=ZN+1.30*k; RU.location=(0,-.05-.10*k,z); RU.rotation_euler=(math.pi/2+.10-.12*k,1.5+.25*k,-.07)
        w=t*16; cav=[(-.20+.05*math.sin(w),.16,-.02-.16*ho+.14*max(0,math.sin(w))),(.20+.05*math.sin(w),.16,-.02-.16*ho+.14*max(0,-math.sin(w)))]; ag_=[(-.17-.085*k,-.04-.10*k,z+.20-.14*k),(.17+.085*k,-.04-.10*k,z+.20-.14*k)]; h=mez(cav,ag_,S((t-.72)/.2)); st=S((t-tg-.12)/.75); pc=S((t-.7)/.2)
        PT.pose(0,.50+.1*st,0,cad=.25+.65*st,inc=1.38-1.12*st,manos=h,pies=[(-.27,.62,0),(.27,.62,0)],dm=[(0,-.35,-.9+.9*pc),(0,-.35,-.9+.9*pc)],nm=[(.8*pc,-.5,.3),(-.8*pc,-.5,.3)],cab=.30,cierre=(.35+.35*pc,)*2,rod=.5)
        for i,(o,(x,y,v,e)) in enumerate(zip(gr,gv)):
            u=(t-v*.95)/.55; o.location=(x*.8+(1 if i%2 else -1)*1.3*u,.0-.5*u*abs(y)*4,-.1+2.6*u*(.55+v*.4)-4.9*u*u*.55) if 0<u<1.2 else (0,0,-9); o.scale=(e*.9,)*3; o.rotation_euler=(t*9,v*9,t*4)
    camara(CO,K,DUR,f=5,foco=lambda t:(0,-.05,-.3+.9*S((t-1)/.8)))
if T0=='entierra':
    K=[(0,1.25,-2.1,1.0, .0,.0,-.05, 42,.04),(1.6,.75,-2.0,.35, 0,0,-.38, 42,.0),(3.0,.2,-2.4,.12, .1,0,-.3, 38,-.02),(5.8,-.9,-5.6,1.2, .25,.2,1.05, 27,0)]
    def an(t):
        u=max(0,t-.15)/.55; zf=-.55; z=max(zf+.0,1.0-.5*9.8*max(0,t-.15)**2*1.0); tt=math.sqrt(2*(1.0-zf)/9.8)+.15; b=max(0,t-tt); reb=.05*abs(math.sin(b*14))*math.exp(-b*7)
        RU.location=(.0,-.02-.03*S((t-1.0)/.8),z+reb); RU.rotation_euler=(math.pi/2+.10+.25*max(0,1-t*1.2),.5+.7*min(t,tt)*5,-.22+.15*S((t-1.0)/.8)); tili(t)
        ho=1-S((t-1.35)/1.25); suelo(ho,S((t-1.5)/1.3)); 
        for o,(x,y,v,e) in zip(gr,gv):
            w=(t-1.05-v*1.25)/.42; o.location=(x*(1-.3*max(0,min(1,w)))+.9*(1-max(0,min(1,w)))*.5,y,.75-.5*9.8*(max(0,w)*.42)**2) if 0<w<1 else (0,0,-9); o.scale=(e,)*3; o.rotation_euler=(t*9,v*9,t*4)
        k=S((t-2.9)/2.4); e=.02+.50*k**1.15; TI.scale=(e*(.55+.45*k),)*2+(e,); TI.hide_render=k<=0; TI.rotation_euler[2]=.5*k; raices(S((t-2.8)/2.6))
    camara(CO,K,DUR,f=4,foco=lambda t:(0,0,-.3) if t<4 else (.3,.2,.5),golpes=((.71,.007),))
elif T0=='crece':   # crece: la rueda quieta abajo, la palma gigante arriba (0-7)
    K=[(0,.5,-2.0,-.45, 0,0,-.52, 48,.04),(2.6,.1,-2.4,-.35, .1,0,-.3, 42,0),(7.2,-1.6,-6.6,1.5, .3,.4,1.5, 25,0)]
    suelo(0,1); RU.location=(0,-.05,-.55); RU.rotation_euler=(math.pi/2+.10,1.5,-.22)
    def an(t): k=.06+.38*S((t-1.6)/5.2); TI.scale=(k*(.7+.3*k),)*2+(k,); TI.rotation_euler=(.012*math.sin(t*1.7),.01*math.sin(t*1.3),.5*k); raices(.25+.75*S((t)/5.5))
    camara(CO,K,DUR,f=4,foco=lambda t:(0,0,-.5) if t<3.2 else (.5,.5,1.5))
if T0=='crece2':   # 453.2-462.8: copa, tronco, raices, rueda; y de nuevo arriba
    K=[(0,-1.2,-4.6,3.6, .5,.5,3.3, 30,.04),(3.4,-.9,-4.2,1.6, .4,.4,1.3, 30,0),(6.9,.35,-1.9,-.35, .02,0,-.50, 44,.0),(7.7,.3,-1.9,-.25, .05,0,-.42, 44,0),(9.7,-1.9,-6.6,2.0, .3,.4,2.0, 26,-.03)]; suelo(0,1); RU.location=(0,-.07,-.55); RU.rotation_euler=(math.pi/2+.10,1.5,-.22)
    def an(t): k=.50+.12*S((t-7.8)/1.8); TI.scale=(k*(.7+.3*k),)*2+(k,); TI.rotation_euler=(.018*math.sin(t*1.5),.014*math.sin(t*1.2),.2); raices(.72+.28*S((t-7)/2))
    camara(CO,K,DUR,f=4,foco=lambda t:(0,0,-.5) if 5.6<t<8.1 else (.5,.5,1.5))
bruma('bfe4f5',18,160,.8,.9)
A['N']=int(DUR*24); rinde(A,an)
