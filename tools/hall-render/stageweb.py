# 檯面底圖 → 網站素材與 real-stage-meta.mjs。用法 stageweb.py [pv]
import sys,os,json,hashlib
from PIL import Image
pv='pv_' if len(sys.argv)>1 else '';O='/home/claude/mytool-blue/assets/hall/stage/';os.makedirs(O,exist_ok=True);M={};tot=0
for k in ('tarot','lenormand','ootk','oracle','coins','yarrow'):
    src=None
    for t in (('',) if not pv else ('','pv_')):
        if os.path.exists(f'stage/{t}{k}.json') and any(os.path.exists(f'stage/{t}{k}_{n}.png') for n in 'A'):src=t;break
    if src is None:print('no',k);continue
    m=json.load(open(f'stage/{src}{k}.json'));m['files']={}
    for n in ('A','B','Aw','Bw'):
        f=f'stage/{src}{k}_{n}.png'
        if not os.path.exists(f):continue
        i=Image.open(f).convert('RGB');d=O+f'{k}_{n}.webp';i.save(d,'WEBP',quality=85,method=6);m['files'][n]=hashlib.md5(open(d,'rb').read()).hexdigest()[:8];tot+=os.path.getsize(d)
    for q in ('key',):m[q]['pos']=[round(v,3) for v in m[q]['pos']]
    if k=='oracle':m['front']=[3.95,6.3];m['table']=[8.5,4.9,1]
    if k=='coins':m['table']=[21,15,1];m['front']=[8,2]
    if k=='yarrow':m['table']=[6,4.28,1];m['front']=[3.08,.6]
    M[k]=m
import re
ST={}
for k,n in (('tarot','B'),('lenormand','B'),('ootk','A'),('oracle','B'),('coins','A'),('yarrow','A')):
    if k in M and n in M[k]['files']:
        q=M[k]['shots'][n];z=lambda p:[round(p[0],4),round(-p[2],4),round(p[1],4)]
        ST[k]=dict(aspect=M[k]['aspect'],vfov=q['vfov'],eye=z(q['eye']),at=z(q['at']),table=0,quads={},crops={},shot=n,v=M[k]['files'][n])
f='/home/claude/mytool-blue/JS/rite-view.js';s=open(f).read();s=re.sub(r'/\*STAGE\*/.*?/\*SEND\*/',lambda _:'/*STAGE*/'+json.dumps(ST,separators=(',',':'))+'/*SEND*/',s,flags=re.S);open(f,'w').write(s)
V=hashlib.md5(open(O+'env.hdr','rb').read()).hexdigest()[:8]
CV=hashlib.md5(b''.join(open(O+f'coin_{n}.webp','rb').read() for n in ('f','b','fn','bn'))).hexdigest()[:8]
open('/home/claude/mytool-blue/JS/real-stage-meta.mjs','w').write('// 由 tools/hall-render/stageweb.py 產生：鏡頭、燈光與底圖雜湊，請勿手改\nexport const V='+json.dumps(V)+';\nexport const COIN_V='+json.dumps(CV)+';\nexport const META='+json.dumps(M,separators=(',',':'),ensure_ascii=False)+';\n')
print({k:v['files'] for k,v in M.items()},tot//1024,'KB')
