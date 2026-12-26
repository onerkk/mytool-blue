'use strict';
// 2026-12-26 自動分析題目 → 主題、方法、牌陣、兩條路的名稱、選品方向。
// 題目全部是本站自己寫的生活問法；真人論壇語料只用來統計，不進版本庫。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),log=console.log;console.log=()=>{};
const {c,P,W,chart}=require('./chart-fixture140.cjs');console.log=log;
const F=c.JYTarotFoundation;
const bad=[];let total=0;const check=(ok,why)=>{total++;if(!ok)bad.push(why);};

// 模型要比題意規則先載入，否則正式站會退回看字面猜。
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const at=x=>html.indexOf(x);check(at('JS/question-model.js')>0&&at('JS/question-model.js')<at('JS/reading-workflow.js'),'model loads before the workflow');

// 題目｜主題（可多個）｜首選方法（可多個）｜牌陣｜兩條路
const rows=`
我在公司待了六年，最近主管一直把別人的工作丟給我，我該跟他攤牌還是先找下一份工作？|career|tarot|either_or|跟他攤牌‖先找下一份工作
我老公上個月跟同事借了三十萬，到現在還沒還我們，這筆錢拿得回來嗎？|wealth|liuyao|five_card
我想辭職回家照顧生病的媽媽，這樣對嗎？|career|tarot|five_card
面試完兩個禮拜都沒消息，這間公司到底會不會錄取我？|career|liuyao|five_card
我弟弟昨天半夜吵架離家出走，手機關機，他現在人平安嗎？往哪個方向找？|general|liuren
婆婆一直要我們搬回去住，我先生不敢拒絕，我該怎麼辦？|general,love|tarot|relationship
大夜班上了十年，離開工廠我又不知道能做什麼|career|bazi
公司要把我調去外地，我該答應嗎？|career|tarot|either_or|答應‖先不答應
存了三年的錢要不要拿去買房？|wealth,move|tarot|either_or|拿去買房‖先不拿去買房
朋友跟我借五萬，該借嗎？|general,wealth|tarot|either_or|借‖先不借
他要不要娶我？|love|tarot|relationship
我該相信他嗎？|love,general|tarot|relationship
今晚適合請假在家嗎？|career,general|lenormand|either_or|請假在家‖不請假
房東要漲房租，要不要搬？|move|tarot|either_or|搬‖先不搬
我今年會不會遇到正緣？|love|bazi
為什麼我每次談感情都被劈腿？|love|bazi
這幾年運勢好像很差，什麼時候會好轉？|general|bazi|timeline
我跟我男友八字合嗎？|love|compat
我跟他能長久共事嗎？|career|compat
我適合走哪一行？|career|bazi
想開早餐店，適合嗎？|business|bazi
這筆生意談得成嗎？|business|liuyao
客戶一直拖貨款，月底前收得到嗎？|wealth|liuyao
店家今天會回我訊息嗎？|business,general|lenormand
租車公司今天能把訂金退給我嗎？|wealth|liuyao,lenormand,liuren
我的手機掉在公車上，找得回來嗎？|general|liuren
我的熱情不見了，該怎麼辦？|general|tarot
公司同事會愛上我嗎？|love|tarot|relationship
同事一直在背後講我壞話，我該怎麼面對？|career,general|tarot|relationship
今年感情、工作、財運如何？|love,general|bazi|zodiac
這半年的工作和感情會怎麼發展？|love,career,general|tarot|multi_question
兒子要取什麼名字比較好？|general|name
最近一直做惡夢，家裡是不是不乾淨？|general|oracle
這次國考我考得上嗎？|career|liuyao
我出國唸書好，還是先工作好？|career,move,general|tarot|either_or
陪了我十五年的狗上禮拜走了，我一直很自責|general|tarot`.trim().split('\n').map(x=>x.split('|'));
for(const [q,dom,sys,spread,opts] of rows){
  const p=W.questionProfile(q),r=F.recommendSystem(q,{}),t=F.routeQuestion(q);
  check(dom.split(',').includes(p.domain),q+' 主題 '+p.domain);
  check(sys.split(',').includes(r.system),q+' 方法 '+r.system);
  if(spread)check(t.methodPlan?.id===spread,q+' 牌陣 '+t.methodPlan?.id);
  if(opts)check((r.plan.options||[]).join('‖')===opts,q+' 兩條路 '+(r.plan.options||[]).join('‖'));
  check(!!r.reason&&!/undefined/.test(r.reason),q+' 理由');
}

// 十五法提示詞：開頭就是原問題，不帶頁首說明、網址、內部戳記；每一種都要有起斷和賣場入口。
const methods=Object.keys(require('./fixtures/readings138.cjs'));assert.equal(methods.length,15);
for(const m of methods){
  const q='這份工作我該不該繼續做下去？',body=P.build(m,chart(m,q,1),q);
  check(body.startsWith('【原問題】'),m+' 開頭');
  for(const w of ['一次貼上','不需要上傳附件','【規則來源','未展開細表','jy.native-analysis'])check(!body.includes(w),m+' 夾帶 '+w);
  const urls=[...body.matchAll(/https?:\/\/[^\s)]+/g)].map(x=>x[0]).filter(u=>!/shopee\.tw/.test(u)&&m!=='oracle');check(!urls.length,m+' 網址 '+urls[0]);
  check(/本題起斷/.test(body),m+' 起斷');check(body.split('shopee.tw').length===2,m+' 賣場');
}
// 家人失聯：先報警協尋，不賣東西；找貓照常。
{const q='我弟弟離家出走三天了，他現在平安嗎？',b=P.build('liuren',chart('liuren',q,1),q);check(/報警協尋/.test(b)&&!/頁尾・靜月選品/.test(b),'失聯不推銷');
 const q2='我家的貓不見了，找得回來嗎？',b2=P.build('liuren',chart('liuren',q2,1),q2);check(!/報警協尋/.test(b2)&&/頁尾・靜月選品/.test(b2),'找貓');}

// 六爻用神（《增刪卜易》用神章與各專章；賣屋照《易冒》「賣地同脫貨」看妻財）。
const L=c.JYLiuyaoCore;
for(const [q,want] of [['朋友欠我的錢會還嗎？','妻財'],['這間房子賣得掉嗎？','妻財'],['這間房子買了住得安穩嗎？','父母'],['我弟弟離家出走平安嗎？','兄弟'],['小朋友何時會康復？','子孫'],['我會被錄取嗎？','官鬼'],['論文能通過嗎？','父母'],['女主管會接受明天一起喝咖啡的邀約嗎？','世應'],['這批訂單能成交嗎？','妻財']])
  check(L.focusFor(q).primary===want,q+' 用神 '+L.focusFor(q).primary);
// 六壬專章：問消息看朱雀，問失物看類神所臨方位，問人看行人章。
const R=c.JYLiurenTopicRules;
for(const [q,want] of [['他已讀不回，這禮拜會回我嗎？','message'],['離職證明何時能收到通知？','message'],['我的戒指不見了，在哪裡？','lost'],['我爸走失了，往哪個方向找？','traveler'],['貨款收得回來嗎？','wealth'],['我會錄取嗎？','office'],['我們會結婚嗎？','marriage']])check(R.chapterKind(q)===want,q+' 專章 '+R.chapterKind(q));
// 易經原文：逐字核過《周易》通行本後改正的地方。
const Y=c.JYYijingCore,text=v=>JSON.stringify(Y.calculate({values:v,question:'x'}));
check(text([8,8,8,8,8,7]).includes('不利有攸往')&&!text([8,8,8,8,8,7]).includes('不利。有攸往'),'剝卦辭斷句');
check(text([8,7,8,7,8,8]).includes('解之時大矣哉'),'解彖');check(text([7,8,7,7,7,8]).includes('已日乃孚')&&text([7,8,7,7,7,8]).includes('革之時大矣哉'),'革');
console.log(total-bad.length+' / '+total);if(bad.length){bad.forEach(x=>console.log('  ✗ '+x));process.exitCode=1;}
