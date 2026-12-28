/* 汉译英：完整题目卡片随机（中文+提示词+答案整体），查看答案自检，不评分 */
function makeTranslationGroup(unitFilter){
  const cards=shuffle(BANK.translation.filter(t=>!unitFilter||t.unit===unitFilter)
    .map(t=>({unit:t.unit,cn:t.cn,hint:t.hint,answer:t.answer,shown:false,viewed:false})));
  return [{type:'translation',unit:unitFilter||0,cards,submitted:false}];
}
function renderTranslation(g){
  const viewed=g.cards.filter(c=>c.viewed).length;
  return `<div class="instruction">题目卡片已随机排列。先自己想，再点「查看正确答案」核对；不输入、不评分。已查看 ${viewed}/${g.cards.length} 题。</div>`+
  g.cards.map((c,i)=>`<div class="translation-card"><div class="qtitle">第 ${i+1} 题 · Unit ${c.unit}</div>
    <div class="cn">${esc(c.cn)}</div><div class="hint">提示词：${esc(c.hint)}</div>
    <div style="margin-top:10px"><button class="btn secondary" onclick="toggleAnswer(${i})">${c.shown?'收起正确答案':'查看正确答案'}</button></div>
    ${c.shown?`<div class="ref-answer"><b>正确答案</b><br>${esc(c.answer)}</div>`:''}</div>`).join('')+
  `<div class="bottom-actions"><button class="btn full" onclick="completeTranslation()">本部分已核对，继续</button></div>`;
}
function toggleAnswer(i){const c=cur().cards[i];c.shown=!c.shown;if(c.shown)c.viewed=true;saveSession();renderGroup();}
function completeTranslation(){
  const g=cur();if(g.submitted)return;g.submitted=true;
  session.stats.translationDone+=g.cards.filter(c=>c.viewed).length;
  session.stats.translationTotal+=g.cards.length;
  nextGroup();
}
