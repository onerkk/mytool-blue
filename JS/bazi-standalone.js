// v3.0.0(2026/9/4)：提示詞改為知識開放核心；保留精確排盤、流派鏡頭與運限資料，移除 ROOT-SPEC、帳本、稽核及大量限制式指令。
// v80.62(2026/7/17)：真正根治手機選單機率性缺列——移除透明 fixed 疊層雙 RAF 顯示競態與巢狀捲動，改同步可見、visualViewport 實高、整張 sheet 捲動；日期改為明確六列七欄，並做完整性校驗與強制重繪。
// v80.61(2026/7/17)：根治 Android／Samsung 底部選單偶發缺欄、缺列與空白重繪：獨立 box-sizing、dvh、安全區、防橫溢、固定六週日曆、手機無 transform 疊層、雙 requestAnimationFrame 開啟。
// v80.60(2026/7/17)：八字提示詞 ROOT-SPEC v2：抽離共用證據核心，新增資料四層、模糊門檻操作化、獨立證據裁決、替代判法／反證、喜用副作用、時間滯後、行動驗證與答案反向稽核。
// v80.52(2026/7/16)：八字提示詞 ROOT-SPEC 根治：原問句語義保真、全題型路由、證據權重、喜用神分鏡、歲運邊界、高風險限制與品牌附加層隔離。
// v80.50(2026/6/25)：提示詞明示刑沖合害不參與自動吉凶加減分，與底層預測評分政策一致。
// v80.49(2026/6/25)：出生城市經度與 solar-location 統一；真太陽時提示改為本系統政策，不冒充所有流派唯一標準。
/*! bazi-standalone.js — 靜月之光 八字命理獨立流程  [v80.62]
 *  v80.47(2026/6/25)：前端可選 23:00 子初／00:00 午夜換日；提示詞揭露固定偏移與 DST 重疊／缺口限制。
 *  v80.46(2026/6/25)：地支事實層移除分數；旺衰病象不再自動翻轉五行立場；提示詞標示扶抑基準與候選模型。
 *  v80.45(2026/6/25)：特殊格局改列候選、不自動覆蓋喜忌；未知時辰明確降級；結果頁顯示精確交運日期。
 *  v80.44(2026/6/25)：提示詞事實/模型分層；刪除提示詞二次排盤；精確真太陽時、起運與大運日期；合化/吉凶不得無條件斷定；海外 IANA 時區/DST。
 *  v80.43(2026/6/12)：原局作用全表系統性補齊（沖/六合/三刑含自刑/相破參考級/三合三會全局，全部上網核實
 *    後依正統表直給＋宮位落點＋保守去重）；流年對原局補 害/自刑/子卯刑 標記（沖合由流年重評層處理不重列）。
 *  v80.42(2026/6/12)：六害補算資料層直給——引擎作用表未含「害」，實測本盤申亥害（年亥月申，《三命通會》
 *    「申亥相害，恃臨官競嫉才能爭進相害」）漏列，競品有列而我們沒有。六害全表：子未丑午寅巳卯辰申亥酉戌；
 *    寅巳標注刑在其中以刑論為主；已含去重防護（引擎日後補害不會重複列）
 *  v80.41(2026/6/12)：①伏吟標記根修——_fuyin 把 pillars[k]（{gan,zhi} 物件）當字串用，String() 成
 *    '[object Object]' 永不匹配＋try/catch 吞錯＝v80.38 起伏吟從未印出（2028戊申撞月柱申、2029己酉撞
 *    日柱酉實測全漏）②收束連結改 Markdown 格式 [靜月之光蝦皮賣場](URL)——犧牲行實測雜訊仍直接插在裸長
 *    網址旁（管線對長URL插零寬字元處理換行），畫面不再出現裸網址＝無處可插；href 收在括號內渲染後不受影響
 *  v80.40(2026/6/12)：蝦皮連結改「犧牲行」結構（網址倒數第二行＋固定收尾句「願你諸事順遂。」墊後）——
 *    多輪實測各工具輸出 URL 尾端黏不可見 Unicode（AI 管線副產物、指令攔不住），雜訊永遠黏輸出最末端，
 *    故網址不可當末行；與 meihua v80.38／ziwei v80.56 同款，全站六提示詞收束統一
 *  v80.38(2026/6/10)：流年伏吟／轉趾煞資料行（今年＋未來三年）——實測 2029 己酉撞日柱乙酉，AI 只能寫「酉又貼近日支」講不出伏吟；文獻《三命通會》轉趾煞、《命理正宗》反吟伏吟。標記克制：附圖例言明吉凶仍以分數為準
 *  v80.36(2026/6/10)：①「未來三年流年」資料行（含空亡標記）——問「何時」類題目原本 2027 起為空白，AI 只能說守到交脫；流年分數已經 v80.32 全表重評（土年不再漏判）②下一步大運若連走多步喜用，直接印「連走約N年」（AI 連兩輪不聚合二十年窗口，改資料層直給）
 *  v80.35(2026/6/10)：流年支落空亡直接標記於資料行（AI 連兩輪漏判流年午空亡，鐵律⑪指令層不夠、改資料層給）・完整性清單加「正文無指令字眼」（修 instruction echo「語氣平實不多說」漏進正文）
 *  v80.34(2026/6/10)：身宮移除(非子平概念)・得地標籤誠實化＋通根明細・官透殺藏變體輸出・鐵律④下一步大運／⑩禁盤外資訊・選石單一強化・完整性清單補項・交脫後下一步大運資料化
 *  歐那 2026/6/6：八字自成一頁、乾淨、不出現其他入口、有自己的過場動畫，組好提示詞複製去 AI。
 *  做法：完全比照 meihua-standalone.js / lenormand.js 的「自包覆獨立頁 + 複製提示詞」模式。
 *  引擎：直接呼叫既有全域 calcTrueSolarTime() + computeBazi() + enhanceBazi()，不重造排盤。
 *    - computeBazi / enhanceBazi 在 bazi.js / bazi_upgrade.js（含夜子時、節氣換月、窮通寶鑑調候、
 *      特殊格局從/化/專旺、得令得地得勢旺衰、扶抑+病藥+通關用神、大運順逆起運、神煞、刑沖合害…）。
 *    - 真太陽時由 calcTrueSolarTime（solar-location.js，含經度時差+均時差）校正後才餵 computeBazi。
 *  排盤事實來自引擎；本檔負責輸入、結果呈現與提示詞分層，不自行二次排盤。
 *  只需部署本檔 + ui.js（_baziOpen 改接 window._baziStandaloneOpen）+ index.html（掛 script + 版本號）。
 */
(function () {
  'use strict';

  var GOLD = '#c9a84c';
  var SHOPEE = 'https://shopee.tw/a50h95648d?tab=shop';
  // 十天干（過場動畫的環）
  var TIANGAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  // 年支 → 生肖
  var ZODIAC_ANIMAL = {子:'鼠',丑:'牛',寅:'虎',卯:'兔',辰:'龍',巳:'蛇',午:'馬',未:'羊',申:'猴',酉:'雞',戌:'狗',亥:'豬'};

  var AI_LIST = [
    {id:'chatgpt',name:'ChatGPT',url:'https://chatgpt.com/'},
    {id:'claude',name:'Claude',url:'https://claude.ai/new'},
    {id:'gemini',name:'Gemini',url:'https://gemini.google.com/app'},
    {id:'grok',name:'Grok',url:'https://grok.x.ai/'},
    {id:'deepseek',name:'DeepSeek',url:'https://chat.deepseek.com/'},
    {id:'kimi',name:'Kimi',url:'https://kimi.moonshot.cn/'},
    {id:'doubao',name:'豆包',url:'https://www.doubao.com/'},
    {id:'metaai',name:'Meta AI',url:'https://www.meta.ai/'},
    {id:'copilot',name:'Copilot',url:'https://copilot.microsoft.com/'},
    {id:'perplexity',name:'Perplexity',url:'https://www.perplexity.ai/'}
  ];

  // 出生地 → 經度 / 時區（真太陽時校正用）；自包覆，不依賴 solar-location 的內部 CITIES 結構。
  var CITY = [
    {n:'台北', lng:121.56, tz:8}, {n:'新北', lng:121.47, tz:8}, {n:'桃園', lng:121.30, tz:8},
    {n:'台中', lng:120.68, tz:8}, {n:'台南', lng:120.23, tz:8}, {n:'高雄', lng:120.31, tz:8},
    {n:'基隆', lng:121.74, tz:8}, {n:'新竹', lng:120.97, tz:8}, {n:'苗栗', lng:120.82, tz:8},
    {n:'彰化', lng:120.54, tz:8}, {n:'南投', lng:120.69, tz:8}, {n:'雲林', lng:120.53, tz:8},
    {n:'嘉義', lng:120.45, tz:8}, {n:'屏東', lng:120.49, tz:8}, {n:'宜蘭', lng:121.75, tz:8},
    {n:'花蓮', lng:121.60, tz:8}, {n:'台東', lng:121.14, tz:8}, {n:'澎湖', lng:119.56, tz:8},
    {n:'金門', lng:118.32, tz:8}, {n:'馬祖', lng:119.94, tz:8},
    {n:'香港', lng:114.17, tz:8}, {n:'澳門', lng:113.54, tz:8}, {n:'新加坡', lng:103.85, tz:8},
    {n:'吉隆坡', lng:101.69, tz:8}, {n:'北京', lng:116.41, tz:8}, {n:'上海', lng:121.47, tz:8},
    {n:'廣州', lng:113.26, tz:8}, {n:'成都', lng:104.07, tz:8},
    {n:'東京', lng:139.69, tz:9}, {n:'首爾', lng:126.98, tz:9},
    {n:'洛杉磯', lng:-118.24, tz:-8}, {n:'舊金山', lng:-122.42, tz:-8}, {n:'溫哥華', lng:-123.12, tz:-8},
    {n:'紐約', lng:-74.01, tz:-5}, {n:'多倫多', lng:-79.38, tz:-5},
    {n:'倫敦', lng:-0.13, tz:0}, {n:'雪梨', lng:151.21, tz:10},
    {n:'其他／不確定（用 120°E 台灣標準時）', lng:120, tz:8}
  ];

  var CITY_TZID = {
    '台北':'Asia/Taipei','新北':'Asia/Taipei','桃園':'Asia/Taipei','台中':'Asia/Taipei','台南':'Asia/Taipei','高雄':'Asia/Taipei','基隆':'Asia/Taipei','新竹':'Asia/Taipei','苗栗':'Asia/Taipei','彰化':'Asia/Taipei','南投':'Asia/Taipei','雲林':'Asia/Taipei','嘉義':'Asia/Taipei','屏東':'Asia/Taipei','宜蘭':'Asia/Taipei','花蓮':'Asia/Taipei','台東':'Asia/Taipei','澎湖':'Asia/Taipei','金門':'Asia/Taipei','馬祖':'Asia/Taipei',
    '香港':'Asia/Hong_Kong','澳門':'Asia/Macau','新加坡':'Asia/Singapore','吉隆坡':'Asia/Kuala_Lumpur','北京':'Asia/Shanghai','上海':'Asia/Shanghai','廣州':'Asia/Shanghai','成都':'Asia/Shanghai','東京':'Asia/Tokyo','首爾':'Asia/Seoul','洛杉磯':'America/Los_Angeles','舊金山':'America/Los_Angeles','溫哥華':'America/Vancouver','紐約':'America/New_York','多倫多':'America/Toronto','倫敦':'Europe/London','雪梨':'Australia/Sydney'
  };
  CITY.forEach(function(c){c.tzid=CITY_TZID[c.n]||null;});

  var _wrap = null;
  var _phase = 'input';      // input | result
  var _gender = 'male';      // male | female（大運順逆必需）
  var _dayBoundaryMode = 'ZI_HOUR_23'; // 23:00 子初換日；可切換午夜換日流派
  var _bazi = null;          // computeBazi + enhanceBazi 結果
  var _meta = null;          // 排盤輸入摘要（真太陽時等）
  var _lastPrompt = '';
  var _castEpoch = 0;
  // v80.30 自訂選擇器選取狀態（寫回同名隱藏欄位供 _doCast 沿用）
  var _selDate = '';
  var _selTime = '';
  var _selCity = '';
  var _selUnknown = false;

  // ════════════════════════════════════════════════════════
  //  容器 + CSS（命名空間 bzx-，自帶不依賴 style.css）
  // ════════════════════════════════════════════════════════
  function _getWrap() {
    if (_wrap) return _wrap;
    _wrap = document.createElement('div');
    _wrap.id = 'bzx-screen';
    _wrap.style.cssText = 'display:none;position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;z-index:99999;overflow-y:auto;overflow-x:hidden;background:#0a0a0f;-webkit-overflow-scrolling:touch;';
    document.body.appendChild(_wrap);
    var css = document.createElement('style');
    css.textContent = [
      '#bzx-screen *{box-sizing:border-box}',
      '.bzx-container{max-width:480px;margin:0 auto;padding:1rem .8rem 3rem;font-family:"Noto Serif TC",Georgia,serif;color:#e8e0d0}',
      '.bzx-header{text-align:center;padding:1.5rem 0 1rem}',
      '.bzx-header h1{font-size:1.5rem;color:'+GOLD+';letter-spacing:8px;margin-bottom:.3rem}',
      '.bzx-header p{font-size:.75rem;color:rgba(232,224,208,.5);letter-spacing:2px}',
      '.bzx-suite-entry{margin:.75rem auto 0;display:inline-flex;align-items:center;justify-content:center;gap:.35rem;padding:.55rem .9rem;border-radius:999px;border:1px solid rgba(201,168,76,.28);background:rgba(201,168,76,.07);color:#d8c79a;font-family:inherit;font-size:.72rem;letter-spacing:.08em;cursor:pointer;transition:border-color .18s,background-color .18s,color .18s,transform .18s}',
      '.bzx-suite-entry:active{transform:scale(.97);background:rgba(201,168,76,.14);color:#f5e7b8;border-color:rgba(201,168,76,.5)}',
      '.bzx-back{color:rgba(232,224,208,.5);text-decoration:none;font-size:.82rem;display:inline-block;margin-bottom:.5rem;cursor:pointer}',
      '.bzx-section{background:#13131a;border:1px solid rgba(201,168,76,.15);border-radius:14px;padding:1.1rem;margin-bottom:.8rem}',
      '.bzx-section-title{font-size:.82rem;color:'+GOLD+';margin-bottom:.7rem}',
      '.bzx-label{font-size:.72rem;color:rgba(232,224,208,.55);margin:.2rem 0 .35rem;display:block}',
      // 性別
      '.bzx-gender{display:grid;grid-template-columns:1fr 1fr;gap:.4rem}',
      '.bzx-gbtn,.bzx-dbtn{padding:.6rem;border-radius:10px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);color:rgba(232,224,208,.55);cursor:pointer;font-family:inherit;font-size:.9rem;transition:all .2s}',
      '.bzx-gbtn.active,.bzx-dbtn.active{border-color:rgba(201,168,76,.5);background:rgba(201,168,76,.08);color:'+GOLD+'}',
      // 輸入
      '.bzx-input,.bzx-select{width:100%;padding:.62rem;border-radius:10px;border:1px solid rgba(201,168,76,.3);background:rgba(255,255,255,.03);color:#e8e0d0;font-family:inherit;font-size:.9rem;outline:none}',
      '.bzx-input:focus,.bzx-select:focus{border-color:rgba(201,168,76,.5);box-shadow:0 0 12px rgba(201,168,76,.1)}',
      '.bzx-select option{background:#13131a;color:#e8e0d0}',
      '.bzx-row2{display:grid;grid-template-columns:1fr auto;gap:.5rem;align-items:center}',
      '.bzx-chk{display:flex;align-items:center;gap:.35rem;font-size:.72rem;color:rgba(232,224,208,.6);white-space:nowrap;cursor:pointer}',
      '.bzx-chk input{accent-color:'+GOLD+';width:15px;height:15px}',
      '.bzx-q-input{width:100%;padding:.65rem;border-radius:10px;border:1px solid rgba(201,168,76,.3);background:rgba(255,255,255,.03);color:#e8e0d0;font-family:inherit;font-size:.85rem;resize:none;outline:none;line-height:1.6}',
      '.bzx-q-input::placeholder{color:rgba(232,224,208,.4)}',
      '.bzx-q-input:focus{border-color:rgba(201,168,76,.5)}',
      '.bzx-hint{font-size:.68rem;color:rgba(232,224,208,.42);margin-top:.55rem;line-height:1.6}',
      '.bzx-cast-btn{display:block;width:100%;padding:.85rem;border-radius:12px;border:1.5px solid rgba(201,168,76,.5);background:linear-gradient(135deg,rgba(201,168,76,.12),rgba(201,168,76,.04));color:'+GOLD+';font-family:inherit;font-size:.95rem;font-weight:600;letter-spacing:4px;cursor:pointer;transition:all .3s;margin-top:.4rem}',
      '.bzx-cast-btn:active{transform:scale(.97)}',
      // 四柱顯示
      '.bzx-pillars{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem;margin:.3rem 0 .2rem}',
      '.bzx-pil{border:1px solid rgba(201,168,76,.22);border-radius:12px;background:linear-gradient(145deg,rgba(30,25,15,.9),rgba(20,15,10,.95));padding:.55rem .25rem;text-align:center;animation:bzxIn .45s ease-out both}',
      '@keyframes bzxIn{from{opacity:0;transform:translateY(12px) scale(.92)}to{opacity:1;transform:none}}',
      '.bzx-pil .role{font-size:.58rem;color:rgba(232,224,208,.42);letter-spacing:1px}',
      '.bzx-pil .god{font-size:.6rem;color:'+GOLD+';min-height:.8rem;margin:.1rem 0}',
      '.bzx-pil .gz{font-size:1.5rem;color:#ffeab8;font-family:"Noto Serif TC",serif;line-height:1.25;margin:.05rem 0}',
      '.bzx-pil .cg{font-size:.56rem;color:rgba(232,224,208,.5);line-height:1.3;margin-top:.15rem;min-height:1.6rem}',
      '.bzx-summary{margin-top:.7rem;padding:.75rem .85rem;border-radius:11px;border:1px solid rgba(201,168,76,.2);background:rgba(201,168,76,.04);line-height:1.7}',
      '.bzx-summary .sline{font-size:.78rem;color:rgba(232,224,208,.7)}',
      '.bzx-summary .sline b{color:#ffeab8;font-weight:600}',
      '.bzx-summary .sgold{color:'+GOLD+'}',
      // AI 卡
      '.bzx-ai-card{background:linear-gradient(135deg,rgba(30,25,15,.95),rgba(20,15,8,.98));border:1px solid rgba(201,168,76,.3);border-radius:14px;padding:1rem;margin-top:1rem;text-align:center;animation:bzxIn .6s ease-out}',
      '.bzx-ai-title{font-size:.95rem;color:'+GOLD+';letter-spacing:3px;margin-bottom:.5rem}',
      '.bzx-ai-desc{font-size:.72rem;color:rgba(232,224,208,.5);line-height:1.6;margin-bottom:.7rem}',
      '.bzx-ai-copy-btn{display:block;width:100%;padding:.75rem;border-radius:12px;border:1.5px solid rgba(201,168,76,.5);background:linear-gradient(135deg,rgba(201,168,76,.12),rgba(201,168,76,.04));color:'+GOLD+';font-family:inherit;font-size:.88rem;font-weight:600;letter-spacing:3px;cursor:pointer;transition:all .3s;margin-bottom:.5rem}',
      '.bzx-ai-copy-btn:active{transform:scale(.97)}',
      '.bzx-ai-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:.3rem;margin:.5rem 0}',
      '.bzx-ai-sc{display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.35rem .1rem;border-radius:10px;border:1px solid rgba(255,255,255,.06);background:rgba(255,255,255,.02);cursor:pointer;transition:all .2s;font-family:inherit}',
      '.bzx-ai-sc:active{transform:scale(.91)}',
      '.bzx-ai-sc img{width:30px;height:30px;border-radius:8px}',
      '.bzx-ai-sc span{font-size:.55rem;color:rgba(232,224,208,.5);font-weight:600}',
      '.bzx-ai-foot{font-size:.6rem;color:rgba(232,224,208,.4);margin-top:.3rem;font-style:italic}',
      '.bzx-reset-btn{display:inline-block;padding:.45rem 1rem;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:transparent;color:rgba(232,224,208,.5);cursor:pointer;font-family:inherit;font-size:.78rem;margin-top:.8rem}',
      '.bzx-footer{text-align:center;font-size:.6rem;color:rgba(232,224,208,.4);margin-top:1.5rem;letter-spacing:1px;line-height:1.8}',
      // ── 過場動畫（天干環 + 太極）──
      '.bzx-load{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(120% 90% at 50% 30%,rgba(46,36,12,.5),rgba(12,9,5,.97) 62%,#0a0704 100%);overflow:hidden}',
      '.bzx-stars{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
      '.bzx-stars i{position:absolute;bottom:-6%;width:2px;height:2px;border-radius:50%;background:rgba(212,175,55,.7);box-shadow:0 0 6px rgba(212,175,55,.6);animation:bzxRise var(--d,5s) linear var(--dl,0s) infinite;opacity:0}',
      '@keyframes bzxRise{0%{transform:translateY(0) scale(.6);opacity:0}12%{opacity:.9}88%{opacity:.7}100%{transform:translateY(-108vh) scale(1);opacity:0}}',
      '.bzx-ring{position:relative;width:min(310px,82vw);aspect-ratio:1;display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(.9);animation:bzxRingIn .7s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes bzxRingIn{to{opacity:1;transform:scale(1)}}',
      // 十天干環
      '.bzx-gan{position:absolute;left:50%;top:50%;font-size:1.45rem;color:rgba(212,175,55,.45);font-family:"Noto Serif TC",serif;transform:translate(-50%,-50%) rotate(var(--a)) translateY(calc(min(150px,40vw) * -1)) rotate(calc(var(--a) * -1)) scale(.6);opacity:0;animation:bzxGanIn .5s ease forwards;animation-delay:var(--td,0s);text-shadow:0 0 10px rgba(212,175,55,.4)}',
      '@keyframes bzxGanIn{to{opacity:1;transform:translate(-50%,-50%) rotate(var(--a)) translateY(calc(min(150px,40vw) * -1)) rotate(calc(var(--a) * -1)) scale(1)}}',
      // 中央太極
      '.bzx-taiji{width:96px;height:96px;border-radius:50%;position:relative;opacity:0;animation:bzxTaijiIn .9s ease .6s forwards,bzxSpin 7s linear 1.1s infinite;background:conic-gradient(from 0deg,#f4ecd6 0deg 180deg,#1a140a 180deg 360deg);box-shadow:0 0 40px rgba(212,175,55,.45),inset 0 0 20px rgba(0,0,0,.4)}',
      '@keyframes bzxTaijiIn{to{opacity:1}}',
      '@keyframes bzxSpin{to{transform:rotate(360deg)}}',
      '.bzx-taiji::before,.bzx-taiji::after{content:"";position:absolute;left:50%;width:48px;height:48px;border-radius:50%;transform:translateX(-50%)}',
      '.bzx-taiji::before{top:0;background:#f4ecd6}',
      '.bzx-taiji::after{bottom:0;background:#1a140a}',
      '.bzx-taiji span{position:absolute;left:50%;width:16px;height:16px;border-radius:50%;transform:translateX(-50%);z-index:2}',
      '.bzx-taiji span.y{top:16px;background:#1a140a}',
      '.bzx-taiji span.n{bottom:16px;background:#f4ecd6}',
      '.bzx-load-status{margin-top:1.6rem;font-family:"Noto Serif TC",serif;font-size:1.05rem;font-weight:700;color:'+GOLD+';letter-spacing:.12em;text-shadow:0 2px 14px rgba(0,0,0,.6);transition:opacity .3s;min-height:1.4rem;text-align:center}',
      '.bzx-load-sub{margin-top:.4rem;font-size:.74rem;color:rgba(212,175,55,.55);letter-spacing:.08em;transition:opacity .3s;min-height:1.1rem;text-align:center}',
      // ── v80.30 自訂欄位（取代原生 input/select）──
      '.bzx-field{width:100%;display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.72rem .8rem;border-radius:10px;border:1px solid rgba(201,168,76,.3);background:rgba(255,255,255,.03);color:#e8e0d0;font-family:inherit;font-size:.92rem;cursor:pointer;transition:all .2s;text-align:left}',
      '.bzx-field:active{transform:scale(.985)}',
      '.bzx-field.dim{opacity:.5}',
      '.bzx-field .ph{color:rgba(232,224,208,.4)}',
      '.bzx-field .val{color:#ffeab8}',
      '.bzx-field .chev{color:rgba(201,168,76,.7);font-size:.78rem;flex-shrink:0}',
      // 內嵌錯誤（取代 alert）
      '.bzx-err{margin:.6rem 0 0;padding:.55rem .7rem;border-radius:10px;border:1px solid rgba(214,108,92,.55);background:rgba(214,108,92,.12);color:#f0c8be;font-size:.74rem;line-height:1.5;display:none}',
      '.bzx-err.show{display:block;animation:bzxIn .3s ease-out}',
      // 底部選擇器 sheet
      '.bzx-sheet-bd,.bzx-sheet-bd *{box-sizing:border-box}',
      '.bzx-sheet-bd{position:fixed;inset:0;width:100%;height:var(--jy-picker-vh,100vh);z-index:100002;background:rgba(0,0,0,.62);display:flex;align-items:flex-end;justify-content:center;overflow:hidden;overscroll-behavior:none;opacity:1;transition:none;padding-top:env(safe-area-inset-top);contain:none;content-visibility:visible}',
      '.bzx-sheet-bd.show{opacity:1}',
      '.bzx-sheet{width:100%;max-width:480px;max-height:calc(var(--jy-picker-vh,100vh) - env(safe-area-inset-top));display:block;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;background:linear-gradient(180deg,#16161e,#0d0d13);border-radius:20px 20px 0 0;border:1px solid rgba(201,168,76,.25);border-bottom:none;box-shadow:0 -10px 50px rgba(0,0,0,.6),0 0 60px rgba(201,168,76,.05);padding:.9rem max(1rem,env(safe-area-inset-right)) calc(1.4rem + env(safe-area-inset-bottom)) max(1rem,env(safe-area-inset-left));opacity:1;transform:none;transition:none;font-family:"Noto Serif TC",serif;-webkit-overflow-scrolling:touch;contain:none;content-visibility:visible}',
      '.bzx-sheet-bd.show .bzx-sheet{opacity:1}',
      '#bzx-sheet-body{width:100%;min-width:0;min-height:0;overflow:visible;overscroll-behavior:auto;touch-action:auto;contain:none;content-visibility:visible}.bzx-cal-nav,.bzx-cal-table,.bzx-cal-head,.bzx-cal-row{width:100%;min-width:0}',
      '.bzx-sheet-grip{width:40px;height:4px;border-radius:2px;background:rgba(201,168,76,.4);margin:0 auto .7rem}',
      '.bzx-sheet-title{text-align:center;color:'+GOLD+';font-size:1.02rem;letter-spacing:3px;margin-bottom:.2rem}',
      '.bzx-sheet-sub{text-align:center;color:rgba(232,224,208,.5);font-size:.7rem;margin-bottom:.9rem;min-height:1rem;line-height:1.5}',
      '.bzx-sheet-foot{flex:0 0 auto;display:grid;grid-template-columns:1fr 1.2fr;gap:.5rem;margin-top:.45rem;padding:.7rem 0 .1rem;background:linear-gradient(180deg,rgba(13,13,19,0),#0d0d13 30%)}',
      '.bzx-sheet-btn{padding:.72rem;border-radius:11px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:rgba(232,224,208,.6);font-family:inherit;font-size:.86rem;cursor:pointer;letter-spacing:2px}',
      '.bzx-sheet-btn.go{border-color:rgba(201,168,76,.55);background:linear-gradient(135deg,rgba(201,168,76,.18),rgba(201,168,76,.05));color:'+GOLD+';font-weight:600}',
      '.bzx-sheet-btn:active{transform:scale(.97)}',
      // 日曆
      '.bzx-cal-nav{display:flex;align-items:center;justify-content:space-between;gap:.4rem;margin-bottom:.6rem}',
      '.bzx-cal-nav button{width:42px;height:42px;flex-shrink:0;border-radius:11px;border:1px solid rgba(201,168,76,.22);background:rgba(255,255,255,.03);color:'+GOLD+';font-size:1.2rem;cursor:pointer}',
      '.bzx-cal-nav button:active{transform:scale(.92)}',
      '.bzx-cal-ttl{flex:1;text-align:center;color:#ffeab8;font-size:.96rem;letter-spacing:1px;cursor:pointer;padding:.5rem;border-radius:9px}',
      '.bzx-cal-ttl:active{background:rgba(201,168,76,.08)}',
      '.bzx-cal-table{display:block;contain:none;content-visibility:visible}',
      '.bzx-cal-head,.bzx-cal-row{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));column-gap:.22rem;contain:none;content-visibility:visible}',
      '.bzx-cal-row{min-height:44px;align-items:center}',
      '.bzx-cal-wk{text-align:center;color:rgba(201,168,76,.55);font-size:.66rem;padding:.2rem 0}',
      '.bzx-cal-d{appearance:none;-webkit-appearance:none;border:0;background:transparent;padding:0;margin:0;min-width:0;width:100%;height:42px;display:flex;align-items:center;justify-content:center;border-radius:9px;color:rgba(232,224,208,.82);font-family:inherit;font-size:.88rem;line-height:1;cursor:pointer;contain:none;content-visibility:visible}',
      '.bzx-cal-d:active{background:rgba(201,168,76,.12)}',
      '.bzx-cal-d.sel{background:linear-gradient(135deg,#c9a84c,#a8863a);color:#1a140a;font-weight:700;box-shadow:0 0 14px rgba(201,168,76,.4)}',
      '.bzx-cal-d.empty{cursor:default}',
      // 年/月快選
      '.bzx-pick-grid{display:grid;gap:.4rem}',
      '.bzx-pick-grid.y{grid-template-columns:repeat(4,1fr)}',
      '.bzx-pick-grid.mo{grid-template-columns:repeat(3,1fr)}',
      '.bzx-pick-cell{padding:.66rem .2rem;text-align:center;border-radius:10px;border:1px solid rgba(201,168,76,.18);background:rgba(255,255,255,.03);color:rgba(232,224,208,.82);font-size:.84rem;cursor:pointer}',
      '.bzx-pick-cell.sel{background:linear-gradient(135deg,#c9a84c,#a8863a);color:#1a140a;font-weight:700}',
      '.bzx-pick-cell:active{transform:scale(.95)}',
      '.bzx-yhead{display:flex;align-items:center;justify-content:space-between;margin-bottom:.6rem}',
      '.bzx-yhead button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(201,168,76,.22);background:rgba(255,255,255,.03);color:'+GOLD+';font-size:1.1rem;cursor:pointer}',
      '.bzx-yhead span{color:#ffeab8;font-size:.9rem;letter-spacing:1px}',
      // 時間
      '.bzx-time-big{text-align:center;color:#ffeab8;font-size:2.1rem;letter-spacing:3px;margin:.1rem 0 .1rem;font-family:"Noto Serif TC",serif}',
      '.bzx-time-sc{text-align:center;color:'+GOLD+';font-size:.8rem;letter-spacing:1px;margin-bottom:1rem;min-height:1rem}',
      '.bzx-hour-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:.3rem;margin-bottom:1rem}',
      '.bzx-hour{padding:.55rem 0;text-align:center;border-radius:9px;border:1px solid rgba(201,168,76,.18);background:rgba(255,255,255,.03);color:rgba(232,224,208,.82);font-size:.84rem;cursor:pointer}',
      '.bzx-hour.sel{background:linear-gradient(135deg,#c9a84c,#a8863a);color:#1a140a;font-weight:700;box-shadow:0 0 12px rgba(201,168,76,.35)}',
      '.bzx-hour:active{transform:scale(.92)}',
      '.bzx-min-row{display:flex;align-items:center;justify-content:center;gap:.5rem}',
      '.bzx-min-step{min-width:50px;height:50px;border-radius:12px;border:1px solid rgba(201,168,76,.28);background:rgba(255,255,255,.03);color:'+GOLD+';font-size:1rem;cursor:pointer}',
      '.bzx-min-step:active{transform:scale(.9)}',
      '.bzx-min-val{min-width:92px;text-align:center;color:#ffeab8;font-size:1.5rem;letter-spacing:1px}',
      // v80.44：分鐘改為「十位＋個位」直接點選（取代 ±1/±5 步進，設任意分 ≤2 下到位；真太陽時/夜子時需要精確到分）
      '.bzx-min-cap{text-align:center;color:'+GOLD+';font-size:.74rem;letter-spacing:1px;margin:.2rem 0 .5rem;opacity:.9}',
      '.bzx-min-grid{display:grid;gap:.3rem;margin-bottom:.4rem}',
      '.bzx-min-grid.tens{grid-template-columns:repeat(6,1fr)}',
      '.bzx-min-grid.ones{grid-template-columns:repeat(10,1fr)}',
      '.bzx-min-cell{padding:.5rem 0;text-align:center;border-radius:9px;border:1px solid rgba(201,168,76,.18);background:rgba(255,255,255,.03);color:rgba(232,224,208,.82);font-size:.82rem;cursor:pointer}',
      '.bzx-min-cell.o{font-size:.78rem;padding:.45rem 0}',
      '.bzx-min-cell.sel{background:linear-gradient(135deg,#c9a84c,#a8863a);color:#1a140a;font-weight:700;box-shadow:0 0 12px rgba(201,168,76,.35)}',
      '.bzx-min-cell:active{transform:scale(.9)}',
      '.bzx-unknown-row{display:flex;align-items:center;justify-content:center;margin-top:.9rem;padding-top:.8rem;border-top:1px solid rgba(201,168,76,.12)}',
      '.bzx-unknown-row label{display:flex;align-items:center;gap:.45rem;color:rgba(232,224,208,.65);font-size:.76rem;cursor:pointer}',
      '.bzx-unknown-row input{accent-color:'+GOLD+';width:16px;height:16px}',
      // 地點
      '.bzx-loc-group{margin-bottom:.8rem}',
      '.bzx-loc-gt{color:rgba(201,168,76,.6);font-size:.68rem;letter-spacing:1.5px;margin-bottom:.4rem}',
      '.bzx-loc-chips{display:grid;grid-template-columns:repeat(4,1fr);gap:.35rem}',
      '.bzx-loc-chip{padding:.58rem .2rem;text-align:center;border-radius:9px;border:1px solid rgba(201,168,76,.16);background:rgba(255,255,255,.03);color:rgba(232,224,208,.82);font-size:.74rem;cursor:pointer;line-height:1.2}',
      '.bzx-loc-chip.sel{background:linear-gradient(135deg,#c9a84c,#a8863a);color:#1a140a;font-weight:700;box-shadow:0 0 12px rgba(201,168,76,.3)}',
      '.bzx-loc-chip:active{transform:scale(.92)}',
      '@media(max-width:700px),(pointer:coarse){.bzx-sheet{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;transform:none!important;transition:none!important}.bzx-sheet-bd{transition:none!important}.bzx-cal-head,.bzx-cal-row{column-gap:.12rem}.bzx-cal-d{font-size:.84rem}}',
      '@media(max-height:620px){.bzx-sheet{border-radius:16px 16px 0 0;padding-top:.55rem}.bzx-sheet-grip{margin-bottom:.45rem}.bzx-sheet-sub{margin-bottom:.55rem}.bzx-cal-nav{margin-bottom:.3rem}.bzx-cal-nav button{height:38px}.bzx-cal-row{min-height:36px}.bzx-cal-d{height:34px}.bzx-sheet-foot{margin-top:.55rem}}',
      '@media(prefers-reduced-motion:reduce){.bzx-sheet-bd,.bzx-sheet{transition:none!important}}'
    ].join('\n');
    document.head.appendChild(css);
  // ═══ 鎏金夜祭 v2（2026/6/18）：主 CTA 採靜態鎏金底＋transform-only 獨立流光層，避免 Android/Samsung 對 background-position 動畫漏畫按鈕 ═══
  try{var _g2=document.createElement('style');_g2.setAttribute('data-jy-gilt2','bazi');_g2.textContent='.bzx-section{background:linear-gradient(180deg,rgba(24,20,14,.78),rgba(14,12,9,.86));border:1px solid rgba(201,168,76,.2);border-radius:18px;box-shadow:0 18px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(245,231,184,.14);backdrop-filter:none;-webkit-backdrop-filter:none}.bzx-section-title{position:relative;padding-left:12px;letter-spacing:.08em;color:#e8d28a}.bzx-section-title::before{content:"";position:absolute;left:0;top:50%;transform:translateY(-50%);width:3px;height:1.05em;border-radius:2px;background:rgba(201,168,76,.95);box-shadow:0 0 8px rgba(201,168,76,.95)}.bzx-input,.bzx-select,.bzx-q-input,.bzx-field input,.bzx-field select,.bzx-field textarea{background:rgba(8,7,5,.62);border:1px solid rgba(201,168,76,.26);border-radius:12px;color:#f2e9d6;transition:border-color .2s,box-shadow .2s}.bzx-input:focus,.bzx-select:focus,.bzx-q-input:focus,.bzx-field input:focus,.bzx-field select:focus,.bzx-field textarea:focus{border-color:#e8d28a;box-shadow:0 0 0 3px rgba(201,168,76,.16);outline:none}.bzx-gbtn,.bzx-dbtn,.bzx-sheet-btn,.bzx-loc-chip,.bzx-pick-cell{background:rgba(201,168,76,.06);border:1px solid rgba(201,168,76,.22);color:#d8c79a;border-radius:12px;transition:color .18s,background-color .18s,border-color .18s,box-shadow .18s,transform .18s}.bzx-gbtn.active,.bzx-dbtn.active,.bzx-sheet-btn.active,.bzx-loc-chip.active,.bzx-pick-cell.active,.bzx-pick-cell.on{background:linear-gradient(135deg,#e8d28a,#c9a84c);color:#171208;border-color:transparent;box-shadow:0 6px 18px rgba(201,168,76,.28);font-weight:700}.bzx-cast-btn{background:linear-gradient(135deg,#a98232 0%,#e8d28a 44%,#f5e7b8 58%,#c9a84c 100%);color:#171208;border:none;border-radius:14px;font-weight:800;letter-spacing:.14em;box-shadow:0 10px 26px rgba(201,168,76,.32),inset 0 1px 0 rgba(255,255,255,.35);position:relative;overflow:hidden;isolation:isolate}.bzx-cast-btn::before{content:none;display:none}.bzx-cast-btn:active{transform:translateY(1px)}.bzx-reset-btn{background:transparent;border:1px solid rgba(201,168,76,.34);color:#cdb87f;border-radius:12px}.bzx-back{color:rgba(232,210,138,.75);transition:color .2s}.bzx-back:active,.bzx-back:hover{color:#f5e7b8}.bzx-sheet{background:rgba(16,13,10,.97);backdrop-filter:none;-webkit-backdrop-filter:none;border-top:1px solid rgba(201,168,76,.3);box-shadow:0 -18px 50px rgba(0,0,0,.6)}.bzx-sheet-grip{background:linear-gradient(90deg,#8a6d2f,#e8d28a,#8a6d2f);opacity:.85;border-radius:99px}.bzx-ai-card{background:linear-gradient(180deg,rgba(24,20,14,.78),rgba(14,12,9,.86));border:1px solid rgba(201,168,76,.2);border-radius:18px;box-shadow:0 18px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(245,231,184,.14);backdrop-filter:none;-webkit-backdrop-filter:none}.bzx-cal-d{border-radius:10px;transition:all .15s}.bzx-cal-d.active{background:linear-gradient(135deg,#e8d28a,#c9a84c);color:#171208;border-color:transparent;box-shadow:0 6px 18px rgba(201,168,76,.28);font-weight:700}@supports not (backdrop-filter:blur(1px)){[data-jy-view-bazi]{}}.bzx-cast-btn:focus-visible{outline:2px solid #e8d28a;outline-offset:2px}';document.head.appendChild(_g2);}catch(e){}
    return _wrap;
  }

  // ════════════════════════════════════════════════════════
  //  畫面
  // ════════════════════════════════════════════════════════
  function _render() {
    var w = _getWrap();
    var savedScroll=w.getAttribute('data-flow-view')===_phase?w.scrollTop:0;w.setAttribute('data-flow-view',_phase);
    var h = '<div class="bzx-container">';
    h += '<nav class="at-room-nav" aria-label="頁面導覽"><button type="button" class="at-back bzx-back" onclick="' + (_phase === 'input' ? '_baziClose()' : '_baziReset()') + '">← ' + (_phase === 'input' ? '返回首頁' : '返回修改') + '</button>' + (_phase !== 'input' ? '<button type="button" class="at-home-link" onclick="_baziClose()">首頁</button>' : '') + '<a class="at-room-shop" href="https://shopee.tw/a50h95648d?tab=shop" target="_blank" rel="noopener noreferrer">蝦皮選物 <span aria-hidden="true">↗</span></a></nav>';
    h += '<div class="bzx-header at-tool-header"><span class="at-art" data-art="bazi" aria-hidden="true"></span><div><span class="at-eyebrow">FOUR PILLARS</span><h1>八字命理</h1><p>從四柱與時間節奏，理解自己的選擇。</p><button type="button" class="bzx-suite-entry" onclick="_baziOpenFullSuite()">合盤・人格・曆法工具 ↗</button></div></div>';

    if (_phase === 'input') {
      h += '<div class="at-flow-guide" aria-label="探索流程"><span><b>01</b> 整理問題</span><span><b>02</b> 核對資料排盤</span><span><b>03</b> 探索解讀</span></div>';
      h += '<div class="bzx-section"><div class="bzx-section-title">✦ 出生資料</div>';
      h += '<span class="bzx-label">性別（影響大運順逆，必填）</span>';
      h += '<div class="bzx-gender">';
      h += '<button class="bzx-gbtn' + (_gender==='male'?' active':'') + '" onclick="_baziSetGender(\'male\')">♂ 男</button>';
      h += '<button class="bzx-gbtn' + (_gender==='female'?' active':'') + '" onclick="_baziSetGender(\'female\')">♀ 女</button>';
      h += '</div>';
      h += '<span class="bzx-label" style="margin-top:.8rem">出生日期（國曆）</span>';
      h += '<button type="button" class="bzx-field" id="bzx-fld-date" onclick="_bzxOpenDate()">' + _dateInner() + '</button>';
      h += '<span class="bzx-label" style="margin-top:.8rem">出生時間</span>';
      h += '<button type="button" class="bzx-field' + (_selUnknown ? ' dim' : '') + '" id="bzx-fld-time" onclick="_bzxOpenTime()">' + _timeInner() + '</button>';
      // 只有夜裡十一點到十二點出生的人才需要選，其他人不必看到這個問題
      h += '<div id="bzx-zi"'+(_lateZi()?'':' hidden')+'><span class="bzx-label" style="margin-top:.8rem">夜裡十一點後出生，算哪一天？</span>';
      h += '<div class="bzx-gender">';
      h += '<button type="button" class="bzx-dbtn' + (_dayBoundaryMode==='ZI_HOUR_23'?' active':'') + '" onclick="_baziSetDayBoundary(\'ZI_HOUR_23\')">23:00 起算隔天</button>';
      h += '<button type="button" class="bzx-dbtn' + (_dayBoundaryMode==='MIDNIGHT_00'?' active':'') + '" onclick="_baziSetDayBoundary(\'MIDNIGHT_00\')">過 00:00 才算</button>';
      h += '</div>';
      h += '<div class="bzx-hint" style="margin-top:.35rem">兩種算法都有老師在用，只影響 23:00 到 23:59 出生的人；不確定就用左邊這個。</div></div>';
      h += '<span class="bzx-label" style="margin-top:.8rem">出生地點（真太陽時校正）</span>';
      h += '<button type="button" class="bzx-field" id="bzx-fld-city" onclick="_bzxOpenCity()">' + _cityInner() + '</button>';
      // 隱藏狀態欄位：_doCast 沿用原讀取邏輯，不動引擎
      h += '<input type="hidden" id="bzx-date" value="' + _selDate + '">';
      h += '<input type="hidden" id="bzx-time" value="' + _selTime + '">';
      h += '<input type="checkbox" id="bzx-unknown" style="display:none"' + (_selUnknown ? ' checked' : '') + '>';
      h += '<input type="hidden" id="bzx-city" value="' + _selCity + '">';
      h += '<div class="bzx-err" id="bzx-err"></div>';
      h += '<div class="bzx-hint">本系統採真太陽時：鐘錶時間依出生地經度、均時差與 DST 校正。不同流派可能採民用時間；接近換日、節氣或時辰邊界時，應同時保留排盤政策。不知時辰會以午時供介面暫排；輸出的三柱分析排除時柱、精確起運與依賴時辰的結論。</div>';
      h += '</div>';

      h += '<div class="bzx-section"><div class="bzx-section-title">✦ 想問什麼？（選填）</div>';
      h += '<textarea class="bzx-q-input" id="bzx-q" aria-label="八字想釐清的問題（選填）" rows="2" maxlength="1000" placeholder="留空＝整體命格；或問具體事，如：今年事業能不能換跑道？"></textarea></div>';

      h += '<button class="bzx-cast-btn" onclick="_baziDoCast()">✦ 排 盤 ✦</button>';
    } else {
      h += _renderResult();
    }
    h += '<div class="bzx-footer">靜月之光 ・ jingyue.uk<br>八字命理 ・ 子平法 ・ 調候參考</div></div>';
    w.innerHTML = h;
    if (window.JY_ATELIER) window.JY_ATELIER.enhance(w);
    if (window.JYExperience && _phase !== 'input' && _bazi) window.JYExperience.mountBazi(w,_bazi,_meta);
    w.scrollTop=savedScroll;
  }

  function _renderResult() {
    var b = _bazi || {};
    var P = b.pillars || {};
    var G = b.gods || {};
    var CG = b.cangGan || {};
    var unknown = !!(_meta && _meta.unknown);
    var keys = ['year','month','day','hour'];
    var roles = {year:'年柱', month:'月柱', day:'日柱', hour:'時柱'};

    var h = (window.JYConsultationView?.render(_lastPrompt,b)||'')+'<div class="bzx-section"><div class="bzx-section-title">✦ 四柱八字</div><div class="bzx-pillars">';
    for (var i=0;i<keys.length;i++) {
      var k = keys[i], pil = P[k] || {}, gd = G[k] || {};
      if(unknown && k==='hour'){h += '<div class="bzx-pil"><div class="role">時柱</div><div class="gz">未<br>定</div></div>';continue;}
      var godTxt = (k==='day') ? '日主' : _fmt(gd.gan);
      var cg = Array.isArray(CG[k]) ? CG[k].join('') : '';
      h += '<div class="bzx-pil" style="animation-delay:'+(i*0.08)+'s">';
      h += '<div class="role">'+roles[k]+'</div>';
      h += '<div class="god">'+(godTxt||'')+'</div>';
      h += '<div class="gz">'+(pil.gan||'?')+'<br>'+(pil.zhi||'?')+'</div>';
      h += '<div class="cg">'+(cg?'藏 '+cg:'')+'</div>';
      h += '</div>';
    }
    h += '</div>';

    // 命格摘要
    if(unknown){h += '<div class="bzx-summary">時辰未知：目前可參考年、月、日三柱。旺衰、喜忌與精確起運待時辰確認，節氣或換日當天需進一步核對。</div></div>';}
    else {
    var dm = b.dm||'', dmEl = b.dmEl||'';
    var geTxt = b.specialStructure ? (b.specialStructure.type||'特殊格局')
              : (b.zhengGe && b.zhengGe.geName ? b.zhengGe.geName : '一般格局，依月令取用');
    var favTxt = Array.isArray(b.fav)? b.fav.join('、') : '';
    var unfavTxt = Array.isArray(b.unfav)? b.unfav.join('、') : '';
    var curDy = _currentDayun(b);
    h += '<div class="bzx-summary">';
    h += '<div class="sline">日主 <b>'+dm+'</b>（'+dmEl+'行）・ 旺衰參考 <span class="sgold">'+(b.strongLevel||(b.strong?'身強':'身弱'))+'</span>'+(b.structType?'（'+b.structType+'）':'')+'</div>';
    h += '<p class="jd-model-note">月令取格、扶抑與季節取用分開呈現。旺衰描述命局的承擔與生扶，喜忌要連同原局及歲運解讀。</p>';
    if (geTxt) h += '<div class="sline">'+(b.specialStructure?'採用格局':'月令取格')+'：<b>'+geTxt+'</b></div>';
    if(b.zhengGe&&b.zhengGe.isSpecial){
      h += '<div class="sline">格局核心：'+_fmt(b.zhengGe.patternTenGod||b.zhengGe.geGod||'—')+(b.zhengGe.patternStem?'（'+_fmt(b.zhengGe.patternStem)+'）':'')+'；月支本氣 '+_fmt(b.zhengGe.monthMainQiStem||'—')+'（'+_fmt(b.zhengGe.monthMainQiTenGod||b.zhengGe.benQiGod||'—')+'）。兩者分欄，不把月支本氣十神冒稱為格神。</div>';
    }else if(b.zhengGe&&b.zhengGe.touChu){
      h += '<div class="sline">取格依據：月支'+b.pillars.month.zhi+'藏'+b.zhengGe.touChu+'透干，對日主為'+b.zhengGe.geGod+'。</div>';
    }
    (b.huaQiAssessments||[]).forEach(function(a){
      function esc(text){return String(text||'').replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
      h += '<div class="sline bzx-hua-verdict"><b>'+esc(a.status)+'</b><p>'+esc(a.conclusion)+'</p>';
      h += '<details><summary>查看合化判讀依據</summary><p>'+esc(a.evidence.join('；'))+'。</p>';
      if(a.blockingEvidence.length)h += '<p>'+esc(a.blockingEvidence.join('；'))+'。</p>';
      if(a.requiredChecks.length)h += '<p>'+esc(a.requiredChecks.join('；'))+'。</p>';
      h += '<p>'+esc(a.policyNote)+'</p></details></div>';
    });
    if (favTxt) h += '<div class="sline">扶抑喜向：<span class="sgold">'+favTxt+'</span>'+(unfavTxt?' ・ 忌向：'+unfavTxt:'')+'</div>';
    if(b.fuyiAssessment)h += '<div class="sline">'+_fmt(b.fuyiAssessment.conclusion)+'</div>';
    if(typeof baziRootLines==='function')h += '<div class="sline bzx-root-facts">'+baziRootLines(b).map(_fmt).join('<br>')+'</div>';
    if(b.strengthAssessment)h += '<details><summary>查看旺衰與根氣依據</summary><p>'+b.strengthAssessment.evidence.map(_fmt).join('；')+'。</p><p>'+_fmt(b.strengthAssessment.disclaimer)+'</p></details>';
    if(b.seasonalAssessment)h += '<div class="sline">調候條件：'+_fmt(b.seasonalAssessment.conclusion)+'</div>';
    if (b.tiaohou && b.tiaohou.need) h += '<div class="sline">季節參考：'+(b.tiaohou.need.join('、'))+'（'+(b.tiaohou.reason||'窮通寶鑑')+'）</div>';
    if (curDy) h += '<div class="sline">現行大運：<b>'+(curDy.gz||'')+'</b>'+((curDy.startDate&&curDy.endDateExclusive)?'（'+curDy.startDate+' ～ '+curDy.endDateExclusive+'）':((curDy.ageStart!=null)?'（'+curDy.ageStart+'～'+curDy.ageEnd+'歲）':''))+'</div>';
    if (_meta && _meta.solarNote) h += '<div class="sline" style="font-size:.68rem;opacity:.7">真太陽時'+_meta.solarNote+'</div>';
    h += '</div></div>';

    }
    // AI 卡
    h += '<div class="bzx-ai-card"><div class="bzx-ai-title">🌙 AI 深度解讀</div>';
    h += '<div class="bzx-ai-desc">輕觸按鈕複製，貼到 AI 對話送出即可。提示詞已含排盤事實、模型限制與判讀規範。</div>';
    h += '<button class="bzx-ai-copy-btn" onclick="_baziCopy()">✦ 一鍵複製八字提示詞 ✦</button>';
    h += '<div class="bzx-ai-grid">';
    for (var a=0;a<AI_LIST.length;a++) {
      var ai = AI_LIST[a];
      h += '<button class="bzx-ai-sc" onclick="_baziOpenAI(\''+ai.id+'\',\''+ai.url+'\',this)">';
      h += '<img src="ai-icons/ai-'+ai.id+'.png" alt="'+ai.name+'"><span>'+ai.name+'</span></button>';
    }
    h += '</div><div class="bzx-ai-foot">點擊 AI 按鈕 → 自動複製＋開啟 → 貼上送出</div></div>';
    h += '<div style="text-align:center;margin-top:.2rem"><button type="button" class="at-share-button" onclick="_baziShare()" style="padding:.72rem 1.5rem;border-radius:12px;border:1px solid rgba(201,168,76,.5);background:linear-gradient(135deg,rgba(201,168,76,.18),rgba(201,168,76,.05));color:#c9a84c;font-family:inherit;font-size:.92rem;font-weight:600;letter-spacing:1px;cursor:pointer">製作分享卡</button></div>';
    h += '<div style="text-align:center"><button class="bzx-reset-btn" onclick="_baziReset()">重新排盤</button></div>';
    if(window.JYNativeAnalysis)h+=window.JYNativeAnalysis.render('bazi',b,{unknown:unknown});
    return h;
  }

  // ════════════════════════════════════════════════════════
  //  過場動畫（天干環 + 太極）
  // ════════════════════════════════════════════════════════
  function _showLoading(done, sealValues) {
    if (window.JYRitual) return window.JYRitual.play('bazi', {
      sealValues: sealValues || null,
      onComplete: done,
      onCancel: function(){}
    });
    if (typeof done === 'function') done();
  }

  // ════════════════════════════════════════════════════════
  //  工具：防呆格式化（任何形狀都不渲染出 [object Object]/undefined）
  // ════════════════════════════════════════════════════════
  function _fmt(v) {
    if (v == null) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    if (Array.isArray(v)) return v.map(_fmt).filter(Boolean).join('、');
    if (typeof v === 'object') {
      var pick = v.name || v.zh || v.desc || v.text || v.detail || v.label || v.gz || v.type || v.geName || v.note;
      if (pick) return String(pick);
      var parts = [];
      for (var key in v) { if (typeof v[key] === 'string' || typeof v[key] === 'number') parts.push(v[key]); }
      return parts.join(' ');
    }
    return '';
  }

  function _currentDayun(b) {
    if (!b || !Array.isArray(b.dayun)) return null;
    for (var i=0;i<b.dayun.length;i++) { if (b.dayun[i] && b.dayun[i].isCurrent) return b.dayun[i]; }
    return null;
  }

  // ════════════════════════════════════════════════════════
  //  buildBaziPrompt — 把排盤事實與流派模型分層組成完整提示詞
  // ════════════════════════════════════════════════════════
  function buildBaziPrompt(question, b, meta) {
    if(window.JYPromptPacket)return window.JYPromptPacket.build('bazi',b,question||'請完整分析本命與所問時段',{unknown:!!(meta&&meta.unknown),meta:meta});
    var L=['【本次資料與記憶邊界】本次只使用這份提示詞明列的原問題、排盤事實、條件與提問者本次提供的背景。不得引用、調用或暗中依賴帳號記憶、個人檔案、其他對話、先前占卜或先前生成的結論；不得用記憶補缺、推定人物身分、關係、事件或偏好。若本題需要舊資料，只有該資料在本提示詞中重列才可使用；未列明者一律視為未知，指出資料缺口，依本次資料回答。'], P=b.pillars||{}, G=b.gods||{}, CG=b.cangGan||{}, CS=b.cs||{}, NY=b.nayinAll||{};
    var keys=meta&&meta.unknown?['year','month','day']:['year','month','day','hour'];
    if(!window.BAZI_CORE||!window.BAZI_CORE.birthFacts)throw new Error('時間核對元件版本不足，請重新整理後排盤。');
    var birthFacts=window.BAZI_CORE.birthFacts(b,meta);
    var periodLabel=window.BAZI_CORE.periodLabel;
    var role={year:'年柱',month:'月柱',day:'日柱',hour:'時柱'};
    var palace={year:'祖上、家族根基、幼年環境',month:'父母、成長環境、事業平台',day:'本人、配偶與親密關係',hour:'子女、部屬、晚景與成果'};
    var pad=function(n){return String(n).padStart(2,'0');};
    var fmtDate=function(x){return x?String(x):'—';};
    var animal=(P.year&&ZODIAC_ANIMAL[P.year.zhi])||'';
    var policy=b.calculationPolicy||{};
    var spec=window.JY_BAZI_PROMPT_ROOT;
    if(!spec||typeof spec.rootProtocolLines!=='function')throw new Error('缺少 JS/bazi-prompt-root.js，無法生成八字證據提示詞');

    L.push('【已核對的出生時間與四柱】',JSON.stringify(birthFacts));
    L.push('年度及大運區間統一標示 UTC+8 民用時間；內部真太陽時讀數不得當成民用時間。藏干不等於透干，紫微時辰不得用來改寫八字時柱。');
    L.push('【角色】');
    L.push(spec.roleText('single'));
    L.push('');
    L.push('【使用者問題】');
    L.push(question||'未指定單一問題：請分析命格主軸、目前大運與未來三年的主要趨勢。');
    if(/(?:今生|此生|一生|終身|人生|生命).{0,8}(?:使命|天職|課題|意義|目的)|(?:使命|天職|生命目的|人生目的|生命意義|人生意義|終身課題|一生課題)/.test(question||''))L.push('【使命／終身課題題型】只能依本次原局與已提供的運限資料提出象徵性長期主題、可培養能力和現階段行動；不得宣稱唯一使命、命定職業、必然人生遭遇或沒有資料支持的年齡階段與過往經歷。長期趨勢與當前運限分開說明，仍須由本人經驗和現實選擇核對。');
    L.push('');
    L=L.concat(spec.rootProtocolLines());
    L.push('');

    L.push('【A. 排盤與曆法資料】');
    L.push('命主：'+(b.gender==='female'?'女命':'男命')+(animal?'・屬'+animal:'')+(meta&&meta.birthLine?'・'+meta.birthLine:''));
    if(meta&&meta.solarInfo&&!meta.unknown){
      var si=meta.solarInfo;
      L.push('民用出生時間校正為真太陽時：'+(si.trueSolarDateTime||'—')+'；經度 '+(meta&&meta.longitude!=null?Number(meta.longitude).toFixed(2)+'°':'未提供')+'；經度修正 '+Number(si.longitudeCorrectionMinutes||0).toFixed(2)+' 分、均時差 '+Number(si.equationOfTimeMinutes||0).toFixed(2)+' 分、DST '+Number(si.dstOffsetMinutes||0)+' 分；時區 '+(si.timezoneId||'固定UTC偏移')+'。');
      L.push('精度提醒：真太陽時顯示到秒是曆法換算結果，不會提高原始出生紀錄的可信精度；若原始資料只到分鐘，判讀仍以分鐘級處理。');
      if(si.timezoneSource==='fixed-offset')L.push('時區精度：本次只有固定 UTC 偏移；若接近時辰、換日或節氣邊界，補上 IANA 時區後可進一步核對歷史 DST／時區變更。');
      if(si.civilTimeStatus==='ambiguous-earlier')L.push('DST 重疊警告：該民用時間對應兩個瞬間，本次採較早一次；須確認出生證明記錄採哪一個偏移。');
      if(si.civilTimeStatus==='nonexistent-compatible')L.push('DST 缺口警告：輸入的民用時間在該地不存在，本次採相容解析，邊界相關判讀的把握度較低。');
    }else if(meta&&meta.solarNote&&!meta.unknown){L.push('真太陽時：'+meta.solarNote+'。');}
    L.push('排盤政策：曆法引擎 '+(policy.calendarEngine||'未提供')+(policy.calendarEngineVersion?' '+policy.calendarEngineVersion:'')+'；計算精度註記 '+(policy.calendarPrecision||'未標示')+'；換日 '+(policy.dayBoundaryLabel||'未標示')+'；流年以'+(policy.annualBoundary||'立春')+'為界；大運採半開區間 [起點,下一起點)；目前運勢比較基準 '+(policy.referenceTimeBasis||'未標示')+'。');
    if(policy.birthInstant)L.push('原始出生瞬間：'+policy.birthInstant+'；節氣基準：'+policy.termTimeBasis+'；起運方法：'+policy.qiyunMethod+'。');
    if(policy.calendarFallback)L.push('精度提醒：本次使用備援近似曆法；節氣、23時或交運邊界附近宜降低精確度並核對正式曆表。');
    if(meta&&meta.unknown)L.push('時辰未知：目前以午時暫排。時柱、時柱十神與藏干、命宮／胎息類資料、部分神煞、真太陽時細節及精確起運時刻的把握度較低；請以年、月、日三柱作主要依據，並分開說明時柱候選。');
    keys.forEach(function(k){
      var p=P[k]||{}, gd=G[k]||{}, cg=Array.isArray(CG[k])?CG[k]:[];
      var zgs=Array.isArray(gd.zhi)?gd.zhi:[];
      L.push('・'+role[k]+'：'+(p.gan||'')+(p.zhi||'')+'；天干十神 '+(k==='day'?'日主':(_fmt(gd.gan)||'—'))+'；藏干 '+(cg.join('、')||'—')+(zgs.length?'（'+zgs.join('、')+'）':'')+(CS[k]?'；十二長生 '+_fmt(CS[k]):'')+(NY[k]?'；納音 '+_fmt(NY[k]):''));
    });
    if (meta && meta.unknown) {
      if(typeof baziRootLines==='function')L=L.concat(baziRootLines(b,{unknown:true}));
      L.push('【三柱分析】出生時辰未知，已排除午時時柱及其衍生旺衰比例、喜忌、神煞和精確起運。請依年、月、日三柱分析可確認的結構；可能隨時柱或節氣／換日邊界改變的部分列為候選，確認時辰後再定。');
      if(window.JYNativeAnalysis)L.push(window.JYNativeAnalysis.prompt('bazi',b,question,{unknown:!!(meta&&meta.unknown)}));
    return L.concat(spec.universalRulesLines(), spec.domainRouterLines('single'), spec.answerContractLines('single'), spec.brandTailLines()).join('\n');
    }
    if(b.renyuan)L.push('・人元司令：'+_fmt(b.renyuan)+'（輔助月令用事，不改變月柱）。');
    if(b.kongwang){var kw=[].concat(b.kongwang.year||[],b.kongwang.day||[]).filter(function(v,i,a){return v&&a.indexOf(v)===i;});if(kw.length)L.push('・空亡：'+kw.join('、')+'。');}
    if(b.qiyun){L.push('・起運：'+(b.qiyun.startAgeText||'—')+'；交運點 '+fmtDate(b.qiyun.startUtc8)+'（UTC+8 民用時間）'+'；順逆 '+(b.qiyun.direction==='forward'?'順行':'逆行')+'；取'+(b.qiyun.referenceJie||'節')+' '+fmtDate(b.qiyun.referenceJieDate)+'（UTC+8 民用時間）'+'；精度 '+(b.qiyun.precision||'未標示')+'。');}
    L.push('四柱宮位傳統象義：年柱＝'+palace.year+'；月柱＝'+palace.month+'；日柱＝'+palace.day+'；時柱＝'+palace.hour+'。請與十神、生剋、歲運及現實情境綜合。');
    L.push('');

    L.push('【原局干支作用——由核心唯一計算】');
    var interactions=[];
    (b.branchInteractions||[]).forEach(function(x){
      if(!x)return; interactions.push('・'+(x.type||x.typeCode||'作用')+'：'+(x.desc||((x.branches||[]).join('')))+(x.adjudication?'；成勢裁決 '+x.adjudication.formationStatus+'，化氣 '+x.adjudication.transformationStatus:(x.effect?'；'+x.effect:''))+(x.typeCode==='COMBINATION_2'?'；僅代表六合配對，是否合化待審':''));
    });
    (b.hiddenInteractions||[]).forEach(function(x){if(x&&x.zh)interactions.push('・暗合參考：'+x.zh+'（與明見刑沖合害共同衡量）。');});
    if(b.hiddenInteractionPolicy&&!b.hiddenInteractionPolicy.enabled)L.push('暗合政策：'+b.hiddenInteractionPolicy.reason);
    if(interactions.length)L.push(interactions.join('\n'));else L.push('原局未檢出需特別列示的明顯刑沖合害破、三合三會或半合拱合。');
    L.push('判讀提示：配對存在後，仍需以月令、透干、引化、同黨、沖破與全局氣勢判斷是否成化；沖、刑、害、破的方向則結合所動之柱、十神、喜忌與歲運。');
    L.push('');

    L.push('【B. 前端流派模型（供交叉核對）】');
    L.push('日主 '+(b.dm||'')+'（'+(b.dmEl||'')+'），生於'+((P.month&&P.month.zhi)||'')+'月；月令狀態 '+(b.dmMonthState||'未提供')+'；天干得勢門檻模型 '+(b.deShi?'達標':'未達標')+'（本模型須其他三干至少兩干為印比；未達標不代表沒有生扶，請以各柱明列十神核對）。');
    if(b.tongGen&&b.tongGen.zh)L.push('通根：'+b.tongGen.zh+'。');
    L.push('本系統旺衰模型判為：'+(b.strongLevel||(b.strong?'身強':'身弱'))+(b.strengthAssessment&&b.strengthAssessment.integratedDirection?'；整合方向 '+b.strengthAssessment.integratedDirection:'')+(b.strengthAssessment&&b.strengthAssessment.monthSupportClass?'；月令 '+b.strengthAssessment.monthSupportClass:'')+(b.selfPts!=null?'；自黨相對分 '+Math.round(b.selfPts):'')+(b.strengthConflict?'；存在實質反向作用，需複核':'')+'。');
    if(b.strengthNote)L.push('旺衰複核提示：'+(typeof b.strengthNote==='string'?b.strengthNote:[b.strengthNote.zh].concat(b.strengthNote.notes||[]).filter(Boolean).join('；')));
    if(b.strengthAssessment&&b.strengthAssessment.disclaimer)L.push('旺衰模型說明：'+b.strengthAssessment.disclaimer);
    if(b.ep){L.push('五行相對權重（僅供本模型內比較，不是古籍固定比例）：'+['木','火','土','金','水'].map(function(e){return e+Math.round(b.ep[e]||0)+'%';}).join('、')+'。');}
    if(b.specialStructure){L.push('特殊格局資料：'+(b.specialStructure.type||'')+'；'+(b.specialStructure.desc||'')+'。');}
    if(typeof baziHuaQiLines==='function')L=L.concat(baziHuaQiLines(b));
    if(typeof baziCoreAnalysisLines==='function')L=L.concat(baziCoreAnalysisLines(b));
    if(Array.isArray(b.specialStructureCandidates)&&b.specialStructureCandidates.length){
      L.push('特殊格局待審候選：'+b.specialStructureCandidates.map(function(c){return (c.type||'候選')+'；支持：'+((c.evidence||[]).join('、')||'—')+'；阻礙：'+((c.blockingEvidence||[]).join('、')||'未列')+'；尚須檢查：'+((c.requiredChecks||[]).join('、')||'—');}).join('｜')+'。這些候選不自動覆蓋扶抑喜忌。');
    }
    if(!b.specialStructure&&b.zhengGe&&b.zhengGe.geName){
      if(b.zhengGe.isSpecial)L.push('月令取格：'+b.zhengGe.geName+'；格局核心 '+(b.zhengGe.patternTenGod||b.zhengGe.geGod||'—')+(b.zhengGe.patternStem?'（'+b.zhengGe.patternStem+'）':'')+'；月支本氣 '+(b.zhengGe.monthMainQiStem||'—')+'（'+(b.zhengGe.monthMainQiTenGod||b.zhengGe.benQiGod||'—')+'）。特殊格局名稱與月支本氣十神分欄，不把本氣十神稱為格神。');
      else L.push('月令取格：'+b.zhengGe.geName+(b.zhengGe.geGod?'（格神 '+b.zhengGe.geGod+'）':'')+'。取格是觀察框架，不可單獨代替旺衰、調候與全局生剋。');
    }
    if(b.guanShaMix&&b.guanShaMix.zh)L.push('官殺辨析：'+b.guanShaMix.zh);
    if(Array.isArray(b.strengthPattern)&&b.strengthPattern.length)L.push('旺衰結構候選標記：'+b.strengthPattern.map(function(x){return (x.type||'未命名')+(x.el?'（'+(Array.isArray(x.el)?x.el.join('、'):x.el)+'）':'');}).join('、')+'。請用月令、根氣、透干與制化覆核，再判斷它如何影響喜忌與本題。');
    L.push('扶抑喜用候選：'+(Array.isArray(b.fav)&&b.fav.length?b.fav.join('、'):'—')+'；忌神候選：'+(Array.isArray(b.unfav)&&b.unfav.length?b.unfav.join('、'):'—')+'。');
    if(b.wuxingStance&&b.wuxingStance.summary)L.push('本系統扶抑基準五行立場：'+b.wuxingStance.summary+'。若不同流派取用相反，請比較爭點、採用理由與會使判斷改變的條件。');
    if(b.tiaohou&&b.tiaohou.need&&b.tiaohou.need.length)L.push('季節取用入口：候選五行 '+b.tiaohou.need.join('、')+(b.tiaohou.avoid&&b.tiaohou.avoid.length?'；避 '+b.tiaohou.avoid.join('、'):'')+'；理由 '+(b.tiaohou.reason||'')+' '+(b.tiaohou.detail||'')+'；判讀狀態 '+(b.tiaohou.priority||'未標示')+'。'+(b.tiaohou.sourcePolicy||'調候為傳統季節象義')+(b.tiaohou.sourceUrl?'；校對來源 '+b.tiaohou.sourceUrl:'')+'。'+(b.tiaohou.integrationNote||'調候與扶抑分開判讀。'));
    if(b.medicineGod)L.push('病藥模型：'+_fmt(b.medicineGod)+'。');
    if(b.relayGod)L.push('通關模型：'+_fmt(b.relayGod)+'。');
    L.push(policy.relativeWeightDisclaimer||'以上旺衰、五行比例與吉凶分數均為相對模型，不是客觀測量。');
    L.push('');

    L.push('【大運與流年資料】');
    if(Array.isArray(b.dayun)){
      b.dayun.filter(function(d){return d&&d.gz&&d.gz!=='小運';}).forEach(function(d){
        L.push('・'+d.gz+'：'+periodLabel(d)+(d.god?'；干十神 '+d.god:'')+(d.zGod?'；支本氣十神 '+d.zGod:'')+(d.luckLabel?'；模型標記 '+d.luckLabel:'')+(d.isCurrent?' ★現行':''));
      });
    }
    var cur=_currentDayun(b);
    if(cur){
      L.push('現行大運：'+cur.gz+'，'+periodLabel(cur)+'。');
      if(cur.phaseNow)L.push('常用前後段觀察：目前為'+cur.phaseNow.half+'，觀察重點 '+cur.phaseNow.gz+'（'+cur.phaseNow.el+'、'+cur.phaseNow.god+'），至 '+fmtDate(cur.phaseNow.untilDate)+'（'+(cur.timeBasis||'盤內時間')+'）；但'+cur.phaseNow.disclaimer);
      if(cur.phaseNow&&cur.phaseNow.nextDaYun)L.push('下一步大運：'+cur.phaseNow.nextDaYun.gz+'（模型標記 '+(cur.phaseNow.nextDaYun.luckLabel||'—')+'）。');
    }
    if(b.liuNianGZ)L.push('目前流年：'+b.liuNianGZ+'（以立春為年界；對應年份 '+((b.liuNianPeriod&&b.liuNianPeriod.year)||'—')+'）。');
    var refYear=window.BAZI_CORE.getYearGanZhiAt(b.calculationPolicy.referenceInstant).year;
    var future=[];
    (b.dayun||[]).forEach(function(d){(d&&d.liuNian||[]).forEach(function(x){if(x&&x.year>=refYear&&x.year<=refYear+3&&!future.some(function(y){return y.year===x.year&&y.periodStart===x.periodStart&&y.dayun===d.gz;}))future.push(Object.assign({dayun:d.gz},x));});});
    future.sort(function(a,c){return a.year-c.year;});
    if(future.length)L.push('近四個立春年度（交運年分段列出）：'+future.map(function(x){return x.year+' '+x.gz+'（大運 '+x.dayun+'；模型 '+(x.level||'未評')+'；區間 '+periodLabel(x)+'）';}).join('；')+'。');
    L.push('流年與大運的「吉凶等級」是前端相對排序；刑沖合害、三合三會在此列為觸發。請回到干支、十神、原局承受與題目領域自行判讀。');
    L.push('');

    var ss=[];
    (b.shensha||[]).forEach(function(x){var t=x&&x.name?x.name:_fmt(x);if(t&&ss.indexOf(t)<0)ss.push(t);});
    (b.extraShenSha||[]).forEach(function(x){var t=x&&x.name?x.name:_fmt(x);if(t&&ss.indexOf(t)<0)ss.push(t);});
    if(ss.length){L.push('【神煞資料（輔助）】');L.push(ss.join('、')+'。請放回干支生剋、格局、宮位與歲運中綜合。');L.push('');}

    if(window.JYNativeAnalysis)L.push(window.JYNativeAnalysis.prompt('bazi',b,question,{unknown:!!(meta&&meta.unknown)}));
    L=L.concat(spec.universalRulesLines());
    L.push('');
    L=L.concat(spec.domainRouterLines('single'));
    L.push('');
    L=L.concat(spec.answerContractLines('single'));
    L.push('');
    L=L.concat(spec.brandTailLines());
    return L.join('\n');
  }
  window.buildBaziPrompt = buildBaziPrompt;

  // ════════════════════════════════════════════════════════
  //  排盤（呼叫既有引擎，不重造）
  // ════════════════════════════════════════════════════════
  function _doCast() {
    var epoch=++_castEpoch;
    _bzxClearErr();
    var dateEl = document.getElementById('bzx-date');
    var timeEl = document.getElementById('bzx-time');
    var unknownEl = document.getElementById('bzx-unknown');
    var cityEl = document.getElementById('bzx-city');
    var qEl = document.getElementById('bzx-q');

    var dv = dateEl ? dateEl.value : '';
    if (!dv) { _bzxErr('請選擇出生日期（國曆）'); return; }
    var dp = dv.split('-');
    var y = parseInt(dp[0], 10), m = parseInt(dp[1], 10), d = parseInt(dp[2], 10);
    if (!y || !m || !d) { _bzxErr('出生日期格式不正確'); return; }
    if (!window.JY_PICKER.validDate(y, m, d, 2100)) { _bzxErr('請選擇有效的國曆日期（1900–2100）'); return; }

    var unknown = unknownEl ? unknownEl.checked : false;
    var hh = 12, mm = 0;
    if (!unknown) {
      var tv = timeEl ? timeEl.value : '';
      if (!tv) { _bzxErr('請選擇出生時間，或勾選「不知時辰」'); return; }
      var tp = tv.split(':');
      hh = parseInt(tp[0], 10); mm = parseInt(tp[1], 10);
      if (!Number.isInteger(hh) || !Number.isInteger(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) { _bzxErr('出生時間格式不正確'); return; }
    }

    if (!cityEl || cityEl.value === '') { _bzxErr('請選擇出生地點'); return; }
    var ci = parseInt(cityEl.value, 10);
    var city = CITY[ci] || CITY[CITY.length - 1];
    var question = qEl ? qEl.value.trim() : '';

    if (typeof window.computeBazi !== 'function' && typeof computeBazi !== 'function') {
      // 引擎還沒背景載入完 → 即時補載 bazi.js / bazi_upgrade.js / solar-location.js 再排
      _ensureEngine(function (ok) {
        if(epoch!==_castEpoch)return;
        if (!ok) { _bzxErr('八字引擎載入失敗：請確認 JS/bazi.js、bazi_upgrade.js、solar-location.js 已上傳並強制重新整理'); return; }
        _castWith(y, m, d, hh, mm, unknown, city, question);
      });
      return;
    }
    _castWith(y, m, d, hh, mm, unknown, city, question);
  }

  // 確保排盤引擎已載入（缺則依序補載；通常進站 4 秒內已背景載入，這裡只是保險）
  function _ensureEngine(cb) {
    var need = [];
    if (typeof window.Solar === 'undefined') need.push('JS/vendor/lunar.js');
    if (typeof window.BaziCalendarCore === 'undefined') need.push('JS/bazi-calendar-core.js?v=20260912engine2');
    if (typeof calcTrueSolarTime !== 'function') need.push('JS/solar-location.js?v=20260923final1');
    if (typeof computeBazi !== 'function') need.push('JS/bazi.js?v=20260925engine1');
    if (typeof enhanceBazi !== 'function') need.push('JS/bazi_upgrade.js?v=20260925engine1');
    if (!need.length) { cb(true); return; }
    if (typeof window._jyLazyScript !== 'function') { cb(typeof computeBazi === 'function'); return; }
    var idx = 0;
    (function next() {
      if (idx >= need.length) { cb(typeof computeBazi === 'function'); return; }
      window._jyLazyScript(need[idx++], function () { next(); });
    })();
  }

  // 真正執行：真太陽時校正 → computeBazi → enhanceBazi → buildBaziPrompt
  // 2026-11-12：過場改成立體四柱殿後，柱上要刻真正的干支，所以先把四柱算出來交給過場；正式排盤仍在過場結束後照原流程重算，結果相同。
  function _sealPillars(y, m, d, hh, mm, unknown, city) {
    try {
      var sY = y, sM = m, sD = d, sHH = hh, sMM = mm, si = null;
      if (typeof calcTrueSolarTime === 'function') { si = calcTrueSolarTime(y, m, d, hh, mm, city.lng, city.tz, city.tzid); if (si) { sY = si.year; sM = si.month; sD = si.day; sHH = si.hour; sMM = si.minute; } }
      var b = computeBazi(sY, sM, sD, sHH, sMM, _gender, {second:(si&&si.second)||0,trueSolarTimeApplied:!!si,birthInstant:si&&si.utcTimestamp,civilTimeStatus:si&&si.civilTimeStatus,timezoneId:city.tzid||null,timezoneOffset:city.tz,longitude:city.lng,dayBoundaryMode:_dayBoundaryMode});
      if (!b || !b.pillars) return null;
      return ['year','month','day','hour'].map(function (k) { var p = b.pillars[k] || {}; return k === 'hour' && unknown ? '未定' : (p.gan || '') + (p.zhi || ''); });
    } catch (e) { return null; }
  }
  function _castWith(y, m, d, hh, mm, unknown, city, question) {
    var _seal = _sealPillars(y, m, d, hh, mm, unknown, city);
    _showLoading(function () {
      try {
        // 真太陽時校正（含經度時差＋均時差）→ 餵 computeBazi
        var sY = y, sM = m, sD = d, sHH = hh, sMM = mm, solarNote = '';
        if (typeof calcTrueSolarTime === 'function') {
          var si = calcTrueSolarTime(y, m, d, hh, mm, city.lng, city.tz, city.tzid);
          if (si) { sY = si.year; sM = si.month; sD = si.day; sHH = si.hour; sMM = si.minute; solarNote = si.note || ''; }
        }
        var bazi = computeBazi(sY, sM, sD, sHH, sMM, _gender, {second:(si&&si.second)||0,trueSolarTimeApplied:!!si,birthInstant:si&&si.utcTimestamp,civilTimeStatus:si&&si.civilTimeStatus,timezoneId:city.tzid||null,timezoneOffset:city.tz,longitude:city.lng,dayBoundaryMode:_dayBoundaryMode});
        if (!bazi) { _bzxErr('排盤失敗，請確認出生資料後重試'); return; }
        try { if (typeof enhanceBazi === 'function') enhanceBazi(bazi); } catch (e) { console.error('[bazi] enhance', e); }

        var pad = function (n) { return (n < 10 ? '0' : '') + n; };
        _meta = {
          gender: _gender,
          question: question,
          birthLine: '國曆 ' + y + '/' + pad(m) + '/' + pad(d) + (unknown ? '（時辰未知，以午時暫排）' : ' ' + pad(hh) + ':' + pad(mm)) + '・' + city.n.replace(/（.*/, ''),
          solarNote: solarNote,
          solarInfo: (typeof si !== 'undefined' ? si : null),
          timezoneId: city.tzid || null,
          longitude: city.lng,
          timezoneOffset: city.tz,
          unknown: unknown,
          dayBoundaryMode: _dayBoundaryMode
        };
        _bazi = bazi;
        _lastPrompt = buildBaziPrompt(question, bazi, _meta);
        _phase = 'result';
        _render();
        _getWrap().scrollTop = 0;
      } catch (e) {
        console.error('[bazi] cast error', e);
        _bzxErr('排盤計算發生問題，請重試或更換出生資料');
      }
    }, _seal);
  }

  // ════════════════════════════════════════════════════════
  //  複製 / 開 AI（比照梅花）
  // ════════════════════════════════════════════════════════
  function _fallbackCopy(text) {
    try { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); } catch (e) {}
  }

  // ════════════════════════════════════════════════════════
  //  Public API
  // ════════════════════════════════════════════════════════
  window._baziShare = function () {
    if (!window.JYShareCard) { _bzxErr('分享元件載入中，請稍候再試一次'); return; }
    var _unknownHour = !!(_meta && _meta.unknown);
    var b = _bazi || {}, P = b.pillars || {};
    function pil(k, label) { var p = P[k] || {}; return { label: label, gan: p.gan || '', zhi: p.zhi || '' }; }
    var cur = _currentDayun(b);
    var dm = (b.dm || '') + (b.dmEl ? '（' + b.dmEl + '行）' : '') + (_unknownHour ? '' : ' ・ ' + (b.strongLevel || (b.strong ? '身強' : '身弱')));
    // 時辰未知：三柱照實，時柱標「未定」；強弱、喜用與大運需要時柱與起運時刻，確認時辰後才判定。
    var hourPillar = _unknownHour ? { label: '時柱', gan: '', zhi: '', pending: true } : pil('hour', '時柱');
    JYShareCard.open('bazi', {
      question: (_meta && _meta.question) || '',
      pillars: [pil('year', '年柱'), pil('month', '月柱'), pil('day', '日柱'), hourPillar],
      dayMaster: dm,
      yongShen: _unknownHour ? '確認時辰後判定' : (Array.isArray(b.fav) ? b.fav.join('、') : ''),
      dayun: _unknownHour ? '確認時辰後計算' : (cur ? ((cur.gz || '') + (cur.startDate && cur.endDateExclusive ? '（' + cur.startDate + '～' + cur.endDateExclusive + '）' : (cur.ageStart != null ? '（' + cur.ageStart + '～' + cur.ageEnd + '歲）' : ''))) : '')
    });
  };

  window._baziOpenFullSuite = function () {
    if (typeof window._baziFullSuiteOpen !== 'function') {
      _bzxErr('完整八字功能仍在載入，請稍候再試一次');
      return;
    }
    var w = _getWrap();
    if (w) w.style.display = 'none';
    try { document.body.style.overflow = ''; } catch (e) {}
    window._baziFullSuiteOpen();
  };

  window._baziStandaloneOpen = function () {
    _phase = 'input'; _bazi = null; _meta = null; _lastPrompt = '';
    var w = _getWrap();
    w.style.display = 'block';
    try { document.body.style.overflow = 'hidden'; } catch (e) {}
    _render();
    w.scrollTop = 0;
  };
  window._baziClose = function () {
    _castEpoch++;
    if(window.JYRitual)window.JYRitual.cancel('bazi');
    _closeSheet();
    var w = _getWrap();
    if (w) w.style.display = 'none';
    if (window.JY_ATELIER) window.JY_ATELIER.restoreEntrance();
    try { document.body.style.overflow = ''; } catch (e) {}
  };
  window._baziSetGender = function (g) {
    _gender = g;
    var btns = document.querySelectorAll('#bzx-screen .bzx-gbtn');
    if (btns && btns.length === 2) {
      btns[0].classList.toggle('active', g === 'male');
      btns[1].classList.toggle('active', g === 'female');
      btns[0].setAttribute('aria-pressed', String(g === 'male'));
      btns[1].setAttribute('aria-pressed', String(g === 'female'));
    }
  };
  window._baziSetDayBoundary = function (mode) {
    _dayBoundaryMode = mode === 'MIDNIGHT_00' ? 'MIDNIGHT_00' : 'ZI_HOUR_23';
    var btns = document.querySelectorAll('#bzx-screen .bzx-dbtn');
    if (btns && btns.length === 2) {
      btns[0].classList.toggle('active', _dayBoundaryMode === 'ZI_HOUR_23');
      btns[1].classList.toggle('active', _dayBoundaryMode === 'MIDNIGHT_00');
      btns[0].setAttribute('aria-pressed', String(_dayBoundaryMode === 'ZI_HOUR_23'));
      btns[1].setAttribute('aria-pressed', String(_dayBoundaryMode === 'MIDNIGHT_00'));
    }
  };
  window._baziToggleUnknown = function () {
    var u = document.getElementById('bzx-unknown'), t = document.getElementById('bzx-time');
    if (t) { t.disabled = !!(u && u.checked); t.style.opacity = (u && u.checked) ? '.4' : '1'; }
  };
  window._baziDoCast = function () {
    if(window.JYRitual && window.JYRitual.isActive())return; _doCast(); };
  window._baziCopy = function () {
    if (!_lastPrompt) return;
    var ok = function () {
      var btn = document.querySelector('#bzx-screen .bzx-ai-copy-btn');
      if (btn) { var o = btn.innerHTML; btn.innerHTML = '✓ 已複製！貼到 AI 送出即可'; setTimeout(function () { btn.innerHTML = o; }, 2500); }
    };
    if (window.JYPromptPacket || (navigator.clipboard && navigator.clipboard.writeText)) {
      (window.JYPromptPacket?window.JYPromptPacket.copy(_lastPrompt):navigator.clipboard.writeText(_lastPrompt)).then(ok, function () { _fallbackCopy(_lastPrompt); ok(); });
    } else { _fallbackCopy(_lastPrompt); ok(); }
  };
  window._baziOpenAI = function (id, url, btn) {
    var open = function () {
      var s = btn && btn.querySelector('span'); var nm = s ? s.textContent : '';
      if (s) s.textContent = '已複製！';
      setTimeout(function () { window.open(url, '_blank'); }, 280);
      setTimeout(function () { if (s) s.textContent = nm; }, 2000);
    };
    if (!_lastPrompt) { window.open(url, '_blank'); return; }
    if (window.JYPromptPacket || (navigator.clipboard && navigator.clipboard.writeText)) {
      (window.JYPromptPacket?window.JYPromptPacket.copy(_lastPrompt):navigator.clipboard.writeText(_lastPrompt)).then(open, function () { _fallbackCopy(_lastPrompt); open(); });
    } else { _fallbackCopy(_lastPrompt); open(); }
  };
  window._baziReset = function () {
    _phase = 'input';
    _render();
    _getWrap().scrollTop = 0;
  };


  // ════════════════════════════════════════════════════════
  //  v80.30 自訂選擇器（日期 / 時間 / 地點）— 取代手機原生 UI
  //  全部寫回隱藏欄位 bzx-date / bzx-time / bzx-unknown / bzx-city，
  //  _doCast 與引擎、buildBaziPrompt 完全沿用、不動。
  // ════════════════════════════════════════════════════════
  var WK = ['日','一','二','三','四','五','六'];
  var SC_N = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  var SC_R = ['23–01','01–03','03–05','05–07','07–09','09–11','11–13','13–15','15–17','17–19','19–21','21–23'];
  var CITY_GROUPS = [
    {g:'北部', idx:[0,1,6,2,7,14]},
    {g:'中部', idx:[3,8,9,10,11]},
    {g:'南部', idx:[4,5,12,13]},
    {g:'東部', idx:[15,16]},
    {g:'離島', idx:[17,18,19]},
    {g:'港澳・中國・星馬', idx:[20,21,22,23,24,25,26,27]},
    {g:'日韓', idx:[28,29]},
    {g:'歐美・澳洲', idx:[30,31,32,33,34,35,36]},
    {g:'其他', idx:[37]}
  ];

  function _pad2(n){ return (n<10?'0':'')+n; }
  function _daysInMonth(y,m){ return new Date(y, m, 0).getDate(); }
  function _firstDow(y,m){ return new Date(y, m-1, 1).getDay(); }
  function _scIdx(hh){ return Math.floor(((hh+1)%24)/2); }
  function _shichen(hh){ var i=_scIdx(hh); return SC_N[i]+'時 ('+SC_R[i]+')'; }
  function _shichenShort(hh){ return SC_N[_scIdx(hh)]+'時'; }
  function _cityShort(i){ return (CITY[i]?CITY[i].n:'').replace(/[／（(].*$/,''); }

  // ── 欄位顯示 ──
  function _dateInner(){
    if(!_selDate) return '<span class="ph">請選擇出生日期</span><span class="chev">▾</span>';
    var p=_selDate.split('-'), y=+p[0], m=+p[1], d=+p[2];
    var wk=WK[new Date(y,m-1,d).getDay()];
    return '<span class="val">'+y+' 年 '+m+' 月 '+d+' 日（週'+wk+'）</span><span class="chev">▾</span>';
  }
  function _timeInner(){
    if(_selUnknown) return '<span class="val">不知時辰（午時暫排）</span><span class="chev">▾</span>';
    if(!_selTime) return '<span class="ph">請選擇出生時間</span><span class="chev">▾</span>';
    var hh=parseInt(_selTime.split(':')[0],10);
    return '<span class="val">'+_selTime+'　'+_shichenShort(hh)+'</span><span class="chev">▾</span>';
  }
  function _cityInner(){
    if(_selCity===''||_selCity==null) return '<span class="ph">請選擇出生地點</span><span class="chev">▾</span>';
    return '<span class="val">'+_cityShort(parseInt(_selCity,10))+'</span><span class="chev">▾</span>';
  }
  function _lateZi(){return !_selUnknown&&/^23:/.test(_selTime||'');}
  function _bzxSyncFields(){
    var zi=document.getElementById('bzx-zi'); if(zi) zi.hidden=!_lateZi();
    var a=document.getElementById('bzx-fld-date'); if(a) a.innerHTML=_dateInner();
    var b=document.getElementById('bzx-fld-time'); if(b){ b.innerHTML=_timeInner(); b.classList.toggle('dim',!!_selUnknown); }
    var c=document.getElementById('bzx-fld-city'); if(c) c.innerHTML=_cityInner();
    var hd=document.getElementById('bzx-date'); if(hd) hd.value=_selDate;
    var ht=document.getElementById('bzx-time'); if(ht) ht.value=_selTime;
    var hu=document.getElementById('bzx-unknown'); if(hu) hu.checked=!!_selUnknown;
    var hc=document.getElementById('bzx-city'); if(hc) hc.value=_selCity;
  }

  // ── 內嵌錯誤（取代 alert）──
  function _bzxMarkField(msg){ /* 2026-11-12：漏填時把那一欄框起來並捲到眼前，提示消失後使用者仍看得到要補哪裡 */ try{ var id=/日期/.test(msg)?'bzx-fld-date':/時間|時辰/.test(msg)?'bzx-fld-time':/地點/.test(msg)?'bzx-fld-city':''; var f=id&&document.getElementById(id); if(!f) return; f.style.outline='2px solid #e8a33c'; f.style.outlineOffset='3px'; f.style.boxShadow='0 0 0 6px rgba(232,163,60,.18)'; setTimeout(function(){ try{ if(f.offsetParent!==null) f.scrollIntoView({behavior:'smooth',block:'center'}); }catch(x){} },450); var clear=function(){ f.style.outline='';f.style.outlineOffset='';f.style.boxShadow=''; f.removeEventListener('click',clear); }; f.addEventListener('click',clear); setTimeout(clear,12000); }catch(z){} }
  function _bzxErr(msg){ var e=document.getElementById('bzx-err'); _bzxMarkField(msg); if(e&&e.offsetParent===null&&window.JYShareCard&&window.JYShareCard.notice){ window.JYShareCard.notice('⚠ '+msg); return; } if(e){ e.textContent='⚠ '+msg; e.classList.add('show'); try{e.scrollIntoView({behavior:'smooth',block:'center'});}catch(x){} } else { try{alert(msg);}catch(z){} } }
  function _bzxClearErr(){ var e=document.getElementById('bzx-err'); if(e) e.classList.remove('show'); }

  // ── 底部 sheet 基礎 ──
  var _sheetType='', _sheetDispose=null;
  function _openSheet(title, sub, body, foot, prepare){
    _closeSheet(true);
    var bd=document.createElement('dialog'); bd.id='bzx-sheet-bd'; bd.className='bzx-sheet-bd show'; bd.setAttribute('role','presentation');
    bd.onclick=function(e){ if(e.target===bd) _closeSheet(); };
    bd.onkeydown=function(e){ if(e.key==='Escape') _closeSheet(); };
    bd.innerHTML='<div class="bzx-sheet" id="bzx-sheet" role="dialog" aria-modal="true" aria-label="'+title+'"><div class="bzx-sheet-grip"></div>'+
      '<div class="bzx-sheet-title">'+title+'</div>'+
      '<div class="bzx-sheet-sub" id="bzx-sheet-sub">'+(sub||'')+'</div>'+
      '<div id="bzx-sheet-body">'+body+'</div>'+
      (foot?'<div class="bzx-sheet-foot"><button class="bzx-sheet-btn" onclick="_bzxSheetCancel()">取消</button><button class="bzx-sheet-btn go" onclick="_bzxSheetConfirm()">確定</button></div>':'')+
      '</div>';
    if(prepare) prepare(bd.querySelector('#bzx-sheet-body'));
    _sheetDispose=window.JY_PICKER.mount(bd,'#bzx-sheet-body',_closeSheet);
  }

  function _closeSheet(){ if(_sheetDispose){ var dispose=_sheetDispose; _sheetDispose=null; dispose(); } }
  function _setSub(t){ var s=document.getElementById('bzx-sheet-sub'); if(s) s.innerHTML=t; }
  function _setBody(h){ var b=document.getElementById('bzx-sheet-body'); if(b){ b.innerHTML=h; b.scrollTop=0; window.JY_PICKER.refresh(document.getElementById('bzx-sheet-bd')); } }
  window._bzxSheetCancel=function(){ _closeSheet(); };
  window._bzxSheetConfirm=function(){
    if(_sheetType==='date'){
      _selDate=_dpY+'-'+_pad2(_dpM)+'-'+_pad2(_dpD);
    } else if(_sheetType==='time'){
      if(_tpUnknown){ _selUnknown=true; _selTime=''; }
      else { _selUnknown=false; _selTime=_pad2(_tpH)+':'+_pad2(_tpM); }
    }
    _bzxClearErr(); _bzxSyncFields(); _closeSheet();
  };

  // ── 日期選擇器 ──
  var _dpY=1990,_dpM=1,_dpD=1,_dpMode='day',_dpDec=1988;
  window._bzxOpenDate=function(){
    _sheetType='date';
    if(_selDate){ var p=_selDate.split('-'); _dpY=+p[0]; _dpM=+p[1]; _dpD=+p[2]; }
    else { _dpY=1990; _dpM=1; _dpD=1; }
    _dpMode='day';
    _openSheet('出生日期','國曆，點上方年月可快速跳轉', '', true, _dpRenderDay);
  };
  function _dpClampDay(){ var dim=_daysInMonth(_dpY,_dpM); if(_dpD>dim) _dpD=dim; if(_dpD<1) _dpD=1; }
  function _dpRenderDay(initialBody){
    _dpClampDay();
    var h='<div class="bzx-cal-nav"><button type="button" onclick="_bzxDpNav(-1)">‹</button>'+ 
      '<button type="button" class="bzx-cal-ttl jy-picker-title-button" onclick="_bzxDpMode(\'year\')">'+_dpY+' 年 '+_dpM+' 月 ▾</button>'+ 
      '<button type="button" onclick="_bzxDpNav(1)">›</button></div><div class="bzx-cal-table" role="grid"><div class="bzx-cal-head" role="row">';
    for(var w=0;w<7;w++) h+='<div class="bzx-cal-wk" role="columnheader">'+WK[w]+'</div>';
    h+='</div>';
    var fd=_firstDow(_dpY,_dpM), dim=_daysInMonth(_dpY,_dpM), cells=[], i, day;
    for(i=0;i<42;i++){ day=i-fd+1; if(day<1||day>dim) cells.push('<span class="bzx-cal-d empty" aria-hidden="true"></span>'); else cells.push('<button type="button" class="bzx-cal-d'+(day===_dpD?' sel':'')+'" aria-pressed="'+(day===_dpD?'true':'false')+'" onclick="_bzxDpPickDay('+day+')">'+day+'</button>'); }
    for(var r=0;r<6;r++) h+='<div class="bzx-cal-row" role="row">'+cells.slice(r*7,r*7+7).join('')+'</div>';
    h+='</div>';
    if(initialBody) initialBody.innerHTML=h;
    else { _setBody(h); _setSub('點日期，或點上方年月快速跳轉'); }
  }
  function _dpRenderYear(){
    var h='<div class="bzx-yhead"><button onclick="_bzxDpDec(-1)">‹</button><span>'+_dpDec+' – '+(_dpDec+11)+'</span><button onclick="_bzxDpDec(1)">›</button></div><div class="bzx-pick-grid y">';
    for(var y=_dpDec;y<_dpDec+12;y++){ var dis=(y<1900||y>2100);
      h+='<button type="button" class="bzx-pick-cell'+(y===_dpY?' sel':'')+'"'+(dis?' disabled style="opacity:.3;pointer-events:none"':' onclick="_bzxDpPickYear('+y+')"')+'>'+y+'</button>'; }
    h+='</div>'; _setBody(h); _setSub('選擇年份');
  }
  function _dpRenderMonth(){
    var h='<div class="bzx-pick-grid mo">';
    for(var m=1;m<=12;m++) h+='<button type="button" class="bzx-pick-cell'+(m===_dpM?' sel':'')+'" onclick="_bzxDpPickMonth('+m+')">'+m+' 月</button>';
    h+='</div>'; _setBody(h); _setSub('選擇月份（'+_dpY+' 年）');
  }
  window._bzxDpMode=function(mode){ _dpMode=mode; if(mode==='year'){ _dpDec=Math.floor(_dpY/12)*12; if(_dpDec<1896)_dpDec=1896; _dpRenderYear(); } else if(mode==='month'){ _dpRenderMonth(); } else { _dpRenderDay(); } };
  window._bzxDpNav=function(d){ var next=window.JY_PICKER.shiftMonth(_dpY,_dpM,_dpD,d,2100); _dpY=next.year; _dpM=next.month; _dpD=next.day; _dpRenderDay(); };
  window._bzxDpDec=function(d){ _dpDec+=d*12; if(_dpDec<1896)_dpDec=1896; if(_dpDec>2100)_dpDec=2100; _dpRenderYear(); };
  window._bzxDpPickDay=function(d){ _dpD=d; _dpRenderDay(); };
  window._bzxDpPickYear=function(y){ _dpY=y; _dpClampDay(); _dpRenderMonth(); };
  window._bzxDpPickMonth=function(m){ _dpM=m; _dpClampDay(); _dpRenderDay(); };

  // ── 時間選擇器 ──
  var _tpH=12,_tpM=0,_tpUnknown=false;
  window._bzxOpenTime=function(){
    _sheetType='time';
    if(_selUnknown){ _tpUnknown=true; _tpH=12; _tpM=0; }
    else if(_selTime){ var p=_selTime.split(':'); _tpH=+p[0]; _tpM=+p[1]; _tpUnknown=false; }
    else { _tpH=12; _tpM=0; _tpUnknown=false; }
    _openSheet('出生時間','選擇當地出生時間，精確到分', '', true, function(body){
      window.JY_PICKER.renderTime(body,{hour:_tpH,minute:_tpM,unknown:_tpUnknown,onChange:function(value){
        _tpH=value.hour;_tpM=value.minute;_tpUnknown=value.unknown;
      }});
    });
  };

  // ── 地點選擇器（單點即選＋關閉）──
  window._bzxOpenCity=function(){
    _sheetType='city';
    var h='';
    for(var gi=0;gi<CITY_GROUPS.length;gi++){ var grp=CITY_GROUPS[gi];
      h+='<div class="bzx-loc-group"><div class="bzx-loc-gt">'+grp.g+'</div><div class="bzx-loc-chips">';
      for(var j=0;j<grp.idx.length;j++){ var ix=grp.idx[j];
        h+='<button type="button" class="bzx-loc-chip'+((''+ix)===(''+_selCity)?' sel':'')+'" aria-pressed="'+((''+ix)===(''+_selCity))+'" onclick="_bzxPickCity('+ix+')">'+_cityShort(ix)+'</button>'; }
      h+='</div></div>';
    }
    _openSheet('出生地點','真太陽時校正用，依出生地經度', h, false);
  };
  window._bzxPickCity=function(i){ _selCity=''+i; _bzxClearErr(); _bzxSyncFields(); _closeSheet(); };


})();
