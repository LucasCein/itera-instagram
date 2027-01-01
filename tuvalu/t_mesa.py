from mesa import *
import json
T0=A['toma'] or 'darwin'; TX=os.path.dirname(os.path.abspath(__file__))+'/tex/'
DUR=dict(darwin=5.8,vaso=7.5,carta=14.1,ruta=10.1,gente=17.1,cuaderno=11.4,diamantes=8.6,basalto=10.8,avion=9.4,granito=4.6,borra=4.,comparan=13.3,constit=8.2)[T0]
def escrito(nom,w,h,tinta='1c1830'):
    o=papel(TX+nom+'.jpg',w,h,curva=.05); m=o.data.materials[0]; t=m.node_tree; p=t.nodes['Principled BSDF']; base=p.inputs['Base Color'].links[0].from_socket
    a=t.nodes.new('ShaderNodeTexImage'); a.image=D.images.load(TX+nom+'_t.png'); a.image.colorspace_settings.name='Non-Color'; b=t.nodes.new('ShaderNodeTexImage'); b.image=D.images.load(TX+nom+'_u.png'); b.image.colorspace_settings.name='Non-Color'; b.interpolation='Closest'
    v=t.nodes.new('ShaderNodeValue'); c=t.nodes.new('ShaderNodeMath'); c.operation='LESS_THAN'; t.links.new(b.outputs[0],c.inputs[0]); t.links.new(v.outputs[0],c.inputs[1]); q=t.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY'; t.links.new(a.outputs[0],q.inputs[0]); t.links.new(c.outputs[0],q.inputs[1]); x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; t.links.new(q.outputs[0],x.inputs[0]); t.links.new(base,x.inputs[6]); x.inputs[7].default_value=(*lin(tinta),1); t.links.new(x.outputs[2],p.inputs['Base Color']); ME=json.load(open(TX+nom+'.json'))
    def punta(u):
        for a_,b_,x0,x1,y in ME:
            if u<=b_ and b_>a_: return V(((x0+(x1-x0)*(u-a_)/(b_-a_)-.5)*w,(y-.5)*h,.05))
        return V(((ME[-1][3]-.5)*w,(ME[-1][4]-.5)*h,.05))
    return o,v.outputs[0],punta
def pluma():
    m=mat('pluma','f4f0e6',.6); P=[(0,0,0),(.10,0,.22),(.16,0,.36),(.6,.05,1.5),(1.0,.12,2.7),(1.25,.2,3.9)]; o=tubo('canon',P,[.004,.03,.045,.05,.035,.008],m,10); co=[];fa=[]; n=70
    for s_ in(-1,1):
        for i in range(n):
            u=.30+.68*i/n; k=u*5; a=V(P[int(k)]).lerp(V(P[min(5,int(k)+1)]),k%1); w=.42*math.sin(math.pi*min(1,(u-.28)/.7*.93+.05))**.6; j=len(co); co+=[tuple(a),tuple(a+V((.03,0,.10))),tuple(a+V((.10,s_*w,.10+w*.8))),tuple(a+V((.08,s_*w,.02+w*.8)))]; fa.append((j,j+1,j+2,j+3))
    q=malla('barba',co,fa,m,False); q.parent=o; nib=tubo('plumin',[(0,0,0),(.06,0,.13),(.12,0,.27)],[.003,.035,.05],bro,10); nib.parent=o; return o
def linea(P,m,r=.035):
    c=D.curves.new('l','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; sp=c.splines.new('POLY'); sp.points.add(len(P)-1)
    for i,p in enumerate(P): sp.points[i].co=(*p,1)
    c.materials.append(m); o=D.objects.new('l',c); s.collection.objects.link(o); return c
Wm=15.; Hm=Wm*2238/4400
def enmapa(l,b,z=.06): return ((( l+25)/230-.5)*Wm,(.5-(62-b)/117)*Hm,z)
def curvar(P,n=160):
    P=[np.array(p,float) for p in P]; K=[(i,*p) for i,p in enumerate(P)]; return [tuple(claves(K,i*(len(P)-1)/(n-1))) for i in range(n)]
def carbon(r_=.5,h=2.,m=None,sem=1,rot=True):   # testigo de perforacion
    n=70;q=90; Zt=np.linspace(-h/2,h/2,n)[:,None]; an=np.linspace(0,math.tau,q); g_=np.random.default_rng(sem); nz=gf(g_.standard_normal((n,q)),1.2,mode='wrap'); nz/=nz.std(); R=r_*(1+.010*nz); R=np.broadcast_to(R,(n,q)).copy(); Z=np.broadcast_to(Zt,(n,q)).copy(); Z[0]+=.10*np.sin(an*2+1)+.04*np.sin(an*7); Z[-1]+=.14*np.sin(an+2)+.05*np.sin(an*6); R0=np.zeros((1,q)); X=np.concatenate([np.zeros((1,q)),R*np.cos(an),np.zeros((1,q))]); Y=np.concatenate([np.zeros((1,q)),R*np.sin(an),np.zeros((1,q))]); Z=np.concatenate([np.full((1,q),Z[0].mean()),Z,np.full((1,q),Z[-1].mean())]); o=malla('testigo',np.stack([X,Y,Z],-1),rej(n+2,q)[:,::-1],m); return o
if T0=='darwin':   # 30.9: cae el retrato; 34.1 tres rutas; 36.3 fin
    MA=papel(TX+'mapa.jpg',Wm,curva=.02); MA.location=(0,0,0); DA=papel(TX+'p_darwin.jpg',3.6,curva=.16,seed=3); roj=mat('tinta','d8321a',.35,'d8321a',.25); lampara(-7.6,4.6)
    RT=[linea(curvar([enmapa(a,b) for a,b in R]),roj,.03) for R in([(0,50),(-12,38),(-18,15),(-5,-15),(18,-37),(60,-40),(115,-42),(150,-41),(172,-25),(179,-8.5)],[(151,-34),(160,-28),(170,-18),(179,-8.5)],[(151,-34),(158,-22),(168,-12),(179,-8.5)])]; 
    PIN=tubo('pin',[(0,0,0),(0,0,.5),(0,0,.52),(0,0,.62),(0,0,.78),(0,0,.86)],[.012,.016,.07,.13,.12,.01],roj,24)
    K=[(0,-.8,-5.2,6.2, -1.3,.3,0, 40,.05),(3.0,-.3,-5.6,5.0, -1.0,.4,0, 40,-.02),(3.9,2.5,-5.4,5.0, 2.6,-.6,0, 34,.02),(5.8,5.2,-3.6,2.6, 5.5,-.7,.1, 38,0)]
    def an(t):
        cae(DA,t,.05,(-1.3,.5,.10),.10,6,(-3,-5),.5)
        for c,(a,b) in zip(RT,((2.9,1.9),(3.5,1.2),(3.9,1.0))): c.bevel_factor_end=max(.0001,S((t-a)/b))
        u=(t-4.5)/.28; PIN.location=(*enmapa(179,-8.5)[:2],.03+5*(1-min(1,max(0,u)))**2) if u>0 else (0,0,-9)
    camara(CO,K,DUR,f=3.5,golpes=((.55,.008),(4.78,.006)))
elif T0=='vaso':   # 90.3: marca del vaso. 92.7 idea hermosa  94.9 ni una prueba
    DA=papel(TX+'carta.jpg',7,curva=.05); DA.location=(5.5,2.2,0); DA.rotation_euler[2]=-.25; v=mat('vidrio','ffffff',.015); p=v.node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value=1; p.inputs['IOR'].default_value=1.45
    z=[0,0,.02,.5,1.6,2.7,2.72,2.7,1.6,.35,.22,.22]; R=[.01,.88,.92,.93,.98,1.05,1.03,1.0,.92,.86,.80,.01]; VA=tubo('vaso',[(0,0,a+1e-4*i) for i,a in enumerate(z)],R,v,72); ag=mat('agua','dff4ff',.0); p=ag.node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value=1; p.inputs['IOR'].default_value=1.33; AGU=tubo('liq',[(0,0,a+1e-4*i) for i,a in enumerate((.24,.24,1.0,1.7,1.72))],[.01,.79,.87,.905,.01],ag,72); AGU.parent=VA
    a=np.linspace(0,math.tau,181); rd=np.random.default_rng(2); wv=gf(rd.standard_normal(181),5,mode='wrap'); wv/=wv.std(); MC=tubo('marca',[(.9*math.cos(t)*(1+.006*w),.9*math.sin(t)*(1+.006*w),.0) for t,w in zip(a,wv)],.052*(1+.28*wv*np.sin(a*.5)**2),ag,12); MC.scale=(1,1,.55)
    got=[]
    for k in range(16): bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=r.uniform(.03,.10),location=(r.choice((-1,1))*r.uniform(1.1,2.6),r.uniform(-1.6,1.6),0)); o=bpy.context.object; o.scale.z=.5; o.data.materials.append(ag); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool))
    K=[(0,2.2,-4.6,2.4, 0,0,.8, 42,.0),(1.6,1.2,-3.9,3.0, 0,0,.1, 42,.02),(4.4,.2,-2.6,5.0, 0,0,0, 42,0),(7.5,0,-.05,5.2, 0,0,0, 42,0)]
    def an(t): u=S((t-.35)/1.25); VA.location=(2.2*u**2*1.6,1.0*u,6.5*u**1.3); VA.rotation_euler=(0,.25*math.sin(math.pi*u),0)
    camara(CO,K,DUR,f=4,foco=lambda t:(0,-.2,.05)); lampara(-5.4,3.4); s.cycles.max_bounces=12; s.cycles.transmission_bounces=12; s.cycles.caustics_refractive=True
elif T0=='carta':  # 114.5-128.4 ; 119.4 ojala; 126.4 nadie contesto
    O,V_,PU=escrito('carta',7.2,9.6); O.rotation_euler[2]=.06; PL=pluma(); DA=papel(TX+'p_darwin.jpg',3.0,curva=.12,seed=3); DA.location=(-5.8,2.4,0); DA.rotation_euler[2]=.22; lampara(-6.3,-1.6+7)
    oro=mat('oro','f0b030',.25,me=1,bump=(18,.35,.01,.2)); MO=[]
    for k in range(26): o=tubo('moneda',[(0,0,-.045),(0,0,-.044),(0,0,-.03),(0,0,.03),(0,0,.044),(0,0,.045)],[.001,.36,.40,.40,.36,.001],oro,48); b_=tubo('borde',[(.30*math.cos(q),.30*math.sin(q),.045) for q in np.linspace(0,math.tau,49)],.016,oro,6); b_.parent=o; MO.append(o)
    K=[(0,1.5,-3.0,2.2, -1.5,3.2,.1, 46,.06),(4.6,.6,-2.3,3.4, -.9,2.4,0, 44,.0),(8.2,1.6,-3.3,3.6, .1,1.2,0, 42,-.03),(11.2,1.2,-6.2,5.4, .2,-.2,0, 40,0),(14.1,.4,-7.8,7.6, .1,-.3,0, 40,0)]
    fines=[json.load(open(TX+'carta.json'))]; 
    def an(t):
        u=float(np.interp(t,(0,2.4,4.8,6.4,7.3,8.4,9.2,10.3,11.3),(0,.13,.14,.34,.46,.63,.78,.9,1.0))); V_.default_value=u+.0005; p=O.matrix_world@PU(u) if 0 else V((0,0,0))+Q((0,0,1),.06)@PU(u); esc=t<11.3; w=t*23
        PL.location=p+V((0,.02*math.sin(w),.02+.02*abs(math.sin(w*.5)))) if esc else p+V((2.6*S((t-11.3)/.9),-2.6*S((t-11.3)/.9),.3*math.sin(math.pi*S((t-11.3)/.9)))); PL.rotation_euler=(.10*math.sin(w*.7)*esc+1.1*S((t-11.4)/.8)*0,.06*math.sin(w)*esc+(.95)*S((t-11.4)/.8),-.55+.5*S((t-11.4)/.8))
        for i,o in enumerate(MO):
            pi=i//13; a=t-(7.15+pi*.35+(i%13)*.06); h=.05+(i%13)*.092; x=3.9+pi*1.05; y=-1.3-.5*pi; zz=h+max(0,5-.5*60*max(0,a)**2) if a>0 else -9; fu=S((t-12.0-(i%13)*.0-pi*.18)/.45); o.location=(x+.04*math.sin(i*5)+7*fu,y+.04*math.cos(i*7),zz+.0); o.rotation_euler=(0,0,i*1.3)
    camara(CO,K,DUR,f=2.8,foco=lambda t:tuple(Q((0,0,1),.06)@PU(float(np.interp(t,(0,2.4,4.8,6.4,8.4,10.3,11.3,12.4),(0,.13,.14,.34,.63,.9,1,.5))))))
elif T0=='ruta':   # 128.4-138.3 barco de Londres a Funafuti
    MA=papel(TX+'mapa.jpg',Wm,curva=.02); roj=mat('tinta','d8321a',.35,'d8321a',.25); P=curvar([enmapa(a,b) for a,b in[(0,50.5),(-11,40),(-18,15),(-5,-15),(18,-37),(60,-40),(115,-42),(148,-40),(168,-28),(179,-8.5)]],240); L=linea(P,roj,.03); hie2=mat('casco','20242c',.4,me=.5); bl=mat('blanco','f6efdf',.5); ama=mat('chim','e8a030',.4)
    n=30; u=np.linspace(-1,1,n); an_=np.linspace(0,math.pi,12); W_=.16*np.clip(1-np.abs(u)**2.6,0,1); BA=malla('casco',[(.62*a*(1+.06*(1-math.sin(q))),w*math.cos(q),.16+.05*a*a-.14*math.sin(q)*min(1,1.2*(1-a**6))) for a,w in zip(u,W_) for q in an_],rej(n,12),hie2); cub=malla('cub',[(.62*a*1.06,y*w*.96,.155+.05*a*a) for a,w in zip(u,W_) for y in(-1,1)],rej(n,2),bl)
    PZ=[caja('cas',(-.05,0,.24),(.34,.17,.12),bl,.015),caja('cas',(.10,0,.33),(.12,.13,.08),bl,.01),tubo('ch',[(-.10,0,.28),(-.11,0,.52),(-.11,0,.53)],[.045,.04,.035],ama,16),tubo('m1',[(.34,0,.15),(.34,0,.75)],[.014,.006],bl,8),tubo('m2',[(-.38,0,.15),(-.38,0,.68)],[.014,.006],bl,8)]; B0=D.objects.new('barco',None); s.collection.objects.link(B0)
    for o in [BA,cub]+PZ: o.parent=B0
    B0.scale=(1.25,)*3; mh_=mat('humo','ffffff',1); mh_.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.35; HU=[]
    for k in range(16): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); o=bpy.context.object; o.data.materials.append(mh_); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool)); HU.append(o)
    PIN=tubo('pin',[(0,0,0),(0,0,.5),(0,0,.52),(0,0,.62),(0,0,.78),(0,0,.86)],[.012,.016,.07,.13,.12,.01],roj,24); pos=lambda t:S((t-.5)/5.9)
    def pt(u): i=min(max(u,0),1)*(len(P)-1); k=min(int(i),len(P)-2); return V(P[k]).lerp(V(P[k+1]),i-k)
    K=[]
    for t_ in(0,1.6,3.2,4.8,6.2): q=pt(pos(t_)+.02); K.append((t_,q.x*.96+1.0,q.y-2.9,2.5,q.x*.97+.2,q.y+.15,.1,40,.03*math.cos(t_*2)))
    f_=enmapa(179,-8.5); K+=[(7.6,f_[0]+.2,f_[1]-1.9,2.6,f_[0]-.1,f_[1],0,42,0),(10.1,f_[0],f_[1]-.05,.42,f_[0],f_[1],0,44,0)]
    def an(t):
        u=pos(t); L.bevel_factor_end=max(.0001,u); p=pt(u); d=pt(u+.012)-pt(u-.012); B0.location=p+V((0,0,.02+.02*math.sin(t*7))); B0.rotation_euler=(.06*math.sin(t*4.2),.05*math.sin(t*5.1),math.atan2(d.y,d.x)) if u<.995 else B0.rotation_euler; fu=S((t-6.7)/.5); B0.scale=(1.25*(1-fu)+.001,)*3
        for i,o in enumerate(HU):
            a=(t*1.1+i/16)%1; q=pt(u-.055*a*(u<.99)); o.location=q+V((-.12,.05*math.sin(i*4)*a,.62+.85*a)); o.scale=((.05+.16*a)*(1-fu)*(t>.3)+.0001,)*3
        k=(t-6.9)/.28; PIN.location=(f_[0],f_[1],.03+5*(1-min(1,max(0,k)))**2) if k>0 else (0,0,-9); k2=S((t-8.3)/.5); PIN.location.z+=6*k2
    camara(CO,K,DUR,f=3.2,res=(40,12.5),golpes=((7.18,.006),))
elif T0=='gente':  # 173 equipo; 175.9 David; 178.6 bultos; 180.7 mina de oro; 185.1 Cara; 188.4
    PP=[(papel(TX+'campamento.jpg',5.2,seed=2),.1,(-3.6,2.2,.02),.12),(papel(TX+'grupo.jpg',5.0,seed=5),2.3,(.2,-.2,.10),-.04),(papel(TX+'pastor.jpg',4.6,seed=8),5.5,(5.0,2.4,.03),-.16)]; lampara(-7.4,5.6); oro=mat('oro','f0b030',.22,me=1,bump=(12,.35,.01,.2)); MO=tubo('moneda',[(0,0,-.06),(0,0,-.059),(0,0,-.04),(0,0,.04),(0,0,.059),(0,0,.06)],[.001,.50,.55,.55,.50,.001],oro,64); b_=tubo('borde',[(.42*math.cos(q),.42*math.sin(q),.06) for q in np.linspace(0,math.tau,49)],.02,oro,6); b_.parent=MO; est=malla('est',[(.28*(1 if i%2 else .45)*math.cos(i*math.pi/5),.28*(1 if i%2 else .45)*math.sin(i*math.pi/5),.062) for i in range(10)]+[(0,0,.10)],[(i,(i+1)%10,10) for i in range(10)],oro,False); est.parent=MO; LU=lupa(0,0,-.5)
    CJ=[]; mb_=madera('cajon','b07a42','e0b26c',(.8,6,6))
    for k in range(30):
        w,d_,h_=r.uniform(.45,.8),r.uniform(.45,.7),r.uniform(.3,.5); o=caja('cajon',(0,0,0),(w,d_,h_),mb_,.02)
        for z_ in(-.3,.3): q=caja('fleje',(0,0,z_*h_),(w+.03,d_+.03,.05),hie,.004); q.parent=o
        CJ.append((o,(r.uniform(3.3,6.6),r.uniform(-3.4,.2)),h_,r.uniform(-.4,.4)))
    alt={}; 
    for i,(o,(x,y),h_,z_) in enumerate(CJ):
        c_=(round((x-3.3)/.85),round((y+3.4)/.8)); z0=alt.get(c_,0); alt[c_]=z0+h_; CJ[i]=(o,(3.3+c_[0]*.85,-3.4+c_[1]*.8,z0+h_/2),h_,z_*.4)
    cD=(.10,-.05); cC=(1.35,-.35)   # caras aproximadas en la foto
    K=[(0,-5.0,-3.4,3.6, -3.3,2.0,0, 42,.05),(2.3,-2.6,-4.4,4.0, -1.2,1.,0, 40,0),(3.4,.3,-3.8,3.5, .25,.2,.1, 46,-.02),(5.3,.5,-3.3,3.0, .35,.1,.1, 48,.0),(6.1,4.2,-7.4,3.4, 4.6,-1.2,.5, 38,.02),(7.6,3.4,-6.6,3.0, 4.2,-1.4,.5, 38,0),(8.7,2.0,-6.6,1.7, 2.1,-3.2,.5, 46,.0),(11.5,1.5,-6.3,1.5, 2.0,-3.2,.35, 46,.02),(12.6,1.2,-3.3,3.2, 1.3,-.3,.1, 50,-.02),(17.1,1.45,-2.3,2.5, 1.45,-.2,.1, 52,0)]
    def an(t):
        for o,t0,p,z in PP: cae(o,t,t0,p,z,6,(3,-6),.5)
        for i,(o,p,h_,z_) in enumerate(CJ):
            a=t-5.25-i*.055; zc=max(0,5-32*max(0,a)**2); af=a-.395; o.location=(p[0],p[1],p[2]+zc+(.05*abs(math.sin(af*18))*math.exp(-af*9) if af>0 else 0)) if a>0 else (0,0,-9); o.rotation_euler=(0,0,z_)
        a=t-8.0; u=S(a/3.4); g_=26*(1-math.exp(-a*.75)) if a>0 else 0; inc=math.pi/2*(1-S((a-1.9)/1.3))+.0; 
        MO.location=(2.0,-3.2,.06+.49*math.sin(max(inc,0))+3*(1-min(1,max(0,a/.3)))) if a>0 else (0,0,-9); MO.rotation_euler=(inc,0,g_)
        k=S((t-12.0)/1.0); q=S((t-2.9)/.8)*(1-S((t-5.1)/.6)); LU.location=(-.05*q+1.55*k+(1-max(q,k))*9,-.02*q-.35*k-(1-max(q,k))*6,.55)
    camara(CO,K,DUR,f=3.2,golpes=((.6,.006),(2.8,.007),(5.75,.01),(6.2,.006)))
elif T0=='cuaderno': # 200.7 (rey) ... 209.4 y bajaban; 212.7 19 m; 216.4 6 dias; 218.4 diamantes; 219.7 caldera
    O,V_,PU=escrito('cuaderno',7.2,9.6,'1d2b55'); PL=pluma(); F1=papel(TX+'nativos.jpg',5.6,seed=6); F2=papel(TX+'gente.jpg',5.4,seed=9); lampara(-7.0,5.2)
    K=[(0,-7.6,-3.6,3.4, -6.6,1.6,.1, 42,.05),(3.6,-5.6,-3.4,3.2, -5.4,1.4,0, 46,.0),(5.0,-4.4,-4.6,4.2, -3.6,.6,0, 40,.02),(6.6,-1.3,-3.2,3.6, -1.0,2.5,0, 42,-.02),(11.4,-.2,-2.6,3.0, -.1,1.6,0, 44,0)]
    def an(t):
        cae(F1,t,.0,(-6.6,1.4,.02),.10,5,(-3,-5),.45); cae(F2,t,3.7,(-5.6,-2.4,.08),-.12,5,(-3,-5),.45); u=float(np.interp(t,(5.6,7.6,8.6,10.6,11.4),(0,.14,.30,.40,.5))) if 0 else float(np.interp(t,(5.2,6.9,9.2,11.2),(0,.17,.36,.52))); V_.default_value=u+.0005; w=t*24; PL.location=PU(u)+V((0,.02*math.sin(w),.02+.02*abs(math.sin(w*.5)))); PL.rotation_euler=(.1*math.sin(w*.7),.06*math.sin(w),-.55)
    camara(CO,K,DUR,f=3.,golpes=((.45,.006),(4.15,.006)))
elif T0=='diamantes': # 286.9-295: la corona y los diamantes que se van
    dia=mat('diamante','ffffff',.0); p=dia.node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value=1; p.inputs['IOR'].default_value=2.0; cor=D.objects.new('cor',None); s.collection.objects.link(cor); ac=mat('acero','7d828c',.28,me=1,bump=(14,.3,.01,.3)); q=tubo('corona',[(0,0,z) for z in(.0,.001,.25,.3,1.6,1.62,1.621,1.6)],[.72,1.05,1.05,.96,.96,.9,.76,.70],ac,72); q.parent=cor
    def gema(m,e):
        n=8; co=[(e*.55*math.cos(i*math.tau/n),e*.55*math.sin(i*math.tau/n),e*.34) for i in range(n)]+[(e*math.cos(i*math.tau/n+.39),e*math.sin(i*math.tau/n+.39),0) for i in range(n)]+[(0,0,-e*1.0)]; fa=[tuple(range(n))]+[(i,n+i,n+(i+1)%n) for i in range(n)][:0]; 
        for i in range(n): a=n+(i-1)%n; b=n+i; fa+=[(i,a,b),(i,b,(i+1)%n),(a,2*n,b)]
        return malla('gema',co,fa,m,False)
    GE=[]; RZ=random.Random(6)
    for k in range(10): o=gema(dia,.17); GE.append((o,k*math.tau/10,RZ.uniform(.6,1.1),RZ.uniform(-1,1),RZ.uniform(-1,1)))
    cor.location=(0,0,2.2); cor.rotation_euler=(math.pi*.5+.55,0,0); E=papel(TX+'cuaderno.jpg',7.2,curva=.05); E.location=(-4.5,3.2,0); E.rotation_euler[2]=.2; lampara(-6.4,5.0); D.lights['p'].energy=3200
    from mathutils import Euler,Matrix
    def MC(t): return Matrix.Translation((0,.4,1.55+.02*math.sin(t)))@Euler((-.95,0,0)).to_matrix().to_4x4()@Euler((0,0,2.2*t*(1-.45*S(t/7)))).to_matrix().to_4x4()
    K=[(0,.9,-3.2,1.9, .1,-.2,1.2, 46,.04),(4.8,-.5,-3.1,1.5, 0,-.2,.9, 46,-.02),(5.8,-.3,-3.0,1.1, .1,-.8,.35, 50,0),(8.6,.5,-2.9,.7, .2,-1.1,.15, 56,0)]
    def an(t):
        M_=MC(t); cor.matrix_world=M_
        for i,(o,a,v,b,c_) in enumerate(GE):
            tc=.5+i*.47 if i<9 else 5.3; loc=V((.89*math.cos(a),.89*math.sin(a),-.04))
            if t<tc: o.matrix_world=M_@Matrix.Translation(loc)@Euler((math.pi,0,a)).to_matrix().to_4x4()
            else:
                P=(MC(tc)@Matrix.Translation(loc)).to_translation(); u=t-tc; z0=P.z-.10; tf=math.sqrt(2*z0/9.8); k=min(u,tf); q=max(0,u-tf); de=(1-math.exp(-q*3.2))*.5*v; p=V((P.x+b*.5*k+b*de,P.y-.5*k-de*.9,.10+z0-4.9*k*k+.3*abs(math.sin(q*9))*math.exp(-q*5))); o.matrix_world=Matrix.Translation(p)@Euler((9*b*k+2.5*b*de+.9*(1-math.exp(-q*4))*0,7*c_*k+2*de,a)).to_matrix().to_4x4()
            po=S((t-tc-1.2)/.5) if i<9 else 0; o.scale=(max(.001,1-po),)*3
    camara(CO,K,DUR,f=3.2,foco=lambda t:(.2,-.55,1.0) if t<5 else (.2,-1.1,.15))
elif T0=='basalto': # 318.9 ... 320.9 saca otra cosa 322.9 negra 324 basalto 325 volcan 326.1 Darwin tenia razon 327.5
    bas=mat('basalto','17161a',.55,bump=(10,1.,.035,.5)); cal=mat('caliza','ead6b4',.85,bump=(6,1.,.05,.28)); poroso(cal,2.4); poroso(bas,5.); TE=[carbon(.5,2.1,cal,k) for k in range(5)]; BA=carbon(.5,2.3,bas,9); DA=papel(TX+'p_darwin.jpg',4.3,curva=.12,seed=3); lampara(-6.6,4.8); punto((-3.5,-5.5,3.5),260,(1,.8,.6),.5)
    K=[(0,2.5,-5.4,3.3, .6,.3,.4, 42,.04),(1.8,1.6,-4.6,2.3, .6,-.6,.5, 42,0),(3.3,-2.6,-5.0,2.5, .2,-1.7,.45, 46,-.02),(6.3,-2.1,-4.3,1.9, .25,-1.7,.45, 50,0),(7.4,-2.0,-4.4,3.6, -2.2,1.2,.1, 42,.02),(10.8,-2.1,-2.6,3.5, -2.3,1.6,.1, 46,0)]
    def an(t):
        for k,o in enumerate(TE): u=S((t-.05-k*.10)/.55); o.location=(.9+.02*k+5*(1-u)*1.6,2.1-k*1.06+.0,.5); o.rotation_euler=(0,math.pi/2,0); o.rotation_euler[0]=0; o.rotation_euler=(-(1-u)*9,math.pi/2,0)
        u=S((t-2.0)/1.35); BA.location=(.3-7.*(1-u),-1.9,.5); BA.rotation_mode='XYZ'; BA.rotation_euler=(math.pi/2,0,0) if 0 else (math.pi/2,(7.*(u-1))/.5*-1*-1,0); DA.location=(-2.5,1.6,.02); DA.rotation_euler[2]=.08
    camara(CO,K,DUR,f=3.,foco=lambda t:(.6,-.8,.9) if t<2 else (.1,-2.2,.8) if t<6.8 else (-2.3,1.9,.1))
elif T0=='constit': # 434-442
    O=papel(TX+'constit.jpg',7.2,curva=.05); se=mat('lacre','b3121a',.28); SE=tubo('lacre',[(0,0,0),(0,0,.02),(0,0,.16),(0,0,.2),(0,0,.201),(0,0,.202)],[.01,.78,.80,.66,.56,.001],se,64); mg=madera('mango','4a2412','8a4a26',(3,3,.6)); MG=tubo('sello',[(0,0,z) for z in(.15,.16,.5,.6,.9,1.6,2.3,2.7,2.8)],[.01,.56,.56,.30,.24,.34,.46,.30,.01],mg,40); lampara(-6.8,5.0)
    K=[(0,.8,-5.6,4.4, .0,2.2,0, 42,.04),(3.3,.3,-5.2,5.0, 0,.7,0, 42,0),(5.4,1.6,-7.0,3.0, .7,-2.2,.3, 44,-.03),(8.2,.9,-7.4,5.0, .3,-1.0,0, 42,0)]
    def an(t): u=S((t-3.9)/.42)**1.6; v=S((t-5.3)/.9); MG.location=(1.9,-3.2,7*(1-u)+6*v); MG.rotation_euler=(0,.3*v,0); k=S((t-4.25)/.22); SE.location=(1.9,-3.2,.02); SE.scale=(.01+k*.99,)*2+(k+.001,)
    camara(CO,K,DUR,f=3.5,foco=lambda t:(0,1.8-.9*min(t,3),0) if t<3.8 else (1.5,-2.8,.2),golpes=((4.3,.014),))
if T0=='granito':  # 138.3-142.6
    gr=mat('granito','8f8a90',.55,bump=(30,.5,.02,.55)); gb=mat('granito2','c9a9a0',.6,bump=(11,.7,.03,.5)); no=D.nodes if 0 else None; BL=cascote(3,gb); BL.hide_render=False; BL.scale=(2.6,2.2,2.2); BL.location=(0,0,1.1); ac=mat('acero','8a8f99',.22,me=1,bump=(9,.15,.01,.2)); C_=tubo('cano',[(0,0,0),(0,0,.01),(0,0,4),(0,0,9)],.30,ac,32); CR_=rueda(.36,9,1.4,mat('br','c98a4a',.32,'ff4a00',.3,me=.9),rayos=0); CR_.parent=C_; CR_.location=(0,0,.12); CH=mat('chispa','ffb04a',.5,'ff8010',14); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); c0=bpy.context.object; c0.data.materials.append(CH); CI=[(inst(c0,(0,0,-9)),r.random(),r.random()*6.28,r.uniform(.6,1.4)) for _ in range(110)]; pz=[cascote(50+k,gb) for k in range(6)]; PZ=[(inst(pz[k%6],(0,0,-9)),r.random(),r.random()*6.28,r.uniform(.04,.13)) for k in range(70)]; lampara(-6.6,4.6); LC=punto((0,-.9,2.4),0,(1,.5,.15),.2)
    K=[(0,2.6,-5.8,3.8, 0,0,2.0, 40,.04),(2.4,1.0,-4.9,3.2, 0,0,1.9, 44,0),(4.6,-1.8,-5.2,3.4, 0,0,1.8, 42,-.03)]
    from mathutils.bvhtree import BVHTree
    top_=max((BL.matrix_basis@v.co).z if 0 else v.co.z*2.2+1.1 for v in BL.data.vertices if math.hypot(v.co.x*2.6,v.co.y*2.2)<.5)
    def an(t):
        z=float(np.interp(t,(0,.5,4.6),(top_+2.2,top_,top_-1.35))) if t>.0 else 9; C_.location=(.012*math.sin(t*90),0,z); C_.rotation_euler[2]=t*13; on=t>.5; LC.data.energy=130*on*(1+.4*noise.noise((t*12,0,0))); LC.location=(0,-.8,top_+.3)
        for o,f_,a,v in CI: q=(t*1.9*v+f_)%1; o.location=((.36+1.9*q*v)*math.cos(a),(.36+1.9*q*v)*math.sin(a),top_+.05+1.5*q-2.6*q*q) if on else (0,0,-9); o.scale=(.022*(1-q)+.001,)*3
        for o,f_,a,e in PZ: q=(t*1.0+f_)%1; o.location=((.4+1.2*q)*math.cos(a),(.4+1.2*q)*math.sin(a),top_+1.1*q-2.4*q*q) if on else (0,0,-9); o.scale=(e,)*3; o.rotation_euler=(q*9,a,q*5)
    camara(CO,K,DUR,f=3.5,foco=lambda t:(0,-.5,2.2),golpes=((.5,.012),(1.4,.004),(2.6,.004)))
elif T0=='comparan':  # 377.2-390.2: 377 lo raro; 378.4 2018 comparan fotos de 101 islas; 384 el mar subio; 388 islas mas chicas
    FO=[]; lampara(-7.8,6.4); LU=lupa(0,0,-.6)
    for k in range(12):
        x,y=-5.4+3.6*(k%4),3.0-3.3*(k//4); N_=papel(TX+f'is{k%11}.jpg',3.1,curva=.08,seed=k); V0=papel(TX+f'is{k%11}.jpg',3.1,curva=.08,seed=k+40); mm_=V0.data.materials[0].node_tree; p_=mm_.nodes['Principled BSDF']; sr=p_.inputs['Base Color'].links[0].from_socket; hs=mm_.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=0; hs.inputs['Value'].default_value=1.0; mm_.links.new(sr,hs.inputs['Color']); gm=mm_.nodes.new('ShaderNodeMix'); gm.data_type='RGBA'; gm.blend_type='MULTIPLY'; gm.inputs[0].default_value=1; gm.inputs[7].default_value=(1,.86,.68,1); mm_.links.new(hs.outputs[0],gm.inputs[6]); mm_.links.new(gm.outputs[2],p_.inputs['Base Color']); FO.append((V0,N_,x,y,r.uniform(-.09,.09),r.uniform(-.1,.1)))
    K=[(0,-5.2,-1.4,3.4, -4.6,2.2,0, 40,.05),(2.4,-2.6,-3.2,4.4, -2.2,1.6,0, 38,.0),(5.2,1.2,-5.8,7.0, .2,.0,0, 36,-.02),(7.2,1.4,-3.4,3.1, 1.7,-.2,.1, 44,.0),(10.4,1.9,-3.1,2.8, 2.0,-.25,.1, 46,.0),(13.3,.2,-4.8,7.6, .2,-.2,0, 38,-.03)]
    def an(t):
        for k,(a,b_,x,y,z1,z2) in enumerate(FO): cae(a,t,.05+k*.13,(x,y,.015+.002*k),z1,5,(2,-5),.42); cae(b_,t,2.3+k*.19,(x+.16,y-.12,.07+.002*k),z2,5,(-2,-5),.42)
        k=S((t-5.6)/1.0)*(1-S((t-10.6)/1.0)); LU.location=(1.8+.35*math.sin(t*1.3)+8*(1-k),-.3+.15*math.sin(t*1.9)-7*(1-k),.5)
    camara(CO,K,DUR,f=3.6)
if T0=='borra':   # Short 2, final: el mapa y el circulo vacio
    MA=papel(TX+'mapa.jpg',Wm,curva=.02); roj=mat('tinta','d8321a',.35,'d8321a',.25); e_=V(enmapa(162.3,11.5)); rg=random.Random(3); C_=linea([(e_.x+(.42+.02*i/30)*math.cos(i/24*math.tau+.5),e_.y+(.40-.02*i/30)*math.sin(i/24*math.tau+.5),.055) for i in range(29)],roj,.022); LU=lupa(0,0,-.9); K=[(0,e_.x-2.2,e_.y-5.2,7.,e_.x-.8,e_.y-.6,0,30,.1),(4.,e_.x,e_.y-.9,1.9,e_.x,e_.y,0,30,0)]
    def an(t): C_.bevel_factor_end=max(.0001,S((t-.9)/1.0)); k=S((t-1.7)/.9); LU.location=(e_.x+4*(1-k),e_.y-4*(1-k),.45); LU.scale=(.42,)*3
    camara(CO,K,DUR,f=4,foco=lambda t:tuple(e_))
if T0=='avion':   # 417.9-427.2 : 420.4 irse; sorteo para Australia; 424.9 280 por año
    MA=papel(TX+'mapa.jpg',Wm,curva=.02); roj=mat('tinta','d8321a',.35,'d8321a',.25); f_=V(enmapa(179,-8.5)); PIN=tubo('pin',[(0,0,0),(0,0,.5),(0,0,.52),(0,0,.62),(0,0,.78),(0,0,.86)],[.012,.016,.07,.13,.12,.01],roj,24); PIN.location=(f_.x,f_.y,.03); bl=mat('pap','fbf7ec',.6); AV=[]
    for k in range(26):
        o=malla('avion',[(.34,0,.02),(-.26,-.24,.07),(-.26,-.03,.05),(-.26,0,-.07),(-.26,.03,.05),(-.26,.24,.07)],[(0,1,2),(0,2,3),(0,3,4),(0,4,5)],bl,False); AV.append((o,1.9+.9*(k/25)**.6*3.4+(0 if k else -.1),r.uniform(0,1),(r.uniform(115,150),r.uniform(-35,-14))))
    TK=[]; num=D.curves.new('t','FONT'); num.body='280 por año'; num.size=.60; num.extrude=.03; num.bevel_depth=.006; num.align_x='CENTER'; num.font=D.fonts.load(os.path.dirname(os.path.abspath(__file__))+'/fu/InterDisplay-Black.otf'); oN=D.objects.new('t',num); s.collection.objects.link(oN); num.materials.append(roj); oN.rotation_euler=(.35,0,0); cN=V(enmapa(150,-43)); oN.location=(cN.x,cN.y,.15)
    K=[(0,f_.x+.9,f_.y-3.4,1.9, f_.x-.2,f_.y+.2,.3, 40,.03),(2.2,f_.x+.3,f_.y-3.4,2.1, f_.x-.5,f_.y-.1,.2, 40,0),(5.0,4.2,-4.9,3.2, 3.6,-1.5,0, 38,-.03),(9.4,3.6,-5.6,3.7, 3.7,-1.55,0, 38,0)]
    def an(t):
        for o,t0,v,(l,b) in AV:
            u=(t-t0)/1.9; q=V(enmapa(l,b)); 
            if u<0: o.location=(0,0,-9); continue
            k=S(u); p=f_.lerp(q,k); d=q-f_; o.location=(p.x+.5*(v-.5)*math.sin(math.pi*k),p.y+.3*math.sin(math.pi*k),.14+1.25*math.sin(math.pi*min(1,k))*(1+.3*v)); o.rotation_euler=(.35*math.sin(t*3+v*9)*(k<1),-.5*math.cos(math.pi*k)*(k<1),math.atan2(d.y,d.x)+.1*math.sin(t*2+v*5)*(k<1)); o.scale=(.9,)*3
        e=max(.001,brote((t-7.0)/.6)); oN.scale=(e,)*3
    camara(CO,K,DUR,f=3.4)
A['N']=int(DUR*24); rinde(A,an)
