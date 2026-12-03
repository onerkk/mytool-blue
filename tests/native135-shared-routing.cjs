'use strict';
const assert = require('node:assert/strict');
const foundation = require('../JS/tarot-foundation.js');
const workflow = require('../JS/reading-workflow.js');
const sixLines = require('../JS/liuyao-core.js');
const { environment, examples } = require('./native-fixtures-20261003.cjs');

const original = '我明年年終可以領多少';
const amounts = [original, '年终奖能领多少', '我明年年終獎金多少', '退休金可以領多少', '分紅會有多少', '薪資多少', '今年存款有多少'];
const controls = ['明年存款如何', '我明年會升遷嗎', '今年年終聚餐會順利嗎', '會主動聯絡嗎', '有多少人領獎金', '退休金要等多少天', '領獎金的機率是多少'];
assert.equal(workflow.methods.length, 15);
for (const method of workflow.methods) {
  for (const question of amounts) {
    const plan = workflow.plan({ method, question });
    assert.equal(plan.question, question);
    assert(plan.domains.includes('finance'), method);
    assert(plan.tasks.some(task => task.goal === 'amount'), question);
    assert(foundation.detectExactValueRequest(question), question);
  }
  for (const question of controls) {
    const plan = workflow.plan({ method, question });
    assert(!plan.tasks.some(task => task.goal === 'amount'), question);
    assert(!foundation.detectExactValueRequest(question), question);
  }
}
for (const question of ['年終聚餐', '年終會升遷嗎', '我的錢包掉了']) {
  assert(!foundation.isFinancialQuestion(question), question);
}
const labels = question => sixLines.resolveQuestionIntent(question).frames.flatMap(frame => frame.evidence.map(e => e.label));
assert(!labels('年終獎金能領多少').includes('中獎／獎金事件'));
assert(labels('威力彩能中多少').includes('中獎／獎金事件'));
assert.equal(sixLines.focusFor(original).primary, '妻財');
assert.equal(sixLines.resolveQuestionIntent('有多少人領獎金').facets.amount, false);
assert(workflow.nativeFocus({ method: 'vedic', question: original }).aspects.some(a => a.id === 'finance'));

const env = environment();
['tarot-foundation', 'golden-dawn-tarot', 'prompt-brief', 'prompt-packet'].forEach(env.load);
const { ctx } = env;
const { charts } = examples(ctx);
charts.liuren = ctx.JYLiurenCore.calculate({ date: '2026-12-03', time: '08:20', question: original });
charts.liuyao = ctx.JYLiuyaoCore.calculate({ values: [6,7,8,9,7,8], calendar: {day:'甲子',monthBranch:'辰'}, question: original });
const selection = ctx.JYLiurenCompletion.targetSelection(charts.liuren, {});
assert.deepEqual(Array.from(selection.targets, target => target.kinship), ['妻財']);
assert.equal(ctx.JYLiurenCompletion.targetSelection(charts.liuren, {targetKinship:'官鬼'}).targets[0].kinship, '官鬼');
const checks = ctx.JYLiurenTopicRules.compute(charts.liuren).checks;
const dragon = checks.find(check => check.id === 'wealth-green-dragon').evidence[0];
assert.equal(dragon.kinship, charts.liuren.plate.find(p => p.general === '青龍').kinship);

const packet = ctx.JYPromptPacket;
assert.equal(Object.keys(charts).length, 15);
for (const [method, chart] of Object.entries(charts)) {
  const text = packet.build(method, chart, original);
  assert(text.includes(JSON.stringify(original)), method);
  assert(text.includes('金額：沒有可核對的實際數據'), method);
  assert(!text.includes('比較：沒有前後兩期'), method);
  assert.equal(packet.get(text).parts.length, 1, method);
  if (method === 'liuren') assert.match(text, /求財主看妻財.*輔看青龍乘/);
}
const compound = '年終獎金能領多少？與上一年度相比是增加、持平還是減少？';
assert.deepEqual(workflow.plan({method:'liuyao', question:compound}).tasks.map(t => t.goal), ['amount','compare']);
assert(packet.build('liuyao', charts.liuyao, compound).includes('比較：沒有前後兩期'));
assert(!packet.build('tarot', charts.tarot, '去年領的年終是多少').includes('比較：沒有前後兩期'));
console.log('PASS', workflow.methods.length * (amounts.length + controls.length), 'routing cases and 15 complete financial-question exports');
