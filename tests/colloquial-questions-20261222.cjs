'use strict';
/* 口語題目分類回歸（2026-12-22）。303 題都是一般人實際會打的說法，不是照規則寫的句子。
 * A 是開發題庫；B、C、D 依序在「標好答案之後才第一次執行」，首次成績記在 PROGRESS.md，現在一併作為回歸。
 * 每題：[原句, 可接受主題, 可接受方法, 可接受塔羅牌陣, 必須有的面向, 不可有的面向] */
const assert=require('node:assert/strict');
const F=require('../JS/tarot-foundation.js');
const {jyQuestionProfile:P}=require('../JS/shared/question-profile.js');
const sets=require('./fixtures/colloquial-questions-20261222.cjs');
const min={topic:.95,system:.97,spread:.97,facet:.97};
const got={topic:0,system:0,spread:0,facet:0},bad=[];let n=0;
for(const [name,rows] of Object.entries(sets))for(const [q,ds,ss,ts,req='',no=''] of rows){
  n++;const p=P(q),on=k=>p.facets[k]||p.asks[k],sys=F.recommendSystem(q).system,spread=F.routeQuestion(q,{type:'general',referenceDate:'2026-12-22T00:00:00Z'}).spreadId;
  const ok={topic:ds.split(' ').includes(p.domain),system:ss.split(' ').includes(sys),spread:ts.split(' ').includes(spread),
    facet:req.split(' ').filter(Boolean).every(on)&&!no.split(' ').filter(Boolean).some(on)};
  for(const k in ok)if(ok[k])got[k]++;else bad.push(name+' '+k+' '+({topic:p.domain,system:sys,spread,facet:'缺/誤'})[k]+' ← '+q);
}
console.log(n+' 題',Object.entries(got).map(([k,v])=>k+' '+v+'/'+n).join('，'));if(bad.length)console.log(bad.join('\n'));
for(const k in min)assert(got[k]/n>=min[k],k+' 低於門檻');
