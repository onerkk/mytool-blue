import {realStage,glowTexture,smoke,paint} from './real-stage.mjs';
import {COIN_V} from './real-stage-meta.mjs';
import * as T from 'three';
/* 六爻銅錢與易經蓍草的檯面（2026-12-23 改版）
 * 漆盤、龜殼、香爐、竹簡、燭火是離線光線追蹤的實景；銅錢用開元通寶真品掃描取出的顏色與浮雕，蓍草即時畫在同一組鏡頭與燈光裡。
 * 這裡只演出已經決定好的結果（record／change），不產生任何亂數結果。
 */
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v);};
const hash=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);};
export function create(host,kind){return kind==='yarrow'?yarrow(host):coins(host);}
// 兩種檯面共用的掛載、拖曳換角度與暫停
function shell(host,kind,o){
  let lost=false,disposed=false,visible=true,paused=false,drag=null,turn=0;const cur={host};
  const stage=realStage(host,kind,{maxDpr:2,shadow:1024,soft:3,onFail:()=>fail(),...o});
  const fail=()=>{lost=true;cur.host.dataset.render='fallback';stage.stop();};stage.onLost(fail);stage.el.setAttribute('aria-hidden','true');
  const run=()=>{if(!disposed&&!lost&&!paused&&visible)stage.start();else stage.stop();};
  const io=new IntersectionObserver(e=>{visible=e[e.length-1]?.isIntersecting!==false;run();});
  const down=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag={x:e.clientX,t:turn};cur.host.setPointerCapture?.(e.pointerId);},move=e=>{if(drag){turn=clamp(drag.t-(e.clientX-drag.x)*.0011,-.17,.17);stage.orbit(turn);}},up=()=>{drag=null;};
  const evs=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up]];
  const detach=()=>{io.disconnect();evs.forEach(([n,f])=>cur.host.removeEventListener(n,f));};
  const attach=next=>{detach();cur.host=next;paused=false;stage.attach(next);next.dataset.render=lost?'fallback':'webgl';evs.forEach(([n,f])=>next.addEventListener(n,f));io.observe(next);visible=true;run();};
  attach(host);
  return {stage,cur,attach,run,get lost(){return lost;},pause(){paused=true;stage.stop();},dispose(){if(disposed)return;disposed=true;detach();stage.dispose();}};
}
function coins(host){
  const sh=shell(host,'coins'),{stage}=sh;stage.jump('A',{zoom:1.10,y:-.04});const {scene,camera,keep,loader,renderer}=stage;let state={values:[]},motion=null,grip=null,settleAt=-9,ringK=0;
  const load=(f,srgb)=>{const t=keep(loader.load('assets/hall/stage/'+f+'?v='+COIN_V,()=>stage.wake()));if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;};
  const R=.86,TH=.062,FLOOR=.225,face=(a,n)=>keep(new T.MeshPhysicalMaterial({map:load(a,true),normalMap:load(n,false),normalScale:new T.Vector2(1.25,1.25),color:new T.Color(2.5,2.25,1.9),metalness:.82,roughness:.40,clearcoat:.12,clearcoatRoughness:.35}));
  const mf=face('coin_f.webp','coin_fn.webp'),mb=face('coin_b.webp','coin_bn.webp'),me=keep(new T.MeshStandardMaterial({color:0x8a5b2c,metalness:.85,roughness:.38}));
  const geo=(()=>{const s=new T.Shape();s.absarc(0,0,.985,0,Math.PI*2,false);const h=new T.Path(),q=.262;h.moveTo(-q,-q);h.lineTo(-q,q);h.lineTo(q,q);h.lineTo(q,-q);h.closePath();s.holes.push(h);let g=new T.ExtrudeGeometry(s,{depth:TH/R-.03,bevelEnabled:true,bevelSegments:2,bevelSize:.015,bevelThickness:.015,curveSegments:72});g.translate(0,0,-(TH/R-.03)/2);if(g.index)g=g.toNonIndexed();
    const p=g.attributes.position,n=g.attributes.normal,B=[[],[],[]];for(let t=0;t<p.count;t+=3){const nz=(n.getZ(t)+n.getZ(t+1)+n.getZ(t+2))/3,b=nz>.9?0:nz<-.9?1:2;for(let k=0;k<3;k++){const i=t+k,x=p.getX(i),y=p.getY(i);B[b].push([x,y,p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),b===1?.5-x/2.02:.5+x/2.02,.5+y/2.02]);}}
    const a=[...B[0],...B[1],...B[2]],P=[],N=[],U=[];a.forEach(v=>{P.push(v[0],v[1],v[2]);N.push(v[3],v[4],v[5]);U.push(v[6],v[7]);});const o=keep(new T.BufferGeometry());o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.addGroup(0,B[0].length,0);o.addGroup(B[0].length,B[1].length,1);o.addGroup(B[0].length+B[1].length,B[2].length,2);g.dispose();return o;})();
  const set=[0,1,2].map(()=>{const m=new T.Mesh(geo,[mf,mb,me]);m.scale.setScalar(R);m.castShadow=m.receiveShadow=true;scene.add(m);return m;});
  // 影子落在盤底，不是桌面
  stage.floor.position.y=FLOOR+.004;stage.floor.geometry.dispose();stage.floor.geometry=keep(new T.CircleGeometry(2.98,72));
  const glowTex=glowTexture(keep),ring=new T.Mesh(keep(new T.PlaneGeometry(2.2,2.2)),keep(new T.MeshBasicMaterial({map:paint(stage,256,256,q=>{const r=q.createRadialGradient(128,128,70,128,128,127);r.addColorStop(0,'rgba(255,196,96,0)');r.addColorStop(.62,'rgba(255,206,120,.55)');r.addColorStop(.72,'rgba(255,240,205,1)');r.addColorStop(.80,'rgba(255,190,90,.45)');r.addColorStop(1,'rgba(255,170,70,0)');q.fillStyle=r;q.fillRect(0,0,256,256);}),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));ring.rotation.x=-Math.PI/2;ring.position.y=FLOOR+.01;scene.add(ring);
  const halo=new T.Mesh(keep(new T.PlaneGeometry(6,6)),keep(new T.MeshBasicMaterial({map:glowTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));halo.rotation.x=-Math.PI/2;halo.position.y=FLOOR+.008;scene.add(halo);
  const sm=stage.M.smoke?smoke(stage,stage.M.smoke,{height:5.2,alpha:.24,width:.55,sway:.8}):null;
  const qx=new T.Quaternion(),qy=new T.Quaternion(),qt=new T.Quaternion(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),ax=new T.Vector3();
  const slot=i=>{const n=(state.values||[]).length;return {x:(i-1)*1.42+(hash(n+1,i)-.5)*.22,z:(i===1?-.62:.56)+(hash(n+3,i)-.5)*.20,yaw:(hash(n+7,i)-.5)*2.6};};
  const back=i=>!!(state.record&&state.record.coins[i]==='back');
  // 平放：字面朝上＝繞 X 轉 -90 度；背面朝上＝+90 度。tilt 是離開桌面的傾角，psi 是傾向哪一邊
  function pose(m,x,y,z,yaw,bk,tilt,psi,spin){qx.setFromAxisAngle(X,(bk?Math.PI/2:-Math.PI/2)+(spin||0));qy.setFromAxisAngle(Y,yaw);ax.set(Math.cos(psi||0),0,Math.sin(psi||0));qt.setFromAxisAngle(ax,tilt||0);m.quaternion.copy(qt).multiply(qy).multiply(qx);m.position.set(x,y+R*Math.abs(Math.sin(tilt||0)),z);}
  const REST=FLOOR+TH/2+.004;
  function heldPose(i,t){const g=grip,a=i*2.094+g.wob*1.7,l=g.lift;return {x:g.x+Math.cos(a)*.30,y:REST+.35+l+.16*i+Math.abs(Math.sin(t*19+i*2))*g.vel*.22,z:.10+Math.sin(a)*.26-l*.12,yaw:a+g.wob,tilt:.42+.25*Math.sin(t*15+i*2.1)*g.vel,psi:a+t*3*g.vel};}
  const DUR=1500;
  stage.onFrame((t,dt)=>{
    if(sm)sm.update(t);
    if(grip){grip.x=mix(grip.x,grip.tx,.35);grip.lift=mix(grip.lift,grip.tl,.35);grip.vel*=Math.pow(.05,dt);grip.wob+=grip.vel*dt*7;}
    set.forEach((m,i)=>{const s=slot(i);
      if(motion){const p=clamp((t*1000-motion.start-i*70)/DUR),f=motion.from[i],bk=back(i);
        if(p<.60){const u=p/.60,pk=motion.lift;const x=mix(f.x,s.x*.8,ease(u)),z=mix(f.z,s.z*.8,ease(u)),y=mix(f.y,REST,u*u)+Math.sin(Math.min(1,u*1.0)*Math.PI)*(2.05+.35*hash(i,3)+pk*.3);const turns=(3+i%2)*2*Math.PI;pose(m,x,y,z,mix(f.yaw,s.yaw,u),bk,.35*Math.sin(u*Math.PI)*(i-1||.6),i*2,-turns*(1-u)*(1));}
        else{const q=(p-.60)/.40,b=Math.abs(Math.sin(Math.min(1,q*1.35)*Math.PI*1.5))*Math.pow(1-q,2)*.42,x=mix(s.x*.8,s.x,ease(q*1.6)),z=mix(s.z*.8,s.z,ease(q*1.6)),tl=.34*Math.pow(1-q,1.25),psi=i*2.1+22*Math.pow(q,1.6)+q*7;pose(m,x,REST+b,z,s.yaw+(1-q)*.5,bk,tl,psi);}
      }else if(grip){const h=heldPose(i,t);pose(m,h.x,h.y,h.z,h.yaw,back(i)&&!!state.record,h.tilt,h.psi);}
      else if(state.record){pose(m,s.x,REST,s.z,s.yaw,back(i),0,0);}
      else{/* 起卦前：三枚錢疊放在盤心，等人拿起來 */const a=i*2.2+.4;pose(m,Math.cos(a)*.42,REST+i*TH*.98,Math.sin(a)*.34+.1,a*1.7,i===1,i?.035:0,a);}
    });
    if(motion&&t*1000-motion.start>DUR+150){const d=motion.done;motion=null;const v=state.record&&state.record.value;if(v===6||v===9){settleAt=t;}if(d)d();}
    // 老陰、老陽（動爻）：盤面泛起一圈金光
    const r=t-settleAt;if(r>=0&&r<1.8){const k=r/1.8;ring.scale.setScalar(.6+k*2.3);ring.material.opacity=(1-k)*.75;halo.material.opacity=(1-k)*.42;}else{ring.material.opacity=0;halo.material.opacity=0;}
    return true;
  });
  const unit=()=>{const [,h]=stage.size;return 2*Math.tan(camera.fov*Math.PI/360)*camera.position.distanceTo(ax.set(0,0,0))/h;};
  return {kind:'coins',stage,attach:sh.attach,pause:sh.pause,dispose:sh.dispose,
    update(next){const had=state.record;state={...next};if(next.record&&next.record!==had&&!motion&&next.record.value&&(next.record.value===6||next.record.value===9)&&stage.time)settleAt=stage.time;sh.run();},
    // 手指按住盤面往上提：三枚錢攏在手裡，隨手晃動
    grip(x,lift){const u=unit();if(!grip)grip={x:0,lift:0,vel:0,wob:0,tx:0,tl:0,px:x,pl:lift};const d=Math.hypot(x-grip.px,lift-grip.pl);grip.vel=Math.min(1.6,grip.vel+d*.03);grip.px=x;grip.pl=lift;grip.tx=clamp(x*u,-2,2);grip.tl=clamp(lift*u,0,3);stage.wake();},
    letGo(){grip=null;},
    animate(done){const n=performance.now(),t=stage.time||n/1000,from=set.map((m,i)=>grip?heldPose(i,t):{x:m.position.x,y:Math.max(REST,m.position.y),z:m.position.z,yaw:0});motion={start:t*1000,done,from,lift:grip?grip.lift:0};grip=null;settleAt=-9;sh.run();},
    finish(){motion=null;grip=null;stage.wake();},get mode(){return sh.cur.host.dataset.render;}};
}
const DURATION=3600;
function yarrow(host){
  const sh=shell(host,'yarrow'),{stage}=sh;stage.jump('A',{zoom:1.24,y:-.20});const {scene,keep}=stage;let motion=null,state={values:[],part:[],reduced:false},phase=-1;
  // 蓍草：曬乾的細莖，有節、有縱紋、粗細不一
  const N=50,geo=(()=>{const seg=26,rad=9,P=[],I=[],U=[],L=2.32,nodes=[-.72,-.10,.52,.95];for(let i=0;i<=seg;i++){const u=i/seg,z=(u-.5)*L;let r=mix(.033,.021,u);for(const n of nodes)r+=.0045*Math.exp(-Math.pow((z-n)/.016,2));if(i===0||i===seg)r*=.82;for(let j=0;j<=rad;j++){const a=j/rad*Math.PI*2;P.push(Math.cos(a)*r,Math.sin(a)*r,z);U.push(j/rad,u);}}const w=rad+1;for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*w+j;I.push(a,a+1,a+w,a+1,a+w+1,a+w);}for(const e of[0,seg]){const c=P.length/3;P.push(0,0,(e/seg-.5)*L);U.push(.5,.02);for(let j=0;j<rad;j++)e?I.push(c,e*w+j,e*w+j+1):I.push(c,e*w+j+1,e*w+j);}const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;})();
  let sd=5;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const bark=paint(stage,256,1024,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a57c46');g.addColorStop(.5,'#c9a468');g.addColorStop(1,'#b38d54');q.fillStyle=g;q.fillRect(0,0,w,h);for(let i=0;i<520;i++){q.strokeStyle=rnd()>.5?'rgba(255,236,190,.20)':'rgba(82,52,22,.24)';q.lineWidth=.6+rnd()*2;const x=rnd()*w,y=rnd()*h*.8;q.beginPath();q.moveTo(x,y);q.lineTo(x+(rnd()-.5)*5,y+60+rnd()*260);q.stroke();}for(const z of[-.72,-.10,.52,.95]){const y=(1-(z/2.32+.5))*h;q.fillStyle='rgba(74,46,20,.55)';q.fillRect(0,y-3,w,6);q.fillStyle='rgba(255,240,205,.28)';q.fillRect(0,y+4,w,3);}for(let i=0;i<90;i++){q.fillStyle='rgba(70,42,18,'+(.12+rnd()*.25)+')';q.beginPath();q.ellipse(rnd()*w,rnd()*h,1+rnd()*3,2+rnd()*8,0,0,7);q.fill();}});
  const mat=keep(new T.MeshPhysicalMaterial({map:bark,bumpMap:bark,bumpScale:1.1,roughness:.62,metalness:0,sheen:.25,sheenRoughness:.6,sheenColor:new T.Color(0xffe2b0)})),inst=new T.InstancedMesh(geo,mat,N);inst.castShadow=inst.receiveShadow=true;inst.frustumCulled=false;scene.add(inst);
  const col=new T.Color();for(let i=0;i<N;i++)inst.setColorAt(i,i===49?col.setRGB(1.12,.92,.66):col.setHSL(.10+.02*hash(i,1),.18+.2*hash(i,2),.62+.30*hash(i,4)));
  stage.floor.position.y=.040;
  const cur=Array.from({length:N},()=>({x:0,y:0,z:0,r:0,rx:0})),dummy=new T.Object3D(),DY=-.211;
  const lampA=new T.PointLight(0xffd28a,0,0,2);lampA.position.set(-2.42,.6,.33);scene.add(lampA);
  const sm=stage.M.smoke?smoke(stage,stage.M.smoke,{height:2.6,alpha:.24,width:.26,sway:.45}):null;
  const pose=(x,y,z,r=0,rx=0)=>({x,y,z,r,rx});
  const packed=(i,x=0,z=.20,sp=.070)=>pose(x+(i%12-5.5)*sp+(hash(i,8)-.5)*.03,.280+Math.floor(i/12)*.056,z+(hash(i,5)-.5)*.13,(hash(i,6)-.5)*.085);
  function ids(ch){if(!ch)return {keep:[],remove:[]};const k=[],r=[];for(let i=0;i<ch.total;i++){const stays=i<ch.left?i<ch.left-ch.leftRemainder:i<ch.total-1-ch.rightRemainder;(stays?k:r).push(i);}return {keep:k,remove:r};}
  function targetPose(i,step){
    if(i===49)return pose(-2.42,.376,.33,0);
    const ch=state.change;if(!ch)return packed(i,-.02,.22);
    const g=ids(ch),ri=g.remove.indexOf(i),ki=g.keep.indexOf(i),left=i<ch.left,j=left?i:i-ch.left;
    if(i>=ch.total)return pose(2.02+(i%3)*.062,.282+Math.floor((i-ch.total)/3)*.056,.35,.065);
    if(step===0)return packed(i,-.02,.22);
    if(step===1)return packed(j,left?-.95:.85,.10,.066);
    if(step===2&&i===ch.total-1)return pose(.03,.285,1.52,Math.PI/2);
    if(step===2)return packed(j,left?-.95:.85,.10,.066);
    if(step===3){if(i===ch.total-1)return pose(.03,.285,1.52,Math.PI/2);if(ri>=0)return pose(left?-.89:.88,.34+(ri%4)*.054,.87,left?-.1:.1);return pose((left?-1.35:.65)+(Math.floor(j/4)%3)*.30+(j%4)*.058,.282+Math.floor(Math.floor(j/4)/3)*.056,-.30,(j%4-1.5)*.016);}
    if(ki>=0)return packed(ki,-.12,.22);
    return pose(1.55+(ri%4)*.066,.282+Math.floor(ri/4)*.056,.34,.065);
  }
  const lay=(i,p)=>{Object.assign(cur[i],p);dummy.position.set(p.x,p.y+DY,p.z);dummy.rotation.set(p.rx,p.r,hash(i,9)*6);dummy.scale.set(1,1,.94+.11*hash(i,7));dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);};
  stage.onFrame(t=>{const now=t*1000;if(sm)sm.update(t);lampA.intensity=.5+.12*Math.sin(t*2.1);
    if(!motion){for(let i=0;i<N;i++)lay(i,targetPose(i,4));}
    else{const q=clamp((now-motion.start)/DURATION),B=[0,.16,.38,.53,.80,1];let step=0;while(step<4&&q>=B[step+1])step++;const local=ease((q-B[step])/(B[step+1]-B[step]));
      for(let i=0;i<N;i++){const a=step===0?motion.from[i]:targetPose(i,step-1),b=targetPose(i,step),delay=step===3?(Math.floor(i/4)%6)*.055:step===1?(i%7)*.03:0,k=ease((local-delay)/(1-delay)),arc=i===49?0:Math.sin(k*Math.PI)*(step===0?.30:step===2?.55:.24);lay(i,pose(mix(a.x,b.x,k),mix(a.y,b.y,k)+arc,mix(a.z,b.z,k),mix(a.r,b.r,k),mix(a.rx,b.rx,k)+(i===49?0:Math.sin(k*Math.PI)*.10*(hash(i,3)-.5))));}
      if(step!==phase){phase=step;sh.cur.host.dataset.ritualStep=String(step);state.onPhase?.(step);if(step===1||step===3)state.onCue?.('stems',step===1?-.2:.2);if(step===2||step===4)state.onCue?.('bamboo',0);}
      if(now-motion.start>=DURATION){motion=null;phase=-1;state.onPhase?.(4);}}
    inst.instanceMatrix.needsUpdate=true;return true;});
  return {kind:'yarrow',stage,attach:sh.attach,pause:sh.pause,dispose:sh.dispose,update(next){state=next;sh.run();},
    animate(){const t=stage.time||performance.now()/1000;motion={start:t*1000,from:cur.map(a=>({...a}))};phase=-1;sh.run();},finish(){motion=null;phase=-1;stage.wake();},get mode(){return sh.cur.host.dataset.render;}};
}
