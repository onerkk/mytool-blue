/*! Jingyue nameology · 1.0.0. Native facts first; no fortune/health probabilities. */
(function(root){
  'use strict';
  var GENERATES={木:'火',火:'土',土:'金',金:'水',水:'木'},CONTROLS={木:'土',火:'金',土:'水',金:'木',水:'火'};
  var NUMERALS={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
  var ROLES={天格:'姓氏承接與起點參考；不代指父母命運',人格:'姓名接合與核心做法的傳統象義',地格:'名字組合與實作基礎的傳統象義',外格:'外部互動方式的傳統象義',總格:'全名整合的傳統象義；不指定晚年事件'};
  var MEANINGS={王:'王、君主；常見姓氏',李:'李樹、李子；常見姓氏',張:'張開、伸展；常見姓氏',陳:'排列、陳述；常見姓氏',林:'成片的樹木；常見姓氏',黃:'黃色；常見姓氏',吳:'姓氏；古國名',劉:'姓氏',楊:'楊樹；常見姓氏',歐:'姓氏',陽:'陽光、明亮',司:'掌管',馬:'馬；姓氏',諸:'眾、多；姓氏用字',葛:'葛藤；姓氏用字',小:'小、細微',明:'明亮、清楚',文:'文字、文采',華:'花、繁盛、光彩',美:'美好',婷:'姿態美好',安:'安定、平安',宇:'屋簷、空間',軒:'車、敞朗',涵:'包容、涵養',源:'來源、源頭',清:'清澈、清楚',淑:'美好、和善',怡:'愉快、和悅',欣:'喜悅',雅:'雅正、文雅',哲:'明智',智:'智慧',仁:'仁愛',義:'合宜、義理',信:'信用、誠信',德:'品德',志:'志向、意志',宏:'廣大',弘:'廣大、擴充',博:'廣博',睿:'明智、通達',宸:'屋宇；古代帝王居處的稱呼',宥:'寬容',承:'承接、承擔',恩:'恩惠',慈:'慈愛',善:'善良、合宜',樂:'快樂；也有音樂等讀法',靜:'安靜、平穩',月:'月亮、月份',光:'光亮',星:'星辰',晴:'晴朗',雨:'雨水',雪:'雪',云:'說；雲的簡化字',雲:'雲',海:'大海',山:'山',川:'河川',江:'大河；姓氏',河:'河流',沐:'洗髮、潤澤',澤:'水聚之處、恩澤',瀚:'廣大的水域',潤:'滋潤',浩:'水勢浩大',洋:'廣大水域',森:'樹木繁密',柏:'柏樹',桐:'桐樹',梓:'梓樹；木作相關用字',榮:'繁盛、榮譽',萱:'萱草',芷:'香草',芳:'芳香',芸:'香草；除草',蓉:'芙蓉',瑋:'珍奇、美好',瑄:'古代祭祀用玉',瑾:'美玉',瑜:'美玉、美好',璇:'美玉',琪:'美玉',瑞:'吉祥的符號',玥:'古代傳說中的神珠',君:'君子、對人的尊稱',家:'家庭',福:'福祉',祥:'吉祥',穎:'穀物芒端；才智出眾',敏:'敏捷、勤勉',翔:'飛翔',遠:'距離遠、深遠',成:'完成、成就',祐:'輔助、庇佑',佑:'輔助',彥:'有才學的人',庭:'庭院',昱:'日光、明亮',昀:'日光',昕:'黎明',熙:'光明、和樂',煜:'照耀',煒:'光亮',旭:'初升的日光',勇:'勇敢',維:'繫連、維持',銘:'銘記、刻記',鈞:'古代重量單位；敬語',傑:'傑出',倫:'條理、人際關係',子:'子女；尊稱、學問稱號',一:'一、開始',二:'二',三:'三',四:'四',五:'五',六:'六',七:'七',八:'八',九:'九',十:'十'};
  // These are paraphrased lexical notes, separate from numerology and personal intent.
  MEANINGS.予='給、給予；讀ㄩˊ時是「我」';
  MEANINGS.政='治理、政務、規則；用名用意須由本人說明';
  MEANINGS.軒='古代車輛、窗或廊室；也有高起之義';
  MEANINGS.淋='用水或其他液體澆灌；姓名讀法須本人確認';
  MEANINGS.鴻='鴻雁；也表示宏大、盛大，另可借指書信';
  MEANINGS.洪='大水；也有大、廣大的意思，亦為姓氏';
  MEANINGS.水='水與液體；也用來稱江河湖海等水域';
  MEANINGS.扁='寬而薄；也有匾額等字義及不同讀法，姓名用意須核對';
  // 常見名字用字的一句話字義（2026-12-27，自己寫的摘要，逐字跟教育部國語辭典的釋義核對過）；沒有列到的字就說沒有，不拿英文充數。
  '蔡周代國名；常見姓氏|許答應、讚許、期望；常見姓氏|鄭周代國名；也有鄭重的意思；常見姓氏|謝感謝、道歉；花凋落；常見姓氏|郭外城、物體的外框；常見姓氏|曾已經有過；隔兩代的親屬（曾祖）；常見姓氏|邱小土山；常見姓氏|廖常見姓氏|賴依靠；常見姓氏|徐緩慢、從容；常見姓氏|周周全、環繞；朝代名；常見姓氏|葉樹葉；世代；常見姓氏|蘇紫蘇；醒過來、恢復；常見姓氏|莊端正、莊重；村莊；常見姓氏|呂古代音律中的陰律；常見姓氏|何什麼、為什麼；常見姓氏|羅捕鳥的網；排列；輕軟的絲織品；常見姓氏|高由下到上距離大；崇高；常見姓氏|蕭蒿類植物；冷清；常見姓氏|潘洗米水（古義）；常見姓氏|簡竹簡、書信；不複雜；常見姓氏|朱大紅色；常見姓氏|鍾古代酒器；集聚、專注（鍾愛）；常見姓氏|彭鼓聲（古義）；常見姓氏|游在水裡行動、流動；常見姓氏|詹到達、話多（古義）；常見姓氏|胡古代北方民族；隨意；常見姓氏|施實行、給予；常見姓氏|沈同「沉」，沒入水中；常見姓氏|余我（文言自稱）；常見姓氏|趙古國名；常見姓氏|盧盛飯的器具（古義）；黑色；常見姓氏|梁橋；屋梁；常見姓氏|顏臉、面容；色彩；常見姓氏|柯斧柄；草木的枝莖；常見姓氏|孫兒女的下一代；常見姓氏|魏古國名；常見姓氏|翁老人、父親；常見姓氏|戴加在頭上；擁護、尊奉；常見姓氏|范草名；常見姓氏|方方形、方向；正直；常見姓氏|宋周代國名、朝代名；常見姓氏|鄧古國名；常見姓氏|杜棠梨樹；阻塞；常見姓氏|傅輔佐、教導的人；常見姓氏|侯古代爵位；箭靶；常見姓氏|曹同輩、同類；古代分職辦事的官署；常見姓氏|薛草名；古國名；常見姓氏|丁天干第四位；成年男子、人口；常見姓氏|卓高、超出一般；常見姓氏|阮古國名；樂器名；常見姓氏|董監督、管理；常見姓氏|唐朝代名；廣大（古義）；常見姓氏|温暖、性情平和；常見姓氏|溫暖、性情平和；常見姓氏|藍藍色；染青色的草；常見姓氏|石岩石；堅硬；常見姓氏|蔣菰草（古義）；周代國名；常見姓氏|田耕地；常見姓氏|康平安、健康；常見姓氏|鄒古國名；常見姓氏|白白色、潔淨；明白；常見姓氏|涂道路（古義）；水名；常見姓氏|尤特別；過失；常見姓氏|巫替人向神祈禱的人；常見姓氏|韓古國名；水井的圍欄（古義）；常見姓氏|龔供給、恭敬（古義）；常見姓氏|嚴緊密、認真、威嚴；常見姓氏|袁衣服長的樣子（古義）；常見姓氏|黎眾多；黑色；常見姓氏|金金屬、黃金；貴重；常見姓氏|童小孩；常見姓氏|陸陸地；常見姓氏|夏夏季；中國的古稱；常見姓氏|柳柳樹；常見姓氏|邵古地名；常見姓氏|錢貨幣；古代農具；常見姓氏|伍隊伍；古時五人為一伍；常見姓氏|倪小孩；邊際、頭緒；常見姓氏|馮馬跑得快（古義）；常見姓氏|甘甜；樂意；常見姓氏|紀記載、法度；年代；常見姓氏|姚美好的樣子；常見姓氏|辛辣味、勞苦；天干第八位；常見姓氏|管竹管；管理；常見姓氏|湯熱水、菜湯；常見姓氏|古年代久遠；常見姓氏|連相接、接續；常見姓氏|程規矩、進度、路途；常見姓氏|伊他、那個人（文言）；常見姓氏|章文章、條理；標誌；姓氏|任擔當、信任；職務；姓氏|樊籬笆；姓氏|武軍事、勇猛；姓氏|車有輪的交通工具；姓氏|婁星宿名；姓氏|項頸後；條目；姓氏|商買賣、討論；朝代名；姓氏|常長久、經常；規律；姓氏|顧回頭看、照料；常見姓氏|孟排行最大；每季的第一個月；姓氏|邢古國名；姓氏|雯成花紋的雲彩|佳美好、出色|詩詩歌、文學作品|宜合適、應當|筱細竹子；也當「小」用|品物件、等級、品格；細細辨別|妤古代女官名「婕妤」用字|羽鳥的羽毛、翅膀|彤紅色|思想、懷念；心緒|詠歌唱、用詩文抒寫|語說話、言辭|采摘取；神色、文采|潔乾淨、清白|心心臟、心意；中心|妍美麗、美好|希盼望；稀少|若如同、好像；香草名（杜若）|苡薏苡，結實可以吃的草本植物|可許可、能夠；適合|沛水流充足、盛大|珊珊瑚|佩掛在身上的飾物；欽佩|芬香氣|惠恩惠、仁愛；和順|玲玉相碰的聲音；靈巧|麗美好、華麗|秀稻麥吐穗；出色、清雅|英花；才能出眾的人|貞堅定、有操守|素白色；樸實、平常|珍珠玉寶物；看重|蘭蘭花，常比喻高潔|玉溫潤的美石，比喻美好、尊貴|鳳傳說中的神鳥，象徵祥瑞|慧聰明、有悟性|婉溫順、柔美；委婉|郁香氣濃、文采盛|鈺珍寶；堅硬的金屬|珮玉佩，同「佩」|依靠著、順從|曉天亮；明白|薇一種野豌豆；「薔薇」用字|念想念、惦記；誦讀|以用、憑藉；因為|柔軟、溫和|玟玉的紋理；像玉的美石|綺有花紋的絲織品；美麗|韻和諧的聲音；風度|如像、依照|舒展開、從容|宛曲折；好像|真真實、本來的樣子|伶靈巧；舊時稱演戲的人|映照射、反照|禹夏朝開國君主的名字|亭亭子；直立的樣子|琬美玉製的圭|千數目；表示很多|蓁草木茂盛|蓮荷花，象徵清淨|秋秋季、收成的時節|菊菊花|春春季、生機|嬌美好可愛、受寵|娥美女、美好|珠珍珠、圓粒的東西|寶珍貴的東西|阿加在稱呼前的字；大土山|好優良、友愛；喜愛|罔沒有、不；同「網」|市買賣的地方、城市|招打手勢叫人、引來|弟同輩中年紀較小的男性|俊才智出眾、相貌好看|建設立、創造|豪才能出眾的人；氣魄大|偉高大、不平凡|雄陽性的鳥獸；有氣魄、強有力|彬文雅，文采和樸實兼備|冠帽子；居第一位|廷朝廷|翰毛筆、文辭；長而硬的羽毛|宗祖先、根本；尊崇|憲法令、典範|賢有德行、有才能|國國家|正不偏、合規矩、端正|池水塘；姓氏|輝光彩、照耀|龍傳說中的神獸，象徵尊貴|進向前、加入|財金錢、物資|添增加|萬數目；很多；姓氏|得獲得；合適|來由遠到近；未來|永長久、久遠|大跟「小」相對；重要|士讀書人、有志節的人|世世代、人間|昌興盛、美善|誠真心、確實|威威嚴、使人敬畏的力量|亦也、同樣|辰地支第五位；時刻；日月星的通稱|嘉美善；稱讚|育生養、培養|奕盛大、美好|振奮起、搖動|泰平安、安定；極大|泓水深而廣|浚深；挖深水道|盛興旺、充足|崇高、尊敬|凱勝利的樂歌；和樂|景風光、日光；仰慕|棋棋類、下棋|皓潔白、明亮|聖智慧和德行最高的人；崇高|靖安定、平安|裕寬厚、富足|民人民、百姓|毅意志堅定、果斷|漢朝代名；漢水；男子|麒麒麟，傳說中的仁獸（雄的叫麒）|麟麒麟，傳說中的仁獸（雌的叫麟）|耀光線照射、顯揚|騰跳躍、上升|達通曉、到達；顯要|驊駿馬名（驊騮）|東東方|芝靈芝，古人視為祥瑞的草|紫紫色|瑩光潔透明；像玉的石頭|靄雲氣；和氣的樣子|琳美玉|倩美好、笑容好看|儀容貌舉止；禮節、準則|翠青綠色；翠鳥|兒小孩、兒子|朗明亮；聲音清楚響亮|謙虛心、不自滿|健身體強壯、有力|強有力、堅定|棟房屋的正梁，比喻能擔重任的人|展張開、發揮|鵬傳說中最大的鳥，比喻志向遠大|翹舉起；特出的|然是、對；如此|啟打開、開導、開始|菲花草香美；微薄|妮對女孩子的親切稱呼|娜柔美的樣子（婀娜）|娟秀美|娣古時稱妹妹，或丈夫弟弟的妻子|嫻文雅、熟練|婕古代女官名「婕妤」用字|媛美女|媚美好、可愛；討好|妙美好、奇巧|姿容貌體態；天賦|姍走路從容緩慢的樣子|妃配偶；皇帝的側室或太子、王侯的妻子|姬古代對女子的美稱；古姓|妡女子名字用字|妘古姓；女子名字用字|姵女子名字用字，取「佩」的意思|婭姊妹的丈夫彼此的稱呼（姻婭）|嫣笑容美好；顏色鮮豔|嬿安詳美好|嬋姿態美好（嬋娟）|璟玉的光彩|瑤美玉；美好珍貴|琦美玉；珍奇|珈古代婦女的玉製首飾|珺美玉|瑛玉的光彩；像玉的美石|璐美玉|瓊美玉；精美的東西|瑀佩玉上的白石|珞用珠玉串成的頸飾（瓔珞）|玫玫瑰；一種美玉|環圓圈形的玉器；圍繞|璧扁圓、中間有孔的玉器|璋形狀像半個圭的玉器|琮外方內圓的祭祀玉器|璿美玉，同「璇」|琛珍寶|璨明亮、光彩耀眼|澄水清而靜|淳樸實、敦厚|淇水名（淇水）|淨清潔、單純|湘湘江；湖南的別稱|渝改變；重慶的別稱|滋生長、潤澤；味道|漫水滿外流；遍布；隨意|瀅水清澈的樣子|波水波、起伏|沁滲入、透出|泊停船；恬靜；湖澤|泳在水裡游|洛水名（洛水）；洛陽的簡稱|津渡口；滋潤|洲水中的陸地；大陸|淵深水潭；深遠|渤渤海|溪山間的小河|滿充足、完全|漪水面的波紋|濤大波浪|濱水邊；靠近|灝水勢廣大|炫光彩奪目；誇耀|炳光明、顯著|烈火勢猛；剛正；功業|煥光彩、鮮明|燁火光明亮、光輝燦爛|燕燕子；安閒；古國名|燦光彩鮮明耀眼|燿照耀，同「耀」|焱火花、火焰|榕榕樹；福州的別稱|樺樺樹|楓楓樹|楷典範、榜樣；楷書|棠海棠、棠梨|松松樹，象徵長壽、堅貞|梅梅花，象徵堅忍、高潔|桂桂花、肉桂；廣西的別稱|桃桃樹、桃子|桓古代立在驛站、官署前的木柱；威武；姓氏|格規格、品格；推究|椿香椿樹；比喻父親、長壽|楠楠木|樹樹木；建立|橙橙子；橙色|檀檀木；姓氏|權秤錘；權力；衡量|歡高興、喜愛|泉從地下湧出的水|湧水向上冒；大量出現|烽古代報警的煙火|熹光明、天亮|燊火旺盛的樣子|爵古代酒器；爵位|牧放養牲畜；治理|狄古代北方民族；姓氏|玄深奧；黑色|率帶領；大概；坦白|甫古代男子的美稱；剛剛|男男性、兒子|略計謀；大概；簡單|番次、回；輪流|畢完成、全部；姓氏|疆邊界、領土|登升上；記載；穀物成熟|皇君主；盛大|盈充滿；多餘|益好處、增加|直不彎；坦白、公正|眾許多、許多人|睦和好、親近|瞳瞳孔、眼珠|知曉得、了解|研細磨；深入探究|碧青綠色；青綠色的玉石|磊石頭多的樣子；心地光明|祈向神求福、請求|祺吉祥、安泰|禎吉祥|禧幸福、吉祥|禮規範、敬意、儀式|禾稻穀、穀類植物|秉拿著、掌握；主持|科類別、等級；學科|秦古國名、朝代名；姓氏|稚幼小|穆莊嚴、和美；姓氏|穗穀類結實聚成的一串|竣完成|竹竹子，象徵氣節|笙一種簧管樂器|筑古代一種敲擊的弦樂器；貴陽的別稱|筠竹子的青皮；竹子|箏古箏；風箏|節竹節、段落；操守；節日|篤忠厚、專一|米去殼的穀粒，多指稻米|粹純粹、精華|精純淨、細密；最好的部分|紅紅色；喜慶、受歡迎|純不雜、單一|紋花紋、線條|紘古代帽子的帶子；宏大|細微小、精緻、周密|紹接續、繼承|絢色彩華麗|給交付；供應|統總括、治理；世代相承的系統|絲蠶絲；細長的東西|綜總合、聚集|綸青絲帶子、釣魚線；整理|緯織物的橫線；治理|緻精細、細密|縈纏繞、牽掛|繡用線在布上刺成花紋；華美|纖細小、細柔|缇橘紅色；橘紅色的絲織品|緹橘紅色；橘紅色的絲織品|羚羚羊|翎鳥翅或鳥尾上的長羽毛|翊輔佐；飛的樣子|翌次日的、明天的|翡翡翠；翠鳥|翼翅膀；輔助|耕犁田；從事|聆細聽|聞聽見；知識見聞；名聲|聰聽覺靈敏、天資高|肇開始、引發|胤後代、繼承|能才幹；可以|脩乾肉（束脩）；同「修」|膺胸；承受、擔當|臣官吏、臣子|臨靠近、到；從高處往下看|自自己；從|致送達、達到；情趣|興起來、旺盛；興致|舜傳說中的古代聖王；木槿花|舟船|良善良、美好|艾艾草；美好；姓氏|芃草木茂盛的樣子|芊草木茂盛的樣子|芙芙蓉（荷花、木芙蓉）|芯燈心草的莖髓；物體的中心|花花朵；花紋|芽植物初生的部分，比喻開端|苑養禽獸、種花木的園林|苓茯苓|茂草木旺盛；美好|茉茉莉花|茗茶；茶的嫩芽|荃一種香草|荷荷花；承擔|莉茉莉花|莎莎草；人名、地名用字|莓莓果|莘眾多的樣子；姓氏|菀草木茂盛；紫菀|菁韭菜花；精華；草木茂盛|菱菱角|萍浮萍，比喻行蹤不定|葳草木茂盛的樣子|葵向日葵、葵類植物|蒂花果和枝莖相連的部分|蒔栽種|蒨草木茂盛；鮮明|蒲香蒲、菖蒲；姓氏|蓓花苞（蓓蕾）|蔓藤類細長的莖；延伸|蔚草木茂盛；文采華美、盛大|蕊花蕊|蕙一種香草，比喻美好的品性|蕾含苞未開的花|薰香草；香氣；感染|藝才能、技術|蘅杜蘅，一種香草|蘋水草名；蘋果|虎老虎；勇猛|虹彩虹|蝶蝴蝶|衍延伸、開展；多餘|襄幫助、完成|視看、看待|覺感受到、明白|言話、說|訓教導、準則|記記住、登載|詮解釋、說明道理|詰追問|誌記住；記事的書刊|誼交情；合宜的道理|諄懇切教導的樣子|諒寬恕；誠實可信|謹慎重小心|譽好名聲、稱讚|豐充足、盛多|貴價高、尊貴、重要|賀慶祝；姓氏|賓客人|賜上對下的給予、恩惠|質本性、樸實；物質|赫顯著、盛大|超越過、高出一般|越跨過；更加；古國名|農種田、農事|迅速度快|迎接待、面向著|迪開導、引導|通沒有阻礙、了解|逸安閒；奔跑；超出一般|道路；道理|遙遠|適合宜、舒服；前往|遵依照、順從|邁跨步、超過|邦國家|郡古代的行政區域|都大城市、首都；全部|鄉鄉村、家鄉|酩大醉的樣子（酩酊）|釗勉勵|鈴鈴鐺|銀白色的貴金屬；銀白色|銓衡量、選拔|銳尖利、靈敏|鋒刀劍尖利的部分；隊伍的前列|鋼煉製過的鐵，堅硬|錡古代三腳的鍋；姓氏|錦有彩色花紋的絲織品；華美|鎧古代的護身戰甲|鎮壓住、安定；市鎮|鏡鏡子；借鑑|鑫財富興盛，多用在人名、店名|長久遠；優點；年紀大、領導|門門戶、家族；類別|開打開、起始|閔憂傷、哀憐；姓氏|閎巷門；宏大|關門閂、關口；牽連；姓氏|隆興盛、厚重|陶陶器；快樂；姓氏|隅角落|雀麻雀；小鳥|雁大雁，隨季節遷徙的候鳥|集會合、聚攏|雋才智出眾；意味深長|雙一對、兩個|電閃電；電力|霆急而響的雷|霈大雨；恩澤|霖連續下的雨；恩澤|霜水氣遇冷結成的白色冰晶；潔白|霞日出日落時的彩色雲氣|靈靈巧；精神；有效驗|青青色；年輕|韋熟皮；姓氏|韜弓劍的套子；隱藏；用兵的謀略|韶傳說中舜的樂曲；美好|音聲音、樂音|響聲音；發出聲音|頌讚美|頎身材修長|領頸、衣領；帶領、接受|頤下巴；保養|願心願、樂意|顯明顯、表現；有名聲地位|風空氣流動；風度、風氣|飛在空中行動；快速|香氣味芬芳|馥香氣|馨散播得遠的香氣|駒少壯的馬|駿好馬；迅速|騏有青黑花紋的馬、良馬|驍勇猛；好馬|魁首領、第一；高大|魯遲鈍、樸實；古國名；姓氏|鳴鳥獸昆蟲叫；發出聲音|鷹老鷹|黛青黑色的顏料，古時用來畫眉|齊整齊、一致；古國名；姓氏|齡年紀、歲數|亞次一等；亞洲|亨通達、順利|京國都；高大|亮明亮、清楚|人人、人類|介在兩者之間；耿直；鎧甲|仙神仙；超凡脫俗的人|代替換；世代|令命令；美好|仲排行第二；居中|伯父親的哥哥；排行最大|佐輔助|作做、興起；作品|侑勸人飲食；幫助|修整治、學習；涵養品德|倢敏捷，同「捷」|偲有才能|傳傳授、流傳；傳記|僑寄居外地|億數目，表示極多|儒讀書人；儒家學派|優美好、充足|元開始、為首|允答應；公平、誠信|充滿、足夠；擔任|兆預兆；數目|先在前；祖先|克能夠、戰勝、約束|兢小心謹慎|全完整、齊備|公共同、正直無私|其他、那個|典標準、經典；儀式|凌升高、越過；冰；姓氏|凡平常；所有的；人世間|出由內到外；產生；超過|利好處、順利；鋒利|刚堅強、堅硬；剛才|剛堅強、堅硬；剛才|創開始做、製造|力力氣、能力|功成效、功勞|加增添|助幫忙|勁強健有力|勝贏、超過；優美的|勤努力不懈|勳功勞|勵勸勉、振作|匡糾正、幫助|升向上；容量單位|卉草的總稱；花草|協合作、調和|南南方|占占卜；據有|印圖章、痕跡；相合|即就是；當下；靠近|原最初；平坦的廣地；寬恕|又再、更|友朋友、親愛|台高而平的建築；台灣的簡稱|史記載過去的書；史官；姓氏|吉好、順利|同一樣、一起|名名字、聲譽|向朝著、方向；姓氏|吟有節奏地誦讀；嘆息|含放在嘴裡；包容|呈顯露；恭敬地送上|告說給人知道|和協調、平靜、溫和|咏同「詠」，歌唱、用詩文抒寫|唯只有；應答的聲音|喬高；裝扮；姓氏|單一個、不複雜；姓氏|喜高興、可慶賀的事|器用具；才能、度量|囝閩南話稱小孩、兒子|回返回；次數|因原由、依靠|固堅牢；原本|圓圓形；周全、圓滿|圜圍繞；同「圓」|土泥土、土地；本地的|在存在、處於|地大地、地方|坤八卦之一，代表地；女性|坦平而寬；直率|垂由上往下掛；將近；流傳|城城牆、都市|培在根部加土；養育、栽培|基建築物的底部；根本|堂正屋、廳房；光明正大|堅牢固、不動搖|堯傳說中的古代聖王；高|塏地勢高而乾燥|境疆界、地方；狀況|墨寫字用的黑色顏料；黑色；姓氏|壯強健有力、雄偉|壽年歲長、生命|夕傍晚、夜晚|多數量大|天天空、自然、上天|太極、最；過分；對長輩的尊稱|央中間；懇求|奇特別、少見|奈怎麼、如何|奎星宿名，古人認為主管文章|奮振作、鼓起勁|女女性、女兒|妏女子名字用字|始開頭、最初|委交付；曲折|姮姮娥，月中仙女，就是嫦娥|娸古姓；女子名字用字；古書另有「詆毀」一義|婧女子有才能；苗條美好|嫺文雅、熟練，同「嫻」|孝孝順、敬奉父母|季一年的四分之一；排行最小|學求取知識、模仿|守看護、保持、遵行|定安定、不變；決定|客賓客；寄居外地|宣公開說出、發揚|室房間、家|容裝盛；寬待；面貌|宿住宿；向來的；星宿|寅地支第三位；恭敬|密緊、親近；不公開|富財物多、充足|寒冷；清苦|寓居住、寄託|察細看、考核|寧安定、平靜|寬廣闊、度量大|寸長度單位；形容微小|射放箭；放出光和熱|將快要；率領；軍官|尊地位高、敬重；酒器|尋找、探求|對正確；面向；回答|少數量小；年輕|尚尊崇；還、仍；姓氏|就靠近；完成；立刻|岑小而高的山；寂靜；姓氏|岱泰山的別稱|岳高大的山；妻子的父母；姓氏|峰山頂；最高的境界|峻高而陡；嚴厲|崑崑崙山用字|崙崑崙山用字；台灣地名常指小山丘|嵐山間的霧氣|嵩嵩山；高大|州行政區域；水中陸地|工工作；技術精巧|巧靈敏、技藝高明|巨很大|己自己；天干第六位|巴盼望、貼近；古國名；姓氏|布織品；公開宣告；散發|帆船上利用風力的布篷|帛絲織品的總稱|師老師、效法；軍隊|帥軍隊的統領；俊美|席座位；墊子|平不傾斜；安定、公正|年歲月、年齡；收成|幸福氣、高興|庚天干第七位；年齡|府官署；對人家住宅的敬稱|度計量長短的標準；氣量|庸平常；用、功勞|廉不貪；便宜；姓氏|廣寬大、推展|延拉長；邀請|彩多種顏色；光榮|彰明顯、表揚|影影子、形象|征遠行、討伐|律法則、音律；約束|後跟「前」相對；子孫|從跟隨、順著|徹貫通、到底|必一定|忠盡心、誠實|快速度大；高興；爽直|性本質、脾氣|恆長久、不變|恬安靜、淡泊|恰剛好、適當|悅高興、愉快|悠長遠、閒適|惇敦厚、誠懇|惟只；思考|愉快樂、和悅|意心思、見解、願望|愛喜歡、親近、珍惜|感觸動；謝意；覺得|慕敬仰、思念|慶祝賀；福；姓氏|憶回想、記得|懋勤勉；盛大|懷胸前、心意；想念|懿美好，多指德行|應該當；回答；適合；姓氏|我自己|戰作戰、競爭|房屋子；家族的分支；姓氏|扉門扇；書的首頁|扶攙、幫助|抒表達、發洩心中的感受|投丟、送進；合得來|抱用手臂圍住；心裡存著|拓開闢、擴充|拔抽出、選取；高出|持握著、掌管；保持|挺直、突出；支撐|捷快速；勝利|掌手心；主管|採摘取、選用|接連續、迎、收受|揚升高、傳布；稱讚|揮舞動、散發|援伸手拉住、幫助|擎高舉、支撐|攸所；悠遠|敬尊重、恭謹|斌文采和樸實兼備，同「彬」|斐有文采|斗量米的器具；星斗名|新剛出現的；改舊的|旋轉動；歸來|旻天空；秋天的天空|昂抬高；精神振奮|昇日光上升、登高|昊廣大的天空|易交換、改變；不難；姓氏|昭明亮、顯著|是對的、肯定|晃明亮；閃過、搖動|晉升、向前；古國名、朝代名|晏平靜；晚；姓氏|晟光明、興盛|晧光明潔白，同「皓」|晨天亮、早上|普全面、廣大|晶明亮；水晶|暄溫暖|暉日光|暐日光；光彩盛大|暖溫度適中、溫和|暘日出；晴天|暢沒有阻礙、痛快|暮傍晚、將盡|曄光明燦爛|曜日光、照耀；日月星的總稱|曦早晨的陽光|書著作、字體、信件|曼柔美、長|最極、無比的|朋朋友|服衣著；順從；承擔|望遠看、期待；名聲|朝早晨；朝廷、朝代|木樹木、木材；樸實|本根、根本；原來的|朵花朵；計算花或雲的單位|材木料；資質才能|杏杏樹、杏花|杰才能出眾，同「傑」|果植物的果實；結局；堅決|枝主幹分出的細莖|架支撐的器具；搭起|霏雨雪紛飛、雲霧飄散的樣子|碩大、壯大；也指學識豐富|甯同「寧」，安寧；也是姓氏|諾答應、允諾|稜物體的邊角|丞輔佐；古代官名|勛功勞、功績|中中間、正中|煌光明、明亮|瓏玉的聲音，常說玲瓏|茜茜草，可以染紅|茹吃、含（如茹素）；也是姓氏|菡菡萏，就是荷花|芮小草初生柔細的樣子；也是姓氏|茵柔軟的草墊，常說綠草如茵|荳同「豆」，豆類植物|祿福氣；古代官員的俸給|忍忍耐、承受|耐禁得起、忍得住|儉節省、不浪費|樸質樸、不加修飾|實真實、充實；果實|懇誠懇、真誠|澈水清見底|湛清澈；也指精深（精湛）|湖陸地圍著的大片水域|汐晚上的海潮|涓細小的水流|冰水結成的固體；潔淨透明|露露水；也有顯現的意思|霓虹外圈的副虹|巒連綿的小山|嶽高大的山|岩岩石|黑黑色|赤紅色；也有真誠的意思|炎火光、炎熱|早早晨；時間在前|旦天亮的時候|冬冬季|日太陽；白天|畫圖畫；繪圖|琴琴、弦樂器|歌歌曲；唱|舞舞蹈|蹈踩踏；舞動|久時間長|立站立、建立|祖祖先|行走；做、實踐|理道理、條理；整理|情感情、情意|震震動；也是八卦之一，代表雷|雷打雷的聲音|航行船、飛行|舫船|鶴鶴鳥，象徵長壽高潔|凰鳳凰裡的雌鳥|豹豹，動作敏捷的猛獸|馳車馬快跑；也有名聲傳揚的意思|躍向上跳|琨像玉的美石|瑗孔大邊小的璧玉'.split('|').forEach(function(x){if(!MEANINGS[x[0]])MEANINGS[x[0]]=x.slice(1);});
  var MEANING_SOURCES={政:'https://dict.variants.moe.edu.tw/dictView.jsp?educode=A01720',軒:'https://dict.variants.moe.edu.tw/dictView.jsp?ID=44309&la=0',淋:'https://dict.variants.moe.edu.tw/dictView.jsp?ID=24038&powerMode=2&q=1',鴻:'https://pedia.cloud.edu.tw/Entry/Detail?title=%E9%B4%BB',洪:'https://pedia.cloud.edu.tw/Entry/Detail?title=%E6%B4%AA',水:'https://pedia.cloud.edu.tw/Entry/Detail?title=%E6%B0%B4',扁:'https://pedia.cloud.edu.tw/Entry/Detail?title=%E6%89%81'};
  var VERSION='20261003-name4';
  var SHAPE_ELEMENTS={木:['木','艹','艸','竹'],火:['火','灬'],土:['土','山','石'],金:['金','釒','钅'],水:['水','氵','冫']};
  function data(){if(!root.JYNameData)throw new Error('姓名字表尚未準備完成，請重試。');return root.JYNameData;}
  function chars(value){return Array.from(String(value||'').trim());}
  function sum(a){return a.reduce(function(s,n){return s+n;},0);}
  function cycle(n){while(n>81)n-=80;return n;}
  function element(n){return ['水','木','木','火','火','土','土','金','金','水'][n%10];}
  function relation(a,b){return a===b?'比和':GENERATES[a]===b?'相生':CONTROLS[a]===b?'相剋':GENERATES[b]===a?'被生':'被剋';}
  function dateFacts(date){
    if(!date)return null;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error('請填完整的出生日期。');
    var p=date.split('-').map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2]));
    if(p[0]<1900||p[0]>2100||d.getUTCFullYear()!==p[0]||d.getUTCMonth()+1!==p[1]||d.getUTCDate()!==p[2])throw new Error('出生日期不存在，或超出1900–2100支援範圍。');
    var solar=root.Solar||(root.Lunar&&root.Lunar.Solar);
    if(!solar||!solar.fromYmd)throw new Error('農曆資料未載入，不能只用公曆年份猜生肖。');
    var lunar=solar.fromYmd(p[0],p[1],p[2]).getLunar(),year=lunar.getYear();
    return {civilDate:date,lunarYear:year,lunarMonth:lunar.getMonth(),lunarDay:lunar.getDay(),zodiac:'鼠牛虎兔龍蛇馬羊猴雞狗豬'.charAt(((year-4)%12+12)%12),yearBoundary:'農曆正月初一；八字年柱另依立春，不混用'};
  }
  function lookup(ch, options){
    options=options||{};var d=data(),r=d.characters[ch],manual=options.overrides&&options.overrides[ch]||{},basis=options.strokeBasis||'kangxi',numeric=(options.numericPolicy||'value')==='value'&&Object.prototype.hasOwnProperty.call(NUMERALS,ch);
    var stroke=numeric?NUMERALS[ch]:r?r[basis==='modern'?1:0]:null,source=numeric?'使用者選定數字按數值特規':basis==='modern'?'台灣標準字形筆畫（國家標準全字庫）':'Unicode 14.0 康熙部首還原';
    if(manual.stroke!==''&&manual.stroke!=null){var n=Number(manual.stroke);if(!Number.isInteger(n)||n<1||n>64)throw new Error('「'+ch+'」筆畫請填1–64的整數。');stroke=n;source='使用者覆核（'+basis+'）；不冒稱已核字典';}
    var roots=d.traditional.CHAR_ROOTS[ch],decomp=d.traditional.CHAR_DECOMPOSE[ch];
    // A dictionary radical is a partial fact, never a guessed complete decomposition.
    roots=roots?roots.slice():r&&r[2]?[r[2]]:[];
    return {char:ch,stroke:Number.isInteger(stroke)?stroke:null,strokeSource:source,kangxi:r?r[0]:null,modern:r?r[1]:null,kangxiRadicalResidual:r?r[5]:null,radical:r?r[2]:null,readings:r?Array.from(new Set((r[3]+' '+(r[6]||'')).trim().split(/\s+/).filter(Boolean))):[],reading:manual.reading?String(manual.reading).trim():null,readingSource:manual.reading?'使用者明示':'國家標準全字庫的國語注音，未確認本人實際讀法',meaning:manual.meaning?String(manual.meaning).trim():MEANINGS[ch]||null,meaningSource:manual.meaning?'使用者明示':MEANINGS[ch]?'本站字義摘要，須結合用名情境':'未作中文詞義斷言',definitionEnglish:r&&r[4]||null,roots:roots,rootCoverage:d.traditional.CHAR_ROOTS[ch]?'本站明列字根表':'僅字典部首參考，未完成全字拆解',structure:decomp?decomp.struct:null,elementReferences:Object.keys(SHAPE_ELEMENTS).map(function(element){return {element:element,matchedRoots:roots.filter(function(r){return SHAPE_ELEMENTS[element].includes(r);})};}).filter(function(x){return x.matchedRoots.length;})};
  }
  function numberFact(n,role,formula){
    var d=data().numerology,k=cycle(n),theme=d.themes[k-1],original=d.original&&d.original.rows[k-1];
    if(!original||original.number!==k)throw new Error('81數原著表未核齊，請重新載入姓名資料。');
    return {role:role,num:n,number81:k,numberCycleAudit:{baseNumber:n>=81?(n-1)%80+1:n,alias81:1,source:d.original.cycle.sourceUrl,scope:'1931循環例與1935原著54頁一致：81返1，超81每次減80。81條主題已逐條核對1935原圖46–54頁。'},element:element(n),polarity:n%2?'陽':'陰',level:original.tone,theme:original.theme,focus:original.summary,practice:theme[2],practiceSource:'本站實務建議，與原著摘要分開',originalNumerology:{profile:d.original.profile,...original,scope:d.original.scope},commonModernTable:{level:d.favorable.includes(k)?'偏利':d.mixed.includes(k)?'吉阻並存':'偏阻',theme:theme[0],focus:theme[1],scope:'前版通行三分分類與本站中性主題，保留供版本差異核對，不混作原著斷語'},formula:formula,scope:ROLES[role]};
  }
  function fiveGrids(surname,given, facts,profile){
    if(facts.some(function(f){return f.stroke==null;}))return {status:'incomplete',missing:facts.filter(function(f){return f.stroke==null;}).map(function(f){return f.char;}),reason:'筆畫尚未覆核，五格、三才與筆畫起卦暫不計算。'};
    var s=facts.slice(0,surname.length).map(function(f){return f.stroke;}),g=facts.slice(surname.length).map(function(f){return f.stroke;}),sky=sum(s)+(s.length===1?1:0),person=s[s.length-1]+g[0],earth=sum(g)+(g.length===1?1:0),outer=sky+earth-person,total=sum(s)+sum(g);
    var nums=[numberFact(sky,'天格',s.join('+')+(s.length===1?'+1（單姓虛數）':'')),numberFact(person,'人格',s[s.length-1]+'（姓末字）+'+g[0]+'（名首字）'),numberFact(earth,'地格',g.join('+')+(g.length===1?'+1（單名虛數）':'')),numberFact(outer,'外格',sky+'（天格）+'+earth+'（地格）−'+person+'（人格）'),numberFact(total,'總格',s.concat(g).join('+'))];
    var sc=nums.slice(0,3).map(function(n){return n.element;}),configuration=sc.join(''),registry=root.JYNameSancai,chosen=profile||(registry?'CDI_125':'LEGACY_UNVERIFIED'),legacy=data().traditional._SC[configuration];
    if(chosen!=='LEGACY_UNVERIFIED'&&(!registry||!registry.profiles[chosen]))throw Error('三才版本尚未載入或名稱無效');
    var versions=registry?Object.entries(registry.profiles).map(function(row){return {profile:row[0],name:row[1].name,level:row[1].rows[configuration],source:row[1].source,sourceStatus:'identified-publisher-table-125-entries'};}):[];
    versions.push({profile:'LEGACY_UNVERIFIED',name:'原專案三才表（未核原著）',level:legacy,source:null,sourceStatus:'not-original-source-verified'});
    var selected=versions.find(function(v){return v.profile===chosen;});
    return {status:'complete',grids:nums,sanCai:{elements:sc,configuration:configuration,profile:chosen,level:selected.level,source:selected.source,sourceStatus:selected.sourceStatus,versions:versions,sourceAudit:registry&&registry.audit,relations:[{from:'天格',to:'人格',elements:[sc[0],sc[1]],relation:relation(sc[0],sc[1])},{from:'人格',to:'地格',elements:[sc[1],sc[2]],relation:relation(sc[1],sc[2])}],scope:'數理五行關係；不是八字用神或身體五行。'},yinYang:{sequence:nums.map(function(n){return n.polarity;}),yin:nums.filter(function(n){return n.polarity==='陰';}).length,yang:nums.filter(function(n){return n.polarity==='陽';}).length,scope:'只記奇偶分布；不由陰陽推斷性別、健康或人格。'}};
  }
  function zodiacFacts(birth, facts, surnameLength){
    if(!birth)return {status:'missing',reason:'未提供完整出生日期，生肖形義尚未啟用。'};
    var rules=data().traditional.ZODIAC_NAME_DB[birth.zodiac];
    var results=facts.map(function(f,i){var hits=[];['like','dislike'].forEach(function(side){rules[side].forEach(function(rule){var matched=rule.roots.filter(function(r){return f.roots.includes(r);});if(matched.length)hits.push({direction:side==='like'?'取象助力':'取象牽制',roots:matched,label:rule.label,reason:rule.reason});});});return {char:f.char,position:i<surnameLength?'姓氏第'+(i+1)+'字':'名字第'+(i-surnameLength+1)+'字',roots:f.roots,coverage:f.rootCoverage,hits:hits};});
    return {status:'complete',zodiac:birth.zodiac,lunarYear:birth.lunarYear,yearBoundary:birth.yearBoundary,characters:results,scope:'生肖形義的民俗取象；同一字根不重複計成獨立證據。字位不指定年齡或性行為；未命中字根不代表不合。'};
  }
  // Read tone marks on a single syllable. A list of possible readings is
  // not evidence for the first tone we happen to recognise.
  function tone(reading){
    var value=String(reading||'').trim().normalize('NFC').toLowerCase();
    var bopomofo=value.match(/^(˙?)([ㄅ-ㄙ]?[ㄧ-ㄩ]?[ㄚ-ㄦ]?)([ˉˊˇˋ˙]?)$/u);
    if(bopomofo&&bopomofo[2]){
      if(bopomofo[1]&&bopomofo[3])return null;
      if(/^[ㄅ-ㄒ]$/u.test(bopomofo[2]))return null;
      var mark=bopomofo[1]||bopomofo[3];
      return mark?'ˉˊˇˋ˙'.indexOf(mark)+1:1;
    }
    var numbered=value.match(/^[a-zü:]+([1-5])$/u);
    if(numbered)return Number(numbered[1]);
    var marks='\u0304\u0301\u030c\u0300',parts=value.normalize('NFD');
    if(!/^[a-z\u0308\u0302\u0304\u0301\u030c\u0300]+$/u.test(parts))return null;
    var found=Array.from(parts).filter(function(ch){return marks.includes(ch);});
    return found.length===1?marks.indexOf(found[0])+1:null;
  }
  /* 2026-12-27 諧音：姓名連著唸，和日常用語撞音的才列，挑的是上學後最容易被拿來開玩笑的那幾類。
     注音依教育部《重編國語辭典修訂本》。兩個字要聲調也相同才算；三個字聲調不同也聽得出來，標「近音」。 */
  var HOMOPHONES=null,HOMOPHONE_PACK='黃牛ㄏㄨㄤˊ,ㄋㄧㄡˊ|黃瓜ㄏㄨㄤˊ,ㄍㄨㄚ|黃昏ㄏㄨㄤˊ,ㄏㄨㄣ|黃泉ㄏㄨㄤˊ,ㄑㄩㄢˊ|黃疸ㄏㄨㄤˊ,ㄉㄢˇ|黃連ㄏㄨㄤˊ,ㄌㄧㄢˊ|黃色ㄏㄨㄤˊ,ㄙㄜˋ|白痴ㄅㄞˊ,ㄔ|笨蛋ㄅㄣˋ,ㄉㄢˋ|壞蛋ㄏㄨㄞˋ,ㄉㄢˋ|混蛋ㄏㄨㄣˋ,ㄉㄢˋ|王八ㄨㄤˊ,ㄅㄚ˙|烏龜ㄨ,ㄍㄨㄟ|烏鴉ㄨ,ㄧㄚ|烏龍ㄨ,ㄌㄨㄥˊ|無恥ㄨˊ,ㄔˇ|無賴ㄨˊ,ㄌㄞˋ|無能ㄨˊ,ㄋㄥˊ|無聊ㄨˊ,ㄌㄧㄠˊ|無效ㄨˊ,ㄒㄧㄠˋ|無緣ㄨˊ,ㄩㄢˊ|無望ㄨˊ,ㄨㄤˋ|無知ㄨˊ,ㄓ|豬肝ㄓㄨ,ㄍㄢ|豬油ㄓㄨ,ㄧㄡˊ|死人ㄙˇ,ㄖㄣˊ|死期ㄙˇ,ㄑㄧˊ|屎尿ㄕˇ,ㄋㄧㄠˋ|便祕ㄅㄧㄢˋ,ㄅㄧˋ|流氓ㄌㄧㄡˊ,ㄇㄤˊ|流產ㄌㄧㄡˊ,ㄔㄢˇ|流血ㄌㄧㄡˊ,ㄒㄧㄝˇ|留級ㄌㄧㄡˊ,ㄐㄧˊ|倒楣ㄉㄠˇ,ㄇㄟˊ|倒店ㄉㄠˇ,ㄉㄧㄢˋ|負債ㄈㄨˋ,ㄓㄞˋ|賠錢ㄆㄟˊ,ㄑㄧㄢˊ|陪葬ㄆㄟˊ,ㄗㄤˋ|沒命ㄇㄟˊ,ㄇㄧㄥˋ|梅毒ㄇㄟˊ,ㄉㄨˊ|殯葬ㄅㄧㄣˋ,ㄗㄤˋ|棺材ㄍㄨㄢ,ㄘㄞ˙|骨灰ㄍㄨˇ,ㄏㄨㄟ|墳墓ㄈㄣˊ,ㄇㄨˋ|葬送ㄗㄤˋ,ㄙㄨㄥˋ|喪事ㄙㄤ,ㄕˋ|喪命ㄙㄤˋ,ㄇㄧㄥˋ|傷亡ㄕㄤ,ㄨㄤˊ|苦瓜ㄎㄨˇ,ㄍㄨㄚ|苦命ㄎㄨˇ,ㄇㄧㄥˋ|枯萎ㄎㄨ,ㄨㄟ|凶手ㄒㄩㄥ,ㄕㄡˇ|凶宅ㄒㄩㄥ,ㄓㄞˊ|內衣ㄋㄟˋ,ㄧ|尿布ㄋㄧㄠˋ,ㄅㄨˋ|尿壺ㄋㄧㄠˋ,ㄏㄨˊ|放屁ㄈㄤˋ,ㄆㄧˋ|屁股ㄆㄧˋ,ㄍㄨ˙|大便ㄉㄚˋ,ㄅㄧㄢˋ|菜頭ㄘㄞˋ,ㄊㄡˊ|菜鳥ㄘㄞˋ,ㄋㄧㄠˇ|菜刀ㄘㄞˋ,ㄉㄠ|菜蟲ㄘㄞˋ,ㄔㄨㄥˊ|裁員ㄘㄞˊ,ㄩㄢˊ|破產ㄆㄛˋ,ㄔㄢˇ|破財ㄆㄛˋ,ㄘㄞˊ|騙子ㄆㄧㄢˋ,ㄗ˙|騙人ㄆㄧㄢˋ,ㄖㄣˊ|小偷ㄒㄧㄠˇ,ㄊㄡ|小氣ㄒㄧㄠˇ,ㄑㄧˋ|蕭條ㄒㄧㄠ,ㄊㄧㄠˊ|笑話ㄒㄧㄠˋ,ㄏㄨㄚˋ|笑柄ㄒㄧㄠˋ,ㄅㄧㄥˇ|嫌犯ㄒㄧㄢˊ,ㄈㄢˋ|陷阱ㄒㄧㄢˋ,ㄐㄧㄥˇ|顯靈ㄒㄧㄢˇ,ㄌㄧㄥˊ|賤人ㄐㄧㄢˋ,ㄖㄣˊ|奸詐ㄐㄧㄢ,ㄓㄚˋ|奸商ㄐㄧㄢ,ㄕㄤ|監獄ㄐㄧㄢ,ㄩˋ|煎熬ㄐㄧㄢ,ㄠˊ|監禁ㄐㄧㄢ,ㄐㄧㄣˋ|醬油ㄐㄧㄤˋ,ㄧㄡˊ|醬瓜ㄐㄧㄤˋ,ㄍㄨㄚ|賴皮ㄌㄞˋ,ㄆㄧˊ|賴帳ㄌㄞˋ,ㄓㄤˋ|懶惰ㄌㄢˇ,ㄉㄨㄛˋ|濫用ㄌㄢˋ,ㄩㄥˋ|爛醉ㄌㄢˋ,ㄗㄨㄟˋ|狼狽ㄌㄤˊ,ㄅㄟˋ|浪費ㄌㄤˋ,ㄈㄟˋ|冷凍ㄌㄥˇ,ㄉㄨㄥˋ|凌遲ㄌㄧㄥˊ,ㄔˊ|臨終ㄌㄧㄣˊ,ㄓㄨㄥ|淋病ㄌㄧㄣˊ,ㄅㄧㄥˋ|鈴鐺ㄌㄧㄥˊ,ㄉㄤ˙|龍蝦ㄌㄨㄥˊ,ㄒㄧㄚ|籠子ㄌㄨㄥˇ,ㄗ˙|路人ㄌㄨˋ,ㄖㄣˊ|馬桶ㄇㄚˇ,ㄊㄨㄥˇ|馬虎ㄇㄚˇ,ㄏㄨ˙|麻煩ㄇㄚˊ,ㄈㄢ˙|麻痺ㄇㄚˊ,ㄅㄧˋ|麻將ㄇㄚˊ,ㄐㄧㄤˋ|蟒蛇ㄇㄤˇ,ㄕㄜˊ|盲腸ㄇㄤˊ,ㄔㄤˊ|冒牌ㄇㄠˋ,ㄆㄞˊ|冒失ㄇㄠˋ,ㄕ˙|迷路ㄇㄧˊ,ㄌㄨˋ|迷糊ㄇㄧˊ,ㄏㄨˊ|綿羊ㄇㄧㄢˊ,ㄧㄤˊ|麵包ㄇㄧㄢˋ,ㄅㄠ|滅亡ㄇㄧㄝˋ,ㄨㄤˊ|滅門ㄇㄧㄝˋ,ㄇㄣˊ|魔鬼ㄇㄛˊ,ㄍㄨㄟˇ|木頭ㄇㄨˋ,ㄊㄡ˙|木瓜ㄇㄨˋ,ㄍㄨㄚ|墓碑ㄇㄨˋ,ㄅㄟ|難看ㄋㄢˊ,ㄎㄢˋ|難產ㄋㄢˊ,ㄔㄢˇ|年糕ㄋㄧㄢˊ,ㄍㄠ|牛排ㄋㄧㄡˊ,ㄆㄞˊ|牛奶ㄋㄧㄡˊ,ㄋㄞˇ|扭傷ㄋㄧㄡˇ,ㄕㄤ|農藥ㄋㄨㄥˊ,ㄧㄠˋ|膿包ㄋㄨㄥˊ,ㄅㄠ|懦夫ㄋㄨㄛˋ,ㄈㄨ|徘徊ㄆㄞˊ,ㄏㄨㄞˊ|胖子ㄆㄤˋ,ㄗ˙|泡麵ㄆㄠˋ,ㄇㄧㄢˋ|炮灰ㄆㄠˋ,ㄏㄨㄟ|貧窮ㄆㄧㄣˊ,ㄑㄩㄥˊ|瓶頸ㄆㄧㄥˊ,ㄐㄧㄥˇ|破爛ㄆㄛˋ,ㄌㄢˋ|欺負ㄑㄧ,ㄈㄨˋ|乞丐ㄑㄧˇ,ㄍㄞˋ|起司ㄑㄧˇ,ㄙ|氣死ㄑㄧˋ,ㄙˇ|汽水ㄑㄧˋ,ㄕㄨㄟˇ|前科ㄑㄧㄢˊ,ㄎㄜ|欠債ㄑㄧㄢˋ,ㄓㄞˋ|搶劫ㄑㄧㄤˇ,ㄐㄧㄝˊ|敲詐ㄑㄧㄠ,ㄓㄚˋ|禽獸ㄑㄧㄣˊ,ㄕㄡˋ|情婦ㄑㄧㄥˊ,ㄈㄨˋ|窮鬼ㄑㄩㄥˊ,ㄍㄨㄟˇ|求饒ㄑㄧㄡˊ,ㄖㄠˊ|圈套ㄑㄩㄢ,ㄊㄠˋ|缺德ㄑㄩㄝ,ㄉㄜˊ|人妖ㄖㄣˊ,ㄧㄠ|肉鬆ㄖㄡˋ,ㄙㄨㄥ|弱智ㄖㄨㄛˋ,ㄓˋ|傻瓜ㄕㄚˇ,ㄍㄨㄚ|煞氣ㄕㄚ,ㄑㄧˋ|沙發ㄕㄚ,ㄈㄚ|傷兵ㄕㄤ,ㄅㄧㄥ|上當ㄕㄤˋ,ㄉㄤˋ|燒餅ㄕㄠ,ㄅㄧㄥˇ|燒焦ㄕㄠ,ㄐㄧㄠ|燒酒ㄕㄠ,ㄐㄧㄡˇ|腎虧ㄕㄣˋ,ㄎㄨㄟ|腎臟ㄕㄣˋ,ㄗㄤˋ|生病ㄕㄥ,ㄅㄧㄥˋ|剩飯ㄕㄥˋ,ㄈㄢˋ|失戀ㄕ,ㄌㄧㄢˋ|失蹤ㄕ,ㄗㄨㄥ|石頭ㄕˊ,ㄊㄡ˙|世仇ㄕˋ,ㄔㄡˊ|酸菜ㄙㄨㄢ,ㄘㄞˋ|蒜頭ㄙㄨㄢˋ,ㄊㄡˊ|孫子ㄙㄨㄣ,ㄗ˙|損友ㄙㄨㄣˇ,ㄧㄡˇ|太監ㄊㄞˋ,ㄐㄧㄢˋ|貪汙ㄊㄢ,ㄨ|貪吃ㄊㄢ,ㄔ|湯圓ㄊㄤ,ㄩㄢˊ|唐突ㄊㄤˊ,ㄊㄨˊ|逃兵ㄊㄠˊ,ㄅㄧㄥ|逃走ㄊㄠˊ,ㄗㄡˇ|套牢ㄊㄠˋ,ㄌㄠˊ|特務ㄊㄜˋ,ㄨˋ|鐵窗ㄊㄧㄝˇ,ㄔㄨㄤ|偷窺ㄊㄡ,ㄎㄨㄟ|禿頭ㄊㄨ,ㄊㄡˊ|徒刑ㄊㄨˊ,ㄒㄧㄥˊ|屠夫ㄊㄨˊ,ㄈㄨ|土匪ㄊㄨˇ,ㄈㄟˇ|兔子ㄊㄨˋ,ㄗ˙|拖鞋ㄊㄨㄛ,ㄒㄧㄝˊ|外遇ㄨㄞˋ,ㄩˋ|蚊子ㄨㄣˊ,ㄗ˙|文盲ㄨㄣˊ,ㄇㄤˊ|窩囊ㄨㄛ,ㄋㄤ˙|巫婆ㄨ,ㄆㄛˊ|吸毒ㄒㄧ,ㄉㄨˊ|洗腎ㄒㄧˇ,ㄕㄣˋ|蝦米ㄒㄧㄚ,ㄇㄧ˙|下流ㄒㄧㄚˋ,ㄌㄧㄡˊ|下場ㄒㄧㄚˋ,ㄔㄤ˙|仙草ㄒㄧㄢ,ㄘㄠˇ|香腸ㄒㄧㄤ,ㄔㄤˊ|相剋ㄒㄧㄤ,ㄎㄜˋ|小丑ㄒㄧㄠˇ,ㄔㄡˇ|邪惡ㄒㄧㄝˊ,ㄜˋ|謝幕ㄒㄧㄝˋ,ㄇㄨˋ|猩猩ㄒㄧㄥ,ㄒㄧㄥ˙|嚴重ㄧㄢˊ,ㄓㄨㄥˋ|楊桃ㄧㄤˊ,ㄊㄠˊ|妖怪ㄧㄠ,ㄍㄨㄞˋ|夜壺ㄧㄝˋ,ㄏㄨˊ|陰險ㄧㄣ,ㄒㄧㄢˇ|陰謀ㄧㄣ,ㄇㄡˊ|陰魂ㄧㄣ,ㄏㄨㄣˊ|應酬ㄧㄥˋ,ㄔㄡˊ|油條ㄧㄡˊ,ㄊㄧㄠˊ|幽靈ㄧㄡ,ㄌㄧㄥˊ|魚丸ㄩˊ,ㄨㄢˊ|愚蠢ㄩˊ,ㄔㄨㄣˇ|冤枉ㄩㄢ,ㄨㄤˇ|冤家ㄩㄢ,ㄐㄧㄚ|月經ㄩㄝˋ,ㄐㄧㄥ|暈倒ㄩㄣ,ㄉㄠˇ|雜碎ㄗㄚˊ,ㄙㄨㄟ˙|災難ㄗㄞ,ㄋㄢˋ|髒話ㄗㄤ,ㄏㄨㄚˋ|糟糕ㄗㄠ,ㄍㄠ|早產ㄗㄠˇ,ㄔㄢˇ|造假ㄗㄠˋ,ㄐㄧㄚˇ|詐騙ㄓㄚˋ,ㄆㄧㄢˋ|詐欺ㄓㄚˋ,ㄑㄧ|債主ㄓㄞˋ,ㄓㄨˇ|戰敗ㄓㄢˋ,ㄅㄞˋ|章魚ㄓㄤ,ㄩˊ|障礙ㄓㄤˋ,ㄞˋ|著涼ㄓㄠ,ㄌㄧㄤˊ|找死ㄓㄠˇ,ㄙˇ|蒸發ㄓㄥ,ㄈㄚ|蜘蛛ㄓ,ㄓㄨ|紙錢ㄓˇ,ㄑㄧㄢˊ|痔瘡ㄓˋ,ㄔㄨㄤ˙|智障ㄓˋ,ㄓㄤˋ|中風ㄓㄨㄥˋ,ㄈㄥ|中邪ㄓㄨㄥˋ,ㄒㄧㄝˊ|腫瘤ㄓㄨㄥˇ,ㄌㄧㄡˊ|咒語ㄓㄡˋ,ㄩˇ|蛀牙ㄓㄨˋ,ㄧㄚˊ|裝傻ㄓㄨㄤ,ㄕㄚˇ|撞牆ㄓㄨㄤˋ,ㄑㄧㄤˊ|子彈ㄗˇ,ㄉㄢˋ|自卑ㄗˋ,ㄅㄟ|自大ㄗˋ,ㄉㄚˋ|走狗ㄗㄡˇ,ㄍㄡˇ|走私ㄗㄡˇ,ㄙ|祖墳ㄗㄨˇ,ㄈㄣˊ|罪犯ㄗㄨㄟˋ,ㄈㄢˋ|罪人ㄗㄨㄟˋ,ㄖㄣˊ|醉鬼ㄗㄨㄟˋ,ㄍㄨㄟˇ|坐牢ㄗㄨㄛˋ,ㄌㄠˊ|作弊ㄗㄨㄛˋ,ㄅㄧˋ|歹徒ㄉㄞˇ,ㄊㄨˊ|呆子ㄉㄞ,ㄗ˙|蛋糕ㄉㄢˋ,ㄍㄠ|倒閉ㄉㄠˇ,ㄅㄧˋ|盜墓ㄉㄠˋ,ㄇㄨˋ|丟臉ㄉㄧㄡ,ㄌㄧㄢˇ|毒品ㄉㄨˊ,ㄆㄧㄣˇ|短命ㄉㄨㄢˇ,ㄇㄧㄥˋ|惡夢ㄜˋ,ㄇㄥˋ|犯人ㄈㄢˋ,ㄖㄣˊ|飯桶ㄈㄢˋ,ㄊㄨㄥˇ|肥胖ㄈㄟˊ,ㄆㄤˋ|瘋子ㄈㄥ,ㄗ˙|腐敗ㄈㄨˇ,ㄅㄞˋ|該死ㄍㄞ,ㄙˇ|甘蔗ㄍㄢ,ㄓㄜˋ|孤單ㄍㄨ,ㄉㄢ|寡婦ㄍㄨㄚˇ,ㄈㄨˋ|怪物ㄍㄨㄞˋ,ㄨˋ|鬼屋ㄍㄨㄟˇ,ㄨ|國恥ㄍㄨㄛˊ,ㄔˇ|糊塗ㄏㄨˊ,ㄊㄨˊ|狐狸ㄏㄨˊ,ㄌㄧ˙|花瓶ㄏㄨㄚ,ㄆㄧㄥˊ|昏倒ㄏㄨㄣ,ㄉㄠˇ|餛飩ㄏㄨㄣˊ,ㄉㄨㄣ˙|急診ㄐㄧˊ,ㄓㄣˇ|祭品ㄐㄧˋ,ㄆㄧㄣˇ|家醜ㄐㄧㄚ,ㄔㄡˇ|假裝ㄐㄧㄚˇ,ㄓㄨㄤ|餃子ㄐㄧㄠˇ,ㄗ˙|嬌氣ㄐㄧㄠ,ㄑㄧˋ|解剖ㄐㄧㄝˇ,ㄆㄡˇ|芥末ㄐㄧㄝˋ,ㄇㄛˋ|救命ㄐㄧㄡˋ,ㄇㄧㄥˋ|可憐ㄎㄜˇ,ㄌㄧㄢˊ|可惡ㄎㄜˇ,ㄨˋ|客死ㄎㄜˋ,ㄙˇ|空虛ㄎㄨㄥ,ㄒㄩ|口臭ㄎㄡˇ,ㄔㄡˋ|哭窮ㄎㄨ,ㄑㄩㄥˊ|虧本ㄎㄨㄟ,ㄅㄣˇ|老鼠ㄌㄠˇ,ㄕㄨˇ|雷公ㄌㄟˊ,ㄍㄨㄥ|離婚ㄌㄧˊ,ㄏㄨㄣ|理虧ㄌㄧˇ,ㄎㄨㄟ|連累ㄌㄧㄢˊ,ㄌㄟˋ|劉海ㄌㄧㄡˊ,ㄏㄞˇ|柳丁ㄌㄧㄡˇ,ㄉㄧㄥ|滷蛋ㄌㄨˇ,ㄉㄢˋ|滷味ㄌㄨˇ,ㄨㄟˋ|露宿ㄌㄨˋ,ㄙㄨˋ|落榜ㄌㄨㄛˋ,ㄅㄤˇ|罵人ㄇㄚˋ,ㄖㄣˊ|毛病ㄇㄠˊ,ㄅㄧㄥˋ|沒水ㄇㄛˋ,ㄕㄨㄟˇ|沒用ㄇㄟˊ,ㄩㄥˋ|夢遺ㄇㄥˋ,ㄧˊ|謀殺ㄇㄡˊ,ㄕㄚ|奶嘴ㄋㄞˇ,ㄗㄨㄟˇ|黃魚ㄏㄨㄤˊ,ㄩˊ|白目ㄅㄞˊ,ㄇㄨˋ|無命ㄨˊ,ㄇㄧㄥˋ|豬頭ㄓㄨ,ㄊㄡˊ|豬哥ㄓㄨ,ㄍㄜ|豬腦ㄓㄨ,ㄋㄠˇ|豬血ㄓㄨ,ㄒㄧㄝˇ|沒錢ㄇㄟˊ,ㄑㄧㄢˊ|沒救ㄇㄟˊ,ㄐㄧㄡˋ|病倒ㄅㄧㄥˋ,ㄉㄠˇ|胸罩ㄒㄩㄥ,ㄓㄠˋ|內褲ㄋㄟˋ,ㄎㄨˋ|財迷ㄘㄞˊ,ㄇㄧˊ|破病ㄆㄛˋ,ㄅㄧㄥˋ|僵屍ㄐㄧㄤ,ㄕ|薑絲ㄐㄧㄤ,ㄙ|薑母ㄐㄧㄤ,ㄇㄨˇ|薑茶ㄐㄧㄤ,ㄔㄚˊ|老賊ㄌㄠˇ,ㄗㄟˊ|零蛋ㄌㄧㄥˊ,ㄉㄢˋ|面膜ㄇㄧㄢˋ,ㄇㄛˊ|肉包ㄖㄡˋ,ㄅㄠ|殺人ㄕㄚ,ㄖㄣˊ|蛇精ㄕㄜˊ,ㄐㄧㄥ|神經ㄕㄣˊ,ㄐㄧㄥ|瘦肉ㄕㄡˋ,ㄖㄡˋ|輸光ㄕㄨ,ㄍㄨㄤ|跳樓ㄊㄧㄠˋ,ㄌㄡˊ|血壓ㄒㄧㄝˇ,ㄧㄚ|羊肉ㄧㄤˊ,ㄖㄡˋ|淫蕩ㄧㄣˊ,ㄉㄤˋ|裝死ㄓㄨㄤ,ㄙˇ|自殺ㄗˋ,ㄕㄚ|賭鬼ㄉㄨˇ,ㄍㄨㄟˇ|肚痛ㄉㄨˋ,ㄊㄨㄥˋ|犯賤ㄈㄢˋ,ㄐㄧㄢˋ|花癡ㄏㄨㄚ,ㄔ|滑倒ㄏㄨㄚˊ,ㄉㄠˇ|酒鬼ㄐㄧㄡˇ,ㄍㄨㄟˇ|悶騷ㄇㄣ,ㄙㄠ|神經病ㄕㄣˊ,ㄐㄧㄥ,ㄅㄧㄥˋ|精神病ㄐㄧㄥ,ㄕㄣˊ,ㄅㄧㄥˋ|王八蛋ㄨㄤˊ,ㄅㄚ,ㄉㄢˋ|菜市場ㄘㄞˋ,ㄕˋ,ㄔㄤˇ|糖尿病ㄊㄤˊ,ㄋㄧㄠˋ,ㄅㄧㄥˋ|羊癲瘋ㄧㄤˊ,ㄉㄧㄢ,ㄈㄥ|高血壓ㄍㄠ,ㄒㄧㄝˇ,ㄧㄚ|對不起ㄉㄨㄟˋ,ㄅㄨˋ,ㄑㄧˇ|吳郭魚ㄨˊ,ㄍㄨㄛ,ㄩˊ|金針菇ㄐㄧㄣ,ㄓㄣ,ㄍㄨ|肚子疼ㄉㄨˋ,ㄗˇ,ㄊㄥˊ|肚子痛ㄉㄨˋ,ㄗˇ,ㄊㄨㄥˋ|來月經ㄌㄞˊ,ㄩㄝˋ,ㄐㄧㄥ|豬一群ㄓㄨ,ㄧˋ,ㄑㄩㄣˊ|屎真香ㄕˇ,ㄓㄣ,ㄒㄧㄤ|沒水準ㄇㄟˊ,ㄕㄨㄟˇ,ㄓㄨㄣˇ|沒人愛ㄇㄟˊ,ㄖㄣˊ,ㄞˋ|沒人要ㄇㄟˊ,ㄖㄣˊ,ㄧㄠˋ|真噁心ㄓㄣ,ㄜˇ,ㄒㄧㄣ|性病ㄒㄧㄥˋ,ㄅㄧㄥˋ|下賤ㄒㄧㄚˋ,ㄐㄧㄢˋ|賤貨ㄐㄧㄢˋ,ㄏㄨㄛˋ|豬圈ㄓㄨ,ㄐㄩㄢˋ|牛郎ㄋㄧㄡˊ,ㄌㄤˊ|想死ㄒㄧㄤˇ,ㄙˇ|去死ㄑㄩˋ,ㄙˇ|沉屍ㄔㄣˊ,ㄕ|臭屁ㄔㄡˋ,ㄆㄧˋ';
  function homophones(facts){
    if(!HOMOPHONES)HOMOPHONES=HOMOPHONE_PACK.split('|').map(function(x){var m=/^([^ㄅ-ㄩ]+)(.*)$/.exec(x);return {word:m[1],sound:m[2].split(',')};});
    var base=function(x){return String(x).replace(/[ˊˇˋ˙]/g,'');},out=[];
    var sounds=facts.map(function(f){var own=String(f.reading||'').replace(/\s/g,'');return own&&/^[ㄅ-ㄩˊˇˋ˙]+$/.test(own)?[own]:f.readings||[];});
    HOMOPHONES.forEach(function(w){
      for(var i=0;i+w.sound.length<=facts.length;i++){
        var pick=w.sound.map(function(z,k){return sounds[i+k].indexOf(z)>=0?z:null;}),same=pick.every(Boolean);
        var near=!same&&w.sound.length>2&&w.sound.every(function(z,k){return sounds[i+k].some(function(r){return base(r)===base(z);});});
        if(!same&&!near)continue;
        var part=facts.slice(i,i+w.sound.length),when=same?part.map(function(f,k){return sounds[i+k].length>1?f.char+'唸'+pick[k]+'時':'';}).filter(Boolean).join('、'):'';
        out.push({word:w.word,text:part.map(function(f){return f.char;}).join(''),kind:same?'同音':'近音',when:when});
      }
    });
    return out.sort(function(a,b){return (a.kind==='同音'?0:1)-(b.kind==='同音'?0:1)||b.word.length-a.word.length;}).slice(0,3);
  }
  /* 撞名：內政部《112年全國姓名統計分析》（資料日 2023-06-30）各出生年代前三名，和全國前十大名字。不在表上不代表少見。 */
  var DECADES=[[1911,'金龍 金水 金生','秀英 玉蘭 玉英','民國10到19年'],[1931,'正雄 文雄 武雄','秀英 玉蘭 梅','民國20到29年'],[1941,'武雄 正雄 文雄','秀英 秀琴 美玉','民國30到39年'],[1951,'金龍 進財 榮華','麗華 秀琴 秀英','民國40到49年'],[1961,'志明 志成 文雄','淑芬 美玲 淑惠','民國50到59年'],[1971,'志偉 志明 建宏','淑芬 雅惠 淑娟','民國60到69年'],[1981,'家豪 志豪 志偉','雅婷 怡君 雅雯','民國70到79年'],[1991,'家豪 冠宇 冠廷','雅婷 怡君 怡婷','民國80到89年'],[2001,'承恩 承翰 冠廷','宜蓁 欣妤 詩涵','民國90到99年'],[2011,'承恩 宥廷 品睿','品妍 子晴 詠晴','民國100到109年'],[2021,'恩碩 宥廷 子睿','品妍 苡菲 雨霏','民國110年以後']],
    TOP_TEN={男生:'家豪 志明 建宏 俊傑 俊宏 志豪 志偉 承翰 冠宇 志強',女生:'淑芬 淑惠 美玲 麗華 美惠 淑貞 雅婷 秀英 淑娟 秀琴'};
  function popularity(given){
    var has=function(list){return list.split(' ').indexOf(given)>=0;},hit=[];
    ['男生','女生'].forEach(function(sex,i){DECADES.forEach(function(d){if(has(d[i+1]))hit.push({sex:sex,born:d[3],from:d[0]});});});
    var top=['男生','女生'].filter(function(sex){return has(TOP_TEN[sex]);});
    return hit.length||top.length?{decades:hit,topTen:top,source:'內政部《112年全國姓名統計分析》，資料日2023-06-30'}:null;
  }
  function phonetic(facts){
    var warnings=[],letters=facts.map(function(f){
      var alternatives=f.reading&&/[／/、,，;；或]/u.test(f.reading);
      var reading=alternatives?null:f.reading||(f.readings.length===1?f.readings[0]:null);
      if(alternatives)warnings.push('「'+f.char+'」填有多種讀法，未指定慣用音，不定聲調。');
      else if(!reading)warnings.push('「'+f.char+'」'+(f.readings.length>1?'有多個候選讀音，需確認姓名讀法。':'缺少已確認讀音。'));
      return {char:f.char,reading:reading,candidates:f.readings,confirmed:!!f.reading&&!alternatives,tone:tone(reading),meaning:f.meaning,definitionEnglish:f.definitionEnglish};
    });
    letters.forEach(function(f,i){if(i&&f.reading&&letters[i-1].reading&&f.reading===letters[i-1].reading)warnings.push('「'+letters[i-1].char+f.char+'」連讀同音，請實際試叫確認辨識度。');if(i&&f.tone===3&&letters[i-1].tone===3)warnings.push('有相鄰的第三聲，國語連讀會變調，唸唸看順不順。');});
    facts.forEach(function(f){if(f.modern&&f.modern>=20)warnings.push('「'+f.char+'」現代筆畫較多，請試寫小字與電話報名。');if(!f.meaning&& !f.definitionEnglish)warnings.push('「'+f.char+'」缺字義參考，須查字典及本人用意。');});
    var writingComplete=facts.every(function(f){return f.modern!=null;}),knownWriting=sum(facts.map(function(f){return f.modern||0;}));
    return {status:'complete',homophones:homophones(facts),resolution:{reading:letters.every(function(f){return !!f.reading;})?'available':'partial',confirmedReading:letters.every(function(f){return f.confirmed;})?'confirmed':'unconfirmed',meaning:letters.every(function(f){return f.meaning||f.definitionEnglish;})?'available':'partial',writing:writingComplete?'complete':'partial',note:'已完成資料檢查，不表示本人讀音、命名用意與全字拆解都已確認。'},characters:letters,toneSequence:letters.map(function(f){return f.tone||'待核';}),writingStrokes:writingComplete?knownWriting:null,knownWritingStrokes:knownWriting,writingCoverage:writingComplete?'完整':'部分',warnings:Array.from(new Set(warnings)),checks:['用本人慣用語言完整自我介紹，請對方重複名字。','試寫正式署名、小字表單與手機搜尋；繁簡、異體字保留原字形。','諧音只比對常見的國語玩笑詞；台語、客語和你家裡的叫法，請自己連著唸幾次。','對照家族命名慣例、現有證件與改名成本。'],scope:'國語讀音不代替台語、客語、粵語或本人慣用讀法；字義不證明本人性格。'};
  }
  function gua(facts,surnameLength){
    if(facts.some(function(f){return f.stroke==null;}))return {status:'incomplete',reason:'筆畫未核齊，不起姓名卦。'};
    if(!root.JYLiuyaoCore||!root.JYYijingData)return {status:'missing',reason:'卦象或原文資料尚未載入。'};
    var ss=sum(facts.slice(0,surnameLength).map(function(f){return f.stroke;})),gs=sum(facts.slice(surnameLength).map(function(f){return f.stroke;})),upper=ss%8||8,lower=gs%8||8,moving=(ss+gs)%6||6,bits=[7,3,5,1,6,2,4,0],code=(bits[upper-1]<<3)|bits[lower-1],changedCode=code^(1<<(moving-1)),c=root.JYLiuyaoCore,base=c.hexagram(code),changed=c.hexagram(changedCode),text=root.JYYijingData.entries[base.number-1],to=root.JYYijingData.entries[changed.number-1];
    return {status:'complete',method:'姓名筆畫起卦（本版選定口徑）',formula:'姓筆畫總和÷8餘數為上卦；名總和÷8餘數為下卦；全名總和÷6餘數為動爻。餘0作8／6。先天乾1兌2離3震4巽5坎6艮7坤8。',sums:{surname:ss,given:gs,total:ss+gs},upperNumber:upper,lowerNumber:lower,movingLine:moving,original:{number:base.number,name:base.fullName,symbol:base.symbol,lines:base.lines,judgment:text.judgment,image:text.image,line:text.lines[moving-1],source:text.source,revision:text.revision},changed:{number:changed.number,name:changed.fullName,symbol:changed.symbol,lines:changed.lines,judgment:to.judgment,source:to.source,revision:to.revision},scope:'姓名數理的固定文化參照；不是另一次事件起卦，不冒稱河洛、六爻納甲或所有易卦姓名派。不能以固定姓名卦推某年會發生何事。'};
  }
  function baziFacts(birth,input,computed){
    if(!birth)return {status:'missing',reason:'未提供生辰，未推五行喜用，也不以生肖或名字筆畫補用神。'};
    if(!input.birthTime)return {status:'missing',reason:'未提供精確生時，未啟用完整八字用字合參；生肖不受此缺口影響。'};
    if(!computed)return {status:'missing',reason:'八字尚未實算；不由五行數量猜需要補哪個字。'};
    if(computed.birthTimeUnknown)return {status:'incomplete',reason:'出生時辰未知，不以暫排時柱啟用完整八字用字合參。'};
    var pillars=computed.pillars,ps=Array.isArray(pillars)?pillars:pillars?[pillars.year,pillars.month,pillars.day,pillars.hour]:[];
    if(ps.length!==4||ps.some(function(p){return !p||typeof p!=='object'||!p.gan||!p.zhi;}))return {status:'incomplete',reason:'八字來源未保留完整四柱，不把不完整物件標成已算。'};
    var instant=computed.calculationPolicy&&computed.calculationPolicy.birthInstant;
    if(instant){var expected=Date.parse(birth.civilDate+'T'+input.birthTime+':00Z')-Number(input.timezoneOffset==null?8:input.timezoneOffset)*3600000;if(Date.parse(instant)!==expected)throw new Error('八字實算出生瞬間與本次姓名生辰不同，請重新計算，不可套用舊命盤。');}
    return {status:'complete',civilDate:birth.civilDate,civilTime:input.birthTime,timezoneOffset:Number(input.timezoneOffset==null?8:input.timezoneOffset),yearBoundary:'立春，月柱依節氣；與生肖農曆年界分開',pillars:computed.pillars,dayMaster:computed.dayMaster||computed.dayGan||(computed.pillars&&computed.pillars.day&&computed.pillars.day.gan)||null,strengthAssessment:computed.strengthAssessment||null,structureFacts:computed.structureFacts||null,fuyiAssessment:computed.fuyiAssessment||null,seasonalAssessment:computed.seasonalAssessment||null,functionalAssessment:computed.functionalAssessment||null,favored:computed.fav||null,unfavored:computed.unfav||null,tiaohou:computed.tiaohou||null,calculationPolicy:computed.calculationPolicy?Object.fromEntries(['termTimeBasis','birthInstant','civilTimeStatus','dayBoundaryMode','dayBoundaryLabel','annualBoundary','trueSolarTimeApplied','timezoneId','timezoneOffset','longitude','calendarEngine','calendarEngineVersion','calendarPrecision','calendarFallback','rootScope'].filter(function(k){return k in computed.calculationPolicy;}).map(function(k){return [k,computed.calculationPolicy[k]];})):null,scope:'用既有完整八字原局作條件合參；偏旁五行僅作字義聯想，未計字的唯一五行，名字不改變生辰八字。未實算的字音五行、字義五行不自造；不採缺什麼就補什麼。'};
  }
  function analyze(input,options){
    input=input||{};options=options||{};
    var s=chars(input.surname),g=chars(input.given),basis=input.strokeBasis||'kangxi';
    if(input.birthTime&&(!input.birthDate||!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.birthTime)))throw new Error('出生時間請填24小時制至分鐘，並同時提供完整日期。');
    if(input.timezoneOffset!=null&&(!Number.isFinite(Number(input.timezoneOffset))||Number(input.timezoneOffset)<-12||Number(input.timezoneOffset)>14))throw new Error('出生地UTC時差無效。');
    if(s.length<1||s.length>2||g.length<1||g.length>3)throw new Error('請明列姓（1–2字）與名（1–3字）；複姓請完整放在姓氏欄。');
    if(!['kangxi','modern'].includes(basis)||!['glyph','value'].includes(input.numericPolicy||'value'))throw new Error('筆畫口徑無效。');
    if(!s.concat(g).every(function(ch){return /\p{Script=Han}/u.test(ch);}))throw new Error('本版五格支援漢字姓名；標點、空白及英文名請另作音義分析。');
    var facts=s.concat(g).map(function(ch){return lookup(ch,{strokeBasis:basis,numericPolicy:input.numericPolicy,overrides:input.overrides});}),birth=dateFacts(input.birthDate),five=fiveGrids(s,g,facts,input.sancaiProfile);
    var alternateFacts=s.concat(g).map(function(ch){return lookup(ch,{strokeBasis:basis==='kangxi'?'modern':'kangxi',numericPolicy:input.numericPolicy});}),alternate=fiveGrids(s,g,alternateFacts,input.sancaiProfile);
    var differences=facts.filter(function(f){return f.kangxi!=null&&f.modern!=null&&f.kangxi!==f.modern;}).map(function(f){return {char:f.char,kangxi:f.kangxi,modern:f.modern};});
    var result={schema:'jy.name/1',version:VERSION,name:s.concat(g).join(''),surname:s.join(''),given:g.join(''),purpose:input.purpose||'personal',question:String(input.question||'請完整分析這個姓名的使用適合度及各派支持與牽制。').trim(),purpose:input.purpose||'personal',inputPolicy:{split:'使用者分欄明示姓與名，不自動猜複姓',strokeBasis:basis,numericPolicy:input.numericPolicy||'value',sancaiProfile:five.status==='complete'?five.sanCai.profile:input.sancaiProfile||'CDI_125',numberCycle:data().numerology.policy,strokeSource:basis==='kangxi'?data().meta.kangxiPolicy:data().meta.modernPolicy,unknown:data().meta.unknownPolicy,birthTimePrecision:input.birthTime?'民用時間至分鐘':'未提供',trueSolarTime:false},characters:facts,birth:birth,fiveGrids:five,strokeSensitivity:{differences:differences,alternateBasis:basis==='kangxi'?'modern':'kangxi',alternateFiveGrids:alternate,status:differences.length?'兩套筆畫會改變部分數理，分開比較，不互相加權':'已知字表未見兩口徑差異；使用者覆核仍須另核'},zodiac:zodiacFacts(birth,facts,s.length),phonetic:phonetic(facts),nameGua:gua(facts,s.length),bazi:baziFacts(birth,input,options.bazi),shapeElementPolicy:{name:'本版明列字形取象參照',roots:SHAPE_ELEMENTS,scope:'依已收錄字根或字典部首比對；只作象徵方向，不是唯一字五行。玉、日、月及其他多派有分歧的字根不自行配五行；未命中不是五行缺額。音韻、字義及數理五行分開，不混表。'},methodBoundaries:{enabled:['五格81數理','三才五行與陰陽','音形字義','生肖形義（需生辰）','八字取向（需完整生時及實算）','筆畫姓名易卦'],notClaimed:['河洛專盤未具起例，不冒稱已算','音韻五行多表不一，未選定資料不自造','奇門、紫微姓名派需其專盤；不借其他盤假裝完整']},sources:data().meta.sources};
    facts.forEach(function(f){if(!input.overrides||!input.overrides[f.char]||!input.overrides[f.char].meaning){if(MEANING_SOURCES[f.char]){f.meaningSource='本站依教育部字典整理的字義摘要，非逐字引文';f.meaningUrl=MEANING_SOURCES[f.char];}}});
    result.bazi.characterAlignment=facts.map(function(f){return {char:f.char,coverage:f.rootCoverage,references:f.elementReferences,fuyiMatches:f.elementReferences.filter(function(e){return result.bazi.status==='complete'&&Array.isArray(result.bazi.favored)&&result.bazi.favored.includes(e.element);}).map(function(e){return e.element;}),seasonalCandidates:f.elementReferences.filter(function(e){return result.bazi.status==='complete'&&result.bazi.tiaohou&&Array.isArray(result.bazi.tiaohou.need)&&result.bazi.tiaohou.need.includes(e.element);}).map(function(e){return e.element;}),seasonalConditionMatches:((result.bazi.seasonalAssessment||{}).stems||[]).filter(function(stem){return f.elementReferences.some(function(e){return e.element===stem.element;});}),scope:'字根五行與候選天干同五行，不代表此字就是該天干；已透、藏支、未見與受制須分開。不把已有癸水等同還要補水；調候候選不等於最終喜用。'};});
    result.strokeSensitivity.alternateCharacters=alternateFacts;
    result.strokeSensitivity.alternateNameGua=gua(alternateFacts,s.length);
    result.strokeSensitivity.selectedVersusAlternate=facts.map(function(f,i){return {char:f.char,selected:f.stroke,selectedSource:f.strokeSource,alternate:alternateFacts[i].stroke,alternateSource:alternateFacts[i].strokeSource,changed:f.stroke!==alternateFacts[i].stroke};});
    result.strokeSensitivity.manualReviews=facts.filter(function(f){return f.strokeSource.indexOf('使用者覆核')===0;}).map(function(f){return {char:f.char,selected:f.stroke,dictionarySelected:basis==='kangxi'?f.kangxi:f.modern,source:f.strokeSource};});
    var compared=result.strokeSensitivity.selectedVersusAlternate;
    if(compared.some(function(d){return d.selected==null||d.alternate==null;}))result.strokeSensitivity.status='有未核筆畫，兩套數理尚不能完整比較。';
    else if(compared.some(function(d){return d.changed;}))result.strokeSensitivity.status='本次採用值與另一套字表有差異，請對照實際變動的格位。';
    else result.strokeSensitivity.status='套用本次數字規則及覆核後，兩套採用的筆畫相同。';
    result.strokeSensitivity.policy='主要口徑定判讀，另一口徑只檢查結果依賴哪些字與規則；差異大不自動較差，也不是第二次獨立命運驗證。現代實際書寫與康熙數理總數分開。';
    result.popularity=popularity(g.join(''));
    result.evidenceCoverage={phonetic:result.phonetic.resolution,zodiac:{year:result.zodiac.status,characters:facts.map(function(f){return {char:f.char,rootCoverage:f.rootCoverage};}),note:'已查生肖規則不等於完成每字全部拆解；相反字根不按條數相抵。'},bazi:{chart:result.bazi.status,nameElement:'僅明列字根取象，非唯一字五行或實際補運'},stroke:five.status};
    result.coverage={fiveGrids:five.status,sanCai:five.status,yinYang:five.status,zodiac:result.zodiac.status,bazi:result.bazi.status,phonetic:result.phonetic.status,nameGua:result.nameGua.status};
    return result;
  }
  function splitReference(value,surname,source,label){
    var s,g;
    if(value&&typeof value==='object'){s=String(value.surname||surname||'').trim();g=String(value.given||'').trim();}
    else {
      var full=String(value||'').replace(/\s+/g,'');s=String(surname||'').trim();
      if(!full.startsWith(s))throw new Error('比較基準「'+full+'」與姓氏欄不同；請明列基準姓／名，不能猜單姓或複姓。');
      g=full.slice(s.length);
    }
    if(chars(s).length<1||chars(s).length>2||chars(g).length<1||chars(g).length>3||!chars(s+g).every(function(ch){return /\p{Script=Han}/u.test(ch);}))throw new Error('比較基準請填完整漢字姓名；姓1–2字、名1–3字。');
    return {name:s+g,surname:s,given:g,source:source,label:label||'比較基準'};
  }
  function resolveBaseline(input){
    input=input||{};var q=String(input.question||''),mentions=[],warnings=[];
    // Explicit labels only. An unrelated person or an unlabelled string is never a baseline.
    var re=/(現名|原名|舊名|本名|曾用名|現用姓名|現在(?:的)?(?:姓名|名字)|目前(?:的)?(?:姓名|名字)|原本(?:的)?(?:姓名|名字))\s*(?:[:：=]|是|為|叫)?\s*([「『“"]?)([\p{Script=Han}]{2,})(?=$|[」』”"\s，,。；;！？?])/gu,m;
    while((m=re.exec(q))){
      var token=m[3],original=token;
      if(!m[2]){
        token=token.split(/比較|相比|還是|哪個|哪一個|那個|是否|值不值得|(?:和|與|跟)(?:新名|候選|新取的名字)|改(?:成|為|叫)/)[0];
        var surname=String(input.surname||'').trim();
        (Array.isArray(input.candidates)?input.candidates:[input.given]).forEach(function(g){
          if(!g)return;
          ['和','與','跟','比'].forEach(function(op){
            var split=token.indexOf(op+surname+String(g).trim(),surname.length+1);
            if(split>0)token=token.slice(0,split);
          });
        });
        if(/(?:比|比起|勝過|優於)\s*$/.test(q.slice(0,m.index)))token=token.replace(/(?:更)?(?:好|適合|合適)(?:嗎|呢)?$/,'');
        // In 「跟原名相比」 and 「原名適合嗎」 there is no named
        // reference. Keep any explicit field, and never compute a predicate.
        var explicitLabel=/[:：=是為叫]\s*$/.test(m[0].slice(0,-original.length));
        if(!token||(!explicitLabel&&!token.startsWith(surname)))continue;
      }
      var mention=splitReference(token,input.surname,'question_explicit_label',m[1]);
      if(token!==original)mention.boundary={source:original,name:token,policy:'按明示比較述語分開姓名與問句；引號內姓名不刪字。'};
      mentions.push(mention);
    }
    var explicit=input.baseline||input.baselineName||input.currentName||input.originalName;
    var selected=explicit?splitReference(explicit,input.baselineSurname||input.surname,'baseline_field',input.baselineLabel||(input.originalName?'原名':'現名／原名比較基準')):null;
    var unique=Array.from(new Set(mentions.map(function(x){return x.name;})));
    if(selected){
      if(unique.length===1&&unique[0]!==selected.name)throw new Error('比較基準欄「'+selected.name+'」與問題中的「'+unique[0]+'」不一致，請先統一。');
      if(unique.length>1&&!unique.includes(selected.name))throw new Error('問題提到多個原名／現名，且均與基準欄不同，請明列這次要比較的基準。');
      if(unique.length>1)warnings.push('問題另提其他歷史姓名；本次以明示基準欄「'+selected.name+'」為比較對象，其他姓名不冒充已計算的對照組。');
    } else if(unique.length===1)selected=mentions[0];
    var requested=!!explicit||mentions.length>0||/(?:比.{0,16}(?:現在|目前|現名|原名|舊名)|(?:現在|目前|現有|原來)(?:的)?(?:姓名|名字)|原名|舊名|現名)/.test(q);
    return {status:selected?'resolved':unique.length>1?'ambiguous':requested?'missing':'not_requested',requested:requested,selected:selected,mentions:mentions,warnings:warnings,reason:selected?null:unique.length>1?'問題明列多個不同基準，請在現名／原名欄選定本次比較對象。':requested?'原問句要和原名／現名比較，但沒有可核的完整基準姓名。':'本次只比較明列候選，未要求既有姓名對照。'};
  }
  function directionFacts(sc){
    return sc.relations.map(function(r){var a=r.elements[0],b=r.elements[1];return Object.assign({},r,{statement:a===b?a+'與'+b+'比和':GENERATES[a]===b?a+'生'+b:GENERATES[b]===a?b+'生'+a:CONTROLS[a]===b?a+'剋'+b:b+'剋'+a});});
  }
  function pairFacts(base,candidate){
    var a=base.fiveGrids,b=candidate.fiveGrids,gridReady=a.status==='complete'&&b.status==='complete';
    var letters=[],aa=base.characters,bb=candidate.characters;
    for(var i=0;i<Math.max(aa.length,bb.length);i++){if(!aa[i]||!bb[i]||aa[i].char!==bb[i].char)letters.push({position:i+1,baseline:aa[i]||null,candidate:bb[i]||null});}
    var writingReady=base.phonetic.writingCoverage==='完整'&&candidate.phonetic.writingCoverage==='完整';
    return {baseline:base.name,candidate:candidate.name,sameName:base.name===candidate.name,changedCharacters:letters,
      fiveGrids:{status:gridReady?'complete':'incomplete',changes:gridReady?a.grids.map(function(g,i){var to=b.grids[i];return {role:g.role,unchanged:g.num===to.num,baseline:{num:g.num,element:g.element,level:g.level,theme:g.theme},candidate:{num:to.num,element:to.element,level:to.level,theme:to.theme},difference:to.num-g.num};}):[],scope:'只列真實差異；共同姓氏與未變格數不當候選新增優勢。差值是格數差，不是運勢改善分數。'},
      sanCai:{status:gridReady?'complete':'incomplete',baseline:gridReady?{configuration:a.sanCai.configuration,profile:a.sanCai.profile,level:a.sanCai.level,source:a.sanCai.source,versions:a.sanCai.versions,relations:directionFacts(a.sanCai)}:null,candidate:gridReady?{configuration:b.sanCai.configuration,profile:b.sanCai.profile,level:b.sanCai.level,source:b.sanCai.source,versions:b.sanCai.versions,relations:directionFacts(b.sanCai)}:null},
      phonetic:{baseline:base.phonetic,candidate:candidate.phonetic,writingDifference:writingReady?candidate.phonetic.writingStrokes-base.phonetic.writingStrokes:null,scope:'使用現代字形核實書寫成本；未確認讀法不能定為本人聲調或實際諧音。'},
      zodiac:{baseline:base.zodiac,candidate:candidate.zodiac,scope:'共用生肖年；只比較實際改字的命中字根。相反字根不能按條數補回或抵銷。'},
      bazi:{sharedChart:base.bazi.status==='complete'&&candidate.bazi.status==='complete',baselineAlignment:base.bazi.characterAlignment,candidateAlignment:candidate.bazi.characterAlignment,scope:'同一生辰只有一個原局，不因名字不同重算強弱。調候候選與已存在的天干條件一起看；沒有最終取用就保留該層，其他層仍可比較。'},
      nameGua:{baseline:base.nameGua,candidate:candidate.nameGua,scope:'本卦、動爻與之卦按固定姓名起例解釋；之卦某句不能單獨否決名字，不視為改名後事件預測。'},
      strokeSensitivity:{baseline:base.strokeSensitivity,candidate:candidate.strokeSensitivity,scope:'比較依賴的筆畫口徑，不把口徑差異當好壞或獨立加權。'}};
  }
  function questionModel(question,reference,candidates){
    var baseline=reference.selected,comparisonRequested=reference.requested||candidates.length>1||/比較|比.{0,18}(?:好|適合|合適)|哪[個一]|何者|改名|換名/.test(question);
    var assumptions=[];
    if(/那個|那个/.test(question)&&comparisonRequested)assumptions.push({type:'contextual_choice_reading',source:'那個',interpretation:'比較語境暫按「哪個候選」理解；原問句保持不變',status:'explicitly_marked'});
    return {schema:'jy.question_model/1',status:reference.status==='ambiguous'?'name_baseline_ambiguous':'name_context_bound',sourceQuestion:question,
      queryIntent:{shape:comparisonRequested?'comparison':'single_name',operatorFocus:comparisonRequested?'compare_names':'analyze_name',domains:['name_usage'],explicitTime:[],note:'「現名／現在名字」指比較基準，不當成流年時限；姓名不解析為未知人物心意。'},
      events:[{id:'NAME_QUERY',source:question,type:comparisonRequested?'name_comparison':'name_analysis',queryOperator:comparisonRequested?'compare_names':'describe_name_usage',comparison:comparisonRequested?{left:candidates.slice(),right:baseline?baseline.name:null,operator:'prefer_for_stated_use',criterion:'本次用途、字義音形、同口徑各法取捨'}:null,requiredObservables:comparisonRequested?['baseline_facts','each_candidate_facts','pairwise_tradeoffs','selection_conditions']:['name_facts','usage_tradeoffs']}],
      unresolved:{assumptions:assumptions,baselineStatus:reference.status,language:reference.reason?[reference.reason]:[],notes:reference.warnings.slice()},
      validation:{sourceQuestionPreserved:true,baselineBound:!!baseline,candidatesBound:candidates.length>0,provenance:'本頁明列候選與原問句明示姓名／基準欄，不讀記憶；未聲稱通用語義圖已完整驗證。'}};
  }
  function assembleComparison(input,candidateResults,reference,base){
    var candidates=candidateResults.map(function(n){return n.name;}),names=base?[base].concat(candidateResults.filter(function(n){return n.name!==base.name;})):candidateResults.slice();
    names=names.map(function(n){return Object.assign({},n,{comparisonRole:base&&n.name===base.name?candidates.includes(n.name)?'baseline_and_candidate':'baseline':'candidate'});});
    var complete=base&&names.every(function(n){return n.fiveGrids.status==='complete'&&n.nameGua.status==='complete';});
    var question=String(input.question||'請按相同標準比較這些姓名的適合度、優勢、代價與待核條件。');
    var result={schema:'jy.name-comparison/1',version:VERSION,question:question,surname:input.surname,purpose:input.purpose||'personal',
      policy:'原名／現名與每一候選共用本次生辰、筆畫、數字規則及用途；基準姓名完整實算並包含在names。不把不同派吉凶加成總分或事件機率。',
      baseline:base?Object.assign({},reference.selected,{nameIndex:0,status:'computed'}):null,baselineResolution:reference,candidateNames:candidates,names:names,
      comparison:{status:base?(complete?'ready':'partial'):reference.status==='ambiguous'?'ambiguous_baseline':reference.requested?'missing_baseline':'candidates_only',baselineName:base?base.name:null,candidateNames:candidates,
        methodMatrix:names.map(function(n){return {name:n.name,role:n.comparisonRole,calculation:n.coverage,verification:n.evidenceCoverage||null};}),
        pairs:base?candidateResults.map(function(n){return pairFacts(base,n);}):[],scope:'ready只表示筆畫主算與姓名卦可比，讀音、字義用意、拆字與取用的覆核狀態另外保留；不等於所有流派認定更好。'},
      criteria:['本人用意與字義','實際稱呼、讀音歧義','字形辨識與現代書寫成本','同一筆畫體系五格、三才與人工覆核','生肖形義與八字各自條件','固定姓名卦與同源資料限制','使用情境、家族慣例及更換成本'],
      decisionPolicy:{defaultPriority:'使用者明示用途與不可接受的條件優先；未提供時按字義音形與實際使用先行，再合讀傳統象義，明說此為實務預設。',requiredAnswers:['每個候選相對基準在哪些面向較好、較差或尚未確認','候選內部首選與足以取代基準是兩個不同結論','是否值得改名、保留哪個字或要再找新候選','最強反證與會改判的可核條件'],prohibited:['吉數多即全面較好','口徑差異大即較差','生肖吉根抵銷凶根','之卦一句定終身','同源五格三才姓名卦重複投票','未提供本人偏好卻宣稱絕對排名']}};
    result.questionModel=questionModel(question,reference,candidates);return result;
  }
  function compare(input,options){
    input=input||{};options=options||{};
    if(!Array.isArray(input.candidates)||!input.candidates.length||input.candidates.length>5)throw new Error('請提供1–5個候選名字；比較基準另外保留，不佔候選名額。');
    var seen=new Set(),reference=resolveBaseline(input);
    var results=input.candidates.map(function(given){given=String(given).trim();if(seen.has(given))throw new Error('候選名字重複，請保留不同的名字。');seen.add(given);return analyze(Object.assign({},input,{given:given}),options);});
    var base=reference.selected?(results.find(function(n){return n.name===reference.selected.name;})||analyze(Object.assign({},input,{surname:reference.selected.surname,given:reference.selected.given}),options)):null;
    return assembleComparison(input,results,reference,base);
  }
  function evaluate(input,options){
    input=input||{};
    if(Array.isArray(input.candidates)&&input.candidates.length)return compare(input,options);
    var ref=resolveBaseline(input);
    if(ref.requested)return compare(Object.assign({},input,{candidates:[input.given]}),options);
    return analyze(input,options);
  }
  // Rehydrate older exported facts without asking the reader to calculate a missing baseline.
  function completePayload(payload){
    if(!payload||!['jy.name/1','jy.name-comparison/1'].includes(payload.schema))throw new Error('請先完成本次姓名分析。');
    if(payload.version===VERSION&&payload.comparison){
      if(payload.baseline&&!payload.names.some(function(n){return n.name===payload.baseline.name;}))throw new Error('比較基準的完整計算遺失，請重新分析，不可匯出殘缺比較。');
      return payload;
    }
    var names=payload.names||[payload],first=names[0],policy=first.inputPolicy||{},overrides={};
    names.forEach(function(n){if(n.inputPolicy.strokeBasis!==policy.strokeBasis||n.inputPolicy.numericPolicy!==policy.numericPolicy||n.inputPolicy.sancaiProfile!==policy.sancaiProfile||JSON.stringify(n.birth)!==JSON.stringify(first.birth))throw new Error('姓名對照口徑或生辰不同，請重新以同一設定計算。');n.characters.forEach(function(f){var o=overrides[f.char]||{};if(f.strokeSource.indexOf('使用者覆核')===0){if(o.stroke!=null&&o.stroke!==f.stroke)throw new Error('同字覆核筆畫矛盾，請先核對。');o.stroke=f.stroke;}if(f.reading)o.reading=f.reading;if(f.meaningSource==='使用者明示')o.meaning=f.meaning;overrides[f.char]=o;});});
    var input={surname:first.surname,given:first.given,candidates:names.map(function(n){return n.given;}),question:payload.question,purpose:payload.purpose||first.purpose,strokeBasis:policy.strokeBasis,numericPolicy:policy.numericPolicy,sancaiProfile:policy.sancaiProfile,birthDate:first.birth&&first.birth.civilDate,birthTime:first.bazi&&first.bazi.civilTime,timezoneOffset:first.bazi&&first.bazi.timezoneOffset,overrides:overrides};
    var reference=resolveBaseline(input);if(payload.schema==='jy.name/1'&&!reference.requested)return payload;
    var chart=first.bazi&&first.bazi.status==='complete'?Object.assign({},first.bazi,{fav:first.bazi.favored,unfav:first.bazi.unfavored}):null;
    var base=reference.selected?(names.find(function(n){return n.name===reference.selected.name;})||analyze(Object.assign({},input,{surname:reference.selected.surname,given:reference.selected.given}),{bazi:chart})):null;
    return assembleComparison(input,names,reference,base);
  }
  var api={version:VERSION,lookup:lookup,analyze:analyze,compare:compare,evaluate:evaluate,resolveBaseline:resolveBaseline,completePayload:completePayload,dateFacts:dateFacts,cycle:cycle,element:element,relation:relation};
  root.JYNameEngine=Object.freeze(api);if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
