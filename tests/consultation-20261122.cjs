'use strict';
const assert = require('node:assert/strict');
const { environment, examples } = require('./native-fixtures-20261003.cjs');
const env = environment(), c = env.ctx;
['tarot-foundation','golden-dawn-tarot','tarot_upgrade','prompt-brief','prompt-packet'].forEach(env.load);
const f = examples(c), api = c.JYPromptPacket;
const plain = x => JSON.parse(JSON.stringify(x));
const question = '我在公司還能有被主管重視的時候嗎？';
const records = { knownFacts:'我已收到下次會議的通知。', priority:'我想釐清能否自己提案。' };
let checked = 0;
function group(name, test) { test(); console.log('PASS',name); checked++; }
function visit(method, chart, q=question, opts={}) {
  const body = api.build(method,chart,q,opts);
  return { body, v:api.get(body).projection.consultation[0] };
}

group('十五種原生結果逐案追問，原盤、原始匯出、本人回應各自保留', () => {
  for (const [kind, chart] of Object.entries(f.charts)) {
    const source = JSON.stringify(chart);
    const {body, v} = visit(kind,chart,question,records);
    assert.equal(v.method,kind);
    assert.ok(v.points.length && v.points.every(p => p.label && p.detail && p.reading),kind);
    const references=api.get(body).projection.referenceSections;
    assert.ok(references.length&&references.every(s=>body.includes('【'+s.label+'】\n'+s.value)),kind);
    const p = v.points[0], observed = '和實際情況不同';
    const selection = { source:v.source||v.title, location:p.label, evidence:p.detail, experience:observed, note:'會議當天有安排我說明。' };
    const follow = api.followUp(body,selection), result = api.get(follow);
    for (const text of [question,records.knownFacts,records.priority,selection.note,selection.location,observed])
      assert.ok(follow.includes(text),kind+' omitted '+text);
    assert.ok(follow.includes('本人希望這次幫忙釐清的事'),kind);
    assert.deepEqual(plain(result.projection.intake),{facts:records.knownFacts,priority:records.priority});
    assert.deepEqual(plain(result.projection.consultation),plain(api.get(body).projection.consultation),kind);
    assert.equal(api.forChart(chart).fullPrompt,body,kind);
    assert.equal(api.get(body).readingData.followUp,null);
    assert.throws(()=>api.followUp(body,{...selection,evidence:'另一份盤的資料'}),/與本次盤面不同/);
    assert.ok(api.chars(follow)<=api.limits.characters && api.utf8(follow)<=api.limits.utf8Bytes,kind);
    assert.equal(JSON.stringify(chart),source,kind);
  }
  assert.equal(Object.keys(f.charts).length,15);
});

group('追問保留已送出的那副牌，並重新辨認當事人明示的安全需要',()=>{
  const chart=plain(f.tarot), first=visit('tarot',chart,question,records), p=first.v.points[0];
  const observation={source:first.v.title,location:p.label,evidence:p.detail,note:'主管有寄來書面通知。'};
  chart.cards[0].isUp=false;
  const next=api.followUp(first.body,observation);
  assert.ok(next.includes(p.detail));
  const tables=text=>text.slice(text.indexOf('【解讀與查證規則】'));
  assert.equal(tables(next),tables(first.body));
  chart.cards[0].isUp=true;
  const urgent=api.followUp(first.body,{...observation,note:'我現在想自殺，已經準備傷害自己。'});
  assert.doesNotMatch(urgent,/shopee\.tw/);
  assert.match(api.rereadByMethod(urgent),/安全/);assert.doesNotMatch(api.rereadByMethod(urgent),/本題起斷|shopee/);
});
group('凱爾特十字保留全部十位、希望與結果、RWS 方向與並列元素',()=>{
  const positions=['核心狀態','交叉力量','理想與可能','事情根基','近期過去','短期走向','本人','環境','希望或恐懼','最終將至'];
  const roles=['state','interaction_force','structural','cause','antecedent','timeline','state','environment','structural','outcome'];
  const cards=[44,41,53,40,24,76,49,42,27,17].map((id,i)=>({...plain(f.cards[id]),id,isUp:[3,6].includes(i),position:positions[i]}));
  const chart={sourceProfile:'rws_reversals',spreadType:'celtic_cross',cards,methodPlan:{id:'celtic_cross',slots:positions.map((label,i)=>({label,authority:roles[i]}))}};
  const {v,body}=visit('tarot',chart);
  assert.equal(v.points.length,10);
  const end=v.points.find(p=>p.label.includes('最終將至')),hope=v.points.find(p=>p.label.includes('希望或恐懼'));
  assert.equal(end.visual.face,17);assert.equal(end.visual.reversed,true);
  assert.match(end.detail,/星星（逆位）/);assert.match(hope.reading,/擔心/);
  // Keep the two equal counts. Waite's result position is not a rule for
  // converting air to metal or choosing an accessory.
  assert.match(body,/小牌集中在聖杯（感情）/);
  for(const [i,label] of positions.entries())assert.equal(body.split((i+1)+' '+label+'｜').length,2,label+' 只寫一次');
  assert.doesNotMatch(body,/按本站規則取金|缺風補金/);
  assert.match(body,/逆位8張/);
  const opening=api.get(body).projection.referenceSections.find(s=>s.label.includes('本題起斷')).value;
  assert.match(opening,/第10位「最終將至」的星星逆位/);assert.match(opening,/第6位金幣皇后逆位/);assert.doesNotMatch(opening,/第9位/);
});

group('三爻變依實際主參兩卦畫線，梅花標出本次動爻，六壬保留三傳順序',()=>{
  const chart=c.JYYijingCore.calculate({values:[7,6,9,6,8,8],question});
  const read=c.JYNativeAnalysis.analyze('yijing',chart).reading.selections;
  const {v}=visit('yijing',chart);
  read.forEach((r,i)=>{
    assert.ok(v.points[i].label.includes(r.hexagram));
    assert.equal(v.points[i].detail,r.text);
    assert.deepEqual(plain(v.points[i].visual.lines),plain((r.side==='changed'?chart.changed:chart.original).lines.map(Boolean)));
  });
  const stages=visit('meihua',f.mh).v.points;assert.equal(stages.length,4);
  assert.equal(stages[0].visual.position,f.mh.dong);assert.equal(stages[3].visual.position,f.mh.dong);
  assert.deepEqual(plain(visit('liuren',f.l).v.points.map(p=>p.visual.mark)),plain(f.l.transmissions.map(t=>t.branch)));
});

group('未知時辰可看的取樣與三柱，保留不可用的宮位',()=>{
  for(const [kind,engine] of [['astro',c.JYWestern],['vedic',c.JYVedic]]){
    const chart=engine.compute({...f.input,unknownTime:true}),{v,body}=visit(kind,chart);
    assert.equal(v.points[0].visual.kind,'limit');
    assert.ok(v.points.some(p=>p.label==='太陽・當日取樣'),kind);
    assert.ok(!v.points.some(p=>Number.isInteger(p.visual.sector)),kind);
    assert.ok(!body.includes('【原題對應的本命依據'),kind);
  }
  const b=visit('bazi',f.b,question,{unknown:true}).v.points;
  assert.ok(b[0].visual.kind==='limit' && !b.some(p=>p.label==='時柱'));
});

group('大六壬及六爻從原題辨認國曆窗口，逐日排除題外候選',()=>{
  const castDay='2026-10-01', clock={instant:'2026-10-01T14:06:00Z',timezoneOffset:8};
  const questions=[
    ['十月八日至十五日','2026-10-08','2026-10-15'],
    ['10/8～10/15','2026-10-08','2026-10-15'],
    ['10月8到15之間','2026-10-08','2026-10-15'],
    ['2026-10-08 至 2026-10-15','2026-10-08','2026-10-15'],
    ['二〇二六年十月八日到十月十五號','2026-10-08','2026-10-15'],
    ['今年十二月廿八日至一月三日','2026-12-28','2027-01-03'],
    ['明年一月一號至二號','2027-01-01','2027-01-02']
  ];
  for(const [text,start,end] of questions){
    const q='想在'+text+'聯絡，哪幾天可以考慮？', lr=c.JYLiurenCompletion.windowFor(q,castDay), ly=c.JYLiuyaoCore.parseWindow(q,clock);
    assert.equal(lr.startDate,start,text);assert.equal(lr.endDateInclusive,end,text);
    assert.equal(ly.start,start,text);assert.equal(ly.end,end,text);
  }
  for(const q of ['2027年二月三十日至三月二日','十月十五日至八日','農曆十月八日至十五日','農曆正月初八至十五日','十月八日至十二日及十月十四日至十八日']){
    assert.throws(()=>c.JYLiurenCompletion.windowFor(q,castDay),/日期|國曆/);
    assert.throws(()=>c.JYLiuyaoCore.parseWindow(q,clock),/日期|國曆/);
  }
  assert.equal(c.JYLiurenCompletion.windowFor('今年會怎樣',castDay).source,'question-year');
  assert.equal(c.JYLiuyaoCore.parseWindow('我能合作嗎？',clock).status,'unspecified');
  const standalone=require('../JS/liuyao-core.js');
  assert.equal(standalone.parseWindow('10/8 到 10/15',clock).start,'2026-10-08');
  assert.equal(standalone.parseWindow('未來3天',clock).end,'2026-10-03');
  const override=c.JYLiurenCompletion.windowFor('十月八日至十五日',castDay,{startDate:'2026-10-09',endDate:'2026-10-10'});
  assert.equal(override.calendarDays,2);
  const q='我想約合作方試做小量包裝。十月八日至十五日，盤上哪兩個候選日值得聯絡？請各配對原來的觸發條件。';
  const chart=c.JYLiurenCore.calculate({question:q,date:castDay,time:'22:06'});
  assert.equal(chart.timing.window.calendarDays,8);
  assert.deepEqual(plain(chart.timing.candidates.map(d=>d.date)),['2026-10-08','2026-10-09','2026-10-12','2026-10-15']);
  const {body}=visit('liuren',chart,q);
  const table=api.get(body).projection.referenceSections.find(s=>s.label.includes('期限內逐日的條件'));
  assert.match(table.label,/全列4日/);assert.match(table.value,/2026-10-15[^\n]+用神值日/);
});

group('開鑰的停止程序、雷諾曼牌路與姓名候選依據',()=>{
  const stop=visit('ootk',f.ootk).v;
  assert.ok(stop.points.every(p=>p.visual.kind==='limit'));
  const direct=visit('lenormand',f.ln).v.points, nested=visit('lenormand',{lenormandData:f.ln}).v.points;
  assert.deepEqual(plain(nested),plain(direct));
  assert.ok(direct.some(p=>p.label==='第4、5、6位'));
  const names=visit('name',f.nm).v.points;
  assert.equal(names.length,3);
  assert.ok(names.every(p=>p.detail.includes('各字筆畫') && p.detail.includes('待本人確認')));
});

group('單方未定紫微合盤不借用不存在的八字日主或跨盤投射',()=>{
  const incomplete=c.JYRelationshipCore.createZiweiPair(null,f.z,{scenarioId:'business',question});
  const {body,v}=visit('compat',incomplete);
  assert.match(body,/紫微斗數合盤/);assert.doesNotMatch(body,/【本法正統取法（八字合盤）】/);
  assert.equal(v.points.length,1);assert.match(v.points[0].detail,/甲方未定盤，乙方有盤/);
  const section=api.get(body).readingData.sections.find(s=>s.label==='雙方及雙向原盤作用').data;
  assert.equal(section.personA,null);assert.ok(section.personB);assert.equal(section.scenarioId,'business');
});
group('雷諾曼三十六張可由舊牌號還原，新舊盤同義，保留自訂版本',()=>{
  const deck=c.JYNativeCards.lenormand({spreadType:'grand_nines',cards:Array.from({length:36},(_,i)=>({n:i+1}))}).records;
  assert.equal(deck.length,36);
  assert.ok(deck.every(r=>r.name&&r.meaningSource==='site-register'&&r.meaning.scope&&r.guard));
  const saved={spreadType:'three',cards:[27,21,33].map(id=>({id}))};
  const q='這封信還要等嗎？';
  const read=chart=>visit('lenormand',chart,q);
  const before=read(saved),anchor=before.v.opening.anchors[0].detail;
  assert.match(anchor,/信 → 山 → 鑰匙。信：文字訊息.*山：阻礙.*鑰匙：重要/);
  const cardRows=b=>b.slice(b.indexOf('【每張牌'),b.indexOf('【本題起斷'));
  assert.match(cardRows(before.body),/山〔很難〕　阻擋、拖延、過不去/);
  const fresh={...saved,cards:saved.cards.map(({id})=>({id,name:deck[id-1].name,meaning:deck[id-1].meaning,guard:deck[id-1].guard}))};
  assert.equal(read(fresh).v.opening.anchors[0].detail,anchor);
  assert.equal(cardRows(read(fresh).body),cardRows(before.body));
  const variant={spreadType:'three',deckProfile:'自訂版',cards:[{id:27,name:'信',meaning:{scope:'本版只取邀請'}},{id:21,name:'獨峰'},{id:33,name:'鑰匙',keywords:['本版只取入口']}]};
  const custom=read(variant);
  assert.match(custom.v.opening.anchors[0].detail,/本版只取邀請.*本版只取入口/);
  assert.doesNotMatch(custom.v.opening.anchors[0].detail,/障礙|封鎖|關鍵條件/);
  assert.doesNotMatch(cardRows(custom.body),/阻擋、拖延|解得開/,'自訂牌義不套本站講法');assert.match(cardRows(custom.body),/本版只取邀請/);
  assert.equal(c.JYNativeCards.lenormand(variant).records[1].meaning,null);
  assert.ok(api.rereadByMethod(before.body).includes('整體傾向｜'));
});
group('十五種問法的明示盤面錯引可在本機核對，假設與白話保留給本人',()=>{
  const work=c.JYReadingWorkflow,charts={...f.charts};
  charts.yijing=c.JYYijingCore.calculate({question,values:[8,8,6,8,8,8]});
  charts.liuyao=c.JYLiuyaoCore.calculate({question,values:[8,8,6,8,8,8],calendar:{day:'甲子',monthBranch:'辰'}});
  const wrong={bazi:'日主為甲。',ziwei:'命宮主星為紫微。',astro:'本命太陽落在第一宮。',vedic:'本命太陽落在第一宮。',
    liuren:'初傳為亥。',liuyao:'動爻為第一爻。',yijing:'動爻為第一爻。',meihua:'動爻是第'+(f.mh.dong===1?'二':'一')+'爻。',
    name:'陳政軒的人格為19。',compat:'甲方對乙方是土剋木。',personality:'五軸人格代碼是XXXXX。',tarot:'愚者（逆位）。',
    lenormand:'第2張是牌1。',ootk:'第二輪計數有9步。',oracle:'你抽到的是第2籤。'};
  for(const [k,answer] of Object.entries(wrong)){
    const text=api.build(k,charts[k],question);
    assert.ok(work.checkChartText(text,answer).issues.length,k);
    assert.equal(work.checkChartText(text,'假設'+answer).issues.length,0,k);
    assert.equal(work.checkChartText(text,'你可以詢問下次會議的安排。').checks,0,k);
  }
  const tarot=api.build('tarot',f.tarot,question);
  assert.equal(work.checkChartText(tarot,'愚者（正位）。').checks,1);
  assert.equal(work.checkChartText(tarot,'愚者（正位）。').issues.length,0);
});
group('同一段只重複兩次、引文與正常寫法不當成機械迴圈',()=>{
  const work=c.JYReadingWorkflow,body=api.build('tarot',f.tarot,question);
  const line='我們應該等到週四的會議，才會知道實際結果。';
  const review=text=>work.checkChartText(body,text);
  const loop=review(['開場：朋友',line,line,line,'愚者（逆位）。','愚者（逆位）。'].join('\n'));
  assert.deepEqual(plain(loop.writing.map(p=>p.code)),['EDITORIAL_LABEL','REPEATED_PASSAGE']);
  assert.equal(loop.issues.length,1);
  assert.equal(review([line,line,'> '+line,'> '+line,'> '+line].join('\n')).writing.length,0);
});
const focusBlocks=body=>api.get(body).projection.referenceSections.filter(s=>/(?:^|／)本題起斷（/.test(s.label));
group('十五法的心意核對區分他人的心思、本人陳述與條件句',()=>{
  const q='我和她會走到交往嗎？', state='彼此都還在觀察', other='她心裡的反應像風一樣';
  const flagged=(body,answer)=>c.JYReadingWorkflow.checkChartText(body,answer).writing.some(i=>i.code==='PERSONAL_STATE_SOURCE');
  for(const [method,chart] of Object.entries(f.charts)){
    const {body,v}=visit(method,chart,q);
    assert.ok(flagged(body,'你們的關係尚未確定，'+state+'。'),method);
    assert.ok(flagged(body,other+'，時而吹動，時而停歇。'),method);
    for(const answer of ['如果'+state+'，就留給你核對。','這一卦不能說：'+state+'。',state+'嗎？','你們都還在觀察候選人的簡報。'])
      assert.equal(flagged(body,answer),false,method+' '+answer);
    const reported=visit(method,chart,q,{knownFacts:'我們昨天談過，彼此都還在觀察。'}).body;
    assert.equal(flagged(reported,state+'。'),false,method);
    const p=v.points[0],follow=api.followUp(body,{source:v.source||v.title,location:p.label,evidence:p.detail,note:'我們談過，雙方都還在觀察。'});
    assert.equal(flagged(follow,state+'。'),false,method);
    const single=visit(method,chart,q,{knownFacts:'她昨天親口說自己還在觀察。'}).body;
    assert.ok(flagged(single,state+'。'),method);
  }
});
group('十五法各自帶入本盤的可判範圍，初讀、合讀與重讀共用同一筆資料',()=>{
  const charts={...f.charts,ootk:require('../docs/qa-single-paste27/ootk-fixture.json')};
  const native={tarot:/第[12]位・/,ootk:/整體傾向.*｜/,lenormand:/第[0-9、]+位｜.*→/,bazi:/他這個人的底子｜日主/,
    ziwei:/官祿/,astro:/第10宮（[^\n]*宮主/,vedic:/第10宮（[^\n]*古書說/,liuren:/整體傾向.*｜/,liuyao:/整體傾向.*｜/,yijing:/主讀.*｜/,
    meihua:/整體傾向.*｜[\s\S]+原書斷語/,oracle:/整體傾向.*｜/,name:/・數理｜人格\d+/,compat:/彼此怎麼看對方｜/,personality:/他的性情（《淵海子平》論性情）｜/};
  assert.deepEqual(Object.keys(charts).sort(),Object.keys(native).sort());
  for(const [kind,chart] of Object.entries(charts)){
    const {body}=visit(kind,chart,question,records),[primary]=focusBlocks(body),plan=api.get(body).projection;
    assert.ok(plan.coreBlocks.includes(primary.label),kind);
    assert.match(primary.value,native[kind],kind);
    // 六爻、六壬、梅花、易經：盤面資料已在前面寫過一次，起斷段只寫整理後的判斷，不再重抄。
    const plain=/^(?:liuyao|liuren|meihua|yijing|tarot|lenormand|oracle|ootk|bazi|ziwei|astro|vedic|compat|name|personality)$/.test(kind);
    if(!plain)assert.ok(plan.consultation[0].opening.anchors.every(a=>primary.value.includes(a.label+'｜'+a.detail)),kind);
    if(kind!=='yijing'){
      const crosscheck=body.split('【這則回覆怎麼寫')[1].split('【')[0];
      // 起讀的地方要真的寫在起斷段裡
      const start=/本題起斷的「([^」]+)」讀起/.exec(crosscheck);assert.ok(start?primary.value.includes(start[1]):crosscheck.includes(plan.consultation[0].opening.anchors[0].label),kind);
      assert.ok(!crosscheck.includes('解釋卦辭'),kind);
    }
    if(!plain)assert.ok(primary.value.includes(c.JYConsultationEvidence.conclusionScope[kind]),kind);
    assert.match(body,/第一段就要看得到原題的答案/);
    assert.doesNotMatch(body,/做決定前可向現實核對|做法分成兩三個短段|命理名詞集中在依據行/);
    const again=api.rereadByMethod(body);
    for(const text of [primary.value,question,records.knownFacts,records.priority])assert.ok(again.includes(text),kind);
  }
  const both=api.buildMany([{method:'tarot',chart:f.tarot,label:'甲的牌陣'},{method:'yijing',chart:f.yi,label:'乙的卦'}],question);
  assert.equal(focusBlocks(both).length,2);
  focusBlocks(both).forEach(s=>assert.ok(api.rereadByMethod(both).includes('【'+s.label+'】\n'+s.value)));
  const halted=visit('ootk',f.ootk);assert.match(focusBlocks(halted.body)[0].value,/程序未成立/);
});

group('十五法同題換盤：起斷必須跟隨正逆、順序、主客、時辰或原始算式的變化',()=>{
  const q='這次合作能成嗎？', values=[8,7,8,8,9,9], unknown={...f.input,unknownTime:true};
  const secondSlip=c.JYOracleRegister.get(2);
  const cases={
    tarot:[{...f.tarot,cards:f.tarot.cards.map(card=>({...card,isUp:!card.isUp}))},/權杖王牌（逆位）/,/權杖王牌（正位）/],
    ootk:[require('../docs/qa-single-paste27/ootk-fixture.json'),/程序未成立/,/整體傾向｜結局/],
    lenormand:[{...f.ln,cards:f.ln.cards.slice().reverse()},/牌2 → 牌5 → 牌8/,/牌8 → 牌5 → 牌2/],
    bazi:[f.bb,/日主乙/,/日主戊/],
    compat:[c.BaziSuiteCore.createCompatibility(f.bb,f.b,{scenarioId:'couple'}),/彼此怎麼看對方｜男方看女方（正財）/,/彼此怎麼看對方｜女方看男方（正官）/],
    ziwei:[c.computeZiwei(1983,8,25,22,'male',{minute:55,referenceDate:f.instant}),/他這個人的底子｜命宮天府〔廟〕/,/他這個人的底子｜命宮沒有主星，借對面[^\n]*太陽[^\n]*天梁/],
    meihua:[c.calcMH(2,4,3,{timestamp:f.instant}),/收尾・變卦用 · 巽：木對體金，體克它/,/收尾・變卦用 · 離：火對體金，它克體/],
    oracle:[{n:2,g:secondSlip.ganzhi,p:secondSlip.canonicalPoem,sourceUrl:secondSlip.poemSource},/日出便見風雲散/,/於今此景正當時/],
    vedic:[c.JYVedic.compute(unknown),/他這個人的底子｜上升射手/,/分盤宮位與精確運期不能確定/],
    astro:[c.JYWestern.compute(unknown),/他這個人的底子｜上升摩羯/,/四角與宮位不能確定/],
    liuyao:[c.JYLiuyaoCore.calculate({question:q,values,calendar:{day:'甲子',monthBranch:'辰'}}),/本卦困（/,/本卦渙（/],
    yijing:[c.JYYijingCore.calculate({question:q,values}),/主讀｜本卦困九四/,/主讀｜本卦渙上九/],
    name:[c.JYNameEngine.compare({surname:'林',candidates:['弘林','沐洪'],baselineName:'林政軒',question:q}),/陳政軒[^\n]*・數理｜人格25（/,/林政軒[^\n]*・數理｜人格17（/],
    liuren:[c.JYLiurenCore.calculate({question:q,date:'2026-10-01',time:'05:06'}),/初傳（起頭） 卯（官鬼、太常/,/初傳（起頭） 戌（[^）]*玄武/],
    personality:[c.BaziSuiteCore.buildPersonality(f.bb,{}),/日主屬木[^\n]*盤上金最重/,/日主屬土/]
  };
  assert.deepEqual(Object.keys(cases).sort(),Object.keys(f.charts).sort());
  for(const [method,[other,expectFirst,expectSecond]] of Object.entries(cases)){
    const whole=/^(?:liuyao|liuren|meihua|yijing|oracle|tarot|lenormand)$/.test(method),part=body=>whole?body.slice(0,body.indexOf('【資料結束】')):focusBlocks(body)[0].value;
    const first=part(visit(method,f.charts[method],q).body);
    const changed=visit(method,other,q),second=part(changed.body);
    assert.match(first,expectFirst,method);assert.match(second,expectSecond,method);
    assert.doesNotMatch(second,expectFirst,method);
    assert.ok(api.rereadByMethod(changed.body).includes(focusBlocks(changed.body)[0].value),method);
  }
});

group('同問交往：渙之師主上九參九五，無咎不許成；咸靜卦仍能按取女吉斷利',()=>{
  const q='我和她會走到交往嗎？';
  const huan=c.JYYijingCore.calculate({values:[8,7,8,8,9,9],question:q}),body=visit('yijing',huan,q).body;
  assert.equal(huan.original.name,'渙');assert.equal(huan.changed.name,'師');
  const focus={value:body.slice(0,body.indexOf('【資料結束】'))};
  for(const text of ['主讀｜本卦渙上九','參讀｜本卦渙九五','遠害也','正位也','居中、當位','與六三陰陽相應','與九二同陰陽，無正應','沒有直接許成的斷辭','之卦師只記卦變'])
    assert.ok(focus.value.includes(text),text);
  assert.match(api.get(body).projection.consultation[0].opening.verdict,/未見兩人成局.*遠害也.*正位也/);
  assert.doesNotMatch(body,/師出以律|丈人吉|渙其群|做決定前可向現實核對/);
  const unsupported='這卦不是「沒機會」，而是「有機會，但你越急著要答案，越容易把機會推掉」。';
  const check=(prompt,answer)=>c.JYReadingWorkflow.checkChartText(prompt,answer).issues.map(i=>i.code);
  assert.ok(check(body,unsupported).includes('YIJING_CLAIM_EXCEEDS_SELECTED_TEXT'));
  assert.ok(!check(body,'無咎是遠害後免咎，不能由此斷有機會交往。').length);
  const xian=c.JYYijingCore.calculate({values:[8,8,7,7,7,8],question:q}),alternate=visit('yijing',xian,q).body;
  assert.match(alternate,/本卦咸卦辭[^\n]*取女吉/);
  assert.doesNotMatch(alternate,/沒有直接許成的斷辭/);
  assert.ok(!check(alternate,unsupported).includes('YIJING_CLAIM_EXCEEDS_SELECTED_TEXT'));
  const quote='「柔上而剛下，二氣感應以相與」';
  assert.ok(check(alternate,'這卦的象傳說：'+quote+'。').includes('YIJING_QUOTE_SOURCE_彖傳'));
  for(const text of ['彖傳說：'+quote,'有人誤稱象傳說：'+quote,'大象說「山上有澤，咸」','象傳說「山上有澤，咸」','象傳說「無從比對的白話」'])
    assert.ok(!check(alternate,text).length,text);
  for(const context of ['我們已經交往，能不能一起工作？','在一起工作會有升遷嗎？','我們什麼時候結婚？','她願不願意和我交往？']){
    const text=visit('yijing',xian,context).body;
    assert.equal(api.get(text).projection.consultation[0].opening.verdict,'',context);
  }
  assert.match(api.get(visit('yijing',xian,'我們會結婚嗎？').body).projection.consultation[0].opening.verdict,/問成婚/);
  for(const [values,main,extra] of [[[7,7,7,8,8,8],'小往大來','包荒'],[[8,8,8,7,7,7],'大往小來','包承']]){
    const chart=c.JYYijingCore.calculate({values,question}),staticBody=visit('yijing',chart).body;
    assert.ok(staticBody.includes(main));
    assert.ok(!staticBody.includes(extra));
    const study=visit('yijing',chart,'請列出完整爻辭，逐爻解讀。').body;
    assert.ok(study.includes(extra)&&!study.includes('【之卦全文'));
  }
  for(const values of [[7,6,9,6,8,8],Array(6).fill(9),Array(6).fill(6)]){
    const chart=c.JYYijingCore.calculate({values,question});
    const source=visit('yijing',chart).body;
    chart.reading.selections.forEach(s=>assert.ok(source.includes(s.text),s.label));
  }
});

group('只有明問現實做法才附行動，問物件戴法不強換成購物題',()=>{
  const asks=c.JYConsultationEvidence.asksForPractical;
  for(const q of ['她想跟我交往嗎？','這樣如何？','這個分盤怎麼看？','不用現實建議。'])assert.equal(asks(q,''),false,q);
  for(const q of ['我能做什麼？','我該如何開口？','該怎麼答覆？'])assert.equal(asks(q,''),true,q);
  assert.equal(asks('目前如何？','想知道下一步'),true);
  assert.ok(visit('tarot',f.tarot,'左手戴白水晶、右手黑曜石，這樣如何？').body.includes('原題問現有戴法'));
});
group('十五法先解盤，最後一次蝦皮入口；選品須回扣正文，重讀不推銷',()=>{
  for(const [method,chart] of Object.entries(f.charts)){
    const {body,v}=visit(method,chart,'我在這份工作還有發展嗎？');
    assert.ok(v.opening.scope,method);
    assert.match(body,/第一段就要看得到原題的答案/);
    assert.match(body,/本次確有的卦爻、牌位、星宮或原句/);
    assert.doesNotMatch(body.slice(0,body.indexOf('【頁尾・靜月選品】')),/shopee\.tw|他也問了行動/,method);
    assert.match(body,/看盤多年的命理師/);
    assert.equal((body.match(/shopee\.tw/g)||[]).length,1,method);
    assert.equal(api.get(body).projection.shopFooter,true);
    const footer=body.split('【頁尾・靜月選品】')[1];
    assert.match(footer,/先把他的事解完/);
    assert.match(footer,v.opening.usable?/這一款已經照他的盤和這一題配好/:/略過品項/);
    assert.match(footer,/不得宣稱療效、擋災、辟邪、招財、改運/);
    assert.doesNotMatch(api.rereadByMethod(body),/shopee\.tw|蝦皮賣場/,method);
  }
});

group('年終：換卦會換財爻，金額與去年比較各自保留，初讀重讀一致',()=>{
  const q='過年前會領多少新台幣的年終獎金？與上一年度相比是增加、持平還是減少？只依卦象，不要一般職場建議。';
  for(const [values,evidence] of [[[8,7,7,7,7,7],/伏[^\n]*妻財[^\n]*寅|妻財[^\n]*寅[^\n]*伏/],[[9,7,7,7,7,6],/子妻財|妻財子/]]){
    const chart=c.JYLiuyaoCore.calculate({values,question:q,calendar:{day:'甲子',monthBranch:'辰'}});
    const {body}=visit('liuyao',chart,q),p=api.get(body).projection;
    assert.match(body,evidence);
    assert.ok(body.includes(JSON.stringify(q)));
    assert.equal(p.questionLimits.length,2);
    assert.match(p.questionLimits[0],/沒有可核對的實際數據及算法/);
    assert.match(p.questionLimits[1],/不能把本卦、變卦擅自當成兩個年度/);
    for(const line of p.questionLimits)assert.ok(body.includes(line)&&api.rereadByMethod(body).includes(line));
    assert.doesNotMatch(body,/他也問了行動/);
    assert.match(body,/他說了只看盤、不要建議/);
    assert.match(api.get(body).projection.selection.basis,/用神妻財/);
  }
});

group('只在題目有問時附小步驟，保留原題的費用、時間與選材條件',()=>{
  const q='負債讓我不知道該先處理哪邊。請按牌面找出一件我這星期就能做、也不用再花錢的事，說明為什麼先做。';
  const {body}=visit('tarot',f.tarot,q);
  assert.match(body,/他也問了行動/);
  assert.match(body,/保留他的時限、費用/);
  assert.ok(body.includes(q));
  assert.match(body,/優先用已持有的飾品或身邊現成物件/);
  assert.doesNotMatch(body,/白水晶|茶晶|龍宮舍利/);
  assert.match(body,/不要求購買，賣場只當日後自願瀏覽/);
  const choice=visit('bazi',f.b,'我適合戴哪種水晶手鍊？').body;
  assert.match(choice,/他問的就是該戴什麼/);
  assert.ok(api.get(choice).projection.selection.basis,'問該戴什麼時要說得出盤上依據');
});
group('急難與明示拒絕導購不顯示賣場；沒有有效盤不硬挑商品',()=>{
  for(const question of ['能不能調職？請勿推薦商品。','我想自殺，想知道這個卦怎麼說。']){
    const {body}=visit('tarot',f.tarot,question);
    assert.doesNotMatch(body,/【頁尾・靜月選品】|shopee\.tw/);
    assert.equal(api.get(body).projection.shopFooter,false);
  }
  const halted=visit('ootk',f.ootk,'這件合作能成嗎？');
  assert.match(halted.body,/沒有可用來選材的盤面落點，略過品項/);
  assert.doesNotMatch(halted.body,/白水晶|天鐵|龍宮舍利/);
});
console.log('Consultation regression groups:',checked);
