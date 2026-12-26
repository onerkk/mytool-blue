'use strict';
/* 題目問家人時，這張盤是誰的。
 * 1 題意：誰是主角（兒子考不考得上＝兒子；兒子肯不肯聽我的＝兩個人之間）
 * 2 排的是家人的盤：直接照那個人的盤答，「他」說清楚是誰，畫面上不能叫成「你」
 * 3 排的是自己的盤：不拿自己的運勢頂替家人的結果，並告訴他怎麼做比較準
 * 4 使用者自己選過就照他選的；沒選用年紀推 */
const assert=require('node:assert/strict'),{environment}=require('./native-fixtures-20261003.cjs'),F=require('../JS/first-look.js');
const {ctx:c}=environment();if(!c.JYPromptPacket)require('node:vm').runInContext(require('node:fs').readFileSync(require('node:path').resolve(__dirname,'../JS/prompt-packet.js'),'utf8'),c);
const P=c.JYPromptPacket,W=c.JYReadingWorkflow,who=q=>W.questionProfile(q).about?.who||'';
for(const [q,want] of [['兒子考高中會上第一志願嗎？','兒子'],['我女兒適合讀理工嗎','女兒'],['我妹會不會離婚','妹'],['老公的生意明年會好嗎','老公'],['媽媽的身體會好起來嗎','媽媽'],['我弟弟什麼時候會結婚','弟弟'],['兒子今年考高中，會上第一志願嗎？','兒子'],
  ['老公會不會愛我',''],['女兒肯不肯聽我的',''],['我該讓兒子轉學嗎',''],['我跟我爸會和好嗎',''],['弟弟欠我的錢會還嗎',''],['我什麼時候會有孩子',''],['這個女孩子喜歡我嗎',''],['我適合當老師嗎',''],['兒子沉迷手機講不聽怎麼辦',''],['寶寶取什麼名字比較好',''],['貓咪不見了找得回來嗎',''],['結婚十年了感覺像室友還有救嗎','']])assert.equal(who(q),want,q);
const o={timezoneOffset:8,trueSolarTime:false,dayBoundaryMode:'MIDNIGHT_00',referenceDate:'2026-12-27T04:00:00Z'};
const bz=(y,sex='female')=>{const b=c.computeBazi(y,6,7,10,20,sex,o);c.enhanceBazi(b);return b;},zw=(y,sex='female')=>c.computeZiwei(y,6,7,10,sex,{minute:20,timezoneOffset:8,referenceDate:o.referenceDate});
const inp=y=>({utc:y+'-06-07T02:20:00.000Z',reference:o.referenceDate,latitude:25.04,longitude:121.54,civil:{timezone:'Asia/Taipei',date:y+'-06-07',time:'10:20'}});
const chart={bazi:bz,ziwei:zw,astro:y=>c.JYWestern.compute({...inp(y),chartPurpose:'natal'}),vedic:y=>c.JYVedic.compute(inp(y))};
const q='兒子考高中會上第一志願嗎？';let n=0;
for(const m of Object.keys(chart)){
  // 十五歲的盤：是兒子的
  const kid=P.build(m,chart[m](2011),q),k=F.read(kid,m);
  assert.ok(kid.includes(JSON.stringify(q)),m);assert.match(kid,/這張盤排的是他兒子的生辰，現在滿15歲/,m);assert.match(kid,/整體傾向｜/,m);assert.match(kid,/跟這一題有關的(?:星|宮位)（(?:考試|學校)[^）]*）/,m);assert.match(kid,/給一件兒子自己做得到的事，再給一件他能幫兒子做的事/,m);assert.match(kid,/替兒子選的/,m);
  assert.equal(k.who,'兒子',m);assert.doesNotMatch([k.lead,k.detail||'',...k.rows.map(r=>r.head+r.text)].join('\n').replace(/「[^」]*」/g,'').replace(/你對照/g,''),/你/,m+' 畫面上還叫成你');
  // 四十六歲的盤：是問的人自己的，不能說兒子會不會上
  const own=P.build(m,chart[m](1980),q),s=F.read(own,m);
  assert.match(own,/這張盤排的是他自己的生辰，現在滿46歲，問的卻是兒子的事/,m);assert.doesNotMatch(own,/整體傾向｜/,m);assert.match(own,/看不出兒子自己的結果/,m);assert.match(own,/改排兒子的生辰，或就這件事另外起一卦/,m);
  assert.equal(s.tag.name,'換張盤',m);assert.match(s.lead,/看不出兒子自己的結果/,m);
  // 他選過就照他選的
  assert.match(P.build(m,chart[m](1980),'老公今年財運如何',{birthOwner:'other'}),/這張盤排的是他老公的生辰/,m);assert.match(P.build(m,chart[m](1980),'老公今年財運如何',{birthOwner:'self'}),/問的卻是老公的事/,m);
  assert.doesNotMatch(P.build(m,chart[m](1980),'我今年財運如何'),/這張盤排的是/,m);n+=6;
}
// 自己的身體不可以說成「家人的病情」；家人的病才那樣說
{const mine=F.read(P.build('bazi',bz(1980),'我最近身體不好，會好轉嗎？'),'bazi'),mom=F.read(P.build('bazi',bz(1980),'媽媽的病會好嗎？'),'bazi');assert.doesNotMatch(mine.lead,/家人/);assert.match(mine.lead,/看不出是什麼病/);assert.match(mom.lead,/看不出家人的病情/);}
// 六歲以下的孩子：不把珠串推給小孩戴
assert.match(P.build('bazi',bz(2023),'女兒以後適合走什麼路？'),/孩子還小，不給他戴珠串/);
console.log('chart owner ok',n);
