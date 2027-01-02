# todas las tomas del corte. cada una: duracion, camara, funcion del tiempo
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from corte import *
T0=A['toma'] or 'arranque'; X0=tx0
BR=('0a3f8c',26,150,.85,.55,('brasa','chispa')); foco=None; f=5.6; golpes=(); res=(55,13); RC=random.Random(1)
def z_(t,P): return float(claves(P,t)[0])
AR_=None
def granos(n=240,e=(.008,.022)):
    ms=[mat('arenilla',h,.9) for h in('ffe3a0','f2cf8a','fff0cc')]; G=[]
    B_=[cascote(300+k,ms[k%3]) for k in range(6)]
    for _ in range(n): G.append((inst(RC.choice(B_),(0,0,-900)),RC.random(),RC.uniform(-1,1),RC.uniform(-1,1),RC.uniform(*e),RC.uniform(.7,1.3)))
    return G
def chorro(G,t,t0,t1,p,ancho=.10,alto=1.4,vx=0.):
    for o,fa,a,b,e,v in G:
        q=(t*v*.9+fa)%1; viva=t0<t-q*.55<t1; 
        o.location=(p[0]+a*ancho*(1+q)+vx*q,p[1]+b*ancho-.05,p[2]-alto*q**1.7) if viva else (0,0,-900); o.scale=(e,)*3; o.rotation_euler=(t*5+a*9,b*9,t*3)
if T0=='arranque':   # 0-15.0
    DUR=15.2; K=[(0,2.5,-4.2,-29.5, 1.75,-.6,-30.05, 34,.05),(2.6,1.0,-4.6,-29.3, 1.6,-.6,-30.0, 33,-.03),(4.3,-.6,-5.3,-26.5, .6,-.5,-24, 28,-.05),(6.3,-1.2,-6.6,-8, .6,-.5,-3.2, 26,.05),(7.3,-1.6,-6.2,1.0, .6,0,1.0, 27,.03),(9.3,1.6,-6.5,1.7, .5,2.,.8, 29,-.01),(10.5,3.2,-7.6,.5, .6,0,-1.5, 28,.0),(12.8,3.2,-11,-18, .6,-.5,-21, 26,.03),(15.2,-3.5,-17,-31, 1.2,-.5,-33.5, 28,0)]
    foco=lambda t:(.62,-.6,claves(K,t)[5]); V_=lambda t:vida(t,-30.1-.018*t)
elif T0=='luz':      # 51.8-58.2: el coral y la luz. baja por el borde del arrecife
    DUR=6.6; K=[(0,26.5,-4.2,-.5, 20.5,3.2,-1.5, 26,.04),(2.2,27.5,-4.4,-2.6, 21.5,3,-4.0, 26,.0),(4.4,30.,-5,-9, 24,3,-11, 26,-.03),(6.6,33,-6,-20, 27,3,-22.5, 26,0)]
    for k in range(2600):
        z=-.25-RC.random()**1.5*17; xs_=float(np.interp(-z,-ZS[::1],XS)) if 0 else None
        x=RC.uniform(20.6,32); zt=float(top(x))
        y=RC.random()**1.6*7-.05; e=RC.uniform(.16,.62)*(1-.45*min(1,-zt/14)); inst(RC.choice(BK if zt>-9 or RC.random()<.15 else BF),(x+.0016*y*y,y,zt+.02),(RC.uniform(-.3,.3),RC.uniform(.1,.7),RC.random()*6),e*(1 if zt>-11 else .6))
    PE=[]; mp_=[mat('pez',h,.35) for h in('ffc21a','ff6a3a','2fb8ff')]
    for k in range(70):
        o=malla('pez',[(0,0,0),(.5,.0,.16),(.5,0,-.16),(.35,.05,0),(.35,-.05,0),(1.,0,0),(1.25,0,.14),(1.25,0,-.14)],[(0,1,3),(0,3,2),(0,4,1),(0,2,4),(1,5,3),(3,5,2),(1,4,5),(4,2,5),(5,6,7)],mp_[k%3],False); PE.append((o,RC.uniform(21,27),RC.uniform(-2.6,-.5),RC.uniform(-4.2,-.6),RC.uniform(.10,.2),RC.uniform(.5,1.2)))
    for o in CA: o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.16; o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.25
    def V_(t):
        vida(t,-60,chis=0)
        for o,x,y,z,e,v in PE: o.location=(x-1.2*v*t,y+.2*math.sin(t*2+x),z+.12*math.sin(t*1.7+y*3)); o.scale=(e,)*3; o.rotation_euler=(0,0,.2*math.sin(t*9*v+x))
        zc=float(claves(K,t)[2]); k=1-S(-zc/20); SO.data.energy=.25+5.0*k; LM.inputs[3].default_value=.16+.35*k; LZ2.data.energy=0
    BR=('0b4fb4',9,46,.93,.42,()); 
elif T0=='agujero':  # 110.9-114.5
    DUR=3.8; P=[(0,2.3),(2.0,2.15),(2.45,-.1),(3.0,-3.2),(3.8,-7.5)]; K=[(0,1.9,-3.4,1.5, .6,0,1.2, 30,.04),(2.1,1.5,-3.3,.9, .6,-.4,.7, 32,0),(2.7,1.8,-3.8,-1.1, .62,-.5,-2.2, 30,-.02),(3.8,2.2,-4.4,-6.1, .62,-.5,-7.4, 30,0)]; golpes=((2.38,.02),); foco=lambda t:(.62,-.6,claves(K,t)[5]); G=granos(200,(.01,.045))
    def V_(t):
        z=z_(t,P); vida(t,z,9*(t>1.2)*1.,t>2.35)
        for o,fa,a,b,e,v in G:
            u=t-2.37; o.location=(X0+a*2.0*v*u,PY+.1+b*.9*u-.4*u,zs+2.6*v*u*(.4+fa)-4.9*u*u) if u>0 else (0,0,-900); o.scale=(e,)*3; o.rotation_euler=(u*9*a,u*7*b,0)
elif T0=='v_agu':
    DUR=4.9; P=[(0,2.3),(2.5,2.15),(2.95,-.1),(3.6,-2.1),(4.3,-3.0),(4.9,-3.15)]; K=[(0,2.1,-4.6,2.0, .8,0,1.3, 24,.06),(2.5,1.4,-4.1,1.0, .7,-.3,.8, 24,0),(3.3,1.45,-4.2,-.4, .7,-.5,-1.2, 24,-.02),(4.4,1.6,-4.0,-2.3, .75,-.5,-3.3, 24,0),(4.9,1.6,-3.9,-2.5, .75,-.5,-3.5, 24,0)]; golpes=((2.88,.024),); foco=lambda t:(.62,-.6,claves(K,t)[5]); G=granos(200,(.01,.045)); [o.__setattr__('hide_render',True) for d_,o in MK]; [o.__setattr__('hide_render',True) for o in D.objects if o.name.split('.')[0] in('chapa','ray')]
    def V_(t):
        z=z_(t,P); vida(t,z,9*(t>1.2)*1.,t>2.85)
        for o,fa,a,b,e,v in G:
            u=t-2.87; o.location=(X0+a*2.0*v*u,PY+.1+b*.9*u-.4*u,zs+2.6*v*u*(.4+fa)-4.9*u*u) if u>0 else (0,0,-900); o.scale=(e,)*3; o.rotation_euler=(u*9*a,u*7*b,0)
elif T0=='esponja':  # 142.5-152.6: cuevas y arena
    DUR=10.3; P=[(0,-1.2),(3.4,-2.55),(6.6,-2.9),(10.3,-3.05)]; G=granos(520,(.012,.034)); G2=granos(420,(.012,.030))
    K=[(0,2.2,-2.6,-1.0, .8,-.2,-1.5, 36,.05),(3.3,-.9,-2.6,-2.0, .3,-.1,-2.3, 38,-.03),(6.6,.3,-2.15,-2.4, .6,-.3,-2.75, 44,.02),(10.3,2.4,-2.7,-2.2, .7,-.3,-2.9, 38,0)]; foco=lambda t:(.6,-.3,claves(K,t)[5])
    cu=mat('cueva','6a4230',.95,bump=(5,1,.08,.3)); mo=mat('montar','f6d694',.95,bump=(28,.7,.02,.16)); CU=[]
    for x,z,rx,rz_ in((-.35,-1.75,.50,.26),(1.45,-1.55,.42,.22),(-.10,-2.75,.46,.28),(1.30,-2.55,.52,.30),(-1.5,-2.3,.5,.3),(2.5,-2.2,.5,.3)):
        y=enpared(x,z)[0]; bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1,location=(x,y-.02,z)); o=bpy.context.object; co=np.array([v.co for v in o.data.vertices]); co*=(1+.22*np.array([noise.noise(V(c)*1.9+V((x*5,z*3,0))) for c in co]))[:,None]; co[:,1]=np.maximum(co[:,1],-.15)*1.6; o.data.vertices.foreach_set('co',co.astype('f4').ravel()); o.scale=(rx,.20,rz_); o.data.materials.append(cu); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,radius=1,location=(x,y-.06,z-rz_*.55)); q=bpy.context.object; q.scale=(rx*.9,.16,rz_*.5); q.data.materials.append(mo); q.data.polygons.foreach_set('use_smooth',np.ones(len(q.data.polygons),bool)); CU.append((q,x,z,rx,rz_))
    PI=inst(CU[0][0],(X0,PY+.05,-3.3),(0,0,0),.1)
    def V_(t):
        vida(t,z_(t,P),6,1); luzprof(0); chorro(G,t,2.6,10.5,(.28,PY+.05,-2.55),.05,.62,.26); chorro(G2,t,4.3,10.5,(.98,PY+.05,-2.35),.05,.8,-.28); k=S((t-3)/6.5); PI.location=(X0,PY+.10,-3.42+.08*k); PI.scale=(.10+.55*k,.14,.05+.24*k)
        for q,x,z,rx,rz_ in CU: k=1-.55*S((t-3)/7)*(abs(x-X0)<1.05); q.scale=(rx*.9*(.6+.4*k),.16,rz_*.5*k)
elif T0=='traba':    # 152.6-158.7: 32 m trabado, 22 m trabado
    DUR=6.2; P=[(0,-.8),(1.35,-3.0),(1.75,-3.2),(6.2,-3.2)]; G=granos(300,(.012,.03)); golpes=((1.72,.016),(4.75,.016)); foco=lambda t:(claves(K,t)[3],-.6,claves(K,t)[5])
    K=[(0,2.0,-4.2,-.6, .7,-.4,-1.1, 32,.04),(1.7,2.0,-3.4,-2.7, .9,-.5,-3.1, 36,0),(2.9,1.6,-3.6,-2.5, .9,-.5,-3.0, 36,0),(3.6,-1.6,-3.8,-.8, -2.1,-.4,-1.2, 34,-.05),(4.7,-3.3,-3.4,-1.8, -2.4,-.5,-2.1, 36,.02),(6.2,-3.0,-3.8,-1.7, -2.3,-.5,-2.1, 36,0)]
    C2=tubo('cano2',[(-2.6,PY,1.4),(-2.6,PY,.2),(-2.6,PY,-1.),(-2.6,PY,-2.)],.055,ac,16); P2=rueda(.13,9,.9,br,rayos=0); D.objects.remove(MK[0][1]) if 0 else None
    def let(t_,x,z):
        t=D.curves.new('t','FONT'); t.body=t_; t.size=.42; t.extrude=.03; t.bevel_depth=.008; t.align_y='CENTER'; t.font=D.fonts.load(FU,check_existing=True) if os.path.exists(FU) else t.font; o=D.objects.new('t',t); s.collection.objects.link(o); o.location=(x,-1.05,z); o.rotation_euler=(math.pi/2,0,0); t.materials.append(mm); return o
    l1,l2=let('32 m',X0+.42,-3.2),let('22 m',-2.6+.36,-2.2)
    def V_(t):
        j=.03*math.sin(t*70)*(1.72<t<2.5); vida(t,z_(t,P)+j*.5,7*(t<1.72)+.0,t<1.8); luzprof(0); PUN.location.x=X0+j; z2=-2.2 if t>4.75 else -.3-1.9*S((t-3.3)/1.45)*1.0; j2=.03*math.sin(t*70)*(4.75<t<5.5); P2.location=(-2.6+j2,PY,z2); P2.rotation_euler[2]=7*min(t,4.75); v=C2.data.vertices
        for i in range(16): v[48+i].co.z=z2+.05; v[32+i].co.z=z2*.5; v[16+i].co.z=.2
        if t<3.1: chorro(G,t,1.6,3.0,(X0,PY+.0,-2.5),.22,.75)
        else: chorro(G,t,4.6,6.5,(-2.6,PY,-1.5),.22,.75)
        for l,a in((l1,1.75),(l2,4.78)): k=max(.001,brote((t-a)/.5)); l.scale=(k,)*3
    
elif T0=='baja':     # 210.9-219.6 : baja mal; 19 m se rompe 212.7; 216.4 pescan; 218.4 diamantes
    DUR=8.9; P=[(0,-.6),(1.75,-1.9),(1.9,-1.9),(5.4,-1.9),(5.6,-1.9),(7.3,-2.35),(8.9,-3.6)]; golpes=((1.85,.018),); foco=lambda t:(.62,-.6,claves(K,t)[5])
    K=[(0,1.9,-3.4,-.1, .7,-.4,-.7, 32,.04),(1.8,1.6,-2.9,-1.5, .7,-.5,-1.9, 38,0),(3.4,.2,-2.6,-1.7, .62,-.6,-2.0, 42,-.04),(5.5,-.2,-3.0,-1.3, .62,-.5,-1.6, 38,.02),(7.2,1.5,-2.5,-2.0, .7,-.6,-2.4, 42,0),(8.9,1.9,-3.4,-2.8, .7,-.5,-3.5, 36,0)]
    FR=tubo('pieza',[(0,0,-.17),(0,0,-.169),(0,0,.1),(0,0,.17)],[.001,.06,.055,.03],hi,14); GA=tubo('gancho',[(X0,PY,2),(X0,PY,-1.),(X0,PY,-1.5),(X0+.03,PY,-1.6),(X0+.09,PY,-1.62),(X0+.10,PY,-1.54)],.016,lat,10); dia=mat('dia','eaf6ff',.05,'9fdcff',1.5); DI=[inst(cascote(400+k,dia),(0,0,-900)) for k in range(9)]
    def V_(t):
        z=z_(t,P); roto=1.85<t<5.5; vida(t,z,7,t<1.9 or t>5.9); luzprof(0); PUN.location.z=z if not roto else -2.35; u=t-1.85; FR.location=(X0+.05,PY-.02,-2.08+.72*S((t-4.1)/1.3)*1.0) if roto else (0,0,-900); FR.rotation_euler=(.1,.35*min(1,max(0,u)*4),0)
        zc=-1.9 if not roto else -1.9+1.5*S((t-2.4)/.9)
        v=CAN.data.vertices
        for i in range(16): v[48+i].co.z=min(0.15,zc)+.05
        for o,zz_ in zip(JU,np.arange(0,-64,-.9)): o.hide_render=zz_<zc+.15
        if not roto: punta(z)
        LZ.data.energy*=(0.15 if roto else 1); g_=-1.1+1.2*(1-S((t-3.1)/.9))+.72*S((t-4.1)/1.3)+.0; GA.location.z=g_+.72-.0-1.1+.55 if 3.0<t<5.6 else 50
        for i,o in enumerate(DI): u=t-7.45-.02*i; a=i*.7; o.location=(X0+1.1*math.cos(a)*u*(.5+.1*i),PY-.1-.8*abs(math.sin(a))*u,z+.05+1.4*u-4.9*u*u) if 0<u<1.2 else (0,0,-900); o.scale=(.035,)*3; o.rotation_euler=(u*9,u*7,i)
elif T0=='ciento':   # 222.4-225.3: 100,120,151
    DUR=3.0; P=[(0,-9.2),(3.0,-15.1)]; K=[(0,2.6,-5.0,-8.6, .9,-.5,-9.6, 30,.05),(3.0,-.4,-4.2,-14.5, .9,-.5,-15.0, 32,-.05)]; foco=lambda t:(.62,-.6,claves(K,t)[5]); V_=lambda t:(luzprof(-9),vida(t,z_(t,P)))
elif T0=='revive':   # 257-263.2
    DUR=6.4; P=[(0,-15.1),(3.6,-15.1),(6.4,-16.1)]; K=[(0,-1.0,-3.3,-14.6, .7,-.6,-15.1, 38,-.05),(3.4,.1,-2.3,-15.0, .62,-.6,-15.15, 44,.0),(6.4,1.8,-3.6,-15.3, .8,-.6,-16.0, 36,.03)]; foco=lambda t:(.62,-.6,claves(K,t)[5])
    def V_(t): u=max(0,t-3.3); vida(u*1.0 if u else 0,z_(t,P),9,u>0); luzprof(-24); k=.03+.97*S(u/1.2); LZ.data.energy*=k; br.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.5*k; LZ2.data.energy=60+60*k
elif T0=='torre':    # 263.2-277.2: 200, caldera, 250,300,340; torre Eiffel invertida
    DUR=14.1; P=[(0,-16),(2.2,-20),(5.2,-21.3),(6.8,-25),(8.3,-30),(9.5,-34),(14.1,-34)]; foco=lambda t:(.62,-.6,claves(K,t)[5]); f=8
    K=[(0,2.2,-4.6,-15.6, .9,-.5,-16.6, 32,.04),(2.3,1.9,-4.8,-19.4, 1.0,-.5,-20.2, 32,0),(5.2,-.6,-4.6,-20.6, .9,-.5,-21.3, 32,-.03),(8.3,.2,-6.2,-29.3, 1.1,-.5,-30.2, 30,.02),(9.8,2.6,-8.,-33, 1.2,-.5,-33.6, 30,0),(11.7,3.5,-58,-13.5, 5.2,0,-16.6, 30,0),(14.1,-3.5,-61,-12.5, 5.2,0,-16.4, 30,0)]
    to=mat('torre','f2a23a',.45,'ff8c1a',.35,me=.3); ET=D.objects.new('torre',None); s.collection.objects.link(ET); pf_=lambda u:np.interp(u,(0,.18,.35,.6,1.0),(1.,.56,.33,.15,.02)) # u altura/alto
    def vg(a,b,r_): q=tubo('v',[a,tuple((np.array(a)+np.array(b))/2),b],r_,to,5); q.parent=ET
    H_,B_=33.,6.2
    for sx in(-1,1):
        for sy in(-1,1):
            for i in range(18):
                u,v=i/18,(i+1)/18; w=.17*(1-u)+.04
                for dx,dy in((0,0),(1,0),(0,1)) if u<.5 else ((0,0),):
                    o1,o2=B_*pf_(u),B_*pf_(v); g1_,g2_=1-dx*.30,1-dy*.30; vg((sx*o1*g1_,sy*o1*g2_,-H_*u),(sx*o2*g1_,sy*o2*g2_,-H_*v),w*.45)
                o1,o2=B_*pf_(u),B_*pf_(v); vg((sx*o1,sy*o1,-H_*u),(sx*o2*(.7 if u<.5 else -1),sy*o2,-H_*v),.045); vg((sx*o1*(.7 if u<.5 else -1),sy*o1,-H_*u),(sx*o2,sy*o2,-H_*v),.045)
    for u in(.18,.36,.62): w=B_*pf_(u)*1.08; q=caja('pl',(0,0,-H_*u),(2*w,2*w,.5),to,.05); q.parent=ET
    ET.location=(11.5,-9.5,0.2); ET.rotation_euler[2]=.35
    def V_(t):
        zc=float(claves(K,t)[2]); vida(t,z_(t,P)); u=S((t-10.6)/1.5); luzprof(zc); SO.data.energy=.12*(1-u)+4.2*u if t>10 else SO.data.energy; LM.inputs[3].default_value=max(LM.inputs[3].default_value,.38*u); k=brote((t-11.0)/.9); ET.scale=(1,1,max(.001,k)) ; ET.hide_render=k<=0
        for o in ET.children: o.hide_render=t<11.0
        for d_,o in MK: o.scale=(1+2.2*u,)*3; o.location.x=X0+(.75 if A['w']>A['h'] else .62)+.9*u
    BR=('0a3f8c',48,190,.8,.55,('brasa','chispa','torre'))
elif T0=='fosiles':  # 277.2-286.9
    DUR=9.9; K=[(0,2.8,-3.2,-32.9, 1.8,-.3,-33.2, 38,.05),(4.0,-.4,-2.9,-33.5, -.6,-.2,-33.7, 40,-.02),(7.0,-2.8,-4.0,-33.3, -2.2,-.3,-33.4, 36,0),(9.9,-1.2,-8.5,-31.6, .2,-.3,-32.6, 30,0)]; foco=lambda t:(claves(K,t)[3],-.35,claves(K,t)[5]); ln=D.lights.new('foco','SPOT'); ln.energy=900; ln.spot_size=.75; ln.spot_blend=.7; ln.color=(1,.86,.66); ln.shadow_soft_size=.25; oL=D.objects.new('foco',ln); s.collection.objects.link(oL)
    for k in range(260):
        x,z=RC.uniform(-5,4.5),RC.uniform(-35.4,-31.4); y=enpared(x,z)[0]; e=RC.uniform(.12,.42); 
        if abs(x-X0)>.4+e: inst(BF[RC.randrange(7,18)] if k%4 else BF[k%7],(x,y+e*.35,z),(-RC.uniform(.6,1.5),RC.uniform(-.7,.7),RC.random()*6.3),e)
    def V_(t):
        vida(t,-34,chis=0); luzprof(-34); LZ2.data.energy=10; q=claves(K,max(0,t-.12)); oL.location=(q[3]-1.6,-4.2,q[5]+1.9); oL.rotation_euler=(V((q[3]+.3*math.sin(t*1.3),-.3,q[5]))-V(oL.location)).to_track_quat('-Z','Y').to_euler(); ln.energy=2600*(1-.92*S((t-5.0)/1.2)*(1-S((t-7.2)/.8)*.35))
elif T0 in('enewetak','v_enew'): # 305.4-318.9; escala: 1 unidad = 22 m
    v_=T0=='v_enew'; DUR=13.7 if not v_ else 11.9; E_=22. if not v_ else 24.1; P=[(0,-.6),(3.9,-1.2),(8.2,-2.5),(9.3,-22.7),(10.8,-45.5),(12.3,-57.6),(13.7,-57.6)]
    K=[(0,-7.5,-8.8,3.6, .4,1.5,.6, 28,.03),(3.9,-3.4,-8.,2.2, .6,.5,.8, 28,0),(7.9,1.6,-6.6,1.1, .6,-.2,.0, 28,0),(9.4,1.8,-6.4,-21.8, .9,-.5,-23.3, 27,.04),(10.9,-.6,-6.4,-44.6, 1.0,-.5,-46.0, 27,-.04),(12.4,1.9,-4.6,-56.9, .9,-.5,-57.8, 34,0),(13.7,1.5,-3.8,-57.3, .8,-.5,-57.9, 36,0)]; golpes=((12.3,.02),); foco=lambda t:(.62,-.6,claves(K,t)[5]) if t>7 else (.6,0,.8)
    if v_: P=[(0,-.6),(2.6,-2.0),(3.3,-3.),(4.5,-20.75),(6.1,-41.5),(8.6,-58.3),(11.9,-58.3)]; K=[(0,-3.6,-7.6,3.0,.5,.6,1.0,26,.05),(2.7,.9,-6.6,1.6,.6,.1,.3,26,0),(4.6,1.6,-4.6,-20.4,1.6,-.5,-21.6,26,.03),(6.2,1.3,-4.6,-41.2,1.6,-.5,-42.4,26,-.03),(8.7,1.95,-4.0,-57.5,1.7,-.5,-58.25,28,0),(11.9,1.7,-3.7,-57.6,1.72,-.5,-58.2,28,0)]; golpes=((8.6,.02),); foco=lambda t:(.62,-.6,claves(K,t)[5]) if t>2.9 else (.6,0,.8)
    for d_,o in MK: D.objects.remove(o)
    for o in list(D.objects):
        if o.type!='CAMERA' and o.name.split('.')[0] in('ray','chapa','palo','caldera','chim','techo','c'): D.objects.remove(o)
    RU.location.z=R2.location.z=-300
    for o in hum: o.hide_render=True
    for dm in((500,1000,1267) if not v_ else (500,1000,1405)):
        t=D.curves.new('t','FONT'); t.body=f'{dm:,} m'.replace(',','.'); t.size=.62 if not v_ else .5; t.extrude=.04 if not v_ else .006; t.bevel_depth=.01 if not v_ else .003; t.align_y='CENTER'; t.font=D.fonts.load(FU,check_existing=True) if os.path.exists(FU) else t.font; o=D.objects.new('t',t); s.collection.objects.link(o); o.location=(X0+.75,-1.35,-dm/E_); o.rotation_euler=(math.pi/2,0,0); t.materials.append(mm); caja('ray2',(X0+.42,-1.3,-dm/E_),(.4,.04,.04),mm)
        if v_: bpy.context.view_layer.update(); w_=o.dimensions.x; o.location.x-=.1; mm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.1; caja('chapa',(X0+.65+w_/2,-1.27,-dm/E_),(w_+.22,.07,.62),D.materials.get('chapa_') or mat('chapa_','1d2530',.5,me=.4),.03)
    ro=mat('torrero','d8442a',.45,me=.3); bl2=mat('bl2','f4f2ec',.4); ca_='castillete'
    for i in range(7):
        h0,h1=i*.42,(i+1)*.42; w0,w1=.46*(1-i/8),.46*(1-(i+1)/8); q0=[(X0+a*w0,.1+b*w0,zs+h0) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; q1=[(X0+a*w1,.1+b*w1,zs+h1) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; m_=ro if i%2 else bl2
        for a in range(4): tubo(ca_,[q0[a],tuple(V(q0[a]).lerp(V(q1[a]),.5)),q1[a]],.022,m_,6); tubo(ca_,[q1[a],tuple(V(q1[a]).lerp(V(q1[(a+1)%4]),.5)),q1[(a+1)%4]],.012,m_,5); tubo(ca_,[q0[a],tuple(V(q0[a]).lerp(V(q1[(a+1)%4]),.5)),q1[(a+1)%4]],.010,m_,5)
    vd=mat('verdemil','5f6f45',.7); lo=mat('lona','b9a878',.9,bump=(9,.5,.02,.15))
    for x,y in((-1.6,1.2),(-2.3,1.4),(2.2,1.3),(2.3,2.3),(-1.9,2.5)): caja('caseta',(x,y,zs+.16),(.5,.75,.34),lo,.02,r.uniform(-.2,.2)); q=tubo('chapa',[(x,y-.40,zs+.30),(x,y-.399,zs+.30),(x,y+.399,zs+.30),(x,y+.40,zs+.30)],[.01,.29,.29,.01],lo,20)
    for x,y in((-.9,.3),(-.9,.75)): q=tubo('tanque',[(x,y,zs),(x,y,zs+.001),(x,y,zs+.34),(x,y,zs+.341)],[.01,.17,.17,.01],vd,24)
    def V_(t): z=z_(t,P); vida(t,z,8,t<(8.65 if v_ else 12.35) or (t*9)%1<.6); luzprof(float(claves(K,t)[2])*.8)
elif T0=='seiscientos': # 342.7-351.1
    DUR=8.5; f=7; K=[(0,1.8,-5.0,-33.3, 1.0,-.5,-34.0, 30,.03),(2.4,1.2,-5.4,-34.5, 1.0,-.5,-35.6, 30,0),(5.2,-1.4,-9.5,-57.5, 1.2,-.5,-59.8, 30,-.03),(8.5,2.5,-19,-51, 1.2,-.5,-52.5, 28,.0)]; foco=lambda t:(.62,-.6,claves(K,t)[5]); pg=mat('fantasma','ffffff',.5,'bfe6ff',1.6); PG=[caja('pg',(X0,PY,-34.3-i*.62),(.045,.045,.34),pg,.01) for i in range(42)]
    def V_(t):
        vida(t,-34,chis=0); luzprof(-40); u=S((t-2.1)/3.0)*42; LZ2.location=(X0,PY-3,float(claves(K,t)[5])+.5); LZ2.data.energy=420+4200*S((t-3.4)/2.2)
        for i,o in enumerate(PG): o.scale=(max(.001,min(1,(u-i)*1.)),)*3
elif T0=='v_cien':   # Short 1: de 0 a 151 m en 4,9 s
    DUR=5.2; P=[(0,-.4),(1.7,-3.0),(2.7,-5.0),(3.45,-5.35),(4.05,-10.),(4.3,-10.25),(4.7,-15.1),(5.2,-15.2)]; K=[(0,1.92,-4.6,.1,1.42,-.5,-1.2,26,.06),(1.7,1.62,-4.5,-2.0,1.5,-.5,-2.7,26,0),(2.8,1.42,-4.4,-5.0,1.5,-.5,-5.9,26,0),(3.5,1.3,-4.4,-5.3,1.5,-.5,-6.2,26,0),(4.1,1.1,-4.4,-9.9,1.5,-.5,-10.8,26,.03),(4.75,1.42,-4.2,-15.,1.5,-.5,-15.9,26,-.04),(5.2,1.42,-4.1,-15.,1.5,-.5,-15.9,26,-.04)]; foco=lambda t:(.62,-.6,claves(K,t)[5]); V_=lambda t:(luzprof(float(claves(K,t)[2])*.8),vida(t,z_(t,P)))
bruma(*BR); camara(CO,K,DUR,f=f,foco=foco,golpes=golpes,res=res)
_l=luzprof
def an(t): luzprof(float(claves(K,t)[2])); V_(t)
A['N']=int(DUR*24); rinde(A,an)
