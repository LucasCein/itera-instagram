# tomas de playa: basura / tili / piedras / placa
from playa import *
from gente import Persona
T0=A['toma'] or 'basura'; DUR=dict(basura=8.2,tili=7.4,piedras=10.9,placa=4.2)[T0]
hue=[(-1.15+.0*i+.42*i*.95,-.55+.16*(i%2)+.05*i) for i in range(9)]   # huellas
def f(X,Y,Z): return .8*Z-.62*np.clip((Y-3.6)/4,0,2)**1.2 if T0 in('basura','tili') else .7*Z
X,Y,Z,c=arena(-7,7,-3,9,900,760,f); SU=malla('suelo',np.stack([X,Y,Z],-1),rej(760,900),MAr,True,c)
def zs(x,y): return float(Z[min(max(int((y+3)/12*759),0),759),min(max(int((x+7)/14*899),0),899)])
trozos(2200,lambda r:(lambda x,y:(x,y,zs(x,y)+.004))(r.uniform(-4,4),-2.6+r.random()**1.3*7),(.008,.03))
RU=rueda(.30,26,.20,ox,gast=.55,rot=(4,5,15)); RU.location=(0,0,-20)
if T0 in('basura','tili'):
    MW_=mat('mar','19b9c8',.06,bump=(1.6,.3,.05)); OL=[q for q in MW_.node_tree.nodes if q.type=='TEX_NOISE'][0]; OL.noise_dimensions='4D'; vg=np.linspace(0,1,120)[:,None]; gx=np.linspace(-1,1,160)[None]; yy=4.4+300*vg**3; xx=gx*(14+yy); cw=lin('3fe0d6')[None,None]*(1-vg[...,None]**.35)+lin('0b52a8')[None,None]*vg[...,None]**.35; MA_=malla('mar',np.stack([np.broadcast_to(xx,(120,160)),np.broadcast_to(yy,(120,160)),np.full((120,160),-.14)],-1),rej(120,160),mat('mar2',vc='c',ru=.06,bump=(1.4,.35,.06)),True,np.broadcast_to(cw,(120,160,3))); OL=[q for q in D.materials['mar2'].node_tree.nodes if q.type=='TEX_NOISE'][0]; OL.noise_dimensions='4D'
    es=mat('espuma','ffffff',.9); ES=[tubo('espuma',[(x,4.55+.35*math.sin(x*.9+k)+.12*math.sin(x*3+k),-.13) for x in np.linspace(-9,9,120)],.17,es,8) for k in range(3)]; humo_suave(es,1.,3.,.02); es.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1); es.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.25
    for o in ES: o.scale[2]=.07
    PL=[palma(random.Random(k),h,mt,mh) for k,h in enumerate((8,9.5))]; inst(PL[0],(-4.4,2.4,zs(-4.4,2.4)-.1),(.12,.25,1),.9); inst(PL[1],(4.9,1.9,zs(4.9,1.9)-.1),(.1,-.3,2),.85); inst(PL[0],(5.8,3.0,-.1),(.15,-.1,4),.8); pastos(60,lambda r:(lambda x,y:(x,y,zs(x,y)))(r.choice((-1,1))*r.uniform(2.6,6),-1+r.random()*3),(.12,.34))
    # goleta a lo lejos
    ca=mat('casco','20242c',.5); ve=mat('vela','f6ecd4',.8,bump=(2,.2,.05,.1)); B0=D.objects.new('b',None); s.collection.objects.link(B0); u=np.linspace(-1,1,24); w_=.55*np.clip(1-np.abs(u)**2.4,0,1); an_=np.linspace(0,math.pi,10); pz=[malla('casco',[(3.2*a,w*math.cos(q),.55+.25*a*a-.6*math.sin(q)*(1-a**6)) for a,w in zip(u,w_) for q in an_],rej(24,10),ca)]
    for x,h in((-1.,4.6),(1.2,4.9)): pz.append(tubo('mas',[(x,0,.3),(x,0,h)],.05,ma,8)); n=12; U_,V_=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,n)); pz.append(malla('vela',np.stack([x-.05-1.75*U_*(1-.45*V_),.35*np.sin(math.pi*U_)*np.sin(math.pi*V_),.95+(h-1.5)*V_+.35*U_*V_],-1),rej(n,n),ve))
    pz.append(malla('foque',[(1.3,0,4.4),(3.9,0,.95),(1.5,.25,1.0)],[(0,1,2)],ve,False))
    nn=24; uu=np.linspace(0,1,nn)[:,None]; pz.append(malla('estela',np.stack([np.broadcast_to(-3.0-16*uu,(nn,6)),(.25+1.3*uu)*np.linspace(-1,1,6)[None],np.full((nn,6),.05)],-1),rej(nn,6),es))
    for o in pz: o.parent=B0
    # cajones y chatarra
    cj=mat('cajon','a9743f',.8,bump=(7,.6,.02,.3)); 
    for x,y,w,z_,t_ in((-1.9,1.1,.7,.4,0),(-1.2,1.7,.55,-.3,0),(-1.85,1.15,.5,.1,.50),(1.7,1.5,.6,.7,0)): 
        o=caja('cajon',(x,y,zs(x,y)+w*.35+t_),(w,w*.8,w*.7),cj,.012,z_)
        for a in(-.3,.3): q=caja('tabla',(0,0,a*w*.7),(w+.03,w*.8+.03,.07),ma,.006); q.parent=o
    for x,y,rz_ in((.9,.9,.5),(1.35,.75,.9),(.7,1.3,.2)): tubo('cano',[(x-.9*math.cos(rz_),y-.9*math.sin(rz_),zs(x,y)+.05),(x,y,zs(x,y)+.05),(x+.9*math.cos(rz_),y+.9*math.sin(rz_),zs(x,y)+.05)],.045,hi,14)
    q=rueda(.2,20,.25,hi); q.location=(-.9,.75,zs(-.9,.75)+.06); q.rotation_euler=(.15,.1,0)
    pos=(.15,-.35)
    def mar(t): OL.inputs['W'].default_value=t*.5; [setattr(o,'location',(.2*math.sin(t*.4+k),-.25+.34*math.sin(t*1.1+k*2.1)+.45*k,0)) for k,o in enumerate(ES)]; B0.location=(1.5+5.2*t,34+8.*t,-.1+.12*math.sin(t*1.2)); B0.rotation_euler=(.07*math.sin(t*1.1)+.06,.04*math.sin(t*1.4),.75); B0.scale=(1.7,)*3
if T0=='basura':   # 158.5-166.7: 161.2 dejaron basura; 162.8 rueda
    K=[(0,-.9,-3.6,1.0, .6,3,.55, 30,.03),(2.4,.1,-3.3,.75, .5,1.5,.3, 32,0),(4.6,.9,-2.0,.62, .2,-.2,.12, 40,-.03),(8.2,-.25,-1.35,.95, .15,-.35,.08, 44,.02)]; z0=zs(*pos)
    def V_(t):
        mar(t); u=t-2.9; tf=.62; 
        if u<0: RU.location=(0,0,-9)
        elif u<tf: k=u/tf; RU.location=(pos[0]-2.6*(1-k),pos[1]-.9*(1-k),z0+.07+1.35*k*0+ (1.5*(1-k)+.9*math.sin(math.pi*k))); RU.rotation_euler=(.25+3.0*(1-k),-4*(1-k),2)
        else: q=u-tf; w=math.exp(-q*3.2); RU.location=(*pos,z0+.13+.05*w*abs(math.sin(q*11))); RU.rotation_euler=(.42+.22*w*math.cos(q*15),.10+.22*w*math.sin(q*15),2+.5*(1-w))
    camara(CO,K,DUR,f=3.5,foco=lambda t:(.3,1.5,.3) if t<2.9 else (pos[0],pos[1],.1),golpes=((3.53,.008),))
elif T0=='tili':   # 166.4-173.2: sombra y huellas; la rueda se va
    K=[(0,-.25,-1.38,.93, .15,-.35,.08, 44,.02),(2.6,-.5,-2.2,.95, .1,-.3,.1, 40,0),(4.4,-.2,-2.5,1.0, .6,-.2,.15, 38,0),(6.9,-.3,-2.7,1.2, 1.1,-.1,.2, 36,-.02)]; z0=zs(*pos); th_=np.hypot
    H0=[(-2.3+.46*i,-.02+.20*(i%2)-.02*i) for i in range(5)]+[(.55+.46*i,-.02+.20*(i%2)+.05*i) for i in range(6)]; tH=[.25+.28*i for i in range(5)]+[3.2+.34*i for i in range(6)]; BZ=Z.copy(); IM=[]
    for x,y in H0: dx,dy=(X-x),(Y-y); h=np.exp(-((dx/.12)**4+((dy)/(.045+.012*np.clip(dx/.1,-1,1)))**4))*.055-.018*np.exp(-(((np.sqrt((dx/.15)**2+(dy/.075)**2)-1)/.25)**2)); IM.append(h)
    # silueta invisible a la camara que solo da sombra
    so=mat('som','000000'); SI=D.objects.new('si',None); s.collection.objects.link(SI); pz=[]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=.12,location=(0,0,1.62)); pz.append(bpy.context.object); pz.append(tubo('tor',[(0,0,.78),(0,0,1.0),(0,0,1.3),(0,0,1.45),(0,0,1.55)],[.17,.15,.20,.18,.05],so,18)); pz.append(tubo('sulu',[(0,0,.35),(0,0,.6),(0,0,.85)],[.21,.20,.17],so,18)); PI=[tubo('pier',[(0,0,0),(0,0,-.42),(0,0,-.84)],[.085,.07,.05],so,12) for _ in range(2)]; BR_=[tubo('bra',[(0,0,0),(0,0,-.3),(0,0,-.62)],[.05,.045,.035],so,12) for _ in range(2)]
    PT=Persona(tela='1c6fd6',tela2='ffd23f')
    for o in pz+PI+BR_: o.parent=SI; o.visible_shadow=False; o.visible_camera=False; o.visible_glossy=False; o.visible_diffuse=False
    ult=[-1]
    def V_(t):
        mar(t+8.2); k=sum(t>=a for a in tH)
        if k!=ult[0]: z=BZ-sum([IM[i] for i in range(k)],np.zeros_like(BZ)); me=SU.data; me.vertices.foreach_set('co',np.stack([X,Y,z],-1).astype('f4').ravel()); me.update(); ult[0]=k
        x=float(np.interp(t,(0,1.45,3.1,6.9),(-2.9,-.35,-.35,4.8))); y=-.55; an_=math.sin(t*9.2)*(1 if t<1.45 or t>3.1 else 0); ag=S((t-1.5)/.5)*(1-S((t-2.4)/.6)); SI.location=(x,y,z0-.28*ag); SI.rotation_euler=(0,.55*ag,0)
        for i,o in enumerate(PI): o.location=(0,(.09 if i else -.09),.85); o.rotation_euler=(0,.5*an_*(1 if i else -1)-.5*ag,0)
        for i,o in enumerate(BR_): o.location=(0,(.24 if i else -.24),1.42); o.rotation_euler=(0,-.45*an_*(1 if i else -1)-1.1*ag,0)
        l=S((t-2.2)/.9); xr=x+.35+.0; RU.location=(pos[0]*(1-l)+(xr)*l,pos[1]*(1-l)+(-.75)*l,z0+.13+.80*l+.03*abs(an_)*l); RU.rotation_euler=(.42+1.1*l,.1+.12*an_*l,2.5)
    V0=V_
    def V_(t):
        V0(t); x=float(np.interp(t,(0,1.35,3.2,6.9),(-2.7,.10,.10,4.9))); an_=math.sin(t*8.6)*(1-S((t-1.15)/.3) if t<2.4 else S((t-3.15)/.3)); mv=abs(an_); ag=S((t-1.3)/.55)*(1-S((t-2.25)/.75)); fr_=S((t-1.1)/.4)*(1-S((t-3.0)/.4)); yaw=math.pi/2*(1-fr_)+.05; l=S((t-2.2)/.85); y=.16
        zr=z0+.13+.86*l; rx=pos[0]*(1-l)+(x+.05+.16*(1-fr_)*l)*l; ry=pos[1]*(1-l)+(-.20)*l; RU.location=(rx,ry,zr); RU.rotation_euler=(.42+1.10*l,.1+.05*an_*l,2.5*(1-l)+3.1*l); cg=S((t-1.55)/.45)
        ag_=[(rx-.27,ry+.03,zr),(rx+.27,ry+.03,zr)]; col=[(x-.28,y-.12,.72),(x+.28,y-.12,.72)]; h=[tuple(np.array(a)*(1-cg)+np.array(b)*cg) for a,b in zip(col,ag_)] if t>1.25 else [None,None]; zp=zs(x,y)
        cs=math.cos(t*8.6); fx,fy=math.sin(yaw),-math.cos(yaw); dx,dy=math.cos(yaw),math.sin(yaw); pi=[(x-dx*(.10+.05*ag)+fx*.30*an_,y-dy*.10+fy*.30*an_,zp+.06*max(0,cs)*(mv>.05)),(x+dx*(.10+.05*ag)-fx*.30*an_,y+dy*.10-fy*.30*an_,zp+.06*max(0,-cs)*(mv>.05))]
        PT.pose(x,y+.16*ag,yaw,z=zp,cad=.90-.42*ag-.02*mv,inc=.10+.95*ag,manos=h,pies=pi,dm=[(0,-.5,-.75+.7*l)]*2 if cg>.3 else None,nm=[(1,-.2,0),(-1,-.2,0)] if cg>.3 else None,cab=.32,cierre=(.3+.4*S((t-1.9)/.3),)*2,rod=.12+.4*ag)
    camara(CO,K,DUR,f=3.5,foco=lambda t:(.15,-.3,.3) if t<3 else (.8,-.2,.6))
elif T0 in('piedras','placa'):
    PL=[palma(random.Random(k),h,mt,mh) for k,h in enumerate((8,9.5,11,8.6))]; CP=[palma(random.Random(70+k),1.1,mt,mat('hojab',h,.42)) for k,h in enumerate(('3f9a2c','5aa634','2c7f34'))]
    for _ in range(50): y=r.uniform(4,24); x=r.uniform(-1,1)*(4+y*.7); inst(r.choice(PL),(x,y,-.05),(0,0,r.random()*6),r.uniform(.8,1.1))
    for _ in range(60): y=r.uniform(2.6,14); x=r.uniform(-1,1)*(4+y*.7); inst(r.choice(CP),(x,y,-.25),(0,0,r.random()*6),r.uniform(.8,1.7))
    pastos(200,lambda r:(lambda x,y:(x,y,zs(x,y)))(r.uniform(-5.5,5.5),1.2+r.random()*6),(.12,.34)); malla('lejos',[(-90,8.9,0),(90,8.9,0),(90,90,0),(-90,90,0)],[[0,1,2,3]],mat('arena2','efdcae',.9)); xp=-.62 if T0=='placa' else 0; tubo('poz',[(xp,0,-.2),(xp,0,.10),(xp,0,.26),(xp,0,.261),(xp,0,.05)],[.11,.11,.11,.085,.085],hi,28)
    M_=[mat('coralino',h,.9,bump=(12,.9,.02,.35)) for h in('efe2c8','dcc6a6','c9b39a','f4ead6')]; B_=[cascote(40+k,M_[k%4]) for k in range(10)]
if T0=='piedras':   # 294.7-305.5: piedras; 298.2 medio siglo; 303.4 bomba
    ST=[]; 
    for k in range(64):
        cap=k/64; h=.62*cap**.8; R_=.52*(1-cap**1.1)+.03; a=k*2.4; rr=R_*math.sqrt(r.random()); e=r.uniform(.10,.17)*(1.1-.3*cap); ST.append((inst(r.choice(B_),(0,0,-9),(0,0,0),e),(rr*math.cos(a),rr*math.sin(a),.05+h),.05+2.6*cap**.9,(r.random()*6,r.random()*6,r.random()*6)))
    K=[(0,1.3,-2.3,.75, 0,0,.25, 36,.03),(3.2,-.2,-2.6,.55, 0,0,.35, 38,0),(8.6,-1.6,-2.9,.6, 0,.2,.5, 34,0),(10.9,-1.9,-3.0,.55, 0,.5,.6, 34,0)]; brotes=[(inst(r.choice(CP),(0,0,-9)),r.uniform(-1.6,1.6),r.uniform(.3,2.2),r.uniform(4.4,8),r.uniform(.25,.6)) for _ in range(26)]
    LI_=LM.inputs[3]
    def V_(t):
        for o,p,t0,ro in ST: u=(t-t0)/.34; o.location=(p[0],p[1],p[2]+2.2*(1-min(1,u))**1.5+.03*math.exp(-max(0,u-1)*3)*abs(math.sin(max(0,u-1)*7))) if u>0 else (0,0,-9); o.rotation_euler=(ro[0]+(1-min(1,max(u,0)))*3,ro[1],ro[2])
        for o,x,y,t0,e in brotes: k=S((t-t0)/2.0); o.location=(x if abs(x)>.7 else x+.9*(1 if x>0 else -1),y,-.1); o.scale=(.001+e*k,)*3
        w=max(0,t-3.6); fa=.55+ (w**1.6*.62 if t<7.9 else 4.3**1.6*.62+(t-7.9)*.05); ph=fa; el=math.sin(ph); d=V((.80*math.cos(ph),.45,-.25-.55*abs(el))) ; SO.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); dia=.5+.5*math.cos(ph*2-1.1); dia=dia if 3.6<t<7.9 else (1 if t<=3.6 else max(0,1-(t-7.9)*1.5)); SO.data.energy=.25+5*dia; SO.data.color=(1,.55+.28*dia,.30+.30*dia); LI_.default_value=.06+.40*dia; LM.inputs[4].default_value=.12+1.28*dia
        b=(t-8.95); 
        if b>0: SO.rotation_euler=V((.55,.75,-.30)).to_track_quat('-Z','Y').to_euler(); SO.data.energy=75*math.exp(-b*1.6); SO.data.color=(1,.58,.26); s.view_settings.exposure=.15+3.5*math.exp(-b*3.2); LM.inputs[4].default_value=1.6*math.exp(-b*1.6)+.25; LI_.default_value=.5*math.exp(-b*1.4)
    camara(CO,K,DUR,f=4,foco=lambda t:(0,-.2,.3))
elif T0=='placa':   # 449.5-453.4
    im=papel_=None; K=[(0,1.5,-2.2,.9, 0,0,.35, 36,.03),(4.2,.15,-1.25,.55, 0,-.1,.42, 42,0)]; ce=caja('pie',(0,.35,.22),(.95,.35,.5),mat('cemento','d9cfbd',.9,bump=(9,.6,.02,.15)),.03); ce.rotation_euler[0]=-.25
    pl=caja('placa',(0,.155,.27),(.78,.03,.34),bro,.012); pl.rotation_euler[0]=-.25
    for i,(t_,sz) in enumerate((('POZO DE DAVID',.072),('Funafuti',.07),('1896 - 1898',.062))):
        t=D.curves.new('t','FONT'); t.body=t_; t.size=sz; t.extrude=.005; t.align_x='CENTER'; t.align_y='CENTER'; t.font=D.fonts.load(os.path.dirname(os.path.abspath(__file__))+'/fu/im-fell-english.ttf'); o=D.objects.new('t',t); s.collection.objects.link(o); o.parent=pl; o.location=(0,-.018,.095-.095*i); o.rotation_euler=(math.pi/2,0,0); t.materials.append(mat('letra','3a2210',.6))
    def V_(t):
        for i,o in enumerate(list(D.objects)):
            pass
    camara(CO,K,DUR,f=3.5,foco=lambda t:(0,.1,.3))
bruma('bfe4f5',18,220,.7,.9)
A['N']=int(DUR*24); rinde(A,V_)
