/* 先看到的幾句話（2026-12-26）
 * 結果頁不另外解盤：把提示詞裡同一份「本題起斷」換成對本人說的白話，去掉寫給 AI 的交代、章名、干支與術語。
 * 只刪、只換說法，不新增判斷；看不懂或換不乾淨的句子寧可不顯示（完整盤面仍在下面的「攤開整張盤」和提示詞裡）。
 * 純文字函式，node 也能測：tests/first-look-20261226.cjs */
(function(root,make){const x=make();if(typeof module!=='undefined'&&module.exports)module.exports=x;root.JYFirstLook=x;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // 寫給 AI 的交代：整句拿掉
  const AI=/問的是要不要做|直說有望|不要硬說|說清楚|講清楚|直說|照實說|不硬挑|只挑|不必每一格|照這個輕重|不替他|這副牌看的是先後|雷諾曼的先後|五輪只有先後|要說看到|方向照這個|原因從|若你認為|用問句|對照(?=。|$)|不可說成|推法拿|不要提|不能只數|由下面幾條|原題若是|只當成那段|只講一個|順帶一句|三種都報|講成|先看它說的是|說給他|他若說明|先把他這邊|這是傳統|再說怎麼開口|不要用數理|把這個當成|當成先要說|看不出成的時點|下面這類事專看|只說站的位置|先說往哪個方向|所以從明年看起|一定要用下面|喜忌要講得保留|就明說|不要說死|逐日配|不能從卦名|若兩處有出入|未取其|證成|代指|回四課|落實條件|干支上神|本次未|另取|哪一邊倒|答案主要從這裡來|不要說成|先從這裡回答|照白話說是|順帶這樣說開|不要拿來嚇|感情要先看有沒有引動|這一點要直說|請他用查得到/;
  const AIPAREN=/（[^（）]*(?:不能只數|由下面幾條|選講得通|本來是好事)[^（）]*）/g;
  function split(t){const out=[];let b='',d=0;for(const ch of String(t||'')){if('（「〔《'.includes(ch))d++;if('）」〕》'.includes(ch))d=Math.max(0,d-1);b+=ch;if(!d&&'。！？'.includes(ch)){out.push(b);b='';}}if(b.trim())out.push(b);return out;}
  // 他＝問事的本人。引號裡是他自己的話，不動
  function you(t){return String(t).split(/(「[^」]*」)/).map(p=>p[0]==='「'?p:p.replace(/(其)他|他(人|們|方|日)/g,(m,a,b)=>a?'其\u0001':'\u0001'+b).replace(/他/g,'你').replace(/\u0001/g,'他')).join('');}
  const tidy=t=>String(t).replace(/（\s*）/g,'').replace(/[；，、]+(?=[。；])/g,'').replace(/^[；，、。\s]+/,'').replace(/[；，、\s]+$/,'').replace(/；+/g,'；').replace(/。+/g,'。').trim();
  const end=t=>t&&!/[。！？]$/.test(t)?t+'。':t;
  const TAG=[[/很順|結局順(?!，中)/,'很順',2],[/很好/,'很好',2],[/偏好(?=，)/,'偏好',1],[/有代價/,'有代價',-1],[/不算壞/,'還可以',0],[/有好有壞/,'看做法',0],[/偏順|結局偏順/,'偏順',1],[/偏有望|找得到/,'有望',1],[/(?<!不)偏成|走得通/,'偏成',1],[/合起來順/,'順',2],[/不宜/,'不宜',-2],[/先守/,'先守',-1],[/要等/,'要等',0],[/偏不成|難成/,'難成',-2],[/很難/,'很難',-2],[/偏難|不好找/,'偏難',-1],[/偏不順|偏吃力/,'吃力',-1],[/合起來吃力/,'吃力',-2],[/還沒定|兩邊都有可能|拉鋸|有助有阻|好壞都有|差不多|還沒倒向/,'未定',0],[/平平|普通/,'平平',0]];
  function tagOf(t){if(/當成還沒定|還沒定：/.test(t))return {name:'未定',tone:0};const tail=/合起來(?=偏|很|順|吃|平|難|還|要)[^。；]*/.exec(t);const s=tail?tail[0]:t;let best=null;for(const [re,name,tone] of TAG){const m=re.exec(s);if(m&&(!best||m.index<best.at))best={at:m.index,name,tone};}return best?{name:best.name,tone:best.tone}:null;}

  // 六爻的斷語換成平常話：左邊是 JYLiuyaoCore.verdict 會寫出的每一句
  const N_='(?:世爻|父母|兄弟|子孫|妻財|官鬼)',Z_='[子丑寅卯辰巳午未申酉戌亥]';
  const YAO=[[N_+Z_+'逢月破','這個月使不上力'],[N_+Z_+'臨月建','這個月正好有力'],['月建'+Z_+'生扶'+N_+Z_,'這個月幫得上忙'],['月建'+Z_+'克'+N_+Z_,'這個月壓著它'],[N_+Z_+'臨日辰','今天正好有力'],['日辰'+Z_+'生扶'+N_+Z_,'起卦這個日子幫得上忙'],['日辰'+Z_+'克'+N_+Z_,'起卦這個日子壓著它'],
    ['原神發動來生，但它自己受制，力道不大','背後有人推，只是力道不大'],['原神發動來生','背後有力量在推'],['忌神雖然發動來克，但它自己也受制，力道不大','有力量在攔，不過力道不大'],['忌神發動來克','有一股力量在攔'],['動而化回頭生','動起來之後會自己好轉'],['動而化回頭克','動起來反而傷到自己'],['化進神','愈往後愈有力'],['化退神','愈往後愈沒力'],
    [N_+Z_+'旬空又無生扶','現在還是空的，也沒有人扶一把'],[N_+Z_+'衰而逢日沖，為日破','本來就弱，又被沖了一下'],['用神持世，事情就在他手邊','事情就在他手邊'],['用神生世，事情向著他來','事情向著他來'],['(?:(?:月建|日辰)'+Z_+'、?)+本身就是'+N_,'這段時間正好是它有力的時候'],['(?:(?:月建|日辰)'+Z_+N_+'、?)+直接作用到世爻','這段時間直接幫到他'],
    [N_+'持世，正好克制用神','他自己的做法正好壓著這件事'],['世爻化出官鬼','動了反而惹出煩惱'],['子孫與官鬼互化','好壞纏在一起，要小心處理'],['子孫持世，憂慮有解','擔心的事有解'],['子孫發動，克去官鬼','有力量把煩惱化開'],['官鬼發動來克世','有壓力直接衝著他來'],['世爻太弱，來了也難承接','他這邊力氣還不夠，來了也不容易接住'],
    ['用神伏藏，不在檯面上','事情還沒浮上檯面'],['用神發動，事情有動靜','事情已經有動靜'],['用神暗動','檯面下有動靜'],['子孫發動傷官','有一股力量把位子往外推'],['本卦六沖，容易散或反覆','容易散，或反覆'],['本卦六沖，過程容易反覆','過程容易反覆'],['六沖變六合，眼前談不攏，後來會慢慢合攏','眼前談不攏，後來會慢慢合攏']].map(([a,b])=>[new RegExp(a,'g'),b]);
  const cut=(t,list)=>list.reduce((s,[a,b])=>s.replace(a,b),t);
  const uniq=a=>[...new Set(a)];
  // 「1/5、12/30」照先後排；同時有年底和年初時，年初的算隔年
  const byDate=a=>{const CN='一二三四五六七八九十',k=a.map(x=>{const m=/^([一二三四五六七八九十]{1,2})月/.exec(x);return m?[m[1].length>1?10+CN.indexOf(m[1][1])+1:CN.indexOf(m[1])+1,1]:x.split('/').map(Number);}),wrap=k.some(x=>x[0]>=10)&&k.some(x=>x[0]<=3);return a.map((x,i)=>[(k[i][0]+(wrap&&k[i][0]<=3?12:0))*32+(k[i][1]||0),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);};
  const JARGON=/持世|世爻|應爻|六沖|六合|回頭[生克]|進神|退神|[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]|用神|忌神|原神|仇神|世爻|應爻|月建|日辰|旬空|伏神|納甲|本命星|宮主星|日主|印星|食傷|官殺|比劫|財星|三方|四化|化[祿權科忌]|廟|陷〕|〔|發用|天將|干支|遁干|納音|D\d/;
  // 八字：一步運、一年
  const TEN=/正官|七殺|正印|偏印|比肩|劫財|食神|傷官|正財|偏財|天干|地支|[年月日時][干支]/;
  const PLACE=[[/地支沖月支（[^）]*）/g,'工作和家裡容易有變動'],[/地支(?:半合|合)月支（[^）]*）/g,'工作和家裡會多出牽連'],[/地支沖日支（夫妻宮）/g,'感情的位置會被牽動，容易有變化'],[/地支(?:半合|合)日支（夫妻宮）/g,'感情的位置會被牽動，容易靠近'],[/地支沖日支（[^）]*）/g,'自己的生活容易有變動'],[/地支(?:半合|合)日支（[^）]*）/g,'身邊會有人或事靠過來'],[/天干合住日干（[^）]*）/g,'心思容易被一件事綁住']];
  const bzRun=t=>{const x=cut(t,PLACE).replace(/(?:天干|地支)[^：；。、（]{2}、地支[^：；。（]{2}：|(?:天干|地支)[^：；。（]{2}：/g,'').replace(/（(?:順|平|吃力|偏順|偏吃力)）/g,'');return uniq(split(x).map(l=>uniq(l.replace(/。$/,'').split(/；|(?<=牽連|變動|靠過來|綁住|靠近|變化)、/)).map(tidy).filter(y=>y&&!TEN.test(y)).join('；')).filter(Boolean)).join('。');};
  // 紫微：把星名、廟旺、宮位地支收掉，留下說法
  const zwText=t=>t.replace(/〔[^〕]*〕/g,'').replace(/(宮)（[子丑寅卯辰巳午未申酉戌亥]）/g,'$1').replace(/沒有主星，借對面\S+?的[^：]*：/g,'：').replace(/宮[^：，。；]*：/g,'宮：').replace(/(?:同宮|對面\S+?宮照過來的)有([^。]*)/g,(m,x)=>{const p=[...x.matchAll(/（([^）]*)）/g)].map(y=>y[1]);return p.length?(m.startsWith('同宮')?'裡面帶著':'對面照過來的是')+uniq(p).join('、'):'';}).replace(/生年[^。]*/g,'').replace(/；?流年四化沒有碰到這一宮/g,'').replace(/；?這十年的四化沒有直接碰到這一宮/g,'').replace(/（星在弱處，好處要打折）/g,'，只是力道要打折');

  const PALACE={命宮:'',官祿宮:'工作',財帛宮:'錢',夫妻宮:'感情',子女宮:'孩子',疾厄宮:'身體',遷移宮:'出外和外面的人',交友宮:'朋友和部屬',僕役宮:'朋友和部屬',田宅宮:'房子和家',福德宮:'心情和享受',父母宮:'長輩和文書',兄弟宮:'手足和合夥'};
  const zwPlace=t=>zwText(t).replace(/(^|。|\n)([一-龥]{1,2}宮)：/g,(m,a,b)=>b in PALACE?a+(PALACE[b]?PALACE[b]+'（'+b+'）：':''):m);

  // 二選一：盤只說現在這條路順不順、宜動還是宜守
  const PICK=[[/^這件事眼前比較難熬/,'難熬',-1],[/^這件事有起有伏/,'起伏',0],[/^這件事會慢慢好轉/,'會好轉',1],[/^(?:真的去做是)?走得通/,'走得通',1],[/^現在去做還看不出/,'未定',0],[/^現在去做偏吃力/,'先不急',-1],[/^照現在的路走下去是順的/,'偏留',1],[/^照現在的路走下去偏吃力/,'可換',-1],[/^兩邊(?:還沒分出來|差不多)/,'未定',0],[/^(?:這段時間宜守|先守)/,'宜守',0],[/^(?:這段時間撐得住變動|可以動)/,'可動',1],[/^時機還沒到/,'要等',0],[/^這一次沒有替/,'',0]];
  const chapterText=t=>uniq(t.replace(/（[^（）]*）/g,'').replace(/。.*$/,'').split('；')).join('；')+'。';
  const R={
    tarot:[[/^整體傾向/,'',t=>t.replace(/依據是第\d+位「([^」]*)」的(\S+?)(?:（[^）]*）)?。/g,'看的是「$1」那一張，$2。').replace(/（[^（）]*原典[^）]*）/g,'')],
      [/心裡怎麼想/,'對方那一邊',t=>t.replace(/、(?=第\d+位)/g,'；').replace(/第\d+位「([^」]*)」的(\S+?)(（[^）]*）)/g,'$1是$2$3')],[/^兩條路/,'兩條路',t=>t.replace(/現在的條件是/g,'現在是')],[/^卡在哪裡/,'卡在哪裡',t=>t.replace(/第\d+位/g,'')],[/^轉得動/,'從哪裡動',t=>t.replace(/第\d+位/g,'').replace(/，做法就從這一張[^；。]*/g,'').replace(/；這張本身偏難[^。]*/g,'')]],
    lenormand:[[/^整體傾向/,'',t=>t],[/直接有關/,'跟這一題最有關的牌',t=>t.replace(/在第\d+張/g,'')],[/^幫得上忙/,'幫得上忙的',t=>t.replace(/第\d+張/g,'')],[/^要留意的/,'要留意的',t=>t.replace(/第\d+張/g,'')],[/^時間/,'什麼時候',()=>'這副牌看得到先後，看不到日期。'],[/^卡在哪裡/,'卡在哪裡',t=>t.replace(/第\d+張/g,'')]],
    oracle:[[/^整體傾向/,'',t=>t],[/^關鍵句/,'最要緊的一句',t=>t.replace(/第\d句/g,'')],[/^附記/,'籤上對這一題的附記',t=>{const m=/附記（([^）]*)）/.exec(t);return m&&/「/.test(m[1])?m[1].replace(/(\S+?)「/,'$1一項寫的是「'):'';}]],
    ootk:[[/^整體傾向/,'',t=>t.replace(/走勢是[^。]*。/g,'')],[/^拖住它/,'拖住這件事的',t=>t.replace(/第.輪的/g,'')],[/^撐住它/,'撐著這件事的',t=>t.replace(/第.輪的/g,'')],
      [/^最後一輪依序是/,'最後一輪怎麼走',t=>t.replace(/，(?:更好|加強|加重|更嚴重|打折|減輕|變弱)(?=）)/g,'')],[/^跟這一題直接有關的牌/,'跟這一題最有關的牌',t=>t.replace(/第.輪裡/g,'').replace(/和([^；。（]+(?:（[^）]*）)?)配成一對/g,'配$1')],[/^時間/,'什麼時候',()=>'五輪看得到先後，看不到日期。']],
    liuyao:[[/^整體傾向/,'',t=>/拉鋸/.test(t)?'幫的和拖的都在，成敗還沒定。':/偏有望，只是/.test(t)?'偏有望，只是力道還不夠，差一個推力。':/偏難，但還沒到/.test(t)?'偏難，現在看得到的力量都在拖，要等轉機。':/當成還沒定/.test(t)?'還沒定：有一個條件卡著，解開了才算數。':/世爻(?:明顯|略)?偏有力/.test(t)?'你這邊站得住，眼前的難處偏能過去。':/世爻(?:明顯|略)?偏弱/.test(t)?'你這邊正吃力，先護住自己，不要硬撐。':/偏成/.test(t)&&!/偏不成/.test(t)?'這件事偏成。':/偏不成/.test(t)?'這件事偏不成。':t],
      [/專看的地方/,'古書專看的幾點',chapterText],[/^他自己站不站得穩/,'你自己站不站得穩',t=>t],[/^撐住它/,'撐著這件事的',t=>uniq(cut(t,YAO).replace(/。$/,'').split('；')).join('；')],[/^拖住它/,'拖住這件事的',t=>uniq(cut(t,YAO).replace(/。$/,'').split('；')).join('；')],
      [/^應期候選/,'可以多留意的時候',t=>{const m=uniq([...t.matchAll(/國曆(\S+?)交節起/g)].map(x=>x[1])),d=uniq([...t.matchAll(/近事看 (\d+\/\d+)/g)].map(x=>x[1]));const a=byDate((d.length?d:m).slice(0,3)).map(x=>d.length?x:x+'起');return a.length?a.join('、')+'（傳統推法的候選，不是保證）。':'';}]],
    liuren:[[/^整體傾向/,'',t=>t.replace(/（[^（）]*）/g,'')],[/專看的地方/,'古書專看的幾點',chapterText],[/^應期候選/,'可以多留意的日子',t=>{const m=uniq([...t.matchAll(/最近的是 (\d+\/\d+)/g)].map(x=>x[1]));return m.length?byDate(m).join('、')+'（傳統推法的候選，不是保證）。':'';}]],
    meihua:[[/^整體傾向/,'',t=>t.replace(/（[^）]*）/g,'').replace('體在這個月又沒有力，硬撐最傷','你這個月的氣勢又弱，硬撐最傷').replace('好在體正當令','好在你這個月氣勢足')],[/^原書斷語/,'《梅花易數》怎麼說',t=>{const x=t.replace(/(眼前|中途|收尾)\S(?:（最緊）)?：/g,'$1：'),p=x.replace(/。.*$/,'').split('；').map(y=>y.split('：')[1]);return p.length===3&&p[0]===p[1]&&p[1]===p[2]?'從頭到尾都是「'+p[0]+'」。':x;}],[/^去哪裡找/,'去哪裡找',t=>t.replace(/變卦\S：/,'')],[/^誰在幫/,'誰在幫你',t=>t.replace(/\S（([^）]*)）/g,'$1')],[/^誰在擋/,'誰在擋你',t=>t.replace(/\S（([^）]*)）/g,'$1')],[/^時候/,'時間',t=>t.replace(/生體、同體的卦氣：/,'').replace(/克體的卦氣：/,'')]],
    yijing:[[/^整體傾向/,'',t=>t.replace(/主辭只說情境、沒有斷好壞，就看這一卦的大方向：/,'這一句只講情境，看整卦的方向：')],[/^(?:主讀|參讀)/,l=>/^主/.test(l)?'這一卦怎麼說':'再參看',t=>t.replace(/，依《繫辭》：/,'：').replace('卦辭說','卦說')]],
    bazi:[[/^整體傾向/,'',t=>t.replace(/財星/g,'錢財那顆星').replace(/官星/g,'職位那顆星').replace(/（只剩到隔年立春，約二月四日）/g,'（只剩到立春）').replace(/夫妻宮被\S+?(?=。|；|，)/g,'感情的位置會被牽動')],
      [/底子$/,'你的命盤底子',t=>t.replace(/日主\S\S?。/g,'').replace(/日主和印星合計約占全盤\d+%，/g,'').replace(/；?格局屬[^。；]*/g,'').replace(/(?:喜用取向：)?喜([金木水火土、]+)，忌([金木水火土、]+)/g,'對你有幫助的是$1，要節制的是$2')],
      [/^跟這一題有關/,l=>/適合做什麼/.test(l)?'你手上的本錢':'這一題的那顆星',t=>t.replace(/(?:食傷|財星|官殺|比劫|印星)（([^）]*、[^）]*)）(很重|有力|很輕|原局沒有)/g,(m,a,b)=>'「'+a+'」'+({很重:'最有力',很輕:'偏弱',原局沒有:'這一塊原本沒有'}[b]||b)).replace(/(?:^|(?<=；|。))[^；。（]{2,8}（([^）]*星)）/g,'$1').replace(/（(?:透|坐|只?藏|沒)[^）]*）/g,'').replace(/；?夫妻宮是日支[^。；]*/g,'')],
      [/^自己做還是領薪水/,'自己做，還是領薪水',t=>t.replace(/這是看他靠什麼吃飯[^。]*。?/,'')],[/傳統上怎麼說/,'傳統上怎麼說',t=>t.replace(/(?:^|(?<=；))[^；。：]{2,8}：/g,'')],[/^現在這步大運/,'現在這十年',t=>bzRun(t.replace(/^\S\S，/,'').replace(/下一步\S\S，(\d{4}-\d\d) 起：/,'下一步從 $1 起：').replace(/(\d{4}-\d\d) 到 (\d{4}-\d\d)。/,'$1 到 $2，'))],
      [/^往後幾年/,'往後幾年',t=>t,2],[/^引動較集中/,'比較適合主動的年份',t=>t],[/^往後十二個月/,'',()=>''],[/性情/,'你這個人',t=>t.replace(/這兩面會在不同場合出現：[^。]*。/,'').replace(/日主屬\S，/,'').replace(/；盤上.*?過頭就/,'；過頭就').replace(/；?金最少，|；?[木火土金水]最少，/g,'；另一面是')]],
    ziwei:[[/^整體傾向/,'',t=>t.replace(/和一般人的同一宮比，/,'').replace(/（只剩到農曆年前）/g,'（只剩到過年前）').replace(/大限/g,'十年')],[/底子$/,'你這個人',zwPlace],[/^跟這一題有關/,'這一題看哪裡',t=>/官祿宮講的是做事的路數/.test(t)?zwPlace(t.replace(/官祿宮講的是做事的路數[^。]*。/,'')).replace('工作（官祿宮）','讀書做事的路數（官祿宮）'):zwPlace(t)],[/^對方那一邊/,'',()=>''],[/^現在這步大限/,'現在這十年',t=>zwText(t.replace(/（虛歲）/,'').replace(/這十年的\S+?宮走到本命\S+?宮的位置，[^：]*：/,''))],[/^往後幾年/,'往後幾年',t=>t,2],[/^自己做還是領薪水/,'自己做，還是領薪水',t=>t.replace(/這是看他靠什麼吃飯[^。]*。?/,'')],[/^旁邊要一起看/,'旁邊一起看的',zwPlace],[/^引動較集中/,'比較順的年份',t=>t],[/^往後幾個月/,'',()=>'']],
    astro:[[/^整體傾向/,'',t=>t.replace(/本命這一宮/,'這件事的底子')],[/底子$/,'你這個人',t=>t.replace(/(上升|太陽|月亮)\S{2}(第\d+宮)?：/g,'')],[/^跟這一題有關/,'這一題看哪裡',t=>t.replace(/第\d+宮（([^）]*)）是\S+?，宮主\S+?在\S+?第\d+宮，就坐在自己的宮裡，力量集中/,'「$1」這一塊力量很集中').replace(/第\d+宮（([^）]*)）是\S+?，宮主\S+?在\S+?第\d+宮，所以這件事/,'這件事').replace(/(?:(?<=^|。)[^。，（]{2,3})?和(?:[^。，（]{2,3})（([^）]*)）(互相幫忙|互相拉扯|互相卡住|合在一起)/g,(m,x,w)=>w==='互相幫忙'?'有「'+x+'」在幫忙':w==='合在一起'?'跟「'+x+'」綁在一起':'跟「'+x+'」互相拉扯').replace(/，?(?:(?<=^|。)[^。，（]{2,3})?和(?:MC|ASC|天頂|上升)\S*?互相(?:幫忙|拉扯|卡住)/g,'').replace(/這顆星[^。]*。/g,'').replace(/宮裡有([^。]*)/g,(m,x)=>{const p=[...x.matchAll(/（([^）]*)）/g)].map(y=>y[1]);return p.length?'裡面帶著'+p.join('、'):'';})],[/^感情的樣子/,'',()=>''],[/^(?:今年走到|他問的這一年)/,'這一年',t=>t.replace(/（太陽回歸盤的太陽在第\d+宮）/g,'').replace(/，由\S+?（[^）]*）作主，它本命\S+?(?=；|。)/g,'').replace(/重心在第\d+宮（([^）]*)）/g,'重心在$1').replace(/這一年的太陽回歸盤，太陽落在第\d+宮，/g,'').replace(/正好和這一題的宮位連上/g,'正好和這一題連上')],[/^走過的年份/,'走過的年份，你對照看看',t=>t],[/^往後幾年/,'往後幾年',t=>t],[/行運/,'往後一年的氣氛',t=>t.replace(/\S{1,2}星(?:幫到|卡到|走到|碰到|對上)[^：；]*：/g,'')],[/^旁邊要/,'',()=>'']],
    vedic:[[/^整體傾向/,'',t=>t.replace(/本命這一宮/,'這件事的底子').replace(/(\d{4})年走\S+?主運、\S+?副運，/,'$1年走的運').replace(/現在走\S+?主運、\S+?副運，/,'現在走的運')],[/底子$/,'你這個人',t=>t.replace(/(上升|月亮)\S{2}(第\d+宮)?：/g,'').replace(/代表自己的星（[^）]*）坐在第\d+宮：/g,'')],[/^跟這一題有關/,'這一題看哪裡',t=>(/古書說：[^。]*。/.exec(t)||[''])[0]],[/^現在的主運/,'現在這個大主題',t=>t.replace(/^\S+?，(\d{4}-\d\d) 到 (\d{4}-\d\d)。/,'$1 到 $2，').replace(/管第[^，。]*，?|坐在第\d+宮（([^）]*)），?|對他這張盤是[^，。]*，?|是這一題的代表星/g,(m,a)=>a?'重心在'+a+'，':'').replace(/照得到這一題的宮位/g,'也牽到這一題')],[/^現在的副運/,'這一兩年',t=>t.replace(/^\S+?，(\d{4}-\d\d) 到 (\d{4}-\d\d)。/,'$1 到 $2，').replace(/管第[\d、]+宮（([^）]*)），?/g,'牽到$1，').replace(/坐在第\d+宮（([^）]*)）/g,'落在$1').replace(/合著主運看/,'整體').replace(/，?是這一題的代表星/g,'').replace(/對他這張盤是幫忙的星/g,'對他是幫忙的力量').replace(/對他這張盤是帶壓力的星/g,'對他是帶壓力的')],[/^往後的副運/,'往後',t=>t.replace(/，照得到這一題的宮位/g,'，也牽到這一題').replace(/起 (\S{2})(很?偏?(?:順|吃力)|平平)/g,'起$2').replace(/，管的就是這一題的宮位|，就坐在這一題的宮位/g,'，和這一題連上')],[/^走過的主運/,'走過的這些年，你對照看看',t=>t.replace(/到 (\d{4}-\d\d) \S{2}(很?偏?(?:順|吃力)|平平)/g,'到 $1 $2')]],
    compat:[[/^整體傾向/,'',t=>t],[/^彼此怎麼看/,'你們怎麼看彼此',t=>t.replace(/（\S{2}）/g,'')],[/^合得來/,'合得來的地方',t=>t.replace(/兩個人自己的位置直接(?:\S?[五六三]合|半合|相合)（[^）]*）/g,'兩個人自己就直接合得上').replace(/，(?:又|也)?[^，；。]*合[^，；。（]*（[^）]*）/g,'')],[/^容易卡/,'容易卡住的地方',t=>t.replace(/沖是正面衝突[^。]*。/g,'').replace(/兩個人自己的位置直接/g,'兩個人自己，').replace(/，(\S*?[沖刑害破]\S*?)（[^）]*）/g,(m,x)=>'，容易'+[[/沖/,'正面衝突'],[/刑/,'互相為難'],[/害/,'悶在心裡'],[/破/,'有小磨損']].filter(y=>y[0].test(x)).map(y=>y[1]).join('、'))],[/^互相補得/,'互相補得到什麼',t=>t.replace(/（約\d+%）/g,'')],[/^婚配/,'傳統合婚怎麼看',t=>t.replace(/（[^）]*多）/g,'')],[/^對方的心意/,'',()=>''],[/^往後幾年/,'往後幾年',t=>t.replace(/(\d{4})\S{2}：/g,'$1：').replace(/夫妻的位置(\S)方被\S+?(?=；|。)/g,'$1方感情的位置會被牽動')],[/步調比較一致/,'你們步調一致的年份',t=>t]],
    name:[[/^整體傾向/,'',t=>t.replace(/傳統數理排起來：/,'')],[/^老一輩的忌諱/,'老一輩的忌諱',t=>t.replace(/他或家人若在意[^。]*。/,'')],[/・叫和寫$/,l=>l.replace('・叫和寫',''),t=>t.replace(/^讀音 /,'').replace(/；照台灣標準字形寫共 (\d+) 畫/,'；寫起來 $1 畫')],[/・數理$/,l=>l.replace('・數理','的數理'),t=>(/合起來[^。]*。/.exec(t)||[''])[0]]],
    personality:[[/性情/,'你的性情',t=>t.replace(/這兩面會在不同場合出現：[^。]*。/,'').replace(/日主屬\S，/,'').replace(/；盤上.*?過頭就/,'；過頭就').replace(/；?[木火土金水]最少，/g,'；另一面是')],[/^這一題先看/,'',()=>''],[/^看起來相反/,'兩個場合不一樣',t=>t]]};
  R.astrology=R.western=R.astro;
  // 牌名後面補上這一題的講法：取自同一份提示詞的牌表，不另外寫
  function cardNotes(body,method){const m=new Map();
    if(method==='tarot')for(const x of body.matchAll(/^\d+ [^｜\n]*｜(\S+?)・(正位|逆位)〔[^〕]*〕[^\n]*?今用(?:（[^）]*）)?：([^\n]*)/gm))m.set(x[1]+x[2],x[3].trim().replace(/[。；]+$/,''));
    if(method==='lenormand')for(const x of body.matchAll(/^\d+ (\S+?)〔[^〕]*〕　([^\n]*)/gm)){const parts=x[2].split('；'),topic=parts.find(p=>/^\S{2,4}上：/.test(p));m.set(x[1],(topic?topic.replace(/^\S{2,4}上：/,''):parts[0]).trim().replace(/[。；]+$/,''));}
    return m;}
  function withNotes(text,notes,method){if(!notes.size)return text;const seen=new Set();
    if(method==='tarot')return text.replace(/(\S{2,6}?(?:正位|逆位))(（[^）]*）)?/g,(w,name)=>{const k=[...notes.keys()].find(k=>name.endsWith(k));if(!k||seen.has(k))return w;seen.add(k);return name+'（'+notes.get(k)+'）';});
    for(const [k,v] of notes)if(v&&!seen.has(k)){const i=text.search(new RegExp(k+'(?=[（、。；，]|$)'));if(i>=0){text=text.slice(0,i)+k+'（'+v+'）'+text.slice(i+k.length).replace(/^（[^）]*）/,'');seen.add(k);}}return text;}
  // 往後幾年是一年一行；把每一年收成「年份（順不順）一句話」
  function years(rows,method){return rows.map(r=>{const m=/^(\d{4})\S{2}（([^）]*)）(.*)$/.exec(r);if(!m)return '';let t=m[3];t=method==='bazi'?bzRun(t):zwText(t).replace(/流年\S+?宮走到本命\S+?宮，?[^：]*：/,'').replace(/流年\S+?宮走到本命\S+?宮[^。；]*/,'').replace(/\S+?化[祿權科忌][^；。]*/g,'');t=tidy(split(t).filter(s=>!AI.test(s)&&!JARGON.test(s)).join(''));return m[1]+' 年'+m[2]+(t&&t.length>3?'：'+t.replace(/[。；]+$/,''):'');}).filter(Boolean).join('。\n');}

  // 命盤四法與合盤：把「合起來偏順」說成一句完整的話；問「什麼時候」先給時間；問「適合做什麼」先說盤上撐得住的那一項
  const NATAL=/^(?:bazi|ziwei|astro|astrology|western|vedic)$/,WHEN=/什麼時候|何時|幾時|多久|哪一?年|哪幾年|幾歲|幾月|哪一?個?月/;
  const SAY={natal:{順:'這件事的氣勢是順的，走得開。',偏順:'這件事大方向偏順，走得動。',平平:'這件事不算順、也不算難：盤上沒有特別推你，也沒有特別擋你，做法比時機重要。',偏吃力:'這件事眼前偏吃力，做得到，但要多花力氣，急不來。',吃力:'這件事眼前很吃力，先把手上的守好，等氣勢轉過來再動。'},
    compat:{順:'你們兩個合起來是順的。',偏順:'你們兩個合起來偏順，走得下去。',平平:'你們兩個合起來平平：不是不合，也不是天生合拍，要靠磨合。',偏吃力:'你們兩個合起來偏吃力，撐得住，但要多花力氣。',吃力:'你們兩個合起來很吃力，先看清楚卡在哪裡。'}};
  const years2=(s,n)=>uniq([...String(s||'').matchAll(/(20\d\d)(?!-?\d\d 到)/g)].map(x=>x[1])).slice(0,n);
  function timeOf(rows,method){
    const at=h=>rows.find(r=>r.head===h);
    if(method==='bazi'){const r=at('比較適合主動的年份');if(!r)return '';const best=(/(20\d\d)（條件最多）/.exec(r.text)||[])[1],rest=years2(r.text,5).filter(y=>y!==best);return best?'條件最齊的是 '+best+' 年'+(rest.length?'，其次是 '+rest.join('、')+' 年':'')+'。':rest.length?'比較有動靜的是 '+rest.join('、')+' 年。':'';}
    if(method==='ziwei'){const r=at('比較順的年份'),y=r?years2(r.text.replace(/較?(?:吃力|費力|難)[^。]*/,''),4):[];return y.length?'比較順的是 '+y.join('、')+' 年。':'';}
    const r=at('往後')||at('往後幾年');if(!r)return '';
    const seg=r.text.split('；').map(x=>({y:(/(20\d\d)/.exec(x)||[])[1],v:/吃力/.test(x)?-1:/順/.test(x)?1:0,link:/連上|牽到這一題/.test(x)})).filter(x=>x.y&&x.v>=0),hit=seg.filter(x=>x.link),pick=(hit.length?hit:seg.filter(x=>x.v>0)).slice(0,3).map(x=>x.y);
    return pick.length?(hit.length?'跟這一題連得上的是 ':'比較順的是 ')+uniq(pick).join('、')+' 年起的那段時間。':'';
  }

  // 命盤類最後再過一次：星名、大限大運、宮位這些說法收掉，留下對他有用的那半句
  const S2='[^，；。（）、\\s]{2,3}',soften=t=>t&&String(t).replace(/現在這步(?:十年大運|十年|大限)/g,'現在這十年').replace(/和一般人的同一宮比，/g,'')
    .replace(new RegExp('走'+S2+'主運、'+S2+'副運（([^）]*)）','g'),'$1').replace(new RegExp('起\\s*'+S2+'主運、'+S2+'(?=順|偏|平|吃)','g'),'起').replace(/就坐在這一題的宮位/g,'跟這一題直接有關').replace(/照得到這一題的宮位/g,'也牽到這一題').replace(/財星(?=到了|沒有到)/g,'錢的那顆星').replace(/管的就是這一題的宮位/g,'管的就是這一題')
    .replace(/[^，；。（）、\s]{2}化[祿權科忌]（([^）]*)）在(?:這一宮|對面|三方)/g,'$1').replace(/(宮裡|同宮|對面照過來的)有((?:[^，；。（）、\s]{2}（[^）]*）、?)+)/g,(m,w,x)=>(w[0]==='對'?'對面照過來的是':'裡面帶著')+uniq([...x.matchAll(/（([^）]*)）/g)].map(y=>y[1])).join('、'))
    .replace(/[^，；。（）、：\s]{2}(?:、[^，；。（）、\s]{2})*在命、事業、錢財這三宮，/g,'命、事業、錢財這三塊，');
  function read(body,method){
    body=String(body||'');const a=body.search(/【(?:[^】\n]*／)?本題起斷（/),b=a<0?-1:body.indexOf('\n【',a);if(b<a||b<0)return null;
    // 上升點就是他自己：畫面上說「你自己的步調」，不留占星名詞
    const plainAsc=method==='astro'?t=>t.replace(/(^|[。；，])(?:[^。；，（]{2,3})?和上升點（他自己）互相(幫忙|拉扯|卡住)/gm,(m,p,w)=>p+'跟他自己的步調'+(w==='幫忙'?'合得來':'互相拉扯')):t=>t;
    const lines=plainAsc(body.slice(a,b)).split('\n').slice(1).map(x=>x.trim()).filter(Boolean),rules=R[method];if(!rules)return null;
    let mind=null;const blocks=[];for(const l of lines){const i=l.indexOf('｜');if(i>0&&i<46)blocks.push({label:l.slice(0,i).trim(),rows:[l.slice(i+1).trim()]});else if(blocks.length)blocks[blocks.length-1].rows.push(l);else blocks.push({label:'',rows:[l]});}
    const out={tag:null,lead:'',rows:[]},notes=cardNotes(body,method);
    if(method==='oracle'&&!/^心裡這份牽掛｜/m.test(body)){const w=/^白話：([^\n]*)/m.exec(body);if(w)out.rows.push({head:'這支籤在說',text:end(w[1].trim())});}
    for(const bl of blocks){
      if(!bl.label)continue;const raw0=bl.rows[0].replace(AIPAREN,'');
      if(bl.label==='心裡這份牽掛'){out.tag={name:'牽掛',tone:0};out.lead=raw0.split('。')[0].replace(/^這份牽掛/,'你心裡這份牽掛')+'。';out.detail='盤上看不到走了的'+(/走了的毛孩/.test(raw0)?'毛孩':'人')+'現在怎麼樣，也沒辦法傳話；看得到的是你自己的心。';continue;}
      if(bl.label==='他本人這一邊的氣勢'){const w=/看不出([^，。]{1,4})自己的結果/.exec(raw0),who=w?w[1]:'家人',t=tagOf(raw0)||{tone:0},v=Math.sign(t.tone);out.tag={name:'換張盤',tone:0};out.lead='這張是你自己的盤，看不出'+who+'自己的結果。想知道'+who+'的事，改排'+who+'的生辰，或就這件事另外起一卦，會準得多。這張看得出的是你這一邊：'+['這段時間你自己比較吃力，先把自己顧好，才幫得上'+who+'。','這段時間你自己有起有伏，量力幫忙就好。','這段時間你自己撐得住，'+who+'需要你的時候接得上手。'][v+1];continue;}
      if(bl.label==='他自己這邊的氣力'){const w=tagOf(raw0)||{tone:0},v=Math.sign(w.tone),self=!/看不出(?:家人|牠)的病情/.test(raw0);out.tag={name:[self?'要休養':'你也要歇','有起伏','撐得住'][v+1],tone:0};
        if(self){out.lead=['這段時間你的力氣偏弱，先把休息排進來，不要硬撐。','這段時間你的狀況有起有伏，量力而為，事情別一次排太滿。','這段時間你的底氣還撐得住，照著步調走就好。'][v+1]+'盤上只看得到力氣和心情，看不出是什麼病；會不會好，看檢查和醫師。';continue;}
        out.lead=['這段時間你自己也吃力，先把自己顧好，才有力氣顧家人。','這段時間你自己有起有伏，量力照顧，能請人分擔就分擔。','這段時間你自己撐得住，家裡需要你的時候接得上手。'][v+1]+'這是你自己的盤，看不出家人的病情；會不會好，看檢查和醫師。';continue;}
      if(/^(?:盤上的氣力|孩子緣分的氣勢)$/.test(bl.label)){const birth=bl.label[0]==='孩',poem=/^籤的語氣/.test(raw0),v=/撐得住|有在動|氣勢是穩的|語氣是順的/.test(raw0)?1:/偏弱|力氣不足|要多費心|語氣是先守/.test(raw0)?-1:0;out.tag={name:(poem?['先不急','要等','語氣順']:birth?/這一胎/.test(raw0)?['多費心','有起伏','偏平穩']:['先養身','再等等','有在動']:['要休養','有起伏','撐得住'])[v+1],tone:0};out.lead=end(tidy(you(raw0.replace(/，要照實說[^。]*/g,'').replace(/走勢是([^。]*)。/,'$1。').replace(/依據是第\d+位「([^」]*)」的(\S+?)(?:（[^）]*）)?。/,'看的是「$1」那一張，$2。'))));continue;}
      if(/^整體傾向/.test(bl.label)&&/^(?:他擔心的這件事|疑點偏多|有幾處兜不攏|看不出明顯的破綻|開獎和輸贏)/.test(raw0)){const sus=/^(?:疑點|有幾處|看不出)/.test(raw0),luck=/^開獎/.test(raw0),v=/偏不會發生|看不出明顯/.test(raw0)?1:/要當心|疑點偏多/.test(raw0)?-1:0;out.tag=luck?{name:'看機率',tone:0}:{name:sus?['要留意','未定','偏平安'][v+1]:['要當心','未定','偏不會'][v+1],tone:v};out.lead=end(tidy(you(luck?'開獎和輸贏是機率，盤算不出中不中，也不報號碼。要買就當娛樂，花得起的才買。':raw0.split('。')[0]+'。'+(sus?'盤只看得出鬆緊，不能拿來認定誰做了什麼。':''))));continue;}
      {const veil=/^命盤看不出對方有沒有做什麼，這一點要直說；看得出的是([^。]*)。/.exec(raw0);if(/^整體傾向/.test(bl.label)&&veil){const v=/不太穩/.test(veil[1])?-1:/是穩的/.test(veil[1])?1:0;out.tag={name:['多留心','有起伏','還算穩'][v+1],tone:v};out.lead='命盤看不出對方有沒有做什麼，看得出的是'+veil[1]+'。真的放心不下，拿看得到的事實問清楚，比自己猜好。';continue;}}
      // 問「為什麼總是…」先說卡在哪裡；問「是不是一輩子…」先說底子，不拿這兩年順不順當答案
      if(/^卡住的原因/.test(bl.label)){out.tag={name:'看原因',tone:0};out.lead=end(tidy(you((/^命盤的底子/.test(raw0)?'':'卡住的地方在這裡：')+raw0)));continue;}
      if(/^整體傾向（他問的是(?:一輩子|有沒有)/.test(bl.label)){const w=(/底子(很?偏?(?:順|吃力)|平平)/.exec(raw0)||[])[1]||'平平';out.tag={name:w,tone:{順:2,偏順:1,平平:0,偏吃力:-1,吃力:-2}[w]||0};const [a,b]=raw0.split('眼前這幾年另外說：');out.lead=end(tidy(you(a.replace(/要顧的是主星落在弱處/,'要顧的是那顆主要的星落在弱處'))));if(b)out.detail='眼前這幾年：'+end(tidy(you(b.replace(/大限/g,'十年').replace(/（只剩到農曆年前）/g,'（只剩到過年前）'))));continue;}
      if(/^這幾年的走勢/.test(bl.label)){const text=tidy(you(raw0.replace(/^和一般人的同一宮比，/,'').replace(/大限/g,'十年').replace(/大運/g,'十年').replace(/十年十年/g,'十年').replace(/（只剩到農曆年前）/g,'（只剩到過年前）').replace(/（只剩到隔年立春，約二月四日）/g,'（只剩到立春）').replace(/，這(?:兩|幾)年(?:財星|感情的位置|[^，。]*那顆星)沒有[^。]*/g,'').replace(/夫妻宮被\S+?(?=。|；|，)/g,'感情的位置會被牽動').replace(/感情要先看[^。]*。/,'').replace(/本命這一宮/,'這件事的底子')));if(text)out.rows.push({head:'這幾年的走勢',text:end(text)});continue;}
      if(/^整體傾向/.test(bl.label)){const f=/^(?:不容易找回來|不容易自己回來|一時不容易有下落|不好找)/.test(raw0)?-1:/^(?:找不找得回來還沒定|回不回得來還沒定|有沒有下落還沒定)/.test(raw0)?0:/^(?:找得回來的機會|回得來、找得到|有下落、會回來|找得到、有下落)/.test(raw0)?1:null;if(f!=null){out.tag={name:['不好找','未定','找得到'][f+1],tone:f};out.lead=end(tidy(you(raw0.split(/盤面本身是：|（|。/)[0])));continue;}
        const own=/^命盤只看得到他這段時間的運氣，看不出([^，]*)/.exec(raw0);if(own){out.tag={name:'另起卦',tone:0};out.lead='命盤只看得到你這段時間的運氣，看不出'+own[1]+'。想找回來，另外起一卦會比較準：六壬、梅花、六爻都看得到方向。';continue;}}
      if(/^整體傾向/.test(bl.label)&&/盤面本身是：/.test(raw0)){const [say,own]=raw0.split('盤面本身是：'),mark=PICK.find(x=>x[0].test(say));if(mark&&mark[1]){out.tag={name:mark[1],tone:mark[2]};out.lead=end(tidy(you(say)))+(/結果以證據和法律為準/.test(own)?'這裡只說局勢，結果以證據和法律為準。':'');continue;}bl.rows[0]=own.replace(/先說氣勢，再照.*$/,'');out.lead='盤上沒有替兩個選項分開起數，只看得到這件事本身的氣勢：';}
      const rule=rules.find(r=>r[0].test(bl.label));if(!rule)continue;
      let head=typeof rule[1]==='function'?rule[1](bl.label):rule[1],text='';
      if(rule[3]===2)text=years(bl.rows,method);
      else{const src=(method==='personality'?bl.rows.join(''):bl.rows[0]).replace(AIPAREN,'');const whole=method==='liuyao'&&/^整體傾向/.test(bl.label);text=split(rule[2](whole?src:split(src).filter(s=>!AI.test(s)).join(''))).map(s=>s.trim()).filter(s=>s&&!AI.test(s)&&!JARGON.test(s)).join('');text=uniq(tidy(you(text)).split('；')).join('；');}
      if(/^整體傾向/.test(bl.label)){const raw=bl.rows[0];out.tag=tagOf(raw.replace(/^[^。]*；合起來/,'合起來'));out.lead+=end(tidy(withNotes(text,notes,method)));continue;}
      text=text.split('\n').map(x=>end(tidy(you(x)))).filter(Boolean).join('\n');
      if(!text||text.length<4)continue;
      // 問的是對方的心意，就先答對方那一邊，再說照現在走下去會怎樣
      if(method==='tarot'&&head==='對方那一邊'){const w=(/（(很順|偏順|兩面都有|兩種講法方向相反|偏難|很難)）/.exec(bl.rows[0])||[])[1];mind={text:end(withNotes(text,notes,method)),tone:/順/.test(w)?1:/難/.test(w)?-1:0};continue;}
      out.rows.push({head,text:withNotes(text,notes,method)});
    }
    if(method==='yijing'){
      const at=who=>new RegExp('^'+who+'[^｜\\n]*｜(?:本卦|之卦)(\\S+?)(卦辭|[初上][九六]|[九六][二三四五]|用[九六])：([^\\n]*)','m').exec(body),m=at('主讀'),n=at('參讀'),norm=x=>x.replace('无','無'),said=x=>x[2]==='卦辭'?x[3].replace(/^[^：]{1,2}：/,''):x[3],why=k=>((out.rows.find(z=>z.head===k)||{}).text||'').replace(/^[^：。]*：/,'').replace(/^[^：「。；]{1,10}說(?=「)/,'');
      const gist=/^這一卦的大意｜([^。\n]*。)/m.exec(body);if(m){const a=why('這一卦怎麼說'),b=why('再參看'),g=norm(m[1]);out.rows=[{head:'這一卦在說',text:gist?gist[1]:g},{head:'最要緊的一句',text:'「'+said(m)+'」'+(a?'照《繫辭》的講法，'+a:'')}];if(n)out.rows.push({head:'再參看',text:'「'+said(n)+'」'+(b||'')});if(!out.tag)out.tag={name:g,tone:0};}}
    if(method==='yijing'&&out.tag&&out.tag.tone===0&&!out.lead){const said2=(out.rows[1]||{}).text||'',all=said2.includes('照《繫辭》')?[...said2.slice(said2.indexOf('照《繫辭》')).matchAll(/(?:，|；)([^是；，。]+)是/g)].map(x=>x[1]):[],bad=all.some(x=>/凶|吝|厲|(?<!無)不利|無攸利|有悔|勿用/.test(x)),good=all.some(x=>/吉|亨|^利|無不利|悔亡/.test(x)),w=!(bad&&good)&&all.length&&[0,all[0]];if(w)out.tag={name:w[1],tone:/凶|吝|厲|悔(?!亡)|不利|勿/.test(w[1])?-1:/吉|亨|利|無咎|无咎|悔亡/.test(w[1])?1:0};}
    if(method==='name'&&/、/.test(out.lead.split('。')[0]))out.tag=null;
    if(mind){if(out.lead)out.rows.unshift({head:'照現在走下去',text:out.lead});out.lead=mind.text;out.tag={name:['有顧慮','在觀望','有心意'][mind.tone+1],tone:mind.tone};}
    /* 兩條路、好幾個對象各有自己的牌：蓋印和第一句都要說「偏哪一個」。
       先前拿其中一張牌的「很順」當整件事的答案，偏向「先不去」時蓋的卻是「很順」。 */
    {const main=lines.find(l=>/^整體傾向｜/.test(l))||'',pair=method==='tarot'?/^兩條路的眼前和後來｜「([^」]+)」(眼前是[\s\S]*?)；「([^」]+)」(眼前是[\s\S]*?)。(?:說清楚|$)/m.exec(lines.join('\n')):method==='lenormand'?/【兩條路】\n「([^」]+)」：([^；\n]+)；「([^」]+)」：([^。\n]+)。/.exec(body):null,
      lean=(/牌面偏向「([^」]+)」/.exec(main)||[])[1]||'',short=s=>[...s].length<=4;
      if(pair&&/^整體傾向｜(?:牌面偏向|兩條路差不多)/.test(main)){
        const [,A1,a1,B1,b1]=pair,undo=/^(?:先不|不|先停)/.test(B1)&&!/^(?:先不|不|先停)/.test(A1),path=s=>method==='tarot'?withNotes(tidy(s.replace(/（(?:很難|偏難|兩面都有|偏順|很順)）/g,'')),notes,method):s.split('→').map((x,i,L)=>(['先是',i===L.length-1?'最後走到':'接著','最後走到'][Math.min(i,2)])+withNotes(x.trim(),notes,method)).join('，');
        out.tag=lean?{name:undo?(lean===A1?'偏向要':'先不要'):short(lean)?lean:lean===A1?'偏前者':'偏後者',tone:1}:{name:'差不多',tone:0};
        out.lead=lean?'牌面偏向「'+lean+'」'+(method==='tarot'?(/差在走下去的結果/.test(main)?'，差在走下去的結果':'，差在眼前的條件'):'')+'。'+(/兩邊走下去都不輕鬆/.test(main)?'兩邊走下去都不輕鬆，這是比較之下的選擇。':/兩邊走下去都不差/.test(main)?'兩邊走下去都不差，偏的只是比較省力的那一邊。':''):'兩條路差不多，牌面沒有替你選，要看你最在意的是哪一件事。';
        const twist=/眼前和以後的方向不同[^。]*。/.exec(main);if(twist)out.lead+=tidy(you(twist[0]));
        out.detail='';out.rows=[{head:'「'+A1+'」這條路',text:end(path(a1))},{head:'「'+B1+'」這條路',text:end(path(b1))}].concat(out.rows.filter(r=>r.head!=='兩條路'));}
      else{const each=[...main.replace(/^整體傾向｜/,'').matchAll(/「([^」]+)」(偏成，看得到好結果|偏有望|偏成|還沒定，兩邊都有可能|還沒定|偏難|照現在走下去難成|照這樣走下去難成)(?:（結果位|，收在)([^；]*?)(?=；|。$|$)/g)].map(m=>({e:m[1],w:m[2].split('，')[0],v:/偏成/.test(m[2])?2:/偏有望/.test(m[2])?1:/還沒定/.test(m[2])?0:/偏難/.test(m[2])?-1:-2,c:m[3].replace(/）$/,'').replace(/（(?:很難|偏難|兩面都有|偏順|很順|本身沒有順逆|旁邊[^）]*)$/,'')}));
        if(each.length>1){const pickOne=/選誰|選哪|哪(?:一)?(?:個|家|間|份|位|裡|邊|所|科)|誰比較/.test((/【原問題】\s*([^\n]*)/.exec(body)||[])[1]||''),best=each.slice().sort((x,y)=>y.v-x.v),clear=best[0].v>best[1].v;
          out.rows=each.map(x=>({head:'「'+x.e+'」',text:end(x.w.replace(/^照[^難]*難成$/,'照現在走下去難成')+'，'+(method==='tarot'?'走到最後是':'最後走到')+withNotes(x.c,notes,method))})).concat(out.rows);out.detail='';
          out.tag=pickOne&&clear?{name:short(best[0].e)?best[0].e:'有先後',tone:1}:{name:pickOne?'差不多':'分開看',tone:0};
          out.lead=pickOne?clear?'放在一起比，牌面最順的是「'+best[0].e+'」。先後說的是走向，要付出什麼看下面各自那一段。':'放在一起比，牌面沒有分出先後，要看你最在意的是哪一件事。':'你問了'+'兩三四五六'[Math.min(each.length,6)-2]+'件事，各有各的答案，分開看比較清楚。';}}}
    // 有「合起來」的，先說合起來，細目放後面
    const sum=/^([\s\S]*?)[；。]\s*合起來([^。；，]{1,8})(?:，([^。；]*))?。([\s\S]*)$/.exec(out.lead);if(sum){out.lead='合起來'+sum[2]+'。';out.detail=end(tidy(sum[1]))+(sum[3]?end(tidy(sum[3])):'')+sum[4];}
    if(method==='ootk')out.lead=out.lead.replace(/^結局順。/,'走到最後是順的。').replace(/^結局/,'走到最後');
    const q=(/【原問題】\s*([^\n]*)/.exec(body)||[])[1]||'',said=/^合起來(順|偏順|平平|偏吃力|吃力)。$/.exec(out.lead),talk=said&&(NATAL.test(method)?SAY.natal:method==='compat'?SAY.compat:null);
    if(talk)out.lead=talk[said[1]];
    if(WHEN.test(q)&&NATAL.test(method)){const t=timeOf(out.rows,method);if(t){out.detail=(out.lead||'')+(out.detail||'');out.lead=t;}}
    else if(WHEN.test(q)){const i=out.rows.findIndex(r=>/^(?:可以多留意的(?:時候|日子)|時間)$/.test(r.head));if(i>=0&&out.lead){const t=out.rows.splice(i,1)[0].text;out.detail='要說時間，可以多留意 '+t+(out.detail||'');}}
    // 問「為什麼」先說卡在哪裡；問「怎麼辦」先說從哪裡動
    if(/為什麼|為何|怎麼會|什麼原因|卡在哪|問題出在/.test(q)&&!NATAL.test(method)){const i=out.rows.findIndex(r=>/^(?:卡在哪裡|拖住這件事的|誰在擋你)$/.test(r.head));if(i>=0){const t=out.rows.splice(i,1)[0];out.detail=(out.lead||'')+(out.detail||'');out.lead='卡住這件事的是：'+t.text;}}
    else if(/怎麼辦|怎麼做|該怎麼|如何(?!？?$)|怎樣才/.test(q)&&!NATAL.test(method)){const i=out.rows.findIndex(r=>r.head==='從哪裡動');if(i>=0)out.detail=(out.detail||'')+out.rows.splice(i,1)[0].text;}
    if(!out.lead){const i=out.rows.findIndex(r=>r.head==='自己做，還是領薪水');if(i>=0){out.lead=out.rows.splice(i,1)[0].text;out.tag={name:/^偏向自己/.test(out.lead)?'自己做':/^偏向在/.test(out.lead)?'在單位':'兩邊',tone:0};}}
    if(!out.lead&&NATAL.test(method)){const at=h=>out.rows.find(r=>r.head===h),r=/我(?:到底)?(?:是|算)?(?:什麼|怎麼?)樣的人|個性|性格|天賦|優點|缺點/.test(q)&&at('你這個人')||at('你手上的本錢')||at('這一題看哪裡')||at('傳統上怎麼說')||at('你這個人');if(r){out.rows=out.rows.filter(x=>x!==r);const trait=/樣的人|個性|性格|天賦|優點|缺點/.test(q);out.lead=r.head==='你手上的本錢'?'你手上的本錢：'+r.text:trait?r.text.replace(/整個看下來[^。]*。/,''):r.text;if(!out.tag)out.tag={name:'本命',tone:0};}}
    // 兩個選項只起了一次：照「一事一占」的老規矩，告訴他怎麼才比得出來
    {const two=/沒有替「([^」]+)」和「([^」]+)」分別起盤/.exec(body);if(two)out.rows.push({head:'想比較兩邊',text:(NATAL.test(method)?'命盤說的是你這個人和這段時間，不替選項打分數。改用塔羅或雷諾曼，一次就能分成兩條路；':'替「'+two[1]+'」和「'+two[2]+'」各起一次，一次只問一件事，再把兩次放在一起看；')+(NATAL.test(method)?'也可以替「'+two[1]+'」和「'+two[2]+'」各起一卦。':'或改用塔羅、雷諾曼，一次就能分成兩條路。')});}
    /* 現實裡有更急的事（像詐騙、高薪出國、要不要把孩子生下來）：畫面最前面先講這件事，盤上的話退到後面，
       不能讓「很順」兩個字壓過它。 */
    if(NATAL.test(method)){out.lead=soften(out.lead);out.detail=soften(out.detail);out.rows.forEach(r=>{r.text=soften(r.text);});out.rows=out.rows.filter(r=>r.text&&r.text.length>3);}
    const first=/^先顧安全：第一段就把這件事講清楚：(.*?)盤上順不順，都不影響這一段/m.exec(body),later=[...body.matchAll(/^順帶補一句：([^\n]*)$|第一件先講這個：([^\n]*?)接著|^做法裡一定要講到這件事，不能放在最後帶過：([^\n]*)$/gm)].map(x=>(x[1]||x[2]||x[3]).trim());
    if(first){out.rows=[{head:'盤上的話先放著',text:/孕產兒/.test(first[1])?'盤上只看得出你這段時間的力氣，和誰幫得上忙，不拿來替你決定。':/113/.test(first[1])?'人先平安最要緊。感情和姻緣要不要走下去，等安全了再說。':/護照/.test(first[1])?'盤上順或不順，說的不是那份工作是真是假。先確認清楚，再回來看盤。':'盤上順或不順，說的不是對方可不可信。先把這件事查清楚，再回來看盤。'}];out.lead=first[1].trim();out.detail='';out.tag={name:'先停一下',tone:-1};out.urgent=true;}
    later.forEach(t=>out.rows.push({head:'現實裡可以先做的',text:t}));
    if(!out.lead&&!out.rows.length)return null;
    // 排的是家人的生辰：盤上的話講的是那個人，不能對著問的人說「你」
    const kin=/這張盤排的是他([^，。]{1,4})的生辰[^。]*。下面資料裡寫的「他」都是指他/.exec(body);
    if(kin){const who=kin[1],turn=t=>t?String(t).split(/(「[^」]*」)/).map(p=>p[0]==='「'?p:p.replace(/你(?!對照)/g,who)).join(''):t;out.lead=turn(out.lead);out.detail=turn(out.detail);out.rows.forEach(r=>{r.head=turn(r.head);r.text=turn(r.text);});out.who=who;}
    return out;
  }
  return Object.freeze({version:'20261227-look2',read,you});
});
