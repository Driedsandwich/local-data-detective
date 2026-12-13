import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const facts = JSON.parse(read('../submission/facts.json'));
const numbersFile = new URL('./NUMBERS.md', import.meta.url);
const rows = [];
const digits = /[0-9０-９]/u;
// Comma grouping, decimal places, and the sign must all match the source.
const numeral = /[−-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/g;
const units = /^(?:人|年|歳(?:未満)?|課題|題|地域|通り|系列|件|ファイル|道具|px|%)?$/u;

function add(where, ref, display) {
  const [, path, asKey, capture] = /^([\w.]+)(@key)?(?:#(\d+))?$/.exec(ref) ?? [];
  assert.ok(path, `${where} に無効な参照 ${ref}`);
  const keys = path.split('.');
  const value = keys.reduce((node, key) => {
    assert.ok(node !== null && typeof node === 'object' && Object.hasOwn(node, key),
      `${where} に存在しない参照 ${path}`);
    return node[key];
  }, facts);
  const source = asKey ? keys.at(-1) : value;
  assert.ok(typeof source === 'string' || typeof source === 'number', `${ref} は単独の値を指定してください`);
  const expected = capture === undefined ? String(source) : String(source).match(numeral)?.[Number(capture)];
  assert.ok(expected, `${where} の参照から数を取り出せません ${ref}`);

  if (typeof source === 'number' || capture !== undefined) {
    const actual = display.match(numeral);
    const suffix = actual?.length === 1 && display.startsWith(actual[0]) ? display.slice(actual[0].length) : null;
    const normalize = text => text.replaceAll(',', '').replaceAll('−', '-');
    assert.ok(suffix !== null && units.test(suffix) && normalize(actual[0]) === normalize(expected),
      `${where} 「${display}」は ${ref} の「${expected}」と一致しません`);
  } else {
    assert.equal(display, expected, `${where} の ${ref}`);
  }
  assert.ok(digits.test(display), `${where} に数以外の照合行があります`);
  rows.push([where, display, path + (asKey ? ' （欄名）' : ''), String(value)]);
}

function readPairs(text) {
  return text.split('|').map(pair => {
    const [ref, display, ...rest] = pair.split('=');
    assert.ok(ref && display && !rest.length, `無効な照合指定 ${pair}`);
    return [ref, display];
  });
}

const slideHtml = read('./index.html').split('<body>')[1]
  .replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
const slides = [...slideHtml.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/g)];
assert.ok(slides.length, '資料に頁がありません');
let outsideSlides = slideHtml;
for (const [index, [section, html]] of slides.entries()) {
  const where = String(index + 1) + '頁';
  outsideSlides = outsideSlides.replace(section, '');
  const rest = html.replace(/<([a-z][\w-]*)\b[^>]*\bdata-fact="([^"]+)"[^>]*>([^<]*)<\/\1>|<img\b[^>]*>/g,
    (element, tag, ref, display) => {
      if (tag) {
        add(where, ref, display.trim());
      } else {
        const src = element.match(/\bsrc="([^"]+)"/)?.[1];
        const alt = element.match(/\balt="([^"]*)"/)?.[1];
        assert.ok(src?.startsWith('../submission/screens/') && alt, `${where} に無効な画面の写しがあります`);
        assert.ok(!digits.test(alt), `${where} の画像代替文に未照合の数があります`);
        const annotations = element.match(/\bdata-image-facts="([^"]+)"/)?.[1];
        if (annotations) {
          for (const [path, value] of readPairs(annotations)) add(where + '（画面内）', path, value);
        }
      }
      return '';
    });
  assert.ok(!/\bdata-(?:image-)?fact/.test(rest), `${where} に未処理の照合指定があります`);
  assert.ok(!digits.test(rest.replace(/<[^>]*>/g, '')),
    `${where} に未照合の数があります`);
}
assert.ok(!digits.test(outsideSlides.replace(/<[^>]*>/g, '')), '頁の外に未照合の数があります');

const form = read('./FORM_FIELDS.md');
const formChars = {};
for (const [, name, body, declared, annotations] of form.matchAll(
  /^## (.+)\r?\n\r?\n(.+)\r?\n\r?\n空白を除いた字数 (\d+)字\r?\n\r?\n<!-- facts: (.+) -->$/gm,
)) {
  assert.ok(!Object.hasOwn(formChars, name), `${name} が重複しています`);
  const length = [...body.replace(/\s/gu, '')].length;
  assert.equal(length, Number(declared), `${name} の字数表示`);
  assert.ok(length <= 200, `${name} は200字以内にしてください`);
  formChars[name] = length;

  let remainder = body;
  for (const [ref, display] of readPairs(annotations)) {
    const position = remainder.indexOf(display);
    assert.notEqual(position, -1, `${name} の本文に「${display}」がないか、記載順と一致しません`);
    assert.ok(!digits.test(remainder.slice(0, position)), `${name} に未照合の数があります`);
    add('応募・' + name, ref, display);
    remainder = remainder.slice(position + display.length);
  }
  assert.ok(!digits.test(remainder), `${name} に未照合の数があります`);
}
assert.deepEqual(Object.keys(formChars), ['作品概要', '実用度', '完成度', '挑戦度']);
assert.equal([...form.matchAll(/^## /gm)].length, Object.keys(formChars).length);

const start = '<!-- 照合表ここから -->';
const end = '<!-- 照合表ここまで -->';
const numbers = read('./NUMBERS.md');
const [before, rest] = numbers.split(start);
const [previousTable, after] = rest.split(end);
assert.ok(after !== undefined, 'NUMBERS.md の照合表の目印を確認してください');
const escapeCell = value => value.replaceAll('|', '\\|');
const table = '\n\n| 頁・欄 | 資料での書き方 | facts.json の欄の道 | 欄の値 |\n' +
  '| --- | --- | --- | --- |\n' +
  rows.map(row => '| ' + row.map(value => '`' + escapeCell(value) + '`').join(' | ') + ' |').join('\n') +
  '\n\n';
if (process.argv.includes('--write')) {
  writeFileSync(numbersFile, before + start + table + end + after);
} else {
  assert.equal(previousTable, table, '照合表が古くなっています。node deck/check-numbers.mjs --write で更新できます。');
}

const corrections = after.split('## 原稿からの訂正')[1];
assert.ok(corrections, '原稿からの訂正がありません');
const fixedFromDraft = [...corrections.matchAll(/^\| (?!変更前 |---)[^\n]+\|$/gm)].length;
console.log(JSON.stringify({
  pages: slides.length,
  numbers: { total: rows.length, matched: rows.length, fixed_from_draft: fixedFromDraft },
  form_chars: formChars,
}));
