# 命館大門外：月夜、瓦簷、宮燈、獅首門環。門在 y=0 平面，鏡頭在 -y
import sys;sys.path.insert(0,'/home/claude/assets3d')
from kit import *;import room
M=room.M
GW,GH=1.12,3.05  # 單扇門寬、高
def door_mat():
    m=pbr('doorred','black_painted_planks',(1.1,1.1,1.1),None,(.55,.12),.35,.004,.35)
    n=m.noise(5,8);m.set('Base Color',m.mix(m.ramp(n,.35,.72,0,.55),(.23,.014,.010),(.085,.006,.005)));return m
def leaf(side):
    """單扇門：原點在門軸（外側邊），門板往內側延伸；side=-1 左扇、+1 右扇"""
    s=-side;cx=s*GW/2
    box(GW-.012,.09,GH,M['doorred'],(cx,0,GH/2+.02),.012)
    for z in (.30,1.28,2.10,2.86):box(GW-.03,.02,.10,M['doorred'],(cx,-.052,z),.006)
    # 門釘五路
    for r in range(5):
        for c in range(4):
            x=s*(.16+c*(GW-.32)/3);z=[.62,.96,1.72-.10,2.40,2.66][r]
            lathe([(0,.050),(.018,.046),(.036,.030),(.046,.008),(.050,0),(0,0)],M['gold2'],(x,-.046,z),28).rotation_euler=(math.pi/2,0,0)
    k=dup(M['_knock'],(s*(GW-.235),-.045,1.36),(0,0,0),1);return k
def roof(y0,z0,W,D,H,rows=None):
    """單坡瓦頂：板瓦底＋筒瓦（真的一片一片）＋瓦當；屋面帶舉折曲線、簷角起翹"""
    pitch=.215;n=int(W/pitch);seg=9
    tile=pbr('tile','grey_roof_tiles_02',1.0,(.36,.42,.46),(.6,.2),.3,.004,.15);M['tile']=tile
    def surf(x,u): # u 0=簷口 1=屋脊
        e=(abs(x)/(W/2))**3.2;return Vector((x*(1+.02*(1-u)),y0-D*(1-u)-.10*e*(1-u),z0+H*(u**1.45)+.34*e*(1-u)**1.6))
    vs=[];fs=[];nx,nu=96,16
    for j in range(nu+1):
        for i in range(nx+1):vs.append(surf((i/nx-.5)*W,j/nu)[:])
    for j in range(nu):
        for i in range(nx):a=j*(nx+1)+i;fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new('rf');me.from_pydata(vs,[],fs);o=smooth(obj('rf',me,tile),3);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.05
    # 筒瓦母件
    def half(r0,r1,L):
        v=[];f=[];m=10
        for k,(y,r) in enumerate(((0,r0),(L,r1))):
            for i in range(m+1):a=math.pi*i/m;v.append((math.cos(a)*r,y,math.sin(a)*r))
        for i in range(m):f.append((i,i+1,i+m+2,i+m+1))
        mm=bpy.data.meshes.new('tt');mm.from_pydata(v,[],f);ob=smooth(obj('tt',mm,tile),3);z=ob.modifiers.new('s','SOLIDIFY');z.thickness=.012;return ob
    base=half(.066,.056,.40);base.location=(0,0,-90);wd=lathe([(0,.022),(.026,.020),(.032,.012),(.050,.012),(.058,.022),(.070,.022),(.072,.0),(0,0)],tile,(0,0,-90),32)
    R_=int(D*1.25/.33)
    for i in range(n+1):
        x=(i/n-.5)*(W-.06)
        for k in range(R_):
            a=surf(x,k/R_);b=surf(x,min(1,(k+1.18)/R_));d=b-a;c=base.copy();link(c);c.location=a+Vector((0,0,.028));c.rotation_euler=d.to_track_quat('Y','Z').to_euler();c.scale=(1,d.length/.40,1)
        a=surf(x,0);c=wd.copy();link(c);c.location=a+Vector((0,-.004,.045));c.rotation_euler=(math.pi/2,0,0)
        if i<n: # 滴水
            x2=x+pitch*.5*(W-.06)/(W);a=surf(x2,0);t=shape([[(-.085,.035),(.085,.035),(.075,-.02),(.03,-.055),(0,-.085),(-.03,-.055),(-.075,-.02)]],.014,tile,.004,res=1);t.location=a+Vector((0,-.004,.01));t.rotation_euler=(math.pi/2,0,0)
    # 簷下：椽頭、連簷、斗栱
    for i in range(int(W/.17)):
        x=-W/2+.12+i*.17
        if x>W/2-.1:break
        a=surf(x,.0);b=surf(x,.62);d=b-a;c=box(.066,d.length,.066,M['dgA'],(a+b)/2+Vector((0,.05,-.075)),.006);c.rotation_euler=d.to_track_quat('Y','Z').to_euler();e=box(.070,.006,.070,M['gold2'],a+Vector((0,.045,-.078)),.002)
    # 正脊
    zr=z0+H;box(W-.5,.20,.30,tile,(0,y0+.02,zr+.14),.02);tube([(-W/2+.2,y0+.02,zr+.33),(0,y0+.02,zr+.31),(W/2-.2,y0+.02,zr+.33)],.065,tile)
    for s in (-1,1):
        tube([(s*(W/2-.35),y0+.02,zr+.15),(s*(W/2-.12),y0+.02,zr+.32),(s*(W/2-.02),y0+.02,zr+.62),(s*(W/2-.20),y0+.02,zr+.80)],.075,tile,radii=[1.3,1.1,.8,.35])
def build(open_=0.0,doors=True,lit=True,walls=True,own=True,sky=True):
    S=bpy.context.scene
    if own:room.mats()
    M['dgA']=lacquer('dgA',(.015,.09,.075),.4,.2);M['dgB']=lacquer('dgB',(.02,.05,.13),.4,.2);M['doorred']=door_mat()
    def dk(m):
        t=m.node_tree;b=t.nodes.get('Principled BSDF')
        if b:
            for l in list(b.inputs['Roughness'].links):t.links.remove(l)
            b.inputs['Roughness'].default_value=.30
    kn=scan('obj/Lion_door_knocker_97.glb',.40,axis='z',center='mid',tweak=dk);bpy.context.view_layer.update()
    M['_knock']=kn;kn.location=(0,0,-55)
    st=pbr('courty','stone_tiles_02',.55,(.36,.38,.44),(.34,.02),.45,.012,.3);M['courty']=st
    wall=pbr('wallr','plastered_wall_04',.45,(.50,.075,.050),(.7,.25),.6,.012);M['wallr']=wall
    W=9.2
    plane(26,18,st,(0,-9,0),(0,0,0));
    # 臺基與踏步
    for i in range(3):box(4.2+i*.0+.7*(2-i)*.0,.40,.15,M['stone'],(0,-1.05-.36*(2-i)-.0,.075+i*.15-.0),.02)
    box(W+.6,1.0,.45,M['stone'],(0,-.36,.225),.02);zf=.45
    # 牆、門框
    box(W if walls else 3.4,.10,1.75,M['rosev'],(0,.12,zf+3.30+.875),.01)
    for s in (-1,1):
        box(.34,.30,3.6,M['rosev'],(s*1.50,.10,zf+1.8),.01)
        if walls:box((W-3.1)/2,.40,3.9,wall,(s*(1.55+(W-3.1)/4),.16,zf+1.95),.01);box((W-3.1)/2+.02,.46,.55,M['stone'],(s*(1.55+(W-3.1)/4),.16,zf+.275),.02)
        lathe([(0,0),(.27,0),(.29,.04),(.27,.10),(.28,.16),(.23,.23),(0,.23)],M['stone'],(s*1.62,-.42,zf),48);lathe([(.165,.22),(.17,1.2),(.158,3.95),(0,3.95)],M['red'],(s*1.62,-.42,zf),64)
        lathe([(0,0),(.27,0),(.29,.04),(.27,.10),(.28,.16),(.23,.23),(0,.23)],M['stone'],(s*3.75,-.42,zf),48);lathe([(.165,.22),(.17,1.2),(.158,3.95),(0,3.95)],M['red'],(s*3.75,-.42,zf),64)
        box(.20,.30,GH+.35,M['rosev'],(s*(GW+.12),.05,zf+(GH+.35)/2),.012);box(.03,.02,GH+.1,M['gold2'],(s*(GW+.205),-.105,zf+(GH+.1)/2),.004)
    box(3.0,.30,.22,M['rosev'],(0,.05,zf+GH+.15),.014);box(2.5,.34,.16,M['rosev'],(0,.05,zf+.02),.014)
    for x in (-.78,-.26,.26,.78): # 門簪
        lathe([(0,.11),(.05,.10),(.075,.08),(.085,.05),(.085,0),(0,0)],M['gold2'],(x,-.10,zf+GH+.16),6,ang=.3).rotation_euler=(math.pi/2,0,0)
    # 額枋彩畫、斗栱
    for x,L in ((0,3.0),(-2.68,1.9),(2.68,1.9)):
        box(L,.26,.40,M['red'],(x,-.42,zf+3.72),.012);plane(L-.02,.36,M['beam'],(x,-.553,zf+3.72),(1.5708,0,0))
    box(W-1.2,.44,.09,M['rose'],(0,-.42,zf+3.97),.012)
    for i in range(9):room.dougong(-.47,zf+4.02,-3.75+i*7.5/8,1.05)
    p=room.plaque('gate');p.location=(0,-.70,zf+3.55);p.rotation_euler=(.20,0,0);p.scale=(1.32,1.32,1.32)
    roof(.35,zf+4.50,W+1.2,1.85,1.35)
    # 門扇
    if doors:
        for sd in (-1,1):
            g=track(leaf,sd);g.location=(sd*GW,.0,zf);g.rotation_euler=(0,0,-sd*open_);M['leaf%d'%sd]=g
    # 宮燈
    LN=scan('chinese_chandelier/chinese_chandelier.gltf',.92,tweak=room.lantern_mat);LN.location=(0,0,-70)
    for s in (-1,1):
        for x in ((1.62,)):
            dup(LN,(s*x,-1.02,zf+3.05),(0,0,.26));box(.012,.012,1.2,M['gold2'],(s*x,-1.02,zf+3.7),.002)
            light('POINT',(s*x,-1.02,zf+2.22),75,(1,.50,.20),.14);light('POINT',(s*x,-1.30,zf+3.50),20,(1,.52,.24),.12)
    # 石獸
    g=scan('siu/monster_u.glb',1.25,axis='z',decimate=.5);g.location=(-2.72,-1.35,.0);box(.72,.62,.28,M['stone'],(-2.72,-1.35,.14),.02);g.location.z=.28;g.rotation_euler=(0,0,.25)
    h=dup(g,(2.72,-1.35,.28),(0,0,-.25));box(.72,.62,.28,M['stone'],(2.72,-1.35,.14),.02)
    # 兩側竹
    for s in (-1,1):
        lf=N('lf%d'%s,Base_Color=(.035,.085,.030),Roughness=.45,Subsurface_Weight=.0);
        for i in range(3):
            b=track(room.bamboo,40+i+s*7,-1.6-i*.55,1.9,5.6,4,None,lf);b.location=(s*(4.3+i*.25),0,0)
    # 庭院圍牆（從門內往外看見的）
    if not walls:
        yw=-10.5;ww=pbr('cw','plastered_wall_04',.5,(.52,.56,.64),(.7,.25),.5,.012);box(16,.30,2.3,ww,(0,yw,1.15),.02);tl=pbr('ct','grey_roof_tiles_02',1,(.36,.42,.46),(.6,.2),.3,.004)
        for s in (-1,1):box(16,.34,.05,tl,(0,yw+s*.13,2.40),.01,(s*.5,0,0))
        for i in range(74):tube([(-7.9+i*.215,yw+.36,2.30),(-7.9+i*.215,yw,2.47)],.05,tl,res=3)
        lf=N('lfy',Base_Color=(.05,.12,.05),Roughness=.45)
        for i in range(5):b=track(room.bamboo,90+i,yw+.9+(i%2)*.5,2.2,4.6,4,None,lf);b.location=((-3.4,-1.9,2.1,3.3,4.6)[i],0,0)
        light('SPOT',(4.5,-3.5,8.5),1500,(.42,.58,1),.05,to=(-.6,yw,.8),spot=1.1,blend=.5)
    # 月光（右上後方）與天光
    light('SUN',(5,-7,14),1.15,(.40,.57,1),.02,to=(0,0,1.5))
    light('AREA',(0,-10,8),90,(.32,.45,1),6,to=(0,0,1))
    if not sky:return
    room.night(S)
def cam(S,w,h,vf=44,loc=(0,-12.2,1.25),to=(0,0,3.55)):
    c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.angle=math.radians(vf);o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.camera=o;return o
if __name__=='__main__':
    import time;S=reset();t=time.time();build();cam(S,412,740);S.render.film_transparent=True;render(S,'/tmp/th/g1.png',412,740,32,.05,exposure=.7);print('gate total',round(time.time()-t))
