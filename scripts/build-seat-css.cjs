'use strict';
/* tools/seat/seat.css → CSS/seat.css
 * 站上累積了二十多份樣式，許多用 id 加 !important。把席上的樣式放進 cascade layer：
 * 規範裡「分層的 !important」優先於「未分層的 !important」，不必比選擇器權重。原稿不用寫 !important，由這支補上。 */
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const raw=fs.readFileSync(path.join(root,'tools/seat/seat.css'),'utf8'),defs={};
// 原稿裡用 @def 名稱 選擇器清單; 定義一組選擇器，之後寫 $名稱
const src=raw.replace(/\/\*[\s\S]*?\*\//g,'').replace(/@def\s+(\w+)\s+([^;]+);/g,(_,k,v)=>{defs[k]=':where('+v.trim().replace(/\s+/g,' ')+')';return '';}).replace(/\$(\w+)/g,(m,k)=>{if(!defs[k])throw Error('沒有定義 '+m);return defs[k];});
let out='',i=0,stack=[],buf='';
const flush=()=>{const t=buf.trim();buf='';if(!t)return;const at=stack[stack.length-1]||'';
  if(/^@(?:-\w+-)?keyframes/.test(stack.find(s=>/keyframes/.test(s))||'')||at.startsWith('@font-face')||/^--/.test(t)){out+=t+';';return;}
  out+=(/!important$/.test(t)?t:t+'!important')+';';};
while(i<src.length){const c=src[i];
  if(c==='"'||c==="'"){const j=src.indexOf(c,i+1);buf+=src.slice(i,j+1);i=j+1;continue;}
  if(c==='('){let d=1,j=i+1;while(d&&j<src.length){if(src[j]==='(')d++;else if(src[j]===')')d--;j++;}buf+=src.slice(i,j);i=j;continue;}
  if(c==='{'){const sel=buf.trim().replace(/\s+/g,' ');buf='';stack.push(sel);out+=sel+'{';i++;continue;}
  if(c==='}'){flush();stack.pop();out+='}\n';i++;continue;}
  if(c===';'){if(!stack.length){out+=buf.trim()+';\n';buf='';}else flush();i++;continue;}
  buf+=c;i++;}
if(stack.length)throw Error('seat.css 大括號不成對：'+stack.join(' > '));
const head='/* 坐在席上：由 tools/seat/seat.css 產生（node scripts/build-seat-css.cjs），請改原稿。 */\n';
fs.writeFileSync(path.join(root,'CSS/seat.css'),head+'@layer seat{\n'+out+'}\n');
console.log('CSS/seat.css',(out.length/1024).toFixed(1)+' KB');
