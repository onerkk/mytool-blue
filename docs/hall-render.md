# 月下命館與光追儀式：算圖與程式說明

首頁門口、十五席大廳、紫微／梅花／八字／合盤的儀式畫面，都是離線用 Blender Cycles（光線追蹤）算好的圖，網站只負責把它們投影回立體空間並疊上使用者的真實命盤。這樣做的原因：手機即時 3D 算不出真實的光影與材質，離線算圖可以，而且播放時比原本的即時場景更省電、更順。

## 網站端

| 檔案 | 作用 |
|---|---|
| `JS/hall.js`、`CSS/hall.css` | 首頁門口、推門走進大廳、轉身挑席、坐下、走出。WebGL2，一支片段著色器畫完整個畫面，不用 three.js |
| `JS/rite-view.js` | 紫微十二宮、梅花卦盤、八字四柱、合盤雙盤的儀式舞台。對外介面和舊場景相同 |
| `JS/wheel-stage.js`、`JS/pillar-stage.js` | 舞台外框與文字；能用光追就用 `JYRite`，不能就退回舊場景 |
| `assets/hall/` | 門口（`gate-m`／`gate-w`／`gate-open`）、大廳全景四塊（`lit-0..3`）、未點燈全景（`dim`）、每席近看圖（`bay-1..15`）、月面（`moon`） |
| `assets/hall/rite/` | 儀式底圖與零件（六爻陽爻陰爻各六個位置、四根玉柱…） |

不支援 WebGL2、開了省流量、或系統要求減少動態時，首頁維持靜態門口圖，十五張工具卡片照常可用。

## 算圖端（`tools/hall-render/`）

- `kit.py` 材質與造型工具；`room.py` 大廳；`items.py` 十五件法器；`gate.py` 門口；`pano.py` 全景；`bays.py` 近看圖；`rites.py` 儀式；`web.py`、`riteweb.py` 轉成網站素材（`riteweb.py` 會把鏡頭參數寫回 `JS/rite-view.js` 的 `META`）。
- 環境：Python 3.13、`pip install bpy==5.3.1 pillow`。素材下載：`dl.py`、`dt.py`（Poly Haven），其餘掃描來源見 `assets/hall/THIRD-PARTY.md`。
- 兩核心主機上，一塊全景（1536×1741）約 12～15 分鐘；不要同時跑兩個算圖，記憶體會不足。
- 大廳座標：眼睛在 (0,0,1.55)，第 k 席在順時針 k×22.5 度，0 是門、8 是塔羅。前端常數要和 `room.py`、`gate.py` 一致。

## 月相

`JS/hall.js` 的 `moon()` 用 Meeus 低精度式算日月夾角，畫出當天真實月相；貼圖是 NASA LRO 月面。
