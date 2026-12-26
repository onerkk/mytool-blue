'use strict';
/* 盤算對了，還要答到他問的那一句。每一條都是自己出題、照提示詞解讀時發現答非所問的地方。 */
const assert=require('node:assert/strict'),{environment}=require('./native-fixtures-20261003.cjs'),F=require('../JS/first-look.js');
const env=environment(),{ctx:c}=env;if(!c.JYTarotFoundation)env.load('tarot-foundation');if(!c.JYPromptPacket)require('node:vm').runInContext(require('node:fs').readFileSync(require('node:path').resolve(__dirname,'../JS/prompt-packet.js'),'utf8'),c);
const P=c.JYPromptPacket,W=c.JYReadingWorkflow,ref='2026-12-27T04:00:00Z',o={timezoneOffset:8,trueSolarTime:false,dayBoundaryMode:'MIDNIGHT_00',referenceDate:ref};
const bz=(N,s)=>{const b=c.computeBazi(...N,s,o);c.enhanceBazi(b);return b;},inp=N=>({utc:new Date(Date.UTC(N[0],N[1]-1,N[2],N[3]-8,N[4])).toISOString(),reference:ref,latitude:25.04,longitude:121.54,civil:{timezone:'Asia/Taipei',date:N[0]+'-'+String(N[1]).padStart(2,'0')+'-'+String(N[2]).padStart(2,'0'),time:String(N[3]).padStart(2,'0')+':'+String(N[4]).padStart(2,'0')}});
const mk={bazi:bz,ziwei:(N,s)=>c.computeZiwei(N[0],N[1],N[2],N[3],s,{minute:N[4],timezoneOffset:8,referenceDate:ref}),astro:N=>c.JYWestern.compute({...inp(N),chartPurpose:'natal'}),vedic:N=>c.JYVedic.compute(inp(N))};
const open=t=>t.slice(t.indexOf('【本題起斷'),t.indexOf('【資料結束】'));
for(const m of Object.keys(mk)){
  // 問一輩子：先答命盤的底子，這兩年順不順另外說；不能說「一輩子都這樣」
  const life=P.build(m,mk[m]([1988,3,14,21,40],'female'),'我是不是一輩子都留不住錢？'),L=open(life),r=F.read(life,m);
  assert.match(L,/整體傾向（他問的是一輩子，先看命盤的底子）｜底子(?:順|偏順|平平|偏吃力|吃力)。/,m);assert.match(L,/沒有「一輩子都這樣」這回事/,m);assert.match(r.lead,/^底子/,m);assert.doesNotMatch(life,/再談工作、錢和感情/,m);
  // 問為什麼：第一句是卡在哪裡，不是「這件事大方向偏順」
  const why=P.build(m,mk[m]([1991,8,3,4,50],'female'),'為什麼我每段感情都撐不過一年？'),w=F.read(why,m);
  assert.match(open(why),/卡住的原因（他問的是為什麼，答案從這裡來）｜/,m);assert.doesNotMatch(open(why),/^整體傾向/m,m);assert.equal(w.tag.name,'看原因',m);assert.match(w.lead,/^(?:卡住的地方在這裡|命盤的底子)/,m);
}
// 合不合是在問，不是在說兩個人不合
{const pair=c.BaziSuiteCore.createCompatibility(bz([1993,5,2,9,10],'female'),bz([1990,10,27,17,30],'male'),{scenarioId:'marriage',scenario:'marriage'});
 assert.doesNotMatch(P.build('compat',pair,'結婚前想知道我們兩個合不合？'),/他自己寫了相處上的摩擦/);assert.match(P.build('compat',pair,'我們常常吵架，合不合？'),/他自己寫了相處上的摩擦/);}
// 簽約、議價看交易，不看住得好不好
{const mh=q=>open(P.build('meihua',c.calcMH(8,7,4,{timestamp:ref}),q));assert.match(mh('這個月底前房子簽得成約嗎？'),/交易占/);assert.match(mh('新家住起來順不順？'),/屋舍占/);}
// 調動看職位；雷諾曼談租金要看戒指、信、魚
assert.equal(c.JYLiuyaoCore.focusFor('公司說要把我調去台中，我該答應嗎？').primary,'官鬼');assert.equal(c.JYLiuyaoCore.focusFor('主管會核准這筆補助嗎？').primary,c.JYLiuyaoCore.focusFor('男主管會核准這筆補助嗎？').primary);
for(const id of [25,27,34])assert.ok(c.JYNativeCards.lenormandTopics('下週跟房東談降租談得成嗎？').includes(id),'雷諾曼 '+id);
// 易經每一次都要有傾向；問會不會被裁員、問病情時要換成他問的那句話
for(let n=0;n<64;n++){const v=[0,1,2,3,4,5].map(i=>n>>i&1?7:8);if(n%3)v[n%6]=v[n%6]===7?9:6;const g=q=>c.JYYijingCore.calculate({values:v,question:q});
  const a=F.read(P.build('yijing',g('這件事做得成嗎？'),'這件事做得成嗎？'),'yijing');assert.ok(a.lead&&a.tag,'易經 '+v);assert.doesNotMatch(JSON.stringify(a),/主辭只說|undefined|」到做到/,'易經 '+v);
  assert.match(F.read(P.build('yijing',g('我會不會被裁員？'),'我會不會被裁員？'),'yijing').lead,/你擔心的這件事|主辭|還看不出來|這一句/,'易經 '+v);assert.doesNotMatch(open(P.build('yijing',g('媽媽的病會好嗎？'),'媽媽的病會好嗎？')),/整體傾向/,'易經 '+v);}
// 西洋占星：國中高中看第三宮；問下個月時，生日還沒到就還是現在這一年
{const t=P.build('astro',mk.astro([1970,2,22,10,20]),'下個月搬家順利嗎？');assert.doesNotMatch(t,/所以直接看下一年/);assert.match(open(P.build('astro',mk.astro([2011,6,7,10,20]),'我會考考得好嗎？高中想念第一志願')),/跟這一題有關的宮位（學校和學習）｜第3宮/);}
// 題意：這幾句以前會走錯路
for(const [q,want] of [['女兒國三了，升學要走普高還是高職？','study'],['讀職校還是高中好','study'],['想辭職回家照顧生病的媽媽','career'],['公司要我去體檢會錄取嗎','career'],['為什麼我總是升不上去？','career'],['女兒適合念商科還是設計','study'],['為什麼我老是遇到爛人','love']])assert.equal(W.questionProfile(q).topic,want,q);
assert.equal(W.questionProfile('我為什麼在感情裡總是猶豫？').asks.dilemma,false);assert.equal(!!W.questionProfile('女兒國三了，升學要走普高還是高職？').facets.career,false);assert.equal(!!W.questionProfile('我老公適合創業嗎').facets.cooperation,false);
/* 請沒看過網站的人只憑提示詞解讀，回報前後打架、說不通的地方；下面每一條都是那次修掉的。 */
// 選品看的宮位和正文講的是同一宮
for(const [m,N,s,q] of [['ziwei',[2012,2,9,7,15],'female','女兒國三了，升學要走普高還是高職？'],['ziwei',[1985,11,20,13,5],'male','店面要續租還是搬走？'],['astro',[1985,11,20,13,5],'male','想出國念書，明年去好嗎？'],['astro',[1991,8,3,4,50],'female','為什麼我每段感情都撐不過一年？']]){
  const t=P.build(m,mk[m](N,s),q),seat=/跟這一題有關的宮位（[^）]*）｜(第\d+宮|[\u4e00-\u9fff]{2}宮)/.exec(t)[1],base=/盤上的依據：([^\n]*)/.exec(t)[1];assert.ok(base.includes(seat),m+' '+q+'：'+seat+'／'+base);}
// 命盤沒有替兩個選項分別起盤，要直說
for(const m of Object.keys(mk))assert.match(open(P.build(m,mk[m]([2012,2,9,7,15],'female'),'女兒國三了，升學要走普高還是高職？')),/這一次沒有替「走普高」和「走高職」分別起盤/,m);
// 開頭先說中他的時候，答案仍在第一段；拿主意的題目條件句只留一處
for(let y=1970;y<2000;y+=3){const t=P.build('bazi',bz([y,5,9,8,30],'male'),'要留在現在的公司還是跳槽到新創？'),plan=t.slice(t.indexOf('【這則回覆怎麼寫'));
  if(/一、說中他/.test(plan))assert.match(plan,/第一段就要看得到原題的答案，緊接在說中他的那一兩句後面/);
  assert.equal(plan.split('是這樣就偏哪一邊').length,2);assert.doesNotMatch(plan,/出現什麼情況就該改變主意|代表走對了/);}
// 他問的就是他怕的事：答案本身就在替他對，不再另外「鬆開」一次
{const t=P.build('bazi',bz([1988,3,14,21,40],'female'),'我是不是一輩子都留不住錢？');assert.match(t,/他問的就是他心裡怕的那件事/);assert.doesNotMatch(t,/鬆開想岔的地方/);
 assert.match(P.build('bazi',bz([1988,3,14,21,40],'female'),'前男友突然封鎖我，是不是我做錯什麼？還有機會復合嗎？'),/鬆開想岔的地方/);}
// 問為什麼又帶著期限：盤上沒有那個數字，不替它找理由
assert.match(P.build('astro',mk.astro([1991,8,3,4,50]),'為什麼我每段感情都撐不過一年？'),/盤上沒有對應的數字/);
// 牌：兩條路要說出差在哪一張；感情題的牌不能推出「把錢顧好」；備選照顧的是另一件事
{const same={'把心安下來，事情一步一步看':'穩住腳步，長久撐得住','穩住腳步，長久撐得住':'把心安下來，事情一步一步看'},T=c.JYTarotFoundation,ask='他說要分手，隔天又說後悔，我還要不要相信他？',plan=T.routeQuestion(ask).methodPlan,deck=require('./native-fixtures-20261003.cjs').examples(c).cards;
 for(let k=0;k<40;k++){const t=P.build('tarot',{sourceProfile:'rws_reversals',methodPlan:plan,cards:plan.slots.map((x,j)=>({...deck[(k*7+j*11)%deck.length],position:x.label,isUp:(k+j)%3>0}))},ask);
  assert.match(open(t),/牌面偏向「[^」]+」，差在(?:走下去的結果|眼前的條件)：|兩條路差不多/);const shop=t.slice(t.indexOf('【頁尾'));assert.doesNotMatch(shop,/把錢的進出顧好/);
  const need=/這一題的需要：(?:先)?([^\n]*?)(?:，再照牌上提醒的去做)?。/.exec(shop)[1],alt=/明顯落在「([^」]*)」/.exec(shop)[1];assert.notEqual(alt,need,k);assert.notEqual(alt,same[need],k);}
 assert.match(P.build('tarot',{sourceProfile:'rws_reversals',methodPlan:plan,cards:plan.slots.map((x,j)=>({...deck[j],position:x.label,isUp:true}))},ask),/〔真假〕對方說的話是真是假，盤上看不出來/);}
// 六爻：六沖變六合不當成壞處（《增刪卜易》「眼下不允，日後必成」）；問該不該做時，也說他自己站不站得穩
{const L=c.JYLiuyaoCore;let flip=0,own=0;for(let n=0;n<4096;n++){const v=[0,1,2,3,4,5].map(i=>[6,7,8,9][n>>(2*i)&3]),x=L.calculate({values:v,calendar:{monthBranch:'寅',day:'甲子'},question:'公司說要把我調去台中，我該答應嗎？'});
  if(x.structures.sixClash&&x.structures.changedSixCombine){flip++;const r=L.verdict(x,'官鬼');if(r)assert.doesNotMatch(r.against.join(),/容易散或反覆/);}
  if(n%97===0){own++;assert.match(open(P.build('liuyao',x,'公司說要把我調去台中，我該答應嗎？')),/他自己站不站得穩（世爻|整體傾向｜/);}}assert.ok(flip&&own);}
console.log('question fit ok');
