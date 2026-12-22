# 每一席的近看圖：與全景同一視點、同一光線，只是解析度更高（等距長方投影的一小塊）
import sys,time,os;sys.path.insert(0,'/home/claude/assets3d')
from kit import *;import room,items,gate
S=reset();t=time.time()
def g():
    G=track(gate.build,1.45,True,True,False,False,False);G.rotation_euler=(0,0,math.pi);G.location=(0,6.78,-.45)
room.build(items.ALL,spots=True,gate=g);import kit;kit.PERSIST=True;print('build',round(time.time()-t),flush=True)
def persist_render(out,w,h,spp,exp):
    render(S,out,w,h,spp,.035,exposure=exp)
H=math.degrees(.16);L0,L1=math.degrees(-.30),math.degrees(.15);W=680;Hh=round(W*(L1-L0)/(2*H))
if not os.path.exists('rend/env.exr'):
    c=room.camera_pano(S,-180,180,-90,90,1.2);render(S,R+'rend/env.exr',512,256,96,.02,exposure=0);print('env',round(time.time()-t),flush=True)
for k in (8,7,9,6,10,11,12,13,14,15,5,4,3,2,1):
    f=R+f'rend/bay-{k}.png'
    if os.path.exists(f):continue
    c0=(k*22.5+180)%360-180
    room.camera_pano(S,-H,H,L0,L1);S.camera.rotation_euler=(math.pi/2,0,-math.radians(c0));persist_render(f,W,Hh,20,.45);print('bay',k,round(time.time()-t),flush=True)
