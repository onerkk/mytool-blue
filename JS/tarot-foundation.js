/*! tarot-foundation.js — Tarot v104 method-data foundation
 * 單一真相來源：問題型別化、觀測需求、牌陣能力、動態牌位綁定與自動路由。
 * 牌義不在本檔；Book T 由 golden-dawn-tarot.js 提供；RWS 正逆位由 tarot-reading.js 處理。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.JYTarotFoundation = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  var VERSION = '104.3.1';
  var SCHEMA = 'jy.tarot.foundation/6';

  function text(v) { return v == null ? '' : String(v).trim(); }
  function clone(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
  function pad(n, w) { return String(n).padStart(w, '0'); }
  function range(a, b) { var out=[]; for(var i=a;i<b;i+=1) out.push(i); return out; }
  function mirrorPairs(start, count) { var out=[]; for(var i=0;i<Math.floor(count/2);i+=1) out.push([start+i,start+count-1-i]); return out; }
  function parallelPairs(left,right,reverse){var out=[];for(var i=0;i<11;i+=1)out.push([left+i,right+(reverse?10-i:i)]);return out;}
  function uniq(arr, keyFn) {
    var seen=Object.create(null), out=[];
    (arr||[]).forEach(function(v){ var k=keyFn?keyFn(v):(typeof v==='string'?v:JSON.stringify(v)); if(!seen[k]){seen[k]=1;out.push(v);} });
    return out;
  }
  function setOf(arr){var s=Object.create(null);(arr||[]).forEach(function(x){s[x]=1;});return s;}
  function hasAll(have, need){var h=setOf(have);return (need||[]).every(function(x){return !!h[x];});}
  function difference(a,b){var bs=setOf(b);return (a||[]).filter(function(x){return !bs[x];});}
  function normalize(q) {
    q=text(q).replace(/(?:嗎|呢)?[？?]\s*(?=還是|或是|或者)/g,'，'); try{if(q.normalize)q=q.normalize('NFKC');}catch(_e){}
    var map={
      '为什么':'為什麼','为何':'為何','什么时候':'什麼時候','关系':'關係','选择':'選擇','还是':'還是','整体':'整體','发展':'發展','事业':'事業','财运':'財運','结果':'結果','复合':'復合','对象':'對象','对方':'對方','问题':'問題','建议':'建議','阻碍':'阻礙','未来':'未來','现在':'現在','过去':'過去','职业':'職業','离职':'離職','创业':'創業','全年':'全年','运势':'運勢','营业额':'營業額','营收':'營收','利润':'利潤','这月':'這月','这个月':'這個月','下个月':'下個月','本月':'本月'
    };
    Object.keys(map).forEach(function(k){q=q.split(k).join(map[k]);});
    var personMap={'现任':'現任','会':'會','出现':'出現','肉体':'肉體','吗':'嗎','几岁':'幾歲','年龄':'年齡','年纪':'年紀','年轻':'年輕','年长':'年長'};
    Object.keys(personMap).forEach(function(k){q=q.split(k).join(personMap[k]);});
    return q.replace(/\r?\n+/g,'；').replace(/[\u3000\t]+/g,' ').replace(/\s+/g,' ').trim();
  }
  function dateParts(value) {
    // A civil date is not a UTC midnight. Preserve the stated day in every TZ.
    var civil=typeof value==='string'&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    var d=civil?new Date(Number(civil[1]),Number(civil[2])-1,Number(civil[3]),12):value?new Date(value):new Date();
    if(isNaN(d.getTime()))d=new Date();
    return {date:d,year:d.getFullYear(),month:d.getMonth()+1,day:d.getDate(),iso:d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2)};
  }
  function monthBounds(year,month){var end=new Date(year,month,0).getDate();return {label:year+'年'+month+'月',start:year+'-'+pad(month,2)+'-01',end:year+'-'+pad(month,2)+'-'+pad(end,2)};}
  function addMonths(year,month,offset){var d=new Date(year,month-1+offset,1);return {year:d.getFullYear(),month:d.getMonth()+1};}

  var OBSERVABLES = {existence:'是否存在',
    independent_subjects:'各人物／子題獨立位置', independent_options:'每個選項獨立位置', state:'現況／核心狀態', realization:'成立與否的定性裁決', trajectory:'後續發展傾向', conditional_outcome:'維持條件下的結果',
    bounded_outcome:'明示期限終點的條件性結果', threshold_outcome:'單一指標對固定門檻的跨越', comparison_outcome:'兩個獨立對象或路徑的同尺度比較', enumeration:'列出原句要求的類別／項目', attention_focus:'原句明示需要注意的部分',
    cause:'形成機制', antecedent:'前置影響', obstacle:'阻礙／限制', enabler:'助力／推動力', advice:'可介入行動',
    dyad:'已知雙方與關係通道', temporal_sequence:'相對時間序列', annual_overview:'年度跨領域總覽', domain_coverage:'多領域分隔觀測',
    hidden:'隱藏作用', external:'外在條件', location:'尋物／位置線索', structural_depth:'深層結構', narrative:'長敘事歷程', exhaustive:'廣泛完整程序',
    willingness:'行動意願', event_action:'實際行動', invitation_or_arrangement:'邀約與安排', participant_structure:'明示參與者結構', reported_event:'使用者已報告的具體事件', causal_layers:'背景、機制、結果與金額的因果層次',
    evaluation_outcome:'對象適配評估', relationship_context:'關係現況與互動背景', option_set:'待比較的候選項目', decision_criteria:'選擇標準', action_guidance:'可執行的下一步', threshold_timing:'達到門檻的時間條件', recurrence_context:'原句明示的重複／再次條件', count:'數量指標', amount:'金額指標', rate:'比率指標'
  };

  function methodDef(id,label,count,slots,dignityLines,dependencies,provides,specialties,layoutSource,compatibilityEdges){
    var declared=uniq(provides||[]), hasBindableOutcome=(slots||[]).some(function(slot){return !!slot&&(slot.authority==='outcome'||slot.authority==='bounded_outcome');});
    // 有明示結果位的方法，可把該結果位綁定到使用者提供的截止範圍；這是位置權限，不是額外牌義。
    if(hasBindableOutcome)declared=uniq(declared.concat(['bounded_outcome']));
    return {id:id,label:label,count:count,slots:slots,dignityLines:dignityLines||[],dependencies:dependencies||[],compatibilityEdges:compatibilityEdges||[],provides:declared,specialties:uniq(specialties||[]),layoutSource:layoutSource||'後世觀測布局；不得冒充 Book T 原創'};
  }
  var METHODS = {
    three_card: methodDef('three_card','三牌陣',3,[
      {authority:'antecedent',role:'basis'},{authority:'state',role:'current_state'},{authority:'outcome',role:'conditional_outcome'}
    ],[[0,1,2]],[[0,1,2]],['state','antecedent','trajectory','conditional_outcome','realization'],['simple','yes_no','single_topic']),
    five_card: methodDef('five_card','五牌陣',5,[
      {authority:'state',role:'current_state'},{authority:'cause',role:'cause'},{authority:'obstacle',role:'constraint'},{authority:'advice',role:'intervention'},{authority:'outcome',role:'conditional_outcome'}
    ],[[1,0,2],[3,0,4]],[[1,0,2],[3,2,0,4]],['state','cause','obstacle','enabler','advice','trajectory','conditional_outcome','bounded_outcome','threshold_outcome','realization'],['threshold','bounded','cause','advice','single_domain_year']),
    cross: methodDef('cross','十字牌陣',5,[
      {authority:'state',role:'core_state'},{authority:'interaction_force',role:'crossing_force'},{authority:'antecedent',role:'prior_influence'},{authority:'development',role:'future_tendency'},{authority:'advice',role:'intervention'}
    ],[[2,0,3],[4,0,1]],[[0,1],[2,0,3],[4,0,1]],['state','antecedent','obstacle','enabler','advice','trajectory','realization'],['conflict','stuck']),
    either_or: methodDef('either_or','二選一牌陣',5,[
      {authority:'state',role:'comparison_context'},{authority:'comparison',role:'branch_A_state'},{authority:'comparison',role:'branch_B_state'},{authority:'outcome',role:'branch_A_outcome'},{authority:'outcome',role:'branch_B_outcome'}
    ],[[0,1,3],[0,2,4]],[[0,1,3],[0,2,4]],['state','trajectory','comparison_outcome','conditional_outcome','realization'],['choice','comparison']),
    relationship: methodDef('relationship','關係牌陣',6,[
      {authority:'state',role:'querent_state'},{authority:'person_aggregate',role:'counterpart_state'},{authority:'state',role:'relation_state'},{authority:'obstacle',role:'relation_constraint'},{authority:'advice',role:'intervention'},{authority:'outcome',role:'relation_outcome'}
    ],[[0,2,1],[4,3,2,5]],[[0,1,2],[3,2],[4,3,2,5]],['state','dyad','cause','obstacle','advice','trajectory','conditional_outcome','realization','external'],['dyad','relationship']),
    timeline: methodDef('timeline','時間線牌陣',5,[
      {authority:'antecedent',role:'prior_stage'},{authority:'timeline',role:'near_stage'},{authority:'timeline',role:'turning_point'},{authority:'timeline',role:'later_stage'},{authority:'development',role:'terminal_tendency'}
    ],[[0,1,2,3,4]],[[0,1,2,3,4]],['state','antecedent','trajectory','temporal_sequence','realization'],['timing']),
    horseshoe: methodDef('horseshoe','七張馬蹄形',7,[
      {authority:'antecedent',role:'prior_influence'},{authority:'state',role:'current_state'},{authority:'structural',role:'hidden_influence'},{authority:'advice',role:'intervention'},{authority:'environment',role:'external_condition'},{authority:'obstacle',role:'constraint'},{authority:'outcome',role:'conditional_outcome'}
    ],[[0,1,2,3,4,5,6]],[[0,1,2],[4,5],[3,4,5,6]],['state','antecedent','hidden','external','obstacle','advice','trajectory','conditional_outcome','realization'],['hidden','external','complex_event']),
    celtic_cross: methodDef('celtic_cross','凱爾特十字',10,[
      {authority:'state',role:'core_state'},{authority:'interaction_force',role:'crossing_force'},{authority:'structural',role:'possible_formation'},{authority:'cause',role:'root_mechanism'},{authority:'timeline',role:'receding_stage'},{authority:'timeline',role:'approaching_stage'},{authority:'state',role:'querent_state'},{authority:'environment',role:'external_condition'},{authority:'state',role:'expectation_or_fear'},{authority:'outcome',role:'conditional_outcome'}
    ],[],[[0,1],[3,0,2],[4,0,5],[6,7,8,9],[8,9]],['state','cause','antecedent','hidden','external','obstacle','enabler','advice','trajectory','conditional_outcome','realization','structural_depth'],['deep_overview','single_complex'],undefined,[[0,1]]),
    tree_of_life: methodDef('tree_of_life','生命之樹',10,new Array(9).fill(null).map(function(){return {authority:'structural',role:'qabalistic_layer'};}).concat([{authority:'outcome',role:'material_manifestation'}]),[[1,3,6],[2,4,7],[0,5,8,9]],[[1,3,6],[2,4,7],[0,5,8,9]],['state','cause','advice','hidden','trajectory','realization','structural_depth'],['pattern','spiritual','deep_structure'],'後世卡巴拉觀測布局；不得冒充 Book T 原創占卜程序'),
    zodiac: methodDef('zodiac','黃道十二宮',13,new Array(12).fill(null).map(function(){return {authority:'domain',role:'house_domain'};}).concat([{authority:'synthesis',role:'annual_synthesis'}]),[],[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]],['state','annual_overview','domain_coverage','trajectory','realization','external'],['annual','domains'],'後世占星宮位觀測布局；不得冒充 Book T 原創占卜程序'),
    minor_arcana: methodDef('minor_arcana','小牌牌陣',7,[
      {authority:'state',role:'current_state'},{authority:'cause',role:'cause'},{authority:'obstacle',role:'constraint'},{authority:'environment',role:'external_condition'},{authority:'state',role:'available_resource'},{authority:'advice',role:'intervention'},{authority:'outcome',role:'conditional_outcome'}
    ],[[1,0,2],[3,4,5,6]],[[1,0,2],[3,4,5,6]],['state','cause','obstacle','external','advice','trajectory','conditional_outcome','realization','location'],['practical','location'],'後世觀測布局；牌組限制為小阿卡那，牌義依本次讀牌方式'),
    fifteen_card: methodDef('fifteen_card','金色黎明衍生十五張',15,[
      {authority:'state',role:'core_state'},{authority:'state',role:'core_support'},{authority:'state',role:'core_support'},
      {authority:'development',role:'natural_path'},{authority:'development',role:'alternative_path'},{authority:'advice',role:'decision_basis'},{authority:'structural',role:'uncontrolled_condition'},
      {authority:'development',role:'natural_path'},{authority:'development',role:'alternative_path'},{authority:'advice',role:'decision_basis'},{authority:'structural',role:'uncontrolled_condition'},
      {authority:'development',role:'natural_path'},{authority:'development',role:'alternative_path'},{authority:'advice',role:'decision_basis'},{authority:'structural',role:'uncontrolled_condition'}
    ],[[1,0,2],[3,7,11],[12,8,4],[5,9,13],[6,10,14]],[[1,0,2],[3,7,11],[12,8,4],[5,9,13],[6,10,14]],['state','cause','advice','trajectory','conditional_outcome','comparison_outcome','realization','domain_coverage','hidden','external','structural_depth'],['multi_domain','wide_overview'],'後世金色黎明衍生布局；牌義與尊貴仍鎖定 Book T'),
    mathers_21: methodDef('mathers_21','Mathers 二十一張',21,new Array(21).fill(null).map(function(){return {authority:'structural',role:'ordered_narrative'};}),[range(0,7),range(7,14),range(14,21)],[range(0,7),range(7,14),range(14,21)],['state','antecedent','cause','trajectory','conditional_outcome','realization','narrative','hidden','external'],['narrative'],'Mathers 1888 歷史程序；牌義依選定的 RWS 或 Golden Dawn，不等同1888原書牌義'),
    mathers_66: methodDef('mathers_66','Mathers 第三法・66 張拱形與兩張意外牌',68,new Array(66).fill(null).map(function(){return {authority:'structural',role:'ordered_period_member'};}).concat([{authority:'structural',role:'surprise_left'},{authority:'structural',role:'surprise_right'}]),[range(0,11),range(11,22),range(22,33),range(33,44),range(44,55),range(55,66)],[[0,33],[22,55],[11,44],[66,67]],['state','antecedent','trajectory','conditional_outcome','realization','narrative','exhaustive','hidden','external'],['exhaustive','narrative'],'Mathers 1888 第三法：66 張三時區拱形、從原本保留的 11 張再抽兩張；牌義依本次 RWS 或 Golden Dawn，最後依原文明示首33末66的堆頂政策重排大圓，實算S66、32對及單張65'),
    mathers_horseshoe: methodDef('mathers_horseshoe','Mathers 五十四張',54,new Array(54).fill(null).map(function(){return {authority:'structural',role:'ordered_group'};}),[range(0,26),range(26,43),range(43,54)],[range(0,26),range(26,43),range(43,54)],['state','antecedent','cause','trajectory','conditional_outcome','realization','narrative','exhaustive','domain_coverage','hidden','external'],['exhaustive'],'Mathers 1888 歷史程序；牌義依選定的 RWS 或 Golden Dawn，不等同1888原書牌義'),
    ootk: methodDef('ootk','Opening of the Key 五次操作',null,new Array(5).fill(null).map(function(){return {authority:'stage',role:'operation_stage'};}),[],[],['state','antecedent','cause','obstacle','enabler','advice','trajectory','temporal_sequence','conditional_outcome','bounded_outcome','threshold_outcome','realization','dyad','hidden','external','annual_overview','domain_coverage','structural_depth','narrative','exhaustive'],['ootk','exhaustive'],'Golden Dawn《Book T／Liber T》程序')
  };



  // v101：每個牌陣的「原生讀法協議」。牌義核心與方法拓撲分離：
  // Book T 決定牌的本性與元素尊貴；本協議決定牌位、序列、配對、軸線、分組及結論權限。
  function protocolDef(id, kind, slotMode, summary, phases, structures, conclusionRule, conflictRule, timeRule, sourceNote) {
    return {
      id:id,
      kind:kind,
      slotMode:slotMode,
      summary:summary,
      phases:(phases||[]).slice(),
      structures:clone(structures||[]),
      conclusionRule:conclusionRule,
      conflictRule:conflictRule,
      timeRule:timeRule,
      sourceNote:sourceNote||'',
      pairingIsAdjacency:false,
      causalEdgeIsAdjacency:false,
      fixedReversalDictionary:false
    };
  }

  var METHOD_PROTOCOLS = {
    three_card: protocolDef('three_card','semantic_path','semantic_position',
      '三個明示牌位構成最小事件路徑；每張先在自己的牌位內成義，再讀相鄰與全路徑。',
      ['依三個牌位逐位成義','讀1→2與2→3的相鄰改寫','以1→2→3整體回答原問句'],
      [{type:'ordered_sequence',label:'三牌主線',indices:[0,1,2],elementalDignity:true,instruction:'依實際牌位名稱讀成一條有方向的最小路徑。'}],
      '只有第三張被前端明示為結果／走向時才具有收束權限；仍須受前兩張限定。',
      '單張不得脫離整條路徑翻轉結論；衝突時保留條件與轉折。',
      '牌位只提供相對階段；沒有外部日曆錨時不得換算日期。','現代三牌布局'),
    five_card: protocolDef('five_card','directed_event_graph','semantic_position',
      '現況、原因、阻礙、建議與結果形成有向事件網，不是五張直線故事。',
      ['現況定義問題','原因與阻礙建立形成機制','建議作用於阻礙','結果由前四張共同限定'],
      [{type:'dependency_network',label:'五牌事件網',indices:[0,1,2,3,4],elementalDignity:false,links:[{from:1,to:0,relation:'形成機制影響現況'},{from:2,to:0,bidirectional:true,relation:'主要限制與現況互相作用'},{from:3,to:2,relation:'介入方向作用於限制'},{from:[0,1,2,3],to:4,relation:'前述條件共同限定結果'}],instruction:'這是具名互動網，不是第2張一路走到第5張的時間或因果直線。'}],
      '結果位可作條件性裁決，但不得脫離原因、阻礙與介入條件單獨定案。',
      '阻礙與反證優先限定結果的成立條件，不用吉凶票數。',
      '只有原問句提供期限或牌位明示相對階段時才能談時間。','現代五牌事件布局'),
    cross: protocolDef('cross','cross_axis','semantic_position',
      '核心與交叉力量先形成拉扯，再由過去—核心—未來軸及建議介入。',
      ['核心↔交叉力量','過去影響→核心→後續趨勢','建議接回核心與交叉力量'],
      [{type:'cross',label:'核心交叉',indices:[0,1],elementalDignity:false,instruction:'交叉牌可為助力、阻力、代價或混合作用。'},{type:'axis',label:'發展軸',indices:[2,0,3],elementalDignity:true,instruction:'只讀相對發展，不把未來位自動當最終結果。'}],
      '本法沒有專屬最終結果位；只能對核心拉扯與後續傾向作定性綜合。',
      '核心—交叉的直接張力優先，其他牌只補充來源、走向與介入點。',
      '過去與未來是相對位置，不等於固定日期。','現代十字布局'),
    either_or: protocolDef('either_or','parallel_branches','semantic_position',
      '共同基準與兩條互不混牌的分支構成比較。',
      ['先定共同需求與尺度','各自完成A路徑與B路徑','在同一尺度比較落點、代價與可持續性'],
      [{type:'branch',label:'A路徑',indices:[0,1,3],elementalDignity:true,instruction:'A路徑獨立成句。'},{type:'branch',label:'B路徑',indices:[0,2,4],elementalDignity:true,instruction:'B路徑獨立成句。'}],
      'A、B結果只屬各自分支；不得跨分支拼牌後再宣稱第三條路。',
      '兩路先各自成立，再以同一標準比較；不得抹平各自條件。',
      '沒有明示時間尺度時只比較相對進程。','現代雙路比較布局'),
    relationship: protocolDef('relationship','dyadic_network','semantic_position',
      '問卜者、已知對象／對方作用、關係現況、挑戰、建議與走向形成雙人關係網。',
      ['比較雙方狀態或作用','雙方共同形成關係現況','挑戰與建議改寫關係','走向作條件性收束'],
      [{type:'dyad',label:'雙方—關係機制',indices:[0,1,2],elementalDignity:false,links:[{from:[0,1],to:2,relation:'雙方狀態／作用共同形成關係現況'}],instruction:'已知對象才能具體化；未知對象位只作聚合作用；此三者是語義網，不冒充左右相鄰。'},{type:'dependency_network',label:'挑戰—介入—走向',indices:[2,3,4,5],elementalDignity:false,links:[{from:3,to:2,bidirectional:true,relation:'挑戰改寫關係現況'},{from:4,to:3,relation:'建議作用於挑戰'},{from:[0,1,2,3,4],to:5,relation:'整體條件共同限定走向'}],instruction:'走向須受雙方、關係現況、挑戰與介入共同支撐；不是一條直線。'}],
      '走向位是維持目前互動條件下的關係傾向，不是對方內心的獨立證明。',
      '現實中明示的界線、同意與行為優先於牌面推測。',
      '只提供相對後續；無日曆錨不報日期。','現代關係布局'),
    timeline: protocolDef('timeline','relative_timeline','semantic_position',
      '五張依牌位構成相對時間鏈，重點是階段、觸發與轉換，不是公曆換算。',
      ['前置階段','近期狀態','轉折觸發','轉折後發展','較後段收束'],
      [{type:'ordered_sequence',label:'相對時間線',indices:[0,1,2,3,4],elementalDignity:true,instruction:'每張說明如何改寫前一階段。'}],
      '末位只代表牌陣設定的較後段走向；不等於永久最終命運。',
      '轉折牌的觸發條件優先於抽象快慢判斷。',
      '五個位置不是五天、五月或五年；只有外部錨可細化。','現代相對時間布局'),
    horseshoe: protocolDef('horseshoe','semantic_arc','semantic_position',
      '七個明示牌位沿馬蹄弧形成目前局勢、介入與結果。',
      ['過去→現在→隱藏作用','建議作用於他人／環境與阻礙','前六張共同導向結果'],
      [{type:'ordered_sequence',label:'馬蹄弧',indices:[0,1,2,3,4,5,6],elementalDignity:true,instruction:'依明示牌位順序讀，不把他人位自動具名。'}],
      '結果位可作條件性收束，但必須由前六張共同支撐。',
      '隱藏作用與他人／環境位若未完成實體綁定，不得編造秘密人物。',
      '過去、現在、結果是相對牌位，不自動提供日期。','現代七張馬蹄布局'),
    celtic_cross: protocolDef('celtic_cross','cross_and_staff','semantic_position',
      '先讀核心十字，再讀垂直、時間、本人—環境與希望恐懼—結果等結構。',
      ['核心↔交叉力量','上方可能↔腳下根基','身後→身前','本人↔環境','希望／恐懼校正結果','全盤匯入第十張'],
      [{type:'cross',label:'核心十字',indices:[0,1],elementalDignity:false,instruction:'交叉牌不預設為凶；依牌位語義判助力、阻力或混合。'},{type:'axis',label:'垂直軸',indices:[2,3],elementalDignity:false,instruction:'可能成形與根基互校。'},{type:'axis',label:'時間軸',indices:[4,5],elementalDignity:false,instruction:'相對離開與接近。'},{type:'staff',label:'權杖列',indices:[6,7,8,9],elementalDignity:false,instruction:'本人、環境、希望恐懼與結果依序校正；依語義牌位，不套元素尊貴。'}],
      '第十張是全盤條件下的最終將至；不可只抽第十張定案。',
      '核心十字與根基若強烈反證，第十張須改為附條件而非硬判。',
      '第五、六張只給相對時間；無外部錨不換算日期。','Celtic Cross 後世布局'),
    tree_of_life: protocolDef('tree_of_life','qabalistic_tree','qabalistic_position',
      '每張先在指定質點功能內成義，再讀三柱、成對質點與中柱落地。',
      ['逐質點成義','右柱擴張與左柱界定','成對質點互校','Kether→Tiphareth→Yesod→Malkuth中柱整合'],
      [{type:'pillar',label:'慈悲之柱',indices:[1,3,6],elementalDignity:true,instruction:'擴張與推進作用。'},{type:'pillar',label:'嚴厲之柱',indices:[2,4,7],elementalDignity:true,instruction:'形式、界定與辨析作用。'},{type:'pillar',label:'中柱',indices:[0,5,8,9],elementalDignity:true,instruction:'源頭、核心、基礎與物質落地。'}],
      'Malkuth描述物質落地層；只有牌陣明示作結果時才可作條件性結果，不等於永久命運。',
      '任何單一質點不得凌駕三柱與中軸整合。',
      '質點不是時間單位。','後世 Hermetic Qabalah 生命之樹布局'),
    zodiac: protocolDef('zodiac','house_wheel','domain_position',
      '十二宮各自回答一個生活領域，第十三張只統整全盤主旋律。',
      ['逐宮成義','讀六組對宮軸','依問題聚焦相關宮位與其對宮','第十三張統整但不覆蓋各宮差異'],
      [{type:'house_wheel',label:'十二宮輪',indices:range(0,12),elementalDignity:false,instruction:'宮位是領域通道，不是十二個事件或人物。'},{type:'synthesis',label:'全盤主旋律',indices:[12],elementalDignity:false,instruction:'只統整已成立的宮位命題。'}],
      '第十三張不是萬用結果牌；年度題可統整全年主題，聚焦題只作校正。',
      '對宮衝突須保留兩個領域的交換與代價。',
      '十二宮不是十二個月；除非前端另明示時間映射。','後世占星十二宮布局'),
    minor_arcana: protocolDef('minor_arcana','practical_event_graph','semantic_position',
      '七個實務牌位建立現況、原因、挑戰、環境、資源、建議與結果。',
      ['原因→現況→挑戰','環境與資源接入建議','建議作用後形成結果'],
      [{type:'dependency_network',label:'小牌實務網',indices:[0,1,2,3,4,5,6],elementalDignity:false,links:[{from:1,to:0,relation:'原因影響現況'},{from:2,to:0,bidirectional:true,relation:'挑戰與現況互相作用'},{from:[3,4],to:5,relation:'環境與資源共同限定建議'},{from:[0,1,2,3,4,5],to:6,relation:'全盤條件共同限定結果'}],instruction:'小牌聚焦可觀察流程；這是互動網，不是牌號順序故事。'}],
      '結果位是依建議行動後的條件性結果。',
      '周圍人物位未完成共指時只描述環境作用，不具名。',
      '不以小牌占星分度自行換算日期。','現代小阿卡那專題布局'),
    fifteen_card: protocolDef('fifteen_card','triad_network','triad_member',
      '十五張不是十五個獨立牌位，而是五個三牌組；每組以中牌為主題、兩側牌依元素尊貴與牌義修正。',
      ['核心三牌組2–1–3','自然路徑4–8–12','替代路徑13–9–5','決策依據6–10–14','不可控條件7–11–15','比較五組如何改寫核心'],
      [{type:'triad',label:'核心',indices:[1,0,2],elementalDignity:true,instruction:'中牌1為主題，2與3修正。'},{type:'triad',label:'自然路徑',indices:[3,7,11],elementalDignity:true,instruction:'描述不改變做法時的發展。'},{type:'triad',label:'替代路徑',indices:[12,8,4],elementalDignity:true,instruction:'描述改採其他做法的發展。'},{type:'triad',label:'決策依據',indices:[5,9,13],elementalDignity:true,instruction:'描述心理與決策作用。'},{type:'triad',label:'不可控條件',indices:[6,10,14],elementalDignity:true,instruction:'描述需適應的外在結構。'}],
      '本布局沒有專屬最終結果牌；只能比較自然與替代路徑的整體傾向。',
      '單張或單一三牌組不得覆蓋其他組的反證；路徑保持分離。',
      '三牌組是主題與修飾結構，不自帶近／中／遠時間標籤。','後世 Golden Dawn 衍生十五張布局；非 Book T 開鑰原法'),
    mathers_21: protocolDef('mathers_21','ordered_rows_with_mirror_pairs','sequence_member',
      '二十一張都只是三排序列成員，沒有二十一個獨立牌位。每排由右至左、以代表牌為共同起點讀成連續答案，再讀首尾配對。',
      ['第一排由右至左，從代表牌起讀','第二排由右至左，重新從代表牌起讀','第三排由右至左，重新從代表牌起讀','讀1↔21、2↔20…10↔12','第11張作未配對成員納入全盤','綜合三排主線與配對補充'],
      [{type:'ordered_sequence',label:'第一排',indices:range(0,7),elementalDignity:true,instruction:'由右至左；代表牌在右側作共同起點。'},{type:'ordered_sequence',label:'第二排',indices:range(7,14),elementalDignity:true,instruction:'由右至左；不是第一排的時間續篇。'},{type:'ordered_sequence',label:'第三排',indices:range(14,21),elementalDignity:true,instruction:'由右至左；不是預設的未來／結果排。'},{type:'semantic_pairing',label:'首尾配對',pairs:mirrorPairs(0,21),elementalDignity:false,instruction:'配對補充連續答案省略的細節；配對不是左右相鄰。'},{type:'unpaired_member',label:'未配對第11張',indices:[10],elementalDignity:false,instruction:'仍屬整體答案，不是中心結果牌。'}],
      '本方法可由三排連續答案與配對整體作定性裁決，但沒有專屬結果位。',
      '連續答案是主線；配對用來補充、限定或在多組一致反證時修正主線，單一配對不得翻盤。',
      '三排不自動等於過去、現在、未來，也不提供日期。','S. L. MacGregor Mathers 1888 第二法；牌義依本次讀牌方式，代表牌自動選法另見抽牌紀錄'),
    mathers_66: protocolDef('mathers_66','historical_arch_with_surprises','sequence_member',
      '抽出一張國王／皇后代表牌，按原牌序發66張成拱形包住內三角。過去1–11及34–44、現在23–33及56–66、未來12–22及45–55；每時區各有兩列十一張。結局另由保留的11張抽兩張夾代表牌，方向是右驚奇→代表牌→左驚奇。',
      ['抽出代表牌，發牌序號1–66，另留11張','過去：1–11及34–44','現在：23–33及56–66','未來：12–22及45–55','三時區兩列各作順向及逆向對應；原文過去順向一個牌號疑似排印錯誤','以66↔1至34↔33覆堆頂，再發首33末66的大圓；最後讀S66、圓兩端32對及單張65','從11張未用牌另抽2張，與代表牌組成結論'],
      [{type:'ordered_sequence',label:'過去外弧',indices:range(0,11),elementalDignity:true,instruction:'原書牌號1–11；僅稱過去作用，不自動換算年份。'},{type:'ordered_sequence',label:'過去內弧',indices:range(33,44),elementalDignity:true,instruction:'原書牌號34–44。'},{type:'semantic_pairing',label:'過去同向對應',pairs:parallelPairs(0,33,false),elementalDignity:false,instruction:'1↔34至11↔44，原文某一中間牌號疑似排印錯誤，採明示範圍的等長對應。'},{type:'semantic_pairing',label:'過去反向對應',pairs:parallelPairs(0,33,true),elementalDignity:false,instruction:'1↔44至11↔34。'},{type:'ordered_sequence',label:'現在外弧',indices:range(22,33),elementalDignity:true,instruction:'原書23–33。'},{type:'ordered_sequence',label:'現在內弧',indices:range(55,66),elementalDignity:true,instruction:'原書56–66。'},{type:'semantic_pairing',label:'現在同向對應',pairs:parallelPairs(22,55,false),elementalDignity:false,instruction:'23↔56至33↔66。'},{type:'semantic_pairing',label:'現在反向對應',pairs:parallelPairs(22,55,true),elementalDignity:false,instruction:'23↔66至33↔56。'},{type:'ordered_sequence',label:'未來外弧',indices:range(11,22),elementalDignity:true,instruction:'原書12–22。'},{type:'ordered_sequence',label:'未來內弧',indices:range(44,55),elementalDignity:true,instruction:'原書45–55。'},{type:'semantic_pairing',label:'未來同向對應',pairs:parallelPairs(11,44,false),elementalDignity:false,instruction:'12↔45至22↔55。'},{type:'semantic_pairing',label:'未來反向對應',pairs:parallelPairs(11,44,true),elementalDignity:false,instruction:'12↔55至22↔45。'},{type:'semantic_pairing',label:'66張末輪核對',pairs:mirrorPairs(0,66),elementalDignity:false,instruction:'原文66↔1至34↔33；逐張覆在堆頂後重發大圓，不把本輪配對當最末閱讀。'},{type:'significator_pair',label:'大圓起讀S與原66',indices:[65],elementalDignity:false,instruction:'代表牌獨立記錄；末圈首33末66。'},{type:'semantic_pairing',label:'大圓最末原序配對',pairs:range(0,32).map(function(i){return [32+i,i];}),elementalDignity:false,instruction:'S66後，33與1、34與2…32組，不當元素相鄰。'},{type:'unpaired_member',label:'大圓最末單張原65',indices:[64],elementalDignity:false,instruction:'保留最後未配對成員，不擅自當獨立結果位。'},{type:'ordered_sequence',label:'意外結局',indices:[67,66],elementalDignity:false,instruction:'資料67是左驚奇，68是右驚奇；讀右驚奇→獨立代表牌→左驚奇，不把驚奇牌混入原66張。'}],
      '僅兩張從保留牌另抽的意外牌與代表牌組成明示結語；未來弧是條件性發展，不是精確應期。',
      '先讀各時區內連續兩弧，再以兩弧同向／反向對應調整；驚奇牌只做結局修正，不冒充過去或現在的獨立證據。',
      '過去／現在／未來是原書的相對分類，不自行預言具體日期。','S. L. MacGregor Mathers 1888 第三法；末圈按堆頂約束與明示首33末66實排；最末按33與1、34與2的原序遞進政策，牌義採本次選定系統'),
    mathers_horseshoe: protocolDef('mathers_horseshoe','ordered_groups_with_mirror_pairs','sequence_member',
      '五十四張都只是A、C、E三組馬蹄序列成員，沒有五十四個獨立牌位。每組先由右至左形成connected answer，再由外向內配對；A、C、E依序讀，F組不讀。',
      ['A組26張由右至左形成第一個連續答案','A1↔A26至A13↔A14配對補充','C組17張同法，C9為未配對成員','E組11張同法，E6為未配對成員','比較C、E如何補充、修正或限定A，但不賦予時間／結果名稱'],
      [{type:'ordered_sequence',label:'A組',indices:range(0,26),elementalDignity:true,instruction:'由右至左讀成connected answer。'},{type:'semantic_pairing',label:'A組配對',pairs:mirrorPairs(0,26),elementalDignity:false,instruction:'A1↔A26至A13↔A14；配對不是元素相鄰。'},{type:'ordered_sequence',label:'C組',indices:range(26,43),elementalDignity:true,instruction:'由右至左讀成第二個connected answer。'},{type:'semantic_pairing',label:'C組配對',pairs:mirrorPairs(26,17),elementalDignity:false,instruction:'C1↔C17至C8↔C10；C9未配對。'},{type:'ordered_sequence',label:'E組',indices:range(43,54),elementalDignity:true,instruction:'由右至左讀成第三個connected answer。'},{type:'semantic_pairing',label:'E組配對',pairs:mirrorPairs(43,11),elementalDignity:false,instruction:'E1↔E11至E5↔E7；E6未配對。'}],
      '本方法以三組完整答案作定性綜合；A、C、E沒有原典授權的過去／現在／未來或最終結果身份。',
      '每組連續答案是主線，該組配對補細節；後組只能補充、修正或限定前組，不能把跨組單牌拼成新句。',
      '牌組先後不是時間軸，牌張數與配對數也不是日期。','S. L. MacGregor Mathers 1888 第一法；牌義依本次讀牌方式'),
    ootk: protocolDef('ootk','five_operation_procedure','procedure_stage',
      'Book T 開鑰之法是五次獨立洗牌與程序操作，不是一般牌陣，也不得與Mathers馬蹄法混用。',
      ['第一次：YHVH四堆、落點驗題、計數故事、配對故事','第二次：十二宮預選主宮／相近宮、計數與配對','第三次：十二星座預選落點、計數與配對','第四次：代表牌後方三十六牌環、計數與配對','第五次：生命之樹十堆、計數與配對、最終結果'],
      [],
      '只有第五次操作具有原典明示的Final Result權限；前四次依各自階段作用。',
      '每次操作先獨立成階段結論；跨操作只能承接階段摘要，不拼接不同操作的單牌。',
      '第四次三十六牌環不是月份或旬位；無外部錨不得換算日期。','Golden Dawn Book T Opening of the Key')
  };

  // v103: interpretation depth belongs to each method, not a single generic paragraph.
  var READING_PLANS = {
  "three_card": [
    "先用一句話確認這三個牌位在本次實際代表什麼。本站預設是既有基礎、核心現況、維持現狀的走向，不是抽完後再改成身心靈或三種選項。",
    "第1張解釋哪種既有條件帶到現在；第2張是目前正在作用的矛盾或資源；第3張解釋這種互動持續時的發展。每張都須參與完整答案。",
    "比較1→2與2→3的變化：是同一傾向累積、轉折，還是表面改善但條件未解？指出造成轉向的具體牌義。",
    "是非題給有條件的偏向及最主要反證；沒有專屬建議位時，從已辨識的限制提出可做的一件事，明示這是建議。"
  ],
  "five_card": [
    "先依本次動態牌位確認第2張是原因、助力或年度驅動因素，不能把所有五牌問題都讀成「原因」。",
    "以第1張描述正在困擾使用者的機制，第2張說明它如何形成或受到推動，第3張辨認真正瓶頸及使用者可否控制。",
    "第4張必須對準第3張的具體限制：說明採取何種行動、需要什麼資源、應避免何種過量反應；不只翻成抽象鼓勵。",
    "第5張結合前四張判斷維持目前條件的走向；若討論採取建議後的改善，要標為條件推演，不能宣稱另抽了一個改善後的結果。",
    "收入或門檻題分開需求、現有資源、代價與達成條件，不能用結果牌直接報金額或成功率。"
  ],
  "cross": [
    "先讀1核心與2交叉力量的具體拉扯，分清是外在障礙、內在猶豫，還是某項優勢使用過度。",
    "以3過去影響→1核心→4後續趨勢建立發展脈絡；第3張說已形成的模式，第4張說近期力量開始往哪裡走。",
    "第5張建議回應交叉力量：哪些需要接受、哪些可以協商、哪些要停止？給出與本題相符的操作方式。",
    "本陣沒有獨立最終結果牌。收束應回答如何鬆動僵局及可能走向，不能把第5張建議當必然結局。"
  ],
  "either_or": [
    "先從原問句逐字對齊A、B選項與共同目標；第1張是共同背景。若分支名稱不完整，明示採用的理解，不自行替使用者新增選項。",
    "A路只讀1、2、4；B路只讀1、3、5。兩路分別說明投入方式、主要代價、可能發展，再使用同一組判準比較。",
    "先比較使用者最重視的條件，再比較時間、資源及可逆性；較順利的牌面不一定符合使用者的優先需求。",
    "給出目前較值得考慮的選項及何種條件下會改選另一項。兩路都受限時可提出蒐集資料或暫緩的現實建議，但不得把它寫成已抽出的第三條路。"
  ],
  "relationship": [
    "第1張談使用者在關係中的需要與表達，第2張是對方在互動中的象徵狀態，第3張是雙方實際形成的關係；比較需求與表達是否互相接得住。",
    "第4張挑戰要連回1、2、3：可能是節奏、溝通、承諾、距離或角色壓力；選哪一解釋須有本盤支持，不能只憑牌名指定第三者。",
    "第5張建議以使用者能做、且尊重對方界線的行動落地；第6張受雙方投入與挑戰是否改變所限定。",
    "問愛意時分開好感、持續投入、願意承諾三件事；問不聯絡時比較關係冷卻、生活壓力或互動習慣等與本盤相容的解釋，指出可觀察差異。",
    "不能把一張對方牌當讀心事實。若對方已明確拒絕或保持距離，建議應尊重其表態；分析的目的包含幫使用者取回選擇權。"
  ],
  "timeline": [
    "先確認問題是詢問發展階段，還是要求日曆日期；本陣五張預設只提供相對時間，不是五個固定月份。",
    "依1前置→2近期→3轉折→4後續→5較後段逐步分析，每段說清正在變化的因素，而非為每張各編一件事件。",
    "第3張轉折須翻成可辨識的觸發條件，並檢查第2與第4張是否支持這種轉變；牌面無明確改變時也要如實說明。",
    "給出使用者可觀察的進展訊號和重新評估點；提問有截止日僅限定觀察範圍，不能據此把五張等分成精確日期。"
  ],
  "horseshoe": [
    "先讀1過去、2現在、3隱藏影響，找出使用者原來的理解與可能忽略的條件；隱藏位只是探索線索，不證明有秘密。",
    "第4張是可採取行動，第5張是他人／環境，第6張是障礙；比較行動能否接住外援、避開摩擦，以及何處超出控制。",
    "第7張受前六張限定。若行動位積極但環境與障礙不支持，應說明成本或前置條件，不能只看結果牌報好消息。",
    "七個牌位各交代其本題作用，再把核心盲點、最有效介入與條件性結果串起來；馬蹄形狀本身不提供時間單位。"
  ],
  "celtic_cross": [
    "本次採Waite式編號：1現況、2交叉、3冠頂／目標與潛能、4根基、5漸退影響、6漸入影響、7本人、8環境、9希望／恐懼、10綜合結果。第3與第5位置不要套入別家版本；本站未另置代表牌，勿編造第11張。",
    "1↔2先定核心矛盾；4→1→3比較已成事實與尚未實現的目標，指出真正落差；5→1→6辨認退場與進場的力量。",
    "7↔8比較本人態度與外界回應是否一致；9分辨希望、恐懼或投射，回頭核對1、2、7、8，不能把害怕的情境判成已發生。",
    "10由前九張整合：說明哪幾組支持、哪一組最能反駁、目前採何種有條件的主判。第6張近期和第10張整體結果可以不同，須解釋中間需要改變什麼。",
    "全盤判讀時核對十個牌位的各自功能；正文以核心軸線和會改變裁決的證據組織，不要求逐張逐位報告。末段提出最值得先處理的矛盾、可執行行動和何時重新評估的觀察條件。"
  ],
  "tree_of_life": [
    "這是本站赫密士卡巴拉取向的十質點布局；質點是象徵分析層，不是心理診斷或過去世證據。依資料中的質點與牌位名稱，不混入其他生命之樹排列。",
    "1王冠定位核心方向；2智慧與3理解比較推動力和承載結構；4慈悲與5嚴厲比較擴展、限制及界線；6美麗看整合方式。",
    "7勝利與8光輝比較感受／欲求及語言／思考；9基礎檢視習慣與內在模式如何傳遞；10王國看這些結構如何落到生活實踐。",
    "比較三柱2–4–7、3–5–8及1–6–9–10，不把十質點當十個月份；指出哪一層失衡、哪種資源能接回整合。",
    "反覆模式題要描述「觸發情境—常見反應—代價—可練習的替代行動」，讓使用者檢查是否符合自身經驗。"
  ],
  "zodiac": [
    "逐一讀12個領域：1自我、2個人資源、3學習溝通、4家與根基、5創作戀愛、6日常工作照顧、7伙伴、8共享資源、9遠行信念、10社會角色、11社群願景、12休整與隱性壓力。以實際牌位標示為準。",
    "第13張是跨領域主軸，需從前12張歸納而不是覆蓋它們；每宮至少交代一個和本次問題相關的具體作用。",
    "比較1↔7自我與伙伴、2↔8個人與共享資源、3↔9資訊與觀點、4↔10私人與公共角色、5↔11創作與社群、6↔12日常投入與休整。",
    "選出互相牽動最明顯的領域，說明改善哪一處能帶動另一處；最後排出生活行動的優先順序。",
    "12宮不是12個月份，也不是使用者的實際出生星盤；疾病、死亡和投資收益不能按第6、8、12宮的單牌直接斷定。"
  ],
  "minor_arcana": [
    "本次僅由56張小阿卡那抽取，沒有大牌是牌組設定，不可解釋為問題不重要。",
    "依1現況、2原因、3阻礙辨識日常問題；4外在條件、5可用資源評估能調動的時間、人手與資訊；6行動接回瓶頸，7條件性結果收束。",
    "花色與點數幫助辨別操作、情緒、資訊或物質層面的議題；宮廷牌可代表做事方式、服務窗口或協助角色，需有問題背景支持。",
    "尋物題把牌象轉成待排查的場景特徵，並列出先查最近路線、常放處、聯絡窗口等現實步驟；不宣稱牌已定位某地址或證明遭竊。"
  ],
  "fifteen_card": [
    "嚴格依資料的五個三牌組讀。核心2–1–3先定主題；其他四組分別是4–8–12自然路徑、13–9–5替代路徑、6–10–14決策依據、7–11–15不可控條件。",
    "每組中牌定主題，兩側分別說明如何增強、削弱或限制；元素尊貴須計入兩側彼此的關係，強不等於好、弱不等於壞。十五張都要在組內有作用。",
    "自然與替代兩路依本站抽前設定保持分開，先各自成句，再比較決策依據與不可控條件會讓哪一路更能落地；不可因牌面喜好事後互換路徑。",
    "若兩路相似，指出改變做法仍須面對的共同條件；若兩路相反，指出需要改變哪項行動才成立。這不是五個時間區段，也沒有單獨的最後一張結果牌。",
    "這是本站採用的後世衍生十五張布局，元素規則參考Book T；不得聲稱其布局就是Book T五次開鑰原法或已獲原作者認證。"
  ],
  "mathers_21": [
    "先交代代表牌及實際發牌紀錄，再按資料中三排各七張由右至左讀完整牌句。每排都從同一代表牌重新定位問題，不把三排命名為過去、現在、未來。",
    "三排各自形成一段有主詞、作用、轉折與條件的答案；21張都須在所屬排參與意義，可按相鄰小段合併說明，不能只挑三張當全盤。",
    "依實際序號讀1↔21至10↔12，共10組首尾配對；第11張沒有配對，仍放回第二排序列。配對補充或限定主線，不當相鄰元素線。",
    "綜合三排與配對一致、矛盾的部分，以共同條件回答原問題。沒有抽前時間設定就不為各排指定年份。",
    "此為Mathers 1888第二法布局；本站牌義採本次選定RWS或Book T，屬明示混合用法，不能稱逐字復刻1888原書牌義。"
  ],
  "mathers_66": [
    "先回答原問句，再按過去、現在、未來三時區各22張讀主線；原書時區依序為過去1–11／34–44、現在23–33／56–66、未來12–22／45–55，不能把牌號1–44全部當成過去。",
    "同一時區先串兩段十一張的具體脈絡，再用兩弧同向與反向對照辨認哪個因素延續、哪個被改寫；只展示實際影響主判的關鍵組合，不機械列66張牌義。",
    "第三輪66↔1至34↔33覆在同一堆頂；再實排首33末66大圓。最後讀S66、33與1、34與2等32組及原65單張，完整重排記錄必須與原抽牌逐一核對。",
    "從保留11張抽出的兩張意外牌另置於代表牌左右，讀右驚奇→代表牌→左驚奇形成結語；兩張不是原66張的一部分，也不能充當已發生的現實事件證明。",
    "代表牌若由本站自動選取，明示選法；牌義採本次RWS或Book T系統。過去、現在、未來是相對類別，不自行推算月份日期。"
  ],
  "mathers_horseshoe": [
    "核對實際發牌紀錄為A26、C17、E11，共54張；F24不參與解讀。原文末輪張數存在算術歧義，本站採完整三張組取牌的11／24設定，按這份紀錄讀而不偷偷換牌。",
    "依A→C→E逐組讀由右至左的完整答案，每組用相鄰片段呈現起點、轉折與落點。所有54張納入所屬組，但可合併相同作用，避免54段字典。",
    "每組讀完再由首尾向內配對，A13組、C8組、E5組；C9與E6是未配對成員，仍在各組主線中。",
    "分別說明C、E如何補充、限制或修正A；三組不是三段固定時間，不能跨組抽出喜歡的牌組新故事，也不能把F組拿來補證。",
    "本法的深度在連續答案及配對的相互校驗，最後要收斂到本題的主要困境、條件與可做行動，而不是以張數宣稱更準。"
  ],
  "ootk": [
    "先核對代表牌、提問、各次預選落點與實際完成狀態。第一次主線需問卜者確認；待確認或不適配應如實說明，不能把中止解成凶兆。",
    "第一操作用四堆落點建立當前問題背景，再讀計數與配對。第二操作讀十二宮的發展場域，第三操作讀十二星座的進一步發展；只有實際命中的堆和相近宮紀錄可用。",
    "第四操作讀代表牌後36張環的後段因素；第五操作依十質點堆讀最後整合。五次各自重新洗牌，同牌重現不能當作獨立的現實事件證明。",
    "每次計數故事保留包含起算牌的計數與實際方向，配對故事補充被計數省略的細節；尊貴依所在堆／環的鄰牌，不以計數跳點冒充相鄰。",
    "每一已完成操作都交代它新增了什麼、修正了什麼；跨操作只整合階段結論。只完成前幾次就交付相應範圍，不補造第五次最終結果。"
  ]
};
  // Interpretation focus complements each immutable layout; it never adds slots.
  var COMBINATION_FOCUS = {
    three_card:'綜合時說明既有條件如何經現在這張牌轉成後續走向；第三張若與前兩張反向，找出它表示局勢轉折、原有代價顯現，還是需要另有條件承接。選出最符合三個牌位的主判並解釋取捨。',
    five_card:'把原因／助力、瓶頸與行動連成解決問題的機制：行動位所需的態度或資源是否真的能處理瓶頸？結果位支持的是目前模式繼續，還是有條件的改變？說明關鍵差別，使讀者知道該介入哪一步。',
    cross:'核心與交叉力量共同構成問題，不能把其中一張單獨定成好或壞；先說兩者為何拉扯，再用過去與後續看這種拉扯如何延續，最後說建議會改變哪項力量。',
    either_or:'比較兩條完整路徑各自如何從共同背景出發，而不是比較兩張結果牌的吉凶。以使用者優先目標說明哪一路更能承接、需要付出什麼；若短期與長期取捨不同，明確給出不同目標下的選擇理由。',
    relationship:'先比較兩人的需要與表達方式如何接合，再看共同關係位顯示實際形成什麼互動；挑戰位解釋落差，建議位提供介入，發展位看能否承接。好感、互惠與承諾若不同步，要指出卡在哪一層。',
    timeline:'前置與近期提供轉折的條件，轉折位要說明局勢改變的機制，後兩張用來看變化是否被承接或逐漸耗損。把整段發展講成連貫的過程，再指出最值得觀察的階段訊號。',
    horseshoe:'讓隱藏影響解釋現況中不易察覺的部分，再比較行動、他人／環境和障礙能否互相配合；最後一張的含義須能回應這些具體條件，形成有因有果的整體分析。',
    celtic_cross:'先綜合核心、交叉、基礎與意識層，辨認想要的方向和實際作用是否一致；再用過去／近期、本人／環境、希望恐懼及收束位檢查改變能否落地。希望與結果相反時說明落差如何形成，以本次編號和位置標籤為準。',
    tree_of_life:'十個質點各按資料所列功能讀牌，沿本陣已聲明的結構說明意念、資源、制衡與落實如何連動；跨層矛盾用來找出哪一環節未承接上層條件，而不是把最後位置單獨當結論。',
    zodiac:'先讀每個領域中的實際狀態，再用對宮軸比較彼此需求如何拉扯；第十三張用來整合跨領域共同課題。全景題依領域完整說明，聚焦題則把相關領域的互相影響讀深。',
    minor_arcana:'把日常狀態、成因、阻礙、外在條件與資源串成可操作的情境，再看行動能否處理真正困難；用具體的溝通、時間、人手或資源安排解釋牌義，讓條件性結果可被理解。',
    fifteen_card:'每個三牌組先讀中心與兩側的共同作用，再比較核心局勢、兩條發展路徑、決策依據及不可控條件。替代路徑若較可行，要指出需要改變哪種做法，並檢查不可控條件是否仍會限制它。',
    mathers_21:'每排先由相鄰小段建立連貫句意，加入後牌時重讀前文，看哪裡改變了行動或條件；再用首尾配對檢查三排主線。配對支持與主線矛盾時，先分清說的是機會、代價還是內外不同層面，再形成主次清楚的總判。',
    mathers_66:'過去、現在、未來各自沿外弧與內弧形成答案；每一弧的牌義互相作用，雙弧同向或反向對應會指出延續或轉向。最後用從未用牌另抽的兩張意外牌，結合代表牌收束，不用牌的數量宣稱精準率。',
    mathers_horseshoe:'A、C、E三堆各自形成完整答案，後堆可能補足先前未說清的條件，也可能要求修正起初判斷。說明每堆帶來的新增資訊與配對如何限定它，最後用整個過程回答原題。',
    ootk:'各輪先把計數落點讀成推進與轉折，再看配對補充的資源和代價；跨輪重點是結論如何被加深或修正。有效操作的數量與抽牌順序保持原樣，以實際完成狀態決定本次可交付的分析。'
  };
  Object.keys(READING_PLANS).forEach(function(id){
    if(COMBINATION_FOCUS[id]) READING_PLANS[id].push(COMBINATION_FOCUS[id]);
  });
  var METHOD_REFERENCES = {
  "three_card": [
    "https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/3-card-tarot-spreads-simple-tarot-spreads-organized-by-layout"
  ],
  "either_or": [
    "https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/making-tough-choices-a-5-card-tarot-spread-for-decision-making"
  ],
  "relationship": [
    "https://biddytarot.com/blog/relationship-check-in-tarot-spread/"
  ],
  "celtic_cross": [
    "https://sacred-texts.com/tarot/pkt/pkt0307.htm",
    "https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/the-celtic-cross-tarot-spread-exploring-the-classic-10-card-tarot-spread"
  ],
  "mathers_21": [
    "https://sacred-texts.com/tarot/mathers/mtar04.htm"
  ],
  "mathers_66": [
    "https://sacred-texts.com/tarot/mathers/mtar04.htm"
  ],
  "mathers_horseshoe": [
    "https://sacred-texts.com/tarot/mathers/mtar04.htm"
  ],
  "ootk": [
    "https://sacred-texts.com/oto/lib78.htm"
  ],
  "fifteen_card": [
    "https://sacred-texts.com/oto/lib78.htm"
  ],
  "tree_of_life": [
    "https://sacred-texts.com/oto/lib78.htm"
  ],
  "five_card": [
    "https://www.learntarot.com/less4.htm",
    "https://www.learntarot.com/less18.htm"
  ],
  "cross": [
    "https://www.learntarot.com/less4.htm",
    "https://www.learntarot.com/less18.htm"
  ],
  "timeline": [
    "https://www.learntarot.com/less4.htm",
    "https://www.learntarot.com/less18.htm"
  ],
  "horseshoe": [
    "https://www.learntarot.com/less4.htm",
    "https://www.learntarot.com/less18.htm"
  ],
  "zodiac": [
    "https://www.learntarot.com/less4.htm",
    "https://www.learntarot.com/less18.htm"
  ],
  "minor_arcana": [
    "https://www.learntarot.com/less4.htm",
    "https://www.learntarot.com/less18.htm"
  ]
};
  // Explicitly registered modern layouts. Metadata feeds the picker and actual slots.
  // 題目層的區分（實際行動、邀約、意願、適配評估、關係現況）沒有、也不該有專屬牌位；
  // 由已有牌位回答：是否實現→行動與邀約會不會發生；雙方位／隱藏作用→意願；雙方位或比較結果→適配評估。
  // 不這樣對應，這些題目會被永遠判為「牌陣缺位」，路由選錯陣、提示詞也多一句缺位聲明。
  var DERIVED_OBSERVABLES={event_action:['realization'],invitation_or_arrangement:['realization'],willingness:['dyad','hidden'],evaluation_outcome:['dyad','comparison_outcome'],relationship_context:['dyad']};
  function derivedProvides(provides){var out=(provides||[]).slice();Object.keys(DERIVED_OBSERVABLES).forEach(function(k){if(out.indexOf(k)<0&&DERIVED_OBSERVABLES[k].some(function(src){return out.indexOf(src)>=0;}))out.push(k);});return out;}
  function addModernMethod(id,label,labels,authorities,provides,overview,source){
    var slots=labels.map(function(label,i){return {label:label,authority:authorities[i],role:id+'_'+(i+1)};});
    METHODS[id]=methodDef(id,label,labels.length,slots,[],[],provides,[],source);
    METHODS[id].picker={cn:label,suited:overview,accent:'187,166,223',icon:'fa-layer-group'};
    METHOD_PROTOCOLS[id]=protocolDef(id,'named_positions','semantic_position',overview,
      ['先按抽牌前明示的牌位回答問題，再以主要支持和阻力形成主判'],
      [{type:'semantic_group',label:label,indices:range(0,labels.length),elementalDignity:false,instruction:overview}],
      '只按實際牌位權限收束，不把提醒、身心狀態或月份傾向冒充確定結果。',
      '衝突時指出關鍵條件，不以吉凶張數投票。',
      '依抽牌前綁定的範圍；未明示日期時不補出日曆。',source);
    READING_PLANS[id]=[overview]; METHOD_REFERENCES[id]=[source];
  }
  var simpleSource='https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/3-card-tarot-spreads-simple-tarot-spreads-organized-by-layout';
  addModernMethod('single_card','單牌提醒',['此刻最需要注意的主題'],['advice'],['advice'],'只想聽一句提醒的時候。一張牌只說一件事，不分原因和結果。','https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/seven-daily-tarot-spreads-to-add-to-your-tarot-practice-this-year');
  addModernMethod('action_three','現況・行動・結果',['現在的處境','你能做的','做了之後會怎樣'],['state','advice','outcome'],['state','advice','trajectory','conditional_outcome','realization'],'一件事想知道現在怎樣、能做什麼、做了會怎樣。',simpleSource);
  addModernMethod('mind_body_spirit','身心靈三牌',['思考與信念','身體照顧與日常感受','價值與內在需求'],['state','state','state'],['state'],'想靜下來看看自己：想法、身體的感受、心裡真正要的。身體那一張只說感受，不看病。',simpleSource);
  addModernMethod('daily_action','每日行動三牌',['今天可以做的事','今天適合避免的做法','今天滋養自己的方式'],['advice','advice','advice'],['advice'],'每天給自己的提醒：今天適合做什麼、避開什麼、怎麼照顧自己。','https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/seven-daily-tarot-spreads-to-add-to-your-tarot-practice-this-year');
  addModernMethod('year_review','年度回顧與展望',['過去一年的課題','過去一年的收穫','適合放下的慣性','新一年的準備方向','新一年的挑戰','新一年的主題','新一年的行動建議','過渡期的調整'],['antecedent','antecedent','advice','development','obstacle','state','advice','development'],['state','antecedent','advice','obstacle','trajectory','annual_overview'],'年底年初回頭看：這一年學到什麼，新的一年怎麼準備。','https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/a-new-years-tarot-spread-lessons-from-the-past-and-looking-ahead');
  addModernMethod('monthly','十二個月逐月牌陣',range(0,12).map(function(i){return '第'+(i+1)+'個月的主題';}).concat(['年度主題']),range(0,12).map(function(){return 'timeline';}).concat(['synthesis']),['state','temporal_sequence','trajectory','annual_overview'],'想一個月一個月看：每個月一張，最後一張看整年。','本站自訂月份版式；不宣稱古典來源');
  addModernMethod('multi_option','幾條路分開比',range(0,9).map(function(i){return '方案'+(Math.floor(i/3)+1)+'・'+['現況','限制','條件性走向'][i%3];}),range(0,9).map(function(i){return ['state','obstacle','outcome'][i%3];}),['state','obstacle','trajectory','conditional_outcome','realization','comparison_outcome'],'三個以上的選擇：每一個都有自己的牌，放在一起比，最多六個。','本站自訂多路比較；每路獨立，不宣稱傳統牌陣');
  addModernMethod('multi_question','幾件事分開看',range(0,10).map(function(i){return '子題'+(Math.floor(i/5)+1)+'・'+['現況','形成因素','阻力','建議','條件性走向'][i%5];}),range(0,10).map(function(i){return ['state','cause','obstacle','advice','outcome'][i%5];}),['state','cause','obstacle','advice','trajectory','conditional_outcome','realization','domain_coverage'],'一次想問好幾件事：每一件都有自己的牌，分開看，最多六件。','本站自訂分題事件陣');

  Object.keys(METHOD_PROTOCOLS).forEach(function(id){
    METHOD_PROTOCOLS[id].readingPlan=READING_PLANS[id]||[];
    METHOD_PROTOCOLS[id].references=METHOD_REFERENCES[id]||[];
  });

  function method(id){var m=clone(METHODS[id]||null);if(m)m.protocol=clone(METHOD_PROTOCOLS[id]||null);return m;}
  function dignityLines(id,count){var m=METHODS[id];return m?clone(m.dignityLines||[]):(count?[range(0,count)]:[]);}
  function dependencyGroups(id,count){var m=METHODS[id];return m?clone(m.dependencies||[]):(count?[range(0,count)]:[]);}
  function compatibilityEdges(id){var m=METHODS[id];return m?clone(m.compatibilityEdges||[]):[];}

  function detectScopes(q, referenceDate, timezone) {
    var d=dateParts(referenceDate), out=[], n=0;
    function add(surface,kind,resolved,bounded){if(!surface)return;var key=surface+'|'+kind;if(out.some(function(x){return x._key===key;}))return;out.push({id:'S'+pad(++n,2),surface:surface,source:surface,type:'time_scope',kind:kind,resolved:resolved||null,bounded:!!bounded,timezone:timezone||'local',_key:key});}
    // 「明年6月前」「三月底前」：明講的月份期限最準，排在年份前面。
    var byMonth=q.match(/(?:(今年|明年|後年|20\d{2}年)\s*)?(1[0-2]|[1-9]|十[一二]?|[一二三四五六七八九])月(底|初|中旬?)?(?:之前|以前|前)/);
    if(byMonth){var mo=parseChineseNumber(byMonth[2])||Number(byMonth[2]),yy0=byMonth[1]==='明年'?d.year+1:byMonth[1]==='後年'?d.year+2:/^20/.test(byMonth[1]||'')?Number(byMonth[1].slice(0,4)):mo<d.month?d.year+1:d.year,mb=monthBounds(yy0,mo);mb.label=yy0+'年'+mo+'月'+(byMonth[3]||'')+'前';mb.anchor=d.iso;add(byMonth[0],'calendar_month',mb,true);}
    [{re:/今年/g,off:0},{re:/明年/g,off:1},{re:/去年/g,off:-1}].forEach(function(x){var m;while((m=x.re.exec(q))){var y=d.year+x.off;add(m[0],'calendar_year',{label:y+'年',start:y+'-01-01',end:y+'-12-31',anchor:d.iso},true);}});
    var ym,yre=/(20\d{2})\s*年/g;while((ym=yre.exec(q))){var yy=Number(ym[1]);add(ym[0],'calendar_year',{label:yy+'年',start:yy+'-01-01',end:yy+'-12-31',anchor:d.iso},true);}
    var monthDefs=[{re:/(?:本月|這月|這個月)/g,off:0},{re:/下個月/g,off:1},{re:/上個月/g,off:-1}];
    monthDefs.forEach(function(x){var m;while((m=x.re.exec(q))){var mm=addMonths(d.year,d.month,x.off),b=monthBounds(mm.year,mm.month);b.anchor=d.iso;add(m[0],'calendar_month',b,true);}});
    var rel=q.match(/(?:(?:未來|接下來|之後|往後)\s*(?:半年|一季|幾個月|幾週|幾年|[0-9零〇一二兩三四五六七八九十百]+\s*(?:天|週|個月|月|年|季))(?:內|後|前)?|半年內|這半年|這幾個月|本週|這週|下週|今天|明天|後天|近期|短期|長期|未來|過去|目前|現在|年底前|年內|月底前|[0-9零〇一二兩三四五六七八九十百]+\s*(?:天|週|個月|月|年)(?:內|後|前)?)/g)||[];
    rel.forEach(function(surface){
      var compact=text(surface).replace(/\s/g,'');
      // A written calendar year was already bound above as calendar_year.
      // Do not also add the same surface as an unbounded relative duration.
      if(/^20\d{2}年$/.test(compact))return;
      var bounded=/(?:前|內|月底|年底|年內)/.test(compact)&&!/^(?:目前|眼前|之前|以前)$/.test(compact)||/^(?:未來|接下來|之後|往後)(?:半年|一季|幾個月|幾週|幾年|[0-9零〇一二兩三四五六七八九十百]+(?:天|週|個月|月|年|季))$/.test(compact)||/^(?:這半年|這幾個月)$/.test(compact);
      add(surface,'relative_scope',{label:surface,anchor:d.iso},bounded);
    });
    // 「上個月借的錢」「在一起七年」「待了六年」講的是已經過去的時間，不是他問的期限；
    // 先前會把它當成期限，牌位寫成「到上個月會不會成」。過去的時間排在後面，也不算有期限。
    out.forEach(function(x){
      var at=q.indexOf(x.surface),before=q.slice(Math.max(0,at-6),at),after=q.slice(at+x.surface.length,at+x.surface.length+4);
      x.past=/^(?:去年|前年|上個月|上月|過去|之前)/.test(x.surface)||
        /[0-9零〇一二兩三四五六七八九十百半幾]\s*(?:天|週|個月|月|年|季)$/.test(x.surface)&&!/^(?:未來|接下來|之後|往後|這)/.test(x.surface)&&(/(?:在一起|交往|結婚|認識|待|做|等|拖|過|走|分手|離開|失聯|單身|上班|工作|當|住|養|陪了?我|陪|讀|存|已經|都|快|將近|超過)了?$/.test(before)||/^(?:了|來|以來|沒|都|多了|前(?!後))/.test(after));
      if(x.past){x.bounded=false;if(x.kind==='calendar_year')x.kind='past_calendar_year';}
    });
    out.sort(function(a,b){return (a.past?1:0)-(b.past?1:0);});
    return out.map(function(x){delete x._key;return x;});
  }

  function detectDomains(q){
    var defs=[
      ['relationship',/感情|愛情|婚姻|桃花|戀愛|復合|伴侶|關係|前任|現任|男友|女友|love|romance|relationship|marriage/i],
      ['career',/工作|事業|職場|上班|值班|輪班|交接|代班|出勤|調班|轉職|離職|升遷|升職|副業|正職|本業|創業|生意|賣場|career|job|work|business/i],
      ['finance',/財運|求財|破財|損失|賠錢|金錢|財務|投資|收入|營業額|營收|薪水|獲利|利潤|現金流|money|finance|income|revenue/i],
      ['commerce',/蝦皮|賣場|電商|商品|產品|上架|訂單|銷量|客單價|轉換率|曝光|流量|庫存|出貨|退貨|商店|客戶|business|e-?commerce|orders|product listing/i],
      ['intimacy',/性愛|愛愛|做愛|性交|性行為|肉體桃花|性伴侶|上床|親密關係|3\s*[pP]|三人行/i],
      ['health',/健康|身體|疾病|病症|癌症|腫瘤|感染|疼痛|症狀|診斷|檢查|體檢|健檢|治療|手術|藥物|睡眠|懷孕|生育|health|illness|cancer|diagnosis|surgery|sleep/i],
      ['family',/家庭|家人|父母|小孩|子女|家宅|family|parents|children|home/i],
      ['study',/學業|考試|進修|學習|證照|書面|溝通|study|exam|school|certificate|learning/i],
      ['legal',/法律|訴訟|官司|合約|law|legal|court case|contract/i],
      ['travel',/旅行|出國|搬家|移動|行程|travel|move|relocate/i]
    ];
    var out=defs.filter(function(d){return d[1].test(q);}).map(function(d){return d[0];});
    var parsed=analyzeReadingQuestion(q),frames=parsed&&parsed.semantic&&parsed.semantic.clauses||[],contextual=frames.map(function(f){return f.lexicalInterpretation;}).find(function(x){return x&&x.surface==='公司體檢';});
    out=uniq(out.concat((parsed.semantic?.topology?.domains||[]).map(function(id){return id==='work'?'career':id;})));
    if(contextual){
      out=out.filter(function(id){return id!=='health'&&id!=='commerce'&&id!=='career';});
      (contextual.domains||[]).forEach(function(id){if(out.indexOf(id)<0)out.push(id);});
    }
    return out;
  }
  function enumerationRequest(q){
    var parsed=analyzeReadingQuestion(q),frames=parsed&&parsed.semantic&&parsed.semantic.clauses||[];
    return frames.map(function(f){return f.enumerationRequest;}).find(Boolean)||null;
  }
  function isNominalWeiHe(q){return /(?:運勢|走向|結果|結局|狀況|情形|前景|發展|現況|狀態|影響|意義|主題)為何[？?]?$/.test(q.replace(/\s/g,''));}
  function detectIntent(q,scopes,domains,asking){
    var compact=q.replace(/\s/g,'');
    var causal=/為什麼|什麼原因|原因(?:是|為何|在哪)|根源|問題出在|出在哪|卡在哪|卡住|癥結|怎麼會|why\b|root cause/i.test(q)||/(?:^|[，。！？?])為何(?:會|總是|一直|無法|不能|沒有|不|變|發生|出現|造成)/.test(q);
    if(isNominalWeiHe(q))causal=false;
    var decisionInfo=classifyDecisionQuestion(stripSpreadDirective(q));
    var choice=decisionInfo.kind==='binary';
    // 單一行動的取捨（該不該離職／要不要告白／適合創業嗎／能不能投資）：需要成因、代價與介入點，不是一句是非。
    var decision=decisionInfo.kind!=='binary'&&decisionInfo.kind!=='multiple'&&(/(?:應該|適合|適不適合|能不能|可以|值不值得|值得|是否該|是不是該)(?:接受|答應|去|換|轉|辭|離|離職|換工作|跳槽|創業|開店|投資|買|賣|簽|搬|結婚|分手|告白|復合|借|貸|繼續|放棄|留|進修|報名|合作|合夥|開始|出國|留學|接)/.test(q)||/(?:適合|適不適合)(?:我)?(?:創業|投資|開店|轉職|換工作|做|走|往|當|從事|結婚|搬|留學|出國)/.test(q)||/(?:適合我嗎|適不適合我|值得嗎|划算嗎|該接嗎|該做嗎|能做嗎|可行嗎)/.test(q)||/(?:值不值得|值得|還要不要|該不該)(?:我)?(?:再)?(?:做下去|走下去|待下去|等下去|撐下去|堅持|繼續)/.test(q)||/(?:投資|生意|案子|計畫|合作|合夥|這筆|這個案|這份工作|這個機會|邀約|offer|這間公司|這個職位)[^，。]{0,8}(?:能不能|可不可以|值不值得|適不適合)(?:做|進行|接|投|進|參與|去|答應)?/.test(q));
    var timing=/什麼時候|何時|幾時|哪一天|幾月|多久|要等|時間點|when\b|how long|what date|which month/i.test(q)||(analyzeReadingQuestion(q).clauses||[]).some(function(f){return (f.languageNotes||[]).some(function(n){return n.type==='suspected_timing_typo';});});
    var advice=/該先開口|該做什麼|該從哪|怎麼改善|如何處理|怎麼做|怎麼辦|如何改善|建議|策略|方法|該怎麼|要怎麼|該如何|怎樣才能|怎麼才能|(?:怎麼|如何)(?:走出|面對|挽回|調整|經營|修復|放下|開始|準備)|下一步|應如何|怎麼找|如何找|what should|what can i do|advice|strategy/i.test(q);
    var hidden=/忽略|盲點|隱藏|背後|未察覺|不知道的|隱瞞|瞞著|瞞我|說謊|騙我|欺騙|出軌|外遇|第三者|暗中|偷偷|搞我|陷害|overlook|hidden influence|blind spot/i.test(q);
    var external=/外在|環境|市場|公司環境|家庭影響|別人影響|他人態度|external|environment|market condition/i.test(q);
    var pattern=/(?:為什麼|怎麼|為何).{0,10}(?:一直|常常|每次)|總是|老是|每次都|反覆|重複|循環|模式|always|every time|repeating pattern/i.test(q)&&!/一直(?:以來)?很好|一直很順/.test(q);
    var spiritual=/靈性|業力|課題|天命|使命|潛意識|靈魂|內在陰影|人生方向|人生意義|生命意義|我是誰|天賦|人生道路|此生|spiritual|karma|soul|life purpose|subconscious/i.test(q);
    var narrative=/來龍去脈|前因後果|從頭到尾|始末|完整歷程|過去.{0,8}現在.{0,8}未來|whole story|from the beginning|past.*present.*future/i.test(q);
    var exhaustive=/全部攤開|最完整|徹底|人生大局|整個人生|所有人生面向|most exhaustive|complete life reading|everything about my life/i.test(q);
    var deepOverview=/完整|全面|深入|詳細|全局|大局|所有影響|整體局勢|整體來看|各方面|各個面向|整體(?:狀況|處境|情況)|comprehensive|full picture|in depth/i.test(q);
    var yearReview=/回顧(?:今年|這一年|過去一年|一年)|(?:今年|這一年).{0,6}回顧|展望(?:明年|來年|新的一年)|年度(?:回顧|總結)|(?:今年|這年).{0,4}總結/.test(q);
    var practical=/風水|格局適合|新家|租屋|買房|房子|房屋|裝潢|車子|找回.{0,5}(?:錢包|鑰匙|手機|文件|證件)|(?:東西|鑰匙|錢包|手機|文件|證件).{0,10}(?:遺失|不見|掉|找不到|在哪|位置)|(?:遺失|不見|掉了|找不到).{0,10}(?:東西|鑰匙|錢包|手機|文件|證件)|包裹|快遞|訂單|報稅|證件|維修|退貨|寄件|出貨|lost item|package|delivery|repair|refund/i.test(q);
    var location=/從哪裡找|從哪找|去哪裡找|去哪找|哪裡找|往哪找|找回|在哪(?:裡|邊)?|位置|何處|哪個方向|where\b|location/i.test(q)&&!/(?:問題|癥結|原因|毛病|癥結點|關鍵|盲點|卡)(?:到底|究竟|主要)?(?:出|是)?在哪|出在哪|卡在哪|錯在哪|差在哪/.test(q);
    var conflict=/卡住|阻礙|衝突|拉扯|困境|僵局|競爭|壓力|對立|stuck|conflict|blocked/i.test(q);
    var yearScope=(scopes||[]).some(function(s){return s.kind==='calendar_year';}), domainCount=(domains||[]).length;
    var annualWords=/流年|全年|整年|一整年|年度|年運|整體運勢|各方面運勢|各領域運勢|overall outlook|yearly|annual/i;
    var bareYearFortune=yearScope&&domainCount===0&&/(?:今年|明年|20\d{2}年).{0,8}運勢(?:為何|如何|怎樣|怎麼樣)?/i.test(q);
    var annual=yearScope&&(annualWords.test(q)||bareYearFortune), annualSingleDomain=yearScope&&domainCount===1&&!annual;
    // v103.1：人物稱呼還須有關係／互動述詞；第三人的升職或健康不等於雙方關係。
    // 已知雙方必須由主要問句中的正向人物指稱建立；「非現任／排除前任」等排除語不得反向建立既有關係。
    var dyadProbe=q.replace(/(?:非|不是|不含|排除|除了)(?:現任|前任|伴侶|配偶|男友|女友|特定對象)/g,'');
    var knownDyad=/(?:公司)?(?:女|男)?(?:工程師|主管|老闆|同事|朋友|客戶).{0,18}(?:愛我|喜歡我|不回|對我|跟我|和我)|我(?:和|與|跟).{1,24}|(?:這段關係|目前這段關係)|(?:我們).{0,24}(?:關係|互動|相處|復合|分手|在一起|正緣|溝通|衝突)|(?:對方|他|她|現任|前任|伴侶|配偶|男友|女友|主管|老闆|同事|朋友|客戶).{0,12}(?:對我|跟我|和我|與我|怎麼看我|的態度|的想法|的關係)|^(?:我)?(?:對方|他|她|現任|前任|伴侶|配偶|男友|女友|老公|老婆|先生|太太|另一半|喜歡的人|暗戀的人|曖昧對象|那個人)(?!.*(?:是誰|幾歲|多大年紀|做什麼工作|什麼職業|長什麼樣|住哪)).{0,32}(?:愛上我|喜歡上我|對我有感覺|有感覺|心裡|在想什麼|怎麼想|別的對象|有別人|有沒有對象|愛我|喜歡我|想我|告白|正緣|真心|復合|分手|在一起|交往|找我|回我|理我|主動聯絡|回覆|回訊息|聯絡我|聯繫我|見面|相處|互動|關係)|between us|my partner|my ex|my boss/i.test(dyadProbe)||/(?:這段|這份|目前的|我們的)(?:感情|關係|婚姻|戀情|曖昧)|我們(?:之間|的感情|的關係|倆)|(?:跟|和|與)(?:他|她|對方|男友|女友|老公|老婆|伴侶|另一半|主管|老闆|同事|朋友|家人|父母|媽媽|爸爸|前任|現任)(?:的)?(?:吵架|冷戰|爭執|相處|溝通|互動|關係|感情|和好|復合|衝突|誤會|疏遠)/.test(dyadProbe);
    // A definite partner can be the subject of a private choice even without
    // words like "喜歡我". A possible future partner has no assigned position.
    if(!knownDyad&&/^(?:請問|想知道|我想問|想問)?(?:我(?:的)?|現任(?:的)?|現在的)?(?:另一半|伴侶|男友|女友|男朋友|女朋友|太太|老公|老婆|配偶|丈夫|妻子|先生)/.test(dyadProbe)){
      var privateDecision=jyQuestionProfile(dyadProbe).facets;
      knownDyad=!!(privateDecision.partnerDecision||privateDecision.intimacyConsent);
    }
    var unknownPerson=/有人|某人|哪個人|誰會|新對象|未來對象|桃花|暗戀我|喜歡我嗎|追求我|future partner|anyone likes me|who will/i.test(q)&&!knownDyad;
    var enumeration=enumerationRequest(q),truthGate=!!(enumeration&&enumeration.truthGate);
    var yesNo=enumeration?truthGate:/(?:嗎[？?]?\s*$|會不會|有沒有|該不該|可不可以|能不能|能否|是否|可否|是不是|適不適合|要不要|應不應該|值不值得)|\b(?:will|can|should|is|are|do|does)\b/i.test(q);
    var descriptive=isNominalWeiHe(q)||/如何[？?]?$|怎麼樣[？?]?$|怎樣[？?]?$|狀況如何|運勢如何|走向如何|what is .* like|how is/i.test(q);
    var multiDomain=domainCount>=2&&(/(?:感情|愛情|婚姻|桃花|工作|事業|財運|財務|家庭|學業|健康|旅行)(?:方面)?(?:、|以及|及|和|與|跟)(?:感情|愛情|婚姻|桃花|工作|事業|財運|財務|家庭|學業|健康|旅行)/.test(q)||/各方面|一起看|都看|所有領域|both|all areas|together/i.test(q));
    // 取捨、感情處境、人生方向與「只說煩惱沒有問句」四種，讀全站共用的題意判斷，不在這裡另寫一份。
    var enumeration0=enumerationRequest(q),shared=jyQuestionProfile(q),sa=shared.asks,sf=shared.facets;
    // 已經列出兩個以上方案時，牌陣由方案決定，這些補充判斷都不介入。
    var listed=/^(?:binary|multiple)$/.test(decisionInfo.kind)||(analyzeReadingQuestion(q).options||[]).length>1||/各自|分別/.test(q)||/^multi/.test(analyzeReadingQuestion(q).mode||'');
    if(!listed&&sa.dilemma)decision=true;
    if(sa.existential)spiritual=true;
    if(!listed&&!asking&&sa.statement&&!timing&&!decision&&!choice&&!knownDyad&&!spiritual&&!yearReview&&!enumeration0)advice=true;
    if(!listed&&sf.inner&&!timing&&!decision&&!choice&&!knownDyad&&!(yesNo&&sa.event))advice=true;
    if(decision&&!causal)pattern=false;
    if(!listed&&!knownDyad&&!unknownPerson&&!timing&&!sa.destiny&&sf.romance&&/(?:結婚|在一起|交往).{0,5}(?:年|月|久)|(?:喜歡|愛)上|(?:這段|我的|我們的)(?:婚姻|感情)|離婚|外遇|出軌|復合|分手|挽回/.test(q)&&!/第二春|再婚|下一段|新對象|新的對象|桃花|正緣|監護權|撫養權|官司/.test(q))knownDyad=true;
    if(knownDyad&&/(?:跟|和|與)(?:這|那|新)?(?:間|家|份|個)?(?:公司|工作|職務|房子|城市|環境|學校)/.test(q)&&!sf.romance)knownDyad=false;
    if(sf.legal&&!sf.romance||/監護權|撫養權/.test(q))knownDyad=false;
    if(/離職|畢業|退休|辭職/.test(q)&&/(?:之後|後)(?:要|該|能|可以)?做什麼/.test(q))advice=true;
    if(!listed&&sa.how&&!timing&&!choice&&!advice&&!sa.event)advice=true;
    if(!listed&&sf.family&&!yesNo&&!timing&&!decision&&!choice)advice=true;
    return {causal:causal,choice:choice,decision:decision,yearReview:yearReview,timing:timing,advice:advice,hidden:hidden,external:external,pattern:pattern,spiritual:spiritual,narrative:narrative,exhaustive:exhaustive,deepOverview:deepOverview,practical:practical,location:location,conflict:conflict,annual:annual,annualSingleDomain:annualSingleDomain,knownDyad:knownDyad,unknownPerson:unknownPerson,yesNo:yesNo,truthGate:truthGate,enumeration:!!enumeration,enumerationRequest:enumeration,descriptive:descriptive,multiDomain:multiDomain};
  }

  var CN_DIGIT={'零':0,'〇':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
  var CN_UNIT={'十':10,'百':100,'千':1000,'萬':10000,'億':100000000};
  function parseChineseNumber(s){
    s=text(s).replace(/[,，\s]/g,''); if(!s)return null;
    if(/^\d+(?:\.\d+)?$/.test(s))return Number(s);
    if(/^\d+(?:\.\d+)?[萬億]$/.test(s)){var u=s.slice(-1);return Number(s.slice(0,-1))*CN_UNIT[u];}
    var total=0,section=0,number=0,seen=false;
    for(var i=0;i<s.length;i+=1){var ch=s[i];if(CN_DIGIT[ch]!=null){number=CN_DIGIT[ch];seen=true;continue;}var unit=CN_UNIT[ch];if(!unit)return null;seen=true;if(unit===10000||unit===100000000){section+=(number||0);if(section===0)section=1;total+=section*unit;section=0;number=0;}else{if(number===0)number=1;section+=number*unit;number=0;}}
    return seen?total+section+number:null;
  }
  function stripSpreadDirective(v){
    var out=text(v);
    out=out.replace(/^(?:請|麻煩|幫我|請幫我)?\s*(?:用|使用|採用)\s*(?:Golden\s*Dawn|金色黎明|Book\s*T|Liber\s*T)?\s*(?:開鑰之法|Opening\s+of\s+the\s+Key|Mathers[^看占解讀分析]{0,16}|凱爾特十字(?:牌陣)?|生命之樹(?:牌陣)?|黃道十二宮(?:牌陣)?|十二宮(?:牌陣)?|七張馬蹄(?:形)?(?:牌陣)?|馬蹄形(?:牌陣)?|關係牌陣|時間線牌陣|十字牌陣|三牌陣|三張牌陣|五牌陣|五張牌陣|二選一牌陣|雙路比較牌陣|小阿卡那(?:實務)?牌陣|十五張(?:牌陣)?|二十一張(?:牌陣)?|五十四張(?:牌陣)?)\s*(?:來)?\s*(?:看|占|解讀|分析|問)?\s*/i,'');
    return text(out);
  }
  function cleanCore(q,scopes){var out=stripSpreadDirective(q).replace(/[？?。！!，,]+$/,'');(scopes||[]).forEach(function(s){out=out.split(s.surface).join('');});return text(out);}
  function stripQuestionPrefix(v){return text(v).replace(/^(?:請|幫我|請幫我|想問|我想問|看看|看一下)\s*/,'').replace(/^(?:我|本人)(?:的)?/,'').replace(/^(?:該|應該|要選|選擇|要不要|是否要|是否該)\s*/,'').trim();}
  function stripComparisonOperand(v){var raw=text(v);if(/^(?:我|本人)$/.test(raw))return '問卜者本人';return stripModalTail(stripQuestionPrefix(raw)).replace(/(?:未來|之後|接下來)$/,'').replace(/(?:能|會|可以|可能)?(?:成功|達成|做到|實現)$/,'').trim();}
  function stripModalTail(v){return text(v).replace(/(?:一定|必然|應該|可能|會不會|能不能|可不可以|是否|有沒有|可以|能夠|會|能)+$/g,'').trim();}
  function metricName(v){var m=text(v).match(/(營業額|營收|收入|薪水|獲利|利潤|成本|價格|金額|數量|人數|成績|表現|速度|高度|重量|價值|程度)$/);return m?m[1]:'';}
  function splitEntityMetric(v){var m=text(v).match(/^(.+?)(?:的)?(營業額|營收|收入|薪水|獲利|利潤|成本|價格|金額|數量|人數|成績|表現|速度|高度|重量|價值|程度)$/);return m?{entity:text(m[1]),metric:m[2]}:{entity:text(v),metric:''};}

  function scaleLabel(v){return v==='suitability'?'適合度':(v==='model_resolve_same_scale'?'同一可比較尺度':text(v));}
  function queryOperatorLabel(v){var map={truth_or_realization:'是否成立',enumeration_guidance:'依原句列出需了解或注意的項目',choice:'選擇較適合者',recommendation:'依條件提出候選建議',evaluation:'依指定標準評估對象',willingness_and_event:'分辨意願、行動安排與事件發生',qualitative_description:'描述狀態與走向',cause_explanation:'說明原因／形成機制',relative_timing:'判斷相對時序',relative_timing_to_threshold:'判斷達到門檻的相對時序',location_guidance:'判斷位置線索',action_guidance:'提出可介入方向',exact_attribute:'詢問精確人物屬性'};return map[v]||(v==='relative_attribute'?'相對人物屬性':text(v));}

  // v99：先把多子題切成獨立查詢事件，避免把「會不會發生？她幾歲？」整串塞進同一 target。
  function splitQuestionClauses(q){
    q=text(q);if(!q)return [];
    var source=q.match(/[^？?！!。；;]+[？?！!。；;]?/g)||[q];
    // A/B labels may be written on separate lines or separated by a semicolon.
    // They still form one comparison; preserve the later independent questions.
    if(/A(?:\s*[：:.、]|\s+)[\s\S]+B(?:\s*[：:.、]|\s+)/i.test(q)&&classifyDecisionQuestion(q).kind==='binary'){
      var end=q.search(/[？?！!。]/);if(end<0)source=[q];
      else source=[q.slice(0,end+1)].concat(q.slice(end+1).match(/[^？?！!。；;]+[？?！!。；;]?/g)||[]);
    }
    var out=source.map(function(x){return text(x).replace(/[？?！!。；;]+$/,'');}).filter(Boolean);
    if(out.length===1){
      var m=out[0].match(/^(.+?嗎)(?=(?:他|她|它|對方|這個人|那個人|其).{0,20}(?:幾歲|年齡|姓名|名字|身分|職業|工作|外貌|長相|星座|生肖|住哪|在哪))/);
      if(m){var rest=text(out[0].slice(m[1].length));out=[text(m[1]),rest].filter(Boolean);}
    }
    var discourse=analyzeReadingQuestion(q).clauses||[];
    if(discourse.length>out.length&&discourse.every(function(f){return !f.isExample&&!f.reportedSpeech;}))out=discourse.map(function(f){return f.text;});
    return out.map(function(surface,index){return {id:'Q'+pad(index+1,2),surface:surface,index:index};});
  }

  function attributeRequest(clause,frame){
    var c=text(clause).replace(/\s/g,'');
    var subject='';
    var sm=c.match(/^(他|她|它|對方|這個人|那個人|該名女性|該名男性|該女性|該男性|該對象|這位女性|那位女性|其)/);if(sm){subject=sm[1];c=c.slice(sm[1].length).replace(/^的/,'');}
    if(!subject&&frame&&frame.subjectRef&&c.indexOf(frame.subjectRef)===0){subject=frame.subjectRef;c=c.slice(subject.length).replace(/^的/,'');}
    var relative=c.match(/^(?:相對於|比)(我|本人|他|她|現任|前任)(?:的)?(?:年齡|年紀)?(?:較|更)?(年輕|年長|同齡|大|小)/);
    if(relative)return {dimensionId:'relative_age',label:'相對年齡',attributeRole:'relative_age',subjectSurface:subject,source:text(clause),matched:relative[0],comparison:{reference:relative[1],relation:relative[2]},queryOperator:'relative_attribute'};
    var defs=[
      {id:'exact_age',re:/^(?:可能|大概|大約|應該|約|會是)?(?:幾歲|多大(?:年紀)?|年齡(?:是多少|多大|如何|大概幾歲|約幾歲)?)/,label:'實際年齡',role:'age'},
      {id:'identity',re:/^(?:是誰|誰|姓名|名字|身分(?:是什麼)?|什麼人)/,label:'人物身分',role:'identity'},
      {id:'person_attribute',re:/^(?:做什麼工作|從事什麼|什麼職業|職業(?:是什麼)?|工作(?:是什麼)?)/,label:'職業',role:'occupation'},
      {id:'person_attribute',re:/^(?:長什麼樣|外貌|長相|身高|體重)/,label:'外貌／身體特徵',role:'appearance'},
      {id:'person_attribute',re:/^(?:什麼星座|什麼生肖|星座|生肖)/,label:'星座／生肖',role:'astrological_identity'},
      {id:'exact_location',re:/^(?:住哪|住在哪|在哪裡|來自哪裡|哪裡人)/,label:'具體地點',role:'location'}
    ];
    for(var i=0;i<defs.length;i+=1){var m=c.match(defs[i].re);if(m)return {dimensionId:defs[i].id,label:defs[i].label,attributeRole:defs[i].role,subjectSurface:subject||'',source:text(clause),matched:m[0]};}
    return null;
  }

  function detectExactValueRequest(question){
    var q=normalize(question).replace(/\s/g,'');
    if(!q)return false;

    if(isFinancialAmountQuestion(q))return true;
    // Explicit monetary / scalar wording. Keep count and probability as separate dimensions.
    if(/(?:多少錢|多少金額|具體(?:金額|數字|數值)|確切(?:金額|數字|數值)|價位)/.test(q))return true;
    if(/(?:薪水|薪資|收入|營收|營業額|獲利|利潤|成本|價格|售價|金額|獎金|彩金|中獎金額)(?:是多少|有多少|能有多少|會有多少|多少)/.test(q))return true;
    if(/多少(?:薪水|薪資|收入|營收|營業額|獲利|利潤|成本|價格|售價|金額|獎金|彩金)/.test(q))return true;

    // Prize / lottery questions often omit 「錢」: 「發票開獎我能中多少」 still asks for a monetary amount.
    var prizeContext=/(?:統一發票|發票開獎|中獎|開獎|彩券|彩票|樂透|大樂透|威力彩|今彩|刮刮樂|獎金|彩金)/.test(q);
    if(prizeContext&&/(?:能|會|可以|可|可能)?(?:中|中到|拿到|得到|領到|獲得)多少(?!人|個|位|次|張|組|項|枚|份|件)/.test(q))return true;

    // Generic receipt / earning verbs only count as exact value when a monetary noun or unit is present.
    if(/(?:賺|賺到|拿到|得到|收到|領到|獲得)多少(?:錢|元|塊|萬|億|獎金|彩金|收入|薪水|薪資|款項)/.test(q))return true;
    return false;
  }

  function unsupportedDimensionsFor(q){
    var out=[];
    if(detectExactValueRequest(q))out.push('exact_value');
    if(/百分比|幾成|機率|概率|%/.test(q))out.push('probability');
    if(/幾個|幾位|多少人|多少(?:個|位|次|張|組|項|枚|份|件)|人數|數量/.test(q))out.push('cardinality');
    if(/幾歲|多大年紀|年齡|年齡區間/.test(q))out.push('exact_age');
    if(/姓名|名字|身分|是什麼人|是誰|什麼人/.test(q))out.push('identity');
    if(/職業|工作是什麼|做什麼工作|什麼職業|外貌|長相|長什麼樣|身高|體重|星座|生肖/.test(q))out.push('person_attribute');
    if(/住哪|住在哪|具體地點|地址|哪裡人/.test(q))out.push('exact_location');
    if(/哪一天|幾月(?:幾號)?|確切日期|幾號/.test(q))out.push('exact_date');
    return uniq(out);
  }

  function detectNumericThreshold(q,scopes){
    var core=cleanCore(q,scopes);
    var parsedLanguage=analyzeReadingQuestion(q),parsedClause=(parsedLanguage.clauses||[]).find(function(c){return c.measurementGoal&&c.measurementGoal.queryUse!=='conditional-premise';}),parsedGoal=parsedClause&&parsedClause.measurementGoal;
    if(!parsedGoal&&(parsedLanguage.clauses||[]).some(c=>c.measurementGoal?.queryUse==='conditional-premise'))return null;
    if(parsedGoal){
      var parsedValue=parseChineseNumber(parsedGoal.thresholdSurface);
      if(parsedValue!=null)return {id:'R01',type:'fixed_numeric_threshold',subject:parsedGoal.subject||'問卜者本人',metric:parsedGoal.metric,metricKind:parsedGoal.metricKind,metricPeriod:parsedGoal.cadence||null,financialBasis:parsedGoal.financialBasis||null,currency:parsedGoal.currency||null,recurrence:clone(parsedGoal.recurrence||null),ambiguity:clone(parsedGoal.ambiguity||null),operator:parsedGoal.operator,operatorText:parsedGoal.operatorText,operatorExplicit:parsedGoal.operatorExplicit,thresholdValue:parsedValue,thresholdSurface:parsedGoal.thresholdSurface,source:parsedGoal.source};
    }
    var numberFirst=core.match(/([0-9][0-9,]*(?:\.[0-9]+)?(?:萬|億)?|[零〇一二兩三四五六七八九十百千萬億]+)\s*(訂單數|訂單量|訂單|單數|件數|筆數|銷售量|銷量|客戶數|人數|營業額|營收|收入|薪水|薪資|獲利|利潤|成本|轉換率|客單價|單)\s*(以上|以下|至少|至多|超過|多於|高於|大於|不到|低於|小於|不超過|不低於|達到|破)/);
    if(numberFirst){
      var sourcePrefix=core.slice(0,numberFirst.index),cadence=/每個月|每月|月均|月訂單|月營收|月收入/.test(core)?'monthly':/每週|每周|週均|周均/.test(core)?'weekly':/每日|每天|日均/.test(core)?'daily':null;
      var subject=sourcePrefix.replace(/(?:請問|想問|我想問|我想知道|想知道|幫我看|什麼時候|甚麼時候|何時|多久|哪一天|哪天|幾月|哪個月|會不會|能不能|可不可以|能否|是否|可以|能夠|可能|會|能|每個月|每月|月均|每週|每周|週均|周均|每日|每天|日均|達到|達成|做到|存到|增加到|提升到|提升至|突破)+/g,' ').replace(/^(?:我|本人)(?:的)?/,'').replace(/\s+/g,' ').trim();
      var opText=numberFirst[3],opMap={以上:'gte',至少:'gte',不低於:'gte',達到:'gte',以下:'lte',至多:'lte',不超過:'lte',超過:'gt',多於:'gt',高於:'gt',大於:'gt',破:'gt',不到:'lt',低於:'lt',小於:'lt'},metric=numberFirst[2];
      return {id:'R01',type:'fixed_numeric_threshold',subject:subject||'問卜者本人',metric:metric,metricKind:/訂單|單數|件數|筆數|銷量|客戶數|人數/.test(metric)?'count':/轉換率/.test(metric)?'rate':'amount',metricPeriod:cadence,operator:opMap[opText],operatorText:opText,thresholdValue:parseChineseNumber(numberFirst[1]),thresholdSurface:numberFirst[1],source:numberFirst[0]};
    }
    var metric='(?:訂單數|訂單量|訂單|單數|單|件數|筆數|銷售量|銷量|營業額|營收|收入|薪水|薪資|獲利|利潤|成本|價格|金額|數量|人數|成績|表現|速度|高度|重量|價值|程度)';
    var number='(?:[0-9][0-9,]*(?:\\.[0-9]+)?(?:萬|億)?|[零〇一二兩三四五六七八九十百千萬億]+)';
    var re=new RegExp('^(.*?)('+metric+')(?:是否|能否|可否|能不能|可不可以|會不會|可以|能夠|可能|會|能)?\\s*(不超過|至多|低於|小於|少於|破|超過|高於|大於|達到|至少)\\s*('+number+')');
    var m=core.match(re); if(!m)return null;
    var subject=stripQuestionPrefix(m[1])||'問卜者本人', metricNameValue=m[2], opText=m[3], thresholdSurface=m[4], value=parseChineseNumber(thresholdSurface);
    if(value==null)return null;
    var op=(opText==='破'||opText==='超過'||opText==='高於'||opText==='大於')?'gt':(opText==='達到'||opText==='至少')?'gte':(opText==='不超過'||opText==='至多')?'lte':'lt';
    return {id:'R01',type:'fixed_numeric_threshold',subject:subject,metric:metricNameValue,operator:op,operatorText:opText,thresholdValue:value,thresholdSurface:thresholdSurface,source:m[0]};
  }
  // BEGIN SHARED DECISION PARSER
// Canonical source, embedded in both independent readers by build-decision-parser.cjs.
// This is a conservative language parser, not a claim that keywords understand every question.
function classifyDecisionQuestion(question) {
  // 「先準備論文？還是先出國？」中間的問號只是停頓，前後是同一個取捨。
  var raw = String(question || '').trim().replace(/(?:嗎|呢)?[？?]\s*(?=還是|或是|或者)/g, '，'), asked = raw;
  // 手機打字常用空格當逗號：「同學會要不要去 會遇到前男友」是兩句。
  raw = raw.replace(/([\u4e00-\u9fff])[ \u3000]+(?=[\u4e00-\u9fff])/g, '$1，');
  var MEDICAL = /(?:吃|服|停|換|減|加|戒|斷|打)[^，,。？?]{0,7}(?:藥|胰島素)(?!局|廠|師|商|草|膳|燉|妝|材|科|學)|開刀|動手術|手術(?!台|室|房)|吃藥|服藥|停藥|換藥|用藥|加藥|減藥|打針|疫苗(?!股|公司|廠)|化療|放療|電療|標靶|免疫治療|治療(?!師|所)|療程|復健(?!師)|住院(?!醫師|醫生)|出院|轉院|剖腹|自然產|催生|引產|安胎|拿掉(?:孩子|小孩|胎兒|他|她)?(?:$|[嗎呢？?，,。])|墮胎|流掉|人工流產|試管|植入|插管|氣切|急救|安寧|洗腎|截肢|裝支架|裝心律|看醫生|就醫|看診|看(?:中|西)醫|(?<![讀念考當學])(?:中醫|西醫)(?!系|師|學)|做檢查|健檢|切片|安樂死?|讓[牠他她]走|大腸鏡|胃鏡|超音波|乳房攝影|抽血|X光|核磁|斷層|篩檢|抹片|複診|回診|掛號|(?:看|掛|去|轉)(?:身心科|精神科)|安眠藥|抗生素|類固醇/i;
  // 像詐騙的事、有人動手的事也不分兩路：「匯給他」「先不離婚」那一邊抽到好牌，等於把人往險處推
  var RISKY = /投資老師|股票老師|投資群|飆股|會噴|保證(?:獲利|賺|不賠|回本)|穩賺|匯(?:款|錢|運費|過去|給他|給她)|轉帳給|付關稅|先付(?:運費|手續費|保證金|稅)|(?:柬埔寨|緬甸|KK)[^，,。？?]{0,8}(?:工作|上班|園區)|(?:打|揍|踹|掐)(?:我|她|他|小孩|孩子)(?!生|頭|們的|家|電話|的電話|手機|訊息|分數|小報告|的主意|主意|槍|臉)|家暴|動手打(?!掃|包|字)/i;
  // 不做這件事時，那條路用平常話講：先不離職、不再待在這家公司。
  function notDoing(action) { return action === '繼續' ? '先停下來' : /^繼續/.test(action) ? '不再' + action.slice(2) : /^(?:留|待)/.test(action) ? '不' + action : '先不' + action; }
  function result(kind, left, right, reason, options) {
    /* 開刀還是保守治療、要不要吃藥、要不要把孩子拿掉：這些要聽醫師的，不能讓牌替兩種治療打分數。
       一律不分兩路，照一般題目看這段時間撐不撐得住、誰幫得上忙。 */
    var pregnant = /懷孕|懷了|驗孕|有了|月經沒來/.test(asked) && /^(?:把.{0,6}|先)?(?:生(?!涯|活|意)|留下|留著|拿掉|不要)/.test(left || '');
    if ((kind === 'binary' || kind === 'multiple' && options) && (pregnant || MEDICAL.test(asked.replace(/[讀念考當學](?:中醫|西醫)(?:.{0,4}(?:中醫|西醫))?/g, '')) || RISKY.test(asked))) return {kind:'none', left:null, right:null, source:asked, reason:'治療怎麼選要聽醫師的，牌不替兩種治療打分數。', options:null, medical:true};
    return {kind:kind, left:left || null, right:right || null, source:asked, reason:reason || '', options:options || null};
  }
  function clean(value, first) {
    var s = String(value || '').trim().replace(/^[，,：:\s]+|[，,。？?！!；;\s]+$/g, '').replace(/^也(?=[^許])/, '');
    s = s.replace(/(?:[，,]\s*)?(?:哪一個|哪個|何者)(?:比較|較|更)?(?:適合(?:我|我們)?|好|有利|可行|值得).*$/, '');
    s = s.replace(/(?:就好|就行|就可以|即可|而已)(?:了)?(?:嗎|呢)?$/, '').replace(/(?:比較|較|更)(?:適合(?:我|我們)?|好|有利|可行|值得)(?:嗎|呢)?$/, '').replace(/(?:好|划算|適合|有利|值得)$/, '').replace(/[嗎呢]$/, '').trim();
    if (first) {
      s = s.replace(/^(?:二選一|二擇一|兩個選擇)(?:問|是|[:：])?\s*/, '').replace(/^(?:請幫我|想請問|請問|請|幫我|我想知道|想知道|我想問|想問|問|我想|想)(?:比較)?\s*/, '').replace(/^比較\s*/, '');
      s = s.replace(/^(?:工作|感情|事業|生活|學業|未來|目前|現在|之後)(?:方面|上)?(?:是|來說)?\s*(?=回|留|去|先|繼續|搬|換|待|到)/, '');
      s = s.replace(/^(?:是要|是該|是應該|是否要|是)\s*(?=先|回|留|去|繼續|搬|換|待|到|買|賣|租|考|讀|念|接受|拒絕|離)/, '');
      s = s.replace(/^(?:我|我們)(?:和|跟|與).{1,16}?(?:應該|該|要選|選擇|考慮)\s*/, '');
      s = s.replace(/^(?:我|我們)?(?:到底|究竟)?(?:是(?=該|應該|要))?(?:應不應該|該不該|要不要|應該|該|可以|要選|要|選擇|選|考慮)\s*/, '').replace(/^(?:公司|主管|老闆|家人|爸媽|家裡)(?:要|叫|逼|希望)我(?=[^，,]{2,})/, '');
      s = s.replace(/^(?:我|我們)(?=留|接受|拒絕|全職|兼職|辭|離|搬|轉|去|繼續|開始)/, '');
      s = s.replace(/^(?:過年|除夕|中秋|連假|暑假|寒假|畢業(?:以?後|之後)?|退休(?:以?後|之後)?|退伍(?:以?後|之後)?|婚後|離婚後|產後)(?=先|繼續|回|去|住|留|搬|找|考|讀|念|唸|跟|自己|工作|開|做|當|出國|在)/, '');
    }
    return s.replace(/^[，,\s]+|[，,\s]+$/g, '');
  }
  // 「我在公司待了六年，主管一直丟工作給我，我該跟他攤牌還是…」：選項只取最後那個在做決定的子句，前面是背景。
  function optionClause(text) {
    var parts = String(text || '').split(/[，,]/).map(function(x){return x.trim();}).filter(Boolean);
    if (parts.length < 2) return text;
    for (var i = parts.length - 1; i >= 0; i--) if (/(?:我|我們)?(?:到底|是不是|究竟)?(?:該|應該|要|可以|想|選|考慮|打算)|^(?:先|繼續|直接|留|換|買|賣|租|搬|回|去|待|接受|拒絕|放棄|離職|分手)/.test(parts[i])) return parts.slice(i).join('，');
    return parts[parts.length - 1];
  }
  /* 2026-12-27 「女兒要念私中還是公立」「國考要拼高考還是普考」「店要收掉還是頂讓」都是問的人在拿主意；
     先前只認開頭是「我／要／該」的句子，其餘都當成沒有兩個方案，牌位就沒有分兩路。
     孩子、長輩、寵物和家裡的東西由問的人拿主意；他、伴侶、公司、主管要怎麼做，是在問對方的打算，不在這裡。 */
  var OURS = /^(?:我(?:們)?(?:的|家的?)?)?(?:大|小|二)?(?:兒子|女兒|小孩子?|孩子|寶寶|孫子|孫女|姪子|姪女|外甥女?|爸爸|媽媽|父親|母親|爸媽|父母|阿公|阿嬤|外公|外婆|爺爺|奶奶|公公|婆婆|岳父|岳母|長輩|老人家|爸|媽|貓咪?|狗狗?|毛孩子?)/;
  var THEIRS = /他|她|對方|公司|主管|老闆|男友|女友|男朋友|女朋友|老公|老婆|先生|太太|另一半|伴侶|前任|朋友|同事|客戶|房東|房客|屋主|買家|賣家|銀行|法官|哥|姊|姐|弟|妹/;
  // 這些是會不會發生，不是可以選的做法
  var FATE = /^(?:會(?!計)|能|是|有|變|更|已經|真的|快|漲|跌|好(?:了|起來|轉)|壞|倒(?!店)|成功|失敗|發生|出事|惡化|痊癒|康復|復發|降|贏|輸|過世|往生|下雨|來得及|沒|回來|回家$|娶|嫁|離開我)/;
  function ours(clause) {
    var s = String(clause || '').trim().replace(/^(?:我|我們)?(?:想)?(?:請問|問|知道)(?:一下)?(?:老師|您|你)?/, '').replace(/^(?:那|所以)/, '').replace(/^(?:到底|究竟)?是(?=要|該|應該)/, ''), kin = s.match(OURS), rest = (kin ? s.slice(kin[0].length) : s).replace(/^的/, '');
    var cue = rest.match(/^([^，,]{0,8}?)(?:到底|是不是|究竟)?(?:應該|該|要)(?!不要|不該|求|怎|看(?!中醫|西醫|醫)|是|說|好|緊|命|價)(.+)$/), topic = cue ? cue[1] : '', act = cue ? cue[2].trim() : '';
    if (!cue || FATE.test(act) || /會|能|是|想|愛|喜歡|有沒有|為什麼|何時|多久|(?:^|[^這那])我/.test(topic)) return null;
    if (THEIRS.test(topic) && !/^(?:跟|和|與)/.test(topic)) return null;
    if (kin && /^(?:分手|離婚|結婚|告白|復合|跟[他她])/.test(act)) return null;
    // 「婚禮要辦」「工作要換」：只剩一個字的動作，把話題接回來才看得懂
    return {act: /^[辦買換接賣收考讀念簽退修養搬還做學]$/.test(act) && topic && !/^(?:跟|和|與|今|明|現在|下)|後$/.test(topic) ? act + topic : act, bare: act};
  }
  if (!raw) return result('none');
  // Labels and their time qualifiers are part of the user's options. Do not strip dates/durations.
  if (/\bA(?:\s*[：:.、]|\s+)[\s\S]+\bB(?:\s*[：:.、]|\s+)[\s\S]+\bC(?:\s*[：:.、]|\s+)/i.test(raw) || /(?:^|[^A-Za-z])A\s*、\s*B\s*、\s*C(?:$|[^A-Za-z])/i.test(raw) || /(?:三|四|五|3|4|5)(?:個|家|種)?(?:選項|方案|選擇)|三選一|三擇一|四選一/.test(raw)) return result('multiple', null, null, '超過兩個方案，不能套成只有 A、B 的牌位。');
  if(/(?:^|[，,：:\s])A(?:\s*[：:.、]|\s+)[\s\S]*B\s*[：:.、]\s*[？?]?\s*$/i.test(raw))return result('incomplete');
  var labelled = raw.match(/(?:^|[，,：:\s])A(?:\s*[：:.、]\s*|\s+)([\s\S]+?)\s*(?:還是|或者|或是|或|與|和|跟|vs\.?|versus)?\s*B(?:\s*[：:.、]\s*|\s+)([\s\S]+?)(?:[。！？?]|$)/i);
  if (labelled && !/^(?:還是|或者|或是|或|or|vs\.?)\s*$/i.test(labelled[1].trim())) {
    var la = clean(labelled[1].replace(/(?:還是|或者|或是|或|與|和|跟|vs\.?)\s*$/i, ''), false), lb = clean(labelled[2], false);
    return la && lb ? result('binary', la, lb, '使用原文明確標示的 A、B 方案。') : result('incomplete');
  }
  // 前面幾句常是背景；真正的取捨在帶「還是」或「要不要」的那一句。
  var sentences = raw.split(/[？?！!。；;\n]/).map(function(x){return x.trim();}).filter(Boolean);
  var q = sentences.find(function(x){return /還是|或者|或是|二選一|二擇一/.test(x);}) || sentences.find(function(x){return /該不該|要不要|應不應該/.test(x);}) || sentences[0] || raw;
  var connector = /還是|或者|或是|或(?!許)|\bor\b|\bversus\b|\bvs\.?\b/ig;
  var matches = [], m;
  while ((m = connector.exec(q))) matches.push({at:m.index, value:m[0]});
  var cueText = matches.length === 1 ? optionClause(q.slice(0, matches[0].at)).replace(/^(?:請問|想請問|想問|想知道)/, '') + q.slice(matches[0].at) : q;
  var decisionCue = /(?:我|我們)(?:(?:和|跟|與).{1,16})?(?:到底|現在|究竟)?(?:是)?(?:該|應該|可以|要|想選|選|考慮)|(?:^|\s)(?:該|應該|要|選|考慮|先)|(?:方案|選項)(?:是|有|為)|二選一|二擇一|兩個選項|請比較|(?:哪一個|哪個|何者)(?:比較|較|更)?(?:適合|好|有利|可行|值得)?|(?:哪裡|哪邊|哪一邊)(?:比較|較|更)?(?:適合|好|有利|可行|值得)|(?:該|應該)選|比較.{0,50}(?:適合|有利|好|值得)/.test(cueText);
  var mine = matches.length === 1 ? ours(optionClause(q.slice(0, matches[0].at))) : null;
  if (mine && FATE.test(q.slice(matches[0].at + matches[0].value.length).replace(/^\s*(?:要|該|應該)/, ''))) mine = null;
  if (mine) decisionCue = true;
  if (matches.length > 1 && decisionCue) return result('multiple', null, null, '原文有三個以上選項，先整理共同條件，不能假造第三條路的牌位。');
  // 列舉三個以上人物／對象再問「選誰／選哪個」：是多方案決策，選項由列舉本身提供。
  var listPick = raw.match(/^(?:請問|我想知道|想問)?(?:我|我們)?(?:和|跟|與)?((?:[^，,。？?！!]{1,12}?(?:、|和|跟|與)){2,}[^，,。？?！!]{1,12}?)(?:[，,](?:這|那)?(?:三|四|五|六|\d)(?:個|位|家|間|種)?(?:人|選項|方案|公司|地方|對象)?)?[，,]?(?:我|我們)?(?:到底)?(?:比較)?(?:該|應該|要|適合)?(?:選|挑|去|到|住|搬到|讀|念|唸|考|買|租|做|找|接|當)?(?:誰|哪(?:一)?(?:個|位|家|間|所|支|台|款|種|份|科|系|裡|邊|國|隊)|哪(?!有|來))/);
  if (listPick) {
    var picks = listPick[1].split(/、|(?:^|[^我])(?:和|跟|與)/).map(function(x){return String(x||'').replace(/^(?:和|跟|與)/,'').trim();}).filter(Boolean);
    picks = picks.filter(function(x,i,a){return a.indexOf(x)===i;});
    if (picks.length >= 3) return result('multiple', null, null, '原文列出' + picks.length + '個對象再問選誰；每個對象各成一路。', picks);
  }
  // A bounded action is different from asking whether an outcome will occur.
  var timed = raw.match(/^(?:請問|我想知道|想問)?\s*(?:我們|我)?(今天晚上|明天晚上|今天早上|明天早上|今晚|明晚|今早|明早|今天|今日|明天|後天|現在|這次|這週|本週|下週|這個月|下個月)[，,\s]*(?:我們|我)?(?:到底)?(.+?)[？?。！!]*$/);
  // Leave requests are concrete even if the person supplied no date.
  if (!timed) timed=raw.match(/^(?:請問|我想知道|想問)?(?:我們|我)?()((?:適不適合|是否適合|適合|該|是否該)?(?:請假|休假|調班|申請|簽署|提交|投遞|送出|接受邀請|提出辭呈|報名參加)[^？?。！!]*?)[？?。！!]*$/);
  if (timed) timed[2]=timed[2].replace(/嗎?[，,]\s*(?=還是|或是|或者)/,'');
  if (timed && !/[，,。；;？?！!、]|會不會|能不能|准假|核准|批准|影響|後果|成功|如果|的話|是否能|會被|有機會|容易|會怎|會有/.test(timed[2])) {
    var body = timed[2], ask = body.match(/^(?:適不適合|是否適合|適合|是否應該|是否該|應不應該|該不該|要不要|應該|該)(.+?)(?:嗎|呢)?$/) || body.match(/^(.+?)(?:好嗎|好不好|適合嗎)$/);
    var act = /^(?:請(?:半天|一天|事|特休|年)?假|休假|休息|調班|換班|面試|(?:照常)?(?:去)?上班|出勤|加班|提離職|離職|辭職|轉職|換工作|搬家|簽約|報名|購買|買下|買|賣掉|告白|表白|(?:主動)?(?:聯絡|聯繫|邀請|邀約|約.{0,8}(?:見面|出來|吃飯))|(?:提出|申請|送出|提交|遞出|遞交|辦理|簽署|寄出|參加|安排|預約|拒絕|接受|爭取|續簽|續租|出席|轉調|進修|就讀|承接|出國|出遊|旅行|開店|進貨|下單|上架|投遞)|傳訊息|赴約|出門|出發|接受邀約|接案)(?!會|能|可以|是否|有沒有|的)/;
    var pair = (ask ? ask[1] : body).split(/還是|或者|或是/);
    if (pair.length===2 && act.test(pair[0]) && act.test(pair[1]) && !/會|能否/.test(body))
      return Object.assign(result('binary',clean(pair[0]),clean(pair[1]),'同一時段比較兩項行動。'),{scope:timed[1]});
    if (ask && !matches.length && act.test(ask[1]) && !/會|能否|怎麼|如何|哪|有利|值得|較好|風險|結果|嗎|呢|治療|手術|醫療|就醫|停藥|換藥|貸款|借款|報酬|是否|成功率|幾成/.test(ask[1])) {
      var proposed=ask[1], alternative=/^請.*假/.test(proposed)?'不請假':notDoing(proposed);
      return Object.assign(result('binary',proposed,alternative,'第二路僅是暫不行動，請在抽牌前核對。'),{scope:timed[1],implicit:true});
    }
  }
  var takeOrWait = !matches.length && (q.match(/^(?:請問|我想知道|想問)?(?:我|我們)?(?:到底)?(?:該不該|要不要|應不應該)\s*(.+?)(?:[，,]|$)/) || q.match(/[，,](?:請問|想問|所以|那)?(?:我|我們)?(?:到底|現在)?(?:該不該|要不要|應不應該)\s*([^，,]+?)[嗎呢]?$/));
  if (takeOrWait) {
    var action = clean(takeOrWait[1], false);
    return action ? result('binary', action, notDoing(action), '比較採取這個行動與暫不採取，沒有新增其他方案。') : result('incomplete');
  }
  // 受詞在前的口語：「這間房子該不該買」「這份工作要不要接」，與「該不該買這間房子」是同一種取捨。
  // 「看上一間中古屋，屋主不肯降，這間要不要買」：前面幾句是背景，取捨在最後帶「要不要」的那一小句。
  var askPart = q.split(/[，,]/).filter(function(x){return /該不該|要不要|應不應該/.test(x);}).pop() || q;
  var topicFirst = !matches.length && askPart.trim().match(/^((?:這|那)[^，,]{1,12}?)(?:我|我們)?(?:到底)?(?:該不該|要不要|應不應該)\s*([^，,？?嗎呢]{1,10})[嗎呢]?$/);
  if (topicFirst) {
    var topicAction = clean(topicFirst[2] + topicFirst[1], false);
    if (topicAction) return result('binary', topicAction, notDoing(topicAction), '比較採取這個行動與暫不採取，沒有新增其他方案。');
  }
  // 「存了三年的錢要不要拿去買房」：前面那個受詞只是背景，拿主意的是本人。別人要不要做（他要不要娶我）是在問對方，不是兩條路。
  var other = /他|她|對方|男友|女友|老公|老婆|先生|太太|公司|老闆|主管|前任|客戶|房東|銀行|爸|媽|兒子|女兒|弟|妹|哥|姊|姐|朋友|同事|人家/;
  var objectFirst = !matches.length && askPart.trim().match(/^([^，,？?]{1,16}?)(?:該不該|要不要|應不應該)\s*([^，,？?嗎呢]{2,14}|[去買賣接簽生留走換報搬做收退存還借租養考讀念])[嗎呢]?$/), kinFirst = objectFirst && objectFirst[1].match(OURS);
  // 「媽媽該不該開刀」「貓要不要結紮」由問的人拿主意；「兒子要不要娶她」是兒子的打算
  if (objectFirst && (kinFirst ? !THEIRS.test(objectFirst[1].slice(kinFirst[0].length)) && !/^(?:分手|離婚|結婚|娶|嫁|告白|復合|回來|回家|原諒|跟[他她]|還我|理我)/.test(objectFirst[2]) : !other.test(objectFirst[1]))) {
    // 「同學會要不要去」「這筆單要不要接」：只有一個字的動作，把前面的東西接回來
    var objectAction = clean(objectFirst[2].length === 1 && !kinFirst && !/^(?:我|今|明|現在|下|這次)|後$/.test(objectFirst[1]) ? objectFirst[2] + objectFirst[1] : objectFirst[2], false);
    if (objectAction) return result('binary', objectAction, notDoing(objectAction), '比較採取這個行動與暫不採取，沒有新增其他方案。');
  }
  // 「公司要把我調去外地，我該答應嗎」和「要不要答應」是同一個問法。只收看得出是一個動作的說法。
  var shouldI = !matches.length && q.match(/(?:^|[，,])(?:請問|想問|那|所以)?(?:我|我們)?(?:到底|現在|是不是|還)?(?:應該|該|要)([^，,？?嗎呢]{1,12})嗎$/) || !matches.length && q.match(/(?:^|[，,])(?:請問|想問|那|所以)?(?:我|我們)?(?:今年|明年|現在|這次|真的|也)?(?:是不是|是否)(?:應該|該)([^，,？?嗎呢]{1,12}?)(?:了)?[嗎呢]?$/);
  if (shouldI && /^(?:要)?(?:主動|先|直接|答應|接受|接|借|買|賣|搬|離職|離開|離婚|辭|分手|放手|放棄|聯絡|找他|找她|告白|結婚|訂婚|復合|報名|報考|換|轉|投資|簽|提|繼續|等|原諒|生|考|去|留|回|加入|拒絕|做|開|租|貸|創業|退|存|還|跟|出國|請假|道歉|開口|檢舉|申請|翻臉|撕破臉|攤牌|講|說出|告(?!訴我)|嫁|娶|過去|低頭|認賠|認錯|停損|出手|插手|介入|幫|收|改|補|重考|休學|調|請|帶|送|養|領養|信|試|參加|去|離$|反擊|還擊|回擊|坦白|隱瞞|戒|賭|拚|拼)/.test(shouldI[1]) && !/怎|什麼|如何|相信|擔心|害怕|注意|小心/.test(shouldI[1])) {
    var shouldAction = clean(shouldI[1].replace(/^要/, '').replace(/^離$/, '離婚'), false);
    if (shouldAction) return result('binary', shouldAction, notDoing(shouldAction), '比較採取這個行動與暫不採取，沒有新增其他方案。');
  }
  /* 「這間房子買還是不買」「公司要派我去日本，去還是不去」：做不做由問的人決定，就是兩條路，要各看各的。
     「他來還是不來」「面試有上還是沒上」是別人的決定或結果，不在這裡。 */
  var DO = '參加|答應|接受|加入|離職|離婚|分手|復合|結婚|搬家|辭職|轉職|換工作|出國|留學|投資|買房|開店|創業|報名|告白|道歉|原諒|聯絡|簽約|續租|續約|續簽|出席|赴約|合作|合夥|頂讓|借錢|退出|放手|放棄|提告|和解|去|買|賣|接|見|簽|收|留|走|搬|換|辭|離|結|嫁|娶|生|租|退|借|還|投|報|考|讀|念|唸|開|做|試|等|追|放|幫|講|說|問|養|領|送|告|學|修|改|補|約|回|住|給|付|拿|用|辦|加|續|撐|忍';
  var doOrNot = matches.length === 1 && q.match(new RegExp('(?:^|[，,\\s])([^，,\\s]{0,14}?)(我們?)?(?:到底|現在|究竟)?(?:是不是)?(?:應該|該|要)?(' + DO + ')[，,\\s]*(?:還是|或是|或者)\\s*(?:先)?不(?:要)?(' + DO + ')(?:比較好|好)?[嗎呢]?$'));
  if (doOrNot && (doOrNot[3].indexOf(doOrNot[4]) === 0 || doOrNot[4].indexOf(doOrNot[3]) === 0) && !/會不會|有沒有|為什麼|可能|喜歡|(?:(?<!同學|聚|宴|音樂|演唱|家長|說明|分享|年|晚|約|茶|展覽|運動|工|商|協|公|社)會|能|想|愛)$/.test(doOrNot[1]) && (doOrNot[2] || !THEIRS.test(doOrNot[1]))) {
    // 只剩一個字時，把前面講過的那件事接回來：「他約我見面，見還是不見」→ 見面
    var doing1 = doOrNot[3], before = q.slice(0, q.indexOf(doOrNot[0])), full = doing1.length === 1 && before.match(new RegExp('.*' + doing1 + '([^，,。？?！!嗎呢的了我他她要還是]{1,7})(?=[，,\\s]|$)')), thing = doOrNot[1].replace(/^(?:那|所以)(?=我)|的$/, '');
    if (doing1.length === 1 && thing && !/^(?:跟|和|與|今|明|現在|下|到底)|後$/.test(thing) && !OURS.test(thing)) doing1 += thing; else if (full) doing1 += full[1];
    // 「同學會 去還是不去」：前面只寫了那件事的名字
    else if (/^[去買賣接簽收搬換租退投報考讀念唸開養修補續辦付留]$/.test(doing1) && /^[^，,。？?！!\s我你他她了要想會]{1,8}(?:會)?[，,\s]*$/.test(before)) doing1 += before.replace(/[，,\s]+$/, '');
    return result('binary', doing1, notDoing(doing1), '比較採取這個行動與暫不採取，沒有新增其他方案。');
  }
  var left = '', right = '';
  if (matches.length === 1) {
    left = mine ? clean(mine.act, false) : clean(optionClause(q.slice(0, matches[0].at)), true); right = clean(q.slice(matches[0].at + matches[0].value.length).replace(/[，,](?=因為|但|可是|不過|目前|現在|畢竟|有點|(?:我|到底)?(?:應該|該|要)?(?:選哪|怎麼選|怎麼決定|選什麼|如何選)|好(?:煩|難|猶豫)|我(?:很|好|真|怕|現在|目前)|想問|請問|麻煩|謝謝).*$/, '').replace(/^\s*(?:應該|該|要)(?!不|求|是)(?=.{2,})/, ''), false);
    if (/^[^，,]{2,}[，,]/.test(right)) right = clean(right.split(/[，,]/)[0], false);
    if (left.slice(0, 1) === '賣' && right === '租') right = '租出去';
    // 「要跟爸爸還是媽媽住」：前後共用「跟……住」
    var along = left.match(/^(跟|和)([^，,住去過]{1,6})$/), tail = along && right.match(/^(?:跟|和)?([^，,]{1,6}?)(住|去|過|生活|一起.{1,4})$/);
    if (tail) { left += tail[2]; right = along[1] + tail[1] + tail[2]; }
    if (!left || !right) return result('incomplete', left, right, '請把另一個方案補齊，才能分別安排兩路牌位。');
    if (decisionCue && /[、]/.test(left + right)) return result('multiple');
    if (decisionCue && /(?:選|考慮)[^，,]+[，,][^，,]+$/.test(q.slice(0, matches[0].at).replace(/[，,\s]+$/, ''))) return result('multiple');
    // 「她還是喜歡我嗎」means "still", not A=her, B=likes me.
    if (/^(?:他|她|你|我|它|對方|我們|他們|她們)(?:現在|最近|今年|明年)?$/.test(left)) return result('none', null, null, '「還是」在這裡表示仍然如此，不是兩個方案。');
    var actionStart = /^(?:先|暫時|繼續|直接|乾脆|主動|全職|兼職|考|報考|重考|休學|出國|留學|升學|就業|工作|上班|打工|進修|跳槽|跳去|轉行|改行|退休|離婚|自己(?:開|做|創)|開店|收掉|收起來|頂讓|結束|開刀|動手術|保守治療|忍(?:著|住|耐)|攤牌|道歉|原諒|回(?:到|去|來)?|待在|住在|結婚|嫁|娶|留在|留下|留職|離職|離開|辭職|轉職|換到|換去|換|轉到|轉去|調到|調去|接受|拒絕|搬到|搬去|搬家|搬回|搬出|續租|退租|租屋|移居|住|買|賣|租|投資|創業|接案|加入|加盟|自創|報名|就讀|讀|念|告白|分手|復合|維持|放棄|放下|聯絡|等待|去|不去|不買|不賣|不投資|暫不|做(?=正職|兼職|全職|生意|直播|網拍|業務|家管)|用(?!力|心)|進場|出場|加碼|減碼|停損|續抱|再等|再看|貸款|借錢|付現|刷卡|分期|提告|和解|調解|調部門|轉部門|剖腹|自然產|領養|自己(?!的)|跟.{1,12}(?:告白|合夥|合作|復合|在一起|結婚|去|住|講|談|說))/;
    // 右邊自己有動作就不用借左邊的動詞：「租店面還是做網路」不能變成「租做網路」
    var ownVerb = /^(?:先|暫|繼續|直接|乾脆|主動|自己|自行|一起|再|不|讓|給|請|送|做|開|辦|登記|在|跟|和|把|拿|等|找|換|轉|改|學|跳|打|看|吃|用|住|去|回|來|留|待|搬|買|賣|租|存|還|投|貸|借|退|辭|離|結|生|剖|自然產|手術|治療|保守|化療|放|忍|撐|硬|攤|道歉|原諒|告|提|加盟|加入|自創|創業|接|拒|考|報|讀|唸|念|出國|留學|就業|工作|打工|休|重|選|走|收|頂|關|分手|復合|維持|認|說|講|聯絡|約|傳|搭|坐|騎|陪|照顧|養|領|結紮|安樂|申請|觀察|裝|修|蓋|簽|談|試|參加|續|抱(?!歉)|持有|加碼|減碼|攤平|停損|觀望|觀察|真的|太|很|因為|被|有|沒|是|會(?!計))/;
    var labels = /^[AB甲乙](?:公司|方案|選項)?$/i.test(left) && /^[AB甲乙](?:公司|方案|選項)?$/i.test(right);
    // Polarity alternatives are one outcome proposition, not two hypotheses or two user choices:
    // 「會聯絡還是不聯絡」「喜歡還是不喜歡」「能成功還是不能成功」.
    function polarityCore(v){return String(v||'').replace(/^(?:我|你|他|她|它|對方|我們|你們|他們|她們)/,'').replace(/^(?:到底|現在|最近|未來|之後)/,'').replace(/^(?:會不會|會|能不能|能|可不可以|可以|是否|是不是|有沒有|有|可能)/,'').replace(/^(?:不會|不能|不可以|不可|沒有|沒|未|不)/,'').replace(/[嗎呢\s]/g,'').trim();}
    var lc=polarityCore(left), rc=polarityCore(right), rightNegative=/^(?:不會|不能|不可以|不可|沒有|沒|未|不)/.test(right), leftNegative=/^(?:不會|不能|不可以|不可|沒有|沒|未|不)/.test(left.replace(/^(?:我|你|他|她|它|對方|我們|你們|他們|她們)/,''));
    if(lc&&rc&&(rightNegative!==leftNegative)&&(lc===rc||lc.endsWith(rc)||rc.endsWith(lc)||mine&&rc===polarityCore(mine.bare))&&(mine||/^(?:我|我們)?(?:到底|現在|是不是|究竟)?(?:應該|該|要)(?!是)/.test(optionClause(q.slice(0,matches[0].at)).trim())||/^(?:先)?(?:不要|別)/.test(right))){
      // 「我該離職還是不離職」問的是要不要做；「他會聯絡還是不聯絡」才是同一件事的正反結果。
      var doing=rightNegative?left:right;if(mine&&rightNegative)doing=clean(mine.act,false);return result('binary',doing,notDoing(doing),'比較採取這個行動與暫不採取，沒有新增其他方案。');
    }
    if(lc&&rc&&(rightNegative!==leftNegative)&&(lc===rc||lc.endsWith(rc)||rc.endsWith(lc)))return result('outcome_polarity',null,null,'這是同一事件的正反結果，不是兩個可採取方案，也不是兩個獨立原因假設。');
    var hypothesis = /^(?:只是|僅僅|單純)|禮貌|客氣|沒興趣|不喜歡|不愛|挑戰|變糟|失敗|生氣|隱瞞/.test(right) || /(?:會(?!計)|能|是|喜歡|愛我|機會|變好|上漲|下跌)/.test(left);
    // 口語二選一常把第二個選項省略共同動詞，例如「買iPhone還是Samsung」「去台北還是高雄發展」。
    // 只有第一側明確是可執行動作、第二側是短方案名時才繼承動詞；不套用到「會不會／喜不喜歡」等結果假設。
    var sharedActionMatch = left.match(decisionCue ? /^(買|賣|租|投資|去|到|留在|搬到|搬去|讀|念|唸|用|選|加入|接受|拒絕|吃|換|改用|考|填|走|拼|學|做|找|住|取名|看(?=中醫|西醫))(?!壞|錯|不|完|了|過|起來|掉)(.+)$/ : /^(買|賣|租|投資|去|到|留在|搬到|搬去|讀|念|用|選|加入|接受|拒絕|吃|換|改用|做|找|考|學)(?!壞|錯|不|完|了|過|夢|愛|到|會)(.+)$/);
    // A bare place after 搬到/搬去 is the alternative destination, not an
    // incomplete action label. Keep the action in the original question's
    // shared context instead of duplicating it into the branch identity.
    var sharedMoveDestination = sharedActionMatch && /^(?:搬到|搬去)$/.test(sharedActionMatch[1]) && /^[^，,。！？?；;\s]{1,8}$/.test(right);
    var inheritedAction = sharedActionMatch && !sharedMoveDestination && !actionStart.test(right) && !ownVerb.test(right) && right.length <= 24 && !/[嗎呢？?]/.test(right) && !hypothesis;
    if (inheritedAction) right = sharedActionMatch[1] + right;
    // 「換到新部門好，還是留在原部門」：方案後接「好／比較好／划算」再接「還是」，是兩方案比較的口語型。
    var explicitComparisonTail = /(?:比較|較|更)(?:適合(?:我|我們)?|好|有利|可行|值得)|(?:哪裡|哪邊|哪一邊).*(?:適合|好|有利|發展)/.test(q) || (!hypothesis && /(?<!變|會變|越來越|比較|更|不|沒|是|會|能)(?:好|划算|適合|有利|值得)[，,]?\s*(?:還是|或是|或者)/.test(q)) || (!hypothesis && /(?:還是|或是|或者)[^，,。？?]*(?<!變|不|沒)(?:好|划算|適合|有利|值得)(?:[？?]|$)/.test(q));
    if (!decisionCue && !explicitComparisonTail && !labels && !(actionStart.test(left.replace(/^(?:現在|馬上|今年|明年|這次|上半年|下半年|年底)/, '')) && actionStart.test(right.replace(/^(?:明年|年底|之後|以後|下半年)/, ''))) && !inheritedAction) return result(hypothesis ? 'hypotheses' : 'ambiguous', null, null, '這是在詢問狀況或不同解釋；沒有確認是命主可選的兩個行動。');
    return result('binary', left, right, '先比較兩個原文方案各自的條件與走向，再看共同限制。');
  }
  // 「跟」can be inside an action. Use it as a separator only for an explicit comparison.
  var comparison = q.match(/^(?:請)?(?:幫我)?比較\s*(.+?)(?:與|和|跟)\s*(.+?)(?:[，,]\s*)?(?:哪個|哪一個|何者)(?:比較|較|更)?(?:適合|好|有利|可行)/) || q.match(/^(.+?)(?:與|和|跟)\s*(.+?)(?:[，,]\s*)?(?:哪個|哪一個|何者)(?:比較|較|更)?(?:適合|好|有利|可行)/);
  // 「A男和B男我該選誰」「台北和高雄我該去哪裡發展」「北一女跟中山哪間好」
  var pickOne = !comparison && q.match(/^(.{1,20}?)(?:與|和|跟)\s*(.{1,20}?)(?:[，,]\s*)?(?:我|我們)?(?:到底)?(?:應該|該|要)?(選|挑|去|到|買|讀|念|唸|考|租|住|接|嫁)?(?:哪(?:一)?(?:個|間|家|所|邊|位|份|台|支|款|條|科|系|裡|種)|誰)(?:比較|較|更)?(?:適合(?:我|我們)?|好|有利|可行|值得)?(?:發展|工作|讀書|住|唸|讀|買|租)?[嗎呢]?$/);
  if (pickOne && (pickOne[3] && !/選|挑|嫁|接/.test(pickOne[3])) && (OURS.test(pickOne[1]) || THEIRS.test(pickOne[1]) || OURS.test(pickOne[2]) || THEIRS.test(pickOne[2]))) pickOne = null;
  if (pickOne) comparison = pickOne;
  if (comparison) {
    left = clean(comparison[1], true); right = clean(comparison[2], false);
    if (left && right && !/^(?:我|我們|他|她|你)$/.test(left) && !/^(?:我|我們|他|她|你)$/.test(right)) return result('binary', left, right, '按原問句的比較對象安排 A、B 牌位。');
  }
  // 「一份薪水高但是要輪班，一份週休二日，要選哪一個」：兩個選項寫在前面
  var each = raw.match(/一(份|間|個|家|邊|種|條|位)([^，,。？?]{2,26})[，,。]\s*(?:另)?(?:外)?一\1([^，,。？?]{2,26})/);
  if (each && /選哪|哪(?:一)?(?:個|份|間|家|邊|種|條|位)|怎麼選|該選|選誰/.test(raw.slice(each.index + each[0].length))) {
    var side = function(x){return clean(x, false).replace(/但是/g, '但').replace(/^(?:是|的)/, '').slice(0, 16);};
    if (side(each[2]) && side(each[3])) return result('binary', side(each[2]), side(each[3]), '原句前面已經把兩個選項寫清楚。');
  }
  if (/(?:還是|或者|或是|或)\s*$/.test(q)) return result('incomplete');
  if (/(?:要|該|應該)?選哪(?:一個|個)?[呢嗎]?$|^(?:我要|我該|我應該|請)?二選一$/.test(q)) return result('incomplete');
  return result('none');
}
// END SHARED DECISION PARSER

// BEGIN SHARED QUESTION PLANNER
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
// END SHARED QUESTION PLANNER
  function detectRelation(q,scopes){
    var measured=(analyzeReadingQuestion(q).clauses||[]).reduce(function(acc,f){return acc.concat((f.measurementGoals||[]).filter(m=>m.queryUse!=='conditional-premise'));},[]);
    if(measured.length>=2&&/哪個|哪一|何者|比較|較早|較晚|先達|先到/.test(q)){
      var targets=measured.map(function(g){return {metric:g.metric,metricKind:g.metricKind,financialBasis:g.financialBasis,metricPeriod:g.cadence,currency:g.currency,recurrence:g.recurrence,operator:g.operator,thresholdValue:parseChineseNumber(g.thresholdSurface),thresholdSurface:g.thresholdSurface,source:g.source};});
      return {id:'R01',type:'alternative_comparison',operator:'compare',operatorText:'比較原句各達標條件',left:targets[0].source,right:targets[1].source,scale:/早|晚|先|後|時間/.test(q)?'達標先後':'達標條件',targetMeasurements:targets,source:q};
    }
    // 原文明確給了兩個方案（含 A：…；B：… 標籤）時，方案本身就是比較關係；方案裡的「兩週、三個月」是方案內容，不是數值門檻。
    var decision=classifyDecisionQuestion(stripSpreadDirective(q));
    if(decision.kind==='binary')return {id:'R01',type:'alternative_comparison',operator:'choose',operatorText:'比較原文兩個方案',left:decision.left,right:decision.right,scale:'suitability',source:decision.source};
    var numeric=detectNumericThreshold(q,scopes);if(numeric)return numeric;
    var core=cleanCore(q,scopes);
    if(/^(hypotheses|multiple|ambiguous|incomplete)$/.test(decision.kind))return null;
    var bm=core.match(/^(.{1,36}?)\s*比(?!較)\s*(.{1,48}?)(?:嗎|呢|？|\?|$)/);
    if(bm){
      var tail=text(bm[2]),detail=tail.match(/^(.+?)(?:的)?(營業額|營收|收入|薪水|獲利|利潤|成本|價格|金額|數量|人數|成績|表現|速度|高度|重量|價值|穩定度)(更|較)?(高|低|多|少|好|差|快|慢|強|弱|穩定)$/);
      if(detail)return {id:'R01',type:'entity_comparison',operator:'comparative',operatorText:text(detail[3])+detail[4],left:stripComparisonOperand(bm[1]),right:stripComparisonOperand(detail[1]),scale:detail[2],source:bm[0]};
      var simple=tail.match(/^(.+?)(更|較)?(成功|適合|有利|穩定|好|差|快|慢|高|低|多|少|強|弱)$/);
      if(simple){var scaleMap={成功:'成功程度',適合:'適合度',有利:'有利程度',穩定:'穩定度',好:'整體表現',差:'整體表現',快:'速度',慢:'速度',高:'高度／程度',低:'高度／程度',多:'數量／程度',少:'數量／程度',強:'強度',弱:'強度'};return {id:'R01',type:'entity_comparison',operator:'comparative',operatorText:text(simple[2])+simple[3],left:stripComparisonOperand(bm[1]),right:stripComparisonOperand(simple[1]),scale:scaleMap[simple[3]]||simple[3],source:bm[0]};}
    }
    var patterns=[{re:/(.{1,48}?)\s*(超過|高於|大於|多於)\s*(.{1,48}?)(?:嗎|呢|？|\?|$)/,op:'gt'},{re:/(.{1,48}?)\s*(低於|小於|少於|不及)\s*(.{1,48}?)(?:嗎|呢|？|\?|$)/,op:'lt'},{re:/(.{1,48}?)\s*(等於|相同於|一樣多|持平)\s*(.{1,48}?)(?:嗎|呢|？|\?|$)/,op:'eq'}];
    for(var i=0;i<patterns.length;i+=1){var m=core.match(patterns[i].re);if(!m)continue;
      var rawLeft=text(m[1]),rawRight=text(m[3]),lm=splitEntityMetric(stripComparisonOperand(rawLeft)),rm=splitEntityMetric(stripComparisonOperand(rawRight));
      var inferredScale=lm.metric||rm.metric||(/成功|達成|實現/.test(rawLeft+rawRight)?'成功程度':'model_resolve_same_scale');
      return {id:'R01',type:'entity_comparison',operator:patterns[i].op,operatorText:m[2],left:lm.entity,right:rm.entity,scale:inferredScale,source:m[0]};}
    return null;
  }

  function queryTarget(q,scopes,intent){
    var core=cleanCore(q,scopes);core=core.replace(/^(?:我|本人)(?:的)?/,'').replace(/^(?:請|幫我|請幫我|想問|我想問)\s*/,'').replace(/^想(?:要)?(?:完整|全面|深入|詳細)?(?:知道|了解|看看|詢問|問)\s*/,'').replace(/^把(?:我|本人)?(?:的)?\s*/,'');
    if(intent.causal)core=core.replace(/^(?:為什麼|為何|什麼原因|怎麼會)/,'');
    if(intent.timing)core=core.replace(/^(?:什麼時候|何時|幾時|多久)/,'').replace(/^(?:會|能|可以|可能)/,'');
    core=core.replace(/(?:為何|如何|怎麼樣|怎樣|是什麼|會怎樣|會如何|會怎麼發展|嗎|呢)$/,'').replace(/(?:徹底)?攤開$/,'');
    if(intent.location)core=core.replace(/(?:在)?哪(?:裡|邊)|何處|什麼位置|哪個方向/g,'位置');
    if(intent.advice)core=core.replace(/(?:我)?(?:該|應該)?(?:怎麼做|怎麼辦|如何改善|下一步|怎麼找|如何找)$/,'');
    if(intent.hidden||intent.external){
      core=core.replace(/(?:有)?(?:哪些|什麼|何種|有何)?(?:隱藏|背後|未察覺|盲點|外在|環境)(?:與|和|及|或)?(?:隱藏|背後|未察覺|盲點|外在|環境)?(?:條件|影響|因素|力量|作用)?$/,'');
      core=core.replace(/(?:忽略了?|未察覺|不知道的)(?:哪些|什麼|何種)?(?:外在|環境|隱藏|背後|盲點)+(?:條件|影響|因素|力量|作用)?$/,'');
    }
    return text(core)||'整體事件／狀態';
  }

  function buildShape(intent,relation,scopes,domains){
    if(intent.exhaustive)return 'exhaustive'; if(intent.narrative)return 'narrative';
    if(relation&&relation.type==='alternative_comparison')return 'choice'; if(relation&&relation.type==='entity_comparison')return 'comparison';
    if(relation&&relation.type==='fixed_numeric_threshold'&&intent.timing)return 'threshold_timing';
    if(relation&&relation.type==='fixed_numeric_threshold')return 'threshold';
    if(intent.enumeration)return intent.timing?'enumeration_timing':((scopes||[]).some(function(s){return s.bounded;})?'bounded_enumeration':'open_enumeration');
    if(intent.yearReview)return 'year_review';
    if(intent.timing)return 'timing'; if(intent.knownDyad)return 'dyad'; if(intent.location)return 'location';
    if(intent.decision)return intent.conflict?'conflict':'decision';
    if(intent.pattern||intent.spiritual)return 'deep_structure';
    if(intent.annual)return 'annual';
    // 有相對期間（接下來三個月、未來半年）但不是是非題：走相對時間線。
    if((scopes||[]).some(function(s){return s.bounded&&s.kind!=='calendar_year';})&&!intent.yesNo&&!intent.multiDomain)return 'period_outlook';
    if((scopes||[]).some(function(s){return s.bounded;})&&intent.yesNo)return 'bounded_yes_no';
    if(intent.annualSingleDomain&&!intent.timing)return 'annual_single_domain';
    if(intent.multiDomain)return 'multi_domain'; if(intent.hidden||intent.external)return 'hidden_external'; if(intent.deepOverview)return 'deep_overview'; if(intent.conflict)return 'conflict';
    if(intent.causal||intent.advice)return 'cause_action'; if(intent.yesNo)return 'yes_no'; return 'simple';
  }
  function requiredObservables(intent,relation,scopes,domains,shape){
    var req=['state'];
    if(intent.yesNo)req.push('realization');
    if(intent.enumeration){req.push('enumeration');if(intent.enumerationRequest&&/注意|留意|關注|檢查/.test(intent.enumerationRequest.attentionFocus+' '+intent.enumerationRequest.surface))req.push('attention_focus');if((scopes||[]).some(function(s){return s.bounded;}))req.push('bounded_outcome');if(intent.truthGate)req.push('realization');}
    if(relation&&relation.type==='fixed_numeric_threshold'){req.push('threshold_outcome');if(intent.timing){req.push('temporal_sequence','trajectory');}if((scopes||[]).some(function(s){return s.bounded;}))req.push('bounded_outcome');}
    if(relation&&(relation.type==='entity_comparison'||relation.type==='alternative_comparison'))req.push('comparison_outcome');
    if(relation&&relation.targetMeasurements){req.push('threshold_outcome');if(relation.scale==='達標先後')req.push('temporal_sequence');if(relation.targetMeasurements.some(m=>m.metricPeriod))req.push('continuity');}
    if(intent.causal)req.push('cause'); if(intent.advice)req.push('advice'); if(intent.timing)req.push('temporal_sequence'); if(intent.knownDyad)req.push('dyad');
    if(intent.annual){req.push('annual_overview');req.push('domain_coverage');}
    else if(intent.annualSingleDomain){
      // 「今年何時」的年份是搜尋窗口，由時間線承接；其他單領域年題才要求截止年末的結果位。
      if(!intent.timing)req.push('bounded_outcome');
      req.push('trajectory');
    }else if(intent.multiDomain)req.push('domain_coverage');
    if(intent.hidden)req.push('hidden'); if(intent.external)req.push('external'); if(intent.location)req.push('location'); if(intent.pattern||intent.spiritual)req.push('structural_depth');
    if(intent.narrative)req.push('narrative'); if(intent.exhaustive)req.push('exhaustive');
    if((scopes||[]).some(function(s){return s.bounded;})&&intent.yesNo&&!relation)req.push('bounded_outcome');
    if(/未來|走向|結果|發展|之後|最後|結局/.test(intent._q||''))req.push('trajectory');
    if(intent.conflict)req.push('obstacle');
    return uniq(req);
  }

  function questionFocus(q) {
    return text(q).replace(/(?:我)?(?:並?不是|並?非)(?:在)?(?:問|要問|想問|詢問)[^，。；;！？?]*?(?=而是|[，。；;！？?]|$)/g, '')
      .replace(/(?:不用|不要用|不使用|不採用|排除)\s*(?:Mathers\s*)?(?:凱爾特十字(?:牌陣)?|生命之樹(?:牌陣)?|(?:黃道)?十二宮(?:牌陣)?|五十四張(?:牌陣|牌)?|54\s*張(?:牌陣|牌)?|二十一張(?:牌陣|牌)?|21\s*張(?:牌陣|牌)?|三牌陣|五牌陣|關係牌陣|時間線牌陣|十字牌陣)/gi, '')
      .replace(/^[，。；;！？?\s]+|[，。；;！？?\s]+$/g, '').trim();
  }
  function comparisonKind(q) {
    return classifyDecisionQuestion(stripSpreadDirective(q)).kind;
  }

  function compileQuestion(question,options){
    options=options||{};
    var q=normalize(question)||'（未提供明確問題）';
    var readingQuestion=analyzeReadingQuestion(text(question));
    var analysisQ=questionFocus(q)||q;
    var clauses=splitQuestionClauses(analysisQ);
    var scopes=detectScopes(analysisQ,options.referenceDate,options.timezone),domains=detectDomains(analysisQ);
    var clauseMeta=clauses.map(function(clause,index){
      var analysisSurface=stripSpreadDirective(clause.surface)||clause.surface;
      var cs=detectScopes(analysisSurface,options.referenceDate,options.timezone),cd=detectDomains(analysisSurface),ci=detectIntent(analysisSurface,cs,cd,/[？?]/.test(String(question||'')));
      ci._q=analysisSurface;
      var languageFrame=(readingQuestion.clauses||[]).find(function(f){return normalize(f.text)===normalize(analysisSurface);})||(readingQuestion.clauses||[])[clauses.indexOf(clause)];
      var clauseRelation=detectRelation(analysisSurface,cs);if(clauseRelation)clauseRelation.id='R'+pad(index+1,2);
      return {clause:clause,analysisSurface:analysisSurface,scopes:cs,domains:cd,intent:ci,relation:clauseRelation,attribute:attributeRequest(analysisSurface,languageFrame),languageFrame:languageFrame||null};
    });
    var inheritedScopeNotes=[];
    clauseMeta.forEach(function(meta,index){
      if(index>0&&!meta.scopes.length&&!meta.attribute&&clauseMeta[0]&&clauseMeta[0].scopes.length){
        meta.scopes=clone(clauseMeta[0].scopes);meta.inheritedScope=true;
        inheritedScopeNotes.push({eventIndex:index,scope:meta.scopes.map(function(x){return x.surface;}).join('、')});
      }
    });
    var intent=detectIntent(analysisQ,scopes,domains,/[？?]/.test(String(question||'')));intent._q=analysisQ;
    ['causal','choice','decision','yearReview','timing','advice','hidden','external','pattern','spiritual','narrative','exhaustive','deepOverview','practical','location','conflict','yesNo','truthGate','enumeration','descriptive'].forEach(function(k){
      intent[k]=!!intent[k]||clauseMeta.some(function(x){return !!x.intent[k];});
    });
    intent.enumerationRequest=intent.enumerationRequest||clauseMeta.map(function(x){return x.intent.enumerationRequest;}).find(Boolean)||null;
    // 人物共指只由第一個非屬性事件建立。附屬「她幾歲／他是誰」不得把未知人物誤升格為既知雙方。
    var primaryMeta=clauseMeta.find(function(x){return !x.attribute;})||clauseMeta[0];
    intent.knownDyad=!!(primaryMeta&&primaryMeta.intent&&primaryMeta.intent.knownDyad);
    intent.unknownPerson=!!(primaryMeta&&primaryMeta.intent&&primaryMeta.intent.unknownPerson);
    if(intent.unknownPerson)intent.knownDyad=false;
    var yearScope=scopes.some(function(s){return s.kind==='calendar_year';});
    intent.multiDomain=!!intent.multiDomain||(domains.length>=2&&clauseMeta.some(function(meta,i){return i>0&&meta.domains.some(function(id){return clauseMeta[0].domains.indexOf(id)<0;})&&/如何|怎樣|運勢|會不會|能不能|嗎/.test(meta.analysisSurface);}));
    // 年份＋多個關鍵字不等於年度總覽；只有原句確實並列多領域時才升格為 annual overview。
    if(yearScope&&intent.multiDomain)intent.annual=true;
    intent.annualSingleDomain=yearScope&&domains.length===1&&!intent.annual;
    var relations=clauseMeta.map(function(x){return x.relation;}).filter(Boolean);
    // 方案若被分句（A：…；B：…），逐句看不到兩個方案；整句再判一次，原文明列的兩個方案就是比較關係。
    var wholeDecision=classifyDecisionQuestion(stripSpreadDirective(text(question)));
    if(wholeDecision.kind==='binary'&&!relations.some(function(r){return /comparison/.test(r.type);}))relations.unshift({id:'R00',type:'alternative_comparison',operator:'choose',operatorText:'比較原文兩個方案',left:wholeDecision.left,right:wholeDecision.right,scale:'suitability',source:wholeDecision.source});
    var relation=relations[0]||null;
    var shape=buildShape(intent,relation,scopes,domains);
    var atoms=[],entities=[{id:'QUERENT',type:'querent',source:'問卜者'}],constraints=[],assumptions=[],events=[],graphRelations=[];
    var explicitThird=q.match(/^([^，。！？?]{1,20}?)(?:的)(?:今年|明年|未來|目前|現在)?(?:運勢|狀況|感情|工作|事業|健康|財運)/),actor='QUERENT';
    if(explicitThird&&!/^我$|^本人$/.test(text(explicitThird[1]))){actor='ACTOR_1';entities.push({id:actor,type:'query_explicit_actor',surface:text(explicitThird[1]),source:explicitThird[1]});}
    var explicitSelf=/(?:我|本人)(?:的)?/.test(q),hasExplicitEventActor=clauseMeta.some(function(meta){return !!(meta.languageFrame&&meta.languageFrame.subjectRef);}),implicitActor=actor==='QUERENT'&&!explicitSelf&&!hasExplicitEventActor;
    if(implicitActor)assumptions.push({id:'AS01',type:'deictic_subject_resolution',value:'省略主詞依占卜語境解析為問卜者本人',status:'explicitly_marked'});
    inheritedScopeNotes.forEach(function(note){assumptions.push({id:'AS'+pad(assumptions.length+1,2),type:'scope_ellipsis_resolution',value:'後續平行子問句沿用前一子問句明示範圍：'+note.scope,status:'explicitly_marked'});});
    function atom(kind,value,role,source,eventId,implicit){value=text(value);if(!value)return;atoms.push({id:'A'+pad(atoms.length+1,2),kind:kind,text:value,source:text(source||value),essential:true,eventId:eventId||'QUERY_EVENT',role:role,implicit:!!implicit});}
    var rootEntityId='';
    if(intent.unknownPerson){
      rootEntityId='UNBOUND_ENTITY_01';
      entities.push({id:rootEntityId,type:'unbound_person',source:'原問句中的未知人物／新對象',bindingStatus:'conditional_unbound'});
    }
    var personIds=Object.create(null);
    clauseMeta.forEach(function(meta,index){var intro=(meta.languageFrame&&meta.languageFrame.entityReference&&meta.languageFrame.entityReference.introduced)||[];intro.forEach(function(p){
      if(personIds[p.entity])return;
      var id=index===0&&rootEntityId?rootEntityId:'PERSON_'+pad(Object.keys(personIds).length+1,2);
      var entity=entities.find(function(e){return e.id===id;});
      if(!entity){entity={id:id,type:'unbound_person'};entities.push(entity);}
      Object.assign(entity,{surface:p.entity,source:p.surface,bindingStatus:p.bindingStatus,existence:p.existence,introducedEventId:index===0?'QUERY_EVENT':'QUERY_EVENT_'+pad(index+1,2),exclusions:clone(meta.languageFrame.entityReference.excluded)});
      personIds[p.entity]=id;
    });});
    function referenceEntity(lang,surface){
      var label=lang.subjectRef||surface||'未明示人物',ambiguous=lang.subjectSource==='surface_pronoun_ambiguous_context';
      if(!ambiguous&&personIds[label])return personIds[label];
      // An unresolved external pronoun can inherit the first queried unknown
      // person. Explicit current partners and ambiguous candidate sets cannot.
      if(!ambiguous&&rootEntityId&&/^(?:他|她|對方|這個人|那個人)$/.test(label)&&lang.coreferenceSourceIndex==null)return rootEntityId;
      var id='PERSON_'+pad(Object.keys(personIds).length+1,2);
      if(!ambiguous&&personIds[label])return personIds[label];
      entities.push({id:id,type:ambiguous?'ambiguous_person_reference':'query_explicit_actor',surface:label,source:surface||label,bindingStatus:ambiguous?'ambiguous':/surface_pronoun_external/.test(lang.subjectSource||'')?'external_deictic':'explicit_reference',candidates:clone(lang.coreferenceCandidates||[])});personIds[label]=id;return id;
    }
    clauseMeta.forEach(function(meta,index){
      var clause=meta.clause.surface,analysisClause=meta.analysisSurface||clause,eventId=index===0?'QUERY_EVENT':'QUERY_EVENT_'+pad(index+1,2),lang=meta.languageFrame||{},roles={actor:actor,eventActor:'',target:'',subject:'',metric:'',metricCadence:'',threshold:'',leftOperand:'',rightOperand:'',attribute:'',comparator:'',queryOperator:'',willingness:false,actionSequence:[],participants:[],optionSetState:'',requestedItems:'',attentionFocus:'',truthGate:false,lexicalInterpretation:null};
      var eventType='qualitative_state_query',predicate='describe_state',modality=(analysisClause.match(/(?:一定|必然|應該|可能|會不會|能不能|可不可以|是否|有沒有|可以|能夠|能否|可否|要不要|應不應該|會|能)/)||[])[0]||'open';
      atom('actor',actor==='QUERENT'?'問卜者本人':text(explicitThird&&explicitThird[1]),'actor',actor==='QUERENT'?(implicitActor?'語境預設問卜者':(q.indexOf('本人')>=0?'本人':'我')):text(explicitThird&&explicitThird[1]),eventId,implicitActor);
      var rel=meta.relation;
      if(meta.attribute){
        var subjectId=referenceEntity(lang,meta.attribute.subjectSurface),personEntity=entities.find(function(e){return e.id===subjectId;});
        eventType='person_attribute_query';predicate='query_person_attribute';roles.subject=subjectId;roles.attribute=meta.attribute.attributeRole;roles.queryOperator=meta.attribute.queryOperator||'exact_attribute';roles.personBinding={entityId:subjectId,surface:personEntity.surface||personEntity.source,status:personEntity.bindingStatus,candidates:clone(personEntity.candidates||[]),excluded:clone(personEntity.exclusions||[]),sourceClause:lang.coreferenceSourceIndex};roles.attributeComparison=meta.attribute.comparison||null;
        atom('entity_reference',meta.attribute.subjectSurface||'該人物','subject',meta.attribute.source,eventId,false);
        atom('requested_attribute',meta.attribute.label,'attribute',meta.attribute.matched,eventId,false);
        atom('query_operator',queryOperatorLabel(roles.queryOperator),'queryOperator',clause,eventId,false);
        if(index>0&&personEntity.introducedEventId)graphRelations.push({id:'QR'+pad(graphRelations.length+1,2),type:'conditional_coreference',fromEventId:eventId,toEventId:personEntity.introducedEventId,entityId:subjectId,source:meta.attribute.subjectSurface||'附屬人物指稱',rule:'人物存在仍屬原題待判前提；共指保持同一人物，未量測屬性明示未量測，不另造人物或重新抽牌。'});
      }else if(rel&&rel.type==='fixed_numeric_threshold'){
        var asksWhen=!!meta.intent.timing;eventType=asksWhen?'threshold_attainment_timing':'fixed_threshold_event';predicate=asksWhen?'identify_threshold_attainment_time':'cross_fixed_threshold';var sid='SUBJECT_'+pad(index+1,2);entities.push({id:sid,type:'query_subject',surface:rel.subject,owner:'QUERENT',source:rel.subject});roles.subject=sid;roles.metric=rel.metric;roles.metricCadence=rel.metricPeriod||'';roles.threshold='THRESHOLD_'+pad(index+1,2);roles.comparator=rel.operator;roles.queryOperator=asksWhen?'relative_timing_to_threshold':'truth_or_realization';
        atom('subject',rel.subject,'subject',rel.subject,eventId);atom('measured_attribute',rel.metric,'metric',rel.metric,eventId);if(roles.metricCadence)atom('measurement_cadence',roles.metricCadence,'metricCadence',roles.metricCadence,eventId);atom('comparator',rel.operatorText,'comparator',rel.operatorText,eventId);atom('threshold_value',rel.thresholdSurface+'〔'+rel.thresholdValue+'〕','threshold',rel.thresholdSurface,eventId);atom('query_operator',queryOperatorLabel(roles.queryOperator),'queryOperator',clause,eventId);
      }else if(rel&&rel.type==='alternative_comparison'){
        eventType='alternative_comparison';predicate='compare_branches';var leftId='REL_LEFT_'+pad(index+1,2),rightId='REL_RIGHT_'+pad(index+1,2);entities.push({id:leftId,type:'query_explicit_operand',surface:rel.left,source:rel.left});entities.push({id:rightId,type:'query_explicit_operand',surface:rel.right,source:rel.right});roles.leftOperand=leftId;roles.rightOperand=rightId;roles.comparator=rel.operator;roles.attribute=rel.scale;roles.queryOperator='choice';
        atom('left_operand',rel.left,'leftOperand',rel.left,eventId);atom('comparator',rel.operatorText,'comparator',rel.source,eventId);atom('right_operand',rel.right,'rightOperand',rel.right,eventId);atom('measured_attribute',scaleLabel(rel.scale),'attribute',rel.scale,eventId);atom('query_operator',queryOperatorLabel('choice'),'queryOperator',clause,eventId);
      }else if(rel){
        eventType='entity_comparison';predicate='compare_on_same_scale';var lId='REL_LEFT_'+pad(index+1,2),rId='REL_RIGHT_'+pad(index+1,2);entities.push({id:lId,type:'query_explicit_operand',surface:rel.left,source:rel.left});entities.push({id:rId,type:'query_explicit_operand',surface:rel.right,source:rel.right});roles.leftOperand=lId;roles.rightOperand=rId;roles.comparator=rel.operator;roles.attribute=rel.scale;roles.queryOperator='truth_or_realization';
        atom('left_operand',rel.left,'leftOperand',rel.left,eventId);atom('measured_attribute',scaleLabel(rel.scale),'attribute',rel.source,eventId);atom('comparator',rel.operatorText,'comparator',rel.operatorText,eventId);atom('right_operand',rel.right,'rightOperand',rel.right,eventId);atom('query_operator',queryOperatorLabel('truth_or_realization'),'queryOperator',clause,eventId);
      }else if(lang.evaluation){
        var evalTarget=text(lang.evaluation.targetRef)||'原問句所指對象',evalId='EVALUATION_TARGET_'+pad(index+1,2);entities.push({id:evalId,type:'query_evaluation_target',surface:evalTarget,source:lang.evaluation.cue||clause});eventType='criterion_evaluation';predicate='evaluate_target_against_stated_criterion';roles.target=evalId;roles.evaluator=lang.evaluation.evaluatorRef||'問卜者本人';roles.criterion=lang.evaluation.criterion||lang.evaluation.cue||'原句評估標準';roles.queryOperator='evaluation';
        atom('evaluation_target',evalTarget,'target',lang.evaluation.cue||clause,eventId);atom('evaluation_criterion',roles.criterion,'criterion',lang.evaluation.cue||clause,eventId);atom('query_operator',queryOperatorLabel('evaluation'),'queryOperator',clause,eventId);
      }else if(lang.openChoiceSet){
        var optionTarget=lang.openChoiceSet.object||'原句所問選擇對象',optionTargetId='RECOMMENDATION_TARGET_'+pad(index+1,2);entities.push({id:optionTargetId,type:'query_recommendation_target',surface:optionTarget,source:clause});eventType='recommendation_with_unprovided_options';predicate='identify_candidate_options_and_selection_criteria';roles.target=optionTargetId;roles.recommendationTarget=optionTarget;roles.optionSetState='unspecified';roles.selectionAction='選擇並上架';roles.queryOperator='recommendation';
        atom('recommendation_target',optionTarget,'target',clause,eventId);atom('option_set_state','使用者尚未列出候選項目','optionSetState',clause,eventId);atom('query_operator',queryOperatorLabel('recommendation'),'queryOperator',clause,eventId);
      }else if(lang.enumerationRequest||meta.intent.enumeration){
        var enumRequest=lang.enumerationRequest||meta.intent.enumerationRequest||{},requestedTarget=enumRequest.requestedItems||'原句要求列出的項目',requestedId='REQUESTED_ITEMS_'+pad(index+1,2);
        entities.push({id:requestedId,type:'query_requested_item_set',surface:requestedTarget,source:clause});
        eventType=buildShape(meta.intent,rel,meta.scopes,meta.domains)==='bounded_enumeration'?'bounded_enumeration_query':'open_enumeration_query';predicate='identify_requested_items_and_attention_focus';
        roles.target=requestedId;roles.requestedItems=requestedTarget;roles.attentionFocus=enumRequest.attentionFocus||'原句要求列出的項目';roles.truthGate=!!(enumRequest.truthGate||meta.intent.truthGate);roles.lexicalInterpretation=lang.lexicalInterpretation||null;roles.queryOperator='enumeration_guidance';
        roles.requiredDistinctions=['requested_items','supported_interpretation','unsupported_specifics'].concat(roles.truthGate?['truth_gate']:[]);
        atom('requested_items',requestedTarget,'requestedItems',enumRequest.surface||clause,eventId);atom('attention_focus',roles.attentionFocus,'attentionFocus',clause,eventId);
        if(roles.truthGate)atom('truth_gate','另含明示的是非門檻','truthGate',clause,eventId);
        if(roles.lexicalInterpretation)atom('contextual_lexical_candidates',(roles.lexicalInterpretation.candidates||[]).map(function(c){return c.label;}).join('／'),'lexicalInterpretation',roles.lexicalInterpretation.surface,eventId);
        atom('query_operator',queryOperatorLabel('enumeration_guidance'),'queryOperator',clause,eventId);
      }else if(meta.intent.timing&&lang.overtAction){
        var timedActionSurface=(lang.actionSequence||[]).join(' → ')||'原句明示的行動',timedActionId='TIMED_ACTION_'+pad(index+1,2),timingFocus=lang.willingness?'willingness_onset':(lang.actionSequence&&lang.actionSequence.indexOf('開始')>=0?'action_onset':(lang.actionSequence&&lang.actionSequence.indexOf('約')>=0?'invitation_onset':'event_occurrence'));
        entities.push({id:timedActionId,type:'query_timed_action',surface:timedActionSurface,source:clause});
        eventType=lang.explicitSexualAct?(lang.willingness?'willingness_timing_for_intimate_action':'intimate_event_timing'):(lang.willingness?'willingness_timing_for_action':'event_action_timing');
        predicate=lang.willingness?'identify_action_willingness_onset_timing':'identify_explicit_action_timing';
        roles.target=timedActionId;roles.eventActor=lang.subjectRef||'未明示行動者';roles.willingness=!!lang.willingness;roles.explicitSexualAct=!!lang.explicitSexualAct;roles.requestedAction=(lang.actionSequence||[]).slice();roles.timingTarget=timingFocus;roles.recurrenceCue=lang.recurrenceCue||null;roles.priorOccurrenceVerified=!!(lang.recurrenceCue&&lang.confirmedOccurrence&&!lang.isQuestion);roles.queryOperator='relative_timing';
        roles.requiredDistinctions=['event_timing','event_occurrence'].concat(lang.actionSequence&&lang.actionSequence.indexOf('約')>=0?['invitation_or_arrangement']:[]).concat(lang.willingness?['willingness']:[]);
        atom('event_actor',roles.eventActor,'eventActor',lang.subjectRef||clause,eventId);
        atom('requested_action',timedActionSurface,'target',clause,eventId);
        atom('timing_focus',timingFocus==='willingness_onset'?'意願形成時間':'實際行動／事件發生時間','timingTarget',lang.willingness?'願意':'事件',eventId);
        if(roles.recurrenceCue)atom('recurrence_cue',roles.recurrenceCue,'recurrenceCue',roles.recurrenceCue,eventId);
        (lang.participants||[]).forEach(function(p){atom('participant',p.surface,p.role,p.source,eventId);});
        atom('query_operator',queryOperatorLabel('relative_timing'),'queryOperator',clause,eventId);
      }else if(lang.willingness&&lang.overtAction){
        var actSurface=(lang.actionSequence||[]).join(' → ')||'原句明示的行動',actId='REQUESTED_ACTION_'+pad(index+1,2);entities.push({id:actId,type:'query_explicit_action',surface:actSurface,source:clause});eventType=lang.explicitSexualAct?'willingness_for_intimate_action':'willingness_for_action';predicate='assess_willingness_and_event_path';roles.target=actId;roles.eventActor=lang.subjectRef||'未明示行動者';roles.willingness=true;roles.explicitSexualAct=!!lang.explicitSexualAct;roles.requestedAction=(lang.actionSequence||[]).slice();roles.requiredDistinctions=['willingness','invitation_or_arrangement','event_occurrence'];roles.queryOperator='willingness_and_event';
        atom('event_actor',roles.eventActor,'eventActor',lang.subjectRef||clause,eventId);atom('willingness_question','是否願意','willingness','願意',eventId);atom('requested_action',actSurface,'target',clause,eventId);(lang.participants||[]).forEach(function(p){atom('participant',p.surface,p.role,p.source,eventId);});atom('query_operator',queryOperatorLabel('willingness_and_event'),'queryOperator',clause,eventId);
      }else if(lang.overtAction&&lang.isQuestion&&lang.yesNo&&!lang.evaluation&&!lang.openChoiceSet&&!lang.privateState&&!meta.intent.choice&&!meta.intent.advice&&!meta.intent.causal&&!meta.intent.timing){
        // A bounded yes/no question about an explicit verb is an event question, not a vague state.
        // Keep the verb and its object separately so「遇到肉體桃花」isn't flattened into an untyped phrase.
        var eventVerb=(lang.actionSequence||[]).join(' → ')||'原句明示的行動';
        var eventSurface=eventVerb+(lang.objectRef?'「'+lang.objectRef+'」':'');
        var occurrenceId='REQUESTED_EVENT_'+pad(index+1,2);
        entities.push({id:occurrenceId,type:'query_explicit_event',surface:eventSurface,source:clause,actionSequence:(lang.actionSequence||[]).slice(),objectSurface:lang.objectRef||''});
        eventType=lang.domains&&lang.domains.indexOf('intimacy')>=0&&!lang.explicitSexualAct?'intimate_opportunity_query':(lang.explicitSexualAct?'intimate_event_occurrence_query':'event_occurrence_query');
        predicate='assess_explicit_event_occurrence';
        roles.target=occurrenceId;roles.eventActor=lang.subjectRef||'問卜者本人';roles.requestedAction=(lang.actionSequence||[]).slice();roles.actionObject=lang.objectRef||'';roles.explicitSexualAct=!!lang.explicitSexualAct;roles.recurrenceCue=lang.recurrenceCue||null;roles.priorOccurrenceVerified=!!(lang.recurrenceCue&&lang.confirmedOccurrence&&!lang.isQuestion);roles.queryOperator='truth_or_realization';
        roles.requiredDistinctions=['event_action','event_occurrence'].concat(lang.actionSequence&&lang.actionSequence.indexOf('約')>=0?['invitation_or_arrangement']:[]).concat(lang.recurrenceCue?['recurrence_context']:[]);roles.conditionalEntity=rootEntityId||'';
        atom('event_actor',roles.eventActor,'eventActor',lang.subjectRef||clause,eventId);
        atom('requested_action',eventVerb,'requestedAction',clause,eventId);
        if(lang.objectRef)atom('action_object',lang.objectRef,'actionObject',lang.objectRef,eventId);
        if(roles.recurrenceCue)atom('recurrence_cue',roles.recurrenceCue,'recurrenceCue',roles.recurrenceCue,eventId);
        (lang.participants||[]).forEach(function(p){atom('participant',p.surface,p.role,p.source,eventId);});
        atom('query_operator',queryOperatorLabel('truth_or_realization'),'queryOperator',clause,eventId);
      }else if(lang.causalSituation&&meta.intent.causal){
        var incident=lang.causalSituation,incidentTarget=incident.questionTarget||incident.outcomeSurface||incident.mechanismSurface||'原句已報告的事件',incidentId='REPORTED_INCIDENT_'+pad(index+1,2);
        entities.push({id:incidentId,type:'query_reported_incident',surface:incidentTarget,source:clause,sourceStatus:'user_reported'});
        eventType='causal_event_explanation';predicate='explain_reported_event_and_causal_layers';roles.target=incidentId;roles.queryOperator='cause_explanation';roles.requiredDistinctions=['reported_context','reported_mechanism','reported_outcome','reported_amount','physical_cause','symbolic_interpretation','temporal_sequence'];
        atom('reported_event',incidentTarget,'target',clause,eventId);
        if(incident.contextSurface)atom('reported_context',incident.contextSurface,'context',incident.contextSurface,eventId);
        if(incident.mechanismSurface)atom('reported_physical_mechanism',incident.mechanismSurface,'mechanism',incident.mechanismSurface,eventId);
        if(incident.outcomeSurface)atom('reported_outcome',incident.outcomeSurface,'outcome',incident.outcomeSurface,eventId);
        if(incident.amountSurface)atom('reported_amount',incident.amountSurface,'amount',incident.amountSurface,eventId);
        if(incident.userFramingSurface)atom('user_interpretive_framing',incident.userFramingSurface,'interpretation',incident.userFramingSurface,eventId);
        (incident.relations||[]).forEach(function(edge){atom('causal_relation',edge.type==='explicit_user_attributed_cause'?edge.cause+' → '+edge.effect:edge.context+' → '+edge.event,edge.type,edge.type,eventId);});
        atom('query_operator',queryOperatorLabel('cause_explanation'),'queryOperator',clause,eventId);
      }else{
        var target=queryTarget(analysisClause,meta.scopes,meta.intent),targetId=index===0?'TARGET_STATE':'TARGET_STATE_'+pad(index+1,2);entities.push({id:targetId,type:'query_target',surface:target,source:target});roles.target=targetId;if(rootEntityId&&index===0)roles.conditionalEntity=rootEntityId;atom('state_target',target,'target',target,eventId);
        var op='qualitative_description';if(meta.intent.causal)op='cause_explanation';else if(meta.intent.timing)op='relative_timing';else if(meta.intent.location)op='location_guidance';else if(meta.intent.advice)op='action_guidance';else if(meta.intent.yesNo)op='truth_or_realization';roles.queryOperator=op;atom('query_operator',queryOperatorLabel(op),'queryOperator',analysisClause,eventId);
      }
      if(rel&&rel.currency)atom('currency',rel.currency,'currency',rel.currency,eventId);
      if(rel&&rel.targetMeasurements)rel.targetMeasurements.forEach(function(m,mi){atom('measurement_target',m.metric+' '+m.operator+' '+m.thresholdSurface,'measurementTarget'+(mi+1),m.source,eventId);if(m.metricPeriod)atom('measurement_cadence',m.metricPeriod,'measurementCadence'+(mi+1),m.source,eventId);if(m.currency)atom('currency',m.currency,'currency'+(mi+1),m.currency,eventId);});
      if(modality!=='open')atom('modality',modality,'modality',modality,eventId);
      meta.scopes.forEach(function(sc){atom('scope',sc.resolved&&sc.resolved.label?sc.surface+'〔'+sc.resolved.label+'〕':sc.surface,'timeScope',sc.source,eventId);constraints.push({id:'C'+pad(constraints.length+1,2),type:'scope',surface:sc.surface,text:sc.surface,resolved:clone(sc.resolved),bounded:sc.bounded,timezone:sc.timezone,attach:eventId+'.timeScope',source:sc.source});});
      (analysisClause.match(/(?:不會|不能|沒有|未曾|尚未|不要|不再|不是|不成立)/g)||[]).forEach(function(x){atom('polarity',x,'polarity',x,eventId);constraints.push({id:'C'+pad(constraints.length+1,2),type:'polarity',surface:x,text:x,attach:eventId+'.polarity',source:x});});
      (analysisClause.match(/(?:除了|排除|不含)[^，。！？?]{1,24}|非(?:現任|前任|本人|單身|特定對象|[^的，。！？?\s]{1,10})/g)||[]).forEach(function(x){var cleanEx=x.replace(/(?:嗎|呢)$/,'');atom('exclusion',cleanEx,'exclusion',x,eventId);constraints.push({id:'C'+pad(constraints.length+1,2),type:'exclusion',surface:cleanEx,text:cleanEx,attach:eventId+'.exclusion',source:x});});
      var clauseReq=requiredObservables(meta.intent,rel,meta.scopes,meta.domains,buildShape(meta.intent,rel,meta.scopes,meta.domains));
      if(rel&&rel.type==='fixed_numeric_threshold'&&rel.metricPeriod)clauseReq=uniq(clauseReq.concat(['continuity']));
      var lang=meta.languageFrame||{};
      if(lang.causalSituation)clauseReq=uniq(clauseReq.concat(['reported_event','causal_layers']));
      roles.eventActor=(lang.willingness||(lang.actionSequence||[]).length>0)?(lang.subjectRef||'問卜者本人'):'';roles.willingness=!!lang.willingness;roles.actionSequence=(lang.actionSequence||[]).slice();roles.participants=clone(lang.participants||[]);roles.optionSetState=lang.openChoiceSet?lang.openChoiceSet.status:'';
      if(meta.intent.timing&&lang.overtAction){
        var timedFocus=lang.willingness?'willingness_onset':(lang.actionSequence&&lang.actionSequence.indexOf('開始')>=0?'action_onset':(lang.actionSequence&&lang.actionSequence.indexOf('約')>=0?'invitation_onset':'event_occurrence'));
        eventType=lang.explicitSexualAct?(lang.willingness?'willingness_timing_for_intimate_action':'intimate_event_timing'):(lang.willingness?'willingness_timing_for_action':'event_action_timing');
        predicate=lang.willingness?'identify_action_willingness_onset_timing':'identify_explicit_action_timing';
        roles.eventActor=lang.subjectRef||'未明示行動者';roles.willingness=!!lang.willingness;roles.requestedAction=(lang.actionSequence||[]).slice();roles.explicitSexualAct=!!lang.explicitSexualAct;roles.timingTarget=timedFocus;roles.recurrenceCue=lang.recurrenceCue||null;roles.priorOccurrenceVerified=!!(lang.recurrenceCue&&lang.confirmedOccurrence&&!lang.isQuestion);roles.requiredDistinctions=['event_timing','event_occurrence'].concat(lang.actionSequence&&lang.actionSequence.indexOf('約')>=0?['invitation_or_arrangement']:[]).concat(lang.willingness?['willingness']:[]);
        clauseReq=uniq(clauseReq.concat(['temporal_sequence','trajectory','event_action','realization']).concat(lang.actionSequence&&lang.actionSequence.indexOf('約')>=0?['invitation_or_arrangement']:[]).concat(lang.willingness?['willingness']:[]).concat((lang.participants||[]).length>1?['participant_structure']:[]));
      }else if(lang.willingness&&lang.overtAction){eventType=lang.explicitSexualAct?'willingness_for_intimate_action':'willingness_for_action';predicate='assess_willingness_and_event_path';roles.willingness=true;roles.requestedAction=(lang.actionSequence||[]).slice();roles.explicitSexualAct=!!lang.explicitSexualAct;roles.requiredDistinctions=['willingness','invitation_or_arrangement','event_occurrence'];clauseReq=uniq(clauseReq.concat(['willingness','invitation_or_arrangement','event_action','realization']).concat((lang.participants||[]).length>1?['participant_structure']:[]));
      }else if(lang.overtAction&&lang.isQuestion&&lang.yesNo&&!lang.evaluation&&!lang.openChoiceSet&&!lang.privateState&&!meta.intent.choice&&!meta.intent.advice&&!meta.intent.causal&&!meta.intent.timing){
        roles.eventActor=lang.subjectRef||'問卜者本人';roles.requestedAction=(lang.actionSequence||[]).slice();roles.actionObject=lang.objectRef||'';roles.explicitSexualAct=!!lang.explicitSexualAct;roles.recurrenceCue=lang.recurrenceCue||null;roles.priorOccurrenceVerified=!!(lang.recurrenceCue&&lang.confirmedOccurrence&&!lang.isQuestion);roles.requiredDistinctions=['event_action','event_occurrence'].concat(lang.actionSequence&&lang.actionSequence.indexOf('約')>=0?['invitation_or_arrangement']:[]).concat(lang.recurrenceCue?['recurrence_context']:[]);roles.conditionalEntity=rootEntityId||'';
        clauseReq=uniq(clauseReq.concat(['event_action','realization']).concat(lang.actionSequence&&lang.actionSequence.indexOf('約')>=0?['invitation_or_arrangement']:[]).concat(lang.recurrenceCue?['recurrence_context']:[]).concat((lang.participants||[]).length>1?['participant_structure']:[]));
      }
      if(lang.evaluation&&lang.evaluation.kind==='partner_fit'){eventType='partner_fit_evaluation';predicate='evaluate_relationship_fit';roles.evaluator=lang.evaluation.evaluatorRef||'問卜者本人';roles.evaluatedTarget=lang.evaluation.targetRef||'';roles.criterion=lang.evaluation.criterion||'伴侶適配';clauseReq=uniq(clauseReq.concat(['evaluation_outcome','relationship_context']));}
      if(lang.openChoiceSet){eventType='recommendation_with_unprovided_options';predicate='identify_candidate_options_and_selection_criteria';roles.recommendationTarget=lang.openChoiceSet.object||'';roles.optionSetState='unspecified';roles.selectionAction=(lang.actionSequence||[]).slice();clauseReq=uniq(clauseReq.concat(['option_set','decision_criteria','action_guidance']));}
      if(lang.enumerationRequest||meta.intent.enumeration){roles.queryOperator='enumeration_guidance';roles.requestedItems=(lang.enumerationRequest||meta.intent.enumerationRequest||{}).requestedItems||roles.requestedItems;roles.attentionFocus=(lang.enumerationRequest||meta.intent.enumerationRequest||{}).attentionFocus||roles.attentionFocus;roles.truthGate=!!((lang.enumerationRequest||meta.intent.enumerationRequest||{}).truthGate||meta.intent.truthGate);clauseReq=uniq(clauseReq.concat(['enumeration']).concat(/注意|留意|關注|檢查/.test(roles.attentionFocus)?['attention_focus']:[]).concat(roles.truthGate?['realization']:[]).concat(meta.scopes.some(function(sc){return sc.bounded;})?['bounded_outcome']:[]));}
      roles.entityReference=clone(lang.entityReference||null);
      (roles.entityReference&&roles.entityReference.excluded||[]).forEach(function(p){atom('participant_exclusion',p.entity,'excludedParticipant',p.surface,eventId,false);});
      var boundEntity=roles.subject&&entities.find(function(e){return e.id===roles.subject;});
      var attributeDependencies=meta.attribute&&boundEntity&&boundEntity.introducedEventId?[boundEntity.introducedEventId]:[];
      events.push({id:eventId,type:eventType,surface:clause,analysisSurface:analysisClause,predicate:predicate,roles:roles,languageFrame:clone(lang),causalSituation:clone(lang.causalSituation||null),modality:modality,timeScope:meta.scopes.map(function(s){return s.surface;}),resolvedTimeScopes:clone(meta.scopes),relationIds:rel?[rel.id]:[],shape:lang.openChoiceSet?'open_choice':lang.enumerationRequest||meta.intent.enumeration?buildShape(meta.intent,rel,meta.scopes,meta.domains):lang.evaluation&&lang.evaluation.kind==='partner_fit'?'relationship_evaluation':buildShape(meta.intent,rel,meta.scopes,meta.domains),requiredObservables:clauseReq,dependsOn:attributeDependencies});
    });
    var reqObs=uniq(requiredObservables(intent,relation,scopes,domains,shape).concat(events.reduce(function(acc,e){return acc.concat(e.requiredObservables||[]);},[]))),unsupported=unsupportedDimensionsFor(q);
    if(events.some(function(event){return !!event.causalSituation;}))reqObs=uniq(reqObs.concat(['reported_event','causal_layers']));
    var dims=[],seenDim=Object.create(null);
    function addDim(id,label,source){var key=id+'|'+source;if(seenDim[key])return;seenDim[key]=1;dims.push({id:id,label:label,source:source});}
    clauseMeta.forEach(function(meta,index){
      if(meta.attribute)addDim(meta.attribute.dimensionId,meta.attribute.label,meta.clause.surface);
      else addDim('event_or_state','核心事件／狀態',meta.clause.surface);
      // 問「有沒有某人／某事」：存在本身就是要回答的一個維度（不等於已證實存在）。
      if(/有沒有|有没有|是否有|有無|是否會?出現|會不會出現|出現[^？?。]{0,12}(?:嗎|吗)|(?:會|还会|還會|將)?有(?!點|些|時|空|辦法|机会|機會|可能|一天)[^？?。]{1,18}(?:嗎|吗)/.test(meta.clause.surface))addDim('existence','是否存在',meta.clause.surface);
      var creq=events[index].requiredObservables||[];creq.forEach(function(id){if(id!=='state')addDim(id,OBSERVABLES[id]||id,meta.clause.surface);});
    });
    unsupported.forEach(function(id){var labels={exact_value:'精確數值／金額',cardinality:'精確人數／數量',exact_age:'實際精確年齡',identity:'具體人物身分',person_attribute:'具體人物屬性',exact_location:'具體地點',exact_date:'精確日期',probability:'精確機率／比例'};if(!dims.some(function(d){return d.id===id;}))addDim(id,labels[id]||id,q);});
    if(scopes.length)addDim('time_scope','使用者明示期限／範圍',scopes.map(function(s){return s.surface;}).join('、'));
    var canonical=atoms.map(function(a){return a.eventId+':'+a.role+'='+a.text;}).join('|');
    var deletion=atoms.map(function(a){var rem=atoms.filter(function(x){return x.id!==a.id;});return {atomId:a.id,removedRole:a.role,changesTruthConditions:rem.map(function(x){return x.eventId+':'+x.role+'='+x.text;}).join('|')!==canonical&&!rem.some(function(x){return x.eventId===a.eventId&&x.role===a.role&&x.text===a.text;})};});
    var reconstructed=events.map(function(event){
      if(event.type==='causal_event_explanation'&&event.causalSituation)return event.causalSituation.questionTarget+'的形成原因為何？';
      if(/^(?:intimate_event_timing|willingness_timing_for_intimate_action|event_action_timing|willingness_timing_for_action)$/.test(event.type)){
        var timingMeta=clauseMeta[events.indexOf(event)],timingLang=timingMeta&&timingMeta.languageFrame||{},timingActor=timingLang.subjectRef||'未明示行動者',timingActions=(timingLang.actionSequence||[]).join('→')||'原句明示行動',timingPeople=(timingLang.participants||[]).filter(function(p){return p.role!=='grammatical_subject';}).map(function(p){return p.surface;}).join('、');
        return timingActor+'的'+timingActions+(timingLang.recurrenceCue?'（原句含「'+timingLang.recurrenceCue+'」）':'')+(timingPeople?'；參與者：'+timingPeople:'')+'之'+(event.roles.timingTarget==='willingness_onset'?'意願形成時間':'事件發生時間');
      }
      if(event.type==='person_attribute_query'){var attrLabel={age:'實際年齡',relative_age:'相對年齡',identity:'人物身分',occupation:'職業',appearance:'外貌／身體特徵',astrological_identity:'星座／生肖',location:'具體地點'}[event.roles.attribute]||'人物屬性';return (event.roles.subject==='UNBOUND_ENTITY_01'?'該人物':'該對象')+'的'+attrLabel+'為何？';}
      var sourceMeta=clauseMeta[events.indexOf(event)],rel=sourceMeta&&sourceMeta.relation,ss=(sourceMeta&&sourceMeta.scopes||[]).map(function(x){return x.surface;}).join('');
      if(rel&&rel.targetMeasurements)return ss+rel.targetMeasurements.map(m=>(m.metricPeriod==='monthly'?'每月':m.metricPeriod||'')+m.metric+m.thresholdSurface+(m.currency||'')).join('與')+'的'+rel.scale+'如何比較？';
      if(rel&&rel.type==='fixed_numeric_threshold')return ss+'我的'+rel.subject+(sourceMeta.intent.timing?'何時才能':event.modality==='open'?'是否能':event.modality)+(rel.metricPeriod==='monthly'?'每月':rel.metricPeriod||'')+rel.metric+rel.operatorText+rel.thresholdSurface+(rel.currency||'')+'？';
      if(rel&&rel.type==='alternative_comparison')return ss+rel.left+'與'+rel.right+'何者較適合？';
      if(rel){var scale=rel.scale&&rel.scale!=='model_resolve_same_scale'?rel.scale:'';return ss+'我的'+rel.left+(scale?scale:'')+(event.modality==='open'?'是否':event.modality)+rel.operatorText+rel.right+(scale?scale:'')+'？';}
      return ss+queryTarget(event.analysisSurface||event.surface,sourceMeta.scopes,sourceMeta.intent)+(sourceMeta.intent.causal?'的原因為何？':sourceMeta.intent.timing?'的相對時序為何？':sourceMeta.intent.location?'的位置為何？':sourceMeta.intent.advice?'應如何處理？':sourceMeta.intent.yesNo?'是否成立？':'如何？');
    }).join('；');
    var eventIds=setOf(events.map(function(e){return e.id;}));
    var hasActor=atoms.some(function(a){return a.role==='actor';}),noWhole=atoms.every(function(a){return normalize(a.text)!==q&&a.text.indexOf('?')<0&&a.text.indexOf('？')<0;}),allSensitive=deletion.every(function(x){return x.changesTruthConditions;});
    var everyEventTyped=events.length===clauses.length&&events.every(function(event){return !!event.predicate&&!!event.roles.queryOperator&&(!!event.roles.target||!!event.roles.subject||!!event.roles.leftOperand);});
    // Don't mark a question fully atomized just because it can be serialized as a generic state.
    // An overt yes/no action needs an actor, verb, and (when present) its object in the event graph.
    var everyExplicitOutcomeTyped=clauseMeta.every(function(meta,i){
      var lang=meta.languageFrame||{},event=events[i],roles=event&&event.roles||{};
      if(!lang.isQuestion||!lang.yesNo||!lang.overtAction||lang.willingness||lang.privateState||lang.evaluation||lang.openChoiceSet||meta.intent.choice||meta.intent.advice||meta.intent.causal||meta.intent.timing)return true;
      return /event_occurrence|opportunity_query/.test(event.type)&&!!roles.eventActor&&!!roles.target&&!!(roles.requestedAction||[]).length&&(!lang.objectRef||roles.actionObject===lang.objectRef);
    });
    var noAdded=assumptions.every(function(a){return a.status==='explicitly_marked';});
    var everyMeasurementTyped=clauseMeta.every(function(meta){var expected=(meta.languageFrame?.measurementGoals||[]).filter(m=>m.queryUse!=='conditional-premise'),rel=meta.relation,actual=rel?.targetMeasurements||(rel?.type==='fixed_numeric_threshold'?[rel]:[]);return expected.every(function(m){return actual.some(function(r){return r.metric===m.metric&&r.thresholdValue===parseChineseNumber(m.thresholdSurface)&&(r.metricPeriod||null)===(m.cadence||null)&&(r.currency||null)===(m.currency||null);});});});
    var valid=hasActor&&noWhole&&allSensitive&&everyEventTyped&&everyExplicitOutcomeTyped&&everyMeasurementTyped&&noAdded;
    // Structural slot coverage is not semantic truth, a human review or forecast accuracy.
    var materialAmbiguity=(readingQuestion.semantic&&readingQuestion.semantic.ambiguities||[]).some(function(a){return /suspected_timing_typo|financial_metric_conflict/.test(a.type);})||relations.some(function(r){return r.targetMeasurements&&r.targetMeasurements.length>2;});
    var graph={schema:'typed_query_graph/7',events:events,entities:entities,relations:relations.concat(graphRelations),constraints:constraints,assumptions:assumptions,requiredAtoms:atoms,requiredObservables:reqObs,unsupportedDimensions:unsupported,roundTripReconstruction:reconstructed,canonicalSemanticSignature:canonical,compilerStatus:valid?'validated_atomized':'invalid_atomization',validation:{roundTripCompatible:everyEventTyped&&!!reconstructed,deletionSensitivity:deletion,everyDeletionChangesTruthConditions:allSensitive,noAddedPremise:noAdded,uniqueAtomIds:new Set(atoms.map(function(a){return a.id;})).size===atoms.length,noWholeQuestionAtom:noWhole,allAtomsBound:atoms.every(function(a){return !!eventIds[a.eventId]&&!!a.role;}),subquestionCountPreserved:events.length===clauses.length},atomizationRequirement:'每個子問句先成獨立 event；主體／事件主體／人物共指／屬性／尺度／比較子／門檻／模態／期限／否定與排除須各自成為 essential atom。精確數字是查詢需求，不是牌面推算值。'};
    graph.validation.status=valid?'structural-coverage-checked':'incomplete-structural-coverage';
    graph.validation.roundTripScope='required-slots-only-not-proven-semantic-equivalence';
    graph.validation.measuredTargetsPreserved=everyMeasurementTyped;
    graph.validation.semanticTruthVerified=false;
    graph.validation.humanReviewPerformed=false;
    graph.validation.unresolvedInterpretation=materialAmbiguity;
    if(valid&&materialAmbiguity)graph.compilerStatus='atomized-with-marked-ambiguity';
    graph.subquestions=clauses.map(function(c,i){return {id:c.id,surface:c.surface,eventId:events[i]&&events[i].id,order:i+1};});
    graph.completionRules=['每個會改變答案真值的自然語言成分都必須成為 essential atom，且綁定其 eventId 與 role／scope。','多子題不得合併成單一 target；指示詞人物只能建立條件性 UNBOUND_ENTITY，並以明示 coreference 關係承接。','原句未明示的前提只能列為 assumption；附屬人物屬性問題必須受主要事件與實體共指是否成立所限制。'];
    graph.validationRules={roundTrip:'依各子問句的事件角色圖重建，須保留原順序、主體、事件、屬性、比較、門檻、模態、期限、否定與排除。',deletionSensitivity:'逐一刪除 essential atom；刪除任何原子都必須改變該事件或附屬查詢的真值條件。',sameEventTest:'同一完整事件的角色、作用、結果與期限共享其 eventId；附屬人物屬性查詢另建 event，透過明示 conditional_coreference 承接。',noAddedPremise:'原句未含且牌面未建立的前提不得進入完整命題。'};
    if(readingQuestion.monthly&&readingQuestion.mode==='single')reqObs=['state','temporal_sequence','trajectory','annual_overview'];
    if(readingQuestion.daily&&/提醒|指引|建議|該做什麼/.test(q))reqObs=['advice'];
    graph.requiredObservables=reqObs;graph.readingBranches=clone(readingQuestion.branches);
    var riskDomains=domains.filter(function(id){return /^(?:health|legal|finance)$/.test(id);});
    if(/犯罪|暴力|威脅|跟蹤|自殺|自傷|人身安全|失蹤/.test(q))riskDomains.push('personal_safety');
    riskDomains=uniq(riskDomains);
    var features=Object.assign({},intent,{domains:domains,domainCount:domains.length,relationType:relation?relation.type:null,hasRelation:!!relation,hasThreshold:!!(relation&&relation.type==='fixed_numeric_threshold'),shape:shape,requiredObservables:reqObs,unsupportedDimensions:unsupported,riskDomains:riskDomains,highRisk:riskDomains.length>0,referenceDate:dateParts(options.referenceDate).iso,questionLength:q.length,subquestionCount:clauses.length,compoundQuestion:clauses.length>1});
    return {originalQuestion:text(question),normalizedQuestion:q,readingQuestion:readingQuestion,requestedDimensions:dims,explicitScopes:scopes,relations:relations,knownCounterpart:intent.knownDyad,queryGraph:graph,features:features,requiredObservables:reqObs,unsupportedDimensions:unsupported,riskDomains:riskDomains};
  }

  function spreadDirectives(q) {
    var rules=[
      ['ootk',/開鑰之法|opening\s+of\s+the\s+key/i],
      ['mathers_horseshoe',/Mathers\s*(?:第一法|古法|horseshoe|馬蹄|五十四|54)|(?:五十四|54)\s*張牌陣/i],
      ['mathers_66',/Mathers\s*(?:第三法|六十六|66)|(?:六十六|66)\s*張(?:拱形|牌陣)|(?:拱形|三角形).{0,8}(?:Mathers|塔羅)|Mathers.{0,8}66\s*\+\s*2/i],
      ['mathers_21',/Mathers\s*(?:第二法|二十一|21)|三排七|(?:二十一|21)\s*張牌陣/i],
      ['fifteen_card',/金色黎明.{0,8}(?:十五|15)|英式牌陣|fifteen.?card/i],
      ['minor_arcana',/小阿卡那|小牌牌陣|minor arcana/i],['celtic_cross',/凱爾特(?:十字)?|celtic(?: cross)?/i],
      ['tree_of_life',/生命之樹|卡巴拉牌陣|tree of life/i],['zodiac',/(?:黃道十二宮|黃道|十二宮|星座)牌陣|黃道十二宮|zodiac spread/i],
      ['horseshoe',/七張馬蹄|馬蹄形牌陣|seven.?card horseshoe/i],['relationship',/關係牌陣|relationship spread/i],
      ['single_card',/單牌提醒|單張牌陣/],['action_three',/現況.?行動.?結果/],['mind_body_spirit',/身心靈三牌/],['daily_action',/每日行動三牌/],['year_review',/年度回顧與展望/],['monthly',/月份牌陣|十二月趨勢|逐月牌陣/],['multi_option',/多選項比較牌陣|幾條路分開比/],['multi_question',/多子題牌陣|分題事件陣|幾件事分開看/],
      ['timeline',/時間線牌陣|timeline spread/i],['cross',/十字牌陣|cross spread/i],
      ['three_card',/(?:三牌|三張牌)陣|three.?card spread/i],['five_card',/(?:五牌|五張牌)陣|five.?card spread/i],
      ['either_or',/二選一牌陣|雙路比較牌陣|either.?or spread/i]
    ];
    var selected='',excluded=[];
    text(q).split(/[，,。；;！？?]/).forEach(function(clause){
      var numeric=clause.match(/(?:用|使用|採用|抽|選擇)\s*(六十六|66|五十四|54|二十一|21|十五|15)\s*張(?:牌)?/i);
      var hits=rules.map(function(rule){var m=clause.match(rule[1]);return m?{id:rule[0],at:m.index}:null;}).filter(Boolean);
      if(numeric)hits.unshift({id:/六十六|66/.test(numeric[1])?'mathers_66':/五十四|54/.test(numeric[1])?'mathers_horseshoe':/二十一|21/.test(numeric[1])?'mathers_21':'fifteen_card',at:numeric.index});
      // A specific Celtic name must not also match the generic cross alias.
      if(hits.some(function(h){return h.id==='celtic_cross';}))hits=hits.filter(function(h){return h.id!=='cross';});
      hits.forEach(function(hit){
        var before=clause.slice(0,hit.at),neg=/(?:不要|不用|不使用|不採用|別用|不想用|排除|不選|不需要)(?:\s*(?:用|使用|採用))?\s*$/i.test(before)||/^(?:不要|不用|不使用|不採用|排除|別用)/.test(clause.trim());
        if(neg){excluded.push(hit.id);if(selected===hit.id)selected='';}
        else if((!before.trim()||/(?:請(?:幫我)?|麻煩(?:幫我)?)?(?:使用|採用|選擇|改用|用|抽)\s*$/.test(before)||numeric)&&!/上次|之前|曾經|昨天/.test(before)){selected=hit.id;excluded=excluded.filter(function(id){return id!==hit.id;});}
      });
    });
    return {selected:selected,excluded:uniq(excluded)};
  }
  function explicitSpread(q){return spreadDirectives(q).selected;}
  function affinity(method,shape){return method.specialties.indexOf(shape)>=0?0:(method.specialties.indexOf('simple')>=0&&shape==='yes_no'?1:4);}
  function candidateRank(m,shape,required){var surplus=difference(m.provides,required).length;return affinity(m,shape)*100+(m.count==null?80:m.count)+surplus*2;}

  function bindSlots(base,compiled){
    var slots=clone(base.slots),f=compiled.features||{},shape=f.shape,scope=(compiled.explicitScopes||[]).find(function(x){return !x.past;}),scopeLabel=scope&&scope.resolved&&scope.resolved.label?scope.resolved.label:(scope?scope.surface:'期限終點'),
      // 牌位名稱要像人講話：今年→2026年底前、下個月→2027年1月底前、三個月內→三個月內。
      until=/[前內]$/.test(scopeLabel)?scopeLabel:/(?:^|[^個半])\d+年$|[今明後]年$/.test(scopeLabel)?scopeLabel+'底前':/\d月$/.test(scopeLabel)?scopeLabel+'底前':/^這/.test(scopeLabel)?scopeLabel+'內':scopeLabel==='期限終點'?'期限前':scopeLabel,rel=(compiled.relations||[])[0];
    function s(i,authority,role,label,bind){slots[i]=Object.assign({},slots[i]||{},{authority:authority,role:role,label:label,binding:bind||{eventId:'QUERY_EVENT'}});}
    if(base.id==='three_card'){
      s(0,'antecedent','basis','事情是怎麼來的');s(1,'state','current_state','現在的處境');s(2,'outcome','conditional_outcome','照現在走下去');
    }else if(base.id==='five_card'&&shape==='threshold'){
      var threshold=rel&&rel.type==='fixed_numeric_threshold'?(rel.metric+rel.operatorText+rel.thresholdSurface):'原問句成立門檻';
      s(0,'state','current_baseline','現在累積到哪裡',{eventId:'QUERY_EVENT',metric:rel&&rel.metric});s(1,'enabler','threshold_enabler','幫你往前推的力量',{eventId:'QUERY_EVENT',threshold:threshold});s(2,'obstacle','threshold_obstacle','擋在前面的事',{eventId:'QUERY_EVENT',threshold:threshold});s(3,'advice','intervention','你能做的',{eventId:'QUERY_EVENT'});s(4,'bounded_outcome','threshold_result',until+'能不能達到',{eventId:'QUERY_EVENT',scope:scopeLabel,threshold:threshold});
    }else if(base.id==='five_card'&&shape==='bounded_yes_no'){
      s(0,'state','current_state','現在的處境',{eventId:'QUERY_EVENT'});s(1,'enabler','event_enabler','幫得上忙的力量',{eventId:'QUERY_EVENT'});s(2,'obstacle','event_obstacle','卡住的地方',{eventId:'QUERY_EVENT'});s(3,'advice','intervention','你能做的',{eventId:'QUERY_EVENT'});s(4,'bounded_outcome','event_result',until+'會不會成',{eventId:'QUERY_EVENT',scope:scopeLabel});
    }else if(base.id==='five_card'&&f.annualSingleDomain){
      s(0,'state','current_state','現在的處境');s(1,'cause','year_driver','今年這件事的成因');s(2,'obstacle','year_constraint','今年卡住的地方');s(3,'advice','intervention','今年你能做的');s(4,'bounded_outcome','scope_end_outcome',until+'會走到哪裡',{eventId:'QUERY_EVENT',scope:scopeLabel});
    }else if(base.id==='five_card'){
      s(0,'state','current_state','現在的處境');s(1,'cause','cause','事情的成因');s(2,'obstacle','constraint','卡住的地方');s(3,'advice','intervention','你能做的');s(4,(scope&&scope.bounded)?'bounded_outcome':'outcome','conditional_outcome',scope&&scope.bounded?until+'會走到哪裡':'照現在走下去',{eventId:'QUERY_EVENT',scope:scopeLabel});
    }else if(base.id==='either_or'){
      var left=rel&&(rel.left||rel.subject)||'A路徑',right=rel&&rel.right||'B路徑';s(0,'state','comparison_context','你現在的處境');s(1,'comparison','branch_A_state',left+'：現在的條件',{eventId:'BRANCH_A_EVENT',entity:left});s(2,'comparison','branch_B_state',right+'：現在的條件',{eventId:'BRANCH_B_EVENT',entity:right});s(3,'outcome','branch_A_outcome',left+'：走下去會怎樣',{eventId:'BRANCH_A_EVENT',entity:left});s(4,'outcome','branch_B_outcome',right+'：走下去會怎樣',{eventId:'BRANCH_B_EVENT',entity:right});
    }else if(base.id==='relationship'){
      s(0,'state','querent_state','你在這段關係裡');s(1,f.knownDyad?'person_known':'person_aggregate','counterpart_state','對方那一邊');s(2,'state','relation_state','你們之間');s(3,'obstacle','relation_constraint','卡住的地方');s(4,'advice','intervention','你能做的');s(5,'outcome','relation_outcome','照現在走下去');
    }else if(base.id==='timeline'){
      ['之前的底子','最近這一段','轉折的地方','再來的一段','最後走到哪裡'].forEach(function(l,i){s(i,i===0?'antecedent':(i===4?'development':'timeline'),['prior_stage','near_stage','turning_point','later_stage','terminal_tendency'][i],l);});
    }
    // 大牌陣原本沒有自己的牌位名稱，畫面和提示詞各取各的，字又長。統一成一套短而明白的說法。
    var NAMES={
      celtic_cross:['現在的核心','橫在前面的力量','最好能走到哪裡','事情的根基','剛過去的影響','接下來很快會出現的','你自己的立場','周圍的人和環境','你的期待或害怕','最後走到哪裡'],
      cross:['問題的核心','擋住你的力量','過去的影響','接下來的發展','你能做的'],
      horseshoe:['過去的影響','現在的處境','看不見的影響','你能做的','周圍的人和環境','擋在前面的事','最後走到哪裡'],
      minor_arcana:['現在的處境','造成它的原因','要克服的障礙','相關的人和態度','手上能用的東西','最適合的下一步','照這樣做會怎樣'],
      tree_of_life:['你最終想去的方向','推動你的力量','必須面對的限制','幫你展開的機會','該割捨的','真正的你','你想要的','你怎麼想','沒察覺的影響','落到現實的結果'],
      zodiac:['你自己','錢和你擁有的','溝通、學習、手足','家和根基','戀愛、子女、開心的事','每天的工作和健康','伴侶和合作的人','共用的錢、很深的牽絆','遠行、進修、信念','事業和名聲','朋友和目標','看不見的心事','整年的總課題']
    }[base.id];
    if(NAMES)slots=slots.map(function(slot,i){return NAMES[i]&&!slot.label?Object.assign({},slot,{label:NAMES[i]}):slot;});
    if(base.id==='either_or'){var qb=(compiled.readingQuestion||analyzeReadingQuestion(compiled.originalQuestion)).branches;slots.forEach(function(slot){var b=slot.binding&&slot.binding.eventId==='BRANCH_A_EVENT'?qb[0]:slot.binding&&slot.binding.eventId==='BRANCH_B_EVENT'?qb[1]:null;if(b)slot.binding.scope=b.scope;});}
    // 通用截止範圍綁定：只有原本已具 outcome 權限的位置才可升為 bounded_outcome。
    // 不因「未來／發展」字樣把 development 或 timeline 位置冒充最終結果。
    if(scope&&scope.bounded){
      slots=slots.map(function(slot){
        if(!slot||slot.authority!=='outcome')return slot;
        if(slot.binding&&Object.prototype.hasOwnProperty.call(slot.binding,'scope')&&!slot.binding.scope)return slot;
        var ownScope=slot.binding&&slot.binding.scope||scopeLabel;var bound=Object.assign({},slot.binding||{eventId:'QUERY_EVENT'},{scope:ownScope});
        return Object.assign({},slot,{authority:'bounded_outcome',label:/^(?:到|截至)/.test(slot.label||'')||/(?:前|內)會/.test(slot.label||'')?slot.label:(slot.label||'照現在走下去')+'（'+(ownScope===scopeLabel?until:ownScope)+'）',binding:bound});
      });
    }
    return slots;
  }
  function prepareQuestionMethod(base,compiled){
    var qp=compiled.readingQuestion||analyzeReadingQuestion(compiled.originalQuestion);
    if(base.id==='either_or'&&compiled.requiredObservables.indexOf('advice')>=0){
      qp.branches.slice(0,2).forEach(function(b,i){base.slots.push({authority:'advice',role:'branch_'+(i?'B':'A')+'_advice',label:b.question+'：你能做的',binding:{eventId:i?'BRANCH_B_EVENT':'BRANCH_A_EVENT',entity:b.question}});});
      base.count=base.slots.length;base.provides=uniq(base.provides.concat(['advice']));
      base.protocol.structures.push({type:'semantic_group',label:'各方案的行動建議',indices:[5,6],elementalDignity:false,instruction:'兩個新增位置各自回應已綁定的方案，不串成時間線。'});
    }
    if(base.id==='multi_option'||base.id==='multi_question'){
      var size=base.id==='multi_option'?3:5, branches=qp.branches;
      if(!branches.length)branches=[{id:'SUBJECT_1',question:compiled.originalQuestion||'原問題',entity:'',scope:''}];
      if(branches.length>6){base.invalidQuestion=true;return base;}
      var labels=size===3?['現況','限制','走下去會怎樣']:['現況','成因','卡住的地方','你能做的','走下去會怎樣'];
      var authorities=size===3?['state','obstacle','outcome']:['state','cause','obstacle','advice','outcome'];
      if(base.id==='multi_option'){
        [['advice','你能做的'],['cause','成因'],['enabler','助力'],['external','外在條件'],['hidden','還沒看清的事'],['temporal_sequence','階段與轉折']].forEach(function(pair){
          if(compiled.requiredObservables.indexOf(pair[0])<0)return;
          labels.splice(labels.length-1,0,pair[1]);authorities.splice(authorities.length-1,0,pair[0]==='external'?'environment':pair[0]==='temporal_sequence'?'timeline':pair[0]==='hidden'?'state':pair[0]);base.provides=uniq(base.provides.concat([pair[0]]));
        });
      }
      if(base.id==='multi_question'&&compiled.features.knownDyad){labels=['你這一邊','對方那一邊'].concat(labels);authorities=['state','person_known'].concat(authorities);base.provides=uniq(base.provides.concat(['dyad']));}
      base.slots=[];base.protocol.structures=[];
      branches.forEach(function(branch,b){
        var indices=[];
        labels.forEach(function(label,i){indices.push(base.slots.length);base.slots.push({authority:authorities[i],role:'branch_'+(b+1)+'_'+authorities[i],label:(branch.entity||branch.question)+'・'+label,binding:{eventId:branch.id,entity:branch.entity,question:branch.question,scope:branch.scope}});});
        base.protocol.structures.push({type:'dependency_network',label:branch.question,indices:indices,elementalDignity:false,instruction:'此組只回答綁定的子題；不得跨組把人物或結果互換。'});
      });
      base.count=base.slots.length;base.branches=clone(branches);base.label=('一兩三四五六'[Math.min(branches.length,6)-1]||'幾')+(base.id==='multi_option'?'條路分開比':'件事分開看');
      base.protocol.summary+=' 本次子題：'+branches.map(function(b){return b.question;}).join('；');
    }
    if(base.id==='monthly'){
      var q=compiled.originalQuestion,dp=dateParts(compiled.features.referenceDate),ym=q.match(/(20\d{2})年(?:\s*(\d{1,2})月)?/),rolling=/未來|接下來/.test(q);
      var year=ym?Number(ym[1]):/明年/.test(q)?dp.year+1:dp.year,month=ym&&ym[2]?Number(ym[2]):rolling?dp.month:1;
      if(month<1||month>12)month=1;
      base.slots.forEach(function(slot,i){if(i<12){var at=addMonths(year,month,i);slot.label=at.year+'年'+at.month+'月的主題';slot.binding={eventId:'MONTH_'+(i+1),scope:monthBounds(at.year,at.month).label};}else slot.label='以上十二個月的統整主題';});
      base.timeBasis={start:year+'-'+pad(month,2),source:ym||/今年|明年/.test(q)?'question':'reference_date',rolling:rolling};
    }
    return base;
  }
  function instantiateMethod(id,compiled){var base=method(id);if(!base)return null;compiled=compiled&&compiled.queryGraph?compiled:compileQuestion((compiled&&compiled.originalQuestion)||'');base=prepareQuestionMethod(base,compiled);base.slots=bindSlots(base,compiled);var protocol=base.protocol||METHOD_PROTOCOLS[id]||null;if(protocol){base.slots=base.slots.map(function(slot,i){var copy=Object.assign({},slot||{});copy.slotMode=protocol.slotMode;copy.independentSemanticPosition=protocol.slotMode==='semantic_position'||protocol.slotMode==='qabalistic_position'||protocol.slotMode==='domain_position';if(protocol.slotMode==='sequence_member'){copy.slotKind='sequence_member';copy.independentSemanticPosition=false;if(id==='mathers_21'){var row=Math.floor(i/7)+1,pos=(i%7)+1;copy.label='第'+row+'排第'+pos+'張（序列成員；由右至左）';}else if(id==='mathers_66'){var n=i+1,period=i>=66?'意外結語':((n<=11||n>=34&&n<=44)?'過去':(n>=23&&n<=33||n>=56&&n<=66)?'現在':'未來');copy.label=i>=66?(i===66?'左側意外牌（保留11張中另抽）':'右側意外牌（保留11張中另抽）'):'第'+n+'張・'+period+'（拱形序列成員）';if(i>=66)copy.slotKind='surprise_conclusion';}else if(id==='mathers_horseshoe'){var group=i<26?'A':(i<43?'C':'E'),local=i<26?i+1:(i<43?i-25:i-42);copy.label=group+'組第'+local+'張（序列成員）';}}else if(protocol.slotMode==='triad_member'){copy.slotKind='triad_member';copy.independentSemanticPosition=false;}else{copy.slotKind='semantic_position';}return copy;});}base.requiredObservables=clone(compiled.requiredObservables||[]);base.provides=derivedProvides(base.provides);base.missingObservables=difference(base.requiredObservables,base.provides);if((compiled.readingQuestion||{}).mode==='multi_question'&&id!=='multi_question')base.missingObservables.push('independent_subjects');if((compiled.readingQuestion||{}).mode==='multi_option'&&id!=='multi_option')base.missingObservables.push('independent_options');base.coverageComplete=!base.missingObservables.length;base.questionShape=compiled.features&&compiled.features.shape;base.slotBindings=base.slots.map(function(s,i){return {index:i,authority:s.authority,role:s.role,label:s.label||s.role,slotKind:s.slotKind||'semantic_position',independentSemanticPosition:s.independentSemanticPosition!==false,binding:clone(s.binding||{eventId:'QUERY_EVENT'})};});return base;}

  function routeQuestion(input,options){
    options=options||{};
    var compiled=typeof input==='string'?compileQuestion(input,options):input;
    if(!compiled||!text(compiled.originalQuestion)||compiled.originalQuestion==='（未提供明確問題）')return {spreadId:null,methodPlan:null,reason:'請先寫下想詢問的問題。',selectedBy:'empty_question',coverage:{complete:false,missing:[]},compiledQuestion:compiled};
    var q=compiled.normalizedQuestion||compiled.originalQuestion,active=questionFocus(q)||q,f=compiled.features||{},shape=f.shape||'simple',required=compiled.requiredObservables||[],directive=spreadDirectives(q),kind=comparisonKind(active),notes=[];
    var preferred={year_review:'year_review',period_outlook:'timeline',decision:'five_card',annual:'zodiac',annual_single_domain:'five_card',choice:'either_or',comparison:'either_or',threshold:'five_card',bounded_yes_no:'five_card',dyad:'relationship',timing:'timeline',location:'minor_arcana',deep_structure:'tree_of_life',multi_domain:'zodiac',hidden_external:'horseshoe',deep_overview:'celtic_cross',conflict:'cross',cause_action:'five_card',narrative:'celtic_cross',exhaustive:'zodiac',yes_no:'three_card',simple:'three_card'}[shape]||'five_card';
    // Decisions compare actions; competing explanations of one person's behaviour do not create two independent futures.
    if(kind==='hypotheses')preferred=f.knownDyad?'relationship':'five_card';
    else if(kind==='incomplete'||kind==='ambiguous'){
      preferred=f.knownDyad?'relationship':'five_card';
      notes.push('尚未確認兩個完整、可替代的方案。本次先看原問題的處境，不新增 A／B 支線；若要比較決策，請明寫「A：…，B：…」。');
    }
    else if(kind==='multiple'){
      preferred='celtic_cross';
      notes.push('問題含三個以上選項：本次看共同決策局勢與取捨，逐項比較已知條件；沒有為每一選項抽獨立結果牌，不能編造各選項的抽牌結果或成功排名。若要分支牌位，需另選兩個明確選項。');
    }else if(kind==='binary'&&compiled.relations&&compiled.relations.some(function(r){return /comparison/.test(r.type);}))preferred='either_or';
    else if(f.timing&&(f.causal||f.advice||f.hidden||f.external))preferred='celtic_cross';
    else if(f.knownDyad&&!f.deepOverview&&!f.multiDomain&&(f.causal||f.advice||!f.timing)){preferred=(f.yesNo&&!f.causal&&!f.advice&&/(?:回(?:我)?(?:訊息|信|電話|覆)|聯絡|聯繫|找我|約我|出現|來|到|赴約|回應)/.test(active)&&!/(?:喜歡|愛|真心|想|在乎|心裡|想法|態度|感覺)/.test(active))?'three_card':'relationship';}
    if(f.deepOverview&&(f.multiDomain||/各方面|整體來看|接下來一年|未來一年|這一年/.test(active)))preferred='celtic_cross';
    if(f.multiDomain&&(f.causal||f.advice)&&/互相影響|兼顧|平衡|衝突/.test(active))preferred='celtic_cross';
    if(f.location&&f.practical)preferred='minor_arcana';
    if((f.pattern||f.spiritual)&&kind!=='binary'&&!f.timing&&!f.knownDyad&&!f.decision)preferred='tree_of_life';
    if(f.deepOverview&&(preferred==='three_card'||preferred==='relationship'))preferred='celtic_cross';
    var qp=compiled.readingQuestion||analyzeReadingQuestion(compiled.originalQuestion);
    if(qp.mode==='multi_option'&&qp.ready)preferred='multi_option';
    else if(qp.mode==='multi_question'&&qp.ready)preferred='multi_question';
    else if(qp.monthly)preferred='monthly';
    else if(/身心靈|身心灵|mind.*body.*spirit/i.test(active))preferred='mind_body_spirit';
    else if(qp.daily&&/提醒|指引|建議|該做什麼/.test(active))preferred='daily_action';
    else if(qp.mode==='single'&&f.advice&&!f.causal&&!f.hidden&&!f.external&&!f.knownDyad&&!f.deepOverview&&!f.timing)preferred='action_three';
    // 2026-12-26：一般題目改由題意模型決定牌陣（見 jySpreadFor）。
    var natural=directive.selected?'':jySpreadFor(jyQuestionProfile(active),active,{kind:kind,mode:qp.mode,branches:(qp.branches||[]).length,split:(qp.branches||[]).some(function(b){return /^(?:TOPIC|MATTER)_/.test(b.id||'');}),questions:(qp.branches||[]).map(function(b){return b.question||b.text||'';}),people:(qp.branches||[]).map(function(b){return b.who!=null?b.who:b.entity||'';}).filter(function(x,i,a){return x&&!/^(?:我|我們|自己|本人)$/.test(x)&&a.indexOf(x)===i;}).length,shape:shape,monthly:qp.monthly,daily:qp.daily&&/提醒|指引|建議|該做什麼/.test(active),preferred:preferred});
    if(natural&&directive.excluded.indexOf(natural)<0)preferred=natural;else natural='';
    if(directive.selected)preferred=directive.selected;
    var candidates=Object.keys(METHODS).filter(function(id){return id!=='ootk'&&(directive.selected===id||(!/^fifteen_card$|^mathers_/.test(id)&&(id!=='multi_option'||qp.mode==='multi_option')&&(id!=='multi_question'||qp.mode==='multi_question')))&&directive.excluded.indexOf(id)<0;}).map(function(id){
      var m=instantiateMethod(id,compiled),missing=m.missingObservables;
      // Historical large procedures are opt-in, never triggered by ordinary numbers or adjectives such as "thorough".
      var rank=missing.length*40+(m.count||80)+(id==='mathers_21'||id==='mathers_66'||id==='mathers_horseshoe'?300:0);
      if(id===preferred)rank-=150;
      return {id:id,eligible:!missing.length,missing:missing,rank:rank,cards:m.count,provides:m.provides};
    }).sort(function(a,b){return a.rank-b.rank||a.cards-b.cards;});
    var eligible=candidates.filter(function(c){return c.eligible;});var preferredFit=candidates.find(function(c){return c.id===preferred&&c.eligible;});var selected=directive.selected||natural||(preferredFit?preferredFit.id:(eligible[0]||candidates[0]||{}).id);
    if(!selected)return {spreadId:null,methodPlan:null,reason:'目前可用牌陣都已被排除，請保留至少一種牌陣。',selectedBy:'all_methods_excluded',coverage:{complete:false,missing:required},compiledQuestion:compiled};
    var plan=instantiateMethod(selected,compiled),missing=plan.missingObservables||[];
    if(missing.length)notes.push('本陣未設獨立牌位的面向：'+missing.map(function(x){return OBSERVABLES[x]||x;}).join('、')+'。完整保留原問句；可由整體結構作條件性討論，無資料可判的部分明說，不新增牌位或假裝已量測。');
    if(f.knownDyad&&selected==='timeline')notes.push('本次優先讀相對階段與轉折，沒有獨立的雙方內心牌位；不以階段牌認定對方意願。');
    var reasons={three_card:'這一題問得單純，三張就說得清楚：事情怎麼來、現在怎樣、走下去會怎樣',five_card:'這一題有來由，也有卡住的地方，五張一層一層看：現在怎樣、為什麼、卡在哪、你能做什麼、走下去會怎樣',cross:'重點在卡住了，這個牌陣看得出是什麼壓著你，又從哪裡鬆開',either_or:'兩條路各抽各的牌，再用同一把尺來比',relationship:'問的是你和一個人之間，這個牌陣把你、對方、你們之間分開看',timeline:'想知道先後，這個牌陣看得出事情一段一段怎麼走，但不會給日期',horseshoe:'牽涉的人和環境比較多，七張牌會連沒注意到的地方一起看',celtic_cross:'這件事大，十張牌把根源、眼前、身邊的人和走向一次看完整',tree_of_life:'問的是自己身上一直重複的事，這個牌陣往心裡深處看',zodiac:'問的是一整年，生活十二個面向各看一張，再看整年的主軸',minor_arcana:'日常的小事，只用五十六張小牌，看得比較細',fifteen_card:'照你指定的十五張牌陣來看',mathers_21:'照你指定的二十一張古法來排',mathers_66:'照你指定的六十六張拱形古法來排',mathers_horseshoe:'照你指定的五十四張古法來排',ootk:'照你指定的開鑰五輪來走'};
    if(selected==='multi_option')notes=notes.filter(function(n){return n.indexOf('問題含三個以上選項：')!==0;});
    plan.routingNotes=notes.concat(qp.notes);plan.systemRecommendation=recommendReadingSystem(compiled.originalQuestion);plan.selectionReason=(reasons[selected]||(METHODS[selected].picker||{}).suited||METHODS[selected].label).replace(/[。]+$/,'')+'。';
    if(!directive.selected&&kind==='multiple'&&selected!=='multi_option')plan.selectionReason='選項有三個以上，但沒有寫清楚是哪幾個，這次先看整體的情勢。想一個一個比，把每個選項的名字寫出來就可以。';
    if(!directive.selected&&(kind==='ambiguous'||kind==='incomplete'))plan.selectionReason='還看不清楚是哪兩條路，這次先看你現在的處境。想兩邊比一比，把問題寫成「A：…，B：…」就可以。';
    if(selected==='either_or'){
      var branch=compiled.relations.find(function(r){return r.type==='alternative_comparison';});
      if(branch)plan.selectionReason+='這次比的是「'+branch.left+'」和「'+branch.right+'」，不對的話，先把問題改清楚再抽。';
    }
    return {version:VERSION,engine:'question_structure_router_v7',spreadId:selected,reason:(directive.selected?'這是你指定的牌陣。':'')+plan.selectionReason,selectedBy:directive.selected?'explicit':'question_structure',compiledQuestion:compiled,methodPlan:plan,ready:qp.ready,questionPlan:qp,systemRecommendation:plan.systemRecommendation,coverage:{required:required,provided:plan.provides,missing:missing,complete:!missing.length},readingNotes:notes,unsupportedDimensions:compiled.unsupportedDimensions||[],excludedMethods:directive.excluded,candidates:candidates.slice(0,8)};
  }

  function validateMethodRegistry(){
    var errors=[],authorities={state:1,antecedent:1,development:1,cause:1,enabler:1,obstacle:1,interaction_force:1,advice:1,outcome:1,bounded_outcome:1,person_known:1,person_aggregate:1,environment:1,comparison:1,timeline:1,domain:1,structural:1,synthesis:1,stage:1};
    Object.keys(METHODS).forEach(function(id){
      var m=METHODS[id],p=METHOD_PROTOCOLS[id];
      if(m.id!==id)errors.push('id_mismatch:'+id);
      if(!p)errors.push('native_protocol_missing:'+id);
      if(id!=='ootk'&&m.slots.length!==m.count)errors.push('slot_count:'+id);
      m.slots.forEach(function(s,i){if(!authorities[s.authority])errors.push('unknown_authority:'+id+':'+i+':'+s.authority);});
      (m.dignityLines||[]).forEach(function(line,li){if(line.length<3)errors.push('dignity_line_requires_three_or_more:'+id+':'+li);line.forEach(function(i){if(i<0||(m.count!=null&&i>=m.count))errors.push('dignity_index:'+id+':'+i);});});
      difference(m.provides,Object.keys(OBSERVABLES)).forEach(function(x){errors.push('unknown_observable:'+id+':'+x);});
      if(p){
        if(p.fixedReversalDictionary!==false)errors.push('fixed_reversal_not_disabled:'+id);
        if(p.pairingIsAdjacency!==false)errors.push('pairing_adjacency_confusion:'+id);
        var dignityEdges=Object.create(null);
        (m.dignityLines||[]).forEach(function(line){for(var di=0;di<line.length-1;di++)dignityEdges[line[di]+'>'+line[di+1]]=true;});
        (p.structures||[]).forEach(function(st,si){
          (st.indices||[]).forEach(function(i){if(m.count!=null&&(i<0||i>=m.count))errors.push('protocol_index:'+id+':'+si+':'+i);});
          (st.pairs||[]).forEach(function(pair){pair.forEach(function(i){if(m.count!=null&&(i<0||i>=m.count))errors.push('protocol_pair_index:'+id+':'+si+':'+i);});if(st.elementalDignity===true)errors.push('semantic_pair_marked_as_dignity:'+id+':'+si);});
          if(st.elementalDignity===true&&st.indices&&st.indices.length>1){
            for(var ei=0;ei<st.indices.length-1;ei++){
              if(!dignityEdges[st.indices[ei]+'>'+st.indices[ei+1]])errors.push('undeclared_dignity_edge:'+id+':'+si+':'+st.indices[ei]+'>'+st.indices[ei+1]);
            }
          }
        });
      }
    });
    return {ok:!errors.length,errors:errors};
  }

  function mathersThirdCircle(cards,significator){
    if(!Array.isArray(cards)||cards.length!==66||new Set(cards.map(function(c){return c.id;})).size!==66||!significator||cards.some(function(c){return c.id===significator.id;}))throw Error('大圓重排需要66張原序主盤及獨立代表牌');
    var bottomToTop=[];for(var i=0;i<33;i++)bottomToTop.push(65-i,i);
    var circle=bottomToTop.slice().reverse(),pairs=[];
    for(var j=0;j<32;j++)pairs.push([32+j,j]);
    var ref=function(i){return {index:i,ordinal:i+1,id:cards[i].id,name:cards[i].n||cards[i].name,isUp:cards[i].isUp};};
    return {profile:'MATHERS_1888_PACKET_REVERSED_TOP_FIRST',source:'https://sacred-texts.com/tarot/mathers/mtar04.htm',stackBottomToTop:bottomToTop.map(ref),circle:circle.map(ref),significatorPair:{significator:{id:significator.id,name:significator.n||significator.name},card:ref(65)},pairs:pairs.map(function(p){return p.map(ref);}),unpaired:ref(64),cardCount:66,policy:'依66、1；65、2…34、33逐張覆在堆頂，再由頂牌發成圓；因此首33末66符合原文明示。末讀S與66，再按原文明列最末序號配對33與1、34與2…，最後原序65單張。這是明示起訖與實物堆頂約束的重建政策；不暗改三時區排印異字、不重抽或翻轉牌。'};
  }
  return {VERSION:VERSION,SCHEMA:SCHEMA,OBSERVABLES:OBSERVABLES,METHODS:METHODS,METHOD_PROTOCOLS:METHOD_PROTOCOLS,mathersThirdCircle:mathersThirdCircle,normalizeQuestion:normalize,classifyDecision:classifyDecisionQuestion,questionFocus:questionFocus,spreadDirectives:spreadDirectives,parseChineseNumber:parseChineseNumber,detectExactValueRequest:detectExactValueRequest,isFinancialQuestion:isFinancialQuestion,isFinancialAmountQuestion:isFinancialAmountQuestion,compileQuestion:compileQuestion,routeQuestion:routeQuestion,instantiateMethod:instantiateMethod,analyzeReadingQuestion:analyzeReadingQuestion,recommendSystem:recommendReadingSystem,getMethod:method,getMethodProtocol:function(id){return clone(METHOD_PROTOCOLS[id]||null);},getDignityLines:dignityLines,getDependencyGroups:dependencyGroups,getCompatibilityEdges:compatibilityEdges,validateMethodRegistry:validateMethodRegistry};
});
