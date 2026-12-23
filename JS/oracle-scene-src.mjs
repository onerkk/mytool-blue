import * as T from 'three';
import {realStage,glowTexture,smoke,paint} from './real-stage.mjs';
/* 靜月靈籤・立體廟案
 * 2026-12-23：供桌、景泰藍鼎爐、紅燭、供果、月窗改用離線光線追蹤的實景（JS/real-stage.mjs）；會動的筊、籤筒、籤與香煙即時畫在同一組鏡頭與燈光裡。
 * 這裡只負責「演」：筊象、抽到哪一支籤、要不要重求，全部由 oracle.js 原本的規則決定，再把結果交給這裡演出來。
 */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t);},easeOut=t=>1-Math.pow(1-clamp(t),3);
export function supported(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')));}catch(_){return false;}}
export function create(host){
  let onLost=null;const stage=realStage(host,'oracle',{maxDpr:2,shadow:1024,soft:4,onFail:()=>{if(onLost)onLost();}}),{scene,camera,keep,res,el,reduced}=stage;stage.onLost(()=>{if(onLost)onLost();});
  el.className='orc3d-canvas';el.setAttribute('aria-hidden','true');
  const std=(color,rough,metal,extra={})=>keep(new T.MeshPhysicalMaterial({color,roughness:rough,metalness:metal,...extra}));
  const mesh=(g,m,p=scene,sh=true)=>{const a=new T.Mesh(keep(g),m);a.castShadow=a.receiveShadow=sh;p.add(a);return a;};
  const holy=new T.PointLight(0xffdf9c,0,0,2);holy.position.set(0,3.2,1.6);scene.add(holy);
  const glowTex=glowTexture(keep),glow=mesh(new T.PlaneGeometry(1,1),keep(new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,toneMapped:false})),scene,false);glow.rotation.x=-Math.PI/2;glow.position.set(0,.02,1);
  // 三炷香：火點與香煙
  const embers=[],smokes=[];(stage.M.embers||[]).forEach((e,i)=>{const s=new T.Sprite(keep(new T.SpriteMaterial({map:glowTex,color:0xff4a16,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));s.scale.setScalar(.20);s.position.set(...e);scene.add(s);embers.push(s);smokes.push(smoke(stage,[e[0],e[1]+.02,e[2]],{height:3.6,alpha:.22,width:.26,sway:.55,phase:i,strands:2}));});
  // ── 筊：一面平、一面凸的新月形，兩端收圓；紅漆已被手磨得發亮 ──
  const jiaoGeo=(()=>{const A=44,B=14,pos=[],idx=[],flat=[],fi=[];const at=u=>{const a=Math.abs(u);return {x:u*.76,z:.44*u*u-.10,w:.345*Math.pow(1-Math.pow(a,2.7),.56)+.004,h:.27*Math.pow(1-Math.pow(a,2.5),.55)+.003};};
    for(let i=0;i<=A;i++){const u=Math.sin((i/A-.5)*Math.PI),q=at(u);for(let j=0;j<=B;j++){const b=Math.PI*j/B,c=Math.cos(b),s=Math.sin(b);pos.push(q.x,Math.pow(s,.82)*q.h+.012,q.z+c*q.w);}}
    for(let i=0;i<A;i++)for(let j=0;j<B;j++){const p=i*(B+1)+j;idx.push(p,p+1,p+B+2,p,p+B+2,p+B+1);}
    for(let i=0;i<=A;i++){const u=Math.sin((i/A-.5)*Math.PI),q=at(u);flat.push(q.x,.012,q.z-q.w,q.x,.012,q.z+q.w,q.x,0,q.z-q.w*.94,q.x,0,q.z+q.w*.94);}
    for(let i=0;i<A;i++){const p=i*4;fi.push(p+2,p+6,p+3,p+3,p+6,p+7,p,p+4,p+2,p+2,p+4,p+6,p+3,p+7,p+1,p+1,p+7,p+5);}
    const mk=(p,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));const uv=[];for(let k=0;k<p.length;k+=3)uv.push(p[k]*.6+.5,p[k+2]*.6+.5);g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(i);g.computeVertexNormals();return keep(g);};return {dome:mk(pos,idx),flat:mk(flat,fi)};})();
  let sd=9;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const wearMap=paint(stage,256,256,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=90+rnd()*120|0;g.strokeStyle='rgba('+v+','+v+','+v+',.35)';g.lineWidth=.5+rnd()*1.3;const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=4+rnd()*26;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l*.3);g.stroke();}},false);
  const lacquer=std(0x7d0d08,.42,0,{roughnessMap:wearMap,bumpMap:wearMap,bumpScale:.6,clearcoat:.75,clearcoatRoughness:.16,side:T.DoubleSide}),lacquerFlat=std(0x6a0d08,.5,0,{roughnessMap:wearMap,bumpMap:wearMap,bumpScale:.8,clearcoat:.35,clearcoatRoughness:.3,side:T.DoubleSide});
  const makeJiao=()=>{const g=new T.Group();mesh(jiaoGeo.dome,lacquer,g);mesh(jiaoGeo.flat,lacquerFlat,g);scene.add(g);return g;};
  const jiao=[makeJiao(),makeJiao()];
  // 凸面朝上＝原樣；平面朝上＝翻過來
  const restQuat=(flatUp,yaw)=>new T.Quaternion().setFromEuler(new T.Euler(flatUp?Math.PI:0,yaw,0,'YXZ'));
  const restY=flatUp=>flatUp?.283:.004;

  // ── 籤筒：朱漆描金的木筒，三道黃銅箍；裡面是一支支竹籤 ──
  const tube=new T.Group();scene.add(tube);
  const art=(g,w,h,gold,bg)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle=gold;g.lineWidth=5;const cloud=(x,y,s)=>{for(const [cx,cy,r,a,b] of[[-34,0,18,.6,6],[0,-15,25,2.2,6.9],[36,2,17,3.4,8.4]]){g.beginPath();g.arc(x+cx*s,y+cy*s,r*s,a,b);g.stroke();g.beginPath();g.arc(x+cx*s,y+cy*s,r*s*.45,a+.6,b);g.stroke();}g.beginPath();g.moveTo(x-54*s,y+18*s);g.quadraticCurveTo(x+10*s,y+34*s,x+66*s,y+24*s);g.stroke();};
    for(const y of[h*.16,h*.84]){g.lineWidth=4;g.strokeRect(-10,y-3,w+20,6);for(let i=0;i<24;i++){const x=(i+.5)*w/24;g.beginPath();g.arc(x,y+(y<h/2?20:-20),7,0,7);g.stroke();}}
    g.lineWidth=5;for(let k=0;k<2;k++){const cx=w*(.25+k*.5),r=h*.205;for(const q of[1,.90]){g.beginPath();g.arc(cx,h/2,r*q,0,7);g.stroke();}g.font='700 '+Math.round(h*.25)+'px "Noto Serif TC","Songti TC",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('籤',cx,h/2+h*.012);}
    for(let k=0;k<2;k++){cloud(w*(.5*k+.0),h*.40,1.05);cloud(w*(.5*k+.0),h*.62,.85);cloud(w,h*.40,1.05);cloud(w,h*.62,.85);}};
  const W0=2048,H0=1024,colMap=paint(stage,W0,H0,(g,w,h)=>{art(g,w,h,'#c98a2e','#4a0a07');for(let i=0;i<2600;i++){g.strokeStyle=rnd()>.5?'rgba(20,2,1,.20)':'rgba(140,40,22,.12)';g.lineWidth=.6+rnd()*1.8;const x=rnd()*w,y=rnd()*h,l=20+rnd()*140;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*4,y+l);g.stroke();}}),metMap=paint(stage,1024,512,(g,w,h)=>{g.scale(.5,.5);art(g,W0,H0,'#ffffff','#000000');},false),
    ormMap=paint(stage,1024,512,(g,w,h)=>{g.scale(.5,.5);/* 綠＝粗糙度、藍＝金屬度 */art(g,W0,H0,'rgb(0,96,235)','rgb(0,120,0)');},false);
  const tubeMat=std(0xffffff,1,1,{map:colMap,roughnessMap:ormMap,metalnessMap:ormMap,bumpMap:metMap,bumpScale:1.4,clearcoat:.55,clearcoatRoughness:.12});
  {const body=new T.CylinderGeometry(.605,.575,1.90,72,1,true);body.rotateY(-Math.PI/2);const b=mesh(body,tubeMat,tube);b.position.y=1.03;
    const inner=mesh(new T.CylinderGeometry(.535,.50,1.92,48,1,true),std(0x1c0805,.8,0,{side:T.BackSide}),tube);inner.position.y=1.05;const btm=mesh(new T.CircleGeometry(.5,40),std(0x0a0302,.9,0),tube);btm.rotation.x=-Math.PI/2;btm.position.y=.16;
    const brass=std(0xb8812f,.30,1),bump=(y0,y1,r)=>mesh(new T.LatheGeometry([[r-.03,y0],[r+.012,y0+.012],[r+.03,(y0+y1)/2],[r+.012,y1-.012],[r-.03,y1]].map(p=>new T.Vector2(...p)),72),brass,tube);bump(0,.13,.60);bump(.99,1.05,.60);
    mesh(new T.LatheGeometry([[.60,1.92],[.635,1.93],[.650,1.98],[.640,2.05],[.605,2.075],[.555,2.065],[.533,2.02],[.533,1.90]].map(p=>new T.Vector2(...p)),72),brass,tube);}
  const N=42,bam=paint(stage,128,1024,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#c79a55');r.addColorStop(1,'#b98a48');g.fillStyle=r;g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.strokeStyle=rnd()>.5?'rgba(255,232,180,.16)':'rgba(92,54,18,.17)';g.lineWidth=.5+rnd()*1.6;const x=rnd()*w;g.beginPath();g.moveTo(x,rnd()*h*.4);g.lineTo(x+(rnd()-.5)*3,h*(.6+rnd()*.4));g.stroke();}for(const y of[.30,.71]){g.fillStyle='rgba(88,52,20,.45)';g.fillRect(0,h*y,w,5);g.fillStyle='rgba(255,236,190,.35)';g.fillRect(0,h*y+6,w,4);}g.fillStyle='#7c120b';g.fillRect(0,0,w,h*.115);g.fillStyle='#c08a35';g.fillRect(0,h*.115,w,7);});
  const stickMat=std(0xffffff,.55,0,{map:bam,clearcoat:.15}),stickGeo=keep(new T.BoxGeometry(.115,2.5,.034)),lotGeo=keep(new T.BoxGeometry(.17,2.5,.036));
  const sticks=new T.InstancedMesh(stickGeo,stickMat,N);sticks.castShadow=sticks.receiveShadow=true;tube.add(sticks);
  const sd2=[],dummy=new T.Object3D(),tint=new T.Color();for(let i=0;i<N;i++){const a=i*2.399963,r=.05+.36*Math.sqrt((i+.5)/N);sd2.push({x:Math.cos(a)*r,z:Math.sin(a)*r,tx:Math.cos(a)*r*.20+Math.sin(i*1.7)*.05,tz:-Math.sin(a)*r*.20+Math.cos(i*2.3)*.05,ry:i*1.9,h:((i*7)%11)/11*.26,ph:i*1.3});sticks.setColorAt(i,tint.setHSL(.09+.02*Math.sin(i*3),.25,.66+.26*((i*5)%7)/7));}
  const layoutSticks=(jit,t)=>{for(let i=0;i<N;i++){const d=sd2[i],j=jit?Math.max(0,Math.sin(t*24+d.ph))*.16*jit:0;dummy.position.set(d.x*1.1,1.30+d.h+j,d.z*1.1);dummy.rotation.set(-d.tz+(jit?Math.sin(t*19+d.ph)*.03*jit:0),d.ry,-d.tx,'XZY');dummy.updateMatrix();sticks.setMatrixAt(i,dummy.matrix);}sticks.instanceMatrix.needsUpdate=true;};
  layoutSticks(0,0);
  // 被抽出來的那一支：籤身與寫著籤號的一面
  const lot=new T.Group();scene.add(lot);mesh(lotGeo,stickMat,lot);
  const lc=document.createElement('canvas');lc.width=128;lc.height=1024;const lotTex=keep(new T.CanvasTexture(lc));lotTex.colorSpace=T.SRGBColorSpace;lotTex.anisotropy=8;
  const lotFace=mesh(new T.PlaneGeometry(.165,2.06),keep(new T.MeshStandardMaterial({map:lotTex,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2})),lot,false);lotFace.position.set(0,-.18,.0185);lotFace.receiveShadow=true;lot.visible=false;
  const writeLot=text=>{const g=lc.getContext('2d');g.clearRect(0,0,128,1024);g.fillStyle='#2b0d06';g.font='700 104px "Noto Serif TC","Songti TC",serif';g.textAlign='center';g.textBaseline='middle';const ch=String(text||'').split('');const step=Math.min(124,900/Math.max(1,ch.length));ch.forEach((c,i)=>g.fillText(c,64,512-(ch.length-1)*step/2+i*step));lotTex.needsUpdate=true;};

  // ── 金色火花（聖筊、出籤、三聖筊時才出現）──
  const PN=140,pPos=new Float32Array(PN*3),pVel=new Float32Array(PN*3),pLife=new Float32Array(PN);
  const pGeo=keep(new T.BufferGeometry());pGeo.setAttribute('position',new T.BufferAttribute(pPos,3));
  const sparks=new T.Points(pGeo,keep(new T.PointsMaterial({color:0xffd98a,size:.10,map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,toneMapped:false})));sparks.frustumCulled=false;scene.add(sparks);
  let sparkT=0;const burst=(x,y,z,n,power)=>{for(let i=0;i<Math.min(PN,n);i++){const a=rnd()*6.283,u=rnd(),s=power*(.25+u*1.1);pPos[i*3]=x;pPos[i*3+1]=y;pPos[i*3+2]=z;pVel[i*3]=Math.cos(a)*s*.6;pVel[i*3+1]=s*(.5+rnd()*1.4);pVel[i*3+2]=Math.sin(a)*s*.6;pLife[i]=1;}for(let i=n;i<PN;i++)pLife[i]=0;sparkT=1;};

  // ── 狀態 ──
  let phase='idle',t0=0,now=0,disposed=false,holyPulse=0,dim=0,rock=0,sm=1,fresh=true;
  const tmp=new T.Vector3(),qa=new T.Quaternion(),e3=new T.Euler();
  const J=jiao.map((g,i)=>({g,sx:i?1:-1,p:new T.Vector3(i?.75:-.75,restY(false),1.3),q:restQuat(false,i?.5:-.4),from:new T.Vector3(),w:new T.Vector3(),mode:'rest',flatUp:false,land:new T.Vector3(),q0:new T.Quaternion(),q1:new T.Quaternion(),tl:0}));
  const tubeHome=new T.Vector3(0,0,-.3),tubeAside=new T.Vector3(-1.95,0,-1.45);
  const st={tube:tubeHome.clone(),tubeTo:tubeHome.clone(),jiaoShow:0,lot:'hidden',lotT:0};
  function setPhase(p,info){
    phase=p;t0=now=stage.time;fresh=!t0;info=info||{};
    if(p==='ask'){st.tubeTo.copy(tubeAside);st.jiaoShow=1;J.forEach((j,i)=>{j.mode='rest';j.flatUp=false;j.p.set(i?.75:-.75,restY(false),1.25);j.q.copy(restQuat(false,i?.5:-.4));});stage.shot('B',{zoom:1.12,y:.06},1.4);st.lot=st.lot==='table'?'table':'hidden';}
    else if(p==='toss'){st.jiaoShow=1;J.forEach((j,i)=>{j.mode='air';j.from.copy(j.p);j.w.set(9+i*2.3,(i?-1:1)*5.2,(i?1:-1)*6.4);j.tl=0;});stage.shot('B',{zoom:1.02},.9);}
    else if(p==='land'){const faces=info.faces||[false,false];J.forEach((j,i)=>{j.mode='fall';j.flatUp=!!faces[i];j.from.copy(j.p);j.q0.copy(j.q);j.q1.copy(restQuat(j.flatUp,(i?.7:-.5)+(info.yaw||0)*(i?1:-1)));j.land.set((i?.8:-.8)+(i?.1:-.15),restY(j.flatUp),1.2+(i?.25:-.1));j.tl=now;});stage.shot('B',{zoom:1.28,y:.10},.9);
      const r=info.result;setTimeout(()=>{if(disposed)return;stage.shake(1);if(r==='holy'){holyPulse=1;burst(0,.2,1.2,90,3.4);}else if(r==='dark'){dim=1;}else if(r==='laugh'){rock=1;}},430);}
    else if(p==='shake'){st.tubeTo.copy(tubeHome);st.jiaoShow=0;st.lot='hidden';stage.shot('A',{zoom:1.34,y:.08},1.3);}
    else if(p==='rise'){st.tubeTo.copy(tubeHome);st.jiaoShow=0;st.lot='rise';st.lotT=now;writeLot(info.label);stage.shot('A',{zoom:1.14,y:.12},1);setTimeout(()=>{if(!disposed)burst(0,3.0,-.2,46,2.2);},1050);}
    else if(p==='drawn'){st.tubeTo.copy(tubeAside);st.jiaoShow=1;if(st.lot!=='table'){st.lot='fly';st.lotT=now;}if(info.label)writeLot(info.label);J.forEach((j,i)=>{if(j.mode!=='rest'){j.mode='rest';}j.p.set(i?1.2:-1.2,restY(j.flatUp),1.9);j.q.copy(restQuat(j.flatUp,i?.6:-.5));});stage.shot('B',{zoom:1.22,y:.06},1.2);}
    else if(p==='finale'){holyPulse=1.8;burst(0,.3,1,140,4.6);stage.shot('A',{zoom:1.05,y:.02},1.4);}
    else if(p==='rest'){stage.shot('A',{zoom:1},1.2);}
    else if(p==='card'){st.tubeTo.copy(tubeHome);st.tube.copy(tubeHome);st.jiaoShow=0;st.lot='card';writeLot('');stage.jump('A',info.view||{zoom:1});}/* 分享卡底圖：籤停在正面、字留空，由分享卡寫上使用者抽到的籤號 */
    else if(p==='pray'){st.tubeTo.copy(tubeAside);st.tube.copy(tubeAside);st.jiaoShow=0;st.lot='hidden';stage.jump('A',{zoom:1});stage.shot('A',{zoom:1.55,y:.50});}
    start();
  }
  function frame(t,dt){
    if(disposed)return false;now=t;if(fresh){fresh=false;t0=st.lotT=t;J.forEach(j=>{j.tl=t;});}const el=t-t0;
    dim=Math.max(0,dim-dt*.45);holyPulse=Math.max(0,holyPulse-dt*.7);holy.intensity=holyPulse*26;glow.material.opacity=Math.min(1,holyPulse)*.85;glow.scale.setScalar(2+(1.8-Math.min(1.8,holyPulse))*5);
    stage.glow(holyPulse*.16,holyPulse*.10,holyPulse*.035);stage.dim(dim*.55);stage.key.intensity=keyI*(1-dim*.6);
    embers.forEach((e,i)=>{e.material.opacity=.7+.3*Math.sin(t*2.6+i*2);});sm=mix(sm,phase==='pray'?1.35:1,.03);smokes.forEach(s=>s.update(t,sm*(1-dim*.5)));
    // 筊
    for(const j of J){const g=j.g,i=j.sx>0?1:0;
      if(j.mode==='air'){const u=el,up=7.4,grav=9.8;j.p.set(j.from.x+j.sx*.22*u,Math.max(.4,j.from.y+up*u-.5*grav*u*u+(u>1.35?(u-1.35)*2.2:0)),j.from.z-.35*Math.min(u,1.5));e3.set(j.w.x*u,j.w.y*u,j.w.z*u);j.q.setFromEuler(e3);if(u>1.5){j.p.y=Math.max(j.p.y,2.2+Math.sin(t*5+i)*.25);}}
      else if(j.mode==='fall'){const u=(now-j.tl)/.44;if(u<1){const k=u*u;j.p.lerpVectors(j.from,j.land,k);j.p.y=mix(j.from.y,j.land.y,k);qa.copy(j.q0);e3.set((1-u)*7*j.sx,(1-u)*3,(1-u)*5);j.q.setFromEuler(e3).premultiply(qa).slerp(j.q1,ease(u));}
        else{const b=(now-j.tl-.44);const hop=Math.abs(Math.sin(b*9))*Math.exp(-b*5.4)*.55;j.p.copy(j.land);const wob=Math.sin(b*15+i)*Math.exp(-b*(rock>0?1.3:4.2))*(rock>0?.5:.32);j.p.y=j.land.y+hop+Math.abs(wob)*.10;e3.set(wob,0,wob*.6);j.q.setFromEuler(e3).premultiply(j.q1);if(b>2.6&&rock<=0)j.mode='rest';}}
      g.position.copy(j.p);g.quaternion.copy(j.q);g.visible=st.jiaoShow>0;}
    rock=Math.max(0,rock-dt*.4);
    // 籤筒
    st.tube.lerp(st.tubeTo,1-Math.pow(.015,dt));tube.position.copy(st.tube);let jit=0;
    if(phase==='shake'&&!reduced){const k=Math.min(1,el/.5),sp=13+Math.min(el,2.4)*4;tube.rotation.z=Math.sin(t*sp)*.24*k;tube.rotation.x=Math.cos(t*sp*.83)*.16*k+.16*k;tube.position.y=.10*k+Math.abs(Math.sin(t*sp))*.16*k;tube.position.x+=Math.sin(t*sp*.5)*.10*k;jit=k;}
    else{tube.rotation.z*=Math.pow(.004,dt);tube.rotation.x*=Math.pow(.004,dt);tube.position.y*=Math.pow(.004,dt);}
    layoutSticks(jit,t);
    // 抽出的那一支籤
    if(st.lot==='hidden')lot.visible=false;
    else{lot.visible=true;const u=now-st.lotT;
      if(st.lot==='rise'){const k=easeOut(u/1.7);lot.position.set(tube.position.x+.02,1.45+k*1.30,tube.position.z+.16);lot.rotation.set(-.10*k,Math.sin(u*2.2)*.5*(1-k),0);}
      else if(st.lot==='card'){lot.position.set(...(st.cardAt||[0,2.35,.75]));lot.scale.setScalar(1.36);lot.rotation.set(-.08,0,.05);}
      else if(st.lot==='fly'){const k=ease(u/.95);tmp.set(0,mix(2.75,.03,k)+Math.sin(k*Math.PI)*.9,mix(-.14,1.05,k));lot.position.copy(tmp);lot.rotation.set(mix(-.10,-Math.PI/2,k),0,mix(0,.06,k));if(u>.95){st.lot='table';stage.shake(.35);}}
      else{lot.position.set(0,.02,1.05);lot.rotation.set(-Math.PI/2,0,.06);}}
    // 火花
    if(sparkT>0){let alive=0;for(let i=0;i<PN;i++){if(pLife[i]<=0)continue;alive++;pVel[i*3+1]-=5.2*dt;pPos[i*3]+=pVel[i*3]*dt;pPos[i*3+1]+=pVel[i*3+1]*dt;pPos[i*3+2]+=pVel[i*3+2]*dt;pLife[i]-=dt*.62;if(pPos[i*3+1]<.02){pPos[i*3+1]=.02;pVel[i*3+1]*=-.35;}}pGeo.attributes.position.needsUpdate=true;sparkT=alive?Math.max(0,sparkT-dt*.5):0;sparks.material.opacity=Math.min(1,sparkT*1.6);}
    return true;
  }
  const keyI=stage.key.intensity;stage.onFrame(frame);const start=()=>{if(!disposed)stage.start();},stop=()=>stage.stop();
  return {phase:setPhase,stage,still:{st,lot,face:lotFace},start,stop,resize:stage.resize,onLost(fn){onLost=fn;},tilt:stage.tilt,attach(h){stage.attach(h);},get state(){return phase;},dispose(){disposed=true;stage.dispose();}};
}
