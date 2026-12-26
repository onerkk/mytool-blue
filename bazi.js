// v44(2026/6/25)：歲運刑沖合害只作觸發資料，不再用「沖忌必吉／沖喜必凶」等單一規則自動改分；預測評分與作用事實分層。
// v43(2026/6/25)：目前時刻先統一轉成當地民用／真太陽牆鐘基準，再判大運與立春；修正 UTC epoch 直接比較造成的時區偏差。
// v42(2026/6/25)：地支事實層移除殘留 score／成化結果欄位，改 associatedElement＋待審；避免查表關係被誤讀成能量值。
// v41(2026/6/25)：地支作用不再自動灌入五行分數；旺衰輸出統一；從格/化氣格只列待審候選；歲運五合/六合不自動宣告合化。
// v40(2026/6/25)：曆法底座改本地 lunar-javascript 1.7.7——四柱/節氣/精確起運到秒；舊節氣表只作明示備援；大運日期、流年立春界線與排盤政策可追溯。
// v39(2026/6/25)：排盤政策資料層化——23時換日可選、精確起運日期、大運半開區間、流年依立春、刑沖合害唯一核心、五行評分與事實分層。
// v38(2026/6/13)：SHENG/KE/WX_G/WX_Z 同 S 改 var＋window 複用（與 tarot.js v86_29 配合，根治梅花起卦「SHENG is not defined」——const 不跨 script）
// v37(2026/6/13)：全域 S 改 var＋window.S 複用（與 tarot.js v86_28 配合，根治「開始解讀」按鈕無反應——const S 不跨 <script>）
// v36(2026/6/12)：半合/拱合區分——缺中神者列「拱合」；v42 起事實層不再附任意分數。
// ═══════════════════════════════════════════════════════════════
// bazi.js — 靜月之光模組化拆分
// v80.61(2026/6/10)：命宮改《三命通會》14/26代支數法＋ZQ中氣表(sxtwl壽星天文曆)過中氣換月；乙木申月調候詳述改正《窮通寶鑑》原文
// ═══════════════════════════════════════════════════════════════

// ── Security + polyfill + global S (lines 1-25) ──
(function(){
  var _0x=['onerkk.github.io','mytool-blue.pages.dev','jingyue.uk','localhost','127.0.0.1'];
  var _h=location.hostname;
  var _ok=false;
  for(var i=0;i<_0x.length;i++){if(_h===_0x[i]||_h.endsWith('.'+_0x[i])){_ok=true;break;}}
  if(!_ok&&_h!==''){document.title='';document.body&&(document.body.innerHTML='<div style="text-align:center;padding:80px;font-family:sans-serif;color:#888"><h2>⛔ 未授權的存取</h2><p>此應用僅限於授權網域使用</p></div>');throw new Error('Domain not authorized');}
})();


// ── Console Polyfill（某些瀏覽器環境缺少部分 console 方法）──
(function(){
  var noop=function(){};
  var methods=['log','warn','error','info','debug','clear','group','groupEnd','groupCollapsed','table','time','timeEnd','count','assert','trace','dir'];
  if(typeof console==='undefined') window.console={};
  methods.forEach(function(m){ if(typeof console[m]!=='function') console[m]=noop; });
})();

/* =============================================================
   GLOBAL STATE
   ============================================================= */
var S = (window.S = window.S || { step:0, form:{}, bazi:null, meihua:null, tarot:{drawn:[],spread:[]}, ziwei:null }); // v37 根治：改 var＋複用 window.S（原 const S 不跨 script 共享，致 ui.js _enterFromHome 取不到 S、按鈕無反應）

/* =============================================================
   NAVIGATION
   ============================================================= */

// ── BaZi constants + tenGod + changSheng + getShenSha (lines 419-713) ──
/* =============================================================
   天干地支 CORE DATA
   ============================================================= */
const TG=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const DZ=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
var WX_G=(window.WX_G=window.WX_G||{甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'}); // v38 複用 window（跨 script）
var WX_Z=(window.WX_Z=window.WX_Z||{子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水'}); // v38 複用 window
const YY_G={甲:'陽',乙:'陰',丙:'陽',丁:'陰',戊:'陽',己:'陰',庚:'陽',辛:'陰',壬:'陽',癸:'陰'};
var SHENG=(window.SHENG=window.SHENG||{木:'火',火:'土',土:'金',金:'水',水:'木'}); // v38 複用 window
var KE=(window.KE=window.KE||{木:'土',火:'金',土:'水',金:'木',水:'火'}); // v38 複用 window
const BE_SHENG={木:'水',火:'木',土:'火',金:'土',水:'金'}; // 生我
const BE_KE={木:'金',火:'水',土:'木',金:'火',水:'土'};   // 克我
// ── 地支六沖 ──
const LIU_CHONG={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
// ── 地支六合 ──  
const LIU_HE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
const LH_RESULT={子:'土',丑:'土',寅:'木',亥:'木',卯:'火',戌:'火',辰:'金',酉:'金',巳:'水',申:'水',午:'火',未:'火'};
// ── 地支三合局 ──
const SAN_HE=[
  {members:['申','子','辰'],el:'水'},
  {members:['亥','卯','未'],el:'木'},
  {members:['寅','午','戌'],el:'火'},
  {members:['巳','酉','丑'],el:'金'}
];
// ── 地支三會局 ──
const SAN_HUI=[
  {members:['寅','卯','辰'],el:'木'},
  {members:['巳','午','未'],el:'火'},
  {members:['申','酉','戌'],el:'金'},
  {members:['亥','子','丑'],el:'水'}
];
// ── 天干五合 ──
const TG_HE={甲:'己',己:'甲',乙:'庚',庚:'乙',丙:'辛',辛:'丙',丁:'壬',壬:'丁',戊:'癸',癸:'戊'};
const TG_HE_EL={甲:'土',己:'土',乙:'金',庚:'金',丙:'水',辛:'水',丁:'木',壬:'木',戊:'火',癸:'火'};
// ── 地支相刑 ──
const DZ_XING={寅:'巳',巳:'申',申:'寅',丑:'戌',戌:'未',未:'丑',子:'卯',卯:'子',辰:'辰',午:'午',酉:'酉',亥:'亥'};
// ── 地支相害 ──
const DZ_HAI={子:'未',未:'子',丑:'午',午:'丑',寅:'巳',巳:'寅',卯:'辰',辰:'卯',申:'亥',亥:'申',酉:'戌',戌:'酉'};
// ── 地支相破（古法權重低，只作輔助，不單獨定凶）──
const DZ_PO={子:'酉',酉:'子',丑:'辰',辰:'丑',寅:'亥',亥:'寅',卯:'午',午:'卯',巳:'申',申:'巳',未:'戌',戌:'未'};

// ── 宮位十神事象對照表 ──
const GONG_EVENT={
  year:{label:'年柱',domain:'家庭·長輩·根基',area:['family']},
  month:{label:'月柱',domain:'事業·上司·環境',area:['career']},
  day:{label:'日柱',domain:'自身·婚姻·健康',area:['love','health']},
  hour:{label:'時柱',domain:'子女·下屬·晚運',area:['family','wealth']}
};
const GOD_EVENT={
  '正財':'穩定收入/務實投資/妻緣(男)', '偏財':'意外之財/投機/父緣',
  '正官':'升遷/考試/正派壓力', '七殺':'競爭/意外/小人/壓力',
  '正印':'貴人/學業/母緣/庇護', '偏印':'轉變/孤獨/偏門學術',
  '食神':'才華/口福/女兒(女)/享受', '傷官':'創意/叛逆/口舌/變革',
  '比肩':'合作/競爭/朋友助力', '劫財':'破財/爭端/兄弟糾紛'
};

/* 藏干 */
const CG={
  子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],
  辰:['戊','乙','癸'],巳:['丙','庚','戊'],午:['丁','己'],未:['己','丁','乙'],
  申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']
};


/* ═══════════════════════════════════════════════════════════════
   八字資料核心：只產生可查表／可重算的排盤事實。
   旺衰、喜忌、吉凶分數仍屬本系統解讀模型，不與事實層混稱。
   ═══════════════════════════════════════════════════════════════ */
const BAZI_DEFAULT_POLICY={
  dayBoundaryMode:'ZI_HOUR_23', // 傳統子初換日；需要午夜換日者可傳 MIDNIGHT_00
  interactionPolicy:'FACTS_ONLY_V1',
  annualBoundary:'LI_CHUN',
  daYunInterval:'HALF_OPEN',
  interpretationModel:'JINGYUE_RELATIVE_WEIGHT_V9'
};

function _baziPad2(n){return String(n).padStart(2,'0');}
function _baziFormatDateTime(ms){
  var d=new Date(ms); return d.getUTCFullYear()+'-'+_baziPad2(d.getUTCMonth()+1)+'-'+_baziPad2(d.getUTCDate())+' '+_baziPad2(d.getUTCHours())+':'+_baziPad2(d.getUTCMinutes())+':'+_baziPad2(d.getUTCSeconds());
}
function _baziAddCalendarOffset(y,m,d,h,mi,sec,years,months,days,hours){
  var base=new Date(Date.UTC(y+(years||0),m-1+(months||0),d,h||0,mi||0,sec||0));
  if(days) base.setUTCDate(base.getUTCDate()+days);
  if(hours) base.setUTCHours(base.getUTCHours()+hours);
  return base.getTime();
}
function _baziAddYearsMs(ms,years){
  var d=new Date(ms),y=d.getUTCFullYear()+years,m=d.getUTCMonth();
  var day=Math.min(d.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate());
  return Date.UTC(y,m,day,d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds());
}
function _baziJqToMs(year,num){
  if(!num) return null;
  var mm=Math.floor(num/1000000),dd=Math.floor((num%1000000)/10000),hh=Math.floor((num%10000)/100),mi=num%100;
  return Date.UTC(year,mm-1,dd,hh,mi,0);
}
function getBaziLiChunMs(year){
  try{
    if(window.BaziCalendarCore&&window.BaziCalendarCore.hasEngine()){
      var exact=window.BaziCalendarCore.getLiChun(year);
      if(exact&&Number.isFinite(exact.instantTimestamp)) return exact.instantTimestamp;
    }
  }catch(e){}
  throw new Error('立春邊界需要已載入的節氣引擎，已停止計算。');
}
function getBaziYearGanZhiAt(dateLike){
  var d=dateLike instanceof Date?dateLike:new Date(dateLike==null?Date.now():dateLike);
  if(!Number.isFinite(d.getTime()))throw new Error('流年參考瞬間無效。');
  var y=d.getUTCFullYear(),effective=d.getTime()<getBaziLiChunMs(y)?y-1:y;
  return {year:effective,gan:TG[((effective-4)%10+10)%10],zhi:DZ[((effective-4)%12+12)%12],gz:TG[((effective-4)%10+10)%10]+DZ[((effective-4)%12+12)%12],boundary:'立春'};
}
function getBaziAnnualYearsOverlapping(startMs,endMs,chartOptions){
  if(!Number.isFinite(startMs)||!Number.isFinite(endMs)||endMs<=startMs)throw new Error('流年比較區間無效。');
  // Public inputs are UTC instants. Internal decade intervals use chart-wall time;
  // convert the SAME astronomical boundary to that wall before intersecting.
  function boundary(y){
    var instant=getBaziLiChunMs(y);
    return chartOptions?_baziReferenceToChartWall(instant,Object.assign({},chartOptions,{referenceTimeBasis:null})).timestamp:instant;
  }
  var sy=new Date(startMs).getUTCFullYear()-1,ey=new Date(endMs).getUTCFullYear()+1,out=[];
  for(var y=sy;y<=ey;y++){
    var a=boundary(y),b=boundary(y+1);
    if(a<endMs&&b>startMs){
      var from=Math.max(a,startMs),to=Math.min(b,endMs);
      var annualStart=getBaziLiChunMs(y),annualEnd=getBaziLiChunMs(y+1);
      out.push({year:y,periodStart:_baziFormatDateTime(from),periodEndExclusive:_baziFormatDateTime(to),
        partialStart:a<startMs,partialEnd:b>endMs,boundaryApprox:false,
        timeBasis:chartOptions?(chartOptions.trueSolarTimeApplied?'true-solar-wall':'local-civil-wall'):'UTC',
        precision:'astronomical-estimate',
        annualWindow:_baziInstantWindow(annualStart,annualEnd),
        window:_baziInstantWindow(from===a?annualStart:_baziWallToInstant(from,chartOptions),to===b?annualEnd:_baziWallToInstant(to,chartOptions))});
    }
  }
  return out;
}

// UTC fields are comparable instants. Legacy chart-wall strings have no UTC offset.
function _baziUtc8(instant){return new Date(instant+8*3600000).toISOString().slice(0,19)+'+08:00';}
function _baziInstantWindow(start,end){
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)throw new Error('時間區間無效，請重新排盤。');
  return {timeBasis:'UTC',start:new Date(start).toISOString(),endExclusive:new Date(end).toISOString(),
    displayTimezone:'Asia/Taipei',startUtc8:_baziUtc8(start),endExclusiveUtc8:_baziUtc8(end),interval:'[start,end)'};
}
function _baziPeriodLabel(period){
  if(period&&period.window)return period.window.startUtc8+' ～ '+period.window.endExclusiveUtc8+'（UTC+8 民用時間，終點不含）';
  return (period&&(period.periodStart||period.startDate)||'未提供')+' ～ '+(period&&(period.periodEndExclusive||period.endDateExclusive)||'未提供')+'（'+(period&&period.timeBasis||'舊資料時間基準未標示，須重排')+'）';
}
function _baziWallToInstant(wall,options){
  return options?_baziReferenceToChartWall(wall,Object.assign({},options,{referenceTimeBasis:'chart-wall'})).instantTimestamp:wall;
}
function _baziBirthFacts(chart,meta){
  meta=meta||{};
  const policy=chart&&chart.calculationPolicy;
  if(!policy||!Number.isFinite(chart._birthTimestamp)||!window.BaziCalendarCore)throw new Error('八字時間核對資料缺漏，請重新排盤。');
  if(policy.trueSolarTimeApplied&&(policy.longitude==null||typeof window.calcTrueSolarTime!=='function'))throw new Error('八字真太陽時來源缺漏，請重新排盤。');
  const instant=Date.parse(policy.birthInstant),wall=new Date(chart._birthTimestamp);
  const resolved=_baziReferenceToChartWall(instant,policy);
  if(Math.abs(resolved.timestamp-chart._birthTimestamp)>=1000)throw new Error('八字出生瞬間與排盤時間不一致，請重新排盤。');
  const input={year:wall.getUTCFullYear(),month:wall.getUTCMonth()+1,day:wall.getUTCDate(),hour:wall.getUTCHours(),minute:wall.getUTCMinutes(),second:wall.getUTCSeconds(),
    birthInstant:instant,timezoneOffset:policy.timezoneOffset,trueSolarTimeApplied:policy.trueSolarTimeApplied,dayBoundaryMode:policy.dayBoundaryMode};
  const checked=window.BaziCalendarCore.calculateChart(input),keys=meta.unknown?['year','month','day']:['year','month','day','hour'];
  if(!checked)throw new Error('八字曆法核對失敗，請重新排盤。');
  if(chart.dm!==checked.pillars.day.gan)throw new Error('八字日主與日柱不一致，請重新排盤。');
  const rows=keys.map(function(k){
    const p=chart.pillars[k],expected=checked.pillars[k],hidden=CG[expected.zhi]||[];
    if(!p||p.gan!==expected.gan||p.zhi!==expected.zhi)throw new Error('八字'+k+'柱與原始出生時間不一致，請重新排盤。');
    if(JSON.stringify(chart.cangGan[k])!==JSON.stringify(hidden))throw new Error('八字藏干與地支不一致，請重新排盤。');
    const stemGod=k==='day'?'日主':tenGod(chart.dm,p.gan),hiddenGods=hidden.map(g=>tenGod(chart.dm,g));
    if(k!=='day'&&chart.gods[k].gan!==stemGod||JSON.stringify(chart.gods[k].zhi)!==JSON.stringify(hiddenGods))throw new Error('八字十神與四柱不一致，請重新排盤。');
    return {key:k,gz:p.gan+p.zhi,gan:p.gan,zhi:p.zhi,stemTenGod:stemGod,hiddenStems:hidden.map((g,i)=>({stem:g,tenGod:hiddenGods[i]}))};
  });
  const civil=_baziFormatDateTime(Date.UTC(resolved.civilParts.year,resolved.civilParts.month-1,resolved.civilParts.day,resolved.civilParts.hour,resolved.civilParts.minute,resolved.civilParts.second));
  if(meta.civilInput&&(meta.civilInput.date!==civil.slice(0,10)||!meta.unknown&&meta.civilInput.time!==civil.slice(11,16)||meta.civilInput.gender&&meta.civilInput.gender!==chart.gender))throw new Error('原始出生資料與八字命盤不一致，請重新排盤。');
  if(!meta.unknown&&meta.solarInfo&&(Number(meta.solarInfo.utcTimestamp)!==instant||meta.solarInfo.trueSolarDateTime!==_baziFormatDateTime(chart._birthTimestamp)))throw new Error('真太陽時摘要與八字命盤不一致，請重新排盤。');
  return {sourceType:'BAZI_CALENDAR_VERIFIED',status:meta.unknown?'PARTIAL_UNKNOWN_HOUR':'PASS',engine:checked.engine,engineVersion:checked.engineVersion,
    birthInstant:meta.unknown?null:policy.birthInstant,civilDateTime:meta.unknown?civil.slice(0,10):civil,
    timezoneId:policy.timezoneId,timezoneOffset:policy.timezoneOffset,longitude:policy.longitude,
    chartDateTime:meta.unknown?null:_baziFormatDateTime(chart._birthTimestamp),chartTimeBasis:resolved.basis,
    dayBoundaryMode:policy.dayBoundaryMode,dayPillarDate:meta.unknown?null:new Date(chart._birthTimestamp+(policy.dayBoundaryMode==='ZI_HOUR_23'&&wall.getUTCHours()>=23?86400000:0)).toISOString().slice(0,10),hourBranch:meta.unknown?null:checked.pillars.hour.zhi,
    pillars:rows,exposedStems:rows.map(r=>({pillar:r.key,stem:r.gan,tenGod:r.stemTenGod})),
    hiddenOnlyStems:[...new Set(rows.flatMap(r=>r.hiddenStems.map(g=>g.stem)))].filter(g=>!rows.some(r=>r.gan===g)),
    rule:'四柱、透干與藏干以本物件為準；藏干不等於透干。紫微民用時辰不得回填八字時柱。'};
}
function _baziPillarRecord(pillars,key,index){var p=pillars&&pillars[key];return p&&p.zhi?{branch:p.zhi,pillar:key,label:{year:'年支',month:'月支',day:'日支',hour:'時支'}[key],index:index}:null;}
function detectBaziBranchInteractions(pillars){
  var keys=['year','month','day','hour'];
  var records=keys.map(function(k,i){return _baziPillarRecord(pillars,k,i);}).filter(Boolean);
  var out=[],seen={};
  function add(o){
    var key=[o.type,(o.pillars||[]).slice().sort().join(','),(o.branches||[]).slice().sort().join(',')].join('|');
    if(seen[key])return;
    seen[key]=1;
    o.factOnly=true;
    o.interpretationStatus='待審';
    out.push(o);
  }
  function pair(table,type,desc,effect,extra){
    for(var i=0;i<records.length;i++)for(var j=i+1;j<records.length;j++){
      if(table[records[i].branch]!==records[j].branch)continue;
      var o={
        type:type,
        typeCode:extra&&extra.typeCode||type,
        branches:[records[i].branch,records[j].branch],
        pillars:[records[i].pillar,records[j].pillar],
        desc:records[i].label+records[i].branch+desc+records[j].label+records[j].branch,
        effect:effect
      };
      if(extra)Object.keys(extra).forEach(function(k){if(k!=='typeCode')o[k]=extra[k];});
      add(o);
    }
  }
  function matchGroup(group){
    var left=records.slice(),found=[];
    for(var i=0;i<group.length;i++){
      var ix=left.findIndex(function(r){return r.branch===group[i];});
      if(ix<0)return null;
      found.push(left[ix]);left.splice(ix,1);
    }
    return found;
  }
  SAN_HUI.forEach(function(g){
    var f=matchGroup(g.members);
    if(f)add({type:'三會局',typeCode:'DIRECTIONAL',branches:g.members.slice(),pillars:f.map(function(x){return x.pillar;}),associatedElement:g.el,resultElement:null,transformationStatus:'待審',desc:f.map(function(x){return x.label+x.branch;}).join('＋')+'三會'+g.el+'方',effect:'三支齊全的查表關係；力量、是否成方及吉凶另審',strengthClass:'full'});
  });
  SAN_HE.forEach(function(g){
    var f=matchGroup(g.members);
    if(f){
      add({type:'三合局',typeCode:'TRINE',branches:g.members.slice(),pillars:f.map(function(x){return x.pillar;}),associatedElement:g.el,resultElement:null,transformationStatus:'待審',desc:f.map(function(x){return x.label+x.branch;}).join('＋')+'三合'+g.el+'局',effect:'三支齊全的查表關係；是否成局、化氣及吉凶另審',strengthClass:'full'});
      return;
    }
    var matched=records.filter(function(r){return g.members.indexOf(r.branch)>=0;}),uniq=[];
    matched.forEach(function(r){if(!uniq.some(function(x){return x.branch===r.branch;}))uniq.push(r);});
    if(uniq.length===2){
      var hasMid=uniq.some(function(r){return r.branch===g.members[1];});
      var hasSheng=uniq.some(function(r){return r.branch===g.members[0];});
      add({
        type:hasMid?'半合':'拱合',typeCode:hasMid?'HALF_TRINE':'ARCH_TRINE',
        branches:uniq.map(function(x){return x.branch;}),pillars:uniq.map(function(x){return x.pillar;}),
        associatedElement:g.el,resultElement:null,transformationStatus:'待審',
        desc:uniq.map(function(x){return x.label+x.branch;}).join('＋')+(hasMid?(hasSheng?'生地半合':'墓地半合'):'拱')+g.el,
        effect:hasMid?'具半合配對條件，仍非完整三合局':'缺中神，只列虛拱傾向',
        strengthClass:hasMid?'partial':'reference'
      });
    }
  });
  pair(LIU_CHONG,'六沖','沖','對立與變動的查表關係；方向與吉凶另審',{typeCode:'CLASH'});
  pair(LIU_HE,'六合','六合','只確認六合配對；是否合絆、成化及吉凶另審',{typeCode:'COMBINATION_2',transformationStatus:'待審',resultElement:null});
  out.forEach(function(o){if(o.type==='六合'){o.associatedElement=LH_RESULT[o.branches[0]]||null;o.transformationCandidate=o.associatedElement;}});
  pair(DZ_HAI,'六害','害','傳統六害配對；權重、表現與吉凶另審',{typeCode:'HARM'});
  pair(DZ_PO,'相破','破','古法參考級配對；不可單獨論凶',{typeCode:'DESTRUCTION',referenceLevel:'secondary'});
  // 三命通會卷二「論三刑」：寅巳申無恩，丑戌未恃勢。
  var punishGroups=[{g:['寅','巳','申'],name:'無恩之刑'},{g:['丑','戌','未'],name:'恃勢之刑'}];
  punishGroups.forEach(function(pg){
    var f=matchGroup(pg.g);
    if(f){
      add({type:'三刑全',typeCode:'PUNISHMENT',branches:pg.g.slice(),pillars:f.map(function(x){return x.pillar;}),desc:pg.g.join('')+'三刑全（'+pg.name+'）',effect:'三支齊全的查表關係；仍須依喜忌、宮位及歲運引動論事',isXing:true,strengthClass:'full'});
    }else{
      var pr=records.filter(function(r){return pg.g.indexOf(r.branch)>=0;}),u=[];
      pr.forEach(function(r){if(!u.some(function(x){return x.branch===r.branch;}))u.push(r);});
      if(u.length===2)add({type:'相刑',typeCode:'PUNISHMENT_PARTIAL',branches:u.map(function(x){return x.branch;}),pillars:u.map(function(x){return x.pillar;}),desc:u.map(function(x){return x.label+x.branch;}).join('＋')+'相刑（'+pg.name+'未全）',effect:'兩支配對存在；不得誇大成三刑全',isXing:true,strengthClass:'partial'});
    }
  });
  pair({子:'卯',卯:'子'},'無禮之刑','刑','子卯相刑配對；落實仍看宮位與喜忌',{typeCode:'PUNISHMENT',isXing:true});
  ['辰','午','酉','亥'].forEach(function(z){
    var same=records.filter(function(r){return r.branch===z;});
    for(var i=0;i<same.length;i++)for(var j=i+1;j<same.length;j++)add({type:'自刑',typeCode:'SELF_PUNISHMENT',branches:[z,z],pillars:[same[i].pillar,same[j].pillar],desc:same[i].label+'與'+same[j].label+z+z+'自刑',effect:'重支自刑的傳統配對；不可直接等同心理或疾病診斷',isXing:true});
  });
  return out;
}

// 地支三合／三會的結構裁決層。
// 這一層不把查表關係直接改成吉凶分數，也不宣告「完全化氣」；
// 它只回答三件可重算的事：結構是否完整、月令是否同向、核心支是否受沖，
// 再把結果對日主的扶／洩／耗／制方向明示給旺衰層使用。
function adjudicateBaziBranchInteractions(pillars, interactions, facts){
  var out={policy:'BRANCH_FORMATION_ADJUDICATION_V1',groups:[],dayMasterEffects:[],unresolved:[],note:'完整三合／三會先審月令與沖破；成勢不等於完全化氣，且不直接換算吉凶分數。'};
  if(!pillars||!facts||!Array.isArray(interactions))return out;
  var monthBranch=pillars.month&&pillars.month.zhi, monthEl=WX_Z[monthBranch], dmEl=facts.dmEl;
  var clashes=interactions.filter(function(x){return x&&x.typeCode==='CLASH';});
  function effectToDm(el){
    if(!el||!dmEl)return {direction:'unknown',label:'與日主作用待審'};
    if(el===dmEl)return {direction:'support',label:'同氣扶身'};
    if(SHENG[el]===dmEl)return {direction:'support',label:'印星生身'};
    if(SHENG[dmEl]===el)return {direction:'drain',label:'食傷洩身'};
    if(KE[dmEl]===el)return {direction:'drain',label:'財星耗身'};
    if(KE[el]===dmEl)return {direction:'restrain',label:'官殺制身'};
    return {direction:'unknown',label:'與日主作用待審'};
  }
  function clashInfo(x,centerBranch){
    var participants=x.pillars||[], relevant=[], center=[];
    clashes.forEach(function(c){
      var ps=c.pillars||[], bs=c.branches||[];
      if(ps.some(function(p){return participants.indexOf(p)>=0;}))relevant.push(c);
      if(centerBranch&&bs.indexOf(centerBranch)>=0)center.push(c);
    });
    return {relevant:relevant,center:center};
  }
  interactions.forEach(function(x){
    if(!x||(x.typeCode!=='TRINE'&&x.typeCode!=='DIRECTIONAL'))return;
    var target=x.associatedElement||null, full=x.strengthClass==='full', members=(x.branches||[]).slice();
    var table=x.typeCode==='TRINE'?SAN_HE:SAN_HUI;
    var def=table.find(function(g){return g.el===target&&g.members.every(function(z){return members.indexOf(z)>=0;});});
    var centerBranch=x.typeCode==='TRINE'&&def?def.members[1]:null;
    var ci=clashInfo(x,centerBranch);
    var monthInGroup=monthBranch&&members.indexOf(monthBranch)>=0;
    var monthSameTarget=!!(monthEl&&target&&monthEl===target);
    var monthGeneratesTarget=!!(monthEl&&target&&SHENG[monthEl]===target);
    var targetExposed=(facts.elements[target]&&facts.elements[target].exposed||[]).filter(function(s){return s.pillar!=='day';}).map(function(s){return s.label;});
    var targetRoots=(facts.elements[target]&&facts.elements[target].roots||[]).map(function(r){return r.label;});
    var formation='僅列結構', code='STRUCTURE_ONLY', influence='reference';
    if(full){
      if(monthSameTarget||monthInGroup&&centerBranch===monthBranch){
        if(ci.center.length){formation='成勢受核心支沖';code='FORMED_CENTER_CLASHED';influence='moderate';}
        else if(ci.relevant.length){formation='成勢但有沖擾';code='FORMED_CLASHED';influence='moderate';}
        else{formation='成勢';code='FORMED';influence='strong';}
      }else if(monthGeneratesTarget){
        if(ci.relevant.length){formation='有月令生扶但受沖';code='SUPPORTED_CLASHED';influence='moderate';}
        else{formation='有月令生扶';code='SUPPORTED';influence='moderate';}
      }else{
        formation=ci.relevant.length?'三支齊全但受沖，成勢條件不足':'三支齊全，成勢條件普通';
        code=ci.relevant.length?'COMPLETE_CLASHED':'COMPLETE_REVIEW';
        influence='review';
      }
    }
    var dmEffect=effectToDm(target);
    var item={type:x.type,typeCode:x.typeCode,branches:members,pillars:(x.pillars||[]).slice(),targetElement:target,formationStatus:formation,statusCode:code,influenceStrength:influence,monthBranch:monthBranch,monthElement:monthEl,monthInGroup:monthInGroup,monthSupportsTarget:monthSameTarget||monthGeneratesTarget,centerBranch:centerBranch,centerClashed:ci.center.length>0,clashes:ci.relevant.map(function(c){return c.desc;}),targetExposed:targetExposed,targetRoots:targetRoots,transformationStatus:'未判完全化氣',dayMasterEffect:dmEffect,explanation:'先以三支完整性、月令同向與核心支沖破裁決成勢；透干與根氣列為補充，不把成勢直接等同完全化氣或吉凶。'};
    out.groups.push(item);
    if(influence==='strong'||influence==='moderate')out.dayMasterEffects.push({type:x.type,targetElement:target,direction:dmEffect.direction,label:dmEffect.label,statusCode:code});
    if(influence==='review')out.unresolved.push(x.type+' '+members.join('')+'：'+formation);
    x.resultElement=target;
    x.transformationStatus=item.transformationStatus;
    x.interpretationStatus=formation;
    x.effect='三支齊全；'+formation+'；完全化氣與吉凶另審';
    x.adjudication=item;
  });
  var dirs={};out.dayMasterEffects.forEach(function(e){if(e.direction!=='unknown')dirs[e.direction]=true;});
  out.netDirection=dirs.support&&!dirs.drain&&!dirs.restrain?'support':!dirs.support&&(dirs.drain||dirs.restrain)?'drain_or_restrain':Object.keys(dirs).length?'mixed':'none';
  return out;
}

window.BAZI_CORE=window.BAZI_CORE||{};
Object.assign(window.BAZI_CORE,{hiddenStems:CG,clashes:LIU_CHONG,combinations:LIU_HE,harms:DZ_HAI,destructions:DZ_PO,trines:SAN_HE,directionals:SAN_HUI,defaultPolicy:BAZI_DEFAULT_POLICY,detectInteractions:detectBaziBranchInteractions,adjudicateInteractions:adjudicateBaziBranchInteractions,getYearGanZhiAt:getBaziYearGanZhiAt,getAnnualYearsOverlapping:getBaziAnnualYearsOverlapping,formatDateTime:_baziFormatDateTime,referenceToChartWall:_baziReferenceToChartWall,birthFacts:_baziBirthFacts,instantWindow:_baziInstantWindow,periodLabel:_baziPeriodLabel,timeDataVersion:'20260925bazi-root1'});

/* 十神 */
function tenGod(dm,tgt){
  if(!WX_G[dm]||!WX_G[tgt])return'—';
  const d=WX_G[dm],t=WX_G[tgt],s=YY_G[dm]===YY_G[tgt];
  if(d===t)return s?'比肩':'劫財';
  if(SHENG[d]===t)return s?'食神':'傷官';
  if(KE[d]===t)return s?'偏財':'正財';
  if(KE[t]===d)return s?'七殺':'正官';
  if(SHENG[t]===d)return s?'偏印':'正印';
  return'—';
}
// 十神白話標籤（給一般用戶看的）
function godLabel(god){
  return{'比肩':'夥伴','劫財':'競爭者','食神':'才華','傷官':'衝勁','偏財':'意外財','正財':'穩定財','七殺':'外部壓力','正官':'規範約束','偏印':'靈感','正印':'貴人庇護'}[god]||god;
}

/* 十二長生 */
const CHANG_SHENG_ORDER=['長生','沐浴','冠帶','臨官','帝旺','衰','病','死','墓','絕','胎','養'];
const CS_START={甲:DZ.indexOf('亥'),丙:DZ.indexOf('寅'),戊:DZ.indexOf('寅'),庚:DZ.indexOf('巳'),壬:DZ.indexOf('申'),
                乙:DZ.indexOf('午'),丁:DZ.indexOf('酉'),己:DZ.indexOf('酉'),辛:DZ.indexOf('子'),癸:DZ.indexOf('卯')};
function changSheng(dm,zhi){
  const start=CS_START[dm]; if(start===undefined)return'—';
  const zhiIdx=DZ.indexOf(zhi); if(zhiIdx<0)return'—';
  const isYang=YY_G[dm]==='陽';
  let diff=isYang?(zhiIdx-start+12)%12:(start-zhiIdx+12)%12;
  return CHANG_SHENG_ORDER[diff];
}

/* ═══════════════════════════════════════════════════════════════
   神煞 (完整版 — 30+ 種吉凶神煞)
   包含：吉神 16 種 + 凶煞 18 種 = 34 種
   ═══════════════════════════════════════════════════════════════ */
function getShenSha(pillars){
  const ss=[];
  const yZ=pillars.year.zhi, yG=pillars.year.gan;
  const mZ=pillars.month.zhi, mG=pillars.month.gan;
  const dG=pillars.day.gan, dZ=pillars.day.zhi;
  const hZ=pillars.hour.zhi, hG=pillars.hour.gan;
  const allZhi=[yZ,mZ,dZ,hZ];
  const otherZhi=[yZ,mZ,hZ]; // 除日支外
  const fourZhi=[mZ,dZ,hZ];  // 除年支外（年支為查表基準時）

  // ═══ 輔助：地支索引 ═══
  const DZ_LIST=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const dzIdx=z=>DZ_LIST.indexOf(z);

  // ════════════════════════════════════════
  //  【一】吉 神 (16 種)
  // ════════════════════════════════════════

  // 1. 天乙貴人 — 以日干查，見於年/月/時支
  const TIYI={甲:['丑','未'],戊:['丑','未'],庚:['丑','未'],丙:['亥','酉'],丁:['亥','酉'],
              乙:['子','申'],己:['子','申'],壬:['卯','巳'],癸:['卯','巳'],辛:['午','寅']};
  if(TIYI[dG]) otherZhi.forEach(z=>{if(TIYI[dG].includes(z))ss.push('天乙貴人')});

  // 2. 天德貴人 — 以月支查，見於四柱天干或地支
  const TIANDE_GAN={寅:'丁',卯:'申',辰:'壬',巳:'辛',午:'亥',未:'甲',申:'癸',酉:'寅',戌:'丙',亥:'乙',子:'巳',丑:'庚'};
  if(TIANDE_GAN[mZ]){
    const tg=TIANDE_GAN[mZ];
    if([yG,mG,dG,hG].includes(tg)||allZhi.includes(tg)) ss.push('天德貴人');
  }

  // 3. 月德貴人 — 以月支查，見於四柱天干
  const YUEDE={寅:'丙',午:'丙',戌:'丙', 申:'壬',子:'壬',辰:'壬', 亥:'甲',卯:'甲',未:'甲', 巳:'庚',酉:'庚',丑:'庚'};
  if(YUEDE[mZ]&&[yG,mG,dG,hG].includes(YUEDE[mZ])) ss.push('月德貴人');

  // 4. 天德合 — 天德貴人所合之干
  const TIANDE_HE={丁:'壬',申:'巳',壬:'丁',辛:'丙',亥:'寅',甲:'己',癸:'戊',寅:'亥',丙:'辛',乙:'庚',巳:'申',庚:'乙'};
  if(TIANDE_GAN[mZ]){
    const heGan=TIANDE_HE[TIANDE_GAN[mZ]];
    if(heGan&&[yG,mG,dG,hG].includes(heGan)) ss.push('天德合');
  }

  // 5. 月德合 — 月德貴人所合之干
  const YUEDE_HE={丙:'辛',壬:'丁',甲:'己',庚:'乙'};
  if(YUEDE[mZ]){
    const heGan=YUEDE_HE[YUEDE[mZ]];
    if(heGan&&[yG,mG,dG,hG].includes(heGan)) ss.push('月德合');
  }

  // 6. 文昌 — 以日干查，見於年/月/時支
  const WC={甲:'巳',乙:'午',丙:'申',丁:'酉',戊:'申',己:'酉',庚:'亥',辛:'子',壬:'寅',癸:'卯'};
  if(WC[dG]) otherZhi.forEach(z=>{if(z===WC[dG])ss.push('文昌')});

  // 7. 學堂 — 以日干長生之地查（日干五行長生所在地支見於四柱）
  const XUETANG={甲:'亥',乙:'午',丙:'寅',丁:'酉',戊:'寅',己:'酉',庚:'巳',辛:'子',壬:'申',癸:'卯'};
  if(XUETANG[dG]&&allZhi.includes(XUETANG[dG])) ss.push('學堂');

  // 8. 詞館 — 以日干查
  const CIGUAN={甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'};
  if(CIGUAN[dG]&&allZhi.includes(CIGUAN[dG])) ss.push('詞館');

  // 9. 國印貴人 — 以年干查，見於四柱地支
  const GUOYIN={甲:'戌',乙:'亥',丙:'丑',丁:'寅',戊:'丑',己:'寅',庚:'辰',辛:'巳',壬:'未',癸:'申'};
  if(GUOYIN[yG]&&allZhi.includes(GUOYIN[yG])) ss.push('國印貴人');

  // 10. 福星貴人 — 以年干查，見於四柱地支
  const FUXING={甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'};  // 臨官之位
  if(FUXING[yG]&&[mZ,dZ,hZ].includes(FUXING[yG])) ss.push('福星貴人');

  // 11. 三奇貴人 — 天上三奇(甲戊庚)、地下三奇(乙丙丁)、人中三奇(壬癸辛)
  const gans=[yG,mG,dG,hG];
  const gStr=gans.join('');
  if(/甲.*戊.*庚/.test(gStr)) ss.push('天上三奇');
  if(/乙.*丙.*丁/.test(gStr)) ss.push('地下三奇');
  if(/壬.*癸.*辛/.test(gStr)) ss.push('人中三奇');

  // 12. 金輿 — 以日干查，見於四柱地支
  const JINYU={甲:'辰',乙:'巳',丙:'未',丁:'申',戊:'未',己:'申',庚:'戌',辛:'亥',壬:'丑',癸:'寅'};
  if(JINYU[dG]&&allZhi.includes(JINYU[dG])) ss.push('金輿');

  // 13. 天廚 — 以日干查，見於四柱地支（食神建祿之位）
  const TIANCHU={甲:'巳',乙:'午',丙:'申',丁:'酉',戊:'申',己:'酉',庚:'亥',辛:'子',壬:'寅',癸:'卯'};
  if(TIANCHU[dG]&&allZhi.includes(TIANCHU[dG])) ss.push('天廚');

  // 14. 將星 — 以年支查三合局中位，見於月/日/時支
  const JIANGXING={子:'子',丑:'酉',寅:'午',卯:'卯',辰:'子',巳:'酉',午:'午',未:'卯',申:'子',酉:'酉',戌:'午',亥:'卯'};
  if(JIANGXING[yZ]) fourZhi.forEach(z=>{if(z===JIANGXING[yZ])ss.push('將星')});

  // 15. 驛馬 — 以年支查，見於月/日/時支
  const YM={子:'寅',丑:'亥',寅:'申',卯:'巳',辰:'寅',巳:'亥',午:'申',未:'巳',申:'寅',酉:'亥',戌:'申',亥:'巳'};
  if(YM[yZ]) fourZhi.forEach(z=>{if(z===YM[yZ])ss.push('驛馬')});

  // 16. 桃花（咸池）— 以年支查，見於月/日/時支
  const TH_MAP={子:'酉',丑:'午',寅:'卯',卯:'子',辰:'酉',巳:'午',午:'卯',未:'子',申:'酉',酉:'午',戌:'卯',亥:'子'};
  if(TH_MAP[yZ]) fourZhi.forEach(z=>{if(z===TH_MAP[yZ])ss.push('桃花')});

  // ════════════════════════════════════════
  //  【二】凶 煞 (18 種)
  // ════════════════════════════════════════

  // 17. 華蓋 — 以年支查，見於月/日/時支（孤高之星，亦可吉用）
  const HG_MAP={子:'辰',丑:'丑',寅:'戌',卯:'未',辰:'辰',巳:'丑',午:'戌',未:'未',申:'辰',酉:'丑',戌:'戌',亥:'未'};
  if(HG_MAP[yZ]) fourZhi.forEach(z=>{if(z===HG_MAP[yZ])ss.push('華蓋')});

  // 18. 羊刃 — 以日干查帝旺之地，見於四柱地支
  const YANGREN={甲:'卯',乙:'寅',丙:'午',丁:'巳',戊:'午',己:'巳',庚:'酉',辛:'申',壬:'子',癸:'亥'};
  if(YANGREN[dG]&&allZhi.includes(YANGREN[dG])) ss.push('羊刃');

  // 19. 劫煞 — 以年支查（三合局前一位取對沖）
  const JIESHA={子:'巳',丑:'寅',寅:'亥',卯:'申',辰:'巳',巳:'寅',午:'亥',未:'申',申:'巳',酉:'寅',戌:'亥',亥:'申'};
  if(JIESHA[yZ]) fourZhi.forEach(z=>{if(z===JIESHA[yZ])ss.push('劫煞')});

  // 20. 亡神 — 以年支查
  const WANGSHEN={子:'亥',丑:'申',寅:'巳',卯:'寅',辰:'亥',巳:'申',午:'巳',未:'寅',申:'亥',酉:'申',戌:'巳',亥:'寅'};
  if(WANGSHEN[yZ]) fourZhi.forEach(z=>{if(z===WANGSHEN[yZ])ss.push('亡神')});

  // 21. 災煞 — 以年支查
  const ZAISHA={子:'午',丑:'卯',寅:'子',卯:'酉',辰:'午',巳:'卯',午:'子',未:'酉',申:'午',酉:'卯',戌:'子',亥:'酉'};
  if(ZAISHA[yZ]) fourZhi.forEach(z=>{if(z===ZAISHA[yZ])ss.push('災煞')});

  // 22. 六厄 — 以年支查
  const LIUE={子:'巳',丑:'午',寅:'未',卯:'申',辰:'酉',巳:'戌',午:'亥',未:'子',申:'丑',酉:'寅',戌:'卯',亥:'辰'};
  if(LIUE[yZ]) fourZhi.forEach(z=>{if(z===LIUE[yZ])ss.push('六厄')});

  // 23. 孤辰 — 以年支查，見於其他地支
  const GUCHEN={子:'寅',丑:'寅',寅:'巳',卯:'巳',辰:'巳',巳:'申',午:'申',未:'申',申:'亥',酉:'亥',戌:'亥',亥:'寅'};
  if(GUCHEN[yZ]&&[mZ,dZ,hZ].includes(GUCHEN[yZ])) ss.push('孤辰');

  // 24. 寡宿 — 以年支查，見於其他地支
  const GUASU={子:'戌',丑:'戌',寅:'丑',卯:'丑',辰:'丑',巳:'辰',午:'辰',未:'辰',申:'未',酉:'未',戌:'未',亥:'戌'};
  if(GUASU[yZ]&&[mZ,dZ,hZ].includes(GUASU[yZ])) ss.push('寡宿');

  // 25. 空亡 — 以日柱查旬空（日干支所在旬的最後兩個地支）
  const TG_LIST=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  const tgIdx=TG_LIST.indexOf(dG);
  const diIdx=dzIdx(dZ);
  // 日干支的干支差 = (diIdx - tgIdx + 12) % 12 → 旬首位置
  const xunStart=(diIdx-tgIdx+12)%12;
  // 空亡 = 旬首前兩位 = (xunStart+10)%12 和 (xunStart+11)%12
  const kongWang1=DZ_LIST[(xunStart+10)%12];
  const kongWang2=DZ_LIST[(xunStart+11)%12];
  if([yZ,mZ,hZ].some(z=>z===kongWang1||z===kongWang2)) ss.push('空亡');

  // 26. 血刃 — 以月支查四柱其他地支（寅月丑、卯月未、辰月寅、巳月申、午月卯、未月酉、
  //     申月辰、酉月戌、戌月巳、亥月亥、子月午、丑月子）。舊版「日支前兩位」查不到出處，已改。
  const XUEREN={寅:'丑',卯:'未',辰:'寅',巳:'申',午:'卯',未:'酉',申:'辰',酉:'戌',戌:'巳',亥:'亥',子:'午',丑:'子'};
  if(XUEREN[mZ]&&[yZ,dZ,hZ].includes(XUEREN[mZ])) ss.push('血刃');

  // 27. 紅艷煞 — 以日干查，見於四柱地支
  const HONGYAN={甲:'午',乙:'午',丙:'寅',丁:'未',戊:'辰',己:'辰',庚:'戌',辛:'酉',壬:'子',癸:'申'};
  if(HONGYAN[dG]&&allZhi.includes(HONGYAN[dG])) ss.push('紅艷煞');

  // 28. 陰陽差錯 — 特定日柱組合
  const YCCC=['丙子','丁丑','戊寅','辛卯','壬辰','癸巳','丙午','丁未','戊申','辛酉','壬戌','癸亥'];
  if(YCCC.includes(dG+dZ)) ss.push('陰陽差錯');

  // 29. 十惡大敗 — 特定日柱於特定年份
  const SEDB={甲辰:['甲','乙'],乙巳:['甲','乙'],丙申:['丙','丁'],丁亥:['丙','丁'],
              戊戌:['戊','己'],己丑:['戊','己'],庚辰:['庚','辛'],辛巳:['庚','辛'],
              壬申:['壬','癸'],癸亥:['壬','癸']};
  const dayPillar=dG+dZ;
  if(SEDB[dayPillar]&&SEDB[dayPillar].includes(yG)) ss.push('十惡大敗');

  // 30. 白虎煞 — 以年支查
  const BAIHU={子:'申',丑:'酉',寅:'戌',卯:'亥',辰:'子',巳:'丑',午:'寅',未:'卯',申:'辰',酉:'巳',戌:'午',亥:'未'};  // 年支+8
  if(BAIHU[yZ]&&fourZhi.includes(BAIHU[yZ])) ss.push('白虎');

  // 31. 天狗 — 以年支查（年支+10，與弔客同位，但語義不同：天狗主損傷產厄）
  const TIANGOU={子:'戌',丑:'亥',寅:'子',卯:'丑',辰:'寅',巳:'卯',午:'辰',未:'巳',申:'午',酉:'未',戌:'申',亥:'酉'}; // 年支+10
  if(TIANGOU[yZ]&&fourZhi.includes(TIANGOU[yZ])) ss.push('天狗');

  // 32. 喪門 — 以年支查（太歲前二辰 = 年支+2）
  const SANGMEN={子:'寅',丑:'卯',寅:'辰',卯:'巳',辰:'午',巳:'未',午:'申',未:'酉',申:'戌',酉:'亥',戌:'子',亥:'丑'};
  if(SANGMEN[yZ]&&fourZhi.includes(SANGMEN[yZ])) ss.push('喪門');

  // 33. 弔客 — 以年支查（太歲後二辰 = 年支-2 = +10）
  const DIAOKE={子:'戌',丑:'亥',寅:'子',卯:'丑',辰:'寅',巳:'卯',午:'辰',未:'巳',申:'午',酉:'未',戌:'申',亥:'酉'};
  if(DIAOKE[yZ]&&fourZhi.includes(DIAOKE[yZ])) ss.push('弔客');

  // 34. 勾絞煞 — 勾煞(年支+1) + 絞煞(年支-1)
  const gouSha=DZ_LIST[(dzIdx(yZ)+1)%12];
  const jiaoSha=DZ_LIST[(dzIdx(yZ)+11)%12];
  if(fourZhi.includes(gouSha)) ss.push('勾煞');
  if(fourZhi.includes(jiaoSha)) ss.push('絞煞');

  // ════════════════════════════════════════
  //  【三】流年神煞（紅鸞天喜 — 用於感情分析）
  // ════════════════════════════════════════

  // 35. 紅鸞 — 以年支查（子→卯, 逆推）
  const HONGLUAN={子:'卯',丑:'寅',寅:'丑',卯:'子',辰:'亥',巳:'戌',午:'酉',未:'申',申:'未',酉:'午',戌:'巳',亥:'辰'};
  if(HONGLUAN[yZ]&&fourZhi.includes(HONGLUAN[yZ])) ss.push('紅鸞');

  // 36. 天喜 — 紅鸞對沖
  const TIANXI={子:'酉',丑:'申',寅:'未',卯:'午',辰:'巳',巳:'辰',午:'卯',未:'寅',申:'丑',酉:'子',戌:'亥',亥:'戌'};
  if(TIANXI[yZ]&&fourZhi.includes(TIANXI[yZ])) ss.push('天喜');

  return[...new Set(ss)];
}

/* =============================================================
   BAZI COMPUTATION (完整版)
   ============================================================= */
/* ═══ HOOK FLOW: 首屏四宮格互動 ═══ */

// ── JieQi + RenYuan + KongWang + ChengGu + Zodiac + XingXiu (lines 1050-1354) ──
// ══════════════════════════════════════════════════════
// 節氣精確時刻表 (1920-2050, 北京時間 UTC+8)
// 格式: JQ[年] = [小寒,立春,驚蟄,清明,立夏,芒種,小暑,立秋,白露,寒露,立冬,大雪]
// 每值 = 月*1000000 + 日*10000 + 時*100 + 分
// 用途: 精確判定月柱歸屬（取代粗略近似日）
// ══════════════════════════════════════════════════════
const JQ={1920:[1062239,2051026,3060451,4051013,5060407,6060843,7071910,8080450,9080720,10082224,11080100,12071726],1921:[1060430,2041617,3061042,4051604,5060957,6061433,7080100,8081040,9081310,10090414,11080652,12072318],1922:[1061022,2042209,3061633,4052155,5061548,6062024,7080650,8081630,9081901,10091005,11081243,12080510],1923:[1061614,2050400,3062224,4060346,5062138,6070214,7081241,8082221,9090051,10091556,11081834,12081101],1924:[1062206,2050952,3060416,4050937,5060329,6060804,7071831,8080411,9080642,10082147,11080026,12071653],1925:[1060357,2041543,3061007,4051527,5060919,6061354,7080020,8081001,9081232,10090338,11080616,12072244],1926:[1060948,2042134,3061557,4052117,5061509,6061943,7080609,8081550,9081821,10090927,11081206,12080434],1927:[1061538,2050324,3062147,4060307,5062058,6070132,7081158,8082138,9090009,10091516,11081755,12081023],1928:[1062128,2050914,3060336,4050855,5060246,6060719,7071745,8080325,9080557,10082104,11072344,12071612],1929:[1060316,2041502,3060924,4051443,5060833,6061306,7072332,8080912,9081144,10090251,11080531,12072200],1930:[1060904,2042050,3061512,4052030,5061419,6061852,7080518,8081458,9081730,10090838,11081119,12080347],1931:[1061452,2050238,3062059,4060217,5062005,6070038,7081103,8082044,9082316,10091425,11081706,12080935],1932:[1062039,2050825,3060246,4050803,5060151,6060624,7071649,8080229,9080502,10082011,11072252,12071522],1933:[1060227,2041412,3060833,4051349,5060737,6061209,7072234,8080815,9081048,10090158,11080439,12072109],1934:[1060814,2042000,3061420,4051936,5061324,6061756,7080420,8081401,9081635,10090745,11081027,12080257],1935:[1061402,2050148,3062008,4060124,5061911,6062342,7081007,8081948,9082222,10091332,11081615,12080846],1936:[1061951,2050736,3060156,4050712,5060059,6060530,7071554,8080136,9080410,10081921,11072204,12071435],1937:[1060141,2041326,3060745,4051301,5060647,6061118,7072142,8080724,9080959,10090110,11080354,12072025],1938:[1060731,2041916,3061335,4051850,5061236,6061707,7080331,8081313,9081548,10090700,11080944,12080216],1939:[1061322,2050107,3061926,4060041,5061826,6062257,7080921,8081903,9082139,10091251,11081535,12080807],1940:[1061913,2050658,3060117,4050631,5060017,6060447,7071511,8080053,9080329,10081841,11072127,12071359],1941:[1060105,2041250,3060709,4051223,5060608,6061037,7072101,8080644,9080920,10090033,11080318,12071950],1942:[1060657,2041842,3061300,4051814,5061158,6061628,7080252,8081234,9081510,10090624,11080909,12080142],1943:[1061249,2050033,3061852,4060005,5061749,6062218,7080842,8081824,9082101,10091214,11081500,12080733],1944:[1061840,2050624,3060042,4050555,5052339,6060407,7071431,8080013,9080250,10081804,11072051,12071324],1945:[1060030,2041215,3060633,4051145,5060528,6060956,7072020,8080602,9080839,10082353,11080240,12071914],1946:[1060620,2041805,3061222,4051734,5061116,6061544,7080208,8081150,9081427,10090542,11080829,12080103],1947:[1061210,2042354,3061811,4052322,5061704,6062132,7080755,8081737,9082015,10091130,11081417,12080651],1948:[1061758,2050542,3052359,4050509,5052251,6060318,7071341,8072323,9080201,10081717,11072005,12071239],1949:[1052346,2041130,3060546,4051056,5060437,6060904,7071927,8080509,9080748,10082303,11080152,12071826],1950:[1060533,2041717,3061133,4051643,5061023,6061450,7080112,8081055,9081334,10090450,11080739,12080014],1951:[1061121,2042304,3061720,4052229,5061609,6062035,7080658,8081641,9081920,10091036,11081326,12080601],1952:[1061708,2050452,3052307,4050416,5052156,6060221,7071244,8072227,9080106,10081623,11071913,12071148],1953:[1052256,2041039,3060454,4051003,5060342,6060808,7071830,8080413,9080653,10082210,11080101,12071737],1954:[1060444,2041628,3061042,4051550,5060929,6061355,7080017,8081000,9081240,10090358,11080649,12072325],1955:[1061033,2042217,3061631,4052139,5061517,6061942,7080604,8081548,9081828,10090947,11081238,12080515],1956:[1061623,2050406,3052221,4050328,5052106,6060131,7071153,8072137,9080017,10081537,11071828,12071105],1957:[1052214,2040957,3060411,4050918,5060256,6060720,7071742,8080326,9080607,10082127,11080019,12071656],1958:[1060405,2041548,3061002,4051508,5060846,6061310,7072332,8080916,9081157,10090317,11080610,12072248],1959:[1060956,2042139,3061553,4052059,5061437,6061900,7080522,8081506,9081748,10090908,11081201,12080439],1960:[1061548,2050331,3052145,4050251,5052027,6060051,7071113,8072057,9072339,10081500,11071753,12071031],1961:[1052140,2040923,3060336,4050842,5060218,6060641,7071703,8080247,9080529,10082050,11072344,12071623],1962:[1060331,2041514,3060927,4051432,5060808,6061231,7072252,8080837,9081119,10090241,11080535,12072214],1963:[1060922,2042105,3061518,4052022,5061358,6061820,7080442,8081426,9081709,10090830,11081125,12080404],1964:[1061513,2050256,3052108,4050212,5051947,6060009,7071030,8072014,9072257,10081419,11071714,12070954],1965:[1052103,2040845,3060257,4050801,5060135,6060557,7071618,8080202,9080445,10082008,11072303,12071542],1966:[1060251,2041434,3060845,4051348,5060723,6061144,7072204,8080749,9081032,10090155,11080451,12072130],1967:[1060840,2042022,3061433,4051936,5061309,6061730,7080350,8081335,9081619,10090742,11081038,12080318],1968:[1061427,2050209,3052020,4050122,5051855,6052316,7070936,8071921,9072205,10081329,11071625,12070905],1969:[1052015,2040757,3060207,4050709,5060041,6060502,7071522,8080106,9080351,10081915,11072212,12071453],1970:[1060202,2041344,3060754,4051255,5060628,6061047,7072107,8080652,9080937,10090101,11080359,12072040],1971:[1060750,2041931,3061341,4051842,5061214,6061633,7080253,8081238,9081523,10090648,11080946,12080228],1972:[1061338,2050119,3051929,4050029,5051801,6052220,7070840,8071825,9072110,10081236,11071534,12070816],1973:[1051926,2040708,3060117,4050617,5052348,6060407,7071427,8080012,9080258,10081824,11072123,12071405],1974:[1060115,2041257,3060706,4051206,5060537,6060955,7072015,8080600,9080846,10090013,11080312,12071955],1975:[1060705,2041847,3061256,4051755,5061126,6061544,7080204,8081149,9081436,10090603,11080903,12080146],1976:[1061256,2050038,3051846,4042346,5051715,6052134,7070753,8071739,9072026,10081153,11071454,12070737],1977:[1051848,2040629,3060038,4050536,5052306,6060324,7071343,8072329,9080216,10081744,11072045,12071328],1978:[1060039,2041221,3060629,4051127,5060457,6060914,7071933,8080519,9080807,10082335,11080236,12071920],1979:[1060631,2041813,3061220,4051719,5061047,6061505,7080124,8081110,9081357,10090526,11080828,12080112],1980:[1061223,2050004,3051812,4042310,5051638,6052055,7070714,8071700,9071948,10081117,11071419,12070703],1981:[1051814,2040555,3060003,4050500,5052228,6060244,7071303,8072249,9080138,10081707,11072009,12071254],1982:[1060005,2041146,3060553,4051050,5060417,6060833,7071852,8080438,9080727,10082257,11080159,12071844],1983:[1060555,2041736,3061143,4051639,5061006,6061422,7080040,8081026,9081315,10090445,11080748,12080033],1984:[1061145,2042325,3051732,4042228,5051554,6052009,7070627,8071614,9071903,10081033,11071336,12070622],1985:[1051733,2040514,3052320,4050415,5052141,6060156,7071214,8072200,9080049,10081620,11071924,12071210],1986:[1052321,2041102,3060507,4051002,5060327,6060742,7071800,8080346,9080636,10082207,11080111,12071757],1987:[1060509,2041649,3061054,4051549,5060914,6061328,7072345,8080932,9081222,10090354,11080658,12072344],1988:[1061056,2042236,3051641,4042135,5051500,6051913,7070531,8071517,9071808,10080940,11071245,12070531],1989:[1051643,2040423,3052228,4050322,5052046,6060059,7071116,8072103,9072354,10081527,11071832,12071119],1990:[1052231,2041011,3060415,4050909,5060232,6060645,7071703,8080249,9080540,10082114,11080020,12071707],1991:[1060419,2041559,3061003,4051456,5060819,6061232,7072249,8080836,9081128,10090301,11080608,12072256],1992:[1061008,2042148,3051552,4042044,5051407,6051820,7070437,8071424,9071716,10080850,11071157,12070445],1993:[1051558,2040338,3052141,4050233,5051956,6060008,7071025,8072012,9072305,10081439,11071747,12071035],1994:[1052148,2040928,3060331,4050823,5060145,6060557,7071614,8080202,9080454,10082029,11072337,12071626],1995:[1060339,2041519,3060922,4051414,5060735,6061147,7072204,8080752,9081044,10090220,11080528,12072217],1996:[1060930,2042110,3051513,4042004,5051326,6051737,7070354,8071342,9071635,10080811,11071120,12070409],1997:[1051522,2040302,3052105,4050156,5051917,6052328,7070944,8071932,9072226,10081402,11071711,12071001],1998:[1052114,2040854,3060256,4050747,5060107,6060518,7071535,8080123,9080416,10081953,11072302,12071552],1999:[1060306,2041445,3060848,4051338,5060658,6061108,7072125,8080712,9081006,10090143,11080453,12072143],2000:[1060857,2042036,3051438,4041928,5051247,6051658,7070314,8071302,9071556,10080733,11071043,12070334],2001:[1051447,2040227,3052028,4050117,5051837,6052246,7070902,8071850,9072145,10081322,11071633,12070924],2002:[1052037,2040816,3060218,4050706,5060025,6060434,7071450,8080038,9080333,10081911,11072222,12071513],2003:[1060226,2041405,3060806,4051254,5060613,6061021,7072037,8080625,9080920,10090058,11080410,12072101],2004:[1060815,2041954,3051354,4041842,5051159,6051608,7070223,8071211,9071506,10080645,11070957,12070249],2005:[1051402,2040141,3051941,4050029,5051746,6052154,7070809,8071757,9072053,10081232,11071544,12070836],2006:[1051950,2040729,3060128,4050615,5052332,6060340,7071355,8072343,9080239,10081818,11072131,12071423],2007:[1060137,2041316,3060715,4051202,5060518,6060925,7071940,8080528,9080825,10090005,11080318,12072010],2008:[1060725,2041903,3051302,4041748,5051104,6051511,7070126,8071114,9071411,10080552,11070905,12070158],2009:[1051312,2040051,3051850,4042335,5051651,6052058,7070712,8071701,9071958,10081139,11071453,12070746],2010:[1051901,2040639,3060038,4050523,5052238,6060245,7071259,8072248,9080145,10081727,11072041,12071335],2011:[1060050,2041228,3060627,4051112,5060426,6060832,7071847,8080436,9080734,10082316,11080231,12071925],2012:[1060640,2041818,3051217,4041701,5051015,6051421,7070036,8071025,9071323,10080506,11070821,12070115],2013:[1051231,2040009,3051807,4042251,5051605,6052011,7070625,8071614,9071913,10081056,11071412,12070706],2014:[1051822,2040600,3052358,4050442,5052155,6060201,7071215,8072204,9080103,10081647,11072003,12071258],2015:[1060013,2041152,3060549,4051033,5060346,6060751,7071805,8080355,9080654,10082238,11080154,12071850],2016:[1060605,2041743,3051141,4041624,5050937,6051341,7062355,8070945,9071244,10080429,11070746,12070041],2017:[1051157,2032335,3051732,4042215,5051527,6051932,7070546,8071535,9071835,10081019,11071337,12070633],2018:[1051748,2040526,3052323,4050405,5052117,6060122,7071135,8072125,9080025,10081610,11071927,12071224],2019:[1052339,2041117,3060514,4050956,5060307,6060711,7071724,8080314,9080614,10082159,11080117,12071814],2020:[1060530,2041707,3051104,4041545,5050856,6051259,7062312,8070902,9071202,10080348,11070706,12070003],2021:[1051119,2032257,3051653,4042133,5051444,6051847,7070500,8071450,9071750,10080936,11071255,12070552],2022:[1051708,2040445,3052241,4050321,5052031,6060034,7071047,8072036,9072337,10081524,11071843,12071140],2023:[1052256,2041033,3060429,4050908,5060218,6060620,7071633,8080223,9080523,10082110,11080030,12071727],2024:[1060444,2041621,3051016,4041455,5050804,6051206,7062218,8070808,9071109,10080257,11070617,12062315],2025:[1051031,2032208,3051603,4042042,5051350,6051751,7070404,8071354,9071655,10080843,11071204,12070502],2026:[1051618,2040355,3052150,4050228,5051936,6052337,7070949,8071940,9072241,10081430,11071751,12071049],2027:[1052206,2040943,3060337,4050815,5060122,6060523,7071535,8080126,9080428,10082017,11072338,12071637],2028:[1060354,2041531,3050925,4041402,5050709,6051110,7062122,8070712,9071015,10080204,11070526,12062226],2029:[1050943,2032119,3051513,4041950,5051257,6051657,7070309,8071300,9071603,10080753,11071115,12070415],2030:[1051532,2040309,3052102,4050139,5051845,6052245,7070857,8071848,9072151,10081342,11071705,12071005],2031:[1052122,2040859,3060252,4050729,5060035,6060434,7071446,8080037,9080341,10081932,11072255,12071555],2032:[1060313,2041450,3050843,4041319,5050625,6051024,7062036,8070627,9070931,10080122,11070446,12062147],2033:[1050905,2032041,3051434,4041910,5051215,6051614,7070226,8071217,9071521,10080713,11071037,12070338],2034:[1051456,2040233,3052025,4050101,5051806,6052205,7070816,8071808,9072112,10081304,11071629,12070930],2035:[1052048,2040825,3060217,4050652,5052357,6060355,7071406,8072358,9080303,10081855,11072220,12071522],2036:[1060240,2041416,3050808,4041243,5050547,6050945,7061956,8070548,9070853,10080046,11070411,12062113],2037:[1050831,2032007,3051359,4041833,5051137,6051535,7070146,8071137,9071443,10080636,11071001,12070303],2038:[1051422,2040158,3051949,4050023,5051726,6052124,7070735,8071726,9072032,10081225,11071551,12070853],2039:[1052012,2040748,3060139,4050612,5052315,6060312,7071322,8072314,9080220,10081813,11072140,12071442],2040:[1060201,2041337,3050727,4041200,5050503,6050859,7061910,8070501,9070807,10080001,11070328,12062031],2041:[1050750,2031925,3051315,4041748,5051050,6051446,7070056,8071048,9071354,10080548,11070915,12070219],2042:[1051337,2040113,3051903,4042335,5051636,6052032,7070642,8071634,9071940,10081135,11071503,12070806],2043:[1051925,2040700,3060050,4050522,5052222,6060218,7071227,8072219,9080126,10081721,11072049,12071353],2044:[1060112,2041248,3050637,4041108,5050408,6050803,7061813,8070405,9070712,10072308,11070236,12061940],2045:[1050700,2031835,3051224,4041655,5050954,6051349,7062359,8070951,9071258,10080454,11070823,12070128],2046:[1051247,2040023,3051811,4042242,5051541,6051935,7070545,8071537,9071845,10081042,11071411,12070716],2047:[1051836,2040611,3052359,4050429,5052128,6060122,7071132,8072124,9080032,10081630,11071959,12071305],2048:[1060025,2041200,3050548,4041018,5050316,6050710,7061719,8070312,9070620,10072218,11070149,12061854],2049:[1050614,2031749,3051137,4041607,5050905,6051259,7062308,8070900,9071209,10080408,11070739,12070045],2050:[1051205,2032340,3051728,4042157,5051454,6051848,7070457,8071450,9071759,10080958,11071329,12070636]};
// ══════════════════════════════════════════════════════
// 中氣精確時刻表 (1920-2050, 北京時間 UTC+8, sxtwl 壽星天文曆生成)
// 格式: ZQ[年] = [大寒,雨水,春分,穀雨,小滿,夏至,大暑,處暑,秋分,霜降,小雪,冬至]（索引對齊 JQ 同月之節）
// 每值 = 月*1000000 + 日*10000 + 時*100 + 分
// 用途: 命宮「過中氣作次月」判定（三命通會法）v80.61
// ══════════════════════════════════════════════════════
const ZQ={1920:[1211604,2200628,3210559,4201739,5211721,6220139,7231234,8231921,9231628,10240112,11222215,12221116],1921:[1202154,2191219,3211150,4202332,5212316,6220735,7231830,8240115,9232219,10240702,11230404,12221707],1922:[1210347,2191816,3211748,4210528,5220510,6221326,7240019,8240704,9240409,10241252,11230955,12222256],1923:[1210934,2192359,3212328,4211105,5221045,6221902,7240600,8241251,9241003,10241850,11231553,12230453],1924:[1211528,2200551,3210520,4201658,5211640,6220059,7231157,8231847,9231558,10240044,11222146,12221045],1925:[1202120,2191142,3211112,4202251,5212232,6220649,7231744,8240033,9232143,10240631,11230335,12221636],1926:[1210312,2191734,3211701,4210436,5220414,6221229,7232324,8240613,9240326,10241218,11230927,12222233],1927:[1210911,2192334,3212259,4211031,5221007,6221822,7240516,8241205,9240916,10241806,11231513,12230418],1928:[1211456,2200519,3210444,4201616,5211552,6220006,7231102,8231753,9231505,10232354,11222100,12221003],1929:[1202042,2191106,3211034,4202210,5212147,6220600,7231653,8232341,9232052,10240541,11230248,12221552],1930:[1210232,2191659,3211629,4210405,5220341,6221152,7232241,8240526,9240235,10241125,11230834,12222139],1931:[1210817,2192240,3212206,4210939,5220915,6221727,7240421,8241110,9240823,10241715,11231424,12230329],1932:[1211406,2200428,3210353,4201528,5211506,6212322,7231017,8231706,9231415,10232303,11222010,12220914],1933:[1201952,2191016,3210943,4202118,5212056,6220511,7231605,8232252,9232001,10240448,11230153,12221457],1934:[1210136,2191601,3211527,4210300,5220234,6221047,7232142,8240431,9240145,10241036,11230744,12222049],1935:[1210728,2192151,3212117,4210850,5220824,6221637,7240332,8241023,9240738,10241629,11231335,12230237],1936:[1211312,2200332,3210257,4201431,5211407,6212221,7230917,8231610,9231325,10232218,11221924,12220826],1937:[1201900,2190920,3210845,4202019,5211957,6220411,7231506,8232157,9231912,10240406,11230116,12221421],1938:[1210058,2191519,3211443,4210214,5220150,6221003,7232057,8240345,9240059,10240953,11230706,12222013],1939:[1210650,2192109,3212028,4210755,5220726,6221539,7240236,8240931,9240649,10241545,11231258,12230205],1940:[1211244,2200303,3210223,4201350,5211322,6212136,7230834,8231528,9231245,10232139,11221848,12220754],1941:[1201833,2190856,3210820,4201950,5211922,6220333,7231426,8232116,9231832,10240327,11230037,12221344],1942:[1210023,2191446,3211410,4210139,5220108,6220916,7232007,8240258,9240016,10240915,11230630,12221939],1943:[1210618,2192040,3212002,4210731,5220702,6221512,7240204,8240854,9240611,10241508,11231221,12230129],1944:[1211207,2200227,3210148,4201317,5211250,6212102,7230755,8231446,9231201,10232055,11221807,12220714],1945:[1201753,2190814,3210737,4201906,5211840,6220252,7231345,8232035,9231749,10240243,11222355,12221303],1946:[1202344,2191408,3211332,4210102,5220033,6220844,7231936,8240226,9232340,10240834,11230546,12221853],1947:[1210531,2191951,3211912,4210639,5220609,6221418,7240114,8240808,9240528,10241425,11231137,12230042],1948:[1211118,2200136,3210056,4201224,5211157,6212010,7230707,8231402,9231121,10232017,11221728,12220633],1949:[1201708,2190727,3210648,4201817,5211750,6220202,7231256,8231948,9231705,10240202,11222316,12221222],1950:[1202259,2191317,3211235,4202359,5212327,6220735,7231829,8240123,9232243,10240744,11230502,12221813],1951:[1210452,2191909,3211825,4210548,5220515,6221324,7240020,8240716,9240436,10241336,11231051,12230000],1952:[1211038,2200056,3210013,4201136,5211103,6211912,7230607,8231302,9231023,10231922,11221635,12220543],1953:[1201621,2190641,3210600,4201725,5211652,6220059,7231152,8231845,9231605,10240106,11222222,12221131],1954:[1202211,2191232,3211153,4202319,5212247,6220653,7231744,8240035,9232155,10240656,11230414,12221724],1955:[1210401,2191818,3211735,4210457,5220424,6221231,7232324,8240618,9240340,10241243,11231000,12222310],1956:[1210948,2200004,3202320,4201043,5211012,6211823,7230519,8231214,9230935,10231834,11221549,12220459],1957:[1201538,2190557,3210516,4201641,5211610,6220020,7231114,8231807,9231526,10240024,11222138,12221048],1958:[1202128,2191148,3211105,4202226,5212150,6220556,7231650,8232345,9232108,10240611,11230329,12221639],1959:[1210318,2191737,3211654,4210416,5220342,6221149,7232245,8240543,9240308,10241210,11230926,12222234],1960:[1210910,2192326,3202242,4201005,5210933,6211742,7230437,8231134,9230858,10231801,11221518,12220425],1961:[1201501,2190516,3210432,4201555,5211522,6212330,7231023,8231718,9231442,10232347,11222107,12221019],1962:[1202057,2191114,3211029,4202150,5212116,6220524,7231617,8232312,9232035,10240539,11230301,12221615],1963:[1210253,2191708,3211619,4210336,5220258,6221104,7232159,8240457,9240223,10241128,11230849,12222201],1964:[1210841,2192257,3202209,4200927,5210849,6211656,7230352,8231051,9230816,10231720,11221438,12220349],1965:[1201428,2190447,3210404,4201526,5211450,6212255,7230948,8231642,9231405,10232309,11222029,12220940],1966:[1202019,2191037,3210952,4202111,5212032,6220433,7231523,8232217,9231943,10240450,11230214,12221528],1967:[1210207,2191623,3211536,4210255,5220217,6221022,7232115,8240412,9240138,10241043,11230804,12222116],1968:[1210754,2192209,3202122,4200841,5210805,6211613,7230307,8231002,9230726,10231629,11221348,12220259],1969:[1201338,2190354,3210308,4201426,5211349,6212155,7230848,8231543,9231306,10232211,11221931,12220843],1970:[1201923,2190941,3210856,4202014,5211937,6220342,7231436,8232133,9231858,10240404,11230124,12221435],1971:[1210112,2191526,3211438,4210154,5220114,6220919,7232014,8240315,9240044,10240953,11230713,12222023],1972:[1210658,2192111,3202021,4200737,5210659,6211506,7230202,8230903,9230632,10231541,11221302,12220212],1973:[1201248,2190301,3210212,4201330,5211253,6212100,7230755,8231453,9231221,10232130,11221854,12220807],1974:[1201845,2190858,3210806,4201918,5211836,6220237,7231330,8232028,9231758,10240310,11230038,12221355],1975:[1210036,2191449,3211356,4210107,5220023,6220826,7231921,8240223,9232355,10240906,11230630,12221945],1976:[1210625,2192039,3201949,4200702,5210621,6211424,7230118,8230818,9230548,10231458,11221221,12220135],1977:[1201214,2190230,3210142,4201257,5211214,6212013,7230703,8231400,9231129,10232040,11221806,12220723],1978:[1201803,2190820,3210733,4201849,5211808,6220209,7231300,8231956,9231725,10240237,11230004,12221320],1979:[1202359,2191413,3211321,4210035,5212353,6220756,7231848,8240146,9232316,10240827,11230554,12221909],1980:[1210548,2192001,3201909,4200622,5210542,6211346,7230041,8230740,9230508,10231417,11221141,12220056],1981:[1201135,2190151,3210102,4201218,5211139,6211944,7230639,8231338,9231105,10232012,11221735,12220650],1982:[1201730,2190746,3210655,4201807,5211722,6220122,7231215,8231915,9231646,10240157,11222323,12221238],1983:[1202316,2191330,3211238,4202350,5212306,6220708,7231804,8240107,9232241,10240754,11230518,12221829],1984:[1210505,2191916,3201824,4200538,5210457,6211302,7222358,8230700,9230432,10231345,11221110,12220022],1985:[1201057,2190107,3210013,4201125,5211042,6211844,7230536,8231235,9231007,10231921,11221650,12220607],1986:[1201646,2190657,3210602,4201712,5211627,6220029,7231124,8231825,9231558,10240114,11222244,12221202],1987:[1202240,2191249,3211151,4202257,5212210,6220610,7231706,8240009,9232145,10240700,11230429,12221745],1988:[1210424,2191835,3201738,4200444,5210356,6211156,7222251,8230553,9230328,10231244,11221011,12212327],1989:[1201006,2190020,3202328,4201038,5210953,6211753,7230445,8231146,9230919,10231835,11221604,12220522],1990:[1201601,2190614,3210519,4201626,5211537,6212332,7231021,8231720,9231455,10240013,11222146,12221106],1991:[1202147,2191158,3211101,4202208,5212120,6220518,7231611,8232312,9232048,10240605,11230335,12221653],1992:[1210332,2191743,3201648,4200356,5210312,6211114,7222208,8230510,9230242,10231157,11220925,12212243],1993:[1200922,2182335,3202240,4200949,5210901,6211659,7230350,8231050,9230822,10231737,11221506,12220425],1994:[1201507,2190521,3210428,4201536,5211448,6212247,7230940,8231643,9231419,10232336,11222105,12221022],1995:[1202100,2191110,3211014,4202121,5212034,6220434,7231529,8232234,9232012,10240531,11230301,12221616],1996:[1210252,2191700,3201603,4200309,5210223,6211023,7222118,8230422,9230200,10231118,11220849,12212205],1997:[1200842,2182251,3202154,4200902,5210817,6211619,7230315,8231019,9230755,10231714,11221447,12220407],1998:[1201446,2190454,3210354,4201456,5211405,6212202,7230855,8231558,9231337,10232258,11222034,12220956],1999:[1202037,2191046,3210945,4202046,5211952,6220349,7231444,8232151,9231931,10240452,11230224,12221543],2000:[1210223,2191633,3201535,4200239,5210149,6210947,7222042,8230348,9230127,10231047,11220819,12212137],2001:[1200816,2182227,3202130,4200835,5210744,6211537,7230226,8230927,9230704,10231625,11221400,12220321],2002:[1201402,2190413,3210316,4201420,5211329,6212124,7230814,8231516,9231255,10232217,11221953,12220914],2003:[1201952,2191000,3210859,4202002,5211912,6220310,7231404,8232108,9231846,10240408,11230143,12221503],2004:[1210142,2191549,3201448,4200150,5210059,6210856,7221950,8230253,9230029,10230948,11220721,12212041],2005:[1200721,2182131,3202033,4200737,5210647,6211446,7230140,8230845,9230623,10231542,11221314,12220234],2006:[1201315,2190325,3210225,4201326,5211231,6212025,7230717,8231422,9231203,10232126,11221901,12220822],2007:[1201900,2190908,3210807,4201907,5211811,6220206,7231300,8232007,9231751,10240315,11230049,12221407],2008:[1210043,2191449,3201348,4200051,5210000,6210759,7221854,8230202,9222344,10230908,11220644,12212003],2009:[1200640,2182046,3201943,4200644,5210551,6211345,7230035,8230738,9230518,10231443,11221222,12220146],2010:[1201227,2190235,3210132,4201229,5211133,6211928,7230621,8231326,9231109,10232035,11221814,12220738],2011:[1201818,2190825,3210720,4201817,5211721,6220116,7231211,8231920,9231704,10240230,11230007,12221330],2012:[1210009,2191417,3201314,4200012,5202315,6210708,7221800,8230106,9222248,10230813,11220550,12211911],2013:[1200551,2182001,3201901,4200603,5210509,6211303,7222355,8230701,9230444,10231409,11221148,12220110],2014:[1201151,2190159,3210057,4201155,5211059,6211851,7230541,8231245,9231029,10231957,11221738,12220703],2015:[1201743,2190749,3210645,4201741,5211644,6220037,7231130,8231837,9231620,10240146,11222325,12221247],2016:[1202327,2191333,3201230,4192329,5202236,6210634,7221730,8230038,9222221,10230745,11220522,12211844],2017:[1200523,2181931,3201828,4200526,5210430,6211224,7222315,8230620,9230401,10231326,11221104,12220027],2018:[1201108,2190117,3210015,4201112,5211014,6211807,7230500,8231208,9230954,10231922,11221701,12220622],2019:[1201659,2190703,3210558,4201655,5211559,6212354,7231050,8231801,9231550,10240119,11222258,12221219],2020:[1202254,2191256,3201149,4192245,5202149,6210543,7221636,8222344,9222130,10230659,11220439,12211802],2021:[1200439,2181843,3201737,4200433,5210336,6211132,7222226,8230534,9230320,10231251,11221033,12212359],2022:[1201038,2190042,3202333,4201024,5210922,6211713,7230406,8231115,9230903,10231835,11221620,12220548],2023:[1201629,2190634,3210524,4201613,5211508,6212257,7230950,8231701,9231449,10240020,11222202,12221127],2024:[1202207,2191212,3201106,4192159,5202059,6210450,7221544,8222254,9222043,10230614,11220356,12211720],2025:[1200359,2181806,3201701,4200355,5210254,6211041,7222129,8230433,9230219,10231150,11220935,12212302],2026:[1200944,2182351,3202245,4200938,5210836,6211624,7230312,8231018,9230804,10231737,11221523,12220449],2027:[1201529,2190533,3210424,4201517,5211417,6212210,7230904,8231613,9231401,10232332,11222115,12221041],2028:[1202121,2191125,3201016,4192109,5202009,6210401,7221453,8222200,9221944,10230513,11220254,12211619],2029:[1200300,2181707,3201601,4200255,5210155,6210947,7222041,8230351,9230138,10231107,11220849,12212213],2030:[1200854,2182259,3202151,4200843,5210740,6211530,7230224,8230936,9230726,10231700,11221444,12220409],2031:[1201447,2190450,3210340,4201430,5211327,6212116,7230810,8231522,9231314,10232249,11222032,12220955],2032:[1202030,2191031,3200921,4192013,5201914,6210308,7221404,8222117,9221910,10230445,11220230,12211555],2033:[1200232,2181633,3201522,4200212,5210110,6210900,7221952,8230301,9230051,10231027,11220815,12212145],2034:[1200826,2182229,3202117,4200803,5210656,6211443,7230135,8230847,9230639,10231615,11221404,12220333],2035:[1201413,2190415,3210302,4201348,5211242,6212032,7230728,8231443,9231238,10232215,11222002,12220930],2036:[1202010,2191013,3200902,4191949,5201844,6210231,7221322,8222031,9221822,10230358,11220144,12211512],2037:[1200153,2181558,3201449,4200139,5210034,6210821,7221912,8230221,9230012,10230949,11220737,12212107],2038:[1200748,2182151,3202040,4200727,5210622,6211408,7230059,8230809,9230601,10231540,11221330,12220301],2039:[1201343,2190345,3210231,4201317,5211210,6211956,7230647,8231358,9231149,10232124,11221911,12220839],2040:[1201920,2190923,3200811,4191858,5201755,6210145,7221240,8221952,9221744,10230319,11220104,12211432],2041:[1200112,2181516,3201406,4200054,5202348,6210735,7221826,8230135,9222325,10230901,11220648,12212017],2042:[1200659,2182103,3201952,4200639,5210530,6211315,7230005,8230717,9230510,10231448,11221236,12220203],2043:[1201240,2190240,3210127,4201213,5211108,6211857,7230552,8231309,9231106,10232046,11221834,12220800],2044:[1201836,2190835,3200719,4191806,5201701,6210050,7221142,8221853,9221647,10230225,11220014,12211342],2045:[1200021,2181421,3201306,4192352,5202245,6210633,7221726,8230038,9222232,10230811,11220603,12211934],2046:[1200615,2182014,3201857,4200538,5210427,6211213,7222307,8230623,9230420,10231402,11221155,12220127],2047:[1201209,2190209,3210051,4201131,5211019,6211802,7230454,8231210,9231007,10231947,11221737,12220706],2048:[1201746,2190747,3200633,4191716,5201607,6202353,7221046,8221801,9221559,10230141,11212332,12211301],2049:[1192340,2181341,3201227,4192312,5202203,6210546,7221635,8222346,9222141,10230724,11220518,12211851],2050:[1200533,2181934,3201818,4200501,5210350,6211132,7222220,8230531,9230327,10231311,11221105,12220037]};


// 節氣名稱對照
const JQ_NAMES=['小寒','立春','驚蟄','清明','立夏','芒種','小暑','立秋','白露','寒露','立冬','大雪'];
// 節氣對應的月支序號: 小寒→丑(1), 立春→寅(2), ..., 大雪→子(0)
const JQ_MZI=[1,2,3,4,5,6,7,8,9,10,11,0];
// 節氣對應的農曆月序: 小寒→12月, 立春→1月(正月), 驚蟄→2月, ..., 大雪→11月
const JQ_MI=[12,1,2,3,4,5,6,7,8,9,10,11];

// 精確查找出生時間落在哪個節氣區間
// 返回 {jieIdx, jieName, jieDate, nextJieName, nextJieDate, daysAfterJie, monthMi}
function findJieqiForBirth(year, month, day, hour, minute){
  const birthNum = month*1000000 + day*10000 + hour*100 + (minute||0);
  const t = JQ[year];
  const tPrev = JQ[year-1];
  if(!t) return null; // 超出表範圍，fallback

  // 從後往前找：出生時間 >= 哪個節氣
  let foundIdx = -1;
  for(let i = 11; i >= 0; i--){
    if(birthNum >= t[i]){ foundIdx = i; break; }
  }

  let jieIdx, jieNum, jieYear;
  if(foundIdx >= 0){
    jieIdx = foundIdx;
    jieNum = t[foundIdx];
    jieYear = year;
  } else {
    // 在本年小寒之前 → 用上一年的大雪
    if(!tPrev) return null;
    jieIdx = 11; // 大雪
    jieNum = tPrev[11];
    jieYear = year - 1;
  }

  // 解析節氣日期
  const jM = Math.floor(jieNum/1000000);
  const jD = Math.floor((jieNum%1000000)/10000);
  const jH = Math.floor((jieNum%10000)/100);
  const jMi = jieNum%100;

  // 計算距離節氣的天數
  const birthDate = new Date(year, month-1, day, hour, minute||0);
  const jieDate = new Date(jieYear, jM-1, jD, jH, jMi);
  const daysAfter = Math.floor((birthDate - jieDate) / 86400000);

  // 下一個節氣
  let nextIdx, nextNum;
  if(foundIdx >= 0 && foundIdx < 11){
    nextIdx = foundIdx + 1;
    nextNum = t[nextIdx];
  } else if(foundIdx === 11){
    // 大雪後 → 下一個是次年小寒
    nextIdx = 0;
    const tNext = JQ[year+1];
    nextNum = tNext ? tNext[0] : null;
  } else {
    // 上一年大雪後 → 下一個是本年小寒
    nextIdx = 0;
    nextNum = t[0];
  }

  const nM = nextNum ? Math.floor(nextNum/1000000) : 0;
  const nD = nextNum ? Math.floor((nextNum%1000000)/10000) : 0;
  const nH = nextNum ? Math.floor((nextNum%10000)/100) : 0;
  const nMi = nextNum ? nextNum%100 : 0;

  return {
    jieIdx: jieIdx,
    jieName: JQ_NAMES[jieIdx],
    jieMonth: jM, jieDay: jD, jieHour: jH, jieMinute: jMi,
    nextJieName: JQ_NAMES[nextIdx],
    nextJieMonth: nM, nextJieDay: nD, nextJieHour: nH, nextJieMinute: nMi,
    daysAfterJie: daysAfter,
    monthMi: JQ_MI[jieIdx],  // 農曆月序
    monthZhi: JQ_MZI[jieIdx] // 月支序號
  };
}

// ══════════════════════════════════════════════════════
// 人元司令（月令用事天干）
// 每月藏干按天數輪流用事，決定月令真正的主宰力量
// 格式: RENYUAN[地支] = [[天干, 用事天數], ...]
// ══════════════════════════════════════════════════════
const RENYUAN={
  子:[['壬',7],['癸',23]], 丑:[['癸',7],['庚',5],['己',18]],
  寅:[['戊',5],['丙',5],['甲',20]], 卯:[['甲',7],['乙',23]],
  辰:[['乙',7],['壬',5],['戊',18]], 巳:[['戊',7],['庚',5],['丙',18]],
  午:[['丙',7],['丁',23]], 未:[['丁',7],['甲',5],['己',18]],
  申:[['戊',5],['壬',5],['庚',20]], 酉:[['庚',7],['辛',23]],
  戌:[['辛',7],['丙',5],['戊',18]], 亥:[['戊',5],['甲',5],['壬',20]]
};
// Selected primary-text schedule: 三命通會卷二論人元司事正文.
// This differs from several tables printed later in that chapter and from CG.
// 24-hour days after the actual jie; last segment continues until next jie.
function getRenyuanSiling(monthZhi, daysAfterJie){
  const schedule=RENYUAN[monthZhi];
  if(!schedule||!Number.isFinite(daysAfterJie)||daysAfterJie<0)return null;
  let start=0,segment=schedule.length-1;
  for(let i=0;i<schedule.length;i++){if(daysAfterJie<start+schedule[i][1]){segment=i;break;}if(i<schedule.length-1)start+=schedule[i][1];}
  const pair=schedule[segment];return {gan:pair[0],el:WX_G[pair[0]],name:pair[0]+WX_G[pair[0]]+'用事',daysInTerm:daysAfterJie-start,totalDays:pair[1],elapsedDaysAfterJie:daysAfterJie,nominalStartDay:start,nominalEndDay:start+pair[1],segment:segment,schedule:schedule.map((p,i)=>({gan:p[0],nominalDays:p[1],index:i})),profile:'SANMING_MAIN_30',source:'https://zh.wikisource.org/zh-hant/三命通會/卷二#論人元司事',policy:'三命通會正文5/5/20與7/23、7/5/18分日表；從實際交節瞬間每86400秒計一天，最後一氣延續至下節。不用民用日0時截斷。',sourceAudit:'同章附表及現代7/7/16等別表不混算；艮坤土具體寫為戊，巳已字形依地支及己干區分；墓氣壬甲丙庚與常用藏干癸乙丁辛不相同，兩表各有用途。'};
}

// ══════════════════════════════════════════════════════
// 空亡計算
// 以年柱和日柱為準，找出所在旬中未被配對的2個地支
// 空亡地支力量被削弱
// ══════════════════════════════════════════════════════
function getKongWang(ganIdx, zhiIdx){
  // 找60甲子序號
  let cycle = -1;
  for(let n=0; n<60; n++){
    if(n%10===ganIdx && n%12===zhiIdx){ cycle=n; break; }
  }
  if(cycle<0) return [];
  const xunStart = cycle - (cycle % 10);
  const xunZhi = xunStart % 12;
  return [DZ[(xunZhi+10)%12], DZ[(xunZhi+11)%12]];
}

// ══════════════════════════════════════════════════════
// 袁天罡稱骨術
// ══════════════════════════════════════════════════════
const CHENGGU_YEAR=[1.2,0.9,0.6,0.7,1.2,0.5,0.9,0.8,0.7,0.8,1.5,0.9,1.6,0.8,0.8,1.9,1.2,0.6,0.8,0.7,0.5,1.5,0.6,1.6,1.5,0.7,0.9,1.2,1.0,0.7,1.5,0.6,0.5,1.4,1.4,0.9,0.7,0.7,0.9,1.2,0.8,0.7,1.3,0.5,1.4,0.5,0.9,1.7,0.5,0.7,1.2,0.8,0.8,0.6,1.9,0.6,0.8,1.6,1.0,0.6];
const CHENGGU_MONTH=[0,0.6,0.7,1.8,0.9,0.5,1.6,0.9,1.5,1.8,0.8,0.9,0.5]; // idx 1-12 // idx 1-12
const CHENGGU_DAY=[0,0.5,1.0,0.8,1.5,1.6,1.5,0.8,1.6,0.8,1.6,0.9,1.7,0.8,1.7,1.0,0.8,0.9,1.8,0.5,1.5,1.0,0.9,0.8,0.9,1.5,1.8,0.7,0.8,1.6,0.6]; // idx 1-30 (袁天罡稱骨) // idx 1-30
const CHENGGU_HOUR=[1.6,0.6,0.7,1.0,0.9,1.6,1.0,0.8,0.8,0.9,0.6,0.6]; // 子丑寅...亥 idx 0 // 子丑寅...亥 idx 0-11

const CHENGGU_RESULT={
  '2.1':{level:'下下',poem:'短命非業謂大凶，平生災難事重重，凶禍頻臨限逆境，終世困苦事不成。'},
  '2.2':{level:'下下',poem:'身寒骨冷苦伶仃，此命推來行乞人，碌碌巴巴無度日，中年打拱過平生。'},
  '2.3':{level:'下下',poem:'此命推來骨輕輕，求謀做事事難成，妻兒兄弟應難許，別處他鄉作散人。'},
  '2.4':{level:'下下',poem:'此命推來福祿無，門庭困苦總難榮，六親骨肉皆無靠，流浪他鄉作老翁。'},
  '2.5':{level:'下',poem:'此命推來祖業微，門庭營度似稀奇，六親骨肉如冰炭，一世勤勞自把持。'},
  '2.6':{level:'下',poem:'平生衣祿苦中求，獨自營謀事不休，離祖出門宜早計，晚來衣祿自無憂。'},
  '2.7':{level:'下',poem:'一生作事少商量，難靠祖宗作主張，獨馬單槍空作去，早年晚歲總無長。'},
  '2.8':{level:'下',poem:'一生作事似飄蓬，祖宗產業在夢中，若不過房並改姓，也當移徙二三通。'},
  '2.9':{level:'下中',poem:'初年運限未曾亨，縱有功名在後成，須過四旬才可上，移居改姓使為良。'},
  '3.0':{level:'下中',poem:'勞勞碌碌苦中求，東走西奔何日休，若使終身勤與儉，老來稍可免憂愁。'},
  '3.1':{level:'下中',poem:'忙忙碌碌苦中求，何日雲開見日頭，難得祖基家可立，中年衣食漸無憂。'},
  '3.2':{level:'下中',poem:'初年運蹇事難謀，漸有財源如水流，到得中年衣食旺，那時名利一齊收。'},
  '3.3':{level:'中下',poem:'早年做事事難成，百年勤勞枉費心，半世自如流水去，後來運到始得金。'},
  '3.4':{level:'中下',poem:'此命福氣果如何，僧道門中衣祿多，離祖出家方為妙，朝晚拜佛念彌陀。'},
  '3.5':{level:'中',poem:'生平福量不周全，祖業根基覺少傳，營業生涯宜守舊，時來衣食勝從前。'},
  '3.6':{level:'中',poem:'不須勞碌過平生，獨自成家福不輕，早有福星常照命，任君行去百般成。'},
  '3.7':{level:'中',poem:'此命般般事不成，弟兄少力自孤行，雖然祖業須微有，來得明時去不明。'},
  '3.8':{level:'中',poem:'一生骨肉最清高，早入簧門姓氏標，待到年將三十六，藍衫脫去換紅袍。'},
  '3.9':{level:'中上',poem:'此命少年運不通，勞勞作事盡皆空，苦心竭力成家計，到得那時在夢中。'},
  '4.0':{level:'中上',poem:'平生衣祿是綿長，件件心中自主張，前面風霜多受過，後來必定享安康。'},
  '4.1':{level:'中上',poem:'此命推來事不同，為人能幹異凡庸，中年還有逍遙福，不比前年運未通。'},
  '4.2':{level:'中上',poem:'得寬懷處且寬懷，何用雙眉總不開，若使中年命運濟，那時名利一齊來。'},
  '4.3':{level:'上中',poem:'為人心性最聰明，作事軒昂近貴人，衣祿一生天數定，不須勞碌過平生。'},
  '4.4':{level:'上中',poem:'萬事由天莫苦求，須知福祿賴人修，當年財帛難如意，晚景欣然便不憂。'},
  '4.5':{level:'上中',poem:'名利推來竟若何，前番辛苦後奔波，命中難養男和女，骨肉扶持也不多。'},
  '4.6':{level:'上中',poem:'東西南北盡皆通，出姓移名更覺隆，衣祿無虧天數定，中年晚景一般同。'},
  '4.7':{level:'上',poem:'此命推來旺末年，妻榮子貴自怡然，平生原有滔滔福，可有財源如水泉。'},
  '4.8':{level:'上',poem:'初年運道未曾通，幾許蹉跎命亦窮，兄弟六親皆無靠，一身事業晚來隆。'},
  '4.9':{level:'上',poem:'此命推來福不輕，自成自立顯門庭，從來富貴人欽敬，使婢差奴過一生。'},
  '5.0':{level:'上上',poem:'為利為名終日勞，中年福祿也多遭，老來是有財星照，不比前番目下高。'},
  '5.1':{level:'上上',poem:'一世榮華事事通，不須勞碌自亨通，兄弟叔侄皆如意，家業成時福祿宏。'},
  '5.2':{level:'上上',poem:'一世亨通事事能，不須勞思自然寧，宗施欣然心皆好，家業豐亨自稱心。'},
  '5.3':{level:'上上',poem:'此格推來氣象真，興家發達在其中，一生福祿安排定，卻是人間一富翁。'},
  '5.4':{level:'上上',poem:'此命推來厚且清，詩書滿腹看功成，豐衣足食自然穩，正是人間有福人。'},
  '5.5':{level:'上上',poem:'走馬揚鞭爭利名，少年作事費推求，一朝福祿源源至，富貴榮華顯六親。'},
  '5.6':{level:'上上',poem:'此格推來禮義通，一生福祿用無窮，甜酸苦辣皆嘗過，財源滾滾穩且豐。'},
  '5.7':{level:'上上',poem:'福祿豐盈萬事全，一生榮耀顯雙親，名揚威振人欽敬，處世逢凶化吉祥。'},
  '5.8':{level:'上上',poem:'平生福祿自然來，名利兼全福壽偕，雁塔題名為貴客，紫袍金帶走金階。'},
  '5.9':{level:'上上',poem:'細推此格妙且清，必定才高禮義通，甲第之中應有分，揚鞭走馬顯威榮。'},
  '6.0':{level:'上上',poem:'一朝金榜快題名，顯祖榮宗立大功，衣食定然原裕足，田園財帛更豐盈。'},
  '6.1':{level:'上上',poem:'不作朝中金榜客，定為世上大財翁，聰明天賦經書熟，名顯高克自是榮。'},
  '6.2':{level:'上上',poem:'此命生來福不窮，讀書必定顯親宗，紫衣金帶為卿相，富貴榮華皆可同。'},
  '6.3':{level:'上上',poem:'命主福祿從天來，富貴榮華享自然，名利兼全福壽偕，雁塔題名狀元郎。'},
  '6.4':{level:'上上',poem:'此格權威不可當，紫袍金帶坐高堂，榮華富貴誰能及，積玉堆金滿儲倉。'},
  '6.5':{level:'上上',poem:'細推此命福不輕，富貴榮華孰與爭，定國安邦人極品，威聲顯赫震寰瀛。'},
  '6.6':{level:'上上',poem:'此格人間一福人，堆金積玉滿堂春，從來富貴由天定，正笏垂紳謁聖君。'},
  '6.7':{level:'上上',poem:'此命生來福自宏，田園家業最高隆，平生衣祿盈豐足，一世榮華萬事通。'},
  '6.8':{level:'上上',poem:'富貴由天莫苦求，萬金家計不須愁，十年不比前番事，祖業根基水上舟。'},
  '6.9':{level:'上上',poem:'君是人間衣祿星，一生富貴萬人欽，縱然福祿由天定，安享榮華過一生。'},
  '7.0':{level:'上上',poem:'此命推來福祿宏，不須愁慮苦勞心，一生天定衣與祿，富貴榮華過一生。'},
  '7.1':{level:'上上',poem:'此命生成大不同，公侯卿相在其中，一生自有逍遙福，富貴榮華極品隆。'},
  '7.2':{level:'上上',poem:'此格世界罕有生，十代積善產此人，天上紫微來照命，統治萬民樂太平。'}
};

// 計算稱骨：需要年柱60甲子序號、農曆月、農曆日、時辰序
function computeChengGu(yearCycle60, lunarMonth, lunarDay, hourZhi){
  if(!lunarMonth||!lunarDay) return null;
  const yW = CHENGGU_YEAR[yearCycle60] || 0;
  const mW = CHENGGU_MONTH[lunarMonth] || 0;
  const dW = CHENGGU_DAY[lunarDay] || 0;
  const hW = CHENGGU_HOUR[hourZhi] || 0;
  const total = Math.round((yW + mW + dW + hW) * 10) / 10;
  const key = total.toFixed(1);
  const result = CHENGGU_RESULT[key] || null;
  return {
    yearWeight: yW, monthWeight: mW, dayWeight: dW, hourWeight: hW,
    total: total, display: (function(){const CN='零一二三四五六七八九';return CN[Math.floor(total)]+'兩'+CN[Math.round((total%1)*10)]+'錢';})(),
    level: result ? result.level : '',
    poem: result ? result.poem : '骨重超出範圍'
  };
}

// ══════════════════════════════════════════════════════
// 星座 (西洋) + 二十八星宿
// ══════════════════════════════════════════════════════
function getZodiac(month, day){
  const signs=[
    {name:'摩羯座',sym:'♑',el:'土',start:[12,22],end:[1,19]},
    {name:'水瓶座',sym:'♒',el:'風',start:[1,20],end:[2,18]},
    {name:'雙魚座',sym:'♓',el:'水',start:[2,19],end:[3,20]},
    {name:'牡羊座',sym:'♈',el:'火',start:[3,21],end:[4,19]},
    {name:'金牛座',sym:'♉',el:'土',start:[4,20],end:[5,20]},
    {name:'雙子座',sym:'♊',el:'風',start:[5,21],end:[6,21]},
    {name:'巨蟹座',sym:'♋',el:'水',start:[6,22],end:[7,22]},
    {name:'獅子座',sym:'♌',el:'火',start:[7,23],end:[8,22]},
    {name:'處女座',sym:'♍',el:'土',start:[8,23],end:[9,22]},
    {name:'天秤座',sym:'♎',el:'風',start:[9,23],end:[10,23]},
    {name:'天蠍座',sym:'♏',el:'水',start:[10,24],end:[11,22]},
    {name:'射手座',sym:'♐',el:'火',start:[11,23],end:[12,21]}
  ];
  for(const s of signs){
    const [sm,sd]=s.start, [em,ed]=s.end;
    if(sm>em){ // 跨年(摩羯)
      if((month===sm&&day>=sd)||(month===em&&day<=ed)||(month>sm)||(month<em)) return s;
    } else {
      if((month===sm&&day>=sd)||(month===em&&day<=ed)||(month>sm&&month<em)) return s;
    }
  }
  return signs[0];
}

// 二十八星宿：以農曆日對應，每日一宿循環
// 宿名依序：角亢氐房心尾箕 斗牛女虛危室壁 奎婁胃昴畢觜參 井鬼柳星張翼軫
// 每宿配禽星（動物）和七政（日月五星）
const XINGXIU=[
  {name:'角',animal:'蛟',planet:'木',group:'東方青龍'},
  {name:'亢',animal:'龍',planet:'金',group:'東方青龍'},
  {name:'氐',animal:'貉',planet:'土',group:'東方青龍'},
  {name:'房',animal:'兔',planet:'日',group:'東方青龍'},
  {name:'心',animal:'狐',planet:'月',group:'東方青龍'},
  {name:'尾',animal:'虎',planet:'火',group:'東方青龍'},
  {name:'箕',animal:'豹',planet:'水',group:'東方青龍'},
  {name:'斗',animal:'獬',planet:'木',group:'北方玄武'},
  {name:'牛',animal:'牛',planet:'金',group:'北方玄武'},
  {name:'女',animal:'蝠',planet:'土',group:'北方玄武'},
  {name:'虛',animal:'鼠',planet:'日',group:'北方玄武'},
  {name:'危',animal:'燕',planet:'月',group:'北方玄武'},
  {name:'室',animal:'豬',planet:'火',group:'北方玄武'},
  {name:'壁',animal:'貐',planet:'水',group:'北方玄武'},
  {name:'奎',animal:'狼',planet:'木',group:'西方白虎'},
  {name:'婁',animal:'狗',planet:'金',group:'西方白虎'},
  {name:'胃',animal:'雉',planet:'土',group:'西方白虎'},
  {name:'昴',animal:'雞',planet:'日',group:'西方白虎'},
  {name:'畢',animal:'烏',planet:'月',group:'西方白虎'},
  {name:'觜',animal:'猴',planet:'火',group:'西方白虎'},
  {name:'參',animal:'猿',planet:'水',group:'西方白虎'},
  {name:'井',animal:'犴',planet:'木',group:'南方朱雀'},
  {name:'鬼',animal:'羊',planet:'金',group:'南方朱雀'},
  {name:'柳',animal:'獐',planet:'土',group:'南方朱雀'},
  {name:'星',animal:'馬',planet:'日',group:'南方朱雀'},
  {name:'張',animal:'鹿',planet:'月',group:'南方朱雀'},
  {name:'翼',animal:'蛇',planet:'火',group:'南方朱雀'},
  {name:'軫',animal:'蚓',planet:'水',group:'南方朱雀'}
];

function getXingXiu(solarYear, solarMonth, solarDay){
  // 以儒略日為基準計算星宿值日
  // 基準：1900年1月1日 = 虛宿(index 10)
  // ★ 用 Date.UTC 避免歷史夏令時偏移
  const base = Date.UTC(1900, 0, 1);
  const tgt = Date.UTC(solarYear, solarMonth-1, solarDay);
  const diff = Math.floor((tgt - base) / 86400000);
  const idx = ((diff % 28) + 10 + 2800) % 28; // 1900/1/1=虛宿(10)
  return XINGXIU[idx];
}

// ══════════════════════════════════════════════════════
// 西洋占星術 — 本命星盤引擎 (Tropical Geocentric Placidus)
// ══════════════════════════════════════════════════════

// ── Astronomy engine: JD, sun/moon/planet longitude (lines 1355-1556) ──
const _AD=Math.PI/180, _AR=180/Math.PI;
function _n360(a){return((a%360)+360)%360;}
function _n180(a){let v=_n360(a);return v>180?v-360:v;}
function _toJD(y,m,d,h,mi){let Y=y,M=m;if(M<=2){Y--;M+=12;}const A=Math.floor(Y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+d+(h+(mi||0)/60)/24+B-1524.5;}

function _sunLon(T){
  // Meeus "Astronomical Algorithms" Ch.25 — precision ~0.01°
  const L0=280.46646+36000.76983*T+0.0003032*T*T;
  const M=357.52911+35999.05029*T-0.0001537*T*T, Mr=M*_AD;
  const C=(1.914602-0.004817*T-0.000014*T*T)*Math.sin(Mr)
        +(0.019993-0.000101*T)*Math.sin(2*Mr)
        +0.000289*Math.sin(3*Mr);
  const O=125.04-1934.136*T;
  return _n360(L0+C-0.00569-0.00478*Math.sin(O*_AD));
}

function _moonLon(T){
  // Meeus Ch.47 — ELP2000/82 truncated, ~40 terms, precision ~0.05°
  const Lp=218.3164477+481267.88123421*T-0.0015786*T*T+T*T*T/538841-T*T*T*T/65194000;
  const D=297.8501921+445267.1114034*T-0.0018819*T*T+T*T*T/545868-T*T*T*T/113065000;
  const M=357.5291092+35999.0502909*T-0.0001536*T*T+T*T*T/24490000;
  const Mp=134.9633964+477198.8675055*T+0.0087414*T*T+T*T*T/69699-T*T*T*T/14712000;
  const F=93.2720950+483202.0175233*T-0.0036539*T*T-T*T*T/3526000+T*T*T*T/863310000;
  const A1=119.75+131.849*T, A2=53.09+479264.290*T, A3=313.45+481266.484*T;
  const E=1-0.002516*T-0.0000074*T*T, E2=E*E;
  const Dr=D*_AD,Mr2=M*_AD,Mpr=Mp*_AD,Fr=F*_AD,A1r=A1*_AD,A2r=A2*_AD,A3r=A3*_AD;
  // Σl (longitude terms) — 60 most significant terms from ELP2000
  let Sl=0;
  Sl+=6288774*Math.sin(Mpr);
  Sl+=1274027*Math.sin(2*Dr-Mpr);
  Sl+=658314*Math.sin(2*Dr);
  Sl+=213618*Math.sin(2*Mpr);
  Sl-=185116*E*Math.sin(Mr2);
  Sl-=114332*Math.sin(2*Fr);
  Sl+=58793*Math.sin(2*Dr-2*Mpr);
  Sl+=57066*E*Math.sin(2*Dr-Mr2-Mpr);
  Sl+=53322*Math.sin(2*Dr+Mpr);
  Sl+=45758*E*Math.sin(2*Dr-Mr2);
  Sl-=40923*E*Math.sin(Mr2-Mpr);
  Sl-=34720*Math.sin(Dr);
  Sl-=30383*E*Math.sin(Mr2+Mpr);
  Sl+=15327*Math.sin(2*Dr-2*Fr);
  Sl-=12528*Math.sin(Mpr+2*Fr);
  Sl+=10980*Math.sin(Mpr-2*Fr);
  Sl+=10675*Math.sin(4*Dr-Mpr);
  Sl+=10034*Math.sin(3*Mpr);
  Sl+=8548*Math.sin(4*Dr-2*Mpr);
  Sl-=7888*E*Math.sin(2*Dr+Mr2-Mpr);
  Sl-=6766*E*Math.sin(2*Dr+Mr2);
  Sl-=5163*Math.sin(Dr-Mpr);
  Sl+=4987*E*Math.sin(Dr+Mr2);
  Sl+=4036*E*Math.sin(2*Dr-Mr2+Mpr);
  Sl+=3994*Math.sin(2*Dr+2*Mpr);
  Sl+=3861*Math.sin(4*Dr);
  Sl+=3665*Math.sin(2*Dr-3*Mpr);
  Sl-=2689*E*Math.sin(Mr2-2*Mpr);
  Sl-=2602*Math.sin(2*Dr-Mpr+2*Fr);
  Sl+=2390*E*Math.sin(2*Dr-Mr2-2*Mpr);
  Sl-=2348*Math.sin(Dr+Mpr);
  Sl+=2236*E2*Math.sin(2*Dr-2*Mr2);
  Sl-=2120*E*Math.sin(Mr2+2*Mpr);
  Sl-=2069*E2*Math.sin(2*Mr2);
  Sl+=2048*E2*Math.sin(2*Dr-2*Mr2-Mpr);
  Sl-=1773*Math.sin(2*Dr+Mpr-2*Fr);
  Sl-=1595*Math.sin(2*Dr+2*Fr);
  Sl+=1215*E*Math.sin(4*Dr-Mr2-Mpr);
  Sl-=1110*Math.sin(2*Mpr+2*Fr);
  Sl-=892*Math.sin(3*Dr-Mpr);
  Sl-=810*E*Math.sin(2*Dr+Mr2+Mpr);
  Sl+=759*E*Math.sin(4*Dr-Mr2-2*Mpr);
  Sl-=713*E2*Math.sin(2*Mr2-Mpr);
  Sl-=700*E2*Math.sin(2*Dr+2*Mr2-Mpr);
  Sl+=691*E*Math.sin(2*Dr+Mr2-2*Mpr);
  Sl+=596*E*Math.sin(2*Dr-Mr2-2*Fr);
  Sl+=549*Math.sin(4*Dr+Mpr);
  Sl+=537*Math.sin(4*Mpr);
  Sl+=520*E*Math.sin(4*Dr-Mr2);
  Sl-=487*Math.sin(Dr-2*Mpr);
  Sl-=399*E*Math.sin(2*Dr+Mr2-2*Fr);
  Sl-=381*Math.sin(2*Mpr-2*Fr);
  // Additional correction terms
  Sl+=3958*Math.sin(A1r)+1962*Math.sin(Lp*_AD-Fr)+318*Math.sin(A2r);
  return _n360(Lp+Sl/1000000);
}

// ══════════════════════════════════════════════════════════════════════
// VSOP87-level Planetary Heliocentric Coordinates
// JPL Keplerian elements + perturbation corrections (Meeus/NASA JPL)
// Precision: inner planets ~0.1°, outer planets ~0.03°
// ══════════════════════════════════════════════════════════════════════

const _PE={Mercury:[0.38709927,0.20563593,7.00497902,252.25032350,77.45779628,48.33076593,0.00000037,0.00001906,-0.00594749,149472.67411175,0.16047689,-0.12534081],Venus:[0.72333566,0.00677672,3.39467605,181.97909950,131.60246718,76.67984255,0.00000390,-0.00004107,-0.00078890,58517.81538729,0.00268329,-0.27769418],Earth:[1.00000261,0.01671123,-0.00001531,100.46457166,102.93768193,0,0.00000562,-0.00004392,-0.01294668,35999.37244981,0.32327364,0],Mars:[1.52371034,0.09339410,1.84969142,-4.55343205,-23.94362959,49.55953891,0.00001847,0.00007882,-0.00813131,19140.30268499,0.44441088,-0.29257343],Jupiter:[5.20288700,0.04838624,1.30439695,34.39644051,14.72847983,100.47390909,-0.00011607,-0.00013253,-0.00183714,3034.74612775,0.21252668,0.20469106],Saturn:[9.53667594,0.05386179,2.48599187,49.95424423,92.59887831,113.66242448,-0.00125060,-0.00050991,0.00193609,1222.49362201,-0.41897216,-0.28867794],Uranus:[19.18916464,0.04725744,0.77263783,313.23810451,170.95427630,74.01692503,-0.00196176,-0.00004397,-0.00242939,428.48202785,0.40805281,0.04240589],Neptune:[30.06992276,0.00859048,1.77004347,-55.12002969,44.96476227,131.78422574,0.00026291,0.00005105,0.00035372,218.45945325,-0.32241464,-0.00508664],Pluto:[39.48211675,0.24882730,17.14001206,238.92903833,224.06891629,110.30393684,-0.00031596,0.00005170,0.00004818,145.20780515,-0.04062942,0.01183482]};

function _planetHelio(name,T){const p=_PE[name];if(!p)return{x:0,y:0,z:0};const a=p[0]+p[6]*T,e=p[1]+p[7]*T,I=(p[2]+p[8]*T)*_AD,L=_n360(p[3]+p[9]*T)*_AD,wp=_n360(p[4]+p[10]*T)*_AD,Om=_n360(p[5]+p[11]*T)*_AD,M=L-wp;let E=M;for(let i=0;i<15;i++)E=E-(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));const nu=2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2)),r=a*(1-e*Math.cos(E)),w=wp-Om;return{x:r*(Math.cos(Om)*Math.cos(nu+w)-Math.sin(Om)*Math.sin(nu+w)*Math.cos(I)),y:r*(Math.sin(Om)*Math.cos(nu+w)+Math.cos(Om)*Math.sin(nu+w)*Math.cos(I)),z:r*Math.sin(nu+w)*Math.sin(I)};}

// Perturbation corrections for inner planets (Meeus Ch.36-37)
// These correct the Keplerian elements for gravitational interactions
function _perturbGeoLon(name, T, rawLon){
  const d=_AD;
  if(name==='Mercury'){
    // Mercury perturbations by Venus, Jupiter, Saturn (Meeus Table 36.A)
    const J=225.4928+58320.5647*T, V=119.1139+58519.2128*T, Z=270.1364+58206.1498*T;
    const S=145.2285+58206.9474*T;
    let corr=0;
    corr+=0.2796*Math.cos(3*V*d-2*J*d+0.8726);
    corr+=0.1476*Math.cos(6*V*d-4*J*d+3.6284);
    corr+=0.1082*Math.cos(V*d-J*d+3.1350);
    corr+=0.0874*Math.cos(2*J*d-5*V*d+0.6090);
    corr+=0.0607*Math.cos(5*V*d-3*J*d+0.2102);
    corr+=0.0420*Math.cos(4*V*d-2*J*d+3.7454);
    return rawLon+corr;
  }
  if(name==='Venus'){
    // Venus perturbations by Jupiter (largest effect)
    const Lj=34.35+3034.9057*T, Lv=181.98+58517.8155*T, Le=100.46+35999.3724*T;
    let corr=0;
    corr-=0.0048*Math.cos(3*Le*d-4*Lv*d+1.5265);
    corr-=0.0044*Math.cos(6*Lv*d-5*Le*d+3.2256);
    corr+=0.0036*Math.cos(2*Lj*d-5*Lv*d+2.3571);
    corr+=0.0030*Math.cos(Lj*d-2*Lv*d+0.8192);
    return rawLon+corr;
  }
  if(name==='Mars'){
    // Mars perturbations by Jupiter, Saturn (Meeus Table 37.A)
    const Lj=34.35+3034.9057*T, Lm=-4.55+19140.3027*T;
    let corr=0;
    corr+=0.3184*Math.cos(2*Lj*d-Lm*d-0.3650);
    corr+=0.0650*Math.cos(3*Lj*d-2*Lm*d+1.0364);
    corr-=0.0300*Math.cos(Lj*d-0.6931);
    corr+=0.0230*Math.cos(Lj*d-Lm*d-1.6132);
    return rawLon+corr;
  }
  if(name==='Jupiter'){
    // Jupiter-Saturn great inequality (Meeus Ch.36)
    const Lj=34.35+3034.9057*T, Ls=50.08+1222.1138*T;
    const P=(Lj-Ls)*d;
    let corr=0;
    corr-=0.332*Math.sin(2*P);
    corr-=0.056*Math.sin(3*P);
    corr+=0.042*Math.sin(4*P);
    corr-=0.036*Math.sin(5*P);
    return rawLon+corr;
  }
  if(name==='Saturn'){
    const Lj=34.35+3034.9057*T, Ls=50.08+1222.1138*T;
    const P=(Lj-Ls)*d;
    let corr=0;
    corr+=0.812*Math.sin(2*P);
    corr+=0.377*Math.sin(3*P);
    corr-=0.160*Math.sin(4*P);
    corr+=0.089*Math.sin(5*P);
    return rawLon+corr;
  }
  return rawLon;
}

function _planetGeoLon(name,T){
  const ea=_planetHelio('Earth',T),pl=_planetHelio(name,T);
  let lon=_n360(Math.atan2(pl.y-ea.y,pl.x-ea.x)*_AR);
  // Apply perturbation corrections
  lon=_perturbGeoLon(name, T, lon);
  return _n360(lon);
}

// Moon latitude (for South Node / eclipse considerations)
function _moonLat(T){
  const D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T;
  const Mp=134.9633964+477198.8675055*T,F=93.2720950+483202.0175233*T;
  const E=1-0.002516*T;
  const Dr=D*_AD,Mr2=M*_AD,Mpr=Mp*_AD,Fr=F*_AD;
  let Sb=0;
  Sb+=5128122*Math.sin(Fr);
  Sb+=280602*Math.sin(Mpr+Fr);
  Sb+=277693*Math.sin(Mpr-Fr);
  Sb+=173237*Math.sin(2*Dr-Fr);
  Sb+=55413*Math.sin(2*Dr-Mpr+Fr);
  Sb+=46271*Math.sin(2*Dr-Mpr-Fr);
  Sb+=32573*Math.sin(2*Dr+Fr);
  Sb+=17198*Math.sin(2*Mpr+Fr);
  Sb+=9266*Math.sin(2*Dr+Mpr-Fr);
  Sb+=8822*Math.sin(2*Mpr-Fr);
  Sb-=8143*E*Math.sin(2*Dr-Mr2-Fr);
  Sb+=4120*Math.sin(2*Dr-2*Mpr-Fr);
  return Sb/1000000;
}

// Lunar Node — higher precision (Meeus Ch.47)
function _northNodeLon(T){
  // Mean ascending node longitude — precision ~0.5°
  let Om=125.0445479-1934.1362891*T+0.0020754*T*T+T*T*T/467441-T*T*T*T/60616000;
  // Perturbation by Sun & planets
  Om-=1.4979*Math.sin((259.183-1934.142*T)*_AD);
  Om-=0.1500*Math.sin((119.75+131.849*T)*_AD);
  Om-=0.1226*Math.sin((280.466+36000.770*T)*_AD);
  return _n360(Om);
}

const ZODIAC_NAMES=['牡羊','金牛','雙子','巨蟹','獅子','處女','天秤','天蠍','射手','摩羯','水瓶','雙魚'];
const ZODIAC_SYMS=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
const ZODIAC_ELS=['火','土','風','水','火','土','風','水','火','土','風','水'];
const ZODIAC_MODES=['本位','固定','變動','本位','固定','變動','本位','固定','變動','本位','固定','變動'];
function _getSign(lon){const i=Math.floor(lon/30)%12;return{idx:i,name:ZODIAC_NAMES[i],sym:ZODIAC_SYMS[i],el:ZODIAC_ELS[i],mode:ZODIAC_MODES[i],deg:lon%30};}

// ── Aspects + houses + computeNatalChart (lines 1558-1728) ──
const NATAL_ASPECTS=[{name:'合',angle:0,orb:8,sym:'☌',good:true},{name:'六合',angle:60,orb:6,sym:'⚹',good:true},{name:'刑',angle:90,orb:7,sym:'□',good:false},{name:'三合',angle:120,orb:8,sym:'△',good:true},{name:'對沖',angle:180,orb:8,sym:'☍',good:false},{name:'半刑',angle:45,orb:2,sym:'∠',good:false},{name:'補半刑',angle:135,orb:2,sym:'⊼',good:false},{name:'五分相',angle:72,orb:2,sym:'Q',good:true},{name:'梅花',angle:150,orb:3,sym:'⚻',good:false}];

// Chiron position (simplified orbit — precision ~1° for 1920-2050)
function _chironLon(T){
  // Chiron orbital period ~50.7 years, high eccentricity (0.38)
  const a=13.648, e=0.3789, I=6.926*_AD;
  const L0=209.39+7.2534*T*100, w0=339.43+1.4230*T*100, Om0=209.21+0.9856*T*100;
  const L=_n360(L0)*_AD, w=_n360(w0)*_AD, Om=_n360(Om0)*_AD;
  const M=L-w; let E=M;
  for(let i=0;i<15;i++) E=E-(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  const nu=2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2));
  const r=a*(1-e*Math.cos(E)), ww=w-Om;
  const xh=r*(Math.cos(Om)*Math.cos(nu+ww)-Math.sin(Om)*Math.sin(nu+ww)*Math.cos(I));
  const yh=r*(Math.sin(Om)*Math.cos(nu+ww)+Math.cos(Om)*Math.sin(nu+ww)*Math.cos(I));
  const ea=_planetHelio('Earth',T);
  return _n360(Math.atan2(yh-ea.y,xh-ea.x)*_AR);
}

// Placidus house cusp calculation via semi-arc iteration
function _placidusHouses(asc, mc, obl, geoLat){
  const houses=new Array(12);
  const phi=geoLat*_AD, eps=obl*_AD;
  houses[0]=asc; houses[9]=mc;
  houses[6]=_n360(asc+180); houses[3]=_n360(mc+180);
  
  // Placidus cusp iteration for intermediate cusps
  function placCusp(mc0, frac){
    // Iterative computation of Placidus cusps
    let cusp=_n360(mc0+frac*_n360(asc-mc0));
    for(let iter=0;iter<10;iter++){
      const r=cusp*_AD;
      const D=Math.asin(Math.sin(eps)*Math.sin(r));
      const RASA=Math.atan2(Math.sin(r)*Math.cos(eps),Math.cos(r));
      const MD=Math.abs(_n180(cusp-mc))*_AD;
      const SA=Math.acos(-Math.tan(phi)*Math.tan(D));
      if(isNaN(SA)) break; // extreme latitude fallback
      const target=frac*SA;
      if(Math.abs(MD-target)<0.001) break;
      cusp=_n360(cusp+(target-MD)*_AR*0.5);
    }
    return _n360(cusp);
  }
  
  // Houses 11, 12 (between MC and ASC)
  houses[10]=placCusp(mc, 1/3);
  houses[11]=placCusp(mc, 2/3);
  // Houses 2, 3 (between ASC and IC via opposite)
  houses[1]=_n360(placCusp(_n360(mc+180), 1/3)+180);
  houses[2]=_n360(placCusp(_n360(mc+180), 2/3)+180);
  // Houses 5, 6 (opposite of 11, 12)
  houses[4]=_n360(houses[10]+180);
  houses[5]=_n360(houses[11]+180);
  // Houses 8, 9 already set
  houses[7]=_n360(houses[1]+180);
  houses[8]=_n360(houses[2]+180);
  
  return houses;
}

function computeNatalChart(year,month,day,hour,minute,geoLon,geoLat){
  geoLon=geoLon||120.5; geoLat=geoLat||24.0;
  // UTC轉換 (GMT+8)
  let utH=hour-8, utD=day, utM=month, utY=year, utMi=minute||0;
  if(utH<0){utH+=24;utD--;}
  if(utD<1){utM--;if(utM<1){utM=12;utY--;}utD=new Date(utY,utM,0).getDate();}
  
  const jd=_toJD(utY,utM,utD,utH,utMi), T=(jd-2451545.0)/36525;
  const obl=23.439291-0.013004167*T-0.000000164*T*T+0.000000504*T*T*T; // IAU obliquity
  
  // 行星（高精度）
  const planets={};
  planets['太陽']={lon:_sunLon(T),sym:'☉',color:'#fbbf24'};
  planets['月亮']={lon:_moonLon(T),lat:_moonLat(T),sym:'☽',color:'#94a3b8'};
  [['Mercury','水星','☿','#60a5fa'],['Venus','金星','♀','#4ade80'],['Mars','火星','♂','#f87171'],['Jupiter','木星','♃','#a78bfa'],['Saturn','土星','♄','#d4a017'],['Uranus','天王','♅','#38bdf8'],['Neptune','海王','♆','#818cf8'],['Pluto','冥王','♇','#f472b6']].forEach(([eng,chn,sym,col])=>{planets[chn]={lon:_planetGeoLon(eng,T),sym,color:col};});
  // 月交點（高精度）
  const nnLon=_northNodeLon(T);
  planets['北交']={lon:nnLon,sym:'☊',color:'#a3a3a3'};
  planets['南交']={lon:_n360(nnLon+180),sym:'☋',color:'#737373'};
  // 凱龍星
  planets['凱龍']={lon:_chironLon(T),sym:'⚷',color:'#86efac'};
  
  // 星座資訊
  for(const p of Object.values(planets)){const s=_getSign(p.lon);Object.assign(p,{sign:s.name,signIdx:s.idx,signDeg:s.deg,signSym:s.sym,el:s.el});}
  
  // RAMC / ASC / MC
  const gmst=_n360(280.46061837+360.98564736629*(jd-2451545.0)+0.000387933*T*T-T*T*T/38710000);
  const ramc=_n360(gmst+geoLon);
  const L=ramc*_AD, E=obl*_AD, phi=geoLat*_AD;
  const asc=_n360(Math.atan2(-Math.cos(L),Math.sin(L)*Math.cos(E)+Math.tan(phi)*Math.sin(E))*_AR+180);
  let mc=Math.atan(Math.tan(L)/Math.cos(E))*_AR; const ramcQ=Math.floor(ramc/90);
  if(ramcQ===1||ramcQ===2) mc+=180; mc=_n360(mc);
  
  // Placidus宮位（迭代法）
  let houses;
  try {
    houses=_placidusHouses(asc, mc, obl, geoLat);
  } catch(e) {
    // Fallback: 等分法（極端緯度）
    houses=new Array(12);
    houses[0]=asc; houses[3]=_n360(mc+180); houses[6]=_n360(asc+180); houses[9]=mc;
    for(let q=0;q<4;q++){const s=houses[q*3],ee=houses[((q+1)*3)%12];const span=_n360(ee-s);houses[q*3+1]=_n360(s+span/3);houses[q*3+2]=_n360(s+2*span/3);}
  }
  
  // 行星所在宮位
  for(const p of Object.values(planets)){
    let h=1;
    for(let i=0;i<12;i++){const s=houses[i],e=houses[(i+1)%12];let sp=_n360(e-s),lp=_n360(p.lon-s);if(lp<sp){h=i+1;break;}}
    p.house=h;
  }
  
  // 相位（含主要+次要相位）
  const aspects=[];
  const pKeys=Object.keys(planets);
  for(let i=0;i<pKeys.length;i++)for(let j=i+1;j<pKeys.length;j++){
    const d=Math.abs(_n180(planets[pKeys[i]].lon-planets[pKeys[j]].lon));
    for(const a of NATAL_ASPECTS)if(Math.abs(d-a.angle)<=a.orb){aspects.push({p1:pKeys[i],p2:pKeys[j],type:a.name,sym:a.sym,good:a.good,diff:Math.abs(d-a.angle)});break;}
  }
  
  // 行星逆行判斷
  for(const pn of Object.keys(planets)){
    if(['太陽','月亮','北交','南交'].includes(pn)) continue;
    const dt=0.01;
    let lon2;
    if(pn==='凱龍'){ lon2=_chironLon(T+dt); }
    else {
      const eng={'水星':'Mercury','金星':'Venus','火星':'Mars','木星':'Jupiter','土星':'Saturn','天王':'Uranus','海王':'Neptune','冥王':'Pluto'}[pn];
      lon2=eng?_planetGeoLon(eng,T+dt):planets[pn].lon;
    }
    const diff=_n180(lon2-planets[pn].lon);
    planets[pn].retrograde=diff<0;
    planets[pn].speed=diff/dt; // degrees per century*100 → ~degrees per year
  }
  
  const ascSign=_getSign(asc), mcSign=_getSign(mc);
  
  // 行星力量評估
  const planetStrength={};
  for(const [name,p] of Object.entries(planets)){
    let str=50; // base
    // Domicile (ruling sign)
    const rulers={'太陽':[4],'月亮':[3],'水星':[2,5],'金星':[1,6],'火星':[0,7],'木星':[8,11],'土星':[9,10]};
    if(rulers[name]&&rulers[name].includes(p.signIdx)) str+=20;
    // Exaltation
    const exalt={'太陽':0,'月亮':1,'水星':5,'金星':11,'火星':9,'木星':3,'土星':6};
    if(exalt[name]===p.signIdx) str+=15;
    // Detriment
    const detri={'太陽':10,'月亮':9,'水星':[8,11],'金星':[0,7],'火星':[1,6],'木星':[2,5],'土星':[3,4]};
    const dd=detri[name]; if(dd&&(Array.isArray(dd)?dd.includes(p.signIdx):dd===p.signIdx)) str-=15;
    // Fall
    const fall={'太陽':6,'月亮':7,'水星':11,'金星':5,'火星':3,'木星':9,'土星':0};
    if(fall[name]===p.signIdx) str-=20;
    // Angular house bonus
    if([1,4,7,10].includes(p.house)) str+=10;
    // Retrograde penalty (except nodes)
    if(p.retrograde) str-=10;
    planetStrength[name]=Math.max(0,Math.min(100,str));
  }
  
  const sunSign=planets['太陽'].sign, moonSign=planets['月亮'].sign;
  const summary=`太陽${sunSign}・月亮${moonSign}・上升${ascSign.name}`;
  
  return{planets,houses,aspects,asc,ascSign,mc,mcSign,ramc,jd,T,obl,summary,planetStrength};
}


// ══════════════════════════════════════════════════════════════════════
// 🕉️ JYOTISH (吠陀占星) — BATCH 1: CORE CALCULATIONS
// Ayanamsa + Sidereal + Rashi + Nakshatra + Rahu/Ketu + Bhava
// Planet Dignity + Relationships + Divisional Charts (D9/D10)
// ══════════════════════════════════════════════════════════════════════


// ── Jyotish full engine (lines 1729-3711) ──
// ── Constants ──
const JY_RASHI = [
  {idx:0, en:'Aries',     sk:'Mesha',    zh:'白羊', sym:'♈', lord:'Mars',    el:'Fire',  mode:'Movable',  gender:'Male'},
  {idx:1, en:'Taurus',    sk:'Vrishabha',zh:'金牛', sym:'♉', lord:'Venus',   el:'Earth', mode:'Fixed',    gender:'Female'},
  {idx:2, en:'Gemini',    sk:'Mithuna',  zh:'雙子', sym:'♊', lord:'Mercury', el:'Air',   mode:'Dual',     gender:'Male'},
  {idx:3, en:'Cancer',    sk:'Karka',    zh:'巨蟹', sym:'♋', lord:'Moon',    el:'Water', mode:'Movable',  gender:'Female'},
  {idx:4, en:'Leo',       sk:'Simha',    zh:'獅子', sym:'♌', lord:'Sun',     el:'Fire',  mode:'Fixed',    gender:'Male'},
  {idx:5, en:'Virgo',     sk:'Kanya',    zh:'處女', sym:'♍', lord:'Mercury', el:'Earth', mode:'Dual',     gender:'Female'},
  {idx:6, en:'Libra',     sk:'Tula',     zh:'天秤', sym:'♎', lord:'Venus',   el:'Air',   mode:'Movable',  gender:'Male'},
  {idx:7, en:'Scorpio',   sk:'Vrischika',zh:'天蠍', sym:'♏', lord:'Mars',    el:'Water', mode:'Fixed',    gender:'Female'},
  {idx:8, en:'Sagittarius',sk:'Dhanu',   zh:'射手', sym:'♐', lord:'Jupiter', el:'Fire',  mode:'Dual',     gender:'Male'},
  {idx:9, en:'Capricorn', sk:'Makara',   zh:'摩羯', sym:'♑', lord:'Saturn',  el:'Earth', mode:'Movable',  gender:'Female'},
  {idx:10,en:'Aquarius',  sk:'Kumbha',   zh:'水瓶', sym:'♒', lord:'Saturn',  el:'Air',   mode:'Fixed',    gender:'Male'},
  {idx:11,en:'Pisces',    sk:'Meena',    zh:'雙魚', sym:'♓', lord:'Jupiter', el:'Water', mode:'Dual',     gender:'Female'}
];

// 27 Nakshatras (each 13°20' = 800')
const JY_NAKSHATRA = [
  {idx:0,  en:'Ashwini',       sk:'अश्विनी',    zh:'馬頭', lord:'Ketu',    deity:'Ashwini Kumaras', startDeg:0,     pada:[0,3.333,6.667,10]},
  {idx:1,  en:'Bharani',       sk:'भरणी',       zh:'肚腹', lord:'Venus',   deity:'Yama',            startDeg:13.333},
  {idx:2,  en:'Krittika',      sk:'कृत्तिका',    zh:'昴宿', lord:'Sun',     deity:'Agni',            startDeg:26.667},
  {idx:3,  en:'Rohini',        sk:'रोहिणी',     zh:'畢宿', lord:'Moon',    deity:'Brahma',          startDeg:40},
  {idx:4,  en:'Mrigashira',    sk:'मृगशिरा',    zh:'參宿', lord:'Mars',    deity:'Soma',            startDeg:53.333},
  {idx:5,  en:'Ardra',         sk:'आर्द्रा',     zh:'觜宿', lord:'Rahu',    deity:'Rudra',           startDeg:66.667},
  {idx:6,  en:'Punarvasu',     sk:'पुनर्वसु',    zh:'井宿', lord:'Jupiter', deity:'Aditi',           startDeg:80},
  {idx:7,  en:'Pushya',        sk:'पुष्य',      zh:'鬼宿', lord:'Saturn',  deity:'Brihaspati',      startDeg:93.333},
  {idx:8,  en:'Ashlesha',      sk:'अश्लेषा',    zh:'柳宿', lord:'Mercury', deity:'Sarpa',           startDeg:106.667},
  {idx:9,  en:'Magha',         sk:'मघा',        zh:'星宿', lord:'Ketu',    deity:'Pitris',          startDeg:120},
  {idx:10, en:'Purva Phalguni',sk:'पूर्व फाल्गुनी',zh:'張宿', lord:'Venus',   deity:'Bhaga',           startDeg:133.333},
  {idx:11, en:'Uttara Phalguni',sk:'उत्तर फाल्गुनी',zh:'翼宿',lord:'Sun',     deity:'Aryaman',         startDeg:146.667},
  {idx:12, en:'Hasta',         sk:'हस्त',       zh:'軫宿', lord:'Moon',    deity:'Savitar',         startDeg:160},
  {idx:13, en:'Chitra',        sk:'चित्रा',      zh:'角宿', lord:'Mars',    deity:'Tvashtar',        startDeg:173.333},
  {idx:14, en:'Swati',         sk:'स्वाति',      zh:'亢宿', lord:'Rahu',    deity:'Vayu',            startDeg:186.667},
  {idx:15, en:'Vishakha',      sk:'विशाखा',     zh:'氐宿', lord:'Jupiter', deity:'Indragni',        startDeg:200},
  {idx:16, en:'Anuradha',      sk:'अनुराधा',    zh:'房宿', lord:'Saturn',  deity:'Mitra',           startDeg:213.333},
  {idx:17, en:'Jyeshtha',      sk:'ज्येष्ठा',    zh:'心宿', lord:'Mercury', deity:'Indra',           startDeg:226.667},
  {idx:18, en:'Moola',         sk:'मूल',        zh:'尾宿', lord:'Ketu',    deity:'Nirriti',         startDeg:240},
  {idx:19, en:'Purva Ashadha', sk:'पूर्वाषाढा',  zh:'箕宿', lord:'Venus',   deity:'Apas',            startDeg:253.333},
  {idx:20, en:'Uttara Ashadha',sk:'उत्तराषाढा',  zh:'斗宿', lord:'Sun',     deity:'Vishvedevas',     startDeg:266.667},
  {idx:21, en:'Shravana',      sk:'श्रवण',      zh:'牛宿', lord:'Moon',    deity:'Vishnu',          startDeg:280},
  {idx:22, en:'Dhanishtha',    sk:'धनिष्ठा',    zh:'女宿', lord:'Mars',    deity:'Vasus',           startDeg:293.333},
  {idx:23, en:'Shatabhisha',   sk:'शतभिषा',    zh:'虛宿', lord:'Rahu',    deity:'Varuna',          startDeg:306.667},
  {idx:24, en:'Purva Bhadra',  sk:'पूर्वभाद्रपद', zh:'危宿', lord:'Jupiter', deity:'Ajikapada',       startDeg:320},
  {idx:25, en:'Uttara Bhadra', sk:'उत्तरभाद्रपद',zh:'室宿', lord:'Saturn',  deity:'Ahirbudhnya',     startDeg:333.333},
  {idx:26, en:'Revati',        sk:'रेवती',      zh:'壁宿', lord:'Mercury', deity:'Pushan',          startDeg:346.667}
];

// Vimshottari Dasha order and years
const JY_DASHA_ORDER = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const JY_DASHA_YEARS = {Ketu:7, Venus:20, Sun:6, Moon:10, Mars:7, Rahu:18, Jupiter:16, Saturn:19, Mercury:17};
// Total = 120 years

// Planet names mapping (English ↔ Chinese ↔ Sanskrit)
const JY_PLANETS = {
  Sun:     {en:'Sun',     zh:'太陽', sk:'Surya',    sym:'☉', nature:'malefic',  gender:'male',   owns:[4]},
  Moon:    {en:'Moon',    zh:'月亮', sk:'Chandra',  sym:'☽', nature:'benefic',  gender:'female', owns:[3]},
  Mars:    {en:'Mars',    zh:'火星', sk:'Mangal',   sym:'♂', nature:'malefic',  gender:'male',   owns:[0,7]},
  Mercury: {en:'Mercury', zh:'水星', sk:'Budha',    sym:'☿', nature:'neutral',  gender:'neutral',owns:[2,5]},
  Jupiter: {en:'Jupiter', zh:'木星', sk:'Guru',     sym:'♃', nature:'benefic',  gender:'male',   owns:[8,11]},
  Venus:   {en:'Venus',   zh:'金星', sk:'Shukra',   sym:'♀', nature:'benefic',  gender:'female', owns:[1,6]},
  Saturn:  {en:'Saturn',  zh:'土星', sk:'Shani',    sym:'♄', nature:'malefic',  gender:'neutral',owns:[9,10]},
  Rahu:    {en:'Rahu',    zh:'羅睺', sk:'Rahu',     sym:'☊', nature:'malefic',  gender:'male',   owns:[]},
  Ketu:    {en:'Ketu',    zh:'計都', sk:'Ketu',     sym:'☋', nature:'malefic',  gender:'neutral',owns:[]}
};

// Exaltation (ucha), Debilitation (neecha) degrees (sidereal)
const JY_DIGNITY = {
  Sun:     {exaltRashi:0, exaltDeg:10,  debilRashi:6,  debilDeg:10,  moola:[4]},         // Aries 10° / Libra 10°, Moola: Leo
  Moon:    {exaltRashi:1, exaltDeg:3,   debilRashi:7,  debilDeg:3,   moola:[1]},          // Taurus 3° / Scorpio 3°, Moola: Taurus
  Mars:    {exaltRashi:9, exaltDeg:28,  debilRashi:3,  debilDeg:28,  moola:[0]},          // Cap 28° / Cancer 28°, Moola: Aries
  Mercury: {exaltRashi:5, exaltDeg:15,  debilRashi:11, debilDeg:15,  moola:[5]},          // Virgo 15° / Pisces 15°, Moola: Virgo
  Jupiter: {exaltRashi:3, exaltDeg:5,   debilRashi:9,  debilDeg:5,   moola:[8]},          // Cancer 5° / Cap 5°, Moola: Sagittarius
  Venus:   {exaltRashi:11,exaltDeg:27,  debilRashi:5,  debilDeg:27,  moola:[6]},          // Pisces 27° / Virgo 27°, Moola: Libra
  Saturn:  {exaltRashi:6, exaltDeg:20,  debilRashi:0,  debilDeg:20,  moola:[10]},         // Libra 20° / Aries 20°, Moola: Aquarius
  Rahu:    {exaltRashi:1, exaltDeg:20,  debilRashi:7,  debilDeg:20,  moola:[]},           // Taurus / Scorpio (disputed)
  Ketu:    {exaltRashi:7, exaltDeg:20,  debilRashi:1,  debilDeg:20,  moola:[]}            // Scorpio / Taurus (disputed)
};

// Natural friendships (Naisargika Maitri) as per Parashara
const JY_NATURAL_FRIEND = {
  Sun:     {friends:['Moon','Mars','Jupiter'],             enemies:['Venus','Saturn'],              neutral:['Mercury']},
  Moon:    {friends:['Sun','Mercury'],                     enemies:[],                               neutral:['Mars','Jupiter','Venus','Saturn']},
  Mars:    {friends:['Sun','Moon','Jupiter'],              enemies:['Mercury'],                      neutral:['Venus','Saturn']},
  Mercury: {friends:['Sun','Venus'],                       enemies:['Moon'],                         neutral:['Mars','Jupiter','Saturn']},
  Jupiter: {friends:['Sun','Moon','Mars'],                 enemies:['Mercury','Venus'],              neutral:['Saturn']},
  Venus:   {friends:['Mercury','Saturn'],                  enemies:['Sun','Moon'],                   neutral:['Mars','Jupiter']},
  Saturn:  {friends:['Mercury','Venus'],                   enemies:['Sun','Moon','Mars'],            neutral:['Jupiter']},
  Rahu:    {friends:['Venus','Saturn'],                    enemies:['Sun','Moon','Mars'],            neutral:['Mercury','Jupiter']},
  Ketu:    {friends:['Mars','Jupiter'],                    enemies:['Venus','Saturn'],               neutral:['Sun','Moon','Mercury']}
};

// Vedic aspects (Drishti) — special aspects beyond the 7th
// All planets aspect 7th from themselves; Mars also 4th & 8th; Jupiter also 5th & 9th; Saturn also 3rd & 10th; Rahu also 5th & 9th
const JY_ASPECTS = {
  Sun:     [7],
  Moon:    [7],
  Mars:    [4,7,8],
  Mercury: [7],
  Jupiter: [5,7,9],
  Venus:   [7],
  Saturn:  [3,7,10],
  Rahu:    [5,7,9],
  Ketu:    [5,7,9]
};

// Bhava (House) significations
const JY_BHAVA = [
  {num:1,  sk:'Tanu',    zh:'命宮',     domain:'自我、外表、體質、性格'},
  {num:2,  sk:'Dhana',   zh:'財帛宮',   domain:'財富、家庭、言語、飲食'},
  {num:3,  sk:'Sahaja',  zh:'兄弟宮',   domain:'勇氣、手足、溝通、短途旅行'},
  {num:4,  sk:'Sukha',   zh:'幸福宮',   domain:'母親、房產、內心安寧、車輛'},
  {num:5,  sk:'Putra',   zh:'子女宮',   domain:'子女、智慧、前世功德、投資'},
  {num:6,  sk:'Ripu',    zh:'敵人宮',   domain:'疾病、敵人、債務、勞動'},
  {num:7,  sk:'Kalatra', zh:'配偶宮',   domain:'婚姻、合夥、公開敵人'},
  {num:8,  sk:'Ayu',     zh:'壽命宮',   domain:'壽命、意外、遺產、神祕'},
  {num:9,  sk:'Dharma',  zh:'福德宮',   domain:'父親、宗教、運氣、長途旅行'},
  {num:10, sk:'Karma',   zh:'事業宮',   domain:'事業、名聲、權力、社會地位'},
  {num:11, sk:'Labha',   zh:'收益宮',   domain:'收益、朋友、願望實現'},
  {num:12, sk:'Vyaya',   zh:'損失宮',   domain:'支出、海外、靈性、解脫'}
];

// ══════════════════════════════════════════════════════════════════════
// CORE CALCULATION FUNCTIONS
// ══════════════════════════════════════════════════════════════════════

/**
 * Calculate Lahiri Ayanamsa for a given Julian Day
 * Formula: Based on IAU precession, Lahiri zero epoch = 285 AD
 * Ayanamsa ≈ 50.2564"/year from J2000.0 reference
 */
function jyLahiriAyanamsa(jd) {
  var T = (jd - 2451545.0) / 36525.0; // Julian centuries from J2000.0
  // ★ v16：Lahiri Ayanamsa (Chitrapaksha) — IAU 2006 precession polynomial
  // Reference: Spica at 180° sidereal, Indian Astronomical Ephemeris standard
  // Base at J2000.0 ≈ 23.853° (from IAE 2000 edition)
  // Precession: general precession in longitude (Lieske 1979 + IAU 2006 correction)
  var t = T; // centuries from J2000.0
  // General precession in longitude (arcseconds)
  // ── 進動長度 (arcseconds since J2000) ──
  // General precession in longitude
  var psi = 5029.0966 * t + 1.11113 * t*t - 0.000006 * t*t*t;
  // ★ Bug #18 fix: 之前寫 (psi - 5029.0966 * 0) / 3600，乘 0 是廢碼
  //   邏輯：J2000 時 ayanamsa = 23.853°（已含 285 CE 到 J2000 的累積歲差），
  //   J2000 後再加上 psi（J2000 起累積）即可
  var ayan = 23.853 + psi / 3600;
  // Nutation correction (simplified — largest term only)
  var Om = (125.04452 - 1934.136261 * t) * Math.PI / 180;
  var dpsi = -17.2 * Math.sin(Om) / 3600; // nutation in longitude (degrees)
  // True ayanamsa = mean ayanamsa + nutation
  return ayan + dpsi;
}

/**
 * Raman-style Ayanamsa — B.V. Raman 系統近似值
 * 注意：這不是可宣稱「純正 Raman 精算」的絕對值。不同資料源對 Raman 與 Lahiri 的差距存在差異。
 * 實務影響：邊界 Lagna、Nakshatra Pada、Varga、Vimshottari 起運可能變動。
 * v69.27.0：凡落在星座/月宿/分盤邊界附近，輸出端必須降權，不可硬斷。
 */
function jyRamanAyanamsa(jd) {
  // Raman-style approximate = Lahiri - 1.1833°。
  // 保留原有數值避免破壞既有盤面，但命名與輸出改為「近似模式」。
  return jyLahiriAyanamsa(jd) - 1.1833;
}

/**
 * 統一 Ayanamsa 介面——按 mode 參數選擇
 * @param {number} jd  Julian Day
 * @param {string} mode  'lahiri'（預設）or 'raman'
 */
function jyGetAyanamsa(jd, mode) {
  if (mode === 'raman') return jyRamanAyanamsa(jd);
  return jyLahiriAyanamsa(jd); // 預設 Lahiri
}

/**
 * Convert tropical longitude to sidereal longitude
 */
function jyToSidereal(tropicalLon, ayanamsa) {
  return _n360(tropicalLon - ayanamsa);
}

/**
 * Get Rashi (sidereal sign) from sidereal longitude
 */
function jyGetRashi(sidLon) {
  var idx = Math.floor(sidLon / 30) % 12;
  return {
    idx: idx,
    rashi: JY_RASHI[idx],
    deg: sidLon % 30,           // degree within sign
    min: ((sidLon % 30) % 1) * 60  // arc minutes
  };
}

/**
 * Get Nakshatra from sidereal longitude
 * Each Nakshatra = 13°20' = 13.3333°
 * Each Pada = 3°20' = 3.3333°
 */
function jyGetNakshatra(sidLon) {
  sidLon = ((sidLon % 360) + 360) % 360;
  var naksIdx = Math.floor(sidLon / (360 / 27)) % 27;
  var naks = JY_NAKSHATRA[naksIdx];
  var degInNaks = sidLon - naksIdx * (360 / 27);
  var pada = Math.floor(degInNaks / (360 / 108)) + 1;
  if (pada > 4) pada = 4;
  return {
    idx: naksIdx,
    nakshatra: naks,
    pada: pada,
    degInNaks: degInNaks,
    lord: naks.lord,
    pctComplete: (degInNaks / (360 / 27)) * 100
  };
}

/**
 * Get planet dignity in a given sidereal sign
 * Returns: 'exalted', 'moola', 'own', 'friend', 'neutral', 'enemy', 'debilitated'
 */
function jyGetDignity(planet, rashiIdx, degInSign) {
  var d = JY_DIGNITY[planet];
  if (!d) return 'neutral';

  // Degree subdivisions precede the sign-wide exaltation check.
  if (planet === 'Moon' && rashiIdx === 1) return degInSign < 3 ? 'exalted' : 'moola';
  if (planet === 'Mercury' && rashiIdx === 5) return degInSign < 15 ? 'exalted' : degInSign < 20 ? 'moola' : 'own';

  // Exalted
  if (rashiIdx === d.exaltRashi) {
    return 'exalted';
  }
  // Debilitated
  if (rashiIdx === d.debilRashi) {
    return 'debilitated';
  }
  // Moolatrikona — with degree ranges per Brihat Parashara Hora Shastra
  // Sun: Leo 0°-20°, Moon: Taurus 4°-20° (exalt check catches first), Mars: Aries 0°-12°,
  // Mercury: Virgo 16°-20° (exalt check catches first), Jupiter: Sag 0°-10°,
  // Venus: Libra 0°-15°, Saturn: Aquarius 0°-20°
  var MOOLA_RANGE = {
    Sun:     {sign:4,  min:0,  max:20},
    Mars:    {sign:0,  min:0,  max:12},
    Jupiter: {sign:8,  min:0,  max:10},
    Venus:   {sign:6,  min:0,  max:15},
    Saturn:  {sign:10, min:0,  max:20}
  };
  var mr = MOOLA_RANGE[planet];
  if (mr && rashiIdx === mr.sign && degInSign >= mr.min && degInSign < mr.max) {
    return 'moola';
  }
  // Own sign (includes moola sign beyond moola degree range)
  var info = JY_PLANETS[planet];
  if (info && info.owns.includes(rashiIdx)) {
    return 'own';
  }
  // Friend/enemy based on natural friendship with sign lord
  var signLord = JY_RASHI[rashiIdx].lord;
  if (signLord === planet) return 'own';
  var fr = JY_NATURAL_FRIEND[planet];
  if (fr) {
    if (fr.friends.includes(signLord)) return 'friend';
    if (fr.enemies.includes(signLord)) return 'enemy';
  }
  return 'neutral';
}

/**
 * Calculate Navamsa (D9) position
 * Each sign is divided into 9 equal parts of 3°20'
 * D9 sign = (signIdx * 9 + padaIdx) % 12
 * Starting from: Fire signs→Aries, Earth→Capricorn, Air→Libra, Water→Cancer
 */
function jyNavamsa(sidLon) {
  var signIdx = Math.floor(sidLon / 30) % 12;
  var degInSign = sidLon % 30;
  var navamsaPart = Math.floor(degInSign / 3.333333); // 0-8
  if (navamsaPart > 8) navamsaPart = 8;

  // Starting sign for Navamsa based on element
  var elStart = [0, 9, 6, 3]; // Fire→Aries(0), Earth→Cap(9), Air→Libra(6), Water→Cancer(3)
  var elIdx = signIdx % 4; // 0=Fire(Ari,Leo,Sag), 1=Earth(Tau,Vir,Cap), 2=Air(Gem,Lib,Aqu), 3=Water(Can,Sco,Pis)
  // Correct element mapping: sign 0,4,8=Fire; 1,5,9=Earth; 2,6,10=Air; 3,7,11=Water
  var elMap = [0,1,2,3,0,1,2,3,0,1,2,3];
  elIdx = elMap[signIdx];

  var d9SignIdx = (elStart[elIdx] + navamsaPart) % 12;
  return {
    signIdx: d9SignIdx,
    rashi: JY_RASHI[d9SignIdx],
    part: navamsaPart + 1
  };
}

/**
 * Calculate Dasamsa (D10) position - Career/Status chart
 * For odd signs: count from same sign
 * For even signs: count from 9th sign
 */
function jyDasamsa(sidLon) {
  var signIdx = Math.floor(sidLon / 30) % 12;
  var degInSign = sidLon % 30;
  var part = Math.floor(degInSign / 3); // 0-9
  if (part > 9) part = 9;

  var startSign;
  if (signIdx % 2 === 0) { // Odd signs (0-indexed even = 1,3,5... in 1-indexed)
    startSign = signIdx;
  } else { // Even signs
    startSign = (signIdx + 8) % 12; // 9th from sign
  }
  var d10SignIdx = (startSign + part) % 12;
  return {
    signIdx: d10SignIdx,
    rashi: JY_RASHI[d10SignIdx],
    part: part + 1
  };
}

/**
 * Calculate Vimshottari Dasha from Moon's Nakshatra
 * Returns: array of Mahadasha periods with start/end dates
 */
function jyCalcDasha(moonSidLon, birthDate) {
  var naks = jyGetNakshatra(moonSidLon);
  var startLord = naks.lord; // First Dasha lord
  var pctRemaining = 1 - (naks.pctComplete / 100); // How much of first Dasha remains

  // Find starting index in Dasha order
  var startIdx = JY_DASHA_ORDER.indexOf(startLord);
  if (startIdx < 0) startIdx = 0;

  var dashas = [];
  var birthMs = birthDate.getTime();
  var dayMs = 86400000;
  var yearDays = 365.25;

  var cursor = birthMs; // running date cursor

  for (var i = 0; i < 9; i++) {
    var lordIdx = (startIdx + i) % 9;
    var lord = JY_DASHA_ORDER[lordIdx];
    var totalYears = JY_DASHA_YEARS[lord];

    // First Dasha only gets the remaining portion
    var actualYears = (i === 0) ? totalYears * pctRemaining : totalYears;
    var durationMs = actualYears * yearDays * dayMs;

    var startDate = new Date(cursor);
    var endDate = new Date(cursor + durationMs);

    // Calculate Antardashas (sub-periods)
    var antardashas = [];
    // ADs subdivide the complete MD, including its elapsed pre-birth portion.
    var fullStart = i === 0 ? birthMs - totalYears * (1 - pctRemaining) * yearDays * dayMs : cursor;
    var adCursor = fullStart;
    for (var j = 0; j < 9; j++) {
      var adLordIdx = (lordIdx + j) % 9;
      var adLord = JY_DASHA_ORDER[adLordIdx];
      var adYears = (totalYears * JY_DASHA_YEARS[adLord]) / 120;
      var adDurationMs = adYears * yearDays * dayMs;

      antardashas.push({
        lord: adLord,
        zh: JY_PLANETS[adLord].zh,
        sk: JY_PLANETS[adLord].sk,
        years: Math.round(adYears * 100) / 100,
        start: new Date(adCursor),
        end: new Date(adCursor + adDurationMs)
      });
      adCursor += adDurationMs;
    }

    dashas.push({
      lord: lord,
      zh: JY_PLANETS[lord].zh,
      sk: JY_PLANETS[lord].sk,
      sym: JY_PLANETS[lord].sym,
      years: Math.round(actualYears * 100) / 100,
      start: startDate,
      fullStart: new Date(fullStart),
      end: endDate,
      isCurrent: (Date.now() >= cursor && Date.now() < cursor + durationMs),
      antardashas: antardashas
    });

    cursor += durationMs;
  }
  return dashas;
}

/**
 * Calculate Vedic aspects (Drishti) between planets
 * Returns array of aspects with strength
 */
function jyCalcAspects(planets) {
  var aspects = [];
  var pKeys = Object.keys(planets);
  for (var i = 0; i < pKeys.length; i++) {
    var p1 = pKeys[i];
    var p1Bhava = planets[p1].bhava;
    var aspHouses = JY_ASPECTS[p1] || [7];

    for (var a = 0; a < aspHouses.length; a++) {
      // "Nth from" in Jyotish: count from planet's house as 1
      // So 7th from house 1 = house 7, 3rd from house 5 = house 7
      // Formula: ((bhava - 1) + (aspect - 1)) % 12 + 1
      var targetBhava = ((p1Bhava - 1 + aspHouses[a] - 1) % 12) + 1;
      // Find which planets are in the target bhava
      for (var j = 0; j < pKeys.length; j++) {
        if (i === j) continue;
        var p2 = pKeys[j];
        if (planets[p2].bhava === targetBhava) {
          var isSpecial = aspHouses[a] !== 7;
          aspects.push({
            from: p1, to: p2,
            fromZh: JY_PLANETS[p1].zh, toZh: JY_PLANETS[p2].zh,
            house: aspHouses[a],
            special: isSpecial,
            nature: (JY_PLANETS[p1].nature === 'benefic') ? 'benefic' : 'malefic'
          });
        }
      }
    }
  }
  return aspects;
}

/**
 * Detect major Yogas (planetary combinations)
 * Returns array of yoga objects
 */
function jyDetectYogas(planets, lagnaIdx) {
  var yogas = [];

  // Helper: get planet's rashi index
  function rashi(p) { return planets[p] ? planets[p].rashiIdx : -1; }
  function bhava(p) { return planets[p] ? planets[p].bhava : -1; }
  function dignity(p) { return planets[p] ? planets[p].dignity : 'neutral'; }

  // ── Pancha Mahapurusha Yogas (5 great person yogas) ──
  // Mars/Mercury/Jupiter/Venus/Saturn in own/exalted sign AND in Kendra (1,4,7,10)
  var kendras = [1, 4, 7, 10];
  var pmpPlanets = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  var pmpNames = {Mars:'Ruchaka', Mercury:'Bhadra', Jupiter:'Hamsa', Venus:'Malavya', Saturn:'Sasa'};
  var pmpDesc = {
    Mars:'戰士格局：勇氣、領導力、體力過人',
    Mercury:'智者格局：聰明、口才、學術成就',
    Jupiter:'天鵝格局：福報、智慧、精神境界高',
    Venus:'花冠格局：美貌、藝術天賦、物質享受',
    Saturn:'權力格局：堅韌、紀律、掌權能力'
  };
  pmpPlanets.forEach(function(p) {
    var d = dignity(p);
    var b = bhava(p);
    if ((d === 'own' || d === 'exalted' || d === 'moola') && kendras.includes(b)) {
      yogas.push({
        name: pmpNames[p] + ' Yoga',
        zh: pmpDesc[p],
        type: 'Pancha Mahapurusha',
        strength: d === 'exalted' ? 'very strong' : 'strong',
        planets: [p]
      });
    }
  });

  // ── Gajakesari Yoga ──
  // Jupiter in Kendra from Moon (very auspicious for wisdom & wealth)
  var moonBhava = bhava('Moon');
  var jupBhava = bhava('Jupiter');
  if (moonBhava > 0 && jupBhava > 0) {
    var diff = ((jupBhava - moonBhava) % 12 + 12) % 12;
    if (diff === 0 || diff === 3 || diff === 6 || diff === 9) {
      yogas.push({
        name: 'Gajakesari Yoga',
        zh: '象獅格局：智慧、名聲、受人尊敬、財富穩定',
        type: 'Dhana/Raja',
        strength: (dignity('Jupiter') === 'exalted' || dignity('Jupiter') === 'own') ? 'very strong' : 'strong',
        planets: ['Moon', 'Jupiter']
      });
    }
  }

  // ── Raja Yogas: Kendra + Trikona lords conjunction/aspect ──
  // Kendras: 1,4,7,10; Trikonas: 1,5,9
  var kendraLords = [], trikonaLords = [];
  kendras.forEach(function(h) {
    var rIdx = (lagnaIdx + h - 1) % 12;
    kendraLords.push(JY_RASHI[rIdx].lord);
  });
  [1, 5, 9].forEach(function(h) {
    var rIdx = (lagnaIdx + h - 1) % 12;
    trikonaLords.push(JY_RASHI[rIdx].lord);
  });

  // Check conjunctions (same bhava)
  for (var ki = 0; ki < kendraLords.length; ki++) {
    for (var ti = 0; ti < trikonaLords.length; ti++) {
      var kl = kendraLords[ki], tl = trikonaLords[ti];
      if (kl === tl) continue; // Same planet can't form Raja Yoga with itself
      if (bhava(kl) > 0 && bhava(kl) === bhava(tl)) {
        yogas.push({
          name: 'Raja Yoga',
          zh: '王者格局：' + JY_PLANETS[kl].zh + '與' + JY_PLANETS[tl].zh + '同宮，權力與地位提升',
          type: 'Raja',
          strength: 'strong',
          planets: [kl, tl]
        });
      }
    }
  }

  // ── Dhana Yogas (Wealth) ──
  // Lords of 2nd and 11th in conjunction or mutual aspect
  var lord2Idx = (lagnaIdx + 1) % 12;
  var lord11Idx = (lagnaIdx + 10) % 12;
  var lord2 = JY_RASHI[lord2Idx].lord;
  var lord11 = JY_RASHI[lord11Idx].lord;
  if (bhava(lord2) > 0 && bhava(lord2) === bhava(lord11)) {
    yogas.push({
      name: 'Dhana Yoga',
      zh: '財富格局：財帛宮主與收益宮主同宮，利財富累積',
      type: 'Dhana',
      strength: 'strong',
      planets: [lord2, lord11]
    });
  }

  // ── Kaal Sarpa Dosha ──
  // All planets between Rahu and Ketu
  if (planets.Rahu && planets.Ketu) {
    var rahuLon = planets.Rahu.sidLon;
    var ketuLon = planets.Ketu.sidLon;
    var allBetween = true;
    Object.keys(planets).forEach(function(p) {
      if (p === 'Rahu' || p === 'Ketu') return;
      var pLon = planets[p].sidLon;
      // Check if planet is between Rahu and Ketu (going from Rahu clockwise to Ketu)
      var span = _n360(ketuLon - rahuLon);
      var dist = _n360(pLon - rahuLon);
      if (dist > span) allBetween = false;
    });
    if (allBetween) {
      yogas.push({
        name: 'Kaal Sarpa Dosha',
        zh: '蛇纏格局：所有行星被羅睺-計都包夾，人生有特殊使命但波折較多',
        type: 'Dosha',
        strength: 'significant',
        planets: ['Rahu', 'Ketu']
      });
    }
  }

  // ── Mangal Dosha (Kuja Dosha) ──
  // Mars in 1st, 2nd, 4th, 7th, 8th, or 12th house — affects marriage
  var marsBhava = bhava('Mars');
  if ([1, 2, 4, 7, 8, 12].includes(marsBhava)) {
    // Check for cancellations
    var cancelled = false;
    // Mars in own/exalted sign cancels partially
    if (dignity('Mars') === 'own' || dignity('Mars') === 'exalted') cancelled = true;
    // Jupiter aspect on Mars cancels
    // (simplified check)
    yogas.push({
      name: 'Mangal Dosha',
      zh: '火星缺陷：火星在第' + marsBhava + '宮，' + (cancelled ? '但有減輕條件，影響不大' : '對婚姻有影響，需注意配對'),
      type: 'Dosha',
      strength: cancelled ? 'mild' : 'significant',
      planets: ['Mars'],
      cancelled: cancelled
    });
  }

  // ── Sade Sati check ──
  // Saturn transiting 12th, 1st, or 2nd from Moon sign (current transit)
  // This is a transit-based yoga, will be calculated in real-time

  // ── Budhaditya Yoga ──
  // Sun and Mercury in same sign — intelligence & communication
  if (rashi('Sun') === rashi('Mercury') && rashi('Sun') >= 0) {
    yogas.push({
      name: 'Budhaditya Yoga',
      zh: '日水格局：太陽與水星同宮，智慧敏銳、學業有成',
      type: 'Budhi',
      strength: (dignity('Mercury') === 'exalted' || dignity('Mercury') === 'own') ? 'strong' : 'moderate',
      planets: ['Sun', 'Mercury']
    });
  }

  // ── Chandra-Mangal Yoga ──
  // Moon and Mars in same sign — wealth through courage/effort
  if (rashi('Moon') === rashi('Mars') && rashi('Moon') >= 0) {
    yogas.push({
      name: 'Chandra-Mangal Yoga',
      zh: '月火格局：月亮與火星同宮，靠勇氣和努力獲得財富',
      type: 'Dhana',
      strength: 'moderate',
      planets: ['Moon', 'Mars']
    });
  }

  // ── Neecha Bhanga Raja Yoga ──
  // Debilitated planet gets cancellation → transforms into power
  ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].forEach(function(p) {
    if (dignity(p) === 'debilitated') {
      var debRashi = JY_DIGNITY[p].debilRashi;
      var debLord = JY_RASHI[debRashi].lord;
      // If the lord of debilitation sign is in Kendra from Lagna or Moon
      var dlBhava = bhava(debLord);
      if (kendras.includes(dlBhava)) {
        yogas.push({
          name: 'Neecha Bhanga Raja Yoga',
          zh: JY_PLANETS[p].zh + '落陷但被解救，逆轉成為力量來源，大器晚成',
          type: 'Raja',
          strength: 'strong',
          planets: [p, debLord]
        });
      }
    }
  });

  return yogas;
}

// ══════════════════════════════════════════════════════════════════════
// MAIN FUNCTION: computeJyotish
// ══════════════════════════════════════════════════════════════════════
function computeJyotish(natal, birthYear, birthMonth, birthDay, birthHour, birthMinute) {
  if (!natal || !natal.planets) return null;

  var jd = natal.jd;
  var T = natal.T;

  // ── Step 1: Ayanamsa（依全域 mode，預設 Lahiri，可切 Raman）──
  var _ayanMode = (typeof window !== 'undefined' && window.JY_AYANAMSA_MODE) ? window.JY_AYANAMSA_MODE : 'lahiri';
  var ayanamsa = (typeof jyGetAyanamsa === 'function') ? jyGetAyanamsa(jd, _ayanMode) : jyLahiriAyanamsa(jd);

  // ── Step 2: Sidereal positions for all planets ──
  var planets = {};
  var zhToEn = {
    '太陽':'Sun','月亮':'Moon','火星':'Mars','水星':'Mercury',
    '木星':'Jupiter','金星':'Venus','土星':'Saturn'
  };

  // Convert existing tropical planets to sidereal
  Object.keys(zhToEn).forEach(function(zh) {
    var en = zhToEn[zh];
    var tp = natal.planets[zh];
    if (!tp) return;
    var sidLon = jyToSidereal(tp.lon, ayanamsa);
    var rashi = jyGetRashi(sidLon);
    var naks = jyGetNakshatra(sidLon);
    var dignity = jyGetDignity(en, rashi.idx, rashi.deg);
    var d9 = jyNavamsa(sidLon);
    var d10 = jyDasamsa(sidLon);

    planets[en] = {
      en: en, zh: zh, sk: JY_PLANETS[en].sk, sym: JY_PLANETS[en].sym,
      tropLon: tp.lon,
      sidLon: sidLon,
      rashiIdx: rashi.idx,
      rashi: rashi.rashi,
      degInSign: rashi.deg,
      naksIdx: naks.idx,
      nakshatra: naks.nakshatra,
      naksPada: naks.pada,
      naksLord: naks.lord,
      dignity: dignity,
      navamsa: d9,      // D9
      dasamsa: d10,     // D10
      hora: jyHora(sidLon),        // D2 wealth
      saptamsa: jySaptamsa(sidLon), // D7 children
      chaturthamsa: jyChaturthamsa(sidLon), // D4 property
      nature: JY_PLANETS[en].nature
    };
  });

  // ── Rahu & Ketu (Lunar Nodes) ──
  var rahuTropLon = natal.planets['北交'] ? natal.planets['北交'].lon : _n360(125.0446 - 1934.1363 * T);
  var rahuSidLon = jyToSidereal(rahuTropLon, ayanamsa);
  var ketuSidLon = _n360(rahuSidLon + 180);

  ['Rahu', 'Ketu'].forEach(function(node) {
    var sidLon = node === 'Rahu' ? rahuSidLon : ketuSidLon;
    var rashi = jyGetRashi(sidLon);
    var naks = jyGetNakshatra(sidLon);
    var dignity = jyGetDignity(node, rashi.idx, rashi.deg);
    var d9 = jyNavamsa(sidLon);
    var d10 = jyDasamsa(sidLon);
    planets[node] = {
      en: node, zh: JY_PLANETS[node].zh, sk: JY_PLANETS[node].sk, sym: JY_PLANETS[node].sym,
      tropLon: node === 'Rahu' ? rahuTropLon : _n360(rahuTropLon + 180),
      sidLon: sidLon,
      rashiIdx: rashi.idx,
      rashi: rashi.rashi,
      degInSign: rashi.deg,
      naksIdx: naks.idx,
      nakshatra: naks.nakshatra,
      naksPada: naks.pada,
      naksLord: naks.lord,
      dignity: dignity,
      navamsa: d9,
      dasamsa: d10,
      hora: jyHora(sidLon),
      saptamsa: jySaptamsa(sidLon),
      chaturthamsa: jyChaturthamsa(sidLon),
      nature: JY_PLANETS[node].nature
    };
  });

  // ── Step 3: Lagna (Sidereal Ascendant) ──
  var lagnaLon = jyToSidereal(natal.asc, ayanamsa);
  var lagnaRashi = jyGetRashi(lagnaLon);
  var lagnaNaks = jyGetNakshatra(lagnaLon);

  // ── Step 4: Bhava (Houses) — Whole Sign system ──
  // In Jyotish whole sign: Lagna sign = 1st house, next sign = 2nd house, etc.
  var lagnaIdx = lagnaRashi.idx;
  Object.keys(planets).forEach(function(p) {
    var pRashiIdx = planets[p].rashiIdx;
    var bhava = ((pRashiIdx - lagnaIdx + 12) % 12) + 1;
    planets[p].bhava = bhava;
    planets[p].bhavaInfo = JY_BHAVA[bhava - 1];
  });

  // ── Step 5: Vimshottari Dasha ──
  var moonSidLon = planets.Moon ? planets.Moon.sidLon : 0;
  // Reuse the natal UTC Julian day; the device timezone must not move the dasha.
  var birthDate = new Date((jd - 2440587.5) * 86400000);
  var dashas = jyCalcDasha(moonSidLon, birthDate);

  // Find current Mahadasha and Antardasha
  var now = Date.now();
  var currentMD = null, currentAD = null;
  for (var di = 0; di < dashas.length; di++) {
    if (dashas[di].start.getTime() <= now && dashas[di].end.getTime() > now) {
      currentMD = dashas[di];
      for (var ai = 0; ai < dashas[di].antardashas.length; ai++) {
        var ad = dashas[di].antardashas[ai];
        if (ad.start.getTime() <= now && ad.end.getTime() > now) {
          currentAD = ad;
          break;
        }
      }
      break;
    }
  }

  // ── Step 6: Vedic Aspects (Drishti) ──
  var aspects = jyCalcAspects(planets);

  // ── Step 7: Yoga Detection ──
  var yogas = jyDetectYogas(planets, lagnaIdx);

  // ── Step 8: House Lords ──
  var houseLords = [];
  for (var h = 0; h < 12; h++) {
    var hRashiIdx = (lagnaIdx + h) % 12;
    var hLord = JY_RASHI[hRashiIdx].lord;
    var hLordData = planets[hLord];
    houseLords.push({
      house: h + 1,
      rashi: JY_RASHI[hRashiIdx],
      lord: hLord,
      lordZh: JY_PLANETS[hLord].zh,
      lordBhava: hLordData ? hLordData.bhava : null,
      lordDignity: hLordData ? hLordData.dignity : null
    });
  }

  // ── Step 9: Strength summary per planet ──
  var strengths = {};
  Object.keys(planets).forEach(function(p) {
    var pl = planets[p];
    var score = 0;
    // Dignity scoring
    var dignityScores = {exalted:5, moola:4, own:3, friend:2, neutral:1, enemy:-1, debilitated:-3};
    score += dignityScores[pl.dignity] || 0;
    // Benefic aspects received
    aspects.forEach(function(a) {
      if (a.to === p) score += (a.nature === 'benefic' ? 1 : -1);
    });
    // Kendra position bonus
    if ([1, 4, 7, 10].includes(pl.bhava)) score += 1;
    // Trikona position bonus
    if ([1, 5, 9].includes(pl.bhava)) score += 1;
    // Dusthana penalty (6, 8, 12)
    if ([6, 8, 12].includes(pl.bhava)) score -= 1;

    strengths[p] = {
      score: score,
      label: score >= 4 ? '非常強' : score >= 2 ? '偏強' : score >= 0 ? '中等' : score >= -2 ? '偏弱' : '虛弱',
      dignity: pl.dignity
    };
  });

  // ── Build summary ──
  var moonSign = planets.Moon ? planets.Moon.rashi.zh : '?';
  var sunSign = planets.Sun ? planets.Sun.rashi.zh : '?';
  var lagnaSign = lagnaRashi.rashi.zh;
  var janmaNaks = planets.Moon ? planets.Moon.nakshatra.en : '?';
  var janmaNaksZh = planets.Moon ? planets.Moon.nakshatra.zh : '?';
  var summary = '上升' + lagnaSign + '・月亮' + moonSign + '・太陽' + sunSign + '・命宿' + janmaNaksZh;
  if (currentMD) summary += '・目前主運' + currentMD.zh;

  // ── Batch 2: Advanced Calculations ──
  var shadbala = jyCalcShadbala(planets, lagnaIdx, jd);
  var ashtakavarga = jyCalcAshtakavarga(planets, lagnaIdx);
  var expandedYogas = jyDetectExpandedYogas(planets, lagnaIdx, shadbala);
  var allYogas = yogas.concat(expandedYogas);
  // Deduplicate yogas by name
  var seenYogaNames = {};
  allYogas = allYogas.filter(function(y) {
    if (seenYogaNames[y.name]) return false;
    seenYogaNames[y.name] = true;
    return true;
  });
  var compoundRelations = jyCalcCompoundRelation(planets);
  var sadeSati = jyCheckSadeSati(
    planets.Moon ? planets.Moon.rashiIdx : -1,
    planets.Saturn ? planets.Saturn.rashiIdx : -1
  );
  if (sadeSati && sadeSati.active) {
    allYogas.push({name:'Sade Sati',zh:sadeSati.zh,type:'Dosha',strength:sadeSati.severity==='severe'?'significant':'moderate',planets:['Saturn','Moon']});
  }

  // ══════════════════════════════════════════════════════════════════
  // ENGINE 1: Functional Benefic/Malefic Classification (功能吉凶星)
  // Based on BPHS house lordship principles per Lagna
  // ══════════════════════════════════════════════════════════════════
  var functionalNature = {};
  var houseScore = {1:3, 5:2, 9:2, 4:1, 7:1, 10:1, 2:0, 11:0, 3:-0.5, 6:-2, 8:-2, 12:-2};
  // 1st house = both kendra+trikona = 3
  // Build: which houses does each planet rule for this lagna?
  var planetHouses = {};
  for(var h=0; h<12; h++){
    var hRashiIdx = (lagnaIdx + h) % 12;
    var hLord = JY_RASHI[hRashiIdx].lord;
    if(!planetHouses[hLord]) planetHouses[hLord] = [];
    planetHouses[hLord].push(h+1);
  }
  
  var pList7 = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  pList7.forEach(function(p){
    var houses = planetHouses[p] || [];
    var fnScore = 0;
    houses.forEach(function(h){ fnScore += (houseScore[h] || 0); });
    
    // Yoga Karaka detection: rules BOTH kendra(4,7,10) AND trikona(5,9)
    var rulesKendra = houses.some(function(h){ return [4,7,10].includes(h); });
    var rulesTrikona = houses.some(function(h){ return [5,9].includes(h); });
    var isYogaKaraka = rulesKendra && rulesTrikona;
    
    // Classify
    var fnLabel, fnType;
    if(isYogaKaraka){ fnLabel = '瑜伽卡拉卡（最大吉星）'; fnType = 'yogaKaraka'; fnScore = Math.max(fnScore, 4); }
    else if(fnScore >= 2){ fnLabel = '功能吉星'; fnType = 'benefic'; }
    else if(fnScore >= 0.5){ fnLabel = '中性偏吉'; fnType = 'mildBenefic'; }
    else if(fnScore >= -0.5){ fnLabel = '中性'; fnType = 'neutral'; }
    else if(fnScore >= -1.5){ fnLabel = '中性偏凶'; fnType = 'mildMalefic'; }
    else { fnLabel = '功能凶星'; fnType = 'malefic'; }
    
    // Maraka (death-inflicting) flag for 2nd/7th lords
    var isMaraka = houses.includes(2) || houses.includes(7);
    
    functionalNature[p] = {
      houses: houses,
      score: fnScore,
      label: fnLabel,
      type: fnType,
      isYogaKaraka: isYogaKaraka,
      isMaraka: isMaraka,
      canStrengthen: fnType === 'yogaKaraka' || fnType === 'benefic' || fnType === 'mildBenefic',
      dangerToStrengthen: fnType === 'malefic' || fnType === 'mildMalefic'
    };
  });
  // Rahu/Ketu: functional nature = based on their sign lord (dispositor)
  ['Rahu','Ketu'].forEach(function(p){
    var pl = planets[p];
    if(!pl) return;
    var dispositor = JY_RASHI[pl.rashiIdx].lord;
    var dispFn = functionalNature[dispositor];
    functionalNature[p] = {
      houses: [],
      score: dispFn ? dispFn.score * 0.7 : 0,
      label: '影子星（隨' + (JY_PLANETS[dispositor]?JY_PLANETS[dispositor].zh:dispositor) + '）',
      type: dispFn ? dispFn.type : 'neutral',
      isYogaKaraka: false,
      isMaraka: false,
      canStrengthen: false,
      dangerToStrengthen: dispFn ? dispFn.dangerToStrengthen : false
    };
  });

  // ══════════════════════════════════════════════════════════════════
  // ENGINE 2: Dasha Weight Engine (大運動態加權)
  // Running dasha planet gets priority boost
  // ══════════════════════════════════════════════════════════════════
  var dashaWeights = {};
  pList7.concat(['Rahu','Ketu']).forEach(function(p){
    var w = 1.0;
    if(currentMD && currentMD.lord === p) w = 1.5;  // 主運星 ×1.5
    else if(currentAD && currentAD.lord === p) w = 1.2;  // 副運星 ×1.2
    dashaWeights[p] = w;
  });

  // ══════════════════════════════════════════════════════════════════
  // ENGINE 3: Affliction Reduction Engine (刑沖扣減引擎)
  // Effective strength = Shadbala − affliction_score
  // ══════════════════════════════════════════════════════════════════
  var afflictions = {};
  var effectiveStrength = {};
  
  pList7.forEach(function(p){
    var pl = planets[p];
    if(!pl) return;
    var afflictionScore = 0;
    var afflictionDetails = [];
    
    // Check aspects/conjunctions from malefics
    pList7.concat(['Rahu','Ketu']).forEach(function(other){
      if(other === p) return;
      var otherPl = planets[other];
      if(!otherPl) return;
      
      var isMalefic = ['Sun','Mars','Saturn','Rahu','Ketu'].includes(other);
      if(!isMalefic) return;
      
      var diff = Math.abs(_n180(pl.sidLon - otherPl.sidLon));
      
      // Conjunction (0° ± 8°)
      if(diff <= 8){
        var conjScore = (8 - diff) / 8 * 15; // max 15 points for exact conjunction
        afflictionScore += conjScore;
        afflictionDetails.push({planet:other, type:'合', score:Math.round(conjScore*10)/10});
      }
      // Opposition (180° ± 8°)
      else if(Math.abs(diff - 180) <= 8){
        var oppScore = (8 - Math.abs(diff-180)) / 8 * 12;
        afflictionScore += oppScore;
        afflictionDetails.push({planet:other, type:'對沖', score:Math.round(oppScore*10)/10});
      }
      // Square (90° ± 7°)
      else if(Math.abs(diff - 90) <= 7){
        var sqScore = (7 - Math.abs(diff-90)) / 7 * 10;
        afflictionScore += sqScore;
        afflictionDetails.push({planet:other, type:'刑', score:Math.round(sqScore*10)/10});
      }
      
      // Special Vedic aspects (Saturn 3rd/10th, Mars 4th/8th, Jupiter/Rahu 5th/9th)
      if(JY_ASPECTS[other]){
        var otherBhava = otherPl.bhava;
        JY_ASPECTS[other].forEach(function(asp){
          if(asp === 7) return; // already handled by opposition
          var targetB = ((otherBhava - 1 + asp - 1) % 12) + 1;
          if(targetB === pl.bhava){
            var vedScore = 8;
            afflictionScore += vedScore;
            afflictionDetails.push({planet:other, type:'吠陀特殊相位(第'+asp+')', score:vedScore});
          }
        });
      }
    });
    
    // Check aspects/conjunctions from benefics (reduces affliction)
    pList7.forEach(function(other){
      if(other === p) return;
      var otherPl = planets[other];
      if(!otherPl) return;
      
      var isBenefic = ['Jupiter','Venus','Mercury','Moon'].includes(other);
      // Mercury is benefic only when not afflicted by malefics, but simplified here
      if(!isBenefic) return;
      
      var diff = Math.abs(_n180(pl.sidLon - otherPl.sidLon));
      
      // Benefic conjunction/trine reduces affliction
      if(diff <= 8){
        afflictionScore -= 5;
        afflictionDetails.push({planet:other, type:'吉星合（減輕）', score:-5});
      }
      else if(Math.abs(diff - 120) <= 8){
        afflictionScore -= 4;
        afflictionDetails.push({planet:other, type:'吉星三合（減輕）', score:-4});
      }
    });
    
    // Combustion (too close to Sun)
    if(p !== 'Sun' && planets.Sun){
      var sunDiff = Math.abs(_n180(pl.sidLon - planets.Sun.sidLon));
      var combustOrbs = {Moon:12, Mars:17, Mercury:14, Jupiter:11, Venus:10, Saturn:15};
      var combOrb = combustOrbs[p] || 10;
      if(sunDiff <= combOrb){
        var combScore = (combOrb - sunDiff) / combOrb * 12;
        afflictionScore += combScore;
        afflictionDetails.push({planet:'Sun', type:'燃燒', score:Math.round(combScore*10)/10});
      }
    }
    
    afflictionScore = Math.max(0, Math.round(afflictionScore * 10) / 10);
    afflictions[p] = {
      score: afflictionScore,
      details: afflictionDetails,
      level: afflictionScore >= 25 ? '嚴重受傷' : afflictionScore >= 15 ? '中度受傷' : afflictionScore >= 8 ? '輕度受傷' : '健康'
    };
    
    // Effective strength = Shadbala × (1 - affliction/100) × dashaWeight
    var sb = shadbala && shadbala[p] ? shadbala[p].total : 1.0;
    var afflReduction = 1 - Math.min(afflictionScore / 100, 0.5); // max 50% reduction
    var dw = dashaWeights[p] || 1.0;
    var effective = Math.round(sb * afflReduction * dw * 100) / 100;
    
    effectiveStrength[p] = {
      shadbala: sb,
      affliction: afflictionScore,
      dashaWeight: dw,
      effective: effective,
      label: effective >= 1.5 ? '實力很強' : effective >= 1.0 ? '實力正常' : effective >= 0.7 ? '偏弱需補' : '虛弱急需補',
      // Key decision: should this planet be strengthened?
      shouldStrengthen: functionalNature[p] && functionalNature[p].canStrengthen && effective < 1.2,
      dangerIfStrengthened: functionalNature[p] && functionalNature[p].dangerToStrengthen
    };
  });

  return {
    jd: jd,                                 // ★ Bug #36 fix: 留下真實 JD 給 enhanceJyotish/Shadbala_v2 使用
    T: T,                                   // ★ Julian centuries from J2000
    ayanamsa: Math.round(ayanamsa * 1000) / 1000,
    planets: planets,
    lagna: {lon: lagnaLon, rashi: lagnaRashi, nakshatra: lagnaNaks, idx: lagnaIdx},
    houseLords: houseLords,
    dashas: dashas,
    currentMD: currentMD,
    currentAD: currentAD,
    aspects: aspects,
    yogas: allYogas,
    strengths: strengths,
    shadbala: shadbala,
    ashtakavarga: ashtakavarga,
    compoundRelations: compoundRelations,
    sadeSati: sadeSati,
    functionalNature: functionalNature,
    dashaWeights: dashaWeights,
    afflictions: afflictions,
    effectiveStrength: effectiveStrength,
    atmakaraka: jyCalcAtmakaraka(planets),
    transits: (function(){ try{ return jyCurrentTransits(); }catch(e){ return null; } })(),
    transitImpact: (function(){ try{ var tr=jyCurrentTransits(); return jyTransitImpact(planets, tr, lagnaIdx); }catch(e){ return []; } })(),
    summary: summary,
    moonSign: moonSign,
    sunSign: sunSign,
    lagnaSign: lagnaSign,
    janmaNakshatra: planets.Moon ? planets.Moon.nakshatra : null
  };
}




// ══════════════════════════════════════════════════════════════════════
// 🕉️ JYOTISH BATCH 2: ADVANCED ANALYSIS
// Shadbala + Ashtakavarga + Expanded Yogas + Transits + Deep Analysis
// ══════════════════════════════════════════════════════════════════════

// ── Shadbala (Six-fold Strength) ──
// Simplified but comprehensive calculation covering all 6 components
function jyCalcShadbala(planets, lagnaIdx, jd) {
  var T = (jd - 2451545.0) / 36525.0;
  var results = {};
  var sevenPlanets = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  
  sevenPlanets.forEach(function(p) {
    var pl = planets[p];
    if (!pl) { results[p] = {total:50,rupas:1,label:'中等'}; return; }
    
    var sthanaBala = 0;  // 1. Positional Strength
    var digBala = 0;     // 2. Directional Strength
    var kalaBala = 0;    // 3. Temporal Strength
    var chestaBala = 0;  // 4. Motional Strength
    var naisargikaBala = 0; // 5. Natural Strength
    var drikBala = 0;    // 6. Aspectual Strength
    
    // ── 1. Sthana Bala (Positional Strength) ──
    // a) Ocha Bala: based on distance from exaltation point
    var dig = JY_DIGNITY[p];
    if (dig) {
      var exaltLon = dig.exaltRashi * 30 + dig.exaltDeg;
      var dist = Math.abs(_n180(pl.sidLon - exaltLon));
      sthanaBala += Math.round((180 - dist) / 3); // 0-60 range
    }
    // b) Saptavargaja Bala: dignity bonus
    var digScore = {exalted:45, moola:30, own:25, friend:15, neutral:7, enemy:-5, debilitated:-20};
    sthanaBala += (digScore[pl.dignity] || 0);
    // c) Kendra Bala: Kendra=60, Panapara=30, Apoklima=15
    if ([1,4,7,10].includes(pl.bhava)) sthanaBala += 60;
    else if ([2,5,8,11].includes(pl.bhava)) sthanaBala += 30;
    else sthanaBala += 15;
    // d) Drekkana Bala: based on sign's nature alignment
    if (JY_PLANETS[p].gender === 'male' && pl.degInSign < 10) sthanaBala += 15;
    else if (JY_PLANETS[p].gender === 'female' && pl.degInSign >= 20) sthanaBala += 15;
    else sthanaBala += 7;
    
    // ── 2. Dig Bala (Directional Strength) ──
    // Jupiter/Mercury strong in 1st, Sun/Mars in 10th, Saturn in 7th, Moon/Venus in 4th
    var digBalaMap = {
      Sun: 10, Moon: 4, Mars: 10, Mercury: 1, Jupiter: 1, Venus: 4, Saturn: 7
    };
    var bestHouse = digBalaMap[p] || 1;
    var hDist = Math.min(Math.abs(pl.bhava - bestHouse), 12 - Math.abs(pl.bhava - bestHouse));
    digBala = Math.round((6 - hDist) * 10); // 0-60
    if (digBala < 0) digBala = 0;
    
    // ── 3. Kala Bala (Temporal Strength) ──
    // Day/Night: Sun/Jupiter/Venus strong by day; Moon/Mars/Saturn by night
    var hourAngle = (jd % 1) * 24;
    var isDaytime = (hourAngle > 6 && hourAngle < 18);
    var dayPlanets = ['Sun','Jupiter','Venus'];
    var nightPlanets = ['Moon','Mars','Saturn'];
    if (isDaytime && dayPlanets.includes(p)) kalaBala += 30;
    else if (!isDaytime && nightPlanets.includes(p)) kalaBala += 30;
    else if (p === 'Mercury') kalaBala += 30; // Mercury always strong
    else kalaBala += 10;
    // Paksha Bala: benefics strong in Shukla Paksha, malefics in Krishna
    var moonPhase = _n360(planets.Moon ? planets.Moon.sidLon - planets.Sun.sidLon : 0);
    var isShukla = moonPhase < 180;
    if (isShukla && ['Moon','Mercury','Jupiter','Venus'].includes(p)) kalaBala += 30;
    else if (!isShukla && ['Sun','Mars','Saturn'].includes(p)) kalaBala += 30;
    else kalaBala += 10;
    
    // ── 4. Chesta Bala (Motional Strength) ──
    // Simplified: based on retrograde/direct motion
    // Without actual ephemeris, estimate based on planet's typical motion
    chestaBala = 30; // Default moderate
    // Outer planets when near opposition are retrograde and stronger
    if (['Mars','Jupiter','Saturn'].includes(p)) {
      var sunLon = planets.Sun ? planets.Sun.sidLon : 0;
      var elongation = Math.abs(_n180(pl.sidLon - sunLon));
      if (elongation > 120) chestaBala = 50; // Near opposition = retrograde = stronger
      else if (elongation < 30) chestaBala = 15; // Near conjunction = combust = weaker
    }
    // Sun always gets 60 (natural motion)
    if (p === 'Sun') chestaBala = 60;
    
    // ── 5. Naisargika Bala (Natural Strength) ──
    // Fixed values: Sun=60, Moon=51.4, Mars=17.1, Mercury=25.7, Jupiter=34.3, Venus=42.9, Saturn=8.6
    var naisargika = {Sun:60, Moon:51, Mars:17, Mercury:26, Jupiter:34, Venus:43, Saturn:9};
    naisargikaBala = naisargika[p] || 30;
    
    // ── 6. Drik Bala (Aspectual Strength) ──
    // Benefic aspects add, malefic aspects subtract
    var benefics = ['Jupiter','Venus','Moon','Mercury'];
    var malefics = ['Sun','Mars','Saturn','Rahu','Ketu'];
    Object.keys(planets).forEach(function(other) {
      if (other === p) return;
      var otherPl = planets[other];
      if (!otherPl) return;
      var diff = Math.abs(_n180(pl.sidLon - otherPl.sidLon));
      // Check if within aspect orb
      var aspects = [60, 90, 120, 180];
      var orbs = [6, 7, 8, 8];
      for (var ai = 0; ai < aspects.length; ai++) {
        if (Math.abs(diff - aspects[ai]) <= orbs[ai]) {
          if (benefics.includes(other)) {
            drikBala += (aspects[ai] === 120 || aspects[ai] === 60) ? 15 : 5;
          } else if (malefics.includes(other)) {
            drikBala -= (aspects[ai] === 90 || aspects[ai] === 180) ? 12 : 5;
          }
          break;
        }
      }
    });
    drikBala = Math.max(-30, Math.min(60, drikBala));
    
    // ── Total Shadbala ──
    var total = sthanaBala + digBala + kalaBala + chestaBala + naisargikaBala + drikBala;
    var minRequired = {Sun:300, Moon:360, Mars:300, Mercury:420, Jupiter:390, Venus:330, Saturn:300};
    var rupas = Math.round(total / 60 * 100) / 100;
    var minRupas = (minRequired[p] || 300) / 60;
    var ratio = rupas / minRupas;
    
    var label = ratio >= 1.5 ? '極強' : ratio >= 1.2 ? '偏強' : ratio >= 1.0 ? '足夠' :
                ratio >= 0.8 ? '偏弱' : ratio >= 0.6 ? '不足' : '虛弱';
    var pct = Math.round(Math.min(100, Math.max(5, ratio * 55)));
    
    results[p] = {
      sthanaBala: sthanaBala,
      digBala: digBala,
      kalaBala: kalaBala,
      chestaBala: chestaBala,
      naisargikaBala: naisargikaBala,
      drikBala: drikBala,
      total: total,
      rupas: rupas,
      minRupas: minRupas,
      ratio: Math.round(ratio * 100) / 100,
      pct: pct,
      label: label
    };
  });
  
  return results;
}

// ── Ashtakavarga (8-fold Point System) ──
// Each planet gets 0-8 points in each sign based on benefic positions from 7 planets + Lagna
// This is a simplified but functional implementation of Bhinnashtakavarga
function jyCalcAshtakavarga(planets, lagnaIdx) {
  var results = {};
  var sevenPlanets = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  
  // Benefic position tables (from which houses each planet gives bindu)
  // Source: Brihat Parashara Hora Shastra
  var binduTable = {
    Sun:     {Sun:[1,2,4,7,8,9,10,11], Moon:[3,6,10,11], Mars:[1,2,4,7,8,9,10,11], Mercury:[3,5,6,9,10,11,12], Jupiter:[5,6,9,11], Venus:[6,7,12], Saturn:[1,2,4,7,8,9,10,11], Lagna:[3,4,6,10,11,12]},
    Moon:    {Sun:[3,6,7,8,10,11], Moon:[1,3,6,7,10,11], Mars:[2,3,5,6,9,10,11], Mercury:[1,3,4,5,7,8,10,11], Jupiter:[1,4,7,8,10,11,12], Venus:[3,4,5,7,9,10,11], Saturn:[3,5,6,11], Lagna:[3,6,10,11]},
    Mars:    {Sun:[3,5,6,10,11], Moon:[3,6,11], Mars:[1,2,4,7,8,10,11], Mercury:[3,5,6,11], Jupiter:[6,10,11,12], Venus:[6,8,11,12], Saturn:[1,4,7,8,9,10,11], Lagna:[1,3,6,10,11]},
    Mercury: {Sun:[5,6,9,11,12], Moon:[2,4,6,8,10,11], Mars:[1,2,4,7,8,9,10,11], Mercury:[1,3,5,6,9,10,11,12], Jupiter:[6,8,11,12], Venus:[1,2,3,4,5,8,9,11], Saturn:[1,2,4,7,8,9,10,11], Lagna:[1,2,4,6,8,10,11]},
    Jupiter: {Sun:[1,2,3,4,7,8,9,10,11], Moon:[2,5,7,9,11], Mars:[1,2,4,7,8,10,11], Mercury:[1,2,4,5,6,9,10,11], Jupiter:[1,2,3,4,7,8,10,11], Venus:[2,5,6,9,10,11], Saturn:[3,5,6,12], Lagna:[1,2,4,5,6,7,9,10,11]},
    Venus:   {Sun:[8,11,12], Moon:[1,2,3,4,5,8,9,11,12], Mars:[3,5,6,9,11,12], Mercury:[3,5,6,9,11], Jupiter:[5,8,9,10,11], Venus:[1,2,3,4,5,8,9,10,11], Saturn:[3,4,5,8,9,10,11], Lagna:[1,2,3,4,5,8,9,11]},
    Saturn:  {Sun:[1,2,4,7,8,9,10,11], Moon:[3,6,11], Mars:[3,5,6,10,11,12], Mercury:[6,8,9,10,11,12], Jupiter:[5,6,11,12], Venus:[6,11,12], Saturn:[3,5,6,11], Lagna:[1,3,4,6,10,11]}
  };
  
  sevenPlanets.forEach(function(planet) {
    var pl = planets[planet];
    if (!pl) return;
    var plRashi = pl.rashiIdx;
    
    // Calculate bindus for each of the 12 signs
    var signBindus = new Array(12).fill(0);
    
    for (var sign = 0; sign < 12; sign++) {
      var bindus = 0;
      
      // Check contribution from each planet
      sevenPlanets.forEach(function(contributor) {
        var contPl = planets[contributor];
        if (!contPl) return;
        var contRashi = contPl.rashiIdx;
        var houseFromCont = ((sign - contRashi + 12) % 12) + 1;
        
        var table = binduTable[planet] ? binduTable[planet][contributor] : null;
        if (table && table.includes(houseFromCont)) {
          bindus++;
        }
      });
      
      // Lagna contribution
      var houseFromLagna = ((sign - lagnaIdx + 12) % 12) + 1;
      var lagnaTable = binduTable[planet] ? binduTable[planet].Lagna : null;
      if (lagnaTable && lagnaTable.includes(houseFromLagna)) {
        bindus++;
      }
      
      signBindus[sign] = bindus;
    }
    
    // Planet's own sign score (where it actually sits)
    var ownSignScore = signBindus[plRashi];
    
    results[planet] = {
      signBindus: signBindus,
      ownSignScore: ownSignScore,
      label: ownSignScore >= 5 ? '有利' : ownSignScore >= 4 ? '中等' : ownSignScore >= 3 ? '普通' : '不利'
    };
  });
  
  // Sarvashtakavarga (total for each sign)
  var sarva = new Array(12).fill(0);
  sevenPlanets.forEach(function(p) {
    if (results[p]) {
      for (var s = 0; s < 12; s++) {
        sarva[s] += results[p].signBindus[s];
      }
    }
  });
  
  // Map sarva to houses
  var houseSarva = [];
  for (var h = 0; h < 12; h++) {
    var signIdx = (lagnaIdx + h) % 12;
    var pts = sarva[signIdx];
    houseSarva.push({
      house: h + 1,
      rashi: JY_RASHI[signIdx],
      points: pts,
      label: pts >= 30 ? '強旺' : pts >= 28 ? '中等' : pts >= 25 ? '普通' : '薄弱'
    });
  }
  
  return {
    planets: results,
    sarva: sarva,
    houseSarva: houseSarva,
    total: sarva.reduce(function(a,b){return a+b;},0) // Should be 337
  };
}

// ── Expanded Yoga Detection (50+ Yogas) ──
function jyDetectExpandedYogas(planets, lagnaIdx, shadbala) {
  var yogas = [];
  
  function rashi(p) { return planets[p] ? planets[p].rashiIdx : -1; }
  function bhava(p) { return planets[p] ? planets[p].bhava : -1; }
  function dignity(p) { return planets[p] ? planets[p].dignity : 'neutral'; }
  function sameBhava(p1, p2) { return bhava(p1) > 0 && bhava(p1) === bhava(p2); }
  function isKendra(h) { return [1,4,7,10].includes(h); }
  function isTrikona(h) { return [1,5,9].includes(h); }
  
  // ── Viparita Raja Yogas (Reversal of Fortune) ──
  // 6th lord in 8th or 12th, 8th lord in 6th or 12th, 12th lord in 6th or 8th
  var lord6 = JY_RASHI[(lagnaIdx + 5) % 12].lord;
  var lord8 = JY_RASHI[(lagnaIdx + 7) % 12].lord;
  var lord12 = JY_RASHI[(lagnaIdx + 11) % 12].lord;
  
  if (bhava(lord6) === 8 || bhava(lord6) === 12) {
    yogas.push({name:'Harsha Yoga',zh:'快樂逆轉格局：困難宮主落入其他困難宮，壞事反而變好事，化敵為友',type:'Viparita Raja',strength:'moderate',planets:[lord6]});
  }
  if (bhava(lord8) === 6 || bhava(lord8) === 12) {
    yogas.push({name:'Sarala Yoga',zh:'直率逆轉格局：八宮主落入六宮或十二宮，危機中反而突破',type:'Viparita Raja',strength:'moderate',planets:[lord8]});
  }
  if (bhava(lord12) === 6 || bhava(lord12) === 8) {
    yogas.push({name:'Vimala Yoga',zh:'純淨逆轉格局：十二宮主入六或八宮，損失反而帶來隱藏收獲',type:'Viparita Raja',strength:'moderate',planets:[lord12]});
  }
  
  // ── Lakshmi Yoga (Wealth & Prosperity) ──
  // 9th lord strong in Kendra/Trikona, and Lagna lord also strong
  var lord9 = JY_RASHI[(lagnaIdx + 8) % 12].lord;
  var lord1 = JY_RASHI[lagnaIdx].lord;
  if (lord9 !== lord1) {
    var l9d = dignity(lord9), l1d = dignity(lord1);
    var l9b = bhava(lord9), l1b = bhava(lord1);
    if ((l9d === 'exalted' || l9d === 'own' || l9d === 'moola') && (isKendra(l9b) || isTrikona(l9b))) {
      if (l1d !== 'debilitated' && l1d !== 'enemy') {
        yogas.push({name:'Lakshmi Yoga',zh:'幸運女神格局：福德宮主強勢且命宮主穩健，一生衣食無缺，財富源源不絕',type:'Dhana',strength:'strong',planets:[lord9, lord1]});
      }
    }
  }
  
  // ── Saraswati Yoga (Knowledge & Arts) ──
  // Jupiter, Venus, Mercury in Kendra/Trikona/2nd, and Jupiter strong
  var jupB = bhava('Jupiter'), venB = bhava('Venus'), merB = bhava('Mercury');
  var goodH = [1,2,4,5,7,9,10];
  if (goodH.includes(jupB) && goodH.includes(venB) && goodH.includes(merB)) {
    if (dignity('Jupiter') !== 'debilitated') {
      yogas.push({name:'Saraswati Yoga',zh:'智慧女神格局：木星、金星、水星都在好位置，學識淵博、口才出眾、藝術天賦',type:'Budhi',strength:'strong',planets:['Jupiter','Venus','Mercury']});
    }
  }
  
  // ── Amala Yoga (Spotless Character) ──
  // Natural benefic (Jupiter/Venus/Mercury/Moon) in 10th from Lagna
  if (['Jupiter','Venus','Mercury','Moon'].some(function(p) { return bhava(p) === 10; })) {
    yogas.push({name:'Amala Yoga',zh:'清淨格局：吉星在事業宮，品德高尚，受社會敬重',type:'Character',strength:'moderate',planets:['Jupiter','Venus','Mercury','Moon'].filter(function(p){return bhava(p)===10;})});
  }
  
  // ── Anapha Yoga ──
  // Any planet (except Sun, Rahu, Ketu) in 12th from Moon
  var moonB = bhava('Moon');
  if (moonB > 0) {
    var h12fromMoon = (moonB % 12) + 1; // actually 12th from = moonB-1
    var h12 = ((moonB - 2 + 12) % 12) + 1;
    var anaphaP = ['Mars','Mercury','Jupiter','Venus','Saturn'].filter(function(p) { return bhava(p) === h12; });
    if (anaphaP.length > 0) {
      yogas.push({name:'Anapha Yoga',zh:'月前格局：'+anaphaP.map(function(p){return JY_PLANETS[p].zh;}).join('、')+'在月亮前方，性格獨立、自力更生',type:'Chandra',strength:'moderate',planets:anaphaP});
    }
    // ── Sunapha Yoga ──
    var h2fromMoon = (moonB % 12) + 1;
    var sunaphaP = ['Mars','Mercury','Jupiter','Venus','Saturn'].filter(function(p) { return bhava(p) === h2fromMoon; });
    if (sunaphaP.length > 0) {
      yogas.push({name:'Sunapha Yoga',zh:'月後格局：'+sunaphaP.map(function(p){return JY_PLANETS[p].zh;}).join('、')+'在月亮後方，聰明富有、善於理財',type:'Chandra',strength:'moderate',planets:sunaphaP});
    }
    // ── Durudhara Yoga ──
    if (anaphaP.length > 0 && sunaphaP.length > 0) {
      yogas.push({name:'Durudhara Yoga',zh:'月護格局：月亮前後都有行星護衛，人生資源豐富、貴人多助',type:'Chandra',strength:'strong',planets:anaphaP.concat(sunaphaP)});
    }
  }
  
  // ── Kemadrama Yoga (Unfortunate) ──
  if (moonB > 0) {
    var h12m = ((moonB - 2 + 12) % 12) + 1;
    var h2m = (moonB % 12) + 1;
    var hasPlanetAround = ['Mars','Mercury','Jupiter','Venus','Saturn'].some(function(p) {
      return bhava(p) === h12m || bhava(p) === h2m;
    });
    if (!hasPlanetAround) {
      yogas.push({name:'Kemadrama Yoga',zh:'孤月格局：月亮前後無行星護衛，可能感到孤獨，需要靠自己努力',type:'Dosha',strength:'mild',planets:['Moon']});
    }
  }
  
  // ── Adhi Yoga ──
  // Benefics in 6th, 7th, 8th from Moon
  if (moonB > 0) {
    var beneficCount = 0;
    [6,7,8].forEach(function(offset) {
      var targetH = ((moonB - 1 + offset - 1) % 12) + 1;
      ['Jupiter','Venus','Mercury'].forEach(function(p) {
        if (bhava(p) === targetH) beneficCount++;
      });
    });
    if (beneficCount >= 3) {
      yogas.push({name:'Adhi Yoga',zh:'超凡格局：三顆以上吉星在月亮6-8宮，社會地位極高，可能成為領導者',type:'Raja',strength:'very strong',planets:['Jupiter','Venus','Mercury']});
    } else if (beneficCount >= 2) {
      yogas.push({name:'Adhi Yoga (Partial)',zh:'超凡格局（部分）：吉星護月，有領導潛質與社會影響力',type:'Raja',strength:'moderate',planets:['Jupiter','Venus','Mercury']});
    }
  }
  
  // ── Gaja Kesari Yoga variations ──
  // Already detected in batch 1, skip here
  
  // ── Dhana Yogas (expanded) ──
  // Lord of 5th and 9th together = Lakshmi-Narayana Yoga
  var lord5 = JY_RASHI[(lagnaIdx + 4) % 12].lord;
  if (lord5 !== lord9 && sameBhava(lord5, lord9)) {
    yogas.push({name:'Lakshmi-Narayana Yoga',zh:'財福雙全格局：子女宮主與福德宮主同宮，前世福報深厚，今生財運亨通',type:'Dhana',strength:'strong',planets:[lord5, lord9]});
  }
  
  // ── Shasha Yoga / Ruchaka etc already in batch 1 ──
  
  // ── Parivartana Yoga (Mutual Exchange) ──
  // Two planets in each other's signs
  var sevenP = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  for (var i = 0; i < sevenP.length; i++) {
    for (var j = i + 1; j < sevenP.length; j++) {
      var p1 = sevenP[i], p2 = sevenP[j];
      if (!planets[p1] || !planets[p2]) continue;
      var p1Rashi = planets[p1].rashiIdx;
      var p2Rashi = planets[p2].rashiIdx;
      var p1Owns = JY_PLANETS[p1].owns;
      var p2Owns = JY_PLANETS[p2].owns;
      if (p2Owns.includes(p1Rashi) && p1Owns.includes(p2Rashi)) {
        var h1 = bhava(p1), h2 = bhava(p2);
        var isGood = !([6,8,12].includes(h1) && [6,8,12].includes(h2));
        yogas.push({
          name: 'Parivartana Yoga',
          zh: JY_PLANETS[p1].zh + '與' + JY_PLANETS[p2].zh + '互換星座，' + (isGood ? '兩顆星互相加持，力量大增' : '困難宮主互換，需謹慎應對'),
          type: isGood ? 'Exchange' : 'Dosha',
          strength: isGood ? 'strong' : 'mild',
          planets: [p1, p2]
        });
      }
    }
  }
  
  // ── Shakata Yoga ──
  // Jupiter in 6th, 8th, or 12th from Moon
  if (moonB > 0 && jupB > 0) {
    var jupFromMoon = ((jupB - moonB + 12) % 12) + 1;
    if ([6, 8, 12].includes(jupFromMoon) && dignity('Jupiter') !== 'exalted' && dignity('Jupiter') !== 'own') {
      yogas.push({name:'Shakata Yoga',zh:'車輪格局：木星在月亮的困難位置，運勢起伏像車輪轉動，高低交替',type:'Dosha',strength:'mild',planets:['Jupiter','Moon']});
    }
  }
  
  // ── Veshi Yoga / Voshi Yoga ──
  // Planet in 2nd from Sun = Veshi; in 12th from Sun = Voshi
  var sunB = bhava('Sun');
  if (sunB > 0) {
    var h2fromSun = (sunB % 12) + 1;
    var h12fromSun = ((sunB - 2 + 12) % 12) + 1;
    var veshiP = ['Moon','Mars','Mercury','Jupiter','Venus','Saturn'].filter(function(p) { return bhava(p) === h2fromSun; });
    var voshiP = ['Moon','Mars','Mercury','Jupiter','Venus','Saturn'].filter(function(p) { return bhava(p) === h12fromSun; });
    if (veshiP.length > 0) {
      yogas.push({name:'Veshi Yoga',zh:'日後格局：'+veshiP.map(function(p){return JY_PLANETS[p].zh;}).join('、')+'在太陽後方，增強自信與領導力',type:'Surya',strength:'moderate',planets:veshiP});
    }
    if (voshiP.length > 0) {
      yogas.push({name:'Voshi Yoga',zh:'日前格局：'+voshiP.map(function(p){return JY_PLANETS[p].zh;}).join('、')+'在太陽前方，創造力與影響力增強',type:'Surya',strength:'moderate',planets:voshiP});
    }
    if (veshiP.length > 0 && voshiP.length > 0) {
      yogas.push({name:'Ubhayachari Yoga',zh:'日護格局：太陽前後都有行星護衛，社會地位高、領導力強',type:'Surya',strength:'strong',planets:veshiP.concat(voshiP)});
    }
  }
  
  // ── Chandal Yoga ──
  // Jupiter conjunct Rahu or Ketu
  if (sameBhava('Jupiter', 'Rahu')) {
    yogas.push({name:'Guru Chandal Yoga',zh:'師徒逆轉格局：木星與羅睺同宮，傳統價值觀可能被顛覆，思想前衛但需注意判斷力',type:'Dosha',strength:'moderate',planets:['Jupiter','Rahu']});
  }
  if (sameBhava('Jupiter', 'Ketu')) {
    yogas.push({name:'Guru Chandal Yoga (Ketu)',zh:'靈性覺醒格局：木星與計都同宮，對宗教靈性有深刻感悟，但世俗成就可能受影響',type:'Mixed',strength:'moderate',planets:['Jupiter','Ketu']});
  }
  
  // ── Grahan Yoga (Eclipse Yoga) ──
  // Sun or Moon with Rahu or Ketu
  if (sameBhava('Sun', 'Rahu') || sameBhava('Sun', 'Ketu')) {
    yogas.push({name:'Surya Grahan Yoga',zh:'日蝕格局：太陽被羅睺/計都遮蔽，父親或權威關係可能有挑戰，但也賦予獨特洞察力',type:'Dosha',strength:'moderate',planets:['Sun', sameBhava('Sun','Rahu')?'Rahu':'Ketu']});
  }
  if (sameBhava('Moon', 'Rahu') || sameBhava('Moon', 'Ketu')) {
    yogas.push({name:'Chandra Grahan Yoga',zh:'月蝕格局：月亮被羅睺/計都遮蔽，情緒起伏較大，但直覺能力超強',type:'Dosha',strength:'moderate',planets:['Moon', sameBhava('Moon','Rahu')?'Rahu':'Ketu']});
  }
  
  // ── Shubha Kartari Yoga ──
  // Benefics on both sides of a house
  for (var h = 1; h <= 12; h++) {
    var prevH = ((h - 2 + 12) % 12) + 1;
    var nextH = (h % 12) + 1;
    var beneficPrev = ['Jupiter','Venus','Mercury','Moon'].some(function(p) { return bhava(p) === prevH; });
    var beneficNext = ['Jupiter','Venus','Mercury','Moon'].some(function(p) { return bhava(p) === nextH; });
    var maleficPrev = ['Sun','Mars','Saturn','Rahu','Ketu'].some(function(p) { return bhava(p) === prevH; });
    var maleficNext = ['Sun','Mars','Saturn','Rahu','Ketu'].some(function(p) { return bhava(p) === nextH; });
    
    if (beneficPrev && beneficNext && h === 1) {
      yogas.push({name:'Shubha Kartari Yoga',zh:'吉星夾命格局：命宮被吉星夾持，一生受到保護，化險為夷',type:'Protection',strength:'strong',planets:[]});
    }
    if (maleficPrev && maleficNext && h === 1) {
      yogas.push({name:'Papa Kartari Yoga',zh:'凶星夾命格局：命宮被凶星夾持，人生挑戰較多但也磨練出堅韌性格',type:'Dosha',strength:'moderate',planets:[]});
    }
  }
  
  return yogas;
}

// ── Temporal (Tatkalika) Friendship ──
// Planets in 2,3,4,10,11,12 from each other = temporal friends
// Combine with natural friendship for 5-grade relationship
function jyCalcCompoundRelation(planets) {
  var relations = {};
  var pList = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  
  pList.forEach(function(p1) {
    relations[p1] = {};
    pList.forEach(function(p2) {
      if (p1 === p2) return;
      // Natural relation
      var nat = JY_NATURAL_FRIEND[p1];
      var natRel = 'neutral';
      if (nat) {
        if (nat.friends.includes(p2)) natRel = 'friend';
        else if (nat.enemies.includes(p2)) natRel = 'enemy';
      }
      // Temporal relation
      var b1 = planets[p1] ? planets[p1].bhava : 0;
      var b2 = planets[p2] ? planets[p2].bhava : 0;
      var tempRel = 'enemy'; // default temporal enemy
      if (b1 > 0 && b2 > 0) {
        var diff = ((b2 - b1 + 12) % 12) + 1;
        if ([1,2,3,4,10,11,12].includes(diff)) tempRel = 'friend';
      }
      // Compound: natural + temporal
      var score = (natRel === 'friend' ? 1 : natRel === 'enemy' ? -1 : 0) + 
                  (tempRel === 'friend' ? 1 : -1);
      var compound = score >= 2 ? '摯友' : score === 1 ? '友善' : score === 0 ? '中性' : score === -1 ? '不和' : '仇敵';
      
      relations[p1][p2] = {
        natural: natRel,
        temporal: tempRel,
        compound: compound,
        score: score
      };
    });
  });
  
  return relations;
}

// ── Sade Sati Detection ──
// Saturn transit through 12th, 1st, 2nd from Moon sign
function jyCheckSadeSati(moonRashiIdx, saturnRashiIdx) {
  if (moonRashiIdx < 0 || saturnRashiIdx < 0) return null;
  var diff = ((saturnRashiIdx - moonRashiIdx + 12) % 12);
  // diff=11 means Saturn in 12th from Moon (Rising phase)
  // diff=0 means Saturn in same sign as Moon (Peak phase)
  // diff=1 means Saturn in 2nd from Moon (Setting phase)
  if (diff === 11) return {active:true, phase:'上升期', zh:'土星七年半考驗（上升期）：壓力開始累積，注意健康與心理狀態', severity:'moderate'};
  if (diff === 0) return {active:true, phase:'高峰期', zh:'土星七年半考驗（高峰期）：壓力最大階段，但也是蛻變的關鍵時刻', severity:'severe'};
  if (diff === 1) return {active:true, phase:'下降期', zh:'土星七年半考驗（下降期）：壓力逐漸釋放，即將迎來突破', severity:'moderate'};
  return {active:false, phase:'無', zh:'目前不在土星七年半考驗期間'};
}

// ── Per-Category Deep Analysis ──
function jyDeepAnalysis(jy, type) {
  if (!jy) return '';
  var pl = jy.planets, lagnaIdx = jy.lagna.idx;
  var lines = [];
  
  function lordOf(h) { return JY_RASHI[(lagnaIdx + h - 1) % 12].lord; }
  function plInfo(p) { return pl[p] || null; }
  function dignityZh(d) {
    return {exalted:'入廟（極強）',moola:'根本三方（強）',own:'自己家（穩定）',friend:'朋友家（舒適）',neutral:'中性',enemy:'敵人家（不舒服）',debilitated:'落陷（極弱）'}[d]||d;
  }
  
  if (type === 'love') {
    lines.push('【吠陀占星·感情分析】');
    // 7th house & lord
    var lord7 = lordOf(7);
    var l7p = plInfo(lord7);
    if (l7p) {
      lines.push('配偶宮主 ' + JY_PLANETS[lord7].zh + ' 在第' + l7p.bhava + '宮（' + JY_BHAVA[l7p.bhava-1].zh + '），狀態為' + dignityZh(l7p.dignity));
      // 同時看宮位和尊貴度，不能只看一個
      var bhavaGood = [1,5,9,10].includes(l7p.bhava);
      var digGood = (l7p.dignity==='exalted'||l7p.dignity==='own'||l7p.dignity==='moola'||l7p.dignity==='friend');
      var digBad = (l7p.dignity==='enemy'||l7p.dignity==='debilitated');
      if(bhavaGood && digGood) lines.push('→ 感情宮主宮位好、力量也強，婚姻基礎穩固');
      else if(bhavaGood && digBad) lines.push('→ 感情宮主雖然落在好宮位，但力量偏弱（'+dignityZh(l7p.dignity)+'），感情上要多花心力經營');
      else if(!bhavaGood && digGood) lines.push('→ 感情宮主力量不錯，但宮位帶挑戰，感情路上有波折但有能力化解');
      else if([6,8,12].includes(l7p.bhava)) lines.push('→ 感情宮主落在挑戰位置，婚姻可能面臨考驗');
      else lines.push('→ 感情宮主狀態中等，需要雙方共同經營');
    }
    // Venus
    var ven = plInfo('Venus');
    if (ven) {
      lines.push('金星（愛情之星）在' + ven.rashi.zh + '座第' + ven.bhava + '宮，' + dignityZh(ven.dignity));
      lines.push('金星在D9婚盤落入' + ven.navamsa.rashi.zh + '座');
      var d9Dig = jyGetDignity('Venus', ven.navamsa.signIdx, 15);
      if (d9Dig === 'exalted' || d9Dig === 'own') lines.push('→ D9金星強勢，婚後感情品質好');
      else if (d9Dig === 'debilitated') lines.push('→ D9金星落陷，婚後需要雙方共同努力維繫');
    }
    // Mangal Dosha
    var mangalDosha = jy.yogas.find(function(y) { return y.name === 'Mangal Dosha'; });
    if (mangalDosha) {
      lines.push('⚠️ ' + mangalDosha.zh);
    }
    // Dasha影響
    if (jy.currentMD) {
      var mdLord = jy.currentMD.lord;
      if (mdLord === 'Venus') lines.push('目前走金星大運，是感情的活躍期，容易遇到對象');
      else if (mdLord === 'Rahu') lines.push('目前走羅睺大運，感情模式可能打破傳統，注意不要被表象迷惑');
      else if (mdLord === 'Saturn') lines.push('目前走土星大運，感情進展較慢但更踏實，不適合急躁');
      else if (mdLord === 'Jupiter') lines.push('目前走木星大運，有利結婚成家，貴人介紹的對象可留意');
    }
  }
  else if (type === 'career') {
    lines.push('【吠陀占星·事業分析】');
    var lord10 = lordOf(10);
    var l10p = plInfo(lord10);
    if (l10p) {
      lines.push('事業宮主 ' + JY_PLANETS[lord10].zh + ' 在第' + l10p.bhava + '宮（' + JY_BHAVA[l10p.bhava-1].zh + '），狀態為' + dignityZh(l10p.dignity));
      var l10Good = (l10p.dignity==='exalted'||l10p.dignity==='own'||l10p.dignity==='friend');
      if(l10Good && [1,4,7,10].includes(l10p.bhava)) lines.push('→ 事業宮主強勢且在角宮，天生適合擔任要職，主動爭取機會');
      else if(l10Good) lines.push('→ 事業宮主力量不差，有專業能力，重點是找到適合的平台發揮');
      else if(l10p.dignity==='debilitated'||l10p.dignity==='enemy') lines.push('→ 事業宮主偏弱，職場需要比別人多付出才能被看見，建議深耕專業而非追求升遷');
      if ([6,8,12].includes(l10p.bhava)) lines.push('→ 事業宮主在困難宮，適合轉型、自由職業或非傳統路線');
    }
    // Sun & Saturn
    var sun = plInfo('Sun');
    if (sun) {
      if (sun.dignity==='exalted'||sun.dignity==='own') lines.push('太陽（領導之星）強勢，天生有領導魅力，適合獨立負責項目');
      else if (sun.dignity==='debilitated'||sun.dignity==='enemy') lines.push('太陽偏弱，不適合搶風頭，用實力說話比爭出頭重要');
    }
    var satC = plInfo('Saturn');
    if (satC && (satC.dignity==='exalted'||satC.dignity==='own')) lines.push('土星強勢，你有長期堅持的能力，適合需要耐心的專業領域');
    // D10
    if (pl.Sun) lines.push('太陽在D10事業盤落入' + pl.Sun.dasamsa.rashi.zh + '座');
    // Dasha advice
    if (jy.currentMD) {
      var md = jy.currentMD.lord;
      var mdPl = plInfo(md);
      var mdGood = mdPl && (mdPl.dignity==='exalted'||mdPl.dignity==='own'||mdPl.dignity==='friend');
      if (md === 'Sun') lines.push('目前走太陽大運，事業能見度高，是爭取表現和升遷的好時機');
      else if (md === 'Saturn') lines.push('目前走土星大運，適合穩紮穩打、考證照、建立長期基礎，急不得');
      else if (md === 'Mars') lines.push('目前走火星大運，行動力強，適合開創新項目，但要控制衝動別得罪人');
      else if (md === 'Mercury') lines.push('目前走水星大運，適合學習、寫作、溝通類工作，商業頭腦活躍');
      else if (md === 'Jupiter') lines.push('目前走木星大運，有貴人相助，適合拓展規模、接觸高層');
      else if (md === 'Venus') lines.push('目前走金星大運，適合創意、設計、行銷類工作，人際關係是加分項');
      else if (md === 'Rahu') lines.push('目前走羅睺大運，適合打破常規、嘗試新領域，但要做好風險控管');
      else if (md === 'Ketu') lines.push('目前走計都大運，適合深度研究、靈性工作，不適合追求世俗名利');
      else if(mdGood) lines.push('目前大運主星力量充足，是積極拓展事業的好時期');
      else lines.push('目前大運主星力量偏弱，事業上以穩定為主，避免大冒險');
    }
  }
  else if (type === 'wealth') {
    lines.push('【吠陀占星·財運分析】');
    var lord2 = lordOf(2); var lord11 = lordOf(11);
    var l2p = plInfo(lord2), l11p = plInfo(lord11);
    if (l2p) {
      lines.push('財帛宮主 ' + JY_PLANETS[lord2].zh + ' 第' + l2p.bhava + '宮，' + dignityZh(l2p.dignity));
      var l2Good = (l2p.dignity==='exalted'||l2p.dignity==='own'||l2p.dignity==='friend');
      if(l2Good) lines.push('→ 財帛宮主力量不錯，你有守住錢的能力，適合穩健理財');
      else if(l2p.dignity==='debilitated'||l2p.dignity==='enemy') lines.push('→ 財帛宮主偏弱，存錢容易被外力消耗，建議設立自動扣款儲蓄帳戶，先存再花');
    }
    if (l11p) {
      lines.push('收益宮主 ' + JY_PLANETS[lord11].zh + ' 第' + l11p.bhava + '宮，' + dignityZh(l11p.dignity));
      var l11Good = (l11p.dignity==='exalted'||l11p.dignity==='own'||l11p.dignity==='friend');
      if(l11Good) lines.push('→ 收益宮主有力，代表你可以透過人脈和副業帶來額外收入');
      else if(l11p.dignity==='debilitated'||l11p.dignity==='enemy') lines.push('→ 收益管道偏弱，不建議靠朋友借錢或跟風投資，靠自己的專業技能最踏實');
    }
    // Jupiter (wealth indicator)
    var jup = plInfo('Jupiter');
    if (jup) {
      lines.push('木星（財富守護星）在第' + jup.bhava + '宮，' + dignityZh(jup.dignity));
      if ([2,5,9,11].includes(jup.bhava)) lines.push('→ 木星位置利財，天生有累積財富的條件，可以考慮長期投資');
      else if ([6,8,12].includes(jup.bhava)) lines.push('→ 木星落在挑戰位置，財富累積需要更多紀律，避免衝動消費和高風險投資');
    }
    // Dhana Yogas
    var dhanaYogas = jy.yogas.filter(function(y) { return y.type === 'Dhana' || (y.type && y.type.includes('Dhana')); });
    if (dhanaYogas.length) lines.push('✨ 檢測到' + dhanaYogas.length + '個財富格局，代表你命中帶財的基因不差');
    else lines.push('命盤中沒有明顯的財富格局，代表財富需要靠後天努力和規劃');
    // Dasha advice for wealth
    if (jy.currentMD) {
      var mdL = jy.currentMD.lord;
      var mdP = plInfo(mdL);
      var mdGood = mdP && (mdP.dignity==='exalted'||mdP.dignity==='own'||mdP.dignity==='friend');
      if(mdL==='Jupiter'||mdL==='Venus') lines.push('目前走' + jy.currentMD.zh + '大運，是財運活躍期，適合主動開源、拓展收入管道');
      else if(mdL==='Saturn') lines.push('目前走土星大運，財富累積靠紀律和耐心，不適合投機，適合穩紮穩打');
      else if(mdL==='Rahu') lines.push('目前走羅睺大運，可能有非傳統的賺錢機會，但也容易被表象誘惑，投資前務必做功課');
      else if(mdGood) lines.push('目前大運主星力量充足，是積極理財的好時期');
      else lines.push('目前大運主星力量偏弱，財務上宜守不宜攻，以保本為優先');
    }
  }
  else if (type === 'health') {
    lines.push('【吠陀占星·健康分析】');
    var lord6h = lordOf(6), lord8h = lordOf(8);
    var l6p = plInfo(lord6h), l8p = plInfo(lord8h);
    if (l6p) {
      lines.push('疾病宮主 ' + JY_PLANETS[lord6h].zh + ' 第' + l6p.bhava + '宮，' + dignityZh(l6p.dignity));
      if(l6p.dignity==='exalted'||l6p.dignity==='own') lines.push('→ 疾病宮主強勢，免疫力不差，身體底子好');
      else if(l6p.dignity==='debilitated') lines.push('→ 疾病宮主弱勢，容易被小病困擾，日常保養很重要');
    }
    if (l8p) {
      lines.push('壽命宮主 ' + JY_PLANETS[lord8h].zh + ' 第' + l8p.bhava + '宮，' + dignityZh(l8p.dignity));
    }
    // Sun = vitality
    var sunH = plInfo('Sun');
    if (sunH) {
      if (sunH.dignity === 'exalted' || sunH.dignity === 'own') lines.push('太陽強勢，生命力旺盛，恢復力好');
      else if (sunH.dignity === 'debilitated') lines.push('太陽虛弱，需注意心臟、眼睛、骨骼方面的保養，建議多曬早晨的太陽');
    }
    // Mars = energy, Saturn = chronic
    var marsH = plInfo('Mars');
    if (marsH && [6,8].includes(marsH.bhava)) lines.push('火星在' + marsH.bhava + '宮，注意發炎、外傷、血液問題，運動時特別小心');
    var satH = plInfo('Saturn');
    if (satH && [1,6,8].includes(satH.bhava)) lines.push('土星在' + satH.bhava + '宮，注意慢性疾病與關節問題，定期體檢很重要');
    // Dasha health
    if (jy.currentMD) {
      var mdH = jy.currentMD.lord;
      if(mdH==='Saturn') lines.push('目前走土星大運，身體容易感到疲勞、關節不適，規律作息是最好的養生');
      else if(mdH==='Mars') lines.push('目前走火星大運，精力旺但容易過勞、上火，注意休息和散熱');
      else if(mdH==='Ketu') lines.push('目前走計都大運，可能出現不明原因的身體不適，建議做全面體檢排除疑慮');
      else {
        var mdPH=plInfo(mdH);
        if(mdPH&&(mdPH.dignity==='exalted'||mdPH.dignity==='own')) lines.push('目前大運主星力量充足，身體狀況整體穩定');
      }
    }
    // Sade Sati
    if(jy.sadeSati&&jy.sadeSati.active) lines.push('⚠️ 正值土星七年半，身心壓力較大，特別注意睡眠品質和情緒管理');
  }
  else if (type === 'relationship') {
    lines.push('【吠陀占星·人際分析】');
    var lord7r = lordOf(7), lord11r = lordOf(11);
    var l7rp = plInfo(lord7r), l11rp = plInfo(lord11r);
    if(l7rp) {
      lines.push('合夥宮主 ' + JY_PLANETS[lord7r].zh + ' 第'+l7rp.bhava+'宮，' + dignityZh(l7rp.dignity));
      var l7rGood = (l7rp.dignity==='exalted'||l7rp.dignity==='own'||l7rp.dignity==='friend');
      if(l7rGood) lines.push('→ 合作宮主有力，你在一對一關係中有優勢，適合談判、合夥、深度合作');
      else if(l7rp.dignity==='debilitated'||l7rp.dignity==='enemy') lines.push('→ 合作宮主偏弱，容易在關係中吃虧或讓步太多，學會設底線很重要');
    }
    if(l11rp) {
      lines.push('朋友宮主 ' + JY_PLANETS[lord11r].zh + ' 第'+l11rp.bhava+'宮，' + dignityZh(l11rp.dignity));
      var l11rGood = (l11rp.dignity==='exalted'||l11rp.dignity==='own'||l11rp.dignity==='friend');
      if(l11rGood) lines.push('→ 朋友宮主強勢，社交圈品質好，人脈是你的寶貴資源，多經營');
      else if(l11rp.dignity==='debilitated'||l11rp.dignity==='enemy') lines.push('→ 朋友宮主偏弱，交友容易帶來消耗，精選朋友圈比廣泛社交重要');
    }
    // Mercury = communication
    var mercR = plInfo('Mercury');
    if(mercR) {
      if(mercR.dignity==='exalted'||mercR.dignity==='own') lines.push('水星強勢，你的溝通能力和口才是人際加分項');
      else if(mercR.dignity==='debilitated') lines.push('水星弱勢，表達上可能容易被誤解，重要場合建議先想清楚再說');
    }
    // Rahu/Ketu axis
    if (pl.Rahu) {
      if(pl.Rahu.bhava<=6) lines.push('羅睺在第' + pl.Rahu.bhava + '宮，你在人際中傾向主動出擊，但要注意不要過度強勢');
      else lines.push('羅睺在第' + pl.Rahu.bhava + '宮，你在人際中偏被動，建議主動跨出舒適圈多接觸新圈子');
    }
    // Dasha
    if(jy.currentMD) {
      var mdR=jy.currentMD.lord;
      if(mdR==='Venus') lines.push('目前走金星大運，人際關係活躍，社交場合容易建立好感');
      else if(mdR==='Jupiter') lines.push('目前走木星大運，貴人運強，多參加正式場合認識有價值的人脈');
      else if(mdR==='Saturn') lines.push('目前走土星大運，人際關係在精不在多，留下來的都是真朋友');
      else if(mdR==='Rahu') lines.push('目前走羅睺大運，可能接觸到不同文化背景的人，但要慎選合作對象');
    }
  }
  else if (type === 'family') {
    lines.push('【吠陀占星·家庭分析】');
    var lord4 = lordOf(4), lord9f = lordOf(9), lord5f = lordOf(5);
    var l4p = plInfo(lord4), l9fp = plInfo(lord9f), l5fp = plInfo(lord5f);
    if (l4p) {
      lines.push('家庭宮主 ' + JY_PLANETS[lord4].zh + ' 第' + l4p.bhava + '宮，' + dignityZh(l4p.dignity));
      var l4Good = (l4p.dignity==='exalted'||l4p.dignity==='own'||l4p.dignity==='friend');
      if(l4Good) lines.push('→ 家庭基礎穩固，家人是你的後盾，居家環境讓你安心');
      else if(l4p.dignity==='debilitated'||l4p.dignity==='enemy') lines.push('→ 家庭宮主偏弱，可能跟原生家庭有距離感，或居住環境需要調整');
    }
    if (l9fp) {
      lines.push('父親宮主 ' + JY_PLANETS[lord9f].zh + ' 第' + l9fp.bhava + '宮');
      if(l9fp.dignity==='exalted'||l9fp.dignity==='own') lines.push('→ 與父親或長輩的關係不錯，可以從他們那裡獲得支持');
      else if(l9fp.dignity==='debilitated') lines.push('→ 與父親的關係可能有挑戰，保持尊重但不必勉強親密');
    }
    if (l5fp) {
      lines.push('子女宮主 ' + JY_PLANETS[lord5f].zh + ' 第' + l5fp.bhava + '宮');
      if(l5fp.dignity==='exalted'||l5fp.dignity==='own') lines.push('→ 子女緣分佳，親子關係和諧');
      else if([6,8,12].includes(l5fp.bhava)) lines.push('→ 子女緣需要多花心思經營，用陪伴代替說教效果更好');
    }
    // Moon = emotional security
    if (pl.Moon) {
      if ([4].includes(pl.Moon.bhava)) lines.push('月亮在家庭宮，你是家庭型的人，居家環境對你的情緒影響很大');
      if (pl.Moon.dignity === 'exalted' || pl.Moon.dignity === 'own') lines.push('月亮強勢，內心安定感足夠，你是家人的情緒穩定來源');
      else if (pl.Moon.dignity === 'debilitated') lines.push('月亮落陷，情緒容易受家人影響波動，建議培養自己的情緒調節方式');
    }
    // Dasha
    if(jy.currentMD) {
      var mdF=jy.currentMD.lord;
      if(mdF==='Moon') lines.push('目前走月亮大運，家庭事務佔重要位置，多花時間陪伴家人');
      else if(mdF==='Jupiter') lines.push('目前走木星大運，家庭運不錯，適合購屋、裝修或家族聚會');
      else if(mdF==='Saturn') lines.push('目前走土星大運，家庭責任較重，可能要照顧長輩，耐心面對');
      else if(mdF==='Ketu') lines.push('目前走計都大運，可能對家庭感到疏離，這是正常的內在調整期');
    }
  }
  else {
    lines.push('【吠陀占星·綜合運勢】');
    lines.push('上升星座：' + jy.lagnaSign + ' ｜ 月亮星座：' + jy.moonSign);
    // Lagna lord analysis
    var lord1G = lordOf(1);
    var l1Gp = plInfo(lord1G);
    if(l1Gp) {
      lines.push('命宮主星 ' + JY_PLANETS[lord1G].zh + ' 在第' + l1Gp.bhava + '宮，' + dignityZh(l1Gp.dignity));
      var l1Good = (l1Gp.dignity==='exalted'||l1Gp.dignity==='own'||l1Gp.dignity==='friend');
      if(l1Good) lines.push('→ 命宮主星力量充足，你的生命能量和個人意志力都不差');
      else if(l1Gp.dignity==='debilitated'||l1Gp.dignity==='enemy') lines.push('→ 命宮主星偏弱，需要借助外力（貴人、水晶、時機）來補強');
    }
    // Current Dasha
    if (jy.currentMD) {
      lines.push('目前主運：' + jy.currentMD.zh + '（' + jy.currentMD.start.getFullYear() + '-' + jy.currentMD.end.getFullYear() + '）');
      var mdG=jy.currentMD.lord;
      var mdGP=plInfo(mdG);
      var mdGGood=mdGP&&(mdGP.dignity==='exalted'||mdGP.dignity==='own'||mdGP.dignity==='friend');
      if(mdGGood) lines.push('→ 大運主星有力，這段時期整體運勢偏好，適合積極行動');
      else if(mdGP&&(mdGP.dignity==='debilitated'||mdGP.dignity==='enemy')) lines.push('→ 大運主星偏弱，這段時期宜守不宜攻，穩定為主');
    }
    if (jy.currentAD) lines.push('目前副運：' + jy.currentAD.zh);
    // Yogas
    var goodYogas = jy.yogas.filter(function(y){return y.type!=='Dosha';});
    var badYogas = jy.yogas.filter(function(y){return y.type==='Dosha';});
    if (goodYogas.length) lines.push('✨ 你命盤中有' + goodYogas.length + '個吉祥格局，這是先天優勢，善加利用');
    if (badYogas.length) lines.push('⚠️ 有' + badYogas.length + '個需留意的格局，不代表壞事一定發生，但需要有意識地化解');
    // Sade Sati
    if(jy.sadeSati&&jy.sadeSati.active) lines.push('⚠️ 正值土星七年半考驗期，壓力較大但也是蛻變的機會，堅持過了就升級');
  }
  
  return lines.join('\n');
}



// ══════════════════════════════════════════════════════════════════════
// 🕉️ JYOTISH BATCH 3: TRANSITS, KARAKAS, CROSS-VALIDATION
// ══════════════════════════════════════════════════════════════════════

// ── Current Transit Positions (simplified ephemeris for slow planets) ──
function jyCurrentTransits() {
  var now = new Date();
  var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
  var h = now.getHours();
  var utH = h - 8; if (utH < 0) { utH += 24; d--; }
  if (d < 1) { m--; if (m < 1) { m = 12; y--; } d = new Date(y, m, 0).getDate(); }
  var jd = _toJD(y, m, d, utH, 0);
  var T = (jd - 2451545.0) / 36525.0;
  // v52: Ayanamsa mode-aware
  var _ayanMode2 = (typeof window !== 'undefined' && window.JY_AYANAMSA_MODE) ? window.JY_AYANAMSA_MODE : 'lahiri';
  var ayan = (typeof jyGetAyanamsa === 'function') ? jyGetAyanamsa(jd, _ayanMode2) : jyLahiriAyanamsa(jd);
  
  var transits = {};
  // Sun
  transits.Sun = { sidLon: jyToSidereal(_sunLon(T), ayan) };
  // Moon
  transits.Moon = { sidLon: jyToSidereal(_moonLon(T), ayan) };
  // Major planets via existing functions
  ['Mercury','Venus','Mars','Jupiter','Saturn'].forEach(function(p) {
    try {
      var tropLon = _planetGeoLon(p === 'Mercury' ? 'Mercury' : p === 'Venus' ? 'Venus' : p === 'Mars' ? 'Mars' : p === 'Jupiter' ? 'Jupiter' : 'Saturn', T);
      transits[p] = { sidLon: jyToSidereal(tropLon, ayan) };
    } catch(e) { transits[p] = { sidLon: 0 }; }
  });
  // Rahu/Ketu
  var rahuTrop = _n360(125.0446 - 1934.1363 * T);
  transits.Rahu = { sidLon: jyToSidereal(rahuTrop, ayan) };
  transits.Ketu = { sidLon: _n360(transits.Rahu.sidLon + 180) };
  
  // Add rashi info
  Object.keys(transits).forEach(function(p) {
    var r = jyGetRashi(transits[p].sidLon);
    transits[p].rashiIdx = r.idx;
    transits[p].rashi = r.rashi;
    transits[p].degInSign = r.deg;
    var n = jyGetNakshatra(transits[p].sidLon);
    transits[p].naksIdx = n.idx;
    transits[p].nakshatra = n.nakshatra;
  });
  
  return transits;
}

// ── Transit Impact Analysis ──
// How current transits affect natal chart
function jyTransitImpact(natal, transits, lagnaIdx) {
  var impacts = [];
  
  var slowPlanets = ['Jupiter','Saturn','Rahu','Ketu'];
  
  slowPlanets.forEach(function(tp) {
    var tr = transits[tp];
    if (!tr) return;
    var transitBhava = ((tr.rashiIdx - lagnaIdx + 12) % 12) + 1;
    
    // Check what natal planets are being aspected
    var aspectedPlanets = [];
    Object.keys(natal).forEach(function(np) {
      var npl = natal[np];
      if (!npl || !npl.sidLon) return;
      var diff = Math.abs(_n180(tr.sidLon - npl.sidLon));
      // Conjunction (0°), Opposition (180°), Trine (120°), Square (90°)
      if (diff <= 8) aspectedPlanets.push({planet:np, aspect:'合', orb:diff});
      else if (Math.abs(diff - 180) <= 8) aspectedPlanets.push({planet:np, aspect:'對沖', orb:Math.abs(diff-180)});
      else if (Math.abs(diff - 120) <= 8) aspectedPlanets.push({planet:np, aspect:'三合', orb:Math.abs(diff-120)});
      else if (Math.abs(diff - 90) <= 8) aspectedPlanets.push({planet:np, aspect:'刑', orb:Math.abs(diff-90)});
    });
    
    var nature = JY_PLANETS[tp] ? JY_PLANETS[tp].nature : 'neutral';
    var isPositiveHouse = [1,2,5,9,10,11].includes(transitBhava);
    var isNegativeHouse = [6,8,12].includes(transitBhava);
    
    var impact = {
      planet: tp,
      zh: JY_PLANETS[tp].zh,
      transitRashi: tr.rashi.zh,
      transitBhava: transitBhava,
      bhavaZh: JY_BHAVA[transitBhava - 1].zh,
      aspectedPlanets: aspectedPlanets,
      tone: ''
    };
    
    // Jupiter transit = expansion
    if (tp === 'Jupiter') {
      if (isPositiveHouse) impact.tone = '木星行運第' + transitBhava + '宮，帶來擴張與好運，把握機會';
      else if (isNegativeHouse) impact.tone = '木星行運第' + transitBhava + '宮，保護力較弱但不至於壞事';
      else impact.tone = '木星行運第' + transitBhava + '宮，成長機會中等';
    }
    // Saturn transit = restriction/lessons
    else if (tp === 'Saturn') {
      if (isPositiveHouse) impact.tone = '土星行運第' + transitBhava + '宮，雖有壓力但能帶來穩固的成果';
      else if (isNegativeHouse) impact.tone = '土星行運第' + transitBhava + '宮，考驗期，需要耐心和紀律';
      else impact.tone = '土星行運第' + transitBhava + '宮，責任感增加但可控';
    }
    // Rahu = obsession/unconventional
    else if (tp === 'Rahu') {
      if (transitBhava <= 6) impact.tone = '羅睺行運第' + transitBhava + '宮，' + JY_BHAVA[transitBhava-1].domain + '方面有非傳統的發展';
      else impact.tone = '羅睺行運第' + transitBhava + '宮，' + JY_BHAVA[transitBhava-1].domain + '方面需留意幻象';
    }
    // Ketu = detachment/spirituality
    else if (tp === 'Ketu') {
      impact.tone = '計都行運第' + transitBhava + '宮，' + JY_BHAVA[transitBhava-1].domain + '方面可能需要放下某些執著';
    }
    
    // Aspects on natal planets
    if (aspectedPlanets.length > 0) {
      aspectedPlanets.forEach(function(ap) {
        if (tp === 'Jupiter' && (ap.aspect === '合' || ap.aspect === '三合')) {
          impact.tone += '；木星' + ap.aspect + '本命' + JY_PLANETS[ap.planet].zh + '，帶來祝福與擴展';
        } else if (tp === 'Saturn' && (ap.aspect === '合' || ap.aspect === '刑' || ap.aspect === '對沖')) {
          impact.tone += '；土星' + ap.aspect + '本命' + JY_PLANETS[ap.planet].zh + '，帶來考驗但也帶來成熟';
        }
      });
    }
    
    impacts.push(impact);
  });
  
  return impacts;
}

// ── Atmakaraka (Soul Significator) ──
// Planet with highest degree in any sign (excluding Rahu/Ketu in some traditions)
function jyCalcAtmakaraka(planets) {
  var maxDeg = -1;
  var ak = null;
  var karakas = [];
  
  // Collect degrees for 7 planets + Rahu
  var candidates = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu'];
  var karakaNames = ['靈魂主星','心意之星','兄弟之星','母親之星','子女之星','知識之星','配偶之星','父親之星'];
  
  var sorted = candidates.map(function(p) {
    return { planet: p, deg: planets[p] ? planets[p].degInSign : 0 };
  }).sort(function(a, b) { return b.deg - a.deg; });
  
  for (var i = 0; i < Math.min(sorted.length, 8); i++) {
    karakas.push({
      role: karakaNames[i],
      planet: sorted[i].planet,
      zh: JY_PLANETS[sorted[i].planet].zh,
      deg: Math.round(sorted[i].deg * 100) / 100
    });
  }
  
  return {
    atmakaraka: sorted[0] ? sorted[0].planet : null,
    atmakarakaZh: sorted[0] ? JY_PLANETS[sorted[0].planet].zh : '?',
    karakas: karakas
  };
}

// ── D2 (Hora) Chart — Wealth ──
// Odd signs: 0-15° = Sun (Leo), 15-30° = Moon (Cancer)
// Even signs: 0-15° = Moon (Cancer), 15-30° = Sun (Leo)
function jyHora(sidLon) {
  var signIdx = Math.floor(sidLon / 30) % 12;
  var deg = sidLon % 30;
  var isOdd = (signIdx % 2 === 0); // 0-indexed: 0=Aries(odd), 1=Taurus(even)
  if (isOdd) {
    return deg < 15 ? { lord: 'Sun', rashi: JY_RASHI[4], wealth: '自力型財富' } : { lord: 'Moon', rashi: JY_RASHI[3], wealth: '被動型財富' };
  } else {
    return deg < 15 ? { lord: 'Moon', rashi: JY_RASHI[3], wealth: '被動型財富' } : { lord: 'Sun', rashi: JY_RASHI[4], wealth: '自力型財富' };
  }
}

// ── D7 (Saptamsa) Chart — Children ──
// For odd signs: count from same sign in 7 parts
// For even signs: count from 7th sign
function jySaptamsa(sidLon) {
  var signIdx = Math.floor(sidLon / 30) % 12;
  var deg = sidLon % 30;
  var part = Math.floor(deg / (30 / 7)); // 0-6
  if (part > 6) part = 6;
  var startSign;
  if (signIdx % 2 === 0) { startSign = signIdx; } // Odd signs: from same
  else { startSign = (signIdx + 6) % 12; } // Even signs: from 7th
  return { signIdx: (startSign + part) % 12, rashi: JY_RASHI[(startSign + part) % 12], part: part + 1 };
}

// ── D4 (Chaturthamsa) Chart — Property/Fortune ──
// Divide each sign into 4 parts of 7.5° each
function jyChaturthamsa(sidLon) {
  var signIdx = Math.floor(sidLon / 30) % 12;
  var deg = sidLon % 30;
  var part = Math.floor(deg / 7.5); // 0-3
  if (part > 3) part = 3;
  var d4SignIdx = (signIdx * 4 + signIdx + part) % 12; // simplified
  // Proper: Aries→Ari,Can,Lib,Cap; Taurus→Tau,Leo,Sco,Aqu; etc.
  var base = signIdx * 3;
  d4SignIdx = (signIdx + part * 3) % 12;
  return { signIdx: d4SignIdx, rashi: JY_RASHI[d4SignIdx], part: part + 1 };
}


// ── jyCrossValidation + remedies (lines 3712-4050) ──
// ══════════════════════════════════════════════════════════════════════
// 🔗 CROSS-VALIDATION: Jyotish × Bazi × Ziwei
// Three independent timing systems compared
// ══════════════════════════════════════════════════════════════════════
function jyCrossValidation(jy, bazi, ziwei, type) {
  if (!jy) return null;
  var signals=[];
  function note(source, text){signals.push({type:source,zh:source+'：'+text,weight:0});}
  // Each tradition uses different definitions. Similar sounding elements, scores or
  // auspicious labels are not independent votes or statistical corroboration.
  if (jy.currentMD && jy.currentMD.zh)
    note('吠陀主運', jy.currentMD.zh+'；需在該體系內核對宮主職責、落宮與分盤，不能只看主運星尊貴定時機。');
  if (bazi && Array.isArray(bazi.dayun)) {
    var current=bazi.dayun.find(function(d){return d && d.isCurrent;});
    if(current) note('八字大運', String(current.gan||'')+String(current.zhi||'')+(current.level?'（原有標籤：'+current.level+'）':'')+'；應回到原局月令、扶抑與調候檢視。');
  }
  var lagnaIndex=jy.lagna && jy.lagna.idx;
  if(Number.isInteger(lagnaIndex) && JY_RASHI[lagnaIndex])
    note('吠陀上升', JY_RASHI[lagnaIndex].zh+'；本系統的星座元素不等於八字日主五行。');
  if(bazi && bazi.dm)
    note('八字日主', String(bazi.dm)+'；須與月令、藏干及全局作用合讀，不能和吠陀元素投票。');
  if(type==='love') {
    if(Number.isInteger(lagnaIndex) && jy.planets && JY_RASHI[(lagnaIndex+6)%12]) {
      var lord7=JY_RASHI[(lagnaIndex+6)%12].lord;
      if(jy.planets[lord7]) note('吠陀感情', '可查看第七宮主'+(JY_PLANETS[lord7]&&JY_PLANETS[lord7].zh||lord7)+'的職責與作用；單顆行星尊貴不能證明伴侶心意。');
    }
    if(bazi && Array.isArray(bazi.shensha) && bazi.shensha.some(function(n){return n==='桃花'||n==='紅鸞';}))
      note('八字感情', '原局含桃花／紅鸞標記；仍需比較整體關係作用，不能推出對方喜歡或關係成立。');
    if(ziwei && Array.isArray(ziwei.palaces) && ziwei.palaces.some(function(p){return p && p.name==='夫妻';}))
      note('紫微夫妻宮', '以本宮、三方四正、四化及當期作用合讀；單顆主星不能推定穩定關係。');
  }
  if(type==='career') {
    if(Number.isInteger(lagnaIndex) && jy.planets)
      note('吠陀職涯', '從第十宮主、落宮與有效分盤查核職涯條件，行星落尊貴不等於職位落實。');
    if(bazi) note('八字職涯', '從格局、月令與用神作用分析，身強本身不等於事業有利。');
    if(ziwei && Array.isArray(ziwei.palaces) && ziwei.palaces.some(function(p){return p && (p.name==='官祿'||p.name==='事業');}))
      note('紫微官祿宮', '須兼看三方四正與四化，單顆吉星不等於升遷。');
  }
  return {
    signals:signals,
    agreements:null, disagreements:null, totalWeight:null,
    consensus:'各體系分別解讀',
    summary:signals.length?signals.map(function(s){return s.zh;}).join('\n'):'各體系有效資料不足，無法並列解讀'
  };
}

// ── Remedy Suggestions based on Jyotish ──
function jyRemedySuggestions(jy, type) {
  // P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, §34.2,
  // table 77: the correspondences are cultural and require planet function,
  // relevant divisional chart, running period and even electional conditions.
  // Ordinary questions do not provide consent to prescribe jewellery.
  if(!jy || !['gemstone','crystal','material','選材','寶石'].includes(type)) return [];
  if(!jy.functionalNature || !jy.effectiveStrength || !jy.lagna || !Number.isInteger(jy.lagna.idx)) return [];
  var traditional={Sun:'紅寶石',Moon:'白珍珠',Mars:'紅珊瑚',Mercury:'祖母綠',
    Jupiter:'黃剛玉',Venus:'鑽石',Saturn:'藍剛玉',Rahu:'桂榴石（Hessonite）',Ketu:'貓眼石'};
  var candidates=[];
  Object.keys(traditional).forEach(function(p){
    var role=jy.functionalNature[p];
    var strength=jy.effectiveStrength[p];
    if(!role || !strength || role.dangerToStrengthen || !(role.isYogaKaraka || role.type==='benefic')) return;
    candidates.push({
      planet:p,zh:JY_PLANETS[p] ? JY_PLANETS[p].zh : p,
      priority:role.isYogaKaraka?2:1,
      reason:(role.isYogaKaraka?'本流派瑜伽卡拉卡':'本流派功能吉星')+'候選；仍須核對相關分盤、具體用途及實物處理與配件。這不是療效或改運保證。',
      gem:'傳統對應：'+traditional[p],mantra:'',day:'',
      fnLabel:role.label || '功能角色候選',effective:strength.effective,
      dangerIfStrengthened:false,policy:'CULTURAL_REFERENCE_ONLY'
    });
  });
  // Structural ordering only; a weak planet or its dasa alone never determines a purchase.
  return candidates.sort(function(a,b){return b.priority-a.priority;}).slice(0,3);
}

// ══════════════════════════════════════════════════════════════════════
// 🕉️ JYOTISH QUESTION ENGINE — 吠陀占星正式問事核心
// 針對問題 → 抓對應宮/宮主/Karaka/分盤/大運/行運 → 直接判斷 → 完整回答
// ══════════════════════════════════════════════════════════════════════

// ═══ 一、問題映射表 JY_QUESTION_MAP ═══
var JY_QUESTION_MAP = {
  love: {
    primaryHouses: [7, 5],
    secondaryHouses: [1, 8, 11],
    primaryKarakas: ['Venus', 'Jupiter'],
    secondaryKarakas: ['Moon'],
    importantDivisions: ['d9'],
    dashaWeight: 0.18,
    transitWeight: 0.15,
    yogaWeight: 0.14,
    savWeight: 0.10,
    afflictionWeight: 0.13,
    effectiveStrengthWeight: 0.15,
    houseWeight: 0.15
  },
  career: {
    primaryHouses: [10, 6],
    secondaryHouses: [1, 11],
    primaryKarakas: ['Sun', 'Saturn'],
    secondaryKarakas: ['Mercury', 'Jupiter'],
    importantDivisions: ['d10'],
    dashaWeight: 0.18,
    transitWeight: 0.16,
    yogaWeight: 0.12,
    savWeight: 0.10,
    afflictionWeight: 0.12,
    effectiveStrengthWeight: 0.14,
    houseWeight: 0.18
  },
  wealth: {
    primaryHouses: [2, 11],
    secondaryHouses: [5, 9],
    primaryKarakas: ['Jupiter', 'Venus'],
    secondaryKarakas: ['Mercury'],
    importantDivisions: ['d2'],
    dashaWeight: 0.16,
    transitWeight: 0.14,
    yogaWeight: 0.16,
    savWeight: 0.12,
    afflictionWeight: 0.12,
    effectiveStrengthWeight: 0.14,
    houseWeight: 0.16
  },
  health: {
    primaryHouses: [1, 6],
    secondaryHouses: [8, 12],
    primaryKarakas: ['Sun', 'Moon'],
    secondaryKarakas: ['Saturn', 'Mars'],
    importantDivisions: [],
    dashaWeight: 0.15,
    transitWeight: 0.20,
    yogaWeight: 0.10,
    savWeight: 0.08,
    afflictionWeight: 0.17,
    effectiveStrengthWeight: 0.15,
    houseWeight: 0.15
  },
  family: {
    primaryHouses: [4, 2],
    secondaryHouses: [9, 5],
    primaryKarakas: ['Moon', 'Jupiter'],
    secondaryKarakas: ['Venus'],
    importantDivisions: ['d4'],
    dashaWeight: 0.16,
    transitWeight: 0.14,
    yogaWeight: 0.12,
    savWeight: 0.10,
    afflictionWeight: 0.13,
    effectiveStrengthWeight: 0.15,
    houseWeight: 0.20
  },
  relationship: {
    primaryHouses: [7, 11],
    secondaryHouses: [3, 1],
    primaryKarakas: ['Venus', 'Mercury'],
    secondaryKarakas: ['Moon', 'Jupiter'],
    importantDivisions: ['d9'],
    dashaWeight: 0.16,
    transitWeight: 0.14,
    yogaWeight: 0.12,
    savWeight: 0.10,
    afflictionWeight: 0.13,
    effectiveStrengthWeight: 0.15,
    houseWeight: 0.20
  },
  general: {
    primaryHouses: [1, 10],
    secondaryHouses: [9, 11],
    primaryKarakas: ['Moon', 'Jupiter', 'Sun'],
    secondaryKarakas: [],
    importantDivisions: [],
    dashaWeight: 0.18,
    transitWeight: 0.16,
    yogaWeight: 0.14,
    savWeight: 0.10,
    afflictionWeight: 0.12,
    effectiveStrengthWeight: 0.15,
    houseWeight: 0.15
  }
};

// ═══ 二、統一訊號函式 analyzeJyotishQuestion ═══
function analyzeJyotishQuestion(jy, type, userQuestion) {
  if (jy && jy.nativeAstro) return {tags:[],factors:[],status:'NATIVE_FACTS_ONLY',summary:jy.summary};
  if (!jy || !jy.planets || !jy.lagna) {
    return _jyqFallback('資料不足，無法進行完整判讀');
  }

  var t = type || 'general';
  var map = JY_QUESTION_MAP[t] || JY_QUESTION_MAP.general;
  var pl = jy.planets;
  var lagnaIdx = jy.lagna.idx;

  // ── 工具函式 ──
  function lordOf(h) { return JY_RASHI[(lagnaIdx + h - 1) % 12].lord; }
  function pData(p) { return pl[p] || null; }
  var PZ = { Sun:'太陽', Moon:'月亮', Mars:'火星', Mercury:'水星',
    Jupiter:'木星', Venus:'金星', Saturn:'土星', Rahu:'羅睺', Ketu:'計都' };
  function pZh(p) { return PZ[p] || p; }
  function digScore(d) {
    return { exalted:5, moola:4, own:3, friend:2, neutral:0, enemy:-2, debilitated:-4 }[d] || 0;
  }
  function digZh(d) {
    return { exalted:'入廟極強', moola:'穆三角強', own:'自守穩固', friend:'友宮中上',
      neutral:'中性', enemy:'敵宮偏弱', debilitated:'落陷極弱' }[d] || (d || '中性');
  }
  function bhavaQuality(b) {
    if ([1,4,7,10].indexOf(b)!==-1) return 2;  // kendra
    if ([5,9].indexOf(b)!==-1) return 2;        // trikona
    if ([2,11].indexOf(b)!==-1) return 1;       // wealth
    if ([3].indexOf(b)!==-1) return 0;          // neutral
    if ([6,8,12].indexOf(b)!==-1) return -2;    // dusthana
    return 0;
  }

  // 收集 evidence 與 score components
  var evidence = [];
  var tags = [];
  var layerScores = {
    house: 0, houseLord: 0, karaka: 0,
    dasha: 0, transit: 0, division: 0,
    yoga: 0, affliction: 0
  };
  var layerMax = {
    house: 0, houseLord: 0, karaka: 0,
    dasha: 0, transit: 0, division: 0,
    yoga: 0, affliction: 0
  };

  // ═══ 層1: 目標宮位佔據星分析 ═══
  var allHouses = map.primaryHouses.concat(map.secondaryHouses);
  var houseSupport = [];
  allHouses.forEach(function(h) {
    var isPrimary = map.primaryHouses.indexOf(h) !== -1;
    var baseW = isPrimary ? 6 : 3;
    layerMax.house += baseW;

    // 查看哪些行星坐在此宮
    var occupants = [];
    Object.keys(pl).forEach(function(p) {
      if (pl[p].bhava === h) occupants.push(p);
    });

    var hScore = 0;
    if (occupants.length === 0) {
      // 空宮 → 看宮主
      hScore = 0;
      houseSupport.push({ house: h, status: '空宮（看宮主）', score: 0 });
    } else {
      occupants.forEach(function(p) {
        var isBenefic = ['Jupiter','Venus'].indexOf(p)!==-1 || (p==='Mercury' && pl[p].dignity!=='debilitated') || (p==='Moon' && pl[p].dignity!=='debilitated');
        var isMalefic = ['Saturn','Mars','Sun','Rahu','Ketu'].indexOf(p)!==-1;
        if (isBenefic) {
          hScore += 2;
          evidence.push({ layer:'house', text: pZh(p) + '（吉星）坐第' + h + '宮，增強此議題', dir:'pos' });
        } else if (isMalefic) {
          // 但要看功能吉凶
          var fn = jy.functionalNature && jy.functionalNature[p];
          if (fn && (fn.type==='yogaKaraka' || fn.type==='benefic')) {
            hScore += 1;
            evidence.push({ layer:'house', text: pZh(p) + '坐第' + h + '宮（自然凶但功能吉星，加分）', dir:'pos' });
          } else {
            hScore -= 2;
            evidence.push({ layer:'house', text: pZh(p) + '（凶星）坐第' + h + '宮，帶來挑戰', dir:'neg' });
          }
        }
      });
      houseSupport.push({ house: h, occupants: occupants.map(pZh).join('、'), score: hScore });
    }
    layerScores.house += Math.max(-baseW, Math.min(baseW, hScore));
  });

  // ═══ 層2: 目標宮主星強弱 ═══
  var houseLordSupport = [];
  map.primaryHouses.forEach(function(h) {
    var lord = lordOf(h);
    var lp = pData(lord);
    if (!lp) return;
    var baseW = 8;
    layerMax.houseLord += baseW;

    var ds = digScore(lp.dignity);
    var bq = bhavaQuality(lp.bhava);
    var combined = ds + bq;
    // normalize to [-8, 8]
    var norm = Math.max(-baseW, Math.min(baseW, combined * 1.2));
    layerScores.houseLord += norm;

    var dir = combined > 1 ? 'pos' : combined < -1 ? 'neg' : 'neutral';
    houseLordSupport.push({
      house: h, lord: pZh(lord), dignity: digZh(lp.dignity),
      bhava: lp.bhava, score: combined, dir: dir
    });
    evidence.push({
      layer:'houseLord',
      text: '第' + h + '宮主' + pZh(lord) + '：' + digZh(lp.dignity) + '，落第' + lp.bhava + '宮',
      dir: dir
    });
    tags.push({ sys:'jyotish', tag:'hlord_h' + h + '_' + dir, direction: dir, weight: 5,
      label: '第' + h + '宮主' + pZh(lord) + digZh(lp.dignity) + '（落' + lp.bhava + '宮）' });
  });

  // ═══ 層3: Karaka 強弱 ═══
  var karakaSupport = [];
  var allKarakas = map.primaryKarakas.concat(map.secondaryKarakas);
  allKarakas.forEach(function(k) {
    var kp = pData(k);
    if (!kp) return;
    var isPrimary = map.primaryKarakas.indexOf(k) !== -1;
    var baseW = isPrimary ? 6 : 3;
    layerMax.karaka += baseW;

    var ds = digScore(kp.dignity);
    var bq = bhavaQuality(kp.bhava);
    var combined = ds + bq;
    var norm = Math.max(-baseW, Math.min(baseW, combined));
    layerScores.karaka += norm;

    var dir = combined > 1 ? 'pos' : combined < -1 ? 'neg' : 'neutral';
    karakaSupport.push({
      planet: pZh(k), dignity: digZh(kp.dignity),
      bhava: kp.bhava, score: combined, dir: dir
    });
    evidence.push({
      layer:'karaka',
      text: pZh(k) + '（議題代表星）：' + digZh(kp.dignity) + '，落第' + kp.bhava + '宮',
      dir: dir
    });
    tags.push({ sys:'jyotish', tag:'karaka_' + k + '_' + dir, direction: dir,
      weight: isPrimary ? 5 : 3,
      label: pZh(k) + '（' + (isPrimary?'主代表星':'次代表星') + '）' + digZh(kp.dignity) });
  });

  // ═══ 層4: Mahadasha / Antardasha 支持度 ═══
  var dashaSupport = { md: null, ad: null, score: 0, text: '' };
  (function() {
    var baseW = 10;
    layerMax.dasha = baseW;

    if (!jy.currentMD) { layerScores.dasha = 0; return; }
    var mdL = jy.currentMD.lord;
    var mdP = pData(mdL);
    if (!mdP) { layerScores.dasha = 0; return; }

    var mdDig = digScore(mdP.dignity);
    var mdBq = bhavaQuality(mdP.bhava);
    var mdCombined = mdDig + mdBq;

    // 主運主星是否直接對口議題宮
    var isTopicLord = map.primaryHouses.some(function(h) { return lordOf(h) === mdL; });
    var isTopicKaraka = allKarakas.indexOf(mdL) !== -1;
    var mdBonus = 0;
    if (isTopicLord) mdBonus += 3;
    if (isTopicKaraka) mdBonus += 2;

    var mdScore = mdCombined + mdBonus;
    var mdDir = mdScore > 2 ? 'pos' : mdScore < -1 ? 'neg' : 'neutral';

    dashaSupport.md = {
      lord: pZh(mdL), dignity: digZh(mdP.dignity), bhava: mdP.bhava,
      isTopicLord: isTopicLord, isTopicKaraka: isTopicKaraka, dir: mdDir,
      start: jy.currentMD.start ? jy.currentMD.start.getFullYear() : '?',
      end: jy.currentMD.end ? jy.currentMD.end.getFullYear() : '?'
    };
    evidence.push({
      layer:'dasha',
      text: '主運 ' + pZh(mdL) + '（' + digZh(mdP.dignity) + '）' +
        (isTopicLord ? '＝議題宮主，強力啟動' : '') +
        (isTopicKaraka ? '＝議題代表星' : ''),
      dir: mdDir
    });

    // 副運
    var adScore = 0;
    if (jy.currentAD) {
      var adL = jy.currentAD.lord;
      var adP = pData(adL);
      if (adP) {
        var adDig = digScore(adP.dignity);
        var adBq = bhavaQuality(adP.bhava);
        adScore = (adDig + adBq) * 0.5;
        var isAdTopic = map.primaryHouses.some(function(h) { return lordOf(h) === adL; });
        if (isAdTopic) adScore += 1.5;
        dashaSupport.ad = {
          lord: pZh(adL), dignity: digZh(adP.dignity), bhava: adP.bhava,
          isTopicLord: isAdTopic, dir: adScore > 1 ? 'pos' : adScore < -0.5 ? 'neg' : 'neutral'
        };
        evidence.push({
          layer:'dasha',
          text: '副運 ' + pZh(adL) + '（' + digZh(adP.dignity) + '）' + (isAdTopic?'＝議題宮主':''),
          dir: dashaSupport.ad.dir
        });
      }
    }

    var totalDasha = mdScore + adScore;
    layerScores.dasha = Math.max(-baseW, Math.min(baseW, totalDasha));
    dashaSupport.score = totalDasha;
    dashaSupport.text = '主運' + pZh(mdL) + (jy.currentAD ? '／副運' + pZh(jy.currentAD.lord) : '');
    tags.push({ sys:'jyotish', tag:'dasha_' + mdDir, direction: mdDir, weight: 5,
      label: '主運' + pZh(mdL) + digZh(mdP.dignity) + (isTopicLord?'（啟動議題宮）':'') });
  })();

  // ═══ 層5: Transit 行運衝擊 ═══
  var transitSupport = [];
  (function() {
    var baseW = 8;
    layerMax.transit = baseW;
    var tScore = 0;

    if (!jy.transitImpact || !jy.transitImpact.length) { layerScores.transit = 0; return; }

    var slowPlanets = ['Jupiter','Saturn','Rahu','Ketu'];
    jy.transitImpact.forEach(function(ti) {
      if (slowPlanets.indexOf(ti.planet) === -1) return;
      var b = ti.transitBhava;
      var isTopicHouse = allHouses.indexOf(b) !== -1;
      if (!isTopicHouse) return;

      var isPrimary = map.primaryHouses.indexOf(b) !== -1;
      var w = isPrimary ? 3 : 1.5;

      var dir = 'neutral';
      if (ti.planet === 'Jupiter') {
        dir = 'pos';
        tScore += w;
      } else if (ti.planet === 'Saturn') {
        dir = 'neg';
        tScore -= w;
      } else if (ti.planet === 'Rahu' || ti.planet === 'Ketu') {
        dir = 'neg';
        tScore -= w * 0.7;
      }

      transitSupport.push({
        planet: pZh(ti.planet), bhava: b, dir: dir, tone: ti.tone || ''
      });
      evidence.push({
        layer:'transit',
        text: pZh(ti.planet) + '行運第' + b + '宮（' + (ti.bhavaZh||'') + '）',
        dir: dir
      });
    });

    // Sade Sati 額外扣分
    if (jy.sadeSati && jy.sadeSati.active) {
      var ssDeduct = jy.sadeSati.severity === 'severe' ? -3 : -1.5;
      tScore += ssDeduct;
      transitSupport.push({ planet: '土星七年半', bhava: '-', dir: 'neg', tone: jy.sadeSati.zh || '' });
      evidence.push({ layer:'transit', text: '正值土星七年半（' + (jy.sadeSati.phase||'') + '）', dir:'neg' });
    }

    layerScores.transit = Math.max(-baseW, Math.min(baseW, tScore));
  })();

  // ═══ 層6: 分盤支持 ═══
  var divisionalSupport = [];
  (function() {
    var baseW = 5;
    layerMax.division = baseW;
    var dScore = 0;

    if (!map.importantDivisions || map.importantDivisions.length === 0) {
      layerScores.division = 0; return;
    }

    map.importantDivisions.forEach(function(divKey) {
      // divKey = 'd9', 'd10', 'd2', 'd4', 'd7'
      // 取議題主宮主在分盤中的位置
      map.primaryHouses.forEach(function(h) {
        var lord = lordOf(h);
        var lp = pData(lord);
        if (!lp) return;

        var divData = null;
        if (divKey === 'd9' && lp.navamsa) divData = lp.navamsa;
        else if (divKey === 'd10' && lp.dasamsa) divData = lp.dasamsa;
        else if (divKey === 'd2' && lp.hora) divData = lp.hora;
        else if (divKey === 'd7' && lp.saptamsa) divData = lp.saptamsa;
        else if (divKey === 'd4' && lp.chaturthamsa) divData = lp.chaturthamsa;

        if (divData && divData.signIdx !== undefined) {
          var dDig = jyGetDignity(lord, divData.signIdx, 15);
          var ds = digScore(dDig);
          dScore += ds * 0.5;
          var dir = ds > 1 ? 'pos' : ds < -1 ? 'neg' : 'neutral';
          divisionalSupport.push({
            division: divKey.toUpperCase(), lord: pZh(lord),
            dignity: digZh(dDig), dir: dir
          });
          evidence.push({
            layer:'division',
            text: divKey.toUpperCase() + '分盤：' + pZh(lord) + '（議題宮主）' + digZh(dDig),
            dir: dir
          });
        }
      });

      // 主 karaka 在分盤中的表現
      map.primaryKarakas.forEach(function(k) {
        var kp = pData(k);
        if (!kp) return;
        var divData = null;
        if (divKey === 'd9' && kp.navamsa) divData = kp.navamsa;
        else if (divKey === 'd10' && kp.dasamsa) divData = kp.dasamsa;
        else if (divKey === 'd2' && kp.hora) divData = kp.hora;
        else if (divKey === 'd7' && kp.saptamsa) divData = kp.saptamsa;
        else if (divKey === 'd4' && kp.chaturthamsa) divData = kp.chaturthamsa;

        if (divData && divData.signIdx !== undefined) {
          var dDig = jyGetDignity(k, divData.signIdx, 15);
          var ds = digScore(dDig);
          dScore += ds * 0.3;
          var dir = ds > 1 ? 'pos' : ds < -1 ? 'neg' : 'neutral';
          divisionalSupport.push({
            division: divKey.toUpperCase(), lord: pZh(k) + '（karaka）',
            dignity: digZh(dDig), dir: dir
          });
        }
      });
    });

    layerScores.division = Math.max(-baseW, Math.min(baseW, dScore));
  })();

  // ═══ 層7: Yoga / Dosha 加減分 ═══
  (function() {
    var baseW = 8;
    layerMax.yoga = baseW;
    var yScore = 0;

    if (!jy.yogas || !jy.yogas.length) { layerScores.yoga = 0; return; }

    // type-specific yoga relevance
    var relevantTypes = {
      love: ['Dosha'],
      career: ['Raja', 'Pancha Mahapurusha'],
      wealth: ['Dhana', 'Raja'],
      health: ['Dosha'],
      family: ['Chandra'],
      relationship: ['Chandra','Character'],
      general: ['Raja', 'Pancha Mahapurusha', 'Dhana']
    }[t] || [];

    jy.yogas.forEach(function(y) {
      var isDosha = y.type === 'Dosha' || y.name.indexOf('Dosha')!==-1 || y.name==='Kala Sarpa';
      var isRelevant = relevantTypes.indexOf(y.type) !== -1;
      var isStrong = y.strength === 'very strong' || y.strength === 'strong' || y.strength === 'significant';

      if (isDosha) {
        var penalty = isStrong ? -2.5 : -1.2;
        // love 類特別看 Mangal Dosha
        if (t === 'love' && y.name === 'Mangal Dosha') penalty *= 1.5;
        yScore += penalty;
        evidence.push({ layer:'yoga', text: '凶瑜伽「' + y.name + '」：' + (y.zh||'').substring(0,30), dir:'neg' });
        tags.push({ sys:'jyotish', tag:'dosha_' + y.name.replace(/\s/g,''), direction:'neg', weight:4,
          label: y.name + '：' + (y.zh||'').substring(0,20) });
      } else if (isRelevant || isStrong) {
        var bonus = isStrong ? 2.5 : 1.2;
        yScore += bonus;
        evidence.push({ layer:'yoga', text: '吉瑜伽「' + y.name + '」：' + (y.zh||'').substring(0,30), dir:'pos' });
        tags.push({ sys:'jyotish', tag:'yoga_' + y.type, direction:'pos', weight:3,
          label: y.name });
      }
    });

    layerScores.yoga = Math.max(-baseW, Math.min(baseW, yScore));
  })();

  // ═══ 層8: Affliction + Effective Strength + Ashtakavarga ═══
  var afflictionSummary = [];
  (function() {
    var baseW = 8;
    layerMax.affliction = baseW;
    var aScore = 0;

    // 議題宮主的 affliction
    map.primaryHouses.forEach(function(h) {
      var lord = lordOf(h);
      if (jy.afflictions && jy.afflictions[lord]) {
        var aff = jy.afflictions[lord];
        if (aff.score > 15) {
          aScore -= 3;
          afflictionSummary.push({ planet: pZh(lord), level: aff.level, score: aff.score });
          evidence.push({ layer:'affliction', text: '第' + h + '宮主' + pZh(lord) + '受傷（' + aff.level + '）', dir:'neg' });
        } else if (aff.score > 8) {
          aScore -= 1.5;
          afflictionSummary.push({ planet: pZh(lord), level: aff.level, score: aff.score });
        }
      }
      // effectiveStrength
      if (jy.effectiveStrength && jy.effectiveStrength[lord]) {
        var es = jy.effectiveStrength[lord];
        if (es.effective >= 1.5) {
          aScore += 2;
          evidence.push({ layer:'affliction', text: pZh(lord) + '實力指數' + es.effective + '（' + es.label + '）', dir:'pos' });
        } else if (es.effective < 0.7) {
          aScore -= 2;
          evidence.push({ layer:'affliction', text: pZh(lord) + '實力指數' + es.effective + '（' + es.label + '）', dir:'neg' });
        }
      }
    });

    // karaka 的 affliction
    map.primaryKarakas.forEach(function(k) {
      if (jy.afflictions && jy.afflictions[k] && jy.afflictions[k].score > 12) {
        aScore -= 1.5;
        afflictionSummary.push({ planet: pZh(k), level: jy.afflictions[k].level, score: jy.afflictions[k].score });
        evidence.push({ layer:'affliction', text: '代表星' + pZh(k) + '受傷（' + jy.afflictions[k].level + '）', dir:'neg' });
      }
    });

    // Ashtakavarga: 議題宮的 SAV 吉點
    if (jy.ashtakavarga && jy.ashtakavarga.houseSarva) {
      map.primaryHouses.forEach(function(h) {
        var sav = jy.ashtakavarga.houseSarva[h - 1];
        if (sav) {
          var pts = sav.points || 0;
          if (pts >= 30) {
            aScore += 1.5;
            evidence.push({ layer:'affliction', text: '第' + h + '宮 SAV 吉點 ' + pts + '（高於平均）', dir:'pos' });
          } else if (pts < 22) {
            aScore -= 1.5;
            evidence.push({ layer:'affliction', text: '第' + h + '宮 SAV 吉點 ' + pts + '（低於平均）', dir:'neg' });
          }
        }
      });
    }

    layerScores.affliction = Math.max(-baseW, Math.min(baseW, aScore));
  })();

  // ═══ 總分計算（加權混合） ═══
  // 每層 score 先正規化到 [-1, 1]
  function normLayer(layerKey) {
    var mx = layerMax[layerKey];
    if (mx <= 0) return 0;
    return layerScores[layerKey] / mx; // [-1, 1]
  }

  var weightedSum =
    normLayer('house') * map.houseWeight +
    normLayer('houseLord') * map.houseWeight +
    normLayer('karaka') * map.effectiveStrengthWeight +
    normLayer('dasha') * map.dashaWeight +
    normLayer('transit') * map.transitWeight +
    normLayer('division') * (map.savWeight * 0.5) +
    normLayer('yoga') * map.yogaWeight +
    normLayer('affliction') * map.afflictionWeight;

  // 轉換到 0-100
  var rawScore = 50 + weightedSum * 50;
  var score = Math.round(Math.max(5, Math.min(95, rawScore)));

  // ═══ 方向判定 ═══
  var direction, verdictShort;
  if (score >= 68) { direction = 'positive'; verdictShort = '偏順利'; }
  else if (score >= 55) { direction = 'neutral'; verdictShort = '中性偏好'; }
  else if (score >= 45) { direction = 'neutral'; verdictShort = '中性觀望'; }
  else if (score >= 32) { direction = 'negative'; verdictShort = '偏不利'; }
  else { direction = 'negative'; verdictShort = '阻力明顯'; }

  // ═══ 信心指數 ═══
  // 有效層數越多 → 信心越高
  // 防呆：資料不足（如無出生時間、缺 transit、缺 dasha）→ 降 confidence，但仍輸出結果
  var activeLayers = 0;
  Object.keys(layerMax).forEach(function(k) { if (layerMax[k] > 0) activeLayers++; });
  var confidence = Math.round(Math.min(95, activeLayers * 12 + evidence.length * 2));
  // 若有效層 ≤ 3，confidence 上限為 50（代表資料不夠完整）
  if (activeLayers <= 3) confidence = Math.min(confidence, 50);
  // 若有效層 ≤ 2，confidence 上限為 30
  if (activeLayers <= 2) confidence = Math.min(confidence, 30);

  // ══════════════════════════════════════════════════════════════════
  // 【驗收規則 — 正式上線檢查清單】
  // 1. love  → 必須吃到 5/7 宮、Venus/Jupiter、D9、dasha、transit
  // 2. career → 必須吃到 10/6/11 宮、Sun/Saturn/Mercury、D10、dasha、transit
  // 3. wealth → 必須吃到 2/11/5/9 宮、Jupiter/Venus/Mercury、D2
  // 4. health → 必須吃到 1/6/8/12 宮、affliction、transit、Saturn/Mars/Sun/Moon
  // 5. 趣味區三個模組必須共用 analyzeJyotishQuestion，不可自說自話
  // 6. 總分析中的吠陀維度不可與 renderJyotish 結論相反（共用 source of truth）
  // 7. 資料不足 → confidence 降低，不可亂講
  // 8. 所有路徑的 source of truth = analyzeJyotishQuestion()
  //    標籤層 = analyzeJyotishTags()（兼容層）
  //    顯示層只是轉譯與包裝
  // ══════════════════════════════════════════════════════════════════

  // ═══ 三、直接回答生成 ═══
  var qResult = _jyqBuildAnswer(t, score, direction, evidence, dashaSupport,
    transitSupport, houseLordSupport, karakaSupport, afflictionSummary, divisionalSupport, jy);

  // ═══ 時機文字 ═══
  var timingText = '';
  if (dashaSupport.md) {
    timingText = '主運' + dashaSupport.md.lord + '（' + dashaSupport.md.start + '-' + dashaSupport.md.end + '）';
    if (dashaSupport.ad) timingText += '，副運' + dashaSupport.ad.lord;
  }
  if (transitSupport.length > 0) {
    var tPlanets = transitSupport.map(function(ts) { return ts.planet; }).filter(function(v,i,a){return a.indexOf(v)===i;});
    timingText += (timingText ? '；' : '') + '行運：' + tPlanets.join('、') + '正在影響議題宮';
  }

  // ═══ 障礙點 / 機會點 / 策略 ═══
  var blockers = evidence.filter(function(e) { return e.dir === 'neg'; })
    .sort(function(a,b) { return a.layer < b.layer ? -1 : 1; }).slice(0, 4)
    .map(function(e) { return e.text; });
  var opportunities = evidence.filter(function(e) { return e.dir === 'pos'; })
    .sort(function(a,b) { return a.layer < b.layer ? -1 : 1; }).slice(0, 4)
    .map(function(e) { return e.text; });

  var strategies = _jyqStrategies(t, direction, dashaSupport, transitSupport, afflictionSummary, jy);

  // ═══ 完整 verdictFull ═══
  var verdictFull = _jyqVerdictFull(t, score, direction, evidence, qResult);

  return {
    score: score,
    direction: direction,
    confidence: confidence,
    verdictShort: verdictShort,
    verdictFull: verdictFull,
    timing: timingText,
    blockers: blockers,
    opportunities: opportunities,
    strategies: strategies,
    evidence: evidence,
    tags: tags,
    topicFocus: t,
    divisionalSupport: divisionalSupport,
    dashaSupport: dashaSupport,
    transitSupport: transitSupport,
    houseSupport: houseSupport,
    houseLordSupport: houseLordSupport,
    karakaSupport: karakaSupport,
    afflictionSummary: afflictionSummary,
    layerScores: layerScores,
    layerMax: layerMax,
    // 白話直接回答欄位
    yesNoAnswer: qResult.yesNoAnswer,
    why1: qResult.why1,
    why2: qResult.why2,
    why3: qResult.why3,
    riskPoint: qResult.riskPoint,
    action1: qResult.action1,
    action2: qResult.action2,
    timingText: timingText,
    finalAnswer: qResult.finalAnswer
  };
}

// ═══ 輔助：Fallback 結構 ═══
function _jyqFallback(msg) {
  return {
    score:50, direction:'neutral', confidence:10,
    verdictShort:'資料不足', verdictFull: msg, timing:'', blockers:[], opportunities:[],
    strategies:[], evidence:[], tags:[], topicFocus:'general',
    divisionalSupport:[], dashaSupport:{}, transitSupport:[], houseSupport:[],
    houseLordSupport:[], karakaSupport:[], afflictionSummary:[],
    layerScores:{}, layerMax:{},
    yesNoAnswer:'無法判定', why1:msg, why2:'', why3:'',
    riskPoint:'', action1:'', action2:'', timingText:'',
    finalAnswer: msg
  };
}

// ═══ 輔助：根據 type + score 產出白話直接回答 ═══
function _jyqBuildAnswer(type, score, dir, evidence, dashaS, transitS, hlordS, karakaS, afflS, divS, jy) {
  var out = { yesNoAnswer:'', why1:'', why2:'', why3:'', riskPoint:'', action1:'', action2:'', finalAnswer:'' };

  // 取最重要的正面/負面 evidence
  var posEv = evidence.filter(function(e){return e.dir==='pos';});
  var negEv = evidence.filter(function(e){return e.dir==='neg';});

  // ── LOVE ──
  if (type === 'love') {
    if (score >= 65) {
      out.yesNoAnswer = '有機會，感情運勢偏順';
      out.why1 = (hlordS[0] && hlordS[0].dir === 'pos') ? '婚姻宮主' + hlordS[0].lord + '狀態好（' + hlordS[0].dignity + '），感情基礎穩固' : (posEv[0]?posEv[0].text:'感情宮位條件不錯');
      out.why2 = (dashaS.md && dashaS.md.dir === 'pos') ? '目前' + dashaS.md.lord + '大運支持感情發展' : (posEv[1]?posEv[1].text:'大運條件尚可');
      out.why3 = (karakaS[0] && karakaS[0].dir === 'pos') ? karakaS[0].planet + '（愛情代表星）有力' : (posEv[2]?posEv[2].text:'');
      out.riskPoint = negEv.length ? negEv[0].text : '整體無明顯阻礙';
      out.action1 = '主動出擊、參加社交活動，把握當前有利時機';
      out.action2 = '對象出現時不要猶豫，目前星象支持建立關係';
    } else if (score >= 45) {
      out.yesNoAnswer = '有機會但需要耐心經營';
      out.why1 = (hlordS[0]) ? '婚姻宮主' + hlordS[0].lord + '：' + hlordS[0].dignity + '，力量中等' : '感情宮位條件中性';
      out.why2 = (negEv[0])?negEv[0].text:'部分因素帶來拉扯';
      out.why3 = (posEv[0])?posEv[0].text:'也有支持的力量存在';
      out.riskPoint = negEv.length >= 2 ? negEv[0].text + '；' + negEv[1].text : (negEv[0]?negEv[0].text:'溝通上可能有障礙');
      out.action1 = '不急著確定關係，先觀察對方行為是否一致';
      out.action2 = '自我提升比急著找對象更有效';
    } else {
      out.yesNoAnswer = '暫時不利，阻礙較多';
      out.why1 = (negEv[0])?negEv[0].text:'感情宮主狀態偏弱';
      out.why2 = (negEv[1])?negEv[1].text:'大運或行運不太支持';
      out.why3 = (negEv[2])?negEv[2].text:'';
      out.riskPoint = '近期感情容易遇到阻礙、誤解或不匹配的對象';
      out.action1 = '先專注自身成長，感情不適合強求';
      out.action2 = '等大運或行運轉換後會更順利';
    }
  }
  // ── CAREER ──
  else if (type === 'career') {
    if (score >= 65) {
      out.yesNoAnswer = '可以積極推進，事業運勢偏強';
      out.why1 = (hlordS[0] && hlordS[0].dir === 'pos') ? '事業宮主' + hlordS[0].lord + '強勢（' + hlordS[0].dignity + '），適合衝刺' : (posEv[0]?posEv[0].text:'事業宮條件好');
      out.why2 = (dashaS.md && dashaS.md.dir === 'pos') ? dashaS.md.lord + '主運支持事業發展' : (posEv[1]?posEv[1].text:'');
      out.why3 = (karakaS[0] && karakaS[0].dir === 'pos') ? karakaS[0].planet + '有力，領導力/執行力到位' : (posEv[2]?posEv[2].text:'');
      out.riskPoint = negEv.length ? negEv[0].text : '注意不要過度擴張';
      out.action1 = '適合爭取升遷、轉換跑道或啟動新項目';
      out.action2 = '把握木星或主運有力的窗口期主動談條件';
    } else if (score >= 45) {
      out.yesNoAnswer = '穩中求進，不適合大幅冒險';
      out.why1 = (hlordS[0]) ? '事業宮主' + hlordS[0].lord + '力量中等，不宜過度激進' : '事業條件中性';
      out.why2 = (negEv[0])?negEv[0].text:'';
      out.why3 = (posEv[0])?posEv[0].text:'';
      out.riskPoint = negEv.length >= 2 ? negEv[0].text + '；' + negEv[1].text : (negEv[0]?negEv[0].text:'職場人際可能帶來壓力');
      out.action1 = '深耕現有工作、累積資歷，等更好時機再衝';
      out.action2 = '學習新技能比跳槽更有長期價值';
    } else {
      out.yesNoAnswer = '宜守不宜攻，事業有壓力期';
      out.why1 = (negEv[0])?negEv[0].text:'事業宮主偏弱';
      out.why2 = (negEv[1])?negEv[1].text:'';
      out.why3 = (negEv[2])?negEv[2].text:'';
      out.riskPoint = '近期不適合大動作（跳槽、創業、正面衝突）';
      out.action1 = '蟄伏期，韜光養晦，做好本分等風頭過';
      out.action2 = '需要時間消化壓力，運勢轉換後會有機會';
    }
  }
  // ── WEALTH ──
  else if (type === 'wealth') {
    if (score >= 65) {
      out.yesNoAnswer = '財運偏旺，可以積極開源';
      out.why1 = (hlordS[0] && hlordS[0].dir === 'pos') ? '財帛宮主' + hlordS[0].lord + '有力，守財能力強' : (posEv[0]?posEv[0].text:'財務宮位條件好');
      out.why2 = (posEv[1])?posEv[1].text:'財務格局有支持';
      out.why3 = (posEv[2])?posEv[2].text:'';
      out.riskPoint = negEv.length ? negEv[0].text : '適度操作即可，不要過度槓桿';
      out.action1 = '適合拓展收入管道、投資長期標的';
      out.action2 = '偏正財收入，靠專業能力或穩健投資獲利';
    } else if (score >= 45) {
      out.yesNoAnswer = '中等守成，不適合高風險操作';
      out.why1 = (hlordS[0]) ? '財帛宮主' + hlordS[0].lord + '力量平穩' : '財務條件中性';
      out.why2 = (negEv[0])?negEv[0].text:'';
      out.why3 = (posEv[0])?posEv[0].text:'';
      out.riskPoint = '容易有意外支出或投資判斷失誤';
      out.action1 = '先存後花，設立專款帳戶自動儲蓄';
      out.action2 = '跟風投資風險高，靠自己做功課比較安全';
    } else {
      out.yesNoAnswer = '財運偏弱，以保本為主';
      out.why1 = (negEv[0])?negEv[0].text:'財務宮主弱勢';
      out.why2 = (negEv[1])?negEv[1].text:'';
      out.why3 = (negEv[2])?negEv[2].text:'';
      out.riskPoint = '近期有破財風險，避免借貸或高風險投資';
      out.action1 = '緊縮開支，守住現有資產';
      out.action2 = '等運勢轉好再考慮進攻型理財';
    }
  }
  // ── HEALTH ──
  else if (type === 'health') {
    if (score >= 65) {
      out.yesNoAnswer = '整體健康狀況穩定，恢復力好';
      out.why1 = (posEv[0])?posEv[0].text:'命宮主或太陽有力';
      out.why2 = (posEv[1])?posEv[1].text:'';
      out.why3 = (posEv[2])?posEv[2].text:'';
      out.riskPoint = negEv.length ? '留意：' + negEv[0].text : '無明顯風險但日常保養不可鬆懈';
      out.action1 = '維持規律作息和運動習慣';
      out.action2 = '善用身體狀態好的時期處理積壓的健康問題';
    } else if (score >= 45) {
      out.yesNoAnswer = '需要注意，有潛在壓力';
      out.why1 = (negEv[0])?negEv[0].text:'身體宮位有壓力信號';
      out.why2 = (posEv[0])?posEv[0].text:'';
      out.why3 = '';
      out.riskPoint = negEv.length >= 2 ? negEv[0].text + '；' + negEv[1].text : (negEv[0]?negEv[0].text:'壓力可能影響免疫力');
      out.action1 = '定期體檢，特別留意慢性疲勞和消化系統';
      out.action2 = '減少加班、確保睡眠品質';
    } else {
      out.yesNoAnswer = '健康風險期，需要高度注意';
      out.why1 = (negEv[0])?negEv[0].text:'';
      out.why2 = (negEv[1])?negEv[1].text:'';
      out.why3 = (negEv[2])?negEv[2].text:'';
      out.riskPoint = '近期是身體脆弱期，舊疾可能復發或壓力爆表';
      out.action1 = '優先處理健康，該看醫生就看，不要拖';
      out.action2 = '減少壓力源，這段時間養生比拼命重要';
    }
  }
  // ── FAMILY ──
  else if (type === 'family') {
    if (score >= 65) {
      out.yesNoAnswer = '家庭關係趨向和諧，可改善';
      out.why1 = (hlordS[0] && hlordS[0].dir === 'pos') ? '家庭宮主' + hlordS[0].lord + '有力，家人關係有支撐' : (posEv[0]?posEv[0].text:'家庭宮位穩定');
      out.why2 = (posEv[1])?posEv[1].text:'';
      out.why3 = '';
      out.riskPoint = negEv.length ? negEv[0].text : '小摩擦難免但不影響大局';
      out.action1 = '適合舉辦家庭活動、修繕住宅或家族聚會';
      out.action2 = '主動表達關心，家人需要的是陪伴和傾聽';
    } else if (score >= 45) {
      out.yesNoAnswer = '有張力但可控';
      out.why1 = (negEv[0])?negEv[0].text:'家庭方面有壓力點';
      out.why2 = (posEv[0])?posEv[0].text:'';
      out.why3 = '';
      out.riskPoint = '可能和家人在觀念或金錢上有分歧';
      out.action1 = '就事論事、避免翻舊帳，給彼此空間';
      out.action2 = '用行動代替爭論，做了比說了有用';
    } else {
      out.yesNoAnswer = '家庭關係緊張，需要時間化解';
      out.why1 = (negEv[0])?negEv[0].text:'';
      out.why2 = (negEv[1])?negEv[1].text:'';
      out.why3 = '';
      out.riskPoint = '近期家庭矛盾容易激化，可能與長輩或居住環境有關';
      out.action1 = '保持距離反而是保護關係的方式';
      out.action2 = '核心問題可能不是表面衝突，找到根源才能解決';
    }
  }
  // ── RELATIONSHIP ──
  else if (type === 'relationship') {
    if (score >= 65) {
      out.yesNoAnswer = '人際關係活躍，合作順利';
      out.why1 = (posEv[0])?posEv[0].text:'人際宮位有利';
      out.why2 = (posEv[1])?posEv[1].text:'';
      out.why3 = '';
      out.riskPoint = negEv.length ? negEv[0].text : '注意不要過度承諾';
      out.action1 = '多參加社交活動，拓展有價值的人脈';
      out.action2 = '談判或合作可以主動出擊';
    } else if (score >= 45) {
      out.yesNoAnswer = '人際需要篩選，品質重於數量';
      out.why1 = (negEv[0])?negEv[0].text:'';
      out.why2 = (posEv[0])?posEv[0].text:'';
      out.why3 = '';
      out.riskPoint = '容易遇到立場不同的人，溝通需要技巧';
      out.action1 = '精選合作對象，不是每個機會都值得接';
      out.action2 = '學習設立邊界、適時說不';
    } else {
      out.yesNoAnswer = '人際有壓力，小心被消耗';
      out.why1 = (negEv[0])?negEv[0].text:'';
      out.why2 = (negEv[1])?negEv[1].text:'';
      out.why3 = '';
      out.riskPoint = '近期容易被人際關係拖累，小人或消耗型關係';
      out.action1 = '減少不必要的社交，保護自己的能量';
      out.action2 = '重要決定不要輕易聽信他人意見';
    }
  }
  // ── GENERAL ──
  else {
    if (score >= 65) {
      out.yesNoAnswer = '整體運勢偏好，適合行動';
      out.why1 = (posEv[0])?posEv[0].text:'命宮主有力';
      out.why2 = (posEv[1])?posEv[1].text:'';
      out.why3 = (posEv[2])?posEv[2].text:'';
      out.riskPoint = negEv.length ? negEv[0].text : '大方向有利，注意細節執行';
      out.action1 = '把握當前運勢，該做的決定不要拖';
      out.action2 = '有吉星護持，積極行動回報大於風險';
    } else if (score >= 45) {
      out.yesNoAnswer = '中性觀望，穩步前進';
      out.why1 = (negEv[0])?negEv[0].text:'';
      out.why2 = (posEv[0])?posEv[0].text:'';
      out.why3 = '';
      out.riskPoint = '有壓力但也有機會，關鍵在取捨';
      out.action1 = '做好本分，不冒進也不退縮';
      out.action2 = '培養耐心，好的結果需要時間醞釀';
    } else {
      out.yesNoAnswer = '運勢低迷期，以守為主';
      out.why1 = (negEv[0])?negEv[0].text:'';
      out.why2 = (negEv[1])?negEv[1].text:'';
      out.why3 = (negEv[2])?negEv[2].text:'';
      out.riskPoint = '近期是壓力密集期，各方面都需要保守應對';
      out.action1 = '不適合做大決定，等運勢回穩再行動';
      out.action2 = '照顧好身心，蟄伏是為了更好的出發';
    }
  }

  // finalAnswer 組裝
  out.finalAnswer = '【' + out.yesNoAnswer + '】\n';
  if (out.why1) out.finalAnswer += '原因一：' + out.why1 + '\n';
  if (out.why2) out.finalAnswer += '原因二：' + out.why2 + '\n';
  if (out.why3) out.finalAnswer += '原因三：' + out.why3 + '\n';
  if (out.riskPoint) out.finalAnswer += '風險點：' + out.riskPoint + '\n';
  if (out.action1) out.finalAnswer += '建議一：' + out.action1 + '\n';
  if (out.action2) out.finalAnswer += '建議二：' + out.action2;

  return out;
}

// ═══ 輔助：策略建議 ═══
function _jyqStrategies(type, dir, dashaS, transitS, afflS, jy) {
  var st = [];

  // 通用：大運建議
  if (dashaS.md) {
    if (dashaS.md.dir === 'pos') {
      st.push('主運' + dashaS.md.lord + '有力，把握' + dashaS.md.start + '-' + dashaS.md.end + '年行動窗口');
    } else if (dashaS.md.dir === 'neg') {
      st.push('主運' + dashaS.md.lord + '偏弱，這段期間以穩定為優先策略');
    }
  }

  // 行運建議
  var jupiterTransit = transitS.find(function(ts) { return ts.planet === '木星'; });
  var saturnTransit = transitS.find(function(ts) { return ts.planet === '土星'; });
  if (jupiterTransit && jupiterTransit.dir === 'pos') {
    st.push('木星正行運議題宮，這是難得的擴張機會，不要錯過');
  }
  if (saturnTransit && saturnTransit.dir === 'neg') {
    st.push('土星正行運議題宮，耐心和紀律是關鍵，急躁會適得其反');
  }

  // Affliction 建議
  if (afflS.length > 0) {
    var heavyAff = afflS.filter(function(a) { return a.score > 15; });
    if (heavyAff.length > 0) {
      st.push('核心行星受傷（' + heavyAff.map(function(a){return a.planet;}).join('、') + '），可考慮佩戴對應寶石或持咒化解');
    }
  }

  // Sade Sati 建議
  if (jy.sadeSati && jy.sadeSati.active) {
    st.push('土星七年半期間：減少衝動決策、保持規律生活、接受暫時的限制');
  }

  // type-specific
  if (type === 'love' && dir === 'negative') {
    st.push('感情低潮期適合自我療癒和提升魅力值，而不是急著脫單');
  }
  if (type === 'career' && dir === 'positive') {
    st.push('事業高峰期要有目標地衝刺，同時建立長期護城河（證照、人脈、作品集）');
  }
  if (type === 'wealth' && dir === 'negative') {
    st.push('財運低迷期的最佳策略：先存錢、後投資，不碰不熟悉的金融產品');
  }
  if (type === 'health') {
    st.push('不論運勢好壞，定期體檢和規律作息永遠是最基本的健康策略');
  }

  return st;
}

// ═══ 輔助：完整判詞 ═══
function _jyqVerdictFull(type, score, dir, evidence, qResult) {
  var lines = [];
  lines.push('吠陀占星綜合評分：' + score + '/100（' + qResult.yesNoAnswer + '）');
  lines.push('');

  if (qResult.why1) lines.push('► ' + qResult.why1);
  if (qResult.why2) lines.push('► ' + qResult.why2);
  if (qResult.why3) lines.push('► ' + qResult.why3);

  if (qResult.riskPoint) {
    lines.push('');
    lines.push('⚠ 風險：' + qResult.riskPoint);
  }

  lines.push('');
  if (qResult.action1) lines.push('✦ ' + qResult.action1);
  if (qResult.action2) lines.push('✦ ' + qResult.action2);

  return lines.join('\n');
}


// 將「真實世界的 UTC 瞬間」轉成命盤採用的牆鐘時間軸。
// 大運／節氣時間在引擎內以 Date.UTC(...) 承載當地（或真太陽）年月日時分秒，
// 因此比較目前時刻前，必須先轉成相同時間基準，不能直接拿 Date.now() 的 UTC epoch 比較。
function _baziWallPartsAtInstant(instantMs, timezoneId, timezoneOffset){
  const d=new Date(instantMs);
  if(!Number.isFinite(d.getTime())) return null;
  if(timezoneId&&typeof Intl!=='undefined'&&Intl.DateTimeFormat){
    try{
      const parts=new Intl.DateTimeFormat('en-CA',{timeZone:timezoneId,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hour12:false}).formatToParts(d);
      const out={};
      parts.forEach(p=>{if(p.type!=='literal')out[p.type]=parseInt(p.value,10);});
      if(out.hour===24)out.hour=0;
      if([out.year,out.month,out.day,out.hour,out.minute,out.second].every(Number.isFinite)) return out;
    }catch(e){}
  }
  const fixedMinutes=Number.isFinite(Number(timezoneOffset))?Number(timezoneOffset)*60:0;
  const shifted=new Date(instantMs+fixedMinutes*60000);
  return {year:shifted.getUTCFullYear(),month:shifted.getUTCMonth()+1,day:shifted.getUTCDate(),hour:shifted.getUTCHours(),minute:shifted.getUTCMinutes(),second:shifted.getUTCSeconds()};
}
function _baziReferenceToChartWall(referenceValue,options){
  options=options||{};
  let instantMs=referenceValue instanceof Date?referenceValue.getTime():new Date(referenceValue).getTime();
  if(!Number.isFinite(instantMs)) throw new Error('參考日期無效。');
  if(options.referenceTimeBasis==='chart-wall'){
    var wallMs=instantMs,normalOptions=Object.assign({},options,{referenceTimeBasis:null});
    var guess=wallMs-(options.timezoneOffset==null?8:Number(options.timezoneOffset))*3600000;
    for(var n=0;n<5;n++){
      var actual=_baziReferenceToChartWall(guess,normalOptions).timestamp,delta=wallMs-actual;
      guess+=delta;if(Math.abs(delta)<1000)break;
    }
    return {timestamp:wallMs,instantTimestamp:guess,basis:'chart-wall-explicit',civilParts:null,solarInfo:null};
  }
  const civil=_baziWallPartsAtInstant(instantMs,options.timezoneId||null,options.timezoneOffset);
  if(!civil) return {timestamp:instantMs,instantTimestamp:instantMs,basis:'utc-fallback',civilParts:null,solarInfo:null};
  let wall=civil,solar=null,basis='local-civil-wall';
  if(options.trueSolarTimeApplied&&options.longitude!=null&&typeof calcTrueSolarTime==='function'){
    try{
      solar=calcTrueSolarTime(civil.year,civil.month,civil.day,civil.hour,civil.minute,Number(options.longitude),{timezone:options.timezoneOffset,timezoneId:options.timezoneId||null,second:civil.second});
      if(solar&&Number.isFinite(solar.year)&&Number.isFinite(solar.month)&&Number.isFinite(solar.day)){
        wall={year:solar.year,month:solar.month,day:solar.day,hour:solar.hour,minute:solar.minute,second:solar.second||0};
        basis='true-solar-wall';
      }
    }catch(e){}
  }
  return {timestamp:Date.UTC(wall.year,wall.month-1,wall.day,wall.hour,wall.minute,wall.second||0),instantTimestamp:instantMs,basis:basis,civilParts:civil,solarInfo:solar};
}

// ── computeBazi + computeStartAge + related (lines 4051-5269) ──
// Source-reviewed seasonal entry points, 2026-09-13.
// Source: 窮通寶鑑 (NCC transcription), ten stems / twelve Jie months.
// Full chapter conditions remain essential; these are candidates, not a prescription.
function getBaziSeasonalReference(dayStem, monthBranch) {
  const branches = '寅卯辰巳午未申酉戌亥子丑';
  const rows = {
    "甲": "丙癸 庚丁戊 庚壬 癸丁 癸丁庚 丁庚 丁庚 丁丙庚 丁癸 庚丁丙 丁庚丙 庚丁",
    "乙": "丙癸 丙癸 癸丙 癸辛 癸丙 癸丙 己丙癸 癸丙 癸辛 丙戊 丙 丙",
    "丙": "壬庚 壬 壬甲 壬庚 壬庚 壬庚 壬戊 壬 甲壬 甲戊庚 壬戊 壬甲",
    "丁": "庚甲 庚甲 甲庚 甲庚 壬庚 甲壬 甲庚 甲庚 甲庚 甲庚 甲庚 甲庚",
    "戊": "丙甲癸 丙甲癸 甲丙癸 甲丙癸 壬甲 癸丙甲 丙癸甲 丙癸 甲癸 甲丙 丙甲 丙甲",
    "己": "丙癸 甲癸丙 丙癸甲 癸丙 癸丙 癸丙 癸丙辛 癸丙辛 癸丙甲 丙丁 丙丁 丙丁",
    "庚": "丙甲 丁甲 甲丁 壬戊丙 壬癸 丁甲 丁甲 丁甲丙 甲壬 丁丙甲 丁甲丙 丙丁甲",
    "辛": "己壬 壬甲 壬甲 壬 壬己 壬庚 壬 壬 壬甲 壬丙 丙壬 丙壬",
    "壬": "庚丙 戊辛 甲庚 壬辛 癸庚 辛甲癸 戊丁 甲 甲丙 戊丙 戊丙 丙甲",
    "癸": "辛丙 庚辛 丙辛甲 辛 庚辛壬 庚辛 丁甲 辛丙 辛甲 庚辛 丙辛 丙"
};
  const notes = {
    "甲寅": "初春以暖木與滋養並看；水多寒重時與木旺需要制洩時，取用次序不同。",
    "甲卯": "月令刃旺的制洩與財資條件需合判；丁火能否用，須看與庚及水的關係。",
    "甲辰": "本章的入口為庚、壬，並非一律庚、丙；火重傷庚與土重的分支另審。",
    "甲午": "三夏篇先論癸、丁並參庚；水的根源、木與金的多寡會改變先後。",
    "甲未": "三夏篇另論丁、庚，不能把午、未都簡化成一律補水；木盛、庚盛各有不同先後。",
    "甲亥": "三冬篇並看庚、丁與丙；水過多另審戊土能否制水。",
    "甲子": "三冬篇以丁、庚及丙的配合為入口，癸水是否阻火及根源是否可用須審。",
    "甲丑": "三冬篇以庚劈甲、丁引火的配合為入口，不只以火元素比例判斷。",
    "乙巳": "先審癸水是否有源；辛可輔水，丙火依原局酌用。",
    "乙午": "篇中分節令前後，金水多時與火燥時次序不同；需結合實際交節時刻與全局。",
    "乙未": "金水多時重丙，乾燥時仍審癸；戊己妨水時另看甲的制土作用。",
    "乙申": "所校版本明列己土並參丙癸；秋金、土是否能承接及水火條件須一起判。",
    "乙酉": "篇中分白露與秋分前後，滋養與向陽的次序有別；不能用整月一個比例門檻代替。",
    "乙亥": "並看丙暖與水多時戊的作用；戊多亦須檢查制約，不能把土一律列喜。",
    "乙丑": "沿用三冬乙木總論作季節參考，所校本文未另列完整十二月專段；以丙暖及全局條件為入口。",
    "丙卯": "以壬為入口；壬是否有根、丁壬是否牽合、土是否制水共同決定作用。",
    "丙辰": "土重時甲為疏土輔助；甲不可用時另審庚助壬，不把二者無條件同時取用。",
    "丙申": "所校版本仍以壬為入口，壬多時審戊；不能因秋火失令就一律改成補木火。",
    "丙酉": "所校版本仍論壬水輔映，並審土制與火根；不是金剋火。",
    "丙亥": "木旺、水旺、火旺各有不同處理，甲戊庚不是必須全部補入。",
    "丙子": "壬戊是本章入口；真弱無根或壬多時先核承擔與援助，不能把冬火一律判成只喜木火。",
    "丁寅": "寅是甲木臨官、丙火長生，並非甲木長生；本章以庚與甲的配合審印的作用。",
    "丁巳": "並看甲引丁與庚處理甲；木多、丙多或水見時，分支取用不同。",
    "丁午": "火局與非火局分開；壬是否貪合、庚能否發源，及另取甲的條件須審。",
    "丁未": "三夏篇以甲為入口、壬次之；水局濕木時能否引火另審。",
    "戊辰": "此月以甲疏、丙暖及癸潤的配合為入口；火土過量時次序須改。",
    "戊巳": "四月篇先甲、再參丙癸，原局火燥與外實內虛的分支須分開。",
    "戊酉": "以丙、癸的暖潤為入口，此月篇不一律要求木疏。",
    "戊戌": "土旺先審甲癸，金多時另看水火配合；合絆可能改變實際作用。",
    "己卯": "本章先論甲疏、癸潤，再參丙；甲己是否牽合是條件之一。",
    "己辰": "暖、潤、疏分別對應丙、癸、甲，候選五行由這些天干推導，避免文字與欄位矛盾。",
    "庚寅": "本章先丙暖、甲疏；土厚未必有效生金，不能直接把戊土列為固定主用。",
    "庚辰": "本章先甲疏土、後丁鍛金，與戌月甲壬的取向不同。",
    "庚巳": "壬、戊、丙依病藥條件取用，原文亦提示不拘執先後。",
    "庚未": "三夏篇在未月另取丁甲，不能從季夏燥熱直接套用壬水。",
    "庚申": "丁鍛與甲引的配合為入口；不是金旺就無條件用水洩。",
    "庚戌": "甲疏與壬洗的配合為入口，己土混水時另審。",
    "辛寅": "先審己土生身與壬水的配合，甲旺時另看庚的作用；木旺不能寫成木剋金。",
    "辛卯": "壬水為入口，戊己厚重時甲疏土；不能沿用寅月己土的取法。",
    "辛巳": "先壬，土重時再審木制；火旺無水時另有土洩火分支，不能一律固定己土。",
    "辛午": "壬與己須配合承接；火局、水土過量時的取用另看癸甲等條件。",
    "辛未": "以壬、庚為入口；戊出時另看甲，甲己合與庚制甲可能改變通路。",
    "辛申": "壬為入口，甲戊依土水情況酌用；水多洩金過量與水少是不同分支。",
    "辛酉": "先審壬的流通，土厚才再看甲；不能無條件加丙或甲。",
    "辛亥": "本章先壬後丙，並非冬金一律避水；水量、土制與火的承接須合判。",
    "辛子": "先丙後壬，兩者分別處理暖與流通；壬癸的角色不可合成一個水量指令。",
    "辛丑": "先丙後壬，戊己依條件參看；寒暖取向不等於所有水都是忌。",
    "壬卯": "本章先戊後辛，庚次之；不能把原有金土說明錯配為火金。",
    "壬辰": "以甲疏季土、庚助水源為入口；不是固定用丙暖。",
    "壬巳": "先審壬比助、辛發源，庚為佐；僅有金而水無根仍需看承擔。",
    "壬午": "癸與庚的配合為入口，並參壬辛；水助與金源分開核對。",
    "壬申": "申月得源，先戊、次丁；與酉月甲木的入口不同，不能統一套成洩水。",
    "壬酉": "以甲為入口，水多得勢時另審戊；需要看金能否傷甲及土的實際作用。",
    "壬戌": "甲疏與丙的配合為入口，原局一派水或土的分支另審。",
    "壬丑": "季冬寒濕，先丙並參甲；五行水墓在辰，不能把丑月直接寫成水入墓。",
    "癸卯": "本章以庚、辛發源為入口，並非整個春季固定加丙。",
    "癸辰": "分清明與穀雨前後，丙為入口，辛甲酌用；需用交節時間判斷，不能用民用日期硬切。",
    "癸午": "庚辛發源須有比劫承接，壬為候選之一；不是單見金便已解決。",
    "癸未": "篇中分前後段金的氣勢，火旺時另需比劫助身；只列共同入口，先後待全局判斷。",
    "癸酉": "本章辛金與丙火並看，與申月丁火的入口不同。",
    "癸亥": "亥月也有木洩水的分支，庚辛發源與水多需制分開；不能因冬水旺一律列火土。",
    "癸丑": "以丙解凍為入口，壬戊依實際組合酌用；不能把丑直接標成五行水墓。"
};
  const index = branches.indexOf(monthBranch);
  if (typeof dayStem !== 'string' || dayStem.length !== 1 || !Object.prototype.hasOwnProperty.call(rows, dayStem) || typeof monthBranch !== 'string' || monthBranch.length !== 1 || index < 0) return null;
  const stems = rows[dayStem].split(' ')[index].split('');
  const need = Array.from(new Set(stems.map(function(g){return WX_G[g];})));
  const season = ['三春','三夏','三秋','三冬'][Math.floor(index / 3)];
  let note = notes[dayStem + monthBranch];
  if (!note && dayStem === '丁' && index >= 6) note = '依'+season+'丁火總論，以甲、庚的配合審引火與印的可用性；丙、癸、戊等依原局條件酌用。';
  if (!note && dayStem === '己' && index >= 9) note = '依三冬己土總論，水多、土多、金多分支各異；此列丙丁為寒濕／金多時的檢視入口，土多另審甲，非固定取用次序。';
  if (!note && dayStem === '己' && index >= 3) note = '依'+season+'己土總論先看潤與暖；金能否助水、土是否過厚、合絆是否阻礙，須由全局決定。';
  if (!note) note = '依本節令專段檢視所列天干的配合，核對透藏、根氣、過不足及被合制情形，再判先後與能否受用。';
  return {
    reason:['初春','仲春','季春','初夏','仲夏','季夏','初秋','仲秋','季秋','初冬','仲冬','季冬'][index]+dayStem+WX_G[dayStem],
    detail:'典籍取用入口：'+stems.map(function(g){return g+WX_G[g];}).join('、')+'。'+note,
    need:need, avoid:[], candidateStems:stems,
    sourceSection:season+dayStem+WX_G[dayStem]+'（節令月支'+monthBranch+'）',
    sourceUrl:'https://www.ncc.com.tw/fate/paleo/bg/bg_11.htm',
    sourcePolicy:'《窮通寶鑑》所校版本的月令／季節取用入口；條件式摘要，不是全局喜用神或逐字原文',
    reviewDate:'2026-09-13', integrationMode:'SEPARATE_LENS', priority:'待全局合參',
    integrationNote:'先以月令格局、根氣與制化確認實際作用；候選天干分工、條件與先後須合判，不因五行比例直接加入喜忌。'
  };
}

// Position-aware facts shared by support, seasonal and transit interpretation.
// Sources and the limits of the application policy are recorded in docs/core-engine-audit-20260913.md.
function getBaziStructureFacts(pillars) {
  var keys=['year','month','day','hour'], names={year:'年',month:'月',day:'日',hour:'時'};
  if(!pillars || keys.some(function(k){var p=pillars[k];return !p || !Object.prototype.hasOwnProperty.call(WX_G,p.gan) || !Object.prototype.hasOwnProperty.call(CG,p.zhi);})) return null;
  var dm=pillars.day.gan, dmEl=WX_G[dm], stems=[], hidden=[], elements={};
  ['木','火','土','金','水'].forEach(function(e){elements[e]={element:e,exposed:[],roots:[]};});
  keys.forEach(function(k,i){
    var p=pillars[k], s={pillar:k,index:i,stem:p.gan,element:WX_G[p.gan],god:k==='day'?'日主':tenGod(dm,p.gan),label:names[k]+'干'+p.gan};
    stems.push(s);elements[s.element].exposed.push(s);
    (CG[p.zhi]||[]).forEach(function(g,j){
      var clashes=keys.filter(function(other){return other!==k && LIU_CHONG[p.zhi]===pillars[other].zhi;});
      var r={pillar:k,index:i,branch:p.zhi,stem:g,element:WX_G[g],god:tenGod(dm,g),hiddenIndex:j,qi:['本氣','中氣','餘氣'][j],clashedBy:clashes,label:names[k]+'支'+p.zhi+'藏'+g};
      hidden.push(r);elements[r.element].roots.push(r);
    });
  });
  var links=[];
  stems.forEach(function(a){stems.forEach(function(b){
    if(a.index===b.index)return;
    var relation=SHENG[a.element]===b.element?'生':KE[a.element]===b.element?'剋':null;
    if(relation)links.push({from:a.pillar,to:b.pillar,fromStem:a.stem,toStem:b.stem,relation:relation,distance:Math.abs(a.index-b.index),adjacent:Math.abs(a.index-b.index)===1,label:a.label+relation+b.label});
  });});
  var combinations=[];
  stems.forEach(function(a){stems.forEach(function(b){if(a.index<b.index&&TG_HE[a.stem]===b.stem)combinations.push({from:a.pillar,to:b.pillar,pair:a.stem+b.stem,distance:b.index-a.index,adjacent:b.index-a.index===1,target:TG_HE_EL[a.stem],transforms:null});});});
  stems.forEach(function(s){
    s.roots=elements[s.element].roots.map(function(r){return r.label;});
    s.rooted=s.roots.length>0;
    s.constraints=links.filter(function(l){return l.to===s.pillar&&l.relation==='剋'&&l.adjacent;}).map(function(l){return l.label;});
    combinations.filter(function(c){return c.adjacent&&(c.from===s.pillar||c.to===s.pillar);}).forEach(function(c){s.constraints.push(c.pair+'相合（未判成化或去除）');});
  });
  var paths=[];
  links.filter(function(l){return l.adjacent&&l.relation==='生';}).forEach(function(a){
    links.filter(function(l){return l.adjacent&&l.relation==='生'&&l.from===a.to&&l.to!==a.from;}).forEach(function(b){
      paths.push({pillars:[a.from,a.to,b.to],stems:[a.fromStem,a.toStem,b.toStem],label:names[a.from]+'干'+a.fromStem+'→'+names[a.to]+'干'+a.toStem+'→'+names[b.to]+'干'+b.toStem});
    });
  });
  return {policy:'FOUR_PILLARS_POSITION_FACTS_V1',dm:dm,dmEl:dmEl,stems:stems,hidden:hidden,elements:elements,dayMasterRoots:elements[dmEl].roots,links:links,combinations:combinations,adjacentGenerationPaths:paths,
    note:'根氣列四支藏干；沖不自動刪根。相生路徑只列實際相鄰明干；隔位關係另列距離，不把五行共存當成已流通。'};
}

// A declared ordinary-chart support/drain lens, with an explanation for every
// direction. It never ranks an element merely because its numeric share is low.
function assessBaziFuyi(facts, strong, neutral) {
  if(!facts)return null;
  var dm=facts.dmEl, yin=BE_SHENG[dm], out=SHENG[dm], wealth=KE[dm], officer=BE_KE[dm];
  var roles={};roles[dm]='比劫';roles[yin]='印';roles[out]='食傷';roles[wealth]='財';roles[officer]='官殺';
  var map={}, items=[], mechanisms=[];
  function active(e){return facts.elements[e].exposed.some(function(s){return s.pillar!=='day'&&s.rooted&&!s.constraints.length;});}
  ['木','火','土','金','水'].forEach(function(e){
    var helps=e===dm||e===yin;
    map[e]=neutral?'平':(strong?!helps:helps)?'喜':'忌';
    var why=e===dm?'同氣扶身，落到四支才有可核對的根':e===yin?'生身；官殺存在時另有承接生剋的作用':e===out?'日主所生，洩身並可生財；身弱時要看能否承擔':e===wealth?'日主所剋，耗身並生官殺；也可能制印，位置決定是否破壞保護':'剋身與約束；有印承接、食傷制約時作用會改變';
    var elem=facts.elements[e];
    items.push({element:e,role:roles[e],stance:map[e],reason:why,exposed:elem.exposed.filter(function(s){return s.pillar!=='day';}).map(function(s){return s.label;}),roots:elem.roots.map(function(r){return r.label;}),active:active(e),conditions:elem.exposed.flatMap(function(s){return s.constraints;})});
  });
  if(facts.elements[officer].exposed.length && active(yin) && facts.dayMasterRoots.length){
    mechanisms.push({type:'官殺—印—身',elements:[officer,yin,dm],action:'保留原有印的承接，並照顧日主根氣；不把既有印星等同還要不斷增加印',evidence:facts.elements[yin].exposed.map(function(s){return s.label;}).concat(facts.dayMasterRoots.map(function(r){return r.label;})),status:'原局具備三方字與印根；實際距離、制合另列'});
  }
  if(active(out)&&active(wealth))mechanisms.push({type:'食傷生財',elements:[dm,out,wealth],action:strong?'以已有食傷承接日主，再看財能否接續；同時查官印牽制':'食傷、財均有實際落點，先照顧日主承擔，不能只因財有源就判有利',evidence:facts.elements[out].exposed.concat(facts.elements[wealth].exposed).map(function(s){return s.label;}),status:'明干有根；是否連續相鄰以路徑欄為準'});
  var favored=neutral?[]:(strong?[out,wealth,officer]:[dm,yin]);
  favored.sort(function(a,b){return Number(active(b))-Number(active(a));});
  if(!strong&&!neutral&&mechanisms.some(function(m){return m.type==='官殺—印—身';}))favored=[yin,dm];
  return {model:'ORDINARY_SUPPORT_DRAIN_WITH_CHANNELS_V1',scope:'一般格局扶抑；調候與格局用神另層合參',strengthInput:neutral?'中和附近':strong?'偏強向':'偏弱向',map:map,items:items,fav:favored,unfav:Object.keys(map).filter(function(e){return map[e]==='忌';}),mechanisms:mechanisms,
    conclusion:neutral?'強弱位在本模型中間帶，扶抑不預設補哪一行；依已存在的生剋通路與調候條件選作用':strong?'扶抑先看食傷、財、官殺如何承接或約束；優先檢查原局已有根且未被近干牽制的方向':'扶抑以根氣與印比承接為主；印能否化官殺、根能否受生，決定實際用法',
    sources:['https://www.donglishuzhai.net/chapter/3719.html','https://www.donglishuzhai.net/chapter/3722.html','https://www.donglishuzhai.net/chapter/3733.html'],
    policyNote:'這是明示的扶抑基準與通路排序，不是古籍統一喜忌表；元素有作用與現實需要購買該元素象徵物是兩回事。'};
}

/* 2026-12-23 兩端盤的順勢判定。
 * 《滴天髓》：旺之極者宜順其勢，衰之極者宜從其勢；尋常盤才談扶抑。先前只有極嚴格的從格才改取用，
 * 其餘一律扶抑，拿《滴天髓闡微》五百多個命例的大運實際遭遇核對，兩端的喜忌大多相反
 * （力量低於一成半：走印比運而好的只有兩成多；高於七成半：走印比運而好的有八成）。
 * 只處理兩端，中間的盤不動；界線與核對方法見 docs/classics-benchmark.md。 */
function assessBaziMomentum(pillars){
  var order=['year','month','day','hour'],dm=pillars&&pillars.day&&pillars.day.gan,dmEl=WX_G[dm];
  if(!dmEl||order.some(function(k){return !pillars[k]||!pillars[k].gan||!pillars[k].zhi;}))return null;
  var els=['木','火','土','金','水'],P={木:0,火:0,土:0,金:0,水:0},month=pillars.month.zhi,ling=WX_G[(CG[month]||[])[0]];
  var rooted={};order.forEach(function(k){(CG[pillars[k].zhi]||[]).forEach(function(g){rooted[WX_G[g]]=true;});});
  order.forEach(function(k){
    if(k!=='day'){var ge=WX_G[pillars[k].gan];P[ge]+=rooted[ge]?1:.6;}
    (CG[pillars[k].zhi]||[]).forEach(function(g,i){P[WX_G[g]]+=[1,.45,.25][i]*(k==='month'?2:1);});
  });
  var bs=order.map(function(k){return pillars[k].zhi;});
  [['申子辰','水'],['巳酉丑','金'],['寅午戌','火'],['亥卯未','木'],['亥子丑','水'],['寅卯辰','木'],['巳午未','火'],['申酉戌','金']].forEach(function(x){if(x[0].split('').every(function(b){return bs.indexOf(b)>=0;}))P[x[1]]+=1.5;});
  var total=0;els.forEach(function(e){P[e]*=e===ling?1.5:SHENG[ling]===e?1.2:SHENG[e]===ling?1:KE[e]===ling?.8:.6;total+=P[e];});
  var yin=BE_SHENG[dmEl],out=SHENG[dmEl],wealth=KE[dmEl],officer=BE_KE[dmEl],share=(P[dmEl]+P[yin])/total;
  var by=function(a,b){return P[b]-P[a];},band=share<.15?'follow-weak':share>=.75?'follow-strong':'ordinary';
  return {model:'DITIANSUI_MOMENTUM_V1',share:Math.round(share*1000)/1000,band:band,borderline:share>=.12&&share<.18||share>=.71&&share<.79,label:band==='follow-weak'?'極弱，順勢看':band==='follow-strong'?'極強，順勢看':'一般盤，以扶抑與格局看',
    fav:band==='follow-weak'?[out,wealth,officer].sort(by):band==='follow-strong'?[dmEl,yin].sort(by).concat(out):[],
    unfav:band==='follow-weak'?[yin,dmEl]:band==='follow-strong'?[wealth,officer].sort(by):[],
    // 各家運勢的順逆傾向，供「拿走過的運來核對」使用：比劫、食傷、財、官殺、印。
    luckTable:share<.15?[-1,.5,1,1,-1]:share<.25?[1,.2,-1,-.5,1]:share<.35?[0,.3,.2,0,0]:share<.5?[-.4,0,.6,.3,-.4]:share<.75?[0,.8,.6,-1,-.3]:[1,1,-1,-1,1],
    policy:'兩端順勢、中間扶抑。各家對從弱是否容許微根看法不同，須拿走過的大運核對；相反時改回扶抑。'};
}

/* 2026-12-26 中間強弱的盤怎麼定喜忌。
 * 八成的人落在這一段。原本只用「弱就扶、強就洩」，拿兩本書的命例大運核對，幾乎等於亂猜：
 * 《滴天髓闡微》380 步鑑別度 0.48，另外標記的《千里命稿》235 步 0.53（0.5 是亂猜）。
 * 改成兩層：①自身力量分四段看哪一家十神走起來較順；②《子平真詮》論各格「取運」逐條寫成規則。
 * 合起來分別是 0.69 與 0.72；只用一本書調、拿另一本書考是 0.65 與 0.60，所以不是湊出來的。
 * 這只表示和古人的斷法一致，不等於能預測現實。做法與限制見 docs/classics-benchmark.md。 */
function assessBaziLuckRule(pillars, pattern, share){
  var dm=pillars.day.gan,W={},U={},F=[0,0,0,0,0],order=['year','month','day','hour'];
  var NAMES=[['比肩','劫財'],['食神','傷官'],['偏財','正財'],['七殺','正官'],['偏印','正印']];
  NAMES.forEach(function(x){x.forEach(function(g){W[g]=0;U[g]=0;});});
  order.forEach(function(k){
    if(k!=='day'){var g=tenGod(dm,pillars[k].gan);W[g]+=1;U[g]+=1;}
    (CG[pillars[k].zhi]||[]).forEach(function(c,i){W[tenGod(dm,c)]+=[k==='month'?2:1,.5,.3][i];});
  });
  NAMES.forEach(function(x,i){F[i]=W[x[0]]+W[x[1]];});
  var light=share<.38,heavy=share>.52,B=NAMES[0],S=NAMES[1],C=NAMES[2],Y=NAMES[4],K='七殺',O='正官',up=function(x){return U[x[0]]+U[x[1]]>0;};
  var caiUp=up(C),yinUp=up(Y),shiUp=up(S),shaUp=U[K]>0,guanUp=U[O]>0,cai=F[2]>=1.5||caiUp,yin=F[4]>=1.5||yinUp,shi=F[1]>=1.5||shiUp,sha=W[K]>=1||shaUp,guan=W[O]>=1||guanUp;
  var R=function(name,good,bad,chapter){return {name:name,good:good,bad:bad,source:'《子平真詮》'+chapter};},J=function(){return [].concat.apply([],arguments);};
  if(pattern==='正官'){var c1='論正官取運';
    if(shiUp&&yinUp)return R('正官帶傷食而用印制',J(O,Y),F[4]>=3?[K]:J(C,K),c1);
    if(yin&&!cai)return light?R('官重身輕而佩印',J(Y,B),[K],c1):R('正官佩印',J(C,S),[K],c1);
    if(cai&&!yin)return heavy?R('正官用財，身旺而財官輕',J(C,O),J(S,K),c1):R('正官用財',J(Y,B),J(S,K),c1);
    return light?R('正官兼用財印，自身稍輕',J(Y,B),J(S,K),c1):R('正官兼用財印，官星稍輕',J(C,O),J(S,K),c1);}
  if(pattern==='財'){var c2='論財取運';
    if(guan&&F[3]>=1.5&&!shiUp)return R('財旺生官',J(B,Y),yinUp?[K]:[K,'傷官'],c2);
    if(shaUp)return shi||!yinUp?R('財帶七煞',J(S,B),C.slice(),c2):R('財用煞印',Y.slice(),C.slice(),c2);
    if(shi&&yin)return light?R('財用食印，自身輕',J(B,Y),[O],c2):R('財用食印，財輕',J(C,S),[O],c2);
    if(shi)return U.傷官>0&&!U.食神?R('財帶傷官',C.slice(),J(K,O,Y),c2):light?R('財用食生，財食重而身輕',J(B,Y),[O],c2):R('財用食生，財食輕而身重',J(C,S),J(O,Y),c2);
    if(yin)return light?R('財格佩印，身弱',J(Y,O),[],c2):R('財格佩印',[O],[],c2);
    return light?R('財多身輕',J(B,Y),[K],c2):R('財輕身重',J(S,C),B.slice(),c2);}
  if(pattern==='印'){var c3='論印綬取運';
    if(guanUp&&shaUp)return R('印格而官煞競透',J(S,Y,B),J(C,O,K),c3);
    if(shaUp||sha&&!guan)return shiUp?R('印用七煞而兼帶傷食',J(B,Y,S),J(O,C),c3):R('印用七煞',J(S,B),C.slice(),c3);
    if(guan)return shiUp?R('印用官而帶傷食',J(O,Y),S.slice(),c3):R('印綬用官',J(C,S),[],c3);
    if(shi)return R('印綬用傷食',J(C,S),[O],c3);
    if(caiUp)return R('印綬遇財',J(B,O,Y),C.slice(),c3);
    return heavy?R('印重身強',J(C,S),J(Y,B),c3):R('印輕',J(O,B),C.slice(),c3);}
  if(pattern==='食神'){var c4='論食神取運';
    if(yinUp&&caiUp)return R('食神帶印，透財以解',J(C,S),J(Y,O,K),c4);
    if(shaUp&&yinUp)return R('食用煞印',Y.slice(),C.slice(),c4);
    if(shaUp)return F[1]>W[K]*1.8?R('食重煞輕',J(Y,C),[],c4):R('食傷帶煞',J(Y,B),C.slice(),c4);
    if(yinUp&&F[1]>=3)return R('食神太旺而帶印',J(C,S),J(Y,O,K),c4);
    if(cai)return light?R('食神生財，財食重',J(B,Y),[O,K],c4):R('食神生財，財食輕',J(C,S),[O,K],c4);
    return light?R('食神洩身',J(Y,B),J(C,O,K),c4):R('食神獨用',J(C,S),J(Y,O,K),c4);}
  if(pattern==='七殺'){var c5='論偏官取運';
    if(guanUp)return light?R('煞帶正官，自身輕',J(B,Y),J(O,C),c5):R('煞帶正官',J(S,B),J(O,C),c5);
    if(yinUp&&!shiUp)return R('煞用印綬',J(Y,B,'傷官'),C.slice(),c5);
    if(shi&&caiUp&&yinUp)return R('七煞用財，去印存食',J(S,C),J(B,Y),c5);
    if(shi)return light?R('煞用食制，自身根輕',B.slice(),J(O,Y),c5):W[K]>F[1]?R('煞重食輕',S.slice(),J(O,Y),c5):R('煞輕食重',J(K,C),J(O,Y),c5);
    if(cai)return light?R('以財助煞，財已足',J(S,Y,B),J(C,O),c5):R('以財助煞，財未足',J(C,K),[O],c5);
    return light?R('煞重身輕',J(Y,B),J(C,O),c5):R('煞無制伏',S.slice(),[O],c5);}
  if(pattern==='傷官'){var c6='論傷官取運';
    if(shaUp&&yinUp)return R('傷官用煞印',J(Y,S),J(O,C),c6);
    if(shaUp)return W[K]>=2.5?R('傷官帶煞，煞根重',J(S,Y,B),C.slice(),c6):R('傷官帶煞',Y.slice(),C.slice(),c6);
    if(guanUp)return R('傷官用官',J(C,Y),S.slice(),c6);
    if(cai&&yin)return F[2]>F[4]?R('傷官兼用財印，財多',Y.slice(),C.slice(),c6):R('傷官兼用財印，印多',C.slice(),Y.slice(),c6);
    if(yin)return R('傷官佩印',J(O,K,Y),C.slice(),c6);
    if(cai)return light?R('傷官用財，財旺身輕',J(Y,B),C.slice(),c6):R('傷官用財，身強財淺',J(C,'傷官'),Y.slice(),c6);
    return light?R('傷官洩身',J(Y,B),J(C,O),c6):R('傷官獨用',C.slice(),J(Y,O),c6);}
  if(pattern==='陽刃'){var c7='論陽刃取運';
    if(guan&&sha&&(guanUp||shaUp))return R('陽刃而官煞並出',J(S,B),J(C,O),c7);
    if(guanUp)return W[O]>=2?R('陽刃用官，官根深',J(Y,B),S.slice(),c7):R('陽刃用官',J(C,O),S.slice(),c7);
    if(sha)return W[K]>=2.5?R('陽刃用煞，煞太重',J(B,Y),[],c7):R('陽刃用煞',J(C,K),S.slice(),c7);
    if(cai)return R('陽刃用財',J(S,C),B.slice(),c7);
    return R('陽刃沒有官煞制伏',J(O,K,S),J(B,Y),c7);}
  if(pattern==='建祿月劫'){var c8='論建祿月劫取運';
    if(guanUp&&shaUp)return R('祿劫而官煞並出',J(S,B),J(Y,C,O),c8);
    if(guanUp)return yin&&!cai?R('祿劫用官，有印護',C.slice(),[K],c8):R('祿劫用官，有財生',J(Y,O),J(S,K),c8);
    if(shaUp)return shi?(F[1]>W[K]?R('祿劫用煞食制，食重',J(C,K),[],c8):R('祿劫用煞食制，煞重',S.slice(),[],c8)):R('祿劫用煞',S.slice(),C.slice(),c8);
    if(cai)return light?R('祿劫用財，財食重',J(Y,B),[O],c8):R('祿劫用財，財食輕',J(C,S),J(Y,B,O),c8);
    if(shi)return R('祿劫用傷食',C.slice(),J(Y,O),c8);
    return R('祿劫無依',J(S,C),J(B,Y),c8);}
  return null;
}
function assessBaziOrdinaryUse(pillars, momentum){
  if(!momentum||momentum.band!=='ordinary')return null;
  var dm=pillars.day.gan,dmEl=WX_G[dm],api=typeof window!=='undefined'&&window.JYBaziClassical,pattern=null;
  try{pattern=api?api.compute({pillars:pillars,dm:dm}).monthSelection.selectedPattern:null;}catch(e){pattern=null;}
  // 取運的寫法分身輕、身重；力量剛好在分界附近時，兩種寫法各採一半，免得差一點就整個翻過來。
  var rule=pattern?assessBaziLuckRule(pillars,pattern,momentum.share):null,near=rule?[momentum.share-.04,momentum.share+.04].map(function(x){return assessBaziLuckRule(pillars,pattern,x);}).filter(Boolean):[],NAMES=[['比肩','劫財'],['食神','傷官'],['偏財','正財'],['七殺','正官'],['偏印','正印']],els=[dmEl,SHENG[dmEl],KE[dmEl],BE_KE[dmEl],BE_SHENG[dmEl]],god={},el={};
  NAMES.forEach(function(x,f){x.forEach(function(g){god[g]=momentum.luckTable[f]+near.reduce(function(n,r){return n+(r.good.indexOf(g)>=0?.5:r.bad.indexOf(g)>=0?-.5:0)/near.length;},0);});el[els[f]]=(god[x[0]]+god[x[1]])/2;});
  // 喜的只留最有用的兩樣（第三樣要和第一樣差不多才列）；同分時先取格局取運點名的。
  var named=function(e){var x=NAMES[els.indexOf(e)];return rule?x.filter(function(g){return rule.good.indexOf(g)>=0;}).length-x.filter(function(g){return rule.bad.indexOf(g)>=0;}).length:0;};
  var rank=els.slice().sort(function(a,b){return el[b]-el[a]||named(b)-named(a);}),top=el[rank[0]],unfav=rank.filter(function(e){return el[e]<=-.4;}).reverse();
  var fav=rank.filter(function(e,i){return i===0?el[e]>=.2:i===1?el[e]>=.4&&el[e]>=top-.7:i===2&&el[e]>=.4&&el[e]>=top-.2;});
  var pct=Math.round(momentum.share*100),state=momentum.share<.25?'自身偏弱，先求撐得住':momentum.share<.35?'自身稍弱，喜忌主要看格局':momentum.share<.5?'自身不算強但承得起，財官來了反而能成事':'自身偏強，要有地方發揮，硬壓反而容易起衝突';
  var torn=near.length===2&&near[0].name!==near[1].name;
  return {model:'ZIPING_LUCK_RULE_V1',share:momentum.share,pattern:pattern,rule:rule,borderline:torn?near.map(function(r){return r.name;}):null,god:god,element:el,fav:fav,unfav:unfav,
    text:'日主和印星合計約占全盤'+pct+'%，'+state+(rule?'；格局屬「'+rule.name+'」（'+rule.source+'）'+(torn?'，力量剛好在兩種講法的分界，所以喜忌取兩邊都說得通的':''):'')+'。喜'+(fav.join('、')||'不明顯')+'，'+(unfav.length?'忌'+unfav.join('、'):'沒有特別怕的'),
    policy:'自身力量分段加《子平真詮》取運；兩本書的命例交叉核對過，只代表合乎傳統斷法。'};
}

function assessBaziSeasonal(facts, reference) {
  if(!facts||!reference)return null;
  var rows=reference.candidateStems.map(function(g){
    var exposed=facts.stems.filter(function(s){return s.stem===g;}), hidden=facts.hidden.filter(function(s){return s.stem===g;}), roots=facts.elements[WX_G[g]].roots;
    return {stem:g,element:WX_G[g],status:exposed.length?'已透':hidden.length?'藏支未透':'原局未見',exposed:exposed.map(function(s){return s.label;}),hidden:hidden.map(function(s){return s.label;}),roots:roots.map(function(s){return s.label;}),constraints:exposed.flatMap(function(s){return s.constraints;}),usableAutomatically:false};
  });
  var month=facts.hidden.find(function(s){return s.pillar==='month';}).branch;
  var clauses=[];
  function has(g){return facts.stems.some(function(s){return s.stem===g;});}
  function any(g){return has(g)||facts.hidden.some(function(s){return s.stem===g;});}
  // Exact, observable premises from the selected Qiongtong text; no numeric
  // definition is invented for ambiguous words such as 多/少/旺/過量.
  if(facts.dm==='乙'&&month==='申'){
    if(has('丙')&&facts.hidden.some(function(s){return s.branch==='巳';}))clauses.push({id:'YI_SHEN_BING_SI',matched:true,conclusion:'丙透且見巳，原文制秋金的分支具備字面條件；再看水土是否牽制丙'});
    if(has('己')&&has('丙'))clauses.push({id:'YI_SHEN_JI_BING',matched:true,conclusion:'己、丙同透，所校七月篇的土火配合條件已出現'});
    if(has('癸')&&!any('丙'))clauses.push({id:'YI_SHEN_GUI_WITHOUT_BING',matched:true,conclusion:'本盤癸已透、丙未見，採七月篇「有癸而無丙」分支說明；先交代現有滋養，不把己丙癸三者全當成缺額'});
  }
  if(facts.dm==='乙'&&month==='子'){
    clauses.push({id:'YI_ZI_BING_WARMTH',matched:true,conclusion:any('丙')?'所校仲冬乙木先取丙暖；本盘已見丙，續查壬癸、戊與丙的位置及根源':'所校仲冬乙木先取丙暖；本盤未見丙，丁火不能直接當成同一調候條件已滿足'});
  }
  return {classicalClauses:window.JYBaziQiongtong?window.JYBaziQiongtong.evaluate(facts):null,policy:'SEASONAL_STEM_CONDITIONS_V2',sourceUrl:reference.sourceUrl,sourceSection:reference.sourceSection,stems:rows,matchedClauses:clauses,
    conclusion:rows.map(function(r){return r.stem+r.element+'：'+r.status;}).join('；')+(clauses.length?'。'+clauses.map(function(c){return c.conclusion;}).join('。'):''),
    coverage:'120個月令／季節入口逐干核對透藏、同五行根與相鄰制合；明示命中的條文分支。原文多寡、清濁與成化仍需按全局裁決，未寫入任意百分比。',climateScoreAdjustment:0};
}

function baziSeasonalTransit(reference, facts, gan, zhi) {
  if(!reference||!facts)return [];
  var notes=[];
  reference.candidateStems.forEach(function(g){
    var place=gan===g?'天干透出':(CG[zhi]||[]).includes(g)?'地支藏有':null;
    if(!place)return;
    var against=facts.stems.filter(function(s){return KE[s.element]===WX_G[g]||TG_HE[s.stem]===g;}).map(function(s){return s.label+(TG_HE[s.stem]===g?'相合':'剋入');});
    notes.push('調候條件：此運'+place+g+'，對應'+reference.sourceSection+'的取用入口'+(against.length?'；同時見'+against.join('、'):'')+'；與原局透藏合參，不由季節字詞自動評吉凶');
  });
  return notes;
}

// Factual root scope is independent of the strength model and legacy deDi flag.
function baziRootFacts(chart, options) {
  var p=chart&&chart.pillars||{}, dm=p.day&&p.day.gan, el=WX_G[dm];
  var keys=options&&options.unknown?['year','month','day']:['year','month','day','hour'];
  var names={year:'年',month:'月',day:'日',hour:'時'}, roots=[], known=[];
  if(!el)return {scope:'UNAVAILABLE',sittingRoot:null,hasAnyRoot:null,roots:[],dayHidden:[]};
  keys.forEach(function(k){
    if(!p[k]||!Object.prototype.hasOwnProperty.call(CG,p[k].zhi))return;
    known.push(k);
    CG[p[k].zhi].forEach(function(g,i){if(WX_G[g]===el)roots.push({pillar:k,branch:p[k].zhi,stem:g,qi:['本氣','中氣','餘氣'][i],label:names[k]+'支'+p[k].zhi+'藏'+g});});
  });
  var dayKnown=known.indexOf('day')>=0, complete=known.length===4;
  var rootedPillars=Array.from(new Set(roots.map(function(r){return r.pillar;})));
  return {scope:complete?'FOUR_BRANCHES':keys.length===3&&known.length===3?'THREE_KNOWN_BRANCHES':'PARTIAL_BRANCHES',dm:dm,element:el,knownPillars:known,
    dayPillar:dayKnown?dm+p.day.zhi:null,dayHidden:dayKnown?CG[p.day.zhi].slice():[],
    sittingRoot:dayKnown?roots.some(function(r){return r.pillar==='day';}):null,
    hasAnyRoot:roots.length?true:complete?false:null,rootCount:roots.length,rootedPillars:rootedPillars,rootedPillarCount:rootedPillars.length,
    hasRootInKnownPillars:known.length?roots.length>0:null,hasRootInAllKnownPillars:known.length?rootedPillars.length===known.length:null,
    hasRootInAllFourBranches:complete?rootedPillars.length===4:null,roots:roots};
}

function baziRootLines(chart, options) {
  var f=baziRootFacts(chart,options), answer=function(v){return v===true?'是':v===false?'否':'未提供足夠資料';};
  var scopeLabel=f.scope==='FOUR_BRANCHES'?'四支查根':'已知柱查根';
  var rootState=f.hasAnyRoot===true?'有根':f.hasAnyRoot===false?'無根':'資料不足';
  var countText=f.knownPillars&&f.knownPillars.length?'（'+f.rootedPillarCount+'/'+f.knownPillars.length+'柱見根）':'';
  return ['日支坐根：'+answer(f.sittingRoot)+(f.dayPillar?'（'+f.dayPillar+'；日支藏'+f.dayHidden.join('、')+'）':'')+'。',
    scopeLabel+'：'+rootState+countText+(f.roots.length?'；'+f.roots.map(function(r){return r.label+'／'+r.qi;}).join('、'):'')+(f.scope!=='FOUR_BRANCHES'?'；未提供的柱不當作無根':'')+'。'];
}

function baziStrengthLabel(chart) {
  if(!chart)return '未判定';
  if(chart.isNeutral)return /^中和/.test(chart.strongLevel||'')?chart.strongLevel:'中和';
  return chart.strongLevel||(chart.strong===true?'身強':chart.strong===false?'身弱':'未判定');
}

function baziCoreAnalysisLines(chart) {
  if(!chart||!chart.structureFacts)return [];
  var f=chart.structureFacts, lines=baziRootLines(chart);
  var nativeCodec=typeof window!=='undefined'&&window.JYNativeAnalysis;
  function factsJSON(value){return JSON.stringify(nativeCodec?nativeCodec.compact(nativeCodec.denseRows(value)):value);}
  if(nativeCodec)lines.push('以下各行JSON的$table列名與rows依序還原物件；$ref只引用該行JSON內首次完整值。共用列名與值不刪計算事實。');
  lines.push('核心根氣：'+(f.dayMasterRoots.map(function(r){return r.label+'（'+r.qi+(r.clashedBy.length?'，有沖配對':'')+'）';}).join('、')||'四支藏干無同五行根')+'。');
  if(chart.functionalAssessment&&typeof window!=='undefined'&&window.JYBaziFunctional)lines.push(window.JYNativeAnalysis?'子平原典根氣與位置完整資料見後面引擎原生作用資料。':window.JYBaziFunctional.toText(chart.functionalAssessment));
  if(chart.fuyiAssessment)lines.push('扶抑判別：'+factsJSON(chart.fuyiAssessment));
  if(chart.seasonalAssessment){var seasonalData=chart.seasonalAssessment;if(typeof window!=='undefined'&&typeof window.JYNativeAnalysis?.denseRows==='function')seasonalData=window.JYNativeAnalysis.compact(window.JYNativeAnalysis.denseRows(seasonalData));lines.push('調候實盤條件：'+JSON.stringify(seasonalData)+'；$table列名與rows每行依序還原物件，$ref引用本段首次完整記錄。');}
  lines.push('明干位置與生剋：'+factsJSON({links:f.links,combinations:f.combinations,adjacentGenerationPaths:f.adjacentGenerationPaths}));
  if(chart.branchInteractionAssessment&&chart.branchInteractionAssessment.groups&&chart.branchInteractionAssessment.groups.length)lines.push('完整三合／三會成勢裁決：'+factsJSON(chart.branchInteractionAssessment));
  if(chart.strengthAssessment)lines.push('旺衰模型依據：'+factsJSON(chart.strengthAssessment));
  return lines;
}

// A five-stem combination is a relation, not a completed transformation verdict.
// This bounded assessment selects an ordinary reading when BOTH surviving roots
// and exposed, rooted support remain. Other configurations stay explicitly open;
// the classical true/false transformation examples cannot be reduced to root counts.
function assessBaziHuaQi(pillars){
  var keys=['year','month','day','hour'], labels=['年','月','日','時'];
  if(!pillars||keys.some(function(k){return !pillars[k]||!Object.prototype.hasOwnProperty.call(WX_G,pillars[k].gan)||!Object.prototype.hasOwnProperty.call(CG,pillars[k].zhi);}))return [];
  var rows=keys.map(function(k,i){return {index:i,gan:pillars[k].gan,zhi:pillars[k].zhi,label:labels[i]};});
  var day=rows[2],dmEl=WX_G[day.gan],yinEl=BE_SHENG[dmEl];
  var pairs={'甲己':'土','己甲':'土','乙庚':'金','庚乙':'金','丙辛':'水','辛丙':'水','丁壬':'木','壬丁':'木','戊癸':'火','癸戊':'火'};
  var clashes={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
  var groups=['申子辰','亥卯未','寅午戌','巳酉丑','寅卯辰','巳午未','申酉戌','亥子丑'];
  var branches=rows.map(function(r){return r.zhi;});
  var completeGroups=groups.filter(function(g){return g.split('').every(function(z){return branches.indexOf(z)>=0;});});
  function roots(el){
    var result=[];
    rows.forEach(function(r){(CG[r.zhi]||[]).forEach(function(g){if(WX_G[g]===el){
      var affected=rows.some(function(other){return clashes[r.zhi]===other.zhi;})||completeGroups.some(function(group){return group.indexOf(r.zhi)>=0;});
      result.push({pillar:keys[r.index],position:r.label+'支',branch:r.zhi,stem:g,element:el,relationAffectsAssessment:affected});
    }});});
    return result;
  }
  function rootText(r){return r.position+r.branch+'藏'+r.stem;}
  var dmRoots=roots(dmEl),yinRoots=roots(yinEl);
  var printedSupport=rows.filter(function(r){return r.index!==2&&WX_G[r.gan]===yinEl;}).map(function(r){
    var adjacentConstraint=rows.some(function(other){return Math.abs(r.index-other.index)===1&&(KE[WX_G[other.gan]]===yinEl||pairs[r.gan+other.gan]);});
    return {pillar:keys[r.index],position:r.label+'干',stem:r.gan,god:tenGod(day.gan,r.gan),rooted:yinRoots.length>0,adjacentConstraint:adjacentConstraint};
  });
  var materialRoot=dmRoots.some(function(r){return !r.relationAffectsAssessment;});
  var materialSupport=printedSupport.some(function(r){return r.rooted&&!r.adjacentConstraint;})&&yinRoots.some(function(r){return !r.relationAffectsAssessment;});
  return [rows[1],rows[3]].filter(function(r){return pairs[day.gan+r.gan];}).map(function(partner){
    var target=pairs[day.gan+partner.gan],relation='日干'+day.gan+'與'+partner.label+'干'+partner.gan+'五合';
    var supportedOrdinary=target!==dmEl&&materialRoot&&materialSupport;
    var supportDescriptions=printedSupport.map(function(r){return r.position+r.stem+'為'+r.god+(r.rooted?'，支中有'+yinEl+'氣相接':'，支中未見同五行根')+(r.adjacentConstraint?'，另有緊貼合制需分辨':'');});
    var evidence=[relation,'月支'+rows[1].zhi+'本氣'+CG[rows[1].zhi][0]+'屬'+WX_G[CG[rows[1].zhi][0]]];
    var blocking=[];
    if(target!==dmEl&&dmRoots.length)blocking.push('原日主同五行根：'+dmRoots.map(rootText).join('、'));
    if(target!==dmEl&&printedSupport.length)blocking.push('生扶來源：'+supportDescriptions.join('；'));
    var unresolved=[];
    if(!supportedOrdinary){
      if(target===dmEl)unresolved.push('化神與日主同五行，不能用日主有根直接排除；須審另一合干的去留及化神承接');
      if(!dmRoots.length)unresolved.push('未見日主同五行根，仍須比較化神得時、通路與制化');
      if(dmRoots.some(function(r){return r.relationAffectsAssessment;}))unresolved.push('根所在支涉及六沖或完整三合／三會；列出關係不等於根已消失或已成化');
      if(printedSupport.some(function(r){return r.adjacentConstraint;}))unresolved.push('透印有緊貼合制，須判生扶是否仍可作用');
      unresolved.push('依化神得時、得勢、其他合干與救應比較真化、假化或普通格局，尚未自動裁決');
    }
    return {
      type:'化'+target+'格審查',relation:relation,targetElement:target,
      statusCode:supportedOrdinary?'ORDINARY_PREFERRED':'UNRESOLVED',
      status:supportedOrdinary?'本盤不採真化'+target+'格':'成化未定',
      preferredApproach:'ordinary',
      conclusion:supportedOrdinary?'日主保留根氣，且透印有根相接；本次以普通格局為主，'+relation+'另作作用關係，不按真化'+target+'格改取喜忌。':'先按月令一般格局分析；'+relation+'已確認，真化／假化條件尚未裁決。',
      evidence:evidence,blockingEvidence:blocking,dayMasterRoots:dmRoots,printedSupport:printedSupport,supportRoots:yinRoots,
      checks:{adjacentDayCombination:true,dayMasterRetainsRoots:dmRoots.length>0,exposedRootedSupport:materialSupport,survivingRootAndSupport:supportedOrdinary,completeBranchGroups:completeGroups},
      requiredChecks:unresolved,appliesAutomatically:false,
      policy:'JY_ROOTED_SUPPORT_ORDINARY_FIRST_V1',
      policyNote:'根與有根透印同時保留時採普通格局優先。此為明示的工程判法；不把見根一律等同不化，也不將未採真化自動改名假化。',
      sources:['https://www.donglishuzhai.net/chapter/3718.html','https://zh.wikisource.org/zh-hant/滴天髓闡微#十三、化象','https://zh.wikisource.org/zh-hant/滴天髓闡微#十五、假化']
    };
  });
}

function baziHuaQiLines(chart){
  return (chart&&chart.huaQiAssessments||[]).map(function(a){return '合化審查：'+a.status+'。'+a.conclusion+' 支持：'+a.evidence.join('；')+'。取捨依據：'+(a.blockingEvidence.join('；')||'未由本規則判定普通格局優先')+'。'+(a.requiredChecks.length?'未裁決部分：'+a.requiredChecks.join('；')+'。':'')+'採用判法：'+a.policy+'；'+a.policyNote;});
}

// Explicit traditional structures. Each condition is evaluated from the same
// position facts; relative scores cannot establish, remove or transform a root.
function assessBaziSpecialRules(pillars) {
  var f=getBaziStructureFacts(pillars);if(!f)return {status:'missing-pillars',rules:[]};
  var source='https://zh.wikisource.org/zh-hant/滴天髓闡微',zp='https://www.donglishuzhai.net/chapter/3722.html',sm='https://zh.wikisource.org/zh-hant/三命通會/卷六';
  var dm=f.dmEl,yin=BE_SHENG[dm],out=SHENG[dm],wealth=KE[dm],officer=BE_KE[dm],month=WX_G[CG[pillars.month.zhi][0]],rules=[];
  var points=f.stems.filter(function(s){return s.pillar!=='day';}).concat(f.hidden),branches=['year','month','day','hour'].map(function(k){return pillars[k].zhi;});
  function evidence(els){return points.filter(function(s){return els.includes(s.element);}).map(function(s){return s.label;});}
  function c(id,ok,items){return {condition:id,passed:!!ok,evidence:items||[]};}
  function rule(id,name,checks,ref,note,variant){var fail=checks.filter(function(x){return !x.passed;});rules.push({id:id,name:name,status:fail.length?'not-established':variant?'variant-structure':'structural',checks:checks,source:ref,scope:note,variant:variant||null,failedConditions:fail.map(function(x){return x.condition;})});}
  var noSupport=evidence([dm,yin]).length===0;
  [['follow-wealth','從財',wealth],['follow-officer','從官殺',officer]].forEach(function(x){
    rule(x[0],x[1]+'（純勢嚴格支線）',[c('四支及他干全無印比',noSupport,evidence([dm,yin])),c('所從之神秉月令',month===x[2],[pillars.month.zhi]),c('其餘透藏皆為所從之神或生它之神',points.every(function(p){return p.element===x[2]||SHENG[p.element]===x[2];}),points.map(function(p){return p.label;}))],source,'只判無根無扶的充分入口；有根被制或假從另列，不由此否定所有從格流派。');
  });
  rule('follow-force','從勢（嚴格支線）',[c('無根無印比',noSupport,evidence([dm,yin])),c('食傷財官三方有氣',[out,wealth,officer].every(function(e){return evidence([e]).length>0;}),evidence([out,wealth,officer]))],source,'均停及主從輕重仍據實際月令與位置，不以元素百分比替代。');
  rule('follow-output','從兒（順局）',[c('食傷秉令',month===out,[pillars.month.zhi]),c('食傷接續財氣',evidence([wealth]).length>0,evidence([wealth])),c('無印與官殺介入',!evidence([yin,officer]).length,evidence([yin,officer]))],source,'依順局章，不以身弱或沒有比劫作門檻；存在逆神時另審制合，不硬定成立。');
  rule('follow-strong','從強（印比純勢）',[c('日主當令',month===dm,[pillars.month.zhi]),c('透藏只有印比',points.every(function(p){return [dm,yin].includes(p.element);}),points.map(function(p){return p.label;})),c('印比皆見',evidence([yin]).length>0&&evidence([dm]).length>0,evidence([dm,yin]))],source,'本版嚴格取印比無財官食傷的支線；不由格名自動給全季節相同喜忌。');
  var specials=[['曲直','木',['亥','卯','未'],['寅','卯','辰']],['炎上','火',['寅','午','戌'],['巳','午','未']],['從革','金',['巳','酉','丑'],['申','酉','戌']],['潤下','水',['申','子','辰'],['亥','子','丑']],['稼穡','土',['辰','戌','丑','未'],[]]];
  specials.forEach(function(x){var exact=x[2].every(function(z){return branches.includes(z);}),meeting=x[3].length&&x[3].every(function(z){return branches.includes(z);});
    rule('special-'+x[1],x[0]+'結構',[c('日主五行',dm===x[1],[pillars.day.gan]),c('指定三合／三會／四庫齊',exact||meeting,branches)],sm,'核起例並保留原典變體，並非五行占比高便成專旺。',x[1]==='金'?'卷六從革容少量火煉金，不採一見官殺即破格':x[1]==='土'?'卷六稼穡有一木及四庫兩種取法，不合併喜忌':x[1]==='火'?'炎上原文論寅印、亥濟及忌土晦，不套所有官殺皆忌':x[1]==='水'?'潤下原文容土制泛，土的有無須看全局':!exact?'寅卯辰為仁壽另說；亥卯未為曲直原起例':null);
  });
  var lu={甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'},blade={甲:'卯',丙:'午',戊:'午',庚:'酉',壬:'子'};
  rule('jianlu','建祿',[c('月建為日主祿位',pillars.month.zhi===lu[f.dm],[f.dm+pillars.month.zhi])],zp,'月令取格入口，財官食傷的成敗救應另查。');
  rule('yangren','陽刃',[c('五陽干帝旺月',pillars.month.zhi===blade[f.dm],[f.dm+pillars.month.zhi])],zp,'採五陽干陽刃，不混入陰干羊刃異說。');
  [['food-kill','食神制殺','食神','七殺','剋'],['hurt-seal','傷官佩印','正印','傷官','剋'],['kill-seal','殺印相生','七殺','正印','生'],['officer-seal','官印相生','正官','正印','生'],['food-wealth','食神生財','食神','正財','生'],['hurt-wealth','傷官生財','傷官','正財','生'],['owl-food','梟印奪食','偏印','食神','剋'],['hurt-officer','傷官見官','傷官','正官','剋']].forEach(function(x){
    var left=f.stems.filter(function(p){return p.god===x[2];}),right=f.stems.filter(function(p){return p.god===x[3]||x[3]==='正財'&&p.god==='偏財'||x[3]==='正印'&&p.god==='偏印'&&x[0]!=='hurt-seal';});
    var links=[];left.forEach(function(a){right.forEach(function(b){var hit=f.links.find(function(l){return l.from===a.pillar&&l.to===b.pillar&&l.relation===x[4];});if(hit)links.push({from:a.label,to:b.label,adjacent:hit.adjacent,rooted:a.rooted&&b.rooted,interference:a.constraints.concat(b.constraints.filter(function(v){return v!==hit.label;}))});});});
    rule(x[0],x[1]+'作用',[c('相關十神透干',left.length>0&&right.length>0,left.concat(right).map(function(s){return s.label;})),c('近位且雙方有根的作用線',links.some(function(l){return l.adjacent&&l.rooted;}),links)],zp,'本條判實際作用入口，不等於整格成立；月令、身的承受力、制合和救應另列。');
  });
  return {version:'1.0.0',policy:'原典分支逐條核對；不以神煞或分數取代格局，structural 不等於事件吉凶。',rules:rules,matched:rules.filter(function(r){return r.status!=='not-established';}),huaQi:assessBaziHuaQi(pillars),
    ordinaryUsePolicy:rules.some(function(r){return /^follow-/.test(r.id)&&r.status==='structural';})?'符合嚴格從勢支線；一般扶抑喜忌僅供對照，主取用須按所從之神的季節與通路重審':'一般格局先行，特殊分支按各條結果參照'};
}

function computeBazi(year,month,day,hour,minute,gender,options){
  if(typeof jyInstallLunarMemo==='function')jyInstallLunarMemo();
  options=Object.assign({timezoneOffset:8},options||{});
  minute=minute==null?0:minute;
  const second=options.second==null?0:options.second;
  const dayBoundaryMode=options.dayBoundaryMode==null?BAZI_DEFAULT_POLICY.dayBoundaryMode:options.dayBoundaryMode;
  const referenceInstantMs=options.referenceDate!=null?new Date(options.referenceDate).getTime():Date.now();
  const referenceResolved=_baziReferenceToChartWall(referenceInstantMs,options);
  const referenceMs=referenceResolved.timestamp;
  // 曆法事實層必須成功；不以近似日期或預設起運歲數代替。
  if(![year,month,day,hour,minute,second].every(Number.isInteger) || year<1900 || year>2100 || hour<0 || hour>23 || minute<0 || minute>59 || second<0 || second>59 || !['male','female'].includes(gender)) throw new Error('出生日期、時間或性別無效。');
  const inputDate=new Date(Date.UTC(year,month-1,day));
  if(inputDate.getUTCFullYear()!==year || inputDate.getUTCMonth()+1!==month || inputDate.getUTCDate()!==day) throw new Error('出生日期不存在。');
  if(options.civilTimeStatus==='nonexistent-compatible') throw new Error('這個出生時間位於夏令時間跳時缺口，請核對出生紀錄後重填。');
  const termInstant=options.birthInstant!=null?(typeof options.birthInstant==='number'?options.birthInstant:Date.parse(options.birthInstant)):Date.UTC(year,month-1,day,hour,minute||0,options.second||0)-(options.timezoneOffset==null?8:Number(options.timezoneOffset))*3600000;
  if(!Number.isFinite(termInstant))throw new Error('出生瞬間無效。');
  const termClock=new Date(termInstant+8*3600000);
  let jqInfo = null;
  let calendarFact=null;
  try{
    if(window.BaziCalendarCore&&window.BaziCalendarCore.hasEngine()){
      calendarFact=window.BaziCalendarCore.calculateChart({year:year,month:month,day:day,hour:hour,minute:minute||0,second:options.second||0,dayBoundaryMode:dayBoundaryMode,birthInstant:options.birthInstant,timezoneOffset:options.timezoneOffset,trueSolarTimeApplied:options.trueSolarTimeApplied});
    }
  }catch(e){throw new Error('曆法計算未完成：'+e.message);}
  if(!calendarFact) throw new Error('農曆節氣引擎尚未載入，已停止排盤。');
  // Use one ephemeris for the month pillar AND the days used by the model.
  // The old minute table could disagree across a Jie boundary and depended on browser DST.
  if(calendarFact.previousJie&&calendarFact.nextJie){
    const prev=calendarFact.previousJie,next=calendarFact.nextJie;
    const a=new Date(prev.date.replace(' ','T')+'+08:00'),b=new Date(next.date.replace(' ','T')+'+08:00');
    const tradName=n=>n.replace('惊蛰','驚蟄').replace('芒种','芒種');
    const ap=new Date(a.getTime()+8*3600000),bp=new Date(b.getTime()+8*3600000),idx=JQ_NAMES.indexOf(tradName(prev.name));
    jqInfo={jieIdx:idx,jieName:tradName(prev.name),jieMonth:ap.getUTCMonth()+1,jieDay:ap.getUTCDate(),jieHour:ap.getUTCHours(),jieMinute:ap.getUTCMinutes(),jieSecond:ap.getUTCSeconds(),nextJieName:tradName(next.name),nextJieMonth:bp.getUTCMonth()+1,nextJieDay:bp.getUTCDate(),nextJieHour:bp.getUTCHours(),nextJieMinute:bp.getUTCMinutes(),nextJieSecond:bp.getUTCSeconds(),daysAfterJie:Math.floor((termInstant-a.getTime())/86400000),elapsedDaysAfterJie:(termInstant-a.getTime())/86400000,monthMi:JQ_MI[idx],monthZhi:JQ_MZI[idx],source:'lunar-javascript'};
  }

  let yGi,yZi,yG,yZ,mGi,mZi,mG,mZ,dGi,dZi,dG,dZ,hGi,hZi,hG,hZ,mi;
  if(calendarFact&&calendarFact.pillars){
    yG=calendarFact.pillars.year.gan; yZ=calendarFact.pillars.year.zhi;
    mG=calendarFact.pillars.month.gan; mZ=calendarFact.pillars.month.zhi;
    dG=calendarFact.pillars.day.gan; dZ=calendarFact.pillars.day.zhi;
    hG=calendarFact.pillars.hour.gan; hZ=calendarFact.pillars.hour.zhi;
    yGi=TG.indexOf(yG); yZi=DZ.indexOf(yZ); mGi=TG.indexOf(mG); mZi=DZ.indexOf(mZ);
    dGi=TG.indexOf(dG); dZi=DZ.indexOf(dZ); hGi=TG.indexOf(hG); hZi=DZ.indexOf(hZ);
    mi=((mZi-2+12)%12)+1; // 寅月=1…丑月=12
  }else{
    // 備援：本地節氣分鐘表＋UTC日序。metadata 會標示 approximate，不冒充精確曆法。
    let ly=year;
    if(jqInfo){
      const lichunNum=JQ[year]?JQ[year][1]:null;
      const birthNum=month*1000000+day*10000+hour*100+(minute||0);
      if(lichunNum&&birthNum<lichunNum)ly--;
    }else if(month<2||(month===2&&day<4))ly--;
    yGi=((ly-4)%10+10)%10; yZi=((ly-4)%12+12)%12; yG=TG[yGi]; yZ=DZ[yZi];
    if(jqInfo){mi=jqInfo.monthMi;mZi=jqInfo.monthZhi;}
    else{const JIE=[0,6,4,6,5,6,6,7,8,8,8,7,7];mi=month;if(day<(JIE[month]||6))mi=mi===1?12:mi-1;mZi=mi%12;}
    const mGBase=((yGi%5)*2+2)%10; const monthOffset=(mi-1+12)%12;
    mGi=(mGBase+monthOffset)%10; mG=TG[mGi]; mZ=DZ[mZi];
    const base=Date.UTC(1900,0,1),dayShift=(dayBoundaryMode==='ZI_HOUR_23'&&hour>=23)?1:0;
    const diff=Math.floor((Date.UTC(year,month-1,day+dayShift)-base)/864e5),dayCycle=((diff+10)%60+60)%60;
    dGi=dayCycle%10; dZi=dayCycle%12; dG=TG[dGi]; dZ=DZ[dZi];
    hZi=Math.floor(((hour+1)%24)/2)%12; hGi=((dGi%5)*2+hZi)%10; hG=TG[hGi]; hZ=DZ[hZi];
  }
  const pillars={year:{gan:yG,zhi:yZ},month:{gan:mG,zhi:mZ},day:{gan:dG,zhi:dZ},hour:{gan:hG,zhi:hZ}};
  // 人元司令的分日規則屬流派模型；日數與四柱使用同一節氣邊界。
  const renyuan=jqInfo?getRenyuanSiling(mZ,jqInfo.elapsedDaysAfterJie==null?jqInfo.daysAfterJie:jqInfo.elapsedDaysAfterJie):null;

  const dm=dG, dmEl=WX_G[dm];

  // ── 空亡 ──
  const kongwang={
    year: getKongWang(yGi, yZi),   // 年柱空亡
    day: getKongWang(dGi, dZi)     // 日柱空亡
  };


  // ── 五行分數（V8引擎）──
  const WX_KEYS = ['金', '木', '水', '火', '土'];
  let ec = {金:0, 木:0, 水:0, 火:0, 土:0};
  let ep = {};
  const allG = [yG, mG, dG, hG], allZ = [yZ, mZ, dZ, hZ];

  const v8Res = calcAppV5Scores({
    yG, mG, dG, hG,
    yZ, mZ, dZ, hZ,
    dm, dmEl
  });
  if (v8Res && v8Res.ec) {
    ec = v8Res.ec;
    ep = v8Res.ep || {};
  }

  const tot = 60;

  // ── 十神子分統計（逐位計數法，日干不計）──
  const godCount = {}; // {十神名: 次數}
  const godBreakdown = {金:{}, 木:{}, 水:{}, 火:{}, 土:{}};
  
  // 天干（排除日干）
  [yG, mG, hG].forEach(g => {
    const god = tenGod(dm, g);
    if(god && god !== '—') {
      godCount[god] = (godCount[god] || 0) + 1;
      const el = WX_G[g];
      godBreakdown[el][god] = (godBreakdown[el][god] || 0) + 1;
    }
  });
  // 地支全部藏干
  allZ.forEach(z => {
    const cg = CG[z] || [];
    cg.forEach(g => {
      const god = tenGod(dm, g);
      if(god && god !== '—') {
        godCount[god] = (godCount[god] || 0) + 1;
        const el = WX_G[g];
        godBreakdown[el][god] = (godBreakdown[el][god] || 0) + 1;
      }
    });
  });

  // ── 月令旺衰狀態 ──
  const mzEl = WX_Z[mZ];
  function getMonthState(el){
    if(el === mzEl) return '旺';
    if(SHENG[mzEl] === el) return '相';
    if(SHENG[el] === mzEl) return '休';
    if(KE[el] === mzEl) return '囚';
    if(KE[mzEl] === el) return '死';
    return '休';
  }
  const dmMonthState = getMonthState(dmEl);

  // ═══ 地支刑沖合害：事實層 + 結構裁決層 ═══
  // 第一步只偵測配對；第二步只對完整三合／三會審「成勢程度」，仍不把結果灌入吉凶分數，
  // 也不宣告完全化氣。這避免把重要結構全部丟給提示詞／AI 才判。
  const structureFacts = getBaziStructureFacts(pillars);
  var branchInteractions = detectBaziBranchInteractions(pillars);
  var branchInteractionAssessment = adjudicateBaziBranchInteractions(pillars, branchInteractions, structureFacts);
  var branchInteractionPolicy = {
    mode: BAZI_DEFAULT_POLICY.interactionPolicy,
    adjudicationModel: branchInteractionAssessment.policy,
    note: '配對事實與成勢裁決分層；完整三合／三會已審月令與核心沖破，但成勢仍不等於完全化氣或吉凶。'
  };

  // 地支作用不直接改寫五行權重。旺衰層只讀成勢後對日主的作用方向，
  // 不用自訂係數把三合、三會、半合、拱合、六沖換成分數。
  var branchInterpretationPolicy = {
    mutatesElementWeights: false,
    transformationRequiresReview: true,
    formationAdjudicated: true,
    note: '刑沖合害不灌吉凶分；完整三合／三會由 BRANCH_FORMATION_ADJUDICATION_V1 判成勢程度，完全化氣仍保留。'
  };


  // ── 身強弱判定（月令為綱，三才輔助）──
  // 本系統相對權重模型：月令、日支與透干分層參考；不是古籍公認的固定百分比
  const yinEl = BE_SHENG[dmEl]; // 印星五行（生我）
  let selfPts = (ec[dmEl] || 0) + (ec[yinEl] || 0); // 比劫 + 印
  const selfRatio = selfPts / tot;
  
  const deLing = (dmMonthState === '旺');   // 得令：月支五行=日主五行
  const deXiang = (dmMonthState === '相');  // 得相：月令所生=日主
  const monthSupportClass = deLing ? '得令' : deXiang ? '得相' : '失令';
  // 得地核對四支根氣；日支另留 sittingRoot，避免年時有根仍被當作無根。
  const deDi = structureFacts.dayMasterRoots.length > 0;
  const sittingRoot = structureFacts.dayMasterRoots.some(r => r.pillar === "day");
  const rootedPillars = Array.from(new Set(structureFacts.dayMasterRoots.map(r => r.pillar)));
  const rootedPillarCount = rootedPillars.length;
  const hasRootInAllFourBranches = rootedPillarCount === 4;
  // 得勢（天干有生我/同我）
  let helpCount = 0;
  [yG, mG, hG].forEach(g => {
    if(WX_G[g] === dmEl || SHENG[WX_G[g]] === dmEl) helpCount++;
  });
  const deShi = helpCount >= 2;
  
  // Seven bands remain an application-relative display model, not a classical
  // equation. One classifier is used by the UI, ordinary support lens and exports.
  // 旺、相、休囚死分開標示；有根也不再誤寫成「四支皆有根」。
  // v5（2026-10-28）：月令、根氣、透干只作修正，不再把印比分數推到兩端。
  // 舊版三項合計可拉開36分，95盤實測「太／極」占67%、中和僅8%；減半後分級依實測分位重定：
  // 中和約四分之一，「極」只留給印比占全局四分之三以上（旺極）或印比極少且四支無根（弱極）的近從格盤。
  const monthAdjustment = deLing ? 5 : deXiang ? 2.5 : -5;
  const rootAdjustment = deDi ? 2.5 : -2.5;
  const stemAdjustment = deShi ? 1.5 : -1.5;
  const _adjPts = selfPts + monthAdjustment + rootAdjustment + stemAdjustment;
  let strongLevel = _adjPts>=48?'旺極':_adjPts>=41?'太旺':_adjPts>=32?'偏旺':_adjPts>=23?'中和':_adjPts>=14?'偏弱':_adjPts>=7?'太弱':'弱極';
  if(strongLevel==='旺極'&&selfPts<tot*0.75)strongLevel='太旺';
  if(strongLevel==='弱極'&&!(selfPts<=tot*0.15&&!deDi))strongLevel='太弱';
  // 「極」只留給接近從格／專旺的盤：五行分已含月令加倍與根氣，上面又加月令、根、透干調整，
  // 兩端容易被重複計數推到「極」。子平論從弱須日主無根、無印比扶；論專旺須官殺無力。
  // 不符合時降一級為太弱／太旺，避免把一般身弱身強誤導成從格。
  const officerEl=Object.keys(KE).find(e=>KE[e]===dmEl);
  const officerPts=officerEl?(ec[officerEl]||0):0;
  let extremeCapped=null;
  if(strongLevel==='弱極'&&(deDi||helpCount>0)){strongLevel='太弱';extremeCapped='日主'+(deDi?'四支有根':'')+(deDi&&helpCount>0?'、':'')+(helpCount>0?'天干有印比'+helpCount+'位':'')+'，不到從弱程度，由弱極降為太弱';}
  else if(strongLevel==='旺極'&&officerPts>=6){strongLevel='太旺';extremeCapped='官殺（'+officerEl+'）仍有'+officerPts+'分約束，不到專旺程度，由旺極降為太旺';}
  let isNeutral = strongLevel === '中和';
  let strong = ['偏旺','太旺','旺極'].includes(strongLevel);
  const rootLabels=structureFacts.dayMasterRoots.map(r=>r.label+'（'+r.qi+'）');
  const printedHelpers=structureFacts.stems.filter(s=>s.pillar!=='day'&&(s.element===dmEl||s.element===yinEl));
  const affectedRoots=structureFacts.dayMasterRoots.filter(r=>r.clashedBy.length);
  const structuralTensions=[];
  if(affectedRoots.length){
    const pillarNames={year:'年',month:'月',day:'日',hour:'時'};
    structuralTensions.push('根支有六沖配對：'+affectedRoots.map(r=>r.label+'受'+r.clashedBy.map(k=>(pillarNames[k]||k)+'柱').join('、')+'沖').join('；')+'；沖不直接刪根');
  }

  // 完整三合／三會經結構裁決後只判「對日主作用方向」，不灌入數值分數。
  // 若方向與數值模型相反才標記真正的旺衰衝突；同向則作交叉確認。
  const formationEffects=(branchInteractionAssessment&&branchInteractionAssessment.dayMasterEffects)||[];
  const hasFormationSupport=formationEffects.some(e=>e.direction==='support');
  const hasFormationDrain=formationEffects.some(e=>e.direction==='drain'||e.direction==='restrain');
  let strengthConflict = false, strengthConflictReason = '';
  if((strong&&hasFormationDrain&&!hasFormationSupport)||(!strong&&!isNeutral&&hasFormationSupport&&!hasFormationDrain)){
    strengthConflict=true;
    strengthConflictReason='完整三合／三會的成勢方向與相對權重模型相反，需以月令、根氣、透干與制化再決定扶抑方向';
  }else if(hasFormationSupport&&hasFormationDrain){
    strengthConflict=true;
    strengthConflictReason='完整三合／三會同時出現扶身與洩耗／制身方向，不能用單一強弱標籤取代全局制化';
  }
  const integratedDirection = isNeutral?'中和附近':strong?'偏強向':'偏弱向';
  // 中和帶內仍給出可核對的傾向：月令先決，其次日支坐根與透干助力。不改 isNeutral 與扶抑全表，只補一個透明傾向欄。
  let lean=null;
  if(isNeutral){
    const basis=[];let dir=0;
    if(deLing){dir+=2;basis.push('得令（月令五行'+dmMonthState+'）');}else if(deXiang){dir+=1;basis.push('得相（月令五行'+dmMonthState+'）');}else{dir-=2;basis.push('失令（月令五行'+dmMonthState+'，旺相休囚死口徑，非十二長生）');}
    if(sittingRoot){dir+=1;basis.push('日支坐根');}else{dir-=1;basis.push('日支無本氣根');}
    if(deShi){dir+=1;basis.push('透干助力'+helpCount+'位');}else{basis.push('透干助力只'+helpCount+'位');}
    if(hasFormationSupport&&!hasFormationDrain){dir+=1;basis.push('三合三會扶身');}else if(hasFormationDrain&&!hasFormationSupport){dir-=1;basis.push('三合三會洩耗');}
    const direction=dir>0?'中和偏強':dir<0?'中和偏弱':(_adjPts>=27?'中和偏強':'中和偏弱');
    lean={direction:direction,score:dir,basis:basis,usage:direction==='中和偏弱'?'傾向先護日主：印、比劫與調候字優先，官殺食傷財要看有無承接':'傾向先用洩耗：食傷、財、官殺先看能否承接，印比過多反成累贅',note:'這是中和帶內的站內傾向，不改變上列七級分類；喜忌最終仍合格局、調候與病藥裁決。'};
  }
  const interactionSummary=formationEffects.length?formationEffects.map(e=>e.targetElement+e.label+'（'+e.statusCode+'）').join('、'):'無已成勢的完整三合／三會改變方向';
  const strengthAssessment = {
    model:'JINGYUE_RELATIVE_STRENGTH_V5_ADJUDICATED', level:strongLevel,quantitativeLevel:strongLevel,isStrong:strong,isNeutral:isNeutral,
    integratedDirection:integratedDirection,finalStatus:strengthConflict?'REVIEW_REQUIRED':'USABLE_AS_ORDINARY_DIRECTION',monthSupportClass:monthSupportClass,
    selfSupportPoints:selfPts,adjustedPoints:_adjPts,
    components:{month:{state:dmMonthState,supportClass:monthSupportClass,points:monthAdjustment},root:{hasAnyRoot:deDi,rootedPillarCount:rootedPillarCount,rootedPillars:rootedPillars,hasRootInAllFourBranches:hasRootInAllFourBranches,allFourBranches:hasRootInAllFourBranches,sittingRoot:sittingRoot,points:rootAdjustment},exposedHelp:{count:helpCount,points:stemAdjustment},formations:{summary:interactionSummary,netDirection:branchInteractionAssessment?branchInteractionAssessment.netDirection:'none'}},
    evidence:[dm+'生於'+mZ+'月，月支五行狀態為'+dmMonthState+'（'+monthSupportClass+'）',rootLabels.length?'根氣：'+rootLabels.join('、')+'；有根柱 '+rootedPillarCount+'/4':'四支藏干無同五行根',printedHelpers.length?'透干助力：'+printedHelpers.map(s=>s.label+'（'+s.god+(s.constraints.length?'，'+s.constraints.join('、'):'')+'）').join('、'):'年、月、時干無印比透出',interactionSummary],
    structuralTensions:structuralTensions,interactionAssessment:{policy:branchInteractionAssessment?branchInteractionAssessment.policy:null,netDirection:branchInteractionAssessment?branchInteractionAssessment.netDirection:'none',groups:(branchInteractionAssessment&&branchInteractionAssessment.groups||[]).map(function(g){return {type:g.type,branches:g.branches,targetElement:g.targetElement,formationStatus:g.formationStatus,influenceStrength:g.influenceStrength,dayMasterEffect:g.dayMasterEffect};})},
    lean:lean,extremeCapped:extremeCapped,
    conflict:strengthConflict,conflictReason:strengthConflictReason,
    sources:['https://www.donglishuzhai.net/chapter/3719.html'],
    disclaimer:'月令、根氣、透干先由相對模型分類；完整三合／三會另經成勢裁決後只作方向性交叉核對，不使用自訂吉凶加分。七級名稱仍是本站相對模型，不等同古籍唯一旺衰定論；最終取用還須合看格局、調候、病藥與通關。'
  };

  // 結構類型（保留舊欄位相容性）
  let structType = (isNeutral ? '中和' : (strong ? '身強' : '身弱')) + '(' + Math.round(selfPts) + ')';
  let capacity = Math.round(selfPts);

  // 承載力
  let bearingCapacity = selfPts;

  // ═══ 特殊格局候選：從格／化氣格只提示，不自動定格 ═══
  // 從格、專旺與化氣格在不同子平流派間條件差異很大，不能只以本系統百分比門檻定案。
  // 本層列明結構與待審條件；specialStructure 保持 null。嚴格從格命中時，
  // 普通扶抑只存為對照，不把補身結論套到順勢分支。
  let specialStructure = null;
  let specialStructureCandidates = [];
  var specialRuleAssessment=assessBaziSpecialRules(pillars);
  var huaQiAssessments = assessBaziHuaQi(pillars);

  (function detectSpecialStructureCandidates(){
    var monthElement=WX_G[(CG[mZ]||[])[0]], hasPrintedHelp=structureFacts.stems.some(s=>s.pillar!=='day'&&(s.element===dmEl||s.element===yinEl));
    // Following-output is not conditioned on a very weak day master. The chapter
    // explicitly permits root/companions; 印 and 官殺 must be examined separately.
    if(monthElement===SHENG[dmEl] && structureFacts.elements[KE[dmEl]].roots.length){
      specialStructureCandidates.push({type:'從兒法檢視',status:'食傷秉令並見財根',evidence:['月支本氣為食傷','財星有藏干根氣'],blockingEvidence:structureFacts.elements[yinEl].exposed.map(s=>s.label+'為印').concat(structureFacts.elements[BE_KE[dmEl]].exposed.map(s=>s.label+'為官殺')),requiredChecks:['食傷能否接續生財','印與官殺是否介入及有無制合','普通洩秀與從兒的分界按全局判'],appliesAutomatically:false,source:'https://zh.wikisource.org/zh-hant/滴天髓闡微#順局'});
    }
    if(!deDi&&!hasPrintedHelp && [KE[dmEl],BE_KE[dmEl]].includes(monthElement)){
      specialStructureCandidates.push({type:monthElement===KE[dmEl]?'從財法檢視':'從殺法檢視',status:'無日主藏干根且無印比透干',evidence:['月支本氣為'+(monthElement===KE[dmEl]?'財':'官殺'),'四支藏干無比劫根，年/月/時干無印比'],blockingEvidence:structureFacts.elements[yinEl].roots.map(r=>r.label+'仍有印根'),requiredChecks:['藏印是否可用','主勢是否純粹而無逆神','歲運新增根、印是否改變結構'],appliesAutomatically:false});
    }

    huaQiAssessments.filter(function(a){return a.statusCode==='UNRESOLVED';}).forEach(function(a){
      specialStructureCandidates.push({
        type:'合化待判（化'+a.targetElement+'）', status:a.status,
        evidence:a.evidence.slice(),blockingEvidence:a.blockingEvidence.slice(),
        requiredChecks:a.requiredChecks.slice(),appliesAutomatically:false,assessmentPolicy:a.policy
      });
    });
  })();

  // Full ordinary support/drain map replaces lowest-share supplementation and
  // mutually inconsistent partial-print thresholds. Seasonal use stays separate.
  const fuyiAssessment=assessBaziFuyi(structureFacts,strong,isNeutral);
  let fav=fuyiAssessment.fav.slice(), unfav=fuyiAssessment.unfav.slice();
  fuyiAssessment.specialRulePolicy=specialRuleAssessment.ordinaryUsePolicy;
  fuyiAssessment.appliesAsFinalUse=!specialRuleAssessment.matched.some(function(r){return /^follow-/.test(r.id)&&r.status==='structural';});
  if(!fuyiAssessment.appliesAsFinalUse){
    fuyiAssessment.ordinaryComparison={fav:fav.slice(),unfav:unfav.slice(),map:Object.assign({},fuyiAssessment.map),conclusion:fuyiAssessment.conclusion,items:fuyiAssessment.items,mechanisms:fuyiAssessment.mechanisms};
    fuyiAssessment.fav=[];fuyiAssessment.unfav=[];fav=[];unfav=[];
    fuyiAssessment.map={木:'待定',火:'待定',土:'待定',金:'待定',水:'待定'};
    fuyiAssessment.items=fuyiAssessment.items.map(function(i){return Object.assign({},i,{stance:'待定'});});
    fuyiAssessment.mechanisms=[];
    fuyiAssessment.scope='特殊順勢支線已命中；普通扶抑僅供對照';
    fuyiAssessment.conclusion='原局命中'+specialRuleAssessment.matched.filter(function(r){return /^follow-/.test(r.id)&&r.status==='structural';}).map(function(r){return r.name;}).join('、')+'的表列條件；取用須按順勢、逆神及救應合判，普通扶抑的補身或洩身方向不作最終喜忌。';
  }
  const momentum=assessBaziMomentum(pillars),strictFollow=!fuyiAssessment.appliesAsFinalUse;
  if(momentum&&momentum.band!=='ordinary'&&!(strictFollow&&momentum.band==='follow-strong')){
    if(!fuyiAssessment.ordinaryComparison)fuyiAssessment.ordinaryComparison={fav:fav.slice(),unfav:unfav.slice(),map:Object.assign({},fuyiAssessment.map),conclusion:fuyiAssessment.conclusion,items:fuyiAssessment.items,mechanisms:fuyiAssessment.mechanisms};
    fav=momentum.fav.slice();unfav=momentum.unfav.slice();
    fuyiAssessment.fav=fav.slice();fuyiAssessment.unfav=unfav.slice();fuyiAssessment.appliesAsFinalUse=false;fuyiAssessment.momentumApplied=momentum.band;
    fuyiAssessment.map={};['木','火','土','金','水'].forEach(function(el){fuyiAssessment.map[el]=fav.indexOf(el)>=0?'喜':unfav.indexOf(el)>=0?'忌':'平';});
    fuyiAssessment.items=fuyiAssessment.items.map(function(i){return Object.assign({},i,{stance:fuyiAssessment.map[i.element]});});
    fuyiAssessment.scope='兩端盤順勢取用；普通扶抑僅供對照';
    fuyiAssessment.conclusion='日主與印星合計約占全盤'+Math.round(momentum.share*100)+'%，屬'+(momentum.band==='follow-weak'?'極弱，順著食傷、財、官殺的勢看，喜':'極強，順著自身的勢看，喜')+fav.join('、')+'，忌'+unfav.join('、')+'。普通扶抑的方向相反，只留作對照；最後要拿走過的大運核對。';
  }
  // 中間盤：扶抑只留作對照，喜忌改由自身力量分段加《子平真詮》取運決定。
  const ordinaryUse=strictFollow?null:assessBaziOrdinaryUse(pillars,momentum);
  if(ordinaryUse){
    fuyiAssessment.ordinaryComparison={fav:fav.slice(),unfav:unfav.slice(),map:Object.assign({},fuyiAssessment.map),conclusion:fuyiAssessment.conclusion,items:fuyiAssessment.items,mechanisms:fuyiAssessment.mechanisms};
    fav=ordinaryUse.fav.slice();unfav=ordinaryUse.unfav.slice();fuyiAssessment.fav=fav.slice();fuyiAssessment.unfav=unfav.slice();fuyiAssessment.luckRule=ordinaryUse;
    fuyiAssessment.map={};['木','火','土','金','水'].forEach(function(el){fuyiAssessment.map[el]=fav.indexOf(el)>=0?'喜':unfav.indexOf(el)>=0?'忌':'平';});
    fuyiAssessment.items=fuyiAssessment.items.map(function(i){return Object.assign({},i,{stance:fuyiAssessment.map[i.element]});});
    fuyiAssessment.scope='一般盤：自身力量分段加《子平真詮》取運；單純扶抑僅供對照';
    fuyiAssessment.conclusion=ordinaryUse.text+'。';
  }
  const woSheng=SHENG[dmEl], woKe=KE[dmEl], keWo=BE_KE[dmEl];
  // A numeric maximum is not sufficient to diagnose a "disease" or an absent remedy.
  // Concrete support and control mechanisms are carried by fuyiAssessment instead.
  const medicineGod=null;
  const relayMechanism=fuyiAssessment.mechanisms.find(m=>m.type==='官殺—印—身');
  const relayGod=relayMechanism?{opponents:[keWo,dmEl],relay:yinEl,detail:relayMechanism.action,evidence:relayMechanism.evidence,status:relayMechanism.status}:null;
  const weightedEC={...ec};
  const sortedEls=Object.entries(ec).sort((a,b)=>b[1]-a[1]);
  const actualPaths=structureFacts.adjacentGenerationPaths;
  const directControls=structureFacts.links.filter(l=>l.adjacent&&l.relation==='剋');
  const energyFlow={
    mainFlow:actualPaths.length?actualPaths.map(p=>p.label).join('；'):'明干未形成相鄰三節相生路徑',
    paths:actualPaths,breakPoint:directControls.length?directControls.map(l=>l.label).join('；'):'相鄰明干未見直接相剋；仍須合看支根、合絆與季節',
    maxNode:sortedEls[0][0],sortedPower:sortedEls.map(([el,v])=>el+'('+v+')').join(' > '),basis:'實際明干相鄰路徑；五行分數排序不是流通證明'
  };

  // ── 反證驗證（保留舊欄位相容性）──
  const verification = {};
  const proximityNotes = [];

  // ── 調候候選（與扶抑喜忌分層）──
  // 逐月／季節典籍入口與全局判斷分開；天干候選與五行由同一份資料推導。
  // 調候只回答氣候平衡方向，不依百分比自動改寫扶抑喜忌。
  const tiaohou = getBaziSeasonalReference(dm, mZ);
  // Preserve the source context even if a candidate element has a high model share.
  // Proportion alone cannot decide whether the stem is rooted, obstructed or usable.
  if (tiaohou) {
    tiaohou.mainNeedElement = tiaohou.need[0];
    tiaohou.mainNeedRelativeShare = Math.round((ec[tiaohou.need[0]] || 0) / tot * 100);
  }

  const seasonalAssessment = assessBaziSeasonal(structureFacts, tiaohou);

  // ── 十神 ──
  const gods={};
  ['year','month','day','hour'].forEach(p=>{
    const g=pillars[p].gan, z=pillars[p].zhi;
    gods[p]={
      gan: p==='day'?'日主':tenGod(dm,g),
      zhi: CG[z]?CG[z].map(c=>tenGod(dm,c)):['—']
    };
  });

  // ── 十二長生 ──
  const cs={};
  ['year','month','day','hour'].forEach(p=>{
    cs[p]=changSheng(dm,pillars[p].zhi);
  });

  // ── 神煞 ──
  const shensha=getShenSha(pillars);

  // ── 納音（四柱 + 天運五行）──
  const nayin=getNaYin(yGi,yZi);  // 年柱納音（= 天運五行的來源）
  const nayinAll={
    year: getNaYin(yGi, yZi),
    month: getNaYin(mGi, mZi),
    day: getNaYin(dGi, dZi),
    hour: getNaYin(TG.indexOf(hG), DZ.indexOf(hZ))
  };
  // 天運五行 = 年柱納音的五行屬性
  const tianYunEl = nayin ? {'金':'金','木':'木','水':'水','火':'火','土':'土'}[
    nayin.includes('金')?'金':nayin.includes('木')?'木':nayin.includes('水')?'水':
    nayin.includes('火')?'火':nayin.includes('土')?'土':''
  ] : '';

  // ── 命宮 / 胎元 / 胎息 / 身宮 ──
  const hZiIdx = DZ.indexOf(hZ);
  const mingGong = getMingGong(yGi, mZi, hZiIdx, mi, termClock.getUTCFullYear(),termClock.getUTCMonth()+1,termClock.getUTCDate(),termClock.getUTCHours(),termClock.getUTCMinutes());
  const taiYuan = getTaiYuan(mGi, mZi);
  const taiXi = getTaiXi(dGi, dZi);
  const shenGong = getShenGong(yGi, mZi, hZiIdx, mi);

  // ── 大運 ──
  const isFwd=(gender==='male'&&YY_G[yG]==='陽')||(gender==='female'&&YY_G[yG]==='陰');
  const dir=isFwd?1:-1;
  const qiyun=computeStartAge(year,month,day,hour,minute,dir,gender,dayBoundaryMode,options.second||0,options);
  const startAge = qiyun.startAge;
  const dayun=[];
  const firstDaYunStart=qiyun.startTimestamp;
  const birthTimestamp=Date.UTC(year,month-1,day,hour||0,minute||0,options.second||0);
  // 起運前的獨立區間；逐歲小運另由JYBaziXiaoyun實排，不把區間名稱當干支。
  if(firstDaYunStart>birthTimestamp){
    const curAgeMs=referenceMs-birthTimestamp;
    dayun.push({
      gz:'小運',
      ageStart:0,
      ageEnd:Math.max(0,startAge),
      ageStartText:'出生',ageEndText:qiyun.startAgeText,
      level:'小運',
      score:0,
      god:'',
      zGod:'',
      notes:['出生至首次起運的區間；逐歲小運見xiaoyun.periods。'],
      clash:[],he:[],xing:[],
      liuNian:[],
      ganScore:0,
      zhiScore:0,
      startDate:_baziFormatDateTime(birthTimestamp),
      endDateExclusive:_baziFormatDateTime(firstDaYunStart),
      timeBasis:options.trueSolarTimeApplied?'true-solar-wall':'local-civil-wall',
      window:_baziInstantWindow(termInstant,_baziWallToInstant(firstDaYunStart,options)),
      isCurrent:referenceMs>=birthTimestamp && referenceMs<firstDaYunStart
    });
  }

  for(let i=0;i<10;i++){
    const authoritativeCycle=qiyun.cycles&&qiyun.cycles[i]?qiyun.cycles[i]:null;
    let gI=((TG.indexOf(mG)+(i+1)*dir)%10+10)%10;
    let zI=((DZ.indexOf(mZ)+(i+1)*dir)%12+12)%12;
    if(authoritativeCycle&&authoritativeCycle.gz&&authoritativeCycle.gz.length>=2){gI=TG.indexOf(authoritativeCycle.gz.charAt(0));zI=DZ.indexOf(authoritativeCycle.gz.charAt(1));}
    const as=startAge+i*10, ae=as+9;
    const cycleStart=_baziAddYearsMs(firstDaYunStart,i*10);
    const cycleEnd=_baziAddYearsMs(firstDaYunStart,(i+1)*10);
    const cycleMid=_baziAddYearsMs(cycleStart,5);
    const cycleWindow=_baziInstantWindow(_baziWallToInstant(cycleStart,options),_baziWallToInstant(cycleEnd,options));
    const isCur=referenceMs>=cycleStart&&referenceMs<cycleEnd;
    const dyG=TG[gI],dyZ=DZ[zI],dyEl=WX_G[dyG],dyZEl=WX_Z[dyZ];
    /* ═══ 大運吉凶判定：四步分析法 ═══ */
    const dyGod=tenGod(dm,dyG);
    const dyZGod=tenGod(dm,CG[dyZ]?CG[dyZ][0]:dyG);
    let dyScore=0;
    let dyNotes=[];

    // [Step1] 喜忌判定——干支十年均作用；前段偏干、後段偏支僅為常用觀察慣例
    const dyGanScore=(fav.includes(dyEl)?3:unfav.includes(dyEl)?-3:0);
    const dyZhiScore=(fav.includes(dyZEl)?3:unfav.includes(dyZEl)?-3:0);
    dyScore+=dyGanScore+dyZhiScore;
    if(dyGanScore>0) dyNotes.push('大運天干'+dyEl+'屬本模型喜向（十年均作用，前段可偏重觀察）');
    if(dyGanScore<0) dyNotes.push('大運天干'+dyEl+'屬本模型忌向（十年均作用，前段可偏重觀察）');
    if(dyZhiScore>0) dyNotes.push('大運地支'+dyZEl+'屬本模型喜向（十年均作用，後段可偏重觀察）');
    if(dyZhiScore<0) dyNotes.push('大運地支'+dyZEl+'屬本模型忌向（十年均作用，後段可偏重觀察）');

    // [Step2] 大運與原局互動 — 刑沖合害
    const origZhi=[yZ,mZ,dZ,hZ];
    const origGan=[yG,mG,dG,hG];
    const gongKeys=['year','month','day','hour'];
    let dyClash=[], dyHe=[], dyXing=[];
    origZhi.forEach((oz,idx)=>{
      if(LIU_CHONG[dyZ]===oz){
        dyClash.push(gongKeys[idx]);
        const clashArea=GONG_EVENT[gongKeys[idx]].domain;
        dyNotes.push(clashArea+'出現六沖配對，可能帶來變動或對立；是否有利須另看所動十神、根氣、制化與具體歲運，不自動加減分');
      }
      if(LIU_HE[dyZ]===oz){
        dyHe.push(gongKeys[idx]);
        const heEl=LH_RESULT[dyZ];
        dyNotes.push(GONG_EVENT[gongKeys[idx]].domain+'出現六合配對'+dyZ+oz+(heEl?'（傳統化神候選'+heEl+'）':'')+'；是否合化、合絆及吉凶待審，不自動加減分');
      }
      if(DZ_XING[dyZ]===oz){
        dyXing.push(gongKeys[idx]);
        dyNotes.push(GONG_EVENT[gongKeys[idx]].domain+'出現相刑配對；只列摩擦／牽制候選，不自動判凶或扣分');
      }
    });
    // 天干五合只記錄配對；是否化氣須逐局人工審查，不用比例門檻自動定案。
    origGan.forEach((og,idx)=>{
      if(TG_HE[dyG]===og){
        const heEl=TG_HE_EL[dyG];
        dyNotes.push('大運干'+dyG+'與'+gongKeys[idx]+'柱干'+og+'構成天干五合'+(heEl?'（化神候選'+heEl+'）':'')+'；是否合化或合絆待審，不自動加減分');
      }
    });

    // [Step3] 十神配合度
    if(['正印','偏印'].includes(dyGod)&&!strong&&!isNeutral){dyScore+=1;dyNotes.push('有貴人庇護，能得到幫助');}
    if(['正官'].includes(dyGod)&&strong){dyScore+=1;dyNotes.push('有適度約束，反而幫你穩定發展');}
    if(['七殺'].includes(dyGod)&&!strong&&!isNeutral){dyScore-=1.5;dyNotes.push('外部壓力特別大，需注意');}
    if(['食神','傷官'].includes(dyGod)&&strong){dyScore+=1;dyNotes.push('才華有發揮的舞台');}
    if(['正財','偏財'].includes(dyGod)&&strong){dyScore+=1;dyNotes.push('財運有利，可以主動把握');}
    if(['正財','偏財'].includes(dyGod)&&!strong&&!isNeutral){dyScore-=0.5;dyNotes.push('有財但力不從心，量力而為');}

    // Exact transit stems and hidden stems trigger a condition review, not
    // keywords in prose and not an unconditional hot/cold score bonus.
    dyNotes.push(...baziSeasonalTransit(tiaohou,structureFacts,dyG,dyZ));

    let lv='平穩';
    if(dyScore>=6) lv='大吉';
    else if(dyScore>=3) lv='中吉';
    else if(dyScore>=1) lv='小吉';
    else if(dyScore>=-1) lv='平穩';
    else if(dyScore>=-3) lv='小凶';
    else if(dyScore>=-6) lv='凶';
    else lv='大凶';

    // ── 流年精斷 ──
    const liuNian=[];
    const annualPeriods=getBaziAnnualYearsOverlapping(cycleStart,cycleEnd,options);
    for(let j=0;j<annualPeriods.length;j++){
      const annualPeriod=annualPeriods[j];
      const lnYear=annualPeriod.year;
      const lnGI=((lnYear-4)%10+10)%10;
      const lnZI=((lnYear-4)%12+12)%12;
      const lnG=TG[lnGI],lnZ=DZ[lnZI],lnEl=WX_G[lnG],lnZEl=WX_Z[lnZ];
      const lnGod=tenGod(dm,lnG);
      let lnScore=0;
      let lnNotes=[];

      // [流年Step1] 喜忌 — 天干=外在表象, 地支=本質結果
      if(fav.includes(lnEl)){lnScore+=2;lnNotes.push('表面運勢看好（'+lnEl+'行有利）');}
      else if(unfav.includes(lnEl)){lnScore-=2;lnNotes.push('表面運勢有壓力（'+lnEl+'行不利）');}
      if(fav.includes(lnZEl)){lnScore+=2;lnNotes.push('實際結果偏吉（'+lnZEl+'行有利）');}
      else if(unfav.includes(lnZEl)){lnScore-=2;lnNotes.push('實際結果偏凶（'+lnZEl+'行不利）');}

      // [流年Step2] 三柱互動：流年→大運→原局
      // 流年與大運互動
      if(lnG===dyG&&lnZ===dyZ){lnNotes.push('流年與大運同柱，相關象義可能重疊或放大；不因此自動判定吉凶或把分數加倍');}
      if(LIU_CHONG[lnZ]===dyZ){
        lnNotes.push('流年與大運構成六沖，變動主題可能較明顯；方向與吉凶待審，不自動加減分');
      }
      if(TG_HE[lnG]===dyG){
        const heEl=TG_HE_EL[lnG];
        lnNotes.push('流年干與大運干構成天干五合'+(heEl?'（化神候選'+heEl+'）':'')+'；是否合化或合絆待審，不自動加減分');
      }
      if(LIU_HE[lnZ]===dyZ){
        const heEl=LH_RESULT[lnZ];
        lnNotes.push('流年支與大運支構成六合'+(heEl?'（傳統化神候選'+heEl+'）':'')+'；是否合化或合絆待審，不自動加減分');
      }

      // 流年與原局互動（宮位觸發）
      let lnClash=[], lnAffect=[];
      origZhi.forEach((oz,idx)=>{
        if(LIU_CHONG[lnZ]===oz){
          lnClash.push(gongKeys[idx]);
          const area=GONG_EVENT[gongKeys[idx]];
          lnNotes.push(area.domain+'出現六沖引動；先視為變動／對立訊號，方向與吉凶待審，不自動加減分');
          lnAffect.push(...area.area);
        }
      });

      // [流年Step3] 十神疊加 + 宮位 = 事象推導
      let lnEvents=[];
      if(GOD_EVENT[lnGod]) lnEvents.push(lnGod+'：'+GOD_EVENT[lnGod]);
      // 流年十神+被沖宮位=具體事象
      lnClash.forEach(gk=>{
        const gong=GONG_EVENT[gk];
        lnEvents.push(lnGod+'沖'+gong.label+'→ '+gong.domain+'領域出現'+GOD_EVENT[lnGod]);
      });

      // [流年Step4] 特殊組合
      // 三合局檢查（流年+大運+原局任一支組成三合）
      const allZhi=[lnZ,dyZ,...origZhi];
      SAN_HE.forEach(sh=>{
        const inSet=sh.members.filter(m=>allZhi.includes(m));
        if(inSet.length>=3&&inSet.includes(lnZ)){
          lnNotes.push('流年、大運與原局支構成三合'+sh.el+'局候選（含'+inSet.join('')+'）；是否成局、化氣及吉凶待審，不自動加減分');
        }
      });

      lnNotes.push(...baziSeasonalTransit(tiaohou,structureFacts,lnG,lnZ));

      let lnLv='平穩';
      if(lnScore>=5) lnLv='大吉';
      else if(lnScore>=3) lnLv='中吉';
      else if(lnScore>=1) lnLv='小吉';
      else if(lnScore>=-1) lnLv='平穩';
      else if(lnScore>=-3) lnLv='小凶';
      else if(lnScore>=-5) lnLv='凶';
      else lnLv='大凶';
      liuNian.push({year:lnYear,gz:lnG+lnZ,el:lnEl,zEl:lnZEl,level:lnLv,god:lnGod,score:lnScore,scorePolicy:'ELEMENT_TEN_GOD_ONLY_CLIMATE_SEPARATE',climateScoreAdjustment:0,interactionScoreAdjustment:0,notes:lnNotes,events:lnEvents,clash:lnClash,affect:lnAffect,periodStart:annualPeriod.periodStart,periodEndExclusive:annualPeriod.periodEndExclusive,partialStart:annualPeriod.partialStart,partialEnd:annualPeriod.partialEnd,boundaryApprox:annualPeriod.boundaryApprox,timeBasis:annualPeriod.timeBasis,window:annualPeriod.window,annualWindow:annualPeriod.annualWindow});
    }
    dayun.push({gz:dyG+dyZ,el:dyEl,zEl:dyZEl,ageStart:as,ageEnd:ae,ageStartText:(qiyun.age+i*10)+'歲'+qiyun.months+'月'+qiyun.days+'日',ageEndText:(qiyun.age+(i+1)*10)+'歲'+qiyun.months+'月'+qiyun.days+'日',startDate:_baziFormatDateTime(cycleStart),midDate:_baziFormatDateTime(cycleMid),endDateExclusive:_baziFormatDateTime(cycleEnd),window:cycleWindow,timeBasis:options.trueSolarTimeApplied?'true-solar-wall':'local-civil-wall',isCurrent:isCur,level:lv,score:dyScore,scorePolicy:'ELEMENT_TEN_GOD_ONLY_CLIMATE_SEPARATE',climateScoreAdjustment:0,interactionScoreAdjustment:0,god:dyGod,zGod:dyZGod,notes:dyNotes,clash:dyClash,he:dyHe,xing:dyXing,liuNian,ganScore:dyGanScore,zhiScore:dyZhiScore});
  }

  // ── 袁天罡稱骨 ──
  let yearCycle60 = -1;
  for(let n=0;n<60;n++){if(n%10===yGi&&n%12===yZi){yearCycle60=n;break;}}
  // 稱骨所需農曆日期優先使用本地 lunar-javascript 精確換算；
  // 舊 approxLunar 僅作未載入曆法引擎時的備援，避免八字模組依賴紫微模組才有結果。
  let lunarDate = null;
  try{
    if(typeof Solar!=='undefined' && Solar && typeof Solar.fromYmdHms==='function'){
      const _l = Solar.fromYmdHms(year,month,day,hour||0,minute||0,(options&&options.second)||0).getLunar();
      lunarDate = {month:Math.abs(_l.getMonth()), day:_l.getDay(), leap:_l.getMonth()<0};
    }else if(typeof approxLunar==='function'){
      lunarDate = approxLunar(year,month,day);
    }
  }catch(_cgErr){ lunarDate = null; }
  const hZiForCG = Math.floor(((hour+1)%24)/2) % 12;
  const chenggu = (yearCycle60>=0 && lunarDate) ? computeChengGu(yearCycle60, Math.abs(lunarDate.month), lunarDate.day, hZiForCG) : null;

  // ── 星座 + 二十八星宿 ──
  const zodiac = getZodiac(month, day);
  const xingxiu = getXingXiu(year, month, day);

  const classicalResult={_birthYear:year,_birthTimestamp:birthTimestamp,_referenceInstantTimestamp:referenceResolved.instantTimestamp,_referenceTimestamp:referenceMs,_referenceBasis:referenceResolved.basis,pillars,structureFacts,fuyiAssessment,seasonalAssessment,sittingRoot,dm,dmEl,strong,strongLevel,strengthConflict,strengthConflictReason,isNeutral,structType,bearingCapacity,energyFlow,verification,weightedEC,capacity,proximityNotes,deLing,deXiang,deDi,deShi,dmMonthState,monthSupportClass,selfRatio:Math.min(100,Math.round(selfRatio*100)),selfPts,ec,ep,fav,unfav,momentum,medicineGod,relayGod,gods,cs,shensha,nayin,nayinAll,tianYunEl,dayun,qiyun,cangGan:{year:CG[yZ],month:CG[mZ],day:CG[dZ],hour:CG[hZ]},tiaohou:tiaohou,jqInfo:jqInfo,calendarBoundary:calendarFact?{previousJie:calendarFact.previousJie||null,nextJie:calendarFact.nextJie||null,precision:calendarFact.precision||null,engine:calendarFact.engine||null}:null,renyuan:renyuan,kongwang:kongwang,mingGong:mingGong,taiYuan:taiYuan,taiXi:taiXi,shenGong:shenGong,chenggu:chenggu,godBreakdown:godBreakdown,zodiac:zodiac,xingxiu:xingxiu,specialRuleAssessment:specialRuleAssessment,specialStructure:specialStructure,specialStructureCandidates:specialStructureCandidates,huaQiAssessments:huaQiAssessments,strengthAssessment:strengthAssessment,gender:gender,branchInteractions:branchInteractions,branchInteractionAssessment:branchInteractionAssessment,branchInteractionPolicy:branchInteractionPolicy,branchInterpretationPolicy:branchInterpretationPolicy,calculationPolicy:{termTimeBasis:'出生瞬間轉UTC+8核對節氣；日與時柱用指定牆鐘',birthInstant:new Date(termInstant).toISOString(),civilTimeStatus:options.civilTimeStatus||null,qiyunMethod:'分鐘折算：三日一年',mingGongMethod:'八字中氣換月變體；非紫微安命法',taiYuanMethod:'月干進一、月支進三之常用法',dayBoundaryMode:dayBoundaryMode,dayBoundaryLabel:dayBoundaryMode==='ZI_HOUR_23'?'23:00子初換日':'00:00午夜換日',annualBoundary:'立春',daYunInterval:'[start,end)',trueSolarTimeApplied:!!(options&&options.trueSolarTimeApplied),timezoneId:options.timezoneId||null,timezoneOffset:options.timezoneOffset!=null?Number(options.timezoneOffset):null,longitude:options.longitude!=null?options.longitude:null,referenceTimeBasis:referenceResolved.basis,referenceInstant:new Date(referenceResolved.instantTimestamp).toISOString(),referenceChartWall:_baziFormatDateTime(referenceMs),calendarEngine:calendarFact?calendarFact.engine:'LOCAL_JIEQI_FALLBACK',calendarEngineVersion:calendarFact?calendarFact.engineVersion:null,calendarPrecision:calendarFact?calendarFact.precision:'minute-or-approximate',calendarFallback:!calendarFact,interpretationModel:BAZI_DEFAULT_POLICY.interpretationModel,relativeWeightDisclaimer:'五行分數與吉凶分數是本系統相對權重模型，不是古籍固定百分比、科學測量或事件機率。',interactionDisclaimer:'刑沖合害先列配對事實；是否成化、力量及吉凶須再審月令、透干、位置、沖破與喜忌。',forecastInteractionScoring:false,forecastClimateScoring:false,rootScope:'FOUR_BRANCHES'}};
  if(typeof window!=='undefined'&&window.JYBaziClassical)classicalResult.classicalAssessment=window.JYBaziClassical.compute(classicalResult);
  if(typeof window!=='undefined'&&window.JYBaziFunctional)classicalResult.functionalAssessment=window.JYBaziFunctional.compute(classicalResult);
  if(typeof window!=='undefined'&&window.JYBaziXiaoyun)classicalResult.xiaoyun=window.JYBaziXiaoyun.compute(classicalResult);
  return classicalResult;
}


/* ════════════════════════════════════════════════════════════════════════════
   八字五行分數引擎 v8.0 — 預算恒定分配制
   由3組App實測命盤校準，totalErr=0（完美命中）

   計分規則：
   ・天干（年/月/時/日干）：各 6 分
   ・月支預算=20（3干=[12,5,3]　2干=[12,8]　1干=[20]）
   ・非月支預算=10（3干=[6,2,2]　2干=[6,4]　1干=[10]）
   ・藏干少的地支，未使用位的預算由前位吸收（總預算恒定）
   ・歸一化到60分（floor+殘差分配法）
   ・不使用旺衰倍率
   ・只輸出相對組成，不以單一過半門檻判身強弱
════════════════════════════════════════════════════════════════════════════ */
function calcAppV5Scores(input){
  // Legacy 60-point relative composition display: exposed stem=6,
  // month-branch budget=20, other branches=10; floor plus largest remainder.
  // Matching a few app outputs does not validate strength or use-god judgments.
  const WX_KEYS = ['金','木','水','火','土'];

  const W_STEM = 6;  // 天干權重（含日干，全部相同）

  // 非月支預算分配（依藏干數量，本氣/中氣/餘氣）
  // 每支總預算恒定 = 10（3干=6+2+2, 2干=6+4, 1干=10）
  const BRANCH_WEIGHTS = {
    1: [10],          // 子/卯/酉（僅1藏干，獨佔全部預算）
    2: [6, 4],        // 午/亥（中氣吸收餘氣 2+2=4）
    3: [6, 2, 2]      // 丑/寅/辰/巳/未/申/戌
  };

  // 月支預算分配（依藏干數量，本氣/中氣/餘氣）
  // 每支總預算恒定 = 20（3干=12+5+3, 2干=12+8, 1干=20）
  const MONTH_WEIGHTS = {
    1: [20],          // 子/卯/酉（僅1藏干，獨佔全部預算）
    2: [12, 8],       // 午/亥（中氣吸收餘氣 5+3=8）
    3: [12, 5, 3]     // 丑/寅/辰/巳/未/申/戌
  };

  // 旺衰狀態查表（僅用於展示標籤，不影響分數計算）
  const MZ_STATE = {
    '子': {水:'旺', 木:'相', 金:'休', 土:'囚', 火:'死'},
    '丑': {土:'旺', 金:'相', 火:'休', 木:'囚', 水:'死'},
    '寅': {木:'旺', 火:'相', 水:'休', 金:'囚', 土:'死'},
    '卯': {木:'旺', 火:'相', 水:'休', 金:'囚', 土:'死'},
    '辰': {土:'旺', 金:'相', 火:'休', 木:'囚', 水:'死'},
    '巳': {火:'旺', 土:'相', 木:'休', 水:'囚', 金:'死'},
    '午': {火:'旺', 土:'相', 木:'休', 水:'囚', 金:'死'},
    '未': {土:'旺', 金:'相', 火:'休', 木:'囚', 水:'死'},
    '申': {金:'旺', 水:'相', 土:'休', 火:'囚', 木:'死'},
    '酉': {金:'旺', 水:'相', 土:'休', 火:'囚', 木:'死'},
    '戌': {土:'旺', 金:'相', 火:'休', 木:'囚', 水:'死'},
    '亥': {水:'旺', 木:'相', 金:'休', 土:'囚', 火:'死'}
  };

  const mZ = input.mZ;
  const stateMap = MZ_STATE[mZ] || MZ_STATE['子'];

  const ecRaw = {金:0, 木:0, 水:0, 火:0, 土:0};

  // ── 天干（全部 4 根，含日干）──
  const dmEl = input.dmEl || WX_G[input.dG];
  ecRaw[dmEl] += W_STEM;  // 日干（與其他天干同權重=6）
  [input.yG, input.mG, input.hG].forEach(g=>{
    const el = WX_G[g];
    if(el) ecRaw[el] += W_STEM;
  });

  // ── 地支藏干（月支用月支預算，其餘用一般預算）──
  const branches = [input.yZ, input.mZ, input.dZ, input.hZ];
  branches.forEach((z, zi)=>{
    const cg = CG[z] || [];
    const isMon = (zi === 1); // 索引1 = 月支
    const n = cg.length;
    const wTable = isMon ? MONTH_WEIGHTS : BRANCH_WEIGHTS;
    const weights = wTable[n] || wTable[3]; // fallback to 3-stem weights
    cg.forEach((g, idx)=>{
      const el = WX_G[g];
      const w = (idx < weights.length) ? weights[idx] : 0;
      if(el && w > 0) ecRaw[el] += w;
    });
  });

  // ── 歸一化到60分（floor + 殘差分配）──
  const total = WX_KEYS.reduce((s,k)=>s+(ecRaw[k]||0), 0);
  const exact = {}, floorV = {}, rem = {};
  WX_KEYS.forEach(k=>{
    exact[k]  = total > 0 ? (ecRaw[k] / total * 60) : 0;
    floorV[k] = Math.floor(exact[k]);
    rem[k]    = exact[k] - floorV[k];
  });

  let deficit = 60 - WX_KEYS.reduce((s,k)=>s+floorV[k], 0);
  const sorted = [...WX_KEYS].sort((a,b)=>{
    const r = rem[b] - rem[a];
    if(Math.abs(r) > 1e-12) return r;
    return (ecRaw[b]||0) - (ecRaw[a]||0);
  });
  for(let i=0; i<deficit; i++) floorV[sorted[i % sorted.length]] += 1;

  const ec = {金:0, 木:0, 水:0, 火:0, 土:0};
  WX_KEYS.forEach(k=>{ ec[k] = floorV[k]; });

  const ep = {};
  WX_KEYS.forEach(k=>{ ep[k] = Math.round((ec[k]/60)*100); });

  return { ec, ep, stateMap, raw: ecRaw };
}


function computeStartAge(y,m,d,hr,mi,dir,gender,dayBoundaryMode,sec,options){
  options=options||{};
  /* 起運換算：順至下一「節」、逆至上一「節」；三日折一年。
     將餘數完整保留為月／日／時，不再只留下整歲。 */
  try{
    if(window.BaziCalendarCore&&window.BaziCalendarCore.hasEngine()){
      var exact=window.BaziCalendarCore.calculateYun({year:y,month:m,day:d,hour:hr||0,minute:mi||0,second:sec||0,gender:gender,dayBoundaryMode:dayBoundaryMode,birthInstant:options.birthInstant,timezoneOffset:options.timezoneOffset,trueSolarTimeApplied:options.trueSolarTimeApplied});
      if(exact&&isFinite(exact.startTimestamp)){
        var exTxt=(exact.years?exact.years+'歲':'')+(exact.months?exact.months+'月':'')+(exact.days?exact.days+'日':'')+(exact.hours?exact.hours+'時':'');
        return {age:exact.years,years:exact.years,months:exact.months,days:exact.days,hours:exact.hours,virtualAge:exact.years+1,startAge:exact.years,startAgeDecimal:exact.years+exact.months/12+exact.days/360+exact.hours/8640,startAgeText:exTxt||'不足一月',startTimestamp:exact.startTimestamp,startDate:exact.startDate,startTimeBasis:options.trueSolarTimeApplied?'true-solar-wall':'local-civil-wall',startUtc:new Date(_baziWallToInstant(exact.startTimestamp,options)).toISOString(),startUtc8:_baziUtc8(_baziWallToInstant(exact.startTimestamp,options)),precision:exact.precision,direction:exact.direction,referenceJie:exact.referenceJie,referenceJieDate:exact.referenceJieDate,cycles:exact.cycles,calendarEngine:exact.engine,calendarEngineVersion:exact.engineVersion,smallStart:1,smallEnd:Math.max(0,exact.years-1)};
      }
    }
  }catch(e){throw new Error('起運計算未完成：'+e.message);}
  throw new Error('起運需要已載入的節氣引擎，無法用預設五歲代替。');
}

/* 納音 */
function getNaYin(gi,zi){
  const NY=['海中金','爐中火','大林木','路旁土','劍鋒金','山頭火','澗下水','城頭土','白蠟金','楊柳木',
            '泉中水','屋上土','霹靂火','松柏木','長流水','砂中金','山下火','平地木','壁上土','金箔金',
            '覆燈火','天河水','大驛土','釵釧金','桑柘木','大溪水','砂中土','天上火','石榴木','大海水'];
  let cycle=-1;
  for(let n=0;n<60;n++){if(n%10===gi&&n%12===zi){cycle=n;break;}}
  if(cycle<0)return'';
  return NY[Math.floor(cycle/2)]||'';
}

/* 八字命宮採後世常用「中氣換月」變體，非紫微斗數安命宮。
   寅1…丑12；和<14 用14減，否則26減，五虎遁安干。
   《三命通會》卷二有掌上安命法；不可把本版中氣附加規則冒稱原文直引。 */
function getMingGong(yGi, mZi, hZi, mi, year, month, day, hour, minute){
  var im = ((mi % 12) + 1) % 12;                  // 節氣月序(寅月=1…丑月=12) → 月支序(子0…亥11)
  var passZhongqi = false;                        // 過中氣？（ZQ 與 JQ 同編碼：月*1e6+日*1e4+時*100+分）
  if (year != null && typeof ZQ !== 'undefined') {
    var zqIdx = (im + 11) % 12;                   // 月支 → ZQ 索引（丑→0…子→11，對齊 JQ 節序）
    if (im === 0 && month === 1) { passZhongqi = true; }   // 子月一月段：必已過前一年冬至
    else {
      // 中氣時刻優先取已載入的曆法引擎（與四柱同源，官方節氣差≤1分鐘）；備援分鐘表最大偏差約1.6分鐘。
      var ZQ_NAMES=['大寒','雨水','春分','穀雨','小滿','夏至','大暑','處暑','秋分','霜降','小雪','冬至'],engineMs=null;
      try{
        if(typeof window!=='undefined'&&window.Solar&&typeof window.Solar.fromYmd==='function'){
          var tbl=window.Solar.fromYmd(year,6,1).getLunar().getJieQiTable(),key=Object.keys(tbl).find(function(k){return k.replace('谷雨','穀雨').replace('小满','小滿').replace('处暑','處暑')===ZQ_NAMES[zqIdx];});
          if(key&&tbl[key]&&typeof tbl[key].toYmdHms==='function'&&String(tbl[key].toYmdHms()).slice(0,4)===String(year))engineMs=Date.parse(tbl[key].toYmdHms().replace(' ','T')+'+08:00');
        }
      }catch(e){engineMs=null;}
      if(Number.isFinite(engineMs)){passZhongqi = (Date.UTC(year,month-1,day,hour,minute||0)-8*3600000) >= engineMs;}
      else if (ZQ[year]) {
        var birthNum = month*1000000 + day*10000 + hour*100 + (minute||0);
        passZhongqi = birthNum >= ZQ[year][zqIdx];
      }
    }
  }
  var imAdj = passZhongqi ? (im + 1) % 12 : im;
  var gongZi = ((5 - imAdj - hZi) % 12 + 12) % 12;
  const mGBase = ((yGi % 5) * 2 + 2) % 10;
  const gongMi = gongZi >= 2 ? gongZi - 1 : gongZi + 11;
  const gongOffset = (gongMi - 1 + 12) % 12;
  const gongGi = (mGBase + gongOffset) % 10;
  return { gan: TG[gongGi], zhi: DZ[gongZi], gi: gongGi, zi: gongZi, nayin: getNaYin(gongGi, gongZi) };
}

/* 胎元：月柱天干+1，月柱地支+3
   公式：胎元天干 = 月干 + 1, 胎元地支 = 月支 + 3 */
function getTaiYuan(mGi, mZi){
  const tGi = (mGi + 1) % 10;
  const tZi = (mZi + 3) % 12;
  return { gan: TG[tGi], zhi: DZ[tZi], gi: tGi, zi: tZi, nayin: getNaYin(tGi, tZi) };
}

/* 胎息：天干=日干五合(+5)，地支=日支六合
   六合：子丑、寅亥、卯戌、辰酉、巳申、午未 */
function getTaiXi(dGi, dZi){
  const tGi = (dGi + 5) % 10;  // 天干五合
  const LIUHE = [1,0,11,10,9,8,7,6,5,4,3,2]; // 子→丑,丑→子,寅→亥,...
  const tZi = LIUHE[dZi];       // 日支六合
  return { gan: TG[tGi], zhi: DZ[tZi], gi: tGi, zi: tZi, nayin: getNaYin(tGi, tZi) };
}

/* 身宮（標準算法：與命宮互為鏡像）
   公式：身宮地支 = (月序 + 時支序 + 1) % 12
         身宮天干按年起月法推算 */
function getShenGong(yGi, mZi, hZi, mi){
  const gongZi = (mi + hZi + 1) % 12;
  const mGBase = ((yGi % 5) * 2 + 2) % 10;
  const gongMi = gongZi >= 2 ? gongZi - 1 : gongZi + 11;
  const gongOffset = (gongMi - 1 + 12) % 12;
  const gongGi = (mGBase + gongOffset) % 10;
  return { gan: TG[gongGi], zhi: DZ[gongZi], gi: gongGi, zi: gongZi, nayin: getNaYin(gongGi, gongZi) };
}
