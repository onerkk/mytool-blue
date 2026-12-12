// Acceptance sets express compatible methods, not predictions of real-world accuracy.
const systems={
 cycle:'bazi ziwei vedic astro', event:'liuyao liuren lenormand', paths:'tarot lenormand',
 mindset:'tarot yijing oracle', pair:'compat', place:'liuren lenormand', name:'name',
 contact:'liuyao lenormand liuren tarot', pattern:'bazi ziwei personality astro vedic',
 guide:'oracle yijing tarot', specific:null
};
const baseline={
 cycle:['我的職涯長遠適合走管理嗎？','未來十年收入起伏在哪些年？','從學生到現在反覆轉行，適合哪種職涯？','我幾歲比較有成家的機會？'],
 event:['客戶這個月底前會付清尾款嗎？','明年申請研究所能否錄取？','這次租屋申請會過嗎？','今年底前能拿到簽證嗎？','明年銀行會核貸嗎？','離婚協議能順利簽完嗎？','這批貨能在週五前送達嗎？','主管會同意讓我轉組嗎？','我的證照筆試會過嗎？','下個月網店訂單能突破五十筆嗎？'],
 paths:['續租原屋或搬回家住，哪個合適？','留在現職還是自己創業？','我該先找工作還是先讀研究所？','報考警專或讀護理系，哪個好？','搬到台中還是留在高雄？','這週適合主動約他見面嗎？','明天我該提出加薪嗎？','現在適合送出申請嗎？'],
 mindset:['我總是害怕被拒絕，該怎麼開口？','跟父親每次談話都吵架，卡在哪裡？','怎麼走出失戀的自責？','為什麼跟朋友漸漸疏遠？'],
 pair:['我和伴侶適不適合一起生活？','我跟男友的相處模式合不合？','我和合夥人長期合作合得來嗎？'],
 place:['護照不見了，可能在哪裡？','遺失的鑰匙還找得到嗎？','小狗走失了，能找回嗎？'],
 name:['替女兒取名，陳沐晴和陳沐安哪個好？','改名後讀音會不會更順？'],
 contact:['對方心裡想和好嗎？','他還是喜歡我嗎？','前任會主動約我嗎？','店家今天會回我退款訊息嗎？'],
 pattern:['我有哪些天生的優勢？','我在團隊中傾向什麼角色？'],
 guide:['給我一個面對低潮的提醒','我對將來很茫然，先從哪裡開始？'],
};
const holdout={
 cycle:['這一生的工作高峰落在哪個階段？','我的財運長期有什麼變化？'],
 event:['年底前投的履歷會有面試通知嗎？','明年公職考試能上榜嗎？','這筆押金下週能退回來嗎？','房東會答應延長租期嗎？','明年能辦妥工作許可嗎？'],
 paths:['先進修還是直接就業？','這個月適合遞出辭呈嗎？','下週我應該申請調職嗎？','繼續租屋或買房，哪個更適合？'],
 pair:['我和未婚夫適合長久相處嗎？'],
 place:['貓咪走丟了，能尋回嗎？'],
 contact:['她下週會跟我聯繫嗎？'],
 guide:['遇到瓶頸，能給我一句指引嗎？'],
};
module.exports={baseline,holdout,systems};
