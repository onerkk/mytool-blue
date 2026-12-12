const F=require('../JS/tarot-foundation'),data=require('./fixtures/intents138.cjs');
const assert=require('node:assert/strict');
const six=require('../JS/liuyao-core');
const profile=require('../JS/shared/question-profile').jyQuestionProfile;
const parts=process.argv[2]?[process.argv[2]]:['baseline','holdout'];
for(const part of parts){
 let n=0,fail=0;
 for(const [goal,qs] of Object.entries(data[part]))for(const q of qs){
   const r=F.recommendSystem(q); n++;
   if(r.system==='liuyao')assert(six.focusFor(q).primary,'Missing target: '+q);
   if(!data.systems[goal].split(' ').includes(r.system)||goal==='paths'&&r.plan.options.length!==2||goal==='contact'&&r.plan.options.length){
     console.log(goal,r.system,JSON.stringify(r.plan.options),q);fail++;
   }
 }
 console.log(part,n-fail,'/',n);
 if(fail)process.exitCode=1;
}

for(const [q,target] of [
 ['何時能辦妥工作許可？','父母'],['離婚協議會簽完嗎？','父母'],
 ['客戶這週會付清貨款嗎？','妻財'],['她會主動聯繫嗎？','世應'],
 ['下個月網店訂單能突破五十筆嗎？','世應'],['房東會答應延長租期嗎？','父母'],
 ['缺少任何明確事項',null]
])assert.equal(six.focusFor(q).primary,target,q);
assert.deepEqual(six.focusFor('女主管會批准調職申請嗎？').candidates,six.focusFor('主管會批准調職申請嗎？').candidates);
assert.deepEqual(F.analyzeReadingQuestion('我該不該提出離職，還是留下？').options,['提出離職','留下']);
assert(!profile('她還是喜歡我嗎？').asks.choice);
assert.equal(profile('主管明天會回我訊息嗎？').domain,'career');
assert.equal(profile('店家今天會回我退款訊息嗎？').domain,'wealth');
