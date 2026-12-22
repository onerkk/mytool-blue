from kit import *
M={}
def mats():
    M['rose']=pbr('rose','rosewood_veneer1',(.8,.8,.8),(.42,.30,.27),(.75,.12),.15,.002,.35,rot=(0,1.5708,0))
    M['rosev']=pbr('rosev','rosewood_veneer1',.9,(.30,.18,.155),(.75,.12),.15,.002,.35)
    M['dark']=pbr('dark','dark_wood',.7,(.30,.21,.17),(.8,.1),.3,.004,.2)
    M['red']=lacquer('red',(.30,.018,.012),.2,.8);M['black']=lacquer('black',(.012,.010,.012),.14,.9)
    M['gold']=gold();M['gold2']=gold('gold2',(.78,.46,.16),.34,.6);M['brass']=gold('brass',(.80,.56,.26),.3,.5)
    # 地磚：磨亮的深色石磚＋黃銅鑲嵌
    f=N('floor');sc=.42;d=f.mix(1.0,f.tex(R+'tex/large_floor_tiles_02_diff.jpg',sc,rot=(0,0,.3927)),(.13,.127,.14),'MULTIPLY');r=f.tex(R+'tex/large_floor_tiles_02_rough.jpg',sc,True,rot=(0,0,.3927));h=f.tex(R+'tex/large_floor_tiles_02_disp.jpg',sc,True,rot=(0,0,.3927))
    mk=f.tex(R+'art/floor.png',1,True,uv=True,clip=True);wear=f.ramp(f.noise(6,8),.3,.62,.35,1);mm=f.add('Math',operation='MULTIPLY');f.link(mk,mm.inputs[0]);f.link(wear,mm.inputs[1]);mm=mm.outputs[0]
    f.set('Base Color',f.mix(mm,d,(.80,.52,.22)));f.set('Metallic',mm);f.set('Roughness',f.fmix(mm,f.ramp(r,.2,.9,.035,.24),.2));f.bump(h,.22,.004);M['floor']=f
    M['stone']=pbr('stone','plastered_wall_04',1.2,(.42,.41,.42),(.8,.15),.5,.01)
    # 樑枋彩畫
    b=N('beam');c=b.tex(R+'art/beam_c.png',1,uv=True);k=b.tex(R+'art/beam_m.png',1,True,uv=True);dirt=b.ramp(b.noise(9,8),.35,.7,.35,1);dc=b.add('Mix',data_type='RGBA',blend_type='MULTIPLY');dc.inputs[0].default_value=1;b.link(c,dc.inputs[6]);b.link(dirt,dc.inputs[7]);b.set('Base Color',b.mix(k,dc.outputs[2],(.85,.52,.2)));b.set('Metallic',b.ramp(k,0,1,0,.95));b.set('Roughness',.42);b.bump(k,.25,.004);M['beam']=b
    # 窗紙：透光
    p=N('paper');tr=p.add('BsdfTranslucent');df=p.add('BsdfDiffuse');mx=p.add('MixShader');mx.inputs[0].default_value=.80;fib=p.ramp(p.noise((26),8),.25,.75,.78,1);col=p.mix(fib,(.36,.38,.44),(.58,.60,.68));p.link(col,tr.inputs[0]);p.link(col,df.inputs[0]);p.link(df.outputs[0],mx.inputs[1]);p.link(tr.outputs[0],mx.inputs[2]);p.link(mx.outputs[0],p.out.inputs[0]);M['paper']=p
    M['leaf']=N('leaf',Base_Color=(.05,.09,.04),Roughness=.6)
    ce=N('ceil');n=ce.noise(5,6);ce.set('Base Color',ce.mix(ce.ramp(n,.35,.7),(.010,.034,.095),(.005,.014,.042)));ce.set('Roughness',.5);M['ceil']=ce
def lantern_mat(m):
    t=m.node_tree;b=t.nodes['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
    if not src:return
    bw=t.nodes.new('ShaderNodeRGBToBW');mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.13;mr.inputs[2].default_value=.30;mr.inputs[3].default_value=0;mr.inputs[4].default_value=5
    mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;mx.inputs[7].default_value=(1,.50,.17,1)
    t.links.new(src,bw.inputs[0]);t.links.new(bw.outputs[0],mr.inputs[0]);t.links.new(src,mx.inputs[6]);t.links.new(mx.outputs[2],b.inputs['Emission Color']);t.links.new(mr.outputs[0],b.inputs['Emission Strength'])
RW=6.4;HB=RW*math.tan(math.radians(11.25))
def bamboo(seed,y,w=2.6,h=3.2,n=3,c=None,mat=None):
    rnd=random.Random(seed);vs=[];fs=[]
    def leaf(p,a,l,t):
        d=Vector((math.cos(a),0,math.sin(a)));q=Vector((-d.z,0,d.x))*l*.085;k=len(vs);o=Vector((0,(rnd.random()-.5)*.25,0))
        for u,s in ((0,.1),(.25,.95),(.55,.85),(1,0)):
            c0=p+d*l*u+o*u+Vector((0,0,-.18*l*u*u));vs.append(c0+q*s);vs.append(c0-q*s)
        for i in range(3):fs.append((k+i*2,k+i*2+1,k+i*2+3,k+i*2+2))
    for i in range(n):
        x=(rnd.random()-.5)*w;lean=(rnd.random()-.5)*.5;pts=[Vector((x+lean*(k/6)**1.6,y+rnd.random()*.1,k/6*h)) for k in range(7)]
        o=tube([p[:] for p in pts],.022,mat or M['leaf'],c)
        for k in range(1,7):
            for b in range(3):
                s=rnd.choice((-1,1));p=pts[k]+Vector((0,0,rnd.random()*.3));a=math.pi/2-s*(.7+rnd.random()*.6);e=p+Vector((math.cos(a),0,math.sin(a)))*(.25+rnd.random()*.4);tube([p[:],e[:]],.006,mat or M['leaf'],c)
                for j in range(5):leaf(e,-math.pi/2+s*(.2+rnd.random()*1.1)*(1 if j%2 else -.4),.24+rnd.random()*.2,0)
    me=bpy.data.meshes.new('lv');me.from_pydata([v[:] for v in vs],[],fs);obj('lv',me,mat or M['leaf'],c)
def dougong(y,z,x=0,s=1):
    g=M['ceil'];r=M['red']
    for t,(L,D) in enumerate([(.34,.22),(.56,.42),(.80,.62)]):
        zz=z+t*.125*s
        box(L*s,.085*s,.07*s,M['dgA' if t%2 else 'dgB'],(x,y-D*s*.0,zz+.075*s),.008)
        box(.085*s,D*s,.07*s,M['dgB' if t%2 else 'dgA'],(x,y-D*s*.32,zz+.075*s),.008)
        for px,py in ((-L*s/2+.05*s,y),(L*s/2-.05*s,y),(x*0,y-D*s*.8+.05*s)):
            box(.095*s,.095*s,.05*s,M['gold2'],(x+px,py,zz+.13*s),.010)
def wallbay():
    y=RW
    box(HB*2-.2,.10,.62,M['rosev'],(0,y,.31),.01)
    for sx in (-.56,0,.56):
        box(.50,.04,.42,M['dark'],(sx,y-.055,.33),.012);o=shape([rect(.42,.34),rect(.38,.30)],.02,M['gold2'],.004,loc=(sx,y-.082,.33),rot=(1.5708,0,0))
    w=HB*2-.24
    shape([rect(w,2.5,0,0),circ(1.02,160,0,-.02)],.12,M['rosev'],.008,loc=(0,y,1.87),rot=(1.5708,0,0))
    shape([circ(1.10,160),circ(.985,160)],.20,M['rose'],.016,loc=(0,y-.015,1.85),rot=(1.5708,0,0))
    shape([circ(1.118,160),circ(1.098,160)],.23,M['gold'],.006,loc=(0,y-.015,1.85),rot=(1.5708,0,0))
    # 櫺格：外圈＋直橫格，中間留空一圈（步步錦的變化）
    zc=1.85;b=.022
    def bar(x0,z0,x1,z1):
        L=math.hypot(x1-x0,z1-z0);box(L,.035,b,M['rose'],((x0+x1)/2,y+.02,zc+(z0+z1)/2),.004,(0,-math.atan2(z1-z0,x1-x0),0))
    Rr=1.0;q=.56
    for v in (-.80,-q,-.32,0,.32,q,.80):
        c=math.sqrt(Rr*Rr-v*v)
        if abs(v)<q-.01:
            bar(v,q,v,c);bar(v,-c,v,-q);bar(q,v,c,v);bar(-c,v,-q,v)
        else:bar(v,-c,v,c);bar(-c,v,c,v)
    shape([circ(.56,96),circ(.53,96)],.035,M['rose'],.004,loc=(0,y+.02,zc),rot=(1.5708,0,0))
    for a in range(4):
        t=math.pi/4+a*math.pi/2;bar(math.cos(t)*.53,math.sin(t)*.53,math.cos(t)*.30,math.sin(t)*.30)
    shape([circ(.32,64),circ(.295,64)],.035,M['rose'],.004,loc=(0,y+.02,zc),rot=(1.5708,0,0))
    plane(2.3,2.3,M['paper'],(0,y+.055,zc),(1.5708,0,0))
    # 橫披窗
    box(w,.12,.07,M['rose'],(0,y,3.15),.008);box(w,.12,.07,M['rose'],(0,y,3.53),.008);plane(w,.36,M['paper'],(0,y+.05,3.34),(1.5708,0,0))
    n=11
    for i in range(1,n):
        x=-w/2+w*i/n;box(.02,.04,.34,M['rose'],(x,y+.02,3.34),.003)
    for z in (3.26,3.42):box(w,.04,.02,M['rose'],(0,y+.02,z),.003)
def frame():
    y=RW
    # 額枋（彩畫）、平板枋、斗栱、挑檐
    L=HB*2-.24
    o=box(L,.26,.40,M['red'],(0,y,3.78),.012);plane(L-.02,.36,M['beam'],(0,y-.1345,3.78),(1.5708,0,0));box(L+.2,.40,.09,M['rose'],(0,y-.02,4.03),.012)
    box(L+.1,.10,.10,M['gold2'],(0,y-.15,3.54),.02)
    dougong(y-.05,4.07);dougong(y-.05,4.07,-HB*.52,.82);dougong(y-.05,4.07,HB*.52,.82)
    plane(HB*2.1,.62,M['ceil'],(0,y+.05,4.35),(1.5708,0,0));box(HB*2-.1,.16,.13,M['red'],(0,y-.52,4.53),.014);box(HB*2-.1,.03,.02,M['gold'],(0,y-.605,4.50),.004)
def column():
    r=RW/math.cos(math.radians(11.25))-.02
    lathe([(0,0),(.32,0),(.34,.03),(.34,.07),(.30,.10),(.325,.15),(.325,.21),(.27,.27),(.235,.29),(0,.29)],M['stone'],(0,r,0),64)
    lathe([(.20,.28),(.205,.6),(.20,2.2),(.192,3.4),(.188,4.1),(0,4.1)],M['red'],(0,r,0),64)
    for z,h,rr in ((.29,.05,.215),(3.18,.03,.203),(3.50,.03,.203)):lathe([(rr-.02,z),(rr+.008,z+.005),(rr+.012,z+h/2),(rr+.008,z+h-.005),(rr-.02,z+h)],M['gold'],(0,r,0),64)
    dougong(r-.10,4.07,0,1.1)
def ceiling():
    r0,z0,r1,z1=6.35,4.50,2.05,5.75
    ringsN=5
    for k in range(ringsN):
        u=k/(ringsN-1);r=r0+(r1-r0)*u;z=z0+(z1-z0)*u
        L=2*r*math.tan(math.radians(11.25));sz=.16 if k in(0,ringsN-1) else .11
        for i in range(16):
            a=i*math.pi/8;box(L+.02,sz,sz*1.1,M['rose'],(math.sin(a)*r,math.cos(a)*r,z),.012,(0,0,-a));box(L,.02,.02,M['gold2'],(math.sin(a)*(r-sz/2-.008),math.cos(a)*(r-sz/2-.008),z-sz*.45),.003,(0,0,-a),seg=1)
    for i in range(32):
        a=(i+.5)*math.pi/16;p0=Vector((math.sin(a)*r0,math.cos(a)*r0,z0));p1=Vector((math.sin(a)*r1,math.cos(a)*r1,z1));d=p1-p0;o=box(.07,d.length,.10,M['rose'],(p0+p1)/2,.01);o.rotation_euler=(math.atan2(d.z,math.hypot(d.x,d.y)),0,-a+math.pi)if False else d.to_track_quat('Y','Z').to_euler()
    # 天花板面：錐面，每格一朵金花
    vs=[];fs=[];uv=[]
    for i in range(16):
        for k in range(ringsN-1):
            q=[]
            for (ii,kk) in ((i,k),(i+1,k),(i+1,k+1),(i,k+1)):
                u=kk/(ringsN-1);r=(r0+(r1-r0)*u)/math.cos(math.pi/16);a=(ii-.5)*math.pi/8;q.append(len(vs));vs.append((math.sin(a)*r,math.cos(a)*r,z0+(z1-z0)*u+.07))
            fs.append(q)
    me=bpy.data.meshes.new('cone');me.from_pydata(vs,[],fs);obj('cone',me,M['ceil'])
    for i in range(32):
        for k in range(ringsN-1):
            u=(k+.5)/(ringsN-1);r=r0+(r1-r0)*u;a=(i)*math.pi/16;z=z0+(z1-z0)*u+.045;o=dup(M['_rosette'],(math.sin(a)*r,math.cos(a)*r,z),(0,0,0),.75-.35*u);o.rotation_euler=(-math.atan2(z1-z0,r0-r1),0,-a)
    lathe([(2.08,5.72),(1.95,5.72),(1.93,5.80),(1.95,6.2),(2.1,6.2)],M['gold2'],(0,0,0),128)
def rosette():
    lathe([(0,-.03),(.03,-.028),(.05,-.01),(.05,0)],M['gold'],seg=24)
    for j in range(8):
        a=j*math.pi/4;s=[(.055*math.cos(t)*1.0+.115,.042*math.sin(t)) for t in [i*math.pi/8 for i in range(16)]];shape([[(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a)) for x,y in s]],.012,M['gold2'],.005,res=1,loc=(0,0,-.006))
    shape([circ(.215,48),circ(.198,48)],.012,M['gold2'],.004,res=1,loc=(0,0,-.006))
def plaque(key):
    """匾額：黑漆底、金字（真的浮雕）、金邊"""
    p=N('plq_'+key);k=p.tex(R+f'art/pl_{key}.png',1,True,uv=True);p.set('Base Color',p.mix(k,(.010,.009,.011),(.95,.62,.24)));p.set('Metallic',k);p.set('Roughness',p.fmix(k,.22,.3));p.set('Coat_Weight',p.ramp(k,0,1,.8,0));p.bump(k,.5,.012)
    e=[box(1.36,.05,.46,M['black'],(0,.03,0),.01),plane(1.27,.42,p,(0,-.0005,0),(1.5708,0,0)),shape([rect(1.42,.54),rect(1.26,.40)],.07,M['gold2'],.014,rot=(1.5708,0,0)),shape([rect(1.27,.41),rect(1.24,.38)],.05,M['gold'],.004,loc=(0,-.012,0),rot=(1.5708,0,0))]
    return group('plq',e)
def build(items,spots=True,only=None,seedoff=0,gate=None):
    """蓋整座大廳。items：{bay:函式}；only：只蓋這些格（預覽用）"""
    S=bpy.context.scene;mats();M['dgA']=lacquer('dgA',(.015,.09,.075),.4,.2);M['dgB']=lacquer('dgB',(.02,.05,.13),.4,.2)
    M['_rosette']=track(rosette);M['_rosette'].location=(0,0,-50)
    W=track(wallbay);F=track(frame);C=track(column);W.location=F.location=C.location=(0,0,-60)
    LN=scan('chinese_chandelier/chinese_chandelier.gltf',.80,tweak=lantern_mat);LN.location=(0,0,-70)
    TB=scan('chinese_tea_table/chinese_tea_table.gltf',1);TB.location=(0,0,-80)
    names={8:'tarot',9:'ootk',10:'lenormand',11:'oracle',12:'liuyao',13:'yijing',14:'meihua',15:'liuren',1:'name',2:'personality',3:'vedic',4:'western',5:'compat',6:'ziwei',7:'bazi',0:'door'}
    bays=range(16) if only is None else only
    fl=lathe([(0,0),(7.2,0)],M['floor'],(0,0,0),128,ang=3);me=fl.data;ul=me.uv_layers.new()
    for l in me.loops:
        v=me.vertices[l.vertex_index].co;ul.data[l.index].uv=(.5+v.x/6.6,.5+v.y/6.6)
    ceiling()
    for k in bays:
        a=k*math.pi/8;rz=(0,0,-a);D=lambda x,y,z:(x*math.cos(a)+y*math.sin(a),-x*math.sin(a)+y*math.cos(a),z)
        dup(F,rot=rz);dup(C,rot=(0,0,-a-math.pi/16));dup(C,rot=(0,0,-a+math.pi/16)) if only else None
        for s in ((1,) if only is None else (1,-1)):
            b=a+s*math.pi/16;r=5.25;L=dup(LN,(math.sin(b)*r,math.cos(b)*r,2.72),(0,0,-b+.26));box(.014,.014,1.6,M['gold2'],(math.sin(b)*r,math.cos(b)*r,4.2),.002)
            light('POINT',(math.sin(b)*r,math.cos(b)*r,2.62),34,(1,.55,.26),.13).visible_glossy=False;light('POINT',(math.sin(b)*(r-.35),math.cos(b)*(r-.35),3.72),13,(1,.56,.27),.10).visible_glossy=False
        p=plaque(names[k]);p.location=D(0,RW-.30,3.33);p.rotation_euler=(.24,0,-a)
        if k==0 and gate is not None:gate()
        if k!=0:
            dup(W,rot=rz)
            g=track(bamboo,k*7+3+seedoff,RW+.62);g.rotation_euler=rz
            light('SPOT',D(-1.3,RW+4.2,3.6),950,(.13,.33,1.0),.10,to=D(0,RW,1.75),spot=.72,blend=.5)
            T=dup(TB,D(0,4.1,0),rz,(1.10,1.02,1.447))
            if k in items:
                g=items[k]();g.location=D(0,4.1,.858);g.rotation_euler=rz
            if spots:
                light('SPOT',D(.55,2.0,3.9),250,(1,.84,.62),.10,to=D(0,4.1,1.2),spot=.62,blend=.7);light('SPOT',D(-1.1,3.0,3.2),90,(1,.76,.50),.12,to=D(0,4.1,1.15),spot=.6,blend=.8);light('AREA',D(.7,5.6,2.4),20,(.50,.68,1),.3,to=D(0,4.1,1.3)).visible_glossy=False;light('AREA',D(-.8,5.5,1.5),9,(.50,.68,1),.3,to=D(0,4.1,1.2)).visible_glossy=False
    # 天井灑下的月光
    light('SPOT',(-1.0,1.2,10.5),900,(.35,.52,1),.25,to=(0,0,0),spot=.42,blend=.3).visible_glossy=False
    night(S)
    return D
def night(S,k=1.0):
    # 夜空：天頂深藍、近地平線微亮，加星點
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;L=t.links.new;A=lambda n:t.nodes.new('ShaderNode'+n);bg=t.nodes['Background'];tc=A('TexCoord');sp=A('SeparateXYZ');L(tc.outputs['Generated'],sp.inputs[0]);r=A('MapRange');r.inputs[1].default_value=-.05;r.inputs[2].default_value=.55;L(sp.outputs[2],r.inputs[0])
    m=A('Mix');m.data_type='RGBA';m.inputs[6].default_value=(.030,.055,.125,1);m.inputs[7].default_value=(.0035,.0075,.026,1);L(r.outputs[0],m.inputs[0]);v=A('TexVoronoi');v.inputs['Scale'].default_value=130;L(tc.outputs['Generated'],v.inputs['Vector']);q=A('MapRange');q.inputs[1].default_value=.028;q.inputs[2].default_value=.0;q.inputs[4].default_value=1.6;L(v.outputs['Distance'],q.inputs[0])
    a=A('Mix');a.data_type='RGBA';a.blend_type='ADD';a.inputs[0].default_value=1;L(m.outputs[2],a.inputs[6]);L(q.outputs[0],a.inputs[7]);L(a.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=k
def camera_pano(S,lon0=-180,lon1=180,lat0=-50,lat1=52,z=1.55):
    c=bpy.data.cameras.new('c');c.type='PANO';o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=(0,0,z);o.rotation_euler=(math.pi/2,0,0);S.camera=o
    t=c.cycles if hasattr(c,'cycles') and hasattr(c.cycles,'panorama_type') else c
    t.panorama_type='EQUIRECTANGULAR';t.latitude_min=math.radians(lat0);t.latitude_max=math.radians(lat1);t.longitude_min=math.radians(lon0);t.longitude_max=math.radians(lon1);return o
def camera_view(S,k,w=412,h=880,hf=34,z=1.55,pitch=0,back=0):
    c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=math.radians(hf);o=bpy.data.objects.new('c',c);S.collection.objects.link(o);a=k*math.pi/8;o.location=(-math.sin(a)*back,-math.cos(a)*back,z);o.rotation_euler=(math.pi/2+math.radians(pitch),0,-a);S.camera=o;return o
