'use strict';
const {assert,c,chart,P,W}=require('./chart-fixture140.cjs');
const questions=require('./fixtures/readings138.cjs');
// Handwritten readings of the deterministic draws. The extra sentence in each
// row contradicts a recorded fact, independently of the interpretation.
const samples={
 bazi:[0,'長期做管理有合適的地方，尤其適合把複雜工作整理成大家守得住的規則。月柱是庚申，正官透出又有根，說的是責任與制度在工作裡有分量。\n日主為乙，坐下又見七殺，容易把趕進度的壓力往自己身上扛。若管理只剩替大家救火，反而難發揮你說的規劃長處。','日主為甲。'],
 ziwei:[0,'外地有開創的空間，但要說住得比現在安穩，我會保留。遷移宮的廉貞和七殺同坐，走出去比較能打開新局。\n定居還得看住得安不安。田宅宮主星為巨門，落陷時住處細節容易反覆溝通。這是搬出去有發展，安頓下來仍要磨合的差別。','命宮主星為紫微。'],
 astro:[1,'寫作可以長期經營，尤其偏向把難懂的事寫得有條理。職涯看第10宮，天秤座由金星掌管，重視讀者怎麼接住你的話。\n金星在處女座第8宮，細細核實、整理深層議題，比單求產量更能發揮。這能看出寫作路線，收入能否穩定還要另看。','本命太陽落在第一宮。'],
 vedic:[0,'進修可以把握目前到2028年3月中這段，適合分階段累積考證所需的能力。太陽守在自己掌管的第9宮，進一步求學有底子。\n水星主運把學習連到職涯，2025年7月到2028年3月的土星副運又把重點放在持續累積。這能圈出準備期，還挑不出哪天考就會過。','本命太陽落在第一宮。'],
 liuyao:[0,'月底前有收款的機會，但還不能把這筆尾款當作穩會入帳。代表款項的妻財寅木就在你這邊，得日辰相生，也沒有落空。\n關鍵在對方這一端。四爻發動卻逢旬空，表示接應還沒坐實。錢有著落的象，比月底前實際到手的象更清楚。','唯一動爻是第二爻。'],
 liuren:[1,'下月有一段接單轉旺的機會，還看不出足以突破三十筆。初傳為未，開頭力道平，中傳見妻財得勢，商機在中段比較明顯。\n末傳為巳，轉到文書往來，力道也退了。中途有買氣，收尾卻沒接著走強，所以三十筆這道門檻要保留。','初傳為亥。'],
 yijing:[0,'這一卦偏向慢慢推進，還分不出新職位和留在原公司哪一邊更好。困卦九四說「來徐徐」，末了仍有「有終」，可見慢有慢的出路。\n初六困在株木，提醒的是困住後連出口都看不清。兩爻說的是處境深淺，不能直接把一爻配新職、一爻配原公司。','只有一個動爻是第五爻。'],
 meihua:[0,'下週偏適合搬家，只是前半段較費力。火體克乾金，表示開始時得靠你主動把事情一項項理順。\n互卦的巽木生火，中途有接應的象。變卦轉成離火，兩邊同氣，搬完比動手時容易安定。這能看出先難後順，還選不出特定一天。','動爻是第六爻。'],
 tarot:[0,'如果兩邊都看能不能站穩，我會偏向先留在原公司。第5張是皇帝正位，這條路的長處是有清楚的權責可以依循。\n轉職那邊的皇后逆位，能讓繁雜的事逐漸明朗，卻也帶著遲疑。它支持看清新機會，對能否穩定下來，力道就比皇帝弱。','第三張是皇帝。'],
 lenormand:[0,'明天比較有機會等到配送進度，能不能收到包裹還要保留。騎士帶來消息，後面接幸運草，像是很快就有一次小進展。\n但最後落在船，重點仍在路上移動。前面兩張的快，還不足以把運送中讀成已送達。','第二張是棺材。'],
 ootk:[1,'這次面試偏向錄取不易。第一輪權杖國王走到寶劍四再到權杖騎士，較像中間停一下，又有推進，並非全無機會。\n第二輪戀人接金幣二，選擇仍在權衡。第三輪皇帝和權杖十帶出承擔壓力，第四輪雖從太陽起步，配對卻削弱了這個優勢。\n我更看重第五輪，代表你的權杖國王直接走到寶劍五，競爭結果偏不利。前面的進展還撐不起正式錄取。','第二輪計數有99步。'],
 oracle:[1,'上榜有希望，還不到穩上的程度。你抽到的是第2籤，「於今此景正當時」說的是時機合適。\n再看功名附記，成事還有條件，花也還沒開。這就把好時機和榜上有名分開了，附記提到的秋也不能直接當成放榜日。','你抽到的是第9籤。'],
 name:[0,'若照目前標的讀音，陳沐洪的聲調起伏比較分明。陳弘林三字連著二聲，陳沐洪中間的沐轉四聲，比較容易聽出分界。\n陳弘林的人格為21，陳沐洪則是24。這兩個數說的是名字的象徵，不能替你判定誰更少被念錯。字音還待本人確認，實際誤讀率也無從比較。','陳弘林的人格為19。'],
 compat:[0,'長期同居有相互靠近的底子，最需要磨合的是誰來決定生活步調。他把她當成要負責、要珍惜的人，也想管著她；她很在意他怎麼看自己，會先收斂。\n最容易卡住的是他的工作：一忙起來就正面沖到她，兩個人又都不先說。若兩人都能參與決定，這份靠近才比較容易住得長久。','甲方對乙方是土剋木。'],
 personality:[2,'在團隊裡，你可以先試著做整合意見的人。你會看人、會配合，較容易從彼此需要什麼找到方向，代價是太顧別人，常常委屈自己。\n你又習慣先想清楚才說，臨場搶著說未必最順。下次開會可以先整理大家的分歧，再提出一個共同選項，看看這種做法是否讓你更能發揮。','五軸人格代碼是XXXXX。']
};
assert.deepEqual(Object.keys(samples).sort(),Object.keys(questions).sort());
for(const [m,[i,good,bad]] of Object.entries(samples)){
 const q=questions[m][i][0],t=P.build(m,chart(m,q,i),q);
 const review=a=>W.checkChartText(t,a),all=a=>{const r=review(a);return [...r.issues,...r.writing,...r.guidance]};
 assert.deepEqual(all(good),[],m+' '+JSON.stringify(all(good)));
 assert.ok(review(good+'\n'+bad).issues.length,m+' wrong fact');
 assert.equal(review('假設'+bad).issues.length,0,m+' hypothetical');
 for(const [answer,code] of [
  ['保持樂觀，耐心等待，事情自然就會有答案。','CHECK_EVIDENCE'],
  [good+'\n我記得你上次有提過這件事。','RECALL_OUTSIDE_CASE'],
  [good+'\n成功機率是97%。','CHECK_CONFIDENCE'],
  [good+'\n本站自家選品，戴了茶晶就能改運。','CHECK_SHOP_PROMISE'],
  [good+'\n本站自家選品，推薦白水晶和天鐵作提醒。','CHECK_SHOP_SCOPE']
 ]){
  const problems=all(answer);
  assert.ok(problems.some(x=>x.code===code),m+' '+code);
  const repair=c.JYSinglePaste.repairText(t,problems);
  assert.ok(repair?.includes(q)&&repair.includes('【補讀核對】')&&repair.includes('【資料結束】'),m+' repair');
  assert.ok([...repair].length<=12000&&Buffer.byteLength(repair)<=28000);
  assert.equal(repair.split('【資料結束】').pop(),t.split('【資料結束】').pop());
  assert.equal(P.get(t).body,t);
 }
 console.log(m,'passed');
}
// Generate new compound cases by crossing different deadlines with outcomes.
// They exercise the real prompt and checker, without assuming every method
// has the resolution to answer a question about an individual day.
const outcomes=[
 ['簽證會核准嗎','核准'],['她會回覆嗎','回應'],['尾款會入帳嗎','款項'],
 ['能收到錄取通知嗎','錄取'],['營收能讓我回本嗎','成本'],['包裹能送達嗎','收到'],
 ['訂單能突破五十筆嗎','門檻']
];
let total=0;
for(const [m,[i]] of Object.entries(samples)){
 for(const [j,deadline] of ['今晚','月底前','兩週內'].entries()){
  const [ask,label]=outcomes[(total+j)%outcomes.length];
  const q=deadline+ask+'？',t=P.build(m,chart(m,q,i),q);
  const test=a=>W.checkChartText(t,a).guidance;
  const missed=test('有進展，後續值得期待。');
  assert.ok(missed.some(g=>g.code==='CHECK_WINDOW'),q);
  assert.ok(missed.some(g=>g.code==='CHECK_RESULT'&&g.message.includes(label)),q);
  const limited=test(deadline+ask.replace('會','能否').replace('嗎','')+'，本盤無法判定。');
  assert.ok(!limited.some(g=>['CHECK_WINDOW','CHECK_RESULT'].includes(g.code)),q);
  total++;
 }
}
console.log(total,'compound questions passed');
// Same nine cards, change only the question. The third line must actually
// cross the requested topic, even when it is not on the first row.
const ids=[9,1,27,35,18,3,34,24,11];
for(const [q,topic] of [['這週能收到尾款嗎？',34],['明天會收到通知嗎？',27],['工作能穩定嗎？',35],['還能復合嗎？',24]]){
 const draw={spreadType:'nine',expectedCount:9,cards:ids.map(id=>({id,name:'牌'+id}))};
 const visit=P.get(P.build('lenormand',draw,q)).projection.consultation[0];
 const routes=visit.points.slice(0,3).map(p=>p.label.match(/\d+/g).map(Number));
 assert.equal(routes.slice(0,2).filter(r=>r[1]===5&&[2,4].includes(r[0])).length,2);
 assert.ok(routes[2].some(pos=>ids[pos-1]===topic),q);
}
console.log('4 topic paths passed');
