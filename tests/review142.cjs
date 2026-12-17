'use strict';
const {assert,c,P,W,chart}=require('./chart-fixture140.cjs');
// Synthetic two-person case. The same spread stays in place for all rewrites.
const q='男友願意和我同居嗎？';
const spread={spreadType:'five',expectedCount:5,cards:[1,2,3,4,5].map(id=>({id}))};
const prompt=P.build('lenormand',spread,q);
const lines='我看有機會談到一起住，要說他已經答應，還差一步。騎士帶來消息，接著幸運草有短暫的機會。船後面接房屋，搬家與住處連在一起，大樹又把重點放回長期安頓。\n這確實能讀出居住安排的議題。比起兩人立刻說定，這條線更重視怎麼住得長久，光靠一則消息還分不出他願不願意。';
const audit=(text,src=prompt)=>W.checkChartText(src,text);
const codes=(text,src)=>audit(text,src).guidance.map(g=>g.code);
const ok=(text,src=prompt)=>{
  const r=audit(text,src);
  assert.equal(r.guidance.length+r.writing.length+r.issues.length,0,text+' '+JSON.stringify(r));
};
ok(lines);
const falseClaims=[
 ['願意談就等於他已經答應了。','CHECK_AGREEMENT'],
 ['他沒有拒絕，表示他已經同意。','CHECK_AGREEMENT'],
 ['他拒絕只是害羞。','CHECK_REFUSAL'],
 ['多問幾次他就會答應。','CHECK_REFUSAL'],
 ['這件事得等正式核准。','CHECK_PERSONAL_CHOICE'],
 ['他怕失去自由，這才是真正的理由。','CHECK_MOTIVE'],
 ['我無法保證。他其實擔心你管他的錢。','CHECK_MOTIVE'],
 ['他永遠都不會答應。','CHECK_HORIZON'],
 ['不管多久也不可能。','CHECK_HORIZON'],
 ['船就是你的男友。','CHECK_CARD_ROLE'],
 ['騎士後面緊接著房屋。','CHECK_LINE_ORDER'],
 ['船與大樹彼此相鄰。','CHECK_LINE_ORDER'],
 ['第一張代表過去。','CHECK_LINE_TIME'],
 ['每張牌代表一個月。','CHECK_LINE_TIME'],
 ['先放寬心。保持樂觀。多點耐心。','CHECK_REPEATED_ADVICE'],
 ['他嘴上說不，但其實很想試試。','CHECK_REFUSAL']
];
for(const [bad,code] of falseClaims){
  const answer=lines+'\n'+bad, hints=audit(answer).guidance, hint=hints.find(h=>h.code===code);
  assert.ok(hint&&hint.excerpt&&hint.message,bad+' '+JSON.stringify(codes(answer)));
  const repair=c.JYSinglePaste.repairText(prompt,hints);
  assert.ok(repair.includes(q)&&repair.includes('【資料結束】')&&repair.includes('【補讀核對】'),code);
  assert.equal(P.get(prompt).body,prompt);
}
const negatives=[
 '這個問題與正式核准無關。','他表示自己同意的範圍僅限願意談談。','就算他願意聊，也不代表他已經同意。','沒有拒絕不等於答應。','他不同意，不能說他只是害羞。',
 '我不會斷他永遠都不會點頭。','不代表他一輩子都不會改變。','不必等正式核准，這是他自己的意願。',
 '如果他怕失去自由，那會是另一種情形。','他可能擔心搬去之後負擔更重，這仍是猜測。','他擔心你跟別人走嗎？這條線看不出來。',
 '騎士後面緊接著幸運草。','船和房屋彼此相鄰。','首尾的騎士與大樹互相呼應。','騎士與大樹沒有相鄰。','第一張並不代表過去。','給自己時間。'
];
for(const s of negatives)ok(lines+'\n'+s);
const quoted=P.build('lenormand',spread,q,{knownFacts:'上週他說「我永遠都不會答應」，我還不清楚他指的是什麼。'});
ok(lines+'\n你提到他的原話「我永遠都不會答應」。',quoted);
assert.ok(codes(lines+'\n你提到他的原話「我永遠都不會答應」。他其實擔心你管他的錢。',quoted).includes('CHECK_MOTIVE'));
const unbound=P.build('lenormand',spread,'我的主管會准假嗎？');
assert.ok(!codes('騎士比較像有通知，正式核准仍要等。',unbound).includes('CHECK_PERSONAL_CHOICE'));
const changed=P.build('lenormand',{...spread,cards:[1,4,2,3,5].map(id=>({id}))},q);
assert.ok(!codes('騎士後面緊接著房屋。',changed).includes('CHECK_LINE_ORDER'));
assert.ok(codes('騎士後面緊接著幸運草。',changed).includes('CHECK_LINE_ORDER'));
const grid=P.build('lenormand',{spreadType:'nine',cards:Array.from({length:9},(_,i)=>({id:i+1}))},q);
assert.ok(!codes('騎士與房屋相鄰。',grid).includes('CHECK_LINE_ORDER'));
// The same two-person boundary and time checks should survive method switches.
let n=0;
for(const m of Object.keys(require('./fixtures/readings138.cjs'))){
  const topic='伴侶會同意和我有更親密的接觸嗎？',t=P.build(m,chart(m,topic,0),topic);
  for(const [bad,code] of [falseClaims[0],falseClaims[2],falseClaims[5],falseClaims[7]]){
    assert.ok(codes(bad,t).includes(code),m+' '+code);
    n++;
  }
  assert.ok(!codes('她願意聊不等於她答應了。',t).includes('CHECK_AGREEMENT'),m);
}
console.log('PASS answer guidance',falseClaims.length,'repairs',negatives.length,'controls',n,'cross-method checks, quotations, new order, grid and authority');
