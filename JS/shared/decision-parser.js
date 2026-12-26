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
if (typeof module === 'object' && module.exports) module.exports = classifyDecisionQuestion;
