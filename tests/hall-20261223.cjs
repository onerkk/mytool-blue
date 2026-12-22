// 月下命館與光追儀式：席位、素材、鏡頭常數、月相
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..'),R=f=>fs.readFileSync(path.join(root,f),'utf8');
const el=()=>({getContext:()=>null,style:{},classList:{add(){},remove(){},contains:()=>false},setAttribute(){},appendChild(){}});
const doc={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,createElement:el,addEventListener(){},documentElement:el(),body:el(),readyState:'complete',hidden:false};
const w={document:doc,addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},navigator:{},innerWidth:412,innerHeight:880,matchMedia:()=>({matches:false}),console,Math,Date,Number,String,Object,Array,Promise,JSON,Float32Array,Uint8Array};w.window=w;w.globalThis=w;
vm.createContext(w);vm.runInContext(R('JS/method-catalog.js'),w);vm.runInContext(R('JS/hall.js'),w);vm.runInContext(R('JS/rite-view.js'),w);
// 1. 十五席與公開目錄一一對應
const bays=[...w.JYHall.bays].filter(Boolean),cat=[...w.JYMethodCatalog].map(m=>m[0]).concat('personality');
assert.deepStrictEqual([...bays].sort(),[...cat].sort(),'席位要和工具目錄一致');assert.equal(new Set(bays).size,15);
const choose=R('JS/atelier-ui.js');for(const t of bays)assert.ok(choose.includes(t),'_atelierChoose 認得 '+t);
// 2. 素材齊全、大小合理
const need=['gate-m','gate-w','gate-open','dim','lit-0','lit-1','lit-2','lit-3','moon'].concat(bays.map(t=>'card-'+t),bays.map((_,i)=>'bay-'+(i+1)));
let first=0;for(const n of need){const f=path.join(root,'assets/hall',n+'.webp');assert.ok(fs.existsSync(f),'缺少 '+n);if(/^(gate-m|gate-open|moon|dim|lit)/.test(n))first+=fs.statSync(f).size;}
assert.ok(first<1700*1024,'手機進大廳的下載量要小於 1.7MB，現在 '+Math.round(first/1024)+'KB');
// 3. 鏡頭常數與算圖腳本一致（不一致時門與大廳會錯位）
const hall=R('JS/hall.js'),room=R('tools/hall-render/room.py'),gate=R('tools/hall-render/gate.py'),pano=R('tools/hall-render/pano.py');
assert.ok(/EYE=1\.55,YG=6\.78,DOOR=1\.12/.test(hall)&&/z=1\.55\)/.test(room)&&/GW,GH=1\.12/.test(gate)&&/\(0,6\.78,-\.45\)/.test(pano));
assert.ok(/vf=44,loc=\(0,-12\.2,1\.25\),to=\(0,0,3\.55\)/.test(gate),'門口鏡頭');
const names=room.match(/names=\{([^}]*)\}/)[1].split(',').map(x=>x.split(':'));for(const [k,v] of names)assert.equal(w.JYHall.bays[+k]||'door',v.replace(/'/g,''),'第 '+k+' 席');
// 4. 儀式素材與 META
for(const k of ['ziwei','meihua','bazi','compat','liuren']){assert.ok(w.JYRite.has(k),'META 缺 '+k);assert.ok(fs.existsSync(path.join(root,'assets/hall/rite',k+'_lit.webp')),k);}
const meta=JSON.parse(R('JS/rite-view.js').match(/\/\*META\*\/([\s\S]*?)\/\*END\*\//)[1]);for(const k in meta)for(const c in meta[k].crops)assert.ok(fs.existsSync(path.join(root,'assets/hall/rite',`${k}_${c}.webp`)),k+'_'+c);
assert.equal(Object.keys(meta.meihua.crops).length,12,'六爻陰陽共十二種零件');assert.equal(Object.keys(meta.compat.crops).length,8);assert.equal(Object.keys(meta.liuren.crops).length,7);
// 5. 月相：對照已知的朔望時刻（誤差 8 小時內）
const m=(s)=>w.JYHall.moon(new Date(s));
for(const s of ['2026-12-24T01:28Z','2024-02-24T12:30Z','2025-03-14T06:55Z'])assert.ok(m(s).lit>.985,'滿月 '+s+' '+m(s).lit);
for(const s of ['2026-12-09T00:52Z','2024-04-08T18:21Z','2025-03-29T10:58Z'])assert.ok(m(s).lit<.012,'新月 '+s+' '+m(s).lit);
assert.ok(Math.abs(m('2024-04-15T19:13Z').lit-.5)<.04&&m('2024-04-15T19:13Z').waxing,'上弦');assert.ok(Math.abs(m('2024-05-01T11:27Z').lit-.5)<.04&&!m('2024-05-01T11:27Z').waxing,'下弦');
// 6. 授權檔列出每一件 CC BY 掃描
const lic=R('assets/hall/THIRD-PARTY.md');assert.ok((lic.match(/CC BY 4\.0，<https:\/\/sketchfab/g)||[]).length>=6);
console.log('hall ok',Math.round(first/1024)+'KB');
