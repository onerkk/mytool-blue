# 牌與籤的取法核對

2026-12-17。核對範圍是發牌紀錄如何進入提示詞、哪些位置能回答問題，以及不同版本如何區分。下列來源用來查明方法，無法證明預測會成真。

## 塔羅

對照 [Waite《The Pictorial Key to the Tarot》第三部第七節](https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot/Part_3) 的凱爾特十字。第九位關乎期待與害怕，第十位綜合前面的影響。問「能不能錄取」時，先解第十位，再看什麼在推動或牽制它。第九位的擔心不能直接當作落選。本次也對照 [Mathers《The Tarot》1888 年版第二法](https://benebellwen.com/wp-content/uploads/2019/02/the-tarot-1888-by-macgregor-mathers-1.pdf#page=23)，區分牌陣程序及牌義版本。

原提示把大牌比例直接解成能不能自己作主，又依缺少的花色選手鍊，與頁尾要求衝突。現在保留牌陣統計，從牌位與實際牌義判斷。自家選品仍放在解讀之後。金色黎明版本另外由實際登記的左右鄰牌推演，十五張陣的五組各有自己的中心。沒有登記相鄰線的陣型不補算。

## 開鑰之法

分別對照 [Regardie 收錄的金色黎明開鑰法，印刷頁 567–570](https://s3.us-west-1.wasabisys.com/luminist/EB/R/Regardie%20-%20The%20Complete%20Golden%20Dawn.pdf#page=585) 與 [1912 年《The Equinox》I(8) 所刊 Book T 轉錄本](https://tarot.recursive.eco/pages/book-t.html)。前者王牌數五、從兩端配對。後者王牌數十一、從代表牌兩側配對，另有中止條件。網站保留既有的兩種選項及發牌前設定。

固定面試案例曾把洗牌索引 74 寫成三十六牌環的位置。現在第四輪標明代表牌在中央，另列外圈三十六張與起算點。單張沒有配對時，不再把空值當作第 0 號愚者。只按實際預選比對宮位。以牌號和牌名對應計數與兩側資料，排除首輪翻堆的其他觀測，並區別兩側相反抵銷與確實有兩張鄰牌。計數、配對與鄰牌各有作用，同一張牌重現不重複算成獨立支持。

## 小雷諾曼

[《希望遊戲》說明書英譯第 4 頁](https://www.tarotassociation.net/lenormand/GameofHope.pdf#page=4) 記載四排八張加末排四張，從人物牌周圍組織敘事。[Tina Gong 的九宮格教學](https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/how-to-read-nine-card-portrait-box-or-3x3-lenormand-spreads) 示範另一種現代讀法，預先賦予行列時間與心理意義。本站已指定議題九宮格，所以採中心和交線，不在抽完後再添加時間軸。

九宮格有八條三張線，另有四組短斜相鄰，兩者分開保留。預置的中心明列為抽牌前的選擇。雙路比較保留共同背景，不用人物落點猜使用者偏好。大牌陣先讀本人或主題附近的實際組合。四排八張的尾排獨立收束，跨排不計距。四排九張沒有尾排。

## 靜月靈籤

以 [東海龍門天聖宮第二籤](https://donghaimazu.com/post/fortune-sticks/fs02/) 核對功名、求財、移居等附記。問主管發年終原先會因「主管」誤取功名，現在按所求款項找求財。若問生意與實際入帳，兩層分開。附記僅有文字標記時，不由單一季節字或「後」字斷定等待有利。

第五籤原詩沿用[新竹香山財神廟](https://www.xswt.org.tw/?act=jieqianyuandi&ad_id=202503280055780&cmd=detail) 的「只恐」版本。[東海龍門天聖宮第五籤](https://donghaimazu.com/post/fortune-sticks/fs05-2/) 的首字不同，附記另外標示為旁證，保留兩個出處。第 2 與第 5 籤的部分附記補入本次對照後撰寫的短摘要，其餘依現有登錄資料。各籤仍核對籤號、干支、原文與來源，再用登錄的原詩分句，避免貼上時少了換行就把四句合成一句。

## 複核

- `node tests/cards141.cjs` 已通過。包含四法實際輸出、牌陣幾何、落單牌、跨廟本與分類誤判，並檢查六十首登錄籤各有四句及二十九個事項欄位。欄位存在不代表廟方都有填寫內容。
- `node tests/ootk-five-layer-reading-20261005.cjs`、`node tests/single-paste-ootk-20261015.cjs` 已通過，後者檢查三十二次固定種子發牌的五輪輸出與訊息長度。
- `tests/single-paste-20261015.cjs` 的完整開鑰案例已改為比對實際牌名、每輪計數順序、配對雙方及原本無配對的牌。此案例已通過。
- 本次未逐字校勘所有牌義、每一種流派及六十首籤的全部廟方附記，亦未對外部 AI 回答做盲測。若另改取法，須同步核對網站顯示、一般複製、補讀與留存原始紀錄。
