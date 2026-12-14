/* NihongoZen app logic (js/preview-app.js). Moved out of index.html. */

/* ══════════ SAMPLE DATA (preview only; real data comes from the project) ══════════ */
const LEVELS = {N5:{name:'Beginner',pct:70},N4:{name:'Basic',pct:42},N3:{name:'Intermediate',pct:12},N2:{name:'Upper',pct:0},N1:{name:'Advanced',pct:0}};
const CHAPTERS = {N5:4,N4:3,N3:2,N2:1,N1:1};
const CH_NAMES = ['日常 Daily life','旅行 Travel','仕事 Work','社会 Society'];
const VOCAB = {
  N5:[{jp:'水',r:'みず',en:'water'},{jp:'学校',r:'がっこう',en:'school'},{jp:'大きい',r:'おおきい',en:'big'}],
  N4:[{jp:'起きる',r:'おきる',en:'to wake up'},{jp:'食べる',r:'たべる',en:'to eat'},{jp:'準備',r:'じゅんび',en:'preparation'},{jp:'経験',r:'けいけん',en:'experience'}],
  N3:[{jp:'意見',r:'いけん',en:'opinion'},{jp:'説明',r:'せつめい',en:'explanation'}],
  N2:[{jp:'採用',r:'さいよう',en:'adoption, hiring'}],
  N1:[{jp:'曖昧',r:'あいまい',en:'vague, ambiguous'}]
};
const KANJI = {
  N5:[{k:'山',on:'サン',kun:'やま',en:'mountain'},{k:'日',on:'ニチ',kun:'ひ',en:'sun, day'},{k:'水',on:'スイ',kun:'みず',en:'water'}],
  N4:[{k:'起',on:'キ',kun:'お(きる)',en:'rise, get up'},{k:'準',on:'ジュン',kun:'—',en:'standard, prepare'},{k:'経',on:'ケイ',kun:'へ(る)',en:'pass through'}],
  N3:[{k:'意',on:'イ',kun:'—',en:'meaning, mind'}],
  N2:[{k:'採',on:'サイ',kun:'と(る)',en:'pick, adopt'}],
  N1:[{k:'曖',on:'アイ',kun:'—',en:'obscure'}]
};
const GRAMMAR = {
  N5:[{p:'〜です',en:'polite copula (is/am/are)'},{p:'〜ません',en:'polite negative'}],
  N4:[{p:'〜てから',en:'after doing ~'},{p:'〜ながら',en:'while doing ~'}],
  N3:[{p:'〜ようになる',en:'come to be able to'}],
  N2:[{p:'〜にもかかわらず',en:'despite ~'}],
  N1:[{p:'〜ずにはいられない',en:'cannot help but ~'}]
};
const HIRA = [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o'],['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko'],['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so'],['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to'],['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no'],['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho'],['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo'],['や','ya'],['ゆ','yu'],['よ','yo'],['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro'],['わ','wa'],['を','wo'],['ん','n']];
const KATA = [['ア','a'],['イ','i'],['ウ','u'],['エ','e'],['オ','o'],['カ','ka'],['キ','ki'],['ク','ku'],['ケ','ke'],['コ','ko'],['サ','sa'],['シ','shi'],['ス','su'],['セ','se'],['ソ','so'],['タ','ta'],['チ','chi'],['ツ','tsu'],['テ','te'],['ト','to'],['ナ','na'],['ニ','ni'],['ヌ','nu'],['ネ','ne'],['ノ','no'],['ハ','ha'],['ヒ','hi'],['フ','fu'],['ヘ','he'],['ホ','ho'],['マ','ma'],['ミ','mi'],['ム','mu'],['メ','me'],['モ','mo'],['ヤ','ya'],['ユ','yu'],['ヨ','yo'],['ラ','ra'],['リ','ri'],['ル','ru'],['レ','re'],['ロ','ro'],['ワ','wa'],['ヲ','wo'],['ン','n']];
const RECORDINGS = [{t:'食べる — pronunciation',d:'Today, 09:14 · 0:08'},{t:'Chapter 1 · sentence practice',d:'Yesterday · 1:42'},{t:'Listening 01 · shadowing',d:'Dec 9 · 2:10'}];
const SRS_DUE = [{jp:'起きる',r:'おきる',en:'to wake up'},{jp:'食べる',r:'たべる',en:'to eat'},{jp:'準備',r:'じゅんび',en:'preparation'}];
const MOCK_Q = [
  {q:'「学校」の読み方は？',opts:['がっこう','がくこう','がっこ','がくこ'],a:0},
  {q:'「食べる」の意味は？',opts:['to drink','to eat','to sleep','to walk'],a:1},
  {q:'「〜ながら」の意味は？',opts:['after doing','before doing','while doing','because'],a:2},
  {q:'「起」の訓読みは？',opts:['お(きる)','た(つ)','み(る)','き(く)'],a:0},
  {q:'「大きい」の反対語は？',opts:['高い','小さい','重い','長い'],a:1}
];
const BADGES = [
  {n:'First step',d:'Finish onboarding',i:'🌱',on:true},{n:'7-day streak',d:'Study 7 days in a row',i:'🔥',on:true},
  {n:'100 words',d:'Learn 100 words',i:'📚',on:true},{n:'Kana master',d:'Score 90%+ in Kana quiz',i:'あ',on:false},
  {n:'Kanji hunter',d:'Score 90%+ in Kanji quiz',i:'漢',on:false},{n:'Mock tester',d:'Pass a mock test',i:'試',on:false}
];

/* ══════════ STATE ══════════ */
let S = {
  level:'N4', section:'home', openChapter:null, onboarded:false, obStep:0,
  goal:20, done:14, furigana:true, romaji:false, theme:'light', lang:'en', haptic:true, guide:false,
  hf:false, voice:true, autoplay:true, notif:true, reminder:'20:00', speed:'Normal', offline:false,
  kanaStats:{played:0,correct:0}, kanjiStats:{played:0,correct:0},
  srs:{}, mistakes:[], sound:true, reduceMotion:false, contrast:false, fontScale:1, plan:'free', freezes:1, weekly:{},  player:{speed:1,a:null,b:null,loop:false,pos:0,playing:false}, quiz:null, fcIdx:0, fcFlip:false, srsIdx:0, srsFlip:false, hfIdx:0, mock:null, padCtx:null
};
const $ = id => document.getElementById(id);
const SAVE_KEYS=['level','goal','done','furigana','romaji','theme','lang','haptic','guide','voice','autoplay','notif','reminder','speed','offline','kanaStats','kanjiStats','onboarded','srs','mistakes','sound','reduceMotion','contrast','fontScale','plan','freezes','weekly'];
function loadState(){ try{ const d=JSON.parse(localStorage.getItem('nz-v4')||'{}'); SAVE_KEYS.forEach(k=>{ if(k in d) S[k]=d[k]; }); }catch(e){} }
function saveState(){ try{ const d={}; SAVE_KEYS.forEach(k=>d[k]=S[k]); localStorage.setItem('nz-v4',JSON.stringify(d)); }catch(e){} }

/* ══════════ ICONS (SVG, no emoji) ══════════ */
const P = {
  pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  speaker:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8a5 5 0 0 1 0 8"/>',
  check:'<path d="M5 12l5 5L20 7"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  play:'<path d="M7 5l12 7-12 7z"/>', next:'<path d="M5 5l10 7-10 7zM19 5v14"/>', repeat:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
  refresh:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>', timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  flame:'<path d="M12 3s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-5 1-8z"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/>',
  pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>', eraser:'<path d="M7 21h13M5 14l7-7 6 6-5 5H8z"/>',
  wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M9 16a6 6 0 0 1 6 0M12 20h.01"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  vibrate:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 8v8M21 8v8"/>',
  download:'<path d="M12 4v12M6 11l6 6 6-6M4 20h16"/>', shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  crown:'<path d="M3 9l4 4 5-7 5 7 4-4-2 11H5z"/>', target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 17h.01"/>'
};
const icon = (n, cls='') => `<svg class="ic ${cls}" viewBox="0 0 24 24">${P[n]||''}</svg>`;

/* ══════════ HELPERS ══════════ */
const fur = (jp, r) => S.furigana && r ? `<ruby>${jp}<rt style="font-size:11px;color:var(--muted)">${r}</rt></ruby>` : jp;
const pill = () => `<span class="pill">${S.level}</span>`;
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const speak = t => { try{ const u=new SpeechSynthesisUtterance(t); u.lang='ja-JP'; u.rate={Slow:.7,Normal:1,Fast:1.25}[S.speed]||1; speechSynthesis.speak(u);}catch(e){} toast('🔊 '+t); };
let tt; function toast(m){ const t=$('toast'); t.textContent=m; t.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('show'),1800); }
function haptic(){ if(S.haptic && navigator.vibrate) navigator.vibrate(18); }
function openModal(html){ $('modalBody').innerHTML=html; $('modal').classList.add('open'); }
function closeModal(){ $('modal').classList.remove('open'); }
function pctDone(){ return Math.min(100, Math.round(S.done/S.goal*100)); }
function ring(p){ const r=40,c=2*Math.PI*r; return `<div class="ring"><svg width="96" height="96"><circle cx="48" cy="48" r="${r}" stroke="rgba(127,127,127,.25)" stroke-width="8" fill="none"/><circle cx="48" cy="48" r="${r}" stroke="var(--gold)" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p/100)}"/></svg><span>${p}%</span></div>`; }

/* ══════════ PAGES ══════════ */
const PAGES = {};
const TODAY = () => Math.floor(Date.now()/86400000);
const cardKey = c => c.jp+'|'+S.level;
function srsCard(c){ return S.srs[cardKey(c)] || {ef:2.5,interval:0,reps:0,due:0}; }
function dueCards(){ const t=TODAY(); return (VOCAB[S.level]||[]).filter(c=>srsCard(c).due<=t); }
function srsGrade(c,q){            // SM-2: q = 0 (again) .. 5 (easy)
  let {ef,interval,reps}=srsCard(c);
  if(q<3){ reps=0; interval=1; }
  else { reps+=1; interval = reps===1?1 : reps===2?3 : Math.round(interval*ef);
         ef=Math.max(1.3, ef+(0.1-(5-q)*(0.08+(5-q)*0.02))); }
  S.srs[cardKey(c)]={ef,interval,reps,due:TODAY()+interval};
}

PAGES.home = () => `
  <div class="page-h"><div><h1>Konnichiwa, Mk 👋</h1><p>Your daily plan is ready.</p></div><span class="tag">🔥 12 day streak</span></div>
  <div class="lvls" style="margin-bottom:18px">${Object.keys(LEVELS).map(lv=>`<div class="lvl ${lv===S.level?'on':''}" onclick="setLevel('${lv}')"><b>${lv}</b><small>${LEVELS[lv].name}</small></div>`).join('')}</div>
  <div class="hero">
    <div class="txt">
      <h2>Your ${S.level} journey</h2>
      <p>Vocabulary, kanji, grammar, reading and listening for ${S.level} only.</p>
      <div class="bar"><i style="width:${LEVELS[S.level].pct}%"></i></div>
      <div style="font-size:12px;opacity:.8">${LEVELS[S.level].pct}% of ${S.level} complete</div>
      <div style="margin-top:16px"><button class="btn" onclick="go('srs')">${icon('refresh')} Start today's review (${dueCards().length})</button></div>
    </div>
    <div style="text-align:center;position:relative;z-index:1">${ring(pctDone())}<div style="font-size:12px;opacity:.85;margin-top:6px">Daily goal ${S.done}/${S.goal} min</div></div>
  </div>
  <div class="grid">
    ${tile('srs','復','Review (SRS)',`${dueCards().length} cards due today`,'#D8452B')}
    ${tile('vocab','語','Vocabulary',`${(VOCAB[S.level]||[]).length} words · chapters & audio`,'#3B8EA5')}
    ${tile('kana','あ','Kana','Charts & quiz','#4F9D69')}
    ${tile('kanji','漢','Kanji','Reading, writing & quiz','#C4572E')}
    ${tile('grammar','文','Grammar',`${(GRAMMAR[S.level]||[]).length} patterns`,'#D89B2B')}
    ${tile('listening','聴','Listening','Audio drills','#7A4B9C')}
    ${tile('reading','読','Reading','Short passages','#2E3A66')}
    ${tile('handsfree','耳','Hands-free','Learn without the screen','#2E3A66')}
  </div>`;

function tile(sec,ic_,title,desc,color){
  return `<div class="card click" onclick="go('${sec}')"><div class="chip" style="background:${color};margin-bottom:12px">${ic_}</div><b style="font-size:15px">${title}</b><div style="font-size:12.5px;color:var(--muted);margin-top:3px">${desc}</div></div>`;
}

PAGES.vocab = () => {
  if(S.openChapter!==null){
    const w = VOCAB[S.level]||[];
    return `<button class="crumb" onclick="S.openChapter=null;render()">← Chapters</button>
      <div class="page-h"><div><h1>Chapter ${S.openChapter} · ${S.level}</h1><p>Tap a word for its meaning · 🔊 hear it · flashcards below</p></div>
        <button class="btn ghost small" onclick="S.section='flash';render()">${icon('refresh')} Flashcards</button></div>
      <div class="list">${w.map(x=>`
        <div class="row click" onclick="this.classList.toggle('open')">
          <div class="jp">${fur(x.jp,x.r)}<span class="romaji">${x.r}</span></div>
          <div class="main"><b>${x.en}</b><span>${x.r}</span><div class="reveal">Example: ${x.jp} used in everyday ${S.level} conversation.</div></div>
          <button class="spk" onclick="event.stopPropagation();speak('${x.r}')">${icon('speaker')}</button>
        </div>`).join('') || '<div class="empty">No words in this chapter yet.</div>'}
      </div>`;
  }
  const n = CHAPTERS[S.level];
  return `<div class="page-h"><div><h1>Vocabulary ${pill()}</h1><p>Only ${S.level} chapters are shown</p></div></div>
    <div class="list">${Array.from({length:n},(_,i)=>`
      <div class="row click" onclick="S.openChapter=${i+1};render()">
        <div class="chip" style="background:#3B8EA5">${i+1}</div>
        <div class="main"><b>Chapter ${i+1}</b><span>${CH_NAMES[i]||'—'} · ${(VOCAB[S.level]||[]).length} words</span></div>
        <span class="prog">${i===0?'8/24':'0/20'}</span>
      </div>`).join('')}
    </div>`;
};

PAGES.flash = () => {
  const w = VOCAB[S.level]||[]; if(!w.length) return '<div class="empty">No cards for this level.</div>';
  const x = w[S.fcIdx % w.length];
  return `<button class="crumb" onclick="S.section='vocab';render()">← Back to chapter</button>
    <div class="page-h"><div><h1>Flashcards ${pill()}</h1><p>Card ${(S.fcIdx%w.length)+1} of ${w.length}</p></div></div>
    <div class="fc ${S.fcFlip?'flip':''}" onclick="S.fcFlip=!S.fcFlip;render()">
      <div class="fc-in"><div class="fc-f"><div><div class="jp" style="font-size:54px">${x.jp}</div><div style="font-size:12px;color:var(--muted);margin-top:8px">Tap to reveal</div></div></div>
      <div class="fc-b"><div><div style="font-size:22px;font-weight:700">${x.en}</div><div style="font-size:14px;opacity:.8;margin-top:6px">${x.r}</div></div></div></div>
    </div>
    <div style="display:flex;gap:10px;justify-content:center;margin-top:22px;flex-wrap:wrap">
      <button class="btn ghost" onclick="S.fcIdx--;S.fcFlip=false;render()">← Prev</button>
      <button class="btn ghost" onclick="speak('${x.r}')">${icon('speaker')} Hear</button>
      <button class="btn" onclick="S.fcIdx++;S.fcFlip=false;tick(1);render()">Next →</button>
    </div>`;
};

PAGES.srs = () => {
  if(!dueCards().length) return `<div class="page-h"><div><h1>Review</h1></div></div><div class="empty">${icon('check','xl')}<br>All caught up for today.</div>`;
  const x = SRS_DUE[S.srsIdx];
  if(!x) return `<div class="page-h"><div><h1>Review done</h1><p>Great work. Next review tomorrow.</p></div></div>
    <div class="empty"><button class="btn" onclick="S.srsIdx=0;S.srsFlip=false;render()">Review again</button></div>`;
  return `<div class="page-h"><div><h1>Review (SRS)</h1><p>${dueCards().length-S.srsIdx} cards left · spaced repetition</p></div></div>
    <div class="fc ${S.srsFlip?'flip':''}" onclick="S.srsFlip=!S.srsFlip;render()"><div class="fc-in">
      <div class="fc-f"><div><div class="jp" style="font-size:54px">${x.jp}</div><div style="font-size:12px;color:var(--muted);margin-top:8px">Tap to see answer</div></div></div>
      <div class="fc-b"><div><div style="font-size:22px;font-weight:700">${x.en}</div><div style="font-size:14px;opacity:.8">${x.r}</div></div></div></div></div>
    <div class="grid2" style="max-width:380px;margin:22px auto 0">
      <button class="btn bad" onclick="srsAns()">Again</button>
      <button class="btn ok" onclick="srsAns()">Good</button>
    </div>
    <p style="text-align:center;font-size:12px;color:var(--muted);margin-top:12px">Rate honestly. Hard words come back sooner.</p>`;
};
function srsAns(){ S.srsIdx++; S.srsFlip=false; tick(1); render(); }

PAGES.kana = () => `
  <div class="page-h"><div><h1>Kana</h1><p>Tap a character to hear it</p></div>
    <button class="btn" onclick="openKanaQuiz()">${icon('bolt')} Kana Quiz</button></div>
  <h3 style="font-size:13px;color:var(--muted);margin:4px 0 10px">Hiragana</h3>
  <div class="kana-grid">${HIRA.map(([c,r])=>`<div class="kana" onclick="speak('${c}')">${c}<small>${r}</small></div>`).join('')}</div>
  <h3 style="font-size:13px;color:var(--muted);margin:22px 0 10px">Katakana</h3>
  <div class="kana-grid">${KATA.map(([c,r])=>`<div class="kana" onclick="speak('${c}')">${c}<small>${r}</small></div>`).join('')}</div>
  <div class="card" style="margin-top:18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:200px"><b>Kana score</b><div style="font-size:13px;color:var(--muted)">${S.kanaStats.correct}/${S.kanaStats.played} correct overall</div></div>
    <span class="tag">${S.kanaStats.played?Math.round(S.kanaStats.correct/S.kanaStats.played*100):0}%</span>
  </div>`;

function kanjiSay(k){
  const pick = (v) => String(v||'').split(/[・,、\s]/)[0].split('(')[0].replace(/[-.]/g,'');
  const kun = (k.kun && k.kun !== '—') ? pick(k.kun) : '';
  return (kun || pick(k.on) || k.k).replace(/'/g,'');
}
PAGES.kanji = () => `
  <div class="page-h"><div><h1>Kanji ${pill()}</h1><p>Reading, writing and quiz for ${S.level}</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="openKanjiQuiz()">${icon('target')} Kanji Quiz</button><button class="btn ghost" onclick="S.section='writing';render()">${icon('pen')} Writing</button></div></div>
  <div class="list">${(KANJI[S.level]||[]).map(k=>`
    <div class="row click" onclick="speak('${kanjiSay(k)}')">
      <div class="chip" style="width:58px;height:58px;font-size:32px;border-radius:16px;background:var(--ink);color:var(--paper)">${k.k}</div>
      <div class="main"><b>${k.en}</b><span>On: ${k.on} · Kun: ${k.kun}${k.strokes?' · '+k.strokes+' strokes':''}</span></div>
      <span class="tag">${S.level}</span>
    </div>`).join('') || '<div class="empty">No kanji for this level yet.</div>'}
  </div>
  <div class="card" style="margin-top:18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:200px"><b>Kanji score</b><div style="font-size:13px;color:var(--muted)">${S.kanjiStats.correct}/${S.kanjiStats.played} correct overall</div></div>
    <span class="tag">${S.kanjiStats.played?Math.round(S.kanjiStats.correct/S.kanjiStats.played*100):0}%</span>
  </div>`;

PAGES.writing = () => `
  <button class="crumb" onclick="S.section='kanji';render()">← Kanji</button>
  <div class="page-h"><div><h1>Writing practice</h1><p>Draw the kanji with your finger or mouse. Turn on the guide if you need help.</p></div>
    <label class="tag" style="cursor:pointer;display:inline-flex;gap:6px;align-items:center"><input type="checkbox" ${S.guide?'checked':''} onchange="S.guide=this.checked;document.body.classList.toggle('show-guide',this.checked)"> Show guide</label></div>
  <div class="pad" id="pad"><div class="guide">${(KANJI[S.level]||[{k:'山'}])[0].k}</div><canvas id="cv"></canvas></div>
  <div style="display:flex;gap:10px;justify-content:center;margin-top:18px;flex-wrap:wrap">
    <button class="btn ghost" onclick="clearPad()">${icon('eraser')} Clear</button>
    <button class="btn" onclick="toast('Stroke check needs the kanji data file (see notes)')">${icon('check')} Check</button>
  </div>
  <p style="text-align:center;font-size:12px;color:var(--muted);margin-top:12px">Stroke-order scoring needs the project's stroke data. The preview only shows the drawing pad.</p>`;

PAGES.grammar = () => `
  <div class="page-h"><div><h1>Grammar ${pill()}</h1><p>${S.level} patterns with examples</p></div></div>
  <div class="list">${(GRAMMAR[S.level]||[]).map(g=>`
    <div class="row click" onclick="this.classList.toggle('open')">
      <div class="jp" style="min-width:170px">${g.p}</div>
      <div class="main"><b>${g.en}</b><div class="reveal">Example sentence and usage notes appear here.</div></div>
    </div>`).join('')}</div>`;

PAGES.reading = () => `
  <div class="page-h"><div><h1>Reading ${pill()}</h1><p>Short passages at ${S.level}</p></div></div>
  <div class="list">
    <div class="row click" onclick="toast('Opening passage (preview)')"><div class="chip" style="background:#2E3A66">朝</div><div class="main"><b>朝の散歩</b><span>A short morning routine · 3 min</span></div><span class="tag">${S.level}</span></div>
    <div class="row click" onclick="toast('Opening passage (preview)')"><div class="chip" style="background:#2E3A66">道</div><div class="main"><b>駅までの道</b><span>Directions to the station · 4 min</span></div><span class="tag">${S.level}</span></div>
  </div>`;

PAGES.listening = () => `
  <div class="page-h"><div><h1>Listening ${pill()}</h1><p>Audio drills for ${S.level}</p></div></div>
  <div class="list">
    <div class="row"><div class="chip" style="background:#7A4B9C">01</div><div class="main"><b>Ordering food</b><span>Dialogue · 1:20</span></div><button class="btn small" onclick="toast('▶ Playing (preview)')">${icon('play')} Play</button></div>
    <div class="row"><div class="chip" style="background:#7A4B9C">02</div><div class="main"><b>Station announcement</b><span>Announcement · 0:45</span></div><button class="btn small" onclick="toast('▶ Playing (preview)')">${icon('play')} Play</button></div>
  </div>`;

PAGES.conversation = () => `
  <div class="page-h"><div><h1>Conversation ${pill()}</h1><p>Practise with the AI sensei at ${S.level}</p></div></div>
  <div class="bubble ai"><small>こんにちは！</small>Hello! What did you eat today?</div>
  <div class="bubble me"><small>朝ごはんを食べました。</small>I ate breakfast.</div>
  <div class="bubble ai"><small>いいですね！</small>Nice! Tell me more.</div>
  <div style="display:flex;gap:10px;margin-top:16px"><input class="search" placeholder="Type in Japanese or English…"><button class="btn" onclick="toast('Sent (preview)')">Send</button></div>`;

PAGES.dictionary = () => `
  <div class="page-h"><div><h1>Dictionary</h1><p>Search any word, kanji or reading</p></div></div>
  <input class="search" placeholder="Try 食べる, たべる, or eat" style="margin-bottom:16px">
  <div class="list">
    <div class="row click"><div class="jp">食べる<small>たべる</small></div><div class="main"><b>to eat</b></div><span class="tag">N4</span></div>
    <div class="row click"><div class="jp">食べ物<small>たべもの</small></div><div class="main"><b>food</b></div><span class="tag">N5</span></div>
  </div>`;

PAGES.mock = () => {
  if(S.mock===null) return `
    <div class="page-h"><div><h1>Mock JLPT test</h1><p>${S.level} · ${MOCK_Q.length} questions · timed</p></div><span class="lock-tag">${icon('lock')} Premium</span></div>
    <div class="card" style="text-align:center;padding:30px">
      <div style="font-size:44px">${icon('timer','xl')}</div>
      <h2 style="margin:10px 0 6px">Ready for a test?</h2>
      <p style="color:var(--muted);font-size:14px;margin-bottom:18px">You get 60 seconds per question. Results are saved to your progress.</p>
      <button class="btn" onclick="startMock()">Start test</button>
    </div>`;
  if(S.mock.done){
    const pct = Math.round(S.mock.score/MOCK_Q.length*100);
    return `<div class="page-h"><div><h1>Result</h1><p>${pct>=60?'Passed. Nice work!':'Keep going, you will get there.'}</p></div></div>
      <div class="card" style="text-align:center;padding:30px"><div style="font-size:56px;font-weight:700">${pct}%</div><p style="color:var(--muted)">${S.mock.score} of ${MOCK_Q.length} correct</p>
      <div style="margin-top:18px"><button class="btn" onclick="S.mock=null;render()">Try again</button></div></div>`;
  }
  const q = MOCK_Q[S.mock.i];
  return `<div class="page-h"><div><h1>Mock test</h1><p>Question ${S.mock.i+1} of ${MOCK_Q.length}</p></div>
    <span class="stat" style="min-width:0;padding:8px 14px"><span class="timer" id="mtimer">${S.mock.t}s</span></span></div>
    <div class="card quiz-q"><div style="font-size:18px;font-weight:600">${q.q}</div></div>
    <div class="opts">${q.opts.map((o,i)=>`<button class="opt" onclick="mockAns(${i})">${o}</button>`).join('')}</div>`;
};
function startMock(){ S.mock={i:0,score:0,t:60,done:false}; render(); mockTick(); }
let mockIv;
function mockTick(){ clearInterval(mockIv); mockIv=setInterval(()=>{ if(!S.mock||S.mock.done){clearInterval(mockIv);return;} S.mock.t--; const el=$('mtimer'); if(el) el.textContent=S.mock.t+'s'; if(S.mock.t<=0) mockAns(-1); },1000); }
function mockAns(i){
  if(!S.mock||S.mock.done) return;
  if(i===MOCK_Q[S.mock.i].a) S.mock.score++;
  S.mock.i++; S.mock.t=60;
  if(S.mock.i>=MOCK_Q.length){ S.mock.done=true; clearInterval(mockIv); S.done=Math.min(S.goal,S.done+5); }
  render(); if(!S.mock.done) mockTick();
}

PAGES.handsfree = () => {
  const list = VOCAB[S.level]||VOCAB.N4; const w = list[S.hfIdx%list.length];
  return `<div class="page-h"><div><h1>Hands-free mode</h1><p>Learn while walking, cooking or commuting. Use voice or the big buttons.</p></div></div>
  <div class="hf">
    <button class="mic ${S.hf?'listening':''}" onclick="S.hf=!S.hf;toast(S.hf?'Listening…':'Stopped');render()" aria-label="Voice">${icon('mic','lg')}</button>
    <div style="font-weight:600;font-size:15px">${S.hf?'Listening… say a command':'Tap the mic to start'}</div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:6px">Voice ${S.voice?'on':'off'} · Auto-play ${S.autoplay?'on':'off'} · Speed ${S.speed}</div>
    <div class="cmds">
      <div class="cmd" onclick="hfCmd('Next')"><b>“Next”</b>Next word</div>
      <div class="cmd" onclick="hfCmd('Repeat')"><b>“Repeat”</b>Play again</div>
      <div class="cmd" onclick="hfCmd('Meaning')"><b>“Meaning”</b>Read English</div>
      <div class="cmd" onclick="hfCmd('Stop')"><b>“Stop”</b>Pause</div>
    </div>
    <div class="card" style="max-width:420px;margin:14px auto 0;padding:26px">
      <div class="tag">${S.level} · word ${(S.hfIdx%list.length)+1}</div>
      <div class="jp" style="font-size:48px;margin:8px 0">${w.jp}</div>
      <div style="font-size:16px;color:var(--muted)">${w.r} — ${w.en}</div>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:20px">
        <button class="btn ghost" onclick="hfCmd('Repeat')">${icon('repeat')} Repeat</button>
        <button class="btn" onclick="hfCmd('Next')">Next ${icon('next')}</button>
      </div>
    </div>
    <p style="font-size:12px;color:var(--muted);margin-top:16px;max-width:420px;margin-inline:auto">Lock-screen play/next controls work in the installed app (PWA). Voice needs a microphone and works best on Android Chrome.</p>
  </div>`;
};
function hfCmd(c){
  const list = VOCAB[S.level]||VOCAB.N4; const w=list[S.hfIdx%list.length];
  if(c==='Next'){ S.hfIdx++; haptic(); }
  if(c==='Repeat') speak(w.r);
  if(c==='Meaning') toast(w.en);
  if(c==='Stop'){ S.hf=false; }
  if(c==='Next') toast('Next word');
  render();
}

PAGES.progress = () => `
  <div class="page-h"><div><h1>Progress</h1><p>Your study stats</p></div>
    <button class="btn ghost small" onclick="exportData()">${icon('download')} Export</button></div>
  <div class="stat-row">
    <div class="stat"><b>${icon('flame')}12</b><span>Day streak</span></div>
    <div class="stat"><b>1,240</b><span>XP</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>2h 10m</b><span>Listening time</span></div>
  </div>
  <div class="grid2">
    <div class="card"><b>Daily goal</b><div style="font-size:13px;color:var(--muted);margin:4px 0 10px">${S.done} of ${S.goal} minutes today</div><div class="bar" style="margin:0"><i style="width:${pctDone()}%"></i></div></div>
    <div class="card"><b>Quiz accuracy</b><div style="font-size:13px;color:var(--muted);margin:4px 0 10px">Kana ${S.kanaStats.played?Math.round(S.kanaStats.correct/S.kanaStats.played*100):0}% · Kanji ${S.kanjiStats.played?Math.round(S.kanjiStats.correct/S.kanjiStats.played*100):0}%</div></div>
  </div>`;

PAGES.achievements = () => `
  <div class="page-h"><div><h1>Achievements</h1><p>${BADGES.filter(b=>b.on).length} of ${BADGES.length} unlocked</p></div></div>
  <div class="grid">${BADGES.map(b=>`<div class="badge ${b.on?'':'locked'}"><div class="ico-big" style="font-size:24px">${b.i}</div><b>${b.n}</b><span>${b.d}</span></div>`).join('')}</div>`;

PAGES.recordings = () => `
  <div class="page-h"><div><h1>My recordings</h1><p>Only you can see these clips.</p></div></div>
  <div class="list">${RECORDINGS.map((r,i)=>`
    <div class="rec">
      <button class="spk" onclick="toast('▶ ${r.t}')">${icon('play')}</button>
      <div style="flex:1;min-width:0"><b style="font-size:14px">${r.t}</b><div style="font-size:12px;color:var(--muted)">${r.d}</div>
        <div class="wave">${Array.from({length:34},(_,j)=>`<i style="height:${6+((j*7+i*5)%22)}px"></i>`).join('')}</div></div>
      <button class="spk" onclick="toast('Deleted (preview)')" aria-label="Delete">${icon('trash')}</button>
    </div>`).join('')}</div>`;

PAGES.premium = () => `
  <div class="page-h"><div><h1>NihongoZen Premium</h1><p>Learn faster with the tools serious learners use.</p></div></div>
  <div class="grid2">
    <div class="card"><b>Free</b><div style="font-size:26px;font-weight:700;margin:6px 0">₹0</div>
      <div style="font-size:13px;color:var(--muted);line-height:1.8">Basic vocab & kana<br>Daily goal<br>Limited recordings<br>Limited quiz</div>
      <button class="btn ghost" style="width:100%;margin-top:14px" disabled>Current plan</button></div>
    <div class="card" style="border:2px solid var(--accent)"><b>Premium</b><div style="font-size:26px;font-weight:700;margin:6px 0">₹299 <span style="font-size:13px;color:var(--muted)">/ month</span></div>
      <div style="font-size:13px;color:var(--muted);line-height:1.8">Mock JLPT tests<br>SRS review, unlimited<br>Offline lessons<br>Unlimited recordings<br>Advanced stats & no ads</div>
      <button class="btn" style="width:100%;margin-top:14px" onclick="toast('Payment gateway (Razorpay / Stripe) comes in the real app')">Upgrade</button></div>
  </div>
  <p style="font-size:12px;color:var(--muted);text-align:center;margin-top:16px">Prices are placeholders for the preview.</p>`;

PAGES.account = () => `
  <div class="page-h"><div><h1>Account</h1><p>Profile and login</p></div></div>
  <div class="set-group"><h3>Profile</h3>
    <button class="set">${`<span class="e">${icon('user')}</span>`}<span class="t">Display name<small>Mk</small></span><span class="val">Edit</span></button>
    <button class="set"><span class="e">${icon('info')}</span><span class="t">Email<small>mk@nihongozen.app</small></span><span class="val">Change</span></button>
    <button class="set"><span class="e">${icon('target')}</span><span class="t">User ID<small>Used for sync and support</small></span><span class="val">NZ-20481</span></button></div>
  <div class="set-group"><h3>Security</h3>
    <button class="set"><span class="e">${icon('lock')}</span><span class="t">Change password</span><span class="val">›</span></button>
    <button class="set"><span class="e">${icon('shield')}</span><span class="t">Two-step login<small>Extra protection</small></span><span class="val">›</span></button></div>
  <div class="set-group"><h3>Session</h3>
    <button class="set" onclick="toast('Logged out (preview)')"><span class="e">${icon('x')}</span><span class="t" style="color:var(--bad)">Log out</span></button>
    <button class="set" onclick="deleteAll()"><span class="e">${icon('trash')}</span><span class="t" style="color:var(--bad)">Delete account<small>Removes progress and recordings</small></span></button></div>`;

const sw = (on,key) => `<span class="switch ${on?'on':''}" onclick="event.stopPropagation();toggleSet('${key}')"></span>`;
PAGES.settings = () => `
  <div class="page-h"><div><h1>Settings</h1><p>Control how NihongoZen looks, sounds and behaves</p></div></div>

  <div class="set-group"><h3>Appearance</h3>
    <div class="seg">${['light','dark','system'].map(t=>`<button class="${(S.theme===t)?'on':''}" onclick="setTheme('${t}')">${t==='light'?'Light':t==='dark'?'Dark':'System'}</button>`).join('')}</div>
    <div class="set" style="cursor:default"><span class="e">${icon('target')}</span><span class="t">Accent colour</span></div>
    <div class="swatches">${[['vermilion','#D8452B'],['indigo','#2E3A66'],['green','#4F9D69'],['plum','#7A4B9C']].map(([n,c])=>`<div class="sw ${document.body.dataset.accent===n?'on':''}" style="background:${c}" onclick="setAccent('${n}')"></div>`).join('')}</div>
    <button class="set" onclick="toggleSet('furigana')"><span class="e">${icon('book')}</span><span class="t">Furigana<small>Show reading above kanji</small></span>${sw(S.furigana,'furigana')}</button>
    <button class="set" onclick="toggleSet('romaji')"><span class="e">${icon('globe')}</span><span class="t">Romaji<small>Show romanised reading</small></span>${sw(S.romaji,'romaji')}</button>
    <button class="set" onclick="toggleLang()"><span class="e">${icon('globe')}</span><span class="t">App language<small>Interface language</small></span><span class="val">${S.lang==='en'?'English':'हिन्दी'}</span></button>
  </div>

  <div class="set-group"><h3>Learning</h3>
    <button class="set" onclick="go('home')"><span class="e">${icon('target')}</span><span class="t">JLPT level<small>Change this on Home</small></span><span class="val">${S.level}</span></button>
    <button class="set" onclick="setGoal()"><span class="e">${icon('timer')}</span><span class="t">Daily goal<small>Minutes per day</small></span><span class="val">${S.goal} min</span></button>
    <button class="set" onclick="cycleSpeed()"><span class="e">${icon('speaker')}</span><span class="t">Audio speed</span><span class="val">${S.speed}</span></button>
    <button class="set" onclick="toggleSet('autoplay')"><span class="e">${icon('play')}</span><span class="t">Auto-play audio<small>Plays the word when a card opens</small></span>${sw(S.autoplay,'autoplay')}</button>
  </div>

  <div class="set-group"><h3>Hands-free</h3>
    <button class="set" onclick="go('handsfree')"><span class="e">${icon('mic')}</span><span class="t">Hands-free mode</span><span class="val">›</span></button>
    <button class="set" onclick="toggleSet('voice')"><span class="e">${icon('mic')}</span><span class="t">Voice commands<small>“Next”, “Repeat”, “Meaning”, “Stop”</small></span>${sw(S.voice,'voice')}</button>
  </div>

  <div class="set-group"><h3>Feedback</h3>
    <button class="set" onclick="toggleSet('haptic')"><span class="e">${icon('vibrate')}</span><span class="t">Vibration<small>On correct and wrong answers</small></span>${sw(S.haptic,'haptic')}</button>
  </div>

  <div class="set-group"><h3>Notifications</h3>
    <button class="set" onclick="toggleSet('notif')"><span class="e">${icon('bell')}</span><span class="t">Daily reminder<small>Gentle nudge at ${S.reminder}</small></span>${sw(S.notif,'notif')}</button>
    <button class="set" onclick="setReminder()"><span class="e">${icon('timer')}</span><span class="t">Reminder time</span><span class="val">${S.reminder}</span></button>
  </div>

  <div class="set-group"><h3>Accessibility</h3>
    <div class="seg">${[[1,'A'],[1.15,'A+'],[1.3,'A++']].map(([v,l])=>`<button class="${S.fontScale===v?'on':''}" onclick="S.fontScale=${v};render()">${l}</button>`).join('')}</div>
    <button class="set" onclick="toggleSet('contrast')"><span class="e">${icon('sun')}</span><span class="t">High contrast</span>${sw(S.contrast,'contrast')}</button>
    <button class="set" onclick="toggleSet('reduceMotion')"><span class="e">${icon('refresh')}</span><span class="t">Reduce motion<small>Turns off animations and confetti</small></span>${sw(S.reduceMotion,'reduceMotion')}</button>
    <button class="set" onclick="toggleSet('sound')"><span class="e">${icon('speaker')}</span><span class="t">Sound effects<small>Correct and wrong tones</small></span>${sw(S.sound,'sound')}</button>
  </div>
  <div class="set-group"><h3>Offline & data</h3>
    <button class="set" onclick="toggleSet('offline')"><span class="e">${icon('wifi')}</span><span class="t">Offline lessons<small>Download for use without internet (Premium)</small></span>${sw(S.offline,'offline')}</button>
    <button class="set" onclick="go('recordings')"><span class="e">${icon('mic')}</span><span class="t">My recordings<small>${RECORDINGS.length} saved clips</small></span><span class="val">›</span></button>
    <button class="set" onclick="exportData()"><span class="e">${icon('download')}</span><span class="t">Export my progress<small>Download as JSON</small></span><span class="val">›</span></button>
    <button class="set" onclick="toast('Cache cleared (preview)')"><span class="e">${icon('refresh')}</span><span class="t">Clear cache</span><span class="val">›</span></button>
  </div>

  <div class="set-group"><h3>Account & support</h3>
    <button class="set" onclick="go('account')"><span class="e">${icon('user')}</span><span class="t">Account & security</span><span class="val">›</span></button>
    <button class="set" onclick="go('premium')"><span class="e">${icon('crown')}</span><span class="t">Premium plans</span><span class="val">›</span></button>
    <button class="set" onclick="toast('Help center (preview)')"><span class="e">${icon('help')}</span><span class="t">Help & feedback</span><span class="val">›</span></button>
    <button class="set" onclick="toast('NihongoZen v4.0 (preview)')"><span class="e">${icon('info')}</span><span class="t">About</span><span class="val">v4.0</span></button>
  </div>`;

/* ══════════ QUIZZES (inside Kana and Kanji sections) ══════════ */
function openKanaQuiz(){
  const pool = [...HIRA, ...KATA, ...parseKana(DAKU_H), ...parseKana(DAKU_K)];
  startQuiz({type:'kana', title:'Kana Quiz', pool, mkQ: e => {
      const wrong = shuffle(pool.filter(p=>p[1]!==e[1])).slice(0,3).map(p=>p[1]);
      return {prompt:e[0], answer:e[1], opts:shuffle([e[1],...wrong]), big:true, expl:e[0]+' is read "'+e[1]+'"'};
  }});
}
function openKanjiQuiz(){
  const pool = [...Object.values(KANJI).flat()];
  startQuiz({type:'kanji', title:'Kanji Quiz', pool, mkQ: e => {
      const mode = Math.random()<.5 ? 'read' : 'mean';
      if(mode==='read'){
        const wrong = shuffle(pool.filter(p=>p.k!==e.k)).slice(0,3).map(p=>p.on);
        return {prompt:e.k, answer:e.on, opts:shuffle([e.on,...wrong]), big:true, hint:'Choose the on-yomi', expl:e.k+' has on-yomi '+e.on+' and kun-yomi '+e.kun};
      }
      const wrong = shuffle(pool.filter(p=>p.en!==e.en)).slice(0,3).map(p=>p.en);
      return {prompt:e.k, answer:e.en, opts:shuffle([e.en,...wrong]), big:true, hint:'What does it mean?', expl:e.k+' means "'+e.en+'"'};
  }});
}
function startQuiz(cfg){
  const total = 8;
  const items = shuffle(cfg.pool).slice(0,Math.min(total,cfg.pool.length)).map(e=>({src:e,q:cfg.mkQ(e)}));
  S.quiz = {cfg, items, i:0, score:0, streak:0, best:0, t:15, done:false, answered:null};
  render(); quizTick();
}
let quizIv;
function quizTick(){
  clearInterval(quizIv);
  quizIv = setInterval(()=>{
    if(!S.quiz||S.quiz.done||S.quiz.answered!==null){clearInterval(quizIv);return;}
    S.quiz.t--; const el=$('qtimer'); if(el) el.textContent=S.quiz.t+'s';
    if(S.quiz.t<=0) quizAnswer(-1);
  },1000);
}
function quizAnswer(idx){
  const q=S.quiz; if(!q||q.answered!==null||q.done) return;
  const qq = q.items[q.i].q;
  q.answered = idx; clearInterval(quizIv);
  const ok = idx>=0 && qq.opts[idx]===qq.answer;
  if(ok){ q.score++; q.streak++; q.best=Math.max(q.best,q.streak); haptic(); } else { q.streak=0; S.mistakes.unshift({jp:qq.prompt,r:qq.prompt,en:'Answer: '+qq.answer,src:q.cfg.title}); S.mistakes=S.mistakes.slice(0,200); }
  S.weekly[q.cfg.type]=(S.weekly[q.cfg.type]||0)+1;
  const st = q.cfg.type==='kana'?S.kanaStats:S.kanjiStats;
  st.played++; if(ok) st.correct++;
  S.done = Math.min(S.goal, S.done+1);
  q.lastOk = ok; q.lastAns = qq.answer; q.lastExp = qq.expl||'';
  sfx(ok);
  render();
  setTimeout(()=>{ if(!S.quiz||S.quiz!==q) return; q.i++; q.answered=null; q.t=15;
    if(q.i>=q.items.length){ q.done=true; if(q.score/q.items.length>=0.8) celebrate(); render(); } else { render(); quizTick(); }
  }, 900);
}
function renderQuiz(){
  const q=S.quiz;
  if(q.done){
    const pct=Math.round(q.score/q.items.length*100);
    return `<button class="crumb" onclick="S.quiz=null;render()">← Back</button>
      <div class="page-h"><div><h1>${q.cfg.title} · result</h1><p>${pct>=80?'Excellent!':pct>=50?'Good progress, keep it up.':'Practice makes it stick.'}</p></div></div>
      <div class="stat-row"><div class="stat"><b>${pct}%</b><span>Accuracy</span></div><div class="stat"><b>${q.score}/${q.items.length}</b><span>Correct</span></div><div class="stat"><b>${q.best}</b><span>Best streak</span></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" onclick="${q.cfg.type==='kana'?'openKanaQuiz()':'openKanjiQuiz()'}">Play again</button><button class="btn ghost" onclick="S.quiz=null;render()">Done</button></div>`;
  }
  const qq=q.items[q.i].q;
  return `<button class="crumb" onclick="clearInterval(quizIv);S.quiz=null;render()">← Exit quiz</button>
    <div class="page-h"><div><h1>${q.cfg.title} ${pill()}</h1><p>Question ${q.i+1} of ${q.items.length} · streak ${q.streak}</p></div>
      <span class="stat" style="min-width:0;padding:8px 14px"><span class="timer" id="qtimer">${q.t}s</span></span></div>
    <div class="card quiz-q">
      <div style="font-size:13px;color:var(--muted);margin-bottom:8px">${qq.hint||'Choose the correct reading'}</div>
      <div class="big">${qq.prompt}</div>
    </div>
    <div class="opts">${qq.opts.map((o,i)=>{
      let cls='opt';
      if(q.answered!==null){ if(o===qq.answer) cls+=' right'; else if(i===q.answered) cls+=' wrong'; }
      return `<button class="${cls}" ${q.answered!==null?'disabled':''} onclick="quizAnswer(${i})">${o}</button>`;
    }).join('')}</div>
    ${q.answered!==null?`<p style="text-align:center;margin-top:14px;font-weight:600;color:${q.lastOk?'var(--ok)':'var(--bad)'}">${q.lastOk?'Correct!':'Answer: '+q.lastAns}${q.lastExp?`<br><span style="font-size:13px;color:var(--muted);font-weight:400">${q.lastExp}</span>`:''}</p>`:''}`;
}

/* ══════════ SRS (SM-2) ══════════ */
PAGES.srs = () => {
  const due = dueCards();
  if(!due.length) return `<div class="page-h"><div><h1>Review (SRS)</h1><p>Nothing due today. Come back tomorrow.</p></div></div>
    <div class="empty">${icon('check','xl')}<br>All caught up for today.</div>`;
  const x = due[0];
  return `<div class="page-h"><div><h1>Review (SRS)</h1><p>${due.length} due · spaced repetition</p></div></div>
    <div class="fc ${S.srsFlip?'flip':''}" onclick="S.srsFlip=!S.srsFlip;render()"><div class="fc-in">
      <div class="fc-f"><div><div class="jp" style="font-size:54px">${x.jp}</div><div style="font-size:12px;color:var(--muted);margin-top:8px">Tap or press Space to flip</div></div></div>
      <div class="fc-b"><div><div style="font-size:22px;font-weight:700">${x.en}</div><div style="font-size:14px;opacity:.8">${x.r}</div></div></div></div></div>
    ${S.srsFlip ? `<div class="grid2" style="max-width:420px;margin:22px auto 0">
      <button class="btn bad" onclick="grade(0)">Again <small style="opacity:.8">1</small></button>
      <button class="btn" style="background:#B7791F" onclick="grade(3)">Hard <small style="opacity:.8">2</small></button>
      <button class="btn ok" onclick="grade(4)">Good <small style="opacity:.8">3</small></button>
      <button class="btn dark" onclick="grade(5)">Easy <small style="opacity:.8">4</small></button></div>`
      : `<p style="text-align:center;margin-top:18px;font-size:13px;color:var(--muted)">Flip the card to grade it</p>`}`;
};
function grade(q){
  const c = dueCards()[0]; if(!c) return;
  srsGrade(c,q); S.weekly.srs=(S.weekly.srs||0)+1;
  if(q<3){ S.mistakes.unshift({jp:c.jp,r:c.r,en:c.en,src:'SRS'}); S.mistakes=S.mistakes.slice(0,200); }
  S.srsFlip=false; S.done=Math.min(S.goal,S.done+1);
  toast(q<3 ? 'Added to mistakes · back tomorrow' : 'Saved · next review scheduled');
  render();
}
function srsAns(){ grade(4); }

/* ══════════ MISTAKE NOTEBOOK ══════════ */
PAGES.mistakes = () => `
  <div class="page-h"><div><h1>Mistake notebook</h1><p>${S.mistakes.length} items to revisit</p></div>
    ${S.mistakes.length?`<button class="btn ghost small" onclick="S.mistakes=[];toast('Cleared');render()">${icon('trash')} Clear all</button>`:''}</div>
  ${S.mistakes.length ? `<div class="list">${S.mistakes.map((m,i)=>`
    <div class="row"><div class="jp">${m.jp}</div>
      <div class="main"><b>${m.en}</b><span>${m.src||'Quiz'}</span></div>
      <button class="spk" onclick="speak('${m.r||m.jp}')" aria-label="Hear">${icon('speaker')}</button>
      <button class="spk" onclick="S.mistakes.splice(${i},1);render()" aria-label="Remove">${icon('check')}</button></div>`).join('')}</div>`
    : '<div class="empty">No mistakes yet. Keep going!</div>'}`;

/* ══════════ LISTENING PLAYER (speed + A-B repeat) ══════════ */
let plIv;
function plTick(){
  clearInterval(plIv);
  plIv = setInterval(()=>{
    const p = S.player;
    if(!p.playing){ clearInterval(plIv); return; }
    p.pos += 0.25*p.speed;
    if(p.a!==null && p.b!==null && p.loop && p.pos>=p.b) p.pos = p.a;
    if(p.pos>=100){ p.pos=100; p.playing=false; clearInterval(plIv); render(); return; }
    const el=$('plbar'); if(el) el.style.width=p.pos+'%';
  },250);
}
function plToggle(){
  const p=S.player; p.playing=!p.playing;
  if(p.playing){ if(p.pos>=100) p.pos=0; plTick(); } else clearInterval(plIv);
  render();
}
function plSeek(e){
  const r=e.currentTarget.getBoundingClientRect();
  S.player.pos=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)); render();
}
PAGES.listening = () => { const p=S.player; return `
  <div class="page-h"><div><h1>Listening ${pill()}</h1><p>Audio drills with speed control and A-B repeat</p></div></div>
  <div class="card" style="margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:180px"><b>Pronunciation check</b>
      <div class="sub-text">Say: <span class="jp">${(VOCAB[S.level]||VOCAB.N4)[0].jp}</span> (${(VOCAB[S.level]||VOCAB.N4)[0].r})</div>
      <div id="pcRes" style="font-size:13px"></div></div>
    <button class="btn" onclick="pronounce()">${icon('mic')} Speak</button></div>
  <div class="card" style="margin-bottom:16px">
    <b>Ordering food · Track 01</b>
    <div onclick="plSeek(event)" style="position:relative;height:10px;background:var(--soft);border-radius:8px;margin:20px 0 8px;cursor:pointer">
      ${p.a!==null&&p.b!==null?`<i style="position:absolute;left:${p.a}%;width:${p.b-p.a}%;top:0;bottom:0;background:var(--accent);opacity:.25;border-radius:8px"></i>`:''}
      ${p.a!==null?`<i style="position:absolute;left:${p.a}%;top:-5px;width:2px;height:20px;background:var(--ok)"></i>`:''}
      ${p.b!==null?`<i style="position:absolute;left:${p.b}%;top:-5px;width:2px;height:20px;background:var(--bad)"></i>`:''}
      <i id="plbar" style="position:absolute;left:0;top:0;bottom:0;width:${p.pos}%;background:var(--accent);border-radius:8px"></i>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>${Math.round(p.pos*0.75)}s</span><span>1:15</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;align-items:center">
      <button class="btn" onclick="plToggle()">${icon(p.playing?'pause':'play')} ${p.playing?'Pause':'Play'}</button>
      ${[0.75,1,1.25].map(sp=>`<button class="btn ${p.speed===sp?'':'ghost'} small" onclick="S.player.speed=${sp};render()">${sp}x</button>`).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn ghost small" onclick="S.player.a=Math.round(S.player.pos);render()">Set A</button>
      <button class="btn ghost small" onclick="S.player.b=Math.round(S.player.pos);render()">Set B</button>
      <button class="btn ghost small" onclick="S.player.loop=!S.player.loop;render()">${p.loop?'Loop: on':'Loop: off'}</button>
      <button class="btn ghost small" onclick="S.player.a=null;S.player.b=null;S.player.loop=false;render()">Clear A-B</button>
    </div>
  </div>
  <div class="list">
    <div class="row"><div class="chip" style="background:#7A4B9C">01</div><div class="main"><b>Ordering food</b><span>Dialogue · 1:20</span></div><button class="btn small" onclick="S.player.pos=0;S.player.playing=true;plTick();render()">${icon('play')} Load</button></div>
    <div class="row"><div class="chip" style="background:#7A4B9C">02</div><div class="main"><b>Station announcement</b><span>Announcement · 0:45</span></div><button class="btn small" onclick="toast('Track 02 loads with the project audio')">${icon('play')} Load</button></div>
  </div>`; };

/* ══════════ KANA: dakuten, handakuten, yoon ══════════ */
const DAKU_H = "が ga|ぎ gi|ぐ gu|げ ge|ご go|ざ za|じ ji|ず zu|ぜ ze|ぞ zo|だ da|ぢ ji|づ zu|で de|ど do|ば ba|び bi|ぶ bu|べ be|ぼ bo|ぱ pa|ぴ pi|ぷ pu|ぺ pe|ぽ po";
const DAKU_K = "ガ ga|ギ gi|グ gu|ゲ ge|ゴ go|ザ za|ジ ji|ズ zu|ゼ ze|ゾ zo|ダ da|ヂ ji|ヅ zu|デ de|ド do|バ ba|ビ bi|ブ bu|ベ be|ボ bo|パ pa|ピ pi|プ pu|ペ pe|ポ po";
const YOON_H = "きゃ kya|きゅ kyu|きょ kyo|しゃ sha|しゅ shu|しょ sho|ちゃ cha|ちゅ chu|ちょ cho|にゃ nya|にゅ nyu|にょ nyo|ひゃ hya|ひゅ hyu|ひょ hyo|みゃ mya|みゅ myu|みょ myo|りゃ rya|りゅ ryu|りょ ryo|ぎゃ gya|ぎゅ gyu|ぎょ gyo|じゃ ja|じゅ ju|じょ jo|びゃ bya|びゅ byu|びょ byo|ぴゃ pya|ぴゅ pyu|ぴょ pyo";
const YOON_K = "キャ kya|キュ kyu|キョ kyo|シャ sha|シュ shu|ショ sho|チャ cha|チュ chu|チョ cho|ニャ nya|ニュ nyu|ニョ nyo|ヒャ hya|ヒュ hyu|ヒョ hyo|ミャ mya|ミュ myu|ミョ myo|リャ rya|リュ ryu|リョ ryo|ギャ gya|ギュ gyu|ギョ gyo|ジャ ja|ジュ ju|ジョ jo|ビャ bya|ビュ byu|ビョ byo|ピャ pya|ピュ pyu|ピョ pyo";
const parseKana = str => str.split('|').map(x => x.split(' '));
const kanaGrid = arr => `<div class="kana-grid">${arr.map(([c,r])=>`<div class="kana" onclick="speak('${c}')">${c}<small>${r}</small></div>`).join('')}</div>`;

PAGES.kana = () => `
  <div class="page-h"><div><h1>Kana</h1><p>Tap a character to hear it</p></div>
    <button class="btn" onclick="openKanaQuiz()">${icon('bolt')} Kana Quiz</button></div>
  <h3 class="kh">Hiragana</h3>${kanaGrid(HIRA)}
  <h3 class="kh">Katakana</h3>${kanaGrid(KATA)}
  <h3 class="kh">Dakuten & handakuten · hiragana</h3>${kanaGrid(parseKana(DAKU_H))}
  <h3 class="kh">Dakuten & handakuten · katakana</h3>${kanaGrid(parseKana(DAKU_K))}
  <h3 class="kh">Yoon · hiragana</h3>${kanaGrid(parseKana(YOON_H))}
  <h3 class="kh">Yoon · katakana</h3>${kanaGrid(parseKana(YOON_K))}
  <div class="card" style="margin-top:18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:200px"><b>Kana score</b><div style="font-size:13px;color:var(--muted)">${S.kanaStats.correct}/${S.kanaStats.played} correct overall</div></div>
    <span class="tag">${S.kanaStats.played?Math.round(S.kanaStats.correct/S.kanaStats.played*100):0}%</span></div>`;

/* ══════════ SOUND + CELEBRATION ══════════ */
let AC;
function tone(f,dur,type='sine',vol=.08,delay=0){
  if(!S.sound) return;
  try{
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const o=AC.createOscillator(), g=AC.createGain();
    o.type=type; o.frequency.value=f;
    g.gain.setValueAtTime(vol,AC.currentTime+delay);
    g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+delay+dur);
    o.connect(g); g.connect(AC.destination);
    o.start(AC.currentTime+delay); o.stop(AC.currentTime+delay+dur);
  }catch(e){}
}
function sfx(ok){ if(ok){ tone(660,.09); tone(880,.12,'sine',.08,.08); } else { tone(180,.2,'triangle',.07); } }
function celebrate(){
  if(S.sound) [523,659,784,1047].forEach((f,i)=>tone(f,.4,'sine',.07,i*.08));
  if(S.reduceMotion) return;
  const cols=['#D8452B','#F4C27A','#2E3A66','#4F9D69','#7A4B9C'];
  for(let i=0;i<70;i++){
    const d=document.createElement('i'); d.className='confetti';
    d.style.left=(Math.random()*100)+'vw'; d.style.background=cols[i%cols.length];
    d.style.animationDelay=(Math.random()*.4)+'s';
    document.body.appendChild(d);
    setTimeout(()=>d.remove(),2600);
  }
}

/* ══════════ MOCK TEST: categories, breakdown, premium gate ══════════ */
MOCK_Q.forEach((q,i)=>{ q.cat=['Reading','Vocabulary','Grammar','Kanji','Vocabulary'][i]; });
const CAT_PAGE = {Reading:'reading', Vocabulary:'vocab', Grammar:'grammar', Kanji:'kanji'};
function startMock(){
  if(S.plan==='free'){ go('premium'); toast('Mock tests are Premium'); return; }
  S.mock={i:0,score:0,t:60,done:false,answers:[]};
  render(); mockTick();
}
function mockAns(i){
  if(!S.mock||S.mock.done) return;
  const q=MOCK_Q[S.mock.i], ok = i===q.a;
  if(ok) S.mock.score++;
  S.mock.answers.push({cat:q.cat, ok});
  S.mock.i++; S.mock.t=60;
  if(S.mock.i>=MOCK_Q.length){
    S.mock.done=true; clearInterval(mockIv);
    S.done=Math.min(S.goal,S.done+5);
    if(S.mock.score/MOCK_Q.length>=.6) celebrate();
  }
  sfx(ok); render();
  if(!S.mock.done) mockTick();
}
PAGES.mock = () => {
  if(S.plan==='free') return `<div class="page-h"><div><h1>Mock JLPT test</h1><p>Premium feature</p></div><span class="lock-tag">${icon('lock')} Premium</span></div>
    <div class="card" style="text-align:center;padding:30px"><div>${icon('lock','xl')}</div>
    <h2 style="margin:10px 0 6px">Unlock mock tests</h2>
    <p class="sub-text" style="font-size:14px">Timed tests with a breakdown of your weak areas.</p>
    <button class="btn" onclick="go('premium')">See Premium</button></div>`;
  if(S.mock===null) return `<div class="page-h"><div><h1>Mock JLPT test</h1><p>${S.level} · ${MOCK_Q.length} questions · timed</p></div><span class="lock-tag" style="background:var(--ok);color:#fff">${icon('check')} Premium</span></div>
    <div class="card" style="text-align:center;padding:30px"><div>${icon('timer','xl')}</div>
    <h2 style="margin:10px 0 6px">Ready for a test?</h2>
    <p class="sub-text" style="font-size:14px">60 seconds per question. Results show your weak areas.</p>
    <button class="btn" onclick="startMock()">Start test</button></div>`;
  if(S.mock.done){
    const pct=Math.round(S.mock.score/MOCK_Q.length*100);
    const cats=['Vocabulary','Grammar','Kanji','Reading'].map(c=>{
      const a=S.mock.answers.filter(x=>x.cat===c), ok=a.filter(x=>x.ok).length;
      return {c, ok, n:a.length, p:a.length?Math.round(ok/a.length*100):null};
    }).filter(x=>x.n);
    const weak=[...cats].sort((a,b)=>a.p-b.p)[0];
    return `<div class="page-h"><div><h1>Result · ${pct}%</h1><p>${pct>=60?'Passed. Nice work!':'Keep going, you will get there.'}</p></div></div>
      <div class="card" style="margin-bottom:14px">${cats.map(x=>`
        <div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:14px"><b>${x.c}</b><span>${x.ok}/${x.n} · ${x.p}%</span></div>
        <div class="bar" style="margin:6px 0 0"><i style="width:${x.p}%"></i></div></div>`).join('')}</div>
      ${weak?`<div class="card" style="margin-bottom:14px"><b>Practise next</b><p class="sub-text" style="font-size:14px">Your weakest area is <b>${weak.c}</b>.</p><button class="btn small" onclick="go('${CAT_PAGE[weak.c]}')">Open ${weak.c}</button></div>`:''}
      <button class="btn" onclick="S.mock=null;render()">Try again</button>`;
  }
  const q=MOCK_Q[S.mock.i];
  return `<div class="page-h"><div><h1>Mock test</h1><p>Question ${S.mock.i+1} of ${MOCK_Q.length} · ${q.cat}</p></div>
    <span class="stat" style="min-width:0;padding:8px 14px"><span class="timer" id="mtimer">${S.mock.t}s</span></span></div>
    <div class="card quiz-q"><div style="font-size:18px;font-weight:600">${q.q}</div></div>
    <div class="opts">${q.opts.map((o,i)=>`<button class="opt" onclick="mockAns(${i})">${o}</button>`).join('')}</div>`;
};

/* ══════════ PROGRESS, WEEKLY REPORT, SHARE CARD, STREAK FREEZE ══════════ */
function useFreeze(){ if(S.freezes<1) return; S.freezes--; toast('Streak saved for today'); render(); }
function shareCard(){
  const c=document.createElement('canvas'); c.width=1080; c.height=1080; const x=c.getContext('2d');
  x.fillStyle='#F6F1E7'; x.fillRect(0,0,1080,1080);
  x.fillStyle='#D8452B'; x.fillRect(80,80,120,120);
  x.fillStyle='#fff'; x.font='700 80px serif'; x.textAlign='center'; x.fillText('禅',140,172);
  x.textAlign='left'; x.fillStyle='#1B2238'; x.font='700 64px sans-serif'; x.fillText('NihongoZen',240,170);
  x.font='700 170px serif'; x.fillText(S.level,80,430);
  x.font='500 56px sans-serif';
  x.fillText(LEVELS[S.level].pct+'% complete',80,530);
  x.fillText('Streak: 12 days',80,610);
  x.fillText(S.kanaStats.correct+' kana · '+S.kanjiStats.correct+' kanji correct',80,690);
  x.fillStyle='#2E3A66'; x.fillRect(80,800,920,28);
  x.fillStyle='#F4C27A'; x.fillRect(80,800,920*LEVELS[S.level].pct/100,28);
  x.fillStyle='#6B7088'; x.font='400 40px sans-serif'; x.fillText('Learn Japanese, calmly',80,940);
  const a=document.createElement('a'); a.download='nihongozen-progress.png'; a.href=c.toDataURL('image/png'); a.click();
  toast('Progress card saved');
}
PAGES.progress = () => `
  <div class="page-h"><div><h1>Progress</h1><p>Your study stats</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost small" onclick="shareCard()">${icon('download')} Share card</button><button class="btn ghost small" onclick="exportData()">${icon('download')} Export</button></div></div>
  <div class="stat-row">
    <div class="stat"><b>${icon('flame')}12</b><span>Day streak</span></div>
    <div class="stat"><b>1,240</b><span>XP</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>2h 10m</b><span>Listening time</span></div></div>
  <div class="grid2">
    <div class="card"><b>Daily goal</b><div class="sub-text">${S.done} of ${S.goal} minutes today</div><div class="bar" style="margin:0"><i style="width:${pctDone()}%"></i></div></div>
    <div class="card"><b>Quiz accuracy</b><div class="sub-text">Kana ${S.kanaStats.played?Math.round(S.kanaStats.correct/S.kanaStats.played*100):0}% · Kanji ${S.kanjiStats.played?Math.round(S.kanjiStats.correct/S.kanjiStats.played*100):0}%</div></div>
    <div class="card"><b>Streak freeze</b>
      <div class="sub-text">${S.plan!=='free' ? S.freezes+' available. Saves your streak on a missed day.' : 'Save your streak on a missed day.'}</div>
      ${S.plan!=='free' ? `<button class="btn small" onclick="useFreeze()" ${S.freezes<1?'disabled':''}>Use freeze</button>` : `<span class="lock-tag">${icon('lock')} Premium</span>`}</div>
    <div class="card click" onclick="go('report')"><b>Weekly report</b><div class="sub-text">Your activity and a suggestion for next step</div><span class="tag">Open →</span></div>
  </div>`;
function suggestion(){
  if(S.mistakes.length>5) return 'Clear some items in your mistake notebook. Repeated mistakes improve fastest when reviewed.';
  if((S.weekly.srs||0)<5) return 'Do a short review every day. Five cards is enough to keep the streak alive.';
  return 'Great consistency. Try a mock test to check where you stand.';
}
PAGES.report = () => `
  <button class="crumb" onclick="go('progress')">← Progress</button>
  <div class="page-h"><div><h1>Weekly report</h1><p>Your activity in this preview</p></div></div>
  <div class="grid">
    <div class="card"><b>Kana answers</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.weekly.kana||0}</div></div>
    <div class="card"><b>Kanji answers</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.weekly.kanji||0}</div></div>
    <div class="card"><b>Reviews done</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.weekly.srs||0}</div></div>
    <div class="card"><b>Mistakes to revisit</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.mistakes.length}</div></div>
  </div>
  <div class="card" style="margin-top:16px"><b>Suggestion</b><p class="sub-text" style="font-size:14px;margin-top:6px">${suggestion()}</p></div>`;

/* ══════════ PREMIUM PAGE (with preview plan switch) ══════════ */
PAGES.premium = () => `
  <div class="page-h"><div><h1>NihongoZen Premium</h1><p>Learn faster with the tools serious learners use.</p></div></div>
  <div class="card" style="margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
    <div style="flex:1"><b>Current plan: ${S.plan!=='free'?'Premium':'Free'}</b><div class="sub-text">Preview only. Real payment comes with the app backend.</div></div>
    <button class="btn ghost small" onclick="S.plan=S.plan!=='free'?'free':'premium';toast('Plan: '+S.plan);render()">Switch to ${S.plan!=='free'?'Free':'Premium'}</button>
  </div>
  <div class="grid2">
    <div class="card"><b>Free</b><div style="font-size:26px;font-weight:700;margin:6px 0">₹0</div>
      <div style="font-size:13px;color:var(--muted);line-height:1.8">Basic vocab, kana and kanji<br>Daily goal and reminders<br>Quizzes and review<br>Limited recordings</div></div>
    <div class="card" style="border:2px solid var(--accent)"><b>Premium</b><div style="font-size:26px;font-weight:700;margin:6px 0">₹299 <span style="font-size:13px;color:var(--muted)">/ month</span></div>
      <div style="font-size:13px;color:var(--muted);line-height:1.8">Mock JLPT tests with weak-area analysis<br>Streak freeze<br>Unlimited recordings<br>Offline lessons<br>Advanced stats, no ads</div>
      <button class="btn" style="width:100%;margin-top:14px" onclick="S.plan='premium';toast('Preview: Premium on');render()">Upgrade (preview)</button></div>
  </div>
  <p class="sub-text" style="text-align:center;margin-top:16px">Prices are placeholders for the preview.</p>`;

/* ══════════ PRONUNCIATION CHECK (browser speech recognition) ══════════ */
function pronounce(){
  const first=(VOCAB[S.level]||VOCAB.N4)[0];
  const out=$('pcRes');
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){ if(out) out.textContent='Speech recognition is not supported here. Try Chrome on Android.'; return; }
  const r=new SR(); r.lang='ja-JP';
  r.onresult=e=>{
    const said=e.results[0][0].transcript.trim(), ok=said.includes(first.jp);
    if(out) out.innerHTML=(ok?'<span style="color:var(--ok)">Good! ':'<span style="color:var(--bad)">Try again. ')+'You said: '+said+'</span>';
    sfx(ok);
  };
  r.onerror=()=>{ if(out) out.textContent='Could not hear you. Check microphone permission.'; };
  if(out) out.textContent='Listening…';
  r.start();
}

/* ══════════ DICTIONARY (sample entries; real data goes here) ══════════ */
const DICT = [
  {jp:'食べる', r:'たべる', en:'to eat', lv:'N4'},
  {jp:'食べ物', r:'たべもの', en:'food', lv:'N5'},
  {jp:'水', r:'みず', en:'water', lv:'N5'},
  {jp:'学校', r:'がっこう', en:'school', lv:'N5'},
  {jp:'起きる', r:'おきる', en:'to wake up', lv:'N4'},
  {jp:'準備', r:'じゅんび', en:'preparation', lv:'N4'},
  {jp:'経験', r:'けいけん', en:'experience', lv:'N3'}
];
function dictRows(q){
  q = (q||'').trim().toLowerCase();
  const hits = q ? DICT.filter(d => d.jp.includes(q) || d.r.includes(q) || d.en.toLowerCase().includes(q)) : DICT;
  if(!hits.length) return '<div class="empty">No match in the dictionary.</div>';
  const shown = hits.slice(0, 60);
  return (hits.length > 60 ? `<div class="sub-text">Showing 60 of ${hits.length}. Type more to narrow down.</div>` : '') + shown.map(d => `<div class="row click" onclick="speak('${d.r}')">
      <div class="jp">${d.jp}<small>${d.r}</small></div>
      <div class="main"><b>${d.en}</b></div>
      <span class="tag">${d.lv}</span></div>`).join('');
}
function dictSearch(v){ const el=$('dictRes'); if(el) el.innerHTML = dictRows(v); }
PAGES.dictionary = () => `
  <div class="page-h"><div><h1>Dictionary</h1><p>Search any word, kanji or reading</p></div></div>
  <input class="search" placeholder="Try 食べる, たべる, or eat" oninput="dictSearch(this.value)" style="margin-bottom:16px">
  <div id="dictRes" class="list">${dictRows('')}</div>
  <p class="sub-text" style="margin-top:14px">Sample entries for the preview. Your full dictionary data will go here.</p>`;

/* ══════════ CONVERSATION (sample sensei replies) ══════════ */
S.chat = S.chat || [{me:false, jp:'こんにちは！', en:'Hello! What did you eat today?'}];
const SENSEI = [
  {jp:'いいですね！', en:'Nice! Tell me more.'},
  {jp:'そうですか。', en:'I see. Try one more sentence.'},
  {jp:'よくできました！', en:'Good effort! Try ending with です.'}
];
function chatHTML(){
  return S.chat.map(m => m.me
    ? `<div class="bubble me"><small>${m.jp}</small>${m.en}</div>`
    : `<div class="bubble ai"><small>${m.jp}</small>${m.en}</div>`).join('');
}
function sendChat(){
  const i=$('chatIn'); const v=((i && i.value) || '').trim(); if(!v) return;
  S.chat.push({me:true, jp:v, en:v});
  S.chat.push(Object.assign({}, SENSEI[S.chat.length % SENSEI.length]));
  if(i) i.value='';
  const box=$('chatBox'); if(box) box.innerHTML = chatHTML();
  S.weekly.chat = (S.weekly.chat||0)+1;
}
PAGES.conversation = () => `
  <div class="page-h"><div><h1>Conversation ${pill()}</h1><p>Practise with the AI sensei at ${S.level}</p></div></div>
  <div id="chatBox">${chatHTML()}</div>
  <div style="display:flex;gap:10px;margin-top:16px">
    <input id="chatIn" class="search" placeholder="Type in Japanese or English…" onkeydown="if(event.key==='Enter')sendChat()">
    <button class="btn" onclick="sendChat()">Send</button></div>
  <p class="sub-text" style="margin-top:12px">Sample replies for the preview. Real sensei replies come from the app backend.</p>`;

/* ══════════ READING (sample passages) ══════════ */
const PASSAGES = [
  {t:'朝の散歩', time:'3 min', jp:'毎朝、六時に起きます。公園まで歩いて、深呼吸をします。', en:'Every morning I wake up at six. I walk to the park and take deep breaths.'},
  {t:'駅までの道', time:'4 min', jp:'家から駅まで、十分ぐらいかかります。パン屋の前を通ります。', en:'It takes about ten minutes from home to the station. I pass the bakery.'}
];
S.passage = (S.passage===undefined) ? null : S.passage;
S.showEn = !!S.showEn;
PAGES.reading = () => {
  if(S.passage===null) return `
    <div class="page-h"><div><h1>Reading ${pill()}</h1><p>Short passages at ${S.level}</p></div></div>
    <div class="list">${PASSAGES.map((p,i)=>`
      <div class="row click" onclick="S.passage=${i};S.showEn=false;render()">
        <div class="chip" style="background:var(--soft);color:var(--accent)">${i+1}</div>
        <div class="main"><b>${p.t}</b><span>${p.time} · ${S.level}</span></div>
        <span class="tag">Open</span></div>`).join('')}</div>`;
  const p = PASSAGES[S.passage];
  return `<button class="crumb" onclick="S.passage=null;render()">← Passages</button>
    <div class="page-h"><div><h1>${p.t}</h1><p>${p.time} · ${S.level}</p></div>
      <button class="btn ghost small" onclick="S.showEn=!S.showEn;render()">${S.showEn?'Hide':'Show'} translation</button></div>
    <div class="card" style="font-size:19px;line-height:2">${p.jp}</div>
    ${S.showEn ? `<div class="card" style="margin-top:12px;font-size:15px;color:var(--muted)">${p.en}</div>` : ''}
    <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
      <button class="btn small" onclick="speak('${p.jp}')">${icon('speaker')} Listen</button>
      <button class="btn ghost small" onclick="S.passage=${S.passage>0?S.passage-1:PASSAGES.length-1};S.showEn=false;render()">← Prev</button>
      <button class="btn ghost small" onclick="S.passage=${S.passage<PASSAGES.length-1?S.passage+1:0};S.showEn=false;render()">Next →</button></div>`;
};

/* ══════════ LISTENING (two tracks, same player) ══════════ */
const TRACKS = [
  {t:'Ordering food', k:'Track 01 · Dialogue', d:'1:20'},
  {t:'Station announcement', k:'Track 02 · Announcement', d:'0:45'}
];
function loadTrack(i){
  S.track=i; S.trackDone=true;
  S.player.pos=0; S.player.playing=false; S.player.a=null; S.player.b=null; S.player.loop=false;
  clearInterval(plIv); toast('Loaded: '+TRACKS[i].t); render();
}
PAGES.listening = () => {
  const p=S.player, tr=TRACKS[S.track||0], first=(VOCAB[S.level]||VOCAB.N4)[0];
  return `
  <div class="page-h"><div><h1>Listening ${pill()}</h1><p>Audio drills with speed control and A-B repeat</p></div></div>
  <div class="card" style="margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:180px"><b>Pronunciation check</b>
      <div class="sub-text">Say: <span class="jp">${first.jp}</span> (${first.r})</div>
      <div id="pcRes" style="font-size:13px"></div></div>
    <button class="btn" onclick="pronounce()">${icon('mic')} Speak</button></div>
  <div class="card" style="margin-bottom:16px">
    <b>${tr.t} · ${tr.k}</b>
    <div onclick="plSeek(event)" style="position:relative;height:10px;background:var(--soft);border-radius:8px;margin:20px 0 8px;cursor:pointer">
      ${p.a!==null&&p.b!==null?`<i style="position:absolute;left:${p.a}%;width:${p.b-p.a}%;top:0;bottom:0;background:var(--accent);opacity:.25;border-radius:8px"></i>`:''}
      ${p.a!==null?`<i style="position:absolute;left:${p.a}%;top:-5px;width:2px;height:20px;background:var(--ok)"></i>`:''}
      ${p.b!==null?`<i style="position:absolute;left:${p.b}%;top:-5px;width:2px;height:20px;background:var(--bad)"></i>`:''}
      <i id="plbar" style="position:absolute;left:0;top:0;bottom:0;width:${p.pos}%;background:var(--accent);border-radius:8px"></i></div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>${Math.round(p.pos*0.75)}s</span><span>${tr.d}</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;align-items:center">
      <button class="btn" onclick="plToggle()">${icon(p.playing?'pause':'play')} ${p.playing?'Pause':'Play'}</button>
      ${[0.75,1,1.25].map(sp=>`<button class="btn ${p.speed===sp?'':'ghost'} small" onclick="S.player.speed=${sp};render()">${sp}x</button>`).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn ghost small" onclick="S.player.a=Math.round(S.player.pos);render()">Set A</button>
      <button class="btn ghost small" onclick="S.player.b=Math.round(S.player.pos);render()">Set B</button>
      <button class="btn ghost small" onclick="S.player.loop=!S.player.loop;render()">${p.loop?'Loop: on':'Loop: off'}</button>
      <button class="btn ghost small" onclick="S.player.a=null;S.player.b=null;S.player.loop=false;render()">Clear A-B</button>
    </div>
  </div>
  <div class="list">${TRACKS.map((x,i)=>`
    <div class="row"><div class="chip" style="background:var(--soft);color:var(--accent)">${String(i+1).padStart(2,'0')}</div>
      <div class="main"><b>${x.t}</b><span>${x.k} · ${x.d}</span></div>
      <button class="btn ${(S.track||0)===i?'':'ghost'} small" onclick="loadTrack(${i})">${(S.track||0)===i?'Loaded':'Load'}</button></div>`).join('')}
  </div>`;
};

/* ══════════ FLASHCARDS linked to SRS ══════════ */
function flashGrade(q){
  const w=VOCAB[S.level]||[]; if(!w.length) return;
  const x=w[S.fcIdx%w.length];
  srsGrade(x,q);
  if(q<3){ S.mistakes.unshift({jp:x.jp, r:x.r, en:x.en, src:'Flashcards'}); S.mistakes=S.mistakes.slice(0,200); }
  S.fcIdx++; S.fcFlip=false; S.done=Math.min(S.goal,S.done+1);
  toast(q<3 ? 'Added to mistakes · back soon' : 'Known · scheduled later');
  render();
}
PAGES.flash = () => {
  const w=VOCAB[S.level]||[];
  if(!w.length) return '<div class="empty">No cards for this level.</div>';
  const x=w[S.fcIdx%w.length];
  return `<button class="crumb" onclick="S.section='vocab';render()">← Back to chapter</button>
    <div class="page-h"><div><h1>Flashcards ${pill()}</h1><p>Card ${(S.fcIdx%w.length)+1} of ${w.length} · saved to review</p></div></div>
    <div class="fc ${S.fcFlip?'flip':''}" onclick="S.fcFlip=!S.fcFlip;render()"><div class="fc-in">
      <div class="fc-f"><div><div class="jp" style="font-size:54px">${x.jp}</div><div style="font-size:12px;color:var(--muted);margin-top:8px">Tap to reveal</div></div></div>
      <div class="fc-b"><div><div style="font-size:22px;font-weight:700">${x.en}</div><div style="font-size:14px;opacity:.8;margin-top:6px">${x.r}</div></div></div></div></div>
    <div style="display:flex;gap:10px;justify-content:center;margin-top:22px;flex-wrap:wrap">
      <button class="btn ghost" onclick="S.fcIdx=Math.max(0,S.fcIdx-1);S.fcFlip=false;render()">← Prev</button>
      <button class="btn ghost" onclick="speak('${x.r}')">${icon('speaker')} Hear</button>
      ${S.fcFlip
        ? `<button class="btn bad" onclick="flashGrade(1)">Don't know</button><button class="btn ok" onclick="flashGrade(5)">Know</button>`
        : `<button class="btn" onclick="S.fcFlip=true;render()">Flip</button>`}
      <button class="btn ghost" onclick="S.fcIdx++;S.fcFlip=false;render()">Next →</button>
    </div>`;
};

/* ══════════ SINGLE ACCENT TILES + SIMPLER HOME ══════════ */
function tile(sec,ic_,title,desc){
  return `<div class="card click" onclick="go('${sec}')">
    <div class="chip" style="background:var(--soft);color:var(--accent);margin-bottom:12px">${ic_}</div>
    <b style="font-size:15px">${title}</b>
    <div class="sub-text" style="margin:3px 0 0">${desc}</div></div>`;
}
PAGES.home = () => {
  const checks=[
    {l:'Review 5 cards', d:(S.weekly.srs||0)>=5},
    {l:'Answer 8 quiz questions', d:(S.kanaStats.played+S.kanjiStats.played)>=8},
    {l:'Listen to one track', d:!!S.trackDone}
  ];
  const due = dueCards().length;
  return `
  <div class="page-h"><div><h1>Konnichiwa, Mk 👋</h1><p>Here is today's plan</p></div><span class="tag">🔥 12 day streak</span></div>
  <div class="lvls" style="margin-bottom:18px">${Object.keys(LEVELS).map(lv=>`<div class="lvl ${lv===S.level?'on':''}" onclick="setLevel('${lv}')"><b>${lv}</b><small>${LEVELS[lv].name}</small></div>`).join('')}</div>
  <div class="hero">
    <div class="txt">
      <h2>Your ${S.level} journey</h2>
      <p>Vocabulary, kanji, grammar, reading and listening for ${S.level} only.</p>
      <div class="bar"><i style="width:${LEVELS[S.level].pct}%"></i></div>
      <div style="font-size:12px;opacity:.8">${LEVELS[S.level].pct}% of ${S.level} complete</div>
      <div style="margin-top:16px"><button class="btn" onclick="go('srs')">${icon('refresh')} Review now (${due})</button></div>
    </div>
    <div style="text-align:center;position:relative;z-index:1">${ring(pctDone())}<div style="font-size:12px;opacity:.85;margin-top:6px">Goal ${S.done}/${S.goal} min</div></div>
  </div>
  <div class="card" style="margin-bottom:20px"><b>Today's plan</b>
    <div class="list" style="margin-top:10px">${checks.map(c=>`
      <div style="display:flex;gap:10px;align-items:center;font-size:14px">
        <span style="width:24px;height:24px;border-radius:8px;display:grid;place-items:center;font-size:12px;background:${c.d?'var(--ok)':'var(--soft)'};color:${c.d?'#fff':'var(--muted)'}">${c.d?'✓':''}</span>${c.l}</div>`).join('')}
    </div></div>
  <div class="grid">
    ${tile('srs','復','Review','Spaced repetition')}
    ${tile('vocab','語','Vocabulary','Chapters, audio, flashcards')}
    ${tile('verbs','動','Verb flashcards','Forms: masu, te, nai, ta')}
    ${tile('kana','あ','Kana','Charts and quiz')}
    ${tile('kanji','漢','Kanji','Reading, writing and quiz')}
    ${tile('listening','聴','Listening','Audio and pronunciation')}
    ${tile('handsfree','耳','Hands-free','Learn without the screen')}
  </div>
  <p class="sub-text" style="margin-top:16px">More sections are in the menu (☰).</p>`;
};

/* ══════════ HANDS-FREE VOICE COMMANDS (browser speech recognition) ══════════ */
let recog = null;
S.lastHeard = S.lastHeard || '';
function voiceSupported(){ return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function toggleVoice(){
  if(!voiceSupported()){ toast('Voice needs Chrome or Edge on Android/desktop'); return; }
  if(S.hf){ S.hf=false; if(recog) recog.stop(); toast('Stopped'); render(); return; }
  S.hf=true; startRecog(); toast('Listening… say Next, Repeat, Meaning or Stop'); render();
}
function startRecog(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recog = new SR();
  recog.lang = 'en-IN';
  recog.continuous = false;
  recog.interimResults = false;
  recog.onresult = e => {
    const said = (e.results[0][0].transcript || '').toLowerCase().trim();
    S.lastHeard = said;
    handleVoice(said);
  };
  recog.onerror = e => {
    if(e.error === 'not-allowed' || e.error === 'service-not-allowed'){
      S.hf = false; toast('Microphone permission denied'); render();
    }
  };
  recog.onend = () => {
    // keep listening while hands-free is on
    if(S.hf) { try { startRecog(); } catch(err) { S.hf = false; render(); } }
  };
  try { recog.start(); } catch(err) {}
}
function handleVoice(said){
  if(/\bnext\b|agla|aage/.test(said))            hfCmd('Next');
  else if(/repeat|again|phir|dobara/.test(said)) hfCmd('Repeat');
  else if(/meaning|matlab/.test(said))           hfCmd('Meaning');
  else if(/\bstop\b|ruko|band/.test(said))       hfCmd('Stop');
  else { S.lastHeard = said; render(); toast('Heard: ' + said + ' (not a command)'); }
}

/* Hands-free page: same layout, mic now starts real listening */
PAGES.handsfree = () => {
  const list = VOCAB[S.level] || VOCAB.N4;
  const w = list[S.hfIdx % list.length];
  return `<div class="page-h"><div><h1>Hands-free mode</h1><p>Learn while walking, cooking or commuting. Use voice or the big buttons.</p></div></div>
  <div class="hf">
    <button class="mic ${S.hf?'listening':''}" onclick="toggleVoice()" aria-label="Voice">${icon('mic','lg')}</button>
    <div style="font-weight:600;font-size:15px">${S.hf ? 'Listening… say a command' : 'Tap the mic to start'}</div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:6px">${S.lastHeard ? 'Last heard: “' + S.lastHeard + '”' : 'Voice ' + (S.voice?'on':'off') + ' · Speed ' + S.speed}</div>
    ${voiceSupported() ? '' : '<div class="sub-text">Voice is not supported in this browser. Buttons below still work.</div>'}
    <div class="cmds">
      <div class="cmd" onclick="hfCmd('Next')"><b>“Next”</b>Next word</div>
      <div class="cmd" onclick="hfCmd('Repeat')"><b>“Repeat”</b>Play again</div>
      <div class="cmd" onclick="hfCmd('Meaning')"><b>“Meaning”</b>Read English</div>
      <div class="cmd" onclick="hfCmd('Stop')"><b>“Stop”</b>Pause</div>
    </div>
    <div class="card" style="max-width:420px;margin:14px auto 0;padding:26px">
      <div class="tag">${S.level} · word ${(S.hfIdx % list.length)+1}</div>
      <div class="jp" style="font-size:48px;margin:8px 0">${w.jp}</div>
      <div style="font-size:16px;color:var(--muted)">${w.r} — ${w.en}</div>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:20px">
        <button class="btn ghost" onclick="hfCmd('Repeat')">${icon('repeat')} Repeat</button>
        <button class="btn" onclick="hfCmd('Next')">Next ${icon('next')}</button>
      </div>
    </div>
    <p class="sub-text" style="max-width:420px;margin:16px auto 0">Lock-screen controls work in the installed app (PWA). Voice works best in Chrome on Android.</p>
  </div>`;
};

/* ══════════ VERB FLASHCARDS ══════════ */
const VERBS = [
  {d:'食べる', r:'たべる', en:'to eat', g:'ru', masu:'食べます', te:'食べて', nai:'食べない', ta:'食べた'},
  {d:'見る', r:'みる', en:'to see', g:'ru', masu:'見ます', te:'見て', nai:'見ない', ta:'見た'},
  {d:'起きる', r:'おきる', en:'to wake up', g:'ru', masu:'起きます', te:'起きて', nai:'起きない', ta:'起きた'},
  {d:'寝る', r:'ねる', en:'to sleep', g:'ru', masu:'寝ます', te:'寝て', nai:'寝ない', ta:'寝た'},
  {d:'出る', r:'でる', en:'to leave, to exit', g:'ru', masu:'出ます', te:'出て', nai:'出ない', ta:'出た'},
  {d:'飲む', r:'のむ', en:'to drink', g:'u', masu:'飲みます', te:'飲んで', nai:'飲まない', ta:'飲んだ'},
  {d:'読む', r:'よむ', en:'to read', g:'u', masu:'読みます', te:'読んで', nai:'読まない', ta:'読んだ'},
  {d:'書く', r:'かく', en:'to write', g:'u', masu:'書きます', te:'書いて', nai:'書かない', ta:'書いた'},
  {d:'行く', r:'いく', en:'to go', g:'u', masu:'行きます', te:'行って', nai:'行かない', ta:'行った'},
  {d:'話す', r:'はなす', en:'to speak', g:'u', masu:'話します', te:'話して', nai:'話さない', ta:'話した'},
  {d:'聞く', r:'きく', en:'to listen, to ask', g:'u', masu:'聞きます', te:'聞いて', nai:'聞かない', ta:'聞いた'},
  {d:'買う', r:'かう', en:'to buy', g:'u', masu:'買います', te:'買って', nai:'買わない', ta:'買った'},
  {d:'待つ', r:'まつ', en:'to wait', g:'u', masu:'待ちます', te:'待って', nai:'待たない', ta:'待った'},
  {d:'作る', r:'つくる', en:'to make', g:'u', masu:'作ります', te:'作って', nai:'作らない', ta:'作った'},
  {d:'帰る', r:'かえる', en:'to return home', g:'u', masu:'帰ります', te:'帰って', nai:'帰らない', ta:'帰った'},
  {d:'泳ぐ', r:'およぐ', en:'to swim', g:'u', masu:'泳ぎます', te:'泳いで', nai:'泳がない', ta:'泳いだ'},
  {d:'遊ぶ', r:'あそぶ', en:'to play', g:'u', masu:'遊びます', te:'遊んで', nai:'遊ばない', ta:'遊んだ'},
  {d:'する', r:'する', en:'to do', g:'irregular', masu:'します', te:'して', nai:'しない', ta:'した'},
  {d:'来る', r:'くる', en:'to come', g:'irregular', masu:'来ます', te:'来て', nai:'来ない', ta:'来た'}
];
const GROUP_LABEL = {ru:'Ru-verb', u:'U-verb', irregular:'Irregular'};
S.vFilter = S.vFilter || 'all';
S.vIdx = S.vIdx || 0;
S.vFlip = !!S.vFlip;
S.vStats = S.vStats || {known:0, unknown:0};

function verbList(){ return S.vFilter === 'all' ? VERBS : VERBS.filter(v => v.g === S.vFilter); }
function vGrade(known){
  const list = verbList(); if(!list.length) return;
  if(known) S.vStats.known++; else { S.vStats.unknown++; S.mistakes.unshift({jp:list[S.vIdx % list.length].d, r:list[S.vIdx % list.length].r, en:list[S.vIdx % list.length].en, src:'Verbs'}); S.mistakes = S.mistakes.slice(0,200); }
  S.vIdx++; S.vFlip = false;
  S.done = Math.min(S.goal, S.done + 1);
  toast(known ? 'Known' : 'Added to mistakes');
  render();
}
PAGES.verbs = () => {
  const list = verbList();
  if(!list.length) return '<div class="empty">No verbs in this group yet.</div>';
  const v = list[S.vIdx % list.length];
  const chips = [['all','All'],['ru','Ru-verbs'],['u','U-verbs'],['irregular','Irregular']]
    .map(([k,l]) => `<button class="btn ${S.vFilter===k?'':'ghost'} small" onclick="S.vFilter='${k}';S.vIdx=0;S.vFlip=false;render()">${l}</button>`).join('');
  return `
    <div class="page-h"><div><h1>Verb flashcards ${pill()}</h1><p>${list.length} verbs · known ${S.vStats.known} · unknown ${S.vStats.unknown}</p></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px">${chips}</div>
    <div class="fc ${S.vFlip?'flip':''}" onclick="S.vFlip=!S.vFlip;render()"><div class="fc-in">
      <div class="fc-f"><div>
        <div class="jp" style="font-size:54px">${v.d}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:6px">${GROUP_LABEL[v.g]}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:8px">Tap to see the forms</div></div></div>
      <div class="fc-b"><div>
        <div style="font-size:22px;font-weight:700">${v.en}</div>
        <div style="font-size:14px;opacity:.85;margin:4px 0 10px">${v.r}</div>
        <div style="font-size:14px;line-height:1.9">
          <div><span style="opacity:.7">Polite (ます):</span> <b>${v.masu}</b></div>
          <div><span style="opacity:.7">Te-form (て):</span> <b>${v.te}</b></div>
          <div><span style="opacity:.7">Negative (ない):</span> <b>${v.nai}</b></div>
          <div><span style="opacity:.7">Past (た):</span> <b>${v.ta}</b></div></div></div></div></div></div>
    <div style="display:flex;gap:10px;justify-content:center;margin-top:22px;flex-wrap:wrap">
      <button class="btn ghost" onclick="S.vIdx=Math.max(0,S.vIdx-1);S.vFlip=false;render()">← Prev</button>
      <button class="btn ghost" onclick="speak('${v.r}')">${icon('speaker')} Hear</button>
      ${S.vFlip
        ? `<button class="btn bad" onclick="vGrade(false)">Don't know</button><button class="btn ok" onclick="vGrade(true)">Know</button>`
        : `<button class="btn" onclick="S.vFlip=true;render()">Flip</button>`}
      <button class="btn ghost" onclick="S.vIdx++;S.vFlip=false;render()">Next →</button>
    </div>
    <p class="sub-text" style="text-align:center;margin-top:16px">Ru-verbs drop る and add ます / て / ない / た. U-verbs change the last sound (う row). Irregular verbs must be memorised.</p>`;
};

/* ══════════ KANA: BEGINNER NOTES (accordion) ══════════ */
const NOTE_FLOW = (items) => `<div class="flow">${items.map(([ch,sub]) => `<div class="k">${ch}<small>${sub}</small></div>`).join('<span style="font-size:18px;color:var(--muted)">→</span>')}</div>`;
const NOTE_EX = (rows) => rows.map(([a,b,c]) => `<div class="ex"><b>${a}</b><span>${b} — ${c}</span></div>`).join('');

const KANA_NOTES = [
  {t:'What is Hiragana & Katakana?', ic:'文', open:true, body:`
    <p>Japanese has two phonetic scripts that both cover the exact same 46 core sounds, just written differently.
    <b>Hiragana</b> (curvy) is used for native Japanese words and grammar. <b>Katakana</b> (angular, straight-edged) is used for foreign words, brand names and onomatopoeia.</p>
    ${NOTE_EX([['コーヒー','coffee','koohii (katakana)'],['ありがとう','thank you','arigatou (hiragana)']])}
    <p style="margin-top:12px">Unlike English, each character is a whole syllable (a consonant plus a vowel). The chart is organised row by row: each row shares a consonant, and each column shares a vowel (a, i, u, e, o).</p>`},

  {t:'Reading exceptions', ic:'!', body:`
    <p>Most kana follow the pattern consonant + vowel exactly as spelled, but four in the chart don't. Spot them by their row: the T-row and the H-row.</p>
    <table><tr><th>Kana</th><th>Looks like</th><th>Actually said as</th></tr>
      <tr><td class="jp">し</td><td>si</td><td><b>shi</b></td></tr>
      <tr><td class="jp">ち</td><td>ti</td><td><b>chi</b></td></tr>
      <tr><td class="jp">つ</td><td>tu</td><td><b>tsu</b></td></tr>
      <tr><td class="jp">ふ</td><td>hu</td><td><b>fu</b> (soft, breathy)</td></tr></table>
    <p>These exceptions carry over to katakana (シ, チ, ツ, フ) and to every dakuten or combination built from them.</p>`},

  {t:'Dakuten (゛) & Handakuten (゜)', ic:'゛', body:`
    <p>Add two small strokes (dakuten) or a small circle (handakuten) to the upper-right corner of certain kana to change the consonant sound. No new characters to learn, just a sound shift.</p>
    ${NOTE_FLOW([['か','ka'],['が','ga']])}
    ${NOTE_FLOW([['は','ha'],['ば','ba'],['ぱ','pa']])}
    <p>Katakana follows the same corner-mark rule: カ → ガ, ハ → バ → パ.</p>`},

  {t:'Small ゃ ゅ ょ combinations', ic:'ゃ', body:`
    <p>Any kana ending in an い sound (き, し, ち, に, ひ, み, り, and their dakuten versions) can pair with a small ゃ, ゅ or ょ to form one combined syllable. The い sound disappears: it is replaced, not added.</p>
    ${NOTE_FLOW([['き+ゃ','ki + ya'],['きゃ','kya']])}
    <p>Katakana works identically: キ + ヤ → キャ (kya). Tap any tile in the Yoon grid below to hear the combined sound.</p>`},

  {t:'Small っ / ッ: the glottal stop', ic:'っ', body:`
    <p>A small っ (or katakana ッ) makes no sound of its own. It marks a tiny pause, and the consonant right after it is held or doubled. When you type it in romaji, double the first letter of the next consonant.</p>
    ${NOTE_FLOW([['いた','ita'],['いった','itta']])}
    <p>Real examples:</p>
    ${NOTE_EX([['がっこう','school','gakkou'],['きっぷ','ticket','kippu'],['まっちゃ','matcha','maccha']])}`},

  {t:'Long vowels: ー vs う', ic:'ー', body:`
    <p>In hiragana, adding う after an お-sound (こ, そ, と, の, ほ, も, よ, ろ) makes the vowel long. It takes twice as long to say, because every beat in Japanese has equal length.</p>
    ${NOTE_FLOW([['こ','ko'],['こう','kou']])}
    <p>Katakana uses a straight bar ー. It stretches whatever vowel came before it, whichever vowel it is.</p>
    ${NOTE_EX([['コーヒー','coffee','koohii'],['タクシー','taxi','takushii']])}
    <div class="callout">The long-vowel rule is not limited to お-sounds in hiragana. Any vowel can repeat after its own kana, for example おかあさん (okaasan, "mother").</div>`},

  {t:'Extended katakana for foreign sounds', ic:'ヴ', body:`
    <p>Some sounds don't exist naturally in Japanese, so a few extra katakana-only combinations were created for loanwords. These never appear in hiragana.</p>
    <table><tr><th>Combo</th><th>Sound</th><th>Example</th></tr>
      <tr><td class="jp">ファ</td><td>fa</td><td>ファン (fan)</td></tr>
      <tr><td class="jp">ティ</td><td>ti</td><td>パーティー (party)</td></tr>
      <tr><td class="jp">ディ</td><td>di</td><td>ディズニー (Disney)</td></tr>
      <tr><td class="jp">ウィ</td><td>wi</td><td>ウィキ (wiki)</td></tr>
      <tr><td class="jp">ヴァ</td><td>va</td><td>ヴァイオリン (violin)</td></tr></table>`}
];

PAGES.kana = () => `
  <div class="page-h"><div><h1>Kana</h1><p>Learn the rules first, then practise the characters</p></div>
    <button class="btn" onclick="openKanaQuiz()">${icon('bolt')} Kana Quiz</button></div>

  <h3 class="kh">Notes for beginners</h3>
  ${KANA_NOTES.map(n => `
    <details class="note" ${n.open ? 'open' : ''}>
      <summary><span class="chip" style="width:34px;height:34px;font-size:15px;background:var(--soft);color:var(--accent);border-radius:10px">${n.ic}</span>${n.t}</summary>
      <div class="nb">${n.body}</div>
    </details>`).join('')}

  <h3 class="kh">Hiragana</h3>${kanaGrid(HIRA)}
  <h3 class="kh">Katakana</h3>${kanaGrid(KATA)}
  <h3 class="kh">Dakuten & handakuten · hiragana</h3>${kanaGrid(parseKana(DAKU_H))}
  <h3 class="kh">Dakuten & handakuten · katakana</h3>${kanaGrid(parseKana(DAKU_K))}
  <h3 class="kh">Yoon · hiragana</h3>${kanaGrid(parseKana(YOON_H))}
  <h3 class="kh">Yoon · katakana</h3>${kanaGrid(parseKana(YOON_K))}
  <div class="card" style="margin-top:18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:200px"><b>Kana score</b><div style="font-size:13px;color:var(--muted)">${S.kanaStats.correct}/${S.kanaStats.played} correct overall</div></div>
    <span class="tag">${S.kanaStats.played?Math.round(S.kanaStats.correct/S.kanaStats.played*100):0}%</span></div>`;

/* ══════════ VERB CHART (groups, forms, how each form is made) ══════════ */
const VC_EXAMPLES = {
  g1: {
    label:'Group 1 · U-verbs (godan)', chip:'#4F9D69', example:'聞く · kiku (to listen)',
    rule:'Dictionary form ends in う-row sound (-u). The ending changes row by row: く → き, す → し, む → み, and so on.',
    forms:{
      dict:'kiku', nai:'kikanai', te:'kiite', ta:'kiita', polite:'kikimasu', tai:'kikitai', teiru:'kiiteiru',
      potential:'kikeru', volitional:'kikou', ba:'kikeba', tara:'kiitara', nara:'kikunara', tari:'kiitari', nakereba:'kikanakereba', prohibitive:'kiku na', imperative:'kike',
      passive:'kikareru', causative:'kikaseru', causativepassive:'kikaserareru', honorific:'oki ni naru', humble:'ukagau'
    }
  },
  g2: {
    label:'Group 2 · Ru-verbs (ichidan)', chip:'#E0679A', example:'食べる · taberu (to eat)',
    rule:'Dictionary form ends in -iru or -eru. Drop る and add the new ending directly. Very regular.',
    forms:{
      dict:'taberu', nai:'tabenai', te:'tabete', ta:'tabeta', polite:'tabemasu', tai:'tabetai', teiru:'tabeteiru',
      potential:'taberareru', volitional:'tabeyou', ba:'tabereba', tara:'tabetara', nara:'taberunara', tari:'tabetari', nakereba:'tabenakereba', prohibitive:'taberu na', imperative:'tabero',
      passive:'taberareru', causative:'tabesaseru', causativepassive:'tabesaserareru', honorific:'meshiagaru', humble:'itadaku'
    }
  },
  g3: {
    label:'Group 3 · Irregular', chip:'#E8952E', example:'する · suru (to do)',
    rule:'Only two verbs, する (suru) and くる (kuru). They do not follow any rule, so learn their forms by heart.',
    forms:{
      dict:'suru', nai:'shinai', te:'shite', ta:'shita', polite:'shimasu', tai:'shitai', teiru:'shiteiru',
      potential:'dekiru', volitional:'shiyou', ba:'sureba', tara:'shitara', nara:'suru nara', tari:'shitari', nakereba:'shinakereba', prohibitive:'suru na', imperative:'shiro',
      passive:'sareru', causative:'saseru', causativepassive:'saserareru', honorific:'nasaru', humble:'itasu'
    }
  }
};
const VC_ROWS = [
  {title:'Core forms (N5–N4)', rows:[
    ['dict','Dictionary form','Base form, as in the dictionary'],
    ['nai','Nai form (ない)','Negative: "do not"'],
    ['te','Te-form (て)','Connects actions, polite requests'],
    ['ta','Ta-form (た)','Past: "did"'],
    ['polite','Polite form (ます)','Formal "I do"'],
    ['tai','Tai form (たい)','"I want to"'],
    ['teiru','Te-iru (ている)','Ongoing action or habit']]},
  {title:'Intermediate forms (N4–N3)', rows:[
    ['potential','Potential (可能形)','"Can do"'],
    ['volitional','Volitional (意向形)','"Let us" / "I will"'],
    ['ba','Conditional ~eba','"If"'],
    ['tara','Conditional ~tara','"When / if / after"'],
    ['nara','Nara ~なら','"If it is about ~"'],
    ['tari','Tari form (~たり)','Examples: "do this, do that"'],
    ['nakereba','Nakereba (なければ)','"Must" (literally "if not")'],
    ['prohibitive','Prohibitive (禁止形)','"Do not" (strong)'],
    ['imperative','Imperative (命令形)','Commands']]},
  {title:'Advanced forms (N2–N1)', rows:[
    ['passive','Passive (受身形)','"Is done to me"'],
    ['causative','Causative (使役形)','"Make / let someone do"'],
    ['causativepassive','Causative-passive (使役受身形)','"Made to do (against will)"'],
    ['honorific','Honorific (尊敬語)','Respectful: for others'],
    ['humble','Humble (謙譲語)','Humble: for yourself']]}
];
S.vcGroup = S.vcGroup || 'g1';

PAGES.verbchart = () => {
  const g = VC_EXAMPLES[S.vcGroup];
  const chips = Object.keys(VC_EXAMPLES).map(k => {
    const on = S.vcGroup === k;
    return `<button class="btn small ${on?'':'ghost'}" style="${on?'background:'+VC_EXAMPLES[k].chip:''}" onclick="S.vcGroup='${k}';render()">${VC_EXAMPLES[k].label}</button>`;
  }).join('');
  return `
  <div class="page-h"><div><h1>Verb chart ${pill()}</h1><p>How Japanese verbs change, from N5 to N1</p></div></div>

  <div class="card" style="margin-bottom:16px">
    <b>Bacchon ko samjhane ka tarika</b>
    <div class="list" style="margin-top:10px;font-size:14px;line-height:1.7">
      <div><b>Group 1 (U-verbs):</b> Dictionary form ends in -u (kiku, nomu, kau). The ending changes row by row.</div>
      <div><b>Group 2 (Ru-verbs):</b> Ends in -iru or -eru (taberu, miru). Drop る and add the ending. Simplest group.</div>
      <div><b>Group 3 (Irregular):</b> Only する (suru) and くる (kuru). Learn their forms by heart.</div>
    </div>
  </div>

  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${chips}</div>
  <div class="card" style="margin-bottom:18px">
    <b>${g.label}</b>
    <div class="sub-text" style="margin:4px 0 6px">Example: ${g.example}</div>
    <div style="font-size:14px;line-height:1.6">${g.rule}</div>
  </div>

  ${VC_ROWS.map(sec => `
    <h3 class="kh">${sec.title}</h3>
    <div class="card" style="padding:0;overflow:hidden;margin-bottom:14px">
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr style="background:var(--soft)"><th style="text-align:left;padding:10px 14px">Form</th><th style="text-align:left;padding:10px 14px">${g.example}</th></tr>
        ${sec.rows.map(([k,label,note]) => `
          <tr style="border-top:1px solid var(--line)">
            <td style="padding:11px 14px"><b>${label}</b><div class="sub-text" style="margin:2px 0 0;font-size:12px">${note}</div></td>
            <td style="padding:11px 14px;font-family:'Noto Serif JP',serif;font-size:16px;color:var(--accent);cursor:pointer" onclick="speak('${g.forms[k]}')">${g.forms[k]}</td>
          </tr>`).join('')}
      </table>
    </div>`).join('')}

  <p class="sub-text" style="margin-top:6px">Tap any form to hear it. Forms are for the example verb shown above. Learn the pattern, then try it with other verbs in Verb flashcards.</p>`;
};

/* ══════════ VERB CONJUGATION CHART (tab inside Verb flashcards) ══════════ */
const VERB_FLASH_PAGE = PAGES.verbs;   // keep the flashcard page from block 4
S.vTab = S.vTab || 'cards';
S.cTab = S.cTab || 'core';

const CONJ = {
  core: {
    label: 'Core (N5–N4)',
    rows: [
      ['Dictionary form (辞書形)', '', 'kiku', 'taberu', 'suru / kuru'],
      ['Nai form (ない形)', '', 'kikanai', 'tabenai', 'shinai / konai'],
      ['Te form (て形)', '', 'kiite', 'tabete', 'shite / kite'],
      ['Ta form (た形)', '', 'kiita', 'tabeta', 'shita / kita'],
      ['Polite form (丁寧語)', '', 'kikimasu', 'tabemasu', 'shimasu / kimasu'],
      ['Tai form (たい形)', 'want to', 'kikitai', 'tabetai', 'shitai / kitai'],
      ['Te-iru form (ている)', 'ongoing / habit', 'kiiteiru', 'tabeteiru', 'shiteiru / kiteiru']
    ]
  },
  mid: {
    label: 'Intermediate (N4–N3)',
    rows: [
      ['Potential (可能形)', 'can do', 'kikeru', 'taberareru', 'dekiru / korareru'],
      ['Volitional (意向形)', "let's / I will", 'kikou', 'tabeyou', 'shiyou / koyou'],
      ['Conditional ~eba (〜ば)', 'if', 'kikeba', 'tabereba', 'sureba / kureba'],
      ['Conditional ~tara (〜たら)', 'when / if', 'kiitara', 'tabetara', 'shitara / kitara'],
      ['Nara ~なら', 'as for, if it is', 'kiku nara', 'taberu nara', 'suru nara / kuru nara'],
      ['Tari ~たり', 'examples: X and Y', 'kiitari', 'tabetari', 'shitari / kitari'],
      ['Nakereba ~なければ', 'must', 'kikanakereba', 'tabenakereba', 'shinakereba / konakereba'],
      ['Prohibitive (禁止形)', "don't do", 'kiku na', 'taberu na', 'suru na / kuru na'],
      ['Imperative (命令形)', 'command', 'kike', 'tabero', 'shiro / koi']
    ]
  },
  adv: {
    label: 'Advanced (N2–N1)',
    rows: [
      ['Passive (受身形)', 'is done to me', 'kikareru', 'taberareru', 'sareru / korareru'],
      ['Causative (使役形)', 'make / let someone do', 'kikaseru', 'tabesaseru', 'saseru / kosaseru'],
      ['Causative-passive', 'forced to do', 'kikaserareru', 'tabesaserareru', 'saserareru / kosaserareru'],
      ['Honorific (尊敬語)', 'respectful', 'okiki ni naru', 'otabe ni naru', 'nasaru / irassharu'],
      ['Humble (謙譲語)', 'humble', 'ukagau', 'itadaku', 'itasu / mairu']
    ]
  }
};

const GROUP_INFO = [
  {n:'Group 1', name:'U-verbs (godan)', dot:'#4F9D69', text:'Dictionary form ends in -u. The ending changes row by row (kiku, nomu, kau). Each row changes the last sound.'},
  {n:'Group 2', name:'Ru-verbs (ichidan)', dot:'#C75B8E', text:'Ends in -iru or -eru (taberu, miru). Drop the -ru and add the new ending. The simplest group.'},
  {n:'Group 3', name:'Irregular', dot:'#D98B2B', text:'Only two verbs: suru (do) and kuru (come). They have their own rules, so memorise them.'}
];

function renderChart(){
  const tabs = [['core','Core'],['mid','Intermediate'],['adv','Advanced']]
    .map(([k,l]) => `<button class="btn ${S.cTab===k?'':'ghost'} small" onclick="S.cTab='${k}';render()">${l}</button>`).join('');
  const data = CONJ[S.cTab];
  return `
    <div class="page-h"><div><h1>Conjugation chart</h1><p>How verbs change, from N5 to N1</p></div></div>

    <div class="card" style="margin-bottom:16px">
      <b>How to read this chart</b>
      <div class="list" style="margin-top:10px">${GROUP_INFO.map(g => `
        <div style="display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.6">
          <span style="width:12px;height:12px;border-radius:50%;background:${g.dot};margin-top:6px;flex-shrink:0"></span>
          <div><b>${g.n}: ${g.name}.</b> ${g.text}</div></div>`).join('')}
      </div>
      <p class="sub-text" style="margin:12px 0 0">Trick: remember the colours. Green = Group 1, pink = Group 2, orange = irregular.</p>
    </div>

    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">${tabs}</div>

    <div class="card" style="padding:0;overflow:hidden">
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:14px;min-width:560px">
          <thead><tr style="background:var(--soft)">
            <th style="text-align:left;padding:12px 14px">Form</th>
            <th style="text-align:left;padding:12px 14px"><span style="color:#4F9D69">●</span> Group 1</th>
            <th style="text-align:left;padding:12px 14px"><span style="color:#C75B8E">●</span> Group 2</th>
            <th style="text-align:left;padding:12px 14px"><span style="color:#D98B2B">●</span> Group 3</th>
          </tr></thead>
          <tbody>${data.rows.map(([form,hint,g1,g2,g3]) => `
            <tr style="border-top:1px solid var(--line)">
              <td style="padding:12px 14px"><b>${form}</b>${hint ? `<div style="font-size:12px;color:var(--muted)">${hint}</div>` : ''}</td>
              <td style="padding:12px 14px;color:#4F9D69;font-weight:600">${g1}</td>
              <td style="padding:12px 14px;color:#C75B8E;font-weight:600">${g2}</td>
              <td style="padding:12px 14px;color:#D98B2B;font-weight:600">${g3}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <p class="sub-text" style="margin-top:14px">Use the Flashcards tab to practise these forms with the Know / Don't know system.</p>`;
}

PAGES.verbs = () => {
  const tabBar = `
    <div style="display:flex;gap:8px;margin-bottom:18px;flex-wrap:wrap">
      <button class="btn ${S.vTab==='cards'?'':'ghost'} small" onclick="S.vTab='cards';render()">${icon('refresh')} Flashcards</button>
      <button class="btn ${S.vTab==='chart'?'':'ghost'} small" onclick="S.vTab='chart';render()">${icon('book')} Conjugation chart</button>
    </div>`;
  if(S.vTab === 'chart') return tabBar + renderChart();
  return tabBar
    + `<div class="card" style="margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
         <div style="flex:1;min-width:200px"><b>Confused by the forms?</b><div class="sub-text">Read the chart to see how each group changes.</div></div>
         <button class="btn ghost small" onclick="S.vTab='chart';render()">Open conjugation chart</button></div>`
    + VERB_FLASH_PAGE();
};

/* ══════════ STUDY BOOKS: Grammar, Vocabulary, Reading, Listening ══════════
   Structure: Level → Book → Lesson/Week → (Grammar: chapter list → pattern → examples & explanation)
   All content below is DEMO. Replace DEMO_UNITS / the lesson data with real book data later.
   ═══════════════════════════════════════════════════════════════════════ */
const BOOKS = {
  N5: [{id:'mnn1', name:'Minna no Nihongo I',       unitName:'Lesson', units:25}],
  N4: [{id:'mnn2', name:'Minna no Nihongo II',      unitName:'Lesson', units:25}],
  N3: [{id:'sm-n3', name:'Nihongo So-Matome N3',    unitName:'Week',   units:12},
       {id:'mnn-n3', name:'Minna no Nihongo (N3 track)', unitName:'Lesson', units:24}],
  N2: [{id:'sm-n2', name:'Nihongo So-Matome N2',    unitName:'Week',   units:12}],
  N1: [{id:'sm-n1', name:'Nihongo So-Matome N1',    unitName:'Week',   units:12}]
};
// Real sample content (demo) for the first lesson of Minna no Nihongo I only.
const DEMO_GRAMMAR = {
  mnn1: {1: {
    patterns: [
      {form:'N1 は N2 です', meaning:'N1 is N2', note:'は marks the topic. です is the polite copula.'},
      {form:'N ですか', meaning:'Question form', note:'Add か at the end to make a yes/no question.'},
      {form:'N1 も N2 です', meaning:'N1 is also N2', note:'も replaces は when you mean “too”.'},
      {form:'N じゃありません', meaning:'is not N (polite negative)', note:'Negative form of です.'},
      {form:'N1 の N2', meaning:'N2 of / belonging to N1', note:'の links two nouns.'}
    ],
    examples: [
      {jp:'わたしはマリアです。', en:'I am Maria.'},
      {jp:'あなたはアメリカ人ですか。', en:'Are you American?'},
      {jp:'はい、アメリカ人です。', en:'Yes, I am American.'},
      {jp:'いいえ、アメリカ人じゃありません。', en:'No, I am not American.'},
      {jp:'わたしも学生です。', en:'I am also a student.'}
    ],
    explanation: 'This lesson teaches how to say who you are and what you are, and how to ask and answer simple yes/no questions about identity. は introduces the topic, です ends the sentence politely, and か turns a statement into a question.'
  }}
};
function demoUnit(book, n){
  const real = DEMO_GRAMMAR[book.id] && DEMO_GRAMMAR[book.id][n];
  const label = book.unitName + ' ' + n;
  return {
    no: n,
    title: label + ' (demo)',
    grammar: real || {
      patterns: [{form:'Demo pattern', meaning:'Pattern meaning goes here', note:'Replace with book content'}],
      examples: [{jp:'デモの例文です。', en:'Demo example. Replace with book content.'}],
      explanation: 'Demo explanation for ' + label + '. Replace with the book explanation.'
    },
    vocab: [
      {jp:'デモ1', romaji:'demo 1', en:'demo word 1'},
      {jp:'デモ2', romaji:'demo 2', en:'demo word 2'},
      {jp:'デモ3', romaji:'demo 3', en:'demo word 3'}
    ],
    reading: {title: label + ' reading', jp:'これはデモの文章です。', en:'This is a demo passage. Replace with the book reading.'},
    listening: [{title: label + ' · track 1', audio:'assets/audio/' + book.id + '-' + String(n).padStart(2,'0') + '-01.mp3'}]
  };
}
const bookOf = (id) => (BOOKS[S.level] || []).find(b => b.id === id);
S.study = S.study || {
  gram:{book:null, unit:null, step:0},
  vocab:{book:null, unit:null},
  read:{book:null, unit:null, showEn:false},
  listen:{book:null, unit:null}
};

const unitWord = (b) => b.unitName === 'Week' ? 'weeks' : b.unitName === 'Day' ? 'days' : 'lessons';
function bookPicker(sec, title){
  const books = BOOKS[S.level] || [];
  return `<div class="page-h"><div><h1>${title} ${pill()}</h1><p>Choose a book for ${S.level}</p></div></div>
    <div class="grid">${books.map(b => `
      <div class="card click" onclick="pickBook('${sec}','${b.id}')">
        <div class="chip" style="background:var(--soft);color:var(--accent);margin-bottom:10px">${b.unitName === 'Week' ? 'W' : b.unitName === 'Day' ? 'D' : 'L'}</div>
        <b>${b.name}</b>
        <div class="sub-text">${b.units} ${unitWord(b)}</div>
      </div>`).join('')}</div>`;
}
function pickBook(sec, id){
  S.study[sec].book = id; S.study[sec].unit = null; S.study[sec].step = 0; S.study[sec].showEn = false;
  render();
}
function ensureBook(sec){
  const books = BOOKS[S.level] || [];
  if(!S.study[sec].book && books.length === 1) S.study[sec].book = books[0].id;
  return S.study[sec].book ? bookOf(S.study[sec].book) : null;
}
function unitList(sec, book, title){
  const bl = (BOOKS[S.level] || []).length > 1
    ? `<button class="crumb" onclick="S.study['${sec}'].book=null;S.study['${sec}'].unit=null;render()">← Books</button>` : '';
  const list = (book.unitNos || Array.from({length: book.units}, (_, i) => i + 1)).map(n => demoUnit(book, n));
  return `${bl}
    <div class="page-h"><div><h1>${title} ${pill()}</h1><p>${book.name} · ${book.units} ${unitWord(book)}</p></div></div>
    <div class="list">${list.map(u => `
      <div class="row click" onclick="openUnit('${sec}',${u.no})">
        <div class="chip" style="background:var(--soft);color:var(--accent)">${u.no}</div>
        <div class="main"><b>${book.unitName} ${u.no}</b><span>${u.title.replace(' (demo)','')}</span></div>
        <span class="tag">Open</span></div>`).join('')}</div>
    <p class="sub-text" style="margin-top:12px">Demo titles. Real lesson names come with the book data.</p>`;
}
function openUnit(sec, n){ S.study[sec].unit = n; S.study[sec].step = 0; S.study[sec].showEn = false; render(); }
function backUnits(sec){ S.study[sec].unit = null; S.study[sec].step = 0; render(); }

/* GRAMMAR: page 1 chapter list → page 2 pattern → page 3 examples and explanation */
PAGES.grammar = () => {
  const book = ensureBook('gram');
  if(!book) return bookPicker('gram', 'Grammar');
  const st = S.study.gram;
  if(st.unit == null) return unitList('gram', book, 'Grammar');
  const u = demoUnit(book, st.unit), g = u.grammar;
  const steps = ['Pattern', 'Examples & explanation'];
  const stepper = `<div class="controls" style="justify-content:flex-start;margin:0 0 14px">
      ${steps.map((t, i) => `<button class="btn btn-sm ${st.step === i ? '' : 'btn-ghost'}" onclick="S.study.gram.step=${i};render()">${i + 2}. ${t}</button>`).join('')}
    </div>`;
  const body = st.step === 0
    ? `<div class="list">${g.patterns.map(p => `
        <div class="row" style="align-items:flex-start">
          <div class="main"><b class="jp" style="font-size:17px">${p.form}</b><span>${p.meaning}</span>
          <div class="sub-text" style="margin:6px 0 0">${p.note}</div></div></div>`).join('')}</div>`
    : `<div class="section-title">Examples</div>
       <div class="list">${g.examples.map(e => `
         <div class="row"><div class="jp-big" style="min-width:0;font-size:18px">${e.jp}</div>
           <div class="main"><span>${e.en}</span></div>
           <button class="spk" onclick="event.stopPropagation();speak('${e.jp.replace(/['"]/g, '')}')" aria-label="Hear">${icon('speaker')}</button></div>`).join('')}</div>
       <div class="section-title">Explanation</div>
       <div class="card"><p style="font-size:14px;line-height:1.7">${g.explanation}</p></div>`;
  const nav = `<div class="controls" style="justify-content:space-between">
      <button class="btn btn-ghost" onclick="${st.step === 0 ? 'backUnits(\'gram\')' : 'S.study.gram.step=0;render()'}">← ${st.step === 0 ? 'Chapters' : 'Pattern'}</button>
      ${st.step === 0 ? `<button class="btn" onclick="S.study.gram.step=1;render()">Examples →</button>`
        : `<button class="btn" onclick="${st.unit < (book.lastUnit || book.units) ? 'S.study.gram.unit=' + (st.unit + 1) + ';S.study.gram.step=0;render()' : 'backUnits(\'gram\')'}">Next ${book.unitName.toLowerCase()} →</button>`}
    </div>`;
  return `<button class="crumb" onclick="backUnits('gram')">← ${book.unitName}s</button>
    <div class="page-h"><div><h1>${book.unitName} ${st.unit} · Grammar</h1><p>${u.title}</p></div></div>
    ${stepper}${body}<div style="margin-top:18px">${nav}</div>`;
};

/* VOCABULARY: book → lesson → words */
PAGES.vocab = () => {
  const book = ensureBook('vocab');
  if(!book) return bookPicker('vocab', 'Vocabulary');
  const st = S.study.vocab;
  if(st.unit == null) return unitList('vocab', book, 'Vocabulary');
  const u = demoUnit(book, st.unit);
  return `<button class="crumb" onclick="backUnits('vocab')">← ${book.unitName}s</button>
    <div class="page-h"><div><h1>${book.unitName} ${st.unit} · Vocabulary</h1><p>${u.title}</p></div></div>
    <div class="list">${u.vocab.map(w => `
      <div class="row">
        <div class="jp-big">${w.jp}<small>${w.romaji}</small></div>
        <div class="main"><b>${w.en}</b></div>
        <button class="spk" onclick="speak('${w.jp}')" aria-label="Hear">${icon('speaker')}</button></div>`).join('')}</div>
    <div class="controls" style="justify-content:space-between;margin-top:16px">
      <button class="btn btn-ghost" onclick="${st.unit > (book.firstUnit == null ? 1 : book.firstUnit) ? 'openUnit(\'vocab\',' + (st.unit - 1) + ')' : 'backUnits(\'vocab\')'}">← Previous</button>
      <button class="btn" onclick="${st.unit < (book.lastUnit || book.units) ? 'openUnit(\'vocab\',' + (st.unit + 1) + ')' : 'backUnits(\'vocab\')'}">Next →</button>
    </div>`;
};

/* READING: book → lesson → passage */
PAGES.reading = () => {
  const book = ensureBook('read');
  if(!book) return bookPicker('read', 'Reading');
  const st = S.study.read;
  if(st.unit == null) return unitList('read', book, 'Reading');
  const u = demoUnit(book, st.unit);
  return `<button class="crumb" onclick="backUnits('read')">← ${book.unitName}s</button>
    <div class="page-h"><div><h1>${u.reading.title}</h1><p>${book.name}</p></div>
      <button class="btn ghost small" onclick="S.study.read.showEn=!S.study.read.showEn;render()">${st.showEn ? 'Hide' : 'Show'} translation</button></div>
    <div class="card" style="font-size:19px;line-height:2">${u.reading.jp}</div>
    ${st.showEn ? `<div class="card" style="margin-top:12px;font-size:15px;color:var(--muted)">${u.reading.en}</div>` : ''}
    <div class="controls" style="justify-content:space-between;margin-top:16px">
      <button class="btn btn-ghost" onclick="${st.unit > (book.firstUnit == null ? 1 : book.firstUnit) ? 'openUnit(\'read\',' + (st.unit - 1) + ')' : 'backUnits(\'read\')'}">← Previous</button>
      <button class="btn" onclick="${st.unit < (book.lastUnit || book.units) ? 'openUnit(\'read\',' + (st.unit + 1) + ')' : 'backUnits(\'read\')'}">Next →</button>
    </div>`;
};

/* LISTENING: book → lesson → tracks */
PAGES.listening = () => {
  const book = ensureBook('listen');
  if(!book) return bookPicker('listen', 'Listening');
  const st = S.study.listen;
  if(st.unit == null) return unitList('listen', book, 'Listening');
  const u = demoUnit(book, st.unit);
  return `<button class="crumb" onclick="backUnits('listen')">← ${book.unitName}s</button>
    <div class="page-h"><div><h1>${book.unitName} ${st.unit} · Listening</h1><p>${book.name}</p></div></div>
    <div class="list">${u.listening.map(t => `
      <div class="row"><div class="chip" style="background:var(--soft);color:var(--accent)">${icon('play')}</div>
        <div class="main"><b>${t.title}</b><span>Audio file: ${t.audio}</span></div>
        <button class="btn btn-sm" onclick="toast('Audio plays once the file is added')">Play</button></div>`).join('')}</div>
    <div class="controls" style="justify-content:space-between;margin-top:16px">
      <button class="btn btn-ghost" onclick="${st.unit > (book.firstUnit == null ? 1 : book.firstUnit) ? 'openUnit(\'listen\',' + (st.unit - 1) + ')' : 'backUnits(\'listen\')'}">← Previous</button>
      <button class="btn" onclick="${st.unit < (book.lastUnit || book.units) ? 'openUnit(\'listen\',' + (st.unit + 1) + ')' : 'backUnits(\'listen\')'}">Next →</button>
    </div>`;
};

/* ══════════ STUDY TIMER (menu) ══════════ */
const TIMER_PRESETS = [
  {m:25, label:'25m', ic:'🍅'}, {m:5, label:'5m', ic:'☕'},
  {m:15, label:'15m', ic:'🌿'}, {m:45, label:'45m', ic:'🎯'}
];
S.timer = S.timer || {min:25, left:25*60, running:false};
let tmIv = null;
const fmtTime = (sec) => String(Math.floor(sec/60)).padStart(2,'0') + ':' + String(sec%60).padStart(2,'0');
function timerSet(m){ clearInterval(tmIv); S.timer = {min:m, left:m*60, running:false}; render(); }
function timerToggle(){
  const t = S.timer;
  if(t.running){ t.running = false; clearInterval(tmIv); render(); return; }
  if(t.left <= 0) t.left = t.min * 60;
  t.running = true;
  clearInterval(tmIv);
  tmIv = setInterval(() => {
    t.left--;
    const el = $('tmDisp'); if(el) el.textContent = fmtTime(t.left);
    if(t.left <= 0){ clearInterval(tmIv); t.running = false; timerDone(); }
  }, 1000);
  render();
}
function timerReset(){ clearInterval(tmIv); S.timer.running = false; S.timer.left = S.timer.min * 60; render(); }
function timerDone(){
  tone(880, .3); tone(660, .3, 'sine', .07, .35);
  if(navigator.vibrate) navigator.vibrate([200,100,200]);
  S.done = Math.min(S.goal, S.done + S.timer.min);
  toast('Session complete. Take a short break.');
  render();
}
PAGES.timer = () => {
  const t = S.timer;
  const total = t.min * 60, pct = Math.round((1 - t.left / total) * 100);
  return `<div class="page-h"><div><h1>Study timer</h1><p>Focus in short sessions, then take a break.</p></div></div>
    <div class="card" style="max-width:520px;margin:0 auto;padding:26px 22px">
      <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700;margin-bottom:14px">Study timer</div>
      <div class="controls" style="justify-content:flex-start;margin:0 0 18px">
        ${TIMER_PRESETS.map(p => `<button class="btn btn-sm ${t.min === p.m ? '' : 'btn-ghost'}" onclick="timerSet(${p.m})">${p.ic} ${p.label}</button>`).join('')}
      </div>
      <div id="tmDisp" class="timer" style="text-align:center;font-size:72px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.1">${fmtTime(t.left)}</div>
      <div class="bar" style="margin:14px 0 0"><i style="width:${pct}%"></i></div>
      <div class="controls" style="margin-top:20px">
        <button class="btn" style="min-width:140px" onclick="timerToggle()">${icon(t.running ? 'pause' : 'play')} ${t.running ? 'Pause' : 'Start'}</button>
        <button class="btn btn-ghost" onclick="timerReset()" aria-label="Reset">${icon('refresh')} Reset</button>
      </div>
      <p class="sub-text" style="text-align:center;margin-top:16px">Finishing a session adds ${t.min} minutes to today's goal.</p>
    </div>`;
};

/* ══════════ GRAMMAR: pattern list → pattern detail (one page per pattern) ══════════ */
const GRAM_L1 = [
  {form:'N1 は N2 です', romaji:'N1 wa N2 desu',
   meaning:'N1 is N2.',
   what:'Used to state what something or someone is: a name, a job, a nationality, or a thing.',
   where:'Self-introductions, saying your job or nationality, identifying objects ("this is a book").',
   why:'は marks the topic (what we are talking about). です is the polite ending that turns the sentence into a statement. Together they give the basic "X is Y" pattern.',
   examples:[
     {jp:'わたしはマリアです。', ro:'Watashi wa Maria desu.', en:'I am Maria.', img:'👩', cap:'a person introducing herself'},
     {jp:'わたしは学生です。', ro:'Watashi wa gakusei desu.', en:'I am a student.', img:'🎒', cap:'a student with a bag'},
     {jp:'これは本です。', ro:'Kore wa hon desu.', en:'This is a book.', img:'📘', cap:'a book'}],
   mistake:'Do not say わたしがです. Use は for the topic, not が, in this pattern.'},
  {form:'N1 は N2 じゃ（では）ありません', romaji:'N1 wa N2 ja (dewa) arimasen',
   meaning:'N1 is not N2.',
   what:'The polite negative of "N1 is N2". It says that something is not that thing.',
   where:'Denying a statement: "I am not American", "This is not a book".',
   why:'じゃ (or では) is the negative of です in spoken Japanese. ありません is the polite form of ない (does not exist / is not), so the phrase means "is not" politely. では is the written/careful form and じゃ is the casual spoken one.',
   examples:[
     {jp:'わたしはアメリカ人じゃありません。', ro:'Watashi wa Amerikajin ja arimasen.', en:'I am not American.', img:'🌍', cap:'a world map'},
     {jp:'これは本じゃありません。', ro:'Kore wa hon ja arimasen.', en:'This is not a book.', img:'📄', cap:'a sheet of paper'}],
   mistake:'Do not combine です with ありません. Use じゃ/では in front of ありません.'},
  {form:'N1 は N2 ですか', romaji:'N1 wa N2 desu ka',
   meaning:'Is N1 N2?',
   what:'The yes/no question form of "N1 is N2".',
   where:'Asking someone about their name, job, nationality, or confirming a fact.',
   why:'か is a question particle added at the end of the polite statement. You do not change the word order; the か alone tells the listener it is a question.',
   examples:[
     {jp:'あなたは学生ですか。', ro:'Anata wa gakusei desu ka?', en:'Are you a student?', img:'❓', cap:'a question mark'},
     {jp:'はい、学生です。', ro:'Hai, gakusei desu.', en:'Yes, I am a student.', img:'✅', cap:'a check mark'},
     {jp:'いいえ、学生じゃありません。', ro:'Iie, gakusei ja arimasen.', en:'No, I am not a student.', img:'❌', cap:'a cross mark'}],
   mistake:'Do not add a question mark in speech. Only か tells the listener it is a question.'},
  {form:'N も', romaji:'N mo',
   meaning:'N too / N also.',
   what:'Replaces は or が when you say that the same thing is true for another person or thing.',
   where:'When you mention a second person who shares the same fact: "Miller is also a student".',
   why:'も adds the meaning "also". It takes the place of は, because the topic is now the new person, and も already tells us it is linked to the earlier one.',
   examples:[
     {jp:'わたしも学生です。', ro:'Watashi mo gakusei desu.', en:'I am also a student.', img:'🧑‍🎓', cap:'two students'},
     {jp:'ミラーさんも日本人です。', ro:'Mirā-san mo Nihonjin desu.', en:'Mr. Miller is also Japanese.', img:'🇯🇵', cap:'a Japanese flag'}],
   mistake:'Do not say は and も together. Use も instead of は.'},
  {form:'N1 の N2', romaji:'N1 no N2',
   meaning:'N2 of N1 / N1\'s N2.',
   what:'Connects two nouns. The first noun describes or owns the second.',
   where:'Saying whose something is, or what kind of thing something is: "my book", "Tanaka\'s car".',
   why:'の links two nouns. The second noun is the main thing, and the first noun explains it. It works like an apostrophe-s in English.',
   examples:[
     {jp:'これはわたしの本です。', ro:'Kore wa watashi no hon desu.', en:'This is my book.', img:'📕', cap:'a book'},
     {jp:'田中さんの車です。', ro:'Tanaka-san no kuruma desu.', en:'It is Mr. Tanaka\'s car.', img:'🚗', cap:'a car'}],
   mistake:'Do not use の when the second word is a verb or adjective. It only links nouns.'},
  {form:'〜さん', romaji:'~san',
   meaning:'Polite title added after a name.',
   what:'A polite title for other people, added after their name or job.',
   where:'Addressing or talking about other people: 田中さん (Mr./Ms. Tanaka), ミラーさん.',
   why:'さん shows respect. You never use it for yourself, because adding さん to your own name would sound strange.',
   examples:[
     {jp:'田中さんは先生です。', ro:'Tanaka-san wa sensei desu.', en:'Mr. Tanaka is a teacher.', img:'👨‍🏫', cap:'a teacher'},
     {jp:'ミラーさんは会社員です。', ro:'Mirā-san wa kaishain desu.', en:'Ms. Miller is an office worker.', img:'💼', cap:'a briefcase'}],
   mistake:'Do not add さん to your own name.'}
];

function placeholderPatterns(book, n){
  return [1,2,3].map(i => ({
    form:'Demo pattern ' + i, romaji:'demo pattern ' + i,
    meaning:'Meaning goes here.', what:'What the pattern means. Add from the book.',
    where:'Where it is used. Add from the book.', why:'Why it works this way. Add from the book.',
    examples:[{jp:'デモの例文です。', ro:'Demo no reibun desu.', en:'Demo example. Add from the book.', img:'🖼️', cap:'photo to add'}],
    mistake:'Common mistake. Add from the book.'
  }));
}
demoUnit = function(book, n){
  const real = (book.id === 'mnn1' && n === 1) ? GRAM_L1 : placeholderPatterns(book, n);
  const label = book.unitName + ' ' + n;
  return {
    no:n, title: label + ' (demo)',
    patterns: real,
    vocab: [{jp:'デモ1', romaji:'demo 1', en:'demo word 1'}, {jp:'デモ2', romaji:'demo 2', en:'demo word 2'}, {jp:'デモ3', romaji:'demo 3', en:'demo word 3'}],
    reading: {title: label + ' reading', jp:'これはデモの文章です。', en:'This is a demo passage. Replace with the book reading.'},
    listening: [{title: label + ' · track 1', audio:'assets/audio/' + book.id + '-' + String(n).padStart(2,'0') + '-01.mp3'}]
  };
};

function openPattern(i){ S.study.gram.pattern = i; render(); }
function closePattern(){ S.study.gram.pattern = null; render(); }

PAGES.grammar = () => {
  const book = ensureBook('gram');
  if(!book) return bookPicker('gram', 'Grammar');
  const st = S.study.gram;
  if(st.unit == null) return unitList('gram', book, 'Grammar');
  const u = demoUnit(book, st.unit);

  if(st.pattern === null || st.pattern === undefined){
    return `<button class="crumb" onclick="backUnits('gram')">← ${book.unitName}s</button>
      <div class="page-h"><div><h1>${book.unitName} ${st.unit} · Grammar</h1><p>Tap a pattern to read its full explanation.</p></div></div>
      <div class="pattern-list">${u.patterns.map((p, i) => `
        <div class="pattern-card" role="button" tabindex="0" onclick="openPattern(${i})">
          <div class="pattern-text">
            <div class="pattern-form jp">${p.form}</div>
            <div class="pattern-romaji">${p.romaji}</div>
          </div>
          <button class="view-btn" onclick="event.stopPropagation();openPattern(${i})">View Detail →</button>
        </div>`).join('')}</div>`;
  }

  const i = st.pattern, p = u.patterns[i];
  const prev = i > 0 ? `openPattern(${i - 1})` : 'closePattern()';
  const next = i < u.patterns.length - 1 ? `openPattern(${i + 1})` : 'closePattern()';
  return `<button class="crumb" onclick="closePattern()">← Patterns</button>
    <div class="detail-head">
      <div class="detail-kicker">${book.unitName} ${st.unit} · Pattern ${i + 1} of ${u.patterns.length}</div>
      <div class="detail-form jp">${p.form}</div>
      <div class="detail-romaji">${p.romaji}</div>
      <div class="detail-meaning">${p.meaning}</div>
    </div>
    <section class="detail-sec"><h3>What it means</h3><p>${p.what}</p></section>
    ${p.where ? `<section class="detail-sec"><h3>Where it is used</h3><p>${p.where}</p></section>` : ""}
    ${p.why ? `<section class="detail-sec"><h3>Why it works this way</h3><p>${p.why}</p></section>` : ""}
    <section class="detail-sec">
      <h3>Examples</h3>
      ${p.examples.map(e => `
        <div class="example">
          <div class="photo-slot" aria-label="${e.cap}"><span>${e.img}</span><small>Photo: ${e.cap}</small></div>
          <div class="example-text">
            <div class="example-jp jp">${e.jp}</div>
            <div class="example-ro">${e.ro}</div>
            <div class="example-en">${e.en}</div>
          </div>
          <button class="spk" onclick="speak('${e.jp}')" aria-label="Hear example">${icon('speaker')}</button>
        </div>`).join('')}
    </section>
    ${p.mistake ? `<section class="detail-sec warn"><h3>Common mistake</h3><p>${p.mistake}</p></section>` : ""}
    <div class="detail-nav">
      <button class="btn btn-ghost" onclick="${prev}">← ${i > 0 ? 'Previous' : 'All patterns'}</button>
      <button class="btn" onclick="${next}">${i < u.patterns.length - 1 ? 'Next pattern →' : 'Done'}</button>
    </div>`;
};

/* ══════════ STUDY TIMER: separate, clearly spaced controls ══════════ */
PAGES.timer = () => {
  const t = S.timer;
  const total = t.min * 60, pct = Math.round((1 - t.left / total) * 100);
  return `<div class="page-h"><div><h1>Study timer</h1><p>Study in short sessions, then take a break.</p></div></div>
    <div class="tm-card">
      <div class="tm-label">Study timer</div>
      <div class="tm-presets" role="group" aria-label="Session length">
        ${TIMER_PRESETS.map(p => `<button class="tm-preset ${t.min === p.m ? 'on' : ''}" onclick="timerSet(${p.m})" aria-pressed="${t.min === p.m}">
          <span class="tm-ic">${p.ic}</span><span>${p.label}</span></button>`).join('')}
      </div>
      <div id="tmDisp" class="tm-time">${fmtTime(t.left)}</div>
      <div class="bar" style="margin:6px 0 0"><i style="width:${pct}%"></i></div>
      <div class="tm-actions">
        <button class="btn tm-main" onclick="timerToggle()">${icon(t.running ? 'pause' : 'play')} ${t.running ? 'Pause' : 'Start'}</button>
        <button class="btn btn-ghost tm-reset" onclick="timerReset()">${icon('refresh')} Reset</button>
      </div>
      <p class="tm-note">Finishing a session adds ${t.min} minutes to today's goal.</p>
    </div>`;
};

/* ══════════ CSS for the new grammar and timer layouts ══════════ */
(function(){
  const css = `
  .pattern-list{display:flex;flex-direction:column;gap:12px}
  .pattern-card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;cursor:pointer;transition:border-color .15s,transform .15s}
  .pattern-card:hover{border-color:var(--ink);transform:translateY(-1px)}
  .pattern-text{min-width:0;flex:1}
  .pattern-form{font-size:22px;font-weight:700;line-height:1.5;word-break:keep-all}
  .pattern-romaji{font-style:italic;color:var(--muted);font-size:14px;margin-top:4px}
  .view-btn{flex-shrink:0;background:var(--primary-dim);color:var(--primary);border:none;border-radius:999px;padding:12px 18px;font-weight:700;font-size:14px;cursor:pointer;white-space:nowrap}
  .view-btn:hover{filter:brightness(.97)}
  @media (max-width:560px){ .pattern-card{flex-direction:column;align-items:stretch} .view-btn{width:100%;padding:13px} .pattern-form{font-size:20px} }

  .detail-head{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px 20px;margin-bottom:14px}
  .detail-kicker{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700}
  .detail-form{font-size:28px;font-weight:700;line-height:1.4;margin-top:6px;word-break:keep-all}
  .detail-romaji{font-style:italic;color:var(--muted);margin-top:4px}
  .detail-meaning{margin-top:12px;font-size:16px;font-weight:600;color:var(--primary)}
  .detail-sec{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px;margin-bottom:12px}
  .detail-sec h3{font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-bottom:8px}
  .detail-sec p{font-size:15px;line-height:1.7}
  .detail-sec.warn{background:var(--danger-dim);border-color:transparent}
  .example{display:grid;grid-template-columns:84px 1fr auto;gap:12px;align-items:center;padding:12px 0;border-top:1px dashed var(--line)}
  .example:first-of-type{border-top:none}
  .photo-slot{width:84px;height:84px;border-radius:14px;background:var(--bg-secondary);border:1px dashed var(--border-strong);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:4px}
  .photo-slot span{font-size:30px;line-height:1}
  .photo-slot small{font-size:10px;color:var(--muted);margin-top:4px;line-height:1.2}
  .example-jp{font-size:18px;font-weight:700;line-height:1.6}
  .example-ro{font-style:italic;color:var(--muted);font-size:13px}
  .example-en{font-size:14px;margin-top:2px}
  .detail-nav{display:flex;justify-content:space-between;gap:12px;margin-top:6px;flex-wrap:wrap}
  .detail-nav .btn{flex:1;min-width:140px}
  @media (max-width:560px){ .example{grid-template-columns:64px 1fr} .photo-slot{width:64px;height:64px} .example .spk{grid-column:2;justify-self:start} }

  .tm-card{max-width:520px;margin:0 auto;background:var(--card);border:1px solid var(--line);border-radius:24px;padding:24px 20px;box-shadow:var(--shadow)}
  .tm-label{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700;margin-bottom:14px}
  .tm-presets{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
  .tm-preset{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:12px 6px;min-height:64px;border-radius:16px;border:1px solid var(--line);background:var(--bg-secondary);color:var(--fg);font-weight:700;font-size:14px;cursor:pointer}
  .tm-preset .tm-ic{font-size:18px;line-height:1}
  .tm-preset.on{background:var(--primary);border-color:var(--primary);color:#fff}
  .tm-time{text-align:center;font-size:76px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.1;margin:22px 0 8px}
  .tm-actions{display:flex;gap:12px;margin-top:22px}
  .tm-actions .btn{flex:1;min-height:52px;font-size:16px;border-radius:16px}
  .tm-note{text-align:center;font-size:13px;color:var(--muted);margin-top:18px}
  @media (max-width:420px){ .tm-presets{grid-template-columns:repeat(2,1fr)} .tm-time{font-size:62px} }
  `;
  const el = document.createElement('style');
  el.id = 'study-v10';
  el.textContent = css;
  document.head.appendChild(el);
})();

/* ══════════ PREMIUM ULTRA (preview) ══════════
   Tiers: free → premium → ultra. Preview switch only; real payments come with the backend.
   ═══════════════════════════════════════════════════════════════════════ */
const TIER_RANK = {free:0, premium:1, ultra:2};
const hasTier = (t) => (TIER_RANK[S.plan] || 0) >= TIER_RANK[t];

/* Adaptive review: hardest cards (lowest ease) and overdue cards come first */
/* Real data has 1000+ words per level: reviews always come first, new cards are capped per day */
const NEW_PER_DAY = 20;
function dueCards(){
  const t = TODAY();
  let fresh = 0;
  return (VOCAB[S.level] || [])
    .filter(c => srsCard(c).due <= t)
    .sort((a, b) => (srsCard(a).ef - srsCard(b).ef) || (srsCard(a).due - srsCard(b).due))
    .filter(c => srsCard(c).reps > 0 || fresh++ < NEW_PER_DAY);
}

/* Weak-area coach: up to 3 actions, based on the learner's own numbers */
function coachPlan(){
  const items = [];
  const kAcc = S.kanaStats.played ? S.kanaStats.correct / S.kanaStats.played : null;
  const jAcc = S.kanjiStats.played ? S.kanjiStats.correct / S.kanjiStats.played : null;
  const due = dueCards().length;
  if(due > 0) items.push({t:'Clear ' + Math.min(due, 5) + ' due review' + (Math.min(due, 5) > 1 ? 's' : ''), go:'srs'});
  if(S.mistakes.length > 0) items.push({t:'Revisit ' + Math.min(S.mistakes.length, 5) + ' mistake' + (Math.min(S.mistakes.length, 5) > 1 ? 's' : ''), go:'mistakes'});
  if(kAcc !== null && kAcc < 0.8) items.push({t:'Kana quiz: ' + Math.round(kAcc * 100) + '% right, aim for 80%', go:'kana'});
  if(jAcc !== null && jAcc < 0.8) items.push({t:'Kanji quiz: ' + Math.round(jAcc * 100) + '% right, aim for 80%', go:'kanji'});
  if(!items.length) items.push({t:'Start a 25-minute focus session', go:'timer'});
  return items.slice(0, 3);
}
function coachCard(){
  return `<div class="card" style="margin-bottom:16px">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">
      <b>Today's focus</b>${hasTier('ultra') ? '<span class="tag">Ultra</span>' : ''}</div>
    <div class="list">${coachPlan().map((c, i) => `
      <div class="row click" role="button" tabindex="0" onclick="go('${c.go}')">
        <div class="chip">${i + 1}</div>
        <div class="main"><b>${c.t}</b></div><span class="tag">Start</span></div>`).join('')}</div>
  </div>`;
}

/* Progress page: stats, focus plan, freeze, report */
PAGES.progress = () => `
  <div class="page-h"><div><h1>Progress</h1><p>Your study stats and what to work on next</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost small" onclick="shareCard()">${icon('download')} Share card</button><button class="btn ghost small" onclick="exportData()">${icon('download')} Export</button></div></div>
  ${coachCard()}
  <div class="stat-row">
    <div class="stat"><b>${icon('flame')}12</b><span>Day streak</span></div>
    <div class="stat"><b>1,240</b><span>XP</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>2h 10m</b><span>Listening time</span></div></div>
  <div class="grid2">
    <div class="card"><b>Daily goal</b><div class="sub-text">${S.done} of ${S.goal} minutes today</div><div class="bar" style="margin:0"><i style="width:${pctDone()}%"></i></div></div>
    <div class="card"><b>Quiz accuracy</b><div class="sub-text">Kana ${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}% · Kanji ${S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0}%</div></div>
    <div class="card"><b>Streak freeze</b>
      <div class="sub-text">${S.plan !== 'free' ? S.freezes + ' available. Saves your streak on a missed day.' : 'Save your streak on a missed day.'}</div>
      ${S.plan !== 'free' ? `<button class="btn small" onclick="useFreeze()" ${S.freezes < 1 ? 'disabled' : ''}>Use freeze</button>` : `<span class="lock-tag">${icon('lock')} Premium</span>`}</div>
    <div class="card click" onclick="go('report')"><b>Weekly report</b><div class="sub-text">Your activity and a suggestion for next step</div><span class="tag">Open →</span></div>
  </div>`;

/* Home: add the focus card under the daily plan */
const _homeBase = PAGES.home;
PAGES.home = () => _homeBase().replace('<div class="grid">', coachCard() + '<div class="grid">');

/* Mock tests: Premium and Ultra */
PAGES.mock = (function(prev){ return () => (S.plan === 'free') ? `
    <div class="page-h"><div><h1>Mock JLPT test</h1><p>Premium feature</p></div><span class="lock-tag">${icon('lock')} Premium</span></div>
    <div class="card" style="text-align:center;padding:30px"><div>${icon('lock', 'xl')}</div>
    <h2 style="margin:10px 0 6px">Unlock mock tests</h2>
    <p class="sub-text" style="font-size:14px">Timed tests with a breakdown of your weak areas.</p>
    <button class="btn" onclick="go('premium')">See plans</button></div>` : prev(); })(PAGES.mock);

/* Ultra speaking score: a percentage and a hint, not just pass or fail */
function pronounce(){
  const first = (VOCAB[S.level] || VOCAB.N4)[0];
  const out = $('pcRes');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){ if(out) out.textContent = 'Speech recognition is not supported here. Try Chrome on Android.'; return; }
  const r = new SR(); r.lang = 'ja-JP';
  r.onresult = e => {
    const said = (e.results[0][0].transcript || '').trim();
    const target = [...first.jp];
    const hit = target.filter(ch => said.includes(ch)).length;
    const score = Math.round(hit / target.length * 100);
    const ok = score >= 80;
    if(out){
      let html = (ok ? '<span style="color:var(--ok)">Good! ' : '<span style="color:var(--bad)">Try again. ') + 'You said: ' + said + '</span>';
      if(hasTier('ultra')) {
        const missed = target.filter(ch => !said.includes(ch)).join(' ');
        html += `<div class="sub-text" style="margin-top:6px">Ultra score: <b>${score}%</b>${missed ? ' · check: ' + missed : ''}</div>`;
      }
      out.innerHTML = html;
    }
    sfx(ok);
  };
  r.onerror = () => { if(out) out.textContent = 'Could not hear you. Check microphone permission.'; };
  if(out) out.textContent = 'Listening…';
  r.start();
}

/* Empty states with a clear next action */
PAGES.mistakes = () => `
  <div class="page-h"><div><h1>Mistake notebook</h1><p>${S.mistakes.length} item${S.mistakes.length === 1 ? '' : 's'} to revisit</p></div>
    ${S.mistakes.length ? `<button class="btn ghost small" onclick="S.mistakes=[];toast('Cleared');render()">${icon('trash')} Clear all</button>` : ''}</div>
  ${S.mistakes.length ? `<div class="list">${S.mistakes.map((m, i) => `
    <div class="row"><div class="jp">${m.jp}</div>
      <div class="main"><b>${m.en}</b><span>${m.src || 'Quiz'}</span></div>
      <button class="spk" onclick="speak('${m.r || m.jp}')" aria-label="Hear">${icon('speaker')}</button>
      <button class="spk" onclick="S.mistakes.splice(${i},1);render()" aria-label="Mark as learned">${icon('check')}</button></div>`).join('')}</div>`
    : `<div class="empty"><div style="font-size:38px">🌱</div><p style="margin:10px 0 14px">No mistakes yet. Every wrong answer you make will show up here for review.</p>
       <button class="btn" onclick="go('kana')">Try a Kana quiz</button></div>`}`;

/* Premium page: three tiers with a preview switch */
PAGES.premium = () => {
  const tiers = [
    {id:'free', name:'Free', price:'₹0', per:'forever', items:['Kana, kanji and vocab basics','Daily goal and reminders','Quizzes and smart review','Limited recordings']},
    {id:'premium', name:'Premium', price:'₹299', per:'/ month', items:['Mock JLPT tests with weak-area analysis','Streak freeze','Unlimited recordings','Offline lessons','Advanced stats, no ads']},
    {id:'ultra', name:'Ultra', price:'₹599', per:'/ month', tag:'Best', items:['Everything in Premium','Speaking score with % and hints','Study plan for your JLPT date','Priority AI sensei practice','Yearly plan: 2 months free']}
  ];
  const current = S.plan;
  return `
    <div class="page-h"><div><h1>NihongoZen plans</h1><p>Start free. Go further when you are ready.</p></div></div>
    <div class="card" style="margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
      <div style="flex:1"><b>Current plan: ${current[0].toUpperCase() + current.slice(1)}</b><div class="sub-text">Preview only. Real payment comes with the app backend.</div></div>
      <button class="btn ghost small" onclick="S.plan = {free:'premium',premium:'ultra',ultra:'free'}[S.plan]; toast('Plan: ' + S.plan); render()">Switch plan (preview)</button>
    </div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      ${tiers.map(t => `
        <div class="card" style="position:relative;${t.id === 'ultra' ? 'border:2px solid var(--accent)' : ''}">
          ${t.tag ? `<span class="tag" style="position:absolute;top:-10px;right:14px;background:var(--accent);color:#fff">${t.tag}</span>` : ''}
          <b>${t.name}</b>
          <div style="font-size:26px;font-weight:700;margin:6px 0">${t.price} <span style="font-size:13px;color:var(--muted)">${t.per}</span></div>
          <ul style="list-style:none;font-size:13.5px;color:var(--muted);line-height:1.9;margin:10px 0 14px">${t.items.map(i => `<li>✓ ${i}</li>`).join('')}</ul>
          ${current === t.id ? '<button class="btn ghost" style="width:100%" disabled>Current plan</button>'
            : `<button class="btn" style="width:100%" onclick="S.plan='${t.id}';toast('Preview: ${t.name} on');render()">Choose ${t.name}</button>`}
        </div>`).join('')}
    </div>
    <p class="sub-text" style="text-align:center;margin-top:16px">Prices are placeholders until billing is connected.</p>`;
};

/* ══════════ VERB FLASHCARDS: flashcards and conjugation chart in one place ══════════ */
const VERB_TAB_BAR = (active) => `
  <div class="verb-tabs" role="tablist" aria-label="Verb sections">
    <button role="tab" aria-selected="${active === 'cards'}" class="verb-tab ${active === 'cards' ? 'on' : ''}" onclick="S.vTab='cards';render()">${icon('refresh')} Flashcards</button>
    <button role="tab" aria-selected="${active === 'chart'}" class="verb-tab ${active === 'chart' ? 'on' : ''}" onclick="S.vTab='chart';render()">${icon('book')} Conjugation chart</button>
  </div>`;

const GROUP_META = [
  {k:'g1', label:'Group 1', sub:'U-verbs', cls:'g1'},
  {k:'g2', label:'Group 2', sub:'Ru-verbs', cls:'g2'},
  {k:'g3', label:'Group 3', sub:'Irregular', cls:'g3'}
];

function conjChart(){
  const tabs = [['core','Core','N5–N4'],['mid','Intermediate','N4–N3'],['adv','Advanced','N2–N1']];
  const rows = (CONJ[S.cTab] || CONJ.core).rows;
  return `
    <div class="conj-legend card">
      <div class="conj-legend-title">How to read this</div>
      <div class="conj-legend-grid">
        <div><span class="dot g1"></span><b>Group 1 · U-verbs</b><span>Dictionary form ends in -u. The ending changes row by row (kiku, nomu, kau).</span></div>
        <div><span class="dot g2"></span><b>Group 2 · Ru-verbs</b><span>Ends in -iru or -eru (taberu, miru). Drop -ru and add the new ending.</span></div>
        <div><span class="dot g3"></span><b>Group 3 · Irregular</b><span>Only suru (do) and kuru (come). Memorise these.</span></div>
      </div>
    </div>
    <div class="conj-levels" role="tablist" aria-label="Chart level">
      ${tabs.map(([k, l, r]) => `<button role="tab" aria-selected="${S.cTab === k}" class="conj-level ${S.cTab === k ? 'on' : ''}" onclick="S.cTab='${k}';render()"><b>${l}</b><small>${r}</small></button>`).join('')}
    </div>
    <div class="conj-grid">
      ${rows.map(([form, hint, g1, g2, g3]) => `
        <article class="conj-card">
          <header><div class="conj-form jp">${form.replace(/ \(.*\)/, "")}</div>
            <div class="conj-form-sub">${(form.match(/\((.*)\)/) || [])[1] || ""}${hint ? ((form.includes("(") ? " · " : "") + hint) : ""}</div></header>
          ${[[g1, 'g1'], [g2, 'g2'], [g3, 'g3']].map(([v, c], i) => `
            <div class="conj-val ${c}"><span class="conj-tag">${GROUP_META[i].label}</span><span class="conj-word">${v}</span></div>`).join('')}
        </article>`).join('')}
    </div>
    <p class="sub-text" style="text-align:center;margin-top:14px">Practise these forms in the Flashcards tab.</p>`;
}

PAGES.verbs = () => `
  <div class="page-h"><div><h1>Verb flashcards ${pill()}</h1><p>Practise forms, then check the chart</p></div></div>
  ${VERB_TAB_BAR(S.vTab === 'chart' ? 'chart' : 'cards')}
  ${S.vTab === 'chart' ? conjChart() : VERB_FLASH_PAGE()}`;

(function(){
  const css = `
  .verb-tabs{display:flex;gap:6px;background:var(--bg-secondary);padding:5px;border-radius:16px;margin-bottom:18px}
  .verb-tab{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 10px;border:none;background:none;border-radius:12px;color:var(--muted);font-weight:700;font-size:14px;cursor:pointer}
  .verb-tab.on{background:var(--card);color:var(--fg);box-shadow:var(--shadow-sm)}

  .conj-legend{margin-bottom:14px}
  .conj-legend-title{font-weight:700;margin-bottom:10px}
  .conj-legend-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
  .conj-legend-grid>div{display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.5;color:var(--muted)}
  .conj-legend-grid b{color:var(--fg);font-size:13.5px}
  .dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle}
  .dot.g1,.conj-tag.g1{background:var(--n5)}
  .dot.g2,.conj-tag.g2{background:#B54A7E}
  .dot.g3,.conj-tag.g3{background:var(--n3)}
  .conj-val.g1 .conj-word{color:var(--n5)}
  .conj-val.g2 .conj-word{color:#B54A7E}
  .conj-val.g3 .conj-word{color:var(--n3)}

  .conj-levels{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px}
  .conj-level{display:flex;flex-direction:column;align-items:center;gap:2px;padding:11px 6px;border-radius:14px;border:1px solid var(--line);background:var(--card);cursor:pointer;color:var(--fg)}
  .conj-level b{font-size:13.5px}
  .conj-level small{font-size:11px;color:var(--muted)}
  .conj-level.on{background:var(--primary);border-color:var(--primary);color:#fff}
  .conj-level.on small{color:rgba(255,255,255,.8)}

  .conj-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
  .conj-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:var(--shadow-sm)}
  .conj-card header{padding-bottom:10px;margin-bottom:8px;border-bottom:1px dashed var(--line)}
  .conj-form{font-size:18px;font-weight:700;line-height:1.4}
  .conj-form-sub{font-size:12px;color:var(--muted);margin-top:2px}
  .conj-val{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0}
  .conj-tag{font-size:11px;font-weight:700;color:#fff;border-radius:999px;padding:3px 9px;white-space:nowrap}
  .conj-word{font-weight:700;font-size:15px;text-align:right;word-break:break-word}

  @media (max-width:560px){
    .conj-legend-grid{grid-template-columns:1fr}
    .conj-levels{grid-template-columns:1fr}
    .conj-level{flex-direction:row;justify-content:space-between;padding:12px 14px}
    .conj-grid{grid-template-columns:1fr}
  }
  `;
  const el = document.createElement('style');
  el.id = 'verb-v11';
  el.textContent = css;
  document.head.appendChild(el);
})();


/* Old 'Verb chart' route now opens the Conjugation chart tab inside Verb flashcards */
PAGES.verbchart = () => { S.vTab = 'chart'; S.section = 'verbs'; return PAGES.verbs(); };

/* ══════════ FEATURE BATCH v12: learning, progress, writing, badges ══════════
   Demo data is labelled. Wraps earlier functions instead of replacing them.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── Kanji parts (bushu) for demo words ── */
const BUSHU = {
  '林': [['木','tree'],['木','tree']],
  '明': [['日','sun'],['月','moon']],
  '好': [['女','woman'],['子','child']],
  '休': [['人','person'],['木','tree']],
  '男': [['田','field'],['力','power']],
  '話': [['言','word'],['舌','tongue']]
};
const DEMO_SENT = {
  '林':    [['公園に林があります。','There is a grove in the park.'],['林の中を歩きます。','I walk in the grove.']],
  '明るい': [['部屋が明るいです。','The room is bright.'],['明るい色が好きです。','I like bright colors.']],
  '好き':  [['私は寿司が好きです。','I like sushi.'],['日本語が好きです。','I like Japanese.']],
  '休み':  [['明日は休みです。','Tomorrow is a holiday.'],['夏休みに旅行します。','I travel during summer vacation.']],
  '男':    [['あの男の人は先生です。','That man is a teacher.'],['男の子が遊んでいます。','The boy is playing.']],
  '話す':  [['日本語で話します。','I speak in Japanese.'],['友達と話します。','I talk with my friend.']]
};
const SAMPLE_VOCAB_L1 = [
  {jp:'林', romaji:'hayashi', en:'grove'},
  {jp:'明るい', romaji:'akarui', en:'bright'},
  {jp:'好き', romaji:'suki', en:'like, favourite'},
  {jp:'休み', romaji:'yasumi', en:'holiday, rest'},
  {jp:'男', romaji:'otoko', en:'man'},
  {jp:'話す', romaji:'hanasu', en:'to speak, to talk'}
];
const _demoUnitBase = demoUnit;
demoUnit = function(book, n){
  const u = _demoUnitBase(book, n);
  if(book.id === 'mnn1' && n === 1) u.vocab = SAMPLE_VOCAB_L1;
  return u;
};
S.wordIdx = (S.wordIdx === undefined) ? null : S.wordIdx;
const kanjiIn = (t) => [...t].filter(ch => BUSHU[ch]);

/* ── Vocabulary: tap a word for sentences and kanji parts ── */
PAGES.vocab = () => {
  const book = ensureBook('vocab');
  if(!book) return bookPicker('vocab', 'Vocabulary');
  const st = S.study.vocab;
  if(st.unit == null) return unitList('vocab', book, 'Vocabulary');
  const u = demoUnit(book, st.unit);
  const wi = S.wordIdx;
  const w = (wi !== null && u.vocab[wi]) ? u.vocab[wi] : null;
  let detail = '';
  if(w){
    const sents = DEMO_SENT[w.jp] || [['Example sentence 1 (demo).', 'Replace with book sentence.'], ['Example sentence 2 (demo).', 'Replace with book sentence.']];
    const parts = kanjiIn(w.jp);
    detail = `<div class="card" style="margin-top:14px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
        <div><div class="jp" style="font-size:26px;font-weight:700">${w.jp}</div><div class="sub-text" style="margin:2px 0 0">${w.kana ? w.kana + ' · ' : ''}${w.romaji} · ${w.en}</div></div>
        <button class="btn ghost btn-sm" onclick="S.wordIdx=null;render()">Close</button></div>
      <div class="section-title" style="margin-top:14px">Example sentences</div>
      ${sents.map(([jp, en]) => `<div class="row" style="margin-bottom:8px"><div class="main"><b class="jp" style="font-size:16px">${jp}</b><span>${en}</span></div>
        <button class="spk" onclick="speak('${jp}')" aria-label="Hear">${icon('speaker')}</button></div>`).join('')}
      ${parts.length ? `<div class="section-title">Kanji parts</div>
        ${parts.map(ch => `<div class="sub-text" style="margin:6px 0"><b class="jp" style="font-size:18px;color:var(--fg)">${ch}</b> = ${BUSHU[ch].map(([p, m]) => `<b class="jp">${p}</b> (${m})`).join(' + ')}</div>`).join('')}`
        : '<div class="sub-text" style="margin-top:8px">No kanji breakdown for this word yet.</div>'}
    </div>`;
  }
  return `<button class="crumb" onclick="backUnits('vocab')">← ${book.unitName}s</button>
    <div class="page-h"><div><h1>${book.unitName} ${st.unit} · Vocabulary</h1><p>Tap a word for sentences and kanji parts</p></div></div>
    <div class="list">${!u.vocab.length ? `<div class="empty">${u.isTest ? 'Practice test · ' + ((u.quiz||[]).length) + ' questions. Quiz mode for this is coming next.' : 'No vocabulary for this ' + book.unitName.toLowerCase() + ' yet.'}</div>` : ''}${u.vocab.map((x, i) => `
      <div class="row click" role="button" tabindex="0" onclick="S.wordIdx=${i};render()">
        <div class="jp-big">${x.jp}<small>${x.kana ? x.kana + ' · ' : ''}${x.romaji}</small></div>
        <div class="main"><b>${x.en}</b></div>
        <button class="spk" onclick="event.stopPropagation();speak('${(x.kana || x.jp).replace(/'/g,'')}')" aria-label="Hear">${icon('speaker')}</button></div>`).join('')}</div>
    ${detail}
    <div class="controls" style="justify-content:space-between;margin-top:16px">
      <button class="btn btn-ghost" onclick="${st.unit > (book.firstUnit == null ? 1 : book.firstUnit) ? 'openUnit(\'vocab\',' + (st.unit - 1) + ')' : 'backUnits(\'vocab\')'}">← Previous lesson</button>
      <button class="btn" onclick="${st.unit < (book.lastUnit || book.units) ? 'openUnit(\'vocab\',' + (st.unit + 1) + ')' : 'backUnits(\'vocab\')'}">Next lesson →</button>
    </div>`;
};
const _openUnitBase = openUnit;
openUnit = function(sec, n){ S.wordIdx = null; return _openUnitBase(sec, n); };

/* ── Study calendar: a day is marked when the daily goal minutes go up ── */
S.history = S.history || {};
S._lastDone = S.done;
const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const _renderBase = render;
render = function(){
  if(S.done > S._lastDone){
    const k = dayKey(new Date());
    S.history[k] = (S.history[k] || 0) + (S.done - S._lastDone);
  }
  S._lastDone = S.done;
  const out = _renderBase();
  if(S.section === 'kanawrite') setupKanaWrite();
  return out;
};
function calendarHTML(){
  const today = new Date(); const cells = [];
  for(let i = 27; i >= 0; i--){
    const d = new Date(today); d.setDate(today.getDate() - i);
    const k = dayKey(d), mins = S.history[k] || 0;
    cells.push(`<div class="cal-cell ${mins ? 'on' : ''} ${i === 0 ? 'today' : ''}" title="${k}: ${mins} min">${d.getDate()}</div>`);
  }
  const days = Object.keys(S.history).filter(k => S.history[k] > 0).length;
  return `<div class="card" style="margin-bottom:16px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b>Study calendar</b><span class="tag">${days} day${days === 1 ? '' : 's'} studied</span></div>
    <div class="cal-grid">${['S','M','T','W','T','F','S'].map(d => `<div class="cal-head">${d}</div>`).join('')}${cells.join('')}</div>
    <p class="sub-text" style="margin-top:8px">Filled days are days you studied. Today has an outline.</p></div>`;
}

/* ── Progress: calendar, weekly challenge, demo leaderboard ── */
PAGES.progress = () => `
  <div class="page-h"><div><h1>Progress</h1><p>Your study stats and what to work on next</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost small" onclick="shareCard()">${icon('download')} Share card</button><button class="btn ghost small" onclick="exportData()">${icon('download')} Export</button></div></div>
  ${coachCard()}
  ${calendarHTML()}
  <div class="card" style="margin-bottom:16px">
    <div style="display:flex;justify-content:space-between;align-items:center"><b>Weekly challenge</b><span class="tag">This week</span></div>
    <div class="sub-text">Finish 20 reviews this week</div>
    <div class="bar" style="margin:6px 0 4px"><i style="width:${Math.min(100, Math.round((S.weekly.srs || 0) / 20 * 100))}%"></i></div>
    <div class="sub-text">${Math.min(S.weekly.srs || 0, 20)} of 20 done</div>
  </div>
  <div class="stat-row">
    <div class="stat"><b>${icon('flame')}12</b><span>Day streak</span></div>
    <div class="stat"><b>1,240</b><span>XP</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>${S.focusDone || 0}</b><span>Focus sessions</span></div></div>
  <div class="grid2">
    <div class="card"><b>Daily goal</b><div class="sub-text">${S.done} of ${S.goal} minutes today</div><div class="bar" style="margin:0"><i style="width:${pctDone()}%"></i></div></div>
    <div class="card"><b>Quiz accuracy</b><div class="sub-text">Kana ${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}% · Kanji ${S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0}%</div></div>
    <div class="card click" onclick="go('report')"><b>Weekly report</b><div class="sub-text">Your activity and a suggestion for next step</div><span class="tag">Open →</span></div>
    <div class="card"><b>Leaderboard</b><div class="sub-text">Demo sample users. Real ranking comes with accounts.</div>
      ${[['Aiko',1820],['Ravi',1510],['Mk (you)',1240],['Sora',980]].map(([n,x],i) => `<div style="display:flex;justify-content:space-between;font-size:14px;padding:4px 0"><span>${i+1}. ${n}</span><b>${x} XP</b></div>`).join('')}</div>
  </div>`;

/* ── Mistake notebook: insight + counting cleared items ── */
const _mistakesBase = PAGES.mistakes;
PAGES.mistakes = () => {
  let base = _mistakesBase().replace(/S\.mistakes\.splice\((\d+),1\);render\(\)/g, 'clearMistakeOne($1)');
  if(!S.mistakes.length) return base;
  const counts = {};
  S.mistakes.forEach(m => { const k = m.src || 'Quiz'; counts[k] = (counts[k] || 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const tip = `<div class="card" style="margin-bottom:14px"><b>Insight</b>
    <p class="sub-text" style="font-size:14px;margin-top:6px">Most of your mistakes (${top[1]} of ${S.mistakes.length}) come from <b>${top[0]}</b>. Review that section first, then come back here.</p></div>`;
  return base.replace('<div class="list">', tip + '<div class="list">');
};
window.clearMistakeOne = function(i){ S.mistakes.splice(i, 1); S.clearedMistakes = (S.clearedMistakes || 0) + 1; render(); };

/* ── Badges with real rules ── */
const BADGE_RULES = [
  {n:'First step',       d:'Answer your first quiz or review', i:'🌱', ok:() => S.kanaStats.played + S.kanjiStats.played + Object.keys(S.srs).length >= 1},
  {n:'Quiz warm-up',     d:'Answer 8 quiz questions',          i:'✏️', ok:() => S.kanaStats.played + S.kanjiStats.played >= 8},
  {n:'Review habit',     d:'Finish 20 reviews in a week',      i:'🔁', ok:() => (S.weekly.srs || 0) >= 20},
  {n:'Focused',          d:'Finish one focus session',         i:'🍅', ok:() => (S.focusDone || 0) >= 1},
  {n:'Mock tester',      d:'Finish a mock JLPT test',          i:'📝', ok:() => !!(S.mock && S.mock.done)},
  {n:'Mistake clearer',  d:'Mark 5 mistakes as learned',       i:'✅', ok:() => (S.clearedMistakes || 0) >= 5}
];
PAGES.achievements = () => {
  const got = BADGE_RULES.filter(b => b.ok()).length;
  return `<div class="page-h"><div><h1>Achievements</h1><p>${got} of ${BADGE_RULES.length} unlocked</p></div></div>
    <div class="grid">${BADGE_RULES.map(b => `<div class="card" style="text-align:center;${b.ok() ? '' : 'opacity:.5'}">
      <div style="font-size:30px">${b.i}</div><b style="display:block;margin-top:8px">${b.n}</b><div class="sub-text" style="margin:4px 0 0">${b.d}</div>
      <span class="tag" style="margin-top:8px">${b.ok() ? 'Unlocked' : 'Locked'}</span></div>`).join('')}</div>`;
};
const _timerDoneBase = timerDone;
timerDone = function(){ S.focusDone = (S.focusDone || 0) + 1; return _timerDoneBase(); };

/* ── Notes per lesson (shown on the pattern list page) ── */
S.notes = S.notes || {};
const _gramPage = PAGES.grammar;
PAGES.grammar = () => {
  const html = _gramPage();
  const st = S.study.gram, book = bookOf(st.book);
  if(!book || st.unit == null || st.pattern !== null) return html;
  const key = book.id + '-' + st.unit;
  const box = `<div class="card" style="margin-top:16px">
    <b>My notes for ${book.unitName} ${st.unit}</b>
    <textarea class="search" style="min-height:90px;margin-top:8px;resize:vertical" placeholder="Write what you want to remember" oninput="S.notes['${key}']=this.value">${(S.notes[key] || '').replace(/</g, '&lt;')}</textarea>
    <p class="sub-text">Saved while you use the app.</p></div>`;
  return html + box;
};

/* ── Kana writing pad ── */
S.kw = S.kw || {idx:0, guide:true};
const _kanaPage = PAGES.kana;
PAGES.kana = () => _kanaPage() + `<div class="card" style="margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
  <div style="flex:1;min-width:180px"><b>Writing practice</b><div class="sub-text">Draw each kana with your finger or mouse.</div></div>
  <button class="btn" onclick="S.section='kanawrite';render()">${icon('pen')} Open writing pad</button></div>`;
const KANA_TARGETS = [...HIRA, ...KATA];
PAGES.kanawrite = () => {
  const t = KANA_TARGETS[S.kw.idx % KANA_TARGETS.length];
  return `<button class="crumb" onclick="S.section='kana';render()">← Kana</button>
    <div class="page-h"><div><h1>Writing practice</h1><p>Copy the character, then tap Next.</p></div>
      <label class="tag" style="cursor:pointer"><input type="checkbox" ${S.kw.guide ? 'checked' : ''} onchange="S.kw.guide=this.checked;render()"> Show guide</label></div>
    <div class="kw-pad"><div class="kw-guide jp" ${S.kw.guide ? '' : 'style="display:none"'}>${t[0]}</div><canvas id="kwcv"></canvas></div>
    <div class="controls" style="margin-top:14px">
      <button class="btn ghost" onclick="kwClear()">${icon('eraser')} Clear</button>
      <button class="btn ghost" onclick="speak('${t[0]}')">${icon('speaker')} Hear</button>
      <button class="btn" onclick="S.kw.idx++;render()">Next →</button></div>
    <p class="sub-text" style="text-align:center;margin-top:10px">${t[0]} is read “${t[1]}”.</p>`;
};
function setupKanaWrite(){
  const cv = document.getElementById('kwcv'); if(!cv) return;
  const r = cv.parentElement.getBoundingClientRect();
  const size = Math.max(200, Math.min(360, r.width || 300));
  cv.width = size * 2; cv.height = size * 2; cv.style.width = size + 'px'; cv.style.height = size + 'px';
  const ctx = cv.getContext('2d'); ctx.scale(2, 2); ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--fg').trim() || '#1B2238';
  let down = false;
  const pos = (e) => { const b = cv.getBoundingClientRect(); return {x: e.clientX - b.left, y: e.clientY - b.top}; };
  cv.onpointerdown = (e) => { down = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  cv.onpointermove = (e) => { if(!down) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  cv.onpointerup = cv.onpointerleave = () => { down = false; };
  S.kwCtx = ctx;
}
function kwClear(){ const cv = document.getElementById('kwcv'); if(cv && S.kwCtx) S.kwCtx.clearRect(0, 0, cv.width, cv.height); }

/* ── Listening: transcript on/off ── */
S.showTranscript = !!S.showTranscript;
const _listenPage = PAGES.listening;
PAGES.listening = () => {
  const html = _listenPage();
  if(!S.study.listen.unit) return html;
  return html + `<div class="card" style="margin-top:16px">
    <div style="display:flex;justify-content:space-between;align-items:center"><b>Transcript</b>
      <button class="btn ghost btn-sm" onclick="S.showTranscript=!S.showTranscript;render()">${S.showTranscript ? 'Hide' : 'Show'}</button></div>
    ${S.showTranscript ? transcriptFor(bookOf(S.study.listen.book), S.study.listen.unit) : '<p class="sub-text">Show the script while you listen.</p>'}</div>`;
};

/* ── Micro-animations and new styles (reduce motion turns them off) ── */
(function(){
  const css = `
  @keyframes nzPop{0%{transform:scale(.96)}60%{transform:scale(1.03)}100%{transform:scale(1)}}
  .opt.right{animation:nzPop .3s ease}
  .cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
  .cal-head{font-size:11px;color:var(--fg-subtle);text-align:center;font-weight:700}
  .cal-cell{aspect-ratio:1;border-radius:10px;background:var(--bg-secondary);display:grid;place-items:center;font-size:12px;color:var(--fg-muted)}
  .cal-cell.on{background:var(--primary);color:#fff;font-weight:700}
  .cal-cell.today{outline:2px solid var(--accent);outline-offset:1px}
  .kw-pad{position:relative;width:100%;max-width:360px;margin:0 auto;aspect-ratio:1;border:2px dashed var(--line);border-radius:22px;background:var(--card);touch-action:none;overflow:hidden}
  .kw-pad canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  .kw-guide{position:absolute;inset:0;display:grid;place-items:center;font-size:min(60vw,240px);color:var(--line);pointer-events:none;opacity:.6;line-height:1}
  @media (prefers-reduced-motion: reduce){ .opt.right{animation:none} }
  `;
  const el = document.createElement('style'); el.id = 'features-v12'; el.textContent = css; document.head.appendChild(el);
})();

/* ══════════ FEATURE BATCH v13 ══════════
   Onboarding polish, kanji writing pad, verb sentences, grammar compare,
   keyboard shortcuts, global search. Wraps earlier code; nothing removed.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── 1. Onboarding: 3 clear screens, one tip per step ── */
const OB_STEPS = [
  {t:'Choose your level', d:'Every section will show only this JLPT level. You can change it any time from Home.',
   tip:'Not sure? Start with N5. You can move up when the Kana and Vocabulary feel easy.',
   body:() => `<div class="lvls" style="justify-content:center;margin-top:16px">${Object.keys(LEVELS).map(lv => `<div class="lvl ${lv === S.level ? 'on' : ''}" onclick="S.level='${lv}';render()"><b>${lv}</b><small>${LEVELS[lv].name}</small></div>`).join('')}</div>`},
  {t:'Set a daily goal', d:'Short daily study builds a habit that lasts. Pick what feels doable on a busy day.',
   tip:'10 minutes every day beats 2 hours once a week.',
   body:() => `<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">${[10, 20, 30, 45].map(g => `<button class="btn ${S.goal === g ? '' : 'ghost'} small" onclick="S.goal=${g};render()">${g} min</button>`).join('')}</div>`},
  {t:'Pick a reminder', d:'We will send one gentle reminder a day, at a time you choose.',
   tip:'Pick a time you already have free, like after dinner or before bed.',
   body:() => `<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">${['08:00', '13:00', '20:00', '22:00'].map(t => `<button class="btn ${S.reminder === t ? '' : 'ghost'} small" onclick="S.reminder='${t}';render()">${t}</button>`).join('')}</div>`}
];
renderOnboarding = function(){
  const i = S.obStep, st = OB_STEPS[i], last = i === OB_STEPS.length - 1;
  return `<div class="modal-bg open" style="z-index:150"><div class="modal ob-step" role="dialog" aria-modal="true" aria-labelledby="obTitle">
    <div class="ob-dots" aria-label="Step ${i + 1} of ${OB_STEPS.length}">${OB_STEPS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="logo" style="margin:0 auto 12px;width:56px;height:56px;font-size:28px">禅</div>
    <h2 id="obTitle">${st.t}</h2><p>${st.d}</p>
    ${st.body()}
    <div style="margin-top:18px;padding:12px 14px;border-radius:14px;background:var(--soft);font-size:13px;text-align:left"><b>Tip:</b> ${st.tip}</div>
    <div style="display:flex;gap:10px;justify-content:space-between;margin-top:22px">
      <button class="btn ghost" onclick="${i === 0 ? 'skipOB()' : 'S.obStep--;render()'}">${i === 0 ? 'Skip' : 'Back'}</button>
      <button class="btn" onclick="${last ? 'finishOB()' : 'S.obStep++;render()'}">${last ? 'Start learning' : 'Next'}</button>
    </div>
    <div style="text-align:center;margin-top:10px;font-size:12px;color:var(--muted)">Step ${i + 1} of ${OB_STEPS.length}</div>
  </div></div>`;
};

/* ── 3. Kanji writing practice: same clean pad as kana, guide off by default ── */
S.kj = S.kj || {idx:0, guide:false};
const KANJI_TARGETS = () => (KANJI[S.level] || []).map(x => ({ch:x.k, read:x.on + ' / ' + x.kun, en:x.en}));
PAGES.writing = () => {
  const list = KANJI_TARGETS();
  if(!list.length) return '<div class="empty">No kanji for this level yet.</div>';
  const t = list[S.kj.idx % list.length];
  return `<button class="crumb" onclick="S.section='kanji';render()">← Kanji</button>
    <div class="page-h"><div><h1>Kanji writing</h1><p>Copy the kanji on the pad. Guide is off unless you turn it on.</p></div>
      <label class="tag" style="cursor:pointer"><input type="checkbox" ${S.kj.guide ? 'checked' : ''} onchange="S.kj.guide=this.checked;render()"> Show guide</label></div>
    <div class="kw-pad"><div class="kw-guide jp" ${S.kj.guide ? '' : 'style="display:none"'}>${t.ch}</div><canvas id="kwcv"></canvas></div>
    <div class="controls" style="margin-top:14px">
      <button class="btn ghost" onclick="kwClear()">${icon('eraser')} Clear</button>
      <button class="btn ghost" onclick="speak('${t.ch}')">${icon('speaker')} Hear</button>
      <button class="btn" onclick="S.kj.idx++;render()">Next →</button></div>
    <p class="sub-text" style="text-align:center;margin-top:10px"><b class="jp">${t.ch}</b> · ${t.en} · ${t.read}</p>`;
};
const _renderV12 = render;
render = function(){ const out = _renderV12(); if(S.section === 'writing') setupKanaWrite(); return out; };

/* ── 4. Verb flashcards: one example sentence per verb (polite form) ── */
const VERB_SENT = {
  '食べる':['毎朝パンを食べます。','I eat bread every morning.'], '見る':['映画を見ます。','I watch a movie.'],
  '起きる':['毎朝七時に起きます。','I wake up at seven every morning.'], '寝る':['十一時に寝ます。','I go to sleep at eleven.'],
  '出る':['家を出ます。','I leave home.'], '飲む':['水を飲みます。','I drink water.'],
  '読む':['本を読みます。','I read a book.'], '書く':['手紙を書きます。','I write a letter.'],
  '行く':['学校に行きます。','I go to school.'], '話す':['友達と話します。','I talk with a friend.'],
  '聞く':['音楽を聞きます。','I listen to music.'], '買う':['本を買います。','I buy a book.'],
  '待つ':['駅で待ちます。','I wait at the station.'], '作る':['朝ごはんを作ります。','I make breakfast.'],
  '帰る':['五時に家に帰ります。','I go home at five.'], '泳ぐ':['海で泳ぎます。','I swim in the sea.'],
  '遊ぶ':['公園で遊びます。','I play in the park.'], 'する':['宿題をします。','I do homework.'],
  '来る':['明日来ます。','I will come tomorrow.']
};
const _verbsV6 = PAGES.verbs;
PAGES.verbs = () => {
  const base = _verbsV6();
  if(S.vTab === 'chart') return base;
  const list = verbList();
  if(!list.length) return base;
  const v = list[S.vIdx % list.length];
  const s = VERB_SENT[v.d];
  if(!s) return base;
  return base + `<div class="card" style="margin-top:14px;max-width:380px;margin-left:auto;margin-right:auto">
    <div class="section-title" style="margin-top:0">Example · ${v.masu} form</div>
    <div class="jp" style="font-size:18px;font-weight:700;line-height:1.6">${s[0]}</div>
    <div class="sub-text" style="margin:4px 0 8px">${s[1]}</div>
    <button class="btn ghost btn-sm" onclick="speak('${s[0]}')">${icon('speaker')} Hear sentence</button></div>`;
};

/* ── 5. Grammar compare: two patterns side by side ── */
S.cmp = S.cmp || {a:0, b:1};
PAGES.compare = () => {
  const book = bookOf(S.study.gram.book), unit = S.study.gram.unit;
  if(!book || !unit) return '<div class="empty">Open a lesson first, then tap Compare.</div>';
  const u = demoUnit(book, unit), P = u.patterns;
  if(P.length < 2) return '<div class="empty">Need at least two patterns to compare.</div>';
  const a = P[S.cmp.a] || P[0], b = P[S.cmp.b] || P[1];
  const opts = (sel) => P.map((p, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${p.form}</option>`).join('');
  const row = (label, x, y) => `<tr><th style="text-align:left;width:22%;color:var(--muted);font-weight:600;vertical-align:top;padding:10px 8px">${label}</th>
    <td style="padding:10px 8px;vertical-align:top">${x}</td><td style="padding:10px 8px;vertical-align:top">${y}</td></tr>`;
  return `<button class="crumb" onclick="S.section='grammar';render()">← Lesson patterns</button>
    <div class="page-h"><div><h1>Compare patterns</h1><p>${book.unitName} ${unit} · pick two to see what changes</p></div></div>
    <div class="grid2" style="margin-bottom:14px">
      <div class="field"><label class="sub-text" style="display:block;margin-bottom:6px">First pattern</label><select class="search" style="margin:0" onchange="S.cmp.a=+this.value;render()">${opts(S.cmp.a)}</select></div>
      <div class="field"><label class="sub-text" style="display:block;margin-bottom:6px">Second pattern</label><select class="search" style="margin:0" onchange="S.cmp.b=+this.value;render()">${opts(S.cmp.b)}</select></div>
    </div>
    <div class="table-wrap"><table class="nz" style="min-width:560px">
      <thead><tr><th></th><th class="jp">${a.form}</th><th class="jp">${b.form}</th></tr></thead>
      <tbody>
        ${row('Meaning', a.meaning, b.meaning)}
        ${row('Where it is used', a.where, b.where)}
        ${row('Why it works this way', a.why, b.why)}
        ${row('Example', `<span class="jp">${a.examples[0].jp}</span><div class="sub-text">${a.examples[0].en}</div>`, `<span class="jp">${b.examples[0].jp}</span><div class="sub-text">${b.examples[0].en}</div>`)}
      </tbody></table></div>
    <p class="sub-text" style="margin-top:12px">Pick two patterns from the same lesson. Demo content until the book data is added.</p>`;
};
const _gramV12 = PAGES.grammar;
PAGES.grammar = () => {
  const html = _gramV12();
  const st = S.study.gram;
  if(st.unit == null || st.pattern !== null) return html;
  return html + `<div style="margin-top:14px;text-align:center"><button class="btn ghost" onclick="S.section='compare';render()">Compare two patterns</button></div>`;
};

/* ── 6. Keyboard shortcuts (consistent across quiz, review, flashcards, verbs) ── */
const SHORTCUTS = [
  ['Space', 'Flip the card (review, flashcards, verbs)'],
  ['1 – 4', 'Answer a quiz, or grade a review card (Again, Hard, Good, Easy)'],
  ['← / →', 'Previous / next card (flashcards, verbs)'],
  ['K / D', 'Know / Don\'t know (flashcards, verbs)'],
  ['Esc', 'Close a menu, dialog or quiz'],
  ['?', 'Show this list']
];
function showShortcuts(){
  openModal(`<h2>Keyboard shortcuts</h2><p>Work faster with a keyboard. Shortcuts are off while you type.</p>
    <div class="list">${SHORTCUTS.map(([k, d]) => `<div class="row" style="padding:10px 12px"><span class="tag" style="min-width:64px;text-align:center">${k}</span><div class="main"><span>${d}</span></div></div>`).join('')}</div>
    <div style="margin-top:14px;text-align:right"><button class="btn ghost btn-sm" onclick="closeModal()">Close</button></div>`);
}
document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) || '';
  if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
  if(e.key === '?'){ e.preventDefault(); showShortcuts(); return; }
  if(S.quiz && !S.quiz.done && S.quiz.answered === null && ['1','2','3','4'].includes(e.key)) return; // handled by quiz
  const verbs = S.section === 'verbs' && S.vTab !== 'chart';
  const flash = S.section === 'flash';
  if(verbs){
    if(e.code === 'Space'){ e.preventDefault(); S.vFlip = !S.vFlip; render(); }
    else if(e.key === 'ArrowRight'){ S.vIdx++; S.vFlip = false; render(); }
    else if(e.key === 'ArrowLeft'){ S.vIdx = Math.max(0, S.vIdx - 1); S.vFlip = false; render(); }
    else if(S.vFlip && (e.key === 'k' || e.key === 'K')) vGrade(true);
    else if(S.vFlip && (e.key === 'd' || e.key === 'D')) vGrade(false);
  } else if(flash){
    if(e.code === 'Space'){ e.preventDefault(); S.fcFlip = !S.fcFlip; render(); }
    else if(e.key === 'ArrowRight'){ S.fcIdx++; S.fcFlip = false; render(); }
    else if(e.key === 'ArrowLeft'){ S.fcIdx = Math.max(0, S.fcIdx - 1); S.fcFlip = false; render(); }
    else if(S.fcFlip && (e.key === 'k' || e.key === 'K')) flashGrade(5);
    else if(S.fcFlip && (e.key === 'd' || e.key === 'D')) flashGrade(1);
  }
});

/* ── 7. Global search: words, kanji, patterns and verbs ── */
function searchIndex(){
  const idx = [];
  Object.keys(VOCAB).forEach(lv => (VOCAB[lv] || []).forEach(w => idx.push({sec:'vocab', label:'Vocabulary', level:lv, main:w.jp, sub:(w.kana || w.r || '') + ' · ' + w.en, text:[w.jp, w.kana, w.r, w.en].join(' ')})));
  Object.keys(KANJI).forEach(lv => (KANJI[lv] || []).forEach(k => idx.push({sec:'kanji', label:'Kanji', level:lv, main:k.k, sub:k.en + ' · ' + k.on + ' / ' + k.kun, text:[k.k, k.en, k.on, k.kun].join(' ')})));
  Object.keys(GRAMMAR).forEach(lv => (GRAMMAR[lv] || []).forEach(g => idx.push({sec:'grammar', label:'Grammar', level:lv, main:g.p, sub:g.en, text:[g.p, g.en].join(' ')})));
  GRAM_L1.forEach(p => idx.push({sec:'grammar', label:'Grammar', level:'N5', main:p.form, sub:p.meaning, text:[p.form, p.romaji, p.meaning].join(' ')}));
  VERBS.forEach(v => idx.push({sec:'verbs', label:'Verb', level:'N5', main:v.d, sub:v.en + ' · ' + v.r, text:[v.d, v.r, v.en].join(' ')}));
  return idx;
}
function openSearch(){
  openModal(`<h2>Search</h2>
    <input id="gsearch" class="search" type="search" placeholder="Word, kanji, pattern or verb" oninput="runSearch(this.value)" aria-label="Search the app" autofocus>
    <div id="gsRes" class="list" style="max-height:52vh;overflow:auto"><div class="sub-text">Type to search words, kanji, grammar patterns and verbs.</div></div>`);
  setTimeout(() => { const i = document.getElementById('gsearch'); if(i) i.focus(); }, 50);
}
function runSearch(q){
  const box = document.getElementById('gsRes'); if(!box) return;
  q = (q || '').trim().toLowerCase();
  if(!q){ box.innerHTML = '<div class="sub-text">Type to search words, kanji, grammar patterns and verbs.</div>'; return; }
  const hits = searchIndex().filter(x => x.text.toLowerCase().includes(q)).slice(0, 30);
  box.innerHTML = hits.length ? hits.map((h, i) => `<div class="row click" role="button" tabindex="0" onclick="gotoResult('${h.sec}','${h.level}')">
      <div class="chip">${h.label.charAt(0)}</div><div class="main"><b class="jp">${h.main}</b><span>${h.sub}</span></div><span class="tag">${h.label}</span></div>`).join('')
    : '<div class="empty">Nothing found for “' + q.replace(/</g, '') + '”. Try a different word.</div>';
}
function gotoResult(sec, lv){ closeModal(); if(lv) S.level = lv; S.section = sec; S.quiz = null; render(); }
(function addSearchButton(){
  const header = document.querySelector('header.top .right') || document.querySelector('header.top');
  if(!header || document.getElementById('searchBtn')) return;
  const b = document.createElement('button');
  b.id = 'searchBtn'; b.className = 'iconbtn'; b.setAttribute('aria-label', 'Search'); b.title = 'Search (or type in the box)';
  b.innerHTML = '<svg class="ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  b.onclick = openSearch;
  header.insertBefore(b, header.firstChild);
})();


/* ══════════ PEN COLOUR, SIZE AND ERASER (kanji and kana writing pads) ══════════
   Changing the pen does not re-render, so the drawing stays on the pad.
   ═══════════════════════════════════════════════════════════════════════ */
S.pen = S.pen || '#1B2238';
S.penW = S.penW || 6;
S.penMode = S.penMode || 'draw';
const PEN_COLORS = [['#1B2238','Ink'],['#D8452B','Vermilion'],['#2E3A66','Indigo'],['#3E8E5E','Green'],['#7A4B9C','Plum'],['#C98A1B','Gold']];
const PEN_SIZES = [[3,'Fine'],[6,'Medium'],[12,'Bold']];
function penBarHTML(){
  return `<div class="pen-bar" role="toolbar" aria-label="Pen tools">
    <div class="pen-row">${PEN_COLORS.map(([c, n]) => `<button class="pen-sw ${S.penMode === 'draw' && S.pen === c ? 'on' : ''}" style="background:${c}" data-col="${c}" onclick="setPen('${c}')" aria-label="${n} pen" title="${n}"></button>`).join('')}</div>
    <div class="pen-row">${PEN_SIZES.map(([w, n]) => `<button class="pen-size ${S.penW === w && S.penMode === 'draw' ? 'on' : ''}" onclick="setPenSize(${w})" aria-label="${n}" title="${n}"><i style="width:${w + 4}px;height:${w + 4}px"></i></button>`).join('')}
      <button class="pen-erase ${S.penMode === 'erase' ? 'on' : ''}" onclick="setEraser()" aria-label="Eraser" title="Eraser">${icon('eraser')}</button></div>
  </div>`;
}
function applyPenToCtx(){
  const ctx = S.kwCtx; if(!ctx) return;
  if(S.penMode === 'erase'){ ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 24; }
  else { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = S.pen; ctx.lineWidth = S.penW; }
}
function refreshPenBar(){
  document.querySelectorAll('.pen-sw').forEach(b => b.classList.toggle('on', S.penMode === 'draw' && b.dataset.col === S.pen));
  document.querySelectorAll('.pen-size').forEach((b, i) => b.classList.toggle('on', S.penMode === 'draw' && PEN_SIZES[i][0] === S.penW));
  const e = document.querySelector('.pen-erase'); if(e) e.classList.toggle('on', S.penMode === 'erase');
}
function setPen(c){ S.penMode = 'draw'; S.pen = c; applyPenToCtx(); refreshPenBar(); }
function setPenSize(w){ S.penMode = 'draw'; S.penW = w; applyPenToCtx(); refreshPenBar(); }
function setEraser(){ S.penMode = S.penMode === 'erase' ? 'draw' : 'erase'; applyPenToCtx(); refreshPenBar(); }

/* setupKanaWrite now starts with the chosen pen (kept from the earlier version) */
const _setupKanaWriteV12 = setupKanaWrite;
setupKanaWrite = function(){ _setupKanaWriteV12(); applyPenToCtx(); };

/* add the pen bar under the pad on both writing pages */
const _kanjiWritingV13 = PAGES.writing;
PAGES.writing = () => _kanjiWritingV13().replace('<p class="sub-text" style="text-align:center;margin-top:10px">', penBarHTML() + '<p class="sub-text" style="text-align:center;margin-top:10px">');
const _kanaWritingV12 = PAGES.kanawrite;
PAGES.kanawrite = () => _kanaWritingV12().replace('<p class="sub-text" style="text-align:center;margin-top:10px">', penBarHTML() + '<p class="sub-text" style="text-align:center;margin-top:10px">');

(function(){
  const css = `
  .pen-bar{display:flex;flex-direction:column;gap:10px;align-items:center;margin-top:14px}
  .pen-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center}
  .pen-sw{width:34px;height:34px;border-radius:50%;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line);cursor:pointer;padding:0}
  .pen-sw.on{box-shadow:0 0 0 2px var(--ink)}
  .pen-size,.pen-erase{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--fg);display:grid;place-items:center;cursor:pointer;padding:0}
  .pen-size i{display:block;border-radius:50%;background:var(--fg)}
  .pen-size.on,.pen-erase.on{border-color:var(--primary);background:var(--primary-dim);color:var(--primary)}
  `;
  const el = document.createElement('style'); el.id = 'pen-v14'; el.textContent = css; document.head.appendChild(el);
})();


/* ══════════ PENCIL SIZE CONTROL (presets + slider + live preview) ══════════
   Size changes never re-render, so the drawing on the pad stays.
   ═══════════════════════════════════════════════════════════════════════ */
const PENCIL_PRESETS = [[3,'Fine pencil'],[6,'Medium pencil'],[12,'Bold pencil']];
const PENCIL_MIN = 2, PENCIL_MAX = 20;
function pencilIcon(w){
  // a pencil whose tip thickness matches the chosen size
  return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/><path d="M4 20l4-1" stroke-width="${Math.max(1, Math.min(3, w / 4))}"/></svg>`;
}
function penBarHTML(){
  return `<div class="pen-bar" role="toolbar" aria-label="Pen tools">
    <div class="pen-row" aria-label="Colour">${PEN_COLORS.map(([c, n]) => `<button class="pen-sw ${S.penMode === 'draw' && S.pen === c ? 'on' : ''}" style="background:${c}" data-col="${c}" onclick="setPen('${c}')" aria-label="${n} pen" title="${n}"></button>`).join('')}</div>
    <div class="pen-row" aria-label="Pencil size">${PENCIL_PRESETS.map(([w, n]) => `<button class="pen-size ${S.penW === w && S.penMode === 'draw' ? 'on' : ''}" data-w="${w}" onclick="setPenSize(${w})" aria-label="${n}" title="${n}">${pencilIcon(w)}</button>`).join('')}
      <button class="pen-erase ${S.penMode === 'erase' ? 'on' : ''}" onclick="setEraser()" aria-label="Eraser" title="Eraser">${icon('eraser')}</button></div>
    <div class="pencil-slider">
      <span class="pencil-dot" id="pencilDot" style="width:${S.penW}px;height:${S.penW}px;background:${S.penMode === 'erase' ? 'var(--line)' : S.pen}"></span>
      <input type="range" id="pencilRange" min="${PENCIL_MIN}" max="${PENCIL_MAX}" step="1" value="${S.penW}" aria-label="Pencil thickness" oninput="setPenSize(+this.value)">
      <span class="pencil-lbl" id="pencilLbl">${S.penW} px</span>
    </div>
  </div>`;
}
function refreshPenBar(){
  document.querySelectorAll('.pen-sw').forEach(b => b.classList.toggle('on', S.penMode === 'draw' && b.dataset.col === S.pen));
  document.querySelectorAll('.pen-size').forEach(b => b.classList.toggle('on', S.penMode === 'draw' && Number(b.dataset.w) === S.penW));
  const e = document.querySelector('.pen-erase'); if(e) e.classList.toggle('on', S.penMode === 'erase');
  const r = document.getElementById('pencilRange'); if(r && Number(r.value) !== S.penW) r.value = S.penW;
  const l = document.getElementById('pencilLbl'); if(l) l.textContent = S.penW + ' px';
  const d = document.getElementById('pencilDot');
  if(d){ d.style.width = d.style.height = Math.min(S.penW, 24) + 'px'; d.style.background = S.penMode === 'erase' ? 'var(--line)' : S.pen; }
}
function setPenSize(w){
  S.penMode = 'draw';
  S.penW = Math.max(PENCIL_MIN, Math.min(PENCIL_MAX, Math.round(w)));
  applyPenToCtx(); refreshPenBar();
}
(function(){
  const css = `
  .pencil-slider{display:flex;align-items:center;gap:12px;width:min(360px,92vw);margin-top:4px}
  .pencil-slider input[type=range]{flex:1;accent-color:var(--primary)}
  .pencil-dot{flex-shrink:0;display:inline-block;border-radius:50%;border:1px solid var(--line);min-width:4px;min-height:4px}
  .pencil-lbl{font-size:12px;color:var(--muted);min-width:44px;text-align:right;font-variant-numeric:tabular-nums}
  .pen-size svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  `;
  const el = document.createElement('style'); el.id = 'pencil-v15'; el.textContent = css; document.head.appendChild(el);
})();

/* ══════════ ONBOARDING ══════════ */
function renderOnboarding(){
  const steps = [
    {t:'Choose your level',d:'We will show only this JLPT level across every section.', body:`<div class="lvls" style="justify-content:center;margin-top:16px">${Object.keys(LEVELS).map(lv=>`<div class="lvl ${lv===S.level?'on':''}" onclick="S.level='${lv}';render()"><b>${lv}</b><small>${LEVELS[lv].name}</small></div>`).join('')}</div>`},
    {t:'Set a daily goal',d:'Small daily study builds lasting habits.', body:`<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">${[10,20,30,45].map(g=>`<button class="btn ${S.goal===g?'':'ghost'} small" onclick="S.goal=${g};render()">${g} min</button>`).join('')}</div>`},
    {t:'Pick a reminder',d:'We will gently remind you once a day.', body:`<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">${['08:00','13:00','20:00','22:00'].map(t=>`<button class="btn ${S.reminder===t?'':'ghost'} small" onclick="S.reminder='${t}';render()">${t}</button>`).join('')}</div>`}
  ];
  const st = steps[S.obStep];
  return `<div class="modal-bg open" style="z-index:150"><div class="modal ob-step">
    <div class="ob-dots">${steps.map((_,i)=>`<i class="${i===S.obStep?'on':''}"></i>`).join('')}</div>
    <div class="logo" style="margin:0 auto 12px;width:56px;height:56px;font-size:28px">禅</div>
    <h2>${st.t}</h2><p>${st.d}</p>${st.body}
    <div style="display:flex;gap:10px;justify-content:space-between;margin-top:26px">
      <button class="btn ghost" onclick="${S.obStep===0?'skipOB()':'S.obStep--;render()'}">${S.obStep===0?'Skip':'Back'}</button>
      <button class="btn" onclick="${S.obStep===steps.length-1?'finishOB()':'S.obStep++;render()'}">${S.obStep===steps.length-1?'Start learning':'Next'}</button>
    </div></div></div>`;
}
function skipOB(){ S.onboarded=true; render(); }
function finishOB(){ S.onboarded=true; toast('Welcome to NihongoZen!'); render(); }

/* ══════════ CONTROLS ══════════ */
function render(){
  saveState();
  document.querySelectorAll('[data-go]').forEach(b=>{
    b.classList.toggle('on', b.dataset.go===S.section || (S.section==='flash'&&b.dataset.go==='vocab') || (S.section==='writing'&&b.dataset.go==='kanji'));
  });
  let html;
  if(S.quiz && (S.section==='kana'||S.section==='kanji')) html = renderQuiz();
  else { const fn = PAGES[S.section] || PAGES.home; html = fn(); }
  $('main').innerHTML = html;
  if(S.section==='writing') setupPad();
  document.body.classList.toggle('show-romaji', S.romaji);
  document.body.classList.toggle('show-guide', S.guide);
  document.body.classList.toggle('reduce-motion', S.reduceMotion);
  document.body.classList.toggle('contrast', S.contrast);
  $('main').style.zoom = S.fontScale;
  document.body.dataset.theme = effectiveTheme();
  $('overlay').innerHTML = S.onboarded ? '' : renderOnboarding();
  window.scrollTo({top:0,behavior:'instant'});
}
function effectiveTheme(){
  if(S.theme==='system') return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
  return S.theme;
}
function go(sec){ clearInterval(plIv); S.player.playing=false; S.section=sec; S.quiz=null; clearInterval(quizIv); if(sec!=='vocab') S.openChapter=null; toggleDrawer(false); render(); }
function setLevel(lv){ S.level=lv; S.openChapter=null; toast(`Level set to ${lv}`); render(); }
function toggleDrawer(open){ $('drawer').classList.toggle('open',open); $('scrim').classList.toggle('open',open); }
function toggleDD(force){ const d=$('dd'); d.classList.toggle('open', force===undefined?!d.classList.contains('open'):force); }
function toggleSet(k){ S[k]=!S[k]; haptic(); toast(`${k} ${S[k]?'on':'off'}`); render(); }
function setTheme(t){ S.theme=t; render(); }
function setAccent(n){ document.body.dataset.accent=n; toast('Colour updated'); render(); }
function cycleSpeed(){ const s=['Slow','Normal','Fast']; S.speed=s[(s.indexOf(S.speed)+1)%3]; render(); }
function toggleLang(){ S.lang = S.lang==='en'?'hi':'en'; toast(S.lang==='hi'?'Hindi selected (labels preview)':'English'); render(); }
function setGoal(){ const g=[10,20,30,45]; S.goal=g[(g.indexOf(S.goal)+1)%g.length]; toast('Daily goal '+S.goal+' min'); render(); }
function setReminder(){ const r=['08:00','13:00','20:00','22:00']; S.reminder=r[(r.indexOf(S.reminder)+1)%r.length]; render(); }
function tick(n){ S.done=Math.min(S.goal,S.done+n); }
function exportData(){
  const data={user:'NZ-20481',level:S.level,streak:12,xp:1240,kana:S.kanaStats,kanji:S.kanjiStats,exported:new Date().toISOString()};
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})); a.download='nihongozen-progress.json'; a.click();
  toast('Progress exported');
}
function deleteAll(){ openModal(`<h2>Delete account?</h2><p>This removes your progress and recordings. This cannot be undone (preview).</p><div style="display:flex;gap:10px"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn bad" onclick="closeModal();toast('Preview only')">Delete</button></div>`); }

/* writing pad */
function setupPad(){
  const cv=$('cv'); if(!cv) return;
  const box=$('pad'); const r=box.getBoundingClientRect();
  cv.width=r.width*2; cv.height=r.height*2; const ctx=cv.getContext('2d');
  ctx.scale(2,2); ctx.lineWidth=7; ctx.lineCap='round'; ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--ink').trim();
  let drawing=false;
  const pos=e=>{ const b=cv.getBoundingClientRect(); const p=e.touches?e.touches[0]:e; return {x:p.clientX-b.left,y:p.clientY-b.top}; };
  cv.onpointerdown=e=>{ drawing=true; const p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y); };
  cv.onpointermove=e=>{ if(!drawing) return; const p=pos(e); ctx.lineTo(p.x,p.y); ctx.stroke(); };
  window.onpointerup=()=>{ drawing=false; };
  S.padCtx=ctx;
}
function clearPad(){ const cv=$('cv'); if(cv&&S.padCtx) S.padCtx.clearRect(0,0,cv.width,cv.height); }

document.addEventListener('click',e=>{
  const dd=$('dd'), av=document.querySelector('.avatar');
  if(dd.classList.contains('open') && !dd.contains(e.target) && e.target!==av) toggleDD(false);
});
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{ if(S.theme==='system') render(); });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){ if(S.quiz){ clearInterval(quizIv); S.quiz=null; render(); } toggleDrawer(false); toggleDD(false); closeModal(); return; }
  if(S.quiz && !S.quiz.done && S.quiz.answered===null && ['1','2','3','4'].includes(e.key)){ quizAnswer(Number(e.key)-1); }
  if(!S.quiz && S.section==='srs' && e.code==='Space'){ e.preventDefault(); S.srsFlip=!S.srsFlip; render(); }
  if(!S.quiz && S.section==='srs' && S.srsFlip){ const m={'1':0,'2':3,'3':4,'4':5}; if(m[e.key]!==undefined) grade(m[e.key]); }
});
function transcriptFor(book, n){ return '<p class="sub-text">No transcript yet for this track.</p>'; }
/* ══════════ REAL DATA ADAPTER (loads js/data/*.js when present) ══════════
   Replaces the sample lists with the project's data, level by level.
   Lessons map to chapters. Missing parts fall back to clearly-labelled demo text.
   ═══════════════════════════════════════════════════════════════════════ */
(function attachRealData(){
  const D = window.NZ_DATA || {};
  const lvls = ['N5','N4','N3','N2','N1'];
  const idsOf = (arr, n) => (arr || []).find(x => Number(x.ch) === n);

  if(D.kanji){
    const EX = window.NZKanjiExtra || {};
    lvls.forEach(lv => { if(D.kanji[lv] && D.kanji[lv].length) KANJI[lv] = D.kanji[lv].map(x => {
      const ex = EX[x.kanji] || {};
      return {k:x.kanji, on:x.on || '—', kun:x.kun || '—', en:x.meaning, example:x.example || '', exampleMeaning:x.exampleMeaning || '', strokes:ex.s || 0, grade:ex.g || 0, freq:ex.f || 0};
    }); });
  }
  if(D.chapters){
    lvls.forEach(lv => {
      const flat = [].concat(...(D.chapters[lv] || []).map(ch => (ch.words || []).map(w => ({jp:w.jp, kana:w.kana || '', r:w.romaji || w.kana || w.jp, en:w.en}))));
      if(flat.length) VOCAB[lv] = flat;          /* levels with no data keep the sample list so nothing breaks */
    });
  }
  if(D.grammar){
    lvls.forEach(lv => { if(D.grammar[lv]) GRAMMAR[lv] = [].concat(...D.grammar[lv].map(ch => (ch.points || []).map(pt => ({p:pt.pattern, en:pt.translation || pt.usage})))); });
  }
  if(D.dictionary){
    DICT.length = 0;
    D.dictionary.forEach(e => DICT.push({jp:e[0] || '', r:e[1] || '', en:(e[2] || []).join('; '), lv:''}));
  }

  /* Book units map to chapters of the same level.
     Only ONE book per level receives the real chapter data:
       N5 mnn1   -> Lessons 0-25   (0 = Preliminary Lesson)
       N4 mnn2   -> Lessons 1-25
       N3 mnn-n3 -> Lessons 1-24   (sm-n3 has no data yet)
       N2 sm-n2  -> Days 1-56      (8 weeks x 7 days, day 7 = practice test)
       N1        -> no data yet */
  const BOOK_LEVEL = {mnn1:'N5', mnn2:'N4', 'mnn-n3':'N3', 'sm-n3':'N3', 'sm-n2':'N2', 'sm-n1':'N1'};
  const REAL_BOOK  = {mnn1:1, mnn2:1, 'mnn-n3':1, 'sm-n2':1};
  window.bookLevelData = (book) => BOOK_LEVEL[book.id];

  const chaptersFor = (book) => (REAL_BOOK[book.id] && D.chapters && D.chapters[BOOK_LEVEL[book.id]]) || [];
  Object.keys(BOOKS).forEach(lv => BOOKS[lv].forEach(b => {
    const chs = chaptersFor(b);
    if(!chs.length) return;
    b.unitNos = chs.map(c => Number(c.ch));
    b.firstUnit = Math.min.apply(null, b.unitNos);
    b.lastUnit  = Math.max.apply(null, b.unitNos);
    b.units = chs.length;
    if(b.id === 'sm-n2') b.unitName = 'Day';
  }));
  const unitTitle = (ch) => (ch.week ? 'Week ' + ch.week + ' · Day ' + ch.day + ' — ' : '') + (ch.isTest ? 'Practice Test' : (ch.title || ''));

  const realDemoUnit = demoUnit;
  demoUnit = function(book, n){
    const base = realDemoUnit(book, n);
    const lv = BOOK_LEVEL[book.id];
    if(!lv) return base;
    const ch = chaptersFor(book).find(x => Number(x.ch) === n);
    const gch = idsOf(D.grammar && D.grammar[lv], n);
    const rd = idsOf(D.reading && D.reading[lv], n);
    const ld = idsOf(D.listening && D.listening[lv], n);
    const u = Object.assign({}, base, {
      no:n,
      title: ch ? unitTitle(ch) : base.title,
      vocab: ch ? (ch.words || []).map(w => ({jp:w.jp, kana:w.kana || '', romaji:w.romaji || '', en:w.en})) : [],
      isTest: !!(ch && ch.isTest),
      quiz: (ch && ch.quiz) || [],
      hasData: !!ch
    });
    if(gch) u.patterns = gch.points.map(pt => ({
        form:pt.pattern, romaji:pt.romaji || '', meaning:pt.translation || '', what:pt.usage || '',
        where:'', why:'', mistake:'',
        examples: [{jp:pt.example, ro:'', en:pt.translation || '', img:'📝', cap:'photo to add'}]
          .concat((pt.more_examples || []).map(e => ({jp:e.jp, ro:'', en:e.en, img:'📝', cap:'photo to add'})))
      }));
    if(rd) { u.reading = {title: rd.title || ('Reading ' + n), jp: rd.passage.map(l => l.jp).join(''), en: rd.passage.map(l => l.en).join(' ')}; u.quiz = rd.quiz || u.quiz; }
    if(ld) u.listening = [{title: ld.title || ('Track ' + n), audio: ld.audio || '', script: ld.script || []}];
    return u;
  };
  window.transcriptFor = (book, n) => {
    const u = demoUnit(book, n);
    const sc = (u.listening && u.listening[0] && u.listening[0].script) || [];
    if(!sc.length) return '<p class="sub-text">No transcript yet for this track.</p>';
    return sc.map(l => `<p style="margin:6px 0"><b>${l.speaker || ''}</b> <span class="jp">${l.jp}</span><br><span class="sub-text">${l.en}</span></p>`).join('');
  };

  /* Level overview on the dashboard: what exists for the selected level */
  window.levelOverviewHTML = () => {
    const lv = S.level;
    const n = (o) => (o && o[lv] ? o[lv].length : 0);
    const words = (D.chapters && D.chapters[lv] ? D.chapters[lv] : []).reduce((a, c) => a + (c.words || []).length, 0);
    const grammar = (D.grammar && D.grammar[lv] ? D.grammar[lv] : []).reduce((a, c) => a + (c.points || []).length, 0);
    const tile = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`;
    return `<div class="card" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b>${lv} at a glance</b><span class="tag">from your data</span></div>
      <div class="stat-row">
        ${D.chapters ? tile((D.chapters[lv] || []).filter(c => !c.isTest).length, 'Chapters') + tile(words, 'Vocabulary words') : ''}${D.kanji ? tile(n(D.kanji), 'Kanji') : ''}
        ${D.grammar ? tile(grammar, 'Grammar points') : ''}${D.reading ? tile(n(D.reading), 'Reading passages') : ''}${D.listening ? tile(n(D.listening), 'Listening tracks') : ''}
      </div></div>`;
  };
  const homeWithOverview = PAGES.home;
  PAGES.home = () => homeWithOverview().replace('<div class="grid">', levelOverviewHTML() + '<div class="grid">');
})();


loadState();
render();
