'use strict';
/* 命盤類主判線：每一句都回頭和引擎或另寫的查表核對；伴侶星依性別；問何時一定有往後年份；不同題目重點不同。 */
const {assert,c,P}=require('./chart-fixture140.cjs');
const ref='2026-12-22T12:00:00Z',o={timezoneOffset:8,trueSolarTime:false,dayBoundaryMode:'MIDNIGHT_00',referenceDate:ref};
let seed=20261222;const rnd=k=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return Math.floor(seed/65536)%k;};
const G='甲乙丙丁戊己庚辛壬癸',Z='子丑寅卯辰巳午未申酉戌亥';
const HE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'},CHONG={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
const LUAN={子:'卯',丑:'寅',寅:'丑',卯:'子',辰:'亥',巳:'戌',午:'酉',未:'申',申:'未',酉:'午',戌:'巳',亥:'辰'};
const cut=t=>t.split('【本題起斷（')[1].split('【資料結束】')[0],line=(b,k)=>b.split('\n').find(x=>x.startsWith(k))||'';
const love='我今年三十一了還單身，什麼時候會遇到對的人？',money='我為什麼一直存不到錢',side='我適合做什麼副業？';
let checked=0;
for(let i=0;i<50;i++){
  const sex=i%2?'male':'female',b=c.computeBazi(1955+rnd(50),1+rnd(12),1+rnd(28),rnd(24),rnd(60),sex,o);c.enhanceBazi(b);
  const body=cut(P.build('bazi',b,love)),luck=b.dayun.find(d=>d.isCurrent),run=line(body,'現在這步大運'),years=body.slice(body.indexOf('往後幾年')).split('\n引動較集中')[0],star=line(body,'跟這一題有關的星（感情）');
  assert(star.includes(sex==='female'?'官殺（另一半那顆星）':'財星（另一半那顆星）'),'伴侶星取錯 '+sex);
  if(luck&&luck.gz!=='小運'){assert(run.startsWith('現在這步大運｜'+luck.gz+'，')&&run.includes('天干'+luck.god)&&run.includes('地支'+luck.zGod),run+' ≠ '+luck.god+luck.zGod);checked++;}
  const day=b.pillars.day.zhi,rows=[...years.matchAll(/(20\d\d)(..)（(?:順|偏順|平平|偏吃力|吃力)）([^\n]*)/g)];assert.equal(rows.length,8,years);
  for(const [,y,gz,hit] of rows){
    assert.equal(gz,G[(y-4)%10]+Z[(y-4)%12]);
    assert.equal(hit.includes('六合夫妻宮'),HE[day]===gz[1]);assert.equal(hit.includes('六沖夫妻宮'),CHONG[day]===gz[1]);
    assert.equal(hit.includes('紅鸞'),LUAN[b.pillars.year.zhi]===gz[1]);checked+=4;
  }
  // 引擎自己的流年表：十神要一致
  const own=luck?.liuNian?.find(x=>Number(x.year)===2026);if(own?.god){assert(new RegExp('2026丙午（[^）]+）(?:天干)?'+own.god).test(years),years+' '+own.god);checked++;}
  const m=cut(P.build('bazi',b,money)),v=cut(P.build('bazi',b,side));
  assert.notEqual(line(m,'跟這一題有關的星'),line(v,'跟這一題有關的星'));assert(line(m,'他這個人的底子')&&line(m,'他這個人的底子')===line(v,'他這個人的底子'),'同一張盤的底子不能換題就變');
}
for(let i=0;i<24;i++){
  const y=1955+rnd(50),mo=1+rnd(12),d=1+rnd(28),h=rnd(24),z=c.computeZiwei(y,mo,d,h,i%2?'male':'female',{minute:10,referenceDate:ref});
  const body=cut(P.build('ziwei',z,love)),years=body.slice(body.indexOf('往後幾年')),sp=z.palaces.find(p=>/^夫妻/.test(p.name));
  assert(line(body,'跟這一題有關的宮位（感情）').includes('夫妻宮（'+sp.branch+'）'));let rows=0;
  for(const [,yr,own] of years.matchAll(/(20\d\d)..（[^）]+）流年夫妻宮走到本命([^，]+)宮，/g)){
    const at=Z[(Z.indexOf(Z[(yr-4)%12])+10)%12];assert(new RegExp('^'+own).test(z.palaces.find(p=>p.branch===at).name),yr+' '+own+' '+at);checked++;rows++;
  }
  assert(rows>=1,years);
}
for(let i=0;i<16;i++){
  const t=new Date(Date.UTC(1955+rnd(50),rnd(12),1+rnd(28),rnd(24),rnd(60))),l=new Date(+t+288e5).toISOString();
  const inp={utc:t.toISOString(),reference:ref,latitude:25.04,longitude:121.54,civil:{date:l.slice(0,10),time:l.slice(11,16),timezone:'Asia/Taipei'}};
  const v=c.JYVedic.compute(inp),w=c.JYWestern.compute({...inp,chartPurpose:'natal'}),vb=cut(P.build('vedic',v,love)),wb=cut(P.build('astro',w,love));
  const cur=v.dasha.current,nm=k=>v.planets[k].name,ym=ms=>new Date(ms+288e5).toISOString().slice(0,7);
  assert(line(vb,'現在的主運').includes('｜'+nm(cur.maha.lord)+'，'+ym(cur.maha.start)+' 到 '+ym(cur.maha.end)),line(vb,'現在的主運'));assert(line(vb,'現在的副運').includes(nm(cur.antar.lord)+'，'+ym(cur.antar.start)+' 到 '+ym(cur.antar.end)),line(vb,'現在的副運'));
  // 宮主落宮要和引擎一致，古書那句話要取自同一格
  const h7=v.houses[6],at7=v.planets[h7.lord].house,say=c.JYNativeAnalysis.vedicLords[6][at7-1][1],topic7=line(vb,'跟這一題有關的宮位');assert(topic7.includes('第7宮（')&&topic7.includes('是'+h7.signName+'，宮主'+nm(h7.lord))&&topic7.includes('古書說：'+say),topic7);
  const pf=w.profection,left=(Date.parse(pf.window.endExclusive)-Date.parse(ref))/864e5;
  if(Math.abs(left-60)>2){const next=left<60?1:0,now=line(wb,next?'他問的這一年':'今年走到哪裡');assert(now.includes('滿'+(pf.age+next)+'歲，重心在第'+((pf.house-1+next)%12+1)+'宮'),now+' '+pf.age+' '+pf.house);
    // 起點是出生地的生日，不是 UTC 日期
    assert(now.includes('-'+l.slice(5,10)+' 起一年'),now+' '+l);}
  const lord7=c.JYWestern.LORDS[Math.floor(w.houses.cusps[6]/30)%12],wt=line(wb,'跟這一題有關的宮位');assert(wt.includes('在')&&wt.includes('第'+w.planets[lord7].house+'宮'),wt+lord7);
  assert(line(wb,'往後幾年'));checked+=8;
}
for(const [q,n] of [[love,8],['我今年會升遷嗎',3]]){const b=c.computeBazi(1990,5,5,5,5,'male',o);c.enhanceBazi(b);const t=cut(P.build('bazi',b,q));assert.equal((t.slice(t.indexOf('往後幾年')).match(/(?:^|\n|｜)20\d\d[甲乙丙丁戊己庚辛壬癸].（/g)||[]).length,n,q);}
console.log('主判線核對 '+checked+' 處，全部一致');
