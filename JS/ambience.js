/* 環境音的場次（2026-12-26）
 * 走進哪一間房，就聽見哪一間的聲音：前院的夜蟲、廟裡的誦經與旁人擲筊、牌桌邊的燭火、書房的老鐘、竹林的風、院子的水、屋頂的夜風、恆河邊的坦布拉。
 * 全部是實錄（assets/audio/CREDITS.md）。這裡只判斷「現在在哪裡」，播放、淡入淡出、音量與靜音由 JS/recorded-audio.js 負責。
 * 還停在首頁門口、沒有推門時保持安靜，不突然出聲。
 */
(function(root){
  'use strict';
  if(root.JYAmbience)return;
  var doc=root.document;
  var ROOM={'mh-hall':'courtyard','ln-screen':'candle','bzx-screen':'study','zw-input':'study','zw-result':'study','bzs-screen':'study','nm-room':'study','western-page':'night','vedic-page':'ghat','mhx-screen':'garden','oracle-screen':'temple','liuyao-screen':'bamboo','yijing-screen':'bamboo','lr-room':'bamboo'};
  // 每間房的頁首：放一顆小小的聲音鈕（這一間本來就有聲音控制的不重複放）
  var BAR=[['.at-room-nav','.at-room-shop'],['.nm-header','.nm-close'],['.lr-header-end','button'],['.wx-header','.wx-motion'],['.vd-header','.vd-motion'],['.mh-top','.mh-list'],['.nav-inner','.nav-shop'],['.bzs-bar','.at-room-shop'],['.orc-topbar','.at-room-shop'],['.gw-topbar','a']];
  var last=null,seated='';
  function on(e){if(!e||e.hidden)return false;var c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&e.getClientRects().length>0;}
  function where(){
    var kids=doc.body.children;for(var i=kids.length-1;i>=0;i--){var id=kids[i].id;if(id&&ROOM[id]&&on(kids[i]))return id;}
    var home=doc.getElementById('hook-screen');return home&&!home.getClientRects().length?'table':'';
  }
  function sync(){
    if(doc.hidden||!root.JYFoley||!root.JYFoley.ambient)return;var w=where();
    if(w!==last){var from=last;last=w;root.JYFoley.ambient(w==='table'?'candle':ROOM[w]||'',{fade:from===null?1.2:2.2});
      // 坐進書房，主人先倒一杯茶
      if((ROOM[w]==='study')&&seated!==w){seated=w;root.JYFoley.play('tea',{scope:'ambience',delay:1.1,volume:.34,pan:.35,throttle:4000});}
      if(!w){seated='';root.JYFoley.stop('ambience');}
    }
    bars();
  }
  function bars(){
    for(var i=0;i<BAR.length;i++){var list=doc.querySelectorAll(BAR[i][0]);for(var k=0;k<list.length;k++){var bar=list[k];if(bar.querySelector('[data-foley-toggle]')||!bar.getClientRects().length)continue;
      var b=doc.createElement('button');b.type='button';b.className='jy-sound';b.setAttribute('data-foley-toggle','');b.setAttribute('data-foley-icon','');b.setAttribute('data-foley-preview','paper');b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z" fill="currentColor"/><path class="w" d="M15.4 8.8a4.6 4.6 0 0 1 0 6.4M17.9 6.4a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path class="x" d="M15.6 9.6l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
      var at=bar.querySelector(BAR[i][1]);if(at)at.parentNode.insertBefore(b,at);else bar.appendChild(b);root.JYFoley.sync();}}
  }
  // 房間重畫頁首時（擲一爻、換一步）馬上把聲音鈕放回去，不會閃一下
  var BARS=BAR.map(function(x){return x[0];}).join(',');
  if(root.MutationObserver)new MutationObserver(function(list){for(var i=0;i<list.length;i++)for(var k=0;k<list[i].addedNodes.length;k++){var n=list[i].addedNodes[k];if(n.nodeType===1&&(n.matches(BARS)||n.querySelector(BARS))){bars();return;}}}).observe(doc.body,{childList:true,subtree:true});
  setInterval(sync,420);doc.addEventListener('visibilitychange',sync);
  root.JYAmbience=Object.freeze({version:'20261226-amb1',where:where,sync:sync});
})(window);
