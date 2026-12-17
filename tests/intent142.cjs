'use strict';
// Test the shared source directly before bundling. All cases are synthetic.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../JS/shared/question-profile.js'),'utf8');
const profile=vm.runInNewContext(src+'\njyQuestionProfile');
let count=0;
function check(q,kinds,flags,domain){
  const p=profile(q);
  assert.equal(p.question,q);
  assert.deepEqual(Array.from(p.decisions,d=>d.kind),kinds,q);
  assert.equal(p.facets.permission,kinds.includes('permission'),q);
  for(const [name,expected] of Object.entries(flags||{})){
    const f=Object.hasOwn(p.asks,name)?p.asks:p.facets;
    assert.equal(f[name],expected,q+' '+name);
  }
  if(domain)assert.equal(p.domain,domain,q);
  for(const d of p.decisions)assert.ok(q.includes(d.clause),'preserve original clause: '+q);
  count++;
  return p.decisions;
}
const consent={intimacy:true,intimacyConsent:true,partnerDecision:true,romance:true};
for(const participant of ['我男友','伴侶','另一半','女朋友'])for(const verb of ['會答應','願不願意','是否同意','會不會拒絕'])for(const act of ['嘗試開放式關係','談談親密接觸的界線','一起嘗試３Ｐ','一起試試三人行']){
  const rows=check(participant+verb+act+'？',['intimacy'],consent,'love');
  assert.equal(rows[0].stance,'unknown');
  assert.equal(rows[0].scope,act.includes('談談')?'discussion':'action');
}
for(const q of ['伴侶會同意和我有更親密的接觸嗎？','她會接受第三人參與我們的親密關係嗎？','他的伴侶會同意一起試試三 p 嗎？','他會不會同意親密關係裡多一個人？','伴侶想不想嘗試兩男一女？','另一半是否願意交換伴侶？'])check(q,['intimacy'],consent,'love');
for(const q of ['男友會同意同居嗎？','她會不會答應跟我交往？','伴侶是否願意陪我去旅行？','主管私下會答應跟我約會嗎？','我太太願意一起申請房貸嗎？','她會接受我的告白嗎？'])check(q,['partner'],{partnerDecision:true,romance:true,intimacy:false},'love');
for(const q of ['朋友會不會答應和我一起吃飯？','女同事願意跟我去看展嗎？','主管私下會答應與我同行嗎？','朋友願意一起去演唱會嗎？'])check(q,['invitation'],{romance:false,career:false,invitation:true});
for(const q of ['主管會同意調班嗎？','女友的主管會答應她請假嗎？','她是經理，會答應幫我排班嗎？','銀行會同意這筆貸款嗎？','這次能通過銀行審核嗎？','我的申請何時會獲准？','廠長批准特休了嗎？','這份資料能通過審查嗎？'])check(q,['permission'],{intimacyConsent:false,partnerDecision:false});
for(const q of ['客戶會答應支付這筆尾款嗎？','房東會同意退押金嗎？','前任會答應還錢嗎？'])check(q,['payment'],{payment:true,romance:false},'wealth');
for(const q of ['房東會答應延長租期嗎？','客戶會不會同意簽約？','廠商願意續約嗎？'])check(q,['contract'],{papers:true,romance:false});
for(const q of ['同事願意跟我換班嗎？','朋友會同意合資開店嗎？','女朋友會答應跟我合作嗎？','客戶願意一起創業嗎？'])check(q,['cooperation'],{workRelation:true,romance:false,cooperation:true});
for(const q of ['他會同意嗎？','她有沒有答應？','對方願意嗎？'])check(q,['personal'],{personalDecision:true});
for(const q of ['合約會簽成嗎？','租約會續簽嗎？','預約會順利完成嗎？','契約會生效嗎？','續約會成功嗎？','該接受新職位還是留在原公司？']){check(q,[],{romance:false,partnerDecision:false});assert.notEqual(profile(q).domain,'love',q);}
for(const q of ['三人行必有我師是什麼意思？','如何挑選3P斷路器？','同事三人行程怎麼安排？','要換3 p 電源插座嗎？','我的兩女一男工作團隊營運如何？','上床睡覺後容易醒怎麼辦？','同意書收到沒？'])check(q,[],{intimacy:false});
check('男友同意我去旅行嗎？主管會批准假單嗎？',['partner','permission'],{partnerDecision:true,permission:true});
check('朋友願意一起吃飯嗎？客戶會同意簽約嗎？',['invitation','contract'],{invitation:true,papers:true});
check('同事願意換班嗎，主管會批准嗎？',['cooperation','permission'],{cooperation:true,career:true});
check('不是問主管會不會批准，我想問另一半願不願意跟我同居。',['partner'],{partnerDecision:true});
check('不是問三人行，朋友願不願意一起看展？',['invitation'],{intimacy:false});
check('廠商答應退款了，但這筆款能不能準時到帳？',['payment'],{payment:true});
const move=check('我男友願意和我一起住嗎？銀行會同意這筆申請嗎？',['partner','permission'],{partnerDecision:true});
assert.deepEqual(Array.from(move,d=>d.actor),['男友','銀行']);
const choice=check('她說可以聊開放式關係，但已經拒絕參與，之後會答應嗎？',['intimacy','intimacy','intimacy'],consent);
assert.deepEqual(Array.from(choice,d=>d.stance),['agreed','declined','unknown']);
assert.deepEqual(Array.from(choice,d=>d.scope),['discussion','action','action']);
for(const q of ['她沒有拒絕開放式關係。','假如她答應了同居','她已經同意同居嗎？','他沒有說不願意嘗試開放式關係','未來伴侶會不會拒絕親密接觸？','如果她說不想參與三人行'])assert.equal(profile(q).decisions[0].stance,'unknown',q);
for(const q of ['她說不要親密接觸','她親口拒絕了開放式關係','伴侶表明不願意參與三人行'])assert.equal(profile(q).decisions[0].stance,'declined',q);
console.log('PASS shared decision routing, '+count+' clause and role cases, 9 additional stance checks');

// Separate from intent checks above. The following permutations verify that
// unknown answers remain unknown even in an affirmative-sounding question.
let unsigned=0;
for(const actor of ['女友','另一半','對方','太太','同事','主管','她','她的主管','客戶','同學','前任','銀行','男友','我','房東'])
for(const req of ['願意','會答應','肯不肯','是否願意','會不會拒絕','將同意','已經答應','未來可能會不會答應'])
for(const action of ['和我談戀愛','同居','與我共進晚餐','跟我投資','試試親密接觸','給我加薪','申請特休','准假','付清尾款','還錢','簽約','一起合作','私下喝咖啡','和我見面','親密的接觸','一起生活','認識其他朋友','簽名','一起出國','替我上班','暫緩繳納']){
  const q=actor+req+action+'？',x=profile(q);
  assert.equal(x.question,q);
  assert.equal(x.decisions.length,1,q);
  assert.equal(x.decisions[0].stance,'unknown',q);
  unsigned++;
}
assert.equal(unsigned,2520);
console.log('PASS',unsigned,'interrogative permutations preserve uncertainty only');
