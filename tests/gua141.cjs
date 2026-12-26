'use strict';
// Use the same browser globals and embedded writer as the public page.
const assert=require('node:assert/strict');
const env=require('./native-fixtures-20261003.cjs').environment(),c=env.ctx;
['tarot-foundation','golden-dawn-tarot','tarot_upgrade','prompt-brief','prompt-packet'].forEach(env.load);
const L=c.JYLiuyaoCore,Y=c.JYYijingCore,R=c.JYLiurenCore,C=c.JYLiurenCompletion,P=c.JYPromptPacket;
const stamp='2026-12-17T10:30:00Z';
const clock=L.calendar({year:2026,month:12,day:17,hour:18,minute:30,timezoneOffset:8});
const prompt=(k,cast,q)=>{
  const b=P.build(k,cast,q);
  assert(b.includes(q));
  assert(!/undefined|NaN/.test(b));
  return b;
};
const terms=[
  ['今晚可以請假嗎？','2026-12-17','2026-12-17'],
  ['明天主管會通知我嗎？','2026-12-18','2026-12-18'],
  ['明天以前有消息嗎？','2026-12-17','2026-12-18'],
  ['這個週末能簽約嗎？','2026-12-19','2026-12-20'],
  ['下週會錄取嗎？','2026-12-21','2026-12-27'],
  ['下週三能不能見面？','2026-12-23','2026-12-23'],
  ['下個月工作如何？','2027-01-01','2027-01-31'],
  ['下個月底前會入帳嗎？','2026-12-17','2027-01-31'],
  ['明年二月的年終獎金呢？','2027-02-01','2027-02-28'],
  ['明年一月八日適合面試嗎？','2027-01-08','2027-01-08'],
  ['明年年底能獲邀嗎？','2027-12-01','2027-12-31'],
  ['2028年2月能收到貨款嗎？','2028-02-01','2028-02-29']
];
for(const [q,s,e] of terms){
  const r=C.windowFor(q,'2026-12-17'),l=L.parseWindow(q,clock);
  assert.deepEqual([r.startDate,r.endDateInclusive],[s,e],q);
  assert.deepEqual([l.start,l.end],[s,e],q);
}
assert.equal(c.BaziCalendarCore.relativeQuestionRange('明天或後天哪天好？','2026-12-17'),null);
assert.equal(c.BaziCalendarCore.relativeQuestionRange('農曆下週','2026-12-17'),null);
assert.equal(L.parseWindow('下週',clock,{start:'2026-12-19',end:'2026-12-20'}).start,'2026-12-19');
assert.equal(C.windowFor('下週','2026-12-17',{start:'2026-12-19',end:'2026-12-20'}).startDate,'2026-12-19');
console.log('PASS 12 relative windows × 2 engines, ambiguous dates and overrides');

for(const [q,t] of [['今晚可以請假嗎','官鬼'],['會被開除嗎','官鬼'],['能留任嗎','官鬼'],['我媽何時會康復','父母'],['外公的手術如何','父母'],['我自己生病了','世'],['小朋友何時會康復','子孫'],['論文能通過嗎？','父母']])assert.equal(L.focusFor(q).primary,t,q);
assert(!L.focusFor('我爸住院').candidates.includes('世'));
assert.equal(L.focusFor('母親能康復嗎？','世').primary,'世');
assert(!JSON.stringify(L.focusFor('她已經有男友嗎？')).includes('多主心有所屬'));
const cast=L.calculate({calendar:clock,values:[7,7,7,7,7,7],question:'請看契約',timeWindow:{start:'2026-12-18',end:'2027-03-01'}});
const exits=cast.interpretation.timing.candidates.filter(d=>d.triggers.some(t=>t.reasons.includes('首次出原旬候選')));
assert.deepEqual(Array.from(exits,d=>d.date),['2026-12-26']);
const later=L.calculate({calendar:clock,values:[7,7,7,7,7,7],question:'請看契約',timeWindow:{start:'2027-02-23',end:'2027-02-25'}});
assert(!later.interpretation.timing.candidates.some(d=>d.triggers.some(t=>t.reasons.includes('首次出原旬候選'))));
const leave=L.calculate({calendar:clock,values:[6,7,8,9,7,8],question:terms[0][0]});
assert.equal(leave.interpretation.timing.inspectedDays.length,1);
assert.match(prompt('liuyao',leave,leave.question),/官鬼/);
console.log('PASS Liuyao roles, manual target, and first departure from the original ten-day cycle');

const lr=q=>R.calculate({date:'2026-12-17',time:'18:30',question:q});
const who=lr('女朋友明天會回覆我嗎？');
assert.deepEqual(Array.from(who.timing.selection.targets,t=>t.kinship),['干支']);
assert.deepEqual(Array.from(who.timing.inspectedDays,d=>d.date),['2026-12-18']);
assert(!c.JYLiurenTopicRules.compute(who,'女朋友何時回覆我？').topics.includes('traveler'));
assert(!c.JYLiurenTopicRules.compute(who,'我的尾款何時收得回來？').topics.includes('traveler'));
assert(c.JYLiurenTopicRules.compute(who,'出差的家人何時回來？').topics.includes('traveler'));
assert(!C.targetSelection({...who,question:'小朋友下週上榜嗎？'},{}).targets.some(t=>t.kinship==='兄弟'));
assert(C.targetSelection({...who,question:'我的朋友下週上榜嗎？'},{}).targets.some(t=>t.kinship==='兄弟'));
const lrBody=prompt('liuren',who,who.question);
assert(!lrBody.includes('不論誰來問都以干為男方'));
assert.match(lrBody,/初傳.*中傳.*末傳/s);
console.log('PASS Liuren traveler vs message, partner vs peer, and one-day timing');

const kun=Y.calculate({values:Array(6).fill(8)});
assert.match(kun.reading.selections[0].text,/先迷後得主。利西南得朋，東北喪朋。安貞，吉。/);
assert.equal(kun.reading.selections[0].text,require('../data/yijing-source.json').entries[1].judgment);
assert.match(prompt('yijing',kun,'這次外地合作該怎麼談？'),/先迷後得主/);
const rel='我和她會走到交往嗎？',anc=Y.calculate({values:[9,9,6,7,7,8]}),p=prompt('yijing',anc,rel);
assert.equal(anc.reading.selections[1].hexagram,'咸');
assert(!P.get(p).projection.consultation[0].opening.verdict.includes('有利於結緣'));
assert.match(p,/咸卦卦辭為參/);
console.log('PASS Yijing complete Kun judgment and primary vs companion reading');

const checks=Object.create(null);
let mixed=0;
for(let upper=1;upper<=8;upper++)for(let lower=1;lower<=8;lower++)for(let line=1;line<=6;line++){
 const chart=c.calcMH(upper,lower,line,{timestamp:stamp});
 const values=chart.lo.li.concat(chart.up.li).map((v,i)=>i+1===line?(v?9:6):(v?7:8));
 const y=Y.calculate({values});
 assert.equal(chart.ben.u,y.original.symbol);
 assert.equal(chart.bian.u,y.changed.symbol);
 assert.equal(chart.tiG.name,line<=3?chart.up.name:chart.lo.name);
 const analysis=chart.analysis;
 const side=line<=3?'下':'上',n=analysis.huGua;
 assert.equal(analysis.bianGua.changedUseRelation,c.mhRelation(chart.tiG.el,c.gByL(...y.changed.lines.slice(line<=3?0:3,line<=3?3:6)).el));
 if(n.lowerRelation!==n.upperRelation){
   mixed++;
   assert(!n.effect.includes('一生一剋'));
   assert(n.effect.includes(side+'互是用互')&&n.effect.includes((side==='下'?'上':'下')+'互是體互'));
 }
 assert.equal(new Set(chart.tags.map(t=>t.label)).size,chart.tags.length);
 checks[y.original.name]=true;
}
assert.equal(Object.keys(checks).length,64);
const mh=prompt('meihua',c.calcMH(8,7,2,{timestamp:stamp}),'這次工作順利嗎？');
assert.match(mh,/謙六二[：　]鳴謙，貞吉/);
assert(!mh.includes('大有九二'));
assert.match(mh,/上互 · 震/);
console.log('PASS Meihua 64 × 6 body, changed hexagram and mutual trigrams, '+mixed+' mixed cases, actual Qian (謙) prompt');
