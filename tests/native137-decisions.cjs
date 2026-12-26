'use strict';
const assert=require('node:assert/strict');
const F=require('../JS/tarot-foundation');
const {environment,examples}=require('./native-fixtures-20261003.cjs');
const q='今晚適合請假在家嗎？';
const expected=['請假在家','不請假'];
assert.equal(F.recommendSystem(q).system,'lenormand');
assert.equal(F.recommendSystem('今晚請假會被批准嗎？').system,'liuyao');
assert.deepEqual(F.analyzeReadingQuestion('我今晚適合請假嗎，還是照常去上班？').options,['請假','照常去上班']);
assert.deepEqual(F.analyzeReadingQuestion(q).options,expected);
for(const question of [q,'今天晚上我該不該請假？','明天適合主動聯絡他嗎？','今晚請假還是照常上班？','我明天適合簽約嗎？']){
 const plan=F.routeQuestion(question).methodPlan;
 assert.equal(plan.id,'either_or',question);
 assert(plan.slots.slice(1).every(s=>s.binding.entity&&s.binding.scope),question);
}
for(const question of ['我適合創業嗎？','今晚他還是喜歡我嗎？','我今晚請假會被批准嗎？','今晚適合請假嗎？主管會同意嗎？','今晚適合請假會有影響嗎？']){
 assert(!F.analyzeReadingQuestion(question).implicitChoice,question);
}
const env=environment();
['tarot-foundation','golden-dawn-tarot','prompt-brief','prompt-packet','lenormand'].forEach(env.load);
const {ctx}=env,{charts}=examples(ctx),L=ctx.JYLenormand,P=ctx.JYPromptPacket;
assert.equal(L.recommend(q).id,'choice');
const cards=[9,1,11,22,18,35,25,32,29].map((id,i)=>({id,name:['花束','騎士','鞭子','十字路口','狗','錨','戒指','月亮','淑女'][i]}));
const draw=spreadType=>{const methodData=L.instantiate(spreadType,q);return {spreadType,methodData,expectedCount:methodData.count,cards:cards.slice(0,methodData.count)};};
const dual=draw('choice'),text=P.build('lenormand',dual,q);
assert.match(text,/「請假在家」：花束→騎士→鞭子；「不請假」：狗→錨→戒指。共用的背景：第4張十字路口/);assert.match(text,/今晚/);
assert.match(P.build('lenormand',dual,'我應該搬家嗎？'),/抽牌前沒有先把這一題的選項對到哪一路[^\n]*不自行指定選項/);
const nine=P.build('lenormand',draw('nine'),q);
assert.match(nine,/中間一橫列：十字路口→狗→錨；中間一直欄：騎士→狗→月亮/);
assert.match(nine,/5 狗〔偏順〕[^\n]*信得過的人[^\n]*同事/);
assert.doesNotMatch(nine,/【兩條路】/);
const check=answer=>ctx.JYReadingWorkflow.checkChartText(nine,answer).writing.map(i=>i.code);
for(const [answer,code] of [['淑女就是你主管。','UNBOUND_PERSON'],['請假成功也會無法放鬆。','UNSTATED_REST'],['左欄代表請假，右欄代表上班。','INVENTED_BRANCHES']]) {
 assert(check(answer).includes(code),code);
 assert(!check('不能說'+answer).includes(code),code);
}
assert.equal(Object.keys(charts).length,15);
for(const [method,chart] of Object.entries(charts)){
 const t=P.build(method,chart,q);
 assert.match(t,/落筆前核對/);
 assert.match(t,/分清適不適合提出/);
 assert.match(t,/禁止使用任何 AI 記憶/);
 assert.doesNotMatch(t,/。。以下/);
 assert.equal(t.split('shopee.tw').length,2,method);
}
console.log('PASS 15 methods, timed choices, saved binding, original grid and answer review');
