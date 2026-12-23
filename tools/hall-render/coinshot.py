# 平放在漆盤上的銅錢（正、背兩面），給沒有 WebGL 的裝置與分享卡用
import sys;sys.path.insert(0,'/home/claude/assets3d')
from kit import *
S=reset();O=SITE+'assets/hall/stage/'
def mk(n):
    m=N('c'+n);t=m.tex(O+f'coin_{n}.webp',1,uv=True);m.set('Base Color',m.mix(1.0,t,(1,1,1),'MULTIPLY'));g=m.add('Gamma');g.inputs[1].default_value=.72;m.link(t,g.inputs[0]);m.set('Base Color',g.outputs[0]);m.set('Metallic',.85);m.set('Roughness',.36)
    k=m.tex(O+f'coin_{n}n.webp',1,True,uv=True);q=m.add('NormalMap');q.inputs[0].default_value=1.2;m.link(k,q.inputs[1]);m.set('Normal',q.outputs[0])
    o=shape([circ(.985,160),[(-.262,-.262),(-.262,.262),(.262,.262),(.262,-.262)]],.075,m,.012);bpy.context.view_layer.update();bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');me=o.data;ul=me.uv_layers.active or me.uv_layers.new()
    for l in me.loops:v=me.vertices[l.vertex_index].co;ul.data[l.index].uv=(.5+v.x/2.02,.5+v.y/2.02)
    o.select_set(False);return o
a,b=mk('f'),mk('b')
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(R+'rend/env.exr');t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=2.2
light('SPOT',(-3.4,-3.6,7),2600,(1,.85,.64),.35,to=(0,0,0),spot=.8);light('AREA',(5,6,5),160,(.5,.66,1),2,to=(0,0,0))
c=bpy.data.cameras.new('c');c.type='ORTHO';co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
def go(o,x,name,el,w,h,sc):
    a.hide_render=b.hide_render=True;o.hide_render=False;c.ortho_scale=sc;co.location=(0,-10*math.cos(el),10*math.sin(el));co.rotation_euler=(math.pi/2-el,0,0);S.render.film_transparent=True;render(S,'/tmp/coin_%s.png'%name,w,h,48,.02,exposure=.35)
for o,n in ((a,'f'),(b,'b')):
    go(o,0,'top_'+n,math.pi/2,320,320,2.02);o.rotation_euler=(0,0,.35 if n=='f' else -.5);go(o,0,'lay_'+n,.60,256,190,2.06);o.rotation_euler=(0,0,0)
