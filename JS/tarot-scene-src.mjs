import * as T from 'three';
import {realStage,glowTexture} from './real-stage.mjs';
/* 靜月塔羅・立體牌桌 第二版（2026-11-12）
 * 第一版被使用者退回：牌桌只是一片藍色平面、牌很小、洗牌是牌自己繞圈，動作不像真的在讀牌。
 * 這一版照實際讀牌的手順做，每一步牌走的都是真的會走的路：
 *   洗牌＝牌攤滿桌面，手指推到哪、哪裡的牌就被推開、滑動、轉向（沒有碰的牌不會自己動；不動手時由兩隻看不見的手代洗）
 *   收牌＝往中間攏成一堆，再敲齊成一疊　切牌＝上三分之一抬起放左邊、中間三分之一再放更左，然後反著疊回去
 *   開牌＝整疊放在左邊，一路往右推開成弧　選牌＝那張牌先往自己這邊抽出來，再放到牌陣上它該在的位置
 *   翻牌＝掀起、沿長邊翻面、落下
 * 畫面（2026-12-23）：桌子、金繡桌布、燭臺、水晶球、紫晶、沙漏與月窗改用離線光線追蹤的實景（JS/real-stage.mjs），牌與牌影即時畫在同一組鏡頭與燈光裡。
 * 抽到哪張與正逆位仍由原塔羅程式決定。
 */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t);},easeOut=t=>1-Math.pow(1-clamp(t),3);
const CW=.7,CL=1.2,CT=.011,CP=.0052;/* CP：整疊時每張往上疊的高度，78 張約 4 公分，和真牌一樣 */
function cardGeometry(){
  const s=new T.Shape(),w=CW/2,h=CL/2,r=.055;
  s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
  let g=new T.ExtrudeGeometry(s,{depth:CT,bevelEnabled:false,curveSegments:5});g.translate(0,0,-CT/2);g.rotateX(-Math.PI/2);if(g.index){const ng=g.toNonIndexed();g.dispose();g=ng;}
  const p=g.attributes.position,n=g.attributes.normal,B=[[],[],[]];
  for(let t=0;t<p.count;t+=3){const ny=(n.getY(t)+n.getY(t+1)+n.getY(t+2))/3,b=ny>.5?0:ny<-.5?1:2;for(let k=0;k<3;k++){const i=t+k,x=p.getX(i),z=p.getZ(i);let u=(x+w)/CW;const v=(-z+h)/CL;if(b===1)u=1-u;B[b].push(x,p.getY(i),z,n.getX(i),n.getY(i),n.getZ(i),u,v);}}
  const all=B[0].concat(B[1],B[2]),cnt=all.length/8,pos=new Float32Array(cnt*3),nor=new Float32Array(cnt*3),uv=new Float32Array(cnt*2);
  for(let i=0;i<cnt;i++){pos.set(all.slice(i*8,i*8+3),i*3);nor.set(all.slice(i*8+3,i*8+6),i*3);uv.set(all.slice(i*8+6,i*8+8),i*2);}
  const out=new T.BufferGeometry();out.setAttribute('position',new T.BufferAttribute(pos,3));out.setAttribute('normal',new T.BufferAttribute(nor,3));out.setAttribute('uv',new T.BufferAttribute(uv,2));
  const a=B[0].length/8,b2=B[1].length/8,c=B[2].length/8;out.addGroup(0,a,0);out.addGroup(a,b2,1);out.addGroup(a+b2,c,2);g.dispose();return out;
}
// 各牌陣在桌上真正的擺法（單位：一張牌的寬與高；x 向右、y 向使用者）。沒有登記的牌陣依張數排成一到兩排。
const LAYOUTS={
  three_card:[[-1.1,0],[0,0],[1.1,0]],
  five_card:[[0,0],[-1.15,0],[1.15,0],[0,1.08],[0,-1.08]],
  either_or:[[0,1.08],[-1.15,0],[1.15,0],[-1.15,-1.08],[1.15,-1.08]],
  celtic_cross:[[-.95,0],[-.95,0,1],[-.95,1.1],[-2.1,0],[-.95,-1.1],[.2,0],[1.55,1.65],[1.55,.55],[1.55,-.55],[1.55,-1.65]]
};
export function create(host,opts){
  opts=opts||{};const N=Math.max(12,opts.count||78),third=Math.floor(N/3);
  const stage=realStage(host,opts.scene||'tarot',{maxDpr:2,shadow:2048,soft:5,onFail:()=>{if(onLost)onLost();}}),{scene,camera,renderer,loader,keep,res,el}=stage;let onLost=null;stage.onLost(()=>{if(onLost)onLost();});
  el.className='tar3d-canvas';
  // 翻牌時的金光、光裡的浮塵（不會動的燈與物件都在實景底圖裡）
  const glowTex=glowTexture(keep),gold=new T.PointLight(0xffd68a,0,9,1.5);scene.add(gold);
  const halo=new T.Mesh(keep(new T.PlaneGeometry(1,1)),keep(new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,toneMapped:false})));halo.rotation.x=-Math.PI/2;scene.add(halo);
  const dust=(()=>{const n=110,p=new Float32Array(n*3);let sd=17;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};for(let i=0;i<n;i++){p[i*3]=(rnd()-.5)*8;p[i*3+1]=.4+rnd()*4.6;p[i*3+2]=(rnd()-.5)*7;}const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,keep(new T.PointsMaterial({color:0xffd9a0,size:.035,map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.5,toneMapped:false})));scene.add(m);return m;})();
  // ── 牌：圓角、有厚度；上面牌背、下面牌面（翻開時才貼上真正抽到的那張）、側邊燙金 ──
  const backTex=keep(loader.load(opts.back||'assets/cards/bright-20261011/tarot/back.webp'));backTex.colorSpace=T.SRGBColorSpace;backTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const backMat=keep(new T.MeshPhysicalMaterial({map:backTex,roughness:.50,metalness:0,specularIntensity:.55,clearcoat:.12,clearcoatRoughness:.35})),blankMat=keep(new T.MeshStandardMaterial({color:0xf3ead6,roughness:.7})),edgeMats=[0xe2d4b6,0xcdbd9b,0xefe3c8,0xb9a884].map(c=>keep(new T.MeshStandardMaterial({color:c,roughness:.85,metalness:0})));/* 牌的側邊改回紙色：整疊牌堆起來才像一疊紙牌，不是一塊金磚 */
  const geo=keep(cardGeometry()),cards=[];
  for(let i=0;i<N;i++){const m=new T.Mesh(geo,[backMat,blankMat,edgeMats[(i*7)%4]]);m.castShadow=true;m.receiveShadow=true;m.userData.i=i;scene.add(m);
    cards.push({m,i,x:0,y:CT/2+i*CP,z:0,ry:0,rz:0,vx:0,vz:0,vr:0,tx:0,ty:CT/2+i*CP,tz:0,try_:0,trz:0,k:7,delay:0,picked:-1,scale:1,ts:1,lift:0,arc:0,arcT:0,arcD:0,h:(i*.6180339)%1});}
  // ── 狀態 ──
  let mode='stack',t0=0,now=0,disposed=false,scroll=0,scrollV=0,hover=-1,slots=[],labels=[],revealGlow=0,hand=null,handPrev=null,lastTouch=0;
  const order=[];for(let i=0;i<N;i++)order.push(i);
  const remaining=()=>order.filter(i=>cards[i].picked<0);
  const arcTo=(c,x,y,z,h,d)=>{c.ax=c.x;c.ay=c.y;c.az=c.z;c.bx=x;c.by=y;c.bz=z;c.arc=h;c.arcT=now+(c.delay||0);c.arcD=d;c.tx=x;c.ty=y;c.tz=z;};
  function label(text,line){if(document.fonts&&document.fonts.load)try{document.fonts.load('500 50px "Noto Serif TC"',text);}catch(_){}const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(236,210,150,.96)';{const s2=String(text||'').replace(/^\s*\d+\s*[\.、．]\s*/,'');if(line){g.fillStyle='#fff0c6';g.shadowColor='rgba(4,8,26,.95)';g.shadowBlur=14;g.font='600 '+Math.min(46,Math.floor(500/Math.max(1,s2.length)))+'px "Noto Serif TC","Songti TC",serif';for(let k=0;k<3;k++)g.fillText(s2,256,80);}else if(s2.length<=7){g.font='500 50px "Noto Serif TC","Songti TC",serif';g.fillText(s2,256,52);}else{g.font='500 40px "Noto Serif TC","Songti TC",serif';const h=Math.ceil(Math.min(s2.length,22)/2);g.fillText(s2.slice(0,h),256,44);g.fillText(s2.slice(h,22),256,100);}}const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(keep(new T.PlaneGeometry(1.3,.406)),keep(new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0})));m.rotation.x=-Math.PI/2;scene.add(m);return m;}
  let layoutCols=0,layoutGroups=null,fitted=true,midZ=2.05;
  // 張數多的牌陣在窄手機上，最外面那兩張要整張留在畫面裡：鏡頭停好以後量一次，排不下就整組縮一點
  function fitSlots(){if(fitted)return;fitted=true;if(slots.length<=10)return;camera.updateMatrixWorld();let w=0;for(const s of slots)for(const k of[-1,1]){tmp.set(s.x+k*CW*s.s/2,.02,s.z+CL*s.s/2).project(camera);w=Math.max(w,Math.abs(tmp.x));}
    if(w>.9){const f=.9/w;slots.forEach(s=>{s.x*=f;s.s*=f;s.z=midZ+(s.z-midZ)*(layoutGroups?Math.sqrt(f):f);});labels.forEach(l=>{if(l.userData.group){const a=slots[l.userData.group[0]],b=slots[l.userData.group[1]];l.position.x=(a.x+b.x)/2;l.position.z=a.z-CL*a.s/2-.15;}else{l.position.x*=f;l.position.z=midZ+(l.position.z-midZ)*f;l.scale.multiplyScalar(f);}});}}
  function layoutSlots(n,id,names){fitted=false;labels.forEach(l=>scene.remove(l));labels=[];let raw=LAYOUTS[id]&&LAYOUTS[id].length===n?LAYOUTS[id]:null;
    const G=!raw&&layoutGroups&&layoutGroups.length>1?layoutGroups:null,step=G?1.42:1.12;
    if(!raw){raw=[];const cols=layoutCols||(n<=5?n:n<=10?Math.ceil(n/2):9),rows=Math.ceil(n/cols);for(let i=0;i<n;i++){const r=Math.floor(i/cols),inRow=r===rows-1&&!G?n-cols*(rows-1):cols,c=i%cols;raw.push([(c-(inRow-1)/2)*1.12,(r-(rows-1)/2)*step]);}}
    let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;for(const p of raw){minx=Math.min(minx,p[0]-.5);maxx=Math.max(maxx,p[0]+.5);miny=Math.min(miny,p[1]-(G?.78:.5));maxy=Math.max(maxy,p[1]+.5);}
    const sc=Math.min(1.25,3.75/((maxx-minx)*CW),(G?5.1:n>10?4.0:3.5)/((maxy-miny)*(CL+.2))),cx=(minx+maxx)/2,cy=(miny+maxy)/2;midZ=G?2.4:2.05;
    slots=raw.map((p,i)=>({x:(p[0]-cx)*CW*sc*1.06,z:midZ+(p[1]-cy)*(CL+.2)*sc,s:sc,cross:!!p[2]}));
    if(G){const per=n/G.length;G.forEach((text,k)=>{const a=slots[k*per],b=slots[k*per+per-1];if(!a||!b)return;const l=label(text,1);l.userData.slot=k*per;l.userData.group=[k*per,k*per+per-1];l.scale.setScalar(1.55);l.position.set((a.x+b.x)/2,.004,a.z-CL*a.s/2-.15);labels.push(l);});return;}
    slots.forEach((s,i)=>{if(n>10||!(names&&names[i]))return;const l=label(names[i]);l.userData.slot=i;l.scale.setScalar(s.s);l.position.set(s.x,.004,s.z+(s.cross?CW:CL)*s.s/2+.25*s.s);labels.push(l);});}
  function ribbonTarget(idx){const cnt=remaining().length,u=idx-scroll,x=u*.4;return {x,y:CT/2+.002+idx*.0021,z:-.55+x*x*.03,ry:-x*.07,vis:Math.abs(u)<11};}
  function setMode(m,info){mode=m;t0=now;info=info||{};
    if(m==='stack'){cards.forEach((c,i)=>{c.tx=0;c.tz=.2;c.ty=CT/2+i*CP;c.try_=0;c.trz=0;c.k=8;c.ts=1.25;});stage.shot('A',{zoom:1.32,y:-.16});}
    else if(m==='wash'){let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};cards.forEach((c,i)=>{const a=rnd()*6.283,r=Math.sqrt(rnd())*2.5;c.delay=i*.006;c.vx=0;c.vz=0;c.vr=0;c.ts=1.15;c.spread={x:Math.cos(a)*r*1.05,z:.3+Math.sin(a)*r*.8,ry:(rnd()-.5)*5};c.ty=CT/2+((i*31)%N)*.0022;});stage.shot('A',{zoom:1.02,y:-.06});if(stage.M.shots.B)stage.preload('B');hand=null;handPrev=null;lastTouch=now;}
    else if(m==='gather'){cards.forEach((c,i)=>{const j=(i*29)%N;c.stackIndex=j;c.delay=0;c.ts=1.25;});stage.shot('A',{zoom:1.28,y:-.16});}
    else if(m==='cut'){stage.shot('A',{zoom:1.12,x:-.12,y:-.14});}
    else if(m==='ribbon'){layoutCols=info.cols||0;layoutGroups=info.groups||null;layoutSlots(info.count||3,info.id,info.names);scroll=(N-1)/2;scrollV=0;const rem=remaining();rem.forEach((ci,idx)=>{const c=cards[ci];c.delay=idx*.014;c.ts=1.5;c.k=7;c.spreadAt=now+.35+idx*.014;});stage.shot(stage.M.shots.B?'B':'A',{zoom:1},1.5);}
    else if(m==='reveal'){const few=slots.length<=10;stage.shot(stage.M.shots.B?'B':'A',few?{zoom:1.27,y:-.17}:{zoom:1.05,y:-.06},few?1.5:undefined);labels.forEach(l=>{l.userData.show=1;});}
    start();}
  const ray=new T.Raycaster(),v2=new T.Vector2(),tmp=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);
  function toTable(cx,cy){const r=el.getBoundingClientRect();v2.set(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1);ray.setFromCamera(v2,camera);const p=new T.Vector3();return ray.ray.intersectPlane(plane,p)?p:null;}
  function hit(cx,cy){const r=el.getBoundingClientRect();v2.set(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1);ray.setFromCamera(v2,camera);const list=cards.filter(c=>c.picked<0&&c.m.visible).map(c=>c.m),h=ray.intersectObjects(list,false);if(h.length)return h[0].object.userData.i;
    let best=-1,bd=1e9;for(const c of cards){if(c.picked>=0||!c.m.visible)continue;tmp.copy(c.m.position).project(camera);const sx=(tmp.x*.5+.5)*r.width+r.left,sy=(-tmp.y*.5+.5)*r.height+r.top,dy=Math.abs(sy-cy);if(dy>r.height*.1)continue;const d=Math.abs(sx-cx)+dy*.4;if(d<bd){bd=d;best=c.i;}}return bd<r.width*.18?best:-1;}
  function push(hx,hz,dx,dz,rad,str){for(const c of cards){const ex=c.x-hx,ez=c.z-hz,d2=ex*ex+ez*ez;if(d2>rad*rad)continue;const f=(1-Math.sqrt(d2)/rad)*str;c.vx+=dx*f;c.vz+=dz*f;c.vr+=(ex*dz-ez*dx)*f*2.4+(c.h-.5)*f*Math.hypot(dx,dz)*3;}}
  const ghost=[{x:-1,z:.3},{x:1,z:.3}];
  function frame(t,dt){if(disposed)return false;now=t;const e=t-t0;
    dust.rotation.y=t*.02;dust.position.y=Math.sin(t*.23)*.1;
    revealGlow=Math.max(0,revealGlow-dt*1.25);gold.intensity=revealGlow*8;halo.material.opacity=Math.min(1,revealGlow)*.8;halo.scale.setScalar(1.6+(1-Math.min(1,revealGlow))*2.4);
    if(mode==='wash'){
      // 沒有人碰時，兩隻看不見的手在桌上各畫一個圈代為洗牌；有人碰就完全交給他的手
      if(now-lastTouch>1.1){for(const s of[-1,1]){const a=t*1.9*s+(s>0?0:2.4),hx=s*1.05+Math.cos(a)*1.25,hz=.3+Math.sin(a)*1.0;ghost[s>0?1:0].x=hx;ghost[s>0?1:0].z=hz;const dx=-Math.sin(a)*1.25*1.9*s*dt,dz=Math.cos(a)*1.0*1.9*s*dt;push(hx,hz,dx,dz,1.25,16);}}
      for(const c of cards){if(e<c.delay+.9&&c.spread){const k=easeOut((e-c.delay)/.9);if(e>=c.delay){c.x=mix(0,c.spread.x,k);c.z=mix(.2,c.spread.z,k);c.ry=mix(0,c.spread.ry,k);c.y=mix(c.y,c.ty,.2);}}
        else{c.x+=c.vx*dt;c.z+=c.vz*dt;c.ry+=c.vr*dt;const fr=Math.pow(.012,dt);c.vx*=fr;c.vz*=fr;c.vr*=Math.pow(.02,dt);const d=Math.hypot(c.x,c.z-.3);if(d>3.3){const q=(d-3.3)*5*dt;c.vx-=(c.x/d)*q*8;c.vz-=((c.z-.3)/d)*q*8;}c.y=mix(c.y,c.ty,.25);}
        c.scale=mix(c.scale,c.ts,.12);}
    }else{
      if(mode==='gather'){for(const c of cards){const j=c.stackIndex||0,loose=e<.75;c.tx=loose?(c.h-.5)*.5:0;c.tz=.2+(loose?((c.h*7)%1-.5)*.5:0);c.ty=CT/2+j*CP;c.try_=loose?(c.h-.5)*1.2:0;c.k=loose?5:11;}}
      else if(mode==='cut'){for(const c of cards){const j=c.stackIndex||0,pile=j>=2*third?0:j>=third?1:2,inP=j-(pile===0?2*third:pile===1?third:0),fin=pile===1?inP:pile===0?inP+third:inP+(N-third);
          // 上面那疊抬起放左；中間那疊再放更左；然後反著疊回去（原本最下面的那疊變成最上面）。牌抬起來走弧線，不互相穿過。
          const px=pile===0?-1.15:pile===1?-2.3:0,st=pile===0?.05:pile===1?.6:9,back=pile===1?1.75:pile===0?2.3:9;
          if(pile===2){const u=ease((e-1.75)/.55);c.tx=e>1.75?mix(0,-2.3,u):0;c.ty=CT/2+(e>1.75?mix(j,inP+third,u):j)*CP+(e>1.75?Math.sin(u*Math.PI)*.6:0);if(e>2.35){const w=ease((e-2.35)/.55);c.tx=mix(-2.3,0,w);c.ty=CT/2+mix(inP+third,fin,w)*CP+Math.sin(w*Math.PI)*.6;}}
          else if(e<st){c.tx=0;c.ty=CT/2+j*CP;}
          else if(e<back){const u=ease((e-st)/.6);c.tx=px*u;c.ty=mix(CT/2+j*CP,CT/2+inP*CP,u)+Math.sin(u*Math.PI)*.55;}
          else if(pile===0){const u=ease((e-back)/.55);c.tx=mix(px,-2.3,u);c.ty=CT/2+mix(inP,inP+third,u)*CP+Math.sin(u*Math.PI)*.6;if(e>2.9){const w=ease((e-2.9)/.55);c.tx=mix(-2.3,0,w);c.ty=CT/2+mix(inP+third,fin,w)*CP+Math.sin(w*Math.PI)*.6;}}
          else{c.tx=px;c.ty=CT/2+inP*CP;if(e>2.9){const w=ease((e-2.9)/.55);c.tx=mix(px,0,w);c.ty=CT/2+inP*CP+Math.sin(w*Math.PI)*.5;}}
          if(e>3.5){c.tx=0;c.ty=CT/2+fin*CP;}
          c.tz=.2;c.try_=0;c.k=16;}}
      else if(mode==='ribbon'||mode==='reveal'){if(!fitted&&e>1.6)fitSlots();scroll+=scrollV*dt;scrollV*=Math.pow(.02,dt);const rem=remaining();scroll=clamp(scroll,3,Math.max(3,rem.length-4));
        const away=mode==='reveal'&&slots.length<=10?ease(clamp(e/1.3))*2.6:0;rem.forEach((ci,idx)=>{const c=cards[ci],p=ribbonTarget(idx);p.z-=away;if(c.spreadAt&&now<c.spreadAt){c.tx=-3.2;c.tz=-.35;c.ty=CT/2+(rem.length-idx)*CP;c.try_=.5;c.m.visible=true;return;}c.spreadAt=0;c.lift=mix(c.lift,ci===hover?1:0,1-Math.pow(.0005,dt));c.tx=p.x;c.ty=p.y+c.lift*.14;c.tz=p.z+c.lift*.3;c.try_=p.ry;c.m.visible=p.vis;c.k=8;});}
      for(const c of cards){
        if(c.flipAt&&now>=c.flipAt){c.flipAt=0;c.trz=Math.PI;}
        if(c.arcD>0){const u=clamp((now-c.arcT)/c.arcD);if(now>=c.arcT){const k=ease(u);c.x=mix(c.ax,c.bx,k);c.z=mix(c.az,c.bz,k);c.y=mix(c.ay,c.by,k)+Math.sin(k*Math.PI)*c.arc;}if(u>=1)c.arcD=0;}
        else{const k=1-Math.pow(.5,dt*c.k*2.2);c.x=mix(c.x,c.tx,k);c.y=mix(c.y,c.ty,k);c.z=mix(c.z,c.tz,k);}
        const kr=1-Math.pow(.5,dt*c.k*2.2);c.ry=mix(c.ry,c.try_,kr);c.rz=mix(c.rz,c.trz,1-Math.pow(.5,dt*13));c.scale=mix(c.scale,c.ts,1-Math.pow(.5,dt*9));}
    }
    for(const c of cards){c.m.position.set(c.x,c.y,c.z);c.m.rotation.set(0,c.ry,c.rz,'YXZ');c.m.scale.setScalar(c.scale);}
    for(const g of threads){g.t=Math.min(1,g.t+dt/g.d);const n=g.m.geometry.index.count;g.m.geometry.setDrawRange(0,Math.floor(ease(g.t)*n/36)*36);g.m.material.opacity=mix(g.m.material.opacity,g.dim?.10:.95,.09);}
    for(const l of labels){l.material.opacity=mix(l.material.opacity,l.userData.show?1:0,.08);}
    return true;}
  // ── 開鑰之法：五次操作 ──（牌序、堆數、落點、計數與配對全由原本的引擎算好傳進來，這裡只把它擺在桌上）
  const threads=[],faceTex=[];let opPiles=[],opTop=[],opFan=[],opSpot=-1;
  const wipeThreads=()=>{while(threads.length){const g=threads.pop();scene.remove(g.m);g.m.geometry.dispose();g.m.material.dispose();}};
  const face=(url,w,cb)=>{const im=new Image();im.decoding='async';im.onload=()=>{if(disposed)return;const h=Math.round(w*CL/CW),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),k=Math.max(w/im.naturalWidth,h/im.naturalHeight);g.drawImage(im,(w-im.naturalWidth*k)/2,(h-im.naturalHeight*k)/2,im.naturalWidth*k,im.naturalHeight*k);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;faceTex.push(t);cb(t);};im.onerror=()=>cb(null);im.src=url;};
  const aglow=(x,z,p)=>{revealGlow=p*.62;gold.position.set(x,1,z);halo.position.set(x,.05,z);};
  // 桌面上的堆名：大字一個，小字一行（用「大|小」分開）
  const glyph=text=>{const [a,b]=String(text).split('|'),c=document.createElement('canvas');c.width=512;c.height=b?256:176;const g=c.getContext('2d'),F='"Noto Serif TC","Songti TC",serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(8,3,14,.9)';g.shadowBlur=14;g.fillStyle='#f0d596';g.font='600 128px '+F;g.fillText(a,256,88,500);if(b){g.font='500 58px '+F;g.fillStyle='rgba(240,222,186,.9)';g.fillText(b,256,204,500);}const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(keep(new T.PlaneGeometry(1.2,1.2*c.height/512)),keep(new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0,toneMapped:false})));m.rotation.x=-.92;m.renderOrder=8;scene.add(m);return m;};/* 字牌微微立起來，手機上才讀得清楚 */
  const tagAt=(text,x,z,sc)=>{const l=glyph(text);l.scale.setScalar(sc);l.position.set(x,.5*sc*l.geometry.parameters.height*.8+.01,z);l.userData.show=1;labels.push(l);return l;};
  const clearTags=()=>{labels.forEach(l=>scene.remove(l));labels=[];};
  const thread=(a,b,col,h)=>{const A=new T.Vector3(a.tx,a.ty+.05,a.tz),B=new T.Vector3(b.tx,b.ty+.05,b.tz),M=A.clone().lerp(B,.5);M.y+=h==null?.25+A.distanceTo(B)*.22:h;const g=new T.TubeGeometry(new T.QuadraticBezierCurve3(A,M,B),40,.013,6,false),m=new T.Mesh(g,new T.MeshBasicMaterial({color:col||0xffd27a,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));m.renderOrder=9;scene.add(m);threads.push({m,t:0,d:.42});};
  const op={
    // 整副重洗：每一次操作都是新的一副
    shuffle(){wipeThreads();clearTags();opFan=[];opSpot=-1;faceTex.splice(0).forEach(t=>t.dispose());for(const c of cards){if(c.own){c.own.dispose();c.own=null;}c.m.material=[backMat,blankMat,edgeMats[(c.i*7)%4]];c.picked=-1;c.flipAt=0;c.arcD=0;c.trz=0;c.rz=0;c.m.visible=true;c.pile=-1;}setMode('wash');lastTouch=now-9;},
    gather(){setMode('gather');},
    // cfg:{kind:'cut'|'round', piles:[{x,z,tag,tz}], sizes:[…], s:牌的大小, step:每張間隔秒, view:{zoom,x,y}}；回傳需要的秒數
    deal(cfg){mode='op';t0=now;clearTags();opPiles=cfg.piles.map(p=>({...p,cards:[]}));opTop=cards.slice().sort((a,b)=>b.stackIndex-a.stackIndex);const s=cfg.s||.8,P=opPiles.length,V=cfg.view||{};stage.shot('A',{zoom:V.zoom||1,x:V.x||0,y:V.y||0},1.1);
      const up=(n)=>CT/2+.002+n*CP*1.25;
      if(cfg.kind==='cut'){// 兩次對切：先分兩疊，再各分一次
        let i=0;cfg.sizes.forEach((n,k)=>{for(let q=0;q<n&&i<N;q++,i++){const c=opTop[i];c.pile=k;opPiles[k].cards.push(c);}});const half=[(opPiles[0].x+opPiles[1].x)/2,(opPiles[2].x+opPiles[3].x)/2];
        opPiles.forEach((p,k)=>{const L=p.cards.length,h=k<2?0:1,mate=k%2===0?opPiles[k+1].cards.length:0;p.cards.forEach((c,q)=>{const yy=up(L-1-q);c.k=9;c.ts=s;c.try_=(c.h-.5)*.05;c.delay=.15+h*.25;arcTo(c,half[h],up(mate+L-1-q),p.z,.75,.7);setTimeout(()=>{if(disposed||mode!=='op')return;c.delay=k%2*.12;arcTo(c,p.x,yy,p.z,.6,.62);},1250);});});
        opPiles.forEach(p=>setTimeout(()=>{if(!disposed&&mode==='op'&&p.tag)tagAt(p.tag,p.x,p.tz==null?p.z+.88*s+.12:p.tz,cfg.ls||.8);},1950));return 2.3;}
      const step=cfg.step||.045,cnt=new Array(P).fill(0);let end=0;opPiles.forEach(p=>{if(p.tag)tagAt(p.tag,p.lx==null?p.x:p.lx,p.lz==null?p.z+.78*s:p.lz,cfg.ls||.5);});
      opTop.forEach((c,i)=>{const k=i%P,p=opPiles[k];c.pile=k;p.cards.push(c);c.delay=i<P?i*step*1.9:P*step*1.9+(i-P)*step;end=c.delay;c.k=9;arcTo(c,p.x+(c.h-.5)*.03,up(cnt[k]++),p.z+((c.h*7)%1-.5)*.03,.55,.40);const d=c.delay;setTimeout(()=>{if(!disposed&&mode==='op'){c.ts=s;c.try_=(c.h-.5)*.16;}},d*1000);});return end+.45;},
    // 逐堆找代表牌
    spot(k){if(opSpot>=0&&opPiles[opSpot])opPiles[opSpot].cards.forEach(c=>{c.ty-=.14;});opSpot=k;const p=opPiles[k];if(!p)return;p.cards.forEach(c=>{c.ty+=.14;});aglow(p.x,p.z,.55);start();},
    found(k){op.spot(k);const p=opPiles[k];if(p)aglow(p.x,p.z,1.6);},
    // 其他堆收到旁邊，代表牌所在的那堆翻開攤成一列（少）或馬蹄形（多）；faces:[{url,inv}]，照原本的牌序
    open(k,faces,sig){clearTags();wipeThreads();const act=opPiles[k]?opPiles[k].cards.slice():[],n=faces.length;let q=0;opSpot=-1;
      cards.forEach(c=>{if(c.pile===k&&act.indexOf(c)<n)return;c.delay=.05+(q%9)*.03;c.ts=.8;c.try_=.25;arcTo(c,-1.95+(c.h-.5)*.03,CT/2+.002+(q++)*CP,-1.35,.35,.6);});while(act.length<n){const c=cards.find(x=>x.pile!==k&&act.indexOf(x)<0);if(!c)break;act.push(c);}
      const few=n<=9,s=few?Math.min(1.35,3.7/(n*CW*1.07)):.76,rx=1.62,rz=1.42,cz=1.15,span=few?0:Math.min(2.18,.115*n);
      opFan=act.slice(0,n).map((c,i)=>{let x,z,r=0;if(few){const u=i-(n-1)/2;x=u*CW*s*1.07;z=.95+u*u*.018;r=-u*.012;}else{const a=mix(-span,span,n>1?i/(n-1):.5);x=rx*Math.sin(a);z=cz-rz*Math.cos(a);r=-a;}
        c.delay=.35+i*(few?.09:.05);c.k=9;c.ts=s;c.home={x,y:CT/2+.004+(few?0:i*.0042),z,r,s};const inv=faces[i].inv;arcTo(c,x,c.home.y,z,.62,.55);const d=c.delay;setTimeout(()=>{if(disposed||mode!=='op')return;c.try_=r+(inv?Math.PI:0);},d*1000);c.flipAt=now+d+.12;
        face(faces[i].url,few?420:300,t=>{if(!t||disposed||mode!=='op')return;c.own=new T.MeshPhysicalMaterial({map:t,color:0xb9b2aa,roughness:.62,metalness:0,clearcoat:.14,clearcoatRoughness:.4});c.m.material=[backMat,c.own,c.m.material[2]];stage.wake();});return c;});
      stage.shot('A',{zoom:few?1.24:1.2,y:few?-.22:-.20},1.1);if(opFan[sig])setTimeout(()=>{if(!disposed&&mode==='op')op.lift(sig,1.3);},(.35+n*(few?.09:.05)+.7)*1000);start();return .35+n*(few?.09:.05)+1.3;},
    // 第四次：代表牌居中，後面三十六張環成一圈，其餘收在旁邊
    ring(faces){clearTags();wipeThreads();opTop=cards.slice().sort((a,b)=>b.stackIndex-a.stackIndex);mode='op';t0=now;const n=faces.length-1,cz=.78,R=1.7;let q=0;stage.shot('A',{zoom:1.16,y:-.17},1.1);
      opFan=opTop.slice(0,faces.length).map((c,i)=>{let x=0,z=cz,r=0,s=1.12;if(i){const a=Math.PI-(i-1)*2*Math.PI/n;x=R*Math.cos(a);z=cz+R*Math.sin(a);r=-Math.atan2(x,-(z-cz));s=.50;}c.pile=0;c.k=9;c.delay=i?.55+i*.055:.1;c.home={x,y:CT/2+.004+(i?(i%2)*.004:.01),z,r,s};arcTo(c,x,c.home.y,z,.6,.5);const d=c.delay,inv=faces[i].inv;setTimeout(()=>{if(disposed||mode!=='op')return;c.ts=s;c.try_=r+(inv?Math.PI:0);},d*1000);c.flipAt=now+d+.12;
        face(faces[i].url,i?200:420,t=>{if(!t||disposed||mode!=='op')return;c.own=new T.MeshPhysicalMaterial({map:t,color:0xb9b2aa,roughness:.62,metalness:0,clearcoat:.14,clearcoatRoughness:.4});c.m.material=[backMat,c.own,c.m.material[2]];stage.wake();});return c;});
      cards.forEach(c=>{if(opFan.indexOf(c)>=0)return;c.pile=1;c.delay=.2;c.ts=.8;c.try_=.25;arcTo(c,-2.0,CT/2+.002+(q++)*CP,-1.75,.4,.6);});aglow(0,cz,1.2);start();return .55+n*.055+.9;},
    // 計數走到的牌抬起放大，留下一條金線
    lift(i,g){const c=opFan[i];if(!c||!c.home)return;const big=c.home.s<.7?1.7:1.16;c.arcD=0;c.ty=c.home.y+.16;c.ts=c.home.s*big;c.k=8;aglow(c.home.x,c.home.z,(g||.9)*.38);start();},
    count(from,to){const a=opFan[from],b=opFan[to];op.lift(to,1);if(a&&b&&a!==b)thread(a,b,0xffce72);},
    settle(){threads.forEach(g=>{g.dim=true;});opFan.forEach(c=>{if(!c.home)return;c.ty=c.home.y;c.ts=c.home.s;});start();},
    pair(a,b,col){const A=opFan[a],B=b==null?null:opFan[b];[A,B].forEach(c=>{if(!c||!c.home)return;c.arcD=0;c.ty=c.home.y+.13;c.ts=c.home.s*(c.home.s<.7?1.5:1.12);});if(A&&B)thread(A,B,col||0xbfd6ff,.55);if(A)aglow((A.home.x+(B?B.home.x:A.home.x))/2,(A.home.z+(B?B.home.z:A.home.z))/2,.5);start();},
    attach(h){stage.attach(h);}
  };
  stage.onFrame(frame);const start=()=>{if(!disposed)stage.start();},stop=()=>stage.stop();
  // ── 手 ──
  let down=null;
  el.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:0,vx:0};try{el.setPointerCapture(e.pointerId);}catch(_){}if(mode==='wash'){handPrev=toTable(e.clientX,e.clientY);lastTouch=now;}if(mode==='ribbon')hover=hit(e.clientX,e.clientY);});
  el.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.lx,dy=e.clientY-down.ly;down.lx=e.clientX;down.ly=e.clientY;down.moved+=Math.abs(dx)+Math.abs(dy);
    if(mode==='wash'){const p=toTable(e.clientX,e.clientY);lastTouch=now;if(p&&handPrev){push(p.x,p.z,(p.x-handPrev.x)*7,(p.z-handPrev.z)*7,1.15,1);if(opts.onStir)opts.onStir();}handPrev=p;}
    else if(mode==='ribbon'){const a=toTable(e.clientX-dx,e.clientY),b=toTable(e.clientX,e.clientY);if(a&&b){const du=(b.x-a.x)/.4;scrollV=0;scroll-=du;down.vx=-du*60;}if(down.moved>10)hover=hit(e.clientX,e.clientY);}});
  const up=e=>{if(!down)return;const d=down;down=null;handPrev=null;if(mode==='ribbon'){if(d.moved<12){const i=hit(e.clientX,e.clientY);hover=-1;if(i>=0&&opts.onPick)opts.onPick(remaining().indexOf(i),i);}else{scrollV=(d.vx||0)*.5;hover=-1;}}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>{down=null;hover=-1;handPrev=null;});
  return {
    mode:setMode,start,stop,resize:stage.resize,onLost(fn){onLost=fn;},
    get state(){return mode;},get degraded(){return stage.degraded;},
    remainingCount(){return remaining().length;},
    // 選中的牌先往使用者這邊抽出來，再沿弧線放到牌陣上它的位置（牌背朝上）
    take(pos,slot,cardIndex){fitSlots();const rem=remaining();const ci=cardIndex!=null&&cards[cardIndex]&&cards[cardIndex].picked<0?cardIndex:rem[clamp(pos,0,rem.length-1)|0];const c=cards[ci],s=slots[slot]||{x:0,z:2,s:1};c.picked=slot;c.lift=0;c.m.visible=true;c.delay=0;c.ts=s.s;c.try_=s.cross?Math.PI/2:0;c.k=9;
      const ox=c.x,oz=c.z;c.x=ox;c.z=oz;arcTo(c,ox,c.y+.05,oz+.75,.08,.22);setTimeout(()=>{if(disposed)return;c.delay=0;arcTo(c,s.x,CT/2+.002+(s.cross?CT*1.5:0),s.z,.75,.62);const l=labels.find(x=>x.userData.slot===slot);if(l)l.userData.show=1;},230);return ci;},
    // 翻開：掀起、沿長邊翻面、落下；逆位的牌頭朝使用者
    reveal(slot,url,upright,done){const rich=tex=>{try{const im=tex.image,cv=document.createElement('canvas');cv.width=im.naturalWidth||im.width;cv.height=im.naturalHeight||im.height;const g=cv.getContext('2d');if(!('filter' in g))return tex;g.filter='saturate(1.32) contrast(1.16) brightness(.93)';g.drawImage(im,0,0);const t=new T.CanvasTexture(cv);tex.dispose();return t;}catch(_){return tex;}};const c=cards.find(x=>x.picked===slot),s=slots[slot]||{};if(!c){if(done)done();return;}
      const fin=tex=>{if(disposed)return;if(tex){tex=rich(tex);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());keep(tex);const mats=c.m.material.slice();mats[1]=keep(new T.MeshPhysicalMaterial({map:tex,color:0xb9b2a8,roughness:.66,metalness:0,specularIntensity:.5,clearcoat:.10,clearcoatRoughness:.4}));c.m.material=mats;}
        const base=CT/2+.002+(s.cross?CT*1.5:0);c.k=7;c.ty=base+.62;setTimeout(()=>{c.trz=Math.PI;c.try_=(s.cross?Math.PI/2:0)+(upright?0:Math.PI);},170);setTimeout(()=>{c.k=10;c.ty=base;revealGlow=1;gold.position.set(c.x,.9,c.z);halo.position.set(c.x,.05,c.z);},560);setTimeout(()=>{if(done)done();},930);};
      if(url)loader.load(url,fin,undefined,()=>fin(null));else fin(null);},
    tilt:stage.tilt,op,
dispose(){disposed=true;stage.dispose();}
  };
}
