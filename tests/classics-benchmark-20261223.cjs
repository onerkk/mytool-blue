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
// 引擎實際輸出要跟著順勢走，並保留普通扶抑作對照
const o={timezoneOffset:8,trueSolarTime:false,dayBoundaryMode:'MIDNIGHT_00',referenceDate:'2026-12-23T04:00:00Z'},seen={};
for(let i=0;i<600&&Object.keys(seen).length<3;i++){const b=c.computeBazi(1965+i%35,1+i%12,1+i*7%28,i*5%24,30,i%2?'female':'male',o);if(seen[b.momentum.band])continue;seen[b.momentum.band]=1;
  if(b.momentum.band!=='ordinary'){assert.equal(b.fav.join(),b.momentum.fav.join());assert.equal(b.unfav.join(),b.momentum.unfav.join());assert(b.fuyiAssessment.ordinaryComparison);assert(!b.fav.some(x=>b.unfav.includes(x)));}}
assert.equal(Object.keys(seen).length,3);
console.log(JSON.stringify({六爻:Object.fromEntries(Object.entries(tier).map(([k,v])=>[k,v[1]+'/'+v[0]])),應期前三:time[1]+'/'+time[0],八字大運鑑別度:+auc.toFixed(3),兩端盤:edge[1]+'/'+edge[0]}));
// 接線：六爻提示詞要帶傾向與應期；健康、官司題不可帶成敗傾向；八字感情題不可把引動年份說成會結婚的年份
const {P}=require('./chart-fixture140.cjs'),cast=(q,values)=>P.build('liuyao',core.calculate({values,calendar:core.calendar({year:2026,month:12,day:23,hour:10,minute:0,timezoneOffset:8}),question:q}),q);
const lease=cast('這間房子租約談得成嗎',[9,7,8,7,8,8]);assert.match(lease,/整體傾向｜用神父母丑明顯偏有力/);assert.match(lease,/應期候選（由前到後）｜/);
assert.match(cast('朋友欠我錢會還嗎',[7,8,9,7,8,6]),/整體傾向｜(?:拉鋸|偏難|偏有望|整體力量)/);
for(const q of ['我胃痛一直不好會不會好','這場官司會不會贏'])assert.doesNotMatch(cast(q,[9,7,8,7,8,8]),/整體傾向｜/,q);
{const b=c.computeBazi(1995,3,20,14,30,'female',o);c.enhanceBazi(b);const t=P.build('bazi',b,'我還單身，什麼時候會遇到對的人');assert.match(t,/不可說成那一年會遇到或結婚/);assert.match(t,/靠近「順勢」和「扶抑」的分界/);assert(t.length<=12000&&Buffer.byteLength(t)<=28000);}
{const b=c.computeBazi(1968,9,2,8,0,'male',o);c.enhanceBazi(b);assert.match(P.build('bazi',b,'我適合自己創業嗎'),/定盤核對｜照上面的喜忌，走過的運應該是：[^\n]+較順/);}
