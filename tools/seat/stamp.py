# 朱印蓋在紙上的痕跡：邊緣不齊、印泥不勻的遮罩（CSS mask 用）
# 用法：python3 tools/seat/stamp.py  → assets/desk/stamp.webp
import numpy as np,os
from PIL import Image,ImageFilter
rng=np.random.default_rng(11);N=300
def noise(s,seed):
    r=np.random.default_rng(seed).random((s,s));im=Image.fromarray((r*255).astype('uint8')).resize((N,N),Image.BICUBIC);return np.asarray(im,float)/255
f=noise(9,1)*.5+noise(24,2)*.3+noise(70,3)*.2;g=noise(150,4)*.6+noise(300,5)*.4
yy,xx=np.mgrid[0:N,0:N]/(N-1);d=np.minimum.reduce([xx,1-xx,yy,1-yy]);cx,cy=np.minimum(xx,1-xx),np.minimum(yy,1-yy);r=.055;c=np.where((cx<r)&(cy<r),r-np.hypot(r-cx,r-cy),d)
edge=np.clip((c-.012-(f-.5)*.035-(g-.5)*.02)/.010,0,1)
ink=np.clip(1.12-np.clip((g-.60)*3.2,0,1)*np.clip((f-.40)*3.0,0,1)*1.1,0,1);wear=np.clip(1-np.clip((noise(6,7)-.72)*3,0,1)*np.clip((g-.42)*3,0,1),0,1)
a=(edge*ink*wear*255).astype('uint8');im=Image.new('RGBA',(N,N),(255,255,255,0));im.putalpha(Image.fromarray(a).filter(ImageFilter.GaussianBlur(.7)))
p=os.path.join(os.path.dirname(__file__),'../../assets/desk/stamp.webp');im.save(p,'WEBP',quality=80,method=6,alpha_quality=70);print(os.path.getsize(p))
