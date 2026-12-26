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
