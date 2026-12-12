/* Decorative engravings. No random numbers, birth data or draw state. */
(() => {
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const rotate=(deg,shape)=>'<g transform="rotate('+deg+')">'+shape+'</g>';
  const ring=(n,shape)=>repeat(n,i=>rotate(360*i/n,shape));
  const path=d=>'<path d="'+d+'"/>';
  const circle=(r,x=0,y=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const rect=(x,y,w,h,r=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
  const gem=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r+')" stroke="none" fill="currentColor">'+path('M0 -1 Q.12 -.12 1 0 Q.12 .12 0 1 Q-.12 .12 -1 0 Q-.12 -.12 0 -1Z')+'</g>';
  const inset=shape=>'<g fill="#111e30">'+shape+'</g>';
  const orbit=ring(12,circle(1.5,0,-44)+path('M0 -49V-47'))+circle(47)+circle(40)+
    '<circle r="43" stroke-width="3" stroke-dasharray=".45 1.8" opacity=".62"/>';
  const moon=path('M8 -19A21 21 0 1 0 20 11A18 18 0 0 1 8 -19Z');
  const coin=inset(circle(14))+circle(11)+rect(-4,-4,8,8,0)+ring(4,path('M-2 -8H2'));
  const icons={
    tarot:()=>[-24,24,0].map(a=>'<g transform="rotate('+a+' 0 26)">'+inset(rect(-15,-26,30,49,3))+rect(-12,-23,24,43)+gem(0,-2,12)+circle(9,0,-2)+'</g>').join(''),
    ootk:()=>path('M-24 23V-5A24 24 0 0 1 24 -5V23ZM-19 23V-5A19 19 0 0 1 19 -5V23M0 1V24H9V19H5V15H9')+circle(8,0,-7)+circle(4,0,-7)+gem(0,-22,4),
    lenormand:()=>rect(-27,-12,54,34,3)+path('M-27 -12L0 9L27 -12M-27 22L-6 5M27 22L6 5')+inset(circle(6,0,6))+gem(0,6,5)+gem(0,-22,9)+gem(15,-18,4)+gem(-15,-18,4),
    bazi:()=>repeat(4,i=>{const x=-26+i*14;return rect(x,-22,10,44,2)+rect(x-1,-25,12,5)+rect(x-1,20,12,5)+path('M'+(x+5)+' -14V14')+gem(x+5,0,5)}),
    compat:()=>circle(20,-10,0)+circle(20,10,0)+rotate(-28,'<ellipse rx="34" ry="9"/>')+gem(0,0,9)+gem(16,-19,5)+gem(-16,19,5),
    ziwei:()=>circle(28)+circle(19)+ring(12,path('M0 -28V-19'))+path('M-23 -3L-10 5L-4 -12L12 -5L16 12L26 10')+gem(-23,-3,5)+gem(-10,5,5)+gem(-4,-12,6)+gem(12,-5,6)+gem(16,12,4),
    meihua:()=>ring(5,path('M0 -6C-31 -35 31 -35 0 -6Z')+circle(1.6,0,-14))+circle(6)+gem(0,0,5),
    oracle:()=>[-19,-7,9,19].map(a=>rotate(a,rect(-2,-32,5,40))).join('')+inset(path('M-20 -7H20L15 26H-15Z'))+path('M-19 -2H19M-15 21H15')+gem(0,9,10),
    vedic:()=>ring(8,path('M0 -4Q-16 -14 0 -32Q16 -14 0 -4Z'))+inset(circle(11))+circle(8)+gem(0,0,6),
    western:()=>circle(29)+ring(12,path('M0 -29V-24'))+ring(8,path('M0 -22L4 -5L0 0L-4 -5Z'))+inset(circle(8))+gem(0,0,8),
    liuyao:()=>'<g transform="translate(-14 10)">'+coin+'</g><g transform="translate(14 10)">'+coin+'</g><g transform="translate(0 -13)">'+coin+'</g>',
    yijing:()=>repeat(6,i=>i%3===1?rect(-23,i*8-22,20,4)+rect(3,i*8-22,20,4):rect(-23,i*8-22,46,4)),
    name:()=>rect(-22,-27,44,54,4)+rect(-18,-23,36,46,1)+path('M-4 -18L-13 -7M-8 -14H10Q6 -3 -12 4M-6 -10L0 -5')+rect(-8,3,19,13,0),
    liuren:()=>rect(-23,-23,46,46)+rotate(45,rect(-22,-22,44,44))+inset(circle(21))+ring(12,path('M0 -20V-15'))+circle(12)+rotate(24,path('M0 -14L5 0L0 14L-5 0Z')),
    personality:()=>ring(5,circle(3,0,-26)+path('M0 -23V0'))+path('M0 -26L25 -8L15 21H-15L-25 -8ZM0 -19L12 -4L14 19L-7 10L-18 -6Z')+gem(0,0,6)
  };
  function seal(method){
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','-52 -52 104 104');svg.setAttribute('aria-hidden','true');
    svg.classList.add('mg-seal');
    svg.innerHTML='<g stroke="currentColor" fill="none" stroke-linejoin="round"><g class="mg-wheel" stroke-width=".6">'+orbit+
      ring(4,gem(0,-44,6))+'</g><g class="mg-mark" stroke-width="1.5">'+icons[method]()+'</g></g>';
    return svg;
  }
  const categories=[
    ['全部',Object.keys(icons)],['抽牌求籤',['tarot','ootk','lenormand','oracle']],
    ['命盤合參',['bazi','ziwei','compat','western','vedic']],['卜卦問事',['liuyao','yijing','meihua','liuren']],
    ['認識自己',['name','personality']]
  ];
  function gallery(grid){
    if(grid.dataset.gallery)return;
    grid.dataset.gallery='0';
    const extra=document.createElement('button');
    extra.type='button';extra.className='at-tool';extra.dataset.tool='personality';
    extra.innerHTML='<span class="at-tool-top"><span class="at-tool-kicker">習慣與反應</span><span class="at-tool-number">15</span></span><span class="at-art" aria-hidden="true"></span><strong>五軸人格</strong><span class="at-tool-desc">我在壓力下，會怎麼回應？</span><span class="at-tool-foot"><span>生日探索模型</span><span class="at-tool-arrow" aria-hidden="true">↗</span></span>';
    extra.onclick=()=>window._atelierChoose('personality');
    grid.append(extra);
    const tiles=[...grid.querySelectorAll('.at-tool')];
    for(const tile of tiles){
      const art=tile.querySelector('.at-art');
      if(!art||!Object.hasOwn(icons,tile.dataset.tool))continue;
      art.classList.add('mg-engraving');art.replaceChildren(seal(tile.dataset.tool));
    }
    // Light follows a fine pointer. Touch leaves scrolling and selection native.
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let active,frame;
    function release(){
      cancelAnimationFrame(frame);
      if(active){
        active.style.removeProperty('--shine-x');
        active.style.removeProperty('--shine-y');
        active=null;
      }
    }
    grid.addEventListener('pointermove',event=>{
      if(event.pointerType!=='mouse'||motion.matches)return;
      const tile=event.target.closest('.at-tool');
      if(active!==tile)release();
      if(!tile)return;
      active=tile;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const box=tile.getBoundingClientRect();
        if(!box.width||!box.height)return;
        tile.style.setProperty('--shine-x',((event.clientX-box.left)*100/box.width).toFixed(1)+'%');
        tile.style.setProperty('--shine-y',((event.clientY-box.top)*100/box.height).toFixed(1)+'%');
      });
    },{passive:true});
    grid.addEventListener('pointerleave',release);
    const nav=document.createElement('nav');
    nav.className='mg-tabs';nav.setAttribute('aria-label','依類型挑選工具');
    const status=document.createElement('span');status.setAttribute('role','status');
    categories.forEach(([label,methods],i)=>{
      const btn=document.createElement('button');
      btn.type='button';btn.textContent=label;btn.setAttribute('aria-pressed',String(i===0));
      btn.onclick=()=>{
        for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===btn));
        grid.dataset.gallery=String(i);
        let count=0;
        for(const tile of tiles){
          tile.hidden=!methods.includes(tile.dataset.tool);
          if(!tile.hidden)tile.style.setProperty('--delay',Math.min(5,count++)*42+'ms');
        }
        status.textContent=count+' 種方法';
      };
      nav.append(btn);
    });
    status.textContent=tiles.length+' 種方法';nav.append(status);grid.before(nav);
  }

  // Ornament is distinct from the reading and never intercepts a gesture.
  const stages=['.at-hero-art','.jc-portrait','.wx-entry-art','.vd-entry-art','.lr-invitation-art',
    '.nm-stage','.gw-stage-side','.jr-world','.jc-piece','.orc-q-input-wrap'];
  const filter=stages.join(',')+',.at-tools';
  const visibility=window.IntersectionObserver&&new IntersectionObserver(list=>{
    for(const item of list)item.target.classList.toggle('mg-awake',item.isIntersecting);
  });
  function decorate(host){
    if(host.matches('.at-tools')){gallery(host);return;}
    if(host.querySelector(':scope > .mg-sky'))return;
    const sky=document.createElement('span');sky.className='mg-sky';sky.setAttribute('aria-hidden','true');
    const hero=host.matches('.at-hero-art'),portrait=host.matches('.jc-portrait');
    if(hero||portrait||host.matches('.jr-world,.jc-piece')){
      const dial=document.createElementNS(ns,'svg');dial.setAttribute('viewBox','-55 -55 110 110');
      dial.innerHTML='<g fill="none" stroke="currentColor" stroke-width=".3"><g class="mg-wheel">'+orbit+ring(8,gem(0,-47,3))+
        circle(51)+'</g><g class="mg-lace">'+ring(12,path('M0 -50 Q-16 -37 0 -25 Q16 -37 0 -50Z')+gem(0,-36,2))+'</g></g>';
      sky.append(dial);
    }
    const points=document.createElementNS(ns,'svg');
    points.setAttribute('viewBox','0 0 300 200');points.setAttribute('preserveAspectRatio','xMidYMid slice');
    points.classList.add('mg-points');
    points.innerHTML=repeat(3,k=>'<g>'+repeat(hero?28:10,i=>{
      const x=(i*89+31*k+13)%300,y=(i*i*17+43*k+9)%200;
      return i%6?'<circle cx="'+x+'" cy="'+y+'" r="'+(.4+i%3*.25)+'" fill="currentColor"/>':gem(x,y,2+i%4);
    })+'</g>');
    sky.append(points);
    host.prepend(sky);
    if(visibility)visibility.observe(sky);else sky.classList.add('mg-awake');
  }
  function scan(node,add){
    if(node.nodeType!==1||node.namespaceURI===ns)return;
    if(add){
      if(node.matches(filter))decorate(node);
      if(node.firstElementChild)node.querySelectorAll(filter).forEach(decorate);
    }else if(visibility&&!node.isConnected){
      if(node.matches('.mg-sky'))visibility.unobserve(node);
      if(node.firstElementChild)node.querySelectorAll('.mg-sky').forEach(s=>visibility.unobserve(s));
    }
  }
  function start(){
    scan(document.body,true);
    new MutationObserver(records=>{
      for(const r of records){
        for(const node of r.removedNodes)scan(node,false);
        for(const node of r.addedNodes)if(node.isConnected)scan(node,true);
      }
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
