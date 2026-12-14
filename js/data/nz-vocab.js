/* NihongoZen · js/data/nz-vocab.js
   Vocabulary (sample list; real words come from nz-chapter-data-full.js)
   Loaded by index.html BEFORE js/preview-app.js. */

const VOCAB = {
  N5:[{jp:'水',r:'みず',en:'water'},{jp:'学校',r:'がっこう',en:'school'},{jp:'大きい',r:'おおきい',en:'big'}],
  N4:[{jp:'起きる',r:'おきる',en:'to wake up'},{jp:'食べる',r:'たべる',en:'to eat'},{jp:'準備',r:'じゅんび',en:'preparation'},{jp:'経験',r:'けいけん',en:'experience'}],
  N3:[{jp:'意見',r:'いけん',en:'opinion'},{jp:'説明',r:'せつめい',en:'explanation'}],
  N2:[{jp:'採用',r:'さいよう',en:'adoption, hiring'}],
  N1:[{jp:'曖昧',r:'あいまい',en:'vague, ambiguous'}]
};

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
