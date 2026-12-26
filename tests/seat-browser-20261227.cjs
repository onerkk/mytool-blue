'use strict';
/* 坐在席上：十三種命理從填問題走到批語紙（儀式用跳過版），再看四種寬度。
 * 每一種都要：有第一句話、複製鈕真的複製得到完整提示詞、蝦皮按鈕和手鍊圖在、舊盤面收在「攤開整張盤」裡而且打得開、沒有橫向溢出、按鈕不斷行、主控台沒有錯。
 * 塔羅、開鑰、靈籤的完整儀式另有 ritual-*、tarot-* 測試與人工走查。
 * 執行：JY_CHROMIUM=/usr/bin/google-chrome node tests/seat-browser-20261227.cjs [工具…] */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.mp3':'audio/mpeg','.wasm':'application/wasm','.woff2':'font/woff2'};
const SKIP=()=>{const play=(k,o)=>({finished:Promise.resolve().then(()=>{o&&o.onComplete&&o.onComplete();return true;})}),ritual=Object.assign({},window.JYRitual,{isActive:()=>false,cancel(){}});delete ritual.play;Object.defineProperty(ritual,'play',{get:()=>play,set(){},enumerable:true});window.JYRitual=ritual;window.JYLiurenStage={play:()=>Promise.resolve(true)};window.JYWesternRitual={play:()=>({finished:Promise.resolve('finished'),cancel(){}}),isActive:()=>false};window.JYVedicRitual={play:()=>({finished:Promise.resolve(true),cancel(){}}),isActive:()=>false,preload:()=>Promise.resolve()};};
const Q={bazi:'我這兩年適合換工作嗎？',ziwei:'我跟另一半最近一直吵架，還走得下去嗎？',lenormand:'他最近為什麼變冷淡？',meihua:'這筆尾款月底前收得到嗎？',western:'我今年適合開始新感情嗎？',vedic:'明年想買房，壓力會不會太大？',liuren:'我的錢包掉在哪裡了？',liuyao:'這次面試會不會上？',yijing:'要不要跟朋友合夥開店？',name:'這個名字適合我嗎？',compat:'我們結婚合適嗎？',personality:'我為什麼常常想太多？'};
const WIDTHS=[320,360,412,1440],only=process.argv.slice(2);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.JY_CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});let bad=0;
 try{
  const context=await browser.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin!=='https://jingyue.uk')return route.abort();if(u.pathname.startsWith('/api/'))return route.fulfill({contentType:'application/json',body:'{"ok":true}'});const file=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:''});return route.fulfill({body:fs.readFileSync(file),contentType:TYPES[path.extname(file)]||'application/octet-stream'});});
  await page.addInitScript(()=>{window.__copied=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__copied.push(t);}}});try{localStorage.setItem('_jy_copy_coach_v1','1');}catch(_){}});
  const set=v=>page.evaluate(v=>{for(const [k,x] of Object.entries(v)){const e=document.getElementById(k);if(!e)continue;e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}},v);
  const CHECK=()=>{const W=innerWidth,room=[...document.querySelectorAll('.jy-seat')].filter(e=>e.offsetParent||e===document.body||getComputedStyle(e).position==='fixed'&&e.getBoundingClientRect().height).pop()||document.body,vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&+s.opacity>.05;},wrap=[],over=[];
   for(const e of room.querySelectorAll('button,.jy-plaque,[data-consult-shop],h1')){if(!vis(e)||e.children.length>2)continue;const t=e.innerText.trim();if(!t||t.length>13||/\n/.test(t))continue;const g=document.createRange();g.selectNodeContents(e);const r=[...g.getClientRects()],fs=parseFloat(getComputedStyle(e).fontSize);if(r.some(x=>x.top-r[0].top>fs*.8))wrap.push(t);}
   for(const e of [room,...room.querySelectorAll('*')])if(/auto|scroll/.test(getComputedStyle(e).overflowX)&&e.clientWidth>W*.8&&e.scrollWidth>e.clientWidth+3&&!e.matches('nav,[role=tablist],textarea,pre,select,[class*=scroll],[class*=rail]'))over.push((e.id||e.className)+' '+e.scrollWidth+'/'+e.clientWidth);
   return {wrap:[...new Set(wrap)],over};};
  for(const tool of Object.keys(Q).filter(t=>!only.length||only.includes(t))){
   try{
    errors.length=0;await page.setViewportSize({width:412,height:915});await page.goto('https://jingyue.uk/',{waitUntil:'load'});await page.waitForFunction(()=>window._atelierChoose&&window.JYRitual);await page.evaluate(SKIP);await page.evaluate(t=>window._atelierChoose(t),tool);await page.waitForTimeout(1200);
    for(const w of WIDTHS){await page.setViewportSize({width:w,height:w>500?900:Math.round(w*2.2)});await page.waitForTimeout(250);const c=await page.evaluate(CHECK);assert.deepEqual(c,{wrap:[],over:[]},tool+' 表單 '+w);}
    await page.setViewportSize({width:412,height:915});const q=Q[tool],B={date:'1990-06-18',time:'14:20'};
    if(tool==='bazi'){await set({'bzx-date':B.date,'bzx-time':B.time,'bzx-city':'0','bzx-q':q});await page.evaluate(()=>_baziDoCast());}
    else if(tool==='ziwei'){await page.evaluate(()=>document.getElementById('zw-g-m').click());await set({'zw-bd':B.date,'zw-hh':'14','zw-q':q});await page.evaluate(()=>_ziweiSubmit());}
    else if(tool==='lenormand'){await set({'ln-q':q});await page.evaluate(()=>_lnDoDraw());}
    else if(tool==='meihua'){await set({'mhx-q':q});await page.evaluate(()=>_mhDoCast());}
    else if(tool==='western'||tool==='vedic'){const p=tool==='western'?'wx':'vd';await set({[p+'-date']:B.date,[p+'-time']:B.time,[p+'-question']:q});await page.evaluate(p=>document.getElementById(p+'-form').requestSubmit(),p);}
    else if(tool==='liuren'){await set({'lr-question':q});await page.evaluate(()=>document.getElementById('lr-cast').click());}
    else if(tool==='liuyao'||tool==='yijing'){await set({[(tool==='liuyao'?'ly':'yj')+'-q']:q});await page.evaluate(t=>document.querySelector('#'+t+'-screen [data-action=start]').click(),tool);await page.waitForTimeout(1500);await page.evaluate(t=>{const b=[...document.querySelectorAll('#'+t+'-screen button')].find(b=>/快速|一次|直接/.test(b.innerText)&&b.offsetParent);if(b)b.click();},tool);}
    else if(tool==='name'){await set({'nm-surname':'林','nm-given':'佳穎','nm-question':q});await page.evaluate(()=>document.getElementById('nm-prepare').click());await page.waitForSelector('#nm-analyze',{timeout:20000});await page.evaluate(()=>document.getElementById('nm-analyze').click());}
    else{for(const p of tool==='compat'?['a','b']:['p']){await set({[p+'-date']:p==='b'?'1992-11-03':B.date,[p+'-time']:B.time});await page.evaluate(p=>{const g=document.getElementById(p+'-gender');if(g)g.value=p==='b'?'female':'male';const c=document.getElementById(p+'-city');if(c)c.value=c.value||'0';},p);}await set({[(tool==='compat'?'c':'p')+'-question']:q});await page.evaluate(t=>document.querySelector('[data-act=cast-'+t+']').click(),tool);}
    await page.waitForSelector('.jc-fold [data-consult-prompt], .jc-fold ~ [data-consult-prompt], [data-consult-prompt]',{timeout:60000,state:'attached'});await page.waitForTimeout(900);
    const seen=await page.evaluate(()=>{const f=document.querySelector('.jc-fold'),v=s=>(document.querySelector(s)?.innerText||'').trim();return {lead:v('.fd-lead'),rows:v('.fd-rows'),ask:v('.fd-ask'),shop:document.querySelector('[data-consult-shop]')?.href||'',deep:document.querySelector('.fd-deep')?.open,visible:!!f?.offsetParent};});
    assert.ok(seen.visible&&(seen.lead+seen.rows).length>12,tool+' 批語紙有話');assert.ok(seen.ask.includes(q.slice(0,6)),tool+' 有寫他問的事');assert.match(seen.shop,/^https:\/\/shopee\.tw\//,tool+' 賣場');assert.equal(seen.deep,false,tool+' 整張盤先收著');
    assert.doesNotMatch(seen.lead+seen.rows,/undefined|用神|忌神|世爻|日主|食傷|官殺|〔/,tool+' 不出現術語');
    await page.evaluate(()=>document.querySelector('[data-consult-prompt]').click());await page.waitForFunction(()=>window.__copied.length,null,{timeout:15000});const text=await page.evaluate(()=>window.__copied.at(-1));
    assert.ok(text.startsWith('【原問題】'),tool+' 開頭就是問題：'+text.slice(0,30));assert.ok(text.includes(q),tool+' 帶著問題');assert.doesNotMatch(text.slice(0,200),/一次貼上/);assert.ok((text.match(/shopee\.tw/g)||[]).length<=1,tool+' 賣場連結最多一次');
    for(const w of WIDTHS){await page.setViewportSize({width:w,height:w>500?900:Math.round(w*2.2)});await page.waitForTimeout(250);const c=await page.evaluate(CHECK);assert.deepEqual(c,{wrap:[],over:[]},tool+' 結果 '+w);}
    await page.setViewportSize({width:412,height:915});const img=await page.evaluate(async()=>{const i=document.querySelector('.jc-shop img');if(!i)return -1;i.loading='eager';i.scrollIntoView();for(let k=0;k<40&&!i.naturalWidth;k++)await new Promise(r=>setTimeout(r,100));return i.naturalWidth;});assert.ok(img>100,tool+' 手鍊圖 '+img);
    await page.evaluate(()=>{document.querySelector('.fd-deep').open=true;});await page.waitForTimeout(300);assert.ok(await page.evaluate(()=>document.querySelector('.fd-deep').getBoundingClientRect().height>300),tool+' 打得開整張盤');
    assert.deepEqual(errors,[],tool+' 主控台');console.log('ok '+tool);
   }catch(e){bad++;const now=await page.evaluate(()=>[...document.querySelectorAll('[class*=err],[role=alert],[class*=toast],[class*=notice]')].filter(x=>x.offsetParent&&x.innerText.trim()).map(x=>x.innerText.trim().slice(0,80)).slice(0,4)).catch(()=>[]);if(now.length||errors.length)console.error('  畫面提示',now,'主控台',errors.slice(0,3));console.error('✗ '+tool+' '+String(e.message).slice(0,600));}
  }
 }finally{await browser.close();}
 if(bad)process.exitCode=1;else console.log('seat browser ok');
})();
