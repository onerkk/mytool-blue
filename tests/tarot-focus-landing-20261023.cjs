'use strict';
/* 塔羅提示詞全牌陣核對（走正式站的實際 payload）：
 * 1) 每張牌只寫一次，原典與今用同一行；沒有英文代碼、JSON、網址。
 * 2) 有結果或走向位的牌陣，起斷一定以那一張為依據；二選一比較兩條路；時間線由前到後。
 * 3) 事業題取事業的講法，建議位取建議的講法；十二宮各宮取自己那一塊。
 * 4) 78 張牌正逆位都有方向；「目前、過去」不會被當成期限。 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {fixture,load}=require('./ritual-lifecycle-20260911.cjs'),e=fixture(),c=e.ctx;
['reading-quality','reading-workflow','native-depth-contract','native-card-analysis','engine-computation-audit','native-rule-sources','native-chart-analysis','picker-core','tarot-foundation','golden-dawn-tarot','tarot-semantic-engine','tarot','tarot-reading','tarot_upgrade','prompt-brief','prompt-packet','prompt-export'].forEach(n=>load(e,n));
const F=c.JYTarotFoundation,P=c.JYPromptPacket,bad=[];let checked=0;
const build=(id,q,seed=3)=>{const compiled=F.compileQuestion(q,{referenceDate:'2026-10-23T00:00:00Z'}),plan=F.instantiateMethod(id,compiled);
  const drawn=Array.from({length:plan.count},(_,i)=>Object.assign({},c.TAROT[(i*11+seed)%78],{isUp:i%3!==1,readingMode:'rws_reversals'}));
  return {plan,drawn,body:P.build('tarot',c.JYTarotReading.payload({spreadType:id,drawn,methodPlan:plan,compiledQuestion:compiled},q,drawn,id,plan,c.SPREAD_DEFS&&c.SPREAD_DEFS[id]),q)};};
const block=(b,k)=>{const i=b.indexOf('【'+k);return i<0?'':b.slice(i,b.indexOf('\n\n【',i+3)<0?undefined:b.indexOf('\n\n【',i+3));};
const q='我在目前公司未來發展為何？';
for(const id of Object.keys(F.METHODS)){if(id==='ootk'||id==='fifteen_card'||/^mathers/.test(id))continue;
  let r;try{r=build(id,q);}catch(err){bad.push(id+': '+err.message.slice(0,60));continue;}checked++;
  const {plan,drawn,body}=r,list=block(body,'每個位置的牌').split('\n').slice(1),open=block(body,'本題起斷');
  if(list.length!==plan.count)bad.push(id+': rows '+list.length+'/'+plan.count);
  drawn.forEach((card,i)=>{const row=list[i]||'';if(!row.startsWith((i+1)+' ')||!row.includes(card.n)||!row.includes(card.isUp?'正位':'逆位'))bad.push(id+': row '+(i+1));/* 建議的位置只給「能做什麼」，不附那張牌的吉凶本義，免得把警告讀成建議 */if(!/今用/.test(row)||!/原典：/.test(row)&&!/今用（建議）/.test(row))bad.push(id+': meaning '+(i+1));if(!/〔(?:很順|偏順|兩面都有|偏難|很難|兩種講法方向相反)〕/.test(row))bad.push(id+': tone '+(i+1));});
  if(/位置\d|目前會走到|（目前）|到.{0,4}目前/.test(body))bad.push(id+': weak label');
  if(/https?:\/\/(?!shopee)/.test(body))bad.push(id+': url');
  const t=body.replace(/https?:\/\/\S+/g,''),w=t.match(/(?<![A-Za-z0-9-])[a-z][A-Za-z0-9_]{2,}/);if(w)bad.push(id+': english '+w[0]);if(/\{"|\["|undefined|NaN/.test(t))bad.push(id+': raw data');
  const outs=plan.slots.map((s,i)=>/outcome/.test(s.authority)?i:-1).filter(i=>i>=0),land=outs.length?outs[outs.length-1]:plan.slots.map((s,i)=>/development/.test(s.authority)?i:-1).filter(i=>i>=0).pop();
  if(!/^(?:either_or|multi_option|multi_question|timeline|zodiac|monthly|mind_body_spirit)$/.test(id)&&land!=null&&!open.includes('第'+(land+1)+'位'))bad.push(id+': landing not used');
  if(id==='either_or'&&!/牌面偏向|兩條路差不多/.test(open))bad.push(id+': no comparison');
  if(id==='timeline'&&!/一路看下來/.test(open))bad.push(id+': no sequence');
  plan.slots.forEach((s,i)=>{if(s.authority==='advice'&&!/今用（建議）/.test(list[i]))bad.push(id+': advice meaning '+(i+1));});
  if(id==='five_card'&&!/今用（事業）/.test(list[0]))bad.push(id+': career meaning');
}
{const z=block(build('zodiac','今年感情、工作、財運如何？').body,'每個位置的牌').split('\n').slice(1);
 if(!/今用（財務）/.test(z[1])||!/今用（感情）/.test(z[6])||!/今用（事業）/.test(z[9]))bad.push('zodiac: own topic per house');}
{const m=build('multi_question','這半年的工作和感情會怎麼發展？'),l=block(m.body,'每個位置的牌').split('\n').slice(1);
 if(!/^1 工作.*今用（事業）/.test(l[0])||!/^6 感情.*今用（感情）/.test(l[5]))bad.push('multi_question: own topic per branch');}
// 過去的時間不是期限
for(const [text,want] of [['我老公上個月跟同事借了三十萬，這筆錢拿得回來嗎？','照現在走下去'],['我在公司待了六年，今年會升職嗎？','2026年底前會不會成'],['三個月內會不會有新工作？','三個月內會不會成'],['明年6月前會不會結婚？','2027年6月前會不會成']]){
  const s=F.instantiateMethod('five_card',F.compileQuestion(text,{referenceDate:'2026-12-26T00:00:00Z'})).slots.pop().label;if(s!==want)bad.push(text+' → '+s);}
// 78 張正逆位的牌義、方向齊全
const A=c.JYNativeCards.tarot({sourceProfile:'rws_reversals',cards:Array.from({length:78},(_,id)=>({id,isUp:true}))}).records.concat(c.JYNativeCards.tarot({sourceProfile:'rws_reversals',cards:Array.from({length:78},(_,id)=>({id,isUp:false}))}).records);
A.forEach(r=>{if(!Number.isInteger(r.tone)||Math.abs(r.tone)>2||!r.meaning||!r.modern||/同上/.test(r.meaning))bad.push('card '+r.id+r.direction);});
const nca=fs.readFileSync(path.join(__dirname,'..','JS/native-card-analysis.js'),'utf8');assert(/jyQuestionProfile\(q\)\.cardTopic/.test(nca),'card meaning topic must come from the shared profile');
console.log('spreads checked',checked,'cards',A.length);if(bad.length)console.log(bad.join('\n'));assert.equal(bad.length,0);
