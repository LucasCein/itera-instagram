# nube de explosion volumetrica procedural (Cycles): tapa, tallo y falda con ruido de coliflor
import bpy,math
class N_:
    def __init__(s,t): s.t=t
    def m(s,op,a,b=None,c=None,cl=False):
        n=s.t.nodes.new('ShaderNodeMath'); n.operation=op; n.use_clamp=cl
        for i,v in enumerate((a,b,c)):
            if v is None: continue
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: s.t.links.new(v,n.inputs[i])
        return n.outputs[0]
def nube(caja_=((-34,-34,-.02),(34,34,60)),paso=1.):
    (x0,y0,z0),(x1,y1,z1)=caja_; me=bpy.data.meshes.new('nube'); me.from_pydata([(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)],[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]); o=bpy.data.objects.new('nube',me); bpy.context.scene.collection.objects.link(o)
    M=bpy.data.materials.new('nube'); M.use_nodes=True; t=M.node_tree; t.nodes.clear(); me.materials.append(M); q=N_(t); L=t.links.new
    P={}
    for k in('R','zc','rs','Rb','Hb','den','fue','sub'): v=t.nodes.new('ShaderNodeValue'); P[k]=v.outputs[0]
    tc=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],sp.inputs[0]); x,y,z=sp.outputs
    r=q.m('SQRT',q.m('ADD',q.m('MULTIPLY',x,x),q.m('MULTIPLY',y,y)))
    # coordenada de ruido: escala con el radio y sube con la nube
    cb=t.nodes.new('ShaderNodeCombineXYZ'); inv=q.m('DIVIDE',1,P['R']); L(q.m('MULTIPLY',x,inv),cb.inputs[0]); L(q.m('MULTIPLY',y,inv),cb.inputs[1]); L(q.m('SUBTRACT',q.m('MULTIPLY',q.m('SUBTRACT',z,P['zc']),inv),P['sub']),cb.inputs[2])
    vo=t.nodes.new('ShaderNodeTexVoronoi'); vo.feature='SMOOTH_F1'; vo.inputs['Scale'].default_value=2.1; vo.inputs['Smoothness'].default_value=.35; vo.inputs['Detail'].default_value=2.6; vo.inputs['Roughness'].default_value=.56; vo.inputs['Lacunarity'].default_value=2.3; L(cb.outputs[0],vo.inputs['Vector'])
    nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.5; nz.inputs['Detail'].default_value=3; L(cb.outputs[0],nz.inputs['Vector'])
    b=q.m('ADD',q.m('MULTIPLY',q.m('SUBTRACT',.66,vo.outputs['Distance']),.80),q.m('MULTIPLY',q.m('SUBTRACT',nz.outputs[0],.5),.7))
    dz=q.m('SUBTRACT',z,P['zc']); ab=q.m('LESS_THAN',dz,0); rz=q.m('MULTIPLY',P['R'],q.m('SUBTRACT',.80,q.m('MULTIPLY',ab,.34)))
    a1=q.m('DIVIDE',r,P['R']); a2=q.m('DIVIDE',dz,rz); d1=q.m('SUBTRACT',1,q.m('SQRT',q.m('ADD',q.m('MULTIPLY',a1,a1),q.m('MULTIPLY',a2,a2))))
    zr=q.m('DIVIDE',z,q.m('ADD',P['zc'],.01)); fl=q.m('ADD',1,q.m('ADD',q.m('MULTIPLY',q.m('POWER',q.m('MAXIMUM',q.m('SUBTRACT',1,zr),0),4),1.6),q.m('MULTIPLY',q.m('POWER',q.m('MINIMUM',zr,1),5),.9)))
    d2=q.m('MULTIPLY',q.m('SUBTRACT',1,q.m('DIVIDE',r,q.m('MULTIPLY',P['rs'],fl))),.55); d2=q.m('SUBTRACT',d2,q.m('MULTIPLY',q.m('GREATER_THAN',zr,1),9))
    b1=q.m('DIVIDE',r,P['Rb']); b2=q.m('DIVIDE',z,P['Hb']); d3=q.m('MULTIPLY',q.m('SUBTRACT',1,q.m('SQRT',q.m('ADD',q.m('MULTIPLY',b1,b1),q.m('MULTIPLY',b2,b2)))),.8)
    d=q.m('ADD',q.m('MAXIMUM',q.m('MAXIMUM',d1,d2),d3),b); de=q.m('MULTIPLY',q.m('MULTIPLY',q.m('SUBTRACT',d,.02),9,cl=True),P['den'])
    nu=q.m('MULTIPLY',q.m('SUBTRACT',vo.outputs['Distance'],.56),5.,cl=True); calor=q.m('MULTIPLY',q.m('MULTIPLY',nu,q.m('MULTIPLY',q.m('ADD',d1,.45),1.6,cl=True)),P['fue'])
    V=t.nodes.new('ShaderNodeVolumePrincipled'); V.inputs['Color'].default_value=(.84,.73,.64,1); V.inputs['Anisotropy'].default_value=.1; L(de,V.inputs['Density']); cr=t.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp; e.elements[0].color=(.7,.05,.005,1); e.elements[1].color=(1,.50,.13,1); e.elements.new(.5).color=(1,.17,.012,1); L(q.m('MULTIPLY',calor,.5),cr.inputs[0]); L(cr.outputs[0],V.inputs['Emission Color']); L(q.m('MULTIPLY',calor,q.m('MULTIPLY',de,.5)),V.inputs['Emission Strength'])
    ou=t.nodes.new('ShaderNodeOutputMaterial'); L(V.outputs[0],ou.inputs['Volume'])
    c=bpy.context.scene.cycles; c.volume_bounces=2; c.volume_max_steps=128
    import os
    if hasattr(c,'volume_biased'): c.volume_biased=True
    c.volume_step_rate=float(os.environ.get('PASO',paso))
    return o,{k:v.node.outputs[0] for k,v in P.items()}
