# desk.py 的算圖 → 網站素材（assets/desk/*.webp）。用法：python3 deskweb.py <算圖資料夾> [項目…]
import sys,os
import numpy as np
from PIL import Image
def blur(a,s):
    """環狀高斯模糊（頭尾相接，才不會破壞可重複的邊）"""
    f=np.fft.fftfreq(a.shape[0])[:,None]**2+np.fft.rfftfreq(a.shape[1])[None,:]**2;return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*f),a.shape)
D=sys.argv[1];only=sys.argv[2:];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','desk');TEX='/home/claude/assets3d/tex/'
want=lambda n:(not only or n in only) and (n=='wood' or os.path.exists(f'{D}/{n}.png'))
def save(im,n,q=82,**k): f=f'{OUT}/{n}.webp';im.save(f,quality=q,method=6,**k);print(n,im.size,os.path.getsize(f)//1024,'KB')
def seamless(a,c):
    """右下多出的 c 像素疊回左上，成為可重複的方塊"""
    t=np.linspace(0,1,c);w=(t*t*(3-2*t));b=a[:-c].copy();b[:c]=b[:c]*w[:,None,None]+a[-c:]*(1-w)[:,None,None];d=b[:,:-c].copy();d[:,:c]=d[:,:c]*w[None,:,None]+b[:,-c:]*(1-w)[None,:,None];return d
if want('paper'):
    # 3 倍圖；切片：左右 .30、上 .40、下 .56 單位（90/120/168 px）。中間挖空，紙面由 tile 鋪
    im=Image.open(f'{D}/paper.png').convert('RGBA');a=np.asarray(im).copy();H,W=a.shape[:2];l,t,b=90,120,168;a[t+2:H-b-2,l+2:W-l-2]=0
    im=Image.fromarray(a).resize((W*2//3,H*2//3),Image.LANCZOS);save(im,'sheet',84,alpha_quality=90)
if want('tile'):
    a=np.asarray(Image.open(f'{D}/tile.png').convert('RGB')).astype(np.float32);a=seamless(a[40:1080,40:1080],160)       # 880×880＝440 CSS px
    low=np.stack([blur(a[...,k],120) for k in range(3)],-1);ref=a.mean((0,1));a=a-(low-ref)*.75
    if os.path.exists(f'{D}/paper.png'):   # 顏色對齊紙邊內側，接縫處才看不出來
        p=np.asarray(Image.open(f'{D}/paper.png').convert('RGB')).astype(np.float32);H,W=p.shape[:2];e=np.concatenate([p[160:H-200,92:110].reshape(-1,3),p[160:H-200,W-110:W-92].reshape(-1,3)]).mean(0);a=a*(e/a.mean((0,1)));print('paper',e.round())
    save(Image.fromarray(np.clip(a,0,255).astype(np.uint8)),'tile',74)
if want('wood'):
    a=np.asarray(Image.open(TEX+'rosewood_veneer1_diff.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255;a=a**1.25*np.array([.62,.40,.30]);save(Image.fromarray(np.clip(a*255,0,255).astype(np.uint8)).resize((768,768),Image.LANCZOS),'wood',70)
for n,s,q in (('plaque',2/3,86),('board',2/3,86),('brush',2/3,84),('pen',2/3,84),('tea',2/3,84),('seal',2/3,84)):
    if want(n):
        im=Image.open(f'{D}/{n}.png').convert('RGBA');im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
        if n in ('brush','pen','tea','seal'):   # 夜裡宮燈下，器物不會這麼亮
            a=np.asarray(im).astype(np.float32);a[...,:3]*=np.array([.80,.72,.62]);im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
        save(im,n,q,alpha_quality=88)
