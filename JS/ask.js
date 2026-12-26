/* The intake never casts a chart or stores a question. */
(function(root){
  'use strict';
  const scope={
    bazi:'用出生資料看長期特質，對照不同年份的機會和壓力。',
    ziwei:'用出生日期和時辰排十二宮，看工作、家庭等面向如何互相影響。',
    compat:'需要雙方出生資料，分別看彼此的需求，再看相處時容易卡在哪裡。',
    astro:'用出生時間與地點排星盤，對照本命與行運。',
    vedic:'用出生時間與地點看本命、分盤和運期的交會。',
    name:'準備姓氏和名字。比較名字時，會用相同的筆畫和讀音標準。',
    personality:'用生日探索自己的反應傾向，五軸是本站的自我觀察模型。',
    tarot:'從牌位看處境和阻力。若在兩個選項間猶豫，請寫出兩條路。',
    ootk:'選一張代表牌，逐輪追蹤事件線索。若中途停下，只讀已完成的部分。',
    lenormand:'把相鄰的牌連起來讀，適合梳理近期消息與人際互動。',
    oracle:'靜下心求一支籤，從最切題的那句詩看眼下該留意什麼。',
    liuyao:'擲錢六次，看一件事的助力和阻力。可補上你在意的期限。',
    liuren:'依問事時間看事情的起因、轉折和走向，請確認時間與所在地。',
    yijing:'從卦爻辭看現在適合前進、等待，還是調整做法。',
    meihua:'可用時間或報數起卦，看局勢變化對自己是否有利。'
  };
  let dialog;
  function build(){
    const d=document.createElement('dialog');
    d.id='jy-ask';d.setAttribute('aria-labelledby','jy-ask-title');
    d.innerHTML=`<form method="dialog">
      <button class="ask-close" type="button" aria-label="回首頁">×</button>
      <div class="ask-orbit" aria-hidden="true"><i></i></div>
      <h2 id="jy-ask-title">此刻，最想弄懂什麼？</h2>
      <label for="ask-q">寫下心裡的話，一句就好。</label>
      <textarea id="ask-q" rows="3" maxlength="1000" required autofocus placeholder="例如，我想轉職，該留下還是接受新公司的邀請？"></textarea>
      <label class="ask-birth"><input type="checkbox">不提供出生資料</label>
      <button class="ask-go">幫我選方法</button>
      <section aria-live="polite" tabindex="-1" hidden></section>
      <small>只帶入這次的問題。複製提示詞後，建議在無記憶的臨時對話解讀。</small>
    </form>`;
    document.body.append(d);
    const form=d.querySelector('form'),q=d.querySelector('textarea'),birth=d.querySelector('input'),
      go=d.querySelector('.ask-go'),panel=d.querySelector('section');
    function reset(){panel.replaceChildren();panel.hidden=true;go.hidden=false;q.setCustomValidity('');}
    function add(tag,content){
      const el=document.createElement(tag);el.textContent=content;
      if(tag==='button')el.type='button';
      panel.append(el);return el;
    }
    form.oninput=reset;
    d.querySelector('.ask-close').onclick=()=>d.close();
    d.onclose=()=>{reset();form.reset();};
    form.onsubmit=e=>{
      e.preventDefault();reset();
      const question=q.value.trim();
      if(!question){q.setCustomValidity('請寫下想問的事');q.reportValidity();return;}
      panel.hidden=false;go.hidden=true;
      if(root.JYReadingWorkflow?.careContext(question)?.level==='safety-first'){
        add('p','現在先顧好你的安全。請找可信任的人陪你，若有立即危險，請立即聯絡當地緊急服務。');
      }else{
        const rec=root.JYTarotFoundation.recommendSystem(question,{noBirthData:birth.checked});
        // 像詐騙、有人動手、高薪找人出國：先講這件事，方法放在後面
        const first=root.JYSinglePaste?.urgentFor?.(question)||[];
        if(first.length)add('p',first.join('')).className='ask-urgent';
        if(!rec.system)add('p',rec.reason);
        else{
          add('h3',rec.label);
          add('p',first.length?'先把上面那件事處理好。之後想靜下來看看自己的處境，再用這幾種。':rec.explicit?scope[rec.system]:rec.reason+'。'+scope[rec.system]);
          if(root.JYTarotFoundation.detectExactValueRequest(question))add('p','盤面可看方向與條件，精確數字需要另外核對。');
          if(/^(我|最近|現在|真的|好|很|感到|有點|覺得|不知道|該|怎麼辦|迷茫|迷惘|困惑|煩|累|無助|[？?，。\s])+$/.test(question))
            add('p','想不到怎麼問也沒關係。可以補一句「最近最讓我放不下的是……」，再看一次建議。');
          [rec,...rec.alternatives].forEach((item,i)=>{
            const btn=add('button',(i?'改用':'前往')+item.label+(i&&item.birthDataRequired?' · 需出生資料':'')+' ↗');
            btn.dataset.method=item.system;
            btn.dataset.tool=item.system==='astro'?'western':item.system;
            btn.dataset.roomTitle=item.label;
            btn.onclick=()=>{
              const noBirth=birth.checked;
              d.close();
              root.JYReadingRecommender.switchTo('home',item.system,question,noBirth);
            };
          });
        }
      }
      panel.focus();
    };
    return d;
  }
  root.JYAsk={open(value=''){
    dialog=dialog||build();dialog.querySelector('textarea').value=value;dialog.showModal();
  }};
})(window);
