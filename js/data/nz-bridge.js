/* NihongoZen · real-data bridge (js/data/nz-bridge.js)
   Loads AFTER nz-data.js, nz-chapter-data-full.js, nz-kanji-extra.js and BEFORE preview-app.js.
   Builds window.NZ_DATA, which the adapter at the bottom of preview-app.js reads.
   Only Kanji + Vocabulary are connected for now. Grammar / Reading / Listening / Dictionary
   keep their demo content until their real data is wired in. */
(function () {
  'use strict';
  var LV = ['N5', 'N4', 'N3', 'N2', 'N1'];
  var kanji = {}, chapters = {};
  var K = window.kanjiData || {};
  var C = window.NZChapterData || {};

  LV.forEach(function (lv) {
    kanji[lv] = (K[lv] || []).filter(function (x) { return x && x.kanji; });

    /* Split "私(わたし)" into jp "私" + kana "わたし" — only when the trailing
       brackets hold pure kana, so things like "会う(人)" are left untouched. */
    var KANA_ONLY = /^[\u3040-\u30ff\u30fc\u3001\u3002\u30fb\uff5e~\s、。・ー…]+$/;
    var TAIL = /^(.*?)\s*[(（]([^()（）]*)[)）]\s*$/;
    chapters[lv] = (C[lv] || []).map(function (ch) {
      var out = {
        ch: ch.ch, title: ch.title || '', topic: ch.topic || '',
        week: ch.week, day: ch.day, isTest: !!ch.isTest, quiz: ch.quiz || [],
        words: (ch.words || []).map(function (w) {
          var jp = String(w.jp || ''), kana = '', m = jp.match(TAIL);
          if (m && m[1] && KANA_ONLY.test(m[2])) { jp = m[1]; kana = m[2]; }
          return { jp: jp, kana: kana, romaji: String(w.romaji || '').replace(/'/g, '\u2019'), en: w.en || '' };
        })
      };
      return out;
    });
  });

  window.NZ_DATA = { kanji: kanji, chapters: chapters };
})();
