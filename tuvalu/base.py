# utilidades comunes: Mapa Tomado, video de Tuvalu
import bpy,sys,math,random,os,time,numpy as np
from mathutils import Vector as V,Quaternion as Q,noise
from scipy.ndimage import gaussian_filter as gf
D=bpy.data
def lin(h): q=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); return np.where(q<.04045,q/12.92,((q+.055)/1.055)**2.4)
def args():
    a=sys.argv; g=lambda k,d:a[a.index('--'+k)+1] if '--'+k in a else d
    L=g('list','0'); L=[int(x) for x in L.split(',') if x] if ':' not in L else list(range(*map(int,L.split(':'))))
    return dict(out=g('out','cuadros'),w=int(g('w',640)),h=int(g('h',360)),sp=int(g('samples',16)),L=L,mb='--nomb' not in a,toma=g('toma',''))
def inicia(A,exp=.2,look='AgX - Punchy',bounces=4):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; r=s.render; r.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=A['sp']; c.use_adaptive_sampling=True; c.adaptive_threshold=.035; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=bounces; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=3; c.transparent_max_bounces=6; c.sample_clamp_indirect=3; c.caustics_reflective=c.caustics_refractive=False
    r.resolution_x,r.resolution_y,r.resolution_percentage=A['w'],A['h'],100; r.use_persistent_data=True; r.fps=24; r.use_motion_blur=A['mb']; r.motion_blur_shutter=.4
    s.view_settings.view_transform='AgX'; s.view_settings.look=look; s.view_settings.exposure=exp; r.image_settings.file_format='JPEG'; r.image_settings.quality=95
    ca=D.cameras.new('c'); co=D.objects.new('c',ca); s.collection.objects.link(co); s.camera=co; ca.sensor_width=36; ca.clip_start=.005; ca.clip_end=900; ca.dof.use_dof=True; co.rotation_mode='QUATERNION'; return s,co
def mat(n,c=(.8,.8,.8),ru=.6,em=None,ef=0,me=0,vc=None,bump=None,tr=0):
    m=D.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']
    c=lin(c) if isinstance(c,str) else c; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=ru; b.inputs['Metallic'].default_value=me
    if em is not None: b.inputs['Emission Color'].default_value=(*(lin(em) if isinstance(em,str) else em),1); b.inputs['Emission Strength'].default_value=ef
    if vc: v=t.nodes.new('ShaderNodeVertexColor'); v.layer_name=vc; t.links.new(v.outputs[0],b.inputs['Base Color'])
    if bump:
        es,fu,di=bump[:3]; z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=es; z.inputs['Detail'].default_value=7; z.inputs['Roughness'].default_value=.62; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],z.inputs['Vector']); u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=fu; u.inputs['Distance'].default_value=di; t.links.new(z.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],b.inputs['Normal'])
        if len(bump)>3:   # variacion de tono con el mismo ruido
            rp=t.nodes.new('ShaderNodeMapRange'); rp.inputs[1].default_value=.3; rp.inputs[2].default_value=.7; rp.inputs[3].default_value=1-bump[3]; rp.inputs[4].default_value=1+bump[3]; t.links.new(z.outputs[0],rp.inputs[0]); mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
            if vc: t.links.new(v.outputs[0],mx.inputs[6])
            else: mx.inputs[6].default_value=(*c,1)
            t.links.new(rp.outputs[0],mx.inputs[7]); t.links.new(mx.outputs[2],b.inputs['Base Color'])
    return m
def malla(n,co,fa,m=None,suave=True,col=None,link=True):
    me=D.meshes.new(n); co=np.asarray(co,'f4').reshape(-1,3)
    if isinstance(fa,list) and len({len(f) for f in fa})>1: me.from_pydata(co.tolist(),[],[list(map(int,f)) for f in fa])
    else:
        fa=np.asarray(fa,'i4'); k=fa.shape[1]; me.vertices.add(len(co)); me.vertices.foreach_set('co',co.ravel()); me.loops.add(fa.size); me.loops.foreach_set('vertex_index',fa.ravel()); me.polygons.add(len(fa)); me.polygons.foreach_set('loop_start',np.arange(0,fa.size,k,dtype='i4')); me.update(calc_edges=True)
    if suave: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    if col is not None: pinta(me,col)
    o=D.objects.new(n,me)
    if link: bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def pinta(me,col):
    a=me.color_attributes.get('c') or me.color_attributes.new('c','FLOAT_COLOR','POINT'); col=np.asarray(col,'f4').reshape(-1,3); a.data.foreach_set('color',np.c_[col,np.ones(len(col),'f4')].astype('f4').ravel())
def rej(h,w): I=np.arange(h*w).reshape(h,w); return np.stack([I[1:,:-1],I[1:,1:],I[:-1,1:],I[:-1,:-1]],-1).reshape(-1,4)
def inst(o,p,r=(0,0,0),s=1.,m=None):
    q=D.objects.new('i',o.data); bpy.context.scene.collection.objects.link(q); q.location=p; q.rotation_euler=r; q.scale=s if hasattr(s,'__len__') else (s,)*3; return q
def tubo(n,P,R,m,M=10,tapa=True):
    P=np.asarray(P,'f4'); R=np.broadcast_to(R,len(P)); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; u=np.array([0,0,1.]) if abs(T[0][2])<.9 else np.array([1.,0,0]); co=[]
    for p,t,r in zip(P,T,R):
        a=np.cross(t,u); a/=np.linalg.norm(a)+1e-9; b=np.cross(t,a); an=np.arange(M)*2*np.pi/M; co.append(p+r*(np.cos(an)[:,None]*a+np.sin(an)[:,None]*b))
    k=len(P); f=[[j*M+i,j*M+(i+1)%M,(j+1)*M+(i+1)%M,(j+1)*M+i] for j in range(k-1) for i in range(M)]; return malla(n,np.concatenate(co),np.array(f),m)
def caja(n,c,d,m,bev=.0,rz=0):
    x,y,z=[q/2 for q in d]; co=[(sx*x,sy*y,sz*z) for sz in(-1,1) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]; o=malla(n,co,np.array([(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]),m,False); o.location=c; o.rotation_euler[2]=rz
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return o
def sol(dirv,e,col=(1,.87,.68),ang=.02):
    l=D.lights.new('s','SUN'); l.energy=e; l.angle=ang; l.color=col; o=D.objects.new('s',l); bpy.context.scene.collection.objects.link(o); o.rotation_euler=V(dirv).to_track_quat('-Z','Y').to_euler(); return o
def punto(p,w,col,r=.05):
    l=D.lights.new('p','POINT'); l.energy=w; l.color=col; l.shadow_soft_size=r; o=D.objects.new('p',l); bpy.context.scene.collection.objects.link(o); o.location=p; return o
def cielo(hor='ffe9c4',med='8fd4fb',cen='1f7fe6',luz=.45,ver=1.4):
    s=bpy.context.scene; w=D.worlds.new('w'); s.world=w; w.use_nodes=True; t=w.node_tree; bg=t.nodes['Background'];  tc=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Generated'],sp.inputs[0]); cr=t.nodes.new('ShaderNodeValToRGB'); t.links.new(sp.outputs[2],cr.inputs[0]); e=cr.color_ramp; e.elements[0].position=0; e.elements[0].color=(*lin(hor),1); e.elements[1].position=.45; e.elements[1].color=(*lin(cen),1); x=e.elements.new(.10); x.color=(*lin(med),1); 
    mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.,1.,4.2); t.links.new(tc.outputs['Generated'],mp.inputs[0]); nb=t.nodes.new('ShaderNodeTexNoise'); nb.inputs['Scale'].default_value=2.6; nb.inputs['Detail'].default_value=9; nb.inputs['Roughness'].default_value=.56; t.links.new(mp.outputs[0],nb.inputs['Vector']); r2=t.nodes.new('ShaderNodeMapRange'); r2.inputs[1].default_value=.53; r2.inputs[2].default_value=.70; r2.inputs[4].default_value=.85; t.links.new(nb.outputs[0],r2.inputs[0]); mn=t.nodes.new('ShaderNodeMix'); mn.data_type='RGBA'; t.links.new(r2.outputs[0],mn.inputs[0]); t.links.new(cr.outputs[0],mn.inputs[6]); mn.inputs[7].default_value=(1,.97,.93,1); t.links.new(mn.outputs[2],bg.inputs[0]); q=t.nodes.new('ShaderNodeLightPath'); m=t.nodes.new('ShaderNodeMapRange'); t.links.new(q.outputs['Is Camera Ray'],m.inputs[0]); m.inputs[3].default_value=luz; m.inputs[4].default_value=ver; t.links.new(m.outputs[0],bg.inputs[1]); return m
def bruma(col,d0,d1,mx=.9,ef=1.,salvo=()):
    for m in D.materials:
        if not m.use_nodes or m.name.split('.')[0] in salvo: continue
        t=m.node_tree; out=[q for q in t.nodes if q.type=='OUTPUT_MATERIAL'][0]
        if not out.inputs[0].links: continue
        src=out.inputs[0].links[0].from_socket; cd=t.nodes.new('ShaderNodeCameraData'); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=d0; mr.inputs[2].default_value=d1; mr.inputs[4].default_value=mx; t.links.new(cd.outputs['View Distance'],mr.inputs[0]); em=t.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(*lin(col),1); em.inputs[1].default_value=ef; x=t.nodes.new('ShaderNodeMixShader'); t.links.new(mr.outputs[0],x.inputs[0]); t.links.new(src,x.inputs[1]); t.links.new(em.outputs[0],x.inputs[2]); t.links.new(x.outputs[0],out.inputs[0])
S=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(min(1,max(0,x)))
def brote(x): return 0 if x<=0 else 1-math.exp(-6.5*x)*math.cos(11*x)
def claves(K,t):
    """K=[(t,valor...)]: interpolacion suave (Catmull-Rom monotona por tramo con aceleracion)"""
    T=[k[0] for k in K]
    if t<=T[0]: return np.array(K[0][1:],float)
    if t>=T[-1]: return np.array(K[-1][1:],float)
    i=max(j for j in range(len(T)) if T[j]<=t); a=np.array(K[i][1:],float); b=np.array(K[i+1][1:],float); u=(t-T[i])/(T[i+1]-T[i]); p=np.array(K[i-1][1:],float) if i else a; n=np.array(K[i+2][1:],float) if i+2<len(K) else b
    h=T[i+1]-T[i]; da=(b-p)/(T[i+1]-T[i-1])*h if i else (b-a)*0; db=(n-a)/(T[i+2]-T[i])*h if i+2<len(K) else (b-a)*0
    u2,u3=u*u,u*u*u; return (2*u3-3*u2+1)*a+(u3-2*u2+u)*da+(-2*u3+3*u2)*b+(u3-u2)*db
def camara(co,K,dur,res=(55,13),golpes=(),f=2.8,foco=None,temb=.0015):
    """K: (t, px,py,pz, mx,my,mz, lente, rol). Resorte: la camara llega tarde, se pasa y vuelve"""
    if os.environ.get('CAMV'):
        import camv; o_=camv.V[os.environ['CAMV']]; K=o_[0]; f=o_[1]; golpes=golpes if len(o_)<4 else (); pf=o_[2] if len(o_)>2 else None; foco=(lambda t:pf) if pf else None; dur=max(dur,K[-1][0])
    dt=1/96; N=int(dur*24); k0=claves(K,0); p=k0[:6].copy(); v=np.zeros(6); P=[]; t=-.8
    while t<dur+.2:
        o=claves(K,max(t,0))[:6]; v+=((o-p)*res[0]-v*res[1])*dt; p=p+v*dt; P.append(p.copy()); t+=dt
    qa=None; ca=co.data; ca.dof.aperture_fstop=f
    for fr in range(-1,N+2):
        t=fr/24; i=min(max(int(round((t+.8)/dt)),0),len(P)-1); q=P[i]; k=claves(K,max(t,0)); a=V(q[:3]); b=V(q[3:6]); j0=P[max(i-10,0)]; j1=P[min(i+10,len(P)-1)]; lado=(j1[3]-j0[3])*.02
        sac=sum(A*math.exp(-(t-g)*6)*math.sin((t-g)*52) for g,A in golpes if t>g); nx=temb*noise.noise((t*1.7,3,0)); ny=temb*noise.noise((t*1.9,9,4))
        qq=(b-a).to_track_quat('-Z','Y')@Q((0,0,1),k[7]-max(-.08,min(.08,lado)))@Q((1,0,0),sac+nx)@Q((0,1,0),ny+sac*.5)
        if qa and qa.dot(qq)<0: qq.negate()
        qa=qq; co.location=a; co.rotation_quaternion=qq; ca.lens=k[6]; ca.dof.focus_distance=(V(foco(t))-a).length if foco else (b-a).length
        for d,c in((co,'location'),(co,'rotation_quaternion'),(ca,'lens'),(ca.dof,'focus_distance')): d.keyframe_insert(c,frame=fr)
def rinde(A,anima=None):
    s=bpy.context.scene; os.makedirs(A['out'],exist_ok=True)
    for f in A['L']:
        fn=f"{A['out']}/{f:05d}.jpg"
        if os.path.exists(fn): continue
        a=time.time(); s.frame_set(f)
        if anima: anima(f/24); s.frame_set(f)
        s.render.filepath=f"{A['out']}/tmp{os.getpid()}.jpg"; bpy.ops.render.render(write_still=True); os.replace(s.render.filepath,fn); print(f,round(time.time()-a,1),flush=True)
def poroso(m,esc=3.2):
    t=m.node_tree; b=t.nodes['Principled BSDF']; tc=t.nodes.new('ShaderNodeTexCoord'); prev=b.inputs['Normal'].links[0].from_socket; base=b.inputs['Base Color'].links[0].from_socket
    nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.; nz.inputs['Detail'].default_value=4; t.links.new(tc.outputs['Object'],nz.inputs['Vector']); ad=t.nodes.new('ShaderNodeVectorMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=(.35,)*3; t.links.new(nz.outputs[1],ad.inputs[0]); t.links.new(tc.outputs['Object'],ad.inputs[2])
    for e,f,d_,lo,hi,osc_ in((esc,.9,.10,.10,.42,.45),(esc*4.3,.7,.03,.12,.45,.30)):
        v=t.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=e; t.links.new(ad.outputs[0],v.inputs['Vector']); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=lo; mr.inputs[2].default_value=hi; t.links.new(v.outputs['Distance'],mr.inputs[0])
        # solo hay poros donde el ruido lo permite
        mk=t.nodes.new('ShaderNodeMapRange'); mk.inputs[1].default_value=.46; mk.inputs[2].default_value=.58; mk.inputs[3].default_value=1; mk.inputs[4].default_value=0; t.links.new(nz.outputs[0],mk.inputs[0]); mx_=t.nodes.new('ShaderNodeMath'); mx_.operation='MAXIMUM'; t.links.new(mr.outputs[0],mx_.inputs[0]); t.links.new(mk.outputs[0],mx_.inputs[1])
        u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=f; u.inputs['Distance'].default_value=d_; t.links.new(mx_.outputs[0],u.inputs['Height']); t.links.new(prev,u.inputs['Normal']); prev=u.outputs[0]
        r_=t.nodes.new('ShaderNodeMapRange'); r_.inputs[3].default_value=1-osc_; r_.inputs[4].default_value=1; t.links.new(mx_.outputs[0],r_.inputs[0]); q=t.nodes.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type='MULTIPLY'; q.inputs[0].default_value=1; t.links.new(base,q.inputs[6]); t.links.new(r_.outputs[0],q.inputs[7]); base=q.outputs[2]
    t.links.new(prev,b.inputs['Normal']); t.links.new(base,b.inputs['Base Color'])
def humo_suave(m,a=.5,esc=2.2,pot=1.6):
    """alfa = (de frente)^pot x ruido: sin contorno de globo"""
    t=m.node_tree; b=t.nodes['Principled BSDF']; bpy.context.scene.cycles.transparent_max_bounces=48; lw=t.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; i=t.nodes.new('ShaderNodeMath'); i.operation='SUBTRACT'; i.inputs[0].default_value=1; t.links.new(lw.outputs['Facing'],i.inputs[1]); p=t.nodes.new('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=pot; t.links.new(i.outputs[0],p.inputs[0])
    g=t.nodes.new('ShaderNodeNewGeometry'); z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=esc; z.inputs['Detail'].default_value=5; t.links.new(g.outputs['Position'],z.inputs['Vector']); r=t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.34; r.inputs[2].default_value=.64; r.inputs[3].default_value=.15; t.links.new(z.outputs[0],r.inputs[0]); q=t.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY'; t.links.new(p.outputs[0],q.inputs[0]); t.links.new(r.outputs[0],q.inputs[1]); k=t.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=a; t.links.new(q.outputs[0],k.inputs[0]); t.links.new(k.outputs[0],b.inputs['Alpha']); return m
# --- piezas
def palma(r,h,mt,mh):
    co=[];fa=[];M=10;cx=r.uniform(-.9,.9)*h*.22;cy=r.uniform(-.25,.25)*h*.5
    P=lambda v:V((cx*v**1.8,cy*v**1.8,h*v))
    for j in range(25):
        v=j/24;p=P(v);q=(.17-.08*v)*(1+.10*(j%2))*(1+.7*max(0,.08-v)/.08);co+=[tuple(p+V((q*math.cos(a*math.tau/M),q*math.sin(a*math.tau/M),0))) for a in range(M)]
    fa=[(j*M+a,j*M+(a+1)%M,(j+1)*M+(a+1)%M,(j+1)*M+a) for j in range(24) for a in range(M)];nt=len(fa);c=P(1.)
    for k in range(22):
        az=k*2.399+r.uniform(-.2,.2);el=1.2-1.7*(k/22)+r.uniform(-.1,.1);L=r.uniform(2.5,3.4)*(h/8)**.5;d=V((math.cos(az),math.sin(az),0));l=V((-d.y,d.x,0));p=c.copy();n=20;ang=el;pts=[]
        for i in range(n+1):pts.append((p.copy(),ang));p=p+(d*math.cos(ang)+V((0,0,math.sin(ang))))*(L/n);ang-=(.10+.05*(i/n))*(1.1 if el>.4 else .8)
        for i in range(1,n):
            a=pts[i][0];b=pts[i+1][0];u=i/n;ll=.85*math.sin(math.pi*min(1,u*.93+.10))**.7*(h/8)**.5
            for s in(-1,1):
                w=(b-a)*.75;tip=a+l*s*ll*.80+(b-a).normalized()*ll*.55+V((0,0,-ll*(.42+.3*r.random())));q=len(co);co+=[tuple(a-w*.5),tuple(a+w*.5),tuple(tip+w*.1),tuple(tip)];fa.append((q,q+1,q+2,q+3))
    for k in range(6):   # cocos
        an=k*1.05;q=len(co);z=c+V((.22*math.cos(an),.22*math.sin(an),-.28));co+=[tuple(z+V(x)*.15) for x in((1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1.2),(0,0,-1.2))];fa+=[(q,q+1,q+4,q+4),(q+1,q+2,q+4,q+4),(q+2,q+3,q+4,q+4),(q+3,q,q+4,q+4),(q+1,q,q+5,q+5),(q+2,q+1,q+5,q+5),(q+3,q+2,q+5,q+5),(q,q+3,q+5,q+5)]
    fa=[f if f[2]!=f[3] else f[:3] for f in fa]
    o=malla('palma',co,fa,mt);o.data.materials.append(mh);o.data.polygons.foreach_set('material_index',np.array([int(i>=nt) for i in range(len(fa))],'i4'));o.hide_render=True;return o
def coral(k,tipo,m):
    g=np.random.default_rng(k)
    if tipo=='cerebro':
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1);o=bpy.context.object;co=np.array([v.co for v in o.data.vertices]);f=np.array([noise.noise(V(c)*3.1+V((k*7,0,0))) for c in co]);co=co*(1+.055*np.sin(f*26))[:,None];co[:,2]*=.72;o.data.vertices.foreach_set('co',co.astype('f4').ravel());o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool));o.data.materials.append(m)
    else:
        ram=[]
        def rama(p,d,L,r,n):
            q=p+d*L;ram.append((p,q,r,r*.78))
            if n:
                for _ in range(2 if n<3 else 3):
                    e=(d+V(g.normal(0,.55,3).tolist())).normalized();e.z=abs(e.z)*.6+.25;rama(q,e.normalized(),L*.78,r*.76,n-1)
        for _ in range(5 if tipo=='rama' else 1):rama(V((0,0,-.1)),(V(g.normal(0,.5,3).tolist())+V((0,0,1))).normalized(),.38,.10,4)
        co=[];fa=[];M=7
        for p,q,a,b in ram:
            d=(q-p).normalized();u=d.orthogonal().normalized();w=d.cross(u);i=len(co)
            for c,r in((p,a),(q,b),(q+d*b*.7,b*.5)):co+=[tuple(c+(u*math.cos(x*math.tau/M)+w*math.sin(x*math.tau/M))*r) for x in range(M)]
            fa+=[(i+j*M+x,i+j*M+(x+1)%M,i+(j+1)*M+(x+1)%M,i+(j+1)*M+x) for j in range(2) for x in range(M)]
        o=malla('rama',co,np.array(fa),m)
    o.hide_render=True;return o
def cascote(k,m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1);o=bpy.context.object;g=random.Random(k);co=np.array([v.co for v in o.data.vertices])
    for _ in range(13):   # caras planas: piedra partida
        d=np.array([g.gauss(0,1) for _ in range(3)]);d/=np.linalg.norm(d);h=co@d;l=g.uniform(.45,.8);co-=np.maximum(h-l,0)[:,None]*d*.93
    co*=np.array([1,g.uniform(.6,.9),g.uniform(.45,.75)]);co+=np.array([noise.noise(V(c)*3+V((k,0,0))) for c in co])[:,None]*co*.16;o.data.vertices.foreach_set('co',co.astype('f4').ravel());o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool));o.data.materials.append(m);o.hide_render=True;return o
def copa(k,m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1);o=bpy.context.object;co=np.array([v.co for v in o.data.vertices]);g=np.random.default_rng(k);ce=g.standard_normal((34,3));ce/=np.linalg.norm(ce,axis=1)[:,None];d=(co@ce.T).max(1);q=co*(.72+.42*np.clip((d-.84)/.16,0,1)**.6)[:,None];q*=1+.06*g.standard_normal((len(q),1));q[:,2]=q[:,2]*.62+.5;o.data.vertices.foreach_set('co',q.astype('f4').ravel());o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool));o.data.materials.append(m);o.hide_render=True;return o
def rueda(R=1.,n=36,an=.24,m=None,gast=0.,rot=(),rayos=6,sem=1):
    """rueda dentada de fundicion. rot: indices de dientes partidos"""
    g=np.random.default_rng(sem);pf=[]
    for i in range(n):
        a0=i*math.tau/n;h=.105*R*(1-gast*g.uniform(.2,1));h=.012*R if i in rot else h
        for u,hh in((-.48,0),(-.27,0),(-.15,1),(.15,1),(.27,0)):pf.append((a0+u*math.tau/n,R+(h if hh else 0)*(1 if i not in rot else g.uniform(.3,1))))
    K=len(pf);P=np.array([(r*math.cos(a),r*math.sin(a)) for a,r in pf]);I=np.array([(.80*R*math.cos(a),.80*R*math.sin(a)) for a,_ in pf]);z=an*R/2
    co=np.concatenate([np.c_[P,np.full(K,-z)],np.c_[P,np.full(K,z)],np.c_[I,np.full(K,-z)],np.c_[I,np.full(K,z)]]);j=np.arange(K);k=(j+1)%K
    fa=np.concatenate([np.c_[j,k,k+K,j+K],np.c_[j+K,k+K,k+3*K,j+3*K],np.c_[j+2*K,j+3*K,k+3*K,k+2*K],np.c_[j,j+2*K,k+2*K,k]])
    o=malla('rueda',co,fa,m,False);b=o.modifiers.new('b','BEVEL');b.width=.012*R;b.segments=2;b.limit_method='ANGLE'
    pz=[o]
    for i in range(rayos):
        a=i*math.tau/rayos;c=caja('rayo',(0,0,0),(.66*R,.10*R,an*R*.62),m,.02*R);c.location=(.5*R*math.cos(a),.5*R*math.sin(a),0);c.rotation_euler=(0,0,a);pz.append(c)
    for r1,zz in((.22,1.25),(.13,1.7)):
        q=tubo('cubo',[(0,0,-z*zz),(0,0,-z*zz+.001),(0,0,z*zz-.001),(0,0,z*zz)],[r1*R*.01,r1*R,r1*R,r1*R*.01],m,32);pz.append(q)
    for q in pz[1:]:q.parent=o
    return o
