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
{const same={'把心安下來，事情一步一步看':'把腳步放穩，一步一步來','把腳步放穩，一步一步來':'把心安下來，事情一步一步看'},T=c.JYTarotFoundation,ask='他說要分手，隔天又說後悔，我還要不要相信他？',plan=T.routeQuestion(ask).methodPlan,deck=require('./native-fixtures-20261003.cjs').examples(c).cards;
 for(let k=0;k<40;k++){const t=P.build('tarot',{sourceProfile:'rws_reversals',methodPlan:plan,cards:plan.slots.map((x,j)=>({...deck[(k*7+j*11)%deck.length],position:x.label,isUp:(k+j)%3>0}))},ask);
  assert.match(open(t),/牌面偏向「[^」]+」，差在(?:走下去的結果|眼前的條件)：|兩條路差不多/);const shop=t.slice(t.indexOf('【頁尾'));assert.doesNotMatch(shop,/把錢的進出顧好/);
  const need=/這一題的需要：(?:先)?([^\n]*?)(?:，再照牌上提醒的去做)?。/.exec(shop)[1],alt=/明顯落在「([^」]*)」/.exec(shop)?.[1]||'';assert.notEqual(alt,need,k);assert.notEqual(alt,same[need],k);}
 assert.match(P.build('tarot',{sourceProfile:'rws_reversals',methodPlan:plan,cards:plan.slots.map((x,j)=>({...deck[j],position:x.label,isUp:true}))},ask),/〔真假〕對方說的話是真是假，盤上看不出來/);}
// 六爻：六沖變六合不當成壞處（《增刪卜易》「眼下不允，日後必成」）；問該不該做時，也說他自己站不站得穩
{const L=c.JYLiuyaoCore;let flip=0,own=0;for(let n=0;n<4096;n++){const v=[0,1,2,3,4,5].map(i=>[6,7,8,9][n>>(2*i)&3]),x=L.calculate({values:v,calendar:{monthBranch:'寅',day:'甲子'},question:'公司說要把我調去台中，我該答應嗎？'});
  if(x.structures.sixClash&&x.structures.changedSixCombine){flip++;const r=L.verdict(x,'官鬼');if(r)assert.doesNotMatch(r.against.join(),/容易散或反覆/);}
  if(n%97===0){own++;assert.match(open(P.build('liuyao',x,'公司說要把我調去台中，我該答應嗎？')),/他自己站不站得穩（世爻|整體傾向｜/);}}assert.ok(flip&&own);}
/* 現實裡更急的事要排在盤前面：盤再順，畫面和提示詞都不能叫他匯錢、出國做高薪工作，也不替他決定生不生下來。 */
for(const [q,want] of [['投資群組說保證獲利，可以加入嗎',/165/],['他說他是醫生在葉門，要我匯運費',/165/],['網友說要跟我結婚，叫我先匯錢給他',/165/],['朋友揪我去柬埔寨工作，薪水很高，可以去嗎',/護照/],['懷孕了，要生還是拿掉',/0800-870-870/]])
  for(const [m,x] of [['meihua',c.calcMH(1,1,1,{timestamp:ref})],['oracle',(()=>{const g=c.JYOracleRegister.get(1);return {n:1,g:g.ganzhi,p:g.canonicalPoem,sourceUrl:g.poemSource,sourceNote:'本次逐首覆核版本'};})()],['bazi',bz([1988,3,14,21,40],'female')]]){
    const t=P.build(m,x,q),r=F.read(t,m);assert.match(t,/先顧安全：第一段就把這件事講清楚：/,m+q);assert.match(r.lead,want,m+q);assert.equal(r.tag.name,'先停一下',m+q);assert.equal(r.rows.length,1,m+q);assert.doesNotMatch(JSON.stringify(r),/很順|偏成|財利快意|放心往前/,m+q);
    if(!/生還是/.test(q))assert.doesNotMatch(t,/【頁尾・靜月選品】|shopee/,m+q);}
for(const q of ['客戶要我先付訂金可以嗎','老公要我匯錢給婆婆，我不想','緬甸玉手鐲值得買嗎','明年去泰國玩好嗎'])assert.doesNotMatch(P.build('meihua',c.calcMH(1,1,1,{timestamp:ref}),q),/先顧安全/,q);
assert.match(P.build('meihua',c.calcMH(1,1,1,{timestamp:ref}),'收到法院傳票，會不會被關'),/412-8518/);assert.match(P.build('meihua',c.calcMH(1,1,1,{timestamp:ref}),'公司欠我兩個月薪水，勞檢有用嗎'),/1955/);
// 忍不住打了孩子來問的爸媽、孩子在學校被欺負：各有各的電話；打他主意、打電話不算動手
{const mh=q=>P.build('meihua',c.calcMH(1,1,1,{timestamp:ref}),q);assert.match(mh('我昨天動手打了女兒 很後悔'),/先離開那個房間/);assert.match(mh('我昨天動手打了女兒 很後悔'),/412-8185/);assert.doesNotMatch(mh('我昨天動手打了女兒 很後悔'),/申請保護令/);
 assert.match(mh('老公打我 我該離婚嗎'),/申請保護令/);assert.match(mh('我媽會打我 我想搬出去'),/申請保護令/);assert.match(mh('女兒在學校被霸凌 要不要轉學'),/1953/);for(const q of ['要不要打電話給他','他打我的主意 我該躲嗎','老闆把我打槍 要離職嗎'])assert.doesNotMatch(mh(q),/申請保護令/,q);}
// 「兩條路擺在一起」只用在真的替兩邊各排牌的時候
for(const q of ['柬埔寨有高薪工作 去還是不去','爸爸要開刀還是保守治療？'])assert.doesNotMatch(c.JYTarotFoundation.recommendSystem(q).reason,/兩條路/,q);assert.match(c.JYTarotFoundation.recommendSystem('公司要派我去日本，去還是不去？').reason,/兩條路/);
// 治療和用藥不分兩路
for(const q of ['小孩過動 吃藥好還是不要吃藥','爸爸要開刀還是保守治療？','該不該停藥？']){assert.notEqual(c.JYTarotFoundation.routeQuestion(q).methodPlan.id,'either_or',q);assert.equal(!!(W.questionProfile(q).facets.clinical||W.questionProfile(q).domain==='health'),true,q);}
// 日常口語：有鬼＝有事瞞著；生第三胎問的是要不要，不是懷不懷得上；借錢、提告、孩子交女友各歸各位
for(const [q,want] of [['男友手機一直蓋著放 是不是有鬼','love'],['家裡是不是有鬼','spirit'],['太太想生第三胎我覺得養不起','family'],['朋友跟我借二十萬 借他會還嗎','money'],['哥哥把媽媽的錢領走了 我該告他嗎','legal'],['兒子交了一個我不喜歡的女朋友','family']])assert.equal(W.questionProfile(q).topic,want,q);
assert.equal(c.JYLiuyaoCore.focusFor('要不要生第二胎？').primary,'子孫');assert.equal(c.JYLiuyaoCore.focusFor('老公說下班要應酬 但是口紅印在衣服上').primary,'世應');
for(const q of ['老闆說年後加薪 會不會又是畫大餅','新主管把我調去冷凍庫 是不是要逼我走','面試完沒消息 是不是沒上','收到法院傳票 會不會被關'])assert.equal(W.questionProfile(q).facets.dread,true,q);
// 問走了的人：不說「還沒定」「偏難」，也不替他傳話
for(const q of ['奶奶走了，她有沒有放心','貓走了，牠在那邊過得好嗎','最近一直夢到過世的爸爸，是不是有話跟我說'])for(const [m,x] of [['meihua',c.calcMH(1,1,1,{timestamp:ref})],['liuyao',c.JYLiuyaoCore.calculate({values:[6,7,8,9,7,8],calendar:{monthBranch:'寅',day:'甲子'},question:q})],['ziwei',mk.ziwei([1988,3,14,21,40],'female')]]){
  const t=P.build(m,x,q),r=F.read(t,m);assert.match(open(t),/心裡這份牽掛｜/,m+q);assert.doesNotMatch(open(t),/整體傾向|應期|拖住它|誰在擋/,m+q);assert.equal(r.tag.name,'牽掛',m+q);assert.match(t,/不替[他牠]傳話，這一點要溫柔地直說/,m+q);assert.doesNotMatch(t,/判斷要下得明白|本法解讀重點/,m+q);assert.match(t,/不勸他買/,m+q);}
for(const q of ['媽媽走了三年，我還是走不出來','貓走失第五天，還活著嗎'])assert.equal(!!W.questionProfile(q).facets.farewell,false,q);
for(const [q,want] of [['我的貴人在哪裡','people'],['大腸鏡要不要去做','health'],['寫小說有前途嗎','career'],['農曆年前適合剪頭髮嗎','thing'],['妹妹要嫁給一個欠債的人','family'],['社區主委要不要出來選','career']])assert.equal(W.questionProfile(q).topic,want,q);
// 長句子：誰在拿主意、兩個選項是什麼、哪些只是背景
{const D=c.JYTarotFoundation.classifyDecision,two=q=>{const d=D(q);return d.kind==='binary'?d.left+'／'+d.right:d.kind;};
 for(const [q,want] of [['店裡這半年生意掉了四成，房東又要漲房租，我想知道是要再撐到過年後還是趁現在收起來？','再撐到過年後／趁現在收起來'],['我應徵了兩份工作，一份薪水高但是要輪班，一份薪水普通但是週休二日，兩邊都錄取了，要選哪一個？','薪水高但要輪班／薪水普通但週休二日'],
  ['我兒子今年大四，不知道畢業要先當兵還是先考研究所，他問我意見我也不知道怎麼回答。','先當兵／先考研究所'],['隔壁新開了一間早餐店，我的客人都跑去那邊，我要不要也降價？','降價／先不降價'],['他離過婚有一個小孩，我爸媽很反對，我該繼續嗎？','繼續／先停下來']])assert.equal(two(q),want,q);
 for(const q of ['我不知道是不是我哪裡做錯，還是他有別人了？','投資老師說這支股票下禮拜會噴，要我趕快買，我要跟嗎？','我在交友軟體認識一個人，他叫我先幫他付關稅，我該付嗎？'])assert.notEqual(two(q).includes('／'),true,q);
 for(const [q,t] of [['最近公司有一個外派越南的機會，薪水多一倍，可是小孩才兩歲，太太不太願意，我該去嗎？','career'],['我想把老家的地賣掉換現金，可是哥哥不同意，今年賣得成嗎？','housing'],['我弟弟吸毒被抓，會不會被關很久？','legal'],['請問我適合跟屬虎的人一起開公司嗎？','business'],['我懷孕六個月了，婆婆一直說是女生不高興，我壓力很大。','family']])assert.equal(W.questionProfile(q).topic,t,q);
 for(const q of ['我想把老家的地賣掉換現金，可是哥哥不同意，今年賣得成嗎？','我前夫說想看小孩，我不想讓他看，這樣會不會被他告？'])assert.equal(W.questionProfile(q).about,null,q);assert.equal(W.questionProfile('兒子今年考大學，我想知道會上哪裡').about.who,'兒子');}
// 有人動手：先給 110、113；產後低落、長期照顧、欠薪：答完順帶給得到幫忙的地方
{const mh=q=>P.build('meihua',c.calcMH(1,1,1,{timestamp:ref}),q);const v=F.read(mh('我妹說她老公會打她，可是她不敢離婚，我可以做什麼？'),'meihua');assert.match(v.lead,/110.*113/);assert.equal(v.tag.name,'先停一下');
 assert.match(mh('我老婆產後一直情緒很低落，常常半夜哭，我不知道怎麼幫她。'),/0800-870-870.*1925/);assert.match(mh('媽媽跌倒之後一直躺在床上，兄弟姊妹推來推去，只有我在照顧，我真的好累。'),/1966/);for(const q of ['他都不打她電話了，是不是沒感覺','要不要打電話給他'])assert.doesNotMatch(mh(q),/先顧安全/,q);
 // 沒有發問、只說心事：講這件事往哪裡走，不講「偏成」「難成」
 for(const q of ['工作做到快憂鬱了，可是房貸還有二十年','我懷孕六個月了，婆婆一直說是女生不高興，我壓力很大。']){const r=F.read(mh(q),'meihua');assert.match(r.lead,/^這件事(?:眼前比較難熬|有起有伏|會慢慢好轉)/,q);assert.match(r.tag.name,/^(?:難熬|起伏|會好轉)$/,q);}}
// 「四十五歲還單身，還有正緣嗎」：先答命盤有沒有，不是只報這兩年順不順；選品也不能對單身的人說「把關係放軟」
for(const m of Object.keys(mk)){const t=P.build(m,mk[m]([1981,10,8,23,40],'female'),'四十五歲了還單身，還有正緣嗎'),r=F.read(t,m);assert.match(open(t),/整體傾向（他問的是有沒有，先看命盤的底子）｜底子/,m);assert.doesNotMatch(open(t),/一輩子都這樣/,m);assert.match(r.lead,/^底子/,m);assert.doesNotMatch(t,/把關係放軟，好好相處。/,m);}
/* 第三輪：請沒看過網站的人解讀十二份提示詞，回報前後打架、會傷人、資料不對題的地方；下面每一條都是那次修掉的。 */
{const mh=(q,n=1)=>P.build('meihua',c.calcMH(n,1+n%8,1+n%6,{timestamp:ref}),q),T=c.JYTarotFoundation,deck=require('./native-fixtures-20261003.cjs').examples(c).cards,tarot=(q,k)=>{const plan=T.routeQuestion(q).methodPlan;return P.build('tarot',{sourceProfile:'rws_reversals',methodPlan:plan,cards:plan.slots.map((x,j)=>({...deck[(k*7+j*11)%deck.length],position:x.label,isUp:(k+j)%3>0}))},q);};
 // 換款的條件不能等於預設的需要，也不能等於牌上的提醒，不然照字面讀就永遠該換
 for(const q of ['店裡生意很差，要撐到過年後還是現在就收？','跟朋友吵架了，還有機會和好嗎？','我總是付出比較多，為什麼？','女兒國三了，升學要走普高還是高職？','主管一直針對我怎麼辦？','我適合做什麼工作？','今年財運怎麼樣？'])for(let k=0;k<12;k++){const t=tarot(q,k),s=t.slice(t.indexOf('【頁尾')),alt=/明顯落在「([^」]*)」/.exec(s)?.[1];if(!alt)continue;assert.notEqual(/這一題的需要：(?:先)?([^\n]*?)(?:，再照牌上提醒的去做)?。/.exec(s)[1],alt,q+k);assert.notEqual(/，提醒他([^\n]*?)。\n/.exec(s)?.[1],alt,q+k);}
 // 吵架想和好，選的是「把話說開」那一類，不是叫他把事情看清楚
 for(let k=0;k<12;k++)assert.match(tarot('跟朋友吵架了，還有機會和好嗎？',k),/這一題的需要：(?:先)?把話說開、說清楚/);
 // 快撐不下去的人：不說「長久撐得住」，看醫生和 1925 不寫成順帶一提，也不長篇推銷
 {const t=mh('工作做到快憂鬱了，可是房貸還有二十年');assert.doesNotMatch(t,/長久撐得住|順帶補一句：這樣的狀況/);assert.match(t,/不能放在最後帶過：這樣的狀況連著兩週以上.*1925/);assert.match(t,/他心情很低，這裡縮成一句/);assert.ok(F.read(t,'meihua').rows.some(x=>x.head==='現實裡可以先做的'&&/1925/.test(x.text)));assert.doesNotMatch(open(t),/求名占|求財占/);assert.match(open(t),/人事占/);assert.doesNotMatch(t,/〔財務〕/);}
 for(const [q,z] of [['這次面試會不會上？','求名占'],['老闆說年後加薪會不會又是畫大餅','求財占'],['我總是付出比較多','人事占'],['跟客戶談合約談得成嗎','交易占|求財占|求謀占|謁見占'],['朋友欠我的錢要得回來嗎？','求財占']])assert.match(open(mh(q)),new RegExp(z),q);
 // 走了的人：不催他放下，收尾不說「以現實發生的為準」
 {const g=c.JYOracleRegister.get(17),t=P.build('oracle',{n:17,g:g.ganzhi,p:g.canonicalPoem,sourceUrl:g.poemSource,sourceNote:'本次逐首覆核版本'},'奶奶走了，她有沒有放心');assert.doesNotMatch(t,/放下已經過去|慢慢往前走。|實際以現實發生的為準/);assert.match(t,/一起過的那些日子，比盤上說的更準/);assert.match(t,/讓想念有地方放/);assert.match(t,/不要拿出來/);}
 // 掉了皮夾：停卡是第一步；他說掉在外面，就不說「像自己放錯地方」；方位從最後看到的地方算
 {const L=q=>P.build('liuren',c.JYLiurenCore.calculate({date:'2026-01-28',time:'16:06',question:q}),q),t=L('皮夾昨天在捷運上掉了，找得回來嗎？');assert.match(t,/說怎麼做：第一件先講這個：先打電話把信用卡和提款卡停掉/);assert.doesNotMatch(t,/自己放錯地方|從家裡或那天待過/);assert.match(t,/從最後看到它的地方算起/);assert.match(t,/斷案：類神不在課傳，只看它臨在哪一方/);assert.ok(F.read(t,'liuren').rows.some(x=>x.head==='現實裡可以先做的'&&/^先打電話把信用卡和提款卡停掉/.test(x.text)));assert.doesNotMatch(t.slice(t.indexOf('【頁尾')),/舍利/);}
 // 合盤：合不合要有白話的答案，兩邊都稱「你們」；不說「想換個樣子」
 for(let y=0;y<14;y++){const t=P.build('compat',c.BaziSuiteCore.createCompatibility(bz([1986+y,5,2,9,10],'female'),bz([1984+y,10,27,17,30],'male'),{scenarioId:'marriage',scenario:'marriage'}),'結婚前想知道我們兩個合不合？');assert.match(open(t),/照白話說是「[^」]*(?:合得來|不太合|不合的地方多)/);assert.doesNotMatch(t,/想換個樣子|直接稱「你」|有圓有缺/);assert.match(t,/全程稱「你們」，兩邊都照顧到/);assert.doesNotMatch(JSON.stringify(F.read(t,'compat')),/照白話說是/);}
 // 年底問、沒寫哪一年：看接下來兩年，不拿只剩一個月的今年催他；「年後」就是明年；「今年」照他說的
 for(const m of ['bazi','ziwei']){const y=q=>[...new Set([.../整體傾向[^｜]*｜[^\n]*|這幾年的走勢｜[^\n]*/g[Symbol.match](open(P.build(m,mk[m]([1981,10,8,23,40],'female'),q)))||[]].join('').match(/20\d\d(?=年)/g)||[])].join();assert.equal(y('我的工作運怎麼樣？'),'2027,2028',m);assert.equal(y('老闆說年後加薪，加得成嗎？'),'2027',m);assert.equal(y('今年工作順不順？'),'2026',m);assert.equal(y('最近工作順不順？'),'2026,2027',m);}
 // 八字：跟日主相合的是別柱的干，不是「日干和日主」；剛走完的那一步大運一定列出來；同一句話不講兩次
 for(let y=1970;y<2000;y++){const t=P.build('bazi',bz([y,1+y%12,8,(y*5)%24,40],y%2?'female':'male'),'四十五歲了還單身，還有正緣嗎');assert.doesNotMatch(t,/日干和日主|標準高/);assert.ok(t.split('緣分來的時候容易在開頭那一段就停住').length<=2,y);const L=/定盤核對｜[^\n]*?應該是：([^\n]*?)。/.exec(t);if(L)assert.match(L[1],/20(?:0|1|2)\d /,y);}
 // 紫微：祿權科是照，忌才是沖；問加薪看財帛，問主管看父母宮
 for(let k=0;k<24;k++){const t=P.build('ziwei',mk.ziwei([1975+k,1+k%12,1+k,(k*7)%24,10],k%2?'female':'male'),'老闆說年後加薪會不會又是畫大餅？');assert.doesNotMatch(t,/化[祿權科]沖到/);assert.match(open(t),/旁邊要一起看的｜財帛宮/);}
 assert.match(open(P.build('ziwei',mk.ziwei([1985,11,20,13,5],'male'),'主管一直針對我，我該離職嗎？')),/旁邊要一起看的｜父母宮/);
 // 考試升學的題目用一般牌義，不套職場的講法；兩條路眼前和以後相反時要說出來
 {const q='女兒國三了，升學要走普高還是高職？',plan=T.routeQuestion(q).methodPlan,at=ids=>P.build('tarot',{sourceProfile:'rws_reversals',methodPlan:plan,cards:ids.map(([id,isUp],j)=>({...deck.find(x=>x.id===id),position:plan.slots[j].label,isUp}))},q);
  for(let k=0;k<12;k++){const t=tarot(q,k);assert.doesNotMatch(t,/今用（事業）/);assert.match(t,/問孩子自己想要什麼/);}
  assert.match(at([[33,true],[44,true],[15,false],[55,false],[68,false]]),/牌面偏向「走普高」，差在眼前的條件[^\n]*眼前和以後的方向不同：走下去反而是「走高職」那一邊比較鬆，所以「走普高」贏在眼前/);
  assert.doesNotMatch(at([[33,true],[44,true],[15,true],[45,true],[59,true]]),/眼前和以後的方向不同/);}
 // 排老公的盤：先講清楚哪個「他」是誰；看到石頭要提醒的是他們，不是「自己」
 {const t=P.build('vedic',mk.vedic([1985,11,20,13,5]),'我老公適合創業嗎？',{birthOwner:'other'});assert.match(t,/這張盤排的是他老公的生辰/);assert.match(t,/這一段裡的「他」是來問的這個人/);assert.match(t,/放在老公常看得到的地方/);assert.doesNotMatch(t,/怪別人/);}
 // 他寫的節日換成國曆
 assert.match(tarot('店裡生意很差，要撐到過年後還是現在就收？',1),/農曆過年（初一）是2027年2月6日/);assert.doesNotMatch(tarot('三年後我會在哪裡工作？',1),/農曆過年/);
 // 個性：同一個人看起來相反的兩面，要說各在什麼場合
 {let mix=0;for(let y=1970;y<2004;y++){const b=bz([y,1+y%12,9,(y*7)%24,20],y%2?'female':'male'),t=P.build('personality',c.BaziSuiteCore.buildPersonality(b,{}),'我為什麼總是付出比較多？');assert.doesNotMatch(t,/人前比較退縮|鬆開想岔的地方/);if(/看起來相反、其實是兩個場合/.test(t))mix++;}assert.ok(mix>0,'兩個場合');}
 // 畫面：兩條路的題目，印章要說偏哪一邊；不能露出寫給 AI 的交代
 for(let k=0;k<40;k++)for(const [q,A1,B1] of [['公司要派我去日本，去還是不去？','去日本','先不去日本'],['女兒國三了，升學要走普高還是高職？','走普高','走高職']]){const t=tarot(q,k),r=F.read(t,'tarot'),w=/牌面偏向「([^」]+)」/.exec(open(t))?.[1]||'';assert.ok(r.lead.startsWith(w?'牌面偏向「'+w+'」':'兩條路差不多'),q+k);assert.equal(r.tag.name,!w?'差不多':/^先不/.test(B1)?w===A1?'偏向要':'先不要':w,q+k);assert.deepEqual(Array.from(r.rows.slice(0,2),x=>x.head),['「'+A1+'」這條路','「'+B1+'」這條路']);assert.doesNotMatch(JSON.stringify(r),/不要說成|說清楚各自|推出來|第\d+位/);}
 for(let k=0;k<30;k++){const r=F.read(tarot('這次面試會不會上？',k),'tarot');assert.doesNotMatch(JSON.stringify(r),/推出來|第\d+位|先處理或避開/);const s=F.read(tarot('小明、小華、阿偉我該選誰？',k),'tarot');assert.equal(s.rows.length>=3,true);assert.match(s.lead,/^放在一起比/);}}
// 一次問好幾件、好幾個對象：各開一路，名稱要看得出在答哪一問
for(const [q,want] of [['他還愛我嗎？還有我們會復合嗎？我該等他嗎？','他還愛我嗎/我們會復合嗎/我該等他嗎'],['想問工作、感情、健康','工作/感情/健康'],['想問今年的工作和感情','工作/感情'],['台北、台中、高雄，我該去哪裡發展？','台北/台中/高雄'],['護理師、幼教、美容，我適合哪一個？','護理師/幼教/美容']])assert.equal(c.JYTarotFoundation.routeQuestion(q).questionPlan.branches.map(b=>b.entity).join('/'),want,q);
assert.notEqual(c.JYTarotFoundation.routeQuestion('中醫、西醫、物理治療該選哪個').methodPlan.id,'multi_option');
// 還是＝仍然；錢是走不開的原因，問的是工作
for(const q of ['加班到凌晨 薪水還是那樣','分手半年了 還是放不下他','試了三年還是沒懷孕'])assert.deepEqual([!!W.questionProfile(q).asks.choice,W.questionProfile(q).ask],[false,'statement'],q);for(const q of ['我該留下來還是離職','去還是不去'])assert.equal(!!W.questionProfile(q).asks.choice,true,q);
for(const q of ['工作做到快憂鬱了，可是房貸還有二十年','好想離職 可是還有房貸'])assert.equal(W.questionProfile(q).topic,'career',q);for(const q of ['房貸還得完嗎','我想存錢可是每個月都月光'])assert.equal(W.questionProfile(q).topic,'money',q);
console.log('question fit ok');
