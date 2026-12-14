/* NihongoZen · js/data/nz-verbs.js
   Verbs (flashcards, groups, conjugation charts, example sentences)
   Loaded by index.html BEFORE js/preview-app.js. */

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

const GROUP_META = [
  {k:'g1', label:'Group 1', sub:'U-verbs', cls:'g1'},
  {k:'g2', label:'Group 2', sub:'Ru-verbs', cls:'g2'},
  {k:'g3', label:'Group 3', sub:'Irregular', cls:'g3'}
];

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
