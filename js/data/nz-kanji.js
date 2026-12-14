/* NihongoZen · js/data/nz-kanji.js
   Kanji (sample list + radicals/bushu; real kanji come from nz-data.js)
   Loaded by index.html BEFORE js/preview-app.js. */

const KANJI = {
  N5:[{k:'山',on:'サン',kun:'やま',en:'mountain'},{k:'日',on:'ニチ',kun:'ひ',en:'sun, day'},{k:'水',on:'スイ',kun:'みず',en:'water'}],
  N4:[{k:'起',on:'キ',kun:'お(きる)',en:'rise, get up'},{k:'準',on:'ジュン',kun:'—',en:'standard, prepare'},{k:'経',on:'ケイ',kun:'へ(る)',en:'pass through'}],
  N3:[{k:'意',on:'イ',kun:'—',en:'meaning, mind'}],
  N2:[{k:'採',on:'サイ',kun:'と(る)',en:'pick, adopt'}],
  N1:[{k:'曖',on:'アイ',kun:'—',en:'obscure'}]
};

const BUSHU = {
  '林': [['木','tree'],['木','tree']],
  '明': [['日','sun'],['月','moon']],
  '好': [['女','woman'],['子','child']],
  '休': [['人','person'],['木','tree']],
  '男': [['田','field'],['力','power']],
  '話': [['言','word'],['舌','tongue']]
};
