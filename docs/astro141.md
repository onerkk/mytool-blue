# 西洋與印度占星核對紀錄 · 2026-12-17

這次核對公開資料中的取法、實際算出的欄位和複製內容是否相符。星象可以重算，生活中的錄取、婚期或收入無法靠這組測試驗證。

## 西洋占星

- 本命按所選宮制看題宮和七曜宮主。工作題分辨十宮職涯、六宮日常與二宮收入，外行星保留作現代象徵。不同宮制不一律把天頂當十宮宮頭。可對照 [Astrodienst 的第十宮說明](https://www.astro.com/astrowiki/en/House_Ten)。
- 舊版把任何雙向互落尊貴都解作問題能解決，連只有一項小尊貴且沒有相位的兩星也如此。這版依 [Skyscript 接納詞條](https://www.skyscript.co.uk/glossary/reception/) 採較嚴條件，須有主要相位且每一方向有廟、擢升或至少兩項小尊貴，才在提示詞標為符合互容條件。這只說明有相互承接的可能。[Houlding 對各家取法的比較](https://www.skyscript.co.uk/reception2.html) 說明古典作者的門檻有別，原始尊貴資料照留。
- 卜卦盤先分問事人與所問事情，再看實際接觸先後。過去同一組星在整段期間形成的每個角度，都列進同一相位的精確成相清單。現在按角度與方向篩選，其他角度仍保留在完整時序。逐宮證據沿用該盤七曜的容許度。參照 [Tobyn 對成相和受阻的整理](https://www.skyscript.co.uk/tobyn3.html)。出座前有沒有進入容許度、有沒有精確成相仍分開。
- 舊版把月亮多種判準的重複明細全塞進必填區。改為先交代宮主、容許度、月亮、換座及轉向、傳光與集光的實算摘要，完整細表視剩餘字數附上。卜卦盤與事件盤不再顯示本命行運標題。
- 先前已計算遷居盤卻未送進複製內容。現在列相同世界時下參照地的四角、十二宮宮頭與有變動的落宮，原地和遷居地分開。[Relocated Chart Basics](https://www.astro.com/astrology/tma_article170718_e.htm) 說明時刻與地點的處理。出生時間有誤差時補上取樣跨座、跨宮的情形。

## 印度占星

- 恆星黃道採使用者所選歲差。從本命與宮主開始，只拿有關的分盤、運期和行運核對。各運法有條件和不同傳承。本版以出生月宿起算維姆紹塔里為主要參考。詳見 P. V. R. Narasimha Rao 的 [Vedic Astrology: An Integrated Approach 第 16 章](https://vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=237)、[分盤與出生時間誤差實例](https://vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=434) 及[條件運法說明](https://vedicastrologer.org/articles/pp_cond_dasas.pdf)。
- 之前只顯示少數變動欄位及星座編號。現在改列實際跨座、分盤上升及主副運組合變化。出生時間未知時不依宮位判斷。修正把九曜行運陣列當成物件讀取、漏列參照日星位的問題。過去副運的對照起點不早於本人出生。
- 行運順逆原本用前一整日位移，轉向當天會誤讀。依 [Astrodienst 行星速度說明](https://www.astro.com/astrowiki/en/Planetary_Motion)，對照 [Swiss Ephemeris 黃經速度單位](https://www.astro.com/swisseph/swephprg.pdf#page=19)，改用和本命一致的前後各十分鐘中央差分，單位為度／日。近停滯沿用本站門檻，絕對值小於 0.005 度／日。這是數值近似與本站設定。
- 讀取問題指定年份的木星、土星及交點月初取樣。取樣時間為每月一日世界時 12 時，最多從觀察日的次月起 36 個月。連續且同座才合併，不跨越未選年份。只在字數容許時附上，無法據此斷定確切換座時刻。

## 重測結果與限制

| 指令 | 通過項目 |
| --- | ---: |
| `node tests/astro141.cjs` | 11 |
| `node tests/western-completion-20261003.cjs` | 8 |
| `node tests/western-moon-orb-20261003.cjs` | 5 |
| `node tests/vedic-completion-20261003.cjs` | 18 |
| `node tests/vedic-panchanga-av-20261003.cjs` | 8 |

台北 2026-10-03 中午，指定十宮問面試。舊版測試的必要內容達 13,425 字，超過單次 12,000 字限制。修改後以含完整日期欄位的測試盤重跑，指定十宮、未指定宮、同一宮主三種情況均能產出，並保留蝦皮連結。另測印度占星 2026-03-21、06-30 世界時 04 時水星順逆，以同一星曆前後各五分鐘的差分交叉檢查。

既有測試用專案收錄的 Swiss 數值樣本比對部分宮頭與曆法交界。本次沒有獨立重算全部天文數值、窮舉所有緯度或替每個第三方模型實測生成品質。極長的原題、多盤合讀與超長年份要求仍受單次字數上限約束。
