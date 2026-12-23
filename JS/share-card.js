/*! 靜月之光 · Moon Atelier share cards v4.2.0 / 20261011brightbacks1
 * Twelve result/invitation renderers; decorative art never substitutes live data.
 * Golden Dawn Book T：牌面物理方向不建立固定逆位字典；RWS 保留實際逆位。
 * Public API: open, close, render (async), download; legacy _draw remains available.
 */
(function () {
  'use strict';
  if (window.JYShareCard && window.JYShareCard.version === '5.0.0') return;
  var W=1080, H=1350, SCALE=2, SB=1, INK='#090f19', GOLD='#eed299', WHITE='#f7f1e6', MUTED='#b1b6c0';
  var SERIF='"Noto Serif TC","Songti TC","PMingLiU",serif';
  var SANS='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  var script=document.currentScript;
  var BASE=new URL('../',script&&script.src?script.src:new URL('JS/share-card.js',document.baseURI).href).href;
  var QR_SRC='data:image/png;base64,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';
  var HERO=BASE+'assets/share/moon-atelier-bright-20261011.webp';
  var CARD_BACK={tarot:BASE+'assets/cards/bright-20261011/tarot/back.webp',lenormand:BASE+'assets/cards/bright-20261011/lenormand/back.webp'};
  var cache=Object.create(null), active=null, serial=0;
  var THEMES={
    invite:{name:'月光邀請',en:'AN INVITATION TO YOURSELF',title:'為心裡的問號，',sub:'找到下一步的光。',accent:'#dfba75',rgb:'223,186,117',deep:'#263752',motif:'moon'},
    tarot:{name:'塔羅牌陣',en:'TAROT / YOUR MOMENT',title:'此刻，牌為你展開',sub:'從一張牌，靠近真正的問題。',accent:'#c8afff',rgb:'200,175,255',deep:'#343054',motif:'tarot'},
    ootk:{name:'開鑰之法',en:'OPENING OF THE KEY',title:'向內，再深一層',sub:'沿著已完成的操作，整理問題的脈絡。',accent:'#b9cdfb',rgb:'185,205,251',deep:'#263d62',motif:'key'},
    lenormand:{name:'雷諾曼',en:'PETIT LENORMAND',title:'讓線索，連成故事',sub:'看見生活裡值得留意的連結。',accent:'#9dd4c0',rgb:'157,212,192',deep:'#1e4847',motif:'clover'},
    bazi:{name:'八字四柱',en:'BA ZI / PERSONAL CHART',title:'讀懂自己的節奏',sub:'四柱之間，尋找能發揮的方向。',accent:'#e3b382',rgb:'227,179,130',deep:'#49382d',motif:'pillars'},
    baziCompatibility:{name:'雙人合盤',en:'TWO LIVES / ONE CONNECTION',title:'靠近，也理解彼此',sub:'看見支持，理解需要磨合的地方。',accent:'#e5afb9',rgb:'229,175,185',deep:'#4e3041',motif:'pair'},
    baziPersonality:{name:'五軸人格',en:'FIVE AXES / SELF EXPLORATION',title:'你的模樣，不只一面',sub:'看見優勢，也接住不同狀態的自己。',accent:'#99cee3',rgb:'153,206,227',deep:'#244458',motif:'prism'},
    ziwei:{name:'紫微斗數',en:'ZI WEI / TWELVE PALACES',title:'展開你的人生星圖',sub:'從十二宮，梳理眼前的人生課題。',accent:'#cbb8ed',rgb:'203,184,237',deep:'#3e335d',motif:'orbit'},
    meihua:{name:'梅花易數',en:'MEI HUA / THE CHANGING MOMENT',title:'變化裡，自有線索',sub:'本、互、變之間，看見轉折的條件。',accent:'#b8d5b1',rgb:'184,213,177',deep:'#304b3d',motif:'yin'},
    liuyao:{name:'六爻占卜',en:'LIU YAO / THE CHAMBER OF CHANGE',title:'一事一卦，靜觀其變',sub:'從世應與動變，看清進退的條件。',accent:'#9ccdbc',rgb:'156,205,188',deep:'#213f42',motif:'yin'},
    yijing:{name:'易經占卜',en:'I CHING / THE BOOK OF CHANGES',title:'在變化中，找到分寸',sub:'讓古老的卦爻辭，照見此刻的處境。',accent:'#dfbf8e',rgb:'223,191,142',deep:'#493b2a',motif:'scroll'},
    vedic:{name:'印度占星',en:'JYOTISHA / JANMA KUNDALI',title:'讓星圖，照見自己的節奏',sub:'本命星圖 · D1 Rāśi',accent:'#e5c28b',rgb:'229,194,139',deep:'#235451',motif:'orbit'},
    western:{name:'西洋占星',en:'ASTROLOGY / YOUR CELESTIAL SIGNATURE',title:'在星辰之間，認識自己',sub:'本命星圖 · Natal Chart',accent:'#c5cff5',rgb:'197,207,245',deep:'#304066',motif:'orbit'},
    oracle:{name:'靜月靈籤',en:'SACRED VERSE / A QUIET MOMENT',title:'給此刻，一句提醒',sub:'靜下心，讀懂籤詩留給你的話。',accent:'#e4b092',rgb:'228,176,146',deep:'#55322e',motif:'lot'},
    name:{name:'姓名學',en:'NAME / FIVE GRIDS',title:'名字裡的節奏',sub:'五格三才，看見名字的結構。',accent:'#e6c79a',rgb:'230,199,154',deep:'#4a3a28',motif:'scroll',glyph:'名'},
    liuren:{name:'大六壬',en:'DA LIU REN / HEAVEN AND EARTH',title:'天地有序，觀其變',sub:'四課三傳，看見事情的來去。',accent:'#a9c4e8',rgb:'169,196,232',deep:'#27395a',motif:'orbit'}
  };
  function str(v){return v==null?'':String(v);}
  function arr(v){return Array.isArray(v)?v:[];}
  function rgba(t,a){return 'rgba('+t.rgb+','+a+')';}
  function font(size,weight,serif){return (weight||400)+' '+size+'px '+(serif?SERIF:SANS);}
  function rr(c,x,y,w,h,r){r=Math.max(0,Math.min(r||0,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  function line(c,x,y,xx,yy,color,width){c.save();c.strokeStyle=color;c.lineWidth=width||1;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();c.restore();}
  function star(c,x,y,r,col){c.save();c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();c.restore();}
  function text(c,value,x,y,size,col,weight,align,serif,maxW){c.save();var s=str(value);c.font=font(size,weight,serif);if(maxW){while(c.measureText(s).width>maxW&&size>16){size-=1;c.font=font(size,weight,serif);}if(c.measureText(s).width>maxW){while(s.length&&c.measureText(s+'…').width>maxW)s=Array.from(s).slice(0,-1).join('');s+='…';}}c.fillStyle=col||WHITE;c.textAlign=align||'left';c.textBaseline='middle';c.fillText(s,x,y);c.restore();}
  function wrap(c,s,maxW){var out=[],cur='';Array.from(str(s)).forEach(function(ch){if(ch==='\n'){out.push(cur);cur='';return;}if(cur&&c.measureText(cur+ch).width>maxW){out.push(cur);cur=ch;}else cur+=ch;});if(cur)out.push(cur);return out;}
  function paragraph(c,s,x,y,width,size,color,maxLines,step,weight,serif){c.save();c.font=font(size,weight,serif);var ls=wrap(c,s,width),cut=ls.length>(maxLines||ls.length);ls=ls.slice(0,maxLines||ls.length);if(cut&&ls.length){var tail=ls[ls.length-1];while(tail&&c.measureText(tail+'…').width>width)tail=Array.from(tail).slice(0,-1).join('');ls[ls.length-1]=tail+'…';}ls.forEach(function(l,i){text(c,l,x,y+i*(step||size*1.5),size,color,weight,'left',serif);});c.restore();return ls.length*(step||size*1.5);}
  function plate(c,x,y,w,h,t,r,bright){if(tplMode){tplPlate(c,x,y,w,h,r,bright);return;}c.save();c.shadowColor='#000';c.shadowBlur=24*SB;c.shadowOffsetY=14*SB;c.fillStyle='#050910';rr(c,x+3,y+8,w,h,r||22);c.fill();c.shadowColor='transparent';var g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,bright?t.deep:'#202734');g.addColorStop(.45,'#121b28');g.addColorStop(1,'#0c121e');c.fillStyle=g;rr(c,x,y,w,h,r||22);c.fill();var edge=c.createLinearGradient(x,y,x+w,y+h);edge.addColorStop(0,rgba(t,bright?.95:.57));edge.addColorStop(.35,'rgba(255,255,255,.07)');edge.addColorStop(.72,rgba(t,.13));edge.addColorStop(1,rgba(t,.53));c.strokeStyle=edge;c.lineWidth=1.8;c.stroke();c.strokeStyle='rgba(255,255,255,.045)';rr(c,x+5,y+5,w-10,h-10,Math.max(4,(r||22)-5));c.stroke();c.restore();}
  function orb(c,x,y,r,t){c.save();c.shadowColor=rgba(t,.16);c.shadowBlur=32*SB;var g=c.createRadialGradient(x-r*.4,y-r*.5,r*.04,x,y,r);g.addColorStop(0,'#fff2cf');g.addColorStop(.23,t.accent);g.addColorStop(.62,t.deep);g.addColorStop(.91,'#111827');g.addColorStop(1,t.accent);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore();}
  function ring(c,x,y,rx,ry,rot,t,width){c.save();c.translate(x,y);c.rotate(rot||0);var g=c.createLinearGradient(-rx,-ry,rx,ry);g.addColorStop(0,'#fff3d3');g.addColorStop(.22,t.accent);g.addColorStop(.55,t.deep);g.addColorStop(.81,t.accent);g.addColorStop(1,'#fff1cb');c.strokeStyle=g;c.lineWidth=width||3;c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.stroke();c.restore();}
  function backArtwork(c,x,y,w,h,kind){
    c.save();rr(c,x,y,w,h,Math.min(7,w*.08));c.clip();c.fillStyle='#fff6df';c.fillRect(x,y,w,h);
    var im=cache[CARD_BACK[kind==='lenormand'?'lenormand':'tarot']];
    if(im){var iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(iw&&ih){var k=Math.max(w/iw,h/ih);c.drawImage(im,x+(w-iw*k)/2,y+(h-ih*k)/2,iw*k,ih*k);}}
    c.restore();c.save();c.strokeStyle='#d8b978';c.lineWidth=1;rr(c,x,y,w,h,Math.min(7,w*.08));c.stroke();c.restore();
  }
  function emblem(c,x,y,r,t){c.save();var glow=c.createRadialGradient(x,y,0,x,y,r*1.45);glow.addColorStop(0,rgba(t,.18));glow.addColorStop(1,rgba(t,0));c.fillStyle=glow;c.fillRect(x-r*1.5,y-r*1.5,r*3,r*3);ring(c,x,y,r,r*.78,-.55,t,3);ring(c,x,y,r*.81,r*.46,.6,t,1.3);orb(c,x+r*.81,y-r*.35,r*.085,t);
    if(t.motif==='moon'){c.save();c.fillStyle=t.accent;c.beginPath();c.arc(x,y,r*.61,Math.PI*.25,Math.PI*1.75,false);c.bezierCurveTo(x-r*.13,y-r*.27,x-r*.13,y+r*.27,x+r*.43,y+r*.43);c.fill();c.restore();}
    else if(t.motif==='pair'){ring(c,x-r*.23,y,r*.45,r*.57,-.4,t,12);ring(c,x+r*.23,y,r*.45,r*.57,.4,t,12);}
    else if(t.motif==='scroll'){c.save();c.translate(x,y);c.rotate(-.12);plate(c,-r*.48,-r*.54,r*.96,r*1.08,t,7,true);c.fillStyle='#dbcca9';rr(c,-r*.39,-r*.48,r*.78,r*.96,3);c.fill();line(c,-r*.52,-r*.51,r*.52,-r*.51,t.accent,8);line(c,-r*.52,r*.51,r*.52,r*.51,t.accent,8);text(c,t.glyph||'易',0,0,r*.48,'#615035',500,'center',true);c.restore();}
    else if(t.motif==='yin'){orb(c,x,y,r*.55,t);c.fillStyle='#101c24';c.beginPath();c.arc(x,y,r*.51,-Math.PI/2,Math.PI/2);c.arc(x,y+r*.255,r*.255,Math.PI/2,Math.PI*1.5,true);c.arc(x,y-r*.255,r*.255,Math.PI/2,-Math.PI/2);c.fill();c.fillStyle=t.accent;c.beginPath();c.arc(x,y+r*.255,r*.07,0,7);c.fill();c.fillStyle='#172029';c.beginPath();c.arc(x,y-r*.255,r*.07,0,7);c.fill();}
    else if(t.motif==='clover'){for(var j=0;j<3;j++){c.save();c.translate(x+(j-1)*r*.27,y);c.rotate((j-1)*.2);backArtwork(c,-r*.25,-r*.375,r*.5,r*.75,'lenormand');c.restore();}}
    else if(t.motif==='key'){ring(c,x-r*.17,y-r*.22,r*.25,r*.25,0,t,12);line(c,x,y,x+r*.36,y+r*.46,t.accent,13);line(c,x+r*.25,y+r*.32,x+r*.1,y+r*.45,t.accent,10);}
    else if(t.motif==='pillars'||t.motif==='lot'){for(var i=0;i<(t.motif==='lot'?3:4);i++){c.save();c.translate(x+(i-1.5)*r*.28,y);c.rotate(t.motif==='lot'?(i-1)*.17:0);plate(c,-r*.09,-r*.49,r*.2,r*.98,t,5,true);line(c,-r*.03,-r*.26,r*.03,-r*.26,t.accent,2);line(c,-r*.03,r*.2,r*.03,r*.2,t.accent,2);c.restore();}}
    else if(t.motif==='tarot'){for(var j=0;j<3;j++){c.save();c.translate(x+(j-1)*r*.27,y);c.rotate((j-1)*.2);backArtwork(c,-r*.25,-r*.375,r*.5,r*.75,'tarot');c.restore();}}
    else if(t.motif==='prism'){for(var k=0;k<5;k++){var a=k*Math.PI*2/5-Math.PI/2,b=(k+2)*Math.PI*2/5-Math.PI/2;line(c,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,x+Math.cos(b)*r*.6,y+Math.sin(b)*r*.6,t.accent,2);}orb(c,x,y,r*.16,t);}
    else {orb(c,x,y,r*.3,t);ring(c,x,y,r*.63,r*.63,0,t,2);for(var n=0;n<12;n++){var ang=n*Math.PI/6;star(c,x+Math.cos(ang)*r*.63,y+Math.sin(ang)*r*.63,4,t.accent);}}
    c.restore();
  }
  /* ── 夜空主背景：全部向量繪製，任何解析度都銳利。星雲、星海、發光新月、金色軌道環、地平線霧光、金框與角飾。 ── */
  function sparkle(c,x,y,r,col,glow){c.save();if(glow){var g=c.createRadialGradient(x,y,0,x,y,r*3.2);g.addColorStop(0,'rgba(255,240,205,.55)');g.addColorStop(1,'rgba(255,240,205,0)');c.fillStyle=g;c.fillRect(x-r*3.2,y-r*3.2,r*6.4,r*6.4);}star(c,x,y,r,col);star(c,x,y,r*.42,'#fffaf0');c.restore();}
  function goldGrad(c,y0,y1){var g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#fff6dc');g.addColorStop(.38,'#f2d48e');g.addColorStop(.62,'#c99a45');g.addColorStop(1,'#f7dc9c');return g;}
  // 新月：先在獨立畫布（依目前倍率）畫好月面與坑紋、再挖出月影，最後貼回主畫布，不會挖穿背景。
  function crescent(c,x,y,r,t){var S=SB*2,pad=r*2.6,size=Math.ceil(pad*2*S),off=document.createElement('canvas');off.width=size;off.height=size;var o=off.getContext('2d');if(!o)return;o.scale(S,S);var cx=pad,cy=pad;
    var halo=o.createRadialGradient(cx,cy,r*.6,cx,cy,r*2.5);halo.addColorStop(0,'rgba(255,233,180,.30)');halo.addColorStop(.45,rgba(t,.10));halo.addColorStop(1,'rgba(255,233,180,0)');o.fillStyle=halo;o.fillRect(0,0,pad*2,pad*2);
    var m=document.createElement('canvas');m.width=size;m.height=size;var mc=m.getContext('2d');mc.scale(S,S);
    var body=mc.createRadialGradient(cx-r*.35,cy-r*.3,r*.1,cx,cy,r);body.addColorStop(0,'#fffaf0');body.addColorStop(.55,'#f1e1bd');body.addColorStop(.9,'#c9a86a');body.addColorStop(1,'#8f723f');mc.fillStyle=body;mc.beginPath();mc.arc(cx,cy,r,0,Math.PI*2);mc.fill();
    mc.save();mc.beginPath();mc.arc(cx,cy,r,0,Math.PI*2);mc.clip();var seed=11;function rn(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
    for(var i=0;i<26;i++){var a=rn()*Math.PI*2,d=Math.sqrt(rn())*r*.92,cr=r*(.03+rn()*.11),px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d,cg=mc.createRadialGradient(px-cr*.3,py-cr*.3,0,px,py,cr);cg.addColorStop(0,'rgba(120,96,58,0)');cg.addColorStop(.7,'rgba(120,96,58,.22)');cg.addColorStop(1,'rgba(255,248,228,.18)');mc.fillStyle=cg;mc.beginPath();mc.arc(px,py,cr,0,7);mc.fill();}
    mc.restore();mc.globalCompositeOperation='destination-out';var sh=mc.createRadialGradient(cx+r*.62,cy-r*.12,r*.1,cx+r*.62,cy-r*.12,r*.98);sh.addColorStop(0,'rgba(0,0,0,1)');sh.addColorStop(.86,'rgba(0,0,0,1)');sh.addColorStop(1,'rgba(0,0,0,0)');mc.fillStyle=sh;mc.beginPath();mc.arc(cx+r*.62,cy-r*.12,r*.98,0,7);mc.fill();
    mc.globalCompositeOperation='source-over';mc.strokeStyle='rgba(255,244,214,.55)';mc.lineWidth=1.2;mc.beginPath();mc.arc(cx,cy,r,Math.PI*.55,Math.PI*1.55);mc.stroke();
    o.drawImage(m,0,0,pad*2,pad*2);c.drawImage(off,x-pad,y-pad,pad*2,pad*2);off.width=off.height=m.width=m.height=0;}
  function orbitRing(c,x,y,rx,ry,rot,t,from,to){c.save();c.translate(x,y);c.rotate(rot);var g=c.createLinearGradient(-rx,0,rx,0);g.addColorStop(0,'rgba(255,240,205,0)');g.addColorStop(.2,'#e8c27a');g.addColorStop(.5,'#fff2cc');g.addColorStop(.8,'#c99a45');g.addColorStop(1,'rgba(255,240,205,0)');c.strokeStyle=g;c.lineWidth=2.4;c.shadowColor='rgba(255,214,140,.55)';c.shadowBlur=10*SB;c.beginPath();c.ellipse(0,0,rx,ry,0,from,to);c.stroke();c.lineWidth=.8;c.strokeStyle='rgba(255,244,214,.35)';c.beginPath();c.ellipse(0,0,rx*1.03,ry*1.03,0,from,to);c.stroke();c.restore();
    [[from+(to-from)*.18,7],[from+(to-from)*.52,5],[from+(to-from)*.83,8]].forEach(function(o){var px=x+Math.cos(rot)*rx*Math.cos(o[0])-Math.sin(rot)*ry*Math.sin(o[0]),py=y+Math.sin(rot)*rx*Math.cos(o[0])+Math.cos(rot)*ry*Math.sin(o[0]);var og=c.createRadialGradient(px-o[1]*.35,py-o[1]*.4,0,px,py,o[1]);og.addColorStop(0,'#fffaf0');og.addColorStop(.45,'#e6bf76');og.addColorStop(1,'#5a4220');c.save();c.shadowColor='rgba(255,214,140,.7)';c.shadowBlur=12*SB;c.fillStyle=og;c.beginPath();c.arc(px,py,o[1],0,7);c.fill();c.restore();});}
  function frame(c,t,height){var gg=goldGrad(c,0,height);c.save();c.strokeStyle=gg;c.globalAlpha=.85;c.lineWidth=1.6;rr(c,26,26,W-52,height-52,22);c.stroke();c.globalAlpha=.4;c.lineWidth=.8;rr(c,36,36,W-72,height-72,16);c.stroke();c.globalAlpha=1;
    [[26,26,1,1],[W-26,26,-1,1],[26,height-26,1,-1],[W-26,height-26,-1,-1]].forEach(function(k){var x=k[0],y=k[1],sx=k[2],sy=k[3];c.lineWidth=2.2;c.beginPath();c.moveTo(x,y+sy*120);c.lineTo(x,y);c.lineTo(x+sx*120,y);c.stroke();c.lineWidth=1;c.beginPath();c.moveTo(x+sx*14,y+sy*80);c.lineTo(x+sx*14,y+sy*14);c.lineTo(x+sx*80,y+sy*14);c.stroke();star(c,x+sx*14,y+sy*14,7,'#f4d996');});
    c.restore();}
  function background(c,t,height,type){height=height||H;
    var g=c.createLinearGradient(0,0,0,height);g.addColorStop(0,'#081028');g.addColorStop(.38,'#0b1735');g.addColorStop(.72,'#070e22');g.addColorStop(1,'#04070f');c.fillStyle=g;c.fillRect(0,0,W,height);
    c.save();c.globalCompositeOperation='screen';
    [[180,260,520,'60,90,190',.30],[880,180,560,t.rgb,.22],[720,520,620,'90,60,170',.20],[160,height*.62,480,'30,120,160',.16],[960,height*.78,520,'70,90,200',.16],[540,height*.40,760,t.rgb,.08]].forEach(function(n){var ng=c.createRadialGradient(n[0],n[1],0,n[0],n[1],n[2]);ng.addColorStop(0,'rgba('+n[3]+','+n[4]+')');ng.addColorStop(.55,'rgba('+n[3]+','+(n[4]*.35)+')');ng.addColorStop(1,'rgba('+n[3]+',0)');c.fillStyle=ng;c.fillRect(0,0,W,height);});
    c.restore();
    var seed=37;function rnd(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
    c.save();for(var i=0;i<520;i++){var x=rnd()*W,y=rnd()*height,r=Math.pow(rnd(),3)*1.9+.25,a=rnd()*.55+.18;c.fillStyle=rnd()<.18?'rgba(190,210,255,'+a+')':'rgba(255,244,222,'+a+')';c.beginPath();c.arc(x,y,r,0,7);c.fill();}c.restore();
    for(var k=0;k<14;k++){sparkle(c,rnd()*W,rnd()*height,4+rnd()*7,'#f7e3b0',true);}
    if(type!=='invite'){crescent(c,880,236,170,t);orbitRing(c,860,250,330,118,-.32,t,Math.PI*1.05,Math.PI*2.02);orbitRing(c,880,236,232,232,.2,t,Math.PI*1.55,Math.PI*2.35);}
    else{orbitRing(c,540,560,520,170,-.12,t,Math.PI*1.1,Math.PI*1.9);}
    var hz=c.createLinearGradient(0,height-360,0,height);hz.addColorStop(0,'rgba(10,20,45,0)');hz.addColorStop(.55,rgba(t,.10));hz.addColorStop(1,'rgba(4,7,15,.85)');c.fillStyle=hz;c.fillRect(0,height-360,W,360);
    var mist=c.createRadialGradient(W/2,height-250,10,W/2,height-250,620);mist.addColorStop(0,'rgba(255,226,170,.10)');mist.addColorStop(1,'rgba(255,226,170,0)');c.fillStyle=mist;c.fillRect(0,height-620,W,620);
    var vg=c.createRadialGradient(W/2,height/2,Math.min(W,height)*.35,W/2,height/2,Math.max(W,height)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=vg;c.fillRect(0,0,W,height);
    frame(c,t,height);}
  function goldText(c,value,x,y,size,weight,align,serif,maxW){c.save();c.shadowColor='rgba(255,208,128,.45)';c.shadowBlur=18*SB;text(c,value,x,y,size,goldGrad(c,y-size*.6,y+size*.6),weight,align,serif,maxW);c.restore();}
  function masthead(c,t,d){sparkle(c,81,83,15,'#f7e3b0',true);goldText(c,'靜月之光',113,83,31,600,'left',true);text(c,'JINGYUE',336,83,15,MUTED,500,'left',false);plate(c,818,60,198,46,t,23,false);text(c,d.demo?'設計示意・非占卜':t.name,917,83,d.demo?20:23,t.accent,500,'center');}
  function heading(c,t,d){masthead(c,t,d);text(c,t.en,68,156,17,t.accent,500);goldText(c,t.title,65,230,61,600,'left',true,733);text(c,t.sub,68,299,27,MUTED,400,'left',false,738);emblem(c,910,233,94,t);}
  function question(c,d,t){var q=str(d.question);plate(c,64,347,952,108,t,20);text(c,q?'這一次，我想問':'留下這一刻',87,369,18,t.accent,500);paragraph(c,q||'把問題交給此刻，把選擇留給自己。',87,407,905,28,WHITE,2,32);return 469;}
  function footer(c,t,invite,height){var dy=(height||H)-H;line(c,64,1139+dy,1016,1139+dy,rgba(t,.35));text(c,invite?'從你最在意的事，開始。':'你的問題，也值得被好好聽見。',67,1193+dy,35,WHITE,500,'left',true,740);text(c,'jingyue.uk',68,1244+dy,33,t.accent,500,'left',false);text(c,'免費抽牌・排盤',310,1244+dy,25,MUTED);text(c,'掃描 QR，開啟你的命理探索',68,1290+dy,24,MUTED);var im=cache[QR_SRC],qx=855,qy=1162+dy,sz=152;c.save();c.fillStyle='#fff';rr(c,qx-10,qy-10,sz+20,sz+20,15);c.fill();if(im){c.imageSmoothingEnabled=false;c.drawImage(im,qx,qy,sz,sz);}else{text(c,'jingyue.uk',qx+sz/2,qy+sz/2,22,'#14202b',600,'center');}c.restore();}
  function note(c,s,t,y){text(c,s,540,y||1098,23,rgba(t,.9),400,'center',false,944);}
  function rows(c,items,y,t,maxH){var h=Math.min(80,(maxH||240)/Math.max(1,items.length));items.forEach(function(it,i){plate(c,66,y+i*h,948,h-10,t,15);text(c,it[0],87,y+i*h+(h-10)/2,23,t.accent,500,'left',false,180);text(c,it[1]||'未提供',991,y+i*h+(h-10)/2,27,WHITE,500,'right',false,694);});}
  function missing(c,t,message){plate(c,122,525,836,360,t,28);emblem(c,540,635,76,t);text(c,message||'尚無可分享的結果',540,766,38,WHITE,500,'center',true);note(c,'請先完成抽牌或排盤，再留下這一刻。',t,830);}
  function renderInvite(c,d,t){
    masthead(c,t,d);text(c,t.title,68,179,72,WHITE,600,'left',true,950);goldText(c,t.sub,68,269,72,600,'left',true,950);
    var im=cache[HERO];if(im){c.save();var art=document.createElement('canvas');art.width=1000;art.height=620;var ac=art.getContext('2d');ac.drawImage(im,0,0,1000,620);ac.globalCompositeOperation='destination-in';var fade=ac.createLinearGradient(0,0,0,620);fade.addColorStop(0,'#0000');fade.addColorStop(.10,'#000');fade.addColorStop(.76,'#000');fade.addColorStop(1,'#0000');ac.fillStyle=fade;ac.fillRect(0,0,1000,620);var side=ac.createLinearGradient(0,0,1000,0);side.addColorStop(0,'#0000');side.addColorStop(.14,'#000');side.addColorStop(.86,'#000');side.addColorStop(1,'#0000');ac.fillStyle=side;ac.fillRect(0,0,1000,620);c.drawImage(art,40,283);c.restore();}else emblem(c,540,586,220,t);
    text(c,str(d.tagline)||'感情的靠近，工作的轉彎，或下一個自己。',540,823,28,WHITE,400,'center',true,970);
    var systems=window.JYMethodCatalog,columns=3,gap=14,cell=(950-gap*(columns-1))/columns;
    if(!systems||!systems.some(function(v){return v[0]==='liuyao';})||!systems.some(function(v){return v[0]==='yijing';}))throw new Error('分享清單尚未更新，請重新整理後再試。');
    var row=0,column=0;
    systems.forEach(function(v,i){var wide=v[0]==='name'||v[0]==='liuren';if(wide&&column){row++;column=0;}var x=wide?65:65+column*(cell+gap),y=861+row*40,w=wide?950:cell,tt=THEMES[v[6]]||t;plate(c,x,y,w,34,tt,9,i>=10);text(c,v[1],x+24,y+17,15,tt.accent,400,'center');line(c,x+43,y+8,x+43,y+26,rgba(tt,.4));text(c,v[3],x+w/2+14,y+17,23,WHITE,500,'center',true,w-65);if(wide){row++;column=0;}else if(++column===columns){row++;column=0;}});
    note(c,systems.length===12?'十二種探索，從你最在意的事開始。':systems.length+' 種探索，從你最在意的事開始。',t,1114);
  }

  function renderBazi(c,d,t){heading(c,t,d);question(c,d,t);var ps=arr(d.pillars);if(!ps.length){missing(c,t);return;}ps.slice(0,4).forEach(function(p,i){var x=67+i*242,pend=!!p.pending;plate(c,x,483,220,347,t,22,p.label==='日柱');text(c,p.label||['年柱','月柱','日柱','時柱'][i],x+110,522,27,t.accent,500,'center');line(c,x+33,555,x+187,555,rgba(t,.25));text(c,pend?'未':(p.gan||'—'),x+110,627,95,pend?MUTED:WHITE,600,'center',true);text(c,pend?'定':(p.zhi||'—'),x+110,745,95,pend?MUTED:(p.label==='日柱'?GOLD:WHITE),600,'center',true);if(p.label==='日柱'){star(c,x+191,508,6,GOLD);}});rows(c,[['日主',d.dayMaster],['喜用候選',d.yongShen],['現行大運',d.dayun]],867,t,218);note(c,'從命盤看傾向，從生活確認方向。',t);}
  function renderBaziPersonality(c,d,t){heading(c,t,d);if(!d.code){missing(c,t);return;}plate(c,66,353,948,322,t,27,true);text(c,'FIVE AXES',96,393,19,t.accent,500);text(c,d.code,540,493,108,WHITE,600,'center',false,866);text(c,d.name||'五軸人格',540,594,46,t.accent,600,'center',true,856);var traits=Array.isArray(d.traits)?d.traits.join('  ·  '):str(d.traits);paragraph(c,traits,91,717,898,30,WHITE,2,41);var strengths=Array.isArray(d.strengths)?d.strengths.join('、'):str(d.strengths),watch=Array.isArray(d.watch)?d.watch.join('、'):str(d.watch);rows(c,[['可用優勢',strengths],['需要留意',watch],['出生資料',d.birthLine||'未顯示']],828,t,230);note(c,'本站五軸模型 · 作自我探索參考，非心理測驗。',t);}
  function renderBaziCompatibility(c,d,t){heading(c,t,d);text(c,d.scenario||'雙人關係',68,370,31,t.accent,500);var names=[d.nameA||'A 方',d.nameB||'B 方'],ps=[d.pillarsA,d.pillarsB];for(var i=0;i<2;i++){var x=65+i*500;plate(c,x,427,450,229,t,25,true);text(c,i?'乙方 / B':'甲方 / A',x+27,467,18,t.accent,500);text(c,names[i],x+27,518,39,WHITE,500,'left',true,394);paragraph(c,ps[i]||'未提供四柱',x+27,588,394,28,MUTED,2,35);}orb(c,540,540,22,t);rows(c,d.systems?[['雙系統合參',d.systems],['八字日柱',d.dayPillars],['甲方紫微命宮',d.ziweiA],['乙方紫微命宮',d.ziweiB]]:[['日柱互動',d.dayPillars],['互動摘要',d.signal],['支持／牽連',d.support==null?'未提供':str(d.support)+' 項'],['張力／磨合',d.tension==null?'未提供':str(d.tension)+' 項']],718,t,337);note(c,d.systems?'兩張命盤各自完整；關係仍由彼此的選擇形成。':'訊號數量不是成功率；關係仍由彼此的選擇形成。',t);}
  function renderZiwei(c,d,t){heading(c,t,d);question(c,d,t);var ps=arr(d.palaces);
    if(d.pending){plate(c,122,525,836,400,t,28);emblem(c,540,640,76,t);text(c,'出生時辰待確認',540,770,40,WHITE,600,'center',true);text(c,str(d.birthLine)||'尚未定盤',540,826,24,t.accent,400,'center',false,760);note(c,'確認時辰後，再排出你的十二宮。',t,885);return;}
    if(!ps.length){missing(c,t);return;}var order=['巳','午','未','申','辰','酉','卯','戌','寅','丑','子','亥'],pos=[[0,0],[1,0],[2,0],[3,0],[0,1],[3,1],[0,2],[3,2],[0,3],[1,3],[2,3],[3,3]],cell=155,gx=230,gy=471;order.forEach(function(br,i){var p=ps.find(function(z){return z.branch===br;})||{branch:br},x=gx+pos[i][0]*cell,y=gy+pos[i][1]*cell,ming=/^命宮?$/.test(p.name||'');plate(c,x,y,cell-8,cell-8,t,14,ming);text(c,p.name||'未提供',x+15,y+29,23,ming?GOLD:t.accent,500,'left',false,121);paragraph(c,p.star||'—',x+15,y+76,120,30,WHITE,2,33,500,true);text(c,br,x+cell-23,y+cell-28,19,MUTED,400,'right');});var cx=gx+2*cell-4,cy=gy+2*cell-4;emblem(c,cx,cy-49,79,t);text(c,d.ming||'命宮資料未提供',cx,cy+63,28,WHITE,600,'center',true,276);text(c,d.info||'十二宮命盤',cx,cy+107,21,t.accent,400,'center',false,280);}
  function reversed(card,source){var mode=card.sourceProfile||card.readingMode||source||'';if(mode==='gd_book_t'||mode==='gd')return false;return card.reversed===true||card.rev===true||(mode==='rws_reversals'&&card.isUp===false);}
  function cardCell(c,card,x,y,w,h,t,i,opts){
    opts=opts||{};
    var hidden=card.faceDown===true,kind=t===THEMES.lenormand?'lenormand':'tarot';
    var dense=w<130,lh=opts.noLabels?0:(dense?34:69),pad=dense?5:9,bw=w-pad*2,bh=h-pad*2-lh,rev=!hidden&&reversed(card,opts.source);
    plate(c,x,y,w,h,t,Math.min(16,w*.08),!!card.sig);
    var im=hidden?null:(card._im||cache[card.img]),ix=x+pad,iy=y+pad;
    c.save();rr(c,ix,iy,bw,bh,7);c.clip();c.fillStyle='#fff6df';c.fillRect(ix,iy,bw,bh);
    if(im){
      var iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
      if(iw&&ih){var sc=Math.min(bw/iw,bh/ih),dw=iw*sc,dh=ih*sc;c.translate(ix+bw/2,iy+bh/2);if(rev)c.rotate(Math.PI);c.drawImage(im,-dw/2,-dh/2,dw,dh);}
    }else{
      backArtwork(c,ix,iy,bw,bh,kind);
      if(!hidden){
        c.fillStyle='rgba(255,248,230,.93)';c.fillRect(ix,iy+bh*.69,bw,bh*.22);
        text(c,'牌面未載入',ix+bw/2,iy+bh*.8,dense?12:20,'#705e3c',500,'center',false,bw-8);
      }
    }
    c.restore();
    if(!opts.noLabels){
      var nm=hidden?'未揭開牌':str(card.name)||'未提供牌名';
      text(c,nm,x+w/2,y+h-(dense?24:47),dense?17:27,WHITE,500,'center',true,w-12);
      text(c,(i+1)+'. '+str(card.pos||'')+(rev?' · 逆位':''),x+w/2,y+h-(dense?9:19),dense?12:18,rev?'#efb1bd':t.accent,500,'center',false,w-12);
    }
    if(card.sig){c.save();c.fillStyle=t.accent;rr(c,x+5,y+5,25,25,6);c.fill();text(c,'★',x+17,y+18,15,INK,600,'center');c.restore();}
  }
  function bestGrid(n,w,h,maxCols,ratio){var best=null;for(var cols=1;cols<=Math.min(n,maxCols||9);cols++){var rowsN=Math.ceil(n/cols),cw=(w-(cols-1)*13)/cols,ch=(h-(rowsN-1)*18)/rowsN;cw=Math.min(cw,ch/(ratio||1.7));ch=cw*(ratio||1.7);if(!best||cw>best.w)best={cols:cols,rows:rowsN,w:cw,h:ch};}return best;}
  function renderTarot(c,d,t){heading(c,t,d);question(c,d,t);var cards=arr(d.cards);if(!cards.length){missing(c,t);return;}text(c,d.spread||'塔羅牌陣',67,483,28,t.accent,500,'left',false,743);text(c,cards.length+' 張',1009,483,25,MUTED,500,'right');var large=cards.length>15,grid=bestGrid(cards.length,946,large?544:511,9,large?1.58:1.82);cards.forEach(function(card,i){var col=i%grid.cols,row=Math.floor(i/grid.cols),nrow=Math.min(grid.cols,cards.length-row*grid.cols),x=(W-(nrow*grid.w+(nrow-1)*13))/2+col*(grid.w+13),y=527+row*(grid.h+18);cardCell(c,card,x,y,grid.w,grid.h,t,i,{source:d.sourceProfile});});if(d.conclusion&&!large)paragraph(c,d.conclusion,68,1060,944,26,MUTED,2,31);else note(c,'依抽牌順序展示 · 牌位與方向依本次紀錄',t);}
  // The 66-card arch plus two new surprises cannot fit in the standard 4:5
  // preview. Preserve every numbered card and both arcs in a readable long PNG.
  function mathersCardRow(c,card,n,x,y,w,t,accent){
    c.save();c.fillStyle='rgba(10,17,29,.65)';rr(c,x,y,w,40,8);c.fill();c.strokeStyle=accent+'66';c.lineWidth=1;rr(c,x,y,w,40,8);c.stroke();c.restore();
    text(c,String(n).padStart(2,'0'),x+12,y+20,20,accent,600);
    var im=card&&cache[card.img],ix=x+52,iy=y+3;
    if(im){c.save();rr(c,ix,iy,27,34,3);c.clip();var iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(iw&&ih){var k=Math.min(27/iw,34/ih);c.translate(ix+13.5,iy+17);if(reversed(card))c.rotate(Math.PI);c.drawImage(im,-iw*k/2,-ih*k/2,iw*k,ih*k);}c.restore();}
    else backArtwork(c,ix,iy,27,34,'tarot');
    text(c,card&&card.name||'未提供牌面',x+91,y+20,23,WHITE,500,'left',true,w-105);
    if(reversed(card))text(c,'逆',x+w-14,y+20,16,'#efb1bd',500,'right');
  }
  function renderMathers66(c,d,t){
    var cards=arr(d.cards);if(cards.length!==68)throw new Error('Mathers 第三法分享卡需要完成的 66 張主盤與 2 張意外牌。');
    heading(c,t,d);question(c,d,t);
    plate(c,66,485,948,184,t,23,true);
    text(c,'MATHERS · THIRD METHOD',90,515,20,t.accent,500);
    text(c,'六十六張拱形主盤',90,560,39,WHITE,600,'left',true,730);
    text(c,'過去、現在、未來各分外弧與內弧；最下方兩張另抽。',90,616,23,MUTED,400,'left',false,750);
    var sig=d.significator||{},im=cache[sig.img];
    c.save();c.fillStyle='#090e19';rr(c,837,502,146,148,12);c.fill();c.strokeStyle=t.accent;c.lineWidth=1.5;rr(c,837,502,146,148,12);c.stroke();c.restore();
    if(im){var iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,scale=Math.min(102/iw,105/ih);c.drawImage(im,910-iw*scale/2,513,iw*scale,ih*scale);}
    else emblem(c,910,560,32,t);
    text(c,sig.name||'代表牌未提供',910,626,20,WHITE,500,'center',true,132);
    var groups=[{title:'過去',outer:1,inner:34,shade:'#dfbb85'},{title:'現在',outer:23,inner:56,shade:'#b0cde7'},{title:'未來',outer:12,inner:45,shade:'#c7abd7'}];
    groups.forEach(function(group,g){var y=698+g*605;
      plate(c,66,y,948,590,t,21,g===1);c.save();c.fillStyle=group.shade;rr(c,86,y+26,5,33,2);c.fill();c.restore();
      text(c,group.title+' · '+String(group.outer).padStart(2,'0')+'—'+String(group.outer+10).padStart(2,'0')+' ／ '+String(group.inner).padStart(2,'0')+'—'+String(group.inner+10).padStart(2,'0'),107,y+43,30,WHITE,600,'left',true,850);
      text(c,'外弧',92,y+78,20,group.shade,500);text(c,'內弧',557,y+78,20,group.shade,500);
      for(var row=0;row<11;row++){
        mathersCardRow(c,cards[group.outer+row-1],group.outer+row,91,y+91+row*44,434,t,group.shade);
        mathersCardRow(c,cards[group.inner+row-1],group.inner+row,555,y+91+row*44,434,t,group.shade);
      }
    });
    text(c,'另外抽取 · 兩張意外牌',76,2544,30,t.accent,600,'left',true);
    [66,67].forEach(function(i){var card=cards[i],x=i===66?66:554;plate(c,x,2582,460,136,t,18,true);text(c,(i===66?'左側':'右側')+'意外牌 · 第'+(i+1)+'張',x+22,2617,23,t.accent,500);text(c,card.name||'未提供牌面',x+22,2669,34,WHITE,600,'left',true,410);if(reversed(card,d.sourceProfile))text(c,'逆位',x+429,2617,19,'#efb1bd',500,'right');});
    text(c,'主盤 66 張 · 意外牌 2 張 · 中央代表牌另列',540,2774,22,MUTED,400,'center');
  }
  function renderLenormand(c,d,t){heading(c,t,d);question(c,d,t);var cards=arr(d.cards),n=cards.length;if(!n){missing(c,t);return;}text(c,d.spread||'雷諾曼牌陣',67,483,28,t.accent,500,'left',false,900);var i,x,y,w,h,g;
    if(n===36){w=107;h=96;g=12;for(i=0;i<36;i++){var row=Math.floor(i/8),col=i%8;x=row===4?308+col*(w+g):70+col*(w+g);y=531+row*113+(row===4?9:0);cardCell(c,cards[i],x,y,w,h,t,i);}note(c,'4 × 8 主盤 + 4 張獨立收束 · 依實際落宮排列',t);}
    else if(n===9){w=165;h=173;g=17;for(i=0;i<n;i++){x=(W-3*w-2*g)/2+(i%3)*(w+g);y=526+Math.floor(i/3)*(h+14);cardCell(c,cards[i],x,y,w,h,t,i);}note(c,'九宮格 · 中心、四角與行列關係保留',t);}
    else if(n===7){w=141;h=167;g=16;var x0=(W-3*w-2*g)/2;for(i=0;i<7;i++){var r=i<3?0:i===3?1:2,colN=i<3?i:i===3?1:i-4;x=x0+colN*(w+g);y=525+r*184;cardCell(c,cards[i],x,y,w,h,t,i);}text(c,'A 路',199,607,24,t.accent,500,'right');text(c,'共同',199,791,24,t.accent,500,'right');text(c,'B 路',199,975,24,t.accent,500,'right');}
    else{var layout=bestGrid(n,941,468,n,1.92);if(n===5){layout={cols:5,w:176,h:352};}else if(n===3){layout={cols:3,w:258,h:465};}for(i=0;i<n;i++){var rowN=Math.floor(i/layout.cols),count=Math.min(layout.cols,n-rowN*layout.cols);x=(W-count*layout.w-(count-1)*14)/2+(i%layout.cols)*(layout.w+14);y=540+rowN*(layout.h+18);cardCell(c,cards[i],x,y,layout.w,layout.h,t,i);}note(c,n===5?'五張線 · 依序連讀，中央為焦點':n===3?'三張線 · 由左至右，組合成句':'依實際牌序展示',t);}}
  function renderMeihua(c,d,t){heading(c,t,d);question(c,d,t);var cards=arr(d.cards);if(!cards.length){missing(c,t);return;}cards.slice(0,3).forEach(function(card,i){var x=68+i*321,w=300,y=492;plate(c,x,y,w,419,t,25,i===0);text(c,card.pos||['本卦','互卦','變卦'][i],x+w/2,y+40,26,t.accent,500,'center');var ls=arr(card.lines);if(ls.length===6){for(var li=0;li<6;li++){var yy=y+275-li*32,isDong=card.dong===li+1,col=isDong?'#f1bb7e':t.accent,bar=c.createLinearGradient(x+49,yy,x+249,yy+13);bar.addColorStop(0,'#f6ebcb');bar.addColorStop(.55,col);bar.addColorStop(1,t.deep);c.save();c.fillStyle=bar;c.shadowColor='#000';c.shadowOffsetY=4*SB;c.shadowBlur=2*SB;if(ls[li]){rr(c,x+49,yy,202,13,3);c.fill();}else{rr(c,x+49,yy,91,13,3);c.fill();rr(c,x+160,yy,91,13,3);c.fill();}c.restore();if(isDong)star(c,x+274,yy+6,5,'#ffbd86');}}else text(c,'未提供爻線',x+w/2,y+202,26,MUTED,400,'center');text(c,card.name||'未提供卦名',x+w/2,y+355,36,WHITE,500,'center',true,w-30);});if(d.conclusion)paragraph(c,d.conclusion,68,970,944,27,MUTED,3,36);note(c,'六爻由下而上 · 暖金標示動爻',t);}
  function renderOOTK(c,d,t){heading(c,t,d);question(c,d,t);var layers=arr(d.layers);if(!layers.length){missing(c,t,'尚無已完成的操作');return;}layers.slice(0,5).forEach(function(layer,i){var y=484+i*115;plate(c,67,y,947,98,t,19,layer.completed===true);orb(c,111,y+49,22,t);text(c,String(i+1).padStart(2,'0'),111,y+49,21,WHITE,500,'center');text(c,layer.label||'第'+(i+1)+'次操作',156,y+31,26,t.accent,500,'left',false,280);var value=str(layer.cards)||'尚未完成';if(value==='—')value='尚未記錄關鍵牌';text(c,value,156,y+67,28,WHITE,400,'left',true,822);});note(c,'僅呈現本次已記錄的操作摘要。',t);}
  function renderOracle(c,d,t){heading(c,t,d);var poem=str(d.poem);if(!poem){missing(c,t,'尚無可分享的籤詩');return;}plate(c,65,357,950,679,t,29,true);text(c,d.numberLabel||('第 '+str(d.number)+' 籤'),98,411,40,GOLD,600,'left',true,610);text(c,[d.ganzhi,d.rank].filter(Boolean).join(' · '),979,411,27,t.accent,500,'right',false,335);line(c,98,456,982,456,rgba(t,.3));var lines=poem.split('\n').filter(Boolean),maxChars=Math.max.apply(null,lines.map(function(l){return Array.from(l).length;})),sz=Math.min(49,378/Math.max(1,maxChars)),step=sz*1.2;lines.slice(0,4).forEach(function(l,i){var x=831-i*198;Array.from(l).forEach(function(ch,j){text(c,ch,x,516+j*step,sz,WHITE,500,'center',true);});});line(c,98,942,982,942,rgba(t,.25));text(c,d.story?'典故 · '+d.story:'六十甲子籤',98,984,27,t.accent,400,'left',true,880);note(c,d.edition||'原詩留在卡片裡，完整解讀回到本次籤文。',t);}
  // Sharing consumes the completed, immutable native chart. No epoch, zodiac,
  // planet, house or dasha is recalculated here; no default birth data is used.
  var SIGNS=['牡羊','金牛','雙子','巨蟹','獅子','處女','天秤','天蠍','射手','摩羯','水瓶','雙魚'];
  var SHORT={Sun:'日',Moon:'月',Mars:'火',Mercury:'水',Jupiter:'木',Venus:'金',Saturn:'土',Rahu:'羅',Ketu:'計'};
  var VKEYS=Object.keys(SHORT);
  var NORTH=[[[200,0],[300,100],[200,200],[100,100]],[[0,0],[200,0],[100,100]],[[0,0],[100,100],[0,200]],[[0,200],[100,100],[200,200],[100,300]],[[0,200],[100,300],[0,400]],[[0,400],[100,300],[200,400]],[[200,200],[300,300],[200,400],[100,300]],[[200,400],[300,300],[400,400]],[[400,200],[400,400],[300,300]],[[200,200],[300,100],[400,200],[300,300]],[[400,0],[400,200],[300,100]],[[200,0],[400,0],[300,100]]];
  function nativeChart(type,d){
    var ch=d.chart;if(!ch||!ch.input||!ch.policy||!ch.planets)return null;
    var keys=type==='vedic'?VKEYS:['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','NorthNode','SouthNode'];
    if(!keys.every(function(k){var p=ch.planets[k];return p&&Number.isFinite(p.longitude)&&p.longitude>=0&&p.longitude<360&&p.sign===Math.floor(p.longitude/30);}))return null;
    if(type==='vedic')return ch.policy.houses==='whole-sign'&&['lahiri','raman'].indexOf(ch.policy.ayanamsa)>=0?ch:null;
    return ch.policy.zodiac==='回歸黃道'?ch:null;
  }
  function degrees(v){if(!Number.isFinite(v))return '未定';var m=Math.floor(((v%30+30)%30+1e-9)*60);m=Math.min(1799,m);return Math.floor(m/60)+'°'+String(m%60).padStart(2,'0')+'′';}
  function unknownTime(type,ch){return type==='vedic'?ch.input.unknownTime:ch.sensitivity.unknownTime;}
  function birthText(type,ch){var civil=ch.input.civil,unknown=unknownTime(type,ch);return civil?[civil.date,unknown?'時間不詳':civil.time,ch.input.location,civil.timezone].filter(Boolean).join(' · '):[ch.input.utc,'UTC',unknown?'時間不詳':'',ch.input.location].filter(Boolean).join(' · ');}
  function astrologyHeading(c,d,t,type,ch){
    masthead(c,t,d);text(c,t.en,68,153,18,t.accent,500);text(c,t.title,64,222,58,WHITE,600,'left',true,952);
    var method=type==='vedic'?'D1 本命 · 恆星黃道 · '+(ch.policy.ayanamsa==='raman'?'Raman':'Lahiri')+' · 整宮制':'本命 · 回歸黃道 · '+(ch.houses?ch.policy.houseName:'宮位未定');
    text(c,method,68,290,26,t.accent,500,'left',false,944);
    text(c,d.showPersonal===true?birthText(type,ch):'JINGYUE · MY PERSONAL STAR CHART',68,334,d.showPersonal===true?24:19,MUTED,400,'left',false,944);
    var hint=unknownTime(type,ch)?'時間不詳 · 星位為當地中午參考':ch.sensitivity&&ch.sensitivity.minutes?'出生時間 ±'+ch.sensitivity.minutes+' 分鐘 · 圖示為填寫時刻':'每一顆星，都有自己的位置。';
    text(c,d.showPersonal===true&&d.question?d.question:hint,68,377,24,WHITE,400,'left',false,944);
  }
  function summary(c,items,t){items.forEach(function(item,i){var x=65+i*321;plate(c,x,1009,307,88,t,16);text(c,item[0],x+153.5,1033,20,t.accent,500,'center',false,276);text(c,item[1],x+153.5,1070,28,WHITE,500,'center',true,276);});}
  function vedicDiagram(c,ch,t,geo){
    geo=geo||{};var known=!!ch.lagna&&!ch.input.unknownTime,side=geo.side||540,x=geo.x!=null?geo.x:270,y=geo.y!=null?geo.y:423,scale=side/400;
    if(!geo.side)plate(c,249,403,582,586,t,25,true);
    var grid=[11,0,1,2,10,null,null,3,9,null,null,4,8,7,6,5];
    var cells=known?NORTH.map(function(points,i){return {points:points,sign:(ch.lagna.sign+i)%12,house:i+1};}):grid.map(function(sign,i){var gx=i%4*100,gy=Math.floor(i/4)*100;return sign===null?null:{sign:sign,points:[[gx,gy],[gx+100,gy],[gx+100,gy+100],[gx,gy+100]]};}).filter(Boolean);
    cells.forEach(function(cell){
      var ps=VKEYS.filter(function(k){return ch.planets[k].sign===cell.sign;}),points=cell.points,cx=points.reduce(function(a,p){return a+p[0];},0)/points.length,cy=points.reduce(function(a,p){return a+p[1];},0)/points.length;
      c.save();c.beginPath();points.forEach(function(p,i){c[i?'lineTo':'moveTo'](x+p[0]*scale,y+p[1]*scale);});c.closePath();
      var fill=c.createLinearGradient(x,y,x+side,y+side);fill.addColorStop(0,cell.house===1?'#50766b':'#244f51');fill.addColorStop(.5,cell.house===1?'#234b4c':'#142f39');fill.addColorStop(1,'#0c202d');c.fillStyle=fill;c.fill();c.strokeStyle=t.accent;c.lineWidth=1.8;c.stroke();c.restore();
      var tx=x+cx*scale,ty=y+cy*scale,rowsN=Math.ceil(ps.length/3),top=ty-(rowsN+1)*13;
      text(c,(cell.sign+1)+(cell.house===1?' ↑':''),tx,top,22,t.accent,500,'center');text(c,SIGNS[cell.sign],tx,top+27,23,MUTED,400,'center');
      // Every graha survives conjunctions; three glyphs per line, never a +N stub.
      for(var row=0;row<rowsN;row++)text(c,ps.slice(row*3,row*3+3).map(function(k){return SHORT[k];}).join(' '),tx,top+54+row*27,25,WHITE,600,'center');
    });
    if(!known){text(c,'D1 · RĀŚI',x+side/2,y+side/2-12,27,t.accent,500,'center');text(c,'宮位未定',x+side/2,y+side/2+34,28,WHITE,400,'center',true);}
    if(!geo.side)text(c,'日 太陽   月 月亮   火 火星   水 水星   木 木星   金 金星   土 土星   羅 羅睺   計 計都',540,978,16,t.accent,400,'center',false,910);
  }
  function renderVedic(c,d,t){
    var ch=nativeChart('vedic',d);if(!ch){heading(c,t,d);missing(c,t,'尚無可分享的印度命盤');return;}
    astrologyHeading(c,d,t,'vedic',ch);vedicDiagram(c,ch,t);
    summary(c,[['上升 LAGNA',ch.lagna&&!ch.input.unknownTime?ch.lagna.signName+' '+degrees(ch.lagna.degree):'時間不詳'],['月亮 CHANDRA',ch.planets.Moon.signName+' '+degrees(ch.planets.Moon.degree)],['D1 本命星圖',ch.lagna&&!ch.input.unknownTime?'北印度式':'南印度式 · 星位參考']],t);
    // Deliberately share the natal chart, not a date-dependent dasha headline.
    note(c,ch.input.unknownTime?'當地中午星位參考 · 南式星座固定 · 宮位未定':'北式宮位固定 · 數字為星座編號 · 平均交點',t,1120);
  }
  function renderWestern(c,d,t){
    var ch=nativeChart('western',d);if(!ch){heading(c,t,d);missing(c,t,'尚無可分享的西洋命盤');return;}
    astrologyHeading(c,d,t,'western',ch);
    if(!d._wheel){missing(c,t,'星盤圖像未完成，請重新製作');return;}
    plate(c,220,403,640,591,t,28,true);c.drawImage(d._wheel,260,413,560,560);
    var asc=ch.houses&&!ch.sensitivity.unknownTime?ch.houses.angles.ASC:null;
    summary(c,[['太陽 SUN',ch.planets.Sun.signName+' '+degrees(ch.planets.Sun.degree)],['月亮 MOON',ch.planets.Moon.signName+' '+degrees(ch.planets.Moon.degree)],['上升 ASC',asc===null?'時間不詳':SIGNS[Math.floor(asc/30)]+' '+degrees(asc)]],t);
    note(c,ch.sensitivity.unknownTime?'中午星位參考 · 不排上升與宮位':'本次實際星位與宮界 · 平均月交點',t,1120);
  }
  function guaDiagrams(c,d,t){
    heading(c,t,d);question(c,d,t);var cards=arr(d.cards).slice(0,2);if(!cards.length){missing(c,t,'尚無已完成的卦象');return false;}
    cards.forEach(function(card,i){var w=cards.length===1?520:445,x=cards.length===1?280:65+i*505,y=483;plate(c,x,y,w,318,t,22,i===0);
      text(c,card.pos||['本卦','之卦'][i],x+30,y+30,19,t.accent,500);text(c,card.name||'未提供卦名',x+w/2,y+78,34,WHITE,500,'center',true,w-44);
      var ls=arr(card.lines),moving=arr(card.moving),bw=w-148,left=x+74;
      if(ls.length===6){for(var p=0;p<6;p++){var yy=y+269-p*28,m=moving.indexOf(p+1)>=0,col=m?'#f2c278':t.accent,g=c.createLinearGradient(left,yy,left+bw,yy+12);g.addColorStop(0,'#fcf0cc');g.addColorStop(.47,col);g.addColorStop(1,t.deep);c.save();c.fillStyle=g;c.shadowColor='#000';c.shadowOffsetY=3*SB;c.shadowBlur=5*SB;if(ls[p]){rr(c,left,yy,bw,11,2);c.fill();}else{rr(c,left,yy,bw*.43,11,2);c.fill();rr(c,left+bw*.57,yy,bw*.43,11,2);c.fill();}c.restore();text(c,['初','二','三','四','五','上'][p],x+38,yy+5,17,MUTED,400,'center');if(m)star(c,x+w-36,yy+5,5,col);}}
    });if(cards.length===2)text(c,'→',540,647,27,t.accent,400,'center');return true;
  }
  function renderLiuyao(c,d,t){
    if(!guaDiagrams(c,d,t))return;var r=d.gua,cal=r&&r.calendar;
    if(!r){if(d.conclusion)paragraph(c,d.conclusion,76,868,928,29,MUTED,4,42);return;}
    var items=[['月建',cal.monthBranch],['日辰',cal.day],['旬空',cal.voidBranches.join('')],['卦宮',r.original.palace.name+'宮']];
    items.forEach(function(a,i){var x=66+i*240;plate(c,x,821,226,53,t,9);text(c,a[0],x+20,846,18,MUTED);text(c,a[1],x+202,846,26,t.accent,500,'right');});
    text(c,'六神',91,902,18,MUTED);text(c,'六親・納甲',319,902,18,MUTED);text(c,'世應／動靜',853,902,18,MUTED);
    r.lines.slice().reverse().forEach(function(l,i){var y=929+i*27;line(c,77,y+14,999,y+14,rgba(t,.10));text(c,l.spirit,91,y,21,t.accent);text(c,l.relative+' '+l.stem+l.branch+l.element,319,y,23,WHITE);text(c,(l.role||'')+' '+l.valueName+(l.moving?' '+l.marker:''),982,y,22,l.moving?GOLD:MUTED,500,'right');});
    note(c,'六爻納甲 · 世應、六親、月日與動變',t,1110);
  }
  function renderYijing(c,d,t){
    if(!guaDiagrams(c,d,t))return;var r=d.gua,selections=r&&r.reading?arr(r.reading.selections):[],v=selections[0];plate(c,66,825,948,250,t,18,true);
    text(c,r&&r.method==='yarrow'?'大衍蓍草 · 十八變成卦':r&&r.method==='coins'?'三錢取象 · 周易卦爻辭':'周易 · 卦爻辭',91,851,18,t.accent,500);
    if(selections.length>1){selections.slice(0,2).forEach(function(p,i){var y=888+i*94;text(c,p.role+' · '+p.hexagram+'卦 · '+p.label,91,y,26,i?MUTED:GOLD,500,'left',true,890);paragraph(c,p.text,91,y+35,895,25,WHITE,2,29,500,true);});}
    else{text(c,v?v.hexagram+'卦 · '+v.label+' · 主讀':'本次主讀',91,894,29,GOLD,500,'left',true);paragraph(c,v?v.text:d.conclusion||'依本次卦象展開解讀。',91,941,895,31,WHITE,3,45,500,true);}
    note(c,'以卦爻辭讀進退 · '+(arr(d.moving).length?'動爻 '+d.moving.join('、'):'六爻皆靜'),t,1110);
  }
  function renderName(c,d,t){heading(c,t,d);question(c,d,t);var cs=arr(d.chars),gs=arr(d.grids);if(!cs.length&&!gs.length){missing(c,t);return;}
    var hide=d.showPersonal===false,n=Math.max(1,cs.length),w=Math.min(170,(948-(n-1)*18)/n),x0=540-(n*w+(n-1)*18)/2;
    cs.forEach(function(ch,i){var x=x0+i*(w+18);plate(c,x,483,w,170,t,18,i>=0&&!hide);text(c,hide?'○':(ch.char||'—'),x+w/2,548,hide?64:84,hide?MUTED:WHITE,600,'center',true);text(c,ch.stroke!=null?'康熙 '+ch.stroke+' 畫':'',x+w/2,628,20,t.accent,400,'center');});
    gs.slice(0,5).forEach(function(g,i){var gw=180,x=66+i*(gw+12),core=g.role==='人格';plate(c,x,675,gw,190,t,18,core);text(c,g.role||'',x+gw/2,705,23,core?GOLD:t.accent,500,'center');text(c,g.num!=null?String(g.num):'—',x+gw/2,770,62,WHITE,600,'center',true);text(c,[g.element,g.level].filter(Boolean).join('・'),x+gw/2,835,20,MUTED,400,'center',false,gw-16);});
    var rs=[];if(d.sancai)rs.push(['三才',[d.sancai.config,d.sancai.level].filter(Boolean).join('・')+(d.sancai.profile?'（'+d.sancai.profile+'）':'')]);if(d.zodiac&&!hide)rs.push(['生肖',d.zodiac]);if(rs.length)rows(c,rs,890,t,170);
    note(c,'名字是長期使用的提醒，數理只是其中一種看法。',t);}
  function renderLiuren(c,d,t){heading(c,t,d);question(c,d,t);var cs=arr(d.courses),ts=arr(d.transmissions);if(!cs.length||!ts.length){missing(c,t);return;}
    text(c,str(d.pillarLine),540,492,22,t.accent,400,'center',false,950);
    cs.slice(0,4).forEach(function(k,i){var x=67+i*242;plate(c,x,515,220,200,t,18,i===0);text(c,'第'+(i+1)+'課',x+110,543,21,t.accent,500,'center');text(c,k.upper||'—',x+110,600,58,WHITE,600,'center',true);line(c,x+60,640,x+160,640,rgba(t,.35));text(c,k.lower||'—',x+110,672,40,MUTED,500,'center',true);text(c,k.general||'',x+110,701,18,t.accent,400,'center');});
    rows(c,ts.slice(0,3).map(function(x){return [x.role,[x.branch,x.general,x.kinship].filter(Boolean).join('・')+(x.empty?'（旬空）':'')];}),735,t,246);
    text(c,str(d.classLine),540,1010,22,WHITE,500,'center',false,950);note(c,'沿四課三傳，看事情怎麼起、怎麼走、走到哪裡。',t);}

  /* ── 設計稿模式（v6）：底圖＝設計稿的美術與靜態文字（assets/share/tpl，由 scripts/build-share-templates.py 從
     assets/share/source 的原稿產生，動態區域已擦除）；會隨資料改變的內容在此以向量重畫，二維碼也重畫為清晰版。
     規格或底圖載入失敗、或該類型沒有設計稿（五軸人格、Mathers 66 長卡）時，回到原本的程序繪製。 ── */
  var TPLV='20261024hd813116cd1',TPL_DIR=BASE+'assets/share/tpl/',tplSpec=null,tplSpecP=null,tplMode=false,TPL_MAX=4;
  function tplLoadSpec(){if(tplSpec)return Promise.resolve(tplSpec);if(!tplSpecP)tplSpecP=fetch(BASE+'assets/share/tpl/spec.json?v='+TPLV).then(function(r){if(!r.ok)throw new Error('spec');return r.json();}).then(function(j){tplSpec=j;return j;}).catch(function(){tplSpecP=null;return null;});return tplSpecP;}
  function catalogCount(){var k=window.JYMethodCatalog;return Array.isArray(k)?k.length:0;}
  function tplEligible(type,d){if(typeof fetch!=='function')return false;if(type==='tarot'&&d.methodId==='mathers_66')return false;if(type==='invite'&&catalogCount()!==14)return false;return true;}
  function tplGeo(e){var r=e.r;return {Z:function(n){var v=r[n];return v?[v[0]*W,v[1]*H,v[2]*W,v[3]*H]:null;}};}
  function mid(z){return (z[1]+z[3])/2;}
  function tplPlate(c,x,y,w,h,r,hot){r=r==null?16:r;c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=16*SB;c.shadowOffsetY=6*SB;var g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'rgba(15,23,42,.94)');g.addColorStop(1,'rgba(6,11,23,.96)');c.fillStyle=g;rr(c,x,y,w,h,r);c.fill();c.shadowColor='transparent';
    if(hot){c.shadowColor='rgba(255,205,120,.55)';c.shadowBlur=14*SB;}var e=c.createLinearGradient(x,y,x+w,y+h);e.addColorStop(0,'#f7dea0');e.addColorStop(.5,'#b98b45');e.addColorStop(1,'#f0cf88');c.strokeStyle=e;c.lineWidth=hot?2.3:1.6;rr(c,x,y,w,h,r);c.stroke();
    c.shadowColor='transparent';c.strokeStyle='rgba(246,220,156,.26)';c.lineWidth=.9;rr(c,x+5,y+5,w-10,h-10,Math.max(3,r-5));c.stroke();c.restore();}
  function stext(c,v,x,y,size,col,weight,align,serif,maxW){c.save();c.shadowColor='rgba(0,0,0,.92)';c.shadowBlur=9*SB;c.shadowOffsetY=2*SB;text(c,v,x,y,size,col,weight,align,serif,maxW);c.restore();}
  function tplQR(c,e){var v=e.r.qr,im=cache[QR_SRC];if(!v||!im)return;var x=v[0]*W,y=v[1]*H,w=(v[2]-v[0])*W,h=(v[3]-v[1])*H,m=Math.min(w,h)*.08;c.save();c.fillStyle='#ffffff';rr(c,x,y,w,h,Math.min(w,h)*.09);c.fill();c.imageSmoothingEnabled=false;c.drawImage(im,x+m,y+m,w-2*m,h-2*m);c.restore();}
  function tplQ(c,d,g,name){var z=g.Z(name);if(!z)return;var w=z[2]-z[0],h=z[3]-z[1],q=str(d.question).trim(),small=w<320,label=q?'這一次・我想問':'留下這一刻',body=q||'把問題交給此刻，把選擇留給自己。';tplWash(c,z,.62);
    text(c,label,z[0]+4,z[1]+h*.2,small?16:18,GOLD,500,'left',false,w-8);
    if(small){paragraph(c,body,z[0]+4,z[1]+h*.52,w-8,19,WHITE,2,23,500);return;}
    c.save();c.font=font(28,500,false);var long=c.measureText(body).width>w-8;c.restore();
    if(long)paragraph(c,body,z[0]+4,z[1]+h*.5,w-8,23,WHITE,2,28,500);else text(c,body,z[0]+4,z[1]+h*.66,28,WHITE,500,'left',false,w-8);}
  function tplWash(c,z,a){c.save();c.fillStyle='rgba(7,12,24,'+(a||.6)+')';rr(c,z[0]-6,z[1]-4,z[2]-z[0]+12,z[3]-z[1]+8,12);c.fill();c.restore();}
  function tplBoard(c,z){c.save();c.fillStyle='rgba(6,11,23,.66)';rr(c,z[0],z[1],z[2]-z[0],z[3]-z[1],20);c.fill();c.strokeStyle='rgba(240,205,140,.42)';c.lineWidth=1.2;rr(c,z[0]+4,z[1]+4,z[2]-z[0]-8,z[3]-z[1]-8,16);c.stroke();c.restore();}
  function tplNote(c,g,name,s){var z=g.Z(name);if(z&&s)text(c,s,540,mid(z),21,GOLD,500,'center',false,z[2]-z[0]);}
  var TRI={'111':'乾','110':'兌','101':'離','100':'震','011':'巽','010':'坎','001':'艮','000':'坤'};
  function triName(ls,o){return TRI[[0,1,2].map(function(k){return ls[o+k]?1:0;}).join('')]||'';}
  function tplBars(c,z,ls,moving){var x=z[0]+6,w=z[2]-z[0]-12,h=z[3]-z[1],step=h/6,bh=Math.min(15,step*.42);if(ls.length!==6){text(c,'未提供爻線',(z[0]+z[2])/2,mid(z),22,MUTED,400,'center');return;}
    for(var p=0;p<6;p++){var yy=z[3]-step*(p+.5)-bh/2,m=moving.indexOf(p+1)>=0,g=c.createLinearGradient(x,yy,x+w,yy);g.addColorStop(0,'#fff4d6');g.addColorStop(.55,m?'#f3c27a':'#e3cf9f');g.addColorStop(1,m?'#c98a3c':'#8fa6c2');
      c.save();c.shadowColor='rgba(0,0,0,.85)';c.shadowBlur=6*SB;c.shadowOffsetY=2*SB;c.fillStyle=g;if(ls[p]){rr(c,x,yy,w,bh,3);c.fill();}else{rr(c,x,yy,w*.44,bh,3);c.fill();rr(c,x+w*.56,yy,w*.44,bh,3);c.fill();}c.restore();}}
  function triIcon(c,cx,cy,w,ls,o){for(var k=0;k<3;k++){var yy=cy-9+(2-k)*9-2.5,g=c.createLinearGradient(cx-w/2,yy,cx+w/2,yy);g.addColorStop(0,'#fff1cf');g.addColorStop(1,'#d9a85a');c.save();c.fillStyle=g;if(ls[o+k]){rr(c,cx-w/2,yy,w,5,1.5);c.fill();}else{rr(c,cx-w/2,yy,w*.42,5,1.5);c.fill();rr(c,cx+w*.08,yy,w*.42,5,1.5);c.fill();}c.restore();}}
  function tplGua(c,d,g){var cards=arr(d.cards).slice(0,2);[0,1].forEach(function(i){var card=cards[i],n=g.Z('name'+i),b=g.Z('bars'+i),tz=g.Z('tri'+i);if(!n)return;
      if(!card){stext(c,i?'六爻皆靜':'未提供卦象',(n[0]+n[2])/2,mid(n),26,MUTED,500,'center',true);text(c,i?'無之卦，讀本卦卦辭':'',(b[0]+b[2])/2,mid(b),20,MUTED,500,'center');return;}
      stext(c,card.name||'未提供卦名',(n[0]+n[2])/2,mid(n),34,WHITE,600,'center',true,n[2]-n[0]);var ls=arr(card.lines);tplBars(c,b,ls,arr(card.moving));
      if(ls.length===6&&tz){var cx=(tz[0]+tz[2])/2,h=tz[3]-tz[1];triIcon(c,cx,tz[1]+h*.12,44,ls,3);stext(c,triName(ls,3),cx,tz[1]+h*.37,22,'#f3dca4',600,'center',true);triIcon(c,cx,tz[1]+h*.64,44,ls,0);stext(c,triName(ls,0),cx,tz[1]+h*.89,22,'#f3dca4',600,'center',true);}});}
  function tplAstroHead(c,d,type,ch,g){var z=g.Z('head');if(!z)return;var h=z[3]-z[1],w=z[2]-z[0];
    text(c,type==='vedic'?'D1 本命・恆星黃道・'+(ch.policy.ayanamsa==='raman'?'Raman':'Lahiri')+'・整宮制':'本命・回歸黃道・'+(ch.houses?ch.policy.houseName:'宮位未定'),z[0]+4,z[1]+h*.15,27,GOLD,600,'left',true,w-8);
    text(c,d.showPersonal===true?birthText(type,ch):'JINGYUE ・ MY PERSONAL STAR CHART',z[0]+4,z[1]+h*.52,d.showPersonal===true?21:19,'#d9cfb8',500,'left',false,w-8);
    text(c,unknownTime(type,ch)?'時間不詳・星位為當地中午參考':ch.sensitivity&&ch.sensitivity.minutes?'出生時間 ±'+ch.sensitivity.minutes+' 分鐘・圖示為填寫時刻':'每一顆星，都有自己的位置。',z[0]+4,z[1]+h*.86,23,WHITE,500,'left',false,w-8);}
  function tplValues(c,g,vals){vals.forEach(function(v,i){var z=g.Z('v'+i);if(z)tplWash(c,z,.55);if(z)stext(c,v,(z[0]+z[2])/2,mid(z),28,WHITE,600,'center',true,z[2]-z[0]-8);});}
  var TPLR={
    invite:function(){},
    name:function(c,d,t,g){tplQ(c,d,g,'q');var hide=d.showPersonal===false,cs=arr(d.chars),gs=arr(d.grids),z=g.Z('chars'),n=Math.max(1,cs.length),gap=20,pw=Math.min(176,(940-(n-1)*gap)/n),ph=Math.min(z[3]-z[1]-8,190),x0=540-(n*pw+(n-1)*gap)/2,y0=mid(z)-ph/2;
      cs.forEach(function(ch,i){var x=x0+i*(pw+gap);plate(c,x,y0,pw,ph,t,14,true);stext(c,hide?'○':(ch.char||'—'),x+pw/2,y0+ph*.43,Math.min(98,pw*.56),hide?MUTED:WHITE,700,'center',true);if(ch.stroke!=null)text(c,'康熙 '+ch.stroke+' 畫',x+pw/2,y0+ph*.84,Math.min(21,pw*.13),GOLD,500,'center');});
      var EL={'金':0,'木':1,'火':2,'水':3,'土':4},at=d._tpl.atlas,boxes=d._tpl.e.a&&d._tpl.e.a.boxes;
      gs.slice(0,5).forEach(function(gr,i){var r=g.Z('g'+i);if(!r)return;var x=r[0],y=r[1],w=r[2]-r[0],h=r[3]-r[1],b=boxes&&boxes[EL[gr.element]];if(at&&b)c.drawImage(at,b[0],b[1],b[2],b[3],x-1,y-1,w+2,h+2);else plate(c,x,y,w,h,t,14,gr.role==='人格');
        stext(c,gr.role||'',x+w/2,y+h*.15,23,gr.role==='人格'?GOLD:WHITE,700,'center');stext(c,gr.num!=null?String(gr.num):'—',x+w/2,y+h*.43,62,WHITE,700,'center',true);stext(c,[gr.element,gr.level].filter(Boolean).join('・'),x+w/2,y+h*.89,20,WHITE,600,'center',false,w-14);});
      var sz=g.Z('sancai'),sv=d.sancai?[d.sancai.config,d.sancai.level].filter(Boolean).join('・')+(d.sancai.profile?'（'+d.sancai.profile+'）':''):'未提供';if(d.zodiac&&!hide)sv+='　生肖 '+d.zodiac;text(c,sv,sz[2]-6,mid(sz),26,WHITE,500,'right',false,sz[2]-sz[0]-8);},
    liuren:function(c,d,t,g){tplQ(c,d,g,'q');var p=g.Z('pil');text(c,str(d.pillarLine),540,mid(p),21,GOLD,500,'center',false,p[2]-p[0]);
      arr(d.courses).slice(0,4).forEach(function(k,i){var z=g.Z('c'+i),cx=(z[0]+z[2])/2,y=z[1],h=z[3]-z[1];stext(c,k.upper||'—',cx,y+h*.2,56,WHITE,700,'center',true);line(c,cx-40,y+h*.46,cx+40,y+h*.46,'rgba(240,210,150,.6)',1.2);stext(c,k.lower||'—',cx,y+h*.66,40,'#ebe4d0',600,'center',true);stext(c,k.general||'',cx,y+h*.9,19,GOLD,600,'center');});
      arr(d.transmissions).slice(0,3).forEach(function(x,i){var z=g.Z('t'+i);text(c,[x.branch,x.general,x.kinship].filter(Boolean).join('・')+(x.empty?'（旬空）':''),z[2]-6,mid(z),27,WHITE,500,'right',true,z[2]-z[0]-8);});
      var cl=g.Z('cls');text(c,str(d.classLine),540,mid(cl),23,GOLD,500,'center',false,cl[2]-cl[0]);},
    bazi:function(c,d,t,g){tplQ(c,d,g,'q');var ps=arr(d.pillars);for(var i=0;i<4;i++){var p=ps[i]||{},gz=g.Z('gz'+i),pz=g.Z('pz'+i),cx=(gz[0]+gz[2])/2,pend=!!p.pending;
        stext(c,pend?'未':(p.gan||'—'),cx,mid(gz),104,pend?MUTED:WHITE,700,'center',true);text(c,pend?'時辰未定':((p.gan||'')+(p.zhi||''))||'—',cx,mid(pz),27,i===2?GOLD:WHITE,600,'center',true,pz[2]-pz[0]);}
      [d.dayMaster,d.yongShen,d.dayun].forEach(function(v,i){var z=g.Z('rz'+i);text(c,v||'未提供',z[2]-6,mid(z),26,WHITE,500,'right',false,z[2]-z[0]-8);});},
    baziCompatibility:function(c,d,t,g){tplQ(c,d,g,'q');var s=g.Z('scen');text(c,d.scenario||'雙人關係',s[0]+4,mid(s),30,'#e9b7c3',600,'left',false,s[2]-s[0]);
      [['nA','pA',d.nameA||'A 方',d.pillarsA],['nB','pB',d.nameB||'B 方',d.pillarsB]].forEach(function(a){var n=g.Z(a[0]),p=g.Z(a[1]);stext(c,a[2],n[0]+4,mid(n),46,WHITE,600,'left',true,n[2]-n[0]-60);text(c,a[3]||'未提供四柱',p[0]+4,mid(p),26,'#ebe4d0',500,'left',false,p[2]-p[0]-8);});
      var items=d.systems?[['雙系統合參',d.systems],['八字日柱',d.dayPillars],['甲方紫微命宮',d.ziweiA],['乙方紫微命宮',d.ziweiB]]:[['日柱互動',d.dayPillars],['互動摘要',d.signal],['支持／牽連',d.support==null?'未提供':str(d.support)+' 項'],['張力／磨合',d.tension==null?'未提供':str(d.tension)+' 項']];
      items.forEach(function(it,i){var z=g.Z('r'+i);text(c,it[0],z[0]+2,mid(z),23,'#f0d9a6',600,'left',false,300);text(c,it[1]||'未提供',z[2]-4,mid(z),26,WHITE,500,'right',false,(z[2]-z[0])*.62);});
      tplNote(c,g,'note',d.systems?'兩張命盤各自完整，關係仍由彼此的選擇形成。':'訊號數量不是成功率；關係仍由彼此的選擇形成。');},
    ziwei:function(c,d,t,g){tplQ(c,d,g,'q');var s0=g.Z('s0'),s11=g.Z('s11');
      if(d.pending||!arr(d.palaces).length){var x=s0[0],y=s0[1],w=s11[2]-s0[0],h=s11[3]-s0[1];plate(c,x,y,w,h,t,22,true);emblem(c,540,y+h*.34,70,t);stext(c,d.pending?'出生時辰待確認':'尚無可分享的命盤',540,y+h*.56,40,WHITE,600,'center',true);text(c,str(d.birthLine)||'尚未定盤',540,y+h*.66,24,GOLD,500,'center',false,w-60);text(c,'確認時辰後，再排出你的十二宮。',540,y+h*.76,22,'#d9cfb8',500,'center');return;}
      var ps=arr(d.palaces),order=['巳','午','未','申','辰','酉','卯','戌','寅','丑','子','亥'],at=d._tpl.atlas,b=d._tpl.e.a&&d._tpl.e.a.boxes&&d._tpl.e.a.boxes[0];
      order.forEach(function(br,i){var z=g.Z('s'+i),x=z[0],y=z[1],w=z[2]-z[0],h=z[3]-z[1],p=ps.find(function(q){return q.branch===br;})||{branch:br},ming=/^命宮?$/.test(p.name||'');
        if(at&&b){c.save();if(ming){c.shadowColor='rgba(255,214,140,.9)';c.shadowBlur=22*SB;}c.drawImage(at,b[0],b[1],b[2],b[3],x,y,w,h);c.restore();if(ming){c.save();c.strokeStyle='#ffe3a6';c.lineWidth=2.6;rr(c,x+3,y+3,w-6,h-6,10);c.stroke();c.restore();}}else plate(c,x,y,w,h,t,12,ming);
        stext(c,p.name||'',x+16,y+h*.2,21,ming?GOLD:'#f0d9a6',700,'left',false,w-30);var st=Array.from(str(p.star)),l1=st.slice(0,2).join(''),l2=st.slice(2,4).join('');
        if(l1){stext(c,l1,x+16,y+h*(l2?.46:.54),27,WHITE,600,'left',true,w-30);if(l2)stext(c,l2,x+16,y+h*.7,27,WHITE,600,'left',true,w-30);}else text(c,'空宮',x+16,y+h*.54,23,MUTED,500,'left');
        text(c,br,x+w-14,y+h*.86,19,'#d9cfb8',500,'right');});
      var ct=g.Z('ct');stext(c,d.ming||'',540,ct[1]+(ct[3]-ct[1])*.3,27,GOLD,700,'center',true,ct[2]-ct[0]);text(c,d.info||'十二宮命盤',540,ct[1]+(ct[3]-ct[1])*.76,20,'#e0d6bf',500,'center',false,ct[2]-ct[0]);
      tplNote(c,g,'note','十二宮依本次命盤排列；主星取各宮前兩顆。');},
    meihua:function(c,d,t,g){tplQ(c,d,g,'q');arr(d.cards).slice(0,3).forEach(function(card,i){var b=g.Z('b'+i),n=g.Z('n'+i);tplBars(c,b,arr(card.lines),card.dong?[card.dong]:[]);text(c,card.name||'未提供卦名',(n[0]+n[2])/2,mid(n),28,WHITE,600,'center',true,n[2]-n[0]-6);});
      var z=g.Z('conc');text(c,d.conclusion||'本、互、變三卦依序展開。',z[0]+10,mid(z),23,WHITE,500,'left',false,z[2]-z[0]-20);},
    liuyao:function(c,d,t,g){tplQ(c,d,g,'q');tplGua(c,d,g);var r=d.gua,cal=r&&r.calendar,vals=r&&cal?[cal.monthBranch,cal.day,arr(cal.voidBranches).join(''),r.original.palace.name+'宮']:['—','—','—','—'];
      vals.forEach(function(v,i){var z=g.Z('v'+i);text(c,v,z[2]-4,mid(z),27,GOLD,600,'right',true,z[2]-z[0]-6);});var L=g.Z('tabL'),R=g.Z('tabR');
      if(!r){if(d.conclusion)paragraph(c,d.conclusion,L[0]+20,L[1]+30,R[2]-L[0]-40,24,WHITE,4,32);return;}
      var step=(L[3]-L[1])/6.3;r.lines.slice().reverse().forEach(function(l,i){var y=L[1]+step*(i+.6);line(c,L[0]+14,y+step*.48,L[2]-4,y+step*.48,'rgba(240,210,150,.12)');line(c,R[0]+4,y+step*.48,R[2]-14,y+step*.48,'rgba(240,210,150,.12)');
        text(c,l.spirit,L[0]+20,y,22,GOLD,600);text(c,l.relative+' '+l.stem+l.branch+l.element,L[0]+258,y,23,WHITE,500);text(c,(l.role||'')+' '+l.valueName+(l.moving?' '+l.marker:''),R[2]-16,y,22,l.moving?GOLD:'#d8d1bd',600,'right');});},
    yijing:function(c,d,t,g){tplQ(c,d,g,'q');tplGua(c,d,g);var r=d.gua,cards=arr(d.cards),ls=arr((cards[0]||{}).lines),mv=arr(d.moving);
      [['起卦',r&&r.method==='yarrow'?'大衍蓍草':r&&r.method==='coins'?'三錢':'—'],['動爻',mv.length?mv.length+' 爻':'六爻皆靜'],['上卦',ls.length===6?triName(ls,3):'—'],['下卦',ls.length===6?triName(ls,0):'—']].forEach(function(b,i){var z=g.Z('b'+i);text(c,b[0],z[0]+8,mid(z),19,'#d9cfb8',500,'left');text(c,b[1],z[2]-6,mid(z),26,GOLD,600,'right',true,(z[2]-z[0])*.62);});
      var T=g.Z('tab'),x=T[0]+26,w=T[2]-T[0]-52,sel=r&&r.reading?arr(r.reading.selections):[];plate(c,T[0],T[1],T[2]-T[0],T[3]-T[1],t,18,true);
      if(sel.length>1)sel.slice(0,2).forEach(function(p,i){var y=T[1]+34+i*96;text(c,p.role+' · '+p.hexagram+'卦 · '+p.label,x,y,24,i?'#d9cfb8':GOLD,600,'left',true,w);paragraph(c,p.text,x,y+33,w,22,WHITE,2,28,500,true);});
      else{var v=sel[0];text(c,v?v.hexagram+'卦 · '+v.label+' · 主讀':'本次主讀',x,T[1]+36,26,GOLD,600,'left',true,w);paragraph(c,v?v.text:d.conclusion||'依本次卦象展開解讀。',x,T[1]+80,w,24,WHITE,4,33,500,true);}
      tplNote(c,g,'note',(r&&r.method==='yarrow'?'大衍蓍草・十八變成卦':r&&r.method==='coins'?'三錢取象・周易卦爻辭':'周易・卦爻辭')+'　|　以卦爻辭讀進退・'+(mv.length?'動爻 '+mv.join('、'):'六爻皆靜'));},
    oracle:function(c,d,t,g){tplQ(c,d,g,'q');var z=g.Z('scroll'),poem=str(d.poem),x0=z[0],x1=z[2],y0=z[1],y1=z[3];if(!poem){stext(c,'尚無可分享的籤詩',540,mid(z),32,WHITE,600,'center',true);return;}
      stext(c,d.numberLabel||('第'+str(d.number)+'籤'),x0+20,y0+30,40,GOLD,700,'left',true,300);text(c,[d.ganzhi,d.rank].filter(Boolean).join(' · '),x1-20,y0+30,27,GOLD,600,'right',false,240);line(c,x0+14,y0+60,x1-14,y0+60,'rgba(240,210,150,.45)',1.2);
      var lines=poem.split('\n').filter(Boolean).slice(0,4),maxChars=Math.max.apply(null,lines.map(function(l){return Array.from(l).length;})),sz=Math.min(44,(y1-y0-128)/Math.max(1,maxChars)/1.1),step=sz*1.1,colW=(x1-x0-40)/4;
      lines.forEach(function(l,i){var cx=x1-20-colW*(i+.5);if(i<lines.length-1)line(c,cx-colW/2,y0+76,cx-colW/2,y1-56,'rgba(240,210,150,.22)',1);Array.from(l).forEach(function(ch,j){stext(c,ch,cx,y0+86+j*step+sz/2,sz,WHITE,600,'center',true);});});
      line(c,x0+14,y1-44,x1-14,y1-44,'rgba(240,210,150,.3)',1);text(c,d.story?'典故 · '+d.story:'六十甲子籤',x0+20,y1-20,22,GOLD,600,'left',true,x1-x0-40);},
    ootk:function(c,d,t,g){tplQ(c,d,g,'q');arr(d.layers).slice(0,5).forEach(function(layer,i){var z=g.Z('l'+i);if(!z)return;var v=str(layer.cards)||'尚未完成';if(v==='—')v='尚未記錄關鍵牌';text(c,v,z[0]+4,mid(z),29,layer.completed===false?MUTED:WHITE,500,'left',true,z[2]-z[0]-8);});},
    tarot:function(c,d,t,g){tplQ(c,d,g,'q');var cards=arr(d.cards),L=g.Z('line'),Z=g.Z('cards'),low=g.Z('low');text(c,d.spread||'塔羅牌陣',L[0]+6,mid(L),28,'#cdb9f4',600,'left',false,(L[2]-L[0])*.75);text(c,cards.length+' 張',L[2]-6,mid(L),24,'#d9cfb8',500,'right');if(!cards.length)return;
      tplBoard(c,Z);var large=cards.length>15,gw=Z[2]-Z[0]-24,gh=Z[3]-Z[1]-24,grid=bestGrid(cards.length,gw,gh,9,large?1.58:1.82),totalH=grid.rows*grid.h+(grid.rows-1)*18;
      cards.forEach(function(card,i){var col=i%grid.cols,row=Math.floor(i/grid.cols),nrow=Math.min(grid.cols,cards.length-row*grid.cols),x=(W-(nrow*grid.w+(nrow-1)*13))/2+col*(grid.w+13),y=Z[1]+12+(gh-totalH)/2+row*(grid.h+18);cardCell(c,card,x,y,grid.w,grid.h,t,i,{source:d.sourceProfile});});
      var lh=Math.min(96,low[3]-low[1]-12),ly=mid(low)-lh/2;plate(c,low[0],ly,low[2]-low[0],lh,t,16);if(d.conclusion&&!large)paragraph(c,d.conclusion,low[0]+24,ly+lh/2-15,low[2]-low[0]-48,23,'#ebe4d0',2,31);else text(c,'此刻的牌面，留作日後回看。',540,ly+lh/2,23,GOLD,500,'center');},
    lenormand:function(c,d,t,g){tplQ(c,d,g,'q');var cards=arr(d.cards),n=cards.length,L=g.Z('line'),Z=g.Z('cards'),i,x,y,w,h;stext(c,(d.spread||'雷諾曼牌陣')+'（'+n+'張）',L[0]+6,mid(L),30,GOLD,700,'left',true,L[2]-L[0]);if(!n)return;tplBoard(c,Z);
      if(n===36){w=98;h=88;for(i=0;i<36;i++){var row=Math.floor(i/8),col=i%8;x=row===4?(W-4*w-3*12)/2+col*(w+12):(W-8*w-7*12)/2+col*(w+12);y=Z[1]+6+row*98+(row===4?4:0);cardCell(c,cards[i],x,y,w,h,t,i);}}
      else if(n===7){w=127;h=150;var x7=(W-3*w-2*16)/2;for(i=0;i<7;i++){var r=i<3?0:i===3?1:2,cn=i<3?i:i===3?1:i-4;cardCell(c,cards[i],x7+cn*(w+16),Z[1]+8+r*(h+12),w,h,t,i);}text(c,'A 路',x7-14,Z[1]+8+h/2,22,GOLD,600,'right');text(c,'共同',x7-14,Z[1]+20+h*1.5,22,GOLD,600,'right');text(c,'B 路',x7-14,Z[1]+32+h*2.5,22,GOLD,600,'right');}
      else{var lay=n===5?{cols:5,w:176,h:352,rows:1}:n===3?{cols:3,w:250,h:450,rows:1}:bestGrid(n,Z[2]-Z[0]-20,Z[3]-Z[1]-10,n,n===9?1.05:1.92),tot=lay.rows*lay.h+(lay.rows-1)*14;for(i=0;i<n;i++){var rn=Math.floor(i/lay.cols),cnt=Math.min(lay.cols,n-rn*lay.cols);cardCell(c,cards[i],(W-cnt*lay.w-(cnt-1)*14)/2+(i%lay.cols)*(lay.w+14),Z[1]+(Z[3]-Z[1]-tot)/2+rn*(lay.h+14),lay.w,lay.h,t,i);}}
      tplNote(c,g,'note',n===36?'4 × 8 主盤＋4 張獨立收束・依實際落宮排列':n===9?'九宮格・中心、四角與行列關係保留':n===5?'五張線・依序連讀，中央為焦點':n===3?'三張線・由左至右，組合成句':'依實際牌序展示');},
    western:function(c,d,t,g){var ch=nativeChart('western',d),z=g.Z('wheel');tplQ(c,d,g,'q');plate(c,z[0],z[1],z[2]-z[0],z[3]-z[1],t,26,true);if(!ch||!d._wheel){stext(c,'尚無可分享的西洋命盤',(z[0]+z[2])/2,mid(z),30,WHITE,600,'center',true);return;}
      tplAstroHead(c,d,'western',ch,g);var cx=(z[0]+z[2])/2,cy=mid(z),R=Math.min(z[2]-z[0],z[3]-z[1])/2-10;c.save();c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fillStyle='#101c33';c.fill();c.restore();c.drawImage(d._wheel,cx-R+4,cy-R+4,2*R-8,2*R-8);c.save();c.strokeStyle='#e7c886';c.lineWidth=2;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.stroke();c.restore();
      var asc=ch.houses&&!ch.sensitivity.unknownTime?ch.houses.angles.ASC:null;tplValues(c,g,[ch.planets.Sun.signName+' '+degrees(ch.planets.Sun.degree),ch.planets.Moon.signName+' '+degrees(ch.planets.Moon.degree),asc===null?'時間不詳':SIGNS[Math.floor(asc/30)]+' '+degrees(asc)]);
      tplNote(c,g,'note',ch.sensitivity.unknownTime?'中午星位參考・不排上升與宮位':'本次實際星位與宮界・平均月交點');},
    vedic:function(c,d,t,g){var ch=nativeChart('vedic',d),z=g.Z('chart');tplQ(c,d,g,'q');plate(c,z[0],z[1],z[2]-z[0],z[3]-z[1],t,22,true);if(!ch){stext(c,'尚無可分享的印度命盤',(z[0]+z[2])/2,mid(z),30,WHITE,600,'center',true);return;}
      tplAstroHead(c,d,'vedic',ch,g);var side=Math.min(z[2]-z[0],z[3]-z[1])-22;vedicDiagram(c,ch,t,{side:side,x:(z[0]+z[2])/2-side/2,y:mid(z)-side/2});
      tplValues(c,g,[ch.lagna&&!ch.input.unknownTime?ch.lagna.signName+' '+degrees(ch.lagna.degree):'時間不詳',ch.planets.Moon.signName+' '+degrees(ch.planets.Moon.degree),ch.lagna&&!ch.input.unknownTime?'北印度式':'南印度式・星位參考']);
      tplNote(c,g,'note',ch.input.unknownTime?'當地中午星位參考・南式星座固定・宮位未定':'北式宮位固定・數字為星座編號・平均交點');}
  };
  /* ── 實景卡（v7，2026-12-23）：背景就是這次做完的那張桌子 ──
     紫微漆盤、八字玉柱、卦架、天地盤、黃道儀、九曜方盤、宣紙上的名字，由 JS/rite-view.js 用同一份結果離屏畫一張完成圖；
     塔羅與雷諾曼把真正抽到的牌（含逆位）擺回原本的桌上；六爻擺出最後一爻真正擲出的三枚銅錢。
     沒有 WebGL 時改用該席器物的照片，文字內容不變。 */
  var HALL=BASE+'assets/hall/',BAY={tarot:8,ootk:9,lenormand:10,oracle:11,liuyao:12,yijing:13,meihua:14,liuren:15,name:1,baziPersonality:2,vedic:3,western:4,baziCompatibility:5,ziwei:6,bazi:7},HALLV='20261223c';
  var ORACLE_LOT=[.5017,.3143,.024,.235,-.0506];
  function gz4(v){var m=str(v).match(/[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]/g)||[];return m.slice(0,4);}
  function realReady(type,d){if(!window.JYRite)return false;/* 實景模組沒載到：回到設計稿 */if(type==='invite')return true;if(type==='tarot'&&d.methodId==='mathers_66')return false;
    if(type==='tarot'||type==='lenormand'||type==='meihua'||type==='liuyao'||type==='yijing')return arr(d.cards).length>0;
    if(type==='bazi')return arr(d.pillars).length>0;if(type==='ziwei')return !d.pending&&arr(d.palaces).length>0;if(type==='ootk')return arr(d.layers).length>0;if(type==='oracle')return !!str(d.poem);
    if(type==='baziPersonality')return !!d.code;if(type==='name')return arr(d.chars).length>0||arr(d.grids).length>0;if(type==='liuren')return arr(d.courses).length>0&&arr(d.transmissions).length>0;
    if(type==='western'||type==='vedic')return !!nativeChart(type,d);return type==='baziCompatibility';}
  function realShot(type,d,k){
    var R=window.JYRite,w=Math.round(W*k),h=Math.round(H*k),bay=function(){return loadImage(HALL+'bay-'+BAY[type]+'.webp?v='+HALLV).then(function(im){return im?{im:im,x:0,y:0,w:W,h:950,bay:true}:null;});};
    function full(c){return c?{im:c,x:0,y:0,w:W,h:H}:null;}
    function land(ratio,y){return function(c){return c?{im:c,x:0,y:y||0,w:W,h:W/ratio}:null;};}
    if(!R||!R.still||!R.able||!R.able()||(typeof process!=='undefined'))return type==='invite'?Promise.resolve(null):bay();
    var p=null;
    if(type==='ziwei')p=R.still('ziwei',{kind:'ziwei',palaces:d.palaces},w,h,[1.29,-.13]).then(full);
    else if(type==='bazi')p=R.still('bazi',{pillars:arr(d.pillars).map(function(x){return x.pending?'':(x.gan||'')+(x.zhi||'');})},w,h,[1.29,-.10]).then(full);
    else if(type==='baziCompatibility')p=R.still('compat',{groups:[{name:d.nameA||'A',pillars:gz4(d.pillarsA)},{name:d.nameB||'B',pillars:gz4(d.pillarsB)}]},w,h,[1.29,-.20]).then(full);
    else if(type==='meihua'){var c0=d.cards[0],ls=arr(c0&&c0.lines),T8={'111':1,'110':2,'101':3,'100':4,'011':5,'010':6,'001':7,'000':8},key=function(o){return ls.slice(o,o+3).map(function(b){return b?1:0;}).join('');};if(ls.length===6&&c0.dong)p=R.still('meihua',{kind:'meihua',up:T8[key(3)],lo:T8[key(0)],dong:c0.dong},w,h,[1.29,-.10]).then(full);}
    else if(type==='liuren')p=R.still('liuren',{chart:{monthGeneral:{branch:d.monthGeneral||(str(d.pillarLine).match(/月將\s*([子丑寅卯辰巳午未申酉戌亥])/)||[])[1]},hourBranch:d.hourBranch||(str(d.pillarLine).match(/時\s*.([子丑寅卯辰巳午未申酉戌亥])/)||[])[1],courses:d.courses,transmissions:d.transmissions}},w,h,[1.29,-.17]).then(full);
    else if(type==='western'||type==='vedic')p=R.still(type,{chart:nativeChart(type,d)},w,h,[1.29,-.11]).then(full);
    else if(type==='name')p=R.still('name',{name:d.showPersonal===false?'靜月':arr(d.chars).map(function(x){return x.char||'';}).join('')},w,Math.round(w/1.3)).then(land(1.3,0));
    else if(type==='tarot'||type==='lenormand'){var cards=arr(d.cards).map(function(x){return {img:x.faceDown===true||!x.img?CARD_BACK[type]:x.img,rev:x.faceDown!==true&&reversed(x,d.sourceProfile)};});p=R.still('spread',{stage:type,cards:cards,line:type==='lenormand'},w,h,[1.29,-.07]).then(full);}
    else if(type==='liuyao'){var rec=arr(d.gua&&d.gua.records),last=rec[rec.length-1],cn=arr(last&&last.coins).map(function(x){return x==='back';});if(cn.length!==3)cn=[true,false,false];p=R.still('spread',{stage:'coins',coins:cn},w,Math.round(w/1.36)).then(land(1.36,0));}
    else if(type==='yijing')p=loadImage(HALL+'stage/share-yarrow.webp?v='+HALLV).then(function(im){return im?{im:im,x:0,y:0,w:W,h:W/1.36}:null;});
    else if(type==='oracle')p=loadImage(HALL+'stage/share-oracle.webp?v='+HALLV).then(function(im){return im?{im:im,x:0,y:0,w:W,h:H,lot:true}:null;});
    else if(type==='ootk'){var oc=[],oat=[];arr(d.layers).slice(0,5).forEach(function(l,i){var fs=arr(l.faces).slice(0,3);fs.forEach(function(f,j){oc.push({img:f});oat.push([(i-2)*1.17,(j-(fs.length-1)/2)*1.07]);});});
      if(oc.length)p=R.still('spread',{stage:'ootk',cards:oc,at:oat,box:[-2.2,2.2,-1.9,1.45]},w,h,[1.62,-.30]).then(full);}/* 五輪各一欄，每欄是該輪計數落到的牌 */
    else if(type==='invite')return Promise.all([loadImage(HALL+'gate-m.webp?v='+HALLV)].concat(inviteItems().map(function(v){return loadImage(HALL+'card-'+v[0]+'.webp?v='+HALLV);}))).then(function(a){return a[0]?{im:a[0],x:0,y:0,w:W,h:H,tiles:a.slice(1)}:null;});
    return p?p.then(function(v){return v||bay();},bay):bay();
  }
  function inviteItems(){var k=arr(window.JYMethodCatalog),out=[];k.forEach(function(v){out.push([v[0],(THEMES[v[6]]||{}).name||v[3]]);if(v[0]==='compat'&&!k.some(function(z){return z[0]==='personality';}))out.push(['personality',THEMES.baziPersonality.name]);});return out;}
  function rcover(c,im,x,y,w,h,fy){var iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,k=Math.max(w/iw,h/ih);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.drawImage(im,x+(w-iw*k)/2,y+(h-ih*k)*(fy==null?.5:fy),iw*k,ih*k);c.restore();}
  function rbase(c,d,t,s,top){
    c.fillStyle='#07050a';c.fillRect(0,0,W,H);rcover(c,s.im,s.x,s.y,s.w,s.h,s.bay?.35:.5);
    var g=c.createLinearGradient(0,0,0,190);g.addColorStop(0,'rgba(6,4,8,.86)');g.addColorStop(1,'rgba(6,4,8,0)');c.fillStyle=g;c.fillRect(0,0,W,190);
    top=top||760;g=c.createLinearGradient(0,top-170,0,top+70);g.addColorStop(0,'rgba(7,5,10,0)');g.addColorStop(.62,'rgba(7,5,10,.80)');g.addColorStop(1,'rgba(7,5,10,.94)');c.fillStyle=g;c.fillRect(0,top-170,W,240);c.fillStyle='rgba(7,5,10,.94)';c.fillRect(0,top+69.5,W,H-top-69.5);
    c.save();c.strokeStyle='rgba(224,190,126,.46)';c.lineWidth=1.4;rr(c,24,24,W-48,H-48,20);c.stroke();c.restore();
    sparkle(c,66,80,12,'#f7e3b0',false);stext(c,'靜月之光',92,80,30,'#f6e3b6',600,'left',true);stext(c,t.name,W-60,80,28,'#f6e3b6',600,'right',true,420);
  }
  function rtitle(c,d,t,y,sub){text(c,sub||t.sub,62,y,23,t.accent,500,'left',false,956);var q=str(d.question).trim()||t.title;c.save();c.font=font(38,600,true);var two=c.measureText(q).width>956;c.restore();if(two)paragraph(c,q,62,y+42,956,30,WHITE,2,40,600,true);else text(c,q,62,y+52,38,WHITE,600,'left',true,956);return y+(two?112:96);}
  function rchips(c,items,y,h,t,sz){var n=items.length,gap=14,w=(956-gap*(n-1))/n;items.forEach(function(it,i){var x=62+i*(w+gap);c.save();c.fillStyle='rgba(255,240,212,.055)';rr(c,x,y,w,h,12);c.fill();c.strokeStyle='rgba(224,190,126,.34)';c.lineWidth=1;rr(c,x,y,w,h,12);c.stroke();c.restore();text(c,it[0],x+w/2,y+h*.28,Math.min(21,sz?sz*.72:21),t.accent,500,'center',false,w-14);text(c,it[1]||'—',x+w/2,y+h*.66,sz||30,WHITE,600,'center',true,w-14);});}
  function rrows(c,items,y,step,t,sz){items.forEach(function(it,i){var yy=y+i*step;text(c,it[0],62,yy,sz||24,t.accent,500,'left',false,200);text(c,it[1]||'未提供',W-62,yy,(sz||24)+2,WHITE,500,'right',true,740);if(i<items.length-1)line(c,62,yy+step/2,W-62,yy+step/2,'rgba(224,190,126,.20)',1);});}
  function rhex(c,x,y,w,h,ls,moving){var st=h/6,bh=Math.min(11,st*.52);for(var p=0;p<6;p++){var yy=y+h-st*(p+.5)-bh/2,m=moving.indexOf(p+1)>=0,g=c.createLinearGradient(x,yy,x+w,yy);g.addColorStop(0,'#fff2d0');g.addColorStop(1,m?'#e08a4a':'#b98d48');c.fillStyle=g;if(ls[p]){rr(c,x,yy,w,bh,2);c.fill();}else{rr(c,x,yy,w*.44,bh,2);c.fill();rr(c,x+w*.56,yy,w*.44,bh,2);c.fill();}if(m){c.fillStyle='#f3a868';c.beginPath();c.arc(x+w+13,yy+bh/2,4.4,0,7);c.fill();}}}
  function rgua(c,cards,y,h,mv){var n=cards.length,w=956/n;cards.forEach(function(k,i){var x=62+i*w,ls=arr(k.lines),m=mv?arr(k.moving):k.dong?[k.dong]:[];if(ls.length===6)rhex(c,x+4,y,112,h,ls,m);text(c,k.pos||'',x+146,y+h*.20,20,GOLD,500,'left',false,w-160);text(c,k.name||'未提供卦名',x+146,y+h*.58,32,WHITE,600,'left',true,w-160);});}
  var REAL={
    invite:function(c,d,t,s){
      c.fillStyle='#07050a';c.fillRect(0,0,W,H);rcover(c,s.im,0,0,W,760,.66);var g=c.createLinearGradient(0,0,0,250);g.addColorStop(0,'rgba(6,4,10,.82)');g.addColorStop(1,'rgba(6,4,10,0)');c.fillStyle=g;c.fillRect(0,0,W,250);g=c.createLinearGradient(0,300,0,640);g.addColorStop(0,'rgba(7,5,10,0)');g.addColorStop(1,'rgba(7,5,10,.97)');c.fillStyle=g;c.fillRect(0,300,W,340);c.fillStyle='rgba(7,5,10,.97)';c.fillRect(0,639.5,W,H-639.5);
      c.save();c.strokeStyle='rgba(224,190,126,.5)';c.lineWidth=1.4;rr(c,24,24,W-48,H-48,20);c.stroke();c.restore();sparkle(c,66,80,12,'#f7e3b0',false);stext(c,'靜月之光',92,80,30,'#f6e3b6',600,'left',true);stext(c,'月下命館',W-60,80,28,'#f6e3b6',600,'right',true);
      stext(c,t.title,540,462,58,WHITE,600,'center',true,950);stext(c,t.sub,540,532,58,'#f4dca2',600,'center',true,950);text(c,str(d.tagline)||'推門進來，十五席都在。坐下，問一件心裡的事。',540,592,25,'#d8d0c0',400,'center',true,940);
      var it=inviteItems(),cols=5,gap=14,cw=(956-gap*(cols-1))/cols,ih=112,st=164;it.forEach(function(v,i){var x=62+(i%cols)*(cw+gap),y=626+Math.floor(i/cols)*st,im=s.tiles[i];c.save();rr(c,x,y,cw,ih,10);c.clip();c.fillStyle='#17101a';c.fillRect(x,y,cw,ih);if(im)rcover(c,im,x,y,cw,ih,.62);c.restore();c.save();c.strokeStyle='rgba(224,190,126,.42)';c.lineWidth=1;rr(c,x,y,cw,ih,10);c.stroke();c.restore();text(c,v[1],x+cw/2,y+ih+22,23,WHITE,500,'center',true,cw);});},
    tarot:function(c,d,t,s){rbase(c,d,t,s,770);var y=rtitle(c,d,t,800,(d.spread||'牌陣')+' · '+d.cards.length+' 張'),cs=d.cards,f=function(k){return (k.faceDown===true?'未揭開':str(k.name)||'未提供牌名')+(reversed(k,d.sourceProfile)?'（逆）':'');};
      if(cs.length<=5)rchips(c,cs.map(function(k,i){return [str(k.pos)||'第'+(i+1)+'張',f(k)];}),y+18,150,t,cs.length>3?25:31);
      else if(cs.length<=10){var h=Math.ceil(cs.length/2);rchips(c,cs.slice(0,h).map(function(k,i){return [(/^第/.test(str(k.pos))?'':(i+1)+' ')+str(k.pos),f(k)];}),y+8,92,t,22);rchips(c,cs.slice(h).map(function(k,i){return [(/^第/.test(str(k.pos))?'':(i+1+h)+' ')+str(k.pos),f(k)];}),y+110,92,t,22);}
      else paragraph(c,cs.map(function(k,i){return (i+1)+' '+f(k);}).join('　'),62,y+26,956,cs.length>24?18:22,'#ddd5c6',cs.length>24?7:5,cs.length>24?27:36);},
    lenormand:function(c,d,t,s){REAL.tarot(c,d,t,s);},
    ootk:function(c,d,t,s){rbase(c,d,t,s,700);var y=rtitle(c,d,t,732,'五輪操作 · 各層收束牌');rrows(c,d.layers.slice(0,5).map(function(l,i){return [l.label||'第'+(i+1)+'層',str(l.cards)&&l.cards!=='—'?l.cards:'尚未記錄關鍵牌'];}),y+34,58,t);},
    ziwei:function(c,d,t,s){rbase(c,d,t,s,790);var y=rtitle(c,d,t,820,str(d.info)||t.sub),P=function(r){var p=arr(d.palaces).filter(function(x){return r.test(x.name||'');})[0];return p?(arr(p.stars).slice(0,3).join('・')||'空宮'):'未提供';};rchips(c,[['命宮',P(/^命/)],['夫妻宮',P(/夫妻/)],['官祿宮',P(/官祿|事業/)],['財帛宮',P(/財帛/)]],y+22,136,t,29);},
    bazi:function(c,d,t,s){rbase(c,d,t,s,790);var y=rtitle(c,d,t,820,arr(d.pillars).map(function(p){return (p.label||'')+' '+(p.pending?'未定':(p.gan||'')+(p.zhi||''));}).join('　'));rrows(c,[['日主',d.dayMaster],['喜用五行',d.yongShen],['現行大運',d.dayun]],y+38,56,t,26);},
    baziCompatibility:function(c,d,t,s){rbase(c,d,t,s,800);var y=rtitle(c,d,t,830,d.scenario||'雙人關係');rrows(c,[[d.nameA||'A 方',gz4(d.pillarsA).join('　')||d.pillarsA],[d.nameB||'B 方',gz4(d.pillarsB).join('　')||d.pillarsB],['日柱相對',d.dayPillars||'']].concat(d.support!=null?[['支持與磨合','支持 '+d.support+' 項・磨合 '+d.tension+' 項']]:[]),y+30,48,t,24);},
    baziPersonality:function(c,d,t,s){rbase(c,d,t,s,760);text(c,d.name||'五軸人格',62,800,30,t.accent,600,'left',true,600);text(c,d.code,62,868,78,WHITE,600,'left',false,956);var tr=Array.isArray(d.traits)?d.traits.join('・'):str(d.traits);paragraph(c,tr,62,946,956,26,'#e7dfd0',2,36);var st=Array.isArray(d.strengths)?d.strengths.join('、'):str(d.strengths);if(st)paragraph(c,'擅長：'+st,62,1034,956,24,'#cfc6b4',2,34);},
    meihua:function(c,d,t,s){rbase(c,d,t,s,790);var y=rtitle(c,d,t,820,str(d.spread)||t.sub);rgua(c,arr(d.cards).slice(0,3),y+26,132,false);},
    liuren:function(c,d,t,s){rbase(c,d,t,s,850);text(c,str(d.pillarLine),62,884,21,t.accent,500,'left',false,956);var q=str(d.question).trim()||t.title;text(c,q,62,932,34,WHITE,600,'left',true,956);rchips(c,arr(d.transmissions).slice(0,3).map(function(x){return [x.role,[x.branch,x.general,x.kinship].filter(Boolean).join('・')+(x.empty?'（空）':'')];}),966,104,t,27);text(c,str(d.classLine),62,1104,21,'#cfc6b4',400,'left',false,956);},
    western:function(c,d,t,s){var ch=nativeChart('western',d);rbase(c,d,t,s,790);var y=rtitle(c,Object.assign({},d,{question:d.showPersonal===true?d.question:''}),t,820,d.showPersonal===true?birthText('western',ch):'本命・回歸黃道・'+(ch.houses?ch.policy.houseName:'宮位未定')),asc=ch.houses&&!ch.sensitivity.unknownTime?ch.houses.angles.ASC:null;rchips(c,[['太陽',ch.planets.Sun.signName+' '+degrees(ch.planets.Sun.degree)],['月亮',ch.planets.Moon.signName+' '+degrees(ch.planets.Moon.degree)],['上升',asc===null?'時間不詳':SIGNS[Math.floor(asc/30)]+' '+degrees(asc)]],y+20,122,t,34);text(c,ch.sensitivity.unknownTime?'時間不詳：星位為中午參考，不排上升與宮位':'盤面是這次實際算出的星位、宮界與相位',62,1106,21,'#cfc6b4',400,'left',false,956);},
    vedic:function(c,d,t,s){var ch=nativeChart('vedic',d);rbase(c,d,t,s,790);var known=ch.lagna&&!ch.input.unknownTime,y=rtitle(c,Object.assign({},d,{question:d.showPersonal===true?d.question:''}),t,820,d.showPersonal===true?birthText('vedic',ch):'D1 本命・恆星黃道・'+(ch.policy.ayanamsa==='raman'?'Raman':'Lahiri')+'・整宮制'),n=ch.planets.Moon.nakshatra;rchips(c,[['上升',known?ch.lagna.signName+' '+degrees(ch.lagna.degree):'時間不詳'],['月亮',ch.planets.Moon.signName+' '+degrees(ch.planets.Moon.degree)],['月宿',n&&n.name?n.name+(n.pada?'・第 '+n.pada+' 足':''):'—']],y+20,122,t,31);text(c,known?'北印度式方盤：宮位固定，數字為星座編號':'時間不詳：九曜依黃經排列，不排宮位',62,1106,21,'#cfc6b4',400,'left',false,956);},
    name:function(c,d,t,s){rbase(c,d,t,s,800);var hide=d.showPersonal===false,y=rtitle(c,d,t,828,hide?'姓名已隱藏・只留數理結構':arr(d.chars).map(function(x){return (x.char||'')+(x.stroke!=null?' '+x.stroke+'畫':'');}).join('　'));rchips(c,arr(d.grids).slice(0,5).map(function(g){return [g.role||'',(g.num!=null?g.num:'—')+' '+[g.element,g.level].filter(Boolean).join('・')];}),y+14,112,t,26);var sv=d.sancai?[d.sancai.config,d.sancai.level].filter(Boolean).join('・')+(d.sancai.profile?'（'+d.sancai.profile+'）':''):'';text(c,[sv?'三才 '+sv:'',d.zodiac&&!hide?'生肖 '+d.zodiac:''].filter(Boolean).join('　'),62,1100,24,'#ddd5c6',500,'left',false,956);},
    liuyao:function(c,d,t,s){rbase(c,d,t,s,770);var y=rtitle(c,d,t,796,str(d.date).slice(0,16).replace('T',' ')||t.sub),r=d.gua,cal=r&&r.calendar;rgua(c,arr(d.cards).slice(0,2),y+16,116,true);if(cal)rchips(c,[['月建',cal.monthBranch],['日辰',cal.day],['旬空',arr(cal.voidBranches).join('')],['卦宮',r.original&&r.original.palace?r.original.palace.name+'宮':'']],y+146,76,t,25);else if(d.conclusion)paragraph(c,d.conclusion,62,y+170,956,24,MUTED,2,34);},
    yijing:function(c,d,t,s){rbase(c,d,t,s,770);var y=rtitle(c,d,t,796,d.method==='yarrow'?'大衍蓍草・十八變成卦':d.method==='coins'?'三錢取象':t.sub),r=d.gua,v=arr(r&&r.reading&&r.reading.selections)[0];rgua(c,arr(d.cards).slice(0,2),y+16,116,true);text(c,v?v.hexagram+'卦・'+v.label+(v.role?'・'+v.role:''):'本次主讀',62,y+162,22,GOLD,500,'left',true,956);paragraph(c,v?v.text:d.conclusion||'依本次卦象展開解讀。',62,y+196,956,25,WHITE,2,33,500,true);},
    oracle:function(c,d,t,s){rbase(c,d,t,s,740);
      if(s.lot){var L=ORACLE_LOT||[.5,.352,.0265,.158,.06],n=str(d.numberLabel)||'第'+str(d.number)+'籤',ch=Array.from(n),px=Math.min(L[2]*H*.86,L[3]*H/ch.length);c.save();c.translate(L[0]*W,L[1]*H);c.rotate(L[4]);ch.forEach(function(k,i){text(c,k,0,(i-(ch.length-1)/2)*px*1.02,px,'#2b0d06',700,'center',true);});c.restore();}
      text(c,d.numberLabel||('第 '+str(d.number)+' 籤'),62,782,40,GOLD,600,'left',true,620);text(c,[d.ganzhi,d.rank].filter(Boolean).join('・'),W-62,782,26,t.accent,500,'right',false,330);
      var ls=str(d.poem).split('\n').filter(Boolean),mx=Math.max.apply(null,ls.map(function(l){return Array.from(l).length;})),st=Math.min(66,264/Math.max(1,ls.length)),sz=Math.min(46,st*.72,940/mx);ls.forEach(function(l,i){text(c,l,540,846+i*st,sz,WHITE,500,'center',true,956);});if(str(d.question))text(c,'問：'+d.question,62,1108,22,'#cfc6b4',400,'left',false,956);}
  };
  var RENDER={name:renderName,liuren:renderLiuren,invite:renderInvite,bazi:renderBazi,baziPersonality:renderBaziPersonality,baziCompatibility:renderBaziCompatibility,ziwei:renderZiwei,tarot:renderTarot,lenormand:renderLenormand,meihua:renderMeihua,liuyao:renderLiuyao,yijing:renderYijing,ootk:renderOOTK,oracle:renderOracle,vedic:renderVedic,western:renderWestern};
  /* 解析度依裝置能力：長邊先試 8K（7680），畫布建立或寫入失敗就逐級降到 5760／4320／3200／2700。
     iOS Safari 單張畫布上限約 1,677 萬像素，Android Chrome 較高；瀏覽器不回報上限，只能實測。 */
  var probeCache={};
  function canvasFits(w,h){var k=w+'x'+h;if(k in probeCache)return probeCache[k];var ok=false;try{var cv=document.createElement('canvas');cv.width=w;cv.height=h;var cx=cv.getContext('2d');if(cx){cx.fillStyle='#ff0000';cx.fillRect(w-1,h-1,1,1);var px=cx.getImageData(w-1,h-1,1,1).data;ok=px[0]===255&&px[3]===255;}cv.width=cv.height=0;}catch(e){ok=false;}probeCache[k]=ok;return ok;}
  function bestScale(height){var mem=(typeof navigator!=='undefined'&&navigator.deviceMemory)||8,cap=mem<=2?3200:mem<=4?4320:mem<=6?5760:7680;var edges=[7680,5760,4320,3200,2700].filter(function(e){return e<=cap;});for(var i=0;i<edges.length;i++){var sc=edges[i]/Math.max(W,height);if(canvasFits(Math.round(W*sc),Math.round(height*sc)))return sc;}return SCALE;}
  function draw(type,data,canvas,options){var t=THEMES[type]||THEMES.invite,d=data||{},mathers=type==='tarot'&&d.methodId==='mathers_66',height=mathers?3050:H,rl=!mathers&&d._shot&&REAL[type],scale=options&&options.scale||(options&&options.auto?bestScale(height):SCALE),tp=!mathers&&d._tpl&&TPLR[type];if(tp&&!rl)scale=Math.min(scale,TPL_MAX);if(rl)scale=Math.min(scale,3);SB=scale/2;canvas.width=Math.round(W*scale);canvas.height=Math.round(height*scale);var c=canvas.getContext('2d');if(!c)throw new Error('無法建立卡片畫布');c.scale(scale,scale);
    if(rl){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';rl(c,d,t,d._shot);footer(c,t,type==='invite',H);return canvas;}
    if(tp){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(d._tpl.img,0,0,W,H);tplMode=true;try{tp(c,d,t,tplGeo(d._tpl.e));tplQR(c,d._tpl.e);}finally{tplMode=false;}return canvas;}
    background(c,t,height,type);(mathers?renderMathers66:RENDER[type]||renderInvite)(c,d,t);footer(c,t,type==='invite',height);return canvas;}
  function loadImage(src){if(!src)return Promise.resolve(null);if(cache[src])return Promise.resolve(cache[src]);return new Promise(function(resolve){var im=new Image(),done=false,tm=setTimeout(function(){finish(null);},6500);function finish(v){if(done)return;done=true;clearTimeout(tm);im.onload=im.onerror=null;if(v)cache[src]=v;resolve(v);}im.onload=function(){finish(im);};im.onerror=function(){finish(null);};try{var u=new URL(src,document.baseURI);if(!/^(https?:|file:|data:|blob:)$/.test(u.protocol)){finish(null);return;}if(u.protocol!=='data:'&&u.protocol!=='file:'&&u.origin!==location.origin)im.crossOrigin='anonymous';im.src=src;}catch(e){finish(null);}});}
  function fontReady(d){if(!document.fonts)return Promise.resolve();var sample='靜月之光為心裡的問號找到下一步塔羅八字紫微雷諾曼梅花靈籤六爻易經蓍草銅錢納甲世應十二種印度占星西洋占星恆星回歸黃道牡羊金牛雙子巨蟹獅子處女天秤天蠍射手摩羯水瓶雙魚日月水金火木土天海冥羅計上升時間不詳'+JSON.stringify(window.JYMethodCatalog||[])+JSON.stringify(d||{}).slice(0,5000);return Promise.race([Promise.all([document.fonts.load(font(40,600,true),sample),document.fonts.load(font(30,400,false),sample)]).catch(function(){}),new Promise(function(r){setTimeout(r,4000);})]);}
  function tplLoad(type,d){return tplLoadSpec().then(function(sp){var e=sp&&sp.t&&sp.t[type];if(!e||!TPLR[type])return;return Promise.all([loadImage(TPL_DIR+e.f+'?v='+e.h),e.a?loadImage(TPL_DIR+e.a.f+'?v='+e.a.h):null]).then(function(ims){if(ims[0])d._tpl={e:e,img:ims[0],atlas:ims[1]||null};});});}
  function render(type,data,options){var d=Object.assign({},data||{});d.cards=arr(d.cards).map(function(c){return Object.assign({},c);});var jobs=[loadImage(QR_SRC),fontReady(d)],real=realReady(type,d);if(real){var kk=Math.min(2,options&&options.scale||2);jobs.push(realShot(type,d,kk).then(function(v){d._shot=v;if(v||!tplEligible(type,d))return;return tplLoad(type,d);}));}else if(tplEligible(type,d))jobs.push(tplLoad(type,d));if(['tarot','lenormand','ootk'].indexOf(type)>=0)jobs.push(loadImage(CARD_BACK[type==='lenormand'?'lenormand':'tarot']));if(type==='invite')jobs.push(loadImage(HERO));if(d.methodId==='mathers_66'&&d.significator&&d.significator.img)jobs.push(loadImage(d.significator.img));if(type==='western'&&nativeChart(type,d)){if(!window.JYWesternChart)return Promise.reject(new Error('星盤繪圖元件尚未載入')); var svg=window.JYWesternChart.wheel(d.chart,{selected:null,interactive:false,id:'share-western',margin:16,centerLabel:d.chart.sensitivity.unknownTime?'REFERENCE':'NATAL'});jobs.push(loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)).then(function(im){if(!im)throw new Error('星盤圖像未完成');d._wheel=im;}));}d.cards.forEach(function(c){if(c.img&&c.faceDown!==true)jobs.push(loadImage(c.img));});return Promise.all(jobs).then(function(){return draw(type,d,document.createElement('canvas'),options);});}
  function fileName(type,mime){return '靜月之光_'+(THEMES[type]||THEMES.invite).name+'_'+new Date().toISOString().slice(0,10)+(mime==='image/jpeg'?'.jpg':'.png');}
  function blobOf(canvas){var big=canvas.width*canvas.height>2160*2700*1.5,mime=big?'image/jpeg':'image/png';return new Promise(function(resolve,reject){try{canvas.toBlob(function(b){b?resolve(b):reject(new Error('圖片轉檔未完成'));},mime,big?.95:undefined);}catch(e){reject(e);}});}
  function saveBlob(blob,name){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},10000);}
  function download(type,data){return render(type,data).then(blobOf).then(function(blob){saveBlob(blob,fileName(type));return blob;});}
  function css(){if(document.getElementById('jysc-css'))return;var link=document.createElement('link');link.id='jysc-css';link.rel='stylesheet';link.href=BASE+'assets/share/share-cards-20260911.css?v=20261024h89dd8f8b2c';document.head.appendChild(link);}
  function close(){serial++;if(!active)return;var cur=active;active=null;if(cur.stopPreview)cur.stopPreview();cur.bd.remove();if(cur.inert)cur.inert.forEach(function(p){p[0].inert=p[1];});document.removeEventListener('keydown',cur.key);document.body.style.overflow=cur.overflow;if(cur.focus&&cur.focus.isConnected)cur.focus.focus();}
  function open(type,data){css();close();var id=++serial,t=THEMES[type]||THEMES.invite,d=Object.assign({},data||{}),dense=type==='tarot'&&d.methodId==='mathers_66',bd=document.createElement('div');bd.id='jysc-bd';bd.className='jysc-bd';bd.innerHTML='<section class="jysc-box" role="dialog" aria-modal="true" aria-labelledby="jysc-title"><header class="jysc-head"><div><span class="jysc-eyebrow">JINGYUE · MOON ATELIER</span><h2 id="jysc-title">把這一刻，分享出去</h2></div><button type="button" class="jysc-x" id="jysc-close" aria-label="關閉分享卡">×</button></header><div class="jysc-stage" id="jysc-stage"><div class="jysc-loading" role="status">正在製作你的卡片…</div><img class="jysc-img" alt="'+t.name+'分享卡" loading="eager" decoding="async" hidden></div><button type="button" class="jysc-zoom" id="jysc-zoom" hidden>放大檢視 68 張牌位</button><p class="jysc-status" id="jysc-status" role="status" aria-live="polite">等待畫面與字體就緒</p><label class="jysc-privacy"'+(type==='invite'||type==='oracle'||(!d.question&&!d.nameA&&!d.nameB&&!d.birthLine&&type!=='vedic'&&type!=='western')?' hidden':'')+'><input type="checkbox" id="jysc-personal"'+(type==='vedic'||type==='western'?'':' checked')+'> 顯示問題、姓名與出生資料</label><div class="jysc-row"><button type="button" class="jysc-btn jysc-primary" id="jysc-share" disabled>分享這張卡片 ↗</button><button type="button" class="jysc-btn" id="jysc-dl" disabled>下載高清圖片 ↓</button></div><p class="jysc-tip">長按圖片也可儲存 · 適合 IG / Threads / LINE</p></section>';
    var focus=document.activeElement,overflow=document.body.style.overflow;document.body.appendChild(bd);document.body.style.overflow='hidden';var el={bd:bd,focus:focus,overflow:overflow,url:null,key:null};active=el;el.inert=Array.from(document.body.children).filter(function(n){return n!==bd&&['SCRIPT','STYLE','LINK'].indexOf(n.tagName)<0;}).map(function(n){var prior=n.inert;n.inert=true;return[n,prior];});var share=bd.querySelector('#jysc-share'),dl=bd.querySelector('#jysc-dl'),status=bd.querySelector('#jysc-status'),img=bd.querySelector('img'),checkbox=bd.querySelector('#jysc-personal'),prepared=null,drawId=0;bd.querySelector('#jysc-close').onclick=close;bd.onclick=function(e){if(e.target===bd)close();};el.key=function(e){if(e.key==='Escape'){close();return;}if(e.key==='Tab'){var list=Array.from(bd.querySelectorAll('button:not(:disabled),input')).filter(function(n){return n.offsetParent!==null;}),first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};document.addEventListener('keydown',el.key);bd.querySelector('#jysc-close').focus();
    function refresh(){
      var mine=++drawId,timer=null;
      if(el.stopPreview)el.stopPreview();
      prepared=null;var dimensions='高清';
      share.disabled=dl.disabled=true;
      // ui.js adds loading="lazy" to dynamic images without an explicit policy.
      // A hidden lazy image waits for visibility while our UI waits for its load.
      // Set eager BEFORE insertion, and use a new node for each privacy revision
      // so a late event cannot reveal the previous card's personal information.
      var preview=document.createElement('img');
      preview.className='jysc-img';preview.alt=t.name+'分享卡';preview.hidden=true;
      preview.setAttribute('loading','eager');preview.setAttribute('decoding','async');
      stage.replaceChild(preview,img);img=preview;
      var loading=bd.querySelector('.jysc-loading'),tip=bd.querySelector('.jysc-tip');
      if(!loading){loading=document.createElement('div');loading.className='jysc-loading';loading.setAttribute('role','status');stage.appendChild(loading);}
      loading.textContent='正在製作你的卡片…';status.textContent='正在製作你的卡片…';
      tip.textContent=dense?'長版牌位卡 · 放大後可上下左右滑動查看':'適合 IG / Threads / LINE';stage.setAttribute('aria-busy','true');
      function current(){return id===serial&&mine===drawId&&active===el;}
      function clearPreviewTimer(){if(timer!==null){clearTimeout(timer);timer=null;}}
      el.stopPreview=function(){
        clearPreviewTimer();preview.onload=preview.onerror=null;preview.removeAttribute('src');
        if(el.url){URL.revokeObjectURL(el.url);el.url=null;}
      };
      function previewReady(){
        if(!current()||!preview.naturalWidth)return;
        clearPreviewTimer();preview.onload=preview.onerror=null;loading.remove();preview.hidden=false;
        stage.setAttribute('aria-busy','false');status.textContent=dimensions+' · '+t.name+'（下載可取得高清版）';
        tip.textContent=dense?'長版牌位卡 · 放大後可上下左右滑動查看':'長按圖片也可儲存 · 適合 IG / Threads / LINE';
      }
      function previewFailed(){
        if(!current())return;
        clearPreviewTimer();preview.hidden=true;stage.setAttribute('aria-busy','false');
        loading.textContent='卡片已完成，預覽暫時無法顯示。';
        status.textContent='可直接分享或下載高清圖片，也可關閉後重新預覽。';
        tip.textContent='請使用下方按鈕儲存或分享卡片。';
      }
      var payload=Object.assign({},d);payload.showPersonal=checkbox.checked;
      if(!checkbox.checked){payload.question='';payload.nameA='A 方';payload.nameB='B 方';payload.birthLine='未顯示';}
      el.payload=payload;
      render(type,payload,{scale:SCALE}).then(function(cv){if(current()){dimensions=cv.width+' × '+cv.height;var b=blobOf(cv);b.then(function(){cv.width=cv.height=0;},function(){cv.width=cv.height=0;});return b;}}).then(function(blob){
        if(!current())return;
        prepared=blob;share.disabled=dl.disabled=false;
        loading.textContent='正在載入卡片預覽…';status.textContent='卡片已完成，正在載入預覽…';
        preview.onload=previewReady;preview.onerror=previewFailed;
        timer=setTimeout(previewFailed,12000);
        el.url=URL.createObjectURL(blob);preview.src=el.url;
        // Cached images can already be complete before the load handler runs.
        if(preview.complete&&preview.naturalWidth)previewReady();
      }).catch(function(){
        if(!current())return;
        if(prepared){previewFailed();return;}
        clearPreviewTimer();stage.setAttribute('aria-busy','false');
        loading.textContent='卡片暫時無法製作。';status.textContent='請關閉視窗後重新製作。';
        tip.textContent='圖片尚未完成，請稍後再試。';
      });
    }
    checkbox.onchange=refresh;dl.onclick=function(){if(!prepared||dl.disabled)return;var keep=status.textContent;dl.disabled=share.disabled=true;status.textContent='正在製作高清圖片…';
      // 高清版只在下載時才畫，依裝置記憶體決定上限；畫完立刻釋放，避免與背景 3D 場景爭記憶體。
      render(type,el.payload||d,{auto:true}).then(function(cv){var dims=cv.width+' × '+cv.height+(Math.max(cv.width,cv.height)>=7680?'（8K）':'');return blobOf(cv).then(function(b){cv.width=cv.height=0;return {b:b,dims:dims};},function(e){cv.width=cv.height=0;throw e;});})
        .then(function(r){saveBlob(r.b,fileName(type,r.b.type));status.textContent='已下載 '+r.dims+' 高清圖片。';},function(){saveBlob(prepared,fileName(type,prepared.type));status.textContent='高清版未能完成，已下載標準版圖片。';})
        .then(function(){dl.disabled=share.disabled=false;},function(){dl.disabled=share.disabled=false;status.textContent=keep;});};share.onclick=function(){if(!prepared)return;try{var f=new File([prepared],fileName(type,prepared.type),{type:prepared.type||'image/png'});if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'靜月之光',text:'為心裡的問號，找到下一步的光。jingyue.uk'}).catch(function(e){if(e&&e.name==='AbortError')return;status.textContent='此環境無法直接分享，可使用「下載高清圖片」。';});return;}}catch(e){}saveBlob(prepared,fileName(type));status.textContent='圖片已下載，可貼到你想分享的社群。';};
    var stage=bd.querySelector('#jysc-stage'),zoom=bd.querySelector('#jysc-zoom');if(dense){stage.classList.add('is-dense');zoom.hidden=false;zoom.onclick=function(){var expanded=stage.classList.toggle('is-zoomed');zoom.textContent=expanded?'縮回總覽':'放大檢視 68 張牌位';stage.scrollLeft=stage.scrollTop=0;};}if(!dense&&window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){stage.onpointermove=function(e){var r=stage.getBoundingClientRect();img.style.transform='perspective(1000px) rotateX('+(-(e.clientY-r.top-r.height/2)/r.height*4)+'deg) rotateY('+((e.clientX-r.left-r.width/2)/r.width*4)+'deg)';};stage.onpointerleave=function(){img.style.transform='';};}refresh();return bd;}
  function notice(msg){try{var old=document.getElementById('jysc-notice');if(old)old.remove();var n=document.createElement('div');n.id='jysc-notice';n.setAttribute('role','status');n.textContent=String(msg||'');n.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483000;max-width:min(92vw,520px);padding:14px 18px;border-radius:14px;border:1px solid #dcc086aa;background:#0d1626f2;color:#f4e6c8;font:500 15px/1.6 '+SANS+';box-shadow:0 10px 30px #0008;text-align:center';document.body.appendChild(n);setTimeout(function(){if(n.isConnected)n.remove();},4200);}catch(e){try{alert(msg);}catch(_){}}}
  window.JYShareCard={version:'5.0.0',open:open,close:close,render:render,download:download,notice:notice,_draw:draw,_W:W,_H:H,types:Object.keys(RENDER)};
})();
