#!/usr/bin/env python3
"""題意模型訓練：questions.txt（人工標註）＋ 一批沒標註的真實問句 → JS/question-model.js

老師：bge-base-zh 句向量＋邏輯迴歸，看得懂沒見過的說法，但檔案 400MB，不能放進網頁。
學生：字元 1–3 連字＋生活詞庫的線性模型，只學老師的判斷，壓成 8 位元後約 220KB（gzip 133KB）。

  pip install onnxruntime 'tokenizers<0.23' opencc-python-reimplemented scikit-learn scipy
  python3 train.py --bge <bge-base-zh 的 ONNX 資料夾> --pool pool.txt [--extra extra.txt] [--eval test.txt]

pool.txt：一行一句，沒標註的問句，愈多愈好（2026-12-26 版用 42,497 句）。沒有就只用標註題訓練，準確度會低約 10 個百分點。
extra.txt／test.txt：格式同 questions.txt。真人原句請留在自己的電腦，不要放進 repo。
"""
import argparse,base64,collections,hashlib,json,os,re,sys,unicodedata
import numpy as np
from scipy import sparse
from scipy.optimize import minimize
from sklearn.linear_model import LogisticRegression
from lexicon import LEX

HERE=os.path.dirname(os.path.abspath(__file__)); KEYS=list(LEX); WHOLE=.45; LEXW=.5
SAME={'k':'o','p':'l'}  # 合不合＝成不成；是誰＝在哪（少見，併入相近的問法）
ASK=re.compile(r'[嗎呢？?]|什麼|怎[麼樣]|如何|為何|為什麼|為啥|哪|誰|幾(?!乎|年來|個月來|天來|次來)|多少|多久|何時|有沒有|還是|或是|或者|(.)不\1|可不可以|是否|能否|可否|運勢|該不該|運$|想知道|請問|想問')

# ── 以下四個函式和 template.js 裡的 norm／clauses／askClause／grams 必須一模一樣 ──
def norm(s):
    s=re.sub(r'\d+','0',re.sub(r'\s+','',unicodedata.normalize('NFKC',s).lower()))
    return re.sub(r'[「」『』“”"\'‘’()\[\]【】~～:：…\.。]+(?=$)','',s)
def clauses(s): return [c for c in re.split(r'[，,。；;！!\n]|(?<=[？?])',s) if c.strip()]
def ask_clause(s):
    cs=clauses(s); hit=[c for c in cs if ASK.search(c)]
    return hit[-1] if hit else (cs[-1] if cs else s)
def grams(s):
    s='^'+s+'$'; return [s[i:i+n] for n in (1,2,3) for i in range(len(s)-n+1) if s[i:i+n] not in ('^','$')]

def bag(q):
    s=norm(q); w=collections.Counter(grams(s)); k=collections.Counter(grams(norm(ask_clause(s))))
    d={g:WHOLE*(1+np.log(c)) for g,c in w.items()}; d.update({g:1+np.log(c) for g,c in k.items()}); return d
def lexrow(q):
    s=norm(q); a=norm(ask_clause(s)); r=s.replace(a,'|') if a in s else s; v=np.zeros(3*len(KEYS),np.float32)
    for i,k in enumerate(KEYS):
        ha=sum(w in a for w in LEX[k]); hr=sum(w in r for w in LEX[k]); v[3*i:3*i+3]=min(ha,1),min(max(ha-1,0),2)*.5,min(hr,2)*.6
    return v*LEXW
def matrix(qs,vocab):
    r,c,v=[],[],[]
    for i,q in enumerate(qs):
        it=[(vocab[g],x) for g,x in bag(q).items() if g in vocab]; z=np.sqrt(sum(x*x for _,x in it)) or 1
        for j,x in it: r.append(i); c.append(j); v.append(x/z)
    M=sparse.csr_matrix((v,(r,c)),shape=(len(qs),len(vocab)),dtype=np.float32)
    return sparse.hstack([M,sparse.csr_matrix(np.array([lexrow(q) for q in qs]))]).tocsr()
def fit(X,Y,w,iters,l2=2e-6):
    n,d=X.shape; k=Y.shape[1]; w=w/w.sum(); XT=X.T.tocsr()
    def f(v):
        W=v[:d*k].reshape(d,k); Z=X@W+v[d*k:]; Z-=Z.max(1,keepdims=True); P=np.exp(Z); P/=P.sum(1,keepdims=True)
        R=(P-Y)*w[:,None]; return -(w*(Y*np.log(P+1e-12)).sum(1)).sum()+l2*(W*W).sum(),np.concatenate([(XT@R+2*l2*W).ravel(),R.sum(0)])
    x=minimize(f,np.zeros(d*k+k),jac=True,method='L-BFGS-B',options=dict(maxiter=iters,maxcor=8)).x
    return x[:d*k].reshape(d,k),x[d*k:]

def read(path):
    out=[]
    for line in open(path,encoding='utf-8'):
        if '|' in line and not line.startswith('#'):
            code,q=line.strip().split('|',1); out.append((q.strip(),code.strip()))
    return out
class Teacher:
    def __init__(self,folder):
        import onnxruntime as ort
        from tokenizers import Tokenizer
        from opencc import OpenCC
        self.cc=OpenCC('t2s'); self.tok=Tokenizer.from_file(os.path.join(folder,'tokenizer.json')); self.tok.enable_truncation(96); self.tok.enable_padding()
        self.s=ort.InferenceSession(os.path.join(folder,'model.onnx'),providers=['CPUExecutionProvider']); self.names=[i.name for i in self.s.get_inputs()]
    def one(self,xs,bs=64):
        out=np.zeros((len(xs),768),np.float32); order=np.argsort([len(x) for x in xs])
        for i in range(0,len(xs),bs):
            ix=order[i:i+bs]; e=self.tok.encode_batch([self.cc.convert(xs[j]) for j in ix]); ids=np.array([k.ids for k in e],np.int64)
            f={'input_ids':ids,'attention_mask':np.array([k.attention_mask for k in e],np.int64)}
            if 'token_type_ids' in self.names: f['token_type_ids']=np.zeros_like(ids)
            h=self.s.run(None,f)[0][:,0]; out[ix]=h/np.linalg.norm(h,axis=1,keepdims=True)
        return out
    def __call__(self,xs,cache):
        key=hashlib.sha1('\n'.join(xs).encode()).hexdigest()[:12]; path=os.path.join(cache,'emb-'+key+'.npy')
        if os.path.exists(path): return np.load(path).astype(np.float32)
        E=np.hstack([self.one(xs),self.one([ask_clause(x) for x in xs])]); os.makedirs(cache,exist_ok=True); np.save(path,E.astype(np.float16)); return E

def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--bge',required=True); ap.add_argument('--pool'); ap.add_argument('--extra'); ap.add_argument('--eval',dest='test')
    ap.add_argument('--size',type=int,default=4500); ap.add_argument('--version',default='dev'); ap.add_argument('--cache',default='/tmp/jy-question-model'); ap.add_argument('--out',default=os.path.join(HERE,'../../JS/question-model.js'))
    a=ap.parse_args(); rows=read(os.path.join(HERE,'questions.txt'))+(read(a.extra) if a.extra else []); seen=set(); rows=[r for r in rows if not (r[0] in seen or seen.add(r[0]))]
    Q=[r[0] for r in rows]; labels=dict(topic=np.array([r[1][0] for r in rows]),ask=np.array([SAME.get(r[1][1],r[1][1]) for r in rows]))
    pool=[x.strip() for x in open(a.pool,encoding='utf-8') if len(x.strip())>3] if a.pool else []; test=read(a.test) if a.test else []
    teach=Teacher(a.bge); E=teach(Q,a.cache); Ep=teach(pool,a.cache) if pool else None
    soft={}
    for name,Y in labels.items():
        cls=sorted(set(Y)); tc=LogisticRegression(C=6,max_iter=4000,class_weight='balanced').fit(E,Y); hard=np.eye(len(cls))[[cls.index(y) for y in Y]]; w=np.full(len(Q),20.)
        if pool:
            P=tc.predict_proba(Ep)**1.6; P/=P.sum(1,keepdims=True); top=P.argmax(1); n=np.bincount(top,minlength=len(cls))
            soft[name]=(cls,np.vstack([P,hard]),np.concatenate([[min(1.,1200/max(n[t],1))**.6 for t in top],w]))
        else: soft[name]=(cls,hard,w)
    df=collections.Counter()
    for q in pool: df.update(set(bag(q)))
    for q in Q: df.update({g:3 for g in bag(q)})
    names=[g for g,c in df.items() if c>=6]; texts=pool+Q
    def run(vocab,iters):
        X=matrix(texts,vocab); return {k:(cls,)+fit(X,Y,w,iters) for k,(cls,Y,w) in soft.items()}
    full=run({g:i for i,g in enumerate(names)},90)
    size=np.maximum(np.abs(full['topic'][1][:len(names)]).max(1),np.abs(full['ask'][1][:len(names)]).max(1))*np.array([df[g] for g in names])**.3
    names=[names[i] for i in sorted(np.argsort(-size)[:a.size])]; vocab={g:i for i,g in enumerate(names)}; model=run(vocab,110)
    for label,data in (('train',rows),('test',test)):
        if data:
            X=matrix([d[0] for d in data],vocab)
            for i,k in enumerate(('topic','ask')):
                cls,W,b=model[k]; p=np.array(cls)[(X@W+b).argmax(1)]; g=[SAME.get(d[1][i],d[1][i]) if i else d[1][0] for d in data]; print(label,k,round(float(np.mean([x==y for x,y in zip(p,g)])),3))
                if label=='test': print('  ',[(d[0][:24],str(x),y) for d,x,y in zip(data,p,g) if x!=y][:30])
    cols,scale,bias=[],[],[]
    for k in ('topic','ask'):
        cls,W,b=model[k]
        for j in range(len(cls)): s=np.abs(W[:,j]).max()/127; cols.append(np.clip(np.round(W[:,j]/s),-127,127).astype(np.int8)); scale.append(float(f'{s:.6g}')); bias.append(round(float(b[j]),4))
    meta=dict(n=len(names),topics=''.join(model['topic'][0]),asks=''.join(model['ask'][0]),scale=scale,bias=bias); dump=lambda x:json.dumps(x,ensure_ascii=False)
    js=open(os.path.join(HERE,'template.js'),encoding='utf-8').read()
    for key,val in (('__META__',json.dumps(meta)),('__GRAMS__',dump('\n'.join(names))),('__LEX__',dump('\n'.join(k+':'+' '.join(LEX[k]) for k in KEYS))),('__WEIGHTS__',json.dumps(base64.b64encode(np.stack(cols,1).tobytes()).decode())),('__VERSION__',json.dumps(a.version))): js=js.replace(key,val)
    open(a.out,'w',encoding='utf-8').write(js); print('wrote',a.out,len(js.encode()),'bytes')
if __name__=='__main__': main()
