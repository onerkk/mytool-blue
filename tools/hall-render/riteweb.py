# 儀式算圖 → 網站素材與 META。用法 riteweb.py [pv]
import sys,os,json,re
from PIL import Image
pv=len(sys.argv)>1;P='rite/'+('pv_' if pv else '');O='/home/claude/mytool-blue/assets/hall/rite/';os.makedirs(O,exist_ok=True);M={};tot=0
for k in('ziwei','meihua','bazi','compat'):
    j=P+k+'.json'
    if not os.path.exists(j):print('no',j);continue
    m=json.load(open(j));M[k]=m
    for n in ['lit','dim']+list(m['crops']):
        f=f'{P}{k}_{n}.png'
        if not os.path.exists(f):
            if n!='dim':print('missing',f)
            continue
        i=Image.open(f);a=n not in('lit','dim');i=i.convert('RGBA' if a else 'RGB');i.save(O+f'{k}_{n}.webp','WEBP',quality=84 if not a else 88,method=6,**({'alpha_quality':95} if a else {}));tot+=os.path.getsize(O+f'{k}_{n}.webp')
        if a:
            # 裁切框換成實際像素邊界（算圖時會取整）
            W,H=Image.open(f'{P}{k}_lit.png').size;c=m['crops'][n];x0,y0=int(c[0]*W),int(c[1]*H);m['crops'][n]=[round(x0/W,5),round(y0/H,5),round((x0+i.width)/W,5),round((y0+i.height)/H,5)]
f='/home/claude/mytool-blue/JS/rite-view.js';s=open(f).read();s=re.sub(r'/\*META\*/.*?/\*END\*/',lambda _:'/*META*/'+json.dumps(M,separators=(',',':'))+'/*END*/',s,flags=re.S);open(f,'w').write(s);print({k:len(v['crops']) for k,v in M.items()},tot//1024,'KB')
