# Modelo B: el volcan que se hunde y el coral que crece. Medio atolon cortado. 1 unidad = 1 km aprox, vertical x2.2
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
A=args(); s,CO=inicia(A,.22); r=random.Random(3)
NA,NR=620,470; RMAX=420.
th=np.linspace(0,math.pi,NA); rr=np.r_[np.linspace(0,15,300)[:-1],15*np.exp(np.linspace(0,math.log(RMAX/15),NR-299))]; TH,RR=np.meshgrid(th,rr,indexing='ij'); XX,YY=RR*np.cos(TH),RR*np.sin(TH)
def fbm(X,Y,e,k,o=5,rid=False):
    from scipy.ndimage import map_coordinates; out=0;amp=1;tot=0
    for i in range(o):
        g=gf(np.random.default_rng(k*10+i).standard_normal((256,256)),1.2,mode='wrap'); g/=g.std(); v=map_coordinates(g,[(Y*e*2**i+37*i)%256,(X*e*2**i+11*i)%256],order=1,mode='wrap'); v=(1-2*abs(v)*.7) if rid else v; out=out+amp*v; tot+=amp; amp*=.52
    return out/tot
# contorno del arrecife: el de Funafuti, alargado e irregular
rb=8.2*(1+.13*np.cos(2*TH+.7)+.07*np.sin(3*TH+1)+.04*np.cos(5*TH)+.02*np.sin(9*TH)); rb=rb+.25*fbm(np.cos(TH)*40+60,np.sin(TH)*40+60,.3,5)[:, :]*0
q=RR/rb
bar=np.abs(((TH*9/math.pi+.5+.25*np.sin(3*RR*.4))%1)-.5)*2; carv=fbm(XX+50,YY+50,1.3,1,6,True)
CONO=lambda R_:np.interp(R_,[0,.5,1.1,2.6,4.8,7,10,15,22,30,420],[3.05,3.25,3.0,1.75,.72,.05,-1.6,-4.6,-8,-10.2,-10.6])
V0=CONO(RR)*(1+0*RR)+np.clip(1-RR/9,0,1)**.5*np.clip(RR/.8,0,1)*(.55*carv-.25*(1-bar)*np.clip(RR/2,0,1))+.16*fbm(XX+9,YY+9,2.,2)*np.clip(RR/1,0,1)
V0=V0-np.exp(-(RR/.55)**2)*.55   # crater
EXAG=1.
cf=fbm(XX+70,YY+20,3.1,7); cf2=fbm(XX+20,YY+80,.9,8)
def coral_z(Tp,sub):
    """Tp 0..1: avance. sub: hundimiento del volcan. Altura de la superficie viva"""
    # anillo crece desde la orilla hacia afuera
    vz=V0-sub; re=rb; borde=np.exp(-((q-1)/.085)**2); pla=np.clip((1.02-q)/.05,0,1)
    lag=-.16-.34*S(Tp*1.1)*np.clip((1-q)/.25,0,1)+.05*cf2+.03*cf      # fondo de laguna
    cre=-.02+.035*cf                      # cresta a ras del agua
    aro=np.exp(-((q-.965)/.055)**2); z=lag*(1-aro)+cre*aro
    tal=-.04-(np.maximum(q-1.,0)*rb)*2.3-.10*np.abs(cf)*np.clip((q-1)*20,0,1)   # talud exterior empinado
    z=np.where(q>1.,np.minimum(cre,tal),z); return z
def ob(n,m): return malla(n,np.stack([XX,YY,V0],-1),rej(NA,NR)[:,::-1],m,True,np.ones(XX.shape+(3,))*.5)
MV=mat('sup',vc='c',ru=.85,bump=(2.2,.55,.10,.22)); SUP=ob('sup',MV)
# cara del corte: dos perfiles (derecha th=0, izquierda th=pi)
NC=420; xs=np.r_[-rr[::-1],rr[1:]]; MC=mat('corte',vc='c',ru=.8,bump=(3.5,.7,.06,.25)); nz=NC; vv=np.linspace(0,1,nz)[:,None]; CX=np.broadcast_to(xs,(nz,len(xs)))
CAR=malla('cara',np.stack([CX,np.zeros_like(CX),CX*0],-1),rej(nz,len(xs))[:,::-1],MC,True,np.ones((nz,len(xs),3))*.5)
EMI=[0]; CAR.data.attributes.new('em','FLOAT','POINT'); _b=MC.node_tree.nodes['Principled BSDF']; _a=MC.node_tree.nodes.new('ShaderNodeAttribute'); _a.attribute_name='em'; _m=MC.node_tree.nodes.new('ShaderNodeMath'); _m.operation='MULTIPLY'; _m.inputs[1].default_value=2.2; MC.node_tree.links.new(_a.outputs['Fac'],_m.inputs[0]); MC.node_tree.links.new(_m.outputs[0],_b.inputs['Emission Strength']); MC.node_tree.links.new([x for x in MC.node_tree.nodes if x.type=='VERTEX_COLOR'][0].outputs[0],_b.inputs['Emission Color']); poroso(MC,5.)
g1=gf(np.random.default_rng(1).standard_normal((700,len(xs))),(2,26)); g1/=g1.std(); g2=gf(np.random.default_rng(2).standard_normal((700,len(xs))),(1.6,2.2)); g2/=g2.std(); g3=gf(np.random.default_rng(4).standard_normal((700,len(xs))),(18,14)); g3/=g3.std()
ZB=-16.
def muestra(g,z): i=np.clip((z-ZB)/20.5*699,0,699).astype(int); return g[i,np.arange(len(xs))[None,:]]
L_=lambda h:lin(h)
mot=np.clip((fbm(np.cos(TH)*30+60,np.sin(TH)*30+60,.55,15)+.05+.25*np.cos(TH*1.0))/.25,0,1)*np.exp(-((q-.965-.006*cf)/.016)**2)
PLIE=np.clip(fbm(XX+30,YY+10,7.,21),-2,2)
def anima(sub,Tp,viv=1.,brillo=0.,motu=0.,banco=0.,oculto=0.):
    """sub hundimiento (0..3.6), Tp crecimiento 0..1"""
    vz=V0-sub; cz=coral_z(Tp,sub); ok=(q<1.0+.9*Tp+.02)
    cz=np.where(q>1,cz,cz); pegado=cz>vz     # donde el coral queda por encima de la roca
    cz=cz+.10*mot*motu; act=S(Tp*12); z=np.where(pegado,vz+(cz-vz)*act,vz); cor=np.clip((z-vz)/.06,0,1)
    sl=np.gradient(V0,axis=1)/np.gradient(rr)[None]; em=np.clip(z/.25+.2*cf,0,1); alto=np.clip(z/2.4,0,1)
    rojo=L_('5a3a2c')[None,None]*(1+.25*cf[...,None]); ver=L_('2c7d22')*(1+.22*cf[...,None]+.28*PLIE[...,None]); ver=ver*(1-alto[...,None]*.5)+L_('86a83c')*alto[...,None]*.5; roc=np.clip((np.abs(sl)-1.0)/.5+.35*cf,0,1)[...,None]; tierra=ver*(1-roc*.75)+rojo*roc*.75
    pla=np.clip(1-np.abs(z-.06)/.07,0,1)[...,None]; tierra=tierra*(1-pla)+L_('f6e2b4')*pla; hondo=np.clip(-z/6,0,1)[...,None]; sub_=L_('6a5140')*(1-hondo)+L_('2b2733')*hondo
    c=np.where(z[...,None]>0,tierra,sub_*(1+.2*cf[...,None]))
    vivo=L_('e98a62')*(.5+.5*np.sin(cf*3))[...,None]+L_('5fc3a0')*(.5-.5*np.sin(cf*3))[...,None]; are=L_('fbeecb'); kp=np.clip((.97-q)/.06,0,1)[...,None]; cc=vivo*(1-kp)+(are*(1-.4*np.clip(cf2,0,1)[...,None])+vivo*.4*np.clip(cf2,0,1)[...,None])*kp
    mue=L_('d9c4a4')*(1+.12*cf[...,None]); pf=np.clip((-z-.5)/1.0,0,1)[...,None]; cc=cc*(1-pf)+mue*pf
    cc=cc*(1-np.clip(mot*motu*1.3,0,1)[...,None])+(L_('fff0cc')*(1-np.clip(mot*2-.7,0,1)[...,None])+L_('2f8a2a')*(1+.3*PLIE[...,None])*np.clip(mot*2-.7,0,1)[...,None])*np.clip(mot*motu*1.3,0,1)[...,None]; c=c*(1-cor[...,None])+cc*cor[...,None]
    me=SUP.data; me.vertices.foreach_set('co',np.stack([XX,YY,z],-1).astype('f4').ravel()); pinta(me,c); me.update()
    zt=np.r_[z[-1][::-1],z[0][1:]]; zv=np.r_[vz[-1][::-1],vz[0][1:]]
    Z=ZB+vv**.8*(zt-ZB); y=.10*muestra(g3,Z)*0-.02; 
    if banco: zb=np.where(xs>0,np.maximum(zv,np.interp(np.abs(xs)/rb[0,0],[0,.95,1.02,1.5],[-.95,-.85,-1.3,-9])),zv); zv=zv*(1-banco)+np.minimum(zb,zt-.25)*banco
    vol=Z<=zv+.01; d1=muestra(g1,Z+ (sub if 0 else 0)); d2=muestra(g2,Z); d3=muestra(g3,Z)
    # las capas de coral cuelgan del agua: cada capa nacio a ras del mar y se hundio con la montaña
    col_=np.clip(1-np.abs(((CX*1.9+.35*d3+.12*d2)%1)-.5)*7,0,1)*.0; cap=np.sin((Z-.16*np.abs(CX)*-1)*11+1.5*d3)*.5+.5; hb=L_('29242e')*(.65+.6*cap[...,None]+.25*d2[...,None])+L_('5a3a34')*np.clip(d3-.2,0,1)[...,None]*.35; cal=(Z-zt)/1.; prz=Z+sub; an_h=.16+.05*d3+.9*np.exp(-((prz+2.6)/1.0)**2)+.05*d2; an_h=an_h*1.15; nuc=np.clip(1.-np.abs(CX+.12*np.sin(prz*2.3))/np.maximum(an_h*.8,.04),0,1)[...,None]; caliente=np.clip(1.25-np.abs(CX+.12*np.sin(prz*2.3))/np.maximum(an_h,.04),0,1)*np.clip((prz+5.2)/.6,0,1)*brillo
    b=.5+.5*np.tanh(1.6*np.sin((Z+sub)*9.+.5*d3)+.5*d1); bb=b[...,None]; cr=L_('ffedcc')*(1-bb)+L_('e9a06c')*bb; cr=cr*(1+.10*d2[...,None]); man=np.clip(d3-.9,0,1)[...,None]; cr=cr*(1-man*.5)+L_('d76a58')*man*.5
    fr=np.clip(1-(zt-Z)/.10,0,1)[...,None]*viv; cr=cr*(1-fr)+L_('ff8a5c')*fr
    col=np.where(vol[...,None],hb,cr); col=col*(1-caliente[...,None])+(L_('ff2200')*(1-nuc)+L_('ffa020')*nuc)*caliente[...,None]; col=col*(1-oculto)+L_('050a18')*(1+.5*d3[...,None]*.5)*oculto; EMI[0]=caliente
    rel=np.where(vol,-.05+.10*d3+.04*d2,-.02+.05*(b-.5)*1.4+.03*d2)*np.clip((zt-Z)/.3,0,1)
    me=CAR.data; me.attributes['em'].data.foreach_set('value',caliente.astype('f4').ravel()); me.vertices.foreach_set('co',np.stack([CX,rel,Z],-1).astype('f4').ravel()); pinta(me,np.maximum(col,0)); me.update()
    agua(z,zt)
# agua
AW=mat('agua',vc='c',ru=.06,bump=(3.2,.22,.03)); b=AW.node_tree.nodes['Principled BSDF']; b.inputs['IOR'].default_value=1.33; at_=AW.node_tree.nodes.new('ShaderNodeAttribute'); at_.attribute_name='al'; AW.node_tree.links.new(at_.outputs['Fac'],b.inputs['Alpha']); OL=[n for n in AW.node_tree.nodes if n.type=='TEX_NOISE'][0]; OL.noise_dimensions='4D'
AG=malla('agua',np.stack([XX,YY,XX*0],-1),rej(NA,NR)[:,::-1],AW,True,np.ones(XX.shape+(3,))*.5); AG.data.attributes.new('al','FLOAT','POINT')
AC=mat('carag',vc='c',ru=.08); b=AC.node_tree.nodes['Principled BSDF']; v_=[x for x in AC.node_tree.nodes if x.type=='VERTEX_COLOR'][0]; AC.node_tree.links.new(v_.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.5; b.inputs['Alpha'].default_value=.55; nk=70; CA=malla('carag',np.zeros((nk,len(xs),3)),rej(nk,len(xs)),AC,True,np.ones((nk,len(xs),3))*.5)
NIV=[0.]
def agua(z,zt):
    n=NIV[0]; p=np.clip((n-z)/3.2,0,1)[...,None]; c=L_('12e6cf')*(1-p**.45)+L_('0846b8')*p**.45; ola=np.exp(-((q-1.0)/.012)**2)*np.clip(.6+.7*cf,0,1)*(z>-.5)+np.clip(1-np.abs(z-n+.012)/.02,0,1)*.7; ola=np.clip(ola,0,1); c=c*(1-ola[...,None])+ola[...,None]; al=np.clip(.42+.62*p[...,0]**.5+ola,0,.97); al=np.where(z>n+.02,0,al)
    me=AG.data; me.vertices.foreach_set('co',np.stack([XX,YY,np.full_like(XX,n)],-1).astype('f4').ravel()); pinta(me,c); me.attributes['al'].data.foreach_set('value',al.astype('f4').ravel()); me.update()
    zz=np.minimum(zt,n); k=np.linspace(0,1,nk)[:,None]; Z=n+k*(zz-n); pp=np.clip((n-Z)/9,0,1)[...,None]; cc=L_('2fe6e0')*(1-pp)**2+L_('0b66d0')*2*pp*(1-pp)+L_('041040')*pp**2; me=CA.data; me.vertices.foreach_set('co',np.stack([np.broadcast_to(xs,Z.shape),np.full_like(Z,-.03),Z],-1).astype('f4').ravel()); pinta(me,cc); me.update()
SO=sol((.62,.55,-.52),5.4,(1,.86,.64)); LM=cielo(); 

fo=malla('piso',[(-900,-900,ZB),(900,-900,ZB),(900,900,ZB),(-900,900,ZB)],[[0,1,2,3]],mat('piso','03102e',1))
humo=[]

malla('fondoM',[(-900,390,ZB-2),(900,390,ZB-2),(900,390,-.03),(-900,390,-.03)],[[0,1,2,3]],mat('fondoM','04205a',1,'04205a',.6))
FU=os.path.dirname(os.path.abspath(__file__))+'/fu/InterDisplay-Black.otf'
def letra(t_,p,tam,col='ffe6b0',em=.6,rx=math.pi/2):
    t=D.curves.new('t','FONT'); t.body=t_; t.size=tam; t.extrude=tam*.05; t.bevel_depth=tam*.012; t.align_x='CENTER'; t.align_y='CENTER'; t.font=D.fonts.load(FU,check_existing=True); o=D.objects.new('t',t); bpy.context.scene.collection.objects.link(o); o.location=p; o.rotation_euler=(rx,0,0); m=mat('letra',col,.4,col,em); t.materials.append(m); return o,m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
