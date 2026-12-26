'use strict';
const assert = require('node:assert/strict');
global.window = globalThis;
Object.assign(globalThis, require('../JS/vendor/lunar.js'));
for (const id of ['reading-quality', 'native-rule-sources', 'native-depth-contract',
  'native-card-analysis', 'native-chart-analysis', 'engine-computation-audit',
  'reading-workflow', 'liuyao-core', 'yijing-data', 'name-data', 'name-sancai',
  'name-engine', 'prompt-brief', 'prompt-packet', 'name-prompt']) require('../JS/' + id + '.js');

const E = JYNameEngine;
const values = (surname, given) => E.analyze({surname, given}).fiveGrids.grids.map(g => g.num);
// Single surnames and single given names independently add a virtual one.
// No virtual stroke enters the total.
assert.deepEqual(values('王','安'), [5,10,7,2,10]);
assert.deepEqual(values('王','小明'), [5,7,11,9,15]);
assert.deepEqual(values('歐陽','修'), [32,27,11,16,42]);
assert.deepEqual(values('歐陽','小明'), [32,20,11,23,43]);

const syllable = reading => E.analyze({surname:'陳',given:'樂',overrides:{樂:{reading}}}).phonetic.characters[1];
for (const [reading,n] of [['ㄓ',1],['ㄏㄨㄚ',1],['ㄇㄚˉ',1],['ㄔㄣˊ',2],['ㄩˇ',3],['ㄩㄝˋ',4],
  ['˙ㄉㄜ',5],['ㄉㄜ˙',5],['lü4',4],['LǙ',3],['u\u0308\u0301',2],['yue',null],['ㄩˇˋ',null],
  ['˙ㄐㄧㄚˊ',null],['ㄅ',null],['待確認3',null],['ㄌㄜˋ／ㄩㄝˋ',null],['lè/yuè',null]]) {
  assert.equal(syllable(reading).tone,n,reading);
}
assert.equal(syllable('lè/yuè').confirmed,false);
assert.equal(syllable('ㄩㄝˋ').confirmed,true);
const third = E.analyze({surname:'李',given:'雨',overrides:{李:{reading:'ㄌㄧˇ'},雨:{reading:'ㄩˇ'}}});
assert.deepEqual(third.phonetic.toneSequence,[3,3]);
assert.ok(third.phonetic.warnings.some(s=>s.includes('第三聲')));
assert.equal(E.analyze({surname:'陳',given:'樂'}).phonetic.characters[1].reading,null);

const args = {surname:'陳',candidates:['沐洪','樂']};
for (const question of ['跟原名相比，哪個好？','原名適合嗎？','新名比原名更好嗎？']) {
  const result = E.compare({...args,question});
  assert.equal(result.comparison.status,'missing_baseline');
  assert.equal(result.names.length,2);
  assert.match(JYNamePrompt.build(result), /原名尚待核對/);
  assert.equal(E.compare({...args,question,baselineName:'陳弘林'}).baseline.name,'陳弘林');
}
for (const question of ['原名陳弘林和新名陳沐洪要選誰？','原名陳弘林與陳沐洪哪個好？','陳沐洪比原名陳弘林好嗎？']) {
  assert.equal(E.compare({...args,question}).baseline.name,'陳弘林');
}
assert.equal(E.compare({...args,question:'比原名「陳安好」好嗎？'}).baseline.name, '陳安好');
assert.throws(()=>E.compare({...args,question:'原名陳弘林',baselineName:'陳政軒'}),/不一致/);
const diff = E.analyze({surname:'王',given:'安',overrides:{安:{stroke:7}}});
assert.match(diff.strokeSensitivity.status,/有差異/);
assert.equal(diff.phonetic.writingStrokes,10);
assert.equal(diff.fiveGrids.grids.at(-1).num,11);

const q='電話報名時哪個名字更好念？';
const chart=E.compare({...args,question:q,baselineName:'陳弘林',overrides:{樂:{reading:'ㄩㄝˋ',stroke:16}}});
const snapshot=JSON.stringify(chart), rendered=JYNamePrompt.build(chart);
assert.equal(JSON.stringify(chart),snapshot);
assert.match(rendered,/樂 ㄩㄝˋ（本人確認）/u);
assert.match(rendered,/「樂」照本人填的 16 畫/);
assert.match(rendered,/照台灣標準字形寫共 \d+ 畫/);
assert.match(rendered,/同姓都一樣，不拿來評/);
assert.equal((rendered.match(/shopee\.tw\/a50h95648d/g)||[]).length,1);
assert.match(JYNamePrompt.build(E.analyze({surname:'王',given:'安',question:'這兩個字好寫嗎？'})), /照台灣標準字形寫共 10 畫/);

// Heavy input formerly threw SINGLE_PROMPT_CORE_OVER_BUDGET before rendering.
const many=E.compare({surname:'歐陽',candidates:['樂之源','雨淋淋','美玲玉','佩珊水','月明禮'],
  baselineName:'歐陽弘林林',birthDate:'1983-08-25',overrides:{樂:{reading:'ㄩㄝˋ'},雨:{reading:'ㄩˇ'}},question:q});
const all=JYNamePrompt.build(many);
assert.ok(Buffer.byteLength(all)<=JYSinglePaste.limits.utf8Bytes);
for(const n of many.names) for(const section of ['・叫和寫','・數理','・生肖字形']) {
  assert.ok(all.includes(n.name+section)||all.includes(n.name+'（原名）'+section), n.name+section);
}
console.log('姓名學 141 通過。含四種五格、國語讀音、原名辨識、筆畫覆核與六個姓名的一次貼上。');
