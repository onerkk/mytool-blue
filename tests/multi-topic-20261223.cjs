'use strict';
/* 一題問兩件以上時，每件都要有落點；參照日期要一路傳到「往後幾年」。起因：拿真實名人的盤以四十五歲當時的時點試問，事業被丟掉、紫微年份變成今年。 */
const assert=require('node:assert/strict'),{P,c,chart}=require('./chart-fixture140.cjs');
const o={timezoneOffset:8,trueSolarTime:false,dayBoundaryMode:'MIDNIGHT_00',referenceDate:'1990-06-01T04:00:00Z'},q='想知道我的事業和感情過去是怎麼走過來的，往後十年會怎樣？';
const b=c.computeBazi(1945,3,9,7,20,'male',o);c.enhanceBazi(b);const z=c.computeZiwei(1945,3,9,7,'male',{minute:20,timezoneOffset:8,referenceDate:o.referenceDate});
for(const [m,x] of [['bazi',b],['ziwei',z]]){const t=P.build(m,x,q);assert.match(t,/跟這一題有關的(?:星|宮位)（感情）/,m);assert.match(t,/跟這一題有關的星（工作，他也問了這件，要另外答）|他也問了工作，要另外答｜官祿宮/,m);assert.match(t,/往後幾年[^\n]*1990/,m);assert.doesNotMatch(t.slice(t.indexOf('往後幾年｜')<0?t.indexOf('往後幾年（'):t.indexOf('往後幾年｜')).split('【資料結束】')[0],/202\d/,m);assert(t.length<=12000&&Buffer.byteLength(t)<=28000,m);}
const only=P.build('bazi',b,'我想知道感情會怎麼走');assert.doesNotMatch(only,/他也問了這件/);
assert.match(P.build('astro',chart('astro',q,1),q),/題目落點（工作，他也問了這件，要另外答）/);
// 定盤核對要和喜忌同一套，不能前面說喜木、後面說走木運吃力；過去只能用問的；年份不可說成會發生什麼。
const vm=require('node:vm'),ten=vm.runInContext('tenGod',c),G='甲乙丙丁戊己庚辛壬癸',E='木木火火土土金金水水',M={子:'癸',丑:'己',寅:'甲',卯:'乙',辰:'戊',巳:'丙',午:'丁',未:'己',申:'庚',酉:'辛',戌:'戊',亥:'壬'};let seen=0;
for(let i=0;i<40;i++){const x=c.computeBazi(1950+i,1+i%12,1+i*7%28,i*5%24,30,i%2?'male':'female',{...o,referenceDate:'2026-12-23T04:00:00Z'});c.enhanceBazi(x);const t=P.build('bazi',x,'我適合自己創業嗎'),m=t.match(/定盤核對｜([^\n]*)/);if(!m)continue;seen++;
  assert.match(m[1],/只能用問句請他對照/);const god=x.fuyiAssessment.luckRule?.god,e=g=>god?god[ten(x.dm,g)]||0:x.fav.includes(E[G.indexOf(g)])?1:x.unfav.includes(E[G.indexOf(g)])?-1:0;
  for(const y of m[1].matchAll(/([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])(較順|較吃力)/g))assert.equal(e(y[1])+e(M[y[2]])>0,y[3]==='較順',x.fav.join()+' '+m[1]);}
assert(seen>20);
for(const [m,x] of [['bazi',b],['ziwei',z]]){const t=P.build(m,x,'接下來幾年工作什麼時候會有突破');assert.match(t,/並沒有比隨便猜準/,m);assert.match(t,/就算盤看得不準，做了對他也有好處/,m);assert.doesNotMatch(t,/偏順或偏卡的年份，直接說出來/,m);}
// 六爻用神接共用題意：口語問法不可大量停在未定；毫無線索的才保留未定。
const L=c.JYLiuyaoCore;for(const [text,want] of [['朋友欠我八萬，說年底還，會還嗎？','妻財'],['借給表哥二十萬還拿得回來嗎','妻財'],['車子賣三十五萬賣得掉嗎','妻財'],['他欠我一個道歉會來嗎','世應'],['先生外遇我要離婚還是原諒他','世應'],['我最近好累不知道要不要離職','官鬼'],['直播賣水晶做得起來嗎','妻財'],['要不要搬回老家','父母'],['戒指放到哪裡去了','妻財'],['好迷惘我不知道人生要幹嘛','世']])assert.equal(L.focusFor(text).primary,want,text);
assert.equal(L.focusFor('明天會發生什麼？').mode,'unresolved');
// 情緒低落與喪親：先照顧人，給求助管道，選品放輕；一般題不可誤觸。
const care=text=>c.JYReadingWorkflow.careContext(text).level,sad='爸爸走了以後我一直提不起勁，工作也做不好，我是不是命不好？';
for(const text of [sad,'活著好累','我每天都好想哭不知道怎麼了','媽媽過世半年了我還走不出來'])assert.equal(care(text),'support-first',text);
for(const text of ['先生走了一趟大陸會不會變心','我適合自己創業嗎','孩子走路很慢正常嗎'])assert.equal(care(text),'ordinary',text);
{const t=P.build('bazi',b,sad);assert.match(t,/先照顧人：/);assert.match(t,/1925 安心專線/);assert.match(t,/這一段縮成一句，口氣放輕/);assert(t.length<=12000&&Buffer.byteLength(t)<=28000);}
assert.doesNotMatch(P.build('bazi',b,'我適合自己創業嗎'),/先照顧人：/);
console.log('multi-topic ok');
