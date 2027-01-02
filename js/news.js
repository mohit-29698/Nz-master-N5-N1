/* Live News: one system for the sidebar page and the Reading tab. Article text and photos are never saved;
   only links (bookmarks, read marks) and words the learner chooses to save. */
let newsId=null, newsTab='live', readTab='books';
const live={items:[],state:'idle',error:''}, LV=['N5','N4','N3','N2','N1'];
let notes=null, notesMsg='', bi=false, furi=true, picks={}, qi=0, filter='All', slow=false, speaking=-1, word=null;
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const store=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
let practice=false, query='', oldest=false, rate=1, repeat=false, pos=0;
const RATES=[.5,.75,1,1.25,1.5,2];
let hist=store('nz-hist',[]);
let marks=store('nz-marks',[]), seenNews=store('nz-read',[]), myWords=store('nz-words',[]);
const onNews=()=>S.section==='news'||(S.section==='reading'&&readTab!=='books');
const safe=u=>/^https?:/.test(u);
async function loadNews(){
  if(live.state==='loading') return;
  stopAudio(); newsId=null; live.state='loading'; if(onNews()) render();
  try{ const r=await fetch('/api/news',{cache:'no-store'}), d=await r.json();
    if(!r.ok) throw new Error(d.error||'Feed error');
    live.items=d; live.state=d.length?'ok':'error'; live.error='Feed returned no articles.';
  }catch(e){ live.items=[]; live.state='error'; live.error=e instanceof SyntaxError||e instanceof TypeError?'News server is not reachable.':e.message; }
  if(onNews()) render();
}
/* words and levels come from the app's own vocabulary lists */
let dict=null;
function lookup(w){
  if(!dict||!dict.size){ dict=new Map(); for(const l of LV) for(const c of (VOCAB[l]||[])) if(!dict.has(c.jp)) dict.set(c.jp,{kana:c.kana||c.r||'',en:c.en,lv:l}); }
  return dict.get(w);
}
const segment=t=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter('ja',{granularity:'word'}).segment(t)].map(x=>x.segment):[t];
const paras=n=>n.paragraphs&&n.paragraphs.length?n.paragraphs:[n.summary];
function levels(n){
  if(n.lv) return n.lv;
  const count={}; let total=0;
  for(const w of segment(n.title+paras(n).join(''))){ if(w.length<2&&!/[\u4e00-\u9faf]/.test(w)) continue; const d=lookup(w); if(d){count[d.lv]=(count[d.lv]||0)+1; total++;} }
  let sum=0, level='';
  for(const l of LV){ sum+=count[l]||0; if(total&&!level&&sum/total>=.9) level=l; }
  return n.lv={level,share:LV.map(l=>[l,total?Math.round((count[l]||0)*100/total):0])};
}
const isGV=n=>{try{return /(^|\.)globalvoices\.org$/.test(new URL(n.link).hostname);}catch(e){return false;}};
const sourceName=n=>{if(isGV(n)) return 'Global Voices';try{return new URL(n.link).hostname.replace(/^www\./,'');}catch(e){return 'Unknown source';}};
const readTime=n=>`${Math.max(1,Math.ceil(paras(n).join('').replace(/\s/g,'').length/250))} min`;
const date=n=>isNaN(new Date(n.date))||!n.date?'':new Date(n.date).toLocaleDateString();
const meta=n=>[n.category,date(n),readTime(n)].filter(Boolean).map(esc).join(' · ');
const photo=n=>n.image?`<img loading="lazy" src="${esc(n.image)}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'noimg',textContent:'Photo unavailable'}))">`:'<div class="noimg">No photo in feed</div>';
const btn=(label,act,on)=>`<button class="btn ${on?'':'ghost'} small" onclick="${act}">${label}</button>`;
const card=(a,i,big)=>`<button class="nw ${big?'featured':''}" onclick="openNews(${i})">${photo(a)}<span><b class="jp" lang="ja">${esc(a.title)}</b><small>${levels(a).level?`<i class="nw-lv">≈${levels(a).level}</i> `:''}${meta(a)}${seenNews.includes(a.link)?' · ✓ Read':''}${marks.includes(a.link)?' · ★':''}</small><small>${esc(sourceName(a))}${isGV(a)?' · CC BY 3.0':''}</small></span></button>`;
function openNews(i){ stopAudio(); newsId=i; notes=null; notesMsg=''; picks={}; qi=0; word=null; pos=0; practice=false;
  const u=live.items[i].link; if(u){ hist=[u,...hist.filter(x=>x!==u)].slice(0,50); put('nz-hist',hist); }
  render(); scrollTo(0,0); }
/* pasted text stays in memory only */
function addText(){
  const t=document.getElementById('nwPaste').value.trim().slice(0,5000), title=document.getElementById('nwTitle').value.trim();
  if(!/[\u3040-\u30ff\u4e00-\u9faf]/.test(t)) return toast('Paste some Japanese text first.');
  openNews(live.items.push({own:true,title:title||'My text',link:'',date:'',category:'',author:'',summary:'',image:'',paragraphs:t.split(/\n+/)})-1);
}
function markNews(){ const u=live.items[newsId].link; marks=marks.includes(u)?marks.filter(x=>x!==u):[...marks,u]; put('nz-marks',marks); render(); }
function finishNews(){
  const u=live.items[newsId].link; if(seenNews.includes(u)) return;
  seenNews=[...seenNews,u].slice(-500); put('nz-read',seenNews);
  const k=dayKey(new Date()); S.history[k]=(S.history[k]||0)+1; saveState(); render();
}
async function loadNotes(level,easy){
  stopAudio(); const item=live.items[newsId]; notes=null; picks={}; qi=0; word=null; notesMsg='Making study notes… this can take a minute.'; render();
  let got=null, msg='';
  try{ const r=await fetch('/api/learn?'+new URLSearchParams({link:item.link,level,easy:easy?'1':''}),{cache:'no-store'}), d=await r.json();
    if(!r.ok) throw new Error(d.error); got={...d,level,easy}; }
  catch(e){ msg='Study notes unavailable: '+(e.message||'server not reachable'); }
  if(live.items[newsId]!==item||!onNews()) return;
  notes=got; notesMsg=msg; render();
}
/* sentences: [paragraph index, [[text, reading]...]] */
function sentences(n){
  const ps=notes?notes.paragraphs.map(p=>p.ruby):paras(n).map(p=>segment(p).map(w=>[w,'']));
  const out=[];
  ps.forEach((tokens,p)=>{ let s=[]; tokens.forEach(t=>{s.push(t); if(/[。！？]/.test(t[0])){out.push([p,s]); s=[];}}); if(s.length) out.push([p,s]); });
  return out;
}
/* audio: one sentence at a time, because phones often drop long speech */
let audioRun=0;
function stopAudio(){ audioRun++; speaking=-1; if(window.speechSynthesis) speechSynthesis.cancel(); }
function playAudio(from){
  if(!window.speechSynthesis) return toast('This browser cannot play speech. Try Chrome.');
  if(from===undefined&&speaking>=0){ stopAudio(); return render(); }
  stopAudio(); const run=audioRun, list=sentences(live.items[newsId]).map(s=>s[1].map(t=>t[0]).join(''));
  const say=i=>{
    if(run!==audioRun) return;
    if(i>=list.length||!onNews()){ speaking=-1; pos=0; if(onNews()) render(); return; }
    const u=new SpeechSynthesisUtterance(list[i]); u.lang='ja-JP'; u.rate=rate;
    const voice=speechSynthesis.getVoices().find(v=>/^ja/i.test(v.lang)); if(voice) u.voice=voice;
    u.onend=()=>say(repeat?i:i+1);
    u.onerror=e=>{ if(run!==audioRun) return; stopAudio(); render(); toast('Audio failed ('+e.error+'). Check that a Japanese voice is installed.'); };
    speaking=pos=i; window.nzUtterance=u; render(); speechSynthesis.speak(u);
  };
  say(Math.max(0,Math.min(list.length-1,from===undefined?pos:from)));
}
function tapWord(w,r){ const d=lookup(w), ai=(notes&&notes.vocab||[]).find(v=>v[0]===w); word={jp:w,kana:r||(d&&d.kana)||(ai&&ai[1])||'',en:(d&&d.en)||(ai&&ai[2])||''}; render(); }
function saveWord(){
  if(!word||!word.en) return;
  if(!myWords.some(x=>x.jp===word.jp&&x.level===S.level)){ myWords.push({jp:word.jp,kana:word.kana,r:word.kana,en:word.en,level:S.level}); put('nz-words',myWords); }
  const k=cardKey(word); if(!S.srs[k]) S.srs[k]={ef:2.5,interval:1,reps:1,due:TODAY()}; saveState(); toast('Saved to Review'); word=null; render();
}
const dueBefore=dueCards;
dueCards=()=>{ for(const w of myWords){ const list=VOCAB[w.level]=VOCAB[w.level]||[]; if(!list.some(c=>c.jp===w.jp)) list.push(w); } return dueBefore(); };
function articleView(n){
  const list=sentences(n), lv=levels(n), q=notes&&notes.quiz&&notes.quiz[qi], blocks=[];
  list.forEach(([p,tokens],i)=>{ (blocks[p]=blocks[p]||[]).push(`<span class="${speaking===i?'nw-now':''}">${tokens.map(([t,r])=>/[\u3040-\u30ff\u4e00-\u9faf]/.test(t)?`<span class="nw-w" data-w="${esc(t)}" data-r="${esc(r)}" onclick="tapWord(this.dataset.w,this.dataset.r)">${furi&&r?`<ruby>${esc(t)}<rt>${esc(r)}</rt></ruby>`:esc(t)}</span>`:esc(t)).join('')}</span>`); });
  const text=blocks.map((b,p)=>{const en=notes&&notes.paragraphs[p].en; return `<p>${b.join('')}</p>${practice?'<textarea class="nw-input" rows="2" placeholder="Write your English translation" oninput="(live.items[newsId].tries=live.items[newsId].tries||[])['+p+']=this.value">'+esc((n.tries||[])[p])+'</textarea>':''}${en?(bi&&!practice?`<p class="nw-en" lang="en">${esc(en)}</p>`:`<details class="nw-en"><summary>Check translation</summary>${esc(en)}</details>`):''}`;}).join('');
  const others=live.items.map((a,i)=>[a,i]).filter(([a,i])=>i!==newsId&&!a.own).sort((a,b)=>(b[0].category===n.category)-(a[0].category===n.category)).slice(0,4);
  return `<button class="crumb" onclick="stopAudio();newsId=null;render()">← News</button><div class="nw-hero">${photo(n)}</div>
    <p class="nw-tabs">${btn('Practice translation','practice=!practice;bi=false;render()',practice)} ${btn('Bilingual translation','bi=!bi;practice=false;render()',bi)} ${n.own?'':btn(marks.includes(n.link)?'★ Saved':'☆ Bookmark','markNews()')}</p>
    <h2 class="jp" lang="ja">${esc(n.title)}</h2><p class="nw-meta">${meta(n)}</p>
    <p class="nw-tabs" ${n.own?'hidden':''}>${LV.map(l=>btn(l,`loadNotes('${l}')`,notes&&!notes.easy&&notes.level===l)).join(' ')} ${btn('やさしい N5',"loadNotes('N5',true)",notes&&notes.easy&&notes.level==='N5')} ${btn('やさしい N4',"loadNotes('N4',true)",notes&&notes.easy&&notes.level==='N4')}</p>
    <p><small>${notesMsg||(notes?(notes.easy?'<b>AI simplified</b> version, not the original article. ':`AI notes cover the first ${notes.paragraphs.length} paragraph(s). `)+'AI can make mistakes.':n.own?'Your text is not saved. Tap any word for its meaning.':practice?'Write first, then tap a level to compare with an AI translation.':'Tap a level for furigana, translation and quiz. Tap any word for its meaning.')}</small></p>
    <div class="card passage" lang="ja">${text}</div>
    <p ${n.own?'hidden':''}>${btn('✓ Mark as read','finishNews()',!seenNews.includes(n.link))}</p>
    <div class="card"><div class="nw-share">${lv.share.map(([l,p])=>`<span><i class="nw-lv">${l}</i> ${p}%</span>`).join('')}</div><small>Estimate from words found in the app’s vocabulary lists.</small>
      <p class="nw-source">Source: ${safe(n.link)?`<a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(sourceName(n))} (original)</a>`:esc(sourceName(n))}${n.author?` · ${esc(n.author)}`:''}${isGV(n)?' · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="license noopener">CC BY 3.0</a>':''}${notes?' · Study material adapted by NihongoZen using AI.':''}</p></div>
    ${q?`<div class="card"><h3>Practice ${qi+1}/${notes.quiz.length}</h3><b>${esc(q.q)}</b>${q.options.map((o,j)=>`<button class="nw-opt ${picks[qi]===j?(j===q.answer?'ok':'no'):''}" onclick="picks[qi]=${j};render()">${'ABCD'[j]||j+1}. ${esc(o)}</button>`).join('')}<p>${btn('←','qi=Math.max(0,qi-1);render()')} ${btn('→','qi=Math.min(notes.quiz.length-1,qi+1);render()')}</p></div>`:''}
    ${notes?`<h3>New vocabulary</h3>${(notes.vocab||[]).map(v=>`<div class="card"><b class="jp" lang="ja">${esc(v[0])}</b> <small>${esc(v[1])}</small><p>${esc(v[2])}</p></div>`).join('')}<h3>Grammar</h3>${(notes.grammar||[]).map((g,i)=>`<div class="card"><b lang="ja">${i+1}. ${esc(g[0])}</b><p>${esc(g[1])}</p></div>`).join('')}`:''}
    <h3>For you</h3>${others.map(([a,i])=>card(a,i)).join('')}
    <div class="nw-bar">${word?`<div class="nw-word"><b class="jp">${esc(word.jp)}</b> ${esc(word.kana)}<p>${esc(word.en)||'Meaning not in the app’s vocabulary.'}</p>${word.en?btn('Save to Review','saveWord()',true):''} ${btn('Close','word=null;render()')}</div>`:''}
      ${btn('⏮','playAudio(pos-1)')} ${btn(speaking>=0?'❚❚ Pause':'▶ Play','playAudio()',true)} ${btn('⏭','playAudio(pos+1)')} ${btn(rate+'x','rate=RATES[(RATES.indexOf(rate)+1)%RATES.length];if(speaking>=0)playAudio(pos);else render()')} ${btn('🔁 Repeat','repeat=!repeat;render()',repeat)} ${btn('Furigana','furi=!furi;render()',furi)}<small class="nw-word">Sentence ${pos+1} of ${list.length}</small></div>`;
}
function newsView(mode){
  const saved=mode==='saved'||mode==='history', keep=mode==='history'?hist:marks;
  if(live.state==='idle'&&!live.items[newsId]) setTimeout(loadNews);
  if(live.items[newsId]) return articleView(live.items[newsId]);
  const head=`<p class="nw-refresh">${btn('↻ Refresh','loadNews()')}</p>`;
  if(live.state!=='ok') return head+`<div class="card">${live.state==='error'?`<b>Live News unavailable</b><p>${esc(live.error)}</p>`:'Loading news…'}</div>`;
  let list=live.items.map((a,i)=>[a,i]).filter(([a])=>!a.own);
  if(saved){
    const gone=keep.filter(u=>safe(u)&&!live.items.some(a=>a.link===u));
    list=list.filter(([a])=>keep.includes(a.link)).sort((x,y)=>keep.indexOf(x[0].link)-keep.indexOf(y[0].link));
    return (list.map(([a,i])=>card(a,i)).join('')+gone.map(u=>`<div class="card"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></div>`).join(''))||'<div class="card">Nothing here yet.</div>';
  }
  const q=query.toLowerCase();
  list=list.filter(([a])=>(filter==='All'||levels(a).level===filter)&&(!q||[a.title,a.category,sourceName(a),paras(a).join('')].join(' ').toLowerCase().includes(q)));
  if(oldest) list.reverse();
  return head+`<p class="nw-tabs"><input class="nw-input" type="search" placeholder="Search news, then press Enter" value="${esc(query)}" onchange="query=this.value.trim();render()">${btn(oldest?'Oldest first':'Latest first','oldest=!oldest;render()')}</p><p class="nw-tabs">${['All',...LV].map(l=>btn(l,`filter='${l}';render()`,filter===l)).join(' ')}</p>`+(list.map(([a,i],k)=>card(a,i,!k)).join('')||'<div class="card">No matching article.</div>');
}
const tabRow=(tabs,cur,name)=>`<p class="nw-tabs">${tabs.map(([k,l])=>`<button class="btn ${cur===k?'':'ghost'} small" onclick="stopAudio();${name}='${k}';newsId=null;story=null;render()">${l}</button>`).join(' ')}</p>`;
/* Reading: [text, reading, meaning]; plain strings are not tappable */
const STORIES = [
  {seal:'朝',t:'朝の散歩',sub:'A short morning routine',words:[['毎朝','まいあさ','every morning'],'、',['公園','こうえん','park'],'を',['散歩','さんぽ','a walk'],'します。',['鳥','とり','bird'],'の',['声','こえ','voice'],'が',['聞こえます','きこえます','can be heard'],'。']},
  {seal:'道',t:'駅までの道',sub:'Directions to the station',words:[['この','この','this'],['道','みち','road'],'を',['まっすぐ','まっすぐ','straight'],['行って','いって','go, and'],'、',['銀行','ぎんこう','bank'],'を',['右','みぎ','right'],'に',['曲がります','まがります','turn'],'。']}
];
let story=null;
function showWord(el,i){
  const w=STORIES[story].words[i];
  document.querySelectorAll('.w').forEach(x=>x.classList.toggle('on',x===el));
  $('sheet').hidden=false;
  $('sheet').innerHTML=`<div class="jp">${w[0]}</div><div class="main"><b>${w[2]}</b><div>${w[1]}</div></div><button class="spk" aria-label="Listen" onclick="speak('${w[1]}')">${icon('speaker')}</button>`;
}


function storiesView(){
  if(story===null) return '<p><small>Fictional practice stories, not news.</small></p>'+STORIES.map((s,i)=>`<button class="story" onclick="story=${i};render()"><div class="art">${s.seal}</div><div class="cap"><b>${s.t}</b><small>${s.sub}</small></div></button>`).join('');
  const s=STORIES[story];
  return `<button class="crumb" onclick="story=null;render()">← Stories</button><h2>${s.t}</h2><div class="card passage">${s.words.map((w,i)=>typeof w==='string'?w:`<span class="w" onclick="showWord(this,${i})">${w[0]}</span>`).join('')}</div><div class="sheet" id="sheet" hidden></div>`;
}
const addView=()=>`<div class="card"><input class="nw-input" id="nwTitle" placeholder="Title"><textarea class="nw-input" id="nwPaste" rows="8" placeholder="Paste Japanese text"></textarea>${btn('Read it','addText()',true)}</div>`;
PAGES.news = () => tabRow([['live','Live News'],['saved','Bookmarks'],['history','History'],['add','Add text'],['stories','Practice Stories']],newsTab,'newsTab') + (newsTab==='stories' ? storiesView() : newsTab==='add'&&newsId===null ? addView() : newsView(newsTab));
const readingBefore = PAGES.reading;
PAGES.reading = (...a) => tabRow([['books','Books'],['news','Live News'],['saved','Bookmarks']],readTab,'readTab') + (readTab==='books' ? readingBefore(...a) : newsView(readTab));
const goBeforeNews = go;
go = function(sec){ stopAudio(); newsId=null; story=null; readTab='books'; return goBeforeNews(sec); };
