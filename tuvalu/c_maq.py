# toma C2: la maquina de 1897 de cerca. rey / rompe / encaja
from playa import *
from gente import Persona
T0=A['toma'] or 'rey'; DUR={'rey':10.9,'rompe':9.8,'encaja':9.2,'sigue':4.,'parche':3.2,'miran':9.0}[T0]
X,Y,Z,c=arena(-6,6,-3,12,620,520,lambda X,Y,Z:Z*.7); malla('suelo',np.stack([X,Y,Z],-1),rej(520,620),MAr,True,c)
zs=lambda x,y:float(Z[min(max(int((y+3)/15*519),0),519),min(max(int((x+6)/12*619),0),619)])
trozos(2600,lambda r:(lambda x,y:(x,y,zs(x,y)+.004))(r.uniform(-4,4),-2.6+r.random()**1.4*8),(.008,.03)); pastos(330,lambda r:(lambda x,y:(x,y,zs(x,y)))(r.uniform(-5.5,5.5),1.7+r.random()*8),(.12,.36)); pastos(40,lambda r:(lambda x,y:(x,y,zs(x,y)))(r.choice((-1,1))*r.uniform(1.5,3),-1.6+r.random()*2),(.10,.26))
PL=[palma(random.Random(k),h,mt,mh) for k,h in enumerate((8,9.5,11,8.6))]
for _ in range(60): y=r.uniform(5,30); x=r.uniform(-1,1)*(5+y*.7); inst(r.choice(PL),(x,y,0),(0,0,r.random()*6),r.uniform(.8,1.1))
CP=[palma(random.Random(70+k),1.1,mt,mat('hojab',h,.42)) for k,h in enumerate(('3f9a2c','5aa634','2c7f34'))]
for _ in range(90): y=r.uniform(3.6,20); x=r.uniform(-1,1)*(5+y*.7); inst(r.choice(CP),(x,y,-.25),(0,0,r.random()*6),r.uniform(.9,1.9))
malla('lejos',[(-90,11.9,0),(90,11.9,0),(90,90,0),(-90,90,0)],[[0,1,2,3]],mat('arena2','efdcae',.9))
# --- bastidor de madera, caldera, ejes
def viga(a,b,w=.13,m=ma):
    a,b=V(a),V(b); L=(b-a).length; o=caja('viga',(0,0,0),(w,w,L),m,.012); o.location=(a+b)/2; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(b-a).to_track_quat('Z','Y')
    for e in(-.44,.44):   # bulones
        for s_ in(-1,1): q=tubo('bulon',[(0,0,-.001),(0,0,0),(0,0,.022),(0,0,.023)],[.001,.024,.024,.001],hi,6); q.parent=o; q.location=(0,s_*w/2,e*L); q.rotation_euler=(-s_*math.pi/2,0,0)
    return o
for x in(-.95,.95): viga((x,.28,-.05),(x,.28,1.45)); viga((x,1.05,-.05),(x,1.05,1.45)); viga((x,-.02+.2,.62),(x,1.15,.62))
viga((-1.25,.28,1.38),(1.25,.28,1.38),.15); viga((-1.25,.28,.10),(1.25,.28,.10),.15); viga((-1.25,1.05,1.38),(1.25,1.05,1.38))
CE=(-.10,.02,.72); R1,R2_=.46,.20; n1,n2=34,15; D12=R1+R2_+.03
G1=rueda(R1,n1,.20,hi,rayos=6); G1.location=CE; G1.rotation_euler=(math.pi/2,0,0)
G2=rueda(R2_,n2,.44,bro,rayos=4); ang=.42; C2=(CE[0]+D12*math.cos(ang),CE[1],CE[2]+D12*math.sin(ang)); G2.location=C2; G2.rotation_euler=(math.pi/2,0,0)
OXI=rueda(R1,n1,.20,ox,gast=.5,rayos=6,rot=(9,),sem=5); OXI.rotation_euler=(math.pi/2,0,0); OXI.location=(0,0,-20)
for c_,q in((CE,.05),(C2,.035)): tubo('eje',[(c_[0],-.13,c_[2]),(c_[0],-.129,c_[2]),(c_[0],1.15,c_[2]),(c_[0],1.151,c_[2])],[.001,q,q,.001],bro,20)
# volante y biela al fondo
VO=rueda(.62,48,.10,mat('rojo','b8321e',.45,bump=(10,.3,.01,.2)),rayos=6); VO.location=(C2[0],1.0,C2[2]); VO.rotation_euler=(math.pi/2,0,0)
cal=mat('caldera','2b2f38',.42,me=.8,bump=(7,.35,.02,.45)); CAL=tubo('caldera',[(1.55+x,1.5,.95) for x in(-.02,0,.02,2.3,2.32)],[.02,.44,.47,.47,.02],cal,48)
for x in(1.6,2.1,2.6,3.1): tubo('cincho',[(x,1.5,.95),(x+.001,1.5,.95),(x+.06,1.5,.95),(x+.061,1.5,.95)],[.46,.49,.49,.46],bro,48)
for x in(1.85,3.2): caja('pata',(x,1.5,.25),(.16,.8,.6),ma,.01)
tubo('tubov',[(1.9,1.5,1.4),(1.9,1.5,1.75),(1.7,1.45,1.85),(.9,1.1,1.85),(.66,.95,1.7),(.66,.9,1.2)],.045,bro,14)
VAL=rueda(.13,40,.18,mat('valv','c9281a',.35),rayos=4); VAL.location=(1.18,.62,1.0); VAL.rotation_euler=(math.pi/2,0,0); tubo('vas',[(1.18,.62,1.0),(1.18,1.1,1.0),(1.4,1.4,1.0)],.03,bro,12)
# vapor
mv=mat('vapor','ffffff',1); humo_suave(mv,.34,5); VP=[]
for k in range(46):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1); o=bpy.context.object; co=np.array([v.co for v in o.data.vertices]); co*=(1+.28*np.array([noise.noise(V(c)*1.7+V((k*3,0,0))) for c in co]))[:,None]; o.data.vertices.foreach_set('co',co.astype('f4').ravel()); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool)); o.data.materials.append(mv); VP.append((o,r.random(),r.uniform(-1,1),r.uniform(-1,1)))
def vapor(t,t0,p=(1.1,.4,.95),d=(-.9,-.3,.5),dur=2.5):
    for o,f,a,b in VP:
        e=t-t0-f*.9; u=(e%1.3)/1.3 if e>0 and t-t0<dur+f else -1
        if u<0 or e>dur: o.location=(0,0,-30); continue
        o.location=(p[0]+d[0]*u**.7+a*.30*u,p[1]+d[1]*u**.7+b*.25*u,p[2]+d[2]*u+.5*u*u); o.scale=(.03+.26*u,)*3; o.rotation_euler=(u*3*a,f*6,u*2)
# sombrero de copa en su silla
fel=mat('paja2','e6c67c',.85,bump=(70,.8,.005,.28)); cin=mat('cinta','c2331f',.5); HA=tubo('copa',[(0,0,z) for z in(.004,.0,.006,.014,.07,.112,.128,.132)],[.215,.22,.215,.112,.104,.098,.075,.001],fel,48); q=tubo('cinta',[(0,0,.022),(0,0,.023),(0,0,.052),(0,0,.053)],[.10,.1105,.1085,.10],cin,48); q.parent=HA
SIL=(-1.55,-.35,.0)
for dx in(-.19,.19):
    for dy in(-.19,.19): viga((SIL[0]+dx,SIL[1]+dy,-.03),(SIL[0]+dx*.95,SIL[1]+dy*.95,.46 if dy<0 else .98),.045)
caja('asiento',(SIL[0],SIL[1],.47),(.46,.46,.035),ma,.01)
for z in(.68,.82,.95): caja('resp',(SIL[0],SIL[1]+.18,z),(.40,.02,.06),ma,.006)
# pedazos del engranaje
def parte(ob,n=15):
    me=bpy.context.evaluated_depsgraph_get(); P=[]
    o2=ob.evaluated_get(me); m2=D.meshes.new_from_object(o2); v=np.array([x.co for x in m2.vertices]); f=[tuple(p.vertices) for p in m2.polygons]; ce=np.array([v[list(x)].mean(0) for x in f]); q=random.Random(8); se=np.array([(R1*.9*math.cos(a),R1*.9*math.sin(a)) for a in [q.random()*6.28 for _ in range(n)]]); w=np.argmin(((ce[:,None,:2]-se[None])**2).sum(-1),1)
    for k in range(n):
        ff=[f[i] for i in range(len(f)) if w[i]==k]
        if not ff: continue
        us=sorted({a for x in ff for a in x}); mp={a:i for i,a in enumerate(us)}; c0=v[us].mean(0); o=malla('ped',v[us]-c0,[tuple(mp[a] for a in x) for x in ff],hi,False); o.hide_render=True; P.append((o,c0,q.uniform(-1,1),q.uniform(-1,1),q.uniform(.4,1)))
    return P
def gira(w,fz=0.,ob=None):
    (ob or G1).rotation_euler[1]=w; G2.rotation_euler[1]=-w*n1/n2+math.pi/n2*.55+fz; VO.rotation_euler[1]=-w*n1/n2
BR=('humo','vapor')
if T0=='rey':    # 189.9-200.8: silla y sombrero; se abre la valvula; giran; el sombrero salta
    # 0 enciende, 5.1 va, 6.9 abre vapor, 8.2 ruedas, 8.8 salta
    K=[(0,-2.5,-2.0,.95, -1.5,-.3,.58, 46,.03),(4.2,-2.15,-2.1,.80, -1.35,-.2,.62, 46,0),(5.6,-.3,-2.5,.95, .95,.4,.95, 42,-.02),(7.6,.25,-2.6,.95, .5,.2,.85, 38,0),(8.9,-.4,-3.1,.95, -.6,0,.8, 31,.02),(10.9,-.7,-3.3,1.1, -.7,0,1., 29,0)]
    def an(t):
        VAL.rotation_euler[1]=-7*S((t-6.2)/1.1); w=max(0,t-7.3); gira(1.5*(w**2/(w+.9))); vapor(t,6.6,dur=4.5)
        u=(t-8.75); h=max(0,2.9*u-4.9*u*u) if u>0 else 0; fin=u>.592; y=0 if u<=0 else min(u,.592)
        HA.location=(SIL[0]-.55*y,SIL[1]-.5*y,.49+h if not fin else .49); z0=.49
        if fin: q=u-.592; HA.location=(SIL[0]-.33-.25*(1-math.exp(-q*3)),SIL[1]-.3,max(.03,.49-4.9*q*q)); 
        HA.rotation_euler=(.03*math.sin(t*2)*0+5.5*y*(1 if u>0 else 0)*.3,-3.4*y,.3); 
    camara(CO,K,DUR,f=3.2,foco=lambda t:(-1.5,-.35,.6) if t<4.9 else (.6,.2,.9) if t<8.3 else (-1.2,-.3,.9),golpes=((7.35,.004),(8.75,.006)))
elif T0=='rompe':   # 225.2-234.3  se acabo; se destroza
    PE=parte(G1); tb=2.35; HA.location=(0,0,-20); R_=[x for x in G1.children if x.name.startswith('rayo')]; P0=[(x.location.copy(),x.rotation_euler.copy()) for x in R_]; Qr=random.Random(3); AZ=[(Qr.uniform(-1,1),Qr.uniform(-1,1),Qr.uniform(.5,1)) for _ in R_]
    for x in R_: x.parent=None; x.rotation_mode='QUATERNION'
    K=[(0,.9,-1.25,1.15, .2,0,.85, 50,.05),(2.2,.35,-1.15,.95, .08,0,.82, 50,-.02),(2.9,-.1,-1.9,.85, -.05,0,.7, 40,.04),(5.2,-.7,-2.1,.45, -.05,-.2,.45, 36,0),(9.8,-.95,-1.4,.20, .0,-.35,.06, 39,0)]
    def an(t):
        v=4.6*(1-.35*S(t/2.3)); w=v*min(t,tb)+.05*math.sin(t*40)*(t>1.2)*(t<tb); gira(w); roto=t>=tb; G1.hide_render=roto
        if roto: VO.rotation_euler[1]-=3.5*(1-math.exp(-(t-tb)*.9)); G2.rotation_euler[1]-=3.5*(1-math.exp(-(t-tb)*.9))
        G1.rotation_euler[1]=w
        for i,(o,c0,a,b,e) in enumerate(PE):
            o.hide_render=not roto
            if not roto: continue
            u=t-tb; cs,sn=math.cos(-w),math.sin(-w); px,pz=c0[0]*cs-c0[1]*sn,c0[0]*sn+c0[1]*cs; r_=math.hypot(px,pz)+1e-6; vx,vz=(px/r_)*1.5*e-pz/r_*1.6,(pz/r_)*1.2*e+px/r_*1.6+.8; vy=-.9*e; z0=CE[2]+pz; tf=(vz+math.sqrt(vz*vz+19.6*(z0-.04)))/9.8; k=min(u,tf); q=max(0,u-tf); rb=.12*e*abs(math.sin(q*11))*math.exp(-q*6); de=(1-math.exp(-q*5))*.12
            o.location=(CE[0]+px+vx*(k+de),CE[1]+vy*(k+de),z0+vz*k-4.9*k*k+rb); o.rotation_euler=(math.pi/2*(1-min(1,k/tf))+a*3*k*(1-min(1,k/tf)),w+b*7*k,a*3*k)
        MG=G1.matrix_basis.copy() if 0 else None
        from mathutils import Matrix,Euler
        MW=Matrix.Translation(V(CE))@Euler((math.pi/2,w if not roto else G1.rotation_euler[1],0)).to_matrix().to_4x4()
        for x,(l,e0),(a,b,e) in zip(R_,P0,AZ):
            p=MW@l; qq=(MW.to_quaternion())@e0.to_quaternion()
            if roto:
                u=t-tb; d=p-V(CE); d.normalize(); vx,vy,vz=d.x*1.1*e+d.z*1.2,-1.0*e,d.z*.9*e-d.x*1.2+.6; tf=(vz+math.sqrt(vz*vz+19.6*(p.z-.05)))/9.8; k=min(u,tf); q=max(0,u-tf); p=V((p.x+vx*(k+.1*(1-math.exp(-q*5))),p.y+vy*(k+.1*(1-math.exp(-q*5))),p.z+vz*k-4.9*k*k+.07*abs(math.sin(q*12))*math.exp(-q*7))); m=min(1,k/tf); qq=Q((a,b,.3),5*k*e).normalized()@qq; z_=qq@V((1,0,0)); 
                if m>.55: pl=V((z_.x,z_.y,0)).normalized(); qq=(Q((0,0,0),0) if 0 else z_.rotation_difference(pl)).slerp(Q(),1-(m-.55)/.45)@qq
            x.location=p; x.rotation_quaternion=qq
        vapor(t,tb-.05,(CE[0],-.05,CE[2]),(0,-.5,.5),.9)
    camara(CO,K,DUR,f=3.2,foco=lambda t:(.1,0,.8) if t<3.4 else (-.05,-.3,.2),golpes=((tb,.022),))
elif T0=='encaja':  # 241.5-250.7 nadie le cree(0) se va(1.7) vuelve(2.2) la otra(4.2) encaja(7.2)
    G1.location=(0,0,-20); HA.location=(0,0,-20); B_=[cascote(500+k,(MAr,ox,ox)[k%3]) for k in range(6)]; GR_=[(inst(B_[k%6],(0,0,-20)),r.uniform(0,6.28),r.uniform(.5,2.4),r.uniform(.3,1.6),r.uniform(.007,.020)) for k in range(170)]
    PT=Persona(tela='1c6fd6',tela2='ffd23f')
    def manos_(t):
        ox_,oy,oz=OXI.location; su=S((t-7.32)/.3); em=S((t-6.35)/.7); at=S((t-7.5)/.9); x,y=ox_-.60-1.7*at,oy*0-.98+.20*em-.18*su; zt=zs(x,y); yw=math.pi-.62+1.1*S((t-7.5)/.5)*1.; baj=1-S((oz-.5)/.25); R=R1*.96; a1,a2=math.radians(238),math.radians(128)
        g=lambda a:np.array((ox_+R*math.cos(a),oy-.03,oz+R*math.sin(a))); lib=np.array((-.10,-.22,.05))*su; h=[g(a2)+lib,g(a1)+lib]; an_=math.sin(t*8.6)*(S((t-7.55)/.2)+(1-S((t-4.35)/.2))*(t<4.6)); fx,fy=math.sin(yw),-math.cos(yw); dx,dy=math.cos(yw),math.sin(yw)
        if at>0: k=S((t-7.45)/.3); h=[np.array((x-dx*.27,y-dy*.27,zt+.80))*k+h[0]*(1-k),np.array((x+dx*.27,y+dy*.27,zt+.80))*k+h[1]*(1-k)]
        PT.pose(x,y,yw,z=zt,cad=.90-.30*baj*(at<=0)-.03*abs(an_),inc=(.28+.42*baj+.22*em*(1-su))*(1-.8*at),pies=[(x-dx*.13+fx*(.26*an_-.16*em*(1-at)),y-dy*.13+fy*(.26*an_-.16*em*(1-at)),zt),(x+dx*.13-fx*(.26*an_-.10*em*(1-at)),y+dy*.13-fy*(.26*an_-.10*em*(1-at)),zt)],manos=[tuple(h[0]),tuple(h[1])],dm=[(.45,.5,.1),(.6,.5,-.1)] if at<=0 else None,nm=[(.3,.2,-1),(.3,.2,1)] if at<=0 else None,cab=.18,cierre=(.55*(1-su)+.2,)*2)
    def polvo(q):
        for o,a,v,w,e in GR_: z=CE[2]+R1*math.sin(a)+v*math.sin(a)*q+.8*q-4.9*q*q; o.location=(CE[0]+(R1+v*q)*math.cos(a),-.08-w*q,max(z,.03)) if 0<q<1.6 and z>-.1 else (0,0,-20); o.scale=(e,)*3; o.rotation_euler=(q*9*w,q*8*v,a)
    def an(t):
        # rueda sola: entra rodando por la arena, frena, sube y calza
        x0=-4.3; u=S((t-1.9)/2.6); x=x0+(CE[0]-.0-x0)*u; rod=(x-x0)/R1; s_=S((t-5.1)/1.4); pe=min(1,max(0,(t-6.35)/.75)); y=-.75-.12*S((t-6.0)/.4)*(1-pe)+(CE[1]+.75)*pe**3; q_=t-7.1; y-=.09*abs(math.sin(q_*17))*math.exp(-q_*8) if q_>0 else 0; polvo(q_)
        OXI.location=(x,y,R1*1.05+zs(x,-.7)*(1-s_)+(CE[2]-R1*1.05)*s_+.12*math.sin(math.pi*s_)*(t<6.7)); wt=max(0,t-7.45); gg=rod*1.0+.35*s_; w=gg+3.6*wt**2/(wt+.45); OXI.rotation_euler=(math.pi/2+.10*(1-s_)*math.sin(t*3),w,.25*(1-u)+.0); G2.rotation_euler[1]=-(w-gg)*n1/n2+.2; VO.rotation_euler[1]=-(w-gg)*n1/n2; manos_(t)
        vapor(t,7.08,(CE[0],-.05,CE[2]-.1),(.2,-.9,.3),.55) if t<7.75 else vapor(t,7.45,dur=3)
    K=[(0,1.0,-2.3,.55, .0,0,.75, 38,.0),(1.9,.6,-2.6,.42, -.9,-.4,.5, 34,.02),(4.3,-.2,-2.7,.5, -.15,-.5,.5, 36,0),(6.0,.1,-2.2,.75, -.05,-.3,.65, 40,0),(7.3,.45,-1.5,1.0, .15,0,.83, 46,-.03),(9.2,.9,-1.9,1.15, .15,0,.8, 40,0)]
    camara(CO,K,DUR,f=3.2,foco=lambda t:tuple(OXI.location) if 0 else ((-1.,-.7,.5) if t<2.6 else (-.1,-.6,.55) if t<6 else (.1,0,.8)),golpes=((7.1,.030),))
elif T0=='miran':  # 234.4-241.7: sombras alrededor de la rueda rota; 236.5 se acerca Tili
    HA.location=(0,0,-20); PE=parte(G1); G1.location=(0,0,-20); q=random.Random(5)
    for i,(o,c0,a,b,e) in enumerate(PE): o.hide_render=False; an0=i*2.4; rr=.16+.11*math.sqrt(i); o.location=(.0+rr*math.cos(an0),-.75+.7*rr*math.sin(an0),zs(rr*math.cos(an0),-.75)+.06); o.rotation_euler=(q.uniform(-.2,.2),q.uniform(-.2,.2),q.random()*6)
    so=mat('som','000000')
    def figura():
        SI=D.objects.new('si',None); s.collection.objects.link(SI); bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=.12,location=(0,0,1.62)); pz=[bpy.context.object,tubo('tor',[(0,0,.78),(0,0,1.0),(0,0,1.3),(0,0,1.45),(0,0,1.55)],[.17,.15,.20,.18,.05],so,18),tubo('sulu',[(0,0,0.0),(0,0,.5),(0,0,.85)],[.16,.17,.17],so,18)]; br1=tubo('bra',[(0,0,0),(0,0,-.3),(0,0,-.62)],[.05,.045,.035],so,12); br2=tubo('bra',[(0,0,0),(0,0,-.3),(0,0,-.62)],[.05,.045,.035],so,12); br1.location=(.24,0,1.42); br2.location=(-.24,0,1.42); br1.rotation_euler=(0,-.16,0); br2.rotation_euler=(0,.16,0)
        for o in pz+[br1,br2]: o.parent=SI; o.visible_camera=False; o.visible_glossy=False; o.visible_diffuse=False
        return SI,br1
    FI=[(figura(),x,y,r.uniform(.9,1.06),r.random()*6) for x,y in((-2.5,-2.3),(-1.9,-2.7),(-1.25,-2.75),(-3.0,-1.55),(-.1,-3.0))]; TI=figura(); PT=Persona(tela='1c6fd6',tela2='ffd23f'); V2=os.environ.get('CAMV') in('s1p','s1q','lmir'); CI=[Persona(piel='c98f6b',pelo=pe,ropa=ro,panta=pn,tela='b98a4a',barba=True,casco=True) for pe,ro,pn in(('5a3a22','cdb27e','6b5a44'),('2a1a12','f2efe6','3d4650'))] if V2 else []; SH=os.environ.get('CAMV')=='s1j'; SQ=os.environ.get('CAMV')=='s1q'; PZ=min((o for o,*_ in PE),key=lambda o:(o.location.x-.12)**2+(o.location.y+1.22)**2); PZ0=(PZ.location.copy(),PZ.rotation_euler.copy()); [setattr(o,'visible_shadow',False) for o in TI[0].children]; SO.rotation_euler=V((.62,.58,-.46)).to_track_quat('-Z','Y').to_euler()
    K=[(0,.9,-3.0,2.3, .0,-.7,0, 40,.06),(2.2,.5,-2.9,2.0, 0,-.75,0, 42,0),(4.4,.1,-2.6,1.6, .1,-.7,.05, 44,0),(7.4,-.3,-2.5,1.5, .1,-.7,.05, 46,-.03),(9.2,-.1,-2.9,1.6, .2,-.5,.25, 42,-.03)]
    def an(t):
        gira(0); vapor(t,99)
        for (S_i,b_),x,y,e,f_ in FI: S_i.location=(x+.02*math.sin(t*1.1+f_),y,0); S_i.rotation_euler=(0,.03*math.sin(t*.9+f_),f_); S_i.scale=(e,)*3
        ll=min(1,max(0,(t-1.2)/1.1)); ll=ll*ll*(3-2*ll); sa=max(0,t-(5.3 if SH or SQ else 6.3)); co_=S((t-2.15)/.55)*(1-S((t-2.95)/.5)); to=S((t-2.2)/.5); le=S((t-2.9)/.55); yw=math.pi+.25-.25-1.5*S(sa/.45); x_=.52+1.9*(1-ll)+1.5*max(0,sa-.25)**1.2; an_=math.sin(t*8.6)*((0<ll<1)*1. if sa<=0 else S(sa/.3)); yw=yw+ (-.9*(1-S((t-1.9)/.5)) if sa<=0 else 0); fx,fy=math.sin(yw),-math.cos(yw); dx,dy=math.cos(yw),math.sin(yw); y_=-1.85; ap=S((t-3.35)/.3)*(1-S((t-4.9)/.3)); zt=zs(x_,y_)
        bx,by,bz=PZ0[0]; hx=(x_-.27)*(1-to)+bx*to*(1-le)+(x_-.20-.20*ap)*le*to; hy=(y_+.05)*(1-to)+(by-.03)*to*(1-le)+(y_+.34+.14*ap)*le*to; hz=(zt+.80)*(1-to)+(bz+.07)*to*(1-le)+(zt+1.02+.20*ap+.015*math.sin(t*7)*ap)*le*to; PZ.location=(bx,by,bz) if to<1 else (hx-.01,hy+.05,hz+.03); PZ.rotation_euler=(PZ0[1].x+1.1*le,PZ0[1].y,PZ0[1].z+.6*le)
        PT.pose(x_,y_,yw,z=zt,cad=.91-.02*abs(an_)-.44*co_,inc=.10+.06*ap+.92*co_,rod=.12+.4*co_,pies=[(x_-dx*.1+fx*.28*an_,y_-dy*.1+fy*.28*an_,zt+.05*max(0,math.cos(t*8.6))*(abs(an_)>.05)),(x_+dx*.1-fx*.28*an_,y_+dy*.1-fy*.28*an_,zt+.05*max(0,-math.cos(t*8.6))*(abs(an_)>.05))],manos=[None,(hx,hy,hz)],dm=[None,(-.25*to-.02,.55*to+.05,-.9*(1-le)-.05)],nm=[None,(.5*(1-to)+.1,.3*to,-1+1.9*le)],cab=.35-.15*S((t-4.2)/.4),giro=-.18*S((t-3.3)/.4)*(1-S(sa/.3)),cierre=(.45,.35+.35*to))
        for i,c in enumerate(CI):   # escuchan, niegan con la cabeza, se dan vuelta
            x,y=((-.86,-.14),(-.16,.0))[i]; no=S((t-3.9-.15*i)/.3)*(1-S((t-6.6)/.3)); gi=S((t-(5.35+.35*i if SQ else 6.9+.3*i))/.7); yw=.25-.35*i+(-2.3 if i==0 else 2.3)*gi; q=.02*math.sin(t*1.6+i*2); zt=zs(x,y)
            dx,dy=math.cos(yw),math.sin(yw); fx,fy=math.sin(yw),-math.cos(yw); man=([(x+dx*.02+fx*.20,y+dy*.02+fy*.20,zt+1.20),(x+dx*.18+fx*.24,y+dy*.18+fy*.24,zt+1.16)] if i==0 else [(x-dx*.25-fx*.02,y-dy*.25-fy*.02,zt+.98),(x+dx*.25-fx*.02,y+dy*.25-fy*.02,zt+.98)])
            c.pose(x,y,yw,z=zt,cad=.93,inc=.06+q*.5+.06*no,manos=man,dm=[(dx*.9,dy*.9,-.1),(-dx*.9,-dy*.9,.1)] if i==0 else [(dx*.5,dy*.5,-.7),(-dx*.5,-dy*.5,-.7)],cab=.22+.06*math.sin(t*1.3+i),giro=.34*math.sin((t-3.9)*8.2+i)*no,cierre=(.4,.4))
        u=S((t-1.9)/1.7); v=S((t-6.3)/1.2); TI[0].location=(-.75+2.6*(1-u)+2.4*v,-2.2-.9*(1-u),.02*abs(math.sin(t*9))*(0<u<1)); TI[1].rotation_euler=(0,-.16-1.25*S((t-3.9)/.5)*(1-S((t-5.6)/.5)),0)
    camara(CO,K,DUR,f=3.5)
elif T0=='parche':  # 219.6-222.6: revienta la caldera y el parche
    HA.location=(0,0,-20); pa=caja('parche',(0,0,0),(.34,.05,.34),mat('parche','b9a27c',.4,me=.8,bump=(14,.4,.01,.3)),.01); TU_=[tubo('tor',[(0,0,0),(0,-.001,0),(0,-.05,0),(0,-.051,0)],[.001,.03,.03,.001],bro,6) for _ in range(4)]; PC=(2.35,1.02,1.0)
    K=[(0,2.9,-1.5,1.1, 2.3,1.0,1.0, 38,.04),(1.2,2.7,-1.3,1.05, 2.35,1.0,1.0, 42,0),(3.2,2.1,-.7,1.1, 2.35,1.0,1.0, 46,-.03)]
    def an(t):
        gira(0); vapor(t,.12,(PC[0],PC[1]-.05,PC[2]),(-.3,-1.1,.35),1.0); u=min(1,max(0,(t-1.15)/.3)); pa.location=(PC[0],PC[1]-2.2*(1-u)**2,PC[2]+.5*(1-u)); pa.rotation_euler=((1-u)*.8,(1-u)*1.5,0)
        for i,o in enumerate(TU_): a,b_=((-1,-1),(1,-1),(1,1),(-1,1))[i]; k=min(1,max(0,(t-1.55-i*.2)/.18)); o.location=(PC[0]+a*.13,PC[1]-.03-1.2*(1-k)**2,PC[2]+b_*.13) if k>0 else (0,0,-20); o.rotation_euler[1]=9*k
    camara(CO,K,DUR,f=3.2,golpes=((.14,.014),(1.45,.012)))
bruma('bfe4f5',16,140,.75,.9,('vapor',))
A['N']=int(DUR*24); rinde(A,an)
