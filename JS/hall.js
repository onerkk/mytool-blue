/* 靜月・月下命館（2026-12-23）
 * 首頁門口與十五席大廳。畫面是 Blender Cycles 光線追蹤的成品（宮燈、案桌、青銅器、渾天儀、古錢、紫晶等為真品掃描），
 * 這裡只負責把它們投影回立體空間：推門、走進去、轉身、靠近，全部在同一個畫布一鏡到底。
 * 不用 three.js；不支援 WebGL2、省流量或動態關閉時，首頁維持靜態門口圖與原本的十五張卡片。
 * 算圖腳本與素材授權：docs/hall-render.md、assets/hall/THIRD-PARTY.md
 */
(function(){
  'use strict';
  if(window.JYHall)return;
  var DIR='assets/hall/',V='9b60d784',PI=Math.PI,RAD=PI/180,EYE=1.55,YG=6.78,DOOR=1.12;
  // 門口算圖時的鏡頭：站在階前 12.2 公尺，微微仰視
  var CAM0={y:YG+12.2,z:.80,pitch:Math.atan2(2.30,12.2),tv:Math.tan(22*RAD),aspect:2600/1944};
  // 大廳十六面：0 是門，其餘順時針
  var BAY=['','name','personality','vedic','western','compat','ziwei','bazi','tarot','ootk','lenormand','oracle','liuyao','yijing','meihua','liuren'];
  var CATS=[['抽牌求籤',[8,9,10,11],8],['卜卦問事',[12,13,14,15],12],['認識自己',[1,2],1],['命盤合參',[3,4,5,6,7],7]];
  // 每一席的聲音：[音檔, 音量, 只播前幾秒]
  var VOICE={tarot:['shuffle',.6],ootk:['card',.6],lenormand:['card',.7],oracle:['shake',.55,1.5],liuyao:['coins',.7],yijing:['stems',.6],meihua:['paper',.5],liuren:['wheel',.6,1.6],name:['brush',.6,1.7],personality:['bowl',.45],vedic:['ghanta',.42,2.6],western:['wheel',.5,1.5],compat:['bowl',.4],ziwei:['wheel',.55,1.5],bazi:['wood',.5]};
  var TALE={tarot:'星星、月亮、太陽立在案上，牌已經洗好。',ootk:'一把古銅鑰匙，四疊等你開啟的牌。',lenormand:'一封蠟封的信，五張小牌先走了出來。',oracle:'竹籤、筊杯與漢代博山爐，先靜一靜。',liuyao:'三枚開元通寶，六次落定一件心事。',yijing:'竹簡上是乾坤二卦，旁邊四十九根蓍草。',meihua:'青花龍瓶裡一枝梅，花落處就是卦。',liuren:'月將加時，天盤轉到此刻。',name:'紙、筆、硯都備好了，寫下你的名字。',personality:'紫晶與五枚水晶，照見五個面向的你。',vedic:'蓮臺上九顆寶石，是九曜的位置。',western:'一七七一年的渾天儀，指著你出生的天空。',compat:'兩面玉璧，用一條紅線繫著。',ziwei:'十二宮刻在星盤上，等你的命宮亮起。',bazi:'年、月、日、時，四根玉柱立著你的時辰。'};
  var RM=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function mix(a,b,t){return a+(b-a)*t;}
  function ease(t){t=clamp(t,0,1);return t*t*(3-2*t);}
  function wrap(a){a=(a+PI)%(2*PI);if(a<0)a+=2*PI;return a-PI;}
  function buzz(p){try{if(navigator.vibrate)navigator.vibrate(p);}catch(_){}}
  function snd(key,vol,delay,more){try{if(window.JYFoley){var o={scope:'hall',volume:vol==null?.6:vol,delay:delay||0,throttle:80};for(var k in more||{})o[k]=more[k];window.JYFoley.play(key,o);}}catch(_){}}
  function voice(tool,k,delay){var v=VOICE[tool];if(v)snd(v[0],v[1]*k,delay,v[2]?{duration:v[2]}:null);}
  function info(tool){
    if(tool==='personality')return {name:'五軸人格',ask:'我在壓力下，會怎麼回應？',need:'只要生日'};
    var c=(window.JYMethodCatalog||[]).filter(function(m){return m[0]===tool;})[0];
    return c?{name:c[3],ask:c[4],need:c[5]}:{name:tool,ask:'',need:''};
  }
  // ── 今晚的月亮（Meeus 低精度式，誤差約半度，足夠畫出正確月相）──
  function moon(date){
    var d=(date.getTime()/86400000)+2440587.5-2451545,T=d/36525,D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,N=134.9633964+477198.8675055*T,s=function(x){return Math.sin(x*RAD);};
    var i=180-D-6.289*s(N)+2.1*s(M)-1.274*s(2*D-N)-.658*s(2*D)-.214*s(2*N)-.11*s(D),el=((D%360)+360)%360;i=Math.abs(wrap(i*RAD));
    var lit=(1+Math.cos(i))/2,age=el/360*29.530588,name=el<7||el>353?'新月':el<83?'眉月':el<97?'上弦月':el<173?'盈凸月':el<=187?'滿月':el<263?'虧凸月':el<277?'下弦月':'殘月';
    return {phase:i,waxing:el<180,lit:lit,age:age,name:name};
  }
  var FS=['#version 300 es','precision highp float;','in vec2 q;out vec4 o;',
  'uniform vec2 uTan,uShift,uGc;uniform vec3 P,uSun,uMoon;uniform mat3 R;uniform float T,uDoor,uOut,uLit,uFoc,uHaveC,uHaveD,uVeil,uBayC,uMet,uRm;uniform vec4 uHave,uBox,uRc;uniform vec3 uVeilC;',
  'uniform sampler2D A,B,L0,L1,L2,L3,D,C,N;',
  'const float PI=3.14159265,YG=6.78,EYE=1.55;const vec2 LAT=vec2(-50.,52.)*PI/180.;',
  'const float CP=.98269,SP=.18526,TY=.404026,TX=.540360;',
  'float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
  'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}',
  'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.3;a*=.5;}return s;}',
  // 夜空、月亮、流雲
  'vec3 sky(vec3 d){float el=d.z;vec3 c=mix(vec3(.082,.118,.215),vec3(.014,.022,.056),smoothstep(-.02,.62,el));',
  ' vec2 g=vec2(atan(d.x,-d.y),asin(d.z))*62.;vec2 id=floor(g);float r=h2(id);if(r>.93){vec2 f=fract(g)-.5-(vec2(h2(id+3.),h2(id+7.))-.5)*.6;float tw=.65+.35*sin(T*(1.+r*3.)*1.3+r*90.);c+=vec3(.75,.83,1.)*smoothstep(.09,.0,length(f))*(r-.93)*11.*tw;}',
  ' vec3 Mr=normalize(cross(uMoon,vec3(0,0,1))),Mu=cross(Mr,uMoon);float ms=.058;vec2 m=vec2(dot(d,Mr),dot(d,Mu))/ms;float r2=dot(m,m);float front=step(0.,dot(d,uMoon));',
  ' float ill=clamp(uSun.z*.5+.5,0.,1.);float an=sqrt(r2);c+=front*vec3(.62,.72,1.)*(.30*exp(-an*.55)+.12*exp(-an*.16))*(.12+.88*ill);',
  ' vec2 cp=vec2(d.x/(.25-d.y*.8),d.z*2.2)*2.1+vec2(T*.011,0.);float cl=smoothstep(.46,.82,fbm(cp)+.10*fbm(cp*3.1-T*.01));',
  ' vec3 cc=mix(vec3(.055,.080,.150),vec3(.50,.58,.78),exp(-an*.36)*(.15+.85*ill));',
  ' if(front>0.&&r2<1.){vec3 n=vec3(m,sqrt(1.-r2));vec2 uv=vec2(.5+atan(n.x,n.z)/(2.*PI),.5+asin(n.y)/PI);vec3 tx=texture(N,uv).rgb;float nl=max(dot(n,uSun),0.);float f=clamp(2.*nl/(nl+n.z+.0001),0.,1.);f=mix(f,1.,0.)*smoothstep(0.,.06,nl);vec3 mc=pow(tx,vec3(1.25))*vec3(1.42,1.36,1.24)*f+tx*vec3(.030,.040,.062);c=mix(c,mc,smoothstep(1.,.965,an));c=mix(c,cc*1.25,cl*.55);}',
  ' else c=mix(c,cc,cl*.62);',
  ' if(uMet>0.&&uMet<1.){vec2 s=vec2(atan(d.x,-d.y),asin(d.z));vec2 a=vec2(.34,.62),b=vec2(-.30,.40);vec2 ab=b-a;float k=dot(s-a,ab)/dot(ab,ab);float e=length(s-a-ab*k);float hd=uMet*1.35;float tail=smoothstep(hd-.32,hd,k)*step(k,hd);c+=vec3(1.,.96,.86)*tail*smoothstep(.0045,.0,e)*(1.-uMet)*2.2;}',
  ' return c;}',
  // 大廳：把 360 度算圖投影回圓柱牆、地面與天花，鏡頭移動時才有真正的遠近
  'vec3 lit(float lon,float lat){float x=(lon/(2.*PI)+.5)*4.;x=clamp(x,0.,3.99999);float k=floor(x);vec2 uv=vec2(clamp(x-k,.0004,.9996),(lat-LAT.x)/(LAT.y-LAT.x));vec3 dm=textureLod(D,vec2(x/4.,uv.y),0.).rgb;vec3 b=dm*1.5;',
  ' if(k<.5)return mix(b,textureLod(L0,uv,0.).rgb,uHave.x);if(k<1.5)return mix(b,textureLod(L1,uv,0.).rgb,uHave.y);if(k<2.5)return mix(b,textureLod(L2,uv,0.).rgb,uHave.z);return mix(b,textureLod(L3,uv,0.).rgb,uHave.w);}',
  'vec3 hall(vec3 p,vec3 d){float a=dot(d.xy,d.xy),b=dot(p.xy,d.xy),c=dot(p.xy,p.xy)-37.8;float t=(-b+sqrt(max(b*b-a*c,0.)))/max(a,1e-5);if(d.z<0.)t=min(t,-p.z/d.z);else t=min(t,(4.95-p.z)/max(d.z,1e-5));',
  ' vec3 h=p+t*d-vec3(0,0,EYE);float lon=atan(h.x,h.y),lat=atan(h.z,length(h.xy));float v=clamp((lat-LAT.x)/(LAT.y-LAT.x),.002,.998);lat=mix(LAT.x,LAT.y,v);',
  ' vec3 dm=textureLod(D,vec2(lon/(2.*PI)+.5,v),0.).rgb*uHaveD;float dl=abs(atan(sin(lon-uFoc),cos(lon-uFoc)));float m=uLit*(1.-smoothstep(.16,.62,dl));vec3 L=lit(lon,lat);',
  ' if(uHaveC>0.){float du=atan(sin(lon-uBayC),cos(lon-uBayC));vec2 cu=vec2(du/uRc.x*.5+.5,(lat-uRc.y)/(uRc.z-uRc.y));vec2 e=smoothstep(vec2(0.),vec2(.07),cu)*smoothstep(vec2(0.),vec2(.07),1.-cu);if(cu.x>0.&&cu.x<1.&&cu.y>0.&&cu.y<1.)L=mix(L,textureLod(C,cu,0.).rgb,e.x*e.y*uHaveC);}',
  ' vec3 col=mix(dm,L,m);',
  // 歸月門外的月亮（同樣是今晚的月相，被竹葉遮住的地方不畫）
  ' {float ml=atan(sin(lon),cos(lon));vec2 m=vec2(-(ml-.055),lat-.185)/.040;float r2=dot(m,m);if(abs(ml)<.16&&lat>.05&&lat<.29){float an=sqrt(r2);float sk=smoothstep(-.004,.012,col.b-col.g*1.08);col+=sk*vec3(.50,.60,.85)*.30*exp(-an*.75);if(r2<1.){vec3 n=vec3(m,sqrt(1.-r2));vec2 uv=vec2(.5+atan(n.x,n.z)/(2.*PI),.5+asin(n.y)/PI);vec3 tx=textureLod(N,uv,1.).rgb;float nl=max(dot(n,uSun),0.);float f=clamp(2.*nl/(nl+n.z+.0001),0.,1.)*smoothstep(0.,.06,nl);col=mix(col,pow(tx,vec3(1.25))*vec3(1.42,1.36,1.24)*f+tx*vec3(.03,.04,.06),sk*smoothstep(1.,.93,an));}}}',
  // 宮燈燭火微微跳動
  ' float bw=PI/8.;float bk=floor(lon/bw);float lx=lon-(bk+.5)*bw;float g=exp(-(lx*lx/.010+pow(lat-.262,2.)/.020));float fl=vn(vec2(T*3.1+bk*7.,bk))*.6+vn(vec2(T*9.+bk*3.,4.))*.4;col*=1.+uRm*(.20*(fl-.5))*g;',
  // 博山爐的煙
  ' float sl=atan(sin(lon-(11.*bw-2.*PI+.060)),cos(lon-(11.*bw-2.*PI+.060)));float sv=(lat+.046)/.30;if(sv>0.&&sv<1.&&abs(sl)<.14){float wob=(fbm(vec2(sv*3.2-T*.22,1.7))-.47)*.10*sv+sin(sv*9.-T*.9)*.006*sv;float w=.003+.020*sv;float s=exp(-pow((sl-wob)/w,2.))*(1.-sv)*smoothstep(0.,.05,sv);s*=.45+.75*fbm(vec2(sl*46.,sv*7.-T*.55));col+=vec3(.62,.66,.76)*s*.30*(.45+.55*m);}',
  ' return col;}',
  'vec2 gp(vec3 X){vec3 r=X-vec3(0.,18.98,.80);float z=-r.y*CP+r.z*SP;return vec2(-r.x/z/TX,(r.y*SP+r.z*CP)/z/TY)*.5+.5;}',
  // 圖面以下的地面：用倒影延伸並漸暗，靠近時不會看到貼圖邊界
  'vec4 ga(vec2 u){vec2 w=vec2((u.x-uGc.x)/(uGc.y-uGc.x),u.y);if(u.y>1.)return vec4(0.);w.x=abs(w.x);w.x=1.-abs(1.-w.x);if(w.y<0.){float k=exp(w.y*5.);return vec4(texture(A,vec2(w.x,min(-w.y,.12))).rgb*k,1.);}return texture(A,w);}',
  'void main(){vec2 s=q*uTan+uShift;vec3 d=normalize(R*vec3(s,1.));vec3 col;bool inside=P.y<=YG;',
  ' if(inside||uOut<.5)col=hall(P,d);else{col=vec3(0);bool hit=false;float t=d.y<0.?(YG-P.y)/d.y:-1.;vec4 g=vec4(0);vec3 X=vec3(0);vec2 u=vec2(0);',
  '  if(t>0.){X=P+t*d;u=gp(X);g=ga(u);}',
  '  bool dw=t>0.&&uDoor>0.&&u.x>uBox.x&&u.x<uBox.z&&u.y>uBox.y&&u.y<uBox.w;',
  '  if(dw){g=texture(B,(u-uBox.xy)/(uBox.zw-uBox.xy));vec3 bk=hall(P,d);float best=1e9;float th=uDoor*1.48;',
  '   for(int i=0;i<2;i++){float sg=i==0?-1.:1.;vec2 H=vec2(sg*1.12,YG),e=vec2(-sg*cos(th),-sin(th)),n=vec2(e.y,-e.x);float dn=dot(d.xy,n);if(abs(dn)<1e-5)continue;float tt=dot(H-P.xy,n)/dn;if(tt<=0.||tt>best)continue;vec3 Y=P+tt*d;float w=dot(Y.xy-H,e);if(w<0.||w>1.12||Y.z<0.||Y.z>3.08)continue;best=tt;vec4 lf=ga(gp(vec3(H.x-sg*w,YG,Y.z)));float edge=smoothstep(1.12,1.02,w);bk=lf.rgb*mix(1.,.30+.30*w,sin(th))+vec3(.55,.26,.08)*(1.-edge)*sin(th)*.55;}',
  '   col=bk;g.rgb+=vec3(.42,.19,.055)*uDoor*g.a*exp(-pow((u.x-.5)/.07,2.))*.5;}else if(t<=0.||g.a<.999)col=sky(d);',
  '  if(uDoor>0.&&t>0.&&u.y<uBox.y+.02){float k=exp(-pow((u.x-.5)/(.045+(uBox.y-u.y)*.55),2.))*exp(-(uBox.y-u.y)*5.);g.rgb+=g.rgb*vec3(2.6,1.35,.55)*k*uDoor;}',
  // 門口兩盞宮燈的燭火
  '  for(int i=0;i<2;i++){vec2 lp=vec2(i==0?.3705:.6295,.562);float fl=vn(vec2(T*2.7+float(i)*31.,2.))*.6+vn(vec2(T*8.+float(i)*11.,5.))*.4;g.rgb*=1.+uRm*.24*(fl-.5)*exp(-dot((u-lp)*vec2(1.34,1.),(u-lp)*vec2(1.34,1.))/.018);}',
  '  col=col*(1.-g.a)+g.rgb*mix(1.,g.a,0.);}',
  ' col=mix(col,uVeilC,uVeil);float vg=dot(q,q);col*=1.-.16*vg*vg*.5;col+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)/160.;o=vec4(col,1.);}'].join('\n');
  var VS='#version 300 es\nout vec2 q;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p;gl_Position=vec4(p,0,1);}';
  // 浮塵／落葉／金光
  var PV='#version 300 es\nprecision highp float;layout(location=0)in vec4 s;uniform vec2 uTan,uShift;uniform vec3 P,F;uniform mat3 R;uniform float T,uMode,uPx,uA;out float a;out float k;out float mo;void main(){vec3 w;float t=T;mo=uMode;k=s.w;if(uMode<.5){w=vec3((s.x-.5)*9.,(s.y-.5)*9.,.3+fract(s.z+t*.006*(.5+s.w))*3.8);w.xy+=vec2(sin(t*.21+s.w*40.),cos(t*.17+s.z*33.))*.35;}else if(uMode<1.5){float f=fract(s.z-t*(.035+.03*s.w));w=vec3((s.x-.5)*7.6,8.2+s.y*6.,f*5.4);w.x+=sin(t*.8+s.w*30.)*.35*(1.-f)+t*0.;}else{float f=fract(s.z+t*(.12+.16*s.w));float an=s.x*6.283+t*.35;w=F+vec3(cos(an)*(.55-.18*f),sin(an)*(.35),f*1.05);}vec3 v=transpose(R)*(w-P);if(v.z<.25){gl_Position=vec4(2,2,2,1);gl_PointSize=0.;a=0.;return;}vec2 n=(v.xy/v.z-uShift)/uTan;gl_Position=vec4(n,0,1);float z=uMode<.5?.016:uMode<1.5?.085:.022;gl_PointSize=clamp(z*(.5+s.w)/v.z*uPx/uTan.y,1.,42.);float tw=.55+.45*sin(t*(1.+s.w*2.)+s.x*50.);float f2=uMode>1.5?fract(s.z+t*(.12+.16*s.w)):0.;a=uA*(uMode<.5?tw*.5*smoothstep(.3,1.2,v.z):uMode<1.5?.8:tw*sin(f2*3.1416));}';
  var PF='#version 300 es\nprecision highp float;in float a;in float k;in float mo;uniform float T;out vec4 o;void main(){vec2 p=gl_PointCoord-.5;if(mo>.5&&mo<1.5){float r=T*(.6+k)+k*40.;p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;p.y/=.22+.22*abs(sin(T*1.3+k*20.));float e=smoothstep(.5,.40,length(p));o=vec4(vec3(.30,.36,.30)*(.55+k*.4),e*a);}else{float e=exp(-dot(p,p)*18.)-.011;vec3 c=mo<.5?vec3(1.,.80,.52):vec3(1.,.84,.50);o=vec4(c*max(e,0.)*a,max(e,0.)*a*.0);}}';

  function Stage(){
    var self=this,cv=document.createElement('canvas');cv.className='mh-canvas';cv.setAttribute('aria-hidden','true');
    var gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',premultipliedAlpha:false});
    if(!gl)throw new Error('webgl2');
    function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;}
    function prog(v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('shader '+(gl.getShaderInfoLog(gl.getAttachedShaders(p)[1])||gl.getProgramInfoLog(p)||''));
      var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return {p:p,u:u};}
    var M=prog(VS,FS),Q=prog(PV,PF),va=gl.createVertexArray(),vp=gl.createVertexArray(),nP=110,buf=gl.createBuffer();
    (function(){var a=new Float32Array(nP*4),s=11;for(var i=0;i<a.length;i++){s=(s*16807)%2147483647;a[i]=s/2147483647;}gl.bindVertexArray(vp);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);})();
    var names=['A','B','L0','L1','L2','L3','D','C','N'],tex={};
    names.forEach(function(n,i){tex[n]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));par();});
    function par(mip){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);}
    this.canvas=cv;this.gl=gl;this.lost=false;
    this.put=function(n,img,mip){if(self.lost)return;gl.activeTexture(gl.TEXTURE0+names.indexOf(n));gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(mip)gl.generateMipmap(gl.TEXTURE_2D);par(mip);};
    // 鏡頭與狀態
    this.s={x:0,y:CAM0.y,z:CAM0.z,yaw:PI,pitch:CAM0.pitch,tx:.2,ty:.4,sx:0,sy:0,door:0,out:1,lit:0,foc:PI,veil:0,vc:[.02,.03,.07],have:[0,0,0,0],haveD:0,haveC:0,bayC:0,rc:[.16,-.3,.15,0],met:0,gc:[0,1],box:[.38,.15,.62,.56],glow:0,gx:0,gy:0};
    var ph=moon(new Date());this.moon=ph;
    var si=Math.sin(ph.phase)*(ph.waxing?1:-1),tl=.28;this.sun=[si*Math.cos(tl),si*Math.sin(tl)*(ph.waxing?1:1),Math.cos(ph.phase)];
    this.moonDir=[0,-1,0];
    this.setMoon=function(az,el){self.moonDir=[-Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)];};this.setMoon(.10,27*RAD);
    var dpr=1;this.quality=1;
    this.size=function(w,h){var k=Math.min(window.devicePixelRatio||1,2)*self.quality;k=Math.min(k,Math.sqrt(3.2e6/Math.max(1,w*h)));dpr=k;var W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}self.w=w;self.h=h;};
    this.draw=function(t){
      if(self.lost)return;var s=self.s,cy=Math.cos(s.yaw+s.gx),sy=Math.sin(s.yaw+s.gx),cp=Math.cos(s.pitch+s.gy),sp=Math.sin(s.pitch+s.gy);
      var f=[sy*cp,cy*cp,sp],r=[cy,-sy,0],u=[-sy*sp,-cy*sp,cp],R=new Float32Array([r[0],r[1],r[2],u[0],u[1],u[2],f[0],f[1],f[2]]);
      gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);gl.useProgram(M.p);gl.bindVertexArray(va);var U=M.u;
      names.forEach(function(n,i){gl.uniform1i(U[n],i);});
      gl.uniform2f(U.uTan,s.tx,s.ty);gl.uniform2f(U.uShift,s.sx,s.sy);gl.uniform3f(U.P,s.x,s.y,s.z);gl.uniformMatrix3fv(U.R,false,R);gl.uniform1f(U.T,t%3600);gl.uniform1f(U.uDoor,s.door);gl.uniform1f(U.uOut,s.out);gl.uniform1f(U.uLit,s.lit);gl.uniform1f(U.uFoc,s.foc);gl.uniform4fv(U.uHave,s.have);gl.uniform1f(U.uHaveD,s.haveD);gl.uniform1f(U.uHaveC,s.haveC);gl.uniform1f(U.uBayC,s.bayC);gl.uniform4fv(U.uRc,s.rc);gl.uniform1f(U.uVeil,s.veil);gl.uniform3fv(U.uVeilC,s.vc);gl.uniform3fv(U.uSun,self.sun);gl.uniform3fv(U.uMoon,self.moonDir);gl.uniform1f(U.uMet,s.met);gl.uniform2fv(U.uGc,s.gc);gl.uniform4fv(U.uBox,s.box);gl.uniform1f(U.uRm,RM.matches?0:1);
      gl.drawArrays(gl.TRIANGLES,0,3);
      if(RM.matches||s.veil>.95)return;
      gl.useProgram(Q.p);gl.bindVertexArray(vp);gl.enable(gl.BLEND);var V2=Q.u;gl.uniform2f(V2.uTan,s.tx,s.ty);gl.uniform2f(V2.uShift,s.sx,s.sy);gl.uniform3f(V2.P,s.x,s.y,s.z);gl.uniformMatrix3fv(V2.R,false,R);gl.uniform1f(V2.T,t%3600);gl.uniform1f(V2.uPx,cv.height*.5);
      if(s.y>YG){gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(V2.uMode,1);gl.uniform1f(V2.uA,1-s.veil);gl.drawArrays(gl.POINTS,0,16);}
      else{gl.blendFunc(gl.ONE,gl.ONE);gl.uniform1f(V2.uMode,0);gl.uniform1f(V2.uA,(1-s.veil)*.8);gl.drawArrays(gl.POINTS,0,nP);
        if(s.glow>.01){gl.uniform1f(V2.uMode,2);gl.uniform3f(V2.F,Math.sin(s.bayC)*4.05,Math.cos(s.bayC)*4.05,.92);gl.uniform1f(V2.uA,s.glow*(1-s.veil));gl.drawArrays(gl.POINTS,0,34);}}
    };
    this.free=function(){names.forEach(function(n){gl.deleteTexture(tex[n]);});var e=gl.getExtension('WEBGL_lose_context');if(e)e.loseContext();cv.remove();};
  }
  function load(src){return new Promise(function(res,rej){var i=new Image();i.decoding='async';i.onload=function(){if(i.decode)i.decode().then(function(){res(i);},function(){res(i);});else res(i);};i.onerror=function(){rej(new Error('image '+src));};i.src=DIR+src+'?v='+V;});}

  var hero=null,gate=null,st=null,layer=null,mode='off',raf=0,visible=false,t0=0,last=0,anims=[],bay=8,view={yaw:PI,vy:0,pitch:0,zoom:0,drag:null},tiles=[0,0,0,0],held=-1,want=-1,fromHall=false,ui={},gateSrc='',slow=0,seen=0,idle=0;
  function tween(ms,fn,done){var a={t:performance.now(),ms:ms,fn:fn,done:done};anims.push(a);kick();return a;}
  function kick(){if(!raf&&(mode!=='off')&&!document.hidden)raf=requestAnimationFrame(tick);}
  function halt(){if(raf){cancelAnimationFrame(raf);raf=0;}}
  // 視角：直式以水平視野為準，橫式以垂直視野為準
  function lens(hf,vf,w,h){var a=w/h,ty=a<.8?Math.tan(hf*RAD/2)/a:Math.tan(vf*RAD/2);return [ty*a,ty];}
  // 門口取景要和 .mh-still 的 object-fit:cover 完全一致，畫布淡入時才不會跳動
  function gateLens(w,h){var a=w/h,ty=Math.min(CAM0.tv,CAM0.tv*CAM0.aspect/a);if(st&&st.s.gc[0]>0)ty=Math.min(CAM0.tv,CAM0.tv*CAM0.aspect*(st.s.gc[1]-st.s.gc[0])/a);return [ty*a,ty,a<.8?-ty*.10:(CAM0.tv-ty)*.9];}
  function tick(now){
    raf=0;if(mode==='off'||!st)return;
    var t=(now-t0)/1000,dt=Math.min(.05,Math.max(.001,(now-last)/1000));
    // 門口靜置時半速更新就夠，省電
    if(mode==='gate'&&!anims.length&&now-last<30){raf=requestAnimationFrame(tick);return;}
    if(last&&mode!=='gate'&&seen<90){seen++;if(now-last>42)slow++;if(seen===90&&slow>40&&st.quality>.6){st.quality=.62;fit();}}
    last=now;
    for(var i=anims.length-1;i>=0;i--){var a=anims[i],u=clamp((now-a.t)/a.ms,0,1);a.fn(u);if(u>=1){anims.splice(anims.indexOf(a),1);if(a.done)a.done();}}
    if(mode==='hall')steer(dt,t);
    if(st)st.draw(t);
    if(mode!=='off')raf=requestAnimationFrame(tick);
  }
  function fit(){if(!st)return;if(mode==='gate'&&hero){var r=gate.getBoundingClientRect();st.size(r.width,r.height);var L=gateLens(r.width,r.height);st.s.tx=L[0];st.s.ty=L[1];st.s.sx=0;st.s.sy=L[2];placeMoon();}else if(layer){st.size(layer.clientWidth,layer.clientHeight);}}
  function placeMoon(){
    var w=st.w,h=st.h,a=w/h,ty=st.s.ty,nx=a<.8?.56:.44,ny=a<.8?.775:.70,sx=nx*ty*a,sy=ny*ty+st.s.sy,v=[sx,sy,1],l=Math.hypot(sx,sy,1),p=CAM0.pitch;
    // 由畫面位置反推月亮方向（鏡頭朝 -y、仰角 p）
    var dx=-v[0]/l,dy=(-Math.cos(p)*v[2]+Math.sin(p)*v[1])/l,dz=(Math.sin(p)*v[2]+Math.cos(p)*v[1])/l;st.moonDir=[dx,dy,dz];
    if(ui.moon){ui.moon.style.left=(nx*.5+.5)*100+'%';ui.moon.style.top=(.5-ny*.5)*100+'%';var px=.058*l/ty*h;ui.moon.style.width=ui.moon.style.height=Math.max(56,px*1.1)+'px';}
  }
  // ── 首頁門口 ──
  function mount(){
    hero=document.querySelector('#hook-screen .at-hero');if(!hero||hero.classList.contains('mh-hero'))return;
    var narrow=innerWidth<=820;gateSrc=narrow?'gate-m.webp':'gate-w.webp';
    hero.classList.add('mh-hero');hero.classList.remove('jc-home-hero');gate=document.createElement('div');gate.className='mh-gate';
    gate.innerHTML='<span class="mh-smoon" aria-hidden="true"></span><img class="mh-still" alt="月夜裡的命館大門：青瓦、宮燈、獅首門環與兩側石獸" fetchpriority="high" decoding="async" src="'+DIR+gateSrc+'?v='+V+'">';
    hero.insertBefore(gate,hero.firstChild);
    var m=document.createElement('button');m.type='button';m.className='mh-moon';m.setAttribute('aria-label','今晚的月亮');m.addEventListener('click',moonTap);hero.appendChild(m);ui.moon=m;
    var tip=document.createElement('p');tip.className='mh-phase';tip.hidden=true;tip.setAttribute('role','status');hero.appendChild(tip);ui.tip=tip;
    var act=hero.querySelector('.at-hero-actions'),go=document.createElement('button');go.type='button';go.className='mh-enter';go.innerHTML='<span class="mh-ring" aria-hidden="true"></span><span>推門，進命館</span>';go.addEventListener('click',enter);if(act)act.insertBefore(go,act.firstChild);ui.go=go;
    var hot=document.createElement('button');hot.type='button';hot.className='mh-door';hot.tabIndex=-1;hot.setAttribute('aria-hidden','true');hot.addEventListener('click',enter);gate.appendChild(hot);
    cards();setTimeout(cards,1500);
    var net=navigator.connection||{};if(net.saveData){hero.classList.add('mh-static');}
    else if('requestIdleCallback' in window)requestIdleCallback(boot,{timeout:1800});else setTimeout(boot,500);
  }
  // 十五張工具卡片：線條圖示換成該席器物的光追照片（圖片載入失敗就保留原圖示）
  function cards(){
    document.querySelectorAll('#hook-screen .at-tool[data-tool]').forEach(function(t){var a=t.querySelector('.at-art'),k=t.dataset.tool;if(!a||BAY.indexOf(k)<1||a.querySelector('.mh-photo'))return;var i=new Image();i.className='mh-photo';i.alt='';i.loading='lazy';i.decoding='async';i.width=i.height=420;i.onload=function(){a.classList.add('mh-real');};i.onerror=function(){i.remove();};a.appendChild(i);i.src=DIR+'card-'+k+'.webp?v='+V;});
  }
  function boot(){
    if(st||mode!=='off')return;
    try{st=new Stage();}catch(e){hero.classList.add('mh-static');if(window.console)console.warn('[JYHall]',e&&e.message);st=null;return;}
    st.canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();fail();});
    var narrow=gateSrc==='gate-m.webp';st.s.gc=narrow?[.2757,.7243]:[0,1];
    Promise.all([load(gateSrc),load('gate-open.webp'),load('moon.webp')]).then(function(r){
      if(!st)return;st.put('A',r[0],true);st.put('B',r[1]);st.put('N',r[2],true);gate.appendChild(st.canvas);t0=performance.now();last=0;mode='gate';fit();st.draw(0);hero.classList.add('mh-live');
      if('IntersectionObserver' in window){new IntersectionObserver(function(es){visible=es[es.length-1].isIntersecting;if(mode==='gate'){if(visible)kick();else halt();}},{threshold:.04}).observe(hero);}
      kick();setTimeout(preload,RM.matches?200:900);
      if('ResizeObserver' in window)new ResizeObserver(function(){if(mode==='gate')fit();}).observe(gate);
    }).catch(function(){fail();});
  }
  function fail(){halt();mode='off';if(st){st.lost=true;st.canvas.remove();st=null;}if(hero){hero.classList.remove('mh-live');hero.classList.add('mh-static');}if(layer){layer.remove();layer=null;document.documentElement.classList.remove('mh-lock');}}
  var pre=null;
  function preload(){if(pre)return pre;pre=load('dim.webp').then(function(i){if(!st)return;st.put('D',i);tween(400,function(u){if(st)st.s.haveD=u;});return tile(3).then(function(){return tile(0);});}).catch(function(){pre=null;throw new Error('dim');});pre.catch(function(){});return pre;}
  function tile(k){if(tiles[k]||!st)return Promise.resolve();tiles[k]=1;return load('lit-'+k+'.webp').then(function(i){if(!st)return;st.put('L'+k,i);tween(500,function(u){if(st)st.s.have[k]=u;});},function(){tiles[k]=0;});}
  function moonTap(){
    var m=st?st.moon:moon(new Date());if(typeof window._moonTap==='function'&&window._moonTap())return;
    if(ui.tip){ui.tip.textContent='今晚是'+m.name+'，月齡 '+m.age.toFixed(1)+' 天，亮面 '+Math.round(m.lit*100)+'%';ui.tip.hidden=false;ui.tip.classList.remove('on');void ui.tip.offsetWidth;ui.tip.classList.add('on');}
    snd('bowl',.35);buzz(12);if(st&&!RM.matches)tween(1500,function(u){if(st)st.s.met=u<1?Math.max(.001,u):0;});
  }
  // ── 大廳 ──
  function build(){
    if(layer)return;layer=document.createElement('div');layer.id='mh-hall';layer.className='mh-hall';layer.setAttribute('role','region');layer.setAttribute('aria-label','月下命館大廳，十五席命理');
    layer.innerHTML='<div class="mh-view" tabindex="0" aria-label="左右拖動，在大廳裡轉身"></div><div class="mh-top"><button type="button" class="mh-out">← 走出命館</button><button type="button" class="mh-list">清單</button></div>'+
      '<nav class="mh-cats" aria-label="四個區域"></nav><button type="button" class="mh-arrow mh-prev" aria-label="往左一席">‹</button><button type="button" class="mh-arrow mh-next" aria-label="往右一席">›</button>'+
      '<section class="mh-card" aria-live="polite"><span class="mh-tale"></span><h2></h2><p class="mh-ask"></p><p class="mh-need"></p><button type="button" class="mh-sit">坐下來</button><button type="button" class="mh-help">不知道選哪一席？說給我聽</button></section><p class="mh-hint" aria-hidden="true">左右拖動，轉身看看</p>'+
      '<div class="mh-sheet" hidden><div class="mh-sheet-in" role="dialog" aria-modal="true" aria-label="十五席清單"><button type="button" class="mh-sheet-x" aria-label="關閉">×</button><h2>十五席</h2><div class="mh-sheet-g"></div><p class="mh-credit"></p></div></div>';
    document.body.appendChild(layer);var $=function(s){return layer.querySelector(s);};
    ui.view=$('.mh-view');ui.card=$('.mh-card');ui.tale=$('.mh-tale');ui.h=$('.mh-card h2');ui.ask=$('.mh-ask');ui.need=$('.mh-need');ui.sit=$('.mh-sit');ui.hint=$('.mh-hint');ui.cats=$('.mh-cats');ui.sheet=$('.mh-sheet');
    CATS.forEach(function(c){var b=document.createElement('button');b.type='button';b.textContent=c[0];b.addEventListener('click',function(){goBay(c[2]);});ui.cats.appendChild(b);});
    $('.mh-out').addEventListener('click',function(){leave();});$('.mh-prev').addEventListener('click',function(){step(-1);});$('.mh-next').addEventListener('click',function(){step(1);});
    ui.sit.addEventListener('click',sit);$('.mh-help').addEventListener('click',function(){if(window.JYAsk){watch();window.JYAsk.open();}});
    var g=$('.mh-sheet-g');CATS.slice().sort(function(a,b){return [8,7,12,1].indexOf(a[2])-[8,7,12,1].indexOf(b[2]);}).forEach(function(c){var h=document.createElement('h3');h.textContent=c[0];g.appendChild(h);c[1].forEach(function(k){var i=info(BAY[k]),b=document.createElement('button');b.type='button';b.innerHTML='<strong></strong><span></span>';b.firstChild.textContent=i.name;b.lastChild.textContent=i.ask;b.addEventListener('click',function(){sheet(false);goBay(k);});g.appendChild(b);});});
    $('.mh-credit').innerHTML='大廳器物為真品 3D 掃描。<a href="assets/hall/THIRD-PARTY.md" target="_blank" rel="noopener">館藏來源與授權</a>';
    $('.mh-list').addEventListener('click',function(){sheet(true);});$('.mh-sheet-x').addEventListener('click',function(){sheet(false);});ui.sheet.addEventListener('click',function(e){if(e.target===ui.sheet)sheet(false);});
    drag(ui.view);layer.addEventListener('keydown',function(e){if(e.key==='Escape'){if(!ui.sheet.hidden)sheet(false);else leave();}else if(ui.sheet.hidden&&e.key==='ArrowLeft'){step(-1);e.preventDefault();}else if(ui.sheet.hidden&&e.key==='ArrowRight'){step(1);e.preventDefault();}});
    if('ResizeObserver' in window)new ResizeObserver(function(){if(layer&&mode!=='gate')fit();}).observe(layer);
  }
  function sheet(on){ui.sheet.hidden=!on;(on?ui.sheet.querySelector('.mh-sheet-x'):layer.querySelector('.mh-list')).focus({preventScroll:true});}
  function enter(){
    if(mode!=='gate'||!st)  { if(!st||mode==='off'){var x=document.getElementById('at-explore');if(x)x.scrollIntoView({behavior:RM.matches?'auto':'smooth'});} return; }
    if(ui.go.dataset.busy)return;ui.go.dataset.busy='1';hero.classList.add('mh-knock');buzz([18,480,24]);/* 獅首門環叩兩下，等人應門 */snd('knock',.95,.24,{duration:1.05});
    var min=new Promise(function(r){setTimeout(r,RM.matches?60:1250);});
    Promise.all([preload(),min]).then(function(){delete ui.go.dataset.busy;hero.classList.remove('mh-knock');walk();},function(){delete ui.go.dataset.busy;hero.classList.remove('mh-knock');var x=document.getElementById('at-explore');if(x)x.scrollIntoView({behavior:'smooth'});});
  }
  function toLayer(){
    var r=gate.getBoundingClientRect(),s=st.s,k=s.ty/(r.height/2);build();document.documentElement.classList.add('mh-lock');layer.hidden=false;layer.insertBefore(st.canvas,layer.firstChild);mode='walk';fit();
    var W=st.w,H=st.h;s.tx=W/2*k;s.ty=H/2*k;s.sx=(W/2-(r.left+r.width/2))*k;s.sy=s.sy-(H/2-(r.top+r.height/2))*k;
    try{history.pushState({jyHall:1},'','');}catch(_){}
  }
  function walk(){
    toLayer();var s=st.s,c={tx:s.tx,ty:s.ty,sx:s.sx,sy:s.sy};view.yaw=PI;view.pitch=0;view.vy=0;view.zoom=0;bay=8;s.foc=PI;s.lit=0;
    /* 門閂、門樞、腳步，進到廳裡遠遠一聲鐘 */snd('gate',.9,0,{offset:.78});if(!RM.matches)snd('steps',.42,1.15);snd('bell',.26,RM.matches?.5:3.7);
    if(RM.matches){s.y=0;s.z=EYE;s.pitch=0;s.door=1;arrive();return;}
    tween(1900,function(u){s.door=1-Math.pow(1-u,2.6);});
    tween(4300,function(u){
      var a=ease(clamp(u/.42,0,1)),m=clamp((u-.16)/.84,0,1),w=m<.5?4*m*m*m:1-Math.pow(-2*m+2,3)/2,L=goal(0);
      s.y=mix(CAM0.y,0,w);s.z=mix(CAM0.z,EYE,ease(clamp(w*1.25,0,1)))+Math.sin(w*PI*7)*.018*(1-w);s.pitch=mix(CAM0.pitch,0,ease(clamp(w*1.5,0,1)));
      s.tx=mix(mix(c.tx,L.gx,a),L.tx,ease(w));s.ty=mix(mix(c.ty,L.gy,a),L.ty,ease(w));s.sx=mix(c.sx,0,a);s.sy=mix(mix(c.sy,0,a),L.sy,ease(w));s.lit=ease(clamp((w-.55)/.45,0,1));
    },arrive);
  }
  function arrive(){
    var s=st.s;s.y=0;s.out=0;mode='hall';view.yaw=s.yaw=PI;layer.classList.add('on');select(bay,true);tile(1);setTimeout(function(){tile(2);},700);
    if(!store('mh-seen')){ui.hint.classList.add('on');setTimeout(function(){ui.hint&&ui.hint.classList.remove('on');},5200);store('mh-seen','1');}
    ui.view.focus({preventScroll:true});kick();
  }
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(_){return null;}}
  // 目標鏡頭：z=0 環視、1 停在一席、2 靠近看
  function goal(z){
    var w=st.w,h=st.h,por=w/h<.8,H=[[36,34],[27,21.5]][0],a=lens(mix(37,28.5,clamp(z,0,1))-clamp(z-1,0,1)*9.5,mix(54,40,clamp(z,0,1))-clamp(z-1,0,1)*15,w,h),g=gateLens(w,h);
    return {tx:a[0],ty:a[1],sy:-a[1]*mix(por?.20:.10,por?.15:.10,clamp(z,0,1)),gx:g[0],gy:g[1]};
  }
  function steer(dt,t){
    var s=st.s,k=1-Math.pow(.002,dt),target=bay*PI/8;
    if(!view.drag){
      if(Math.abs(view.vy)>.02){view.yaw+=view.vy*dt;view.vy*=Math.pow(.02,dt);if(Math.abs(view.vy)<.55){var n=Math.round(((view.yaw+view.vy*.22)%(2*PI)+2*PI)%(2*PI)/(PI/8))%16;view.vy=0;if(n!==bay)select(n);}}
      else{view.vy=0;view.yaw+=wrap(target-view.yaw)*(1-Math.pow(.012,dt));}
      view.pitch*=Math.pow(.10,dt);
    }
    var still=!view.drag&&Math.abs(view.vy)<.02&&Math.abs(wrap(target-view.yaw))<.05;view.zoom+=((still&&bay!==0?(view.near?2:1):0)-view.zoom)*(1-Math.pow(still?.09:.004,dt));
    var L=goal(view.zoom),yaw=view.yaw;s.yaw=yaw;s.pitch=view.pitch+mix(0,-.030,clamp(view.zoom,0,1));s.tx+=(L.tx-s.tx)*k;s.ty+=(L.ty-s.ty)*k;s.sx+=(0-s.sx)*k;s.sy+=(L.sy-s.sy)*k;
    var br=RM.matches?0:1,fw=clamp(view.zoom,0,1)*.35;s.x=Math.sin(yaw)*fw+br*Math.sin(t*.31)*.018;s.y=Math.cos(yaw)*fw+br*Math.cos(t*.27)*.012;s.z=EYE+br*Math.sin(t*.52)*.010;
    s.foc+=wrap(yaw-s.foc)*(1-Math.pow(.01,dt));s.lit+=(1-s.lit)*(1-Math.pow(.05,dt));s.glow+=(((still&&bay)?1:0)-s.glow)*(1-Math.pow(.06,dt));
    // 靠近時換成這一席的高解析算圖
    if(still&&bay&&view.zoom>.25&&want!==bay){want=bay;shot(bay);}
    if(want!==bay&&s.haveC>0){s.haveC=Math.max(0,s.haveC-dt*4);}
    else if(want===bay&&held===bay&&s.haveC<1)s.haveC=Math.min(1,s.haveC+dt*2.4);
  }
  function shot(k){
    load('bay-'+k+'.webp').then(function(i){if(!st||want!==k||mode!=='hall')return;function put(){if(!st||want!==k)return;if(st.s.haveC>0){setTimeout(put,60);return;}st.s.bayC=wrap(k*PI/8);st.put('C',i,true);held=k;}put();},function(){});
  }
  function select(k,first){
    bay=((k%16)+16)%16;view.near=false;var tool=BAY[bay];layer.dataset.bay=String(bay);if(want!==bay)st.s.bayC=st.s.haveC>0?st.s.bayC:wrap(bay*PI/8);
    ui.cats.querySelectorAll('button').forEach(function(b,i){b.setAttribute('aria-pressed',String(CATS[i][1].indexOf(bay)>=0));});
    ui.card.classList.remove('in');void ui.card.offsetWidth;
    if(!tool){ui.tale.textContent='來時的門還開著，月光照進來了。';ui.h.textContent='歸月';ui.ask.textContent='今晚先到這裡，也很好。';ui.need.textContent='';ui.sit.textContent='走出命館';}
    else{var i=info(tool);ui.tale.textContent=TALE[tool]||'';ui.h.textContent=i.name;ui.ask.textContent=i.ask;ui.need.textContent=i.need;ui.sit.textContent='坐下來';}
    ui.card.classList.add('in');if(!first){buzz(9);voice(tool,.7,.18);}
    // 把這一席所在的高解析拼圖優先載入
    tile(Math.min(3,Math.floor(((wrap(bay*PI/8)/(2*PI)+.5)*4)%4)));kick();
  }
  function goBay(k){view.vy=0;if(k===bay){view.near=!view.near;return;}select(k);}
  function step(n){goBay(((bay+n)%16+16)%16);}
  function drag(el){
    el.addEventListener('pointerdown',function(e){if(mode!=='hall'||e.pointerType==='mouse'&&e.button)return;view.drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),m:0};view.vy=0;try{el.setPointerCapture(e.pointerId);}catch(_){}layer.classList.add('turning');});
    el.addEventListener('pointermove',function(e){var d=view.drag;if(!d||d.id!==e.pointerId)return;var n=performance.now(),dx=e.clientX-d.x,dy=e.clientY-d.y,k=2*st.s.tx/st.w;d.m=Math.max(d.m,Math.hypot(e.clientX-d.x0,e.clientY-d.y0));if(d.m<6)return;view.yaw-=dx*k*1.12;view.pitch=clamp(view.pitch+dy*k*.8,-.16,.30);var v=-dx*k*1.12/Math.max(.004,(n-d.t)/1000);view.vy=mix(view.vy,v,.45);d.x=e.clientX;d.y=e.clientY;d.t=n;});
    function up(e){var d=view.drag;if(!d||d.id!==e.pointerId)return;view.drag=null;layer.classList.remove('turning');
      if(d.m<8&&e.type==='pointerup'){var a=Math.atan((e.clientX/st.w*2-1)*st.s.tx),n=Math.round((((view.yaw+a)%(2*PI)+2*PI)%(2*PI))/(PI/8))%16;view.vy=0;goBay(n);return;}
      if(performance.now()-d.t>90)view.vy=0;view.vy=clamp(view.vy,-5,5);
      if(Math.abs(view.vy)<.55){var y=view.yaw+view.vy*.3,b=Math.round((((y)%(2*PI)+2*PI)%(2*PI))/(PI/8))%16;var from=bay*PI/8,moved=wrap(view.yaw-from);if(b===bay&&Math.abs(moved)>.07)b=((bay+(moved>0?1:-1))%16+16)%16;view.vy=0;if(b!==bay)select(b);}
    }
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    el.addEventListener('wheel',function(e){if(mode!=='hall')return;e.preventDefault();var n=performance.now();if(n-idle<260)return;var d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)<8)return;idle=n;step(d>0?1:-1);},{passive:false});
  }
  function tilt(e){if(!st||mode!=='hall'||e.gamma==null||RM.matches)return;var s=st.s;s.gx+=(clamp(e.gamma/45,-1,1)*.022-s.gx)*.08;s.gy+=(clamp(((e.beta||45)-45)/45,-1,1)*.018-s.gy)*.08;}
  // 坐下來：靠向圓窗，月光漫開，進入這一席
  function sit(){
    if(mode!=='hall')return;var tool=BAY[bay];if(!tool){leave();return;}
    mode='sit';layer.classList.remove('on');layer.classList.add('sitting');buzz([14,40,30]);voice(tool,1);store('mh-last',tool);
    var s=st.s,b={tx:s.tx,ty:s.ty,sy:s.sy,p:s.pitch,y:s.yaw,x:s.x,Y:s.y};s.vc=[.90,.93,1];
    tween(RM.matches?200:1050,function(u){var w=u*u*(3-2*u);s.tx=mix(b.tx,b.tx*.34,w);s.ty=mix(b.ty,b.ty*.34,w);s.sy=mix(b.sy,0,w);s.pitch=mix(b.p,.030,w);s.yaw=b.y+wrap(bay*PI/8-b.y)*w;s.x=mix(b.x,Math.sin(bay*PI/8)*1.6,w);s.y=mix(b.Y,Math.cos(bay*PI/8)*1.6,w);s.veil=Math.pow(clamp((u-.35)/.65,0,1),1.6);},function(){
      fromHall=true;layer.classList.add('fade');mode='away';halt();document.documentElement.classList.remove('mh-lock');
      try{window._atelierChoose(tool);}catch(e){if(window.console)console.error(e);}
      setTimeout(function(){if(layer)layer.hidden=true;watch();},620);
    });
  }
  // 從某一席離開後，回到大廳剛才的位置
  var watcher=0;
  function home(){var h=document.getElementById('hook-screen');if(!h||!h.getClientRects().length||document.querySelector('dialog[open]'))return false;return ![].some.call(document.body.children,function(e){if(e===layer||/SCRIPT|STYLE|LINK/.test(e.tagName))return false;var c=getComputedStyle(e);if(c.position!=='fixed'||c.display==='none'||c.visibility==='hidden'||c.pointerEvents==='none')return false;var r=e.getBoundingClientRect();return r.width>innerWidth*.9&&r.height>innerHeight*.8;});}
  function watch(){
    clearInterval(watcher);var left=false;watcher=setInterval(function(){
      if(mode!=='away'&&mode!=='hall'){clearInterval(watcher);return;}
      var at=home();
      if(mode==='hall'){/* 從「說給我聽」走進某一席：大廳讓位 */if(!document.querySelector('dialog[open]')){var room=document.getElementById('hook-screen');var other=[].some.call(document.body.children,function(e){if(e===layer||/SCRIPT|STYLE|LINK|DIALOG/.test(e.tagName))return false;var c=getComputedStyle(e);if(c.position!=='fixed'||c.display==='none')return false;var r=e.getBoundingClientRect();return r.width>innerWidth*.9&&r.height>innerHeight*.8&&(parseInt(c.zIndex,10)||0)>=1000;});if(other||(room&&!room.getClientRects().length)){fromHall=true;mode='away';halt();layer.classList.remove('on');layer.hidden=true;document.documentElement.classList.remove('mh-lock');left=true;}}return;}
      if(!at){left=true;return;}
      if(left&&fromHall){clearInterval(watcher);fromHall=false;back();}
    },350);
  }
  function back(){
    if(!st||!layer)return;var s=st.s;layer.hidden=false;layer.classList.remove('fade','sitting');document.documentElement.classList.add('mh-lock');mode='hall';view.vy=0;view.zoom=0;view.near=false;view.yaw=bay*PI/8;fit();var L=goal(0);s.tx=L.tx;s.ty=L.ty;s.sx=0;s.sy=L.sy;s.vc=[.02,.03,.07];last=0;
    tween(700,function(u){s.veil=1-u;});layer.classList.add('on');select(bay,true);kick();ui.view.focus({preventScroll:true});
    try{if(!(history.state&&history.state.jyHall))history.pushState({jyHall:1},'','');}catch(_){}
  }
  function leave(pop){
    if(!st||!layer||mode==='gate'||mode==='leave')return;mode='leave';layer.classList.remove('on');var s=st.s;s.vc=[.02,.03,.07];snd('steps',.34,0,{duration:1.3});snd('gate',.6,.9,{offset:.78,duration:2.2});buzz(16);
    tween(RM.matches?120:420,function(u){s.veil=u;},function(){
      gate.appendChild(st.canvas);layer.hidden=true;document.documentElement.classList.remove('mh-lock');mode='gate';view.zoom=0;s.x=0;s.y=CAM0.y;s.z=CAM0.z;s.yaw=PI;s.pitch=CAM0.pitch;s.gx=s.gy=0;s.out=1;s.lit=0;s.haveC=0;want=-1;window.scrollTo({top:0,behavior:'instant'});fit();
      tween(1500,function(u){s.door=1-ease(u);});tween(520,function(u){s.veil=1-u;});if(ui.go)ui.go.focus({preventScroll:true});
      if(!pop){try{if(history.state&&history.state.jyHall)history.back();}catch(_){}}
    });
  }
  window.addEventListener('popstate',function(){if(layer&&!layer.hidden&&(mode==='hall'))leave(true);});
  window.addEventListener('deviceorientation',tilt,{passive:true});
  document.addEventListener('visibilitychange',function(){if(document.hidden)halt();else if(mode==='hall'||mode==='gate'&&visible||anims.length){last=0;kick();}});
  window.JYHall={mount:mount,enter:enter,moon:moon,bays:BAY.slice(),goto:function(tool){var k=BAY.indexOf(tool);if(k>0&&mode==='hall')goBay(k);},state:function(){return {mode:mode,bay:bay,tool:BAY[bay],tiles:tiles.slice(),have:st?st.s.have.slice():[],haveC:st?st.s.haveC:0,zoom:view.zoom,quality:st?st.quality:0};},setQuality:function(q){if(st){st.quality=clamp(+q||1,.4,1);seen=999;fit();}}};
  // 首頁內容由 ui.js 在 DOMContentLoaded 時產生，這裡等它出現再掛上
  var tries=0;(function wait(){if(document.querySelector('#hook-screen .at-hero.jc-home-hero')||(tries>30&&document.querySelector('#hook-screen .at-hero')))mount();else if(tries++<80)setTimeout(wait,tries<20?60:200);})();
})();
