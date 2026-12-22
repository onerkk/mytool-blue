# 算圖成品 → 網站用 webp，並把內容雜湊寫進 JS（快取失效用）。用法 web.py
import sys,os,hashlib,re,glob
from PIL import Image,ImageFilter
Image.MAX_IMAGE_PIXELS=None
O='/home/claude/mytool-blue/assets/hall/';R='rend/';T=[0]
def sv(im,n,q=80,**k): im.save(O+n,'WEBP',quality=q,method=6,**k);T[0]+=os.path.getsize(O+n);print(n,im.size,os.path.getsize(O+n)//1024,'KB')
sharp=lambda i,a=45:i.filter(ImageFilter.UnsharpMask(1.1,a,2))
def ex(n):return os.path.exists(R+n)
for i in range(4):
    if ex(f'lit_{i}.png'):sv(sharp(Image.open(R+f'lit_{i}.png').convert('RGB')),f'lit-{i}.webp',86)
if ex('dim.png'):sv(Image.open(R+'dim.png').convert('RGB'),'dim.webp',72)
else:
    # 正式的未點燈全景還沒算好時，先用點燈版壓暗代替
    o=Image.new('RGB',(2560,725))
    if all(ex(f'lit_{i}.png') for i in range(4)):
        for i in range(4):o.paste(Image.open(R+f'lit_{i}.png').convert('RGB').resize((640,725),Image.LANCZOS),(i*640,0))
        sv(o.point(lambda v:int(v*.44)),'dim.webp',72)
if ex('gateA.png'):
    a=Image.open(R+'gateA.png').convert('RGBA');w,h=a.size
    c=a.crop((round(w*.2757),0,round(w*.7243),h));s=1700/h;sv(sharp(c.resize((round(c.width*s),1700),Image.LANCZOS)),'gate-m.webp',90,alpha_quality=88);s=2300/w;sv(sharp(a.resize((2300,round(h*s)),Image.LANCZOS)),'gate-w.webp',78,alpha_quality=86)
if ex('gateB.png'):b=Image.open(R+'gateB.png').convert('RGBA');sv(sharp(b.resize((600,round(b.height*600/b.width)),Image.LANCZOS)),'gate-open.webp',82,alpha_quality=95)
for f in sorted(glob.glob(R+'bay-*.png')):sv(sharp(Image.open(f).convert('RGB'),35),os.path.basename(f)[:-4]+'.webp',80)
NM={1:'name',2:'personality',3:'vedic',4:'western',5:'compat',6:'ziwei',7:'bazi',8:'tarot',9:'ootk',10:'lenormand',11:'oracle',12:'liuyao',13:'yijing',14:'meihua',15:'liuren'}
for k,n in NM.items():
    f=R+f'bay-{k}.png'
    if ex(f'bay-{k}.png'):i=Image.open(f).convert('RGB');w,h=i.size;s0=int(w*.86);y=int(h*(.10 if k in(9,14,4,1) else .16));x=(w-s0)//2;sv(sharp(i.crop((x,y,x+s0,y+s0)).resize((420,420),Image.LANCZOS),30),f'card-{n}.webp',80)
def H(p):
    h=hashlib.sha1()
    for f in sorted(glob.glob(p)):h.update(open(f,'rb').read())
    return h.hexdigest()[:8]
J='/home/claude/mytool-blue/JS/'
for f,p in (('hall.js',O+'*.webp'),('rite-view.js',O+'rite/*.webp')):
    s=open(J+f).read();s=re.sub(r"V='[0-9a-f]+'","V='"+H(p)+"'",s,count=1);open(J+f,'w').write(s)
c='/home/claude/mytool-blue/CSS/hall.css';s=open(c).read();s=re.sub(r"bay-(\d+)\.webp(\?v=\w+)?",lambda m:f"bay-{m[1]}.webp?v="+H(O+'*.webp'),s);open(c,'w').write(s)
print('total',T[0]//1024,'KB')
