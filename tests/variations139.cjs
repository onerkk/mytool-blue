'use strict';
const assert=require('node:assert/strict');
const F=require('../JS/tarot-foundation'),six=require('../JS/liuyao-core'),W=require('../JS/reading-workflow');
let total=0;const failed=[];
function probe(q,ok,description){
 total++;
 if(!ok)failed.push([description,q]);
}
// Vary the participant, deadline and desired outcome independently.
for(const who of ['店家','客服','廠商','租車公司','房東'])for(const when of ['今天','這週','下月底前','明年三月前']){
 for(const what of ['會退回押金嗎','會把尾款匯給我嗎','能把訂金退給我嗎']){
  const q=who+when+what+'？',r=F.recommendSystem(q);
  probe(q,['liuyao','lenormand','liuren'].includes(r.system)&&six.focusFor(q).primary==='妻財'&&W.questionProfile(q).domain==='wealth','payment');
 }
 const q=who+when+'會回我訊息嗎？';
 probe(q,!!W.questionProfile(q).facets.message&&W.questionProfile(q).domain!=='love'&&!F.analyzeReadingQuestion(q).options.length,'reply');
}
for(const title of ['主管','同事','工程師','老闆'])for(const gender of ['男','女',''])for(const action of ['會同意調職申請嗎','會簽署合約嗎','會核准這筆補助嗎']){
 const q=gender+title+action+'？';
 probe(q,JSON.stringify(six.focusFor(q).candidates)===JSON.stringify(six.focusFor(title+action+'？').candidates)&&!W.questionProfile(q).facets.romance,'work');
}
for(const time of ['明早','下週','明天晚上','這個月','今天'])for(const verb of ['聯絡房東','提出辭呈','提交履歷','報名進修','搬家','簽約']){
 for(const ask of ['適不適合','該不該','要不要']){
  const q=time+'我'+ask+verb+'？',plan=F.analyzeReadingQuestion(q);
  probe(q,plan.options[0]===verb&&plan.options.length===2&&plan.decisionScope===time&&F.routeQuestion(q).methodPlan?.id==='either_or','option');
 }
}
for(const who of ['他','她','對方','前任','主管'])for(const action of ['喜歡我','在考慮','會聯絡我','想要復合']){
 const q=who+'還是'+action+'嗎？';
 probe(q,!F.analyzeReadingQuestion(q).options.length&&!W.questionProfile(q).asks.choice,'still');
}
for(const method of W.methods){
 const health=W.readingBoundary(method,'想知道能不能自行停藥？');
 probe(method,/聽醫師的/.test(health)&&/機率/.test(W.readingBoundary(method,'請算出中獎機率')),'limits');
}
console.log(total-failed.length,'/',total);
if(failed.length)console.log(failed.length,failed.slice(0,6),failed.slice(-5));
assert.equal(failed.length,0);
