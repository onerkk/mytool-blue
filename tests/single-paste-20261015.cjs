'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {environment,examples}=require('./native-fixtures-20261003.cjs');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'docs/qa-single-paste27');fs.mkdirSync(dir,{recursive:true});
const report={release:'20261015paste27',cases:[],failures:[],scope:'Real local exporters and content fidelity; no external AI account or forecast accuracy claim.'};
const env=environment(),c=env.ctx;['tarot-foundation','prompt-brief','prompt-packet'].forEach(env.load);const x=examples(c),P=c.JYPromptPacket;
function test(name,fn){try{const detail=fn();report.cases.push({name,status:'passed',...detail});console.log('PASS '+name);}catch(e){report.failures.push({name,message:e.message,characters:e.characters,blocks:e.blocks});console.error('FAIL '+name+': '+e.message);}fs.writeFileSync(path.join(dir,'validation.json'),JSON.stringify(report,null,2));}
function validate(method,chart,q=x.q,options={}){const before=JSON.stringify(chart),body=P.build(method,chart,q,options),p=P.get(body);assert(p);assert.equal(JSON.stringify(chart),before,'source chart changed');assert.equal(p.deliveryMode,'single-message');assert.equal(p.parts.length,1);assert.equal(p.parts[0],body);assert.equal(p.contentChunks[0],body);assert(P.chars(body)<=12000);assert(P.utf8(body)<=28000);assert(body.includes(JSON.stringify(q)));assert.equal((body.match(/【解讀與查證規則】/g)||[]).length,1);assert(!body.includes('【本段內容開始】'));assert(!body.includes('【完整純文字分析提示詞】'));assert(/【本法正統取法（[^）]+）】/.test(body),'orthodox procedure present');assert(!/本題焦點|本題邊界/.test(body),'no site rule layers');assert(p.readingData.sections.length);assert.equal(p.projection.completeCore,true);
  for(const part of ['這則回覆怎麼寫','第一段就要看得到原題的答案','本題起斷','他寫出來的，和盤上看到的','頁尾・靜月選品']) assert.ok(body.includes(part),method+' '+part);
  assert.doesNotMatch(body.slice(body.indexOf('【這則回覆怎麼寫')),/^(?:稱呼|開場|順序)：/m);
  assert.doesNotMatch(body,/各數一遍|用成數講把握|每一句都用肯定句|講了就有年月/);
  assert.equal(c.JYReadingWorkflow.readVerificationFacts({sourcePrompt:body}).status,'available');assert.equal(P.finish(body),body);assert.equal(P.exportPacket(body).fullPrompt,body);fs.writeFileSync(path.join(dir,'after-'+method+'.txt'),body);return {body,p,characters:P.chars(body),bytes:P.utf8(body)};}
for(const [method,chart]of Object.entries(x.charts))test(method+' real exporter',()=>{const p=validate(method,chart);return {characters:p.characters,bytes:p.bytes,notExpanded:p.p.projection.notExpanded};});
test('provided financial question retains both outcomes and exact wording',()=>{const q='我經濟壓力還是才會消失，我副業何時才能每月營業額淨賺10萬？',p=validate('vedic',x.v,q),tasks=p.p.readingData.requestCoverage[0].coverage.requirements.tasks;assert.equal(tasks.length,2);assert(p.body.includes(q));return {characters:p.characters};});
test('Vedic all twenty AV tables round-trip exactly; rescue checks remain explicit',()=>{const {body,p}=validate('vedic',x.v,'請用八分法和所有分盤看我的事業'),av=p.readingData.sections.find(s=>s.label==='八分法所有分盤').data.vargas;const section=body.split('【AV原表：')[1].split('】\n')[1].split('\n\n【')[0];const rows=section.split('\n');assert.equal(rows.length,Object.keys(av).length);const order=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'];for(const r of rows){const [d,sav,...bav]=r.split('/'),v=av[d.slice(1)];assert.deepEqual(sav.split(',').map(Number),JSON.parse(JSON.stringify(v.sav)));assert.equal(bav.length,7);bav.forEach((s,i)=>{assert.equal(s.length,12);assert.deepEqual([...s].map(Number),JSON.parse(JSON.stringify(v.bav[order[i]])));});}assert(body.includes('Phala7.26/29、是'));assert(body.includes('仍保留原強弱及近日'));return {tables:rows.length};});
test('two charts share one instruction block and retain both entire palace tables',()=>{const q='完整合讀這兩張本命盤與2026至2029年',body=P.buildMany([{method:'bazi',chart:x.b,label:'甲'},{method:'ziwei',chart:x.z,label:'乙'}],q),p=P.get(body);assert(P.chars(body)<=12000);assert.equal(p.parts.length,1);assert.equal((body.match(/【解讀與查證規則】/g)||[]).length,1);assert(body.includes('甲／命盤】'));assert(body.includes('乙／十二宮一覽'));for(const n of ['命宮','兄弟宮','夫妻宮','子女宮','財帛宮','疾厄宮','遷移宮','交友宮','官祿宮','田宅宮','福德宮','父母宮'])assert(body.split('乙／十二宮一覽')[1].split('\n\n')[0].includes(n),n);assert.equal(p.readingData.sourceCoverage.readableRecords,2);return {characters:P.chars(body)};});
test('eighty explicit annual rows are never replaced by a top-N sample',()=>{const {body,p}=validate('ziwei',x.z,'請逐年分析2026年至2105年');const sections=p.readingData.sections,rows=[sections.find(s=>s.label==='運限疊宮').data.annual,...sections.find(s=>s.label==='明示年度流年').data];assert.equal(new Set(rows.map(r=>r.year)).size,80);for(let y=2026;y<=2105;y++)assert(new RegExp('[\\n｜]'+y+'[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]（(?:順|偏順|平平|偏吃力|吃力)）').test(body),'missing year '+y);return {years:80,characters:P.chars(body)};});
test('provided Yijing cast retains selected text and all six moving statuses',()=>{const chart=c.JYYijingCore.calculate({values:[7,6,9,6,8,8],question:'今年我財運如何？'}),{body,p}=validate('yijing',chart,'今年我財運如何？');assert(body.includes('7,6,9,6,8,8'));assert(body.includes('歸妹：征凶，无攸利。'));assert(body.includes('明夷：利艱貞。'));assert(body.includes('主悔'));const sections=p.readingData.sections,raw=sections.find(s=>s.label==='完整起卦與六爻').data;assert.equal(raw.original.number,36);assert.equal(raw.changed.number,54);return {characters:P.chars(body)};});
test('full production OOTK preserves every active order, counting step, pair and odd card',()=>{
 const payload=JSON.parse(fs.readFileSync(path.join(dir,'ootk-fixture.json'))),q=payload.question,{body,p}=validate('ootk',payload,q);
 const native=p.readingData.sections.find(s=>s.label==='本次完整操作與牌籤作用').data;
 assert.equal(native.operations.length,5);
 const names={op1:'第一輪・現在的狀況',op2:'第二輪・事情怎麼展開',op3:'第三輪・再往下怎麼走',op4:'第四輪・收束前的轉折',op5:'第五輪・結局'};
 const bare=t=>t.replace(/（[^）]*）/g,'').replace(/。$/,'');
 for(const op of native.operations){
   const o=op.data,block=body.split('【'+names[op.operation]+'】\n')[1].split('\n\n【')[0];assert(block);
   const line=k=>block.split('\n').find(r=>r.startsWith(k)),ring=op.operation==='op4';
   if(ring)assert.ok(block.includes('代表牌在中央，外圈三十六張。從第一張環牌起算'));
   // 數到的牌一張不漏、順序照原程序；意思取自 Book T 白話表。
   assert.equal(bare(line('順著數到：').slice(5)),o.countingPath.map(step=>o.activeCards.find(x=>x.id===step.cardId).name).join(' → '));
   for(const step of o.countingPath)if(step.cardId!==native.significator.id)assert.ok(block.includes(c.JYNativeCards.bookTPlain[step.cardId][2].replace(/，或一件事的到來、離開$/,'').replace(/；(?:只有心靈或創意|旁邊全是凶牌).*$/,'')),op.operation+' '+step.cardName);
   const both=o.pairs.filter(pair=>pair.right),single=o.pairs.filter(pair=>!pair.right),key=x=>x.left.name+'＋'+x.right.name,row=line('兩頭配對')||'',shown=row.replace(/^兩頭配對(?:（[^）]*）)?：/,'').replace(/；另有\d+對互相抵消，不列/,'').split('；').map(bare).filter(Boolean);
   // 每一對都要是原程序真的配到的；超過六對只列最有份量的六對，互相抵消的寫明還有幾對，總數要對得上。
   for(const pair of shown)assert.ok(both.some(x=>key(x)===pair),pair);
   assert.equal(Number(/（(\d+)對裡最有份量的/.exec(row)?.[1]||shown.length)+Number(/另有(\d+)對互相抵消/.exec(row)?.[1]||0),both.length,op.operation+' 配對總數');
   for(const pair of both.filter(x=>x.dignity==='weaken'))assert.ok(!shown.includes(key(pair)),key(pair));
   if(single.length)assert.equal(bare(line('最後單獨留下：').slice(7)),single.map(pair=>pair.left.name).join('、'));
   // 強弱只在左右同花色（加強）或左右都相剋（變弱）時才寫，兩側互剋時照本義。
   for(const x of o.dignities.filter(x=>!x.pile&&x.cardId!==native.significator.id)){const id=o.activeCards.find(z=>z.name===x.card)?.id,at=o.countingPath.some(z=>z.cardId===id);if(!at||id===native.significator.id)continue;
     const own=line('順著數到：').split(' → ').find(z=>z.startsWith(x.card+'（'))||'',both2=[x.leftDignity,x.rightDignity];
     if(x.neutralizedByContraryFlanks)assert.ok(!own.includes('〔'),x.card);
     else if(both2.every(z=>z==='strengthen')||both2.every(z=>z==='weaken'))assert.ok(own.includes('〔'),x.card);}
 }
 assert.match(body,/整體傾向｜結局[^\n]*第一輪[^\n]*第五輪/);
 return {operations:5,characters:P.chars(body)};
});
test('Unicode or oversized old exports fail before clipboard and never split',()=>{assert.throws(()=>P.build('tarot',x.tarot,'😀'.repeat(12000)),e=>e.code==='SINGLE_PROMPT_CORE_OVER_BUDGET');assert.throws(()=>P.finish('甲'.repeat(12000)),e=>/OVER_BUDGET/.test(e.code));assert.throws(()=>P.split('甲'.repeat(12000)),e=>/OVER_BUDGET/.test(e.code));assert.equal(P.split('😀'.repeat(100))[0],'😀'.repeat(100));});
test('standalone prompt-brief and prompt-packet carry the same canonical runtime',()=>{const source=fs.readFileSync(path.join(root,'JS/prompt-single-paste.js'),'utf8').replace(/\n  if\(typeof module[^\n]+\n/,'\n');for(const file of ['prompt-brief.js','prompt-packet.js']){const text=fs.readFileSync(path.join(root,'JS',file),'utf8');assert(text.includes(source));assert.equal(text,fs.readFileSync(path.join(root,file),'utf8'));}});
report.status=report.failures.length?'failed':'passed';fs.writeFileSync(path.join(dir,'validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,passed:report.cases.length,failed:report.failures.length}));if(report.failures.length)process.exitCode=1;
