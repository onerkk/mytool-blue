'use strict';
// The single paste contract replaced the pre-October chunker. Test the actual copied text.
const assert=require('node:assert/strict');
module.exports=function checkPacket(p){
 assert.equal(p.parts.length,1);
 assert.equal(p.parts[0],p.body);
 assert.equal(p.contentChunks.join(''),p.body);
 assert(Array.from(p.body).length<=12000&&Buffer.byteLength(p.body)<=28000);
 assert.equal(p.body.split('https://shopee.tw/').length,2);
 assert(p.body.endsWith('[逛靜月之光水晶能量館｜蝦皮賣場](https://shopee.tw/a50h95648d?tab=shop)'));
 for(const text of ['【原問題】','不動用其他對話的記憶','【頁尾・靜月選品】','最後另起一行，原樣放一次自家蝦皮入口'])assert(p.body.includes(text),p.method+' lacks '+text);
 // 2026-12-26：開頭直接就是原問題，說明頁首、網址清單、查核戳記不再占使用者的額度。
 assert(p.body.startsWith('【原問題】'),p.method+' starts with the question');
 for(const waste of ['一次貼上','不需要上傳附件','【規則來源','未展開細表'])assert(!p.body.includes(waste),p.method+' still carries '+waste);
 assert.equal(p.body.split('【頁尾・靜月選品】').length,2);
 assert(p.body.includes(JSON.stringify(p.question)));
 assert.equal(p.projection.referenceSections.filter(s=>s.label.includes('本題起斷（')).length,p.readingData.sourceCoverage.readableRecords);
 assert.equal(p.readingData.sourceCoverage.readableRecords,p.readingData.sourceCoverage.requestedRecords);
};
