import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const facts = JSON.parse(read('../submission/facts.json'));
const numbersFile = new URL('./NUMBERS.md', import.meta.url);
const rows = [];
const digits = /[0-9０-９]/u;
// Comma grouping, decimal places, and the sign must all match the source.
const numeral = /[−-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/g;
const units = /^(?:人|年(?:度)?|歳(?:未満)?|課題|テーマ|題|地域|通り|系列|件|ファイル|道具|文字|px|%)?$/u;
const sources = new Map();
for (const [index, line] of read('./SOURCES.md').split(/\r?\n/).entries()) {
  const entry = /^- <a id="([a-z0-9-]+)"><\/a> \*\*([^*]+)\*\*.+\]\(https:\/\/[^)]+\)$/.exec(line);
  if (!entry) continue;
  const [, id, value] = entry;
  assert.ok(!sources.has(id), `SOURCES.md の数値参照 ${id} が重複しています`);
  sources.set(id, { value, line: index + 1 });
}

function add(where, ref, display) {
  if (ref.startsWith('source:')) {
    const id = ref.slice('source:'.length);
    const source = sources.get(id);
    assert.ok(source, `${where} に存在しない出典 ${id}`);
    assert.ok(digits.test(source.value), `${where} に数以外の出典 ${id} があります`);
    assert.equal(display, source.value, `${where} の SOURCES.md#${id}`);
    rows.push([where, display, `SOURCES.md ${source.line}行`, source.value, `SOURCES.md#${id}`]);
    return;
  }
  const [, apiFile, path, mode, capture] =
    /^(?:api:(challenges\.json|(?:observations|results)\/Q[1-6]\.json):)?([\w*]+(?:\.[\w*]+)*)(?:@(key|major|length))?(?:#(\d+))?$/.exec(ref) ?? [];
  assert.ok(path, `${where} に無効な参照 ${ref}`);
  assert.ok(!['major', 'length'].includes(mode) || capture === undefined, `${where} に無効な参照 ${ref}`);
  const apiLink = apiFile && `../site/api/v1/${apiFile}`;
  const data = apiLink ? JSON.parse(read(apiLink)) : facts;
  const keys = path.split('.');
  const property = (node, key) => {
    assert.ok(node !== null && typeof node === 'object' && Object.hasOwn(node, key),
      `${where} に存在しない参照 ${ref}`);
    return node[key];
  };
  const lengthOf = item => {
    assert.ok(typeof item === 'string' || Array.isArray(item), `${ref} は文字列または配列を指定してください`);
    return [...item].length;
  };
  const wildcard = keys.indexOf('*');
  let value;
  if (wildcard === -1) {
    value = keys.reduce(property, data);
  } else {
    assert.equal(mode, 'length', `${ref} は共通の長さを照合する場合にのみ * を使えます`);
    const entries = keys.slice(0, wildcard).reduce(property, data);
    assert.ok(Array.isArray(entries) && entries.length > 0, `${ref} は空でない配列を指定してください`);
    const lengths = entries.map(entry => lengthOf(keys.slice(wildcard + 1).reduce(property, entry)));
    assert.ok(lengths.every(length => length === lengths[0]), `${ref} の長さが揃っていません`);
    value = lengths[0];
  }
  const source = mode === 'key' ? keys.at(-1) : mode === 'length' && wildcard === -1 ? lengthOf(value) : value;
  assert.ok(typeof source === 'string' || typeof source === 'number', `${ref} は単独の値を指定してください`);
  let expected = String(source);
  if (mode === 'major') {
    expected = /^(?:[A-Za-z]+ )?(\d+)(?:\.\d+)+$/.exec(expected)?.[1];
  } else if (capture !== undefined) {
    expected = expected.match(numeral)?.[Number(capture)];
  }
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
  const modeLabel = { key: ' （欄名）', major: ' （メジャー版）', length: ' （長さ）' };
  const label = path + (modeLabel[mode] ?? '');
  rows.push([where, display, apiFile ? `site/api/v1/${apiFile} → ${label}` : label,
    String(mode === 'length' ? source : value), apiLink]);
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
  const content = html.replace(/<span data-page-ref="([\w-]+)">([^<]*)<\/span>/g, (_, id, display) => {
    const target = slides.findIndex(([section]) => section.startsWith(`<section class="slide" id="${id}"`));
    assert.ok(target !== -1, `${where} に存在しない頁への参照 ${id}`);
    assert.equal(display, `${target + 1}頁`, `${where} の頁参照 ${id}`);
    return '';
  });
  const rest = content.replace(/<([a-z][\w-]*)\b[^>]*\bdata-fact="([^"]+)"[^>]*>([^<]*)<\/\1>|<img\b[^>]*>/g,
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
  assert.ok(!/\bdata-(?:fact|image-fact|page-ref)/.test(rest), `${where} に未処理の照合指定があります`);
  assert.ok(!digits.test(rest.replace(/<[^>]*>/g, '')),
    `${where} に未照合の数があります`);
}
assert.ok(!digits.test(outsideSlides.replace(/<[^>]*>/g, '')), '頁の外に未照合の数があります');

const form = read('./FORM_FIELDS.md');
const formChars = {};
for (const [, name, body, declared, annotations] of form.matchAll(
  /^## (.+)\r?\n\r?\n(.+)\r?\n\r?\n空白込みの字数 (\d+)字\r?\n\r?\n<!-- facts: (.+) -->$/gm,
)) {
  assert.ok(!Object.hasOwn(formChars, name), `${name} が重複しています`);
  const length = [...body].length;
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
const table = '\n\n| 頁・欄 | 資料での書き方 | 照合先 | 照合先の値 |\n' +
  '| --- | --- | --- | --- |\n' +
  rows.map(([where, display, reference, value, link]) => {
    const code = text => '`' + escapeCell(text) + '`';
    const citation = link ? `[${reference}](${link})` : code(reference);
    return `| ${code(where)} | ${code(display)} | ${citation} | ${code(value)} |`;
  }).join('\n') +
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
