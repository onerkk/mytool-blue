/* 六壬大全卷三分類占。Consume liuren-core's actual annual() participant schema. */
(function(root){'use strict';
  const VERSION='20261217native141',SOURCE='https://zh.wikisource.org/zh-hant/六壬大全/3';
  const A=x=>Array.isArray(x)?x:[],clone=x=>x==null?null:JSON.parse(JSON.stringify(x));
  const B=Array.from('子丑寅卯辰巳午未申酉戌亥');
// BEGIN SHARED FINANCIAL QUESTION
function financialSubject(question) {
  var q = String(question || '').replace(/\s+/g, '');
  var noun = q.match(/[財财]|[錢钱](?!包)|收入|[獲获]利|利[潤润]|投[資资]|付款|[費费]用|[營营]收|[現现]金|金[額额]|[賺赚]|尾款|頭款|貨款|押金|訂金|定金|退款|帳款|應收款|房貸|核貸|撥款|回款|收款|成本|售[價价]|[價价]格|股[價价]|[經经][濟济]|[賠赔][償偿]|中[獎奖]|彩券|[發发]票|彩金|[獎奖]金|年[終终][獎奖]|退休金|退休俸|月退俸|[資资]遣[費费]|薪[資资水酬]|工[資资]|月薪|底薪|加薪|[調调]薪|分[紅红]|[紅红]利|津[貼贴]|[補补]助金|存款|[儲储]蓄|[報报]酬|股利|股息|欠款|[還还]款|[負负][債债]|借[貸贷]|[貸贷]款/);
  if (noun) return noun[0];
  // 年終 can be a date. Treat the shorthand as compensation when it is being paid or measured.
  if (/(?:發給|給|發放|補發|領取|領到|拿到)(?:我|我們|員工)?(?:今年|明年|去年|這筆|一筆|一份|幾個月|的){0,2}年[終终](?!聚餐|晚宴|尾牙|活動|會議|考核|評鑑|聚會|報告|表單)|年[終终](?:能不能|能否|能|會不會|到底|還|預計|可不可以){0,3}(?:拿得到|領得到|入帳|到帳|發下來|有幾個月)/.test(q))return '年終';
  var bonus = q.match(/年[終终](?=(?:可以|可能|大概|大約|大约|大致|[會会能可])*(?:[領领拿發发給给]到?|有多少|多少|幾個月|几个月|比去年|[入到]帳))|(?:[領领拿發发給给]到?|有沒有|有没有|有|沒|没)(?:今年|明年|去年|多少|多少的|我的|的)?(年[終终])(?!聚餐|晚宴|尾牙|活動|活动|會議|会议|考核|評鑑|评鉴|聚會|聚会)/);
  return bonus ? (bonus[1] || bonus[0]) : '';
}
function isFinancialQuestion(question) {
  return Boolean(financialSubject(question));
}
function isFinancialAmountQuestion(question) {
  var clauses = String(question || '').replace(/\s+/g, '').split(/[？?；;。！!]/);
  return clauses.some(function (clause) {
    if (!isFinancialQuestion(clause)) return false;
    if (/(?:機率|概率|成功率|比率|人數|人数)(?:有|是|為|为)?多少/.test(clause)) return false;
    return /多少(?![人個个位次張张組组項项枚份件天日月年歲岁家種种本台臺倍成％%點点筆笔單单顆颗條条間间封通則则]|小[時时]|分[鐘钟])|[幾几](?:元|[萬万]|千|百|[塊块])|(?:金[額额])(?:[區区][間间]|[為为]何|是|落在|大概)|[確确]切金[額额]|[價价]位/.test(clause);
  });
}
// END SHARED FINANCIAL QUESTION
  function topic(q){
    const out=[];q=String(q||'');
    if(/財|錢(?!包)|钱(?!包)|收入|利潤|利润|買賣|买卖|交易|求財|求财/.test(q)||isFinancialQuestion(q))out.push('wealth');
    // 卷三「行人」指人的行蹤。回覆、還款及物品找回不需要對方行年。
    const movement=q.replace(/(?:找|拿|收|退|討|要|賺|匯|寄|送|領|追|取|撿|運|補|換|搬|贖|赢|贏)(?:得|不)?回[來来]/g,'');
    if(/行人|歸來|归来|失聯|失联|人在何方|回家|返家|返鄉|回國|回国|歸隊|回公司/.test(movement)||
       /(?:他|她|人|朋友|同事|父|母|爸|媽|兄|弟|姊|姐|妹|孩子|兒子|女兒|丈夫|太太|老公|老婆|男友|女友|伴侶|家屬|親戚|旅客|同學|主管|客戶|出差|出國).{0,12}回[來来]/.test(movement))out.push('traveler');
    if(/病|疾病|康復|康复|住院|症狀|症状/.test(q))out.push('illness');
    if(/空亡|虛假|虚假|落空|能不能成|是否成/.test(q))out.push('void-general');
    const work=root.JYReadingWorkflow?.situation?.(q)?.workDecision??/上班|值班|輪班|交接|代班|出勤|調班/.test(q);
    if(work)out.push('work-obligations');
    return [...new Set(out)];
  }
  function compute(r,question){
    if(!r||A(r.transmissions).length!==3)return {version:VERSION,status:'insufficient-data',missing:['完整三傳'],source:SOURCE};
    const ts=topic(question??r.question),first=r.transmissions[0],checks=[];
    if(first.empty)checks.push({id:'initial-void',topic:'void-general',status:'matched',evidence:clone(first),
      readingScope:'發用旬空是傳統條件；須合讀填實、出旬及原題喜憂，不能斷言現實結果已落空。'});
    if(ts.includes('work-obligations')){
      const ref='https://zh.wikisource.org/zh-hant/六壬大全/7',brief=p=>p?{branch:p.branch,earth:p.earth,kinship:p.kinship,general:p.general,empty:p.empty}:null;
      const constraint=r.transmissions.every(p=>p.kinship==='官鬼'),relations={子:'卯',丑:'戌',寅:'巳',卯:'子',辰:'辰',巳:'申',午:'午',未:'丑',申:'寅',酉:'酉',戌:'未',亥:'亥'};
      const edges=[[0,1],[1,2],[2,0]].map(([a,b])=>({from:r.transmissions[a].branch,to:r.transmissions[b].branch,punishes:relations[r.transmissions[a].branch]===r.transmissions[b].branch}));
      checks.push({id:'work-self-environment',topic:'work-obligations',status:'calculated',source:ref,
        evidence:{self:brief(r.courses[0]),environment:brief(r.courses[2]),transmissions:r.transmissions.map(brief),edges},
        readingScope:'干與支兩端先分讀；工作情境是現代問事應用，不宣稱古籍有排班公式。支不固定等於同事，天空天將也不等於旬空或現實無人。'});
      checks.push({id:'work-constraint-chain',topic:'work-obligations',status:constraint?'matched':'not-matched',source:ref,
        evidence:{allTransmissionsConstrainDay:constraint,branches:r.transmissions.map(p=>p.branch),initialVoid:!!first.empty,season:r.seasonal?.states||null},
        readingScope:constraint?'可合讀為職責／約束反覆牽動的象徵線索，須比較本人低落與外在任務兩種解釋；初空、旺衰及救應都保留。可核問是否替補或交接未到位，不能推出有人請假、人數或一定停工。':'未成立三傳皆官鬼；不得為配合工作題硬寫壓力鏈或人力不足。'});
    }
    if(ts.includes('wealth')){
      const places=A(r.plate).filter(x=>x.kinship==='妻財');
      checks.push({id:'wealth-placements',topic:'wealth',status:places.length?'calculated':'not-found',evidence:clone(places),
        readingScope:'妻財實際落點、旬空與生克條件；見財不保證得財。'});
      const dragon=A(r.plate).filter(x=>x.general==='青龍');
      checks.push({id:'wealth-green-dragon',topic:'wealth',status:dragon.length?'calculated':'not-found',evidence:clone(dragon),readingScope:'青龍為求財輔類神，保留實際六親與旺衰空亡，不把它直接當財星或金額。'});
      // The cited rule concerns BOTH heaven and earth being void, not merely first.empty.
      const empty=A(r.xun?.empty),both=places.filter(x=>empty.includes(x.earth)&&empty.includes(x.sky||x.branch));
      checks.push({id:'wealth-void',topic:'wealth',status:both.length?'matched':'not-matched',evidence:clone(both),
        conditions:{heavenAndEarthBothVoid:true,emptyBranches:clone(empty)},
        readingScope:'卷三財物占天地上下俱空條件；與一般發用旬空分列，不把單邊空亡冒充雙空。'});
    }
    if(ts.includes('illness'))checks.push({id:'illness-void-age',topic:'illness',status:'missing-required-input',
      requires:['新病／久病的實際病程'],missing:['本引擎未收病程長短，不能自行套新病／久病分支'],
      evidence:{initialVoid:!!first.empty},readingScope:'病占傳統條件不作醫療診斷或預測死亡。'});
    if(ts.includes('traveler')){
      const participants=A(r.participants),known=participants.filter(p=>B.includes(p.annualBranch));
      const locations=known.map(p=>({label:p.label,annualBranch:p.annualBranch,natalBranch:p.natalBranch,
        upper:clone(A(r.plate).find(x=>x.earth===p.annualBranch)),
        annualLocatedOn:clone(A(r.plate).find(x=>(x.sky||x.branch)===p.annualBranch)),source:p.source}));
      checks.push({id:'traveler-year-location',topic:'traveler',status:locations.length?'calculated':'missing-required-input',
        requires:['所問行人的行年及人物歸屬'],missing:locations.length>1?['多位行年不得擅自選成行人；須按原題人物核對']:
          locations.length?[]:['行人行年；僅有本命地支不能代替行年'],evidence:locations,
        readingScope:'行年地盤上的上神與行年天盤所臨地盤分列；不把年命或三傳替代原文行年。'});
    }
    return {version:VERSION,status:'calculated',topics:ts,checks:checks.filter(x=>ts.includes(x.topic)||x.topic==='void-general'),source:SOURCE,
      policy:'先讀四課三傳九宗門，分類條件後置；未知病程、人物與行年不由AI猜。'};
  }
  /* 2026-12-26 分類專章：同一課式，問行人、問財、問官非看的地方不一樣。
     條文取自《六壬粹言》（指南匯箋）行人、捕亡、求財、公訟、盜賊、婚姻、考試、仕宦、出行、趨謁各章；條件由課式直接核對，成立才列。 */
  const EL={子:'水',亥:'水',寅:'木',卯:'木',巳:'火',午:'火',申:'金',酉:'金',辰:'土',戌:'土',丑:'土',未:'土'},GE={甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
  const GEN={木:'火',火:'土',土:'金',金:'水',水:'木'},CTL={木:'土',土:'水',水:'火',火:'金',金:'木'},HE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
  const idx=z=>B.indexOf(z),clash=(a,b)=>(idx(a)-idx(b)+12)%12===6,HAI={子:'未',未:'子',丑:'午',午:'丑',寅:'巳',巳:'寅',卯:'辰',辰:'卯',申:'亥',亥:'申',酉:'戌',戌:'酉'},trio=(a,b)=>a!==b&&(idx(a)-idx(b)+12)%4===0;
  const DIR={子:'正北',丑:'北偏東',寅:'東偏北',卯:'正東',辰:'東偏南',巳:'南偏東',午:'正南',未:'南偏西',申:'西偏南',酉:'正西',戌:'西偏北',亥:'北偏西'};
  const HORSE={申:'寅',子:'寅',辰:'寅',寅:'申',午:'申',戌:'申',巳:'亥',酉:'亥',丑:'亥',亥:'巳',卯:'巳',未:'巳'},SKYHORSE={寅:'午',卯:'申',辰:'戌',巳:'子',午:'寅',未:'辰',申:'午',酉:'申',戌:'戌',亥:'子',子:'寅',丑:'辰'},TOMB={木:'未',火:'戌',土:'辰',金:'丑',水:'辰'},DE={甲:'寅',己:'寅',乙:'申',庚:'申',丙:'巳',辛:'巳',戊:'巳',癸:'巳',丁:'亥',壬:'亥'};
  const GOOD=['貴人','六合','青龍','太常','太陰','天后'],KIN=[['父母',/爸爸|媽媽|爸媽|父母|父親|母親|爺爺|奶奶|阿公|阿嬤|外公|外婆|公公|婆婆|長輩|爸|媽/],['子孫',/兒子|女兒|(?<![男女])孩子|小孩|孫子|孫女|姪|外甥|貓|狗|寵物|毛孩/],['兄弟',/哥哥|弟弟|姊姊|姐姐|妹妹|兄弟|姊妹|姐妹|(?<=我)(?:哥|弟|姊|姐|妹)|朋友|同學|同事/],['妻財',/老婆|太太|妻子|女友|女朋友|前妻/],['官鬼',/老公|丈夫|先生(?!們)|男友|男朋友|前夫/]];
  // 走失的動物看牠所屬的那一位：犬戌、貓寅（《六壬大全》功曹「禽虎豹貓」）、牛丑、馬午、羊未、豬亥、禽鳥酉、兔卯、鼠子、蛇巳、龜鱉丑
  const PET=/貓|狗|犬|毛孩|毛小孩|寵物|鸚鵡|鳥|鴿|雞|鴨|鵝|兔|倉鼠|老鼠|天竺鼠|牛|羊|豬|蛇|烏龜|馬(?=不見|走失|跑)/,KIND=[['寅',/貓/],['戌',/狗|犬/],['酉',/鸚鵡|鳥|鴿|雞|鴨|鵝/],['卯',/兔/],['子',/鼠/],['巳',/蛇/],['丑',/牛|龜/],['未',/羊/],['亥',/豬/],['午',/馬/]];
  const ITEM=[['酉',/戒指|項鍊|手鍊|耳環|首飾|珠寶|玉|鐲|手錶|鏡/,'珠玉金飾'],['申',/鑰匙|金|刀|錢包|皮夾|現金|錢/,'金屬錢財'],['未',/衣|外套|帽|食|便當/,'衣物食品'],['卯',/車|船|機車|腳踏車/,'舟車'],['寅',/證件|護照|身分證|文件|合約|書|木|桌|椅/,'文書木器'],['巳',/手機|電腦|平板|筆電|耳機|充電|相機/,'電火之器']];
  function chapterKind(q){
    const W=root.JYReadingWorkflow,p=W?.questionProfile?.(q)||{},f=p.facets||{},t=p.topic||'';q=String(q||'');
    if(f.birth&&/^(?:health|family|love|self|other|)$/.test(t))return 'birth';
    if(t==='health'||f.clinical)return 'health';
    // 問的是一則消息、一份文件到不到：看朱雀（文書信息之神），不看財官。
    if(!/錄取|考上|面試|升遷|升職|放榜|核准|批准|還錢|匯款|入帳/.test(q)&&t!=='missing'&&t!=='lost'&&(/已讀|不讀不回|沒回我|不回我|回(?:覆|音|訊|信)|(?:回|傳|密|打電話給|打給|聯絡|聯繫|來找)(?:我|他|她)/.test(q)||/(?:證明|文件|公文|掛號|信件|包裹|訊息|消息|通知|電話)[^，,。？?]{0,10}(?:到|來|收到|下來|有|寄)|(?:收到|等到|接到)[^，,。？?]{0,8}(?:證明|文件|公文|掛號|信件|包裹|訊息|消息|通知|電話)/.test(q)))return 'message';
    if(PET.test(q)&&(t==='missing'||t==='lost'||f.lost||f.pet&&/走失|走丟|不見|跑掉|跑走|飛走|失蹤|找不到|找得到|回來/.test(q)))return 'animal';
    if(t==='missing'||/走失|走丟|失聯|離家|沒回家/.test(q)&&!f.lost)return 'traveler';if(/(?:何時|什麼時候|幾時|會不會|會|能)[^，,。？?]{0,6}(?:回來|回家|到家|回國)/.test(q)&&t!=='love'&&t!=='money')return 'traveler';
    if(t==='pet'&&f.lost)return 'traveler';if(t==='lost'||f.lost)return 'lost';if(t==='legal'||f.legal)return 'lawsuit';
    if(t==='study')return 'exam';if(t==='money'||t==='business')return 'wealth';if(t==='career')return /搶.{0,4}(?:功|客戶|案子|業績)|針對|排擠|霸凌|黑鍋|告狀|穿小鞋|欺負|刁難|陷害|搞我|背後.{0,3}(?:說|捅|講)|(?:說|講|傳|散播|放)[^，,。？?]{0,5}(?:壞話|閒話|八卦|謠言|是非)|造謠|抹黑|中傷|打小報告|扯後腿|處不來|處不好|合不來|吵架|翻臉|冷戰|不順眼|丟給我/.test(q)&&!/升遷|升職|離職|辭職|跳槽|換工作|錄取|面試|裁員|資遣/.test(q)?'visit':'office';if(t==='abroad'&&!/簽證|申請/.test(q))return 'journey';
    if(t==='love')return 'marriage';if(/吵|爭|翻臉|對立|告/.test(q)&&(t==='people'||t==='family'))return 'lawsuit';if(t==='people'||t==='family'||f.invitation)return 'visit';
    if(/比賽|競賽|球賽|決賽|對決|選上|當選|選舉/.test(q))return 'contest';
    if(t==='housing'||f.relocation)return 'house';if(f.papers||/簽證|申請|證件|文件|合約/.test(q))return 'document';
    return 'general';
  }
  function chapter(r,question,kind){
    const q=String(question??r?.question??'');kind=kind||chapterKind(q);const cs=A(r?.courses),ts=A(r?.transmissions),pl=A(r?.plate);
    if(!kind||cs.length!==4||ts.length!==3||pl.length!==12)return {kind:'',rules:[]};
    const gan=r.day.gan,zhi=r.day.zhi,ge=GE[gan],ze=EL[zhi],gu=cs[0].branch,zu=cs[2].branch,T=ts.map(x=>x.branch),season=r.seasonal?.states||{},strong=z=>/旺|相/.test(season[EL[z]]||''),out=[];
    const add=(tone,text,rule)=>{if(!out.some(x=>x.rule===rule))out.push({tone,text,rule});},gives=(a,b)=>GEN[a]===b,hits=(a,b)=>CTL[a]===b,at=z=>pl.find(x=>x.branch===z),inPlay=z=>cs.some(x=>x.branch===z)||T.includes(z),empty=z=>!!at(z)?.empty,gen=g=>pl.find(x=>x.general===g),kinIn=k=>[...cs,...ts].filter(x=>x.kinship===k);
    const month=r.time?.pillars?.month?.zhi,trend=()=>{const good=p=>!p.empty&&(gives(EL[p.branch],ge)||p.kinship==='子孫'&&kind!=='office'||p.kinship==='妻財'&&kind==='wealth'||GOOD.includes(p.general)&&p.kinship!=='官鬼');const a=good(ts[0]),b=good(ts[2]);if(!a&&b)add(1,'開頭不順，愈到後面愈好','初凶末吉終須吉');else if(a&&!b)add(-1,'開頭看起來好，後面要提防變卦','初吉終凶定是凶');};
    const tail={exam:'後段容易鬆掉',marriage:'走到後面容易落空，要早點把話說定',visit:'答應的事到後面容易不算數',journey:'回程或收尾容易有變',office:'快定下來時容易生變',birth:'過程要多看顧，別太勞累',house:'談到最後容易變卦',document:'快下來時容易再補件',contest:'後段容易鬆掉'}[kind]||'快到手的時候容易落空';
    const hollow=()=>{if(ts[0].empty&&ts[1].empty&&!ts[2].empty)add(1,'前面兩步都落空，撐到最後一步才見真章','初中空陷，末傳可救');else if(ts[2].empty)add(-1,tail,'末傳空亡');else if(ts[0].empty)add(-1,'起頭的消息不實，要重新開頭','初傳空亡，先時有阻');else if(ts[1].empty)add(-1,'走到一半會卡一下','中傳空亡，半途有阻');};
    if(kind==='traveler'){
      const kin=KIN.find(k=>k[1].test(q))||['兄弟'],named={父母:/媽|母|奶|嬤|婆/.test(q)?'天后':'太常',妻財:'天后',官鬼:'青龍',子孫:'六合',兄弟:/姊|姐|妹/.test(q)?'太陰':/朋友|同學|同事/.test(q)?'六合':''}[kin[0]],found=kinIn(kin[0]),spots=[...new Set(found.map(x=>x.branch))].map(at).filter(Boolean),back=named?gen(named):null;
      if(spots.length){const p=spots[0];add(p.empty?-1:1,(p.empty?'人的訊息有在動，但還落空':'人還看得到蹤跡')+'。先往'+DIR[p.earth]+'找'+(spots[1]?'，其次'+DIR[spots[1].earth]:''),'捕亡章：類神入課傳，視其所臨何方');}
      else if(back)add(0,'課裡沒有直接看到那個人，照代表那個人的那一位看，先往'+DIR[back.earth]+'找','捕亡章：類神不入，則專責將神');
      const horses=[HORSE[zhi],SKYHORSE[month]].filter(Boolean),h=T.findIndex(z=>horses.includes(z));if(h>=0)add(1,['人正在移動，很快會有消息','人會動起來，消息要再等一下','要等到後面才會動身或有消息'][h],'行人章：二馬入傳，初速末遲');
      if(ts[0].empty)add(-1,'那個人一開始有事情絆住','行人章：初傳空，先時有阻');if(ts[1].empty)add(-1,'那個人半路會耽擱','行人章：中傳空，半途有阻');if(ts[2].empty)add(-1,'到了附近還會拖一下','行人章：末傳空，近地遷延');
      if(hits(EL[T[0]],EL[T[2]]))add(1,'那個人心裡已經有回頭的意思','行人章：初克末，車已駕');else if(hits(EL[T[2]],EL[T[0]]))add(-1,'那個人現在還沒有想回來','行人章：末克初，人未旋');
      if(T[2]===gu||T[2]===zu)add(1,'近日就會有下落','行人章：末足抵干支');
      if(/伏吟/.test(JSON.stringify(r.method?.tags||r.method?.type||'')))add(1,'人在不遠的地方','捕亡章：伏吟主近');if(/返吟|反吟/.test(JSON.stringify(r.method?.tags||r.method?.type||'')))add(-1,'人已經走得比較遠','捕亡章：反吟主遐');
      const de=DE[gan];if(T[0]===de&&(HE[de]===zhi||trio(de,zhi)))add(1,'那個人會自己回來','捕亡章：日德發用與支相合');
      const gang=at('辰');if(gang)add(/[寅申巳亥]/.test(gang.earth)?1:-1,/[寅申巳亥]/.test(gang.earth)?'那個人在外頭還算安穩':/[子午卯酉]/.test(gang.earth)?'那個人平安，但心裡有煩惱、不好受':'處境不太穩，要儘快找到人','行人章：天罡加孟仲季');
    }
    if(kind==='animal'){
      // 《六壬心鏡》占求失畜：看所屬那一位臨何方；加在干支歸本方；下剋上遭拘禁；神將相生不損傷；元武天空賊偷去，六合太陰人匿藏，朱雀貴人官中隱。
      const z=(KIND.find(x=>x[1].test(q))||['丑'])[0],p=at(z),GEL={貴人:'土',螣蛇:'火',朱雀:'火',六合:'木',勾陳:'土',青龍:'木',天空:'土',白虎:'金',太常:'土',玄武:'水',太陰:'金',天后:'水'},g=p.general,gel=GEL[g],home=z===gu||z===zu;
      out.subject=(PET.exec(q)?.[0]||'牠')+'看'+z+'這一位：臨在'+p.earth+'（'+DIR[p.earth]+'），上面是'+g+(p.empty?'，但落空':'')+(home?'，就在干支上（家門口）':T.includes(z)?'，在三傳裡看得到':inPlay(z)?'，在四課裡看得到':'，沒有進四課三傳')+'；下面幾條都是從這一位看出來的';
      add(home?2:p.empty?-1:T.includes(z)?1.5:.5,home?'代表牠的那一位就在家門口，牠認得路，多半會自己回來；先在家附近的'+DIR[p.earth]+'找':'先往'+DIR[p.earth]+'找'+(p.empty?'，只是那一位落空，同一個地方要多找幾次':T.includes(z)?'，看得到牠的蹤跡':''),home?'心鏡求失畜：加在干支歸本方':'心鏡求失畜：看類臨於何方');
      if(/玄武|天空/.test(g))add(-1.5,'要防牠被人抱走，貼協尋、問附近的人要快','心鏡求失畜：元武天空賊偷去');else if(/六合|太陰/.test(g))add(-.5,'比較像躲在別人家裡，或被人先收留了，挨家問問看','心鏡求失畜：六合太陰人匿藏');else if(/貴人|朱雀/.test(g))add(.5,'問一問收容所、動物醫院和派出所，可能有人送過去','心鏡求失畜：朱雀貴人官中隱');
      if(hits(EL[p.earth],EL[z]))add(-1,'牠可能被關住或卡住了，自己出不來，低處、車底、地下室、圍牆縫隙都要看','心鏡求失畜：下之克上遭拘禁');
      if(gives(gel,EL[z])||gives(EL[z],gel))add(1,'牠沒有大礙','心鏡求失畜：神將相生不損傷');else if(g==='白虎'&&hits(EL[p.earth],EL[z]))add(-1,'路上有危險，愈早找到愈好','斷案占失馬：類神乘白虎受剋');
      if(/伏吟/.test(JSON.stringify(r.method?.tags||r.method?.type||'')))add(1,'牠沒有走遠','捕亡章：伏吟主近');if(/返吟|反吟/.test(JSON.stringify(r.method?.tags||r.method?.type||'')))add(-1,'牠已經走得比較遠','捕亡章：反吟主遐');
    }
    if(kind==='message'){
      // 《六壬大全》朱雀賦：十二位各有消息的樣子；《粹言》行人章：「朱雀天雞及信神，傳課二馬信音頻」。
      const j=gen('朱雀'),here=j&&inPlay(j.branch),PLACE={子:[-1,'消息那一邊受了阻，對方有話也說不出來','損翼在子'],丑:[0,'現在宜靜，先不要一直催','掩目在丑，用靜得昌'],寅:[0,'消息走得慢，但遠一點的那個還是會到','寅安巢，遠信至'],卯:[-1,'消息壓著沒有動','寅卯安巢，遲滯沉溺'],辰:[-1,'容易漏掉、寄錯，或是話傳得不對','辰戌投網，乖錯遺亡'],巳:[1,'消息會到','晝翔在巳，音書至'],午:[0,'正式的文件或公家那一邊會有動靜','午曰銜符'],未:[-1,'收到的未必是他想聽的','未名臨墳'],申:[1,'消息已經在路上','申主信音在途'],酉:[-1,'一開口容易變成口角，回話要慢半拍','夜噪在酉'],戌:[-1,'容易漏掉、寄錯，或是話傳得不對','辰戌投網，乖錯遺亡'],亥:[-1,'收到的未必是他想聽的','在亥名入水']};
      if(ts[0].general==='朱雀'&&!ts[0].empty)add(1,'消息本身就是這件事的開頭，近日會有動靜','《心鏡》：朱雀發用，傳看信息來');
      else if(here&&!j.empty)add(1,'代表消息的那一位有在動，會有回音','行人章：朱雀入課傳，信音頻');
      else if(here)add(-1,'看得到動靜，卻還沒有真的送出來','朱雀入課傳而落空');
      else add(-1,'代表消息的那一位還沒有動起來','行人章：朱雀不入課傳');
      if(j&&PLACE[j.earth]){const w=PLACE[j.earth];add(w[0],w[1],'朱雀賦：'+w[2]);}
      const horses=[HORSE[zhi],SKYHORSE[month]].filter(Boolean),h=T.findIndex(z=>horses.includes(z));if(h>=0)add(1,['來得很快','要再等一下才會來','拖到後面才會來'][h],'行人章：二馬入傳，初速末遲');
      if(/marriage|love|people/.test(root.JYReadingWorkflow?.questionProfile?.(q)?.topic||'')||/他|她|對方/.test(q)){if(hits(EL[zu],ge))add(-1,'對方那一邊的氣勢比較硬','支上克干');else if(gives(EL[zu],ge))add(1,'對方那一邊願意給','支上生干');}
      hollow();
    }
    if(kind==='lost'){
      const it=ITEM.find(x=>x[1].test(q)),p=it&&at(it[0]),cai=kinIn('妻財'),w=gen('玄武');
      // 《六壬斷案》「凡失物須看類神在傳，或加日辰定見」
      if(p)add(p.empty?-1:inPlay(it[0])?2:.5,'東西屬'+it[2]+'一類，落在'+DIR[p.earth]+'：從最後看到它的地方算起，先找'+DIR[p.earth]+'那一邊'+(p.empty?'，只是那一位落空，不一定還在原處':inPlay(it[0])?'，課裡看得到它的蹤影':'，不過課裡沒有直接看到它，方向只供參考'),inPlay(it[0])?'斷案：失物看類神在傳':'斷案：類神不在課傳，只看它臨在哪一方');
      if(cai.length&&cai.some(x=>!x.empty))add(1,'東西還在','盜賊章：財爻不空，物可追');else if(!cai.length||cai.every(x=>x.empty))add(-1.5,'拖久了更不好找回來，要快','盜賊章：財爻空脫，物難追');
      if(w&&inPlay(w.branch)&&hits(EL[w.branch],ge))add(-1,'像是被人拿走，不是單純放錯地方','盜賊章：鬼乘元武，遭竊');else if(w&&HE[zhi]===w.branch&&T[0]===w.branch)add(-1,'可能是身邊認識的人動過','盜賊章：支逢六合，家人竊');else if(!w||!inPlay(w.branch))add(1,/(?:掉|忘|丟|遺失|落|留)在(?!哪|什麼|何)|在(?!哪|家|房)[^，,。？?]{1,8}(?:上|裡|站|店|場|館|附近|公司|學校)[^，,。？?]{0,8}(?:掉|不見|丟|遺失)|搭[^，,。？?]{1,10}(?:掉|不見|丟|遺失)/.test(q)?'沒有看到被人拿走的跡象':'比較像自己放錯地方，不像被偷','盜賊章：元武不臨課傳');
      if(/伏吟/.test(JSON.stringify(r.method?.tags||'')))add(1,'東西沒有離開多遠','捕亡章：伏吟主近');if(/返吟|反吟/.test(JSON.stringify(r.method?.tags||'')))add(-1,'東西已經換過地方','捕亡章：反吟主遐');
    }
    if(kind==='wealth'){
      const cai=kinIn('妻財'),l=gen('青龍');
      if(!cai.length)add(-1,'錢還沒有走到他面前','求財章：財不入課傳');else if(cai.every(x=>x.empty))add(-1,'看得到錢，拿到手裡是空的','求財章：財落空亡');else add(1,ts[0].kinship==='妻財'?'錢已經在動了':T.some((z,i)=>i>0&&ts[i].kinship==='妻財'&&!ts[i].empty)?'錢會來，只是要過一兩關':'錢在他身邊，要自己伸手','求財章：財臨干支課傳');
      if(hits(ge,EL[T[0]])&&hits(EL[T[0]],EL[T[1]])&&hits(EL[T[1]],EL[T[2]]))add(1,'主動去要，一關接一關都推得動','求財章：順克，大獲');
      if(ts[2].kinship==='官鬼'&&cai.length)add(-1,'錢後面跟著麻煩，要把憑據和條件先講清楚','求財章：傳財生鬼最堪憂');if(ts[0].kinship==='官鬼'&&ts[2].kinship==='妻財')add(1,'先有壓力，熬過去才見到錢','求財章：鬼財險出');
      if(l&&inPlay(l.branch)){if(/[申酉]/.test(l.branch))add(-1,'代表錢的那一位受傷，數目容易打折','求財章：青龍折足，財帛空');else if(gives(EL[l.branch],ge)&&!l.empty)add(1,'有正當的進帳管道幫著他','求財章：龍臨旺鄉，與日相生');}
      if(kinIn('兄弟').some(x=>!x.empty&&T.includes(x.branch)))add(-1,'有人同時在分這筆錢','經商章：同類相爭，難為力');hollow();
    }
    if(kind==='lawsuit'){
      if(hits(EL[zu],EL[gu]))add(-1,'對方佔上風','公訟章：支克干，客輸');else if(hits(EL[gu],EL[zu]))add(1,'他這一邊佔上風','公訟章：干克支，主輸');
      if(hits(EL[T[0]],EL[T[2]]))add(1,'先提的那一方比較有利','公訟章：初克末，主輸');else if(hits(EL[T[2]],EL[T[0]]))add(-1,'先提的那一方反而吃虧','公訟章：末克初，客輸');
      if(ts.some(x=>x.kinship==='子孫'&&!x.empty))add(1,'有化解的力量進來','公訟章：子孫制鬼，患有救');
      ['朱雀','勾陳'].forEach(g=>{const p=gen(g);if(p&&inPlay(p.branch)){if(hits(EL[p.branch],ge))add(-1,'文書或公門那一邊壓著他，不宜先發動','公訟章：朱勾克日，莫興詞');else if(gives(EL[p.branch],ge))add(1,'文書或公門那一邊幫得上他','公訟章：朱勾生日，昭雪');}});
      const n=pl.find(x=>x.general==='貴人');if(n&&/[辰戌]/.test(n.earth))add(1,'主事的人願意大事化小','公訟章：貴人履獄，事可解釋');trend();
    }
    if(kind==='exam'){
      const j=gen('朱雀'),sun=r.monthGeneral?.branch;
      if(j&&inPlay(j.branch))add(gives(EL[j.branch],ge)&&!j.empty?1:hits(EL[j.branch],ge)||j.empty?-1:0,gives(EL[j.branch],ge)&&!j.empty?'答題合閱卷的胃口':hits(EL[j.branch],ge)||j.empty?'題意或作答容易偏掉':'考卷表現平穩','考試章：朱雀文章');
      if([gu,zu].includes(sun))add(1,'名字有機會亮出來','考試章：太陽入課，功名顯');if(/[辰戌]/.test(gu))add(1,'臨場有一股拚勁','考試章：斗鬼臨干，名必得');if(gu===TOMB[ge])add(-1,'腦子容易打結，寫得不夠清楚','考試章：墓神覆日，文理差');
      if(ts[0].general==='螣蛇'&&ts[2].general==='青龍')add(1,'先慌後穩，愈考愈好','考試章：初蛇末龍');if(ts[0].general==='青龍'&&ts[2].general==='螣蛇')add(-1,'開頭順，後面要防鬆掉','考試章：初龍末蛇');hollow();
    }
    if(kind==='office'){
      const gui=kinIn('官鬼');if(gui.length&&gui.some(x=>!x.empty&&strong(x.branch)))add(1,'位子是真的，也有力','仕宦章：官臨旺相');else if(gui.length&&gui.every(x=>x.empty))add(-1,'位子看得到，眼前是空的','仕宦章：官落空亡');else if(!gui.length)add(-1,'這個位子還沒有落到他身上','仕宦章：官不入課傳');
      if(ts.some(x=>x.kinship==='子孫'&&!x.empty))add(-1,'有一股力量把位子往外推','子孫制官');if(gives(EL[T[0]],EL[T[1]])&&gives(EL[T[1]],EL[T[2]])&&gives(EL[T[2]],ge))add(1,'有人一個接一個替他說話','仕宦章：課將遞生，聲譽遍');if(hits(EL[T[0]],EL[T[1]])&&hits(EL[T[1]],EL[T[2]])&&hits(EL[T[2]],ge))add(-1,'有人接連說他的不是，要留好證據','仕宦章：傳神互克，防彈章');
      const l=gen('青龍');if(l&&inPlay(l.branch))add(gives(EL[l.branch],ge)&&!l.empty?1:hits(EL[l.branch],ge)||l.empty?-1:0,gives(EL[l.branch],ge)&&!l.empty?'上面有人肯用他':hits(EL[l.branch],ge)||l.empty?'上面的態度不夠實在':'上面的態度持平','仕宦章：文階看青龍');hollow();
    }
    if(kind==='marriage'||kind==='visit'){
      const good=HE[gu]===zu||trio(gu,zu)||gives(EL[gu],EL[zu])||gives(EL[zu],EL[gu]),bad=clash(gu,zu)||HAI[gu]===zu;
      add(bad?-1:good?1:0,bad?'兩個人碰在一起容易頂著來':good?'兩邊談得來':'兩邊不冷不熱',kind==='marriage'?'婚姻章：干支上神生合刑害':'趨謁章：干支上下相洽');
      if(HE[gu]===zhi||HE[zu]===r.day.residence||trio(gu,zhi)&&trio(zu,r.day.residence))add(1,'心意會往對方那裡去','婚姻章：交車相合');
      if(hits(EL[zu],ge))add(-1,'對方那一邊給他壓力','支上克干');else if(gives(EL[zu],ge))add(1,'對方那一邊願意給','支上生干');
      const uniq=new Set(cs.map(x=>x.branch+x.lowerBranch)).size;if(kind==='marriage'&&uniq<4)add(-1,'心思不只放在一個人身上，要看清楚','婚姻章：四課不備');hollow();trend();
    }
    // 《六壬粹言》陽宅第十四：干為人，支為宅；問搬或續租，日上神是舊的，支上神是新的。
    if(kind==='house'){
      const res=r.day.residence,safe=p=>!p.empty&&!hits(EL[p.branch],ge)&&GOOD.includes(p.general),bigE=trio(T[0],T[1])&&trio(T[1],T[2])&&trio(T[0],T[2])?{水:'水',火:'火',金:'金',木:'木'}[EL[T.find(z=>/[子午卯酉]/.test(z))]]:'';
      if(gu===zhi)add(1,'房子自己來找人，談起來不費力','陽宅章：支來干上，宅就人');
      if(zu===res){const bad=hits(ze,EL[res])||gives(EL[res],ze)||TOMB[ge]===zhi;add(bad?-1:1,bad?'眼前拿得到，之後卻容易被它拖累':'住得進去','陽宅章：干來支上，人入宅');}
      if(gives(EL[gu],EL[zu])||gives(EL[zu],EL[gu])||HE[gu]===zu||EL[gu]===EL[zu]&&!clash(gu,zu))add(1,'人和房子合得來','陽宅章：互相生旺方有益');else if(hits(EL[gu],EL[zu])||hits(EL[zu],EL[gu])||clash(gu,zu)||HAI[gu]===zu)add(-1,'人和房子有點相沖，住起來容易有煩心事','陽宅章：干支克害');
      if(bigE&&gives(bigE,ge)&&hits(bigE,ze))add(-1,'錢留得住，房子卻不一定是自己的','陽宅章：三傳生干克支');else if(bigE&&gives(bigE,ze)&&hits(bigE,ge))add(-1,'容易為了別的開銷動到房子','陽宅章：三傳生支克干');else if(bigE&&gives(ge,bigE)&&gives(bigE,ze))add(-1,'房子養得漂亮，人卻會比較累','陽宅章：盜干生支');
      const tiger=gen('白虎');if(tiger&&tiger.branch===zu)add(-1,'屋況要看仔細，可能有要修、要花錢的地方','陽宅章：虎入宅');
      if(/搬|續租|續住|換(?:房|屋|地方|租)|新家|舊家|留在|還是/.test(q)){const o=safe(cs[0]),n=safe(cs[2]);if(o&&!n)add(-1,'舊的地方還比較安穩，不急著換','陽宅章：干神乘旺宜守舊');else if(n&&!o)add(1,'換到新的地方對他比較好','陽宅章：支神得吉利新適');}
      hollow();trend();
    }
    // 《六壬粹言》占文書視朱雀。
    if(kind==='document'){
      const j=gen('朱雀'),doc=kinIn('父母');
      if(j&&inPlay(j.branch))add(j.empty||hits(EL[j.branch],ge)?-1:gives(EL[j.branch],ge)?1:0,j.empty?'文件看得到動靜，卻還沒有真的落定':hits(EL[j.branch],ge)?'文件那一關會挑毛病，要補得更齊':gives(EL[j.branch],ge)?'文件那一邊走得順':'文件照正常速度在走','占文書視朱雀');else add(-1,'文件那一邊還沒有動起來','朱雀不入課傳');
      if(doc.some(x=>!x.empty))add(1,'該有的證明和資料有著落','父母爻入課傳');else if(doc.length)add(-1,'資料還缺一塊','父母爻落空');
      hollow();trend();
    }
    // 《六壬粹言》孕產第二、疾病第十一；《大六壬心鏡》疾病門：日為病人，支為病。只說氣力，不斷生死。
    if(kind==='birth'){
      const tai={木:'酉',火:'子',土:'子',金:'卯',水:'午'}[ge],p=at(tai),son=kinIn('子孫');
      add(inPlay(tai)&&!empty(tai)?1:0,inPlay(tai)&&!empty(tai)?'孩子的緣分有在動':'孩子的緣分眼前還沒有動起來','孕產章：胎神發用、入課傳');
      if(p){const e=EL[p.earth],m=EL[tai];if(gives(e,m)||e===m)add(1,'緣分落在養得住的地方','孕產章：胎神所臨生旺比和');else if(hits(e,m))add(-1,'緣分落的地方使不上力，要先把身體和作息顧好','孕產章：胎神所臨受克');}
      if(son.some(x=>!x.empty))add(1,'孩子這一邊有力氣','子孫爻入課傳');hollow();
    }
    if(kind==='health'){
      if([...cs,...ts].some(x=>x.kinship==='子孫'&&!x.empty))add(1,'治療那一邊使得上力，照醫師的安排走','疾病章：福德加臨名解厄');
      if(hits(ge,EL[zu]))add(1,'人的體力壓得過它','心鏡疾病門：日克辰，人克病');else if(hits(EL[zu],ge))add(-1,'現在是身體被拖著走，體力吃緊，休息要放第一','心鏡疾病門：辰克日');
      const w=gen('白虎');if(w){if(gives(EL[w.branch],ge))add(1,'慢慢往回穩的方向走','心鏡疾病門：白虎所乘之神與日相生');else if(EL[w.branch]===ge)add(0,'會慢一點，急不來','心鏡疾病門：與日同類痊遲');}
      if(gives(EL[gu],ge)&&!cs[0].empty)add(1,'底子還在，身邊也有人撐著他','干支受上神之生');
    }
    // 比輸贏：日是自己，辰是對手（《六壬大全》斗戰先看日克辰）。
    if(kind==='contest'){
      if(hits(ge,EL[zu]))add(1,'他壓得住對手','斗戰先看日克辰');else if(hits(EL[zu],ge))add(-1,'對手的氣勢比較強','辰上神克日');else if(gives(EL[zu],ge))add(1,'對手那一邊反而成全他','辰上神生日');
      if(gives(EL[gu],ge)&&!cs[0].empty)add(1,'臨場有人撐著他','干支受上神之生');else if(hits(EL[gu],ge))add(-1,'他自己先緊張了','上神克日');
      hollow();trend();
    }
    // 沒有專章的事：看人（干上神）、看事（支上神）、看三傳的頭尾。《六壬尋原》歸計門、《六壬指南》三傳歌。
    if(kind==='general'){
      const g=cs[0],z=cs[2],allTo=f=>T.every(x=>f(EL[x]));
      if(!g.empty&&gives(EL[gu],ge))add(1,'眼前有人或有條件扶著他','干支受上神之生');else if(!g.empty&&hits(EL[gu],ge))add(-1,'眼前有壓力壓著他','上神克日');else if(!g.empty&&gives(ge,EL[gu]))add(-1,'他付出得多，力氣一直往外漏','日生上神，脫氣');else if(!g.empty&&hits(ge,EL[gu]))add(1,'事情在他手上，要他自己動手去拿','日克上神為財');
      if(!z.empty&&gives(EL[zu],ge))add(1,'事情那一邊對他有利','日為人，辰為事：支上生干');else if(!z.empty&&hits(EL[zu],ge))add(-1,'事情那一邊不好應付','日為人，辰為事：支上克干');
      if(allTo(e=>gives(e,ge)))add(1,'前後都有人在幫','三傳生日百事宜');else if(allTo(e=>hits(e,ge)))add(-1,'壓力一波接一波','三傳克日，眾鬼難堪');
      if(hits(EL[T[2]],EL[T[0]]))add(1,'最後收得住，做得成','末傳克初，事可成');else if(hits(EL[T[0]],EL[T[2]]))add(-1,'照一開始的做法走，後面容易落空，要換個方式','初傳克末，事成空');
      hollow();trend();
      if(!out.length)add(0,'眼前平穩，沒有特別推著他或擋著他的力量','日辰三傳無生克');
    }
    if(kind==='journey'){
      const g5=gives(EL[gu],ge)||HE[gu]===r.day.residence,z5=gives(EL[zu],ge)||HE[zu]===zhi,gb=hits(EL[gu],ge)||cs[0].empty,zb=hits(EL[zu],ge)||cs[2].empty;
      if(gb&&!zb)add(1,'出去比待著好','出行章：干凶支吉，他鄉也');else if(!gb&&zb)add(-1,'待在原地比出門好','出行章：干吉支凶，莫遠行');else if(g5&&z5)add(1,'在家出門都順','出行章：干支和合');
      if(strong(T[0])&&!strong(T[2]))add(-1,'剛出發有興致，後面會累','出行章：初旺終休');else if(!strong(T[0])&&strong(T[2]))add(1,'頭幾天不順，後面漸入佳境','出行章：初休末旺');
      if(/[辰戌]/.test(gu)||/[辰戌]/.test(zu))add(1,'走得成','出行章：斬關利行');['玄武','白虎'].forEach(g=>{const p=gen(g);if(p&&p.branch===gu&&hits(EL[p.branch],ge))add(-1,g==='玄武'?'路上看緊財物':'路上顧好身體，別趕行程','出行章：'+g+'臨干克日');});hollow();
    }
    // 應期：成期看末傳六合；行人看發用的墓絕；類神旬空就等出空。只列最多三個，附最近的日子。
    const when=[],day=z=>{const n=(idx(z)-idx(zhi)+12)%12||12,d0=Date.parse((r.time?.civilDate||'')+'T00:00:00Z');return {branch:z,days:n,date:Number.isFinite(d0)?(d=>(d.getUTCMonth()+1)+'/'+d.getUTCDate())(new Date(d0+n*864e5)):''};},put=(z,why)=>{if(z&&!when.some(x=>x.branch===z)&&when.length<3)when.push({...day(z),why});};
    const JUE={木:'申',火:'亥',土:'巳',金:'寅',水:'巳'};
    if(kind==='animal'){const z=(KIND.find(x=>x[1].test(q))||['丑'])[0],p=at(z);put(p.earth,'心鏡求失畜：獲在所臨辰日');if(p.empty)put(z,z+'出空填實');}
    if(kind==='traveler')put(r.day.yang?TOMB[EL[T[0]]]:JUE[EL[T[0]]],'發用'+T[0]+'的'+(r.day.yang?'墓':'絕')+'日，行人章：墓絕日歸來');
    if(kind!=='health')put(HE[T[2]],'末傳'+T[2]+'的六合，指南：末傳合處是成期');
    const jq=kind==='message'&&gen('朱雀');if(jq&&inPlay(jq.branch))put(jq.branch,'朱雀所乘'+jq.branch+(jq.empty?'出空填實':'值日'));
    const key={wealth:'妻財',office:'官鬼',exam:'父母',lost:'妻財'}[kind],kp=key&&kinIn(key).find(x=>x.empty)||key&&kinIn(key)[0];if(kp)put(kp.branch,kp.empty?key+kp.branch+'出空填實':key+kp.branch+'值日');
    return {kind,rules:out,when,subject:out.subject||'',source:'六壬粹言（指南匯箋）'};
  }
  // 《六壬大全》課經「象曰」：每一課各自說到的事。g 是總象，其餘依所問取一句。
  const VERSE={
    元首:{g:'事用君子，憂喜俱真',wealth:'市賈出色，各利超群',office:'官職首擢，柱石元勳',exam:'官職首擢，柱石元勳',marriage:'婚諧鸞鳳',lawsuit:'論訟先陳',visit:'利見大人'},
    重審:{g:'諸般謀望，先難後成',lawsuit:'事宜後起，禍從內生',marriage:'一下逆上，豈無憂驚'},
    知一:{g:'禍從外起，事向朋謀',traveler:'尋人失物，近處堪求',lost:'尋人失物，近處堪求',marriage:'婚姻失諧和，事因同類起',lawsuit:'論訟和笑好'},
    涉害:{g:'風波險惡，度涉艱難',wealth:'謀為利名，多費機關',office:'謀為利名，多費機關',exam:'謀為利名，多費機關',marriage:'婚姻有阻',traveler:'行人未還'},
    見機:{g:'動作知機，不俟終日；疑事急改，猶豫有失',wealth:'名利難遂',office:'名利難遂',exam:'名利難遂'},
    察微:{g:'笑中有刀，蜜中有砒；防範機密',marriage:'人情淺薄，世事難披',visit:'人情淺薄，世事難披'},
    綴瑕:{g:'兩雄交爭，經延歲月',traveler:'行人失約',lawsuit:'人眾牽連，災耗不絕'},
    蒿矢:{g:'始有凶勢，愈久愈休；憂喜未實'},彈射:{g:'己謀他事，禍從內施；事宜後為',traveler:'訪人不見，行人未歸',visit:'訪人不見'},
    虎視:{g:'關梁閉塞，越度稽留；家居守靜，方免閒憂',traveler:'行人作禁'},冬蛇掩目:{g:'人情失意，進退無憑；作事難成',traveler:'行者淹滯，逃亡隱形',visit:'訪人不見'},
    別責:{g:'謀為處正，財物不全；損而能益',marriage:'求婚別娶'},八專:{g:'二人同心，其利斷金',lost:'物失內尋'},
    自任:{g:'任己剛暴，必成過愆；株守吉言',traveler:'行人近至，逃亡眼前',visit:'干謁不出'},自信:{g:'潛藏伏匿，身不自由；檢身謹恪，無不優悠',traveler:'逃亡近覓，行者淹留',lost:'盜賊內搜'},
    杜傳:{g:'居者將移，合者將離；道由中止，事宜改為',lost:'占人求物，不出庭除',traveler:'傳陽人至，傳陰未歸'},
    無依:{g:'高岸為谷，深谷為陵',wealth:'得物乃失，敗物反成',lost:'得物乃失，敗物反成'},無親:{g:'傍求事就，直求道窮',traveler:'行人阻遏'},
    三光:{wealth:'市賈得利',lawsuit:'刑囚釋放'},三陽:{wealth:'財吉遂意',lawsuit:'訟獄得釋',traveler:'行人還鄉',office:'官爵翱翔'},時泰:{traveler:'逃亡必歸',lost:'盜賊自敗',office:'前程浩大'},
    官爵:{office:'官爵印綬，得之榮華',traveler:'行者還家',visit:'訪人不在'},富貴:{wealth:'財喜雙美',lawsuit:'獄訟得理',marriage:'婚配嬋娟'},軒蓋:{wealth:'求財大獲',traveler:'行者必旋',visit:'干貴歡會'},
    鑄印:{office:'官職高擢',exam:'官職高擢',visit:'干謁良緣'},斫輪:{g:'木欲成器，須假金斫',wealth:'財喜歡躍',office:'祿位加增'},引從:{office:'官職升遷',wealth:'出行取財',journey:'出行取財'},
    亨通:{office:'官逢薦擢',exam:'士獲科名',marriage:'婚姻合和',wealth:'財利生成'},榮華:{marriage:'婚成連理',wealth:'經營俱亨'},合歡:{traveler:'行人榮省',marriage:'婚姻天緣',wealth:'財喜歡稱'},
    和美:{wealth:'交易大通，財利不絕',marriage:'婚吉事成',visit:'干貴相宜'},斬關:{traveler:'最利逃亡',lost:'捉賊難獲',journey:'出行自強',lawsuit:'病訟凶禍'},閉口:{traveler:'尋人沒影',lost:'失物潛形',lawsuit:'論訟不平',visit:'告貴弗允'},
    遊子:{journey:'出行吉利，坐守困窮',marriage:'婚事胡從',lawsuit:'官訟多凶',traveler:'奔走西東'},三交:{wealth:'謀事不明，求財無益',traveler:'或自逃匿'},贅婿:{g:'屈意從人，事多牽制',traveler:'行人淹滯',wealth:'財名可成',office:'財名可成'},
    衝破:{g:'凡有謀望，成而復傾',marriage:'婚姻不遂'},蕪淫:{marriage:'陰陽不備，交克最嫌',traveler:'行人未至',wealth:'利名碌碌',office:'利名碌碌'},侵害:{wealth:'財利譖害',marriage:'求婚人破',visit:'干謁不祥'},刑傷:{marriage:'婚姻不良',g:'謀為乖戾'},
    天網:{g:'先凶有救，後獲吉祥'},龍戰:{g:'合者將離，居者將徙',journey:'出路迍邅',marriage:'求婚莫娶',wealth:'財物弗聚'}
  };
  function verses(r,kind){
    const type=r?.method?.type,main=VERSE[type]||VERSE[r?.method?.gate==='返吟'?'無依':r?.method?.gate==='伏吟'?'杜傳':''],out=[];
    if(main)out.push({name:type,text:[main[kind],main.g].filter(Boolean).join('；'),main:true});
    A(r?.classAnalysis?.checks).filter(x=>x.established===true&&x.name!==type&&VERSE[x.name]?.[kind]).slice(0,2).forEach(x=>out.push({name:x.name,text:VERSE[x.name][kind]}));
    return out;
  }
  root.JYLiurenTopicRules=Object.freeze({version:VERSION,compute,chapter,chapterKind,verses,source:SOURCE});
})(typeof window==='undefined'?globalThis:window);
