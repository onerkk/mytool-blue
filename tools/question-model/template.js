/* 題意模型：看懂「真正在問的那一句」是哪一類事、想知道什麼。
   來源與做法見 tools/question-model/README.md。只在使用者的瀏覽器裡計算，問題不會送出。
   這個檔由 tools/question-model/train.py 產生，不要手改；要調整請改訓練題目再重跑。 */
(function(root){
  'use strict';
  var META=__META__;
  var GRAMS=__GRAMS__;
  var LEX=__LEX__;
  var B64=__WEIGHTS__;
  var NAMES={L:'love',P:'people',F:'family',C:'career',S:'study',B:'business',M:'money',H:'housing',A:'abroad',D:'health',J:'legal',X:'lost',Y:'missing',T:'pet',G:'self',R:'spirit',N:'name',Z:'thing'};
  var ASKS={o:'outcome',t:'timing',d:'decision',c:'choice',m:'mind',w:'why',h:'how',s:'overview',v:'vocation',l:'where',q:'statement'};
  var ASK=/[嗎呢？?]|什麼|怎[麼樣]|如何|為何|為什麼|為啥|哪|誰|幾(?!乎|年來|個月來|天來|次來)|多少|多久|何時|有沒有|還是|或是|或者|(.)不\1|可不可以|是否|能否|可否|運勢|該不該|運$|想知道|請問|想問/;
  var ready=null,cache={},order=[];
  function decode(b){
    var T=new Int16Array(128).fill(-1),AL='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',i,o=0,acc=0,bits=0;for(i=0;i<64;i++)T[AL.charCodeAt(i)]=i;
    var out=new Int8Array(Math.floor(b.replace(/=+$/,'').length*3/4));
    for(i=0;i<b.length;i++){var v=T[b.charCodeAt(i)];if(v<0)continue;acc=(acc<<6|v)&0xffffff;bits+=6;if(bits>=8){bits-=8;out[o++]=(acc>>bits&255)<<24>>24;}}
    return out;
  }
  function load(){
    if(ready)return ready;
    var W=decode(B64);
    var map=Object.create(null);GRAMS.split('\n').forEach(function(g,i){map[g]=i;});
    var lex=LEX.split('\n').map(function(l){var p=l.indexOf(':');return {k:l.slice(0,p),w:l.slice(p+1).split(' ')};});
    return ready={W:W,map:map,lex:lex,out:META.topics.length+META.asks.length};
  }
  function norm(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/[0-9]+/g,'0').replace(/[「」『』“”"'‘’()\[\]【】~～:：…\.。]+$/,'');}
  function clauses(s){return s.split(/[，,。；;！!\n]|(?<=[？?])/).filter(function(c){return c&&c.trim();});}
  function askClause(s){var cs=clauses(s),hit=cs.filter(function(c){return ASK.test(c);});return hit.length?hit[hit.length-1]:cs.length?cs[cs.length-1]:s;}
  function grams(s,set){s=Array.from('^'+s+'$');for(var n=1;n<=3;n++)for(var i=0;i+n<=s.length;i++){var g=s.slice(i,i+n).join('');if(g!=='^'&&g!=='$')set[g]=(set[g]||0)+1;}return set;}
  function softmax(z){var m=Math.max.apply(null,z),s=0,e=z.map(function(x){var v=Math.exp(x-m);s+=v;return v;});return e.map(function(x){return x/s;});}
  function rank(p,codes,names){return p.map(function(x,i){return {code:codes[i],name:names[codes[i]],p:x};}).sort(function(a,b){return b.p-a.p;});}
  function predict(question){
    var key=String(question||'');if(cache[key])return cache[key];
    var R=load(),s=norm(key);if(!s)return null;
    var a=norm(askClause(s)),val=Object.create(null),w=grams(s,Object.create(null)),k=grams(a,Object.create(null)),g,z2=0,z=new Array(R.out).fill(0),i,j;
    for(g in w)if(g in R.map)val[g]=.45*(1+Math.log(w[g]));for(g in k)if(g in R.map)val[g]=1+Math.log(k[g]);
    for(g in val)z2+=val[g]*val[g];z2=Math.sqrt(z2)||1;
    for(g in val){i=R.map[g]*R.out;for(j=0;j<R.out;j++)z[j]+=val[g]/z2*R.W[i+j];}
    var rest=s.indexOf(a)>=0?s.split(a).join('|'):s,hits={ask:[],rest:[]};
    R.lex.forEach(function(L,n){var ha=0,hr=0;L.w.forEach(function(x){if(a.indexOf(x)>=0)ha++;if(rest.indexOf(x)>=0)hr++;});if(ha)hits.ask.push(L.k);if(hr)hits.rest.push(L.k);
      var f=[Math.min(ha,1),Math.min(Math.max(ha-1,0),2)*.5,Math.min(hr,2)*.6];for(var t=0;t<3;t++)if(f[t]){i=(META.n+3*n+t)*R.out;for(j=0;j<R.out;j++)z[j]+=f[t]*.5*R.W[i+j];}});
    for(j=0;j<R.out;j++)z[j]=z[j]*META.scale[j]+META.bias[j];
    var T=META.topics.length,tp=rank(softmax(z.slice(0,T)),META.topics,NAMES),ap=rank(softmax(z.slice(T)),META.asks,ASKS);
    var r=Object.freeze({topic:tp[0].name,topicP:tp[0].p,topics:tp,ask:ap[0].name,askP:ap[0].p,asks:ap,askClause:a,lex:hits});
    cache[key]=r;order.push(key);if(order.length>60)delete cache[order.shift()];return r;
  }
  root.JYQuestionModel=Object.freeze({version:__VERSION__,predict:predict,p:function(q,name){var r=predict(q);if(!r)return 0;var h=r.topics.concat(r.asks).find(function(x){return x.name===name;});return h?h.p:0;}});
  if(typeof module!=='undefined'&&module.exports)module.exports=root.JYQuestionModel;
})(typeof window==='undefined'?globalThis:window);
