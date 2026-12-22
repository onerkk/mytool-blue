import bpy,sys,math
from mathutils import Vector
out=sys.argv[1];files=sys.argv[2:]
n=len(files);cols=min(4,n);rows=math.ceil(n/cols)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
for i,f in enumerate(files):
    before=set(bpy.data.objects)
    try:bpy.ops.import_scene.gltf(filepath=f)
    except Exception as e:print('ERR',f,str(e)[:200]);continue
    new=[o for o in bpy.data.objects if o not in before];bpy.context.view_layer.update()
    ms=[o for o in new if o.type=='MESH'];
    if not ms:print('nomesh',f);continue
    P=[o.matrix_world@Vector(c) for o in ms for c in o.bound_box];mn=Vector([min(p[k] for p in P) for k in range(3)]);mx=Vector([max(p[k] for p in P) for k in range(3)]);s=.9/max((mx-mn))
    e=bpy.data.objects.new('r',None);S.collection.objects.link(e)
    for o in new:
        if o.parent is None:o.parent=e
    c=(mn+mx)/2;e.scale=(s,s,s);x=(i%cols)*1.15;z=-(i//cols)*1.15;e.location=(x-c.x*s,-c.y*s,z-c.z*s)
    print(f.split('/')[-1],'dim',[round(v,3) for v in (mx-mn)],'tris',sum(len(o.data.polygons) for o in ms))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.38,.45,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
bpy.ops.object.light_add(type='SUN',rotation=(.8,-.5,0));bpy.context.object.data.energy=3.5
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(cols,rows)*1.15;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co)
cx=(cols-1)*1.15/2;cz=-(rows-1)*1.15/2;co.location=(cx+1.5,-6,cz+1.6);d=Vector((cx,0,cz))-co.location;co.rotation_euler=d.to_track_quat('-Z','Y').to_euler();S.camera=co
S.render.engine='CYCLES';S.cycles.samples=16;S.cycles.use_denoising=True;S.render.resolution_x=cols*300;S.render.resolution_y=rows*300;S.render.filepath=out;S.view_settings.view_transform='Standard'
bpy.ops.render.render(write_still=True)
