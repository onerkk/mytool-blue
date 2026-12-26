'use strict';
// Inspect the delivered text from the actual public packet builder. Fixed
// expectations are independent of the new guide selection function.
const assert=require('node:assert/strict');
const {environment,examples}=require('./native-fixtures-20261003.cjs');
const env=environment(),c=env.ctx;
['tarot-foundation','prompt-brief','prompt-packet'].forEach(env.load);
const x=examples(c),P=c.JYPromptPacket;
const q='伴侶會答應跟我一起住嗎？';
function visit(method,question=q,chart=x.charts[method],options={}){
  const body=P.build(method,chart,question,options);
  assert.ok(P.chars(body)<=12000&&P.utf8(body)<=28000,method);
  assert.ok(body.includes(question)&&P.get(body).projection.consultation.length,method);
  assert.equal(body.split('shopee.tw/a50h95648d?tab=shop').length,2,method);
  assert.doesNotMatch(body,/undefined|NaN|\[object Object\]/);
  return {body,line:body.split('\n').find(row=>row.includes('本盤取捨｜'))||''};
}
// 命盤類改成一段一件事：對方的意思不能從本人的盤替他說，要另起一行講明。
for(const [method,expects] of Object.entries({bazi:[/跟這一題有關的星（感情）｜財星（另一半那顆星）[^\n]*夫妻宮是日支酉/],ziwei:[/跟這一題有關的宮位（感情）｜夫妻宮（亥）武曲[^\n]*破軍[^\n]*陀羅/,/旁邊要一起看的｜田宅宮/],
  astro:[/跟這一題有關的宮位（感情和伴侶）｜第7宮（[^\n]*宮主月亮在雙魚第3宮/,/旁邊要一起看的｜第4宮/],vedic:[/跟這一題有關的宮位（感情和伴侶）｜第7宮（[^\n]*宮主水星坐到第10宮/,/旁邊要一起看的｜第4宮/,/代表這件事的星｜金星/]})){
  const {body}=visit(method);for(const expect of expects)assert.match(body,expect,method);
  assert.match(body,/對方那一邊｜[^\n]*不能代替對方表態/,method);assert.doesNotMatch(body,/〔核准〕|口頭答應與正式核准/);
}
{const {body}=visit('compat');assert.match(body,/彼此怎麼看對方｜男方看女方（正財）：[^\n]*女方看男方（正官）：/);assert.match(body,/容易卡住的地方｜/);assert.match(body,/對方的心意｜[^\n]*不能替對方表態/);assert.doesNotMatch(body,/〔核准〕|口頭答應與正式核准/);}
{const {body}=visit('personality');assert.match(body,/他的性情（《淵海子平》論性情）｜日主屬木/);assert.match(body,/和人相處：[^\n]*好處是[^\n]*代價是/);}
const work='我會升遷嗎？';
assert.match(visit('bazi',work).body,/問工作要分清責任變重和真的拿到職位/);assert.doesNotMatch(visit('bazi',work).body,/對方那一邊｜/);
assert.match(visit('ziwei',work).body,/跟這一題有關的宮位（工作）｜官祿宮（巳）天相/);
for(const m of ['astro','vedic'])assert.match(visit(m,work).body,/跟這一題有關的宮位（工作）｜第10宮（[^\n]*宮主/);
assert.equal(visit('bazi',q,x.b,{unknown:true}).line,'');
assert.equal(visit('astro',q,c.JYWestern.compute({...x.input,unknownTime:true})).line,'');
assert.match(visit('personality','我在壓力下容易放棄嗎？').body,/有壓力的時候：兩種都有可能/);
const actual=require('./fixtures/compat-real-ui-20261021.json').list[1].chart;
{const {body}=visit('compat',q,actual);assert.match(body,/甲方對乙方：[^\n]*破軍化祿落在乙方這個人/);assert.match(body,/乙方對甲方：[^\n]*武曲化權落在甲方的感情/);assert.match(body,/兩個人各是什麼樣的人｜\n甲方：命宮天府/);}
const zpair=question=>c.JYRelationshipCore.createZiweiPair(x.z,null,{scenarioId:'friendship',question});
const social=zpair('她會答應跟我一起參加朋友聚餐嗎？');
assert.ok(social.focusPalaces.includes('交友')&&!social.focusPalaces.includes('夫妻'));
const close=zpair('對方會願意和我接吻嗎？');
assert.ok(close.focusPalaces.includes('交友')&&close.focusPalaces.includes('夫妻'));
assert.equal(visit('compat',q,close).line,'');
const moment={...x.input,utc:x.instant,chartPurpose:'horary',horaryHouse:7,civil:{...x.input.civil,date:'2026-10-02',time:'12:00'}};
const horary=visit('astro',q,c.JYWestern.compute(moment)).line;
assert.match(horary,/本次指定第7宮/);
assert.doesNotMatch(horary,/這張本命盤/);
console.log('PASS 6 chart methods, concrete counterweights, scope, friendship vs intimacy, birth-time and horary controls');
