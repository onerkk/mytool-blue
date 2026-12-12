// Canonical source, embedded in both independent readers by build-decision-parser.cjs.
// This is a conservative language parser, not a claim that keywords understand every question.
function classifyDecisionQuestion(question) {
  var raw = String(question || '').trim();
  function result(kind, left, right, reason, options) {
    return {kind:kind, left:left || null, right:right || null, source:raw, reason:reason || '', options:options || null};
  }
  function clean(value, first) {
    var s = String(value || '').trim().replace(/^[，,：:\s]+|[，,。？?！!；;\s]+$/g, '');
    s = s.replace(/(?:[，,]\s*)?(?:哪一個|哪個|何者)(?:比較|較|更)?(?:適合(?:我|我們)?|好|有利|可行|值得).*$/, '');
    s = s.replace(/(?:比較|較|更)(?:適合(?:我|我們)?|好|有利|可行|值得)(?:嗎|呢)?$/, '').replace(/(?:好|划算|適合|有利|值得)$/, '').replace(/[嗎呢]$/, '').trim();
    if (first) {
      s = s.replace(/^(?:請幫我|請問|請|幫我|我想知道|我想問|想問|我想|想)(?:比較)?\s*/, '').replace(/^比較\s*/, '');
      s = s.replace(/^(?:我|我們)(?:和|跟|與).{1,16}?(?:應該|該|要選|選擇|考慮)\s*/, '');
      s = s.replace(/^(?:我|我們)?(?:到底)?(?:應不應該|該不該|要不要|應該|該|可以|要選|要|選擇|選|考慮)\s*/, '');
      s = s.replace(/^(?:我|我們)(?=留|接受|拒絕|全職|兼職|辭|離|搬|轉|去|繼續|開始)/, '');
    }
    return s.replace(/^[，,\s]+|[，,\s]+$/g, '');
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
  var q = raw.split(/[？?！!。；;\n]/)[0].trim();
  var connector = /還是|或者|或是|或(?!許)|\bor\b|\bversus\b|\bvs\.?\b/ig;
  var matches = [], m;
  while ((m = connector.exec(q))) matches.push({at:m.index, value:m[0]});
  var decisionCue = /(?:我|我們)(?:(?:和|跟|與).{1,16})?(?:到底)?(?:該|應該|可以|要|想選|選|考慮)|^(?:該|應該|要|選|考慮)|(?:方案|選項)(?:是|有|為)|二選一|二擇一|兩個選項|請比較|(?:哪一個|哪個|何者|哪裡|哪邊|哪一邊)(?:比較|較|更)?(?:適合|好|有利|可行|值得)?|(?:該|應該)選|比較.{0,50}(?:適合|有利|好|值得)/.test(q);
  if (matches.length > 1 && decisionCue) return result('multiple', null, null, '原文有三個以上選項，先整理共同條件，不能假造第三條路的牌位。');
  // 列舉三個以上人物／對象再問「選誰／選哪個」：是多方案決策，選項由列舉本身提供。
  var listPick = raw.match(/^(?:請問|我想知道|想問)?(?:我|我們)?(?:和|跟|與)?((?:[^，,。？?！!]{1,12}?(?:、|和|跟|與)){2,}[^，,。？?！!]{1,12}?)(?:[，,](?:這|那)?(?:三|四|五|六|\d)(?:個|位|家|間|種)?(?:人|選項|方案|公司|地方|對象)?)?[，,]?(?:我|我們)?(?:到底)?(?:該|應該|要)?(?:選|挑)(?:誰|哪個|哪一個|哪位|哪)/);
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
      var proposed=ask[1], alternative=/^請.*假/.test(proposed)?'不請假，維持原安排':'暫不採取「'+proposed+'」，維持目前安排';
      return Object.assign(result('binary',proposed,alternative,'第二路僅是暫不行動，請在抽牌前核對。'),{scope:timed[1],implicit:true});
    }
  }
  var takeOrWait = !matches.length && q.match(/^(?:請問|我想知道|想問)?(?:我|我們)?(?:到底)?(?:該不該|要不要|應不應該)\s*(.+?)(?:[，,]|$)/);
  if (takeOrWait) {
    var action = clean(takeOrWait[1], false);
    return action ? result('binary', action, '暫不採取「' + action + '」，維持目前安排', '比較採取這個行動與暫不採取，沒有新增其他方案。') : result('incomplete');
  }
  // 受詞在前的口語：「這間房子該不該買」「這份工作要不要接」，與「該不該買這間房子」是同一種取捨。
  var topicFirst = !matches.length && q.match(/^((?:這|那)[^，,]{1,12}?)(?:我|我們)?(?:到底)?(?:該不該|要不要|應不應該)\s*([^，,？?嗎呢]{1,10})[嗎呢]?$/);
  if (topicFirst) {
    var topicAction = clean(topicFirst[2] + topicFirst[1], false);
    if (topicAction) return result('binary', topicAction, '暫不採取「' + topicAction + '」，維持目前安排', '比較採取這個行動與暫不採取，沒有新增其他方案。');
  }
  var left = '', right = '';
  if (matches.length === 1) {
    left = clean(q.slice(0, matches[0].at), true); right = clean(q.slice(matches[0].at + matches[0].value.length), false);
    if (!left || !right) return result('incomplete', left, right, '請把另一個方案補齊，才能分別安排兩路牌位。');
    if (decisionCue && /[、]/.test(left + right)) return result('multiple');
    if (decisionCue && /(?:選|考慮)[^，,]+[，,][^，,]+$/.test(q.slice(0, matches[0].at).replace(/[，,\s]+$/, ''))) return result('multiple');
    // 「她還是喜歡我嗎」means "still", not A=her, B=likes me.
    if (/^(?:他|她|你|我|它|對方|我們|他們|她們)(?:現在|最近|今年|明年)?$/.test(left)) return result('none', null, null, '「還是」在這裡表示仍然如此，不是兩個方案。');
    var actionStart = /^(?:先|暫時|繼續|直接|主動|全職|兼職|考|報考|出國|留學|升學|就業|進修|回(?:到|去|來)?|待在|住在|結婚|嫁|娶|留在|留下|留職|離職|離開|辭職|轉職|換到|換去|換|轉到|轉去|調到|調去|接受|拒絕|搬到|搬去|搬家|搬回|搬出|續租|退租|租屋|移居|買|賣|租|投資|創業|接案|加入|報名|就讀|讀|念|告白|分手|復合|維持|放棄|聯絡|等待|去|不去|不買|不賣|不投資|暫不|跟.{1,12}告白)/;
    var labels = /^[AB甲乙](?:公司|方案|選項)?$/i.test(left) && /^[AB甲乙](?:公司|方案|選項)?$/i.test(right);
    // Polarity alternatives are one outcome proposition, not two hypotheses or two user choices:
    // 「會聯絡還是不聯絡」「喜歡還是不喜歡」「能成功還是不能成功」.
    function polarityCore(v){return String(v||'').replace(/^(?:我|你|他|她|它|對方|我們|你們|他們|她們)/,'').replace(/^(?:到底|現在|最近|未來|之後)/,'').replace(/^(?:會不會|會|能不能|能|可不可以|可以|是否|是不是|有沒有|有|可能)/,'').replace(/^(?:不會|不能|不可以|不可|沒有|沒|未|不)/,'').replace(/[嗎呢\s]/g,'').trim();}
    var lc=polarityCore(left), rc=polarityCore(right), rightNegative=/^(?:不會|不能|不可以|不可|沒有|沒|未|不)/.test(right), leftNegative=/^(?:不會|不能|不可以|不可|沒有|沒|未|不)/.test(left.replace(/^(?:我|你|他|她|它|對方|我們|你們|他們|她們)/,''));
    if(lc&&rc&&(rightNegative!==leftNegative)&&(lc===rc||lc.endsWith(rc)||rc.endsWith(lc)))return result('outcome_polarity',null,null,'這是同一事件的正反結果，不是兩個可採取方案，也不是兩個獨立原因假設。');
    var hypothesis = /^(?:只是|僅僅|單純)|禮貌|客氣|沒興趣|不喜歡|不愛|挑戰|變糟|失敗|生氣|隱瞞/.test(right) || /(?:會|能|是|喜歡|愛我|機會|變好|上漲|下跌)/.test(left);
    // 口語二選一常把第二個選項省略共同動詞，例如「買iPhone還是Samsung」「去台北還是高雄發展」。
    // 只有第一側明確是可執行動作、第二側是短方案名時才繼承動詞；不套用到「會不會／喜不喜歡」等結果假設。
    var sharedActionMatch = left.match(/^(買|賣|租|投資|去|到|留在|搬到|搬去|讀|念|用|選|加入|接受|拒絕|吃|換|改用)(.+)$/);
    // A bare place after 搬到/搬去 is the alternative destination, not an
    // incomplete action label. Keep the action in the original question's
    // shared context instead of duplicating it into the branch identity.
    var sharedMoveDestination = sharedActionMatch && /^(?:搬到|搬去)$/.test(sharedActionMatch[1]) && /^[^，,。！？?；;\s]{1,8}$/.test(right);
    var inheritedAction = sharedActionMatch && !sharedMoveDestination && !actionStart.test(right) && right.length <= 24 && !/[嗎呢？?]/.test(right) && !hypothesis;
    if (inheritedAction) right = sharedActionMatch[1] + right;
    // 「換到新部門好，還是留在原部門」：方案後接「好／比較好／划算」再接「還是」，是兩方案比較的口語型。
    var explicitComparisonTail = /(?:比較|較|更)(?:適合(?:我|我們)?|好|有利|可行|值得)|(?:哪裡|哪邊|哪一邊).*(?:適合|好|有利|發展)/.test(q) || (!hypothesis && /(?<!變|會變|越來越|比較|更|不|沒|是|會|能)(?:好|划算|適合|有利|值得)[，,]?\s*(?:還是|或是|或者)/.test(q)) || (!hypothesis && /(?:還是|或是|或者)[^，,。？?]*(?<!變|不|沒)(?:好|划算|適合|有利|值得)(?:[？?]|$)/.test(q));
    if (!decisionCue && !explicitComparisonTail && !labels && !(actionStart.test(left) && actionStart.test(right)) && !inheritedAction) return result(hypothesis ? 'hypotheses' : 'ambiguous', null, null, '這是在詢問狀況或不同解釋；沒有確認是命主可選的兩個行動。');
    return result('binary', left, right, '先比較兩個原文方案各自的條件與走向，再看共同限制。');
  }
  // 「跟」can be inside an action. Use it as a separator only for an explicit comparison.
  var comparison = q.match(/^(?:請)?(?:幫我)?比較\s*(.+?)(?:與|和|跟)\s*(.+?)(?:[，,]\s*)?(?:哪個|哪一個|何者)(?:比較|較|更)?(?:適合|好|有利|可行)/) || q.match(/^(.+?)(?:與|和|跟)\s*(.+?)(?:[，,]\s*)?(?:哪個|哪一個|何者)(?:比較|較|更)?(?:適合|好|有利|可行)/);
  if (comparison) {
    left = clean(comparison[1], true); right = clean(comparison[2], false);
    if (left && right && !/^(?:我|我們|他|她|你)$/.test(left)) return result('binary', left, right, '按原問句的比較對象安排 A、B 牌位。');
  }
  if (/(?:還是|或者|或是|或)\s*$/.test(q)) return result('incomplete');
  if (/(?:要|該|應該)?選哪(?:一個|個)?[呢嗎]?$|^(?:我要|我該|我應該|請)?二選一$/.test(q)) return result('incomplete');
  return result('none');
}
if (typeof module === 'object' && module.exports) module.exports = classifyDecisionQuestion;
