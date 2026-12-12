'use strict';
const assert=require('node:assert/strict');
const F=require('../JS/tarot-foundation'),W=require('../JS/reading-workflow');
const failures=[];
let total=0;
function check(q,pass){total++;if(!pass)failures.push(q);}
for(const object of ['手錶','手機','錢包','證件','護照','鑰匙'])for(const verb of ['弄丟了','丟了','不見了','掉了','找不到了']){
 const q='我的'+object+verb+'，還有機會找回嗎？';
 check(q,W.questionProfile(q).facets.lost&&F.recommendSystem(q).system==='liuren');
}
for(const subject of ['工作','信心','方向','動力','希望','安全感','收入','自信','目標','熱情'])for(const verb of ['丟了','不見了','找不到了']){
 const q='我的'+subject+verb+'，該怎麼辦？';
 check(q,!W.questionProfile(q).facets.lost&&F.recommendSystem(q).system!=='liuren');
}
for(const q of ['股票跌掉了怎麼辦？','工作丟了怎麼辦？','失去了信心，找不到出口。','這段感情的熱情不見了','我覺得自己快要失去方向了'])check(q,!W.questionProfile(q).facets.lost&&F.recommendSystem(q).system!=='liuren');
for(const method of W.methods){
 const q='我的職涯如何？',base='只憑本次資料還看不到明確結果。';
 const review=(question,answer)=>W.review({method,question,answer}).issues.filter(x=>/^(SHOP_|BRACELET_|PRODUCT_)/.test(x.code));
 check(method+' no sale',!review(q+'不要推銷',base).length);
 check(method+' opt out',review(q+'不要推銷',base+W.singleFooter).some(x=>x.code==='SHOP_DECLINED'));
 check(method+' footer',!review(q,base+'\n'+W.singleFooter).length);
 check(method+' duplicate',review(q,base+'\n'+W.singleFooter+'\n'+W.singleFooter).some(x=>x.code==='SHOP_ORDER'));
}
console.log(total-failures.length,'/',total,failures.slice(0,8),failures.slice(-3));assert.equal(failures.length,0);
