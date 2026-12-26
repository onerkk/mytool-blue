'use strict';
/* 選品配對：材質都在庫存表裡、五行照庫存標法、每個五行顧得到每種需要；八字絕不推忌神；同一批題目不會老是同一款。 */
const {assert,c,chart,P}=require('./chart-fixture140.cjs');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../JS/prompt-single-paste.js'),'utf8');
const STONES=vm.runInNewContext('('+src.match(/const STONES=(\[[\s\S]*?\n  \]);/)[1]+')');
const box={};box.window=box;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../JS/tarot-inventory.js'),'utf8'),box);
const stock=(box.JYShopInventory||box.globalThis?.JYShopInventory).catalog;
const NEEDS=['talk','self','bond','guard','calm','clear','drive','wealth','release','steady'];
for(const s of STONES){
  const rows=stock.filter(x=>x.name.includes(s.n)&&x.qty>0);assert(rows.length,'庫存沒有 '+s.n);
  if(s.n!=='金太陽')assert(rows.some(x=>x.element.split('/').includes(s.el)),s.n+' 五行與庫存表不同');
}
for(const el of '木火土金水')for(const n of NEEDS)assert(STONES.some(s=>s.el===el&&s.need[n]),el+' 顧不到 '+n);
const QS=['他已讀不回三天了是不是不想理我','我最近好累不知道要不要離職','主管一直針對我我快撐不下去了','我蝦皮賣場最近都沒訂單怎麼辦','奶奶剛過世我一直走不出來','官司會贏嗎','要不要跟男友同居','公務員考試今年會上榜嗎','婆婆一直干涉我們小家庭好煩','我不知道人生要幹嘛','朋友欠我錢會還嗎','女友想分手我挽回得了嗎','我適合做什麼副業','跟爸爸很久沒講話要不要主動和好','新家住起來順嗎'];
const count={},perMethod={};let n=0;
const opts={timezoneOffset:8,trueSolarTime:false,dayBoundaryMode:'MIDNIGHT_00',referenceDate:'2026-12-22T04:00:00Z'};
const pickOf=(m,ch,q)=>{const t=P.build(m,ch,q),p=P.get(t).projection.selection;assert(p,'沒有配出選品 '+m+' '+q);assert(t.includes(p.name)&&t.includes(p.need),'提示詞沒帶出選品');assert(p.name!==p.alternative);count[p.name]=(count[p.name]||0)+1;(perMethod[m]=perMethod[m]||new Set()).add(p.name);n++;return p;};
for(const m of ['tarot','lenormand','ootk','oracle','liuyao','liuren','meihua','yijing','astro','vedic','ziwei','compat','personality','name'])QS.forEach((q,i)=>pickOf(m,chart(m,q,i%3),q));
let seed=7;const rnd=k=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return seed%k;};
for(let i=0;i<60;i++){
  const b=c.computeBazi(1960+rnd(45),1+rnd(12),1+rnd(28),rnd(24),rnd(60),i%2?'male':'female',opts);c.enhanceBazi(b);
  const q=QS[i%QS.length],p=pickOf('bazi',b,q),el=STONES.find(s=>s.n===p.name).el;
  if(p.basis){assert(!b.unfav.includes(el),'推到忌神 '+p.name+' '+p.basis);assert(p.basis.includes('取'+el));}
}
const top=Object.entries(count).sort((a,b)=>b[1]-a[1]);
if(process.env.SHOW)console.log(top.map(([k,v])=>k+v).join('、'));
assert(top[0][1]/n<.2,'過度集中在 '+top[0][0]);assert(top.length>=16,'只用到 '+top.length+' 款');
for(const [q,re] of [['媽媽開刀會順利嗎',/這裡只寫一句祝福，不推品項/],['他還會回來嗎？不要推銷。',/^(?!.*shopee)/s],['我現在想傷害自己，怎麼辦？',/^(?!.*shopee)/s]])assert.match(P.build('tarot',chart('tarot',q,0),q),re);
console.log('選品 '+n+' 次，用到 '+top.length+' 款：'+top.map(([k,v])=>k+v).join('、'));
