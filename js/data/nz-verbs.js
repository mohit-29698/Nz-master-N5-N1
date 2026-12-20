/* NihongoZen · js/data/nz-verbs.js  (core)
   Verb data is split by level. Each level has its own file that calls nzVerbsRegister(level, verbs, sentences):
     nz-verbs-n5.js, nz-verbs-n4.js, nz-verbs-n3.js, nz-verbs-n2.js, nz-verbs-n1.js
   Every verb carries its group in g: "ru" (Group 2), "u" (Group 1) or "irregular" (Group 3).
   This core file keeps the shared parts: group names, conjugation chart, group info.
   Load this core file first, then the level files, then the app logic (index.html does this). */

const VERBS = [];       /* every verb of every level; each entry gets lv ("N5".."N1") from its file and has g ("ru" | "u" | "irregular") */
const VERB_SENT = {};   /* example sentence per verb: dictionary form -> [japanese, english] */

/* Called by the level files (nz-verbs-n5.js ... nz-verbs-n1.js) */
function nzVerbsRegister(level, verbs, sentences){
  (verbs || []).forEach(v => VERBS.push(Object.assign({}, v, {lv: level})));
  Object.assign(VERB_SENT, sentences || {});
}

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


