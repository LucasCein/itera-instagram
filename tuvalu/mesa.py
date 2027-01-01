# Modelo G: el escritorio de Cara David, 1897. Madera, lampara, fotos y papeles reales. 1 unidad = 10 cm
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
A=args(); s,CO=inicia(A,.7,'AgX - Medium High Contrast'); r=random.Random(5); g=np.random.default_rng(5); AQ=os.path.dirname(os.path.abspath(__file__))+'/im/'
def madera(n='madera',a='6b3a1e',b='a8683a',e=(.35,6.,6.)):
    m=D.materials.new(n); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=e; t.links.new(tc.outputs['Object'],mp.inputs[0]); z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1.1; z.inputs['Detail'].default_value=9; z.inputs['Distortion'].default_value=1.2; t.links.new(mp.outputs[0],z.inputs['Vector']); cr=t.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.32; cr.color_ramp.elements[1].position=.68; cr.color_ramp.elements[0].color=(*lin(a),1); cr.color_ramp.elements[1].color=(*lin(b),1); t.links.new(z.outputs[0],cr.inputs[0]); t.links.new(cr.outputs[0],p.inputs['Base Color']); u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.25; u.inputs['Distance'].default_value=.03; t.links.new(z.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],p.inputs['Normal']); p.inputs['Roughness'].default_value=.38; return m
MM=madera()
for i in range(9): caja('tabla',(0,-12+i*3.,-.25),(60,2.97,.5),MM,.03).location.x=r.uniform(-3,3)
def papel(img,w,h=None,c=(1,1,1),curva=.12,seed=1,ru=.55,grueso=.01,vidrio=False):
    """hoja con imagen, apenas combada. Devuelve el objeto centrado en el origen"""
    im=D.images.load(img if img[0]=='/' else AQ+img,check_existing=True); h=h or w*im.size[1]/im.size[0]; n=28; X,Y=np.meshgrid(np.linspace(-.5,.5,n),np.linspace(-.5,.5,n)); q=random.Random(seed); a,b=q.uniform(.3,1),q.uniform(-.6,.6); Z=curva*(a*(2*X)**2*.5+b*(2*X)*(2*Y)*.4+.5*(2*Y)**4*.4)+.012
    o=malla('papel',np.stack([X*w,Y*h,Z],-1),rej(n,n)[:,::-1],None); uv=o.data.uv_layers.new(name='u'); L=np.empty(len(o.data.loops),'i4'); o.data.loops.foreach_get('vertex_index',L); uv.data.foreach_set('uv',(np.stack([X,Y],-1).reshape(-1,2)[L]+.5).astype('f4').ravel())
    m=mat('papel',c,ru); t=m.node_tree; x=t.nodes.new('ShaderNodeTexImage'); x.image=im; x.extension='EXTEND'; p=t.nodes['Principled BSDF']; t.links.new(x.outputs[0],p.inputs['Base Color']); o.data.materials.append(m); d=o.modifiers.new('s','SOLIDIFY'); d.thickness=grueso; d.offset=-1; return o
def cae(o,t,t0,p,rz,alto=7,lado=(3,-6),dur=.55):
    """una hoja que cae a la mesa: entra girando, planea y se asienta"""
    u=(t-t0)/dur; 
    if u<0: o.location=(0,0,-50); return
    k=min(1,u); e=1-(1-k)**3; reb=.0 if k<1 else math.exp(-(u-1)*5)*math.sin((u-1)*16)
    o.location=(p[0]+lado[0]*(1-e),p[1]+lado[1]*(1-e),p[2]+alto*(1-k)**2); o.rotation_euler=((1-e)*.9+.012*reb,(1-e)*-.6,rz+(1-e)*1.1+.01*reb)
LL=punto((-7,7,9),2600,(1,.62,.30),.7); LV=D.lights.new('v','AREA'); LV.energy=900; LV.color=(.50,.72,1.); LV.size=9; oV=D.objects.new('v',LV); s.collection.objects.link(oV); oV.location=(11,9,12); oV.rotation_euler=(V((0,0,0))-V(oV.location)).to_track_quat('-Z','Y').to_euler()
w=D.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.16,.17,.22,1); w.node_tree.nodes['Background'].inputs[1].default_value=.9
bro=mat('bronce','c98a3c',.28,me=1.,bump=(9,.15,.01,.2)); hie=mat('hierro','4a4d55',.35,me=.9,bump=(11,.35,.015,.35)); oxi=mat('oxido','a8522a',.75,me=.25,bump=(9,.7,.03,.45)); neg=mat('negro','17161a',.5)
def lampara(x,y):
    P=[(0,0,0),(0,0,.02),(0,0,.35),(0,0,.6),(0,0,1.3),(0,0,1.9),(0,0,2.0)]; o=tubo('base',[(x+a,y+b,c) for a,b,c in P],[1.1,1.15,1.05,.35,.5,.95,.3],bro,40); v=mat('vidrio','ffffff',.02); v.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=1; v.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.1; tubo('tubo',[(x,y,z) for z in(2.,2.4,3.,3.6,4.4,5.2)],[.42,.62,.74,.55,.38,.36],v,40); f=tubo('llama',[(x,y,z) for z in(2.3,2.5,2.9,3.3,3.5)],[.02,.16,.17,.07,.005],mat('llama','ffb040',.5,'ff9a30',14),20); return f
def lupa(x,y,rz): 
    a=np.linspace(0,math.tau,49); o=tubo('aro',[(1.3*math.cos(t),1.3*math.sin(t),.12) for t in a],.09,bro,10); m=tubo('mango',[(1.35,0,.12),(1.6,0,.12),(1.7,0,.12),(3.6,0,.12),(3.7,0,.12)],[.07,.09,.15,.18,.05],madera('ebano','20120c','3c2416'),16); m.parent=o; o.location=(x,y,0); o.rotation_euler[2]=rz; return o
