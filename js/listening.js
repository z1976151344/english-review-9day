/* 听力：大题整体随机，组内小题顺序不变，选项随机且答案按选项身份映射 */
function makeListeningGroups(unitFilter,noZh){
  const groups=[];
  BANK.listening.filter(u=>!unitFilter||u.unit===unitFilter).forEach(u=>{
    u.sections.forEach(s=>groups.push({type:'listening',noZh:!!noZh,unit:u.unit,name:s.name,submitted:false,
      questions:s.questions.map((q,qi)=>({qi,options:shuffle(q.options.map((text,i)=>({text,zh:q.zh[i],correct:i===q.correct}))),selected:null}))}));
  });
  return shuffle(groups);
}
function renderListening(g){
  if(g.submitted){
    return `<div class="panel"><div class="row"><div><b>本大题完成</b><div class="sub">${g.correct} / ${g.questions.length} 题正确</div></div>
    <div style="font-size:25px;font-weight:850;color:var(--green)">${Math.round(g.correct/g.questions.length*100)}%</div></div></div>`+
    g.questions.map((q,i)=>{const ci=q.options.findIndex(o=>o.correct),ok=q.selected===ci;
      return `<div class="question-card"><div class="row"><b>第 ${i+1} 题</b><span class="tag" style="background:${ok?'#e5f1e7':'#ffebe7'};color:${ok?'#286443':'#a3473d'}">${ok?'正确':'错误'}</span></div>
      <div class="sub" style="margin-top:7px">你的选择：${'ABCD'[q.selected]}. ${esc(q.options[q.selected].text)}</div>
      ${ok?'':`<div class="answerline">正确答案：${'ABCD'[ci]}. ${esc(q.options[ci].text)}${g.noZh?'':` <span class="zh">${esc(q.options[ci].zh)}</span>`}</div>`}</div>`}).join('')+
    nextBtn();
  }
  return `<div class="instruction">本大题小题按原资料顺序，选项顺序已随机。点选作答，可改选；全部答完后提交。</div>`+
  g.questions.map((q,i)=>`<div class="question-card"><div class="qtitle">第 ${i+1} 题</div><div class="options">
    ${q.options.map((o,j)=>`<button class="option ${q.selected===j?'selected':''}" onclick="chooseOption(${i},${j})"><span class="letter">${'ABCD'[j]}</span><span>${esc(o.text)}${g.noZh?'':`<span class="zh" style="display:block;margin-top:2px">${esc(o.zh)}</span>`}</span></button>`).join('')}
    </div></div>`).join('')+
  `<div class="bottom-actions"><button class="btn full" onclick="submitListening()">提交本大题</button></div>`;
}
function chooseOption(i,j){const g=cur();if(g.submitted)return;g.questions[i].selected=j;saveSession();renderGroup();}
function submitListening(){
  const g=cur();
  if(g.questions.some(q=>q.selected===null)){toast('请先完成本大题所有小题');return;}
  g.submitted=true;
  g.correct=g.questions.filter(q=>q.options[q.selected].correct).length;
  recordWrongListening(g);
  session.stats.listeningCorrect+=g.correct;session.stats.listeningTotal+=g.questions.length;
  saveSession();renderGroup();
}
