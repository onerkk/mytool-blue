import sys,time;sys.path.insert(0,'/home/claude/assets3d')
from kit import *;import room,gate
out,w,h,spp,doors=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]=='1'
S=reset();t=time.time();gate.build(doors=doors);gate.cam(S,w,h);S.render.film_transparent=True;B=[float(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else None
if B:S.render.use_border=True;S.render.use_crop_to_border=True;S.render.border_min_x,S.render.border_min_y,S.render.border_max_x,S.render.border_max_y=B
render(S,out,w,h,spp,.04,exposure=.55);print('gate',out,round(time.time()-t))
