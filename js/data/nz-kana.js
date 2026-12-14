/* NihongoZen · js/data/nz-kana.js
   Kana (Hiragana, Katakana, dakuten, yoon, beginner notes)
   Loaded by index.html BEFORE js/preview-app.js. */

const HIRA = [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o'],['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko'],['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so'],['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to'],['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no'],['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho'],['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo'],['や','ya'],['ゆ','yu'],['よ','yo'],['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro'],['わ','wa'],['を','wo'],['ん','n']];

const KATA = [['ア','a'],['イ','i'],['ウ','u'],['エ','e'],['オ','o'],['カ','ka'],['キ','ki'],['ク','ku'],['ケ','ke'],['コ','ko'],['サ','sa'],['シ','shi'],['ス','su'],['セ','se'],['ソ','so'],['タ','ta'],['チ','chi'],['ツ','tsu'],['テ','te'],['ト','to'],['ナ','na'],['ニ','ni'],['ヌ','nu'],['ネ','ne'],['ノ','no'],['ハ','ha'],['ヒ','hi'],['フ','fu'],['ヘ','he'],['ホ','ho'],['マ','ma'],['ミ','mi'],['ム','mu'],['メ','me'],['モ','mo'],['ヤ','ya'],['ユ','yu'],['ヨ','yo'],['ラ','ra'],['リ','ri'],['ル','ru'],['レ','re'],['ロ','ro'],['ワ','wa'],['ヲ','wo'],['ン','n']];

const DAKU_H = "が ga|ぎ gi|ぐ gu|げ ge|ご go|ざ za|じ ji|ず zu|ぜ ze|ぞ zo|だ da|ぢ ji|づ zu|で de|ど do|ば ba|び bi|ぶ bu|べ be|ぼ bo|ぱ pa|ぴ pi|ぷ pu|ぺ pe|ぽ po";

const DAKU_K = "ガ ga|ギ gi|グ gu|ゲ ge|ゴ go|ザ za|ジ ji|ズ zu|ゼ ze|ゾ zo|ダ da|ヂ ji|ヅ zu|デ de|ド do|バ ba|ビ bi|ブ bu|ベ be|ボ bo|パ pa|ピ pi|プ pu|ペ pe|ポ po";

const YOON_H = "きゃ kya|きゅ kyu|きょ kyo|しゃ sha|しゅ shu|しょ sho|ちゃ cha|ちゅ chu|ちょ cho|にゃ nya|にゅ nyu|にょ nyo|ひゃ hya|ひゅ hyu|ひょ hyo|みゃ mya|みゅ myu|みょ myo|りゃ rya|りゅ ryu|りょ ryo|ぎゃ gya|ぎゅ gyu|ぎょ gyo|じゃ ja|じゅ ju|じょ jo|びゃ bya|びゅ byu|びょ byo|ぴゃ pya|ぴゅ pyu|ぴょ pyo";

const YOON_K = "キャ kya|キュ kyu|キョ kyo|シャ sha|シュ shu|ショ sho|チャ cha|チュ chu|チョ cho|ニャ nya|ニュ nyu|ニョ nyo|ヒャ hya|ヒュ hyu|ヒョ hyo|ミャ mya|ミュ myu|ミョ myo|リャ rya|リュ ryu|リョ ryo|ギャ gya|ギュ gyu|ギョ gyo|ジャ ja|ジュ ju|ジョ jo|ビャ bya|ビュ byu|ビョ byo|ピャ pya|ピュ pyu|ピョ pyo";

const NOTE_FLOW = (items) => `<div class="flow">${items.map(([ch,sub]) => `<div class="k">${ch}<small>${sub}</small></div>`).join('<span style="font-size:18px;color:var(--muted)">→</span>')}</div>`;

const NOTE_EX = (rows) => rows.map(([a,b,c]) => `<div class="ex"><b>${a}</b><span>${b} — ${c}</span></div>`).join('');

const KANA_NOTES = [
  {t:'What is Hiragana & Katakana?', ic:'文', open:true, body:`
    <p>Japanese has two phonetic scripts that both cover the exact same 46 core sounds, just written differently.
    <b>Hiragana</b> (curvy) is used for native Japanese words and grammar. <b>Katakana</b> (angular, straight-edged) is used for foreign words, brand names and onomatopoeia.</p>
    ${NOTE_EX([['コーヒー','coffee','koohii (katakana)'],['ありがとう','thank you','arigatou (hiragana)']])}
    <p style="margin-top:12px">Unlike English, each character is a whole syllable (a consonant plus a vowel). The chart is organised row by row: each row shares a consonant, and each column shares a vowel (a, i, u, e, o).</p>`},

  {t:'Reading exceptions', ic:'!', body:`
    <p>Most kana follow the pattern consonant + vowel exactly as spelled, but four in the chart don't. Spot them by their row: the T-row and the H-row.</p>
    <table><tr><th>Kana</th><th>Looks like</th><th>Actually said as</th></tr>
      <tr><td class="jp">し</td><td>si</td><td><b>shi</b></td></tr>
      <tr><td class="jp">ち</td><td>ti</td><td><b>chi</b></td></tr>
      <tr><td class="jp">つ</td><td>tu</td><td><b>tsu</b></td></tr>
      <tr><td class="jp">ふ</td><td>hu</td><td><b>fu</b> (soft, breathy)</td></tr></table>
    <p>These exceptions carry over to katakana (シ, チ, ツ, フ) and to every dakuten or combination built from them.</p>`},

  {t:'Dakuten (゛) & Handakuten (゜)', ic:'゛', body:`
    <p>Add two small strokes (dakuten) or a small circle (handakuten) to the upper-right corner of certain kana to change the consonant sound. No new characters to learn, just a sound shift.</p>
    ${NOTE_FLOW([['か','ka'],['が','ga']])}
    ${NOTE_FLOW([['は','ha'],['ば','ba'],['ぱ','pa']])}
    <p>Katakana follows the same corner-mark rule: カ → ガ, ハ → バ → パ.</p>`},

  {t:'Small ゃ ゅ ょ combinations', ic:'ゃ', body:`
    <p>Any kana ending in an い sound (き, し, ち, に, ひ, み, り, and their dakuten versions) can pair with a small ゃ, ゅ or ょ to form one combined syllable. The い sound disappears: it is replaced, not added.</p>
    ${NOTE_FLOW([['き+ゃ','ki + ya'],['きゃ','kya']])}
    <p>Katakana works identically: キ + ヤ → キャ (kya). Tap any tile in the Yoon grid below to hear the combined sound.</p>`},

  {t:'Small っ / ッ: the glottal stop', ic:'っ', body:`
    <p>A small っ (or katakana ッ) makes no sound of its own. It marks a tiny pause, and the consonant right after it is held or doubled. When you type it in romaji, double the first letter of the next consonant.</p>
    ${NOTE_FLOW([['いた','ita'],['いった','itta']])}
    <p>Real examples:</p>
    ${NOTE_EX([['がっこう','school','gakkou'],['きっぷ','ticket','kippu'],['まっちゃ','matcha','maccha']])}`},

  {t:'Long vowels: ー vs う', ic:'ー', body:`
    <p>In hiragana, adding う after an お-sound (こ, そ, と, の, ほ, も, よ, ろ) makes the vowel long. It takes twice as long to say, because every beat in Japanese has equal length.</p>
    ${NOTE_FLOW([['こ','ko'],['こう','kou']])}
    <p>Katakana uses a straight bar ー. It stretches whatever vowel came before it, whichever vowel it is.</p>
    ${NOTE_EX([['コーヒー','coffee','koohii'],['タクシー','taxi','takushii']])}
    <div class="callout">The long-vowel rule is not limited to お-sounds in hiragana. Any vowel can repeat after its own kana, for example おかあさん (okaasan, "mother").</div>`},

  {t:'Extended katakana for foreign sounds', ic:'ヴ', body:`
    <p>Some sounds don't exist naturally in Japanese, so a few extra katakana-only combinations were created for loanwords. These never appear in hiragana.</p>
    <table><tr><th>Combo</th><th>Sound</th><th>Example</th></tr>
      <tr><td class="jp">ファ</td><td>fa</td><td>ファン (fan)</td></tr>
      <tr><td class="jp">ティ</td><td>ti</td><td>パーティー (party)</td></tr>
      <tr><td class="jp">ディ</td><td>di</td><td>ディズニー (Disney)</td></tr>
      <tr><td class="jp">ウィ</td><td>wi</td><td>ウィキ (wiki)</td></tr>
      <tr><td class="jp">ヴァ</td><td>va</td><td>ヴァイオリン (violin)</td></tr></table>`}
];
