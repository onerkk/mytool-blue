# 儀式底圖與零件。用法：rites.py <場景> <寬> <spp> [只算某層]
import sys,time,json,os;sys.path.insert(0,'/home/claude/assets3d')
from kit import *;import room,items
sc,W,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);only=sys.argv[4] if len(sys.argv)>4 else '';AS=1.3 if sc=='name' else .62;H=round(W/AS)
OUT=R+'rite/'+('' if W>=900 else 'pv_');M=room.M;S=reset();t0=time.time();import kit;kit.PERSIST=True
BK={'ziwei':6,'meihua':14,'bazi':7,'compat':5,'liuren':15,'western':4,'vedic':3,'name':1}[sc]
room.build({},spots=False,only=[(BK-1)%16,BK,(BK+1)%16])
A=BK*math.pi/8
def L2W(p):x,y,z=p;return Vector((x*math.cos(A)+y*math.sin(A),-x*math.sin(A)+y*math.cos(A),z))
def put(o,loc,rz=0):o.location=L2W(loc);o.rotation_euler=(0,0,-A+rz)
# 坐在案前：案面放大，鏡頭略俯
for o in list(bpy.data.objects):
    if (o.name.startswith('scan_i') or (sc in('western','vedic','name') and o.name.startswith('scan') and '_i' in o.name)) and o.location.length>3.5 and (o.location-L2W((0,4.1,0))).length<.4:o.location=(0,0,-99)
T=scan('chinese_console_table/chinese_console_table.gltf',1) if False else scan('chinese_tea_table/chinese_tea_table.gltf',1)
T.scale=(1.75,1.35,1.41);put(T,(0,3.72,0))
TZ=.593*1.41
CAM=dict(ziwei=((0,.70,2.30),(0,3.95,.84),44),meihua=((0,.50,1.98),(0,3.95,.86),44),bazi=((0,.25,1.62),(0,4.0,1.00),47),liuren=((0,.55,2.42),(0,3.95,.62),47),compat=((0,.25,2.28),(0,4.0,1.12),49),western=((0,.55,2.34),(0,3.95,.92),45),vedic=((0,.55,2.32),(0,3.95,.90),45),name=((0,2.74,2.28),(0,3.600,.85),25.5))[sc]
c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.angle=math.radians(CAM[2]);co=bpy.data.objects.new('c',c);S.collection.objects.link(co);co.location=L2W(CAM[0]);co.rotation_euler=(L2W(CAM[1])-L2W(CAM[0])).to_track_quat('-Z','Y').to_euler();S.camera=co
meta=dict(aspect=AS,vfov=CAM[2],eye=CAM[0],at=CAM[1],table=TZ,quads={},crops={})
def key(e,loc=(.75,2.3,3.5),to=None,col=(1,.84,.62),spot=.75):return light('SPOT',L2W(loc),e,col,.10,to=L2W(to or (0,3.72,TZ)),spot=spot,blend=.8)
def wld(o,p):bpy.context.view_layer.update();q=o.matrix_world@Vector(p);x,y=q.x*math.cos(A)-q.y*math.sin(A),q.x*math.sin(A)+q.y*math.cos(A);return [round(v,4) for v in (x,y,q.z)]
def shoot(name,transparent=False,crop=None,exp=.35,n=None):
    if only and only not in name:return
    f=OUT+f'{sc}_{name}.png'
    if os.path.exists(f) and W>=900:return
    S.render.film_transparent=transparent;S.render.use_border=bool(crop);S.render.use_crop_to_border=bool(crop)
    if crop:S.render.border_min_x,S.render.border_min_y,S.render.border_max_x,S.render.border_max_y=crop;meta['crops'][name]=crop
    render(S,f,W,H,n or spp,.035,exposure=exp);print(sc,name,round(time.time()-t0),flush=True)
def crop_of(objs,pad=.02):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    bpy.context.view_layer.update();P=[]
    for o in objs:
        for q in [o]+list(o.children_recursive):
            if q.type in('MESH','CURVE'):P+=[w2c(S,co,q.matrix_world@Vector(b)) for b in q.bound_box]
    return [max(0,min(p.x for p in P)-pad),max(0,min(p.y for p in P)-pad),min(1,max(p.x for p in P)+pad),min(1,max(p.y for p in P)+pad)]
def hold(objs,on):
    """讓場景其餘物件只當遮罩與受光環境：零件單獨輸出時保留光影"""
    ids=set()
    for o in objs:ids|={o}|set(o.children_recursive)
    for o in bpy.data.objects:
        if o.type in('MESH','CURVE'):o.is_holdout=on and o not in ids
def vis(objs,on):
    for o in objs:
        for q in [o]+list(o.children_recursive):q.hide_render=not on
if sc=='ziwei':
    m=items.engraved('zwb','zwboard.png',(.016,.010,.026),(.96,.72,.34),.20,0);BS=1.02;m.set('Coat_Weight',.8)
    def b():
        box(BS+.05,BS+.05,.05,M['black'],(0,0,0),.012);plane(BS,BS,m,(0,0,.0256));shape([rect(BS+.085,BS+.085),rect(BS+.005,BS+.005)],.070,M['gold2'],.010)
    g=track(b);g.location=L2W((0,3.66,TZ+.255));g.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(.47,4,'X')).to_euler()
    for s in (-1,1):
        o=shape([[(-.42,0),(.40,0),(.40,.40),(.34,.40),(-.42,.03)]],.05,M['rose'],.010);o.location=L2W((s*.36,3.68,TZ));o.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Rotation(math.pi/2,4,'X')).to_euler()
    o=box(1.0,.05,.05,M['rose'],(0,0,0),.012);put(o,(0,3.18,TZ+.025))
    a=scan('obj/Amethyst_crystal_196.glb',.30,tweak=None);put(a,(-.70,3.95,TZ),.4);x=scan('obj/Lidded_incense_burner_xian_150.glb',.34,axis='z',tweak=items.lift);put(x,(.70,4.02,TZ))
    h=BS/2;meta['quads']['board']=[wld(g,p) for p in ((-h,-h,.028),(h,-h,.028),(h,h,.028),(-h,h,.028))];meta['smoke']=[.70,4.02,TZ+.34]
    k=key(26,to=(0,3.7,TZ+.1));shoot('dim',exp=.0);k.data.energy=210;light('AREA',L2W((-1.2,3.2,2.6)),16,(.62,.56,1),.5,to=L2W((0,3.7,TZ)));shoot('lit')
if sc=='meihua':
    m=items.engraved('mhb','mhboard.png',(.045,.030,.022),(.96,.72,.36),.32,.7);RR=.50
    def b():items.disc_uv(RR,m,.045);lathe([(RR-.005,.040),(RR+.012,.052),(RR+.032,.048),(RR+.036,.020),(RR+.02,0),(0,0)],M['gold2'],(0,0,0),180)
    g=track(b);put(g,(0,3.52,TZ))
    v=items.meihua();put(v,(-.62,4.02,TZ));v.scale=(.9,.9,.9)
    # 卦架：兩根立柱，六層托槽
    def rk():
        box(.86,.20,.05,M['rose'],(0,0,.025),.014)
        for s in (-1,1):box(.05,.075,.92,M['rose'],(s*.37,0,.50),.012);lathe([(0,.045),(.018,.040),(.030,.020),(.024,0),(0,0)],M['gold2'],(s*.37,0,.96),32)
        for i in range(6):
            for s in (-1,1):box(.05,.06,.016,M['gold2'],(s*.325,-.012,.115+i*.142),.004)
    r=track(rk);put(r,(.14,4.03,TZ));base=[]
    iv=N('ivory');n=iv.noise(9,6);iv.set('Base Color',iv.mix(iv.ramp(n,.3,.7),(.70,.60,.42),(.86,.79,.62)));iv.set('Roughness',.30);iv.set('Subsurface_Weight',.25);iv.set('Subsurface_Radius',(.03,.02,.01));iv.set('Coat_Weight',.4)
    bars={}
    for i in range(6):
        for y in (0,1):
            def br():
                if y:box(.70,.075,.075,iv,(0,0,0),.012)
                else:
                    for s in (-1,1):box(.30,.075,.075,iv,(s*.20,0,0),.012)
            e=track(br);put(e,(.14,4.03-.012,TZ+.163+i*.142));bars[(i,y)]=e
    h=RR;meta['quads']['disc']=[wld(g,p) for p in ((-h,-h,.047),(h,-h,.047),(h,h,.047),(-h,h,.047))];meta['bars']=[wld(bars[(i,1)],(0,-.04,0)) for i in range(6)]
    for e in bars.values():vis([e],False)
    k=key(170,to=(0,3.8,TZ+.3));light('AREA',L2W((-1.2,3.0,2.6)),14,(1,.62,.70),.5,to=L2W((0,3.8,TZ+.2)));shoot('lit')
    for (i,y),e in bars.items():vis([e],True);hold([e],True);shoot(f'bar{i}{y}',True,crop_of([e],.008),n=max(12,spp//2));hold([],False);vis([e],False)
if sc=='liuren':
    e=items.engraved('lre','lr_e.png',(.030,.012,.010),(.96,.70,.32),.20,0);e.set('Coat_Weight',.8);h=items.engraved('lrh','lr_h.png',(.10,.075,.045),(.97,.74,.38),.32,.85);BS=1.0;DR=.345
    def b():
        box(BS+.05,BS+.05,.06,M['black'],(0,0,0),.012);plane(BS,BS,e,(0,0,.0306));shape([rect(BS+.085,BS+.085),rect(BS+.005,BS+.005)],.080,M['gold2'],.010)
        items.disc_uv(DR+.03,M['black'],.034);shape([circ(DR+.040,160),circ(DR+.016,160)],.030,M['gold'],.006,loc=(0,0,.040))
    g=track(b);g.location=L2W((0,3.70,TZ+.262));g.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(.50,4,'X')).to_euler()
    for s in (-1,1):
        o=shape([[(-.42,0),(.40,0),(.40,.40),(.34,.40),(-.42,.03)]],.05,M['rose'],.010);o.location=L2W((s*.36,3.70,TZ));o.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Rotation(math.pi/2,4,'X')).to_euler()
    q=BS/2;meta['quads']['board']=[wld(g,p) for p in ((-q,-q,.031),(q,-q,.031),(q,q,.031),(-q,q,.031))];r=DR+.012;meta['quads']['disc']=[wld(g,p) for p in ((-r,-r,.066),(r,-r,.066),(r,r,.066),(-r,r,.066))]
    # 案前兩階矮几：上階四課、下階三傳
    tiles=[]
    for ri,(y,z,n,w) in enumerate(((2.86,.66,4,.225),(2.62,.44,3,.225))):
        put(box(1.12,.26,z,M['rosev'],(0,0,0),.014),(0,y,z/2));put(box(1.15,.29,.03,M['rose'],(0,0,0),.010),(0,y,z))
        for i in range(n):
            def tl():box(w,.026,.235,M['black'],(0,0,.1175),.010);shape([rect(w-.010,.225),rect(w-.034,.201)],.012,M['gold2'],.004,loc=(0,-.012,.1175),rot=(math.pi/2,0,0))
            t=track(tl);x=((n-1)/2-i)*.262*(1 if ri==0 else -1);t.location=L2W((x,y-.055,z+.018));t.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(-.50,4,'X')).to_euler();k0=w/2-.02;meta['quads'][f't{ri}{i}']=[wld(t,p) for p in ((-k0,-.0165,.02),(k0,-.0165,.02),(k0,-.0165,.215),(-k0,-.0165,.215))];tiles.append((f't{ri}{i}',t))
    vis([t for _,t in tiles],False)
    key(200,to=(0,3.65,TZ+.1));key(60,(-.5,1.2,2.9),(0,2.75,.6),spot=.8);light('AREA',L2W((-1.2,3.0,2.6)),14,(.55,1,.85),.5,to=L2W((0,3.7,TZ)));shoot('lit')
    for nm,t in tiles:vis([t],True);hold([t],True);shoot(nm,True,crop_of([t],.008),n=max(14,spp//2));hold([],False);vis([t],False)
    # 天盤：正上方平視，另存一張可旋轉的圓盤
    def dsk():items.disc_uv(DR,h,.030);lathe([(DR-.004,.024),(DR+.008,.032),(DR+.012,.020),(DR+.012,0),(0,0)],M['gold2'],(0,0,0),180);lathe([(0,.030),(.024,.030),(.027,.044),(.018,.058),(0,.062)],M['gold'],(0,0,0),40)
    d=track(dsk);d.location=(0,0,30);light('AREA',(-.8,1.1,32),60,(1,.86,.66),.9,to=(0,0,30));light('AREA',(1.2,-.9,31.6),16,(.55,.7,1),.8,to=(0,0,30));c2=bpy.data.cameras.new('o');c2.type='ORTHO';c2.ortho_scale=(DR+.012)*2;o2=bpy.data.objects.new('o',c2);S.collection.objects.link(o2);o2.location=(0,0,32.5);S.camera=o2
    if not only or only in 'disc':
        S.render.film_transparent=True;S.render.use_border=False;render(S,OUT+'liuren_disc.png',900 if W>=900 else 330,900 if W>=900 else 330,spp,.03,exposure=.2);print('disc',flush=True)
if sc in('bazi','compat'):
    cs=[(.05,.20,.10),(.52,.46,.33),(.025,.055,.075),(.36,.075,.045)];two=sc=='compat';ps=[]
    def st():
        box(1.36,.40,.06,M['rose'],(0,0,.03),.018);box(1.26,.32,.04,M['black'],(0,0,.075),.010)
        for i in range(4):shape([rect(.245,.245),rect(.215,.215)],.012,M['gold2'],.004,loc=((i-1.5)*.305,0,.098))
    rows=[(3.62 if not two else 3.36,0)]+([(3.98,.45)] if two else [])
    for ri,(y,up) in enumerate(rows):
        s=track(st);put(s,(0,y,TZ+up))
        if up:o=box(1.40,.44,up,M['rosev'],(0,0,0),.012);put(o,(0,y,TZ+up/2))
        for i in range(4):
            j=items.jade('jp%d'%i,cs[i])
            def pl():
                h=.60 if not two else .46;box(.20,.20,h,j,(0,0,h/2+.03),.016,seg=5)
                for z in (0,h+.028):box(.225,.225,.036,M['gold2'],(0,0,z+.018),.008);box(.238,.238,.012,M['gold'],(0,0,z+(.008 if z==0 else .028)),.004)
                lathe([(0,.10),(.006,.095),(.03,.055),(.05,.03),(.07,.012),(.076,0),(0,0)],M['gold2'],(0,0,h+.064),40);shape([rect(.168,h-.05),rect(.156,h-.062)],.004,M['gold'],.001,loc=(0,-.1012,h/2+.03),rot=(math.pi/2,0,0),res=1)
            p=track(pl);put(p,((i-1.5)*.305,y,TZ+up+.096));h=.60 if not two else .46
            meta['quads'][f'p{ri}{i}']=[wld(p,q) for q in ((-.078,-.1015,.06),(.078,-.1015,.06),(.078,-.1015,h),(-.078,-.1015,h))];ps.append(p)
    vis(ps,False);k=key(190,(.5,1.9,3.3),(0,3.7,TZ+.4));light('AREA',L2W((-1.4,2.6,2.2)),14,(.7,.78,1),.5,to=L2W((0,3.7,TZ+.3)));shoot('lit')
    for q,p in enumerate(ps):
        vis([p],True);hold([p],True);shoot(f'p{q//4}{q%4}',True,crop_of([p],.008),n=max(14,spp//2));hold([],False);vis([p],False)
def easelfeet(y=3.70,w=.36,h=.42):
    for s_ in (-1,1):
        o=shape([[(-.42,0),(.40,0),(.40,h-.02),(.34,h-.02),(-.42,.03)]],.05,M['rose'],.010);o.location=L2W((s_*w,y,TZ));o.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Rotation(math.pi/2,4,'X')).to_euler()
def ortho(name,obs,z,half,px,exp=.2,lights=()):
    """正投影、透明底：會轉的盤、會飛的寶石"""
    if only and only not in name:return
    f=OUT+f'{sc}_{name}.png'
    if os.path.exists(f) and W>=900:return
    mine=set(obs)
    for o in obs:mine|=set(o.children_recursive)
    hid=[o for o in bpy.data.objects if o not in mine and not o.hide_render]
    for o in hid:o.hide_render=True
    w0=S.world;w=bpy.data.worlds.new('ow');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(R+'rend/env.exr');t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=3.0
    for l in lights:l()
    c2=bpy.data.cameras.new('o');c2.type='ORTHO';c2.ortho_scale=half*2;o2=bpy.data.objects.new('o',c2);S.collection.objects.link(o2);o2.location=(0,0,z+2.5);S.camera=o2;S.render.film_transparent=True;S.render.use_border=False
    render(S,OUT+f'{sc}_{name}.png',px,px,max(spp,24),.02,exposure=exp);S.camera=co;S.world=w0
    for o in hid:o.hide_render=False
    print(sc,name,round(time.time()-t0),flush=True)
def candle_(p,h,s=1.0):
    b=lathe([(0,0),(.055,0),(.060,.004),(.052,.012),(.030,.018),(.016,.026),(.012,.040),(.019,.050),(.012,.060),(.010,.105),(.020,.118),(.040,.122),(.043,.128),(.040,.130),(.022,.128),(0,.128)],M['brass'],seg=64);put(b,p);b.scale=(s,)*3
    wx=items.C('bwax',lambda:N('bwax',Base_Color=(.78,.66,.46),Roughness=.45,Subsurface_Weight=.6,Subsurface_Radius=(.02,.01,.005)));c_=lathe([(0,0),(.013,0),(.0128,h*.98),(.010,h),(0,h*.985)],wx,seg=32);put(c_,(p[0],p[1],p[2]+.128*s))
    f=items.C('flm2',lambda:N('flm2',Base_Color=(0,0,0),Emission_Color=(1,.55,.18),Emission_Strength=16));q=(p[0],p[1],p[2]+.128*s+h+.004);fl=lathe([(0,0),(.0042,.002),(.0066,.010),(.0052,.022),(.0024,.036),(0,.046)],f,seg=16,ang=3);put(fl,q);fl.visible_shadow=False;light('POINT',L2W((q[0],q[1],q[2]+.03)),1.6,(1,.56,.22),.012)
if sc=='western':
    dm=items.engraved('wxd','wx_dial.png',(.006,.014,.050),(.96,.72,.34),.24,0);dm.set('Coat_Weight',.7);RR=.54
    rm=N('wxr');k=rm.tex(R+'art/wx_ring.png',1,True,uv=True);cl=rm.tex(R+'art/wx_ring_c.png',1,uv=True);n=rm.ramp(rm.noise(9,8),.35,.7,.55,1);dk=rm.add('Mix',data_type='RGBA',blend_type='MULTIPLY');dk.inputs[0].default_value=1;rm.link(cl,dk.inputs[6]);rm.link(n,dk.inputs[7]);rm.set('Base Color',rm.mix(k,dk.outputs[2],(.97,.74,.36)));rm.set('Metallic',k);rm.set('Roughness',rm.fmix(k,.16,.24));rm.set('Coat_Weight',.6);iv=rm.add('Math',operation='SUBTRACT');iv.inputs[0].default_value=1;rm.link(k,iv.inputs[1]);rm.bump(iv.outputs[0],.5,.006)
    def b():
        items.disc_uv(RR,dm,.030,160);lathe([(RR-.004,.030),(RR+.004,.052),(RR+.020,.062),(RR+.040,.056),(RR+.050,.036),(RR+.046,0),(RR+.02,-.03),(0,-.03)],M['gold2'],(0,0,0),200)
        for i in range(24):
            a=i*math.pi/12;lathe([(0,.010),(.005,.008),(.008,0),(0,0)],M['gold'],(math.cos(a)*(RR+.026),math.sin(a)*(RR+.026),.058),12)
    g=track(b);g.location=L2W((0,3.70,TZ+.330));g.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(.64,4,'X')).to_euler();easelfeet(3.74,.30,.46);put(box(.86,.05,.05,M['rose'],(0,0,0),.012),(0,3.20,TZ+.025))
    ar=scan('obj/Armillary_sphere_1771__308.glb',.66,axis='z');put(ar,(-.72,4.26,TZ),.3);gl=scan('obj2/Celestial_globe_97.glb',.36,axis='z');put(gl,(.80,4.12,TZ),.4)
    tl=scan('obj2/Vintage_Sextant_15.glb',.24);put(tl,(.66,3.42,TZ),.7);candle_((-.72,3.46,TZ),.20,1.2)
    h=RR;meta['quads']['board']=[wld(g,p) for p in ((-h,-h,.032),(h,-h,.032),(h,h,.032),(-h,h,.032))];meta['quads']['disc']=[wld(g,p) for p in ((-h,-h,.040),(h,-h,.040),(h,h,.040),(-h,h,.040))]
    k_=key(200,(.7,2.0,3.5),to=(0,3.72,TZ+.2));light('AREA',L2W((-1.3,3.2,2.6)),16,(.50,.62,1),.5,to=L2W((0,3.7,TZ+.1)));shoot('lit')
    # 黃道環：另存一張可旋轉的圖（正投影）
    def dk_():
        vs=[];fs=[];uv=[];nn=200;r0,r1=RR*.735,RR*.996
        for i in range(nn):
            a=2*math.pi*i/nn
            for r in (r0,r1):vs.append((math.cos(a)*r,math.sin(a)*r,0));uv.append((.5+math.cos(a)*r/RR/2,.5+math.sin(a)*r/RR/2))
        for i in range(nn):j=(i+1)%nn;fs.append((i*2,i*2+1,j*2+1,j*2))
        me=bpy.data.meshes.new('zr');me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
        for l in me.loops:ul.data[l.index].uv=uv[l.vertex_index]
        obj('zr',me,rm);lathe([(r0-.006,-.010),(r0-.007,.004),(r0-.001,.010),(r0+.006,.002)],M['gold'],seg=200);lathe([(r1-.006,.002),(r1+.0005,.007),(r1+.001,-.01)],M['gold'],seg=200)
    d=track(dk_);d.location=(0,0,30);ortho('disc',[d],30,RR,1100,.25,[lambda:light('AREA',(-.8,1.1,31.9),46,(1,.86,.66),.9,to=(0,0,30)),lambda:light('AREA',(1.2,-.9,31.6),16,(.55,.7,1),.8,to=(0,0,30))]);d.location=(0,0,-90)
    # 十顆行星：石與金屬的小球，排成一張
    PM=[((1,.62,.16),1,.22),((.84,.85,.88),.0,.35),((.62,.60,.58),1,.30),((.86,.62,.42),1,.28),((.62,.10,.04),.0,.42),((.70,.46,.28),.0,.30),((.62,.52,.32),1,.34),((.22,.62,.70),.0,.18),((.05,.14,.55),.0,.16),((.24,.18,.20),.0,.38)]
    def pl():
        for i,(c_,me_,ro) in enumerate(PM):
            m=N('pn%d'%i);nz=m.ramp(m.noise(28 if i in(1,4,9) else 14,8),.32,.70);m.set('Base Color',m.mix(nz,tuple(x*.42 for x in c_),tuple(min(1,x*1.25) for x in c_)));m.set('Metallic',me_);m.set('Roughness',ro);m.set('Coat_Weight',.5);m.set('Coat_Roughness',.08);m.bump(m.noise(40,6),.18,.0016)
            if i==5:
                w=m.add('TexWave',wave_type='BANDS',bands_direction='Y');w.inputs['Scale'].default_value=34;w.inputs['Distortion'].default_value=5;tc=m.add('TexCoord');m.link(tc.outputs['Object'],w.inputs[0]);m.set('Base Color',m.mix(w.outputs[1],(.42,.20,.10),(.92,.74,.52)))
            x=(i%4-1.5)*.1;y=(1.0-i//4)*.1+.05*0
            bb=bmesh.new();bmesh.ops.create_uvsphere(bb,u_segments=64,v_segments=32,radius=.034);me=bpy.data.meshes.new('pl');bb.to_mesh(me);bb.free();o=smooth(obj('pl',me,m),3);o.location=(x,y,0)
            if i==6:o2=lathe([(.040,-.0006),(.056,-.0006),(.056,.0006),(.040,.0006)],M['gold2'],seg=96);o2.location=(x,y,0);o2.rotation_euler=(1.05,.35,0)
            if i==0:
                for q in range(16):
                    a=q*math.pi/8;L_=.047 if q%2 else .052;t=tube([(x+math.cos(a)*.036,y+math.sin(a)*.036,0),(x+math.cos(a)*L_,y+math.sin(a)*L_,0)],.0022,M['gold'],radii=[1,.25],poly=True)
    d=track(pl);d.location=(0,0,50);ortho('orbs',[d],50,.2,640,.3,[lambda:light('AREA',(-.5,.7,50.9),7,(1,.88,.70),.4,to=(0,0,50)),lambda:light('AREA',(.8,-.4,50.5),2.2,(.5,.66,1),.4,to=(0,0,50))])
if sc=='vedic':
    vm=N('vdb');k=vm.tex(R+'art/vd_board.png',1,True,uv=True);cl=vm.tex(R+'art/vd_board_c.png',1,uv=True);cu=vm.ramp(vm.noise(5,8),.3,.7,.55,1.1);dk=vm.add('Mix',data_type='RGBA',blend_type='MULTIPLY');dk.inputs[0].default_value=1;vm.link(cl,dk.inputs[6]);vm.link(cu,dk.inputs[7]);sp_=vm.add('SeparateColor');vm.link(cl,sp_.inputs[0]);cop=vm.ramp(sp_.outputs[0],.20,.34);vm.set('Base Color',vm.mix(k,dk.outputs[2],(.97,.72,.32)));mt=vm.add('Math',operation='MAXIMUM');vm.link(k,mt.inputs[0]);vm.link(cop,mt.inputs[1]);vm.set('Metallic',mt.outputs[0]);vm.set('Roughness',vm.fmix(mt.outputs[0],.20,.30));vm.set('Coat_Weight',.35);iv=vm.add('Math',operation='SUBTRACT');iv.inputs[0].default_value=1;vm.link(k,iv.inputs[1]);vm.bump(iv.outputs[0],.6,.007);BS=1.0
    def b():
        box(BS+.04,BS+.04,.05,M['rose'],(0,0,0),.014);plane(BS,BS,vm,(0,0,.0256));shape([rect(BS+.075,BS+.075),rect(BS+.002,BS+.002)],.066,M['gold2'],.012)
    g=track(b);g.location=L2W((0,3.70,TZ+.290));g.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(.60,4,'X')).to_euler();easelfeet(3.74,.36,.46);put(box(1.0,.05,.05,M['rose'],(0,0,0),.012),(0,3.18,TZ+.025))
    # 銅油燈、白海螺、蓮花、香
    def diya():
        lathe([(0,.0),(.050,.0),(.054,.004),(.030,.012),(.014,.020),(.012,.050),(.022,.058),(.052,.070),(.066,.088),(.068,.094),(.062,.092),(.048,.076),(0,.070)],M['brass'],seg=64);oil=items.C('oil',lambda:N('oil',Base_Color=(.35,.20,.03),Roughness=.02,Transmission_Weight=.5,Coat_Weight=1));lathe([(0,.084),(.058,.084)],oil,seg=48)
        fm=items.C('flm3',lambda:N('flm3',Base_Color=(0,0,0),Emission_Color=(1,.55,.18),Emission_Strength=16))
        for a in range(5):
            t=a*2*math.pi/5+math.pi/2;x,y=math.cos(t)*.062,math.sin(t)*.062;o=lathe([(0,0),(.0045,.002),(.0070,.010),(.0052,.022),(.0024,.034),(0,.042)],fm,seg=14,ang=3);o.location=(x,y,.094);o.visible_shadow=False
    dy=track(diya);meta['flames']=[]
    for x,y,s_ in ((-.70,3.42,1.15),(.70,3.42,1.15),(-.66,4.18,1.5),(.66,4.18,1.5)):q=dup(dy);put(q,(x,y,TZ));q.scale=(s_,)*3;light('POINT',L2W((x,y,TZ+.14*s_)),1.9,(1,.56,.22),.03);meta['flames'].append([x,y,TZ+.112*s_])
    dy.location=(0,0,-95);cn=scan('obj2/Conch_Shell_539.glb',.20,rot=(math.pi/2,0,0),decimate=.3);put(cn,(.66,3.10,TZ),.5)
    sm=items.C('msm',lambda:N('msm'))
    # 前方黃銅小盤：九曜寶石未入宮前的座位
    st=[]
    def tray():
        box(1.02,.15,.022,M['black'],(0,0,.011),.010);shape([rect(1.03,.16),rect(1.005,.135)],.030,M['gold2'],.004,loc=(0,0,.014))
        for i in range(9):lathe([(.034,.022),(.046,.022),(.047,.030),(.041,.033),(.034,.026),(.020,.0225),(0,.0225)],M['gold'],((i-4)*.110,0,0),40)
    tr=track(tray);put(tr,(0,2.96,TZ));meta['seats']=[wld(tr,((i-4)*.110,0,.050)) for i in range(9)]
    h=BS/2;meta['quads']['board']=[wld(g,p) for p in ((-h,-h,.030),(h,-h,.030),(h,h,.030),(-h,h,.030))]
    k_=key(210,(.7,2.0,3.5),to=(0,3.62,TZ+.2));light('AREA',L2W((-1.3,3.2,2.6)),14,(.62,.55,1),.5,to=L2W((0,3.7,TZ+.1)));shoot('lit')
    # 九曜寶石：刻面切割，排成一張
    def gem_(kind,col,x,y,i):
        r=.040
        if kind=='pearl' or kind=='cab':
            bb=bmesh.new();bmesh.ops.create_uvsphere(bb,u_segments=64,v_segments=32,radius=r);me=bpy.data.meshes.new('gm');bb.to_mesh(me);bb.free();m=N('gm%d'%i,Base_Color=col,Roughness=.12 if kind=='pearl' else .10,Coat_Weight=1,Subsurface_Weight=.35 if kind=='pearl' else .15,Subsurface_Radius=(.02,.01,.008))
            if kind=='pearl':m.set('Sheen_Weight',.4);m.set('Sheen_Tint',(1,.8,.9))
            if i==8:
                gr=m.add('TexGradient',gradient_type='SPHERICAL');tc=m.add('TexCoord');mp=m.add('Mapping');mp.inputs['Scale'].default_value=(150,17,17);m.link(tc.outputs['Object'],mp.inputs[0]);m.link(mp.outputs[0],gr.inputs[0]);m.set('Base Color',m.mix(gr.outputs[1],col,(1,.96,.72)));m.set('Emission_Color',(1,.95,.7));m.set('Emission_Strength',m.ramp(gr.outputs[1],0,1,0,.5))
            o=smooth(obj('gm',me,m),3);o.scale=(1,1,.8);o.location=(x,y,0);return
        # 圓形明亮式：桌面、冠部、腰、亭部
        n=16;L_=[(.022,.020),(.034,.012),(.0415,.0015),(.0415,-.0015),(.021,-.018),(0,-.032)];vs=[];fs=[]
        for li,(rr,z) in enumerate(L_[:-1]):
            for k2 in range(n):a=(k2+.5*(li%2))*2*math.pi/n;vs.append((math.cos(a)*rr,math.sin(a)*rr*(.86 if i in(0,3,4) else 1),z))
        fs.append(list(range(n)));vs.append((0,0,L_[-1][1]));tip=len(vs)-1
        for li in range(4):
            for k2 in range(n):
                a,b2,c_,d_=li*n+k2,li*n+(k2+1)%n,(li+1)*n+k2,(li+1)*n+(k2+1)%n
                if li%2==0:fs+=[(a,c_,b2),(b2,c_,d_)]
                else:fs+=[(a,c_,d_),(a,d_,b2)]
        for k2 in range(n):fs.append((4*n+k2,tip,4*n+(k2+1)%n))
        me=bpy.data.meshes.new('gm');me.from_pydata(vs,[],fs);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();m=N('gm%d'%i,Base_Color=col,Roughness=.0,Transmission_Weight=1,IOR=2.3 if i==5 else 1.77);o=obj('gm',me,m);o.location=(x,y,0);o.rotation_euler=(.10,-.08,.2*i)
    GM=[('cut',(.90,.015,.05)),('pearl',(.88,.86,.82)),('cab',(.78,.075,.03)),('cut',(.02,.62,.22)),('cut',(1,.70,.10)),('cut',(.96,.98,1)),('cut',(.03,.10,.75)),('cut',(.78,.24,.03)),('cab',(.38,.40,.10))]
    def gs():
        for i,(kd,c_) in enumerate(GM):gem_(kd,c_,(i%3-1)*.1,(1-i//3)*.1,i);lathe([(.0415,-.004),(.0462,-.004),(.0475,.0),(.0455,.0035),(.0415,.002)],M['gold'],((i%3-1)*.1,(1-i//3)*.1,0),64)
        W_=N('gmb',Base_Color=(0,0,0),Emission_Color=(1,.9,.75),Emission_Strength=1)
    d=track(gs);d.location=(0,0,50);ortho('gems',[d],50,.15,600,.35,[lambda:light('AREA',(-.5,.6,50.8),6,(1,.92,.8),.22,to=(0,0,50)),lambda:light('AREA',(.5,.3,50.7),4,(1,1,1),.12,to=(0,0,50)),lambda:light('AREA',(.2,-.7,50.6),3,(.6,.75,1),.3,to=(0,0,50)),lambda:light('AREA',(0,0,49.4),1.5,(1,.95,.9),.4,to=(0,0,50))])
if sc=='name':
    bpy.context.view_layer.update();TT=max((q.matrix_world@v.co).z for q in T.children_recursive if q.type=='MESH' for v in q.data.vertices);print('tabletop',TT-TZ,flush=True);TZ=TT-.008
    for o in list(bpy.data.objects):
        if o.name.startswith('plq'):pass
    fl=N('felt');fl.set('Base Color',fl.mix(fl.ramp(fl.noise(60,6),.3,.7),(.010,.018,.030),(.022,.036,.056)));fl.set('Roughness',.95);fl.set('Sheen_Weight',.5);fl.bump(fl.noise(700,3),.4,.0012);put(box(1.02,.62,.006,fl,(0,0,0),.002),(0,3.58,TZ+.013))
    pp=N('xuan');fb=pp.noise(26,9);sp2=pp.noise(140,4);pp.set('Base Color',pp.mix(pp.ramp(fb,.3,.72),(.70,.62,.47),(.86,.80,.66)));pp.set('Roughness',.92);pp.set('Subsurface_Weight',.1);pp.bump(sp2,.22,.0010)
    PW,PH=.70,.36;gd=N('pgold');gk=gd.ramp(gd.noise(46,5),.50,.62);gd.set('Base Color',gd.mix(gk,(.20,.030,.022),(.86,.56,.22)));gd.set('Metallic',gk);gd.set('Roughness',gd.fmix(gk,.7,.3));n=40;vs=[];fs=[]
    put(plane(PW+.07,PH+.05,gd,sub=1),(0,3.55,TZ+.0168));
    q=plane(PW,PH,pp,sub=30)
    for v in q.data.vertices:v.co.z=.0006+.0022*math.sin(v.co.x*9+1)*math.sin(v.co.y*13+2)*.5+.0012
    smooth(q,3);put(q,(0,3.55,TZ+.0172));meta['quads']['paper']=[wld(q,p) for p in ((-PW/2,-PH/2,.0016),(PW/2,-PH/2,.0016),(PW/2,PH/2,.0016),(-PW/2,PH/2,.0016))]
    # 玉鎮尺一對、硯、墨、筆山、印
    j=items.jade('zc',(.30,.46,.34))
    for s_ in (-1,1):put(box(.030,.30,.016,j,(0,0,0),.005),(s_*.385,3.55,TZ+.0248),s_*.02)
    ink=items.C('inkst',lambda:pbr('inkst','slab_tiles',2,(.10,.10,.12),(.4,.18),.1,.002))
    def dz():
        box(.13,.18,.026,ink,(0,0,.013),.010);shape([rect(.126,.176),circ(.044,64,0,-.022)],.010,ink,.004,loc=(0,0,.029));lathe([(0,0),(.043,0)],items.C('inkw',lambda:N('inkw',Base_Color=(.002,.002,.003),Roughness=.02,Coat_Weight=1)),(0,-.022,.030),64)
    put(track(dz),(-.34,3.84,TZ+.006),.18)
    bw=scan('obj/Blue_And_White_Porcelain__27.glb',.26,axis='z');put(bw,(.36,4.03,TZ),.5)
    red=N('shoushan');nz=red.noise(22,8);red.set('Base Color',red.mix(red.ramp(nz,.3,.72),(.30,.045,.030),(.72,.34,.22)));red.set('Roughness',.14);red.set('Coat_Weight',.7);red.set('Subsurface_Weight',.3);red.set('Subsurface_Radius',(.03,.01,.006))
    put(box(.046,.046,.105,red,(0,0,.0525),.006),(.42,3.81,TZ+.006),.35);por=N('por',Base_Color=(.80,.83,.86),Roughness=.08,Coat_Weight=1);cin=N('cin',Base_Color=(.62,.022,.012),Roughness=.55);put(lathe([(0,.0),(.040,.0),(.046,.006),(.047,.022),(.043,.024),(.041,.018),(0,.017)],por,seg=80),(.29,3.845,TZ+.006));put(lathe([(0,.0225),(.030,.0215),(.040,.018)],cin,seg=48),(.29,3.845,TZ+.006))
    v_=items.meihua() if False else None
    candle_((-.47,4.02,TZ),.10,1.0)
    key(95,(-.55,2.9,3.2),to=(0,3.58,TZ),col=(1,.86,.66),spot=.60);light('AREA',L2W((.9,4.6,2.6)),13,(.52,.66,1),.5,to=L2W((0,3.6,TZ)));shoot('lit')
    # 毛筆：竹管、牛角斗、飽墨的筆毫；筆尖在紙心
    bam=pbr('bmb','rosewood_veneer1',6,(1.5,1.05,.55),(.4,.25),.15,.001,.3);hair=N('hair');hair.set('Base Color',hair.mix(hair.ramp(hair.noise(200,3),.3,.7),(.010,.008,.007),(.05,.035,.022)));hair.set('Roughness',.35);hair.set('Coat_Weight',.5);hair.bump(hair.noise(420,2),.5,.0008);horn=lacquer('horn',(.05,.028,.018),.18,.9)
    BRS=1.3
    def bru():
        lathe([(0,0),(.0016,.004),(.0052,.016),(.0088,.030),(.0092,.040),(.0078,.050),(0,.050)],hair,seg=48,ang=3);lathe([(.0078,.046),(.0096,.049),(.0102,.060),(.0088,.070),(.0070,.074),(0,.074)],horn,seg=48);lathe([(0,.070),(.0068,.071),(.0066,.150),(.0070,.152),(.0066,.154),(.0063,.262),(.0070,.268),(.0040,.274),(0,.274)],bam,seg=32);tube([(0,0,.274),(.004,0,.286),(0,0,.294),(-.004,0,.286),(0,0,.274)],.0008,items.silkred(),res=2)
    br_=track(bru);br_.scale=(BRS,)*3;tip=(0,3.55,TZ+.0195);br_.location=L2W(tip);br_.rotation_euler=(Matrix.Rotation(-A,4,'Z')@Matrix.Rotation(.42,4,'Y')@Matrix.Rotation(.30,4,'X')).to_euler();meta['tip']=list(tip);hold([br_],True);shoot('brush',True,crop_of([br_],.01),n=max(20,spp));hold([],False)
json.dump(meta,open(OUT+f'{sc}.json','w'))
