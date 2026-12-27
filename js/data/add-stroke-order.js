/*
 * Adds stroke order to every kanji in js/data/nz-kanji-n5.js ... nz-kanji-n1.js.
 *
 * Data source: KanjiVG (https://github.com/KanjiVG/kanjivg), free, licence CC BY-SA 3.0.
 * Clone or download the repo, then point this script at its `kanji/` folder.
 *
 * Usage (from the project root, Node 18+):
 *   node tools/add-stroke-order.js path/to/kanjivg/kanji
 *
 * For each kanji it reads <codepoint as 5 hex digits>.svg (慣 -> 06163.svg), takes the
 * stroke paths (id ends in -s1, -s2, ...) in order, and writes them to `strokes`.
 * Kanji with no file keep no `strokes`; the app then shows "Stroke order not added yet".
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const kvgDir = process.argv[2];
if (!kvgDir || !fs.existsSync(kvgDir)) {
  console.error('Give the KanjiVG kanji folder, e.g.  node tools/add-stroke-order.js ../kanjivg/kanji');
  process.exit(1);
}
const dataDir = path.join(__dirname, '..', 'js', 'data');
const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];

function strokesFromSvg(svg) {
  const found = [];
  const tags = svg.match(/<path\b[^>]*>/g) || [];
  for (const tag of tags) {
    const id = (tag.match(/\bid="([^"]*)"/) || [])[1] || '';
    const d = (tag.match(/\bd="([^"]+)"/) || [])[1];
    const m = id.match(/-s(\d+)$/);
    if (m && d) found.push({ n: Number(m[1]), d });
  }
  return found.sort((a, b) => a.n - b.n).map(x => x.d);
}

let total = 0, withStrokes = 0;
const missing = [];
for (const lv of LEVELS) {
  const file = path.join(dataDir, 'nz-kanji-' + lv.toLowerCase() + '.js');
  const src = fs.readFileSync(file, 'utf8');
  const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const d = ctx.NZ_KANJI[lv];
  const kanji = d.kanji.map(item => {
    total++;
    const o = Object.assign({}, item);
    const hex = item.k.codePointAt(0).toString(16).padStart(5, '0');
    const svgFile = path.join(kvgDir, hex + '.svg');
    const strokes = fs.existsSync(svgFile) ? strokesFromSvg(fs.readFileSync(svgFile, 'utf8')) : [];
    if (strokes.length) { o.strokes = strokes; withStrokes++; }
    else { delete o.strokes; missing.push(lv + ' ' + item.k); }
    return o;
  });
  const head = src.split('\n').slice(0, 2).join('\n');
  const out = head + '\nwindow.NZ_KANJI = window.NZ_KANJI || {};\nwindow.NZ_KANJI.' + lv + ' = ' +
    JSON.stringify(Object.assign({}, d, { kanji })) + ';\n' +
    'if (typeof nzKanjiRegister === "function") nzKanjiRegister("' + lv + '", window.NZ_KANJI.' + lv + '.kanji);\n';
  fs.writeFileSync(file, out, 'utf8');
  console.log(lv + ': written');
}
console.log('Kanji total:', total, '| with stroke order:', withStrokes, '| without:', missing.length);
if (missing.length) console.log('No stroke file for (first 20):', missing.slice(0, 20).join(', '));
