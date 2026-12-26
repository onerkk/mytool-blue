/* Question preview only: never changes a draw or switches a system without a click. */
(function(root){
  'use strict';
  var fields={'p-question':'personality','f-question':'tarot','f2-question':'tarot','ln-q':'lenormand','orc-q-input':'oracle','mhx-q':'meihua','bzx-q':'bazi','zw-q':'ziwei','wx-question':'astro','vd-question':'vedic','ly-q':'liuyao','yj-q':'yijing','lr-question':'liuren','nm-question':'name','c-question':'compat'};
  var targets={personality:'p-question',ootk:'f-question',tarot:'f-question',lenormand:'ln-q',oracle:'orc-q-input',meihua:'mhx-q',bazi:'bzx-q',ziwei:'zw-q',astro:'wx-question',vedic:'vd-question',liuyao:'ly-q',yijing:'yj-q',liuren:'lr-question',name:'nm-question',compat:'c-question'};
  var pending=null,preference=null;
  function populate(){
    if(!pending)return;
    var input=document.getElementById(targets[pending.system]);if(!input)return;
    if(input.value&&input.value!==pending.question&&!root.confirm('要用新問題取代原本輸入的問題嗎？')){pending=null;return;}
    input.value=pending.question;pending=null;input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function switchSystem(from,to,question,noBirth){
    if(from==='home')preference=noBirth?{system:to,question:question}:null;
    else if(preference)preference.system=to;
    if(typeof root._atelierChoose!=='function')return;
    var close={lenormand:'_lenormandClose',oracle:'_oracleClose',meihua:'_meihuaClose',bazi:'_baziClose',ziwei:'_zwClose',liuyao:'_liuyaoClose',yijing:'_yijingClose',liuren:'_liurenClose',name:'_nameClose'}[from];
    if(from==='liuren'&&root.JYLiurenRoom&&typeof root.JYLiurenRoom.close==='function')root.JYLiurenRoom.close();
    if(from==='name'&&root.JYNameRoom&&typeof root.JYNameRoom.close==='function')root.JYNameRoom.close();
    if((from==='compat'||from==='personality')&&root.BaziSuiteUI&&typeof root.BaziSuiteUI.close==='function')root.BaziSuiteUI.close();
    if(close&&typeof root[close]==='function')root[close]();
    if(from==='astro'&&root.JYWesternUI)root.JYWesternUI.close();
    if(from==='vedic'&&root.JYVedicUI)root.JYVedicUI.close();
    pending={system:to,question:question};root._atelierChoose(to==='astro'?'western':to);
    populate();
    if(pending&&root.MutationObserver){
      var request=pending,observer=new MutationObserver(function(){
        if(pending===request)populate();
        if(pending!==request)observer.disconnect();
      });
      observer.observe(document.body,{childList:true,subtree:true});
      setTimeout(function(){observer.disconnect();if(pending===request){pending=null;root.alert('這個工具尚未回到提問頁，請返回首頁再開啟問題。');}},5000);
    }
  }
  function render(input){
    var F=root.JYTarotFoundation,system=fields[input.id];if(!F||!system)return;
    var id='jy-recommend-'+input.id,host=document.getElementById(id);
    if(!host){host=document.createElement('div');host.id=id;host.className='jy-question-recommendation';host.setAttribute('aria-live','polite');input.parentNode.insertBefore(host,input.nextSibling);}
    host.textContent='';var q=input.value.trim();host.hidden=!q;if(!q)return;
    if(input.id==='f-question'&&document.getElementById('input-screen')?.dataset?.atelierMode==='ootk')system='ootk';
    var rec=F.recommendSystem(q,{current:system,noBirthData:preference?.system===system&&preference.question===q}),copy=document.createElement('p');
    if(root.JYReadingWorkflow?.careContext?.(q)?.level==='safety-first'){
      copy.textContent='先找信任的人陪你，若有立即危險，請聯絡當地緊急服務。';host.appendChild(copy);return;
    }
    if(!rec.system||rec.system===system){copy.textContent=!rec.system?rec.reason:'這題用'+rec.label+'合適：'+rec.reason+'。';}
    else if(rec.stay&&rec.stay.system===system){copy.textContent=rec.stay.reason+'；也能改用'+rec.label+'（'+rec.reason+'）。';}
    else{copy.textContent='這題更適合'+rec.label+'：'+rec.reason+'。';}
    const boundary=root.JYReadingWorkflow?.readingBoundary?.(system,q);
    if(boundary){
      if(rec.system===system&&/^(?:身體的事|看得出這陣子|看得出協商)/.test(boundary))copy.textContent=boundary;
      else copy.textContent+=boundary;
    }
    host.appendChild(copy);
    var actions=document.createElement('div');actions.className='jy-recommend-actions';
    var makeBtn=function(sys,label,primary){var b=document.createElement('button');b.type='button';b.setAttribute('data-tool',sys==='astro'?'western':sys);b.setAttribute('data-room-title',label);b.className='btn btn-sm '+(primary?'btn-primary':'btn-outline');b.textContent=(primary?'改用':'也可用')+label;b.addEventListener('click',function(){switchSystem(system,sys,q);});return b;};
    if(rec.system!==system&&targets[rec.system]&&!(rec.stay&&rec.stay.system===system&&rec.system===system))actions.appendChild(makeBtn(rec.system,rec.label,true));
    (rec.alternatives||[]).forEach(function(a){if(a.system!==system&&targets[a.system])actions.appendChild(makeBtn(a.system,a.label,false));});
    if(rec.alternatives&&rec.alternatives.length){var alt=document.createElement('p');alt.className='jy-recommend-alt';alt.textContent='也可以：'+rec.alternatives.map(function(a){return a.label+(a.reason?'（'+a.reason+'）':'');}).join('；');host.appendChild(alt);}
    if((actions.childNodes||actions.children||[]).length)host.appendChild(actions);
    if(system==='tarot'&&rec.system==='tarot'){
      var route=F.routeQuestion(q),manual=root._forcedSpread;
      var plan=manual?F.instantiateMethod(manual,route.compiledQuestion):route.methodPlan;
      var detail=document.createElement('p');
      detail.textContent=plan?(manual?'手動選擇：':'牌陣建議：')+plan.label+'（'+plan.count+' 張）。'+(manual?'':route.reason):route.reason;
      if(plan?.id==='either_or'&&rec.plan.options.length===2)
        detail.textContent+='\nA：'+rec.plan.options[0]+'\nB：'+rec.plan.options[1]+(rec.plan.implicitChoice?'\n第二路是暫不行動的對照。抽牌前可修改原題。':'');
      if(plan&&plan.branches)detail.textContent+='\n'+plan.branches.map(function(b,i){return (i+1)+'. '+b.question+(b.scope?'〔'+b.scope+'〕':'');}).join('\n');
      if(route.ready===false)detail.textContent+='\n'+route.questionPlan.notes.join(' ');
      if(manual&&plan.missingObservables.length)detail.textContent+='\n本陣沒有獨立位置回答：'+plan.missingObservables.map(function(k){return F.OBSERVABLES[k]||k;}).join('、');
      host.appendChild(detail);
    }
    if(rec.birthDataRequired&&rec.system===system){var birth=document.createElement('p');birth.textContent='排盤前需填寫出生日期、時間等資料。';host.appendChild(birth);}
  }
  function enhance(container){populate();Object.keys(fields).forEach(function(id){var input=document.getElementById(id);if(input&&(!container||container.contains(input)))render(input);});}
  document.addEventListener('input',function(e){if(!e.isComposing&&e.target&&fields[e.target.id])render(e.target);});
  document.addEventListener('focusin',function(e){if(e.target&&fields[e.target.id])render(e.target);});
  document.addEventListener('DOMContentLoaded',function(){enhance();});
  root.JYReadingRecommender={render:render,enhance:enhance,switchTo:switchSystem};
})(window);
