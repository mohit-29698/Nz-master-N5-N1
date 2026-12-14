/* NihongoZen · js/data/nz-achievements.js
   Achievements (badges and rules)
   Loaded by index.html BEFORE js/preview-app.js. */

const BADGES = [
  {n:'First step',d:'Finish onboarding',i:'🌱',on:true},{n:'7-day streak',d:'Study 7 days in a row',i:'🔥',on:true},
  {n:'100 words',d:'Learn 100 words',i:'📚',on:true},{n:'Kana master',d:'Score 90%+ in Kana quiz',i:'あ',on:false},
  {n:'Kanji hunter',d:'Score 90%+ in Kanji quiz',i:'漢',on:false},{n:'Mock tester',d:'Pass a mock test',i:'試',on:false}
];

const BADGE_RULES = [
  {n:'First step',       d:'Answer your first quiz or review', i:'🌱', ok:() => S.kanaStats.played + S.kanjiStats.played + Object.keys(S.srs).length >= 1},
  {n:'Quiz warm-up',     d:'Answer 8 quiz questions',          i:'✏️', ok:() => S.kanaStats.played + S.kanjiStats.played >= 8},
  {n:'Review habit',     d:'Finish 20 reviews in a week',      i:'🔁', ok:() => (S.weekly.srs || 0) >= 20},
  {n:'Focused',          d:'Finish one focus session',         i:'🍅', ok:() => (S.focusDone || 0) >= 1},
  {n:'Mock tester',      d:'Finish a mock JLPT test',          i:'📝', ok:() => !!(S.mock && S.mock.done)},
  {n:'Mistake clearer',  d:'Mark 5 mistakes as learned',       i:'✅', ok:() => (S.clearedMistakes || 0) >= 5}
];
