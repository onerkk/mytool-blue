'use strict';
const {assert,c,chart,P,W}=require('./chart-fixture140.cjs');
const methods=Object.keys(require('./fixtures/readings138.cjs'));
assert.equal(methods.length,15);
const question='我適合做什麼工作？請給我一個具體職務。';
const link='https://shopee.tw/a50h95648d?tab=shop';
let n=0;
for(const m of methods){
  const body=P.build(m,chart(m,question,0),question);
  const projection=P.get(body).projection;
  assert.ok(body.includes('第一段就要看得到原題的答案')&&body.includes('一段最多一個')&&body.includes('命理師'),m);
  assert.ok(body.includes('行業取象與職務')&&body.includes('叫得出名稱'),m);
  assert.ok(body.includes('不搜尋他的題目、生辰和個資')&&body.includes('只推這一款'),m);
  assert.equal(body.split(link).length,2,m);
  assert.ok(body.indexOf('【頁尾・靜月選品】')>body.indexOf('【本題起斷（'),m);
  assert.ok(P.chars(body)<=12000&&P.utf8(body)<=28000,m);
  const open=projection.consultation[0].opening;
  if(open.lead){n++;assert.ok(!body.includes(open.lead)||m==='personality'||m==='name',m);}
  console.log(m,'✓',P.chars(body),open.anchors[0].label);
}
assert.ok(n>=9,'missing plain-language previews');
const aspects=question=>W.nativeFocus({method:'astro',question}).aspects.map(a=>a.id);
for(const q of ['公司女同事會愛上我嗎？','主管喜歡我嗎？']){
  assert.ok(aspects(q).includes('relationship')&&!aspects(q).includes('career'),q);
}
const both=aspects('主管會提拔我嗎？她對我也有好感嗎？');
assert.ok(both.includes('relationship')&&both.includes('career'));
const q='老闆喜歡我的提案嗎？';
assert.ok(aspects(q).includes('career')&&!aspects(q).includes('relationship'));
assert.ok(aspects('我跟他能長久共事嗎？').includes('collaboration'));
const body=P.build('ziwei',chart('ziwei',q,0),q),visit=P.get(body).projection.consultation[0];
assert.ok(visit.opening.anchors[0].label.includes('官祿')&&!visit.opening.anchors.some(a=>a.label.includes('夫妻')));
const follow=note=>P.followUp(body,{source:visit.source||visit.title,location:visit.points[0].label,evidence:visit.points[0].detail,note});
for(const note of ['請不要再推薦商品','我不要廣告'])assert.doesNotMatch(follow(note),/shopee\.tw|頁尾・靜月選品/);
const constrained=follow('我預算吃緊，不想再花錢。');
assert.match(constrained,/不要求購買/);
assert.equal(constrained.split(link).length,2);
const check=answer=>W.checkChartText(body,answer).guidance.map(x=>x.code);
for(const [answer,code] of [
 ['我覺得有機會，但還是要看你自己。','CHECK_VAGUE_REASON'],
 ['化忌化祿加對宮飛化大限。','CHECK_PLAIN_LANGUAGE'],
 ['我不能保證錄取。老闆已經愛上你。','CHECK_ROLE'],
 ['推薦：白水晶、粉晶。','CHECK_SHOP_SCOPE'],
 ['戴上水晶就能改運。','CHECK_SHOP_PROMISE'],
 [link+'\n再說一件事。','CHECK_SHOP_LINK']
])assert.ok(check(answer).includes(code),code);
assert.ok(!check('對你的提案有好感，不代表老闆愛上你。').includes('CHECK_ROLE'));
assert.ok(!check('你提到的白水晶與粉晶，這裡只談設計。').includes('CHECK_SHOP_SCOPE'));
for(const q of ['我該怎麼選？','請給我具體建議','跟主管如何溝通？'])assert.equal(c.JYConsultationEvidence.asksForPractical(q),true,q);
assert.equal(c.JYConsultationEvidence.asksForPractical('下一步怎樣？只想看盤，不要建議。'),false);
const m=P.build('meihua',chart('meihua','下週適合搬家嗎？',0),'下週適合搬家嗎？');
assert.match(P.get(m).projection.consultation[0].opening.lead,/眼前|從眼前/);
const name=P.build('name',chart('name','哪個名字順口？',0),'哪個名字順口？');
for(const point of P.get(name).projection.consultation[0].points)assert.equal((point.detail.match(/待本人確認/g)||[]).length,1);
console.log('PASS 15 methods, role separation, preview, review and follow-up shop limits');
