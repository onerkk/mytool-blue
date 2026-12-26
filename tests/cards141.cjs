'use strict';
const {assert,c,P,chart}=require('./chart-fixture140.cjs');
const nc=c.JYNativeCards;
const text=(method,input,q)=>{
  const s=P.build(method,input,q);
  assert(P.chars(s)<=12000&&P.utf8(s)<=28000);
  return s;
};
const opening=s=>P.get(s).projection.referenceSections.find(e=>e.label.includes('本題起斷')).value;
const draw=(spreadType,ids)=>({spreadType,cards:ids.map(id=>({id}))});
const list=(n,i=0)=>Array.from({length:n},(_,k)=>i+k);

// Waite's ninth Celtic position is hope/fear. The tenth bears the culmination.
const plan=c.JYTarotFoundation.METHODS.celtic_cross;
const tc={methodPlan:{...plan,slots:plan.slots.map((s,i)=>({...s,label:i===8?'希望與恐懼':i===9?'最終結果':'位置'+(i+1)}))},
  sourceProfile:'rws_reversals',cards:list(10).map(id=>({id,isUp:id!==3}))};
const t=text('tarot',tc,'這份工作最後能錄取嗎？');
assert.match(opening(t),/整體傾向｜[^\n]*第10位「最終結果」/);
assert.match(t,/皇后・逆位/);
assert.doesNotMatch(t,/本站手鍊取象的實算依據|一張大牌都沒有表示/);
assert.match(t,/shopee\.tw/);
const book={sourceProfile:'gd_book_t',spreadType:'fifteen_card',cards:list(15).map(id=>({id}))};
const flanks=nc.tarot(book).flanks;
assert.deepEqual(Array.from(flanks,f=>Array.from(f.positions)),[[2,1,3],[4,8,12],[13,9,5],[6,10,14],[7,11,15]]);
assert.match(text('tarot',book,'這件事卡在哪裡？'),/左右兩張牌怎麼影響它/);
assert.equal(nc.tarot({...book,spreadType:'unknown'}).flanks.length,0);
assert.equal(nc.tarot(tc).flanks.length,0);

// Recreate the real generation path, including card ID zero and odd-size packets.
const q='這次面試能錄取嗎？',cast=chart('ootk',q,1);
const body=text('ootk',cast,q);
assert.doesNotMatch(body,/三十六牌環，代表牌在第|愚者＋愚者|兩側同性|即問題所屬之宮/);
assert.match(body,/代表牌在中央，外圈三十六張。從第一張環牌起算/);
assert.match(body,/最後單獨留下：愚者/);
for(const op of Object.values(cast.ootkData.operations)){
  const chain=op.countingPath.map(s=>op.activeCards.find(a=>a.id===s.cardId).name).join(' → ');
  assert.ok(body.split('\n').some(l=>l.startsWith('順著數到：')&&l.replace(/（[^）]*）/g,'')==='順著數到：'+chain+'。'),chain);
  // 每一輪的配對：列出來的要真的有這一對；最有份量的六對之外和互相抵消的，要寫明還有幾對，不能悄悄少掉。
  const names=['第一','第二','第三','第四','第五'],at=body.indexOf('【'+names[op.operation-1]+'輪・'),row=/兩頭配對[^\n]*/.exec(body.slice(at))?.[0]||'',flat=row.replace(/（[^）]*）/g,''),real=op.pairs.filter(x=>x.right).map(x=>[x.left.name,x.right.name].sort().join('＋'));
  const listed=flat.replace(/^兩頭配對：|；另有.*$|。$/g,'').split('；').map(x=>x.split('＋').sort().join('＋')),all=Number(/（(\d+)對裡最有份量的/.exec(row)?.[1]||listed.length),cancelled=Number(/另有(\d+)對互相抵消/.exec(row)?.[1]||0);
  for(const x of listed)assert.ok(real.includes(x),op.operation+' 沒有這一對 '+x);
  assert.equal(all+cancelled,real.length,'配對總數要對得上 '+op.operation);
}
const partial=JSON.parse(JSON.stringify(cast));
partial.ootkData.operations.op4.pairs=[];
partial.ootkData.operations.op4.countingPath=[];
assert.match(text('ootk',partial,q),/第四輪・收束前的轉折】[^【]*兩頭配對（\d+對裡最有份量的6對）/);

// The eight full lines of the nine-card layout coexist with four short diagonals.
const nine=draw('nine',list(9,1));
nine.cards[4].presetSig=true;
const grid=nc.lenormand(nine);
assert.equal(grid.paths.length,8);
assert.equal(grid.adjacent.length,20);
assert.equal(grid.segments.length,28);
assert.equal(grid.knights.length,8);
assert.equal(nc.lenormand(draw('two',[4,35])).mirror.length,0);
const nineBody=text('lenormand',nine,'最近我在公司會被肯定嗎？');
assert.match(nineBody,/抽牌前就選好放在這裡的焦點/);
assert.doesNotMatch(nineBody,/右欄將來|右欄的走向|左欄已發生/);
const twoWay=draw('choice',[1,3,5,28,2,4,6]);twoWay.personRep={id:28,name:'紳士',basis:'預先指定'};
const twoBody=text('lenormand',twoWay,'要留還是走？');
assert.doesNotMatch(twoBody,/心思現在站在那一路/);
assert.match(twoBody,/共用的背景：第4張/);
assert.throws(()=>nc.lenormand({...draw('branches',[1,2,3]),methodData:{branches:[{},{}]}}),/分路數量/);
const grand=draw('grand',list(36,1));[grand.cards[27],grand.cards[32]]=[grand.cards[32],grand.cards[27]];
grand.personRep={id:28,name:'紳士',basis:'預先指定'};
const grandBody=text('lenormand',grand,'工作有新的機會嗎？');
assert.match(grandBody,/工作看錨：在尾排/);assert.match(grandBody,/再看狐狸：在第\d列/);
assert.match(grandBody,/代表他本人的是紳士，在尾排/);
assert.doesNotMatch(grandBody,/狐狸在尾排/);

// Verify every registered poem remains split by the canonical line breaks.
const slip=n=>{const r=c.JYOracleRegister.get(n);return {n,g:r.ganzhi,p:r.canonicalPoem,sourceUrl:r.poemSource};};
for(let n=1;n<=60;n++){
 const raw=slip(n),native=nc.oracle({...raw,p:raw.p.replace(/\n/g,' ')});
 assert.equal(native.lines.length,4);
 assert.equal(native.categories.length,29);
}
const bonus=text('oracle',slip(2),'主管說要發年終，能拿到錢嗎？');
assert.match(bonus,/求財：籤上寫「如泉湧，先有後無」[^\n]*後續未必持續/);assert.match(opening(bonus),/求財「如泉湧，先有後無」/);
assert.doesNotMatch(opening(bonus),/功名/);
const study=text('oracle',slip(2),'這次考試會上榜嗎？');
assert.match(study,/功名：籤上寫「二次成，秋進連中」[^\n]*再試/);
const fifth=text('oracle',slip(5),'搬到外地好嗎？');
assert.match(fifth,/原詩與附記出處不同/);
assert.doesNotMatch(fifth,/donghaimazu/);
assert.match(opening(fifth),/別本旁證｜/);assert.match(opening(fifth),/移居「不好」/);
assert.doesNotMatch(opening(text('oracle',slip(2),'我的錢包遺失了，能找回來嗎？')),/求財/);
const missing=opening(text('oracle',slip(2),'長輩昨天走失了，還有機會找到嗎？'));
assert.match(missing,/尋人「南方」/);
assert.doesNotMatch(missing,/失物/);
const client=opening(text('oracle',slip(2),'客戶這週會付清尾款嗎？'));
assert.match(client,/求財「/);
assert.doesNotMatch(client,/經商/);
console.log('牌籤核對通過。四法、兩種塔羅取義、開鑰五輪、分線與大牌陣、六十首籤的分句及分類。');
