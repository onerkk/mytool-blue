# 月下命館與光追儀式：算圖與程式說明

首頁門口、十五席大廳，以及全部十五種占卜的儀式畫面，都是離線用 Blender Cycles（光線追蹤）算好的圖，網站只負責把它們投影回立體空間並疊上使用者的真實命盤。這樣做的原因：手機即時 3D 算不出真實的光影與材質，離線算圖可以，而且播放時比原本的即時場景更省電、更順。

## 網站端

| 檔案 | 作用 |
|---|---|
| `JS/hall.js`、`CSS/hall.css` | 首頁門口、推門走進大廳、轉身挑席、坐下、走出。WebGL2，一支片段著色器畫完整個畫面，不用 three.js |
| `JS/rite-view.js` | 紫微十二宮、梅花卦盤、八字四柱、合盤雙盤的儀式舞台。對外介面和舊場景相同 |
| `JS/real-stage.mjs`、`JS/real-stage-meta.mjs` | 牌桌、供桌、銅錢盤、蓍草席的實景檯面（three.js）。光追照片當底圖，著色器依桌面／桌前布／後牆／地面投影回立體空間，鏡頭可在機位 A、B 之間移動、縮放、傾斜；牌、筊、籤、銅錢、蓍草即時畫在同一組燈光裡 |
| `JS/tarot-scene-src.mjs`、`JS/oracle-scene-src.mjs`、`JS/gua-scene-src.mjs` | 上面三種檯面的動作；由 `scripts/build-jy-scenes.mjs` 打包成 `JS/jy-scenes.js`，進房才載入 |
| `JS/tarot-stage.js`、`JS/tarot_upgrade.js`（`runStageOnTable`） | 牌桌流程；開鑰五次操作（四堆、十二宮、十二星座、三十六牌環、生命之樹十堆）照引擎結果擺牌、計數、配對 |
| `JS/share-card.js`（`REAL`） | 分享卡實景版：用同一套合成畫出使用者這次的盤、牌、卦；沒有 WebGL 時用 `bay-N.webp`，再沒有才用設計稿 |
| `assets/hall/stage/` | 檯面底圖（`<場景>_<機位>[w].webp`，w 是桌機寬幅）、銅錢貼圖、環境光、分享卡底圖 |
| `JS/wheel-stage.js`、`JS/pillar-stage.js` | 舞台外框與文字；能用光追就用 `JYRite`，不能就退回舊場景 |
| `assets/hall/` | 門口（`gate-m`／`gate-w`／`gate-open`）、大廳全景四塊（`lit-0..3`）、未點燈全景（`dim`）、每席近看圖（`bay-1..15`）、月面（`moon`） |
| `assets/hall/rite/` | 儀式底圖與零件（六爻陽爻陰爻各六個位置、四根玉柱…） |

## 房間裡的桌面（批語紙、匾額、筆墨、手鍊）

- `assets/desk/`：`board`（匾額，九宮格拉伸當標題與賣場按鈕）、`plaque`（朱漆木牌，主要按鈕）、`sheet`／`tile`（紙邊與紙面）、`wood`（桌面木紋）、`pen`、`brush`、`seal`、`tea`、`stamp`（印泥遮罩）；`assets/desk/beads/`：二十一種水晶手鍊示意圖，檔名就是選品代號。
- 算圖：`tools/hall-render/desk.py`（全部桌上物件）→ `deskweb.py`；`beads.py <代號>` → `beadsweb.py`；印章紋理 `tools/seat/stamp.py`。
- 樣式只有一份來源 `tools/seat/seat.css`，用 `node scripts/build-seat-css.cjs` 產生 `CSS/seat.css`（自動加 `@layer seat` 與 `!important`，才壓得過各工具自己注入的樣式）。檔內 `@def 名 選擇器;` 定義一組選擇器，之後用 `$名` 引用；不要直接改 CSS/seat.css。
- `JS/seat.js` 替每個房間掛上 `jy-seat` 與 `data-seat`；塔羅問完題自動走到牌桌、翻完牌自動走到批語。

不支援 WebGL2、開了省流量、或系統要求減少動態時，首頁維持靜態門口圖，十五張工具卡片照常可用。

## 算圖端（`tools/hall-render/`）

- `kit.py` 材質與造型工具；`room.py` 大廳；`items.py` 十五件法器；`gate.py` 門口；`pano.py` 全景；`bays.py` 近看圖；`rites.py` 儀式；`web.py`、`riteweb.py` 轉成網站素材（`riteweb.py` 會把鏡頭參數寫回 `JS/rite-view.js` 的 `META`）。
- `cloth.py`、`art3.py` 桌布刺繡與盤面圖；`stage.py <場景> <機位> <高> <寬高比> <取樣>` 檯面底圖；`stageweb.py`、`riteweb.py` 轉檔並把常數寫回網站；`coin_front.py`、`coin_back.py`、`coinshot.py` 銅錢；`envhdr.py` 環境光。
- 分享卡底圖與入口圖由網站自己的場景擷取：`stills.cjs`（靈籤、蓍草）、`entry.cjs`（西洋、印度入口）。換了檯面底圖後要重跑這兩支。
- 換圖順序：算圖 → `stageweb.py`／`riteweb.py` → `node scripts/build-jy-scenes.mjs` → `node scripts/stamp-asset-versions.cjs` → `node tests/hall-20261223.cjs`。
- 環境：Python 3.13、`pip install bpy==5.3.1 pillow`。素材下載：`dl.py`、`dt.py`（Poly Haven），其餘掃描來源見 `assets/hall/THIRD-PARTY.md`。
- 兩核心主機上，一塊全景（1536×1741）約 12～15 分鐘；不要同時跑兩個算圖，記憶體會不足。
- 大廳座標：眼睛在 (0,0,1.55)，第 k 席在順時針 k×22.5 度，0 是門、8 是塔羅。前端常數要和 `room.py`、`gate.py` 一致。

## 月相

`JS/hall.js` 的 `moon()` 用 Meeus 低精度式算日月夾角，畫出當天真實月相；貼圖是 NASA LRO 月面。
