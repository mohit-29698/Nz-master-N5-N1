/* NihongoZen · js/data/nz-onboarding.js
   Onboarding screens
   Loaded by index.html BEFORE js/preview-app.js. */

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
