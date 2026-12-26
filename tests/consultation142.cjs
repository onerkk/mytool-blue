'use strict';
const {assert,c,chart,P,W}=require('./chart-fixture140.cjs');
const methods=Object.keys(require('./fixtures/readings138.cjs'));
assert.equal(methods.length,15);
const link='https://shopee.tw/a50h95648d?tab=shop';
const checks=[
  ['伴侶會同意我提出的親密接觸嗎？',['親密意願']],
  ['男友會答應和我同居嗎？',['伴侶意願']],
  ['朋友願不願意一起看展？',['邀約']],
  ['主管會同意我的請假申請嗎？',['核准']],
  ['同事願意跟我換班嗎，主管會批准嗎？',['合作','核准']],
  ['廠商答應退款了，但這筆款能不能準時到帳？',['收款']]
];
let count=0;
for(const m of methods)for(const [q,tags] of checks){
  const body=P.build(m,chart(m,q,0),q),packet=P.get(body),criteria=packet.projection.criteria;
  const id=m+' '+q;
  assert.ok(/本盤取捨｜|整體傾向｜|成敗傾向｜|主讀的斷語｜|他的性情（/.test(body)&&body.includes('一段最多一個'),id);
  assert.ok(P.chars(body)<=12000&&P.utf8(body)<=28000,id);
  assert.equal(body.split(link).length,2,id);
  const reread=P.rereadByMethod(body);
  for(const tag of tags)for(const t of [criteria,body,reread])assert.ok(t.includes('〔'+tag+'〕'),id+' '+tag);
  for(const tag of ['親密意願','核准','伴侶意願','邀約','合作'])if(!tags.includes(tag))assert.ok(!criteria.includes('〔'+tag+'〕'),id+' '+tag);
  if(!tags.includes('核准'))assert.doesNotMatch(body,/正式核准/,id);
  assert.ok(/本盤取捨｜|整體傾向｜|成敗傾向｜|主讀的斷語｜|他的性情（/.test(reread)&&!reread.includes(link),id);
  if(tags[0]==='親密意願'){
    const visit=packet.projection.consultation[0],point=visit.points[0];
    const revised=P.followUp(body,{source:visit.source||visit.title,location:point.label,evidence:point.detail,note:'對方剛才明說不願意。'});
    assert.match(revised,/最新明說的答覆/,id);
    assert.match(revised,/對方剛才明說不願意/,id);
    assert.ok(P.rereadByMethod(revised).includes('對方剛才明說不願意'),id);
    assert.ok(revised.includes('不能用盤象替人同意')&&!revised.includes('正式核准'),id);
    assert.equal(revised.split(link).length,2,id);
  }
  ++count;
}
const focus=q=>Array.from(W.nativeFocus({method:'astro',question:q}).aspects,x=>x.id);
assert.ok(focus('合約會簽成嗎？').includes('contract'));
assert.ok(!focus('合約會簽成嗎？').includes('relationship'));
assert.ok(!focus('女友的主管會同意她請假嗎？').includes('relationship'));
assert.ok(focus('男友同意我去旅行嗎？主管會批准假單嗎？').includes('relationship'));
const q='朋友會答應我的邀約嗎？';
// 規則來源網址只留在站內頁尾，不放進使用者要貼的提示詞；各牌陣的讀法仍要對得上張數。
for(const [spreadType,n,expected] of [['three',3,'三張線'],['five',5,'五張'],['seven',7,'七張'],['nine',9,'九宮格'],['grand',36,'大牌陣']]){
  const raw={spreadType,cards:Array.from({length:n},(_,i)=>({id:i+1}))};
  const body=P.build('lenormand',raw,q);
  assert.ok(body.includes(expected),spreadType);
  assert.deepEqual([...body.matchAll(/https?:\/\/[^\s)]+/g)].map(m=>m[0]).filter(u=>!u.includes('shopee.tw')),[],spreadType+' no reference urls');
}
for(const [method,i,yes,no] of [['liuren',1,'子水生寅木，到了巳火卻受壓。','申金的作用比較強。'],['meihua',2,'巽木能生離火，起初外在有助力。','坎水得助。']]){
  const body=P.build(method,chart(method,q,i),q);
  const gaps=s=>W.checkChartText(body,s).guidance.map(x=>x.code);
  assert.ok(!gaps(yes).includes('CHECK_EVIDENCE'),method);
  assert.ok(gaps(no).includes('CHECK_EVIDENCE'),method);
}
console.log('PASS',count,'method × question pairs, 15 follow-ups, rereads, 5 spread references and branch/trigram evidence');
{
  const q='這份合作談得成嗎？';
  const text=P.build('lenormand',{spreadType:'three',cards:[27,14,25].map(id=>({id}))},q);
  const check=footer=>W.checkChartText(text,'狐狸接戒指，提醒你條件談清才能確認約定。\n本站自家選品｜白水晶。'+footer).guidance.map(x=>x.code);
  assert.ok(!check('看到它就分兩欄記下已定案和待確認事項。').includes('CHECK_SHOP_REASON'));
  assert.ok(check('質感很好，推薦給你。').includes('CHECK_SHOP_REASON'));
  assert.ok(check('看到它就能順利簽約。').includes('CHECK_SHOP_REASON'));
  assert.ok(check('看到它就核對條款。戴上水晶就能改運。').includes('CHECK_SHOP_PROMISE'));
}
