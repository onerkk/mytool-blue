# 用法：pano.py out w spp dim|lit lon0 lon1 [lat0 lat1]
import sys,time;sys.path.insert(0,'/home/claude/assets3d')
from kit import *;import room,items,gate
out,w,spp,mode,l0,l1=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],float(sys.argv[5]),float(sys.argv[6]);b0,b1=(float(sys.argv[7]),float(sys.argv[8])) if len(sys.argv)>8 else (-50,52)
S=reset();t=time.time()
def g():
    G=track(gate.build,1.45,True,True,False,False,False);G.rotation_euler=(0,0,math.pi);G.location=(0,6.78,-.45)
room.build(items.ALL,spots=mode=='lit',gate=g)
room.camera_pano(S,l0,l1,b0,b1);h=round(w*(b1-b0)/(l1-l0));print('build',round(time.time()-t),w,h,flush=True)
render(S,out,w,h,spp,.04,exposure=.45 if mode=='lit' else -.25);print('pano total',round(time.time()-t))
