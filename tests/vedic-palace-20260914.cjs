'use strict';
// 印度與西洋儀式：真實底圖、真實落點（2026-12-23 起由 rite-view 的光追舞台負責）
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name);};
const ctx={console};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(read('JS/rite-view.js'),ctx);
const R=ctx.JYRite;
test('舞台模組載入時不需要 WebGL',()=>{assert(R&&typeof R.sky==='function'&&typeof R.still==='function'&&typeof R.layout==='function');});
test('印度九曜：落點只讀命盤，不改資料；沒有時辰就不擺宮位',()=>{
 const keys=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
 const chart={lagna:{sign:8},planets:Object.fromEntries(keys.map((k,i)=>[k,{longitude:19.123+i*37,sign:i,house:i+1}]))},before=JSON.stringify(chart),m=R.layout('vedic',chart);
 assert.equal(m.planets.length,9);for(const p of m.planets){assert.equal(p.lon,chart.planets[p.k].longitude);assert.equal(p.h,chart.planets[p.k].house);}
 assert.equal(JSON.stringify(chart),before);chart.lagna=null;assert.equal(R.layout('vedic',chart).lagna,null);assert(R.layout('vedic',chart).planets.every(p=>p.h===0));
});
test('西洋黃道儀：上升點在左、黃經逆時針；沒有時辰以牡羊 0° 為左；相近行星分層不重疊',()=>{
 const keys=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
 const lon=[10,12,14,100,150,200,220,280,300,330],chart={planets:Object.fromEntries(keys.map((k,i)=>[k,{longitude:lon[i]}])),houses:{angles:{ASC:10}}},m=R.layout('western',chart);
 assert.equal(m.timed,true);const sun=m.planets.find(p=>p.k==='Sun');assert(sun.uv[0]<.5&&Math.abs(sun.uv[1]-.5)<1e-9,'與上升點同度的行星要在正左');
 const at=p=>(Math.atan2(p.uv[1]-.5,p.uv[0]-.5)*180/Math.PI+360)%360;for(const p of m.planets)assert(Math.abs(((at(p)-(180+p.lon-10)+540+720)%360)-180)<1e-9);
 assert.equal(new Set(m.planets.filter(p=>p.lon<20).map(p=>p.lane)).size,3);
 delete chart.houses;const u=R.layout('western',chart);assert.equal(u.timed,false);assert.equal(u.asc,0);
});
test('光追底圖與快取接在實際入口頁',()=>{
 const html=read('index.html');assert(html.includes('CSS/vedic-palace.css?v='));assert(html.indexOf('CSS/vedic-palace.css')>html.indexOf('CSS/vedic.css'));
 require('postcss').parse(read('CSS/vedic-palace.css'));require('postcss').parse(read('CSS/western.css'));
 for(const f of ['vedic_lit','western_lit','name_lit'])assert(fs.statSync(path.join(root,'assets/hall/rite/'+f+'.webp')).size>40000,f);
 for(const f of ['entry-vedic','entry-western'])assert(fs.statSync(path.join(root,'assets/hall/rite/'+f+'.webp')).size>30000,f);
 for(const f of ['JS/vedic-scene.js','JS/western-scene.js','JS/name-scene.js','JS/gua-scene.js'])assert(!fs.existsSync(path.join(root,f)),f+' 已退役');
 assert.equal(read('sw.js'),read('JS/sw.js'));
});
console.log(JSON.stringify({passed:n}));
