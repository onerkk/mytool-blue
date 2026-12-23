import sys;sys.path.insert(0,'/home/claude/assets3d')
import bpy
i=bpy.data.images.load('/home/claude/assets3d/rend/env.exr');i.scale(256,128);import numpy as np
a=np.array(i.pixels[:],dtype=np.float32).reshape(128,256,-1)[...,:3];print(a.mean(axis=(0,1)),a.max());np.save('/tmp/env.npy',a)
