import numpy as np,cv2,os
n=768;A=np.load('/tmp/coin_alb.npy');m=A[...,3]>.5;fc=A[...,:3];rng=np.random.default_rng(4)
yy,xx=np.mgrid[0:n,0:n];x=(xx-n/2+.5)/(n/2.02);y=(yy-n/2+.5)/(n/2.02);r=np.hypot(x,y);sq=np.maximum(abs(x),abs(y))
def fb(s,o=5,g=.6):
    z=np.zeros((n,n),np.float32);a=1
    for k in range(o):q=max(2,int(s*2**k));z+=a*cv2.resize(rng.random((q,q)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC);a*=g
    return (z-z.min())/(z.max()-z.min())
ss=lambda a,b,t:np.clip((t-a)/(b-a),0,1)**2*(3-2*np.clip((t-a)/(b-a),0,1))
w1=(fb(9,3)-.5)*.02;rim=ss(.845,.875,r+w1*.4);inn=1-ss(.285,.312,sq+w1*.3);d1=np.hypot(x,y-.52);d2=np.hypot(x,y-.435);moon=ss(.0,.025,np.minimum(.175-d1,d2-.158)+w1*.3);up=np.clip(rim+inn+moon,0,1)
wear=fb(5,7,.72);fine=fb(70,3);scr=np.zeros((n,n),np.float32)
for i in range(120):p=rng.integers(0,n,2);a=rng.random()*6.28;L=rng.integers(20,240);cv2.line(scr,(int(p[0]),int(p[1])),(int(p[0]+np.cos(a)*L),int(p[1]+np.sin(a)*L)),float(rng.random()**2),1,cv2.LINE_AA)
hb=.018+.029*up+(wear-.5)*.003+(fine-.5)*.0014-scr*.0022
edge=cv2.GaussianBlur(up.astype(np.float32),(0,0),9)-up;grime=np.clip(edge*2.0,0,1)*(1-up)
bright=np.percentile(fc[m],93,axis=0);dark=np.percentile(fc[m],7,axis=0);k=np.clip(up*.42+(wear-.5)*1.7+.34+(fine-.5)*.35+scr*.4-grime*.55,0,1)[...,None];ab=dark*(1-k)+bright*k
def nm(h,s):
    h=cv2.GaussianBlur(h.astype(np.float32),(0,0),.8);gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*(n/2.02)*s;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*(n/2.02)*s;N=np.dstack([-gx,gy,np.ones_like(h)]);N/=np.linalg.norm(N,axis=2,keepdims=True);return ((N*.5+.5)*255).astype(np.uint8)
def srgb(a):a=np.clip(a,0,1);return (np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055)*255).astype(np.uint8)
O='/home/claude/mytool-blue/assets/hall/stage/';S=512
def save(f,i,q):cv2.imwrite(O+f,cv2.resize(i,(S,S),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,q]);return cv2.imread(O+f)
cv2.imwrite('/tmp/th/t.png',np.hstack([save('coin_b.webp',srgb(ab)[...,::-1],88),save('coin_bn.webp',nm(hb,1.3)[...,::-1],86)]));print(os.path.getsize(O+'coin_b.webp'),os.path.getsize(O+'coin_bn.webp'))
