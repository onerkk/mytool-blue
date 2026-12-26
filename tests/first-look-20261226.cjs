/* 結果頁最上面那幾句：同一份提示詞換成平常話。
 * 1 每一種命理都要有話講 2 不出現術語、寫給 AI 的交代、第三人稱 3 壞事題、二選一、健康、彩券的傾向要換成他問的那句話 */
const assert=require('node:assert/strict'),{environment}=require('./native-fixtures-20261003.cjs'),F=require('../JS/first-look.js');
const {ctx}=environment(),P=ctx.JYPromptPacket||(require('node:vm').runInContext(require('node:fs').readFileSync(require('node:path').resolve(__dirname,'../JS/prompt-packet.js'),'utf8'),ctx),ctx.JYPromptPacket);
const lines=[7,8,9,7,6,8],cal={day:'甲子',monthBranch:'寅'};
const cast=q=>P.build('liuyao',ctx.JYLiuyaoCore.calculate({values:lines,calendar:cal,question:q}),q);
const look=(t,m)=>F.read(t,m);
const BAD=/(?<!其)他(?![人們方日])|用神|忌神|原神|世爻|日主|月建|日辰|旬空|大限|〔|宮主|食傷|官殺|比劫|（《|只挑|undefined|；；|，，|，。/;
const clean=(r,id)=>{assert.ok(r&&(r.lead||r.rows.length),id+'：有話講');const t=[r.lead,...r.rows.map(x=>x.head+x.text)].join('\n').replace(/「[^」]*」/g,'');assert.doesNotMatch(t,BAD,id+'\n'+t);return r;};
for(const [q,name] of [['這次面試會不會上？',null],['我會不會被裁員？',/偏不會|要當心|未定/],['他是不是劈腿？',/要留意|未定|偏平安/],['要留在現在的公司還是跳槽？',/偏留|可換|未定/],['今天會不會中樂透？',/看機率/],['我媽媽的病情會好轉嗎？',/要休養|有起伏|撐得住/],['想生第二胎有機會嗎？',/先養身|再等等|有在動/],['我該原諒他嗎？',null],['比賽會贏嗎？',null]]){
  const body=cast(q),r=clean(look(body,'liuyao'),q);
  if(name)assert.match(r.tag?.name||'',name,q);
  if(/病情/.test(q)){assert.doesNotMatch(body,/整體傾向｜/,q);assert.match(body,/不是病情/);}
  if(/劈腿/.test(q))assert.match(body,/不能拿來認定誰做了什麼/);
  if(/樂透/.test(q))assert.match(body,/不報號碼/);
}
// 六爻求子看子孫，不看本人的世爻
assert.match(cast('這次試管會成功嗎？'),/孩子的緣分＝子孫/);assert.match(cast('老婆這胎會順利嗎？'),/懷孕的太太＝妻財/);
// 已經懷上的，不能再說「懷不懷得上」，也不能把「容易散」這種字放到孕婦眼前
{const t=cast('老婆這胎會順利嗎？'),r=look(t,'liuyao');assert.match(r.lead,/這一胎/);assert.doesNotMatch(t.slice(t.indexOf('【本題起斷')),/懷不懷得上|容易散|應期候選/);assert.match(cast('想生第二胎有機會嗎？'),/懷不懷得上/);}
// 題目裡的人要對到爻上；「女孩子」不是孩子
assert.match(cast('主管最近一直針對我，我會不會被他弄走？'),/題目裡的主管，和這件事＝官鬼/);assert.doesNotMatch(cast('這個女孩子喜歡我嗎？'),/＝子孫/);
// 六壬：沒有專章的題也要有傾向，不能退回一段術語
for(const q of ['要不要買這間房子？','今年整體運勢如何？','簽證會不會過？','我這輩子適合創業嗎？','比賽會贏嗎？']){
  const t=P.build('liuren',ctx.JYLiurenCore.calculate({date:'2026-12-26',time:'10:06',question:q}),q);assert.match(t,/整體傾向｜/,q);clean(look(t,'liuren'),q);
}
// 命盤：第一句要是完整的一句話；問時間先給時間；替家人問病不可拿本人的盤說家人會不會好；適合做什麼要有答案
const T=(m,q,rows)=>F.read('【原問題】\n'+q+'\n\n【本題起斷（'+m+'）】\n'+rows.join('\n')+'\n\n【下一段】\n',m);
{
  const lean='整體傾向｜現在這步十年大運平平；2026年偏順；2027年平平。合起來偏順。這是傳統推法的傾向，不是保證。',when='引動較集中的年份｜2027、2029、2030（條件最多）。';
  const a=T('bazi','我今年適合換工作嗎？',[lean]);assert.match(a.lead,/^這件事大方向偏順/);assert.match(a.detail,/2026年偏順/);
  const b=T('bazi','我什麼時候會遇到正緣？',[lean,when]);assert.match(b.lead,/^條件最齊的是 2030 年，其次是 2027、2029 年/);assert.match(b.detail,/大方向偏順/);
  const c=T('bazi','我適合創業還是上班？',['自己做還是領薪水（《滴天髓》何知章、《三命通會》的分法）｜偏向自己做：手藝和錢財兩邊都有力。這是看他靠什麼吃飯比較順，不是能不能賺錢的保證。']);assert.equal(c.tag.name,'自己做');assert.match(c.lead,/^偏向自己做/);assert.doesNotMatch(c.lead,/保證/);
}
for(const m of ['bazi','ziwei']){const chart=ctx.JYFixtures?.[m]?.()||null;if(!chart)continue;const body=P.build(m,chart,'媽媽的身體會好起來嗎？');assert.doesNotMatch(body,/整體傾向｜/);assert.match(body,/看不出家人的病情/);}
// 易經：六十四卦每一卦都有一句白話
const seen=new Set();for(let n=0;n<64;n++){const v=[0,1,2,3,4,5].map(i=>n>>i&1?7:8),q='這件事怎麼走？',r=look(P.build('yijing',ctx.JYYijingCore.calculate({values:v,question:q}),q),'yijing');assert.ok(r,'易經 '+v);const x=r.rows.find(y=>y.head==='這一卦在說');assert.ok(x&&x.text.length>10,'易經 '+v+JSON.stringify(r));seen.add(x.text);}
assert.equal(seen.size,64);
assert.equal(F.read('沒有這一段','bazi'),null);assert.equal(F.you('他說「他很好」，其他人不知道他'),'你說「他很好」，其他人不知道你');
console.log('first look ok');
