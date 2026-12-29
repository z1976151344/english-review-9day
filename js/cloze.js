/* 选词填空：整篇随机，词库随机，每词用一次，可改可清 */
function makeClozeGroups(unitFilter){
  return shuffle(BANK.cloze.filter(c=>!unitFilter||c.unit===unitFilter)
    .map(c=>({type:'cloze',unit:c.unit,answers:{},submitted:false,activeWord:null,wordOrder:shuffle(c.words)})));
}
function clozeSource(g){return BANK.cloze.find(c=>c.unit===g.unit);}
function passageHtml(g,graded){
  const src=clozeSource(g),pieces=src.passage.split(/\{\{(\d+)\}\}/g);let out='';
  for(let i=0;i<pieces.length;i++){
    if(i%2===0)out+=esc(pieces[i]).replace(/\n\n/g,'</p><p>');
    else{const n=+pieces[i],mine=g.answers[n];
      if(graded){const a=src.answers[n-1];
        out+=`<span class="blank ${mine===a?'correct':'wrong'}">${esc(mine||'—')}</span><span class="answerline">${mine===a?'✓':'→ '+esc(a)}</span>`;}
      else out+=`<button class="blank ${mine?'filled':''}" onclick="placeBlank(${n})">${mine?esc(mine):'空 '+n}</button>`;}
  }
  return `<p>${out}</p>`;
}
function renderCloze(g){
  const src=clozeSource(g);
  if(g.submitted){
    return `<div class="panel"><div class="row"><div><b>本篇得分</b><div class="sub">${g.correct} / 10 空正确</div></div>
    <div style="font-size:26px;font-weight:850;color:var(--green)">${g.correct*10}分</div></div></div>
    <div class="question-card"><div class="qtitle">正确答案核对</div><div class="passage">${passageHtml(g,true)}</div></div>
    <div class="question-card"><div class="qtitle">中文翻译</div><div style="white-space:pre-wrap;font-size:13px;line-height:1.85">${esc(src.translation)}</div></div>`+nextBtn();
  }
  const used=Object.values(g.answers);
  return `<div class="instruction">先点一个词，再点空格填入；每词只能用一次（5个干扰词）。已填空格：选中新词点它可替换，不选词点它可清空。</div>
  <div class="panel"><b>Word Bank · 15 words</b><div class="wordbank">
  ${g.wordOrder.map(w=>`<button class="word ${used.includes(w)?'used':''} ${g.activeWord===w?'active':''}" ${used.includes(w)?'disabled':''} onclick="selectWord('${esc(w)}')">${esc(w)}</button>`).join('')}
  </div><div class="sub">已填 ${used.length}/10 · 当前选中：${g.activeWord?esc(g.activeWord):'尚未选择单词'}</div></div>
  <div class="question-card"><div class="qtitle">原文 Passage · Unit ${g.unit}</div><div class="passage">${passageHtml(g,false)}</div></div>
  <div class="bottom-actions"><button class="btn full" onclick="submitCloze()">提交本篇</button></div>`;
}
function selectWord(w){const g=cur();g.activeWord=(g.activeWord===w?null:w);saveSession();renderGroup();}
function placeBlank(n){
  const g=cur();if(g.submitted)return;
  if(g.activeWord){
    if(Object.entries(g.answers).some(([k,v])=>+k!==n&&v===g.activeWord)){toast('这个单词已经使用过');return;}
    g.answers[n]=g.activeWord;g.activeWord=null;
  }else if(g.answers[n]){delete g.answers[n];}
  else{toast('请先选择词库中的单词');return;}
  saveSession();renderGroup();
}
function submitCloze(){
  const g=cur(),src=clozeSource(g);
  if(Object.keys(g.answers).length!==10){toast('请先完成全部10个空');return;}
  g.submitted=true;
  g.correct=src.answers.filter((a,i)=>g.answers[i+1]===a).length;
  recordWrongCloze(g,src);
  session.stats.clozeCorrect+=g.correct;session.stats.clozeTotal+=10;
  saveSession();renderGroup();
}
