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
for(const [method,expect] of Object.entries({
  bazi:/乙日主逢申月.*庚（正官）在月柱透出.*日支酉/,
  ziwei:/夫妻宮的武曲、破軍.*官祿宮的天相.*破軍化祿和陀羅/,
  astro:/第7宮主月亮落第3宮/,
  vedic:/第7宮主水星落第10宮/,
  compat:/日主間木剋土.*甲方年支與乙方日支的六合、相破只涉及一方日支/,
  personality:/獨行／協作.*自己決定.*一起商量/
})){
  const {line,body}=visit(method);
  assert.match(line,expect,method+' '+line);
  assert.match(line,/不代答|不能代替任何一方表態|分數不衡量對方意願/,method);
  assert.doesNotMatch(body,/〔核准〕|口頭答應與正式核准/);
  if(method==='ziwei')assert.match(body,/田宅/);
  if(method==='astro'||method==='vedic')assert.match(body,/4宮 · /);
}
const work='我會升遷嗎？';
assert.match(visit('bazi',work).line,/職責加重/);
assert.match(visit('ziwei',work).line,/官祿宮的天相/);
for(const m of ['astro','vedic'])assert.match(visit(m,work).line,/第10宮主/);
assert.equal(visit('bazi',q,x.b,{unknown:true}).line,'');
assert.equal(visit('astro',q,c.JYWestern.compute({...x.input,unknownTime:true})).line,'');
assert.match(visit('personality','我在壓力下容易放棄嗎？').line,/不足以定傾向/);
const actual=require('./fixtures/compat-real-ui-20261021.json').list[1].chart;
assert.match(visit('compat',q,actual).line,/甲方引動乙方的夫妻宮，廉貞化忌.*反向同宮的武曲化權/);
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
