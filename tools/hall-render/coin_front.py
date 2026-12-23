import sys;sys.path.insert(0,'/home/claude/assets3d')
from kit import *;import items
S=reset();g=scan('obj/Chinese_coin_30.glb',2,center='mid',tweak=items.coinmat)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.02;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co;co.location=(0,-9,0);co.rotation_euler=(math.pi/2,0,0)
S.render.engine='CYCLES';S.cycles.samples=16;S.cycles.use_denoising=False;S.render.resolution_x=S.render.resolution_y=768;S.view_settings.view_transform='Raw';S.render.film_transparent=True;S.render.image_settings.file_format='OPEN_EXR';S.render.image_settings.color_depth='32'
def em(m,which):
    t=m.node_tree;b=t.nodes['Principled BSDF'];o=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0];e=t.nodes.new('ShaderNodeEmission')
    if which=='alb':t.links.new(b.inputs['Base Color'].links[0].from_socket,e.inputs[0])
    else:
        q=t.nodes.new('ShaderNodeTexCoord');s=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(q.outputs['Object'],s.inputs[0]);t.links.new(s.outputs[1],e.inputs[0]);a=t.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=-1;a.inputs[2].default_value=.5;t.links.new(s.outputs[1],a.inputs[0]);t.links.new(a.outputs[0],e.inputs[0])
    t.links.new(e.outputs[0],o.inputs[0])
ms={m for o in g.children_recursive for m in o.data.materials}
for w in ('alb','hgt'):
    for m in ms:em(m,w)
    S.render.filepath=f'/tmp/coin_{w}.exr';bpy.ops.render.render(write_still=True)
    i=bpy.data.images.load(f'/tmp/coin_{w}.exr');import numpy as np;np.save(f'/tmp/coin_{w}.npy',np.array(i.pixels[:],dtype=np.float32).reshape(768,768,-1)[::-1])
