# 席上的紙、筆、茶、印：表單與結果頁用的實物（Blender Cycles）
# 用法：python3 desk.py <paper|tile|brush|pen|tea|seal|plaque> <輸出.png>
# 1 單位＝100 CSS px；一律正上方往下看、左上方宮燈打光，疊在網頁上才會是同一張桌子
import sys,math,random
sys.path.insert(0,__file__.rsplit('/',1)[0])
import bpy
from kit import *
P=R+'dl/Paper001/Paper001_2K-JPG_';CR=R+'dl/Paper003/Paper003_2K-JPG_'
SUN=(-.52,.60,1.0)                                  # 光從左上方來
def scene(w,h,px,cx=0,cy=0,catch=True,sun=3.0,fill=.62,size=.34):
    S=reset();cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(w,h);o=bpy.data.objects.new('c',cam);link(o);o.location=(cx,cy,12);S.camera=o
    S.render.film_transparent=True;W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;bg=W.node_tree.nodes['Background'];bg.inputs[0].default_value=(.62,.70,1,1);bg.inputs[1].default_value=fill
    L=light('SUN',(0,0,8),sun,(1,.86,.66),size,to=(-SUN[0]*8,-SUN[1]*8,8-SUN[2]*8))
    if catch:
        f=plane(40,40,N('floor',Base_Color=(.2,.1,.06),Roughness=.6));f.is_shadow_catcher=True
    return S,round(w*px),round(h*px)
def shoot(S,out,w,h,spp=160):
    render(S,out,w,h,spp,.012,6);
def shoot_std(S,out,w,h,spp=160,exposure=0):
    S.render.image_settings.color_mode='RGBA'
    C=S.cycles;S.render.engine='CYCLES';C.device='CPU';C.samples=spp;C.use_adaptive_sampling=True;C.adaptive_threshold=.012;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=6;C.transmission_bounces=8;C.caustics_reflective=False;C.caustics_refractive=False
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.view_settings.view_transform='Standard';S.view_settings.look='None';S.view_settings.exposure=exposure
    S.render.image_settings.file_format='PNG';S.render.filepath=out;bpy.ops.render.render(write_still=True)
def paper_mat(scale=.30):
    m=N('paper');c=m.tex(P+'Color.jpg',scale);k=m.tex(CR+'Color.jpg',.13);n=m.noise(1.1,5);n2=m.noise(9,4)
    col=m.mix(1,c,(.90,.775,.565),'MULTIPLY');col=m.mix(m.ramp(k,.62,.92,.30,0),col,(.66,.52,.33),'MULTIPLY');col=m.mix(m.ramp(n,.35,.75,0,.24),col,(.74,.58,.38),'MULTIPLY')
    fib=m.add('TexNoise');fib.inputs['Scale'].default_value=26;fib.inputs['Detail'].default_value=6;co=m.add('TexCoord');mp=m.add('Mapping');mp.inputs['Scale'].default_value=(1,.09,1);mp.inputs['Rotation'].default_value=(0,0,.5);m.link(co.outputs['Object'],mp.inputs[0]);m.link(mp.outputs[0],fib.inputs['Vector']);col=m.mix(m.ramp(fib.outputs[0],.60,.74,0,.26),col,(.60,.45,.26))
    m.set('Base Color',col);m.set('Roughness',.88);m.set('Specular_IOR_Level',.25)
    for nd in m.n:
        if nd.type=='MAPPING': nd.inputs['Location'].default_value=(31.3,17.7,0)   # 避開貼圖投影在原點的接縫
    b=m.bump(m.tex(P+'Displacement.jpg',scale,True),.55,.012);m.bump(m.tex(CR+'Displacement.jpg',.13,True),.55,.03,b);m.set('Normal',m.last)
    for nd in m.n:
        if nd.type=='MAPPING': nd.inputs['Location'].default_value=(31.3,17.7,0)
    return m
def sheet(W,H,Pw,Ph,T,B,Lm,Rm,ins,mat,seg=.02,curl=1.0):
    """W,H 為整張圖（含陰影邊）的大小；中間 Pw×Ph 可無縫重複，四角各自捲起"""
    il,ir,it,ib=ins;x0,x1=-W/2+il,W/2-ir;y1,y0=H/2-it,-H/2+ib
    rnd=random.Random(7);A=[(k,rnd.uniform(0,6.28),rnd.uniform(.3,1)/k**.65) for k in (1,2,3,5,8,13,21,34,55)];s=sum(a[2] for a in A)
    def per(t,P,o): return sum(a*math.sin(2*math.pi*k*t/P+p+o*k) for k,p,a in A)/s
    nx,ny=round((x1-x0)/seg),round((y1-y0)/seg);vs=[];fs=[]
    for j in range(ny+1):
        v=j/ny;y=y0+(y1-y0)*v
        for i in range(nx+1):
            u=i/nx;x=x0+(x1-x0)*u;dl,dr,db,dt=x-x0,x1-x,y-y0,y1-y
            f=lambda d:math.exp(-(d/.055)**2)
            X=x+f(dl)*.020*per(y,Ph,0)*1.0+f(dr)*.020*per(y,Ph,1.7);Y=y+f(db)*.020*per(x,Pw,3.1)+f(dt)*.018*per(x,Pw,4.6)
            g=lambda d,w:math.exp(-(d/w)**2)
            z=.012+curl*(.030*g(dl,.12)+.040*g(dr,.13)+.030*g(dt,.13)+.052*g(db,.17))
            c=lambda a,b,w:math.exp(-((a*a+b*b)/(w*w)))
            z+=curl*(.10*c(dr,db,.34)+.05*c(dl,db,.28)+.045*c(dl,dt,.25)+.06*c(dr,dt,.27))
            vs.append((X,Y,z))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i;fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new('sheet');me.from_pydata([(a+20.3,b+20.7,c) for a,b,c in vs],[],fs);o=obj('sheet',me,mat);o.location=(-20.3,-20.7,0);sol=o.modifiers.new('t','SOLIDIFY');sol.thickness=.006;return smooth(o,3)
def paper(out):
    # 切片：左右 .30、上 .40、下 .56；中間 3.2×3.2 可重複
    T,B,Lm,Rm,Pw,Ph=.40,.56,.30,.30,3.2,3.2;W,H=Lm+Pw+Rm,T+Ph+B;S,w,h=scene(W,H,300);sheet(W,H,Pw,Ph,T,B,Lm,Rm,(.10,.15,.09,.25),paper_mat());shoot_std(S,out,w,h,110)
def tile(out):
    S,w,h=scene(5.6,5.6,200,catch=False);q=plane(9,9,paper_mat());q.data.transform(Matrix.Translation((20.3,20.7,0)));q.location=(-20.3,-20.7,0);shoot_std(S,out,w,h,90)
def wood_mat(name='rosewood_veneer1',scale=.35,rot=0,rough=.42,tint=(.62,.36,.24)):
    m=pbr('wood',name,scale,tint=tint,rough=(.5,rough*.5),bump=.35,dist=.01,coat=.25,rot=(0,0,rot));return m
def brush(out):
    # 毛筆：竹管、牛角筆斗、狼毫；斜放，筆尖朝左下
    W,H=2.3,1.5;S,w,h=scene(W,H,300)
    bam=N('bam');n=bam.noise(3,4);bam.set('Base Color',bam.mix(bam.ramp(n,.35,.7,0,.6),(.50,.31,.12),(.30,.16,.05)));bam.set('Roughness',.32);bam.set('Coat_Weight',.5)
    horn=N('horn',Base_Color=(.012,.009,.008),Roughness=.18,Coat_Weight=.6);hair=N('hair');hn=hair.add('TexNoise');hn.inputs['Scale'].default_value=60;hn.inputs['Detail'].default_value=3;co=hair.add('TexCoord');mp=hair.add('Mapping');mp.inputs['Scale'].default_value=(1,1,.03);hair.link(co.outputs['Object'],mp.inputs[0]);hair.link(mp.outputs[0],hn.inputs['Vector']);hair.set('Base Color',hair.mix(hair.ramp(hn.outputs[0],.35,.7),(.42,.24,.10),(.16,.08,.03)));hair.set('Roughness',.6);hair.bump(hn.outputs[0],.6,.02)
    ink=N('ink',Base_Color=(.006,.006,.008),Roughness=.25)
    parts=[lathe([(0,.56),(.050,.56),(.053,.58),(.051,1.0),(.0535,1.02),(.051,1.04),(.049,1.6),(.0525,1.62),(.049,1.64),(.048,2.12),(0,2.12)],bam),lathe([(0,.41),(.066,.41),(.083,.435),(.086,.47),(.076,.53),(.060,.585),(0,.585)],horn),lathe([(0,2.10),(.052,2.10),(.056,2.14),(.050,2.20),(.02,2.23),(0,2.23)],horn),lathe([(0,.12),(.022,.14),(.052,.21),(.073,.29),(.078,.35),(.070,.42),(0,.43)],hair),lathe([(0,0),(.004,.02),(.016,.07),(.034,.13),(.056,.20),(.052,.225),(0,.23)],ink)]
    e=group('b',parts);e.rotation_euler=(math.radians(90),0,math.radians(118));e.location=(-.98,-.52,.075);bpy.context.view_layer.update();shoot_std(S,out,w,h,150)
def pen(out):
    W,H=2.3,1.5;S,w,h=scene(W,H,300)
    lac=lacquer('lac',(.018,.03,.085),.14,.9);g=gold('g',(.95,.66,.28),.18,.15);st=N('nib',Metallic=1,Base_Color=(.95,.70,.34),Roughness=.16)
    parts=[lathe([(0,.40),(.050,.40),(.066,.52),(.074,.80),(.076,1.28),(0,1.28)],lac),lathe([(.060,1.27),(.082,1.275),(.084,1.31),(.082,1.345),(.060,1.35)],g),lathe([(0,1.33),(.078,1.33),(.076,1.7),(.068,2.02),(.050,2.12),(.02,2.15),(0,2.15)],lac),lathe([(.05,.385),(.060,.39),(.061,.41),(.055,.425)],g),lathe([(.046,.28),(.052,.30),(.054,.40),(0,.40)],lac)]
    pts=[(-.004,0),(-.040,.13),(-.050,.24),(-.044,.31),(.044,.31),(.050,.24),(.040,.13),(.004,0)];nib=shape([pts,circ(.009,24,0,.17)],.008,st,.002);nib.rotation_euler=(math.radians(90),0,0);nib.location=(0,-.028,0)
    sl=box(.0045,.004,.15,N('sl',Base_Color=(.01,.01,.01)),(0,-.034,.085),0);clip=tube([(0,-.085,1.36),(0,-.098,1.45),(0,-.100,1.80),(0,-.088,1.92)],.013,g,radii=[1,1,1,.7]);ball=lathe([(0,-.02),(.014,-.014),(.02,0),(.014,.014),(0,.02)],g,(0,-.092,1.93))
    e=group('p',parts+[nib,sl,clip,ball]);e.rotation_euler=(math.radians(90),0,math.radians(118));e.location=(-.98,-.52,.088);bpy.context.view_layer.update();shoot_std(S,out,w,h,150)
def tea(out):
    W=H=1.9;S,w,h=scene(W,H,300)
    cel=N('celadon');n=cel.noise(2.2,4);cel.set('Base Color',cel.mix(cel.ramp(n,.3,.75,0,.5),(.40,.56,.44),(.26,.42,.33)));cel.set('Roughness',.10);cel.set('Coat_Weight',.8);cel.set('Coat_Roughness',.04);v=cel.add('TexVoronoi',feature='DISTANCE_TO_EDGE');v.inputs['Scale'].default_value=9;co=cel.add('TexCoord');cel.link(co.outputs['Object'],v.inputs['Vector']);cel.bump(cel.ramp(v.outputs[0],0,.02),.05,.004)
    sau=lathe([(0,.03),(.28,.03),(.30,.045),(.33,.04),(.52,.075),(.70,.135),(.715,.145),(.70,.152),(.52,.105),(.34,.07),(.31,.075),(.28,.06),(0,.06)],cel,seg=160)
    cup=lathe([(0,.07),(.19,.07),(.205,.10),(.22,.12),(.34,.27),(.415,.47),(.425,.485),(.410,.49),(.395,.47),(.32,.28),(.20,.15),(0,.14)],cel,seg=160)
    t=N('tea',Base_Color=(.36,.145,.030),Roughness=.03);t.set('Coat_Weight',1.0);t.set('Coat_Roughness',.01);t.bump(t.noise(3,2),.05,.01);disc=lathe([(0,.385),(.360,.385),(.367,.392)],t,seg=128)
    leaf=N('leaf',Base_Color=(.075,.10,.028),Roughness=.5)
    for a,r,s in((.6,.15,.10),(2.7,.10,.08),(4.4,.2,.085)):
        l=shape([[(-s,0),(-s*.4,s*.28),(s*.3,s*.25),(s,0),(s*.3,-s*.25),(-s*.4,-s*.28)]],.006,leaf,.002);l.location=(r*math.cos(a),r*math.sin(a),.389);l.rotation_euler=(0,0,a*2.1)
    bpy.context.view_layer.update();shoot_std(S,out,w,h,150)
def seal(out):
    # 印泥盒與石章：青白瓷盒、朱砂印泥、壽山石章
    W,H=2.0,1.4;S,w,h=scene(W,H,300)
    por=N('por',Base_Color=(.62,.66,.66),Roughness=.10,Coat_Weight=.7);pas=N('paste');n=pas.noise(14,6);pas.set('Base Color',pas.mix(pas.ramp(n,.3,.7),(.52,.020,.012),(.33,.010,.008)));pas.set('Roughness',.42);pas.bump(n,.7,.03)
    a=lathe([(0,.02),(.40,.02),(.43,.05),(.44,.20),(.435,.225),(.41,.225),(.395,.20),(.395,.15),(0,.15)],por,(-.42,.12,0),seg=160);b=lathe([(0,.21),(.2,.205),(.33,.185),(.385,.15),(.39,.10)],pas,(-.42,.12,0),seg=128)
    st=N('stone');n=st.noise(4,6);st.set('Base Color',st.mix(st.ramp(n,.35,.68),(.46,.16,.050),(.72,.44,.20)));st.set('Roughness',.16);st.set('Coat_Weight',.5);st.set('Subsurface_Weight',.15)
    s=box(.34,.92,.34,st,(.42,-.05,.175),.028);s.rotation_euler=(0,0,math.radians(-24));f=box(.30,.012,.30,pas,(0,-.463,0),.004);f.parent=s
    bpy.context.view_layer.update();shoot_std(S,out,w,h,150)
def plaque(out,base=((.30,.013,.008),(.16,.006,.005)),rough=.34,sunk=False):
    # 按鈕：朱漆木牌，描金邊。切片用：左右 .5、上下各 .28 不重複，中間拉長
    W,H=3.6,.86;S,w,h=scene(W,H,300,sun=3.6,fill=.10);light('AREA',(-3,3,5),160,(1,.88,.70),3.2,to=(0,0,0))
    lac=N('lac');n=lac.noise(2.4,6);lac.set('Base Color',lac.mix(lac.ramp(n,.4,.75,0,.4),*base));lac.set('Roughness',rough);lac.set('Coat_Weight',.75);lac.set('Coat_Roughness',.13)
    def rr(w,h,r,n=14):
        p=[]
        for cx,cy,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,1),(-w/2+r,-h/2+r,2),(w/2-r,-h/2+r,3)):
            for i in range(n+1): t=(a+i/n)*math.pi/2;p.append((cx+r*math.cos(t),cy+r*math.sin(t)))
        return p
    body=shape([rr(3.34,.60,.13)],.16,lac,.045,res=5);body.location=(0,.02,.085);g=gold('g',(1.0,.60,.17),.30,.18)
    rim=shape([rr(3.20,.46,.095),rr(3.155,.415,.078)],.02,g,.006);rim.location=(0,.02,.170)
    bpy.context.view_layer.update();shoot_std(S,out,w,h,150)
def board(out):
    # 匾額：黑漆描金，掛在每一席的上方
    plaque(out,((.014,.009,.007),(.050,.022,.011)),.30)
if __name__=='__main__': globals()[sys.argv[1]](sys.argv[2])
