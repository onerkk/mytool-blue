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
for(const k of ['ziwei','meihua','bazi','compat','liuren','western','vedic','name']){assert.ok(w.JYRite.has(k),'META 缺 '+k);assert.ok(fs.existsSync(path.join(root,'assets/hall/rite',k+'_lit.webp')),k);}
const meta=JSON.parse(R('JS/rite-view.js').match(/\/\*META\*\/([\s\S]*?)\/\*END\*\//)[1]);for(const k in meta)for(const c in meta[k].crops)assert.ok(fs.existsSync(path.join(root,'assets/hall/rite',`${k}_${c}.webp`)),k+'_'+c);
assert.equal(Object.keys(meta.meihua.crops).length,12,'六爻陰陽共十二種零件');assert.equal(Object.keys(meta.compat.crops).length,8);assert.equal(Object.keys(meta.liuren.crops).length,7);
// 4b. 牌桌、供桌、銅錢盤、蓍草席：每個場景的底圖都在，版本雜湊等於檔案內容（換了圖一定會更新快取）
const crypto=require('crypto'),sm=R('JS/real-stage-meta.mjs'),SM=JSON.parse(sm.match(/META=(\{[\s\S]*\});?/)[1]),md=f=>crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0,8);
assert.deepStrictEqual(Object.keys(SM).sort(),['coins','lenormand','ootk','oracle','tarot','yarrow']);let table=0;
for(const k in SM){assert.ok(SM[k].files.A,k+' 主機位');for(const n in SM[k].files){const f=path.join(root,'assets/hall/stage',k+'_'+n+'.webp');assert.ok(fs.existsSync(f),k+'_'+n);assert.equal(SM[k].files[n],md(f),k+'_'+n+' 雜湊');assert.ok(fs.statSync(f).size<420*1024,k+'_'+n+' 太大');}table=Math.max(table,fs.statSync(path.join(root,'assets/hall/stage',k+'_A.webp')).size);}
for(const f of ['env.hdr','coin_f.webp','coin_b.webp','coin_fn.webp','coin_bn.webp','coin_top_f.webp','coin_top_b.webp','coin_lay_f.webp','coin_lay_b.webp','share-oracle.webp','share-yarrow.webp'])assert.ok(fs.existsSync(path.join(root,'assets/hall/stage',f)),f);
// 4c. 收場時主動釋放 WebGL 不算故障：否則雷諾曼、開鑰演完會再補播舊過場
assert.ok(/webglcontextlost',e=>\{if\(dead\)return;/.test(R('JS/real-stage.mjs')));assert.ok(/onLost\(function\(\)\{if\(S\.closed\)return;/.test(R('JS/tarot-stage.js')));
// 代抽與手點不能把兩張牌放到同一格
{const ts=R('JS/tarot-stage.js');assert.ok(/onPick:function\(p,c\)\{if\(!S\.auto\)onPick/.test(ts)&&/if\(S\.busy\)return later\(next,90\)/.test(ts)&&!/S\.busy=false;onPick/.test(ts));}
// 4d. 開鑰五次操作：牌桌只讀引擎算好的結果；十二宮第一宮在左、第四宮在下、第十宮在上
const tu=R('JS/tarot_upgrade.js'),ot=tu.slice(tu.indexOf('function runStageOnTable'),tu.indexOf('★ 階段儀式總控'));assert.ok(ot.length>4000);for(const k of ['op.piles','op.activeHouse','op.activeSign','op.activeSephirah','op.countingPath','op.pairs','op.activeCards'])assert.ok(ot.includes(k),k);assert.ok(!/Math\.random|shuffleDeck/.test(ot));
{const at=i=>{const a=(195+i*30)*Math.PI/180;return [Math.cos(a),.72-1.62*Math.sin(a)];};assert.ok(/ring\(195,HZ\)/.test(ot)&&/from\+i\*30/.test(ot));assert.ok(at(0)[0]<-.9);assert.ok(at(3)[1]>2);assert.ok(at(6)[0]>.9);assert.ok(at(9)[1]<-.7);}
// 5. 月相：對照已知的朔望時刻（誤差 8 小時內）
const m=(s)=>w.JYHall.moon(new Date(s));
for(const s of ['2026-12-24T01:28Z','2024-02-24T12:30Z','2025-03-14T06:55Z'])assert.ok(m(s).lit>.985,'滿月 '+s+' '+m(s).lit);
for(const s of ['2026-12-09T00:52Z','2024-04-08T18:21Z','2025-03-29T10:58Z'])assert.ok(m(s).lit<.012,'新月 '+s+' '+m(s).lit);
assert.ok(Math.abs(m('2024-04-15T19:13Z').lit-.5)<.04&&m('2024-04-15T19:13Z').waxing,'上弦');assert.ok(Math.abs(m('2024-05-01T11:27Z').lit-.5)<.04&&!m('2024-05-01T11:27Z').waxing,'下弦');
// 6. 授權檔列出每一件 CC BY 掃描
const lic=R('assets/hall/THIRD-PARTY.md');assert.ok((lic.match(/CC BY 4\.0，<https:\/\/sketchfab/g)||[]).length>=14);
console.log('hall ok',Math.round(first/1024)+'KB');
