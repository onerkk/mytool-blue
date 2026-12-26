/* 靜月八字・立體四柱殿的舞台與同步（2026-11-12）
 * 攔下八字的過場（JYRitual.play('bazi')），改演立體四柱殿（JS/pillar-scene.js）。柱上的干支由八字程式算好後傳入（sealValues）。
 * 回傳值與原本相容：可 await，結果有 finished；也會呼叫 onComplete／onCancel。不支援 WebGL 或載入失敗時退回原本的過場。
 */
(function(){
  'use strict';
  if(window._jyPillarStageLoaded)return;window._jyPillarStageLoaded=true;
  var VER=(function(){try{var s=document.currentScript&&document.currentScript.src||'';var m=s.match(/[?&]v=([^&]+)/);return m?m[1]:'1';}catch(_){return '1';}})();
  var css=document.createElement('style');css.id='jy-pil3d-style';
  css.textContent=[
    '.pil3d{position:fixed;inset:0;z-index:2147483000;background:#05070f url(assets/ui/ritual-celestial-observatory.webp) center top/cover no-repeat;color:#f1e8d2;font-family:var(--f-display,"Noto Serif TC",serif);opacity:0;transition:opacity .45s;-webkit-tap-highlight-color:transparent;touch-action:none;overscroll-behavior:contain}',
    '.pil3d.on{opacity:1}',
    '.pil3d::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,7,15,.55) 0%,rgba(5,7,15,.25) 26%,rgba(5,7,15,.6) 52%,rgba(5,7,15,.92) 100%);pointer-events:none}',
    '.pil3d-host{position:absolute;inset:0}.pil3d-canvas{display:block;width:100%;height:100%;touch-action:none}',
    '.pil3d-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 85% at 50% 50%,rgba(0,0,0,0) 52%,rgba(2,3,8,.64) 100%)}',
    '.pil3d-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:linear-gradient(180deg,rgba(5,7,15,.86),rgba(5,7,15,0));pointer-events:none}',
    '.pil3d-top button{pointer-events:auto;background:rgba(18,24,44,.8);border:1px solid rgba(214,178,96,.4);color:#f1e8d2;border-radius:999px;padding:8px 14px;font-size:.86rem}',
    '.pil3d-title{font-size:.82rem;letter-spacing:.3em;color:#d6b260}',
    '.pil3d-hud{position:absolute;left:0;right:0;bottom:0;padding:30px 18px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(5,7,15,0),rgba(5,7,15,.92) 48%);text-align:center;pointer-events:none}',
    '.pil3d-line{font-size:1.04rem;line-height:1.6;min-height:1.6em;color:#f4e7bd}.pil3d-sub{font-size:.84rem;color:rgba(241,232,210,.74);margin-top:4px;min-height:1.3em}',
    /* 八字與合盤的結果頁很長（合盤約一萬二千像素），捲動時出現整塊空白與卡頓：毛玻璃在 Android 上每一格都要重算，改成不用；畫面外的區塊不繪製。 */
    ':is(#bzs-screen,#bzx-screen,#zw-result,#zw-input,#mhx-screen,#ln-screen,#oracle-screen,#liuyao-screen,#yijing-screen,#western-page,#vedic-page,#nm-room,#lr-room) *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    '#bzs-screen details,#bzs-screen section,#bzs-screen article,#bzs-screen table,#bzx-screen details,#bzx-screen section,#bzx-screen article{content-visibility:auto;contain-intrinsic-size:auto 420px}',
    /* 2026-11-12 精緻化：文字換句時淡出淡入、金色細線與標題飾紋、按鈕的光澤掃過；都只動 opacity 與 transform */
    '.pil3d-line,.pil3d-sub{transition:opacity .22s ease,transform .22s ease}.pil3d-line.sw,.pil3d-sub.sw{opacity:0;transform:translateY(5px)}',
    '.pil3d-line{letter-spacing:.04em;text-shadow:0 2px 14px rgba(0,0,0,.75)}.pil3d-sub{letter-spacing:.03em;text-shadow:0 1px 10px rgba(0,0,0,.8)}',
    '.pil3d-hud::before{content:"";display:block;width:86px;height:1px;margin:0 auto 14px;background:linear-gradient(90deg,rgba(214,178,96,0),rgba(214,178,96,.9),rgba(214,178,96,0))}',
    '.pil3d-title::before{content:"✦";margin-right:.9em;font-size:.7em;opacity:.8}.pil3d-title::after{content:"✦";margin-left:.6em;font-size:.7em;opacity:.8}',
    '.pil3d-btn{position:relative;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.55);background:linear-gradient(180deg,#f6e7b4 0%,#dcbb66 55%,#c39a40 100%)!important}',
    '.pil3d-btn::after{content:"";position:absolute;top:0;bottom:0;left:0;width:38%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.5),rgba(255,255,255,0));transform:translateX(-140%) skewX(-18deg);animation:pil3dShine 4.6s ease-in-out infinite}',
    '@keyframes pil3dShine{0%,62%{transform:translateX(-140%) skewX(-18deg)}100%{transform:translateX(380%) skewX(-18deg)}}',
    '@media (prefers-reduced-motion:reduce){.pil3d-btn::after{animation:none}.pil3d-line,.pil3d-sub{transition:none}}',
    '.pil3d-btn{pointer-events:auto;display:block;width:100%;max-width:420px;margin:14px auto 0;padding:14px;border-radius:14px;border:0;background:linear-gradient(135deg,#f1dfa6,#c79f45);color:#1b1505;font-size:1rem;font-weight:700;letter-spacing:.06em}'
  ].join('');
  css.textContent+='.pil3d.rite{background:#07060a}.pil3d.rite .pil3d-vig{background:none}.pil3d.rite .pil3d-hud{background:linear-gradient(180deg,rgba(6,4,6,0),rgba(6,4,6,.80) 40%,rgba(6,4,6,.94))}';
  document.head.appendChild(css);
  function buzz(p){try{if(navigator.vibrate)navigator.vibrate(p);}catch(_){}}
  function snd(key,vol,delay){try{if(window.JYFoley&&window.JYFoley.play)window.JYFoley.play(key,{scope:'pillar3d',volume:vol==null?.7:vol,delay:delay||0,throttle:60});}catch(_){}}
  function webgl(){try{var c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')));}catch(_){return false;}}
  var loading=false,failed=false,origPlay=null,active=null,NAMES=['年柱','月柱','日柱','時柱'],MEAN=['祖上與早年','父母與成長的環境','你自己與伴侶','子女與晚年'];
  var SCENES_V='b103991578c3';
  // 四個立體場景合併在 JS/jy-scenes.js；全站只載一次，各舞台共用同一個載入狀態。
  function jyScenes(cb){var w=window;if(w._jyScenesState==='ok')return cb(true);if(w._jyScenesState==='fail')return cb(false);(w._jyScenesWait=w._jyScenesWait||[]).push(cb);if(w._jyScenesState==='loading')return;w._jyScenesState='loading';var s=document.createElement('script');s.src='JS/jy-scenes.js?v='+SCENES_V;s.async=true;var done=function(ok){w._jyScenesState=ok?'ok':'fail';var q=w._jyScenesWait||[];w._jyScenesWait=[];q.forEach(function(f){try{f(ok);}catch(_){}});};s.onload=function(){done(true);};s.onerror=function(){done(false);};document.head.appendChild(s);}
  // 八字與合盤改用光線追蹤的玉柱案（JS/rite-view.js）；不支援時仍用原本的立體場景。
  function rite(kind){return !!(window.JYRite&&window.JYRite.has(kind)&&(rite.ok==null?(rite.ok=window.JYRite.able()):rite.ok)&&!rite.bad);}
  function load(){if(window.JYPillarSceneModule||loading||failed||!webgl())return;loading=true;jyScenes(function(ok){loading=false;if(!ok||!window.JYPillarSceneModule)failed=true;});}
  function open(opts,settle,kind){
    opts=opts||{};var pair=kind==='compat'&&opts.pairPillars&&opts.pairPillars.length===2,vals=(opts.sealValues||[]).slice(0,4),groups=pair?[{name:'甲方',pillars:opts.pairPillars[0]},{name:'乙方',pillars:opts.pairPillars[1]}]:[{name:'',pillars:vals}],total=pair?8:4;
    var layer=document.createElement('div');layer.className='pil3d';layer.setAttribute('role','dialog');layer.setAttribute('aria-label',pair?'雙盤殿':'四柱殿');var RK=pair?'compat':'bazi';if(rite(RK))layer.classList.add('rite');else if(pair)layer.style.backgroundImage='url(assets/ui/celestial-atlas.webp)';
    layer.innerHTML='<div class="pil3d-host"></div><div class="pil3d-vig"></div><div class="pil3d-top"><button type="button" class="pil3d-back">← 返回</button><span class="pil3d-title">'+(pair?'雙盤殿':'四柱殿')+'</span><span style="width:64px"></span></div><div class="pil3d-hud"><div class="pil3d-line"></div><div class="pil3d-sub"></div><button type="button" class="pil3d-btn"></button></div>';
    document.body.appendChild(layer);
    var $=function(s){return layer.querySelector(s);},line=$('.pil3d-line'),sub=$('.pil3d-sub'),btn=$('.pil3d-btn'),S={closed:false,done:false,scene:null,timers:[]};
    function later(fn,ms){var t=setTimeout(function(){if(!S.closed)fn();},ms);S.timers.push(t);}
    function say(a,b){a=a||'';b=b||'';if(S.sayA===a&&S.sayB===b)return;S.sayA=a;S.sayB=b;line.classList.add('sw');sub.classList.add('sw');clearTimeout(S.sayT);S.sayT=setTimeout(function(){line.textContent=S.sayA;sub.textContent=S.sayB;line.classList.remove('sw');sub.classList.remove('sw');},170);}
    function close(finished){
      if(S.closed)return;S.closed=true;S.timers.forEach(clearTimeout);layer.classList.remove('on');if(active===S)active=null;
      setTimeout(function(){try{if(S.scene)S.scene.dispose();}catch(_){}if(layer.parentNode)layer.parentNode.removeChild(layer);},460);
      try{if(finished){if(typeof opts.onComplete==='function')opts.onComplete();}else if(typeof opts.onCancel==='function')opts.onCancel();}catch(_){}
      settle({finished:!!finished});
    }
    $('.pil3d-back').addEventListener('click',function(){close(false);});
    try{S.scene=(rite(RK)?window.JYRite.pillar:window.JYPillarSceneModule.create)($('.pil3d-host'),{groups:groups,onLand:function(){buzz([34,30,70]);snd('seal',.95);},
      onLight:function(i,n,p){if(rite(RK)){buzz(16);snd('bamboo',.55,.05);}else{buzz([25,40,60]);snd('wood',.8);snd('stems',.5,.25);}p=p||{};var k=p.pi==null?i%4:p.pi,v=p.val||'',who=pair?(p.gi?'乙方 ':'甲方 '):'';say(who+NAMES[k]+(v&&v!=='未定'?'：'+v:''),MEAN[k]+(n<total?'　還有 '+(total-n)+' 根':''));if(n>=total){btn.style.display='none';}},
      onAllLit:function(){S.done=true;buzz([40,60,40,60,120]);snd('bowl',.34);later(function(){if(pair)say('兩個人的四柱都立起來了。','同一根柱連起來看：日柱對日柱，是你們兩個人本身。');else say('四柱立齊了。','年、月、日、時，合起來就是你的命盤。');btn.style.display='';btn.textContent=pair?'看我們的合盤':'看我的命盤';btn.onclick=function(){close(true);};},1500);}});
      S.scene.onLost(function(){if(rite(RK))rite.bad=true;else failed=true;S.closed=true;S.timers.forEach(clearTimeout);try{S.scene.dispose();}catch(_){}if(layer.parentNode)layer.parentNode.removeChild(layer);if(active===S)active=null;var r=origPlay.call(window.JYRitual,kind||'bazi',opts);if(r&&r.finished&&typeof r.finished.then==='function')r.finished.then(function(v){settle({finished:!!v});},function(){settle({finished:false});});else settle({finished:true});});}
    catch(e){S.closed=true;if(layer.parentNode)layer.parentNode.removeChild(layer);return false;}
    active=S;requestAnimationFrame(function(){layer.classList.add('on');});
    window.addEventListener('deviceorientation',function(e){if(S.closed||!S.scene||e.gamma==null)return;S.scene.tilt(e.gamma/30,((e.beta||45)-45)/34);});
    if(pair)say('前排是甲方，後排是乙方。','一根一根點，把兩個人的年、月、日、時立起來。');else say('四根柱還暗著。','一根一根點它，把你的年、月、日、時立起來。');btn.textContent='替我點亮';btn.onclick=function(){btn.style.display='none';(function next(){if(S.closed||S.done)return;var i=S.scene.next();if(i>=0)later(next,pair?900:1250);})();};
    return true;
  }
  function patch(){
    if(origPlay||!window.JYRitual||typeof window.JYRitual.play!=='function')return;
    origPlay=window.JYRitual.play;
    window.JYRitual.play=function(kind,opts){
      if((kind==='bazi'||(kind==='compat'&&opts&&opts.pairPillars))&&(rite(kind)||window.JYPillarSceneModule&&!failed)&&!active){/* 原本的 play 回傳一個帶 finished（Promise<布林>）的物件，呼叫端寫的是 await play(...).finished，所以這裡回傳同樣的形狀。 */var settle,fin=new Promise(function(res){settle=function(v){res(!!(v&&v.finished));};});if(open(opts,settle,kind))return {finished:fin};}
      return origPlay.apply(this,arguments);
    };
  }
  function shown(e){return !!(e&&e.getClientRects&&e.getClientRects().length&&getComputedStyle(e).display!=='none');}
  var warm={};function want(kind,id){if(!shown(document.getElementById(id)))return;if(rite(kind)){if(!warm[kind]){warm[kind]=1;window.JYRite.preload(kind);}}else load();}
  var poll=setInterval(function(){patch();want('bazi','bzx-screen');want('compat','bzs-screen');if(origPlay&&(window.JYPillarSceneModule||failed||warm.bazi&&warm.compat))clearInterval(poll);},700);
})();
