# Modelo E: el atolon real (Sentinel-2, ESA WorldCover 2021). 1 unidad = 1 km
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
A=args(); s,CO=inicia(A,.15); r=random.Random(9); AQ=os.path.dirname(os.path.abspath(__file__))+'/tex/'; T0=A['toma'] or 'llega'
W,H=26.42,28.63   # km
def xy(lon,lat): return ((lon-179.12)*110.1,(lat+8.53)*110.57)
Mk=np.load(AQ+'sat_m.npy'); h_,w_=Mk.shape
def masc(x,y): i,j=int((.5-y/H)*h_),int((x/W+.5)*w_); return Mk[min(max(i,0),h_-1),min(max(j,0),w_-1)]
n=900; X,Y=np.meshgrid(np.linspace(-W/2,W/2,n),np.linspace(-H/2,H/2,n)); ii=np.clip(((.5-Y/H)*h_).astype(int),0,h_-1); jj=np.clip(((X/W+.5)*w_).astype(int),0,w_-1); Z=.02*gf((Mk[ii,jj]>=2).astype('f4'),.8)
def texmat(nom,ru=.5):
    m=mat(nom,(1,1,1),ru); t=m.node_tree; x=t.nodes.new('ShaderNodeTexImage'); x.image=D.images.load(AQ+nom); x.extension='EXTEND'; x.interpolation='Cubic'; p=t.nodes['Principled BSDF']; t.links.new(x.outputs[0],p.inputs['Base Color'])
    z=t.nodes.new('ShaderNodeTexNoise'); z.noise_dimensions='4D'; z.inputs['Scale'].default_value=9; z.inputs['Detail'].default_value=8; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],z.inputs['Vector']); u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.22; u.inputs['Distance'].default_value=.02; t.links.new(z.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],p.inputs['Normal']); return m,z
MS,OL=texmat('sat.jpg',.28); SU=malla('sat',np.stack([X,Y,Z],-1),rej(n,n)[:,::-1],MS); uv=SU.data.uv_layers.new(name='u'); L=np.empty(len(SU.data.loops),'i4'); SU.data.loops.foreach_get('vertex_index',L); uv.data.foreach_set('uv',np.stack([X/W+.5,Y/H+.5],-1).reshape(-1,2)[L].astype('f4').ravel())
mo=mat('oceano','073380',.28,bump=(9,.22,.02)); malla('oceano',[(-900,-900,-.012),(900,-900,-.012),(900,900,-.012),(-900,900,-.012)],[[0,1,2,3]],mo)
SO=sol((.55,.45,-.62),4.6,(1,.90,.74),.01); LM=cielo('dff0ff','8cc8f5','2a7fe0',.55)
# nubes de alisio: racimos
def nubes(n_,z0=1.3,e=(.25,.9),R=26,evita=0):
    m=mat('nube','ffffff',1); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.80; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=(.9,.95,1,1); p.inputs['Emission Strength'].default_value=.22; B_=[]
    lw=m.node_tree.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; mr=m.node_tree.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.25; mr.inputs[2].default_value=.95; mr.inputs[3].default_value=.92; mr.inputs[4].default_value=0; m.node_tree.links.new(lw.outputs['Facing'],mr.inputs[0]); m.node_tree.links.new(mr.outputs[0],p.inputs['Alpha'])
    for k in range(6):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=1); o=bpy.context.object; co=np.array([v.co for v in o.data.vertices]); d=np.array([sum(.5**j*abs(noise.noise(V(c)*(1.6*2**j)+V((k*7,j,0)))) for j in range(4)) for c in co]); co*=(.72+.75*d)[:,None]; co[:,2]=np.maximum(co[:,2],-.18); o.data.vertices.foreach_set('co',co.astype('f4').ravel()); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool)); o.data.materials.append(m); o.hide_render=True; B_.append(o)
    N_=[]
    for _ in range(n_):
        cx,cy=r.uniform(-R,R),r.uniform(-R,R)
        if math.hypot(cx,cy)<evita or math.hypot(cx-5.5,cy+7)<5.5: continue
        t_=r.uniform(*e)
        for _ in range(r.randint(3,8)): q=t_*r.uniform(.35,1); N_.append((inst(r.choice(B_),(cx+r.gauss(0,1)*t_*1.3,cy+r.gauss(0,1)*t_*.7,z0+r.uniform(0,.15)),(0,0,r.random()*6),(q,q*.85,q*.62)),))
    return [q[0] for q in N_]
DUR=dict(llega=8.9,arriba=6.6,pueblo=6.3,aleja=8.)[T0]
if T0=='llega':     # 15.0-23.9
    NU=nubes(70,1.6,(.25,.8),24); K=[(0,-6,-30,44, 0,0,0, 32,.10),(3.6,-1,-22,19, 1,.5,0, 30,.03),(6.4,4,-14,6.0, 4,1,0, 28,-.03),(8.9,6.2,-8.2,2.2, 6.5,2.6,0, 28,0)]; br_=('9fd0f5',28,150,.85,.95)
elif T0=='arriba':  # 42.0-48.6
    NU=nubes(34,1.8,(.25,.7),26,6); K=[(0,.5,-4.0,30, .5,-.9,0, 34,.35),(3.6,.5,-4.2,25, .5,-1.0,0, 34,.02),(6.6,7.5,-15.5,6.4, 7.0,-3,0, 30,0)]; br_=('9fd0f5',30,150,.8,.95)
elif T0=='aleja':   # 461-467+
    NU=nubes(60,1.5,(.25,.8),28,3); K=[(0,8.1,-.6,.55, 8.3,.9,.0, 28,0),(3.2,7.2,-6.0,5.0, 7.0,1.2,0, 28,0),(8.,.6,-10.,33, .4,.0,0, 30,-.06)]; br_=('9fd0f5',28,150,.8,.95)
elif T0=='pueblo':  # 364.2-370.5: la capital con casas y palmeras
    NU=nubes(20,2.,(.3,.7),30,7); cx,cy=xy(179.1965,-8.5205); K=[(0,cx-1.25,cy-1.45,.75, cx-.05,cy+.1,0, 30,.04),(3.2,cx-.2,cy-1.35,.36, cx+.05,cy+.1,0, 30,0),(6.3,cx+.75,cy-1.0,.30, cx+.05,cy+.25,0, 30,-.03)]; br_=('a9d6f5',3.5,40,.85,.95)
    mt=mat('tronco','8a6a4a',.9); mh=mat('hoja','3f8f2a',.5); PL=[palma(r,h,mt,mh) for h in(8,10,11.5)]; CP=[copa(k,mat('mata',h,.8,bump=(5,.9,.3,.4))) for k,h in enumerate(('2f7f33','4f9434','1f6a38'))]; TE=[mat('chapa',h,.45) for h in('e8eef2','c9d6de','3f8fc4','c9563c','6fae8a','f2f2ea')]; PA=mat('pared','f2ead8',.8); CA=[]
    for m in TE:
        o=malla('casa',[(-1,-.7,0),(1,-.7,0),(1,.7,0),(-1,.7,0),(-1,-.7,.55),(1,-.7,.55),(1,.7,.55),(-1,.7,.55),(-1.12,0,1.0),(1.12,0,1.0),(-1.12,-.85,.5),(1.12,-.85,.5),(1.12,.85,.5),(-1.12,.85,.5)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(10,11,9,8),(12,13,8,9),(13,10,8),(11,12,9)],PA,False); o.data.materials.append(m); o.data.polygons.foreach_set('material_index',np.array([0,0,0,0,1,1,1,1],'i4')); o.hide_render=True; CA.append(o)
    k=0
    for _ in range(120000):
        x,y=cx+r.uniform(-1.6,1.7),cy+r.uniform(-1.5,2.2); m_=masc(x,y)
        if m_==2: 
            if r.random()<.62: inst(r.choice(PL),(x,y,.012),(0,0,r.random()*6),r.uniform(.0008,.0014))
            else: e=r.uniform(.0025,.0055); inst(r.choice(CP),(x,y,.012),(0,0,r.random()*6),(e,e,e*.9)); 
            k+=1
        elif m_==3 and r.random()<.30: inst(r.choice(CA),(x,y,.013),(0,0,.85+r.choice((0,1.57))+r.gauss(0,.08)),r.uniform(.005,.0095)); k+=1
        if k>15000: break
    print('objetos',k)
camara(CO,K,DUR,f=16); bruma(*br_)
def an(t):
    OL.inputs['W'].default_value=t*.35
    for i,o in enumerate(NU): o.location.x+=0
A['N']=int(DUR*24); rinde(A,an)
