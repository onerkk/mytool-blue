/*! Jingyue Liuyao / Wen Wang Gua · 1.4.0
 * Pure, deterministic Na Jia calculation. Arrays always run bottom → top.
 * Sources and deliberate school policies: docs/liuyao-20260922.md.
 * A correctly calculated traditional chart does not validate prediction.
 */
(function (root) {
  'use strict';
  var GAN = '甲乙丙丁戊己庚辛壬癸'.split('');
  var ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');
  var ELEMENT = ['水','土','木','木','土','火','火','土','金','金','土','水'];
  var GENERATES = {木:'火',火:'土',土:'金',金:'水',水:'木'};
  var CONTROLS = {木:'土',土:'水',水:'火',火:'金',金:'木'};
  var SPIRITS = ['青龍','朱雀','勾陳','螣蛇','白虎','玄武'];
  var SPIRIT_START = [0,0,1,1,2,3,4,4,5,5];
  var LABELS = ['初爻','二爻','三爻','四爻','五爻','上爻'];
  function relationDirection(source, relationName, target) {
    target=target||'爻';
    return ({'比和':source+'與'+target+'同氣','生':source+'生'+target,'克':source+'克'+target,'受生':target+'生'+source,'受克':target+'克'+source})[relationName]||source+'關係未明';
  }
  // Numeric bit 0 is the bottom line, bit 2 the top of a trigram.
  var TRIGRAMS = [
    {id:7,name:'乾',image:'天',element:'金',stems:['甲','壬'],branches:[0,2,4,6,8,10]},
    {id:3,name:'兌',image:'澤',element:'金',stems:['丁','丁'],branches:[5,3,1,11,9,7]},
    {id:5,name:'離',image:'火',element:'火',stems:['己','己'],branches:[3,1,11,9,7,5]},
    {id:1,name:'震',image:'雷',element:'木',stems:['庚','庚'],branches:[0,2,4,6,8,10]},
    {id:6,name:'巽',image:'風',element:'木',stems:['辛','辛'],branches:[1,11,9,7,5,3]},
    {id:2,name:'坎',image:'水',element:'水',stems:['戊','戊'],branches:[2,4,6,8,10,0]},
    {id:4,name:'艮',image:'山',element:'土',stems:['丙','丙'],branches:[4,6,8,10,0,2]},
    {id:0,name:'坤',image:'地',element:'土',stems:['乙','癸'],branches:[7,5,3,1,11,9]}
  ];
  // Upper-trigram rows, lower-trigram columns, in TRIGRAMS order.
  var KING_WEN = [
    [1,10,13,25,44,6,33,12],[43,58,49,17,28,47,31,45],
    [14,38,30,21,50,64,56,35],[34,54,55,51,32,40,62,16],
    [9,61,37,42,57,59,53,20],[5,60,63,3,48,29,39,8],
    [26,41,22,27,18,4,52,23],[11,19,36,24,46,7,15,2]
  ];
  var NAMES = '乾 坤 屯 蒙 需 訟 師 比 小畜 履 泰 否 同人 大有 謙 豫 隨 蠱 臨 觀 噬嗑 賁 剝 復 無妄 大畜 頤 大過 坎 離 咸 恆 遯 大壯 晉 明夷 家人 睽 蹇 解 損 益 夬 姤 萃 升 困 井 革 鼎 震 艮 漸 歸妹 豐 旅 巽 兌 渙 節 中孚 小過 既濟 未濟'.split(' ');
  var PALACE_MASK = [0,1,3,7,15,31,23,16];
  var WORLD = [6,1,2,3,4,5,4,3];
  var GENERATION = ['本宮','一世','二世','三世','四世','五世','遊魂','歸魂'];
  var PALACES = {}, BY_ID = {};
  TRIGRAMS.forEach(function (t) {
    BY_ID[t.id] = t;
    PALACE_MASK.forEach(function (mask, i) {
      var code = (t.id | (t.id << 3)) ^ mask;
      if (PALACES[code]) throw new Error('八宮重複');
      PALACES[code] = {name:t.name,element:t.element,generation:GENERATION[i],shi:WORLD[i],ying:(WORLD[i]+2)%6+1,pureCode:t.id|(t.id<<3)};
    });
  });
  function copy(value) { return JSON.parse(JSON.stringify(value)); }
  function freeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.keys(value).forEach(function (k) { freeze(value[k]); }); Object.freeze(value);
    } return value;
  }
  function mod(n, m) { return ((n % m) + m) % m; }
  function relation(from, to) {
    if (!GENERATES[from] || !GENERATES[to]) throw new Error('五行無效');
    if (from === to) return '比和';
    if (GENERATES[from] === to) return '生';
    if (CONTROLS[from] === to) return '克';
    return GENERATES[to] === from ? '受生' : '受克';
  }
  function relative(palaceElement, element) {
    return {比和:'兄弟',生:'子孫',克:'妻財',受生:'父母',受克:'官鬼'}[relation(palaceElement, element)];
  }
  function hexagram(code) {
    if (!Number.isInteger(code) || code < 0 || code > 63) throw new Error('卦碼必須介於 0 至 63');
    var lower = BY_ID[code & 7], upper = BY_ID[code >> 3];
    var number = KING_WEN[TRIGRAMS.indexOf(upper)][TRIGRAMS.indexOf(lower)];
    return {code:code,number:number,name:NAMES[number-1],fullName:upper===lower?upper.name+'為'+upper.image:upper.image+lower.image+NAMES[number-1],
      symbol:String.fromCodePoint(0x4dc0+number-1),lower:lower.name,upper:upper.name,
      lines:Array.from({length:6},function (_, i) { return (code >> i) & 1; }),palace:copy(PALACES[code])};
  }
  function najia(code, palaceElement) {
    var g = hexagram(code), owner = palaceElement || g.palace.element;
    return g.lines.map(function (yang, i) {
      var t = BY_ID[i<3 ? code&7 : code>>3], branch = t.branches[i];
      return {position:i+1,label:LABELS[i],yang:!!yang,stem:t.stems[i<3?0:1],branch:ZHI[branch],branchIndex:branch,element:ELEMENT[branch],relative:relative(owner,ELEMENT[branch])};
    });
  }
  function voidBranches(day) {
    if (typeof day !== 'string' || day.length !== 2) throw new Error('日干支無效');
    var gan = GAN.indexOf(day[0]), zhi = ZHI.indexOf(day[1]);
    if (gan<0 || zhi<0 || (gan%2)!==(zhi%2)) throw new Error('日干支不在六十甲子中');
    var start = mod(zhi-gan,12);
    return [ZHI[(start+10)%12],ZHI[(start+11)%12]];
  }
  function branchLinks(a,b) {
    var ai = ZHI.indexOf(a), bi = ZHI.indexOf(b);
    if(ai<0 || bi<0) throw new Error('地支無效');
    return {same:ai===bi,clash:mod(ai-bi,12)===6,combine:(ai+bi)%12===1};
  }
  function states(line, date) {
    var month = branchLinks(line.branch,date.monthBranch), day = branchLinks(line.branch,date.day[1]);
    return {void:date.voidBranches.indexOf(line.branch)>=0,monthBroken:month.clash,monthSame:month.same,
      monthCombine:month.combine,daySame:day.same,dayClash:day.clash,dayCombine:day.combine,
      monthRelation:relation(ELEMENT[ZHI.indexOf(date.monthBranch)],line.element),dayRelation:relation(ELEMENT[ZHI.indexOf(date.day[1])],line.element)};
  }
  function transition(from,to) {
    var pair=from.branch+to.branch,links=branchLinks(from.branch,to.branch),back=relation(to.element,from.element);
    var progress=['亥子','寅卯','巳午','申酉','丑辰','辰未','未戌','戌丑'];
    return {from:from.branch,to:to.branch,returnRelation:back,
      returnLabel:back==='生'?'回頭生':back==='克'?'回頭克':back==='比和'?'變爻比和':back==='受生'?'本爻生變爻':'本爻克變爻',
      advance:progress.indexOf(pair)>=0,retreat:progress.indexOf(to.branch+from.branch)>=0,
      sameBranch:links.same,clash:links.clash,combine:links.combine};
  }
  function fromCoins(coins) {
    if (!Array.isArray(coins) || coins.length!==3 || coins.some(function (c) { return c!=='front' && c!=='back'; })) throw new Error('每次必須是三枚有效銅錢');
    return coins.reduce(function (sum,c) { return sum+(c==='back'?3:2); },0);
  }
  function toss() {
    if (!root.crypto || typeof root.crypto.getRandomValues !== 'function') throw new Error('此瀏覽器無法安全擲錢，請改用手動記卦。');
    var bits = new Uint8Array(3); root.crypto.getRandomValues(bits);
    var coins = Array.from(bits,function (v) { return (v&1)?'back':'front'; });
    return freeze({coins:coins,value:fromCoins(coins)});
  }
  function localTimeAt(instant, offset) {
    if (!Number.isFinite(instant) || !Number.isFinite(offset) || offset < -12 || offset > 14 || !Number.isInteger(offset*4)) throw new Error('時間或 UTC 時差無效');
    var d = new Date(instant+offset*3600000);
    return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),hour:d.getUTCHours(),minute:d.getUTCMinutes(),second:d.getUTCSeconds(),timezoneOffset:offset};
  }
  function calendar(input) {
    if (!root.BaziCalendarCore || !root.BaziCalendarCore.hasEngine()) throw new Error('曆法尚未載入，請稍後重試。');
    var data=Object.assign({},input), offset=data.timezoneOffset==null?8:Number(data.timezoneOffset);
    if (!Number.isFinite(offset) || offset < -12 || offset > 14 || !Number.isInteger(offset*4)) throw new Error('UTC 時差須介於 −12 與 +14，並以 15 分鐘為單位');
    data.timezoneOffset=offset; data.dayBoundaryMode=data.dayBoundaryMode||'MIDNIGHT_00';
    // Always derive the instant from the declared wall clock. No caller-supplied
    // birthInstant can make the solar-term month disagree with the displayed time.
    delete data.birthInstant; delete data.trueSolarTimeApplied;
    var c;
    try { c=root.BaziCalendarCore.calculateChart(data); }
    catch (e) { throw new Error(String(e.message||e).replace(/出生/g,'起卦')); }
    if (!c) throw new Error('曆法計算失敗，沒有使用估算日期。');
    function gz(p){return p.gan+p.zhi;}
    return freeze({wall:root.BaziCalendarCore.formatParts(data),instant:new Date(c.birthInstant).toISOString(),timezoneOffset:offset,
      dayBoundaryMode:data.dayBoundaryMode,year:gz(c.pillars.year),month:gz(c.pillars.month),day:gz(c.pillars.day),hour:gz(c.pillars.hour),
      monthBranch:c.pillars.month.zhi,voidBranches:voidBranches(gz(c.pillars.day)),previousJie:c.previousJie,nextJie:c.nextJie,
      termTimezone:c.termTimezone,engine:c.engine,engineVersion:c.engineVersion,precision:c.precision});
  }
  // Question -> 用神 is an engine responsibility, not a prompt fallback.
  // Resolve the event first, then map the event to the classical target. Unknown
  // wording fails closed instead of silently turning into 世應.
  function normalizeQuestion(question){
    return String(question||'').trim().replace(/[Ａ-Ｚａ-ｚ０-９]/g,function(ch){return String.fromCharCode(ch.charCodeAt(0)-0xfee0);})
      .replace(/[\u3000\t\r]+/g,' ').replace(/\s+/g,' ')
      .replace(/中奖/g,'中獎').replace(/发票/g,'發票').replace(/奖金/g,'獎金')
      .replace(/营收/g,'營收').replace(/营业额/g,'營業額').replace(/获利/g,'獲利')
      .replace(/签约/g,'簽約').replace(/合同/g,'合約').replace(/证照/g,'證照').replace(/录取/g,'錄取')
      .replace(/升迁/g,'升遷').replace(/怀孕/g,'懷孕').replace(/对象/g,'對象').replace(/对方/g,'對方')
      .replace(/现任/g,'現任').replace(/愿意/g,'願意').replace(/会/g,'會').replace(/约/g,'約')
      .replace(/做爱/g,'做愛').replace(/性爱/g,'性愛').replace(/性行为/g,'性行為')
      .replace(/肉体/g,'肉體').replace(/一个/g,'一個');
  }
  function evidenceHit(list,q,weight,label,out){
    list.forEach(function(re){if(re.test(q))out.push({label:label,weight:weight,match:(q.match(re)||[''])[0]});});
  }
  function scoreEvidence(items){return items.reduce(function(sum,x){return sum+x.weight;},0);}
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
  // The old standalone interface may load before the shared planner. Qualify
  // an interaction locally as well, without inferring extra people from gender.
  function interactionContext(q){
    var shared=root.JYReadingWorkflow?.questionProfile?.(q),f=shared?.facets||{};
    var intimate=!!(shared?.asks?.intimacy||f.intimacyConsent||
      /親密(?:行為|接觸|關係|邀請|互動|邀約|界線)|做愛|性愛|性行為|性交|性關係(?!數)|肉體(?:關係|桃花)|約炮|群交|上床(?!睡|休息)/.test(q)||
      !shared?.decisions&&/(?:^|[^A-Za-z0-9])(?:3|三)\s*p(?![a-z0-9]|電|插|線|極|斷|開關|接頭|行銷|模型|馬達)|三人行(?!必有|程)/i.test(q)&&!/行程|出差|工作|電工|電源|電路|電箱|電器|行銷|爬山|旅遊/.test(q));
    var extra=intimate&&/(?:(?:3|三)\s*p|群交|(?:再|另|另外|多)?(?:約|找|邀請|邀).{0,25}(?:一個|一位|一名|女性|女生|朋友|第三)|另一個|另一位|第三(?:人|者|位|個人)|多一人|多人|三人|兩女一男|兩男一女)/i.test(q);
    var workObject=!!f.occupationPreference||/喜歡(?:我|你|他|她|我們)?(?:的|這份|提出的|做的|寫的|交的|設計的|提交的){0,3}(?:報告|提案|服務|工作|作品|企劃|產品|設計|方案)/.test(q);
    var contractOnly=/(?:合|契|租|續|簽|預)約會/.test(q)&&!/同居|交往|感情|曖昧|戀愛|結婚/.test(q)&&!intimate;
    var workplaceRomance=!!f.workplaceRomance||(!workObject&&/主管|同事|工程師|老闆/.test(q)&&/戀愛|愛上|交往|暗戀|曖昧|告白|喜歡我|感情/.test(q)&&!/升職|升官|提拔|升主管|考核|晉升|主管職|調職|報告|提案/.test(q));
    return {intimate:intimate,extra:extra,workObject:workObject,workplaceRomance:workplaceRomance,privateInvitation:f.invitation&&!f.permission,
      personal:!!(intimate||f.partnerDecision&&!contractOnly||f.invitation||/同居|(?<![合契租續解預邀簽])約會|交往|在一起(?!上班|工作|共事)/.test(q))};
  }
  /* 2026-12-23：上面的字面規則認不出時，改用全站共用的題意，依用神章分類取用。
   * 先前三百多題日常口語有一半以上停在「尚未確認用神」，例如「朋友欠我八萬會還嗎」只因沒寫「錢」字。
   * 完全沒有主題線索的問題仍保留未定，不硬猜。 */
  function sharedTarget(question){
    var p=root.JYReadingWorkflow&&root.JYReadingWorkflow.questionProfile&&root.JYReadingWorkflow.questionProfile(question);if(!p)return null;
    var f=p.facets||{},a=p.asks||{},d=p.domain,q=String(question||'');
    function to(relativeName,role,domain){return {id:'shared-'+(domain||d),domain:domain||d,relative:relativeName,role:role,score:90,evidence:[{label:'依共用題意取用',weight:90,match:d}]};}
    if(f.lost)return /貓|狗|鳥|鸚鵡|寵物|兔/.test(q)?to('子孫','走失的動物','lost'):/證|護照|存摺|合約|文件|書|票/.test(q)?to('父母','遺失的文件','lost'):to('妻財','遺失的財物','lost');
    if(f.birth)return to('子孫','孩子的緣分','health');
    if(d==='health'||f.clinical)return to('世','本人狀態','health');
    if(f.legal)return to('官鬼','官非與規定','legal');
    if(f.payment||d==='wealth')return to('妻財','事情用神','wealth');
    if(d==='love'||f.romance||f.partnerDecision||f.bond)return to('世應','雙方對接','relationship');
    if(f.study||f.papers||f.permission&&!f.career)return to('父母','事情用神','document');
    if(d==='career'||f.career||f.hire)return to('官鬼','事情用神','career');
    if(d==='business'||f.trade)return to('妻財','事情用神','wealth');
    if(f.shipping)return to('妻財','貨物','shipping');
    if(d==='move'||f.relocation)return /房|屋|宅|套房|公寓|樓|搬家|新家|老家|住/.test(q)?to('父母','房屋與居所','property'):to('世','本人遷動','travel');
    if(f.cooperation||f.workRelation||f.family||f.message||a.thirdPerson)return to('世應','雙方往來','interaction');
    if(a.existential||a.statement||a.longTerm||a.overall||f.inner||/我|自己|運勢/.test(q))return to('世','本人處境','self');
    return null;
  }
  function resolveQuestionIntent(question){
    var q=normalizeQuestion(question),frames=[],context=interactionContext(q);
    function add(id,domain,relative,role,evidence){if(evidence.length)frames.push({id:id,domain:domain,relative:relative,role:role,score:scoreEvidence(evidence),evidence:evidence});}
    var draw=/(?:統一)?發票.{0,8}(?:開獎|對獎|中獎|中多少)|(?:開獎|對獎).{0,8}(?:發票|彩券|彩票|樂透)|中獎|彩金|頭獎|特獎|特別獎|大樂透|威力彩|今彩|樂透|彩券|彩票|刮刮樂|抽獎/;
    var money=/(?:三節獎金|績效獎金|加薪|調薪|津貼|補助|退稅|錢(?!包)|金錢|現金|營業額|營收|收入|獲利|利潤|毛利|淨利|貨款|回款|收款|款項|薪資|薪水|工資|報酬|佣金|分紅|賠償金|租金|財運|求財|資金|回本|收益|賺錢|賺到|拿到.*錢|收到.*錢|討債|還錢|欠款|投資|股票|基金|股利|股息)/;
    var wealth=[];evidenceHit([draw],q,140,'中獎／獎金事件',wealth);evidenceHit([money],q,120,'實際金錢得失',wealth);
    var subject=financialSubject(q);
    var amount=isFinancialAmountQuestion(q)||(money.test(q)||draw.test(q))&&/多少(?:錢|元|萬|塊)|幾(?:元|萬|千|塊)|金額/.test(q);
    if(subject&&!money.test(q))wealth.push({label:'實際金錢得失',weight:120,match:subject});
    if(amount)wealth.push({label:'詢問金額',weight:50,match:(q.match(/多少|[幾几].|金[額额]|[價价]位/)||[subject])[0]});
    if((subject||draw.test(q)||money.test(q))&&/(?:中|得|拿|收|領|賺|獲).{0,6}(?:多少|錢|金|款|獎|收入|利潤)/.test(q))wealth.push({label:'取得金錢結果',weight:90,match:(q.match(/(?:中|得|拿|收|領|賺|獲).{0,6}(?:多少|錢|金|款|獎|收入|利潤)/)||[''])[0]});
    add('financial-gain','wealth','妻財','事情用神',wealth);

    var career=[],careerOutcome=/(?:上班|值班|輪班|交接|代班|調班|出勤|求職|調職|應聘|應徵|調任|轉調|找工作|錄取|面試|升遷|升職|職位|主管|考公職|轉職|換工作|失業|裁員|辭職|聘用|offer|官司|訴訟|工作.{0,8}(?:找到|保住|穩定|去留|發展)|事業.{0,8}(?:發展|升遷|去留)|副業.{0,8}(?:發展|去留|做下去|擴大))/i;
    evidenceHit([careerOutcome],context.workplaceRomance||context.privateInvitation?q.replace(/主管/g,''):q,120,'職位／功名結果',career);
    if(!career.length)evidenceHit([/請假|休假|准假|核假|排班|換班|加班(?!費)|被(?:公司)?(?:解雇|解僱|開除|資遣|裁掉)|丟(?:掉)?工作|留任|晉升|升官|升等|考上|及第|上榜/],q,120,'職位／出勤結果',career);
    if(/(?:工作(?!簽證|許可|證明)|職場|事業)/.test(q)&&!career.length)career.push({label:'職業事項',weight:95,match:(q.match(/(?:工作|職場|事業)/)||[''])[0]});
    else if(/副業/.test(q)&&!career.length)career.push({label:'副業情境',weight:60,match:'副業'});
    add('career-status','career','官鬼','事情用神',career);

    var document=[],documentOutcome=/(?:簽證|護照|協議書?|租期|續租|租屋申請|買房|賣房|購屋|工作許可|公文書|學測|統測|筆試|合約|簽約|契約|租約|證照|證書|文書|文件|申請|核准|許可|房屋|房子|住宅|不動產|考試|成績單|通知書|公文)/;
    evidenceHit([documentOutcome],q,110,'文書／房屋事項',document);
    if(!document.length)evidenceHit([/錄取通知(?!書)|成績通知|論文|准考證/],q,110,'文書／房屋事項',document);
    add('document-property','document','父母','事情用神',document);

    var relationship=[],relationshipOutcome=/(?:交往|在一起(?!工作|做生意|共事|上班|開會)|感情|現任|女友|男友|女朋友|男朋友|伴侶|另一半|對象|喜歡我|愛我|愛上|曖昧|告白|結婚|婚姻|復合|分手|正緣|桃花|對方.{0,8}(?:想|願意|態度)|我們.{0,8}(?:關係|發展)|合作.{0,8}(?:成|順利|意願))/;
    var peopleText=context.workObject?q.replace(/喜歡我|愛上/g,''):q;
    // Treat an utterance about paying, signing or obtaining a position as
    // interaction plus a request for that concrete result. Retain both.
    var concrete=(wealth.length||document.length||career.length)&&!context.personal&&!/感情|交往|曖昧|告白|婚姻|復合|分手|愛上|喜歡我|合作/.test(peopleText);
    evidenceHit([relationshipOutcome],peopleText,concrete?92:125,'雙方互動／關係結果',relationship);
    if(!relationship.length&&context.personal)relationship.push({label:'對方參與意願或雙方互動',weight:125,match:(q.match(/同居|邀約|約會|親密|願意|答應|同意|上床|3\s*p/i)||['雙方'])[0]});
    var collaboration=peopleText.match(/合作|合夥|合資|共事|分工|一起(?:工作|開店|做生意|創業)/);
    if(collaboration&&!relationship.length)relationship.push({label:'雙方合作與分工',weight:concrete?92:125,match:collaboration[0]});
    add('counterparty-relationship','relationship','世應','雙方對接',relationship);
    if(context.workObject&&!relationship.length&&/他|她|主管|同事|老闆|客戶|客人|同學|老師|對方|廠商/.test(q)){
      var reaction=q.match(/喜歡|愛上|熱愛/);
      if(reaction)add('evaluation','interaction','世應','對方對作品的評價',[{label:'對事物的態度',weight:125,match:reaction[0]}]);
    }

    // Communication concerns two parties. A pending message is not proof of consent.
    if(!relationship.length&&/(?:他|她|對方|前任|同學|朋友|房東|客戶|客服|廠商|店家|同事|我).{0,16}(?:主動約|約我|邀約|聯絡|聯繫|聯絡我|回覆|回信|回我|找我|見面|答應|同意)/.test(q)){
      var contact=[];
      evidenceHit([/主動約|約我|邀約|聯絡|聯繫|回覆|回信|回我|找我|見面|答應|同意/],q,100,'當事人與對方的接觸',contact);
      add('contact-response','interaction','世應','雙方往來',contact);
    }
    // A transaction count is not a currency amount. Track the deal separately from collection.
    if(/訂單|成交筆數|下單|接單/.test(q)&&!wealth.length){
      var trade=[];
      evidenceHit([/訂單|成交筆數|下單|接單/],q,115,'交易是否成立，不以爻數換算筆數',trade);
      add('trade-order','trade','世應','買賣雙方對接',trade);
    }

    var child=[],childOutcome=/(?:(?<![男女])孩子|小孩|小朋友|女兒|兒子|子女|懷孕|受孕|生子|寶寶)/;
    evidenceHit([childOutcome],q,125,'子女／晚輩事項',child);add('children','kin','子孫','明示親屬',child);
    var sibling=[],siblingOutcome=/(?:兄弟|姊妹|姐妹|哥哥|弟弟|姊姊|姐姐|妹妹|同輩手足)/;
    evidenceHit([siblingOutcome],q,125,'手足／同輩事項',sibling);add('siblings','kin','兄弟','明示親屬',sibling);
    var parent=[],parentOutcome=/(?:父母|爸爸|媽媽|父親|母親|爸媽|長輩|(?:我|家|幫|替|問|陪|^)[爸媽](?!咪)|爺爺|奶奶|外公|外婆|祖父|祖母|岳父|岳母)/;
    evidenceHit([parentOutcome],q,125,'父母／長輩人物',parent);add('parents','kin','父母','明示親屬',parent);

    var intimacy=context.intimate,
      additionalParticipant=context.extra,
      intimacyFacet={present:intimacy,kind:intimacy?(additionalParticipant?'multi-participant-sexual-activity':'sexual-activity'):null,
        askedWillingness:intimacy&&/(?:願意|同意|答應|接受|願不願|肯不肯|要不要|可不可以|會不會|拒絕)/.test(q),
        additionalParticipantMentioned:!!additionalParticipant,
        additionalParticipantRole:additionalParticipant?'unassigned':'not-mentioned',
        additionalParticipantDescription:additionalParticipant&&/(?:女性|女生|女人)/.test(q)?'question-describes-female':'unspecified',
        policy:'辨識問句事件類型不等於辨識人物或事件用神；僅有世應時，只映射雙方對接，不推定額外參與者、同意或事件發生。'},
      health=[],healthOutcome=/(?:健康|身體|開刀|就醫|用藥|停藥|病情|生病|疾病|症狀|手術|治療|康復|痊癒|住院|疼痛|不舒服)/;
    evidenceHit([healthOutcome],q,115,'健康／疾病事項',health);if(health.length)add('self-health','health','世','本人狀態',health);

    var high=frames.filter(function(f){return f.score>=90;});
    if(high.length){
      var hasWealth=high.some(function(f){return f.domain==='wealth';});
      if(hasWealth&&amount)high=high.filter(function(f){return f.domain==='wealth'||(f.score>=120&&f.domain!=='career');});
      frames=high;
    }else frames=[];
    if(health.length){
      var kin=frames.filter(function(f){return f.domain==='kin';});
      // 代問病情不可硬指本人。當題目同時提到家人與自己，以明示的病人為準。
      var selfNamed=/(?:我自己|我本人|我)(?:的|也|現在|最近|這次|已經|因為|一直|很|要|需要|能|會|何時|什麼時候){0,3}(?:健康|身體|開刀|就醫|用藥|停藥|病情|生病|疾病|症狀|手術|治療|康復|痊癒|住院|疼痛|不舒服)/.test(q);
      if(!selfNamed&&(kin.length||/先生|太太|丈夫|妻子|老公|老婆|寵物|貓|狗|朋友|男友|女友|同事|他|她/.test(q))){
        frames=frames.filter(function(f){return f.id!=='self-health';});
        if(!kin.length&&!/丈夫|妻子|老公|老婆|寵物|貓|狗/.test(q)&&!frames.some(function(f){return f.relative==='世應';}))frames.push({id:'other-health',domain:'health',relative:'應',role:'代問者所指的另一方，須確認人物',score:115,evidence:health});
      }
    }
    var seen={},resolved=[];frames.sort(function(a,b){return b.score-a.score;}).forEach(function(f){var key=f.relative+'|'+f.role;if(!seen[key]){seen[key]=1;resolved.push(f);}});
    if(!resolved.length&&!canonicalTargets(question).length){var shared=sharedTarget(question);if(shared)resolved.push(shared);}
    return {question:q,status:resolved.length?'resolved':'unresolved',frames:resolved,facets:{amount:amount,timing:/何時|什麼時候|多久|哪天|哪月|哪年|期限|月底|本月|今天|明天|今年|明年/.test(q),intimacy:intimacyFacet}};
  }
  function structuredTarget(relative,role,priority,intent){
    return {selector:relative==='世'||relative==='應'?'role':relative==='世應'?'roles':'relative',value:relative,relative:relative,role:role,priority:priority||'primary',intent:intent||null};
  }
  // 增刪卜易第八章逐項取用；例外與同詞異義保留，不強配唯一。
  var TARGET_SOURCE='https://zh.wikisource.org/w/index.php?title=增刪卜易/8&oldid=2100700';
  function canonicalTargets(question){
    var q=normalizeQuestion(question),rules=[
      ['父母',/祖父|祖母|外公|外婆|伯父|叔父|姑母|姨母|師長|老師|師父|岳父|岳母|公公|婆婆|繼父|繼母|乳母|文書|文契|房契|宅舍|屋宇|房屋|舟船|船隻|車輛|汽車|衣服|雨具|布匹|綢緞|章奏/,'長輩／庇護／文契'],
      ['官鬼',/功名|官府|丈夫|先生的|老公|盜賊|賊盜|失竊|邪祟|鬼神/,'夫／功名／拘束'],
      ['兄弟',/結拜兄弟|族兄|族弟|堂兄|堂弟|表兄|表弟|姊妹|姐妹|兄弟/,'同輩'],
      ['妻財',/妻子|老婆|妻妾|婢女|僕役|僕人|珠寶|錢包|皮夾|貨財|倉庫/,'妻／財物／役使'],
      ['妻財',/她(?=.{0,10}(?:喜歡|愛|在一起|交往|復合|對我|想我|單身|對象|男友|結婚|告白|感情))|女友|女朋友|前女友|女方|女同事|女工程師|女主管|女老闆|女生|女性|女孩|女人|異性女|那位小姐|未婚妻/,'女方人物候選（傳統男占女時參看，未明示雙方關係先看世應）'],
      ['官鬼',/男友|男朋友|前男友|男方|男同事|男工程師|男主管|男老闆|男生|男性|男孩|男人|異性男|未婚夫/,'男方人物候選（傳統女占男時參看，未明示雙方關係先看世應）'],
      ['子孫',/女婿|姪子|姪女|侄子|侄女|外甥|門生|醫藥|藥物|藥品|僧人|和尚|道士|兵卒|忠臣|良將|六畜|禽獸|寵物|狗|貓/,'晚輩／醫藥／六畜']
    ],out=[];
    // Workplace titles don't establish a romantic role. Keep explicit relationship questions.
    var context=interactionContext(q);
    var roleQuestion=!context.workObject&&/感情|曖昧|戀|交往|喜歡|愛我|愛上|追求|告白|在一起(?!工作|做生意|共事|上班|開會)|對象|結婚|心意|單身|桃花|(?<![合契租續解預邀簽])約會|親密|復合|分手|好感/.test(q)
      ?q:q.replace(/[男女](?:同事|工程師|主管|老闆)/g,'');
    rules.forEach(function(r){
      // An unspecified extra participant has no assigned line; a job title
      // or a preference for a proposal does not create a spouse either.
      if(/方人物候選/.test(r[2])&&(context.extra||context.workObject||context.privateInvitation))return;
      var m=roleQuestion.match(r[1]);if(m)out.push({relative:r[0],role:r[2],match:m[0],source:TARGET_SOURCE});
    });
    if(/單身|有沒有(?:男|女)?(?:朋友|對象|伴侶|另一半)|有(?:男|女)友|有對象|死會|已婚|結婚了|名花有主|心有所屬/.test(q))out=out.map(function(x){return /方人物/.test(x.role)?Object.assign({},x,{role:x.role+'。合或獨靜僅供辨別牽繫，不能據此確認婚姻狀態或第三人'}):x;});
    if(/姑姨|我的姑姑|我的阿姨/.test(q))['父母','兄弟'].forEach(function(k){out.push({relative:k,role:'姑姨：章內兩處列法不同，需明示輩分',match:'姑姨',source:TARGET_SOURCE,ambiguous:true});});
    if(/姊丈|姐夫|妹夫/.test(q)){out=out.filter(function(x){return x.relative!=='兄弟';});out.push({relative:'世',role:'姊丈妹夫：作者案語以世爻取用',match:(q.match(/姊丈|姐夫|妹夫/)||[])[0],source:TARGET_SOURCE,variant:'章末作者驗例；前段兄弟通則另保留',alternative:'兄弟'});}
    return out.filter(function(x,i,a){return a.findIndex(function(y){return y.relative===x.relative&&y.role===x.role;})===i;});
  }
  /* 2026-12-26：這一題的主用神，由「真正在問的那件事」決定（《增刪卜易》用神章與各專章）。
   * 先前只看句中出現哪些詞，「老公跟同事借錢沒還」會把老公（官鬼）和錢（妻財）並列成兩個主用神；
   * 「弟弟離家出走」也不會取到弟弟。題意不夠清楚時回傳 null，照原本的字面規則取用。 */
  var KIN=[['父母',/祖父|祖母|爺爺|奶奶|阿公|阿嬤|外公|外婆|爸爸|媽媽|爸媽|父母|父親|母親|岳父|岳母|公公|婆婆|老師|伯父|叔叔|叔父|姑姑|阿姨|舅舅|長輩|爸|媽(?!祖)/],['子孫',/兒子|女兒|(?<![男女])孩子|小孩|小朋友|寶寶|寶貝|幼兒|嬰兒|晚輩|學生(?!證)|孫子|孫女|姪|侄|外甥|女婿|貓|狗|毛孩|寵物|鸚鵡|兔/],['兄弟',/哥哥|弟弟|姊姊|姐姐|妹妹|兄弟|姊妹|姐妹|[堂表](?:哥|弟|姊|姐|妹)|(?<=我)(?:哥|弟|姊|姐|妹)/],['妻財',/老婆|太太|妻子|女友|女朋友|前妻|前女友/],['官鬼',/老公|丈夫|先生(?!們)|男友|男朋友|前夫|前男友/]];
  var FEUD=/搶.{0,4}(?:功|客戶|案子|業績)|針對|排擠|霸凌|黑鍋|告狀|穿小鞋|欺負|刁難|陷害|搞我|背後.{0,3}(?:說|捅|講)|(?:說|講|傳|散播|放)[^，,。？?]{0,5}(?:壞話|閒話|八卦|謠言|是非)|造謠|抹黑|中傷|打小報告|扯後腿|處不來|處不好|合不來|吵架|翻臉|冷戰|不尊重|討厭我|不順眼|對我(?:很|好)?(?:兇|不好|冷淡|有意見)|都丟給我|丟給我/;
  function kinOf(text){var hit=null,at=1e9;KIN.forEach(function(k){var m=String(text||'').match(k[1]);if(m&&m.index<at){at=m.index;hit={relative:k[0],word:m[0]};}});return hit;}
  function leadTarget(question,frames){
    var W=root.JYReadingWorkflow,p=W&&W.questionProfile&&W.questionProfile(question);if(!p)return null;
    var q=String(question||''),f=p.facets||{},kin=kinOf(q),t=p.topic||(f.birth?'health':'');if(!f.birth&&(!p.topic||!(p.topicSure>=.5)&&!(p.topic==='career'&&f.career&&!f.payment&&!f.permission)&&!(p.topic==='love'&&(f.suspect||f.romance&&frames.length&&/^(?:父母|子孫)$/.test(frames[0].relative)))&&!(p.topic==='study'&&f.study)))return null;
    function to(relativeName,role){return {id:'lead-'+t,domain:{money:'wealth',business:'wealth',study:'career'}[t]||t,relative:relativeName,role:role,score:150,evidence:[{label:'依題意取用',weight:150,match:t}]};}
    // 調動、外派：問的是那個位子和自己站不站得住，不因為句子裡有「答應」就看成兩個人的事。
    if(f.career&&/(?:調|派)(?:我)?(?:去|到|往|任|職|動)|外派|轉調|輪調|調(?:單位|部門)/.test(q)&&!/申請|核准/.test(q))return [to('官鬼','調過去的那個職位')];
    if(f.invitation&&!f.permission&&!f.cooperation&&!f.payment)return [to('世應','我和對方')]; // 私下邀約，對方是應爻，不論他的頭銜
    if((q.match(/[？?]/g)||[]).length>1&&frames.length>1)return null; // 一次問兩件以上，照原樣並列
    if(/許可|簽證|執照|證件|合約|契約|公文|核准函/.test(q)&&!/^(?:study|legal|lost|love|health)$/.test(t))return [to('父母','文件與許可')];
    // 《增刪卜易》占子嗣、胎孕：都以子孫爻為用神；已經懷了的，再看產婦那一爻。
    if(f.birth&&/^(?:health|family|love|self|other)$/.test(t)){var mom=/老婆|太太|妻子|內人/.test(q)?to('妻財','懷孕的太太'):/女兒|媳婦/.test(q)?to('子孫','懷孕的晚輩'):to('世','本人的身體');return [to('子孫','孩子的緣分')].concat(mom.relative==='子孫'?[]:[mom]);}
    switch(t){
      case 'missing':return [kin?to(kin.relative,kin.word+'（要找的人）'):to('應','要找的那個人（關係疏的人看應爻）')];
      case 'pet':return [to('子孫','毛孩')];
      case 'money':return [to('妻財','錢財')];
      case 'business':return f.cooperation||f.bond||/合作|合夥|搭檔|股東|拆夥/.test(q)?[to('世應','我和合夥的人'),to('妻財','生意與錢財')]:[to('妻財','生意與錢財')];
      case 'study':return /論文|作文|報告|作業|成績|分數|文憑|畢業|學分|檢定/.test(q)&&!/錄取|考上|上榜|名次/.test(q)?[to('父母','文章與成績'),to('官鬼','及格與名次')]:[to('官鬼','名次與錄取'),to('父母','考卷與成績')];
      case 'career':if(FEUD.test(q)&&!/升遷|升職|離職|辭職|跳槽|換工作|錄取|面試|裁員|資遣/.test(q))return [to('世應','我和對方')];return f.workRelation&&!f.career?null:[to('官鬼','工作與職位')];
      // 《易冒》「賣地同脫貨」，《增刪卜易》「凡占金銀買賣都以妻財為用神」：賣房看賣得的錢，買房、租住才以父母爻看屋。
      case 'housing':if(/(?:賣|脫手|出售|售出|成交|出脫)/.test(q)&&!/買/.test(q))return [to('妻財','賣得的錢與買方出的價'),to('父母','要賣的房子')];
        return /搬(?!家公司)|租約|住/.test(q)&&!/買|賣|租(?:得|不)|簽|貸/.test(q)||/房|屋|宅|套房|公寓|大樓|店面|地/.test(q)?[to('父母','房屋與居所')]:null;
      case 'abroad':return /簽證|申請|核准|護照|文件/.test(q)?[to('父母','證件與申請')]:[to('世','出門的人')];
      case 'health':return kin?[to(kin.relative,kin.word+'（身體不適的人）')]:[to('世','本人的身體')];
      case 'family':return /第?[一二三四兩]胎|生(?:不生|小孩|孩子|一個|老二|老三)|要不要生|再生/.test(q)?[to('子孫','要不要多一個孩子')]:kin?[to(kin.relative,kin.word)]:null;
      // 「口紅印在衣服上」：衣服只是線索，問的是兩個人之間
      case 'love':return frames.length&&/^(?:父母|子孫)$/.test(frames[0].relative)?[to('世應','我和對方')]:null;
      // 「錢包掉了兩次，是不是要安太歲」：錢包是背景，看的是本人
      case 'spirit':return f.farewell||/祖先|祖靈|神明|公媽/.test(q)?null:[to('世','本人的狀態')];
      case 'legal':return [to('世應','我方與對方'),to('官鬼','官司本身')];
      default:return null;
    }
  }
  function focusFor(question, selected) {
    var allowed=['auto','世','應','世應','妻財','官鬼','父母','兄弟','子孫'];
    if (selected && allowed.indexOf(selected)<0) throw new Error('用神設定無效');
    if (selected && selected!=='auto') return {mode:'manual',status:'resolved',primary:selected,candidates:[selected],targets:[structuredTarget(selected,'提問者指定','primary','manual')],intent:{status:'manual',frames:[]},note:'提問者手動指定取用方向；引擎保留此設定，不以自動分類覆蓋。'};
    var parsed=resolveQuestionIntent(question),frames=parsed.frames,canonical=canonicalTargets(question);
    canonical.forEach(function(x){if(!frames.some(function(f){return f.relative===x.relative;}))frames.push({id:'classical-target-'+x.relative,domain:'classical-role',relative:x.relative,role:x.role,score:null,evidence:[x]});});
    parsed.classicalTargets=canonical;parsed.classicalSource=TARGET_SOURCE;
    if(canonical.some(function(x){return x.variant;})){frames=frames.filter(function(f){return f.relative!=='兄弟';});parsed.frames=frames;}
    if(canonical.some(function(x){return x.ambiguous;}))parsed.ambiguity='原章列法不同；依問事身份分支，不能強制唯一';
    if(!frames.length)return {mode:'unresolved',status:'unresolved',primary:null,candidates:[],targets:[],intent:parsed,note:'原問句未能可靠映射到傳統用神；引擎停止自動猜測，不以世應作萬用備援。'};
    var lead=leadTarget(question,frames);
    var targets=lead?lead.map(function(f){return structuredTarget(f.relative,f.role,'primary',f.id);}).concat(frames.filter(function(f){return !lead.some(function(x){return x.relative===f.relative;});}).map(function(f){return structuredTarget(f.relative,f.role,'context',f.id);})):frames.map(function(f){return structuredTarget(f.relative,f.role,'primary',f.id);}),candidates=[];
    if(lead){parsed.lead=lead.map(function(f){return f.relative;});frames=lead.concat(frames.filter(function(f){return !lead.some(function(x){return x.relative===f.relative;});}));}
    frames.forEach(function(f){if(candidates.indexOf(f.relative)<0)candidates.push(f.relative);});
    if(frames.some(function(f){return f.domain==='career';}))targets.push(structuredTarget('世',/請假|休假|出勤|調班|加班|輪班/.test(question)?'本人承受與出勤取捨':'他自己站不站得住','context','self-capacity'));
    if(frames.some(function(f){return f.domain==='wealth';}))targets.push(structuredTarget('世','問卜者承接','context','self-receipt'));
    if(/健康|身體|開刀|就醫|用藥|停藥|病情|生病|疾病|症狀|手術|治療|康復|痊癒|住院|疼痛|不舒服/.test(parsed.question))targets.push(structuredTarget('官鬼','病勢參照，不能作診斷','context','illness-factor'));
    var intimate=parsed.facets&&parsed.facets.intimacy,coverageNote=intimate&&intimate.present?
      (intimate.additionalParticipantMentioned?'本題含明示性行為及額外參與者；一般雙方互動已映射為世應，但額外參與者尚未有角色對應，不能據此視為其同意或事件已完整解析。':'本題含明示性情境；一般雙方互動已映射為世應，但這不等同性意願、同意或事件發生已完整解析。'):null;
    return {mode:'resolved',status:(lead?lead:frames).length>1?'multiple':'resolved',primary:frames[0].relative,candidates:candidates,targets:targets,intent:parsed,
      note:coverageNote||('引擎先解析事件，再依事件映射用神；'+((lead||frames).length>1?'本題含多個可分辨事項，分列處理。':'雙方互動已解析；其他未映射的結果層仍須按原問句核對。'))};
  }
  // Zeng Shan Bu Yi rule profile. Conditions are retained; no additive fortune score.
  var RULE_SOURCE='https://zh.wikisource.org/zh-hant/增刪卜易';
  var PALACE_RELATIVES=['父母','兄弟','子孫','妻財','官鬼'];
  var LIFE_START={木:11,火:2,土:8,金:5,水:8}; // 土隨水；不混用八字陰干逆行。
  var LIFE_NAMES=['長生','沐浴','冠帶','臨官','帝旺','衰','病','死','墓','絕','胎','養'];
  function lifeStage(element,branch){return LIFE_NAMES[mod(ZHI.indexOf(branch)-LIFE_START[element],12)];}
  function assessLine(line,date,lines){
    var s=line.states,monthStrong=['比和','生'].includes(s.monthRelation)&&!s.monthBroken;
    var helpers=lines.filter(function(x){return x.position!==line.position&&x.moving&&!x.states.monthBroken&&(!x.states.void||x.states.daySame||x.states.dayClash)&&(!x.transition||x.transition.returnRelation!=='克')&&relation(x.element,line.element)==='生';}).map(function(x){return x.position;});
    // 《日辰章》：「爻之衰弱，能生扶合拱，如時雨以滋苗」；《月將章》同例。同類的日辰是拱扶，靜爻逢日月來合是合起，都算有撐。
    var dayHelps=s.daySame||s.dayRelation==='生'||s.dayRelation==='比和'&&!s.dayClash||!line.moving&&s.dayCombine;
    var supported=monthStrong||!!s.monthCombine||dayHelps||helpers.length>0;
    var opposed=s.monthBroken||s.monthRelation==='克'||s.dayRelation==='克';
    var state=supported?(opposed?'supported-with-pressure':'supported'):'unsupported';
    var dayEffect='none';
    if(s.dayClash){
      if(line.moving)dayEffect=supported?'moving-not-dispersed':'moving-clash-unresolved';
      else dayEffect=monthStrong?'hidden-movement':helpers.length?'clash-with-support':'day-break';
    }
    var obstacles=[];
    if(s.void&&!s.daySame&&(!s.dayClash||!supported))obstacles.push(s.dayClash?'衰空逢沖，未作沖實':'旬空待填沖');
    if(s.monthBroken&&!s.daySame&&!s.dayCombine)obstacles.push('月破待值合或出月');
    if(line.moving&&s.dayCombine)obstacles.push('動爻日合，合絆待沖');
    if(line.transition&&line.transition.returnRelation==='克')obstacles.push('回頭克');
    var stages={day:lifeStage(line.element,date.day[1]),changed:line.moving?lifeStage(line.element,line.changed.branch):null};
    var tombs=[];
    if(stages.day==='墓')tombs.push({kind:'日墓',branch:date.day[1]});
    if(stages.changed==='墓')tombs.push({kind:'化墓',branch:line.changed.branch});
    lines.filter(function(x){return x.moving&&x.position!==line.position&&lifeStage(line.element,x.branch)==='墓';}).forEach(function(x){tombs.push({kind:'動墓',branch:x.branch,position:x.position});});
    if(tombs.length&&!supported)obstacles.push('休囚入墓候選，待沖墓及生扶');
    return {position:line.position,season:{label:{比和:'旺',生:'相',受生:'休',受克:'囚',克:'死'}[s.monthRelation],relation:s.monthRelation,direction:relationDirection('月令',s.monthRelation)},
      monthInfluence:relationDirection('月令',s.monthRelation),dayInfluence:relationDirection('日辰',s.dayRelation),
      strength:state,supportingMovingPositions:helpers,dayEffect:dayEffect,
      availability:obstacles.length?'conditional':dayEffect==='day-break'?'impaired':'available',obstacles:obstacles,
      lifeStages:stages,tombs:tombs,tombStatus:tombs.length?(supported?'旺有生扶，不逕作入墓':'休囚墓候選，待沖墓及生扶'):'無墓支',
      voidStatus:s.void?(s.daySame?'填實':s.dayClash?(supported?'旺空逢沖':'衰空逢沖，未作沖實'):'旬空，待出旬或填沖'):'非空',
      policy:'日沖先分動靜與生扶；月日矛盾保留。墓絕為條件，不把長生表直接當吉凶。',source:RULE_SOURCE};
  }
  function questionTargets(question,focus){
    var q=normalizeQuestion(question),targets=Array.isArray(focus.targets)&&focus.targets.length?copy(focus.targets):(focus.candidates||[]).map(function(x){return structuredTarget(x,'事情用神','primary','legacy');});
    if(focus.mode!=='manual'){
      [['父母',/爸爸|媽媽|父親|母親|父母|爸媽/],['子孫',/兒子|女兒|(?<![男女])孩子|小孩|子女/],['兄弟',/哥哥|弟弟|姐姐|姊姊|妹妹|兄弟|姊妹|姐妹/]].forEach(function(pair){
        if(pair[1].test(q)&&!targets.some(function(t){return t.relative===pair[0]&&t.priority==='primary';}))targets.push(structuredTarget(pair[0],'明示親屬','context','explicit-kin'));
      });
    }
    return targets.filter(function(x,i,a){return a.findIndex(function(y){return y.role===x.role&&y.relative===x.relative&&y.priority===x.priority;})===i;});
  }
  function targetMatchesLine(target,line){
    if(target.selector==='role')return line.role===target.value;
    if(target.selector==='roles')return !!line.role;
    return line.relative===target.relative;
  }
  function hiddenCondition(hidden,flying,lines,date,assessments){
    var s=hidden.states,f=flying.states,help=[],cautions=[],gates=[];
    if(s.monthSame||s.daySame)help.push('伏神值月日');
    else if(s.monthRelation==='比和'||s.dayRelation==='比和')help.push('伏神得月日同氣');
    if(s.monthRelation==='生')help.push('伏神得月令生');
    if(s.dayRelation==='生')help.push('伏神得日辰生');
    if(relation(flying.element,hidden.element)==='生')help.push('飛神生伏神');
    var movingHelp=lines.filter(function(l){var a=assessments&&assessments[l.position-1];return l.moving&&relation(l.element,hidden.element)==='生'&&(!a||a.availability==='available')&&(!l.transition||l.transition.returnRelation!=='克');}).map(function(l){return l.position;});
    if(movingHelp.length)help.push('有效動爻生伏神：'+movingHelp.join('、')+'爻');
    if(f.void||f.monthBroken)help.push('飛神空或月破，制伏力減弱候選');
    if(s.monthBroken||s.void)cautions.push(s.monthBroken?'伏神月破':'伏神旬空');
    if(s.monthRelation==='克'||s.dayRelation==='克'||s.dayClash)cautions.push('伏神遇月日克沖候選');
    var flightRelation=relation(flying.element,hidden.element),fa=assessments&&assessments[flying.position-1];
    if(flightRelation==='克'){
      var flyingImpaired=!!(f.void||f.monthBroken||(fa&&fa.availability==='impaired'));
      cautions.push('飛神克伏神'+(flyingImpaired?'，飛神自身受損，制伏力待辨':'，出伏門檻尚在'));
      gates.push({type:'flying-controls-hidden',status:flyingImpaired?'conditional':'blocking',position:flying.position,branch:flying.branch,release:'須見飛神受制／失勢，或伏神得勢而能出伏，才可視為門檻解除'});
    }
    var movingAttacks=lines.filter(function(l){var a=assessments&&assessments[l.position-1];return l.position!==flying.position&&l.moving&&(branchLinks(l.branch,flying.branch).clash||relation(l.element,flying.element)==='克')&&(!a||a.availability==='available')&&(!l.transition||l.transition.returnRelation!=='克');}).map(function(l){return l.position;});
    if(movingAttacks.length)help.push('有效動爻沖克飛神：'+movingAttacks.join('、')+'爻');
    if(['墓','絕'].includes(lifeStage(hidden.element,date.day[1]))||['墓','絕'].includes(lifeStage(hidden.element,date.monthBranch))||['墓','絕'].includes(lifeStage(hidden.element,flying.branch)))cautions.push('伏神墓絕條件候選');
    var hardGate=gates.some(function(g){return g.status==='blocking';}),status=hardGate?(help.length?'blocked-with-support':'blocked'):help.length&&cautions.length?'mixed':help.length?'supported-conditional':cautions.length?'restrained-conditional':'unresolved';
    return {support:help,cautions:cautions,gates:gates,status:status,manifestation:'hidden',source:RULE_SOURCE,
      policy:'先判伏神能否出伏，再看一般生扶；飛神克伏神若門檻未解除，不以單一月日生扶直接改寫為已得用。'};
  }
  function parseWindow(question,date,explicit){
    if(!date.instant||!Number.isFinite(Date.parse(date.instant)))return {status:'missing-cast-instant',dates:[]};
    var wall=localTimeAt(Date.parse(date.instant),date.timezoneOffset==null?8:date.timezoneOffset),today=Date.UTC(wall.year,wall.month-1,wall.day),end=null,start=today,why='';
    function civil(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new Error('應期範圍請使用 YYYY-MM-DD');var ms=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==s)throw new Error('應期日期無效');return ms;}
    var calendarCore=root.BaziCalendarCore||(typeof module!=='undefined'&&module.exports?require('./bazi-calendar-core.js').BaziCalendarCore:null);
    var stated=explicit?null:calendarCore?.questionDateRange(question,wall.year);
    var relative=explicit||stated?null:calendarCore?.relativeQuestionRange?.(question,new Date(today).toISOString().slice(0,10));
    if(explicit){start=explicit.start?civil(explicit.start):today;end=civil(explicit.end);why='明示日期範圍';}
    else if(stated){start=civil(stated.startDate);end=civil(stated.endDate);why='原題明示的日期範圍';}
    else if(relative){start=civil(relative.startDate);end=civil(relative.endDate);why='按起卦地日期換算「'+relative.term+'」';}
    else{var q=String(question||''),m=q.match(/(?:未來|接下來|今起|這)\s*(\d{1,3})[天日]/);if(m&&Number(m[1])>0){end=today+(Number(m[1])-1)*86400000;why=m[0];}
      else if((m=q.match(/(?:未來|接下來|這)\s*([一二兩三四1-4])(?:個)?(?:週|星期)/))){var weeks={'一':1,'二':2,'兩':2,'三':3,'四':4}[m[1]]||Number(m[1]);end=today+(weeks*7-1)*86400000;why=m[0];}
      else if(/下個月|下月/.test(q)){start=Date.UTC(wall.year,wall.month,1);end=Date.UTC(wall.year,wall.month+1,0);why='下個民用月';}
      else if(/月底|這個月|本月/.test(q)){end=Date.UTC(wall.year,wall.month,0);why='本月截至月底';}
      else if((m=q.match(/(\d{4}-\d{2}-\d{2})\s*(?:之前|以前|前|為止|截止)/))){end=civil(m[1]);why=m[0];}}
    if(end===null)return {status:'unspecified',dates:[],note:'未給期限，不自造精確應期。'};
    if(relative&&(end-start)/86400000>365)return {status:'unspecified',dates:[],note:'原題期限超出單次逐日查核範圍，保留原題，不以較短範圍代替。'};
    if(start<today||end<start||(end-start)/86400000>365)throw new Error('應期範圍須自起卦當日起，且不超過 366 日');
    return {status:'bounded',start:new Date(start).toISOString().slice(0,10),end:new Date(end).toISOString().slice(0,10),basis:why,startMs:start,endMs:end};
  }
  function calendarSegments(dateLabel,date){
    var d=new Date(dateLabel+'T00:00:00Z'),offset=date.timezoneOffset==null?8:date.timezoneOffset;
    var start=+d-offset*3600000-(date.dayBoundaryMode==='ZI_HOUR_23'?3600000:0),end=start+86400000;
    if(date.instant)start=Math.max(start,Date.parse(date.instant));
    if(end<=start)return [];
    var noon=calendar({year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),hour:12,minute:0,timezoneOffset:offset,dayBoundaryMode:date.dayBoundaryMode||'MIDNIGHT_00'});
    var cuts=[start,end];
    [noon.previousJie,noon.nextJie].forEach(function(t){var n=t&&Number(t.instant);if(!Number.isFinite(n)&&t)n=Date.parse(t.instant||t.utc||t.iso||'');if(n>start&&n<end)cuts.push(n);});
    // Lunar's jieqi table exposes all instants, independent of the term wrapper schema.
    var mid=localTimeAt((start+end)/2,8),l=root.Solar.fromYmdHms(mid.year,mid.month,mid.day,mid.hour,mid.minute,mid.second).getLunar(),table=l.getJieQiTable(),names=['立春','惊蛰','清明','立夏','芒种','小暑','立秋','白露','寒露','立冬','大雪','小寒'],alias={LI_CHUN:'立春',JING_ZHE:'惊蛰',DA_XUE:'大雪',XIAO_HAN:'小寒'};
    Object.keys(table).forEach(function(k){if(names.indexOf(alias[k]||k)<0)return;var t=table[k],n=Date.UTC(t.getYear(),t.getMonth()-1,t.getDay(),t.getHour(),t.getMinute(),t.getSecond())-8*3600000;if(n>start&&n<end)cuts.push(n);});
    cuts=Array.from(new Set(cuts)).sort(function(a,b){return a-b;});
    return cuts.slice(0,-1).map(function(a,i){var b=cuts[i+1],w=localTimeAt((a+b)/2,offset),cal=calendar(Object.assign({},w,{timezoneOffset:offset,dayBoundaryMode:date.dayBoundaryMode||'MIDNIGHT_00'}));return {start:new Date(a).toISOString(),endExclusive:new Date(b).toISOString(),year:cal.year,month:cal.month,monthBranch:cal.monthBranch,day:cal.day,voidBranches:cal.voidBranches};});
  }
  function interpretation(result,input){
    var lines=result.lines,date=result.calendar,assessments=lines.map(function(l){return assessLine(l,date,lines);});
    var targets=questionTargets(result.question,result.focus).map(function(t){
      var found=lines.filter(function(l){return targetMatchesLine(t,l);}).map(function(l){return {position:l.position,branch:l.branch,element:l.element,role:l.role,hidden:false,assessment:assessments[l.position-1]};});
      var hiddenOnly=!found.length&&t.selector==='relative';
      if(hiddenOnly)lines.forEach(function(l){if(l.hidden&&l.hidden.relative===t.relative)found.push({position:l.position,branch:l.hidden.branch,element:l.hidden.element,hidden:true,flightRelation:l.hidden.flightRelation,states:l.hidden.states,flightAssessment:hiddenCondition(l.hidden,l,lines,date,assessments)});});
      var calendarAlternatives=hiddenOnly?[{source:'月建',branch:date.monthBranch},{source:'日辰',branch:date.day[1]}].filter(function(x){return relative(result.original.palace.element,ELEMENT[ZHI.indexOf(x.branch)])===t.relative;}):[];
      return {role:t.role,relative:t.relative,selector:t.selector,value:t.value,priority:t.priority,intent:t.intent,status:hiddenOnly?(found.length?'hidden-only':'absent'):found.length===1?'unique':found.length?'multiple':'absent',candidates:found,
        calendarAlternatives:calendarAlternatives,selection:hiddenOnly?null:found.length===1?found[0].position:null,
        policy:'明現與伏神分開；伏神保留飛伏出伏條件。人物／世應與事情用神分層，不以世應替代事情六親。'};
    });
    var influences=targets.map(function(t){return {relative:t.relative,role:t.role,priority:t.priority,candidates:t.candidates.map(function(u){return {position:u.position,hidden:u.hidden,branch:u.branch,target:u.hidden?{function:t.priority==='primary'?'用神':t.role,relative:t.relative,position:u.position,branch:u.branch,element:u.element,hidden:true,flightRelation:u.flightRelation,flightAssessment:u.flightAssessment}:null,
      network:lines.map(function(l){var rel=relation(l.element,u.element),chou=CONTROLS[l.element]===Object.keys(GENERATES).find(function(e){return GENERATES[e]===u.element;});return {position:l.position,relative:l.relative,
        function:l.position===u.position&&!u.hidden?(t.priority==='primary'?'用神':t.role):rel==='生'?'元神':rel==='克'?'忌神':chou?'仇神':rel==='比和'?'同氣':'其他',
        movement:l.moving?'明動':assessments[l.position-1].dayEffect==='hidden-movement'?'暗動':'靜',availability:assessments[l.position-1].availability,
        transition:l.transition,obstacles:assessments[l.position-1].obstacles};})};})};});
    var combinations=[['申','子','辰','水'],['巳','酉','丑','金'],['寅','午','戌','火'],['亥','卯','未','木']].map(function(g){
      var members=lines.filter(function(l){return g.slice(0,3).includes(l.branch);}),missing=g.slice(0,3).filter(function(b){return !members.some(function(l){return l.branch===b;});}),active=members.filter(function(l){return l.moving||assessments[l.position-1].dayEffect==='hidden-movement';});
      var conditions=members.flatMap(function(l){return assessments[l.position-1].obstacles.map(function(s){return l.label+' '+s;});});
      return {name:g.slice(0,3).join('')+'三合'+g[3],element:g[3],positions:members.map(function(l){return l.position;}),missing:missing,
        status:missing.length?'incomplete':active.length===0?'static-background':conditions.length?'conditional-structure':'structure-present',
        activePositions:active.map(function(l){return l.position;}),conditions:conditions,
        policy:'依《增刪卜易》三合章：本卦三支俱全且至少一爻明動或暗動，列為動局候選；一支旬空或月破則保留待填／出月條件。三支皆靜只作靜態背景；缺支不借無關變爻拼局；不直接宣告化氣。'};
    }).filter(function(g){return g.positions.length>=2;});
    // Original/changed combinations are restricted to the two moving end rows
    // of an inner or outer trigram, not arbitrary static transformed rows.
    [0,3].forEach(function(start){var ends=[lines[start],lines[start+2]];if(!ends.every(function(l){return l.moving;}))return;
      [['申','子','辰','水'],['巳','酉','丑','金'],['寅','午','戌','火'],['亥','卯','未','木']].forEach(function(g){
        if(!ends.every(function(l){return g.slice(0,3).includes(l.branch);}))return;
        var branches=ends.map(function(l){return l.branch;}),missing=g.slice(0,3).filter(function(b){return !branches.includes(b);});
        if(missing.length!==1||!ends.some(function(l){return l.changed.branch===missing[0];}))return;
        combinations.push({name:g.slice(0,3).join('')+'三合'+g[3],element:g[3],positions:ends.map(function(l){return l.position;}),changedPositions:ends.filter(function(l){return l.changed.branch===missing[0];}).map(function(l){return l.position;}),status:'transformed-structure',conditions:ends.flatMap(function(l){return assessments[l.position-1].obstacles;}),policy:'增刪內初三／外四六爻動化出第三支的指定支線；成象不直接等於成化。'});
      });
    });
    var transformed=[];
    [0,3].forEach(function(start){var a=lines.slice(start,start+3),changed=a.some(function(l){return l.moving;});if(!changed)return;
      if(a.every(function(l){return branchLinks(l.branch,l.changed.branch).same;}))transformed.push({name:(start?'外卦':'內卦')+'伏吟',positions:a.map(function(l){return l.position;}),kind:'repeated-branches'});
      if(a.every(function(l){return branchLinks(l.branch,l.changed.branch).clash;}))transformed.push({name:(start?'外卦':'內卦')+'反吟',positions:a.map(function(l){return l.position;}),kind:'opposed-branches'});
    });
    var window=parseWindow(result.question,date,input.timeWindow),timing={window:window,status:window.status,candidates:[],inspectedDays:[],policy:'實際所選日界、交節瞬間分段。原課月破與未來月破分開，條件觸發日不等於事件發生。'};
    if(window.status==='bounded'){
      // 同一對旬空支每六十日重現。只標記離開起卦當旬的那一天，
      // 即使所問範圍從數月後才開始，也不可把後來的交旬稱為首次。
      var cast=localTimeAt(Date.parse(date.instant),date.timezoneOffset==null?8:date.timezoneOffset);
      var castLabel=Date.UTC(cast.year,cast.month-1,cast.day)+(date.dayBoundaryMode==='ZI_HOUR_23'&&cast.hour>=23?86400000:0);
      var firstExit=castLabel+(10-GAN.indexOf(date.day[0]))*86400000;
      for(var ms=window.startMs;ms<=window.endMs;ms+=86400000){
        var label=new Date(ms).toISOString().slice(0,10),segments=calendarSegments(label,date),all=[];
        segments.forEach(function(cal){var w=localTimeAt(Date.parse(cal.start)-1000,date.timezoneOffset==null?8:date.timezoneOffset),previous=calendar(Object.assign({},w,{timezoneOffset:date.timezoneOffset,dayBoundaryMode:date.dayBoundaryMode})),triggers=[];
          targets.forEach(function(t){t.candidates.forEach(function(u){var l=u.hidden?lines[u.position-1].hidden:lines[u.position-1],links=branchLinks(u.branch,cal.day[1]),state=l.states,why=[],future=states(l,cal);
            if(state.void&&ms===firstExit&&!cal.voidBranches.includes(u.branch)&&previous.voidBranches.includes(u.branch))why.push('首次出原旬候選');
            if(state.monthBroken){if(links.same)why.push('原課月破逢值');if(links.combine)why.push('原課月破逢合');if(cal.monthBranch!==date.monthBranch&&previous.monthBranch===date.monthBranch)why.push('首次進入新節令月');}
            if(l.moving){if(links.same)why.push('動爻逢值');if(links.combine)why.push('動爻逢合');if(l.changed&&cal.day[1]===l.changed.branch)why.push('變支逢值');}
            else {if(links.same)why.push('靜爻逢值');if(links.clash)why.push('靜爻逢沖');}
            if(!u.hidden){var assessment=assessments[u.position-1];assessment.tombs.forEach(function(tomb){if(branchLinks(tomb.branch,cal.day[1]).clash)why.push('沖'+tomb.kind+'候選');});if(l.moving&&state.dayCombine&&branchLinks(date.day[1],cal.day[1]).clash)why.push('沖開起卦日合候選');}
            if(why.length)triggers.push({relative:t.relative,position:u.position,hidden:u.hidden,reasons:why,futureStates:future,originalStates:state,conditions:u.hidden?['伏神待出伏'].concat(u.flightAssessment?u.flightAssessment.cautions:[]):assessments[u.position-1].obstacles});
          });});
          if(triggers.length)all.push(Object.assign({},cal,{triggers:triggers}));
        });
        timing.inspectedDays.push({date:label,segments:segments});
        if(all.length)timing.candidates.push({date:label,day:segments[0].day,month:segments[0].month,segments:all,triggers:all.flatMap(function(s){return s.triggers.map(function(t){return Object.assign({},t,{start:s.start,endExclusive:s.endExclusive,month:s.month});});})});
      }
    }
    return {version:'1.0.0',school:'增刪卜易・條件規則',source:RULE_SOURCE,targets:targets,lines:assessments,influences:influences,
      combinations:combinations,transformations:transformed,independentChanges:{soleMoving:result.movingPositions.length===1?result.movingPositions[0]:null,soleStill:result.movingPositions.length===5?lines.find(function(l){return !l.moving;}).position:null},timing:timing,
      decisionPolicy:'結構及作用資料供整體判讀；先取事情／角色，再看元忌作用與解除條件。不把規則命中數當成成功機率。'};
  }
  /* 2026-12-23 成敗傾向與應期候選。
   * 每一項都是《增刪卜易》明文通則；分量用該書附有應驗結果的 142 個卦例校準，並以逐例留出驗證。
   * 驗證結果與限制見 docs/classics-benchmark.md。這是「合乎書例的程度」，不是現實事件的準確率。 */
  var VERDICT_WEIGHTS={month:.3,day:.65,yuan:.1,ji:.65,backGen:1.1,backKe:1.2,adv:1.1,ret:1.15,voidWeak:.6,dayBreak:.85,onShi:1.05,genShi:.9,calU:.3,calHelp:1.6,foe:1.05,toGui:1.15,weakShi:.75,hidden:.5,move:.3,guiHurt:.55,sixBad:.6,sixTurn:.4,ziShi:1,guiKe:.7};
  var TIMING_WEIGHTS={'靜爻逢值':1.3,'合住逢沖':1.25,'旬空出空逢值':1.15,'化空填實':1.1,'動爻逢值':1.1,'沖去回頭克':1,'變爻逢值':.95,'獨發之爻逢值':.9,'動爻逢合':.9,'合住忌神':.8,'旬空逢沖':.75,'沖開墓庫':.7,'月破逢合':.65,'沖去忌神':.65,'月破逢值':.55,'原神填實':.5,'獨發之爻逢合':.45,'用神長生':.4,'靜爻逢沖':.35,'原神逢值':.25};
  var TOMB_OF={木:'未',火:'戌',金:'丑',水:'辰',土:'辰'},BIRTH_OF={木:'亥',火:'寅',金:'巳',水:'申',土:'申'};
  function zhiEl(b){return ELEMENT[ZHI.indexOf(b)];}
  function zhiClash(b){return ZHI[(ZHI.indexOf(b)+6)%12];}
  function zhiJoin(b){return ZHI[(13-ZHI.indexOf(b))%12];}
  function verdict(chart,relativeName){
    var L=chart.lines,A=chart.interpretation.lines,mo=chart.calendar.monthBranch,day=chart.calendar.day[1],vo=chart.calendar.voidBranches,shi=L.find(function(l){return l.role==='世';}),own=chart.original.palace.element,rel=relativeName;
    if(!shi||!(rel==='世'||PALACE_RELATIVES.indexOf(rel)>=0))return null;
    function help(src,b){var x=zhiEl(src),e=zhiEl(b);return src===b?2:x===e||GENERATES[x]===e?1:CONTROLS[x]===e?-1:0;}
    function stir(l){return A[l.position-1].dayEffect==='hidden-movement';}
    function active(l){return l.moving||stir(l);}
    function broken(b){return zhiClash(b)===mo;}
    function base(b){return help(mo,b)+help(day,b)-(broken(b)?2:0);}
    function effect(l){var b=l.branch;if(l.moving&&l.transition.returnRelation==='克')return .25;if((broken(b)||vo.indexOf(b)>=0)&&base(b)<=0)return .5;if(l.moving&&l.transition.retreat&&base(b)<=0)return .5;return 1;}
    function power(line,b){var e=zhiEl(b),y=0,j=0;L.forEach(function(x){if(x===line||!active(x))return;var xe=zhiEl(x.branch);if(GENERATES[xe]===e)y+=effect(x);else if(CONTROLS[xe]===e)j+=effect(x);});if(y>=.5&&j){y+=j*.5;j=0;}return [Math.min(y,2),Math.min(j,2)];}
    // 用神多現：先取動爻，再取持世、日月、暗動、空破。
    var u=shi,b=shi.branch,mode='line';
    if(rel!=='世'){
      var seen=L.filter(function(l){return l.relative===rel;}),rank=function(l){return (l.moving?8:0)+(l.role==='世'?5:0)+(l.branch===mo||l.branch===day?3:0)+(stir(l)?3:0)+(vo.indexOf(l.branch)>=0||broken(l.branch)?1:0)+base(l.branch)*.5;};
      if(seen.length){u=seen.sort(function(x,y){return rank(y)-rank(x);})[0];b=u.branch;}
      else{var born=L.find(function(l){return l.moving&&l.changed.relative===rel;}),hid=L.find(function(l){return l.hidden&&l.hidden.relative===rel;});
        if(born){u=born;b=born.changed.branch;mode='changed';}else if(hid){u=hid;b=hid.hidden.branch;mode='hidden';}else return null;}
    }
    var real=mode==='line',pw=power(u,b),t=real&&u.moving?u.transition:null,isVoid=vo.indexOf(b)>=0,se=zhiEl(shi.branch),ue=zhiEl(b),spw=power(shi,shi.branch);
    var shiState=base(shi.branch)+spw[0]-spw[1]-(shi.moving&&shi.transition.returnRelation==='克'?1.5:0);
    var child=L.filter(function(l){return l.relative==='子孫'&&active(l)&&effect(l)>=.5;}),ghost=L.filter(function(l){return l!==shi&&l.relative==='官鬼'&&active(l)&&effect(l)>=.5&&CONTROLS[zhiEl(l.branch)]===se;});
    var cal=rel==='世'?[]:[['月建',mo],['日辰',day]].filter(function(x){return relative(own,zhiEl(x[1]))===rel;}),reach=cal.filter(function(x){return GENERATES[zhiEl(x[1])]===se||zhiClash(x[1])===shi.branch||CONTROLS[zhiEl(x[1])]===se;});
    var name=rel==='世'?'世爻'+b:rel+b,m=help(mo,b),d=help(day,b),wealthMoves=L.some(function(l){return l.relative==='妻財'&&active(l);}),near=t&&(broken(u.changed.branch)||zhiClash(u.changed.branch)===day)?.5:1,items=[];
    function put(key,value,text){if(value)items.push({key:key,value:value,points:Math.round(value*VERDICT_WEIGHTS[key]*100)/100,text:text});}
    put('month',m-(broken(b)?1.5:0),broken(b)?name+'逢月破':m===2?name+'臨月建':m===1?'月建'+mo+'生扶'+name:'月建'+mo+'克'+name);
    put('day',d,d===2?name+'臨日辰':d===1?'日辰'+day+'生扶'+name:'日辰'+day+'克'+name);
    put('yuan',pw[0],pw[0]<=.5?'原神發動來生，但它自己受制，力道不大':'原神發動來生');put('ji',-pw[1],pw[1]<=.5?'忌神雖然發動來克，但它自己也受制，力道不大':'忌神發動來克');
    put('backGen',t&&t.returnRelation==='生'?1:0,'動而化回頭生');put('backKe',t&&t.returnRelation==='克'?-near:0,'動而化回頭克');
    put('adv',t&&t.advance?1:0,'化進神');put('ret',t&&t.retreat?-(base(b)>0?.3:1):0,'化退神');
    put('voidWeak',isVoid&&base(b)+pw[0]<=0?-1:0,name+'旬空又無生扶');put('dayBreak',real&&!u.moving&&zhiClash(b)===day&&base(b)<=0?-1:0,name+'衰而逢日沖，為日破');
    put('onShi',rel!=='世'&&real&&u===shi?1:0,'用神持世，事情就在他手邊');put('genShi',rel!=='世'&&u!==shi&&GENERATES[ue]===se?1:0,'用神生世，事情向著他來');
    put('calU',cal.length?1:0,cal.map(function(x){return x[0]+x[1];}).join('、')+'本身就是'+rel);put('calHelp',reach.length?1:0,reach.map(function(x){return x[0]+x[1]+rel;}).join('、')+'直接作用到世爻');
    put('foe',rel==='妻財'&&shi.relative==='兄弟'||rel==='官鬼'&&shi.relative==='子孫'?-1:0,shi.relative+'持世，正好克制用神');
    put('toGui',real&&u.moving&&u.changed.relative==='官鬼'&&(rel==='子孫'||rel==='世')||rel==='子孫'&&L.some(function(l){return l.moving&&l.relative==='官鬼'&&l.changed.relative==='子孫';})?-1:0,rel==='世'?'世爻化出官鬼':'子孫與官鬼互化');
    put('ziShi',rel==='世'&&(shi.relative==='子孫'||child.length)?1:0,shi.relative==='子孫'?'子孫持世，憂慮有解':'子孫發動，克去官鬼');put('guiKe',rel==='世'&&ghost.length?-1:0,'官鬼發動來克世');
    put('weakShi',rel!=='世'&&shiState<=-2?-1:0,'世爻太弱，來了也難承接');put('hidden',mode==='hidden'?-1:0,'用神伏藏，不在檯面上');put('move',real&&active(u)?1:0,u.moving?'用神發動，事情有動靜':'用神暗動');
    put('guiHurt',rel==='官鬼'&&child.length&&shi.relative!=='子孫'&&!wealthMoves?-1:0,'子孫發動傷官');// 《增刪卜易》婚姻章「六沖變六合者更吉，眼下不允，日後必成」、功名章「沖中逢合，見棄復收」：沖後逢合不當成壞處。
    put('sixBad',chart.structures.sixClash&&!chart.structures.changedSixCombine?-1:0,'本卦六沖，容易散或反覆');put('sixTurn',chart.structures.sixClash&&chart.structures.changedSixCombine?1:0,'六沖變六合，眼前談不攏，後來會慢慢合攏');
    var score=Math.round((items.reduce(function(n,x){return n+x.points;},0)-.2)*100)/100,size=Math.abs(score),level=size>=2?'明顯':size>=1.2?'略偏':'拉鋸',good=score>0;
    var order=items.slice().sort(function(x,y){return Math.abs(y.points)-Math.abs(x.points);});
    return {relative:rel,branch:b,position:u.position,mode:mode,score:score,level:level,direction:level==='拉鋸'?'open':good?'up':'down',
      support:order.filter(function(x){return x.points>0;}).map(function(x){return x.text;}),against:order.filter(function(x){return x.points<0;}).map(function(x){return x.text;}),
      timing:level!=='拉鋸'&&!good?[]:timingCandidates(chart,rel,u,b,mode,active),source:RULE_SOURCE};
  }
  // 應期：靜逢值沖、動逢值合、空待出空、破待實合、克待沖去。依書例排出最可能的三個支。
  function timingCandidates(chart,rel,line,branch,mode,active){
    var L=chart.lines,mo=chart.calendar.monthBranch,day=chart.calendar.day[1],vo=chart.calendar.voidBranches,u=line,b=branch,real=mode==='line',F={};
    if(real&&rel!=='世'){ // 取應期時，書例多捨不空而用旬空、捨不破而用月破。
      var many=L.filter(function(l){return l.relative===rel;}),rank=function(l){return (l.moving?8:0)+(vo.indexOf(l.branch)>=0||zhiClash(l.branch)===mo?4:0)+(l.role==='世'?3:0)+(l.branch===mo||l.branch===day?2:0)+(chart.interpretation.lines[l.position-1].dayEffect==='hidden-movement'?2:0);};
      u=many.sort(function(x,y){return rank(y)-rank(x);})[0];b=u.branch;
    }
    var e=zhiEl(b),cb=real&&u.moving?u.changed.branch:null;
    function add(z,key){if(!z)return;(F[z]=F[z]||[]).indexOf(key)<0&&F[z].push(key);}
    if(vo.indexOf(b)>=0){add(b,'旬空出空逢值');add(zhiClash(b),'旬空逢沖');}
    if(zhiClash(b)===mo){add(b,'月破逢值');add(zhiJoin(b),'月破逢合');}
    if(real&&u.moving){add(b,'動爻逢值');add(zhiJoin(b),'動爻逢合');add(cb,'變爻逢值');}else{add(b,'靜爻逢值');add(zhiClash(b),'靜爻逢沖');}
    if(cb&&CONTROLS[zhiEl(cb)]===e)add(zhiClash(cb),'沖去回頭克');
    if(cb&&vo.indexOf(cb)>=0)add(cb,'化空填實');
    if([day,mo,cb].indexOf(zhiJoin(b))>=0)add(zhiClash(b),'合住逢沖');
    L.forEach(function(l){if(l===u||!active(l))return;var x=zhiEl(l.branch);if(CONTROLS[x]===e){add(zhiClash(l.branch),'沖去忌神');add(zhiJoin(l.branch),'合住忌神');}if(GENERATES[x]===e){add(l.branch,'原神逢值');if(vo.indexOf(l.branch)>=0||zhiClash(l.branch)===mo)add(l.branch,'原神填實');}});
    if([day,mo,cb].indexOf(TOMB_OF[e])>=0)add(zhiClash(TOMB_OF[e]),'沖開墓庫');
    add(BIRTH_OF[e],'用神長生');
    var moving=L.filter(function(l){return l.moving;});if(moving.length===1){add(moving[0].branch,'獨發之爻逢值');add(zhiJoin(moving[0].branch),'獨發之爻逢合');}
    return Object.keys(F).map(function(z){var away=mod(ZHI.indexOf(z)-ZHI.indexOf(day),12)||12;return {branch:z,daysAway:away,reasons:F[z],weight:F[z].reduce(function(n,k){return n+TIMING_WEIGHTS[k];},0)-1.9*away/12};}).sort(function(x,y){return y.weight-x.weight;}).slice(0,3).map(function(x){return {branch:x.branch,daysAway:x.daysAway,reasons:x.reasons};});
  }
  /* 2026-12-26 專章取法：同一個用神，問欠款、問行人、問考試，看的地方不一樣。
   * 每一條都是《增刪卜易》該章的明文，條件由盤面直接核對，成立才回傳。text 是給解讀用的白話，rule 是章名與原文短句。 */
  function topicKind(question){
    var W=root.JYReadingWorkflow,p=W&&W.questionProfile&&W.questionProfile(question)||{},f=p.facets||{},t=p.topic||'',q=String(question||'');
    if(t==='legal'||f.legal)return 'legal';
    if(t==='missing')return 'traveler';
    if(/(?:何時|什麼時候|幾時|會不會|會|能)[^，,。？?]{0,6}(?:回來|回家|到家|回國)/.test(q)&&/爸|媽|他|她|兒子|女兒|弟|哥|姊|妹|老公|老婆|先生|太太/.test(q)&&!/復合|挽回|分手|前男友|前女友|前任/.test(q)&&t!=='money'&&t!=='love')return 'traveler';
    if(/借|欠|會頭|倒會|捲款|跑路/.test(q)&&(t==='money'||f.payment)&&/還|討|要得回|拿得回|收得回|追|欠[^，,。？?]{0,10}(?:薪|工資|錢|款)/.test(q))return 'debt';
    if(/(?:貸款|信貸|房貸|核貸)|(?:跟|向|找).{0,8}借|借得到|周轉/.test(q)&&(t==='money'||f.permission))return 'borrow';
    if(t==='study')return 'exam';
    if((t==='career'||t==='people')&&FEUD.test(q)&&!/升遷|升職|離職|辭職|跳槽|換工作|錄取|面試|裁員|資遣/.test(q))return /處不|合不來|冷戰|冷淡/.test(q)?'relation':'dispute';
    if(t==='career'&&!/想法|怎麼看我/.test(q))return 'post';
    if(t==='business')return 'shop';
    if(t==='money')return 'wealth';
    if(t==='housing')return /賣/.test(q)&&!/買/.test(q)?'sellhouse':'house';
    if(t==='abroad')return /簽證|申請|核准|護照/.test(q)?'':'journey';
    if(t==='love')return 'marriage';
    if(t==='people'&&/吵|爭|翻臉|鬧|對立|競爭|搶|針對|排擠|搞我/.test(q))return 'dispute';
    if(/比賽|競賽|球賽|決賽|對決|選上|當選|選舉/.test(q))return 'dispute';
    if(f.birth)return 'birth';
    // 家人的事要在問兩個人之間怎麼相處，才看世應；送安養、選學校這類替家人拿主意的事不套對方的心意。
    if(t==='people'||f.bond||t==='family'&&/關係|相處|處得|處不|合得來|合不來|和好|吵|冷戰|溝通|講不聽|聽我|理我|對我|跟我|和我|我跟|我和|想法|看我|怪我|原諒|諒解|體諒|感情|婆媳|頂嘴|叛逆/.test(q))return 'relation';
    return '';
  }
  function topicRules(chart,question,kind){
    kind=kind||topicKind(question);if(!kind)return {kind:'',rules:[]};
    var L=chart.lines,A=chart.interpretation.lines,S=chart.structures||{},shi=L.find(function(l){return l.role==='世';}),ying=L.find(function(l){return l.role==='應';}),out=[];
    if(!shi||!ying)return {kind:kind,rules:[]};
    var ctl=function(a,b){return CONTROLS[a.element]===b.element;},gen=function(a,b){return GENERATES[a.element]===b.element;},join=function(a,b){return zhiJoin(a.branch)===b.branch;};
    var asm=function(l){return A[l.position-1];},act=function(l){return l.moving||asm(l).dayEffect==='hidden-movement';},dead=function(l){return !!(l.states.void&&!l.states.daySame&&!l.states.dayClash||l.states.monthBroken&&!l.states.daySame);},weak=function(l){return asm(l).strength==='unsupported';},hurt=function(l){return l.moving&&l.transition&&l.transition.returnRelation==='克';};
    var has=function(r){return L.filter(function(l){return l.relative===r;});},moving=function(r){return L.filter(function(l){return l.relative===r&&act(l)&&!hurt(l);});},strong=function(r){return has(r).some(function(l){return !weak(l)&&!dead(l);})||[chart.calendar.monthBranch,chart.calendar.day[1]].some(function(b){return relative(chart.original.palace.element,zhiEl(b))===r;});};
    var good=function(l){return !weak(l)&&!dead(l);},add=function(tone,text,rule){out.push({tone:tone,text:text,rule:rule});};
    var toShi=function(r){return has(r).filter(function(l){return l!==shi&&(act(l)||good(l))&&(gen(l,shi)||join(l,shi));});},hitShi=function(r){return has(r).filter(function(l){return l!==shi&&act(l)&&!hurt(l)&&ctl(l,shi);});};
    var flip=S.sixClash&&S.changedSixCombine,loosen=S.sixCombine&&S.changedSixClash;
    if(kind==='debt'){
      if(shi.relative==='兄弟')add(-1,'他這一方坐在耗財的位置上，開口去要也不容易拿到','索債章：兄弟持世，索財不予');
      if(ying.relative==='兄弟')add(-1,'欠錢的那一方坐在耗財的位置，手邊緊，或不想拿出來','索債章：應臨兄者亦忌');
      if(ying.relative==='官鬼'&&ctl(ying,shi))add(-1,'逼急了對方會翻臉，要先把憑據留好','索債章：應鬼克身，防負義');
      if(ying.relative==='妻財'&&(gen(ying,shi)||join(ying,shi)))add(1,'欠錢的那一方有心還','索債章：應財生世，定懷忠');
      if(dead(ying))add(-1,'對方眼下拿不出來，或避著不談','借貸章：應空破，難遂我心');
    }
    if(kind==='borrow'){
      if(shi.relative==='兄弟')add(-1,'條件對他不利，開口也難','借貸章：世逢兄，何須開口');
      if(dead(ying))add(-1,'對方那一邊沒有著落','借貸章：應空破，難遂我心');
      if(has('妻財').length&&has('妻財').every(dead))add(-1,'錢的位置落空','借貸章：財若空破，休指望');
      if(moving('子孫').length&&strong('妻財')||moving('妻財').length&&strong('妻財'))add(1,'有源頭、有錢流動，可以開口','借貸章：子興財發，可相求');
      if(moving('兄弟').length&&!moving('官鬼').length)add(-1,'有耗財的力量在動','借貸章：兄弟切不可動');
    }
    if(kind==='wealth'||kind==='shop'){
      var bro=moving('兄弟').length,son=moving('子孫').length,cai=moving('妻財').length,gui=moving('官鬼').length;
      if(strong('妻財')&&strong('子孫')&&!bro)add(1,'錢和財源都有力','求財章：財旺福興，公私稱意');
      if(bro&&son)add(1,'原本會分掉錢的力量，反而轉去養財源','求財章：兄弟與子孫同動，有望');
      else if(bro&&gui)add(1,'有規矩或壓力管住花錢的那一邊，還求得到','求財章：兄與財動，官鬼亦動，堪求');
      else if(bro)add(-1,'有人或有事在分走這筆錢','求財章：兄弟發動，阻隔破耗');
      if(!has('妻財').length&&!has('子孫').length||has('妻財').concat(has('子孫')).length&&has('妻財').concat(has('子孫')).every(function(l){return dead(l)||weak(l);}))add(-1,'財和財源都沒有力，現在硬求只會白忙','求財章：財福俱無，守株待兔');
      if(kind==='shop'){
        if(gen(ying,shi)||join(ying,shi))add(1,'客人會來，也留得住','開店章：應爻生合世，生客成故舊');
        if(ctl(ying,shi))add(-1,'客人或合作的對象不好應付，容易吃虧','開店章：應爻克世，我被他瞞');
        if(loosen)add(-1,'開頭熱鬧，後面容易冷下來','開店章：六合變沖，久則蕭條');
        if(flip)add(1,'停過、冷過之後會再做起來','開店章：沖中變合，再重興');
      }
    }
    if(kind==='exam'){
      if(strong('父母')&&strong('官鬼'))add(1,'考卷和名次兩邊都有力','童試章：父旺官興');
      if(moving('子孫').length)add(-1,'心思被別的事分走，直接傷到名次','童試章：子孫動克官');
      if(moving('妻財').length)add(-1,'錢或雜事干擾到讀書和作答','童試章：財動克父');
      if(shi.relative==='子孫'||shi.relative==='妻財')add(-1,'他自己的心不全在考試上','童試章：子孫、財持世不宜');
      if(dead(shi))add(-1,'這一次的底子還不夠穩','童試章：世空破，再奮芸窗');
      if(L.some(function(l){return l.relative==='父母'&&l.moving&&l.transition.advance;}))add(1,'後段答得比前段好','童試章：父化進神，愈出愈奇');
      if(L.some(function(l){return l.relative==='父母'&&l.moving&&l.transition.retreat;}))add(-1,'前面順，後面容易後繼無力','童試章：父化退神，場中日短');
    }
    if(kind==='post'){
      // 問的是調動、外派，就照調動講，不能說成升遷被擋
      var shift=/調(?!薪|整|查|解|養|職等)|外派|派駐|輪調/.test(String(question||''))&&!/升/.test(String(question||''));
      if(shi.relative==='子孫'||moving('子孫').length)add(-1,shift?'剋這個位子的力量在動，過去不容易坐穩':'剋職位的力量在動，升遷、錄取這類事會被擋','升選章：子孫持世或動，難望升遷');
      if(shi.relative==='官鬼'&&good(shi))add(1,'位子就在他手上，站得住','升選章：旺官持世');
      if(toShi('官鬼').length)add(1,'位子朝著他來','升選章：官星生合世爻');
      if(has('官鬼').length&&has('官鬼').every(dead))add(-1,'這個位子現在落空','升選章：官位空破');
      if(dead(shi))add(-1,'他這邊還接不住，先守住手上的','謀差章：世陷空，不如守己');
      if(strong('官鬼')&&strong('妻財')&&!moving('子孫').length&&!moving('兄弟').length)add(1,'位子和待遇兩邊都有力','謀差章：財與官星皆旺');
    }
    if(kind==='traveler'){
      var it=/貓|狗|犬|毛孩|毛小孩|寵物|鸚鵡|鳥|兔|鼠|烏龜/.test(String(question||''))?'牠':'那個人';
      var rel=chart.interpretation.targets&&chart.interpretation.targets.filter(function(x){return x.priority==='primary';})[0],key=rel&&rel.relative,use=key==='應'?ying:L.filter(function(l){return l.relative===key;}).sort(function(a,b){return (b.moving?2:0)-(a.moving?2:0);})[0],hid=!use&&L.map(function(l){return l.hidden&&l.hidden.relative===key?l:null;}).filter(Boolean)[0];
      if(use){
        var ill=dead(use)||hurt(use)||weak(use)&&asm(use).tombs.length;
        add(ill?-1:1,ill?it+'在外面不太安穩，要盡快'+(it==='牠'?'找到':'聯絡上'):it+'在外面沒有大礙','行人章：用神有無墓絕空破受傷');
        if(use.moving&&use.changed.relative==='官鬼')add(-1,'外頭有事絆著'+it+'，要留意安全','行人章：動化鬼，在外有災');
        if(ctl(use,shi))add(1,it+'會往回走','行人章：用神克世，人必歸');else if(ctl(shi,use))add(-1,it+'眼下還沒有回頭的意思','行人章：世克用神，且無歸志');
        if(use.moving&&use.transition.retreat)add(1,it+'正往回走','行人章：用神化退而歸');
        if(use.moving&&use.transition.advance)add(-1,it+'還在往外走','行人章：動化進神不返');
        if(use.moving&&(use.states.dayCombine||zhiJoin(use.branch)===use.changed.branch))add(-1,it+(it==='牠'?'被人或地方留住了':'被事情或人留住了'),'行人章：動逢合，有事阻隔');
      }else if(hid)add(0,it+'一時藏著不露面，等'+hid.hidden.branch+'日前後才有動靜','行人章：伏藏，才出現之日');
      if(shi.states.void)add(1,'等的這一方落空，反而是'+(/貓|狗|犬|毛孩|寵物|鸚鵡|鳥|兔/.test(String(question||''))?'牠快回來':'人快到')+'的樣子','行人章：世爻空，行人即至');
    }
    if(kind==='legal'||kind==='dispute'){
      if(ctl(ying,shi)&&good(ying))add(-1,'對方站的位置比較有利','爭競章：應克世，他勝');else if(ctl(shi,ying)&&good(shi))add(1,'他這一邊站得比較穩','爭競章：世克應，我贏');
      if(dead(shi)||shi.moving&&shi.transition.retreat)add(-1,'他自己心裡先退了','爭競章：世空破、動化退，我心怯');
      if(shi.relative==='子孫'||moving('子孫').length)add(1,'事情有化開、鬧不大的餘地','防非避訟章：子孫持世或動，不成非');
      if(hitShi('官鬼').length)add(-1,kind==='legal'?'公門或規定那一邊會找上他':'上面或規定那一邊會壓下來','防非避訟章：鬼克世');
      // 同一章：子孫動能化開，官鬼坐在世爻則是非已經上身，兩條都成立就一起列，讓輕重看得見
      if(shi.relative==='官鬼'&&!dead(shi))add(-1,'是非已經沾到他身上，不處理會一直跟著','防非避訟章：鬼持世，定然成訟');
      if(has('官鬼').length&&has('官鬼').every(dead)&&shi.relative!=='官鬼')add(1,'對他不利的那股力量是空的，鬧不起來','防非避訟章：喜官居空破');
      if(L.some(function(l){return act(l)&&!hurt(l)&&l.relative==='官鬼'&&l.spirit==='朱雀';}))add(-1,'口舌免不了，話已經傳開','防非避訟章：鬼雀同興，口舌不免');
      else if(L.some(function(l){return l!==shi&&act(l)&&!hurt(l)&&/^(?:兄弟|官鬼)$/.test(l.relative)&&/^(?:朱雀|螣蛇)$/.test(l.spirit)&&ctl(l,shi);}))add(-1,'閒話是衝著他來的','野鶴序：螣蛇、朱雀臨兄鬼，動而克世，須防口舌');
      else if(L.some(function(l){return act(l)&&!hurt(l)&&l.relative==='兄弟'&&l.spirit==='朱雀';}))add(0,'真的有人在傳話，但還沒傷到他','六神章：朱雀主口舌');
      if(S.sixClash)add(1,'容易散掉，不會拖太久','爭競章：六沖必散');if(S.sixCombine)add(-1,'容易纏住、拖長','爭競章：六合必成');
      if(moving('官鬼').length&&moving('父母').length)add(1,'文件和公門兩邊都動，有理可以說','詞訟章：官父同興，公庭有理');
    }
    if(kind==='house'||kind==='sellhouse'){
      if(kind==='house'){
        if(moving('妻財').length)add(-1,'這一間會讓錢吃緊，可以多看別處','買宅章：財動克父，他方另求');
        if(shi.relative==='父母'&&good(shi)||toShi('父母').length)add(1,'房子跟他合得來，住得安穩','買宅章：父爻旺相，持世生世');
        if(hitShi('官鬼').length)add(-1,'住進去容易有煩心事','買宅章：鬼動傷身，不宜行');
        if(hitShi('父母').length)add(-1,'房子反過來壓著他','買宅章：父動克世，不宜行');
        if(dead(shi)||has('父母').length&&has('父母').every(dead))add(-1,'眼下時機還沒到','買宅章：世父空破，不宜行');
        if(S.sixCombine||flip)add(1,'談得成，也能長久','買宅章：爻逢六合，終見亨通');
      }else{
        if(strong('妻財'))add(1,'正是可以脫手的時候','賣貨章：財旺當時可脫');else add(-1,'價錢現在撐不起來，急著賣會吃虧','賣貨章：財衰須停');
        if(gen(ying,shi)||join(ying,shi))add(1,'買方有意思','開店章：應生合世');if(dead(ying))add(-1,'買方還沒有真正出現','借貸章：應空破');
      }
      if(S.sixClash&&!flip)add(-1,kind==='sellhouse'?'談到一半容易散，要盡快落訂':'住不久，或談到一半容易變卦','買宅章：六沖不久');
      if(shi.moving&&shi.transition.retreat)add(-1,'勉強做成了，之後也容易後悔','買宅章：世動化退，終須退悔');if(shi.moving&&shi.transition.advance)add(1,'做成之後會愈來愈穩','買宅章：世動化進，綿長');
    }
    if(kind==='journey'){
      if(good(shi))add(1,'他自己狀況穩，可以走','出行章：世爻旺相宜行');else if(dead(shi))add(-1,'還不是出門的時候','出行章：空亡宜止');
      if(ctl(shi,ying))add(1,'去的地方對他有利','出行章：世克應，所向通達');if(ctl(ying,shi))add(-1,'去的地方不好應付','出行章：應克世，不利');
      if(moving('官鬼').length)add(-1,'路上容易有事，行程要留餘裕','出行章：官鬼動，憂阻');
      if(shi.relative==='子孫'||moving('子孫').length)add(1,'有解難的力量跟著','出行章：化子孫更吉');
      if(shi.moving&&(shi.states.dayCombine||zhiJoin(shi.branch)===shi.changed.branch))add(-1,'會被事情絆住，走不開','出行章：動而逢合，阻滯');
      if(S.sixClash&&!good(shi))add(-1,'計畫容易臨時生變','出行章：六沖，去不成');
    }
    // 人和人之間：不問成敗，只看兩邊怎麼牽動（世應章、六合六沖章）。
    if(kind==='relation'){
      if(gen(ying,shi)||join(ying,shi))add(1,'對方願意往他這邊靠','世應章：應生世、合世');else if(ctl(ying,shi))add(-1,'對方那一邊給他的壓力比較大','世應章：應克世');
      else if(gen(shi,ying))add(0,'多半是他在遷就、在付出','世應章：世生應');else if(ctl(shi,ying))add(1,'主動權在他這一邊','世應章：世克應');else add(0,'兩個人力氣差不多，誰也壓不過誰','世應章：世應比和');
      if(dead(ying))add(-1,'對方的心不在這裡，或話還沒說真','世應章：應空破');if(dead(shi))add(-1,'他自己心裡也還沒拿定主意','世應章：世空破');else if(good(shi))add(1,'他自己站得穩','世爻旺相');
      if(flip)add(1,'鬧過之後還會再坐下來談','六合章：六沖變六合');else if(loosen)add(-1,'剛開始講得好，後面容易變','六合章：六合變六沖');else if(S.sixCombine)add(1,'還連得住，不容易斷','六合章：六合');else if(S.sixClash)add(-1,'碰在一起容易起衝突','六沖章：六沖主散');
      if(L.some(function(l){return l.position>Math.min(shi.position,ying.position)&&l.position<Math.max(shi.position,ying.position)&&act(l)&&!hurt(l)&&(ctl(l,shi)||ctl(l,ying));}))add(-1,'中間有人或有事隔著','間爻動而克世應，有阻隔');
    }
    // 求子、胎孕：只說緣分的氣勢，身體的事留給檢查。
    if(kind==='birth'){
      if(strong('子孫'))add(1,'孩子的緣分有力','胎孕章：福神旺相遇生扶');else if(has('子孫').length&&has('子孫').every(function(l){return dead(l)||weak(l);}))add(-1,'孩子的緣分現在力氣不足','胎孕章：子孫休囚逢破衰');
      if(!has('子孫').length)add(-1,'孩子的緣分還沒浮上來，要等','子孫不上卦，伏而待出');
      if(shi.relative==='子孫'||toShi('子孫').length)add(1,'孩子的緣分朝著他來','占子嗣驗例：子孫生世');
      if(moving('父母').length)add(-1,'壓力或勞累會干擾到這件事','子嗣有無章：父動克子');
      if(L.some(function(l){return l.relative==='子孫'&&l.moving&&(l.transition.advance||l.transition.returnRelation==='生');}))add(1,'愈往後愈有起色','子嗣有無章：子化進神、化回頭生');
      if(moving('兄弟').length&&!moving('父母').length)add(1,'背後有力量在推','元神動而生子孫');
    }
    if(kind==='marriage'){
      if(gen(ying,shi)||join(ying,shi))add(1,'對方的心是朝著他的','婚姻章：應爻生合世');else if(ctl(ying,shi))add(-1,'對方給他的壓力比較大','婚姻章：應爻不宜克世');
      if(dead(ying))add(-1,'對方現在心不在這裡，或還沒有真的走近','婚姻章：應不宜空破');
      if(flip)add(1,'散了還會再聚，這一條書裡屢次應驗','六合章：六沖變六合，散而復聚');
      else if(S.sixCombine&&!loosen)add(1,'能走得久','六合章：六合，始終相合');else if(loosen)add(-1,'先好後淡','六合章：六合變六沖');
      else if(S.sixClash)add(-1,'兩個人碰在一起容易衝，不好久','六沖章：六沖主散');
      var mid=L.filter(function(l){return l.position>Math.min(shi.position,ying.position)&&l.position<Math.max(shi.position,ying.position)&&act(l)&&!hurt(l);});
      if(mid.length&&mid.some(function(l){return ctl(l,shi)||ctl(l,ying);}))add(-1,'中間有人或有事隔著','間爻動而克世應，有阻隔');
    }
    var seen={};out=out.filter(function(x){if(seen[x.rule])return false;seen[x.rule]=1;return true;});
    return {kind:kind,rules:out,source:RULE_SOURCE};
  }
  function calculate(input) {
    input=input||{};
    var values=input.values;
    if(!Array.isArray(values) || values.length!==6 || values.some(function (v) { return !Number.isInteger(v) || v<6 || v>9; })) throw new Error('請由初爻到上爻，完整輸入六個 6、7、8 或 9。');
    var date=input.calendar;
    if(!date || !date.day || ZHI.indexOf(date.monthBranch)<0) throw new Error('缺少有效月建與日辰');
    date=copy(date); date.voidBranches=voidBranches(date.day);
    var mode=input.method||'manual';
    if(mode!=='manual' && mode!=='coins') throw new Error('起卦方式無效');
    var records=input.records ? copy(input.records) : [];
    if(mode==='coins' && (records.length!==6 || records.some(function(r,i){return fromCoins(r.coins)!==values[i] || r.value!==values[i];}))) throw new Error('擲錢紀錄與爻值不一致');
    var code=0,changedCode=0;
    values.forEach(function (v,i) { if(v%2)code|=1<<i; if(v===6 || v===7)changedCode|=1<<i; });
    var original=hexagram(code),changed=hexagram(changedCode),owner=original.palace.element;
    var lines=najia(code,owner),changedLines=najia(changedCode,owner),pure=najia(original.palace.pureCode,owner);
    var present=lines.map(function(l){return l.relative;}), spirit=SPIRIT_START[GAN.indexOf(date.day[0])];
    lines.forEach(function(l,i){
      l.value=values[i]; l.moving=values[i]===6||values[i]===9;
      l.valueName={6:'老陰',7:'少陽',8:'少陰',9:'老陽'}[values[i]];
      l.marker=values[i]===6?'×':values[i]===9?'○':'';
      l.role=l.position===original.palace.shi?'世':l.position===original.palace.ying?'應':'';
      l.spirit=SPIRITS[(spirit+i)%6];l.states=states(l,date);
      l.changed=changedLines[i];l.changed.states=states(l.changed,date);
      l.changed.active=l.moving; // Static transformed rows are context, not moving yao.
      l.transition=l.moving?transition(l,l.changed):null;
      l.hidden=present.indexOf(pure[i].relative)<0?Object.assign({},pure[i],{states:states(pure[i],date),flightRelation:relation(l.element,pure[i].element)}):null;
    });
    var links=[0,1,2].map(function(i){return branchLinks(lines[i].branch,lines[i+3].branch);});
    var changedLinks=[0,1,2].map(function(i){return branchLinks(changedLines[i].branch,changedLines[i+3].branch);});
    var result={version:'1.4.0',system:'liuyao',method:mode,question:String(input.question||'').trim(),calendar:date,values:values.slice(),records:records,
      original:original,changed:changed,hasChange:code!==changedCode,lines:lines,movingPositions:lines.filter(function(l){return l.moving;}).map(function(l){return l.position;}),
      structures:{sixClash:links.every(function(p){return p.clash;}),sixCombine:links.every(function(p){return p.combine;}),changedSixClash:changedLinks.every(function(p){return p.clash;}),changedSixCombine:changedLinks.every(function(p){return p.combine;})},
      focus:focusFor(input.question,input.focus),policy:{lineOrder:'bottom-up',coinConvention:'字面=2、背面=3；6老陰、7少陽、8少陰、9老陽',relativeBasis:'本卦卦宮五行（變爻亦同）',hiddenRule:'本卦缺六親時，取本宮純卦同位伏神',monthBasis:'節令交節瞬間，不以農曆初一換月',dayClash:'interpretation.lines 依動靜與月日生扶分類，矛盾不硬判',prediction:'傳統象徵解讀，不是現實事件的保證'}};
    result.interpretation=interpretation(result,input);
    return freeze(result);
  }
  var api={version:'1.4.0',hexagram:hexagram,najia:najia,relative:relative,relation:relation,relationDirection:relationDirection,voidBranches:voidBranches,branchLinks:branchLinks,
    fromCoins:fromCoins,toss:toss,localTimeAt:localTimeAt,calendar:calendar,calculate:calculate,focusFor:focusFor,resolveQuestionIntent:resolveQuestionIntent,canonicalTargets:canonicalTargets,calendarSegments:calendarSegments,
    assessLine:assessLine,lifeStage:lifeStage,parseWindow:parseWindow,interpretation:interpretation,verdict:verdict,topicKind:topicKind,topicRules:topicRules,trigramData:copy(TRIGRAMS),labels:LABELS.slice()};
  root.JYLiuyaoCore=freeze(api);
  if(typeof module!=='undefined'&&module.exports)module.exports=root.JYLiuyaoCore;
})(typeof window!=='undefined'?window:globalThis);
