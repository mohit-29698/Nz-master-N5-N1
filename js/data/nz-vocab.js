/* NihongoZen · js/data/nz-vocab.js  (core)
   Vocabulary data is split by level. Each level has its own file that calls nzVocabRegister():
     nz-vocab-n5.js, nz-vocab-n4.js, nz-vocab-n3.js, nz-vocab-n2.js, nz-vocab-n1.js
   Load this core file first, then the level files, then the app logic (index.html does this).
   A level whose file is missing (or empty, like N1 for now) just shows the demo list. */

const VOCAB_BOOKS = {};          /* level -> {book, bookId, lessons:[...]}, filled by the level files */
const NZ_VOCAB_CHAPTERS = {};    /* level -> chapters in the shape the lesson pages use, built from VOCAB_BOOKS */
window.NZ_VOCAB_CHAPTERS = NZ_VOCAB_CHAPTERS;

/* Flat word list per level (review cards). N1 keeps one sample word until its data is added. */
const VOCAB = {N5:[], N4:[], N3:[], N2:[], N1:[{jp:'曖昧', r:'あいまい', en:'vague, ambiguous'}]};

function nzVocabRegister(level, data){
  VOCAB_BOOKS[level] = data;
  NZ_VOCAB_CHAPTERS[level] = data.lessons.map(l => Object.assign({}, l, {book: data.book}));
  const words = data.lessons.flatMap(l => l.words.map(w => ({jp:w.jp, r:w.kana || w.jp, en:w.en})));
  if(words.length) VOCAB[level] = words;
}

const SAMPLE_VOCAB_L1 = [
  {jp:'林', romaji:'hayashi', en:'grove'},
  {jp:'明るい', romaji:'akarui', en:'bright'},
  {jp:'好き', romaji:'suki', en:'like, favourite'},
  {jp:'休み', romaji:'yasumi', en:'holiday, rest'},
  {jp:'男', romaji:'otoko', en:'man'},
  {jp:'話す', romaji:'hanasu', en:'to speak, to talk'}
];
const DEMO_SENT = {
  '林':    [['公園に林があります。','There is a grove in the park.'],['林の中を歩きます。','I walk in the grove.']],
  '明るい': [['部屋が明るいです。','The room is bright.'],['明るい色が好きです。','I like bright colors.']],
  '好き':  [['私は寿司が好きです。','I like sushi.'],['日本語が好きです。','I like Japanese.']],
  '休み':  [['明日は休みです。','Tomorrow is a holiday.'],['夏休みに旅行します。','I travel during summer vacation.']],
  '男':    [['あの男の人は先生です。','That man is a teacher.'],['男の子が遊んでいます。','The boy is playing.']],
  '話す':  [['日本語で話します。','I speak in Japanese.'],['友達と話します。','I talk with my friend.']]
};
