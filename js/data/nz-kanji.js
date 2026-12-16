/* NihongoZen · js/data/nz-kanji.js  (core)
   Kanji data is split by level. Each level has its own file that calls nzKanjiRegister():
     nz-kanji-n5.js, nz-kanji-n4.js, nz-kanji-n3.js, nz-kanji-n2.js, nz-kanji-n1.js
   Load this core file first, then the level files, then the app logic (index.html does this).
   A level whose file is missing simply has no kanji yet. */

const KANJI = {N5:[], N4:[], N3:[], N2:[], N1:[]};     /* filled by the level files */
function nzKanjiRegister(level, list){ KANJI[level] = list; }

const BUSHU = {
  '林': [['木','tree'],['木','tree']],
  '明': [['日','sun'],['月','moon']],
  '好': [['女','woman'],['子','child']],
  '休': [['人','person'],['木','tree']],
  '男': [['田','field'],['力','power']],
  '話': [['言','word'],['舌','tongue']]
};
