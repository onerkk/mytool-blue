# 手串示意圖 PNG → assets/desk/beads/*.webp（裁到有東西的範圍，留陰影）
# 用法：python3 beadsweb.py <render 資料夾>
import sys,glob,os
import numpy as np
from PIL import Image
D=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/desk/beads');os.makedirs(O,exist_ok=True);n=0
for p in sorted(glob.glob(D+'/bead_*.png')):
    im=Image.open(p).convert('RGBA');a=np.asarray(im)[...,3].astype(float);a=np.clip((a-10)*1.045,0,255).astype('uint8');im.putalpha(Image.fromarray(a))
    q=O+'/'+os.path.basename(p)[5:-4]+'.webp';im.save(q,'WEBP',quality=84,method=6,alpha_quality=80);n+=os.path.getsize(q);print(os.path.basename(q),im.size,os.path.getsize(q)//1024,'KB')
print('total',n//1024,'KB')
