# 選品卡上的手串示意（Blender Cycles）：21 種材質各一串，透明底、影子落在紙上
# 用法：python3 beads.py <輸出資料夾> [代號…]；轉檔 python3 beadsweb.py <資料夾>
# 只表現材質的樣子（顏色、透度、紋路），不是商品照；頁面上一律標「示意圖」。
import sys,math,random,time
sys.path.insert(0,__file__.rsplit('/',1)[0])
import bpy
from kit import *
W,H=500,372
def co(m,sc=(1,1,1),rot=(0,0,0)):
    """每顆珠子的紋路錯開：物件座標加上物件亂數"""
    c=m.add('TexCoord');o=m.add('ObjectInfo');v=m.add('VectorMath',operation='SCALE');v.inputs[0].default_value=(37,53,71);m.link(o.outputs['Random'],v.inputs['Scale'])
    a=m.add('VectorMath',operation='ADD');m.link(c.outputs['Object'],a.inputs[0]);m.link(v.outputs[0],a.inputs[1]);mp=m.add('Mapping');mp.inputs['Scale'].default_value=sc;mp.inputs['Rotation'].default_value=rot;m.link(a.outputs[0],mp.inputs[0]);return mp.outputs[0]
def nz(m,scale,detail=5,sc=(1,1,1),rot=(0,0,0),dist=0,rough=.55):
    t=m.add('TexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=detail;t.inputs['Roughness'].default_value=rough;t.inputs['Distortion'].default_value=dist;m.link(co(m,sc,rot),t.inputs['Vector']);return t.outputs[0]
def rnd(m): return m.add('ObjectInfo').outputs['Random']
def cr(m,x,stops):
    r=m.add('ValToRGB');e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for k,(p,c) in enumerate(stops): e[k].position=p;e[k].color=(*c,1)
    m.link(x,r.inputs[0]);return r.outputs[0]
def soft(m,tint=(1,1,1),k=.72):
    """透明珠子的影子要透光，不能像石頭一樣黑"""
    lp=m.add('LightPath');tr=m.add('BsdfTransparent');tr.inputs[0].default_value=(*tint,1);mx=m.add('MixShader');mt=m.add('Math',operation='MULTIPLY');mt.inputs[1].default_value=k;m.link(lp.outputs['Is Shadow Ray'],mt.inputs[0]);m.link(mt.outputs[0],mx.inputs[0]);m.link(m.b.outputs[0],mx.inputs[1]);m.link(tr.outputs[0],mx.inputs[2]);m.link(mx.outputs[0],m.out.inputs[0])
def clear(name,col,trans=.92,rough=.04,ior=1.54,cloud=None,shadow=None):
    """晶體：有色、裡面有一點棉絮"""
    m=N(name,Roughness=rough,IOR=ior,Transmission_Weight=trans,Specular_IOR_Level=.6);c=col
    if cloud: c=m.mix(m.ramp(nz(m,cloud[1],5,dist=.8),cloud[2],cloud[3],0,1),col,cloud[0]);m.set('Transmission_Weight',m.ramp(nz(m,cloud[1],5,dist=.8),cloud[2],cloud[3],trans,cloud[4]))
    m.set('Base_Color',c);soft(m,shadow or tuple(min(1,.35+x*.7) for x in col));return m
def milky(name,a,b,trans=.35,rough=.16,sss=.35,scale=1.6):
    m=N(name,Roughness=rough,IOR=1.52,Transmission_Weight=trans,Subsurface_Weight=sss,Subsurface_Radius=(.5,.35,.3),Subsurface_Scale=.12);m.set('Base_Color',m.mix(m.ramp(nz(m,scale,5,dist=.6),.35,.68),a,b));soft(m,a,.45);return m
def stone(name,stops,scale=2,detail=6,dist=1.2,rough=.2,sc=(1,1,1),coat=.5):
    m=N(name,Roughness=rough,IOR=1.54,Coat_Weight=coat,Coat_Roughness=.05);m.set('Base_Color',cr(m,nz(m,scale,detail,sc,dist=dist),stops));return m
def veins(m,base,col,scale,lo,hi,amt=1,dist=.6):
    v=m.add('TexVoronoi',feature='DISTANCE_TO_EDGE');v.inputs['Scale'].default_value=scale;n=nz(m,scale*1.3,4);ad=m.add('VectorMath',operation='ADD');sc_=m.add('VectorMath',operation='SCALE');sc_.inputs['Scale'].default_value=dist;cx=m.add('CombineXYZ')
    for i in range(3): m.link(n,cx.inputs[i])
    m.link(cx.outputs[0],sc_.inputs[0]);m.link(co(m),ad.inputs[0]);m.link(sc_.outputs[0],ad.inputs[1]);m.link(ad.outputs[0],v.inputs['Vector']);return m.mix(m.ramp(v.outputs[0],lo,hi,amt,0),base,col)
def candy():
    m=N('candy',Roughness=.12,IOR=1.62,Transmission_Weight=.55,Subsurface_Weight=.15,Subsurface_Scale=.08);r=m.add('ValToRGB');r.color_ramp.interpolation='CONSTANT';C=[(.86,.10,.28),(.05,.34,.14),(.93,.42,.50),(.62,.50,.07),(.04,.26,.36),(.72,.05,.15),(.24,.46,.12),(.88,.55,.40),(.06,.12,.30)]
    e=r.color_ramp.elements
    while len(e)<len(C): e.new(.5)
    for k,c in enumerate(C): e[k].position=k/len(C);e[k].color=(*c,1)
    m.link(rnd(m),r.inputs[0]);m.set('Base_Color',m.mix(m.ramp(nz(m,2.2,5),.4,.75,0,.4),r.outputs[0],(.95,.82,.8)));soft(m,(.8,.6,.6),.4);return m
def meteorite():
    m=N('iron',Metallic=1,Roughness=.3);out=None
    for k,a in enumerate((.2,1.25,2.3)):
        w=m.add('TexWave',bands_direction='X');w.inputs['Scale'].default_value=2.6;w.inputs['Distortion'].default_value=1.2;w.inputs['Detail'].default_value=2;w.inputs['Detail Scale'].default_value=1.4;m.link(co(m,(1,1,1),(a*.4,a*.3,a)),w.inputs[0]);x=m.ramp(w.outputs[1],.80,.93);out=x if out is None else m.fmix(.5,out,x)
    c=m.mix(m.ramp(out,.05,.55),(.20,.20,.21),(.66,.65,.63));m.set('Base_Color',c);m.set('Roughness',m.ramp(out,0,.6,.42,.2));m.bump(out,.35,.01);return m
def rutile():
    m=N('rutile',Roughness=.05,IOR=1.54,Transmission_Weight=.8);a=nz(m,3.2,3,(1,1,.05),(.5,.2,0),0,.7);b=nz(m,4.4,3,(1,1,.05),(-.7,.5,.3),0,.7);f=m.add('Math',operation='MAXIMUM');m.link(m.ramp(a,.56,.60),f.inputs[0]);m.link(m.ramp(b,.57,.61),f.inputs[1])
    m.set('Base_Color',m.mix(f.outputs[0],(.97,.92,.80),(.88,.56,.13)));m.set('Metallic',m.ramp(f.outputs[0],0,1,0,.8));m.set('Transmission_Weight',m.ramp(f.outputs[0],0,1,.86,0));soft(m,(.98,.9,.72));return m
def phantom():
    m=N('phantom',Roughness=.05,IOR=1.54);n=nz(m,1.5,7,dist=1.4);f=m.ramp(n,.46,.56);m.set('Base_Color',m.mix(f,(.93,.97,.93),m.mix(m.ramp(nz(m,7,4),.3,.7),(.05,.17,.06),(.22,.40,.15))));m.set('Transmission_Weight',m.ramp(f,0,1,.93,.05));soft(m,(.75,.86,.74));return m
def seraph():
    m=N('seraph',Roughness=.24,Coat_Weight=.5,Coat_Roughness=.06);w=m.add('TexWave',wave_type='RINGS',rings_direction='SPHERICAL');w.inputs['Scale'].default_value=1.7;w.inputs['Distortion'].default_value=7;w.inputs['Detail'].default_value=4;w.inputs['Detail Scale'].default_value=1.8;m.link(co(m),w.inputs[0]);h=nz(m,26,3,(1,.12,1));f=m.fmix(.45,w.outputs[1],h)
    m.set('Base_Color',cr(m,f,[(0,(.008,.035,.022)),(.5,(.016,.085,.05)),(.66,(.05,.18,.11)),(.84,(.30,.47,.37))]));m.set('Metallic',m.ramp(f,.5,.85,0,.35));return m
def fossil(name,base,dark,light_,amt=.8):
    m=N(name,Roughness=.24,Coat_Weight=.45,Coat_Roughness=.07,Subsurface_Weight=.12,Subsurface_Scale=.05);c=m.mix(m.ramp(nz(m,1.5,6,dist=1.1),.35,.7),base,light_);c=veins(m,c,dark,2.1,0,.05,amt,.8);c=m.mix(m.ramp(nz(m,6,6,dist=2.2),.58,.68,0,.55*amt),c,dark);m.set('Base_Color',c);return m
MAT={
 'lvyouling':phantom,'lvlongjing':seraph,
 'donglingyu':lambda:milky('dl',(.10,.33,.20),(.26,.52,.34),.18,.18,.3,2.4),
 'fenjing':lambda:milky('fen',(.93,.62,.63),(.97,.80,.79),.55,.1,.3,1.2),
 'caomeijing':lambda:clear('cao',(.86,.26,.27),.7,.07,1.54,((.62,.05,.07),5,.52,.66,.15)),
 'moganshi':lambda:milky('mo',(.94,.60,.47),(.98,.80,.70),.5,.12,.3,1.1),
 'zishuijing':lambda:clear('zi',(.36,.17,.66),.94,.03,1.55,((.66,.52,.88),1.1,.5,.8,.82)),
 'honghuabiyu':lambda:stone('hh',[(.0,(.10,.012,.012)),(.42,(.34,.03,.02)),(.56,(.52,.09,.05)),(.62,(.07,.03,.03)),(.75,(.62,.30,.20))],1.9,7,1.6,.18),
 'tangguobixi':candy,
 'huangshuijing':lambda:clear('huang',(.97,.68,.20),.95,.03,1.55,((.99,.88,.60),1.2,.5,.85,.85)),
 'huanglonggong':lambda:fossil('hl',(.72,.47,.16),(.34,.17,.05),(.88,.68,.34)),
 'xuelonggong':lambda:fossil('xl',(.36,.055,.035),(.09,.015,.012),(.55,.16,.09)),
 'alashan':lambda:candyless(),
 'baishuijing':lambda:clear('bai',(.985,.99,1.0),.98,.02,1.545,((1,1,1),1.4,.6,.9,.86),(.93,.95,.97)),
 'taijing':rutile,
 'yueguangshi':lambda:moon(),
 'tiantie':meteorite,
 'bailonggong':lambda:fossil('bl',(.86,.80,.68),(.56,.46,.33),(.94,.91,.83),.5),
 'hailanbao':lambda:clear('hai',(.55,.80,.90),.86,.06,1.57,((.86,.95,.97),1.5,.45,.75,.45)),
 'chajing':lambda:clear('cha',(.36,.21,.12),.94,.03,1.545,((.60,.42,.28),1.1,.5,.85,.85)),
 'heiyaoshi':lambda:N('hei',Base_Color=(.004,.004,.005),Roughness=.05,Coat_Weight=.8,Coat_Roughness=.02,IOR=1.5)}
def candyless():
    m=N('ala',Roughness=.2,Transmission_Weight=.12,Subsurface_Weight=.25,Subsurface_Scale=.08,Coat_Weight=.4,Coat_Roughness=.06);r=m.add('ValToRGB');C=[(0,(.80,.70,.55)),(.2,(.70,.36,.16)),(.38,(.86,.82,.76)),(.55,(.50,.12,.06)),(.72,(.62,.56,.52)),(.88,(.80,.52,.24))];e=r.color_ramp.elements
    while len(e)<len(C): e.new(.5)
    for k,(p,c) in enumerate(C): e[k].position=p;e[k].color=(*c,1)
    m.link(rnd(m),r.inputs[0]);m.set('Base_Color',m.mix(m.ramp(nz(m,2.2,6,(1,1,2.4),dist=1.2),.4,.66,0,.55),r.outputs[0],(.95,.88,.78)));return m
def moon():
    m=N('moon',Roughness=.12,IOR=1.52,Transmission_Weight=.45,Subsurface_Weight=.35,Subsurface_Scale=.1);l=m.add('LayerWeight');l.inputs[0].default_value=.35;c=m.mix(m.ramp(nz(m,1.3,4),.4,.7),(.90,.91,.93),(.97,.96,.94));m.set('Base_Color',m.mix(m.ramp(l.outputs[1],.0,.45,.75,0),c,(.55,.72,.98)));soft(m,(.92,.94,.97),.5);return m
def build(key,out,spp=112):
    S=reset();S.render.film_transparent=True;wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;t=wd.node_tree;bg=t.nodes['Background'];g=t.nodes.new('ShaderNodeTexGradient');c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,math.radians(90),0);r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.34,.22,.13,1);r.color_ramp.elements[1].color=(1.0,.90,.78,1);t.links.new(c.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],g.inputs[0]);t.links.new(g.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.75
    cam=bpy.data.cameras.new('c');cam.lens=70;o=bpy.data.objects.new('c',cam);link(o);el=math.radians(47);d=7.0;o.location=(0,-math.cos(el)*d,math.sin(el)*d);o.rotation_euler=(math.radians(90)-el,0,0);o.location.z+=.02;S.camera=o
    light('AREA',(-3.2,2.4,4.6),430,(1,.93,.82),2.2,to=(0,0,0));light('AREA',(3.6,2.0,2.4),110,(1,.72,.42),1.0,to=(0,0,.1));light('AREA',(0,-4.2,3.0),46,(.82,.90,1),2.6,to=(0,0,0))
    f=plane(30,30,N('floor',Base_Color=(.84,.72,.54),Roughness=.8));f.is_shadow_catcher=True
    m=MAT[key]();n=19;R=1.02;rb=R*math.sin(math.pi/n)*.995;rn=random.Random(sum(map(ord,key)))
    me=bpy.data.meshes.new('bead');import bmesh;bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=64,v_segments=40,radius=rb);bm.to_mesh(me);bm.free();me.materials.append(m.m)
    for p in me.polygons: p.use_smooth=True
    for i in range(n):
        a=2*math.pi*(i+.5)/n+.05;q=bpy.data.objects.new('b%d'%i,me);link(q);rr=R*(1+.012*math.sin(3*a+1));q.location=(math.cos(a)*rr*1.05,math.sin(a)*rr,rb);q.rotation_euler=(rn.uniform(0,6.28),rn.uniform(0,6.28),rn.uniform(0,6.28))
    S.render.image_settings.color_mode='RGBA';C=S.cycles;S.render.engine='CYCLES';C.device='CPU';C.samples=spp;C.use_adaptive_sampling=True;C.adaptive_threshold=.03;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=8;C.transmission_bounces=8;C.transparent_max_bounces=8;C.glossy_bounces=4;C.caustics_reflective=False;C.caustics_refractive=False
    S.render.resolution_x=W;S.render.resolution_y=H;S.render.resolution_percentage=100;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.25;S.render.image_settings.file_format='PNG';S.render.filepath=out;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    D=sys.argv[1];ks=sys.argv[2:] or list(MAT)
    for k in ks: t=time.time();build(k,D+'/bead_'+k+'.png');print(k,round(time.time()-t,1),flush=True)
