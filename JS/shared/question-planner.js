// Canonical semantic question planner.
// Architecture v4: normalize -> discourse units -> speech/context/example classification -> semantic frames -> entity/proposition coreference -> question graph -> topology.
// v4 separates discourse linkage from logical dependency: sharing an actor or appearing later in the paragraph does not make two questions conditionally dependent.
// Inspired by Frame Semantics / AMR-style role graphs: separate who evaluates, what is evaluated, the relation, facets and time.
// Method engines consume typed semantic roles; they do not need sentence-specific keyword patches.
function analyzeReadingQuestion(value) {
  var raw=String(value||'').trim(), q=raw.replace(/(?:嗎|呢)?[？?]\s*(?=還是|或是|或者)/g,'，');
  try { q=q.normalize('NFKC'); } catch (_) {}
  var conversions={
    '选择':'選擇','还是':'還是','问题':'問題','关系':'關係','结婚':'結婚','同事们':'同事們','各自':'各自','未来':'未來','建议':'建議','事业':'事業','财运':'財運','机会':'機會','金额':'金額','奖金':'獎金','收入':'收入','概率':'機率','几率':'機率','几岁':'幾歲','时间':'時間','为什么':'為什麼','怎么':'怎麼','如何':'如何','谁':'誰','哪个':'哪個','哪一个':'哪一個','多少钱':'多少錢','几张':'幾張','会不会':'會不會','有没有':'有沒有','能不能':'能不能','可不可以':'可不可以','是否':'是否','现任':'現任','年底前':'年底前','会':'會','出现':'出現','体':'體','吗':'嗎','岁':'歲','龄':'齡','纪':'紀','轻':'輕','对方':'對方','对象':'對象','认识':'認識'
  };
  Object.keys(conversions).forEach(function(k){q=q.split(k).join(conversions[k]);});
  // Metalinguistic correction is not event content:「不是在問X，而是Y」means Y is the active query.
  // Restrict this transform to explicit ask-verbs so ordinary semantic contrasts（不是X而是Y）remain intact.
  q=q.replace(/^(?:不是|並非|不)(?:在)?(?:問|想問|要問|想知道)[^，,。；;！？?\n]*?(?:[，,]\s*)?(?:而是|是想問|我要問|我想問|真正想問的是)\s*/,'').trim();
  function unique(xs){var out=[]; (xs||[]).forEach(function(x){if(x!==undefined&&x!==null&&x!==''&&out.indexOf(x)<0)out.push(x);}); return out;}
  function clean(s){
    var t=String(s||'').trim();
    // Polite ask-prefaces are discourse framing, not the proposition being asked.
    // Strip them after clause splitting as well as at whole-question normalization:
    // otherwise「我想問，X？Y？」turns X into a context clause and breaks X→Y links.
    t=t.replace(/^\s*(?:[①②③④⑤⑥⑦⑧⑨⑩]|\d+[.、)）])\s*/,'');
    t=t.replace(/^\s*(?:我想請問|想請問|我想問|想問|我想知道|想知道|我想了解|想了解|請問|麻煩請問|麻煩問一下|請幫我看|幫我看|可以幫我看|麻煩看一下|看看)\s*[，,：:、]?\s*/,'');
    t=t.replace(/^\s*(?:另外|還有|以及|也想問|至於)\s*/,'');
    return t.replace(/^[，,：:、\s]+/,'').replace(/[？?。；;]+$/,'').trim();
  }
  function matchAllWords(s, words){return words.filter(function(w){return s.indexOf(w)>=0;});}
  function hasAny(s, words){return words.some(function(w){return s.indexOf(w)>=0;});}
  function scope(s){return unique((String(s||'').match(/(?:20\d{2}年(?:\d{1,2}月(?:\d{1,2}日)?)?|今年|明年|後年|未來一年|未來十二個月|未來12個月|本月|這個月|下個月|本週|這週|下週|今晚|明晚|今早|今天|今日|明天|後天|年底前|月底前|週內|月內|年內|近期|最近|(?:未來|接下來)?[一二三四五六七八九十兩\d]+(?:個月|週|天|年)(?:內|後)?)/g)||[])).join('、');}

  // A small ontology is deliberately lexical only at the atomic level. Whole user sentences are never hard-coded.
  var ONTOLOGY={
    privateState:['暗戀','喜歡','愛','在乎','欣賞','心動','好感','討厭','害怕','擔心','懷疑','信任','想法','心裡','內心','真心','感受','態度','意圖','打算','願意','不願意','同意','不同意','有意思','需要','偏好','渴望','想要'],
    overtAction:['告白','表白','追求','聯絡','回覆','邀約','邀請','約會','遇到','遇見','碰到','碰上','遇上','做愛','愛愛','性交','性行為','上床','發生關係','交往','分手','復合','結婚','承諾','同意','接受','拒絕','嘗試','參與','參加','取消','調整','改變','開始','繼續','買','賣','租','換','使用','採用','選擇','選品','挑選','上架','刊登','試賣','定價','推廣','曝光','出貨','靠近','示好','說出口','坦白','確認關係','錄取','升遷','付款','入帳','到貨','成交','簽約','離職','轉職','搬家','出發','回來'],
    money:['錢','金額','獎金','年終獎金','年终奖','退休金','退休俸','資遣費','分紅','紅利','存款','儲蓄','月薪','底薪','工資','薪酬','津貼','報酬','股利','股息','貸款','收入','營業額','營收','業績','價格','薪資','薪水','款項','現金','中獎','抽獎','發票','彩券','樂透','威力彩','大樂透','刮刮樂','退款','回饋'],
    countUnits:['張','次','件','份','人','筆','單','顆','條','位','個','組','家','間','封','通','則'],
    timeUnits:['秒','分鐘','分','小時','時','天','日','週','星期','月','個月','年'],
    moneyUnits:['元','塊','千元','萬元','萬','千','百萬','億'],
    moneyMeasureNouns:['錢','金額','獎金','年終獎金','年终奖','退休金','退休俸','資遣費','分紅','紅利','存款','儲蓄','月薪','底薪','工資','薪酬','津貼','報酬','股利','股息','貸款','收入','營業額','營收','業績','價格','薪資','薪水','款項','現金','退款','回饋'],
    ageUnits:['歲','年次'],
    probabilityUnits:['%','％','成'],
    profile:['外貌','長相','身高','體型','職業','哪裡人','個性','性格','特徵','類型','年輕','同齡','成熟','年長','年紀','年齡','相處模式'],
    domains:{
      relationship:['感情','愛情','戀愛','婚姻','桃花','曖昧','復合','分手','告白','表白','坦白心意','暗戀','喜歡','好感','欣賞','心動','有意思','愛','交往','約會','約我','追求','示好','伴侶','女友','男友','老婆','老公','現任','正緣','對象','配偶','性伴侶','肉體桃花'],
      work:['工作','事業','職場','公司','主管','同事','升遷','職位','作業員','錄取','轉職','離職','職涯','正職','本業','副業','上班','下班','值班','輪班','交接','代班','出勤','排班','調班','請假'],
      finance:['財運','求財','年終獎金','年终奖','退休金','退休俸','資遣費','分紅','紅利','存款','儲蓄','月薪','底薪','工資','薪酬','津貼','報酬','股利','股息','貸款','破財','損失','賠錢','財務','經濟','錢','收入','薪水','薪資','營業額','營收','業績','淨賺','淨利','毛利','利潤','獲利','成本','現金流','負債','還款','獎金','中獎','發票','付款','入帳'],
      health:['健康','身體','疾病','症狀','懷孕','醫療','醫生','住院','體檢','健檢','健康檢查','員工健康檢查','員工健檢'],
      family:['家庭','家人','父母','爸爸','媽媽','孩子','子女'],
      study:['學業','考試','學習','學校','成績','升學'],
      travel:['旅行','旅遊','出國','搬家','移居','出發','行程'],
      commerce:['廠商','供應商','供貨','進貨','採購','批發','合作','配合','交期','品質','品管','報價','售後','貨源','庫存','出貨','訂單','客戶','交易','蝦皮','賣場','商品','產品','上架','電商','購物','銷量','轉換率','曝光','流量','客單價'],
      intimacy:['肉體桃花','性愛','愛愛','做愛','性交','性行為','上床','親密','性幻想','角色扮演','3p','3P','三人行','兩女一男','兩男一女']
    },
    continuity:['長期','長久','長遠','持續','繼續','往後','後續','長時間','長年','一直維持'],
    evaluation:[
      {id:'worth',terms:['值不值得','值得']},
      {id:'suitability',terms:['適不適合','適合']},
      {id:'reliability',terms:['可不可靠','可靠','值不值得信任','值得信任','可信']},
      {id:'stability',terms:['穩不穩定','穩定']},
      {id:'reasonableness',terms:['合不合理','合理']},
      {id:'feasibility',terms:['可不可行','可行']},
      {id:'value',terms:['划不划算','划算']},
      {id:'safety',terms:['安不安全','安全']},
      {id:'effectiveness',terms:['有沒有效','有效']},
      {id:'quality',terms:['好不好','好','差不差','差']},
      {id:'partner_fit',terms:['是不是正緣','是否正緣','正緣','是不是對的人','是否對的人','對的人','真命天子','真命天女','命定的人','合不合適','適不適合交往','適不適合結婚']}
    ]
  };
  // Preserve lexical polysemy as data instead of silently forcing a single reading.
  // The default is the least-committing interpretation; downstream prose must
  // name that scope and must not promote it to a stronger event without evidence.
  var LEXICAL_SENSES=[
    {term:'肉體桃花',defaultCandidate:'physical_attraction_opportunity',candidates:[
      {id:'physical_attraction_opportunity',label:'帶有身體吸引／性張力的相遇或機會',scope:'只表示可能遇到有身體吸引力的人或場合，不等於實際發生性行為。'},
      {id:'sexual_contact_occurrence',label:'實際發生性接觸或性行為',scope:'比「遇到桃花」更強，須原句或牌面明確支持事件層。'},
      {id:'casual_sexual_relationship',label:'不以感情承諾為主的性關係',scope:'描述關係形式，不由「肉體桃花」單獨推定。'}
    ]},
    {term:'桃花',defaultCandidate:'romantic_or_attraction_opportunity',candidates:[
      {id:'romantic_or_attraction_opportunity',label:'吸引、示好或認識對象的機會',scope:'不等於確立關係或性行為。'},
      {id:'relationship_start',label:'開始交往或形成關係',scope:'須由「交往、在一起」等語義或位置另行支持。'},
      {id:'sexual_encounter',label:'性接觸或性關係',scope:'須由明確親密行為語義另行支持。'}
    ]}
  ];
  function lexicalInterpretation(s){
    var text=String(s||''),matches=LEXICAL_SENSES.filter(function(x){return text.indexOf(x.term)>=0;}).sort(function(a,b){return b.term.length-a.term.length;});
    var companyCheck=/公司.{0,10}?(?:體檢|健檢|健康檢查)|(?:體檢|健檢|健康檢查).{0,10}公司/.test(text);
    if(companyCheck){
      var businessCue=/(?:經營|營運|管理|財務|組織|流程|業績|營業額|成本|獲利|企業體質|公司運作|團隊效能)/.test(text);
      var healthCue=/(?:員工|勞工|健康|身體|抽血|血壓|血糖|體重|健檢報告|檢查報告|醫師|醫生|醫院|看診)/.test(text);
      var personalAttention=/(?:要我注意|我需要注意|我該注意|我應注意|我該留意|要我留意)/.test(text);
      var selected=businessCue&&!healthCue?'corporate_operations_review':healthCue&&!businessCue?'employee_health_screening':(!businessCue&&personalAttention?'employee_health_screening':null);
      var candidates=[
        {id:'employee_health_screening',label:'公司安排的員工健康檢查',scope:'問的是個人健康篩檢與報告；命理不能辨認實際疾病、器官、檢查項目或異常值。'},
        {id:'corporate_operations_review',label:'公司經營／營運體檢',scope:'問的是企業流程、財務、組織或經營狀況，不是個人健康檢查。'}
      ];
      var chosen=candidates.find(function(x){return x.id===selected;}),status=selected?(businessCue||healthCue?'context_resolved_unconfirmed':'provisional_context_unconfirmed'):'ambiguous_unresolved';
      return {surface:'公司體檢',candidates:candidates,selectedInterpretation:selected,selectionBasis:businessCue&&!healthCue?'explicit_business_operations_cue':healthCue&&!businessCue?'explicit_health_screening_cue':personalAttention?'personal_attention_cue_only':'insufficient_context',selectedLabel:chosen&&chosen.label||'',selectedScope:chosen&&chosen.scope||'',ambiguityStatus:status,userConfirmed:false,domains:selected==='corporate_operations_review'?['work','commerce']:selected==='employee_health_screening'?['work','health']:['work','health','commerce']};
    }
    if(!matches.length)return null;
    var entry=matches[0],chosen=entry.candidates.find(function(x){return x.id===entry.defaultCandidate;});
    return {surface:entry.term,candidates:entry.candidates.map(function(x){return {id:x.id,label:x.label,scope:x.scope};}),selectedInterpretation:entry.defaultCandidate,selectionBasis:'least_committing_default',selectedLabel:chosen&&chosen.label||'',selectedScope:chosen&&chosen.scope||'',ambiguityStatus:'provisional_context_unconfirmed',userConfirmed:false};
  }
  var SUBJECT_WORDS=['我','我們','你','你們','他','她','他們','她們','對方','這個人','那個人','有人','某人','女生','女性','男生','男性','異性','同事','女同事','男同事','異性同事','女性同事','男性同事','主管','客戶','朋友','好友','閨蜜','女友','男友','伴侶','現任','前任','前男友','前女友','老婆','老公','妻子','丈夫','家人','媽媽','爸爸','父母','孩子'];
  var CONTINUATION=['未來','之後','後來','往後','接下來','再來','下一步','那','那麼','然後','後續','到時','如果','若','假如','所以','並且','以及','還有'];
  var EXAMPLE_CUES=['例如','比如','譬如','舉例','像是','比方說','例如說'];
  var SPEECH_VERBS=['問','詢問','說','表示','提到','告訴','回答','回覆','承認','要求','建議','提議','跟我說','跟你說','跟他說','跟她說'];
  // Speech verbs must match as verbs, never as a substring inside nouns such as「問題」or「說明」.
  function isSpeechVerbAt(text,at,verb){
    var t=String(text||''),next=t.slice(at+verb.length,at+verb.length+1),prev=t.slice(Math.max(0,at-1),at);
    if(verb==='問'&&next==='題')return false;
    if(verb==='說'&&next==='明')return false;
    //「詢問」contains the short「問」; keep the longer lexical verb as the match.
    if(verb==='問'&&prev==='詢')return false;
    return true;
  }
  var PROPOSITION_PRONOUN_RE=/^(?:這|那|此)(?:件事|件事情|個情況|個狀況|個行為|個做法|個要求|個想法|樣|件|個)?(?=是|代表|表示|意味|因為|由於|為何|為什麼|會|是否|是不是)/;
  var ADVICE=['怎麼辦','怎辦','做什麼','方法','策略','建議','下一步','怎麼做','如何做','怎麼改善','如何改善','怎麼處理','如何處理','該怎麼','應該怎麼','該如何','應該如何','要怎麼','要如何','可以怎麼','可以如何'];
  var ACTION_MODIFIERS=['主動','直接','再次','再','先','一起','共同','親自','持續','繼續'];
  var ADVICE_ACTIONS=['做','改善','處理','準備','解決','提升','增加','避免','促成','推進','應對','選擇','決定','開口','溝通','調整','開始','繼續'].concat(ONTOLOGY.overtAction);
  function isAdviceCue(s){
    if(hasAny(s,ADVICE))return true;
    if(/(?:該|應該|要|可以|能)(?:怎麼|如何|怎樣)/.test(s))return true;
    var m=s.match(/(?:怎麼|如何|怎樣)([^，,。？?；;\s]{0,8})/);
    return !!(m&&hasAny(m[1]||'',ADVICE_ACTIONS));
  }
  var REASON=['為什麼','為何','原因','根源','卡在哪','阻礙','障礙','問題出在'];
  var TIME_WH=['什麼時候','何時','幾時','多久','多快','多晚','哪一天','哪天','幾月幾日','幾號','幾點','哪一週','幾週','哪個月','幾個月','幾年','應期'];
  var PERSON_WH=['誰','是誰','有誰','哪一位','哪個人','哪個同事','哪名','具體是誰'];
  var YESNO_PREFIX=['是否','會不會','有沒有','能不能','可不可以','能否','會否','是不是','要不要','該不該','應不應該','適不適合','值不值得','行不行','成不成','愛不愛','喜不喜歡'];
  var FUTURE=['未來','之後','往後','接下來','將來','稍後','待會','明天','後天','下週','下個月','明年','年底前','月底前'];
  var LONG_HORIZON=['長期','長久','長遠','持續','繼續','往後','後續','長時間','長年'];
  var PERSONISH=/^(?:我|我們|你|你們|他|她|他們|她們|對方|這個人|那個人|有人|某人|女生|女性|男生|男性|異性|同事|女同事|男同事|主管|客戶|朋友|好友|閨蜜|女友|男友|伴侶|現任|前任|老婆|老公|妻子|丈夫|家人|媽媽|爸爸|父母|孩子)(?:[甲乙丙丁A-Za-z0-9一二三四五六七八九十]*)$/;
  var HUMANISH=/^(?:我|我們|你|你們|他|她|他們|她們|對方|這個人|那個人|有人|某人|女生|女性|男生|男性|異性|同事|女同事|男同事|主管|客戶|朋友|好友|閨蜜|女友|男友|伴侶|現任|前任|老婆|老公|妻子|丈夫|家人|媽媽|爸爸|父母|孩子)(?:[甲乙丙丁A-Za-z0-9一二三四五六七八九十]*)$/;
  var FACET_STOP=/^(?:我|我們|你|你們|他|她|他們|她們|對方|這個人|那個人|有人|某人|現任|前任|事情|這件事|結果|未來|現在|目前)$/;

  function stripQuestionLead(text){
    var t=String(text||'').trim();
    t=t.replace(/^(?:請問|想問|我想問|幫我看|看看|麻煩看一下|可以幫我看)\s*/,'').replace(/^[，,：:\s]+/,'');
    t=t.replace(/^(?:今天|今日|明天|後天|最近|目前|現在|這次|本次)\s*/,'');
    return t.trim();
  }
  function normalizeNominalCandidate(text){
    var t=stripQuestionLead(text).replace(/^(?:是否|會不會|有沒有|能不能|可不可以|是不是)\s*/,'').replace(/[嗎呢啊呀吧？?。；;！!]+$/g,'').trim();
    // Resolve Mandarin relative clauses before stripping the evaluator/time prefix. This keeps lexical words like「標的」intact.
    if(t.indexOf('的')>=0){var di=t.lastIndexOf('的'), pre=t.slice(0,di).trim(), tail=t.slice(di+1).trim();if((/^(?:我|我們)/.test(pre)||(pre.length>=2&&tail.length>=2))&&tail&&tail.length<=16&&!/(?:怎麼|如何|多少|幾|誰|哪個)/.test(tail))t=tail;}
    t=t.replace(/^(?:我|我們)(?:目前|現在|正在|一直)?\s*/,'').trim();
    t=t.replace(/^(?:這|那|此|該)(?:個|家|間|份|項|位|台|套|款|種|支|張|部|筆|條)?/,'').trim()||t;
    t=t.replace(/^(?:的|之)|(?:的|之)$/g,'').trim();
    return t;
  }
  function findEvaluationCue(s){
    var best=null;
    (ONTOLOGY.evaluation||[]).forEach(function(group){
      (group.terms||[]).forEach(function(term){var at=s.indexOf(term);if(at<0)return;
        // Single-character evaluators such as「好／差」are predicates only at clause end; do not steal nouns like「好感」.
        if((term==='好'||term==='差')&&!/^(?:嗎|呢|吧|啊|呀)?$/.test(s.slice(at+term.length)))return;
        if(!best||at<best.index||(at===best.index&&term.length>best.term.length))best={id:group.id,term:term,index:at};});
    });
    return best;
  }
  function horizonProfile(s){
    var scopeText=scope(s), continuity=hasAny(s,LONG_HORIZON), future=hasAny(s,FUTURE)||/(?:會|將|可能|有機會)/.test(s)||/(?:長期|長久|長遠|往後|後續|持續|繼續)/.test(s)||(/(?:什麼時候|甚麼時候|何時|多久)/.test(s)&&/(?:能|會|可以|達到|存到|升遷|完成|實現|願意|開始|再|再次|又|重新)/.test(s));
    var horizon=null;
    if(/長期|長久|長遠|長時間|長年/.test(s))horizon='long_term';
    else if(/持續|繼續|往後|後續/.test(s))horizon='continuing';
    else if(scopeText)horizon='anchored';
    return {future:future,continuity:continuity,horizon:horizon,anchors:scopeText};
  }
  function evaluationFrame(s, subject){
    var evalText=stripQuestionLead(s), cue=findEvaluationCue(evalText);if(!cue)return null;
    var prefix=evalText.slice(0,cue.index).trim(), suffix=evalText.slice(cue.index+cue.term.length).replace(/[嗎呢啊呀吧？?。；;！!]+$/g,'').trim();
    prefix=prefix.replace(/(?:是不是|是否|適不適合|合不合適|會不會|能不能|可不可以)\s*$/,'').replace(/的\s*$/,'').trim();
    var evaluator=null,target=null,criterion=suffix||cue.term,relation=null,targetFromSuffix=false;
    var relPair=prefix.match(/^(?:我|我們)(?:跟|和|與)(.+)$/);
    if(relPair){evaluator=/^我們/.test(prefix)?'我們':'我';target=normalizeNominalCandidate(relPair[1]);}
    if(!target){
      var prefixSelf=prefix.match(/^(我|我們)(.*)$/);
      if(prefixSelf && cue.id==='suitability' && suffix && (!prefixSelf[2]||!prefixSelf[2].includes('的'))){
        evaluator=prefixSelf[1];target=normalizeNominalCandidate(suffix);criterion=cue.term;targetFromSuffix=true;
      } else {
        target=normalizeNominalCandidate(prefix);
        if(/^(?:我|我們)/.test(prefix)||/(?:我|我們).+的/.test(prefix))evaluator=/^我們/.test(prefix)?'我們':'我';
      }
    }
    //「這份工作適合我」: target before cue, evaluator after cue.
    if(cue.id==='suitability' && /^(?:我|我們)(?:嗎|呢)?$/.test(suffix)){evaluator=suffix.replace(/[嗎呢]/g,'');criterion=cue.term;}
    var rel=suffix.replace(new RegExp('^(?:'+LONG_HORIZON.join('|')+')'),'').trim();
    if(!targetFromSuffix&&rel&&!/^(?:我|我們)$/.test(rel))relation=rel;
    if(cue.id==='partner_fit'&&target){if(!evaluator)evaluator='我';criterion='伴侶適配／關係定位';relation=relation||'與問卜者的伴侶適配';}
    return {kind:cue.id,cue:cue.term,targetRef:target||null,evaluatorRef:evaluator||null,criterion:criterion||cue.term,relation:relation,continuity:hasAny(s,LONG_HORIZON)};
  }
  function isExplicitEntitySurface(v){
    var t=String(v||'').trim();if(!t)return false;
    return PERSONISH.test(t)||/^(?:這|那|該|此|另一|某|本|目前|現在)/.test(t)||/[A-Za-z0-9甲乙丙丁一二三四五六七八九十]$/.test(t)||/(?:公司|廠商|供應商|客戶|主管|同事|朋友|方案|選項|工作|職位|房子|房屋|店家|平台|產品|服務|合約|計畫|計畫案|專案)$/.test(t);
  }
  function domainIds(s){var ids=[], topical=jyDisambiguateDate(s);
    Object.keys(ONTOLOGY.domains).forEach(function(id){
      if(id==='intimacy'){
        if(jyDecisionFrames(s).intimate)ids.push(id);
      } else if(hasAny(topical,ONTOLOGY.domains[id]))ids.push(id);
    });
    if(isFinancialQuestion(s)&&ids.indexOf('finance')<0)ids.push('finance');
    var lexical=lexicalInterpretation(s);
    if(lexical&&lexical.surface==='公司體檢'){
      ids=ids.filter(function(id){return id!=='health'&&id!=='commerce';});
      (lexical.domains||[]).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id);});
    }
    // 「成本／品質／平台」單獨出現不等於在問店務；commerce 需有明確交易、商品或店鋪錨點。
    var anchors=['廠商','供應商','供貨','進貨','採購','批發','貨源','庫存','出貨','訂單','客戶','交易','蝦皮','賣場','商品','產品','上架','電商','購物','銷量','轉換率','曝光','流量','客單價','公司營運','公司經營','營運體檢','經營體檢'];
    if(ids.indexOf('commerce')>=0&&!hasAny(s,anchors))ids=ids.filter(function(id){return id!=='commerce';});
    return ids;}
  function extractEntities(s){
    var found=[];
    SUBJECT_WORDS.slice().sort(function(a,b){return b.length-a.length;}).forEach(function(w){if(s.indexOf(w)>=0)found.push(w);});
    return unique(found).filter(function(w){return !found.some(function(v){return v!==w && v.length>w.length && v.indexOf(w)>=0;});});
  }
  // A relational exclusion is a constraint on the new participant, not a
  // positive mention of the excluded person. Retain its surface and scope.
  function participantReference(s){
    var t=String(s||'').replace(/\s/g,''), excluded=[], spans=[], match;
    var re=/(?:非|不是|並非|不屬於|不包含|排除|除了)(現任(?:女友|男友|伴侶|對象|妻子|丈夫)?)/g;
    while((match=re.exec(t))){excluded.push({surface:match[0],entity:match[1],relation:'excluded_from_queried_participant'});spans.push([match.index,match.index+match[0].length]);}
    var person=t.match(/(?:新|未來|另一(?:個|位|名)?|別的|其他)(?:女性|女生|男性|男生|對象|桃花|伴侶)|(?:女性|女生|男性|男生)(?:桃花)?|(?:肉體)?桃花/);
    var existential=/(?:出現|遇到|遇見|認識(?!的)|有|來到)/.test(t);
    var directExcluded=/^(?:非|不是|並非)現任/.test(t)&&!/(?:現任會|現任是否)/.test(t);
    var introduced=[];
    if(person&&(existential||directExcluded)){
      var label=person[0],gender=/女性|女生/.test(label)?'female':/男性|男生/.test(label)?'male':'unspecified';
      if(excluded.length)label='非現任'+(gender==='female'?'女性':gender==='male'?'男性':'對象');
      var collective=t.match(/(?:兩|二|三|四|五|多|數|幾)位(?:非現任)?(?:女性|女生|男性|男生|對象|桃花)/);
      if(collective)label=collective[0];
      introduced.push({surface:person[0],entity:label,gender:gender,bindingStatus:'conditional_unbound',existence:'queried_not_verified'});
    }
    return {introduced:introduced,excluded:excluded,scope:'current_clause',policy:'人物排除限制不證明新人物或事件已存在'};
  }
  function extractCoordinatedActors(s){
    var text=String(s||'').replace(/[？?。；;！!]/g,'').trim();
    var m=text.match(/^(.{1,40}?)(?:各自|分別|各別|每位|每個)(?=.+)/);
    if(!m)return [];
    var head=m[1].replace(/^(?:請問|想問|我想問|幫我看|看看)\s*/,'').trim();
    var xs=head.split(/(?:與|和|跟|及|、|以及)/).map(function(x){return x.trim();}).filter(Boolean);
    // Coordination is a branch signal only when every conjunct is a compact nominal phrase.
    if(xs.length<2||xs.some(function(x){return x.length>12||/(?:嗎|呢|為什麼|怎麼|如何|會不會|有沒有)/.test(x);}))return [];
    return unique(xs);
  }
  function extractSubject(s){
    var t=String(s||'').replace(/^\s+/,'');
    // Remove discourse/time anchors that can precede the grammatical subject.
    var lead=[].concat(CONTINUATION,FUTURE,['今年','明年','後年','今天','今日','明天','後天','最近','目前','現在','這次','本次','在公司','公司裡','公司內']);
    lead.sort(function(a,b){return b.length-a.length;});
    var changed=true;
    while(changed){changed=false;for(var i=0;i<lead.length;i++){if(t.indexOf(lead[i])===0){t=t.slice(lead[i].length).replace(/^\s+/,'');changed=true;break;}}}
    // A numeric calendar year can occupy the same initial scope position as「今年」.
    // Remove it only at the beginning; years inside names and nominal phrases remain untouched.
    t=t.replace(/^(?:20\d{2}年(?:\d{1,2}月(?:\d{1,2}日)?)?)\s*/,'');
    t=t.replace(/^(?:請問|想問|我想問|幫我看|看看)/,'').replace(/^(?:是否|會不會|有沒有|能不能|可不可以|是不是)/,'');
    // Sentence-initial modal/aspect material is not an actor.  Strip it only when what follows
    // is recognisably predicate/modifier material, so lexical nouns such as「會計」stay intact.
    var subjectOps=['還有機會','還可以','還會','還能','會','能','可以','可能','想','想要','要','願意','打算'];
    var predicateStarts=[].concat(ACTION_MODIFIERS,ONTOLOGY.privateState,ONTOLOGY.overtAction);
    var opChanged=true;
    while(opChanged){
      opChanged=false;
      for(var oi=0;oi<subjectOps.length;oi++){
        var op=subjectOps[oi];
        if(t.indexOf(op)!==0)continue;
        var rest=t.slice(op.length).trim();
        if(rest&&predicateStarts.some(function(x){return rest.indexOf(x)===0;})){t=rest;opChanged=true;break;}
      }
      if(opChanged)continue;
      for(var mi=0;mi<ACTION_MODIFIERS.length;mi++){
        var mod=ACTION_MODIFIERS[mi];
        if(t.indexOf(mod)!==0)continue;
        var rest2=t.slice(mod.length).trim();
        if(rest2&&ONTOLOGY.overtAction.some(function(x){return rest2.indexOf(x)===0;})){t=rest2;opChanged=true;break;}
      }
    }
    // If stripping exposes the predicate itself, the subject is elided and must be resolved from discourse.
    if([].concat(ONTOLOGY.privateState,ONTOLOGY.overtAction).some(function(x){return t.indexOf(x)===0;}))return null;
    // Existential person phrases bind an unknown actor even if the asker appears later as object.
    var ex=t.match(/^(?:公司)?(?:是否|有沒有)?(?:有人|某人|有)(女生|女性|男生|男性|異性|女同事|男同事|女性同事|男性同事|異性同事|同事)/);
    if(ex)return ex[1]||'unknown_person';
    if(/^(?:有人|某人)/.test(t))return 'unknown_person';
    var sorted=SUBJECT_WORDS.slice().sort(function(a,b){return b.length-a.length;});
    var atomicPronouns=['我','我們','你','你們','他','她','他們','她們','對方','這個人','那個人'];
    for(var j=0;j<sorted.length;j++){
      var w=sorted[j];
      if(t.indexOf(w)===0){
        // Pronouns are closed-class subjects.  Never absorb modal/predicate material into them
        // (e.g.「我應該留下還是離職」must keep subjectRef=我, not「我應該留下還」).
        if(atomicPronouns.indexOf(w)>=0)return w;
        // A discourse/time marker after a nominal subject is not part of the actor name.
        var tail=t.slice(w.length);
        if([].concat(CONTINUATION,FUTURE,TIME_WH,['今天','今日','明天','後天','最近','目前','現在','這次','本次']).some(function(a){return tail.indexOf(a)===0;}))return w;
        // Preserve labels/compound relations before the predicate: 同事甲、同事小美、女友閨蜜.
        // Modal/operators are explicit cut points so grammatical material cannot leak into an entity label.
        var anchors=[].concat(TIME_WH,ONTOLOGY.privateState,ONTOLOGY.overtAction,['應該','應不應該','該不該','該','要不要','是否','會不會','有沒有','能不能','可不可以','會','能','可以','可能','有機會','想','要','是','有','對','還是','或者','或是']);
        var cut=-1;
        anchors.forEach(function(a){var k=tail.indexOf(a);if(k>=0&&(cut<0||k<cut))cut=k;});
        if(cut>0&&cut<=6){var compound=(w+tail.slice(0,cut)).replace(/[的之]$/,'').trim();if(compound.length>w.length)return compound;}
        return w;
      }
    }
    // Open-class nominal subject/topic: capture the compact prefix before the first predicate/modal.
    // This lets names and unseen entity labels compose without enumerating every possible person/topic.
    var anchors=[].concat(TIME_WH,ONTOLOGY.privateState,ONTOLOGY.overtAction,['是否','會不會','有沒有','能不能','可不可以','會','能','可以','可能','有機會','想','要','是','有']);
    var cut=-1;
    anchors.forEach(function(a){var k=t.indexOf(a);if(k>0&&(cut<0||k<cut))cut=k;});
    if(cut>0&&cut<=12){var nominal=t.slice(0,cut).replace(/^(?:在|關於)/,'').replace(/[的之]$/,'').trim();if(nominal&&!/^(?:會|能|可以|可能|想|要|有機會|有)$/.test(nominal)&&!/(?:為什麼|怎麼|如何|多少|幾|誰|哪個)/.test(nominal))return nominal;}
    return null;
  }
  function inferQuestionDimensions(s){
    var dims=[];
    if(openEnumeration(s)){dims.push('enumeration');if(/注意|留意|關注|檢查/.test(s))dims.push('attention_focus');}
    if(findEvaluationCue(s))dims.push('evaluation');
    if(hasAny(s,LONG_HORIZON))dims.push('continuity');
    if(hasAny(s,REASON))dims.push('reason');
    if(isAdviceCue(s))dims.push('advice');
    if(hasAny(s,TIME_WH)||suspectedTimingTypo(s))dims.push('timing');
    if(hasAny(s,PERSON_WH))dims.push('identity');
    if(/百分之幾|機率多少|成功率多少|勝率多少|幾成(?:機率)?/.test(s))dims.push('probability');
    if(/幾歲|歲數|年齡(?:是多少|多大|多少)?|幾年次|出生年|出生年月|生日/.test(s))dims.push('age');
    var qty=s.match(/(多少|幾)([^，,。？?；;\s]{0,5})/);
    if(qty){
      var unit=qty[2]||'';
      if(hasAny(unit,ONTOLOGY.ageUnits)||/歲|年次/.test(unit))dims.push('age');
      else if(hasAny(unit,ONTOLOGY.timeUnits)||hasAny(s,TIME_WH))dims.push('timing');
      else if(hasAny(unit,ONTOLOGY.probabilityUnits)||/機率|概率|成功率|勝率/.test(s))dims.push('probability');
      // Unit semantics outrank surrounding topic. 多少張發票 is a count even in a money context.
      else if(hasAny(unit,ONTOLOGY.countUnits))dims.push('count');
      else if(hasAny(unit,ONTOLOGY.moneyUnits)||hasAny(unit,ONTOLOGY.moneyMeasureNouns)||isFinancialAmountQuestion(s)||hasAny(s,ONTOLOGY.money))dims.push('amount');
      // Unknown measure words are quantities, not automatically discrete counts.
      else if(unit)dims.push('quantity');
      else dims.push(hasAny(s,ONTOLOGY.money)?'amount':'quantity');
    }
    if(/確切金額|金額多少|多少錢|多少元|多少塊|獎金多少|收入多少|營業額多少|營收多少|薪水多少|薪資多少/.test(s))dims.push('amount');
    if(hasAny(s,ONTOLOGY.profile))dims.push('profile');
    var goal=parseMeasurementGoal(s);
    if(goal){dims.push(goal.metricKind==='amount'?'amount':goal.metricKind==='rate'?'rate':'count');if(goal.cadence)dims.push('continuity');}
    return unique(dims);
  }
  // Parse a measurable target independently of its divination method.
  // Keep the number and cadence as source text so the chart reader never
  // mistakes the requested target for a value predicted by the spread.
  function parseMeasurementGoal(input){
    var s=String(input||'').replace(/[？?。；;！!]/g,' ').replace(/\s+/g,' ').trim();
    var number='(?:[0-9][0-9,]*(?:\\.[0-9]+)?(?:萬|億)?|[零〇一二兩三四五六七八九十百千萬億]+)';
    var metrics=['每月訂單量','月訂單量','訂單數','訂單量','訂單','單數','單量','單','件數','筆數','銷售量','銷量','營業額','營收','收入','薪水','薪資','成本','淨賺','淨利潤','淨利','毛利潤','毛利','獲利','利潤','客戶數','人數','轉換率','客單價'];
    var metric=metrics.sort(function(a,b){return b.length-a.length;}).map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}).join('|');
    var boundary='(以上|以下|至少|至多|超過|多於|高於|大於|不到|低於|小於|不超過|不低於|達到|達|破)';
    var unit='(?:張|件|筆|個|位|名)?';
    var m=s.match(new RegExp('('+number+')\\s*'+unit+'\\s*('+metric+')\\s*'+boundary)),order='number_first',leadingOperator='';
    if(!m){
      var lead=/達到|達|至少|不低於|超過|多於|高於|大於|至多|不超過|不到|低於|小於|破/;
      var bridge='(?:(?:什麼時候|甚麼時候|何時|多久|每個月|每月|每週|每周|每天|每日|才能|才會|可以|能否|是否|能不能|可不可以|會不會|才|能|會)\\s*)*';
      m=s.match(new RegExp('('+metric+')\\s*'+bridge+'('+lead.source+')?\\s*('+number+')\\s*'+unit+'\\s*'+boundary+'?'));
      if(m&&(m[2]||m[m.length-1]||/何時|什麼時候|多久|才能|能否|能不能|是否|可以|可不可以/.test(s))){order='metric_first';leadingOperator=m[2]||'';}else m=null;
    }
    if(!m)return null;
    var metricName=m[order==='number_first'?2:1],numberSurface=m[order==='number_first'?1:3],operatorText=order==='number_first'?m[m.length-1]:(m[m.length-1]||leadingOperator);
    var metricKind=/訂單|單數|件數|筆數|銷量|銷售量|客戶數|人數/.test(metricName)?'count':/營業額|營收|收入|薪水|薪資|成本|淨賺|淨利|毛利|獲利|利潤|客單價/.test(metricName)?'amount':'rate';
    var prefix=s.slice(0,m.index),clause=s.slice(m.index,m.index+m[0].length),cadence=/每個月|每月|月均|月訂單|月營收|月收入/.test(prefix+clause)?'monthly':/每週|每周|週均|周均/.test(prefix+clause)?'weekly':/每日|每天|日均/.test(prefix+clause)?'daily':null;
    prefix=prefix.replace(/(?:請問|想問|我想問|幫我看|我想知道|想知道|什麼時候|甚麼時候|何時|多久|哪一天|哪天|幾月|哪個月|會不會|能不能|可不可以|能否|是否|可以|能夠|可能|會|能|要|應該|每個月|每月|月均|每週|每周|週均|周均|每日|每天|日均|達到|達成|做到|存到|增加到|提升到|提升至|突破)+/g,' ').replace(/(?:我|本人)\s*/g,' ').replace(/\s+/g,' ').trim();
    prefix=prefix.replace(/(?:營業額|營收)?\s*才\s*(?:營業額|營收)?$/,'').replace(/\s+/g,' ').trim();
    var operators={以上:'gte',至少:'gte',不低於:'gte',達到:'gte',達:'gte',以下:'lte',至多:'lte',不超過:'lte',超過:'gt',多於:'gt',高於:'gt',大於:'gt',破:'gt',不到:'lt',低於:'lt',小於:'lt'};
    var financialBasis=/淨賺|淨利/.test(metricName)?'net_profit':/毛利/.test(metricName)?'gross_profit':/營業額|營收/.test(metricName)?'revenue':/收入|薪水|薪資/.test(metricName)?'income':null;
    var mixedBasis=financialBasis==='net_profit'&&/營業額|營收/.test(s.slice(0,m.index));
    var recurrence=cadence?{cadence:cadence,required:true,consecutivePeriods:null,oneOffIsInsufficient:true}:null;
    var conditional=/^(?:如果|假如|假設|若|只要)/.test(s)&&s.slice(0,m.index+m[0].length).search(/[,，]/)<0&&/[,，]/.test(s.slice(m.index+m[0].length));
    return {metric:metricName,metricKind:metricKind,financialBasis:financialBasis,queryUse:conditional?'conditional-premise':'requested-target',thresholdSurface:numberSurface,operator:operators[operatorText]||'gte',operatorText:operatorText||'達到',operatorExplicit:!!operatorText,cadence:cadence,recurrence:recurrence,subject:prefix.replace(/(?:營業額|營收|才)$/,'').trim()||null,currency:(s.match(/新台幣|新臺幣|台幣|臺幣|人民幣|港幣|美元|日圓|日元|歐元|TWD|NT\$|USD|HKD|CNY|JPY|EUR/i)||[])[0]||null,ambiguity:mixedBasis?{type:'financial_metric_conflict',surfaces:['營業額／營收',metricName],provisionalInterpretation:'net_profit',basis:'原句明示淨賺；營業額與扣成本後利潤仍需分清',userConfirmed:false}:null,source:m[0]};
  }
  function detectYesNo(s){
    var t=s.replace(/\s+/g,'').replace(/[？?。！!]+$/,'');
    var enumeration=openEnumeration(s);
    if(enumeration)return /(?:是否|會不會|有沒有|能不能|可不可以|能否|會否|是不是|有無)/.test(t);
    if(/[嗎么]$/.test(t))return true;
    if(YESNO_PREFIX.some(function(w){return t.indexOf(w)===0||t.indexOf(w)>0;}))return true;
    if(/還是(?:不|沒有|不能|不會|不可|不要)/.test(t))return true;
    // Modal-event questions in Chinese often omit 嗎, e.g.「明天會下雨？」
    if(/[？?]$/.test(String(s||'')) && /(?:會|能|可以|可能|可望|有機會)/.test(t) && !/(?:多少|幾|何時|什麼時候|為什麼|如何|怎麼|誰|哪個)/.test(t))return true;
    return false;
  }
  function parseMeasurementGoals(input){
    var rest=String(input||''),goals=[],offset=0;
    for(var i=0;i<12&&rest;i++){var goal=parseMeasurementGoal(rest);if(!goal)break;var at=rest.indexOf(goal.source);if(at<0)break;goal.sourceSpan=[offset+at,offset+at+goal.source.length];goals.push(goal);offset+=at+goal.source.length;rest=rest.slice(at+goal.source.length);}
    return goals;
  }
  function openEnumeration(s){
    var t=String(s||'');
    var cue=t.match(/(?:有哪些|哪幾(?:項|個|點|種|處|方面)?|哪些(?:健康)?(?:項目|地方|方面|原因|問題|因素|重點|狀況|事項)|有什麼(?:健康)?(?:問題|項目|地方|方面|事項|要點|需要注意|要注意|要留意)|有何(?:問題|項目|地方|方面|事項|要點)|什麼(?:問題|項目|地方|方面).{0,10}(?:注意|留意|關注)|(?:要|需|應該|需要)注意(?:哪些|什麼|哪幾)(?:項目|地方|方面|問題|事項)?|(?:要|需|應該|需要)留意(?:哪些|什麼|哪幾)(?:項目|地方|方面|問題|事項)?)/);
    if(!cue)return null;
    var m=cue[0],attention=/注意|留意|關注|檢查/.test(m+' '+t);
    var requested=/問題/.test(m+' '+t)?'問題':/(?:檢查|項目)/.test(m+' '+t)?'檢查項目':/(?:地方|方面)/.test(m)?'地方／方面':'原句所問事項';
    return {kind:'open_enumeration',surface:m,requestedItems:requested,attentionFocus:attention?'原句明示需要注意或留意的事項':'原句要求列出的項目',truthGate:/(?:是否|會不會|有沒有|能不能|可不可以|能否|會否|是不是|有無)/.test(t),status:'open'};
  }
  function inferPredicateClass(s,dims){
    var stateHits=matchAllWords(s,ONTOLOGY.privateState), actionHits=matchAllWords(s,ONTOLOGY.overtAction);
    if(dims.indexOf('enumeration')>=0)return 'enumeration_query';
    if(dims.indexOf('evaluation')>=0 && !stateHits.length)return 'evaluation';
    if(stateHits.length && !actionHits.length)return 'private_state';
    if(actionHits.length)return 'event_action';
    if(dims.indexOf('reason')>=0)return 'reason_query';
    if(dims.indexOf('advice')>=0)return 'advice_query';
    if(dims.indexOf('timing')>=0)return 'timing_query';
    if(dims.indexOf('profile')>=0||dims.indexOf('identity')>=0||dims.indexOf('age')>=0)return 'profile_query';
    return 'event_or_state';
  }
  function actionMentions(s){
    var terms=[].concat(ONTOLOGY.overtAction).sort(function(a,b){return b.length-a.length;}),hits=[];
    terms.forEach(function(term){var at=String(s||'').indexOf(term);if(at<0)return;if(hits.some(function(h){return h.start<=at&&h.end>=at+term.length;}))return;hits.push({verb:term,start:at,end:at+term.length});});
    var explicitSelection=String(s||'').match(/(?:選|挑)(?=哪(?:一個|個|種)|擇哪(?:一個|個|種))/);
    if(explicitSelection){var selectionAt=explicitSelection.index;hits.push({verb:explicitSelection[0].indexOf('挑')===0?'挑選':'選擇',start:selectionAt,end:selectionAt+explicitSelection[0].length});}
    var appointment=/(?:再|會|想|願意|可以|要)?約(?=.{0,16}(?:我|我們|你|你們|他|她|他們|她們|對方|某人|人|女生|女性|女的|女人|男生|男性|男的|男人|朋友|同事|對象|見面|吃飯|出去|看電影))/g,am;
    while((am=appointment.exec(String(s||'')))){var at=am.index+am[0].length-1;if(!hits.some(function(h){return h.verb==='約'&&h.start===at;}))hits.push({verb:'約',start:at,end:at+1});}
    return hits.sort(function(a,b){return a.start-b.start;});
  }
  function participantRoles(s,subject){
    var people=[];
    if(subject)people.push({surface:subject,role:'grammatical_subject',source:'subject'});
    if(/(?:跟|和|與)我(?:一起|共同|合|做愛|性交|性行為)/.test(s))people.push({surface:'我',role:'co_participant',source:'explicit_first_person'});
    var invited=String(s||'').match(/約(?:了|過)?(我|我們|你|你們|他|她|他們|她們|對方)(?=一起|共同|做愛|愛愛|性交|性行為|上床)/);
    if(invited&&!people.some(function(p){return p.surface===invited[1];}))people.push({surface:invited[1],role:'invited_participant',source:'explicit_invitation_target'});
    var additional=String(s||'').match(/(?:一個|一位|一名|另一個|另一位|另一名)([^，,。；;！？?]{0,18}?(?:女性|女生|女的|女人|男性|男生|男的|男人|朋友|同事|對象))/);
    if(additional)people.push({surface:additional[1],role:'additional_participant',source:'quantified_nominal'});
    var seen=Object.create(null);return people.filter(function(p){var k=p.surface+'|'+p.role;if(seen[k])return false;seen[k]=1;return true;});
  }
  function stripSurfaceOperators(s){
    var t=String(s||'');
    var words=[].concat(REASON,ADVICE,TIME_WH,PERSON_WH,YESNO_PREFIX,CONTINUATION);
    words.sort(function(a,b){return b.length-a.length;}).forEach(function(w){t=t.split(w).join(' ');});
    t=t.replace(/[？?。；;！!]/g,' ').replace(/\s+/g,' ').trim();
    return t;
  }

  function suspectedTimingTypo(s){return /還(?:是|時)才(?:會|能|可以|可|有)/.test(String(s||''))&&classifyDecisionQuestion(String(s||'')).kind!=='binary';}
  function splitIndependentQuestions(body){
    // A comma is a boundary only when both sides contain a question predicate.
    // Keep conditions, quoted speech, enumerations and comparison operands intact.
    if(/[「『“"`]/.test(body))return [body];
    var parts=body.split(/[,，]/),out=[],current=parts.shift()||'';
    function interrogative(s){return /何時|什麼時候|甚麼時候|多久|哪年|哪月|會不會|能不能|是否|能否|為什麼|為何|怎麼|如何|哪些|有沒有|嗎$/.test(s)||suspectedTimingTypo(s)||classifyDecisionQuestion(s).kind==='binary';}
    parts.forEach(function(next){
      if(interrogative(current)&&interrogative(next)&&!/^(?:如果|假如|假設|若|只要|除非|因為|由於|例如|譬如)/.test(current.trim())){out.push(current);current=next;}
      else current+=','+next;
    });
    out.push(current);return out;
  }
  function splitDiscourseUnits(text){
    var src=String(text||'').trim(), out=[];
    var re=/([^？?。；;！!\n]+)([？?。；;！!\n]+|$)/g,m,order=0;
    while((m=re.exec(src))){
      var body=clean(m[1]),punct=String(m[2]||'').trim();
      if(!body)continue;
      var separated=splitIndependentQuestions(body);
      separated.forEach(function(part,i){var end=i===separated.length-1?punct:'';out.push({id:'U'+(++order),text:clean(part),punctuation:end,raw:part+end,isQuestionPunct:/[？?]/.test(end)});});
    }
    if(!out.length&&src)out.push({id:'U1',text:clean(src),punct:'',raw:src,isQuestionPunct:/[？?]/.test(src)});
    return out;
  }
  function examplePayload(s){
    var t=String(s||'').trim();
    for(var i=0;i<EXAMPLE_CUES.length;i++)if(t.indexOf(EXAMPLE_CUES[i])===0)return t.slice(EXAMPLE_CUES[i].length).replace(/^[：:,，\s]+/,'').trim();
    return null;
  }
  function reportedSpeechInfo(s){
    var t=String(s||'').trim(), best=null;
    SPEECH_VERBS.forEach(function(v){var from=0,k;while((k=t.indexOf(v,from))>=0){if(k>0&&isSpeechVerbAt(t,k,v)&&(!best||k<best.at||k===best.at&&v.length>best.verb.length))best={verb:v,at:k};from=k+Math.max(1,v.length);}});
    if(!best)return null;
    var before=t.slice(0,best.at).trim(),after=t.slice(best.at+best.verb.length).trim(),addressee=null,content=after;
    var addr=after.match(/^(我|我們|你|你們|他|她|他們|她們|對方)/);
    if(addr){addressee=addr[1];content=after.slice(addr[1].length).trim();}
    // A speech-labelled verb may itself be the predicate of the user's question
    // (「他會回覆嗎」).  Reported speech requires a real embedded clause after the verb,
    // not only a sentence particle/punctuation.
    if(!content||/^[嗎呢吧啊呀嘛麼么？?！!。\s]+$/.test(content))return null;
    // A top-level wh-question about the speech act itself (e.g. 她問我什麼) is not reported content.
    if(/(?:什麼|誰|哪個|為什麼|何時|怎麼|如何)(?:[嗎呢]?)$/.test(content)&&!/^(?:可以|能不能|可不可以|要不要|會不會|願不願意|想不想|是否|是不是|有沒有)/.test(content))return null;
    var embeddedQuestion=/(?:嗎|呢)$/.test(content)||/^(?:可以|能不能|可不可以|要不要|會不會|願不願意|想不想|喜不喜歡|愛不愛|該不該|應不應該|是否|是不是|有沒有|能否|會否)/.test(content);
    if(!embeddedQuestion)return null;
    var speakerSurface=before.replace(/(?:跟|和|與)(?:我|我們|你|你們|他|她|他們|她們|對方).*(?:時|時候|期間)?$/,'').trim()||before;
    var speaker=extractSubject(speakerSurface)||normalizeNominalCandidate(speakerSurface);
    return {verb:best.verb,speakerRef:speaker||null,addresseeRef:addressee,content:content,embeddedQuestion:true};
  }
  function propositionPronoun(s){
    var t=String(s||'').trim(),m=t.match(PROPOSITION_PRONOUN_RE);return m?m[0]:null;
  }
  function predicateHead(s){
    var t=String(s||''), terms=[].concat(ONTOLOGY.privateState,ONTOLOGY.overtAction,SPEECH_VERBS),candidates=[];
    terms.sort(function(a,b){return b.length-a.length;}).forEach(function(term){
      var from=0,k;
      while((k=t.indexOf(term,from))>=0){if(SPEECH_VERBS.indexOf(term)<0||isSpeechVerbAt(t,k,term))candidates.push({term:term,at:k});from=k+Math.max(1,term.length);}
    });
    //「約我／約朋友」is an overt social action even though the bare one-character
    // verb is too ambiguous to add to the general action vocabulary.
    actionMentions(t).forEach(function(action){if(action.verb==='約')candidates.push({term:'約',at:action.start});});
    candidates.sort(function(a,b){return a.at-b.at||b.term.length-a.term.length;});
    return candidates.length?candidates[0]:null;
  }
  function extractObjectRef(s,subject){
    var t=String(s||'').replace(/[？?。；;！!]/g,'').trim();
    var prep=t.match(/對([^，,。？?；;\s]{1,16}?)(?=(?:有|沒|沒有|很|真|感到|覺得|抱持|產生|喜歡|愛|在乎|有意思|好感))/);
    if(prep&&prep[1])return prep[1].trim();
    var h=predicateHead(t);if(!h)return null;
    var tail=t.slice(h.at+h.term.length).trim();
    tail=tail.replace(/^(?:我|我們|你|你們|他|她|他們|她們)(?=(?:可以|能|會|要|想|需要|叫|稱呼))/,'');
    var prefixOps=[].concat(ACTION_MODIFIERS,['去','來','要','想要','可以','能','會','是否','是不是']);
    prefixOps.sort(function(a,b){return b.length-a.length;});
    var changed=true;
    while(changed){changed=false;for(var pi=0;pi<prefixOps.length;pi++){if(tail.indexOf(prefixOps[pi])===0){tail=tail.slice(prefixOps[pi].length).trim();changed=true;break;}}}
    if(/^還是/.test(tail))return null;
    tail=tail.replace(/(?:嗎|呢|吧|啊|呀)$/,'').trim();
    if(!tail||tail.length>40)return null;
    if(subject&&tail===subject)return null;
    return tail;
  }
  function hasPrivateState(s){
    var t=String(s||'').replace(/愛愛|做愛|性愛|性交|性行為|上床/g,'');
    return hasAny(t,ONTOLOGY.privateState);
  }
  function classifyIllocution(unit,s,dims){
    var ex=examplePayload(s);if(ex!==null)return {type:'example',example:ex};
    var rep=reportedSpeechInfo(s);if(rep)return {type:'context',reportedSpeech:rep,observed:true};
    var prop=propositionPronoun(s);
    var causalHypothesis=!!(prop&&/(?:是)?因為|由於/.test(s)&&detectYesNo((unit&&unit.raw)||s));
    var qmark=!!(unit&&unit.isQuestionPunct), interrogative=qmark||detectYesNo((unit&&unit.raw)||s)||dims.some(function(d){return ['reason','advice','timing','identity','amount','count','quantity','probability','age','profile','evaluation','enumeration'].indexOf(d)>=0;})||causalHypothesis;
    return {type:interrogative?'question':'context',propositionPronoun:prop,causalHypothesis:causalHypothesis,observed:!interrogative};
  }
  function extractCausalSituation(input){
    var s=String(input||'').trim();
    if(!/(?:為什麼|為何|什麼原因|原因|怎麼會)/.test(s))return null;
    if(!/(?:斷裂|斷掉|斷開|破裂|破掉|碎裂|摔破|弄壞|故障|失靈|損失|遺失|弄丟|賠錢|破財|受傷|取消|延誤|失敗)/.test(s))return null;
    var contextMarker=s.search(/(?:結果|後來|之後|因此|所以)/),contextSurface=contextMarker>0?s.slice(0,contextMarker).trim():'';
    var because=s.match(/(?:因為|由於)\s*(.+)$/),causeTail=because?because[1]:'';
    var outcomeRe=/(?:損失|遺失|弄丟|賠錢|破財|受傷|取消|延誤|失敗)/,outcomeMatch=outcomeRe.exec(s);
    var amountRe=/(?:成本|至少|最少|賠|損失金額|損失約)[^0-9零〇一二三四五六七八九十百千萬億]{0,12}(?:[0-9](?:[0-9,，]*[0-9])?(?:\.[0-9]+)?(?:元|塊|萬|千)?|[零〇一二三四五六七八九十百千萬億]+(?:元|塊|萬|千)?)/;
    var amountMatch=amountRe.exec(s),outcomeStart=outcomeMatch?outcomeMatch.index:-1,amountStart=amountMatch?amountMatch.index:s.length;
    var mechanismSurface='';
    if(causeTail){var tailOutcome=outcomeRe.exec(causeTail);mechanismSurface=(tailOutcome?causeTail.slice(0,tailOutcome.index):causeTail).replace(/[，,。；;.!！?？\s]+$/g,'').trim();}
    var outcomeSurface=outcomeStart>=0?s.slice(outcomeStart,amountStart).replace(/[，,。；;.!！?？\s]+$/g,'').trim():'';
    var amountSurface=amountMatch?amountMatch[0].trim():'',amountValue='';
    if(amountMatch){var numberMatch=amountMatch[0].match(/[0-9](?:[0-9,，]*[0-9])?(?:\.[0-9]+)?(?:元|塊|萬|千)?|[零〇一二三四五六七八九十百千萬億]+(?:元|塊|萬|千)?/);amountValue=numberMatch?numberMatch[0]:'';}
    var framingMatch=s.match(/(?:拜完|拜拜後|祈福後|求財後).{0,16}(?:破財|損失|倒楣|出事)/);
    var itemMatch=outcomeSurface.match(/(?:一顆|一個|一件|一條|一筆|一份|一組|一位|一張|一台)[^，,。；;.!！?？\s]{1,18}/);
    var relations=[];
    if(mechanismSurface&&outcomeSurface)relations.push({type:'explicit_user_attributed_cause',cause:mechanismSurface,effect:outcomeSurface,source:'user_reported_because_clause'});
    if(contextSurface&&outcomeSurface)relations.push({type:'temporal_sequence_only',context:contextSurface,event:outcomeSurface,status:'sequence_does_not_establish_cause'});
    return {kind:'reported_incident_cause_query',contextSurface:contextSurface,mechanismSurface:mechanismSurface,outcomeSurface:outcomeSurface,itemSurface:itemMatch?itemMatch[0]:'',amountSurface:amountSurface,amountValue:amountValue,timeScope:scope(s),userFramingSurface:framingMatch?framingMatch[0]:'',questionTarget:(mechanismSurface&&outcomeSurface)?mechanismSurface+'造成'+outcomeSurface:(outcomeSurface||mechanismSurface||''),reportedFacts:[
      contextSurface?{role:'reported_context',surface:contextSurface,source:'user_reported',status:'reported_not_independently_verified'}:null,
      mechanismSurface?{role:'reported_physical_mechanism',surface:mechanismSurface,source:'user_reported',status:'reported_not_independently_verified'}:null,
      outcomeSurface?{role:'reported_outcome',surface:outcomeSurface,source:'user_reported',status:'reported_not_independently_verified'}:null,
      amountSurface?{role:'reported_amount',surface:amountSurface,value:amountValue,source:'user_reported',status:'reported_not_independently_verified'}:null,
      framingMatch?{role:'user_interpretive_framing',surface:framingMatch[0],source:'user_reported',status:'interpretation_to_examine'}:null
    ].filter(Boolean),relations:relations};
  }
  function parseClause(input,index){
    var unit=(input&&typeof input==='object')?input:{text:String(input||''),raw:String(input||''),punctuation:'',isQuestionPunct:/[？?]/.test(String(input||''))};
    var s=clean(unit.text), dims=inferQuestionDimensions(s), entities=extractEntities(s), ill=classifyIllocution(unit,s,dims), propPron=ill.propositionPronoun||null;
    if(ill.causalHypothesis&&dims.indexOf('reason')<0)dims.push('reason');
    var subjectSurface=s;
    if(propPron){var cm=s.match(/(?:因為|由於)(.+)$/);if(cm)subjectSurface=cm[1].trim();}
    var enumeration=openEnumeration(s), subject=extractSubject(subjectSurface), reference=participantReference(s), domains=domainIds(s), evalFrame=ill.causalHypothesis?null:evaluationFrame(s,subject), temporal=horizonProfile(s), causalSituation=extractCausalSituation(s), lexical=lexicalInterpretation(s);
    if(reference.introduced.length){
      entities=entities.filter(function(e){return !reference.excluded.some(function(x){return x.entity.indexOf(e)>=0;})&&!/^(?:女性|女生|男性|男生)$/.test(e);});
      entities=unique(entities.concat(reference.introduced.map(function(x){return x.entity;})));
      if(!subject||/^(?:除了|排除|非現任|不是現任)/.test(subject))subject=reference.introduced[0].entity;
    }
    // A topic noun such as「公司體檢」is not automatically the grammatical actor of an item-list question.
    // An item-list question is asked by the querent; a topic noun like「公司體檢」
    // is the subject matter, not an actor. Retain an explicit person as subject.
    if(enumeration&&subject&&!HUMANISH.test(subject))subject=null;
    if(ill.reportedSpeech&&ill.reportedSpeech.speakerRef)subject=ill.reportedSpeech.speakerRef;
    if(evalFrame&&subject&&!PERSONISH.test(subject)&&!/^(?:unknown_person)$/.test(subject))subject=null;
    if(subject&&/^(?:每|每月|每週|每周|每天|每日|月均|週均|周均)/.test(subject))subject=null;
    var frame={
      id:'C'+(index+1),unitId:unit.id||('U'+(index+1)),index:index,text:s,raw:unit.raw||s,punctuation:unit.punctuation||'',
      illocution:ill.type,observed:!!ill.observed,isQuestion:ill.type==='question',isExample:ill.type==='example',exampleRef:null,exampleText:ill.example||null,
      reportedSpeech:ill.reportedSpeech||null,propositionPronoun:propPron,propositionRef:null,causalHypothesis:!!ill.causalHypothesis,causalSituation:causalSituation,
      scope:scope(s),domains:domains,dimensions:unique(dims),
      yesNo:ill.type==='question'&&detectYesNo(unit.raw||s),truthGate:!!(enumeration&&enumeration.truthGate),enumerationRequest:enumeration,
      temporal:temporal,
      discourse:{continuation:CONTINUATION.some(function(w){return s.indexOf(w)===0;}),conditional:/^(?:如果|若|假如)|(?:如果|若|假如).*(?:就|才|再)/.test(s)},
      entities:entities,entityReference:reference,explicitSubjects:subject?[subject]:[],subjectRef:subject,subjectSource:subject?'explicit':'none',coreferenceCandidates:[],coreferenceSourceIndex:null,
      evaluatorRef:evalFrame&&evalFrame.evaluatorRef||null,targetRef:evalFrame&&evalFrame.targetRef||null,targetSource:evalFrame&&evalFrame.targetRef?'surface':'none',facetRef:null,relationRef:evalFrame&&evalFrame.relation||null,evaluation:evalFrame,
      semanticFrame:evalFrame?'evaluation':null,
      predicateClass:inferPredicateClass(s,dims),predicate:stripSurfaceOperators(s),predicateHead:(predicateHead(s)||{}).term||null,objectRef:null,
      privateState:!evalFrame&&hasPrivateState(s),overtAction:hasAny(s,ONTOLOGY.overtAction)||actionMentions(s).some(function(a){return a.verb==='約';}),actorBoundFutureEvent:false,
      willingness:/願不願意|是否願意|願意|不願意|同不同意|是否同意/.test(s)||jyDecisionFrames(s).rows.some(function(r){return /^(intimacy|partner|invitation|personal)$/.test(r.kind);}),
      explicitSexualAct:/做愛|愛愛|性交|性行為|性愛|上床/.test(s),recurrenceCue:(s.match(/再次|重新|還(?=(?:會|能|有|可以|可能|要|想))|再(?!是)|又/)||[])[0]||null,
      lexicalInterpretation:lexical,
      languageNotes:suspectedTimingTypo(s)?[{type:'suspected_timing_typo',surface:(s.match(/還(?:是|時)才(?:會|能|可以|可|有)/)||[])[0],candidate:'何時才',status:'provisional_unconfirmed',originalRetained:true}]:[],
      recurrenceContext:(/(?:還(?=(?:會|能|有|可以|可能|要|想))|再次|重新|再(?!是)|又)/.test(s))?{surfaceCue:(s.match(/再次|重新|還(?=(?:會|能|有|可以|可能|要|想))|再(?!是)|又/)||[])[0]||'',suggestedPremise:'可能延續或重現先前同類事件／機會',status:'linguistic_presupposition_unverified',priorOccurrenceVerified:false,instruction:'記錄原句暗示即可；除非使用者另行確認，不可當成先前事件已發生。'}:null,
      comparisonFrame:/(?:超過|高於|大於|多於|低於|小於|少於|等於|相同於|一樣多|持平)/.test(s),
      actionSequence:actionMentions(s).map(function(a){return a.verb;}),participants:participantRoles(s,subject),measurementGoal:parseMeasurementGoal(s),measurementGoals:parseMeasurementGoals(s),
      openChoiceSet:/選(?:擇)?哪(?:一個|個|種)?|挑(?:選)?哪(?:一個|個|種)?/.test(s)?{status:'unspecified',object:(s.match(/(?:商品|產品|方案|職缺|學校|房子|平台|品項|供應商|服務)/)||[])[0]||null,selectionAction:actionMentions(s).map(function(a){return a.verb;})}:null,
      hidden:/暗|秘密|隱|沒說|未公開|真心|內心|心裡/.test(s)||(!evalFrame&&hasPrivateState(s)),
      confirmedOccurrence:ill.type!=='question'||/(?:已經|已|確定|顯示|確認)(?:[^，,。？?；;]{0,10})(?:中獎|錄取|成交|付款|入帳|到貨|出貨|簽約|發生|成立)|(?:我|他|她|對方)?(?:中了|錄取了|成交了|付款了|入帳了|到了|出貨了|簽約了)/.test(s),
      futureAction:false,
      occurrenceQuery:false,measurement:null,role:ill.type==='question'?'outcome':'context'
    };
    if(frame.measurementGoal&&frame.measurementGoal.cadence){frame.temporal.continuity=true;frame.temporal.continuityBasis='explicit-measurement-cadence';}
    frame.conditions=(s.match(/(?:如果|若|假如|只要|除非|直到|必須|一旦)[^，,。？?；;！!]+/g)||[]).map(function(x){return x.trim();});
    frame.negations=(s.replace(/會不會|有沒有|能不能|可不可以|是不是|要不要/g,'').match(/不會|不能|沒有|未曾|尚未|不要|不再|不是|不成立|拒絕/g)||[]);
    frame.objectRef=extractObjectRef(s,subject);
    if(frame.reportedSpeech){
      frame.predicateClass='reported_speech';frame.predicateHead=frame.reportedSpeech.verb;frame.objectRef=frame.reportedSpeech.content||null;
      frame.privateState=false;frame.overtAction=false;frame.hidden=false;frame.role='context';
    }
    if(frame.isQuestion){
      if(frame.causalHypothesis)frame.role='causal_hypothesis';
      else if(frame.enumerationRequest)frame.role='enumeration';
      else if(dims.indexOf('reason')>=0)frame.role='reason';
      else if(dims.indexOf('advice')>=0)frame.role='action_advice';
      else if(dims.indexOf('timing')>=0)frame.role='timing';
      else if(dims.indexOf('identity')>=0||dims.indexOf('profile')>=0||dims.indexOf('age')>=0)frame.role='profile';
      else if(frame.willingness&&frame.overtAction)frame.role='willingness_for_event';
      else if(evalFrame)frame.role='evaluation';
      else if(frame.privateState)frame.role='hidden_state';
      else if(frame.overtAction)frame.role='future_or_event_action';
    }
    if(dims.indexOf('amount')>=0)frame.measurement='amount';
    else if(dims.indexOf('count')>=0)frame.measurement='count';
    else if(dims.indexOf('quantity')>=0)frame.measurement='quantity';
    else if(dims.indexOf('probability')>=0)frame.measurement='probability';
    else if(dims.indexOf('age')>=0)frame.measurement='age';
    else if(dims.indexOf('timing')>=0)frame.measurement='timing';
    frame.requestedPrecision=frame.measurement?'exact_or_value':((dims.indexOf('identity')>=0)?'exact_identity':((dims.indexOf('profile')>=0)?'qualitative_profile':'symbolic'));
    frame.epistemicScope=frame.privateState?'private_unobserved':(frame.temporal.future?'future_unobserved':'observable_or_present');
    var eventModal=/(?:會|能|可以|可能|可望|有機會|可不可以|能不能|會不會)/.test(s);
    frame.occurrenceQuery=frame.isQuestion&&(frame.yesNo||(eventModal && frame.predicateClass!=='private_state'));
    // futureAction is actor-bound behaviour, not every future event/measurement.
    frame.futureAction=frame.isQuestion&&frame.temporal.future && (frame.overtAction||frame.predicateClass==='event_action');
    frame.actorBoundFutureEvent=frame.futureAction&&!!frame.subjectRef&&frame.actionSequence.length>0;
    return frame;
  }

  function pronounAtStart(text){var m=String(text||'').match(/^(他|她|對方|這個人|那個人|該名女性|該名男性|該女性|該男性|該對象|這位女性|那位女性)/);return m?m[1]:null;}
  function isPluralCollective(ref){return /(?:[兩二三四五六七八九十幾多][位個名]|多位|數位|一群|們|雙方|兩人|二人)/.test(String(ref||''));}
  function actorCandidatesFromFrame(frame){
    if(!frame)return [];
    if(frame.entityReference&&frame.entityReference.introduced.length)return frame.entityReference.introduced.map(function(x){return x.entity;});
    if(frame.subjectSource==='coreference')return [frame.subjectRef];
    var pool=[];
    var ref=String(frame.subjectRef||'').trim();
    if(ref){
      var parts=ref.split(/(?:與|和|跟|及|、)/).map(function(x){return x.trim();}).filter(Boolean);
      if(parts.length>1)pool=pool.concat(parts); else if(!/^(?:我|我們|你|你們)$/.test(ref))pool.push(ref);
    }
    (frame.entities||[]).forEach(function(e){if(!/^(?:我|我們|你|你們|他|她|他們|她們)$/.test(e))pool.push(e);});
    return unique(pool).filter(function(e){return !pool.some(function(v){return v!==e&&v.length>e.length&&v.indexOf(e)>=0;});});
  }
  function resolvePronounFromContext(pron, priorFrames){
    for(var k=priorFrames.length-1;k>=0;k--){
      var pf=priorFrames[k], base=actorCandidatesFromFrame(pf);
      if(!base.length)continue;
      // A singular pronoun cannot uniquely resolve a quantified/plural collective whose members were not individually named.
      if(base.length===1 && isPluralCollective(base[0]))return {status:'ambiguous',candidates:[base[0]],sourceIndex:k,reason:'plural_collective'};
      var gendered=base;
      if(pron==='她'||/女性$/.test(pron)){
        var knownFemale=base.filter(function(e){return /(?:女|妻|老婆|媽媽|母|姊|姐|妹|閨蜜|阿姨|姑|婆)/.test(e);});
        var knownMale=base.filter(function(e){return /(?:男|夫|老公|爸爸|父|哥|弟|叔|伯|舅)/.test(e);});
        var unknown=base.filter(function(e){return knownFemale.indexOf(e)<0&&knownMale.indexOf(e)<0;});
        gendered=knownFemale.length?knownFemale:unknown;
      } else if(pron==='他'||/男性$/.test(pron)){
        var km=base.filter(function(e){return /(?:男|夫|老公|爸爸|父|哥|弟|叔|伯|舅)/.test(e);});
        var kf=base.filter(function(e){return /(?:女|妻|老婆|媽媽|母|姊|姐|妹|閨蜜|阿姨|姑|婆)/.test(e);});
        var un=base.filter(function(e){return km.indexOf(e)<0&&kf.indexOf(e)<0;});
        gendered=km.length?km:un;
      }
      gendered=unique(gendered);
      if(gendered.length===1)return {status:'resolved',value:gendered[0],candidates:gendered,sourceIndex:k};
      if(gendered.length>1)return {status:'ambiguous',candidates:gendered,sourceIndex:k,reason:'multiple_candidates'};
      if(base.length===1)return {status:'resolved',value:base[0],candidates:base,sourceIndex:k};
      return {status:'ambiguous',candidates:base,sourceIndex:k,reason:'multiple_candidates'};
    }
    return {status:'unresolved',candidates:[],sourceIndex:null,reason:'no_antecedent'};
  }

  var decision=classifyDecisionQuestion(q), options=[];
  var labels=Array.from(q.matchAll(/(?:^|[\s，,；;、])([A-Z])\s*[:：]\s*([^\n，,；;]+?)(?=[\n，,；;]|(?:\s+[A-Z]\s*[:：])|$)/gi));
  if(labels.length>=2)options=labels.map(function(m){return clean(m[2].replace(/[？?].*$/,'').replace(/(?:哪個|哪一個|何者|要選哪|該選哪).*$/,''));});
  if(!options.length){var bare=q.match(/(?:^|[^A-Za-z])((?:[A-Z]\s*、\s*){2,}[A-Z])(?:$|[^A-Za-z])/i);if(bare)options=bare[1].split(/\s*、\s*/).map(function(x){return x.toUpperCase();});}
  if(decision.kind==='binary')options=[decision.left,decision.right];
  if(decision.kind==='multiple'&&Array.isArray(decision.options)&&decision.options.length>=3&&options.length<3)options=decision.options.slice();
  if(decision.kind==='multiple'&&options.length<3){
    var surface=q.replace(/^(?:我)?(?:該|應該|應不應該|要)(?:選擇|選)?/,'').replace(/^.*?(?:選項(?:是|有)?|方案(?:是|有)?)\s*[:：]/,'').replace(/^(?:我)?(?:有|的)?(?:選項|方案)(?:是|有|為)?\s*/,'').replace(/(?:我)?(?:應該|應|該)?(?:選擇|選|要選|要)(?=[^，,；;]*還是)/,'').replace(/(?:哪個|哪一個|何者|三選一|四選一|五選一|六選一|比較適合|比較好|較適合).*$/,'');
    options=surface.split(/、|還是|或是|或者|[，,；;\n]/).map(clean).filter(Boolean);
    if(options.some(function(s){return s.length>60;})||options.length<3)options=[];
  }
  options=unique(options);

  // Discourse segmentation keeps punctuation metadata so an embedded/reported question can be distinguished from a top-level user question.
  var units=splitDiscourseUnits(q), parts=units.map(function(u){return u.text;});
  var frames=units.map(parseClause), links=[], dependencies=[];

  // Attach example fragments to the nearest preceding content unit. Examples enrich a proposition; they never become question branches on their own.
  for(var exi=0;exi<frames.length;exi++)if(frames[exi].isExample){
    for(var exj=exi-1;exj>=0;exj--)if(!frames[exj].isExample){frames[exi].exampleRef=frames[exj].id;links.push({from:exj,to:exi,type:'example_of',dependency:false});break;}
  }

  // Entity–relation–facet resolution. This is deliberately domain-independent: a later compact property
  // such as「交期穩定嗎」「租金合理嗎」「薪資好嗎」is attached as a facet of the previously evaluated target.
  for(var fi=0;fi<frames.length;fi++){
    var ff=frames[fi];
    if(ff.evaluation&&ff.evaluation.evaluatorRef&&!ff.evaluatorRef)ff.evaluatorRef=ff.evaluation.evaluatorRef;
    if(fi===0)continue;
    var fp=frames[fi-1];
    if(ff.semanticFrame==='evaluation'){
      if(!ff.targetRef && fp.targetRef){ff.targetRef=fp.targetRef;ff.targetSource='inherited_target';}
      else if(ff.targetRef && fp.targetRef && ff.targetRef!==fp.targetRef && !isExplicitEntitySurface(ff.targetRef) && !PERSONISH.test(ff.targetRef) && ff.targetRef.length<=10 && !FACET_STOP.test(ff.targetRef)){
        ff.facetRef=ff.targetRef;ff.targetRef=fp.targetRef;ff.targetSource='facet_inheritance';
        links.push({from:fi-1,to:fi,type:'same_target_facet_bundle',dependency:false,actorBinding:'same_target',targetRef:ff.targetRef,facetRef:ff.facetRef,fromRole:fp.role,toRole:ff.role});
      } else if(ff.targetRef===fp.targetRef && ff.evaluation && fp.evaluation){
        links.push({from:fi-1,to:fi,type:'same_target_evaluation_bundle',dependency:false,actorBinding:'same_target',targetRef:ff.targetRef,fromRole:fp.role,toRole:ff.role});
      }
    }
  }

  // Discourse/entity/proposition coreference. Entity anaphora and proposition anaphora are different graphs.
  function latestContentFrame(before){for(var k=before.length-1;k>=0;k--)if(!before[k].isExample)return before[k];return null;}
  function latestActorFrame(before){for(var k=before.length-1;k>=0;k--){var f=before[k];if(f.subjectRef&&!/^(?:我|我們|你|你們)$/.test(f.subjectRef))return f;}return null;}
  for(var i=0;i<frames.length;i++){
    var cur=frames[i], prior=frames.slice(0,i), prev=latestContentFrame(prior);
    if(cur.isExample)continue;
    if(cur.propositionPronoun){
      var ant=latestContentFrame(prior);
      if(ant){cur.propositionRef=ant.id;links.push({from:ant.index,to:i,type:'proposition_coreference',dependency:false,fromRole:ant.role,toRole:cur.role});}
    }
    var pron=pronounAtStart(cur.text);
    if(!pron&&cur.propositionPronoun){var causal=cur.text.match(/(?:因為|由於)(他|她|對方|這個人|那個人)/);pron=causal?causal[1]:null;}
    if(pron&&prior.length){
      var coref=resolvePronounFromContext(pron,prior);
      if(coref.status==='resolved'){
        cur.subjectRef=coref.value;cur.subjectSource='coreference';cur.coreferenceCandidates=coref.candidates.slice();cur.coreferenceSourceIndex=coref.sourceIndex;
      } else if(coref.status==='ambiguous'){
        cur.subjectRef=pron;cur.subjectSource='surface_pronoun_ambiguous_context';cur.coreferenceCandidates=coref.candidates.slice();cur.coreferenceSourceIndex=coref.sourceIndex;
      } else {
        // A pronoun may be deictic to a person known to the user but not named in the current text.
        cur.subjectRef=pron;cur.subjectSource='surface_pronoun_external';cur.coreferenceCandidates=[];
      }
    }
    // Subjectless continuation inherits the most recent salient actor, but this is discourse continuity, not logical dependency.
    if(cur.isQuestion&&!cur.subjectRef&&cur.subjectSource!=='ambiguous_coreference'&&cur.subjectSource!=='unresolved_coreference'&&(cur.discourse.continuation||cur.temporal.future||cur.propositionRef)){
      var af=latestActorFrame(prior);
      if(af){cur.subjectRef=af.subjectRef;cur.subjectSource='inherited_discourse_actor';links.push({from:af.index,to:i,type:'actor_coreference',dependency:false,actorBinding:'inherit_previous'});}
    }
    if(!cur.targetRef&&prev&&prev.targetRef&&(cur.discourse.continuation||cur.discourse.conditional||cur.role==='reason'||cur.role==='action_advice'||cur.role==='timing'||cur.role==='evaluation')){
      cur.targetRef=prev.targetRef;cur.targetSource='inherited_target';
    }
    var timingOfExplicitAction=cur.role==='timing'&&cur.futureAction&&cur.actionSequence&&cur.actionSequence.length>0;
    cur.actorBoundFutureEvent=!!(cur.isQuestion&&cur.temporal&&cur.temporal.future&&cur.subjectRef&&(!cur.privateState||cur.willingness)&&(!cur.measurement||(timingOfExplicitAction&&cur.measurement==='timing'))&&!cur.comparisonFrame&&cur.futureAction&&cur.actionSequence&&cur.actionSequence.length>0&&(['reason','action_advice','profile','causal_hypothesis'].indexOf(cur.role)<0)&&(cur.role!=='timing'||timingOfExplicitAction));
    if(cur.actorBoundFutureEvent&&cur.role==='outcome')cur.role='future_or_event_action';
    if(!prev)continue;
    var sameActor=!!cur.subjectRef&&!!prev.subjectRef&&cur.subjectRef===prev.subjectRef;
    var sameTarget=!!cur.targetRef&&!!prev.targetRef&&cur.targetRef===prev.targetRef;
    var inheritedActorForRelation=cur.subjectSource==='inherited_discourse_actor'||cur.subjectSource==='coreference';
    // A person's attitude toward the asker followed by that same person's stated
    // relational action is one cross-domain path (e.g. coworker → likes me → confess).
    // Domain tags are coarse; do not let「work」versus「relationship」erase this bridge.
    var relationalStateBridge=prev.privateState&&cur.futureAction&&inheritedActorForRelation&&
      cur.domains.indexOf('relationship')>=0&&/^(?:我|我們|你|你們)$/.test(String(prev.objectRef||''));
    var disjointDomains=cur.domains.length&&prev.domains.length&&cur.domains.every(function(d){return prev.domains.indexOf(d)<0;})&&!relationalStateBridge;

    // Same-target facet/evaluation bundles are one evaluative question, not a conditional dependency.
    if(cur.isQuestion&&prev.isQuestion&&cur.semanticFrame==='evaluation'&&prev.semanticFrame==='evaluation'&&sameTarget){
      if(!links.some(function(e){return e.from===prev.index&&e.to===i&&/^same_target_/.test(e.type);}))links.push({from:prev.index,to:i,type:'same_target_evaluation_bundle',dependency:false,actorBinding:'same_target',targetRef:cur.targetRef,fromRole:prev.role,toRole:cur.role});
      continue;
    }
    // Open why/how/timing follow-ups attach to the prior event. A yes/no causal hypothesis is its own proposition and is not merged with the next unrelated question.
    if(cur.isQuestion&&!cur.causalHypothesis&&['reason','action_advice','timing'].indexOf(cur.role)>=0&&!disjointDomains){
      links.push({from:prev.index,to:i,type:'event_to_'+cur.role,dependency:false,actorBinding:sameActor?'same_actor':'event_context',fromRole:prev.role,toRole:cur.role});
      continue;
    }
    // Explicit conditionals are genuine logical dependencies.
    if(cur.isQuestion&&cur.discourse.conditional&&prev.isQuestion){
      dependencies.push({from:prev.index,to:i,type:'explicit_condition',dependency:true,actorBinding:sameActor?'same_actor':'event_context',fromRole:prev.role,toRole:cur.role});
      continue;
    }
    // Hidden-state -> later action is a dependency only when the later clause inherits a missing participant/object
    // from the first proposition. If the later action supplies its own explicit object (e.g. fantasy -> agree to 3P), they are separate questions.
    if(cur.isQuestion&&prev.isQuestion&&prev.privateState&&prev.role==='hidden_state'&&(cur.futureAction||cur.actorBoundFutureEvent)&&sameActor&&!disjointDomains){
      if(!cur.objectRef&&prev.objectRef){cur.objectRef=prev.objectRef;cur.objectSource='inherited_discourse_object';}
      var sameObject=!!cur.objectRef&&!!prev.objectRef&&cur.objectRef===prev.objectRef;
      var existentialActor=/^(?:unknown_person|女生|女性|男生|男性|異性|女同事|男同事|女性同事|男性同事|異性同事)$/.test(String(prev.subjectRef||''));
      // A genuinely inherited/coreferential actor is itself a semantic bridge:
      //「她喜歡我嗎？之後會坦白心意嗎？」still concerns the same person's
      // state-to-action path even though the later verb has a different object.
      if((sameObject||existentialActor||relationalStateBridge)&&!cur.causalHypothesis){
        dependencies.push({from:prev.index,to:i,type:'hidden_state_to_future_action_same_actor',dependency:true,actorBinding:'same_actor',objectRef:cur.objectRef||prev.objectRef||null,fromRole:prev.role,toRole:cur.role});
      } else {
        links.push({from:prev.index,to:i,type:'same_actor_followup',dependency:false,actorBinding:'same_actor',fromRole:prev.role,toRole:cur.role});
      }
    } else if(cur.isQuestion&&prev.isQuestion&&(cur.discourse.continuation||sameActor)&&!disjointDomains){
      links.push({from:prev.index,to:i,type:'discourse_continuation',dependency:false,actorBinding:sameActor?'same_actor':'inherit_previous',fromRole:prev.role,toRole:cur.role});
    }
  }

  // Operator follow-ups (reason/advice/timing) attach to the nearest compatible prior event, not merely the immediately previous clause.
  // This keeps chains such as「會成功嗎？何時？有什麼阻礙？」as one event graph while still respecting explicit domain switches.
  frames.forEach(function(cur,i){
    if(i===0||['reason','action_advice','timing'].indexOf(cur.role)<0)return;
    if(links.some(function(e){return e.to===i&&/^event_to_/.test(e.type);}))return;
    for(var j=i-1;j>=0;j--){
      var prev=frames[j];
      var anchor=!!(prev.occurrenceQuery||prev.futureAction||prev.privateState||prev.role==='outcome'||prev.role==='future_or_event_action'||prev.role==='hidden_state');
      if(!anchor)continue;
      var incompatible=cur.domains.length&&prev.domains.length&&cur.domains.every(function(d){return prev.domains.indexOf(d)<0;});
      if(incompatible)continue;
      links.push({from:j,to:i,type:'event_to_'+cur.role,dependency:false,actorBinding:cur.subjectRef&&prev.subjectRef&&cur.subjectRef===prev.subjectRef?'same_actor':'event_context',fromRole:prev.role,toRole:cur.role});
      break;
    }
  });

  // A single clause can contain occurrence + measure, e.g.「會中多少」. Represent the dependency explicitly.
  frames.forEach(function(f,i){
    if(f.measurement && !f.confirmedOccurrence && /(會|能|可以|可能|有機會|中|拿|領|得|收|賺|入帳|獲得)/.test(f.text)){
      dependencies.push({from:i,to:i,type:'occurrence_to_measurement_same_clause',dependency:true,actorBinding:f.subjectRef?'same_actor':'event',fromRole:'outcome',toRole:f.measurement});
    }
  });

  var queryIndices=frames.map(function(f,i){return f.isQuestion?i:null;}).filter(function(i){return i!==null;});
  // Question grouping uses only semantic-unifying links/dependencies. Mere actor continuity does not merge independent predicates.
  var parent=frames.map(function(_,i){return i;});
  function find(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x];}return x;}
  function union(a,b){a=find(a);b=find(b);if(a!==b)parent[b]=a;}
  links.concat(dependencies).forEach(function(e){
    if(e.from===e.to)return;
    var merge=!!e.dependency||/^(?:same_target_facet_bundle|same_target_evaluation_bundle|event_to_reason|event_to_action_advice|event_to_timing|diagnostic_bundle)$/.test(e.type);
    if(merge&&frames[e.from]&&frames[e.to]&&frames[e.from].isQuestion&&frames[e.to].isQuestion)union(e.from,e.to);
  });
  var components=unique(queryIndices.map(function(i){return find(i);}));

  var globalScope=scope(parts[0]||q), groups=[];
  function contextFor(indices){
    var first=Math.min.apply(Math,indices), refs=[];
    frames.forEach(function(f){if(f.index<first&&(f.illocution==='context'||f.isExample))refs.push(f.id);});
    indices.forEach(function(i){var f=frames[i];if(f.propositionRef&&refs.indexOf(f.propositionRef)<0)refs.push(f.propositionRef);});
    return unique(refs);
  }
  function groupFromFrames(indices){
    var texts=indices.map(function(i){return frames[i].text;}), entities=unique(indices.map(function(i){return frames[i].targetRef||frames[i].subjectRef;}).filter(Boolean));
    return {id:'SUBJECT_'+(groups.length+1),question:texts.join('；'),entity:entities.join('、'),scope:unique(indices.map(function(i){return frames[i].scope;}).filter(Boolean)).join('、')||globalScope,scopeInherited:!indices.some(function(i){return !!frames[i].scope;})&&!!globalScope,clauseIndices:indices,contextRefs:contextFor(indices)};
  }
  if(!options.length&&queryIndices.length){
    components.forEach(function(root){var idxs=queryIndices.filter(function(i){return find(i)===root;});if(idxs.length)groups.push(groupFromFrames(idxs));});
  }
  // If no explicit interrogative unit exists, treat the final non-example proposition as the user's open question rather than inventing branches.
  if(!options.length&&!groups.length&&frames.length){var fallback=frames.map(function(f,i){return !f.isExample?i:null;}).filter(function(i){return i!==null;});if(fallback.length)groups.push(groupFromFrames([fallback[fallback.length-1]]));}
  var coordinatedActors=extractCoordinatedActors(q);
  // Actor identity comes from grammatical/topic subjects, not every entity mention (objects such as「我」must not become branches).
  var namedActors=unique(coordinatedActors.concat(frames.filter(function(f){return f.isQuestion;}).map(function(f){return f.subjectRef;}).filter(Boolean)));
  if(groups.length===1&&coordinatedActors.length>=2){
    groups=coordinatedActors.map(function(actor,i){return {id:'SUBJECT_'+(i+1),question:actor+'：'+q,entity:actor,scope:globalScope,scopeInherited:false,clauseIndices:frames.map(function(_,k){return k;})};});
  }

  var ambiguities=[];
  frames.forEach(function(f){(f.languageNotes||[]).forEach(function(n){ambiguities.push(Object.assign({clause:f.index,text:f.text},n));});if(f.measurementGoal&&f.measurementGoal.ambiguity)ambiguities.push(Object.assign({clause:f.index,text:f.text},f.measurementGoal.ambiguity));});
  frames.forEach(function(f){if(f.subjectSource==='surface_pronoun_ambiguous_context')ambiguities.push({clause:f.index,type:f.subjectSource,candidates:(f.coreferenceCandidates||[]).slice(),text:f.text});});
  frames.forEach(function(f){if(f.lexicalInterpretation)ambiguities.push({clause:f.index,type:f.lexicalInterpretation.ambiguityStatus==='ambiguous_unresolved'?'contextual_lexical_ambiguity':(f.lexicalInterpretation.surface==='公司體檢'?'contextual_lexical_interpretation':'lexical_polysemy'),surface:f.lexicalInterpretation.surface,candidates:f.lexicalInterpretation.candidates,selectedInterpretation:f.lexicalInterpretation.selectedInterpretation,selectionBasis:f.lexicalInterpretation.selectionBasis,ambiguityStatus:f.lexicalInterpretation.ambiguityStatus,userConfirmed:false,text:f.text});});
  var notes=[],criticalIssues=[];
  if(ambiguities.some(function(a){return a&&a.type==='entity_coreference';}))notes.push('有代名詞尚未唯一對應；語義圖保留候選，不把它硬綁成某個人物。');
  if(decision.kind==='multiple'&&!options.length)notes.push('比較題已辨識為多方案決策，但原文沒有提供可綁定的完整方案；保留缺失槽位，不自行造出選項。');
  if(decision.kind==='incomplete')notes.push('比較題只辨識到部分方案；不自行補造缺少的選項。');
  var mode=options.length>2?'multi_option':options.length===2?'binary':groups.length>1?'multi_question':'single';
  // 一句話並列兩三件事（感情跟工作、手術還有自己的工作）：沒有問號隔開也各開一組，塔羅與雷諾曼共用。
  var split=mode==='single'?jyTopicBranches(q):[];if(mode==='single'&&!split.length)split=jyMatterBranches(q);
  if(split.length){groups=split;mode='multi_question';}
  // 「他還愛我嗎？我們會復合嗎？」：分開看時每一組要叫得出是哪一問，只寫「他」「我們」看不出在答什麼
  if(mode==='multi_question')groups.forEach(function(g){if(/^(?:他|她|它|牠|我|你|您|我們|你們|他們|她們|對方|這|那|這個|那個)?$/.test(String(g.entity||'').trim())){var t=String(g.question||'').replace(/^[^：]{1,8}：/,'').replace(/[？?！!。，,\s]+$/,'');if(t){g.who=String(g.entity||'').trim();g.entity=t.length>12?t.slice(0,12)+'…':t;}}});
  var firstOptionAt=options.length?q.indexOf(options[0]):-1,choiceScope=decision.scope|| (firstOptionAt>=0?scope(q.slice(0,firstOptionAt)):'');
  var branches=options.length?options.map(function(s,i){return {id:'OPTION_'+(i+1),question:s,entity:s,scope:scope(s)||choiceScope,scopeInherited:!scope(s)&&!!choiceScope};}):groups;

  var allDims=unique(frames.reduce(function(acc,f){return acc.concat(f.dimensions);},[]));
  var allDomains=unique(frames.reduce(function(acc,f){return acc.concat(f.domains);},[]));
  var daily=/(?:每日|日常)(?:提醒|指引|訊息|信息|主題|運勢)|(?:今天|今日)(?:的)?(?:整體)?(?:運勢|提醒|指引|訊息|信息|主題|牌訊|牌卡)|(?:今天|今日).*(?:該注意什麼|需要注意什麼|有什麼提醒|有何提醒)/.test(q) && !frames.some(function(f){return f.yesNo||f.measurement||f.privateState||f.overtAction;});
  var monthly=/(?:每個月|每月|各月份|逐月|(?:十二|12)個月).*(?:運勢|趨勢|走向|主題|提醒|工作|感情|財運|牌)/.test(q);
  var hiddenState=frames.some(function(f){return f.isQuestion&&f.privateState&&f.hidden;});
  var futureAction=frames.some(function(f){return f.isQuestion&&f.futureAction;});
  var futureActorEvent=frames.some(function(f){return f.isQuestion&&(f.futureAction||f.actorBoundFutureEvent);});
  var dependent=dependencies.length>0;
  var unresolved=[];
  frames.forEach(function(f){
    if(!f.isQuestion)return;
    if(!f.predicate && !f.dimensions.length)unresolved.push({clause:f.index,reason:'predicate_unresolved'});
    if(f.semanticFrame==='evaluation'&&!f.targetRef)unresolved.push({clause:f.index,reason:'evaluation_target_unresolved'});
  });
  var unresolvedEval=unresolved.filter(function(u){return u.reason==='evaluation_target_unresolved';});
  if(unresolvedEval.length)notes.push('評估題的對象未唯一定位；語義圖保留未解析節點，不自行捏造對象。');
  // Missing required arguments are structural incompleteness, not an arbitrary policy cap.
  // Keep the parsed graph, but do not claim an executable multi-option plan when no options were supplied.
  var missingDecisionOptions=decision.kind==='multiple'&&!options.length;
  if(missingDecisionOptions)criticalIssues.push({reason:'decision_options_missing',required:'three_or_more_explicit_options'});
  var incompleteDecision=decision.kind==='incomplete';
  if(incompleteDecision)criticalIssues.push({code:'INCOMPLETE_DECISION_OPTIONS',reason:'decision_option_missing',required:'complete_comparison_options'});
  var parseReady=queryIndices.length>0||options.length>0||frames.length>0;
  var ready=parseReady&&!missingDecisionOptions&&!incompleteDecision;
  var coverageStatus=missingDecisionOptions||incompleteDecision?'incomplete':(ambiguities.length?'ambiguous':(unresolved.length?'partial':'resolved'));
  var contract={version:'4.4.0',policy:'typed_graph_with_required_slot_validation',parseReady:parseReady,ready:ready,criticalIssues:criticalIssues,warnings:unresolved.slice(),branchCount:groups.length||options.length};
  var entityNodeMap={},entityNodes=[],relationEdges=[];
  function ensureNode(kind,label){if(!label)return null;var key=kind+':'+label;if(entityNodeMap[key])return entityNodeMap[key];var node={id:'N'+(entityNodes.length+1),kind:kind,label:label};entityNodeMap[key]=node;entityNodes.push(node);return node;}
  frames.forEach(function(f){
    var clauseNode=ensureNode('clause',f.id), evaluatorNode=ensureNode('evaluator',f.evaluatorRef), targetNode=ensureNode('entity',f.targetRef), facetNode=ensureNode('facet',f.facetRef);
    if(evaluatorNode)relationEdges.push({from:evaluatorNode.id,to:clauseNode.id,type:'evaluator_of'});
    if(targetNode)relationEdges.push({from:clauseNode.id,to:targetNode.id,type:'targets'});
    if(facetNode&&targetNode)relationEdges.push({from:facetNode.id,to:targetNode.id,type:'facet_of'});
    if(f.relationRef&&targetNode)relationEdges.push({from:clauseNode.id,to:targetNode.id,type:'relation',label:f.relationRef});
  });

  var semantic={
    version:'4.4.0',status:coverageStatus,
    clauses:frames,
    graph:{nodes:frames.map(function(f){return {id:f.id,unitId:f.unitId,illocution:f.illocution,role:f.role,semanticFrame:f.semanticFrame,subjectRef:f.subjectRef,subjectSource:f.subjectSource,objectRef:f.objectRef,propositionRef:f.propositionRef,exampleRef:f.exampleRef,reportedSpeech:f.reportedSpeech,evaluatorRef:f.evaluatorRef,targetRef:f.targetRef,targetSource:f.targetSource,facetRef:f.facetRef,relationRef:f.relationRef,evaluation:f.evaluation,predicateClass:f.predicateClass,predicateHead:f.predicateHead,dimensions:f.dimensions,domains:f.domains,temporal:f.temporal,actorBoundFutureEvent:!!f.actorBoundFutureEvent,measurement:f.measurement,requestedPrecision:f.requestedPrecision,epistemicScope:f.epistemicScope};}),edges:links.concat(dependencies),discourseLinks:links,dependencies:dependencies,entityNodes:entityNodes,relationEdges:relationEdges},
    topology:{clauseCount:frames.length,questionCount:queryIndices.length,contextCount:frames.filter(function(f){return f.illocution==='context';}).length,exampleCount:frames.filter(function(f){return f.isExample;}).length,componentCount:components.length,dependent:dependent,maxDependencyDepth:(function(){var depth=1;for(var k=0;k<frames.length;k++){var d=1,cur=k,seen={};while(true){var e=dependencies.find(function(x){return x.to===cur&&x.from!==x.to&&!seen[x.from+'>'+x.to];});if(!e)break;seen[e.from+'>'+e.to]=1;d++;cur=e.from;}if(d>depth)depth=d;}return depth;})(),dimensions:allDims,domains:allDomains,targets:unique(frames.map(function(f){return f.targetRef;}).filter(Boolean)),facets:unique(frames.map(function(f){return f.facetRef;}).filter(Boolean)),relations:unique(frames.map(function(f){return f.relationRef;}).filter(Boolean)),longTerm:frames.some(function(f){return !!(f.temporal&&f.temporal.horizon==='long_term');}),continuity:frames.some(function(f){return !!(f.temporal&&f.temporal.continuity);}),evaluation:frames.some(function(f){return f.semanticFrame==='evaluation';})},
    claims:{hiddenState:hiddenState,futureAction:futureAction,futureActorEvent:futureActorEvent},
    unresolved:unresolved,ambiguities:ambiguities,contract:contract
  };

  return {
    version:'4.4.0',originalQuestion:raw,normalizedQuestion:q,mode:mode,decisionKind:decision.kind,implicitChoice:!!decision.implicit,decisionScope:decision.scope||'',options:options,
    actors:namedActors,branches:branches,clauses:frames,dependencies:dependencies,discourseLinks:links,ready:ready,notes:notes,contract:contract,
    scope:globalScope,monthly:monthly,daily:daily,semantic:semantic
  };
}

// BEGIN SHARED QUESTION PROFILE
/* 題目輪廓：全站唯一的題意判斷。焦點層、牌義分類、跨方法推薦都讀這裡，不再各自寫正規式。
   由 scripts/build-question-profile.cjs 原樣嵌入各使用檔；tests/question-profile-sync-20261023.cjs 核對各嵌入版本逐字一致。 */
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
function jyQuestionProfile(question){
  var q=String(question||''),original=q;
  // 「手機一直蓋著放，是不是有鬼」說的是有事瞞著，不是撞到什麼。
  if(/有鬼/.test(q)&&/男友|女友|老公|老婆|先生|太太|另一半|他|她|對方|公司|帳|合夥|同事|主管|手機|訊息|合約|報價/.test(q)&&!/看到|看見|夢|房間|家裡|屋|廟|陰|拜|跟著我|晚上睡/.test(q))q=q.replace(/有鬼/g,'有事隱瞞');
  // The thing someone agrees to is the key. A private answer, a payment
  // promise and a decision made by an authority can share the same verb.
  var meaning=jyDecisionFrames(q), decisions=meaning.rows;
  var topical=jyDisambiguateDate(q)
    .replace(/(?:不)?(?:喜歡|喜欢|愛)的?(?=(?:這|那|新)?(?:個|間|份|家|種|款)?(?:部門|單位|公司|環境|科系|學校|班別|職務|主管職|城市|地方|房子|房型|顏色|款式|課|活動|東西|衣服|車))/g,'');
  function hasDecision(kind){return decisions.some(function(r){return r.kind===kind;});}
  // Resolve the object of preference before classifying a relationship. Keep
  // the original text for parsing dates, quotations and separate questions.
  var withoutWorkLikes=q.replace(/(?:喜歡|喜欢|愛上|热爱|熱愛)(?=(?:(?:我|他|她|你|我們|自己|現在|目前|這|那|新|原本|的|做|寫|提交|設計|這份|這個|這款|那份|這樣|一份|的這份|賣|推出|提出)){0,9}(?:提案|報告|工作|職位|職業|產品|商品|作品|專案|計畫|設計|表現|服務|履歷|論文|方案|生意|手鍊|創作|教學|文章|品牌|作法|做法|能力|表達方式|穿搭|想法|企劃|課程|商品照|做事方式|工作態度))/g,'')
    .replace(/在一起(?=工作|上班|共事|開會|做生意|合作|讀書)/g,'');
  var preferenceOnly=withoutWorkLikes!==q&&!/喜歡|喜欢|愛上|暗戀|感情|曖昧|戀愛|交往|復合|告白|結婚|婚姻|分手|桃花|好感|心意|愛我/.test(withoutWorkLikes);
  var PERSON=/客人|客戶|阿嬤|阿公|奶奶|爺爺|外婆|外公|長輩|親戚|我們|我倆|兩個人|合夥人|夥伴|搭檔|他|她|對方|某人|那個人|別人|有人|誰|(?:女|男)(?:孩|生|人|子|性|友|方|同事|朋友|網友)|妹子|帥哥|美女|小姐|先生|老公|老婆|老闆|老師|主管|上司|同事|朋友|網友|家人|前任|現任|客戶|爸|媽|父親|母親|兒子|女兒|孩子|小孩|妹妹|弟弟|哥哥|姊姊|姐姐|學長|學姊|學弟|學妹|室友|鄰居|伴侶|另一半|對象|曖昧對象/;
  var AFFECTION=/備胎|劈腿|外遇|小三|愛(?:上|我|你|他|她|情|人|慕)|單身|脫單|相親|約(?:我|她|他).{0,4}見面|戀|喜歡|暗戀|追(?:我|求|她|他)|交往|在一起|復合|告白|約會|曖昧|心動|動心|好感|桃花|婚|分手|正緣|姻緣|心意|真心/;
  var DOMAIN_RULES=[
    ['love',{test:function(x){return AFFECTION.test(x)||/感情|恋|伴侶|伴侣|男友|女友|老公|老婆|對象|对象|前任|肉體|肉体|上床|親密|亲密|對的人|真命天[子女]|命定的人|靈魂伴侶|另一半|婆媳|公婆|岳父|岳母/.test(x);}},/*舊清單保留為補充*/{test:function(){return false;}}],
    ['love_legacy',/感情|戀|恋|喜歡|喜欢|復合|复合|曖昧|暧昧|婚|對象|对象|伴侶|伴侣|桃花|交往|分手|前任|老公|老婆|男友|女友|正緣|正缘|在一起|告白|約會|约会|心意|真心|愛我|爱我|想我|聯絡我|联络我|回我|他對我|她對我|他跟我|她跟我|肉體|肉体|上床|親密|亲密/],
    ['business',/合夥|進(?:一批|一些|些)?貨|批貨|囤貨|副業|副业|賣場|卖场|網拍|网拍|生意|經營|经营|創業|创业|開店|开店|接案|工作室|品牌|客人|客戶|客户|訂單|订单|營收|营收|營業額|营业额|進貨|进货|庫存|库存|蝦皮|虾皮|電商|电商|攤|店/],
    ['career',/公務員|公職|國考|轉行|裁員|資遣|研究所|升學|考(?:上|試|研|證照|公職|大學)|工作|事業|事业|(?<![高技五])職(?!校|業(?:學校|類科))|职|轉職|转职|離職|离职|升遷|升迁|老闆|老板|主管|公司|部門|部门|上班|跳槽|績效|绩效|發展|发展|面試|面试|考試|考试|學業|学业|讀書|读书|同事|錄取|录取/],
    ['wealth',/獎金|奖金|紅利|分紅|加薪|調薪|津貼|補助|退稅|領多少|拿多少|開銷|超支|樂透|彩券|財|财|錢(?!包)|钱(?!包)|收入|薪|投資|投资|股|債|债|貸|贷|存款|買房|买房|買.{0,5}房子|賣.{0,5}房子|房貸|房價|買車|借|發票|发票|中獎|中奖/],
    ['health',/傷|住院|出院|開刀|復健|失眠|睡不著|頭痛|不舒服|疼|痛|健康|病|身體|身体|手術|手术|醫|医|檢查|检查|睡眠|焦慮|焦虑|憂鬱|忧郁|抑郁|好轉|好转|康復|康复|懷孕|怀孕|睡不好|睡不飽|備孕|懷上|生產|胎|生(?:兒子|女兒|小孩|孩子|男|女)|月經|過敏|減肥|體重/],
    ['move',/搬|出國|出国|移民|留學|留学|旅行|換地方|换地方|遷移|迁移/]
  ];
  // 生活詞庫。主題與面向共用同一份，新增說法只改這裡。既有清單判得出主題就不動，判不出才用詞庫計分。
  var LEX={
    family:/婆家|娘家|夫家|婆婆|公公|公婆|婆媳|岳父|岳母|丈人|丈母娘|大姑|小姑|大伯|小叔|妯娌|媳婦|女婿|老爸|老媽|我爸|我媽|爸爸|媽媽|爸媽|父母|父親|母親|奶奶|爺爺|阿嬤|阿公|外婆|外公|長輩|祖父|祖母|叔叔|伯父|舅舅|阿姨|姑姑|姑丈|小孩|(?<![男女])孩子|寶寶|兒子|女兒|孫子|孫女|哥哥|弟弟|姊姊|姐姐|妹妹|兄弟|姊妹|手足|親戚|家人|家裡|全家|我(?:哥|姊|姐|弟|妹)|原生家庭/,
    housing:/房子|房屋|房東|房客|租客|租屋|租房|租約|租的房|房租|套房|雅房|新家|老家|預售屋|中古屋|新成屋|透天|公寓|大樓|社區|看房|看屋|買房|賣房|交屋|裝潢|風水|搬|遷|換地方住|住處|住的地方|定居|外派|移居|移民|(?:間|棟|戶|這|那|的)(?:房子|房屋|店面|地皮|土地)|賣(?:掉)?.{0,4}(?:地|田)/,
    abroad:/出國|留學|打工度假|遊學|國外|異國/,
    job:/工作|(?<![高技五])職(?!校|業(?:學校|類科))|上班|下班|加班|打卡|輪班|大夜|小夜|夜班|日班|值班|排班|領班|組長|課長|經理|主任|主管|老闆|老板|上司|同事|同仁|部屬|位子|應徵|面試|履歷|求職|找工作|錄取|試用期|正職|約聘|派遣|實習|作業員|技術員|工程師|業務員|年資|升(?:不上|不了|得上|得了)|轉行|換跑道|裁員|資遣|辭退|解僱|開除|失業|待業|考績|升遷|升官|加薪|公司|公務員|工廠|廠區|產線|搶.{0,3}功|關廠|停工|無薪假|取代|軍公教|警察|消防|空服|網紅|youtuber|自媒體|人脈|往上爬/i,
    study:/理組|文組|自然組|社會組|高職|普高|綜高|職校|技職|私中|明星(?:高中|學校)|會考|五專|四技|二技|[讀念唸](?:個)?(?:理工|理科|文科|商科|工科|醫科|醫學|法律|設計|資工|資訊|會計|護理|餐飲|美術|音樂|體育|幼保|觀光|獸醫|心理|哲學|外文|日文系|英文系)|讀書|念書|唸書|考試|考(?:上|試|研|證|照|公|高|普|特|駕|執)|考了|重考|補考|證照|執照|學測|會考|統測|分科|指考|高中|國中|國小|大學|研究所|碩士|博士|學校|私校|公校|志願|選校|選系|科系|轉學|補習|成績|功課|學歷|畢業|論文|上榜|放榜|落榜|護理師|公務員考|國考|多益/,
    trade:/生意|合開|股東|退股|開公司|開.{0,5}店|頂讓|頂店|收店|關店|店租|滯銷|退貨|早餐店|飲料店|咖啡店|餐廳|小吃|夜市|擺攤|攤位|加盟|直播|網拍|網店|電商|蝦皮|賣場|商品|選品|上架|貨源|進貨|批貨|到貨|補貨|廠商|供應商|客戶|客人|客源|訂單|接單|這筆單|案子|接案|報價|殺價|成交|業績|營收|營業額|回本|獲利|毛利|淨利|庫存|出貨|副業|創業|合夥|合資|拆夥|入股|工作室|品牌|粉專|代購|團購|賣(?:水晶|衣服|吃的|手作|課程|東西|貨)/,
    money:/錢(?!包)|財|收入|薪|獎金|年終|分紅|存款|存不|積蓄|貸款|房貸|車貸|信貸|卡債|負債|債務|還款|欠(?!.{0,4}(?:道歉|解釋|交代|說法|人情|照顧|揍|罵))|賣得(?:掉|出)|(?:賣|買).{0,6}[0-9０-９一二兩三四五六七八九十百千]+(?:萬|千元|塊)|借錢|借款|借貸|借(?:我|他|她|了|出去)?.{0,3}(?:錢|萬|千)|投資|股票|股市|基金|ETF|當沖|期貨|外匯|虛擬貨幣|加密貨幣|比特幣|幣圈|黃金|保險|保單|理賠|賠償|補助|退稅|稅|遺產|繼承|樂透|彩券|刮刮樂|發票|中獎|套牢|停損|破產|理財|詐騙|透支|標會|跟會|花費|開銷/i,
    health:/健康|身體|生病|看病|看醫生|看診|就醫|住院|出院|開刀|手術|復健|康復|復原|健檢|體檢|檢查|報告|紅字|指數|血壓|血糖|血脂|糖尿|心臟|肝|腎|胃|腸|肺|甲狀腺|子宮|攝護腺|腫瘤|癌|化療|放療|標靶|中風|失智|骨折|受傷|(?<!心)疼|痛風|(?:胃|頭|腰|背|肚子|胸|腳|膝蓋|牙|喉嚨|肩膀?|關節).{0,2}痛|頭暈|暈眩|視力|失明|眼睛|耳鳴|戒菸|戒酒|過敏|感冒|發燒|咳嗽|失眠|睡不著|睡不好|睡眠|打呼|過勞|焦慮|憂鬱|恐慌|懷孕|受孕|不孕|流產|試管|人工受孕|植入|備孕|安胎|產檢|生產|月經|更年期|減肥|體重|吃藥|用藥|藥|症狀|(?<!毛)病/,
    legal:/官司|訴訟|法院|開庭|律師|提告|告他|告她|被告|原告|判決|判刑|和解|調解|監護權|撫養權|離婚協議|存證信函|罰單|申訴|檢舉|筆錄|車禍|詐騙|合約糾紛/,
    lostThing:/戒指|項鍊|手鍊|鑰匙|錢包|皮夾|手機|證件|護照|存摺|印章|文件|耳環|耳機|手錶|東西|鑽戒|卡片|行李|包包|平板|筆電|相機|眼鏡|雨傘/,
    pet:/貓|狗|毛孩|寵物|鸚鵡|鳥|兔子|倉鼠|烏龜/,
    grief:/過世|往生|離世|去世|走了好|走了很|永遠離開/,
    low:/什麼都沒(?:得到|有)|白費|白忙|沒有回報|走錯路|重新開始|茫然|低潮|迷惘|迷茫|迷失|一事無成|沒用|沒出息|原地踏步|卡住|停滯|提不起勁|沒有動力|沒動力|好累|很累|太累|心累|累了|痛苦|難過|想哭|哭|孤單|寂寞|空虛|崩潰|懷疑人生|煩死|好煩|很煩|壓力(?:好|很|太)大|撐不|無力|無助|絕望|看不到希望|走不出|放不下|不順|倒楣|運氣.{0,4}(?:差|背|不好)|自責|後悔|想太多|找不到方向|不知道人生|人生要幹嘛|不知道該怎麼走|不知所措|不知從何|瓶頸|困惑/,
    romance:/愛情|感情|戀|曖昧|桃花|正緣|姻緣|緣分|對象|脫單|單身|相親|交往|約會|告白|追(?:我|她|他|求)|喜歡(?:我|他|她|對方|上|的人)|愛(?:上|我|他|她)|心動|有意思|好感|有感覺|先當朋友|已讀|不讀不回|忽冷忽熱|冷淡|備胎|劈腿|外遇|出軌|小三|第三者|外面有(?:人|女|男)|有別人|分手|復合|挽回|同居|結婚|婚|第二春|遠距離|放下(?:他|她)|忘不(?:了|掉)|放不下(?:他|她)|真命|靈魂伴侶|對的人/,
    // 伴侶稱呼只說明那個人是誰；問的是錢、請假、文件、病情時，不因此變成感情題。
    partner:/前任|前男友|前女友|前夫|前妻|男友|女友|男朋友|女朋友|老公|老婆|先生(?!好)|太太|另一半|伴侶/
  };
  var partnerOnly=LEX.partner.test(q)&&!LEX.money.test(q)&&!LEX.job.test(q)&&!LEX.trade.test(q)&&!LEX.legal.test(q)&&!LEX.health.test(q)&&!LEX.study.test(q)&&!decisions.some(function(r){return /payment|permission|contract|cooperation/.test(r.kind);});
  var workWords=LEX.job;
  // 他／她／對方＋冷熱、聯絡、心意這類互動詞，題裡沒有工作或買賣的字，就是感情。
  var closeTalk=/(?:他|她|對方|女生|男生|教練|學長|學姊|學妹|學弟|網友).{0,12}(?:冷淡|不理|不回|沒回|封鎖|疏遠|別的女|別的男|玩玩|認真|在乎我|敷衍|來找我|找我|騙我|對我|有意思|機會|想我|約我|先當朋友)|(?:我|我們).{0,3}(?:跟|和|與)(?:他|她|對方).{0,8}(?:合不合|合嗎|有可能|有緣|走下去)/;
  function lexTopic(x){
    x=x.replace(/(?:國小|小學|國中|高中|大學|以前的|老)同學/g,'朋友');
    if((LEX.romance.test(x)||partnerOnly||closeTalk.test(x))&&!(LEX.job.test(x)||LEX.trade.test(x)))return 'love';
    var hit=[['health',LEX.health],['business',LEX.trade],['wealth',LEX.money],['career',LEX.job],['career',LEX.study],['move',LEX.housing],['move',LEX.abroad]];
    var best='',score=0;hit.forEach(function(h){var m=x.match(new RegExp(h[1].source,h[1].flags.indexOf('i')>=0?'gi':'g')),n=0;(m||[]).forEach(function(w){n+=w.length;});if(n>score){score=n;best=h[0];}});
    return best;
  }
  var domain='general';for(var i=0;i<DOMAIN_RULES.length;i++){if(DOMAIN_RULES[i][1].test(topical)||(DOMAIN_RULES[i][0]==='wealth'&&isFinancialQuestion(q))){domain=DOMAIN_RULES[i][0]==='love_legacy'?'love':DOMAIN_RULES[i][0];break;}}
  if(domain==='general')domain=lexTopic(topical)||'general';
  // 拿不定主意的單一行動（要不要離職／還要撐下去嗎／該不該提告）。問的是「我」要不要做，不是別人會不會做。
  // 找「要／該」前面緊接的主詞：緊接著別人才是別人的打算，其餘都是本人拿不定主意。
  var OTHER='(?:他|她|對方|公司|主管|老闆|老板|客戶|房東|女友|男友|老公|老婆|前任|爸媽|爸爸|媽媽|家人|朋友|銀行|廠商|兒子|女兒|弟弟|妹妹|哥哥|姊姊|姐姐|同事|景氣|股價|房價|天氣)(?:他|她)?(?:到底|最近|現在|今年|明年|之後|以後|是不是|真的|還|會|想|都|也|就|快){0,3}';
  var othersWill=new RegExp(OTHER+'(?:要不要|想不想|會不會|(?<!還)(?:要|該)[^，,。？?]{1,10}嗎)').test(q)&&!/我(?:到底|現在|還|就|是不是)?(?:該|要)/.test(q);
  var selfAct=/(?<![需重主快只首將必不想])(?:該|要)(?!多久|等多久|多少|花多|什麼|怎|如何|是(?!不是)|會|注意|小心|留意)[^，,。？?]{0,12}(?:嗎|呢)[？?]?/.test(q)||/(?:跟|去|留|買|賣|接|簽|收|搬|借|換|停|走|退|讓|送)(?:掉|回|下)?.{0,8}好不好/.test(q);
  var dilemma=!othersWill&&(/要不要|該不該|應不應該|需不需要|值不值得|是不是(?:該|應該)|是否(?:該|應該|值得|要)|拿不定|猶豫|掙扎|不知道(?:要|該)不(?:要|該)|不知道(?:要|該)?(?:怎麼)?選|選哪(?:一)?(?:個|間|家|份|邊|條)|(?:忍|留|等|做).{0,6}還是(?:走|離開|放棄|算了)|(?:想|不想)(?:走人|離職|辭職|辭掉|離婚|分手|放棄|搬走|回去|回婆家|去|離)(?!.{0,12}(?:嗎|怎麼|如何|為什麼))/.test(q)||selfAct);
  // 「我為什麼在感情裡總是猶豫」問的是原因，不是要他替自己選一邊。
  if(dilemma&&/為什麼|為何(?!物)/.test(q)&&!/要不要|該不該|應不應該|需不需要|值不值得|是否(?:該|應該|值得|要)|選哪|還是|拿不定/.test(q))dilemma=false;
  var existential=/人生.{0,8}(?:幹嘛|要做什麼|方向|意義|目標|怎麼走)|我是(?:什麼|怎)樣的人|我的(?:個性|性格|本性|天賦|使命|天命)|為何而活|活著.{0,5}(?:意義|幹嘛|為了)|這輩子.{0,6}(?:要|該|來)做什麼|我(?:在.{1,6})?(?:傾向|屬於|比較像|是)(?:什麼|哪).{0,2}(?:角色|類型|人|風格)/.test(q);
  var asks={
    dilemma:dilemma,existential:existential,
    // 只把煩惱說出來、沒有真正發問：要的是理清處境和一個方向，不是一句是非。
    statement:!/[嗎呢]|什麼|怎麼|怎樣|如何|為何|哪|誰|幾|多少|多久|何時|有沒有|還是|或是|或者|(.)不\1|可不可以|是否|能否|[？?]|運勢|提醒|指引/.test(q.replace(/(?:什麼|怎麼|誰|哪裡|哪|多少)(?:都|也)|沒什麼|幾乎|好幾|幾(?:年|個月|天|次)來/g,'')),
    timing:/何時|什麼時候|什么时候|哪一天|哪一年|哪年|幾月|几月|哪個月|多久|時機|时机|幾時|什麼時間|要等多久/.test(q),
    amount:/多少錢|多少元|幾塊|幾萬|幾千|多少|幾個|幾次|幾張|幾人|機率|百分之|幾成|中多少|賺多少|賠多少/.test(q),
    vocation:/適合(?:做)?(?:什麼|哪種|哪一種|哪類)(?:職涯|副業|生意|工作|行業|職業|領域|方向|工)|做什麼(?:工作|行業|比較|會)|哪一行|哪個行業|什麼行業|什麼職業|職業方向|天職|適合的工作|適合我.{0,6}(?:工作|行業)|未來發揮|發揮的是什麼|轉(?:行|職).{0,6}(?:做什麼|什麼)|命格.{0,8}(?:工作|行業|發揮)/.test(q),
    thirdPerson:PERSON.test(q)||/工程師|喜歡的人|暗戀|追求/.test(q),
    mind:/心意|真心|想我|在乎我|對我|心裡在想|怎麼看我|有沒有感覺|會跟我|復合|告白/.test(q)||(PERSON.test(q)&&AFFECTION.test(topical)),
    intimacy:meaning.intimate,
    longTerm:/未來.{0,2}[一二三四五六七八九十幾0-9]+.{0,2}年|這一生|一生|反覆(?:換|轉)|後半輩子|下半輩子|晚年|老運|本命年|適合我|適不適合|(?:為什麼|為何|怎麼)[^，,。？?]{0,8}一直|一直(?:堅持|做下去|走下去|這樣|換|存不|遇到|找不到|失敗)|為什麼.{0,8}(?:每次|總是|老是|都)|我(?:每次|總是|老是)|長期|長遠|一輩子|這輩子|人生|命中|命格|天生|貴人|犯太歲|小人運|體質|個性|性格|本性|該走哪條路|方向|整體運勢|今年|明年|後年|運勢|流年|大運|命盤|哪一年|哪年|幾歲|未來幾年|幾年內|20\d\d/.test(q),
    overall:/(?:工作|事業|財|官|感情|桃花|學業|考試|家|健康)運.{0,6}(?:好不好|怎麼|如何|怎樣|順|旺|[？?]|$)|有沒有發展|前途|整體|各方面|全面|人生|運勢|回顧|展望|一整年|每個月|全年/.test(q),
    event:/准假|批假|批准|核准|請假|調班|出勤|代班|會怎樣|會如何|會不會|會嗎|能不能|能嗎|能否|是否(?:能|會|值得|可行|順利)|可以嗎|可行嗎|行得通|成嗎|成不成|能成|辦得成|談得成|談成|推得動|落實|拿得到|過得了|保得住|趕得上|來得及|有沒有機會|有機會嗎|這(?:次|件事|個案子|筆|場|一次)|順利嗎|達標|做到|錄取|上榜|考上|中獎|開獎|發票|到貨|出貨|包裹|入帳|付款|年終|獎金|領(?:多少|到|得到)|消息|聯絡|回覆|回我|面試|簽約|成交|過關|通過|好轉|康復|找到|找回|得回|遺失|掉了|掉在|丟在|丟了|弄丟|不見了|找不到|放在哪|在哪裡|失物|來不來|到不到|出現/.test(q),
    outcome:/(?:會|能|可以|來得及|還有|有)(?!不會|不能)[^，,。？?]{0,14}嗎|會不會|能不能|有沒有(?:機會|可能|救|用)|是不是(?!該|應該)|行不行|成不成/.test(q),
    shortTime:/今晚|今早|明晚|明早|今日|後天|今天|明天|這週|這幾天|這個月|下個月|幾天|幾週|週內|月內|最近|近期|這陣子/.test(q),
    interact:/結婚.{0,3}年|婆婆|公婆|婆媳|手足|我們|彼此|相處|溝通|關係|吵架|冷戰|和好|感情|婚姻|伴侶|男友|女友|老公|老婆|前任/.test(q),
    choice:/選哪|哪(?:一)?(?:間|家|份|所|邊|條路).{0,6}(?:好|比較|適合)|還是|或是|或者|哪個比較|哪一個|選哪|二選一/.test(q),
    decision:/該不該|要不要|應不應該|該繼續|該堅持|該放棄|該停|該換|值不值得|是否值得|值得嗎|划算嗎/.test(q),
    why:/為什麼|為何(?!物)|是(?:什麼|不是).{0,6}(?:問題|造成)|是我的問題|原因|怎麼會|出在哪|卡在哪|癥結/.test(q),
    how:/怎麼(?!會|走|發展|了|這|那|樣|可能|回事|還|都|也|一直|老是|總是|看我|想的)|該怎麼|怎麼辦|怎麼做|要怎樣|怎樣才|方法|建議|該(?:怎麼|如何)走|如何(?:做|處理|面對|改善|準備|開始|選|溝通|調整|經營|安排)/.test(q),
    guidance:/(?:神明|菩薩|祖先|老天|媽祖|宇宙).{0,10}(?:說|話|指示|訊息|旨意)|提醒|指引|啟示|心態|怎麼看待|心安|祝福|方向感|一句話/.test(q),
    name:/取什麼名|名字.{0,4}(?:好|適合|不好)|改名|取名|命名|名字|姓名|哪個名/.test(q),
    twoPeople:/(?:我|我們).{0,2}(?:跟|和|與)(?!(?:這|那|新)?(?:間|家|份|個)?(?:公司|工作|職務|房子|城市|環境|學校)).{1,10}(?:個性|八字|生肖|命盤|命格|屬性)?.{0,2}(?:合嗎|合不合|合得來|相沖|相剋|對沖)|合盤|合不合|配不配|我們倆|跟他合|跟她合|兩個人.*(?:合|配)|速配|相配/.test(q),
    unknownPerson:/有沒有人|是否有人|有人(?:在)?(?:暗戀|喜歡|追|想|愛|注意|搞|陷害|說我|針對)|有誰|是誰在|誰(?:在)?(?:暗戀|喜歡|追|搞|針對)|哪個人|暗戀我|偷偷喜歡|有沒有.{0,6}(?:喜歡|暗戀|追)我/.test(q),
    destiny:/正緣|正缘|命中註定|命中注定|註定|注定|宿命|天生|這輩子|这辈子|一輩子|一辈子|姻緣|姻缘|真命天子|真命天女|靈魂伴侶|灵魂伴侣|命定|天注定|有沒有緣|有没有缘|是不是對的人|對的人嗎/.test(q)
  };
  // Determine the requested result independently of the surrounding person, place and date.
  // More than one dimension may apply. A reply, an approval and a payment are different results.
  // Resolve loss within each clause so a lost object can coexist with a loss of confidence.
  var missingObject=q.split(/[，,。！？?；;\n]/).some(function(part){
    if(/走失|走丟|失物|失蹤|掉在|丟在|放在哪/.test(part))return true;
    if(/工作|職位|事業|收入|感情|動力|希望|安全感|信心|自信|熱情|目標|意義|人生|自己|方向|機會|出口|出路|對象|答案|方法|跌掉|賠掉/.test(part)
      && !/手機|手錶|錢包|皮夾|鑰匙|護照|證件|包包|背包|文件|戒指|手鍊|耳機|行李|寵物|貓|狗/.test(part))return false;
    return /遺失|尋回|丟了|不見了|掉了|找不到了|(?:手機|手錶|錢包|鑰匙|護照|證件|貓|狗)找不到|找不到(?:我的|那個|那隻|一隻)?(?:手機|手錶|錢包|鑰匙|護照|證件|貓|狗)/.test(part);
  });
  var facets={
    career:LEX.job.test(q)||/搶.{0,3}功勞|轉行|正職|約聘|派遣|實習|離職|轉職|辭職|辭掉|裁員|資遣|加班|輪班|值班|考績|主管職|考績|打工|上班族|職涯|職業|工作(?!許可|簽證)|求職|職位|升職|轉職|升遷|主管|部門|跳槽|離職|職場|面試|加薪|事業|轉組|調任|調職/.test(q),
    romance:(LEX.romance.test(jyDisambiguateDate(withoutWorkLikes))||partnerOnly||closeTalk.test(q)&&!LEX.job.test(q)&&!LEX.trade.test(q))||/外面有(?:人|女人|男人)|有別人|第三者|外遇|出軌|小三|第三者|離婚|已婚|同居|備胎|(?:喜歡|愛)上(?!班)|相親|脫單|單身|第二春|遠距離|結婚|婚姻|婚後|夫妻|感情|戀愛|正緣|交往|曖昧|分手|復合|好感|暗戀|桃花|喜歡我|愛我|姻緣/.test(q),
    choiceAction:/不知道(?:要|該)?選|選哪|哪(?:一)?(?:間|家|份).{0,6}(?:好|比較)|該不該|要不要|適不適合|是否該|應不應該|應該|是否適合|哪個更好|哪一個好|二擇一|二選一|還是|或者|或是/.test(q)&&!/(?:他|她|對方|我)還是(?:會|想|愛|喜歡|不|覺得)/.test(q),
    hire:/(?:是不是|有沒有|會不會)(?:沒)?上(?!班|課|車|岸)|留下來當|留用|錄用|當正職|錄取|面試|求職|聘用|獲聘|轉正|試用期|offer/i.test(q),
    shipping:/(?:網購|包裹|快遞|東西|貨).{0,8}(?:寄|送|到貨|運)|到貨/.test(q)||/包裹|運送|出貨|到貨|送達|物流|寄件|配送|收件/.test(q),
    family:LEX.family.test(q)||/婆婆|公公|公婆|婆媳|岳父|岳母|丈母娘|媳婦|女婿|老爸|老媽|我爸|我媽|奶奶|爺爺|阿嬤|阿公|外婆|外公|長輩|小孩|寶寶|孫子|孫女|哥哥|弟弟|姊姊|姐姐|妹妹|家裡人|父母|爸媽|爸爸|媽媽|母親|父親|家人|親子|手足|兄弟|姊妹|子女|(?<![男女])孩子|兒子|女兒/.test(q),
    study:LEX.study.test(q)||/高中|國中|大學|志願|學校|選校|轉學|會考|分科|重考|補習|讀哪|公務員|高考|普考|特考|筆試|口試|國考|考試|研究所|學測|統測|證照|升學|學業|考上|上榜|放榜|進修|留學|錄取通知書/.test(q),
    papers:/簽證|護照|契約|租約|申請|證書|證照|許可|文件|合約|通知書|公文|協議書|簽署|簽完|簽約/.test(q),
    permission:hasDecision('permission')||/(?:貸款|房貸|信貸|車貸|簽證|申請|申訴|送件|審核|補助|核貸|理賠).{0,8}(?:會過|過嗎|過件|過得了|能過|會不會過|過不過|下得來|下來嗎)/.test(q),
    intimacyConsent:hasDecision('intimacy'),
    partnerDecision:hasDecision('partner')||hasDecision('intimacy'),
    invitation:hasDecision('invitation'),
    personalDecision:hasDecision('personal'),
    cooperation:hasDecision('cooperation')||/(?:跟|和|與)[^，,。？?]{1,12}一起(?:開公司|開店|創業|做生意|投資|合作)/.test(q)||/(?:找我|邀我|一起|要不要|能不能|適合|跟.{1,6}|和.{1,6})合夥|合夥(?:開|做)|拆夥|入股|合資/.test(q),
    payment:/(?:借|欠).{0,8}(?:錢|款).{0,10}(?:還|討|拿得回|要得回|回來)|(?:薪水|工資|理賠|保險金|賠償).{0,8}(?:拿得到|下來|領得到|拿不到)/.test(q)||/欠(?:我|他|她|錢|款).{0,10}(?:還|討|要得回)|還我錢|討債|討得回|尾款|頭款|貨款|押金|退款|匯款|款項|撥款|薪水|年終獎金|訂金|帳款|回款|款入帳|收款|欠款|付款|付清/.test(q),
    lost:missingObject||/(?:戒指|項鍊|手鍊|鑰匙|錢包|皮夾|手機|證件|護照|存摺|印章|文件|耳環|手錶|東西|鑽戒|卡片).{0,6}(?:放|擺|塞|收|掉|丟)(?:到|在)?(?:哪|那裡|何處)|(?:貓|狗|鳥|兔|寵物|鸚鵡|毛孩).{0,8}(?:走失|不見|跑出去|跑掉|飛走|沒回來)/.test(q),
    message:/已讀|不讀不回|(?:沒|不)回(?:我|訊|了)|訊息|回覆|回信|聯絡|聯繫|回我|來電|消息|通知|主動約|約.{0,4}見面/.test(q),
    bond:/(?:我和|我跟|我與|兩人|我們|伴侶|夫妻|合夥人|另一半|情侶).{0,20}(?:合得來|合得攏|適合.{0,6}(?:相處|生活|交往|結婚|合作|合夥|同居|走下去)|長久相處|能走多久|長期磨合|相容)/.test(q),
    inner:(LEX.low.test(q)||LEX.grief.test(q))||/過世|往生|離世|都不順|諸事不順|很不順|運氣.{0,4}(?:差|背|不好)|倒楣|一事無成|沒用|沒出息|原地踏步|提不起勁|沒有動力|沒動力|心很累|好累|很累|好痛苦|很痛苦|想哭|孤單|空虛|快崩潰|不知道人生|人生要幹嘛|走不出來|茫然|低潮|迷惘|迷茫|撐下去|撐不下去|撐不住|很無力|看不到希望|不知道該怎麼走|困惑|走不出|走出|自責|不知所措|放不下|瓶頸|不知從何|無助|找不到方向/.test(q),
    threshold:/突破|達到|超過|至少|達標|滿足門檻|破[一二三四五六七八九十百千萬\d]/.test(q),
    compare:/比(?:上|去|往|前)|相較|相比|持平|增加還是減少|高於|低於/.test(q),
    legal:LEX.legal.test(q)||/提告|告他|告她|被告|和解|賠償金|官司|訴訟|法律|法院|提告|判決|判刑|調解|離婚協議|合約糾紛/.test(q),
    clinical:/(?:胃|頭|腰|背|肚子|胸|腳|膝蓋|牙|喉嚨|關節).{0,2}痛|這個病|我的病|治不好|健檢|體檢|紅字|檢查報告|去檢查|看醫生|打呼|流產|試管|人工受孕|植入|受孕|中風|化療|住院|生病/.test(q)||/住院|出院|就診|用藥|停藥|換藥|減藥|藥量|就醫|治療|診斷|確診|病情|手術|開刀|症狀|癌症|懷孕|康復|痊癒/.test(q),
    relocation:LEX.housing.test(q)||/搬回|搬出|要不要搬|該不該搬|新家|老家|風水|房東|套房|看房|看屋|(?:間|棟|戶)(?:房|套房|店面)|搬家|搬到|搬去|移居|移民|租屋|租房|遷居|換住所|買房|住宅|續租/.test(q),
    trade:LEX.trade.test(q)||/開.{0,5}店|早餐店|飲料店|咖啡店|餐廳|直播|擺攤|加盟|代購|團購|賣場|殺價|生意|網店|電商|經營|訂單|成交|業績|營收|營業額|回本|獲利|毛利|淨利|進貨|出貨|庫存|客源|客流|銷量/.test(q),
    chance:/刮刮樂|發票[^，,。？?]{0,4}中|大樂透|威力彩|今彩|明牌|幾號.{0,4}中|機率|概率|百分之|幾成|勝算|中獎|頭獎|彩券|樂透/.test(q),
    // 2026-12-26 求子、懷孕：六爻看子孫、命盤看子女宮，不能當成本人的病來看。
    birth:/(?:懷|受)孕|懷上|懷得上|有喜(?!歡|愛|感|好|劇|怒)|生(?:第?[一二三四兩]胎|個?(?:小孩|孩子|寶寶|兒子|女兒)|老大|老二|得出|不出來)|第?[一二三四兩]胎|試管|人工受孕|植入|著床|備孕|求子|不孕|(?:會|能|想|要|時候|幾時|機會|還沒|沒|緣)(?:再)?有(?:小孩|孩子|寶寶|兒子|女兒|自己的孩子)|這一?胎|胎兒|子女緣|生男|生女/.test(q),
    // 問的是一件壞事會不會發生、是不是真的：盤面順，答案是「不會」。
    dread:/(?:會不會|會(?!面|議|計|考|長|員|場|籍|所|館|讓|叫)|是不是|是否|有沒有|有(?=[^，,。]{0,8}(?:嗎|？|\?))|該不會|快要|是真的).{0,12}?(?:劈腿|外遇|偷吃|偷情|出軌|小三|第三者|愛上別人|喜歡別人|別的(?:女|男)(?:人|生)|騙|背叛|說謊|隱瞞|搞鬼|下符|下蠱|降頭|卡到?陰|被下|作法|犯小人|有小人|利用我|針對我|討厭我|嫌棄|裁員|裁掉|被裁|裁到我|裁撤|資遣|開除|解雇|解僱|炒魷魚|倒閉|倒店|倒掉|倒(?=[嗎？?]|$)|關門|出事|出狀況|出問題|意外|失敗|落榜|落選|淘汰|刷掉|失業|沒工作|吵架|翻臉|變心(?!意)|離開我|不要我|甩我|甩了我|被甩|分手|離婚|反悔|再?跌|賠(?=[嗎？?錢光掉]|$)|虧(?=[嗎？?錢損]|$)|罰|告我|被告|被抓|輸(?=[嗎？?掉]|$)|被發現|破產|跳票|違約|食言|被退|白費|後悔|畫(?:大)?餅|唬爛|呼攏|空頭支票|放鴿子|落空|沒下文|石沉大海|沒上(?!班|課|車)|沒錄取|沒希望|沒望|沒戲|被關|坐牢|關進去|判刑|倒帳|倒債|賴帳|跑路|考不好|考差|考砸|搞砸|在[^，,。？?]{0,4}名單(?:裡|內|上|中)|逼我(?:走|離職)|趕我走|弄走|丟工作|丟飯碗|丟了工作|孤單|(?:一輩子|一直|永遠|到老).{0,4}(?:單身|一個人))/.test(q)&&!/(?:他|她|對方).{0,8}(?:跟|和|與)(?:他|她)?(?:老婆|太太|妻子|女友|女朋友|老公|先生|丈夫|男友|男朋友|元配|前妻|前夫).{0,6}(?:離婚|分手|吵架|翻臉)|(?:他|她|對方).{0,8}後悔|後悔.{0,4}(?:他|她)|(?:錄取|考上|上榜|成功|通過|過關|順利|復合|留下|好起來)[^，,。]{0,6}(?:還是|或是|或)|(?:該|要不要)[^，,。]{0,6}問/.test(q)||/外面(?:是不是|有沒有|到底|真的|好像|還|又)*有(?:人|女人|男人|別人)(?!幫|找|敲|叫|喊|在|要|想|問)|(?:他|她|對方|老公|老婆|男友|女友).{0,10}(?:有別人|有新歡|有新對象|喜歡別人|愛上別人)/.test(q)&&/嗎|是不是|有沒有|會不會|是否|？|\?/.test(q),
    suspect:/(?:會不會|會|是不是|是否|有沒有|有(?=[^，,。]{0,8}(?:嗎|？|\?))|該不會|是真的).{0,12}?(?:劈腿|外遇|偷吃|偷情|出軌|小三|第三者|愛上別人|喜歡別人|別的(?:女|男)(?:人|生)|騙|背叛|說謊|隱瞞|搞鬼|下符|下蠱|降頭|被下|作法|小人|利用我|偷(?:錢|拿|東西))/.test(q)||/外面(?:是不是|有沒有|到底|真的|好像|還|又)*有(?:人|女人|男人|別人)(?!幫|找|敲|叫|喊|在|要|想|問)|(?:他|她|對方|老公|老婆|男友|女友).{0,10}(?:有別人|有新歡|喜歡別人|愛上別人)/.test(q)&&/嗎|是不是|有沒有|會不會|是否|？|\?/.test(q)
  };
  if(/(?:他|她|我|對方|你|我們|前任|伴侶|同事|主管|老闆|朋友|房東|店家|客戶|家人)(?:最近|現在|今年)?還是(?:很|有|想|在|愛|會|不|喜歡|覺得|認為|希望)/.test(q)
    // 「薪水還是那樣」「試了三年還是沒懷孕」：還是＝仍然，不是二選一
    ||/還是(?:那樣|這樣|一樣|同樣|老樣子|老問題|很|非常|放不下|忘不|走不出|單身|找不到|做不到|學不會|存不(?:了|到)|過不去|卡住|卡在)|(?<!有[^，,。？?]{0,5})還是沒(?!關係)/.test(q)&&!/或是|或者|該不該|要不要|選哪|哪(?:一)?個/.test(q)){
    facets.choiceAction=false;asks.choice=false;facets.still=true;if(!/[嗎呢]|？|\?|怎麼|為什麼|會不會|什麼時候|何時|多久/.test(q))asks.statement=true;
  }
  var partnership=/合夥|搭檔|合資|共事|一起(?:開店|工作|上班|做生意|創業)|分工|合作夥伴/.test(q);
  var directLove=/愛上(?:我|她|他|對方)|喜歡(?:你|他|她|對方)|暗戀|追求我|交往|婚姻|結婚|戀愛|曖昧|桃花|感情|復合|分手|告白|好感|喜歡我(?!的)/.test(withoutWorkLikes);
  facets.romance=(!preferenceOnly&&facets.romance)||directLove||facets.partnerDecision;
  if(facets.partnerDecision){
    asks.interact=true;
    domain='love';
  }
  if(hasDecision('payment'))facets.payment=true;
  if(hasDecision('contract'))facets.papers=true;
  // 伴侶的加班、應酬是感情題的背景，不是本人在問工作。
  if(facets.romance&&facets.career&&/(?:老公|老婆|先生|太太|男友|女友|另一半|他|她).{0,8}(?:加班|出差|應酬|上班|工作)/.test(q)&&!/我.{0,6}(?:工作|公司|職|上班|主管)/.test(q))facets.career=false;
  facets.workRelation=(!facets.romance&&!asks.intimacy)&&(partnership||preferenceOnly||/(?:主管|上司|老闆|同事|客戶|客人|部屬|下屬|同仁|員工|人資|老闆娘|同學|老師).{0,16}(?:關係|看我|重視|重用|信任|相處|賞識|肯定|支持|提拔|認可|提案|升遷|考績|留任|轉正|態度|意見|合作|表現)|(?:相處|合作|共事).{0,10}(?:主管|同事|老闆|客戶)/.test(q));
  if(preferenceOnly) {
    asks.mind=false;
    facets.occupationPreference=true;
    if(/論文|課程|學習|學科/.test(q))facets.study=true;
  }
  if(/轉正|轉調|重用|提拔|升等|調職|績效|考績|留任|裁員|資遣|續聘|提案|試用期|轉任|獲聘|被錄取/.test(q)
     ||facets.workRelation&&/同事|老闆|上司|主管|職務|部屬|同仁/.test(q))facets.career=true;
  if(/商品|產品|商店|賣場|客戶|客人|合夥(?:人|做|開|經營)|做生意|開店|創業|網拍/.test(q))facets.trade=true;
  if(!facets.romance&&/(?:女友|男友|另一半|妻子|老公|老婆|伴侶|同事|同學|朋友).{0,8}(?:一起|合資|共同|合夥).{0,6}(?:開店|創業|做生意|開公司|合作|經營)|(?:跟|和|與)[^，,。？?]{0,6}(?:女友|男友|另一半|妻子|老公|老婆|伴侶|同事|同學|朋友).{0,6}(?:適合|可以|能).{0,6}(?:開店|創業|做生意|開公司|合作|經營)/.test(q))facets.cooperation=true;
  if(facets.cooperation){
    facets.workRelation=true;
    if(/同事|上司|主管|換班|代班|共事/.test(q))facets.career=true;
  }
  if(facets.invitation&&!facets.permission&&!facets.cooperation&&!facets.romance&&!/工作|職場|人事|職位|考績|升遷|提案|薪水|業務|銷售|合約|報價|訂單|薪資|面試|績效|交易|共事|開會|公事|晚宴/.test(q)){
    // The job title can simply identify the person invited.
    facets.career=false;
    if(domain==='career'||domain==='love')domain='general';
  }
  if(/轉正|續聘|獲聘|升職|升等|被提拔/.test(q)&&/嗎|何時|能否|是否|會不會|有沒有|可不可以/.test(q))asks.event=true;
  if(isFinancialQuestion(q)&&/年終|薪資|調薪|加薪|獎金|分紅|薪水/.test(q)&&/領|入帳|拿到|拿得到|給我|發放|匯入|到帳/.test(q))facets.payment=true;
  // A workplace title can identify a person without asking about a job.
  facets.workplaceRomance=facets.romance&&/主管|上司|老闆|同事|員工|同仁|公司|工程師/.test(q)&&
    !/工作|事業|職|考核|考績|績效|升遷|提拔|升官|升等|給我機會|轉正|調動|調任|裁員|資遣|開除|續聘|錄取|加薪|薪水|年終|獎金|合夥|提案|共事|合作|創業|表現|生意|公司.{0,3}(?:發展|前景)|帶人|重用|重視|排班|請假|有影響/.test(q);
  if(facets.workplaceRomance){facets.career=false;domain='love';}
  if(facets.workRelation&&!facets.romance)domain=facets.trade?'business':facets.career||facets.study?'career':'general';
  else if(facets.career&&domain==='general')domain='career';
  var bounded=/月底|年底|本週|下週|這週|週[一二三四五六日]|星期|日前|這筆|這批|這次|這份|本次|這場|期限/.test(q)||asks.shortTime;
  var resultVerb=/(?:會|能|可否|能否|何時|有望|是否|能不能|有沒有機會).{0,16}(?:過關|辦妥|考上|拿到|通過|核准|批准|過嗎|錄取|送達|送到|抵達|簽完|簽成|付清|付完|成交|突破|達到|達標|成功|得到|退回|收回|收到|獲得|有回音|有結果|上榜|回來|找回|尋回|入帳|到帳|確認|完成|獲准|同意|答應|核貸|撥款|履約|履行|交付|退還|動工|聯繫|主動約)/.test(q);
  facets.singleEvent=resultVerb||decisions.some(function(d){return /會|能否|是否|何時|願不願|肯不肯|答不答|同不同意/.test(d.clause);})||((facets.payment||facets.permission||facets.papers||facets.study||facets.trade||facets.message)&&
    /何時|哪天|多久|什麼時候|會不會|能否|可否|會.{0,12}嗎|能.{0,12}嗎|能不能/.test(q)&&
    !/長期|每年|終生|一輩子|未來幾年|一生/.test(q));
  if(facets.singleEvent||facets.lost)asks.event=true;
  if(facets.bond)asks.twoPeople=true;
  if(bounded)asks.shortTime=true;
  if(/(?:辦|獲|核|申|簽|登).{0,3}(?:證|文書)|筆試|口試|學測/.test(q)&&domain==='general')domain='career';
  // 「明年2月領年終」這類指定月份的具體事件，不因出現今年／明年就當成長期命運題。
  if(asks.longTerm&&asks.event&&/\d{1,2}\s*月|[一二三四五六七八九十]{1,2}月/.test(q)&&!/適合|一直|長期|長遠|人生|命中|命盤|天生|個性|性格|整體運勢|大運|流年/.test(q))asks.longTerm=false;
  // 具體事件（包裹、消息、面試、簽約…）問「何時」是短期應期，不升成長期命運題。
  if(asks.timing&&!asks.shortTime&&!asks.event&&!/幾月|哪一天|幾天|幾週/.test(q))asks.longTerm=true;
  if(facets.singleEvent&&!/長期|一生|一輩子|每年|終生|整體運勢|命盤|大運|流年|未來幾年/.test(q))asks.longTerm=false;
  // A participant is not necessarily the subject. A reply about an order is not a love reading.
  if(!facets.romance&&(!facets.bond||facets.workRelation)){
    if(facets.clinical)domain='health';
    else if(facets.payment||/調薪|加薪|薪水|薪資|年終獎金/.test(q))domain='wealth';
    else if(facets.permission&&facets.career)domain='career';
    else if(facets.trade||/店家|客服|客戶|客人|廠商|供應商|經銷商/.test(q))domain='business';
    else if(/房東|房客|租客/.test(q)&&facets.message)domain='move';
    else if((facets.career||/公司|人資|同事|老闆/.test(q))&&domain==='love'&&facets.message)domain='career';
  }
  // 2026-12-26 題意模型：上面的規則是「看到某個詞就算數」，用 673 題真人提問盲測有 12.7% 判錯主題
  // （「攤牌」的攤變成擺攤做生意、「跟他未來的發展」變成工作題）。主題與問法改由模型看「真正在問的那一句」決定，
  // 規則只保留句型細節（誰答應誰、期限、金額）。模型沒載入時照舊用規則。
  var seen=jyQuestionModel(q);
  var topic='';
  if(seen){var fixed=jyApplyModel(q,seen,domain,asks,facets);domain=fixed.domain;topic=fixed.topic;}
  var CARD_TOPIC={love:'love',career:'career',business:'wealth',wealth:'wealth',health:'health',move:'general',general:'general'};
  return {question:original,domain:domain,cardTopic:topic==='study'?'general':CARD_TOPIC[domain],topic:topic,topicSure:seen?fixed.sure:0,ask:seen?(asks.statement&&!asks.choice&&!asks.dilemma&&/^(?:choice|decision|outcome)$/.test(seen.ask)?'statement':seen.ask):'',horizon:jyHorizon(q),asks:asks,facets:facets,decisions:decisions,about:jyAbout(q,asks,facets)};
}
// 問的是誰的事。「兒子考不考得上」主角是兒子，要排兒子的生辰才看得準；「兒子肯不肯聽我的」主角是兩個人之間，看問的人自己的盤。
// 只認題目裡寫明的稱呼，回傳 {who,kind}；主角是問的人自己、兩個人的關係、或看不出來時回傳 null。
function jyAbout(question,asks,facets){
  var q=String(question||'').replace(/(?:我|我們)?想(?:請問|問|知道)(?:一下)?(?:說)?/g,''),a=asks||{},f=facets||{},KIN=[
    ['child',/大兒子|小兒子|兒子|大女兒|小女兒|女兒|小孩|(?<![男女])孩子|寶寶|老大|老二|老么|孫子|孫女|姪子|姪女|外甥女|外甥/],
    ['elder',/爸媽|父母|爸爸|媽媽|父親|母親|爺爺|奶奶|阿公|阿嬤|外公|外婆|公公|婆婆|岳父|岳母|丈母娘|(?<=我)[爸媽](?!祖|咪)|老爸|老媽/],
    ['partner',/男朋友|女朋友|男友|女友|未婚夫|未婚妻|老公|老婆|先生(?!們|好)|太太|丈夫|妻子|另一半|伴侶/],
    ['peer',/哥哥|弟弟|姊姊|姐姐|妹妹|(?<=我)[哥弟姊姐妹](?!妹|弟|姊|姐|哥)|媳婦|女婿|閨蜜|閨密|朋友|同學|(?<![像當])室友/]];
  if(f.lost||f.missing||f.pet||f.suspect||f.spirit||f.birth||a.name||a.twoPeople||a.intimacy||f.intimacyConsent||f.partnerDecision||f.payment||f.cooperation)return null;
  if(/過世|往生|離世|去世|走了|遺產|名字|取名|改名|怎麼辦|怎麼教|怎麼(?:跟|勸|面對|處理|相處|溝通)|講不聽|來煩/.test(q))return null;
  var parts=q.split(/[，,。！!；;\n]|(?<=[？?])/).map(function(x){return x.trim();}).filter(Boolean),ASK=/[？?嗎呢]|會不會|能不能|可不可以|要不要|該不該|有沒有|是不是|好不好|順不順|適不適合|什麼|怎麼|怎樣|如何|多久|何時|幾時|哪|還是|能否|是否|運勢|財運|事業運|感情運|考運|桃花|姻緣|命格|命盤|個性|八字/;
  var asking=parts.filter(function(x){return ASK.test(x);}),clause=asking[asking.length-1]||'';
  if(!clause)return null;
  function find(x){for(var i=0;i<KIN.length;i++){var m=KIN[i][1].exec(x);if(m)return {who:m[0],kind:KIN[i][0],at:m.index};}return null;}
  var hit=find(clause),before=!hit&&find(parts.slice(0,parts.indexOf(clause)).join('，'));
  if(!hit&&!before)return null;
  // 句子裡「我」是要做決定、要去做的人，或說的是跟我之間的事：主角不是對方。
  if(/我(?:們)?(?:到底|現在|還|就|是不是|真的)?(?:該|要|能|可以|應該|需要|會|想|怎麼|如何|適合|是不是|可不可以|能不能|會不會|有沒有)/.test(clause))return null;
  if(/(?:跟|和|與|對|找|幫|陪|愛|喜歡|原諒|聯絡|聯繫|回|還|借|罵|騙|理|照顧|支持|同意|答應|在乎|討厭|恨|信任|孝順|聽|怨|氣|管|給)(?:不|過|著|得)?(?:我|我們)(?!家|的|看|算|問|瞧)/.test(clause)||/我(?:們)?(?:跟|和|與)/.test(clause))return null;
  if(/(?:跟|和|與|替|幫|陪|對|被|教|勸|照顧|支持|送)(?:我(?:的|家)?)?(?:大|小)?(?:兒子|女兒|小孩|孩子|爸|媽|父|母|老公|老婆|先生|太太|哥|弟|姊|姐|妹|朋友|婆婆|公公)/.test(clause)&&!/(?:替|幫)(?:我(?:的|家)?)?\S{1,3}(?:問|看|算)/.test(clause))return null;
  // 前一句講的是家人，這一句沒有主詞：「老公想創業，做得起來嗎」。泛問運勢或別的時間的，可能已經換回問自己，不認。
  if(before&&/^(?:最近|今年|明年)?(?:的)?(?:整體)?(?:運勢|運氣|流年)|^(?:我|咱)/.test(clause))return null;
  // 「我想把老家的地賣掉，哥哥不同意，今年賣得成嗎」「前夫想看小孩，我不想讓他看，會不會被他告」：動手的是我，家人是背景。
  if(before&&(/被(?:他|她|對方|人)?告|(?:賣|租|買|借|要)得(?:成|掉|到|回)/.test(clause)||parts.slice(0,parts.indexOf(clause)).some(function(p){return /^(?:但|可是|所以|不過)?我(?:們)?(?!的|家|爸|媽|哥|弟|姊|姐|妹|大|小|兒子|女兒|孩子|孫|姪|外甥|老公|老婆|先生|太太|前夫|前妻|婆婆|公公|岳|丈|阿|男友|女友)[^，,]{0,4}(?:想|要|不想|打算|決定|準備|買|賣|借|跟)/.test(p);})))return null;
  var x=hit||before;
  // 伴侶的事多半是兩個人的事；講到他自己的工作、錢、身體、個性時，才算問他。
  if(x.kind==='partner'&&a.mind&&/愛|喜歡|在乎|變心|想我|回頭/.test(clause))return null;
  var both=before?parts.slice(0,parts.indexOf(clause)+1).join('，'):clause;
  if(x.kind==='partner'&&!/工作|生意|事業|公司|考|升|錄取|面試|裁員|資遣|投資|創業|官司|身體|健康|病|開刀|手術|轉職|換工作|跳槽|財運|運勢|運氣|個性|性格|脾氣|命格|命盤|適合做/.test(both))return null;
  if(/^(?:朋友|同學|室友|閨蜜|閨密)$/.test(x.who)&&!/工作|生意|事業|考|升|錄取|面試|創業|官司|身體|健康|病|開刀|手術|財運|運勢|個性|結婚|感情/.test(both))return null;
  return {who:x.who,kind:x.kind};
}
function jyQuestionModel(q){
  var g=typeof globalThis!=='undefined'?globalThis:typeof window!=='undefined'?window:{},m=g.JYQuestionModel||(g.window&&g.window.JYQuestionModel);
  if(!m&&typeof module!=='undefined'&&typeof require==='function'){try{m=require('./question-model.js');}catch(_){try{m=require('../question-model.js');}catch(__){m=null;}}}
  if(!q||!m||!m.predict)return null;
  // 「卡在哪裡、問題出在哪」問的是原因，「落在哪個階段」問的是時間，都不是在找東西的位置。
  // 「合約會簽成」的「約會」連在一起會被當成約會，先換成「合約能」。
  var plain=q.replace(/([合契租續簽預違解履訂婚立條公借延特退限制節]約)會/g,'$1能').replace(/(?:卡|問題|癥結|錯|差|毛病|出問題)(?:到底|究竟|是)?(?:就)?(?:出|卡|差|錯)?在(?:哪裡|哪裏|哪兒|哪邊|哪)(?!個|一|間|家|座|張)/g,'原因是什麼').replace(/(?:落在|會在|是在|在|是)哪(?:個|一)?(?:個)?(?:階段|時期|年紀|年齡|歲數|時間|段時間)/g,'是什麼時候').replace(/([男女])孩子/g,'$1生');
  return m.predict(plain);
}
// 他問的時間有多長：短期（半年內）、這一年或下一年、一輩子的底子。只看明講的字，沒講就是 open。
function jyHorizon(q){
  if(/一輩子|這輩子|一生|終生|命中|命格|天生|長期|長遠|下半輩子|後半輩子|晚年|老運|未來(?:五|六|七|八|九|十|二十|三十|5|6|7|8|9|10|20|30)年|幾歲|這些年|大方向/.test(q))return 'life';
  if(/今天|今晚|明天|後天|這週|這周|本週|下週|下周|這禮拜|這星期|下禮拜|下星期|週末|這個月|本月|下個月|月底|這幾天|最近|近期|這陣子|半年|(?:[一二兩三四五六1-6]|幾)個?月(?!份)/.test(q))return 'short';
  if(/今年|明年|後年|年底|年初|上半年|下半年|這一年|一年內|整年|20\d\d|流年|未來[一兩二三1-3]年|這幾年|幾年內/.test(q))return 'year';
  return 'open';
}
function jyApplyModel(q,seen,domain,asks,facets){
  var P=Object.create(null);seen.topics.concat(seen.asks).forEach(function(x){P[x.name]=x.p;});
  var t=seen.topic,sure=seen.topicP;
  // 伴侶答不答應同居、親密的事：字面像在講「人」，問的是兩個人的感情。
  if((facets.partnerDecision||facets.intimacyConsent)&&/people|family|thing|self|abroad|housing|money/.test(t))t='love';
  // 「公司同事會愛上我嗎」：身分是同事，問的是感情。
  if(/愛上|喜歡上|暗戀|告白|交往|復合|曖昧|心動|動心|追求我|追我|(?:跟|和|與)[^，,。？?]{0,8}在一起(?!工作|上班|共事|做)/.test(seen.askClause||q)&&/^(?:people|career|self|family)$/.test(t)&&!/該不該跟.{0,6}合作/.test(q)){t='love';P.love=Math.max(P.love||0,.8);}
  var work=/主管|上司|老闆|老板|同事|同仁|部屬|下屬|前輩|公司|職場|店長|組長|課長|經理/.test(q);
  var MAP={love:'love',career:'career',study:'career',business:'business',money:'wealth',health:'health',housing:'move',abroad:'move'};
  var RULE={love:['love'],career:['career','study'],business:['business'],wealth:['money'],health:['health'],move:['housing','abroad']};
  // 模型拿不準時，規則的判斷若也在模型前三名，就採規則的。
  if(sure<.45&&RULE[domain]){var alt=seen.topics.slice(0,3).find(function(x){return RULE[domain].indexOf(x.name)>=0;});if(alt)t=alt.name;}
  var settled=t;
  // 「想辭職回家照顧生病的媽媽」問的是工作要不要放下，「這幾年運勢很差何時好轉」問的是運，都不是在問病。
  if(t==='health'&&!/手術|開刀|檢查|化療|病情|症狀|康復|痊癒|復原|吃藥|看醫生|看診|住院/.test(q)){
    if(/辭職|離職|辭掉|留職停薪|不做了|放下工作/.test(q)){t='career';P.career=Math.max(P.career||0,.6);}
    else if(/運勢|運氣|走運|轉運|好運|壞運|衰運|低潮|流年|大運|不順/.test(q)){t='self';P.self=Math.max(P.self||0,.6);}
    // 「最近心很累，撐不撐得住」講的是心情，不是病；真的講到睡不著、憂鬱、疼痛才算身體的題目。
    else if(/累|撐|心情|情緒|低落|壓力|提不起勁|沒動力|倦怠/.test(q)&&!/病|痛|疼|醫|檢查|失眠|睡不|睡眠|憂鬱|焦慮|恐慌|暈|吐|發燒|開刀|復健|照顧|懷孕|月經/.test(q)){t='self';P.self=Math.max(P.self||0,.6);facets.inner=true;}
  }
  // 「店家今天會回我訊息嗎」：對象是店家、客服這種辦事的人，不是感情。
  if(t==='love'&&P.love<.6&&/店家|客服|賣家|買家|廠商|供應商|客戶|客人|房東|房客|租客|房仲|快遞|物流|銀行|醫院|學校|平台/.test(q)&&!/愛|喜歡|交往|曖昧|桃花|告白|約會|感情/.test(q)){t=/房東|房客|租客|房仲/.test(q)?'housing':/醫院/.test(q)?'health':/學校/.test(q)?'study':'business';P.love=0;P[t]=Math.max(P[t]||0,.5);}
  // 「明年想出國念書，存款會用掉一大半，值得嗎」：錢是代價，問的是要不要去。
  if(t==='money'&&/值得|值不值|划算|該不該|要不要|適合|好嗎|好不好/.test(q)&&/出國|留學|念書|讀書|進修|研究所|打工度假|移民/.test(q)){t=/念|讀|進修|研究所|留學/.test(q)?'study':'abroad';P[t]=Math.max(P[t]||0,.6);}
  // 日常說法：手頭緊、周轉不靈、吃土、被倒帳、保單解約，講的都是錢；「嫁不出去」講的是姻緣；員工留不住是生意的事
  if(t!=='money'&&/手頭[^，,。？?]{0,3}(?:緊|困|沒)|周轉(?!率)|吃土|月光族|倒帳|跳票|呆帳|週轉|阮囊羞澀/.test(q)&&!/公司|店|生意|工廠|老公|老婆/.test(q)||t==='legal'&&/保單|保險|儲蓄險/.test(q)&&!/理賠|告|糾紛|官司/.test(q)){t='money';P.money=Math.max(P.money||0,.6);P[seen.topic]=0;facets.romance=facets.spirit=facets.clinical=facets.health=facets.legal=false;if(/倒帳|跳票|呆帳/.test(q))facets.payment=true;}
  if(/^(?:self|thing|people|family)$/.test(t)&&/嫁不(?:出去|掉)|娶不到|沒人要(?:我|娶|嫁)?|單身一輩子|孤單一輩子/.test(q)&&!/房|車|貨|商品/.test(q)){t='love';P.love=Math.max(P.love||0,.6);facets.romance=true;}
  if(/^(?:career|people)$/.test(t)&&/(?:員工|店員|工讀生|師傅|人手)[^，,。？?]{0,6}(?:離職|走掉|跑掉|不做|留不住|難請|請不到|流動|不夠)/.test(q)&&!/我(?:是|當)(?:員工|店員)|我[^，,。？?]{0,8}(?:走|離開|離職|辭|跳槽)/.test(q)){t='business';P.business=Math.max(P.business||0,.6);facets.trade=true;}
  // 「未來十年收入會比過去穩定嗎」：講的就是錢，不是整個人生
  if(/^(?:self|thing)$/.test(t)&&/收入|薪水|存款|積蓄|存錢|賺[^，,。？?]{0,3}錢|財運|財務|理財|負債|經濟狀況|手頭/.test(q)&&!/工作|公司|感情|健康|婚姻|人生|運勢/.test(q)){t='money';P.money=Math.max(P.money||0,.6);}
  // 「工作做到快憂鬱了，可是房貸還有二十年」「好想離職 可是還有房貸」：錢是走不開的原因，問的是工作
  if(t==='money'&&/(?:工作|上班|加班|值班|做|忙)(?:到|得)|離職|辭職|辭掉|不想(?:上班|做了|幹了)|換工作|轉職/.test(q)&&/房貸|車貸|貸款|學貸|卡債|要養|養家|養小孩|生活費|薪水(?:還是|卻|又|也|才|只)/.test(q)&&!/還得(?:完|了|清)|繳得出|怎麼還|財運|投資|借(?:錢|我)|欠我|加薪|調薪|資遣費|拿得到/.test(q)){t='career';P.career=Math.max(P.career||0,.6);P.money=0;facets.career=true;facets.payment=false;}
  // 「為什麼我總是升不上去」講的是職位；「為什麼老是遇到爛人」講的是感情。
  if(/^(?:self|people|thing)$/.test(t)&&/升(?:職|遷|官|等|不上去|不上來|不了職|不了官)|卡在基層/.test(q)){t='career';P.career=Math.max(P.career||0,.7);}
  if(/^(?:self|people|thing)$/.test(t)&&/爛人|渣男|渣女|爛桃花|不對的人/.test(q)&&!work){t='love';P.love=Math.max(P.love||0,.7);}
  // 「女兒適合念商科還是設計」：孩子是背景，問的是讀哪一科。
  if(/family|people|career|self|thing/.test(t)&&/[讀念唸](?:個)?(?:理工|理科|文科|商科|工科|醫科|醫學|法律|設計|資工|資訊|會計|護理|餐飲|美術|音樂|體育|幼保|觀光|獸醫|心理|哲學|外文|高職|五專|高中|大學|研究所|職校|技職|普高|綜高|私中|私校|公立|私立|國中|國小|雙語|實驗學校)|選系|科系|選校|選組|升學/.test(q)&&!/畢業後|出社會|工作|上班/.test(q)){t='study';P.study=Math.max(P.study||0,.6);}
  // 「太太想生第三胎我覺得養不起」「要不要生第二胎」：問的是要不要多一個孩子，不是懷不懷得上。
  if(facets.birth&&/(?:要不要|該不該|想不想|不想|還要|該)[^，,。？?]{0,6}生|生不生|養不起|養得起|再生一個|想生[^，,。？?]{0,8}(?:我不|但|可是)|頂客/.test(q)&&!/懷孕|懷(?:得|不)|試管|人工受孕|不孕|受孕|備孕|生得出|這一?胎|拿掉|墮胎|產檢/.test(q)){facets.birth=false;facets.clinical=false;facets.family=true;t='family';P.family=Math.max(P.family||0,.6);P.health=0;if(!asks.statement)asks.dilemma=asks.decision=true;}
  // 「朋友跟我借二十萬，借他會還嗎」：朋友是背景，問的是錢。
  if(/^(?:people|family|self|thing|love)$/.test(t)&&/借/.test(q)&&/(?:錢|萬|千|塊|貸)/.test(q)&&/還嗎|會還|還不還|還得|還我|要不要借|該借|該不該借|借不借|能借|可以借|借(?:他|她|嗎)/.test(q)){t='money';P.money=Math.max(P.money||0,.6);facets.payment=true;}
  // 「我的貴人在哪裡」「機會在哪」不是掉了東西
  if(/^(?:lost|missing)$/.test(t)&&/(?:貴人|桃花|正緣|真命|另一半|姻緣|機會|出路|出口|幸福|方向|希望|財路|客源|伯樂|對的人)[^，,。？?]{0,4}在哪/.test(q)){t=/桃花|正緣|真命|另一半|姻緣|對的人/.test(q)?'love':/財路|客源/.test(q)?'money':/貴人|伯樂/.test(q)?'people':'self';facets.lost=facets.missing=false;P.lost=P.missing=0;P[t]=Math.max(P[t]||0,.6);}
  // 「奶奶走了，她有沒有放心」問的是走了的人，不是病
  if(/^(?:health|family|people|love|self|missing)$/.test(t)&&/過世|往生|離世|去世|走了(?!之|以|幾|很|一|三|兩|過)/.test(q)&&/放心|有話|怪我|原諒我|過得好|在那邊|去到|投胎|放下|掛念|聽得到|感應|來看我|託夢/.test(q)&&!/走失|跑掉/.test(q)){t='spirit';facets.clinical=false;facets.health=false;facets.missing=facets.lost=false;facets.inner=true;P.spirit=Math.max(P.spirit||0,.6);P.health=P.missing=P.lost=0;}
  // 要不要做檢查、掛哪一科，是身體的事
  if(/大腸鏡|胃鏡|超音波|乳房攝影|抽血|X光|核磁|斷層|篩檢|抹片|複診|回診|掛號|(?:看|掛|去|轉)(?:身心科|精神科)|切片/i.test(q)&&!/工作|上班|轉職|當(?:護理|醫|放射|技術)|應徵/.test(q)&&t!=='health'&&!/老公|老婆|男友|女友/.test(q)){t='health';facets.clinical=true;facets.spirit=false;P.health=Math.max(P.health||0,.6);P.spirit=0;}
  // 「寫小說有前途嗎」「開頻道會紅嗎」問的是這條路走不走得出來
  if(/^(?:spirit|thing|self)$/.test(t)&&/前途|前景|會紅|會不會紅|紅不紅|當(?:作家|歌手|演員|網紅|直播主|畫家|音樂人)|出來選|參選|競選|選(?:里長|主委|代表|議員|會長)/.test(q)||t==='housing'&&/出來選|選主委/.test(q)){t='career';P.career=Math.max(P.career||0,.6);P.spirit=P.housing=0;facets.relocation=false;}
  if(t==='love'&&/剪頭髮|剃頭|染髮|燙髮|理髮|剪指甲/.test(q)&&!/他|她|男友|女友|老公|老婆|分手/.test(q)){t='thing';facets.romance=false;P.love=0;P.thing=Math.max(P.thing||0,.6);}
  // 「妹妹要嫁給一個欠債的人」「小孩一直咬指甲」：主角是家人
  if(/^(?:money|self|thing)$/.test(t)&&/^(?:我(?:的|家)?)?(?:大|小)?(?:兒子|女兒|小孩|孩子|弟弟?|妹妹?|哥哥?|姊姊?|姐姐?|孫子|孫女|爸爸?|媽媽?)[^，,。？?]{0,6}(?:嫁|娶|結婚|訂婚|交往|咬|哭|吵|不吃|不說|沉迷|叛逆|壓力)/.test(q)){t='family';facets.family=true;facets.payment=false;P.family=Math.max(P.family||0,.6);P.money=P.self=0;}
  // 太太、爸媽、小孩是背景，問的是外派去不去、地賣不賣得成、官司會怎樣
  if(t!=='career'&&/外派|派駐|轉調|調職/.test(q)&&/該去|要去|去嗎|該不該|要不要|答應|接受/.test(q)){t='career';facets.career=true;facets.romance=facets.partnerDecision=false;P.career=Math.max(P.career||0,.6);P.love=0;}
  if(/^(?:family|people|love|self|money)$/.test(t)&&/(?:賣|租)得(?:成|掉|出)|(?:賣|買)(?:得)?(?:成|掉)嗎|脫手/.test(q)&&/地|房|屋|店面|公寓|透天/.test(q)){t='housing';facets.relocation=true;P.housing=Math.max(P.housing||0,.6);}
  if(t!=='legal'&&/吸毒|酒駕|被抓|被關|坐牢|判刑|交保|羈押|通緝|關多久|判多久/.test(q)&&!/抓包|抓到|被抓到(?:外遇|劈腿)|貓|狗/.test(q)){t='legal';facets.legal=true;P.legal=Math.max(P.legal||0,.6);}
  if(t==='career'&&facets.cooperation&&/開公司|開店|創業|做生意/.test(q)){t='business';facets.trade=true;P.business=Math.max(P.business||0,.6);}
  // 「我懷孕六個月了，婆婆嫌是女生」：懷孕是背景，苦的是跟婆婆之間
  if(facets.birth&&/婆婆|公公|公婆|娘家|婆家|家人|我媽|老公|先生/.test(q)&&/壓力|不高興|嫌|逼|碎念|唸我|重男輕女|不諒解|吵/.test(q)&&!/平安|健康|產檢|順不順|順利|會不會|有機會|嗎|？|\?/.test(q)){t='family';facets.birth=facets.clinical=facets.health=false;facets.family=true;P.family=Math.max(P.family||0,.6);P.health=0;}
  if(t==='abroad'&&/網友|交友軟體|網路上認識|網路認識|沒見過面/.test(q)){t='love';facets.romance=true;P.love=Math.max(P.love||0,.6);P.abroad=0;}
  // 「哥哥把媽媽的錢領走了，我該告他嗎」：走到要不要告，就是法律的事。
  if(/(?:該|要不要|要|想|可以|能)(?:不該)?(?:去)?告(?:他|她|對方|公司|老闆|他們|她們)|告得(?:贏|成)|提告/.test(q)&&t!=='legal'){t='legal';P.legal=Math.max(P.legal||0,.6);facets.legal=true;}
  // 「兒子交了一個我不喜歡的女朋友」：談戀愛的是孩子，問的人要的是怎麼跟孩子相處。
  if(t==='love'&&/(?:兒子|女兒|弟弟|妹妹|孫子|孫女|小孩)[^，,。？?]{0,4}(?:交|帶)(?:了|回)?[^，,。？?]{0,10}(?:女朋友|男朋友|女友|男友|對象)/.test(q)){t='family';facets.romance=false;facets.family=true;P.family=Math.max(P.family||0,.6);P.love=0;}
  if(t==='love'&&/口紅|香水味|刪(?:掉)?(?:訊息|對話|紀錄|聊天)|手機[^，,。？?]{0,4}(?:不給|不讓|蓋著|蓋住|鎖|密碼|不離身)|徹夜(?:不歸|未歸)|整晚沒回|行蹤/.test(q))facets.suspect=true;
  if(facets.payment&&/career|business/.test(t)&&/訂金|押金|尾款|退款|退錢|退費|退給我|貨款|帳款|定金/.test(q)&&!/生意|店(?!家)|創業/.test(q))t='money';
  // 「房東會同意退押金嗎」：人和房子是背景，問的是一筆錢回不回得來。
  if(facets.payment&&/housing|people|thing|family/.test(t)&&/押金|尾款|還錢|還我|退款|退錢|貨款|訂金|帳款|欠款|薪水|欠(?:我|他|她|錢)?.{0,3}[一二兩三四五六七八九十百千萬\d]/.test(q))t='money';
  // 規則明確改過主題的，把握就不是模型原本那個低分數；六爻取用神會看這個。
  // 「車子賣三十五萬賣得掉嗎」：主題是一件東西，錢與買賣的線索仍沿用規則看到的。
  var d=MAP[t]||(t==='thing'&&/^(?:wealth|business|career)$/.test(domain)?domain:'general');
  // 跟女同事約看展是私下的邀約，不算工作的事。
  if(facets.invitation||facets.partnerDecision)work=false;
  if(t==='people'&&work)d='career';
  // 「我跟他能長久共事嗎」：沒有感情的線索，問的是一起做事。
  if(t==='love'&&facets.workRelation&&!facets.romance&&!facets.partnerDecision&&/共事|合作|合夥|搭檔|一起(?:工作|做事|上班|開店|創業)/.test(q)){t='career';d=facets.trade?'business':'career';P.love=0;}
  if(t==='family'&&(P.love>.25||/老公|老婆|先生(?!們)|太太|男友|女友|婚/.test(seen.askClause)))d='love';
  function keep(name,min,topics){var p=0;topics.forEach(function(x){p+=P[x]||0;});if(topics.indexOf(t)>=0)facets[name]=true;else if(facets[name]&&p<min)facets[name]=false;}
  var partnerAsk=facets.partnerDecision||facets.intimacyConsent;
  // 伴侶是當事人，但問的是合作、付款或核准時，不把它讀成感情題。
  if(!partnerAsk&&!((facets.cooperation||facets.payment||facets.permission)&&!facets.romance))keep('romance',.18,['love']);
  if(!facets.romance)facets.workplaceRomance=false;
  if((t==='career'||t==='people'&&work)&&!facets.invitation&&!facets.partnerDecision)facets.career=true;else if(facets.career&&!work&&P.career+P.study+P.business<.15)facets.career=false;
  keep('study',.15,['study']);if(/留學|進修|考證照|讀研|念研究所|讀研究所/.test(q))facets.study=true;keep('trade',.15,['business']);keep('legal',.15,['legal']);keep('relocation',.12,['housing']);
  if(t==='health')facets.health=true;else if(facets.clinical&&P.health<.08)facets.clinical=false;
  // 「想辭職回家照顧生病的媽媽」問的是工作；「公司要我去體檢會錄取嗎」問的是錄取。病情只是背景，不走身體題的路。
  var illAsk=/會好|好起來|康復|痊癒|好轉|病情|開刀|手術|停藥|用藥|換藥|治療|化療|撐多久|復發|有沒有病|是不是.{0,4}病|紅字|切片|確診|症狀|疼|痛/.test(q);
  if(facets.clinical&&!illAsk&&/照顧|陪伴|陪病|顧(?:家人|爸|媽|他|她)/.test(q)&&/辭職|離職|辭掉|留職停薪|不做了|放下工作|換工作|請長假|搬回/.test(q)){facets.clinical=false;facets.caring=true;t='career';d='career';facets.career=true;P.career=Math.max(P.career||0,.6);}
  if(facets.clinical&&!illAsk&&facets.hire&&/體檢|健檢/.test(q)&&!/生病|住院|中風|懷孕|流產/.test(q))facets.clinical=false;
  if(t==='family')facets.family=true;
  // 「熱情不見了、工作丟了」不是在找東西：抽象的事不進尋物。
  var abstract=/(?:工作|信心|自信|方向|目標|動力|希望|安全感|收入|熱情|感覺|感情|愛|快樂|笑容|默契|耐心|勇氣|自己|人生|職位|機會|客人|客戶|訂單|股票|錢)(?:好像|都|又|也|突然|慢慢)?(?:弄丟|丟|不見|找不到|掉|沒)了/.test(q)&&!/手錶|手機|錢包|皮夾|證件|護照|鑰匙|戒指|項鍊|包包|行李|貓|狗|身分證|存摺|耳環|眼鏡/.test(q);
  if(abstract&&/^(?:lost|missing|thing)$/.test(t)){t=/工作|職位/.test(q)?'career':/收入|錢|股票/.test(q)?'money':/感情|愛|默契/.test(q)?'love':/客人|客戶|訂單/.test(q)?'business':'self';d=MAP[t]||'general';facets.lost=false;P.lost=P.missing=0;}
  if(t==='lost'||t==='missing')facets.lost=true;else if(facets.lost&&(P.lost||0)+(P.missing||0)+(P.pet||0)<.15)facets.lost=false;
  facets.missing=t==='missing'||(P.missing||0)>.3;facets.pet=t==='pet'||t==='missing'&&/貓|狗|毛孩|毛小孩|寵物|鸚鵡|兔|鼠|鳥/.test(q);
  // 毛孩生病一樣是身體的題目：牌和卦不能拿來說牠還能活多久。
  if(t==='pet'&&/病|癌|瘤|衰竭|手術|開刀|住院|中毒|感染|發炎|癲癇|骨折|受傷|不吃|不喝|撐多久|能活|活多久|撐不撐|安樂死|會好|康復|好起來|年紀大|老了/.test(q)&&!/不見|走失|跑掉|跑出去/.test(q))facets.clinical=true;
 facets.spirit=t==='spirit'||(P.spirit||0)>.35;
  // 過動、自閉、早療、吃不吃藥，都是要聽醫師的事
  if(/過動|注意力不足|ADHD|自閉|亞斯|早療|發展遲緩|憂鬱症|躁鬱|思覺失調|恐慌症|(?:要不要|該不該|好還是|還要|繼續)[^，,。？?]{0,4}(?:吃藥|停藥|開刀|化療)|吃藥好|拿掉(?:孩子|小孩|$|[嗎呢？?])|墮胎|人工流產/i.test(q)){facets.clinical=true;}
  // 「奶奶走了，她有沒有放心」：盤看不到走了的人，只看得到問的人心裡這份牽掛，不能說成「還沒定」或「偏難」。
  facets.farewell=/過世|往生|離世|去世|走了(?!之|以|幾|很|一|三|兩|過)|祖先|祖靈|亡者|(?:已經)?不在了|在天上/.test(q)&&/放心|有話|想說|說什麼|怪我|恨我|原諒|過得好|好不好|在那邊|那個世界|去到|投胎|掛念|聽得到|看得到我|感應|來看我|託夢|夢到|夢見|收到/.test(q)&&!/走失|跑掉|跑出去/.test(q);
  if(facets.farewell){facets.clinical=facets.health=false;facets.dread=facets.suspect=false;if(d==='health')d='general';}
  /* 詐騙常見的手法：盤再順也不能叫他匯錢、交證件、出國去做高薪工作。 */
  var stranger=/網友|交友軟體|網路上認識|網路認識|沒見過面|網戀|(?:臉書|IG|抖音|LINE)(?:上)?認識|投資老師|股票老師|線上認識/i.test(q);
  facets.scam=stranger&&/匯|轉帳|付(?:關稅|運費|錢|款|費|手續|保證金|稅|醫藥)|該付|借錢|借(?:他|她)|代墊|投資|會噴|趕快買|跟單|點數|提款卡|帳戶|比特幣|虛擬貨幣/.test(q)||/匯(?:款|錢|運費|手續費|保證金|過去|給他|給她|給對方)|轉帳給|(?<!老公|老婆|先生|太太|爸爸|媽媽|兒子|女兒|哥哥|弟弟|姊姊|妹妹|爸|媽)(?:叫|要|請)我(?:先)?(?:匯|轉帳|代墊|墊錢)|先付(?:運費|手續費|保證金|稅金)|解凍(?:金|帳戶|資金)|保證(?:獲利|賺|不賠|回本)|穩賺|投資群|帶單|飆股|內線|葉門|敘利亞|(?:美軍|聯合國|戰地|無國界)[^，,。？?]{0,4}(?:醫生|醫師|軍官|將軍)|包裹[^，,。？?]{0,6}(?:扣|卡)[^，,。？?]{0,4}海關|海關[^，,。？?]{0,6}扣[^，,。？?]{0,6}包裹|監管帳戶|猜猜我是誰|解除分期|(?:租|賣|借|交)(?:出)?(?:我的)?(?:帳戶|存摺|簿子|提款卡)|(?:網友|網戀|網路上認識|交友軟體|沒見過面)[^，。？?]{0,16}(?:借錢|匯|要錢|投資|轉帳)/.test(q)&&!/客戶|廠商|貨款|訂金|尾款|押金|房東|薪水/.test(q)&&!/(?:老公|老婆|先生|太太|爸爸?|媽媽?|兒子|女兒|哥哥?|弟弟?|姊姊?|妹妹?|公公|婆婆)(?:叫|要|請)我[^，,。？?]{0,4}匯|匯[^，,。？?]{0,4}(?:給|到)(?:我)?(?:老公|老婆|爸|媽|兒子|女兒|公公|婆婆|家裡)/.test(q);
  facets.lure=/(?:柬埔寨|緬甸|寮國|KK)[^，,。？?]{0,10}(?:工作|上班|賺錢|高薪|客服|園區)/.test(q)||/泰國|菲律賓|杜拜|國外|海外|出國/.test(q)&&/工作|上班|客服|打工/.test(q)&&/高薪|薪水(?:很|超|真的|非常)?(?:高|多|好)|不用經驗|包吃住|機票|朋友(?:揪|找)/.test(q)&&!/外派|公司派|調去|打工度假/.test(q);facets.abroad=t==='abroad'||(P.abroad||0)>.3;facets.people=t==='people';
  if(t==='money'&&/借|欠|還我|還錢|退款|退費|刷退|押金|尾款|貨款|理賠|薪水|獎金|年終|遺產|補助/.test(q))facets.payment=true;
  // 問法：模型看得出來的補上，明顯不是的拿掉。
  var a=seen.ask,p=seen.askP;
  if(a==='timing'&&p>.5)asks.timing=true;
  if(a==='why'&&p>.5)asks.why=true;
  if(a==='how'&&p>.5)asks.how=true;
  if(a==='mind'&&p>.45)asks.mind=true;
  if(a==='vocation'&&p>.55&&/career|study|business|self|abroad/.test(t))asks.vocation=true;
  // 「離開工廠我又不知道能做什麼」：沒有問號，心裡問的還是往哪一行去。
  if(/^(?:career|self|business|study)$/.test(t)&&/適合(?:做|當|走|往|從事)?(?:什麼|哪)|(?:不知道|不曉得|想不到)[^，,。]{0,6}(?:能|可以|該|要|適合)做(?:什麼|哪)|還能做什麼|能轉(?:去|到)?(?:哪|什麼)/.test(q))asks.vocation=true;
  if(a==='choice'&&p>.55&&!facets.still)asks.choice=true;
  if(a==='decision'&&p>.55&&!asks.vocation)asks.dilemma=asks.decision=true;
  if(a==='outcome'&&p>.5)asks.outcome=true;
  // 「值得嗎」「划算嗎」問的是要不要做
  if(/值不值得|值得(?:去|做|買|投|試|繼續)?嗎|划算嗎|划不划算/.test(q)&&!asks.vocation)asks.dilemma=asks.decision=true;
  if(a==='overview'&&p>.6)asks.overview=true;
  if(a==='where'&&p>.5)asks.where=true;
  if(asks.mind&&!/love|people|family|pet|spirit|career/.test(t))asks.mind=false;
  if(asks.statement&&/outcome|timing|decision|choice|where/.test(a)&&p>.7&&!(facets.still&&a==='choice'))asks.statement=false;
  // 「今年考得上嗎」「三個月內的感情運」是眼前的事，不是一輩子的命盤題。
  var h=jyHorizon(q);
  if(asks.longTerm&&h!=='life'&&!asks.vocation&&!asks.existential){
    if(h==='short'||a==='outcome'&&/study|career|money|business|legal|health|housing|abroad|lost|missing|thing/.test(t))asks.longTerm=false;
  }
  return {domain:d,topic:t,sure:t!==settled?Math.max(seen.topicP||0,.6):seen.topicP};
}

// Keep the verb 會 in 合約會簽成嗎 from joining the preceding noun as 約會.
function jyDisambiguateDate(s){
  return s.replace(/([合契租續簽預違邀解履訂婚立條公借延特退限爽制節]約)(?=會)/g,'$1 ');
}

// One row per decision, anchored in the original clause. Stance is reported
// speech only, never an inference from the chart or from a partner's title.
// Keep this function inside the shared intent markers used by all loaders.
function jyDecisionFrames(question){
  var rows=[],intimate=false;
  var partner=/女朋友|男朋友|女友|男友|另一半|老婆|老公|太太|妻子|丈夫|未婚妻|未婚夫|伴侶|伴侣|前任|情人|對象|对象/;
  var authority=/主管|上司|老闆|老板|經理|主任|公司|人資|學校|校方|銀行|貸款部|機關|政府|移民署|審核人|承辦人|委員會|審查會|院方|部門|長官|組長|廠長|系辦/;
  var others=/同事|同學|朋友|室友|家人|家長|父母|爸媽|爸爸|媽媽|合夥人|搭檔|對方|客戶|廠商|房東|房客|租客|店家|商家|她|他|你|我(?!的)/;
  var actorRx=new RegExp([partner.source,authority.source,others.source].join('|'),'g');
  var agreement=/答[應应]|答不答[應应]|同不同意|同意(?!書)|[願愿]不[願愿]|[願愿]意|肯不肯|肯跟|肯和|肯讓|肯陪|會肯|點頭|首肯|答允|有意願|接受|拒絕|婉拒|想不想|願跟|願和|願陪|不願|不肯|說不|說好|說可以|允許|准許|批准|核准|獲准|簽准|准假/;
  var movement=/會不會|會跟|會和|會與|會來|能否|有沒有可能|是否|可不可以|能不能|機會|可以嗎|答覆|態度|會想|不想|會嗎|還想|想要|意願|底線|界線|改變心意|改口|鬆口|會.{1,12}嗎|想跟|想和|要不要/;
  var loveAction=/成為我的伴侶|同居|住在一起|一起住|一起生活|搬來跟我|搬來和我|求婚|訂婚|交往|表白|告白|交男女朋友|當我(?:的)?(?:女友|男友|女朋友|男朋友)|嫁給我|娶我|結婚|復合|複合|約會|確立關係|公開(?:我們的)?(?:關係|戀情)|在一起(?!工作|上班|共事|開會|做生意|合作|讀書)/;
  var outing=/吃飯|吃晚餐|喝咖啡|共進晚餐|聚餐|聚會|旅遊|旅行|出遊|出去玩|約出來|赴約|同行|見面|看電影|看展|演唱會|邀約|邀請|邀他|邀她|約她|約他|陪我去|一起去|打球|爬山|逛街|散步|過夜|約我|約見/;
  var approval=/核准|批准|批核|通過(?:銀行|公司|校方|主管|學校|委員會|正式|資格|貸款)?審(?:核|查)|審(?:核|查)通過|審批|批假|獲准|核貸|簽准|准假|放行|准予|過件|核可|簽核|批下來/;
  var application=/申請|請假|特休|休假|假單|調假|排班|轉組|轉任|異動|調任|轉調|調職|調薪|加薪|安排人手|加班|換班|調班|調部門|調動|補助|復職|轉正|調崗|核銷|報銷|預算|提案|企劃案|升遷|升職|升官|留職停薪|公文|簽呈|簽證|放款|貸款|房貸|工作許可|入境|出境|通行|延期申請|許可證/;
  var repay=/付清|付錢|還錢|还钱|給錢|給我錢|借錢|借我錢|付款|退錢|退款|退回押金|退押金|訂金|尾款|貨款|支付|帳款|還款|匯款|匯給我|轉帳|款項|繳款|賠錢|賠償/;
  var contract=/租期|租約|降租|減租|延租|續租|簽(?:訂|署|字|約)|合約|契約|續約|解約|履約|協議書|協議離婚/;
  var cooperation=/合作|合夥|合資|共事|共同創業|(?:一起|共同|[和跟與](?:我|他|她|對方)(?:一起)?)(?:開店|工作|上班|做生意|創業|投資)|分工|代班|幫我值班|替我上班|跟我換班|和我換班/;
  function intimateTopic(s){
    if(/肉體|肉体|性行[為为]|做愛|做爱|性愛|性事|性伴侶|性幻想|性接觸|上床(?!睡|休息)|發生關係|发生关系|性關係(?!數)|性关系(?!数)|親密(?:的)?(?:接觸|行為|關係|互動|要求|邀約|界線|行動|舉動|方式|活動|提議|請求)|亲密(?:的)?(?:接触|行为|关系|方式|活动)|開放(?:式)?關係|多重伴侶|交換伴侶|多人性愛|多重性伴|親吻|接吻|同房|床事|床上關係|更進一步的親密/.test(s))return true;
    if(/(?:跟我|和我|願意|一起|參與|進一步|嘗試|我倆|想跟她|想跟他)親密(?!朋友)|第三(?:者|個?人).{0,8}(?:關係|感情|性事)|床上.{0,6}(?:另一|多一|第三|三人)/.test(s))return true;
    // Normalize full-width/space variants but exclude part numbers and ordinary outings.
    if(/(?:^|[^A-Za-z0-9])(?:3|三)p(?![a-z0-9]|電|插|線|極|斷|開關|接頭|行銷|模型|管理|理論|原則|空調|冷氣|座|規格|排插|馬力|馬達)/i.test(s)&&!/電工|電源|電路|變壓器|電器|斷路器|繼電器|空調|電箱|漏電|插座|行銷|印刷|廣告|簡報|訂單|產品規格/.test(s))return true;
    return /三人行(?!必有|程)|兩女一男|兩男一女/.test(s)&&!/行程|同事|旅遊|旅行|出遊|同行|班表|行銷|出差|工作|爬山|出勤|旅伴|施工|組隊|合夥|球賽|比賽|聚餐|宿舍|員工/.test(s)&&(partner.test(s)||/曖昧|交往|感情|性愛|親密|聊三人行|嘗試三人行|玩三人行/.test(s));
  }
  function stance(s){
    // Only report a stated answer in the same clause. No agreement is
    // inferred from a question, a hypothetical or an absence of refusal.
    if(/[?？]|假如|如果|假設|要是|可能|也許|是否|會不會|是不是|有沒有|願不願|答不答|同不同意|想不想|會.{0,4}(?:拒絕|答應|同意|願意|接受|說不)|沒(?:有)?(?:說|表示|明說|明確拒絕|拒絕)|不代表|不等於|並非|不確定|並不是|沒有說|不一定|很怕|害怕|怕她|怕他|嗎|何時|怎麼知道/.test(s))return 'unknown';
    if(/拒絕了|婉拒了|說不[了！。]?$|(?:已|明確|直接|堅持|說|表示|曾|就是|仍|還|先前|之前|昨天|剛剛|表明|親口|當面|她|他|對方|伴侶|女友|男友).{0,4}(?:拒絕|婉拒|不同意|不答應|不接受|不願意|不想|不要|不可以|不行|不肯)/.test(s))return 'declined';
    if(/不|未|沒|只是|只說|考慮|以為|希望|猜|擔心|聽說/.test(s))return 'unknown';
    return /(?:已經|已|明確|直接|說|表示|曾|先前|之前|昨天|剛剛|表明|親口|當面).{0,4}(?:答應|願意|同意|接受|可以)|答應了|同意了/.test(s)?'agreed':'unknown';
  }
  var priorActor='',priorTopic='';
  var parts=String(question||'').split(/[，,。！!；;\n]|(?:而且|但是|另外|再來|還有|以及|但|可是|然後)(?=.{0,10}(?:會|願|肯|同意|答應|我|他|她|想|正式|沒有|不|拒絕|又|也|能))/);
  parts=parts.flatMap(function(part){return part.match(/[^?？]+[?？]*/g)||[];});
  parts.forEach(function(raw){
    var clause=raw.trim(),s=clause.normalize('NFKC').replace(/[\s「」『』“”"‘’]/g,'');
    if(!s||/^(?:我)?(?:不是(?:在)?問|不問|不必(?:再)?問|不用(?:再)?看|不想問|不要分析|別管)/.test(s))return;
    var isIntimate=intimateTopic(s),will=agreement.exec(s);
    var couple=loveAction.test(jyDisambiguateDate(s));
    var date=outing.test(s),formal=approval.test(s),process=application.test(s);
    var predicate=will||movement.exec(s),actors=s.slice(0,predicate?predicate.index:s.length).match(actorRx);
    var actor=actors?actors[actors.length-1]:'';
    var officer=authority.test(actor),thisPartner=partner.test(actor)||(!actor&&partner.test(s));
    if(/同學|家人|家長|兄弟|爸媽|同事|同僚|同仁|父母|室友|同住人/.test(actor)&&!thisPartner&&!/約會|表白|告白|交往|結婚|戀愛|婚姻|在一起|嫁給我|娶我|成為我的伴侶/.test(s))couple=false;
    var isAsk=!!predicate||/邊界|勉強|明說|不行|不可以|強迫|自願/.test(s);
    var discussion=/(?:談談|聽聽|聽我說|討論|聊聊|只聊|只談|只聽|(?:願意|答應|同意|可以)(?:聊|談|聽))/.test(s)&&!/(?:同意|願意|接受|答應)(?:真的|實際|親自|一起)?(?:參與|進行|做|嘗試|加入)/.test(s);
    var assent=!!will&&!/接受(?:這個|這份|那份|新|新的|這份新)?(?:治療|手術|檢查|教育|訓練|面試|考驗|打擊|挑戰|職位|工作|聘書|升遷|職缺)|害怕被拒絕|如何面對拒絕/.test(s);
    var continued=!actor||actor===priorActor||/^(?:她|他|對方)$/.test(actor)&&!authority.test(priorActor);
    if(isIntimate)intimate=true;
    var kind='';
    // The object of assent overrides titles. A colleague swapping shifts is
    // a participant, whereas the supervisor deciding the shift is an authority.
    if(formal)kind='permission';
    else if(isIntimate&&isAsk)kind='intimacy';
    else if(assent&&officer&&process)kind='permission';
    else if(assent&&repay.test(s))kind='payment';
    else if(assent&&contract.test(s))kind='contract';
    else if(assent&&(cooperation.test(s)||/同事|同仁|夥伴/.test(actor)&&/換班|調班|交換班/.test(s)))kind='cooperation';
    else if(assent&&process&&!thisPartner&&!/同事|朋友|室友|家人|父母|爸媽|同行|一起申請|陪我|幫我申請/.test(s))kind='permission';
    else if(couple&&isAsk)kind='partner';
    else if(date&&isAsk)kind=thisPartner?'partner':'invitation';
    else if(assent&&officer&&!/私下|私人|朋友|親自|幫我|替我|陪我|跟我|與我|和我|交往/.test(s))kind='permission';
    else if(assent&&priorTopic&&(continued||/^(?:payment|contract|cooperation)$/.test(priorTopic))&&!process&&!/聘書|職位|業務|訂單/.test(s)
         &&!/調動|調職|見家長|跨年|找工作|開會|吃飯|出門|請客|買房|賣房|醫生|看病/.test(s))kind=priorTopic;
    else if(assent&&thisPartner&&!/工作許可|加薪|聘書|職位|業務|訂單/.test(s))kind='partner';
    else if(assent)kind='personal';
    if(kind)rows.push({clause:clause,kind:kind,actor:actor,scope:discussion?'discussion':'action',stance:stance(s)});
    priorTopic=kind||(isIntimate?'intimacy':couple?'partner':process?'permission':authority.test(actor)?'permission':partner.test(actor)?'partner':'');
    priorActor=actor;
  });
  return {rows:rows,intimate:intimate};
}
// END SHARED QUESTION PROFILE
/* 一般題目該用哪一副牌陣，看的是「問哪一類事、想知道什麼」，不是句子裡有沒有某個詞。
   回傳空字串表示交回原本的結構判斷（二選一、多方案、年度、指定牌陣、數字門檻…）。 */
function jySpreadFor(p,q,ctx){
  if(!p||!p.topic||/^(?:binary|multiple)$/.test(ctx.kind)||ctx.mode==='multi_option'||ctx.monthly||ctx.daily)return '';
  if(/^(?:year_review|annual|exhaustive|narrative|deep_overview|comparison|threshold|threshold_timing|bounded_enumeration|enumeration_timing|open_enumeration)$/.test(ctx.shape)||ctx.shape==='location'&&p.ask==='where'||/身心靈|全部攤開|來龍去脈|完整分析/.test(q))return '';
  if(/(?:抽|用|只要|只抽|給我)一張(?:牌|就好)?/.test(q)&&!/(?:各|每人)一張/.test(q))return 'single_card';
  // 只看今明兩天：一到三張就夠，牌多反而看散。
  if(/今天|今晚|今早|今日|明天|明早|明晚|明日/.test(q)&&!/(?:他|她|對方|主管|老闆|朋友).{0,8}(?:怎麼想|在想什麼|為什麼)/.test(q))return /^(?:decision|outcome)$/.test(p.ask)&&/^(?:five_card|)$/.test(ctx.preferred||'')?'three_card':'';
  if(/各方面|各個方面|各領域|每個方面|全面/.test(q))return '';
  // 懷疑背後有人動手腳：要有「看不見的影響」和「身邊的人」這兩個牌位。
  if(/背後.{0,8}(?:有人|搞|說|捅|害)|暗中|(?:有沒有|是不是有?)人.{0,4}(?:搞|害|針對|扯後腿|放話|說我|陷害)|被(?:誰|人)(?:搞|害|陷害)|忽略了什麼|沒(?:有)?看(?:到|見|清)(?:的)?(?:什麼|哪)|(?:外在|周圍|外部)(?:的)?(?:環境|影響)/.test(q))return 'horseshoe';
  var rel=/^(?:love|people|family)$/.test(p.topic),near=p.horizon==='short'||p.horizon==='year';
  var someone=/(?<!其)他(?!們的)|她|對方|男友|女友|男朋友|女朋友|老公|老婆|先生|太太|丈夫|妻子|前任|前夫|前妻|伴侶|另一半|情人|未婚妻|未婚夫|曖昧|暗戀|這個人|這個男|這個女|這位|我們|朋友|同事|主管|上司|老闆|室友|爸|媽|父|母|婆婆|公公|公婆|兒子|女兒|孩子|小孩|哥|姊|姐|弟|妹|閨密|閨蜜|同學|喜歡的?(?:人|對象|男|女)|(?:跟|和|與).{0,6}(?:對象|男生|女生)|這段(?:感情|關係|婚姻)|這份感情|心儀|(?:不|沒)理我|(?:不|沒)回我|冷淡|冷戰|封鎖|在一起/.test(q)&&!/(?:遇到|遇見|找到|出現|認識|有沒有|會有|交到|新的?).{0,8}(?:對象|對的人|另一半|男友|女友|男朋友|女朋友|伴侶|桃花)|桃花|脫單|單身/.test(q);
  // 兩句都在問同一個人、其中一句問心意或怎麼做：一副關係牌就能一起答；兩件不同的事、兩個不同的人，各開一組牌。
  if(ctx.mode==='multi_question'){
    if(ctx.split||ctx.branches>2||!rel||!someone||/各自|分別|各別|每一?個人/.test(q))return '';
    var asked=(ctx.questions||[]).map(function(x){var m=jyQuestionModel(x);return m?m.ask:'outcome';}),events=asked.filter(function(x,i){return /outcome|timing|decision/.test(x)||/同意|答應|願意|肯不肯|接受|拒絕/.test(ctx.questions[i]);}).length;
    return events>=2||ctx.people>1?'':'relationship';
  }
  // 問「他對我有沒有意思」，一定有一個人在那裡，不必等題目寫出他／她。
  if(rel&&(someone||p.ask==='mind'||/對我.{0,4}(?:意思|興趣|好感|感覺|心動)/.test(q))&&p.ask!=='timing')return 'relationship';
  if(p.ask==='timing')return 'timeline';
  if(p.ask==='overview')return near?'timeline':'five_card';
  if(/tree_of_life|celtic_cross|horseshoe/.test(ctx.preferred)&&p.ask!=='outcome')return '';
  return 'five_card';
}
// 一句話問兩三件事（感情跟工作）：一件事一組牌，不用十二宮硬湊。
function jyTopicBranches(q){
  var T=[['感情',/感情|愛情|桃花|姻緣|婚姻/],['工作',/工作|事業|職場/],['財運',/財運|錢財|財務|收入/],['健康',/健康|身體/],['學業',/學業|考運|課業/],['家庭',/家庭|家運|家人/]];
  if(!/和|跟|與|、|及|還有|以及/.test(q)||/[？?].+[？?]/.test(q))return [];
  var hit=T.map(function(t){var m=q.match(t[1]);return m?{name:t[0],at:m.index}:null;}).filter(Boolean).sort(function(a,b){return a.at-b.at;});
  // 「想問工作、感情、健康」：只列了幾件事、沒有寫怎麼樣，一樣是各問各的
  var bare=q.replace(/感情|愛情|桃花|姻緣|婚姻|工作|事業|職場|財運|錢財|財務|收入|健康|身體|學業|學運|課業|考運|家庭|家運|家人/g,'').replace(/今年|明年|後年|最近|近期|上半年|下半年|還有|以及|方面|部分|知道|看看|一下|老師|[的和跟與、及我想請問看幫算這，,。？?！!\s]/g,'').length<2;
  if(hit.length<2||hit.length>3||!bare&&!/運|如何|怎樣|怎麼樣|狀況|發展|順|走勢|會怎|穩定|好轉|起色/.test(q))return [];
  var between=q.slice(hit[0].at,hit[hit.length-1].at);if(!/和|跟|與|、|及|還有|以及/.test(between)||between.length>14)return [];
  // 一整年裡三件事一起問，年度牌陣本來就是分區看的，不必拆成三組。
  if(hit.length>=3&&/今年|明年|後年|整年|一整年|未來一年|這一年|20\d\d/.test(q))return [];
  var when=(q.match(/(?:接下來|未來|這|近)?(?:半年|[一二兩三四五六七八九十半\d]+(?:個月|年))(?:內)?|今年|明年|下半年|上半年|最近|近期/)||[''])[0];
  return hit.map(function(h,i){return {id:'TOPIC_'+(i+1),question:(when?when+'的':'')+h.name,entity:h.name,scope:when};});
}
// 「媽媽的手術會不會順利，還有我自己的工作保不保得住」：沒有問號隔開，一樣是兩件事，各看各的。
function jyMatterBranches(q){
  if(/還是|或是|或者|二選一/.test(q))return [];
  var ASK=/嗎|呢|(.)不\1|會不會|能不能|有沒有|是不是|什麼|怎麼|如何|為何|多久|何時|幾時|哪/;
  var parts=q.split(/[，,。；;？?！!\n]+/).map(function(x){return x.replace(/^\s*(?:還有|另外|以及|而且|順便|再來|也想(?:問|知道)|然後|同時|還想(?:問|知道)|想問|請問)+\s*/,'').trim();}).filter(function(x){return x.length>4&&ASK.test(x);});
  if(parts.length<2||parts.length>4||!/還有|另外|以及|順便|再來|也想|還想|同時/.test(q))return [];
  var seen=[],out=[];
  parts.forEach(function(x){var m=jyQuestionModel(x);if(!m||m.topicP<.5||/^(?:self|thing)$/.test(m.topic)||seen.indexOf(m.topic)>=0)return;seen.push(m.topic);out.push({id:'MATTER_'+(out.length+1),question:x,entity:x.length>12?x.slice(0,12)+'…':x,scope:''});});
  return out.length>=2?out:[];
}
// 每一種方法拿手的角度（理由沒有更貼題的說法時用這句）。
var JY_METHOD_VIEW={tarot:'把處境、阻力和走向分開來看',ootk:'一層一層追這件事的來龍去脈',lenormand:'把最近的人、消息和事情連成一條線',liuyao:'看這件事的助力、阻力和成不成',liuren:'看事情怎麼起頭、怎麼轉、怎麼收',meihua:'看這件事對你是助力還是耗損',yijing:'看現在該進、該守還是該等',oracle:'靜下心求一句提醒',bazi:'看你天生的底子和走到哪一步運',ziwei:'看這件事落在人生的哪一塊',vedic:'看本命和每一段運期',astro:'看星盤和這段時間的行運',compat:'對照兩個人的盤怎麼互相影響',name:'看名字的音、形、義和筆畫',personality:'看你習慣怎麼反應'};
/* 對照表：哪一類事、想知道什麼、多久以後 → 用哪一法（第一個最合適，後面是也可以的）。
   依據是各法本來拿手的題型：命盤看人的底子與一段一段的運；六爻、六壬、梅花占一件事的成敗、應期、失物與行人；
   塔羅、雷諾曼看眼前的處境與人際；易經問進退；靈籤求一句提醒；合盤要兩個人；姓名只看名字。 */
function jyMethodFit(p,q,twoOptions){
  var TOPIC={love:'love',career:'career',business:'business',wealth:'money',health:'health',move:'housing',general:'self'};
  var k=p.asks||{},f=p.facets||{},t=p.topic||(f.legal?'legal':f.lost?'lost':f.study?'study':k.name?'name':f.family?'family':TOPIC[p.domain]||'self'),a=p.ask||(k.timing?'timing':k.choice?'choice':k.dilemma||k.decision?'decision':k.mind?'mind':k.vocation?'vocation':k.why?'why':k.how?'how':k.statement?'statement':k.overall||k.longTerm?'overview':'outcome'),h=p.horizon||'open';
  if(k.vocation&&/statement|how|decision/.test(a)&&!twoOptions)a='vocation';
  var life=h==='life',near=h==='short',pattern=/總是|每次|老是|都遇到|一直(?!沒|不回|不理|在)|一再|反覆/.test(q);
  var partner=/(?<!其)他(?!們的)|她|對方|男友|女友|男朋友|女朋友|老公|老婆|先生|太太|前任|前男友|前女友|伴侶|另一半|情人|未婚妻|未婚夫|對象|曖昧|這個人|這個男|這個女|這位/.test(q)&&!/(?:遇到|找到|出現|認識|有沒有|會有|交到|新).{0,8}(?:對象|對的人|另一半|男友|女友|男朋友|女朋友|伴侶)/.test(q);
  var T=function(r){return ['tarot',r];},L=function(r){return ['lenormand',r||'把最近的互動和消息連起來看'];},Y=function(r){return ['liuyao',r];},R=function(r){return ['liuren',r];},M=function(r){return ['meihua',r||'看做下去對你是助力還是耗損'];},I=function(r){return ['yijing',r||'問進退分寸，看現在適合往前還是先守'];},O=function(r){return ['oracle',r||'想先安下心，求一句提醒'];},B=function(r){return ['bazi',r];},Z=function(r){return ['ziwei',r];},V=function(r){return ['vedic',r||'看每一段運期在推哪件事'];},A=function(r){return ['astro',r||'看星盤和這段時間的行運'];},C=function(r){return ['compat',r||'把兩個人的盤放在一起對照'];},N=['name','名字的事，直接看姓名學'];
  // 題目明講的線索優先
  if(t==='name'||k.name&&/改名|取名|命名|取什麼|筆畫|筆劃|哪個名/.test(q))return [N,B('想知道名字補哪一行，要先看八字喜用')];
  if(/水逆|水星逆行|月亮星座|上升星座|太陽星座|星座/.test(q))return [A('題目提到星座和行星，直接看你的星盤'),V(),T('也可以先看眼前的處境')];
  // 親人或毛孩剛離開：不管字面落在哪一類，都先陪他把放不下的事說出來。
  if(/(?:過世|往生|離世|去世)(?!.{0,6}(?:嗎|會))|(?:爸|媽|父親|母親|爺爺|奶奶|阿公|阿嬤|外公|外婆|先生|老公|老婆|太太|哥|姊|弟|妹|孩子|寶寶|狗|貓|毛孩).{0,8}(?:走了|離開了?我們|離開人世)/.test(q)&&!/託夢|托夢|遺產|官司|卡到|會不會|會走/.test(q)&&!twoOptions)return [T('先把心裡放不下的地方說出來，一塊一塊慢慢看'),O('想求個心安，靜靜求一支籤'),I('看現在該怎麼陪自己走過這一段')];
  if(t==='missing')return [R('找人、問平安，六壬自古就有專門的看法，也看得到往哪個方向找'),Y('起一卦看他現在的狀態和回來的機會'),M('看這件事是有接應還是受阻')];
  if(t==='lost'||f.lost&&t!=='pet')return [R('找東西是六壬的老本行，看它落在哪裡、往哪個方向'),Y('看東西還在不在、找不找得回來'),M('看能不能找回來')];
  if(f.shipping&&!twoOptions)return [L('包裹和消息走到哪一步，雷諾曼看得最直接'),R('看事情卡在哪一段'),Y('看會不會順利到手')];
  if(k.existential&&/什麼(?:樣的)?(?:角色|類型|風格|人)|哪(?:種|一種|類)(?:角色|類型|風格|人)|我的(?:個性|性格|本性)/.test(q)&&!partner)return [['personality','看你習慣怎麼反應、在人群裡站什麼位置'],B('從天生的底子看你的個性'),Z('看命宮的星怎麼影響你待人處事')];
  if((k.twoPeople||f.bond)&&/合夥|搭檔|夥伴|合作|共事|婆婆|媳婦|室友|主管|老闆|同事/.test(q)&&!twoOptions&&!/mind|how|why|where/.test(a)||/(?:跟|和|與).{1,8}(?:長久|長期|一直|適合|適不適合|合不合適).{0,4}(?:共事|合作|合夥|搭檔|做生意)/.test(q)&&!twoOptions)return [C('兩個人合不合拍，把兩張命盤放在一起看最清楚'),T('不用生日，先看兩個人現在的互動'),near?Y('單看眼前這件合作成不成'):B('看你適合跟人合作還是自己做')];
  if(k.guidance&&!twoOptions&&(!/outcome|timing/.test(a)||/一句(?:話|提醒|指引|叮嚀)?|指引|給我.{0,4}(?:提醒|方向|啟示)/.test(q))||t==='spirit'&&!/太歲|本命年/.test(q))return [O(t==='spirit'?'這種說不清的不安，先求一支籤安下心最合適':'想要一句提醒，靜下來求支籤'),T('把心裡卡住的地方攤開來看'),I()];
  if(t==='spirit')return [O('犯太歲、本命年，先求一支籤看該留意什麼'),B('看今年流年和你命盤的關係'),T('看今年的重點在哪')];
  // 今天明天的小事（要不要請假、出不出門）：看眼前，牌少一點、直接一點最好用。
  if(/今天|今晚|今早|今日|明天|明早|明晚|明日|這個?週末/.test(q)&&/^(?:decision|outcome|how|vocation)$/.test(a)&&/適合|適不適合|該不該|要不要|好不好|宜不宜|順不順|順利嗎/.test(q)&&!/^(?:love|people|legal|health|money)$/.test(t)&&!/還是|或是|簽約|面試|考試|手術|開刀|批准|核准|錄取|開庭/.test(q))return [L('今天明天的小事，雷諾曼看得最直接'),M('看現在做下去順不順'),T('兩邊各看一眼')];
  // 治療怎麼選、像詐騙的事、高薪出國，都不替兩邊打分數
  if(twoOptions||a==='choice'&&!f.scam&&!f.lure&&t!=='health')return [T('兩條路擺在一起，各看各的走向'),L('兩邊分開排，看哪一邊的路比較順'),t==='people'||t==='love'||t==='family'?I():M('各看做下去是得還是耗')];
  if(/^(?:love|people|business|housing|thing|money)$/.test(t)&&/outcome|timing/.test(a)&&/(?:回|傳|來|讀)(?:我|他|她)?(?:的)?(?:訊息|簡訊|信|電話|LINE)|會.{0,4}(?:回我|聯絡我|找我|密我|打給我)|已讀|不讀不回/i.test(q))return [L('會不會有回音、消息走到哪一步，雷諾曼看得最直接'),Y('單看這件事會不會成'),T('看對方那一邊現在是什麼狀態')];
  switch(t){
    case 'love':
      if(k.twoPeople||f.bond||/(?:我|我們)?.{0,4}(?:跟|和|與).{1,8}(?:適合|合適|合得來|速配)/.test(q)&&a!=='mind')return [C('兩個人合不合，把兩張命盤放在一起看最清楚'),T('不用生日，先看兩個人現在的互動'),Z('看你在感情裡需要什麼樣的人')];
      if(a==='vocation')return [Z('你的夫妻宮看得出你適合哪一種人'),B('看日支和配偶星'),A()];
      if(a==='timing')return partner&&!life?[Y('一件事什麼時候有轉機，六爻看得到先後'),T('看兩個人中間還卡著什麼'),R('看事情走到哪一步')]:[B('緣分什麼時候來，要看你走到哪一步運'),Z('看夫妻宮逐年的引動'),V()];
      if(a==='why'&&pattern)return [B('同一種狀況一再發生，要從你天生的底子看'),Z('看夫妻宮怎麼影響你選人'),T('看眼前可以從哪裡改')];
      if(a==='overview')return partner?[T('兩個人現在的位置和往後的走向，分開看最清楚'),C('有兩個人的生日，可以看長久的相處'),L()]:near?[T('這幾個月的感情，看眼前的牌最準'),L(),M('看這段時間對你有利還是耗神')]:[B('感情運要看你的命盤和這幾年的流年'),Z('看夫妻宮的星和逐年變化'),T('只想看眼前，也可以抽牌')];
      if(a==='outcome'&&life)return [B('這輩子的姻緣，要看命盤的底子'),Z('看夫妻宮'),V()];
      // 還沒有對象、問緣分來不來：看的是這一年的流年有沒有引動，不是某個人的心意。
      if(a==='outcome'&&!partner&&!near&&/正緣|桃花|脫單|對象|姻緣|緣分|另一半|對的人|真命/.test(q))return [B('緣分今年來不來，看流年有沒有引動你的配偶宮'),Z('看夫妻宮這一年的變化'),T('只想看眼前，也可以抽牌')];
      return [T(a==='mind'?'對方心裡怎麼想、兩個人卡在哪，塔羅有專門的牌位':'感情裡的處境和拉扯，牌位分得最清楚'),a==='outcome'||a==='mind'?Y('單看這件事成不成'):I(),a==='statement'?O():L()];
    case 'people':
      return /是誰|哪個人|誰(?:在|去|把|跟)/.test(q)?[R('問是誰、在哪，六壬看得到對方的樣子'),T('看這個人和你的關係'),L()]:[T('人和人之間的事，先看彼此的位置和卡住的地方'),a==='outcome'||a==='mind'?Y('看對方那一邊是幫你還是擋你'):I(),L()];
    case 'family':
      return a==='outcome'||a==='timing'?[Y('家裡這件事會怎麼發展，起一卦看得最直接'),T('看每個人各自站在什麼位置'),O()]:[T('家人之間的事，先看彼此的位置和卡住的地方'),I(),O()];
    case 'career':
      if(a==='outcome'&&/(?:工作|職位|公司|環境|這一行|行業).{0,4}(?:適合|適不適合|合適|合不合)(?:我|自己)?/.test(q)&&!near)return [B('這份工作合不合你，要從你天生的底子看'),Z('看官祿宮，你在什麼環境比較發揮得開'),T('只看眼前卡在哪，也可以抽牌')];
      if(a==='vocation'||/適合(?:當|做|走|往)|適不適合(?:當|做|走)/.test(q)&&a!=='choice')return [B('適合走哪一行，要看你天生的底子'),Z('官祿宮看得出你在工作上怎麼發揮'),A('看事業的方位和天賦')];
      if(a==='outcome')return life?[B('長遠的事業，看命盤和大運'),Z('看官祿宮'),V()]:[Y('一件具體的事成不成，六爻看得最直接'),L('把面試、通知、人事這些消息連起來看'),T('看你和這個位子之間還差什麼')];
      if(a==='timing')return /通知|面試|錄取|offer|調動|調職|升遷|升職|加薪|復職|轉正|報到/.test(q)&&!life?[Y('有沒有下文、快還是慢，六爻看得到'),R('看事情卡在哪一段'),B('看你走到哪一步運')]:[B('什麼時候轉好，要看你走的運'),Z('看官祿宮逐年的變化'),Y('只問眼前這一件，也可以起卦')];
      if(a==='overview'||a==='why'&&pattern)return near?[T('這幾個月的工作，看眼前的牌最準'),L(),M()]:[B('工作運要看你的命盤和這幾年的流年'),Z('看官祿宮逐年的變化'),T('只想看眼前，也可以抽牌')];
      if(a==='decision'&&life)return [B('要不要長久做下去，先看這條路合不合你的底子'),Z('看官祿宮合不合這條路'),T('看現在走和留各要付出什麼')];
      return [T(a==='statement'?'先把你現在卡住的地方攤開來看':a==='mind'?'主管、同事怎麼看你，牌位可以分開看':'走或留、怎麼做，先看阻力在哪、代價是什麼'),I(),a==='decision'?M():a==='statement'?O():L()];
    case 'study':
      if(a==='vocation')return [B('適合讀什麼，看你天生的長處'),Z('看命宮和官祿宮'),A()];
      if(a==='outcome'||a==='timing')return [Y('考得上考不上，六爻有專門看考試的取法'),M('看這次是有接應還是受阻'),life?B('看哪幾年考運比較好'):T('看你現在差在哪')];
      if(a==='overview'&&!near)return [B('看今年流年對考運的影響'),Z('看文昌文曲和官祿宮'),T('只看眼前也可以抽牌')];
      return [T('先看你現在卡在哪、力氣該放在哪'),I(),O()];
    case 'business':
      if(a==='vocation'||life||/適合(?:做生意|創業|當老闆|開店)|(?:開店|創業|做生意|開[^，,]{1,8}店|擺攤)[^？?]{0,4}適(?:合|不適合)/.test(q)||a==='decision'&&/一直|堅持|長期/.test(q))return [B('能不能長久做生意，看你命盤裡的財和能力怎麼搭'),Z('看財帛宮和官祿宮'),T('看眼前這一步值不值得')];
      if(a==='outcome'||a==='timing')return [Y('這筆生意成不成、何時進帳，六爻看財最直接'),L('把客人、訂單、付款的消息連起來看'),M()];
      if(a==='overview'&&!near)return [B('生意的起伏要看你走的運'),Z('看財帛宮逐年的變化'),T('只看這一陣子也可以抽牌')];
      return [T('先看生意卡在哪、下一步的代價'),a==='decision'?Y('看這一步進財還是耗財'):L('把客人、通路、錢分開來看'),M()];
    case 'money':
      if(a==='vocation'||life||a==='why'||a==='overview'&&!near)return [B('錢留不留得住，看你命盤裡財星和自己的力氣'),Z('看財帛宮和田宅宮'),T('看眼前可以先改哪一件事')];
      if(a==='outcome'||a==='timing')return [Y('一筆錢進不進得來，六爻看財最直接'),R('看事情卡在誰那裡'),L('把對方、消息、錢連起來看')];
      return [T('先看風險和代價在哪'),a==='decision'?Y('看這筆錢出去是得是失'):I(),M()];
    case 'housing':
      if(a==='vocation')return [B('適合的方位，看你命盤缺什麼'),Z('看田宅宮和遷移宮'),I()];
      if((a==='timing'||/哪一?年|幾歲/.test(q))&&!near&&!/賣|這間|這戶|這棟|過戶|交屋|核貸/.test(q))return [B('什麼時候適合置產，看你走到哪一步運'),Z('看田宅宮逐年的變化'),Y('已經有看中的房子，就起卦看那一間')];
      if(a==='outcome'||a==='timing'||a==='why'||a==='overview')return [Y('房子的事，六爻有專門的取法'),M('看這件事順不順'),T('看你和這個地方合不合拍')];
      return [T('先看這一步的代價和之後的走向'),a==='decision'?Y('看這間房子跟你合不合'):I(),M()];
    case 'abroad':
      if(a==='vocation'||life||a==='overview'&&!near)return [Z('遷移宮看得出你在外地順不順'),A('換個地方生活，星盤可以另外排當地的盤'),B('看你往哪個方向走比較得力')];
      if(a==='outcome'||a==='timing'||a==='overview')return [/平安|安全|旅行|旅遊|航班|班機|飛|轉機|出差|出國玩|玩/.test(q)?R('出門在外、路上平不平安，六壬看得最清楚'):Y('申請、簽證這類事成不成，六爻看得最直接'),Y('看這件事成不成'),M()];
      return [T('走和留各要付出什麼，牌位分開看'),I(),A('換個地方生活，可以另外排當地的盤')];
    case 'health':
      if(a==='overview'&&!near)return [B('只看體質和這幾年要留意的節奏，身體的狀況以醫師檢查為準'),Z('看疾厄宮提醒哪裡要多照顧'),O()];
      if(a==='outcome'||a==='timing')return [Y('起一卦看這段過程的助力和阻力，病情一定以醫師的判斷為準'),O('等結果的時候心裡不安，可以先求一支籤'),T('看你自己現在最需要被照顧的是什麼')];
      return [T('先照顧你現在的心情和負擔，治療的決定要跟醫師談'),O(),I()];
    case 'legal':
      return /how|why|statement/.test(a)?[T('先看清楚局勢和你能動的一步'),Y('看你和對方誰比較站得住'),I()]:[Y('官司和糾紛，六爻把你和對方分開來看強弱'),R('看事情怎麼收尾'),a==='decision'?T('看提出去之後的代價'):M('看對你有利還是不利')];
    case 'pet':
      return (a==='outcome'||a==='timing')?[Y('毛孩的狀況，起一卦看這段過程順不順，生病一定要先看獸醫'),T('看牠和你之間現在最需要什麼'),O()]:[T('毛孩的心情和你該怎麼做，牌位可以分開看'),O('捨不得、放不下，求一支籤陪陪自己'),L()];
    case 'thing':
      return /outcome|timing/.test(a)?[Y('一件具體的事成不成，六爻看得最直接'),M('看這件事順不順'),L()]:[T('先看這一步的代價和走向'),M(),I()];
    default:
      if(k.existential||a==='vocation')return [B('想弄懂自己，先看天生的底子和走過的運'),Z('看命宮和身宮怎麼影響你過日子'),['personality','看你習慣怎麼反應、在哪裡容易卡住']];
      if(near&&/注意|留意|小心|提醒|重點|適合/.test(q))return [T('這段時間該留意什麼，抽牌看得最直接'),O(),L()];
      if(a==='overview'||a==='timing'||a==='outcome')return near?[T('這段時間的重點，抽牌看得最直接'),O(),L()]:[B('整體的運勢，看你的命盤和走到哪一步運'),Z('十二宮可以一塊一塊看'),A()];
      if(a==='why'&&pattern)return [B('同樣的事一再發生，要從你天生的底子看'),T('看眼前可以從哪裡改'),Z('看命宮和福德宮')];
      return [T('先把心裡卡住的地方攤開來看，再找能動的第一步'),O(),I()];
  }
}
// 已經坐在某一席的人，這一席答得了就不勸他換。
function jyMethodCanAnswer(id,p,fit){
  if(fit.some(function(r){return r[0]===id;}))return true;
  var t=p.topic||'',a=p.ask||'outcome',h=p.horizon||'open',natal=/bazi|ziwei|vedic|astro/.test(id);
  if(id==='name'||id==='compat'||id==='personality')return false;
  if(t==='name'||t==='lost'||t==='missing')return id==='meihua'||id==='liuyao'||id==='liuren';
  if(natal)return /^(?:love|career|study|business|money|self|health|abroad|housing)$/.test(t)&&(h==='life'||h==='year'||/overview|timing|vocation|why/.test(a)&&h!=='short');
  if(id==='liuyao'||id==='liuren'||id==='meihua')return /outcome|timing|decision|where/.test(a)&&h!=='life';
  if(id==='tarot'||id==='ootk'||id==='lenormand')return !(h==='life'&&/overview|vocation|timing/.test(a));
  if(id==='yijing'||id==='oracle')return !/vocation|where|choice/.test(a)&&!(h==='life'&&/overview|timing/.test(a));
  return false;
}
function recommendReadingSystem(question, options) {
  var q=String(question||'').trim(), plan=analyzeReadingQuestion(q), opts=options||{}, current=opts.current||null;
  if(!q)return {system:null,label:'',reason:'輸入問題後推薦',plan:plan,alternatives:[]};
  var rules=[['lenormand','雷諾曼',/雷諾曼|雷诺曼|lenormand/i],['tarot','塔羅',/塔羅|塔罗|tarot|RWS|Book\s*T|Golden\s*Dawn|黃金黎明|黄金黎明|偉特|韋特|韦特|托特/i],['ootk','開鑰之法',/(?:塔羅|塔罗)?開鑰|(?:塔羅|塔罗)?开钥|Opening\s*of\s*the\s*Key|OOTK/i],['personality','靜月五軸人格',/(?:靜月)?五軸人格|五轴人格/],['liuren','大六壬',/大六壬|六壬/],['name','姓名學',/姓名學|姓名学|姓名筆畫|五格/],['compat','合盤',/合盤|合盘|合婚|八字合/],['oracle','靈籤',/(?:觀音|媽祖|妈祖|關帝|关帝|月老|雷雨師)?(?:靈籤|灵签|求籤|求签|籤詩|签诗|抽.{0,2}籤|抽.{0,2}签|求.{0,2}籤|問.{0,2}籤)/],['meihua','梅花易數',/梅花|(?:時間|数字|數字|報數|报数)起卦/],['liuyao','六爻占卜',/六爻|六卦|納甲|纳甲|文王卦|(?<!時間|數字|数字|報數|报数)起卦|搖卦|摇卦|金錢卦|金钱卦/],['yijing','易經占卜',/易經|易经|周易|卦爻辭|卦爻辞|蓍草|揲蓍|大衍筮法/],['ziwei','紫微斗數',/紫微/],['bazi','八字',/八字|四柱|大運|大运/],['vedic','印度占星',/印度占星|吠陀占星|Jyotish|Vedic/i],['astro','西洋占星',/西洋占星|西方占星|Western astrology|星盤|星盘|占星|行星|上升星座/i]];
  var LABEL={lenormand:'雷諾曼',tarot:'塔羅',oracle:'靈籤',meihua:'梅花易數',liuyao:'六爻占卜',liuren:'大六壬',yijing:'易經占卜',ziwei:'紫微斗數',bazi:'八字',vedic:'印度占星',astro:'西洋占星',name:'姓名學',compat:'合盤',ootk:'開鑰之法',personality:'五軸'};
  var BIRTH={bazi:true,ziwei:true,vedic:true,astro:true,compat:true,personality:true};
  var requests=[],exclusions={};
  q.split(/[，,。；;！？?\n]/).forEach(function(clause,order){
    rules.forEach(function(rule){if(rule[0]==='astro'&&/印度占星|吠陀占星|Jyotish|Vedic/i.test(clause)&&!/西洋|西方|Western/i.test(clause))return;var m=clause.match(rule[2]);if(!m)return;var before=clause.slice(0,m.index);
      if(/以前|上次|之前|曾經/.test(before))return;
      if(/(?:不要(?:用|使用)?|不用|不使用|不想用|別用|排除)\s*$/.test(before)){exclusions[rule[0]]=true;return;}
      if(!before.trim()||/(?:用|使用|採用|改用|想用|請)\s*$/.test(before)){delete exclusions[rule[0]];requests.push({rule:rule,order:order,at:m.index});}
    });
  });
  requests.sort(function(a,b){return a.order-b.order||a.at-b.at;});
  requests=requests.filter(function(r){return !exclusions[r.rule[0]];});
  var explicit=requests.length?requests[requests.length-1].rule:null;
  // ── 2026-12-26 改寫：原本是幾十條「看到什麼加幾分」，加到最後常把失蹤推去八字、把主管的事說成生意。
  // 現在先看清楚三件事：哪一類事、想知道什麼、問多久以後的事，再查 jyMethodFit 的對照表。
  var prof=jyQuestionProfile(q),ak=prof.asks,fit=jyMethodFit(prof,q,!!(plan&&plan.options&&plan.options.length>=2));
  var f={longTerm:ak.longTerm,overall:ak.overall,event:ak.event,shortTime:ak.shortTime,timing:ak.timing,mind:ak.mind,interact:ak.interact,
    choice:!!(plan&&plan.options&&plan.options.length>=2)||ak.choice,decision:ak.decision||ak.dilemma,why:ak.why,how:ak.how,guidance:ak.guidance,name:ak.name,twoPeople:ak.twoPeople,
    business:prof.domain==='business',money:prof.domain==='wealth',health:prof.domain==='health',work:prof.domain==='career',thirdPerson:ak.thirdPerson,vocation:ak.vocation,destiny:ak.destiny};
  var score={},why={};Object.keys(LABEL).forEach(function(k){score[k]=0;});
  fit.forEach(function(row,i){score[row[0]]=[20,14,10,7,5][i]||3;why[row[0]]=row[1];});
  function add(id,n,text){score[id]+=n;if(text)why[id]=text;}
  // 工具限制
  if(exclusions.bazi)score.bazi=-99;Object.keys(exclusions).forEach(function(k){score[k]=-99;});
  var noBirth=opts.noBirthData||/(?:沒有|不知道|不清楚|不提供|不想提供|缺少|不方便提供)(?:(?:對方|彼此|自己|我|他|她|另一半|男友|女友|伴侶)的?)?(?:生辰|出生資料|出生日期|生日|八字)/.test(q);
  if(noBirth){
    Object.keys(BIRTH).forEach(function(k){score[k]=-99;});
    if(explicit&&BIRTH[explicit[0]])explicit=null;
    if(!exclusions.tarot)add('tarot',1,'不用出生資料，可從當下的處境與選擇切入');
  }
  var ranked=Object.keys(score).filter(function(k){return score[k]>-50;}).sort(function(a,b){return score[b]-score[a];});
  var top=ranked[0],result;
  if(!top&&!explicit)return {system:null,label:'',reason:'請放寬一項選法限制',plan:plan,alternatives:[]};
  if(explicit)result={system:explicit[0],label:explicit[1],reason:'依你明確指定的解讀系統',explicit:true};
  else result={system:top,label:LABEL[top],reason:why[top]||'這類問題用它最直接',explicit:false};
  // 現在正在用的工具：答得了這一題就不要趕人走。
  var cur=current&&score[current]!=null?current:null;
  if(cur&&!explicit&&score[cur]>-50){
    var able=cur===top||jyMethodCanAnswer(cur,prof,fit);
    result.stay=able?{system:cur,label:LABEL[cur],reason:cur===top?'這題用'+LABEL[cur]+'就合適':'這題用'+LABEL[cur]+'也可以，'+(why[cur]||JY_METHOD_VIEW[cur])}:null;
    // 同一類的方法看的是同一件事，不必把人從紫微趕去八字、從梅花趕去六爻。
    var FAMILY=[['bazi','ziwei','astro','vedic'],['liuyao','liuren','meihua','yijing'],['tarot','ootk']];
    if(able&&cur!==top&&FAMILY.some(function(g){return g.indexOf(cur)>=0&&g.indexOf(top)>=0;})&&!(cur==='yijing'&&/lost|missing/.test(prof.topic))){result.sameFamilyAs=top;result.system=cur;result.label=LABEL[cur];result.reason=why[cur]||JY_METHOD_VIEW[cur];top=cur;result.stay={system:cur,label:LABEL[cur],reason:'這題用'+LABEL[cur]+'就合適'};}
  }
  result.alternatives=ranked.filter(function(k){return k!==result.system&&score[k]>=2;}).slice(0,2).map(function(k){return {system:k,label:LABEL[k],reason:why[k]||'',birthDataRequired:!!BIRTH[k]};});
  result.birthDataRequired=!!BIRTH[result.system];
  result.scores=score;result.excludedSystems=Object.keys(exclusions);result.plan=plan;result.features=f;
  result.readingMode=result.system==='tarot'?(function(){var asked=function(re){var m=q.match(re);return !!m&&!/(?:不要(?:用|使用)?|不用|不使用|別用|排除)\s*$/.test(q.slice(0,m.index));};/* 值須與塔羅讀法模組一致：gd_book_t／mathers_1888／rws_reversals */return asked(/Book\s*T|Golden\s*Dawn|黃金黎明|黄金黎明/i)?'gd_book_t':asked(/Mathers|馬瑟斯|麥瑟斯/i)?'mathers_1888':'rws_reversals';})():null;
  return result;
}
