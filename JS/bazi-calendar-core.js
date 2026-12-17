/*! bazi-calendar-core.js — 八字曆法事實層 v1.2.0 (2026-09-12)
 * 依賴本地 JS/vendor/lunar.js（lunar-javascript 1.7.7）。
 * 僅處理：節氣四柱、換日政策、按分鐘折算起運與立春界線；不判旺衰、喜忌或吉凶。
 */
(function(root){
  'use strict';
  var TG=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  var DZ=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  function pad2(n){return String(n).padStart(2,'0');}
  function parts(s){return {year:s.getYear(),month:s.getMonth(),day:s.getDay(),hour:s.getHour(),minute:s.getMinute(),second:s.getSecond()};}
  function pseudoUtc(p){return Date.UTC(p.year,p.month-1,p.day,p.hour||0,p.minute||0,p.second||0);}
  function formatParts(p){return p.year+'-'+pad2(p.month)+'-'+pad2(p.day)+' '+pad2(p.hour||0)+':'+pad2(p.minute||0)+':'+pad2(p.second||0);}
  const numeral='[0-9零〇○一二兩三四五六七八九十廿卅]+';
  const yearMark='(?:[0-9零〇○一二三四五六七八九]{4}年|今年|明年|後年|去年)';
  const chineseDate='(?:'+yearMark+'\\s*)?(?:閏)?(?:'+numeral+'|正|臘|冬)月\\s*初?'+numeral+'(?:日|號)?';
  const numericDate='(?:\\d{4}[-/]\\d{1,2}[-/]\\d{1,2}|\\d{1,2}/\\d{1,2})';
  const fullDate='(?:'+chineseDate+'|'+numericDate+')';
  const endDay='初?'+numeral+'(?:[日號]|(?=\\s*(?:[，,。?？!！、)）]|之間|期間|$)))';
  const dateRangePattern='(?<![0-9零〇○一二兩三四五六七八九十廿卅/])('+fullDate+')\\s*(?:至|到|[-~～—–])\\s*('+fullDate+'|'+endDay+')(?![0-9])';

  function dateNumber(text){
    const digits=String(text).replace(/[零〇○一二兩三四五六七八九]/g,ch=>String('零一二三四五六七八九'.indexOf(ch==='兩'?'二':/[〇○]/.test(ch)?'零':ch)));
    if(/^\d+$/.test(digits))return Number(digits);
    const tens=digits.replace('廿','2十').replace('卅','3十').match(/^(\d)?十(\d)?$/);
    return tens?Number(tens[1]||1)*10+Number(tens[2]||0):NaN;
  }
  const chineseDateParts=new RegExp('^(?:('+yearMark+')\\s*)?(?:('+numeral+')月\\s*)?('+numeral+')(?:日|號)?$');
  function dateParts(text,castYear){
    const numeric=text.match(/^(?:(\d{4})[-/])?(\d{1,2})[-/](\d{1,2})$/);
    if(numeric)return {year:numeric[1]?Number(numeric[1]):null,month:Number(numeric[2]),day:Number(numeric[3])};
    const [,mark,month,day]=text.match(chineseDateParts);
    const relative={去年:-1,今年:0,明年:1,後年:2};
    const year=!mark?null:Object.hasOwn(relative,mark)?castYear+relative[mark]:dateNumber(mark.slice(0,-1));
    return {year,month:month?dateNumber(month):null,day:dateNumber(day)};
  }
  function civilLabel(year,month,day){
    const d=new Date(Date.UTC(year,month-1,day));
    if(d.getUTCFullYear()!==year||d.getUTCMonth()+1!==month||d.getUTCDate()!==day)throw Error('原題的國曆日期不存在，請核對年月日。');
    return year+'-'+pad2(month)+'-'+pad2(day);
  }
  // A month/day without a year is anchored to the local cast year. Only an
  // explicitly earlier end month can carry an undated endpoint across New Year.
  function questionDateRange(question,castYear){
    const q=String(question||'').normalize('NFKC'), matches=Array.from(q.matchAll(new RegExp(dateRangePattern,'g')));
    if(!matches.length)return null;
    if(matches.length>1)throw Error('原題有多段日期，請指定這次要查的一段國曆日期。');
    const match=matches[0], clause=q.slice(0,match.index).split(/[。！？；\n]/).pop();
    const calendars=clause.match(/農曆|陰曆|舊曆|國曆|陽曆|西曆|公曆|民國/g)||[];
    if(['農曆','陰曆','舊曆','民國'].includes(calendars.pop())||/[閏初]|[正臘冬]月/.test(match[0]))throw Error('請將原題的日期換成西元國曆年月日，才能核對這段應期。');
    const from=dateParts(match[1],castYear), to=dateParts(match[2],castYear);
    const endMonth=to.month??from.month, crossesYear=endMonth<from.month?1:0;
    const startYear=from.year??(to.year==null?castYear:to.year-crossesYear);
    const startDate=civilLabel(startYear,from.month,from.day), endDate=civilLabel(to.year??(startYear+crossesYear),endMonth,to.day);
    if(endDate<startDate)throw Error('原題的結束日期早於開始日期，請核對日期順序。');
    return {startDate,endDate};
  }
  // 六爻與六壬共用起卦地的日期標籤。時辰、交節和所選日界仍由各引擎分段。
  // 不把「下週三」掃成整週，也不以瀏覽器今天取代舊盤的起卦日。
  function relativeQuestionRange(question,castDate){
    const q=String(question||'').normalize('NFKC').replace(/\s+/g,'').replace(/周/g,'週');
    if(/農曆|陰曆|舊曆|民國|\d{4}[-/]\d|\d+\/\d+/.test(q))return null;
    const hits=Array.from(q.matchAll(/今天|今日|今晚|今早|明天|明日|明晚|明早|後天|後日|(?:這|本|下下?|這個|下個)(?:週|星期|禮拜)[一二三四五六日天末]?|(?:本|這個?|下下?個?)月(?:底|末)?|(?<![一二三四五六七八九十\d])月底|(?:今年|明年|後年|20\d\d年)(?:[一二兩三四五六七八九十\d]{1,2}月(?:底|末)?|年?底)|年底/g));
    if(hits.length!==1)return null;
    const [hit]=hits,start=Date.parse(castDate+'T00:00:00Z'),day=86400000;
    if(!Number.isFinite(start))return null;
    const d=new Date(start),y=d.getUTCFullYear(),month=d.getUTCMonth(),k=hit[0];
    let from=start,to=start;
    const named=k.match(/^(今年|明年|後年|20\d\d年)(?:([一二兩三四五六七八九十\d]{1,2})月)?/);
    if(named){
      const yr=({今年:y,明年:y+1,後年:y+2})[named[1]]||Number(named[1].slice(0,4));
      const m=named[2]?dateNumber(named[2]):12;
      if(!Number.isInteger(m)||m<1||m>12)return null;
      from=Date.UTC(yr,m-1,1);to=Date.UTC(yr,m,0);
    }else if(/月|年底/.test(k)){
      const m=k==='年底'?11:month+(k.startsWith('下下')?2:k.startsWith('下')?1:0);
      from=Date.UTC(y,m,1);to=Date.UTC(y,m+1,0);
    }else if(/週|星期|禮拜/.test(k)){
      const monday=start+day*((k.startsWith('下下')?14:k.startsWith('下')?7:0)-(d.getUTCDay()+6)%7);
      const n='一二三四五六日'.indexOf(k.slice(-1).replace('天','日'));
      from=monday+day*(n>=0?n:k.endsWith('末')?5:0);to=n>=0?from:monday+6*day;
    }else from=to=start+day*(k.startsWith('明')?1:k.startsWith('後')?2:0);
    let tail=q.slice(hit.index+k.length);
    if(k.endsWith('月')){
      const exact=tail.match(/^([一二兩三四五六七八九十廿卅\d]{1,3})(?:號|日)/);
      if(exact){
        const n=dateNumber(exact[1]);
        if(!Number.isInteger(n)||n<1||from+(n-1)*day>to)return null;
        from=to=from+(n-1)*day;tail=tail.slice(exact[0].length);
      }else if(/^[初一二兩三四五六七八九十廿卅\d]|^[上中下]旬/.test(tail))return null;
    }
    if(/^(?:之|以)?前|^為止/.test(tail)||/(?:截至|截止到?|到)$/.test(q.slice(0,hit.index)))from=start;
    if(to<start||from>to||new Date(to).getUTCFullYear()>2100)return null;
    const label=t=>new Date(t).toISOString().slice(0,10);
    return {startDate:label(Math.max(start,from)),endDate:label(to),term:k};
  }
  function splitGz(gz){return {gan:String(gz||'').charAt(0),zhi:String(gz||'').charAt(1)};}
  function hasEngine(){return typeof root.Solar!=='undefined'&&root.Solar&&typeof root.Solar.fromYmdHms==='function';}
  function validateInput(input){
    var values=[input.year,input.month,input.day,input.hour==null?0:input.hour,input.minute==null?0:input.minute,input.second==null?0:input.second];
    if(!values.every(Number.isInteger)||values[0]<1900||values[0]>2100||values[3]<0||values[3]>23||values[4]<0||values[4]>59||values[5]<0||values[5]>59)throw new Error('出生日期或時間無效。');
    var d=new Date(Date.UTC(values[0],values[1]-1,values[2]));
    if(d.getUTCFullYear()!==values[0]||d.getUTCMonth()+1!==values[1]||d.getUTCDate()!==values[2])throw new Error('出生日期不存在。');
    if(input.dayBoundaryMode!=null&&!['MIDNIGHT_00','ZI_HOUR_23'].includes(input.dayBoundaryMode))throw new Error('未支援的換日設定。');
    if(input.timezoneOffset!=null&&(!Number.isFinite(Number(input.timezoneOffset))||Math.abs(Number(input.timezoneOffset))>14))throw new Error('時區偏移無效。');
  }
  function getEightChar(y,m,d,h,mi,sec,mode){
    if(!hasEngine()) return null;
    var solar=root.Solar.fromYmdHms(y,m,d,h||0,mi||0,sec||0);
    var lunar=solar.getLunar();
    var ec=lunar.getEightChar();
    ec.setSect(mode==='ZI_HOUR_23'?1:2);
    return {solar:solar,lunar:lunar,eightChar:ec};
  }
  // 年、月柱在同一出生瞬間換節；日、時柱使用命盤指定的牆鐘（可為真太陽時）。
  function termContext(input,mode){
    var ms=input.birthInstant;
    if(ms==null) {
      if(input.trueSolarTimeApplied) throw new Error('真太陽時排盤缺少原始出生瞬間，無法核對節氣。');
      ms=Date.UTC(input.year,input.month-1,input.day,input.hour||0,input.minute||0,input.second||0)-(input.timezoneOffset==null?8:Number(input.timezoneOffset))*3600000;
    }
    ms=typeof ms==='number'?ms:Date.parse(ms);
    if(!Number.isFinite(ms)) throw new Error('出生瞬間無效。');
    var cn=new Date(ms+8*3600000);
    var ctx=getEightChar(cn.getUTCFullYear(),cn.getUTCMonth()+1,cn.getUTCDate(),cn.getUTCHours(),cn.getUTCMinutes(),cn.getUTCSeconds(),mode);
    if(ctx) ctx.birthInstant=ms;
    return ctx;
  }
  function calculateChart(input){
    input=input||{};
    validateInput(input);
    var mode=input.dayBoundaryMode==='MIDNIGHT_00'?'MIDNIGHT_00':'ZI_HOUR_23';
    var ctx=getEightChar(input.year,input.month,input.day,input.hour,input.minute,input.second,mode);
    if(!ctx) return null;
    var terms=termContext(input,mode);
    if(!terms)return null;
    var ec=ctx.eightChar,tc=terms.eightChar;
    var year=splitGz(tc.getYear()),month=splitGz(tc.getMonth()),day=splitGz(ec.getDay()),hour=splitGz(ec.getTime());
    // lunar-javascript 的 sect=2 仍沿用「晚子時時干按次日」口徑。
    // 本系統 MIDNIGHT_00 明確定義為日、時干都到 00:00 才換，故 23:00–23:59 重算時干。
    if(mode==='MIDNIGHT_00'&&(input.hour||0)>=23){
      var dgi=TG.indexOf(day.gan),hzi=0;
      hour={gan:TG[((dgi%5)*2+hzi)%10],zhi:'子'};
    }
    var prevJie=terms.lunar.getPrevJie(),nextJie=terms.lunar.getNextJie();
    return {
      pillars:{year:year,month:month,day:day,hour:hour},
      indices:{
        yearGan:TG.indexOf(year.gan),yearZhi:DZ.indexOf(year.zhi),
        monthGan:TG.indexOf(month.gan),monthZhi:DZ.indexOf(month.zhi),
        dayGan:TG.indexOf(day.gan),dayZhi:DZ.indexOf(day.zhi),
        hourGan:TG.indexOf(hour.gan),hourZhi:DZ.indexOf(hour.zhi)
      },
      previousJie:prevJie?{name:prevJie.getName(),date:prevJie.getSolar().toYmdHms()}:null,
      nextJie:nextJie?{name:nextJie.getName(),date:nextJie.getSolar().toYmdHms()}:null,
      engine:'lunar-javascript',engineVersion:'1.7.7',precision:'astronomical-estimate',timeResolution:'second',termTimezone:'UTC+08:00',birthInstant:terms.birthInstant,dayBoundaryMode:mode
    };
  }
  function calculateYun(input){
    input=input||{};
    validateInput(input);
    if(!['male','female'].includes(input.gender))throw new Error('起運性別資料無效。');
    var mode=input.dayBoundaryMode==='MIDNIGHT_00'?'MIDNIGHT_00':'ZI_HOUR_23';
    var ctx=termContext(input,mode);
    if(!ctx) return null;
    var gender=input.gender==='female'?0:1;
    var yun=ctx.eightChar.getYun(gender,2);
    // 分鐘折算法（sect 2）：三日一年、一天四月；不再宣稱起運準確到秒。
    var wall=root.Solar.fromYmdHms(input.year,input.month,input.day,input.hour||0,input.minute||0,input.second||0);
    var start=parts(wall.nextYear(yun.getStartYear()).nextMonth(yun.getStartMonth()).next(yun.getStartDay()).nextHour(yun.getStartHour()));
    var ref=yun.isForward()?ctx.lunar.getNextJie():ctx.lunar.getPrevJie();
    var cycles=[];
    yun.getDaYun(11).forEach(function(d){
      if(d.getIndex()===0)return;
      cycles.push({index:d.getIndex(),gz:d.getGanZhi(),startYear:d.getStartYear(),endYear:d.getEndYear(),startAge:d.getStartAge(),endAge:d.getEndAge()});
    });
    return {
      years:yun.getStartYear(),months:yun.getStartMonth(),days:yun.getStartDay(),hours:yun.getStartHour(),
      startTimestamp:pseudoUtc(start),startDate:formatParts(start),startParts:start,
      direction:yun.isForward()?'forward':'backward',isForward:yun.isForward(),
      referenceJie:ref?ref.getName():null,referenceJieDate:ref?ref.getSolar().toYmdHms():null,
      cycles:cycles,engine:'lunar-javascript',engineVersion:'1.7.7',precision:'minute',method:'THREE_DAYS_YEAR_MINUTE',termTimezone:'UTC+08:00',startTimeBasis:'chart-wall'
    };
  }
  function getLiChun(year){
    if(!hasEngine())return null;
    var lunar=root.Solar.fromYmdHms(year,2,1,12,0,0).getLunar();
    var table=lunar.getJieQiTable(),s=table['立春'];
    if(!s)return null;
    var p=parts(s);
    return {timestamp:pseudoUtc(p),instantTimestamp:pseudoUtc(p)-8*3600000,timeBasis:'UTC+08:00',date:formatParts(p),parts:p,engine:'lunar-javascript',precision:'astronomical-estimate',timeResolution:'second'};
  }
  root.BaziCalendarCore={
    version:'1.2.0',engine:'lunar-javascript',engineVersion:'1.7.7',
    hasEngine:hasEngine,calculateChart:calculateChart,calculateYun:calculateYun,getLiChun:getLiChun,
    formatParts:formatParts,questionDateRange:questionDateRange,relativeQuestionRange:relativeQuestionRange
  };
})(typeof window!=='undefined'?window:this);

/* 節氣／朔望計算快取（2026-11-11）：lunar-javascript 每建立一個農曆物件就重算整年節氣，
   八字排一張盤約 1.2 秒，其中近七成耗在這裡。以下只對「單一數值參數的純函式」加快取，結果逐位元相同。 */
(function(root){
  'use strict';
  function install(){
    var S=root.ShouXingUtil||(root.Lunar&&root.Lunar.ShouXingUtil);
    if(!S||S.__jyMemo)return !!(S&&S.__jyMemo);
    ['qiAccurate','qiAccurate2','calcQi','calcShuo','qiHigh','shuoHigh','saLonT','msaLonT'].forEach(function(k){
      var f=S[k];if(typeof f!=='function'||f.length!==1)return;
      var m=new Map();
      S[k]=function(x){
        if(arguments.length!==1||typeof x!=='number')return f.apply(S,arguments);
        var v=m.get(x);
        if(v===undefined){v=f.call(S,x);if(m.size>20000)m.clear();m.set(x,v);}
        return v;
      };
    });
    try{Object.defineProperty(S,'__jyMemo',{value:true});}catch(e){S.__jyMemo=true;}
    return true;
  }
  root.jyInstallLunarMemo=install;
  install();
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:this);
