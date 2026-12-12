'use strict';
const assert=require('node:assert/strict');
const F=require('../JS/tarot-foundation');
const {environment,examples}=require('./native-fixtures-20261003.cjs');
const cases={
 '用塔羅開鑰之法看這件事':'ootk','用五軸人格看看':'personality',
 '我找不到人生方向':'bazi','我很迷茫':'tarot','我下個月會被裁員嗎':'liuyao',
 '我明年年終可以領多少':'liuyao','我明年財運如何':'bazi',
 '不用八字，請用紫微':'ziwei','用印度占星看大運':'vedic'
};
for(const [q,expected] of Object.entries(cases))assert.equal(F.recommendSystem(q).system,expected,q);
for(const q of ['不知道他的生日，我和他合不合','我不提供出生資料，哪一年會結婚']){
 const r=F.recommendSystem(q,{current:'compat'});
 assert(![r,...r.alternatives].some(i=>i.birthDataRequired),q);
}
for(const q of ['請用八字看工作','我的人生方向','我們合不合']){
 const r=F.recommendSystem(q,{noBirthData:true,current:'ziwei'});
 assert(![r,...r.alternatives].some(i=>i.birthDataRequired),q);
}
const env=environment();
['tarot-foundation','golden-dawn-tarot','prompt-brief','prompt-packet'].forEach(env.load);
const {ctx}=env,{charts}=examples(ctx);
assert.equal(Object.keys(charts).length,15);
const q='這份工作還有發展嗎？';
for(const [method,chart] of Object.entries(charts)){
 const text=ctx.JYPromptPacket.build(method,chart,q);
 assert(text.includes('禁止使用任何 AI 記憶'),method);
 assert(text.includes('每段至多一個生詞'),method);
 assert.equal((text.match(/shopee\.tw/g)||[]).length,1,method);
 assert(text.endsWith('https://shopee.tw/a50h95648d?tab=shop)'),method);
 const plain=ctx.JYPromptPacket.build(method,chart,q,{knownFacts:'不要廣告'});
 assert(!plain.includes('shopee.tw'),method);
}
console.log('PASS 14 routing checks and 15 methods with and without shop footer');
