// js/emoji-table.js を作り直すスクリプト（通常は実行不要）。
//   使い方: 作業用フォルダーで `npm i emojibase-data` したあと
//           node scripts/generate_emoji_table.js <emojibase-data の場所> > js/emoji-table.js
//   元データ: emojibase-data（MIT。日本語名は Unicode CLDR 由来）。英語名は Slack と同じ iamcal の名前。
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || 'node_modules/emojibase-data');
const data = require(path.join(dir, 'ja/data.json'));
const iamcal = require(path.join(dir, 'en/shortcodes/iamcal.json'));
// Slack のスマホ版などで、CLDR の名前と違う日本語名が出るもの（見つけたら足す）
const EXTRA = require('./emoji_aliases.json');

const table = {};
const norm = (s) => String(s).toLowerCase().replace(/[\s　]/g, '');
function put(name, emoji) { const k = norm(name); if (k && !/^skin-tone/.test(k) && !(k in table)) { table[k] = emoji; } }

data.forEach((e) => {
  if (!e.emoji || e.type === 1 && e.hexcode.length === 5 && /^1F1E/.test(e.hexcode)) { return; }
  const sc = iamcal[e.hexcode];
  (Array.isArray(sc) ? sc : sc ? [sc] : []).forEach((n) => put(n, e.emoji));
  put(e.label, e.emoji);
});
Object.keys(EXTRA).forEach((n) => put(n, EXTRA[n]));

const lines = Object.keys(table).sort().map((k) => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(table[k]));
process.stdout.write(
  '// ============================================================\n' +
  '// Slack の絵文字の名前 → 絵文字 の対照表（scripts/generate_emoji_table.js で作成。手で直さない）\n' +
  '//   名前は小文字・空白なし。英語名は Slack と同じ名前、日本語名は Unicode CLDR の名前＋ emoji_aliases.json\n' +
  '// ============================================================\n' +
  '(function (root, factory) {\n  \'use strict\';\n  var api = factory();\n' +
  '  if (typeof module === \'object\' && module.exports) { module.exports = api; } else { root.EmojiTable = api; }\n' +
  '})(typeof self !== \'undefined\' ? self : this, function () {\n  \'use strict\';\n  return {\n' +
  lines.join(',\n') + '\n  };\n});\n');
