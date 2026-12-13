import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { compareValues, observe } from '../packages/stat-core/src/index.ts';
import * as engine from '../site/assets/engine.js';
import { chartOptions } from '../site/assets/chart.js';

const readText = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const read = path => JSON.parse(readText(path));
const snapshot = read('data/processed/lesson.json');
const manifest = read('data/manifests/source-manifest.json');
const ids = Object.keys(engine.questions);
const path = 'site/api/v1';

it('ブラウザの入口は共通エンジンと同一バイトの加工データを読む', () => {
  expect(readText('site/assets/app.js')).toMatch(/import .* from '\.\/engine\.js'/);
  expect(readText('site/assets/app.js')).toContain("fetch(new URL('./lesson.json', import.meta.url))");
  expect(readText('site/assets/lesson.json')).toBe(readText('data/processed/lesson.json'));
  expect(read('site/assets/lesson.json').data_version).toEqual(snapshot.data_version);
});

it.each(ids)('%s: 画面の全条件とAPIのJSONは芯の計算結果と完全一致', id => {
  const dataset = snapshot.datasets[engine.questions[id].kind];
  const ui = engine.variants(snapshot, id);
  const api = read(`${path}/results/${id}.json`);
  expect(api.variants).toEqual(ui);
  for (const run of ui) {
    expect(run.result).toEqual(compareValues(dataset, run.conditions.query));
    expect(run.evidence_ids.length).toBeGreaterThan(0);
  }
});

it.each(ids)('%s: APIの観測値と分母は元CSVの行にたどれる', id => {
  const response = read(`${path}/observations/${id}.json`);
  expect(response).toEqual(engine.getObservations(snapshot, id));
  const sources = new Map(response.observations.map(o => [o.evidence_id, o]));
  for (const o of sources.values()) {
    const { area_code, item_code, year, kind, source_row } = o.evidence;
    expect(source_row).toBeGreaterThan(0);
    expect(o.evidence_id).toBe(engine.evidenceId(o.evidence));
    expect(o).toMatchObject(observe(snapshot.datasets[kind], area_code, item_code, year));
  }
  for (const use of response.uses) {
    expect(use.values.every(({ numerator, denominator }) =>
      sources.has(numerator) && (denominator === null || sources.has(denominator)))).toBe(true);
  }
});

it('配布個数と台本の出力メタデータは一致し、原本の取得記録が版と一致する', () => {
  const expected = { A: [1741, 128, 125, 1744], B: [564, 112, 109, 566] };
  expect(Object.keys(snapshot.datasets)).toEqual(Object.keys(expected));
  for (const [kind, metrics] of Object.entries(snapshot.metrics)) {
    const version = snapshot.data_version.find(v => v.kind === kind);
    const source = manifest.files.find(f => f.url === version.url);
    const dataset = snapshot.datasets[kind];
    expect(version.sha256_prefix).toBe(source.sha256.slice(0, 12));
    expect(version.retrieved_at).toBe(source.retrieved_at);
    expect(source.bytes).toBeGreaterThan(0);
    expect([metrics.source_data_rows, metrics.source_columns, metrics.source_statistical_items,
      metrics.source_rows_including_headers]).toEqual(expected[kind]);
    expect(metrics.distributed_rows).toBe(dataset.rows.length);
    expect(metrics.distributed_observations).toBe(dataset.rows.flatMap(r => Object.keys(r.values)).length);
    expect(metrics.used_series).toEqual(Object.keys(dataset.items));
  }
});

it('課題の一覧と現物とOpenAPI GETが同じ14ファイルを指す', () => {
  const index = read(`${path}/index.json`);
  const catalog = read(`${path}/challenges.json`);
  const openapi = read('site/openapi.json');
  expect(index).toEqual(engine.apiIndex(snapshot));
  expect(catalog).toEqual(engine.listChallenges(snapshot));
  expect(catalog.topics).toHaveLength(3);
  expect(catalog.topics.flatMap(topic => topic.questions.map(q => q.id))).toEqual(ids);
  const paths = readdirSync(new URL('../site/api/v1/', import.meta.url), { recursive: true })
    .filter(path => path.endsWith('.json')).sort();
  expect(paths).toHaveLength(14);
  expect(Object.keys(openapi.paths).sort()).toEqual(paths.map(path => '/api/v1/' + path));
  expect(openapi.servers[0].url + '/api/v1/index.json').toBe(
    'https://driedsandwich.github.io/local-data-detective/api/v1/index.json',
  );
  expect(openapi.openapi).toMatch(/^3\.1\./);
  for (const operations of Object.values(openapi.paths)) expect(Object.keys(operations)).toEqual(['get']);
  for (const relativePath of paths) {
    const document = read(`${path}/${relativePath}`);
    expect(document).toEqual(expect.objectContaining({
      data_version: expect.any(Array), sources: expect.any(Object), conditions: expect.any(Object), evidence_ids: expect.any(Array),
    }));
  }
});

it('目盛りを変えても実数と上限は同じで、棒の見える長さが変わる', () => {
  for (const id of ['Q3', 'Q4']) {
    const plots = engine.variants(snapshot, id).map(run => chartOptions(id, run, engine.questions[id]));
    expect(plots[0].bars.map(b => b.value)).toEqual(plots[1].bars.map(b => b.value));
    expect(plots[0].upper).toBe(plots[1].upper);
    expect(plots[0].bars.map(b => b.length)).not.toEqual(plots[1].bars.map(b => b.length));
  }
});

it('Q5の元の条件は年と集団が違い、同年の住民の項目に替えると比較できる', () => {
  const [before, after] = engine.variants(snapshot, 'Q5');
  expect(before.result.comparable).toBe(false);
  expect(before.result.reasons.map(r => r.code)).toEqual(expect.arrayContaining(['year_mismatch', 'population_mismatch']));
  expect(before.result.reasons.find(r => r.code === 'year_mismatch').message).toMatch(/2024年度.*2020年/);
  expect(before.result.values[0].numerator.evidence.item_code).toBe('E2501');
  expect(after.result).toMatchObject({ comparable: true, values: [{ numerator: { evidence: { year: 2020, item_code: 'A1301' } } }] });
});

it('Q6は1年間にそろえると、実際に異なる2期間を比較する', () => {
  const [before, after] = engine.variants(snapshot, 'Q6');
  expect(before.result.comparable).toBe(false);
  expect(after.result.comparable).toBe(true);
  expect(after.result.periods.map(p => p.duration_years)).toEqual([1, 1]);
  expect(after.result.periods.map(p => p.query.left.year)).toEqual([2012, 2022]);
});

it('カードは実際に試した条件と自由記述を保持し、未選択や空白の結論を拒む', () => {
  const chosen = { view: 'share' };
  const checked = [{ view: 'count' }, { view: 'share' }];
  const payload = engine.makeCard(snapshot, 'Q1', 'revise', '多いまちと割合が高いまちは違う。', chosen, checked);
  expect(payload.card.choices.answer).toBe('revise');
  expect(payload.card.results).toEqual([
    engine.compare(snapshot, 'Q1', chosen).result, engine.compare(snapshot, 'Q1', checked[0]).result,
  ]);
  expect(payload.conditions.checked).toHaveLength(2);
  expect(payload.card.years).toEqual([2020]);
  expect(() => engine.makeCard(snapshot, 'Q1', 'revise', '　')).toThrow();
  expect(() => engine.makeCard(snapshot, 'Q1', 'other', '結論')).toThrow();
  expect(() => engine.compare(snapshot, 'Q1', { axis: 'zero' })).toThrow();
});
