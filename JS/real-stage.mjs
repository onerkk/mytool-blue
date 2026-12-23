import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {META,V} from './real-stage-meta.mjs';
/* 靜月・實景檯面（2026-12-23）
 * 桌子、燭臺、水晶球、月窗這些不會動的東西，是離線光線追蹤算好的照片；會動的牌、筊、籤、銅錢、蓍草是即時 3D。
 * 兩者要像在同一張桌上，靠三件事：
 *   一、同一個鏡頭：META 記著算圖時的鏡頭位置、朝向與視角，這裡用同一組數字。
 *   二、鏡頭可以動：把照片依桌面與後牆投影回去（projection mapping），小幅移動、傾斜手機時，近的東西動得多、遠的動得少。
 *   三、同一組光：主燈位置、強度、大廳環境反射、色調曲線（AgX 中高對比）都和算圖時一致，影子落在照片裡的桌面上。
 */
export {META};
const BASE='assets/hall/stage/';
// Blender「AgX - Medium High Contrast」：在對數空間以中灰為軸，對比 1.2
const CH=T.ShaderChunk;if(!/JY_LOOK/.test(CH.tonemapping_pars_fragment))CH.tonemapping_pars_fragment=CH.tonemapping_pars_fragment.replace('color = ( color - AgxMinEv )','color = ( color + 2.47393 ) * 1.2 - 2.47393; /* JY_LOOK */\n\tcolor = ( color - AgxMinEv )');
const VS='varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform mat4 uInv,uRefA,uRefB;uniform vec3 uEye;uniform sampler2D uA,uB;uniform float uMix,uReady,uT,uBack,uDim;uniform vec3 uTab,uFront;uniform vec4 uF[8];uniform vec3 uGlow;
vec2 pj(mat4 m,vec3 p){vec4 c=m*vec4(p,1.);return c.xy/max(c.w,1e-3)*.5+.5;}
vec3 tap(sampler2D s,vec2 u){vec2 e=clamp(u,.001,.999);vec3 c=texture2D(s,e).rgb;float o=max(max(-u.x,u.x-1.),max(-u.y,u.y-1.));return c*(1.-smoothstep(0.,.16,o)*.9);}
void main(){vec4 q=uInv*vec4(v,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye),p;
 // 依序和桌面、桌前垂下的布、後牆、地面相交，取最先碰到的那一面
 float dn=min(d.y,-1e-4),t=d.y<-1e-4?-uEye.y/dn:1e6;p=uEye+d*t;
 bool on=t<1e5&&(uTab.z<.5?length(p.xz/uTab.xy)<1.:(abs(p.x)<uTab.x&&p.z>-uTab.y&&p.z<uFront.x));
 if(!on){float dz=min(d.z,-1e-4);bool hit=false;if(uFront.y>0.){float tf=(uFront.x-uEye.z)/dz;vec3 f=uEye+d*tf;if(tf>0.&&f.y<=.02&&f.y>-uFront.y){p=f;hit=true;}}
  if(!hit){float tb=d.z<-1e-4?(uBack-uEye.z)/dz:1e6,tg=d.y<-1e-4?(-uFront.z-uEye.y)/dn:1e6;p=uEye+d*min(min(tb,tg),1e4);}}
 // 火苗：讓照片裡的火焰像活的一樣輕晃
 vec2 w=vec2(0.);float hot=0.;vec2 s=v*.5+.5;for(int i=0;i<8;i++){vec4 f=uF[i];if(f.w<=0.)continue;vec2 r=(s-f.xy);r.x*=f.z;float h=f.w;float m=exp(-dot(r,r)/(h*h*.9));float up=clamp((r.y+h*.5)/(h*1.6),0.,1.);float ph=float(i)*2.3;w+=m*up*vec2(sin(uT*5.1+ph)+.6*sin(uT*11.7+ph*1.7),.7*sin(uT*8.3+ph))*h*.16;hot+=exp(-dot(r,r)/(h*h*26.))*(.5+.5*sin(uT*8.7+ph)*sin(uT*3.1+ph));}
 vec2 a=pj(uRefA,p),b=pj(uRefB,p);vec3 c=mix(tap(uA,a+w),tap(uB,b+w),uMix);c*=1.+hot*.07;c+=uGlow*exp(-dot((s-vec2(.5,.42))*vec2(1.6,1.),(s-vec2(.5,.42))*vec2(1.6,1.))*5.);c*=1.-uDim;
 gl_FragColor=vec4(c*uReady,1.);}`;
const refVP=(s,asp,z)=>{const c=new T.PerspectiveCamera(s.vfov,asp,.1,200);c.position.set(...s.eye);c.lookAt(...s.at);c.updateMatrixWorld();c.updateProjectionMatrix();return new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);};
export function realStage(host,kind,o={}){
  const M=META[kind];if(!M)throw new Error('stage-meta '+kind);
  const res=new Set(),keep=x=>(res.add(x),x),reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
  const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'});
  {const gl=renderer.getContext&&renderer.getContext();if(!gl||(gl.isContextLost&&gl.isContextLost())){try{renderer.dispose();}catch(_){}throw new Error('webgl-unavailable');}}
  let pr=Math.min(window.devicePixelRatio||1,o.maxDpr||2);renderer.setPixelRatio(pr);renderer.setClearColor(0x05060c,1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.275*(o.exposure||1);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.1,200),loader=new T.TextureLoader();
  // ── 大廳環境反射 ──
  scene.environmentIntensity=M.env==null?1:M.env;scene.environmentRotation.y=(M.bay||0)*Math.PI/8;
  let envOk=false;new HDRLoader().load(BASE+'env.hdr?v='+V,t=>{if(dead){t.dispose();return;}t.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(renderer),e=pm.fromEquirectangular(t);scene.environment=keep(e.texture);t.dispose();pm.dispose();envOk=true;wake();},undefined,()=>{});
  // ── 主燈（投影子）與燭光 ──
  const K=M.key,key=new T.SpotLight(new T.Color(...K.col),K.power/(4*Math.PI)/(M.u*M.u),0,K.angle||.5,1,2);key.position.set(...K.pos);key.target.position.set(...K.to);key.castShadow=true;key.shadow.mapSize.set(o.shadow||1024,o.shadow||1024);key.shadow.bias=-.0005;key.shadow.normalBias=(o.shadow||1024)>1500?.012:.020;key.shadow.radius=o.soft||4;key.shadow.camera.near=2;key.shadow.camera.far=30;scene.add(key,key.target);
  const candles=(M.lights||[]).map(l=>{const p=new T.PointLight(new T.Color(...l.col),l.power/(4*Math.PI)/(M.u*M.u),0,2);p.position.set(...l.pos);p.userData.i=p.intensity;scene.add(p);return p;});
  const shadowMat=keep(new T.ShadowMaterial({opacity:o.shadowOpacity||.62,color:0x04030a})),floor=new T.Mesh(keep(new T.PlaneGeometry(40,40)),shadowMat);floor.rotation.x=-Math.PI/2;floor.position.y=.002;floor.receiveShadow=true;scene.add(floor);
  // ── 底圖 ──
  const names=Object.keys(M.shots),blank=keep(new T.DataTexture(new Uint8Array([8,9,16,255]),1,1));blank.needsUpdate=true;
  const U={uInv:{value:new T.Matrix4()},uRefA:{value:new T.Matrix4()},uRefB:{value:new T.Matrix4()},uEye:{value:new T.Vector3()},uA:{value:blank},uB:{value:blank},uMix:{value:0},uReady:{value:1},uT:{value:0},uBack:{value:M.back},uTab:{value:new T.Vector3(...M.table)},uFront:{value:new T.Vector3(M.front?M.front[0]:M.table[1],M.front?M.front[1]:0,.84/M.u)},uF:{value:Array.from({length:8},()=>new T.Vector4(0,0,1,0))},uGlow:{value:new T.Vector3()},uDim:{value:0}};
  const bg=new T.Mesh(keep(new T.PlaneGeometry(2,2)),keep(new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,depthTest:false,depthWrite:false,toneMapped:false})));bg.frustumCulled=false;bg.renderOrder=-100;scene.add(bg);
  const tex={},want={};let wide=false,W=1,H=1,dead=false,onReady=null,firstReady=false;
  const has=(n,w)=>!!(M.files&&M.files[n+(w?'w':'')]);
  function plate(n){const w=wide&&has(n,true),k=n+(w?'w':'');if(!tex[k]){const t=tex[k]=keep(loader.load(BASE+kind+'_'+k+'.webp?v='+M.files[k],()=>{t.userData.ok=true;if(!firstReady){firstReady=true;if(onReady)onReady();}wake();},undefined,()=>{t.userData.bad=true;if(!firstReady&&o.onFail)o.onFail();}));t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.anisotropy=1;t.userData.asp=w?M.wide:M.aspect;}return tex[k];}
  // ── 鏡頭：在幾個「機位」之間移動；每個機位有自己的一張照片 ──
  const cur={shot:names[0],from:names[0],k:1,t:0,d:1,eye:new T.Vector3(),at:new T.Vector3(),fov:50,zoom:1,cx:0,cy:0},go={zoom:1,cx:0,cy:0},v0=new T.Vector3(),v1=new T.Vector3(),off=new T.Vector3();let gx=0,gy=0,sx=0,sy=0,shake=0,yaw=0,yawTo=0,rafCb=null;
  const S=n=>M.shots[n];
  function shot(n,z,dur){z=z||{};go.zoom=z.zoom||1;go.cx=z.x||0;go.cy=z.y||0;if(n&&n!==cur.shot){cur.from=cur.k<.5?cur.from:cur.shot;cur.shot=n;cur.k=0;cur.d=dur||1.15;}plate(cur.shot);wake();}
  function jump(n,z){z=z||{};cur.shot=cur.from=n;cur.k=1;cur.zoom=go.zoom=z.zoom||1;cur.cx=go.cx=z.x||0;cur.cy=go.cy=z.y||0;plate(n);}
  function resize(){const r=host.getBoundingClientRect();W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));renderer.setSize(W,H,false);wide=W/H>M.aspect*1.5&&names.some(n=>has(n,true));plate(cur.shot);wake();}
  const es=t=>t*t*(3-2*t);
  function setCamera(dt,t){
    if(cur.k<1)cur.k=Math.min(1,cur.k+dt/cur.d);const e=es(cur.k),a=S(cur.from),b=S(cur.shot),ks=1-Math.pow(.03,dt);
    cur.zoom+=(go.zoom-cur.zoom)*ks;cur.cx+=(go.cx-cur.cx)*ks;cur.cy+=(go.cy-cur.cy)*ks;sx+=(gx-sx)*(1-Math.pow(.05,dt));sy+=(gy-sy)*(1-Math.pow(.05,dt));yaw+=(yawTo-yaw)*(1-Math.pow(.01,dt));shake=Math.max(0,shake-dt*3);
    v0.set(...a.eye).lerp(v1.set(...b.eye),e);cur.at.set(...a.at).lerp(v1.set(...b.at),e);cur.eye.copy(v0);
    const breathe=reduced?0:1,dist=v0.distanceTo(cur.at);off.copy(v0).sub(cur.at);off.applyAxisAngle(v1.set(0,1,0),yaw);cur.eye.copy(cur.at).add(off);cur.eye.x+=dist*(sx*.035+breathe*Math.sin(t*.31)*.004+Math.sin(t*61)*.004*shake);cur.eye.y+=dist*(sy*.022+breathe*Math.sin(t*.23+1)*.003+Math.cos(t*53)*.004*shake);
    const asp=wide?M.wide:M.aspect,va=a.vfov+(b.vfov-a.vfov)*e,tv=Math.tan(va*Math.PI/360),A=W/H,tan=Math.min(tv,tv*asp/A)*.985;
    camera.fov=2*Math.atan(tan/cur.zoom)*180/Math.PI;camera.aspect=A;camera.position.copy(cur.eye);camera.lookAt(cur.at);
    // 放大時的取景中心（以整個畫面為 1），用鏡頭位移做，透視不變形
    const my=Math.max(0,tv*cur.zoom/tan-1.02),mx=Math.max(0,tv*asp/A*cur.zoom/tan-1.02),lim=(v,m)=>Math.max(-m,Math.min(m,v));/* 取景不超出照片邊界 */
    camera.setViewOffset(W,H,lim(cur.cx,mx)*W*.5,-lim(cur.cy,my)*H*.5,W,H);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    U.uInv.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert();U.uEye.value.copy(camera.position);
    const A1=plate(cur.from),B1=plate(cur.shot),okA=A1.userData.ok,okB=B1.userData.ok;U.uRefA.value.copy(refVP(a,A1.userData.asp));U.uRefB.value.copy(refVP(b,B1.userData.asp));U.uA.value=okA?A1:okB?B1:blank;if(!okA&&okB)U.uRefA.value.copy(U.uRefB.value);U.uB.value=okB?B1:U.uA.value;if(!okB)U.uRefB.value.copy(U.uRefA.value);U.uMix.value=e;
    // 火苗在畫面上的位置
    (M.flames||[]).slice(0,8).forEach((f,i)=>{v1.set(...f).project(camera);const h=.46*(M.fs||1)/(2*tan/cur.zoom*camera.position.distanceTo(v0.set(...f)));U.uF.value[i].set(v1.x*.5+.5,v1.y*.5+.5,W/H,v1.z<1&&!reduced?h:0);});
  }
  let raf=0,now=0,running=false,slow=0,frames=0,degraded=false;
  function frame(ms){raf=0;if(dead||!running)return;const t=ms/1000,dt=Math.min(.05,Math.max(.001,t-(now||t)));const gap=now?t-now:0;now=t;
    if(!degraded&&frames<160){frames++;if(frames>30&&gap>.036)slow++;if(frames===160&&slow>70){degraded=true;pr=Math.min(pr,1.15);renderer.setPixelRatio(pr);key.shadow.mapSize.set(512,512);key.shadow.normalBias=.040;key.shadow.bias=-.0012;/* 影子圖變粗，偏移要跟著放大，不然牌面會出現條紋 */if(key.shadow.map){key.shadow.map.dispose();key.shadow.map=null;}resize();}}
    U.uT.value=t;candles.forEach((c,i)=>{c.intensity=c.userData.i*(reduced?1:.9+.1*Math.sin(t*8.7+i*2)+.05*Math.sin(t*21+i));});
    setCamera(dt,t);const more=rafCb?rafCb(t,dt):true;renderer.render(scene,camera);if(more!==false||cur.k<1)raf=requestAnimationFrame(frame);}
  function wake(){if(running&&!raf&&!dead)raf=requestAnimationFrame(frame);}
  function start(){if(dead)return;running=true;wake();}
  function stop(){running=false;now=0;if(raf){cancelAnimationFrame(raf);raf=0;}}
  const el=renderer.domElement;el.style.cssText='display:block;width:100%;height:100%';let onLost=null;el.addEventListener('webglcontextlost',e=>{if(dead)return;e.preventDefault();stop();if(onLost)onLost();});/* 收場時主動釋放 WebGL 也會觸發這個事件，不能當成故障 */
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
  function attach(h){if(ro)ro.disconnect();host=h;h.appendChild(el);if(ro)ro.observe(h);resize();}
  const onVis=()=>{if(document.hidden){if(raf){cancelAnimationFrame(raf);raf=0;}now=0;}else wake();};document.addEventListener('visibilitychange',onVis);window.addEventListener('resize',resize);
  jump(names[0]);attach(host);
  return {T,M,scene,camera,renderer,el,loader,key,candles,floor,keep,res,reduced,shot,jump,attach,resize,start,stop,wake,U,
    onFrame(f){rafCb=f;},onLost(f){onLost=f;},onReady(f){onReady=f;if(firstReady)f();},
    tilt(x,y){gx=Math.max(-1,Math.min(1,x));gy=Math.max(-1,Math.min(1,y));wake();},orbit(a){yawTo=a;wake();},get yaw(){return yaw;},get yawing(){return Math.abs(yawTo-yaw)>.0015;},
    shake(k){shake=Math.max(shake,k);},glow(r,g,b){U.uGlow.value.set(r,g,b);},dim(k){U.uDim.value=k;},preload(n){plate(n);},
    get size(){return [W,H];},get debug(){return {pos:camera.position.toArray(),at:cur.at.toArray(),yaw,sx,sy,k:cur.k,fov:camera.fov,view:camera.view,W,H,wide};},get time(){return now;},get degraded(){return degraded;},get dead(){return dead;},get shotName(){return cur.shot;},get moving(){return cur.k<1;},
    dispose(){if(dead)return;dead=true;stop();if(ro)ro.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',onVis);res.forEach(x=>{try{x.dispose&&x.dispose();}catch(_){}});renderer.dispose();try{renderer.forceContextLoss();}catch(_){}if(el.parentNode)el.parentNode.removeChild(el);}};
}
// 使用者手上的東西都要有同一套材質語言
export const glowTexture=keep=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,2,64,64,62);r.addColorStop(0,'rgba(255,238,196,1)');r.addColorStop(.3,'rgba(255,196,110,.5)');r.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return keep(new T.CanvasTexture(c));};
// 香煙：貼著鏡頭的薄帶，越往上越寬、越亂、越淡；三條錯開的帶子疊在一起才有「一縷」的感覺
export function smoke(stage,origin,o={}){
  const T=stage.T,n=56,L=o.strands||3,g=new T.BufferGeometry(),P=[],I=[];for(let s=0;s<L;s++)for(let i=0;i<=n;i++)for(const e of[-1,1])P.push(i/n,e,s);for(let s=0;s<L;s++)for(let i=0;i<n;i++){const a=(s*(n+1)+i)*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(I);stage.keep(g);
  const u={uT:{value:0},uO:{value:new T.Vector3(...origin)},uH:{value:o.height||4.2},uA:{value:o.alpha==null?.34:o.alpha},uW:{value:o.width||.30},uS:{value:o.sway||.5},uC:{value:new T.Color(o.color||0xcfd6e6)},uP:{value:o.phase||0}};
  const m=stage.keep(new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,vertexShader:`uniform float uT,uH,uW,uS,uP;uniform vec3 uO;varying vec3 vq;void main(){float t=position.x,e=position.y,s=position.z+uP*3.1;float k=t*t,q=uT*.55;vec3 p=uO;p.y+=uH*t;p.x+=uS*(k*sin(t*5.2-q*2.1+s*1.9)+.45*k*sin(t*11.-q*3.4+s*4.1)+.10*t*sin(t*23.-q*5.+s));p.z+=uS*.6*k*cos(t*4.3-q*1.7+s*2.7);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);float w=uW*(.045+t*.95)*(.8+.35*sin(t*9.-q*2.6+s*2.));p+=r*e*w;vq=vec3(t,e,s);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float uA,uT;uniform vec3 uC;varying vec3 vq;void main(){float t=vq.x,e=abs(vq.y);float a=(1.-smoothstep(0.,1.,e))*smoothstep(0.,.03,t)*pow(1.-t,1.35);a*=.65+.35*sin(vq.y*5.+t*17.-uT*1.3+vq.z*3.);a*=mix(1.5,.55,smoothstep(0.,.35,t));gl_FragColor=vec4(uC,max(a,0.)*uA);}`}));
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=o.order==null?5:o.order;stage.scene.add(mesh);return {mesh,update(t,k){u.uT.value=t;u.uA.value=(o.alpha==null?.34:o.alpha)*(k==null?1:k);}};
}
// 畫布貼圖
export const paint=(stage,w,h,fn,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=stage.keep(new T.CanvasTexture(c));if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,stage.renderer.capabilities.getMaxAnisotropy());return t;};
