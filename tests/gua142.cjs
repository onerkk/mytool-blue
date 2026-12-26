'use strict';
const assert=require('node:assert/strict');
const env=require('./native-fixtures-20261003.cjs').environment(),c=env.ctx;
['tarot-foundation','golden-dawn-tarot','tarot_upgrade','prompt-brief','prompt-packet'].forEach(env.load);
const L=c.JYLiuyaoCore,Y=c.JYYijingCore,R=c.JYLiurenCore,C=c.JYLiurenCompletion,P=c.JYPromptPacket;
const values=[6,7,8,9,7,8],calendar={day:'甲子',monthBranch:'辰'};
const contact='我伴侶會答應讓另一位朋友參與親密互動嗎？',home='她會答應一起同居嗎？';
const permission='主管會核准我的調職申請嗎？';
const qmap=[
 [home,'世應'],['我太太願意維持開放式關係嗎？','世應'],['女主管會接受明天一起喝咖啡的邀約嗎？','世應'],
 ['女主管會愛上我嗎？','世應'],['女主管喜歡我寫的報告嗎？','世應'],[permission,'官鬼'],
 ['主管會答應讓我請假嗎？','官鬼'],['姐姐何時會康復？','兄弟'],['賣家答應退回押金，何時入帳？','妻財'],
 ['對方願意簽約嗎？','父母'],['對方會願意付清貨款嗎？','妻財'],['大家還願意合作嗎？','世應'],['她願意跟我一起開店嗎？','世應'],
 ['伴侶明天會錄取嗎？','官鬼'],['合約會簽成嗎？','父母'],['房東會答應延長租期嗎？','父母'],['這批3P訂單能成交嗎？','妻財'],['明天會發生什麼？',null]
];
for(const [q,expected] of qmap)assert.equal(L.focusFor(q).primary,expected,q);
for(const q of ['女主管會接受明天一起喝咖啡的邀約嗎？','女主管會愛上我嗎？']){
  assert(!L.focusFor(q).candidates.includes('官鬼'),q);
}
assert(!L.focusFor('女主管喜歡我寫的報告嗎？').candidates.includes('妻財'));
for(const q of ['3P電路會通過檢查嗎？','我想上床睡覺','這批3P訂單能成交嗎？','朋友三人行程會成行嗎？','我跟他一起參與親子活動嗎？']){
  assert.equal(L.resolveQuestionIntent(q).facets.intimacy.present,false,q);
}
const pair=L.focusFor('她願意和我一起親密接觸嗎？');
assert(!pair.intent.facets.intimacy.additionalParticipantMentioned);
for(const q of [contact,'另一半會答應嘗試３Ｐ嗎？','伴侶會願意邀另一位女性參與親密行為嗎？']){
 const f=L.focusFor(q);
 assert.deepEqual(Array.from(f.candidates),['世應'],q);
 assert.equal(f.intent.facets.intimacy.askedWillingness,true,q);
 assert.equal(f.intent.facets.intimacy.additionalParticipantRole,'unassigned',q);
}
assert.equal(L.focusFor(contact,'父母').primary,'父母');
const mix=L.focusFor(home+permission);
for(const kind of ['世應','官鬼','父母'])assert(mix.candidates.includes(kind));
const lr=R.calculate({date:'2026-12-17',time:'18:30',question:contact});
const selected=(q,targetKinship='auto')=>Array.from(C.targetSelection({...lr,question:q},{targetKinship}).targets,p=>p.kinship);
assert.deepEqual(selected(contact),['干支']);
assert.deepEqual(selected(contact,'兄弟'),['兄弟']);
assert(selected('朋友今年會找到工作嗎？').includes('兄弟'));
assert(selected('我女友有可能錄取嗎？').includes('官鬼'));
for(const kind of ['干支','官鬼','父母'])assert(selected(home+permission).includes(kind));
console.log('PASS Guas: context, role attribution, separate invitations from approvals, preserve manual selections and mixed topics');
const lookup=(method,chart,q)=>{
 const body=P.build(method,chart,q);
 assert.ok(body.includes(q)&&!body.includes('undefined')&&!body.includes('NaN'));
 if(q===contact||q===home)assert.doesNotMatch(body,/〔核准〕|正式核准/);
 const line=body.split('\n').filter(s=>/本盤取捨｜|整體傾向｜|這類事專看的地方|主讀的斷語｜|對體|主讀｜|^主：|^他自己＝世爻/.test(s)).join('\n');
 assert.ok(line,'No cast-specific guidance for '+method);
 return line;
};
const six=L.calculate({values,calendar,question:'之前問的尾款'});
const wa=lookup('liuyao',six,home);
assert.match(wa,/他自己＝世爻（初爻寅妻財）；對方或所問的事＝應爻（四爻亥子孫）/);
assert.match(wa,/應爻生合世/);
assert.match(wa,/應不宜空破/);
const wb=lookup('liuyao',L.calculate({values:[7,7,7,8,8,8],calendar,question:home}),home);
assert.match(wb,/他自己＝世爻（三爻辰兄弟）；對方或所問的事＝應爻（上爻酉子孫）/);
assert.notEqual(wa,wb);
const wc=lookup('liuyao',six,'尾款能入帳嗎？');
assert.match(wc,/妻財/);assert.doesNotMatch(wc,/是否自願/);
assert.match(lookup('liuren',lr,contact),/整體傾向｜/);
assert.match(lookup('yijing',Y.calculate({values}),home),/困九四[^]*有終/);
assert.match(lookup('meihua',c.calcMH(1,4,5,{timestamp:'2026-10-02T04:00:00Z'}),home),/整體傾向｜/);
console.log('PASS Four prompt paths, original vs changed question, evidence direction, paired vs mixed motions');
