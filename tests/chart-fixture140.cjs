'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),acorn=require('acorn');
const {environment,examples}=require('./native-fixtures-20261003.cjs');
const e=environment(),c=e.ctx;
['tarot-foundation','golden-dawn-tarot','tarot_upgrade','prompt-brief','prompt-packet'].forEach(e.load);
vm.runInContext(fs.readFileSync(require.resolve('../JS/lenormand.js'),'utf8').replace('window.JYLenormand={','window.testDraw=(id,sp,start)=>_lnNativeData(CARDS.slice(start,start+sp.count),id,sp);window.JYLenormand={'),c);
const f=examples(c),P=c.JYPromptPacket,W=c.JYReadingWorkflow;
const {fixture,load}=require('./ritual-lifecycle-20260911.cjs'),ritual=fixture(),r=ritual.ctx;
['reading-quality','reading-workflow','native-depth-contract','native-card-analysis','engine-computation-audit','native-rule-sources','native-chart-analysis','picker-core','tarot-foundation','golden-dawn-tarot','tarot-semantic-engine','tarot','tarot-reading','tarot_upgrade','prompt-brief','prompt-packet','prompt-export'].forEach(n=>load(ritual,n));
const src=fs.readFileSync(require.resolve('../JS/ai-analysis.js'),'utf8'),fn=acorn.parse(src,{ecmaVersion:'latest'}).body.find(n=>n.id?.name==='_buildOOTKPayload');vm.runInContext(src.slice(fn.start,fn.end),r);
function chart(m,q,i){
 const values=[[6,7,8,9,7,8],[7,7,7,8,8,8],[7,8,9,7,8,6]][i];
 switch(m){
 case 'liuyao':return c.JYLiuyaoCore.calculate({values,calendar:{day:'甲子',monthBranch:'辰'},question:q});
 case 'liuren':return c.JYLiurenCore.calculate({date:'2026-10-0'+(i+1),time:'22:06',question:q});
 case 'yijing':return c.JYYijingCore.calculate({values,question:q});
 case 'meihua':return c.calcMH(i+1,i+3,i+5,{timestamp:f.instant});
 case 'astro':return c.JYWestern.compute({...f.input,chartPurpose:'natal'});
 case 'name':return c.JYNameEngine.compare({surname:'陳',candidates:['弘林','沐洪'],question:q});
 case 'tarot':{
  const plan=c.JYTarotFoundation.routeQuestion(q).methodPlan;
  return {sourceProfile:'rws_reversals',methodPlan:plan,cards:plan.slots.map((s,j)=>({...f.cards[i*11+j],position:s.label,isUp:j%2===0}))};
 }
 case 'lenormand':{
  const L=c.JYLenormand,id=L.recommend(q).id,sp=L.instantiate(id,q);
  return c.testDraw(id,sp,i*7);
 }
 case 'ootk':{
  let seed=i+1;r._secInt=max=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*max);};
  r.S.form={type:'general',question:q};r._jyTarotQuestionText=()=>q;r._ootkResults=r.ootkRunFull(35,q,{confirmedBeforeDeal:true,countDirection:'right'});return r._buildOOTKPayload();
 }
 case 'oracle':{const o=c.JYOracleRegister.get(i+1);return {n:i+1,g:o.ganzhi,p:o.canonicalPoem,sourceUrl:o.poemSource,sourceNote:'本次逐首覆核版本'};}
 default:return f.charts[m];
 }
}
module.exports={assert,c,chart,P,W};
