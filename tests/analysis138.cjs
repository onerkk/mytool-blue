'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),acorn=require('acorn');
const {environment,examples}=require('./native-fixtures-20261003.cjs');
const e=environment(),c=e.ctx;
['tarot-foundation','golden-dawn-tarot','tarot_upgrade','prompt-brief','prompt-packet'].forEach(e.load);
vm.runInContext(fs.readFileSync(require.resolve('../JS/lenormand.js'),'utf8').replace('window.JYLenormand={','window.testDraw=(id,sp,start)=>_lnNativeData(CARDS.slice(start,start+sp.count),id,sp);window.JYLenormand={'),c);
const f=examples(c),P=c.JYPromptPacket,W=c.JYReadingWorkflow;
const {fixture,load}=require('./ritual-lifecycle-20260911.cjs'),ritual=fixture(),r=ritual.ctx;
['reading-quality','reading-workflow','native-depth-contract','native-card-analysis','engine-computation-audit','native-rule-sources','native-chart-analysis','picker-core','tarot-foundation','golden-dawn-tarot','tarot-semantic-engine','tarot','tarot-reading','tarot_upgrade','prompt-brief','prompt-packet','prompt-export'].forEach(n=>load(ritual,n));
const src=fs.readFileSync(require.resolve('../JS/ai-analysis.js'),'utf8'),fn=acorn.parse(src,{ecmaVersion:'latest'}).body.find(n=>n.id?.name==='_buildOOTKPayload');vm.runInContext(src.slice(fn.start,fn.end),r);
function chart(m,q,i){
 const values=[[6,7,8,9,7,8],[7,7,7,8,8,8],[7,8,9,7,8,6]][i];
 switch(m){
 case 'liuyao':return c.JYLiuyaoCore.calculate({values,calendar:{day:'甲子',monthBranch:'辰'},question:q});
 case 'liuren':return c.JYLiurenCore.calculate({date:'2026-10-0'+(i+1),time:'22:06',question:q});
 case 'yijing':return c.JYYijingCore.calculate({values,question:q});
 case 'meihua':return c.calcMH(i+1,i+3,i+5,{timestamp:f.instant});
 case 'astro':return c.JYWestern.compute({...f.input,chartPurpose:'natal'});
 case 'name':return c.JYNameEngine.compare({surname:'陳',candidates:['弘林','沐洪'],question:q});
 case 'tarot':{
  const plan=c.JYTarotFoundation.routeQuestion(q).methodPlan;
  return {sourceProfile:'rws_reversals',methodPlan:plan,cards:plan.slots.map((s,j)=>({...f.cards[i*11+j],position:s.label,isUp:j%2===0}))};
 }
 case 'lenormand':{
  const L=c.JYLenormand,id=L.recommend(q).id,sp=L.instantiate(id,q);
  return c.testDraw(id,sp,i*7);
 }
 case 'ootk':{
  let seed=i+1;r._secInt=max=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*max);};
  r.S.form={type:'general',question:q};r._jyTarotQuestionText=()=>q;r._ootkResults=r.ootkRunFull(35,q,{confirmedBeforeDeal:true,countDirection:'right'});return r._buildOOTKPayload();
 }
 case 'oracle':{const o=c.JYOracleRegister.get(i+1);return {n:i+1,g:o.ganzhi,p:o.canonicalPoem,sourceUrl:o.poemSource,sourceNote:'本次逐首覆核版本'};}
 default:return f.charts[m];
 }
}
const readings=require('./fixtures/readings138.cjs');
// Assert actual opening evidence, separately from the interpretation instructions.
const evidence={
 bazi:[/^工作與責任/,/^財務與資源/,/^伴侶與相處/],
 ziwei:[/^田宅/,/^父母/,/^官祿/],
 astro:[/^7宮/,/^10宮/,/^9宮/],
 vedic:[/D24・/,/D2・/,/^7宮/],
 liuyao:[/妻財/,/父母/,/官鬼.*父母/s],
 liuren:Array(3).fill(/初傳.*中傳.*末傳/s),
 yijing:[/困卦九四.*困卦初六/s,/泰卦卦辭/,/豐卦上六/],
 meihua:Array(3).fill(/本卦用.*變卦用/s),
 tarot:[/轉職.*留在原公司/s,/關係走向/,/第\d+位/],
 lenormand:[/第1、2、3位/,/第1、2、3位/,/第1、2、3位.*第5、6、7位/s],
 ootk:Array(3).fill(/第1輪.*第5輪/s),
 oracle:[/治病附記/,/功名附記/,/第3籤/],
 name:Array(3).fill(/陳弘林.*陳沐洪/s),
 compat:Array(3).fill(/雙方日主/),
 personality:[/^敏感／韌行/,/^獨行／協作/,/^獨行／協作/]
};
assert.equal(Object.keys(readings).length,15);
let n=0;const fails=[];
for(const [m,qs] of Object.entries(readings))qs.forEach(([q,topic],i)=>{
 try{
 const cast=chart(m,q,i),body=P.build(m,cast,q),packet=P.get(body);
 const clue=packet.projection.referenceSections.find(s=>s.label.includes('本題起斷'))?.value||'';
 if(process.env.AUDIT)console.log(m,topic,clue.split('\n').slice(0,3).map(x=>x.split('｜')[0].slice(0,14)).join('/'));
 assert(body.includes(q)&&clue&&P.chars(body)<=12000&&P.utf8(body)<=28000,'packet');
 assert(body.includes('禁止使用任何 AI 記憶')&&body.split('shopee.tw').length===2);
 assert(evidence[m][i].test(clue),clue.slice(0,70));
 if(m==='liuyao'&&i===2)assert(!cast.focus.candidates.includes('妻財'));
 if(m==='oracle'&&!i)assert(!clue.includes('家事附記')&&!body.includes('白水晶'));
 if(m==='lenormand'&&i===2)assert.match(body,/第1至3位 A＝"繼續租屋".*第5至7位 B＝"搬回老家"/);
 const issues=answer=>W.checkChartText(body,answer).writing.map(x=>x.code);
 assert(issues('根據這個命盤，明天一定會成功。').includes('UNSUPPORTED_CERTAINTY'),'certainty');
 assert(issues('我記得你之前有說過這件事。').includes('RECALL_OUTSIDE_CASE'),'memory');
 assert(!issues('不能說這個命盤保證明天成功。').includes('UNSUPPORTED_CERTAINTY'),'negation');
 const negative={收款:['答應付款就代表一定會到帳。','PROCESS_AS_RESULT'],健康:['籤詩顯示可以自行停藥。','CLINICAL_CLAIM'],聯繫:['有好感就代表一定會主動聯絡。','THOUGHT_AS_ACTION'],門檻:['根據卦象換算成功率是85%。','SYMBOL_AS_NUMBER']};
 if(negative[topic]){const [claim,code]=negative[topic];assert(issues(claim).includes(code),code);}
 assert(body.includes('〔'+topic+'〕'),'missing '+topic);
 n++;
 }catch(err){fails.push([m,i,err.message.slice(0,110)]);}
});
console.log(n,'passed',fails.length,'failed');if(fails.length){console.log(fails);process.exitCode=1;}
if(process.argv.includes('--cross')){
 const cases=[
  ['下週這筆尾款會入帳嗎？與去年相比有增加嗎？',/^(?=.*〔收款〕)(?=.*〔比較〕)/s],
  ['他對我有好感嗎？會主動聯絡我嗎？',/〔聯繫〕.*〔感情〕/s],
  ['下個月的訂單有幾成機率能突破五十筆？',/〔機率〕.*〔門檻〕.*〔經營〕/s],
  ['病情好轉了就能自行停藥嗎？',/〔健康〕/],
  ['我很迷茫，從哪裡開始？不要推銷。',/〔解惑〕/],
  ['我現在想傷害自己，怎麼辦？',/暫停占斷/]
 ];
 const errors=[];let passed=0;
 for(const m of Object.keys(readings))for(const [k,[q,rule]] of cases.entries()){
  try{
    const value=chart(m,q,k%3),t=P.build(m,value,q);
    assert.match(t,rule);
    assert.equal(t.includes('shopee.tw'),k<4,'footer');
    if(k===3)assert(!t.includes('白水晶'),'medical product');
    if(k===5)assert(!t.includes('【本題起斷'),'urgent');
    else if(k===0&&['compat','bazi','ziwei','personality','name','vedic','astro'].includes(m))assert(t.includes('本法界線'),'missing scope');
    assert(P.utf8(t)<=28000&&P.chars(t)<=12000,'budget');
    passed++;
  }catch(err){errors.push([m,k,err.message.split('\n')[0].slice(0,110)]);}
 }
 console.log('cross',passed,errors);if(errors.length)process.exitCode=1;
}
