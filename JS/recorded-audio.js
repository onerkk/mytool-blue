/*! Jingyue physical foley / 2.0.0. Recorded files only. assets/audio/CREDITS.md
 * 器物聲、環境音、廳堂殘響全部是實錄。環境音跟著使用者走進哪一間房換（JS/ambience.js 決定），器物聲由各房自己觸發。 */
(function(root){
 'use strict';
 var doc=root.document,script=doc.currentScript,VER='foley2';
 var base=new URL('../assets/audio/',script&&script.src?script.src:new URL('JS/recorded-audio.js',doc.baseURI).href).href;
 var files={coins:'coins-recorded.mp3',stems:'stems-recorded.mp3',bamboo:'bamboo-recorded.mp3',shuffle:'shuffle-recorded.mp3',card:'card-recorded.mp3',wood:'wood-recorded.mp3',paper:'paper-recorded.mp3',bowl:'bowl-recorded.mp3',
  knock:'knock.mp3',gate:'gate.mp3',steps:'steps.mp3',match:'match.mp3',lid:'lid.mp3',bell:'bell.mp3',ghanta:'ghanta.mp3',mokugyo:'mokugyo.mp3',jiao1:'jiao-1.mp3',jiao2:'jiao-2.mp3',jiao3:'jiao-3.mp3',shake:'shake.mp3',stick:'stick.mp3',brush:'brush.mp3',scroll:'scroll.mp3',wheel:'wheel.mp3',seal:'seal.mp3',tea:'tea.mp3',room:'room.mp3'};
 // 同一種器物的不同次實錄，輪流播放，不會每次一模一樣
 var takes={jiao:['jiao1','jiao2','jiao3']},turn={};
 // 環境音：[檔案, 循環秒數, 相對音量]。檔案頭尾各多 0.2 秒，從 0.1 秒處開始循環，不受 MP3 補白影響
 var beds={courtyard:['amb-courtyard.mp3',32,.9],temple:['amb-temple.mp3',39,1.05],bamboo:['amb-bamboo.mp3',32,1],night:['amb-night.mp3',32,1],garden:['amb-garden.mp3',31,.85],candle:['amb-candle.mp3',34.6,1.15],study:['amb-study.mp3',30.7714,1.1],ghat:['amb-ghat.mp3',30,.9]};
 Object.keys(beds).forEach(function(k){files['amb:'+k]=beds[k][0];});
 var bytes=new Map(),buffers=new Map(),fetching=new Map(),decoding=new Map(),sources=new Set(),epochs=new Map(),last=new Map(),played={},errors={},context=null,master=null,send=null,volume=.8,muted=false,loading=0;
 var ambOn=true,ambVolume=.6,bed=null,wanted='',ducked=1;
 try{muted=root.localStorage.getItem('jy-foley-muted')==='1';var v=root.localStorage.getItem('jy-foley-volume');if(v!==null&&Number.isFinite(+v))volume=Math.max(0,Math.min(1,+v));
  ambOn=root.localStorage.getItem('jy-ambience-off')!=='1';var a=root.localStorage.getItem('jy-ambience-volume');if(a!==null&&Number.isFinite(+a))ambVolume=Math.max(0,Math.min(1,+a));}catch(_){}
 function epoch(scope){return epochs.get(scope)||0;}
 function usable(){return !muted&&volume>0&&!doc.hidden;}
 function real(key){var t=takes[key];if(!t)return key;turn[key]=((turn[key]==null?Math.floor(Math.random()*t.length):turn[key])+1)%t.length;return t[turn[key]];}
 function all(keys){return [].concat.apply([],(keys||[]).map(function(k){return takes[k]||[k];}));}
 function publish(){
  var bad=Object.keys(errors).filter(function(k){return k.indexOf('amb:')&&k!=='room';}).length,state=muted?'muted':bad?'error':loading?'loading':context&&context.state==='running'?'ready':'waiting';
  doc.querySelectorAll('[data-foley-toggle]').forEach(function(b){b.setAttribute('aria-pressed',String(!muted));b.dataset.soundState=state;if(!b.hasAttribute('data-foley-icon'))b.textContent=muted?'♫ 聲音關':state==='error'?'♫ 重試音效':'♫ 聲音開';else b.setAttribute('aria-label',muted?'開啟聲音':'關閉聲音');b.title=muted?'開啟實錄音效與環境音':state==='error'?'檔案尚未載入，點一下重試':'關閉聲音';});
  doc.querySelectorAll('[data-foley-volume]').forEach(function(el){el.value=String(Math.round(volume*100));});
  doc.querySelectorAll('[data-ambience-volume]').forEach(function(el){el.value=String(Math.round((ambOn?ambVolume:0)*100));});
 }
 function fetchFile(key){
  if(!files[key])return Promise.reject(new Error('Unknown recorded sound: '+key));
  if(bytes.has(key))return Promise.resolve(bytes.get(key));if(fetching.has(key))return fetching.get(key);
  var p=(async function(){var ctl=new AbortController(),timer=setTimeout(function(){ctl.abort();},key.indexOf('amb:')?8000:20000);loading++;publish();
   try{var r=await fetch(base+files[key]+'?v='+VER,{signal:ctl.signal});if(!r.ok)throw new Error('HTTP '+r.status);var data=await r.arrayBuffer();if(data.byteLength<128)throw new Error('Empty recording');bytes.set(key,data);delete errors[key];return data;}
   catch(e){errors[key]=e.message;throw e;}finally{clearTimeout(timer);loading--;fetching.delete(key);publish();}
  })();fetching.set(key,p);return p;
 }
 function prepare(keys){return Promise.allSettled(all(keys||Object.keys(files).filter(function(k){return k.indexOf('amb:');})).map(fetchFile));}
 // Called synchronously from the gesture, before awaiting downloads. Motion and
 // sound preferences are independent. No silent oscillator unlock workaround.
 function resume(){
  if(!usable())return Promise.resolve(false);
  try{var AC=root.AudioContext||root.webkitAudioContext;if(!AC)throw new Error('Audio unavailable');
   if(!context||context.state==='closed'){context=new AC();master=context.createGain();master.gain.value=volume;master.connect(context.destination);context.onstatechange=publish;send=null;hall();}
   var p=context.state==='running'?Promise.resolve():context.resume(),timer;
   return Promise.race([p,new Promise(function(_,reject){timer=setTimeout(function(){reject(new Error('請再輕觸音效按鈕'));},2500);})]).then(function(){if(context.state!=='running')throw new Error('請再輕觸音效按鈕');delete errors.resume;publish();if(wanted&&!bed)lay(wanted,1.2);return true;}).catch(function(e){errors.resume=e.message;publish();return false;}).finally(function(){clearTimeout(timer);});
  }catch(e){errors.resume=e.message;publish();return Promise.resolve(false);}
 }
 // 廳堂殘響：真的廳堂錄下的脈衝，讓近距離錄的牌、錢、筊像在同一間屋子裡
 function hall(){
  var ctx=context;if(!ctx.createConvolver)return;
  decode('room').then(function(buf){if(ctx!==context||send)return;var c=ctx.createConvolver(),wet=ctx.createGain();c.buffer=buf;wet.gain.value=.22;send=ctx.createGain();send.gain.value=1;send.connect(c);c.connect(wet);wet.connect(master);}).catch(function(){});
 }
 function decode(key){
  if(buffers.has(key))return Promise.resolve(buffers.get(key));if(decoding.has(key))return decoding.get(key);
  var p=fetchFile(key).then(function(data){if(!context)throw new Error('Audio not unlocked');return context.decodeAudioData(data.slice(0));}).then(function(buffer){if(!buffer.duration)throw new Error('Empty audio');buffers.set(key,buffer);delete errors[key];return buffer;}).catch(function(e){bytes.delete(key);errors[key]=e.message;throw e;}).finally(function(){decoding.delete(key);publish();});decoding.set(key,p);return p;
 }
 async function unlock(keys){if(!usable())return false;delete errors.resume;var ok=await resume();if(!ok)return false;var rr=await Promise.allSettled(all(keys||[]).map(decode));return rr.every(function(r){return r.status==='fulfilled';});}
 function stop(scope){
  if(scope){epochs.set(scope,epoch(scope)+1);}else{new Set(Array.from(epochs.keys()).concat(Array.from(sources).map(function(s){return s.scope;}))).forEach(function(k){epochs.set(k,epoch(k)+1);});}
  sources.forEach(function(item){if(scope&&item.scope!==scope)return;try{item.source.stop();}catch(_){}item.source.disconnect();item.gain.disconnect();if(item.pan)item.pan.disconnect();sources.delete(item);});
 }
 async function play(name,options){
  options=options||{};var key=real(name);if(!usable()||!files[key])return false;
  var scope=options.scope||'site';if(!epochs.has(scope))epochs.set(scope,0);var token=epoch(scope),at=performance.now(),id=scope+':'+name,throttle=options.throttle==null?90:options.throttle;
  if(at-(last.get(id)||-Infinity)<throttle)return false;last.set(id,at);
  var deadline=at+(options.delay||0)*1000;
  try{
   var pair=await Promise.all([resume(),decode(key)]),buf=pair[1];if(!pair[0])return false;
   if(token!==epoch(scope)||!usable()||context.state!=='running')return false;
   // Discard stale interactions rather than making a departed room audible.
   if(performance.now()-deadline>1600)return false;
   var source=context.createBufferSource(),gain=context.createGain(),pan=null,start=context.currentTime+Math.max(0,(deadline-performance.now())/1000),offset=Math.max(0,Math.min(options.offset||0,buf.duration-.01));
   var duration=Math.min(options.duration||buf.duration,buf.duration-offset);source.buffer=buf;source.playbackRate.value=1;
   var level=Math.max(0,Math.min(1,options.volume==null?.7:options.volume));gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(level,start+.006);gain.gain.setValueAtTime(level,start+Math.max(.008,duration-.035));gain.gain.linearRampToValueAtTime(0,start+duration);
   source.connect(gain);var out=gain;if(context.createStereoPanner&&options.pan){pan=context.createStereoPanner();pan.pan.value=Math.max(-.6,Math.min(.6,options.pan));gain.connect(pan);out=pan;}
   out.connect(master);if(send&&options.dry!==true)out.connect(send);
   var item={source:source,gain:gain,pan:pan,scope:scope,key:key};sources.add(item);source.onended=function(){sources.delete(item);source.disconnect();gain.disconnect();if(pan)pan.disconnect();};
   source.start(start,offset,duration);played[key]=(played[key]||0)+1;if(name!==key)played[name]=(played[name]||0)+1;delete errors[key];publish();return true;
  }catch(e){last.delete(id);errors[key]=e.message;publish();return false;}
 }
 // ── 環境音 ──
 function bedLevel(k){return ambOn?ambVolume*2.2*(beds[k]?beds[k][2]:1)*ducked:0;}
 function lift(sec){
  if(!bed)return;var b=bed;bed=null;var t=context.currentTime;try{b.gain.gain.cancelScheduledValues(t);b.gain.gain.setValueAtTime(b.gain.gain.value,t);b.gain.gain.linearRampToValueAtTime(0,t+sec);b.source.stop(t+sec+.05);}catch(_){}
  b.source.onended=function(){b.source.disconnect();b.gain.disconnect();};
 }
 function lay(name,fade){
  if(!context||context.state!=='running'||!usable()||!ambOn||!ambVolume)return Promise.resolve(false);if(bed&&bed.name===name)return Promise.resolve(true);
  return decode('amb:'+name).then(function(buf){
   if(wanted!==name||!usable()||!ambOn||context.state!=='running')return false;if(bed&&bed.name===name)return true;
   var s=context.createBufferSource(),g=context.createGain(),t=context.currentTime,f=fade||2.4;s.buffer=buf;s.loop=true;s.loopStart=.1;s.loopEnd=Math.min(buf.duration-.02,.1+beds[name][1]);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(bedLevel(name),t+f);s.connect(g);g.connect(master);lift(f*.8);s.start(t,.1+Math.random()*(beds[name][1]-1));bed={name:name,source:s,gain:g};played['amb:'+name]=(played['amb:'+name]||0)+1;publish();return true;
  }).catch(function(){return false;});
 }
 // name 為空表示離開；還沒有手勢解鎖時先記著，第一次觸碰後才播放
 function ambient(name,options){options=options||{};name=beds[name]?name:'';if(name===wanted&&(bed||!name))return Promise.resolve(!!bed);wanted=name;if(!name){if(context)lift(options.fade||1.6);return Promise.resolve(false);}return lay(name,options.fade);}
 function duck(v){ducked=Math.max(0,Math.min(1,v==null?1:v));if(bed)bed.gain.gain.setTargetAtTime(bedLevel(bed.name),context.currentTime,.6);}
 function setAmbience(on,level){ambOn=!!on;if(level!=null)ambVolume=Math.max(0,Math.min(1,+level||0));if(!ambVolume)ambOn=false;try{root.localStorage.setItem('jy-ambience-off',ambOn?'0':'1');root.localStorage.setItem('jy-ambience-volume',String(ambVolume));}catch(_){}
  if(!ambOn){if(context)lift(.5);}else if(bed)bed.gain.gain.setTargetAtTime(bedLevel(bed.name),context.currentTime,.05);else if(wanted)resume().then(function(){lay(wanted,.6);});publish();}
 function setEnabled(enabled){muted=!enabled;try{root.localStorage.setItem('jy-foley-muted',muted?'1':'0');}catch(_){}if(muted){stop();if(context)lift(.25);}else if(wanted)resume().then(function(ok){if(ok)lay(wanted,.8);});publish();}
 function setVolume(value){volume=Math.max(0,Math.min(1,Number(value)||0));if(master)master.gain.setTargetAtTime(volume,context.currentTime,.03);try{root.localStorage.setItem('jy-foley-volume',String(volume));}catch(_){}if(!volume){stop();if(context)lift(.2);}else if(wanted&&!bed)resume();publish();}
 function button(preview,scope){return '<button type="button" class="jy-foley-button" data-foley-toggle data-foley-preview="'+(files[preview]||takes[preview]?preview:'paper')+'" data-foley-scope="'+(scope||'site')+'" aria-pressed="'+!muted+'">♫ 聲音'+(muted?'關':'開')+'</button>';}
 function controls(preview,scope){return '<div class="jy-foley-controls">'+button(preview,scope)+'<details class="jy-foley-settings"><summary aria-label="音量與試聽">⋯</summary><div><label>器物聲 <input type="range" data-foley-volume min="0" max="100" value="'+Math.round(volume*100)+'"></label><label>環境音 <input type="range" data-ambience-volume min="0" max="100" value="'+Math.round((ambOn?ambVolume:0)*100)+'"></label><button type="button" data-foley-preview-only="'+preview+'" data-foley-scope="'+scope+'">試聽實錄音效</button><p data-foley-status role="status"></p></div></details></div>';}
 doc.addEventListener('click',function(e){var b=e.target.closest('[data-foley-toggle],[data-foley-preview-only]');if(!b)return;
  var retry=b.dataset.soundState==='error',preview=b.dataset.foleyPreviewOnly||b.dataset.foleyPreview||'paper';
  if(b.hasAttribute('data-foley-toggle')&&!muted&&!retry){setEnabled(false);return;}
  setEnabled(true);errors={};play(preview,{scope:b.dataset.foleyScope||'site',volume:.65}).then(function(ok){var status=b.closest('.jy-foley-controls')?.querySelector('[data-foley-status]');if(status)status.textContent=ok?'實錄音效已播放':'無法播放，請確認媒體音量後再試。';});
 },true);
 doc.addEventListener('input',function(e){if(e.target.hasAttribute('data-foley-volume'))setVolume(+e.target.value/100);else if(e.target.hasAttribute('data-ambience-volume'))setAmbience(+e.target.value>0,+e.target.value/100);});
 // 觸控裝置要等手指放開（pointerup／click）才算手勢，兩個時機都試著解鎖
 ['pointerdown','pointerup','click'].forEach(function(type){doc.addEventListener(type,function(e){if(context&&context.state==='running'&&(!wanted||bed))return;if((type==='pointerdown'&&!e.target.closest('button,[role=button]'))||!usable())return;if(!context&&!wanted&&!e.target.closest('button,[role=button]'))return;resume();},true);});
 doc.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.closest('button,[role=button]')&&usable())resume();},true);
 doc.addEventListener('visibilitychange',function(){if(doc.hidden){stop();if(context)lift(.1);}else if(wanted&&context&&usable())resume().then(function(){lay(wanted,1.5);});publish();});root.addEventListener('pagehide',function(){stop();if(context)lift(.05);});
 publish();
 root.JYFoley=Object.freeze({prepare:prepare,unlock:unlock,play:play,stop:stop,ambient:ambient,duck:duck,setAmbience:setAmbience,enabled:function(){return !muted;},setEnabled:setEnabled,setVolume:setVolume,button:button,controls:controls,sync:publish,status:function(){return {enabled:!muted,volume:volume,ambience:{on:ambOn,volume:ambVolume,wanted:wanted,playing:bed?bed.name:'',level:bed?bed.gain.gain.value:0},state:context?context.state:'waiting',loaded:Array.from(buffers.keys()),active:sources.size,played:{...played},errors:{...errors},durations:Object.fromEntries(Array.from(buffers).map(function(pair){return [pair[0],pair[1].duration];}))};}});
})(window);
