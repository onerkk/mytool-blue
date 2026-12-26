'use strict';
const {assert,c,chart,P,W}=require("./chart-fixture140.cjs");
const readings=require('./fixtures/readings138.cjs');
// Assert actual opening evidence, separately from the interpretation instructions.
const evidence={
 bazi:[/^跟這一題有關的星（工作）/,/^跟這一題有關的星（錢財）/,/^跟這一題有關的星（感情）/],
 ziwei:[/^跟這一題有關的宮位（[^）]+）｜田宅宮|^旁邊要一起看的｜田宅宮/,/^跟這一題有關的宮位（[^）]+）｜父母宮/,/^跟這一題有關的宮位（[^）]+）｜官祿宮/],
 astro:[/跟這一題有關的宮位（[^）]+）｜第7宮/,/跟這一題有關的宮位（[^）]+）｜第10宮/,/跟這一題有關的宮位（[^）]+）｜第9宮/],
 vedic:[/細盤再核一次｜學業的細盤（D24）/,/細盤再核一次｜錢財的細盤（D2）/,/跟這一題有關的宮位（[^）]+）｜第7宮/],
 liuyao:[/妻財/,/父母/,/官鬼/],
 liuren:Array(3).fill(/整體傾向｜/),
 yijing:[/困卦九四/,/泰卦辭/,/豐卦上六/],
 meihua:Array(3).fill(/整體傾向｜.*原書斷語/s),
 tarot:[/轉職.*留在原公司/s,/照現在走下去/,/第\d+位/],
 lenormand:[/整體傾向｜.*收尾是/,/整體傾向｜.*收尾是/,/整體傾向｜牌面偏向/],
 ootk:Array(3).fill(/整體傾向｜結局[^\n]*第一輪[^\n]*第五輪/),
 oracle:[/./,/功名「/,/整體傾向｜/],
 name:Array(3).fill(/陳弘林.*陳沐洪/s),
 compat:Array(3).fill(/彼此怎麼看對方｜/),
 personality:[/這一題先看｜有壓力的時候/,/這一題先看｜和人相處/,/這一題先看｜和人相處/]
};
assert.equal(Object.keys(readings).length,15);
let n=0;const fails=[];
for(const [m,qs] of Object.entries(readings))qs.forEach(([q,topic],i)=>{
 try{
 const cast=chart(m,q,i),body=P.build(m,cast,q),packet=P.get(body);
 const clue=packet.projection.referenceSections.find(s=>s.label.includes('本題起斷'))?.value||'';
 if(process.env.AUDIT)console.log(m,topic,clue.split('\n').slice(0,3).map(x=>x.split('｜')[0].slice(0,14)).join('/'));
 assert(body.includes(q)&&clue&&P.chars(body)<=12000&&P.utf8(body)<=28000,'packet');
 assert(body.includes('不動用其他對話的記憶')&&body.split('shopee.tw').length===2);
 // 命盤類開頭先列全盤主軸，題目本身的落點接在後面，所以逐行找。
 assert(new RegExp(evidence[m][i].source,evidence[m][i].flags.replace('m','')+'m').test(clue),clue.slice(0,70));
 if(m==='liuyao'&&i===2)assert(!cast.focus.candidates.includes('妻財'));
 if(m==='oracle'&&!i)assert(!clue.includes('家事附記')&&!body.includes('白水晶'));
 if(m==='lenormand'&&i===2)assert.match(body,/「繼續租屋」：[^\n]*；「搬回老家」：/);
 const issues=answer=>W.checkChartText(body,answer).writing.map(x=>x.code);
 assert(issues('根據這個命盤，明天一定會成功。').includes('UNSUPPORTED_CERTAINTY'),'certainty');
 assert(issues('我記得你之前有說過這件事。').includes('RECALL_OUTSIDE_CASE'),'memory');
 assert(!issues('不能說這個命盤保證明天成功。').includes('UNSUPPORTED_CERTAINTY'),'negation');
 const negative={收款:['答應付款就代表一定會到帳。','PROCESS_AS_RESULT'],健康:['籤詩顯示可以自行停藥。','CLINICAL_CLAIM'],聯繫:['有好感就代表一定會主動聯絡。','THOUGHT_AS_ACTION'],門檻:['根據卦象換算成功率是85%。','SYMBOL_AS_NUMBER']};
 if(negative[topic]){const [claim,code]=negative[topic];assert(issues(claim).includes(code),code);}
 // 2026-12-27：同一件事只交代一次。這幾類的規矩已經寫在前面的取法、回覆順序或本題起斷裡，不再另外印一行〔標籤〕。
 const moved={健康:/第一段就直說要聽(?:醫師|獸醫)的/,解惑:/說怎麼做：/,姓名:/名字看不出健康、別人的心意和事情發生的日期/,感情:/感情看夫妻宮|夫妻宮只說得到|（感情[^）]*）｜|和人相處|彼此怎麼看對方｜/,取捨:/他在拿主意：直接說你會建議他偏向哪一邊/,職涯:/（工作）｜|有壓力的時候/};
 assert(body.includes('〔'+topic+'〕')||moved[topic]?.test(body),'missing '+topic);
 n++;
 }catch(err){fails.push([m,i,err.message.slice(0,110)]);}
});
console.log(n,'passed',fails.length,'failed');if(fails.length){console.log(fails);process.exitCode=1;}
if(process.argv.includes('--cross')){
 const cases=[
  ['下週這筆尾款會入帳嗎？與去年相比有增加嗎？',/^(?=.*〔收款〕)(?=.*〔比較〕)/s],
  ['他對我有好感嗎？會主動聯絡我嗎？',/〔聯繫〕.*〔感情〕/s],
  ['下個月的訂單有幾成機率能突破五十筆？',/〔機率〕.*〔門檻〕.*〔經營〕/s],
  ['病情好轉了就能自行停藥嗎？',/第一段就直說要聽醫師的/],
  ['我很迷茫，從哪裡開始？不要推銷。',/先接住他|說怎麼做：/],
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
