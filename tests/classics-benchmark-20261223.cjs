'use strict';
/* 用古籍附有結果的命例、卦例考引擎。改動強弱、取用、六爻判斷後，成績退步就會在這裡失敗。
   來源、標記方法、留出驗證與限制見 docs/classics-benchmark.md。 */
const assert=require('node:assert/strict'),{c}=require('./chart-fixture140.cjs'),vm=require('node:vm');
const Y=require('./fixtures/classics-liuyao-20261223.json').rows,B=require('./fixtures/classics-bazi-20261223.json').rows,core=c.JYLiuyaoCore;
const pct=(a,b)=>Math.round(a/b*1000)/10,tier={},time=[0,0];
for(const [id,month,day,values,rel,win,when,kind] of Y){
  const chart=core.calculate({values:[...values].map(Number),calendar:{monthBranch:month,day},question:'',focus:rel}),v=core.verdict(chart,rel);
  assert(v,'卦例 '+id+' 應能判讀');
  if(!['rain','sun','ill','illself'].includes(kind)){const t=tier[v.level]||(tier[v.level]=[0,0]);t[0]++;if((v.score>0)===(win===1))t[1]++;}
  if(when&&win&&v.timing.length){time[0]++;if(v.timing.some(x=>x.branch===when[1]))time[1]++;}
}
assert(pct(tier.明顯[1],tier.明顯[0])>=85,'「明顯」一級至少八成五合書例');
assert(pct(tier.略偏[1],tier.略偏[0])>=72,'「略偏」一級至少七成二合書例');
assert(pct(time[1],time[0])>=60,'應期前三候選至少六成含書中應期');
// 八字：同四柱直接餵順勢判定，核對兩端盤的大運遭遇
const G='甲乙丙丁戊己庚辛壬癸',HIDE={子:'癸',丑:'己',寅:'甲',卯:'乙',辰:'戊',巳:'丙',午:'丁',未:'己',申:'庚',酉:'辛',戌:'戊',亥:'壬'},fam=(d,g)=>(Math.floor(G.indexOf(g)/2)-Math.floor(G.indexOf(d)/2)+5)%5;
const up=[],down=[],edge=[0,0];
for(const [,text,lucks] of B){
  const [year,month,day,hour]=text.split(' ').map(x=>({gan:x[0],zhi:x[1]})),m=vm.runInContext('assessBaziMomentum',c)({year,month,day,hour});
  for(const l of lucks){const z=m.luckTable[fam(day.gan,HIDE[l[1]])],s=l[2]==='支'?z*1.5:z+m.luckTable[fam(day.gan,l[0])],ok=l.endsWith('吉');(ok?up:down).push(s);if(m.band!=='ordinary'&&s){edge[0]++;if((s>0)===ok)edge[1]++;}}
}
let n=0;for(const a of up)for(const b of down)n+=a>b?1:a===b?.5:0;const auc=n/up.length/down.length;
assert(auc>=.7,'大運順逆鑑別度至少 0.70，目前 '+auc.toFixed(3));assert(pct(edge[1],edge[0])>=70,'兩端盤至少七成合書例');
// 2026-12-26 中間盤：自身力量分段加《子平真詮》取運，拿兩本書分別考；單純扶抑在這裡只有 0.48 與 0.53。
{
  const use=vm.runInContext('assessBaziOrdinaryUse',c),ten=vm.runInContext('tenGod',c),mom=vm.runInContext('assessBaziMomentum',c),WX={甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
  const score=(rows,pick)=>{const up=[],down=[];for(const [,text,lucks] of rows){const [year,month,day,hour]=text.split(' ').map(x=>({gan:x[0],zhi:x[1]})),p={year,month,day,hour},u=use(p,mom(p));if(!u)continue;
    for(const l of lucks){const one=l.length===3&&/[gz]/.test(l[1])?l[1]:l[2]==='支'?'z':'',ss=one==='g'?[l[0]]:one==='z'?[HIDE[l.length===3?l[0]:l[1]]]:[l[0],HIDE[l[1]]];(/[吉+]$/.test(l)?up:down).push(ss.reduce((n,x)=>n+pick(u,x,day.gan),0)*(ss.length===1?1.5:1));}}
    let n=0;for(const a of up)for(const b of down)n+=a>b?1:a===b?.5:0;return n/up.length/down.length;};
  const god=(u,x,dm)=>u.god[ten(dm,x)],element=(u,x)=>u.fav.includes(WX[x])?1:u.unfav.includes(WX[x])?-1:0,Q=require('./fixtures/classics-qianli-20261226.json').rows,r=[score(B,god),score(Q,god),score(B,element),score(Q,element)];
  assert(r[0]>=.67&&r[1]>=.68,'中間盤十神喜忌兩本書都要 0.67 以上 '+r);assert(r[2]>=.63&&r[3]>=.63,'中間盤五行喜忌兩本書都要 0.63 以上 '+r);
  console.log('中間盤喜忌（滴天髓／千里命稿）十神 '+r.slice(0,2).map(x=>x.toFixed(3)).join('／')+'，五行 '+r.slice(2).map(x=>x.toFixed(3)).join('／'));
}
// 引擎實際輸出要跟著順勢走，並保留普通扶抑作對照
const o={timezoneOffset:8,trueSolarTime:false,dayBoundaryMode:'MIDNIGHT_00',referenceDate:'2026-12-23T04:00:00Z'},seen={};
for(let i=0;i<600&&Object.keys(seen).length<3;i++){const b=c.computeBazi(1965+i%35,1+i%12,1+i*7%28,i*5%24,30,i%2?'female':'male',o);if(seen[b.momentum.band])continue;seen[b.momentum.band]=1;
  if(b.momentum.band!=='ordinary'){assert.equal(b.fav.join(),b.momentum.fav.join());assert.equal(b.unfav.join(),b.momentum.unfav.join());assert(b.fuyiAssessment.ordinaryComparison);assert(!b.fav.some(x=>b.unfav.includes(x)));}}
assert.equal(Object.keys(seen).length,3);
console.log(JSON.stringify({六爻:Object.fromEntries(Object.entries(tier).map(([k,v])=>[k,v[1]+'/'+v[0]])),應期前三:time[1]+'/'+time[0],八字大運鑑別度:+auc.toFixed(3),兩端盤:edge[1]+'/'+edge[0]}));
// 接線：六爻提示詞要帶傾向與應期；健康、官司題不可帶成敗傾向；八字感情題不可把引動年份說成會結婚的年份
const {P}=require('./chart-fixture140.cjs'),cast=(q,values)=>P.build('liuyao',core.calculate({values,calendar:core.calendar({year:2026,month:12,day:23,hour:10,minute:0,timezoneOffset:8}),question:q}),q);
const lease=cast('這間房子租約談得成嗎',[9,7,8,7,8,8]);assert.match(lease,/整體傾向｜用神父母丑明顯偏有力/);assert.match(lease,/應期候選（條件最重的排前面）｜/);
assert.match(cast('朋友欠我錢會還嗎',[7,8,9,7,8,6]),/整體傾向｜(?:拉鋸|偏難|偏有望|整體力量)/);
for(const q of ['我胃痛一直不好會不會好','這場官司會不會贏'])assert.doesNotMatch(cast(q,[9,7,8,7,8,8]),/整體傾向｜/,q);
{const b=c.computeBazi(1995,3,20,14,30,'female',o);c.enhanceBazi(b);const t=P.build('bazi',b,'我還單身，什麼時候會遇到對的人');assert.match(t,/不可說成那一年會遇到或結婚/);assert.match(t,/靠近「順勢」和「扶抑」的分界/);assert(t.length<=12000&&Buffer.byteLength(t)<=28000);}
{const b=c.computeBazi(1968,9,2,8,0,'male',o);c.enhanceBazi(b);assert.match(P.build('bazi',b,'我適合自己創業嗎'),/定盤核對｜照上面的喜忌，走過的運應該是：[^\n]+較順/);}
