'use strict';
// Exercise public engines and the combined packet that the copy button uses.
const assert=require('node:assert/strict');
const env=require('./native-fixtures-20261003.cjs').environment(), c=env.ctx;
['tarot-foundation','prompt-brief','prompt-packet'].forEach(env.load);
const W=c.JYWestern,V=c.JYVedic,P=c.JYPromptPacket;
const base={utc:'1992-06-01T04:00:00Z',reference:'2026-10-03T04:00:00Z',latitude:25.03,longitude:121.56,
  civil:{date:'1992-06-01',time:'12:00',timezone:'Asia/Taipei'}};
const moment={...base,utc:base.reference,civil:{...base.civil,date:'2026-10-03'}};
let n=0;
function copy(method,chart,question){
  const body=P.build(method,chart,question);
  assert.ok(Array.from(body).length<=12000 && Buffer.byteLength(body)<=28000,'copy budget');
  assert.ok(body.includes(question) && body.includes('shopee.tw/a50h95648d'));
  assert.doesNotMatch(body,/undefined|NaN|\[object Object\]/);
  console.log('PASS',++n,method,question,Array.from(body).length);
  return body;
}
for(const house of [10,null,1]){
  const chart=W.compute({...moment,chartPurpose:'horary',horaryHouse:house});
  const h=chart.horary;
  const body=copy('astro',chart,'這次面試會不會錄取？');
  assert.match(body,/卜卦取用/);
  assert.match(body,/月亮在本座的後續動向/);
  assert.doesNotMatch(body,/【本命相位】|【行運時點與相位|【形狀與特殊條件/);
  if(house===1)assert.match(body,/雙方同一宮主/);
  if(house===null)assert.match(body,/未指定問事宮/);
  if(house===10){
    assert.ok(body.includes('第10宮'));
    assert.match(body,/金先轉向/);
    assert.match(body,/月與金三分相/);
  }
  const a=P.get(body).sourceEntries[0].chart.horary;
  assert.ok(a.timeline.events.length>0);
  const rows=c.JYNativeAnalysis.analyze('astro',chart).items;
  for(const item of rows)for(const p of item.evidence[0].aspects)
    assert.ok(h.traditionalAspects.some(e=>e.a===p.a&&e.b===p.b&&e.angle===p.angle));
  let changed=false;
  for(const p of h.traditionalAspects){
    const matches=h.timeline.events.filter(e=>[e.a,e.b].includes(p.a)&&[e.a,e.b].includes(p.b));
    if(matches.length>p.exactEvents.length)changed=true;
    for(const e of p.exactEvents){
      assert.equal(e.angle,p.angle);
      if(![0,180].includes(p.angle))assert.equal(Math.sign(W.diff(e.longitudes[p.b],e.longitudes[p.a])),
        Math.sign(W.diff(chart.planets[p.b].longitude,chart.planets[p.a].longitude)));
    }
  }
  assert.ok(changed,'must exercise multiple aspects of one pair');
}
const event=copy('astro',W.compute({...moment,chartPurpose:'event'}),'開幕當天順利嗎？');
assert.match(event,/事件時刻相位/);
assert.doesNotMatch(event,/【本命相位】|【行運時點與相位|【年度小限/);
const relocated=W.compute({...base,relocation:{latitude:51.507,longitude:-.127}});
const moved=copy('astro',relocated,'移居倫敦工作合適嗎？');
assert.ok(moved.includes('遷居參照地與原地比較')&&moved.includes('51.507'));
for(const [k,p] of Object.entries(relocated.relocated.planets)){
  assert.equal(p.longitude,relocated.planets[k].longitude);
  if(p.house!==relocated.planets[k].house)assert.ok(moved.includes(relocated.planets[k].house+'→'+p.house));
}
assert.doesNotMatch(moved,/兩顆星互相有辦法|問題能互相解/);
const clock=copy('astro',W.compute({...base,unknownTime:true}),'我適合創業嗎？');
assert.match(clock,/宮位與四角未定/);
assert.doesNotMatch(clock,/【次限推運|【年度小限/);
const option={...base,sudarsana:false,tajaka:false,transitRules:false};
const unknown=copy('vedic',V.compute({...option,unknownTime:true}),'明年我的事業如何？');
assert.match(unknown,/參照日行運星位（不定本命宮位）/);
assert.doesNotMatch(unknown,/【維姆紹塔里起運依據】|【十二宮（/);
const sampled=V.compute({...option,uncertaintyMinutes:50});
const spread=copy('vedic',sampled,'未來三年哪段時間合適創業？');
assert.ok(sampled.sensitivity.dashaTiming.currentLords.length>1);
assert.match(spread,/本命上升跨座/);
assert.match(spread,/取樣出現多組主／副／次副運/);
assert.match(spread,/分盤上升跨座/);
assert.match(spread,/行運月初取樣/);
const selected=copy('vedic',sampled,'2027及2029年適合換工作嗎？');
const snapshots=selected.split('【行運月初取樣')[1].split('【')[0];
assert.ok(snapshots.includes('2027-')&&snapshots.includes('2029-')&&!snapshots.includes('2028-'));
for(const [reference,retrograde] of [['2026-03-21T04:00:00Z',false],['2026-06-30T04:00:00Z',true]]){
  const chart=V.compute({...option,reference}),p=chart.transits.find(x=>x.planet==='Mercury');
  const lon=m=>V.astronomy(new Date(Date.parse(reference)+m*60000),base.latitude,base.longitude,'lahiri').planets.Mercury.sidereal;
  const independent=V.diff(lon(5),lon(-5))*144;
  assert.ok(Math.abs(p.speed-independent)<.00001);
  assert.equal(p.retrograde,retrograde);
  assert.notEqual(V.diff(lon(0),lon(-1440))<0,retrograde);
  console.log('PASS',++n,'Mercury',reference,p.speed);
}
console.log('astro141 passed',n);
