'use strict';
// Reproduce prompts from synthetic examples. Only an explicit directory is used for I/O.
// node tests/samples142.cjs <new folder>     (readers write one matching .txt per file under out/)
// node tests/samples142.cjs <folder> review
const {P,W,chart,c,assert}=require('./chart-fixture140.cjs');
const path=require('node:path'),fs=require('node:fs');
// node tests/samples142.cjs --replay checks the archived answers against freshly built prompts.
const archive=process.argv[2]==='--replay'?fs.readFileSync(path.resolve(__dirname,'../docs/samples142.md'),'utf8'):'';
const root=process.argv[2]&&path.resolve(process.argv[2]),review=!!archive||process.argv[3]==='review';
assert.ok(root,'Pass an output directory');
if(!review)for(const d of ['in','out'])fs.mkdirSync(path.join(root,d),{recursive:true});
const instant='2026-10-02T04:00:00Z';
const opts={timezoneOffset:8,trueSolarTime:false,dayBoundaryMode:'MIDNIGHT_00',referenceDate:instant};
const a=c.computeBazi(1991,5,15,10,30,'male',opts),b=c.computeBazi(1992,10,7,16,30,'female',opts);
c.enhanceBazi(a);
c.enhanceBazi(b);
const input={utc:'1991-05-15T02:30:00Z',reference:instant,latitude:25.04,longitude:121.54,civil:{date:'1991-05-15',time:'10:30',timezone:'Asia/Taipei'}};
const charts={bazi:a,ziwei:c.computeZiwei(1991,5,15,10,'male',{minute:30,referenceDate:instant}),
  astro:c.JYWestern.compute({...input,chartPurpose:'natal'}),vedic:c.JYVedic.compute(input),
  compat:c.BaziSuiteCore.createCompatibility(a,b,{scenarioId:'couple'}),personality:c.BaziSuiteCore.buildPersonality(a,{})};
const cases={
'lenormand':[0,'伴侶願意談新的親密方式，這能看出對方以後也願意實際參與嗎？'],
'lenormandB':[0,'伴侶願意談新的親密方式，這能看出對方以後也願意實際參與嗎？'],
'tarot':[1,'同事願意幫我代班嗎？這跟主管能不能准假有什麼差別？'],
'ootk':[1,'這次面試能錄取嗎？'],
'oracle':[1,'這筆尾款這個月有機會拿到嗎？'],
'liuyao':[0,'月底以前，這筆尾款能實際到帳嗎？'],
'liuren':[1,'朋友會答應我的邀約，週末一起出遊嗎？'],
'meihua':[2,'我在猶豫要不要搬到外縣市接新工作，先看搬過去的發展。'],
'yijing':[0,'這份合作現在還卡著，有機會談成嗎？'],
'astro':[0,'我在親密關係中，怎樣的溝通方式比較適合我？'],
'vedic':[0,'我適合靠進修轉職嗎？'],
'bazi':[0,'我適合接下帶人的職務嗎？我最在意的是長期做會不會吃力。'],
'ziwei':[0,'近期接到的工作變多，我會因此獲得升遷嗎？'],
'compat':[0,'如果我們住在一起，最需要磨合的是哪件事？'],
'personality':[0,'我在團隊中習慣自己決定，還是找人商量？'],
'name':[0,'陳弘林、陳沐洪哪個在電話中比較順口？數理也請簡短比較。']
};
for(const [id,[i,q]] of Object.entries(cases)){
  const m=id.replace(/B$/,'');
  const cast=m==='lenormand'?{spreadType:'five',cards:(id==='lenormand'?[20,23,14,19,36]:[20,2,14,25,33]).map(id=>({id}))}:charts[m]||chart(m,q,i);
  const t=P.build(m,cast,q),file=path.join(root,'in',id+'.txt');
  assert.ok(/本盤取捨｜|整體傾向｜|主讀的斷語｜/.test(t),id);
  if(!review){fs.writeFileSync(file,t,{flag:'wx'});console.log(id,t.length);continue;}
  const answer=archive?archive.split('<!-- sample142 '+id+' -->\n')[1].split('<!-- end142 -->')[0]:fs.readFileSync(path.join(root,'out',id+'.txt'),'utf8');
  const result=W.checkChartText(t,answer);
  const problems=[...result.issues,...result.writing,...result.guidance];
  const same=archive?archive.includes(t.split('本盤取捨｜')[1].split('\n')[0]):fs.readFileSync(file,'utf8')===t;
  console.log(id,answer.length,'footer',answer.split('shopee.tw').length-1,'matches',same,problems.map(x=>x.code));
  if(!same||answer.split('shopee.tw').length!==2||problems.length)process.exitCode=1;
}
