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
  const body=cut(P.build('bazi',b,love)),luck=b.dayun.find(d=>d.isCurrent),run=line(body,'走到哪步運'),years=line(body,'往後幾年');
  assert(line(body,'題目落點').includes(sex==='female'?'官殺':'財星')&&!new RegExp(sex==='female'?'財星':'官殺(?!看)').test(line(body,'題目落點').split('夫妻宮')[0]),'伴侶星取錯 '+sex);
  if(luck&&luck.gz!=='小運'){assert(run.includes(luck.gz+'（天干'+luck.god+'、地支'+luck.zGod+'）'),run+' ≠ '+luck.god+luck.zGod);checked++;}
  const day=b.pillars.day.zhi,rows=[...years.matchAll(/(20\d\d)(..)：([^，；。]+)(?:，([^；。]+))?/g)];assert.equal(rows.length,8,years);
  for(const [,y,gz,,hit=''] of rows){
    assert.equal(gz,G[(y-4)%10]+Z[(y-4)%12]);
    assert.equal(hit.includes('六合夫妻宮'),HE[day]===gz[1]);assert.equal(hit.includes('六沖夫妻宮'),CHONG[day]===gz[1]);
    assert.equal(hit.includes('紅鸞'),LUAN[b.pillars.year.zhi]===gz[1]);checked+=4;
  }
  // 引擎自己的流年表：十神要一致
  const own=luck?.liuNian?.find(x=>Number(x.year)===2026);if(own?.god){assert(years.includes('2026丙午：'+own.god+'、'),years+' '+own.god);checked++;}
  const m=cut(P.build('bazi',b,money)),v=cut(P.build('bazi',b,side));
  assert.notEqual(line(m,'題目落點'),line(v,'題目落點'));assert(line(m,'全盤主軸')&&line(m,'全盤主軸')===line(v,'全盤主軸'),'同一張盤的底子不能換題就變');
}
for(let i=0;i<24;i++){
  const y=1955+rnd(50),mo=1+rnd(12),d=1+rnd(28),h=rnd(24),z=c.computeZiwei(y,mo,d,h,i%2?'male':'female',{minute:10,referenceDate:ref});
  const body=cut(P.build('ziwei',z,love)),years=line(body,'往後幾年'),sp=z.palaces.find(p=>/^夫妻/.test(p.name));
  assert(line(body,'題目落點').includes('夫妻宮（'+sp.branch+'）'));
  for(const [,yr,own] of years.matchAll(/(20\d\d)..：流年夫妻宮落本命([^宮]+)宮/g)){
    const at=Z[(Z.indexOf(Z[(yr-4)%12])+10)%12];assert(new RegExp('^'+own).test(z.palaces.find(p=>p.branch===at).name),yr+' '+own+' '+at);checked++;
  }
}
for(let i=0;i<16;i++){
  const t=new Date(Date.UTC(1955+rnd(50),rnd(12),1+rnd(28),rnd(24),rnd(60))),l=new Date(+t+288e5).toISOString();
  const inp={utc:t.toISOString(),reference:ref,latitude:25.04,longitude:121.54,civil:{date:l.slice(0,10),time:l.slice(11,16),timezone:'Asia/Taipei'}};
  const v=c.JYVedic.compute(inp),w=c.JYWestern.compute({...inp,chartPurpose:'natal'}),vb=cut(P.build('vedic',v,love)),wb=cut(P.build('astro',w,love));
  const cur=v.dasha.current,nm=k=>v.planets[k].name;assert(line(vb,'走到哪步運').includes('主運'+nm(cur.maha.lord))&&line(vb,'走到哪步運').includes('副運'+nm(cur.antar.lord)),line(vb,'走到哪步運'));
  assert(line(vb,'題目落點').includes('第7宮'+v.houses[6].signName));
  const pf=w.profection;assert(line(wb,'走到哪步運').includes('滿'+pf.age+'歲）小限第'+pf.house+'宮'),line(wb,'走到哪步運')+pf.house);
  assert(line(wb,'往後幾年'));checked+=4;
}
for(const [q,n] of [[love,4],['我今年會升遷嗎',1]]){const b=c.computeBazi(1990,5,5,5,5,'male',o);c.enhanceBazi(b);const t=P.build('bazi',b,q).split('【所問流年')[1].split('\n\n')[0];assert(t.split('\n').filter(x=>/^20\d\d\//.test(x)).length>=n,q);}
console.log('主判線核對 '+checked+' 處，全部一致');
