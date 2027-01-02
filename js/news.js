/* Live News: one system, used by the sidebar page and the Reading tab. Nothing from the feed is saved. */
let newsId=null, newsTab='live', readTab='books';
const live={items:[],state:'idle',error:''};
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const onNews=()=>S.section==='news'||(S.section==='reading'&&readTab==='news');
async function loadNews(){
  if(live.state==='loading') return;
  live.state='loading'; if(onNews()) render();
  try{
    const r=await fetch('/api/news',{cache:'no-store'}), d=await r.json();
    if(!r.ok) throw new Error(d.error||'Feed error');
    live.items=d; live.state=d.length?'ok':'error'; live.error='Feed returned no articles.';
  }catch(e){ live.items=[]; live.state='error'; live.error=e instanceof SyntaxError||e instanceof TypeError?'News server is not reachable.':e.message; }
  if(onNews()) render();
}
let notes=null, notesMsg='', bi=false, furi=true, picks={};
let marks=[]; try{ const m=JSON.parse(localStorage.getItem('nz-marks')); if(Array.isArray(m)) marks=m.filter(x=>/^https?:/.test(x)); }catch(e){}
function openNews(i){ newsId=i; notes=null; notesMsg=''; picks={}; render(); scrollTo(0,0); }
function markNews(){ const u=live.items[newsId].link; marks=marks.includes(u)?marks.filter(x=>x!==u):[...marks,u]; try{localStorage.setItem('nz-marks',JSON.stringify(marks));}catch(e){} render(); }
async function loadNotes(level){
  const item=live.items[newsId]; S.level=level; notes=null; picks={}; notesMsg='Making study notes…'; render();
  let got=null, msg='';
  try{ const r=await fetch('/api/learn?'+new URLSearchParams({link:item.link,level}),{cache:'no-store'}), d=await r.json();
    if(!r.ok) throw new Error(d.error); got={...d,level}; }
  catch(e){ msg='Study notes unavailable: '+(e.message||'server not reachable'); }
  if(live.items[newsId]!==item||!onNews()) return;
  notes=got; notesMsg=msg; render();
}
const ruby=r=>r.map(([t,y])=>furi&&y?`<ruby>${esc(t)}<rt>${esc(y)}</rt></ruby>`:esc(t)).join('');
const paras=n=>n.paragraphs&&n.paragraphs.length?n.paragraphs:[n.summary];
function studyView(n){
  const ps=notes?notes.paragraphs:paras(n).map(p=>({ruby:[[p,'']],en:''}));
  const btn=(label,act,on)=>`<button class="btn ${on?'':'ghost'} small" onclick="${act}">${label}</button>`;
  return `<p class="nw-tabs">${['N5','N4','N3','N2','N1'].map(l=>btn(l,`loadNotes('${l}')`,notes&&notes.level===l)).join(' ')}</p>
    <p><small>${notesMsg||(notes?`Article level (AI estimate): ${esc(notes.articleLevel)}. Notes cover the first ${ps.length} paragraph(s); AI can make mistakes.`:'Tap a level for furigana, translation, vocabulary, grammar and quiz.')}</small></p>
    <p class="nw-tabs">${btn('Bilingual','bi=!bi;render()',bi)} ${btn('Furigana','furi=!furi;render()',furi)} ${btn('▶ Listen',"speak(paras(live.items[newsId]).join(''))")} ${btn(marks.includes(n.link)?'Bookmarked':'Bookmark','markNews()')}</p>
    <div class="card passage" lang="ja">${ps.map(p=>`<p>${ruby(p.ruby)}</p>${p.en?(bi?`<p lang="en" class="nw-en">${esc(p.en)}</p>`:`<details class="nw-en"><summary>Check translation</summary>${esc(p.en)}</details>`):''}`).join('')}</div>
    ${notes?`<div class="card"><h3>Vocabulary</h3>${(notes.vocab||[]).map(v=>`<p><b lang="ja">${esc(v[0])}</b> (${esc(v[1])}): ${esc(v[2])}</p>`).join('')}<h3>Grammar</h3>${(notes.grammar||[]).map(g=>`<p><b lang="ja">${esc(g[0])}</b>: ${esc(g[1])}</p>`).join('')}</div>
    ${(notes.quiz||[]).map((q,i)=>`<div class="card"><b>${esc(q.q)}</b>${q.options.map((o,j)=>`<p>${btn(esc(o),`picks[${i}]=${j};render()`,picks[i]===j)} ${picks[i]===j?(j===q.answer?'✓':'✗'):''}</p>`).join('')}</div>`).join('')}`:''}`;
}
const photo=n=>n.image?`<img src="${esc(n.image)}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'noimg',textContent:'Photo unavailable'}))">`:'<div class="noimg">No photo in feed</div>';
const isGV=n=>{try{const h=new URL(n.link).hostname;return h==='globalvoices.org'||h.endsWith('.globalvoices.org');}catch(e){return false;}};
const sourceName=n=>{if(isGV(n)) return 'Global Voices';try{return new URL(n.link).hostname.replace(/^www\./,'');}catch(e){return 'Unknown source';}};
const credit=n=>sourceName(n)+(isGV(n)?' · CC BY 3.0':'');
/* whole article (all paragraphs, else summary) at about 250 Japanese characters a minute for learners */
const readTime=n=>{const len=(paras(n).join('')||'').replace(/\s/g,'').length;return len?`${Math.max(1,Math.ceil(len/250))} min`:'';};
const attribution=n=>`<p class="nw-source">Source: ${/^https?:/.test(n.link)?`<a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(sourceName(n))} (original article)</a>`:esc(sourceName(n))}${n.author?` · Author: ${esc(n.author)}`:''}${isGV(n)?' · Licence: <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="license noopener">CC BY 3.0</a>':''}${notes?' · Furigana, translation and study notes added by NihongoZen using AI.':''}</p>`;
const meta=n=>[n.category,n.author,n.date&&!isNaN(new Date(n.date))?new Date(n.date).toLocaleDateString():'',readTime(n)].filter(Boolean).map(esc).join(' · ');
function newsView(){
  if(live.state==='idle') setTimeout(loadNews);
  const n=live.items[newsId];
  if(n) return `<button class="crumb" onclick="newsId=null;render()">← News</button>
    <div class="nw-hero">${photo(n)}</div><h2 class="jp" lang="ja">${esc(n.title)}</h2><p class="nw-meta">${meta(n)}</p>
    ${studyView(n)}
    ${attribution(n)}`;
  const head=`<p class="nw-refresh"><button class="btn ghost small" onclick="loadNews()">↻ Refresh</button></p>`;
  if(live.state!=='ok') return head+`<div class="card">${live.state==='error'?`<b>Live News unavailable</b><p>${esc(live.error)}</p>`:'Loading news…'}</div>`;
  return head+live.items.map((a,i)=>`<button class="nw ${i?'':'featured'}" onclick="openNews(${i})">${photo(a)}<span><b class="jp" lang="ja">${esc(a.title)}</b><small>${meta(a)}</small><small class="nw-credit">${esc(credit(a))}</small></span></button>`).join('');
}
const tabRow=(list,cur,name)=>`<p class="nw-tabs">${list.map(([k,l])=>`<button class="btn ${cur===k?'':'ghost'} small" onclick="${name}='${k}';newsId=null;story=null;render()">${l}</button>`).join(' ')}</p>`;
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
PAGES.news = () => tabRow([['live','Live News'],['stories','Practice Stories']],newsTab,'newsTab') + (newsTab==='stories' ? storiesView() : newsView());
const readingBefore = PAGES.reading;
PAGES.reading = (...a) => tabRow([['books','Books'],['news','Live News']],readTab,'readTab') + (readTab==='news' ? newsView() : readingBefore(...a));
const goBeforeNews = go;
go = function(sec){ newsId=null; story=null; readTab='books'; return goBeforeNews(sec); };
