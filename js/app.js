"use strict";
// NihongoZen main app (src/app.ts). Written as a classic script so the onclick handlers in the HTML can call its functions.
// Build: npm run build  ->  js/app.js (GitHub Pages serves js/app.js).
// @ts-nocheck
/* Safe default for the older mock quiz data (the live mock uses the mock lab). Prevents a boot error when js/data/nz-mock.js is not present. */
if (typeof window !== 'undefined' && typeof window.MOCK_Q === 'undefined')
    window.MOCK_Q = [];
/* NihongoZen app logic (js/preview-app.js). Moved out of index.html. */
/* ══════════ SAMPLE DATA (preview only; real data comes from the project) ══════════ */
/* → data moved to js/data/nz-levels.js */
/* → data moved to js/data/nz-vocab.js */
/* → data moved to js/data/nz-kanji.js */
/* → data moved to js/data/nz-grammar.js */
/* → data moved to js/data/nz-kana.js */
/* → data moved to js/data/nz-recordings.js */
/* → data moved to js/data/nz-srs.js */
/* → data moved to js/data/nz-mock.js */
/* → data moved to js/data/nz-achievements.js */
/* Sample word list used by the reading and listening demo (Lesson 1 of Minna no Nihongo I), taken from the real N5 vocabulary data */
const SAMPLE_VOCAB_L1 = (() => {
    const D = window.NZ_VOCAB && window.NZ_VOCAB.N5;
    const l = D && D.lessons && D.lessons.find((x) => /hajimemashite|はじめまして/i.test(x.title || '')) || (D && D.lessons && D.lessons[1]);
    return l ? l.words.map((w) => ({ jp: w.jp, romaji: w.romaji || '', en: w.en || '' })) : [];
})();
/* ══════════ STATE ══════════ */
let S = {
    level: 'N4', section: 'home', openChapter: null, onboarded: false, obStep: 0,
    goal: 20, done: 14, furigana: true, romaji: false, theme: 'light', lang: 'en', haptic: true, guide: false,
    hf: false, voice: true, autoplay: true, notif: true, reminder: '20:00', speed: 'Normal', offline: false,
    kanaStats: { played: 0, correct: 0 }, kanjiStats: { played: 0, correct: 0 },
    srs: {}, mistakes: [], sound: true, reduceMotion: false, contrast: false, fontScale: 1, plan: 'free', freezes: 1, weekly: {}, player: { speed: 1, a: null, b: null, loop: false, pos: 0, playing: false }, quiz: null, fcIdx: 0, fcFlip: false, srsIdx: 0, srsFlip: false, hfIdx: 0, mock: null, padCtx: null
};
const $ = id => document.getElementById(id);
const SAVE_KEYS = ['level', 'goal', 'done', 'furigana', 'romaji', 'theme', 'lang', 'haptic', 'guide', 'voice', 'autoplay', 'notif', 'reminder', 'speed', 'offline', 'kanaStats', 'kanjiStats', 'onboarded', 'srs', 'mistakes', 'sound', 'reduceMotion', 'contrast', 'fontScale', 'plan', 'freezes', 'weekly'];
function loadState() { try {
    const d = JSON.parse(localStorage.getItem('nz-v4') || '{}');
    SAVE_KEYS.forEach(k => { if (k in d)
        S[k] = d[k]; });
}
catch (e) { } }
function saveState() { try {
    const d = {};
    SAVE_KEYS.forEach(k => d[k] = S[k]);
    localStorage.setItem('nz-v4', JSON.stringify(d));
}
catch (e) { } }
/* ══════════ ICONS (SVG, no emoji) ══════════ */
const P = {
    pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8a5 5 0 0 1 0 8"/>',
    check: '<path d="M5 12l5 5L20 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    play: '<path d="M7 5l12 7-12 7z"/>', next: '<path d="M5 5l10 7-10 7zM19 5v14"/>', repeat: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
    refresh: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
    flame: '<path d="M12 3s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-5 1-8z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', eraser: '<path d="M7 21h13M5 14l7-7 6 6-5 5H8z"/>',
    wifi: '<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M9 16a6 6 0 0 1 6 0M12 20h.01"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
    vibrate: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 8v8M21 8v8"/>',
    download: '<path d="M12 4v12M6 11l6 6 6-6M4 20h16"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    crown: '<path d="M3 9l4 4 5-7 5 7 4-4-2 11H5z"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 17h.01"/>'
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24">${P[n] || ''}</svg>`;
/* ══════════ HELPERS ══════════ */
const fur = (jp, r) => S.furigana && r ? `<ruby>${jp}<rt style="font-size:11px;color:var(--muted)">${r}</rt></ruby>` : jp;
const pill = () => `<span class="pill">${S.level}</span>`;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
} return a; };
const speak = t => { try {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ja-JP';
    u.rate = { Slow: .7, Normal: 1, Fast: 1.25 }[S.speed] || 1;
    speechSynthesis.speak(u);
}
catch (e) { } toast('🔊 ' + t); };
let tt;
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1800); }
function haptic() { if (S.haptic && navigator.vibrate)
    navigator.vibrate(18); }
function openModal(html) { $('modalBody').innerHTML = html; $('modal').classList.add('open'); }
function closeModal() { $('modal').classList.remove('open'); }
function pctDone() { return Math.min(100, Math.round(S.done / S.goal * 100)); }
function ring(p) { const r = 40, c = 2 * Math.PI * r; return `<div class="ring"><svg width="96" height="96"><circle cx="48" cy="48" r="${r}" stroke="rgba(127,127,127,.25)" stroke-width="8" fill="none"/><circle cx="48" cy="48" r="${r}" stroke="var(--gold)" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}"/></svg><span>${p}%</span></div>`; }
/* ══════════ PAGES ══════════ */
const PAGES = {};
const TODAY = () => Math.floor(Date.now() / 86400000);
const cardKey = c => c.jp + '|' + S.level;
function srsCard(c) { return S.srs[cardKey(c)] || { ef: 2.5, interval: 0, reps: 0, due: 0 }; }
function dueCards() { const t = TODAY(); return (VOCAB[S.level] || []).filter(c => srsCard(c).due <= t); }
function srsGrade(c, q) {
    let { ef, interval, reps } = srsCard(c);
    if (q < 3) {
        reps = 0;
        interval = 1;
    }
    else {
        reps += 1;
        interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ef);
        ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    }
    S.srs[cardKey(c)] = { ef, interval, reps, due: TODAY() + interval };
}
PAGES.home = () => `
  <div class="page-h"><div><h1>Konnichiwa, Mk 👋</h1><p>Your daily plan is ready.</p></div><span class="tag">🔥 ${streakDays()} day streak</span></div>
  <div class="lvls" style="margin-bottom:18px">${Object.keys(LEVELS).map(lv => `<div class="lvl ${lv === S.level ? 'on' : ''}" onclick="setLevel('${lv}')"><b>${lv}</b><small>${LEVELS[lv].name}</small></div>`).join('')}</div>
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
    ${tile('srs', '復', 'Review (SRS)', `${dueCards().length} cards due today`, '#D8452B')}
    ${tile('vocab', '語', 'Vocabulary', `${(VOCAB[S.level] || []).length} words · chapters & audio`, '#3B8EA5')}
    ${tile('kana', 'あ', 'Kana', 'Charts & quiz', '#4F9D69')}
    ${tile('kanji', '漢', 'Kanji', 'Reading, writing & quiz', '#C4572E')}
    ${tile('grammar', '文', 'Grammar', `${(GRAMMAR[S.level] || []).length} patterns`, '#D89B2B')}
    ${tile('listening', '聴', 'Listening', 'Audio drills', '#7A4B9C')}
    ${tile('reading', '読', 'Reading', 'Short passages', '#2E3A66')}
    ${tile('handsfree', '耳', 'Hands-free', 'Learn without the screen', '#2E3A66')}
  </div>`;
function tile(sec, ic_, title, desc, color) {
    return `<div class="card click" onclick="go('${sec}')"><div class="chip" style="background:${color};margin-bottom:12px">${ic_}</div><b style="font-size:15px">${title}</b><div style="font-size:12.5px;color:var(--muted);margin-top:3px">${desc}</div></div>`;
}
PAGES.vocab = () => {
    if (S.openChapter !== null) {
        const w = VOCAB[S.level] || [];
        return `<button class="crumb" onclick="S.openChapter=null;render()">← Chapters</button>
      <div class="page-h"><div><h1>Chapter ${S.openChapter} · ${S.level}</h1><p>Tap a word for its meaning · 🔊 hear it · flashcards below</p></div>
        <button class="btn ghost small" onclick="S.section='flash';render()">${icon('refresh')} Flashcards</button></div>
      <div class="list">${w.map(x => `
        <div class="row click" onclick="this.classList.toggle('open')">
          <div class="jp">${fur(x.jp, x.r)}<span class="romaji">${x.r}</span></div>
          <div class="main"><b>${x.en}</b><span>${x.r}</span><div class="reveal">Example: ${x.jp} used in everyday ${S.level} conversation.</div></div>
          <button class="spk" onclick="event.stopPropagation();speak('${x.r}')">${icon('speaker')}</button>
        </div>`).join('') || '<div class="empty">No words in this chapter yet.</div>'}
      </div>`;
    }
    const n = CHAPTERS[S.level];
    return `<div class="page-h"><div><h1>Vocabulary ${pill()}</h1><p>Only ${S.level} chapters are shown</p></div></div>
    <div class="list">${Array.from({ length: n }, (_, i) => `
      <div class="row click" onclick="S.openChapter=${i + 1};render()">
        <div class="chip" style="background:#3B8EA5">${i + 1}</div>
        <div class="main"><b>Chapter ${i + 1}</b><span>${CH_NAMES[i] || '—'} · ${(VOCAB[S.level] || []).length} words</span></div>
        <span class="prog">${i === 0 ? '8/24' : '0/20'}</span>
      </div>`).join('')}
    </div>`;
};
PAGES.flash = () => {
    const w = VOCAB[S.level] || [];
    if (!w.length)
        return '<div class="empty">No cards for this level.</div>';
    const x = w[S.fcIdx % w.length];
    return `<button class="crumb" onclick="S.section='vocab';render()">← Back to chapter</button>
    <div class="page-h"><div><h1>Flashcards ${pill()}</h1><p>Card ${(S.fcIdx % w.length) + 1} of ${w.length}</p></div></div>
    <div class="fc ${S.fcFlip ? 'flip' : ''}" onclick="S.fcFlip=!S.fcFlip;render()">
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
    if (!dueCards().length)
        return `<div class="page-h"><div><h1>Review</h1></div></div><div class="empty">${icon('check', 'xl')}<br>All caught up for today.</div>`;
    const x = SRS_DUE[S.srsIdx];
    if (!x)
        return `<div class="page-h"><div><h1>Review done</h1><p>Great work. Next review tomorrow.</p></div></div>
    <div class="empty"><button class="btn" onclick="S.srsIdx=0;S.srsFlip=false;render()">Review again</button></div>`;
    return `<div class="page-h"><div><h1>Review (SRS)</h1><p>${dueCards().length - S.srsIdx} cards left · spaced repetition</p></div></div>
    <div class="fc ${S.srsFlip ? 'flip' : ''}" onclick="S.srsFlip=!S.srsFlip;render()"><div class="fc-in">
      <div class="fc-f"><div><div class="jp" style="font-size:54px">${x.jp}</div><div style="font-size:12px;color:var(--muted);margin-top:8px">Tap to see answer</div></div></div>
      <div class="fc-b"><div><div style="font-size:22px;font-weight:700">${x.en}</div><div style="font-size:14px;opacity:.8">${x.r}</div></div></div></div></div>
    <div class="grid2" style="max-width:380px;margin:22px auto 0">
      <button class="btn bad" onclick="srsAns()">Again</button>
      <button class="btn ok" onclick="srsAns()">Good</button>
    </div>
    <p style="text-align:center;font-size:12px;color:var(--muted);margin-top:12px">Rate honestly. Hard words come back sooner.</p>`;
};
function srsAns() { S.srsIdx++; S.srsFlip = false; tick(1); render(); }
PAGES.kana = () => `
  <div class="page-h"><div><h1>Kana</h1><p>Tap a character to hear it</p></div>
    <button class="btn" onclick="openKanaQuiz()">${icon('bolt')} Kana Quiz</button></div>
  <h3 style="font-size:13px;color:var(--muted);margin:4px 0 10px">Hiragana</h3>
  <div class="kana-grid">${HIRA.map(([c, r]) => `<div class="kana" onclick="speak('${c}')">${c}<small>${r}</small></div>`).join('')}</div>
  <h3 style="font-size:13px;color:var(--muted);margin:22px 0 10px">Katakana</h3>
  <div class="kana-grid">${KATA.map(([c, r]) => `<div class="kana" onclick="speak('${c}')">${c}<small>${r}</small></div>`).join('')}</div>
  <div class="card" style="margin-top:18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:200px"><b>Kana score</b><div style="font-size:13px;color:var(--muted)">${S.kanaStats.correct}/${S.kanaStats.played} correct overall</div></div>
    <span class="tag">${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}%</span>
  </div>`;
function kanjiSay(k) {
    const pick = (v) => String(v || '').split(/[・,、\s]/)[0].split('(')[0].replace(/[-.]/g, '');
    const kun = (k.kun && k.kun !== '—') ? pick(k.kun) : '';
    return (kun || pick(k.on) || k.k).replace(/'/g, '');
}
PAGES.kanji = () => `
  <div class="page-h"><div><h1>Kanji ${pill()}</h1><p>Reading, writing and quiz for ${S.level}</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="openKanjiQuiz()">${icon('target')} Kanji Quiz</button><button class="btn ghost" onclick="S.section='writing';render()">${icon('pen')} Writing</button></div></div>
  <div class="list">${(KANJI[S.level] || []).map(k => `
    <div class="row click" onclick="speak('${kanjiSay(k)}')">
      <div class="chip" style="width:58px;height:58px;font-size:32px;border-radius:16px;background:var(--ink);color:var(--paper)">${k.k}</div>
      <div class="main"><b>${k.en}</b><span>On: ${k.on} · Kun: ${k.kun}${k.strokes ? ' · ' + k.strokes + ' strokes' : ''}</span></div>
      <span class="tag">${S.level}</span>
    </div>`).join('') || '<div class="empty">No kanji for this level yet.</div>'}
  </div>
  <div class="card" style="margin-top:18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:200px"><b>Kanji score</b><div style="font-size:13px;color:var(--muted)">${S.kanjiStats.correct}/${S.kanjiStats.played} correct overall</div></div>
    <span class="tag">${S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0}%</span>
  </div>`;
PAGES.writing = () => `
  <button class="crumb" onclick="S.section='kanji';render()">← Kanji</button>
  <div class="page-h"><div><h1>Writing practice</h1><p>Draw the kanji with your finger or mouse. Turn on the guide if you need help.</p></div>
    <label class="tag" style="cursor:pointer;display:inline-flex;gap:6px;align-items:center"><input type="checkbox" ${S.guide ? 'checked' : ''} onchange="S.guide=this.checked;document.body.classList.toggle('show-guide',this.checked)"> Show guide</label></div>
  <div class="pad" id="pad"><div class="guide">${(KANJI[S.level] || [{ k: '山' }])[0].k}</div><canvas id="cv"></canvas></div>
  <div style="display:flex;gap:10px;justify-content:center;margin-top:18px;flex-wrap:wrap">
    <button class="btn ghost" onclick="clearPad()">${icon('eraser')} Clear</button>
    <button class="btn" onclick="toast('Stroke check needs the kanji data file (see notes)')">${icon('check')} Check</button>
  </div>
  <p style="text-align:center;font-size:12px;color:var(--muted);margin-top:12px">Stroke-order scoring needs the project's stroke data. The preview only shows the drawing pad.</p>`;
PAGES.grammar = () => `
  <div class="page-h"><div><h1>Grammar ${pill()}</h1><p>${S.level} patterns with examples</p></div></div>
  <div class="list">${(GRAMMAR[S.level] || []).map(g => `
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
    if (S.mock === null)
        return `
    <div class="page-h"><div><h1>Mock JLPT test</h1><p>${S.level} · ${MOCK_Q.length} questions · timed</p></div><span class="lock-tag">${icon('lock')} Premium</span></div>
    <div class="card" style="text-align:center;padding:30px">
      <div style="font-size:44px">${icon('timer', 'xl')}</div>
      <h2 style="margin:10px 0 6px">Ready for a test?</h2>
      <p style="color:var(--muted);font-size:14px;margin-bottom:18px">You get 60 seconds per question. Results are saved to your progress.</p>
      <button class="btn" onclick="startMock()">Start test</button>
    </div>`;
    if (S.mock.done) {
        const pct = Math.round(S.mock.score / MOCK_Q.length * 100);
        return `<div class="page-h"><div><h1>Result</h1><p>${pct >= 60 ? 'Passed. Nice work!' : 'Keep going, you will get there.'}</p></div></div>
      <div class="card" style="text-align:center;padding:30px"><div style="font-size:56px;font-weight:700">${pct}%</div><p style="color:var(--muted)">${S.mock.score} of ${MOCK_Q.length} correct</p>
      <div style="margin-top:18px"><button class="btn" onclick="S.mock=null;render()">Try again</button></div></div>`;
    }
    const q = MOCK_Q[S.mock.i];
    return `<div class="page-h"><div><h1>Mock test</h1><p>Question ${S.mock.i + 1} of ${MOCK_Q.length}</p></div>
    <span class="stat" style="min-width:0;padding:8px 14px"><span class="timer" id="mtimer">${S.mock.t}s</span></span></div>
    <div class="card quiz-q"><div style="font-size:18px;font-weight:600">${q.q}</div></div>
    <div class="opts">${q.opts.map((o, i) => `<button class="opt" onclick="mockAns(${i})">${o}</button>`).join('')}</div>`;
};
function startMock() { S.mock = { i: 0, score: 0, t: 60, done: false }; render(); mockTick(); }
let mockIv;
function mockTick() { clearInterval(mockIv); mockIv = setInterval(() => { if (!S.mock || S.mock.done) {
    clearInterval(mockIv);
    return;
} S.mock.t--; const el = $('mtimer'); if (el)
    el.textContent = S.mock.t + 's'; if (S.mock.t <= 0)
    mockAns(-1); }, 1000); }
function mockAns(i) {
    if (!S.mock || S.mock.done)
        return;
    if (i === MOCK_Q[S.mock.i].a)
        S.mock.score++;
    S.mock.i++;
    S.mock.t = 60;
    if (S.mock.i >= MOCK_Q.length) {
        S.mock.done = true;
        clearInterval(mockIv);
        S.done = Math.min(S.goal, S.done + 5);
    }
    render();
    if (!S.mock.done)
        mockTick();
}
PAGES.handsfree = () => {
    const list = VOCAB[S.level] || VOCAB.N4;
    const w = list[S.hfIdx % list.length];
    return `<div class="page-h"><div><h1>Hands-free mode</h1><p>Learn while walking, cooking or commuting. Use voice or the big buttons.</p></div></div>
  <div class="hf">
    <button class="mic ${S.hf ? 'listening' : ''}" onclick="S.hf=!S.hf;toast(S.hf?'Listening…':'Stopped');render()" aria-label="Voice">${icon('mic', 'lg')}</button>
    <div style="font-weight:600;font-size:15px">${S.hf ? 'Listening… say a command' : 'Tap the mic to start'}</div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:6px">Voice ${S.voice ? 'on' : 'off'} · Auto-play ${S.autoplay ? 'on' : 'off'} · Speed ${S.speed}</div>
    <div class="cmds">
      <div class="cmd" onclick="hfCmd('Next')"><b>“Next”</b>Next word</div>
      <div class="cmd" onclick="hfCmd('Repeat')"><b>“Repeat”</b>Play again</div>
      <div class="cmd" onclick="hfCmd('Meaning')"><b>“Meaning”</b>Read English</div>
      <div class="cmd" onclick="hfCmd('Stop')"><b>“Stop”</b>Pause</div>
    </div>
    <div class="card" style="max-width:420px;margin:14px auto 0;padding:26px">
      <div class="tag">${S.level} · word ${(S.hfIdx % list.length) + 1}</div>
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
function hfCmd(c) {
    const list = VOCAB[S.level] || VOCAB.N4;
    const w = list[S.hfIdx % list.length];
    if (c === 'Next') {
        S.hfIdx++;
        haptic();
    }
    if (c === 'Repeat')
        speak(w.r);
    if (c === 'Meaning')
        toast(w.en);
    if (c === 'Stop') {
        S.hf = false;
    }
    if (c === 'Next')
        toast('Next word');
    render();
}
PAGES.progress = () => `
  <div class="page-h"><div><h1>Progress</h1><p>Your study stats</p></div>
    <button class="btn ghost small" onclick="exportData()">${icon('download')} Export</button></div>
  <div class="stat-row">
    <div class="stat"><b>${icon('flame')}12</b><span>Day streak</span></div>
    <div class="stat"><b>${xpTotal().toLocaleString()}</b><span>XP · Level ${xpLevel()}</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>${fmtHM(S.listenSec)}</b><span>Listening time</span></div>
  </div>
  <div class="grid2">
    <div class="card"><b>Daily goal</b><div style="font-size:13px;color:var(--muted);margin:4px 0 10px">${S.done} of ${S.goal} minutes today</div><div class="bar" style="margin:0"><i style="width:${pctDone()}%"></i></div></div>
    <div class="card"><b>Quiz accuracy</b><div style="font-size:13px;color:var(--muted);margin:4px 0 10px">Kana ${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}% · Kanji ${S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0}%</div></div>
  </div>`;
PAGES.achievements = () => `
  <div class="page-h"><div><h1>Achievements</h1><p>${BADGES.filter(b => b.on).length} of ${BADGES.length} unlocked</p></div></div>
  <div class="grid">${BADGES.map(b => `<div class="badge ${b.on ? '' : 'locked'}"><div class="ico-big" style="font-size:24px">${b.i}</div><b>${b.n}</b><span>${b.d}</span></div>`).join('')}</div>`;
PAGES.recordings = () => `
  <div class="page-h"><div><h1>My recordings</h1><p>Only you can see these clips.</p></div></div>
  <div class="list">${RECORDINGS.map((r, i) => `
    <div class="rec">
      <button class="spk" onclick="toast('▶ ${r.t}')">${icon('play')}</button>
      <div style="flex:1;min-width:0"><b style="font-size:14px">${r.t}</b><div style="font-size:12px;color:var(--muted)">${r.d}</div>
        <div class="wave">${Array.from({ length: 34 }, (_, j) => `<i style="height:${6 + ((j * 7 + i * 5) % 22)}px"></i>`).join('')}</div></div>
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
    <button class="set" onclick="nzLogout()"><span class="e">${icon('x')}</span><span class="t" style="color:var(--bad)">Log out</span></button>
    <button class="set" onclick="deleteAll()"><span class="e">${icon('trash')}</span><span class="t" style="color:var(--bad)">Delete account<small>Removes progress and recordings</small></span></button></div>`;
const sw = (on, key) => `<span class="switch ${on ? 'on' : ''}" onclick="event.stopPropagation();toggleSet('${key}')"></span>`;
PAGES.settings = () => `
  <div class="page-h"><div><h1>Settings</h1><p>Control how NihongoZen looks, sounds and behaves</p></div></div>

  <div class="set-group"><h3>Appearance</h3>
    <div class="seg">${['light', 'dark', 'system'].map(t => `<button class="${(S.theme === t) ? 'on' : ''}" onclick="setTheme('${t}')">${t === 'light' ? 'Light' : t === 'dark' ? 'Dark' : 'System'}</button>`).join('')}</div>
    <div class="set" style="cursor:default"><span class="e">${icon('target')}</span><span class="t">Accent colour</span></div>
    <div class="swatches">${[['vermilion', '#D8452B'], ['indigo', '#2E3A66'], ['green', '#4F9D69'], ['plum', '#7A4B9C']].map(([n, c]) => `<div class="sw ${document.body.dataset.accent === n ? 'on' : ''}" style="background:${c}" onclick="setAccent('${n}')"></div>`).join('')}</div>
    <button class="set" onclick="toggleSet('furigana')"><span class="e">${icon('book')}</span><span class="t">Furigana<small>Show reading above kanji</small></span>${sw(S.furigana, 'furigana')}</button>
    <button class="set" onclick="toggleSet('romaji')"><span class="e">${icon('globe')}</span><span class="t">Romaji<small>Show romanised reading</small></span>${sw(S.romaji, 'romaji')}</button>
    <button class="set" onclick="toggleLang()"><span class="e">${icon('globe')}</span><span class="t">App language<small>Interface language</small></span><span class="val">${S.lang === 'en' ? 'English' : 'हिन्दी'}</span></button>
  </div>

  <div class="set-group"><h3>Learning</h3>
    <button class="set" onclick="go('home')"><span class="e">${icon('target')}</span><span class="t">JLPT level<small>Change this on Home</small></span><span class="val">${S.level}</span></button>
    <button class="set" onclick="setGoal()"><span class="e">${icon('timer')}</span><span class="t">Daily goal<small>Minutes per day</small></span><span class="val">${S.goal} min</span></button>
    <button class="set" onclick="cycleSpeed()"><span class="e">${icon('speaker')}</span><span class="t">Audio speed</span><span class="val">${S.speed}</span></button>
    <button class="set" onclick="toggleSet('autoplay')"><span class="e">${icon('play')}</span><span class="t">Auto-play audio<small>Plays the word when a card opens</small></span>${sw(S.autoplay, 'autoplay')}</button>
  </div>

  <div class="set-group"><h3>Hands-free</h3>
    <button class="set" onclick="go('handsfree')"><span class="e">${icon('mic')}</span><span class="t">Hands-free mode</span><span class="val">›</span></button>
    <button class="set" onclick="toggleSet('voice')"><span class="e">${icon('mic')}</span><span class="t">Voice commands<small>“Next”, “Repeat”, “Meaning”, “Stop”</small></span>${sw(S.voice, 'voice')}</button>
  </div>

  <div class="set-group"><h3>Feedback</h3>
    <button class="set" onclick="toggleSet('haptic')"><span class="e">${icon('vibrate')}</span><span class="t">Vibration<small>On correct and wrong answers</small></span>${sw(S.haptic, 'haptic')}</button>
  </div>

  <div class="set-group"><h3>Notifications</h3>
    <button class="set" onclick="toggleSet('notif')"><span class="e">${icon('bell')}</span><span class="t">Daily reminder<small>Gentle nudge at ${S.reminder}</small></span>${sw(S.notif, 'notif')}</button>
    <button class="set" onclick="setReminder()"><span class="e">${icon('timer')}</span><span class="t">Reminder time</span><span class="val">${S.reminder}</span></button>
  </div>

  <div class="set-group"><h3>Accessibility</h3>
    <div class="seg">${[[1, 'A'], [1.15, 'A+'], [1.3, 'A++']].map(([v, l]) => `<button class="${S.fontScale === v ? 'on' : ''}" onclick="S.fontScale=${v};render()">${l}</button>`).join('')}</div>
    <button class="set" onclick="toggleSet('contrast')"><span class="e">${icon('sun')}</span><span class="t">High contrast</span>${sw(S.contrast, 'contrast')}</button>
    <button class="set" onclick="toggleSet('reduceMotion')"><span class="e">${icon('refresh')}</span><span class="t">Reduce motion<small>Turns off animations and confetti</small></span>${sw(S.reduceMotion, 'reduceMotion')}</button>
    <button class="set" onclick="toggleSet('sound')"><span class="e">${icon('speaker')}</span><span class="t">Sound effects<small>Correct and wrong tones</small></span>${sw(S.sound, 'sound')}</button>
  </div>
  <div class="set-group"><h3>Offline & data</h3>
    <button class="set" onclick="toggleSet('offline')"><span class="e">${icon('wifi')}</span><span class="t">Offline lessons<small>Download for use without internet (Premium)</small></span>${sw(S.offline, 'offline')}</button>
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
function openKanaQuiz() {
    const pool = [...HIRA, ...KATA, ...parseKana(DAKU_H), ...parseKana(DAKU_K)];
    startQuiz({ type: 'kana', title: 'Kana Quiz', pool, mkQ: e => {
            const wrong = shuffle(pool.filter(p => p[1] !== e[1])).slice(0, 3).map(p => p[1]);
            return { prompt: e[0], answer: e[1], opts: shuffle([e[1], ...wrong]), big: true, expl: e[0] + ' is read "' + e[1] + '"' };
        } });
}
function openKanjiQuiz() {
    const pool = [...Object.values(KANJI).flat()];
    startQuiz({ type: 'kanji', title: 'Kanji Quiz', pool, mkQ: e => {
            const mode = Math.random() < .5 ? 'read' : 'mean';
            if (mode === 'read') {
                const wrong = shuffle(pool.filter(p => p.k !== e.k)).slice(0, 3).map(p => p.on);
                return { prompt: e.k, answer: e.on, opts: shuffle([e.on, ...wrong]), big: true, hint: 'Choose the on-yomi', expl: e.k + ' has on-yomi ' + e.on + ' and kun-yomi ' + e.kun };
            }
            const wrong = shuffle(pool.filter(p => p.en !== e.en)).slice(0, 3).map(p => p.en);
            return { prompt: e.k, answer: e.en, opts: shuffle([e.en, ...wrong]), big: true, hint: 'What does it mean?', expl: e.k + ' means "' + e.en + '"' };
        } });
}
function startQuiz(cfg) {
    const total = 8;
    const items = shuffle(cfg.pool).slice(0, Math.min(total, cfg.pool.length)).map(e => ({ src: e, q: cfg.mkQ(e) }));
    S.quiz = { cfg, items, i: 0, score: 0, streak: 0, best: 0, t: 15, done: false, answered: null };
    render();
    quizTick();
}
let quizIv;
function quizTick() {
    clearInterval(quizIv);
    quizIv = setInterval(() => {
        if (!S.quiz || S.quiz.done || S.quiz.answered !== null) {
            clearInterval(quizIv);
            return;
        }
        S.quiz.t--;
        const el = $('qtimer');
        if (el)
            el.textContent = S.quiz.t + 's';
        if (S.quiz.t <= 0)
            quizAnswer(-1);
    }, 1000);
}
function quizAnswer(idx) {
    const q = S.quiz;
    if (!q || q.answered !== null || q.done)
        return;
    const qq = q.items[q.i].q;
    q.answered = idx;
    clearInterval(quizIv);
    const ok = idx >= 0 && qq.opts[idx] === qq.answer;
    if (ok) {
        q.score++;
        q.streak++;
        q.best = Math.max(q.best, q.streak);
        haptic();
    }
    else {
        q.streak = 0;
        S.mistakes.unshift({ jp: qq.prompt, r: qq.prompt, en: 'Answer: ' + qq.answer, src: q.cfg.title });
        S.mistakes = S.mistakes.slice(0, 200);
    }
    S.weekly[q.cfg.type] = (S.weekly[q.cfg.type] || 0) + 1;
    const st = q.cfg.type === 'kana' ? S.kanaStats : S.kanjiStats;
    st.played++;
    if (ok)
        st.correct++;
    S.done = Math.min(S.goal, S.done + 1);
    q.lastOk = ok;
    q.lastAns = qq.answer;
    q.lastExp = qq.expl || '';
    sfx(ok);
    render();
    setTimeout(() => {
        if (!S.quiz || S.quiz !== q)
            return;
        q.i++;
        q.answered = null;
        q.t = 15;
        if (q.i >= q.items.length) {
            q.done = true;
            if (q.score / q.items.length >= 0.8)
                celebrate();
            render();
        }
        else {
            render();
            quizTick();
        }
    }, 900);
}
function renderQuiz() {
    const q = S.quiz;
    if (q.done) {
        const pct = Math.round(q.score / q.items.length * 100);
        return `<button class="crumb" onclick="S.quiz=null;render()">← Back</button>
      <div class="page-h"><div><h1>${q.cfg.title} · result</h1><p>${pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good progress, keep it up.' : 'Practice makes it stick.'}</p></div></div>
      <div class="stat-row"><div class="stat"><b>${pct}%</b><span>Accuracy</span></div><div class="stat"><b>${q.score}/${q.items.length}</b><span>Correct</span></div><div class="stat"><b>${q.best}</b><span>Best streak</span></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" onclick="${q.cfg.type === 'kana' ? 'openKanaQuiz()' : 'openKanjiQuiz()'}">Play again</button><button class="btn ghost" onclick="S.quiz=null;render()">Done</button></div>`;
    }
    const qq = q.items[q.i].q;
    return `<button class="crumb" onclick="clearInterval(quizIv);S.quiz=null;render()">← Exit quiz</button>
    <div class="page-h"><div><h1>${q.cfg.title} ${pill()}</h1><p>Question ${q.i + 1} of ${q.items.length} · streak ${q.streak}</p></div>
      <span class="stat" style="min-width:0;padding:8px 14px"><span class="timer" id="qtimer">${q.t}s</span></span></div>
    <div class="card quiz-q">
      <div style="font-size:13px;color:var(--muted);margin-bottom:8px">${qq.hint || 'Choose the correct reading'}</div>
      <div class="big">${qq.prompt}</div>
    </div>
    <div class="opts">${qq.opts.map((o, i) => {
        let cls = 'opt';
        if (q.answered !== null) {
            if (o === qq.answer)
                cls += ' right';
            else if (i === q.answered)
                cls += ' wrong';
        }
        return `<button class="${cls}" ${q.answered !== null ? 'disabled' : ''} onclick="quizAnswer(${i})">${o}</button>`;
    }).join('')}</div>
    ${q.answered !== null ? `<p style="text-align:center;margin-top:14px;font-weight:600;color:${q.lastOk ? 'var(--ok)' : 'var(--bad)'}">${q.lastOk ? 'Correct!' : 'Answer: ' + q.lastAns}${q.lastExp ? `<br><span style="font-size:13px;color:var(--muted);font-weight:400">${q.lastExp}</span>` : ''}</p>` : ''}`;
}
/* ══════════ SRS (SM-2) ══════════ */
PAGES.srs = () => {
    const due = dueCards();
    if (!due.length)
        return `<div class="page-h"><div><h1>Review (SRS)</h1><p>Nothing due today. Come back tomorrow.</p></div></div>
    <div class="empty">${icon('check', 'xl')}<br>All caught up for today.</div>`;
    const x = due[0];
    return `<div class="page-h"><div><h1>Review (SRS)</h1><p>${due.length} due · spaced repetition</p></div></div>
    <div class="fc ${S.srsFlip ? 'flip' : ''}" onclick="S.srsFlip=!S.srsFlip;render()"><div class="fc-in">
      <div class="fc-f"><div><div class="jp" style="font-size:54px">${x.jp}</div><div style="font-size:12px;color:var(--muted);margin-top:8px">Tap or press Space to flip</div></div></div>
      <div class="fc-b"><div><div style="font-size:22px;font-weight:700">${x.en}</div><div style="font-size:14px;opacity:.8">${x.r}</div></div></div></div></div>
    ${S.srsFlip ? `<div class="grid2" style="max-width:420px;margin:22px auto 0">
      <button class="btn bad" onclick="grade(0)">Again <small style="opacity:.8">1</small></button>
      <button class="btn" style="background:#B7791F" onclick="grade(3)">Hard <small style="opacity:.8">2</small></button>
      <button class="btn ok" onclick="grade(4)">Good <small style="opacity:.8">3</small></button>
      <button class="btn dark" onclick="grade(5)">Easy <small style="opacity:.8">4</small></button></div>`
        : `<p style="text-align:center;margin-top:18px;font-size:13px;color:var(--muted)">Flip the card to grade it</p>`}`;
};
function grade(q) {
    const c = dueCards()[0];
    if (!c)
        return;
    srsGrade(c, q);
    S.weekly.srs = (S.weekly.srs || 0) + 1;
    if (q < 3) {
        S.mistakes.unshift({ jp: c.jp, r: c.r, en: c.en, src: 'SRS' });
        S.mistakes = S.mistakes.slice(0, 200);
    }
    S.srsFlip = false;
    S.done = Math.min(S.goal, S.done + 1);
    toast(q < 3 ? 'Added to mistakes · back tomorrow' : 'Saved · next review scheduled');
    render();
}
function srsAns() { grade(4); }
/* ══════════ MISTAKE NOTEBOOK ══════════ */
PAGES.mistakes = () => `
  <div class="page-h"><div><h1>Mistake notebook</h1><p>${S.mistakes.length} items to revisit</p></div>
    ${S.mistakes.length ? `<button class="btn ghost small" onclick="S.mistakes=[];toast('Cleared');render()">${icon('trash')} Clear all</button>` : ''}</div>
  ${S.mistakes.length ? `<div class="list">${S.mistakes.map((m, i) => `
    <div class="row"><div class="jp">${m.jp}</div>
      <div class="main"><b>${m.en}</b><span>${m.src || 'Quiz'}</span></div>
      <button class="spk" onclick="speak('${m.r || m.jp}')" aria-label="Hear">${icon('speaker')}</button>
      <button class="spk" onclick="S.mistakes.splice(${i},1);render()" aria-label="Remove">${icon('check')}</button></div>`).join('')}</div>`
    : '<div class="empty">No mistakes yet. Keep going!</div>'}`;
/* ══════════ LISTENING PLAYER (speed + A-B repeat) ══════════ */
let plIv;
function plTick() {
    clearInterval(plIv);
    plIv = setInterval(() => {
        const p = S.player;
        if (!p.playing) {
            clearInterval(plIv);
            return;
        }
        p.pos += 0.25 * p.speed;
        if (p.a !== null && p.b !== null && p.loop && p.pos >= p.b)
            p.pos = p.a;
        if (p.pos >= 100) {
            p.pos = 100;
            p.playing = false;
            clearInterval(plIv);
            render();
            return;
        }
        const el = $('plbar');
        if (el)
            el.style.width = p.pos + '%';
    }, 250);
}
function plToggle() {
    const p = S.player;
    p.playing = !p.playing;
    if (p.playing) {
        if (p.pos >= 100)
            p.pos = 0;
        plTick();
    }
    else
        clearInterval(plIv);
    render();
}
function plSeek(e) {
    const r = e.currentTarget.getBoundingClientRect();
    S.player.pos = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
    render();
}
PAGES.listening = () => {
    const p = S.player;
    return `
  <div class="page-h"><div><h1>Listening ${pill()}</h1><p>Audio drills with speed control and A-B repeat</p></div></div>
  <div class="card" style="margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:180px"><b>Pronunciation check</b>
      <div class="sub-text">Say: <span class="jp">${(VOCAB[S.level] || VOCAB.N4)[0].jp}</span> (${(VOCAB[S.level] || VOCAB.N4)[0].r})</div>
      <div id="pcRes" style="font-size:13px"></div></div>
    <button class="btn" onclick="pronounce()">${icon('mic')} Speak</button></div>
  <div class="card" style="margin-bottom:16px">
    <b>Ordering food · Track 01</b>
    <div onclick="plSeek(event)" style="position:relative;height:10px;background:var(--soft);border-radius:8px;margin:20px 0 8px;cursor:pointer">
      ${p.a !== null && p.b !== null ? `<i style="position:absolute;left:${p.a}%;width:${p.b - p.a}%;top:0;bottom:0;background:var(--accent);opacity:.25;border-radius:8px"></i>` : ''}
      ${p.a !== null ? `<i style="position:absolute;left:${p.a}%;top:-5px;width:2px;height:20px;background:var(--ok)"></i>` : ''}
      ${p.b !== null ? `<i style="position:absolute;left:${p.b}%;top:-5px;width:2px;height:20px;background:var(--bad)"></i>` : ''}
      <i id="plbar" style="position:absolute;left:0;top:0;bottom:0;width:${p.pos}%;background:var(--accent);border-radius:8px"></i>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>${Math.round(p.pos * 0.75)}s</span><span>1:15</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;align-items:center">
      <button class="btn" onclick="plToggle()">${icon(p.playing ? 'pause' : 'play')} ${p.playing ? 'Pause' : 'Play'}</button>
      ${[0.75, 1, 1.25].map(sp => `<button class="btn ${p.speed === sp ? '' : 'ghost'} small" onclick="S.player.speed=${sp};render()">${sp}x</button>`).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn ghost small" onclick="S.player.a=Math.round(S.player.pos);render()">Set A</button>
      <button class="btn ghost small" onclick="S.player.b=Math.round(S.player.pos);render()">Set B</button>
      <button class="btn ghost small" onclick="S.player.loop=!S.player.loop;render()">${p.loop ? 'Loop: on' : 'Loop: off'}</button>
      <button class="btn ghost small" onclick="S.player.a=null;S.player.b=null;S.player.loop=false;render()">Clear A-B</button>
    </div>
  </div>
  <div class="list">
    <div class="row"><div class="chip" style="background:#7A4B9C">01</div><div class="main"><b>Ordering food</b><span>Dialogue · 1:20</span></div><button class="btn small" onclick="S.player.pos=0;S.player.playing=true;plTick();render()">${icon('play')} Load</button></div>
    <div class="row"><div class="chip" style="background:#7A4B9C">02</div><div class="main"><b>Station announcement</b><span>Announcement · 0:45</span></div><button class="btn small" onclick="toast('Track 02 loads with the project audio')">${icon('play')} Load</button></div>
  </div>`;
};
/* ══════════ KANA: dakuten, handakuten, yoon ══════════ */
const parseKana = str => str.split('|').map(x => x.split(' '));
const kanaGrid = arr => `<div class="kana-grid">${arr.map(([c, r]) => `<div class="kana" onclick="speak('${c}')">${c}<small>${r}</small></div>`).join('')}</div>`;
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
    <span class="tag">${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}%</span></div>`;
/* ══════════ SOUND + CELEBRATION ══════════ */
let AC;
function tone(f, dur, type = 'sine', vol = .08, delay = 0) {
    if (!S.sound)
        return;
    try {
        AC = AC || new (window.AudioContext || window.webkitAudioContext)();
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(vol, AC.currentTime + delay);
        g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + delay + dur);
        o.connect(g);
        g.connect(AC.destination);
        o.start(AC.currentTime + delay);
        o.stop(AC.currentTime + delay + dur);
    }
    catch (e) { }
}
function sfx(ok) { if (ok) {
    tone(660, .09);
    tone(880, .12, 'sine', .08, .08);
}
else {
    tone(180, .2, 'triangle', .07);
} }
function celebrate() {
    if (S.sound)
        [523, 659, 784, 1047].forEach((f, i) => tone(f, .4, 'sine', .07, i * .08));
    if (S.reduceMotion)
        return;
    const cols = ['#D8452B', '#F4C27A', '#2E3A66', '#4F9D69', '#7A4B9C'];
    for (let i = 0; i < 70; i++) {
        const d = document.createElement('i');
        d.className = 'confetti';
        d.style.left = (Math.random() * 100) + 'vw';
        d.style.background = cols[i % cols.length];
        d.style.animationDelay = (Math.random() * .4) + 's';
        document.body.appendChild(d);
        setTimeout(() => d.remove(), 2600);
    }
}
/* ══════════ MOCK TEST: categories, breakdown, premium gate ══════════ */
MOCK_Q.forEach((q, i) => { q.cat = ['Reading', 'Vocabulary', 'Grammar', 'Kanji', 'Vocabulary'][i]; });
const CAT_PAGE = { Reading: 'reading', Vocabulary: 'vocab', Grammar: 'grammar', Kanji: 'kanji' };
function startMock() {
    if (S.plan === 'free') {
        go('premium');
        toast('Mock tests are Premium');
        return;
    }
    S.mock = { i: 0, score: 0, t: 60, done: false, answers: [] };
    render();
    mockTick();
}
function mockAns(i) {
    if (!S.mock || S.mock.done)
        return;
    const q = MOCK_Q[S.mock.i], ok = i === q.a;
    if (ok)
        S.mock.score++;
    S.mock.answers.push({ cat: q.cat, ok });
    S.mock.i++;
    S.mock.t = 60;
    if (S.mock.i >= MOCK_Q.length) {
        S.mock.done = true;
        clearInterval(mockIv);
        S.done = Math.min(S.goal, S.done + 5);
        if (S.mock.score / MOCK_Q.length >= .6)
            celebrate();
    }
    sfx(ok);
    render();
    if (!S.mock.done)
        mockTick();
}
PAGES.mock = () => {
    if (S.plan === 'free')
        return `<div class="page-h"><div><h1>Mock JLPT test</h1><p>Premium feature</p></div><span class="lock-tag">${icon('lock')} Premium</span></div>
    <div class="card" style="text-align:center;padding:30px"><div>${icon('lock', 'xl')}</div>
    <h2 style="margin:10px 0 6px">Unlock mock tests</h2>
    <p class="sub-text" style="font-size:14px">Timed tests with a breakdown of your weak areas.</p>
    <button class="btn" onclick="go('premium')">See Premium</button></div>`;
    if (S.mock === null)
        return `<div class="page-h"><div><h1>Mock JLPT test</h1><p>${S.level} · ${MOCK_Q.length} questions · timed</p></div><span class="lock-tag" style="background:var(--ok);color:#fff">${icon('check')} Premium</span></div>
    <div class="card" style="text-align:center;padding:30px"><div>${icon('timer', 'xl')}</div>
    <h2 style="margin:10px 0 6px">Ready for a test?</h2>
    <p class="sub-text" style="font-size:14px">60 seconds per question. Results show your weak areas.</p>
    <button class="btn" onclick="startMock()">Start test</button></div>`;
    if (S.mock.done) {
        const pct = Math.round(S.mock.score / MOCK_Q.length * 100);
        const cats = ['Vocabulary', 'Grammar', 'Kanji', 'Reading'].map(c => {
            const a = S.mock.answers.filter(x => x.cat === c), ok = a.filter(x => x.ok).length;
            return { c, ok, n: a.length, p: a.length ? Math.round(ok / a.length * 100) : null };
        }).filter(x => x.n);
        const weak = [...cats].sort((a, b) => a.p - b.p)[0];
        return `<div class="page-h"><div><h1>Result · ${pct}%</h1><p>${pct >= 60 ? 'Passed. Nice work!' : 'Keep going, you will get there.'}</p></div></div>
      <div class="card" style="margin-bottom:14px">${cats.map(x => `
        <div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:14px"><b>${x.c}</b><span>${x.ok}/${x.n} · ${x.p}%</span></div>
        <div class="bar" style="margin:6px 0 0"><i style="width:${x.p}%"></i></div></div>`).join('')}</div>
      ${weak ? `<div class="card" style="margin-bottom:14px"><b>Practise next</b><p class="sub-text" style="font-size:14px">Your weakest area is <b>${weak.c}</b>.</p><button class="btn small" onclick="go('${CAT_PAGE[weak.c]}')">Open ${weak.c}</button></div>` : ''}
      <button class="btn" onclick="S.mock=null;render()">Try again</button>`;
    }
    const q = MOCK_Q[S.mock.i];
    return `<div class="page-h"><div><h1>Mock test</h1><p>Question ${S.mock.i + 1} of ${MOCK_Q.length} · ${q.cat}</p></div>
    <span class="stat" style="min-width:0;padding:8px 14px"><span class="timer" id="mtimer">${S.mock.t}s</span></span></div>
    <div class="card quiz-q"><div style="font-size:18px;font-weight:600">${q.q}</div></div>
    <div class="opts">${q.opts.map((o, i) => `<button class="opt" onclick="mockAns(${i})">${o}</button>`).join('')}</div>`;
};
/* ══════════ PROGRESS, WEEKLY REPORT, SHARE CARD, STREAK FREEZE ══════════ */
function useFreeze() { if (S.freezes < 1)
    return; S.freezes--; toast('Streak saved for today'); render(); }
function shareCard() {
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1080;
    const x = c.getContext('2d');
    x.fillStyle = '#F6F1E7';
    x.fillRect(0, 0, 1080, 1080);
    x.fillStyle = '#D8452B';
    x.fillRect(80, 80, 120, 120);
    x.fillStyle = '#fff';
    x.font = '700 80px serif';
    x.textAlign = 'center';
    x.fillText('禅', 140, 172);
    x.textAlign = 'left';
    x.fillStyle = '#1B2238';
    x.font = '700 64px sans-serif';
    x.fillText('NihongoZen', 240, 170);
    x.font = '700 170px serif';
    x.fillText(S.level, 80, 430);
    x.font = '500 56px sans-serif';
    x.fillText(LEVELS[S.level].pct + '% complete', 80, 530);
    x.fillText('Streak: ' + streakDays() + ' days', 80, 610);
    x.fillText(S.kanaStats.correct + ' kana · ' + S.kanjiStats.correct + ' kanji correct', 80, 690);
    x.fillStyle = '#2E3A66';
    x.fillRect(80, 800, 920, 28);
    x.fillStyle = '#F4C27A';
    x.fillRect(80, 800, 920 * LEVELS[S.level].pct / 100, 28);
    x.fillStyle = '#6B7088';
    x.font = '400 40px sans-serif';
    x.fillText('Learn Japanese, calmly', 80, 940);
    const a = document.createElement('a');
    a.download = 'nihongozen-progress.png';
    a.href = c.toDataURL('image/png');
    a.click();
    toast('Progress card saved');
}
PAGES.progress = () => `
  <div class="page-h"><div><h1>Progress</h1><p>Your study stats</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost small" onclick="shareCard()">${icon('download')} Share card</button><button class="btn ghost small" onclick="exportData()">${icon('download')} Export</button></div></div>
  <div class="stat-row">
    <div class="stat"><b>${icon('flame')}12</b><span>Day streak</span></div>
    <div class="stat"><b>${xpTotal().toLocaleString()}</b><span>XP · Level ${xpLevel()}</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>${fmtHM(S.listenSec)}</b><span>Listening time</span></div></div>
  <div class="grid2">
    <div class="card"><b>Daily goal</b><div class="sub-text">${S.done} of ${S.goal} minutes today</div><div class="bar" style="margin:0"><i style="width:${pctDone()}%"></i></div></div>
    <div class="card"><b>Quiz accuracy</b><div class="sub-text">Kana ${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}% · Kanji ${S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0}%</div></div>
    <div class="card"><b>Streak freeze</b>
      <div class="sub-text">${S.plan !== 'free' ? S.freezes + ' available. Saves your streak on a missed day.' : 'Save your streak on a missed day.'}</div>
      ${S.plan !== 'free' ? `<button class="btn small" onclick="useFreeze()" ${S.freezes < 1 ? 'disabled' : ''}>Use freeze</button>` : `<span class="lock-tag">${icon('lock')} Premium</span>`}</div>
    <div class="card click" onclick="go('report')"><b>Weekly report</b><div class="sub-text">Your activity and a suggestion for next step</div><span class="tag">Open →</span></div>
  </div>`;
function suggestion() {
    if (S.mistakes.length > 5)
        return 'Clear some items in your mistake notebook. Repeated mistakes improve fastest when reviewed.';
    if ((S.weekly.srs || 0) < 5)
        return 'Do a short review every day. Five cards is enough to keep the streak alive.';
    return 'Great consistency. Try a mock test to check where you stand.';
}
PAGES.report = () => `
  <button class="crumb" onclick="go('progress')">← Progress</button>
  <div class="page-h"><div><h1>Weekly report</h1><p>Your activity in this preview</p></div></div>
  <div class="grid">
    <div class="card"><b>Kana answers</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.weekly.kana || 0}</div></div>
    <div class="card"><b>Kanji answers</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.weekly.kanji || 0}</div></div>
    <div class="card"><b>Reviews done</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.weekly.srs || 0}</div></div>
    <div class="card"><b>Mistakes to revisit</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.mistakes.length}</div></div>
  </div>
  <div class="card" style="margin-top:16px"><b>Suggestion</b><p class="sub-text" style="font-size:14px;margin-top:6px">${suggestion()}</p></div>`;
/* ══════════ PREMIUM PAGE (with preview plan switch) ══════════ */
PAGES.premium = () => `
  <div class="page-h"><div><h1>NihongoZen Premium</h1><p>Learn faster with the tools serious learners use.</p></div></div>
  <div class="card" style="margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
    <div style="flex:1"><b>Current plan: ${S.plan !== 'free' ? 'Premium' : 'Free'}</b><div class="sub-text">Preview only. Real payment comes with the app backend.</div></div>
    <button class="btn ghost small" onclick="S.plan=S.plan!=='free'?'free':'premium';toast('Plan: '+S.plan);render()">Switch to ${S.plan !== 'free' ? 'Free' : 'Premium'}</button>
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
function pronounce() {
    const first = (VOCAB[S.level] || VOCAB.N4)[0];
    const out = $('pcRes');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
        if (out)
            out.textContent = 'Speech recognition is not supported here. Try Chrome on Android.';
        return;
    }
    const r = new SR();
    r.lang = 'ja-JP';
    r.onresult = e => {
        const said = e.results[0][0].transcript.trim(), ok = said.includes(first.jp);
        if (out)
            out.innerHTML = (ok ? '<span style="color:var(--ok)">Good! ' : '<span style="color:var(--bad)">Try again. ') + 'You said: ' + said + '</span>';
        sfx(ok);
    };
    r.onerror = () => { if (out)
        out.textContent = 'Could not hear you. Check microphone permission.'; };
    if (out)
        out.textContent = 'Listening…';
    r.start();
}
/* ══════════ DICTIONARY (sample entries; real data goes here) ══════════ */
/* → data moved to js/data/nz-dictionary.js */
function dictRows(q) {
    q = (q || '').trim().toLowerCase();
    const hits = q ? DICT.filter(d => d.jp.includes(q) || d.r.includes(q) || d.en.toLowerCase().includes(q)) : DICT;
    if (!hits.length)
        return '<div class="empty">No match in the dictionary.</div>';
    const cap = S.plan === 'free' ? 20 : 60;
    const shown = hits.slice(0, cap);
    return (hits.length > cap ? `<div class="sub-text">Showing ${cap} of ${hits.length}. ${S.plan === 'free' ? 'Premium unlocks the full dictionary.' : 'Type more to narrow down.'}</div>` : '') + shown.map(d => `<div class="row click" onclick="speak('${d.r}')">
      <div class="jp">${d.jp}<small>${d.r}</small></div>
      <div class="main"><b>${d.en}</b></div>
      <span class="tag">${d.lv}</span></div>`).join('');
}
function dictSearch(v) { const el = $('dictRes'); if (el)
    el.innerHTML = dictRows(v); }
PAGES.dictionary = () => `
  <div class="page-h"><div><h1>Dictionary</h1><p>Search any word, kanji or reading</p></div></div>
  <input class="search" placeholder="Try 食べる, たべる, or eat" oninput="dictSearch(this.value)" style="margin-bottom:16px">
  <div id="dictRes" class="list">${dictRows('')}</div>
  <p class="sub-text" style="margin-top:14px">Sample entries for the preview. Your full dictionary data will go here.</p>`;
/* ══════════ CONVERSATION (sample sensei replies) ══════════ */
S.chat = S.chat || [{ me: false, jp: 'こんにちは！', en: 'Hello! What did you eat today?' }];
/* → data moved to js/data/nz-conversation.js */
function chatHTML() {
    return S.chat.map(m => m.me
        ? `<div class="bubble me"><small>${m.jp}</small>${m.en}</div>`
        : `<div class="bubble ai"><small>${m.jp}</small>${m.en}</div>`).join('');
}
function sendChat() {
    const i = $('chatIn');
    const v = ((i && i.value) || '').trim();
    if (!v)
        return;
    S.chat.push({ me: true, jp: v, en: v });
    S.chat.push(Object.assign({}, SENSEI[S.chat.length % SENSEI.length]));
    if (i)
        i.value = '';
    const box = $('chatBox');
    if (box)
        box.innerHTML = chatHTML();
    S.weekly.chat = (S.weekly.chat || 0) + 1;
}
PAGES.conversation = () => `
  <div class="page-h"><div><h1>Conversation ${pill()}</h1><p>Practise with the AI sensei at ${S.level}</p></div></div>
  <div id="chatBox">${chatHTML()}</div>
  <div style="display:flex;gap:10px;margin-top:16px">
    <input id="chatIn" class="search" placeholder="Type in Japanese or English…" onkeydown="if(event.key==='Enter')sendChat()">
    <button class="btn" onclick="sendChat()">Send</button></div>
  <p class="sub-text" style="margin-top:12px">Sample replies for the preview. Real sensei replies come from the app backend.</p>`;
/* ══════════ READING (sample passages) ══════════ */
/* → data moved to js/data/nz-reading.js */
S.passage = (S.passage === undefined) ? null : S.passage;
S.showEn = !!S.showEn;
PAGES.reading = () => {
    if (S.passage === null)
        return `
    <div class="page-h"><div><h1>Reading ${pill()}</h1><p>Short passages at ${S.level}</p></div></div>
    <div class="list">${PASSAGES.map((p, i) => `
      <div class="row click" onclick="S.passage=${i};S.showEn=false;render()">
        <div class="chip" style="background:var(--soft);color:var(--accent)">${i + 1}</div>
        <div class="main"><b>${p.t}</b><span>${p.time} · ${S.level}</span></div>
        <span class="tag">Open</span></div>`).join('')}</div>`;
    const p = PASSAGES[S.passage];
    return `<button class="crumb" onclick="S.passage=null;render()">← Passages</button>
    <div class="page-h"><div><h1>${p.t}</h1><p>${p.time} · ${S.level}</p></div>
      <button class="btn ghost small" onclick="S.showEn=!S.showEn;render()">${S.showEn ? 'Hide' : 'Show'} translation</button></div>
    <div class="card" style="font-size:19px;line-height:2">${p.jp}</div>
    ${S.showEn ? `<div class="card" style="margin-top:12px;font-size:15px;color:var(--muted)">${p.en}</div>` : ''}
    <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
      <button class="btn small" onclick="speak('${p.jp}')">${icon('speaker')} Listen</button>
      <button class="btn ghost small" onclick="S.passage=${S.passage > 0 ? S.passage - 1 : PASSAGES.length - 1};S.showEn=false;render()">← Prev</button>
      <button class="btn ghost small" onclick="S.passage=${S.passage < PASSAGES.length - 1 ? S.passage + 1 : 0};S.showEn=false;render()">Next →</button></div>`;
};
/* ══════════ LISTENING (two tracks, same player) ══════════ */
/* → data moved to js/data/nz-listening.js */
function loadTrack(i) {
    S.track = i;
    S.trackDone = true;
    S.player.pos = 0;
    S.player.playing = false;
    S.player.a = null;
    S.player.b = null;
    S.player.loop = false;
    clearInterval(plIv);
    toast('Loaded: ' + TRACKS[i].t);
    render();
}
PAGES.listening = () => {
    const p = S.player, tr = TRACKS[S.track || 0], first = (VOCAB[S.level] || VOCAB.N4)[0];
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
      ${p.a !== null && p.b !== null ? `<i style="position:absolute;left:${p.a}%;width:${p.b - p.a}%;top:0;bottom:0;background:var(--accent);opacity:.25;border-radius:8px"></i>` : ''}
      ${p.a !== null ? `<i style="position:absolute;left:${p.a}%;top:-5px;width:2px;height:20px;background:var(--ok)"></i>` : ''}
      ${p.b !== null ? `<i style="position:absolute;left:${p.b}%;top:-5px;width:2px;height:20px;background:var(--bad)"></i>` : ''}
      <i id="plbar" style="position:absolute;left:0;top:0;bottom:0;width:${p.pos}%;background:var(--accent);border-radius:8px"></i></div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>${Math.round(p.pos * 0.75)}s</span><span>${tr.d}</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;align-items:center">
      <button class="btn" onclick="plToggle()">${icon(p.playing ? 'pause' : 'play')} ${p.playing ? 'Pause' : 'Play'}</button>
      ${[0.75, 1, 1.25].map(sp => `<button class="btn ${p.speed === sp ? '' : 'ghost'} small" onclick="S.player.speed=${sp};render()">${sp}x</button>`).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn ghost small" onclick="S.player.a=Math.round(S.player.pos);render()">Set A</button>
      <button class="btn ghost small" onclick="S.player.b=Math.round(S.player.pos);render()">Set B</button>
      <button class="btn ghost small" onclick="S.player.loop=!S.player.loop;render()">${p.loop ? 'Loop: on' : 'Loop: off'}</button>
      <button class="btn ghost small" onclick="S.player.a=null;S.player.b=null;S.player.loop=false;render()">Clear A-B</button>
    </div>
  </div>
  <div class="list">${TRACKS.map((x, i) => `
    <div class="row"><div class="chip" style="background:var(--soft);color:var(--accent)">${String(i + 1).padStart(2, '0')}</div>
      <div class="main"><b>${x.t}</b><span>${x.k} · ${x.d}</span></div>
      <button class="btn ${(S.track || 0) === i ? '' : 'ghost'} small" onclick="loadTrack(${i})">${(S.track || 0) === i ? 'Loaded' : 'Load'}</button></div>`).join('')}
  </div>`;
};
/* ══════════ FLASHCARDS linked to SRS ══════════ */
function flashGrade(q) {
    const w = VOCAB[S.level] || [];
    if (!w.length)
        return;
    const x = w[S.fcIdx % w.length];
    srsGrade(x, q);
    if (q < 3) {
        S.mistakes.unshift({ jp: x.jp, r: x.r, en: x.en, src: 'Flashcards' });
        S.mistakes = S.mistakes.slice(0, 200);
    }
    S.fcIdx++;
    S.fcFlip = false;
    S.done = Math.min(S.goal, S.done + 1);
    toast(q < 3 ? 'Added to mistakes · back soon' : 'Known · scheduled later');
    render();
}
PAGES.flash = () => {
    const w = VOCAB[S.level] || [];
    if (!w.length)
        return '<div class="empty">No cards for this level.</div>';
    const x = w[S.fcIdx % w.length];
    return `<button class="crumb" onclick="S.section='vocab';render()">← Back to chapter</button>
    <div class="page-h"><div><h1>Flashcards ${pill()}</h1><p>Card ${(S.fcIdx % w.length) + 1} of ${w.length} · saved to review</p></div></div>
    <div class="fc ${S.fcFlip ? 'flip' : ''}" onclick="S.fcFlip=!S.fcFlip;render()"><div class="fc-in">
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
function tile(sec, ic_, title, desc) {
    return `<div class="card click" onclick="go('${sec}')">
    <div class="chip" style="background:var(--soft);color:var(--accent);margin-bottom:12px">${ic_}</div>
    <b style="font-size:15px">${title}</b>
    <div class="sub-text" style="margin:3px 0 0">${desc}</div></div>`;
}
PAGES.home = () => {
    const checks = [
        { l: 'Review 5 cards', d: (S.weekly.srs || 0) >= 5 },
        { l: 'Answer 8 quiz questions', d: (S.kanaStats.played + S.kanjiStats.played) >= 8 },
        { l: 'Listen to one track', d: !!S.trackDone }
    ];
    const due = dueCards().length;
    return `
  <div class="page-h"><div><h1>Konnichiwa, Mk 👋</h1><p>Here is today's plan</p></div><span class="tag">🔥 ${streakDays()} day streak</span></div>
  <div class="lvls" style="margin-bottom:18px">${Object.keys(LEVELS).map(lv => `<div class="lvl ${lv === S.level ? 'on' : ''}" onclick="setLevel('${lv}')"><b>${lv}</b><small>${LEVELS[lv].name}</small></div>`).join('')}</div>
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
    <div class="list" style="margin-top:10px">${checks.map(c => `
      <div style="display:flex;gap:10px;align-items:center;font-size:14px">
        <span style="width:24px;height:24px;border-radius:8px;display:grid;place-items:center;font-size:12px;background:${c.d ? 'var(--ok)' : 'var(--soft)'};color:${c.d ? '#fff' : 'var(--muted)'}">${c.d ? '✓' : ''}</span>${c.l}</div>`).join('')}
    </div></div>
  <div class="grid">
    ${tile('srs', '復', 'Review', 'Spaced repetition')}
    ${tile('vocab', '語', 'Vocabulary', 'Chapters, audio, flashcards')}
    ${tile('verbs', '動', 'Verb flashcards', 'Forms: masu, te, nai, ta')}
    ${tile('kana', 'あ', 'Kana', 'Charts and quiz')}
    ${tile('kanji', '漢', 'Kanji', 'Reading, writing and quiz')}
    ${tile('listening', '聴', 'Listening', 'Audio and pronunciation')}
    ${tile('handsfree', '耳', 'Hands-free', 'Learn without the screen')}
  </div>
  <p class="sub-text" style="margin-top:16px">More sections are in the menu (☰).</p>`;
};
/* ══════════ HANDS-FREE VOICE COMMANDS (browser speech recognition) ══════════ */
let recog = null;
S.lastHeard = S.lastHeard || '';
function voiceSupported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function toggleVoice() {
    if (!voiceSupported()) {
        toast('Voice needs Chrome or Edge on Android/desktop');
        return;
    }
    if (S.hf) {
        S.hf = false;
        if (recog)
            recog.stop();
        toast('Stopped');
        render();
        return;
    }
    S.hf = true;
    startRecog();
    toast('Listening… say Next, Repeat, Meaning or Stop');
    render();
}
function startRecog() {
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
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
            S.hf = false;
            toast('Microphone permission denied');
            render();
        }
    };
    recog.onend = () => {
        // keep listening while hands-free is on
        if (S.hf) {
            try {
                startRecog();
            }
            catch (err) {
                S.hf = false;
                render();
            }
        }
    };
    try {
        recog.start();
    }
    catch (err) { }
}
function handleVoice(said) {
    if (/\bnext\b|agla|aage/.test(said))
        hfCmd('Next');
    else if (/repeat|again|phir|dobara/.test(said))
        hfCmd('Repeat');
    else if (/meaning|matlab/.test(said))
        hfCmd('Meaning');
    else if (/\bstop\b|ruko|band/.test(said))
        hfCmd('Stop');
    else {
        S.lastHeard = said;
        render();
        toast('Heard: ' + said + ' (not a command)');
    }
}
/* Hands-free page: same layout, mic now starts real listening */
PAGES.handsfree = () => {
    const list = VOCAB[S.level] || VOCAB.N4;
    const w = list[S.hfIdx % list.length];
    return `<div class="page-h"><div><h1>Hands-free mode</h1><p>Learn while walking, cooking or commuting. Use voice or the big buttons.</p></div></div>
  <div class="hf">
    <button class="mic ${S.hf ? 'listening' : ''}" onclick="toggleVoice()" aria-label="Voice">${icon('mic', 'lg')}</button>
    <div style="font-weight:600;font-size:15px">${S.hf ? 'Listening… say a command' : 'Tap the mic to start'}</div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:6px">${S.lastHeard ? 'Last heard: “' + S.lastHeard + '”' : 'Voice ' + (S.voice ? 'on' : 'off') + ' · Speed ' + S.speed}</div>
    ${voiceSupported() ? '' : '<div class="sub-text">Voice is not supported in this browser. Buttons below still work.</div>'}
    <div class="cmds">
      <div class="cmd" onclick="hfCmd('Next')"><b>“Next”</b>Next word</div>
      <div class="cmd" onclick="hfCmd('Repeat')"><b>“Repeat”</b>Play again</div>
      <div class="cmd" onclick="hfCmd('Meaning')"><b>“Meaning”</b>Read English</div>
      <div class="cmd" onclick="hfCmd('Stop')"><b>“Stop”</b>Pause</div>
    </div>
    <div class="card" style="max-width:420px;margin:14px auto 0;padding:26px">
      <div class="tag">${S.level} · word ${(S.hfIdx % list.length) + 1}</div>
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
/* → data moved to js/data/nz-verbs.js */
S.vFilter = S.vFilter || 'all';
S.vIdx = S.vIdx || 0;
S.vFlip = !!S.vFlip;
S.vStats = S.vStats || { known: 0, unknown: 0 };
function verbList() { const lv = VERBS.filter(v => v.lv === S.level); return S.vFilter === 'all' ? lv : lv.filter(v => v.g === S.vFilter); }
function vGrade(known) {
    const list = verbList();
    if (!list.length)
        return;
    if (known)
        S.vStats.known++;
    else {
        S.vStats.unknown++;
        S.mistakes.unshift({ jp: list[S.vIdx % list.length].d, r: list[S.vIdx % list.length].r, en: list[S.vIdx % list.length].en, src: 'Verbs' });
        S.mistakes = S.mistakes.slice(0, 200);
    }
    S.vIdx++;
    S.vFlip = false;
    S.done = Math.min(S.goal, S.done + 1);
    toast(known ? 'Known' : 'Added to mistakes');
    render();
}
PAGES.verbs = () => {
    const list = verbList();
    if (!list.length)
        return `<div class="empty">No ${S.level} verbs ${S.vFilter === 'all' ? '' : 'in this group '}yet.</div>`;
    const v = list[S.vIdx % list.length];
    const chips = [['all', 'All'], ['ru', 'Ru-verbs'], ['u', 'U-verbs'], ['irregular', 'Irregular']]
        .map(([k, l]) => `<button class="btn ${S.vFilter === k ? '' : 'ghost'} small" onclick="S.vFilter='${k}';S.vIdx=0;S.vFlip=false;render()">${l}</button>`).join('');
    return `
    <div class="page-h"><div><h1>Verb flashcards ${pill()}</h1><p>${list.length} verbs · known ${S.vStats.known} · unknown ${S.vStats.unknown}</p></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px">${chips}</div>
    <div class="fc ${S.vFlip ? 'flip' : ''}" onclick="S.vFlip=!S.vFlip;render()"><div class="fc-in">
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
    <span class="tag">${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}%</span></div>`;
/* ══════════ VERB CHART (groups, forms, how each form is made) ══════════ */
S.vcGroup = S.vcGroup || 'g1';
PAGES.verbchart = () => {
    const g = VC_EXAMPLES[S.vcGroup];
    const chips = Object.keys(VC_EXAMPLES).map(k => {
        const on = S.vcGroup === k;
        return `<button class="btn small ${on ? '' : 'ghost'}" style="${on ? 'background:' + VC_EXAMPLES[k].chip : ''}" onclick="S.vcGroup='${k}';render()">${VC_EXAMPLES[k].label}</button>`;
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
        ${sec.rows.map(([k, label, note]) => `
          <tr style="border-top:1px solid var(--line)">
            <td style="padding:11px 14px"><b>${label}</b><div class="sub-text" style="margin:2px 0 0;font-size:12px">${note}</div></td>
            <td style="padding:11px 14px;font-family:'Noto Serif JP',serif;font-size:16px;color:var(--accent);cursor:pointer" onclick="speak('${g.forms[k]}')">${g.forms[k]}</td>
          </tr>`).join('')}
      </table>
    </div>`).join('')}

  <p class="sub-text" style="margin-top:6px">Tap any form to hear it. Forms are for the example verb shown above. Learn the pattern, then try it with other verbs in Verb flashcards.</p>`;
};
/* ══════════ VERB CONJUGATION CHART (tab inside Verb flashcards) ══════════ */
const VERB_FLASH_PAGE = PAGES.verbs; // keep the flashcard page from block 4
S.vTab = S.vTab || 'cards';
S.cTab = S.cTab || 'core';
function renderChart() {
    const tabs = [['core', 'Core'], ['mid', 'Intermediate'], ['adv', 'Advanced']]
        .map(([k, l]) => `<button class="btn ${S.cTab === k ? '' : 'ghost'} small" onclick="S.cTab='${k}';render()">${l}</button>`).join('');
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
          <tbody>${data.rows.map(([form, hint, g1, g2, g3]) => `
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
      <button class="btn ${S.vTab === 'cards' ? '' : 'ghost'} small" onclick="S.vTab='cards';render()">${icon('refresh')} Flashcards</button>
      <button class="btn ${S.vTab === 'chart' ? '' : 'ghost'} small" onclick="S.vTab='chart';render()">${icon('book')} Conjugation chart</button>
    </div>`;
    if (S.vTab === 'chart')
        return tabBar + renderChart();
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
/* → data moved to js/data/nz-books.js */
// Real sample content (demo) for the first lesson of Minna no Nihongo I only.
function demoUnit(book, n) {
    const real = DEMO_GRAMMAR[book.id] && DEMO_GRAMMAR[book.id][n];
    const label = book.unitName + ' ' + n;
    return {
        no: n,
        title: label + ' (demo)',
        grammar: real || {
            patterns: [{ form: 'Demo pattern', meaning: 'Pattern meaning goes here', note: 'Replace with book content' }],
            examples: [{ jp: 'デモの例文です。', en: 'Demo example. Replace with book content.' }],
            explanation: 'Demo explanation for ' + label + '. Replace with the book explanation.'
        },
        vocab: [
            { jp: 'デモ1', romaji: 'demo 1', en: 'demo word 1' },
            { jp: 'デモ2', romaji: 'demo 2', en: 'demo word 2' },
            { jp: 'デモ3', romaji: 'demo 3', en: 'demo word 3' }
        ],
        reading: { title: label + ' reading', jp: 'これはデモの文章です。', en: 'This is a demo passage. Replace with the book reading.' },
        listening: [{ title: label + ' · track 1', audio: 'assets/audio/' + book.id + '-' + String(n).padStart(2, '0') + '-01.mp3' }]
    };
}
const bookOf = (id) => (BOOKS[S.level] || []).find(b => b.id === id);
S.study = S.study || {
    gram: { book: null, unit: null, step: 0 },
    vocab: { book: null, unit: null },
    read: { book: null, unit: null, showEn: false },
    listen: { book: null, unit: null }
};
const unitWord = (b) => b.unitName === 'Week' ? 'weeks' : b.unitName === 'Day' ? 'days' : 'lessons';
function bookPicker(sec, title) {
    const books = BOOKS[S.level] || [];
    return `<div class="page-h"><div><h1>${title} ${pill()}</h1><p>Choose a book for ${S.level}</p></div></div>
    <div class="grid">${books.map(b => `
      <div class="card click" onclick="pickBook('${sec}','${b.id}')">
        <div class="chip" style="background:var(--soft);color:var(--accent);margin-bottom:10px">${b.unitName === 'Week' ? 'W' : b.unitName === 'Day' ? 'D' : 'L'}</div>
        <b>${b.name}</b>
        <div class="sub-text">${b.units} ${unitWord(b)}</div>
      </div>`).join('')}</div>`;
}
function pickBook(sec, id) {
    S.study[sec].book = id;
    S.study[sec].unit = null;
    S.study[sec].step = 0;
    S.study[sec].showEn = false;
    render();
}
function ensureBook(sec) {
    const books = BOOKS[S.level] || [];
    if (!S.study[sec].book && books.length === 1)
        S.study[sec].book = books[0].id;
    return S.study[sec].book ? bookOf(S.study[sec].book) : null;
}
function unitList(sec, book, title) {
    const bl = (BOOKS[S.level] || []).length > 1
        ? `<button class="crumb" onclick="S.study['${sec}'].book=null;S.study['${sec}'].unit=null;render()">← Books</button>` : '';
    const nos = (window.__SEC === 'gram' && gramUnitsFor(book.id)) ? gramUnitsFor(book.id).map(u => u.no) : (book.unitNos || Array.from({ length: book.units }, (_, i) => i + 1));
    const list = nos.map(n => demoUnit(book, n));
    const plain = (t) => String(t || '').replace(' (demo)', '').replace(/^Week \d+ · Day \d+ — /, '');
    const row = (u) => u.isTest
        ? `<div class="row click test-row" onclick="openUnit('${sec}',${u.no})">
        <div class="chip" style="background:var(--accent);color:#fff">${u.day}</div>
        <div class="main"><b>Day ${u.day} · Practice Test</b><span>${(u.quiz || []).length} questions · covers the whole week</span></div>
        <span class="tag" style="background:var(--accent);color:#fff">Test</span></div>`
        : u.week
            ? `<div class="row click" onclick="openUnit('${sec}',${u.no})">
        <div class="chip" style="background:var(--soft);color:var(--accent)">${u.day}</div>
        <div class="main"><b>Day ${u.day}</b><span>${plain(u.title)}${u.sub ? ' · ' + u.sub : ''}</span></div>
        <span class="tag">Open</span></div>`
            : `<div class="row click" onclick="openUnit('${sec}',${u.no})">
        <div class="chip" style="background:var(--soft);color:var(--accent)">${u.no}</div>
        <div class="main"><b>${book.unitName} ${u.no}</b><span>${plain(u.title)}${u.sub ? ' · ' + u.sub : ''}</span></div>
        <span class="tag">Open</span></div>`;
    const weekly = list.some(u => u.week);
    let body, unitsLabel;
    if (weekly) {
        const weeks = {};
        list.forEach(u => (weeks[u.week] = weeks[u.week] || []).push(u));
        body = Object.keys(weeks).map(w => `<div class="week-h"><b>Week ${w}${weeks[w][0].wtitle ? ' · ' + weeks[w][0].wtitle : ''}</b><span>${weeks[w].filter(u => !u.isTest).length} days + practice test</span></div>
      <div class="list">${weeks[w].map(row).join('')}</div>`).join('');
        unitsLabel = Object.keys(weeks).length + ' weeks';
    }
    else {
        body = `<div class="list">${list.map(row).join('')}</div>`;
        unitsLabel = nos.length + ' ' + unitWord(book);
    }
    return `${bl}
    <div class="page-h"><div><h1>${title} ${pill()}</h1><p>${book.name} · ${unitsLabel}</p></div></div>
    ${body}
    ${list.some(u => !u.hasData) ? '<p class="sub-text" style="margin-top:12px">Demo titles. Real lesson names come with the book data.</p>' : ''}`;
}
function openUnit(sec, n) { S.study[sec].unit = n; S.study[sec].step = 0; S.study[sec].showEn = false; render(); }
function backUnits(sec) { S.study[sec].unit = null; S.study[sec].step = 0; render(); }
/* GRAMMAR: page 1 chapter list → page 2 pattern → page 3 examples and explanation */
PAGES.grammar = () => {
    const book = ensureBook('gram');
    if (!book)
        return bookPicker('gram', 'Grammar');
    const st = S.study.gram;
    if (st.unit == null)
        return unitList('gram', book, 'Grammar');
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
    if (!book)
        return bookPicker('vocab', 'Vocabulary');
    const st = S.study.vocab;
    if (st.unit == null)
        return unitList('vocab', book, 'Vocabulary');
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
    if (!book)
        return bookPicker('read', 'Reading');
    const st = S.study.read;
    if (st.unit == null)
        return unitList('read', book, 'Reading');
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
    if (!book)
        return bookPicker('listen', 'Listening');
    const st = S.study.listen;
    if (st.unit == null)
        return unitList('listen', book, 'Listening');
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
/* → data moved to js/data/nz-timer.js */
S.timer = S.timer || { min: 25, left: 25 * 60, running: false };
let tmIv = null;
const fmtTime = (sec) => String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
function timerSet(m) { clearInterval(tmIv); S.timer = { min: m, left: m * 60, running: false }; render(); }
function timerToggle() {
    const t = S.timer;
    if (t.running) {
        t.running = false;
        clearInterval(tmIv);
        render();
        return;
    }
    if (t.left <= 0)
        t.left = t.min * 60;
    t.running = true;
    clearInterval(tmIv);
    tmIv = setInterval(() => {
        t.left--;
        const el = $('tmDisp');
        if (el)
            el.textContent = fmtTime(t.left);
        if (t.left <= 0) {
            clearInterval(tmIv);
            t.running = false;
            timerDone();
        }
    }, 1000);
    render();
}
function timerReset() { clearInterval(tmIv); S.timer.running = false; S.timer.left = S.timer.min * 60; render(); }
function timerDone() {
    tone(880, .3);
    tone(660, .3, 'sine', .07, .35);
    if (navigator.vibrate)
        navigator.vibrate([200, 100, 200]);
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
function placeholderPatterns(book, n) {
    return [1, 2, 3].map(i => ({
        form: 'Demo pattern ' + i, romaji: 'demo pattern ' + i,
        meaning: 'Meaning goes here.', what: 'What the pattern means. Add from the book.',
        where: 'Where it is used. Add from the book.', why: 'Why it works this way. Add from the book.',
        examples: [{ jp: 'デモの例文です。', ro: 'Demo no reibun desu.', en: 'Demo example. Add from the book.', img: '🖼️', cap: 'photo to add' }],
        mistake: 'Common mistake. Add from the book.'
    }));
}
demoUnit = function (book, n) {
    const real = (book.id === 'mnn1' && n === 1) ? GRAM_L1 : placeholderPatterns(book, n);
    const label = book.unitName + ' ' + n;
    return {
        no: n, title: label + ' (demo)',
        patterns: real,
        vocab: [{ jp: 'デモ1', romaji: 'demo 1', en: 'demo word 1' }, { jp: 'デモ2', romaji: 'demo 2', en: 'demo word 2' }, { jp: 'デモ3', romaji: 'demo 3', en: 'demo word 3' }],
        reading: { title: label + ' reading', jp: 'これはデモの文章です。', en: 'This is a demo passage. Replace with the book reading.' },
        listening: [{ title: label + ' · track 1', audio: 'assets/audio/' + book.id + '-' + String(n).padStart(2, '0') + '-01.mp3' }]
    };
};
function openPattern(i) { S.study.gram.pattern = i; render(); }
function closePattern() { S.study.gram.pattern = null; render(); }
PAGES.grammar = () => {
    const book = ensureBook('gram');
    if (!book)
        return bookPicker('gram', 'Grammar');
    const st = S.study.gram;
    if (st.unit == null)
        return unitList('gram', book, 'Grammar');
    const u = demoUnit(book, st.unit);
    if (st.pattern === null || st.pattern === undefined) {
        return `<button class="crumb" onclick="backUnits('gram')">← ${book.unitName}s</button>
      <div class="page-h"><div><h1>${u.week ? 'Week ' + u.week + ' · Day ' + u.day : book.unitName + ' ' + st.unit} · Grammar</h1><p>Tap a pattern to read its full explanation.</p></div></div>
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
      <div class="detail-kicker">${u.week ? 'Week ' + u.week + ' · Day ' + u.day : book.unitName + ' ' + st.unit} · Pattern ${i + 1} of ${u.patterns.length}</div>
      <div class="detail-form jp">${p.form}</div>
      <div class="detail-romaji">${p.romaji}</div>
      <div class="detail-meaning">${p.meaning}</div>
    </div>
    <section class="detail-sec"><h3>What it means</h3><p>${p.what}</p></section>
    ${p.where ? `<section class="detail-sec"><h3>Where it is used</h3><p>${p.where}</p></section>` : ""}
    ${p.why ? `<section class="detail-sec"><h3>Why it works this way</h3><p>${p.why}</p></section>` : ""}
    ${p.note ? `<section class="detail-sec"><h3>Note</h3><p class="jp">${p.note}</p></section>` : ""}
    <section class="detail-sec">
      <h3>Examples</h3>
      ${p.examples.map(e => `
        <div class="example ${e.img ? '' : 'nophoto'}">
          ${e.img ? `<div class="photo-slot" aria-label="${e.cap}"><span>${e.img}</span><small>Photo: ${e.cap}</small></div>` : ''}
          <div class="example-text">
            <div class="example-jp jp">${e.jp}</div>
            <div class="example-ro">${e.ro}</div>
            <div class="example-en">${e.en}</div>
          </div>
          <button class="spk" data-t="${attrText(e.jp)}" onclick="speak(this.dataset.t)" aria-label="Hear example">${icon('speaker')}</button>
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
/* ══════════ PREMIUM ULTRA (preview) ══════════
   Tiers: free → premium → ultra. Preview switch only; real payments come with the backend.
   ═══════════════════════════════════════════════════════════════════════ */
const TIER_RANK = { free: 0, premium: 1, ultra: 2 };
const hasTier = (t) => (TIER_RANK[S.plan] || 0) >= TIER_RANK[t];
/* Adaptive review: hardest cards (lowest ease) and overdue cards come first */
/* Real data has 1000+ words per level: reviews always come first, new cards are capped per day */
const NEW_PER_DAY = 20;
function dueCards() {
    const t = TODAY();
    let fresh = 0;
    return (VOCAB[S.level] || [])
        .filter(c => srsCard(c).due <= t)
        .sort((a, b) => (srsCard(a).ef - srsCard(b).ef) || (srsCard(a).due - srsCard(b).due))
        .filter(c => srsCard(c).reps > 0 || fresh++ < NEW_PER_DAY)
        .slice(0, S.plan === 'free' ? 10 : Infinity);
}
/* Weak-area coach: up to 3 actions, based on the learner's own numbers */
function coachPlan() {
    const items = [];
    const kAcc = S.kanaStats.played ? S.kanaStats.correct / S.kanaStats.played : null;
    const jAcc = S.kanjiStats.played ? S.kanjiStats.correct / S.kanjiStats.played : null;
    const due = dueCards().length;
    if (due > 0)
        items.push({ t: 'Clear ' + Math.min(due, 5) + ' due review' + (Math.min(due, 5) > 1 ? 's' : ''), go: 'srs' });
    if (S.mistakes.length > 0)
        items.push({ t: 'Revisit ' + Math.min(S.mistakes.length, 5) + ' mistake' + (Math.min(S.mistakes.length, 5) > 1 ? 's' : ''), go: 'mistakes' });
    if (kAcc !== null && kAcc < 0.8)
        items.push({ t: 'Kana quiz: ' + Math.round(kAcc * 100) + '% right, aim for 80%', go: 'kana' });
    if (jAcc !== null && jAcc < 0.8)
        items.push({ t: 'Kanji quiz: ' + Math.round(jAcc * 100) + '% right, aim for 80%', go: 'kanji' });
    if (!items.length)
        items.push({ t: 'Start a 25-minute focus session', go: 'timer' });
    return items.slice(0, 3);
}
function coachCard() {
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
    <div class="stat"><b>${xpTotal().toLocaleString()}</b><span>XP · Level ${xpLevel()}</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>${fmtHM(S.listenSec)}</b><span>Listening time</span></div></div>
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
PAGES.mock = (function (prev) {
    return () => (S.plan === 'free') ? `
    <div class="page-h"><div><h1>Mock JLPT test</h1><p>Premium feature</p></div><span class="lock-tag">${icon('lock')} Premium</span></div>
    <div class="card" style="text-align:center;padding:30px"><div>${icon('lock', 'xl')}</div>
    <h2 style="margin:10px 0 6px">Unlock mock tests</h2>
    <p class="sub-text" style="font-size:14px">Timed tests with a breakdown of your weak areas.</p>
    <button class="btn" onclick="go('premium')">See plans</button></div>` : prev();
})(PAGES.mock);
/* Ultra speaking score: a percentage and a hint, not just pass or fail */
function pronounce() {
    const first = (VOCAB[S.level] || VOCAB.N4)[0];
    const out = $('pcRes');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
        if (out)
            out.textContent = 'Speech recognition is not supported here. Try Chrome on Android.';
        return;
    }
    const r = new SR();
    r.lang = 'ja-JP';
    r.onresult = e => {
        const said = (e.results[0][0].transcript || '').trim();
        const target = [...first.jp];
        const hit = target.filter(ch => said.includes(ch)).length;
        const score = Math.round(hit / target.length * 100);
        const ok = score >= 80;
        if (out) {
            let html = (ok ? '<span style="color:var(--ok)">Good! ' : '<span style="color:var(--bad)">Try again. ') + 'You said: ' + said + '</span>';
            if (hasTier('ultra')) {
                const missed = target.filter(ch => !said.includes(ch)).join(' ');
                html += `<div class="sub-text" style="margin-top:6px">Ultra score: <b>${score}%</b>${missed ? ' · check: ' + missed : ''}</div>`;
            }
            out.innerHTML = html;
        }
        sfx(ok);
    };
    r.onerror = () => { if (out)
        out.textContent = 'Could not hear you. Check microphone permission.'; };
    if (out)
        out.textContent = 'Listening…';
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
        { id: 'free', name: 'Free', price: '₹0', per: 'forever', items: ['Kana, kanji and vocab basics', 'Daily goal and reminders', 'Quizzes and smart review', 'Limited recordings'] },
        { id: 'premium', name: 'Premium', price: '₹299', per: '/ month', items: ['Mock JLPT tests with weak-area analysis', 'Streak freeze', 'Unlimited recordings', 'Offline lessons', 'Advanced stats, no ads'] },
        { id: 'ultra', name: 'Ultra', price: '₹599', per: '/ month', tag: 'Best', items: ['Everything in Premium', 'Speaking score with % and hints', 'Study plan for your JLPT date', 'Priority AI sensei practice', 'Yearly plan: 2 months free'] }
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
function conjChart() {
    const tabs = [['core', 'Core', 'N5–N4'], ['mid', 'Intermediate', 'N4–N3'], ['adv', 'Advanced', 'N2–N1']];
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
/* Old 'Verb chart' route now opens the Conjugation chart tab inside Verb flashcards */
PAGES.verbchart = () => { S.vTab = 'chart'; S.section = 'verbs'; return PAGES.verbs(); };
/* ══════════ FEATURE BATCH v12: learning, progress, writing, badges ══════════
   Demo data is labelled. Wraps earlier functions instead of replacing them.
   ═══════════════════════════════════════════════════════════════════════ */
/* ── Kanji parts (bushu) for demo words ── */
const _demoUnitBase = demoUnit;
demoUnit = function (book, n) {
    const u = _demoUnitBase(book, n);
    if (book.id === 'mnn1' && n === 1)
        u.vocab = SAMPLE_VOCAB_L1;
    return u;
};
S.wordIdx = (S.wordIdx === undefined) ? null : S.wordIdx;
const kanjiIn = (t) => [...t].filter(ch => BUSHU[ch]);
/* ── Vocabulary: tap a word for sentences and kanji parts ── */
PAGES.vocab = () => {
    const book = ensureBook('vocab');
    if (!book)
        return bookPicker('vocab', 'Vocabulary');
    const st = S.study.vocab;
    if (st.unit == null)
        return unitList('vocab', book, 'Vocabulary');
    const u = demoUnit(book, st.unit);
    const wi = S.wordIdx;
    const w = (wi !== null && u.vocab[wi]) ? u.vocab[wi] : null;
    let detail = '';
    if (w) {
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
    <div class="page-h"><div><h1>${u.week ? 'Week ' + u.week + ' · Day ' + u.day : book.unitName + ' ' + st.unit} · Vocabulary</h1><p>Tap a word for sentences and kanji parts</p></div></div>
    <div class="list">${!u.vocab.length ? `<div class="empty">${u.isTest ? 'Practice test · ' + ((u.quiz || []).length) + ' questions. Quiz mode for this is coming next.' : 'No vocabulary for this ' + book.unitName.toLowerCase() + ' yet.'}</div>` : ''}${u.vocab.map((x, i) => `
      <div class="row click vrow" role="button" tabindex="0" onclick="S.wordIdx=${i};render()">
        <div class="vmain">
          <div class="vjp jp">${x.jp}</div>
          <div class="vread">${[(x.kana && x.kana !== x.jp) ? x.kana : '', x.romaji].filter(Boolean).join(' · ')}</div>
          <div class="ven">${x.en}</div>
        </div>
        <button class="spk" onclick="event.stopPropagation();speak('${(x.kana || x.jp).replace(/'/g, '')}')" aria-label="Hear">${icon('speaker')}</button></div>`).join('')}</div>
    ${detail}
    <div class="controls" style="justify-content:space-between;margin-top:16px">
      <button class="btn btn-ghost" onclick="${st.unit > (book.firstUnit == null ? 1 : book.firstUnit) ? 'openUnit(\'vocab\',' + (st.unit - 1) + ')' : 'backUnits(\'vocab\')'}">← Previous ${book.unitName.toLowerCase()}</button>
      <button class="btn" onclick="${st.unit < (book.lastUnit || book.units) ? 'openUnit(\'vocab\',' + (st.unit + 1) + ')' : 'backUnits(\'vocab\')'}">Next ${book.unitName.toLowerCase()} →</button>
    </div>`;
};
const _openUnitBase = openUnit;
openUnit = function (sec, n) { S.wordIdx = null; S.ptest = null; S.gtest = null; S.gAns = false; return _openUnitBase(sec, n); };
/* ── Study calendar: a day is marked when the daily goal minutes go up ── */
S.history = S.history || {};
S._lastDone = S.done;
const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const _renderBase = render;
render = function () {
    if (S.done > S._lastDone) {
        const k = dayKey(new Date());
        S.history[k] = (S.history[k] || 0) + (S.done - S._lastDone);
    }
    S._lastDone = S.done;
    const out = _renderBase();
    if (S.section === 'kanawrite')
        setupKanaWrite();
    return out;
};
function calendarHTML() {
    const today = new Date();
    const cells = [];
    for (let i = 27; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const k = dayKey(d), mins = S.history[k] || 0;
        cells.push(`<div class="cal-cell ${mins ? 'on' : ''} ${i === 0 ? 'today' : ''}" title="${k}: ${mins} min">${d.getDate()}</div>`);
    }
    const days = Object.keys(S.history).filter(k => S.history[k] > 0).length;
    return `<div class="card" style="margin-bottom:16px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b>Study calendar</b><span class="tag">${days} day${days === 1 ? '' : 's'} studied</span></div>
    <div class="cal-grid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<div class="cal-head">${d}</div>`).join('')}${cells.join('')}</div>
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
    <div class="stat"><b>${xpTotal().toLocaleString()}</b><span>XP · Level ${xpLevel()}</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>${S.focusDone || 0}</b><span>Focus sessions</span></div></div>
  <div class="grid2">
    <div class="card"><b>Daily goal</b><div class="sub-text">${S.done} of ${S.goal} minutes today</div><div class="bar" style="margin:0"><i style="width:${pctDone()}%"></i></div></div>
    <div class="card"><b>Quiz accuracy</b><div class="sub-text">Kana ${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}% · Kanji ${S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0}%</div></div>
    <div class="card click" onclick="go('report')"><b>Weekly report</b><div class="sub-text">Your activity and a suggestion for next step</div><span class="tag">Open →</span></div>
    <div class="card"><b>Leaderboard</b><div class="sub-text">Demo sample users. Real ranking comes with accounts.</div>
      ${[['Aiko', 1820], ['Ravi', 1510], ['Mk (you)', 1240], ['Sora', 980]].map(([n, x], i) => `<div style="display:flex;justify-content:space-between;font-size:14px;padding:4px 0"><span>${i + 1}. ${n}</span><b>${x} XP</b></div>`).join('')}</div>
  </div>`;
/* ── Mistake notebook: insight + counting cleared items ── */
const _mistakesBase = PAGES.mistakes;
PAGES.mistakes = () => {
    let base = _mistakesBase().replace(/S\.mistakes\.splice\((\d+),1\);render\(\)/g, 'clearMistakeOne($1)');
    if (!S.mistakes.length)
        return base;
    const counts = {};
    S.mistakes.forEach(m => { const k = m.src || 'Quiz'; counts[k] = (counts[k] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const tip = `<div class="card" style="margin-bottom:14px"><b>Insight</b>
    <p class="sub-text" style="font-size:14px;margin-top:6px">Most of your mistakes (${top[1]} of ${S.mistakes.length}) come from <b>${top[0]}</b>. Review that section first, then come back here.</p></div>`;
    return base.replace('<div class="list">', tip + '<div class="list">');
};
window.clearMistakeOne = function (i) { S.mistakes.splice(i, 1); S.clearedMistakes = (S.clearedMistakes || 0) + 1; render(); };
/* ── Badges with real rules ── */
PAGES.achievements = () => {
    const got = BADGE_RULES.filter(b => b.ok()).length;
    return `<div class="page-h"><div><h1>Achievements</h1><p>${got} of ${BADGE_RULES.length} unlocked</p></div></div>
    <div class="grid">${BADGE_RULES.map(b => `<div class="card" style="text-align:center;${b.ok() ? '' : 'opacity:.5'}">
      <div style="font-size:30px">${b.i}</div><b style="display:block;margin-top:8px">${b.n}</b><div class="sub-text" style="margin:4px 0 0">${b.d}</div>
      <span class="tag" style="margin-top:8px">${b.ok() ? 'Unlocked' : 'Locked'}</span></div>`).join('')}</div>`;
};
const _timerDoneBase = timerDone;
timerDone = function () { S.focusDone = (S.focusDone || 0) + 1; return _timerDoneBase(); };
/* ── Notes per lesson (shown on the pattern list page) ── */
S.notes = S.notes || {};
const _gramPage = PAGES.grammar;
PAGES.grammar = () => {
    const html = _gramPage();
    const st = S.study.gram, book = bookOf(st.book);
    if (!book || st.unit == null || st.pattern !== null)
        return html;
    const key = book.id + '-' + st.unit;
    const box = `<div class="card" style="margin-top:16px">
    <b>My notes for ${book.unitName} ${st.unit}</b>
    <textarea class="search" style="min-height:90px;margin-top:8px;resize:vertical" placeholder="Write what you want to remember" oninput="S.notes['${key}']=this.value">${(S.notes[key] || '').replace(/</g, '&lt;')}</textarea>
    <p class="sub-text">Saved while you use the app.</p></div>`;
    return html + box;
};
/* ── Kana writing pad ── */
S.kw = S.kw || { idx: 0, guide: true };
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
function setupKanaWrite() {
    const cv = document.getElementById('kwcv');
    if (!cv)
        return;
    const r = cv.parentElement.getBoundingClientRect();
    const size = Math.max(200, Math.min(360, r.width || 300));
    cv.width = size * 2;
    cv.height = size * 2;
    cv.style.width = size + 'px';
    cv.style.height = size + 'px';
    const ctx = cv.getContext('2d');
    ctx.scale(2, 2);
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--fg').trim() || '#1B2238';
    let down = false;
    const pos = (e) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    cv.onpointerdown = (e) => { down = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    cv.onpointermove = (e) => { if (!down)
        return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    cv.onpointerup = cv.onpointerleave = () => { down = false; };
    S.kwCtx = ctx;
}
function kwClear() { const cv = document.getElementById('kwcv'); if (cv && S.kwCtx)
    S.kwCtx.clearRect(0, 0, cv.width, cv.height); }
/* ── Listening: transcript on/off ── */
S.showTranscript = !!S.showTranscript;
const _listenPage = PAGES.listening;
PAGES.listening = () => {
    const html = _listenPage();
    if (!S.study.listen.unit)
        return html;
    return html + `<div class="card" style="margin-top:16px">
    <div style="display:flex;justify-content:space-between;align-items:center"><b>Transcript</b>
      <button class="btn ghost btn-sm" onclick="S.showTranscript=!S.showTranscript;render()">${S.showTranscript ? 'Hide' : 'Show'}</button></div>
    ${S.showTranscript ? transcriptFor(bookOf(S.study.listen.book), S.study.listen.unit) : '<p class="sub-text">Show the script while you listen.</p>'}</div>`;
};
/* ── Micro-animations and new styles (reduce motion turns them off) ── */
/* ══════════ FEATURE BATCH v13 ══════════
   Onboarding polish, kanji writing pad, verb sentences, grammar compare,
   keyboard shortcuts, global search. Wraps earlier code; nothing removed.
   ═══════════════════════════════════════════════════════════════════════ */
/* ── 1. Onboarding: 3 clear screens, one tip per step ── */
/* → data moved to js/data/nz-onboarding.js */
renderOnboarding = function () {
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
S.kj = S.kj || { idx: 0, guide: false };
const KANJI_TARGETS = () => (KANJI[S.level] || []).map(x => ({ ch: x.k, read: x.on + ' / ' + x.kun, en: x.en }));
PAGES.writing = () => {
    const list = KANJI_TARGETS();
    if (!list.length)
        return '<div class="empty">No kanji for this level yet.</div>';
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
render = function () { const out = _renderV12(); if (S.section === 'writing')
    setupKanaWrite(); return out; };
/* ── 4. Verb flashcards: one example sentence per verb (polite form) ── */
const _verbsV6 = PAGES.verbs;
PAGES.verbs = () => {
    const base = _verbsV6();
    if (S.vTab === 'chart')
        return base;
    const list = verbList();
    if (!list.length)
        return base;
    const v = list[S.vIdx % list.length];
    const s = VERB_SENT[v.d];
    if (!s)
        return base;
    return base + `<div class="card" style="margin-top:14px;max-width:380px;margin-left:auto;margin-right:auto">
    <div class="section-title" style="margin-top:0">Example · ${v.masu} form</div>
    <div class="jp" style="font-size:18px;font-weight:700;line-height:1.6">${s[0]}</div>
    <div class="sub-text" style="margin:4px 0 8px">${s[1]}</div>
    <button class="btn ghost btn-sm" onclick="speak('${s[0]}')">${icon('speaker')} Hear sentence</button></div>`;
};
/* ── 5. Grammar compare: two patterns side by side ── */
S.cmp = S.cmp || { a: 0, b: 1 };
PAGES.compare = () => {
    const book = bookOf(S.study.gram.book), unit = S.study.gram.unit;
    if (!book || !unit)
        return '<div class="empty">Open a lesson first, then tap Compare.</div>';
    const u = demoUnit(book, unit), P = u.patterns;
    if (P.length < 2)
        return '<div class="empty">Need at least two patterns to compare.</div>';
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
    if (st.unit == null || st.pattern !== null)
        return html;
    return html + `<div style="margin-top:14px;text-align:center"><button class="btn ghost" onclick="S.section='compare';render()">Compare two patterns</button></div>`;
};
/* ── 6. Keyboard shortcuts (consistent across quiz, review, flashcards, verbs) ── */
/* → data moved to js/data/nz-shortcuts.js */
function showShortcuts() {
    openModal(`<h2>Keyboard shortcuts</h2><p>Work faster with a keyboard. Shortcuts are off while you type.</p>
    <div class="list">${SHORTCUTS.map(([k, d]) => `<div class="row" style="padding:10px 12px"><span class="tag" style="min-width:64px;text-align:center">${k}</span><div class="main"><span>${d}</span></div></div>`).join('')}</div>
    <div style="margin-top:14px;text-align:right"><button class="btn ghost btn-sm" onclick="closeModal()">Close</button></div>`);
}
document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable))
        return;
    if (e.key === '?') {
        e.preventDefault();
        showShortcuts();
        return;
    }
    if (S.quiz && !S.quiz.done && S.quiz.answered === null && ['1', '2', '3', '4'].includes(e.key))
        return; // handled by quiz
    const verbs = S.section === 'verbs' && S.vTab !== 'chart';
    const flash = S.section === 'flash';
    if (verbs) {
        if (e.code === 'Space') {
            e.preventDefault();
            S.vFlip = !S.vFlip;
            render();
        }
        else if (e.key === 'ArrowRight') {
            S.vIdx++;
            S.vFlip = false;
            render();
        }
        else if (e.key === 'ArrowLeft') {
            S.vIdx = Math.max(0, S.vIdx - 1);
            S.vFlip = false;
            render();
        }
        else if (S.vFlip && (e.key === 'k' || e.key === 'K'))
            vGrade(true);
        else if (S.vFlip && (e.key === 'd' || e.key === 'D'))
            vGrade(false);
    }
    else if (flash) {
        if (e.code === 'Space') {
            e.preventDefault();
            S.fcFlip = !S.fcFlip;
            render();
        }
        else if (e.key === 'ArrowRight') {
            S.fcIdx++;
            S.fcFlip = false;
            render();
        }
        else if (e.key === 'ArrowLeft') {
            S.fcIdx = Math.max(0, S.fcIdx - 1);
            S.fcFlip = false;
            render();
        }
        else if (S.fcFlip && (e.key === 'k' || e.key === 'K'))
            flashGrade(5);
        else if (S.fcFlip && (e.key === 'd' || e.key === 'D'))
            flashGrade(1);
    }
});
/* ── 7. Global search: words, kanji, patterns and verbs ── */
function searchIndex() {
    const idx = [];
    Object.keys(VOCAB).forEach(lv => (VOCAB[lv] || []).forEach(w => idx.push({ sec: 'vocab', label: 'Vocabulary', level: lv, main: w.jp, sub: (w.kana || w.r || '') + ' · ' + w.en, text: [w.jp, w.kana, w.r, w.en].join(' ') })));
    Object.keys(KANJI).forEach(lv => (KANJI[lv] || []).forEach(k => idx.push({ sec: 'kanji', label: 'Kanji', level: lv, main: k.k, sub: k.en + ' · ' + k.on + ' / ' + k.kun, text: [k.k, k.en, k.on, k.kun].join(' ') })));
    Object.keys(GRAMMAR).forEach(lv => (GRAMMAR[lv] || []).forEach(g => idx.push({ sec: 'grammar', label: 'Grammar', level: lv, main: g.p, sub: g.en, text: [g.p, g.en].join(' ') })));
    GRAM_L1.forEach(p => idx.push({ sec: 'grammar', label: 'Grammar', level: 'N5', main: p.form, sub: p.meaning, text: [p.form, p.romaji, p.meaning].join(' ') }));
    VERBS.forEach(v => idx.push({ sec: 'verbs', label: 'Verb', level: v.lv, main: v.d, sub: v.en + ' · ' + v.r, text: [v.d, v.r, v.en].join(' ') }));
    return idx;
}
function openSearch() {
    openModal(`<h2>Search</h2>
    <input id="gsearch" class="search" type="search" placeholder="Word, kanji, pattern or verb" oninput="runSearch(this.value)" aria-label="Search the app" autofocus>
    <div id="gsRes" class="list" style="max-height:52vh;overflow:auto"><div class="sub-text">Type to search words, kanji, grammar patterns and verbs.</div></div>`);
    setTimeout(() => { const i = document.getElementById('gsearch'); if (i)
        i.focus(); }, 50);
}
function runSearch(q) {
    const box = document.getElementById('gsRes');
    if (!box)
        return;
    q = (q || '').trim().toLowerCase();
    if (!q) {
        box.innerHTML = '<div class="sub-text">Type to search words, kanji, grammar patterns and verbs.</div>';
        return;
    }
    const hits = searchIndex().filter(x => x.text.toLowerCase().includes(q)).slice(0, 30);
    box.innerHTML = hits.length ? hits.map((h, i) => `<div class="row click" role="button" tabindex="0" onclick="gotoResult('${h.sec}','${h.level}')">
      <div class="chip">${h.label.charAt(0)}</div><div class="main"><b class="jp">${h.main}</b><span>${h.sub}</span></div><span class="tag">${h.label}</span></div>`).join('')
        : '<div class="empty">Nothing found for “' + q.replace(/</g, '') + '”. Try a different word.</div>';
}
function gotoResult(sec, lv) { closeModal(); if (lv)
    S.level = lv; S.section = sec; S.quiz = null; render(); }
(function addSearchButton() {
    const header = document.querySelector('header.top .right') || document.querySelector('header.top');
    if (!header || document.getElementById('searchBtn'))
        return;
    const b = document.createElement('button');
    b.id = 'searchBtn';
    b.className = 'iconbtn';
    b.setAttribute('aria-label', 'Search');
    b.title = 'Search (or type in the box)';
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
const PEN_COLORS = [['#1B2238', 'Ink'], ['#D8452B', 'Vermilion'], ['#2E3A66', 'Indigo'], ['#3E8E5E', 'Green'], ['#7A4B9C', 'Plum'], ['#C98A1B', 'Gold']];
const PEN_SIZES = [[3, 'Fine'], [6, 'Medium'], [12, 'Bold']];
function penBarHTML() {
    return `<div class="pen-bar" role="toolbar" aria-label="Pen tools">
    <div class="pen-row">${PEN_COLORS.map(([c, n]) => `<button class="pen-sw ${S.penMode === 'draw' && S.pen === c ? 'on' : ''}" style="background:${c}" data-col="${c}" onclick="setPen('${c}')" aria-label="${n} pen" title="${n}"></button>`).join('')}</div>
    <div class="pen-row">${PEN_SIZES.map(([w, n]) => `<button class="pen-size ${S.penW === w && S.penMode === 'draw' ? 'on' : ''}" onclick="setPenSize(${w})" aria-label="${n}" title="${n}"><i style="width:${w + 4}px;height:${w + 4}px"></i></button>`).join('')}
      <button class="pen-erase ${S.penMode === 'erase' ? 'on' : ''}" onclick="setEraser()" aria-label="Eraser" title="Eraser">${icon('eraser')}</button></div>
  </div>`;
}
function applyPenToCtx() {
    const ctx = S.kwCtx;
    if (!ctx)
        return;
    if (S.penMode === 'erase') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = 24;
    }
    else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = S.pen;
        ctx.lineWidth = S.penW;
    }
}
function refreshPenBar() {
    document.querySelectorAll('.pen-sw').forEach(b => b.classList.toggle('on', S.penMode === 'draw' && b.dataset.col === S.pen));
    document.querySelectorAll('.pen-size').forEach((b, i) => b.classList.toggle('on', S.penMode === 'draw' && PEN_SIZES[i][0] === S.penW));
    const e = document.querySelector('.pen-erase');
    if (e)
        e.classList.toggle('on', S.penMode === 'erase');
}
function setPen(c) { S.penMode = 'draw'; S.pen = c; applyPenToCtx(); refreshPenBar(); }
function setPenSize(w) { S.penMode = 'draw'; S.penW = w; applyPenToCtx(); refreshPenBar(); }
function setEraser() { S.penMode = S.penMode === 'erase' ? 'draw' : 'erase'; applyPenToCtx(); refreshPenBar(); }
/* setupKanaWrite now starts with the chosen pen (kept from the earlier version) */
const _setupKanaWriteV12 = setupKanaWrite;
setupKanaWrite = function () { _setupKanaWriteV12(); applyPenToCtx(); };
/* add the pen bar under the pad on both writing pages */
const _kanjiWritingV13 = PAGES.writing;
PAGES.writing = () => _kanjiWritingV13().replace('<p class="sub-text" style="text-align:center;margin-top:10px">', penBarHTML() + '<p class="sub-text" style="text-align:center;margin-top:10px">');
const _kanaWritingV12 = PAGES.kanawrite;
PAGES.kanawrite = () => _kanaWritingV12().replace('<p class="sub-text" style="text-align:center;margin-top:10px">', penBarHTML() + '<p class="sub-text" style="text-align:center;margin-top:10px">');
/* ══════════ PENCIL SIZE CONTROL (presets + slider + live preview) ══════════
   Size changes never re-render, so the drawing on the pad stays.
   ═══════════════════════════════════════════════════════════════════════ */
const PENCIL_PRESETS = [[3, 'Fine pencil'], [6, 'Medium pencil'], [12, 'Bold pencil']];
const PENCIL_MIN = 2, PENCIL_MAX = 20;
function pencilIcon(w) {
    // a pencil whose tip thickness matches the chosen size
    return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/><path d="M4 20l4-1" stroke-width="${Math.max(1, Math.min(3, w / 4))}"/></svg>`;
}
function penBarHTML() {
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
function refreshPenBar() {
    document.querySelectorAll('.pen-sw').forEach(b => b.classList.toggle('on', S.penMode === 'draw' && b.dataset.col === S.pen));
    document.querySelectorAll('.pen-size').forEach(b => b.classList.toggle('on', S.penMode === 'draw' && Number(b.dataset.w) === S.penW));
    const e = document.querySelector('.pen-erase');
    if (e)
        e.classList.toggle('on', S.penMode === 'erase');
    const r = document.getElementById('pencilRange');
    if (r && Number(r.value) !== S.penW)
        r.value = S.penW;
    const l = document.getElementById('pencilLbl');
    if (l)
        l.textContent = S.penW + ' px';
    const d = document.getElementById('pencilDot');
    if (d) {
        d.style.width = d.style.height = Math.min(S.penW, 24) + 'px';
        d.style.background = S.penMode === 'erase' ? 'var(--line)' : S.pen;
    }
}
function setPenSize(w) {
    S.penMode = 'draw';
    S.penW = Math.max(PENCIL_MIN, Math.min(PENCIL_MAX, Math.round(w)));
    applyPenToCtx();
    refreshPenBar();
}
/* ══════════ ONBOARDING ══════════ */
function renderOnboarding() {
    const steps = [
        { t: 'Choose your level', d: 'We will show only this JLPT level across every section.', body: `<div class="lvls" style="justify-content:center;margin-top:16px">${Object.keys(LEVELS).map(lv => `<div class="lvl ${lv === S.level ? 'on' : ''}" onclick="S.level='${lv}';render()"><b>${lv}</b><small>${LEVELS[lv].name}</small></div>`).join('')}</div>` },
        { t: 'Set a daily goal', d: 'Small daily study builds lasting habits.', body: `<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">${[10, 20, 30, 45].map(g => `<button class="btn ${S.goal === g ? '' : 'ghost'} small" onclick="S.goal=${g};render()">${g} min</button>`).join('')}</div>` },
        { t: 'Pick a reminder', d: 'We will gently remind you once a day.', body: `<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">${['08:00', '13:00', '20:00', '22:00'].map(t => `<button class="btn ${S.reminder === t ? '' : 'ghost'} small" onclick="S.reminder='${t}';render()">${t}</button>`).join('')}</div>` }
    ];
    const st = steps[S.obStep];
    return `<div class="modal-bg open" style="z-index:150"><div class="modal ob-step">
    <div class="ob-dots">${steps.map((_, i) => `<i class="${i === S.obStep ? 'on' : ''}"></i>`).join('')}</div>
    <div class="logo" style="margin:0 auto 12px;width:56px;height:56px;font-size:28px">禅</div>
    <h2>${st.t}</h2><p>${st.d}</p>${st.body}
    <div style="display:flex;gap:10px;justify-content:space-between;margin-top:26px">
      <button class="btn ghost" onclick="${S.obStep === 0 ? 'skipOB()' : 'S.obStep--;render()'}">${S.obStep === 0 ? 'Skip' : 'Back'}</button>
      <button class="btn" onclick="${S.obStep === steps.length - 1 ? 'finishOB()' : 'S.obStep++;render()'}">${S.obStep === steps.length - 1 ? 'Start learning' : 'Next'}</button>
    </div></div></div>`;
}
function skipOB() { S.onboarded = true; render(); }
function finishOB() { S.onboarded = true; toast('Welcome to NihongoZen!'); render(); }
/* ══════════ CONTROLS ══════════ */
function render() {
    saveState();
    applyKanjiAccess(S.plan);
    document.querySelectorAll('[data-go]').forEach(b => {
        b.classList.toggle('on', b.dataset.go === S.section || (S.section === 'flash' && b.dataset.go === 'vocab') || (S.section === 'writing' && b.dataset.go === 'kanji'));
    });
    let html;
    if (S.quiz && (S.section === 'kana' || S.section === 'kanji'))
        html = renderQuiz();
    else {
        const fn = PAGES[S.section] || PAGES.home;
        html = fn();
    }
    $('main').innerHTML = html;
    if (S.section === 'writing')
        setupPad();
    if (S.section === 'dictionary' && window.NZ_DICT_HTML && window.nzInitDictionaryApp)
        nzInitDictionaryApp();
    document.body.classList.toggle('show-romaji', S.romaji);
    document.body.classList.toggle('show-guide', S.guide);
    document.body.classList.toggle('reduce-motion', S.reduceMotion);
    document.body.classList.toggle('contrast', S.contrast);
    $('main').style.zoom = S.fontScale;
    document.body.dataset.theme = effectiveTheme();
    document.documentElement.dataset.theme = effectiveTheme();
    $('overlay').innerHTML = S.onboarded ? '' : renderOnboarding();
    window.scrollTo({ top: 0, behavior: 'instant' });
}
function effectiveTheme() {
    if (S.theme === 'system')
        return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    return S.theme;
}
function go(sec) { clearInterval(plIv); S.player.playing = false; S.section = sec; S.quiz = null; clearInterval(quizIv); if (sec !== 'vocab')
    S.openChapter = null; toggleDrawer(false); render(); }
function setLevel(lv) { S.level = lv; S.openChapter = null; toast(`Level set to ${lv}`); render(); }
function toggleDrawer(open) { $('drawer').classList.toggle('open', open); $('scrim').classList.toggle('open', open); }
function toggleDD(force) { const d = $('dd'); d.classList.toggle('open', force === undefined ? !d.classList.contains('open') : force); }
function toggleSet(k) { S[k] = !S[k]; haptic(); toast(`${k} ${S[k] ? 'on' : 'off'}`); render(); }
function setTheme(t) { S.theme = t; render(); }
function setAccent(n) { document.body.dataset.accent = n; toast('Colour updated'); render(); }
function cycleSpeed() { const s = ['Slow', 'Normal', 'Fast']; S.speed = s[(s.indexOf(S.speed) + 1) % 3]; render(); }
function toggleLang() { S.lang = S.lang === 'en' ? 'hi' : 'en'; toast(S.lang === 'hi' ? 'Hindi selected (labels preview)' : 'English'); render(); }
function setGoal() { const g = [10, 20, 30, 45]; S.goal = g[(g.indexOf(S.goal) + 1) % g.length]; toast('Daily goal ' + S.goal + ' min'); render(); }
function setReminder() { const r = ['08:00', '13:00', '20:00', '22:00']; S.reminder = r[(r.indexOf(S.reminder) + 1) % r.length]; render(); }
function tick(n) { S.done = Math.min(S.goal, S.done + n); }
function exportData() {
    const data = { user: 'NZ-20481', level: S.level, streak: 12, xp: 1240, kana: S.kanaStats, kanji: S.kanjiStats, exported: new Date().toISOString() };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'nihongozen-progress.json';
    a.click();
    toast('Progress exported');
}
function deleteAll() { openModal(`<h2>Delete account?</h2><p>This removes your progress and recordings. This cannot be undone (preview).</p><div style="display:flex;gap:10px"><button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn bad" onclick="closeModal();toast('Preview only')">Delete</button></div>`); }
/* writing pad */
function setupPad() {
    const cv = $('cv');
    if (!cv)
        return;
    const box = $('pad');
    const r = box.getBoundingClientRect();
    cv.width = r.width * 2;
    cv.height = r.height * 2;
    const ctx = cv.getContext('2d');
    ctx.scale(2, 2);
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--ink').trim();
    let drawing = false;
    const pos = e => { const b = cv.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; return { x: p.clientX - b.left, y: p.clientY - b.top }; };
    cv.onpointerdown = e => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    cv.onpointermove = e => { if (!drawing)
        return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    window.onpointerup = () => { drawing = false; };
    S.padCtx = ctx;
}
function clearPad() { const cv = $('cv'); if (cv && S.padCtx)
    S.padCtx.clearRect(0, 0, cv.width, cv.height); }
document.addEventListener('click', e => {
    const dd = $('dd'), av = document.querySelector('.avatar');
    if (dd.classList.contains('open') && !dd.contains(e.target) && e.target !== av)
        toggleDD(false);
});
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (S.theme === 'system')
    render(); });
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        if (S.quiz) {
            clearInterval(quizIv);
            S.quiz = null;
            render();
        }
        toggleDrawer(false);
        toggleDD(false);
        closeModal();
        return;
    }
    if (S.quiz && !S.quiz.done && S.quiz.answered === null && ['1', '2', '3', '4'].includes(e.key)) {
        quizAnswer(Number(e.key) - 1);
    }
    if (!S.quiz && S.section === 'srs' && e.code === 'Space') {
        e.preventDefault();
        S.srsFlip = !S.srsFlip;
        render();
    }
    if (!S.quiz && S.section === 'srs' && S.srsFlip) {
        const m = { '1': 0, '2': 3, '3': 4, '4': 5 };
        if (m[e.key] !== undefined)
            grade(m[e.key]);
    }
});
function transcriptFor(book, n) { return '<p class="sub-text">No transcript yet for this track.</p>'; }
/* ══════════ REAL DATA ADAPTER (loads js/data/*.js when present) ══════════
   Replaces the sample lists with the project's data, level by level.
   Lessons map to chapters. Missing parts fall back to clearly-labelled demo text.
   ═══════════════════════════════════════════════════════════════════════ */
(function attachRealData() {
    const D = window.NZ_DATA || {};
    if (!D.chapters && window.NZ_VOCAB_CHAPTERS)
        D.chapters = window.NZ_VOCAB_CHAPTERS; /* vocabulary by book and lesson (nz-vocab.js) */
    const lvls = ['N5', 'N4', 'N3', 'N2', 'N1'];
    const idsOf = (arr, n) => (arr || []).find(x => Number(x.ch) === n);
    if (D.kanji) {
        const EX = window.NZKanjiExtra || {};
        lvls.forEach(lv => {
            if (D.kanji[lv] && D.kanji[lv].length)
                KANJI[lv] = D.kanji[lv].map(x => {
                    const ex = EX[x.kanji] || {};
                    return { k: x.kanji, on: x.on || '—', kun: x.kun || '—', en: x.meaning, example: x.example || '', exampleMeaning: x.exampleMeaning || '', strokes: ex.s || 0, grade: ex.g || 0, freq: ex.f || 0 };
                });
        });
    }
    if (D.chapters) {
        lvls.forEach(lv => {
            const flat = [].concat(...(D.chapters[lv] || []).map(ch => (ch.words || []).map(w => ({ jp: w.jp, kana: w.kana || '', r: w.romaji || w.kana || w.jp, en: w.en }))));
            if (flat.length)
                VOCAB[lv] = flat; /* levels with no data keep the sample list so nothing breaks */
        });
    }
    if (D.grammar) {
        lvls.forEach(lv => { if (D.grammar[lv])
            GRAMMAR[lv] = [].concat(...D.grammar[lv].map(ch => (ch.points || []).map(pt => ({ p: pt.pattern, en: pt.translation || pt.usage })))); });
    }
    if (D.dictionary) {
        DICT.length = 0;
        D.dictionary.forEach(e => DICT.push({ jp: e[0] || '', r: e[1] || '', en: (e[2] || []).join('; '), lv: '' }));
    }
    /* Book units map to chapters of the same level.
       Only ONE book per level receives the real chapter data:
         N5 mnn1   -> Lessons 0-25   (0 = Preliminary Lesson)
         N4 mnn2   -> Lessons 1-25
         N3 mnn-n3 -> Lessons 1-24   (sm-n3 has no data yet)
         N2 sm-n2  -> Days 1-56      (8 weeks x 7 days, day 7 = practice test)
         N1        -> no data yet */
    const BOOK_LEVEL = { mnn1: 'N5', mnn2: 'N4', 'mnn-n3': 'N3', 'sm-n3': 'N3', 'sm-n2': 'N2', 'sm-n1': 'N1' };
    const REAL_BOOK = { mnn1: 1, mnn2: 1, 'mnn-n3': 1, 'sm-n3': 1, 'sm-n2': 1, 'sm-n1': 1 };
    const CH_KEY = { 'sm-n3': 'N3SM' }; /* data key for books that share a level with another book */
    window.bookLevelData = (book) => BOOK_LEVEL[book.id];
    const chaptersFor = (book) => (REAL_BOOK[book.id] && D.chapters && D.chapters[CH_KEY[book.id] || BOOK_LEVEL[book.id]]) || [];
    Object.keys(BOOKS).forEach(lv => BOOKS[lv].forEach(b => {
        const chs = chaptersFor(b);
        if (!chs.length)
            return;
        b.unitNos = chs.map(c => Number(c.ch));
        b.firstUnit = Math.min.apply(null, b.unitNos);
        b.lastUnit = Math.max.apply(null, b.unitNos);
        b.units = chs.length;
        if (b.id === 'sm-n2' || b.id === 'sm-n3' || b.id === 'sm-n1')
            b.unitName = 'Day';
    }));
    const unitTitle = (ch) => (ch.week ? 'Week ' + ch.week + ' · Day ' + ch.day + ' — ' : '') + (ch.isTest ? 'Practice Test' : (ch.title || ''));
    const realDemoUnit = demoUnit;
    demoUnit = function (book, n) {
        const base = realDemoUnit(book, n);
        const lv = BOOK_LEVEL[book.id];
        if (!lv)
            return base;
        const ch = chaptersFor(book).find(x => Number(x.ch) === n);
        const gch = idsOf(D.grammar && D.grammar[lv], n);
        const rd = idsOf(D.reading && D.reading[lv], n);
        const ld = idsOf(D.listening && D.listening[lv], n);
        const u = Object.assign({}, base, {
            no: n,
            title: ch ? unitTitle(ch) : base.title,
            vocab: ch ? (ch.words || []).map(w => ({ jp: w.jp, kana: w.kana || '', romaji: w.romaji || '', en: w.en })) : [],
            isTest: !!(ch && ch.isTest),
            quiz: (ch && ch.quiz) || [],
            hasData: !!ch,
            week: ch ? ch.week : undefined, day: ch ? ch.day : undefined
        });
        if (gch)
            u.patterns = gch.points.map(pt => ({
                form: pt.pattern, romaji: pt.romaji || '', meaning: pt.translation || '', what: pt.usage || '',
                where: '', why: '', mistake: '',
                examples: [{ jp: pt.example, ro: '', en: pt.translation || '', img: '📝', cap: 'photo to add' }]
                    .concat((pt.more_examples || []).map(e => ({ jp: e.jp, ro: '', en: e.en, img: '📝', cap: 'photo to add' })))
            }));
        if (rd) {
            u.reading = { title: rd.title || ('Reading ' + n), jp: rd.passage.map(l => l.jp).join(''), en: rd.passage.map(l => l.en).join(' ') };
            u.quiz = rd.quiz || u.quiz;
        }
        if (ld)
            u.listening = [{ title: ld.title || ('Track ' + n), audio: ld.audio || '', script: ld.script || [] }];
        return u;
    };
    window.transcriptFor = (book, n) => {
        const u = demoUnit(book, n);
        const sc = (u.listening && u.listening[0] && u.listening[0].script) || [];
        if (!sc.length)
            return '<p class="sub-text">No transcript yet for this track.</p>';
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
/* ══════════ PRACTICE TEST (Day 7 of each So-Matome week) ══════════ */
function ptStart(no) { S.ptest = { no, i: 0, score: 0, answered: null, wrong: [], done: false }; render(); }
function ptAnswer(idx) {
    const t = S.ptest;
    if (!t || t.answered !== null)
        return;
    const q = demoUnit(ensureBook('vocab'), t.no).quiz[t.i];
    t.answered = idx;
    if (idx === q.ans)
        t.score++;
    else
        t.wrong.push(t.i);
    render();
}
function ptNext() {
    const t = S.ptest;
    if (!t)
        return;
    t.i++;
    t.answered = null;
    if (t.i >= demoUnit(ensureBook('vocab'), t.no).quiz.length)
        t.done = true;
    render();
}
function ptestPage(book, u) {
    const n = u.quiz.length, t = (S.ptest && S.ptest.no === u.no) ? S.ptest : null;
    const back = `<button class="crumb" onclick="S.ptest=null;backUnits('vocab')">← ${book.unitName}s</button>`;
    const title = `Week ${u.week} · Practice Test`;
    if (!t)
        return `${back}
    <div class="page-h"><div><h1>${title}</h1><p>${n} questions on this week's vocabulary</p></div></div>
    <div class="card" style="text-align:center;padding:26px 18px">
      <div class="jp" style="font-size:44px;margin-bottom:6px">復習</div>
      <p class="sub-text" style="margin:0 0 16px">Choose the best answer. You see the explanation after each question.</p>
      <button class="btn" onclick="ptStart(${u.no})">Start test</button></div>`;
    if (t.done) {
        const pct = Math.round(t.score / n * 100);
        return `${back}
      <div class="page-h"><div><h1>${title}</h1><p>Result</p></div></div>
      <div class="card" style="text-align:center;padding:22px 18px">
        <div style="font-size:42px;font-weight:700">${t.score} / ${n}</div>
        <p class="sub-text" style="margin:4px 0 14px">${pct}% correct · ${pct >= 80 ? 'Great work!' : pct >= 60 ? 'Good, review the ones you missed.' : 'Review this week and try again.'}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn" onclick="ptStart(${u.no})">Try again</button><button class="btn ghost" onclick="S.ptest=null;backUnits('vocab')">Back to weeks</button></div></div>
      ${t.wrong.length ? `<div class="section-title" style="margin-top:18px">Review your mistakes (${t.wrong.length})</div>
        <div class="list">${t.wrong.map(k => { const q = u.quiz[k]; return `<div class="row" style="align-items:flex-start"><div class="main"><b class="jp" style="font-size:15px;line-height:1.5">${q.q}</b><span>Answer: <b class="jp">${q.opts[q.ans]}</b>${q.note ? ' · ' + q.note : ''}</span></div></div>`; }).join('')}</div>` : ''}`;
    }
    const q = u.quiz[t.i];
    return `<button class="crumb" onclick="S.ptest=null;render()">← Exit test</button>
    <div class="page-h"><div><h1>${title}</h1><p>Question ${t.i + 1} of ${n} · score ${t.score}</p></div></div>
    <div class="bar" style="margin:0 0 14px"><i style="width:${Math.round(t.i / n * 100)}%"></i></div>
    <div class="card quiz-q"><div class="jp" style="font-size:18px;font-weight:600;line-height:1.7">${q.q}</div></div>
    <div class="opts">${q.opts.map((o, i) => {
        let cls = 'opt jp';
        if (t.answered !== null) {
            if (i === q.ans)
                cls += ' right';
            else if (i === t.answered)
                cls += ' wrong';
        }
        return `<button class="${cls}" ${t.answered !== null ? 'disabled' : ''} onclick="ptAnswer(${i})">${o}</button>`;
    }).join('')}</div>
    ${t.answered !== null ? `<div class="card" style="margin-top:14px"><b style="color:${t.answered === q.ans ? 'var(--ok)' : 'var(--bad)'}">${t.answered === q.ans ? 'Correct!' : 'Not quite'}</b>${q.note ? `<div class="sub-text" style="margin-top:4px">${q.note}</div>` : ''}</div>
      <div style="text-align:center;margin-top:14px"><button class="btn" onclick="ptNext()">${t.i + 1 >= n ? 'See result' : 'Next question'}</button></div>` : ''}`;
}
const _vocabPageNoTest = PAGES.vocab;
PAGES.vocab = () => {
    const book = ensureBook('vocab'), st = S.study.vocab;
    if (book && st.unit != null) {
        const u = demoUnit(book, st.unit);
        if (u.isTest && u.quiz.length)
            return ptestPage(book, u);
    }
    return _vocabPageNoTest();
};
/* ══════════ GRAMMAR FROM BOOK DATA (js/data/nz-grammar.js) ══════════
   Real grammar for: N5 Minna I, N4 Minna II, N3 So-Matome and Chukyu, N2 and N1 So-Matome.
   Week books (So-Matome) have a Day 7 practice test and a practice set on most days. */
window.__SEC = null; /* set to 'gram' while the grammar page renders, so demoUnit() returns grammar units */
const attrText = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const gramSrc = (id) => (id === 'mnn1' ? GRAMMAR_BOOKS.N5 : id === 'mnn2' ? GRAMMAR_BOOKS.N4
    : id === 'sm-n3' ? (GRAMMAR_BOOKS.N3 || {}).soumatome : id === 'mnn-n3' ? (GRAMMAR_BOOKS.N3 || {}).chukyu
        : id === 'sm-n2' ? GRAMMAR_BOOKS.N2 : id === 'sm-n1' ? GRAMMAR_BOOKS.N1 : null) || null; /* null when that level's file is not loaded */
const _gramCache = {};
function gramUnitsFor(id) {
    if (_gramCache[id])
        return _gramCache[id];
    const src = gramSrc(id);
    if (!src)
        return null;
    const lessonPt = (p) => ({ form: p.title, romaji: p.romaji || '', meaning: p.formula || '', what: p.explanation || '', where: '', why: '', mistake: '', note: '',
        examples: (p.examples || []).map(e => ({ jp: e.jp, ro: e.ro || '', en: e.en + (e.note ? ' (' + e.note + ')' : ''), img: '', cap: '' })) });
    const weekPt = (p) => ({ form: p.title, romaji: '', meaning: p.formula || '', what: p.intro || '', where: '', why: '', mistake: '', note: p.note || '',
        examples: (p.examples || []).map(e => ({ jp: e.jp, ro: '', en: e.en, img: '', cap: '' })) });
    const units = [];
    if (src.chapters) {
        src.chapters.forEach(c => units.push({ no: c.orig || c.num, title: c.title, patterns: (c.points || []).map(lessonPt), hasData: true, isTest: false }));
    }
    else {
        src.weeks.forEach((w, wi) => (w.days || []).forEach((d, di) => {
            const u = { no: wi * 7 + di + 1, week: wi + 1, day: di + 1, wtitle: w.title, hasData: true, isTest: !!d.isTest };
            if (d.isTest) {
                const t = d.test || {};
                const ans = ((t.final && t.final.answers) || []).map(a => Number(String(a).split(':')[1]) - 1);
                let k = 0;
                const blocks = (t.blocks || []).map(b => ({ title: b.title, passage: b.passage || '',
                    qs: (b.questions || []).map(q => ({ num: q.num, text: q.text, opts: q.opts || [], ans: ans[k++], block: b.title, passage: b.passage || '' })) }));
                u.title = 'Practice Test';
                u.sub = '';
                u.quiz = [].concat(...blocks.map(b => b.qs));
                u.gtest = { eng: d.eng || '', note: (t.final && t.final.note) || '', extra: (t.extraPatterns || []).map(weekPt) };
                u.patterns = [];
            }
            else {
                u.title = d.title || '';
                u.sub = String(d.eng || '').split(' / ')[0];
                u.patterns = (d.patterns || []).map(weekPt);
                u.practice = d.practice || null;
            }
            units.push(u);
        }));
    }
    return _gramCache[id] = units;
}
function gramUnit(book, n) { const us = gramUnitsFor(book.id); return us ? (us.find(u => u.no === n) || null) : null; }
const _demoUnitNoGram = demoUnit;
demoUnit = function (book, n) {
    if (window.__SEC === 'gram') {
        const gu = gramUnit(book, n);
        if (gu)
            return gu;
    }
    return _demoUnitNoGram(book, n);
};
/* Day 7 test for the grammar books */
function gtStart(no) { S.gtest = { no, i: 0, score: 0, answered: null, wrong: [], done: false }; render(); }
function gtAnswer(idx) {
    const t = S.gtest;
    if (!t || t.answered !== null)
        return;
    const q = gramUnit(ensureBook('gram'), t.no).quiz[t.i];
    t.answered = idx;
    if (idx === q.ans)
        t.score++;
    else
        t.wrong.push(t.i);
    render();
}
function gtNext() {
    const t = S.gtest;
    if (!t)
        return;
    t.i++;
    t.answered = null;
    if (t.i >= gramUnit(ensureBook('gram'), t.no).quiz.length)
        t.done = true;
    render();
}
function gtestPage(book, u) {
    const n = u.quiz.length, t = (S.gtest && S.gtest.no === u.no) ? S.gtest : null;
    const back = `<button class="crumb" onclick="S.gtest=null;backUnits('gram')">← ${book.unitName}s</button>`;
    const title = `Week ${u.week} · Practice Test`;
    const time = (u.gtest.eng.match(/制限時間.*$/) || [''])[0];
    if (!t)
        return `${back}
    <div class="page-h"><div><h1>${title}</h1><p>${n} questions on this week's grammar</p></div></div>
    <div class="card" style="text-align:center;padding:26px 18px">
      <div class="jp" style="font-size:44px;margin-bottom:6px">文法</div>
      <p class="sub-text" style="margin:0 0 6px">${time ? '<span class="jp">' + time + '</span><br>' : ''}Choose the best answer for each question.</p>
      <p class="sub-text" style="margin:0 0 16px">Answers are checked as you go.</p>
      <button class="btn" onclick="gtStart(${u.no})">Start test</button></div>
    ${u.gtest.extra.length ? `<div class="section-title" style="margin-top:20px">Bonus patterns for this week</div>
      <div class="list">${u.gtest.extra.map(p => `<div class="row" style="align-items:flex-start"><div class="main"><b class="jp" style="font-size:15px;line-height:1.5">${p.form}</b>
        <div class="jp" style="margin-top:6px;font-size:13.5px;color:var(--muted)">${p.meaning}</div>
        <div style="margin-top:6px;font-size:14px;line-height:1.6">${p.what}</div>${p.note ? `<div class="jp" style="margin-top:6px;font-size:13.5px">${p.note}</div>` : ''}</div></div>`).join('')}</div>` : ''}`;
    if (t.done) {
        const pct = Math.round(t.score / n * 100);
        return `${back}
      <div class="page-h"><div><h1>${title}</h1><p>Result</p></div></div>
      <div class="card" style="text-align:center;padding:22px 18px">
        <div style="font-size:42px;font-weight:700">${t.score} / ${n}</div>
        <p class="sub-text" style="margin:4px 0 14px">${pct}% correct · ${pct >= 80 ? 'Great work!' : pct >= 60 ? 'Good, review the ones you missed.' : 'Review this week and try again.'}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn" onclick="gtStart(${u.no})">Try again</button><button class="btn ghost" onclick="S.gtest=null;backUnits('gram')">Back to weeks</button></div></div>
      ${u.gtest.note ? `<div class="card" style="margin-top:14px"><b>About the answer key</b><div class="sub-text" style="margin-top:4px">${u.gtest.note}</div></div>` : ''}
      ${t.wrong.length ? `<div class="section-title" style="margin-top:18px">Review your mistakes (${t.wrong.length})</div>
        <div class="list">${t.wrong.map(k => { const q = u.quiz[k]; return `<div class="row" style="align-items:flex-start"><div class="main"><b class="jp" style="font-size:15px;line-height:1.5">${q.num}. ${q.text}</b><span>Answer: <b class="jp">${q.opts[q.ans] || '-'}</b></span></div></div>`; }).join('')}</div>` : ''}`;
    }
    const q = u.quiz[t.i], known = q.ans >= 0;
    return `<button class="crumb" onclick="S.gtest=null;render()">← Exit test</button>
    <div class="page-h"><div><h1>${title}</h1><p>Question ${t.i + 1} of ${n} · score ${t.score}</p></div></div>
    <div class="bar" style="margin:0 0 14px"><i style="width:${Math.round(t.i / n * 100)}%"></i></div>
    <div class="sub-text jp" style="margin-bottom:8px;font-size:12.5px">${q.block}</div>
    ${q.passage ? `<div class="card gt-passage jp">${String(q.passage).replace(/\n/g, '<br>')}</div>` : ''}
    <div class="card quiz-q"><div class="jp" style="font-size:18px;font-weight:600;line-height:1.7">${q.text ? q.num + '. ' + q.text : '（　' + q.num + '　）'}</div></div>
    <div class="opts">${q.opts.map((o, i) => {
        let cls = 'opt jp';
        if (t.answered !== null) {
            if (i === q.ans)
                cls += ' right';
            else if (i === t.answered)
                cls += ' wrong';
        }
        return `<button class="${cls}" ${t.answered !== null ? 'disabled' : ''} onclick="gtAnswer(${i})">${o}</button>`;
    }).join('')}</div>
    ${t.answered !== null ? `<div class="card" style="margin-top:14px"><b style="color:${!known ? 'var(--muted)' : t.answered === q.ans ? 'var(--ok)' : 'var(--bad)'}">${!known ? 'No answer key for this question' : t.answered === q.ans ? 'Correct!' : 'Not quite'}</b></div>
      <div style="text-align:center;margin-top:14px"><button class="btn" onclick="gtNext()">${t.i + 1 >= n ? 'See result' : 'Next question'}</button></div>` : ''}`;
}
/* Practice set shown under the pattern list on normal days */
function gramPracticeHTML(u) {
    const pr = u.practice;
    if (!pr || !(pr.items || []).length)
        return '';
    const shown = !!S.gAns;
    return `<div class="section-title" style="margin-top:22px">Practice</div>
    <div class="list">${pr.items.map((t, i) => `<div class="row" style="align-items:flex-start"><div class="chip" style="background:var(--soft);color:var(--accent)">${i + 1}</div><div class="main"><b class="jp" style="font-size:15px;line-height:1.6">${t}</b></div></div>`).join('')}
    ${(pr.rearrange || []).map(r => `<div class="row" style="align-items:flex-start"><div class="main"><b class="jp" style="font-size:15px;line-height:1.6">${r.text}</b><span class="jp">${(r.opts || []).join('　')}</span>${shown ? `<span>Answer: <b class="jp">${r.answer}</b></span>` : ''}</div></div>`).join('')}</div>
    <div style="margin-top:10px"><button class="btn ghost small" onclick="S.gAns=!S.gAns;render()">${shown ? 'Hide answers' : 'Show answers'}</button></div>
    ${shown ? `<div class="card" style="margin-top:10px"><b>Answers</b><div class="jp" style="margin-top:6px;line-height:1.8">${pr.answers || ''}</div></div>` : ''}`;
}
const _gramPageNoData = PAGES.grammar;
PAGES.grammar = () => {
    window.__SEC = 'gram';
    try {
        const book = ensureBook('gram'), st = S.study.gram;
        if (book && st.unit != null && gramUnitsFor(book.id)) {
            const u = demoUnit(book, st.unit);
            if (u.isTest)
                return gtestPage(book, u);
            if (st.pattern === null || st.pattern === undefined)
                return _gramPageNoData() + gramPracticeHTML(u);
        }
        return _gramPageNoData();
    }
    finally {
        window.__SEC = null;
    }
};
/* ══════════ DICTIONARY (js/data/nz-dictionary.js) ══════════
   The full dictionary app: words and kanji with stroke order, favourites, recents.
   Free plan shows 20 results, Premium shows up to 150. If the file is missing, the small built-in list is used. */
window.nzDictLimit = () => S.plan === 'free' ? 20 : 150;
window.nzHostTheme = true; /* the app owns the theme (body data-theme); the dictionary just follows it */
const _dictPageSimple = PAGES.dictionary;
PAGES.dictionary = () => {
    if (window.NZ_DICT_HTML && window.nzInitDictionaryApp) {
        nzInjectDictionaryStyles();
        return NZ_DICT_HTML;
    }
    return _dictPageSimple();
};
/* ══════════ KANJI ACCESS BY PLAN (app logic; the data file stays plain data) ══════════
   Keeps the in-memory KANJI list to the levels the plan includes. */
const KANJI_TIERS = {
    free: ['N5'],
    premium: ['N5', 'N4', 'N3', 'N2', 'N1'],
    ultra: ['N5', 'N4', 'N3', 'N2', 'N1']
};
const kanjiLevelAllowed = (plan, lv) => (KANJI_TIERS[plan] || KANJI_TIERS.free).includes(lv);
const KANJI_ALL = JSON.parse(JSON.stringify(KANJI)); /* full data, copied once */
function applyKanjiAccess(plan) {
    Object.keys(KANJI_ALL).forEach(lv => { KANJI[lv] = kanjiLevelAllowed(plan, lv) ? KANJI_ALL[lv] : []; });
}
/* ══════════ PLAN GATING: Free / Premium / Ultra ══════════
   Free:    Kana, N5 full, Verb chart Core, review 10 a day, dictionary 20 results, timer and goal
   Premium: N4 to N1, full dictionary, full verb chart, unlimited review, mistake notebook, streak freeze, offline lessons
   Ultra:   Premium plus mock JLPT tests, pronunciation score, study plan, advanced stats, leaderboard, unlimited recordings
   Preview only: payment is not connected yet. */
S.billing = S.billing || 'yearly';
const TIER_NAME = { free: 'Free', premium: 'Premium', ultra: 'Ultra' };
const PRICES = { premium: { monthly: '₹199', yearly: '₹1,499' }, ultra: { monthly: '₹349', yearly: '₹2,799' } };
const TIER_ITEMS = {
    free: ['Kana (full)', 'N5 full data', 'Verb chart: Core', 'Review: 10 cards a day', 'Dictionary: 20 results', 'Study timer and daily goal'],
    premium: ['Everything in Free', 'N4 to N1 full data', 'Full dictionary', 'Full verb chart', 'Unlimited review', 'Mistake notebook', 'Streak freeze', 'Offline lessons'],
    ultra: ['Everything in Premium', 'Mock JLPT tests', 'Pronunciation score', 'Study plan for your JLPT date', 'Advanced stats', 'Leaderboard', 'Unlimited recordings']
};
const priceLine = (t) => t === 'free' ? '₹0 <span style="font-size:13px;color:var(--muted)">forever</span>'
    : S.billing === 'yearly' ? `${PRICES[t].yearly} <span style="font-size:13px;color:var(--muted)">/ year</span>`
        : `${PRICES[t].monthly} <span style="font-size:13px;color:var(--muted)">/ month</span>`;
function choosePlan(t) { S.plan = t; toast('Preview: ' + TIER_NAME[t] + ' on'); render(); }
function setBilling(b) { S.billing = b; render(); }
const planCardsHTML = (hl) => `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${['free', 'premium', 'ultra'].map(t => `
  <div class="card" style="position:relative;${hl === t ? 'border:2px solid var(--accent)' : ''}">
    ${t === 'ultra' ? '<span class="tag" style="position:absolute;top:-10px;right:14px;background:var(--accent);color:#fff">Best</span>' : ''}
    <b>${TIER_NAME[t]}</b>
    <div style="font-size:26px;font-weight:700;margin:6px 0">${priceLine(t)}</div>
    <ul style="list-style:none;font-size:13.5px;color:var(--muted);line-height:1.9;margin:10px 0 14px">${TIER_ITEMS[t].map(i => `<li>✓ ${i}</li>`).join('')}</ul>
    ${S.plan === t ? '<button class="btn ghost" style="width:100%" disabled>Current plan</button>'
    : `<button class="btn" style="width:100%" onclick="choosePlan('${t}')">${t === 'free' ? 'Switch to Free' : 'Start 7-day free trial'}</button>`}
  </div>`).join('')}</div>`;
PAGES.premium = () => `
  <div class="page-h"><div><h1>NihongoZen plans</h1><p>Start free. Go further when you are ready.</p></div></div>
  <div class="card" style="margin-bottom:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
    <div style="flex:1"><b>Current plan: ${TIER_NAME[S.plan]}</b><div class="sub-text">Paid plans start with a 7-day free trial.</div></div>
  </div>
  <div class="seg" style="max-width:360px;margin-bottom:16px">
    <button class="${S.billing === 'yearly' ? 'on' : ''}" onclick="setBilling('yearly')">Yearly (best value)</button>
    <button class="${S.billing === 'monthly' ? 'on' : ''}" onclick="setBilling('monthly')">Monthly</button>
  </div>
  ${planCardsHTML(null)}
  <p class="sub-text" style="text-align:center;margin-top:16px">Preview only. Payment is not connected yet.</p>`;
/* Locked screen with plan cards, shown instead of a page the plan does not include */
const lockedScreen = (title, need, why) => `
  <div class="page-h"><div><h1>${title}</h1><p>${why}</p></div><span class="lock-tag">${icon('lock')} ${TIER_NAME[need]}</span></div>
  <div class="empty" style="margin-bottom:18px">${icon('lock', 'xl')}<br>Level Locked. ${TIER_NAME[need]} unlocks this.</div>
  ${planCardsHTML(need)}`;
/* Level pages: N5 is free, N4 to N1 need Premium */
const LEVEL_SECTIONS = { vocab: 'Vocabulary', kanji: 'Kanji', grammar: 'Grammar', reading: 'Reading', listening: 'Listening', srs: 'Review' };
Object.keys(LEVEL_SECTIONS).forEach(sec => {
    const orig = PAGES[sec];
    if (!orig)
        return;
    PAGES[sec] = () => (!hasTier('premium') && S.level !== 'N5')
        ? lockedScreen(LEVEL_SECTIONS[sec], 'premium', `${S.level} is a Premium level`)
        : orig();
});
/* Mistake notebook: Premium */
const _mistakesPlan = PAGES.mistakes;
PAGES.mistakes = () => hasTier('premium') ? _mistakesPlan()
    : lockedScreen('Mistake notebook', 'premium', 'Review every mistake you made');
/* Mock JLPT test: Ultra */
const _mockPlan = PAGES.mock;
PAGES.mock = () => hasTier('ultra') ? _mockPlan()
    : lockedScreen('Mock JLPT test', 'ultra', 'Full mock exams with weak-area analysis');
/* Verb chart: Core is free, Intermediate and Advanced need Premium */
const _conjChartPlan = conjChart;
conjChart = () => {
    if (!hasTier('premium') && S.cTab !== 'core') {
        S.cTab = 'core';
        return `<div class="card" style="margin-bottom:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
      <div style="flex:1"><b>Intermediate and Advanced forms are Premium</b><div class="sub-text">Free includes the Core chart.</div></div>
      <button class="btn small" onclick="choosePlan('premium')">Unlock</button></div>` + _conjChartPlan();
    }
    return _conjChartPlan();
};
/* Verb flashcards: N5 is free, N4 to N1 need Premium. The conjugation chart stays free (Core). */
const _verbsPlan = PAGES.verbs;
PAGES.verbs = () => {
    if (!hasTier('premium') && S.level !== 'N5' && S.vTab !== 'chart')
        return lockedScreen('Verb flashcards', 'premium', `${S.level} is a Premium level`)
            + `<div style="text-align:center;margin-top:16px"><button class="btn ghost" onclick="S.vTab='chart';render()">Open the verb chart (free)</button></div>`;
    return _verbsPlan();
};
/* ══ ACTIVE RECALL + LEECH (weak words) ══ */
S.lapses = S.lapses || {};
SAVE_KEYS.push('lapses');
const LEECH_AT = 1;
const _srsGradeBase = srsGrade;
srsGrade = function (c, q) {
    const k = cardKey(c);
    if (q < 3)
        S.lapses[k] = (S.lapses[k] || 0) + 1;
    else if (q >= 4 && S.lapses[k])
        S.lapses[k]--;
    return _srsGradeBase(c, q);
};
const RC = { card: null, result: null, weak: false, level: null };
const leeches = () => (VOCAB[S.level] || []).filter(c => (S.lapses[cardKey(c)] || 0) >= LEECH_AT);
const norm = t => String(t || '').toLowerCase().replace(/\(.*?\)|（.*?）/g, '').replace(/^(to|a|an|the) /, '').replace(/[\s.!?~〜。-]/g, '');
function rcNext() {
    const due = dueCards(), pool = RC.weak ? leeches() : (due.length ? due : VOCAB[S.level] || []);
    const rest = pool.length > 1 ? pool.filter(c => !RC.card || c.jp !== RC.card.jp) : pool;
    RC.card = rest[Math.floor(Math.random() * Math.min(rest.length, 10))] || null;
    RC.result = null;
    RC.level = S.level;
}
function rcCheck(giveUp) {
    if (!RC.card || RC.result)
        return;
    const c = RC.card, typed = norm((document.getElementById('rcIn') || {}).value);
    if (!giveUp && !typed)
        return toast('Type an answer first');
    const answers = [c.jp, c.kana, c.r, ...String(c.en).split(/[,;\/]/)].map(norm).filter(Boolean);
    const ok = !giveUp && answers.includes(typed);
    RC.result = ok ? 'ok' : 'no';
    srsGrade(c, ok ? 4 : 1);
    if (!ok && !S.mistakes.some(m => m.jp === c.jp))
        S.mistakes.unshift({ jp: c.jp, r: c.kana || c.r || '', en: c.en, src: 'Recall' });
    S.done = Math.min(S.goal, S.done + 1);
    render();
}
function rcOpen(weak) { RC.weak = weak; RC.card = null; S.section = 'recall'; render(); }
PAGES.recall = () => {
    if (S.plan === 'free' && S.level !== 'N5')
        return `<div class="empty">Active recall for ${S.level} is Premium.<br><button class="btn" onclick="go('premium')">See plans</button></div>`;
    if (!RC.card || RC.level !== S.level)
        rcNext();
    const n = leeches().length, c = RC.card;
    const tabs = `<div class="controls" style="justify-content:flex-start;margin:0 0 14px">
    <button class="btn small ${RC.weak ? 'ghost' : ''}" onclick="rcOpen(false)">All words</button>
    <button class="btn small ${RC.weak ? '' : 'ghost'}" onclick="rcOpen(true)">Weak words (${n})</button></div>`;
    const head = `<div class="page-h"><div><h1>Active recall</h1><p>${S.level} · Think first, then type the reading or meaning.</p></div></div>${tabs}`;
    if (!c)
        return head + `<div class="empty">${RC.weak ? 'No weak words yet. A word you miss appears here until you answer it correctly.' : 'No words for this level yet.'}</div>`;
    return head + `<div class="card" style="text-align:center;padding:26px 18px">
    <div class="jp" style="font-size:48px;font-weight:700">${c.jp}</div>
    ${RC.result ? `<p style="margin:12px 0;font-weight:700;color:${RC.result === 'ok' ? 'var(--ok)' : 'var(--bad)'}">${RC.result === 'ok' ? 'Correct' : 'Not yet'}</p>
      <p>${c.kana || c.r || ''} · ${c.en}</p>
      <div class="controls"><button class="btn ghost" onclick="speak(RC.card.kana || RC.card.jp)">Hear</button><button class="btn" onclick="rcNext();render()">Next →</button></div>`
        : `<input id="rcIn" class="search" style="margin:16px 0 0" autocomplete="off" placeholder="Reading or meaning" onkeydown="if(event.key==='Enter')rcCheck(false)">
      <div class="controls"><button class="btn ghost" onclick="rcCheck(true)">I don't know</button><button class="btn" onclick="rcCheck(false)">Check</button></div>`}
  </div>`;
};
const _srsPage = PAGES.srs;
PAGES.srs = () => `<div class="controls" style="justify-content:flex-start;margin:0 0 14px"><button class="btn ghost small" onclick="rcOpen(false)">Type the answer</button><button class="btn ghost small" onclick="rcOpen(true)">Weak words (${leeches().length})</button></div>` + _srsPage();
document.querySelector('.drawer [data-go="mistakes"]')?.insertAdjacentHTML('afterend', '<button class="nav" onclick="toggleDrawer(false);rcOpen(false)"><span class="g">思</span>Active recall</button>');
/* ══ LAYOUT FIX: examples without a photo use the full width ══ */
document.head.insertAdjacentHTML('beforeend', '<style>.example.nophoto{display:flex;align-items:flex-start;gap:12px}.example.nophoto .example-text{flex:1;min-width:0}.example.nophoto .spk{flex-shrink:0}</style>');
/* ══ QUICK DRILL: see → pick meaning → pick Japanese; misses return soon ══ */
const DR = { q: [], total: 0, pick: null, opts: [] };
function drillPool() {
    const V = VOCAB[S.level] || [], wrong = new Set(S.mistakes.map(m => m.jp));
    return V.filter(c => (S.lapses[cardKey(c)] || 0) >= LEECH_AT || wrong.has(c.jp)).filter((c, i, a) => a.findIndex(x => x.jp === c.jp) === i).slice(0, 8);
}
function drillOptions() {
    DR.pick = null;
    const t = DR.q[0];
    if (!t || t.step === 0)
        return;
    const val = c => t.step === 1 ? c.en : c.jp;
    const others = [...new Set((VOCAB[S.level] || []).map(val))].filter(v => v !== val(t.c)).sort(() => Math.random() - .5).slice(0, 3);
    DR.opts = [val(t.c), ...others].sort(() => Math.random() - .5);
}
function startDrill() { DR.q = drillPool().map(c => ({ c, step: 0 })); DR.total = DR.q.length; S.section = 'drill'; drillOptions(); render(); }
function drillStudy() { const t = DR.q.shift(); t.step = 1; DR.q.splice(Math.min(2, DR.q.length), 0, t); drillOptions(); render(); }
function drillPick(i) {
    if (DR.pick !== null)
        return;
    const t = DR.q[0], ok = DR.opts[i] === (t.step === 1 ? t.c.en : t.c.jp);
    DR.pick = i;
    if (!ok)
        srsGrade(t.c, 1);
    render();
    setTimeout(() => {
        if (DR.q[0] !== t)
            return;
        DR.q.shift();
        if (!ok) {
            t.step = 0;
            DR.q.splice(Math.min(2, DR.q.length), 0, t);
        }
        else if (t.step === 1) {
            t.step = 2;
            DR.q.splice(Math.min(3, DR.q.length), 0, t);
        }
        else
            S.done = Math.min(S.goal, S.done + 1);
        drillOptions();
        if (S.section === 'drill')
            render();
    }, ok ? 600 : 1500);
}
PAGES.drill = () => {
    const t = DR.q[0], head = `<div class="page-h"><div><h1>Quick drill</h1><p>${DR.total ? (DR.total - DR.q.length) + ' of ' + DR.total + ' words mastered' : 'Revise your weak words'}</p></div></div>`;
    if (!t)
        return head + `<div class="empty">${DR.total ? 'All done. Come back tomorrow to check you still remember them.' : 'No weak or missed words at this level yet.'}</div>`;
    const reading = t.c.kana || t.c.r || '';
    if (t.step === 0)
        return head + `<div class="card" style="text-align:center"><div class="jp" style="font-size:46px">${t.c.jp}</div><p>${reading}</p><p style="font-size:20px;font-weight:700;margin:10px 0">${t.c.en}</p>
    <p class="sub-text">Say it aloud and picture it.</p><div class="controls"><button class="btn ghost" onclick="speak(DR.q[0].c.kana||DR.q[0].c.jp)">Hear</button><button class="btn" onclick="drillStudy()">I've got it →</button></div></div>`;
    const right = t.step === 1 ? t.c.en : t.c.jp;
    return head + `<div class="card" style="text-align:center"><p class="sub-text">${t.step === 1 ? 'What does it mean?' : 'Which is the Japanese?'}</p><div class="${t.step === 1 ? 'jp' : ''}" style="font-size:${t.step === 1 ? 44 : 24}px">${t.step === 1 ? t.c.jp : t.c.en}</div></div>
    <div class="list" style="margin-top:12px">${DR.opts.map((o, i) => `<button class="opt" style="${DR.pick === null ? '' : o === right ? 'border-color:var(--ok);border-width:3px' : i === DR.pick ? 'border-color:var(--bad);border-width:3px' : ''}" onclick="drillPick(${i})">${o}</button>`).join('')}</div>`;
};
['recall', 'mistakes'].forEach(k => { const base = PAGES[k]; PAGES[k] = () => `<div style="margin-bottom:14px"><button class="btn" onclick="startDrill()">Quick drill weak words</button></div>` + base(); });
const FORM_RULES = { "core": [["Dictionary form (辞書形)", "Already the base form. Ends in a う-row sound (く, ぐ, す, つ, う, ぬ, ぶ, む, る). Example: kiku, nomu, kau.", "Base form ends in -eru or -iru. Drop る to get the stem (tabe-, mi-).", "Memorise: suru (する), kuru (くる)."], ["Nai form (ない形)", "Change the last sound to the あ-row, then add ない. く→か: kikanai. む→ま: nomanai. う→わ: kawanai.", "Drop る, add ない. taberu → tabe + nai = tabenai.", "suru → shinai. kuru → konai."], ["Te form (て形)", "Depends on the ending: く→いて (kiku → kiite). ぐ→いで (oyogu → oyoide). す→して (hanasu → hanashite). つ・う・る→って (matsu → matte, kau → katte). ぬ・ぶ・む→んで (shinu → shinde, asobu → asonde, nomu → nonde). Exception: 行く → 行って.", "Drop る, add て. taberu → tabete.", "suru → shite. kuru → kite."], ["Ta form (た形)", "Same as te-form, but て becomes た and で becomes だ. kiku → kiita. nomu → nonda. matsu → matta.", "Drop る, add た. taberu → tabeta.", "suru → shita. kuru → kita."], ["Polite form (丁寧語)", "Change the last sound to the い-row, then add ます. kiku → kiki + masu. nomu → nomi + masu.", "Drop る, add ます. taberu → tabemasu.", "suru → shimasu. kuru → kimasu."], ["Tai form (たい形)", "Use the polite stem (い-row) and add たい. kiku → kikitai.", "Drop る, add たい. taberu → tabetai.", "suru → shitai. kuru → kitai."], ["Te-iru form (ている)", "Te-form + いる. kiite + iru = kiiteiru (doing now, or a habit).", "Te-form + いる. tabete + iru = tabeteiru.", "shite + iru = shiteiru. kite + iru = kiteiru."]], "mid": [["Potential (可能形)", "Change the last sound to the え-row, then add る. kiku → kikeru (can listen).", "Drop る, add られる. taberu → taberareru (can eat).", "suru → dekiru (a different word). kuru → korareru."], ["Volitional (意向形)", "Change the last sound to the お-row, then add う. kiku → kikou (let's listen).", "Drop る, add よう. taberu → tabeyou (let's eat).", "suru → shiyou. kuru → koyou."], ["Conditional ~eba (〜ば)", "Change to the え-row, then add ば. kiku → kikeba.", "Drop る, add れば. taberu → tabereba.", "suru → sureba. kuru → kureba."], ["Conditional ~tara (〜たら)", "Use the ta-form, then add ら. kiita → kiitara.", "Ta-form + ら. tabeta → tabetara.", "shita → shitara. kita → kitara."], ["Nara ~なら", "Dictionary form + なら. kiku nara (if you listen / as for listening).", "Dictionary form + なら. taberu nara.", "suru nara. kuru nara."], ["Tari ~たり", "Ta-form + り, for examples. kiitari.", "Ta-form + り. tabetari.", "shitari. kitari."], ["Nakereba ~なければ", "Take the nai-form, drop い, add ければ. kikanai → kikanakereba (must listen).", "tabenai → tabenakereba (must eat).", "shinai → shinakereba. konai → konakereba."], ["Prohibitive (禁止形)", "Dictionary form + な, to say don't. kiku na.", "Dictionary form + な. taberu na.", "suru na. kuru na."], ["Imperative (命令形)", "Change to the え-row. kiku → kike (listen!).", "Drop る, add ろ. taberu → tabero (eat!).", "shiro. koi."]], "adv": [["Passive (受身形)", "Change to the あ-row, then add れる. kiku → kikareru (be listened to).", "Drop る, add られる. taberu → taberareru.", "sareru. korareru."], ["Causative (使役形)", "Change to the あ-row, then add せる. kiku → kikaseru (make someone listen).", "Drop る, add させる. taberu → tabesaseru.", "saseru. kosaseru."], ["Causative-passive", "Causative form, drop る, add られる. kikaseru → kikaserareru (forced to listen).", "tabesaseru → tabesaserareru.", "saserareru. kosaserareru."], ["Honorific (尊敬語)", "お + polite stem + になる. okiki ni naru (respectful: listen).", "お + stem + になる. otabe ni naru.", "Special words: nasaru (する), irassharu (くる)."], ["Humble (謙譲語)", "Special words, not rule-based. ukagau (聞く).", "itadaku (食べる, もらう).", "itasu (する). mairu (くる)."]] };
/* ══ v15: example layout, conjugation rules, swipe revision deck ══ */
document.head.insertAdjacentHTML('beforeend', '<style id="v15-css">' + "\n.example,.example.nophoto{display:flex!important;grid-template-columns:none!important;align-items:flex-start;gap:12px}\n.example .example-text{flex:1 1 auto!important;min-width:0;width:auto}\n.example .example-jp,.example .example-en,.example .example-ro{white-space:normal;word-break:keep-all;overflow-wrap:anywhere}\n.example .spk{flex-shrink:0}\n.conj-tag{display:block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--fg-muted);margin-bottom:2px}\n.rule-box{margin-top:6px}\n.rule-box details{border:1px solid var(--line);border-radius:14px;margin-bottom:8px;background:var(--card);overflow:hidden}\n.rule-box summary{cursor:pointer;padding:12px 14px;font-weight:700;list-style:none}\n.rule-box summary::-webkit-details-marker{display:none}\n.rule-box .rb{padding:0 14px 12px;font-size:14px;line-height:1.6}\n.rule-box .rg{display:block;margin-top:8px}\n.rule-box .rg b{display:inline-block;min-width:74px}\n.rule-box .g1 b{color:#3E8E5E}.rule-box .g2 b{color:#B54A7E}.rule-box .g3 b{color:#B56A1B}\n.deck-wrap{max-width:420px;margin:0 auto;touch-action:pan-y;user-select:none}\n.deck-card{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:26px 20px;min-height:260px;text-align:center;box-shadow:var(--shadow);cursor:grab;transition:transform .2s,opacity .2s;position:relative}\n.deck-hint{display:flex;justify-content:space-between;font-size:13px;color:var(--fg-muted);margin:12px 4px 0}\n.deck-hint b.k{color:var(--ok)}.deck-hint b.r{color:var(--bad)}\n.deck-tag{position:absolute;top:14px;font-weight:800;font-size:15px;padding:4px 10px;border-radius:10px;opacity:0}\n.deck-tag.k{left:14px;background:var(--success-dim);color:var(--ok)}\n.deck-tag.r{right:14px;background:var(--danger-dim);color:var(--bad)}\n" + '</style>');
/* Conjugation: rule-by-rule explanation for every form in the active tab */
const _conjChartV15 = conjChart;
conjChart = function () {
    const rows = FORM_RULES[S.cTab] || [];
    const box = `<div class="rule-box"><div class="section-title">How each form changes</div>
    <p class="sub-text" style="margin:0 0 10px">Tap a form to see the rule for each group. Examples: kiku (Group 1), taberu (Group 2), suru and kuru (Group 3).</p>
    ${rows.map(([name, g1, g2, g3]) => `<details><summary>${name}</summary>
      <div class="rb">
        <span class="rg g1"><b>Group 1</b>${g1}</span>
        <span class="rg g2"><b>Group 2</b>${g2}</span>
        <span class="rg g3"><b>Group 3</b>${g3}</span>
      </div></details>`).join('')}</div>`;
    return _conjChartV15() + box;
};
/* Mistake notebook as a swipe deck: right = I know it, left = review again */
S.deckFlip = !!S.deckFlip;
S.deckKnown = S.deckKnown || 0;
function deckNext(known) {
    if (!S.mistakes.length)
        return;
    const it = S.mistakes.shift();
    if (known) {
        S.clearedMistakes = (S.clearedMistakes || 0) + 1;
        S.deckKnown++;
        S.done = Math.min(S.goal, S.done + 1);
    }
    else {
        S.mistakes.push(it);
    }
    S.deckFlip = false;
    render();
}
function setupDeck() {
    const c = document.getElementById('deckCard');
    if (!c)
        return;
    let x0 = 0, dx = 0, drag = false, moved = false;
    const tagK = c.querySelector('.deck-tag.k'), tagR = c.querySelector('.deck-tag.r');
    c.onpointerdown = (e) => { drag = true; moved = false; x0 = e.clientX; dx = 0; try {
        c.setPointerCapture(e.pointerId);
    }
    catch (_) { } };
    c.onpointermove = (e) => {
        if (!drag)
            return;
        dx = e.clientX - x0;
        if (Math.abs(dx) > 6)
            moved = true;
        c.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 22) + 'deg)';
        if (tagK)
            tagK.style.opacity = Math.max(0, Math.min(1, dx / 90));
        if (tagR)
            tagR.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    };
    const end = () => {
        if (!drag)
            return;
        drag = false;
        if (dx > 90) {
            c.style.transform = 'translateX(600px) rotate(20deg)';
            c.style.opacity = '0';
            setTimeout(() => deckNext(true), 180);
        }
        else if (dx < -90) {
            c.style.transform = 'translateX(-600px) rotate(-20deg)';
            c.style.opacity = '0';
            setTimeout(() => deckNext(false), 180);
        }
        else {
            c.style.transform = '';
            if (tagK)
                tagK.style.opacity = 0;
            if (tagR)
                tagR.style.opacity = 0;
        }
        if (moved)
            c.dataset.justDragged = '1';
    };
    c.onpointerup = end;
    c.onpointercancel = end;
    c.onclick = () => { if (c.dataset.justDragged) {
        delete c.dataset.justDragged;
        return;
    } S.deckFlip = !S.deckFlip; render(); };
}
PAGES.mistakes = (function (prev) {
    return () => {
        if (!hasTier('premium'))
            return prev();
        if (!S.mistakes.length)
            return `<div class="page-h"><div><h1>Mistake notebook</h1><p>Nothing to revise. Great work!</p></div></div>
    <div class="empty">${S.deckKnown ? S.deckKnown + ' words learned in this session.' : 'Words you get wrong in quizzes and reviews appear here.'}</div>`;
        const it = S.mistakes[0];
        return `<div class="page-h"><div><h1>Mistake notebook</h1><p>${S.mistakes.length} to revise · ${S.deckKnown} learned this session</p></div></div>
    <div class="deck-wrap">
      <div id="deckCard" class="deck-card" role="button" aria-label="Tap to reveal, swipe right if you know it, left to review again">
        <span class="deck-tag k">KNOW</span><span class="deck-tag r">AGAIN</span>
        <div class="jp" style="font-size:44px;font-weight:700;margin-top:14px">${it.jp}</div>
        ${it.r ? `<div class="sub-text" style="margin-top:6px">${it.r}</div>` : ''}
        <div style="margin-top:18px;min-height:56px;font-size:18px;font-weight:600;color:${S.deckFlip ? 'var(--fg)' : 'var(--fg-subtle)'}">${S.deckFlip ? it.en : 'Tap to reveal the meaning'}</div>
        <div class="sub-text" style="margin-top:16px">${it.src || 'Quiz'}</div>
      </div>
      <div class="deck-hint"><span><b class="r">← Review again</b></span><span><b class="k">Know it →</b></span></div>
      <div class="controls" style="margin-top:14px">
        <button class="btn ghost" onclick="deckNext(false)">Review again</button>
        <button class="btn ghost" onclick="speak(S.mistakes[0].r || S.mistakes[0].jp)">Hear</button>
        <button class="btn" onclick="deckNext(true)">I know it</button>
      </div>
      <p class="sub-text" style="text-align:center;margin-top:10px">Swipe right if you know the word. Swipe left to see it again later.</p>
    </div>`;
    };
})(PAGES.mistakes);
const _renderV15 = render;
render = function () { const o = _renderV15(); if (S.section === 'mistakes')
    setupDeck(); return o; };
/* ══════════ MOCK JLPT TEST (Ultra) ══════════
   Uses window.MOCK_TESTS (see js/data/mock-tests.js). Looks and behaves like the rest of the app.
   ═══════════════════════════════════════════════════════════════════════ */
S.mk = S.mk || { active: false, done: false };
S.mkHistory = S.mkHistory || [];
SAVE_KEYS.push('mk', 'mkHistory');
let mkIv = null;
const MK_SEC_NAME = { vocab: 'Vocabulary', grammar: 'Grammar', reading: 'Reading', listening: 'Listening' };
const mkTests = () => (window.MOCK_TESTS && window.MOCK_TESTS[S.level]) || [];
const mkTest = () => mkTests().find(t => t.id === S.mk.testId) || mkTests()[0];
const mkSec = () => mkTest().sections[S.mk.secIdx];
const mkQ = () => mkSec().questions[S.mk.qIdx];
const mkKey = (q) => q.uid;
function mkStart(testId, wrongOnly) {
    const t = mkTests().find(x => x.id === testId) || mkTests()[0];
    let sections = t.sections;
    if (wrongOnly) {
        const wrong = new Set(wrongOnly);
        sections = t.sections.map(s => ({ ...s, questions: s.questions.filter(q => wrong.has(q.uid)) })).filter(s => s.questions.length);
        if (!sections.length)
            return toast('No wrong answers to retry');
    }
    S.mk = { testId: t.id, secIdx: 0, qIdx: 0, ans: {}, flags: {}, left: sections[0].time * 60, active: true, done: false, sections, wrongOnly: !!wrongOnly };
    mkTickStart();
    render();
}
function mkTickStart() {
    clearInterval(mkIv);
    mkIv = setInterval(() => {
        if (!S.mk.active || S.mk.done) {
            clearInterval(mkIv);
            return;
        }
        S.mk.left--;
        const el = document.getElementById('mkTimer');
        if (el)
            el.textContent = fmtTime(Math.max(0, S.mk.left));
        if (S.mk.left <= 0) {
            toast('Time is up for this section');
            mkNextSec();
        }
    }, 1000);
}
function mkSectionsList() { return S.mk.sections || mkTest().sections; }
function mkNextSec() {
    const list = mkSectionsList();
    if (S.mk.secIdx < list.length - 1) {
        S.mk.secIdx++;
        S.mk.qIdx = 0;
        S.mk.left = list[S.mk.secIdx].time * 60;
        render();
    }
    else
        mkFinish();
}
function mkAnswer(i) { if (!S.mk.active)
    return; S.mk.ans[mkKey(mkQ())] = i; render(); }
function mkGo(d) { const n = mkSec().questions.length; S.mk.qIdx = Math.max(0, Math.min(n - 1, S.mk.qIdx + d)); render(); }
function mkJump(i) { S.mk.qIdx = i; render(); }
function mkFlag() { const k = mkKey(mkQ()); S.mk.flags[k] = !S.mk.flags[k]; render(); }
function mkQuit() { if (confirm('Leave this test? Your answers are not saved.')) {
    clearInterval(mkIv);
    S.mk = { active: false, done: false };
    render();
} }
function mkScores(list) {
    const out = {};
    let tc = 0, tt = 0;
    const wrong = [];
    list.forEach(s => {
        let c = 0;
        s.questions.forEach(q => { const k = q.uid; if (S.mk.ans[k] === q.answer - 1)
            c++;
        else
            wrong.push(k); });
        out[s.key] = { correct: c, total: s.questions.length, pct: s.questions.length ? Math.round(c / s.questions.length * 100) : 0 };
        tc += c;
        tt += s.questions.length;
    });
    return { sections: out, correct: tc, total: tt, pct: tt ? Math.round(tc / tt * 100) : 0, wrong };
}
function mkFinish() {
    clearInterval(mkIv);
    const r = mkScores(mkSectionsList());
    S.mk.done = true;
    S.mk.active = false;
    S.mk.result = r;
    S.mkHistory.unshift({ id: S.mk.testId, when: new Date().toISOString().slice(0, 10), total: r.pct, sections: Object.fromEntries(Object.entries(r.sections).map(([k, v]) => [k, v.pct])), wrong: r.wrong });
    S.mkHistory = S.mkHistory.slice(0, 30);
    S.done = Math.min(S.goal, S.done + 5);
    render();
}
function mkReset() { S.mk = { active: false, done: false }; render(); }
function mkIntro() {
    const tests = mkTests();
    if (!tests.length)
        return `<div class="empty">${S.level} mock tests are being prepared. Check back soon.</div>`;
    return tests.map(t => `<div class="card" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div><b>${t.title}</b><div class="sub-text">${t.sections.map(s => MK_SEC_NAME[s.key] + ' ' + s.time + ' min').join(' · ')} · ${t.sections.reduce((a, s) => a + s.questions.length, 0)} questions ${t.note ? `<div class="sub-text" style="color:var(--fg-subtle)">${t.note}</div>` : ''}</div></div>
        <button class="btn" onclick="mkStart('${t.id}')">Start test</button></div></div>`).join('') +
        (S.mkHistory.length ? `<div class="section-title">Your attempts</div><div class="list">${S.mkHistory.slice(0, 8).map(h => `
      <div class="row"><div class="chip">${h.total}%</div><div class="main"><b>${h.id.toUpperCase()}</b><span>${h.when}</span></div>
        <span class="tag">${Object.entries(h.sections).map(([k, v]) => MK_SEC_NAME[k].slice(0, 3) + ' ' + v + '%').join(' · ')}</span></div>`).join('')}</div>` : '');
}
function mkRunner() {
    const sec = mkSec(), q = mkQ(), list = mkSectionsList(), n = sec.questions.length;
    const answered = sec.questions.filter(x => S.mk.ans[x.uid] !== undefined).length;
    const k = mkKey(q), chosen = S.mk.ans[k], flagged = !!S.mk.flags[k];
    const pct = Math.round(answered / n * 100);
    const passage = q.passage ? `<div class="card" style="margin-bottom:12px;font-size:15px;line-height:1.8"><div class="sub-text" style="margin-bottom:6px">Read the passage</div><div class="jp">${q.passage}</div></div>` : '';
    const ctx = q.context ? `<div class="sub-text" style="margin-bottom:8px">${q.context}</div>` : '';
    return `<div class="page-h"><div><h1>${MK_SEC_NAME[sec.key]} <span class="pill">${S.level}</span></h1><p>Section ${S.mk.secIdx + 1} of ${list.length} · Question ${S.mk.qIdx + 1} of ${n}</p></div>
      <div class="stat" style="min-width:110px;padding:8px 12px"><span class="timer" id="mkTimer" style="font-weight:700">${fmtTime(Math.max(0, S.mk.left))}</span><span>section time</span></div></div>
    <div class="bar" style="margin-bottom:12px"><i style="width:${pct}%"></i></div>
    ${sec.questions[0].instruction ? `<div class="sub-text" style="margin-bottom:12px">${q.instruction || sec.questions[0].instruction}</div>` : ''}
    ${passage}
    <div class="card quiz-q" style="text-align:left">${ctx}<div class="jp" style="font-size:19px;line-height:1.8">${q.text || ''}</div>${q.question ? `<div class="jp" style="margin-top:12px;font-weight:700">${q.question}</div>` : ''}${q.imageOnly ? '<div class="sub-text" style="margin-top:10px">Audio and pictures are not in this preview.</div>' : ''}</div>
    <div class="opts">${q.options.map((o, i) => `<button class="opt jp ${chosen === i ? 'on' : ''}" style="${chosen === i ? 'border-color:var(--primary);background:var(--primary-dim)' : ''}" onclick="mkAnswer(${i})">${i + 1}. ${o}</button>`).join('')}</div>
    <div class="controls" style="justify-content:space-between;margin-top:16px">
      <button class="btn ghost small" onclick="mkGo(-1)" ${S.mk.qIdx === 0 ? 'disabled' : ''}>← Prev</button>
      <button class="btn ghost small" onclick="mkFlag()">${flagged ? 'Unflag' : 'Flag'}</button>
      <button class="btn small" onclick="mkGo(1)" ${S.mk.qIdx >= n - 1 ? 'disabled' : ''}>Next →</button></div>
    <div class="controls" style="justify-content:flex-start;margin-top:14px;gap:6px">${sec.questions.map((x, i) => {
        const kk = x.uid, a = S.mk.ans[kk] !== undefined, f = !!S.mk.flags[kk];
        return `<button class="btn small ${i === S.mk.qIdx ? '' : 'ghost'}" style="min-width:38px;padding:6px 8px;${f ? 'border-color:var(--gold)' : ''}${a && i !== S.mk.qIdx ? 'opacity:.75' : ''}" onclick="mkJump(${i})">${x.num}</button>`;
    }).join('')}</div>
    <div class="controls" style="justify-content:space-between;margin-top:18px">
      <button class="btn ghost small" onclick="mkQuit()">Quit</button>
      <button class="btn" onclick="if(confirm('Finish this section now?'))mkNextSec()">${S.mk.secIdx < list.length - 1 ? 'Finish section →' : 'Submit test'}</button></div>`;
}
function mkResult() {
    const r = S.mk.result, list = mkSectionsList(), t = mkTest();
    const weakKey = Object.entries(r.sections).sort((a, b) => a[1].pct - b[1].pct)[0];
    const bars = list.map(s => { const v = r.sections[s.key]; return `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:14px"><b>${MK_SEC_NAME[s.key]}</b><span>${v.correct}/${v.total} · ${v.pct}%</span></div><div class="bar" style="margin:6px 0 0"><i style="width:${v.pct}%"></i></div></div>`; }).join('');
    const wrongLines = mkRemainingWrong();
    return `<div class="page-h"><div><h1>Result · ${r.pct}%</h1><p>${r.correct} of ${r.total} correct${S.mk.wrongOnly ? ' (retry)' : ''}</p></div></div>
    <div class="card" style="margin-bottom:14px"><div class="section-title" style="margin-top:0">Section scores</div>${bars}</div>
    ${hasTier('ultra') ? `<div class="card" style="margin-bottom:14px"><b>Weak-area analysis</b>
        <p class="sub-text" style="font-size:14px;margin-top:6px">Your weakest section is <b>${MK_SEC_NAME[weakKey[0]]}</b> at ${weakKey[1].pct}%. Spend your next study session there. Retry only the questions you missed to lock them in.</p>
        <div class="controls" style="justify-content:flex-start"><button class="btn small" onclick="go('${CAT_PAGE[weakKey[0]] || 'grammar'}')">Open ${MK_SEC_NAME[weakKey[0]]}</button>
        ${wrongLines.length ? `<button class="btn ghost small" onclick="mkRetry()">Retry ${wrongLines.length} wrong</button>` : ''}</div></div>
      <div class="section-title">Review your answers</div>
      <div class="list">${list.flatMap(s => s.questions.map(q => {
        const k = q.uid, picked = S.mk.ans[k], ok = picked === q.answer - 1;
        return `<div class="row" style="align-items:flex-start"><div class="chip" style="background:${ok ? 'var(--success-dim)' : 'var(--danger-dim)'};color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? '✓' : '✗'}</div>
          <div class="main"><b class="jp" style="font-size:15px">${(q.text || '').slice(0, 90)}${(q.text || '').length > 90 ? '…' : ''}</b>
          <span>${picked === undefined ? 'Not answered' : 'Your answer: ' + (picked + 1) + '. ' + (q.options[picked] || '')} · Correct: ${q.answer}. ${(q.options[q.answer - 1] || '')}</span></div></div>`;
    })).join('')}</div>`
        : `<div class="card" style="margin-bottom:14px;text-align:center"><b>Want the full review?</b><p class="sub-text" style="margin:6px 0 12px">Ultra shows every answer, your weak area, and a retry of only the questions you missed.</p><button class="btn" onclick="go('premium')">See Ultra</button></div>`}
    <div class="controls" style="margin-top:16px"><button class="btn" onclick="mkReset()">Back to tests</button></div>`;
}
function mkRemainingWrong() { return S.mk.result ? S.mk.result.wrong : []; }
function mkRetry() { const w = S.mk.result.wrong, id = S.mk.testId; mkStart(id, w); }
PAGES.mock = () => {
    if (!hasTier('ultra'))
        return `<div class="page-h"><div><h1>Mock JLPT test</h1><p>Ultra feature</p></div><span class="lock-tag">${icon('lock')} Ultra</span></div>
    <div class="card" style="text-align:center;padding:30px"><div>${icon('lock', 'xl')}</div><h2 style="margin:10px 0 6px">Unlock full mock tests</h2>
    <p class="sub-text" style="font-size:14px">Timed sections, every answer reviewed, weak-area analysis and retry of missed questions.</p>
    <button class="btn" onclick="go('premium')">See Ultra</button></div>`;
    if (S.mk.done)
        return mkResult();
    if (S.mk.active)
        return mkRunner();
    return `<div class="page-h"><div><h1>Mock JLPT test <span class="pill">${S.level}</span></h1><p>Timed like the real exam. Sections run on their own clocks.</p></div></div>` + mkIntro();
};
/* Mock lab state */
S.mockHist = S.mockHist || [];
S.mockLab = S.mockLab || {};
S.mockDraft = S.mockDraft || null;
if (typeof SAVE_KEYS !== 'undefined' && SAVE_KEYS.indexOf('mockHist') < 0)
    SAVE_KEYS.push('mockHist', 'mockLab');
/* ══════════ MOCK LAB (from the updated project) ══════════ */
const ML_TEST1 = {
    vocab: {
        title: '言語知識（文字・語彙）', time: 20,
        sections: [
            { id: 'v1', label: 'もんだい1', instruction: '＿＿＿の ことばは ひらがなで どう かきますか。1・2・3・4から いちばん いい ものを ひとつ えらんでください。',
                questions: [
                    { num: 1, text: '先週　デパートに　かいものに　いきました。', options: ['せんしゅ', 'せんしゅう', 'ぜんしゅ', 'ぜんしゅう'], answer: 2 },
                    { num: 2, text: 'ごはんの　後で　さんぽします。', options: ['つぎ', 'うしろ', 'まえ', 'あと'], answer: 4 },
                    { num: 3, text: 'もう　いちど　言って　ください。', options: ['いって', 'きって', 'まって', 'たって'], answer: 1 },
                    { num: 4, text: 'ちかくに　山が　あります。', options: ['かわ', 'やま', 'いけ', 'うみ'], answer: 2 },
                    { num: 5, text: 'この　ホテルは　へやが　多いです。', options: ['すくない', 'おおい', 'せまい', 'ひろい'], answer: 2 },
                    { num: 6, text: 'ともだちと　いっしょに　学校に　いきます。', options: ['がこう', 'がこお', 'がっこう', 'がっこお'], answer: 3 },
                    { num: 7, text: 'えんぴつが　六本　あります。', options: ['ろくぼん', 'ろくぽん', 'ろっぼん', 'ろっぽん'], answer: 4 },
                    { num: 8, text: 'この　新聞は　いくらですか。', options: ['しんむん', 'しんぶん', 'しむん', 'しぶん'], answer: 2 },
                    { num: 9, text: 'この　カメラは　安いです。', options: ['たかい', 'やすい', 'おもい', 'かるい'], answer: 2 },
                    { num: 10, text: 'かさは　外に　あります。', options: ['いえ', 'なか', 'そと', 'にわ'], answer: 3 },
                ] },
            { id: 'v2', label: 'もんだい2', instruction: '＿＿＿の ことばは どう かきますか。1・2・3・4から いちばん いい ものを ひとつ えらんでください。',
                questions: [
                    { num: 11, text: 'けさ　しゃわーを　あびました。', options: ['シャワー', 'シャウー', 'ツャワー', 'ツァウー'], answer: 1 },
                    { num: 12, text: 'コーヒーを　のみました。', options: ['飯みました', '飲みました', '餃みました', '飮みました'], answer: 2 },
                    { num: 13, text: 'あたらしい　くるまを　かいました。', options: ['東', '軍', '車', '東'], answer: 3 },
                    { num: 14, text: 'この　ぼうしは　1000えんです。', options: ['1000内', '1000用', '1000冊', '1000円'], answer: 4 },
                    { num: 15, text: 'しゅくだいが　はんぶん　おわりました。', options: ['羊分', '判分', '洋分', '半分'], answer: 4 },
                    { num: 16, text: 'わたしの　うちに　きませんか。', options: ['来ませんか', '釆ませんか', '木ませんか', '未ませんか'], answer: 1 },
                    { num: 17, text: 'きのう　たなかさんと　あいました。', options: ['見いました', '書いました', '会いました', '話いました'], answer: 3 },
                    { num: 18, text: 'いもうとと　おなじ　ふくを　かいました。', options: ['同じ', '回じ', '固じ', '司じ'], answer: 1 },
                ] },
            { id: 'v3', label: 'もんだい3', instruction: '（　　）に なにを いれますか。1・2・3・4から いちばん いい ものを ひとつ えらんでください。',
                questions: [
                    { num: 19, text: 'わたしの　へやは　この（　　）の　2かいです。', options: ['エレベーター', 'プール', 'エアコン', 'アパート'], answer: 4 },
                    { num: 20, text: 'さとうさんは　ギターを　じょうずに（　　）。', options: ['うたいます', 'ききます', 'ひきます', 'あそびます'], answer: 3 },
                    { num: 21, text: 'テーブルに　おさらと　はしを（　　）ください。', options: ['ならべて', 'とって', 'たべて', 'あらって'], answer: 1 },
                    { num: 22, text: 'けさ　そうじを　したから　へやは（　　）です。', options: ['きれい', 'きたない', 'あかるい', 'くらい'], answer: 1 },
                    { num: 23, text: 'きょうは　500（　　）およぎました。', options: ['ど', 'ばん', 'メートル', 'グラム'], answer: 3 },
                    { num: 24, text: 'えきから　たいしかんまでの（　　）を　かいて　ください。', options: ['しゃしん', 'ちず', 'てがみ', 'きっぷ'], answer: 2 },
                    { num: 25, text: 'うるさいから　テレビを（　　）ください。', options: ['けして', 'つけて', 'しめて', 'あけて'], answer: 1 },
                    { num: 26, text: 'きょうは（　　）が　ふって　います。', options: ['くもり', 'はれ', 'かぜ', 'ゆき'], answer: 4 },
                    { num: 27, text: 'はこに　りんごが（　　）あります。', context: '（絵：はこの なかに りんごが 5こ）', options: ['よっつ', 'いつつ', 'むっつ', 'ななつ'], answer: 2 },
                    { num: 28, text: 'めがねは　つくえの（　　）に　あります。', context: '（絵：つくえの うえに めがねが おいて ある）', options: ['そば', 'よこ', 'した', 'うえ'], answer: 4 },
                ] },
            { id: 'v4', label: 'もんだい4', instruction: '＿＿＿の ぶんと だいたい おなじ いみの ぶんが あります。1・2・3・4から いちばん いい ものを ひとつ えらんでください。',
                questions: [
                    { num: 29, text: 'まいばん　くにの　かぞくに　でんわします。', options: ['よるは　ときどき　くにの　かぞくに　でんわします。', 'あさは　ときどき　くにの　かぞくに　でんわします。', 'よるは　いつも　くにの　かぞくに　でんわします。', 'あさは　いつも　くにの　かぞくに　でんわします。'], answer: 3 },
                    { num: 30, text: 'この　まちには　ゆうめいな　たてものが　あります。', options: ['この　まちには　ゆうめいな　ビルが　あります。', 'この　まちには　ゆうめいな　おちゃが　あります。', 'この　まちには　ゆうめいな　ケーキが　あります。', 'この　まちには　ゆうめいな　こうえんが　あります。'], answer: 1 },
                    { num: 31, text: 'その　えいがは　おもしろくなかったです。', options: ['その　えいがは　たのしかったです。', 'その　えいがは　つまらなかったです。', 'その　えいがは　みじかかったです。', 'その　えいがは　ながかったです。'], answer: 2 },
                    { num: 32, text: 'たんじょうびは　6がつ15にちです。', options: ['6がつ15にちに　けっこんしました。', '6がつ15にちに　テストが　はじまりました。', '6がつ15にちに　うまれました。', '6がつ15にちに　くにへ　かえりました。'], answer: 3 },
                    { num: 33, text: 'にねんまえに　きょうとへ　いきました。', options: ['きのう　きょうとへ　いきました。', 'おととい　きょうとへ　いきました。', 'きょねん　きょうとへ　いきました。', 'おととし　きょうとへ　いきました。'], answer: 4 },
                ] },
        ]
    },
    grammar: {
        title: '言語知識（文法）', time: 40,
        sections: [
            { id: 'g1', label: 'もんだい1', instruction: '（　　）に 何を 入れますか。1・2・3・4から いちばん いい ものを 一つ えらんでください。',
                questions: [
                    { num: 1, text: '日本（　　）ラーメンは　おいしいです。', options: ['に', 'の', 'を', 'へ'], answer: 2 },
                    { num: 2, text: 'わたしには　きょうだいが　二人　います。弟（　　）妹です。', options: ['は', 'も', 'と', 'か'], answer: 3 },
                    { num: 3, text: '山下「田中さん（　　）きのう　どこかに　出かけましたか。」\n田中「いいえ、いえに　いました。」', options: ['で', 'は', 'を', 'に'], answer: 2 },
                    { num: 4, text: '（タクシーで）\nA「つぎの　かどを　右（　　）まがって　ください。」\nB「わかりました。」', options: ['が', 'や', 'か', 'に'], answer: 4 },
                    { num: 5, text: 'きのう、わたしは　ひとり（　　）えいがを　見に　行きました。', options: ['が', 'を', 'で', 'は'], answer: 3 },
                    { num: 6, text: '山下「今日　パーティーが　ありますから、田中さん（　　）来て　ください。」\n田中「ありがとうございます。」', options: ['に', 'も', 'や', 'で'], answer: 1 },
                    { num: 7, text: '田中「この　ぼうしは　山田さん（　　）ですか。」\n山田「はい。」', options: ['や', 'は', 'の', 'か'], answer: 3 },
                    { num: 8, text: '駅まで　タクシーで　1000円（　　）です。', options: ['ぐらい', 'など', 'ごろ', 'も'], answer: 1 },
                    { num: 9, text: 'A「さようなら。」\nB「さようなら。また（　　）。」', options: ['おととい', '今日', '来週', '今月'], answer: 3 },
                    { num: 10, text: 'わたしの　母は　50さいです。父は　55さいです。母は　父（　　）5さい　わかいです。', options: ['から', 'まで', 'より', 'のほうが'], answer: 3 },
                    { num: 11, text: '子ども「いただきます。」\n母「あ、食べる（　　）手を　あらいましょう。」', options: ['まえに', 'のまえに', 'あとに', 'のあとに'], answer: 1 },
                    { num: 12, text: 'A「東京でも　雪が　ふりますか。」\nB「ええ、ふりますよ。でも、きょねんは　あまり（　　）。」', options: ['ふりませんでした', 'ふりません', 'ふりました', 'ふります'], answer: 1 },
                    { num: 13, text: '（川で）\nA「見て　ください。小さな　魚が　たくさん（　　）よ。」\nB「ほんとうですね。30ぴきくらい　いますね。」', options: ['およぎます', 'およぎません', 'およぎました', 'およいで　います'], answer: 4 },
                    { num: 14, text: '中川「山田さんの　その　カメラは　いいですね。どこで　かいましたか。」\n山田「いえ、これは　兄に（　　）。」', options: ['あげました', 'もらいました', 'うりました', 'かいました'], answer: 2 },
                    { num: 15, text: 'たまごりょうりの　じょうずな　作りかたを（　　）読みました。', options: ['何に', '何も', '何かへ', '何かで'], answer: 4 },
                    { num: 16, text: '（電話で）\n本田「はい、本田です。」\n北山「あ、北山花子です。すみません、（　　）。」\n本田「はい。ちょっと　まって　くださいね。」', options: ['ひろこさんを　おねがいします', 'ひろこさんを　ください', 'ひろこさんと　話しますか', 'ひろこさんと　話しませんか'], answer: 1 },
                ] },
            { id: 'g2', label: 'もんだい2', instruction: '★に 入る ものは どれですか。1・2・3・4から いちばん いい ものを 一つ えらんでください（4つの ことばを ならべて 文を つくり、★の ところに 入る ことばを えらびます）。',
                questions: [
                    { num: 17, text: '（店で）\n田中「すみません。くだもの ★ か。」\n（「くだもの」→「は」→「どこ」→「に」→「あります」の　じゅんに　ならべます）', options: ['どこ', 'あります', 'は', 'に'], answer: 4 },
                    { num: 18, text: 'A「山下さんは？」\nB「となりの　へやで ★ して　います。」\n（「ギター」→「の」→「れんしゅう」→「を」の　じゅんに　ならべます）', options: ['れんしゅう', 'の', 'ギター', 'を'], answer: 1 },
                    { num: 19, text: 'A「会社 ★ 行って　いますか。」\nB「わたしは　あるいて　行って　います。」\n（「へ」→「は」→「何」→「で」の　じゅんに　ならべます）', options: ['で', 'は', 'へ', '何'], answer: 4 },
                    { num: 20, text: '山田「ジョンさん、しゅくだいは　ぜんぶ　おわりましたか。」\nジョン「いいえ、まだです。ここ ★ 、さいごの　もんだいが　むずかしいです。」\n（「まで」→「は」→「かんたんでした」→「が」の　じゅんに　ならべます）', options: ['は', 'かんたんでした', 'が', 'まで'], answer: 2 },
                    { num: 21, text: '（本屋で）\nヤン「わたしは　この　本を　買います。アンナさんは　どんな　本が　いいですか。」\nアンナ「わたしは　もう　少し ★ が　いいです。」', options: ['本', 'かんたんな', 'が', '日本語'], answer: 2 },
                ] },
            { id: 'g3', label: 'もんだい3', instruction: '22 から 26 に 何を 入れますか。ぶんしょうの いみを かんがえて、1・2・3・4から いちばん いい ものを 一つ えらんでください。',
                intro: '日本で　べんきょうして　いる　学生が「すきな　店」の　ぶんしょうを　書いて、クラスの　みんなの　前で　読みました。',
                passages: [
                    { label: '(1) ケンさんの　ぶんしょう', text: 'わたしは　すしが　すきです。日本には　たくさん　すし屋が　ありますね。わたしの　国には　すし屋が　ありませんから、今　とても　うれしいです。日本に【22】、いろいろな　店で　食べました。学校の　前の　店は、安くて　おいしいです。すしが　すきな　人は、いっしょに【23】。' },
                    { label: '(2) ミンジさんの　ぶんしょう', text: 'わたしは　えきの　ちかくの　本屋が　すきです。えきの　ちかくの　本屋【24】大きい　お店です。外国の　本も　売って　います。わたしの　国のも【25】。そして、わたしが　すきな　りょうりの　本も　多いです。【26】、本は　いつも　えきの　ちかくの　本屋で　買います。みなさんは　すきな　本屋が　ありますか。' },
                ],
                questions: [
                    { num: 22, text: '【22】に　入る　ことば', options: ['行くから', '行ってから', '来るから', '来てから'], answer: 4 },
                    { num: 23, text: '【23】に　入る　ことば', options: ['行きましたか', '行きませんか', '行って　いましたか', '行って　いませんか'], answer: 2 },
                    { num: 24, text: '【24】に　入る　ことば', options: ['か', 'と', 'の', 'は'], answer: 4 },
                    { num: 25, text: '【25】に　入る　ことば', options: ['います', '読みます', 'あります', 'します'], answer: 3 },
                    { num: 26, text: '【26】に　入る　ことば', options: ['だから', 'では', 'それから', 'でも'], answer: 1 },
                ] },
        ]
    },
    reading: {
        title: '読解',
        sections: [
            { id: 'r1', label: 'もんだい4', instruction: 'つぎの (1)から(3)の ぶんしょうを 読んで、しつもんに こたえてください。こたえは、1・2・3・4から いちばん いい ものを 一つ えらんでください。',
                passages: [
                    { label: '(1)', text: 'わたしは　今日、友だちと　買い物に　行きました。3か月前に　見た　えいがの　DVDが　ほしかったからです。買った　DVDは、友だちや　姉と　いっしょに　見ます。',
                        num: 27, question: '「わたし」は　今日、何を　しましたか。',
                        options: ['友だちと　えいがを　見に　行きました。', '友だちと　DVDを　買いに　行きました。', '姉と　えいがを　見に　行きました。', '姉と　DVDを　買いに　行きました。'], answer: 2 },
                    { label: '(2)', text: 'わたしの　へやには、テーブルが　一つと　いすが　二つと　本だなが　一つ　あります。本が　たくさん　ありますから、もっと　大きい　本だなが　ほしいです。',
                        num: 28, question: '今の　へやは　どれですか。',
                        context: '（絵の選択肢：①テーブル・いす2脚・本だな1つ（きれいに整頓）／②テーブル・いす2脚・本だな2つ（床に本が散らばる）／③テーブル・いす2脚・本だな1つ（本があふれて床に積まれている）／④本だな1つのみ、テーブルなし）',
                        options: ['①：本だなが1つで、本がきれいに入っている絵', '②：本だなが2つあり、床に本が散らばっている絵', '③：本だなが1つで、本があふれて床に積まれている絵', '④：テーブルやいすがなく、本だなだけの絵'], answer: 3 },
                    { label: '(3)', text: '森さんの　机の　上に、山口先生の　メモと　本が　あります。\n\n【メモ】\n森さん\n　クラスで　使う　本を　中川先生に　かりました。\n　5ページを　25枚　コピーして　ください。\n　コピーは　南さんに　わたして　ください。\n　本は、わたしが　あした　返しますから、わたしの　机の　上に　おいて　ください。\n　　　　　　　　　　　　　　　　　　　　　　　　山口',
                        num: 29, question: '森さんは　コピーを　した　あとで、本を　どうしますか。',
                        options: ['クラスで　使います。', '南さんに　わたします。', '中川先生に　かえします。', '山口先生の　机の　上に　おきます。'], answer: 4 },
                ] },
            { id: 'r2', label: 'もんだい5', instruction: 'つぎの ぶんしょうを 読んで、しつもんに こたえてください。こたえは、1・2・3・4から いちばん いい ものを 一つ えらんでください。',
                passage: 'きのうの　夜は　おそくまで　しごとを　しました。とても　つかれました。しごとの　あと、電車で　帰りました。\n家の　近くの　駅で　電車を　おりました。外は　雨でしたが、わたしは　かさが　ありませんでした。とても　こまりました。\n駅の　人が　わたしを　見て、「あの　はこの　中の　かさを　使って　ください。」と　言いました。はこの　中には　かさが　3本　ありました。\nわたしは　「えっ、いいんですか。」と　聞きました。\n駅の　人は　「あれは『みんなの　かさ』です。お金は　いりません。あした、あの　はこに　かえして　ください。」と　言いました。\nわたしは　「わかりました。ありがとうございます。」と　言って、かさを　かりて　帰りました。',
                questions: [
                    { num: 30, text: 'どうして　こまりましたか。', options: ['おそい　時間に　駅に　着いたから', 'しごとが　たくさん　あったから', 'とても　つかれたから', 'かさが　なかったから'], answer: 4 },
                    { num: 31, text: '「わたし」は、あした　どうしますか。', options: ['かさを　はこの　中に　入れます。', 'かさを　駅の　人に　わたします。', 'お金を　はこの　中に　入れます。', 'お金を　駅の　人に　わたします。'], answer: 1 },
                ] },
            { id: 'r3', label: 'もんだい6', instruction: '右の ページ（下のちらし）を 見て、しつもんに こたえてください。こたえは、1・2・3・4から いちばん いい ものを 一つ えらんでください。',
                notice: {
                    title: 'あらきや', hours: '朝8:00〜夜9:00', phone: '電話：012-34-5678',
                    rows: [
                        { tag: '安い！', text: '6月11日(月)〜14日(木)：さとう 128円　トイレットペーパー 490円' },
                        { tag: '安い！', text: '6月15日(金)〜18日(月)：しょうゆ 198円　ティッシュペーパー 290円' },
                        { tag: '毎週安い！', text: '月・火：くだもの、魚、ジュース／水・木：とうふ、にく、やさい／金・土：パン、ぎゅうにゅう、魚、やさい' },
                    ]
                },
                questions: [
                    { num: 32, text: 'あらきやで　トイレットペーパーと　にくと　やさいを　同じ　日に　買いたいです。いつが　安いですか。', options: ['6月11日(月)と 12日(火)', '6月13日(水)と 14日(木)', '6月15日(金)と 16日(土)', '6月17日(日)と 18日(月)'], answer: 2 },
                ] },
        ]
    },
    listening: {
        title: '聴解', time: 30,
        sections: [
            { id: 'l1', label: 'もんだい1', instruction: 'もんだい1では、はじめに しつもんを きいてください。それから はなしを きいて、もんだいようしの 1から4の なかから、いちばん いい ものを ひとつ えらんでください。',
                questions: [
                    { num: 1, text: '1ばん', imageOnly: true, context: '（絵：くつしたの もよう４しゅるい — くだもの／どうぶつ の え）', options: ['えの１', 'えの２', 'えの３', 'えの４'], answer: 2 },
                    { num: 2, text: '2ばん', options: ['1かい', '2かい', '3かい', '4かい'], answer: 2 },
                    { num: 3, text: '3ばん', imageOnly: true, context: '（絵：たなに ならんだ ４つの かばん）', options: ['えの１', 'えの２', 'えの３', 'えの４'], answer: 3 },
                    { num: 4, text: '4ばん', imageOnly: true, context: '（絵：えんぴつ・ノート・じしょ・とけい の くみあわせ４しゅるい）', options: ['えの１', 'えの２', 'えの３', 'えの４'], answer: 3 },
                    { num: 5, text: '5ばん', imageOnly: true, context: '（絵：しょくじ／げんかん／テレビ／みせ の ４つの ばめん）', options: ['えの１', 'えの２', 'えの３', 'えの４'], answer: 3 },
                    { num: 6, text: '6ばん', imageOnly: true, context: '（絵：おにぎり／のみもの／のみもの＋おかし／おかし の ４しゅるい）', options: ['えの１', 'えの２', 'えの３', 'えの４'], answer: 1 },
                    { num: 7, text: '7ばん', options: ['1ばん', '3ばん', '5ばん', '7ばん'], answer: 4 },
                ] },
            { id: 'l2', label: 'もんだい2', instruction: 'もんだい2では、はじめに しつもんを きいてください。それから はなしを きいて、もんだいようしの 1から4の なかから、いちばん いい ものを ひとつ えらんでください。',
                questions: [
                    { num: 1, text: '1ばん', options: ['1じかん', '2じかん', '3じかん', '4じかん'], answer: 4 },
                    { num: 2, text: '2ばん', options: ['512-7733', '512-7734', '512-7743', '512-7744'], answer: 3 },
                    { num: 3, text: '3ばん', options: ['りょうしん', 'あね', 'いもうと', 'おとうと'], answer: 2 },
                    { num: 4, text: '4ばん', options: ['しょくどう', 'きっさてん', 'パンや', 'きょうしつ'], answer: 3 },
                    { num: 5, text: '5ばん', options: ['くろい ボールペン', 'あかい ボールペン', 'くろい えんぴつ', 'あかい えんぴつ'], answer: 1 },
                    { num: 6, text: '6ばん', options: ['こうえん', 'えき', 'きっさてん', 'レストラン'], answer: 3 },
                ] },
            { id: 'l3', label: 'もんだい3', instruction: 'もんだい3では、えを みながら しつもんを きいてください。➡（やじるし）の ひとは なんと いいますか。1から3の なかから、いちばん いい ものを ひとつ えらんでください。',
                questions: [
                    { num: 1, text: '1ばん', imageOnly: true, context: '（絵：レストランで やじるしの 女性が 相手に 話す ばめん）', options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 1 },
                    { num: 2, text: '2ばん', imageOnly: true, context: '（絵：電車内で やじるしの 男性が 高齢の 人たちに 話す ばめん）', options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 3 },
                    { num: 3, text: '3ばん', imageOnly: true, context: '（絵：受付で やじるしの 男性が 話す ばめん）', options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 2 },
                    { num: 4, text: '4ばん', imageOnly: true, context: '（絵：カウンターで やじるしの 男の子が 店員に 話す ばめん）', options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 3 },
                    { num: 5, text: '5ばん', imageOnly: true, context: '（絵：勉強中に やじるしの 女性が となりの 男性に 話す ばめん）', options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 2 },
                ] },
            { id: 'l4', label: 'もんだい4', instruction: 'もんだい4は、えなどが ありません。ぶんを きいて、1から3の なかから、いちばん いい ものを ひとつ えらんでください。',
                questions: [
                    { num: 1, text: '1ばん', audioOnly: true, options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 1 },
                    { num: 2, text: '2ばん', audioOnly: true, options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 1 },
                    { num: 3, text: '3ばん', audioOnly: true, options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 2 },
                    { num: 4, text: '4ばん', audioOnly: true, options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 3 },
                    { num: 5, text: '5ばん', audioOnly: true, options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 3 },
                    { num: 6, text: '6ばん', audioOnly: true, options: ['こたえの１', 'こたえの２', 'こたえの３'], answer: 1 },
                ] },
        ]
    }
};
const ML_RANK = { free: 0, premium: 1, ultra: 2 };
const ML_PASS = 60;
const ML_PAGE = { vocab: 'vocab', grammar: 'grammar', reading: 'reading', listening: 'listening', kanji: 'kanji' };
/* Kanji section: the test's own kanji reading (mondai 1) and writing (mondai 2) questions */
ML_TEST1.kanji = { title: '漢字（よみ・かき）', sections: ML_TEST1.vocab.sections.filter(s => s.id === 'v1' || s.id === 'v2') };
/* Original N5-style practice questions for the Kanji section (not from an official paper) */
(function () {
    const mk = (start, rows) => rows.map((r, i) => ({ num: start + i, text: r[0], options: r[1].split(' '), answer: r[2] }));
    ML_TEST1.kanji.sections.push({ id: 'k3', label: 'もんだい3', instruction: '【　】の かんじは どう よみますか。', questions: mk(19, [
            ['【水】を　ください。', 'ひ みず き かね', 2],
            ['わたしは　【学生】です。', 'がくせい がっせい がくせ かくせい', 1],
            ['【毎朝】　コーヒーを　のみます。', 'まいばん まいにち まいあさ めいあさ', 3],
            ['つくえの　【上】に　本が　あります。', 'した なか よこ うえ', 4],
            ['【電車】で　かいしゃへ　いきます。', 'でんしゃ てんしゃ でんくるま でんき', 1],
            ['きょうは　いい　【天気】ですね。', 'でんき てんき てんぎ げんき', 2],
            ['この　かばんは　【安い】です。', 'たかい ひくい やすい ふるい', 3],
            ['【父】は　いしゃです。', 'はは あに あね ちち', 4]
        ]) }, { id: 'k4', label: 'もんだい4', instruction: '【　】の ことばは どう かきますか。', questions: mk(27, [
            ['きょうは　【かようび】です。', '水曜日 火曜日 木曜日 大曜日', 2],
            ['あの　【やま】は　たかいです。', '山 川 田 出', 1],
            ['まいにち　しんぶんを　【よみます】。', '話みます 語みます 読みます 書みます', 3],
            ['【みぎ】に　まがって　ください。', '左 石 名 右', 4],
            ['【あたらしい】　くつを　かいました。', '親しい 新しい 折しい 断しい', 2],
            ['えきの　【まえ】で　あいましょう。', '前 後 外 間', 1],
            ['ともだちと　【はなします】。', '読します 語します 話します 言します', 3],
            ['【がっこう】は　九時からです。', '学校 学交 字校 学枚', 1]
        ]) });
})();
const ML_MODES = [
    { id: 'kanji', name: 'Kanji', jp: '漢字', min: 'free' },
    { id: 'vocab', name: 'Vocabulary', jp: '語彙', min: 'free' },
    { id: 'grammar', name: 'Grammar', jp: '文法', min: 'free' },
    { id: 'reading', name: 'Reading', jp: '読解', min: 'free' },
    { id: 'listening', name: 'Listening', jp: '聴解', min: 'free' },
    { id: 'full', name: 'Full test', jp: '全体', min: 'free' }
];
const ML_TESTS = Array.from({ length: 20 }, (_, i) => ({ n: i + 1, data: i === 0 ? ML_TEST1 : null }));
if (!S.mockLab)
    S.mockLab = { view: 'hub', test: 1, mode: 'vocab', exam: false, ans: {}, only: null, limit: 0, left: 0, res: null, showReview: false, warned: false };
if (!S.mockHist)
    S.mockHist = [];
SAVE_KEYS.push('mockHist', 'mockDraft');
if (S.mockDraft === undefined)
    S.mockDraft = null;
/* Add a level's test here (same shape as ML_TEST1) and it shows up automatically */
const ML_BANK = { N5: ML_TEST1, N4: null, N3: null, N2: null, N1: null };
function mlLevel() { return ML_BANK[S.level] ? S.level : 'N5'; }
function mlData() { return ML_BANK[mlLevel()]; }
function mlHist() { return S.mockHist.filter(a => (a.level || 'N5') === mlLevel()); }
/* Underline the word each question asks about */
(function () {
    const t = { 1: '先週', 2: '後', 3: '言って', 4: '山', 5: '多い', 6: '学校', 7: '六本', 8: '新聞', 9: '安い', 10: '外', 11: 'しゃわー', 12: 'のみました', 13: 'くるま', 14: '1000えん', 15: 'はんぶん', 16: 'きませんか', 17: 'あいました', 18: 'おなじ' };
    ML_TEST1.kanji.sections.forEach(s => {
        if (s.id === 'v1' || s.id === 'v2')
            s.questions.forEach(q => { const w = t[q.num]; if (w)
                q.text = q.text.replace(w, '【' + w + '】'); });
        else
            s.instruction = s.instruction.replace('【　】', '＿＿＿');
    });
})();
function mlU(x) { return String(x || '').replace(/【([^】　\s][^】]*)】/g, '<u class="ml-u">$1</u>'); }
/* Rough JLPT-style estimate for a Full test (N5/N4). The real test uses scaled scoring. */
function mlEstimate(a) {
    const lv = a.level || 'N5', need = { N5: 80, N4: 90 }[lv], c = a.cat;
    if (a.mode !== 'full' || a.retake || !need || !c.listening)
        return '';
    const k = ['vocab', 'grammar', 'reading'].filter(x => c[x]);
    const lkr = Math.round(k.reduce((s, x) => s + c[x].c, 0) / k.reduce((s, x) => s + c[x].t, 0) * 120);
    const lis = Math.round(c.listening.c / c.listening.t * 60), ok = lkr + lis >= need && lkr >= 38 && lis >= 19;
    return '<div class="card" style="margin-bottom:14px"><b>Estimated ' + lv + ' result: ' + (ok ? 'likely pass' : 'not yet') + '</b>'
        + '<div class="ml-line">Total ' + (lkr + lis) + '/180 (pass ' + need + ')</div><div class="ml-line">Language knowledge and reading ' + lkr + '/120 (minimum 38)</div><div class="ml-line">Listening ' + lis + '/60 (minimum 19)</div>'
        + '<p class="sub-text" style="margin-top:8px">An estimate only. The real JLPT uses scaled scoring.</p></div>';
}
function mlTier() { return (S.plan in ML_RANK) ? S.plan : 'free'; }
function mlCan(need) { return ML_RANK[mlTier()] >= ML_RANK[need]; }
function mlFmt(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function mlSecTitle(sk) { return mlData()[sk].title; }
function mlModeName(id) { const m = ML_MODES.find(x => x.id === id); return m ? m.name : id; }
function mlLimit(mode) {
    if (!mlData())
        return 0;
    if (mode === 'kanji')
        return 20 * 60; /* practice time: JLPT has no separate kanji section */
    if (mode === 'vocab')
        return mlData().vocab.time * 60;
    if (mode === 'grammar')
        return mlData().grammar.time * 60;
    if (mode === 'listening')
        return mlData().listening.time * 60;
    if (mode === 'full')
        return (mlData().vocab.time + mlData().grammar.time + mlData().listening.time) * 60;
    return 0;
}
function mlTimeLabel(mode) { const s = mlLimit(mode); return s ? Math.round(s / 60) + ' min' : 'Untimed'; }
/* Flatten a test into scoreable items. Keys are stable: section|group|index. */
function mlItems(mode, only) {
    const keys = mode === 'full' ? ['vocab', 'grammar', 'reading', 'listening'] : [mode];
    const out = [];
    keys.forEach(sk => {
        ((mlData() || {})[sk] || { sections: [] }).sections.forEach(s => {
            (s.questions || []).forEach((q, i) => out.push({ key: sk + '|' + s.id + '|q' + i, sk, s, q, kind: 'q', num: q.num }));
            (s.passages || []).forEach((p, i) => { if (p.num != null)
                out.push({ key: sk + '|' + s.id + '|p' + i, sk, s, q: p, kind: 'p', num: p.num }); });
        });
    });
    return only ? out.filter(it => only.indexOf(it.key) > -1) : out;
}
function mlGrade(mode, only) {
    const L = S.mockLab, items = mlItems(mode, only);
    const cat = {};
    let score = 0;
    const rows = items.map(it => {
        const pick = L.ans[it.key] != null ? L.ans[it.key] : null;
        const ok = pick === it.q.answer;
        if (ok)
            score++;
        cat[it.sk] = cat[it.sk] || { c: 0, t: 0 };
        cat[it.sk].t++;
        if (ok)
            cat[it.sk].c++;
        return { key: it.key, pick, ok };
    });
    return { score, total: items.length, cat, rows };
}
/* ── Timer: pauses while the user is outside the Mock section ── */
let mlIv = null;
function mlStopTimer() { clearInterval(mlIv); mlIv = null; }
function mlStartTimer() {
    mlStopTimer();
    mlIv = setInterval(() => {
        const L = S.mockLab;
        if (!L || L.view !== 'run' || !L.limit) {
            mlStopTimer();
            return;
        }
        if (S.section !== 'mock' || !L.running)
            return;
        if (L.left > 0) {
            L.left--;
            if (L.left % 10 === 0)
                mlKeep();
            const el = document.getElementById('mlTimer');
            if (el)
                el.textContent = mlTimerText();
        }
        if (L.left === 0) {
            if (L.exam) {
                mlStopTimer();
                toast("Time's up. Exam submitted.");
                mlSubmit(true);
            }
            else if (!L.warned) {
                L.warned = true;
                toast('Time limit reached. You can still finish.');
            }
        }
    }, 1000);
}
/* ── Actions ── */
function mlSetMode(id) {
    const m = ML_MODES.find(x => x.id === id);
    const L = S.mockLab;
    if (!mlCan(m.min)) {
        go('premium');
        toast('Unlock ' + m.name + ' with Premium');
        return;
    }
    if (S.mockDraft && S.mockDraft.mode === id && !S.mockDraft.only) {
        mlResume();
        return;
    }
    L.mode = id;
    mlStart();
    window.scrollTo(0, 0);
}
function mlSetTest(n) { S.mockLab.test = n; render(); }
function mlToggleExam() {
    const L = S.mockLab;
    if (!mlCan('ultra')) {
        go('premium');
        toast('Exam mode is an Ultra feature');
        return;
    }
    L.exam = !L.exam;
    render();
}
function mlStart(only) {
    const L = S.mockLab, m = ML_MODES.find(x => x.id === L.mode);
    if (!mlCan(m.min)) {
        go('premium');
        toast('Unlock ' + m.name + ' with Premium');
        return;
    }
    L.exam = !!L.exam && L.mode === 'full' && mlCan('ultra');
    L.level = mlLevel();
    L.ans = {};
    L.only = only || null;
    L.instant = false;
    L.view = 'run';
    L.showReview = false;
    L.warned = false;
    L.limit = L.exam ? mlLimit('full') : mlLimit(L.mode);
    L.left = L.limit;
    L.flags = {};
    L.running = L.exam;
    mlKeep();
    mlStopTimer();
    render();
    if (L.limit)
        mlStartTimer();
}
function mlPick(k, v) {
    const L = S.mockLab;
    if (L.view !== 'run')
        return;
    if (L.instant && L.ans[k] != null)
        return;
    L.ans[k] = v;
    mlKeep();
    mlPaint();
}
/* Update only the progress bar and option states, so scroll position is kept */
function mlPaint() {
    const L = S.mockLab, items = mlItems(L.mode, L.only), map = {};
    items.forEach(it => map[it.key] = it);
    const done = items.filter(it => L.ans[it.key] != null).length;
    const pr = document.getElementById('mlProg');
    if (pr)
        pr.textContent = done + ' / ' + items.length + ' answered';
    const bar = document.getElementById('mlBar');
    if (bar)
        bar.style.width = (items.length ? done / items.length * 100 : 0) + '%';
    document.querySelectorAll('.ml-q[data-k]').forEach(card => {
        const k = card.getAttribute('data-k'), it = map[k];
        if (!it)
            return;
        card.className = 'ml-q card' + mlState(it);
        card.querySelectorAll('.ml-opt').forEach((b, i) => {
            b.classList.toggle('on', L.ans[k] === i + 1);
            b.classList.toggle('right', !!(L.instant && L.ans[k] != null && it.q.answer === i + 1));
        });
    });
    document.querySelectorAll('.ml-pal button').forEach(b => {
        const k = b.getAttribute('data-p');
        b.classList.toggle('done', L.ans[k] != null);
        b.classList.toggle('flag', !!(L.flags && L.flags[k]));
    });
}
function mlSubmit(auto) {
    const L = S.mockLab, g = mlGrade(L.mode, L.only);
    const pct = g.total ? Math.round(g.score / g.total * 100) : 0;
    const att = { level: mlLevel(), t: Date.now(), mode: L.mode, exam: !!L.exam, retake: !!L.only, pct, score: g.score, total: g.total,
        cat: g.cat, rows: g.rows, auto: !!auto, limit: L.limit, used: L.limit ? L.limit - L.left : 0 };
    S.mockHist.unshift(att);
    S.mockHist = S.mockHist.slice(0, 30);
    tick(5);
    S.mockDraft = null;
    closeModal();
    mlStopTimer();
    L.view = 'result';
    L.res = att;
    L.showReview = false;
    L.left = 0;
    if (pct >= ML_PASS && typeof celebrate === 'function')
        celebrate();
    render();
}
function mlBack() {
    const L = S.mockLab;
    if (L.view === 'run' && Object.keys(L.ans).length)
        toast('Saved. You can resume this test.');
    mlStopTimer();
    L.view = 'hub';
    L.res = null;
    L.showReview = false;
    L.ans = {};
    render();
}
function mlOpen(i) { const L = S.mockLab; L.res = S.mockHist[i]; L.level = L.res.level || 'N5'; L.view = 'result'; L.showReview = false; render(); }
function mlShowReview() { S.mockLab.showReview = !S.mockLab.showReview; render(); }
function mlTryAgain() { const L = S.mockLab; L.mode = L.res.mode; L.exam = false; mlStart(); }
function mlRetake() {
    const L = S.mockLab, a = L.res;
    const only = a.rows.filter(r => !r.ok).map(r => r.key);
    if (!only.length) {
        toast('No mistakes to retake');
        return;
    }
    L.mode = a.mode;
    L.exam = false;
    mlStart(only);
}
/* ── Renderers ── */
function mlSecHead(it) {
    const s = it.s;
    let x = '<div class="ml-mondai"><h3>' + s.label + '</h3><div class="ml-ins">' + (s.instruction || '') + '</div>';
    if (s.intro)
        x += '<div class="ml-note">' + s.intro + '</div>';
    if (s.passage)
        x += '<div class="ml-pass">' + s.passage + '</div>';
    if (s.notice)
        x += mlNoticeHTML(s.notice);
    return x + '</div>';
}
function mlNoticeHTML(n) {
    return '<div class="ml-notice"><b>' + (n.title || '') + '</b><div>' + (n.hours || '') + '</div><div>' + (n.phone || '') + '</div>'
        + (n.rows || []).map(r => '<div class="ml-nrow"><span>' + (r.tag || '') + '</span>' + (r.text || '') + '</div>').join('') + '</div>';
}
function mlQCard(it) {
    const L = S.mockLab, q = it.q, k = it.key, sel = L.ans[k], isP = it.kind === 'p';
    const pre = isP ? (q.label ? '<div class="ml-plabel">' + q.label + '</div>' : '') + '<div class="ml-pass">' + q.text + '</div>' : '';
    const canSpeak = it.sk !== 'kanji' && !(it.sk === 'vocab' && (it.s.id === 'v1' || it.s.id === 'v2'));
    const img = q.imageOnly ? '<div class="ml-note">This question uses pictures from the printed booklet. Options are numbered to match.</div>' : '';
    return pre + '<div class="ml-q card' + mlState(it) + '" data-k="' + k + '"><div class="ml-tools">'
        + (canSpeak ? '<button class="ml-chip" onclick="mlSpeak(\'' + k + '\')">Listen</button>' : '')
        + '<button class="ml-chip ml-flag' + (L.flags && L.flags[k] ? ' on' : '') + '" onclick="mlFlag(this,\'' + k + '\')">Mark for review</button></div>'
        + '<div class="ml-qn">Question ' + it.num + '</div><div class="ml-stem">' + mlU(isP ? q.question : q.text) + '</div>'
        + (q.context ? '<div class="ml-ctx">' + q.context + '</div>' : '') + img
        + '<div class="ml-opts">' + q.options.map((o, i) => '<button class="ml-opt' + (sel === i + 1 ? ' on' : '') + (L.instant && sel && q.answer === i + 1 ? ' right' : '') + '" onclick="mlPick(\'' + k + '\',' + (i + 1) + ')"><i></i><span>' + (i + 1) + '. ' + o + '</span></button>').join('') + '</div></div>';
}
function mlState(it) {
    const L = S.mockLab, p = L.ans[it.key];
    return (L.instant && p != null) ? (p === it.q.answer ? ' ok' : ' bad') : '';
}
function mlSpeak(k) {
    if (!window.speechSynthesis) {
        toast('Voice is not supported on this browser');
        return;
    }
    const it = mlItems(S.mockLab.mode).find(x => x.key === k);
    if (!it)
        return;
    const u = new SpeechSynthesisUtterance(String(((it.kind === 'p' ? it.q.question : it.q.text) || '') + '。' + (it.sk === 'listening' ? (it.q.context || '') : '')).replace(/[【】]/g, ''));
    u.lang = 'ja-JP';
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
}
function mlFont() { const L = S.mockLab; L.fs = L.fs >= 1.24 ? 1 : (L.fs || 1) + 0.12; document.getElementById('mlBody').style.zoom = L.fs; }
function mlTimerText() {
    const L = S.mockLab;
    return (L.exam ? 'Exam ' : L.running ? '⏸ ' : L.left < L.limit ? '▶ Resume ' : 'Start timer ') + mlFmt(L.left);
}
function mlTimerBtn() {
    const L = S.mockLab;
    if (L.exam) {
        toast('The exam clock cannot be paused');
        return;
    }
    L.running = !L.running;
    document.getElementById('mlTimer').textContent = mlTimerText();
}
function mlInstant() {
    if (!mlCan('premium')) {
        go('premium');
        toast('Instant check is in Premium');
        return;
    }
    const L = S.mockLab;
    L.instant = !L.instant;
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
}
function mlRunPage() {
    const L = S.mockLab, items = mlItems(L.mode, L.only);
    let sk = null, grp = null, body = '';
    items.forEach(it => {
        if (it.sk !== sk) {
            sk = it.sk;
            body += '<div class="ml-shead ml-' + sk + '"><span>' + (ML_MODES.find(m => m.id === sk).jp) + ' · ' + mlModeName(sk) + '</span><b>' + mlSecTitle(sk) + (mlLimit(sk) ? ' · ' + mlTimeLabel(sk) : '') + '</b></div>';
        }
        if (sk + it.s.id !== grp) {
            grp = sk + it.s.id;
            body += mlSecHead(it);
        }
        body += mlQCard(it);
    });
    const done = items.filter(it => L.ans[it.key] != null).length;
    return '<button class="crumb" onclick="mlBack()">← All sections</button>'
        + '<div class="card ml-barbox"><div class="ml-barrow"><b id="mlProg">' + done + ' / ' + items.length + ' answered</b><span>'
        + (L.limit ? '<button class="ml-chip" id="mlTimer" onclick="mlTimerBtn()">' + mlTimerText() + '</button>' : '')
        + '<button class="ml-chip" onclick="mlFont()">A±</button>'
        + (L.exam ? '' : '<button class="ml-chip' + (L.instant ? ' on' : '') + '" onclick="mlInstant()">✓ Instant</button>') + '</span></div>'
        + '<div class="ml-progbar"><i id="mlBar" style="width:' + (items.length ? done / items.length * 100 : 0) + '%"></i></div>'
        + '<div class="ml-pal">' + items.map((it, i) => '<button data-p="' + it.key + '" class="' + (L.ans[it.key] != null ? 'done' : '') + (L.flags && L.flags[it.key] ? ' flag' : '') + '" onclick="mlJump(\'' + it.key + '\')">' + (i + 1) + '</button>').join('') + '</div></div>'
        + '<div id="mlBody" style="zoom:' + (L.fs || 1) + '">' + body + '</div>'
        + '<div class="ml-submit"><button class="btn" onclick="mlAsk()">Submit ' + mlModeName(L.mode) + ' section</button></div>';
}
function mlHub() {
    const L = S.mockLab, H = mlHist(), tier = mlTier(), lv = mlLevel();
    const head = '<div class="page-h"><div><h1>Mock Test Practice</h1><p>JLPT ' + lv + ' · ' + (tier === 'free' ? 'Free' : tier === 'premium' ? 'Premium' : 'Ultra') + ' plan</p></div></div>';
    const note = S.level !== lv ? '<div class="ml-upsell" style="margin-bottom:12px">' + S.level + ' tests are not added yet, so you are practising ' + lv + '.</div>' : '';
    const colors = { kanji: '#A0621C', vocab: '#B23A2E', grammar: '#2E3A66', reading: '#7A4B9C', listening: '#3F7D4E', full: '#333333' };
    const best = H.length ? Math.max.apply(null, H.map(a => a.pct)) : 0;
    const avg = H.length ? Math.round(H.reduce((s, a) => s + a.pct, 0) / H.length) : 0;
    const bestOf = id => { const x = H.filter(a => a.mode === id); return x.length ? Math.max.apply(null, x.map(a => a.pct)) + '%' : '—'; };
    const d = S.mockDraft;
    const cards = ML_MODES.map(m => {
        const open = d && d.mode === m.id && !d.only && (d.level || 'N5') === lv;
        const n = mlItems(m.id).length, t = mlTimeLabel(m.id);
        return '<button class="ml-sc" style="--c:' + colors[m.id] + '" onclick="mlSetMode(\'' + m.id + '\')">'
            + '<span class="ml-sc-jp">' + m.jp[0] + '</span>'
            + '<span class="ml-sc-main"><b>' + m.name + '</b><small>' + n + ' questions · ' + t + '</small></span>'
            + '<span class="ml-sc-end"><b>' + bestOf(m.id) + '</b><small>' + (open ? 'Resume ›' : 'Start ›') + '</small></span></button>';
    }).join('');
    const exam = mlCan('ultra')
        ? '<button class="ml-toggle' + (L.exam ? ' on' : '') + '" onclick="mlToggleExam()">Exam mode: ' + (L.exam ? 'On' : 'Off') + '<small>Full test with auto-submit</small></button>'
        : '<div class="ml-upsell">' + icon('lock') + ' Exam mode is in Ultra <button class="btn small" onclick="go(\'premium\')">See Ultra</button></div>';
    const recent = H.slice(0, 5).map(a => '<button class="ml-row" onclick="mlOpen(' + S.mockHist.indexOf(a) + ')"><span class="ml-dot" style="background:' + colors[a.mode] + '"></span><span><b>' + mlModeName(a.mode) + (a.exam ? ' · Exam' : '') + (a.retake ? ' · Retake' : '') + '</b><small>' + new Date(a.t).toLocaleDateString() + ' · ' + a.score + '/' + a.total + '</small></span><b class="ml-rp">' + a.pct + '%</b></button>').join('')
        || '<p class="sub-text">No attempts yet. Pick a section to start.</p>';
    const trend = mlCan('ultra') && H.length
        ? '<div class="card" style="margin-top:14px"><b>Score trend</b><div class="ml-trend">' + H.slice(0, 10).reverse().map(a => '<div class="ml-tb"><i style="height:' + Math.max(4, a.pct) + '%"></i><small>' + a.pct + '</small></div>').join('') + '</div></div>' : '';
    return head + note + mlExtras()
        + '<h3 class="ml-h">Your progress</h3>'
        + '<div class="ml-stats"><div class="card ml-stat"><small>Attempts</small><b>' + H.length + '</b></div><div class="card ml-stat"><small>Best</small><b>' + best + '%</b></div><div class="card ml-stat"><small>Average</small><b>' + avg + '%</b></div></div>'
        + '<div class="ml-list">' + recent + '</div>' + trend
        + '<h3 class="ml-h">Choose a section</h3><div class="ml-cards">' + cards + '</div>'
        + '<div style="margin-top:12px">' + exam + '</div>' + mlPlans();
}
function mlReviewHTML(a) {
    const map = {};
    mlItems('full').concat(mlItems('kanji')).forEach(it => map[it.key] = it);
    return a.rows.map((r, n) => {
        const it = map[r.key];
        if (!it || (S.mockLab.wrongOnly && r.ok))
            return '';
        const q = it.q, stem = it.kind === 'p' ? q.question : q.text;
        const yours = r.pick ? q.options[r.pick - 1] : '(not answered)';
        const right = q.options[q.answer - 1];
        return '<div class="ml-rev ' + (r.ok ? 'ok' : 'bad') + '"><div class="ml-qn">Question ' + (n + 1) + ' · ' + (r.ok ? 'Correct' : 'Wrong') + '</div>'
            + '<div class="ml-stem">' + mlU(stem) + '</div><div class="ml-line">Your answer: <b>' + yours + '</b></div>'
            + (r.ok ? '' : '<div class="ml-line">Correct answer: <b>' + right + '</b></div>') + '</div>';
    }).join('');
}
function mlResultPage() {
    const L = S.mockLab, a = L.res, tier = mlTier(), pass = a.pct >= ML_PASS;
    const cats = Object.keys(a.cat).map(sk => ({ sk, c: a.cat[sk].c, t: a.cat[sk].t, p: a.cat[sk].t ? Math.round(a.cat[sk].c / a.cat[sk].t * 100) : 0 }));
    const weak = cats.slice().sort((x, y) => x.p - y.p)[0];
    const wrong = a.rows.filter(r => !r.ok).length;
    const bars = cats.map(c => '<div class="ml-cat"><div class="ml-catrow"><b>' + mlSecTitle(c.sk) + '</b><span>' + c.c + '/' + c.t + ' · ' + c.p + '%</span></div>'
        + '<div class="ml-progbar"><i style="width:' + c.p + '%"></i></div></div>').join('');
    const weakCard = weak && weak.p < 100
        ? '<div class="card"><b>Focus next</b><p class="sub-text" style="font-size:14px">Your weakest section is <b>' + mlSecTitle(weak.sk) + '</b> at ' + weak.p + '%.</p>'
            + '<button class="btn small" onclick="go(\'' + ML_PAGE[weak.sk] + '\')">Practise ' + mlModeName(weak.sk) + '</button></div>' : '';
    let review;
    if (tier === 'free')
        review = '<div class="ml-upsell">' + icon('lock') + ' Answer review is in Premium <button class="btn small" onclick="go(\'premium\')">See plans</button></div>';
    else
        review = L.showReview
            ? '<div><button class="btn ghost small" style="margin-bottom:10px" onclick="S.mockLab.wrongOnly=!S.mockLab.wrongOnly;render()">' + (L.wrongOnly ? 'Show all answers' : 'Show only mistakes') + '</button>' + mlReviewHTML(a) + '</div>'
            : '<button class="btn ghost" onclick="mlShowReview()">Review answers (' + a.rows.length + ')</button>';
    const ultraRetake = tier === 'ultra'
        ? '<button class="btn" onclick="mlRetake()" ' + (wrong ? '' : 'disabled') + '>Retake ' + wrong + ' mistake' + (wrong === 1 ? '' : 's') + '</button>'
        : '<div class="ml-upsell">' + icon('lock') + ' Retake mistakes is in Ultra</div>';
    const used = a.limit && a.used ? mlFmt(a.used) + (a.auto ? ' (auto-submitted)' : '') : 'Untimed';
    return '<button class="crumb" onclick="mlBack()">← Mock Test Practice</button>'
        + '<div class="page-h"><div><h1>' + mlModeName(a.mode) + ' result</h1><p>'
        + (a.pct >= 80 ? 'Strong work.' : a.pct >= 50 ? 'Good start. Review your mistakes.' : 'Keep practising, one section at a time.')
        + (a.exam ? ' · Exam mode' : '') + (a.retake ? ' · Mistakes retake' : '') + '</p></div></div>'
        + '<div class="card ml-result-hero"><div class="ml-ring" style="background:conic-gradient(var(--accent) ' + (a.pct * 3.6) + 'deg,var(--soft) 0)"><span>' + a.pct + '%</span></div>'
        + '<div><b style="font-size:18px">' + a.score + ' / ' + a.total + ' correct</b><div class="sub-text">Time used: ' + used + '</div></div></div>'
        + mlEstimate(a) + '<div class="card" style="margin-bottom:14px">' + bars + '</div>'
        + weakCard + mlMondai(a)
        + '<div class="ml-stack">' + review + '</div>'
        + '<div class="ml-actions"><button class="btn ghost" onclick="mlTryAgain()">Try again</button>' + ultraRetake + '</div>';
}
function mlPage() {
    const L = S.mockLab;
    if (L.view !== 'hub' && L.level !== mlLevel()) {
        mlStopTimer();
        L.view = 'hub';
        L.res = null;
    }
    if (L.view === 'run')
        return mlRunPage();
    if (L.view === 'result' && L.res)
        return mlResultPage();
    return mlHub();
}
function mlKeep() {
    const L = S.mockLab;
    S.mockDraft = { level: mlLevel(), instant: L.instant, test: L.test, mode: L.mode, exam: L.exam, only: L.only, ans: L.ans, flags: L.flags, limit: L.limit, left: L.left };
    saveState();
}
function mlResume() {
    const d = S.mockDraft, L = S.mockLab;
    if (!d)
        return;
    const m = ML_MODES.find(x => x.id === d.mode);
    if (!mlCan(m.min) || (d.exam && !mlCan('ultra'))) {
        go('premium');
        toast('Upgrade to resume this test');
        return;
    }
    Object.assign(L, { level: 'N5' }, d, { view: 'run', warned: false, showReview: false, running: !!d.exam, instant: !!d.instant });
    render();
    if (L.limit && L.left > 0)
        mlStartTimer();
    if (L.exam && L.left === 0)
        mlSubmit(true);
}
function mlFlag(btn, k) {
    const L = S.mockLab;
    if (!mlCan('premium')) {
        toast('Mark for review is in Premium');
        return;
    }
    L.flags = L.flags || {};
    L.flags[k] = !L.flags[k];
    btn.classList.toggle('on', L.flags[k]);
    mlKeep();
    mlPaint();
}
function mlJump(k) {
    const c = document.querySelector('.ml-q[data-k="' + k + '"]');
    if (c)
        c.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function mlAsk() {
    const L = S.mockLab, items = mlItems(L.mode, L.only);
    const left = items.filter(it => L.ans[it.key] == null).length;
    const marked = items.filter(it => L.flags && L.flags[it.key]).length;
    if (!left && !marked) {
        mlSubmit(false);
        return;
    }
    openModal('<h2>Submit test?</h2><p>' + left + ' unanswered · ' + marked + ' marked for review</p><div style="display:flex;gap:10px"><button class="btn ghost" onclick="closeModal()">Keep working</button><button class="btn" onclick="mlSubmit(false)">Submit</button></div>');
}
/* Ultra: accuracy for each mondai, weakest first */
function mlMondai(a) {
    if (!mlCan('ultra'))
        return '<div class="ml-upsell" style="margin-top:12px">' + icon('lock') + ' Mondai-wise analysis is in Ultra</div>';
    const map = {};
    mlItems('full').concat(mlItems('kanji')).forEach(it => map[it.key] = it);
    const g = {};
    a.rows.forEach(r => { const it = map[r.key]; const k = mlModeName(it.sk) + ' · ' + it.s.label; g[k] = g[k] || { c: 0, t: 0 }; g[k].t++; if (r.ok)
        g[k].c++; });
    const list = Object.keys(g).map(k => ({ k, c: g[k].c, t: g[k].t, p: Math.round(g[k].c / g[k].t * 100) })).sort((x, y) => x.p - y.p);
    return '<div class="card" style="margin-top:14px"><b>Mondai analysis</b>' + list.map(x => '<div class="ml-cat" style="margin-top:10px"><div class="ml-catrow"><span>' + x.k + '</span><b>' + x.c + '/' + x.t + '</b></div><div class="ml-progbar"><i style="width:' + x.p + '%"></i></div></div>').join('') + '</div>';
}
function mlExtras() {
    let h = '';
    const d = S.mockDraft;
    if (d && d.ans && (d.level || 'N5') === mlLevel())
        h += '<div class="card ml-banner"><div><b>Unfinished test</b><div class="sub-text">' + mlModeName(d.mode) + ' · ' + Object.keys(d.ans).length + ' answered' + (d.limit ? ' · ' + mlFmt(d.left) + ' left' : '') + '</div></div><button class="btn small" onclick="mlResume()">Resume</button></div>';
    const last = mlHist().filter(a => !a.retake).slice(0, 3);
    if (mlCan('ultra') && last.length) {
        const v = Math.round(last.reduce((s, a) => s + a.pct, 0) / last.length);
        h += '<div class="card ml-banner"><div><b>Practice readiness: ' + v + '%</b><div class="sub-text">Average of your last ' + last.length + ' attempts. ' + (v >= 80 ? 'Strong. Try Exam mode.' : v >= 60 ? 'On track. Work on your weak mondai.' : 'Practise one section at a time first.') + '</div></div></div>';
    }
    return h;
}
function mlPlans() {
    if (mlCan('ultra'))
        return '';
    return '<div class="card" style="margin-top:20px"><b>Level up your practice</b><p class="sub-text" style="margin:8px 0"><b>Premium:</b> instant check, mark for review, answer review.<br><b>Ultra:</b> Exam mode, mondai analysis, retake mistakes, readiness and score trend.</p><button class="btn small" onclick="go(\'premium\')">Compare plans</button></div>';
}
PAGES.mock = () => mlPage();
/* ══════════ v16: real progress, merged report, study plan, word bank, print ══════════ */
S.studyPlan = S.studyPlan || { mode: 'manual', start: null, weeks: 8, minutes: 30, tasks: [] };
S.wordBank = S.wordBank || [];
S.listenSec = S.listenSec || 0;
S.focusMin = S.focusMin || 0;
S.progTab = S.progTab || 'overview';
S.planTab = S.planTab || 'manual';
if (typeof SAVE_KEYS !== 'undefined')
    ['studyPlan', 'wordBank', 'listenSec', 'focusMin'].forEach(k => { if (SAVE_KEYS.indexOf(k) < 0)
        SAVE_KEYS.push(k); });
/* ── real numbers (no demo values) ── */
function streakDays() {
    const d = new Date();
    if (!(S.history[dayKey(d)] > 0))
        d.setDate(d.getDate() - 1); // today not studied yet: streak still counts from yesterday
    let n = 0;
    while (S.history[dayKey(d)] > 0 && n < 3650) {
        n++;
        d.setDate(d.getDate() - 1);
    }
    return n;
}
function xpTotal() {
    return (S.kanaStats.correct || 0) * 10 + (S.kanjiStats.correct || 0) * 10
        + (S.weekly.srs || 0) * 5 + (S.clearedMistakes || 0) * 5
        + (S.focusDone || 0) * 20 + ((S.mockHist || []).length) * 30
        + Math.floor(S.listenSec / 60) * 2;
}
function xpLevel() { return Math.floor(xpTotal() / 200) + 1; }
function fmtHM(sec) { const m = Math.floor(sec / 60), h = Math.floor(m / 60); return h ? h + 'h ' + (m % 60) + 'm' : m + ' min'; }
function minutesOn(k) { return Math.round(S.history[k] || 0); }
function last7() {
    const out = [], d = new Date();
    for (let i = 6; i >= 0; i--) {
        const x = new Date(d);
        x.setDate(d.getDate() - i);
        out.push({ k: dayKey(x), label: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][x.getDay()], m: minutesOn(dayKey(x)) });
    }
    return out;
}
/* listening time is counted while the player runs */
(function () {
    if (typeof plTick !== 'function')
        return;
    plTick = function () {
        clearInterval(plIv);
        plIv = setInterval(() => {
            const p = S.player;
            if (!p.playing) {
                clearInterval(plIv);
                return;
            }
            p.pos += 0.25 * p.speed;
            S.listenSec += 0.25;
            if (p.a !== null && p.b !== null && p.loop && p.pos >= p.b)
                p.pos = p.a;
            if (p.pos >= 100) {
                p.pos = 100;
                p.playing = false;
                clearInterval(plIv);
                render();
                return;
            }
            const el = document.getElementById('plbar');
            if (el)
                el.style.width = p.pos + '%';
        }, 250);
    };
})();
/* focus minutes */
(function () {
    const base = timerDone;
    timerDone = function () { S.focusMin = (S.focusMin || 0) + (S.timer.min || 0); return base(); };
})();
/* ── Progress: Overview and Report tabs ── */
function progTabs() {
    return `<div class="controls" style="justify-content:flex-start;margin:0 0 14px">
    <button class="btn small ${S.progTab === 'overview' ? '' : 'ghost'}" onclick="S.progTab='overview';render()">Overview</button>
    <button class="btn small ${S.progTab === 'report' ? '' : 'ghost'}" onclick="S.progTab='report';render()">Report</button></div>`;
}
function weekChart() {
    const days = last7(), max = Math.max(30, ...days.map(x => x.m));
    return `<div class="card" style="margin-bottom:16px"><b>Last 7 days</b>
    <div style="display:flex;align-items:flex-end;gap:8px;height:120px;margin-top:12px">
      ${days.map(x => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end">
        <span style="font-size:11px;color:var(--fg-muted)">${x.m || ''}</span>
        <div style="width:100%;height:${Math.max(4, Math.round(x.m / max * 90))}px;border-radius:8px;background:${x.m ? 'var(--primary)' : 'var(--bg-secondary)'}"></div>
        <span style="font-size:12px;color:var(--fg-muted)">${x.label}</span></div>`).join('')}
    </div><p class="sub-text" style="margin-top:8px">Minutes studied per day.</p></div>`;
}
function progressOverview() {
    return `${progTabs()}
  <div class="stat-row">
    <div class="stat"><b>${icon('flame')}${streakDays()}</b><span>Day streak</span></div>
    <div class="stat"><b>${xpTotal().toLocaleString()}</b><span>XP · Level ${xpLevel()}</span></div>
    <div class="stat"><b>${LEVELS[S.level].pct}%</b><span>${S.level} complete</span></div>
    <div class="stat"><b>${fmtHM(S.listenSec)}</b><span>Listening time</span></div></div>
  ${weekChart()}
  <div class="grid2" style="margin-bottom:16px">
    <div class="card"><b>Daily goal</b><div class="sub-text">${minutesOn(dayKey(new Date()))} of ${S.goal} minutes today</div><div class="bar" style="margin:0"><i style="width:${Math.min(100, Math.round(minutesOn(dayKey(new Date())) / S.goal * 100))}%"></i></div></div>
    <div class="card"><b>Focus</b><div class="sub-text">${S.focusDone || 0} sessions · ${fmtHM((S.focusMin || 0) * 60)}</div></div>
    <div class="card"><b>Quiz accuracy</b><div class="sub-text">Kana ${S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0}% · Kanji ${S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0}%</div></div>
    <div class="card"><b>Streak freeze</b><div class="sub-text">${S.plan !== 'free' ? S.freezes + ' available' : 'Premium feature'}</div>${S.plan !== 'free' ? `<button class="btn small" onclick="useFreeze()" ${S.freezes < 1 ? 'disabled' : ''}>Use freeze</button>` : `<span class="lock-tag">${icon('lock')} Premium</span>`}</div>
  </div>
  ${coachCard()}
  ${calendarHTML()}`;
}
function progressReport() {
    const t = S.weekly || {};
    return `${progTabs()}
  <div class="page-h"><div><h1>Report</h1><p>Your activity so far</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost small" onclick="shareCard()">${icon('download')} Share card</button><button class="btn ghost small" onclick="exportData()">${icon('download')} Export</button></div></div>
  <div class="grid">
    <div class="card"><b>Kana answers</b><div style="font-size:26px;font-weight:700;margin-top:6px">${t.kana || 0}</div></div>
    <div class="card"><b>Kanji answers</b><div style="font-size:26px;font-weight:700;margin-top:6px">${t.kanji || 0}</div></div>
    <div class="card"><b>Reviews done</b><div style="font-size:26px;font-weight:700;margin-top:6px">${t.srs || 0}</div></div>
    <div class="card"><b>Mistakes to revisit</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.mistakes.length}</div></div>
    <div class="card"><b>Words you added</b><div style="font-size:26px;font-weight:700;margin-top:6px">${S.wordBank.length}</div></div>
    <div class="card"><b>Mock tests taken</b><div style="font-size:26px;font-weight:700;margin-top:6px">${(S.mockHist || []).length}</div></div>
  </div>
  <div class="card" style="margin-top:16px"><b>Suggestion</b><p class="sub-text" style="font-size:14px;margin-top:6px">${suggestion()}</p></div>`;
}
PAGES.progress = () => S.progTab === 'report' ? progressReport() : progressOverview();
PAGES.report = () => { S.progTab = 'report'; S.section = 'progress'; return progressReport(); };
/* ── Study plan: manual tasks and auto-generated plan (Premium) ── */
const dayIndex = (startStr) => { if (!startStr)
    return -1; const a = new Date(startStr + 'T00:00:00'), b = new Date(); b.setHours(0, 0, 0, 0); return Math.floor((b - a) / 86400000); };
function planUnits() {
    const book = (BOOKS[S.level] || [])[0];
    return book ? { n: book.units, name: book.unitName } : { n: 0, name: 'Lesson' };
}
function generatePlan(weeks, minutes) {
    const u = planUnits(), days = Math.max(7, weeks * 7), tasks = [];
    const per = Math.max(1, u.n / days);
    for (let d = 0; d < days; d++) {
        const lesson = Math.floor(d * per) + 1;
        const newLesson = (d === 0 || Math.floor((d - 1) * per) + 1 !== lesson) && lesson <= u.n;
        if (newLesson)
            tasks.push({ day: d, text: `New: ${u.name} ${lesson} · grammar and vocabulary`, done: false });
        if (lesson > 1 && d % 2 === 0)
            tasks.push({ day: d, text: `Review: ${u.name} ${Math.max(1, lesson - 2)}–${lesson - 1}`, done: false });
        tasks.push({ day: d, text: 'Kanji: 10 new characters', done: false });
        if (minutes >= 45)
            tasks.push({ day: d, text: 'Listening: one track with shadowing', done: false });
        if ((d + 1) % 7 === 0)
            tasks.push({ day: d, text: 'Weekly check: quick mock or mistake review', done: false });
    }
    return tasks;
}
function setPlanMode(m) { if (m === 'auto' && S.plan === 'free') {
    go('premium');
    toast('Auto plan is Premium');
    return;
} S.planTab = m; render(); }
function makeAutoPlan() {
    const w = Math.max(2, Math.min(24, parseInt((document.getElementById('apWeeks') || {}).value, 10) || 8));
    const m = parseInt((document.getElementById('apMin') || {}).value, 10) || 30;
    S.studyPlan.mode = 'auto';
    S.studyPlan.weeks = w;
    S.studyPlan.minutes = m;
    S.studyPlan.start = dayKey(new Date());
    S.studyPlan.tasks = generatePlan(w, m);
    toast('Plan created for ' + w + ' weeks');
    render();
}
function replanFromToday() {
    const today = dayIndex(S.studyPlan.start);
    S.studyPlan.tasks.forEach(t => { if (!t.done && t.day < today)
        t.day = today; });
    toast('Missed tasks moved to today');
    render();
}
function toggleTask(i) { const t = S.studyPlan.tasks[i]; if (t) {
    t.done = !t.done;
    if (t.done)
        S.done = Math.min(S.goal, S.done + 1);
} render(); }
function addManualTask() {
    const el = document.getElementById('mtText');
    const v = ((el && el.value) || '').trim();
    if (!v)
        return toast('Write a task first');
    S.studyPlan.tasks.push({ day: 0, text: v, done: false, manual: true });
    if (el)
        el.value = '';
    render();
}
function removeTask(i) { S.studyPlan.tasks.splice(i, 1); render(); }
function planPrintable() {
    const sp = S.studyPlan;
    const ts = sp.tasks.map(t => `<li>${t.done ? '☑' : '☐'} ${t.text}${t.manual ? '' : ' <small>(day ' + (t.day + 1) + ')</small>'}</li>`).join('');
    printArea(`<h2>My study plan</h2><p>Start: ${sp.start || '—'} · ${sp.weeks || 0} weeks · ${sp.minutes || 0} min a day</p><ul>${ts || '<li>No tasks yet</li>'}</ul>`);
}
PAGES.plan = () => {
    const sp = S.studyPlan, tab = S.planTab || 'manual';
    const tabs = `<div class="controls" style="justify-content:flex-start;margin:0 0 14px">
    <button class="btn small ${tab === 'manual' ? '' : 'ghost'}" onclick="setPlanMode('manual')">My tasks</button>
    <button class="btn small ${tab === 'auto' ? '' : 'ghost'}" onclick="setPlanMode('auto')">${icon('bolt')} Auto plan ${S.plan === 'free' ? '· Premium' : ''}</button></div>`;
    const head = `<div class="page-h"><div><h1>Study plan</h1><p>${tab === 'auto' ? 'We build the plan from your level. You follow it.' : 'Add your own tasks for today and later.'}</p></div>
    <button class="btn ghost small" onclick="planPrintable();">${icon('download')} Print</button></div>`;
    if (tab === 'manual') {
        const today = dayIndex(sp.start) >= 0 ? dayIndex(sp.start) : null;
        const list = sp.tasks.map((t, i) => ({ t, i })).filter(x => x.t.manual || today === null || x.t.day === today || (!x.t.done && x.t.day < today));
        return head + tabs + `<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:8px;flex-wrap:wrap">
        <input id="mtText" class="search" style="margin:0;flex:1;min-width:180px" placeholder="e.g. Learn 10 kanji from chapter 3" onkeydown="if(event.key==='Enter')addManualTask()">
        <button class="btn" onclick="addManualTask()">Add task</button></div></div>
      ${list.length ? `<div class="list">${list.map(x => `<div class="row" style="align-items:center">
          <button class="spk" onclick="toggleTask(${x.i})" aria-label="Tick">${x.t.done ? icon('check') : '○'}</button>
          <div class="main"><b style="${x.t.done ? 'text-decoration:line-through;color:var(--fg-muted)' : ''}">${x.t.text}</b></div>
          <button class="spk" onclick="removeTask(${x.i})" aria-label="Delete">${icon('trash')}</button></div>`).join('')}</div>`
            : '<div class="empty">No tasks yet. Add one above, or try the Auto plan.</div>'}`;
    }
    const today = dayIndex(sp.start);
    const total = sp.tasks.length, done = sp.tasks.filter(t => t.done).length, pct = total ? Math.round(done / total * 100) : 0;
    const form = `<div class="card" style="margin-bottom:14px"><div class="grid2">
      <div><label class="sub-text" style="display:block;margin-bottom:6px">Weeks</label><input id="apWeeks" class="search" style="margin:0" type="number" min="2" max="24" value="${sp.weeks || 8}"></div>
      <div><label class="sub-text" style="display:block;margin-bottom:6px">Minutes a day</label><select id="apMin" class="search" style="margin:0">${[15, 30, 45, 60].map(m => `<option ${m === (sp.minutes || 30) ? 'selected' : ''} value="${m}">${m} min</option>`).join('')}</select></div>
    </div><div class="controls" style="justify-content:flex-start;margin-top:12px"><button class="btn" onclick="makeAutoPlan()">${sp.tasks.length ? 'Create a new plan' : 'Create my plan'}</button></div></div>`;
    if (!sp.tasks.length)
        return head + tabs + form + '<div class="empty">Choose a length and daily time, then create your plan.</div>';
    const todayTasks = sp.tasks.map((t, i) => ({ t, i })).filter(x => x.t.day === today);
    const late = sp.tasks.map((t, i) => ({ t, i })).filter(x => !x.t.done && x.t.day < today);
    return head + tabs + form + `<div class="card" style="margin-bottom:14px"><b>${sp.weeks} weeks · ${done} of ${total} done</b>
      <div class="bar" style="margin:8px 0 0"><i style="width:${pct}%"></i></div>
      ${late.length ? `<div class="controls" style="justify-content:flex-start;margin-top:12px"><span class="sub-text">${late.length} missed</span><button class="btn ghost small" onclick="replanFromToday()">Move missed to today</button></div>` : ''}</div>
    <div class="section-title">Today · Day ${today + 1}</div>
    ${todayTasks.length ? `<div class="list">${todayTasks.map(x => `<div class="row" style="align-items:center">
        <button class="spk" onclick="toggleTask(${x.i})" aria-label="Tick">${x.t.done ? icon('check') : '○'}</button>
        <div class="main"><b style="${x.t.done ? 'text-decoration:line-through;color:var(--fg-muted)' : ''}">${x.t.text}</b></div></div>`).join('')}</div>` : '<div class="empty">Nothing planned for today.</div>'}`;
};
/* ── My words: your own words join flashcards, active recall and review ── */
function bankLimit() { return hasTier('premium') ? Infinity : 30; }
function addBankWord() {
    const jp = (document.getElementById('bkJp') || {}).value || '', r = (document.getElementById('bkR') || {}).value || '', en = (document.getElementById('bkEn') || {}).value || '';
    if (!jp.trim() || !en.trim())
        return toast('Add the word and its meaning');
    if (S.wordBank.length >= bankLimit()) {
        go('premium');
        return toast('Free accounts can save 30 words. Premium is unlimited.');
    }
    const item = { jp: jp.trim(), r: r.trim(), en: en.trim(), level: S.level };
    S.wordBank.push(item);
    bankIntoVocab(item);
    toast('Word saved');
    render();
}
function bankIntoVocab(it) {
    const lv = it.level || S.level;
    VOCAB[lv] = VOCAB[lv] || [];
    if (!VOCAB[lv].some(w => w.jp === it.jp))
        VOCAB[lv].push({ jp: it.jp, r: it.r || it.jp, kana: it.r || '', en: it.en, custom: true });
}
S.wordBank.forEach(bankIntoVocab);
function removeBankWord(i) { S.wordBank.splice(i, 1); render(); }
PAGES.bank = () => `<div class="page-h"><div><h1>My words</h1><p>${S.wordBank.length}${S.plan === 'free' ? ' of 30' : ''} words · they join flashcards, recall and review</p></div>
    <button class="btn ghost small" onclick="printWords()">${icon('download')} Print</button></div>
  <div class="card" style="margin-bottom:14px">
    <div class="grid2">
      <input id="bkJp" class="search" style="margin:0" placeholder="Word (e.g. 林)">
      <input id="bkR" class="search" style="margin:0" placeholder="Reading (e.g. はやし)">
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><input id="bkEn" class="search" style="margin:0;flex:1;min-width:180px" placeholder="Meaning (e.g. grove)" onkeydown="if(event.key==='Enter')addBankWord()"><button class="btn" onclick="addBankWord()">Add word</button></div>
  </div>
  ${S.wordBank.length ? `<div class="list">${S.wordBank.map((w, i) => `<div class="row" style="align-items:center">
      <div class="jp-big">${w.jp}<small>${w.r || ''}</small></div>
      <div class="main"><b>${w.en}</b><span>${w.level}</span></div>
      <button class="spk" onclick="speak('${(w.r || w.jp).replace(/'/g, '')}')" aria-label="Hear">${icon('speaker')}</button>
      <button class="spk" onclick="removeBankWord(${i})" aria-label="Delete">${icon('trash')}</button></div>`).join('')}</div>` : '<div class="empty">No words yet. Add a word you keep forgetting.</div>'}`;
function printWords() {
    printArea(`<h2>My words</h2><table><tr><th>Word</th><th>Reading</th><th>Meaning</th></tr>${S.wordBank.map(w => `<tr><td>${w.jp}</td><td>${w.r || ''}</td><td>${w.en}</td></tr>`).join('')}</table>`);
}
/* ── Print: one lesson's word list ── */
function printArea(html) {
    let a = document.getElementById('print-area');
    if (!a) {
        a = document.createElement('div');
        a.id = 'print-area';
        document.body.appendChild(a);
    }
    a.innerHTML = html;
    window.print();
}
function printLesson() {
    const st = S.study.vocab, book = bookOf(st.book);
    if (!book || !st.unit)
        return;
    const u = demoUnit(book, st.unit);
    printArea(`<h2>${book.unitName} ${st.unit} · ${book.name}</h2><table><tr><th>Word</th><th>Reading</th><th>Meaning</th></tr>${u.vocab.map(w => `<tr><td>${w.jp}</td><td>${w.romaji || ''}</td><td>${w.en}</td></tr>`).join('')}</table>`);
}
const _vocabPrintBase = PAGES.vocab;
PAGES.vocab = () => {
    const html = _vocabPrintBase(), st = S.study.vocab;
    if (!st.unit || S.wordIdx !== null)
        return html;
    return html + `<div style="margin-top:14px;text-align:center"><button class="btn ghost small" onclick="printLesson()">${icon('download')} Print this word list</button></div>`;
};
(function () {
    const css = `
  @media print{
    body *{visibility:hidden}
    #print-area, #print-area *{visibility:visible}
    #print-area{position:absolute;left:0;top:0;width:100%;padding:24px;color:#000;background:#fff;font-size:14px}
    #print-area table{width:100%;border-collapse:collapse}
    #print-area th,#print-area td{border:1px solid #999;padding:6px;text-align:left}
    #print-area li{margin:4px 0;list-style:none}
  }
  #print-area{display:none}
  @media print{ #print-area{display:block} }`;
    const el = document.createElement('style');
    el.id = 'v16-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* ── menu: new items and one renamed item ── */
const _renderBase16 = render;
render = function () { const o = _renderBase16(); return o; };
/* ══ v17: one "My Study" hub (plan + words), premium style, weak-word list ══ */
S.hubTab = S.hubTab || 'today';
function hubGo(t) { S.hubTab = t; render(); }
function hubTask(x) {
    return `<div class="hub-task ${x.t.done ? 'done' : ''}">
  <button class="hub-tick" onclick="toggleTask(${x.i})" aria-label="Tick task">${x.t.done ? '✓' : ''}</button><span>${x.t.text}</span>
  <button class="hub-x" onclick="removeTask(${x.i})" aria-label="Delete task">×</button></div>`;
}
function hubToday() {
    const d = dayIndex(S.studyPlan.start);
    return S.studyPlan.tasks.map((t, i) => ({ t, i })).filter(x => x.t.manual || x.t.day === d);
}
PAGES.hub = () => {
    const sp = S.studyPlan, list = hubToday(), done = list.filter(x => x.t.done).length;
    const pct = list.length ? Math.round(done / list.length * 100) : 0, weak = leeches().length;
    const hero = `<div class="hub-hero">
    <div class="hub-ring" style="--p:${pct}"><b>${pct}%</b></div>
    <div><div class="hub-kicker">MY STUDY · ${S.level}</div><h1>${done === list.length && list.length ? 'All done today' : list.length ? (list.length - done) + ' tasks left today' : 'Plan your day'}</h1>
    <div class="hub-chips"><span>🔥 ${streakDays()} ${streakDays() === 1 ? 'day' : 'days'}</span><span>⭐ ${xpTotal()} XP</span><span>単 ${S.wordBank.length} words</span></div></div></div>`;
    const tabs = `<div class="hub-tabs">${[['today', 'Today'], ['plan', 'Auto plan'], ['words', 'My words']].map(([k, l]) => `<button class="${S.hubTab === k ? 'on' : ''}" onclick="hubGo('${k}')">${l}</button>`).join('')}</div>`;
    let body = '';
    if (S.hubTab === 'today') {
        body = `<div class="hub-add"><input id="mtText" class="search" placeholder="Add a task, e.g. 10 kanji from chapter 3" onkeydown="if(event.key==='Enter')addManualTask()"><button class="btn" onclick="addManualTask()">Add</button></div>
    ${list.length ? list.map(hubTask).join('') : '<div class="empty">No tasks today. Add one, or create an auto plan.</div>'}
    <div class="hub-quick"><button onclick="rcOpen(false)"><b>思</b>Active recall</button><button onclick="rcOpen(true)"><b>弱</b>Weak words (${weak})</button><button onclick="planPrintable()"><b>印</b>Print plan</button></div>`;
    }
    else if (S.hubTab === 'plan') {
        if (S.plan === 'free')
            body = `<div class="hub-lock"><div>🔒</div><h2>Auto plan is Premium</h2><p>Pick how many weeks you have. We schedule lessons, reviews, kanji and checks for you.</p><button class="btn" onclick="go('premium')">See plans</button></div>`;
        else {
            const total = sp.tasks.filter(t => !t.manual), ok = total.filter(t => t.done).length, d = dayIndex(sp.start), late = total.filter(t => !t.done && t.day < d).length;
            const week = total.length ? [0, 1, 2, 3, 4, 5, 6].map(n => { const day = d + n, c = total.filter(t => t.day === day); return `<div class="hub-day ${n === 0 ? 'now' : ''}"><b>Day ${day + 1}</b><div>${c.length ? c.map(t => `<p>${t.done ? '✓ ' : ''}${t.text}</p>`).join('') : '<p>Rest</p>'}</div></div>`; }).join('') : '';
            body = `<div class="card hub-form"><label>Weeks<input id="apWeeks" class="search" type="number" min="2" max="24" value="${sp.weeks || 8}"></label>
        <label>Minutes a day<select id="apMin" class="search">${[15, 30, 45, 60].map(m => `<option value="${m}" ${m === (sp.minutes || 30) ? 'selected' : ''}>${m} min</option>`).join('')}</select></label>
        <button class="btn" onclick="makeAutoPlan()">${total.length ? 'Create new plan' : 'Create my plan'}</button></div>
        ${total.length ? `<div class="card" style="margin-bottom:12px"><b>${ok} of ${total.length} tasks done</b><div class="bar" style="margin-top:8px"><i style="width:${Math.round(ok / total.length * 100)}%"></i></div>
          ${late ? `<button class="btn ghost small" style="margin-top:10px" onclick="replanFromToday()">Move ${late} missed to today</button>` : ''}</div><div class="section-title">Next 7 days</div>${week}` : '<div class="empty">Choose weeks and daily time, then create your plan.</div>'}`;
        }
    }
    else {
        body = `<div class="card hub-words-form"><input id="bkJp" class="search" placeholder="Word 林"><input id="bkR" class="search" placeholder="Reading はやし"><input id="bkEn" class="search" placeholder="Meaning" onkeydown="if(event.key==='Enter')addBankWord()"><button class="btn" onclick="addBankWord()">Add word</button></div>
    ${S.wordBank.length ? `<div class="hub-words">${S.wordBank.map((w, i) => `<div class="hub-word"><button class="hub-x" onclick="removeBankWord(${i})" aria-label="Delete word">×</button><div class="jp">${w.jp}</div><small>${w.r || ''}</small><p>${w.en}</p><button class="hub-hear" onclick="speak(S.wordBank[${i}].r||S.wordBank[${i}].jp)">Hear</button></div>`).join('')}</div>
      <div style="margin-top:12px"><button class="btn ghost" style="width:100%" onclick="printWords()">Print list</button></div>` : '<div class="empty">Save words you keep forgetting. They join recall and review.</div>'}`;
    }
    return hero + tabs + body;
};
PAGES.plan = () => { S.section = 'hub'; return PAGES.hub(); };
PAGES.bank = () => { S.section = 'hub'; S.hubTab = 'words'; return PAGES.hub(); };
const _recall17 = PAGES.recall;
PAGES.recall = () => {
    const html = _recall17();
    if (!RC.weak)
        return html;
    const w = leeches().sort((a, b) => S.lapses[cardKey(b)] - S.lapses[cardKey(a)]);
    return html + (w.length ? `<div class="section-title">Your weak words</div><div class="list">${w.map(c => `<div class="row"><div class="jp-big">${c.jp}<small>${c.kana || c.r || ''}</small></div><div class="row-main main"><b>${c.en}</b></div><span class="tag">missed ${S.lapses[cardKey(c)]}×</span></div>`).join('')}</div>` : '');
};
document.querySelector('.drawer [data-go="bank"]')?.remove();
document.head.insertAdjacentHTML('beforeend', `<style>
.hub-hero{display:flex;gap:16px;align-items:center;padding:20px;border-radius:26px;background:linear-gradient(140deg,#1B2238,#2E3A66);color:#fff;margin-bottom:14px;border:1px solid rgba(244,194,122,.35)}
.hub-hero h1{font-size:21px;margin:2px 0 8px}.hub-kicker{font-size:11px;letter-spacing:.12em;color:#F4C27A;font-weight:800}
.hub-chips{display:flex;gap:6px;flex-wrap:wrap}.hub-chips span{font-size:12px;background:rgba(255,255,255,.12);border-radius:99px;padding:4px 9px}
.hub-ring{width:84px;height:84px;flex:none;border-radius:50%;display:grid;place-items:center;background:radial-gradient(#252e52 58%,transparent 60%),conic-gradient(#F4C27A calc(var(--p)*1%),rgba(255,255,255,.18) 0)}
.hub-tabs{display:grid;grid-template-columns:repeat(3,1fr);background:var(--bg-secondary);border-radius:16px;padding:4px;margin-bottom:14px}
.hub-tabs button{border:0;background:none;color:var(--fg-muted);font:700 13px inherit;font-family:inherit;padding:11px 4px;border-radius:12px;cursor:pointer}
.hub-tabs button.on{background:var(--card);color:var(--fg);box-shadow:var(--shadow-sm)}
.hub-add{display:flex;gap:8px;margin-bottom:12px}.hub-add input{margin:0;flex:1;min-width:0}
.hub-task{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--border);border-radius:16px;padding:13px;margin-bottom:9px}
.hub-task span{flex:1;font-weight:600;font-size:14px}.hub-task.done span{text-decoration:line-through;color:var(--fg-muted)}
.hub-tick{width:30px;height:30px;flex:none;border-radius:10px;border:2px solid var(--border-strong);background:none;color:#fff;font-weight:800;cursor:pointer}
.done .hub-tick{background:var(--success);border-color:var(--success)}
.hub-x{border:0;background:none;color:var(--fg-muted);font-size:22px;cursor:pointer;padding:2px 6px}
.hub-quick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
.hub-quick button{border:1px solid var(--border);background:var(--card);color:var(--fg);border-radius:16px;padding:12px 4px;font-size:12px;font-weight:700;font-family:inherit;cursor:pointer}
.hub-quick b{display:block;font-size:22px;color:var(--accent)}
.hub-form{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.hub-form label{font-size:12px;font-weight:700;color:var(--fg-muted)}.hub-form .search{margin:6px 0 0;width:100%}.hub-form .btn{grid-column:1/-1}
.hub-day{display:flex;gap:12px;border-left:3px solid var(--border-strong);padding:4px 0 10px 12px}.hub-day.now{border-color:var(--accent)}.hub-day b{font-size:12px;min-width:52px}.hub-day p{font-size:13px;margin-bottom:3px}
.hub-words-form{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.hub-words-form .search{margin:0;width:100%;min-width:0}.hub-words-form #bkEn,.hub-words-form .btn{grid-column:1/-1}
.hub-words{display:grid;grid-template-columns:1fr 1fr;gap:10px}.hub-word{position:relative;background:var(--card);border:1px solid var(--border);border-top:4px solid var(--accent);border-radius:16px;padding:14px;text-align:center;min-width:0;overflow-wrap:anywhere}
.hub-word .jp{font-size:28px;font-weight:700}.hub-word small{color:var(--fg-muted)}.hub-word p{font-size:13px;margin:6px 0}.hub-word .hub-x{position:absolute;right:2px;top:0}
.hub-hear{border:0;background:var(--primary-dim);color:var(--primary);border-radius:99px;padding:5px 14px;font-weight:700;cursor:pointer}
.hub-lock{text-align:center;background:var(--card);border:2px solid #F4C27A;border-radius:22px;padding:28px 18px}.hub-lock div{font-size:34px}.hub-lock p{color:var(--fg-muted);margin:8px 0 16px;font-size:14px}
</style>`);
/* ══════════ SHIN KANZEN MASTER N3 · Grammar (N3) ══════════
   Navigation follows the book index: Book → Part → Lesson → Pattern,
   Lesson → Practice & Review → Test. Book page ends with Practice for Revision and Mock Test.
   Data: GRAMMAR_BOOKS.N3.shinkanzen, inside js/data/nz-grammar-n3.js. Order and grouping unchanged.
   ═══════════════════════════════════════════════════════════════════════════ */
S.skm = S.skm || { view: 'book', part: null, lesson: null, pat: 0, test: null, tab: 'patterns', ans: {}, shown: {} };
const SKM = () => (typeof GRAMMAR_BOOKS !== 'undefined' && GRAMMAR_BOOKS.N3 && GRAMMAR_BOOKS.N3.shinkanzen) || { lessons: [], sets: [] };
const skmLesson = (id) => SKM().lessons.find(l => l.id === id);
const skmSet = (id) => SKM().sets.find(s => s.id === id);
const skmSetsFor = (id) => SKM().sets.filter(s => (s.lessons || []).includes(id));
const eh = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sayAttr = (t) => `speak(decodeURIComponent('${encodeURIComponent(t || '')}'))`;
const SKM_KIND = { practice: 'Practice', review: 'Review test', mock: 'Mock test', onepoint: 'One-point lesson' };
function skmParts() {
    const out = {}, order = [];
    SKM().lessons.forEach(l => {
        const m = (l.sec || '').match(/Part\s*(\d+)/), key = m ? 'part' + m[1] : 'other';
        if (!out[key]) {
            out[key] = { key, name: 'Part ' + (m ? m[1] : ''), groups: [] };
            order.push(key);
        }
        let g = out[key].groups.find(x => x.label === l.sec);
        if (!g) {
            g = { label: l.sec, lessons: [] };
            out[key].groups.push(g);
        }
        g.lessons.push(l);
    });
    return order.map(k => out[k]);
}
const skmPatternCount = () => SKM().lessons.reduce((a, l) => a + (l.p || []).length, 0);
function skmGo(view, extra) { Object.assign(S.skm, { view }, extra || {}); window.scrollTo({ top: 0, behavior: 'instant' }); render(); }
function skmOpen() { S.study.gram.book = 'skm-n3'; skmGo('book', { part: null, lesson: null, pat: 0, test: null }); }
function skmClose() { S.study.gram.book = null; render(); }
function skmBack() {
    const s = S.skm;
    if (s.view === 'part')
        return skmGo('book', { part: null });
    if (s.view === 'lesson')
        return skmGo('part', { lesson: null });
    if (s.view === 'lessonTests')
        return skmGo('lesson');
    if (s.view === 'pat')
        return skmGo('lesson');
    if (s.view === 'test') {
        const t = skmSet(s.test);
        return skmGo(t && t.lessons && t.lessons.length && t.kind === 'practice' ? 'lessonTests' : 'book', { test: null });
    }
    return skmClose();
}
function skmPick(setId, key, letter) {
    const k = setId + '|' + key;
    if (S.skm.ans[k])
        return;
    S.skm.ans[k] = letter;
    render();
}
function skmCheck(setId) { S.skm.shown[setId] = true; render(); }
function skmReset(setId) { Object.keys(S.skm.ans).forEach(k => { if (k.indexOf(setId + '|') === 0)
    delete S.skm.ans[k]; }); delete S.skm.shown[setId]; render(); }
/* Entry card in Grammar · N3 */
function skmCardHTML() {
    return `<div class="card click" role="button" tabindex="0" onclick="skmOpen()">
    <div class="chip" style="background:var(--primary-dim);color:var(--primary)">新</div>
    <b>Shin Kanzen Master N3</b>
    <div class="sub-text">新完全マスター 文法 N3 · ${SKM().lessons.length} lessons · ${skmPatternCount()} patterns</div>
    <span class="tag" style="margin-top:8px">Open</span></div>`;
}
/* Book main page: Parts, then Practice for Revision and Mock Test */
function skmBookPage() {
    const parts = skmParts();
    const reviews = SKM().sets.filter(s => s.kind === 'review');
    const mocks = SKM().sets.filter(s => s.kind === 'mock');
    return `<button class="crumb" onclick="skmClose()">← Books</button>
    <div class="page-h"><div><h1>Shin Kanzen Master N3</h1><p>新完全マスター 文法 N3 · ${SKM().lessons.length} lessons · ${skmPatternCount()} patterns</p></div></div>
    <div class="section-title">Skills development · 実力養成編</div>
    <div class="list">${parts.map(p => `<div class="row click" role="button" tabindex="0" onclick="skmGo('part',{part:'${p.key}'})">
        <div class="chip">${p.name.replace('Part ', '')}</div>
        <div class="main"><b>${p.name}</b><span>${p.groups.length} section${p.groups.length > 1 ? 's' : ''} · ${p.groups.reduce((a, g) => a + g.lessons.length, 0)} lessons</span></div>
        <span class="tag">Open</span></div>`).join('')}</div>
    <div class="section-title">Practice for revision</div>
    <div class="list">${reviews.map(s => `<div class="row click" role="button" tabindex="0" onclick="skmGo('test',{test:'${s.id}'})">
        <div class="chip" style="background:var(--soft);color:var(--accent)">R</div>
        <div class="main"><b>${eh(s.title)}</b><span>${eh(s.titleEn || SKM_KIND[s.kind])} · ${skmQuestions(s)} questions</span></div>
        <span class="tag">Start</span></div>`).join('')}</div>
    <div class="section-title">Mock test</div>
    <div class="list">${mocks.map(s => `<div class="row click" role="button" tabindex="0" onclick="skmGo('test',{test:'${s.id}'})">
        <div class="chip" style="background:var(--n1-dim);color:var(--n1)">M</div>
        <div class="main"><b>${eh(s.title)}</b><span>${eh(s.titleEn || SKM_KIND[s.kind])} · ${skmQuestions(s)} questions</span></div>
        <span class="tag">Start</span></div>`).join('')}</div>`;
}
const skmQuestions = (s) => (s.sections || []).reduce((a, x) => a + (x.items || []).length, 0);
/* Part page: its sections (groups) and lessons, in book order */
function skmPartPage(key) {
    const p = skmParts().find(x => x.key === key);
    if (!p)
        return skmBookPage();
    return `<button class="crumb" onclick="skmBack()">← Contents</button>
    <div class="page-h"><div><h1>${p.name}</h1><p>${p.groups.length} section${p.groups.length > 1 ? 's' : ''}</p></div></div>
    ${p.groups.map(g => {
        const [head, sub] = g.label.split(' — ');
        return `<div class="section-title">${eh(head)}</div>${sub ? `<p class="sub-text" style="margin:-4px 0 10px">${eh(sub)}</p>` : ''}
        <div class="list">${g.lessons.map(l => `<div class="row click" role="button" tabindex="0" onclick="skmGo('lesson',{lesson:'${l.id}',tab:'patterns'})">
          <div class="chip">${eh((l.t.match(/第?(\d+)課|([A-J])/) || [])[1] || (l.t.match(/([A-J])/) || [])[1] || '•')}</div>
          <div class="main"><b>${eh(l.t)}</b><span>${eh(l.tEn || '')}${l.tEn ? ' · ' : ''}${eh(l.jp)}${l.jp ? ' · ' : ''}${(l.p || []).length} patterns</span></div>
          <span class="tag">Open</span></div>`).join('')}</div>`;
    }).join('')}`;
}
/* Lesson page: Patterns tab and Practice & Review tab */
function skmLessonPage(id) {
    const l = skmLesson(id);
    if (!l)
        return skmBookPage();
    const sets = skmSetsFor(id), tab = S.skm.tab || 'patterns', part = skmParts().find(p => p.groups.some(g => g.lessons.some(x => x.id === id)));
    const tabs = `<div class="controls" style="justify-content:flex-start;margin:0 0 14px">
    <button class="btn small ${tab === 'patterns' ? '' : 'ghost'}" onclick="S.skm.tab='patterns';render()">Patterns</button>
    ${sets.length ? `<button class="btn small ${tab === 'practice' ? '' : 'ghost'}" onclick="S.skm.tab='practice';render()">Practice & Review</button>` : ''}</div>`;
    let body;
    if (tab === 'practice' && sets.length) {
        body = `<div class="list">${sets.map(s => `<div class="row click" role="button" tabindex="0" onclick="skmGo('test',{test:'${s.id}'})">
      <div class="chip" style="background:var(--soft);color:var(--accent)">${s.kind === 'review' ? 'R' : s.kind === 'onepoint' ? '1' : 'P'}</div>
      <div class="main"><b>${eh(s.title)}</b><span>${eh(s.titleEn || SKM_KIND[s.kind])} · ${skmQuestions(s)} questions</span></div>
      <span class="tag">Start</span></div>`).join('')}</div>`;
    }
    else {
        body = `<div class="list">${(l.p || []).map((p, i) => `<div class="row click" role="button" tabindex="0" onclick="skmGo('pat',{lesson:'${l.id}',pat:${i}})">
      <div class="chip">${i + 1}</div>
      <div class="main"><b>${eh(p.t)}</b><span>${eh(p.c)}</span></div>
      <span class="tag">Read</span></div>`).join('')}</div>`;
    }
    return `<button class="crumb" onclick="skmBack()">← ${part ? part.name : 'Contents'}</button>
    <div class="page-h"><div><h1>${eh(l.t)}</h1><p>${l.tEn ? eh(l.tEn) + ' · ' : ''}${eh(l.jp)}</p></div></div>${tabs}${body}`;
}
/* Pattern detail: meaning, explanation, examples, previous / next */
function skmPatPage(id, i) {
    const l = skmLesson(id), p = l && l.p[i];
    if (!p)
        return skmBookPage();
    const prev = l.p[i - 1], next = l.p[i + 1];
    return `<button class="crumb" onclick="skmBack()">← ${eh(l.t)}</button>
    <div class="detail-head">
      <div class="detail-kicker">${eh(l.t)} · Pattern ${i + 1} of ${l.p.length}</div>
      <div class="detail-form jp">${eh(p.t)}</div>
      ${p.c ? `<div class="detail-romaji">${eh(p.c)}</div>` : ''}
      <div class="detail-meaning">${eh(p.m)}</div>
    </div>
    ${p.n ? `<section class="detail-sec"><h3>How it is used</h3><p>${eh(p.n)}</p></section>` : ''}
    <section class="detail-sec"><h3>Examples</h3>
      ${(p.ex || []).map(([jp, en]) => `<div class="example nophoto" style="padding:12px 0;border-top:1px dashed var(--line)">
        <div class="example-text"><div class="example-jp jp">${eh(jp)}</div><div class="example-en">${eh(en)}</div></div>
        <button class="spk" onclick="${sayAttr(jp)}" aria-label="Hear example">${icon('speaker')}</button></div>`).join('')}
    </section>
    <div class="detail-nav">
      <button class="btn btn-ghost" ${prev ? '' : 'disabled'} onclick="skmGo('pat',{lesson:'${l.id}',pat:${i - 1}})">← Previous</button>
      <button class="btn" ${next ? '' : 'disabled'} onclick="skmGo('pat',{lesson:'${l.id}',pat:${i + 1}})">Next pattern →</button>
    </div>`;
}
/* Practice, review and mock test pages: answer, check, see the correct answer */
function skmTestPage(id) {
    const t = skmSet(id);
    if (!t)
        return skmBookPage();
    const shown = !!S.skm.shown[id];
    let total = 0, right = 0;
    const secs = (t.sections || []).map((sec, si) => {
        const items = (sec.items || []).map((it, ii) => {
            total++;
            const key = id + '|' + si + '-' + it.no, chosen = S.skm.ans[key], correct = it.ans;
            if (shown && chosen === correct)
                right++;
            const norm = (x) => String(x == null ? '' : x).replace(/[\s　]/g, '');
            if (!(it.opts || []).length) {
                /* fill-in-the-blank: type the missing word */
                if (shown && norm(chosen) === norm(correct))
                    right++;
                return `<div class="card" data-skm-item="1" style="margin-bottom:10px">
          <div class="jp" style="font-size:16px;font-weight:600;margin-bottom:8px">${eh(it.no)}. ${eh(it.stem)}</div>
          <div class="controls" style="justify-content:flex-start;margin:0;gap:8px">
            <input class="search" style="margin:0;flex:1;min-width:120px" placeholder="Type the word" value="${eh(chosen || '')}" ${shown ? 'disabled' : ''} oninput="S.skm.ans['${key}']=this.value" aria-label="Your answer">
            ${shown ? `<span class="tag" style="${norm(chosen) === norm(correct) ? 'background:var(--ok);color:#fff' : 'background:var(--bad);color:#fff'}">${norm(chosen) === norm(correct) ? '✓' : 'Answer: ' + eh(correct)}</span>` : ''}
          </div></div>`;
            }
            return `<div class="card" data-skm-item="1" style="margin-bottom:10px">
        <div class="jp" style="font-size:16px;font-weight:600;margin-bottom:8px">${eh(it.no)}. ${eh(it.stem)}</div>
        <div class="controls" style="justify-content:flex-start;margin:0">${(it.opts || []).map(o => {
                const letter = o.charAt(0), cls = shown ? (letter === correct ? 'ok' : (letter === chosen ? 'bad' : '')) : (letter === chosen ? 'on' : '');
                return `<button class="btn small ${cls === 'on' ? '' : 'ghost'}" style="${cls === 'ok' ? 'background:var(--ok);color:#fff;border-color:var(--ok)' : cls === 'bad' ? 'background:var(--bad);color:#fff;border-color:var(--bad)' : ''}" onclick="skmPick('${id}','${si}-${it.no}','${letter}')">${eh(o)}</button>`;
            }).join('')}</div></div>`;
        }).join('');
        return `${sec.heading ? `<div class="section-title">${eh(sec.heading)}${sec.headingEn ? ' · ' + eh(sec.headingEn) : ''}</div>` : ''}${sec.instruction ? `<p class="sub-text" style="margin:-4px 0 10px">${eh(sec.instruction)}${sec.instructionEn ? `<br><i>${eh(sec.instructionEn)}</i>` : ''}</p>` : ''}${sec.passage ? `<div class="card jp" style="line-height:1.9;margin-bottom:10px">${eh(sec.passage)}</div>` : ''}${items}`;
    }).join('');
    const answered = Object.keys(S.skm.ans).filter(k => k.indexOf(id + '|') === 0).length;
    return `<button class="crumb" onclick="skmBack()">← Back</button>
    <div class="page-h"><div><h1>${eh(t.title)}</h1><p>${eh(t.titleEn || SKM_KIND[t.kind])} · ${total} questions</p></div></div>
    ${secs}
    <div class="controls" style="justify-content:space-between;margin-top:6px">
      ${shown ? `<span class="tag">Score ${right} / ${total}</span><button class="btn ghost" onclick="skmReset('${id}')">Try again</button>`
        : `<span class="sub-text">${answered} of ${total} answered</span><button class="btn" onclick="skmCheck('${id}')">Check answers</button>`}
    </div>`;
}
function skmPage() {
    const s = S.skm;
    if (s.view === 'part')
        return skmPartPage(s.part);
    if (s.view === 'lesson')
        return skmLessonPage(s.lesson);
    if (s.view === 'pat')
        return skmPatPage(s.lesson, s.pat);
    if (s.view === 'test')
        return skmTestPage(s.test);
    if (s.view === 'lessonTests')
        return skmLessonPage(s.lesson);
    return skmBookPage();
}
/* Grammar · N3 entry: add the book card above the existing N3 books; open the book when it is chosen */
const _gramBeforeSkm = PAGES.grammar;
PAGES.grammar = () => {
    if (S.study.gram.book === 'skm-n3')
        return skmPage();
    const html = _gramBeforeSkm();
    if (S.level === 'N3' && !S.study.gram.book && html.indexOf('<div class="grid">') > -1)
        return html.replace('<div class="grid">', '<div class="grid">' + skmCardHTML());
    return html;
};
/* Shin Kanzen: chips without inline colours get a visible number */
(function () { const st = document.createElement('style'); st.id = 'skm-chip-css'; st.textContent = '#main .row > .chip:not([style]){background:var(--soft);color:var(--accent);font-weight:800}'; document.head.appendChild(st); })();
/* ══════════ SHIN KANZEN · ENGLISH-FIRST LABELS + MOCK-STYLE TESTS ══════════
   These definitions replace the earlier ones (function declarations: the last one wins).
   Japanese grammar forms stay as the book has them; all labels around them are English.
   ═══════════════════════════════════════════════════════════════════════════ */
function skmBookPage() {
    const parts = skmParts();
    const reviews = SKM().sets.filter(s => s.kind === 'review');
    const mocks = SKM().sets.filter(s => s.kind === 'mock');
    const row = (s, chip, chipStyle) => `<div class="row click" role="button" tabindex="0" onclick="skmGo('test',{test:'${s.id}'})">
      <div class="chip" style="${chipStyle}">${chip}</div>
      <div class="main"><b>${eh(s.titleEn || s.title)}</b><span>${eh(s.title)} · ${skmQuestions(s)} questions</span></div>
      <span class="tag">Start</span></div>`;
    return `<button class="crumb" onclick="skmClose()">← Books</button>
    <div class="page-h"><div><h1>Shin Kanzen Master N3</h1><p>Grammar · ${SKM().lessons.length} lessons · ${skmPatternCount()} patterns</p></div></div>
    <div class="section-title">Parts</div>
    <div class="list">${parts.map(p => `<div class="row click" role="button" tabindex="0" onclick="skmGo('part',{part:'${p.key}'})">
        <div class="chip">${p.name.replace('Part ', '')}</div>
        <div class="main"><b>${p.name}</b><span>${p.groups.length} section${p.groups.length > 1 ? 's' : ''} · ${p.groups.reduce((a, g) => a + g.lessons.length, 0)} lessons</span></div>
        <span class="tag">Open</span></div>`).join('')}</div>
    <div class="section-title">Practice for revision</div>
    <div class="list">${reviews.map(s => row(s, 'R', 'background:var(--soft);color:var(--accent)')).join('')}</div>
    <div class="section-title">Mock test</div>
    <div class="list">${mocks.map(s => row(s, 'M', 'background:var(--n1-dim);color:var(--n1)')).join('')}</div>`;
}
function skmPartPage(key) {
    const p = skmParts().find(x => x.key === key);
    if (!p)
        return skmBookPage();
    return `<button class="crumb" onclick="skmBack()">← Contents</button>
    <div class="page-h"><div><h1>${p.name}</h1><p>${p.groups.length} section${p.groups.length > 1 ? 's' : ''} · ${p.groups.reduce((a, g) => a + g.lessons.length, 0)} lessons</p></div></div>
    ${p.groups.map(g => {
        const [head, sub] = g.label.split(' — ');
        return `<div class="section-title">${eh(sub || head)}</div>${sub ? `<p class="sub-text" style="margin:-4px 0 10px">${eh(head)}</p>` : ''}
        <div class="list">${g.lessons.map(l => `<div class="row click" role="button" tabindex="0" onclick="skmGo('lesson',{lesson:'${l.id}',tab:'patterns'})">
          <div class="chip">${eh((l.tEn || '').replace(/^Lesson\s*/, '') || '•')}</div>
          <div class="main"><b>${eh(l.tEn || l.t)}</b><span>${eh(l.t)} · ${(l.p || []).length} patterns</span></div>
          <span class="tag">Open</span></div>`).join('')}</div>`;
    }).join('')}`;
}
function skmLessonPage(id) {
    const l = skmLesson(id);
    if (!l)
        return skmBookPage();
    const sets = skmSetsFor(id), tab = S.skm.tab || 'patterns', part = skmParts().find(p => p.groups.some(g => g.lessons.some(x => x.id === id)));
    const tabs = `<div class="controls" style="justify-content:flex-start;margin:0 0 14px">
    <button class="btn small ${tab === 'patterns' ? '' : 'ghost'}" onclick="S.skm.tab='patterns';render()">Patterns</button>
    ${sets.length ? `<button class="btn small ${tab === 'practice' ? '' : 'ghost'}" onclick="S.skm.tab='practice';render()">Practice & Review</button>` : ''}</div>`;
    let body;
    if (tab === 'practice' && sets.length) {
        body = `<div class="list">${sets.map(s => `<div class="row click" role="button" tabindex="0" onclick="skmGo('test',{test:'${s.id}'})">
      <div class="chip" style="background:var(--soft);color:var(--accent)">${s.kind === 'review' ? 'R' : s.kind === 'onepoint' ? '1' : 'P'}</div>
      <div class="main"><b>${eh(s.titleEn || s.title)}</b><span>${eh(s.title)} · ${skmQuestions(s)} questions</span></div>
      <span class="tag">Start</span></div>`).join('')}</div>`;
    }
    else {
        body = `<div class="list">${(l.p || []).map((p, i) => `<div class="row click" role="button" tabindex="0" onclick="skmGo('pat',{lesson:'${l.id}',pat:${i}})">
      <div class="chip">${i + 1}</div>
      <div class="main"><b class="jp">${eh(p.t)}</b><span>${eh(p.m || p.c || '')}</span></div>
      <span class="tag">Read</span></div>`).join('')}</div>`;
    }
    return `<button class="crumb" onclick="skmBack()">← ${part ? part.name : 'Contents'}</button>
    <div class="page-h"><div><h1>${eh(l.tEn || l.t)}</h1><p>${eh(l.t)}${l.jp ? ' · ' + eh(l.jp) : ''}</p></div></div>${tabs}${body}`;
}
function skmTestPage(id) {
    const t = skmSet(id);
    if (!t)
        return skmBookPage();
    const shown = !!S.skm.shown[id];
    let total = 0, right = 0, answered = 0, qn = 0;
    const norm = (x) => String(x == null ? '' : x).replace(/[\s　]/g, '');
    const optText = (o) => String(o).replace(/^[a-dA-D①-④1-4]\s*/, '');
    const secs = (t.sections || []).map((sec, si) => {
        const items = (sec.items || []).map(it => {
            total++;
            qn++;
            const key = id + '|' + si + '-' + it.no, chosen = S.skm.ans[key], correct = it.ans;
            if (chosen !== undefined && String(chosen).trim() !== '')
                answered++;
            const isRight = shown && (it.opts && it.opts.length ? chosen === correct : norm(chosen) === norm(correct));
            if (isRight)
                right++;
            const head = `<div class="ml-qn">Question ${qn}</div><div class="ml-stem jp">${eh(it.stem)}</div>`;
            if (!(it.opts || []).length) {
                return `<div class="ml-q card" data-skm-item="1">${head}
          <div class="controls" style="justify-content:flex-start;margin:8px 0 0;gap:8px">
            <input class="search" style="margin:0;flex:1;min-width:120px" placeholder="Type your answer" value="${eh(chosen || '')}" ${shown ? 'disabled' : ''} oninput="S.skm.ans['${key}']=this.value" aria-label="Your answer">
            ${shown ? `<span class="tag" style="${isRight ? 'background:var(--ok);color:#fff' : 'background:var(--bad);color:#fff'}">${isRight ? 'Correct' : 'Answer: ' + eh(correct)}</span>` : ''}
          </div></div>`;
            }
            return `<div class="ml-q card" data-skm-item="1">${head}
        <div class="ml-opts">${it.opts.map(o => {
                const letter = String(o).charAt(0).toLowerCase();
                const cls = shown ? (letter === correct ? 'right' : (letter === chosen ? 'wrong' : '')) : (letter === chosen ? 'on' : '');
                return `<button class="ml-opt ${cls}" style="${cls === 'right' ? 'border-color:var(--ok);background:var(--success-dim);font-weight:600' : cls === 'wrong' ? 'border-color:var(--bad);background:var(--danger-dim)' : ''}" onclick="skmPick('${id}','${si}-${it.no}','${letter}')"><span class="tag">${letter.toUpperCase()}</span><span class="jp">${eh(optText(o))}</span></button>`;
            }).join('')}</div>
        ${shown ? `<div class="sub-text" style="margin-top:6px">Correct answer: <b>${eh(correct.toUpperCase())}</b></div>` : ''}</div>`;
        }).join('');
        return `<div class="ml-mondai"><h3>${eh(sec.headingEn || sec.heading || '')}</h3>
      ${sec.heading && sec.headingEn ? `<div class="sub-text">${eh(sec.heading)}</div>` : ''}
      ${sec.instructionEn ? `<div class="ml-ins">${eh(sec.instructionEn)}</div>` : ''}
      ${sec.instruction ? `<div class="sub-text jp">${eh(sec.instruction)}</div>` : ''}
      ${sec.passage ? `<div class="ml-pass jp">${eh(sec.passage)}</div>` : ''}</div>${items}`;
    }).join('');
    const pct = total ? Math.round(right / total * 100) : 0;
    return `<button class="crumb" onclick="skmBack()">← Back</button>
    <div class="page-h"><div><h1>${eh(t.titleEn || t.title)}</h1><p>${eh(t.title)} · ${SKM_KIND[t.kind] || ''}</p></div></div>
    <div class="ml-stats">
      <div class="ml-stat"><b>${total}</b><span>Questions</span></div>
      <div class="ml-stat"><b>${answered}</b><span>Answered</span></div>
      <div class="ml-stat"><b>${shown ? pct + '%' : '—'}</b><span>Score</span></div>
    </div>
    ${shown ? `<div class="card ml-result" style="margin-bottom:14px"><b>${right} of ${total} correct</b>
      <div class="ml-progbar" style="margin-top:8px"><i style="width:${pct}%"></i></div></div>` : ''}
    ${secs}
    <div class="controls" style="justify-content:space-between;margin-top:8px">
      ${shown ? `<button class="btn ghost" onclick="skmReset('${id}')">Try again</button><button class="btn" onclick="skmBack()">Finish</button>`
        : `<span class="sub-text">${answered} of ${total} answered</span><button class="btn" onclick="skmCheck('${id}')">Check answers</button>`}
    </div>`;
}
/* ══════════ Lesson chips and book icons (kanji, vermilion) ══════════ */
const BOOK_ICON = { 'sm-n3': '総', 'mnn-n3': '本', 'skm-n3': '新', 'mnn1': '本', 'mnn2': '本', 'sm-n2': '総', 'sm-n1': '総' };
const lessonShortLabel = (l) => {
    const m = String(l.tEn || '').match(/Lesson\s*(\S+)\s*$/);
    return m ? m[1] : '•';
};
const bookIconHTML = (id) => `<div class="chip" style="width:52px;height:52px;font-size:26px;border-radius:16px;background:var(--accent);color:#fff;font-family:var(--font-jp,'Noto Serif JP',serif)">${BOOK_ICON[id] || '書'}</div>`;
function bookPicker(sec, title) {
    const books = BOOKS[S.level] || [];
    return `<div class="page-h"><div><h1>${title} ${pill()}</h1><p>Choose a book for ${S.level}</p></div></div>
    <div class="grid">${books.map(b => `
      <div class="card click" role="button" tabindex="0" onclick="pickBook('${sec}','${b.id}')">
        ${bookIconHTML(b.id)}
        <b style="display:block;margin-top:12px">${b.name}</b>
        <div class="sub-text">${b.units} ${b.unitName === 'Week' ? 'weeks' : 'lessons'}</div>
      </div>`).join('')}</div>`;
}
function skmCardHTML() {
    return `<div class="card click" role="button" tabindex="0" onclick="skmOpen()">
    ${bookIconHTML('skm-n3')}
    <b style="display:block;margin-top:12px">Shin Kanzen Master N3</b>
    <div class="sub-text">新完全マスター 文法 N3 · ${SKM().lessons.length} lessons · ${skmPatternCount()} patterns</div>
    <span class="tag" style="margin-top:8px">Open</span></div>`;
}
function skmPartPage(key) {
    const p = skmParts().find(x => x.key === key);
    if (!p)
        return skmBookPage();
    return `<button class="crumb" onclick="skmBack()">← Contents</button>
    <div class="page-h"><div><h1>${p.name}</h1><p>${p.groups.length} section${p.groups.length > 1 ? 's' : ''} · ${p.groups.reduce((a, g) => a + g.lessons.length, 0)} lessons</p></div></div>
    ${p.groups.map(g => {
        const [head, sub] = g.label.split(' — ');
        return `<div class="section-title">${eh(sub || head)}</div>${sub ? `<p class="sub-text" style="margin:-4px 0 10px">${eh(head)}</p>` : ''}
        <div class="list">${g.lessons.map(l => `<div class="row click" role="button" tabindex="0" onclick="skmGo('lesson',{lesson:'${l.id}',tab:'patterns'})">
          <div class="chip" style="background:var(--accent);color:#fff;font-weight:800">${eh(lessonShortLabel(l))}</div>
          <div class="main"><b>Lesson ${eh(lessonShortLabel(l))}</b><span>${eh(l.t)} · ${(l.p || []).length} patterns</span></div>
          <span class="tag">Open</span></div>`).join('')}</div>`;
    }).join('')}`;
}
/* ══════════ Book kanji icon on the lesson list of single-book levels (N5, N4 …) ══════════ */
const _unitListIconBase = unitList;
unitList = function (sec, book, title) {
    const html = _unitListIconBase(sec, book, title);
    const i = html.indexOf('<div class="page-h">');
    if (i < 0 || !book || !BOOK_ICON[book.id])
        return html;
    return html.slice(0, i) + '<div style="margin:4px 0 10px">' + bookIconHTML(book.id) + '</div>' + html.slice(i);
};
/* ══════════ Settings persistence: accent colour and theme survive reload ══════════ */
if (typeof SAVE_KEYS !== 'undefined' && SAVE_KEYS.indexOf('accent') < 0)
    SAVE_KEYS.push('accent');
S.accent = S.accent || 'vermilion';
function setAccent(n) { S.accent = n; document.body.dataset.accent = n; toast('Colour updated'); saveState(); render(); }
const _renderAccent = render;
render = function () {
    document.body.dataset.accent = S.accent || 'vermilion';
    return _renderAccent();
};
/* Log out: always leaves the app. Uses the real sign-out when the sign-in module is ready. */
function nzLogout() {
    try {
        toast('Logging out…');
    }
    catch (e) { }
    try {
        if (window.nzSignOut)
            window.nzSignOut();
    }
    catch (e) { }
    setTimeout(() => { location.replace('login.html?logout=1'); }, 900);
}
/* ══════════ MY STUDY: Today · Plan · Progress (user-made plan, no auto plan, no My words) ══════════ */
S.myStudy = S.myStudy || { goal: '', target: '', items: [] };
S.msTab = S.msTab || 'today';
if (typeof SAVE_KEYS !== 'undefined' && SAVE_KEYS.indexOf('myStudy') < 0)
    SAVE_KEYS.push('myStudy');
/* move tasks the user added in the older planner into the new list (once) */
if (!S.myStudy.migrated) {
    const old = (S.studyPlan && S.studyPlan.tasks || []).filter(t => t.manual);
    S.myStudy.items = S.myStudy.items.concat(old.map((t, i) => ({ id: 'm' + i + Date.now(), text: t.text, day: dayKey(new Date()), done: !!t.done })));
    S.myStudy.migrated = true;
}
const msToday = () => dayKey(new Date());
const msItems = () => S.myStudy.items;
function msSetTab(t) { S.msTab = t; S.section = 'hub'; render(); }
function msAdd(fromPlan) {
    const txt = document.getElementById(fromPlan ? 'msPlanText' : 'msTodayText');
    const dt = document.getElementById(fromPlan ? 'msPlanDate' : null);
    const text = ((txt && txt.value) || '').trim();
    if (!text)
        return toast('Write a task first');
    const day = (dt && dt.value) || msToday();
    S.myStudy.items.push({ id: 't' + Date.now(), text, day, done: false });
    if (txt)
        txt.value = '';
    saveState();
    render();
}
function msTick(id) {
    const it = msItems().find(x => x.id === id);
    if (!it)
        return;
    it.done = !it.done;
    if (it.done)
        S.done = Math.min(S.goal, S.done + 1);
    saveState();
    render();
}
function msDel(id) { S.myStudy.items = msItems().filter(x => x.id !== id); saveState(); render(); }
function msSaveGoal() {
    const g = (document.getElementById('msGoal') || {}).value || '', t = (document.getElementById('msTarget') || {}).value || '';
    S.myStudy.goal = g.trim();
    S.myStudy.target = t;
    saveState();
    toast('Goal saved');
    render();
}
function msRow(it, showDate) {
    return `<div class="ms-task ${it.done ? 'done' : ''}">
    <button class="ms-tick" onclick="msTick('${it.id}')" aria-label="Mark done">${it.done ? '✓' : ''}</button>
    <div class="ms-txt"><b>${eh(it.text)}</b>${showDate ? `<small>${it.day}</small>` : ''}</div>
    <button class="ms-x" onclick="msDel('${it.id}')" aria-label="Delete">×</button></div>`;
}
function msGroupByDay(list) {
    const days = [...new Set(list.map(x => x.day))].sort();
    return days.map(d => `<div class="ms-day"><div class="ms-dayhead">${d === msToday() ? 'Today' : d}</div>${list.filter(x => x.day === d).map(x => msRow(x, false)).join('')}</div>`).join('');
}
function msToday_() {
    const t = msToday(), all = msItems();
    const todays = all.filter(x => x.day === t);
    const overdue = all.filter(x => !x.done && x.day < t);
    const done = todays.filter(x => x.done).length, pct = todays.length ? Math.round(done / todays.length * 100) : 0;
    return `<div class="ms-goalline">${S.myStudy.goal ? '🎯 ' + eh(S.myStudy.goal) : 'Set a goal in the Plan tab'}${S.myStudy.target ? ' · by ' + S.myStudy.target : ''}</div>
    ${overdue.length ? `<div class="section-title">Not finished</div>${overdue.map(x => msRow(x, true)).join('')}` : ''}
    <div class="section-title">Today</div>
    ${todays.length ? todays.map(x => msRow(x, false)).join('') : '<div class="empty">Nothing planned for today. Add a task below.</div>'}
    <div class="ms-add"><input id="msTodayText" class="search" placeholder="Add a task for today" onkeydown="if(event.key==='Enter')msAdd(false)"><button class="btn" onclick="msAdd(false)">Add</button></div>
    <div class="ms-quick"><button onclick="go('timer')"><b>◷</b>Focus timer</button><button onclick="rcOpen(false)"><b>思</b>Active recall</button><button onclick="printMyPlan()"><b>印</b>Print plan</button></div>`;
}
function msPlanTab() {
    const today = msToday(), items = msItems(), todo = items.filter(x => !x.done).length;
    return `<div class="card ms-goalcard"><b>My goal</b>
      <input id="msGoal" class="search" placeholder="e.g. Pass N4 in July" value="${eh(S.myStudy.goal)}">
      <label class="ms-lbl">Target date<input id="msTarget" class="search" type="date" value="${S.myStudy.target || ''}"></label>
      <button class="btn" onclick="msSaveGoal()">Save goal</button></div>
    <div class="card ms-goalcard"><b>Add a task to a day</b>
      <input id="msPlanText" class="search" placeholder="e.g. Lesson 3 grammar + 10 kanji">
      <label class="ms-lbl">Day<input id="msPlanDate" class="search" type="date" value="${today}"></label>
      <button class="btn" onclick="msAdd(true)">Add to plan</button></div>
    <div class="section-title">Your plan · ${todo} to do</div>
    ${items.length ? msGroupByDay(items.slice().sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0)) : '<div class="empty">Your plan is empty. Add tasks to the days you want to study.</div>'}
    ${items.length ? `<div class="controls" style="margin-top:12px"><button class="btn ghost" onclick="printMyPlan()">Print plan</button></div>` : ''}`;
}
function msWeekBars() {
    const days = last7(), max = Math.max(30, ...days.map(x => x.m));
    return `<div class="card"><b>Last 7 days</b><div class="ms-bars">${days.map(x => `<div class="ms-bar"><span>${x.m || ''}</span><i style="height:${Math.max(4, Math.round(x.m / max * 90))}px;background:${x.m ? 'var(--primary)' : 'var(--bg-secondary)'}"></i><em>${x.label}</em></div>`).join('')}</div><p class="sub-text">Minutes studied per day</p></div>`;
}
function msProgressTab() {
    const t = S.weekly || {}, kacc = S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0, kjacc = S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0;
    const done = msItems().filter(x => x.done).length;
    return `<div class="stat-row">
      <div class="stat"><b>${streakDays()}</b><span>Day streak</span></div>
      <div class="stat"><b>${xpTotal().toLocaleString()}</b><span>XP · Level ${xpLevel()}</span></div>
      <div class="stat"><b>${done}</b><span>Tasks done</span></div>
      <div class="stat"><b>${fmtHM(S.listenSec)}</b><span>Listening</span></div></div>
    ${msWeekBars()}
    <div class="grid" style="margin-top:12px">
      <div class="card"><b>Kana quiz</b><div class="sub-text">${kacc}% correct</div></div>
      <div class="card"><b>Kanji quiz</b><div class="sub-text">${kjacc}% correct</div></div>
      <div class="card"><b>Focus</b><div class="sub-text">${S.focusDone || 0} sessions · ${fmtHM((S.focusMin || 0) * 60)}</div></div>
      <div class="card"><b>Reviews</b><div class="sub-text">${t.srs || 0} done</div></div>
      <div class="card"><b>Mistakes to revisit</b><div class="sub-text">${S.mistakes.length}</div></div>
      <div class="card"><b>Mock tests</b><div class="sub-text">${(S.mockHist || []).length} taken</div></div>
    </div>`;
}
function printMyPlan() {
    const rows = msItems().slice().sort((a, b) => a.day < b.day ? -1 : 1).map(x => `<li>${x.done ? '☑' : '☐'} ${eh(x.text)} <small>(${x.day})</small></li>`).join('');
    printArea(`<h2>My study plan</h2><p>${eh(S.myStudy.goal || '')}${S.myStudy.target ? ' · by ' + S.myStudy.target : ''}</p><ul>${rows || '<li>No tasks yet</li>'}</ul>`);
}
PAGES.hub = () => {
    const tab = S.msTab || 'today';
    const tabs = `<div class="hub-tabs">${[['today', 'Today'], ['plan', 'Plan'], ['progress', 'Progress']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="msSetTab('${k}')">${l}</button>`).join('')}</div>`;
    const head = `<div class="page-h"><div><h1>My Study</h1><p>Make your own plan, then tick it off each day.</p></div></div>`;
    const body = tab === 'plan' ? msPlanTab() : tab === 'progress' ? msProgressTab() : msToday_();
    return head + tabs + body;
};
PAGES.plan = () => { S.msTab = 'plan'; S.section = 'hub'; return PAGES.hub(); };
PAGES.progress = () => { S.msTab = 'progress'; S.section = 'hub'; return PAGES.hub(); };
PAGES.bank = () => { S.msTab = 'today'; S.section = 'hub'; return PAGES.hub(); };
PAGES.report = () => { S.msTab = 'progress'; S.section = 'hub'; return PAGES.hub(); };
(function () {
    const css = `
  .ms-task{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--border);border-radius:16px;padding:12px;margin-bottom:9px}
  .ms-task.done .ms-txt b{text-decoration:line-through;color:var(--fg-muted)}
  .ms-txt{flex:1;min-width:0;display:flex;flex-direction:column}.ms-txt small{color:var(--fg-muted);font-size:12px}
  .ms-tick{width:30px;height:30px;flex:none;border-radius:10px;border:2px solid var(--border-strong);background:none;color:#fff;font-weight:800;cursor:pointer}
  .ms-task.done .ms-tick{background:var(--success);border-color:var(--success)}
  .ms-x{border:0;background:none;color:var(--fg-muted);font-size:22px;cursor:pointer;padding:2px 6px}
  .ms-add{display:flex;gap:8px;margin-top:12px}.ms-add input{margin:0;flex:1;min-width:0}
  .ms-quick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
  .ms-quick button{border:1px solid var(--border);background:var(--card);color:var(--fg);border-radius:16px;padding:12px 4px;font-size:12px;font-weight:700;font-family:inherit;cursor:pointer}
  .ms-quick b{display:block;font-size:20px;color:var(--accent)}
  .ms-goalline{font-weight:700;margin:0 0 4px}
  .ms-goalcard{margin-bottom:12px;display:flex;flex-direction:column;gap:10px}.ms-goalcard .search{margin:0}
  .ms-lbl{font-size:12px;font-weight:700;color:var(--fg-muted);display:flex;flex-direction:column;gap:6px}
  .ms-day{margin-bottom:10px}.ms-dayhead{font-size:12px;font-weight:800;letter-spacing:.08em;color:var(--fg-muted);text-transform:uppercase;margin:6px 2px}
  .ms-bars{display:flex;align-items:flex-end;gap:8px;height:120px;margin-top:12px}
  .ms-bar{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px}
  .ms-bar span{font-size:11px;color:var(--fg-muted)}.ms-bar i{width:100%;border-radius:8px;display:block}.ms-bar em{font-style:normal;font-size:12px;color:var(--fg-muted)}
  `;
    const el = document.createElement('style');
    el.id = 'mystudy-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* ══════════ MY STUDY v2: Today · Routine · Plan · Calendar · Notes · Progress ══════════ */
S.routine = S.routine || { sections: [{ id: 's1', name: 'My Tasks', tasks: [] }], done: {} };
S.notes = S.notes || {};
S.msMonth = S.msMonth || dayKey(new Date()).slice(0, 7);
S.msDay = S.msDay || dayKey(new Date());
S.myStudy.milestones = S.myStudy.milestones || [];
if (typeof SAVE_KEYS !== 'undefined')
    ['routine', 'notes', 'msMonth', 'msDay'].forEach(k => { if (SAVE_KEYS.indexOf(k) < 0)
        SAVE_KEYS.push(k); });
const rid = (p) => p + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
const msSave = () => { saveState(); render(); };
const todayKey = () => msToday();
/* ── Routine: sections and tasks you control ── */
function rtAddSection() {
    const el = document.getElementById('rtSecName');
    const name = ((el && el.value) || '').trim();
    if (!name)
        return toast('Name the section first');
    S.routine.sections.push({ id: rid('s'), name, tasks: [] });
    if (el)
        el.value = '';
    msSave();
}
function rtRenameSection(sid) { const sec = S.routine.sections.find(x => x.id === sid); const n = prompt('Section name', sec.name); if (n && n.trim()) {
    sec.name = n.trim();
    msSave();
} }
function rtDelSection(sid) { if (!confirm('Delete this section and its tasks?'))
    return; S.routine.sections = S.routine.sections.filter(x => x.id !== sid); msSave(); }
function rtMoveSection(sid, d) { const i = S.routine.sections.findIndex(x => x.id === sid), j = i + d; if (j < 0 || j >= S.routine.sections.length)
    return; const a = S.routine.sections; [a[i], a[j]] = [a[j], a[i]]; msSave(); }
function rtAddTask(sid) { const t = prompt('New task'); if (!t || !t.trim())
    return; S.routine.sections.find(x => x.id === sid).tasks.push({ id: rid('t'), text: t.trim() }); msSave(); }
function rtEditTask(sid, tid) { const sec = S.routine.sections.find(x => x.id === sid), tk = sec.tasks.find(x => x.id === tid); const t = prompt('Edit task', tk.text); if (t && t.trim()) {
    tk.text = t.trim();
    msSave();
} }
function rtDelTask(sid, tid) { const sec = S.routine.sections.find(x => x.id === sid); sec.tasks = sec.tasks.filter(x => x.id !== tid); msSave(); }
function rtMoveTask(sid, tid, d) { const sec = S.routine.sections.find(x => x.id === sid), i = sec.tasks.findIndex(x => x.id === tid), j = i + d; if (j < 0 || j >= sec.tasks.length)
    return; const a = sec.tasks; [a[i], a[j]] = [a[j], a[i]]; msSave(); }
function rtRemoveAll() { if (!confirm('Remove every task from your routine? Sections stay.'))
    return; S.routine.sections.forEach(x => x.tasks = []); msSave(); }
function rtTick(tid) { const d = todayKey(); S.routine.done[d] = S.routine.done[d] || {}; S.routine.done[d][tid] = !S.routine.done[d][tid]; if (S.routine.done[d][tid])
    S.done = Math.min(S.goal, S.done + 1); msSave(); }
function rtDoneToday() { return (S.routine.done[todayKey()] || {}); }
function rtAllTasks() { return S.routine.sections.reduce((a, s) => a.concat(s.tasks.map(t => ({ ...t, sec: s.name }))), []); }
/* ── One-off tasks by day (kept from v1) ── */
function msAdd(fromPlan) {
    const txt = document.getElementById(fromPlan ? 'msPlanText' : 'msTodayText');
    const dt = document.getElementById(fromPlan ? 'msPlanDate' : null);
    const text = ((txt && txt.value) || '').trim();
    if (!text)
        return toast('Write a task first');
    S.myStudy.items.push({ id: rid('t'), text, day: (dt && dt.value) || todayKey(), done: false });
    if (txt)
        txt.value = '';
    msSave();
}
function msTick(id) { const it = S.myStudy.items.find(x => x.id === id); if (!it)
    return; it.done = !it.done; if (it.done)
    S.done = Math.min(S.goal, S.done + 1); msSave(); }
function msDel(id) { S.myStudy.items = S.myStudy.items.filter(x => x.id !== id); msSave(); }
function msSaveGoal() {
    S.myStudy.goal = ((document.getElementById('msGoal') || {}).value || '').trim();
    S.myStudy.target = (document.getElementById('msTarget') || {}).value || '';
    msSave();
    toast('Goal saved');
}
function msAddMilestone() {
    const t = ((document.getElementById('msmText') || {}).value || '').trim(), d = (document.getElementById('msmDate') || {}).value || '';
    if (!t)
        return toast('Write a milestone');
    S.myStudy.milestones.push({ id: rid('m'), text: t, date: d, done: false });
    msSave();
}
function msTickMilestone(id) { const m = S.myStudy.milestones.find(x => x.id === id); if (m) {
    m.done = !m.done;
    msSave();
} }
function msDelMilestone(id) { S.myStudy.milestones = S.myStudy.milestones.filter(x => x.id !== id); msSave(); }
function msSetTab(t) { S.msTab = t; S.section = 'hub'; render(); }
/* ── Calendar and notes ── */
function calShift(d) { const [y, m] = S.msMonth.split('-').map(Number); const x = new Date(y, m - 1 + d, 1); S.msMonth = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); msSave(); }
function calPick(day) { S.msDay = day; msSave(); }
function noteSave() { const v = (document.getElementById('dayNote') || {}).value || ''; S.notes[S.msDay] = v; saveState(); toast('Note saved'); }
function calHTML() {
    const [y, m] = S.msMonth.split('-').map(Number), first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), lead = first.getDay();
    const items = S.myStudy.items, cells = [];
    for (let i = 0; i < lead; i++)
        cells.push('<span></span>');
    for (let d = 1; d <= days; d++) {
        const key = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        const mins = Math.round(S.history[key] || 0), planned = items.filter(x => x.day === key).length;
        cells.push(`<button class="cal-day ${key === todayKey() ? 'today' : ''} ${key === S.msDay ? 'sel' : ''}" onclick="calPick('${key}')">
      <b>${d}</b>${mins ? `<i class="dot-min"></i>` : ''}${planned ? `<em>${planned}</em>` : ''}</button>`);
    }
    const sel = S.msDay, selItems = items.filter(x => x.day === sel);
    const selRoutine = rtAllTasks(), doneMap = S.routine.done[sel] || {};
    const routineDoneCount = selRoutine.filter(t => doneMap[t.id]).length;
    return `<div class="card">
      <div class="cal-head"><button class="btn ghost small" onclick="calShift(-1)">‹</button><b>${new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b><button class="btn ghost small" onclick="calShift(1)">›</button></div>
      <div class="cal-grid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => `<span class="cal-wd">${x}</span>`).join('')}${cells.join('')}</div>
      <p class="sub-text" style="margin-top:8px">● studied that day · number = planned tasks</p></div>
    <div class="card" style="margin-top:12px"><b>${sel}</b>
      <div class="sub-text">${Math.round(S.history[sel] || 0)} min studied · ${selItems.length} planned · routine ${routineDoneCount}/${selRoutine.length}</div>
      ${selItems.length ? selItems.map(x => msRow(x)).join('') : '<div class="sub-text" style="margin:8px 0">Nothing planned on this day.</div>'}
      <label class="ms-lbl" style="margin-top:10px">Note for this day<textarea id="dayNote" class="search" rows="3" placeholder="What did you learn? What is hard?">${eh(S.notes[sel] || '')}</textarea></label>
      <div class="controls" style="margin-top:8px"><button class="btn" onclick="noteSave()">Save note</button></div></div>`;
}
/* ── Rows and blocks ── */
function msRow(it) {
    return `<div class="ms-task ${it.done ? 'done' : ''}">
    <button class="ms-tick" onclick="msTick('${it.id}')" aria-label="Mark done">${it.done ? '✓' : ''}</button>
    <div class="ms-txt"><b>${eh(it.text)}</b><small>${it.day}</small></div>
    <button class="ms-x" onclick="msDel('${it.id}')" aria-label="Delete">×</button></div>`;
}
function rtTodayBlock() {
    const done = rtDoneToday(), tasks = rtAllTasks();
    if (!tasks.length)
        return '<div class="empty">Your routine is empty. Build it in the Routine tab.</div>';
    const n = tasks.filter(t => done[t.id]).length;
    return `<div class="ms-progress"><span>${n} of ${tasks.length} routine tasks</span><div class="bar"><i style="width:${Math.round(n / tasks.length * 100)}%"></i></div></div>` +
        S.routine.sections.filter(s => s.tasks.length).map(s => `<div class="ms-dayhead">${eh(s.name)}</div>` +
            s.tasks.map(t => `<div class="ms-task ${done[t.id] ? 'done' : ''}"><button class="ms-tick" onclick="rtTick('${t.id}')" aria-label="Tick">${done[t.id] ? '✓' : ''}</button><div class="ms-txt"><b>${eh(t.text)}</b></div></div>`).join('')).join('');
}
function msTodayTab() {
    const t = todayKey(), all = S.myStudy.items, todays = all.filter(x => x.day === t), overdue = all.filter(x => !x.done && x.day < t);
    const mistakes = S.mistakes.length;
    return `<div class="ms-goalline">${S.myStudy.goal ? '🎯 ' + eh(S.myStudy.goal) : 'Set your goal in Plan'}${S.myStudy.target ? ' · by ' + S.myStudy.target : ''}</div>
    <div class="section-title">Daily routine</div>${rtTodayBlock()}
    ${overdue.length ? `<div class="section-title">Not finished</div>${overdue.map(msRow).join('')}` : ''}
    <div class="section-title">Other tasks today</div>${todays.length ? todays.map(msRow).join('') : '<div class="empty" style="padding:14px">No extra tasks today.</div>'}
    <div class="ms-add"><input id="msTodayText" class="search" placeholder="Add a task for today" onkeydown="if(event.key==='Enter')msAdd(false)"><button class="btn" onclick="msAdd(false)">Add</button></div>
    <div class="ms-quick"><button onclick="go('timer')"><b>◷</b>Focus timer</button><button onclick="go('srs')"><b>復</b>Flashcards</button><button onclick="go('mistakes')"><b>!</b>Mistakes (${mistakes})</button></div>`;
}
function msRoutineTab() {
    return `<div class="card ms-goalcard"><b>Add a section</b>
      <div class="ms-add" style="margin:0"><input id="rtSecName" class="search" placeholder="e.g. Morning, Kanji, Listening"><button class="btn" onclick="rtAddSection()">Add section</button></div></div>
    <div class="controls" style="justify-content:flex-start;margin:0 0 12px"><button class="btn ghost small" onclick="printMyPlan()">Print routine</button><button class="btn ghost small" onclick="rtRemoveAll()">Remove all tasks</button></div>
    ${S.routine.sections.map((sec, si) => `<div class="card rt-sec">
      <div class="rt-head"><b>${eh(sec.name)}</b><div class="rt-btns">
        <button class="btn ghost small" onclick="rtAddTask('${sec.id}')">+ Task</button>
        <button class="btn ghost small" onclick="rtRenameSection('${sec.id}')">Rename</button>
        <button class="btn ghost small" onclick="rtMoveSection('${sec.id}',-1)" ${si === 0 ? 'disabled' : ''}>↑</button>
        <button class="btn ghost small" onclick="rtMoveSection('${sec.id}',1)" ${si === S.routine.sections.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="ms-x" onclick="rtDelSection('${sec.id}')" aria-label="Delete section">×</button></div></div>
      ${sec.tasks.length ? sec.tasks.map((t, ti) => `<div class="rt-task"><span>${eh(t.text)}</span><div class="rt-btns">
        <button class="btn ghost small" onclick="rtMoveTask('${sec.id}','${t.id}',-1)" ${ti === 0 ? 'disabled' : ''}>↑</button>
        <button class="btn ghost small" onclick="rtMoveTask('${sec.id}','${t.id}',1)" ${ti === sec.tasks.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="btn ghost small" onclick="rtEditTask('${sec.id}','${t.id}')">Edit</button>
        <button class="ms-x" onclick="rtDelTask('${sec.id}','${t.id}')" aria-label="Delete task">×</button></div></div>`).join('') : '<div class="sub-text">No tasks in this section.</div>'}
    </div>`).join('')}`;
}
function msPlanTab() {
    const items = S.myStudy.items.slice().sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0), ms = S.myStudy.milestones;
    const byDay = [...new Set(items.map(x => x.day))].map(d => `<div class="ms-day"><div class="ms-dayhead">${d === todayKey() ? 'Today' : d}</div>${items.filter(x => x.day === d).map(msRow).join('')}</div>`).join('');
    return `<div class="card ms-goalcard"><b>My goal</b>
      <input id="msGoal" class="search" placeholder="e.g. Pass N4 in July" value="${eh(S.myStudy.goal)}">
      <label class="ms-lbl">Target date<input id="msTarget" class="search" type="date" value="${S.myStudy.target || ''}"></label>
      <button class="btn" onclick="msSaveGoal()">Save goal</button></div>
    <div class="section-title">My roadmap</div>
    <div class="card ms-goalcard"><div class="ms-add" style="margin:0"><input id="msmText" class="search" placeholder="Milestone, e.g. Finish Lesson 10"><input id="msmDate" class="search" type="date" style="max-width:150px"><button class="btn" onclick="msAddMilestone()">Add</button></div></div>
    ${ms.length ? ms.map(m => `<div class="ms-task ${m.done ? 'done' : ''}"><button class="ms-tick" onclick="msTickMilestone('${m.id}')" aria-label="Mark done">${m.done ? '✓' : ''}</button><div class="ms-txt"><b>${eh(m.text)}</b><small>${m.date || 'No date'}</small></div><button class="ms-x" onclick="msDelMilestone('${m.id}')" aria-label="Delete">×</button></div>`).join('') : '<div class="sub-text">No milestones yet.</div>'}
    <div class="section-title">Dated tasks</div>
    <div class="card ms-goalcard"><div class="ms-add" style="margin:0"><input id="msPlanText" class="search" placeholder="e.g. Lesson 3 grammar + 10 kanji"><input id="msPlanDate" class="search" type="date" style="max-width:150px" value="${todayKey()}"><button class="btn" onclick="msAdd(true)">Add</button></div></div>
    ${items.length ? byDay : '<div class="empty">No dated tasks yet.</div>'}`;
}
function msProgressTab() {
    const t = S.weekly || {}, days = Object.keys(S.history).filter(k => S.history[k] > 0).sort();
    let best = 0, run = 0, prev = null;
    days.forEach(k => { const d = new Date(k + 'T00:00:00'); run = (prev && (d - prev) === 86400000) ? run + 1 : 1; best = Math.max(best, run); prev = d; });
    const kacc = S.kanaStats.played ? Math.round(S.kanaStats.correct / S.kanaStats.played * 100) : 0, kjacc = S.kanjiStats.played ? Math.round(S.kanjiStats.correct / S.kanjiStats.played * 100) : 0;
    const totalMin = Math.round(days.reduce((a, k) => a + (S.history[k] || 0), 0));
    return `<div class="stat-row">
      <div class="stat"><b>${streakDays()}</b><span>Day streak</span></div>
      <div class="stat"><b>${best}</b><span>Best streak</span></div>
      <div class="stat"><b>${totalMin}</b><span>Minutes studied</span></div>
      <div class="stat"><b>${xpTotal().toLocaleString()}</b><span>XP · Level ${xpLevel()}</span></div></div>
    <div class="card" style="margin-top:12px"><b>Last 7 days</b><div class="ms-bars">${last7().map(x => { const max = Math.max(30, ...last7().map(y => y.m)); return `<div class="ms-bar"><span>${x.m || ''}</span><i style="height:${Math.max(4, Math.round(x.m / max * 90))}px;background:${x.m ? 'var(--primary)' : 'var(--bg-secondary)'}"></i><em>${x.label}</em></div>`; }).join('')}</div></div>
    <div class="grid" style="margin-top:12px">
      <div class="card"><b>Kana quiz</b><div class="sub-text">${kacc}% correct</div></div>
      <div class="card"><b>Kanji quiz</b><div class="sub-text">${kjacc}% correct</div></div>
      <div class="card"><b>Focus</b><div class="sub-text">${S.focusDone || 0} sessions · ${fmtHM((S.focusMin || 0) * 60)}</div></div>
      <div class="card"><b>Reviews</b><div class="sub-text">${t.srs || 0} done</div></div>
      <div class="card"><b>Mistakes</b><div class="sub-text">${S.mistakes.length} to revisit</div></div>
      <div class="card"><b>Mock tests</b><div class="sub-text">${(S.mockHist || []).length} taken</div></div>
      <div class="card"><b>Routine</b><div class="sub-text">${rtAllTasks().length} tasks in ${S.routine.sections.length} sections</div></div>
      <div class="card"><b>Notes</b><div class="sub-text">${Object.keys(S.notes).filter(k => S.notes[k]).length} days with notes</div></div>
    </div>`;
}
function printMyPlan() {
    const rt = S.routine.sections.map(s => `<h3>${eh(s.name)}</h3><ul>${s.tasks.map(t => `<li>☐ ${eh(t.text)}</li>`).join('') || '<li>—</li>'}</ul>`).join('');
    const dated = S.myStudy.items.slice().sort((a, b) => a.day < b.day ? -1 : 1).map(x => `<li>${x.done ? '☑' : '☐'} ${eh(x.text)} <small>(${x.day})</small></li>`).join('');
    printArea(`<h2>My study plan</h2><p>${eh(S.myStudy.goal || '')}${S.myStudy.target ? ' · by ' + S.myStudy.target : ''}</p><h3>Routine</h3>${rt}<h3>Dated tasks</h3><ul>${dated || '<li>None</li>'}</ul>`);
}
PAGES.hub = () => {
    const tab = S.msTab || 'today';
    const tabs = `<div class="hub-tabs hub-tabs6">${[['today', 'Today'], ['routine', 'Routine'], ['plan', 'Plan'], ['calendar', 'Calendar'], ['notes', 'Notes'], ['progress', 'Progress']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="msSetTab('${k}')">${l}</button>`).join('')}</div>`;
    const head = `<div class="page-h"><div><h1>My Study</h1><p>Your routine, your plan, your progress.</p></div></div>`;
    const body = tab === 'routine' ? msRoutineTab() : tab === 'plan' ? msPlanTab() : tab === 'calendar' ? calHTML() : tab === 'notes' ? noteTab() : tab === 'progress' ? msProgressTab() : msTodayTab();
    return head + tabs + body;
};
function noteTab() {
    S.msDay = S.msDay || todayKey();
    const days = Object.keys(S.notes).filter(k => S.notes[k]).sort().reverse();
    const sel = S.msDay;
    return `<div class="card"><b>Note for ${sel}</b>
      <textarea id="dayNote" class="search" rows="4" placeholder="What did you learn? What is hard?">${eh(S.notes[sel] || '')}</textarea>
      <div class="controls" style="margin-top:8px"><button class="btn" onclick="noteSave()">Save note</button></div></div>
    <div class="section-title">Your notes</div>
    ${days.length ? days.map(d => `<div class="card note-item" role="button" tabindex="0" onclick="calPick('${d}');msSetTab('notes')"><b>${d}</b><p class="sub-text" style="margin:4px 0 0">${eh(S.notes[d].slice(0, 120))}</p></div>`).join('') : '<div class="empty">No notes yet. Write what you learned today.</div>'}`;
}
PAGES.plan = () => { S.msTab = 'plan'; S.section = 'hub'; return PAGES.hub(); };
PAGES.mystudy = () => { S.msTab = 'today'; S.section = 'hub'; return PAGES.hub(); };
PAGES.progress = () => { S.msTab = 'progress'; S.section = 'hub'; return PAGES.hub(); };
PAGES.report = () => { S.msTab = 'progress'; S.section = 'hub'; return PAGES.hub(); };
PAGES.routine = () => { S.msTab = 'routine'; S.section = 'hub'; return PAGES.hub(); };
PAGES.calendar = () => { S.msTab = 'calendar'; S.section = 'hub'; return PAGES.hub(); };
(function () {
    const css = `
  .hub-tabs6{display:flex;overflow-x:auto;gap:6px;scrollbar-width:none}.hub-tabs6 button{flex:0 0 auto;min-width:76px}
  .rt-sec{margin-bottom:12px}.rt-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
  .rt-task{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line);flex-wrap:wrap}.rt-task span{flex:1;min-width:140px}
  .rt-btns{display:flex;gap:4px;flex-wrap:wrap;align-items:center}.rt-btns button{padding:6px 8px;font-size:12px}
  .ms-progress{margin:6px 0 10px}.ms-progress span{font-size:13px;color:var(--fg-muted)}
  .cal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
  .cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
  .cal-wd{text-align:center;font-size:11px;color:var(--fg-muted);font-weight:700}
  .cal-day{position:relative;border:1px solid var(--line);background:var(--card);border-radius:10px;min-height:42px;padding:4px 2px;font-family:inherit;color:var(--fg);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .cal-day.today{border-color:var(--accent)}.cal-day.sel{background:var(--soft)}
  .cal-day .dot-min{width:6px;height:6px;border-radius:50%;background:var(--ok);display:block;margin-top:2px}
  .cal-day em{position:absolute;top:2px;right:4px;font-size:10px;font-style:normal;color:var(--accent);font-weight:800}
  `;
    const el = document.createElement('style');
    el.id = 'mystudy2-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* ══════════ KANJI LESSONS: chapter-wise, easy to hard, per JLPT level ══════════ */
S.kanjiLesson = S.kanjiLesson || {};
function kanjiLessonsFor(lv) { const d = (window.NZ_KANJI || {})[lv]; if (!d)
    return []; return d.lessons.map(m => ({ ...m, kanji: d.kanji.slice(m.from, m.to) })); }
function kanjiOpenLesson(no) { S.kanjiLesson[S.level] = no; S.kanjiView = 'lesson'; render(); }
function kanjiBack() { S.kanjiView = 'lessons'; render(); }
PAGES.kanji = () => {
    const lv = S.level, lessons = kanjiLessonsFor(lv);
    if (lv !== 'N5' && S.plan === 'free') {
        return `<div class="page-h"><div><h1>Kanji <span class="pill">${lv}</span></h1><p>This level is part of Premium.</p></div></div>
      <div class="card" style="text-align:center;padding:28px 20px"><div style="font-size:34px">🔒</div>
      <h2 style="margin:10px 0 6px">${lv} kanji is locked</h2>
      <p class="sub-text" style="font-size:14px;margin-bottom:16px">Free members get N5 kanji. Premium and Ultra unlock N4 to N1 lessons.</p>
      <button class="btn" onclick="go('premium')">See plans</button></div>`;
    }
    if (!lessons.length)
        return `<div class="page-h"><div><h1>Kanji <span class="pill">${lv}</span></h1></div></div><div class="empty">No kanji lessons for ${lv} yet.</div>`;
    const total = lessons.reduce((a, l) => a + l.count, 0);
    const cur = S.kanjiLesson[lv] || 1;
    const toolbar = `<div class="controls" style="justify-content:flex-start;margin:0 0 14px;gap:8px">
    <button class="btn small" onclick="openKanjiQuiz()">Kanji quiz</button>
    <button class="btn small ghost" onclick="S.section='writing';render()">Writing</button></div>`;
    if (S.kanjiView !== 'lesson') {
        return `<div class="page-h"><div><h1>Kanji <span class="pill">${lv}</span></h1><p>${total} kanji in ${lessons.length} lessons · easiest first</p></div></div>${toolbar}
      <div class="kl-grid">${lessons.map(l => `<button class="kl-card" onclick="kanjiOpenLesson(${l.no})">
        <div class="kl-no">${l.no}</div>
        <div class="kl-title">${l.title}</div>
        <div class="kl-meta">${l.count} kanji · ${l.difficulty} · ${l.strokeRange[0]}–${l.strokeRange[1]} strokes</div>
        <div class="kl-chars">${l.kanji.slice(0, 8).map(k => k.k).join(' ')}</div></button>`).join('')}</div>`;
    }
    const l = lessons.find(x => x.no === cur) || lessons[0];
    const i = lessons.indexOf(l);
    return `<button class="crumb" onclick="kanjiBack()">← All lessons</button>
    <div class="page-h"><div><h1>${l.title} <span class="pill">${lv}</span></h1><p>${l.count} kanji · ${l.difficulty} · ${l.strokeRange[0]}–${l.strokeRange[1]} strokes</p></div></div>${toolbar}
    <div class="kl-list">${l.kanji.map(k => `<div class="kl-item" role="button" tabindex="0" onclick="kanjiDetail('${lv}','${k.k}')">
      <div class="kl-char jp">${k.k}</div>
      <div class="kl-info"><b>${k.en}</b><span>On: ${k.on} · Kun: ${k.kun}</span>${k.example ? `<small>${k.example}</small>` : ''}</div>
      <button class="spk" onclick="event.stopPropagation();speak('${(k.kun && k.kun !== '—' ? k.kun : k.on).replace(/[^\u3040-\u30ff\u4e00-\u9fff\w ]/g, '').split(/[・ ]/)[0]}')" aria-label="Hear">${icon('speaker')}</button></div>`).join('')}</div>
    <div class="controls" style="justify-content:space-between;margin-top:14px">
      <button class="btn ghost" ${i > 0 ? '' : 'disabled'} onclick="kanjiOpenLesson(${lessons[i - 1] ? lessons[i - 1].no : 1})">← Previous lesson</button>
      <button class="btn" ${i < lessons.length - 1 ? '' : 'disabled'} onclick="kanjiOpenLesson(${lessons[i + 1] ? lessons[i + 1].no : lessons.length})">Next lesson →</button></div>`;
};
(function () {
    const css = `
  .kl-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .kl-card{text-align:left;border:1px solid var(--line);background:var(--card);border-radius:18px;padding:14px;font-family:inherit;color:var(--fg);cursor:pointer;display:flex;flex-direction:column;gap:4px;min-width:0}
  .kl-no{width:30px;height:30px;border-radius:10px;background:var(--accent);color:#fff;display:grid;place-items:center;font-weight:800}
  .kl-title{font-weight:800;margin-top:6px}.kl-meta{font-size:12px;color:var(--fg-muted)}
  .kl-chars{font-family:var(--font-jp,'Noto Serif JP',serif);font-size:18px;letter-spacing:.1em;margin-top:4px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  .kl-list{display:flex;flex-direction:column;gap:10px}
  .kl-item{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px}
  .kl-char{font-size:34px;font-weight:700;width:52px;text-align:center;flex:none}
  .kl-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.kl-info span{font-size:13px;color:var(--fg-muted)}.kl-info small{font-size:12px;color:var(--fg-subtle)}
  @media (max-width:360px){.kl-grid{grid-template-columns:1fr}}
  `;
    const el = document.createElement('style');
    el.id = 'kanji-lessons-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* My Study layout: all six tabs visible on phones, inputs never cut off */
(function () { const st = document.createElement('style'); st.id = 'mystudy-layout-css'; st.textContent = '.hub-tabs6{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;overflow:visible!important;gap:4px!important;padding:4px!important}.hub-tabs6 button{min-width:0!important;padding:10px 0!important;font-size:11px!important;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ms-add{flex-wrap:wrap!important}.ms-add input{flex:1 1 150px!important;min-width:0!important;width:100%}.ms-add .btn{flex:0 0 auto}.ms-add input[type=date]{max-width:100%}'; document.head.appendChild(st); })();
/* Safety net for the My Study tabs: a tap on a tab is handled at document level too (works even if inline handlers are blocked) */
document.addEventListener('click', function (ev) {
    const btn = ev.target && ev.target.closest ? ev.target.closest('.hub-tabs6 button') : null;
    if (!btn)
        return;
    const m = (btn.getAttribute('onclick') || '').match(/msSetTab\('(\w+)'\)/);
    if (!m || typeof msSetTab !== 'function')
        return;
    ev.stopPropagation();
    if (S.msTab !== m[1])
        msSetTab(m[1]);
}, true);
/* Visible error reporting for My Study: if a tab fails, the message is shown on screen instead of a blank page */
(function () {
    const base = PAGES.hub;
    PAGES.hub = () => {
        try {
            return base();
        }
        catch (e) {
            console.error('My Study error', e);
            return `<div class="page-h"><div><h1>My Study</h1></div></div>
        <div class="card" style="border:2px solid var(--bad)"><b>This tab could not open.</b>
        <p class="sub-text" style="margin:8px 0">Error: ${String(e && e.message || e).replace(/[<>&]/g, '')}</p>
        <p class="sub-text">Tap "Reset My Study" to clear the broken part, or send this text to the developer.</p>
        <div class="controls" style="margin-top:10px"><button class="btn ghost" onclick="msResetBroken()">Reset My Study</button></div></div>`;
        }
    };
})();
function msResetBroken() {
    if (!confirm('Reset My Study data (goal, dated tasks, milestones, routine, notes)? This cannot be undone.'))
        return;
    S.myStudy = { goal: '', target: '', items: [], milestones: [], migrated: true };
    S.routine = { sections: [{ id: 's1', name: 'My Tasks', tasks: [] }], done: {} };
    S.notes = {};
    S.msTab = 'today';
    saveState();
    render();
    toast('My Study reset');
}
/* ══════════ KANJI DETAIL: full details for every kanji, all levels ══════════ */
S.kanjiTips = S.kanjiTips || {};
if (typeof SAVE_KEYS !== 'undefined' && SAVE_KEYS.indexOf('kanjiTips') < 0)
    SAVE_KEYS.push('kanjiTips');
function kanjiFind(lv, ch) { const d = (window.NZ_KANJI || {})[lv]; if (!d)
    return null; const i = d.kanji.findIndex(x => x.k === ch); return i < 0 ? null : { d, i, item: d.kanji[i] }; }
function kanjiDetail(lv, ch) { S.kanjiSel = { lv, k: ch }; S.kanjiView = 'detail'; S.section = 'kanji'; S.level = lv; render(); window.scrollTo(0, 0); }
function kanjiTipSave(ch) { const v = (document.getElementById('kdTip') || {}).value || ''; S.kanjiTips[ch] = v.trim(); saveState(); toast('Memory tip saved'); }
function kanjiStep(dir) {
    const sel = S.kanjiSel;
    const f = kanjiFind(sel.lv, sel.k);
    if (!f)
        return;
    const n = f.d.kanji[f.i + dir];
    if (n)
        kanjiDetail(sel.lv, n.k);
}
function kanjiDetailPage() {
    const sel = S.kanjiSel, f = sel && kanjiFind(sel.lv, sel.k);
    if (!f)
        return '<div class="empty">Kanji not found.</div>';
    const x = f.item, comps = x.compounds || [];
    const hasPrev = f.i > 0, hasNext = f.i < f.d.kanji.length - 1;
    const tip = S.kanjiTips[x.k] || '';
    return `<button class="crumb" onclick="kanjiBack()">← ${sel.lv} kanji</button>
  <div class="kd-card kd-hero">
    <div class="kd-char jp">${eh(x.k)}</div>
    <div class="kd-head">
      <div class="kd-read"><span>On'yomi</span><b class="jp">${eh(x.on)}</b></div>
      <div class="kd-read"><span>Kun'yomi</span><b class="jp">${eh(x.kun)}</b></div>
      <div class="kd-meaning">${eh(x.en)}</div>
      <div class="kd-tags"><span>${x.strokes} strokes</span><span>${x.grade ? 'Grade ' + x.grade : 'Grade —'}</span><span>Rank ${x.freq || '—'}</span><span>${sel.lv}</span></div>
    </div>
    <button class="btn ghost small" onclick="speak('${(x.kun && x.kun !== '—' ? x.kun : x.on).replace(/[^\u3040-\u30ff\u4e00-\u9fff\w ]/g, '').split(/[・ ]/)[0]}')">${icon('speaker')} Hear</button>
  </div>
  <div class="kd-section-h">Stroke order</div>
  <div class="kd-card">${soHTML(x.k)}</div>
  <div class="kd-section-h">Example</div>
  <div class="kd-card">${x.example ? `<div class="jp kd-ex">${eh(x.example)}</div>` : '<div class="sub-text">No example in the data yet.</div>'}
    ${x.exampleMeaning ? `<div class="sub-text" style="margin-top:6px">${eh(x.exampleMeaning)}</div>` : ''}</div>
  <div class="kd-section-h">Words with this kanji</div>
  ${comps.length ? comps.map(w => `<div class="kd-card kd-comp">
      <div class="kd-cw"><b class="jp">${eh(w.w)}</b><span>【${eh(w.r)}】</span></div>
      <div class="sub-text">${eh(w.m)}</div>
      <button class="spk" onclick="speak(decodeURIComponent('${encodeURIComponent(w.w)}'))" aria-label="Hear word">${icon('speaker')}</button></div>`).join('')
        : '<div class="kd-card sub-text">No words with this kanji in the dictionary yet.</div>'}
  <div class="kd-section-h">My memory tip</div>
  <div class="kd-card"><textarea id="kdTip" class="search" rows="3" placeholder="Write your own way to remember this kanji">${eh(tip)}</textarea>
    <div class="controls" style="margin-top:8px"><button class="btn small" onclick="kanjiTipSave('${x.k}')">Save tip</button></div></div>
  <div class="kd-so">${(x.strokes && x.strokes.length) ? `<button class="btn small" onclick="strokeOpen('${sel.lv}','${x.k}')">Stroke order</button>` : `<p class="sub-text" style="font-size:12px;margin:6px 2px">Stroke order not added yet.</p>`}</div>
  <div class="controls" style="justify-content:space-between;margin-top:12px">
    <button class="btn ghost" ${hasPrev ? '' : 'disabled'} onclick="kanjiStep(-1)">← Previous</button>
    <button class="btn" onclick="S.section='writing';render()">Writing</button>
    <button class="btn ghost" ${hasNext ? '' : 'disabled'} onclick="kanjiStep(1)">Next →</button></div>`;
}
const _kanjiPageBase = PAGES.kanji;
PAGES.kanji = () => (S.kanjiView === 'detail' && S.kanjiSel) ? (kanjiDetailPage() + strokeModal()) : _kanjiPageBase();
(function () {
    const css = `
  .kd-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin-bottom:10px}
  .kd-hero{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:start}
  .kd-hero .btn{grid-column:1 / -1;justify-self:start}
  .kd-char{font-size:76px;line-height:1;color:var(--accent);font-weight:700;font-family:var(--font-jp,'Noto Serif JP',serif)}
  .kd-head{display:flex;flex-direction:column;gap:6px;min-width:0}
  .kd-read{display:flex;flex-direction:column}.kd-read span{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--fg-muted);font-weight:700}
  .kd-read b{font-size:16px}
  .kd-meaning{font-weight:700;font-size:16px;line-height:1.35}
  .kd-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.kd-tags span{font-size:11px;background:var(--bg-secondary);border-radius:99px;padding:3px 9px;color:var(--fg-muted);font-weight:700}
  .kd-section-h{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--fg-muted);font-weight:800;margin:14px 2px 6px}
  .kd-ex{font-size:18px;line-height:1.7}
  .kd-comp{position:relative;padding-right:52px}.kd-cw{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.kd-cw b{font-size:18px}.kd-cw span{color:var(--fg-muted);font-size:13px}
  .kd-comp .spk{position:absolute;right:12px;top:12px}
  @media (max-width:360px){.kd-char{font-size:60px}}
  `;
    const el = document.createElement('style');
    el.id = 'kanji-detail-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* ══════════ STROKE ORDER: animated viewer (data from each kanji's `strokes`) ══════════ */
S.strokeCh = null;
S.strokeIdx = 0;
S.strokePlaying = false;
let _soTimer = null;
function kanjiStrokes(lv, ch) { const f = kanjiFind(lv, ch); return f && f.item.strokes ? f.item.strokes : null; }
function strokeOpen(lv, ch) { S.strokeLv = lv; S.strokeCh = ch; S.strokeIdx = 0; S.strokePlaying = false; render(); soStart(); }
function strokeClose() { soStop(); S.strokeCh = null; render(); }
function soStop() { clearInterval(_soTimer); _soTimer = null; S.strokePlaying = false; }
function soStart() {
    soStop();
    S.strokePlaying = true;
    soRender();
    _soTimer = setInterval(() => {
        const n = (kanjiStrokes(S.strokeLv, S.strokeCh) || []).length;
        if (S.strokeIdx >= n - 1) {
            soStop();
            soRender();
            return;
        }
        S.strokeIdx++;
        soRender();
    }, 900);
}
function soPause() { if (S.strokePlaying)
    soStop();
else {
    if (S.strokeIdx >= (kanjiStrokes(S.strokeLv, S.strokeCh) || []).length - 1)
        S.strokeIdx = 0;
    soStart();
    return;
} soRender(); }
function soStep(d) { soStop(); const n = (kanjiStrokes(S.strokeLv, S.strokeCh) || []).length; S.strokeIdx = Math.max(0, Math.min(n - 1, S.strokeIdx + d)); soRender(); }
function soRender() {
    const el = document.getElementById('soBody');
    if (!el)
        return;
    const paths = kanjiStrokes(S.strokeLv, S.strokeCh) || [], n = paths.length, cur = S.strokeIdx;
    el.innerHTML = `<svg viewBox="0 0 109 109" class="so-svg" aria-hidden="true">
      <line x1="54.5" y1="0" x2="54.5" y2="109" class="so-guide"/><line x1="0" y1="54.5" x2="109" y2="54.5" class="so-guide"/>
      <line x1="0" y1="0" x2="109" y2="109" class="so-guide"/><line x1="109" y1="0" x2="0" y2="109" class="so-guide"/>
      ${paths.map((d, i) => `<path d="${d}" pathLength="1" class="${i === cur ? 'so-now' : i < cur ? 'so-done' : 'so-todo'}"/>`).join('')}</svg>`;
    const lab = document.getElementById('soLabel');
    if (lab)
        lab.innerHTML = `Stroke <b>${n ? cur + 1 : 0}</b> of ${n}`;
    const pp = document.getElementById('soPlay');
    if (pp)
        pp.textContent = S.strokePlaying ? 'Pause' : (cur >= n - 1 ? 'Replay' : 'Play');
    const pv = document.getElementById('soPrev'), nx = document.getElementById('soNext');
    if (pv)
        pv.disabled = cur <= 0;
    if (nx)
        nx.disabled = cur >= n - 1;
}
function strokeModal() {
    if (!S.strokeCh)
        return '';
    return `<div class="so-back" onclick="if(event.target===this)strokeClose()">
    <div class="so-sheet" role="dialog" aria-label="Stroke order">
      <div class="so-top"><b>Stroke order</b><span class="so-char jp">${eh(S.strokeCh)}</span><button class="btn ghost small" onclick="strokeClose()" aria-label="Close">✕</button></div>
      <div id="soBody" class="so-body"></div>
      <div id="soLabel" class="so-label"></div>
      <div class="so-ctrl"><button id="soPrev" class="btn ghost" onclick="soStep(-1)">‹</button><button id="soPlay" class="btn" onclick="soPause()">Pause</button><button id="soNext" class="btn ghost" onclick="soStep(1)">›</button></div>
    </div></div>`;
}
(function () {
    const css = `
  .so-back{position:fixed;inset:0;background:rgba(10,12,20,.55);display:flex;align-items:flex-end;justify-content:center;z-index:200;padding:12px}
  .so-sheet{width:min(420px,100%);background:var(--card);border-radius:24px;padding:16px;box-shadow:var(--shadow)}
  .so-top{display:flex;align-items:center;gap:10px;justify-content:space-between;margin-bottom:10px}
  .so-char{font-size:30px;color:var(--accent);flex:1;text-align:left;padding-left:8px;border-left:1px solid var(--line)}
  .so-body{background:var(--bg-secondary);border-radius:18px;aspect-ratio:1/1;display:grid;place-items:center;overflow:hidden}
  .so-svg{width:100%;height:100%}
  .so-guide{stroke:var(--line);stroke-dasharray:4 4;stroke-width:.4}
  .so-todo{fill:none;stroke:var(--line);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;opacity:.5}
  .so-done{fill:none;stroke:var(--fg);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
  .so-now{fill:none;stroke:var(--accent);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1;stroke-dashoffset:1;animation:so-draw .7s ease-out forwards}@keyframes so-draw{to{stroke-dashoffset:0}}@media (prefers-reduced-motion: reduce){.so-now{animation:none;stroke-dashoffset:0}}
  .so-label{text-align:center;margin:12px 0 10px;color:var(--fg-muted)}.so-label b{color:var(--accent)}
  .so-ctrl{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center}
  .so-ctrl button:disabled{opacity:.35}
  .kd-so{margin-top:6px}
  `;
    const el = document.createElement('style');
    el.id = 'stroke-order-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* ══════════ STROKE ORDER: step-by-step animation for every kanji (KanjiVG data, loaded on demand) ══════════
   Data: KanjiVG, https://kanjivg.tagaini.net (CC BY-SA 3.0). Loaded per character from jsDelivr when opened.
   ═══════════════════════════════════════════════════════════════════════════ */
S.so = S.so || null;
const SO_CACHE = {};
let soTimer = null;
function soUrl(ch) { return 'https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/' + ch.codePointAt(0).toString(16).padStart(5, '0') + '.svg'; }
async function soLoad(ch) {
    if (SO_CACHE[ch])
        return SO_CACHE[ch];
    const r = await fetch(soUrl(ch));
    if (!r.ok)
        throw new Error('HTTP ' + r.status);
    const doc = new DOMParser().parseFromString(await r.text(), 'image/svg+xml');
    const paths = [...doc.getElementsByTagName('path')]
        .filter(p => /-s\d+$/.test(p.getAttribute('id') || ''))
        .sort((a, b) => +a.getAttribute('id').match(/-s(\d+)$/)[1] - +b.getAttribute('id').match(/-s(\d+)$/)[1])
        .map(p => p.getAttribute('d'));
    if (!paths.length)
        throw new Error('no strokes in data');
    SO_CACHE[ch] = paths;
    return paths;
}
function soStop() { if (soTimer) {
    clearTimeout(soTimer);
    soTimer = null;
} }
function soOpen(ch) {
    soStop();
    S.so = { ch, idx: 0, playing: true, paths: SO_CACHE[ch] || null, err: null };
    render();
    soFetch(ch);
}
async function soFetch(ch) {
    try {
        const paths = await soLoad(ch);
        if (S.so && S.so.ch === ch) {
            S.so.paths = paths;
            S.so.idx = 0;
            render();
            soSchedule();
        }
    }
    catch (e) {
        if (S.so && S.so.ch === ch) {
            S.so.err = String(e.message || e);
            S.so.playing = false;
            render();
        }
    }
}
function soSchedule() {
    soStop();
    if (!S.so || !S.so.playing || !S.so.paths)
        return;
    soTimer = setTimeout(() => {
        if (!S.so || !S.so.playing || S.kanjiView !== 'detail')
            return soStop();
        if (S.so.idx >= S.so.paths.length - 1) {
            S.so.playing = false;
            render();
            return;
        }
        S.so.idx++;
        render();
        soSchedule();
    }, 900);
}
function soPlayPause() {
    if (!S.so || !S.so.paths)
        return;
    if (S.so.idx >= S.so.paths.length - 1 && !S.so.playing) {
        S.so.idx = 0;
    }
    S.so.playing = !S.so.playing;
    render();
    if (S.so.playing)
        soSchedule();
    else
        soStop();
}
function soGo(d) {
    if (!S.so || !S.so.paths)
        return;
    soStop();
    S.so.playing = false;
    S.so.idx = Math.max(0, Math.min(S.so.paths.length - 1, S.so.idx + d));
    render();
}
function soHTML(ch) {
    const so = S.so && S.so.ch === ch ? S.so : null;
    if (!so)
        return `<button class="btn small" onclick="soOpen('${ch}')">${icon('pencil') || ''} Show stroke order</button>`;
    if (so.err)
        return `<div class="sub-text">Stroke order needs an internet connection. (${eh(so.err)})</div>
    <div class="controls" style="margin-top:8px"><button class="btn small" onclick="soOpen('${ch}')">Try again</button></div>`;
    if (!so.paths)
        return `<div class="sub-text">Loading stroke order…</div>`;
    const n = so.paths.length, cur = so.idx;
    const strokes = so.paths.map((d, i) => {
        const cls = i < cur ? 'so-done' : i === cur ? 'so-now' : 'so-todo';
        return `<path d="${d}" pathLength="100" class="${cls}"/>`;
    }).join('');
    return `<div class="so-box"><svg viewBox="0 0 109 109" role="img" aria-label="Stroke order of ${eh(ch)}">
      <rect x="0" y="0" width="109" height="109" fill="var(--bg-secondary)" rx="6"/>
      <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="var(--line)" stroke-dasharray="3 3"/>
      <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="var(--line)" stroke-dasharray="3 3"/>
      <g class="so-strokes">${strokes}</g></svg></div>
    <div class="so-status">Stroke <b>${cur + 1}</b> of ${n}</div>
    <div class="controls so-controls">
      <button class="btn ghost small" onclick="soGo(-1)" ${cur <= 0 ? 'disabled' : ''} aria-label="Previous stroke">‹</button>
      <button class="btn small" onclick="soPlayPause()">${so.playing ? 'Pause' : (cur >= n - 1 ? 'Replay' : 'Play')}</button>
      <button class="btn ghost small" onclick="soGo(1)" ${cur >= n - 1 ? 'disabled' : ''} aria-label="Next stroke">›</button>
      <button class="btn ghost small" onclick="soOpen('${ch}')">Restart</button></div>
    <p class="sub-text" style="font-size:11px;margin-top:6px">Stroke data: KanjiVG (CC BY-SA 3.0)</p>`;
}
(function () {
    const css = `
  .so-box{display:flex;justify-content:center}.so-box svg{width:min(260px,80vw);height:auto;display:block}
  .so-strokes path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:4.2}
  .so-todo{stroke:transparent}
  .so-done{stroke:var(--ink)}
  .so-now{stroke:var(--accent);stroke-dasharray:100;stroke-dashoffset:100;animation:soDraw .7s linear forwards}
  @keyframes soDraw{to{stroke-dashoffset:0}}
  .so-status{text-align:center;color:var(--fg-muted);font-size:14px;margin:6px 0}
  .so-controls{justify-content:center;gap:8px}
  @media (prefers-reduced-motion: reduce){.so-now{animation:none;stroke-dashoffset:0}}
  `;
    const el = document.createElement('style');
    el.id = 'stroke-order-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* ══════════ VOCABULARY v2: lesson cards, examples from the book, listen, search, sort ══════════ */
S.vx = S.vx || { ch: null, q: '', sort: 'common', all: false };
const vxNo = (ch) => ch >= 100 ? ch - 100 : ch;
const vxWords = (lv) => (window.NZ_WORDS || {})[lv] || null;
function vxLessons(lv) {
    const d = vxWords(lv);
    if (!d)
        return [];
    return d.books.flatMap(b => b.lessons.map(l => ({ ...l, book: b.book, bookId: b.bookId })));
}
function vxOpen(ch) { S.vx.ch = ch; S.vx.all = false; S.vx.q = ''; S.section = 'vocab'; render(); window.scrollTo(0, 0); }
function vxAll() { S.vx.ch = null; S.vx.all = true; S.vx.q = ''; S.section = 'vocab'; render(); window.scrollTo(0, 0); }
function vxBack() { S.vx.ch = null; S.vx.all = false; render(); }
function vxSearch(v) { S.vx.q = v; render(); }
function vxSort(v) { S.vx.sort = v; render(); }
function vxSpeak(t) { speak(t); }
function vxSortWords(list) {
    const s = S.vx.sort;
    return list.slice().sort((a, b) => s === 'common' ? (b.usage - a.usage) || a.romaji.localeCompare(b.romaji)
        : s === 'en' ? a.en.localeCompare(b.en) : a.romaji.localeCompare(b.romaji));
}
function vxCard(w, lessonLabel) {
    const shown = (w.ex || []).slice(0, 2);
    return `<div class="vx-card ${w.check ? 'vx-check' : ''}">
    <div class="vx-top">
      <div class="vx-word"><b class="jp">${eh(w.jp)}</b>${w.kana && w.kana !== w.jp ? `<span class="jp">${eh(w.kana)}</span>` : (w.romaji ? `<span>${eh(w.romaji)}</span>` : '')}</div>
      <button class="spk" onclick="vxSpeak(decodeURIComponent('${encodeURIComponent(w.jp.split(/[(（]/)[0].trim())}'))" aria-label="Listen to the word">${icon('speaker')}</button></div>
    <div class="vx-en">${eh(w.en)}</div>
    ${w.check ? '<div class="vx-flag">Meaning needs checking in the source data</div>' : ''}
    <div class="vx-meta">${w.usage ? `Used in ${w.usage} example${w.usage > 1 ? 's' : ''}` : 'No example in the book yet'}${lessonLabel ? ` <span class="vx-tag">${eh(lessonLabel)}</span>` : ''}</div>
    ${shown.map(e => `<div class="vx-ex">
      <div><div class="jp">${eh(e.jp)}</div><div class="vx-exen">${eh(e.en)}</div></div>
      <button class="spk" onclick="vxSpeak(decodeURIComponent('${encodeURIComponent(e.jp)}'))" aria-label="Listen to the example">${icon('speaker')}</button></div>`).join('')}
  </div>`;
}
function vxFilterBar() {
    return `<div class="vx-bar">
    <input class="search" style="margin:0" value="${eh(S.vx.q)}" placeholder="Search Japanese or English…" oninput="vxSearch(this.value)">
    <select class="search" style="margin:0" onchange="vxSort(this.value)" aria-label="Sort">
      <option value="common" ${S.vx.sort === 'common' ? 'selected' : ''}>Sort: most used in book</option>
      <option value="reading" ${S.vx.sort === 'reading' ? 'selected' : ''}>Sort: reading (A→Z)</option>
      <option value="en" ${S.vx.sort === 'en' ? 'selected' : ''}>Sort: English (A→Z)</option></select></div>`;
}
PAGES.vocab = () => {
    const lv = S.level, d = vxWords(lv), lessons = vxLessons(lv);
    const head = (t, p) => `<div class="page-h"><div><h1>Vocabulary <span class="pill">${lv}</span></h1><p>${p}</p></div></div>`;
    if (!d || !lessons.length)
        return head('', 'No vocabulary for this level yet.') + '<div class="empty">Words will appear here once they are added.</div>';
    const note = `<div class="vx-note">Meanings come from the JMdict dictionary and are a starting point. Example sentences are from the book, with its English translations.</div>`;
    /* one lesson */
    if (S.vx.ch !== null) {
        const l = lessons.find(x => x.ch === S.vx.ch) || lessons[0];
        const q = S.vx.q.trim().toLowerCase();
        const list = vxSortWords(l.words.filter(w => !q || w.jp.toLowerCase().includes(q) || w.romaji.toLowerCase().includes(q) || w.en.toLowerCase().includes(q)));
        return `<button class="crumb" onclick="vxBack()">← All lessons</button>
      ${head('', `${eh(l.book)} · ${eh(l.isTest ? 'Test' : 'Lesson ' + vxNo(l.ch))}`)}
      <div class="vx-title">${eh(l.title || ('Lesson ' + vxNo(l.ch)))}</div>${note}${vxFilterBar()}
      <div class="vx-count">${list.length} of ${l.words.length} words</div>
      ${list.length ? list.map(w => vxCard(w, '')).join('') : '<div class="empty">No words match your search.</div>'}`;
    }
    /* all words in the level */
    if (S.vx.all) {
        const q = S.vx.q.trim().toLowerCase();
        const all = lessons.flatMap(l => l.words.map(w => ({ ...w, _lesson: l.ch })));
        const list = vxSortWords(all.filter(w => !q || w.jp.toLowerCase().includes(q) || w.romaji.toLowerCase().includes(q) || w.en.toLowerCase().includes(q)));
        const shownList = list.slice(0, 80);
        return `<button class="crumb" onclick="vxBack()">← All lessons</button>
      ${head('', 'All words in ' + lv)}${note}${vxFilterBar()}
      <div class="vx-count">${list.length} words${list.length > 80 ? ' · showing the first 80, search to narrow down' : ''}</div>
      ${shownList.map(w => vxCard(w, 'Lesson ' + vxNo(w._lesson))).join('') || '<div class="empty">No words match your search.</div>'}`;
    }
    /* level home: lessons and the all-words view */
    const words = lessons.reduce((a, l) => a + l.words.length, 0), withEx = lessons.reduce((a, l) => a + l.words.filter(w => w.usage).length, 0);
    return `${head('', `${words} words in ${lessons.length} lessons · ${withEx} with book examples`)}${note}
    <button class="vx-all" onclick="vxAll()"><b>All words</b><span>Search every ${lv} word</span></button>
    <div class="section-title">Lessons</div>
    <div class="vx-lessons">${lessons.map(l => `<button class="vx-lesson" onclick="vxOpen(${l.ch})">
      <div class="vx-no">${l.isTest ? 'T' : vxNo(l.ch)}</div>
      <div class="vx-lt"><b>${eh(l.title || ('Lesson ' + vxNo(l.ch)))}</b><span>${l.words.length} words · ${l.words.filter(w => w.usage).length} with examples</span></div>
      <span class="vx-go">›</span></button>`).join('')}</div>`;
};
(function () {
    const css = `
  .vx-note{background:var(--success-dim);color:var(--ok);border-radius:16px;padding:12px 14px;font-size:13px;line-height:1.5;margin:0 0 14px}
  .vx-title{font-size:20px;font-weight:800;margin:6px 0 10px}
  .vx-bar{display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:10px}
  .vx-count{font-size:13px;color:var(--fg-muted);margin:4px 2px 10px}
  .vx-card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:16px;margin-bottom:12px}
  .vx-check{border-color:var(--gold)}
  .vx-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
  .vx-word{display:flex;flex-direction:column;min-width:0}.vx-word b{font-size:26px;line-height:1.2}.vx-word span{font-size:14px;color:var(--fg-muted)}
  .vx-en{font-size:16px;font-weight:600;margin:10px 0 4px;line-height:1.4}
  .vx-flag{font-size:12px;color:var(--bad);margin-bottom:4px}
  .vx-meta{font-size:12px;color:var(--fg-muted);margin:6px 0 8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .vx-tag{background:var(--bg-secondary);border-radius:99px;padding:2px 8px;font-weight:700;color:var(--ok)}
  .vx-ex{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-top:1px dashed var(--line);padding-top:10px;margin-top:8px}
  .vx-ex .jp{font-size:16px;line-height:1.6}.vx-exen{font-size:13px;color:var(--fg-muted);margin-top:2px}
  .vx-all{width:100%;text-align:left;border:1px solid var(--accent);background:var(--card);border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;gap:2px;font-family:inherit;color:var(--fg);cursor:pointer;margin-bottom:6px}
  .vx-all span{font-size:13px;color:var(--fg-muted)}
  .vx-lessons{display:flex;flex-direction:column;gap:8px}
  .vx-lesson{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:16px;padding:12px;font-family:inherit;color:var(--fg);cursor:pointer}
  .vx-no{width:40px;height:40px;border-radius:12px;background:var(--accent);color:#fff;display:grid;place-items:center;font-weight:800;flex:none}
  .vx-lt{flex:1;min-width:0;display:flex;flex-direction:column}.vx-lt span{font-size:12px;color:var(--fg-muted)}
  .vx-go{font-size:22px;color:var(--fg-muted)}
  @media (min-width:520px){.vx-bar{grid-template-columns:2fr 1fr}}
  `;
    const el = document.createElement('style');
    el.id = 'vocab-v2-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* ══════════ VOCABULARY FLOW v3: Level → Book → Lessons → Words (all levels) ══════════ */
S.vx = S.vx || { ch: null, q: '', sort: 'common', all: false, book: null };
if (S.vx.book === undefined)
    S.vx.book = null;
function vxBooksFor(lv) {
    const app = (typeof BOOKS !== 'undefined' && BOOKS[lv]) ? BOOKS[lv] : [];
    const data = (vxWords(lv) || {}).books || [];
    const extra = lv === 'N3' ? [{ id: 'skm-n3', name: 'Shin Kanzen Master N3' }] : [];
    const ids = [...new Set([...app.map(b => b.id), ...extra.map(b => b.id), ...data.map(b => b.bookId)])];
    return ids.map(id => {
        const a = app.find(b => b.id === id) || extra.find(b => b.id === id), d = data.find(b => b.bookId === id);
        const lessons = d ? d.lessons : [];
        return { id, name: (a && a.name) || (d && d.book) || id, unitName: (a && a.unitName) || 'Lesson',
            lessons, words: lessons.reduce((x, l) => x + l.words.length, 0),
            withEx: lessons.reduce((x, l) => x + l.words.filter(w => w.usage).length, 0) };
    });
}
function vxCurrentBook(lv) { return vxBooksFor(lv).find(b => b.id === S.vx.book) || null; }
function vxBookOpen(id) { S.vx.book = id; S.vx.ch = null; S.vx.all = false; S.vx.q = ''; S.section = 'vocab'; render(); window.scrollTo(0, 0); }
function vxOpen(ch) { S.vx.ch = ch; S.vx.all = false; S.vx.q = ''; S.section = 'vocab'; render(); window.scrollTo(0, 0); }
function vxAll() { S.vx.ch = null; S.vx.all = true; S.vx.q = ''; S.section = 'vocab'; render(); window.scrollTo(0, 0); }
function vxBack() {
    if (S.vx.ch !== null) {
        S.vx.ch = null;
    }
    else if (S.vx.all) {
        S.vx.all = false;
    }
    else {
        S.vx.book = null;
    }
    S.vx.q = '';
    render();
}
PAGES.vocab = () => {
    const lv = S.level;
    const books = vxBooksFor(lv);
    const head = (p) => `<div class="page-h"><div><h1>Vocabulary <span class="pill">${lv}</span></h1><p>${p}</p></div></div>`;
    const note = `<div class="vx-note">Meanings come from the JMdict dictionary and are a starting point. Example sentences are from the book, with its English translations.</div>`;
    if (S.vx.book && !books.some(b => b.id === S.vx.book))
        S.vx.book = null;
    /* 1. choose a book */
    if (!S.vx.book) {
        const total = books.reduce((a, b) => a + b.words, 0);
        return head(`${books.length} book${books.length > 1 ? 's' : ''} · ${total} words`) + note +
            `<div class="section-title">Choose a book</div>
       <div class="vx-books">${books.map(b => b.words
                ? `<button class="vx-book" onclick="vxBookOpen('${b.id}')">
              <div class="vx-bicon">${b.id.indexOf('sm') === 0 ? 'W' : 'M'}</div>
              <div class="vx-lt"><b>${eh(b.name)}</b><span>${b.lessons.length} ${b.unitName === 'Week' ? 'weeks' : 'lessons'} · ${b.words} words · ${b.withEx} with book examples</span></div>
              <span class="vx-go">›</span></button>`
                : `<div class="vx-book vx-off">
              <div class="vx-bicon">${b.id.indexOf('sm') === 0 ? 'W' : 'M'}</div>
              <div class="vx-lt"><b>${eh(b.name)}</b><span>Vocabulary for this book is not added yet</span></div></div>`).join('')}
       </div>`;
    }
    const book = vxCurrentBook(lv);
    if (!book || !book.words) {
        return `<button class="crumb" onclick="vxBack()">← Books</button>` + head(eh(book ? book.name : '')) +
            `<div class="empty">Vocabulary for this book is not added yet. Send the word list and it will appear here.</div>`;
    }
    const bookTitle = `<div class="vx-booktitle">${eh(book.name)}</div>`;
    /* 2. one lesson of the book */
    if (S.vx.ch !== null) {
        const l = book.lessons.find(x => x.ch === S.vx.ch) || book.lessons[0];
        const q = S.vx.q.trim().toLowerCase();
        const list = vxSortWords(l.words.filter(w => !q || w.jp.toLowerCase().includes(q) || w.romaji.toLowerCase().includes(q) || w.en.toLowerCase().includes(q)));
        return `<button class="crumb" onclick="vxBack()">← ${eh(book.name)} lessons</button>${bookTitle}
      <div class="vx-title">${eh(l.title || (book.unitName + ' ' + l.ch))}</div>${note}
      <input class="search vx-search" value="${eh(S.vx.q)}" placeholder="Search Japanese or English…" oninput="vxSearch(this.value)">
      <div class="vx-bar"><select class="search" style="margin:0" onchange="vxSort(this.value)" aria-label="Sort">
        <option value="common" ${S.vx.sort === 'common' ? 'selected' : ''}>Sort: most used in book</option>
        <option value="reading" ${S.vx.sort === 'reading' ? 'selected' : ''}>Sort: reading (A→Z)</option>
        <option value="en" ${S.vx.sort === 'en' ? 'selected' : ''}>Sort: English (A→Z)</option></select></div>
      <div class="vx-count">${list.length} of ${l.words.length} words</div>
      ${list.length ? list.map(w => vxCard(w, '')).join('') : '<div class="empty">No words match your search.</div>'}`;
    }
    /* 3. all words of this book */
    if (S.vx.all) {
        const q = S.vx.q.trim().toLowerCase();
        const all = book.lessons.flatMap(l => l.words.map(w => ({ ...w, _lesson: l.ch })));
        const list = vxSortWords(all.filter(w => !q || w.jp.toLowerCase().includes(q) || w.romaji.toLowerCase().includes(q) || w.en.toLowerCase().includes(q)));
        return `<button class="crumb" onclick="vxBack()">← ${eh(book.name)} lessons</button>${bookTitle}
      <div class="vx-title">All words</div>${note}
      <input class="search vx-search" value="${eh(S.vx.q)}" placeholder="Search Japanese or English…" oninput="vxSearch(this.value)">
      <div class="vx-count">${list.length} words${list.length > 80 ? ' · showing the first 80, search to narrow down' : ''}</div>
      ${list.slice(0, 80).map(w => vxCard(w, book.unitName + ' ' + w._lesson)).join('') || '<div class="empty">No words match your search.</div>'}`;
    }
    /* 4. lessons of this book */
    return `<button class="crumb" onclick="vxBack()">← Books</button>${bookTitle}
    <div class="vx-subhead">${book.lessons.length} ${book.unitName === 'Week' ? 'weeks' : 'lessons'} · ${book.words} words</div>
    ${note}
    <button class="vx-all" onclick="vxAll()"><b>All words in ${eh(book.name)}</b><span>Search every word in this book</span></button>
    <div class="section-title">${book.unitName === 'Week' ? 'Weeks' : 'Lessons'}</div>
    <div class="vx-lessons">${book.lessons.map(l => `<button class="vx-lesson" onclick="vxOpen(${l.ch})">
      <div class="vx-no">${l.isTest ? 'T' : l.ch}</div>
      <div class="vx-lt"><b>${eh(l.title || (book.unitName + ' ' + l.ch))}</b><span>${l.words.length} words · ${l.words.filter(w => w.usage).length} with book examples</span></div><span class="vx-go">›</span></button>`).join('')}</div>`;
};
(function () {
    const css = `
  .vx-books{display:flex;flex-direction:column;gap:10px}
  .vx-book{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:20px;padding:16px;font-family:inherit;color:var(--fg);cursor:pointer}
  .vx-book.vx-off{opacity:.65;cursor:default}
  .vx-bicon{width:56px;height:56px;border-radius:16px;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:24px;font-weight:800;flex:none}
  .vx-book .vx-lt b{font-size:17px}.vx-book .vx-lt span{font-size:13px}
  .vx-booktitle{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--fg-muted);font-weight:800;margin:4px 0 2px}
  .vx-subhead{font-size:13px;color:var(--fg-muted);margin:0 0 12px}
  .vx-search{margin:0 0 8px;width:100%}
  `;
    const el = document.createElement('style');
    el.id = 'vocab-v3-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* ══════════ VOCABULARY: every word, by lesson, by topic, and search (level files: js/data/nz-vocab-*.js) ══════════ */
S.vocabTab = S.vocabTab || 'lessons';
S.vocabView = S.vocabView || null;
S.vocabQ = S.vocabQ || '';
const vocabLevel = () => (window.NZ_VOCAB || {})[S.level] || null;
function vocabTabsHTML() {
    return `<div class="hub-tabs" style="margin-bottom:12px">${[['lessons', 'Lessons'], ['topics', 'Topics'], ['search', 'Search']].map(([k, l]) => `<button class="${S.vocabTab === k ? 'on' : ''}" onclick="vocabSetTab('${k}')">${l}</button>`).join('')}</div>`;
}
function vocabSetTab(t) { S.vocabTab = t; S.vocabView = null; render(); }
function vocabOpenLesson(n) { S.vocabView = { type: 'lesson', no: n }; render(); window.scrollTo(0, 0); }
function vocabOpenTopic(i) { S.vocabView = { type: 'topic', i }; render(); window.scrollTo(0, 0); }
function vocabBack() { S.vocabView = null; render(); }
function vocabStep(lv, d) { const v = vocabView(); const L = vocabLevel().lessons; const n = L[v.lessonIdx + d]; if (n)
    vocabOpenLesson(n.no); }
function vocabView() { return {}; }
function vocabWordRow(w) {
    const say = (w.kana || w.jp).replace(/'/g, '');
    return `<div class="vw-item">
    <div class="vw-jp"><b class="jp">${eh(w.jp)}</b>${w.kana ? `<small class="jp">${eh(w.kana)}</small>` : ''}</div>
    <div class="vw-en"><b>${eh(w.en)}</b>${w.romaji ? `<span>${eh(w.romaji)}</span>` : ''}</div>
    <button class="spk" onclick="speak(decodeURIComponent('${encodeURIComponent(say)}'))" aria-label="Hear word">${icon('speaker')}</button></div>`;
}
function vocabPageCore() {
    const lv = S.level, D = vocabLevel();
    if (lv !== 'N5' && S.plan === 'free') {
        return `<div class="page-h"><div><h1>Vocabulary <span class="pill">${lv}</span></h1><p>This level is part of Premium.</p></div></div>
      <div class="card" style="text-align:center;padding:28px 20px"><div style="font-size:34px">🔒</div>
      <h2 style="margin:10px 0 6px">${lv} vocabulary is locked</h2>
      <p class="sub-text" style="font-size:14px;margin-bottom:16px">Free members get N5 vocabulary. Premium and Ultra unlock N4 to N1.</p>
      <button class="btn" onclick="go('premium')">See plans</button></div>`;
    }
    if (!D || (!D.lessons.length && !D.topics.length)) {
        return `<div class="page-h"><div><h1>Vocabulary <span class="pill">${lv}</span></h1></div></div>
      <div class="card" style="text-align:center;padding:24px"><h2 style="margin:0 0 6px">No ${lv} vocabulary yet</h2><p class="sub-text">The word list for ${lv} is being added.</p></div>`;
    }
    const totalLessonWords = D.total.lessonWords, totalTopicWords = D.total.topicWords;
    const head = `<div class="page-h"><div><h1>Vocabulary <span class="pill">${lv}</span></h1><p>${D.book} · ${D.lessons.length} lessons · ${totalLessonWords.toLocaleString()} words</p></div></div>${vocabTabsHTML()}`;
    if (S.vocabView && S.vocabView.type === 'lesson') {
        const idx = D.lessons.findIndex(x => x.no === S.vocabView.no);
        const l = D.lessons[idx];
        if (!l)
            return head;
        return `<button class="crumb" onclick="vocabBack()">← All lessons</button>
      <div class="page-h"><div><h1>${eh(l.title)}</h1><p>${l.words.length} words${l.topic ? ' · ' + eh(l.topic) : ''}</p></div></div>
      <div class="vw-list">${l.words.map(vocabWordRow).join('')}</div>
      <div class="controls" style="justify-content:space-between;margin-top:14px">
        <button class="btn ghost" ${idx > 0 ? '' : 'disabled'} onclick="vocabOpenLesson(${idx > 0 ? D.lessons[idx - 1].no : l.no})">← Previous</button>
        <button class="btn" ${idx < D.lessons.length - 1 ? '' : 'disabled'} onclick="vocabOpenLesson(${idx < D.lessons.length - 1 ? D.lessons[idx + 1].no : l.no})">Next lesson →</button></div>`;
    }
    if (S.vocabView && S.vocabView.type === 'topic') {
        const t = D.topics[S.vocabView.i];
        if (!t)
            return head;
        return `<button class="crumb" onclick="vocabBack()">← All topics</button>
      <div class="page-h"><div><h1>${eh(t.category)}</h1><p>${t.count} words</p></div></div>
      <div class="vw-list">${t.words.map(vocabWordRow).join('')}</div>`;
    }
    if (S.vocabTab === 'topics') {
        return head + (D.topics.length ? `<div class="vw-topics">${D.topics.map((t, i) => `<button class="vw-topic" onclick="vocabOpenTopic(${i})"><b>${eh(t.category)}</b><span>${t.count} words</span></button>`).join('')}</div>`
            : '<div class="empty">No topic lists for this level.</div>');
    }
    if (S.vocabTab === 'search') {
        const q = (S.vocabQ || '').trim().toLowerCase();
        const all = [];
        D.lessons.forEach(l => l.words.forEach(w => all.push({ w, where: l.title })));
        D.topics.forEach(t => t.words.forEach(w => all.push({ w, where: t.category })));
        const hits = q ? all.filter(x => [x.w.jp, x.w.kana, x.w.romaji, x.w.en].some(v => String(v || '').toLowerCase().includes(q))) : [];
        return head + `<div class="ms-add" style="margin-bottom:12px"><input id="vq" class="search" placeholder="Search Japanese or English" value="${eh(S.vocabQ)}" onkeydown="if(event.key==='Enter'){S.vocabQ=this.value;render()}"><button class="btn" onclick="S.vocabQ=document.getElementById('vq').value;render()">Search</button></div>
      ${q ? `<div class="sub-text" style="margin-bottom:8px">${hits.length} result${hits.length === 1 ? '' : 's'}${hits.length > 200 ? ' (showing 200)' : ''}</div>
        <div class="vw-list">${hits.slice(0, 200).map(x => vocabWordRow(x.w) + `<div class="vw-where">${eh(x.where)}</div>`).join('')}</div>` : '<div class="empty">Type a word to search all lessons and topics.</div>'}`;
    }
    /* lessons grid */
    return head + `<div class="kl-grid">${D.lessons.map(l => `<button class="kl-card" onclick="vocabOpenLesson(${l.no})">
      <div class="kl-no">${l.no}</div>
      <div class="kl-title">${eh(l.title)}</div>
      <div class="kl-meta">${l.words.length} words${l.topic ? ' · ' + eh(l.topic) : ''}</div>
      <div class="kl-chars jp">${eh(l.words.slice(0, 4).map(w => w.jp).join(' · '))}</div></button>`).join('')}</div>`;
}
PAGES.vocab = () => vocabPageCore();
(function () {
    const css = `
  .vw-list{display:flex;flex-direction:column;gap:8px}
  .vw-item{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 12px 12px 14px}
  .vw-jp b{font-size:20px;margin-right:8px}.vw-jp small{color:var(--fg-muted);font-size:13px}
  .vw-en{grid-column:1 / 2;display:flex;flex-direction:column}.vw-en b{font-size:15px;font-weight:600}.vw-en span{font-size:12px;color:var(--fg-muted)}
  .vw-item .spk{grid-row:1 / 3;grid-column:2}
  .vw-where{font-size:11px;color:var(--fg-subtle);margin:-4px 4px 4px}
  .vw-topics{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .vw-topic{text-align:left;border:1px solid var(--line);background:var(--card);border-radius:18px;padding:14px;font-family:inherit;color:var(--fg);cursor:pointer;display:flex;flex-direction:column;gap:4px;min-width:0}
  .vw-topic b{font-size:15px}.vw-topic span{font-size:12px;color:var(--fg-muted)}
  @media (max-width:360px){.vw-topics{grid-template-columns:1fr}}
  `;
    const el = document.createElement('style');
    el.id = 'vocab-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
/* Shape the older review and flashcard code expects: VOCAB[level] = [{jp, r, kana, en}] built from the level vocabulary files */
const VOCAB = {};
['N5', 'N4', 'N3', 'N2', 'N1'].forEach(lv => {
    const D = (window.NZ_VOCAB || {})[lv];
    VOCAB[lv] = D ? [].concat(...D.lessons.map(l => l.words.map(w => ({ jp: w.jp, r: w.romaji || w.kana || w.jp, kana: w.kana || '', en: w.en })))) : [];
});
/* ══════════ VOCABULARY FLOW: Books → Book (name, lessons, all words) → Lesson. Preliminary is not numbered. ══════════ */
S.vocabBook = S.vocabBook || null;
/* lesson labels: a "Preliminary" lesson has no number; the rest are Lesson 1, 2, 3 … */
function vocabLabels(D) {
    let n = 0;
    return D.lessons.map(l => {
        const pre = /preliminary/i.test(l.title || '');
        return { l, label: pre ? 'Preliminary' : 'Lesson ' + (++n), num: pre ? null : n };
    });
}
function vocabBookCard(D) {
    return `<button class="vw-book" onclick="vocabPickBook()">
    <div class="kl-no">${(D.book || '?').charAt(0)}</div>
    <b>${eh(D.book)}</b>
    <span>${D.lessons.length} lessons · ${D.total.lessonWords.toLocaleString()} words${D.topics.length ? ' · ' + D.topics.length + ' topics' : ''}</span>
    <em>Open →</em></button>`;
}
function vocabPickBook() { S.vocabBook = S.level; S.vocabView = null; S.vocabTab = 'lessons'; render(); window.scrollTo(0, 0); }
function vocabBackToBooks() { S.vocabBook = null; S.vocabView = null; render(); }
function vocabPageCore() {
    const lv = S.level, D = vocabLevel();
    if (lv !== 'N5' && S.plan === 'free') {
        return `<div class="page-h"><div><h1>Vocabulary <span class="pill">${lv}</span></h1><p>This level is part of Premium.</p></div></div>
      <div class="card" style="text-align:center;padding:28px 20px"><div style="font-size:34px">🔒</div>
      <h2 style="margin:10px 0 6px">${lv} vocabulary is locked</h2>
      <p class="sub-text" style="font-size:14px;margin-bottom:16px">Free members get N5 vocabulary. Premium and Ultra unlock N4 to N1.</p>
      <button class="btn" onclick="go('premium')">See plans</button></div>`;
    }
    if (!D || (!D.lessons.length && !D.topics.length)) {
        return `<div class="page-h"><div><h1>Vocabulary <span class="pill">${lv}</span></h1></div></div>
      <div class="card" style="text-align:center;padding:24px"><h2 style="margin:0 0 6px">No ${lv} vocabulary yet</h2><p class="sub-text">The word list for ${lv} is being added.</p></div>`;
    }
    /* 1) book selection first */
    if (S.vocabBook !== lv) {
        return `<div class="page-h"><div><h1>Vocabulary <span class="pill">${lv}</span></h1><p>Choose a book</p></div></div>
      ${vocabBookCard(D)}`;
    }
    const labels = vocabLabels(D);
    /* 2) inside the book: its name, then lessons */
    const head = `<button class="crumb" onclick="vocabBackToBooks()">← Books</button>
    <div class="page-h"><div><h1>${eh(D.book)}</h1><p>${D.lessons.length} lessons · ${D.total.lessonWords.toLocaleString()} words</p></div></div>${vocabTabsHTML()}`;
    if (S.vocabView && S.vocabView.type === 'lesson') {
        const i = labels.findIndex(x => x.l.no === S.vocabView.no);
        if (i < 0)
            return head;
        const { l, label } = labels[i];
        return `<button class="crumb" onclick="vocabBack()">← ${eh(D.book)} lessons</button>
      <div class="page-h"><div><h1>${label}</h1><p>${eh(l.title)} · ${l.words.length} words</p></div></div>
      <div class="vw-list">${l.words.map(vocabWordRow).join('')}</div>
      <div class="controls" style="justify-content:space-between;margin-top:14px">
        <button class="btn ghost" ${i > 0 ? '' : 'disabled'} onclick="vocabOpenLesson(${i > 0 ? labels[i - 1].l.no : l.no})">← Previous</button>
        <button class="btn" ${i < labels.length - 1 ? '' : 'disabled'} onclick="vocabOpenLesson(${i < labels.length - 1 ? labels[i + 1].l.no : l.no})">Next →</button></div>`;
    }
    if (S.vocabView && S.vocabView.type === 'topic') {
        const t = D.topics[S.vocabView.i];
        if (!t)
            return head;
        return `<button class="crumb" onclick="vocabBack()">← All topics</button>
      <div class="page-h"><div><h1>${eh(t.category)}</h1><p>${t.count} words</p></div></div>
      <div class="vw-list">${t.words.map(vocabWordRow).join('')}</div>`;
    }
    if (S.vocabTab === 'topics') {
        return head + (D.topics.length ? `<div class="vw-topics">${D.topics.map((t, i) => `<button class="vw-topic" onclick="vocabOpenTopic(${i})"><b>${eh(t.category)}</b><span>${t.count} words</span></button>`).join('')}</div>`
            : '<div class="empty">No topic lists for this book.</div>');
    }
    if (S.vocabTab === 'search') {
        const q = (S.vocabQ || '').trim().toLowerCase();
        const all = [];
        labels.forEach(x => x.l.words.forEach(w => all.push({ w, where: x.label + ' · ' + x.l.title })));
        D.topics.forEach(t => t.words.forEach(w => all.push({ w, where: t.category })));
        const hits = q ? all.filter(x => [x.w.jp, x.w.kana, x.w.romaji, x.w.en].some(v => String(v || '').toLowerCase().includes(q))) : [];
        return head + `<div class="ms-add" style="margin-bottom:12px"><input id="vq" class="search" placeholder="Search Japanese or English" value="${eh(S.vocabQ)}" onkeydown="if(event.key==='Enter'){S.vocabQ=this.value;render()}"><button class="btn" onclick="S.vocabQ=document.getElementById('vq').value;render()">Search</button></div>
      ${q ? `<div class="sub-text" style="margin-bottom:8px">${hits.length} result${hits.length === 1 ? '' : 's'}${hits.length > 200 ? ' (showing 200)' : ''}</div>
        <div class="vw-list">${hits.slice(0, 200).map(x => vocabWordRow(x.w) + `<div class="vw-where">${eh(x.where)}</div>`).join('')}</div>` : '<div class="empty">Type a word to search this book and its topics.</div>'}`;
    }
    /* lessons grid: Preliminary first (unnumbered), then Lesson 1, 2, … */
    return head + `<div class="kl-grid">${labels.map(({ l, label, num }) => `<button class="kl-card ${num ? '' : 'kl-pre'}" onclick="vocabOpenLesson(${l.no})">
      ${num ? `<div class="kl-no">${num}</div>` : `<div class="kl-no kl-no-pre">P</div>`}
      <div class="kl-title">${num ? eh(l.title) : eh(l.title)}</div>
      <div class="kl-meta">${label} · ${l.words.length} words${l.topic ? ' · ' + eh(l.topic) : ''}</div>
      <div class="kl-chars jp">${eh(l.words.slice(0, 4).map(w => w.jp).join(' · '))}</div></button>`).join('')}</div>`;
}
(function () {
    const css = `
  .vw-book{width:100%;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:22px;padding:18px;font-family:inherit;color:var(--fg);cursor:pointer;display:flex;flex-direction:column;gap:6px;margin-bottom:12px}
  .vw-book b{font-size:17px}.vw-book span{font-size:13px;color:var(--fg-muted)}.vw-book em{font-style:normal;color:var(--accent);font-weight:700;margin-top:6px}
  .kl-no-pre{background:var(--fg-muted)}
  .kl-pre{border-style:dashed}
  `;
    const el = document.createElement('style');
    el.id = 'vocab-flow-css';
    el.textContent = css;
    document.head.appendChild(el);
})();
loadState();
render();

/* ══════════ ALL FREE (temporary) ══════════
   Premium is switched off: every level is open. To bring Premium back, set ALL_FREE to false
   and reset S.plan to 'free' for existing users. */
const ALL_FREE = true;
if (ALL_FREE) {
    S.plan = 'ultra';
    applyKanjiAccess(S.plan);
    PAGES.premium = PAGES.home;
    const style = document.createElement('style');
    style.textContent = `.drawer .plan, [onclick*="go('premium')"], .lock-tag, .nav .lock { display: none !important; }`;
    document.head.appendChild(style);
    render();
}
