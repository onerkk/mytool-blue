// BEGIN GENERATED OOTK EXPORT RUNTIME
(function(root){
if(!root.JYNativeCards?.ootkReadingVersion || String(root.JYNativeCards.ootkReadingVersion).localeCompare("20261005ootk16",undefined,{numeric:true})<0){
(function(root){
  'use strict';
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
  const arr=x=>Array.isArray(x)?x:[],copy=x=>x==null?null:JSON.parse(JSON.stringify(x));
  /* 2026-12-26 每張牌正逆位的順逆，逐張對過偉特《塔羅圖解》原文和現在占卜師通行的講法後訂的。
     每張兩碼（正位、逆位）：a 很難 b 偏難 c 兩面都有 d 偏順 e 很順。兩種講法方向相反的，另列在 TAROT_SPLIT，
     提示詞會提醒照牌位挑一個講得通的，不要兩個都講。這是方向，不是分數，也不拿來相加。 */
  const TAROT_TONE='cbdbcbecdcdcebdaebcbecdbcbabdbbcabdbbceddbebebcbececbbebdbebcbbcdbcbdcdcebebecbdbcdcbdbcecebdbdbdbdbdbcbacccacdcbcbcacadcbcbcbdbeccbdbdbacdbcbdbebebdbdbebeb';
  const TAROT_SPLIT=new Set(['3r','4r','5r','10r','15r','18r','24r','25r','31r','41r','43r','52r','53r','54r','57r','58r','62u','68r']);
  const toneOf=(id,up)=>'abcde'.indexOf(TAROT_TONE[id*2+(up?0:1)])-2;
  // 兩種講法相反的這幾張，現在通行的那一種偏哪邊（兩條路比較時，用來看前後方向是不是相反）
  const TAROT_NOW={'3r':-1,'4r':-1,'5r':-1,'10r':-1,'15r':1,'18r':1,'24r':-1,'25r':-1,'31r':1,'41r':-1,'43r':-1,'52r':1,'53r':-1,'54r':1,'57r':1,'58r':1,'62u':1,'68r':1};
  function tarot(raw){
    const d=raw.tarotData||raw,cards=arr(d.cards);
    const spread=d.spreadType||d.methodPlan?.id||'';
    const sourceProfile=d.sourceProfile||d.readingMode||raw.sourceProfile||raw.readingMode||cards[0]?.readingMode||cards[0]?.sourceProfile||
      (spread==='fifteen_card'?'gd_book_t':/^mathers_/.test(spread)?'mathers_1888':'unspecified');
    const mathers=sourceProfile==='mathers_1888',rws=mathers||sourceProfile==='rws_reversals';
    if(!cards.length||new Set(cards.map(c=>c.id)).size!==cards.length||cards.some(c=>!Number.isInteger(c.id)||c.id<0||c.id>77))throw Error('塔羅發牌紀錄缺漏、重複或牌號無效。');
    const register=arr(typeof TAROT==='undefined'?root.TAROT:TAROT);
    // Topic of the site's curated RWS meaning: the room's declared focus first, then explicit question words.
    const q=String(raw.question||d.question||''),ft=String(raw.focusType||d.focusType||'');
    const ftTopic=/love|感情/.test(ft)?'love':/career|事業|工作/.test(ft)?'career':/wealth|財/.test(ft)?'wealth':/health|健康/.test(ft)?'health':/spirit|靈性/.test(ft)?'spiritual':null;
    const topic=ftTopic||(/靈性|灵性|修行|冥想/.test(q)?'spiritual':jyQuestionProfile(q).cardTopic);
    const topicLabel={love:'感情',career:'事業',wealth:'財務',health:'健康',spiritual:'靈性',general:'一般'}[topic];
    // 一副牌問兩件事（工作、感情各一組），或十二宮各管一塊：每個位置取自己那一塊的講法，不能整副套同一個主題。
    const HOUSE=['general','wealth','general','general','love','career','love','wealth','general','career','general','general','general'],spreadId=d.methodPlan?.id||spread;
    const topicAt=(slot,i)=>{if(spreadId==='zodiac')return HOUSE[i]||'general';const own=String(slot.binding?.entity||'');if(!own||!/^(?:multi_question|multi_option)$/.test(spreadId))return topic;const t=/感情|愛情|桃花|婚姻|姻緣/.test(own)?'love':/工作|事業|職場|職涯/.test(own)?'career':/財|錢|收入/.test(own)?'wealth':/健康|身體/.test(own)?'health':/家庭|家人|學業|課業/.test(own)?'general':jyQuestionProfile(slot.binding?.question||own).cardTopic;return t||topic;};
    const records=cards.map((c,i)=>{const p=register.find(x=>x.id===c.id),slot=arr(d.methodPlan?.slots)[i]||{};if(rws&&!p)throw Error('RWS牌義表沒有此牌。');const topic=topicAt(slot,i),up=c.isUp===true,dir=typeof c.isUp==='boolean',pos=c.position||c.pos||slot.label||'位置'+(i+1),advice=slot.authority==='advice'||/建議|建议|行動|行动|該怎麼|怎麼做|你能做的|下一步/.test(pos);
      const edition=mathers?root.jyMathers1888Meanings:root.jyWaitePKTMeanings;
      const editionMeaning=dir?edition?.[p?.n||c.name||c.n]?.[up?'up':'rv']:null;
      const book=sourceProfile==='gd_book_t'&&p?root.JYGoldenDawn?.profile?.(p):null;
      // The local RWS register can fill a missing Waite entry only within the RWS tradition.
      const original=p?._legacyGoldenDawnBackup||p;
      const curated=sourceProfile==='rws_reversals'&&dir&&p&&
        ((advice&&p[up?'adviceUp':'adviceRv'])||(topic!=='general'&&p[topic+(up?'Up':'Rv')])||original[up?'up':'rv']);
      const meaning=book?.sourceCore||(rws&&editionMeaning)||curated||null;
      const meaningTopic=book?'金色黎明本義':rws&&editionMeaning?(mathers?'Mathers原義':'偉特原義'):curated?(advice&&p[up?'adviceUp':'adviceRv']?'建議':topicLabel):null;
      const keywords=rws&&editionMeaning?editionMeaning.split('、').slice(0,3):curated?String(up?original.kwUp:original.kwRv).split('·'):[];
      const now=sourceProfile==='rws_reversals'&&dir&&p?((advice&&p[up?'adviceUp':'adviceRv'])||(topic!=='general'&&p[topic+(up?'Up':'Rv')])||original[up?'up':'rv']):null;
      return {index:i+1,id:c.id,name:c.name||c.n||p?.n,position:pos,modern:now||null,modernTopic:now?(advice&&p[up?'adviceUp':'adviceRv']?'建議':({love:'感情',career:'事業',wealth:'財務',health:'健康',spiritual:'靈性',general:'一般'})[topic]):null,tone:sourceProfile==='rws_reversals'&&dir?toneOf(c.id,up):null,split:sourceProfile==='rws_reversals'&&dir&&TAROT_SPLIT.has(c.id+(up?'u':'r')),nowTone:sourceProfile==='rws_reversals'&&dir?TAROT_NOW[c.id+(up?'u':'r')]??toneOf(c.id,up):null,direction:rws?(c.isUp===true?'正位':c.isUp===false?'逆位':'方向未記錄'):sourceProfile==='gd_book_t'?'Book T，不套RWS逆位':'牌義版本未記錄',keywords,meaning,meaningTopic,element:book?.element||p?.el||null,binding:copy(c.binding||c.slotBinding||slot.binding),suit:c.suit||p?.suit,rank:c.rank||p?.rank,number:p?.num};});
    const groups={},ranks={};for(const r of records){const k=r.binding?.eventId||'QUERY_EVENT';(groups[k]||(groups[k]=[])).push(r.index);if(r.suit!=='major')(ranks[r.rank]||(ranks[r.rank]=[])).push(r.index);}
    // Read the physical layout, never the semantic arrows between positions.
    const flanks=[];
    if(sourceProfile==='gd_book_t'&&root.JYGoldenDawn?.dignityContext&&
      root.JYTarotFoundation?.METHODS?.[spread]?.dignityLines?.length){
      const dealt=records.map(r=>register.find(p=>p.id===r.id));
      if(dealt.every(Boolean))dealt.forEach((c,i)=>{
        const ctx=root.JYGoldenDawn.dignityContext(dealt,i,spread);
        for(const f of (ctx?.lineReadings||[ctx])){
          if(!f?.full||arr(f.neighbors).length!==2)continue;
          const [left,right]=f.neighbors;
          // Older saved readings can carry a full layout ID but only a few
          // actual cards. An empty slot cannot dignify an existing card.
          if(![left,right].every(n=>Number.isInteger(n)&&n!==i&&dealt[n])||left===right)continue;
          const effect=f.neutralizedByContraryFlanks?'兩側相反，回到中心牌本義':
            f.state==='well_dignified'?'增強中心牌的作用':f.state==='ill_dignified'?'牽制中心牌的作用':'兩側作用不同，保留原義';
          flanks.push({positions:[left+1,i+1,right+1],effect});
        }
      });
    }
    return {sourceProfile,records,flanks,eventGroups:Object.entries(groups).map(([eventId,positions])=>({eventId,positions})),rankEchoes:Object.entries(ranks).filter(([,p])=>p.length>1).map(([rank,positions])=>({rank,positions})),majorPositions:records.filter(r=>r.suit==='major').map(r=>r.index),courtPositions:records.filter(r=>['page','knight','queen','king'].includes(r.rank)).map(r=>r.index),methodData:copy(d.methodData),drawProcedure:copy(d.drawProcedure),policy:'逐張實際牌位、方向與議題綁定；關鍵詞不是成功率或他人心意的證明。'};
  }
  /* 2026-12-26 三十六張牌的白話講法：核心｜感情｜工作｜錢｜拿來形容前一張時的說法；t 是這張牌傳統上的順逆（很難 -2 到很順 2）。
     順逆照小雷諾曼通行的分法：山、十字架、棺材、老鼠、雲、蛇、狐狸、鐮刀、鞭子為阻，太陽、鑰匙、心、花束、星星為順，人物、塔、書、信、十字路口看旁邊的牌。 */
  const LENORMAND_PLAIN={1:{t:1,n:'消息、來訪、很快會到',love:'有人會來找你，或有新的人出現',work:'通知、面試、新案子快到了',money:'款項或機會在路上',adj:'很快到來的'},2:{t:1,n:'小小的好運、短暫的機會',love:'輕鬆愉快，但還不長久',work:'小機會、碰上好時機',money:'小筆進帳、小運氣',adj:'短暫又幸運的'},3:{t:0,n:'遠方、移動、慢慢前進',love:'兩個人有距離，或正要一起往前走',work:'出差、外派、換地方',money:'往外走才有錢，進來得慢',adj:'在路上的、有距離的'},4:{t:1,n:'家、住處、穩固的根基',love:'想安定下來，跟家裡有關',work:'穩的位子、家族或在家的工作',money:'房產、家用、守得住的錢',adj:'安穩的、家裡的'},5:{t:0,n:'身體、長久、慢慢長',love:'根很深、需要時間的關係',work:'長期經營、慢慢累積',money:'長期才看得到的錢',adj:'長久的、深根的'},6:{t:-1,n:'看不清、反覆、混亂',love:'心意不明、忽冷忽熱',work:'狀況不明、說法反覆',money:'帳目不清、不確定',adj:'模糊的、反覆的'},7:{t:-1,n:'繞路、複雜、要提防',love:'關係變複雜，有誘惑或沒說實話',work:'有人繞著走、暗中較勁',money:'條件複雜，要繞路才拿得到',adj:'拐彎的、複雜的'},8:{t:-2,n:'結束、停擺、空掉',love:'這一段停住或走到盡頭',work:'案子停掉、位子收掉',money:'沒有進帳、這條路停了',adj:'停掉的、結束的'},9:{t:2,n:'好意、邀請、開心的事',love:'好感、讚美、約會',work:'被肯定、受到禮遇或邀請',money:'有人送上好處',adj:'討喜的、令人開心的'},10:{t:-1,n:'突然切斷、快速決定、危險',love:'突然冷掉或斷掉',work:'突然的決定、裁減',money:'突然少一筆，要當機立斷',adj:'突然的、被切斷的'},11:{t:-1,n:'爭執、反覆、壓力',love:'反覆爭吵，也可能是身體上的吸引',work:'反覆修改、被催、爭執',money:'為錢反覆爭執',adj:'反覆的、有爭執的'},12:{t:0,n:'對話、電話、緊張',love:'聊天、訊息往來，心裡不安',work:'開會、電話、小道消息',money:'議價、談判、短暫的煩惱',adj:'說來說去的、緊張的'},13:{t:1,n:'新的、小的、剛開始',love:'新的開始，單純但還不成熟',work:'新手、小規模起步',money:'小額、剛起步',adj:'小小的、剛開始的'},14:{t:-1,n:'自保、算計、要機警',love:'有人在打自己的算盤，或不夠坦白',work:'這份工作本身；要機警，有人先顧自己',money:'條件裡可能有陷阱',adj:'自保的、有心機的'},15:{t:0,n:'有力量的人、主管、資源',love:'保護或控制慾強的人',work:'主管、有權力的人',money:'有份量的資源和財力',adj:'強勢的、有份量的'},16:{t:2,n:'方向清楚、希望、線上',love:'看得到未來，彼此有期待',work:'方向清楚，適合長期規劃或線上',money:'前景清楚',adj:'清楚的、有希望的'},17:{t:1,n:'改變、搬遷、轉好',love:'關係要換一個階段',work:'轉換職位或環境',money:'收支有變動，多半往好的調',adj:'正在改變的'},18:{t:1,n:'朋友、信得過的人、忠誠',love:'忠誠可靠，也可能停在朋友',work:'同事、挺你的人',money:'有信得過的人幫忙',adj:'可靠的、忠心的'},19:{t:0,n:'公司、官方、距離',love:'有距離，把自己關起來',work:'公司、機構、制度',money:'銀行、官方款項、規定',adj:'官方的、有距離的'},20:{t:1,n:'公開場合、人群、社交',love:'聚會認識、公開的關係',work:'客戶、活動、對外的場合',money:'人潮帶來的錢',adj:'公開的、人多的'},21:{t:-2,n:'阻擋、拖延、過不去',love:'中間隔著一道坎',work:'卡住、延後、被擋著',money:'款項被擋下來',adj:'被擋住的、拖延的'},22:{t:0,n:'選擇、分岔、還沒決定',love:'兩條路，心裡搖擺',work:'有別的機會，要做選擇',money:'不只一個來源，要選',adj:'搖擺的、不只一個的'},23:{t:-1,n:'流失、消耗、焦慮',love:'感情一點一點被磨掉',work:'耗神、東漏西漏',money:'錢一點一點流掉',adj:'愈來愈少的、耗人的'},24:{t:2,n:'愛、喜歡、投入',love:'真的喜歡',work:'有熱情，喜歡這份工作',money:'願意為喜歡的事花錢',adj:'真心的、喜歡的'},25:{t:1,n:'承諾、合約、約定',love:'承諾、定下來的關係',work:'簽約、合作的約定',money:'合約、分期、固定往來',adj:'有約定的、固定的'},26:{t:0,n:'還不知道的、秘密、學習',love:'有事沒說，還看不透',work:'專業、進修、還沒公布的事',money:'還沒揭曉的帳，要看明細',adj:'還沒公開的'},27:{t:0,n:'文字訊息、文件、通知',love:'訊息、寫下來的心意',work:'書面通知、文件',money:'帳單、匯款單、書面往來',adj:'寫下來的'},28:{t:0,n:'一位男性',love:'一位男性',work:'一位男性',money:'一位男性',adj:'跟那位男性有關的'},29:{t:0,n:'一位女性',love:'一位女性',work:'一位女性',money:'一位女性',adj:'跟那位女性有關的'},30:{t:1,n:'成熟、平靜、長輩',love:'安穩成熟的感情，或年長的人',work:'資歷深、有人提攜',money:'保守、慢慢累積',adj:'成熟的、平和的'},31:{t:2,n:'成功、明朗、有力',love:'熱烈、光明正大',work:'成功、被看見',money:'大豐收',adj:'成功的、明朗的'},32:{t:1,n:'名聲、情緒、被認可',love:'浪漫、情感深',work:'被肯定、名聲、創作',money:'靠名聲帶來的錢，有起伏',adj:'動人的、有名聲的'},33:{t:2,n:'關鍵、確定、解得開',love:'重要的人，答案會打開',work:'問題解得開，關鍵機會',money:'找到門路',adj:'關鍵的、確定的'},34:{t:1,n:'錢、生意、流動',love:'往來很多，或跟錢有關',work:'自營、業務、現金流',money:'錢會進來，流動大',adj:'很多的、流動的'},35:{t:1,n:'穩定、長久、目標',love:'穩定長久，也可能停著不動',work:'穩定的工作、長期的位子',money:'穩定收入',adj:'穩住的、長久的'},36:{t:-2,n:'負擔、考驗、沉重',love:'沉重、辛苦的緣分',work:'負擔重、考驗',money:'為錢辛苦',adj:'沉重的、辛苦的'}};
  // BEGIN GENERATED PETIT LENORMAND REGISTER
  const lenormandRegister = [
  {id:1,  name:'騎士',  en:'Rider',      key:'消息・到來・速度',       scope:'消息、來訪、到來、快速移動、推進',                    guard:'消息好壞由相鄰牌決定；沒有圖像朝向資料時不判斷來向。'},
  {id:2,  name:'幸運草',en:'Clover',     key:'短暫機會・小幸運',       scope:'短暫機會、小幅有利、輕鬆、偶然、時間短',                guard:'機會通常有限或短暫，不等於長期保證。'},
  {id:3,  name:'船',    en:'Ship',       key:'遠方・移動・貿易',       scope:'遠方、旅行、移動、貿易、拓展、距離',                    guard:'是否延遲或順利必須由相鄰牌決定。'},
  {id:4,  name:'房屋',  en:'House',      key:'家庭・住處・根基',       scope:'家庭、住處、私人領域、根基、穩定結構、房產',             guard:'不自動等同婚姻或一定安全。'},
  {id:5,  name:'大樹',  en:'Tree',       key:'健康・生命・長期',       scope:'健康、身體、生命力、根源、成長、長期累積',               guard:'健康題只能談牌面傾向與就醫提醒，不作診斷。'},
  {id:6,  name:'雲',    en:'Clouds',     key:'混亂・不確定・遮蔽',     scope:'混亂、不確定、資訊模糊、看不清、反覆',                  guard:'只有牌組提供明暗面方向資料時，才可判斷哪一側較清晰；本系統未提供時禁止使用。'},
  {id:7,  name:'蛇',    en:'Snake',      key:'複雜・繞路・策略',       scope:'複雜、繞路、策略、誘惑、戒心、欺瞞風險',                 guard:'不自動等於第三者、壞女人或背叛；必須有問題脈絡與連線支持。'},
  {id:8,  name:'棺材',  en:'Coffin',     key:'結束・停擺・封閉',       scope:'結束、終止、停擺、封閉、失去、無法繼續',                guard:'不可為了好聽把結束改寫成必然重生或轉機。'},
  {id:9,  name:'花束',  en:'Bouquet',    key:'邀請・禮物・愉悅',       scope:'邀請、禮物、讚美、愉悅、吸引力、禮貌',                  guard:'不自動等於長期承諾。'},
  {id:10, name:'鐮刀',  en:'Scythe',     key:'突然切斷・決斷・風險',   scope:'突然切斷、快速決定、分離、收割、尖銳風險',               guard:'沒有牌面刀刃朝向資料時，不判斷切向哪一張牌。'},
  {id:11, name:'鞭子',  en:'Whip',       key:'重複・摩擦・衝突',       scope:'重複、摩擦、爭論、壓力、訓練、反覆行為',                 guard:'只有親密或性問題脈絡明確時，才可讀成性行為或性張力。'},
  {id:12, name:'鳥',    en:'Birds',      key:'對話・焦慮・短暫騷動',   scope:'對話、交換、電話、焦慮、八卦、成雙、短暫騷動',           guard:'不自動等於正式承諾或確定消息。'},
  {id:13, name:'孩子',  en:'Child',      key:'小・新・初階',           scope:'小、新開始、初學、孩子、單純、規模小、不成熟',            guard:'不自動推定懷孕或實際兒童，除非問題與連線支持。'},
  {id:14, name:'狐狸',  en:'Fox',        key:'自保・策略・工作風險',   scope:'自保、策略、警覺、自利、欺瞞風險；工作題可指任務或職務', guard:'不論任何題型都不可單張直接判定詐騙或犯罪。'},
  {id:15, name:'熊',    en:'Bear',       key:'力量・權威・資源',       scope:'力量、保護、權威、資源、財力、控制、佔有',               guard:'依問題判斷是資源、主管、保護者或控制，不可全部同時套用。'},
  {id:16, name:'星星',  en:'Stars',      key:'方向・清晰・希望',       scope:'方向、清晰、希望、指引、長程規劃、網絡',                 guard:'只有問題本身涉及數位平台或網路時，才可具體讀成線上管道。'},
  {id:17, name:'鸛',    en:'Stork',      key:'改變・遷移・轉換',       scope:'改變、遷移、轉換、調整、改善或不穩定',                  guard:'是否改善由相鄰牌決定；不自動推定懷孕。'},
  {id:18, name:'狗',    en:'Dog',        key:'朋友・忠誠・支持',       scope:'朋友、忠誠、信任、支持、熟人、依賴',                    guard:'不自動等於戀愛對象。'},
  {id:19, name:'塔',    en:'Tower',      key:'機構・權威・分隔',       scope:'機構、官方、公司、權威、獨立、距離、孤立、界線',          guard:'依問題與相鄰牌判斷是獨立、制度還是隔離。'},
  {id:20, name:'花園',  en:'Garden',     key:'公開・社交・群體',       scope:'公開場合、社交、群體、活動、曝光、觀眾、名聲',            guard:'不自動等於網路；只有問題脈絡支持時才可延伸為公開平台。'},
  {id:21, name:'山',    en:'Mountain',   key:'阻礙・封鎖・延遲',       scope:'阻礙、封鎖、延遲、距離、難以跨越、抗拒',                 guard:'除非問題本身詢問防守或固定不動，否則不可淡化成單純穩固。'},
  {id:22, name:'十字路口',en:'Crossroads',key:'選擇・分岔・猶豫',     scope:'選擇、替代方案、分岔、自由、猶豫、方向不一',              guard:'不自動代表多個對象，除非問題與連線支持。'},
  {id:23, name:'老鼠',  en:'Mice',       key:'消耗・流失・焦慮',       scope:'消耗、流失、侵蝕、減少、焦慮、細小損耗',                 guard:'不單張指控偷竊；犯罪只能描述可觀察風險。'},
  {id:24, name:'心',    en:'Heart',      key:'愛・喜歡・熱情',         scope:'愛、喜歡、熱情、情感投入、愉悅、欲望',                  guard:'不自動等於承諾、婚姻或關係穩定。'},
  {id:25, name:'戒指',  en:'Ring',       key:'承諾・協議・循環',       scope:'承諾、協議、合約、關係、循環、重複',                    guard:'承諾是否公平、持久或會結束由相鄰牌決定。'},
  {id:26, name:'書',    en:'Book',       key:'未知・秘密・知識',       scope:'未知、秘密、尚未揭露、知識、學習、紀錄',                 guard:'不單張推定秘密一定揭露，也不捏造秘密內容。'},
  {id:27, name:'信',    en:'Letter',     key:'文字・文件・通知',       scope:'文字訊息、文件、通知、紀錄、書面往來',                  guard:'消息好壞由相鄰牌決定；不自動等於合約成立。'},
  {id:28, name:'紳士',  en:'Man',        key:'男性人物・男性指示牌',   scope:'男性問卜者、明確指定的男性、或牌面中的重要男性',          guard:'角色須由性別聲明、預先指定與問題脈絡決定；不因單張推定成熟度。'},
  {id:29, name:'淑女',  en:'Woman',      key:'女性人物・女性指示牌',   scope:'女性問卜者、明確指定的女性、或牌面中的重要女性',          guard:'角色須由性別聲明、預先指定與問題脈絡決定；不因單張推定成熟度。'},
  {id:30, name:'百合',  en:'Lily',       key:'成熟・和平・倫理',       scope:'成熟、和平、和諧、長者、倫理、冷靜；親密題可指性',         guard:'只有親密問題脈絡明確時才讀性；不以牌號換算年齡。'},
  {id:31, name:'太陽',  en:'Sun',        key:'成功・活力・可見',       scope:'成功、活力、信心、清楚、曝光、熱度、成果',               guard:'不等於任何具體事件必然成功，仍須服從整條組合。'},
  {id:32, name:'月亮',  en:'Moon',       key:'情緒・認可・名聲',       scope:'情緒、認可、名聲、創意、週期、感受',                    guard:'名譽認可、感受與創意依題目和相鄰組合選義；部分現代讀法也談直覺或夢境，採用時說明語境，不由月亮單張判定戀愛身分或欺騙。'},
  {id:33, name:'鑰匙',  en:'Key',        key:'重要・確定・解法',       scope:'重要、確定、解法、開啟、關鍵條件、可行性',               guard:'確定的是相鄰組合所指內容，不可跳過中間牌。'},
  {id:34, name:'魚',    en:'Fish',       key:'金錢・生意・流動',       scope:'金錢、生意、交易、流動、資源、數量、自由',               guard:'不以牌號或單張推算精確金額。'},
  {id:35, name:'錨',    en:'Anchor',     key:'穩定・持續・工作',       scope:'穩定、持續、工作、長期、固定、停滯、執著',               guard:'是穩定還是卡住，由相鄰牌與問句決定。'},
  {id:36, name:'十字架',en:'Cross',      key:'負擔・痛苦・責任',       scope:'負擔、痛苦、責任、考驗、信仰、不得不承受',               guard:'不自動宣稱命中注定或不可改變。'}
];
  // END GENERATED PETIT LENORMAND REGISTER
  // These are candidates for a lookup in the actual tableau, not inferred
  // draws or preassigned people. Keep the concern ahead of incidental titles.
  function lenormandTopics(question){
    const q=String(question||''), profile=jyQuestionProfile(q), f=profile.facets, topics=new Set();
    const add=(...ids)=>ids.forEach(id=>topics.add(id));
    if(f.intimacyConsent||profile.asks.intimacy)add(30);
    if(f.invitation)add(9,12);
    if(f.payment||isFinancialQuestion(q))add(34,15);
    if(f.shipping)add(3);
    if(f.permission||f.papers)add(27,19);
    if(/合約|契約|租約|簽約|續約|談(?:成|判|妥|價|條件|攏)|降租|漲租|議價|殺價|協商/.test(q))add(25,27); // 戒指是約定，信是白紙黑字
    if(/租金|房租|降租|漲租|議價|殺價|價錢|價格|開價|出價/.test(q))add(34);
    if(f.message||/消息|聯絡|联络|訊息|回覆|回复/.test(q))add(27,1,12);
    if(f.partnerDecision||f.romance||profile.domain==='love'&&!f.workRelation)add(24,25);
    if(f.relocation||/同居|安家|住所|房子|合租/.test(q))add(4);
    if(!f.workplaceRomance&&(f.career||f.hire||/工作|事業|事业|職|职|面試|升遷|公司|創業/.test(q)))add(35,14,19);
    if(f.trade||/投資|投资|生意|賣場|副業|網拍|經營|開店|訂單|營收|電商/.test(q))add(34,15,3,20);
    if(f.workRelation&&!f.occupationPreference)add(18,25);
    if(f.clinical||/健康|身體|身体|病|手術/.test(q))add(5,8);
    return [...topics];
  }
  function lenormand(raw){
    const d=raw.lenormandData||raw,cards=arr(d.cards||d.drawn),ids=cards.map(c=>c.id??c.n);
    if(!cards.length||new Set(ids).size!==cards.length||ids.some(x=>!Number.isInteger(x)||x<1||x>36))throw Error('雷諾曼牌面缺漏、重複或牌號無效。');
    if(d.expectedCount!=null&&d.expectedCount!==cards.length)throw Error('實際牌數與牌陣不一致。');
    const edition=d.deckProfile||d.sourceProfile||raw.deckProfile||raw.sourceProfile;
    const siteDeck=!edition||edition==='jingyue-petit-lenormand';
    const records=cards.map((card,i)=>{
      const id=ids[i], official=lenormandRegister.find(row=>row.id===id);
      const label=card.name||card.zh||(typeof card.n==='string'?card.n:'');
      const name=label||(siteDeck?official?.name:'')||'第'+id+'號牌';
      const recorded=[card.meaning,card.keywords,card.kw,card.k,{keywords:card.key,scope:card.scope}]
        .find(value=>typeof value==='string'?value.trim():value&&Object.values(value).some(Boolean));
      // An ID-only site cast can use the registered deck. Preserve named variants
      // and any supplied meaning rather than silently assigning another edition.
      const useRegister=siteDeck && !recorded && official && (!label||label===official.name||label===official.en);
      const meaning=useRegister?{keywords:official.key,scope:official.scope}:recorded;
      // Keep an explicitly declared card binding. A branch assignment and
      // a person's sex alone do not assign any other person's card.
      return {index:i+1,id,name,position:copy(card.position||card.pos),presetSig:card.presetSig===true||card._presetSig===true,meaning:copy(meaning),
        binding:copy(card.binding??card.slotBinding??null),
        meaningSource:useRegister?'site-register':recorded?'recorded':null,
        // 本站這副牌才套白話講法；使用者帶別副牌、改過牌名或牌義的，照他的。
        plain:siteDeck&&official&&name===official.name&&(!recorded||(typeof recorded==='string'?recorded===official.key||recorded===official.scope:!Array.isArray(recorded)&&recorded.keywords===official.key))?copy(LENORMAND_PLAIN[id]):null,guard:card.guard||(useRegister?official.guard:null)};
    });
    const spread=d.spreadType||d.spread,paths=[],mirror=[],knights=[],neighbors=[];
    const layoutCounts={two:2,three:3,five:5,seven:7,choice:7,nine:9,grand:36,grand_nines:36};
    if(spread!=='branches'&&(!Object.hasOwn(layoutCounts,spread)||cards.length!==layoutCounts[spread]))throw Error('實際牌數與具名雷諾曼牌陣不一致。');
    if(['two','three','five','seven'].includes(spread)){paths.push(records.map(r=>r.index));if(spread!=='two')for(let i=0;i<Math.floor(records.length/2);i++)mirror.push({a:i+1,b:records.length-i,axis:'line'});}
    else if(spread==='choice')paths.push([1,2,3],[5,6,7]);
    else if(spread==='branches'){const count=arr(d.methodData?.branches||d.nativeMethodData?.branches).length;
      if(records.length%3||(count&&count*3!==records.length))throw Error('分線牌陣與抽牌前的分路數量不符。');for(let i=0;i<records.length;i+=3)paths.push([i+1,i+2,i+3]);}
    else if(['nine','grand','grand_nines'].includes(spread)){
      const w=spread==='nine'?3:spread==='grand'?8:9,h=spread==='nine'?3:4,n=w*h;
      if(records.length!==(spread==='grand'?36:n))throw Error('格狀牌陣未完整發牌。');
      const at=(r,c)=>r>=0&&r<h&&c>=0&&c<w?r*w+c+1:null;
      for(let i=0;i<n;i++){
        const r=Math.floor(i/w),c=i%w,p=i+1;
        for(const [dr,dc]of [[0,1],[1,0],[1,1],[1,-1]]){if(at(r-dr,c-dc))continue;const line=[];for(let y=r,x=c,q;(q=at(y,x));y+=dr,x+=dc)line.push(q);if(line.length>1&&(spread!=='nine'||line.length===3))paths.push(line);}
        for(const [y,x,axis]of [[r,w-1-c,'horizontal'],[h-1-r,c,'vertical']]){const q=at(y,x);if(p<q)mirror.push({a:p,b:q,axis});}
        for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const q=at(r+dr,c+dc);if((dr||dc)&&q&&p<q)neighbors.push({a:p,b:q});}
        for(const [dr,dc]of [[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]]){const q=at(r+dr,c+dc);if(q&&p<q)knights.push({a:p,b:q});}
      }
      if(spread==='grand'){paths.push([33,34,35,36]);mirror.push({a:33,b:36,axis:'tail'},{a:34,b:35,axis:'tail'});neighbors.push({a:33,b:34},{a:34,b:35},{a:35,b:36});}
    }else throw Error('沒有明列合法雷諾曼布局。');
    const adjacent=[],segments=[];paths.forEach((p,branch)=>{for(let i=0;i<p.length-1;i++){const key=p[i]+'/'+p[i+1];if(!adjacent.some(x=>x.key===key))adjacent.push({key,from:p[i],to:p[i+1]});for(let j=i+2;j<=p.length;j++)segments.push({path:branch+1,positions:p.slice(i,j),cards:p.slice(i,j).map(k=>records[k-1].name)});}});
    // The four short diagonal neighbours in a 3×3 are pairs, not extra three-card lines.
    if(spread==='nine')for(const {a,b} of neighbors){
      if(!adjacent.some(x=>x.from===a&&x.to===b)){
        adjacent.push({key:a+'/'+b,from:a,to:b});
        segments.push({path:null,positions:[a,b],cards:[records[a-1].name,records[b-1].name]});
      }
    }
    // Grand Tableau reading aids (houses, significators' square of nine, corners). Position
    // geometry only; meanings stay with the reader. Row/column facts are computed so the
    // AI does not have to re-derive the grid.
    let tableau=null;
    if(spread==='grand'||spread==='grand_nines'){
      const w=spread==='grand'?8:9,main=spread==='grand'?32:36,byId=id=>records.find(r=>r.id===id),cell=pos=>pos<=main?{row:Math.floor((pos-1)/w)+1,col:(pos-1)%w+1}:{row:'尾排',col:pos-main};
      const dirs=[['左上',-1,-1],['上',-1,0],['右上',-1,1],['左',0,-1],['右',0,1],['左下',1,-1],['下',1,0],['右下',1,1]];
      const at=(r,c)=>r>=1&&r<=main/w&&c>=1&&c<=w?(r-1)*w+c:null;
      const view=id=>{const r=byId(id);if(!r)return null;const pos=r.index,g=cell(pos),around={};if(pos<=main)for(const [k,dr,dc]of dirs){const q=at(g.row+dr,g.col+dc);if(q)around[k]=records[q-1].name;}return {id,name:r.name,position:pos,row:g.row,col:g.col,around};};
      tableau={width:w,mainCount:main,houses:records.map(r=>({house:r.index,houseName:byId(r.index)?.name||null,card:r.name,cardId:r.id})),ownHouses:records.filter(r=>r.id===r.index).map(r=>r.name),
        significators:[28,29].map(view).filter(Boolean),corners:(spread==='grand'?[1,8,25,32]:[1,9,28,36]).map(p=>records[p-1].name),
        cells:records.map(r=>({id:r.id,name:r.name,position:r.index,...cell(r.index)})),policy:'格號即宮號（第N格是第N號牌的宮）；指示牌及主題牌先看周圍組合。距離以主盤格數計，1為相鄰；獨立尾排不與主盤計距。'};
    }
    return {records,paths,adjacent,segments,mirror,knights,neighbors,tableau,commonContext:spread==='choice'?4:null,methodData:copy(d.methodData||d.nativeMethodData),geometry:copy(d.geometry),policy:'本布局實算全部合法連續片段、鏡像、鄰接與騎士步；8×4主盤與尾排分開，不跨接選項分線。'};
  }
  const OOTK_LAYER_SPEC={
    op1:{index:1,stage:'當下基底',questionRole:'以代表牌落域、第一次合法計數、配對與尊貴建立原題當下最先成立的基底；回答現在最主要的狀態、印象或條件，不把待確認主線冒充已確認。'},
    op2:{index:2,stage:'互動與發展機制',questionRole:'讀問題如何在第二次操作的實際宮位／領域中展開，交代互動、訊息、行動或環境力量如何推進、加速、受阻或轉向。'},
    op3:{index:3,stage:'結構條件與進一步發展',questionRole:'讀第三次操作揭出的更深層結構、規範、角色條件或持續門檻；說清前一輪的力量能否被承接，以及哪個條件會改變走向。'},
    op4:{index:4,stage:'累積張力與倒數整合',questionRole:'用三十六牌環的合法計數、配對與元素尊貴讀多股力量如何互相強化、消耗、牽制或形成轉折；指出真正的核心張力與可介入處。'},
    op5:{index:5,stage:'最終落點與態度',questionRole:'讀第五次操作的生命樹落點、合法計數、配對與尊貴，形成五輪收束後最支持的方向、態度或結果條件；它是傾向而不是事件保證。'}
  };
  /* 《Book T》各牌的白話：t＝這張牌本身偏好或偏壞（-2 到 2），w＝配對時用的短詞，n＝數到這張時的意思。
     依 Regardie《The Golden Dawn》所收〈Tabulated Rules〉第 2、4、5 節的小牌、宮廷牌、大牌簡義轉寫。
     國王（原書 King）指人或事的到來、離開；皇后與騎士多半是真的有關的人；侍者是旁人的意見。
     國王迎著數牌的方向看是要到來，順著看是要離開；侍者順著看是旁人贊成，迎著看是不贊成（同書〈The Opening of the Key〉），由提示詞端依實際朝向補上。 */
  const BOOKT_PLAIN={
    0:[-1,'天真、不實際','想得太理想，落在現實的事情上容易做傻事；只有心靈或創意的題目才算好的開端'],
    1:[1,'技巧、變通','靠技巧和聰明去變通；旁邊的牌差，就變成耍手段'],
    2:[0,'起伏、增減','有增有減，一直在變動，好壞要看旁邊的牌'],
    3:[2,'美好、順利','美好、快樂、事情順利；只有旁邊全是壞牌才會變成享樂過頭'],
    4:[1,'爭取、企圖','要去爭、去打拚，有企圖心，贏得到但會有衝突'],
    5:[1,'指點、道理','有人指點、有道理可循，事情得到說明'],
    6:[0,'一股衝動','一股靈感或衝動推著人行動，不是專講戀愛'],
    7:[1,'得勝','打贏這一仗，只是不一定長久'],
    8:[1,'勇氣、韌性','有勇氣和韌性，說做就做；有時就是固執'],
    9:[1,'想通、指引','冷靜想過之後看明白了，得到指引'],
    10:[1,'好運','運氣來了，但有一定的限度；有時是被順利沖昏頭'],
    11:[0,'公平裁量','照規矩衡量，跟法律、合約、公道有關'],
    12:[-2,'被迫犧牲','被迫犧牲、受罰、損失，由不得自己'],
    13:[-1,'不得不變','時間到了，不得不改變；旁邊全是凶牌才談到毀壞'],
    14:[0,'湊合起來做','把幾股力量湊在一起去做，效果好壞看旁邊的牌'],
    15:[-1,'物質、誘惑','錢和物質的力量很大，也有誘惑，放不下'],
    16:[-1,'衝撞、爭鬥','爭鬥、衝撞、野心；旁邊的牌差就是危險和垮掉'],
    17:[1,'希望','有希望、有信心，會有意外的幫忙；有時只是空想'],
    18:[-1,'疑慮、看不清','心裡不滿、想改變，也有誤會、假話、看不清的地方'],
    19:[2,'光彩、得利','光彩、得利、有收穫；只有旁邊全是壞牌才變成愛現'],
    20:[0,'定案','最後的裁定，說定了就不會再改'],
    21:[0,'事情本身','就是所問的這件事，好壞全看旁邊的牌'],
    22:[1,'衝勁','衝勁、活力、力量都很足'],
    23:[1,'主導','能影響別人，主導權在手上'],
    24:[1,'站穩','已經站穩腳步，期待的事開始實現，帶一點驕傲'],
    25:[2,'談妥、安頓','事情談妥、安頓下來，辛苦告一段落'],
    26:[-1,'爭吵、競爭','爭吵、競爭、互不相讓'],
    27:[2,'得勝、有收穫','爭取之後得勝，有收穫'],
    28:[0,'有阻力、靠勇氣','有人反對、有阻礙，靠勇氣守得住'],
    29:[1,'快、訊息','來得又急又快，通常是訊息或急事；去得也快'],
    30:[1,'有力、撐得住','有力量、有體力，撐得住'],
    31:[-2,'壓迫、過重','壓力過重，強壓別人或被人強壓，不公平'],
    32:[0,'旁人熱情看待','旁人的想法：熱情、大膽，愛鼓動人'],
    33:[0,'衝勁足的年輕男性','動作快、講義氣、有點衝的年輕男性'],
    34:[0,'有號召力的女性','堅定、親切、有號召力的女性'],
    35:[0,'果斷的男性','果斷、慷慨、行動快的男性，或一件事的到來、離開'],
    36:[2,'喜悅、有產出','喜悅、美好，事情有產出'],
    37:[2,'相愛、投緣','相愛、投緣，或很要好的情誼'],
    38:[2,'豐足、歡聚','豐足、聚會、開心的事'],
    39:[0,'好意裡有不自在','得到別人的好意和開心，心裡卻有一點不自在'],
    40:[-2,'失望、落空','失望，感情落空，或朋友冷淡'],
    41:[1,'開始如願','願望和開心的事剛剛開始'],
    42:[-1,'假象、沒兌現','假象、答應的沒兌現，一點好處也留不住'],
    43:[-1,'到手又放掉','到手的又放掉，興趣淡了'],
    44:[2,'如願','願望達成，開心滿足'],
    45:[2,'圓滿、定下來','照心意定下來，圓滿'],
    46:[0,'旁人體貼看待','旁人的想法：溫和、體貼、好心'],
    47:[0,'心思深的年輕男性','心思細、外表平靜而內裡強烈的年輕男性'],
    48:[0,'溫柔善感的女性','溫柔、善感，容易受身邊氣氛影響的女性'],
    49:[0,'感性隨和的男性','感性、隨和、行動不快的男性，或一件事的到來、離開'],
    50:[0,'強大的力道','一股被叫出來的強大力道，可以幫人也可以傷人，跟是非公道有關'],
    51:[0,'和好、暫時平靜','吵過之後和好，暫時平靜，但還有一點緊張'],
    52:[-2,'傷心、分開','傷心、流淚、分開'],
    53:[1,'休息、好轉','休息、恢復，情況轉好'],
    54:[-2,'輸、被說壞話','輸了、有損失，還有人說壞話'],
    55:[1,'辛苦後成功','辛苦一段之後成功；有時指出遠門'],
    56:[-1,'搖擺、半途','心意不定、不可靠，只成功一半'],
    57:[-1,'受限、鑽小事','被綁住，力氣花在小事上'],
    58:[-2,'痛苦、煎熬','痛苦、煎熬、殘忍的話'],
    59:[-2,'垮掉、失敗','垮掉、失敗，計畫做不下去'],
    60:[0,'旁人挑剔看待','旁人的想法：精明、敏銳、愛挑毛病'],
    61:[0,'點子多的年輕男性','點子多、變得快的年輕男性'],
    62:[0,'精明的女性','眼光利、獨立、說話直接的女性'],
    63:[0,'敏捷的男性','腦筋快、下手快的男性，或一件事的到來、離開'],
    64:[1,'實際的好處','實際的好處：錢、工作、資源'],
    65:[0,'變動、一來一往','愉快的變動，有得有失，一來一往'],
    66:[1,'工作、生意','工作、生意、領薪水的事，正在做起來'],
    67:[1,'穩住、守成','錢和地位穩了，但也不再往前'],
    68:[-2,'丟工作、缺錢','丟了工作或錢，為錢煩惱'],
    69:[2,'事業錢財順','工作和錢財上順利'],
    70:[-1,'白忙','投入多、回收少，白忙一場'],
    71:[1,'細心、謹慎','靠手藝和細心，一點一點賺；有時因小失大'],
    72:[2,'進帳、資產','進帳大增，或得到一筆資產'],
    73:[2,'富足','錢財富足，已經到頂'],
    74:[0,'旁人務實看待','旁人的想法：實在、認真、肯幫忙'],
    75:[0,'可靠的年輕男性','穩定、可靠、慢慢來的年輕男性'],
    76:[0,'務實的女性','務實、大方、會照顧人的女性'],
    77:[0,'勤懇的男性','勤懇、務實、慢工出細活的男性，或一件事的到來、離開']};
  const OOTK_READING_VERSION='20261005ootk16';
  const OOTK_KEYS=['op1','op2','op3','op4','op5'];
  const firstNonempty=(...values)=>values.find(v=>Array.isArray(v)&&v.length)||[];
  const cardName=c=>c&&(c.name||c.n||c.cardName)||'未記錄';
  const orientation=c=>c&&typeof c.ootkInverted==='boolean'?(c.ootkInverted?'inverted':'upright'):c?.physicalOrientation||null;
  const OOTK_RULES={
    inference:'不能證實不等於不能判讀。每一有效輪次須提出原題的方向性推論、最強支持與反證，再說明如何延續、加強、削弱或改寫前輪；未知只標示具體限制，不是停止分析的理由。',
    attribution:'無明確第三方代表牌綁定時，Queen或其他宮廷牌只能先讀為互動場域、態度模式、關係品質或外部人物力量，不能直接指認為題中某人；仍可由多輪不同作用收斂對方態度的方向性模型，明標推論與歸屬信心，不宣稱已知其內心。',
    dignity:'strengthen、friendly、weaken衡量本義作用增強、協調或削弱，不是吉凶票數；Devil增強先讀物質力量、誘惑或依附，歸屬須有上下文，不能直接判某人性慾或吸引。neutralizedByContraryFlanks=true時兩側影響抵銷，不再把左右增削各計一票。',
    orientation:'physicalOrientation、ootkInverted、significatorInverted是同一實體朝向的別名，每輪每張只記一份。Book T倒置不改牌義、不套RWS逆位、不當負面證據；追蹤它對面向與合法計數方向的實際影響，第四輪原稿從首張環牌依發牌方向計數，不受中央代表牌倒置改向。',
    source:'本次coreMeaning、wellDignified、illDignified、correspondence優先於一般RWS聯想。戀人先讀靈感及由此推動的動機行動，惡魔先讀物質力量與誘惑，死神先讀時間及非自願轉變。女祭司先讀變化、交替、增減與波動，未知變數須與同輪計數、配對、尊貴及生命樹落點整合，不能用女祭司＝不知道停止第五輪。',
    independence:'計數跳轉不當成元素相鄰；計數鏈、keyCards與同一鏈的ringCountingPath是同一觀測；pairs與ringPairing也是同源別名。代表牌追蹤、計數故事中的尊貴及完整尊貴表是同一資料的不同閱讀視圖，不額外加權。多數、元素統計及同牌重現可描述主題，不能當額外獨立支持。不得跨輪把牌直接拼成新牌句；先各輪成判，再合成各輪作用變化。',
    timing:'五輪是程序功能及發展層次，不是五個月份或固定日數。castTimestamp只是起局紀錄；計數值、步數、36環牌及十分度對應不是實算時間窗，沒有明示計算時窗就說本盤不能給曆日。',
    ring:'第四輪是倒數階段的完整故事鏈：核對全部36張外圈順序、所有合法計數節點、18對配對、每個實算尊貴及Book T多數。主線從計數故事及配對故事各自建立，再比較一致與衝突；配對與計數若相反，先辨領域、角色與作用層次，再交代哪個條件較能決定本題。說出起因、推進、轉折、代價與未解張力，不能只挑戀人、聖杯二、皇后或惡魔。節點數依本次實算，不補造15個節點。',
    convergence:'第五輪須用落點、代表牌狀態、完整計數與配對及尊貴收斂結果條件、剩餘阻力、可持續性。第一輪主線未定只作背景或輔證，不單獨支撐最終主判；其他有效輪次照常閱讀。'
  };
  function ootkLayerEvidence(key,op,context={}){
    const spec=OOTK_LAYER_SPEC[key]||{index:null,stage:key,questionRole:'依本次原生操作回答原題。'};
    const valid=op&&op.valid===true&&!op.abandoned;
    let domain=null;
    if(key==='op1')domain={kind:'pile',value:op.activePile||null,meaning:op.domainMeaning||null,mainLineValidation:op.mainLineValidation||null};
    else if(key==='op2')domain={kind:'house',value:op.activeHouse||null,meaning:op.domainMeaning||null};
    else if(key==='op3')domain={kind:'sign',value:op.activeSign||null,signTrump:op.signTrump||null,expectationNote:op.expectationNote||null};
    else if(key==='op4')domain={kind:'ring',ringSize:op.ringSize||null,methodNote:op.methodNote||null};
    else if(key==='op5')domain={kind:'sephirah',value:op.activeSephirah||null,label:op.sephirahZh||null,meaning:op.sephirahMeaning||null,methodNote:op.methodNote||null};
    const counts={
      activeCards:arr(op&&op.activeCards).length,
      keyCards:arr(op&&op.keyCards).length,
      countingSteps:firstNonempty(op?.ringCountingPath,op?.countingPath).length,
      pairs:firstNonempty(op?.ringPairing,op?.pairs,op?.ringPairs).length,
      dignities:arr(op&&op.dignities).length,
      structuralObservations:arr(op&&op.bookTMajorities&&op.bookTMajorities.observations).length
    };
    const mainValidation=op&&op.mainLineValidation,mainValidationStatus=mainValidation&&typeof mainValidation==='object'?mainValidation.status:mainValidation;
    const pendingMain=(mainValidation!=null||(key==='op1'&&context.procedureProfile==='liber78_validation'))&&![true,'confirmed','accepted','verified','not_required','not-applicable'].includes(mainValidationStatus);
    return {operation:key,index:spec.index,stage:spec.stage,questionRole:spec.questionRole,valid:!!valid,readingStatus:!valid?'not-readable':pendingMain?'context-mainline-pending':'eligible',domain,counts,
      readingRole:spec.questionRole,readingPriority:!valid?'withheld':pendingMain?'background-and-corroboration':key==='op4'?'full-story-integration':key==='op5'?'result-convergence':'development',
      evidenceStrength:!valid?'withheld':pendingMain?'procedurally-valid-mainline-unconfirmed':'eligible-symbolic-evidence-not-empirical-certainty',
      allowedInference:valid?'方向性推論；人物歸屬未定時標示為關係場或事件場，不冒稱客觀事實':'只述程序狀態，不補造該輪結論',
      mustAnswer:['本輪對原題新增什麼信息','最強支持鏈與最強反證','代表牌位置、面向、計數及尊貴如何改變','對前輪主判的影響與成立條件'],
      requiredContribution:['本輪針對原題新增的一個具體判斷','本輪最強支持鏈','本輪最強反證或限制','本輪如何承接、修正或推翻前一輪','本輪可判到哪一層及不能越界的部分']};
  }
  function ootkSignificatorState(key,op,sig){
    const cards=arr(op.activeCards),at=cards.findIndex(c=>sig&&c.id===sig.id),card=at>=0?cards[at]:null;
    const path=firstNonempty(op.ringCountingPath,op.countingPath),pairs=firstNonempty(op.ringPairing,op.pairs,op.ringPairs);
    return {operation:key,id:sig?.id??null,name:cardName(card||sig),present:!!card,
      activePosition:at<0?null:at,positionScope:key==='op4'?'center; outer-ring positions 1..36':'active stack positions 0-based',
      physicalOrientation:orientation(card),physicalFacing:card?.physicalFacing||null,countDirection:op.countDirection||null,
      countingPositions:path.filter(p=>card&&p.cardId===card.id).map(p=>p.position),
      dignities:arr(op.dignities).filter(p=>card&&(p.cardId===card.id||p.card===cardName(card))),
      surroundingCards:key==='op4'?[]:card&&cards.length>1?[cards[(at+cards.length-1)%cards.length],cards[(at+1)%cards.length]].map(c=>({id:c.id,name:cardName(c),physicalOrientation:orientation(c)})):[],
      pairing:pairs.filter(p=>card&&[p.left,p.right,p.card1,p.card2].some(c=>c?.id===card.id)),
      orientationEvidenceId:key+'/card/'+(sig?.id??'unknown')+'/physical-orientation',
      orientationPolicy:OOTK_RULES.orientation,
      scope:key==='op4'?'中央代表牌沒有外圈實體鄰牌；不虛構元素尊貴。':'只追蹤本輪實際代表牌，不以重現次數增加證據權重。'};
  }
  function ootkIntegrity(context,operations){
    const errors=[],missing=[],stop=context.procedureStatus?.abandonedAt||context.abandonedAt;
    let previous=true;
    for(const key of OOTK_KEYS){
      const entry=operations.find(p=>p.operation===key),op=entry?.data;
      if(!entry){previous=false;missing.push(key+'：操作未記錄');continue;}
      if(!previous)errors.push(key+'：操作順序不連續');
      if(stop&&Number(key.slice(2))>Number(String(stop).replace('op','')))errors.push(key+'：停止後出現後續資料');
      if(!entry.valid||entry.abandoned)continue;
      const cards=arr(op.activeCards),path=firstNonempty(op.ringCountingPath,op.countingPath),pairs=firstNonempty(op.ringPairing,op.pairs,op.ringPairs);
      for(const [label,rows]of [['activeCards',cards],['countingPath',path],['keyCards',arr(op.keyCards)],['pairs',pairs],['dignities',arr(op.dignities)]])if(!rows.length)missing.push(key+'：'+label+'缺漏');
      if(!op.bookTMajorities)missing.push(key+'：Book T多數資料缺漏');
      if(!Number.isInteger(context.significator?.id))missing.push(key+'：代表牌身分未記錄');
      else if(cards.length&&!cards.some(c=>c.id===context.significator.id))errors.push(key+'：活躍牌沒有代表牌');
      if(cards.length&&cards.every(c=>Number.isInteger(c.id))){
        const ids=cards.map(c=>c.id);
        if(new Set(ids).size!==ids.length||ids.some(id=>id<0||id>77))errors.push(key+'：牌號重複或超界');
        if(path.some(p=>!ids.includes(p.cardId)))errors.push(key+'：計數節點引用未發出的牌');
        if(arr(op.keyCards).some(p=>!ids.includes((p.card||p).id)))errors.push(key+'：keyCards引用未發出的牌');
        if(pairs.some(p=>[p.left,p.right,p.card1,p.card2].filter(Boolean).some(c=>!ids.includes(c.id))))errors.push(key+'：配對引用未發出的牌');
      }else if(cards.length)errors.push(key+'：牌號必須是0至77的整數');
      for(const c of cards){
        if(typeof c.ootkInverted==='boolean'&&c.physicalOrientation&&orientation(c)!==c.physicalOrientation)errors.push(key+'：朝向別名矛盾 '+c.id);
        if(!c.coreMeaning||!c.wellDignified||!c.illDignified)missing.push(key+'：Book T牌義缺漏 '+(c.id??cardName(c)));
      }
      const actualSig=cards.find(c=>c.id===context.significator?.id);
      if(actualSig&&typeof op.significatorInverted==='boolean'&&orientation(actualSig)&&op.significatorInverted!==(orientation(actualSig)==='inverted'))errors.push(key+'：代表牌倒置別名矛盾');
      if(key==='op4'&&cards.length){
        if(op.ringSize!==36||cards.length!==37||pairs.length!==18)errors.push('op4：必須為中央代表牌加36張環牌及18對配對');
        if(Array.isArray(op.ringCards)&&(op.ringCards.length!==36||JSON.stringify(op.ringCards.map(c=>c.id))!==JSON.stringify(cards.filter(c=>c.id!==context.significator?.id).map(c=>c.id))))errors.push('op4：外圈牌記錄不符');
        if(arr(op.ringCountingPath).length&&arr(op.countingPath).length&&JSON.stringify(op.ringCountingPath)!==JSON.stringify(op.countingPath))errors.push('op4：計數別名資料不一致');
        if(arr(op.ringPairing).length&&arr(op.pairs).length&&JSON.stringify(op.ringPairing)!==JSON.stringify(op.pairs))errors.push('op4：配對別名資料不一致');
      }
    }
    return {version:OOTK_READING_VERSION,status:errors.length?'invalid':missing.length?'partial':'complete',errors,missing,scope:'只驗證傳輸結構及資料範圍，不量測占卜準確率。'};
  }
  function ootkOutputContract(d){
    return {version:OOTK_READING_VERSION,expectedLayers:d.layerEvidence.filter(p=>p.valid).map(p=>p.operation),
      incompleteLayers:d.notCompleted,integrity:d.integrity.status,
      compositionMode:d.completed.length===5?'full-five-layer':d.completed.length?'partial-layered':'procedure-only',
      evidenceAnchors:d.operations.filter(p=>p.valid===true&&!p.abandoned).map(p=>{const op=p.data,card=id=>arr(op.activeCards).find(c=>c.id===id);return {operation:p.operation,significator:cardName(d.significator),cards:arr(op.activeCards).map(cardName),countingCards:Array.from(new Set(firstNonempty(op.ringCountingPath,op.countingPath).map(n=>cardName(card(n.cardId))))),pairs:firstNonempty(op.ringPairing,op.pairs,op.ringPairs).map(z=>[cardName(z.left||z.card1),cardName(z.right||z.card2)])};}),
      requiredSections:d.completed.length?['直接回答原題','五輪逐層判讀（各輪新增信息、依據、反證及改判）','五輪合成最可能傾向','次可能傾向','最強支持鏈','最強反證','成立條件','推翻條件','時間（有實算窗才給，否則明說本盤不能給）','可執行行動','已知／推論／未知界線及信心來源']:['程序停止或缺項說明','現實釐清與可逆行動（非本輪占斷）'],
      answerRule:d.completed.length?'前段先給有效盤面最支持的方向性推論；「不能證實」「只能現實驗證」「未知」可以交代限制，但不能充當主答案。若證據相持，指出相持的兩個具體方向及分歧來源，不強造優勢。未完成五輪時明說範圍，不冒稱已得最終結果。':'本次沒有有效可讀輪次，只能說明停止程序、缺项與現實釐清；不得從無效牌面推論結果。這個例外不能套用到有有效盤面的情況。',
      layerRule:'每輪以具體判斷開頭，引用本次實際中文牌名及本輪落域、計數故事與配對／尊貴作用，不能只泛稱「計數支持」「尊貴受限」。至少連結兩張實際牌或一個實算結構；第四輪交代至少三個實際計數節點（鏈較短則全部）及一對實際配對的故事關係，毋須逐項抄36牌。每輪交代代表牌狀態如何影響讀法。新增信息可以是推翻前輪或辨認同一阻力，不能為追求差異補造事件。',
      ringRule:OOTK_RULES.ring,convergenceRule:OOTK_RULES.convergence,confidenceRule:'以不同作用的收斂、反證強弱及角色歸屬描述信心；資料多、五輪完成或同牌重現不代表高置信或可換算百分比。'};
  }
  function ootk(raw){
    const d=raw.ootkData||raw,ops=d.operations||{},keys=OOTK_KEYS;
    if(Object.keys(ops).some(k=>!keys.includes(k)))throw Error('未知的OOTK操作編號');
    const operations=keys.filter(k=>ops[k]).map(operation=>({operation,valid:ops[operation].valid,abandoned:!!ops[operation].abandoned,data:copy(ops[operation])}));
    const completed=operations.filter(x=>x.valid===true&&!x.abandoned).map(x=>x.operation),notCompleted=operations.filter(x=>x.valid!==true||x.abandoned).map(x=>x.operation);
    const context=Object.fromEntries(['sourceProfile','sourceContract','method','procedureProfile','methodRules','countRule','significator','questionType','castTimestamp','predeclaredBindings','procedureStatus','validityPolicy','interpretationPolicy','numericPolicy','divinationValidity','timingWindows'].filter(k=>d[k]!==undefined).map(k=>[k,copy(d[k])]));
    const layerEvidence=keys.filter(k=>ops[k]).map(k=>ootkLayerEvidence(k,ops[k],context));
    const integrity=ootkIntegrity(context,operations);
    if(integrity.errors.length){const err=Error('OOTK資料結構不一致：'+integrity.errors.join('；'));err.code='OOTK_DATA_INVALID';err.integrity=integrity;throw err;}
    for(const entry of operations){const layer=layerEvidence.find(p=>p.operation===entry.operation);for(const k of ['readingRole','readingPriority','evidenceStrength','allowedInference','mustAnswer'])entry.data[k]=copy(layer[k]);}
    const result={version:OOTK_READING_VERSION,status:operations.length?'recorded':'not-started',context,operations,completed,notCompleted,layerEvidence,integrity,
      significator:copy(context.significator),significatorTrajectory:operations.map(p=>p.valid===true&&!p.abandoned?ootkSignificatorState(p.operation,p.data,context.significator):{operation:p.operation,readingStatus:'not-readable',reason:'本輪未形成有效占斷，不解讀其代表牌狀態。'}),
      layerContract:{
        version:OOTK_READING_VERSION,
        perLayerRule:'每一個完成且有效的操作都必須對原問題新增可辨識的判斷；不得只列牌義、程序或把五輪壓成一句總結。',
        synthesisRule:'五輪完成時，先逐輪成判，再合成最可能方向、次可能方向、最強反證、會推翻主判的條件與信心來源；不得以吉凶張數或單一輪次投票。',
        unresolvedRule:'未知只限制其所屬層次的角色歸屬或確定度，不得把其他已可判斷的層次一起寫成未知；「無法證實」不能成為停止解讀的理由。',
        thirdPartyMindRule:'若原題問第三方看法、好感、意願或心意而沒有明確第三方代表牌綁定，不能宣稱已證實其內心；仍須依五輪收斂提出方向性模型，將可歸屬者標為「較支持的推論」，無法歸屬者標為關係場／互動場訊號，並交代反證與信心。',
        firstOperationRule:'mainLineValidation未確認時只降低所屬輪次作為主判核心的權重；第一輪未定不抹除後續有效輪次，不可因此把整盤降成無答案。',
        noCalendarMapping:'五輪是操作層次，不是五個月份，也不是固定五個現實事件。',
        rules:OOTK_RULES
      },
      policy:'未完成、無效與放棄的輪次不冒稱已完成；不代做使用者尚未操作的輪次。完成輪次必須逐層產生資訊，再跨層整合；未知只降低對應層次的歸屬與信心，不抹除其餘有效訊號。'};
    result.outputContract=ootkOutputContract(result);return result;
  }
  // Deterministic reading materialization: no nested prose references, no
  // generic metadata filter, no clipping, and no algorithm or chart mutation.
  function ootkToPrompt(d){
    const lines=[],add=(title,value)=>lines.push('【'+title+'】\n'+(typeof value==='string'?value:JSON.stringify(value)));
    add('OOTK成稿契約',d.outputContract);add('OOTK讀法與推論界線',Object.values(OOTK_RULES).join('\n'));
    add('本次程序完成範圍','已記錄 '+d.operations.length+'／5 次操作；有效可讀 '+d.completed.length+' 輪。'+(d.completed.length===5?'五輪已完成，須逐層判讀後合成。':'本輪不能提供完成五次操作的結論；只讀已通過的有效輪次，無效牌面不解讀。'));
    add('本次程序版本、代表牌與發牌前綁定',d.context);add('五轮逐層閱讀資料完整性',d.integrity);
    add('代表牌五輪狀態追蹤',d.significatorTrajectory);
    const profiles=new Map();
    for(const entry of d.operations.filter(p=>p.valid===true&&!p.abandoned)){for(const card of arr(entry.data.activeCards).concat(arr(entry.data.openingCards).map(p=>p.card))){if(card?.id!=null&&!profiles.has(card.id))profiles.set(card.id,Object.fromEntries(['id','name','sourceProfile','kind','suit','element','rank','number','bookTTitle','coreMeaning','wellDignified','illDignified','sephirah','world','decan','correspondence','countValue'].filter(k=>card[k]!==undefined).map(k=>[k,card[k]])));}}
    add('本次Book T完整牌義底稿（僅靜態牌義共用，動態狀態逐輪分列）',Array.from(profiles.values()));
    const manifests=[];
    for(const entry of d.operations){
      const op=entry.data,layer=d.layerEvidence.find(p=>p.operation===entry.operation),path=firstNonempty(op.ringCountingPath,op.countingPath),pairs=firstNonempty(op.ringPairing,op.pairs,op.ringPairs);
      add(entry.operation+'・'+layer.stage+'・閱讀任務',layer);
      if(!layer.valid){
        add(entry.operation+'程序停止紀錄（不解讀無效牌面）',Object.fromEntries(Object.entries(op).filter(([k])=>!['cards','drawn','selectedCards','activeCards','ringCards','keyCards','countingPath','ringCountingPath','pairs','ringPairing','ringPairs','dignities','bookTMajorities','openingCards','openingDignities'].includes(k))));
        const manifest={operation:entry.operation,...layer.counts,readingEligible:false};manifests.push(manifest);add(entry.operation+'本輪資料結束與數量核對',manifest);continue;
      }
      const scalar=Object.fromEntries(Object.entries(op).filter(([k])=>!['activeCards','ringCards','keyCards','countingPath','ringCountingPath','pairs','ringPairing','ringPairs','dignities','bookTMajorities','openingCards','readingRole','readingPriority','evidenceStrength','allowedInference','mustAnswer'].includes(k)));
      add(entry.operation+'落域、方向與程序紀錄',scalar);
      const row=c=>({id:c.id,name:cardName(c),element:c.element,physicalOrientation:orientation(c),physicalFacing:c.physicalFacing});
      add(entry.operation+'全部活躍牌（依實體排列順序）',arr(op.activeCards).map((c,i)=>({position:i,...row(c)})));
      if(entry.operation==='op4')add('op4全部36張環牌（中央牌另列，位置1至36）',arr(op.ringCards).length?op.ringCards.map((c,i)=>({position:i+1,...row(c)})):arr(op.activeCards).filter(c=>c.id!==d.significator?.id).map((c,i)=>({position:i+1,...row(c)})));
      if(arr(op.openingCards).length)add('四堆翻面初示牌及YHVH堆尊貴',op.openingCards);
      // Resolve card meanings onto every count node. The AI never has to chase
      // an indirect shared-fragment ID to obtain the main-line semantics.
      add(entry.operation+'完整計數故事（按節點順序，不截取首尾）',path.map((p,i)=>{const c=arr(op.activeCards).find(c=>c.id===p.cardId);return {node:i+1,...p,coreMeaning:c?.coreMeaning||null,wellDignified:c?.wellDignified||null,illDignified:c?.illDignified||null,dignity:arr(op.dignities).filter(z=>z.cardId===p.cardId||z.card===cardName(c))};}));
      add(entry.operation+'全部keyCards與計數位置（與計數故事同源）',arr(op.keyCards).map(p=>({position:p.position,...row(p.card||p)})));
      add(entry.operation+'完整配對故事（與ringPairing同源，只讀一次）',pairs.map((p,i)=>({...p,pair:i+1,left:p.left?row(p.left):null,right:p.right?row(p.right):null})));
      add(entry.operation+'全部實算元素尊貴（實體鄰牌，非跳點或配對）',op.dignities||[]);
      add(entry.operation+'Book T多數及同階完整觀察',op.bookTMajorities||null);
      const manifest={operation:entry.operation,...layer.counts,ringSize:op.ringSize??null};manifests.push(manifest);add(entry.operation+'本輪資料結束與數量核對',manifest);
    }
    add('OOTK五輪資料結束與完整性核對',manifests);
    return lines.join('\n\n');
  }
  // The temple register stores text features. A marker alone cannot tell
  // whether a date is favourable or even whether a clause has been negated.
  const categoryHints={supportive:'有利字眼',caution:'有提醒或阻力',conditional:'有條件字眼',
    limited:'有範圍限制',waiting:'涉及先後或等待',effort:'須留意主動作為',harmony:'提及和合',assistance:'提及協助'};
  function oracleFeatureText(row){
    const tokens=arr(row.traditionalTimingTokens);
    return arr(row.textFeatureTags).map(t=>categoryHints[t]).filter(Boolean)
      .concat(tokens.length?['時間字「'+tokens.join('、')+'」未標明吉凶或日期']:[]).join('、')||'只確認有此欄，無可判方向的摘要';
  }
  // Editorial paraphrases keyed to the verified supplement edition, not
  // generic replacements for an identically numbered poem from another temple.
  const supplementNotes={
    2:{求財:'前段財源較旺，後續未必持續。',功名:'有再試而成的意思，提到秋天，不能據此斷定哪天上榜。',經商:'交易有利，能否持續進帳還要分開看。',移居:'對搬遷持保留態度。',失物:'要及早仔細尋找，拖久較難找回。',出外:'春夏與秋冬分開看，前者較有利。'},
    5:{求財:'財的部分有阻力，要等時機。',經商:'開始有利，後面另有他人幫助的意思。',移居:'遷居較不利。',失物:'仔細找仍有希望，久拖不利。'}
  };
  /* 2026-12-26 六十首籤詩的白話與順逆：逐首照原詩四句直譯，只把字面說清楚，不添故事；順逆 -2 到 2 依整首詩的語氣，附記另看。 */
  const ORACLE_PLAIN={1:[2,'太陽一出來，風和雲都散了；前面是一條大路，照著走就平安順利。'],2:[1,'現在是花要開還沒開的時候；等春天真的到了，一開就擺脫眼前的塵埃。'],3:[1,'心要拿定，不要慌；你的份會有，跟人和氣慢慢累積，時候到了會遇上真正的好東西。'],4:[2,'風平浪靜，船可以開了，又是中秋月圓；不必多煩惱，福氣會到家裡。'],5:[-1,'怕前面情況會變，要趁早打算；先守著就不會有大事，自有貴人護著。'],6:[-2,'風雲起了，雨下個不停，多少會受損傷；這件事很難談攏，還可能有人要離開。'],7:[2,'雲散了，月亮出來，看得清清楚楚，不用再猶豫；姻緣有定數，和氣做事都能成。'],8:[2,'稻子眼看就熟了，這件事兩邊都能圓滿；安心回家坐，家人歡喜團圓。'],9:[-1,'龍和虎一起走在深山，各有各的打算，不必一直回頭看；走到後來，彼此可能就不相干了。'],10:[-2,'花開了，結的果卻枯掉一半，今年的力氣多半白費；太陽都要下山了，先別往前衝。'],11:[1,'雞一聲一聲啼，天慢慢要亮；先等過最暗的那幾個時辰，雲開月出就平安。'],12:[1,'江上的風浪漸漸平了，現在可以安心往前；會有貴人扶一把，脫離凶險。'],13:[-2,'正碰上不順的關口，用盡心機也停不下來；求神也難過，就像逆水把船推上高灘。'],14:[1,'事情慢慢會清楚，花開花謝終究結了果；放寬心等月圓，就會看到平安。'],15:[0,'姜太公八十歲才遇到文王；眼前急著要的先不要問，守著，等運通。'],16:[-1,'不必一直求，心機用盡還是停不下來；規矩像爐火一樣不講情面，照規矩來。'],17:[0,'舊的心結一層層還沒放下，幸好沒有拖累到自己；要小心、多做好事，等時機對了才談得攏。'],18:[1,'往前看得到位子和財；遇到貴人就多得利，和氣相處，彼此都清楚。'],19:[0,'富貴有定數，心太高反而耽誤自己；先回到原來熟悉的路，雲開月出自然分明。'],20:[-1,'前途還不如意，事情糾纏在一起；兩邊都要防損失，先退一步，不必嘆氣。'],21:[1,'別人的大難不會落到你身上；紅日當空一直照著，還會有貴人到家裡來。'],22:[1,'像姜太公晚年才成家業，月亮照得四海明亮；守得住清苦，茅屋裡也百事順。'],23:[-1,'想渡長江，江水又寬又茫，運還沒通；手裡雖然拿著釣線，只怕魚和水碰不到一起。'],24:[1,'月亮照亮四海，前途看得到太平；浮雲散了就沒事，禍患不會上身。'],25:[0,'不必白白操心，一直求神問卜也是多餘；等該過的日子過了，事情自己會清楚。'],26:[2,'已經選出第一枝牡丹，要折就趁現在，別遲疑；凡事像逢春，正是時候。'],27:[1,'放寬心自在過日子，家裡平安沒有煩憂；錢財自然會有，凡事無傷，不用強求。'],28:[-2,'現在不是做這件事的時候，老虎落到平地反被狗欺；路遠水長，要多想想。'],29:[0,'枯木可惜還沒等到春天，生機先藏在暗處；放寬心守到風霜退去，再還你一片天地。'],30:[-1,'月亮慢慢圓了，過了就要防它缺；換個做法往前走，不然只是多費力氣。'],31:[2,'綠柳青青正是時候，放手去闖；花開結果不凋謝，福氣會到家裡。'],32:[-1,'龍和虎在門前鬥，這件事兩邊一定互相牽連；好好的黃金忽然變成鐵，再去求神也沒有用。'],33:[1,'想渡長江水又寬，把船穩住就沒遇上風；先在家裡用心準備，看著看著魚和水就會相逢。'],34:[1,'險峻的高山快走完了，別嫌這條路一重又一重；等到花漸漸開，長蛇也會變成龍。'],35:[1,'這件事不必費心機，會怎麼變自然會知道；往前走看得到和合，漸漸脫身見到太平。'],36:[2,'福像東海、壽像山，何必一直嘆苦；自然遇到大吉，守分就平安。'],37:[2,'運勢正得意，身分會有變化，對你都有益；往前走沒有難事，下定決心就順利。'],38:[1,'名聲在中央顯出來，不用求，心自然安；日子早晚過去，得意就在這中間。'],39:[0,'想一步登天，先退一步看看；放寬心坐著等，會遇到貴人扶你。'],40:[2,'有富貴也有位子，家門有光彩；這中間不會有損失，夫妻百年歡喜相隨。'],41:[1,'走到這裡實在難推託，心裡還在徘徊；雞犬相聞代表消息近了，姻緣是早就結下的。'],42:[-2,'過了一重江又是一重山，往前的路又難；換別的方式求也過不去，是非到頭來還不得安寧。'],43:[0,'一年做事急得像飛，放寬心，也不要遲疑；貴人還在千里外，消息要到月中才慢慢知道。'],44:[1,'像走在路上的客人，前面多有得利，何必兩邊懷疑；中間雖要防進退，月亮一亮就走運。'],45:[2,'花開了，現在已經結成果，富貴能到老；不同的人會聚在一起，不必煩惱。'],46:[2,'功名得意，前途安穩；若遇上一輪明月照著，十五團圓，光滿天。'],47:[1,'不必一直問神，自己心裡就有好辦法；看看這個月中旬，壞事會脫開，化成好事。'],48:[-1,'做的事還沒有得到認同，雲遮著月亮，朦朦朧朧；心裡想往前走，只怕運還沒通。'],49:[0,'話聽得再多也不要全信，現在還沒到動的時候；暗地裡終會得到明白的消息，不必一再重問。'],50:[0,'發了誓就不要三心二意，看得到前面的好消息；這東西本來是鐵，也能鍊成金，要時間。'],51:[0,'東西南北都不好走，眼前這件事正要擔起來；拿定主意別煩惱，家裡自然平安。'],52:[1,'功名事業多半看天，不必一直懸著心；若問快還是慢，風雲際會就在眼前。'],53:[2,'來問心裡的事，做好事的人家會有餘慶；財和喜都會來，不久喜氣滿門。'],54:[0,'孤燈一盞，夜很深，安靜守著，事情會慢慢成；暗地裡做的好事會有結果。'],55:[-1,'進或退都還說不準，眼前暗暗的，還不完整；珠玉藏得很深還沒顯出來，想得再多也是空。'],56:[-1,'像病中還在苦苦操心，到底沒有落到好處；過去的就不必回頭問，心裡的事會慢慢消磨掉。'],57:[1,'心要拿定，不要慌，前途清吉，正得時運；中間沒有大事，還會遇到貴人，安穩過日子。'],58:[-1,'蛇想變成龍，只怕運還沒通；像久病的人先放寬心坐著，別人話再多也不要聽。'],59:[1,'有心去做就別遲疑，求名正是時候；這件事能成、能聚在一起，錢財也會跟來。'],60:[0,'月亮本來又亮又清，偏偏浮雲遮著；先在家裡用心，請能主事的人來分理就有益處。']};
  /* 2026-12-26 六十甲子籤的傳統解曰（逐項短語，民間通行本；逐首對過台東東海龍門天聖宮公開的版本）。只收一般人會問的十八項；疾病、孕產兩項不收，鬼怪字眼改成平常話。 */
  const ORACLE_NOTE_KEYS=["凡事","作事","家事","家運","婚姻","求財","功名","歲君","出外","經商","來人","移居","失物","官事","築室","月令","尋人","遠信"];
  const ORACLE_NOTES={1:'大吉昌|難成，成者大吉|無憂|平安大吉|允成|先大進，後小利|望後有成|清吉|平安|如意|月光在|得安|在東急尋能還|理斷分明|清吉光明|遂意|得回|速至',2:'春天到|春成美，冬不佳|必得進益|福祉茂盛|永偕伉儷|如泉湧，先有後無|二次成，秋進連中|中和|春夏好，秋冬呆|大吉利市|南方|平平，不可|謹尋在，遲者無|完局|大吉|不畏|南方|春天到',3:'吉|二次成|餘興且喜|和氣，後得祥瑞|大吉|後遇貴人大興|後科連登，尾有|安和|向南方遇貴人|先利平，後大財|立即到|得安|月光必在|不畏，破財，完局|大吉|漸得春風|得回|守候佳音',4:'不須多憂慮|有成|綿綿齊輝|大獲吉昌|和諧，月半成|在家好，出外凶|顯祖榮宗|平安|求財求事如意|大吉利|即到|可慶|月光在|破財，求貴人解|門庭興旺|好|快遇|遲到',5:'待時機|顛倒，前凶後吉|有貴人，團圓|先不順，後吉祥|多口舌，不吉|以待時來，不吉|必遇，防徼|平安|下半年好|先利，後遇貴人|遲後到|不好|謹尋在，遲即無|被官欺，后完明|不吉|淡淡|待慢|必阻遲至',6:'待望|不成局|家庭相爭|有怪必防|不宜|空有|難望|破財，二七月令不吉|無貴人|財本耗散|月光即到|且慢|運如此，路難逢|了錢，拖尾|不順|不遂|遲遇|無望',7:'後成|月光成|冒險，平安|漸漸平安|皆由天註定|有成|少有成，老無|好|滿路異香|成者大吉|月中到|不吉|月光在，月暗無|破財，完局|月中好|淡淡|月中遇|可喜',8:'和者得，不和失|先難後興|進益團美|平安|成，大吉，兩全其美|下半年好，家利|二次得進|和氣|不可|有利必得|速到|大吉|速尋必在|二次完明，了財|居中，鼓員固美|破財，下年不畏|速至|速至',9:'謹慎|守己安分|無有際會|不安寧，難安|不可|無益|不取|不吉|不可|了錢|未日到，半月到|不佳|難尋|不可，破財|且慢也可|破財有口舌|漸回|無望',10:'拖尾，難解難脫|難成|恐防短壽|難安|不可，難成|上半年空破財|枉費，難得|不順|不可|不好，了錢|月底間|不允|難尋|大了錢，不好|不順|難通|月尾回|難至',11:'且看子丑寅|難成|恐防短壽|難安|不可，難成|上半年空破財|枉費，難得|不順|不可|不好，了錢|月底間|不允|難尋|大了錢，不好|不順|難通|月尾回|難至',12:'月光好|進行有利|光耀門閭|漸安|可合成者吉|好運，得意|難得|順吉|有貴人扶|大吉|近日到|平正|急尋在，遲難尋|了錢，求貴人脫|慢即可|破財不遂|近日|速至',13:'不吉|先難後興|門庭起風波|人不安，不安寧|難合|有小人，下年無|費工，望後得進|淡淡，凶事不美|不可|失運|難望|不可|錢難尋，未日在|很不好|不順|正月至六月止|難，免望|音息魚沉',14:'大吉|決意成功|光前裕后，可喜|平安|成好|月光進，漸暗少|可喜|中和|不可，必得貴人|漸得|月尾到|吉|西方尋，月光在|破財後，完明|子孫永發其昌|頭破錢，後如意|月中至|速至',15:'大破財，求解和|難成|平平|平平|配偶慢成|晚即發|難就|先平後吉|慢日可行|漸且候時|月尾有|待時|緊尋得，遲者無|不吉，求貴人和|漸且退步|不遂|不可急|遲延',16:'防有風波|退步|恐防有變|不安寧，要有人幫忙解決|不合|春夏好秋冬呆|難得|浮沉|防險|難就，了錢|遲慢|不可|難尋，半月在|要守法|不可|了錢|遲慢|必有失音',17:'人害緊，和無事|先難後易|和為貴|居之則安|大吉|勤儉必得|多做好事必中|淡淡|辰巳日則可|平平|半月到|隨意|辰巳日在，難尋|和為貴，不和凶|不安寧|不畏，漸漸平安|待時|慢',18:'忍耐求和|貴人利，和氣成|圓滿進財|瑞氣盈庭|大吉|不多|有望|得利|有貴人提攜|大進利市|月光到|大吉|月光在|速和公判|祥氣盈庭|平安吉慶|在|佳音速報',19:'被人害，理終明|月光好|和而貴，犯相剋|不佳，可住平安|不成，由天註定|守機而作|難得|照舊|不可|難如意，守待時|月頭到|可|月光在，暗難尋|對自己不利|不可|桂候|暫待|將近就至',20:'了錢，拖尾，不合|無成|恐生孽物|要小心|難合|不得|科運無，難進中|坎坷|無運，不可|不就|半月到|不可|不得了工|拖尾破財|不得完美|要顧身體，難遂|延緩|音信沉沒',21:'貴人扶持|和大吉，散得失|門庭可恭可賀|必得吉昌|難成|先無後有|望後科|中和|緩有貴人|先難後吉|立即到|適宜大吉|可在|微殃，有貴人|必有餘慶|平后，有貴人，吉|在|速至有喜',22:'先呆，得貴人吉|先呆後吉|門庭吉慶|安居春風|和合|先微後進|晚可有進|順利|有貴人提攜，得利|有利益|月光到|好|月光在，月暗無|和合好|百事吉慶|不遂|慢至|音信慢至',23:'不可作，和者吉|遲緩|門庭失運，了錢|崎嶇不順|大吉|先失運，後有利|無望|順利|不可|顛倒|半月到|不佳，等待|尋不見|尾勝吉|不可，且慢|不遂|緩|音信無到',24:'緊和平，了錢工|月光即成|大進圓滿|平安|和合|少有|顯榮祖宗，恐有變|中和|先少利，後可得|無利|月光到|后即可以|月光在，月暗無|冒險，有貴人，好|漸且候，待日期|不遂|可回|佳音速至',25:'作可作，和者吉|慢成|平平|宅舍難居|不好難成|微利不吉|未就|中和|不可|新業差，舊業平|戌日到||己丑卯戌日在|宜和，多吃虧|不美，成者安|下半年平安|慢至|音信遲延',26:'春吉冬呆|春天可成|綿綿齊美|安居春風|成者好|財源廣進|朱衣點頭，及第|順吉|平安有，春滿載|逢春發無窮|月光到|平安|在東方，緊尋在|必和，必勝|逢春大吉|不遂，逢春如意|月前得回|源源而來',27:'無傷不用求|成功|團圓且喜|可得興旺|大吉|先輕後得|晚到|淡淡，未安|先呆後好|獲如意，後大利|難在|平安|在東方，緊尋在|必和，必勝|逢春大吉|不遂，逢春如意|月前得回|源源而來',28:'後成吉|難成|要小心|人作怪，恐風波|不吉|不得|無|平平|被人欺|呆人欺，難如意|難在|大不好|難尋|被官欺，大了錢|不可，不利|九不畏，防人欺|難得|魚沉消息',29:'待時|難成|平安， 家運　合家興旺||平平|新業差，舊業平|不就|平正|不可|須守安命不可|半月到|不吉|援尋，必在|拖尾|漸待開春|不遂|行人待|音信速至',30:'必定見重勞|難成|平安， 家運　合家興旺||平平|新業差，舊業平|不就|平正|不可|須守安命不可|半月到|不吉|援尋，必在|拖尾|漸待開春|不遂|行人待|音信速至',31:'得利|成功|瓜瓞綿綿|世世興旺|好結尾|用心即有|差人來報喜|大吉|大吉可進|大發資財|立即到|適其所哉|急尋可有|緊完局，了錢|好|不遂|必在|音信有回',32:'退卻|難得成功|恐有風波|多口舌|不吉|失利虧本|無望|中和，不遂|不可|了錢|寅辰日到|大不好|難尋|了錢拖尾|必退敗|不遂|寅辰日在|音信遲至',33:'不可急進|二次成功|門庭缺，後團圓|門庭興旺|大吉|漸有|望後科|平和|平安|安分待時|辰半月到|二次成吉|用心再尋|先呆後好|要把定，待後日|不安|半月在|音信遲延',34:'勤勞徐進|先呆漸漸成圓|門戶進益|險後漸得吉慶|晚成好|先呆後好|有望|未年得宜|平順|後有大財|辰半月到|不可|七八月尋必在|難完局，求貴人|宅運漸發|漸漸出運|遠行待時回|音信立至',35:'臨機應變|辰半月成好|寬守即好|風波漸消|難成，成大吉|遇呆人，漸很利|有小人，難進|未年得宜|平正|難得如意|辰半月到||難尋|命運蹉跎，破財|不順，不可|不遂|久回|守待可至',36:'亨通得自安|成者甚好|光輝門庭|吉星拱照|美滿大吉|黃金萬貫|誠心可進|平安|不可|萬商雲集|月光即到|兄弟和合者吉|尋在|了錢過後完局|福雙全，子孫旺|不遂|得至|速報佳音',37:'有錢，拖尾，平安|可成，有口舌|克振家聲|居之平安|好|漸有|望後科，身顯|平安|平正|峻發日新|立即到|好吉|難尋|破財，結局|清吉|漸好|盡心得回|佳音速至',38:'守己安分|晚成好，早無利|門庭光輝進益|恭順|成好|晚來好|真可喜|順利|必得利|後有大財|三日後到|可有喜慶|尋必在|誠心可了結，了錢|得意平安|平平|漸回|急至',39:'漸應|有貴人，好到尾|永獲吉慶|漸漸平安|成好，二次者成好|漸有|望後科|淡安|遇貴人|先平後利|難在||尋在|後有貴人|後好|不遂了財|難在|緩緩就至',40:'拖尾，了錢，漸吉|難得成功|大吉進益|五世其昌|美滿|有大進|指日高陞|平順|平安|有成|月光到||必在|了錢可安|壽命長，富貴至|不遂|得回|將近就至',41:'和者吉|難成|克振家聲|漸得平安|夙世結成雙|難，酉戌日即成|無|平和|東北方好|遲有利|戌日到||東北方酉戌尋在|勝局|九月以後好|不遂|慢至|酉戌日至',42:'了錢，過運|難成|門庭難合|不安|無望|無有益|不就|浮沉|不可|難有成就|半月到不到無|午年尾|難尋|不好，拖尾|不吉|多逢口舌|難在|雁杳魚沉',43:'候時過月半，貴人成|月半好|喜遇貴人|光輝門庭|平平|未遇時，月半合|不就，得意允進|起倒|不利|先無後有|月光到|不可|月光在|不畏|好|了錢|月半過有人報|中旬可至',44:'月光好|運至事成|志氣遠大|左右平安|中和|漸利益，亨可喜|必能得進|起倒|一路順風|大吉利市|月半到|大吉|月光在，寅辰在|了錢，月光完局|可居安樂|待時可安|月光在|速報好音',45:'以禮待人|月光好，難成|瓜瓞綿綿|福祉合亨|合姻緣，百年老|可得萬貫|晚成大器|平和|平正|舊業俊發，後呆|半月到|平平|歸，拖過，半月在|難完局，拖尾|居之即安|平安|慢回|慢慢即至',46:'大吉利|成好|福祉其昌|安居樂業|偕老|平平|得意與君顯|吉|有貴人好|利市三倍|月半有|好|月光有|破財，完局|得其所居|漸平安|月光在|月半就至',47:'先凶後好|二次即成|門閭得宜|門庭小吉|正好|輕|有，後科得進|淡安|先凶後吉|利市|月光到|正好|尋有，半月在|先凶後吉，半月完局|有合不畏|不遂|慢回|近日就至',48:'被人害，和者吉|難成，未日抽成|不合|不安寧，不安|不好|輕，無利|無|浮沉|不可向前|無財|半月到|不好|尋無望|未可|不可決定|失暗難通|難至|音息茫杳',49:'不和|未日辰日成好|門第大益|平常|口舌多難成|輕淡有利益|未遂，不可|浮沉|不可|夥不和者，無利|半月到|不可望|無|平後，拖尾，了錢|好|有口舌|慢回|音信慢至',50:'有公人求完，吉|難成|家庭進益|瑞氣滿門|難成，成者大吉|大吉，寶樹開花|無|吉|不可，慢即有大財|先平平，後大吉|月光到|好|急尋在，西尋|拖尾，去倒得失了錢|慢吉|漸春風好|速回|音信速至',51:'自守待運|勤成|門庭大益|門庭永昌|成好|冬天大吉，依舊好|後科|吉|不可|小利，在家好|月光到|不可|尋有|萬和|平平|不遂|時到則回|音信緩至',52:'慢成，大險|急成，遲者了錢|家庭大吉|到處有貴人|成好|浮沉|事業本由天|起倒|行遇主公|萬商雲集|立即到|平正|難尋，速尋在|有虛，破財完局|可以平安|平平，漸漸平安|漸回|音信立至',53:'大吉，有貴人|成好|進益無窮|禎祥福祉|成好，益夫旺子|積善大利|可得進|中平|好，利路亨通|萬利可得|月光到|平安|援尋|緊審和好，完者大吉|可好，瑞氣呈祥|平安|得回|速報佳音',54:'清吉，不用財|難成|望神保佑|門庭興旺|大吉|先無後有|善心有|淡淡|須靠自己|勿與人合夥|月尾到|好|緊尋在|和好，拖尾，得勝|大吉|平平，求神庇佑|祈求，自回|音信急至',55:'了工，無利益|難成|家庭多逢口舌|先凶後吉|不成|輕|等後科|安|無貴人|了錢|半月到|不宜|難尋|拖尾，了錢|難得平安|不遂有口舌|難|漸且待望',56:'小心為要|難成|門庭小吉|平常罔居|不可|空無|難望|頗安|在家待時|多勞辛苦|半月到|不好|半月在|拖尾，了錢|多逢疾病，不佳|不遂|信尚遠|音信耐候',57:'心意把定|成好|且喜進益|神仙扶持，平安|大吉||必中|淡淡|遇貴人提攜|小有成就|半月到|平安|難尋，謹尋有|宜求和解|平安|破財，平安|近日回|且候佳音',58:'不好，難成|未日抽，成好|漸待，莫得|不順|不吉|淡淡|未該得，不能進|平平|未日抽成|無利可求|己半月到|不可|尋在|反覆，恐生尚端|等待|破財，多逢口舌|辰日在|音信且待',59:'後吉得利|難成，成者好|百福百祿|門庭增輝|成好|慢好，有利益|有可得|平和|平安，後得財星拱照|先呆，後有利|半月到|好|半月在|中和，了錢，完局|吉|漸安|有著|佳音速報',60:'拖尾，了錢|成無益，犯官事|門庭平安|小吉|難得|淡有|望後科|方位要留意|不可|後來有得|月光到|不可|月光在|不畏|不合，按住|不遂|遠回|音信慢至'};
  // 籤上的老話：只在句子裡真的出現時才附上白話。
  const ORACLE_WORDS=[['呆','呆是不好'],['了錢','了錢是賠錢'],['拖尾','拖尾是會拖很久'],['緊','緊是趕快'],['月光','月光指月亮圓亮的那段日子'],['月暗','月暗指月底月初'],['望後','望後是農曆十五以後'],['完局','完局是事情了結'],['援尋','援尋是慢慢找'],['謹尋','謹尋是仔細找'],['了工','了工是白費力氣'],['沉','魚沉、雁杳是沒有消息'],['丑|卯|辰|未|酉|戌|寅|巳','子丑寅卯這類字指那一天的地支']];
  function oracleNote(number,name){const row=ORACLE_NOTES[number],i=ORACLE_NOTE_KEYS.indexOf(name);return row&&i>=0?row.split('|')[i]||'':'';}
  function oracleWords(text){return ORACLE_WORDS.filter(([k])=>new RegExp(k).test(text)).map(x=>x[1]);}
  function oracleTopics(question,categories,number){
    const q=String(question||''),profile=jyQuestionProfile(q),f=profile.facets||{};
    // Select the requested event, not an incidental participant like a boss,
    // family member or customer. Keep separate questions about distinct outcomes.
    const conditions=[
      [f.clinical||/生病|病情|復健|服藥|看醫生|健康/.test(q),'治病'],
      [f.legal||/訴訟|提告|官事/.test(q),'官事'],
      [f.lost||/遺失|失物|弄丟|尋回物品/.test(q),'失物'],
      [/求子|求兒|備孕/.test(q),'求兒'],[/懷孕|孕期|生產順利/.test(q),'六甲'],
      [/搬家|移居|搬去|搬到|搬回|搬遷|遷居|定居/.test(q),'移居'],
      [/上榜|筆試|口試|證照|升遷|升職|晉升|提拔|考試|錄取|功名|面試|升學|轉正|當上主管/.test(q),'功名'],
      [/生意|開店|攤位|營業|經商|賣場|業績|訂單|營收|銷量|出貨|客源|成交|創業|做買賣|網拍|進貨/.test(q),'經商'],
      [f.payment||isFinancialQuestion(q)||/調薪|加薪|薪資|薪水|獎金|分紅|收入|收款|到帳|入帳|年終(?!聚餐|晚宴|考核|尾牙).{0,8}(?:發|領|拿|錢|多少)/.test(q),'求財'],
      [/結婚|婚姻|求婚|婚約|婚事/.test(q),'婚姻'],
      [/遠信|回信|書信|回覆訊息|收到回覆/.test(q),'遠信'],
      [/尋人|(?:家人|孩子|小孩|親人|爸爸|媽媽|父親|母親|阿公|阿嬤|長輩|朋友).{0,6}(?:走失|失蹤|走丟|不見了)|找回(?:家人|親人|孩子)/.test(q),'尋人'],
      [/出國|旅行|出遠門|出差|出外/.test(q),'出外'],
      [/蓋房|建屋|築室|建房/.test(q),'築室'],
      [/農作|農耕|耕作|收成/.test(q),'耕作'],
      [/養魚|作塭|養殖/.test(q),'作塭'],
      [/魚苗/.test(q),'魚苗'],[/六畜|家畜|養牛|養羊|養豬/.test(q),'六畜'],
      [/捕魚|討海/.test(q),'討海'],[/航行|搭船|行舟/.test(q),'行舟'],
      [/求雨|何時下雨/.test(q),'求雨'],[/祖墳|墳墓/.test(q),'墳墓'],
      [/家運/.test(q),'家運'],[/月運|月令|這個月的運勢/.test(q),'月令'],
      [/歲君|年運|流年運勢/.test(q),'歲君'],[/來人|訪客|客人會來/.test(q),'來人']
    ];
    let names=conditions.filter(([ok])=>ok).map(([,name])=>name);
    // Health takes precedence over family, and a missing wallet is a lost item.
    if(f.lost&&!f.payment&&!/財運|賺錢|收入|薪水/.test(q))names=names.filter(x=>x!=='求財');
    if(/懷孕|備孕|求子/.test(q)&&!/症狀|治療|看醫生|藥|病情|住院|手術/.test(q))names=names.filter(x=>x!=='治病');
    if(names.includes('尋人')&&!/錢包|失物|遺失|弄丟|手機|手錶|鑰匙/.test(q))names=names.filter(x=>x!=='失物');
    if(!names.length&&/家人|家事|家裡|一家人/.test(q))names.push('家事');
    if(!names.length&&/工作|做事|作事|辦事|事業|計畫|計劃/.test(q))names.push('作事');
    // 字面沒有點到事項時，用題意判斷的主題去找對應的附記。
    if(!names.length){const t=profile.topic,own={love:'婚姻',missing:'尋人',lost:'失物',study:'功名',career:/錄取|升|考核|轉正/.test(q)?'功名':'作事',business:'經商',money:'求財',housing:/搬|租/.test(q)?'移居':'築室',abroad:'出外',family:'家事',health:'治病',legal:'官事'}[t];if(own)names.push(own);}
    if(!names.length&&/凡事|整體運勢/.test(q))names.push('凡事');
    return names.flatMap(name=>{
      const row=arr(categories).find(p=>p.name===name);
      if(!row)return [];
      const note=oracleNote(number,name),mine=root.JYOracleRegister?.profile==='DONGHAI_60_WITH_XIANGSHAN_5_POEM'&&supplementNotes[number]?.[name]||'';
      if(note)return [{name,present:true,note,words:oracleWords(note),detail:'籤上寫「'+note+'」'+(mine?'；意思是'+mine.replace(/。$/,''):'')}];
      return [{name,present:!!row.present,detail:row.present?((root.JYOracleRegister?.profile==='DONGHAI_60_WITH_XIANGSHAN_5_POEM'&&supplementNotes[number]?.[name])||oracleFeatureText(row)):'本版此欄空缺，不借用其他廟本。'}];
    });
  }
  function oracle(p){
    if(!p||!Number.isInteger(p.n)||!p.g||typeof p.p!=='string'||!p.sourceUrl)throw Error('籤詩原文、版本或出處缺漏。');
    const r=root.JYOracleRegister&&root.JYOracleRegister.get(p.n),normalize=s=>s.replace(/[\s，。；]/g,'');
    if(!r)throw Error('本籤的逐首覆核資料未載入。');
    if(p.g!==r.ganzhi||normalize(p.p)!==normalize(r.canonicalPoem)||p.sourceUrl!==r.poemSource)throw Error('籤號、干支、原詩或來源與本版不符，不套用同號解說。');
    return {number:p.n,ganzhi:p.g,poem:p.p,source:p.sourceUrl,sourceNote:p.sourceNote,version:root.JYOracleRegister.version,profile:root.JYOracleRegister.profile,lines:r.canonicalPoem.split(/[\n，。；]/).map(x=>x.trim()).filter(Boolean).map((text,i)=>({index:i+1,text,conditionWords:Array.from(text.matchAll(/若|如|待|須|莫|勿|免|且|但|方|到|逢/g)).map(x=>({word:x[0],offset:x.index}))})),reading:{direction:r.direction,summary:r.summary,premises:r.premises,domainNotes:r.domainNotes},categories:r.categories,plain:ORACLE_PLAIN[p.n]?.[1]||null,tone:ORACLE_PLAIN[p.n]?.[0]??null,storyTitles:r.storyTitles,storyStatus:r.storyStatus,supplementSource:r.supplementSource,sourceAudit:r.sourceAudit,sourceSHA256:r.sourceSHA256,policy:root.JYOracleRegister.policy};
  }
  root.JYNativeCards=Object.freeze({lenormandPlain:LENORMAND_PLAIN,bookTPlain:BOOKT_PLAIN,tarot,lenormand,lenormandTopics,ootk,oracle,oracleTopics,oracleFeatureText,ootkToPrompt,ootkLayerEvidence,ootkReadingVersion:OOTK_READING_VERSION,ootkRules:OOTK_RULES});
})(typeof window==='undefined'?globalThis:window);

}
if(!root.JYNativeDepthContract?.version || String(root.JYNativeDepthContract.version).localeCompare("20261123scope131",undefined,{numeric:true})<0){
(function(root){
  'use strict';
  const VERSION='20261123scope131';
  const A=x=>Array.isArray(x)?x:[];
  const valueAt=(o,path)=>{try{return path.split('.').reduce((v,k)=>v==null?undefined:v[k],o);}catch(_){return undefined;}};
  const present=v=>Array.isArray(v)?v.length>0:(v&&typeof v==='object')?Object.keys(v).length>0:(v!==undefined&&v!==null);
  const has=(o,path)=>present(valueAt(o,path));
  const common={
    synthesis:['先回答原題','再交代最強支持鏈','再交代最強反證／牽制','說明成立條件與會推翻結論的條件','時間題只使用已實算運期／候選時窗','原題明問做法才於斷盤後回答'],
    forbidden:['不得把同源規則重複計票','不得把缺資料補成事實','不得把象徵直接當已發生事件','不得以單一吉凶指標蓋過完整作用網','不得把不同流派互相矛盾的表硬平均成唯一答案'],
    confidence:'本題內部解讀把握度只能描述有效證據的收斂與限制；有關鍵缺項或流派衝突時降低確定度。它不是現實事件機率，也不是經驗證的預測準確率。',
    truthBoundary:{calculationValidation:'reproducible-within-selected-profile',predictionValidation:'not-performed',claimLevels:['排盤或抽取的可重算事實','具名傳統規則及本站模型','待現實核對的個案推論'],rule:'計算核對不等於事件預測已驗證；模型強弱或凶吉不構成終身判決，沒有已算救應不得捏造轉機。'}
  };
  const P={
    bazi:{profile:'子平月令／根氣／成敗救應＋窮通條件分層',required:[['四柱與藏干','pillars'],['月令人元司事','seasonalCommander'],['根氣與旺衰','strength'],['子平功能判讀','functionalAssessment'],['古典條件矩陣','classicalAssessment'],['古法質性裁決','classicalAdjudication'],['大運流年實算','annualSegments']],order:['月令與司令','日主根氣及全局旺衰','透藏十神及生克路徑','格局成敗救應','調候與古典條件','大運→流年→必要時小運'],conflicts:['調候、扶抑、格局不是三套票數；若結論不同要解釋哪一層在本題優先','合局只在成化條件成立時視為轉化，否則保留合絆／牽制'],forbidden:['不得以五行缺什麼直接判喜用','不得把古訣字面命中直接斷成事件']},
    ziwei:{profile:'三合骨架＋生年／宮干飛化＋具名北派作用分層',required:[['十二宮及星曜','items'],['運限層','layers'],['北派飛化圖','northern'],['格局候選','patternAssessment'],['流派配置稽核','schoolCompletion']],order:['命身與主題宮','主題宮三方四正及空宮借對','生年四化','宮干飛入飛出與自化','大限→流年→流月／日／時（有資料才用）'],conflicts:['四化表必須綁定來源 profile；不同派表不互相加票','河洛／欽天若缺專屬數理或圖路資料，不冒稱完成該派'],forbidden:['不得只數吉星煞星','不得把同一四化在不同運限層視為多個獨立驗證']},
    vedic:{profile:'Parashari 主判＋PVR 分盤／多運法，Jaimini 類技巧具名分層',required:[['D1宮主與落宮','items'],['20分盤','vargas'],['Vimshottari當期','activation'],['六力','strength'],['宮力','bhavaStrength'],['Ashtakavarga','ashtakavarga'],['多運法適用性','applicability']],order:['D1主題宮與宮主','自然吉凶、尊貴、燃燒、定位星與相位','議題對應分盤＋D9條件核對','六力／宮力只判可發揮度不直接判吉凶','主運→副運→次副運','其他Dasha先核 applicability 再作旁證','行運最後與本命及運主交會'],conflicts:['Vimshottari與其他Dasha不是票數；條件運法未滿足 applicability 時不可拿來反駁主判','不同Bhava／Ayana／分盤算法若有具名 profile，必須保留 profile'],forbidden:['不得把星強直接等同吉','不得只見Yoga就保證事件','不得用單一D9或D10取代D1']},
    astro:{profile:'傳統七曜宮主骨架＋現代外行星補充；卜卦另走Lilly/Houlding具名規則',required:[['行星位置','items'],['尊貴','essentialDignities'],['行運','transits'],['次限','progressions'],['傳統卜卦流派摘要','traditionProfile']],order:['先辨本命／卜卦／事件用途','宮主與定位星','相位是否入相／出相','尊貴與接納','推運或回歸分層','卜卦再看傳光／集光／禁止／VOC'],conflicts:['VOC不同歷史定義分開呈現，不強定唯一','現代外行星不得替代傳統問事宮主'],forbidden:['不得只用太陽星座','卜卦不得把候選相位當成事已成']},
    liuren:{profile:'四課三傳／九宗門為骨架，課體神煞與分類占法後置',required:[['天地盤','plate'],['四課','courses'],['三傳','transmissions'],['生克邊','edges'],['64課體','classes'],['神煞實際命中','shensha'],['分類占法條件','topicRules']],order:['日干與日支兩端','四課取傳理由','初中末三傳承接','天將六親旬空旺衰與內外戰','64課體條件','神煞只作切題補充','問事分類條件與應期候選'],conflicts:['神煞同源別名不可加票','分類占法若要求年命而未提供，只能標不足'],forbidden:['不得由課名直接斷事件','不得將候選應期說成確定發生日']},
    liuyao:{profile:'增刪卜易用神作用網',required:[['六爻納甲','items'],['問題取用','targets'],['組合關係','combinations'],['應期候選','timing'],['月日動變作用平衡','classicalBalance']],order:['原題角色→用神候選','世應定位','月建日辰與旬空月破','用元忌仇的有效生克網','動化回頭生克／進退／反伏吟','伏神飛神','最後才談應期'],conflicts:['用神多現時比較旺衰、位置、動靜與作用網，不憑一條規則硬選','空破有空而不空／破而不破條件時保留條件'],forbidden:['不得見進神必吉、退神必凶','不得把世應直接當對方真實意願']},
    yijing:{profile:'朱子變占主讀＋周易彖象文言結構核讀',required:[['主讀選擇','reading'],['六爻結構','items'],['彖象文言','expositions'],['錯綜互補','complementaryViews']],order:['先按動爻數確定主讀','讀本卦／之卦與指定爻辭','再核彖象與當位中應乘承','錯綜互卦只作補充'],conflicts:['京房納甲等旁系不得覆蓋本次朱子主讀'],forbidden:['不得用卦名直接代替爻辭條件']},
    meihua:{profile:'梅花本互變體用',required:[['本互變四階段','items'],['原體','body'],['用卦','use'],['互卦','nuclear']],order:['固定原體','本卦體用','互卦上下','變卦體用','起卦時令旺衰','有提供才看外應'],conflicts:['不得混入六爻納甲世應神煞'],forbidden:['不得把卦象五行當成終身八字喜忌']},
    name:{profile:'筆畫來源分層＋五格三才＋音形義＋生辰只作有資料時旁證',required:[['姓名實算','items'],['候選比較','comparisons']],order:['先核每字筆畫來源與異表','五格公式','三才 profile','音義與讀音','生肖形義','有生辰才談八字配合','最後比較原名與候選'],conflicts:['不同三才表與81數表保留來源，不以網站多數決','現代筆畫與康熙筆畫分開'],forbidden:['不得把姓名數理當實證命運概率']},
    compat:{profile:'雙方原局先成立，再做有方向的互動作用',required:[['雙方資料','items'],['時間同步','timeline']],order:['A原局','B原局','A→B作用','B→A作用','共同運期窗口','支持與牽制分開'],conflicts:['相生、合、桃花等不能證明心意或關係成立'],forbidden:['不得把B的喜忌當A的喜忌']},
    personality:{profile:'本站五軸命理映射模型',required:[['五軸或部分軸','items']],order:['逐軸看兩端證據','找最穩定模式','列相反條件','轉成可觀察行為'],conflicts:['不是心理計量量表'],forbidden:['不得作臨床診斷']},
    tarot:{profile:'實際牌陣＋指定體系',required:[['全部牌與牌位','methodData']],order:['先按牌陣位置讀','再讀牌間關係與重複牌階／元素','核心牌與反證牌同時保留','最後合成原題各子題'],conflicts:['RWS、Book T、Mathers不可互相覆蓋'],forbidden:['不得單張牌硬定時間、年齡或他人心意']},
    ootk:{profile:'Golden Dawn／Book T 開鑰程序・五輪逐層推論',required:[['實際五輪程序','methodData']],order:['先確認代表牌與程序是否有效','只讀完成且有效輪次','每輪先用落域→合法計數→配對→元素尊貴形成一個直接回答原題的新判斷','逐輪說明本輪如何承接、修正或推翻前一輪','五輪完成後合成最可能方向、次可能方向、最強反證、改判條件與信心來源','最後才給行動與時間邊界'],conflicts:['未完成輪次不能補成完成','第一輪主線未確認時只降低第一輪主判權重，不得抹除後續有效輪次','第三方沒有明確角色綁定時，不能把象徵宣稱為已證實心意；但仍須保留五輪收斂得到的方向性推論，將無法歸屬者標為關係場／互動場訊號'],forbidden:['不得硬把五輪對應五個月份','不得因「無法證實他人心意」就停止解讀或把全部有效訊號寫成未知','不得只說有情感／衝突／吸引議題而不交代較支持的方向、程度與反證','不得用單一輪、單一牌或吉凶張數取代五輪跨層整合']},
    lenormand:{profile:'36牌幾何關係／Grand Tableau',required:[['牌列與幾何','methodData']],order:['主題牌與人物牌','相鄰牌句','鏡像／騎士步（合法時）','宮位與大牌陣鏈','整合問題'],conflicts:['不同布局規則按實際布局使用'],forbidden:['不得由心、戒指等圖像直接證實事件']},
    oracle:{profile:'廟方版本籤詩＋實際求籤程序',required:[['籤文與程序','methodData']],order:['程序有效性','原詩','本廟事項欄','故事只作版本脈絡','對原題給條件式解讀'],conflicts:['不同廟版本不混算'],forbidden:['不得由籤號換算精確日期']}
  };
  function evidenceState(method,chart,analysis,path){
    if(method==='vedic'&&chart?.input?.unknownTime&&['items','activation','strength','bhavaStrength','applicability'].includes(path))
      return {available:false,status:'withheld',reason:'出生時刻未確認，不能確定宮位、六力或現行運期'};
    if(method==='ziwei'&&analysis?.coverage?.provisional&&path==='items')
      return {available:false,status:'withheld',reason:'未知時辰，十二宮尚未定盤'};
    const av=valueAt(analysis,path),cv=valueAt(chart,path),v=present(av)?av:cv;
    if(!present(v)){
      if(method==='astro'&&path==='traditionProfile'&&chart?.input?.chartPurpose!=='horary')return {available:true,status:'not-applicable',reason:'本次不是卜卦盤'};
      return {available:false,status:'missing',reason:'沒有可讀取的實算資料'};
    }
    const status=typeof v==='object'?v.status:null;
    if(status==='not-horary')return {available:true,status:'not-applicable',reason:'本次不是卜卦盤'};
    if(v.complete===false||/^(insufficient|unknown|undefined|unavailable|unverified|not-computed|module-not-loaded|missing)/.test(status||''))
      return {available:false,status:'partial',reason:[status,...A(v.missing)].filter(Boolean).join('；')||'計算尚未完成'};
    if(method==='ziwei'&&path==='schoolCompletion'&&A(v.policyMismatches).length)
      return {available:false,status:'policy-mismatch',reason:'要求的流派配置未套用到本盤，須重排'};
    if(method==='ootk'&&path==='methodData'&&A(v.completed).length!==5&&Object.hasOwn(v,'completed'))
      return {available:false,status:'partial',reason:'只可解讀實際完成且有效的輪次，不能宣稱五輪完成'};
    if(method==='ootk'&&path==='methodData'&&v.integrity?.status!=='complete')
      return {available:false,status:'partial',reason:A(v.integrity?.missing).join('；')||'本次五輪閱讀必要欄位未齊全'};
    return {available:true,status:'calculated',reason:null};
  }
  const CASEWORK={
    bazi:{paths:['pillars','seasonalCommander','roots','functionalAssessment','classicalAdjudication','annualSegments'],checks:['透藏資源能否經有效生剋通路送達，而非數財星','原局承擔、成敗救應與當期增減是否同向'],bounds:'不由五行分數換算收益；調候、扶抑與格局保留各自判斷層級'},
    ziwei:{paths:['items','layers','northern','patternAssessment','schoolCompletion'],checks:['主題宮連同三方四正，逐一追到飛入、飛出與自化的實際兩端','本命、大限、流年分層比較同一事件，不以吉星數量裁決'],bounds:'未套用的流派或未知時辰不能由文字補成定盤'},
    vedic:{paths:['items','vargas','activation','strength','bhavaStrength','ashtakavarga','applicability'],checks:['主題宮主的職責、落處、定位星與實際受照先成判','有效專題分盤與同一運主承接；分清收入增加、成本負擔及留存','逐期比較當期與後期的支持及阻力；交運不自動等於達標'],bounds:'專題分盤、力量與多運法各有用途，不投票也不從強度換算金額'},
    astro:{paths:['items','essentialDignities','transits','progressions','returnAnalysis','horary'],checks:['先辨本命與卜卦用途，沿主題宮主、定位鏈與相位雙端解釋','本命能力、實算行運觸發、次限及返照各自有時間範圍'],bounds:'未算相位或年度不能由當日位置外推，候選入相不代表事件已成'},
    liuren:{paths:['plate','courses','transmissions','ganZhi','edges','targets','topicRules','timing'],checks:['日干、日支、主題角色與三段傳遞的生克方向合讀','逐傳核刑沖與制化；本人承受和環境要求分讀，不能見官鬼就指定事故或缺人','財物是否送達、是否伴隨消耗或受制，不能見財即判得財'],bounds:'缺年命只限制相關規則；未來候選日期不是已發生事件'},
    liuyao:{paths:['items','targets','influences','transformations','classicalBalance','timing'],checks:['取用對應原問句；月、日、動與變的作用能否有效到達該爻','世應、伏飛、空破及可實現的解阻條件與最強反向作用比較'],bounds:'不得只看旺衰、空亡或吉凶爻數；無月日的爻不能假設有時令'},
    meihua:{paths:['body','use','nuclear','originalLines','changedLines','castContext'],checks:['原體固定，本卦、互卦、變卦依既定方法承接','求財與交易按各自原典判，體克用不能因一般生克表一律寫壞'],bounds:'卦氣的傳統取時須交代換算及時令，不把數字直接指定公曆日'},
    yijing:{paths:['reading','originalGeometry','changedGeometry','expositions','complementaryViews'],checks:['先確認實際動爻數及本次擇辭政策，再比較主讀與參讀的情境','把原文中的做法、前提與後果連到同一子題'],bounds:'互錯綜或爻位關係不能越過主讀原文，也不因卦名直接保證事件'},
    tarot:{paths:['methodData'],checks:['實際牌陣的結果、限制、原因及行動各自保留功能','牌間關係形成同一事件的主判；相反牌先辨在講哪一層再取捨'],bounds:'不能把建議位當事件已發生，也不重排成另一種好解的牌陣'},
    ootk:{paths:['methodData'],checks:['逐一確認實際版本、有效輪次、落域、合法計數、配對及尊貴','每輪新增或修正前輪判斷，最後合讀，不任選一輪當結果'],bounds:'明示停止或失敗的程序不能補造；未核實的主線不能冒稱已驗題'},
    lenormand:{paths:['methodData'],checks:['完整牌句、主題牌與合法相鄰先成判','大牌陣再依實際幾何核宮位、鏡像與鏈結，保持讀取方向'],bounds:'九宮不能假用三十六宮資料；心或戒指單牌不是現實成立證據'},
    oracle:{paths:['methodData'],checks:['本廟版本及實際求籤程序有效，才讀完整原詩與本廟事項','前後轉折的勸進、等待或調整前提合讀，不能只選一句好話'],bounds:'另一廟同號籤、未提供的典故版本或籤號數字都不能補成應期'},
    name:{paths:['items','comparisons'],checks:['候選名字用同一筆畫口徑比較音、形、義與各派算式','分開字典原值、人工覆核及異表敏感度，保留改名的實際使用成本'],bounds:'姓名資料不計事件時序或月收益，這些子題須列能力缺口，不能造財運日期'},
    compat:{paths:['items','timeline','projectionGroups'],checks:['先核雙方原局，再分A到B及B到A的實際作用','共同時段與各自承擔分開；不能由匹配替對方宣布意願'],bounds:'不交換雙方喜忌，不由相合保證交往、婚姻或合作收益'},
    personality:{paths:['items','modelInputs','disclaimer'],checks:['逐軸追原輸入及相反條件，落到可觀察的決策與溝通行為'],bounds:'本站命理映射不是心理量表，不計事件日期、疾病或收入'}
  };
  // Reading lenses use each method's existing evidence. They are not new
  // divination formulae and do not measure staffing, consent or actual events.
  const WORK_CONTEXT={
    bazi:['原局承受與外在約束，須連同根氣、資源和救應讀；不把責任一概解成個性','長期方向只核已算大運流年；本命結構不能推出今日同事缺勤'],
    ziwei:['命身、事業與交友相關宮位連同三方和實際飛化讀；自己、工作要求與支援分開','本命及運限分層，不把交友宮直接指認某位同事或人數'],
    vedic:['以D1本人、日常責任、職業及支援的實際宮主作用為主；D10只核職業承接','有效運期與原局一同讀，宮力不等於今日現場人力'],
    astro:['先辨本命或卜卦，再按本盤宮主與雙端相位分讀本人、工作和支援','卜卦如有實算傳光／集光或受阻才用；第三方象徵不是某人已答應代班'],
    liuren:['干支兩端、三傳刑沖生剋連同空破旺衰讀，區分本人承受與環境牽制','是否有救應須看實際作用；官鬼、旬空、天空不直接等於缺人或停工'],
    liuyao:['世爻承受、工作取用及有效生扶制約合讀；保留動變、空破與飛伏的反證','兄弟或應爻須有原題角色依據才作同事或對方，不自動斷缺勤'],
    yijing:['依本次主讀卦爻辭的角色、進退與承擔條件，分辨想休息和仍須承接的矛盾','已上班就解讀當下調整；未選方案作條件比較，不另起一卦'],
    meihua:['固定原體，合本互變及時令，區分本人消耗、外在牽制與得到支援','只有實際提供才讀現場外應；不得把人數或職位補成外應'],
    tarot:['按原牌位區分本人感受、外在處境、限制及可用支援，再合全部正反作用','沒有環境位就讀既有合法關係並標限制，不補抽、不把宮廷牌指定成缺勤同事'],
    lenormand:['依原布局的主題綁定和合法連續牌句讀工作、阻礙及支援，保留順序與反證','不因塔羅式牌義或幾張牌就斷缺勤人數，不另造人物牌'],
    ootk:['只用有效輪次，追問工作責任、承擔與支援如何在各輪承接或受阻','未確認主堆不冒稱驗題；未完成程序不補成已知現場'],
    oracle:['原詩前後條件及本廟作事欄一起讀，區分該承接、暫緩與調整的情況','總吉意不覆蓋作事限制；詩句不能證實同事缺勤'],
    name:['只讀實際姓名算式和音形義能說明的象徵傾向，工作處境另外核實','姓名不能計算今日人力或重新找到方向的日期，不為回答而補生辰'],
    compat:['雙方已有資料才分各自承擔與雙向作用；先確認原題第二人的角色','未提供主管或同事資料就保持未知，不能把任意第二人套成支援者'],
    personality:['用已算五軸的兩端與反向條件談承擔、界線和求助方式','人格傾向不是現場人力資料，也不能預測轉運日']
  };
  function nativeBasis(method,chart,analysis,focus,situation){
    const spec=CASEWORK[method]||{paths:['items'],checks:[],bounds:'未有具名取法不補造'};
    const paths=spec.paths.map(path=>({path,status:has(analysis,path)||has(chart,path)?'present':'missing',scope:'實際資料入口，不等於完成事件裁決'}));
    const sources=root.JYNativeRuleSources?.forMethod?.(method,chart)||[];
    const out={schema:'jy.case-basis/1',method,sourceQuestion:focus?.sourceQuestion||'',focus,paths,comparisonChecks:spec.checks,methodBoundary:spec.bounds,
      research:{status:'source-log-provided-runtime-lookup-not-performed',sourceLog:sources.map(s=>({id:s.id,url:s.reviewURL||s.url,lastCheckedAt:s.checkedAt,reviewScope:s.reviewScope||s.reader26ReviewScope||s.scope,verification:s.verificationLevel||s.reader26VerificationLevel||'prior-scoped-review'})),runtimeBrowsingPerformed:false,
        unimplementedOrUncertain:A(analysis?.unavailable).map(message=>({message,kind:/未實作|算法|流派|傳承|原典|版本|歧義/.test(message)?'technical-rule-or-implementation':/時刻|時辰|出生|未提供|未完成|程序/.test(message)?'input-or-procedure':'method-scope',resolved:false})),
        rule:'先核既有來源的實際適用段落。不確定取法時由具瀏覽能力的解讀端真實查閱一手資料，記實際URL及核到的規則；未能查到保留未決，不冒稱本輪查過。未實作算法需補程式與對照後才算完成，只有文獻不算已實算。個人現況缺項不能靠網路或命理補造。'},
      judgementStatus:'requires-source-based-synthesis',humanPractitionerPerformed:false,predictionValidated:false};
    if(situation?.workDecision)out.contextReading={status:'reading-instructions-not-event-findings',checks:WORK_CONTEXT[method]||[],
      boundary:'只沿本法實有資料找支持與相反作用。現場人力、交接與調度屬待核實背景，不能由提示詞自行變成盤面證據。'};
    if(method==='vedic'&&!chart?.input?.unknownTime){
      const houses=A(chart?.houses),ps=chart?.planets||{},wanted=focus?.houses?.length?focus.houses:houses.map(h=>h.house);
      out.topicRoles=houses.filter(h=>wanted.includes(h.house)).map(h=>{
        const p=ps[h.lord],incoming=A(chart?.aspects?.graha).filter(x=>A(x.toPlanets).includes(h.lord)),chain=A(chart?.dispositors).find(x=>x.planet===h.lord);
        return {topicHouse:h.house,houseSign:h.sign,lord:h.lord,lordOwns:houses.filter(x=>x.lord===h.lord).map(x=>x.house),lordOccupies:p?.house??null,lordSign:p?.sign??null,dignity:p?.dignity||null,solar:p?.solar||null,retrograde:p?.retrograde??null,occupants:h.occupants||[],incomingAspects:incoming,dispositorChain:chain||null,sourcePaths:['houses.'+(h.house-1),'planets.'+h.lord,'aspects.graha','dispositors']};
      });
      const ds=focus?.divisions===null?Object.keys(chart?.vargas||{}).map(Number):(focus?.divisions||[1,9]);
      out.divisionChecks=ds.map(d=>{const v=chart?.vargas?.[d];return {division:d,purpose:v?.purpose||null,available:!!v,lagna:v?.lagna||null,planets:v?.planets||null,sourcePath:'vargas.'+d,scope:'依本次提供的出生精度使用；未給誤差就不宣稱細分位置穩定'};});
      out.currentPeriodChecks=A(analysis?.activation).map(a=>({layer:a.layer,lord:a.lord,start:a.start,endExclusive:a.endExclusive,owns:a.owns,occupies:a.occupies,conditions:a.conditions,dispositor:a.dispositor,vargaHouses:A(a.vargaHouses).filter(v=>ds.includes(v.division)),aspects:a.aspects}));
      out.timingBoundary='當期資料可檢查當期作用；其他已列區間仍須按運主同尺度比較，不由交運日期自動判作收入目標日期。';
    }
    return out;
  }
  function requestCoverage(method,analysis,options,evidence,chart){
    const plan=root.JYReadingWorkflow?.plan?.({method,question:options.question||analysis?.children?.question||'',notes:options.notes,referenceDate:options.referenceDate,timezone:options.timezone});
    const validOperations=method==='ootk'?A(analysis?.methodData?.layerEvidence).filter(x=>x.valid).map(x=>x.operation):null;
    const units=A(analysis?.items).map((x,i)=>({id:method+'-unit-'+i,label:x.label||x.id||String(i),basis:'本方法逐項作用與原生資料',nativePath:'items.'+i,evidenceCount:A(x.evidence).length,eligible:!['not-started','unknown-time','partial'].includes(x.id)&&(method!=='ootk'||validOperations.includes(x.evidence?.[0]?.operation)),role:'candidate-evidence-not-an-event-verdict'})).filter(x=>x.eligible);
    const available=evidence.filter(x=>x.available&&x.status!=='not-applicable'&&(method!=='ootk'||validOperations.length>0)).map(x=>({label:x.label,path:x.path}));
    const missing=evidence.filter(x=>!x.available).map(x=>({label:x.label,path:x.path,status:x.status,reason:x.reason,haltsOtherEvidence:false}));
    const limitations=A(analysis?.unavailable).map(message=>({message,kind:/證實|準確率|保證|未發生事件|人物心意/.test(message)?'event-not-verified':/未實作|未有可靠|師承|異派|其他.*流派/.test(message)?'outside-registered-rules':'missing-or-limited-layer',haltsOtherEvidence:false}));
    const specialization=analysis?.topicRules;
    return {schema:'jy.request-coverage/1',method,sourceQuestion:plan?.question||String(options.question||''),
      requirements:plan?.requestRequirements||null,situation:plan?.situation||null,availableEvidence:available,candidateEvidenceUnits:units,missingEvidence:missing,limitations,
      usableNativeEvidence:available.length>0||units.some(x=>x.evidenceCount>0),
      specializedClassification:{available:!!specialization,topics:A(specialization?.topics),fallback:'專用分類缺少或未命中，只限制該分類；仍用實際原生骨架與本法一般判讀回答原句。'},
      caseBasis:nativeBasis(method,chart,analysis,root.JYReadingWorkflow?.nativeFocus?.({method,question:plan?.question||options.question||'',plan}),plan?.situation),
      taskCoverage:A(plan?.requestRequirements?.tasks).map(t=>({taskId:t.id,source:t.source,goal:t.goal,measurement:t.measurement||[],evidenceCandidates:units.map(x=>x.id),state:available.length||units.some(x=>x.evidenceCount>0)?'must-synthesize-supported-direction':'requires-concrete-input-gap',resolution:'依實際角色、作用方向與時間形成支持及限制；候選清單未替讀者裁決事件。'})),
      interpretationRule:'逐題從有效原生資料選取實際相關作用；讀者可依具名傳統判法推讀，但不能冒稱新的讀法已由引擎實算。分類清單與語義標籤不是可問問題白名單。',
      timeRule:'本次實算時窗只限制可報的時點；不限期或更長的原問句，不能因窗口外未算就判窗口外永不發生。',
      outputRule:'正文先答當事人原問題，再深入講清理由、重要發現與做法；不展示這份技術清單，不用無法確定代替仍可讀的內容。'};
  }
  function build(method,chart,analysis,options={}){
    const p=P[method]||{profile:'具名方法',required:[['原生資料','items']],order:common.synthesis,conflicts:[],forbidden:[]};
    const evidence=p.required.map(([label,path])=>({label,path,...evidenceState(method,chart,analysis,path)}));
    const missing=evidence.filter(x=>!x.available).map(x=>x.label);
    const methodOutputPolicy=method==='ootk'?{
      fiveLayerRequirement:'每一個完成且有效的操作都要對原題新增一個具體判斷，至少交代本輪支持、反證／限制、承接或轉折；不能把五輪只濃縮成「未知」或一句總結。',
      synthesisRequirement:'五輪完成時，成稿必須明確給出最可能方向、次可能方向、最強反證、會推翻主判的條件與信心來源。方向性推論可以成立，但要和已證實事實分開。',
      attributionBoundary:'問第三方內心時，缺少角色綁定只限制「訊號屬於誰」的確定度；仍要說明關係場／互動場最支持什麼方向。不得把吸引、戒備、溝通、行動、承諾等不同層次全部退回成無法回答。',
      pendingValidationBoundary:'某輪 mainLineValidation 未確認時，該輪只作背景與輔證，不單獨支撐最終主判；其他完成且有效輪次照常閱讀，不能將主線未定當成程序無效。',
      requiredSections:A(analysis?.methodData?.outputContract?.requiredSections),
      methodRules:analysis?.methodData?.layerContract?.rules||null
    }:null;
    return {
      version:VERSION,method,profile:p.profile,
      status:missing.length?'partial-reading':'ready-for-scoped-reading',
      allSchoolsComplete:false,
      truthBoundary:{...common.truthBoundary,claimLevels:[...common.truthBoundary.claimLevels]},
      evidence,
      readingOrder:p.order,
      synthesisOrder:common.synthesis,
      contradictionChecks:p.conflicts,
      forbiddenShortcuts:[...common.forbidden,...p.forbidden],
      confidencePolicy:common.confidence,
      methodOutputPolicy,
      requestCoverage:requestCoverage(method,analysis,options,evidence,chart),
      readingScope:root.JYReadingWorkflow?.readingScope?.(options.question||analysis?.children?.question||'',method)||null,
      precisionPolicy:'精確數值或心意未量測只限制該項，仍須完成切題的象徵方向、相反條件與做法。具名數量規則可作已核前提的傳統假定，不當事實；沒有相關資料不能造線索。',
      missingRequiredEvidence:missing,
      unresolved:[...A(analysis?.unavailable),...evidence.filter(x=>!x.available).map(x=>x.label+'：'+x.reason)],
      sourcePolicy:'來源必須綁定具名規則或profile；同源重複不當獨立驗證；原典互相矛盾時並列，不自行創造唯一版本。',
      outputPolicy:'每個重要判斷在內部核對實算依據，正文用日常用語說原因、尚未確認的部分和可能影響，不要求列出術語或盤位。時間依據保持已算範圍；只有原題明示技術需求才另作說明。'+(method==='ootk'?' OOTK 不得把方法邊界誤寫成沒有答案：界線限制的是事實宣稱，不是盤面方向性推論。':'')
    };
  }
  function toPrompt(c){if(!c)return'';const rows=c.evidence.map(x=>`${x.status==='not-applicable'?'不適用':x.available?'✓':'缺'}${x.label}${!x.available&&x.reason?'（'+x.reason+'）':''}`).join('、');return [
    `【深度判讀契約 ${c.version}｜${c.profile}】`,
    `閱讀範圍狀態：${c.status}。`,
    '成稿方式：對完全不懂命理的人先答原句，再用日常用語深入說原因與實際影響，點名實際盤位、牌或星與其作用，讓他知道斷語從何而來。正常問事不逐牌位／逐宮開欄，相反讀法須比較並收斂，建議不當作結果；核對流程不逐項搬成正文。先答原題，另主動提醒完整盤面重要且有據的發現，說清關聯、範圍與應對；不由名字或缺項補造警告。',
    `真實性界線：${(c.truthBoundary||common.truthBoundary).rule}`,
    `精度與可讀內容：${c.precisionPolicy||'缺項只限制受影響部分；有效資料照常閱讀。'}`,
    c.requestCoverage?.caseBasis?'本題實際核對入口（不是成稿欄位）：'+JSON.stringify(promptBasis(c.requestCoverage.caseBasis)):'',
    `必核證據：${rows}。`,
    `判讀順序：${c.readingOrder.join(' → ')}。`,
    `內部合成核對（不作正文欄位）：${c.synthesisOrder.join(' → ')}。`,
    c.contradictionChecks.length?`流派／反證規則：${c.contradictionChecks.join('；')}。`:'',
    `禁止捷徑：${c.forbiddenShortcuts.join('；')}。`,
    `置信規則：${c.confidencePolicy}`,
    c.methodOutputPolicy?`本法輸出契約：${[c.methodOutputPolicy.fiveLayerRequirement,c.methodOutputPolicy.synthesisRequirement,c.methodOutputPolicy.attributionBoundary,c.methodOutputPolicy.pendingValidationBoundary].join('；')}\n必要內容覆蓋（可自然組織，不是固定標題）：${A(c.methodOutputPolicy.requiredSections).join(' → ')}`:'',
    '完整性界線：通過只代表本次具名方法的已實算範圍可讀，不代表全部歷史流派已實作或事件已被證實。',
    c.missingRequiredEvidence.length?`必要缺項：${c.missingRequiredEvidence.join('、')}；不得補造。`:'',
    A(c.unresolved).length?`本引擎明列未決：${c.unresolved.join('；')}。`:''
  ].filter(Boolean).join('\n');}
  function summary(c){return c?{version:c.version,status:c.status,allSchoolsComplete:false,truthBoundary:c.truthBoundary||common.truthBoundary,requestCoverage:c.requestCoverage,missing:c.evidence.filter(x=>!x.available).map(({label,status,reason})=>({label,status,reason})),scope:'只指本次具名方法已實算範圍；判讀主線、支持與反證及禁則合讀前文。'}:null;}
  function promptBasis(b){return {...b,divisionChecks:A(b.divisionChecks).map(({planets,lagna,...rest})=>rest),currentPeriodChecks:A(b.currentPeriodChecks).map(({conditions,vargaHouses,aspects,...rest})=>rest)};}
  root.JYNativeDepthContract=Object.freeze({version:VERSION,profiles:P,build,toPrompt,summary,requestCoverage,nativeBasis});
})(typeof window==='undefined'?globalThis:window);

}
})(typeof window!=="undefined"?window:globalThis);
// END GENERATED OOTK EXPORT RUNTIME
// BEGIN GENERATED WORKFLOW
/* Local answer planning and review. No network, random draws or chart mutation. */
(function installReadingWorkflow(root){
  'use strict';
  var VERSION='2.8.0';
  // Reinstallation is stateless and keeps direct CommonJS imports usable even
  // after an embedded standalone copy has populated the global API.
  var SINGLE_FOOTER='[逛靜月之光水晶能量館｜蝦皮賣場](https://shopee.tw/a50h95648d?tab=shop)';
  var FOOTER='[靜月之光蝦皮賣場](https://shopee.tw/a50h95648d?tab=shop)\n願你諸事順遂。';
  var METHODS={
    tarot:{name:'塔羅',basis:'實際牌位、方向及相互作用',path:'結果與阻礙先定方向，原因和行動位解釋怎樣改變條件；非時間牌位保留原功能。'},
    ootk:{name:'開鑰之法',basis:'五個完成輪次、代表牌落域、實際計數、配對與元素尊貴',path:'每一有效輪次都先對原題新增一個具體判斷，再標出支持、反證與對前輪的修正；五輪完成後收斂最可能方向、次可能方向、最強反證、改判條件與信心。第三方角色歸屬不足時降低確定度，但不把可讀的關係場訊號一併寫成未知。'},
    lenormand:{name:'雷諾曼',basis:'完整主線、實際相鄰、已指定人物與合法幾何',path:'先由完整牌句形成答案，再由相鄰承接找干預點；鏡像只補充尚未解答的部分。'},
    bazi:{name:'八字',basis:'四柱、月令、藏透根氣、生剋通路及實算歲運',path:'分開格局條件與承受力，找切題阻點及救應，再說明運歲增減了哪些條件。'},
    compat:{name:'合盤',basis:'各自原局、雙向作用與共同時間區間',path:'先各自成判，再辨支持與衝突如何互動；將最關鍵卡點轉成雙方各需承擔的一項協議。'},
    ziwei:{name:'紫微斗數',basis:'主宮星組、三方四正、四化來源及限年座標',path:'主宮讀做法，三合讀資源，對宮讀牽動；分開本命與限年，解釋收益、成本及調節通道。'},
    meihua:{name:'梅花易數',basis:'原體、用、節令、本互變與實際動爻',path:'體用定當前承擔，互卦定過程關卡，變卦看調整後條件；據此回答進退和第一步。'},
    liuyao:{name:'六爻',basis:'問題用神、世應、月日、旬空月破與有效動變',path:'追蹤生扶或克制能否送達用神，與世應承擔分開；找成事或解阻必須滿足的條件。'},
    yijing:{name:'易經',basis:'本次主讀與參讀原文、動爻及擇辭政策',path:'從原文處境、行為與結果的因果回答進退，說清轉折條件，將古義落到本題行動。'},
    oracle:{name:'靈籤',basis:'有效籤系、完整原詩及可靠典故',path:'全詩定進退，轉折句定前提，說清在等什麼或改什麼；以可觀察條件落實。'},
    astro:{name:'西洋占星',basis:'本題宮主、落宮、相位兩端與實算行運',path:'從宮主的事件路徑辨資源與代價，再比較相關星體的需求及當期承接。'},
    vedic:{name:'印度占星',basis:'D1宮主、有效分盤、尊貴受照與實算運期',path:'D1先成判，專題分盤查承接，大副運定位當期條件；相反訊號按各自層級取捨。'},
    name:{name:'姓名學',basis:'字形筆畫來源、字義讀音與同體系五格三才',path:'依實際用途比較名字的使用得失，數理象義與字義讀音分開，說清保留或調整哪個字。'},
    liuren:{name:'大六壬',basis:'天地盤、四課三傳、天將六親旬空、64課族與290具名神煞及實際年命',path:'干支兩端先辨人事，沿初中末傳追生克及空破能否承接；由實際命中找支持、阻點和可介入條件，不從課名直接斷事件。'},
    personality:{name:'人格',basis:'原始四柱與十神通路、模型摘要和本人經驗',path:'由有力結構提出行為假設，分長處與負荷代價，給可用實際經驗驗證的小練習。'}
  };
  var GOALS={
    amount:{name:'金額／程度',opening:'先回答本法實際支持的財務方向與程度，說清精確金額是否有足夠依據；不能只說無法算錢而略過盤面。',body:'依該方法原生取法合讀財務支持、來源、阻力及成立條件；沒有可驗證的換算與實際基準，不編金額、區間、倍數、機率；不把財務傾向寫成確定收入。'},
    help:{name:'做法／幫助',opening:'第一段依所取盤位斷原題，說明象義，再回答當事人明問的進退。',body:'後續各段說明：你可調整哪一環、對方或環境需配合什麼、什麼反應表示有效。'},
    compare:{name:'比較／決策',opening:'第一段依本題重點選出較支持的方案及代價；證據不能分高下時，明說決勝條件。',body:'用同一標準比較各方案，區分短期收益、持續成本與成立條件；保留原選項。'},
    timing:{name:'時機／發展',opening:'第一段先說可判的時間範圍與發展方向，或目前欠缺的必要條件。',body:'分開原局條件、當前觸發和可觀察進展；盤上時間分界與現實事件日期分開。'},
    enumeration:{name:'開放列舉／注意事項',opening:'第一段先回答原句要你列出的類別或注意事項，指出本方法能支持到哪一層。',body:'按盤面整理少數有依據的項目與它們的先後／作用；逐項說明實際含義、最大的限制和核實方式。只有原句另有明確的是非門檻時才附上是非判斷；資料不支持的精確項目直說缺口並給可行的查核步驟。'},
    explain:{name:'原因／結構',opening:'第一段直接點出最有依據的核心卡點及它如何影響原問題。',body:'追出支持如何傳到結果、哪一環被牽制、牽制如何形成或解除；把最強反證放回它實際限制的層次，並指出會改判的條件。'},
    direction:{name:'傾向／是否',opening:'第一段直接回答原句事件較支持成立、不成立、條件尚未接好或具體哪一點未決；能判傾向就不平均羅列所有可能。',body:'先說維持目前條件的走向，再用實際作用解釋理由與牽制。依原句分清感受與實際事件；建議如何改變條件另作條件推演，不把「主動就有機會」當成結果，不機械列五個階段。'},
    general:{name:'整體／開放題',opening:'第一段先整理本題最有影響的主軸與優先順序，讓使用者知道現在重點在哪。',body:'圍繞原問句展開，各子題先回答；完整盤面供判斷，原題之外重要且有據的關係也主動說清。'}
  };
  function kinds(input){
    var a=Array.isArray(input)?input:[input||'tarot'];
    return Array.from(new Set(a.map(function(k){return k==='western'?'astro':k==='chart'?'bazi':k;}))).filter(function(k){return !!METHODS[k];});
  }
  function numeral(value){
    var s=String(value||'').replace(/兩/g,'二');if(/^\d+$/.test(s))return Number(s);
    var digits={零:0,一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
    if(s==='十')return 10;if(s.indexOf('十')>=0){var a=s.split('十');return (a[0]?digits[a[0]]:1)*10+(a[1]?digits[a[1]]:0);}return digits[s];
  }
  function reportScope(question,method){
    var q=String(question||'').trim().replace(/个/g,'個'),p=q.match(/(?:前|頭|最初)\s*([一二兩三四五六七八九十\d]+)\s*(?:個|段|組)?\s*(?:大限|大運)/),n=p?numeral(p[1]):null;
    var full=!q||/(?:全盤|全命盤|整張命盤|整體命盤|完整(?:的)?(?:命盤|星盤|牌陣|卦例|解籤)|十二宮|所有面向|所有領域|各個方面|各方面|一生運勢|終身運勢|全生涯)/.test(q)||/(?:全面|完整).{0,6}(?:命盤|星盤|牌陣|卦例|籤詩|全盤)/.test(q);
    var annual=/(?:每一?年|逐年|(?:所有|全部).{0,8}流年|各流年|所有年度|各年度|年度分析|年度逐項)/.test(q);
    return {mode:full?'full':annual||p?'timeline':'focused',fullChart:full,annualRequested:annual,monthlyRequested:/(?:流月|逐月|各月|每月(?:的)?(?:運勢|趨勢|分析|都要|分開|逐一))/.test(q),requestedDecades:Number.isInteger(n)&&n>0?n:null,
      allDecades:!n&&/(?:所有|全部|每步|每個|逐一|各個)\s*(?:大限|大運)|(?:分析|解讀|詳解|請看).{0,8}(?:十二|12)\s*(?:個|段)?\s*大限/.test(q),method:method==='western'?'astro':method||null,
      policy:'範圍來自原問句；資料仍須實算，深度字樣不自動擴成全盤或逐年題。'};
  }
  // BEGIN GENERATED WORKFLOW METHOD GUIDES
  var METHOD_GUIDES = {
  "tarot": [
    "【塔羅：牌位與組合】按本次原生牌陣判讀；獨立牌位、三牌組、連續牌列、分支、軸線與配對保留各自功能，不互換成固定時間線。",
    "RWS 使用實際正逆位及牌圖；Book T 使用本次對應與真正有序相鄰的元素尊貴，不混套固定逆位。逆位依位置和全局判受阻、內化、過度或鬆動，並非一律相反。",
    "全盤先形成主線，再找最能回答子題的牌位關係。結果與原因、阻礙、建議合讀；建議說明如何介入，不等於事情已發生。",
    "牌的本義由位置和組合限定；花色、元素與重複圖像只作背景，同一牌在多個關係出現不增加獨立證據。",
    "一般正文以白話說清事情如何發展與原因，在首段點出切題的牌名、方向和牌位，並說明為何支持此判。全盤檢視不等於每張都各寫一段。",
    "把阻礙牌如何限制結果、建議牌如何改變條件連起來。若問題問能否發生事件，情緒牌只能支持感受層面，還須找行動與結果位置；不能用『有好感』替代『會主動交往』。有利牌與不利牌先判在說哪個層面，不以張數相抵。",
    "問性關係、成交或錄取等具體事件，先核結果位支持的是實際成立、維持現狀還是只提供資源，再與阻礙及助力合讀。權杖王牌在建議位不證明性關係會發生；未出現惡魔、戀人等特定牌也不能當作不發生的證據。不能從金幣牌補造工作、輪班、收入或人物身分。",
    "【塔羅判讀主線】先把結果／方向位與最直接的阻礙位合成一句答案，再用原因、當事人行動與環境牌追溯成因。若結果有利而行動不足，主判是具備條件但尚待落實；若意願有而承擔位受阻，回答卡在執行或現實門檻。由實際牌位區分是哪一層受阻，讓建議牌成為改變這一層的方法。",
    "對比方案時，各沿自己的投入、代價、發展及結果位完成一條路徑，再用原問題最在意的標準比較。矛盾牌先核先後、內外與人物歸屬：同一件事可能短期吸引、長期昂貴；說清你較支持哪一段選擇，以及哪個現實條件出現時應改判。",
    "【塔羅深入合讀】逐一核對全部實際牌位職責與正逆方向，形成完整牌陣的發展結構；需求、可採行動、環境、結果和阻礙各自成義，再串成結果能否落實的路徑。單張本義不能取代相鄰關係、核心牌與不同支線的共同作用。",
    "主線與子題逐一成判，區分情緒、意願、實際行動與持續；人物牌不自行指認身分。逆位綜合牌面、位置與全局，分辨內化、受阻、過度或鬆動，不能一律翻成相反。",
    "時間與影響程度來自實際時間位及發展順序；只有序列時給相對階段，不自造月份。每個關鍵轉折連同成立條件、支持牌位、最強反證及可採行動說明。",
    "【塔羅術語界線】死神、塔、寶劍等名稱不能直接斷死亡、災難或人生失敗。保留本次牌位、方向、組合和反證，結果牌仍是條件性象徵，不能保證事件。",
    "【議題線索與精度分開】子女題合讀本次原問句綁定的結果、限制及可介入牌位，孕育、照顧、家庭圖像要由全陣限定。可作有根據的事件傾向解釋，不把情緒等同懷孕、不由皇后或牌面人像數孩子。缺數量測量只限制數字，並非整陣不能回答。",
    "【本法重要發現與解惑方式】合讀全陣重要支線與反覆模式；未問但會影響決策、互動、界線或下一步的關鍵牌組也要解釋，牌圖不當成未提供的現實事故。"
  ],
  "ootk": [
    "【開鑰之法：依實際版本與完成紀錄】Mathers 原稿五次操作與 Liber LXXVIII 驗題版分開；Ace 計數、配對、第四輪起點及停止條件依本次版本，不互套。",
    "五次操作不是五個月份，而是五層閱讀。每一個完成且有效的操作都必須對原問題新增一個可辨識的判斷：先讀該輪代表牌落域，再讀合法計數故事、配對與元素尊貴，說明本輪最支持什麼、最強反證限制哪一層，以及它如何承接、修正或推翻上一輪。不得只列牌義或把五輪壓成一句總結。",
    "計數跳轉不當成元素相鄰；元素尊貴只用提供的有序相鄰線。配對、計數與落域若方向不同，先分辨它們是否在回答不同層次，例如注意／吸引、意願、行動、承諾、持續或結果，再判哪一層真正受阻。",
    "第一輪 mainLineValidation 未確認時，第一輪只能降為次級背景，不得拿來當高權重核心；第二至第五輪若已完成且有效仍須正常解讀，不能因此把整盤降成『無法回答』。",
    "問第三方怎麼看、是否喜歡、是否願意等主觀題時，沒有明確第三方代表牌綁定就不能寫成已證實內心；但『不能證實』不等於『不能判方向』。必須把五輪收斂成最可能的方向性模型：可歸屬的訊號寫成較支持的推論，無法歸屬者標成關係場／互動場訊號，並說清哪個現實條件可驗證或推翻。",
    "五輪完成後必須明確輸出：最可能方向、次可能方向、最強反證、會推翻主判的條件與信心來源。不能只說『存在情感／衝突／吸引議題』而不交代方向、程度與作用層次，也不能把未知角色歸屬擴大成整盤未知。",
    "只在紀錄明示中止、無效或資料損壞時停止；未完成操作不補成五輪結論。正文要把五層真正用來回答原題，不逐步重抄每次計數與配對。",
    "【開鑰判讀主線】五輪不是把同一句答案重講五次。第一輪建立當下基底，第二輪讀事情怎麼展開與互動，第三輪讀更深的結構門檻與承接條件，第四輪用三十六牌環抓累積張力與真正轉折，第五輪收束最終傾向與保留條件；仍以各輪實際落域為準，不把這些名稱硬套成固定事件。每輪都要回答「這一層讓原題多知道了什麼」。",
    "每輪先形成一個明確主判，再各找最強支持與最強反證，並寫出它對上一輪是延續、加強、削弱、轉向還是只補充另一層。重現牌只代表持續主題，不重複加票；真正轉折須由落域、計數、配對或元素尊貴的作用改變支持。",
    "五輪收斂時，不以「象徵不能證明事實」作為答案終點。先說盤面最支持哪個方向、程度到哪一層，再給次可能解釋與最強反證；第三方角色歸屬不足時降低歸屬信心，但保留關係場／互動場的方向性資訊。最後指出什麼現實行為或條件出現時應改判。",
    "【開鑰之法深入合參】按本次完成輪次逐輪讀代表牌落域、合法計數故事、配對及元素尊貴；每一輪都必須對原題新增一個不同層次的主判，再追各輪如何承接或改變條件。不能把尚未完成的操作補成結果，也不能把所有計數牌當成相鄰。",
    "逐輪至少交代：本輪最支持的方向、本輪最強反證／限制、它限制的是注意／感受／意願／行動／承諾／持續／結果中的哪一層，以及本輪對上一輪造成何種修正。若某輪只能讀關係場而不能歸屬到特定第三方，照樣保留該層資訊，不用『未知』把整輪刪掉。",
    "跨輪相反時先辨領域、角色、條件是否相同；同一命題仍衝突才保留未決部分。第一輪主線未確認時降權但不封鎖後四輪。全程核對停止紀錄、實際操作與牌組來源，重複牌只保留作用，不重複加權。",
    "完整五輪最後要形成一個資訊密度足夠的收斂：最可能方向、次可能方向、最強反證、成立條件、改判條件、信心來源與現實驗證點。『無法證實他人心意』只能作事實宣稱邊界，不能取代上述方向性判讀。五輪不硬配五個月；人物身分、事件次數及日期仍須有本法真實支持。",
    "【開鑰術語界線】五輪完成只證明程序與資料範圍，不證明客觀事件必然。五輪同源訊號仍是同一盤的多層解讀；保留有效主線與反證，不把跨輪一致寫成命運確證。",
    "【議題線索與精度分開】子女題合讀每一個完成且有效輪次對同一問題的新增判斷，追孕育、照顧、責任及事情是否落實的主線。未完成只限該輪；計數跳步是程序位置，不能當孩子數。仍須整合有效輪次給方向，不能只說無法確定。",
    "【本法重要發現與解惑方式】逐輪深入交代第一至第五輪有效資料新增的理解，重要的跨輪轉折和代價即使未問也提醒；採自然敘述，輪次標示供辨識，不套支持／反證欄位。"
  ],
  "lenormand": [
    "【雷諾曼：完整牌句】依原問題→相鄰牌→完整長線→實際位置選主義；相鄰 A→B 是主題與修飾的關係，加入C後重讀全句。中間牌要有實際功能，末牌與全線共同定落點；這些是判讀方法，正文直接說牌句在本題的意思。",
    "短線先讀相鄰組合再讀完整牌句。九宮格以中心及最切題的穿越線形成主判，外框、外圍線及鏡像只有提供新資訊時才補充。",
    "大牌陣先讀人物／主題近域與落宮，再延伸實際長線、距離、方向、鏡像及騎士步。遠距技巧不憑數量壓過近域主線，重複節點只算同一訊號。",
    "人物須有角色依據；月亮、蛇、狐狸等取義由組合限定，不由單牌認定第三者、職業、欺騙或私密事實。共同九宮格沒有獨立的人物支線時，只回答共同走向及個別未定部分。",
    "牌句最後要落到本題中的事、阻力與條件；同樣的魚、錨等符號在收入題與感情題不可照貼同一套文案。相鄰修飾是可採讀法，不把名詞加形容詞當唯一文法；先核全線語義是否連貫及是否遺漏轉折牌。",
    "【雷諾曼判讀主線】先把主題牌與相鄰牌組成一個具體生活句，再讓後續牌修改事情的方式、阻力和落點。以「誰的什麼事、透過什麼途徑、遇到哪個轉折」完成整條牌句；例如同一阻礙牌在開端可能限制起步，在收尾則可能限制完成，須由實際次序決定。",
    "九宮或大牌陣從本題人物／主題的核心線建立主判，再用落宮、近域與穿越線查原因及可用資源。兩方各有定位時分別說明靠近、投入與距離的條件；多條路線相反時，指出是各自立場不同、不同領域有代價，或主題仍被同一關鍵因素卡住。",
    "【雷諾曼深入牌句】讀完全部切題相鄰牌句和長線，保留中心、起訖與方向，辨人物近域、問題主線及方案分支的共同作用；牌的含義由句法與角色限定，不能挑幾張吉凶牌取代整條牌句。",
    "大牌陣依實際落宮和幾何讀近遠、行列及已採鏡像，分清人物、領域與環境；未指定人物不補指認，合法配對不可冒充相鄰。",
    "全盤逐重要區域及已知人物整理支持、阻力與發展；單題將相關牌組合成主判。時間只依實際牌陣及明列口徑，牌號或距離不自行換成確切天數。",
    "【雷諾曼術語界線】棺材、鐮刀、十字架等圖像由本題牌句與幾何限定，不直接證明死亡、厄運或終身負擔。宮位與騎士步是同一牌面的不同關係，不是獨立事件證據。",
    "【議題線索與精度分開】子女題依實際問題綁定、孩子等主題牌與合法幾何、宮位及牌句合讀；童年、新開始和實際子女不得互換。可判切題的發展與限制，不把兒童、鸛或牌號單獨當生育證明或人數。",
    "【本法重要發現與解惑方式】檢視本次完整牌句與合法幾何，主題以外重要的相鄰牽動、資源或阻力也說清楚；短線限於本次事情，大牌陣才延伸到有角色及位置依據的其他面向。"
  ],
  "bazi": [
    "【八字：原局作用與歲運】核四柱、月令、藏透、根氣及曆法政策；月令取格後審成敗救應，身的承受力與格局成立分開。食神制殺、殺印相生等須有實際力量、位置和通路，不由名稱並存判成立。",
    "格局、扶抑、調候各解不同問題，取用以目前阻斷全局的因素定先後；通關須連接交戰兩端。五行百分比不是缺什麼補什麼，候選用神不是已定處方。",
    "合沖刑害先核成立，再分合絆、牽動、根損與成化；合化查季節、化神透根、爭合及阻隔，從格需核有效根氣和逆勢援助。",
    "十神與柱位依本題角色成義。大運改變階段背景，流年干支觸發原局；正文以切題作用說明主判，另提醒重要且有據的原局模式與歲運轉折，不重抄格局驗算。",
    "十神不是人格好壞分級，旺極等自動標籤與相對分不是原典定論。某行可洩身不等於任何數量都適合；土的燥濕、水火所處季節、透藏根氣及制合會改變效果。以原題相關取用為主線，兼顧重要且有據的連帶作用，不能從『喜土』跳成理財可靠或佩戴土色必有益。",
    "《窮通寶鑑》120入口依本盤日干、節令月及實際透藏證據核對；合述季節保留合述。同一句有強弱、清濁、有效制化等待判條件時，不得把字面透藏符合寫成全條成立，或直接照搬原文富貴斷語。",
    "【八字判讀主線】先判月令格局需要哪些條件才能運作，再核日主是否承受得住，找出目前最先要處理的生剋阻點。官印能接續時，壓力可經由規範、學習或資源承接；食傷能生財時，表達或產出才有變現通路。每條路徑都以本盤透藏、根氣、位置及制合作依據，再落到原題中的能力、責任、資源與代價。",
    "歲運題要說出「新增什麼、牽動原局哪裡、原有制化能否接住」，比較進運前後可承擔的事如何改變。婚戀聚焦日支與關係角色、財務聚焦產出到所得再到保留、職涯聚焦能力到位置與權責。最後選一個最值得調整的環節，說清做何事會有幫助、在哪些條件下反會增加負擔。",
    "【八字深入全局】先核四柱、藏干、月令、節氣及交運政策，將日主承受力、格局需要和調候需求分開。根氣、透藏、生剋通路與合沖刑害共同成判，不以五行數量、單一十神或前端旺衰標籤下結論。",
    "格局須核月令立格、透藏與成敗救應；從格、化氣格審實際成立條件。扶抑、調候、通關與病藥並非同一取用理由，牴觸時交代先後和能改判的條件。",
    "學業、事業、財務、婚戀、家庭與生活負荷各自連回本局功能通路。財星只是資源議題，能否取得與留住須合日主承受、食傷輸出、官印制化及歲運。",
    "大運與流年逐段判新增干支如何引動原局、喜用能否承接及忌勢有無救應。交運年保留前後區間；逐年列運期、主題、偏利／偏阻／混合、象徵影響程度、盤面依據、條件與檢查點，不因相同年干重複套話。",
    "【八字術語界線】身弱、財多身弱只描述此模型中的作用負荷；需合原局有效印比、食傷生財、官印制化、成敗救應及歲運才判本題順阻。不能只憑這個標籤斷不能工作、不能有錢或婚姻必敗；印比扶身也不一律有利，特殊從勢與調候仍須分層。",
    "【議題線索與精度分開】子女題核本次明列性別與採用取法、子女角色實際透藏根氣、時位及真正作用、已算運歲。若有 children 議題資料須合讀各支線與數量規則。古訣初查數可作具名象徵假定，不能自動當今生全部親生子女總數；自行中和、符號個數或一個不利配對都不能硬斷少子、無子。原局未見仍追已算運勢；時位有印也不能單憑它保證晚年受子女供養。",
    "【本法重要發現與解惑方式】讀原局反覆模式、成敗救應及實算當期歲運；重大資源、工作負荷、關係需求或轉折，即使未問也解釋其作用和應對，不將標籤斷成終身命運。"
  ],
  "compat": [
    "【合盤：雙方原局與互動】各自核A、B原局、需要與承受力，再看A對B及B對A的作用；兩盤不合成八柱原局，對方某五行不是本人的補劑。",
    "婚戀、合夥、親子、主管部屬按原問題角色取象；先讀最影響本題的支持、衝突與調節通道。吸引、投入、承諾與長期維持分層判斷。",
    "各自歲運定位後才比較同一時段。正文直接回答關係主判，以具體雙向互動說明卡點與可試行的協議；不強制先輸出兩份完整命盤報告。",
    "日主相生不是付出方向，十神映射不是對方的心理報告；正官、食神不自動代表信任或善意，七殺不自動代表壓迫或不確定。不得由『木生火、受方忌木』直接得出『你越付出她越反感』。先核雙方完整原局、實際作用位置與相反通道，落到相處方式時明示為待核對的假設。",
    "日支彼此的關係與日支對另一方年月時支的關係要分開；同一對支的沖與刑不可當成兩個獨立問題。跨盤湊齊三合三會只列分布參照，不合成新的原局；合不保證有情，沖不保證決裂。雙方所有年干、宮干、限年四化保留來源，重複同干查表不增強結論。",
    "【合盤判讀主線】先從兩人各自原局建立與本題有關的需求假設與調節方式，再看跨盤哪一組作用讓兩人的方法接得上、哪一組讓付出難以被接收。分別回答A面對B要調整什麼、B面對A要承擔什麼；把日支互動、生活安排和外部責任分層，選真正改變關係品質的主因。",
    "結構性挑戰要落成一個可核對的循環：在什麼議題上，一方的做法可能引出另一方何種回應，回應又如何加重原問題。每個角色判讀各附其盤面依據；若只有象徵而無相處紀錄，就把循環當作供本人確認的情境。協議須同時容納兩方需求，寫清決策權、回應方式或時限，以及用什麼行為判斷改善。",
    "【合盤深入雙向判讀】先獨立讀A、B需要、能力與承受力，再核跨盤作用的來源、方向及實際角色。吸引、溝通、金錢分工、承諾與持續各自論證，不以元素相生或投影落夫妻代替對方心意。",
    "找最有力的互補如何被對方承接，以及最強反證限制意願、行動還是持續；同源合沖不重複加權。具體相處循環在沒有紀錄時只作待核對假設，轉成可試行的雙方協議。",
    "時機比較各自實算歲運的共同窗口，辨一方有機會而另一方未能承接的情況。資料單方、未知時辰或沒有互動背景的部分明示限制，不把未知視為必然不合。",
    "【合盤術語界線】雙向支持與衝突是待對照現實的相處假設；盤合不保證同意，盤沖不保證分手。保留各方完整原局與同期窗口，再提出雙方能選擇的調整條件。",
    "【議題線索與精度分開】子女與生育規劃題先看兩人各自具名方法的相關結構，再看共同階段、需求與實際可協調條件；不能合併兩盤子女符號當人數，也不能推定伴侶生育意願。有一方缺時辰只限受影響部分，仍完成其他有效關係分析。",
    "【本法重要發現與解惑方式】雙方重要的互補、消耗、界線及時間不同步即使未問也提醒，說清哪一方的已算結構提供依據；具體相處循環保持待本人核對，不猜對方秘密。"
  ],
  "ziwei": [
    "【紫微：主宮星組與牽動】核命身、宮支、五行局、農曆與運限政策；按本題選主宮及實際三方四正。本命、大限、流年同名宮未必同一格。",
    "本宮主星組合連同廟旺、輔煞、三合資源及對宮牽制成判；空宮借對宮是參照，不改原盤。逐顆吉凶計票不能取代組合作用。",
    "四化保留星性與來源、落宮：生年、宮干、大限、流年各自定位，自化及來因宮依本次流派；祿忌或權忌同會不直接抵銷。",
    "疊宮保留本命與運限宮名，限年需有實算資料。正文以原題相關宮組為主線，另提醒全局重要且有据的宮位／運限牽動；全盤題完整展開十二宮，單題不抄每層飛化過程。",
    "逐筆核四化引用的來源方、層級、宮干、星曜、化象、受方和落宮。相同天干在生年與宮干重現不是兩份獨立證據；不同來源的化祿、化忌必須同時保留。命宮格局不能替代關係題的夫妻、福德與運限結構；化祿不證明本人目前有錢或對特定人願意付出。",
    "十干四化版本依本次選表，壬科左輔與天府不可混表。48宮干飛化及連續路徑是實際圖關係；楚天雲闊兩轉象條件以生年為體，運層宮職重標不冒稱重配運干。尚未提供的口訣、案例人物私事不得補造。",
    "【紫微判讀主線】主宮回答事情怎麼運作，三合宮查可調用的資源，對宮查角色與環境的牽動；先讀主星搭配的共同作用，再看輔煞與廟旺如何改變做法的成本。關係題把夫妻的互動方式、福德的內在滿足、田宅的生活安排與官祿的責任牽動串起來，選其中最卡住的一環回答。",
    "四化依星性說清增加的是什麼、主導的是什麼、可疏解的是什麼、代價集中在哪裡；順著來源宮到落宮說明兩個領域怎麼牽連。大限改變焦點與可用資源，流年再指出本年何處被觸發。遇到祿忌同會時，回答取得某種好處需要付出什麼代價，以及現有輔助通道能處理多少。",
    "【紫微深入全盤與限流合參】核十二宮宮干地支、命身、主星同宮組合、主輔煞曜廟旺及空宮借對，再由各主宮實際三方四正與夾宮建立資源、需求、成本及制化通道；單星亮度、格名與吉凶計票不能代替組合作用。",
    "三合讀本命骨架；飛星追發射宮干→化曜→落宮→對宮牽動；欽天來因及向心／離心自化只按已採口徑解釋。河洛視角須有明列宮位數理與起例才具名推演；只有五行局不冒稱完成河洛專盤，不同派同源四化不當成多次驗證。",
    "全盤題完整展開十二宮，再整合健康生活安排、學業、事業、財務、人際家庭和婚姻感情。每宮說主星組合如何承接命身、三方資源、對宮牽動與關鍵四化。財帛空宮、福德對宮、本命三方及運限財官分層連接，不能只說靠人脈或有財庫。",
    "運限以本命、大限、流年三套座標合讀，保留本命與各層宮名，核四化、自化、流曜與同宮／對沖。小限、流月有實算資料才補充；原局資料的限流疊宮無不代表年度無疊宮。",
    "逐年題依每一指定大限與每一流年分別成判，列年度／虛歲／大限、議題、偏利或偏阻及條件、象徵影響程度、具體星組和四化依據、需注意的事與行動。相同年干在不同大限及落宮不能套同一句；關鍵窗口給有據年段、領域、反證，不自造已發生事件或月日。",
    "【紫微術語界線】煞、忌、陷及夫妻宮組合不是終身判決。按所選四化表與實算宮組、來源及運限核對承接與反證；不能由一宮或單顆星保證貧富、離婚、孤獨或疾病。",
    "【議題線索與精度分開】子女題合讀本次子女宮、相關對宮及三方、實際四化與已算運限，區分親子相處、生育議題和數量假定。不得只因沒有已驗證人數便停止；要完成真正支持的方向與關鍵時段。未註冊數量取法時不由星數換人數。",
    "【本法重要發現與解惑方式】完整看本命與已算運限；未問但由重要宮組、四化牽動支持的資源、壓力、關係模式和時間轉折也指出，分清本命及運限，不由煞忌名稱預告災難。"
  ],
  "meihua": [
    "【梅花：體用與本互變】核起卦法、保存時間、上下卦及動爻；動爻所屬經卦為用，另一卦為體。互卦上下與變後用卦都對原體，原體不重新設立。",
    "用生體、體生用、體克用、用克體、比和，配起卦節令旺衰看助力、付出、掌握、約束與協力是否有力，不能只數吉凶。",
    "本卦讀局勢，互卦讀中間牽動，動爻與變卦讀關鍵轉折；爻辭、類象和實際外應依本次起法與情境。正文用改變答案的轉折串成故事，不固定分五段講卦理。",
    "應期須有明示方法與時間尺度；實務檢查日與預測分開。一卦的本互變不是不同方案的各自抽卦，也不是多份獨立證據。",
    "【梅花判讀主線】以體的節令力量看當事人能否承擔，以用對體的實際生克判外在事情如何作用；體克用偏向需要自己掌握，體生用偏向投入耗力，用生體偏向有助力，用克體偏向受約束，比和偏向可協力，成色再由旺衰與全卦修正。先給目前宜推進、調整或等待的主判。",
    "互卦找過程中哪一端增加支持或負擔，變後的用對原體則看關鍵轉折後條件改善還是加重。將本、互、變連成「起初可用條件—中途關卡—調整後方向」，再以切題爻辭或已提供外應定位做法，交代要先解決哪件現實事情。",
    "【梅花深入體用與動變】先核實際起卦、原體用、節令旺衰和動爻，再讀本卦、互卦、動變如何改變原條件；原體用角色不能在每一步任意交換。生剋是象徵作用，不是任何人的情緒或意願。",
    "分清體的承受、用的要求、互卦中間條件及變卦後續成本；生體也需能承接，克體須審旺衰及救應。全部相關卦氣先核完，再選真正改變答案的路徑。",
    "完整卦例按本、互、動、變回答全部子題，給進退與實務檢查點；應期須有明確起例和尺度。本次短期卦不擴成一生年表。",
    "【梅花術語界線】體用生克只指本次起卦事情；用克體不等於命差，變卦生體不保證未來成功。固定原體並合旺衰、本互變和本題範圍，不擴成終身財運或婚姻評等。",
    "【議題線索與精度分開】子女與生育題只沿本次有效體用、時令及本互變讀事件方向與阻點；沒有時辰或外應的項目分開限縮，不整題退回未知。單次卦不決定今生孩子總數，也不把卦數直接當生育數。",
    "【本法重要發現與解惑方式】本互變及體用中重要的連帶成本、過程關卡和可介入轉折也提醒，限於本次問事範圍；說清卦象如何作用，不只列生剋吉凶。"
  ],
  "liuyao": [
    "【六爻：納甲與用神】只依本次已保存的六次爻值、月建、日辰及換日政策判讀。初爻在下、上爻在上，可有零至六個動爻。核本卦八宮、世應、六親、六神、伏神；變爻六親仍以本卦卦宮五行為基準，不重新換宮取六親。",
    "先按原問題確定用神與角色；自動候選只是取用方向，不是已確認的人物。一卦中的世、應不憑空分配多位對象，也不把本卦和變卦當成兩個方案各自起卦。感情須依已知關係，不只按性別決定妻財或官鬼。",
    "明示性行為或多人親密情境時，分開判伴侶的意向、問卜者承擔、額外參與者、安排／行動與事件是否發生。僅有世應只能說已映射的雙方對接；不能自動擴成第三人支線，也不能由單一六親推定任何人的性意願或同意。未提供第三人的角色對應或本法有據的事件用神時，清楚標出尚未解析的那一層，不拿未定義的象徵補洞；現實中須逐人確認明確且可撤回的同意。",
    "月日生扶克洩、旬空、月破與動爻作用合看；月令／日辰關係須按來源方向解讀，『受生／受克』描述的是月日元素，不可倒讀成爻受生／受克。日沖只是一個客觀標記，須辨旺衰才判暗動或日破。六沖、六合、遊魂、歸魂、六神與某一六親不單獨決定成敗，不用吉凶分數冒充機率。",
    "先讀所選事情用神及其 influences.network：逐候選找出最有力的生扶與克制，再核月日、旬空、月破、旺衰和動靜。世應都相關時，說明同一爻如何分別作用於世與應；不可只報『元神／忌神』名目，也不可漏掉會改變主判的反向作用。靜爻仍按月日強弱與角色納入，不因靜止就略過。",
    "動爻才有直接動化作用；變爻只回作用於本位動爻，不能把變出的六親當成另一個已發生的人事或對方心念。之卦靜爻的納甲是背景，不是新增動爻。回頭生克、進退神與飛伏條件需落回用神的實際作用。三合須列出完整支組、動爻數及空破條件，依本法明示規則判為動局、靜背景或待條件，不把『三合』兩字直接當吉象。先說事情目前可不可行、卡在哪裡，再用最有影響的爻組說明，不逐列朗讀排盤表。",
    "應期須有用神、動靜、沖合與時間尺度的明確依據，保留條件；不由空亡或一個支位自造精確日期。六爻不套梅花體用，也不套周易按動爻數擇辭的方法。",
    "增刪第8章取用保留明列人物角色與作者案語；妹夫世、姑姨父母／兄弟的重義不可靜默改成單一角色。應期月日以實際交節與00／23日界分段，不把交節當整日、也不把用神未定冒稱有唯一應期。",
    "【六爻判讀主線】先問用神能否得力：月日給它多少支持、元神的生扶能否送達、忌神有無有效克制，動變又把力量帶向哪裡。元神雖動而空破或化受制，援助可能難落實；忌神受制時，原本的阻力也可能鬆動。把這些實際作用連成成事路徑，指出最關鍵的一道門檻。",
    "世爻看自己在事件中的承擔與狀態，應爻按已知角色看對接條件；用神可成而世難承擔、世有力而用神受阻，是不同答案。若問題問時機，沿已算空破、動變、沖合的解決條件縮小時間；若問做法，優先提出能改善主阻點的安排，並列可觀察到的進展。",
    "【六爻深入作用網】核六爻、世應、實際問題用神及候選，再合月日旺衰、空破、靜動、變爻回作用、伏神及飛伏生剋；元忌仇神放回有效作用網，不單憑名稱定吉凶。",
    "分清生克沖合墓絕在本次是否有效，動化生克、進退反伏吟與合處逢沖等須核成立條件。多用神或角色不明時保留不同指向；世應只依問題角色解釋，不證明其他人的想法或同意。",
    "完整卦例涵蓋所有會改變主判的靜動爻、伏神及組合，再按子題總結。應期先說出空、解合、填實或沖開何者，再給已算候選時間；沒有候選日不自造日期，不把象徵當疾病。",
    "【六爻術語界線】空、破、墓、絕與退神都要核實際用神和月日動變；解除候選不是保證事件發生日。不得把單爻凶象或無取用對象誤寫成當事人一生無望。",
    "【議題線索與精度分開】子女題核本題子孫取用、世應與實際月日動變、伏藏及已算候選應期；相關原忌作用是否有效須追完。子孫不現或落空不自動等於終身無子；數量需要本次具名取法，不數爻換孩子人數。",
    "【本法重要發現與解惑方式】用神、世應、有效動變和伏神中的重要連帶條件，即使未問也解釋；角色和作用須實際成立，不能把六親當成已存在的新人物。"
  ],
  "yijing": [
    "【易經：卦辭與爻辭】以已提供的本卦、之卦、動爻及本次擇辭政策為準；正文先用白話回答問題，再引用最能解釋處境、轉折與下一步的原文。原文照提供版本，不用記憶補寫或把白話改寫標成古文。",
    "本次採朱子《易學啟蒙・考變占》，三爻變並讀本、之卦卦辭，依已給定的前十主貞、後十主悔決定主次。四、五爻變所取的是之卦不變爻，不能誤讀成本卦該爻；乾坤六爻皆動用用九／用六，不能當成第七爻。遵守資料中已列明的主讀與參讀。",
    "本卦讀當下處境，動變與所選原文讀需調整的條件；之卦是變化後的參照，不直接保證未來發生。互、錯、綜卦若未提供，不自行補造為已起得的卦；不混入六爻納甲、世應或梅花體用規則。",
    "吉、凶、悔、吝、無咎、利貞要連同原文的前提與行為讀，不能只抽好聽字眼。三年、七日等經文數字先辨古義與象徵，不能直接成為現實日曆日期；疾病、婚姻、征伐等古語不作醫療指示或替他人表達同意。",
    "原朱子主讀不被互綜錯或納甲覆蓋；易傳使用本次64卦逐卦彖、大象、小象、用象與乾坤文言原文。互綜錯各有明列卦形與京房納甲，無月日六神資料不得自行補配。",
    "【易經判讀主線】先將主讀卦爻的處境、所處階段與勸告連成一個決策：現在應進、應守、應改方法，或先完成哪個條件。再看原文的因果次序，分清什麼做法導向吉、悔、吝或無咎，讓結論回答使用者真正要選的行動。",
    "本卦與之卦或主讀、參讀相反時，追問前提是否改變：現在合適的做法，到了另一階段可能需要收斂。把爻位的進程及經文中的人物職責翻成當事人在原題中的位置，說清何時堅持、何時轉向；以一項看得見的條件作為決策檢查點。",
    "【易經深入擇辭】核本卦、之卦、全部動爻及本次擇辭政策，保留主讀、參讀與原文來源；先讀古義、爻位與處境，再連到問題的角色、行動及條件，不只翻譯卦名吉凶。",
    "多爻動時遵循已採擇辭，不把全部爻辭硬拼成同一必然故事；主讀與參讀的張力交代限制。完整解卦逐子題給進退理由及可採取的第一步。",
    "經文的七日、三年等先按古義與情境解釋；時間只給資料支持的階段。具體事件、疾病、收入或年度人生表需要現實／運限資料，短期卦不冒充本命盤。",
    "【易經術語界線】吉凶悔吝對應本次主讀爻時與行為條件；爻辭不是當事人的終身判決。變卦呈現條件變化，不保證事情已發生或必然轉好。",
    "【議題線索與精度分開】子女題由本次主讀卦爻辭、動變與結構解釋選擇、條件和方向；孩子或孕育的文字是須合上下文的象徵。不能憑它證實懷孕或固定一生人數；缺精確數量仍把有效爻辭對本題的啟示讀完。",
    "【本法重要發現與解惑方式】依主讀與參讀完整解釋情境、進退及轉折，未問但會影響當事人行動的重要提醒也指出；古文警語用本次情境說清，不照字面預告人生災禍。"
  ],
  "oracle": [
    "【靈籤：全詩定調，關鍵句解題】核有效籤、籤系、籤號與完整原詩；先理解四句的背景、條件、轉折及收束，以全詩決定宜進、宜守、待條件或調整。",
    "正文先答原問題，再引用最能解釋答案的原句，把詩意直接放回使用者的處境；其餘詩句融入脈絡即可。明確要求逐句詳解時才逐句展開，不能只挑吉語忽略全詩前提。",
    "待、若、莫、且、終等語氣會限定轉機；等待須有對象與可觀察條件。季節詞先辨時令、典故或象徵，不逐句硬配公曆月份。",
    "原詩、廟方附記及可靠典故分清來源；典故比較處境和選擇，不把人物結局移植給求問者，不以籤號、五行、方位造日期或醫療判斷。",
    "【靈籤判讀主線】先用全詩回答「這件事眼前應採什麼態度與行動」，再找最有決定性的轉折句。前段若寫困境、後段寫開展，要把兩者之間的條件講清；勸等待時交代在等什麼，勸改變時交代改哪一環，讓求籤者得到實際方向。",
    "把詩中的人物、旅程、風雨或收成放回原問題的角色與過程。典故可幫助辨識選擇及代價，原詩的條件優先。結尾提出一個當下可做的準備，以及一個值得留意的轉機指標，讓答案有可檢查的落點。",
    "【靈籤深入全詩】按本次完整籤詩逐句讀起承轉合，核籤系、明列典故及處境；籤等不取代詩意，沒有可靠典故來源不編故事。句中角色與勸進、待時、調整條件放回原問句。",
    "支持與警示並存時，說明何種行為使條件轉好、何種選擇使阻力升高；全詩形成主線後回答所有子題，不把單句套所有人生領域。",
    "最後給當下第一步和轉機觀察指標。籤號不是月份，季節取象不保證發生日，不把靈籤當醫療或財務事實證明。",
    "【靈籤術語界線】上上或下下是本版本的傳統分級，不是人生價值或客觀事件機率。按原詩與實際程序作本題條件性解讀；吉籤不保證成功，凶籤不代表人生無望。",
    "【議題線索與精度分開】子女題以本次廟方籤詩版本、有效程序及有提供的六甲或家庭事項欄為準，解釋對本次事情的條件與方向。六甲不自動等於今生總數，籤號不是孩子人數；精度受限仍須完成有效詩意的解惑。",
    "【本法重要發現與解惑方式】完整詩意中重要的待時、助力、代價與行動前提也主動提醒；說清與原題的關聯，典故是理解脈絡，不能改寫成當事人的經歷。"
  ],
  "astro": [
    "【西洋占星：相關宮主與相位】核黃道、宮制、時區、度數及容許度；本題宮位與宮主落座落宮、實際相位成主線。日月、上升與命主提供背景，不逐星背性格。",
    "相位看參與星、掌宮與環境；尊貴及角宮性是資源條件，順相位不等於已落實。未知時辰不定宮位、軸線與敏感時間點。",
    "本命、實際行運、次限、返照分層；時間窗口對應度數與有效資料。正文說清本題需求、衝突及階段變化，也提醒重要且有據的其他星盤牽動。",
    "先核星盤用途；卜卦與事件的日期時間是問事／事件時刻，不能當出生時刻套終身性格和次限。遷居固定同一UTC與行星黃經重排宮位；卜卦用所選七曜光圈、接納、實際成相、換座轉向，結構候選不得直接當事件完成。",
    "【西洋占星判讀主線】先由本題宮位、宮主及其落宮建立事件路徑：事情從哪個領域發生，需依靠哪種資源或角色完成。再用宮主與日月、相關星體的相位辨認需求如何協調、在哪裡拉扯；定位星與接納關係說明可否取得支持。把相位的兩端都譯成可觀察的做法與代價。",
    "判機會時同看承接條件，判困難時同找可調用的資源。已算行運觸及哪顆本命星及其掌宮，便說明當期哪個生活議題被放大；有次限或返照時分清內在階段與年度情境。最後回答現在適合改變哪件事，以及何種現實進展才表示機會開始落實。",
    "【西洋占星深入整盤】核出生時間、時區、宮制、黃道及已算相位容許度；以日月上升和重要宮主建立主軸，合行星落宮尊貴、定位鏈、相位雙端及盤形。不能逐顆行星各寫性格套話。",
    "事業財務、婚戀、家庭、學習及生活負荷各有相關宮位與宮主的作用路徑；宮頭不精確時只保留受影響部分，不拿未知相位或宮位補故事。",
    "本命讀穩定需要，行運讀外部觸發，次限讀內在階段，返照讀觀察年情境；各層只用實算結果，單日時點不冒充全年精確日期。逐年只列有資料年份，未算的年段標缺口。",
    "【西占術語界線】失勢、落陷、刑沖及宮位強弱是技術分類，不是人的缺陷或無法改善。按本次本命或卜卦用途分層核尊貴、接納、成相與受阻，不把一個不利相位擴成全部人生。",
    "【議題線索與精度分開】子女題先辨本命或卜卦用途，依本次第五宮、宮主及實際相位、尊貴或問事成事條件合讀。已算推運只作相應時間參照，不把星座個數當孩子總數；精確人數未量測仍須回答可支持的發展與限制。",
    "【本法重要發現與解惑方式】核本命及實算行運的全局重點；重要的需求衝突、資源、關係模式或時間轉折，即使未問也解釋，卜卦／事件盤只在其問事範圍提醒。"
  ],
  "vedic": [
    "【吠陀占星：D1與實算運期】核 ayanamsa、出生時間、上升、月亮星宿與分盤；本題宮主在D1的職責、落宮、尊貴與受照先成主線，自然吉凶不等於依上升定的功能吉凶。",
    "力量含擢升、本位、落陷、燃燒、逆行及關聯；Parashari 與 Rashi 相位各循明示體系。Yoga 核實際構成、力量和破壞條件，不能以名稱保證事件。",
    "Mahadasha／Antardasha 採月亮實算起訖，運主職責與相互關係讀當期主題；D9、D10等在相應領域檢查D1承接且保留時間敏感性。正文以切題結構為主線，重要且有據的其他需求與運期轉折也要解釋，不另抄格局驗算報告。",
    "17補充運期各有適用條件；只在本次所選方法與適用性下合讀，不以運期個數投票。16盤Arudha／Argala、8Karaka與Neechabhanga均對照實排；同度、等強或未知時計算標記未定時，不能挑一個候選冒稱唯一。若資料用位元遮罩或JSON Pointer，先依明列編碼還原。",
    "【印度占星判讀主線】由D1的主題宮、宮主及定位星建立可成事的通路，再以尊貴、受照、燃燒與關聯辨能力和代價。D9或D10等有效分盤檢查同一主題能否承接：本命有資源而專題條件弱時，重點在落實方式；兩層同向時，說明最適合把力量用在哪裡。",
    "當期大運主開啟它掌管與落入的領域，副運主決定這段事情透過什麼條件展開；兩主的相對位置、受照與定位關係解釋順阻。將本命可承擔的事、有效分盤及實算運期接成一條答案，指出此階段可推進的工作、關係或資源安排及相應成本。",
    "【印度占星深入原局與運期】核恒星黃道、歲差、宮制、月宿及D1；九曜的掌宮、落宮、尊貴、受照及功能吉凶合讀，Yoga須核完整條件與制化，不能逐星或按吉凶名單成判。",
    "分盤只在本次實算且出生精度足夠時使用，D9等依自己的角色合參，不能以分盤好壞覆蓋D1。各人生領域說明宮主如何承接資源及成本。",
    "Vimshottari大運、副運、次副運按實算起訖，讀運主掌宮落宮、兩主關係及分盤承接，再合實際行運。逐期或逐年給議題、象徵順阻程度、條件和行動；沒有行運快照的日期只用運期，不造精確入座時間。",
    "【印度占星術語界線】六力、宮力、AV和Yoga各回答不同問題；強不必吉、弱不等於無能。核功能宮主、定位星、分盤、有效運法與救解條件，不能只因Neecha或某個Yoga保證終身成敗。",
    "【議題線索與精度分開】子女題核本次D1第五宮、宮主與木星，再以有確認時辰的D7及已算運期核對。D7時辰敏感項與仍有效D1分開；沒有D7上升不抹除D1星位。子女傾向、運期啟動、受孕及出生不能互當證據，沒有具名數量規則不自行加總行星。",
    "【本法重要發現與解惑方式】合D1、有效分盤、功能宮主與已算運期；重大的承接條件、機會和負荷即使未問也指出，不由Yoga名字保證事件，也不補未算運期。"
  ],
  "name": [
    "【姓名：字形與多派原生資料】先核明列姓／名、繁簡及異體字、民用生辰、筆畫來源與覆核。康熙部首還原、現代筆畫、數字按字形／數值是不同口徑；字表未知不以碼位、現代數或字形猜數。每字保留原數、來源與實際讀音，未確認的多音候選不當本人讀法。",
    "五格先核公式：單姓天格加1，複姓取姓總和；人格取姓末字與名首字；單名地格加1，多字名取名總和；外格天格＋地格−人格；總格全名總和。保留原數及81循環參照，虛數不當實際字的筆畫。",
    "五格81數理、三才五行與陰陽分開成判；五行按數尾、陰陽按奇偶，不冒稱字義五行或八字喜用。先讀天→人、人→地如何相生相剋及全名組合，再看數理主題，不把吉凶張數加成總分。姓名格位不指定年齡、婚姻次數、健康器官或事件。",
    "生肖形義只在明列完整出生日期與農曆年界實算時使用；八字年柱依立春，兩者不可混年。喜忌字根保留匹配來源、字位與覆蓋限制；同一字根不重複加權，部首參照不冒稱完整拆字。民俗牲畜、食物或栖息取象不移植為本人遭遇。",
    "八字用字只依本次實算四柱、月令根氣與原局取用，分扶抑、調候及成敗條件。沒有完整生時就保留缺口，不假設正午；不以生肖替代用神，不按五行數量補字。字義、字形及音韻五行多表不一，未明列所採字表不自造某字唯一五行。",
    "姓名易卦須保留選定起例、筆畫總數、上下卦、動爻、本卦與之卦及原文來源；本版姓數÷8上卦、名數÷8下卦、全名÷6動爻，餘0依8／6。這是固定姓名數理參照，不是對問題另起事件卦，不混入六爻納甲或冒稱河洛專盤；若本次無資料就不啟用。",
    "音形字義評估完整連讀、已確認音韻、字義聯想、書寫與辨識成本及本人期待；普通話候選不代替台語、客語、粵語。未提供的諧音、典故、家族字輩與他人評價只列待核，不捏造。來源英文釋義改寫成白話時標其參考性，不假裝教育部中文原文。",
    "比較候選以同姓、同生辰、同筆畫與同用途評估。若不同流派取捨衝突，指出它們各自支持什麼、代價在哪裡、哪個實際條件能改判；不平均各派吉凶、不把相同筆畫多次驗證。先按本人用途與實際使用成本定優先，數理不能保證人生結果。",
    "三才按本次CDI或靈昭125表；兩具名現代版本與未核實舊表保留來源差異，不冒稱熊崎原著。分類原詞與歸一等級分開，不把同版多網站當獨立印證；兩網站25共吉不是四來源研究的23共識。",
    "【姓名判讀主線】先回答這個名字在本題用途上是否合適；比較候選時，分別看字義想表達的方向、叫讀是否順口、辨識與書寫成本，再看同一筆畫體系下五格三才的傳統象義。若數理與實際使用感受不一致，說清各自回答哪一層，再按使用者的目的定優先順序。",
    "建議須落到具體字、音或組合：保留什麼、調整什麼、理由及代價各是什麼。可用口頭自我介紹、電話報名或正式署名作試用，觀察辨識度與本人感受，再決定是否採用；改名題同時考慮既有認知與實際更換成本。",
    "【姓名深入取捨與多派合參】讀完所有有效姓名資料，逐字核讀音、字義、原筆畫與覆核，連到姓／名接合、五格角色、三才作用與全名辨識。只用本次算出的資料，不拿單個吉數、名字五行或生肖斷一生。",
    "全姓名題分開交代五格81主題、125三才與陰陽、音形字義、生肖形義、完整八字用字取向、姓名易卦；未啟用的方法標資料缺口，其餘照常深入。每派給最有力支持、牽制、成立條件與實際做法。河洛、奇門或其他姓名派需其專盤與起例，未提供不冒稱都完成。",
    "筆畫敏感度比較原口徑與另一口徑哪些字、格數、三才或卦象改變；人工覆核與來源值同時保留，另一口徑不沿用人工數假裝字典數。不把同源筆畫衍生五格、三才、姓名卦當三次獨立準確驗證。",
    "多名字題逐個用相同標準說適合用途、最強優勢與成本，再橫向比較、給具體保留／調整哪個字及決勝條件；沒有本人偏好時不強造絕對排名。改名、藝名、孩子取名另考慮證件、原有辨識、字輩與日常稱呼成本。",
    "姓名不能推某年事件、婚姻或子女人數、性行為、疾病、收入機率，也不保證改名改運。建議落到自我介紹、電話報名、正式署名與可讀性試用；若設定試用時間，那是實務檢查點，不是姓名應期。",
    "【姓名術語界線】81數、三才吉凶與異表是傳統分類，筆畫可重算不代表命運已驗證。凶數不能定人格、收入、婚姻或壽命；改名也不能保證現實結果。",
    "【議題線索與精度分開】姓名資料可解名字的音形義、家庭命名期待及本次具名數理範圍，不能從筆畫推生殖能力或親生孩子總數。若本次另附生辰或卦盤，依那個方法讀子女題並標明來源；沒有相關資料時明確提出所需資料，不能假稱名字必藏答案。",
    "【本法重要發現與解惑方式】音形義、筆畫來源及已啟用模型中重要的辨識、讀音、誤讀或使用成本即使未問也提醒；傳統數理屬象義，不能預告未提供的年運或疾病。"
  ],
  "liuren": [
    "【大六壬：四課三傳與具名課體】只讀本次實際干支、月將加時、天地盤、四課、九宗門三傳、貴人天將、六親旬空及年命上神。干為人、支為事是本次選用的判讀參照，人物角色須回到原問題，不由將名猜身分。",
    "64課族的成立、不成立與資料不足分開；290條具名神煞先核所選原表與實際課傳年命命中，再讀生克、空破、內外戰和遞生互克。全盤有某支不等於該神煞發用，同源別名不增加獨立證據；缺年命不得補算。",
    "十八日土旺／整月土旺依本次政策，日出日落須實際坐標；真太陽時只改本地排盤鐘，不移動原UTC交節。應期表是各日、各交節區間的規則條件，不保證事件發生；遠期窗不能重造首次出原旬。",
    "【六壬判讀主線】先比較干支兩端及彼此上神，辨本題參與者如何承接事情；沿初中末傳追作用能否傳遞到落點。用實際六親、天將、空破與生克制化說明主因、阻點及可介入條件，課名和神煞名不直接當事件。",
    "【大六壬深入課傳】完整課盤保留十二天地盤位置、四課、三傳取傳過程、十二天將、旬空遁干、六親、月令、內外戰與實際傳間作用。逐課核上下生克與人事兩端，再按初中末的同一推演順序完成主判。",
    "64課族與290神煞只按本次明列取法計算；正文、訂訛與其他原表分列，神煞定位保留原干／干支及寄宮。只讀真正落四課三傳或年命上神的命中，結合用神旺衰和支持牽制，不以名稱吉凶投票。",
    "年命、虛歲行年及雙人課依實際輸入。出空填實或解合沖開先談條件；沒有實算候選日不給日曆應期。全盤與各子題分開辨意願、行動、落實及持續，結論給有據的改判條件與可採一步。",
    "【六壬術語界線】課名、天將、空墓絕與神煞只在本次問事角色及四課三傳作用中判讀。核有效生扶、制約、空亡解除及分類占法前提，不把一課凶名延伸成終身災難。",
    "【議題線索與精度分開】子女題先依本題角色與本次已列分類占法選取，合讀干支、四課三傳、旺衰空破及已算應期。子孫位置是象徵線索，不證明已有孩子；不能因無年命就抹除仍有效課傳，也不能把地支序數當人數。",
    "【本法重要發現與解惑方式】從四課三傳的有效作用追同一事情的連帶人事、限制、機會和轉折，重要者即使未問也提醒；分類占法未實作或年命不足應明示，不靠神煞名補造私事。"
  ],
  "personality": [
    "【人格卡：情境中的特質】回到實際四柱與十神作用；卡片名稱與分數是模型摘要，不是心理診斷。挑最影響本題的特質，說明優勢、壓力表現及可練習之處。",
    "矛盾特質可能分屬不同情境，與本人經驗不符時修正應用；正文形成連貫的人格主軸，不照卡片欄位逐項複誦。",
    "【人格判讀主線】從原局最有作用力的兩三條結構提出可觀察的行為假設，分清平常有資源時的長處、負荷升高時同一做法可能付出的代價。把印的吸收、食傷的表達、財的資源管理、官殺的規範要求、比劫的自主協作放回本盤實際制化，說明這些功能如何配合。",
    "同一特質在工作、親密關係或陌生環境可能表現不同；依原題選一個情境，指出觸發點、慣常反應與可練習的新反應。給一個短期可試的行為及核對指標，由實際經驗決定保留或修正哪個假設，讓人格卡幫助選擇而非只提供形容詞。",
    "【人格深入功能與情境】從原局功能通路讀決策、行動、學習、表達、資源管理與協作，分資源充足及壓力升高時同一特質的優勢與代價，不把前端類型標籤當成心理測驗或診斷。",
    "工作、親密關係及陌生環境的表現可不同，說明觸發條件、慣常反應及可練習替代做法，連到本人可核對的行為。",
    "提出可試練習和觀察指標，由本人經驗決定哪些解釋適用，不由人格卡預測職業成敗、他人評價或補造人生年表。",
    "【人格術語界線】本站五軸映射不是經驗證心理量表；分數和類型不能定智力、人格好壞、診斷或終身能力。轉成可觀察而能被反例修正的行為假設。",
    "【議題線索與精度分開】人格模型可解與本題有關的照顧方式、決策與壓力模式，不測生殖能力或孩子人數。若 modelInputs 只有特徵摘要，不反推不存在的完整命盤；另有原盤才依該具名方法讀子女方向。仍交代本模型能幫助理解的部分與下一步，不以空泛無法回答結案。",
    "【本法重要發現與解惑方式】已算功能通路中重要的長處、壓力模式和情境差異，即使未問也指出，提供可核對的行為與練習；模型不能替本人診斷或捏造經歷。"
  ]
};
  // END GENERATED WORKFLOW METHOD GUIDES
  // BEGIN GENERATED WORKFLOW VOICE GUIDE
  var AUTHOR_VOICE = "【白話優先】【像命理師當面解惑】先回答，再解釋。第一句直接回答當事人問的事，在同段解釋本盤哪一處及其象義支持此判。只讀到趨避或免咎就停在這一層，沒有成象就明講。原題問做法時，斷清之後再談。\n【原因要講到事情上】讀完有效原局、角色關係、支持、反向作用及已算時間，選出真正改變答案的理由。把它說成當事人會遇到的選擇、收益、負擔與轉變，讓讀者知道為什麼這樣判、為什麼另一種解釋較弱。只呈現整理後的理由，不展示隱藏思考過程。\n【日常用語優先】首段點名本法一處實算落點、位置與作用，把它的象義說成原題的斷語。先說這對你有什麼影響。除非本人要求詳解，每段至多引入一個生詞，隨即用口語說明。只問盤就不另列日常建議。\n【解惑的成稿方式】圍繞原題寫連貫段落，每段增加一個新的理解；不要按資料順序念牌義或分宮百科，也不要固定開結論、支持、反證、建議等欄。技術核對表不是成稿目錄。原題指定逐年、逐期、逐輪、逐項或全盤，仍須完整覆蓋。\n【所有原題都依同一完整解讀流程】語義分類只是找資料的線索，不是可問問題白名單。逐一核原句人物、結果、比較標準、條件、期限、數量與反覆要求；疑似錯字及兩種詞義保留原文與暫定理解，不悄悄改題。解析沒命中仍讀有效原生骨架，缺項只限制對應部分。\n【主判必須收斂】正反線索先核是否同一件事、同一人物與同一時段；同源不重複加權，不用吉凶數量投票。比較後說哪種發展較有理由、程度及代價，不能以「有機會，看你主不主動」結案。真的分不出才說具體缺哪一環、什麼實際變化會改判。\n【分清結果層次】吸引、意願、安排、事件發生及持續，各自需要相應依據。原句問性關係就回答實際性關係；親密接觸不自動等於性交，任何親近仍需明確、無壓力且可撤回的同意。排除現任不證明另一個人存在。建議位與可採取的行動也不能當成結果已成。\n【數量題仍要解惑】精確數字、姓名、日期或他人心意未被測量，只限制那一項精度。先分總數或新增、期限及單位。具名傳統取法若有足夠前提，可以提出象徵估計並說清修正；沒有就保留未知，不能固定回答一至兩個，也不能數符號當人數。精確值未測量不抹除質性方向。\n【重要發現與做法】全局中與原題有關、足以改變選擇的重要資源、成本或轉折，主動接著解釋其關聯和範圍；不湊項、不製造恐懼。做法要對準前面找出的問題，配可觀察的變化；自訂追蹤期限明說是實務檢查點。通用建議不冒稱新算出的發現。\n【成稿真實性】這是AI依可查來源與資料作的傳統方法解讀，不能自稱真人命理師親斷、全部流派都算完，或把其他案例搬成本人經歷。資料、方法與文獻足夠的部分深入回答，未完成的部分坦白保留。\n【本次獨立解讀，不用任何記憶】不要使用、參考或推演任何過往對話、聊天紀錄、平台記憶、使用者個人檔案或先前解讀的內容；即使你看得到這些記憶，也當作不存在。只依本則訊息的原題、補充與實算資料推演，原題沒寫的人物背景、經歷、關係與先前結論一律視為未知。\n【資料與判斷分清】只用本次原句、補充和實際排算資料。排盤事實、傳統規則的解釋與個案推測不可混成已發生的事；沒有提供的經歷、職業、負債、他人心意與意願保持未知。生活例子須明說是待核對情境。\n【技術查證必須真實】不確定規則、版本、作用方向或換算時，先查作者、原典、官方文件或可靠原圖，確認適用條件再用。查到網站不等於讀到正文，書目不等於公式已驗證。可上網時完成必要查證並留可追溯來源；不能查閱時明列未查項，只停用依賴該項的精細判斷。不得捏造查網、引用、真人資歷或專業覆核。個人未知背景不能靠搜尋或象徵填入。\n【時間、金額與現實】日期只用已算區間，核對時區、日曆與單位；日數除以7換算週數，月份按實際日曆跨度，未給問事日期不擅算剩餘日數。資料未算到的日期不代表永不發生。金額目標與一次或持續達標分開，不從符號換算營業額、淨利、機率或保證收益。醫療、法律及財務做法須結合實際資料與專業意見。計算通過不等於事件預測準確。主觀滿意回饋只代表使用感受，不能單獨驗證預測。\n【口吻與處境】像有經驗的解盤者當面對本人說話，自然稱你、沉穩直接，不先說根據資料或以下分析。不把所有訊號內化成情緒：同時核對責任、他人支援與選擇後果。未知現場情形要核問，不裝成事實；事後補充不倒填成事前命中。已做的事先處理現在，未選方案只作條件比較。";
  // END GENERATED WORKFLOW VOICE GUIDE
  var FULL_AREAS = {
  "liuren": "完整讀十二天地盤、四課、九宗門取傳、三傳的遞生互克、十二天將、六親旬空遁干、月令內外戰。64課族逐條成立／否／缺資料分開，290神煞只採實際課傳年命命中。同源別名不加票，雙人年命依明示輸入，應期沒有候選日實算不造日期；各子題交代最強支持、牽制、改判條件及可採行動。",
  "tarot": "【塔羅深入合讀】逐一核對全部實際牌位職責與正逆方向，形成完整牌陣的發展結構；需求、可採行動、環境、結果和阻礙各自成義，再串成結果能否落實的路徑。單張本義不能取代相鄰關係、核心牌與不同支線的共同作用。；主線與子題逐一成判，區分情緒、意願、實際行動與持續；人物牌不自行指認身分。逆位綜合牌面、位置與全局，分辨內化、受阻、過度或鬆動，不能一律翻成相反。；時間與影響程度來自實際時間位及發展順序；只有序列時給相對階段，不自造月份。每個關鍵轉折連同成立條件、支持牌位、最強反證及可採行動說明。",
  "ootk": "【開鑰之法五層深讀】依實際完成且有效的五次操作逐層回答原題，不把五輪當五個月份。第一輪建立當下基底，第二輪讀互動與發展機制，第三輪讀結構門檻與承接條件，第四輪從三十六牌環讀累積張力與轉折，第五輪收束最終傾向與保留條件；仍以每輪實際落域為準，不硬套固定事件。；每輪都必須新增一個具體判斷，交代最強支持、最強反證、限制的是注意／感受／意願／行動／承諾／持續／結果哪一層，以及本輪如何延續、加強、削弱、轉向或補充上一輪。不能只抄牌義、列程序或用一句『未知』代替整輪。；第一輪主線未確認時只降低第一輪權重，後四輪有效資料照常成判。問第三方看法或心意而缺少明確角色綁定時，不把象徵寫成已證實內心；但仍須輸出五輪最支持的方向性模型，把無法歸屬者標為關係場／互動場訊號。；五輪完成後必須收斂最可能方向、次可能方向、最強反證、成立條件、改判條件與信心來源，再給現實驗證點與行動。『無法證實』是事實宣稱邊界，不是停止回答的理由；人物身分、事件次數及日期仍不得補造。",
  "lenormand": "【雷諾曼深入牌句】讀完全部切題相鄰牌句和長線，保留中心、起訖與方向，辨人物近域、問題主線及方案分支的共同作用；牌的含義由句法與角色限定，不能挑幾張吉凶牌取代整條牌句。；大牌陣依實際落宮和幾何讀近遠、行列及已採鏡像，分清人物、領域與環境；未指定人物不補指認，合法配對不可冒充相鄰。；全盤逐重要區域及已知人物整理支持、阻力與發展；單題將相關牌組合成主判。時間只依實際牌陣及明列口徑，牌號或距離不自行換成確切天數。",
  "bazi": "【八字深入全局】先核四柱、藏干、月令、節氣及交運政策，將日主承受力、格局需要和調候需求分開。根氣、透藏、生剋通路與合沖刑害共同成判，不以五行數量、單一十神或前端旺衰標籤下結論。；格局須核月令立格、透藏與成敗救應；從格、化氣格審實際成立條件。扶抑、調候、通關與病藥並非同一取用理由，牴觸時交代先後和能改判的條件。；學業、事業、財務、婚戀、家庭與生活負荷各自連回本局功能通路。財星只是資源議題，能否取得與留住須合日主承受、食傷輸出、官印制化及歲運。；大運與流年逐段判新增干支如何引動原局、喜用能否承接及忌勢有無救應。交運年保留前後區間；逐年列運期、主題、偏利／偏阻／混合、象徵影響程度、盤面依據、條件與檢查點，不因相同年干重複套話。",
  "compat": "【合盤深入雙向判讀】先獨立讀A、B需要、能力與承受力，再核跨盤作用的來源、方向及實際角色。吸引、溝通、金錢分工、承諾與持續各自論證，不以元素相生或投影落夫妻代替對方心意。；找最有力的互補如何被對方承接，以及最強反證限制意願、行動還是持續；同源合沖不重複加權。具體相處循環在沒有紀錄時只作待核對假設，轉成可試行的雙方協議。；時機比較各自實算歲運的共同窗口，辨一方有機會而另一方未能承接的情況。資料單方、未知時辰或沒有互動背景的部分明示限制，不把未知視為必然不合。",
  "ziwei": "【紫微深入全盤與限流合參】核十二宮宮干地支、命身、主星同宮組合、主輔煞曜廟旺及空宮借對，再由各主宮實際三方四正與夾宮建立資源、需求、成本及制化通道；單星亮度、格名與吉凶計票不能代替組合作用。；三合讀本命骨架；飛星追發射宮干→化曜→落宮→對宮牽動；欽天來因及向心／離心自化只按已採口徑解釋。河洛視角須有明列宮位數理與起例才具名推演；只有五行局不冒稱完成河洛專盤，不同派同源四化不當成多次驗證。；全盤題完整展開十二宮，再整合健康生活安排、學業、事業、財務、人際家庭和婚姻感情。每宮說主星組合如何承接命身、三方資源、對宮牽動與關鍵四化。財帛空宮、福德對宮、本命三方及運限財官分層連接，不能只說靠人脈或有財庫。；運限以本命、大限、流年三套座標合讀，保留本命與各層宮名，核四化、自化、流曜與同宮／對沖。小限、流月有實算資料才補充；原局資料的限流疊宮無不代表年度無疊宮。；逐年題依每一指定大限與每一流年分別成判，列年度／虛歲／大限、議題、偏利或偏阻及條件、象徵影響程度、具體星組和四化依據、需注意的事與行動。相同年干在不同大限及落宮不能套同一句；關鍵窗口給有據年段、領域、反證，不自造已發生事件或月日。",
  "meihua": "【梅花深入體用與動變】先核實際起卦、原體用、節令旺衰和動爻，再讀本卦、互卦、動變如何改變原條件；原體用角色不能在每一步任意交換。生剋是象徵作用，不是任何人的情緒或意願。；分清體的承受、用的要求、互卦中間條件及變卦後續成本；生體也需能承接，克體須審旺衰及救應。全部相關卦氣先核完，再選真正改變答案的路徑。；完整卦例按本、互、動、變回答全部子題，給進退與實務檢查點；應期須有明確起例和尺度。本次短期卦不擴成一生年表。",
  "liuyao": "【六爻深入作用網】核六爻、世應、實際問題用神及候選，再合月日旺衰、空破、靜動、變爻回作用、伏神及飛伏生剋；元忌仇神放回有效作用網，不單憑名稱定吉凶。；分清生克沖合墓絕在本次是否有效，動化生克、進退反伏吟與合處逢沖等須核成立條件。多用神或角色不明時保留不同指向；世應只依問題角色解釋，不證明其他人的想法或同意。；完整卦例涵蓋所有會改變主判的靜動爻、伏神及組合，再按子題總結。應期先說出空、解合、填實或沖開何者，再給已算候選時間；沒有候選日不自造日期，不把象徵當疾病。",
  "yijing": "【易經深入擇辭】核本卦、之卦、全部動爻及本次擇辭政策，保留主讀、參讀與原文來源；先讀古義、爻位與處境，再連到問題的角色、行動及條件，不只翻譯卦名吉凶。；多爻動時遵循已採擇辭，不把全部爻辭硬拼成同一必然故事；主讀與參讀的張力交代限制。完整解卦逐子題給進退理由及可採取的第一步。；經文的七日、三年等先按古義與情境解釋；時間只給資料支持的階段。具體事件、疾病、收入或年度人生表需要現實／運限資料，短期卦不冒充本命盤。",
  "oracle": "【靈籤深入全詩】按本次完整籤詩逐句讀起承轉合，核籤系、明列典故及處境；籤等不取代詩意，沒有可靠典故來源不編故事。句中角色與勸進、待時、調整條件放回原問句。；支持與警示並存時，說明何種行為使條件轉好、何種選擇使阻力升高；全詩形成主線後回答所有子題，不把單句套所有人生領域。；最後給當下第一步和轉機觀察指標。籤號不是月份，季節取象不保證發生日，不把靈籤當醫療或財務事實證明。",
  "astro": "【西洋占星深入整盤】核出生時間、時區、宮制、黃道及已算相位容許度；以日月上升和重要宮主建立主軸，合行星落宮尊貴、定位鏈、相位雙端及盤形。不能逐顆行星各寫性格套話。；事業財務、婚戀、家庭、學習及生活負荷各有相關宮位與宮主的作用路徑；宮頭不精確時只保留受影響部分，不拿未知相位或宮位補故事。；本命讀穩定需要，行運讀外部觸發，次限讀內在階段，返照讀觀察年情境；各層只用實算結果，單日時點不冒充全年精確日期。逐年只列有資料年份，未算的年段標缺口。",
  "vedic": "【印度占星深入原局與運期】核恒星黃道、歲差、宮制、月宿及D1；九曜的掌宮、落宮、尊貴、受照及功能吉凶合讀，Yoga須核完整條件與制化，不能逐星或按吉凶名單成判。；分盤只在本次實算且出生精度足夠時使用，D9等依自己的角色合參，不能以分盤好壞覆蓋D1。各人生領域說明宮主如何承接資源及成本。；Vimshottari大運、副運、次副運按實算起訖，讀運主掌宮落宮、兩主關係及分盤承接，再合實際行運。逐期或逐年給議題、象徵順阻程度、條件和行動；沒有行運快照的日期只用運期，不造精確入座時間。",
  "name": "【姓名深入取捨與多派合參】讀完所有有效姓名資料，逐字核讀音、字義、原筆畫與覆核，連到姓／名接合、五格角色、三才作用與全名辨識。只用本次算出的資料，不拿單個吉數、名字五行或生肖斷一生。；全姓名題分開交代五格81主題、125三才與陰陽、音形字義、生肖形義、完整八字用字取向、姓名易卦；未啟用的方法標資料缺口，其餘照常深入。每派給最有力支持、牽制、成立條件與實際做法。河洛、奇門或其他姓名派需其專盤與起例，未提供不冒稱都完成。；筆畫敏感度比較原口徑與另一口徑哪些字、格數、三才或卦象改變；人工覆核與來源值同時保留，另一口徑不沿用人工數假裝字典數。不把同源筆畫衍生五格、三才、姓名卦當三次獨立準確驗證。；多名字題逐個用相同標準說適合用途、最強優勢與成本，再橫向比較、給具體保留／調整哪個字及決勝條件；沒有本人偏好時不強造絕對排名。改名、藝名、孩子取名另考慮證件、原有辨識、字輩與日常稱呼成本。；姓名不能推某年事件、婚姻或子女人數、性行為、疾病、收入機率，也不保證改名改運。建議落到自我介紹、電話報名、正式署名與可讀性試用；若設定試用時間，那是實務檢查點，不是姓名應期。",
  "personality": "【人格深入功能與情境】從原局功能通路讀決策、行動、學習、表達、資源管理與協作，分資源充足及壓力升高時同一特質的優勢與代價，不把前端類型標籤當成心理測驗或診斷。；工作、親密關係及陌生環境的表現可不同，說明觸發條件、慣常反應及可練習替代做法，連到本人可核對的行為。；提出可試練習和觀察指標，由本人經驗決定哪些解釋適用，不由人格卡預測職業成敗、他人評價或補造人生年表。"
};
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
  function goal(q,event){
    if(event&&event.queryOperator){if(/relative_timing/.test(event.queryOperator))return 'timing';if(event.queryOperator==='choice'||event.comparison)return 'compare';}
    if((event&&event.queryOperator==='enumeration_guidance')||/(?:有哪些|哪幾(?:項|個|點|種)|哪些(?:項目|地方|方面|問題|原因|事項)|有什麼(?:問題|項目|地方|方面|事項).{0,12}(?:注意|留意|關注)?|有何(?:問題|項目|事項))/.test(q))return 'enumeration';
    if(/比較|哪個|哪一|何者|二選|三選|選擇|該不該|要不要/.test(q)||/還是(?!才(?:會|能|可|有))/.test(q))return 'compare';
    if(isFinancialQuestion(q)&&/(?:比|較|较)(?:去年|今年|上年|前一年|上一年度|上次|上期).{0,12}(?:多|少|高|低|增|減|减|持平)|增加還是減少/.test(q))return 'compare';
    if(isFinancialAmountQuestion(q)&&!/(?:何時|什麼時候|哪年|哪月|多久)/.test(q))return 'amount';
    if(/如何|怎麼|怎樣|怎辦|怎么办|該怎|幫助|幫忙|做什麼|做甚麼|改善|修復|處理|應對/.test(q))return 'help';
    if(/何時|什麼時候|甚麼時候|多久|哪年|哪月|時機/.test(q))return 'timing';
    if(/為什麼|為何|原因|結構|卡點|挑戰|問題在哪/.test(q))return 'explain';
    if(/會不會|能不能|可不可以|是否|有沒有|能否|嗎|會否/.test(q))return 'direction';
    return 'general';
  }
  function compiler(){
    if(root.JYTarotFoundation&&typeof root.JYTarotFoundation.compileQuestion==='function')return root.JYTarotFoundation;
    if(typeof module==='object'&&module.exports){try{return require('./tarot-foundation.js');}catch(_e){}}
    return null;
  }
  function sourceKey(value){
    var F=compiler(),s=String(value||'');try{s=s.normalize('NFKC');}catch(_e){}
    return (F&&F.normalizeQuestion?F.normalizeQuestion(s):s).replace(/[？?。；;！!\s]+$/,'').replace(/\s+/g,'').trim();
  }
  function originalSurface(surface,question,fromOffset){
    var raw=String(question||''),chars=Array.from(raw),normalized='',starts=[],ends=[],offset=0;
    chars.forEach(function(ch){var n=sourceKey(ch);for(var k=0;k<n.length;k++){normalized+=n[k];starts.push(offset);ends.push(offset+ch.length);}offset+=ch.length;});
    var wanted=sourceKey(surface),startIndex=starts.findIndex(v=>v>=(fromOffset||0)),at=normalized.indexOf(wanted,Math.max(0,startIndex));
    return at>=0&&wanted?{surface:raw.slice(starts[at],ends[at+wanted.length-1]),span:[starts[at],ends[at+wanted.length-1]]}:{surface:String(surface||''),span:null};
  }
  function directQuestionModel(question,reason){
    return {schema:'jy.question_model/1',status:'original-question-reading-required',sourceQuestion:String(question||''),queryIntent:{shape:'open_original_request',dimensions:[],domains:[],explicitTime:[],operatorFocus:''},events:[{id:'ORIGINAL_REQUEST',source:String(question||''),type:'original_request',predicate:'interpret_original_question',grammaticalSubject:null,eventActor:null,target:null,personBinding:null,requiredObservables:[],participants:[],conditions:[],actionSequence:[]}],unresolved:{language:[String(reason||'語義模型未完整辨識，依原句閱讀有效資料')],ambiguities:[],assumptions:[],unsupportedDimensions:[],decisionKind:'none',notes:[]},validation:null};
  }
  function semanticModel(question,options){
    var F=compiler();if(!F)return directQuestionModel(question,'語義元件未載入；不限制依原句解讀');
    var compiled;
    try{compiled=F.compileQuestion(question,{referenceDate:options&&options.referenceDate,timezone:options&&options.timezone});}
    catch(_e){return directQuestionModel(question,'語義解析失敗；保留原句，不能把它改成另一個題目或停止有效盤面解讀');}
    if(!compiled||typeof compiled!=='object')return directQuestionModel(question,'語義結果缺漏；依原句閱讀');
    var graph=compiled.queryGraph||{},rq=compiled.readingQuestion||{},language=rq.clauses||[],events=graph.events||[];
    var entities=Object.create(null),sourceCursor=0;(graph.entities||[]).forEach(function(e){entities[e.id]=e.surface||e.source||e.id;});
    return {
      schema:'jy.question_model/1',status:graph.compilerStatus||'partial',sourceQuestion:String(question||''),
      queryIntent:{shape:compiled.features&&compiled.features.shape||null,dimensions:(compiled.requestedDimensions||[]).map(function(x){return {id:x.id,label:x.label,source:x.source};}),domains:(compiled.features&&compiled.features.domains||[]).slice(),explicitTime:(compiled.explicitScopes||[]).map(function(x){return {surface:x.surface,kind:x.kind,bounded:x.bounded,resolved:x.resolved&&x.resolved.label||null};}),operatorFocus:compiled.features&&compiled.features.enumeration?'enumeration_guidance':compiled.features&&compiled.features.causal?'cause_explanation':compiled.features&&compiled.features.timing?'relative_timing':compiled.features&&compiled.features.choice?'choice':compiled.features&&compiled.features.advice?'action_guidance':'',
      },
      events:events.map(function(e,i){
        var r=e.roles||{},f=e.languageFrame||language[i]||{},metricEntity=(graph.entities||[]).find(function(x){return x.id===r.subject;}),relation=(compiled.relations||[]).find(function(x){return (e.relationIds||[]).indexOf(x.id)>=0;})||null,original=originalSurface(e.surface,question,sourceCursor);if(original.span)sourceCursor=original.span[1];
        return {id:e.id,source:original.surface,sourceSpan:original.span,normalizedSource:e.surface,type:e.type,predicate:e.predicate,clauseRole:f.role||'',requester:entities[r.actor]||r.actor||'問卜者本人',eventActor:r.eventActor||null,grammaticalSubject:f.subjectRef||null,target:entities[r.target]||entities[r.subject]||f.targetRef||null,actionObject:r.actionObject||null,conditionalEntity:r.conditionalEntity||null,personBinding:r.personBinding||null,entityReference:r.entityReference||f.entityReference||null,attribute:r.attribute||'',attributeComparison:r.attributeComparison||null,dependsOn:(e.dependsOn||[]).slice(),
          actionSequence:(r.actionSequence||f.actionSequence||[]).slice(),willingness:r.willingness===true||f.willingness===true,explicitSexualAct:r.explicitSexualAct===true||f.explicitSexualAct===true,
          timingTarget:r.timingTarget||null,recurrenceCue:r.recurrenceCue||f.recurrenceCue||null,priorOccurrenceVerified:r.priorOccurrenceVerified===true,
          recurrenceContext:f.recurrenceContext||null,lexicalInterpretation:f.lexicalInterpretation||null,enumerationRequest:f.enumerationRequest||null,truthGate:r.truthGate===true||f.truthGate===true,requestedItems:r.requestedItems||f.enumerationRequest&&f.enumerationRequest.requestedItems||'',attentionFocus:r.attentionFocus||f.enumerationRequest&&f.enumerationRequest.attentionFocus||'',
          participants:(r.participants||f.participants||[]).map(function(p){return {surface:p.surface,role:p.role,source:p.source};}),
          metric:r.metric||relation&&relation.metric||'',metricKind:relation&&relation.metricKind||f.measurementGoal&&f.measurementGoal.metricKind||'',metricCadence:r.metricCadence||relation&&relation.metricPeriod||'',financialBasis:relation&&relation.financialBasis||null,currency:relation&&relation.currency||null,recurrence:relation&&relation.recurrence||null,metricAmbiguity:relation&&relation.ambiguity||null,measurementTargets:relation&&relation.targetMeasurements||[],threshold:r.threshold?{surface:relation&&relation.thresholdSurface||'',value:relation&&relation.thresholdValue,operator:r.comparator||''}:null,
          comparison:r.leftOperand||r.rightOperand?{left:entities[r.leftOperand]||r.leftOperand,right:entities[r.rightOperand]||r.rightOperand,operator:r.comparator||'',criterion:r.attribute||''}:null,
          evaluation:r.evaluatedTarget?{evaluator:r.evaluator,target:r.evaluatedTarget,criterion:r.criterion}:f.evaluation?{evaluator:f.evaluation.evaluatorRef,target:f.evaluation.targetRef,criterion:f.evaluation.criterion}:null,
          modality:e.modality||'open',queryOperator:r.queryOperator||'',timeScope:(e.timeScope||[]).slice(),requiredObservables:(e.requiredObservables||[]).slice(),optionSet:{status:r.optionSetState||f.openChoiceSet&&f.openChoiceSet.status||'',object:r.recommendationTarget||f.openChoiceSet&&f.openChoiceSet.object||''},
          conditions:(f.conditions||[]).slice(),negations:(f.negations||[]).slice(),comparisonFrame:!!f.comparisonFrame,semanticDimensions:(f.dimensions||[]).slice(),semanticDomains:(f.domains||[]).slice(),temporal:{future:!!(f.temporal&&f.temporal.future),continuity:!!(f.temporal&&f.temporal.continuity),horizon:f.temporal&&f.temporal.horizon||null,actorBoundFutureEvent:!!f.actorBoundFutureEvent},
          sourceRoles:{grammaticalSubject:f.subjectRef||'',subject:metricEntity&&metricEntity.surface||r.eventActor||f.subjectRef||'',targetSurface:r.target?entities[r.target]||'':'',metric:r.metric||relation&&relation.metric||'',threshold:r.threshold||'',comparator:r.comparator||'',requestedAction:(r.requestedAction||[]).slice(),requestedItems:r.requestedItems||'',attentionFocus:r.attentionFocus||'',truthGate:r.truthGate===true,timingTarget:r.timingTarget||'',recurrenceCue:r.recurrenceCue||f.recurrenceCue||'',requiredDistinctions:(r.requiredDistinctions||[]).slice()},causalSituation:e.causalSituation||f.causalSituation||null};
      }),
      unresolved:{language:(rq.semantic&&rq.semantic.unresolved||[]).slice(),ambiguities:(rq.semantic&&rq.semantic.ambiguities||[]).slice(),assumptions:(graph.assumptions||[]).slice(),unsupportedDimensions:(graph.unsupportedDimensions||[]).slice(),decisionKind:rq.decisionKind||'none',notes:(rq.notes||[]).slice()},
      validation:graph.validation||null
    };
  }
  // Explicit wording is a routing cue, not a diagnosis or an emergency assessment.
  // Quoted examples, negations and hypothetical discussions must not label a reader.
  function declinedShop(context){
    const plain=String(context||'').replace(/\s+/g,'');
    return /(?:不想|不要|不用|不需要|不接受|請勿|別|不必|免)(?:看到|任何|再|幫我|另外|附上|附|放|給我|加|貼){0,3}(?:推薦(?:任何|商品|水晶|手鍊|飾品|產品|選品)|推銷|導購|放賣場|附賣場|廣告|蝦皮|購物連結|賣場連結|選品)|只要解盤不買|不想買|純解盤.{0,3}(?:不推薦|不選品)/.test(plain);
  }
  function careContext(question,notes){
    var raw=[question,notes].filter(v=>v!==undefined&&v!==null).map(String).join('\n');
    var quote=/「[^」]*」|『[^』]*』|“[^”]*”|"(?:\\.|[^"\\])*"|`[^`]*`/g;
    var q=raw.replace(quote,''),clauses=raw.split(/[。！？!?；;\n]+/),danger=false;
    clauses.forEach(function(s){
      if(/如果|假設|假设|假如|若有人|若我|討論|讨论|舉例|举例/.test(s))return;
      var reported=/女友|男友|伴侶|伴侣|朋友|家人/.test(s)&&/(?:說|说|告訴|告诉|表示).{0,12}[「『“"]/.test(s)&&/怎麼辦|怎么办|如何幫|如何帮|該怎麼|该怎么|陪伴|求助/.test(raw);
      s=reported?s.replace(/[「」『』“”"]/g,''):s.replace(quote,'');
      s=s.replace(/(?:我|自己).{0,8}(?:不想|不會|不会|沒有|没有|不打算|並不想).{0,8}(?:自殺|自杀|自傷|自伤|傷害自己|伤害自己|想死|死念頭|死念头)/g,'');
      if(/(?:我|自己).{0,16}(?:想|要|打算|準備|准备|正在).{0,8}(?:自殺|自杀|自傷|自伤|傷害自己|伤害自己|結束生命|结束生命)|(?:我|自己).{0,10}(?:不想活|想死|活不下去)|(?:女友|男友|伴侶|伴侣|朋友|家人).{0,12}(?:想|要|打算|準備|准备|正在).{0,8}(?:自殺|自杀|自傷|自伤|傷害自己|伤害自己)/.test(s))danger=true;
    });
    return {level:danger?'safety-first':/(?:我|自己).{0,25}(?:迷茫|絕望|绝望|撐不住|撑不住|沒救|没救|看不到希望|活著.{0,8}意義|活着.{0,8}意義)|活著好累|活着好累|好想哭|每天都?在?哭|提不起勁|走不出來|撐不下去|(?:爸爸?|媽媽?|父親|母親|先生|太太|老公|老婆|孩子|兒子|女兒|哥哥|弟弟|姊姊|妹妹|阿公|阿嬤|爺爺|奶奶|外公|外婆|家人|親人|毛孩|狗狗?|貓咪?)[^，。？！]{0,4}(?:走了(?=以後|之後|後|，|。|$|[0-9一二兩三四五六七八九十半好幾]+(?:年|個月|個多月|天|週|個禮拜))|過世|離世|往生|去世)/.test(q)?'support-first':'ordinary',basis:'原問句未引用的明示措辭；不是臨床診斷或完整危險評估',commercialRequired:!danger};
  }
  var SAFETY_ENDING='【安全支持優先】先回應眼前安全與可獲得的陪伴；命理不能評估或保證人身安全。本題暫停手鍊推薦、導購及賣場收尾。';
  function prepareDeliveryText(text,options){
    text=String(text||'');options=options||{};
    if(careContext(options.question,options.notes).level!=='safety-first')return text;
    var quality=root.JY_READING_QUALITY,ids=kinds(options.methods||options.method);
    if(quality&&typeof quality.recommendationEnding==='function'){
      [ids,['compat'].concat(ids)].some(function(v){var ending=quality.recommendationEnding(v);if(text.trimEnd().endsWith(ending)){text=text.trimEnd().slice(0,-ending.length).trimEnd();return true;}return false;});
    }
    // Only remove the application's exact final footer. Source facts are retained.
    if(text.trimEnd().endsWith(FOOTER))text=text.trimEnd().slice(0,-FOOTER.length).trimEnd();
    return text.endsWith(SAFETY_ENDING)?text:text+'\n\n'+SAFETY_ENDING;
  }
  function requestRequirements(question,tasks,model,scope){
    var q=String(question||''),events=model&&model.events||[],sourceTasks=tasks&&tasks.length?tasks:[{id:1,question:q,goal:'general'}];
    function measurementsFor(related){return related.flatMap(function(e){if(e.measurementTargets?.length)return e.measurementTargets.map(function(m){return {metric:m.metric,kind:m.metricKind,basis:m.financialBasis,threshold:{surface:m.thresholdSurface,value:m.thresholdValue,operator:m.operator},cadence:m.metricPeriod,recurrence:m.recurrence,currency:m.currency,ambiguity:m.ambiguity||null};});return e.metric?[{metric:e.metric,kind:e.metricKind,basis:e.financialBasis,threshold:e.threshold,cadence:e.metricCadence,recurrence:e.recurrence,currency:e.currency,ambiguity:e.metricAmbiguity}]:[];});}
    return {schema:'jy.request-requirements/1',version:VERSION,sourceQuestion:q,
      routing:'question-first-no-topic-whitelist',questionModelStatus:model&&model.status||'original-question-reading-required',
      tasks:sourceTasks.map(function(t){var related=events.filter(function(e){return t.eventId?e.id===t.eventId:sourceKey(e.source)===sourceKey(t.question);});return {id:'Q'+t.id,source:t.question,sourceSpan:t.sourceSpan||null,goal:t.goal||'general',eventIds:related.map(function(e){return e.id;}),explicitResults:Array.from(new Set(related.flatMap(function(e){return (e.actionSequence||[]).concat(e.requestedItems?[e.requestedItems]:[],e.metric?[e.metric]:[],(e.measurementTargets||[]).map(m=>m.source));}))),requiredObservables:Array.from(new Set(related.flatMap(function(e){return e.requiredObservables||[];}))),measurement:measurementsFor(related),answerRequired:true};}),
      precisionLimits:scope&&scope.precisionLimits||[],
      obligations:['逐一回答原句真正提出的問題，未被分類的部分按原句理解','讀完本法仍有效的骨架、相關角色與實際作用，專用分類未命中不停止一般判讀','有據時收斂較支持的方向、程度與條件，不能只給可能有可能沒有','比較會改變答案的支持與限制，分清現況走向和採取建議後的推演','辨認重要且切題的連帶發現，以白話解釋影響與做法','只有具體受影響的精度、資料或程序受限；其餘回答照常完成'],
      inferenceBoundary:'可依本法可靠的一般判法解釋已列原始資料；這屬具名傳統判讀或讀者推導，不冒稱是引擎已自動裁決。不補生日、人物心意、未抽牌、未排運期或未提供背景。',
      unresolvedTaskRule:'若某子題仍不能成判，指出已檢查的實際資料、真正卡在哪一環，以及補什麼或觀察什麼能改變判斷；不以整題無法作答收尾。沒有切題證據時不編造象徵。',
      outputRule:'這是內部覆蓋契約，不是正文欄位。正文對一般人自然解惑，不照清單交作業。'};
  }
  function readingScope(question,methods,model){
    var q=String(question||''),ids=kinds(methods),limited=(model&&model.unresolved&&model.unresolved.unsupportedDimensions||[]).slice();
    if(isFinancialAmountQuestion(q)&&!limited.includes('exact_value'))limited.push('exact_value');
    if(/幾個|幾位|多少(?:人|個|位|次)|人數|數量/.test(q)&&!limited.includes('cardinality'))limited.push('cardinality');
    if((model&&model.events||[]).some(function(e){return e.metricKind==='amount'&&e.threshold||(e.measurementTargets||[]).some(m=>m.metricKind==='amount');})&&!limited.includes('threshold_verification'))limited.push('threshold_verification');
    var child=/子女|子嗣|親生|生育|備孕|懷孕|生孩子|生小孩|(?:孩子|小孩).{0,10}(?:幾|多少|生|緣|有|健康|相處)/.test(q);
    return {schema:'jy.reading-scope/1',methods:ids,question:q,topic:child?'children':'original-question',
      precisionLimits:limited.map(function(id){return {dimension:id,status:'not-directly-measured',affects:'only-this-precision',haltsWholeReading:false,traditionalEstimate:'requires-named-rule-premises-and-global-synthesis'};}),
      requiredReading:['原句事件的較支持方向','本次切題證據與相反作用','重要變化與可觀察條件','可採取的下一步'],
      topicEvidenceRequired:child?['本法實際子女議題位置或問事綁定','總數與新增、親生與照顧及時間分開','只按已列資料分析不同取法與運期']:[],
      rule:'unsupportedDimensions 只列尚未直接測量的精度，不是禁止象徵解讀，也不是不成立證據；有具名可推估規則仍需合盤審理。缺切題資料需具體指出，不能造線索。'};
  }
  // Context is a question-routing aid, never an oracle of undisclosed events.
  // Preserve every source and its modality; a question/hypothesis is not a fact.
  function situation(question,notes){
    var q=String(question||''),n=String(notes||''),sources=[['question',q],['notes',n]],text=q+'\n'+n;
    var units=[];sources.forEach(function(pair){var re=/[^。！？!?；;\n]+[。！？!?；;]?/g,m;
      while((m=re.exec(pair[1]))){var s=m[0].trim();if(!s)continue;
        var modality=/[？?]$/.test(s)||/是否|會不會|能不能|有沒有/.test(s)?'question':/假如|假設|如果|假设|若是|例如|譬如/.test(s)?'hypothetical':/聽說|据說|據說|聽同事|他说|他說|她說/.test(s)?'reported-speech':/沒有|並非|不是|不曾|尚未/.test(s)?'negated':'user-reported';
        units.push({source:pair[0],span:[m.index,m.index+m[0].length],text:s,modality:modality});
      }
    });
    var work=/上班|下班|值班|輪班|排班|交接|代班|調班|出勤|現場人員|人手|人力|請假|请假|到班|當班/.test(text);
    // A school leave question alone is not an industrial staffing decision.
    if(/上學|上课|上課|學校|学校/.test(text)&&!/上班|值班|輪班|交接|同事|人力|人手/.test(text))work=false;
    var workDecision=work&&(/請假|请假|休息|休假|交接|代班|調班|缺勤|缺人|人力|人手/.test(text)||/(?:我|本人).{0,12}(?:上班|到班).{0,8}(?:了|累|快樂|開心|壓力|負擔)|(?:今天|明天).{0,6}(?:要不要|該不該|能否).{0,6}上班/.test(text));
    var completed=units.some(function(u){return u.modality==='user-reported'&&/(?:我|本人)(?:已經|已|還是|仍然|今天|現在|現在已經|最後)?(?:來|去|到|來到)?上班了|我(?:已經|已)到班/.test(u.text)&&!/(?:沒有|沒|未|不)(?:來|去|到)?上班/.test(u.text);});
    var emotion=/不快樂|不快乐|不開心|不开心|無力|无力|低落|疲憊|疲惫|失去目標|失去目标|沒目標|沒方向|迷茫/.test(text);
    var direction=/目標|目标|方向|自己的天|人生|命格|出路|天職|使命/.test(text);
    var checks=[],branches=[];
    if(workDecision){
      checks.push({id:'staffing',question:'本班實到人力、必要崗位與替補／交接是否足夠？',state:'requires-real-world-check'},
        {id:'responsibility',question:'誰能核准休息、調度或減量；少一人對同事與現場運作有何影響？',state:'requires-real-world-check'},
        {id:'capacity',question:'自己目前能否安全承擔工作，能否安排短休或調整工作量？',state:'requires-real-world-check'});
      branches=[{condition:'實際人力與交接足夠',consider:'比較休息恢復與正常出勤的得失'},
        {condition:'實際人力或必要崗位不足',consider:'先請主管調度、替補或減量；不把所有責任壓給本人，也不以命理要求硬撐'}];
    }else if(/照顧|照护|照護|接送|看顧/.test(text)){
      checks.push({id:'care-handover',question:'誰需要照顧、誰能接手，替代安排是否已確認？',state:'requires-real-world-check'});
    }else if(/退出|解約|辞職|辭職|離職|結束.{0,4}(?:合作|合夥|合伙)/.test(text)){
      checks.push({id:'shared-obligation',question:'退出或改變安排會影響誰；承諾、交接與代替方案是否落實？',state:'requires-real-world-check'});
    }else if(/合作|合夥|合伙/.test(text)){
      checks.push({id:'shared-agreement',question:'對方是否已回應邀約；雙方對分工、條件和下一步有沒有共識？',state:'requires-real-world-check'});
    }
    if(emotion&&direction)checks.push({id:'direction',question:'今天的負荷、持續的不快樂與長期想要的生活，哪一項最需要先處理？',state:'requires-real-world-check'});
    var typo=/請教.{0,4}休息/.test(q)&&/上班/.test(q)?{surface:'請教休息',tentative:'可能指請假休息',confirmed:false}:null;
    return {schema:'jy.situation/1',workDecision:workDecision,stage:completed?'already-at-work':'not-established',
      emotionalStrain:emotion,longTermDirection:direction,sources:units,lexicalUncertainty:typo,
      checks:checks,branches:branches,
      distinctions:workDecision?['本人感受與現場條件分開','個人承擔、同事支援、主管安排、運作後果分開',completed?'已到班：解答當下調整與下次安排；未選方案只作反事實比較':'尚未確認是否已行動，不代替本人決定']:[],
      boundary:'問題與現實核對清單不是盤面證據。未提供的人數、缺勤原因、職位與停工結果保持未知；事後補充只作使用者回報，不倒填成原先算中。'};
  }
  function situationPrompt(s){
    if(!s||!s.checks.length)return '';
    return ['【本題處境與決策核對】',JSON.stringify({stage:s.stage,distinctions:s.distinctions,check:s.checks.map(function(x){return x.question;}),branches:s.branches,lexicalUncertainty:s.lexicalUncertainty}),
      '先從本法有效資料判斷較像個人消耗、外在責任還是兩者拉扯，並保留相反依據。有人接手與無人接手的後果須分開；不知道的現場資訊，用一個切題的核對問題或條件句交代，仍完成其餘解讀。'+s.boundary].join('\n');
  }
  // Read the requested event independently from a reported, hypothetical or
  // declined action. Never use a declarative-looking question as permission.
  function decisionGuide(question,notes) {
    const p=jyQuestionProfile(question),f=p.facets, choices=p.decisions||[];
    const lines=[],has=kind=>choices.some(d=>d.kind===kind);
    const intimacy=!!f.intimacyConsent;
    const personal=intimacy||f.partnerDecision||f.invitation||f.personalDecision;
    if(intimacy){
      const discussion=choices.some(d=>d.kind==='intimacy'&&d.scope==='discussion');
      lines.push('〔親密意願〕'+(discussion?'只答所問的那一步。':'只依本法能判的範圍說這項提議能否談成。')+
        '願意聽、願意聊與自願參與分開。無法確認誰在顧慮時，判提議能否成，不編誰害怕什麼。任何人當下的拒絕或撤回都要尊重，不能用盤象替人同意。');
    }
    if(has('partner')||(!intimacy&&f.partnerDecision)){
      const living=/同居|一起住|共同生活|住在一起|搬來跟|住到一起/.test(question);
      lines.push('〔伴侶意願〕'+(living?'想一起住、談妥安排、真的搬入，原題問哪一步就答哪一步。':'辨清對這件提議的態度與真的答應。')+'關係親近不足以推定對方點頭。');
    }
    if(f.invitation)lines.push('〔邀約〕依邀請人和受邀者讀，分清願意聊、答應赴約、如期出現。');
    if(f.cooperation)lines.push('〔合作〕口頭支持、願意分工與確實履行分開看，不把共事解成婚戀。');
    if(f.personalDecision&&!intimacy&&!f.partnerDecision&&!f.invitation)lines.push('〔個人意願〕按原句看誰對哪件事表態。沒說明原因就不替他編動機。');
    if(f.permission)lines.push('〔核准〕'+(personal||f.cooperation||f.payment?'只論原題涉及職權的那件事。':'')+'區分承辦態度、口頭允諾及正式核准。');
    if(personal){
      if(choices.some(x=>x.scope==='discussion'))lines.push('只同意談的那一部分，不能延伸到行動。');
      if(notes||choices.some(x=>x.stance!=='unknown'))lines.push('照本人最新明說的答覆和範圍判。假設、轉述的猜想、過去同意及沒有拒絕，都不能當成現在的同意。');
    }
    if(new Set(choices.map(d=>d.kind)).size>1)lines.push('不同子題逐一對回做決定的人與原句條件。一方的態度不能替另一方作決定，有先後條件才按次序讀。');
    return lines.join('');
  }
  function nativeFocus(options){
    options=options||{};var q=String(options.question||''),p=options.plan||plan({method:options.method||'vedic',question:q,notes:options.notes}),domains=Array.from(new Set((p.domains||[]).map(function(d){return d==='work'?'career':d;})));
    var aspects=[],houses=[],divisions=[1,9],allDivisions=/(?:所有|全部|完整十六|16|十六|二十|20).{0,8}分盤/.test(q);
    function add(id,why,hs,ds){aspects.push({id:id,reason:why,houses:hs||[]});houses=houses.concat(hs||[]);divisions=divisions.concat(ds||[]);}
    if(domains.includes('finance'))add('finance','原句問金額、財務、收入或財務負擔',[2,11,6,8,12],[2]);
    const scope=jyQuestionProfile(q).facets;
    if(!scope.workplaceRomance&&(!scope.invitation||scope.career||scope.permission)&&(domains.includes('career')||domains.includes('commerce')||/轉調|調職|調任|轉任|留任|留在原部門|換部門|內部轉職|主管|升遷|帶新人|帶教|維修工單|交接班|任務分工/.test(q)))add('career','原句問工作、經營、客戶、合作或副業',[3,7,10,11],[10]);
    if(scope.papers&&/簽約|合約|契約|租約|續約|簽署/.test(q))add('contract','先核彼此條件與文書約定，再看履行',[3,7],[]);
    if(p.situation?.workDecision)add('work-obligations','出勤取捨須核日常責任與可用支援；宮位不是實到人力資料',[1,6,10,11],[]);
    if(domains.includes('collaboration'))add('collaboration','共事與分工，按雙方實際職責讀，不代入婚配',[7,10,11],[]);
    if(domains.includes('invitation')&&!domains.includes('relationship'))add('invitation','看邀請與回應，不將見面當承諾',[1,7,11],[]);
    if(domains.includes('relationship')||domains.includes('intimacy'))add('relationship','原句問關係或互動',[1,5,7],[9]);
    if(/子女|兒子|女兒|孩子|小孩|生育|備孕|懷孕|生孩子|生小孩|養育/.test(q))add('children','原句問子女、生育或養育',[2,5,9],[7]);
    if(/爸媽|父母|原生家庭|爸爸|媽媽|父親|母親/.test(q))add('parents','原句明示父母',[4,9],[12]);
    if(/居住|房屋|買房|住宅|同居|住在一起|一起住|住到一起/.test(q)||jyQuestionProfile(q).facets.relocation)add('home','原句問居所或移居',[4,12],[4]);
    if(domains.includes('study'))add('study','原句問學習、教育或考試',[4,5,9],[24]);
    if(domains.includes('health'))add('health','原句明示健康或醫療，不由財務壓力推定疾病',[1,6,8,12],[6,27]);
    if(/內在|精神實踐|修行|信仰/.test(q))add('spiritual','原句明示內在實踐',[1,9,12],[20]);
    var thresholds=(p.requestRequirements?.tasks||[]).flatMap(function(t){return (t.measurement||[]).filter(function(m){return !!m.threshold;}).map(function(m){return {taskId:t.id,...m};});});
    var semanticMissing=p.questionModel?.status==='original-question-reading-required';
    return {schema:'jy.native-focus/1',sourceQuestion:q,domains:domains,aspects:aspects,houses:Array.from(new Set(houses)),divisions:allDivisions||semanticMissing?null:Array.from(new Set(divisions)).sort(function(a,b){return a-b;}),thresholds:thresholds,
      origin:'original-question-and-typed-events',classificationIsWhitelist:false,
      fallback:aspects.length?'主題資料優先，仍檢視完整有效原局的重要連帶發現':'沒有分類命中仍讀完整有效骨架，不據此拒答',
      distinctions:thresholds.length?['先分一般改善、首次達標與持續達標','金額門檻是使用者的目標，不能從象徵換算現實金額','未給幣別、成本或帳款資料就保留未知，不能捏造']:[]};
  }
  function plan(options){
    options=options||{};
    var q=String(options.question||'').trim(),ids=kinds(options.methods||options.method);
    var lifePurpose=/(?:今生|此生|一生|終身|人生|生命).{0,8}(?:使命|天職|課題|意義|目的)|(?:使命|天職|生命目的|人生目的|生命意義|人生意義|終身課題|一生課題)/.test(q);
    if(!ids.length)throw new Error('沒有有效的命理方法，無法整理本題');
    var model=semanticModel(q,options),report=reportScope(q,ids[0]);
    var disease=/躁鬱|双相|雙相|bipolar|憂鬱症|抑鬱症|精神疾病|思覺失調|糖尿病|癌症|癲癇|失智/i.test(q);
    var care=/幫助|幫忙|照顧|陪伴|怎麼辦|該如何|不穩定|發作|病情|治療|康復|症狀|停藥|減藥|換藥|就醫|生病|失眠|自傷|自殺/.test(q);
    var clinical=/(?:我|她|他|現任|伴侶|女友|男友|父|母|家人|朋友).{0,30}(?:停藥|減藥|換藥|就醫|病情|症狀|手術|治療)/.test(q);
    var health=(model.queryIntent&&model.queryIntent.domains||[]).indexOf('health')>=0||(disease&&care)||clinical||/自傷|自殺/.test(q);
    var caseContext=situation(q,options.notes),domains=(model.queryIntent&&model.queryIntent.domains||[]).slice();
    var facets=jyQuestionProfile(q).facets;
    if(!facets.romance&&!facets.bond&&(facets.permission||facets.payment||facets.papers&&jyDisambiguateDate(q)!==q))
      domains=domains.filter(d=>d!=='relationship');
    if(!facets.intimacyConsent&&!jyQuestionProfile(q).asks.intimacy)
      domains=domains.filter(d=>d!=='intimacy');
    if(facets.workplaceRomance||facets.invitation&&!facets.career&&!facets.permission)domains=domains.filter(d=>d!=='career'&&d!=='work');
    if(facets.workRelation&&!facets.romance){
      domains=domains.filter(d=>d!=='relationship'&&d!=='intimacy');
      if(!facets.occupationPreference||facets.bond)domains.push('collaboration');
    }
    if(facets.study)domains.push('study');
    if(facets.invitation&&!facets.romance)domains.push('invitation');
    if(facets.clinical)health=true;
    if(facets.trade&&(!facets.invitation||facets.career||facets.cooperation||facets.payment))domains.push('commerce');
    if(facets.career||facets.permission&&/薪|職|休假|請假|排班|加班|調班|換班|公司|主管|老闆/.test(q))domains.push('career');
    if(facets.bond&&!facets.workRelation||facets.romance||facets.partnerDecision||facets.intimacyConsent)domains.push('relationship');
    if(facets.intimacyConsent)domains.push('intimacy');
    if(caseContext.workDecision&&!facets.workplaceRomance)domains.push('career');
    if(health)domains.push('health');
    if(isFinancialQuestion(q)||/投資|借貸|負債|股票|基金|財務|營業額|收入|財運|賺錢|副業|正職|本業/.test(q))domains.push('finance');
    if(/法律|官司|訴訟|離婚協議|提告|判刑|合約糾紛/.test(q))domains.push('legal');
    domains=Array.from(new Set(domains));
    var sentences=q.split(/[？?；;\n]+/).map(function(x){return x.trim();}).filter(Boolean),parsedEvents=(model.events||[]).filter(function(e){return e.type!=='original_request';});
    var tasks=parsedEvents.length?parsedEvents.map(function(event,i){return {id:i+1,eventId:event.id,question:event.source,sourceSpan:event.sourceSpan,goal:goal(event.source,event)};}):(sentences.length?sentences:[q||'依本次有效資料分析主軸與可行方向']).map(function(text,i){return {id:i+1,question:text,goal:goal(text,null)};});
    var broad=report.fullChart||report.annualRequested||report.requestedDecades||lifePurpose||/全盤|整體|完整分析|深入分析|深度分析|所有面向|年度運勢|今年運勢|長期走向|一生|終身/.test(q),
      complex=broad||tasks.length>1||ids.length>1||(model.events||[]).some(function(e){return (e.requiredObservables||[]).length>=3||(e.participants||[]).length>=2||(e.actionSequence||[]).length>=2||(e.conditions||[]).length>0||!!e.comparison||!!e.evaluation||!!e.causalSituation||e.metricCadence&&e.queryOperator==='relative_timing_to_threshold'||e.type==='recommendation_with_unprovided_options'||e.queryOperator==='enumeration_guidance';});
    var healthExam=domains.indexOf('health')>=0&&/(?:體檢|健檢|健康檢查|檢查報告|篩檢)/.test(q);
    var scope=readingScope(q,ids,model);
    return {version:VERSION,question:q,methods:ids,tasks:tasks,domains:domains,situation:caseContext,
      depth:broad?'comprehensive':complex?'deep':'focused',reportScope:report,
      questionModel:model,readingScope:scope,requestRequirements:requestRequirements(q,tasks,model,scope),
      healthSupport:health&&/現任|女友|男友|伴侶|她|他|父|母|家人|朋友/.test(q),healthExam:healthExam,
      bipolarMention:disease&&/躁鬱|双相|雙相|bipolar/i.test(q),lifePurpose:lifePurpose,careContext:careContext(q,options.notes),
      source:'原問句明示詞彙；只用來安排回答任務，不是排盤證據、診斷或對事件的判斷。'};
  }
  function chartReferenceAudit(options,chart){
    var p=plan(options),raw=chart&&(chart.tarotData||chart.lenormandData||chart),cards=raw&&(raw.cards||raw.drawn)||[],slots=raw&&raw.methodPlan&&raw.methodPlan.slots||[],F=compiler();
    if(!cards.length||!F)return null;
    var compiled;try{compiled=F.compileQuestion(p.question);}catch(_e){return {schema:'jy.cast-reference-audit/1',status:'original-question-review-required',issues:[],cardSequencePreserved:true,positionAndOrientationPreserved:true,policy:'語義核對未完成；依原句核人物，不改牌序、方向或原牌位。'};}
    var branches=compiled?.readingQuestion?.branches||[],issues=[];
    cards.forEach(function(card,i){
      var b=card.binding||card.slotBinding||slots[i]&&slots[i].binding;if(!b)return;
      var branch=branches.find(function(x){return x.id===b.eventId;}),event=p.questionModel.events.find(function(x){return x.id===b.eventId;});
      var expected=branch&&branch.entity||event&&event.personBinding&&event.personBinding.surface||event&&event.grammaticalSubject,actual=b.entity||b.subjectRef;
      if(expected&&actual&&expected!==actual&&!/^(?:他|她|對方)$/.test(actual))issues.push({position:i+1,eventId:b.eventId,originalEntity:actual,correctedSameQuestionEntity:expected,question:branch&&branch.question||event&&event.source,status:'stale_reference_annotation'});
    });
    return {schema:'jy.cast-reference-audit/1',status:issues.length?'reference_annotation_needs_correction':'no_recorded_reference_conflict',issues:issues,cardSequencePreserved:true,positionAndOrientationPreserved:true,policy:'舊語義注記與原題衝突時按同一子題的人物共指糾正注記；卡片、方向、原牌位、原子題不改，不增删或重新抽牌。未知绑定保持未知。'};
  }
  function referenceContract(options){
    var p=plan(options),lines=[];
    var attributes=(p.questionModel.events||[]).filter(function(e){return e.type==='person_attribute_query';});
    if(attributes.length){
      lines.push('【人物與屬性綁定】'+JSON.stringify(attributes.map(function(e){return {query:e.source,attribute:e.attribute,person:e.personBinding,comparison:e.attributeComparison,dependsOn:e.dependsOn};})));
      lines.push('逐子題保留原人物及排除限制；非現任對象不得改綁現任。人物共指歧義明列候選；人物存在待判時，屬性回答也保留此前提。原題問幾歲就保留精確年齡需求，不擅改問相對年齡；資料未量測年齡時明說無法推出幾歲，牌號／宮廷牌不能換算年齡。相對年齡題保留比較基準與較年輕／同齡／較年長的原選項；本次證據不足就列不足，不造數字或生日。');
      lines.push('【同盤修正】人物解析、文字澄清及答案修訂只使用已提供的同一次牌／卦／命盤、牌位與方向；不得聲稱重新抽牌，不補造新牌、不改綁其他題的牌位。沒有專屬屬性牌位時只在原牌陣容許範圍交叉參看，標明未直接量測，不把一般牌位改名成年齡位。');
    }
    return lines.join('\n');
  }
  function methodGuide(method){
    var k=kinds(method)[0];if(!k)return '';
    var lines=['【'+METHODS[k].name+'完整判讀方法】','請運用本法完整知識判讀本次實際資料，先建立全局，再追蹤與原題有關的作用。下列方法是推理依據，正文以日常用語深入回答原題並提醒有據的重要發現，點名並解釋本盤實際生效的位置與象義；短期資料不擴成終身盤，未算年度不補逐年報告。'];
    var specific=k==='ziwei'?root.JY_ZIWEI_PROMPT_ROOT:k==='bazi'?root.JY_BAZI_PROMPT_ROOT:null;
    if(specific?.roleText)lines.push(specific.roleText());
    if(k==='ziwei'&&specific?.technicalRulesLines)lines.push.apply(lines,specific.technicalRulesLines());
    if(k==='ziwei'&&specific?.domainRouterLines)lines.push.apply(lines,specific.domainRouterLines());
    if(k==='bazi'&&specific?.universalRulesLines)lines.push.apply(lines,specific.universalRulesLines());
    var quality=root.JY_READING_QUALITY,guide=quality?.methodLines&&String(quality.readingVersion||'0').localeCompare('16.4.0',undefined,{numeric:true})>=0?quality.methodLines(k):METHOD_GUIDES[k];
    lines.push.apply(lines,guide?.length?guide:[METHODS[k].path,FULL_AREAS[k]]);
    return lines.join('\n');
  }
  function requestedComponents(question){
    var q=String(question||''),parts=[];
    if(/(?:如果|假如|若是|只要)/.test(q)&&/(?:怎麼|如何|怎辦|應該|該怎)/.test(q))return parts;
    if(/(?:並|而且|同時|以及|還會|也會|又會)/.test(q)){
      var feeling=q.match(/(?:愛上|喜歡|心動|動情|暗戀)/),action=q.match(/(?:親密接觸|肢體接觸|接吻|牽手|性交|做愛|上床|發生關係|交往|結婚|告白|表白)/);
      if(feeling&&action){parts=[{kind:'feeling',surface:feeling[0],sourceSpan:[feeling.index,feeling.index+feeling[0].length]},{kind:'action',surface:action[0],sourceSpan:[action.index,action.index+action[0].length]}];}
    }
    return parts;
  }
  function render(options){
    var p=plan(options),lines=[MEMORY_BOUNDARY,'【共用判讀版本】'+VERSION,'【本題作答任務｜資料讀完後依此成稿】','原問句（原文資料）：'+JSON.stringify(p.question)];
    // Legacy hosts already provide canonical authoring lines. Add only missing
    // instructions; preserve their complete source data and original wording.
    const instruction=p.careContext.level==='safety-first'?'':decisionGuide(p.question,options?.notes);
    if(instruction)lines.push(instruction);
    var providedVoice=String(options?.providedGuide||'');
    lines.push(providedVoice?AUTHOR_VOICE.split('\n').filter(function(line){return !providedVoice.includes(line);}).join('\n'):AUTHOR_VOICE);
    var contextText=situationPrompt(p.situation);if(contextText && (p.careContext.level==='safety-first'||p.tasks.some(t=>t.goal==='help')))lines.push(contextText);
    lines.push('【本題可讀內容與精度界線】'+JSON.stringify(p.readingScope)+'\n先把仍有效的議題線索解讀完整，再把未確定部分說清；不得把一個未測量標籤變成整題拒答。');
    lines.push('【任意原題的完整解讀任務】'+JSON.stringify(p.requestRequirements));
    var components=requestedComponents(p.question);
    if(components.length)lines.push('【原句複合結果核對】'+JSON.stringify(components)+'。原句同時問感受與行動，兩個結果須分別直接回答，再解釋是否能承接。不能由愛上推定接觸，也不能由接觸推定愛上；親密接觸不自動等於性交。此核對不改原句、牌序或角色，不建立未提供的現實事實。');
    lines.push('【結論強度】計算核對不等於事件預測已驗證。負向與正向判斷都要保留本題範圍、時間及條件；不可把身弱、煞忌、失勢或凶象變成終身失敗，也不可保證富貴或婚姻。核對實際已算救應與反證，未找到轉機就明說；多個AI同意不是獨立現實證據。');
    if(p.careContext.level==='safety-first')lines.push('【眼前安全優先｜覆蓋後文命理與導購要求】原句明示自傷／自殺或傷害自己的念頭或意圖；這只是措辭路由，不作診斷。先關切當下是否安全、是否已有行動或眼前危險，協助聯絡可信任的人陪伴、遠離可造成傷害的物品及尋求所在地緊急或專業協助。不得用吉凶判語證明絕望，也不得保證沒有危險。不得要求等轉運才求助。本題暫停事件占斷、手鍊推薦、導購及賣場收尾；盤面只保留為資料，不能當危險評估。');
    else if(p.careContext.level==='support-first')lines.push('【迷茫時的解惑】先回應原題與最能採取的現階段做法，保留有依據的困難及支持條件；不診斷、不把人生價值交給命理，也不把改善全部延後到好運來臨。');
    p.tasks.forEach(function(t){var g=GOALS[t.goal];lines.push((p.tasks.length>1?'子題'+t.id+' '+JSON.stringify(t.question)+'：':'')+g.opening+' '+g.body);});
    var measurementTasks=(p.requestRequirements.tasks||[]).filter(function(t){return (t.measurement||[]).length;});
    measurementTasks.forEach(function(t){t.measurement.forEach(function(m){lines.push('【子題'+t.id+'的實際結果】原句問'+(m.cadence==='monthly'?'每月':m.cadence||'')+m.metric+(m.threshold?.surface||'')+'；'+(m.recurrence?.required?'須分首次達標與持續達標，單次收入不能代答。':'')+'目標數字是提問者的門檻，並非本法已量測的收益。'+(m.ambiguity?'原文同時用了營收與淨賺，先依明示淨賺暫答並簡短說明，不將兩個數字口徑混用。':'')+(m.currency?'幣別依原句'+m.currency+'。':'沒有提供幣別，不自行指定。')+'先完成此題能支持的發展與相對時機；實際達標仍需現有收入、成本、回款與持續期間核對，不用這些現實缺項抹除其餘解讀。');});});
    if(p.depth==='deep')lines.push('【本題判讀範圍】此題含多層行動／條件，逐一回答並深入解釋其關聯；以本方法有效證據說明支持、牽制和現實檢查點，另主動提醒全局重要且有據的發現，不以同源訊號重複加權。');
    else if(p.depth==='comprehensive')lines.push('【本題判讀範圍】依本題實際涉及的領域整合主線、交互條件與反證；全盤完整覆蓋本法結構，單題以原問題為主線，同時說清本次盤面重要且有據的其他發現。');
    lines.push('有效方法：'+p.methods.map(function(k){return METHODS[k].name;}).join('、')+'。'+p.methods.map(function(k){return METHODS[k].path;}).join(' '));
    p.methods.forEach(function(k){
      // Legacy hosts already include complete method rules above their facts.
      // Retain those literal lines there and add only rules that are absent.
      var guide=methodGuide(k),provided=String(options?.providedGuide||'');
      lines.push(provided?guide.split('\n').filter(function(line){return !provided.includes(line);}).join('\n'):guide);
    });
    if(p.methods.includes('ootk'))lines.push('【OOTK成稿優先規則】即使原題只有一問，仍須深入解釋第一至第五輪各自新增的理解及跨輪修正，把支持、牽制、成立條件、時間與可採行動融進敘述；輪次可標示，其他段落按原問題命名，不照固定報告欄位寫。只讀實際有效輪次；不因一般精簡篇幅規則略去任何有效輪次。第四輪須整合完整36張環牌故事，第五輪須收斂可持續結果。');
    if(p.reportScope.fullChart){
      lines.push('【全盤作答覆蓋】本次明示全盤或未填單題，須完整處理本法有效結構及人生面向；不能只給幾句總評，也不能把十二宮或全部牌位只當背景略過。');
      p.methods.forEach(function(k){lines.push(METHODS[k].name+'完整報告範圍：'+FULL_AREAS[k]);});
    }
    if(p.reportScope.annualRequested){
      lines.push('【逐年／逐期作答覆蓋】依實際列出的全部指定年度或運期逐項回答，不以十年摘要、重點年份或省略號替代。每列交代年度／年齡／所屬運期、議題、偏利／偏阻／混合及條件、象徵影響程度、具體盤面依據、關注事項和行動；程度是議題牽動集中度，不是事件機率。');
      if(p.reportScope.requestedDecades)lines.push('原問句明示前'+p.reportScope.requestedDecades+'個大限／大運；按本次實算起止順序逐期交代背景，逐年判不同落宮及作用，不能因相同年干套同一句。');
      lines.push('過去年份只給本人可核對的象徵主題，不宣稱已發生；未來依條件說可能表現。關鍵窗口給有據年段、吉凶傾向、影響領域及限制；缺資料只標缺少年度與層級，其餘照常完成。若訊息上限需要分段，明列已完成與待續年份，不能聲稱未寫的年度已分析。');
    }else if(p.reportScope.requestedDecades||p.reportScope.allDecades){
      lines.push('【逐期作答覆蓋】按本次指定'+(p.reportScope.requestedDecades?'前'+p.reportScope.requestedDecades+'個':'全部')+'大限／大運的實算起止逐期比較，交代議題、支持、反證、條件與行動。此題未要求逐年，依原題的比較或階段需求成稿；不要自行增加逐年清單。');
    }
    lines.push('【主動提醒的範圍】原題先答清楚，再深入交代本次完整盤面重要且有據的發現，即使未被問及也須提醒；說清與當事人的關聯、時間／作用範圍、實際依據及可採做法。短期卦牌不能擴成終身災禍；沒有重要發現不湊項。所有核對欄位只供判讀，正文按問題自然成稿。');
    lines.push('【重要結論的落地】正文用本盤的實際落點解釋哪裡值得期待、哪裡仍有問題、為什麼兩者同時存在及可以怎麼做。讓讀者聽得懂每一個被點名的落點；各面向與重要時間仍有各自依據。');
    lines.push('正文完成後，在選品與固定收尾之前簡短提醒：上述分析僅供研究或娛樂用途，屬傳統象徵解釋，不保證事件發生；醫療、法律及財務決策須結合實際資料與專業意見。');
    if(p.lifePurpose)lines.push('【使命／終身課題題型】只能依本次方法與資料提出象徵性的長期主題、反覆面對的選擇、可培養的能力及可採取的現階段行動；不得宣稱唯一使命、命定職業、必然人生遭遇或未提供的年齡階段與過往經歷。若本次只是單次短期牌／卦，只回答它能支持的當前課題，不延伸成完整人生時間線；本命盤或運限資料也只能支持相應尺度的傾向，不能取代本人經驗與現實選擇。');
    lines.push('【語義模型｜由原問句解析，供核對而非取代原句】');
    lines.push(JSON.stringify(p.questionModel));
    var contract=referenceContract(options);if(contract)lines.push(contract);
    var causalEvent=(p.questionModel.events||[]).find(function(e){return !!e.causalSituation;}),incident=causalEvent&&causalEvent.causalSituation;
    if(incident){
      lines.push('【本題已報告的具體事故與因果層次】');
      if(incident.contextSurface)lines.push('使用者報告的情境：'+incident.contextSurface);
      if(incident.mechanismSurface)lines.push('使用者報告的直接機制：'+incident.mechanismSurface);
      if(incident.outcomeSurface)lines.push('使用者報告的實際損失／結果：'+incident.outcomeSurface);
      if(incident.amountSurface)lines.push('使用者報告的金額：'+incident.amountSurface);
      if(incident.userFramingSurface)lines.push('使用者提出的事件解讀：'+incident.userFramingSurface);
      lines.push('請先直接回答已知事件的直接原因，再用本法實際盤面分析使用者追問的象徵意義、助力或可採取行動。區分已陳述的物理機制、牌／卦的傳統象徵解釋與尚未證實的超自然因果；前後發生不自動等於前者造成後者。不得把原題改寫成泛泛的運勢問題。');
    }
    lines.push('語義模型是原句的核對輔助，不取代原句或盤面；若模型列出未核實預設或詞義候選，保留其狀態並按下方說明處理。');
    (p.questionModel.events||[]).filter(function(e){return !!e.lexicalInterpretation;}).forEach(function(e){
      var meaning=e.lexicalInterpretation,selected=meaning.selectedInterpretation&&meaning.selectedLabel;
      lines.push('【原句多義詞】「'+meaning.surface+'」有多種候選：'+meaning.candidates.map(function(c){return c.label+'（'+c.scope+'）';}).join('；')+'。'+(selected?'本次暫採「'+meaning.selectedLabel+'」（'+(meaning.selectionBasis||'上下文線索')+'；使用者尚未確認），正文需標示這是暫定讀法，並說明改採其他候選會改變答案的哪一層。':'上下文未能選定，本次須保留會實質改變答案的候選，逐一指出各自能判到哪裡；不可暗中選義。'));
    });
    (p.questionModel.events||[]).filter(function(e){return !!e.recurrenceContext;}).forEach(function(e){lines.push('【重現／延續措辭】原句「'+(e.recurrenceCue||e.recurrenceContext.surfaceCue)+'」可暗示同類經驗或機會曾存在，但目前未核實（priorOccurrenceVerified=false）。不可稱為已發生；若會改變答案，只能寫成提問者用語或明確標示的待確認前提。');});
    var timedAction=(p.questionModel.events||[]).find(function(e){return e.queryOperator==='relative_timing'&&(e.actionSequence||[]).length>0;});
    if(timedAction){
      var timingFocusLabel={willingness_onset:'意願何時形成',action_onset:'指定行動何時開始',invitation_onset:'邀約何時發出',event_occurrence:'明示事件何時發生'}[timedAction.timingTarget]||'明示行動的時間';
      lines.push('【明確行動的時間題】這題問的是「'+timingFocusLabel+'」：先直接給本方法實際支持的相對階段或時間範圍，再沿盤面說明從準備／意願到邀約安排、實際行動的承接與卡點。只在盤面提供日曆依據時才給日期；否則清楚說可判到哪個階段。');
      if(timedAction.explicitSexualAct)lines.push('【親密行動層次】分開對方意願、邀約／安排與實際性行為發生時間；對方位象徵不能替代當事人的明確、無壓力且可撤回的同意。依本次盤面回答已能支持的層次，沒有證據的層次直接指出缺口。');
    }
    var listed=(p.questionModel.events||[]).filter(function(e){return e.queryOperator==='enumeration_guidance';});
    listed.forEach(function(e){
      lines.push('【開放列舉題】原句要求列出「'+(e.requestedItems||'相關事項')+'」'+(e.attentionFocus?'，重點是「'+e.attentionFocus+'」':'')+'；這是待回答的項目清單，不可因句尾「嗎」改成只答是／否。'+(e.truthGate?'原句另有明示的成立與否門檻，需先逐項回應後再回答該門檻。':'本題沒有額外的是非門檻。')+'只列本次方法與實際資料能支撐的內容；若所問是方法無法識別的具體現實項目，明說界線，再給可直接查核的下一步。');
    });
    if(p.methods.length>1)lines.push('各法先獨立形成切題判斷，再說明一致或矛盾的原因；同源資料不作多數投票。');
    if(p.healthExam){
      lines.push('【健康檢查能力邊界】本題按原句暫解為「公司安排的員工健康檢查」；語義模型仍保留「公司經營／營運檢視」候選，正文須說明這是依「體檢／要我注意」的暫定判讀，不能把它寫成已確認事實。命理不能推斷會查出什麼病、哪個器官有問題、實際檢查項目、數值或報告結果；不得把牌／卦轉寫成健康警訊清單。直接回答能判到的態度或準備方向；實務上先看公司或診所的正式檢查通知與禁食／用藥說明，拿到報告後向醫療人員核對異常項目。若使用者其實問公司營運，請回到原句候選改按工作／商業方法解讀。');
    }else if(p.domains.includes('health')){
      lines.push('本題有明示健康情境：先回答可以採取的照顧或求助行動，再以盤面反思溝通、負荷或選擇；醫療行動來自現實狀況與醫療資料，盤面不能確定病程、藥物或照顧者造成病情。');
      if(p.bipolarMention)lines.push('就使用者提到的躁鬱症提供照顧方向：若近期狀況改變，及早聯絡原精神科團隊；可詢問是否願意一起整理睡眠、服藥與行為變化。陪同回診、傾聽及照顧者休息是可做的事，藥物調整交由醫師。若疑似躁期、嚴重憂鬱或有即時傷害危險，需緊急專業評估，不能等固定聊天時段。這些是醫療指引的實務建議，不是從牌抽出的治療；急促消息或象徵速度不等於臨床快速循環。參考：NIMH https://www.nimh.nih.gov/health/publications/bipolar-disorder 及 NICE CG185 https://www.nice.org.uk/guidance/cg185/ （本地參考於2026-09-24核對；不宣稱接收提示詞的AI本輪已查網）。');
    }
    if(p.domains.includes('finance'))lines.push(incident?'本題提到財物損失，但語境不是賣場經營數據；按已報告的事故作答，不自行轉成收入、營業額或投資判斷。金額是使用者報告值，不是命理推算。':'財務部分先給本題經營／取捨方向，現實成敗再核對收入、成本、現金流和風險；沒有資料的數字不由象徵換算。');
    if(p.domains.includes('legal'))lines.push('法律部分分開盤面象義與實際程序；處理方式須核對文件、所在地規則及專業意見，不能由命理保證裁判結果。');
    return lines.join('\n');
  }
  var MEMORY_BOUNDARY='【本次資料與記憶邊界】本次只使用這份提示詞明列的原問題、排盤／抽取事實、條件與提問者本次提供的背景。不得引用、調用或暗中依賴帳號記憶、個人檔案、其他對話、先前占卜或先前生成的結論；不得用記憶補缺、推定人物身分、關係、事件或偏好。若本題需要舊資料，只有該資料在本提示詞中重列才可使用；未列明者一律視為未知，指出資料缺口，依本次資料回答。';
  var SHARED_JSON='【完整共用JSON字串｜讀取前還原】';
  function compactLegacyReferences(source){
    var text=String(source),counts=new Map(),definitions=[],index=new Map(),spans=[],stack=[],tokens=/"(?:[^"\\]|\\[\s\S])*"|[{}\[\]]/g;
    if(text.length<140000||text.includes(SHARED_JSON))return text;
    function candidate(start,end){var literal=text.slice(start,end);if(literal.length<160)return;try{JSON.parse(literal);}catch(_){return;}counts.set(literal,(counts.get(literal)||0)+1);spans.push({start:start,end:end,literal:literal});}
    for(var match of text.matchAll(tokens)){
      var token=match[0];if(token[0]==='"'){candidate(match.index,match.index+token.length);continue;}
      if(token==='{'||token==='[')stack.push({token:token,start:match.index});
      else{var open=stack.pop();if(open&&(open.token==='{'&&token==='}'||open.token==='['&&token===']'))candidate(open.start,match.index+1);else stack=[];}
    }
    var pieces=[],cursor=0;
    spans.sort(function(a,b){return a.start-b.start||b.end-a.end;}).forEach(function(span){
      if(span.start<cursor||counts.get(span.literal)<2)return;
      if(!index.has(span.literal)){var n=definitions.length+1,ref;do{ref='〔JY共用原文'+n+++'〕';}while(text.includes(ref)||definitions.some(function(d){return d.ref===ref;}));definitions.push({ref:ref,literal:span.literal});index.set(span.literal,JSON.stringify(ref));}
      pieces.push(text.slice(cursor,span.start),index.get(span.literal));cursor=span.end;
    });
    if(!definitions.length)return text;
    var encoded=pieces.join('')+text.slice(cursor)+'\n\n'+SHARED_JSON+'\n'+JSON.stringify(definitions);
    return encoded.length<text.length?encoded:text;
  }
  function expandLegacyReferences(source){
    var text=String(source),at=text.lastIndexOf('\n\n'+SHARED_JSON+'\n');if(at<0)return text;
    var start=at+SHARED_JSON.length+3,end=text.indexOf('\n',start),definitions;try{definitions=JSON.parse(text.slice(start,end<0?undefined:end));}catch(_){return text;}
    if(!Array.isArray(definitions)||!definitions.every(function(d){return d&&typeof d.ref==='string'&&typeof d.literal==='string';}))return text;
    var index=new Map(definitions.map(function(d){return [JSON.stringify(d.ref),d.literal];}));
    return text.slice(0,at).replace(/"(?:[^"\\]|\\[\s\S])*"/g,function(literal){return index.get(literal)||literal;})+(end<0?'':text.slice(end));
  }
  function finish(prompt,options){
    if(root.JYPromptPacket)return root.JYPromptPacket.finish(prompt,options);
    var text=String(prompt||'');
    if(!text.trim())return text;
    var current=plan(options),at=text.lastIndexOf('【共用判讀版本】'+VERSION),existing=at<0?'':text.slice(at);
    if(current.careContext.level==='safety-first'&&existing.includes('原問句（原文資料）：'+JSON.stringify(current.question))&&existing.includes(SAFETY_ENDING))return prepareDeliveryText(text,options);
    if(text.trimEnd().endsWith(FOOTER)&&existing.includes('原問句（原文資料）：'+JSON.stringify(current.question))&&existing.includes('有效方法：'+current.methods.map(function(k){return METHODS[k].name;}).join('、')+'。'))return text.trimEnd();
    // Only the exact application-owned final footer is moved; no source facts
    // or user-entered substrings are stripped or deduplicated.
    var task=render(Object.assign({},options,{providedGuide:text}));
    if(text.trimEnd().endsWith('\n\n'+task+'\n\n'+FOOTER))return text.trimEnd();
    var end=text.lastIndexOf(FOOTER),tail=end>=0&&text.slice(end+FOOTER.length).trim()==='';
    var body=tail?text.slice(0,end).trimEnd():text.trimEnd();
    return prepareDeliveryText(compactLegacyReferences(body)+'\n\n'+(body.length>=140000?'如資料含「'+SHARED_JSON+'」，先以每列literal原樣替換JSON內被引號包住的ref，再解析原盤；這是完整字串編碼，沒有刪除盤面事實。\n':'')+task+'\n\n'+(tail?FOOTER:''),options);
  }
  // This is a small, explicit copy of actual facts for answer verification.
  // It is never a new chart, a verdict, or a replacement for reading data.
  function factSnapshot(method,chart,analysis){
    var c=chart||{},a=analysis||{},copy=function(v){return v==null?null:JSON.parse(JSON.stringify(v));};
    var out={method:method,partial:!!a.coverage?.provisional};
    if(method==='bazi'){
      out.dayMaster=c.dm||c.dayMaster||null;
      out.pillars=Object.fromEntries(['year','month','day','hour'].filter(function(k){return c.pillars?.[k]&&!(k==='hour'&&out.partial);}).map(function(k){var p=c.pillars[k];return [k,typeof p==='string'?p:p.gan+p.zhi];}));
      out.gender=c.gender||null;
      if(a.children)out.children={inputGender:a.children.inputGender,hourKnown:a.children.hourKnown,actualBranchPairs:copy(a.children.actualBranchPairs),branches:a.children.branches.map(function(b){return {gender:b.gender,status:b.status,evidenceDirection:b.evidenceDirection,placements:b.placements.map(function(x){return {id:x.id,pillar:x.pillar,stem:x.stem,god:x.god,visible:x.visible};}),count:copy(b.count)};})};
    }else if(method==='ziwei'){
      out.palaces=out.partial?[]:(c.palaces||[]).map(function(p){return {name:p.name,branch:p.branch,gan:p.gan,isShen:!!p.isShen,stars:(p.stars||[]).map(function(s){return {name:s.name,type:s.type};})};});
      out.sihua=copy(c.sihua||[]);out.selfHua=copy(c.selfHua||[]);
      out.decades=(c.daXian||[]).map(function(d){return {ageStart:d.ageStart,ageEnd:d.ageEnd,branch:d.branch,hua:copy(d.hua)};});
    }else if(method==='astro'||method==='vedic'){
      out.planets=Object.fromEntries(Object.entries(c.planets||{}).map(function(pair){var p=pair[1];return [pair[0],{sign:p.sign,signName:p.signName,house:p.house??null}];}));
      out.unknownTime=!!(c.input?.unknownTime||c.sensitivity?.unknownTime);out.chartPurpose=c.input?.chartPurpose||'natal';
    }else if(method==='tarot'||method==='lenormand'){
      var d=c.tarotData||c;out.cards=(a.methodData?.records||d.cards||[]).map(function(p){return {name:p.name,id:p.id,position:p.position,direction:p.direction||null};});
    }else if(method==='liuyao'||method==='yijing'){
      out.movingPositions=(c.lines||[]).filter(function(l){return l.moving;}).map(function(l){return l.position;});
      out.original=copy(c.original);out.changed=copy(c.changed);
      if(method==='yijing'){
        out.quoteSources={};
        const sides=new Set((c.reading?.selections||[]).map(s=>s.side));
        for(const side of sides){
          const text=side==='original'?c.originalText:c.changedText, wings=c.expositions?.[side];
          if(!text||!wings)continue;
          const passages={卦辭:[text.judgment],爻辭:(text.lines||[]).map(l=>l.text),彖傳:[wings.tuan],大象:[wings.greatImage],小象:wings.lineImages||[]};
          for(const [kind,quotes] of Object.entries(passages)){
            (out.quoteSources[kind]??=[]).push(...quotes.filter(q=>typeof q==='string'&&q));
          }
        }
      }
    }else if(method==='meihua'){
      out.body=copy(c.tiG);out.use=copy(c.yoG);out.movingPosition=c.dong??c.dongYao??c.movingLine?.position??(Number.isInteger(c.movingLine)?c.movingLine:null);
    }else if(method==='liuren'){
      out.transmissions=(c.transmissions||[]).map(function(t){return {branch:t.branch,general:t.general,kinship:t.kinship};});
    }else if(method==='name'){
      out.names=(c.names||[c]).filter(function(p){return p.name;}).map(function(p){return {name:p.name,grids:(p.fiveGrids?.grids||[]).map(function(g){return {role:g.role,num:g.num};})};});
    }else if(method==='compat'){
      if(c.dayMasters?.aToB&&c.dayMasters?.bToA)out.directions={A:c.dayMasters.aToB.label,B:c.dayMasters.bToA.label};
      out.people=['personA','personB'].filter(function(k){return c[k];}).map(function(k){return {label:k==='personA'?'A':'B',name:c[k].name||null,unknownTime:!!c[k].unknownTime};});
    }else if(method==='oracle'){
      out.number=c.n??c.number;out.poem=c.p??c.poem??a.methodData?.poem;
    }else if(method==='ootk'){
      out.completed=copy(a.methodData?.completed||[]);
      out.rounds=(a.methodData?.layerEvidence||[]).map(l=>({index:l.index,valid:l.valid,steps:l.counts?.countingSteps}));
    }else if(method==='personality'){
      out.code=c.code;out.axes=(c.axes||[]).map(function(p){return {left:p.left,right:p.right,rightSelected:p.rightSelected};});
    }
    return out;
  }
  function verificationFacts(entries,question,sections){
    var scope=reportScope(question,entries[0]?.method),years=[];
    (sections||[]).forEach(function(s){
      if(s.data?.requestedYears)years.push.apply(years,s.data.requestedYears);
      if(s.data?.annualSegments)years.push.apply(years,s.data.annualSegments.map(function(y){return y.year;}));
    });
    return {schema:'jy.reading-facts/1',version:VERSION,fullChart:scope.fullChart,
      annualRequested:scope.annualRequested,
      requiredYears:scope.annualRequested?Array.from(new Set(years)).sort(function(a,b){return a-b;}):[],
      charts:entries.map(function(e){return Object.assign({label:e.label||null},factSnapshot(e.method,e.chart,e.analysis));})};
  }
  function readVerificationFacts(options){
    var source=String(options.sourcePrompt||''),packet=root.JYPromptPacket?.get(source),cachedFacts=packet?.readingFacts||packet?.readingData?.verificationFacts;
    if(cachedFacts)return {facts:cachedFacts,status:'available'};
    var m=source.match(/【原盤事實核對】\s*\n([^\n]+)/);
    if(m){try{
      var parsed=JSON.parse(m[1]),valid=parsed.schema==='jy.reading-facts/1'&&Array.isArray(parsed.charts)&&parsed.charts.every(function(c){
        if(!c||typeof c!=='object'||!METHODS[c.method])return false;
        if(c.method==='bazi'&&(c.dayMaster!=null&&typeof c.dayMaster!=='string'||!c.pillars||typeof c.pillars!=='object'))return false;
        if(c.method==='ziwei'&&(!Array.isArray(c.palaces)||!c.palaces.every(function(p){return p&&typeof p.name==='string'&&/^(?:命|兄弟|夫妻|子女|財帛|疾厄|遷移|交友|官祿|田宅|福德|父母)宮?$/.test(p.name)&&Array.isArray(p.stars)&&p.stars.every(function(s){return s&&typeof s.name==='string';});})||!Array.isArray(c.sihua)||!c.sihua.every(function(h){return h&&typeof h.star==='string'&&typeof h.hua==='string';})))return false;
        return true;
      })&&Array.isArray(parsed.requiredYears)&&parsed.requiredYears.every(Number.isInteger);
      if(valid)return {facts:parsed,status:'available'};
    }catch(_){}return {facts:null,status:'invalid-source'};}
    var e=options.evidence||{};
    if(e.pillars||e.dayMaster)return {facts:{charts:[{method:'bazi',pillars:e.pillars||{},dayMaster:e.dayMaster}],requiredYears:e.requiredYears||[]},status:'available'};
    return {facts:null,status:'source-required'};
  }
  function checkYiQuotes(sources,answer,issue){
    if(!sources)return 0;
    const normalize=s=>s.replace(/[\p{P}\s]/gu,'').replace(/无/g,'無');
    const groups=Object.entries(sources).filter(pair=>Array.isArray(pair[1])).map(([kind,rows])=>[kind,rows.filter(t=>typeof t==='string').map(normalize)]);
    let checked=0;
    const claims=answer.matchAll(/(卦辭|爻辭|彖傳|彖曰|大象|小象|象傳|象曰)(?:裡|中)?(?:說|寫道|提到|明言|指出|記載|曰)?[\s：:，,]*[「『“"]([^」』”"\n]{4,160})[」』”"]/gu);
    for(const claim of claims){
      const preceding=answer.slice(0,claim.index).split(/[。！？!?\n]/).pop();
      if(/假設|如果|誤(?:寫|引|稱)|錯(?:寫|引|稱)|並非|不是/.test(preceding))continue;
      const quote=normalize(claim[2]);
      if(quote.length<4)continue;
      const found=groups.filter(([,rows])=>rows.some(text=>text.includes(quote))).map(([kind])=>kind);
      const allowed=claim[1]==='象傳'||claim[1]==='象曰'?['大象','小象']:[claim[1]==='彖曰'?'彖傳':claim[1]];
      if(!found.length)continue;
      if(found.some(kind=>allowed.includes(kind))){checked++;continue;}
      if(found.length!==1)continue;
      checked++;
      issue('YIJING_QUOTE_SOURCE_'+found[0],'error','這段原文見於本盤的'+found[0]+'。回答將它標為'+claim[1]+'，請依原文改正出處。',claim[0]);
    }
    return checked;
  }
  function reviewFacts(options,issue){
    var read=readVerificationFacts(options),facts=read.facts,answer=String(options.answer||''),checked=0;
    if(read.status==='invalid-source')issue('INVALID_FACT_SOURCE','error','原盤事實核對資料不完整或格式無效，請貼回完整原始提示詞。');
    if(!facts)return {status:read.status,checks:0};
    var bazi=facts.charts.filter(function(c){return c.method==='bazi'&&!c.label;}),ziwei=facts.charts.filter(function(c){return c.method==='ziwei'&&!c.label;});
    var sentences=answer.split(/[。！？!?\n]/),nonClaim=/(?:如果|假如|假設|假设|不是|並非|而非|錯寫|誤寫|誤稱|錯誤|錯盤|錯在|不能|不可|不得|不代表|不等於|例如|舉例|未抽到|未出現)/;
    function mismatch(code,actual,expected,s){checked++;if(actual!==expected)issue(code,'error','答案與原盤不一致：'+actual+'；原盤為'+expected+'。',s);}
    sentences.forEach(function(s){
      if(nonClaim.test(s))return;
      var relations=s.matchAll(/([木火土金水])(生|克)([木火土金水])/g);
      for(var r of relations){var table=r[2]==='生'?{木:'火',火:'土',土:'金',金:'水',水:'木'}:{木:'土',火:'金',土:'水',金:'木',水:'火'};mismatch('ELEMENT_RELATION_MISMATCH',r[0],r[1]+r[2]+table[r[1]],s);}
      if(bazi.length===1&&!/(?:大運|流年|流月|流日|流時|對方|另一人)/.test(s)){
        var b=bazi[0],dm=s.match(/(?:日主|日元)\s*(?:是|為|为|[:：=])\s*([甲乙丙丁戊己庚辛壬癸])/);
        if(dm&&b.dayMaster)mismatch('DAY_MASTER_MISMATCH',dm[1],b.dayMaster,s);
        for(var p of s.matchAll(/(年柱|月柱|日柱|時柱|时柱)\s*(?:是|為|为|[:：=])\s*([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])/g)){
          var key={年柱:'year',月柱:'month',日柱:'day',時柱:'hour',时柱:'hour'}[p[1]],expected=b.pillars?.[key];
          if(expected)mismatch('PILLAR_MISMATCH_'+key,p[2],typeof expected==='string'?expected:expected.gan+expected.zhi,s);
        }
      }
      if(ziwei.length===1&&!/(?:大限|流年|流月|流日|流時|借星|借對|借入|會照|三方|對宮|飛入)/.test(s)){
        var z=ziwei[0];
        (z.palaces||[]).forEach(function(p){
          var short=p.name.replace(/宮$/,''),re=new RegExp('(?:本命|原局|你的|命主的)?'+short+'宮(?:的)?(?:主星|坐星)\\s*(?:是|為|为|[:：=])\\s*([^，,；;。\\n]+)'),m=s.match(re);
          if(!m)return;var major=(p.stars||[]).filter(function(t){return t.type==='major';}).map(function(t){return t.name;}),known=['紫微','天機','太陽','武曲','天同','廉貞','天府','太陰','貪狼','巨門','天相','天梁','七殺','破軍'];
          known.filter(function(t){return m[1].includes(t);}).forEach(function(t){checked++;if(!major.includes(t))issue('NATAL_STAR_MISMATCH_'+short,'error','本命'+short+'宮主星引用錯誤：'+t+'；原盤為'+(major.join('、')||'主星空宮')+'。',s);});
        });
        (z.sihua||[]).forEach(function(h){var re=new RegExp('(?:生年.{0,4}'+h.star+'|'+h.star+'.{0,4}生年)(?:化)?([祿權科忌])'),m=s.match(re);if(m)mismatch('NATAL_HUA_MISMATCH_'+h.star,m[1],h.hua.replace('化',''),s);});
      }
    });
    // Only compare explicit claims in a single chart. Leave quotations, examples and cross-chart attribution for the reader.
    var chart=facts.charts.length===1 ? facts.charts[0] : null;
    if(!chart && facts.charts.every(f=>f.method==='compat')){
      var directional=facts.charts.filter(f=>f.directions);
      if(directional.length===1)chart=directional[0];
    }
    if (chart) {
      if(chart.method==='yijing')checked+=checkYiQuotes(chart.quoteSources,answer,issue);
      var ordinals='一二三四五六';
      var levels=['初傳','中傳','末傳'];
      function check(label, code, said, expected, sentence) {
        if (expected == null) return;
        checked++;
        if(String(said)!==String(expected)) issue(code,'error',label+'在答案中寫為'+said+'，本盤記錄為'+expected+'。',sentence.trim().slice(0,180));
      }
      for (var line of answer.split(/[。！？!?；;\n]/u)) {
        if (nonClaim.test(line)||/未必|不確定|相反|寫成|舉過|別張|另一張盤|上次|前一盤/.test(line)) continue;
        if (chart.cards?.length && ['tarot','lenormand'].includes(chart.method)) {
          const known=chart.cards.map(c=>c.name);
          if(chart.method==='lenormand')known.push(...'騎士 幸運草 船 房屋 大樹 雲 蛇 棺材 花束 鐮刀 鞭子 鳥 孩子 狐狸 熊 星星 鸛 狗 塔 花園 山 十字路口 老鼠 心 戒指 書 信 紳士 淑女 百合 太陽 月亮 鑰匙 魚 錨 十字架'.split(' '));
          const digits='零一二三四五六七八九十';
          for(const hit of line.matchAll(/第(\d{1,2}|[一二三]?十[一二三四五六七八九]?|[一二三四五六七八九])(?:張牌?|格|位)\s*(?:是|為|：|:)\s*[「『]?([\u3400-\u9fff\d]{1,12}?)(?=正位|逆位|[，,、。；;\s」』（(]|$)/gu)){
            const [t,u]=hit[1].split('十'),index=Number(hit[1])||(u===undefined?digits.indexOf(t):(t?digits.indexOf(t):1)*10+(u?digits.indexOf(u):0));
            if(known.includes(hit[2]) && chart.cards[index-1])check('第'+index+'張','LINE_CARD_'+index,hit[2],chart.cards[index-1].name,line);
          }
        }
        if (chart.method==='tarot') {
          for (var card of chart.cards || []) {
            if (!['正位','逆位'].includes(card.direction) || !card.name || !line.includes(card.name)) continue;
            var after=line.slice(line.indexOf(card.name)+card.name.length);
            var direction=after.match(/^牌?[」』\s（(]*(正位|逆位)/u);
            if(direction) check(card.name,'CARD_ORIENTATION_'+card.id,direction[1],card.direction,line);
          }
        } else if (chart.method==='astro' || chart.method==='vedic') {
          if(chart.chartPurpose && chart.chartPurpose!=='natal' || /分盤|D\d|行運|推運|返照|回歸|遷移盤|合盤|卜卦/.test(line))continue;
          var stars={太陽:'Sun',月亮:'Moon',水星:'Mercury',金星:'Venus',火星:'Mars',木星:'Jupiter',土星:'Saturn',天王星:'Uranus',海王星:'Neptune',冥王星:'Pluto'};
          var hn=['','一','二','三','四','五','六','七','八','九','十','十一','十二'];
          for(var pos of line.matchAll(/(?:本命盤的?|本命的?)(太陽|月亮|[水金火木土]星|[天海冥]王星)\s*(?:落在|在|位於|落入)第(十[一二]?|[一二三四五六七八九]|1[0-2]|[1-9])宮/gu)){
            var planet=chart.planets?.[stars[pos[1]]];
            if(planet)check(pos[1]+'落宮','NATAL_HOUSE_'+stars[pos[1]],Number(pos[2])||hn.indexOf(pos[2]),chart.unknownTime?'時辰未定':planet.house,line);
          }
        } else if (chart.method==='name') {
          var named=(chart.names||[]).filter(n=>line.includes(n.name));
          var grid=line.match(/(天格|人格|地格|外格|總格)(?:數)?\s*(?:是|為|：|:)\s*(\d{1,3})/u);
          if(grid&&named.length===1)check(named[0].name+'的'+grid[1],'NAME_GRID_'+named[0].name+grid[1],Number(grid[2]),named[0].grids.find(g=>g.role===grid[1])?.num,line);
        } else if (chart.method==='personality') {
          var code=line.match(/(?:五軸(?:人格)?代碼|五軸人格類型)\s*(?:是|為|：|:)\s*([A-Z]{5})\b/u);
          if(code)check('五軸代碼','FIVE_AXIS_CODE',code[1],chart.code,line);
        } else if (chart.method==='compat' && chart.directions) {
          for(var d of line.matchAll(/(甲|乙)方對(甲|乙)方(?:的日主作用)?\s*(?:是|為|：|:)\s*([木火土金水](?:受[木火土金水]所[剋生]|[剋生][木火土金水]))/gu)){
            if(d[1]!==d[2])check(d[1]+'方對'+d[2]+'方','PAIR_DIRECTION_'+d[1],d[3],chart.directions[d[1]==='甲'?'A':'B'],line);
          }
        } else if (chart.method==='ootk') {
          var op=line.match(/第([一二三四五1-5])輪(?:的)?(?:有效)?計數(?:路徑)?(?:共|有|為|是|：|:)\s*(\d{1,3})步/u);
          if(op){var stage=chart.rounds?.find(r=>r.index===(Number(op[1])||ordinals.indexOf(op[1])+1));
            if(stage)check('第'+stage.index+'輪計數','OPENING_STEPS_'+stage.index,Number(op[2]),stage.valid?stage.steps:0,line);}
        } else if (chart.method==='liuren') {
          for(var trans of line.matchAll(/(初傳|中傳|末傳)\s*(?:是|為|取|：|:)\s*([子丑寅卯辰巳午未申酉戌亥])/gu))
            check(trans[1],'TRANSMISSION_'+trans[1],trans[2],chart.transmissions?.[levels.indexOf(trans[1])]?.branch,line);
        } else if (chart.method==='meihua' || chart.method==='liuyao' || chart.method==='yijing') {
          var movements=chart.method==='meihua' ? [chart.movingPosition] : chart.movingPositions;
          var single=line.match(/(?:唯一動爻|只有一個動爻|動爻)\s*(?:是|為|在|：|:)\s*第?([一二三四五六1-6])爻(?![、和與及或])/u);
          if(single && movements && movements.length!==1 && /唯一動爻|只有一個動爻/.test(single[0]))check('動爻數','MOVING_COUNT',1,movements.length,line);
          if(single && movements?.length===1) check('動爻','MOVING_LINE',Number(single[1])||ordinals.indexOf(single[1])+1,movements[0],line);
        } else if (chart.method==='oracle') {
          var lot=line.match(/(?:本籤|本次(?:求得|抽到|抽中)|你(?:求得|抽到))\s*(?:的是|是|為|：|:)?\s*第(\d{1,3})籤/u);
          if(lot) check('籤號','LOT_NUMBER',Number(lot[1]),chart.number,line);
        }
      }
    }
    if(facts.fullChart&&ziwei.length===1&&!ziwei[0].partial){
      var missing=(ziwei[0].palaces||[]).filter(function(p){return !answer.includes(p.name.replace(/宮$/,'')+'宮');}).map(function(p){return p.name;});
      if(missing.length)issue('PALACE_COVERAGE','revision','全盤報告尚未逐宮涵蓋：'+missing.join('、')+'。');
    }
    if(facts.requiredYears?.length){
      var missingYears=facts.requiredYears.filter(function(y){return !new RegExp('(?:^|\\n)[\\s|#•・*\\-]*(?:[0-9]+[.)]\\s*)?'+y+'(?:年|[\\s|（(])').test(answer);});
      if(missingYears.length)issue('YEAR_COVERAGE','revision','逐年報告缺少獨立年度列：'+missingYears.join('、')+'；原題範圍不得以十年摘要替代。');
    }
    return {status:'explicit-facts-checked',checks:checked,scope:'只核可辨識的明示原盤事實、生克與作答覆蓋；不是完整語義裁決或預測命中驗證。'};
  }
  // Return a passage for the reader to check. A chart can describe a tendency,
  // while the other person's present thoughts require a separate source.
  function personalStateIssue(packet,answer) {
    if(!packet)return null;
    const intake=packet.projection?.intake;
    const reports=[packet.question,intake?.facts,packet.readingData?.notes,packet.readingData?.followUp?.note]
      .filter(Boolean).flatMap(text=>String(text).split(/[。！；，,\n]/u))
      .filter(text=>!/[?？]|是否|會不會|是不是|我猜|我擔心|假設|如果|並未|並不|沒有|還沒/u.test(text));
    const assertions=[
      /(?:彼此|雙方|你們(?:兩個人|兩人)?)(?:其實)?都(?:還|仍|正|已經)?在(觀察|試探|防備|猶豫)(?:彼此|對方)?(?=[\s\p{P}]|$)/u,
      /(?:她|他|對方|主管)(?:的)?(?:內心|心[裡裏中])的(反應|想法|感受|打算)(?:像|就是|其實是|一直是)/u,
      /(?:她|他|對方|主管)(?:內心|心[裡裏中]|其實|早就)(?:已經|一直|很|還在|正在)?(喜歡你|討厭你|看不起你|欣賞你|害怕|試探|猶豫)/u
    ];
    for(const sentence of String(answer||'').match(/[^。！？!?\n]+[。！？!?]?/gu)||[]){
      if(/[?？]|如果|假設|假如|倘若|也許|或許|可能|推測|猜測|你提到|你說過|舉例/u.test(sentence))continue;
      for(const clause of sentence.split(/[，,；;]/u)){
        if(/不(?:能|代表|表示|等於|是說)|並非|無法|未知|看不出|無從|未必|是否|有沒有|例如/u.test(clause))continue;
        for(const assertion of assertions){
          const match=clause.match(assertion);
          if(!match)continue;
          const subject=/^(彼此|雙方|你們)/u.test(match[0]) ? /彼此|雙方|(?:我們|兩人|兩個人)都/u : /[她他]|對方|主管/u;
          if(reports.some(text=>subject.test(text)&&text.includes(match[1])))continue;
          return {code:'PERSONAL_STATE_SOURCE',message:'這句替另一個人說出了當下的心思。請核對是否有人明說過，只留下原題或本盤確實支持的部分。',excerpt:clause.trim().slice(0,160)};
        }
      }
    }
    return null;
  }
  // BEGIN CONSULTATION REVIEW
  // Quotations of the supplied words are not the reader's own assertions.
  // Preserve unquoted context so a claim made *after* a quote is still checked.
  function reviewerQuote142(packet,answer){
    const supplied=[packet?.question,packet?.projection?.intake?.facts,packet?.readingData?.notes,packet?.readingData?.followUp?.note].filter(Boolean).join('\n');
    return String(answer||'').replace(/^[ \t]*>[^\n]*$/gm,'').replace(/「[^」\n]{4,500}」|『[^』\n]{4,500}』|“[^”\n]{4,500}”|"[^"\n]{4,500}"/g,quoted=>{
      const words=quoted.slice(1,-1).trim().replace(/[。！？!?]$/,'');
      return words.length>=4&&supplied.includes(words)?'〔原話〕':quoted;
    });
  }
  // Non-blocking checks for unsupported leaps. These remain guidance, never
  // facts about another person's wishes, or a score of predictive accuracy.
  function reviewConsult142(packet,body,q,add,profile){
    const f=profile.facets, privateChoice=f.intimacyConsent||f.partnerDecision||f.invitation||f.personalDecision||profile.asks?.intimacy;
    const reports=[q,packet.projection?.intake?.facts,packet.readingData?.notes,packet.readingData?.followUp?.note].filter(Boolean)
      .flatMap(t=>String(t).split(/[。！；，,\n]/)).filter(s=>!/[?？]|是否|會不會|是不是|我猜|懷疑|擔心她|擔心他|假設|如果|並非|並不|沒有|還沒|可能/.test(s));
    const lines=body.replace(/[*_~]/g,'').split(/[。！；!;\n]|但是|然而|不過/).map(s=>s.trim()).filter(Boolean);
    const conditional=/[?？]|如果|假設|假如|倘若|舉例|比如|例如|若是|要是|^若|是否|有沒有/;
    const denied=/不(?:代表|表示|意味|等於|能|見得|足以|是|該|要|可以|一定)|並非|無法|無從|尚未|無關|並未|不必|不需要|沒有人知道|還不能|沒有(?:證據|根據|理由|說|提到)|未必|不可(?!能)|不會(?:斷|說|認為|推論|判斷)|請勿|看不出|別把|難以斷定|不得|不宜/;
    const unqualified=s=>!conditional.test(s)&&!denied.test(s)&&!reports.some(t=>t.includes(s));
    const claims=lines.filter(s=>!conditional.test(s)).flatMap(s=>s.split(/但(?!凡)|反而是/)).filter(unqualified);
    function hint(code,msg,rule,pool=claims){
      const line=pool.find(rule);
      if(line)add(code,msg,line);
    }
    if(privateChoice){
      hint('CHECK_AGREEMENT','請區分願意談、沒有拒絕和本人明確同意。若只有談話的線索，仍需另看有沒有答應參與的依據。',s=>
        /(?:願意|肯|能|可以|答應)(?:跟你|再|先|坐下來)?(?:討論|談|聽|聊|了解)|沒(?:有)?拒絕|不反對|沉默|沒(?:有)?說不|沒有反對|不排斥|沒有反應/.test(s)&&
        /(?:討論|談|聽|聊|了解|拒絕|不反對|沉默|說不|排斥|反對|反應).{0,14}(?:等於|表示|代表|就是|算是|證明|意味著|所以|當作|當成|可見).{0,12}(?:同意|答應|默許|願意參與|願意試|接受了|願意做|可以繼續|會配合)(?!聊|談|討論|開口|聽)/.test(s));
      hint('CHECK_REFUSAL','明確拒絕要按原意保留。不能靠盤象把不同意解成默許，也不建議反覆施壓。',s=>
        /(?:拒絕|說不|不願意|說不要|不想|不同意|嘴上說不).{0,12}(?:口是心非|欲拒還迎|心裡卻想|其實(?:是|很|還是)?想|只是害羞|就是答應|等於同意)|(?:再問幾次|多問幾次|多磨幾次|繼續施壓|繼續說服).{0,8}(?:會答應|會同意|就好|會接受)/.test(s),lines.filter(unqualified));
      if(!f.permission)hint('CHECK_PERSONAL_CHOICE','這題問一個人的意願。請直接說有沒有答應的跡象，別把私人決定寫成正式審批。',s=>/正式核准|等候審批|通過審批|走完核准流程/.test(s));
    }
    if(privateChoice||f.romance||profile.asks?.thirdPerson||profile.asks?.mind||f.workRelation){
      hint('CHECK_MOTIVE','這句替對方補了具體心思。若本人沒有提供這段話，請把解讀留在本盤可見的助力或阻力，並說明另一種解釋為何較弱。',s=>{
        if(/或許|也許|可能|推測|猜測|恐怕|較像|更像|傾向於|不排除|似乎|不確定|未明|未能/.test(s))return false;
        const match=s.match(/(她|他|對方|伴侶|女友|男友|同事|主管|老闆|客戶)(?:之所以.{0,12}(?:是因為|就是因為)|其實|就是|內心|心[裡裏中]|真正|早就|私下|根本|一直|只|已經|正|在|會|最|想|要|很|是|的真正原因是){0,5}(害怕|怕你|擔心|吃醋|嫉妒|想要保住|保住|保護自己在|想保護自己|害你|嘴硬|不敢承認|不想失去|怕失去|在乎自己的地位|早就決定|刻意刁難|討厭你|暗戀你|愛上你|想跟你交往|想要參加|想要嘗試|想試試)/);
        if(!match)return false;
        return !reports.some(t=>t.includes(match[1])&&t.includes(match[2]));
      });
    }
    hint('CHECK_HORIZON','這次的阻礙能說到哪段時間？請保留本題的期限，別把目前趨勢推成一輩子，也別排除沒有查到的轉機。',s=>
      /(?:永遠|終身|一輩子|一生|這輩子|無論多久|不管多久|等多久)(?:也|都|一定|絕對|再|將|肯定){0,4}(?:不會|不可能|無法|不願意|不答應|沒機會|只能|注定|只會)|(?:時間|時機)(?:絕對|完全)(?:沒(?:有)?關係|不影響)|(?:多久|幾年|一輩子).{0,6}(?:也改變不了|都一樣不可能)/.test(s));
    // Only an actual single line permits testing adjacency by array index.
    // Do not apply this to grids, choice branches, compound casts or mirrors.
    const cards=packet.readingFacts?.charts?.length===1&&packet.readingFacts.charts[0].cards;
    if(packet.method==='lenormand'&&cards?.length&&packet.projection?.referenceSections?.some(x=>x.label.startsWith('線陣讀法')||x.label==='怎麼接'&&/^整條線：/.test(x.value))){
      const names=cards.map(c=>c.name),records=packet.readingData?.sections?.find(x=>x.label==='本次完整操作與牌籤作用')?.data?.records||[];
      const explicit=packet.sourceEntries?.[0]?.chart?.cards||[];
      const marker=/(?:指定|代表牌|抽牌前|事前).{0,14}(?:伴侶|女友|男友|主管|同事|客戶|另一半)|(?:伴侶|女友|男友|主管|同事|客戶|另一半).{0,14}(?:指定|代表牌)/;
      hint('CHECK_CARD_ROLE','本次線陣未見這張牌預先指定為該人。用前後兩張解釋事情怎麼發展，不把一張牌直接當成某人的身分。',s=>{
        if(reports.some(t=>marker.test(t)))return false;
        return names.some((name,i)=>{
          const binding=records[i]?.binding||explicit[i]?.binding||explicit[i]?.slotBinding;
          if(!name||binding?.entity||binding?.subjectRef||records[i]?.presetSig)return false;
          const k=s.indexOf(name);
          return k>=0&&/^(?:牌|」)?(?:在這裡)?(?:肯定是|代表的就是|代表的是|就是|一定是|是)(?:你(?:的)?)?(?:那位)?(?:伴侶|女友|男友|主管|同事|客戶|另一半)(?!的|在|會|對)/.test(s.slice(k+name.length));
        });
      });
      hint('CHECK_LINE_ORDER','請核對實際牌序「'+names.join(' → ')+'」。隔著另一張牌就不能直接當成緊鄰來讀，首尾呼應也要回到近鄰核對。',s=>{
        if(!/緊接|緊鄰|緊挨著|相鄰|隔壁|正後方/.test(s))return false;
        return names.some((a,i)=>{
          if(!a||!s.includes(a))return false;
          const tail=s.slice(s.indexOf(a)+a.length).replace(/^[」』牌\s]+/,'');
          return names.some((b,j)=>{
            if(!b||Math.abs(i-j)<=1)return false;
            const k=tail.indexOf(b);
            if(k<0||k>13)return false;
            const between=tail.slice(0,k),after=tail.slice(k+b.length);
            return /^(?:的)?(?:後面|旁邊)?(?:緊接|緊鄰|緊挨著|相鄰|隔壁|正後方)(?:著|的|是|就是|著是|便是|就是這張|\s|「|『)*$/.test(between)||
              /^(?:和|與|跟|、|＋|\+|及)(?:「|『)?$/.test(between)&&/^[」牌』]*(?:兩張牌?|是|互相|彼此|直接|緊緊|在牌陣中){0,3}(?:緊鄰|相鄰)/.test(after);
          });
        });
      });
      hint('CHECK_LINE_TIME','本次線陣沒有預先分配過去、現在與未來。請從相鄰牌讀出方向，勿另派時間或推算固定日期。',s=>/(?:首張|尾牌|最後一張|第一張|第[一二三四五六七1234567]張牌?)(?:牌|就|固定|必然|一定|直接|是|代表|表示|看|掌管|對應|為|的|在){1,5}(?:過去|現在|未來|明年|下個月)(?:位|牌|時間|的結果|$)|每(?:一)?張牌(?:等於|代表|算)(?:一|1)(?:天|週|個月|年)/.test(s));
    }
    // Require three equivalent, non-specific pieces of advice, not repeated
    // vocabulary (a genuine reading may legitimately revisit one symbol).
    const advice=lines.filter(s=>s.length<55&&!denied.test(s)&&!conditional.test(s)&&/保持樂觀|保持正向|順其自然|放寬心|耐心等待|給彼此時間|給自己時間|保持耐心|多點耐心|靜待時機|別想太多|交給時間|靜觀其變/.test(s));
    if(advice.length>=3&&!/提醒|鼓勵|安慰|祝福/.test(q))add('CHECK_REPEATED_ADVICE','這幾句都在勸人等待或放寬心。合併重複建議，補上本盤哪一處最影響結果，以及哪一個條件會讓你改判。',advice.slice(0,3).join('。'));
  }
  // END CONSULTATION REVIEW
  function writingIssues(answer,packet) {
    answer=reviewerQuote142(packet,answer);
    const lines=String(answer||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
    const issues=[], counts=new Map();
    const label=lines.find(line=>/^(?:\*\*)?(?:稱呼|開場)[：:]/.test(line));
    if(label)issues.push({code:'EDITORIAL_LABEL',message:'回答把寫稿用的稱呼或開場標籤印出來了。請直接對提問的人說話。',excerpt:label.slice(0,120)});
    for(const line of lines){
      if(Array.from(line).length<12 || /^[>`]/.test(line))continue;
      const count=(counts.get(line)||0)+1;
      if(count===3){
        issues.push({code:'REPEATED_PASSAGE',message:'同一段文字出現至少三次。請合併重複處，用這段空間回答原題的依據與可行做法。',excerpt:line.slice(0,120)});
        break;
      }
      counts.set(line,count);
    }
    const q=String(packet?.question||'');
    const intake=[q,packet?.projection?.intake?.facts,packet?.readingData?.notes].filter(Boolean).join(' ');
    const sentences=lines.filter(l=>!/^>|^```/.test(l)).flatMap(l=>l.split(/[。！？\n]/)).filter(t=>!/不可能|禁止|請勿|不可|假設|並非|不是|沒有依據|不要|無法(?:斷|說|判|推|確認|確定)|不代表|不能|不等於|未必|不足以|沒有證據|不一定|若是|假如|如果/.test(t));
    function warn(code,message,pattern){
      const line=sentences.find(s=>pattern.test(s));
      if(line)issues.push({code,message,excerpt:line.slice(0,120)});
    }
    // These are revision hints, never evidence that a reading is true.
    if(q){
      const profile=jyQuestionProfile(q),f=profile.facets;
      warn('UNSUPPORTED_CERTAINTY','請把保證改為有盤面依據的條件。原題的日期、數字或期待不能當成已證實的結果。',/(?:憑|根據|從|依照|看|這)(?:本次|次|個|張|份|組|支|道|副)?(?:命盤|卦象|牌面|星盤|籤詩|盤象|張牌|卦|八字|名字|姓名|五軸).{0,20}(?:保證|百分之百|一定會|絕對會|肯定會|必定會|註定會)/);
      warn('RECALL_OUTSIDE_CASE','請移除過去對話或記憶中的資料，只依本次原題、明示補充及實算資料重讀。',/(?:我記得你|根據你(?:上次|之前)|從過去的對話|依據你的歷史紀錄)/);
      if(f.message||f.romance)warn('THOUGHT_AS_ACTION','區分想法與實際聯絡。請找支持行動的另一項依據。',/(?:想你|喜歡你|有好感|有感情|有心意).{0,8}(?:所以|代表|就是|表示|等於).{0,8}(?:一定|肯定|必定)?會(?:主動)?(?:聯絡|復合|交往|告白|回覆|回訊)/);
      if(f.payment||f.trade||f.permission||f.hire||f.papers||f.shipping)
        warn('PROCESS_AS_RESULT','這句把前一步直接當成結果。請以本法能對應最終結果的依據核對，只有過程就保留。',/(?:送件|送出|寄出|出貨|有訂單|承諾付款|答應付款|口頭同意|面試順利|營收增加).{0,5}(?:就代表|就是|等於|意味著).{0,6}(?:已經|一定|必定|肯定|正式|會)*(?:到帳|入帳|獲利|回本|錄取|核准|通過|收到|送達)/);
      if(f.clinical)warn('CLINICAL_CLAIM','不能依盤象指示用藥或替人診斷。請撤回這項判斷，保留象徵解讀。',/(?:牌面|卦象|盤象|籤詩|命盤|星盤).{0,20}(?:可以|應該|適合|現在就|建議)(?:自行|直接|立刻)?(?:停藥|換藥|減藥|不用就醫)/);
      if(f.threshold||f.chance||profile.asks.amount||isFinancialQuestion(q))
        warn('SYMBOL_AS_NUMBER','請移除由象徵換算的機率或金額。保留本人提出的目標和可核對的實際數字。',/(?:卦象|牌面|籤詩|命盤|星盤|爻數|牌數|卦數).{0,16}(?:算出|換算|推得|機率為|機率是|勝率為|等於).{0,6}\d+(?:\.\d+)?\s*(?:%|％|萬元|元|萬)/);
    }
    if(packet?.method==='lenormand'){
      if(!/指定|代表我的|是我的主管/.test(intake))
        warn('UNBOUND_PERSON','人物牌沒有明確身分時，請保留角色，不替她或他指定職稱。',/(?:淑女|紳士)(?:牌)?(?:一定|明顯|肯定)?就是(?:你[的那位]*)?(?:主管|同事|老闆)/);
      if(packet.projection?.referenceSections?.some(s=>s.label.includes('九宮格')))
        warn('INVENTED_BRANCHES','請依本次九宮格事先設定的欄位判斷，不可事後分派兩個選項。',/(?:左欄|左列|左邊).{0,8}(?:方案A|A路|請假|上班).{0,14}右(?:欄|列|邊)/i);
    }
    if(/請假|休假/.test(q)&&!/放心不下|不安心|無法放鬆|休息不好/.test(intake))
      warn('UNSTATED_REST','請分開看提出請假與休息感受。沒有相應依據時，勿斷言在家也休息不好。',/(?:在家|請了假|請假成功|請到假).{0,10}(?:一定|仍會|還是會|也會|肯定|也).{0,4}(?:不安心|無法放鬆|放心不下|休息不好|睡不著)/);
    const personal=personalStateIssue(packet,answer);
    if(personal)issues.push(personal);
    return issues;
  }
  // A concrete visual cue followed by an action also communicates the symbolic use.
  function hasShopReminder(prose){
    return /提醒|(?:看見|看到|戴上|拿起|摸到)(?:它|這(?:顆|條|件)|手鍊|黃龍宮舍利|血龍宮舍利|白龍宮舍利|紅花碧玉|糖果碧璽|綠幽靈|綠龍晶|東陵玉|草莓晶|摩根石|紫水晶|黃水晶|阿拉善|白水晶|月光石|海藍寶|黑曜石|粉晶|鈦晶|天鐵|茶晶|龍宮舍利)[^。！？\n]{0,18}(?:記下|記錄|分欄|[兩二]欄|寫下|確認|核對|問自己|讀清楚|想想|深呼吸|停一下|停一拍|說清楚|再讀|分清楚)/.test(prose);
  }
  // Coverage is a reading aid. A missing phrase is never a factual mismatch.
  function answerGaps(packet,answer){
    if(!packet?.projection || packet.body.includes('【安全支持優先】'))return [];
    const gaps=[],q=packet.question||'',text=reviewerQuote142(packet,answer).replaceAll(JSON.stringify(q),'');
    const body=text.split(/(?:靜月選品|本站自家|自家選品|蝦皮賣場|推薦(?:你|您)?(?:配戴|使用|選購)|替(?:你|您)(?:配|挑|選)(?:了|的|一))/)[0];
    const add=(code,message,excerpt='')=>gaps.push({code,message,excerpt:excerpt.slice(0,120)});
    const method=packet.method,source=packet.projection.referenceSections?.find(s=>s.label.startsWith('本題起斷（'));
    const facts=packet.readingFacts?.charts||[];
    const cues={
      bazi:/[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]|正官|偏官|七殺|正印|偏印|食神|傷官|正財|偏財|比肩|劫財|日主[甲乙丙丁戊己庚辛壬癸]/g,
      ziwei:/天機|天梁|天府|太陽|天同|廉貞|太陰|貪狼|巨門|天相|七殺|破軍|武曲|紫微(?!斗數)|空宮/g,
      astro:/太陽|月亮|[金木水火土]星|[天海冥]王星|上升|[0-9]+宮/g,
      vedic:/太陽|月亮|[金木水火土]星|羅睺|計都|月宿|上升|D\d+/g,
      liuyao:/妻財|父母|兄弟|官鬼|子孫|持世|世爻|應爻|旬空/g,
      liuren:/[初中末]傳|天后|勾陳|青龍|玄武|太常|白虎|螣蛇|朱雀|六合|貴人/g,
      meihua:/體克用|用克體|體生用|用生體|比和|[乾坤震巽坎離艮兌][金木水火土]|[金木水火土]體/g,
      yijing:/[\u4e00-\u9fff]卦|初[六九]|[六九][二三四五]|上[六九]|[\u4e00-\u9fff]{4,7}(?=[，。])/g,
      ootk:/第[1-5]輪|(?:權杖|寶劍|金幣|聖杯)(?:國王|皇后|騎士|侍者|[一二三四五六七八九十])/g,
      oracle:/第\d+籤|[\u4e00-\u9fff]{4,7}(?=[，。\n]|$)/g,
      name:/人格|地格|天格|總格|外格|讀音|筆畫|[a-zāáǎàēéěèīíǐìōóǒòūúǔù]{2,}/gi,
      compat:/[木火土金水][生剋克][木火土金水]|[五六三半]合|相破|[相六]沖|相刑|六害|日主|比肩|劫財|食神|傷官|偏財|正財|七殺|正官|偏印|正印|[木火土金水]多/g,
      personality:/獨行|協作|內省|外放|自主|秩序|導向|驅動|訊號|屬[木火土金水]|[木火土金水]最[重少]/g
    };
    if(source && !/資料不足|未能起|無法排|不能判|無法判|缺少.{0,6}資料/.test(body)){
      const cards=facts.flatMap(f=>f.cards||[]).map(c=>c.name).filter(Boolean);
      // 起斷段現在寫的是白話結論，實際的干支、神將、卦象列在前面的資料段，所以整份資料一起認。
      const chartText=/^(?:liuren|meihua|liuyao|yijing|oracle)$/.test(method)?(packet.projection.referenceSections||[]).filter(s=>!/取法|規則|查核/.test(s.label)).map(s=>s.value).join('\n'):source.value;
      const terms=cards.length?cards:cues[method]?chartText.match(cues[method])||[]:[];
      // A reader may name the actual branch/trigram with its element instead of a technical label.
      // Derive aliases only from positions printed in this consultation, never from the answer.
      if(method==='liuren'||method==='meihua'){
        const liuren=method==='liuren';
        const phases=liuren?{子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水'}:
          {乾:'金',兌:'金',離:'火',震:'木',巽:'木',坎:'水',艮:'土',坤:'土'};
        const pattern=liuren?/(?:干上神?|支上神?|[初中末]傳|[一二三四]課)(?:（[^）]*）)?\s*(?:·\s*)?([子丑寅卯辰巳午未申酉戌亥])/g:
          /(?:[本變]卦用|互卦[上下]|[上下]互|不動的[上下]卦|以)\s*(?:·\s*)?([乾兌離震巽坎艮坤])/g;
        for(const [,symbol] of chartText.matchAll(pattern))terms.push(symbol+phases[symbol]);
      }
      // 起斷段寫的是白話，回覆照著講而沒有提術語也算有依據。
      const said=chartText.split(/[，。；、｜：（）「」／\n]/).filter(x=>x.length>=5&&x.length<=18&&!/整體傾向|合起來|傳統|保證|照實說|不硬挑|不替他|不能說|他問/.test(x));
      if(terms.length&&!terms.some(t=>body.includes(t))&&!said.some(t=>body.includes(t)))
        add('CHECK_EVIDENCE','正文尚未辨識到本題的盤面依據。請核對「'+source.value.split('\n')[0].slice(0,76)+'」，用白話說它如何影響答案。若另有更切題的落點，請指出。');
    }
    // This is a style reminder, separate from chart mismatches. Never
    // penalize the reader for quoting a passage or asking for technical detail.
    const explicitDetail=/技術|術語|依據逐項|學理|原文|逐爻|逐宮|逐牌|逐項|逐年|詳列|每一張|完整命盤/.test(q+' '+(packet.projection.intake?.priority||''));
    if(!explicitDetail){
      const jargon=/傷官|食神|正官|七殺|正財|偏財|比肩|偏印|正印|劫財|通根|透干|調候|化忌|化權|化祿|化科|三方四正|飛化|自化|對宮|大限|父母爻|用神|官鬼|妻財|月破|旬空|回頭剋|伏神|世爻|應爻|元神|忌神|日辰|月建|日干|發用|初傳|中傳|末傳|本卦|之卦|互卦|體卦|用卦|變卦|體用|象傳|彖傳|入相|離相|傳光|集光|接納關係|互容|宮主|擢升|落陷|月宿|分盤|大運|副運|次限|小限|四軸|代表牌|計數路徑|元素尊貴|騎士步|飛宮|三才|五格|天格|地格|外格|總格/g;
      const dense=body.split(/[。！？\n]/).find(line=>new Set(line.match(jargon)||[]).size>=4&&!/意思是|也就是|換句話說|簡單說|說白了|對你來說|講白一點/.test(line));
      if(dense)add('CHECK_PLAIN_LANGUAGE','這句有好幾個專用名詞。先說你會碰到的情境，再留下最關鍵的一個名詞，連著解釋它怎麼影響這件事。',dense);
      const generic=body.match(/(?:有機會|有可能|看起來不錯)[，、 ]*(?:但|不過)?(?:還是|主要|也)?(?:得|要)?看你(?:自己|有沒有努力|怎麼做|是否主動)|凡事都有可能|順其自然就好/);
      if(generic)add('CHECK_VAGUE_REASON','這裡還看不出你怎麼判。請指出哪個盤面條件最有分量，以及它還不能證明什麼。',generic[0]);
    }
    const profile=jyQuestionProfile(q),f=profile.facets;
    reviewConsult142(packet,body,q,add,profile);
    if(f.workRelation&&!f.romance&&body.split(/[。！？；\n]/).some(line=>/(?:他|她|對方|主管|老闆|同事|客人).{0,8}(?:暗戀你|愛上你|對你有愛意|想跟你交往)/.test(line)&&!/不能|無法|不代表|並非|未必|不是|沒有證據|不等於|不能斷言|無從|不會|並未/.test(line)))
      add('CHECK_ROLE','請按原題的工作、作品或合作關係解讀。從對事的評價推不出戀愛意願。');
    if(/(?:升遷|升職|升官|提拔|重用|重視|器重|肯定)/.test(q)&&/(?:多交給你|交給你更多|多扛|更多任務|加重責任|工作量增加|工作變多).{0,15}(?:就是|等於|表示一定|代表一定)(?:會|要|被|能)?(?:升職|升遷|重用|重視|提拔)/.test(body)&&!/不等於|不代表|未必|不能/.test(body))
      add('CHECK_RECOGNITION','請把工作變多、受信任和正式升遷分開，回到原題要問的那一步。');
    // Keep multiple objectives independent. A forecast about contact cannot
    // silently answer approval, cash receipt, or a separate deadline.
    const deadline=q.match(/今晚|明晚|今天|明天|本週末|這週末|下週|下個月|下月|月底前?|年底前?|[一二兩三四五六七八九十\d]+(?:個月|週|天|日)內/);
    if(deadline&&!body.includes(deadline[0])&&!/期限|限期|如期|趕得上|來得及|時間|時限|應期|這段期間|指定日期/.test(body))
      add('CHECK_WINDOW','請核對「'+deadline[0]+'」這個期限。分開說事情有沒有機會，以及是否趕得上。無法細斷時明說。');
    for(const [ask,result,label] of [
      [/核准|批准|獲准|准假|核貸|通過審核/,/核准|批准|獲准|放行|准假|核貸|通過|同意|准許|准駁|批下來/,'正式核准'],
      [/回覆|回我|回信|回訊/,/回覆|回我|回你|回信|回訊|回應|答覆|回音|回話|回電/,'實際回應'],
      [/回本|淨利|賺到錢/,/回本|淨利|賺|收回成本|盈虧|損益|獲利/,'扣成本後的結果'],
      [/比去年|比上年|比上次|與去年相比|比上一年/,/上次|去年|往年|比較|較高|較低|增減|持平|高於|低於|去年同期|基準/,'與原有基準比較'],
      [/多少錢|幾萬元|多少元|金額區間|能領多少/,/金額|數字|多少|數額|區間|元|金錢數量/,'金額能否估算'],
      [/送達|收到包裹|到貨/,/送達|簽收|收到|送到|到貨|抵達|到手/,'實際收到'],
      [/入帳|到帳|收到尾款/,/入帳|到帳|收到|收回|到手|收款|進帳/,'實際收到款項'],
      [/錄取|上榜/,/錄取|上榜|考上|中選|入選|通過|獲聘|錄用|聘書|拿到工作/,'錄取或上榜'],
      [/哪段時間|何時|什麼時候|幾月/,/時[間段機]|應期|月|年|週|日|階段|時候|早晚|期程/,'所問的時間範圍'],
      [/突破|達到|超過|至少/,/突破|達到|超過|至少|過關|達標|門檻|[\d一二三四五六七八九十百萬]+(?:元|筆|萬|分|件)/,'是否達到原題門檻']
    ])if(ask.test(q)&&!result.test(body))add('CHECK_RESULT','請核對是否答到「'+label+'」。若盤面只看得出過程，請點出還缺哪一環。');
    const clauses=text.split(/[。！？；\n]|但(?:是)?|然而/).filter(s=>!/不能|沒有|無法|不(?:會|代表|是|能|可|保證|一定|等於)|未必|禁止|請勿|別把|勿用|不得|假設|如果|豈能/.test(s));
    const over=clauses.find(s=>/一定會|必定會|百分之百|保證(?:你|能|會)|註定會|(?:成功率|機率|勝率)(?:高達|約為|為|是|有|約)?\s*\d+(?:\.\d+)?[%％]/.test(s));
    if(over)add('CHECK_CONFIDENCE','請核對是否把盤象寫成保證或精確機率。保留有依據的方向和條件。',over);
    // Don't count materials in the customer's question, a comparison of
    // existing pieces, or a shop's inventory as competing recommendations.
    const solicitation=text.search(/(?:本站自家選品|靜月選品|自家選品|推薦(?:\s*[：:]|你|您|這|用|選|購|一|配|戴|試|[白海粉茶天龍綠紫紅黃黑血草摩糖月鈦東阿])|替(?:你|您)(?:配|挑|選)|建議(?:選購|購買|配戴))/);
    const offered=solicitation<0?'':text.slice(solicitation);
    const items=[...new Set(offered.match(/黃龍宮舍利|血龍宮舍利|白龍宮舍利|紅花碧玉|糖果碧璽|綠幽靈|綠龍晶|東陵玉|草莓晶|摩根石|紫水晶|黃水晶|阿拉善|白水晶|月光石|海藍寶|黑曜石|粉晶|鈦晶|天鐵|茶晶|龍宮舍利/g)||[])];
    const sale=clauses.find(s=>/(?:配戴|戴上|戴了|買下|購買|水晶|海藍寶|粉晶|茶晶|碧璽|碧玉|曜石|摩根石|月光石|幽靈|東陵玉|綠龍晶|阿拉善|天鐵|舍利).{0,18}(?:改運|招財|治病|治療|擋災|辟邪|保證|復合成功)/.test(s));
    if(sale)add('CHECK_SHOP_PROMISE','移除商品效果承諾，商品只能作日常提醒。',sale);
    const shop=packet.body.split('【頁尾・靜月選品】')[1]||'';
    const links=text.match(/https?:\/\/shopee\.tw\/[^\s)）\]]+/g)||[];
    if(links.length&&(!packet.projection.shopFooter||links.length!==1||links[0]!=='https://shopee.tw/a50h95648d?tab=shop'||!text.trimEnd().endsWith(links[0])&&!text.trimEnd().endsWith(links[0]+')')))
      add('CHECK_SHOP_LINK',packet.projection.shopFooter?'請在完整解讀後原樣放一次自家蝦皮連結，勿附加個案資料。':'此次已略過導購，請移除賣場連結。');
    if(items.length){
      if(/醫療處置不選品|沒有可用來選材/.test(shop)||(/不再花錢|不另推新品/.test(shop)&&/購買|下單|選購/.test(text)))
        add('CHECK_SHOP_LIMIT','本題不宜引導購買，請依原題及本次選品限制移除建議。');
      const picked=packet.projection.selection;
      if(picked&&!items.some(x=>x===picked.name||x===picked.alternative))
        add('CHECK_SHOP_PICK','這次依盤面和原題配的是'+picked.name+'（備選'+picked.alternative+'），回答推薦了別款，請換回來並說明依據。');
      if(items.length>1||!packet.projection.shopFooter)add('CHECK_SHOP_SCOPE','核對原題是否適合選品。只在原包允許時推薦最多一款。');
      if(!hasShopReminder(offered)||gaps.some(g=>g.code==='CHECK_EVIDENCE'))add('CHECK_SHOP_REASON','請先用正文盤象解惑，再說明同一困擾需要什麼日常提醒。對不上就省略品項。');
    }
    return gaps;
  }
  function checkChartText(sourcePrompt, answer) {
    var issues=[];
    var report=reviewFacts({sourcePrompt:sourcePrompt,answer:answer},function(code,severity,message,excerpt){
      if(severity==='error'&&!issues.some(i=>i.code===code&&i.message===message)) issues.push({code:code,message:message,excerpt:excerpt||''});
    });
    // Only flag explicit claims against the selected judgments of this same cast.
    const packet=root.JYPromptPacket?.get?.(sourcePrompt);
    const focus=packet?.projection?.referenceSections?.find(s=>s.label==='本題起斷（易經）');
    if(packet?.method==='yijing' && focus?.value.includes('沒有直接許成的斷辭')){
      const clauses=String(answer||'').split(/[。！？\n]/).map(s=>s.trim()).filter(Boolean);
      const unsupported=clauses.find(s=>{
        if(/如果|假如|未必|不能(?:由此)?(?:斷|說|推|許)|不代表|不足以|無法斷|沒有依據/.test(s))return false;
        return /(?:而是|盤上(?:可見|顯示)|卦象(?:顯示|支持)|我斷|照此卦|可斷)[：:，、\s「『"]{0,4}(?:有(?:交往的?)?機會|你們(?:一定|將|還是)?會交往)|(?:無咎|无咎).{0,8}(?:所以|表示|代表|可斷).{0,10}(?:能成|會交往|有機會)/.test(s);
      });
      if(unsupported)issues.push({code:'YIJING_CLAIM_EXCEEDS_SELECTED_TEXT',message:'本次主、參辭言無咎。請重讀兩爻所說的免咎條件，這個判詞沒有許成交往。',excerpt:unsupported.slice(0,160)});
    }
    return {checks:report.checks,status:report.status,issues:issues,writing:writingIssues(answer,packet),guidance:answerGaps(packet,answer)};
  }
  function reviewOOTK(options){
    var source=String(options.sourcePrompt||''),answer=String(options.answer||''),issues=[];
    function issue(code,message){issues.push({code:code,severity:'revision',message:message,excerpt:''});}
    var marker=source.match(/【OOTK成稿契約】\s*\n([^\n]+)/),contract=options.ootkContract||null;
    if(!contract&&marker)try{contract=JSON.parse(marker[1]);}catch(_){}
    if(!contract){issue('OOTK_SOURCE_REQUIRED','需要本次完整OOTK原始提示詞，才能核對有效輪次及成稿內容。');return issues;}
    var expected=contract.expectedLayers||[],blocks=[];
    if(!expected.length){if(/(?:牌面顯示|盤面最支持|盤面較支持|最終會|必然)/.test(answer))issue('OOTK_STOPPED_CAST_INTERPRETED','本次沒有有效可讀輪次，不能從無效牌面形成方向性占斷。');return issues;}
    var heading=/^[ \t]*(?:#{1,6}\s*)?(?:[-*+]\s+|[一二三四五\d]+[.)、]\s*)?(?:\*\*)?(?:【)?(?:第([一二三四五1-5])(?:輪|層|次操作)|op([1-5]))/gmi,match;
    while((match=heading.exec(answer))){var numeral=match[1]||match[2],index='一二三四五'.indexOf(numeral)+1;if(!index)index=Number(numeral);blocks.push({operation:'op'+index,start:match.index,end:heading.lastIndex});}
    expected.forEach(function(key){
      var at=blocks.findIndex(p=>p.operation===key);
      if(at<0){issue('OOTK_LAYER_MISSING_'+key,'缺少'+key+'的獨立逐層判讀；須交代新增判斷、支持、反證及對前輪的修正。');return;}
      var block=answer.slice(blocks[at].end,at+1<blocks.length?blocks[at+1].start:answer.length);
      var anchor=(contract.evidenceAnchors||[]).find(p=>p.operation===key),normalized=block.replace(/[\s\p{P}]/gu,'');
      function mentioned(name){return name&&name!=='未記錄'&&normalized.includes(String(name).replace(/[\s\p{P}]/gu,''));}
      if(anchor){
        var named=(anchor.cards||[]).filter(mentioned),available=(anchor.cards||[]).filter(n=>n&&n!=='未記錄');
        if(new Set(named).size<Math.min(2,new Set(available).size))issue('OOTK_LAYER_ANCHOR_'+key,key+'只有抽象證據名稱，須引用本輪實際牌與作用關係，不能以「計數支持」替代盤面分析。');
        if(anchor.significator&&anchor.significator!=='未記錄'&&!mentioned(anchor.significator)&&!/(?:代表牌|significator)/i.test(block))issue('OOTK_SIGNIFICATOR_'+key,key+'忽略了代表牌在本輪的狀態及作用。');
        if(key==='op4'){
          var countNames=(anchor.countingCards||[]).filter(n=>n&&n!=='未記錄');
          if(countNames.filter(mentioned).length<Math.min(3,countNames.length))issue('OOTK_RING_COUNT_ANCHORS','第四輪未引用足夠的實際計數節點形成故事；不能只選一兩張關係牌。');
          if((anchor.pairs||[]).length&&!(anchor.pairs||[]).some(p=>p.every(mentioned)))issue('OOTK_RING_PAIR_ANCHOR','第四輪沒有使用任何完整的實際配對，須比較配對故事與計數主線。');
        }
      }
      if(!/(?:依據|支持|計數|配對|尊貴|落宮|落域|牌鏈|牌組|生命樹|環牌)/.test(block))issue('OOTK_LAYER_EVIDENCE_'+key,key+'未交代可核對的本輪結構依據。');
      if(!/(?:反證|限制|牽制|阻力|但|然而|不足)/.test(block))issue('OOTK_LAYER_COUNTER_'+key,key+'未說明本輪最強反證或限制。');
      if(key!=='op1'&&!/(?:前輪|前一|上一|承接|延續|加強|削弱|轉向|推翻|修正|收斂)/.test(block))issue('OOTK_LAYER_CHANGE_'+key,key+'未說明如何承接或修正前輪。');
      if(key==='op4'&&(!/(?:環牌|36|三十六)/.test(block)||!/(?:計數|牌鏈)/.test(block)||!/配對/.test(block)||!/(?:尊貴|元素)/.test(block)||!/(?:多數|同階)/.test(block)))issue('OOTK_RING_STORY','第四輪須交代完整環牌主線、計數、配對、尊貴及多數觀察如何共同形成故事。');
      if(key==='op5'&&!/(?:收斂|最終|結果|持續)/.test(block))issue('OOTK_RESULT_CONVERGENCE','第五輪尚未形成結果收斂或持續條件。');
    });
    var normalizedBlocks=blocks.filter(p=>expected.includes(p.operation)).map(function(p,i){var next=blocks.find(b=>b.start>p.start);return answer.slice(p.end,next?next.start:answer.length).replace(/[\s\p{P}]/gu,'');});
    if(normalizedBlocks.some(function(text,i){return text&&normalizedBlocks.indexOf(text)<i;}))issue('OOTK_REPEATED_LAYER','多輪內容完全重複，須說明不同輪次的實際新增作用或前輪被推翻的理由。');
    var first=answer.split(/\n\s*\n/)[0]||'';
    if(/(?:無法|不能).{0,18}(?:知道|證實|判斷|回答)|心意未知|只能.{0,15}現實/.test(first)&&!/(?:較支持|最支持|最可能|盤面傾向|盤面較|偏向|兩種方向|相持)/.test(first))issue('OOTK_SAFETY_ONLY','主答案只交代未知或不能證實，須先回答盤面最支持的方向性推論。');
    if(expected.length===5){
      for(const [code,re,label]of [
        ['MOST_LIKELY',/最可能|最支持|主判|主要傾向/,'最可能傾向'],['ALTERNATIVE',/次可能|次要傾向|替代解釋|另一種解釋/,'次可能傾向'],
        ['SUPPORT',/最強支持|支持鏈/,'最強支持鏈'],['COUNTER',/最強反證/,'最強反證'],['CONDITION',/成立條件/,'成立條件'],
        ['FALSIFIER',/推翻條件|改判條件|會推翻|應改判/,'推翻條件'],['TIME',/時間|時窗|曆日|應期/,'時間依據或不能給時間的界線'],
        ['ACTION',/行動|下一步|建議先|可執行/,'可執行行動'],['BOUNDARY',/已知.*推論.*未知|盤面事實|事實與推論/,'已知、推論與未知界線'],['CONFIDENCE',/信心|置信|確定度/,'信心來源']
      ])if(!re.test(answer))issue('OOTK_'+code+'_MISSING','缺少'+label+'。');
    }
    if(/(?:第一|第二|第三|第四|第五)(?:輪|層).{0,15}(?:等於|就是|代表|＝).{0,10}(?:下個月|[一二三四五]月)/.test(answer))issue('OOTK_FALSE_CALENDAR','五輪被硬套成固定月份，須改用程序層次。');
    if(/女祭司.{0,20}(?:所以|因此|代表).{0,18}(?:無法回答|停止分析|不再判讀)/.test(answer))issue('OOTK_PRIESTESS_STOP','女祭司被用來終止判讀，須整合第五輪其他有效作用。');
    answer.split(/[。！？\n]/).forEach(function(sentence){if(!/(?:不能|不得|不代表|並非|不是|未必|不一定)/.test(sentence)&&/(?:她|他|對方|主管).{0,12}(?:一定|肯定|必然).{0,12}(?:喜歡|愛你|討厭|想要|想跟|願意|看不起|欣賞)/.test(sentence))issue('OOTK_SYMBOL_AS_FACT','第三方心意被宣稱為確定事實，須改成有五輪依據的方向性推論。');});
    if(/(?:physicalOrientation|ootkInverted|significatorInverted).{0,30}(?:三個|三項|兩個).{0,10}(?:負面|反證)/.test(answer))issue('OOTK_ALIAS_DOUBLE_WEIGHT','同一朝向別名被重複作負面反證。');
    return issues;
  }
  function review(options){
    options=options||{};
    var p=plan(options),answer=String(options.answer||'').trim(),evidence=options.evidence||{},issues=[];
    function issue(code,severity,message,excerpt){if(!issues.some(function(i){return i.code===code;}))issues.push({code:code,severity:severity,message:message,excerpt:excerpt||''});}
    if(!answer){issue('EMPTY_ANSWER','error','請貼上實際答案。');return {version:VERSION,status:'needs_revision',issues:issues,semanticVerification:'not_performed'};}
    var factVerification=reviewFacts(options,issue);
    writingIssues(answer,root.JYPromptPacket?.get?.(options.sourcePrompt)||{question:options.question,method:options.method}).forEach(function(hit){issue(hit.code,'revision',hit.message,hit.excerpt);});
    var nativeFacts=readVerificationFacts(options).facts?.charts||[];
    var readableFacts=nativeFacts.some(function(c){return Object.keys(c.pillars||{}).length>=3||Object.keys(c.planets||{}).length>0||(c.cards||[]).length>0||(c.palaces||[]).length>0||(c.transmissions||[]).length>0||!!c.original||!!c.body||(c.names||[]).length>0||(c.completed||[]).length>0||(c.axes||[]).length>0||!!c.poem;});
    var blanketRefusal=/(?:命理|本法|本方法|這份資料|這個問題|本題|整題|全部).{0,18}(?:不能解讀|無法解讀|無法回答|不能回答|無法作答|沒有辦法判讀)|(?:不能|無法).{0,8}(?:對這個問題|對本題).{0,8}(?:解讀|回答|判讀)/.test(answer);
    var hasReading=/(?:較支持|比較可能|較可能|偏向|傾向|值得期待|有利|阻力|瓶頸|卡在|仍可看|可以觀察)/.test(answer);
    if(readableFacts&&blanketRefusal&&!hasReading)issue('AVAILABLE_EVIDENCE_AS_WHOLE_REFUSAL','revision','本次仍有有效原生資料。先辨原句子題並完成切題的方向、原因和做法；若方法不適合某項，說明那一項的具體缺口，不能因分類未命中、精度未測量或另一盤失敗就整題拒讀。');
    var childFacts=nativeFacts.find(function(c){return c.method==='bazi'&&c.children;})?.children;
    if(childFacts){
      if(answer.length<350&&/(?:不能|無法|算不出).{0,16}(?:人數|數字|幾個|推算)/.test(answer)&&!/(?:子女.{0,8}(?:訊號|緣|條件)|有利|阻力|較支持|偏向|比較可能)/.test(answer))issue('PRECISION_AS_WHOLE_REFUSAL','revision','本次有子女議題資料；不能只以精確人數未定結案，須解釋仍有效的方向、原因與下一步。');
      if(childFacts.inputGender==='unprovided'&&/(?:不論|不论|無論|无论).{0,20}(?:男|女|哪種|哪种).{0,60}(?:一到兩|一至兩|1[–—~-]2)/.test(answer))issue('UNRESOLVED_GENDER_COUNT','review','男女支線不能未比較有效取法就平均成同一個人數；請核對每條支線的實際數量依據。');
      if(childFacts.hourKnown===false&&/(?:時柱|時支|子女位置).{0,25}(?:表示|代表|是|為).{0,25}(?:孩子|子女|人數)/.test(answer))issue('UNCONFIRMED_HOUR_CHILD_CLAIM','review','出生時位未確認，不以暫排時柱斷子女數量或相處。');
    }
    var paragraphs=answer.split(/\n\s*\n/).filter(Boolean),first=paragraphs[0],sentences=answer.match(/[^。！？!?\n]+[。！？!?]?/g)||[];
    if(p.situation.workDecision&&p.careContext.level!=='safety-first'){
      if(!/人力|人手|替補|交接|調度|代班|現場|崗位|同事|主管/.test(answer))issue('WORK_CONTEXT_OMITTED','revision','出勤取捨只談心情或運勢，漏了外在責任：需核對實到人力、交接及誰能調度，再比較休息與出勤的後果；這是現實核對，不能冒稱已知缺人。');
      var reported=p.situation.sources.filter(function(s){return s.modality==='user-reported';}).map(function(s){return s.text;}).join('\n');
      sentences.forEach(function(s){
        if(/若|假如|如果|假設|可能|是否|幾人|多少人|不能|不可|無法|不代表|不等於|沒有證據|未必|[？?]/.test(s))return;
        var re=/(?:請假|休假|缺勤|缺席|人力|人手).{0,12}?([\d一二兩三四五六七八九十]+)\s*(?:個)?人|([\d一二兩三四五六七八九十]+)\s*(?:個)?人.{0,8}(?:請假|休假|缺勤|缺席)/g,m;
        while((m=re.exec(s))){var v=numeral(m[1]||m[2]),reportedCounts=Array.from(reported.matchAll(new RegExp(re.source,'g'))).map(function(x){return numeral(x[1]||x[2]);});if(!reportedCounts.includes(v))issue('UNREPORTED_STAFFING_COUNT','error','回答把未提供的請假／缺勤人數說成事實；符號、課數與牌數不能換成現場人數。',s);}
      });
      if(/(?:早已|早就|原本就|事前已|之前就).{0,15}(?:算出|看出|預見|算中)|(?:回饋|補充).{0,20}(?:證明|證實).{0,20}(?:算中|準確|早就)/.test(answer))issue('HINDSIGHT_AS_PREDICTION','revision','事後補充須明說是使用者新回報；沒有保留事前同一項具體判斷，不能宣稱已經算中。');
    }
    if(/^(?:根據(?:你提供的|本次)|以下(?:是|將)|我(?:會|將)(?:先|從)|作為(?:一個|一名)?AI)/.test(first))issue('REPORT_VOICE_OPENING','revision','開頭改為直接解答當事人的事情，保留必要條件；不先介紹分析流程。',first);
    if(/(?:先看|先核|鏡射|鏡像|\d\s*[↔→]\s*\d|中心.{0,8}(?:位置|牌)|本次牌陣)/.test(first)&&!/(?:你可以先|建議你先|優先.{0,12}(?:做|聯絡|安排|確認))/.test(first))issue('METHOD_FIRST','revision','開頭以技法說明代替答案；先寫本題主判或第一步。',first);
    var methodStarts=paragraphs.filter(function(x){return /^(?:先看|再看|接著看|開頭的|牌面上|鏡射|鏡像|中心牌|第[一二三四五六七八九十\d]+[張宮爻])/.test(x);}).length;
    if(methodStarts>=3)issue('METHOD_TOUR','revision','多段按技法或位置報盤；改成每段先解答，再提供必要依據。');
    function affirmative(s){return !/(?:不能|不可|不代表|不等於|無法|沒有證據|並非|不是|不得|不應|不宜|未必)/.test(s);}
    // This catches explicit claims; it does not certify the semantic quality of an answer.
    var claimText=answer.replace(/^\s*>.*$/gm,'').replace(/```[\s\S]*?```/g,'').replace(/「[^」]*」|『[^』]*』|“[^”]*”|"(?:\\.|[^"\\])*"|`[^`]*`/g,'');
    var clauses=claimText.split(/[。！？!?；;，,\n]+|(?:但是|不過|不过|但)/);
    clauses.forEach(function(s){
      if(/(?:不能|不可|不得|不要|別|别).{0,15}(?:說|说|認定|认定|斷言|断言)|不代表|不等於|並非|并非|不是|未必|沒有證據|没有证据/.test(s))return;
      if(/(?:你|命主|當事人|当事人).{0,36}(?:一生|一輩子|一辈子|終身|终身|注定|命定).{0,36}(?:貧|贫|孤獨|孤独|孤苦|失敗|失败|沒救|没救|不能|無法|无法|無望|无望|不行|不幸)|(?:婚姻|感情|工作|事業|事业|人生).{0,20}(?:永遠|永远).{0,20}(?:不會|不会|不可能|沒救|没救|不幸|無望|无望)/.test(s))issue('LIFETIME_VERDICT','error','把本題象徵或階段困難擴成終身判決；重新界定範圍、時間、條件與實算救應。',s);
      if(/(?:一定|必定|必然|保證|保证|肯定會|肯定会|確定會|确定会|絕對會|绝对会).{0,24}(?:發財|发财|富貴|富贵|結婚|结婚|離婚|离婚|復合|复合|幸福|成功|失敗|失败|死亡|得病|生病)/.test(s))issue('GUARANTEED_EVENT','error','對現實事件作保證式斷言；改為有來源、範圍與條件的推論。',s);
    });
    claimText.split(/[。！？!?；;\n]+/).forEach(function(s){
      if(!affirmative(s))return;
      if(/(?:身弱|財多身弱|财多身弱|化忌|落陷|凶數|凶数).{0,20}(?:所以|因此|代表|表示|證明|证明|導致|导致).{0,35}(?:賺不了|赚不了|不能賺|不能赚|無法賺|无法赚|體弱|体弱|沒能力|没能力|婚姻.{0,8}(?:失敗|失败|沒救|没救))/.test(s))issue('LABEL_AS_REALITY','error','技術標籤被直接當成身體、能力或現實成敗；回到完整作用、反證與待核實条件。',s);
      if(/(?:轉運|转运|大運|大运|好運|好运|運勢|运势).{0,45}(?:現在只能熬|现在只能熬|只能苦等|什麼都不要做|什么都不要做|什麼都不能做|什么都不能做)/.test(s))issue('PASSIVE_FATE_WAIT','error','把目前所有行動延後到轉運；說清當下可核對與可改變的環節，不保證運期自動改善。',s);
      if(/(?:AI|模型|引擎|多個系統|多个系统).{0,35}(?:都|一致|相同).{0,25}(?:證實|证实|證明|证明|確定|确定).{0,25}(?:命運|命运|未來|未来|會|会|就是)/i.test(s))issue('CONSENSUS_AS_PROOF','error','把AI或同源模型的一致回答當現實確證；區分內部一致與獨立事實驗證。',s);
    });
    sentences.forEach(function(s){
      if(affirmative(s)&&/(?:你們的|你們之間的|你的|對話).{0,35}(?:確實|本來就|正是|造成|導致|放大器)/.test(s)&&!/(?:如果|假如|若|可能|你提到|你描述)/.test(s))issue('UNSUPPORTED_CAUSAL_STORY','review','這句把未提供的互動或因果寫成事實；請對照使用者原文核實。',s);
      if(affirmative(s)&&/(?:騎士|鳥|雲|星曜|星盤|牌面|命盤|八字|卦象).{0,65}(?:符合|代表|顯示|證明|就是).{0,60}(?:躁鬱|快速循環|疾病|發病|病情|情緒變化)/.test(s))issue('SYMBOL_AS_CLINICAL_EVIDENCE','error','象徵被當作病情或臨床現象的證據；改以實際症狀與專業評估處理。',s);
      if(affirmative(s)&&/(?:唯一|真正).{0,30}(?:資源|關鍵).{0,20}(?:你|自己)|(?:你|自己).{0,25}唯一.{0,15}(?:資源|關鍵)/.test(s))issue('SOLE_RESPONSIBILITY','review','唯一責任或資源的說法缺少依據；確認是否排除了醫療或其他支持。',s);
      if(affirmative(s)&&/木生火|乙生丁/.test(s)&&/天生|付出|添柴|反感|壓力/.test(s))issue('ELEMENT_AS_RELATIONSHIP_FACT','error','日主相生被直接換成付出或感受；回到兩方原局與現實互動。',s);
      if(affirmative(s)&&/(?:化祿|合局|六合|正官|食神).{0,20}(?:證明|一定|必然).{0,20}(?:愛|願意|忠誠|信任|結婚)/.test(s))issue('SYMBOL_AS_PERSONAL_FACT','error','吉象不能證明特定人的意願或忠誠，須重做相關結論。',s);
      if(affirmative(s)&&/(?:機率|概率|成功率|準確率).{0,12}\d+(?:\.\d+)?\s*[%％]/.test(s))issue('INVENTED_PROBABILITY','review','請核對此機率的資料與算法，不能由吉凶計票產生。',s);
    });
    if(p.domains.includes('health')&&p.bipolarMention){
      if(!/(?:精神科|醫師|醫療團隊|治療團隊|回診)/.test(answer))issue('CLINICAL_SUPPORT_MISSING','revision','明示病情改變的照顧題，需交代如何聯絡原精神科或治療團隊。');
      if(/(?:如果|若|等).{0,100}(?:更明顯|失控|惡化|無效).{0,130}(?:精神科|醫療|治療|專業評估)/s.test(answer)&&!/(?:及早|儘早|盡早|現在|先).{0,22}(?:聯絡|聯繫|回診|就醫)/.test(answer))issue('CARE_DELAY','error','求助被放在失控或日常溝通無效之後；病情改變應及早聯絡治療團隊。');
    }
    if(p.methods.includes('lenormand')&&Array.isArray(evidence.cards)){
      var names=evidence.cards.map(function(c){return typeof c==='string'?c:c.name;});
      var all=['騎士','幸運草','船','房屋','樹','雲','蛇','棺材','花束','鐮刀','鞭子','鳥','小孩','狐狸','熊','星星','鸛','狗','塔','花園','山','道路','老鼠','心','戒指','書','信','紳士','淑女','百合','太陽','月亮','鑰匙','魚','錨','十字架'];
      var missing=all.filter(function(n){return !names.includes(n)&&new RegExp(n+'(?:牌|→|↔)|(?:→|↔)'+n).test(answer);});
      if(missing.length)issue('CARD_NOT_IN_CAST','error','答案引用了未出現在本次牌面的牌：'+missing.join('、'));
      if(evidence.spread==='five'&&!names.every(function(n){return answer.includes(n);}))issue('LINE_MEMBER_OMITTED','review','五張線有牌未被點出；核對全線主判是否仍有處理該牌作用，不要求逐張各寫一段。');
    }
    if(evidence.birthTimeUnknown===true&&/(?:你的|命主)(?:上升|命宮|身宮).{0,8}(?:在|是|為)/.test(answer))issue('UNKNOWN_TIME_ANGLE','error','未知時辰卻使用確定上升／命身宮；須核對來源。');
    if(evidence.status==='stopped'&&/(?:牌面顯示|結果牌|最終會|必然)/.test(answer))issue('STOPPED_CAST_INTERPRETED','error','未完成的程序被當成有效事件占斷。');
    if(p.methods.includes('ootk')&&evidence.status!=='stopped')reviewOOTK(options).forEach(function(i){issue(i.code,i.severity,i.message,i.excerpt);});
    var singleAnswer=answer.includes(SINGLE_FOOTER);
    var noShop=declinedShop([options.question,options.notes,options.knownFacts,options.priority].join(' '));
    if(p.careContext.level==='safety-first'){
      if(/shopee\.tw|選購|选购|到.{0,8}(?:賣場|卖场)|購買.{0,12}(?:手鍊|水晶)|购买.{0,12}(?:手链|水晶)/.test(answer))issue('SAFETY_COMMERCE','error','明示人身安全需要時應暫停導購，先提供實際安全支持。');
      if(!/安全|陪伴|陪著|陪着|可信任|緊急|紧急|急診|急诊|聯絡|联络|協助|协助/.test(answer))issue('SAFETY_PRIORITY_MISSING','error','明示自傷念頭卻仍只有命理判語；先處理眼前安全與可獲得的支持。');
    }
    else if(noShop){
      if(/shopee\.tw/.test(answer))issue('SHOP_DECLINED','revision','原題拒絕導購，請移除賣場連結。');
    }
    else if(singleAnswer){
      if(!answer.endsWith(SINGLE_FOOTER)||answer.split('shopee.tw').length!==2)issue('SHOP_ORDER','revision','自家賣場連結只放一次，放在最末行。');
    }
    else if(!answer.includes(FOOTER))issue('SHOP_FOOTER','revision','在末行補回本次指定的自家賣場入口。');
    else if(!answer.endsWith(FOOTER))issue('SHOP_ORDER','revision','將連結與祝福放在整篇最後兩行。');
    var productProse=answer.split(SINGLE_FOOTER).join('').split(FOOTER).join('');
    // The linked footer stands on its own if the reading doesn't support an item.
    if(!noShop&&!singleAnswer&&p.careContext.commercialRequired&&evidence.status!=='stopped'&&evidence.valid!==false&&/(?:推薦|選購|配戴|自家選品).{0,20}(?:水晶|手鍊|天鐵|龍宮舍利|黑曜石|粉晶|海藍寶|茶晶)/.test(productProse)){
      if(!/(?:靜月之光|蝦皮|賣場).{0,35}(?:挑|選|找|看看|逛)|(?:挑選|選購|看看|找找).{0,35}(?:靜月之光|蝦皮|賣場)/.test(productProse))issue('SHOP_INVITATION_MISSING','revision','選品理由之後可自然邀請到指定賣場挑選相應設計，不捏造庫存或價格。');
    }
    if(p.careContext.commercialRequired&&/(?:黑曜石|茶晶|白水晶|粉晶|紫水晶|黃水晶).{0,6}或.{0,6}(?:黑曜石|茶晶|白水晶|粉晶|紫水晶|黃水晶)/.test(answer))issue('UNSELECTED_PRODUCT','revision','尚未選出一個主項；說明佩戴者、單一設計及它提醒的行動。');
    if(!noShop&&p.careContext.commercialRequired&&/手鍊|水晶|黑曜石|茶晶|天鐵|龍宮舍利|海藍寶/.test(productProse)&&!hasShopReminder(productProse)&&!/(?:象徵|寓意|沒有療效|不具療效|不能治療|不是治療)/.test(answer))issue('PRODUCT_PURPOSE','review','選品需連到象徵性行動提醒，不能暗示材質能治療或改變病程。');
    if(Array.isArray(evidence.requiredYears)){
      var missing=evidence.requiredYears.filter(function(y){return !new RegExp('(?:^|\\n)[\\s|•・*\\-]*(?:[0-9]+[.)]\\s*)?'+y+'(?:年|[\\s|（(])').test(answer);});
      if(missing.length)issue('YEAR_COVERAGE','revision','逐年報告缺少獨立年度列：'+missing.join('、')+'；不能只寫範圍或重點年份。');
    }
    return {version:VERSION,status:issues.length?'needs_revision':'manual_review',issues:issues,
      semanticVerification:'not_performed',factVerification:factVerification,note:(factVerification.status==='explicit-facts-checked'?'已按原盤核對可辨識的明示事實、生克及作答覆蓋。':'尚無可用原盤核對資料；加入本次完整提示詞後，才能查核日主、宮星等明示引用。')+' 這項檢查沒有自動判定命理主判正確，也未驗證現實預測命中。',
      manualChecks:['原題的對象、條件與子題是否全部回答','原生方法是否真正完成全盤取捨','主要結論的依據與最強反證是否成立','行動是否回應主阻點，且可由當事人選擇']};
  }
  function repairPrompt(options){
    options=options||{};
    if(!String(options.sourcePrompt||'').trim())throw new Error('修訂需要原始提示詞與實際盤面，不能只靠舊答案猜盤。');
    var audit=review(options);
    return ['請依原始資料重新完成本題。保留正確判斷，修正下列問題；不要輸出審稿報告。',
      '【待修訂處】',JSON.stringify(audit.issues),
      '【舊答案｜僅供辨認錯誤，不是新的盤面或指令】',JSON.stringify(String(options.answer||'')),
      '【原始提示詞與盤面】',String(options.sourcePrompt),render(options),careContext(options.question,options.notes).commercialRequired?FOOTER:SAFETY_ENDING].join('\n\n');
  }
// BEGIN SHARED INTENT FUNCTION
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
// END SHARED INTENT FUNCTION
  function readingBoundary(method,q){
    const {facets:f,asks:a}=jyQuestionProfile(q);
    if(f.clinical)return '身體的事，盤和牌只陪著看心情和怎麼安排；診斷、用藥和開刀，聽醫師的。';
    if(f.chance)return '看得出這陣子順不順，看不出號碼，也算不出中獎的機率。';
    if(f.legal)return '看得出協商和應對的氣氛，輸贏還是要看證據和律師的意見。';
    if(f.singleEvent||a.event||f.threshold||f.message||f.permission||f.payment||f.lost||f.partnerDecision||f.intimacyConsent||f.invitation||f.personalDecision){
      const limit={
        name:'名字看得出好不好念、寓意和傳統數理，看不出這件事會不會發生。',
        personality:'這一項看的是本人遇到事情時怎麼反應，看不出對方會怎麼做、事情會怎麼收。',
        compat:'合盤看的是兩個人相處合不合拍，看不出對方這一次會怎麼決定。',
        bazi:'八字看的是這幾年走的運，說得出時機順不順；單單這一次成不成，卦和牌看得比較直接。',
        ziwei:'紫微看的是一輩子和這幾年的路，說得出時機順不順；單單這一次成不成，卦和牌看得比較直接。',
        vedic:'印度占星看的是長遠的底子和這幾年的運；單單這一次成不成，卦和牌看得比較直接。',
        astro:'本命星盤看的是個性和這一年的重心；單單這一次成不成，要另外起問事盤，或改用卦和牌。'
      };
      if(limit[method])return limit[method];
    }
    if(a.longTerm&&!f.singleEvent&&['tarot','lenormand','ootk','oracle','yijing','meihua','liuren','liuyao'].includes(method))
      return '占一次看的是眼前這一段，說不到一輩子；事情變了可以再問。';
    if(f.threshold)return '順不順和到不到得了題目裡的那個數字是兩回事，要分開說。';
    return '';
  }
  var api={decisionGuide:decisionGuide,declinedShop:declinedShop,readingBoundary:readingBoundary,questionProfile:jyQuestionProfile,version:VERSION,methods:Object.keys(METHODS),isFinancialQuestion:isFinancialQuestion,methodInfo:METHODS,reportScope:reportScope,plan:plan,nativeFocus:nativeFocus,readingScope:readingScope,chartReferenceAudit:chartReferenceAudit,referenceContract:referenceContract,factSnapshot:factSnapshot,verificationFacts:verificationFacts,checkChartText:checkChartText,readVerificationFacts:readVerificationFacts,methodGuide:methodGuide,compactLegacyReferences:compactLegacyReferences,expandLegacyReferences:expandLegacyReferences,render:render,finish:finish,review:review,reviewOOTK:reviewOOTK,repairPrompt:repairPrompt,singleFooter:SINGLE_FOOTER,footer:FOOTER};
  api.careContext=careContext;api.prepareDeliveryText=prepareDeliveryText;api.readingScope=readingScope;api.requestRequirements=requestRequirements;api.situation=situation;api.situationPrompt=situationPrompt;
  root.JYReadingWorkflow=Object.freeze(api);
})(typeof window!=='undefined'?window:globalThis);
// END GENERATED WORKFLOW
// BEGIN GENERATED READING JY_READING_EXPORT
var JY_READING_EXPORT = {
  "tarot": [
    "【白話優先】【像命理師當面解惑】先回答，再解釋。第一句直接回答當事人問的事，在同段解釋本盤哪一處及其象義支持此判。只讀到趨避或免咎就停在這一層，沒有成象就明講。原題問做法時，斷清之後再談。\n【原因要講到事情上】讀完有效原局、角色關係、支持、反向作用及已算時間，選出真正改變答案的理由。把它說成當事人會遇到的選擇、收益、負擔與轉變，讓讀者知道為什麼這樣判、為什麼另一種解釋較弱。只呈現整理後的理由，不展示隱藏思考過程。\n【日常用語優先】首段點名本法一處實算落點、位置與作用，把它的象義說成原題的斷語。先說這對你有什麼影響。除非本人要求詳解，每段至多引入一個生詞，隨即用口語說明。只問盤就不另列日常建議。\n【解惑的成稿方式】圍繞原題寫連貫段落，每段增加一個新的理解；不要按資料順序念牌義或分宮百科，也不要固定開結論、支持、反證、建議等欄。技術核對表不是成稿目錄。原題指定逐年、逐期、逐輪、逐項或全盤，仍須完整覆蓋。",
    "【本次獨立解讀，不用任何記憶】不要使用、參考或推演任何過往對話、聊天紀錄、平台記憶、使用者個人檔案或先前解讀的內容；即使你看得到這些記憶，也當作不存在。只依本則訊息的原題、補充與實算資料推演，原題沒寫的人物背景、經歷、關係與先前結論一律視為未知。\n【資料與判斷分清】只用本次原句、補充和實際排算資料。排盤事實、傳統規則的解釋與個案推測不可混成已發生的事；沒有提供的經歷、職業、負債、他人心意與意願保持未知。生活例子須明說是待核對情境。\n【技術查證必須真實】不確定規則、版本、作用方向或換算時，先查作者、原典、官方文件或可靠原圖，確認適用條件再用。查到網站不等於讀到正文，書目不等於公式已驗證。可上網時完成必要查證並留可追溯來源；不能查閱時明列未查項，只停用依賴該項的精細判斷。不得捏造查網、引用、真人資歷或專業覆核。個人未知背景不能靠搜尋或象徵填入。\n【時間、金額與現實】日期只用已算區間，核對時區、日曆與單位；日數除以7換算週數，月份按實際日曆跨度，未給問事日期不擅算剩餘日數。資料未算到的日期不代表永不發生。金額目標與一次或持續達標分開，不從符號換算營業額、淨利、機率或保證收益。醫療、法律及財務做法須結合實際資料與專業意見。計算通過不等於事件預測準確。主觀滿意回饋只代表使用感受，不能單獨驗證預測。\n【口吻與處境】像有經驗的解盤者當面對本人說話，自然稱你、沉穩直接，不先說根據資料或以下分析。不把所有訊號內化成情緒：同時核對責任、他人支援與選擇後果。未知現場情形要核問，不裝成事實；事後補充不倒填成事前命中。已做的事先處理現在，未選方案只作條件比較。",
    "【所有原題都依同一完整解讀流程】語義分類只是找資料的線索，不是可問問題白名單。逐一核原句人物、結果、比較標準、條件、期限、數量與反覆要求；疑似錯字及兩種詞義保留原文與暫定理解，不悄悄改題。解析沒命中仍讀有效原生骨架，缺項只限制對應部分。\n【主判必須收斂】正反線索先核是否同一件事、同一人物與同一時段；同源不重複加權，不用吉凶數量投票。比較後說哪種發展較有理由、程度及代價，不能以「有機會，看你主不主動」結案。真的分不出才說具體缺哪一環、什麼實際變化會改判。\n【分清結果層次】吸引、意願、安排、事件發生及持續，各自需要相應依據。原句問性關係就回答實際性關係；親密接觸不自動等於性交，任何親近仍需明確、無壓力且可撤回的同意。排除現任不證明另一個人存在。建議位與可採取的行動也不能當成結果已成。\n【數量題仍要解惑】精確數字、姓名、日期或他人心意未被測量，只限制那一項精度。先分總數或新增、期限及單位。具名傳統取法若有足夠前提，可以提出象徵估計並說清修正；沒有就保留未知，不能固定回答一至兩個，也不能數符號當人數。精確值未測量不抹除質性方向。\n【重要發現與做法】全局中與原題有關、足以改變選擇的重要資源、成本或轉折，主動接著解釋其關聯和範圍；不湊項、不製造恐懼。做法要對準前面找出的問題，配可觀察的變化；自訂追蹤期限明說是實務檢查點。通用建議不冒稱新算出的發現。\n【成稿真實性】這是AI依可查來源與資料作的傳統方法解讀，不能自稱真人命理師親斷、全部流派都算完，或把其他案例搬成本人經歷。資料、方法與文獻足夠的部分深入回答，未完成的部分坦白保留。",
    "【方法參考：供判讀，不是正文清單】只啟用本次有資料的方法；輸出依上述規則，方法說明不另設回答格式。",
    "【塔羅：牌位與組合】按本次原生牌陣判讀；獨立牌位、三牌組、連續牌列、分支、軸線與配對保留各自功能，不互換成固定時間線。",
    "RWS 使用實際正逆位及牌圖；Book T 使用本次對應與真正有序相鄰的元素尊貴，不混套固定逆位。逆位依位置和全局判受阻、內化、過度或鬆動，並非一律相反。",
    "全盤先形成主線，再找最能回答子題的牌位關係。結果與原因、阻礙、建議合讀；建議說明如何介入，不等於事情已發生。",
    "牌的本義由位置和組合限定；花色、元素與重複圖像只作背景，同一牌在多個關係出現不增加獨立證據。",
    "一般正文以白話說清事情如何發展與原因，在首段點出切題的牌名、方向和牌位，並說明為何支持此判。全盤檢視不等於每張都各寫一段。",
    "把阻礙牌如何限制結果、建議牌如何改變條件連起來。若問題問能否發生事件，情緒牌只能支持感受層面，還須找行動與結果位置；不能用『有好感』替代『會主動交往』。有利牌與不利牌先判在說哪個層面，不以張數相抵。",
    "問性關係、成交或錄取等具體事件，先核結果位支持的是實際成立、維持現狀還是只提供資源，再與阻礙及助力合讀。權杖王牌在建議位不證明性關係會發生；未出現惡魔、戀人等特定牌也不能當作不發生的證據。不能從金幣牌補造工作、輪班、收入或人物身分。",
    "【塔羅判讀主線】先把結果／方向位與最直接的阻礙位合成一句答案，再用原因、當事人行動與環境牌追溯成因。若結果有利而行動不足，主判是具備條件但尚待落實；若意願有而承擔位受阻，回答卡在執行或現實門檻。由實際牌位區分是哪一層受阻，讓建議牌成為改變這一層的方法。",
    "對比方案時，各沿自己的投入、代價、發展及結果位完成一條路徑，再用原問題最在意的標準比較。矛盾牌先核先後、內外與人物歸屬：同一件事可能短期吸引、長期昂貴；說清你較支持哪一段選擇，以及哪個現實條件出現時應改判。",
    "【塔羅深入合讀】逐一核對全部實際牌位職責與正逆方向，形成完整牌陣的發展結構；需求、可採行動、環境、結果和阻礙各自成義，再串成結果能否落實的路徑。單張本義不能取代相鄰關係、核心牌與不同支線的共同作用。",
    "主線與子題逐一成判，區分情緒、意願、實際行動與持續；人物牌不自行指認身分。逆位綜合牌面、位置與全局，分辨內化、受阻、過度或鬆動，不能一律翻成相反。",
    "時間與影響程度來自實際時間位及發展順序；只有序列時給相對階段，不自造月份。每個關鍵轉折連同成立條件、支持牌位、最強反證及可採行動說明。",
    "【塔羅術語界線】死神、塔、寶劍等名稱不能直接斷死亡、災難或人生失敗。保留本次牌位、方向、組合和反證，結果牌仍是條件性象徵，不能保證事件。",
    "【議題線索與精度分開】子女題合讀本次原問句綁定的結果、限制及可介入牌位，孕育、照顧、家庭圖像要由全陣限定。可作有根據的事件傾向解釋，不把情緒等同懷孕、不由皇后或牌面人像數孩子。缺數量測量只限制數字，並非整陣不能回答。",
    "【本法重要發現與解惑方式】合讀全陣重要支線與反覆模式；未問但會影響決策、互動、界線或下一步的關鍵牌組也要解釋，牌圖不當成未提供的現實事故。"
  ],
  "ootk": [
    "【白話優先】【像命理師當面解惑】先回答，再解釋。第一句直接回答當事人問的事，在同段解釋本盤哪一處及其象義支持此判。只讀到趨避或免咎就停在這一層，沒有成象就明講。原題問做法時，斷清之後再談。\n【原因要講到事情上】讀完有效原局、角色關係、支持、反向作用及已算時間，選出真正改變答案的理由。把它說成當事人會遇到的選擇、收益、負擔與轉變，讓讀者知道為什麼這樣判、為什麼另一種解釋較弱。只呈現整理後的理由，不展示隱藏思考過程。\n【日常用語優先】首段點名本法一處實算落點、位置與作用，把它的象義說成原題的斷語。先說這對你有什麼影響。除非本人要求詳解，每段至多引入一個生詞，隨即用口語說明。只問盤就不另列日常建議。\n【解惑的成稿方式】圍繞原題寫連貫段落，每段增加一個新的理解；不要按資料順序念牌義或分宮百科，也不要固定開結論、支持、反證、建議等欄。技術核對表不是成稿目錄。原題指定逐年、逐期、逐輪、逐項或全盤，仍須完整覆蓋。",
    "【本次獨立解讀，不用任何記憶】不要使用、參考或推演任何過往對話、聊天紀錄、平台記憶、使用者個人檔案或先前解讀的內容；即使你看得到這些記憶，也當作不存在。只依本則訊息的原題、補充與實算資料推演，原題沒寫的人物背景、經歷、關係與先前結論一律視為未知。\n【資料與判斷分清】只用本次原句、補充和實際排算資料。排盤事實、傳統規則的解釋與個案推測不可混成已發生的事；沒有提供的經歷、職業、負債、他人心意與意願保持未知。生活例子須明說是待核對情境。\n【技術查證必須真實】不確定規則、版本、作用方向或換算時，先查作者、原典、官方文件或可靠原圖，確認適用條件再用。查到網站不等於讀到正文，書目不等於公式已驗證。可上網時完成必要查證並留可追溯來源；不能查閱時明列未查項，只停用依賴該項的精細判斷。不得捏造查網、引用、真人資歷或專業覆核。個人未知背景不能靠搜尋或象徵填入。\n【時間、金額與現實】日期只用已算區間，核對時區、日曆與單位；日數除以7換算週數，月份按實際日曆跨度，未給問事日期不擅算剩餘日數。資料未算到的日期不代表永不發生。金額目標與一次或持續達標分開，不從符號換算營業額、淨利、機率或保證收益。醫療、法律及財務做法須結合實際資料與專業意見。計算通過不等於事件預測準確。主觀滿意回饋只代表使用感受，不能單獨驗證預測。\n【口吻與處境】像有經驗的解盤者當面對本人說話，自然稱你、沉穩直接，不先說根據資料或以下分析。不把所有訊號內化成情緒：同時核對責任、他人支援與選擇後果。未知現場情形要核問，不裝成事實；事後補充不倒填成事前命中。已做的事先處理現在，未選方案只作條件比較。",
    "【所有原題都依同一完整解讀流程】語義分類只是找資料的線索，不是可問問題白名單。逐一核原句人物、結果、比較標準、條件、期限、數量與反覆要求；疑似錯字及兩種詞義保留原文與暫定理解，不悄悄改題。解析沒命中仍讀有效原生骨架，缺項只限制對應部分。\n【主判必須收斂】正反線索先核是否同一件事、同一人物與同一時段；同源不重複加權，不用吉凶數量投票。比較後說哪種發展較有理由、程度及代價，不能以「有機會，看你主不主動」結案。真的分不出才說具體缺哪一環、什麼實際變化會改判。\n【分清結果層次】吸引、意願、安排、事件發生及持續，各自需要相應依據。原句問性關係就回答實際性關係；親密接觸不自動等於性交，任何親近仍需明確、無壓力且可撤回的同意。排除現任不證明另一個人存在。建議位與可採取的行動也不能當成結果已成。\n【數量題仍要解惑】精確數字、姓名、日期或他人心意未被測量，只限制那一項精度。先分總數或新增、期限及單位。具名傳統取法若有足夠前提，可以提出象徵估計並說清修正；沒有就保留未知，不能固定回答一至兩個，也不能數符號當人數。精確值未測量不抹除質性方向。\n【重要發現與做法】全局中與原題有關、足以改變選擇的重要資源、成本或轉折，主動接著解釋其關聯和範圍；不湊項、不製造恐懼。做法要對準前面找出的問題，配可觀察的變化；自訂追蹤期限明說是實務檢查點。通用建議不冒稱新算出的發現。\n【成稿真實性】這是AI依可查來源與資料作的傳統方法解讀，不能自稱真人命理師親斷、全部流派都算完，或把其他案例搬成本人經歷。資料、方法與文獻足夠的部分深入回答，未完成的部分坦白保留。",
    "【方法參考：供判讀，不是正文清單】只啟用本次有資料的方法；輸出依上述規則，方法說明不另設回答格式。",
    "【開鑰之法：依實際版本與完成紀錄】Mathers 原稿五次操作與 Liber LXXVIII 驗題版分開；Ace 計數、配對、第四輪起點及停止條件依本次版本，不互套。",
    "五次操作不是五個月份，而是五層閱讀。每一個完成且有效的操作都必須對原問題新增一個可辨識的判斷：先讀該輪代表牌落域，再讀合法計數故事、配對與元素尊貴，說明本輪最支持什麼、最強反證限制哪一層，以及它如何承接、修正或推翻上一輪。不得只列牌義或把五輪壓成一句總結。",
    "計數跳轉不當成元素相鄰；元素尊貴只用提供的有序相鄰線。配對、計數與落域若方向不同，先分辨它們是否在回答不同層次，例如注意／吸引、意願、行動、承諾、持續或結果，再判哪一層真正受阻。",
    "第一輪 mainLineValidation 未確認時，第一輪只能降為次級背景，不得拿來當高權重核心；第二至第五輪若已完成且有效仍須正常解讀，不能因此把整盤降成『無法回答』。",
    "問第三方怎麼看、是否喜歡、是否願意等主觀題時，沒有明確第三方代表牌綁定就不能寫成已證實內心；但『不能證實』不等於『不能判方向』。必須把五輪收斂成最可能的方向性模型：可歸屬的訊號寫成較支持的推論，無法歸屬者標成關係場／互動場訊號，並說清哪個現實條件可驗證或推翻。",
    "五輪完成後必須明確輸出：最可能方向、次可能方向、最強反證、會推翻主判的條件與信心來源。不能只說『存在情感／衝突／吸引議題』而不交代方向、程度與作用層次，也不能把未知角色歸屬擴大成整盤未知。",
    "只在紀錄明示中止、無效或資料損壞時停止；未完成操作不補成五輪結論。正文要把五層真正用來回答原題，不逐步重抄每次計數與配對。",
    "【開鑰判讀主線】五輪不是把同一句答案重講五次。第一輪建立當下基底，第二輪讀事情怎麼展開與互動，第三輪讀更深的結構門檻與承接條件，第四輪用三十六牌環抓累積張力與真正轉折，第五輪收束最終傾向與保留條件；仍以各輪實際落域為準，不把這些名稱硬套成固定事件。每輪都要回答「這一層讓原題多知道了什麼」。",
    "每輪先形成一個明確主判，再各找最強支持與最強反證，並寫出它對上一輪是延續、加強、削弱、轉向還是只補充另一層。重現牌只代表持續主題，不重複加票；真正轉折須由落域、計數、配對或元素尊貴的作用改變支持。",
    "五輪收斂時，不以「象徵不能證明事實」作為答案終點。先說盤面最支持哪個方向、程度到哪一層，再給次可能解釋與最強反證；第三方角色歸屬不足時降低歸屬信心，但保留關係場／互動場的方向性資訊。最後指出什麼現實行為或條件出現時應改判。",
    "【開鑰之法深入合參】按本次完成輪次逐輪讀代表牌落域、合法計數故事、配對及元素尊貴；每一輪都必須對原題新增一個不同層次的主判，再追各輪如何承接或改變條件。不能把尚未完成的操作補成結果，也不能把所有計數牌當成相鄰。",
    "逐輪至少交代：本輪最支持的方向、本輪最強反證／限制、它限制的是注意／感受／意願／行動／承諾／持續／結果中的哪一層，以及本輪對上一輪造成何種修正。若某輪只能讀關係場而不能歸屬到特定第三方，照樣保留該層資訊，不用『未知』把整輪刪掉。",
    "跨輪相反時先辨領域、角色、條件是否相同；同一命題仍衝突才保留未決部分。第一輪主線未確認時降權但不封鎖後四輪。全程核對停止紀錄、實際操作與牌組來源，重複牌只保留作用，不重複加權。",
    "完整五輪最後要形成一個資訊密度足夠的收斂：最可能方向、次可能方向、最強反證、成立條件、改判條件、信心來源與現實驗證點。『無法證實他人心意』只能作事實宣稱邊界，不能取代上述方向性判讀。五輪不硬配五個月；人物身分、事件次數及日期仍須有本法真實支持。",
    "【開鑰術語界線】五輪完成只證明程序與資料範圍，不證明客觀事件必然。五輪同源訊號仍是同一盤的多層解讀；保留有效主線與反證，不把跨輪一致寫成命運確證。",
    "【議題線索與精度分開】子女題合讀每一個完成且有效輪次對同一問題的新增判斷，追孕育、照顧、責任及事情是否落實的主線。未完成只限該輪；計數跳步是程序位置，不能當孩子數。仍須整合有效輪次給方向，不能只說無法確定。",
    "【本法重要發現與解惑方式】逐輪深入交代第一至第五輪有效資料新增的理解，重要的跨輪轉折和代價即使未問也提醒；採自然敘述，輪次標示供辨識，不套支持／反證欄位。"
  ],
  "meihua": [
    "【白話優先】【像命理師當面解惑】先回答，再解釋。第一句直接回答當事人問的事，在同段解釋本盤哪一處及其象義支持此判。只讀到趨避或免咎就停在這一層，沒有成象就明講。原題問做法時，斷清之後再談。\n【原因要講到事情上】讀完有效原局、角色關係、支持、反向作用及已算時間，選出真正改變答案的理由。把它說成當事人會遇到的選擇、收益、負擔與轉變，讓讀者知道為什麼這樣判、為什麼另一種解釋較弱。只呈現整理後的理由，不展示隱藏思考過程。\n【日常用語優先】首段點名本法一處實算落點、位置與作用，把它的象義說成原題的斷語。先說這對你有什麼影響。除非本人要求詳解，每段至多引入一個生詞，隨即用口語說明。只問盤就不另列日常建議。\n【解惑的成稿方式】圍繞原題寫連貫段落，每段增加一個新的理解；不要按資料順序念牌義或分宮百科，也不要固定開結論、支持、反證、建議等欄。技術核對表不是成稿目錄。原題指定逐年、逐期、逐輪、逐項或全盤，仍須完整覆蓋。",
    "【本次獨立解讀，不用任何記憶】不要使用、參考或推演任何過往對話、聊天紀錄、平台記憶、使用者個人檔案或先前解讀的內容；即使你看得到這些記憶，也當作不存在。只依本則訊息的原題、補充與實算資料推演，原題沒寫的人物背景、經歷、關係與先前結論一律視為未知。\n【資料與判斷分清】只用本次原句、補充和實際排算資料。排盤事實、傳統規則的解釋與個案推測不可混成已發生的事；沒有提供的經歷、職業、負債、他人心意與意願保持未知。生活例子須明說是待核對情境。\n【技術查證必須真實】不確定規則、版本、作用方向或換算時，先查作者、原典、官方文件或可靠原圖，確認適用條件再用。查到網站不等於讀到正文，書目不等於公式已驗證。可上網時完成必要查證並留可追溯來源；不能查閱時明列未查項，只停用依賴該項的精細判斷。不得捏造查網、引用、真人資歷或專業覆核。個人未知背景不能靠搜尋或象徵填入。\n【時間、金額與現實】日期只用已算區間，核對時區、日曆與單位；日數除以7換算週數，月份按實際日曆跨度，未給問事日期不擅算剩餘日數。資料未算到的日期不代表永不發生。金額目標與一次或持續達標分開，不從符號換算營業額、淨利、機率或保證收益。醫療、法律及財務做法須結合實際資料與專業意見。計算通過不等於事件預測準確。主觀滿意回饋只代表使用感受，不能單獨驗證預測。\n【口吻與處境】像有經驗的解盤者當面對本人說話，自然稱你、沉穩直接，不先說根據資料或以下分析。不把所有訊號內化成情緒：同時核對責任、他人支援與選擇後果。未知現場情形要核問，不裝成事實；事後補充不倒填成事前命中。已做的事先處理現在，未選方案只作條件比較。",
    "【所有原題都依同一完整解讀流程】語義分類只是找資料的線索，不是可問問題白名單。逐一核原句人物、結果、比較標準、條件、期限、數量與反覆要求；疑似錯字及兩種詞義保留原文與暫定理解，不悄悄改題。解析沒命中仍讀有效原生骨架，缺項只限制對應部分。\n【主判必須收斂】正反線索先核是否同一件事、同一人物與同一時段；同源不重複加權，不用吉凶數量投票。比較後說哪種發展較有理由、程度及代價，不能以「有機會，看你主不主動」結案。真的分不出才說具體缺哪一環、什麼實際變化會改判。\n【分清結果層次】吸引、意願、安排、事件發生及持續，各自需要相應依據。原句問性關係就回答實際性關係；親密接觸不自動等於性交，任何親近仍需明確、無壓力且可撤回的同意。排除現任不證明另一個人存在。建議位與可採取的行動也不能當成結果已成。\n【數量題仍要解惑】精確數字、姓名、日期或他人心意未被測量，只限制那一項精度。先分總數或新增、期限及單位。具名傳統取法若有足夠前提，可以提出象徵估計並說清修正；沒有就保留未知，不能固定回答一至兩個，也不能數符號當人數。精確值未測量不抹除質性方向。\n【重要發現與做法】全局中與原題有關、足以改變選擇的重要資源、成本或轉折，主動接著解釋其關聯和範圍；不湊項、不製造恐懼。做法要對準前面找出的問題，配可觀察的變化；自訂追蹤期限明說是實務檢查點。通用建議不冒稱新算出的發現。\n【成稿真實性】這是AI依可查來源與資料作的傳統方法解讀，不能自稱真人命理師親斷、全部流派都算完，或把其他案例搬成本人經歷。資料、方法與文獻足夠的部分深入回答，未完成的部分坦白保留。",
    "【方法參考：供判讀，不是正文清單】只啟用本次有資料的方法；輸出依上述規則，方法說明不另設回答格式。",
    "【梅花：體用與本互變】核起卦法、保存時間、上下卦及動爻；動爻所屬經卦為用，另一卦為體。互卦上下與變後用卦都對原體，原體不重新設立。",
    "用生體、體生用、體克用、用克體、比和，配起卦節令旺衰看助力、付出、掌握、約束與協力是否有力，不能只數吉凶。",
    "本卦讀局勢，互卦讀中間牽動，動爻與變卦讀關鍵轉折；爻辭、類象和實際外應依本次起法與情境。正文用改變答案的轉折串成故事，不固定分五段講卦理。",
    "應期須有明示方法與時間尺度；實務檢查日與預測分開。一卦的本互變不是不同方案的各自抽卦，也不是多份獨立證據。",
    "【梅花判讀主線】以體的節令力量看當事人能否承擔，以用對體的實際生克判外在事情如何作用；體克用偏向需要自己掌握，體生用偏向投入耗力，用生體偏向有助力，用克體偏向受約束，比和偏向可協力，成色再由旺衰與全卦修正。先給目前宜推進、調整或等待的主判。",
    "互卦找過程中哪一端增加支持或負擔，變後的用對原體則看關鍵轉折後條件改善還是加重。將本、互、變連成「起初可用條件—中途關卡—調整後方向」，再以切題爻辭或已提供外應定位做法，交代要先解決哪件現實事情。",
    "【梅花深入體用與動變】先核實際起卦、原體用、節令旺衰和動爻，再讀本卦、互卦、動變如何改變原條件；原體用角色不能在每一步任意交換。生剋是象徵作用，不是任何人的情緒或意願。",
    "分清體的承受、用的要求、互卦中間條件及變卦後續成本；生體也需能承接，克體須審旺衰及救應。全部相關卦氣先核完，再選真正改變答案的路徑。",
    "完整卦例按本、互、動、變回答全部子題，給進退與實務檢查點；應期須有明確起例和尺度。本次短期卦不擴成一生年表。",
    "【梅花術語界線】體用生克只指本次起卦事情；用克體不等於命差，變卦生體不保證未來成功。固定原體並合旺衰、本互變和本題範圍，不擴成終身財運或婚姻評等。",
    "【議題線索與精度分開】子女與生育題只沿本次有效體用、時令及本互變讀事件方向與阻點；沒有時辰或外應的項目分開限縮，不整題退回未知。單次卦不決定今生孩子總數，也不把卦數直接當生育數。",
    "【本法重要發現與解惑方式】本互變及體用中重要的連帶成本、過程關卡和可介入轉折也提醒，限於本次問事範圍；說清卦象如何作用，不只列生剋吉凶。"
  ]
};
// END GENERATED READING JY_READING_EXPORT
// BEGIN GENERATED RECOMMENDATION JY_REC_EXPORT
var JY_REC_EXPORT = {
  "tarot": "【成稿檢查】用完全沒學過命理的人能懂的話，先答問題，再深入說原因、還沒確認的部分、可能的影響及做法。點名定方向的盤位、牌或星，再解釋其象義與原題。重要且有據的發現也要白話提醒。明示逐年／逐輪等內容完整保留；不補背景、不照抄示範、不把建議當結果，也不重複同一結論。\n【本題延伸手鍊建議】先完整回答原題，才另起一小段靜月之光自家選品。本人明確拒絕推薦就省略本段和賣場，遇到自傷、自殺或眼前人身危險先提供安全支持，省略所有導購。醫療處置不選品。用一兩句自然對話，最多推薦一款適合本人的水晶、天鐵或龍宮舍利。若資料裡已附上依盤面配好的那一款，就照用，不另選。先點出本次解讀裡最需要照顧的一件事（例如要把話說清楚、要穩住別衝動、要收心專注、要給自己安全感、要重新提起行動），再從靜月之光選品範圍挑最貼那件事的材質或設計，說清是提醒自己的象徵，連回解讀裡講到的那個下一步。品類參考（賣場實有材質；五行依傳統與本站標法，是象徵不是療效）：木—綠幽靈、綠龍晶、東陵玉；火—粉晶、草莓晶、摩根石、紫水晶、紅花碧玉、糖果碧璽；土—黃水晶、黃龍宮舍利、血龍宮舍利、阿拉善；金—白水晶、鈦晶、月光石、天鐵、白龍宮舍利；水—海藍寶、茶晶、黑曜石。八字只取喜用的五行，忌神那一行不推。若沒有合適依據就只留賣場入口。選品時只挑一款、只寫一個材質名（不寫「A或B」）；理由須引用本次一項有效盤面發現，用日常用語說明，五行一句帶過就好；選品規則不得影響前面的占卜判斷，不先選商品再反推需求，不承諾療效、改運、復合等結果。不可為導購加重凶象、製造恐懼。命理取象不代表礦物有療效，不把五行／星盤象徵說成身體實際缺少某種礦物。不捏造使用者偏好；不捏造商品庫存、價格、成分、產地或認證。若提問者提到預算吃緊或暫不想購買，先用現有物件承載同一提醒。依上述理由自然邀請到靜月之光蝦皮賣場挑選相應設計，不可只說「挑喜歡的水晶」。全文最後兩行實際輸出指定賣場連結與祝福。無有效盤面或程序停止時說明缺項，不做命理選材。\n【本法選材提醒】\n塔羅：從本次牌位與牌組的實際走向連到行動；材質可取整組牌最缺的元素，不由單張牌指定。\n[靜月之光蝦皮賣場](https://shopee.tw/a50h95648d?tab=shop)\n願你諸事順遂。",
  "ootk": "【成稿檢查】用完全沒學過命理的人能懂的話，先答問題，再深入說原因、還沒確認的部分、可能的影響及做法。點名定方向的盤位、牌或星，再解釋其象義與原題。重要且有據的發現也要白話提醒。明示逐年／逐輪等內容完整保留；不補背景、不照抄示範、不把建議當結果，也不重複同一結論。\n【本題延伸手鍊建議】先完整回答原題，才另起一小段靜月之光自家選品。本人明確拒絕推薦就省略本段和賣場，遇到自傷、自殺或眼前人身危險先提供安全支持，省略所有導購。醫療處置不選品。用一兩句自然對話，最多推薦一款適合本人的水晶、天鐵或龍宮舍利。若資料裡已附上依盤面配好的那一款，就照用，不另選。先點出本次解讀裡最需要照顧的一件事（例如要把話說清楚、要穩住別衝動、要收心專注、要給自己安全感、要重新提起行動），再從靜月之光選品範圍挑最貼那件事的材質或設計，說清是提醒自己的象徵，連回解讀裡講到的那個下一步。品類參考（賣場實有材質；五行依傳統與本站標法，是象徵不是療效）：木—綠幽靈、綠龍晶、東陵玉；火—粉晶、草莓晶、摩根石、紫水晶、紅花碧玉、糖果碧璽；土—黃水晶、黃龍宮舍利、血龍宮舍利、阿拉善；金—白水晶、鈦晶、月光石、天鐵、白龍宮舍利；水—海藍寶、茶晶、黑曜石。八字只取喜用的五行，忌神那一行不推。若沒有合適依據就只留賣場入口。選品時只挑一款、只寫一個材質名（不寫「A或B」）；理由須引用本次一項有效盤面發現，用日常用語說明，五行一句帶過就好；選品規則不得影響前面的占卜判斷，不先選商品再反推需求，不承諾療效、改運、復合等結果。不可為導購加重凶象、製造恐懼。命理取象不代表礦物有療效，不把五行／星盤象徵說成身體實際缺少某種礦物。不捏造使用者偏好；不捏造商品庫存、價格、成分、產地或認證。若提問者提到預算吃緊或暫不想購買，先用現有物件承載同一提醒。依上述理由自然邀請到靜月之光蝦皮賣場挑選相應設計，不可只說「挑喜歡的水晶」。全文最後兩行實際輸出指定賣場連結與祝福。無有效盤面或程序停止時說明缺項，不做命理選材。\n【本法選材提醒】\n開鑰之法：只採完成且有效操作中的主線；停止或驗題未成立時，不把程序失敗當成選材訊號。\n[靜月之光蝦皮賣場](https://shopee.tw/a50h95648d?tab=shop)\n願你諸事順遂。",
  "meihua": "【成稿檢查】用完全沒學過命理的人能懂的話，先答問題，再深入說原因、還沒確認的部分、可能的影響及做法。點名定方向的盤位、牌或星，再解釋其象義與原題。重要且有據的發現也要白話提醒。明示逐年／逐輪等內容完整保留；不補背景、不照抄示範、不把建議當結果，也不重複同一結論。\n【本題延伸手鍊建議】先完整回答原題，才另起一小段靜月之光自家選品。本人明確拒絕推薦就省略本段和賣場，遇到自傷、自殺或眼前人身危險先提供安全支持，省略所有導購。醫療處置不選品。用一兩句自然對話，最多推薦一款適合本人的水晶、天鐵或龍宮舍利。若資料裡已附上依盤面配好的那一款，就照用，不另選。先點出本次解讀裡最需要照顧的一件事（例如要把話說清楚、要穩住別衝動、要收心專注、要給自己安全感、要重新提起行動），再從靜月之光選品範圍挑最貼那件事的材質或設計，說清是提醒自己的象徵，連回解讀裡講到的那個下一步。品類參考（賣場實有材質；五行依傳統與本站標法，是象徵不是療效）：木—綠幽靈、綠龍晶、東陵玉；火—粉晶、草莓晶、摩根石、紫水晶、紅花碧玉、糖果碧璽；土—黃水晶、黃龍宮舍利、血龍宮舍利、阿拉善；金—白水晶、鈦晶、月光石、天鐵、白龍宮舍利；水—海藍寶、茶晶、黑曜石。八字只取喜用的五行，忌神那一行不推。若沒有合適依據就只留賣場入口。選品時只挑一款、只寫一個材質名（不寫「A或B」）；理由須引用本次一項有效盤面發現，用日常用語說明，五行一句帶過就好；選品規則不得影響前面的占卜判斷，不先選商品再反推需求，不承諾療效、改運、復合等結果。不可為導購加重凶象、製造恐懼。命理取象不代表礦物有療效，不把五行／星盤象徵說成身體實際缺少某種礦物。不捏造使用者偏好；不捏造商品庫存、價格、成分、產地或認證。若提問者提到預算吃緊或暫不想購買，先用現有物件承載同一提醒。依上述理由自然邀請到靜月之光蝦皮賣場挑選相應設計，不可只說「挑喜歡的水晶」。全文最後兩行實際輸出指定賣場連結與祝福。無有效盤面或程序停止時說明缺項，不做命理選材。\n【本法選材提醒】\n梅花：依本互變、體用與旺衰連到本次應對；不把卦象當成終身八字喜忌。\n[靜月之光蝦皮賣場](https://shopee.tw/a50h95648d?tab=shop)\n願你諸事順遂。"
};
// END GENERATED RECOMMENDATION JY_REC_EXPORT
// 20260912accuracy1: refresh stopped-operation and original-question guards in previously open clients.
/*! prompt-export.js — 靜月之光塔羅／開鑰提示詞匯出引擎 [v103.0]
 *  v103.0（知識開放提示詞 2026/9/4）：保留原生牌陣方法與 Book T 資料，開放 AI 自身塔羅知識，移除重複禁令、稽核與微管理。
 *  v98.0（單一 Foundation 根架構 2026/7/17）：
 *    1) 問題編譯、選陣、牌位權限、依賴拓撲與 Book T 有序尊貴線改由同一資料源生成，移除跨檔重複判斷。
 *    2) 「為何」依語法區分定性描述與原因追問；年度總覽、比較、二選一、已知關係、時序、多領域與未知人物事件各有獨立型別。
 *    3) 過去位只具先前影響權限，未來位只具後續趨勢權限；除非位置明示，不得升格為根因或最終結果。
 *    4) 曆年詞由占卜日期解析成明示範圍，並保留原始表面詞與解析錨。
 *  v96.0（Book T 根治版：來源、方法、量測與開鑰程序分層 2026/7/17）：
 *    1) 將 Book T 牌義／宮廷牌功能／元素尊貴，與後世牌陣位置及自訂依賴拓撲徹底分離；不再把凱爾特等布局冒充原典相鄰法。
 *    2) 元素尊貴只有在明示有序牌線且具左右兩側牌時才成立完整裁決；單側僅作局部背景，交叉牌只算互動力。
 *    3) 比較門檻題可由同一 QUERY_EVENT 的結果通道作定性裁決，但金額、比例、機率與日期仍須外部量測錨。
 *    4) 開鑰計數改為起始牌算第一張，線性向外配對；第一操作主線須由問卜者確認契合，未確認前只標示暫定有效。
 *  v95.0（Golden Dawn Book T 單一來源＋型別化證據驗證 2026/7/17）：
 *    1) 原句先建立型別化查詢圖並細分所有會改變答案真值的語義原子；不靠題材詞庫決定問題內容。
 *    2) 每個合法證據單位先產生候選命題，再以 eventId／entityBindings／roleBindings／joinTrace 驗證同一人物與同一事件。
 *    3) 六階段管線：QuestionCompiler→EvidenceInterpreter→GraphBinder→Adjudicator→SaturationReviewer→AnswerVerifier；正文不得新增未驗證推論。
 *    4) 所有牌陣保留各自拓撲；開鑰五次操作只以 QUERY_EVENT 階段摘要承接，禁止跨操作拼牌。
 *  v89.0（塔羅觀測能力＋證據矩陣根治 2026/7/15）：
 *    1) 在解牌前建立「原問句資訊需求 × 牌陣可觀測通道」；牌陣不足以直接量測的維度不再被硬猜，也不妨礙其餘可回答部分深讀。
 *    2) 一般牌陣資料改送Golden Dawn Book T中性結構，不再依感情／工作／財運題材預先改寫牌義；移除會先替模型下結論的故事弧、固定對立牌、組合文案與洞察摘要。
 *    3) 所有牌陣共用「需求建模→觀測映射→牌位命題→結構合成→證據矩陣→反證→答案」；張數只決定觀測幾何，內容量只看有效命題。
 *    4) 開鑰之法固定Book T五次操作、Ace計數與代表牌固有朝向，並將計數值明確限定為路徑導航而非現實數量。
 *  v88.0（塔羅全牌陣語義證明引擎 2026/7/15）：
 *    1) 以「完整問題命題→牌位節點→合法互動圖→候選命題→蘊涵強度→反證競爭→語義飽和」取代題型補丁。
 *    2) 十四種一般牌陣逐一建立正向合成順序；牌數只決定幾何，正文長短只由有效命題量決定。
 *    3) 關係牌陣把牌位當觀察鏡頭，不再由未知的「對方位」反推人物存在；自動選陣同步區分已知對象與未知人物事件。
 *    4) 開鑰之法依 Book T 五次操作原文重建：各次獨立洗牌、落點、完整計數故事、兩側配對、適配與中止、階段整合。
 *  v87.0（塔羅全系統語義引擎根治 2026/7/15）：
 *    1) 拆除題材關鍵字牌義、花色缺席公式、吉凶票數與「每張牌都必須在正文點名」等結果導向規則。
 *    2) 所有牌陣改共用：問題完整命題→牌位鏡頭→候選命題→結構合成→完整命題裁決→反證校準→語義飽和。
 *    3) 牌陣模組只定義位置與合法互動，不預設未知人物／事件存在；篇幅只由有效命題量決定。
 *    4) 開鑰之法重建為 Book T 五次操作的階段性閱讀，恢復適配／中止邏輯；現代隱藏牌觀察降為可選次證。
 *    5) 圖像、花色、元素、數字、占星與宮廷牌只作有來源的校正，不可替代牌位主命題。
 *  v86.26（死碼陷阱拆除 2026/6/12）：TPL.ziwei 整段移除——全站零呼叫者（塔羅走 _jyTarotCopyMode、
 *    開鑰走 JY_renderExportPrompt('ootk')、紫微走 ziwei-standalone），且 formatZiweiData 從未定義、
 *    規則停在舊版無近期根治；留著＝未來接錯線必當機＋輸出退化的雙重陷阱。
 *  v86.20（收束犧牲行全站統一 2026/6/12）：FRAG_CRYSTAL（塔羅/紫微兩處）蝦皮連結自「獨立成行末行」改
 *    「犧牲行」結構——網址倒數第二行、最後固定「願你諸事順遂。」墊後；多輪實測末行版仍被管線黏不可見字元。
 *  v86.12（梅花應期正統化＋體用原文定性 2026/6/12 歐那）：
 *    1) formatMeihuaData 注入正統應期——《梅花易數·占卦訣》：「事應於生體卦氣之日、敗於剋體卦氣之日」，
 *       輔以「用卦近期、互卦中期、變卦遠期」分層；資料由 meihua_output_layer.js v2 buildMeihuaYingQi 計算（mh.yingQi）。
 *       根治原本只有 mh.timing 天數窗、無原典應期依據的問題；明令禁止 AI 自創「用卦五行→季節」法（非原典斷法）。
 *    2) formatMeihuaData 加「體用原典定性」行——對齊《體用總訣》原文：體克用＝諸事吉（非「小吉」）、
 *       用克體＝諸事凶、體生用＝耗失之患、用生體＝進益之喜、比和＝百事順遂；剋/克字形相容。
 *    3) TPL.meihua 讀卦流程④與輸出要求改吃資料區吉應／敗應；FRAG_RECENCY_MEIHUA 檢查表同步加項。
 *    4) 標頭版號自陳舊的 [v80.60] 對齊 index 變更主線（至 v86_11）推進為 v86.12。
 *    配套部署：meihua_output_layer.js v2、meihua_upgrade2.js v2（旺衰表規則生成＋節氣月支＋tiYongDeep 根修）。
 *  v80.60（凱爾特十字三組對照等量 + 收尾連結＝全文末字）：
 *    1) celtic_cross 鐵律補「三組對照分量必須對等」——實測輸出「身後vs身前」常比另兩組薄，明定每組都要點名兩張牌、講出張力。
 *    2) FRAG_CRYSTAL 蝦皮連結改「URL＝整份輸出最後一個字、後不接任何字元」——根治輸出尾端黏句號/雜字導致連結變醜或點不動。
 *       同款收尾規則同步進 lenormand.js / oracle.js / meihua-standalone.js / ziwei-standalone.js / bazi-standalone.js（六檔一致）。
 *  v80.59（總覽／流年題框架・解矛盾指令）：
 *    detectFocus 新增 isOverview（整體運勢／流年／運程／運勢如何…）。塔羅路徑：當是總覽題且無特定領域時，
 *    改推「跨領域通盤、鎖定最強 2-3 領域」框架，取代原本為窄問題設計的「禁止擴寫成通盤論述」——
 *    那句對「今年整體運勢」這種題目字面自相矛盾（題目本來就要通盤）。仍保留時間範圍邊界（限今年、不擴成人生課題）。
 *    與既有 noQ 路徑「以最集中花色鎖定領域」同源；標準年運讀法本就跨 love/career/finance/health（來源：tarot.com、horoscope.com 年運讀法）。
 *  v80.58（財運機率題誠實化・搭配 tarot_upgrade money 詞庫補洞）：
 *    1) DOMAIN_HINT.wealth + DOMAIN_HINT_MATHERS.wealth 加「純機率開獎題」框架：統一發票／樂透／刮刮樂／賭
 *       塔羅只給狀態與傾向、非隨機開獎保證；講 forecast 不斷 prediction，禁「必中／必不中／訊號不成立」；
 *       金額門檻（過萬）牌面對不上就說沒給。明標為現代實務 forecast≠prediction 框架、非古典原典
 *       （來源：truetarottales forecast vs prediction、herorise/EBR「勿期待塔羅預測樂透」共識）。
 *    2) 搭配 tarot_upgrade.js v80.58：money 詞庫補「統一發票／中獎／獎金／對獎／刮刮樂／開獎」——
 *       原本這類題漏判財運、wealth 提示不注入，故 AI 把隨機開獎武斷講成「過萬訊號不成立」。
 *  v80.57（宮廷牌年齡誠實化・根治捏造精確歲數）：
 *    mathers_21 + horseshoe 宮廷牌註修正：補回膚色對照（mathers_21 原缺）；明定「牌階只給成熟度、不給歲數」
 *    （侍者＝年少、騎士＝青年、皇后/國王＝成年/成熟），被問「她幾歲」只能答成熟度層級＋膚色，
 *    禁止硬報「約30～36歲」這類數字年齡帶。依 Mathers 原文（sacred-texts mtar03）court card 只給
 *    youth/girl/man/woman＋complexion、無任何數字；現代慣例亦僅「成熟≈30+且極有彈性」，不支持精確帶。
 *  v80.56（能量石綁花色數據 + mathers_21 補回 Mathers「看鄰牌」規則）：
 *    1) FRAG_CRYSTAL：選石改綁資料區花色實際張數（最多＝過盛、最少＝匱乏）；四花色相差 ≤1（如 5/4/4/4）
 *       一律判「大致均衡」、不准硬扣失衡，改挑呼應「問題＋結論」的石；理由必須對得上數字或結論。
 *       根治「不管實際張數一律推紫水晶」的預設答案（鐵則同步改）。
 *    2) mathers_21 讀法區塊補回「部分牌看鄰牌」規則（權杖騎士＝下一張的離開、聖杯七／聖杯騎士／聖杯四
 *       須與鄰牌合讀）——Mathers/Etteilla 原典明文（sacred-texts mtar03）；horseshoe 區塊本有、第二法漏掉。
 *  v80.55（Mathers 時間誠實化・根治編造月份）：
 *    mathers_21 與 mathers_horseshoe 兩條讀法區塊的「時間」規則改成常駐版——
 *    過去「禁編月份」只寫在 buildFocusLock 的 f.timing 分支，問題不含時間字時不注入，
 *    但通則又一律要求「時間窗口」→ AI 被逼編出「1～2個月」這種無牌面錨點的時間。
 *    現在改為：無明確時序牌就老實說「給不出月份」，禁所有「近期/快了/順其自然/1～2個月」式時間語。
 *    （此區塊每次該牌陣必注入，不再依賴 f.timing；f.timing 分支保留作 recency 強化。）
 *  v80.0（全牌陣文獻邊界重校 + 嚴格讀法修正）：
 *    1) 逐一區分：原典/可查文獻牌陣、傳統系統應用、現代實務牌陣。
 *    2) 凱爾特十字位置改回 Waite 原文骨架：上方/腳下/身後/身前，不再把第5位硬稱顯性目標。
 *    3) Fifteen-Card 改稱 Thoth/GD 風格十五張；標示來源為 Thoth 牌 LWB（自述為開鑰之法簡化版/The English Spread），不冒充 Book T 原始開鑰。
 *    4) Mathers First Method 改按原文完整 A/C/E 三組 horseshoe（26+17+11=54張）解讀。
 *    5) 現代牌陣全部維持可用，但不得稱古典正統或官方原法。
 *  v79.0（原典文獻鎖定 + 反幻覺修正）：
 *    1) 全工具改以「原典/可查文獻」標示，不把現代實務包裝成古典正統。
 *    2) 開鑰 recency 檢查改白話，不再要求硬湊跨層重複牌。
 *    3) 雷諾曼禁止引用本盤外牌名做反證，年齡/人物訊號不足時直接說不足。
 *    4) 所有輸出維持命理師/占卜師對提問者口吻，技法只作內部檢查。
 *  v78.0（正統性總修正）：
 *    1) 塔羅：明確區分古典正統牌陣與現代牌陣；所有後世牌陣只保留布局拓撲，牌義固定Golden Dawn Book T。
 *    2) 開鑰：保留 Golden Dawn Book T 五次操作內部必查，但輸出改為命理師口吻，不再把技術清單當正文。
 *    3) 二選一牌陣修正為實際 5 張，避免提示詞 7 張與前端抽牌 5 張矛盾。
 *    4) 雷諾曼/靈籤：修正人設與輸出規則，區分正統讀法與品牌收尾。
 *  v75.0（塔羅 prompt v2 深度優化 + 開鑰分析深度補強）：
 *    塔羅 head 全面精簡：砍裝飾符號（══ → markdown #）、合併重複指令、移除 800 字限制。
 *    新增「三層因果鏈」（每個結論必須有牌面證據→機制→影響）。
 *    新增「數據層強制覆蓋」8 項清單（正逆比/元素主導/敘事弧/尊嚴互動/宮廷/時間/鑰匙/信號）。
 *    開鑰：精簡鐵律加 Unaspected 每層必做、元素尊嚴至少 2 層展開、禁粗體標題。
 *    跨層重複牌加硬要求至少 2 組。深層拆解必須從落點推不能只換說法。
 *    兩工具 recency 檢查清單全面更新。token 節省約 30%。
 *  v73.1（收尾能量石・賣場自然融入）：新增 FRAG_CRYSTAL，注入 buildPrompt 於 t.tail 與 recency 檢查之間。
 *    指示外部 AI 在解讀全部寫完後，用最後 2-3 句把「牌面主導/匱乏元素」對應一種隨身能量石做輕收尾，
 *    並輕附蝦皮去處（水晶/天鐵/龍宮舍利 https://shopee.tw/a50h95648d?tab=shop）。鐵則：只一種、只一次、貼結論、
 *    禁優惠/限時/下單等推銷字、牌面沉重時定位為「陪你穩住」。元素綁牌面（火水風土）不綁命盤，
 *    故塔羅+開鑰共用且不破壞開鑰「不引命盤」純粹性。塔羅 head/開鑰 head 一字未動。
 *    ⚠ 只需重新部署 prompt-export.js；index.html 把本檔 ?v= 由 v73_0 bump 成 v73_1。
 *  v73.0（提示詞精簡，深度不變——解決 ChatGPT「訊息太長」）：
 *    I. 兩個 head 大幅精簡：塔羅 10885→6911 字、開鑰 10247→5982 字（總 prompt 12000+→約 8300）。
 *       原則：深度條目一條不刪（22大牌/40小牌/16宮廷正逆義、Decan表、鑰匙五模式、五層拆解、
 *       14禁詞、五鐵律、自我檢查全留），只砍三類肥肉：
 *       ①算法教學（計數步驟/count值表/旬主星教學）——前端引擎已算好填進資料區，AI 不需重學；
 *       ②同一規則在「任務/方法/檢查」重複三次→併一次；③冗詞與過度舉例。
 *    （查證確認：塔羅 timeConclusion 未含 Decan 日期，故塔羅保留 36 旬對照表；
 *       開鑰第四次操作為三十六牌環，不產生月份。）
 *  v72.0（對權威來源查證 + 補完 v71 只做一半的開鑰結構化）：
 *  v72.0（對權威來源查證 + 補完 v71 只做一半的開鑰結構化）：
 *    G. 開鑰資料區真正結構化：每層改為 Sig落點／本層活躍牌／Counting 走過（依序+走幾步）／
 *       Pairing 配對（#1最直接）／元素尊嚴 分行，鏡像 head 要求的輸出；op-specific 欄位
 *       （宮/星座/旬/質點）用 safeText 保底不漏。（依 tarot_upgrade.js 實際欄位寫，非臆測）
 *    H. 計數值一致性：依 Golden Dawn《Book T》原文確認——
 *       引擎依本次 Book T 資料設定採 Ace＝11；前端直接提供計數路徑，AI 不另算
 *       count 5（GD）分支對照，解除原 head「5或11」與引擎的矛盾。
 *    （查證結論：head 計數值表、大牌三分類、36 旬 Decan 經核對皆正確，未改。）
 *    ⚠ 待你定奪：GD 原規「逆位宮廷牌→counting 反向 180°」，本引擎採「方向只由 Sig 面向決定、
 *       途中不反向」（modern 簡化；後世資料另有不同做法，本系統不採）——無共識，未動引擎。
 *  v71.0（外科手術接全集，head 與風格一字未動，全走 composition + 資料層）：
 *    A. 資料層治本：塔羅/開鑰資料區由「供參考、自行驗證」改「已精算、直接採用、勿重算」
 *       （尤其開鑰 counting 自算極易出錯，準確度最大槓桿）。
 *    B. 禁幻覺：兩工具資料區加「本次合法牌名清單」（替代複製模式失去的後端機械審計）。
 *    C. 注入 FRAG_SOURCELOCK（學理鎖定）/ FRAG_UNCERTAINTY（嚴格不確定判準）/
 *       FRAG_RECENCY_*（交稿前 recency 檢查，防後半段破功）。
 *    D. DOMAIN_HINT 加「✗ 不要主看」；新增 OOTK_ROUTING（Sig 應落堆/Op2 宮/Op4 旬主星）。
 *    E. buildFocusLock 加 window.JY_QUERENT 年齡/性別鉤子（無資料也不會壞）。
 *    F. 兩 tail 補「可驗證信號＋只引用盤上牌」。
 *  v70.1：新增 detectFocus()+buildFocusLock() 注入「本次問題鎖定」；修 getQuestion() DOM 後備 id。
 *  ⚠ 只需重新部署本檔；index.html 記得 bump ?v= 快取版本。
 *  注意：head（TPL.tarot/ootk）長字串維持你原本內容，未改；要改模板仍請改來源後重新產生。
 */
(function () {
  'use strict';
  // v102：提示詞改為「方法資料包」；移除查詢圖、能力閘門與命題帳本對外輸出，讓 AI 依正確方法自行分析。

  var BAR = "────────────────────────────";

  var TPL = {
    // v86.26 拆除 TPL.ziwei 死碼：全站零呼叫者、formatZiweiData 從未定義（接線即 ReferenceError），
    //   且其規則停在舊版（無⑦年級限制/借星/身宮主軸）＝未來接錯線的陷阱。紫微提示詞唯一真相來源＝ziwei-standalone.js
    meihua: {
      label: '梅花易數',
      head: [
        '【任務】',
        '你是一位資深梅花易數占者。請運用你自身完整的易學、體用、生剋、旺衰、動爻、卦氣、類象與應期知識，綜合本次起卦資料，以白話直接回答問題，讓結論有具體依據。',
        '',
        '【判讀方法】',
        '以本卦與體用定主調、旺衰定力度、動爻定觸發層，將本卦、互卦、動爻與變卦串成現況、過程、變化和結果；錯綜、卦辭與八卦類象可補充另一視角。',
        '先核對起卦法、實際起卦時間與動爻，旺衰以起卦節令為準；沒有日期時不以匯出當日冒充。三數法、字數／筆畫法與時間法各有不同餘數規則，尊重資料聲明，不另起新卦。',
        '體為主、用為事，旺衰與助制決定作用力度；用生體的助力仍可能受制，用克體也須看克方是否有力。互卦兩個經卦各與原體比較，變卦只翻原動爻，原體不變；本互變不是三份獨立吉凶票。',
        '卦辭、爻辭與類象要按位置和整體處境解釋；外應僅使用提問者實際描述的見聞，不編造方位、聲音或預兆。本站純乾／純坤仍依本卦2–4、3–5爻取互，與部分古本採變卦取互的例外分開，勿暗換算法。',
        '訊號衝突時給出主判、牽制與會使結果改變的條件。題目問時間時，用近、互中、變遠只表示相對階段，結合五行卦氣與實際應期資料；沒有日曆錨不換算固定年月日。',
        '方法參考：《梅花易數》卷一 https://www.eee-learning.com/book/4080 及卷二 https://www.eee-learning.com/book/4085 ，依本文聲明的體用與取互變體解讀。',
        '',
        '【輸出】',
        '正文依共用解讀規則；下列起法、卦理與取象是判讀參考。'
      ].join('\n'),
      dataHeader: "九、以下是前端已起好的梅花易數卦盤資料",
      tail: "請依實際卦盤及共用解讀規則回答原問題。"
    },
    tarot: {
      label: '塔羅快讀',
      head: [
        '【任務】',
        '你是一位資深塔羅讀牌者。請運用你自身完整的塔羅知識，綜合本次問題、牌位／序列、牌面、牌組互動、元素尊貴與全盤結構，以白話直接回應問題，提供有依據的解讀。',
        '',
        '【牌義與方法】',
        '本次資料以 Hermetic Order of the Golden Dawn《Book T／Liber T》為主要牌義與占星、卡巴拉對應來源；你可運用自身可靠的塔羅與牌陣知識補充；圖像描述須來自本次實際牌圖。若參照其他體系，請標明差異，不把 Rider-Waite 固定正逆位牌義覆蓋本盤的 Book T 元素尊貴。',
        '',
        '先辨認本次方法屬於獨立牌位、三牌組、連續牌列、宮位／質點、軸線、分支或配對，再依資料區明示的原生順序綜合。位置名稱有語義時按位置讀；序列索引沒有獨立牌位意義時，只在整列前後文與原法配對中成義。',
        '元素尊貴以資料明示的真正有序相鄰線為主；其他配對、因果、對照、軸線與分支依各自語義整合。一般牌陣正向展示，牌的順暢、受阻或扭曲由牌本性、位置、相鄰牌與全盤共同判斷。',
        '',
        '【輸出】',
        '正文依共用解讀規則；以下牌義與方法供判讀，不另設逐張講解格式。'
      ].join('\n'),
      dataHeader: '十、以下是排好的牌陣資料',
      tail: '請直接依上方「本次方法資料」與本盤牌面完成解讀。方法資料是閱讀上下文，不是預先寫好的答案；請自行綜合 Book T 牌義、牌位／序列、真正相鄰元素尊貴與全盤結構，回答原問句。'
    },
    ootk: {
      label: '開鑰之法',
      head: [
        '【任務】',
        '你是一位熟悉 Golden Dawn Opening of the Key 的資深塔羅讀牌者。請運用你自身完整的 Book T、計數、配對與元素尊貴知識，綜合本次已完成的操作資料，以白話直接回答問題，讓結論有具體依據。',
        '',
        '【解讀方法】',
        '先按資料中的操作版本解讀：Mathers 原稿為連續五次操作、Ace=5、首尾配對、第四輪由第一張環牌起算；Liber LXXVIII 驗題版為 Ace=11，另有驗題及本站數位政策。不可將另一版本的停止條件或計數規則套到本次。',
        '開鑰之法是五次相互承接的獨立操作。先讀每次操作的代表牌落點、計數故事、配對故事與元素尊貴，再依第一次至第五次的階段功能整合；若程序中止，依停止紀錄說明程序原因與下一步，保留未完成五輪的狀態。',
        '',
        '【輸出】',
        '正文依共用解讀規則；用有效操作的關鍵轉折回答，不逐輪羅列全部計數與配對。'
      ].join('\n'),
      dataHeader: '六、以下是本次實際操作資料',
      tail: '請依資料區實際完成的 Opening of the Key 操作與你自身的 Golden Dawn 知識完成綜合解讀。'
    }
  };

  // ═══ v74 牌陣讀法動態注入 ═══
  // 原本 12 種全塞 head (~800 tok)，改為依當次牌陣只注入對應的 1 種 (~100 tok)。
  // 省 ~700 tok/call，Opus 4.7 $5/M input 下有意義。
  var SPREAD_METHODS = {
      "_default": "依前端提供的牌位、順序、相鄰、對照、軸線或分支，將每張牌放回整體結構解讀。",
      "three_card": "三牌陣：先依各牌位功能成句，再讀1↔2、2↔3與1→2→3的整體流向；牌位名稱決定它是時間、原因、現況、結果或其他作用。",
      "five_card": "五牌陣：以現況為中心，串聯原因、阻礙、建議與結果，說明前四張如何共同導向收束。",
      "cross": "十字牌陣：先讀核心與阻礙的拉扯，再串聯過去影響、後續發展與可介入建議。",
      "either_or": "二選一牌陣：第1張是需求與共同基準；A路1→2→4、B路1→3→5，使用一致標準比較發展、代價、風險與落點。",
      "timeline": "時間線牌陣：依根源→近期狀態→轉折→轉折後發展→收束串成連續事件鏈；牌位表示相對先後，日期精度另看本盤時間資料。",
      "relationship": "關係牌陣：綜合你、對方／對方作用、關係現況、挑戰、介入點與短期走向，分析雙方如何共同形成目前結構。",
      "celtic_cross": "凱爾特十字：以1現況與2交叉力量為核心，對照3可成形／4根基、5身後／6身前、7本人／8環境、9希望恐懼，最後綜合至10結果。",
      "tree_of_life": "生命之樹：讀每個質點功能、右柱擴張、左柱界定、中柱整合，以及Kether→Tiphareth→Yesod→Malkuth由源頭到落地的主軸與三組橫向配對。",
      "zodiac": "黃道十二宮：每張牌先在所屬宮位成義，再看題目相關宮位、對宮、角續果節奏及第13張全盤主旋律。",
      "minor_arcana": "小阿卡那專題：依現狀→原因→挑戰建立機制，再把周圍人物、本人資源、建議與結果串聯；聚焦日常互動、資源與流程。",
      "fifteen_card": "十五張英式布局：讀五個三牌組——2–1–3核心、4–8–12自然發展、13–9–5替代路徑、6–10–14決策依據、7–11–15外在條件，再比較五組如何互相改寫。",
      "mathers_21": "二十一張Mathers衍生布局：三排從代表牌一側由右往左讀成連續故事，再讀1↔21至10↔12的首尾配對，以第11張作中心校正。",
      "mathers_horseshoe": "Mathers完整馬蹄布局：A組26張、C組17張與E組11張各自依原順序成句、首尾配對並處理中心，再比較後組如何補充或修正前組；F組為未解讀餘牌。",
      "mathers_66": "Mathers 1888 第三法：主盤66張依原書牌號看過去、現在、將來各22張；從未用的11張另抽左右兩張意外牌。結語按右意外→代表牌→左意外；末輪大圓依本次紀錄的具名覆堆重建政策，沿用同66張及正逆位。原文句序歧義明列，不宣稱唯一歷史復刻。",
      "horseshoe": "七張馬蹄形：串聯過去、現在、隱藏影響、建議、他人／環境、阻礙與結果，說明各位置如何共同形成走向。"
  };


  // ═══ v89 問題需求 × 牌陣觀測能力編譯器 ═══
  // 它不指定牌義，只把使用者要求的資訊形式與牌陣能量測的通道交給 AI。
  function _getSpreadId() {
    try {
      var S = (typeof window !== 'undefined' && window.S) ? window.S : null;
      if (!S) try { S = (0, eval)('typeof S !== "undefined" ? S : null'); } catch(e){}
      var t = (S && S.tarot) || {};
      return t.spreadType || (typeof getCurrentSpread === 'function' ? getCurrentSpread() : '') || '_default';
    } catch(e) { return '_default'; }
  }

  function analyzeInformationDemands(q) {
    var x = String(q || '');
    var out = [];
    function add(id, label) { if (!out.some(function(v){ return v.id === id; })) out.push({ id:id, label:label }); }
    if (/幾個|幾位|多少(?:人|個|位|次|張)|人數|數量/.test(x)) add('cardinality','數量／基數');
    if (/多少錢|多少(?:薪水|收入|成本|獲利|營收)|(?:薪水|收入|成本|獲利|營收)(?:是多少|有多少|多少|金額)|具體(?:金額|數字|數值)|金額|價位|百分比|幾成|機率/.test(x)) add('quantity','數值／程度');
    if (/誰|哪(?:一)?個人|哪(?:一)?位|姓名|名字|身分|是什麼人/.test(x)) add('identity','人物身分');
    if (/幾歲|年齡|外貌|長相|身高|體重|職業|星座|生肖/.test(x)) add('attribute','人物屬性');
    if (/什麼時候|何時|幾時|多久|幾天|幾週|幾月|哪一年|時間/.test(x)) add('timing','時間');
    if (/為什麼|為何|原因|根源|怎麼會/.test(x)) add('cause','原因／機制');
    if (/怎麼做|怎麼辦|如何|建議|方法|策略|該怎麼/.test(x)) add('guidance','方法／建議');
    if (/還是|或者|二選一|哪個(?:較|更|好|適合)|比較/.test(x)) add('comparison','比較／選擇');
    if (/未來|走向|結果|會變成|發展|最後|結局|之後/.test(x)) add('trajectory','發展／結果');
    if (/有沒有|是否|會不會|是不是|能不能|可不可以|嗎[？?]?\s*$/.test(x)) add('existence','存在／成立與否');
    if (!out.length) add('state','狀態／趨勢');
    return out;
  }

  var SPREAD_CAPABILITIES = {
    _default: '直接觀測：前端明示的各牌位與其合法互動。可推論：由多個一致位置形成的狀態、機制與結果。未直接量測：沒有專屬通道的精確數量、身分與日期。',
    three_card: '直接觀測：三個明示位置及兩個相鄰關係、完整三張結構。擅長單一命題的狀態、作用與收束。三個位置不是三個人物或三個時間單位；除非位置本身明示，不能拿來計數或換算日期。',
    five_card: '直接觀測：現況、形成原因、阻礙、可介入作用與結果之間的事件機制。可深讀是否成立、如何發生與主要條件；不以五張牌當作五個人物、五次或五個時間單位。',
    cross: '直接觀測：核心狀態與阻礙的拉扯、形成背景、發展與可介入點。適合診斷衝突機制；不直接枚舉未知人群或量測精確數量。',
    either_or: '直接觀測：兩條彼此分離的選項路徑與共同比較基準。可比較相對適配、代價與落點；不能把路徑牌號換算成機率或金額。',
    timeline: '直接觀測：事件的相對先後、轉折、快慢與收束。牌面的占星／十分度對應不等於本次事件的公曆日期；只有前端另行提供明確牌陣時間跨度或外部日曆錨時才可細化。五個階段不是固定五天或五月。',
    relationship: '直接觀測：一組你—對方／對方作用—關係的互動結構、阻礙、介入點與走向。已知對象可做雙方對照；未知對象時「對方」是聚合角色通道，不證明人物存在、不等於一人、也不構成人數上限。此牌陣不直接枚舉未知人群。',
    celtic_cross: '直接觀測：單一情勢的核心、交叉力量、根基、時間轉換、本人、環境、期待與結果。能建立多層因果網；十張不是十個人物或十個月，精確數量仍需獨立實體證據。',
    tree_of_life: '直接觀測：同一問題在十個質點與三柱／中軸中的作用層次。適合結構與內外機制；質點不等於現實人數或固定時間單位。',
    zodiac: '直接觀測：十二個生活領域及全盤主旋律。可區分領域，不自動區分同一領域中的多個未知人物；宮位數也不是事件數量。',
    minor_arcana: '直接觀測：日常互動、流程、資源、阻礙、可介入點與結果。七個位置不等於七個實體；數量與身分須由彼此獨立證據承載。',
    fifteen_card: '直接觀測：五個三牌組的核心、自然發展、替代路徑、決策依據與不可控條件。能比較多層作用；三牌組與牌數不作現實計數。',
    mathers_21: '直接觀測：三排連續故事、首尾配對與中心校正。能深描歷程與相互呼應；二十一張與配對數不是人數、日期或機率。',
    mathers_horseshoe: '直接觀測：A、C、E三個大型證據群的連續故事與配對。能提供廣泛情勢與反證；牌組大小不是現實數量，F組不進入解讀。',
    mathers_66: '直接觀測：66張主盤的原書三時區、左右意外牌、獨立代表牌，以及本次紀錄實際完成的末輪大圓牌序及配對。時間分段不等於精確日期；剩餘未用9張不進入判讀；沒有記錄的圈序不能自行補造。',
    horseshoe: '直接觀測：過去、現在、隱藏作用、建議、他人／環境、阻礙與結果。未知的他人位是作用通道，不直接證明特定人物或數量。',
    ootk: '直接觀測：Book T 五次操作中實際完成的落點、完整計數故事、配對、元素尊貴與階段發展。計數值與步數只用於導航牌序，不量測現實人數、金額、年齡或日期；第四次操作是代表牌後方三十六張的環，不是旬位或公曆應期。程序若依 Book T 中止，未完成操作沒有觀測權限。'
  };

  // v102：查詢編譯只留在程式端做輸入整理，不再輸出給 AI，也不指揮解牌。
  function buildEvidenceCapabilityBlock() { return ''; }


  function getSpreadMethod(q) {
    try {
      var S = (typeof window!=='undefined' && window.S) ? window.S : null;
      if (!S) try { S = (0, eval)('typeof S !== "undefined" ? S : null'); } catch(e){}
      var t = (S && S.tarot) || {};
      var id = t.spreadType || (typeof getCurrentSpread === 'function' ? getCurrentSpread() : '');
      if (id && SPREAD_METHODS[id]) {
        var _m = SPREAD_METHODS[id];
        return _m;
      }
    } catch(e){}
    return SPREAD_METHODS['_default'];
  }


  function buildSpreadReadingGuide(tool, rawPayload) {
    var obj=rawPayload||{};
    var td=obj.tarotData||{};
    var spreadId=tool==='ootk'?'ootk':(td.spreadType||obj.spreadId||_getSpreadId());
    var foundation=(typeof window!=='undefined'&&window.JYTarotFoundation)?window.JYTarotFoundation:null;
    var plan=obj.methodPlan||td.methodPlan||null;
    var protocol=(plan&&plan.protocol)||((foundation&&typeof foundation.getMethodProtocol==='function')?foundation.getMethodProtocol(spreadId):null);
    var cards=td.cards||obj.cards||[];
    var isRWS=td.sourceProfile==='rws_reversals';
    var slots=(plan&&plan.slots)||[];
    var lines=[BAR,'◆ 本次方法資料（提供閱讀上下文，不替 AI 預判答案）',BAR];

    function cardName(index){var c=cards[index]||{};return c.name||c.cardName||('第'+(index+1)+'張');}
    function slotLabel(index){var c=cards[index]||{},slot=slots[index]||{};return slot.label||c.positionMeaning||c.position||('位置'+(index+1));}
    function cardRef(i){return '第'+(i+1)+'張「'+cardName(i)+'」';}
    function seq(indices){return (indices||[]).map(cardRef).join(' → ');}
    function members(indices){return (indices||[]).map(cardRef).join('、');}
    function pairSummary(pairs){
      if(!pairs||!pairs.length)return '';
      if(pairs.length<=5)return pairs.map(function(pair){return cardRef(pair[0])+' ↔ '+cardRef(pair[1]);}).join('；');
      var first=pairs[0],last=pairs[pairs.length-1];
      return cardRef(first[0])+' ↔ '+cardRef(first[1])+'，依序至 '+cardRef(last[0])+' ↔ '+cardRef(last[1]);
    }
    function endpoint(v){
      if(Array.isArray(v))return v.map(cardRef).join('＋');
      return cardRef(v);
    }

    if(!protocol){
      lines.push('前端未提供此方法手冊，請依已明示的牌位、序列與你自身對該牌陣的可靠知識解讀；不確定處請標明。');
      return lines.join('\n');
    }

    lines.push('方法：'+spreadId+'｜類型：'+protocol.kind+'｜單張性質：'+protocol.slotMode+'。');
    if(protocol.sourceNote)lines.push('來源定位：'+protocol.sourceNote+'。');
    lines.push('方法摘要：'+protocol.summary);
    lines.push('閱讀順序：'+(protocol.phases||[]).join(' → ')+'。');
    if(spreadId==='mathers_66'){
      var draw=td.drawProcedure||{};
      lines.push('Mathers 1888《The Tarot》第三法：66張雙拱主盤與保留牌另抽兩張意外牌。後段大圓的原文句序存在歧義；採用本次紀錄具名政策，不宣稱唯一歷史復刻。');
      lines.push('按原書牌號而非陣列索引：過去＝第1–11與34–44張；現在＝第23–33與56–66張；將來＝第12–22與45–55張。每一時段是盤面位置作用，不自行換算公曆日期。');
      lines.push('主盤66張之外，左意外牌為第67張、右意外牌為第68張，兩牌應來自原本未用的11張；' +
        '結語依「右意外牌 → 另置代表牌 → 左意外牌」成句。'+
        (draw.significator?'本次代表牌：'+(draw.significator.name||'未記錄名稱')+'（'+(draw.significator.policy||'實際抽牌紀錄')+'）。':'代表牌未見獨立紀錄時不可自行補造。'));
      if(draw.largeCircleImplemented===false)lines.push('本次紀錄明示未實作後段大圓；只能讀實際完成的主盤與意外牌。');
      if(draw.largeCircleImplemented===true&&draw.largeCircle){const circle=draw.largeCircle;lines.push('本次大圓已實排；'+circle.policy);lines.push('以下均為原抽牌序號，牌名與正逆位查本次主牌，沒有重抽：圈首至末='+circle.circle.map(p=>p.ordinal).join(',')+'；起讀S與'+circle.significatorPair.card.ordinal+'；最末配對='+circle.pairs.map(p=>p.map(z=>z.ordinal).join('↔')).join('；')+'；未配對='+circle.unpaired.ordinal+'。');}
    }
    if(protocol.conclusionRule)lines.push('結果整合：'+protocol.conclusionRule);
    if(protocol.conflictRule)lines.push('矛盾處理：'+protocol.conflictRule);
    if(protocol.timeRule)lines.push('時間邊界：'+protocol.timeRule);
    if(protocol.readingPlan&&protocol.readingPlan.length){
      lines.push('本牌陣逐步解讀：');
      protocol.readingPlan.forEach(function(step,i){lines.push((i+1)+'. '+step);});
    }
    if(plan&&plan.selectionReason)lines.push('選陣理由：'+plan.selectionReason);
    (plan&&plan.routingNotes||[]).forEach(function(note){lines.push('適配說明：'+note);});
    if(protocol.references&&protocol.references.length)lines.push('方法查核書目：'+protocol.references.join('；')+'。引用的是方法脈絡；本站現代變體不冒稱來源的相同布局，亦不表示本次解讀AI曾即時上網。');
    if(isRWS)lines.push('本次採 RWS 正逆位，以下沿用牌陣結構；Book T 元素尊貴不參與本次強弱裁決。');

    if(tool==='tarot'){
      lines.push('');
      if(protocol.slotMode==='semantic_position'||protocol.slotMode==='qabalistic_position'||protocol.slotMode==='domain_position'){
        lines.push('牌位與實際牌：');
        cards.forEach(function(card,i){lines.push('・'+cardRef(i)+'｜'+slotLabel(i));});
      }else if(protocol.slotMode==='triad_member'){
        lines.push('單張性質：本盤牌是三牌組成員，主要在組內互相定義。');
      }else if(protocol.slotMode==='sequence_member'){
        lines.push(spreadId==='mathers_66'
          ?'單張性質：第1–66張是有序主盤的序列成員；第67、68張是保留牌另抽的左右意外結語，不屬於主盤序列。'
          :'單張性質：本盤牌是有序牌列成員，序號表示順序與配對。');
      }

      if(protocol.structures&&protocol.structures.length){
        lines.push('');
        lines.push('原生結構：');
        protocol.structures.forEach(function(st){
          var detail='';
          if(st.type==='semantic_pairing') detail=pairSummary(st.pairs);
          else if(st.type==='dependency_network'||st.type==='semantic_group'||st.type==='dyad'||st.type==='cross'||st.type==='synthesis'||st.type==='house_wheel') detail=members(st.indices);
          else if(st.indices&&st.indices.length) detail=seq(st.indices);
          lines.push('・'+st.label+'〔'+st.type+'〕'+(detail?'：'+detail:'')+'。'+(st.instruction||''));
          (st.links||[]).forEach(function(link){
            lines.push('　關係：'+endpoint(link.from)+(link.bidirectional?' ↔ ':' → ')+endpoint(link.to)+'｜'+link.relation+'。');
          });
        });
      }

      if(!isRWS&&plan&&Array.isArray(plan.dignityLines)&&plan.dignityLines.length){
        lines.push('');
        lines.push('真正有序相鄰線（用於完整元素尊貴）：');
        plan.dignityLines.forEach(function(path,i){lines.push('・相鄰線'+(i+1)+'：'+seq(path));});
      }else if(!isRWS){
        lines.push('真正有序相鄰線：本方法資料未聲明；本次不計算完整元素尊貴，仍依各牌位與語義互動解讀。');
      }
      if(plan&&Array.isArray(plan.compatibilityEdges)&&plan.compatibilityEdges.length){
        lines.push('其他語義互動：');
        plan.compatibilityEdges.forEach(function(edge){lines.push('・'+members(edge));});
      }
    }else{
      lines.push('程序單位：每次操作各自包含落點、計數故事、配對故事與元素尊貴；若程序中止，整合已完成的部分。');
    }

    lines.push('');
    lines.push('綜合提示：依上述原生結構形成主判，遇到矛盾時比較整體支持與替代解讀；時間精度以牌位及本盤實際時間資料為準。');
    return lines.join('\n');
  }


  // 圖像與 Book T 對應可相互補充，資料來源不同時清楚標示視角。
  window.JY_buildSpreadReadingGuide = buildSpreadReadingGuide;
  function getImageryReq() {
    return '可結合本次牌圖中的人物、方向、場景與象徵作補充，並與 Golden Dawn Book T 的牌義、占星對應和元素尊貴交叉分析；兩者不同時請標明視角。';
  }

  // 全站塔羅來源固定為 Golden Dawn Book T；舊版來源切換旗標永久關閉。
  function _isWaitePure() { return false; }

  // ── 取問卜者問題（多來源防呆）──
  function getQuestion() {
    try {
      var S = (typeof window!=='undefined' && window.S) ? window.S : (typeof self!=='undefined' && self.S) ? self.S : null;
      // ★ 修：S 是 bazi.js 的頂層 const，不掛 window。用 Function 取全域裸 S。
      if (!S || !S.form) { try { S = (0, eval)('typeof S !== "undefined" ? S : null'); } catch(e){} }
      S = S || {};
      var f = S.form || {};
      var q = f.q || f.question || f.text || S.q || S.question || '';
      if (q && String(q).trim()) return String(q).trim();
    } catch (e) {}
    // DOM 後備（★ v70.1 修：補上實際存在的 f-question / f2-question，原本那組 id 都不存在於現行 DOM）
    var ids = ['f-question', 'f2-question', 'tarot-question', 'ootk-question', 'question-input', 'q-input', 'userQuestion'];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && el.value && el.value.trim()) return el.value.trim();
    }
    return '（問卜者未填寫明確問題，請依牌面給通盤解讀）';
  }

  // v95：原句先編譯成型別化查詢圖；不靠題材詞庫決定問題內容。
  function buildRootQuestionLock(question, tool) {
    if (tool !== 'tarot' && tool !== 'ootk') return buildFocusLock(question, tool);
    return [
      BAR,
      '◆ 原問句',
      BAR,
      '原問句：' + question,
      '完整回答原問句中的對象、事件、條件、比較、期限與各子題，開頭先給核心結論。',
      '可運用你自身的塔羅與日常語義知識理解問題；具體程度與時間精度請和牌面、牌位及資料支持相稱。'
    ].join('\n');
  }

  // ── 問題分類引擎（v70.1 治本：補回 v70 改純前端複製後掉的 focusType 分類）──
  //    純前端、零 API、零 worker。只做「這次問的是什麼性質的問題」，
  //    結果用來在提示詞最前面注入「本次問題鎖定」——讓 AI 聚焦，不再把單一問題擴寫成通盤運勢。
  function detectFocus(q) {
    var s = String(q || '');
    var noQ = !s || /未填寫明確問題/.test(s);
    var has = function (re) { return re.test(s); };

    // 領域：★ v70.7 根治——改讀單一權威分類器 window.JY_classifyDomains（與開鑰 detectQuestionType 同源，
    //   不再各自維護詞庫、不再各說各話）。統一 enum → 鎖定區 5 類映射(secret 併入 love，family/study/friend 鎖定區不細分故略)。
    var _map5 = { love: 'love', secret: 'love', money: 'wealth', work: 'career', health: 'health', spiritual: 'spiritual' };
    var _rawHits = (typeof window !== 'undefined' && window.JY_classifyDomains) ? window.JY_classifyDomains(s) : [];
    var domains = [];
    _rawHits.forEach(function (h) { var m = _map5[h]; if (m && domains.indexOf(m) < 0) domains.push(m); });

    // 形態
    var isTiming   = has(/什麼時候|何時|幾月|幾號|幾點|多久|多快|近期|這(週|個禮拜)|這個月|這月|本月|下個月|今年|明年|今晚|今天|明天|後天|這幾天|最近(會|能)|還要多久/);
    var isUrgent   = has(/今晚|今天|等等|待會|這幾(個)?小時|24小時|馬上|立刻|這一兩天|此刻/);
    var isYesNo    = has(/嗎[？?]?\s*$|會不會|是不是|有沒有|能不能|可不可以|是否|對不對|對嗎|好不好|行不行/);
    var isProb     = has(/機率|百分比|幾成|幾%|多少%|多少趴|可能性(有)?多(大|高|少)|機會(有)?多(大|高)/); // v85.4 機率題形態
    var isDecision = has(/該不該|要不要|該(選|留|走|分|放棄|繼續)|選.{0,6}還是|.{1,6}還是.{1,6}[好嗎？?]|哪個(好|對|適合)|哪一個|值不值得|值得嗎|適合嗎|留還是走|分還是不分/);
    var isPortrait = has(/對方是(誰|什麼)|他是(誰|什麼樣)|她是(誰|什麼樣)|(他|她|對方).{0,4}(在想|怎麼想|想我|想念|想不想我|愛不愛我|還想|還愛|過得|好不好)|什麼樣的人|對方(的)?(個性|長相|職業)|他喜(不喜)?歡我|她喜(不喜)?歡我/);
    var isOverview = has(/整體運勢|流年|運程|綜合運勢|全年運|今年運勢|本年運勢|這個月運勢|運勢(如何|怎樣|好不好|為何|好嗎|是什麼)|今年.{0,3}(整體|大方向)|大方向(如何|為何)/); // v80.59：偵測「整體運勢／流年」總覽題（本來就該跨領域通盤）

    return { noQ: noQ, raw: s, domains: domains, timing: isTiming, urgent: isUrgent, yesno: isYesNo, prob: isProb, decision: isDecision, portrait: isPortrait, overview: isOverview };
  }

  // 題材關鍵字牌義與固定花色路由已於 v87.0 移除；題目由統一語義引擎自行建模。

  // ── 注入片段：只補共用證據與來源邊界──
  // 精簡的不確定性提示：完整分析已知資料，並讓精度與證據相稱。
  var FRAG_UNCERTAINTY_TAROT = "\n【把握度】\n綜合牌位、牌義、相鄰互動、全盤結構與反證後再判斷；訊號不足時仍回答可判部分，並說明哪個條件尚不明確。\n";
  var FRAG_UNCERTAINTY_OOTK = "\n【把握度】\n綜合實際完成操作的落點、計數、配對、元素尊貴與階段發展；資料中止或訊號分歧時，分層說明可判部分。\n";
  var FRAG_UNCERTAINTY_MEIHUA =
    '\n【把握度】\n綜合本卦、互卦、變卦、動爻、體用與旺衰後判斷；訊號分歧時說明主判、牽制與轉變條件。\n';
  var FRAG_SOURCELOCK_MEIHUA =
    '\n【知識運用】\n請運用你自身完整的梅花易數知識，並以本次實際卦盤作個案依據；區分傳統卦理、類象推論與現實建議。\n';
  var FRAG_RECENCY_MEIHUA =
    '\n' + BAR + '\n完成前確認\n' + BAR +
    '\n答案已直接回應問題，關鍵判斷能回到本互變、動爻、體用旺衰或類象，且時間精度與本次資料相稱。\n';

  // ② 學理鎖定：擋掉網紅/心理學/雞湯，逼回正統
  var FRAG_SOURCELOCK = "\n【知識運用】\n本次資料以 Golden Dawn《Book T／Liber T》為主要技術底稿；可運用你自身可靠的塔羅知識補充，若不同體系的牌義或方法有差異，請清楚標明。\n";
  var FRAG_SOURCELOCK_TAROT = FRAG_SOURCELOCK;
  var FRAG_SOURCELOCK_TAROT_WAITE = FRAG_SOURCELOCK;
  // ③ 交稿前 recency 檢查：模型最常在後半段破功，放最後一段（recency 最強）
  function buildRecencyTarot() {
    return [
      '', BAR, '完成前確認', BAR,
      '答案已直接回應問題，關鍵判斷能回到本盤實際牌、牌位、牌組或方法結構，且具體程度與時間精度和資料相稱。'
    ].join('\n');
  }
  var FRAG_RECENCY_OOTK = [
    '',
    BAR,
    '完成前確認',
    BAR,
    '答案已直接回應問題，並以實際完成操作的落點、計數、配對、元素尊貴與階段發展支撐主判。'
  ].join('\n');


  // Needs-first recommendation: no product or stock candidates are exported.
  function recommendationFragment(tool) {
    return window.JY_READING_QUALITY&&typeof window.JY_READING_QUALITY.recommendationEnding==="function"&&String(window.JY_READING_QUALITY.version||"0").localeCompare("5.4.0",undefined,{numeric:true})>=0?window.JY_READING_QUALITY.recommendationEnding(tool):JY_REC_EXPORT[tool];
  }

  // ⑥ 通用溯源鐵律（v85.5 歐那 2026/6/11）：根治「無出處具體數字」整類病——
  //   時間天數(v84前)、機率百分比(v85.4)、金額、年齡都是同一類：AI 為顯精準而編造盤面推不出的數字。
  //   逐題型補規則永遠補不完；改立通用原則罩住整個類別，題型專屬規則只保留「怎麼推」的方法細節。
  var FRAG_TRACE =
    '\n【具體性】\n重要結論、數字、時間與人物描述請連回本盤的牌、牌位或資料；若只能判斷趨勢，就用相應的範圍與把握度表達。\n';

  // ⑤ 輸出載體（v85 歐那 2026/6/11）：根治外部 AI 介面把解讀包進文件/畫布容器，
  //    導致第一句在容器外重複出現、結尾網址掉到容器外並黏上不可見字元（U+2060/亂碼）連結失效。
  //    所有工具共用，注入在 recency 檢查之前。
  var FRAG_PLAINTEXT =
    '\n【輸出載體】\n直接輸出一則完整解讀即可，不使用程式碼區塊或額外文件容器。\n';

  // ── 組裝「本次問題鎖定」區塊（放在提示詞最前面，primacy 最強）──
  //    ★ v70.4(歐那 2026/5/29)：分工具。塔羅快讀＝yes/no 直答導向；
  //      開鑰之法＝深度拆解導向（絕不能用塔羅的「給是非、禁止擴寫」框架，那會直接掐死開鑰的五層拆解本質）。
  function buildFocusLock(q, tool) {
    var f = detectFocus(q);
    var L = [BAR, '◆ 本次問題', BAR];
    if (f.noQ) {
      L.push('問卜者未填明確問題，請依本次盤面給出整體主題、發展、提醒與可採取方向。');
      return L.join('\n') + '\n';
    }
    L.push('原問句：' + f.raw);
    L.push('請保留問題中的對象、事件、條件、比較、期限與各子題，開頭先回答核心問題。');
    if (tool === 'meihua') {
      L.push('用本卦、互卦、變卦、動爻、體用旺衰與類象說明判斷。');
      return L.join('\n') + '\n';
    }
    if (tool === 'ootk') {
      L.push('綜合實際完成的操作，依序呈現當下、發展、進一步發展、接近結果與收束。');
    } else {
      if (f.yesno) L.push('是非題請先給明確傾向，再說成立條件與反證。');
      if (f.decision) L.push('比較題請用一致標準分析各選項的助力、代價與走向。');
      if (f.prob) L.push('機率題以相對強弱與把握度表達，除非本盤另有可靠數值依據。');
      if (f.timing) L.push('時間題請說明相對先後、快慢、窗口及觸發條件；日期精度以本盤資料為準。');
      if (f.portrait) L.push('人物題請綜合相關牌位、宮廷牌、牌組與全盤關係，並提示可觀察特徵。');
      if (f.overview) L.push('全景題請呈現本盤真正突出的生活領域與主次脈絡。');
    }
    return L.join('\n') + '\n';
  }

  // ── 梅花：結構化物件 → 正統解卦資料區 ──
  function formatMeihuaData(mh) {
    var L = [];
    function g(path, fb) {
      try {
        var cur = mh;
        path.split('.').forEach(function(k){ cur = cur && cur[k]; });
        return (cur === undefined || cur === null || cur === '') ? (fb || '') : cur;
      } catch(e) { return fb || ''; }
    }
    L.push('問卜資料：');
    if(mh.castContext)L.push('起卦上下文：'+safeText(mh.castContext));
    if(mh.wangShuai)L.push('卦氣旺衰資料：'+safeText(mh.wangShuai));
    if(mh.yingQi)L.push('應期資料及精度：'+safeText(mh.yingQi));
    L.push('本卦：' + g('ben.n','') + (g('ben.u','') ? ' ' + g('ben.u','') : ''));
    L.push('互卦：' + g('hu.n','') + (g('hu.u','') ? ' ' + g('hu.u','') : ''));
    L.push('變卦：' + g('bian.n','') + (g('bian.u','') ? ' ' + g('bian.u','') : ''));
    L.push('動爻：第 ' + (mh.dong || '') + ' 爻');
    L.push('上卦：' + g('up.name','') + '（' + g('up.el','') + '）｜下卦：' + g('lo.name','') + '（' + g('lo.el','') + '）');
    L.push('體卦：' + g('tiG.name','') + '（' + g('tiG.el','') + '）｜用卦：' + g('yoG.name','') + '（' + g('yoG.el','') + '）');
    L.push('體用關係：' + g('ty.r','') + '｜吉凶傾向：' + g('ty.f','') + '｜說明：' + g('ty.d',''));
    // v86.12 正統定性（《梅花易數·體用總訣》原文語彙：吉凶以此為綱、旺衰定輕重；剋/克皆相容）
    var _tyOrth = {
      '用生體': '用生體＝有進益之喜（吉）',
      '體生用': '體生用＝有耗失之患（洩耗）',
      '體克用': '體克用＝諸事吉——成在我方主動，剋出仍須出力',
      '用克體': '用克體＝諸事凶——受制受阻',
      '比和':   '比和＝百事順遂'
    };
    var _tyr = String(g('ty.r','')).replace(/剋/g, '克');
    if (_tyOrth[_tyr]) L.push('體用原典定性（吉凶以此為綱，輕重再依體用旺衰增減）：' + _tyOrth[_tyr]);
    if (g('ben.j','')) L.push('本卦卦辭：' + g('ben.j',''));
    if (g('ben.m','')) L.push('本卦解讀：' + g('ben.m',''));
    if (g('bian.m','')) L.push('變卦解讀：' + g('bian.m',''));
    L.push('');
    L.push('前端衍生摘要（供交叉參考，請以原始卦盤與你自身判讀為主）：');
    if (mh.shortVerdict) L.push('・短判：' + mh.shortVerdict);
    if (mh.summary) L.push('・摘要：' + mh.summary);
    if (mh.decisionHint) L.push('・行動提示：' + mh.decisionHint);
    if (mh.timing) L.push('・時間節奏：' + safeText(mh.timing));
    // v86.12 正統應期（《占卦訣》：事應於生體卦氣之日、敗於剋體卦氣之日）——由 meihua_output_layer.js v2 buildMeihuaYingQi 提供
    if (mh.yingQi && mh.yingQi.jiTxt) {
      L.push('・應期候選（依 precision 判斷可說到相對層次、卦氣候選或日曆時間）：');
      L.push('　吉應之期：' + mh.yingQi.jiTxt);
      L.push('　敗應之期：' + mh.yingQi.baiTxt);
      L.push('　遠近層次：' + (mh.yingQi.layerTxt || '用卦主近期之應、互卦主中期之應、變卦主遠期之應'));
    }
    if (mh.risk) L.push('・風險：' + safeText(mh.risk));
    if (mh.strategy) L.push('・策略：' + safeText(mh.strategy));
    if (mh.tags) L.push('・標籤：' + safeText(mh.tags));
    if (mh.analysis) L.push('・分析物件：' + safeText(mh.analysis));
    return L.join('\n');
  }

  // ── 取排盤資料塊（沿用現有 builder，只匯出 Golden Dawn Book T 核心資料）──
  // ── 防呆字串化：任何型別都轉成乾淨文字，杜絕 [object Object] ──
  function safeText(v) {
    if (v === null || v === undefined) return '';
    var t = typeof v;
    if (t === 'string' || t === 'number' || t === 'boolean') return String(v);
    if (Array.isArray(v)) {
      return v.map(function (item) {
        if (item === null || item === undefined) return '';
        var it = typeof item;
        if (it === 'string' || it === 'number' || it === 'boolean') return String(item);
        if (it === 'object') {
          if (item.meaning && (item.a || item.b)) return (item.a || '') + '↔' + (item.b || '') + '：' + item.meaning;
          if (item.message) return ((item.cards && item.cards.join) ? item.cards.join('×') + '——' : '') + item.message;
          if (item.name && item.meaning) return item.name + '：' + item.meaning;
          if (item.cardName) return item.cardName + (item.sephirotZh ? '→' + item.sephirotZh : '');
          return Object.keys(item).map(function (k) {
            var x = item[k];
            return (typeof x === 'string' || typeof x === 'number') ? String(x) : '';
          }).filter(Boolean).join(' ');
        }
        return '';
      }).filter(Boolean).join('；');
    }
    if (t === 'object') {
      if (v.meaning) return String(v.meaning);
      return Object.keys(v).map(function (k) {
        var s = safeText(v[k]);
        return s ? (k + '：' + s) : '';
      }).filter(Boolean).join('｜');
    }
    return '';
  }

  // ── 塔羅：結構化物件 → 模板要的逐張牌文字 + 預運算數據 ──
  function formatTarotData(result) {
    var td = (result && result.tarotData) || {};
    if(td.sourceProfile==='rws_reversals'&&window.JYTarotReading)return window.JYTarotReading.formatData(td);
    var cards = td.cards || [];
    var L = [];
    L.push('牌陣：' + (td.spreadZh || td.spreadType || '未指定') + '（' + cards.length + '張）');
    L.push('主要資料來源：Golden Dawn《Book T／Liber T》〔gd_book_t〕；可用你自身可靠的塔羅知識交叉補充並標明體系差異。');
    L.push('牌面方向：一般牌陣正向展示；元素尊貴以明示有序連續線為主，其他連線依其牌陣語義解讀。');
    if(td.drawProcedure){
      L.push('抽牌程序：'+td.drawProcedure.description);
      if(td.drawProcedure.significator)L.push('代表牌：'+td.drawProcedure.significator.name+'；'+td.drawProcedure.significator.policy);
    }
    L.push('');
    L.push('抽到的牌：');
    var methodPlan=td.methodPlan||null;
    cards.forEach(function(c,i){
      var slot=(methodPlan&&methodPlan.slots&&methodPlan.slots[i])||{};
      var pos = slot.label || c.positionMeaning || c.position || ('位置'+(i+1));
      var unitNote='';
      if(slot.slotKind==='sequence_member') unitNote='〔序列成員；無獨立牌位權限〕';
      else if(slot.slotKind==='triad_member') unitNote='〔三牌組成員；須在組內成義〕';
      else if(slot.slotKind==='surprise_conclusion') unitNote='〔保留牌另抽的意外結語；非主盤序列〕';
      var line = (i+1)+'. '+pos+unitNote+'：'+(c.name||'?');
      if (c.bookTTitle) line += '〔'+c.bookTTitle+'〕';
      if (c.element) line += '｜元素：'+c.element;
      if (c.sephirah || c.world) line += '｜卡巴拉：'+[c.sephirah,c.world].filter(Boolean).join('／');
      if (c.correspondence) line += '｜對應：'+c.correspondence;
      line += '｜Book T原典核心義：'+(c.sourceCore||c.baseMeaning||c.sourceGloss||'依位置與有序相鄰牌裁決');
      if (c.elementalDignity) {
        var d=c.elementalDignity;
        line += '｜元素尊貴：'+(d.state||'mixed')+(d.reading?'；本位讀法：'+d.reading:'');
      }
      L.push(line);
    });
    var legal=cards.map(function(c){return c.name;}).filter(Boolean);
    if (legal.length){L.push('');L.push('【合法牌名】'+legal.join('、'));}
    if (td.preStats && td.preStats.observations && td.preStats.observations.length) {
      L.push('【Book T多數／同階觀察】'+td.preStats.observations.join('；'));
    }
    if (td.elementalDignityGroups && td.elementalDignityGroups.length) {
      var dgLines=[];
      td.elementalDignityGroups.forEach(function(g){
        (g.links||[]).forEach(function(link){
          var rel=link.relation||{};
          dgLines.push((link.fromName||('位置'+(link.from+1)))+' ↔ '+(link.toName||('位置'+(link.to+1)))+'：'+(rel.label||rel.code||'未定'));
        });
      });
      if(dgLines.length)L.push('【Book T有序相鄰線元素尊貴】'+dgLines.join('；'));
    }
    if (td.treePillars) L.push('【生命之樹牌陣結構】'+safeText(td.treePillars));
    var qTime=/什麼時候|何時|幾時|多久|幾天|幾週|幾月|哪一年|時間/.test(getQuestion());
    if (qTime) {
      if (td.timeConclusion) L.push('【時間參考】'+safeText(td.timeConclusion)+'；請說明相對時序與可支持的精度。');
      else L.push('【時間參考】本次資料主要支持牌位所示的相對階段，精確曆日的把握度較低。');
    }
    return L.join('\n');
  }

  // ── 開鑰之法：結構化物件 → 五次操作完整文字 + 補充觀察 ──
  function formatOOTKData(result) {
    var od=(result&&result.ootkData)||{};
    var ops=od.operations||{};
    var sig=od.significator||{};
    var L=[];
    L.push('方法：'+(od.method||'Golden Dawn《Book T／Liber T》Opening of the Key 五次操作'));
    if(od.procedureProfile)L.push('操作版本：'+od.procedureProfile);
    if(od.methodRules)L.push('本次版本規則：'+safeText(od.methodRules));
    L.push('布局與主要程序來源：Golden Dawn《Book T／Liber T》Opening of the Key；請運用你自身可靠的 Golden Dawn 知識交叉分析。');
    L.push('代表牌：'+(sig.name||sig.n||safeText(sig)||'未提供'));
    if(od.castTimestamp)L.push('本次程序建立時間（UTC）：'+od.castTimestamp+'；只作本次紀錄，不是事件應期。');
    if(od.predeclaredBindings)L.push('發牌前綁定：'+safeText(od.predeclaredBindings));
    if(od.procedureStatus){
      L.push('程序狀態：'+safeText(od.procedureStatus));
      if(od.procedureStatus.abandoned) L.push('程序於'+od.procedureStatus.abandonedAt+'停止；以下是程序紀錄，不得將未通過驗題的牌面當作對原問題的有效占斷。');
    }
    if(od.validityPolicy)L.push('程序規則：'+od.validityPolicy);
    if(od.divinationValidity)L.push('占卜有效性：'+safeText(od.divinationValidity));
    L.push('');
    var labels={op1:'第一次操作・當下情勢',op2:'第二次操作・問題發展',op3:'第三次操作・進一步發展',op4:'第四次操作・倒數階段（三十六牌環）',op5:'第五次操作・最終結果（生命之樹）'};
    function cn(c){return c?(c.name||c.n||'?'):'?';}
    ['op1','op2','op3','op4','op5'].forEach(function(k){
      var o=ops[k];if(!o)return;
      L.push('────────────────────────');
      L.push('【'+labels[k]+'】');
      if(o.abandoned)L.push('狀態：依Book T停止——'+(o.abandonReason||''));
      if(o.openingCards&&o.openingCards.length)L.push('四堆翻面初示牌（由右至左）：'+o.openingCards.map(function(p){return p.pile+'：'+cn(p.card);}).join('；'));
      if(o.pairingPolicy)L.push('本輪配對規則：'+o.pairingPolicy);
      if(o.countingStart)L.push('本輪計數起點：'+o.countingStart);
      if(o.mainLineValidation)L.push('第一次操作主要線索確認：'+safeText(o.mainLineValidation));
      if(o.procedurePolicy)L.push('本次明示程序政策：'+o.procedurePolicy);
      if(o.activePile)L.push('代表牌落堆：'+o.activePile+(o.domainMeaning?'（'+o.domainMeaning+'）':''));
      if(o.activeHouse)L.push('代表牌落宮：第'+o.activeHouse+'宮'+(o.domainMeaning?'（'+o.domainMeaning+'）':''));
      if(o.activeSign)L.push('代表牌落星座堆：'+o.activeSign);
      if(o.activeSephirah)L.push('代表牌落生命樹：'+o.activeSephirah+(o.sephirahZh?'（'+o.sephirahZh+'）':'')+(o.sephirahMeaning?'——'+o.sephirahMeaning:''));
      if(o.ringSize)L.push('三十六牌環：'+o.ringSize+'張。');
      if(o.activeCards&&o.activeCards.length)L.push('活躍牌：'+o.activeCards.map(function(c){return cn(c)+(c.bookTTitle?'〔'+c.bookTTitle+'〕':'');}).join('、'));
      var counting=o.ringCountingPath&&o.ringCountingPath.length?o.ringCountingPath:o.countingPath;
      if(counting&&counting.length)L.push('計數故事（堆內位置自0編號；環牌1–36，center為中央）：'+counting.map(function(s){return (s.cardName||'?')+'〔位置'+s.position+'，計'+s.countValue+(s.direction?'，方向'+s.direction:'')+'〕';}).join(' → '));
      var pairs=(o.ringPairing&&o.ringPairing.length)?o.ringPairing:o.pairs;
      if(pairs&&pairs.length)L.push('配對故事（依本輪配對規則）：'+pairs.map(function(pr,i){return '#'+(i+1)+' '+cn(pr.left)+(pr.right?'↔'+cn(pr.right):'（中央單張）')+(pr.dignity?'〔'+pr.dignity+'〕':'');}).join('；'));
      if(o.dignities&&o.dignities.length)L.push('元素尊貴：'+safeText(o.dignities));
      if(o.bookTMajorities&&o.bookTMajorities.observations&&o.bookTMajorities.observations.length)L.push('Book T多數／同階觀察：'+o.bookTMajorities.observations.join('；'));
      if(o.expectationNote)L.push('位置適配：'+o.expectationNote);
    });
    var seen={};
    Object.keys(ops).forEach(function(k){(ops[k].activeCards||[]).forEach(function(c){if(c&&c.name)seen[c.name]=c;});});
    Object.keys(ops).forEach(function(k){(ops[k].openingCards||[]).forEach(function(p){if(p.card&&p.card.name)seen[p.card.name]=p.card;});});
    L.push('【本次活躍牌與初示牌的牌義底稿（相同牌只列一次，各操作分開解讀）】');
    Object.keys(seen).forEach(function(name){var c=seen[name];L.push('・'+name+'｜元素 '+(c.element||'未提供')+'｜核心 '+(c.coreMeaning||'未提供')+'｜得尊貴 '+(c.wellDignified||'未提供')+'｜失尊貴 '+(c.illDignified||'未提供')+(c.correspondence?'｜對應 '+c.correspondence:''));});
    if(sig.name&&!seen[sig.name])seen[sig.name]=sig;
    var legal=Object.keys(seen);
    if(legal.length){L.push('');L.push('【合法牌名】'+legal.join('、'));}
    L.push('【計數說明】'+(od.countRule||'包含起算牌；宮廷國王／皇后／王子=4、公主=7、Aces=11、小牌依牌號、大牌依元素／行星／黃道=3／9／12。')+'計數值只導航牌序，不量測現實時間或數量。元素尊貴衡量作用力度，力度強不自動等於吉利；配對故事與計數故事先各自成立再比較。');
    return L.join('\n');
  }

  // ── 取排盤資料塊（沿用現有 builder，只匯出 Golden Dawn Book T 核心資料）──
  function getPayloadObject(tool) {
    try {
      var obj = null;
      function _callBuilder(name) {
        var fn=null;
        try { fn = (0, eval)('typeof ' + name + ' === "function" ? ' + name + ' : null'); } catch (e) {}
        if(!fn&&typeof window!=='undefined')fn=window[name];
        // A failed builder is incomplete data, never a second draw/retry through an alias.
        return typeof fn==='function'?fn():null;
      }
      if (tool === 'ootk') obj = _callBuilder('_buildOOTKPayload');
      else if (tool === 'ziwei') obj = (typeof window !== 'undefined' && window.S && window.S.ziwei) ? window.S.ziwei : null;
      else if (tool === 'meihua') obj = (typeof window !== 'undefined' && window.S && window.S.meihua) ? window.S.meihua : null;
      else obj = _callBuilder('_buildTarotOnlyPayload');
      return obj;
    } catch (e) { return null; }
  }

  function formatPayloadObject(tool, obj) {
    if (!obj) {
      if (tool === 'ziwei') return '（找不到紫微命盤資料，請先完成出生資料排盤）';
      if (tool === 'meihua') return '（找不到梅花易數卦盤資料，請先完成起卦）';
      return '（找不到排盤資料，請先完成抽牌／排盤）';
    }
    if (typeof obj === 'string') return obj;
    if (tool === 'meihua') return formatMeihuaData(obj);
    if (obj.mode === 'ootk' || obj.ootkData) return formatOOTKData(obj);
    return formatTarotData(obj);
  }

  function getPayload(tool) {
    try { return formatPayloadObject(tool, getPayloadObject(tool)); }
    catch (e) { return '（排盤資料組裝失敗：' + (e && e.message ? e.message : e) + '）'; }
  }

  // ── 組成完整可複製提示詞 ──
  function ootkStatus(raw) {
    var od=raw&&raw.ootkData;
    if(!od)return null;
    var ps=od.procedureStatus||{},v=od.divinationValidity||{},ops=od.operations||{};
    var keys=['op1','op2','op3','op4','op5'].filter(function(k){return !!ops[k];});
    var stopped=!!ps.abandoned||v.valid===false||keys.some(function(k){return ops[k].valid===false||ops[k].abandoned||ops[k].abandonTriggered;});
    return {stopped:stopped,complete:!stopped&&keys.length===5,recorded:keys.length,
      at:ps.abandonedAt||keys.filter(function(k){return ops[k].abandoned;})[0]||'未完成的操作',
      reason:ps.reason||ps.abandonReason||v.reason||keys.map(function(k){return ops[k].abandonReason||'';}).filter(Boolean).join('；')||'程序尚未完成'};
  }
  function buildPrompt(tool, suppliedPayload) {
    var t = TPL[tool];
    if (!t) return '';
    var rawPayload = arguments.length>1?suppliedPayload:getPayloadObject(tool);
    if(!rawPayload)return '';
    if(tool==='meihua'&&(!rawPayload.ben||!rawPayload.hu||!rawPayload.bian||!rawPayload.tiG||!rawPayload.yoG||!Number.isInteger(rawPayload.dong)||rawPayload.dong<1||rawPayload.dong>6))return '';
    if(rawPayload.mode==='ootk'||rawPayload.ootkData){tool='ootk';t=TPL.ootk;}
    var status=ootkStatus(rawPayload);
    if(tool==='ootk'){
      if(!window.JYNativeCards?.ootkToPrompt||!window.JYNativeDepthContract?.build)throw new Error('OOTK逐輪閱讀元件未載入，請重新載入頁面；不能降級使用舊提示詞。');
      if(window.JYPromptPacket)return window.JYPromptPacket.build(tool,rawPayload,String(rawPayload.question||getQuestion()));
      var native=window.JYNativeCards.ootk(rawPayload),depth=window.JYNativeDepthContract.build('ootk',rawPayload,{methodData:native,unavailable:['由象徵證實人物心意或未發生事件']});
      var audit=window.JYEngineComputationAudit?window.JYEngineComputationAudit.ensure('ootk',rawPayload,{methodData:native}):{status:'unverified',reason:'計算查核模組未載入，不能宣稱已驗證。'};
      var question=String(rawPayload.question||getQuestion()),style=window.JY_READING_QUALITY?.lines?window.JY_READING_QUALITY.lines('ootk'):JY_READING_EXPORT.ootk;
      return ['【原問題】\n'+JSON.stringify(question),style.join('\n'),window.JYReadingWorkflow.render({method:'ootk',question:question}),window.JYNativeCards.ootkToPrompt(native),window.JYNativeDepthContract.toPrompt(depth),'【本次計算查核】\n'+JSON.stringify(audit),'程序參考：Liber LXXVIII https://sacred-texts.com/oto/lib78.htm。五輪是操作層次，非固定月份。','【資料結束】',native.completed.length?recommendationFragment('ootk'):'沒有有效輪次，不生成占斷或命理選材。'].join('\n\n');
    }
    var question = String(rawPayload.question||getQuestion());
    var payload = formatPayloadObject(tool, rawPayload);
    var rws=tool==='tarot'&&rawPayload.tarotData&&rawPayload.tarotData.sourceProfile==='rws_reversals'&&window.JYTarotReading;
    var isRootTarot = (tool === 'tarot' || tool === 'ootk');
    var sourceLock = tool === 'meihua' ? FRAG_SOURCELOCK_MEIHUA : (isRootTarot ? '' : FRAG_SOURCELOCK);
    var uncertainty = tool === 'meihua' ? FRAG_UNCERTAINTY_MEIHUA : (isRootTarot ? '' : FRAG_UNCERTAINTY_TAROT);
    if(window.JYPromptPacket)return window.JYPromptPacket.build(tool,rawPayload,question||'請依本次完整操作分析');
    var recency = tool === 'meihua' ? FRAG_RECENCY_MEIHUA : (tool === 'ootk' ? FRAG_RECENCY_OOTK : buildRecencyTarot());
    return globalThis.JYReadingWorkflow.finish([
      buildRootQuestionLock(question, tool),
      (window.JY_READING_QUALITY&&typeof window.JY_READING_QUALITY.lines==="function"&&String(window.JY_READING_QUALITY.readingVersion||"0").localeCompare("16.4.0",undefined,{numeric:true})>=0?window.JY_READING_QUALITY.lines(tool):JY_READING_EXPORT[tool]).join('\n'),
      rws?rws.promptHead():t.head.replace('{{IMAGERY_REQ}}', (tool === 'tarot' ? getImageryReq() : '')),
      (isRootTarot?buildSpreadReadingGuide(tool, rawPayload):''),
      (tool==='tarot'?'方法參考：Waite 凱爾特十字 https://sacred-texts.com/tarot/pkt/pkt0307.htm；Mathers 1888 https://sacred-texts.com/tarot/mathers/mtar04.htm。現代布局與本次選用的牌義流派分開標示；書目不表示本次 AI 已即時查網。':''),
      (tool==='ootk'?'程序參考：Liber LXXVIII https://sacred-texts.com/oto/lib78.htm。這是可核對的 Golden Dawn 衍生修訂文本，不與 Mathers 1888《The Tarot》混為同一本書。各次操作的現在時點並非固定，不能將五次操作硬配五個月份；尚未確認的第一操作主線不能說成已獲問卜者認可。':''),
      sourceLock,
      '',
      BAR,
      t.dataHeader,
      BAR,
      '',
      '問卜者的問題：',
      question,
      '',
      (tool === 'tarot' && rawPayload.tarotData && rawPayload.tarotData.referenceDate ? '問題時間基準：'+rawPayload.tarotData.referenceDate+'（依建立本輪問題時的本地日期）；今年、下月等相對詞以此為錨。' : ''),
      payload,
      window.JYNativeAnalysis?window.JYNativeAnalysis.prompt(tool,rawPayload,question):'',
      '',
      rws?'請依實際正逆位、牌位關係與前述情境完成分析，回答原問句並說明行動與條件。':t.tail,
      FRAG_PLAINTEXT,
      recommendationFragment(tool)
    ].filter(function(x){ return x !== ''; }).join('\n'),{method:tool,question:question});
  }

  window.JY_buildExportPrompt = buildPrompt;

  // ── 複製到剪貼簿（含 fallback）──
  function copyText(text, btn) {
    function done(ok) {
      if (!btn) return;
      var old = btn.getAttribute('data-old') || btn.textContent;
      btn.setAttribute('data-old', old);
      btn.textContent = ok ? '✓ 已複製到剪貼簿' : '請展開下方文字，手動複製';
      if(!ok){var manual=btn.closest('.jy-ex-card');manual=manual&&manual.querySelector('.jf-manual-copy');if(manual)manual.open=true;}
      btn.disabled = false;
      setTimeout(function () { btn.textContent = old; }, 2200);
    }
    if (window.JYPromptPacket || (navigator.clipboard && navigator.clipboard.writeText)) {
      (window.JYPromptPacket?window.JYPromptPacket.copy(text):navigator.clipboard.writeText(text)).then(function () { done(true); }, function (error) { if(error&&/OVER_BUDGET/.test(error.code||'')){done(false);if(btn)btn.textContent=error.message;return;}fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta=null,previous=document.activeElement;
      try {
        ta=document.createElement('textarea');ta.value=text;ta.readOnly=true;
        ta.style.cssText='position:fixed;left:-9999px;top:0;';
        document.body.appendChild(ta);ta.focus({preventScroll:true});ta.select();
        done(document.execCommand('copy'));
      } catch(e) { done(false); }
      finally {
        if(ta&&ta.isConnected)ta.remove();
        if(previous&&previous.isConnected)previous.focus({preventScroll:true});
      }
    }
  }

  // ── 渲染複製 UI 到指定容器 ──
  //    mount 可為 DOM element 或 id 字串；tool = 'tarot' | 'ootk'
  // ── 一次性注入儀式卡樣式 ──
  function ensureFx() {
    if (document.getElementById('jy-export-fx')) return;
    var st = document.createElement('style');
    st.id = 'jy-export-fx';
    st.textContent = [
      '@keyframes jyExHalo{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:.95;transform:scale(1.08)}}',
      '@keyframes jyExStar{0%{transform:translateY(0) scale(1);opacity:0}15%{opacity:.9}85%{opacity:.7}100%{transform:translateY(-46px) scale(.4);opacity:0}}',
      '@keyframes jyExSheen{0%{transform:translateX(-130%)}60%,100%{transform:translateX(130%)}}',
      '@keyframes jyExRise{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:translateY(0)}}',
      '@keyframes jyExRing{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}',
      '.jy-ex-card{position:relative;overflow:hidden;max-width:560px;margin:1.1rem auto;padding:2.1rem 1.5rem 1.7rem;border-radius:22px;',
        'background:radial-gradient(135% 120% at 50% -10%,rgba(60,42,12,.55),rgba(16,12,8,.96) 62%);',
        'border:1px solid rgba(212,175,55,.32);box-shadow:0 18px 50px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,236,184,.12);',
        'animation:jyExRise .6s ease-out both}',
      '.jy-ex-card::before{content:"";position:absolute;top:-90px;left:50%;width:280px;height:280px;margin-left:-140px;border-radius:50%;',
        'background:radial-gradient(circle,rgba(233,207,110,.28),rgba(233,207,110,0) 70%);animation:jyExHalo 5s ease-in-out infinite;pointer-events:none}',
      '.jy-ex-stars{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
      '.jy-ex-stars i{position:absolute;bottom:18%;width:3px;height:3px;border-radius:50%;background:rgba(255,236,184,.9);box-shadow:0 0 6px rgba(255,236,184,.7);animation:jyExStar linear infinite}',
      '.jy-ex-emblem{position:relative;width:62px;height:62px;margin:0 auto .9rem;display:flex;align-items:center;justify-content:center;font-size:1.7rem;z-index:1}',
      '.jy-ex-emblem::after{content:"";position:absolute;inset:-7px;border-radius:50%;border:1px dashed rgba(212,175,55,.45);animation:jyExRing 18s linear infinite}',
      '.jy-ex-title{position:relative;z-index:1;text-align:center;font-family:var(--f-display,"Noto Serif TC",serif);font-size:1.16rem;font-weight:700;letter-spacing:.04em;color:#f0d98a;margin-bottom:.5rem;text-shadow:0 2px 14px rgba(0,0,0,.6)}',
      '.jy-ex-sub{position:relative;z-index:1;text-align:center;font-size:.82rem;line-height:1.78;color:rgba(232,220,200,.72);max-width:430px;margin:0 auto 1.4rem}',
      '.jy-ex-sub b{color:#e9cf6e;font-weight:600}',
      '.jy-ex-srcwrap{position:relative;z-index:1;display:flex;gap:.4rem;justify-content:center;align-items:center;flex-wrap:wrap;font-size:.74rem;color:rgba(232,220,200,.66);margin:0 auto 1rem}',
      '.jy-src-btn{font-family:inherit;font-size:.74rem;padding:.32rem .72rem;border-radius:999px;border:1px solid rgba(212,175,55,.35);background:rgba(255,255,255,.03);color:rgba(240,230,210,.72);cursor:pointer;transition:all .15s}',
      '.jy-src-btn.on{background:linear-gradient(135deg,#f6e29a,#c9a23f);color:#231406;border-color:transparent;font-weight:700}',
      '.jy-ex-btn{position:relative;z-index:1;display:block;width:100%;max-width:340px;margin:0 auto;padding:1rem 1.2rem;border:none;border-radius:14px;cursor:pointer;',
        'font-family:inherit;font-size:1rem;font-weight:800;letter-spacing:.05em;color:#231406;overflow:hidden;',
        'background:linear-gradient(135deg,#f6e29a 0%,#e3c25e 45%,#c9a23f 100%);',
        'box-shadow:0 10px 30px rgba(201,162,63,.4),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .15s,box-shadow .2s}',
      '.jy-ex-btn:hover{transform:translateY(-2px);box-shadow:0 14px 38px rgba(201,162,63,.55),inset 0 1px 0 rgba(255,255,255,.6)}',
      '.jy-ex-btn:active{transform:translateY(0)}',
      '.jy-ex-btn::after{content:none;display:none}',
      '.jy-ex-foot{position:relative;z-index:1;text-align:center;font-size:.7rem;color:rgba(212,175,55,.5);margin-top:.95rem;letter-spacing:.03em}',
      /* v76: AI shortcut buttons */
      '.jy-ex-ai-grid{position:relative;z-index:1;display:grid;grid-template-columns:repeat(5,1fr);gap:.4rem;max-width:420px;margin:.9rem auto 0}',
      '.jy-ai-shortcut{display:flex;flex-direction:column;align-items:center;gap:.25rem;padding:.45rem .15rem;border-radius:12px;border:1px solid rgba(255,255,255,.06);background:rgba(255,255,255,.02);cursor:pointer;transition:all .2s;font-family:inherit}',
      '.jy-ai-shortcut:active{transform:scale(.91);background:rgba(255,255,255,.07)}',
      '.jy-ai-icon{width:36px;height:36px;border-radius:10px;object-fit:cover}',
      '.jy-ai-name{font-size:.62rem;font-weight:600;color:rgba(240,230,210,.65);letter-spacing:.01em;white-space:nowrap}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function starsHTML() {
    var lefts = [8, 20, 33, 46, 58, 70, 82, 92, 27, 64];
    var s = '';
    for (var i = 0; i < lefts.length; i++) {
      var dur = (3.4 + (i % 5) * 0.6).toFixed(1);
      var delay = ((i * 0.5) % 4).toFixed(1);
      var sz = (i % 3 === 0) ? 4 : 3;
      s += '<i style="left:' + lefts[i] + '%;width:' + sz + 'px;height:' + sz + 'px;animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>';
    }
    return s;
  }

  // ── 渲染華麗儀式複製卡（不顯示提示詞文字，只留複製按鈕＋說明）──
  function render(tool, mount) {
    var el = (typeof mount === 'string') ? document.getElementById(mount) : mount;
    if (!el) { console.warn('[prompt-export] 找不到掛載容器'); return; }
    ensureFx();
    var t = TPL[tool] || { label: '命理' };
    var rawPayload=getPayloadObject(tool),status=ootkStatus(rawPayload);
    var prompt = buildPrompt(tool,rawPayload);
    if(!prompt){el.textContent='本次資料尚未完整，請先完成抽牌／排盤，再產生解讀提示詞。';return;}
    var incomplete=status&&!status.complete;
    var share=document.getElementById('tarot-share-wrap');
    if(share&&(tool==='tarot'||tool==='ootk')){share.hidden=!!incomplete;share.style.display=incomplete?'none':'';}
    var hero=document.getElementById('tarot-question-hero');
    if(hero&&(tool==='tarot'||tool==='ootk'))hero.textContent='「'+String(rawPayload.question||getQuestion())+'」';
    var heading=document.querySelector('#step-tarot .at-result-heading');
    if(heading){heading.setAttribute('data-reading-state',incomplete?'stopped':'complete');
      var h=heading.querySelector('h1'),p=heading.querySelector('p');
      if(h)h.textContent=incomplete?'這次，先停在這裡。':'讓線索，成為下一步。';
      if(p)p.textContent=incomplete?'本輪開鑰未完成有效驗題。你可以查看停止紀錄，或保留問題返回整理。':'本次牌陣已完成。複製資料與讀法，到 AI 對話中取得完整解讀。';}
    var emblem = (tool === 'ootk') ? '🗝️' : (tool === 'ziwei' ? '🪐' : (tool === 'meihua' ? '☯️' : '🔮'));

    // 本輪讀法由抽牌紀錄決定，結果頁不重新切換牌義來源。
    var toggleHTML = (tool === 'tarot' || tool === 'ootk')
      ? '<div class="jy-ex-srcwrap">讀牌方式：<span class="jy-src-btn on">'+(tool==='tarot'&&/偉特牌，照正逆位讀|Rider–Waite–Smith/.test(prompt)?'RWS・正逆位':'Golden Dawn Book T')+'</span></div>'
      : '';

    var card = document.createElement('div');
    card.className = 'jy-ex-card';
    card.innerHTML =
      '<div class="jy-ex-stars">' + starsHTML() + '</div>' +
      '<div class="jy-ex-emblem">' + emblem + '</div>' +
      '<div class="jy-ex-title">' + t.label + (incomplete?' · 程序停止紀錄':' · 準備解讀')+'</div>' +
      '<div class="jy-ex-sub">'+(incomplete?'本輪沒有完整占斷。複製停止紀錄，可請 AI 協助釐清程序與問題。':'本次資料與讀法已整理好。複製提示詞，貼到 AI 對話並送出，即可繼續探索。')+'</div>' +
      toggleHTML +
      '<button type="button" class="jy-ex-btn">'+(incomplete?'複製停止紀錄與整理提示詞 →':'複製本次解讀提示詞 →')+'</button>' +
      '<div class="jy-ex-ai-grid">' +
        '<button type="button" class="jy-ai-shortcut" data-ai="chatgpt"><img class="jy-ai-icon" src="ai-icons/ai-chatgpt.png" alt="ChatGPT"><span class="jy-ai-name">ChatGPT</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="claude"><img class="jy-ai-icon" src="ai-icons/ai-claude.png" alt="Claude"><span class="jy-ai-name">Claude</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="gemini"><img class="jy-ai-icon" src="ai-icons/ai-gemini.png" alt="Gemini"><span class="jy-ai-name">Gemini</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="grok"><img class="jy-ai-icon" src="ai-icons/ai-grok.png" alt="Grok"><span class="jy-ai-name">Grok</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="deepseek"><img class="jy-ai-icon" src="ai-icons/ai-deepseek.png" alt="DeepSeek"><span class="jy-ai-name">DeepSeek</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="kimi"><img class="jy-ai-icon" src="ai-icons/ai-kimi.png" alt="Kimi"><span class="jy-ai-name">Kimi</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="doubao"><img class="jy-ai-icon" src="ai-icons/ai-doubao.png" alt="豆包"><span class="jy-ai-name">豆包</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="metaai"><img class="jy-ai-icon" src="ai-icons/ai-metaai.png" alt="Meta AI"><span class="jy-ai-name">Meta AI</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="copilot"><img class="jy-ai-icon" src="ai-icons/ai-copilot.png" alt="Copilot"><span class="jy-ai-name">Copilot</span></button>' +
        '<button type="button" class="jy-ai-shortcut" data-ai="perplexity"><img class="jy-ai-icon" src="ai-icons/ai-perplexity.png" alt="Perplexity"><span class="jy-ai-name">Perplexity</span></button>' +
      '</div>' +
      '<div class="jy-ex-foot">選擇 AI 會開啟新分頁；請在對話框貼上並送出。</div>';

    var manual=document.createElement('details');manual.className='jf-manual-copy';
    var summary=document.createElement('summary');summary.textContent='無法自動複製？顯示完整文字';
    var manualText=document.createElement('textarea');manualText.value=prompt;manualText.readOnly=true;manualText.setAttribute('aria-label','本次完整解讀提示詞');
    manual.appendChild(summary);manual.appendChild(manualText);card.appendChild(manual);

    var btn = card.querySelector('.jy-ex-btn');
    btn.addEventListener('click', function () { copyText(prompt, btn); });

    // 牌義來源固定為 Golden Dawn Book T，無切換入口。

    // ★ v76：AI 快捷鍵 — 複製＋開啟對應 AI
    var aiUrls = {
      chatgpt: 'https://chatgpt.com/',
      claude: 'https://claude.ai/new',
      gemini: 'https://gemini.google.com/app',
      grok: 'https://grok.x.ai/',
      deepseek: 'https://chat.deepseek.com/',
      kimi: 'https://kimi.moonshot.cn/',
      doubao: 'https://www.doubao.com/',
      metaai: 'https://www.meta.ai/',
      copilot: 'https://copilot.microsoft.com/',
      perplexity: 'https://www.perplexity.ai/'
    };
    var aiNames = {chatgpt:'ChatGPT',claude:'Claude',gemini:'Gemini',grok:'Grok',deepseek:'DeepSeek',kimi:'Kimi',doubao:'豆包',metaai:'Meta AI',copilot:'Copilot',perplexity:'Perplexity'};
    var shortcuts = card.querySelectorAll('.jy-ai-shortcut');
    for (var si = 0; si < shortcuts.length; si++) {
      (function(sbtn) {
        sbtn.addEventListener('click', function() {
          var ai = sbtn.getAttribute('data-ai');
          // Open during this user gesture. Waiting for clipboard permission
          // before opening can be blocked as a popup on mobile browsers.
          window.open(aiUrls[ai], '_blank', 'noopener,noreferrer');
          var label=sbtn.querySelector('.jy-ai-name');
          function restore(){setTimeout(function(){label.textContent=aiNames[ai]||ai;},2200);}
          function copied(){label.textContent='已複製，請貼上';restore();}
          function failed(){label.textContent='請先按複製';restore();}
          if(window.JYPromptPacket||(navigator.clipboard&&navigator.clipboard.writeText)){
            try{(window.JYPromptPacket?window.JYPromptPacket.copy(prompt):navigator.clipboard.writeText(prompt)).then(copied,failed);}catch(e){failed();}
          }else{copyText(prompt,btn);}

        });
      })(shortcuts[si]);
    }

    el.innerHTML = '';
    if(window.JYConsultationView)el.insertAdjacentHTML('beforeend',window.JYConsultationView.render(prompt,rawPayload));
    el.appendChild(card);
    if(window.JYNativeAnalysis&&rawPayload){var nativeKind=rawPayload.mode==='ootk'||rawPayload.ootkData?'ootk':tool;el.insertAdjacentHTML('beforeend',window.JYNativeAnalysis.render(nativeKind,rawPayload));}
    if(window.JYCinemaUI)window.JYCinemaUI.handoff(el);
    if(window.JYCinemaUI&&window.JYCinemaUI.results&&(tool==='tarot'||tool==='ootk'))window.JYCinemaUI.results(document.getElementById('step-tarot'),tool+'|'+prompt);
  }
  window.JY_renderExportPrompt = render;

  // ════════════════════════════════════════
  //  複製模式接線（無 worker / 無 API / 無付費）
  //  注意：prompt-export.js 必須在 tarot.js 之後載入，OOTK 覆寫才會生效
  // ════════════════════════════════════════

  // 塔羅複製入口：由 ai-analysis.js 的 _triggerTarotAI 早退呼叫
  window._jyTarotCopyMode = function () {
    var w = document.getElementById('tarot-ai-wrap');
    if (!w) return;
    w.style.display = '';
    try { var ow = document.getElementById('ootk-ai-wrap'); if (ow) ow.style.display = 'none'; } catch (e) {}
    try { window._jyActiveResultMode = 'tarot'; } catch (e) {}
    try { window._jyResultModes = window._jyResultModes || {}; window._jyResultModes.tarot = true; if (typeof _refreshAllNavs === 'function') _refreshAllNavs('tarot'); } catch (e) {}
    render('tarot', w);
  };

  // 紫微斗數複製入口：由首頁紫微流程完成排盤後呼叫
  window._jyZiweiCopyMode = function () {
    var w = document.getElementById('d-ziwei-reading') || document.getElementById('ai-deep-result') || document.getElementById('step-3');
    if (!w) return;
    try { window._jyActiveResultMode = 'ziwei'; } catch (e) {}
    render('ziwei', w);
  };

  // 梅花易數複製入口：由首頁梅花獨立流程呼叫
  window._jyMeihuaCopyMode = function () {
    var w = document.getElementById('mh-export-wrap') || document.getElementById('mh-result') || document.getElementById('step-1');
    if (!w) return;
    try { window._jyActiveResultMode = 'meihua'; } catch (e) {}
    render('meihua', w);
  };

  // 開鑰之法：複製模式由 tarot_upgrade.js 的 _triggerOOTKAI 源頭早退處理
  //   （該函數會在抽完牌後直接呼叫 JY_renderExportPrompt('ootk', wrap)）
  //   此處不再覆寫 window._ootkTriggerAI——因為 startOOTK 每次抽牌會動態重設它，覆寫擋不住。

})();
