/* 靜月・光追儀式舞台（2026-12-23）
 * 紫微十二宮、梅花卦盤、八字四柱、合盤雙盤：案桌、漆盤、卦架、玉柱都是 Blender Cycles 光線追蹤的成品，
 * 這裡把使用者真實命盤的宮名、星曜、干支、卦爻，用同一組鏡頭參數刻到正確的透視位置，再加上燭火、落星與塵光。
 * 對外沿用原本場景的介面（next／light／total／tilt／dispose／onLost），舞台程式只要換掉 create。
 * 鏡頭與座標由 scripts 之外的算圖腳本輸出（docs/hall-render.md），存在 META。
 */
(function(){
  'use strict';
  if(window.JYRite)return;
  var META=/*META*/{"ziwei":{"aspect":0.62,"vfov":44,"eye":[0,0.7,2.3],"at":[0,3.95,0.84],"table":0.8361299999999999,"quads":{"board":[[-0.51,3.1926,0.8851],[0.51,3.1926,0.8851],[0.51,4.102,1.3471],[-0.51,4.102,1.3471]]},"crops":{},"smoke":[0.7,4.02,1.17613]},"meihua":{"aspect":0.62,"vfov":44,"eye":[0,0.5,1.98],"at":[0,3.95,0.86],"table":0.8361299999999999,"quads":{"disc":[[-0.5,3.02,0.8831],[0.5,3.02,0.8831],[0.5,4.02,0.8831],[-0.5,4.02,0.8831]]},"crops":{"bar00":[0.375,0.52821,0.779,0.57533],"bar01":[0.375,0.52821,0.779,0.57533],"bar10":[0.374,0.57533,0.782,0.62244],"bar11":[0.374,0.57533,0.782,0.62244],"bar20":[0.372,0.62306,0.786,0.67018],"bar21":[0.372,0.62306,0.786,0.67018],"bar30":[0.371,0.67266,0.789,0.71916],"bar31":[0.371,0.67266,0.789,0.71916],"bar40":[0.369,0.7235,0.793,0.76999],"bar41":[0.369,0.7235,0.793,0.76999],"bar50":[0.368,0.77557,0.797,0.82145],"bar51":[0.368,0.77557,0.797,0.82145]},"bars":[[0.14,3.978,0.9991],[0.14,3.978,1.1411],[0.14,3.978,1.2831],[0.14,3.978,1.4251],[0.14,3.978,1.5671],[0.14,3.978,1.7091]]},"bazi":{"aspect":0.62,"vfov":47,"eye":[0,0.25,1.62],"at":[0,4.0,1.0],"table":0.8361299999999999,"quads":{"p00":[[-0.5355,3.5185,0.9921],[-0.3795,3.5185,0.9921],[-0.3795,3.5185,1.5321],[-0.5355,3.5185,1.5321]],"p01":[[-0.2305,3.5185,0.9921],[-0.0745,3.5185,0.9921],[-0.0745,3.5185,1.5321],[-0.2305,3.5185,1.5321]],"p02":[[0.0745,3.5185,0.9921],[0.2305,3.5185,0.9921],[0.2305,3.5185,1.5321],[0.0745,3.5185,1.5321]],"p03":[[0.3795,3.5185,0.9921],[0.5355,3.5185,0.9921],[0.5355,3.5185,1.5321],[0.3795,3.5185,1.5321]]},"crops":{"p00":[0.159,0.44079,0.331,0.72536],"p01":[0.335,0.44079,0.49,0.72536],"p02":[0.509,0.44079,0.664,0.72536],"p03":[0.668,0.44079,0.84,0.72536]}},"compat":{"aspect":0.62,"vfov":49,"eye":[0,0.25,2.28],"at":[0,4.0,1.12],"table":0.8361299999999999,"quads":{"p00":[[-0.5355,3.2585,0.9921],[-0.3795,3.2585,0.9921],[-0.3795,3.2585,1.3921],[-0.5355,3.2585,1.3921]],"p01":[[-0.2305,3.2585,0.9921],[-0.0745,3.2585,0.9921],[-0.0745,3.2585,1.3921],[-0.2305,3.2585,1.3921]],"p02":[[0.0745,3.2585,0.9921],[0.2305,3.2585,0.9921],[0.2305,3.2585,1.3921],[0.0745,3.2585,1.3921]],"p03":[[0.3795,3.2585,0.9921],[0.5355,3.2585,0.9921],[0.5355,3.2585,1.3921],[0.3795,3.2585,1.3921]],"p10":[[-0.5355,3.8785,1.4421],[-0.3795,3.8785,1.4421],[-0.3795,3.8785,1.8421],[-0.5355,3.8785,1.8421]],"p11":[[-0.2305,3.8785,1.4421],[-0.0745,3.8785,1.4421],[-0.0745,3.8785,1.8421],[-0.2305,3.8785,1.8421]],"p12":[[0.0745,3.8785,1.4421],[0.2305,3.8785,1.4421],[0.2305,3.8785,1.8421],[0.0745,3.8785,1.8421]],"p13":[[0.3795,3.8785,1.4421],[0.5355,3.8785,1.4421],[0.5355,3.8785,1.8421],[0.3795,3.8785,1.8421]]},"crops":{"p00":[0.163,0.35648,0.335,0.59206],"p01":[0.337,0.35648,0.49,0.59206],"p02":[0.509,0.35648,0.662,0.59206],"p03":[0.664,0.35648,0.836,0.59206],"p10":[0.205,0.55425,0.356,0.76255],"p11":[0.357,0.55425,0.492,0.76255],"p12":[0.507,0.55425,0.642,0.76255],"p13":[0.643,0.55425,0.794,0.76255]}},"liuren":{"aspect":0.62,"vfov":47,"eye":[0,0.55,2.42],"at":[0,3.95,0.62],"table":0.8361299999999999,"quads":{"board":[[-0.5,3.2463,0.8856],[0.5,3.2463,0.8856],[0.5,4.1239,1.365],[-0.5,4.1239,1.365]],"disc":[[-0.357,3.3551,0.9849],[0.357,3.3551,0.9849],[0.357,3.9817,1.3272],[-0.357,3.9817,1.3272]],"t00":[[0.3005,2.8001,0.7035],[0.4855,2.8001,0.7035],[0.4855,2.8936,0.8746],[0.3005,2.8936,0.8746]],"t01":[[0.0385,2.8001,0.7035],[0.2235,2.8001,0.7035],[0.2235,2.8936,0.8746],[0.0385,2.8936,0.8746]],"t02":[[-0.2235,2.8001,0.7035],[-0.0385,2.8001,0.7035],[-0.0385,2.8936,0.8746],[-0.2235,2.8936,0.8746]],"t03":[[-0.4855,2.8001,0.7035],[-0.3005,2.8001,0.7035],[-0.3005,2.8936,0.8746],[-0.4855,2.8936,0.8746]],"t10":[[-0.3545,2.5601,0.4835],[-0.1695,2.5601,0.4835],[-0.1695,2.6536,0.6546],[-0.3545,2.6536,0.6546]],"t11":[[-0.0925,2.5601,0.4835],[0.0925,2.5601,0.4835],[0.0925,2.6536,0.6546],[-0.0925,2.6536,0.6546]],"t12":[[0.1695,2.5601,0.4835],[0.3545,2.5601,0.4835],[0.3545,2.6536,0.6546],[0.1695,2.6536,0.6546]]},"crops":{"t00":[0.676,0.29262,0.843,0.40608],"t01":[0.504,0.29262,0.669,0.40608],"t02":[0.33,0.29262,0.495,0.40608],"t03":[0.156,0.29262,0.323,0.40608],"t10":[0.233,0.15313,0.405,0.27216],"t11":[0.414,0.15313,0.585,0.27216],"t12":[0.594,0.15313,0.766,0.27216]}}}/*END*/;
  var DIR='assets/hall/rite/',V='5f319b0f',RAD=Math.PI/180,serif='"LXGW WenKai TC","Noto Serif TC","Songti TC","PMingLiU",serif';
  var GAN='甲乙丙丁戊己庚辛壬癸',GLOW=[[.45,1,.55],[1,.42,.28],[1,.78,.36],[1,.96,.86],[.42,.70,1]];
  function clamp(v,a,b){a=a==null?0:a;b=b==null?1:b;return v<a?a:v>b?b:v;}
  function mix(a,b,t){return a+(b-a)*t;}
  function ease(t){t=clamp(t);return t*t*(3-2*t);}
  function bounce(u){u=clamp(u);if(u<.62){var a=u/.62;return a*a;}var b=(u-.62)/.38;return 1-.075*Math.sin(b*Math.PI)*(1-b*.35);}
  var H='#version 300 es\nprecision highp float;';
  var NOISE='float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.3;a*=.5;}return s;}';
  var SH={
    plate:[H+'out vec2 q;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p;gl_Position=vec4(p,0,1);}',
      H+NOISE+'in vec2 q;out vec4 o;uniform sampler2D A,B;uniform vec2 uS,uC;uniform float uL,uHB,T,uK,uZ;uniform vec3 uSm;void main(){vec2 n=q/uS/uZ+uC;vec2 uv=n*.5+.5;vec2 iv=clamp(uv,vec2(.002),vec2(.998));vec3 a=textureLod(A,iv,0.).rgb;vec3 d=uHB>.5?textureLod(B,iv,0.).rgb:a*.40;vec3 c=mix(d,a,uL);float side=smoothstep(.90,1.06,abs(n.x));if(side>0.){vec3 s=textureLod(A,vec2(.5+(uv.x-.5)*.42,mix(.5,uv.y,.8)),5.).rgb*.34*mix(.6,1.,uL);c=mix(c,s,side);}'+
      'if(uSm.z>0.){float sv=(uv.y-uSm.y)/uSm.z;float sx=(uv.x-uSm.x)*.62;if(sv>0.&&sv<1.){float w=.004+.030*sv;float wob=(fbm(vec2(sv*3.-T*.24,1.7))-.47)*.085*sv+sin(sv*9.-T*.9)*.005*sv;float s=exp(-pow((sx-wob)/w,2.))*(1.-sv)*smoothstep(0.,.05,sv)*(.45+.75*fbm(vec2(sx*50.,sv*6.-T*.5)));c+=vec3(.60,.64,.76)*s*.42;}}'+
      'float fl=vn(vec2(T*3.,2.))*.6+vn(vec2(T*8.6,5.))*.4;c*=1.+.05*(fl-.5);c+=uK*vec3(1.,.86,.6)*.05;float vg=dot(q,q);c*=1.-.09*vg*vg*.6;c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)/160.;o=vec4(c,1.);}'],
    sprite:[H+'uniform vec4 uR;uniform vec2 uS,uC,uO;uniform float uZ;out vec2 v;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);v=k;vec2 uv=mix(uR.xy,uR.zw,k)+uO;gl_Position=vec4((uv*2.-1.-uC)*uS*uZ,0,1);}',
      H+'in vec2 v;out vec4 o;uniform sampler2D A;uniform float uL,uP;uniform vec3 uG;void main(){vec4 c=texture(A,v);o=vec4(c.rgb*uL+uG*c.a*(.25+c.g),c.a)*uP;}'],
    quad:[H+'uniform vec3 uE,uF,uRt,uU,p0,p1,p2,p3;uniform vec2 uS,uC,uTn;uniform float uZ;out vec2 v;void main(){int i=gl_VertexID;vec3 p=i==0?p0:i==1?p1:i==2?p3:p2;v=vec2(i&1,i>>1);vec3 d=p-uE;float w=dot(d,uF);vec2 n=vec2(dot(d,uRt),dot(d,uU))/uTn;gl_Position=vec4((n-uC*w)*uS*uZ,0,w);}',
      H+'in vec2 v;out vec4 o;uniform sampler2D A;uniform float uP,uM,T;uniform vec3 uG;void main(){if(uM>1.5){vec2 p=v*2.-1.;float e=uM>2.5?exp(-p.y*p.y*7.)*smoothstep(1.,.86,abs(p.x)):exp(-dot(p,p)*2.6)*smoothstep(1.,.7,max(abs(p.x),abs(p.y)));o=vec4(uG*e*uP,0.);return;}vec4 c=texture(A,v);if(uM>.5){o=vec4(uG*textureLod(A,v,2.6).a*uP,0.);}else{o=c*uP;}}'],
    dots:[H+'layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform vec3 uE,uF,uRt,uU;uniform vec2 uS,uC,uTn;uniform float uZ,uPx;out vec4 k;void main(){vec3 d=a.xyz-uE;float w=dot(d,uF);if(w<.1){gl_Position=vec4(2,2,2,1);return;}vec2 n=vec2(dot(d,uRt),dot(d,uU))/uTn;gl_Position=vec4((n-uC*w)*uS*uZ,0,w);gl_PointSize=clamp(a.w/w*uPx/uTn.y,1.,120.);k=b;}',
      H+'in vec4 k;out vec4 o;void main(){vec2 p=gl_PointCoord-.5;float e=exp(-dot(p,p)*22.)-.004;float c=exp(-dot(p,p)*160.);o=vec4((k.rgb*max(e,0.)+vec3(c))*k.a,0.);}'],
    petal:[H+'layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform vec3 uE,uF,uRt,uU;uniform vec2 uS,uC,uTn;uniform float uZ,uPx;out vec4 k;void main(){vec3 d=a.xyz-uE;float w=dot(d,uF);if(w<.1){gl_Position=vec4(2,2,2,1);return;}vec2 n=vec2(dot(d,uRt),dot(d,uU))/uTn;gl_Position=vec4((n-uC*w)*uS*uZ,0,w);gl_PointSize=clamp(a.w/w*uPx/uTn.y,1.,90.);k=b;}',
      H+'in vec4 k;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float s=sin(k.x),c=cos(k.x);p=mat2(c,-s,s,c)*p;p.x/=max(.22,abs(cos(k.y)));float r=length(vec2(p.x*1.5,p.y+.22*p.x*p.x));float e=smoothstep(.92,.80,r)*smoothstep(-.98,-.72,p.y+abs(p.x)*.3);vec3 cl=mix(vec3(.98,.78,.82),vec3(.86,.44,.54),smoothstep(.1,.9,p.y*.5+.5))*(.62+.38*abs(cos(k.y)));o=vec4(cl,1.)*e*k.w;}']
  };
  function loadImg(src){return new Promise(function(r,j){var i=new Image();i.onload=function(){r(i);};i.onerror=function(){j(new Error(src));};i.src=DIR+src+'?v='+V;});}
  function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
  function add(a,b,k){return [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];}
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  function norm(a){var l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}

  function create(host,kind,opts){
    opts=opts||{};var m=META[kind];if(!m)throw new Error('rite '+kind);
    var cv=document.createElement('canvas');cv.className='pil3d-canvas';var gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl)throw new Error('webgl-unavailable');host.appendChild(cv);
    var onLost=null,dead=false,raf=0,t0=performance.now(),now=0,last=0,ready=false,q=[],gx=0,gy=0,shake=0,lit=0,litTo=.55,zoom=1,zoomTo=1,pan=[0,0],panTo=[0,0],P={},tex={},rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,qual=1,slow=0,seen=0;
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();if(!dead&&onLost)onLost();});
    Object.keys(SH).forEach(function(n){var p=gl.createProgram();SH[n].forEach(function(s,i){var x=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(p,x);});gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('shader '+n+' '+gl.getAttachedShaders(p).map(function(x){return gl.getShaderInfoLog(x);}).join(' '));var u={};for(var i=0,k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<k;i++){var a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}P[n]={p:p,u:u};});
    var va=gl.createVertexArray(),vd=gl.createVertexArray(),ND=260,bd=gl.createBuffer(),arr=new Float32Array(ND*8);gl.bindVertexArray(vd);gl.bindBuffer(gl.ARRAY_BUFFER,bd);gl.bufferData(gl.ARRAY_BUFFER,arr.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);
    function T(src,mip){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(mip!==false){gl.generateMipmap(gl.TEXTURE_2D);var e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);}gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip===false?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);return t;}
    // 與算圖相同的鏡頭
    var E=m.eye,F=norm(sub(m.at,m.eye)),R=norm(cross(F,[0,0,1])),U=cross(R,F),tn=Math.tan(m.vfov*RAD/2),TN=[tn*m.aspect,tn],S=[1,1],W=1,HH=1,ZB=1,PB=0;
    function proj(p){var d=sub(p,E),w=dot(d,F);return [((dot(d,R)/TN[0]/w-pan[0])*S[0]*zoom*ZB*.5+.5)*W,(.5-(dot(d,U)/TN[1]/w-pan[1]-PB)*S[1]*zoom*ZB*.5)*HH];}
    function resize(){var r=host.getBoundingClientRect();W=Math.max(1,r.width);HH=Math.max(1,r.height);var k=Math.min(window.devicePixelRatio||1,2)*qual;cv.width=Math.round(W*k);cv.height=Math.round(HH*k);S=[m.aspect/(W/HH),1];
      // 寬螢幕：主體放大並上移，避開下方文字
      var wide=W/HH>.8&&kind!=='liuren';ZB=wide?1.36:1;PB=wide?.20:0;}
    function cam(u){gl.uniform2f(u.uS,S[0],S[1]);gl.uniform2f(u.uC,pan[0],pan[1]+PB);gl.uniform1f(u.uZ,zoom*ZB);if(u.uE){gl.uniform3fv(u.uE,E);gl.uniform3fv(u.uF,F);gl.uniform3fv(u.uRt,R);gl.uniform3fv(u.uU,U);gl.uniform2fv(u.uTn,TN);}}
    function use(n){gl.useProgram(P[n].p);cam(P[n].u);return P[n].u;}
    function bind(t,i,l){gl.activeTexture(gl.TEXTURE0+(i||0));gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(l,i||0);}
    // 金字：上亮下暗的金箔，外緣一圈壓痕
    function gilt(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';draw({t:function(s,x,y,px,wt,max){g.font=(wt||600)+' '+px+'px '+serif;var gr=g.createLinearGradient(0,y-px*.5,0,y+px*.5);gr.addColorStop(0,'#fff0c4');gr.addColorStop(.45,'#efc777');gr.addColorStop(1,'#b47a30');g.lineJoin='round';g.lineWidth=Math.max(3,px*.07);g.strokeStyle='rgba(8,4,2,.72)';g.strokeText(s,x,y+px*.02,max||w);g.fillStyle=gr;g.fillText(s,x,y,max||w);},g:g});return T(c);}
    function quad(p,tx,alpha,mode,col){var u=P.quad.u;gl.uniform3fv(u.p0,p[0]);gl.uniform3fv(u.p1,p[1]);gl.uniform3fv(u.p2,p[2]);gl.uniform3fv(u.p3,p[3]);gl.uniform1f(u.uP,alpha);gl.uniform1f(u.uM,mode||0);gl.uniform3fv(u.uG,col||[1,1,1]);if(tx)bind(tx,0,u.A);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    function on(Q,u,v){var a=add(Q[0],sub(Q[1],Q[0]),u),b=add(Q[3],sub(Q[2],Q[3]),u);return add(a,sub(b,a),v);}
    function patch(Q,x0,y0,x1,y1){return [on(Q,x0,y0),on(Q,x1,y0),on(Q,x1,y1),on(Q,x0,y1)];}
    function beam(a,b,w){var n=norm(cross(sub(b,a),sub(a,E)));return [add(a,n,-w),add(b,n,-w),add(b,n,w),add(a,n,w)];}
    var motes=[],petals=[];
    function star(from,to,col,delay,dur,size){motes.push({a:from,b:to,c:col,t:now+(delay||0),d:dur||.9,s:size||.05});}
    function burst(p,col,n,sp){for(var i=0;i<n;i++){var a=Math.random()*6.28,e=Math.random();motes.push({a:p,b:[p[0]+Math.cos(a)*sp*(.4+e),p[1]+Math.sin(a)*sp*.5*(.4+e),p[2]+sp*(.25+Math.random()*.8)],c:col,t:now+Math.random()*.12,d:.7+Math.random()*.7,s:.018+Math.random()*.02,fade:1});}}
    function dots(){
      var n=0;function pt(p,s,c,a){if(n>=ND)return;arr.set([p[0],p[1],p[2],s,c[0],c[1],c[2],a],n*8);n++;}
      for(var i=motes.length-1;i>=0;i--){var o=motes[i],u=(now-o.t)/o.d;if(u<0)continue;if(u>=1){motes.splice(i,1);continue;}if(o.fade){var k=1-Math.pow(1-u,2);pt([mix(o.a[0],o.b[0],k),mix(o.a[1],o.b[1],k),mix(o.a[2],o.b[2],k)-u*u*.12],o.s,o.c,(1-u));}else for(var j=0;j<9;j++){var w=clamp(u-j*.022),k2=w*w;pt([mix(o.a[0],o.b[0],k2),mix(o.a[1],o.b[1],k2),mix(o.a[2],o.b[2],k2)],o.s*(1-j*.09),o.c,(1-j/9)*Math.min(1,u*5));}}
      if(!rm)for(var d=0;d<26;d++){var h=Math.sin(d*91.7)*.5+.5,f=((d*.137+now*.018*(.5+h))%1);pt([Math.sin(d*12.9+now*.13)*.95,2.6+h*1.5,m.table+f*1.5],.012,[1,.78,.46],Math.sin(f*3.14)*.34*(.5+.5*Math.sin(now*1.3+d)));}
      if(n){var u2=use('dots');gl.uniform1f(u2.uPx,cv.height*.5);gl.bindVertexArray(vd);gl.bindBuffer(gl.ARRAY_BUFFER,bd);gl.bufferSubData(gl.ARRAY_BUFFER,0,arr.subarray(0,n*8));gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.POINTS,0,n);gl.bindVertexArray(va);}
      if(petals.length&&!rm){n=0;petals.forEach(function(p){var f=((p.z+now*p.v)%1);if(n<ND){arr.set([p.x+Math.sin(now*p.w+p.k)*.16,p.y+Math.cos(now*p.w*.7+p.k)*.10,m.table+1.75*(1-f),.042*p.s,now*p.w*1.4+p.k,now*p.w*2.1+p.k*2,0,Math.min(1,f*8)*Math.min(1,(1-f)*14)],n*8);n++;}});var u3=use('petal');gl.uniform1f(u3.uPx,cv.height*.5);gl.bindVertexArray(vd);gl.bindBuffer(gl.ARRAY_BUFFER,bd);gl.bufferSubData(gl.ARRAY_BUFFER,0,arr.subarray(0,n*8));gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.POINTS,0,n);gl.bindVertexArray(va);}
    }
    function sprite(o,off,bright,alpha,glow){var u=use('sprite');gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform4fv(u.uR,o.r);gl.uniform2f(u.uO,off[0],off[1]);gl.uniform1f(u.uL,bright);gl.uniform1f(u.uP,alpha==null?1:alpha);gl.uniform3fv(u.uG,glow||[0,0,0]);bind(o.t,0,u.A);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    var A=kind==='ziwei'?ziwei():kind==='meihua'?meihua():kind==='liuren'?liuren():pillars();
    var hasDim=kind==='ziwei',need=[kind+'_lit.webp'].concat(hasDim?[kind+'_dim.webp']:[]).concat(A.need);
    var fonts=document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('600 60px "Noto Serif TC"',A.chars||'命宮')]),new Promise(function(r){setTimeout(r,1600);})]).catch(function(){}):Promise.resolve();
    Promise.all([fonts].concat(need.map(loadImg))).then(function(r){if(dead)return;r=r.slice(1);tex.lit=T(r[0]);if(hasDim)tex.dim=T(r[1]);A.init(r.slice(hasDim?2:1));ready=true;cv.style.opacity='1';q.splice(0).forEach(function(f){f();});},function(){if(!dead&&onLost)onLost();});
    cv.style.opacity='0';cv.style.transition='opacity .5s ease';
    function frame(ts){
      raf=0;if(dead)return;now=(ts-t0)/1000;var dt=clamp(now-last,.001,.05);if(ready&&seen<100){seen++;if(now-last>.042)slow++;if(seen===100&&slow>45&&qual>.7){qual=.66;resize();}}last=now;
      if(ready){
        lit+=(litTo-lit)*(1-Math.pow(.08,dt));zoom+=(zoomTo-zoom)*(1-Math.pow(.10,dt));shake=Math.max(0,shake-dt*2.6);var sk=rm?0:shake*shake*.006;
        pan[0]+=(panTo[0]+gx*.016-pan[0])*(1-Math.pow(.05,dt))+Math.sin(now*61)*sk;pan[1]+=(panTo[1]+gy*.010-pan[1])*(1-Math.pow(.05,dt))+Math.cos(now*53)*sk;
        gl.viewport(0,0,cv.width,cv.height);gl.bindVertexArray(va);gl.disable(gl.BLEND);var u=use('plate');bind(tex.lit,0,u.A);bind(tex.dim||tex.lit,1,u.B);gl.uniform1f(u.uHB,tex.dim?1:0);gl.uniform1f(u.uL,lit);gl.uniform1f(u.T,now%3600);gl.uniform1f(u.uK,shake);
        if(m.smoke){var sp=m.smoke,d=sub(sp,E),w=dot(d,F);gl.uniform3f(u.uSm,dot(d,R)/TN[0]/w*.5+.5,dot(d,U)/TN[1]/w*.5+.5,.26);}else gl.uniform3f(u.uSm,0,0,0);
        gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);A.draw(dt);dots();
      }
      raf=requestAnimationFrame(frame);
    }
    // ── 紫微：十二宮漆盤 ──
    function ziwei(){
      var ZHI='子丑寅卯辰巳午未申酉戌亥',POS={巳:[0,0],午:[1,0],未:[2,0],申:[3,0],酉:[3,1],戌:[3,2],亥:[3,3],子:[2,3],丑:[1,3],寅:[0,3],卯:[0,2],辰:[0,1]},by={},cells=[],Q=m.quads.board,M0=70/2048,C=(1-2*M0)/4;
      (opts.palaces||[]).forEach(function(p){if(p&&p.branch)by[p.branch]=p;});
      var ming=(opts.palaces||[]).filter(function(p){return p&&/命/.test(p.name||'');})[0],st=ming?ZHI.indexOf(ming.branch):2;if(st<0)st=2;var order=[],chars='';for(var k=0;k<12;k++)order.push(ZHI[(st+k)%12]);
      ZHI.split('').forEach(function(z){var p=by[z]||{},x=POS[z][0],y=POS[z][1],name=String(p.name||'').replace(/宮$/,''),stars=(p.stars||[]).slice(0,3);chars+=name+stars.join('');var u0=M0+x*C,v1=1-(M0+y*C);cells.push({z:z,name:name,stars:stars,ming:/命/.test(name),at:-1,q:patch(Q,u0,v1-C,u0+C,v1),big:patch(Q,u0-C*.30,v1-C*1.30,u0+C*1.30,v1+C*.30),c:on(Q,u0+C/2,v1-C/2),label:(name?name+'宮':'')+'（'+z+'）'+(stars.length?'：'+stars.join('、'):'')});});
      var steps=[0,1,2,3].map(function(g){return order.slice(g*3,g*3+3).map(function(z){return cells.filter(function(c){return c.z===z;})[0];});}),i=0;
      return {need:[],chars:chars,total:4,
        init:function(){cells.forEach(function(c){c.t=gilt(384,384,function(g){var n=c.stars.length,s=n>2?80:104;g.t(c.name||'宮',n?112:192,n?72:180,n?74:112,600,300);c.stars.forEach(function(x,k){g.t(x,n?(n>2?176:192):192,(n===1?216:n===2?178:146)+k*(n>2?82:112),s,600,300);});});});},
        next:function(){if(i>=4)return -1;var g=steps[i++],tx=[];g.forEach(function(c,k){c.at=now+k*.42;var col=c.ming?[.80,.62,1]:[1,.84,.52];for(var j=0;j<3;j++)star([c.c[0]+(j-1)*.35,c.c[1]+.5,c.c[2]+1.5+j*.15],c.c,col,k*.42-.05+j*.07,.75,.085);tx.push(c.label);});shake=.5;litTo=.55+.45*i/4;return {i:i,texts:tx};},
        done:function(){litTo=1;zoomTo=1.0;},hit:null,
        draw:function(){var u=use('quad');gl.blendFunc(gl.ONE,gl.ONE);cells.forEach(function(c){if(c.at<0)return;var k=ease((now-c.at-.55)/.7);if(k<=0)return;var pul=.86+.14*Math.sin(now*2.2+c.c[0]*5),fl=Math.exp(-Math.max(0,now-c.at-.6)*2.2);quad(c.big,null,(.20*pul+.75*fl)*k,2,c.ming?[.62,.40,1]:[1,.66,.28]);});
          gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);cells.forEach(function(c){if(c.at<0)return;var k=ease((now-c.at-.6)/.6);if(k>0)quad(c.q,c.t,k,0);});
          gl.blendFunc(gl.ONE,gl.ONE);cells.forEach(function(c){if(c.at<0)return;var k=ease((now-c.at-.6)/.6);if(k>0)quad(c.q,c.t,k*(.26+.9*Math.exp(-Math.max(0,now-c.at-.7)*1.8)),1,c.ming?[.78,.58,1]:[1,.72,.36]);});}};
    }
    // ── 梅花：後天八卦銅盤與卦架 ──
    function meihua(){
      var TRI={1:['乾','111'],2:['兌','110'],3:['離','101'],4:['震','100'],5:['巽','011'],6:['坎','010'],7:['艮','001'],8:['坤','000']},HOU={離:0,坤:1,兌:2,乾:3,坎:4,艮:5,震:6,巽:7};
      function red(n){n=Math.round(Number(n)||0);var r=((n%8)+8)%8;return r===0?8:r;}
      var up=red(opts.up),lo=red(opts.lo),dn=Math.round(Number(opts.dong)||0),dong=((dn%6)+6)%6||6,bits=(TRI[lo][1]+TRI[up][1]).split('').map(Number),L=bits.map(function(b,i){return {b:b,i:i,at:-1};}),files=[],chg=-1,Q=m.quads.disc,sec=[],i=0,sp={};
      L.forEach(function(l){files.push('bar'+l.i+l.b);});files.push('bar'+(dong-1)+(1-bits[dong-1]));
      for(var s=0;s<34;s++){var r=function(k){var x=Math.sin((s+1)*k)*43758.5;return x-Math.floor(x);};petals.push({x:(r(12.9)-.5)*2.1,y:2.5+r(78.2)*1.6,z:r(37.7),v:.055+r(9.1)*.05,w:.7+r(5.3)*1.1,k:r(3.7)*30,s:.7+r(21.1)*.7});}
      function sector(n){var a=HOU[n]*Math.PI/4,c=on(Q,.5+Math.sin(a)*.377,.5+Math.cos(a)*.377);sec.push({n:n,at:now,c:c,q:patch(Q,.5+Math.sin(a)*.377-.26,.5+Math.cos(a)*.377-.26,.5+Math.sin(a)*.377+.26,.5+Math.cos(a)*.377+.26)});return c;}
      function rise(n,ks){var c=sector(n);for(var j=0;j<4;j++)star([c[0]+(j-1.5)*.4,c[1]+.6,c[2]+1.6+j*.1],c,[1,.66,.76],j*.06,.6,.08);ks.forEach(function(k,j){L[k].at=now+.75+j*.34;for(var e=0;e<3;e++)star(c,[m.bars[k][0]+(e-1)*.2,m.bars[k][1],m.bars[k][2]],[1,.78,.62],.55+j*.34+e*.04,.36,.045);});}
      return {need:files.map(function(f){return 'meihua_'+f+'.webp';}),chars:'乾兌離震巽坎艮坤',total:3,
        init:function(im){files.forEach(function(f,k){sp[f]={t:T(im[k]),r:m.crops[f]};});},
        next:function(){if(i>=3)return -1;i++;shake=.5;if(i===1){rise(TRI[up][0],[3,4,5]);litTo=.75;return {i:1,texts:['上卦：'+TRI[up][0]]};}if(i===2){rise(TRI[lo][0],[0,1,2]);litTo=.9;return {i:2,texts:['下卦：'+TRI[lo][0]]};}chg=now+.4;litTo=1;var p=m.bars[dong-1];star([p[0]-.9,p[1]-.3,p[2]+1],p,[1,.6,.72],0,.5,.10);return {i:3,texts:['動爻：第 '+dong+' 爻'+(bits[dong-1]?'（陽變陰）':'（陰變陽）')]};},
        done:function(){zoomTo=1.05;panTo=[.05,.10];},thud:function(){},
        draw:function(){
          var u=use('quad');gl.blendFunc(gl.ONE,gl.ONE);sec.forEach(function(s){var k=ease((now-s.at-.5)/.5);if(k>0)quad(s.q,null,k*(.34+.06*Math.sin(now*2.4)+.8*Math.exp(-Math.max(0,now-s.at-.55)*2)),2,[1,.58,.60]);});
          L.forEach(function(l){if(l.at<0||now<l.at)return;var f=bounce((now-l.at)/.52),y=(1-f)*.42,br=mix(.72,1,lit);if(f>=.99&&!l.hit){l.hit=1;shake=Math.max(shake,.42);burst([m.bars[l.i][0],m.bars[l.i][1]-.05,m.bars[l.i][2]],[1,.80,.5],7,.16);}
            var c=l.i===dong-1&&chg>0&&now>chg?ease((now-chg)/1.1):0;if(c<=0){sprite(sp['bar'+l.i+l.b],[0,y],br);return;}
            var g=Math.sin(clamp((now-chg)/1.6)*Math.PI),gc=[.9*g+.10,.34*g+.03,.42*g+.04];if(c<1)sprite(sp['bar'+l.i+l.b],[0,0],br,1-c,gc);sprite(sp['bar'+l.i+(1-l.b)],[0,0],br,c,gc);});
          if(chg>0&&now>chg){use('quad');gl.blendFunc(gl.ONE,gl.ONE);var p=m.bars[dong-1],k=ease((now-chg)/.5)*(.30+.7*Math.exp(-Math.max(0,now-chg-.6)*1.6));quad(beam([p[0]-.52,p[1]-.02,p[2]],[p[0]+.52,p[1]-.02,p[2]],.13),null,k,2,[1,.46,.58]);}
        }};
    }
    // ── 六壬：天地盤。使用者把天盤上的月將轉到地盤的占時，卡住後四課、三傳依序立起 ──
    function liuren(){
      var ZHI='子丑寅卯辰巳午未申酉戌亥',Cc=opts.chart||{},mg=ZHI.indexOf((Cc.monthGeneral&&Cc.monthGeneral.branch)||''),hr=ZHI.indexOf(Cc.hourBranch||''),PI=Math.PI,Q=m.quads.disc,B=m.quads.board,sp={},disc=null,chars='';
      if(mg<0)mg=0;if(hr<0)hr=0;var th=((hr-6+12)%12)*PI/6,target=th-mg*PI/6,rot=target+2.3+((hr+mg)%3)*.4,locked=false,autoT=-1,from=0,drag=null,flash=-1,i=0;
      function nrm(a){a=(a+PI)%(PI*2);if(a<0)a+=PI*2;return a-PI;}
      var CN=['一課','二課','三課','四課'],cs=(Cc.courses||[]).slice(0,4).map(function(c,k){chars+=(c.upper||'')+(c.lower||'')+(c.generalShort||c.general||'');return {k:'t0'+k,at:-1,label:CN[k]+'：'+(c.upper||'')+'加'+(c.lower||''),col:[1,.80,.46],d:function(g){g.t(CN[k],150,34,36,500);g.t(c.upper||'',150,104,90,600);g.t(c.generalShort||c.general||'',150,172,36,500);g.t(c.lower||'',150,244,90,600);}};}),
        ts=(Cc.transmissions||[]).slice(0,3).map(function(t,k){chars+=(t.role||'')+(t.branch||'')+(t.general||'')+(t.kinship||'');return {k:'t1'+k,at:-1,label:(t.role||'')+'：'+(t.branch||'')+'（'+(t.general||'')+'）',col:[.66,.92,1],d:function(g){g.t(t.role||'',150,34,38,500);g.t(t.branch||'',150,122,120,600);g.t(t.general||'',150,212,42,500);g.t((t.kinship||'')+(t.empty?'・空':''),150,266,36,500);}};}),steps=[cs,ts].filter(function(a){return a.length;}),all=cs.concat(ts);
      function lock(){if(locked)return;locked=true;rot=target+Math.round((rot-target)/(PI*2))*PI*2;flash=now;shake=.8;litTo=.92;burst(on(Q,.5+Math.sin(th)*.40,.5+Math.cos(th)*.40),[1,.84,.5],22,.30);zoomTo=1.0;if(opts.onLock)opts.onLock();}
      function spin(a){var c=Math.cos(a),s=Math.sin(a);return [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(function(p){return on(Q,.5+p[0]*c+p[1]*s,.5-p[0]*s+p[1]*c);});}
      function dir(x,y){var o=proj(on(Q,.5,.5)),px=proj(on(Q,1,.5)),py=proj(on(Q,.5,1)),ax=px[0]-o[0],ay=o[1]-py[1];return Math.atan2((x-o[0])/ax,(o[1]-y)/ay);}
      return {need:['liuren_disc.webp'].concat(all.map(function(t){return 'liuren_'+t.k+'.webp';})),chars:chars+'一二三四課初中末傳空',total:steps.length,isLocked:function(){return locked;},
        init:function(im){disc=T(im[0]);all.forEach(function(t,k){sp[t.k]={t:T(im[k+1]),r:m.crops[t.k]};t.t=gilt(300,312,t.d);});},
        down:function(x,y){if(locked||autoT>=0)return;drag={a:dir(x,y),x:x};},move:function(x,y){if(!drag||locked)return;var a=dir(x,y);rot+=nrm(a-drag.a);drag.a=a;if(opts.onTurn)opts.onTurn(Math.abs(nrm(rot-target)));},up:function(){if(!drag)return false;drag=null;if(!locked&&Math.abs(nrm(rot-target))<.2)lock();return true;},
        auto:function(){if(locked||autoT>=0)return;from=rot;autoT=now;},
        next:function(){if(!locked||i>=steps.length)return -1;var g=steps[i++];g.forEach(function(t,k){t.at=now+k*.30;});shake=.4;litTo=1;panTo=[0,-.05];return {i:i,texts:g.map(function(t){return t.label;})};},
        done:function(){panTo=[0,-.04];},
        draw:function(){
          if(autoT>=0){var u0=ease((now-autoT)/1.7);rot=from+nrm(target-from)*u0;if(u0>=1){autoT=-1;lock();}}
          var ql=spin(rot),u=use('quad');gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);quad(ql,disc,1,0);gl.blendFunc(gl.ONE,gl.ONE);var pul=.70+.30*Math.sin(now*3.4),r=.60;
          var mp=on(Q,.5+Math.sin(mg*PI/6+rot)*.385,.5+Math.cos(mg*PI/6+rot)*.385),hx=Math.sin(th),hy=Math.cos(th),km=.402/Math.max(Math.abs(hx),Math.abs(hy)),hp=on(B,.5+hx*km,.5+hy*km);
          function dotq(p,s){var e=norm(sub(B[1],B[0])),n=norm(sub(B[3],B[0]));return [add(add(p,e,-s),n,-s),add(add(p,e,s),n,-s),add(add(p,e,s),n,s),add(add(p,e,-s),n,s)];}
          quad(dotq(mp,.11),null,locked?.42:.72*pul,2,[1,.80,.36]);quad(dotq(hp,.12),null,locked?.42:.72*pul,2,[.45,.78,1]);
          if(flash>=0){var f=now-flash;if(f<1.6){quad(dotq(on(Q,.5,.5),.36+.35*f),null,Math.exp(-f*2.4)*.9,2,[1,.76,.36]);quad(beam(on(Q,.5,.5),hp,.02),null,Math.exp(-f*1.6),3,[1,.86,.5]);}else quad(beam(on(Q,.5+hx*.1,.5+hy*.1),hp,.010),null,.28,3,[1,.82,.46]);}
          all.forEach(function(t){if(t.at<0||now<t.at)return;var f=bounce((now-t.at)/.55);if(f>=.99&&!t.hit){t.hit=1;shake=Math.max(shake,.35);if(opts.onLand)opts.onLand();}sprite(sp[t.k],[0,(1-f)*.22],mix(.78,1.05,lit),clamp(f*3));});
          use('quad');all.forEach(function(t){if(t.at<0)return;var k=ease((now-t.at-.5)/.6);if(k<=0)return;var q=m.quads[t.k];gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);quad(q,t.t,k,0);gl.blendFunc(gl.ONE,gl.ONE);quad(q,t.t,k*(.24+1.0*Math.exp(-Math.max(0,now-t.at-.7)*1.8)),1,t.col);});
        }};
    }
    // ── 八字四柱／合盤雙盤 ──
    function pillars(){
      var gs=(opts.groups&&opts.groups.length?opts.groups:[{name:'',pillars:opts.pillars||[]}]).slice(0,2),two=kind==='compat',L=[],chars='';
      gs.forEach(function(g,gi){for(var i=0;i<4;i++){var v=String((g.pillars||[])[i]||'');chars+=v;var q=m.quads['p'+gi+i],e=Math.floor(Math.max(0,GAN.indexOf(v[0]))/2);L.push({gi:gi,i:i,pi:i,val:v,owner:String(g.name||''),q:q,c:on(q,.5,.5),top:add(on(q,.5,1),[0,.10,.10],1),foot:on(q,.5,0),col:GAN.indexOf(v[0])>=0?GLOW[e]:[1,.8,.5],at:-1,key:'p'+gi+i});}});
      var sp={},doneAt=-1;
      return {need:L.map(function(l){return kind+'_'+l.key+'.webp';}),chars:chars+'年月日時未定',total:L.length,list:L,
        init:function(im){L.forEach(function(l,k){sp[l.key]={t:T(im[k]),r:m.crops[l.key]};var ok=l.val&&l.val!=='未定'&&l.val.length>=2,h=(two?560:760);l.t=gilt(200,h,function(g){if(ok){g.t(l.val[0],100,h*.30,158,600);g.t(l.val[1],100,h*.64,158,600);}else{g.t('未',100,h*.36,92,500);g.t('定',100,h*.54,92,500);}g.t(['年','月','日','時'][l.i],100,h*.90,54,500);});});},
        light:function(k){var l=L[k];if(!l||l.at>=0)return false;l.at=now;litTo=.55+.45*L.filter(function(x){return x.at>=0;}).length/L.length;zoomTo=1.05;panTo=[clamp(l.c[0]*.07,-.05,.05),.03];return true;},
        hit:function(x,y){var b=-1,d=1e9;L.forEach(function(l,k){var a=proj(l.c),dx=Math.abs(a[0]-x),dy=Math.abs(a[1]-y);if(dy<HH*(two?.11:.2)&&dx<d){d=dx;b=k;}});return d<W*.16?b:-1;},
        draw:function(){
          [1,0].forEach(function(gi){
            var row=L.filter(function(l){return l.gi===gi;});if(!row.length)return;
            use('quad');gl.blendFunc(gl.ONE,gl.ONE);
            row.forEach(function(l){if(l.at<0){quad(beam(add(l.foot,[-.10,0,-.03],1),add(l.foot,[.10,0,-.03],1),.075),null,.16+.10*Math.sin(now*2.4+l.i),2,[1,.74,.36]);return;}var u=(now-l.at)/1.5;if(u<1)quad(beam([l.c[0],l.c[1],l.foot[2]-.1],[l.c[0],l.c[1],l.foot[2]+2.0],.15),null,Math.sin(clamp(u)*Math.PI)*.62,3,l.col);});
            row.forEach(function(l){if(l.at<0)return;var f=bounce((now-l.at-.18)/.62);if(f<=0)return;if(f>=.99&&!l.hit){l.hit=1;shake=.9;burst([l.foot[0],l.foot[1]-.05,l.foot[2]-.05],[1,.82,.52],18,.26);if(opts.onLand)opts.onLand();}sprite(sp[l.key],[0,(1-f)*.75],mix(.70,1,lit),clamp(f*3));});
            use('quad');row.forEach(function(l){if(l.at<0)return;var k=ease((now-l.at-.95)/.8);if(k<=0)return;gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);quad(l.q,l.t,k,0);gl.blendFunc(gl.ONE,gl.ONE);quad(l.q,l.t,k*(.30+.10*Math.sin(now*2.3+l.i)+1.1*Math.exp(-Math.max(0,now-l.at-1.1)*1.7)),1,l.col);});
          });
          if(doneAt<0&&L.every(function(l){return l.at>=0&&now>l.at+1.6;})){doneAt=now;zoomTo=1;panTo=[0,0];litTo=1;if(opts.onAllLit)opts.onAllLit();}
          if(doneAt>=0){use('quad');gl.blendFunc(gl.ONE,gl.ONE);var u=ease((now-doneAt)/1.4);if(two)for(var k=0;k<4;k++){var a=L[k].top,b=L[k+4].top;quad(beam(a,add(a,sub(b,a),u),.028),null,(k===2?.95:.42)*(.85+.15*Math.sin(now*3)),3,k===2?[1,.52,.42]:[1,.80,.44]);}else for(var j=0;j<3;j++){var p=L[j].top,r=L[j+1].top;quad(beam(p,add(p,sub(r,p),u),.026),null,.70*(.85+.15*Math.sin(now*3+j)),3,[1,.80,.44]);}}
        }};
    }
    var tapDone=false,finished=false;
    function next(){
      if(!ready){q.push(next);return 0;}
      if(kind==='bazi'||kind==='compat'){var k=A.list.findIndex(function(l){return l.at<0;});if(k>=0)light(k);return k;}
      var r=A.next();if(r===-1)return -1;if(opts.onStep)opts.onStep(r.i,A.total,r.texts);
      if(r.i>=A.total&&!finished){finished=true;setTimeout(function(){if(dead)return;A.done();if(opts.onDone)opts.onDone();},1700);}
      return r.i;
    }
    function light(k){if(!ready){q.push(function(){light(k);});return;}if(A.light&&A.light(k)&&opts.onLight)opts.onLight(k,A.list.filter(function(l){return l.at>=0;}).length,A.list[k]);}
    function at(e){var b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
    if(A.down){cv.addEventListener('pointerdown',function(e){var p=at(e);if(ready)A.down(p[0],p[1]);try{cv.setPointerCapture(e.pointerId);}catch(_){}});cv.addEventListener('pointermove',function(e){var p=at(e);A.move(p[0],p[1]);});cv.addEventListener('pointercancel',function(){A.up();});}
    cv.addEventListener('pointerup',function(e){var b=cv.getBoundingClientRect();if(A.down){var was=A.isLocked();if(A.up()||!was)return;}if(A.hit){var k=A.hit(e.clientX-b.left,e.clientY-b.top);if(k>=0)light(k);else if(A.list&&!A.list.some(function(l){return l.at>=0;}))next();}else if(!finished)next();});
    function vis(){if(document.hidden){cancelAnimationFrame(raf);raf=0;}else if(!raf&&!dead)raf=requestAnimationFrame(frame);}
    var ro=window.ResizeObserver?new ResizeObserver(resize):null;if(ro)ro.observe(host);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',vis);resize();raf=requestAnimationFrame(frame);
    return {next:next,light:light,total:function(){return A.total;},litCount:function(){return A.list?A.list.filter(function(l){return l.at>=0;}).length:0;},resize:resize,start:vis,stop:function(){cancelAnimationFrame(raf);raf=0;},auto:function(){if(!ready){q.push(function(){if(A.auto)A.auto();});return;}if(A.auto)A.auto();else next();},get locked(){return A.isLocked?A.isLocked():true;},onLost:function(f){onLost=f;},tilt:function(x,y){gx=clamp(x,-1,1);gy=clamp(y,-1,1);},ready:function(){return ready;},
      dispose:function(){if(dead)return;dead=true;cancelAnimationFrame(raf);if(ro)ro.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',vis);var e=gl.getExtension('WEBGL_lose_context');if(e)e.loseContext();cv.remove();}};
  }
  function able(){try{return !!document.createElement('canvas').getContext('webgl2');}catch(_){return false;}}
  window.JYRite={able:able,has:function(k){return !!META[k];},pillar:function(host,o){return create(host,o.groups&&o.groups.length===2?'compat':'bazi',o);},wheel:function(host,o){return create(host,o.kind,o);},preload:function(k){var m=META[k];if(m)['_lit.webp','_dim.webp'].forEach(function(s,i){if(i&&k!=='ziwei')return;var im=new Image();im.src=DIR+k+s+'?v='+V;});}};
})();
