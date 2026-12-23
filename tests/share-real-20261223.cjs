'use strict';
/* 分享卡實景版：邀請卡列出實際十五席；每張單項卡以真實器物為底，並寫出使用者這次的結果；
 * 沒有 WebGL 時退回同一席的光追照片，連照片也沒有才回到設計稿。 */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'..');const R=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const sc=R('JS/share-card.js');let passed=0;const ok=n=>{passed++;console.log('PASS '+n);};
function ctx2d(rec){const base={font:'20px serif',measureText:s=>({width:Array.from(String(s)).length*parseFloat((base.font.match(/(\d+(?:\.\d+)?)px/)||[0,20])[1])}),fillText:(s,x,y)=>{assert(Number.isFinite(x)&&Number.isFinite(y),'座標必須是數字：'+s);rec.text.push({s:String(s),x,y});},drawImage:im=>rec.images.push(String(im&&im.src||(im&&im._rec?'canvas':''))),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})};
  return new Proxy(base,{get:(o,k)=>k in o?o[k]:(typeof k==='string'?()=>{}:undefined),set:(o,k,v)=>{o[k]=v;return true;}});}
function sandbox(rite,miss){class Img{constructor(){this.width=this.naturalWidth=400;this.height=this.naturalHeight=600;}set src(v){this._s=v;queueMicrotask(()=>{if(miss&&miss.test(v))this.onerror&&this.onerror();else this.onload&&this.onload();});}get src(){return this._s;}}
  const ctx={Image:Img,URL,console,Promise,setTimeout,clearTimeout,queueMicrotask,location:{origin:'https://preview.invalid'},navigator:{},fetch:u=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(R(String(u).replace('https://preview.invalid/','').split('?')[0])))}),
    document:{baseURI:'https://preview.invalid/',currentScript:{src:'https://preview.invalid/JS/share-card.js'},fonts:null,createElement:()=>{const rec={text:[],images:[]};return {_rec:rec,width:0,height:0,getContext:()=>ctx2d(rec),toBlob:cb=>cb(null)};}}};
  if(rite)ctx.JYRite=rite;ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);vm.runInContext(R('JS/method-catalog.js'),ctx);vm.runInContext(sc,ctx);return ctx;}
const calls=[],live={able:()=>true,still:(kind,opts,w,h)=>{calls.push({kind,opts:JSON.parse(JSON.stringify(opts)),w,h});return Promise.resolve({_rec:1,src:'live:'+kind,width:w,height:h});}};
const cal={monthBranch:'戌',day:'辛未',voidBranches:['戌','亥']},gua={calendar:cal,original:{palace:{name:'離'}},records:[{coins:['back','front','back'],value:8},{coins:['back','back','back'],value:9}],reading:{selections:[{role:'本卦',hexagram:'未濟',label:'九四',text:'貞吉，悔亡。'}]}};
const cases={
  name:[{chars:[{char:'陳',stroke:16},{char:'弘',stroke:5}],grids:[{role:'天格',num:17,element:'金',level:'偏利'}],sancai:{config:'金木火',level:'凶'}},['陳 16畫','天格','金木火'],'name'],
  liuren:[{pillarLine:'年 丙午　時 甲子',monthGeneral:'寅',hourBranch:'子',courses:[{upper:'未',lower:'辛',general:'天后'},{upper:'辰',lower:'未',general:'朱雀'},{upper:'辰',lower:'未',general:'朱雀'},{upper:'丑',lower:'辰',general:'青龍'}],transmissions:[{role:'初傳',branch:'亥',general:'白虎',kinship:'子孫'}]},['亥・白虎・子孫'],'liuren'],
  meihua:[{cards:[{name:'山風蠱',pos:'本卦',lines:[0,1,1,0,0,1],dong:1},{name:'雷澤歸妹',pos:'互卦',lines:[1,1,0,1,0,0]}]},['山風蠱','雷澤歸妹'],'meihua'],
  ziwei:[{palaces:[{branch:'辰',name:'命宮',star:'貪狼',stars:['貪狼']}],info:'木三局'},['貪狼','木三局'],'ziwei'],
  bazi:[{pillars:[{label:'年柱',gan:'己',zhi:'巳'},{label:'月柱',gan:'丙',zhi:'子'},{label:'日柱',gan:'丙',zhi:'寅'},{label:'時柱',gan:'',zhi:'',pending:true}],dayMaster:'丙（火行）',yongShen:'確認時辰後判定',dayun:'確認時辰後計算'},['丙（火行）','確認時辰後判定'],'bazi'],
  baziCompatibility:[{scenario:'婚戀 / 婚姻',nameA:'甲',nameB:'乙',pillarsA:'己巳 丙子',pillarsB:'庚午 戊子',dayPillars:'丙寅 × 辛未'},['婚戀 / 婚姻','丙寅 × 辛未'],'compat'],
  tarot:[{spread:'三牌陣',cards:[{name:'太陽',pos:'基礎',img:'x.webp'},{name:'月亮',pos:'現在',img:'y.webp',reversed:true,sourceProfile:'rws_reversals'}]},['太陽','月亮（逆）'],'spread'],
  lenormand:[{spread:'五張線',cards:[{name:'騎士',pos:'第1張',img:'y.webp'}]},['騎士'],'spread'],
  ootk:[{layers:[{label:'第一層',cards:'聖杯侍者、魔術師',faces:['a.webp','b.webp']},{label:'第二層',cards:'太陽',faces:['c.webp']}]},['聖杯侍者、魔術師','太陽'],'spread'],
  liuyao:[{cards:[{name:'火水未濟',lines:[0,1,0,1,0,1]}],gua},['火水未濟','辛未'],'spread'],
  yijing:[{method:'yarrow',cards:[{name:'地水師',lines:[0,1,0,0,0,0],moving:[3]}],gua},['地水師'],'share-yarrow.webp'],
  oracle:[{number:9,numberLabel:'第九籤',ganzhi:'乙巳',poem:'龍虎相隨在深山\n君爾何須背後看'},['第九籤','乙巳'],'share-oracle.webp']};
(async()=>{
  const A=sandbox(live).JYShareCard,inv=await A.render('invite',{},{scale:1}),cat=sandbox(live).JYMethodCatalog;
  const cards=inv._rec.images.filter(s=>/assets\/hall\/card-/.test(s)).map(s=>s.match(/card-(\w+)\.webp/)[1]);
  assert.equal(cards.length,15);assert.equal(new Set(cards).size,15);for(const m of cat)assert(cards.includes(m[0]),m[0]+' 在邀請卡上');assert(cards.includes('personality'));
  for(const k of cards)assert(fs.existsSync(path.join(ROOT,'assets/hall/card-'+k+'.webp')),k+' 器物圖');
  const html=R('index.html');assert(html.includes('十五種探索方式'));assert(/assets\/share\/invite-15\.jpg/.test(html)&&!/十二種探索/.test(html));assert(fs.statSync(path.join(ROOT,'assets/share/invite-15.jpg')).size>2e5);ok('邀請卡是實際的十五席');
  for(const [type,[data,expect,shot]] of Object.entries(cases)){calls.length=0;const cv=await A.render(type,Object.assign({question:'測試問題'},data),{scale:1}),rec=cv._rec,all=rec.text.map(t=>t.s).join('|');
    if(/webp$/.test(shot)){assert(rec.images[0].includes(shot),type+' 底圖');assert(fs.statSync(path.join(ROOT,'assets/hall/stage',shot)).size>20000);}else{assert.equal(calls.length,1,type+' 畫一次實景');assert.equal(calls[0].kind,shot);assert.equal(rec.images[0],'live:'+shot,type+' 實景在最底層');}
    for(const s of expect)assert(all.includes(s)||type==='oracle'&&Array.from(s).every(ch=>all.includes(ch)),type+' 寫出 '+s+' — '+all.slice(0,300));assert(/測試問題/.test(all)||type==='bazi',type+' 帶出問題');
    assert(rec.text.every(t=>t.y<1350&&t.x>=0&&t.x<=1080),type+' 文字都在卡片內');}
  ok('十二種單項卡用實景與本次結果');
  calls.length=0;await A.render('tarot',Object.assign({question:'q'},cases.tarot[0]),{scale:1});assert.deepEqual(calls[0].opts.cards.map(c=>c.rev),[false,true],'逆位的牌真的倒過來');
  calls.length=0;await A.render('liuyao',Object.assign({question:'q'},cases.liuyao[0]),{scale:1});assert.deepEqual(calls[0].opts.coins,[true,true,true],'銅錢是最後一爻實際的正反面');
  calls.length=0;await A.render('ootk',Object.assign({question:'q'},cases.ootk[0]),{scale:1});assert.deepEqual(calls[0].opts.cards.map(c=>c.img),['a.webp','b.webp','c.webp']);assert.equal(calls[0].opts.at.length,3);
  calls.length=0;await A.render('name',Object.assign({question:'q',showPersonal:false},cases.name[0]),{scale:1});assert(!JSON.stringify(calls[0].opts).includes('陳'),'隱藏姓名時，書案上也不能寫出姓名');ok('正逆位、銅錢正反、五輪牌、隱私');
  const off=sandbox({able:()=>false,still:()=>{throw new Error('不該呼叫');}}).JYShareCard;for(const [type,[data]] of Object.entries(cases)){if(type==='yijing'||type==='oracle')continue;const cv=await off.render(type,Object.assign({question:'q'},data),{scale:1});assert(/assets\/hall\/bay-\d+\.webp/.test(cv._rec.images[0]),type+' 沒有 WebGL 時用同一席的照片');}ok('沒有 WebGL 退回照片');
  const none=sandbox({able:()=>false},/assets\/hall\//).JYShareCard,t=await none.render('bazi',Object.assign({question:'q'},cases.bazi[0]),{scale:1});assert(t._rec.images.some(s=>s.includes('assets/share/tpl/')),'照片也載不到才回到設計稿');ok('最後一層退路');
  console.log(JSON.stringify({passed}));
})().catch(e=>{console.error(e);process.exit(1);});
