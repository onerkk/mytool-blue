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
if(typeof module!=='undefined'&&module.exports)module.exports={jyQuestionProfile:jyQuestionProfile};
