# Modelo D/F: un islote sobre el arrecife. crece / marea / suelo / bomba. 1 unidad = 10 m (bomba: 1 unidad = 30 m)
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
A=args(); s,CO=inicia(A,.18); r=random.Random(12); g=np.random.default_rng(12); T0=A['toma'] or 'crece'; DUR=dict(crece=11.4,marea=16.9,suelo=7.6,bomba=18.)[T0]
n=640; LX=70.; ax=np.linspace(-1,1,n); ax=np.sign(ax)*np.abs(ax)**1.35*LX; X,Y=np.meshgrid(ax,ax)
def rui(sg,k): a=gf(np.random.default_rng(k).standard_normal((n,n)),sg,mode='wrap'); return a/a.std()
n1,n2,n3=rui(28,1),rui(8,2),rui(1.6,3); 
TH=np.arctan2(Y,X)
def radio(th,gr): b=1+.16*np.cos(2*th+.5)+.10*np.cos(3*th+1.2)+.05*np.cos(7*th); return 15*b*np.array([1,1])[0]*(1+gr*(.10+.16*np.clip(np.cos(th+.7),0,1)))
EX=1.45   # alargado
RR=np.hypot(X/EX,Y); TE=np.arctan2(Y,X/EX)
def alto(gr): 
    R=radio(TE,gr); d=(R-RR); pl=.62*S_((d+.6)/3.2)*(.72+.28*np.clip(d/6,0,1)); berma=.22*np.exp(-((d-2.1)/.9)**2); pfl=-.55-.25*n1*.3-.16*np.maximum(n2,0)-.02*n3; bor=68 if 0 else 46; ext=np.clip((Y*-.35+X*.94-34)/16,0,1); ext=np.maximum(ext,np.clip((np.hypot(X,Y)-(44 if T0!='bomba' else 50))/14,0,1)); z=pfl-7*ext**1.5; return np.where(d>-.6,np.maximum(z,-.55+(pl+berma)*1.55+.02*n3+.05*n2*.5),z),d
def S_(x): x=np.clip(x,0,1); return x*x*(3-2*x)
MS=mat('isla',vc='c',ru=.92,bump=(3.2,.5,.05,.14)); SU=malla('isla',np.stack([X,Y,X*0],-1),rej(n,n)[:,::-1],MS,True,np.ones((n,n,3))*.5); lc=lambda h:lin(h)
AW=mat('agua',vc='c',ru=.07,bump=(1.1,.26,.06)); b=AW.node_tree.nodes['Principled BSDF']; b.inputs['IOR'].default_value=1.33; at_=AW.node_tree.nodes.new('ShaderNodeAttribute'); at_.attribute_name='al'; AW.node_tree.links.new(at_.outputs['Fac'],b.inputs['Alpha']); OL=[q for q in AW.node_tree.nodes if q.type=='TEX_NOISE'][0]; OL.noise_dimensions='4D'
AG=malla('agua',np.stack([X,Y,X*0],-1),rej(n,n)[:,::-1],AW,True,np.ones((n,n,3))*.5); AG.data.attributes.new('al','FLOAT','POINT'); malla('lejos',[(-900,-900,-.1),(900,-900,-.1),(900,900,-.1),(-900,900,-.1)],[[0,1,2,3]],mat('mar','0a4fb4',.07,bump=(.5,.25,.1))) if T0!='x' else None
PLAT=[None]
def pone(gr,niv,t,verde=1.,plat=0.,linea=0.):
    z,d=alto(gr); 
    nuevo=np.clip((radio(TE,gr)-RR)-(radio(TE,gr)-radio(TE,0)),-9,9)   # distancia a la costa vieja
    veg=np.clip((nuevo-3.6+.9*n2)/1.2,0,1)[...,None]*verde; a=lc('fbe9c2')*(1+.03*n3[...,None]+.04*n2[...,None]); nue=np.clip(-nuevo/.6,0,1)[...,None]; a=a*(1-nue)+lc('fff6e2')*(1+.05*n3[...,None])*nue; moj=np.clip(1-(z-niv)/.14,0,1)[...,None]; c=a*(1-veg)+lc('4f8f2c')*(1+.18*n2[...,None])*veg; 
    cor=np.clip((n2+.4*n3-.5)/.6,0,1)[...,None]; fo=lc('dfe3b8')*(1-cor)+lc('a5643f')*cor; sub=(z<niv-.03)[...,None]; c=np.where((d<-.5)[...,None],fo,c); c=c*(1-.32*moj*(~sub))
    if plat: z2,c2=plat_(z,c,plat,t); z,c=z2,c2
    me=SU.data; me.vertices.foreach_set('co',np.stack([X,Y,z],-1).astype('f4').ravel()); pinta(me,np.maximum(c,0)); me.update()
    ola=.035*np.sin(1.15*(X*.94-Y*.35)+1.9*t+.8*n1)+.02*np.sin(2.3*(X*.4+Y*.9)-2.6*t+n2); w=niv+ola*np.clip((niv-z)/.5,.15,1); p=np.clip((niv-z)/6.5,0,1)[...,None]; cw=lc('22ead2')*(1-p**.55)+lc('0a4fb4')*p**.55
    orl=np.clip(1-np.abs(niv-z-.05-.05*np.sin(1.3*t+2*n1))/.085,0,1)*(z<niv+.05)*np.clip(1-(d-2.5)/1.5,0,1); rom=np.exp(-(((X*.94-Y*.35)-34-1.2*n1-1.6*np.sin(.9*t+n2*.6))/1.1)**2)*np.clip(.5+.8*n3,0,1); rom+=np.exp(-(((X*.94-Y*.35)-29.5-1.5*n1-((t*2.4)%7))/.7)**2)*np.clip(.3+.6*n2,0,1)*.6; rom=gf(rom,1.3)*.55 if T0=='bomba' else rom; f=np.clip(orl*.95+rom*np.clip((niv-z)*4,0,1),0,1)[...,None]; cw=cw*(1-f)+f; al=np.clip(.26+.72*p[...,0]**.6+f[...,0],0,.98)
    me=AG.data; me.vertices.foreach_set('co',np.stack([X,Y,w],-1).astype('f4').ravel()); pinta(me,cw); me.attributes['al'].data.foreach_set('value',al.astype('f4').ravel()); me.update(); OL.inputs['W'].default_value=t*.55
    return z
def zen(z,x,y): i=int(np.argmin(abs(ax-y))); j=int(np.argmin(abs(ax-x))); return float(z[i,j])
z0,d0=alto(0); mt=mat('tronco','8a6a4a',.9,bump=(14,.5,.05,.2)); mh=mat('hoja','3f9a2e',.45,bump=(3,.2,.02,.35)); PL=[palma(r,h,mt,mh) for h in(7.5,9.5,11,8.3)]; CP=[palma(random.Random(70+k),1.1,mt,mat('hojab',h,.45)) for k,h in enumerate(('3f9a2c','5aa634','2c7f34'))]+[copa(k,mat('mata',h,.7,bump=(5,1,.3,.4))) for k,h in enumerate(('2f8f3a','4f9a3a'))]
pj=mat('paja','caa25a',.9,bump=(22,.9,.06,.3)); CH=[mat('chapa',h,.4,me=.2,bump=(6,.1,.01,.1)) for h in('e8eef2','3f8fc4','c9563c','6fae8a','e9c46a')]; PR=[mat('pared',h,.75) for h in('f6efdf','bfe3ea','f7d9a8','f3c4b8')]; ve=mat('ventana','2a3a4a',.1); VE=[]
def casa(x,y,rz,e=1.):
    b_=zen(z0,x,y); G_=D.objects.new('g',None); s.collection.objects.link(G_); G_.location=(x,y,b_); G_.rotation_euler[2]=rz; G_.scale=(e,)*3; P=r.choice(PR); pz=[caja('pa',(0,0,.20),(1.0,.72,.30),P)]; o=malla('te',[(-.6,-.5,.33),(.6,-.5,.33),(.6,.5,.33),(-.6,.5,.33),(-.6,0,.60),(.6,0,.60)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5)],r.choice(CH),False); o.modifiers.new('s','SOLIDIFY').thickness=.03; pz.append(o)
    for vx in(-.28,.28): pz.append(caja('ve',(vx,-.365,.22),(.18,.02,.14),ve))
    pz.append(caja('pu',(.0,-.365,.16),(.14,.02,.24),mat('puerta','7a4a2a',.6)))
    for a in(-.42,.42):
        for c_ in(-.28,.28): pz.append(caja('pil',(a,c_,.0),(.05,.05,.16),ma_))
    for q in pz: q.parent=G_
    return G_
ma_=mat('madera','8a5c38',.8,bump=(9,.5,.02,.3)); CASAS=[]
if T0 in('marea','suelo'):
    for x,y,z_ in((-3,-7.5,.1),(1.5,-8.6,-.2),(6,-7.2,.3),(-8,-6.2,.5),(-5.5,-3.8,-.2),(3.6,-4.2,.15),(9.8,-4.4,.6),(-.8,-4.6,.05),(-11.5,-3.6,.4),(12.5,-1.5,1.),(7.3,-1.8,.2),(-9,-.8,.3)): casa(x,y,z_,1.15); CASAS.append((x,y))
NP=dict(crece=520,marea=420,suelo=420,bomba=620)[T0]; k=0
while k<NP:
    x,y=r.uniform(-20,20),r.uniform(-15,15); i,j=int(np.argmin(abs(ax-y))),int(np.argmin(abs(ax-x))); 
    if d0[i,j]<3.4 or any(math.hypot(x-a,(y-b_)*.8)<1.35 for a,b_ in CASAS) or(T0 in('marea','suelo') and y<-2.5 and r.random()<.72): continue
    if k%5<2: inst(r.choice(PL),(x,y,z0[i,j]-.03),(r.uniform(-.1,.1),r.uniform(-.1,.1),r.random()*6.3),r.uniform(.14,.22))
    else: e=r.uniform(.25,.55); inst(CP[r.randrange(0,5)],(x,y,z0[i,j]-.05),(0,0,r.random()*6.3),e*(1 if r.random()<.7 else .7))
    k+=1
SO=sol((.60,.52,-.56),5.3,(1,.84,.62)); LM=cielo(); f=8; golpes=(); foco=None; br_=('a5d8f5',60,420,.85,.9)
if T0=='crece':   # 384.1-391 mar sube / logico; 391.3 73 crecieron; 396 olas tiran pedazos; 399 se construye sola  (desde 390.2)
    K=[(0,-16,-36,17, 0,-1,0, 30,.05),(3.6,8,-37,15, 1,-1.5,0, 30,.0),(5.8,33,-19,5.5, 17,-5,.0, 32,-.03),(8.4,31,-15,3.6, 17.5,-4.0,.1, 34,0),(11.4,18,-34,17, 2,-1,0, 30,.03)]
    th=np.linspace(0,math.tau,260); R0=radio(th,0); lb=mat('blanco','fff2c0',.5,'ffd23a',1.9); q=[(EX*a*math.cos(u)*.992,a*math.sin(u)*.992,0) for a,u in zip(R0,th)]; q=[(x,y,max(zen(z0,x,y),.0)+.16) for x,y,_ in q]; LI=D.curves.new('li','CURVE'); LI.dimensions='3D'; LI.bevel_depth=.11; sp=LI.splines.new('POLY'); sp.points.add(len(q)-1)
    for p_,v in zip(sp.points,q): p_.co=(*v,1)
    LI.materials.append(lb); oL=D.objects.new('li',LI); s.collection.objects.link(oL); BK=[coral(k,'rama',mat('resto',h,.8,bump=(30,.6,.01,.3))) for k,h in enumerate(('fff4e0','ecc9ae','efe0c6','dfa08a','d8c9b4'))]+[cascote(k,mat('resto2',h,.8,bump=(20,.6,.02,.3))) for k,h in enumerate(('fff4e0','e8d2b6','d8b9a4'))]; PE=[]
    for k in range(900):
        a=r.gauss(-.32,.20); R_=float(radio(np.array(a),1)); x1,y1=EX*(R_-r.uniform(.2,2.6))*math.cos(a),(R_-r.uniform(.2,2.6))*math.sin(a); PE.append((inst(r.choice(BK),(0,0,-99)),x1,y1,r.random(),r.uniform(.10,.42),r.uniform(-1,1)))
    zF,_=alto(1)
    def V_(t):
        g_=S((t-.9)/3.2)*.75+.25*S((t-5.6)/3.5); pone(g_,0,t); LI.bevel_factor_end=max(.0001,S((t-.1)/1.1))
        for o,x,y,u_,e,v in PE:
            t0=5.0+4.2*math.floor(u_*4)/4+.3*(u_*4%1); u=(t-t0)/1.05; 
            if u<0: o.location=(0,0,-99); continue
            k=min(1,u); ke=1-(1-k)**2; o.location=(x+7*(1-ke),y-2.6*(1-ke),zen(zF,x,y)*k+(.1-.0)*(1-k)+1.5*math.sin(math.pi*k)*(.4+.5*abs(v))+e*.3); o.scale=(e,)*3; o.rotation_euler=((1-ke)*9*v,(1-ke)*7,v*3)
elif T0=='marea':  # 401.4-418.1: 403.5 si pasa; 407.7 sube; 411.4 mas grande y aun asi inundarse; 414.2 2050 cubre la mitad
    K=[(0,16,-30,9, 1,-4,.3, 30,.04),(3.4,7,-22,3.2, 1,-5,.3, 32,.0),(8.5,-5,-18.5,1.9, 0,-5,.3, 32,-.02),(12.3,-9,-22,4.5, 0,-4,.2, 30,0),(16.9,-4,-38,21, 0,-1,0, 30,.03)]; f=9
    BO=[]; 
    for x,y in((-1.5,-9.6),(4.2,-9.9)):
        nn=20; u=np.linspace(-1,1,nn); w_=.20*np.clip(1-np.abs(u)**2.4,0,1); an_=np.linspace(0,math.pi,9); o=malla('bote',[(.9*a,w*math.cos(q),.14+.10*a*a-.17*math.sin(q)*(1-a**6)) for a,w in zip(u,w_) for q in an_],rej(nn,9),r.choice(CH),True); o.modifiers.new('s','SOLIDIFY').thickness=.02; BO.append((o,x,y))
    bid=mat('bidon','2f7fd0',.35); BI=[(tubo('bid',[(0,0,-.16),(0,0,-.159),(0,0,.159),(0,0,.16)],[.01,.11,.11,.01],bid,18),x,y) for x,y in((.3,-6.3),(-4.3,-6.0),(4.9,-5.6))]
    niv=lambda t:.02+.30*S((t-5.2)/4.0)+.27*S((t-11.6)/2.6)+.02*math.sin(t*1.4)
    def V_(t):
        N=niv(t); z=pone(1,N,t)
        for o,x,y in BO+BI: zz=zen(z,x,y); fl=N>zz+.05; o.location=(x+(.5*S((N-zz)/.5)*math.sin(t*.5+x) if fl else 0),y+(.6*S((N-zz)/.5) if fl else 0),max(zz+.03 if o.name[:3]=='bot' else zz+.17,N-.02)); o.rotation_euler=(.10*math.sin(t*1.7+x)*fl+(.18 if not fl and o.name[:3]=='bot' else 0),.06*math.sin(t*1.3)*fl,x*.7+(.12*t if fl else 0))
elif T0=='suelo':  # 427-434.4 suelo nuevo
    K=[(0,-24,-30,10, -6,-14,.2, 30,.04),(3.6,-8,-34,8.5, -3,-15,.2, 30,0),(7.6,15,-33,12.5, 0,-10,.3, 30,-.03)]; am=mat('draga','f0a020',.45,bump=(8,.2,.02,.2)); gr=mat('gris','40464f',.5,me=.6)
    x0,x1,y0,y1=-15,13,-21.5,-11.5
    def plat_(z,c,p,t):
        fr=x0-3+(x1-x0+6)*p; h=1.15; m=S_((X-x0+.0)/1.6)*S_((x1-X)/1.6)*S_((Y-y0)/1.4)*S_((y1+3.-Y)/1.0)*S_((fr-X+.6*n2)/3.4); m=np.minimum(m,1); zn=np.maximum(z,-.55+(h+.55)*m+.025*n3*m+.03*n2*m); q=np.clip((zn-z)/.25,0,1)[...,None]; c=c*(1-q)+lc('ffe7b0')*(1+.05*n3[...,None]+.05*n2[...,None])*q; return zn,c
    def niv(t): return .02+.50*S((t-4.6)/2.2)
    TU=tubo('tuberia',[(-40,-26,.12),(-30,-25,.12),(-22,-22,.3),(-19,-19,.9)],.22,am,16); ar=mat('arenac','f6d99a',.9); GR=[(inst(cascote(700+k%4,ar) if k<4 else None,(0,0,-99)) if 0 else None) for k in range(0)]; B4=[cascote(700+k,ar) for k in range(4)]; GR=[(inst(r.choice(B4),(0,0,-99)),r.random(),r.gauss(0,1),r.gauss(0,1),r.uniform(.05,.16)) for _ in range(520)]
    EXC=D.objects.new('exc',None); s.collection.objects.link(EXC); PZ=[caja('or1',(0,-.36,.14),(1.1,.22,.26),gr,.05),caja('or2',(0,.36,.14),(1.1,.22,.26),gr,.05),caja('cab',(-.05,0,.52),(.85,.66,.42),am,.04),caja('vid',(.22,-.12,.78),(.36,.34,.36),ve,.03)]; BZ=D.objects.new('bz',None); s.collection.objects.link(BZ); BZ.parent=EXC; BZ.location=(.35,.12,.55); q=tubo('pluma',[(0,0,0),(.6,0,.75),(1.15,0,.85),(1.6,0,.35)],[.09,.10,.08,.05],am,8); q.parent=BZ; q2=caja('bal',(1.65,0,.18),(.34,.40,.26),gr,.03); q2.parent=BZ
    for q in PZ: q.parent=EXC
    EXC.scale=(1.5,)*3
    def V_(t):
        p=.06+.94*S((t-.1)/5.0); N=niv(t); z=pone(1,N,t,1.,p); xs=-19; fr=x0-3+(x1-x0+6)*p
        for o,u_,a,b_,e in GR: u=(t*1.15+u_)%1; viva=t<5.4; o.location=(-18.9+5.2*u+a*.22*(.3+u),-18.9+2.6*u+b_*.22*(.3+u),.95+2.3*u-4.1*u*u) if viva else (0,0,-99); o.scale=(e,)*3; o.rotation_euler=(u*9,a*4,b_*4)
        ex=min(fr-4.2,9); ex=max(ex,-12); EXC.location=(ex,-15.2,zen(z,ex,-15.2)); EXC.rotation_euler[2]=.25+.15*math.sin(t); BZ.rotation_euler=(0,.22*math.sin(t*2.6),.5*math.sin(t*1.5))
elif T0=='bomba':  # 329.4-342.7: 334.6 habian llegado; 336.1 poco despues; explota 338.9; 340.4 ya no existe
    TB=8.9; f=11; K=[(0,-20,-50,26, 0,0,0, 30,.05),(5.2,-3,-62,16, 0,0,2, 30,.0),(8.7,2,-66,13, 0,0,4, 30,0),(10.6,4,-84,22, 0,0,10, 28,0),(13.6,3,-56,48, 0,0,0, 28,0),(18.,0,-40,54, 0,0,0, 28,0)]; golpes=((TB+.45,.02),(TB+.8,.012))
    to=mat('torre','e9e4da',.4,me=.4); caja('tinglado',(0,0,zen(z0,0,0)+1.0),(2.4,1.6,2.2),mat('chapab','dfe6ea',.4),.03); tubo('tuboh',[(1.2,0,1.0),(8,-.5,1.0),(24,-2,.9),(60,-6,.9)],.28,mat('chapab2','c9d2d8',.5),10)
    fue=D.materials.new('fuego'); fue.use_nodes=True; t_=fue.node_tree; t_.nodes.clear(); ou=t_.nodes.new('ShaderNodeOutputMaterial'); em=t_.nodes.new('ShaderNodeEmission'); nz=t_.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.inputs['Detail'].default_value=9; tc=t_.nodes.new('ShaderNodeTexCoord'); t_.links.new(tc.outputs['Object'],nz.inputs['Vector']); cr=t_.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp; e.elements[0].position=.36; e.elements[0].color=(*lin('8a1606'),1); e.elements[1].position=.68; e.elements[1].color=(*lin('fff0b0'),1); q=e.elements.new(.52); q.color=(*lin('ff6a10'),1); t_.links.new(nz.outputs[0],cr.inputs[0]); t_.links.new(cr.outputs[0],em.inputs[0]); t_.links.new(em.outputs[0],ou.inputs[0])
    def bola(sub,am_,k):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1); o=bpy.context.object; co=np.array([v.co for v in o.data.vertices]); d=np.array([sum(.55**j*abs(noise.noise(V(c)*(1.5*2**j)+V((k*7,j,0)))) for j in range(4)) for c in co]); co*=(1-.3*am_+am_*d)[:,None]; o.data.vertices.foreach_set('co',co.astype('f4').ravel()); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool)); return o
    from nube import nube; NU,NP_=nube(((-40,-40,-.02),(40,40,66)),1.)
    an_=np.linspace(0,math.tau,181); ON=malla('onda',[(a*math.cos(q),a*math.sin(q),z) for a,z in((.93,0),(.97,.035),(1.0,.05),(1.02,.0)) for q in an_],rej(4,181),mat('onda','ffffff',.9,'fff0dc',.5)); ON.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.55; LB=punto((0,-6,22),0,(1,.62,.32),8); CR=[0]
    KM=None
    if os.environ.get('CAMV')=='s2h':
        tx=D.curves.new('t','FONT'); tx.body='CASI 2 KM'; tx.size=6.2; tx.extrude=.35; tx.bevel_depth=.07; tx.align_x='CENTER'; tx.align_y='CENTER'; tx.font=D.fonts.load(os.path.dirname(os.path.abspath(__file__))+'/fu/InterDisplay-Black.otf'); KM=D.objects.new('km',tx); s.collection.objects.link(KM); KM.location=(0,1.2,.9); tx.materials.append(mat('km','fff0c4',.4,'ffd890',.9)); FL=[caja('fl',(0,-4.2,.7),(1,.35,.35),tx.materials[0])]+[caja('fl',(x_,-4.2,.7),(.4,2.6,.35),tx.materials[0]) for x_ in(-24,24)]
    def V_(t):
        if KM: k_=brote((t-13.3)/.5) if t>13.3 else 0; KM.scale=(max(.001,k_),)*3; w_=max(.001,S((t-13.2)/.9)); FL[0].scale[0]=48*w_; FL[1].location.x=-24*w_; FL[2].location.x=24*w_
        u=t-TB; cr_=S((u-.35)/.9); hv=0<u<3.5; s.render.resolution_percentage=66 if hv and A['w']>500 else 100; s.cycles.samples=min(A['sp'],8) if hv else A['sp']

        if u<=0: pone(0,0,t); [setattr(o,'hide_render',True) for o in(NU,ON)]; LB.data.energy=0; s.view_settings.exposure=.18; return
        if not CR[0]:
            CR[0]=1
            for o in D.objects:
                if o.type=='MESH' and o.data.name.split('.')[0] in('palma','mata','Icosphere','tinglado','tuboh') and o.location.z>-50 and o.data.users>0 and abs(o.location.x)<=61: o['x']=1
        for o in D.objects:
            if o.get('x'): o.hide_render=u>.30
        z,d=alto(0); rh=np.hypot(X,Y); cr2=-5.2*np.clip(1-(rh/25)**2.6,0,1)+.35*np.exp(-((rh-26.5)/2.6)**2); zc=np.where(rh<33,np.minimum(z*(1-cr_)+(-.5)*cr_,.2)+cr2*cr_,z); c=lc('efe0b8')*(1+.06*n3[...,None])*np.ones((n,n,1)); hp=np.clip(-zc/4,0,1)[...,None]; c=c*(1-hp)+lc('6a7f86')*hp; 
        if cr_>.02:
            me=SU.data; me.vertices.foreach_set('co',np.stack([X,Y,zc],-1).astype('f4').ravel()); pinta(me,c); me.update(); me=AG.data; p=np.clip(-zc/4.6,0,1)[...,None]; fo_=np.clip((rh-33)/10,0,1)[...,None]; pa=np.clip((n2+.5*n1-.3)/.8,0,1)[...,None]; pq=np.clip(p+.10*n2[...,None]*(p>.02)*(p<.98),0,1); cw=(lc('2af0d6')*(1-.45*pa)+lc('0f8f9a')*.45*pa)*(1-pq**.7)+(lc('03205f')*(1-fo_)+lc('0a4fb4')*fo_)*pq**.7; cw=cw*(1+.10*n3[...,None]); al=np.clip(.35+.65*p[...,0]**.5+rz_*.5 if 0 else .35+.65*p[...,0]**.5,0,.98); rz_=sum(np.exp(-((rh-20-q_*9-5*((t*.35)%1)+.9*n1)/(.55+.2*q_))**2)*(.75-.2*q_)*np.clip(.55+.55*n2+.5*n3,0,1) for q_ in range(3))+np.exp(-((rh-25.6+.7*n1)/.9)**2)*np.clip(.2+.7*n3,0,1)*.8; rz_=gf(np.clip(rz_,0,1),1.5)*.6; cw=cw*(1-rz_[...,None])+rz_[...,None]; me.vertices.foreach_set('co',np.stack([X,Y,.03*n2*0+.05*np.sin(rh*.9-t*4)*np.exp(-rh/50)],-1).astype('f4').ravel()); pinta(me,cw); me.attributes['al'].data.foreach_set('value',al.astype('f4').ravel()); me.update()
        else: pone(0,0,t)
        sube=14*(1-math.exp(-u*.8))+3.2*u; R=2+15*(1-math.exp(-u*2.6)); van=S((u-2.1)/1.4); NU.hide_render=van>=1; R=2.+17*(1-math.exp(-u*1.7))+.8*u; zc=.5*R*(1-S(u/1.2)*.4)+22*(1-math.exp(-u*.95))+1.5*u
        for k_,v_ in dict(R=R,zc=zc,rs=2.+3.1*(1-math.exp(-u*2)),Rb=4+19*(1-math.exp(-u*1.5)),Hb=2.6+1.8*S(u/1.5),den=3.2*(1-van)**1.5,fue=40*math.exp(-u*4)+2.2*math.exp(-u*.9),sub=.35*u).items(): NP_[k_].default_value=v_
        ON.hide_render=u>2.3; rO=4+62*u; ON.scale=(rO,rO,rO*.9+6); ON.location=(0,0,.1); ON.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.30*max(0,1-u/2.3)**1.5
        LB.location=(0,-R-5,sube+4); LB.data.energy=5e5*math.exp(-u*5); s.view_settings.exposure=.18+5.5*math.exp(-u*5.5); 
    br_=('a5d8f5',90,420,.8,.9,('nube','onda'))
camara(CO,K,DUR,f=f,foco=foco,golpes=golpes); bruma(*br_)
A['N']=int(DUR*24); rinde(A,V_)
