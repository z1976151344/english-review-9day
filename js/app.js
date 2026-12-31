/* English Review — 9 Day Sprint V2.0 主逻辑：轮次/成绩/localStorage */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d;}catch(e){return d;}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
let session=null;
const cur=()=>session.groups[session.index];
function toast(t){const n=document.createElement('div');n.textContent=t;
  n.style.cssText='position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#203f33;color:white;padding:10px 16px;border-radius:24px;font-size:13px;z-index:10;box-shadow:0 5px 25px #0002';
  document.body.appendChild(n);setTimeout(()=>n.remove(),1700);}
function show(which){['home','practice','result','historyScreen','wrongScreen'].forEach(id=>$(id).classList.toggle('hidden',id!==which));window.scrollTo({top:0});}
function selectedUnit(){const v=$('unitFilter').value;return v==='all'?null:+v;}
function getDaily(){const r=read('engDaily',{});return r.date===today()?r:{date:today(),rounds:0};}
function refreshHome(){
  $('todayRounds').textContent=getDaily().rounds;
  const target=read('engTarget',1);$('dailyTarget').value=target;$('dailyGoal').textContent=target;
  $('presets').innerHTML=[1,2,3,5].map(n=>`<button class="preset ${target===n?'on':''}" onclick="setTarget(${n})">每天${n}轮</button>`).join('')
    +`<button class="preset ${![1,2,3,5].includes(target)?'on':''}" onclick="document.getElementById('dailyTarget').focus()">自定义</button>`;
  const wrongCount=Object.keys(read('engWrong',{})).length;
  $('wrongBox').innerHTML=`<div class="panel" style="margin-bottom:14px"><div class="row"><div><b>错题本</b><div class="sub">${wrongCount?('共 '+wrongCount+' 道错题，练对自动移除'):'暂无错题，答错会自动收藏到这里'}</div></div>
    <button class="btn ${wrongCount?'orange':'secondary'}" onclick="showWrong()">查看错题</button></div></div>`;
  const saved=read('engSession',null);
  $('resumeBox').innerHTML=saved?`<div class="panel" style="margin-bottom:14px"><div class="row"><div><b>有未完成的练习</b><div class="sub">${modeName(saved.mode)} · 进度大题 ${Math.min(saved.index+1,saved.groups.length)}/${saved.groups.length}</div></div>
    <button class="btn orange" onclick="resumeSession()">继续练习</button></div></div>`:'';
}
function setTarget(n){write('engTarget',n);refreshHome();toast('每日目标已设为 '+n+' 轮');}
function saveTarget(){const v=Math.max(1,Math.min(99,Math.floor(Number($('dailyTarget').value))||1));setTarget(v);}
function modeName(m){return {all:'完整练习',listening:'听力专项',listeningNoZh:'听力无翻译专项',cloze:'选词填空专项',translation:'汉译英专项',wrong:'错题重练'}[m]||m;}
function makeGroups(mode,unitFilter){
  let groups=[];
  if(mode==='all'||mode==='listening'||mode==='listeningNoZh')groups.push(...makeListeningGroups(mode==='all'?null:unitFilter,mode==='listeningNoZh'));
  if(mode==='all'||mode==='cloze')groups.push(...makeClozeGroups(mode==='all'?null:unitFilter));
  if(mode==='all'||mode==='translation')groups.push(...makeTranslationGroup(mode==='all'?null:unitFilter));
  return groups;
}
function startMode(mode,unitFilter){
  session={mode,unitFilter:unitFilter||null,groups:makeGroups(mode,unitFilter||null),index:0,
    stats:{listeningCorrect:0,listeningTotal:0,clozeCorrect:0,clozeTotal:0,translationDone:0,translationTotal:0},
    startedAt:Date.now()};
  saveSession();show('practice');renderGroup();
}
function resumeSession(){const s=read('engSession',null);if(!s){refreshHome();return;}session=s;show('practice');renderGroup();}
function saveSession(){if(session)write('engSession',session);}
function headerGroup(g){
  const n=session.index+1,total=session.groups.length;
  const title=g.type==='listening'?(g.noZh?'听力无翻译':'听力'):g.type==='cloze'?'选词填空':'汉译英';
  const sub=g.type==='listening'?`Unit ${g.unit} · ${g.name}`:g.type==='cloze'?`Unit ${g.unit} · 完整文章 10个空`:(g.unit?`Unit ${g.unit} · ${g.cards.length}题`:`全部Unit · ${g.cards.length}题卡片随机`);
  return `<div class="screen-head"><div><div class="kicker">${modeName(session.mode)}</div><h2>${title}</h2><div class="sub">${sub}</div></div>
  <span class="counter">大题 ${n}/${total}</span></div>
  <div class="progress-track"><div class="progress-fill" style="width:${n/total*100}%"></div></div>
  <div style="margin:6px 0"><button class="btn outline" onclick="quitToHome()">返回首页（进度已保存）</button></div>`;
}
function quitToHome(){saveSession();show('home');refreshHome();}
function nextBtn(){return `<div class="bottom-actions"><button class="btn full" onclick="nextGroup()">${session.index===session.groups.length-1?'查看本轮成绩':'下一大题'}</button></div>`;}
function renderGroup(){
  if(session.index>=session.groups.length){finish();return;}
  const g=cur();let html=headerGroup(g);
  if(g.type==='listening')html+=renderListening(g);
  if(g.type==='cloze')html+=renderCloze(g);
  if(g.type==='translation')html+=renderTranslation(g);
  $('practice').innerHTML=html;
}
function nextGroup(){session.index++;saveSession();renderGroup();window.scrollTo({top:0});}
function pct(a,b){return b?Math.round(a/b*100):0;}
function fmtDur(sec){const m=Math.floor(sec/60),s=sec%60;return m?`${m}分${s}秒`:`${s}秒`;}
function finish(){
  const s=session.stats,dur=Math.max(0,Math.round((Date.now()-session.startedAt)/1000));
  const record={date:today(),time:new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}),
    mode:session.mode,unit:session.unitFilter,durationSec:dur,
    listening:{correct:s.listeningCorrect,total:s.listeningTotal},
    cloze:{correct:s.clozeCorrect,total:s.clozeTotal},
    translation:{done:s.translationDone,total:s.translationTotal}};
  const hist=read('engHistory',[]);hist.unshift(record);write('engHistory',hist.slice(0,200));
  if(session.mode==='all'){const d=getDaily();d.rounds++;write('engDaily',d);}
  localStorage.removeItem('engSession');const mode=session.mode,unit=session.unitFilter;session=null;
  $('result').innerHTML=`<div class="hero"><div class="eyebrow">ROUND COMPLETED</div><h1>${modeName(mode)}完成</h1>
  <p>本轮成绩已保存 · 总耗时 ${fmtDur(dur)}</p>
  <div class="hero-stats"><div><b>${pct(s.listeningCorrect,s.listeningTotal)}%</b><span>听力正确率</span></div>
  <div><b>${pct(s.clozeCorrect,s.clozeTotal)}%</b><span>选词正确率</span></div>
  <div><b>${s.translationDone}/${s.translationTotal}</b><span>汉译英已查看</span></div></div></div>
  <div class="section-title">本轮成绩</div><div class="score-grid">
  <div class="score-box"><b>${s.listeningCorrect}/${s.listeningTotal}</b><span>听力正确题数</span></div>
  <div class="score-box"><b>${s.clozeCorrect}/${s.clozeTotal}</b><span>选词正确空数</span></div>
  <div class="score-box"><b>${s.translationDone}/${s.translationTotal}</b><span>汉译英完成题数</span></div></div>
  <div class="panel"><div class="sub">汉译英只记录已查看答案的题数，不计入正确率。今日完整轮数：${getDaily().rounds} / 目标 ${read('engTarget',1)} 轮。</div></div>
  <div class="bottom-actions"><button class="btn full" onclick="startMode('${mode}',${unit===null?'null':unit})">再练一轮（重新随机）</button>
  <button class="btn secondary" onclick="show('home');refreshHome()">返回首页</button></div>`;
  refreshHome();show('result');
}
function showHistory(){
  const h=read('engHistory',[]);
  $('historyScreen').innerHTML=`<div class="screen-head"><div><div class="kicker">YOUR PRACTICE LOG</div><h2>历史成绩</h2></div>
  <button class="btn outline" onclick="show('home');refreshHome()">返回</button></div>
  <div class="panel"><b>练习记录（共 ${h.length} 条）</b><div class="history" style="margin-top:10px">
  ${h.length?h.map(r=>`<div class="history-item"><div><b>${esc(r.date)} ${esc(r.time)}</b>
    <div class="sub">${modeName(r.mode)}${r.unit?' · Unit '+r.unit:''} · 听力 ${r.listening.correct}/${r.listening.total} · 选词 ${r.cloze.correct}/${r.cloze.total} · 汉译英 ${r.translation.done}/${r.translation.total} · ${fmtDur(r.durationSec||0)}</div></div>
    <strong>${r.listening.total||r.cloze.total?pct(r.listening.correct+r.cloze.correct,r.listening.total+r.cloze.total)+'%':'已完成'}</strong></div>`).join('')
    :'<div class="sub">还没有练习记录。</div>'}
  </div>${h.length?'<div class="bottom-actions"><button class="btn outline" onclick="clearHistory()">清空历史记录</button></div>':''}</div>`;
  show('historyScreen');
}
function clearHistory(){
  if(!confirm('确定要清空全部历史成绩吗？'))return;
  if(!confirm('再次确认：清空后无法恢复，真的清空吗？'))return;
  localStorage.removeItem('engHistory');localStorage.removeItem('engDaily');
  toast('历史记录已清空');showHistory();refreshHome();
}

/* 错题本：答错自动收藏，练对自动移除（听力+选词；汉译英不判分不收） */
function recordWrongListening(g){
  const book=read('engWrong',{});
  g.questions.forEach((q,i)=>{
    const key='L-'+g.unit+'-'+g.name+'-'+(q.qi??i);
    if(q.options[q.selected].correct)delete book[key];
    else book[key]={type:'listening',unit:g.unit,name:g.name,qi:(q.qi??i),at:today()};
  });
  write('engWrong',book);
}
function recordWrongCloze(g,src){
  const book=read('engWrong',{});
  src.answers.forEach((a,i)=>{
    const key='C-'+g.unit+'-'+(i+1);
    if(g.answers[i+1]===a)delete book[key];
    else book[key]={type:'cloze',unit:g.unit,blank:i+1,at:today()};
  });
  write('engWrong',book);
}
function wrongItems(){return Object.values(read('engWrong',{}));}
function showWrong(){
  const items=wrongItems();
  const lis=items.filter(x=>x.type==='listening'),clo=items.filter(x=>x.type==='cloze');
  const lisHtml=lis.map(x=>{
    const u=BANK.listening.find(u=>u.unit===x.unit),sec=u&&u.sections.find(s=>s.name===x.name),q=sec&&sec.questions[x.qi];
    if(!q)return '';
    return `<div class="question-card"><div class="row"><b>听力 · Unit ${x.unit} · ${esc(x.name)} 第 ${x.qi+1} 题</b><span class="tag">${esc(x.at||'')}</span></div>
    <div class="answerline">正确答案：${esc(q.options[q.correct])} <span class="zh">${esc(q.zh[q.correct])}</span></div></div>`;
  }).join('');
  const cloHtml=clo.map(x=>{
    const c=BANK.cloze.find(c=>c.unit===x.unit);
    if(!c)return '';
    return `<div class="question-card"><div class="row"><b>选词填空 · Unit ${x.unit} 第 ${x.blank} 空</b><span class="tag">${esc(x.at||'')}</span></div>
    <div class="answerline">正确答案：${esc(c.answers[x.blank-1])}</div></div>`;
  }).join('');
  $('wrongScreen').innerHTML=`<div class="screen-head"><div><div class="kicker">WRONG QUESTIONS</div><h2>错题本</h2><div class="sub">共 ${items.length} 道 · 听力 ${lis.length} · 选词 ${clo.length} · 练对自动移除</div></div>
  <button class="btn outline" onclick="show('home');refreshHome()">返回</button></div>
  ${items.length?`<div class="bottom-actions" style="margin:0 0 14px"><button class="btn full" onclick="startWrong()">重练全部错题</button></div>${lisHtml}${cloHtml}
  <div class="bottom-actions"><button class="btn outline" onclick="clearWrong()">清空错题本</button></div>`
  :'<div class="panel"><b>暂无错题 🎉</b><div class="sub" style="margin-top:6px">练习中答错的听力和选词题会自动收藏到这里，练对后自动移除。</div></div>'}`;
  show('wrongScreen');
}
function startWrong(){
  const items=wrongItems();if(!items.length){toast('暂无错题');return;}
  const groups=[];
  const bySec={};
  items.filter(x=>x.type==='listening').forEach(x=>{const k=x.unit+'|'+x.name;(bySec[k]=bySec[k]||[]).push(x);});
  Object.values(bySec).forEach(list=>{
    const u=BANK.listening.find(u=>u.unit===list[0].unit),sec=u.sections.find(s=>s.name===list[0].name);
    groups.push({type:'listening',unit:list[0].unit,name:list[0].name,submitted:false,
      questions:list.sort((a,b)=>a.qi-b.qi).map(x=>{const q=sec.questions[x.qi];
        return {qi:x.qi,options:shuffle(q.options.map((text,i)=>({text,zh:q.zh[i],correct:i===q.correct}))),selected:null};})});
  });
  [...new Set(items.filter(x=>x.type==='cloze').map(x=>x.unit))].forEach(unit=>{
    const c=BANK.cloze.find(c=>c.unit===unit);
    groups.push({type:'cloze',unit,answers:{},submitted:false,activeWord:null,wordOrder:shuffle(c.words)});
  });
  session={mode:'wrong',unitFilter:null,groups,index:0,
    stats:{listeningCorrect:0,listeningTotal:0,clozeCorrect:0,clozeTotal:0,translationDone:0,translationTotal:0},
    startedAt:Date.now()};
  saveSession();show('practice');renderGroup();
}
function clearWrong(){
  if(!confirm('确定要清空错题本吗？'))return;
  localStorage.removeItem('engWrong');toast('错题本已清空');showWrong();refreshHome();
}

refreshHome();
