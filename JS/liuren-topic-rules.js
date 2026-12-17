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
  root.JYLiurenTopicRules=Object.freeze({version:VERSION,compute,source:SOURCE});
})(typeof window==='undefined'?globalThis:window);
