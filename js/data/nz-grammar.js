/* NihongoZen · js/data/nz-grammar.js  (core)
   Grammar data is split by level. Each level has its own file that calls nzGrammarRegister():
     nz-grammar-n5.js, nz-grammar-n4.js, nz-grammar-n3.js, nz-grammar-n2.js, nz-grammar-n1.js
   Load this core file first, then the level files, then the app logic (index.html does this).
   A level whose file is missing simply shows no grammar yet. */

const GRAMMAR_BOOKS = {};                                   /* filled by the level files */
const GRAMMAR = {N5:[], N4:[], N3:[], N2:[], N1:[]};        /* short pattern list per level (search, home count) */

const _gFirst = (s) => String(s || '').replace(/<[^>]+>/g, '').split(/(?<=[.。])\s/)[0].slice(0, 90);
const _gLesson = (b) => b.chapters.flatMap(c => c.points.map(p => ({p:p.title, en:_gFirst(p.explanation)})));
const _gWeeks = (b) => b.weeks.flatMap(w => w.days.filter(d => !d.isTest).flatMap(d => (d.patterns || []).map(p => ({p:p.title, en:_gFirst(p.intro)}))));
function nzGrammarRegister(level, data){
  GRAMMAR_BOOKS[level] = data;
  GRAMMAR[level] = level === 'N3' ? _gWeeks(data.soumatome).concat(_gLesson(data.chukyu))
    : (data.chapters ? _gLesson(data) : _gWeeks(data));
}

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
