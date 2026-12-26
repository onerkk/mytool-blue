/* Shared by the reading table and the single-message export. Always work from
 * the committed chart. A stop or missing input is also a useful thing to show. */
(function (root) {
  'use strict';
  const list = value => Array.isArray(value) ? value : [];
  const join = values => values.filter(value => typeof value === 'string' && value.trim()).join('；');
  const distinct = values => [...new Set(values.filter(Boolean))];
  const stations = {
    tarot: ['攤開你的牌陣', '翻看牌位', 'card'],
    ootk: ['循著代表牌開鑰', '查看操作', 'card'],
    lenormand: ['沿著牌列讀一句話', '查看牌路', 'card'],
    oracle: ['展讀你求得的籤', '展開籤句', 'slip'],
    bazi: ['讀你的四柱', '查看落點', 'pillar'],
    ziwei: ['循宮位看這件事', '入宮看星', 'sky'],
    astro: ['在星盤上定位問題', '查看星位', 'sky'],
    vedic: ['從本命看進分盤', '查看落點', 'sky'],
    liuyao: ['在六爻裡找用神', '查看爻位', 'gua'],
    yijing: ['展開這一卦的主辭', '展讀卦辭', 'gua'],
    meihua: ['循著體用看變化', '查看卦象', 'gua'],
    liuren: ['沿三傳看事情推進', '查看課傳', 'plate'],
    name: ['攤開名字逐字比', '查看姓名', 'ink'],
    compat: ['把兩個人的盤對著看', '查看作用', 'pair'],
    personality: ['看你的五軸怎麼算', '查看一軸', 'axis']
  };
  const make = (label, detail, reading, visual = {}) => ({ label, detail, reading, visual });
  const gap = (label, detail, reading) => make(label, detail, reading, { kind: 'limit' });
  const hex = (lines, position) => ({ lines: list(lines).map(Boolean), position });
  function fromItem(item, reading, visual) {
    if (!item?.summary) return null;
    return make(item.label, item.summary, reading, visual);
  }

  function cards(c, a) {
    const d = a.methodData, raw = c.tarotData || c, slots = list(raw.methodPlan?.slots);
    const all = list(d.records);
    const role = r => String(slots[r.index - 1]?.authority || slots[r.index - 1]?.role || '');
    const desired = [all.find(r => /state|core/.test(role(r))), all.find(r => /obstacle|interaction_force|cause/.test(role(r))),
      all.find(r => /outcome/.test(role(r))), all.find(r => /advice/.test(role(r)))];
    // A sequence or paired reading has no free-standing invented outcome slot.
    return distinct([...desired, ...all]).map(r => {
      const position = typeof r.position === 'string' ? r.position : '第' + r.index + '位';
      const direction = r.direction || '方向未記錄';
      const reading = /希望|恐懼|期待/.test(position) ? '這個位置讓你對照期待與擔心。判斷走向時，要另外看這副牌真正的結果位置。' :
        /outcome/.test(role(r)) || /結果|收束|最終/.test(position) ? '走到這個牌位，再看前面哪些條件會把事情帶到這裡。' :
        /advice/.test(role(r)) || /建議|行動/.test(position) ? '想一件你自己能採取的行動，再回頭看它能處理哪個阻力。' :
        '先看這張在牌陣裡負責哪一件事，再跟相連的牌一起讀。';
      return make('第' + r.index + '位・' + position, r.name + '（' + direction + '）' + (r.meaning ? '。' + r.meaning : '。這次沒有登記可用的牌義。'), reading,
        { face: r.id, reversed: direction === '逆位', mark: r.name, edition: d.sourceProfile });
    });
  }

  function opening(c, a) {
    const d = a.methodData;
    return list(d.layerEvidence).map(layer => {
      const title = '第' + layer.index + '輪・' + layer.stage, op = list(d.operations).find(o => o.operation === layer.operation)?.data;
      if (!layer.valid || layer.readingStatus !== 'eligible' || !layer.counts.countingSteps || !layer.counts.activeCards || !d.significator)
        return gap(title, !layer.valid ? '操作停止或未成立。' : layer.readingStatus === 'context-mainline-pending' ? '本輪的主線仍待驗證。' : '代表牌或計數路徑缺少可核對的紀錄。', '這裡只能說明操作進度，不能據此替你的問題下結論。');
      const path = list(op.ringCountingPath).length ? op.ringCountingPath : list(op.countingPath);
      const names = path.slice(0, 3).map(p => list(op.activeCards).find(r => r.id === p.cardId)?.name).filter(Boolean);
      const territory = layer.domain?.label || layer.domain?.meaning || layer.domain?.value;
      const detail = join([typeof territory === 'string' ? territory : '', names.length ? '計數起段：' + names.join(' → ') : '', '記錄了' + path.length + '步']);
      return make(title, detail, '這一輪只承接自己的操作。回到實際計數與配對，看它為上一輪增加了什麼。', { mark: d.significator.name || '代表牌' });
    });
  }

  function lenormand(c, a, question) {
    const d = a.methodData, rows = list(d.records);
    const data = c.lenormandData || c, spread = data.spreadType || data.spread;
    const paths = list(d.paths);
    const route = paths.slice();
    if (spread === 'nine' || d.tableau) {
      // Rank only paths actually dealt. Keep the central cross together,
      // then look for a line through the requested outcome, even in a mixed question.
      const f=root.JYReadingWorkflow?.questionProfile?.(question)?.facets||{};
      const wanted=[Number(data.customFocus?.id),
        f.payment&&34, f.shipping&&3, (f.message||f.papers||f.permission)&&27,
        (f.career||f.hire||/請假|上班|出勤/.test(question))&&35,
        /結婚|婚約|簽約|續約/.test(question)&&25, (f.romance||f.partnerDecision)&&24,
        /收入|金錢|財運/.test(question)&&34, /搬家|住所|定居/.test(question)&&4,
        f.clinical&&5, (f.message||f.shipping)&&1, f.payment&&15, f.career&&14, ...(root.JYNativeCards?.lenormandTopics?.(question)||[])
      ].filter(id=>id&&rows.some(r=>Number(r.id)===id));
      const rank = p => {
        const cross=spread==='nine'&&p.length===3&&p[1]===5&&(p[0]===4||p[0]===2);
        const hit=wanted.findIndex(id=>p.some(i=>Number(rows[i-1]?.id)===id));
        if(!d.tableau)return (cross?100:0)+(p.length===3&&hit>=0?30-hit:0);
        const hasOwner=p.some(i=>rows[i-1]?.id===data.personRep?.id);
        return (hasOwner?50:0)+(hit>=0?40-hit:0)+(p.length>2?3:0);
      };
      route.sort((a,b)=>rank(b)-rank(a));
    }
    // Keep the focus and its actual neighbours visible on long rows.
    // The entire row remains in the operation record and in the full prompt.
    if(d.tableau){
      const f=root.JYReadingWorkflow?.questionProfile?.(question)?.facets||{};
      const focus=[data.customFocus?.id,data.personRep?.id,f.payment&&34,f.shipping&&3,f.career&&35,
        (f.message||f.papers)&&27,(f.romance||f.partnerDecision)&&24,f.relocation&&4,f.clinical&&5,...(root.JYNativeCards?.lenormandTopics?.(question)||[])].filter(Boolean);
      route.forEach((p,i)=>{
        const id=focus.find(id=>p.some(k=>rows[k-1]?.id===id));
        if(id&&p.length>3){
          const pivot=p.findIndex(k=>rows[k-1]?.id===id),start=Math.min(p.length-3,Math.max(0,pivot-1));
          route[i]=p.slice(start,start+3);
        }
      });
    }
    const selected=distinct(route).slice(0,6);
    if(spread==='choice'&&d.commonContext===4)selected.push([4]);
    return selected.map(p => {
      const set = p.map(i => rows[i - 1]);
      const words = set.map(r => {
        const meaning = r.meaning?.scope || r.meaning?.keywords || r.meaning;
        const gloss = Array.isArray(meaning) ? meaning.join('、') : meaning;
        return typeof gloss === 'string' && gloss ? r.name + '：' + gloss : '';
      });
      const gloss=join([p.length===1&&spread==='choice'?'兩路共用背景，不連接兩路':'',
        set.some(r=>r.presetSig)?'抽牌前指定中心，不把置中視為徵兆':'',...words]);
      const point=make('第' + p.join('、') + '位', set.map(r => r.name).join(' → '),
        gloss || '沿這一條線把前後牌連成一句。保留這組牌的順序，另一分支要分開看。',
        { faces: set.slice(0, 3).map(r => r.id), mark: set[0].name });
      if(gloss)point.gloss=gloss;
      return point;
    });
  }

  function oracle(c, a, q) {
    const d = a.methodData, rows = list(d.lines);
    const topics=root.JYNativeCards?.oracleTopics?.(q,d.categories,d.number)||[];
    const attribution=d.supplementSource&&d.supplementSource!==d.source?'別本旁證・':'本廟本・';
    const clues = rows.map(r => make('第' + d.number + '籤・第' + r.index + '句', r.text,
      list(r.conditionWords).length ? '這句的轉折在「' + r.conditionWords.map(w => w.word).join('、') + '」。想想現實中對應的條件有沒有到。' : '把這一句放回前後句，看看它在描寫處境，還是在說下一步。', { mark: r.text }));
    if (d.reading?.summary) clues.splice(1, 0, make('本籤解意', d.reading.summary, d.reading.premises, { mark: d.ganzhi }));
    clues.splice(1,0,...topics.map(t=>make(attribution+t.name+'附記', t.detail,
      t.present?'回到整首籤的前後句，分清眼前的條件和所問結果。':'此處只依原詩判讀。',{mark:t.name})));
    return clues;
  }

  function gua(c, a, kind) {
    if (kind === 'yijing') return list(a.reading?.selections).map(r => make(r.role + '・' + r.hexagram + '卦' + r.label, r.text, a.reading.rule,
      hex((r.side === 'changed' ? c.changed : c.original)?.lines, r.position)));
    if (kind === 'meihua') return list(a.items).map((r, i) => fromItem(r, i === 0 ? '體卦先固定下來，你才看得出外在條件是在幫忙，還是要你多花力氣。' : i === 3 ? '回到原來的體卦，看變化之後，前面的作用有沒有改變。' : '互卦說的是中間過程，這一步要連回本卦和變卦。', hex(i === 3 ? a.changedLines : i === 0 ? a.originalLines : [...list(a.nuclear?.lower?.li), ...list(a.nuclear?.upper?.li)], i === 0 || i === 3 ? c.dong : null)));
    if (kind === 'liuren') return list(a.items).filter(i => /^transmission-/.test(i.id)).map((i, n) => {
      const t = i.evidence[0];
      return make(i.label, join([i.summary, t.empty ? '本傳旬空' : '', t.assessment?.monthlyBroken ? '月破' : '']),
        ['先看發端有沒有著力處，這會影響後面的承接。', '把這一步和初傳連起來看，事情要經過什麼轉折。', '這一步讀的是三傳收束。具體時日還要另有應期條件。'][n], { mark: t.branch, sector: t.branch && '子丑寅卯辰巳午未申酉戌亥'.indexOf(t.branch) });
    });
    const targets = list(a.targets), primary = targets.filter(t => t.priority === 'primary');
    const sameRole=primary.some((t,i)=>primary.some((x,j)=>j!==i&&x.role===t.role));
    const rows = (primary.length ? primary : targets).flatMap(t => {
      if (!list(t.candidates).length) return [gap(t.role, '本次沒有找到可確認的' + t.relative + '。', '缺少落點時，只能先核對取用條件。')];
      return t.candidates.map(r => {
        const state = r.assessment || {}, line = list(c.lines).find(l => l.position === r.position);
        const label = t.role + (sameRole?'（'+t.relative+'）':'') + '・第' + r.position + '爻';
        const fact = (r.hidden ? '伏藏' : '明現') + t.relative + r.branch + (r.element || '');
        // A hidden spirit and its covering line have different kinship and strength.
        const detail = r.hidden ? join([fact, line ? '飛神為' + line.relative + line.branch : '', r.hiddenRelation || '']) :
          join([fact, state.monthInfluence, state.dayInfluence, state.voidStatus]);
        return make(label, detail, t.candidates.length > 1 ? '同一用神有多個位置，先分清它指的是哪個人或哪件事。' : r.hidden ? '先分清伏神和飛神，再看月日能否讓伏藏的作用顯出來。' : '月建、日辰和動變要一起看。遇到相反作用時，分清誰生誰、誰受制。',
          hex(c.original?.lines, r.position));
      });
    });
    return rows.concat(list(a.items).filter(i => /世|應/.test(i.label)).map(i => fromItem(i, '世應分別定位當事人和所問的一方，再核對它們與用神的關係。', hex(c.original?.lines, i.evidence[0].natal?.position))));
  }

  function natal(c, a, kind, primaryItems, question) {
    const items = list(a.items), find = id => items.find(p => p.id === id);
    if (a.coverage.provisional || c.input?.unknownTime || c.sensitivity?.unknownTime) {
      const limits = { bazi: '時柱、整體旺衰與精確起運要等時辰確認。', ziwei: '缺出生時辰，十二宮和星曜落宮不能確定。', vedic: '上升、宮位、分盤宮位與精確運期不能確定。', astro: '四角與宮位不能確定，月亮位置需看當天範圍。' };
      const available = kind === 'bazi' ? items.filter(i => /^pillar-(year|month|day)$/.test(i.id)).map(i => fromItem(i, '這是三柱中可核對的部分。', { mark: i.evidence[0]?.gan + i.evidence[0]?.zhi })) : [];
      if (kind === 'astro' || kind === 'vedic') {
        const signs = ['牡羊','金牛','雙子','巨蟹','獅子','處女','天秤','天蠍','射手','摩羯','水瓶','雙魚'];
        for (const [key, name] of [['Sun','太陽'],['Moon','月亮']]) {
          let indices;
          if (kind === 'astro') indices = c.sensitivity?.planets?.find(p => p.key === key)?.signs;
          else if (c.sensitivity?.sampled && c.planets?.[key]) {
            const change = c.sensitivity.changes?.find(p => p.key === key + '/D1');
            indices = change?.alternatives || [c.planets[key].sign];
          }
          const found = distinct(list(indices).map(i => signs[i]));
          if (found.length) available.push(make(name + '・當日取樣', found.length === 1 ?
            '當天所取時點，' + name + '都在' + found[0] + '座。' :
            '當天取樣跨過' + found.join('、') + '座，要有時辰才能辨別。',
            '你仍可以用這一天的範圍來對照，無法就此指定它在哪一宮。', { mark:name }));
        }
      }
      return [gap('出生時辰待確認', limits[kind], '如果你能取得出生紀錄，再回來檢查這部分；目前只用已能定位的資料。'), ...available];
    }
    if (kind === 'astro' && c.input?.chartPurpose && c.input.chartPurpose !== 'natal') {
      const mode = c.input.chartPurpose;
      if (mode === 'horary') {
        const h = c.horary || a.horary;
        if (!h) return [gap('問事盤', '本次沒有可用的問事宮主資料。', '要有問事當下的資料，才能連接問事者和事情。')];
        return [make('問事盤・取用', join([h.selectedHouse ? '所問第' + h.selectedHouse + '宮' : '', h.querent?.lord ? '本方宮主' + (root.JYWestern?.zh?.(h.querent?.lord) || h.querent?.lord) : '', h.quesited?.lord ? '對方宮主' + (root.JYWestern?.zh?.(h.quesited?.lord) || h.quesited?.lord) : '']) || '本次依問事時刻起盤。', '入相、接納與阻斷條件要一起讀。', { mark: '問事' })];
      }
      if (a.relocated || c.relocated) {
        const r = c.relocated || a.relocated;
        return [make('遷居參照地', join([r.location || '', r.houses?.angles?.ASC != null ? '遷居上升 ' + Math.round(r.houses.angles.ASC * 100) / 100 + '°' : '']) || '已另排參照地盤。', '比較兩地的四角與落宮，把實際的居住條件留給你核對。', { mark: '遷居' })];
      }
    }
    const base = { bazi: ['pillar-month','pillar-day'], ziwei: ['palace-命宮','palace-福德'], vedic: ['house-1'], astro: ['house-1'] }[kind];
    const rows = distinct([...primaryItems, ...base.map(find)]);
    const cues = rows.map(i => {
      const ev = i.evidence[0] || {}, house = Number(i.id.split('-')[1]);
      const reading = { bazi: '把明透與藏支分開讀，再看月令是否支持它。才能談它在你所問的事上容易發揮在哪裡。', ziwei: '先看本宮，再看對宮與三方。借星、會照和本宮坐守各有不同的分量。', astro: '看這個宮的宮主落到哪裡，再核對它與其他星的作用，才知道哪兩件生活上的事連在一起。', vedic: '從這個宮追到宮主落點，再用對題的分盤與運期核對，不能把本命傾向直接當作事件日期。' }[kind];
      return fromItem(i, reading, { mark: ev.gan && ev.zhi ? ev.gan + ev.zhi : i.label.split(' · ')[0], sector: house >= 1 && house <= 12 ? house - 1 : null });
    });
    if (kind === 'vedic') {
      const focus = a.depthContract?.requestCoverage?.caseBasis?.focus;
      const explicit = [...String(question || '').matchAll(/\bD(\d{1,3})\b/gi)].map(m => Number(m[1]));
      const relevant = distinct([...explicit, ...list(focus?.divisions).filter(n => n !== 1 && n !== 9)]);
      const lord = [...primaryItems].find(i => i.evidence[0]?.house?.lord)?.evidence[0]?.house?.lord;
      for (const n of relevant.slice(0, 2)) {
        const v = c.vargas?.[n], pl = lord && v?.planets?.[lord];
        if (!v?.lagna?.signName) continue;
        cues.splice(1, 0, make('D' + n + '・' + (v.purpose || '分盤'), join(['分盤上升' + v.lagna.signName, pl?.signName ? (root.JYVedic?.zh(lord) || lord) + '在' + pl.signName + (pl.house ? '第' + pl.house + '宮' : '') : '']), '同一顆星在專項分盤的落點，是拿來核對本命傾向在這件事上怎麼發揮。', { mark: 'D' + n, sector: v.lagna.sign }));
      }
    }
    return cues;
  }

  function pairs(c, a) {
    if (a.system === 'ziwei') {
      if (!c.personA || !c.personB) return [gap('雙方定盤條件', '甲方' + (c.personA ? '有盤' : '未定盤') + '，乙方' + (c.personB ? '有盤' : '未定盤') + '。', '只能解讀資料齊全的一方，跨盤作用需要雙方都能定盤。')];
      const rows = list(c.projectionGroups), focus = list(c.focusPalaces);
      const relevant = rows.filter(r => focus.includes(r.targetPalace));
      return distinct([...relevant, ...rows]).slice(0, 4).map(r => make(r.sourcePerson + ' → ' + r.targetPerson, r.star + r.hua + '入' + r.targetPalace + '（' + r.targetBranch + '）', '先辨清誰引動、誰承接。同一生年與宮干投射合併時只算一個作用。', { mark: r.targetPalace }));
    }
    const out = [];
    if (c.dayMasters?.aToB?.label && c.dayMasters?.bToA?.label) out.push(make('雙方日主', '甲方對乙方：' + c.dayMasters.aToB.label + '；乙方對甲方：' + c.dayMasters.bToA.label, '這是兩個方向的關係，可以對照誰先帶動、誰承接。對方的實際意願仍要由對方表達。', { mark: [c.personA?.dayMaster, c.personB?.dayMaster].filter(Boolean).join('／') }));
    const rs = list(c.branchRelations);
    const relevant = [...rs.filter(r => r.aPillar === 'day' && r.bPillar === 'day'),
      ...rs.filter(r => r.aPillar === 'day' || r.bPillar === 'day')];
    return out.concat(distinct([...relevant, ...rs]).slice(0, 3).map(r => make(r.type, r.description, '要看它落在雙方哪一柱。若日支同時有其他作用，也要一併考慮。', { mark: r.aBranch + '／' + r.bBranch })));
  }

  function names(c, question) {
    const people = list(c.names).length ? c.names : [c];
    const soundFirst = /唸|念|讀|聲調|稱呼|叫起來|報名|諧音|順口/.test(question);
    const writingFirst = /書寫|手寫|好寫|難寫|簽名|寫字|筆劃多|筆畫多|繁簡/.test(question);
    const meaningFirst = /寓意|字義|含義|意思|意涵/.test(question);
    return people.map(p => {
      const grid = list(p.fiveGrids?.grids).find(g => g.role === '人格');
      const strokes = list(p.characters).map(x => x.char + (x.stroke ?? x.strokes ?? x.effectiveStrokes ?? '待核')).join('、');
      const chars = list(p.phonetic?.characters), sameState=chars.every(x=>!!x.confirmed===!!chars[0].confirmed);
      const sound = chars.map(x => x.char + ' ' + (x.reading || list(x.candidates).join('／') || '待核') + (sameState?'':x.confirmed ? '（本人確認）' : '（待本人確認）'));
      const count = p.phonetic?.writingStrokes;
      const details = [
        sound.length ? '讀音：' + sound.join('、') + (sameState ? chars[0].confirmed?'（本人確認）':'（待本人確認）' : '') : '',
        soundFirst && list(p.phonetic?.toneSequence).length ? '依上列讀法的聲調：' + p.phonetic.toneSequence.map(v => v === 5 ? '輕聲' : v).join('、') : '',
        writingFirst ? '現代字表合計' + (Number.isFinite(count) ? count + '畫' : '待核') : '',
        meaningFirst ? list(p.characters).slice(Array.from(p.surname || '').length).map(x => x.char + '（' + (x.meaning || '字義待核') + '）').join('、') : '',
        strokes && '各字筆畫（數理）：' + strokes,
        grid?.num != null ? '人格 ' + grid.num + '（' + grid.level + '，' + grid.theme + '）' : '五格未定'
      ];
      const reading = soundFirst ? '遇到多音字，先看你平常怎麼唸。能念得順和別人第一次就念對，是兩件事。' :
        writingFirst ? '要看簽名好不好寫，用現代字形比較。數理採用的筆畫可能和你實際寫的不同。' :
        '先看這個名字能不能傳達你的用意，再用相同的筆畫算法比較。';
      return make(p.name + (p.name === c.baseline?.name ? '・原名' : ''), join(details), reading, { mark: p.name });
    });
  }

  // Each school permits a different kind of conclusion from the same question.
  const conclusionScope = {
    tarot:'按本次牌陣的實際角色與牌義版本起斷。結果、短期、阻力各管一層；希望或恐懼不能充作結果，也不能當成第三人的心理。',
    ootk:'由問到的有效操作的代表牌、計數、配對與尊貴定主線。領域只限定所論何事；未完成的輪次沒有結局可取。',
    lenormand:'把同一實際牌路照順序連成一句，交代哪張修飾哪張。人物、關係及結局須由題牌、位置或組合承擔。',
    bazi:'以實際日主、月令、透藏及所問十神定原局能承受什麼；歲運有具體引動才斷時機。有某十神不能直接許某事件。',
    ziwei:'以題宮的星曜及三方四正定本命，再辨限年有無引動。單方夫妻宮論本人的關係傾向，不能指定另一個人的心意。',
    compat:'先辨甲乙、各自原局及雙向實際作用。相生、相合只說兩盤何處相應；是否已交往及另一方的意願各須另有依據。',
    astro:'依本次本命、問事或遷居用途取用。按實際題宮、宮主與相位解題；本命傾向與問事是否成象分開。',
    vedic:'以D1題宮及宮主起斷，用已展開的相關分盤與大／副運核實。喜見某星只論該層，落實到特定人事要有相應引動。',
    liuren:'依課內用神及初中末傳讀發端、承接與收束。旺衰、空破與生剋要落到當傳；候選應期逐日配原來的觸發條件。',
    liuyao:'以本題用神與世應辨人事，再查月日、動變、飛伏及空破。清楚說誰生誰、哪一爻受制，是否成事須看用神如何承接。',
    meihua:'固定原體，依本卦體用、互卦經過、變卦與原體的生剋定最後走向。分清誰生誰剋、誰得誰耗。',
    yijing:'依本次變占已選的主辭、參辭與所屬象傳取用。先辨辭判的是進退得失、免咎，還是直接回應原題所求之事。',
    oracle:'以本廟本籤的原句和轉折定進退。有條件、待時與明言可成是不同的判斷；典故只有題名不補故事。',
    name:'依本次字音形義、具名筆畫版本與五格三才比較。數理或名字寓意只論其取象，不當作現實事件、他人喜好或時間。',
    personality:'把五軸中切題的一軸連回四柱及本模型實算訊號。只論行為傾向，無法據此斷第三人或未來事件。'
  };

  function asksForPractical(question, priority) {
    const q=[question, priority].filter(Boolean).join('。');
    if (/(?:不要|不必|不用|只要|只從|只想).{0,6}(?:建議|做法|命理|卦象|盤象|看盤)/.test(q)) return false;
    return /(?:怎[麼麽樣]|如何)[^。！？\n]{0,5}(?:做|辦|試|談|處理|回應|爭取|改善|準備|開口|著手|面對|答覆|選擇|選|溝通|挽回|調整|取捨)|怎辦|(?:如何|怎麼|從哪裡).{0,5}(?:開始|走出|跨出|走過|找回方向)|(?:可以|該|我能|要)(?:先)?做什麼|下一步|第一步|具體建議|具體做法|行動建議|實際建議|一件[^。！？\n]{0,22}(?:就能做|可以做|能先做|值得先做)/.test(q);
  }

  // A short, plain reading of the actual selection for the on-screen preview.
  // Never insert these prompts for reflection into the evidence sent as facts.
  function plainLead(visit, picked, question) {
    const first=picked[0];
    if(!first || first.visual?.kind==='limit')return '';
    const {label,detail,visual}=first, q=String(question||'');
    const clue=visual?.mark, points=visit.points;
    switch(visit.method){
      case 'meihua': {
        const terms={比和:'彼此的步調容易合得來',生:'要你先投入心力，消耗也在你這邊',受生:'外在條件比較能幫上你',克:'你有主導的空間，也得親自出力',受克:'外在條件比較容易牽制你'};
        const role=p=>p?.detail.match(/體對.：(受生|受克|比和|克|生)。/)?.[1];
        const start=role(first),end=role(picked.find(p=>/^變卦用/.test(p.label)));
        if(start&&end)return start===end?'從眼前到後來，這卦有個地方沒變。'+terms[start]+'。':'眼前，'+terms[start]+'。到後來，'+terms[end]+'。';
        break;
      }
      case 'liuren': {
        const stages=['起頭','中途的銜接','最後的落實'];
        const empty=points.findIndex(p=>/本傳旬空/.test(p.detail));
        if(empty>=0&&empty<3)return '我會特別留意'+stages[empty]+'。這一步在盤裡還懸著，要看接下來有沒有條件把它補上。';
        const weak=points.findIndex(p=>/月破/.test(p.detail));
        if(weak>=0&&weak<3)return '這件事要多看'+stages[weak]+'。這一步眼下受阻，時機如果改變，再看能不能接續。';
        break;
      }
      case 'liuyao': {
        const payment=/尾款|入帳|收款|到帳|領到|拿到錢|年終|獎金/.test(q)&&/妻財/.test(detail);
        if(/^伏藏/.test(detail))return payment?'這筆錢在卦裡藏著。現在欠的是能讓款項真正到手的條件，光有發放的消息，還不能算入帳。':'你問的關鍵在卦裡藏著。得先看擋在前面的那一層有沒有鬆動，才好說事情能否落實。';
        if(payment&&/日辰生爻/.test(detail))return '這筆錢在卦裡看得到，眼前也有助力。你問的是能不能拿到，還要看這股助力能否一直接到付款那一步。';
        if(/明現/.test(detail)&&/月破|旬空/.test(detail))return '卦裡看得到這件事的線索，但眼下還有一處落不了實。要等這個缺口補上，才好把機會看成結果。';
        break;
      }
      case 'bazi':
        if(/工作與責任/.test(label)&&/透出：[^；]*(正官|七殺)/.test(detail))return '盤裡跟職責有關的訊號很明顯。我會分開看你能扛多少事，以及這份責任能不能換來職位或待遇。';
        if(/財務與資源/.test(label)&&/藏支：[^；]*(正財|偏財)/.test(detail))return '盤裡有跟收入相關的線索。要看錢能不能到手，還得回到你問的那段時間，看機會怎麼出現。';
        if(/合作與人際/.test(label))return '你跟人共事時，哪些地方能彼此支援，哪些事情最後還是得自己扛，這兩點要分開看。';
        break;
      case 'ziwei':
        if(clue==='官祿')return /升遷|提拔|重用|重視|升職/.test(q)?'我會把有人找你做事，跟有人願意給你職位和決定權分開看。多交給你一份工作，還不能直接當成升遷的訊號。':'這裡先看你在工作上怎麼做事、肩負什麼責任。若你在意的是回報，還要另看收入這一面。';
        if(clue==='田宅')return '這裡先看你安頓下來後住得穩不穩。要是問搬去外地，還要分開看你在外面發展得順不順。';
        if(clue==='交友')return '這裡先看身邊的人能否跟你配合。分工說得來，和碰到困難時願不願意分擔，要分開看。';
        if(clue==='夫妻')return '這裡看你在親密關係中容易遇到的相處方式。單憑你的命盤，還不能替對方說出心意。';
        break;
      case 'astro':case 'vedic': {
        if(label.includes('問事盤'))return '你和這件事在盤裡各有一顆星代表。先看兩顆星接下來能否相遇，再看途中有沒有別的因素攔住。';
        if(label.includes('遷居'))return '同一個出生時刻，換個地方看，生活重心可能跟著移動。先比較兩地有哪些地方真的變了。';
        const from=Number(label.match(/^(\d+)宮/)?.[1]),to=Number(detail.match(/(?:第|落)(\d+)宮/)?.[1]);
        const life=['','你自己怎麼做決定','手上的錢和資源','平常怎麼溝通','家庭和住處','創作與表達','日常工作和負擔','你和另一方的互動','共同財務與風險','進修和遠行','職務和發展方向','團體與人脈','獨處和休息'];
        if(life[from]&&life[to])return from===to?'這顆星回到自己掌管的位置。重點集中在「'+life[from]+'」，要看時機，還得另找時間上的線索。':'這張盤把「'+life[from]+'」和「'+life[to]+'」連在一起。看前一件事能不能順，後一件事也值得一起看。';
        break;
      }
      case 'yijing':
        if(/無咎|无咎/.test(detail))return '這句說的「無咎」，重點在怎麼避開過失。能平安過關和能不能得到你要的結果，還要分開看。';
        if(/有終/.test(detail)&&/徐徐/.test(detail))return '這句先說來得慢，後面才說有個收尾。眼前的拖延還不足以下定論，也不能把「有終」當成一定如願。';
        if(/主讀/.test(label))return '這一卦先從「'+label.replace(/^主讀・/,'')+'」讀起。先看原文給了什麼條件，再看走到哪一步才適用。';
        break;
      case 'tarot':
        if(clue&&label.includes('共同背景'))return '「'+clue+'」放在兩個選擇共同面對的位置。它提醒你比較時要看什麼，單靠這張還分不出哪邊更好。';
        if(clue&&label.includes('・'))return '「'+clue+'」在這裡說的是「'+label.split('・').slice(1).join('・')+'」。同一張牌放在別的位置，回答的就會是另一件事。';
        break;
      case 'lenormand': {
        const names=detail.split(' → ');
        if(names.length===5&&visit.points.length===1)return '中間的「'+names[2]+'」要跟前面的「'+names[1]+'」和後面的「'+names[3]+'」連著讀。再看兩端的「'+names[0]+'」和「'+names[4]+'」是否讓同一個意思更明顯。';
        if(names.length>1)return '這一組從「'+names[0]+'」讀到「'+names.at(-1)+'」。我會把這幾張連成同一件事來看，抽出一張就斷好壞，很容易漏掉轉折。';
        break;
      }
      case 'ootk':
        if(visit.points.some(p=>p.visual?.kind==='limit'))return '';
        if(clue&&/計數/.test(detail))return '這輪從「'+clue+'」這張代表牌看起。順著實際走過的牌，再看成對出現的線索，才看得出事情卡在哪裡。';
        break;
      case 'oracle': {
        const turn=points.find(p=>/這句的轉折在/.test(p.reading));
        if(turn)return '我會特別看「'+turn.detail+'」。'+turn.reading;
        if(/第1句/.test(label))return '這首籤從「'+detail+'」說起。後面幾句如果還有條件，要連著看，才知道它應在你問的哪一步。';
        break;
      }
      case 'name':return first.reading;
      case 'compat':
        if(/雙方日主/.test(label))return '先看你怎麼影響對方，再換到對方的位置看。同一件事，一邊覺得是在幫忙，另一邊可能感到有壓力，值得拿日常相處來對照。';
        break;
      case 'personality':return first.reading;
    }
    return '';
  }

  function openingPoints(visit, entry, question) {
    const {method,points}=visit, find=rx=>points.find(p=>rx.test(p.label));
    let first=[];
    if(method==='tarot'){
      const slots=(entry.chart.tarotData||entry.chart).methodPlan?.slots||[];
      const authority=p=>slots[Number(p.label.match(/^第(\d+)位/)?.[1])-1]?.authority;
      const results=points.filter(p=>authority(p)==='outcome'||(!authority(p)&&!/希望|恐懼|期待|建議/.test(p.label)&&/最終|結果|收束/.test(p.label)));
      first=[...results,find(/短期|身前|即將/),find(/交叉|橫跨|阻力/)];
    } else if(method==='meihua') first=[find(/本卦/),find(/變卦/),find(/互卦/)];
    else if(method==='ootk'){
      const round=question.match(/第\s*([一二三四五1-5])\s*輪/);
      const i=round&&(Number(round[1])||'一二三四五'.indexOf(round[1])+1);
      const one=i&&find(new RegExp('^第'+i+'輪'));
      if(one)return [one];
      first=[points[0],points.at(-1)];
    } else if(method==='bazi'&&points[0]?.visual.kind!=='limit'){
      first=[points[0],points[1],find(/^日柱$/)];
    } else if(method==='vedic'&&points[0]?.visual.kind!=='limit'){
      const requested=[...question.matchAll(/\bD(\d{1,3})\b/gi)].map(m=>'D'+m[1]+'・');
      first=[points[0],...points.filter(p=>requested.some(prefix=>p.label.startsWith(prefix))),...points.filter(p=>/^D\d+・/.test(p.label))];
    } else if(method==='name') first=points.filter(p=>p.visual.mark&&question.includes(p.visual.mark));
    return distinct([...first,...points]).slice(0,3);
  }

  function build(entry, question, primaryItems = []) {
    const { method, chart, analysis } = entry;
    const station = stations[method];
    if (!station) return null;
    let points;
    if (method === 'tarot') points = cards(chart, analysis);
    else if (method === 'ootk') points = opening(chart, analysis);
    else if (method === 'lenormand') points = lenormand(chart, analysis, question);
    else if (method === 'oracle') points = oracle(chart, analysis, question);
    else if (method === 'name') points = names(chart, question);
    else if (method === 'compat') points = pairs(chart, analysis);
    else if (method === 'personality') {
      const focus=root.JYReadingWorkflow?.questionProfile?.(question)?.facets||{};
      const axis=/壓力|負擔|承擔|焦慮|抗壓/.test(question)?'pressure':(focus.intimacyConsent||focus.partnerDecision||/團隊|合作|人際|關係|感情|相處|伴侶|同居|親密|男友|女友/.test(question))?'relation':/變化|適應|轉換/.test(question)?'rhythm':/計畫|規劃|紀律|管理/.test(question)?'order':null;
      const weight=i=>axis&&i.evidence[0]?.key===axis?1:0;
      points = analysis.coverage.provisional ? [gap('時辰待確認', '本次未能計出完整五軸。', '先保留不確定的部分。')] : list(analysis.items).slice().sort((a,b)=>weight(b)-weight(a)).map(i => fromItem(i, i.evidence[0].tie||i.evidence[0].uncertain?'想想看，事情很趕和時間充裕時，你的做法有何不同？這一軸先留給你的經驗判斷。':'想一件你真的做過的事來對照這個傾向。生活經驗可以和這個模型不一樣。', { mark: i.evidence[0].tie?'持平':i.evidence[0].uncertain?'待核對':i.evidence[0][i.evidence[0].rightSelected ? 'right' : 'left'] }));
    }
    else if (['meihua','liuren','liuyao','yijing'].includes(method)) points = gua(chart, analysis, method);
    else points = natal(chart, analysis, method, primaryItems, question);
    points = points.filter(p => p?.label && p.detail);
    if (!points.length) points = [gap('可讀範圍', '本次尚無可定位的解讀落點。', '只保留已完成的程序，等缺少的資料補齊再看。')];
    return { method, source: entry.label || '', title: station[0], action: station[1], theme: station[2], points };
  }
  root.JYConsultationEvidence = Object.freeze({ build, openingPoints, plainLead, asksForPractical, conclusionScope:Object.freeze(conclusionScope) });
})(typeof window === 'undefined' ? globalThis : window);
