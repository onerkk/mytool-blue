from kit import *
import room
M=room.M
def C(n,f):
    if n not in M:M[n]=f()
    return M[n]
def cloth():
    def f():
        m=N('velvet');m.set('Base Color',(.012,.018,.055));m.set('Roughness',.85);m.set('Sheen_Weight',.8);m.set('Sheen_Tint',(.35,.45,.9));m.bump(m.noise(260,2),.12,.001);return m
    return C('velvet',f)
def bronze(): return C('bronze',lambda:gold('bronze',(.42,.24,.10),.34,.75))
def jade(n='jade',c=(.23,.48,.33)):
    def f():
        # 玉：雲絮狀深淺、淺層透光、亮面
        m=N(n);k=m.noise(4,8);v=m.noise(13,10);a=m.mix(m.ramp(k,.32,.72),tuple(x*.62 for x in c),tuple(min(1,x*1.45+.03) for x in c));m.set('Base Color',m.mix(m.ramp(v,.52,.78,0,.55),a,tuple(min(1,x*2.0+.06) for x in c)));m.set('Roughness',.14);m.set('Subsurface_Weight',.22);m.set('Subsurface_Radius',(.05,.08,.05));m.set('Subsurface_Scale',.06);m.set('Coat_Weight',.7);m.set('Coat_Roughness',.05);return m
    return C(n,f)
def silkred(): return C('silk',lambda:N('silk',Base_Color=(.42,.012,.018),Roughness=.38,Sheen_Weight=.5))
# ── 牌 ──
def card(face,back,w=.30,h=.50,t=.006,gild=True):
    r=.018;pts=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(7):a=math.radians(a0+k*15);pts.append((cx+math.cos(a)*r,cy+math.sin(a)*r))
    n=len(pts);vs=[(x,y,t/2) for x,y in pts]+[(x,y,-t/2) for x,y in pts];fs=[list(range(n)),list(range(2*n-1,n-1,-1))]+[(i+n,(i+1)%n+n,(i+1)%n,i) for i in range(n)]
    me=bpy.data.meshes.new('card');me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices:
            v=me.vertices[me.loops[li].vertex_index].co;u,q=v.x/w+.5,v.y/h+.5;ul.data[li].uv=(1-u if p.index==1 else u,q)
        p.material_index=min(p.index,2)
    def cm(p):
        def f():
            m=N('cd');m.set('Base Color',m.tex(p,1,uv=True));m.set('Roughness',.34);m.set('Coat_Weight',.35);m.set('Coat_Roughness',.18);return m
        return C('cd_'+p,f)
    return obj('card',me,[cm(face),cm(back),M['gold']])
TB=SITE+'assets/ui/tarot-back-moon-gold.jpg'
def tf(n):return SITE+'tarot_img/'+n+'.jpg'
def deck(n,back,w,h,loc,rz=0,jit=.004,seed=1,t=.0048):
    rnd=random.Random(seed)
    for i in range(n):
        c=card(back,back,w,h,t);c.location=(loc[0]+(rnd.random()-.5)*jit*2,loc[1]+(rnd.random()-.5)*jit*2,loc[2]+t/2+i*(t+.0004));c.rotation_euler=(0,0,rz+(rnd.random()-.5)*jit*4)
def mat_cloth(w=.92,d=.80):
    box(w,d,.008,cloth(),(0,0,.004),.003)
    shape([rect(w-.05,d-.05),rect(w-.065,d-.065)],.003,M['gold'],.001,loc=(0,0,.0085),res=1)
def candle(loc,s=.42):
    g=scan('brass_candleholders/brass_candleholders.gltf',.1) if False else None
def tarot():
    def f():
        mat_cloth();deck(22,TB,.25,.41,(.05,-.21,.009),.14)
        # 三張牌立在黃銅架上
        for i,(n,x,y,rz,rx) in enumerate([('17-star',-.30,.10,.30,-.16),('18-moon',0,.19,0,-.14),('19-sun',.30,.10,-.30,-.16)]):
            c=card(tf(n),TB,.36,.60);c.location=(x,y,.345+(.03 if i==1 else 0));c.rotation_euler=(math.pi/2+rx,0,rz)
            b=box(.17,.075,.030,M['brass'],(x,y-.035,.025),.008,(0,0,rz))
        for i,(x,y,a) in enumerate([(-.33,-.24,.5),(-.27,-.29,.75)]):
            c=card(tf(['10-wheel-of-fortune','00-fool'][i]) if os.path.exists(tf(['10-wheel-of-fortune','00-fool'][i])) else tf('00-fool'),TB,.20,.33);c.location=(x,y,.014+i*.007);c.rotation_euler=(0,0,a)
    return track(f)
def ootk():
    def f():
        mat_cloth()
        g=scan('obj/Old_Gold_Key_22.glb',.88,rot=(math.pi/2,-math.pi/2,0),tweak=None);g.rotation_euler=(0,0,math.pi/2+.35);g.location=(0,.10,.10)
        lathe([(0,0),(.17,0),(.175,.02),(.13,.045),(.05,.07),(.035,.10),(.05,.135),(0,.135)],M['brass'],(0,.10,.008))
        for i in range(4):deck(14,TB,.165,.275,((i-1.5)*.215,-.22,.009),0,.002,i,.005)
    return track(f)
def lenormand():
    def L(n):return SITE+'ln-cards/'+n+'.png'
    def f():
        mat_cloth()
        cs=['ln-01-rider','ln-02-clover','ln-03-ship','ln-31-sun','ln-32-moon']
        for i,n in enumerate(cs):
            a=(i-2)*.20;c=card(L(n),TB,.27,.405);c.location=(math.sin(a)*.95,.16-abs(i-2)*.03,.30+.95*(math.cos(a)-1)+.03);c.rotation_euler=(math.pi/2-.16,a,0);c.rotation_euler=Euler((math.pi/2-.16,0,0)).to_matrix().to_4x4().to_euler();c.rotation_euler=(Matrix.Rotation(a,4,'Y')@Matrix.Rotation(math.pi/2-.16,4,'X')).to_euler()
        box(.80,.06,.035,M['rose'],(0,.13,.026),.01)
        # 信封與蠟封
        pap=C('env',lambda:N('env',Base_Color=(.78,.68,.50),Roughness=.75))
        e=box(.46,.30,.012,pap,(.06,-.22,.016),.003,(0,0,.18));wax=C('wax',lambda:N('wax',Base_Color=(.36,.010,.016),Roughness=.25,Subsurface_Weight=.2,Coat_Weight=.5))
        for s in (1,-1):
            o=shape([[(-.225,s*.145),(.225,s*.145),(0,-s*.012)]],.004,pap,.0015,loc=(.06,-.22,.0245+(.003 if s==1 else 0)),rot=(0,0,.18),res=1)
        lathe([(0,0),(.042,0),(.047,.006),(.043,.012),(.034,.010),(.032,.008),(0,.008)],wax,(.062,-.228,.029),40)
        g=scan('obj/Wax_seal_of_the_imperial_D_152.glb',.30,rot=(1.2,0,0));g.location=(-.31,-.24,.012)
        deck(16,TB,.16,.24,(.34,-.24,.009),-.2,.003,3,.005)
    return track(f)
def oracle():
    
    def bm_():
        m=N('bamb');w=m.ramp(m.noise(5,8),.3,.72);m.set('Base Color',m.mix(w,(.20,.105,.035),(.48,.30,.12)));m.set('Roughness',.30);m.set('Coat_Weight',.35);m.bump(m.noise(40,5),.12,.002);return m
    bam=C('bamb',bm_)
    def f():
        x0=-.17;prof=[(0,0),(.150,0),(.158,.015),(.150,.03),(.150,.24),(.156,.25),(.150,.26),(.150,.43),(.157,.445),(.148,.46),(.134,.46),(.132,.04),(0,.04)]
        lathe(prof,bam,(x0,.05,0),96)
        def lab():
            from PIL import Image,ImageDraw,ImageFont
            p=R+'art/qian.png';im=Image.new('L',(512,640),0);d=ImageDraw.Draw(im);d.text((256,310),'籤',font=ImageFont.truetype(R+'font/kai.ttf',420),fill=255,anchor='mm');d.rectangle([24,24,488,616],outline=255,width=10);im.save(p)
            m=N('lab');k=m.tex(p,1,True,uv=True);m.set('Base Color',m.mix(k,(.40,.014,.012),(.93,.62,.25)));m.set('Metallic',k);m.set('Roughness',.4);return m
        # 貼在筒身上的紅紙
        vs=[];fs=[];uv=[];n=16
        for i in range(n+1):
            a=-math.pi/2+(i/n-.5)*1.35
            for z in (.075,.40):vs.append((math.cos(a)*.1525,math.sin(a)*.1525,z));uv.append((i/n,(z-.075)/.325))
        for i in range(n):fs.append((i*2,i*2+2,i*2+3,i*2+1))
        me=bpy.data.meshes.new('lab');me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
        for l in me.loops:ul.data[l.index].uv=uv[l.vertex_index]
        o=obj('lab',me,lab());o.location=(x0,.05,0);smooth(o,3)
        rnd=random.Random(8);tip=lacquer('tip',(.42,.02,.015),.35,.3)
        for i in range(34):
            r=.105*math.sqrt(rnd.random());a=rnd.random()*6.28;L=.66+rnd.random()*.05;tx,ty=(rnd.random()-.5)*.24+math.cos(a)*r*.9,(rnd.random()-.5)*.2+math.sin(a)*r*.9
            zz=.045+(.10 if i==5 else 0);e=group('st',[box(.020,.0065,L,bam,(0,0,L/2),.002),box(.021,.0075,.075,tip,(0,0,L-.037),.002)]);e.location=(x0+math.cos(a)*r,.05+math.sin(a)*r,zz);e.rotation_euler=(-ty*1.0,tx*1.0,rnd.random()*3)
        g=scan('obj/Lidded_incense_burner_xian_150.glb',.46,axis='z',tweak=lift);g.location=(.25,.08,0)
        # 筊杯
        def jiao(loc,rz,flip):
            red=C('jiao',lambda:lacquer('jiao',(.34,.016,.012),.24,.7));vs=[];fs=[];A,Bn=28,12
            for i in range(A+1):
                u=i/A;t=math.pi*(u*1.0);w=.052*math.sin(math.pi*u)**.62+.0006;cx,cy=math.cos(t)*.115,math.sin(t)*.115;nx,ny=math.cos(t),math.sin(t)
                for j in range(Bn+1):
                    b=math.pi*j/Bn;vs.append((cx+nx*w*math.cos(b),cy+ny*w*math.cos(b),w*.95*math.sin(b)))
            for i in range(A):
                for j in range(Bn):p=i*(Bn+1)+j;fs.append((p,p+1,p+Bn+2,p+Bn+1))
                fs.append((i*(Bn+1),(i+1)*(Bn+1),(i+1)*(Bn+1)+Bn,i*(Bn+1)+Bn))
            me=bpy.data.meshes.new('ji');me.from_pydata(vs,[],fs);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=smooth(obj('ji',me,red),.9);o.location=loc;o.rotation_euler=(math.pi if flip else 0,0,rz)
        jiao((.12,-.30,.002),.5,False);jiao((.33,-.27,.052),-.6,True)
    return track(f)
def liuyao():
    def f():
        mat_cloth()
        g=scan('obj/Chinese_coin_30.glb',.50,center='mid',tweak=coinmat);P=[(-.27,.02,.262,.30),(.27,.02,.262,-.30),(0,.16,.52,0)]
        P=[(-.25,-.02,.255,.22),(.25,-.02,.255,-.22),(0,.14,.40,0)]
        for x,y,z,rz in P:
            dup(g,(x,y,z),(math.pi*0-.12,0,rz));s=.0
            if y<.1:box(.20,.12,.045,M['rose'],(x,y,.030),.012,(0,0,rz))
            else:box(.20,.14,.19,M['rose'],(x,y,.10),.014,(0,0,rz))
        g.location=(0,0,-40)
        g2=scan('obj/Chinese_coin_207.glb',.17,center='mid');sr=silkred()
        # 前方：龜甲般的銅盤與紅繩
        lathe([(0,.006),(.13,.006),(.165,.022),(.172,.022),(.168,.012),(.14,0),(0,0)],bronze(),(0,-.25,.009))
        g3=scan('obj/Chinese_coin_30.glb',.13,center='mid',tweak=coinmat)
        for i,(x,y,a) in enumerate([(-.05,-.23,.3),(.055,-.27,1.4),(.01,-.20,2.2)]):dup(g3,(x,y,.022+i*.006),(math.pi/2+.05*(i-1),a,0))
        g3.location=(0,0,-40);g2.location=(0,0,-40)
    return track(f)
def yijing():
    slip=C('slip',lambda:N('slip'))
    def sm():
        m=N('slipm');k=m.tex(R+'art/slips.png',1,True,uv=True);w=m.ramp(m.noise(7,8),.3,.7);b=m.mix(w,(.22,.145,.060),(.47,.34,.165));m.set('Base Color',m.mix(k,b,(.02,.014,.012)));m.set('Roughness',.55);m.bump(m.noise(60,4),.1,.002);return m
    mm=sm();cord=silkred()
    def f():
        n=14;W=.066;H=.60;pts=[]
        for i in range(n):
            u=(i-(n-1)/2)/((n-1)/2);x=u*.44;y=.10+.16*abs(u)**2.2*-1+.06;pts.append((x,y,-u*abs(u)*.55))
        for i,(x,y,rz) in enumerate(pts):
            o=box(W*.93,.012,H,mm,(0,0,0),.003);me=o.data;ul=me.uv_layers.new()
            for l in me.loops:
                v=me.vertices[l.vertex_index].co;ul.data[l.index].uv=((i+.5+v.x/W)/n,v.z/H+.5) if v.y<0 else (0,0)
            o.location=(x,y,H/2+.012);o.rotation_euler=(-.10,0,rz)
        for z in (.12,.50):
            for s in (-.010,.010):tube([(x+math.sin(rz)*s-0,y+s-(.0),z+.012+ (0)) for x,y,rz in pts],.0045,cord)
        # 蓍草一束
        st=C('yar',lambda:pbr('yar','rosewood_veneer1',3,(1.5,1.15,.62),(.5,.35),.2,.002));rnd=random.Random(3)
        for i in range(49):
            r=.047*math.sqrt(rnd.random());a=rnd.random()*6.28;L=.74+rnd.random()*.08;x0=-L/2+(rnd.random()-.5)*.05;y0=math.cos(a)*r;z0=.055+math.sin(a)*r;tube([(x0,y0*1.35-.27,z0+.012*(rnd.random()-.5)),(0,y0*.8-.27,z0),(x0+L,y0*1.35-.27,z0+.02*(rnd.random()-.5))],.0052,st,res=2)
        for x in (-.05,-.03,-.01,.01,.03,.05):
            tube([(x,-.27+math.cos(t)*.058,.055+math.sin(t)*.054) for t in [k*math.pi/6 for k in range(12)]],.0065,cord,cyc=True)
    return track(f)
def meihua():
    bark=C('bark',lambda:pbr('bark','bark_brown_02',4,(.55,.45,.42),(.8,.2),.8,.01))
    def pet():
        m=N('petal');m.set('Base Color',(1.0,.66,.72));m.set('Emission_Color',(1.0,.42,.52));m.set('Emission_Strength',.10);m.set('Roughness',.5);m.set('Subsurface_Weight',.8);m.set('Subsurface_Radius',(.03,.012,.012));m.set('Subsurface_Scale',.3);m.set('Sheen_Weight',.3);return m
    P=C('petal',pet);st=C('stam',lambda:N('stam',Base_Color=(.92,.62,.16),Roughness=.5));cal=C('cal',lambda:N('cal',Base_Color=(.20,.035,.03),Roughness=.6))
    def flower(op):
        def f():
            for j in range(5):
                a=j*2*math.pi/5;vs=[];fs=[];nu,nv=7,7
                for i in range(nu+1):
                    u=i/nu
                    for k in range(nv+1):
                        v=k/nv*2-1;w=.0155*math.sin(math.pi*min(1,u*.93+.06))**.55;r=.003+u*.034;z=op*(.022*u*u)+.006*(v*v)*u-.004*math.sin(u*3);x,y=r,v*w
                        r2=r*(1-.25*op*u);vs.append((r2*math.cos(a)-y*math.sin(a),r2*math.sin(a)+y*math.cos(a),z+.0008*j))
                for i in range(nu):
                    for k in range(nv):p=i*(nv+1)+k;fs.append((p,p+nv+1,p+nv+2,p+1))
                me=bpy.data.meshes.new('pt');me.from_pydata(vs,[],fs);smooth(obj('pt',me,P),3)
            for j in range(16):
                a=j*2.4;l=.010+.006*((j*7)%5)/5;e=(math.cos(a)*l*.9,math.sin(a)*l*.9,.014+.003*((j*3)%4)/4);tube([(0,0,0),e],.0004,st,res=1,poly=True);b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=1,radius=.0014);me=bpy.data.meshes.new('an');b.to_mesh(me);b.free();o=obj('an',me,st);o.location=e
            lathe([(0,-.006),(.004,-.004),(.007,.001),(0,.002)],cal,seg=16)
        return track(f)
    def f():
        g=scan('obj/Blue_And_White_Porcelain__27.glb',.44,axis='z');g.location=(0,.06,0)
        F=[flower(.1),flower(.5),flower(1.1)]
        for x in F:x.location=(0,0,-45)
        rnd=random.Random(21);tips=[]
        def br(p,d,L,r,lv):
            pts=[p];q=Vector(p);dd=Vector(d).normalized();n=6
            for k in range(n):
                dd=(dd+Vector((rnd.uniform(-.34,.34),rnd.uniform(-.2,.2),rnd.uniform(-.16,.26)))).normalized();q=q+dd*L/n;pts.append(q.copy())
            tube([v[:] for v in pts],r,bark,radii=[1-.75*k/n for k in range(n+1)],res=3)
            for k in range(1 if lv else 2,n+1):
                if lv<2 and rnd.random()<(.75 if lv==0 else .55):
                    s=rnd.choice((-1,1));nd=(dd+Vector((s*rnd.uniform(.6,1.2),rnd.uniform(-.7,.4),rnd.uniform(-.1,.7)))).normalized();br(pts[k],nd,L*rnd.uniform(.35,.6),r*.5,lv+1)
                if lv>0 or k>3:
                    for _ in range(2 if lv else 1):
                        if rnd.random()<.8:tips.append((pts[k]+Vector((rnd.uniform(-.01,.01),rnd.uniform(-.012,.004),rnd.uniform(-.008,.012))),r))
        br(Vector((0,.06,.38)),(-.62,-.05,.9),.56,.0125,0);br(Vector((0,.06,.38)),(.75,-.1,.62),.50,.010,0);br(Vector((0,.06,.38)),(.05,.05,1),.40,.008,1)
        for p,r in tips:
            i=rnd.choice((0,0,1,1,2));dup(F[i],p,(math.pi/2+rnd.uniform(-1.1,.7),rnd.uniform(-.9,.9),rnd.uniform(-.7,.7)),rnd.uniform(.72,1.12))
        for k in range(16):dup(F[0],(rnd.uniform(-.40,.40),rnd.uniform(-.34,-.05),.008),(rnd.uniform(-.4,.4),rnd.uniform(-.4,.4),rnd.random()*6),rnd.uniform(.8,1.2)) if k<5 else None
        me=[o for o in F[0].children if o.name.startswith('pt')][0].data
        for k in range(26):
            o=obj('fp',me);o.location=(rnd.uniform(-.44,.44),rnd.uniform(-.36,.05),.004);o.rotation_euler=(rnd.uniform(-.2,.2),rnd.uniform(-.2,.2),rnd.random()*6)
    return track(f)
def engraved(name,art,base,line,rough=.3,metalb=0.0,scale=1):
    m=N(name);k=m.tex(R+'art/'+art,1,True,uv=True);n=m.ramp(m.noise(6,8),.35,.7,0,.6);m.set('Base Color',m.mix(k,m.mix(n,base,tuple(x*.45 for x in base)),line));m.set('Metallic',m.fmix(k,metalb,1.0));m.set('Roughness',m.fmix(k,rough,.24))
    iv=m.add('Math',operation='SUBTRACT');iv.inputs[0].default_value=1;m.link(k,iv.inputs[1]);m.bump(iv.outputs[0],.55,.008);return m
def disc_uv(r,mat,z=0,seg=128):
    o=lathe([(0,0),(r,0)],mat,(0,0,z),seg,ang=3);me=o.data;ul=me.uv_layers.new()
    for l in me.loops:v=me.vertices[l.vertex_index].co;ul.data[l.index].uv=(v.x/r/2+.5,v.y/r/2+.5)
    for p in me.polygons:
        if p.normal.z<0:p.flip()
    return o
def easel(z=.03,w=.52):
    box(w,.30,.045,M['rose'],(0,.08,.0225),.014)
    for s in (-1,1):tube([(s*w*.36,-.02,.045),(s*w*.40,.02,.13),(s*w*.33,.13,.40)],.018,M['rose'],res=6);tube([(s*w*.36,-.02,.05),(s*w*.36,-.075,.055),(s*w*.36,-.085,.10)],.016,M['rose'],res=6)
def ziwei():
    m=engraved('zw','ziwei.png',(.020,.012,.050),(.95,.70,.32),.28,.35)
    def f():
        easel()
        def d():
            disc_uv(.43,m,.030);lathe([(.415,.028),(.43,.040),(.455,.040),(.465,.028),(.462,-.01),(.44,-.03),(0,-.03),(0,-.005)],M['gold2'],(0,0,0),160)
            for i in range(12):
                a=(i+.5)*math.pi/6;b=bmesh.new();bmesh.ops.create_uvsphere(b,u_segments=24,v_segments=14,radius=.012);me=bpy.data.meshes.new('gem');b.to_mesh(me);b.free();o=smooth(obj('gem',me,C('gemv',lambda:N('gemv',Base_Color=(.30,.10,.62),Roughness=.05,Transmission_Weight=.5,IOR=1.55,Coat_Weight=1))),3);o.location=(math.sin(a)*.441,math.cos(a)*.441,.042)
        g=track(d);g.rotation_euler=(math.pi/2-.20,0,0);g.location=(0,.02,.52)
        am=scan('obj/Amethyst_crystal_196.glb',.24);am.location=(-.36,-.24,0);dup(am,(.35,-.26,0),(0,0,2.1),.75)
    return track(f)
def liuren():
    e=engraved('lre','lr_e.png',(.035,.014,.010),(.95,.66,.28),.22,0);h=engraved('lrh','lr_h.png',(.10,.075,.045),(.95,.70,.34),.34,.85)
    def f():
        def d():
            box(.92,.92,.07,M['black'],(0,0,0),.012);plane(.90,.90,e,(0,0,.0356));shape([rect(.945,.945),rect(.915,.915)],.085,M['gold2'],.008,loc=(0,0,0))
            disc_uv(.325,h,.088,);lathe([(.322,.082),(.332,.088),(.345,.082),(.345,.040),(0,.040)],M['gold2'],(0,0,0),160);lathe([(0,.088),(.022,.088),(.024,.10),(.016,.112),(0,.115)],M['gold'],(0,0,0),32)
        g=track(d);g.rotation_euler=(.86,0,0);g.location=(0,.04,.40)
        # 底座
        for s in (-1,1):
            shape([[(-.34,.0),(.34,.0),(.34,.04),(.30,.62),(.24,.64),(-.36,.09)]],.045,M['rose'],.008,loc=(s*.30,.06,0),rot=(math.pi/2,0,math.pi/2))
        box(.70,.05,.05,M['rose'],(0,-.27,.03),.01);box(.70,.05,.05,M['rose'],(0,.36,.03),.01)
    return track(f)
def bazi():
    def f():
        box(.98,.42,.05,M['rose'],(0,.04,.025),.016);box(.90,.34,.035,M['black'],(0,.04,.066),.010)
        cs=[(.05,.20,.10),(.52,.46,.33),(.025,.055,.075),(.36,.075,.045)]
        for i,n in enumerate('ymdh'):
            x=(i-1.5)*.225;h=.62;j=jade('jd'+n,cs[i])
            m=N('jt'+n);k=m.tex(R+f'art/pz_{n}.png',1,True,uv=True);q=m.noise(4,8);m.set('Base Color',m.mix(k,m.mix(m.ramp(q,.35,.7),cs[i],tuple(min(1,c*1.45+.03) for c in cs[i])),(.95,.66,.28)));m.set('Metallic',k);m.set('Roughness',m.fmix(k,.15,.28));m.set('Subsurface_Weight',m.ramp(k,0,1,.22,0));m.set('Subsurface_Radius',(.05,.08,.05));m.set('Subsurface_Scale',.4);m.set('Coat_Weight',.4)
            iv=m.add('Math',operation='SUBTRACT');iv.inputs[0].default_value=1;m.link(k,iv.inputs[1]);m.bump(iv.outputs[0],.5,.008)
            o=box(.165,.165,h,j,(x,.04,.083+.03+h/2),.014,seg=5);plane(.142,h-.035,m,(x,.04-.0831,.083+.03+h/2),(math.pi/2,0,0))
            for z,s in ((.083,.19),(.083+.03+h,.19)):
                box(s,s,.034,M['gold2'],(x,.04,z+.015),.008);box(s+.014,s+.014,.012,M['gold'],(x,.04,z+(.008 if z<.2 else .026)),.004)
            o=lathe([(0,.10),(.006,.095),(.03,.055),(.045,.03),(.06,.012),(.065,0),(0,0)],M['gold2'],(x,.04,.083+.03+h+.032),32)
    return track(f)
def compat():
    def f():
        box(.98,.40,.05,M['rose'],(0,.05,.025),.016)
        j1=jade('ja',(.50,.49,.36));j2=jade('jb',(.045,.15,.085));P=[(-.225,.00,.42,.20,j1),(.225,.10,.42,-.20,j2)]
        for x,y,z,rz,m in P:
            def b():
                shape([circ(.260,160),circ(.080,64)],.040,m,.012,res=5)
                # 穀紋：玉璧上的乳丁
                for r,n in ((.115,14),(.155,20),(.195,26),(.232,32)):
                    for i in range(n):
                        a=(i+.5*(r>.15))*2*math.pi/n
                        o=lathe([(0,.0065),(.006,.005),(.0095,.0),(0,0)],m,(math.cos(a)*r,math.sin(a)*r,.0195),10)
            g=track(b);g.rotation_euler=(math.pi/2-.10,0,rz);g.location=(x,y,z)
            box(.17,.13,.10,M['rose'],(x,y+.0,.10),.014,(0,0,rz))
        c=silkred();tube([(-.215,-.01,.42),(-.16,-.10,.36),(-.05,-.15,.27),(.05,-.15,.27),(.16,-.10,.36),(.215,-.01,.42)],.0085,c,res=6);tube([(-.215,-.01,.42),(-.20,.10,.44)],.0085,c);tube([(.215,-.01,.42),(.20,.10,.44)],.0085,c)
        # 同心結與流蘇
        for r,a in ((.036,0),(.036,math.pi/2)):
            tube([(math.cos(t)*r*1.35*math.cos(a)-math.sin(t)*r*.6*math.sin(a),-.165+.008*math.sin(2*t),.262+math.cos(t)*r*1.35*math.sin(a)+math.sin(t)*r*.6*math.cos(a)) for t in [k*math.pi/6 for k in range(12)]],.0085,c,cyc=True,res=5)
        rnd=random.Random(2)
        for i in range(46):x=(rnd.random()-.5)*.03;y=(rnd.random()-.5)*.02;tube([(x*.4,-.165+y*.4,.225),(x,-.165+y,.17),(x*1.5,-.167+y,.075)],.0017,c,res=1)
        lathe([(0,0),(.013,0),(.016,.008),(.013,.02),(0,.02)],M['gold'],(0,-.165,.205),24)
    return track(f)
def western():
    def f():
        g=scan('obj/Armillary_sphere_1771__308.glb',.98,axis='z');g.location=(0,.04,0)
        a=scan('obj/Astrolabe_515.glb',.36,rot=(-1.05,0,0),decimate=.35);a.location=(.35,-.26,.002)
    return track(f)
def vedic():
    pk=C('lot',lambda:N('lot'))
    def petm():
        m=N('lotus');gc=m.add('TexCoord');sp=m.add('SeparateXYZ');m.link(gc.outputs['UV'],sp.inputs[0]);u=sp.outputs[1];m.set('Base Color',m.mix(m.ramp(u,.15,1),(.95,.62,.28),(.80,.16,.20)));m.set('Metallic',.82);m.set('Roughness',.27);m.bump(m.noise(30,4),.08,.003);return m
    lm=petm()
    def f():
        box(.80,.80,.035,M['rose'],(0,.0,.0175),.014)
        lathe([(0,.035),(.30,.035),(.31,.05),(.25,.075),(.13,.10),(.10,.14),(.14,.17),(.20,.185),(0,.185)],M['brass'],(0,.0,0),128)
        def petal(L,W,cup,tilt,a,z):
            vs=[];fs=[];uv=[];nu,nv=14,10
            for i in range(nu+1):
                u=i/nu;w=W*(math.sin(math.pi*min(1,.08+u*.92))**.72)*(1-.15*u)
                t=tilt+cup*u*1.15;x=0;y=0
                for k in range(nv+1):
                    v=k/nv*2-1;vs.append((v*w,i,v));uv.append((k/nv,u))
            # 沿弧線彎起
            P=[];ang=tilt;r=.055;h=0
            for i in range(nu+1):
                P.append((r,h));ang=tilt+cup*(i/nu);r+=math.cos(ang)*L/nu;h+=math.sin(ang)*L/nu
            V=[]
            for (sx,i,v) in vs:
                r,h=P[int(i)];q=(v*v)*.035*math.sin(math.pi*i/nu);V.append((sx,-(r-q*.4),h+q))
            for i in range(nu):
                for k in range(nv):p=i*(nv+1)+k;fs.append((p,p+1,p+nv+2,p+nv+1))
            me=bpy.data.meshes.new('lp');me.from_pydata(V,[],fs);ul=me.uv_layers.new()
            for l in me.loops:ul.data[l.index].uv=uv[l.vertex_index]
            o=smooth(obj('lp',me,lm),3);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.005;o.rotation_euler=(0,0,a);o.location=(0,0,z)
        for n,L,W,cup,tilt,z,off in ((10,.34,.085,.75,.06,.185,0),(10,.31,.080,.95,.32,.19,.5),(8,.26,.070,1.0,.62,.195,0),(8,.20,.055,.95,.90,.20,.5)):
            for i in range(n):petal(L,W,cup,tilt,(i+off)*2*math.pi/n,z)
        lathe([(0,.27),(.052,.268),(.058,.255),(.045,.20),(0,.20)],M['gold'],(0,0,0),48)
        # 九曜：九顆寶石立在細銅莖上
        cols=[(.70,.02,.03),(.86,.86,.82),(.75,.06,.02),(.02,.42,.12),(.90,.60,.06),(.88,.92,.98),(.02,.05,.45),(.42,.16,.04),(.45,.42,.10)]
        for i,c in enumerate(cols):
            if i==0:r,h,a,s=0,.62,0,.050
            else:a=(i-1)*math.pi/4+.39;r=.235;h=.46+.05*(i%2);s=.034
            x,y=math.cos(a)*r,math.sin(a)*r;tube([(x*.15,y*.15,.255),(x*.45,y*.45,.36),(x,y,h)],.0045,M['gold'],res=4)
            b=bmesh.new();bmesh.ops.create_uvsphere(b,u_segments=48,v_segments=24,radius=s);me=bpy.data.meshes.new('g');b.to_mesh(me);b.free();o=smooth(obj('g',me,N('gm%d'%i,Base_Color=c,Roughness=.04,Coat_Weight=1,Transmission_Weight=0 if i in(1,) else .55,IOR=1.7,Subsurface_Weight=.0)),3);o.location=(x,y,h+s*.9);lathe([(s*.55,-.004),(s*.72,.0),(s*.70,.010),(s*.55,.010)],M['gold'],(x,y,h+.002),32)
    return track(f)
def name():
    def pm():
        m=N('mp');k=m.tex(R+'art/ming.png',1,True,uv=True);fb=m.ramp(m.noise(30,8),.3,.7,.86,1);m.set('Base Color',m.mix(k,m.mix(fb,(.48,.39,.25),(.68,.60,.45)),(.012,.010,.010)));m.set('Roughness',.85);return m
    P=pm();ink=C('inkst',lambda:pbr('inkst','slab_tiles',2,(.10,.10,.12),(.4,.18),.1,.002))
    def f():
        # 捲軸斜立在案上
        n=24;W,H=.50,.68;vs=[];fs=[];uv=[]
        for i in range(n+1):
            u=i/n;y0=-.20+.42*u if False else 0
            z=u*H;vs+= [(-W/2,.0,z),(W/2,.0,z)];uv+=[(0,u),(1,u)]
        for i in range(n):fs.append((i*2,i*2+1,i*2+3,i*2+2))
        me=bpy.data.meshes.new('sc');me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
        for l in me.loops:ul.data[l.index].uv=uv[l.vertex_index]
        g=[obj('sc',me,P)];br=C('brocade',lambda:pbr('brocade','quatrefoil_jacquard_fabric',6,(.25,.35,.75),(.8,.2),.5,.003));g+=[box(W+.05,.008,H+.10,br,(0,.007,H/2),.002)]
        for z in (-.05,H+.05):
            c=cyl(.018,W+.13,M['rose'],(-W/2-.065,.0,z),rot=(0,math.pi/2,0));g.append(c)
            for s in (-1,1):g.append(cyl(.025,.03,M['gold2'],(s*(W/2+.075)-.015,0,z),rot=(0,math.pi/2,0)))
        e=group('scroll',g);e.rotation_euler=(-.22,0,0);e.location=(0,.13,.105);box(.62,.08,.06,M['rose'],(0,.11,.03),.014);tube([(0,.36,.0),(0,.30,.60)],.014,M['rose'])
        # 硯、筆、印
        box(.24,.17,.035,ink,(.29,-.20,.0175),.012);shape([rect(.24,.17),circ(.062,48,-.035,0)],.012,ink,.004,loc=(.29,-.20,.040));lathe([(0,0),(.060,0)],C('inkw',lambda:N('inkw',Base_Color=(.003,.003,.004),Roughness=.03,Coat_Weight=1)),(.255,-.20,.040),48)
        b=scan('obj/Calligraphy_brush_100.glb',.48,axis='z',rot=(0,0,0));b.rotation_euler=(0,math.pi/2,.32);b.location=(-.32,-.27,.034)
        hair=C('hair',lambda:N('hair',Base_Color=(.05,.035,.025),Roughness=.6))
        red=C('sealst',lambda:N('sealst',Base_Color=(.45,.05,.035),Roughness=.2,Subsurface_Weight=.3,Coat_Weight=.4));box(.065,.065,.12,red,(.08,-.27,.06),.010,(0,0,.3))
    return track(f)
def lift(m,gm=.80,spec=.35):
    # 博物館掃描的貼圖偏暗：提一點中間調，讓錯金與鑲嵌看得見
    t=m.node_tree;b=t.nodes.get('Principled BSDF')
    if not b or not b.inputs['Base Color'].links:return
    src=b.inputs['Base Color'].links[0].from_socket;g=t.nodes.new('ShaderNodeGamma');g.inputs[1].default_value=gm;t.links.new(src,g.inputs[0]);t.links.new(g.outputs[0],b.inputs['Base Color'])
def gem(m):
    # 掃描的紫晶：保留原貼圖，補上晶面的光澤
    t=m.node_tree;ti=[n for n in t.nodes if n.type=='TEX_IMAGE' and n.image and n.image.colorspace_settings.name=='sRGB']
    if not ti:return
    b=t.nodes.new('ShaderNodeBsdfPrincipled');hs=t.nodes.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=1.35;hs.inputs['Value'].default_value=1.0
    t.links.new(ti[0].outputs[0],hs.inputs['Color']);t.links.new(hs.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.17;b.inputs['Coat Weight'].default_value=.7;b.inputs['Coat Roughness'].default_value=.05;b.inputs['Subsurface Weight'].default_value=.15;b.inputs['Subsurface Radius'].default_value=(.03,.015,.04)
    o=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0];t.links.new(b.outputs[0],o.inputs[0])
def coinmat(m):
    t=m.node_tree;ti=[n for n in t.nodes if n.type=='TEX_IMAGE' and n.image and n.image.colorspace_settings.name=='sRGB'];b=t.nodes.get('Principled BSDF')
    if not ti or not b:return
    mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MIX';bw=t.nodes.new('ShaderNodeRGBToBW');mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.0;mr.inputs[2].default_value=.05;t.links.new(ti[0].outputs[0],bw.inputs[0]);t.links.new(bw.outputs[0],mr.inputs[0]);t.links.new(mr.outputs[0],mx.inputs[0]);mx.inputs[6].default_value=(.045,.030,.018,1);mx.inputs[7].default_value=(.62,.36,.15,1);t.links.new(mx.outputs[2],b.inputs['Base Color'])
    for k,v in (('Metallic',.85),('Roughness',.38)):
        for l in list(b.inputs[k].links):t.links.remove(l)
        b.inputs[k].default_value=v
def personality():
    def f():
        g=scan('obj/Amethyst_crystal_196.glb',.86);g.location=(0,.04,.05)
        for o in g.children_recursive:
            for m in getattr(o.data,'materials',[]):
                gem(m)
        box(1.0,.62,.05,M['black'],(0,.03,.025),.016)
        gl=lambda n,c,t=.85:C('cr'+n,lambda:N('cr'+n,Base_Color=c,Roughness=.03,Transmission_Weight=t,IOR=1.54,Coat_Weight=.5))
        def pt(m,x,y,h,r,tx,ty,rz):
            vs=[];n=6
            for z,rr in ((0,r*.92),(h*.78,r)):
                for i in range(n):a=i*math.pi/3+.15*(i%2);vs.append((math.cos(a)*rr,math.sin(a)*rr,z))
            vs.append((r*.12,r*.05,h));fs=[(5,4,3,2,1,0)]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)]+[(i+6,(i+1)%6+6,12) for i in range(6)]
            me=bpy.data.meshes.new('q');me.from_pydata(vs,[],fs);o=obj('q',me,m);o.location=(x,y,.05);o.rotation_euler=(tx,ty,rz);b=o.modifiers.new('b','BEVEL');b.width=.002;b.segments=2
        pt(gl('a',(.95,.97,1.0)),-.36,-.18,.26,.040,.05,-.12,.2);pt(gl('b',(1.0,.72,.76)),-.18,-.22,.17,.034,.10,.05,.8);pt(gl('c',(1.0,.78,.36)),.05,-.23,.20,.032,.06,-.06,.4);pt(gl('d',(.45,.85,.70)),.23,-.22,.16,.034,.08,.08,1.1);pt(gl('e',(.42,.55,.95)),.38,-.16,.24,.036,.03,.14,.1)
    return track(f)
ALL={8:tarot,9:ootk,10:lenormand,11:oracle,12:liuyao,13:yijing,14:meihua,15:liuren,1:name,2:personality,3:vedic,4:western,5:compat,6:ziwei,7:bazi}
