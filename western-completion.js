/* 實際遷居角宮與卜卦結構。天文精確相位時刻只用來核對傳統前提，不等於事件應驗。 */
(function(root){'use strict';
 const DAY=86400000,KEYS=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'],ANGLES=[0,60,90,120,180],norm=x=>(x%360+360)%360,diff=(a,b)=>norm(a-b+180)-180;
 const SOURCES={reception:'https://www.skyscript.co.uk/glossary/reception/',perfection:'https://www.skyscript.co.uk/tobyn3.html',void:'https://www.skyscript.co.uk/voc.html',orbs:'https://www.skyscript.co.uk/aspectorbs.html',geometry:'https://www.astro.com/swisseph/swephprg.htm'};
 function relocated(chart,input){if(!input.relocation)return null;const E=root.JYWestern,r=input.relocation,lat=Number(r.latitude),lon=Number(r.longitude);if(r.latitude==null||r.longitude==null||r.latitude===''||r.longitude===''||!Number.isFinite(lat)||Math.abs(lat)>=90||!Number.isFinite(lon)||Math.abs(lon)>180)throw Error('遷居盤須提供有效的兩個坐標');if(chart.sensitivity.unknownTime)return {status:'unknown-time',houses:null,angles:null,planets:null};const hs=E.houses(chart.input.utc,lat,lon,r.houseSystem||chart.policy.houseSystem),ps=E.planets(chart.input.utc,hs.cusps);return {status:'calculated',utc:chart.input.utc,latitude:lat,longitude:lon,location:String(r.location||'遷居參照地'),houses:hs,planets:ps,aspects:E.aspects(ps,hs,{minor:!!input.minorAspects}),chartRuler:E.LORDS[Math.floor(hs.angles.ASC/30)],sect:E.sect(chart.input.utc,lat,lon),policy:'相同UTC出生瞬間、地心黃經不變；按遷居坐標重算四角十二宮與落宮。不是另造一個出生時刻。'};}
 function timeline(chart,days=30,options={}){
  const E=root.JYWestern;if(!Number.isInteger(days)||days<1||days>366)throw Error('卜卦星象窗須為1至366日');const start=Date.parse(chart.input.utc),end=start+days*DAY,step=DAY/4,cache=new Map(),at=(k,t)=>{const id=k+':'+t;if(!cache.has(id))cache.set(id,options.position?options.position(k,t):E.position(k,t).longitude);return cache.get(id);},events=[],ingresses=[],stations=[];
  const grid=Array.from({length:days*4+1},(_,i)=>start+i*step);
  function zero(a,b,fn){let fa=fn(a);for(let i=0;i<35&&b-a>500;i++){const m=(a+b)/2,fm=fn(m);if(fa*fm<=0)b=m;else {a=m;fa=fm;}}return Math.round((a+b)/2);}
  for(let i=0;i<KEYS.length;i++)for(let j=i+1;j<KEYS.length;j++){const a=KEYS[i],b=KEYS[j];for(const angle of options.angles||ANGLES)for(const oriented of angle===0||angle===180?[angle]:[angle,-angle]){
   const fn=t=>diff(at(b,t)-at(a,t),oriented);let prev=fn(grid[0]);for(let g=1;g<grid.length;g++){const curr=fn(grid[g]);if(prev*curr<=0&&Math.abs(curr-prev)<180){const utc=zero(grid[g-1],grid[g],fn);if(utc>start+500&&(!events.some(e=>e.a===a&&e.b===b&&e.angle===angle&&Math.abs(Date.parse(e.utc)-utc)<1000)))events.push({a,b,angle,utc:new Date(utc).toISOString(),errorDegrees:Math.abs(fn(utc)),longitudes:{[a]:at(a,utc),[b]:at(b,utc)}});}prev=curr;}
  }}
  for(const k of KEYS){for(let g=1;g<grid.length;g++){const a=at(k,grid[g-1]),b=at(k,grid[g]);if(Math.floor(a/30)!==Math.floor(b/30)){const direct=diff(b,a)>0,boundary=norm((Math.floor(a/30)+(direct?1:0))*30),t=zero(grid[g-1],grid[g],t=>diff(at(k,t),boundary));ingresses.push({planet:k,utc:new Date(t).toISOString(),from:Math.floor(a/30),to:Math.floor(b/30),direct,boundary,errorDegrees:Math.abs(diff(at(k,t),boundary))});}}if(['Sun','Moon'].includes(k))continue;
   const speed=t=>diff(at(k,t+DAY/96),at(k,t-DAY/96))/(2/96);for(let g=1;g<grid.length;g++){if(speed(grid[g-1])*speed(grid[g])<0){const t=zero(grid[g-1],grid[g],speed);stations.push({planet:k,utc:new Date(t).toISOString(),longitude:at(k,t),after: speed(t+60000)<0?'retrograde':'direct',speedDegreesPerDay:speed(t)});}}
  }
  events.sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc));ingresses.sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc));stations.sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc));return {start:chart.input.utc,endExclusive:new Date(end).toISOString(),calendarDays:days,events,ingresses,stations,precision:'求根小於0.5秒是數學容差；星曆本身約1角分，時刻解讀按分鐘，不宣稱事件秒準'};
 }
 function moonOrbTimeline(chart,orbs,options={}){
  const E=root.JYWestern,start=Date.parse(chart.input.utc),at=(k,t)=>E.position(k,t).longitude;
  const initial=options.initialSign??Math.floor(at('Moon',start)/30),step=DAY/8,maximum=start+5*DAY;
  function zero(a,b,fn){let fa=fn(a);while(b-a>500){const m=(a+b)/2,f=fn(m);if(fa*f<=0)b=m;else{a=m;fa=f;}}return Math.round((a+b)/2);}
  let ingress=options.ingress||null;
  if(!ingress)for(let a=start;a<maximum;a+=step){const b=Math.min(a+step,maximum),lb=at('Moon',b);if(Math.floor(lb/30)!==initial){const boundary=(initial+1)*30,t=zero(a,b,t=>diff(at('Moon',t),boundary));ingress={utc:new Date(t).toISOString(),from:initial,to:(initial+1)%12,errorDegrees:Math.abs(diff(at('Moon',t),boundary))};break;}}
  if(!ingress)return {status:'moon-ingress-not-found-within-five-days',noApplicationBeforeIngress:null,intervals:[],entries:[]};
  const end=Date.parse(ingress.utc),intervals=[],entries=[];
  for(const planet of KEYS.filter(k=>k!=='Moon'))for(const angle of ANGLES)for(const oriented of angle===0||angle===180?[angle]:[angle,-angle]){
   const moiety=(orbs.Moon+orbs[planet])/2,delta=t=>diff(at(planet,t)-at('Moon',t),oriented),margin=t=>Math.abs(delta(t))-moiety;
   const cuts=[start];let previous=margin(start);
   for(let a=start;a<end;){const b=Math.min(a+step,end),current=margin(b);if(previous*current<0)cuts.push(zero(a,b,margin));a=b;previous=current;}
   cuts.push(end);
   for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1],middle=(a+b)/2;if(margin(middle)>1e-7)continue;
    const nearEntry=a+Math.min(1000,(b-a)/4),change=diff(delta(nearEntry+60000),delta(nearEntry-60000)),applying=delta(nearEntry)*change<0;
    const row={planet,angle,oriented,moiety,fromUTC:new Date(a).toISOString(),endExclusive:new Date(b).toISOString(),insideAtChart:a===start,applyingAtEntry:applying};intervals.push(row);
    if(a>start&&a<end&&applying)entries.push({...row,entryErrorDegrees:Math.abs(margin(a))});
   }
  }
  const currentApplications=[];
  for(const planet of KEYS.filter(k=>k!=='Moon'))for(const angle of ANGLES)for(const oriented of angle===0||angle===180?[angle]:[angle,-angle]){const d=diff(at(planet,start)-at('Moon',start),oriented),change=diff(diff(at(planet,start+60000)-at('Moon',start+60000),oriented),diff(at(planet,start-60000)-at('Moon',start-60000),oriented)),moiety=(orbs.Moon+orbs[planet])/2;if(Math.abs(d)<=moiety&&d*change<0)currentApplications.push({planet,angle,oriented,moiety,orb:Math.abs(d)});}
  entries.sort((a,b)=>Date.parse(a.fromUTC)-Date.parse(b.fromUTC));
  return {version:'20261003moon-orb1',status:'calculated',profile:'HOULDING_2006_APPLICATION_ORB_ENTRY',startUTC:chart.input.utc,nextIngress:ingress,currentApplications,entries,intervals,noApplicationBeforeIngress:currentApplications.length===0&&entries.length===0,outOfAllOrbsAtChart:!intervals.some(i=>i.insideAtChart),source:'https://www.skyscript.co.uk/moon2.html',sourceSection:'When the Moon Translates Light or becomes Void; Schoner Opusculum Astrologicum II Canon XXIII',policy:'七曜五大相位，沿指定行星光圈求進入／退出的實際UTC，換座時刻另求。是否換座前精確成相與是否進入容許度分列；這個具名條件不是所有歷史VOC定義或事件成敗的保證。',precision:'求根0.5秒僅為數學容差，天文模型誤差及月速影響仍按分鐘判讀。'};
 }
 function moonSignCycle(chart,orbs,future=moonOrbTimeline(chart,orbs)){
  const start=Date.parse(chart.input.utc),E=root.JYWestern,cache=new Map(),at=(k,t)=>{const key=k+':'+t;if(!cache.has(key))cache.set(key,E.position(k,t).longitude);return cache.get(key);},sign=Math.floor(at('Moon',start)/30),step=DAY/8;
  function zero(a,b,fn){let fa=fn(a);while(b-a>500){const m=(a+b)/2,f=fn(m);if(fa*f<=0)b=m;else{a=m;fa=f;}}return Math.round((a+b)/2);}
  let entry=Math.abs(diff(at('Moon',start),sign*30))<1e-10?start:null;
  if(entry===null)for(let b=start;b>start-5*DAY;b-=step){const a=b-step;if(Math.floor(at('Moon',a)/30)!==sign){entry=zero(a,b,t=>diff(at('Moon',t),sign*30));break;}}
  if(entry===null||!future.nextIngress)return {status:'moon-sign-boundary-unavailable',sign,entryUTC:null,exitUTC:future.nextIngress?.utc||null,exactEvents:[],profiles:[],policy:'無法取得完整入座／出座界，空亡保持未定。'};
  const end=Date.parse(future.nextIngress.utc),exactEvents=[];
  for(const planet of KEYS.filter(k=>k!=='Moon'))for(const angle of ANGLES)for(const oriented of angle===0||angle===180?[angle]:[angle,-angle]){
   const fn=t=>diff(at(planet,t)-at('Moon',t),oriented);let previous=fn(entry);
   for(let a=entry;a<end;){const b=Math.min(a+step,end),current=fn(b);if(previous*current<=0&&Math.abs(current-previous)<180){const t=zero(a,b,fn);if(t>=entry&&t<end&&!exactEvents.some(e=>e.planet===planet&&e.angle===angle&&Math.abs(Date.parse(e.utc)-t)<1000))exactEvents.push({planet,angle,oriented,utc:new Date(t).toISOString(),phaseAtChart:t>start?'future':'past',errorDegrees:Math.abs(fn(t)),longitudes:{Moon:at('Moon',t),[planet]:at(planet,t)}});}a=b;previous=current;}
  }
  exactEvents.sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc));
  const wholeOrbs=moonOrbTimeline({...chart,input:{...chart.input,utc:new Date(entry).toISOString()}},orbs,{initialSign:sign,ingress:future.nextIngress}),futureExact=exactEvents.filter(e=>Date.parse(e.utc)>start+500),conjunctions=exactEvents.filter(e=>e.angle===0),conjunctionOrbs=wholeOrbs.intervals.filter(e=>e.angle===0);
  const definitions=[
   {id:'ANTIOCHUS_CURRENT_APPLICATION_WITH_SELECTED_ORBS',sourceSection:'Thesaurus1.39',void:future.currentApplications.length===0,evidence:future.currentApplications,policy:'現在不入合相或五大相位；原句沒有唯一度數表，本次明示沿所選Houlding光圈作可算取法。'},
   {id:'SCHONER_APPLICATION_BEFORE_INGRESS',sourceSection:'OpusculumII.CanonXXIII',void:future.noApplicationBeforeIngress,evidence:{current:future.currentApplications,entries:future.entries},policy:'查實際出座前是否已入或將入光圈，不要求出座前精確成相。'},
   {id:'MODERN_EXACT_BEFORE_INGRESS',sourceSection:'Houlding2006對現代教法的區分',void:futureExact.length===0,evidence:futureExact,policy:'從問事瞬間查到真正出座，與使用者選的一般星象窗日數無關。'},
   {id:'AL_BIRUNI_WHOLE_SIGN_CONJUNCTION_EXACT',sourceSection:'BookOfInstruction504',void:conjunctions.length===0,evidence:conjunctions,orbVariant:{void:conjunctionOrbs.length===0,evidence:conjunctionOrbs},policy:'本版把入合相明示解成座內精確合相；光圈接觸異解另列，不把此操作化當唯一原典語義。'},
   {id:'AL_BIRUNI_FERAL_WHOLE_SIGN_WITH_SELECTED_ORBS',sourceSection:'BookOfInstruction505',void:wholeOrbs.intervals.length===0,evidence:wholeOrbs.intervals,exactVariant:{void:exactEvents.length===0,evidence:exactEvents},policy:'查全段入座至出座，包括問事前；明示選定光圈幾何讀法及精確接觸異解。'}
  ];
  return {version:'20261004moon-cycle1',status:'calculated',sign,entryUTC:new Date(entry).toISOString(),exitUTC:future.nextIngress.utc,entryErrorDegrees:Math.abs(diff(at('Moon',entry),sign*30)),exactEvents,futureExact,wholeSignOrbIntervals:wholeOrbs.intervals,profiles:definitions.map(p=>({...p,source:SOURCES.void})),policy:'所有具名取法都用同一實際星曆；入座、出座和精確相位求根。歷史句義或光圈異解分列，空亡不是事件成敗保證。'};
 }
 function horary(chart,input){
  const E=root.JYWestern;if(chart.sensitivity.unknownTime||!chart.houses)return {status:'unknown-clock-no-horary-houses',significators:[],timeline:null};const topic=input.horaryHouse==null?null:Number(input.horaryHouse);if(topic!=null&&(!Number.isInteger(topic)||topic<1||topic>12))throw Error('問事宮須為1至12');
  const orbProfiles={HOULDING_STANDARD:{Sun:15,Moon:12,Mercury:7,Venus:7,Mars:7,Jupiter:9,Saturn:9},HOULDING_WIDE:{Sun:17,Moon:12.5,Mercury:7,Venus:8,Mars:8,Jupiter:12,Saturn:10}},orbProfile=input.horaryOrbProfile||'HOULDING_STANDARD';if(!orbProfiles[orbProfile])throw Error('卜卦行星光圈版本無效');const orbs=orbProfiles[orbProfile];
  const t=timeline(chart,Number(input.horaryDays||30)),historyDays=Number(input.horaryHistoryDays||30),history=root.JYHoraryLight?timeline({...chart,input:{...chart.input,utc:new Date(Date.parse(chart.input.utc)-historyDays*DAY).toISOString()}},historyDays):null,traditionalAspects=[];for(let i=0;i<KEYS.length;i++)for(let j=i+1;j<KEYS.length;j++){const a=KEYS[i],b=KEYS[j],aspect=E.pairAspect(chart.planets[a],chart.planets[b],E.ASPECTS,(orbs[a]+orbs[b])/2);if(aspect)traditionalAspects.push(aspect);}
  const significators=chart.houses.cusps.map((v,i)=>({house:i+1,cusp:v,sign:Math.floor(v/30),lord:E.LORDS[Math.floor(v/30)],placement:chart.planets[E.LORDS[Math.floor(v/30)]]})),receptions=root.JYWesternDignities?root.JYWesternDignities.compute({...chart,aspects:traditionalAspects}):chart.essentialDignities;
  // The same two planets can form several different angles (including
  // mirrored squares) within one window. Keep the full timeline separately.
  const pairs=traditionalAspects.map(a=>{
   const direction=Math.sign(diff(chart.planets[a.b].longitude,chart.planets[a.a].longitude));
   const exactEvents=t.events.filter(e=>e.angle===a.angle&&
     ((e.a===a.a&&e.b===a.b)||(e.a===a.b&&e.b===a.a))&&
     (a.angle===0||a.angle===180||Math.sign(diff(e.longitudes[a.b],e.longitudes[a.a]))===direction));
   return {...a,exactEvents,receptions:receptions?.dignityHosting.filter(r=>[a.a,a.b].includes(r.host)&&[a.a,a.b].includes(r.guest))||[]};
  });
  const moonOrbs=moonOrbTimeline(chart,orbs),moonCycle=moonSignCycle(chart,orbs,moonOrbs),moonIngress=moonOrbs.nextIngress||null,moonFuture=moonCycle.futureExact?.map(e=>({a:'Moon',b:e.planet,angle:e.angle,utc:e.utc,errorDegrees:e.errorDegrees,longitudes:e.longitudes}))||[];
  // Exact-before-ingress is the modern convention; kept distinct from traditional in-orb application.
  const applications=pairs.filter(a=>a.phase==='入相'),currentMoon=applications.filter(a=>a.a==='Moon'||a.b==='Moon'),translations=[],collections=[],denials=[];
  for(const fast of KEYS)for(let i=0;i<KEYS.length;i++)for(let j=i+1;j<KEYS.length;j++){const a=KEYS[i],b=KEYS[j];if([a,b].includes(fast))continue;const pa=pairs.find(x=>[x.a,x.b].includes(fast)&&[x.a,x.b].includes(a)),pb=pairs.find(x=>[x.a,x.b].includes(fast)&&[x.a,x.b].includes(b));if(!pa||!pb)continue;const speed=Math.abs(chart.planets[fast].speed),faster=speed>Math.abs(chart.planets[a].speed)&&speed>Math.abs(chart.planets[b].speed),slower=speed<Math.abs(chart.planets[a].speed)&&speed<Math.abs(chart.planets[b].speed);
   if(faster&&(pa.phase==='出相'&&pb.phase==='入相'||pb.phase==='出相'&&pa.phase==='入相'))translations.push({translator:fast,from:pa.phase==='出相'?a:b,to:pa.phase==='入相'?a:b,departing:pa.phase==='出相'?pa:pb,applying:pa.phase==='入相'?pa:pb,status:'structural-candidate',requirement:'同宮／同座、接納、下一個精確相位與中途干擾再按本次完整資料核對'});
   if(slower&&pa.phase==='入相'&&pb.phase==='入相')collections.push({collector:fast,planets:[a,b],aspects:[pa,pb],status:'structural-candidate',requirement:'接納與中途干擾須合讀；第三者並不等於現實協助者已確定'});
  }
  for(const a of applications){const perfection=a.exactEvents[0],until=perfection?Date.parse(perfection.utc):Date.parse(t.endExclusive),changes=t.ingresses.filter(e=>[a.a,a.b].includes(e.planet)&&Date.parse(e.utc)<until),reversals=t.stations.filter(e=>[a.a,a.b].includes(e.planet)&&Date.parse(e.utc)<until),third=t.events.filter(e=>Date.parse(e.utc)<until&&((e.a===a.a||e.b===a.a)&&e.a!==a.b&&e.b!==a.b||(e.a===a.b||e.b===a.b)&&e.a!==a.a&&e.b!==a.a));denials.push({pair:[a.a,a.b],angle:a.angle,perfection:perfection||null,status:perfection?'exact-within-window':'no-exact-within-window',signChanges:changes,refranationCandidates:reversals,interveningAspects:third,interpretation:'換座、轉向、第三星相位分別列明；不把任何第三星接觸自動宣告禁止／挫敗，不以缺少窗內相位當成永不發生。'});}
  return {version:'20261004horary4',status:'calculated',orbPolicy:{profile:orbProfile,planetaryOrbs:orbs,pairRule:'兩星光圈相加後除二；七曜五大相位均同此容許度',source:SOURCES.orbs},selectedHouse:topic,querent:significators[0],quesited:topic?significators[topic-1]:null,significators,traditionalAspects:pairs,receptions,translationCandidates:translations,collectionCandidates:collections,perfectionAndInterference:denials,lightChecks:root.JYHoraryLight?root.JYHoraryLight.evaluate({...chart,essentialDignities:receptions},pairs,t,history):{status:'module-not-loaded'},denialChecks:root.JYHoraryPerfection?root.JYHoraryPerfection.evaluate(chart,pairs,t):{status:"module-not-loaded",unavailable:["六類具名受阻規則元件未載入"]},moon:{orbEntryBeforeIngress:moonOrbs,wholeSignCycle:moonCycle,nextIngress:moonIngress,exactBeforeIngress:moonFuture,voidExactBeforeIngress:moonCycle.status==='calculated'?!moonFuture.length:null,currentApplyingAspects:currentMoon,traditionalCurrentApplicationStatus:currentMoon.length?'applying-with-selected-chart-orbs':'no-current-application-under-selected-orbs',policy:'按Houlding2004具名光圈表判當前入相，現代換座前無精確相位的空亡另算。forthwith是否允許出相後間隔等歷史釋義另保留，不冒稱單一空亡布林涵蓋全部古典版本。'},timeline:t,sourceAudit:{sources:SOURCES,scope:'指定問事時刻全盤；十二宮主、尊貴接納、實際入出相、星象精確相位／換座／轉向與傳遞／收集結構候選。非全歷史卜卦條款自動斷吉凶。'}};
 }
 root.JYWesternCompletion=Object.freeze({version:'20261004western-completion5',relocated,horary,timeline,moonOrbTimeline,moonSignCycle,sources:SOURCES});
})(typeof window==='undefined'?globalThis:window);
