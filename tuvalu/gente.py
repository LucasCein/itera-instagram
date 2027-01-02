# persona de cuerpo entero por esqueleto: torso, brazos con manos que agarran, sulu y sombrero de paja. 1 unidad = 1 m
from base import *
_v=lambda *a:np.array(a,float)
_u=lambda a:a/(np.linalg.norm(a)+1e-9)
def anillos(P,RA,RB,lat,M=16):
    """tubo cerrado de seccion eliptica: RA sobre lat, RB sobre la otra"""
    P=np.asarray(P,float); RA=np.broadcast_to(RA,len(P)).astype(float); RB=np.broadcast_to(RB,len(P)).astype(float); T=np.gradient(P,axis=0) if len(P)>1 else _v(0,0,1)[None]; co=[]; T=np.array([_u(t) for t in T])
    Q_=[];a0,an=min(RA[0],RB[0]),min(RA[-1],RB[-1])
    for h in(.0,.35,.7,.92): Q_.append((P[0]-T[0]*a0*.9*math.sqrt(1-h*h),max(h,.03)*RA[0],max(h,.03)*RB[0],T[0]))
    Q_+=[(p,a,b,t) for p,a,b,t in zip(P,RA,RB,T)]
    for h in(.92,.7,.35,0): Q_.append((P[-1]+T[-1]*an*.9*math.sqrt(1-h*h),max(h,.03)*RA[-1],max(h,.03)*RB[-1],T[-1]))
    w=np.arange(M)*math.tau/M
    for p,a,b,t in Q_: l=_u(lat-t*np.dot(lat,t)); m=np.cross(t,l); co.append(p+a*np.cos(w)[:,None]*l+b*np.sin(w)[:,None]*m)
    k=len(Q_); f=[(j*M+i,j*M+(i+1)%M,(j+1)*M+(i+1)%M,(j+1)*M+i) for j in range(k-1) for i in range(M)]+[tuple(range(M))[::-1],tuple((k-1)*M+i for i in range(M))]; return np.concatenate(co),f
def _pon(o,pz):
    V_=[];F=[];n=0
    for c,f in pz: V_.append(c);F+=[tuple(n+i for i in x) for x in f];n+=len(c)
    me=o.data; me.clear_geometry(); me.from_pydata(np.concatenate(V_).tolist(),[],F); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.update()
def ik(a,b,l1,l2,polo):
    d=b-a; L=min(np.linalg.norm(d),(l1+l2)*.999); d=_u(d); b=a+d*L; x=(l1*l1-l2*l2+L*L)/(2*L); h=math.sqrt(max(0,l1*l1-x*x)); p=_u(polo-d*np.dot(polo,d)); return a+d*x+p*h,b
def mano(w,d,n,c=.5,s=1,lado=1,ab=.10):
    """w muneca, d hacia los dedos, n normal de la palma (hacia adonde cierra), c cierre 0..1"""
    d=_u(d); n=_u(n-d*np.dot(n,d)); l=np.cross(d,n)*lado; z=[]; z.append(anillos([w-d*.05,w,w+d*.02,w+d*.05,w+d*.088],[.026,.025,.030,.039,.040],[.021,.019,.018,.016,.013],l))
    for k in range(4):
        q=(k-1.5)/1.5; b=w+d*.085+l*q*.030; e=_u(d+l*q*ab); r=.0092-.0008*abs(k-1.2); P=[b-e*.01,b]; an=0.
        for i,L in enumerate((.040,.027,.021)): an+=(.55+.95*c*(1+.15*i)) *c*1.0; L*=(.93,1.06,1.,.82)[k]; b=b+(e*math.cos(an)+n*math.sin(an))*L; P.append(b)
        P=np.array(P); t=np.linspace(0,len(P)-1,11); P=np.stack([np.interp(t,range(len(P)),P[:,j]) for j in range(3)],1); z.append(anillos(P,np.linspace(r*1.1,r*.82,11),np.linspace(r*1.1,r*.8,11),l,10))
    b=w+d*.025-l*.030; e=_u(d*.75-l*.75+n*.25); P=[b,b+e*.035]; e2=_u(d*.9-l*(.25-.3*c)+n*(.3+.7*c)); P+=[P[-1]+e2*.032,P[-1]+e2*.032+_u(e2+n*.5*c)*.024]; P=np.array(P); t=np.linspace(0,3,9); P=np.stack([np.interp(t,range(4),P[:,j]) for j in range(3)],1); z.append(anillos(P,np.linspace(.014,.0095,9),np.linspace(.013,.009,9),l,10))
    return [(w+(c_-w)*s,f) for c_,f in z]
class Persona:
    def __init__(S_,piel='7d4a2b',tela='d8322a',tela2='ffd23f',pelo='15100d',sombrero=True,vox=.009,ropa=None,panta='3b3f4a',barba=False,casco=False):
        S_.ropa,S_.barba,S_.casco=ropa,barba,casco
        m=mat('piel',piel,.74,bump=(55,.16,.002,.12)); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Subsurface Weight'].default_value=.08; b.inputs['Subsurface Radius'].default_value=(.02,.008,.004)
        mk=lambda n,m_,v: (lambda o:(setattr(o.modifiers.new('r','REMESH'),'mode','VOXEL'),setattr(o.modifiers['r'],'voxel_size',v),setattr(o.modifiers['r'],'use_smooth_shade',True),o.modifiers.new('s','SMOOTH'),setattr(o.modifiers['s'],'iterations',9),o)[-1])(malla(n,[(0,0,0),(0,0,.1),(0,.1,0)],[[0,1,2]],m_))
        S_.cu=mk('cuerpo',mat('camisa',ropa,.85,bump=(60,.25,.003,.08)) if ropa else m,vox); S_.ca=mk('cabeza',m,.008) if ropa else None; S_.pi=mk('piernas',mat('panta',panta,.85,bump=(60,.25,.003,.1)),.011) if ropa else None; S_.ma=[mk('mano',m,.0042) for _ in range(2)]; S_.te=malla('sulu',np.zeros((26*72,3)),np.array([(j*72+i,j*72+(i+1)%72,(j+1)*72+(i+1)%72,(j+1)*72+i) for j in range(25) for i in range(72)]),mat('tela',vc='c',ru=.85,bump=(140,.25,.002,.06)))
        c=np.ones((26,72,3))*lin(tela); 
        for j in(3,4,20,21,22): c[j]=lin(tela2)
        pinta(S_.te.data,c); so=S_.te.modifiers.new('g','SOLIDIFY'); so.thickness=.006
        S_.pe=malla('pelo',np.zeros((3,3)),[[0,1,2]],mat('pelo',pelo,.6,bump=(90,.8,.004,.3))); S_.pe.modifiers.new('r','REMESH').mode='VOXEL'; S_.pe.modifiers['r'].voxel_size=.007; S_.so=None
        if sombrero:
            pa=mat('pajas','e9c56e',.8,bump=(95,.8,.004,.28)); k=72; w=np.arange(k)*math.tau/k; R=[(.001,.118),(.045,.116),(.078,.104),(.092,.07),(.097,.018),(.112,.004),(.16,-.008),(.205,-.022),(.208,-.026),(.16,-.014),(.10,-.002)]; co=[]
            for r_,z in R: rr=r_*(1+.012*np.sin(w*3+1)); co.append(np.stack([rr*np.cos(w),rr*1.12*np.sin(w),z+.016*(r_>.13)*np.sin(w*2+.6)*(r_/.2)],1))
            if casco: R=[(.001,.155),(.03,.152),(.066,.136),(.090,.105),(.100,.06),(.103,.018),(.125,.002),(.150,-.022),(.153,-.027),(.122,-.008),(.10,-.002)]; co=[np.stack([r_*np.cos(w),r_*1.16*np.sin(w)+.018*(r_>.11),z+0*w],1) for r_,z in R]; pa=mat('cascob','f4ecd8',.8,bump=(80,.3,.003,.06))
            S_.so=malla('sombrero',np.concatenate(co),np.array([(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(len(R)-1) for i in range(k)]),pa); q=tubo('cinta',[(0,0,.006),(0,0,.007),(0,0,.030),(0,0,.031)],[.096,.1015,.1,.095],mat('cintas',tela if not casco else 'b98a4a',.7),60); q.scale=(1,1.12,1); q.parent=S_.so; S_.so.rotation_mode='QUATERNION'; S_.q=q
    def todo(S_): return [S_.cu,*S_.ma,S_.te,S_.pe]+([S_.so,S_.q] if S_.so else [])+([S_.ca,S_.pi] if S_.ca else [])
    def pose(S_,x,y,yaw=0.,z=0.,cad=.92,inc=.0,lado=0.,manos=None,pies=None,cab=0.,giro=0.,cierre=(.5,.5),dm=None,nm=None,codo=None,rod=None):
        """frente local = -y. manos/pies en coordenadas del mundo"""
        cy,sy=math.cos(yaw),math.sin(yaw); der=_v(cy,sy,0); fr=_v(sy,-cy,0); up=_v(0,0,1); o=_v(x,y,z); H=o+up*cad-fr*.28*math.sin(inc)*(1 if inc>.3 else inc/.3)
        tu=_u(up*math.cos(inc)+fr*math.sin(inc)+der*lado); tf=_u(fr*math.cos(inc)-up*math.sin(inc)); sub=lambda h,c=0:H+tu*h+tf*(c)+fr*0
        tor=[sub(-.05),sub(.04),sub(.16,.008),sub(.30,-.006),sub(.42,-.012),sub(.50,-.010),sub(.545,0)]; z_=[anillos(tor,[.145,.152,.142,.168,.190,.168,.080],[.105,.110,.095,.112,.112,.088,.065],der,24)]
        for s_ in(-1,1): z_.append(anillos([sub(.385,.032)+der*s_*.065,sub(.405,.032)+der*s_*.10],[.055,.055],[.066,.062],der,14)); z_.append(anillos([sub(.44,-.04)+der*s_*.05,sub(.34,-.055)+der*s_*.09],[.06,.06],[.05,.05],der,14))
        cu=_u(tu+tf*.35+up*.25); hd=_u(tf*math.cos(cab)-tu*math.sin(cab)); hd=_u(hd*math.cos(giro)+der*math.sin(giro)); hu=_u(tu*math.cos(cab)+tf*math.sin(cab)); nk=sub(.53)+cu*.055; he=nk+hu*.118+hd*.030; hl=np.cross(hd,hu)
        n_c=len(z_)
        z_.append(anillos([sub(.50),nk,nk+hu*.05],[.075,.062,.060],[.07,.064,.062],der)); z_.append(anillos([he-hu*.085+hd*.030,he-hu*.05+hd*.018,he,he+hu*.055,he+hu*.085],[.042,.060,.074,.070,.045],[.050,.075,.092,.088,.055],hl,20)); z_.append(anillos([he+hd*.085-hu*.005,he+hd*.108-hu*.03],[.012,.017],[.012,.014],hl,10))
        for s_ in(-1,1): z_.append(anillos([he+hl*s_*.074-hu*.03,he+hl*s_*.078+hu*.015],[.006,.007],[.016,.019],hl,10)); 
        z_.append(anillos([he+hd*.088-hu*.056+hl*-.02,he+hd*.088-hu*.056+hl*.02],[.008,.008],[.010,.010],hu,8))
        n_d=len(z_); CA=z_[n_c:n_d]; z_=z_[:n_c] if S_.ca else z_
        if S_.ca: _pon(S_.ca,CA)
        nuca=anillos([he-hd*.030-hu*.085,he-hd*.034-hu*.055,he-hd*.026-hu*.02],[.040,.060,.070],[.030,.050,.066],hl,18)
        bar=[anillos([he+hd*.052-hu*.112,he+hd*.068-hu*.080,he+hd*.070-hu*.048],[.030,.052,.056],[.030,.040,.034],hl,16),anillos([he+hd*.098-hu*.046-hl*.034,he+hd*.108-hu*.040,he+hd*.098-hu*.046+hl*.034],[.008,.014,.008],[.010,.014,.010],hu,10)] if S_.barba else []
        _pon(S_.pe,[nuca]+bar+[anillos([he-hd*.022-hu*.035,he-hd*.016+hu*.01,he-hd*.008+hu*.062,he-hd*.01+hu*.092],[.073,.080,.077,.050],[.080,.088,.090,.060],hl,22)])
        if S_.so: S_.so.location=V(he+hu*.060+hd*.004); S_.so.rotation_quaternion=(Q((0,0,1),0)) ; from_=np.stack([hl*-1,-hd,hu],1); import mathutils; S_.so.rotation_quaternion=mathutils.Matrix(from_.tolist()).to_quaternion()@Q((1,0,0),.10)
        hm=manos or [None,None]; 
        for i,s_ in enumerate((-1,1)):
            sh=sub(.460,-.005)+der*s_*.205; h=np.array(hm[i],float) if hm[i] is not None else sh+_v(0,0,-.54)+der*s_*.06+fr*.05
            df=_u(np.array(dm[i],float)) if dm is not None and dm[i] is not None else None; n=np.array(nm[i],float) if nm is not None and nm[i] is not None else -der*s_; po=np.array(codo[i],float) if codo is not None else der*s_*.8-fr*.5-up*.35
            wr=h-(df*.085 if df is not None else 0); e,w=ik(sh,wr,.295,.265,po); dh=df if df is not None else _u(w-e)
            z_.append(anillos([sh-der*s_*.03+tu*.0,sh+(e-sh)*.25,sh+(e-sh)*.6,e],[.066,.060,.052,.042],[.066,.061,.053,.043],_u(np.cross(e-sh,fr)+1e-6),16)); z_.append(anillos([e,e+(w-e)*.28,e+(w-e)*.7,w],[.042,.050,.037,.028],[.041,.045,.032,.022],_u(np.cross(dh,n)+1e-6),16)); _pon(S_.ma[i],mano(w,dh,n,cierre[i],1.14,s_))
        n_p=len(z_); rs=[];pi=pies or [o+der*-.10,o+der*.10]
        for i,s_ in enumerate((-1,1)):
            hp=H+der*s_*.085-up*.03; an=np.array(pi[i],float)+up*.075; k,a=ik(hp,an,.43,.42,fr+der*s_*(rod if rod is not None else .12)); z_.append(anillos([hp,hp+(k-hp)*.5,k],[.082,.072,.054],[.088,.074,.056],der,16)); z_.append(anillos([k,k+(a-k)*.3-fr*.014,k+(a-k)*.7,a],[.052,.053,.038,.034],[.052,.056,.040,.036],der,16)); fo=a-up*.045
            z_.append(anillos([fo-fr*.05,fo+fr*.02+up*.010,fo+fr*.10-up*.008,fo+fr*.155-up*.014],[.032,.036,.046,.038],[.030,.036,.024,.014],der,16))
            for q in range(5): z_.append(anillos([fo+fr*.15+der*(q-2)*.0165-up*.014,fo+fr*(.19-.006*abs(q-(1 if s_>0 else 3)))+der*(q-2)*.018-up*.017],[.0095,.008],[.009,.008],der,8))
            rs.append((hp,k,a))
        if S_.pi: PI_=z_[n_p:]; z_=z_[:n_p]; _pon(S_.pi,[(c,f) for c,f in PI_]+[anillos([H+tu*.07,H-tu*.02,(rs[0][0]+rs[1][0])/2-up*.05,(rs[0][0]+rs[1][0])/2-up*.10],[.163,.176,.170,.150],[.120,.130,.125,.10],der,20)]); S_.te.hide_render=True
        _pon(S_.cu,z_)
        # sulu: tela alrededor de las dos piernas, de la cintura a media pantorrilla
        co=[];w=np.arange(72)*math.tau/72
        for j in range(26):
            v=j/25; 
            pt=[(hp+up*.05-(hp-H)*.3)*(1-v/.12)+hp*(v/.12) if v<.12 else (hp+(k-hp)*((v-.12)/.60) if v<.72 else k+(a-k)*((v-.72)/.28*.42)) for hp,k,a in rs]; c=(pt[0]+pt[1])/2; sep=abs(np.dot(pt[1]-pt[0],der))/2; d0=rs[0][1]-rs[0][0]; t=_u((rs[0][1]+rs[1][1]-rs[0][0]-rs[1][0])*(1 if v<.72 else max(0,1-(v-.72)*4))+(rs[0][2]+rs[1][2]-rs[0][1]-rs[1][1])*(0 if v<.60 else min(1,(v-.60)*4))); ad=_u(np.cross(t,der)); prof=abs(np.dot(pt[1]-pt[0],ad))/2
            pl=.010*min(1,v*2.5)*(np.sin(w*9+v*2)+.6*np.sin(w*17-v*3)); ra=sep+.112+.012*v; rb=prof+.140-.03*min(1,v*1.4)+.012*v
            if v<.30:   # cintura y cadera: la tela sigue al torso y dobla con el muslo
                q=v/.30; m=S(q); hm=(rs[0][0]+rs[1][0])/2; c=(1-q)**2*(H+tu*.12)+2*q*(1-q)*(H-tu*.07-t*.03)+q*q*c; dv=_u(-tu*(1-m)+t*m); ad=_u(np.cross(dv,der)); dob=max(0,1-abs(float(np.dot(-tu,t))))if float(np.dot(-tu,t))>0 else 1.; ra=(1-m)*.166+m*ra+.03*math.sin(math.pi*q); rb=(1-m)*.126+m*rb+(.030+.045*dob)*math.sin(math.pi*q)
            co.append(c+(ra+pl)[:,None]*np.cos(w)[:,None]*der+(rb+pl)[:,None]*np.sin(w)[:,None]*ad)
        S_.te.data.vertices.foreach_set('co',np.concatenate(co).astype('f4').ravel()); S_.te.data.update()
if __name__=='__main__':
    A=args(); s,CO=inicia(A,.15); sol((.70,.45,-.50),5.2,(1,.83,.60),.012); cielo(); malla('p',[(-20,-20,0),(20,-20,0),(20,20,0),(-20,20,0)],[[0,1,2,3]],mat('a','f0d9a8',.9))
    a=Persona(); a.pose(-.9,0,.3); b=Persona(tela='1c7fd0',tela2='ffffff'); b.pose(.1,.3,0,cad=.50,inc=.9,manos=[(-.15,-.45,.12),(.28,-.5,.12)],dm=[(0,-.5,-.8)]*2,nm=[(0,.6,-.4)]*2,cab=.1); c=Persona(sombrero=False); c.pose(1.15,0,math.pi-.3,manos=[None,(1.0,.5,1.3)],dm=[None,(-.2,1,.1)],nm=[None,(0,0,-1)])
    CO.location=(0,-3.6,1.3); CO.rotation_quaternion=(V((.1,0,.8))-V(CO.location)).to_track_quat('-Z','Y'); CO.data.lens=32; CO.data.dof.use_dof=False; rinde(A)
