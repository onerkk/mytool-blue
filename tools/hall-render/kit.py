# 共用工具：材質、造型、掃描件載入（Blender Cycles）
import bpy,bmesh,math,random,os
from mathutils import Vector,Matrix,Euler
R='/home/claude/assets3d/';SITE='/home/claude/mytool-blue/'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);return bpy.context.scene
_img={}
PERSIST=False
def img(p,data=False):
    k=(p,data)
    if k not in _img:
        i=bpy.data.images.load(p,check_existing=False);i.colorspace_settings.name='Non-Color' if data else 'sRGB';_img[k]=i
    return _img[k]
class N:
    """節點小幫手"""
    def __init__(s,name,**kw):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.n=s.t.nodes;s.b=s.n['Principled BSDF'];s.out=s.n['Material Output']
        for k,v in kw.items(): s.set(k,v)
    def set(s,k,v):
        k=k.replace('_',' ');i=s.b.inputs[k]
        if hasattr(v,'is_output'): s.t.links.new(v,i)
        else: i.default_value=(*v,1) if isinstance(v,(tuple,list)) and len(v)==3 and i.type=='RGBA' else v
    def add(s,t,**kw):
        o=s.n.new('ShaderNode'+t)
        for k,v in kw.items(): setattr(o,k,v)
        return o
    def link(s,a,b): s.t.links.new(a,b)
    def tex(s,p,scale=1,data=False,box=True,coord='Object',rot=(0,0,0),uv=False,clip=False):
        t=s.add('TexImage',image=img(p,data));c=s.add('TexCoord');mp=s.add('Mapping');sc=scale if isinstance(scale,(tuple,list)) else (scale,)*3
        mp.inputs['Scale'].default_value=sc;mp.inputs['Rotation'].default_value=rot
        s.link(c.outputs['UV' if uv else coord],mp.inputs[0]);s.link(mp.outputs[0],t.inputs[0])
        if box and not uv: t.projection='BOX';t.projection_blend=.25
        if clip: t.extension='CLIP'
        return t.outputs['Color']
    def noise(s,scale=5,detail=4,coord='Object'):
        t=s.add('TexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=detail;c=s.add('TexCoord');s.link(c.outputs[coord],t.inputs['Vector']);return t.outputs[0]
    def ramp(s,x,lo,hi,a=0.0,b=1.0):
        r=s.add('MapRange');r.inputs['From Min'].default_value=lo;r.inputs['From Max'].default_value=hi;r.inputs['To Min'].default_value=a;r.inputs['To Max'].default_value=b;s.link(x,r.inputs['Value']);return r.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        m=s.add('Mix',data_type='RGBA',blend_type=mode);I=m.inputs
        def put(i,v):
            if hasattr(v,'is_output'): s.link(v,I[i])
            else: I[i].default_value=v if i==0 else (*v,1)
        put(0,f);put(6,a);put(7,b);return m.outputs[2]
    def fmix(s,f,a,b):
        m=s.add('Mix',data_type='FLOAT');I=m.inputs
        for i,v in ((0,f),(2,a),(3,b)):
            if hasattr(v,'is_output'): s.link(v,I[i])
            else: I[i].default_value=v
        return m.outputs[0]
    def bump(s,h,strength=.3,dist=.01,prev=None):
        b=s.add('Bump');b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=dist;s.link(h,b.inputs['Height'])
        if prev is not None: s.link(prev,b.inputs['Normal'])
        s.last=b.outputs[0];s.set('Normal',b.outputs[0]);return b.outputs[0]
def pbr(name,t,scale=1,tint=None,rough=(1,0),bump=.25,dist=.004,coat=0,metal=0,sat=1,coord='Object',rot=(0,0,0)):
    m=N(name);d=m.tex(R+f'tex/{t}_diff.jpg',scale,coord=coord,rot=rot)
    if tint: d=m.mix(1.0,d,tint,'MULTIPLY')
    m.set('Base Color',d);r=m.tex(R+f'tex/{t}_rough.jpg',scale,True,coord=coord,rot=rot);m.set('Roughness',m.ramp(r,0,1,rough[1],rough[0]+rough[1]))
    m.bump(m.tex(R+f'tex/{t}_disp.jpg',scale,True,coord=coord,rot=rot),bump,dist);m.set('Coat_Weight',coat);m.set('Coat_Roughness',.12);m.set('Metallic',metal);return m
def gold(name='gold',c=(.93,.6,.23),r=.26,wear=.35):
    m=N(name,Metallic=1.0);n=m.noise(14,6);m.set('Base Color',m.mix(m.ramp(n,.45,.75,0,wear),c,(.28,.14,.05)));m.set('Roughness',m.ramp(m.noise(40,5),.3,.7,r*.75,r*1.5));m.bump(m.noise(90,3),.06,.002);return m
def lacquer(name,c,r=.22,coat=.7):
    m=N(name);n=m.noise(3,6);m.set('Base Color',m.mix(m.ramp(n,.4,.75,0,.55),c,tuple(x*.45 for x in c)));m.set('Roughness',m.ramp(m.noise(18,6),.3,.7,r,r*2.1));m.set('Coat_Weight',coat);m.set('Coat_Roughness',.08);m.bump(m.noise(7,3),.05,.01);return m
def link(o,c=None): (c or bpy.context.scene.collection).objects.link(o);return o
def obj(name,me,mat=None,c=None):
    o=bpy.data.objects.new(name,me);link(o,c)
    if mat: 
        for m in (mat if isinstance(mat,(list,tuple)) else [mat]): me.materials.append(m.m if isinstance(m,N) else m)
    return o
def smooth(o,ang=.6):
    for p in o.data.polygons:p.use_smooth=True
    try:o.data.set_sharp_from_angle(angle=ang)
    except Exception:pass
    return o
def box(w,d,h,mat,loc=(0,0,0),bev=.006,rot=(0,0,0),c=None,name='box',seg=3):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,w*.45,d*.45,h*.45),segments=seg,profile=.5,affect='EDGES')
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=obj(name,me,mat,c);o.location=loc;o.rotation_euler=rot;return smooth(o)
def lathe(prof,mat,loc=(0,0,0),seg=96,c=None,name='lathe',ang=.7):
    vs=[];fs=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in prof: vs.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1): fs.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.validate()
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    o=obj(name,me,mat,c);o.location=loc;return smooth(o,ang)
def cyl(r,h,mat,loc=(0,0,0),r2=None,bev=.004,seg=64,rot=(0,0,0),c=None):
    r2=r if r2 is None else r2;b=min(bev,h*.4,r*.4);o=lathe([(0,0),(r-b,0),(r,b),(r2,h-b),(r2-b if r2>b else 0,h),(0,h)],mat,loc,seg,c);o.rotation_euler=rot;return o
def shape(loops,depth,mat,bev=.006,c=None,name='shape',loc=(0,0,0),rot=(0,0,0),res=2):
    """2D 輪廓（可含孔）擠出，帶倒角"""
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=max(.0001,depth/2-bev);cu.bevel_depth=bev;cu.bevel_resolution=res
    for L in loops:
        s=cu.splines.new('POLY');s.points.add(len(L)-1);s.use_cyclic_u=True
        for p,(x,y) in zip(s.points,L):p.co=(x,y,0,1)
    o=bpy.data.objects.new(name,cu);link(o,c);cu.materials.append(mat.m if isinstance(mat,N) else mat);o.location=loc;o.rotation_euler=rot;return o
def tube(pts,r,mat,c=None,cyc=False,res=4,name='tube',radii=None,poly=False):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=res;cu.use_fill_caps=True
    if poly:
        s=cu.splines.new('POLY');s.points.add(len(pts)-1)
        for i,(p,q) in enumerate(zip(s.points,pts)):p.co=(*q,1);p.radius=radii[i] if radii else 1
    else:
        s=cu.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
        for i,(p,q) in enumerate(zip(s.bezier_points,pts)):p.co=q;p.handle_left_type=p.handle_right_type='AUTO';p.radius=radii[i] if radii else 1
    s.use_cyclic_u=cyc;o=bpy.data.objects.new(name,cu);link(o,c);cu.materials.append(mat.m if isinstance(mat,N) else mat);return o
def circ(r,n=128,cx=0,cy=0): return [(cx+r*math.cos(2*math.pi*i/n),cy+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def rect(w,h,cx=0,cy=0): return [(cx-w/2,cy-h/2),(cx+w/2,cy-h/2),(cx+w/2,cy+h/2),(cx-w/2,cy+h/2)]
def plane(w,h,mat,loc=(0,0,0),rot=(0,0,0),c=None,sub=0,name='plane'):
    me=bpy.data.meshes.new(name);n=max(1,sub);vs=[];fs=[];uv=[]
    for j in range(n+1):
        for i in range(n+1): vs.append(((i/n-.5)*w,(j/n-.5)*h,0));uv.append((i/n,j/n))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i;fs.append((a,a+1,a+n+2,a+n+1))
    me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
    for l in me.loops: ul.data[l.index].uv=uv[l.vertex_index]
    o=obj(name,me,mat,c);o.location=loc;o.rotation_euler=rot;return o
def group(name,items,parent=None):
    e=bpy.data.objects.new(name,None);link(e)
    for o in items:
        if o.parent is None:o.parent=e
    if parent:e.parent=parent
    return e
def track(fn,*a,**k):
    """執行 fn，回傳期間新增物件的群組"""
    b=set(bpy.data.objects);fn(*a,**k);return group(fn.__name__,[o for o in bpy.data.objects if o not in b and o.parent is None])
_scan={}
def scan(path,size,axis='max',rot=(0,0,0),mat=None,center='base',tweak=None,decimate=None):
    """載入真品掃描，正規化：底面置於 z=0、置中，指定尺寸。回傳群組（重複呼叫會共用網格）"""
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=path if path.startswith('/') else R+path);new=[o for o in bpy.data.objects if o not in b]
    bpy.context.view_layer.update();ms=[o for o in new if o.type=='MESH'];X=Euler(rot).to_matrix().to_4x4();out=[]
    for o in ms:
        me=o.data.copy() if o.data.users>1 else o.data;me.transform(X@o.matrix_world);k=bpy.data.objects.new('s_'+o.name,me);link(k);out.append(k)
    for o in new: bpy.data.objects.remove(o,do_unlink=True)
    P=[v.co for o in out for v in o.data.vertices];mn=Vector([min(p[k] for p in P) for k in range(3)]);mx=Vector([max(p[k] for p in P) for k in range(3)]);D=mx-mn
    s=size/(max(D) if axis=='max' else D['xyz'.index(axis)]);cc=(mn+mx)/2;z0=mn.z if center=='base' else cc.z;M=Matrix.Scale(s,4)@Matrix.Translation((-cc.x,-cc.y,-z0))
    for o in out:
        o.data.transform(M)
        if mat: o.data.materials.clear();o.data.materials.append(mat.m if isinstance(mat,N) else mat)
        if decimate and len(o.data.polygons)>20000:
            q=o.modifiers.new('d','DECIMATE');q.ratio=decimate
        for m in o.data.materials:
            if tweak and m: tweak(m)
    return group('scan',out)
def dup(g,loc=(0,0,0),rot=(0,0,0),sc=1):
    e=bpy.data.objects.new(g.name+'_i',None);link(e)
    def rec(o,p):
        n=o.copy();link(n);n.parent=p;n.matrix_parent_inverse=o.matrix_parent_inverse.copy()
        for ch in o.children: rec(ch,n)
    for ch in g.children: rec(ch,e)
    e.location=loc;e.rotation_euler=rot;e.scale=(sc,)*3 if not isinstance(sc,(tuple,list)) else sc;return e
def light(kind,loc,energy,color,size=.1,rot=None,to=None,spot=None,blend=.4,parent=None,group_=None,sizey=None):
    l=bpy.data.lights.new('L',kind);l.energy=energy;l.color=color
    if kind=='AREA':
        l.size=size
        if sizey:l.shape='RECTANGLE';l.size_y=sizey
    else:l.shadow_soft_size=size
    if spot:l.spot_size=spot;l.spot_blend=blend
    o=bpy.data.objects.new('L',l);link(o);o.location=loc
    if to is not None:o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if rot:o.rotation_euler=rot
    if parent:o.parent=parent
    o.visible_camera=False;return o
def render(S,out,w,h,spp=48,thr=.03,bounces=7,look='AgX - Medium High Contrast',exposure=0):
    S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=spp;C.use_adaptive_sampling=True;C.adaptive_threshold=thr;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE'
    try:C.denoising_input_passes='RGB_ALBEDO_NORMAL';C.denoising_prefilter='ACCURATE'
    except Exception:pass
    C.max_bounces=bounces;C.diffuse_bounces=4;C.glossy_bounces=4;C.transmission_bounces=8;C.transparent_max_bounces=12;C.sample_clamp_indirect=4;C.caustics_reflective=False;C.caustics_refractive=False;C.use_light_tree=True;C.blur_glossy=.6
    S.render.use_persistent_data=PERSIST;S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.view_settings.view_transform='AgX';S.view_settings.exposure=exposure
    try:S.view_settings.look=look
    except Exception as e:print('look',e)
    e=out.rsplit('.',1)[-1];S.render.image_settings.file_format={'png':'PNG','jpg':'JPEG','exr':'OPEN_EXR'}[e]
    if e=='jpg':S.render.image_settings.quality=95
    S.render.filepath=out;bpy.ops.render.render(write_still=True)
