# 即時器物用的實景底圖。用法：stage.py <場景> <鏡頭,鏡頭> <高> <寬高比> <spp> [pv]
# 座標：網頁 1 單位＝10 公分，原點在桌面中央；網頁 (X,Y,Z) → 本格 (X*.1, OY-Z*.1, TZ+Y*.1)
import sys,time,json,os;sys.path.insert(0,'/home/claude/assets3d')
from kit import *;import room,items
sc,shots,Hh,AS,spp=sys.argv[1],sys.argv[2].split(','),int(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5]);PV=len(sys.argv)>6
tag=('pv_' if PV else '')+sc;OUT=R+'stage/';os.makedirs(OUT,exist_ok=True);M=room.M;S=reset();t0=time.time();import kit;kit.PERSIST=True
BK=dict(tarot=8,lenormand=10,ootk=9,oracle=11,coins=12,yarrow=13)[sc]
room.build({},spots=False,only=[(BK-1)%16,BK,(BK+1)%16])
A=BK*math.pi/8;TZ=.84;OY=3.55;US=dict(oracle=.1,coins=.034,yarrow=.125).get(sc,.1)
def L2W(p):x,y,z=p;return Vector((x*math.cos(A)+y*math.sin(A),-x*math.sin(A)+y*math.cos(A),z))
def U(X,Y,Z):return (X*US,OY-Z*US,TZ+Y*US)
def put(o,p,rz=0,e=None):
    o.location=L2W(U(*p));o.rotation_euler=(Matrix.Rotation(-A+rz,4,'Z')@(Euler(e).to_matrix().to_4x4() if e else Matrix())).to_euler();return o
# 原本格子裡的茶几移走
for o in list(bpy.data.objects):
    if o.name.startswith('scan') and o.name.split('.')[0].startswith('scan') and '_i' in o.name and o.location.length>3.5 and (o.location-L2W((0,4.1,0))).length<.4:o.location=(0,0,-99)
def lt(kind,p,e,col,size=.05,to=None,**k):return light(kind,L2W(U(*p)),e,col,size,to=L2W(U(*to)) if to else None,**k)
def flame(p,h=.42,e=1.5):
    m=items.C('flm',lambda:N('flm'));
    if not m.n.get('EMI'):
        em=m.add('Emission');em.name='EMI';tc=m.add('TexCoord');sp=m.add('SeparateXYZ');m.link(tc.outputs['Generated'],sp.inputs[0]);k=m.ramp(sp.outputs[2],0,1);col=m.mix(m.ramp(k,.0,.30),(.10,.16,.9),m.mix(m.ramp(k,.3,1),(1,.62,.20),(1,.34,.06)));m.link(col,em.inputs[0]);st=m.ramp(k,0,.35,2.0,16);m.link(st,em.inputs[1]);m.link(em.outputs[0],m.out.inputs[0])
    s=h*US;o=lathe([(0,0),(.10*s,.03*s),(.155*s,.20*s),(.13*s,.42*s),(.07*s,.70*s),(.02*s,.90*s),(0,s)],m,seg=20,ang=3);put(o,p);o.visible_shadow=False
    if e:lt('POINT',(p[0],p[1]+h*.6,p[2]),e,(1,.56,.22),.012)
    return o
CB=dict(a='brass_candleholder_01',b='brass_candleholder_02',c='brass_candleholder_03')
def holder(which,p,h,rz=0,e=1.6):
    """黃銅燭臺（Poly Haven），換掉平面火焰，改放立體火苗"""
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=R+'brass_candleholders/brass_candleholders.gltf');bpy.context.view_layer.update()
    new=[o for o in bpy.data.objects if o not in b];k=[o for o in new if o.name.startswith(CB[which])][0]
    me=k.data.copy();me.transform(k.matrix_world);
    for o in new:bpy.data.objects.remove(o,do_unlink=True)
    fi=[i for i,m in enumerate(me.materials) if 'flame' in m.name];V=me.vertices;fl=[]
    bm=bmesh.new();bm.from_mesh(me);fs=[f for f in bm.faces if f.material_index in fi];seen=set()
    for f in fs:
        if f in seen:continue
        st=[f];isl=set()
        while st:
            q=st.pop()
            if q in isl:continue
            isl.add(q)
            for ed in q.edges:st+=[z for z in ed.link_faces if z not in isl and z.material_index in fi]
        seen|=isl;vs={v for q in isl for v in q.verts};fl.append((sum(v.co.x for v in vs)/len(vs),sum(v.co.y for v in vs)/len(vs),min(v.co.z for v in vs),max(v.co.z for v in vs)))
    bmesh.ops.delete(bm,geom=fs,context='FACES');bm.to_mesh(me);bm.free()
    P=[v.co for v in me.vertices];cx=(min(v.x for v in P)+max(v.x for v in P))/2;cy=(min(v.y for v in P)+max(v.y for v in P))/2;z1=max(v.z for v in P);s=h*US/z1
    me.transform(Matrix.Scale(s,4)@Matrix.Translation((-cx,-cy,0)));o=obj('hold',me);smooth(o,.6);put(o,p,rz);out=[]
    uq=[]
    for f in fl:
        if not any(math.hypot(f[0]-g[0],f[1]-g[1])<.02 for g in uq):uq.append(f)
    for x,y,z,zz in uq:
        x=(x-cx)*s/US;y=(y-cy)*s/US;q=(p[0]+x*math.cos(rz)-y*math.sin(rz),p[1]+z*s/US,p[2]-(x*math.sin(rz)+y*math.cos(rz)));flame(q,.46 if US>.05 else 1.25,e);out.append([round(v,3) for v in (q[0],q[1]+.2,q[2])])
    return out
JQ0,JQ1=0.131,0.153
def velvet(name,c,sheen,art,thread=(.78,.40,.095),jac=4.0):
    """絲絨桌布：底紋是真布料的提花、絨毛光澤，金線刺繡有厚度與針腳"""
    m=N(name);k=m.tex(R+'art/'+art,1,True,uv=True,clip=True);n=m.ramp(m.noise(5,8),.3,.72);q=m.tex(R+'tex/quatrefoil_jacquard_fabric_diff.jpg',jac,True);qd=m.tex(R+'tex/quatrefoil_jacquard_fabric_disp.jpg',jac,True);qv=m.ramp(qd,.30,.66)
    m.set('Base Color',m.mix(k,m.mix(qv,tuple(x*.45 for x in c),m.mix(n,tuple(x*1.35 for x in c),tuple(x*2.1 for x in c))),m.mix(m.ramp(m.noise(120,2),.35,.65),tuple(x*.62 for x in thread),thread)));m.set('Metallic',m.fmix(k,0,.90));m.set('Roughness',m.fmix(k,m.ramp(qv,0,1,.95,.62),m.ramp(m.noise(90,3),.3,.7,.24,.44)))
    m.set('Sheen_Weight',m.fmix(k,m.ramp(qv,0,1,.18,.55),.0));m.set('Sheen_Roughness',.34);m.set('Sheen_Tint',sheen)
    b0=m.bump(m.noise(4.2,3),.55,.020);b1=m.bump(qd,.45,.0018,b0);w=m.add('TexWave',wave_type='BANDS',bands_direction='DIAGONAL');w.inputs['Scale'].default_value=95;w.inputs['Distortion'].default_value=1.0;tc=m.add('TexCoord');m.link(tc.outputs['Object'],w.inputs[0]);mm=m.add('Math',operation='MULTIPLY');m.link(k,mm.inputs[0]);m.link(m.ramp(w.outputs[1],0,1,.60,1),mm.inputs[1]);m.bump(mm.outputs[0],1.0,.0036,b1);return m
def roundtable(m,Rr=.565):
    """圓桌：桌布順著桌緣垂下，下襬起褶"""
    ns,nr=360,60;vs=[];fs=[];uv=[];drop=.52
    for i in range(nr+1):
        u=i/nr
        for j in range(ns):
            a=2*math.pi*j/ns
            if u<=.6:r=Rr*u/.6;z=0;t=r
            else:
                q=(u-.6)/.4;e=min(1,q/.10);r=Rr+.016*math.sin(e*math.pi/2)+(.030*math.sin(a*17+1.3*math.sin(a*3))+.013*math.sin(a*31))*max(0,q-.06)**1.1*1.5+.02*q;z=-.016*(1-math.cos(e*math.pi/2))-max(0,q-.10)*drop;t=Rr+q*drop
            vs.append((r*math.cos(a),r*math.sin(a),z));uv.append((.5+math.cos(a)*t/Rr/2,.5+math.sin(a)*t/Rr/2))
    for i in range(nr):
        for j in range(ns):k=(j+1)%ns;fs.append((i*ns+j,(i+1)*ns+j,(i+1)*ns+k,i*ns+k))
    me=bpy.data.meshes.new('cloth');me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
    for l in me.loops:ul.data[l.index].uv=uv[l.vertex_index]
    o=obj('cloth',me,m);smooth(o,1.2);put(o,(0,0,0));cyl(.05,.8,M['rose'],L2W((0,OY,0)));return o
def rnd_put(path,size,p,rz=0,e=None,**k):return put(scan(path,size,**k),p,rz,e)
meta=dict(flames=[],shots={},u=US,bay=BK,aspect=AS if sc in('coins','yarrow') else .62,wide=1.9)
GL=lambda n,c,t=.95,r=.02,ior=1.5:items.C('gl'+n,lambda:N('gl'+n,Base_Color=c,Roughness=r,Transmission_Weight=t,IOR=ior,Coat_Weight=.2))
def crystal_ball(p,r=.62):
    b=bmesh.new();bmesh.ops.create_uvsphere(b,u_segments=96,v_segments=48,radius=r*.1);me=bpy.data.meshes.new('cb');b.to_mesh(me);b.free();o=smooth(obj('cb',me,GL('ball',(.98,.985,1),1,.004,1.46)),3);put(o,(p[0],p[1]+r+.30,p[2]))
    q=r*.1;s=lathe([(0,0),(q*.98,0),(q*1.02,.004),(q*.92,.012),(q*.55,.020),(q*.42,.028),(q*.52,.036),(q*.66,.046),(q*.60,.050),(q*.45,.040),(0,.036)],M['brass']);put(s,p)
def books(p,rz=0,n=2):
    y=p[1]
    for i,(f,s) in enumerate([('obj2/Museums_Old_Book_1767_2.glb',2.3),('obj2/Old_Book_19.glb',2.0)][:n]):
        g=scan(f,s*.1);bpy.context.view_layer.update();h=max((q.matrix_world@Vector(b)).z for q in g.children_recursive if q.type=='MESH' for b in q.bound_box);put(g,(p[0],y,p[2]),rz+i*.35);y+=h*10
    return y
if sc in('tarot','lenormand','ootk'):
    c={'tarot':((.006,.012,.060),(.28,.42,1.0)),'lenormand':((.006,.034,.022),(.25,.85,.55)),'ootk':((.026,.008,.046),(.62,.32,1.0))}[sc]
    roundtable(velvet('vel',c[0],c[1],f'cloth_{sc}.png'))
    if sc=='tarot':
        F=holder('c',(-2.35,0,-3.35),4.6,.35,.8)+holder('a',(3.05,0,-3.0),3.0,0,1.8);crystal_ball((1.75,0,-3.0),.66)
        a=scan('obj/Amethyst_crystal_196.glb',.13);[items.gem(m) for o in a.children_recursive for m in getattr(o.data,'materials',[])];put(a,(-.55,0,-3.9),.5);rnd_put('obj2/Hourglass_69.glb',.20,(.55,0,-4.15),.4,axis='z')
    if sc=='lenormand':
        F=holder('b',(2.45,0,-3.4),3.6,-.2,1.2)+holder('a',(-3.0,0,-3.0),3.0,0,1.8)
        rnd_put('obj2/Commemorative_inkwell_273.glb',.105,(1.0,0,-3.7),-.35);h=books((-1.5,0,-3.7),.25,2);rnd_put('obj2/Dead_Rose_49.glb',.10,(-1.45,h,-3.55),.6,(1.35,0,.4))
        pap=items.C('env',lambda:N('env',Base_Color=(.74,.62,.42),Roughness=.78));wax=items.C('wax',lambda:N('wax',Base_Color=(.36,.010,.016),Roughness=.25,Subsurface_Weight=.2,Coat_Weight=.5))
        for i,(x,z,r) in enumerate(((.05,-3.05,.16),(.16,-2.98,-.10))):
            def en():
                box(.17,.115,.0035,pap,(0,0,.0018),.001)
                for s in (1,-1):shape([[(-.083,s*.055),(.083,s*.055),(0,-s*.004)]],.0014,pap,.0004,loc=(0,0,.0045+(.0012 if s==1 else 0)),res=1)
                lathe([(0,0),(.0135,0),(.0155,.002),(.0140,.0042),(.0108,.0036),(.010,.0026),(0,.0026)],wax,(0,-.003,.0058),40)
            put(track(en),(x,.001+i*.075,z),r)
        rnd_put('obj/Old_Gold_Key_22.glb',.085,(-.35,.02,-2.62),.9,rot=(0,0,0))
    if sc=='ootk':
        h=books((-1.75,0,-3.5),.2,2);F=holder('a',(-3.1,0,-3.0),3.0,0,1.8)+holder('a',(3.05,0,-3.1),2.6,.5,1.8)
        rnd_put('obj2/Celestial_globe_97.glb',.24,(1.75,0,-3.7),.5,axis='z');rnd_put('obj2/Hourglass_69.glb',.19,(.35,0,-4.1),.3,axis='z')
        g=scan('obj/Old_Gold_Key_22.glb',.20,rot=(math.pi/2,-math.pi/2,0));put(g,(-.45,.10,-2.95),1.35)
        a=scan('obj/Amethyst_crystal_196.glb',.10);[items.gem(m) for o in a.children_recursive for m in getattr(o.data,'materials',[])];put(a,(-1.7,h,-3.5),.9)
    meta['flames']=F
    meta['key']=dict(pos=(-2.4,10.5,3.6),to=(0,0,.6),col=(1,.84,.62),power=46);meta.update(lights=[dict(pos=(sum(f[0] for f in F[i::2])/len(F[i::2]),sum(f[1] for f in F[i::2])/len(F[i::2])+.1,sum(f[2] for f in F[i::2])/len(F[i::2])),col=(1,.56,.22),power=2.4) for i in (0,1)],table=[5.65,5.65,0],back=-28.5);lt('SPOT',(-2.4,10.5,3.6),46,(1,.84,.62),.035,to=(0,0,.6),spot=.74,blend=1)
    lt('AREA',(1.5,9,-9),7,(.45,.60,1),.5,to=(0,0,-1))
    C={'A':((0,5.4,8.7),(0,.1,-.9),51.4,3.2),'B':((0,8.9,5.6),(0,0,1.55),51.4,5.6)}

def redcandle(p,h,e=1.6,r=.17):
    """黃銅燭臺＋紅燭：燭身有燙金紋與燭淚"""
    b=lathe([(0,0),(.055,0),(.060,.004),(.052,.012),(.030,.018),(.016,.026),(.012,.040),(.019,.050),(.012,.060),(.010,.105),(.020,.118),(.040,.122),(.043,.128),(.040,.130),(.022,.128),(0,.128)],M['brass'],seg=64);put(b,p);b.scale=(US/.1*1.0,)*3
    def wx():
        m=N('rwax');n=m.noise(30,5);m.set('Base Color',m.mix(m.ramp(n,.3,.7),(.40,.010,.008),(.55,.028,.018)));m.set('Roughness',.34);m.set('Subsurface_Weight',.5);m.set('Subsurface_Radius',(.03,.004,.002));m.set('Subsurface_Scale',.5);m.set('Coat_Weight',.3);return m
    w=items.C('rwax',wx);R0=r*US;H0=h*US;y0=.128*US/.1;c=lathe([(0,0),(R0,0),(R0*1.01,H0*.96),(R0*.97,H0),(R0*.80,H0*.995),(R0*.55,H0*.975),(0,H0*.97)],w,seg=48);put(c,(p[0],p[1]+y0/US,p[2]))
    rnd=random.Random(int(p[0]*77)+5)
    for i in range(9):
        a=rnd.random()*6.28;L=(.06+rnd.random()**2*.30)*H0;d=tube([(math.cos(a)*R0*.92,math.sin(a)*R0*.92,H0*.995),(math.cos(a)*R0*1.03,math.sin(a)*R0*1.03,H0*.96),(math.cos(a)*R0*1.03,math.sin(a)*R0*1.03,H0-L)],R0*.10,w,radii=[.7,.8,1.7],res=3);put(d,(p[0],p[1]+y0/US,p[2]))
    k=tube([(0,0,0),(R0*.05,0,R0*.35)],R0*.07,items.C('wick',lambda:N('wick',Base_Color=(.02,.015,.012),Roughness=.9)));put(k,(p[0],p[1]+y0/US+h*.97,p[2]))
    q=(p[0],p[1]+y0/US+h*.985,p[2]);flame(q,.52,e);return [round(q[0],3),round(q[1]+.22,3),q[2]]
def tex_top(w,d,m,p,rz=0,rep=1):
    o=plane(w*US,d*US,m);put(o,p,rz);return o
if sc=='oracle':
    # 供桌：紫檀長案、紅緞桌帷從正面垂下
    TW,TD=17,8.6;put(box(TW*US,TD*US,.07,M['rose'],(0,0,0),.012),(0,-.36,-.55));put(box(TW*US*.97,TD*US*.94,.12,M['rosev'],(0,0,0),.01),(0,-1.3,-.55))
    for s in (-1,1):put(box(.09,.09,.80,M['rose'],(0,0,0),.012),(s*7.9,-4.5,3.2))
    vm=velvet('silkA',(.115,.004,.006),(1,.30,.22),'cloth_altar.png',(.82,.44,.11),6.0);z1=3.78;pts=[];n=70;w=9.4;vs=[];fs=[];uv=[]
    # 桌面 → 前緣圓角 → 下垂
    prof=[(-4.7+ (z1+4.7)*i/40,.0) for i in range(41)]+[(z1+.18*math.sin(a*math.pi/16),-.18+.18*math.cos(a*math.pi/16)) for a in range(1,9)]+[(z1+.18+.05*i/40,-.18-6.2*i/40) for i in range(1,41)]
    L=[0]
    for i in range(1,len(prof)):L.append(L[-1]+math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]))
    for i,(z,y) in enumerate(prof):
        for j in range(n+1):
            x=(j/n-.5)*w;hang=max(0,(-y-.4)/6);vs.append((x*US,-(z+hang*.16*math.sin(j*.9+.6*math.sin(j*.23)))*US,(y+.016)*US));uv.append((j/n,1-(L[i])/w))
    for i in range(len(prof)-1):
        for j in range(n):k=i*(n+1)+j;fs.append((k,k+n+1,k+n+2,k+1))
    me=bpy.data.meshes.new('drape');me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
    for l in me.loops:ul.data[l.index].uv=uv[l.vertex_index]
    put(smooth(obj('drape',me,vm),1.2),(0,0,0))
    F=[redcandle((-2.45,0,-3.0),1.75),redcandle((2.45,0,-3.0),1.75)]
    # 景泰藍鼎爐與三炷香
    put(cyl(.115,.03,M['rose'],bev=.008),(0,0,-2.55));g=scan('obj/Ding_censer_with_an_openwo_133.glb',.225,axis='z',tweak=items.lift);put(g,(0,.3,-2.55));bpy.context.view_layer.update()
    st=items.C('inc',lambda:N('inc',Base_Color=(.30,.12,.05),Roughness=.9));ash=items.C('ash',lambda:N('ash',Base_Color=(.42,.40,.37),Roughness=1));hot=items.C('hot',lambda:N('hot',Base_Color=(1,.25,.05),Emission_Color=(1,.22,.04),Emission_Strength=14));meta['embers']=[]
    for x,t in ((-.22,-.10),(0,.02),(.22,.12)):
        y0,y1=1.7,3.25;tp=(x+t*2.2,y1,-2.5);put(tube([(x*US,0,y0*US),(tp[0]*US,-.05*US,y1*US)],.0020,st,res=3,poly=True),(0,0,-2.55));put(tube([(tp[0]*US,-.05*US,y1*US),((tp[0]+t*.12)*US,-.055*US,(y1+.12)*US)],.0021,hot,res=3,poly=True),(0,0,-2.55));meta['embers'].append([round(tp[0]+t*.12,3),y1+.12,-2.5])
    # 供果：青花盤上的橘子，與一枝梅
    pl=scan('obj/Blue_And_White_Porcelain__27.glb',.30,axis='z');
    pz=(2.55,0,-1.05);por=items.C('por',lambda:N('por',Base_Color=(.80,.82,.84),Roughness=.10,Coat_Weight=1,Subsurface_Weight=.1));put(lathe([(0,.012),(.045,.012),(.048,.0),(.052,0),(.054,.016),(.095,.032),(.108,.044),(.106,.046),(.092,.037),(.05,.022),(0,.020)],por,seg=96),pz)
    a1=scan('obj2/Tangerine_3.glb',.070);a1.location=(0,0,-50);rn=random.Random(4)
    for x,z,y in ((-.38,.18,.26),(.38,.20,.26),(0,-.42,.26),(.02,.0,.80)):
        d=dup(a1);put(d,(pz[0]+x,y,pz[2]+z),rn.random()*6,(rn.uniform(-.25,.25),rn.uniform(-.25,.25),0))
    put(pl,(-3.55,0,-2.6),.6)
    meta['key']=dict(pos=(-2.6,10.5,4.6),to=(0,0,.4),col=(1,.80,.56),power=44);lt('SPOT',(-2.6,10.5,4.6),44,(1,.80,.56),.035,to=(0,0,.4),spot=.95,blend=1)
    lt('AREA',(2.5,8,-8),8,(.45,.60,1),.5,to=(0,0,-1));lt('AREA',(0,2.0,9),3.0,(1,.62,.34),.5,to=(0,-1.5,3.5))
    meta.update(flames=F,lights=[dict(pos=(f[0],f[1]+.1,f[2]),col=(1,.56,.22),power=1.6) for f in F],table=[TW/2,5.0,1],back=-29)
    C={'A':((0,3.3,9.6),(0,-.10,2.4),62,4),'B':((0,7.4,6.3),(0,0,3.75),62,6.5)}
if sc=='coins':
    put(box(1.5,.8,.06,M['rose'],(0,0,0),.012),(0,-.03/US,-2))
    tm=items.engraved('ctray','cloth_tray.png',(.010,.012,.016),(.90,.58,.22),.42,0);tm.set('Coat_Weight',.25);r=3.02*US
    def tr():
        items.disc_uv(r,tm,.22*US);lathe([(r*.985,.20*US),(r*1.005,.24*US),(r*1.030,.46*US),(r*1.045,.52*US),(r*1.062,.52*US),(r*1.075,.46*US),(r*1.055,.12*US),(r*1.02,0),(0,0)],M['black'],seg=200);lathe([(r*1.040,.515*US),(r*1.045,.545*US),(r*1.058,.550*US),(r*1.066,.52*US)],M['gold'],seg=200)
    put(track(tr),(0,0,0))
    # 龜殼（真品掃描）放在紅緞墊上，開口朝人；後面有小香爐、燭火與一串錢
    sk=pbr('cush','quatrefoil_jacquard_fabric',14,(.62,.05,.05),(.6,.3),.5,.0012);cu=smooth(box(4.6*US,2.9*US,.62*US,sk,(0,0,0),.30*US,seg=8),3);put(cu,(-1.55,.31,-4.65),.10)
    for sx in (-1,1):
        for sy in (-1,1):t=lathe([(0,0),(.10*US,.04*US),(.13*US,.16*US),(.06*US,.28*US),(0,.30*US)],M['gold2'],seg=20);put(t,(-1.55+sx*2.2,.2,-4.65+sy*1.35))
    g=scan('obj2/Turtle_Shell_199.glb',4.1*US);put(g,(-1.55,.58,-4.55),0)
    c=scan('obj/Chinese_censer_74.glb',2.7*US,axis='z',tweak=items.lift);put(c,(2.75,0,-4.7),.2);meta['smoke']=[2.75,2.6,-4.7]
    F=holder('a',(5.0,0,-5.4),9.2,0,.9)+holder('a',(-5.4,0,-5.8),9.2,1,.9)
    k=scan('obj/Chinese_coin_30.glb',1.75*US,center='mid',tweak=items.coinmat);k.location=(0,0,-60)
    for i,(x,z,a,y) in enumerate(((4.0,-2.75,.3,.07),(4.75,-2.35,1.2,.12),(4.55,-3.2,2.0,.22))):d=dup(k);put(d,(x,y,z),a,(math.pi/2+.10*(i-1),0,0))
    cord=[] and [(3.4,.05,-3.4),(3.9,.10,-2.55),(4.4,.24,-2.1),(4.9,.16,-2.7),(5.6,.06,-2.2),(6.2,.06,-1.2)];
    meta['key']=dict(pos=(-6.5,16,8),to=(0,0,0),col=(1,.85,.64),power=9);lt('SPOT',(-6.5,16,8),9,(1,.85,.64),.018,to=(0,0,0),spot=.62,blend=1)
    lt('AREA',(9,12,-10),1.0,(.50,.66,1),.28,to=(0,0,-1))
    meta.update(flames=F,lights=[dict(pos=f,col=(1,.56,.22),power=.9) for f in F],table=[1.5/US/2,.8/US/2,1],back=-85,fs=2.7)
    C={'A':((0,6.6,9.6),(0,.18,-1.05),37,11)}
if sc=='yarrow':
    put(box(1.5,.92,.06,M['rose'],(0,0,0),.012),(0,-.03/US,-.6))
    fm=N('ymat');d=fm.tex(R+'tex/quatrefoil_jacquard_fabric_disp.jpg',5,True);k=fm.tex(R+'art/cloth_mat.png',1,True,uv=True,clip=True);fm.set('Base Color',fm.mix(k,fm.mix(fm.ramp(d,.30,.66),(.012,.048,.034),(.022,.080,.058)),(.70,.38,.11)));fm.set('Metallic',fm.fmix(k,0,.8));fm.set('Roughness',fm.fmix(k,.78,.36));fm.set('Sheen_Weight',.25);fm.bump(fm.tex(R+'tex/quatrefoil_jacquard_fabric_disp.jpg',7,True),.35,.002)
    put(box(5.86*US,3.60*US,.004,N('mb',Base_Color=(.05,.03,.02)),(0,0,0),.001),(-.05,.012,.42));tex_top(5.80,3.54,fm,(-.05,.034,.42))
    # 第五十策的玉槽
    j=items.jade('chan',(.10,.24,.15));put(box(.30*US,2.72*US,.10*US,j,(0,0,0),.012*1),(-2.42,.085,.33));
    # 竹簡一卷，立在案後
    items.R=R;b0=set(bpy.data.objects);g=items.yijing()
    for o in list(g.children_recursive):
        P=[(g.matrix_world.inverted()@o.matrix_world)@Vector(v) for v in o.bound_box];cy=sum(p.y for p in P)/8;cz=sum(p.z for p in P)/8
        if cy<-.16 and cz<.12:bpy.data.objects.remove(o,do_unlink=True)
    g.scale=(.60,.60,.60);put(g,(-.35,0,-2.45))
    F=[redcandle((2.72,0,-1.95),1.25,1.6,.14)];inks=items.C('inkst',lambda:pbr('inkst','slab_tiles',2,(.10,.10,.12),(.4,.18),.1,.002))
    def dz():
        box(.115,.150,.022,inks,(0,0,.011),.008);shape([rect(.112,.147),circ(.040,48,0,-.018)],.008,inks,.003,loc=(0,0,.025));lathe([(0,0),(.039,0)],items.C('inkw',lambda:N('inkw',Base_Color=(.003,.003,.004),Roughness=.03,Coat_Weight=1)),(0,-.018,.026),48)
    put(track(dz),(-2.62,0,-1.72),.15);br=scan('obj/Calligraphy_brush_100.glb',.24,axis='z');put(br,(-1.75,.10,-1.62),0,(0,math.pi/2,.10))
    c=scan('obj/Lidded_incense_burner_xian_150.glb',.185,axis='z',tweak=items.lift);put(c,(2.95,0,-.95),.3);meta['smoke']=[2.95,1.48,-.95]
    meta['key']=dict(pos=(-3.2,9,4.2),to=(0,0,.3),col=(1,.84,.62),power=78);lt('SPOT',(-3.2,9,4.2),78,(1,.84,.62),.04,to=(0,0,.3),spot=.85,blend=1)
    lt('AREA',(3,7,-7),9,(.45,.62,1),.6,to=(0,0,-1))
    meta.update(flames=F,lights=[dict(pos=(f[0],f[1]+.1,f[2]),col=(1,.56,.22),power=1.6) for f in F],table=[1.5/US/2,.46/US,1],back=-23)
    C={'A':((0,5.75,7.3),(0,.42,-.35),42,5)}
co=None
def cam(n):
    e,a,v,f=C[n];c=bpy.data.cameras.new('c'+n);c.sensor_fit='VERTICAL';c.sensor_height=36;c.angle=math.radians(v);o=bpy.data.objects.new('c'+n,c);S.collection.objects.link(o);o.location=L2W(U(*e));o.rotation_euler=(L2W(U(*a))-L2W(U(*e))).to_track_quat('-Z','Y').to_euler();S.camera=o
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=(L2W(U(*a))-L2W(U(*e))).length
    meta['shots'][n]=dict(eye=e,at=a,vfov=v)
for n in shots:
    cam(n);f=OUT+f"{tag}_{n}{'w' if AS>1.2 and sc not in('coins','yarrow') else ''}.png";W=round(Hh*AS);W-=W%2;render(S,f,W,Hh,spp,.035,exposure=.35);print(f,round(time.time()-t0),flush=True)
json.dump(meta,open(OUT+f'{tag}.json','w'))
