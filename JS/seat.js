/* 坐在席上（2026-12-26）
 * 一、看出現在開著哪一間房、是在寫問題還是在看結果，標在房間的捲動容器上，外觀由 CSS/seat.css 接手。
 * 二、塔羅：寫完問題就直接坐到牌桌前，牌翻完就直接看批語，中間那張「第一步・靜心洗牌」的說明頁不再擋路。
 *    只替他按那一頁原本就有的按鈕；按返回、3D 牌桌打不開或手動選牌時，那一頁照舊。
 * 不改欄位、不改計算。 */
(function(root){
  'use strict';
  if(root.JYSeat)return;
  var doc=root.document;
  var ROOM={'ln-screen':'lenormand','bzx-screen':'bazi','zw-input':'ziwei','zw-result':'ziwei','mhx-screen':'meihua','oracle-screen':'oracle','liuyao-screen':'liuyao','yijing-screen':'yijing','lr-room':'liuren','nm-room':'name','western-page':'western','vedic-page':'vedic'};
  function set(e,tool){if(!e)return;if(e.getAttribute('data-seat')!==tool){e.setAttribute('data-seat',tool);e.classList.add('jy-seat');}}
  var auto='',autoAt=0;
  function follow(name){auto=name;autoAt=Date.now();doc.body.setAttribute('data-seat-auto',name);}
  function drop(){auto='';doc.body.removeAttribute('data-seat-auto');}
  function carry(){
    if(!auto)return;
    var room=doc.getElementById('step-2'),phase=room&&room.getAttribute('data-draw-phase'),go=doc.getElementById('tarot-dock-action');
    if(room&&room.getClientRects().length&&go&&!go.disabled&&(auto==='table'&&phase==='ready'||auto==='read'&&phase==='complete')){auto='';go.click();setTimeout(drop,auto==='read'?400:1500);return;}
    if(Date.now()-autoAt>6000)drop();
  }
  doc.addEventListener('click',function(e){
    var b=e.target&&e.target.closest&&e.target.closest('#btn-tool-go,.tar3d-btn');if(!b)return;
    if(b.id==='btn-tool-go'){var inp=doc.getElementById('input-screen');if(inp&&inp.getAttribute('data-atelier-mode')!=='ootk')follow('table');}
    else if(/看.*牌陣與解讀/.test(b.textContent||'')&&doc.body.getAttribute('data-seat')==='tarot')follow('read');
    if(auto)[30,120,260,500,900,1500,2400].forEach(function(t){setTimeout(carry,t);});
  },true);
  function sync(){
    carry();
    if(doc.hidden)return;
    for(var id in ROOM)set(doc.getElementById(id),ROOM[id]);
    var s=doc.getElementById('bzs-screen');if(s){var st=root.BaziSuiteUI&&root.BaziSuiteUI.getState?root.BaziSuiteUI.getState():null,tab=st&&(st.tab||st.view)||'';set(s,tab==='personality'?'personality':tab==='compat'||tab==='relationship'?'compat':'bazi');}
    var home=doc.getElementById('hook-screen'),inp=doc.getElementById('input-screen'),card=home&&!home.getClientRects().length;
    if(inp&&card){var mode=inp.getAttribute('data-atelier-mode')==='ootk'?'ootk':'tarot';set(doc.body,mode);var ask=inp.getClientRects().length?'ask':'table';if(doc.body.getAttribute('data-seat-phase')!==ask)doc.body.setAttribute('data-seat-phase',ask);}else if(doc.body.hasAttribute('data-seat')){doc.body.removeAttribute('data-seat');doc.body.classList.remove('jy-seat');doc.body.removeAttribute('data-seat-phase');}
  }
  setInterval(sync,300);doc.addEventListener('click',function(){setTimeout(sync,0);setTimeout(sync,60);});doc.addEventListener('visibilitychange',sync);
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',sync);else sync();
  root.JYSeat=Object.freeze({version:'20261226-seat1',sync:sync});
})(window);
