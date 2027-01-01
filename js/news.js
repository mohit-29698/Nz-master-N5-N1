/* Live News + tappable Stories (from preview v9). Load after app.js. */
/* ══════════ LIVE NEWS (sample data until a server is connected) ══════════ */
const T = t => t.split(' ').map(x=>x.split('|'));  // word|reading
const NEWS = [
 {id:'lib',lv:'N4',cat:'Community',art:'本',t:'図書館の新しいサービス',
  lines:[[T('東京|とうきょう の 図書館|としょかん で、 新|あたら しいサービスが 始|はじ まりました。'),'A new service has started at a library in Tokyo.'],[T('本|ほん を 駅|えき で 返|かえ すことができます。'),'You can return books at the station.']],
  words:[['図書館','としょかん','library'],['返す','かえす','to return']],gr:'〜ことができます: can do.',q:'Where can you return books?',o:['At a school','At the station','At a shop'],a:1},
 {id:'park',lv:'N5',cat:'Life',art:'花',t:'公園に花がさきました',
  lines:[[T('公園|こうえん に 花|はな がさきました。'),'Flowers have bloomed in the park.'],[T('とてもきれいです。'),'They are very pretty.']],
  words:[['公園','こうえん','park'],['花','はな','flower']],gr:'〜ました: polite past.',q:'What bloomed?',o:['Flowers','Trees','Grass'],a:0},
 {id:'bus',lv:'N3',cat:'Transport',art:'車',t:'町で無料バスの実験',
  lines:[[T('町|まち は 来月|らいげつ から、 無料|むりょう バスの 実験|じっけん を 行|おこな うことにしました。'),'The town has decided to trial a free bus from next month.'],[T('利用者|りようしゃ が 増|ふ えるかどうかを 調|しら べます。'),'It will check whether the number of users increases.']],
  words:[['無料','むりょう','free of charge'],['実験','じっけん','trial, experiment']],gr:'〜ことにする: decide to do. 〜かどうか: whether or not.',q:'What will the town check?',o:['Bus fares','Road repairs','Whether users increase'],a:2}
];
let newsId=null, newsLv='All', newsBi=false, marks=[];
try{ const m=JSON.parse(localStorage.getItem('nz-marks')); if(Array.isArray(m)) marks=m; }catch(e){}
function mark(id){ marks=marks.includes(id)?marks.filter(x=>x!==id):[...marks,id]; try{localStorage.setItem('nz-marks',JSON.stringify(marks));}catch(e){} render(); }
const plain = n => n.lines.map(l=>l[0].map(x=>x[0]).join('')).join('');
const meta = n => `<span class="pill">${n.lv}</span> <small>${n.cat} · Sample · 1 min</small>`;
let live=null, liveMsg='';
const escNews = t => String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
async function loadNews(){
  live=[]; liveMsg='Loading…';
  try{ const r=await fetch('/api/news'); const d=await r.json(); if(!r.ok) throw 0; live=d; liveMsg=d.length?'':'No news in this feed.'; }
  catch(e){ liveMsg='Live feed unavailable. Samples are shown below.'; }
  if(S.section==='news') render();
}
function liveBlock(){
  if(live===null) setTimeout(()=>live===null&&loadNews());
  return `<p><small>${liveMsg}</small> <button class="btn ghost small" onclick="loadNews();render()">Refresh</button></p>`+(live||[]).map(x=>`<div class="card" style="margin-bottom:10px"><b class="jp">${escNews(x.title)}</b><br><small>${escNews(x.date)}</small><p class="jp">${escNews(x.summary)}</p>${/^https?:\/\//.test(x.link)?`<a href="${escNews(x.link)}" target="_blank" rel="noopener">Read at source</a>`:''}</div>`).join('');
}
function newsView(){
  const n=NEWS.find(x=>x.id===newsId);
  if(n) return `<button class="crumb" onclick="newsId=null;render()">← Live News</button>
   <div class="story"><div class="art">${n.art}</div><div class="cap"><b class="jp">${n.t}</b><br>${meta(n)}<small>Source: NihongoZen sample (fictional)</small></div></div>
   <p><button class="btn ghost small" onclick="newsBi=!newsBi;render()">${newsBi?'Practice translation':'Bilingual'}</button>
   <button class="btn ghost small" onclick="toggleSet('furigana')">Furigana</button>
   <button class="btn small" onclick="speak(plain(NEWS.find(x=>x.id===newsId)))">Listen</button>
   <button class="btn ghost small" onclick="mark('${n.id}')">${marks.includes(n.id)?'Bookmarked':'Bookmark'}</button></p>
   <div class="card" style="margin-bottom:12px">${n.lines.map(l=>`<p class="jp" style="font-size:20px;line-height:2.1;margin:0">${l[0].map(x=>fur(x[0],x[1])).join('')}</p>${newsBi?`<p>${l[1]}</p>`:`<details style="margin-bottom:12px"><summary>Check translation</summary>${l[1]}</details>`}`).join('')}</div>
   <div class="card" style="margin-bottom:12px"><h3>Vocabulary</h3>${n.words.map(w=>`<p><span class="jp">${w[0]}</span> (${w[1]}): ${w[2]}</p>`).join('')}<h3>Grammar</h3><p>${n.gr}</p></div>
   <div class="card"><h3>${n.q}</h3>${n.o.map((o,i)=>`<button class="btn ghost small" style="margin:4px 4px 0 0" onclick="toast('${i===n.a?'Correct':'Try again'}')">${o}</button>`).join('')}</div>`;
  const list=NEWS.filter(x=>newsLv==='All'||x.lv===newsLv), [f,...rest]=list;
  return `<div class="page-h"><div><h1>Live News</h1><p>Live headlines, then fictional practice samples.</p></div></div>
   ${liveBlock()}<h3>Practice samples</h3>
   <p>${['All','N5','N4','N3','N2','N1'].map(l=>`<button class="btn ${l===newsLv?'':'ghost'} small" onclick="newsLv='${l}';render()">${l}</button>`).join(' ')}</p>
   ${f?`<button class="story" onclick="newsId='${f.id}';render()"><div class="art" style="height:150px">${f.art}</div><div class="cap"><b class="jp" style="font-size:18px">${f.t}</b><br>${meta(f)}</div></button>`:'<div class="card">No samples at this level yet.</div>'}
   ${rest.map(x=>`<div class="row click" onclick="newsId='${x.id}';render()"><div class="chip" style="background:#3B8EA5">${x.art}</div><div class="main"><b class="jp">${x.t}</b><br>${meta(x)}</div></div>`).join('')}`;
}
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


let newsTab='live';
const newsTabs = () => `<p style="margin-bottom:14px">${[['live','Live News'],['stories','Stories']].map(([k,l])=>`<button class="btn ${newsTab===k?'':'ghost'} small" onclick="newsTab='${k}';newsId=null;story=null;render()">${l}</button>`).join(' ')}</p>`;
function storiesView(){
  if(story===null) return STORIES.map((st,i)=>`<button class="story" onclick="story=${i};render()"><div class="art">${st.seal}</div><div class="cap"><b>${st.t}</b><small>${st.sub}</small></div></button>`).join('');
  const st=STORIES[story];
  return `<button class="crumb" onclick="story=null;render()">← Stories</button><h2>${st.t}</h2><p>Kisi bhi word par tap kijiye</p>
    <div class="card passage">${st.words.map((w,i)=>typeof w==='string'?w:`<span class="w" onclick="showWord(this,${i})">${w[0]}</span>`).join('')}</div>
    <div class="sheet" id="sheet" hidden></div>`;
}
PAGES.news = () => newsTabs() + (newsTab==='stories' ? storiesView() : newsView());
const goBeforeNews = go;
go = function(sec){ newsId=null; story=null; return goBeforeNews(sec); };
