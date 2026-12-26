'use strict';
const assert = require('node:assert/strict');
const {environment} = require('./native-fixtures-20261003.cjs');
const e = environment(), c = e.ctx;
['tarot-foundation', 'prompt-brief', 'prompt-packet'].forEach(e.load);
const P = c.JYPromptPacket, core = c.BaziSuiteCore;
const instant = '2026-10-02T04:00:00Z';
function cast(y,m,d,h,min,gender='male',referenceDate=instant) {
  const b = c.computeBazi(y,m,d,h,min,gender,{timezoneOffset:8,dayBoundaryMode:'MIDNIGHT_00',referenceDate});
  c.enhanceBazi(b);
  return b;
}
const b = cast(1983,8,25,14,55), bb = cast(1994,6,20,23,26,'female');
const question = '我明年適合管理團隊嗎？';

// Structural fixtures isolate the month branch. These are not calendar dates.
const branches = '子丑寅卯辰巳午未申酉戌亥';
const edges = ['寅巳','巳申','申寅','丑戌','戌未','未丑','子卯','卯子','辰辰','午午','酉酉','亥亥'];
for (const m of branches) for (const y of branches) {
  const res = c.JYBaziClassical.compute({dm:'甲',pillars:{
    year:{gan:'甲',zhi:y},month:{gan:'丙',zhi:m},day:{gan:'甲',zhi:'子'},hour:{gan:'戊',zhi:'辰'}
  }});
  const r = res.branchBreaks.find(v=>v.pillar==='year');
  assert.equal(r.xingFromMonth,edges.includes(m+y),m+y);
  assert.equal(r.xingToMonth,edges.includes(y+m),m+y);
  assert.equal(r.xing,edges.includes(m+y)||edges.includes(y+m),m+y);
}
const annual = P.build('bazi',b,question);
for (const needle of ['官殺（工作、職位、壓力）','庚乙相合（貼著）','2027丁未（','丙辰，2019-05']) assert.ok(annual.includes(needle),needle);
assert.match(P.build('bazi',b,'今年每月財運如何？'),/往後十二個月（節氣換月，日期是起點）｜9\/[78] /);
assert.doesNotMatch(P.build('bazi',b,'我這輩子適合做生意嗎？'),/往後十二個月/);
const partial = P.build('bazi',b,'我沒時辰，可以看我的工作嗎？',{unknown:true});
assert.match(partial,/時辰未知能看到哪裡/);assert.match(partial,/只排年、月、日三柱/);assert.doesNotMatch(partial,/時柱 [甲乙丙丁戊己庚辛壬癸]/);
assert.doesNotMatch(partial,/出生時刻：|人元司令：|時柱\/|1983-08-25T06:55/);
function elapsed(date) {
  const chart = cast(1983,8,25,14,55,'male',date+'T04:00:00Z');
  const line = P.build('bazi',chart,'之前的大運如何？').split('\n').find(x=>x.startsWith('現在這步大運｜'));
  assert.ok(line);
  return line;
}
// 交運日前後要換到正確的那一步大運。
assert.match(elapsed('2029-01-15'),/^現在這步大運｜丙辰/);
assert.match(elapsed('2029-06-01'),/^現在這步大運｜乙卯/);

function ziwei(algorithm) {
  return c.computeZiwei(1983,8,25,14,'male',{minute:55,referenceDate:instant,algorithm});
}
const z = ziwei('default'), work = P.build('ziwei',z,question);
assert.match(work,/官祿宮（巳）天相/);assert.match(work,/這十年的官祿宮走到本命命宮的位置，天府/);assert.match(work,/2026丙午（[^）]+）流年官祿宮走到本命子女宮，天同[^\n]*天同化祿進流年官祿宮/);assert.match(work,/2027丁未（[^）]+）流年官祿宮走到本命夫妻宮，武曲[^、]*、破軍/);
assert.match(work,/旁邊要一起看的｜交友宮（午）/);
assert.doesNotMatch(work,/中州派/);
assert.match(P.build('ziwei',ziwei('zhongzhou'),question),/安星用中州派/);
const home = P.build('ziwei',z,'搬去外縣市定居會比較順嗎？');
assert.match(home,/旁邊要一起看的｜田宅宮（/);
assert.match(home,/跟這一題有關的宮位（搬遷和安家）｜遷移宮（/);

const u = {...b,birthTimeUnknown:true};
assert.equal(core.verifiedBirthFacts(u).pillars.length,3);
assert.match(core.buildChartDataBlock(u),/三柱資料/);
const business = core.createCompatibility(u,bb,{scenarioId:'business'});
assert.ok(!business.stemRelations.concat(business.branchRelations).some(x=>x.aPillar==='hour'));
assert.ok(!business.directionalTenGods.bViewsA.some(x=>x.partnerPillar==='hour'));
assert.ok(business.elementComplement.provisional && business.luckSynchronization.provisional);
const text = P.build('compat',business,'我們適合合夥嗎？');
assert.match(text,/五行互補與雙方共同運期暫不能判斷/);
assert.match(text,/雙方日主與日支/);
assert.doesNotMatch(text,/日柱（夫妻宮）|雙方偏強的五行都不在對方的喜忌清單裡|【同步運限/);
const known = core.createCompatibility(b,bb,{scenarioId:'marriage'});
const stemClashes = known.stemRelations.filter(x=>x.typeCode==='STEM_CLASH');
assert.ok(stemClashes.length);
assert.equal(known.evidenceSummary.tensionCount,stemClashes.length+known.branchRelations.filter(x=>['CLASH','HARM','DESTRUCTION','PUNISHMENT','SELF_PUNISHMENT'].includes(x.typeCode)).length);

const tie = core.buildPersonality(cast(2001,1,4,8,5),{});
assert.equal(tie.code,'ISAVM');
assert.equal(tie.axes[0].tie,true);
assert.equal(tie.traits[0],'內省／外放持平');
const self = P.build('personality',tie,'我比較內向嗎？');
assert.match(self,/想事情：兩種都有可能，一種是先想清楚才說，一種是邊說邊想/);
assert.doesNotMatch(self,/想事情：先想清楚才說。好處/);
assert.match(self,/這一題先看｜想事情/);
assert.match(self,/四柱 庚辰 戊子/);
assert.equal(core.buildPersonality(b,{}).axes[3].uncertain,true);
const unknown = core.buildPersonality(u);
assert.ok(unknown.provisional);
assert.equal(unknown.axes.length,0);
assert.match(P.build('personality',unknown,'我需要改變嗎？'),/年柱癸亥、月柱庚申、日柱乙酉/);
console.log('charts141 OK | 144 branch pairs, decade boundary, Ziwei layers, relationship roles, unknown birth time and tied axes');
