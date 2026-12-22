# 儀式底圖與零件。用法：rites.py <場景> <寬> <spp> [只算某層]
import sys,time,json,os;sys.path.insert(0,'/home/claude/assets3d')
from kit import *;import room,items
sc,W,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);only=sys.argv[4] if len(sys.argv)>4 else '';AS=.62;H=round(W/AS)
OUT=R+'rite/'+('' if W>=900 else 'pv_');M=room.M;S=reset();t0=time.time();import kit;kit.PERSIST=True
BK={'ziwei':6,'meihua':14,'bazi':7,'compat':5,'liuren':15}[sc]
room.build({},spots=False,only=[(BK-1)%16,BK,(BK+1)%16])
A=BK*math.pi/8
def L2W(p):x,y,z=p;return Vector((x*math.cos(A)+y*math.sin(A),-x*math.sin(A)+y*math.cos(A),z))
def put(o,loc,rz=0):o.location=L2W(loc);o.rotation_euler=(0,0,-A+rz)
# 坐在案前：案面放大，鏡頭略俯
for o in list(bpy.data.objects):
    if o.name.startswith('scan_i') and o.location.length>3.5 and (o.location-L2W((0,4.1,0))).length<.4:o.location=(0,0,-99)
T=scan('chinese_console_table/chinese_console_table.gltf',1) if False else scan('chinese_tea_table/chinese_tea_table.gltf',1)
T.scale=(1.75,1.35,1.41);put(T,(0,3.72,0))
TZ=.593*1.41
CAM=dict(ziwei=((0,.70,2.30),(0,3.95,.84),44),meihua=((0,.50,1.98),(0,3.95,.86),44),bazi=((0,.25,1.62),(0,4.0,1.00),47),liuren=((0,.55,2.42),(0,3.95,.62),47),compat=((0,.25,2.28),(0,4.0,1.12),49))[sc]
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
json.dump(meta,open(OUT+f'{sc}.json','w'))
