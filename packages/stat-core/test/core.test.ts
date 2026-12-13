import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadSSDSE, observe, compareValues, getChallenge, makeEvidenceCard } from '../src/index.js';
import type { MeasureRef } from '../src/index.js';
const aText = readFileSync(new URL('./fixtures/A.csv', import.meta.url), 'utf8');
const bText = readFileSync(new URL('./fixtures/B.csv', import.meta.url), 'utf8');
const A = loadSSDSE(aText, 'A');
const B = loadSSDSE(bText, 'B');
const ref = (area_code: string, item_code = 'A1301', year?: number, share = false): MeasureRef => ({
  area_code, item_code, ...(year === undefined ? {} : { year }), ...(share ? { denominator: { item_code: 'A1101' } } : {}),
});
const count = () => compareValues(A, { type: 'count', left: ref('R01100'), right: ref('R01224') });
const share = () => compareValues(A, { type: 'share', left: ref('R01100', 'A1301', 2020, true), right: ref('R01224', 'A1301', 2020, true) });

describe('手作りCSVの読込と根拠', () => {
  it('Aの3行見出しを除外し5地域を読む', () => { expect(A.rows).toHaveLength(5); expect(A.rows[0]?.area_code).toBe('R01100'); });
  it('Bの2行見出しを除外し5地域13行を読む', () => { expect(B.rows).toHaveLength(13); expect(new Set(B.rows.map(r => r.area_code)).size).toBe(5); });
  it('版名2026を観測年にしない', () => { expect(A.dataset_version).toBe('SSDSE-A-2026'); expect(A.items.A1101?.year).toBe(2020); expect(A.items.E2501?.year).toBe(2024); expect(B.items.A1101?.year).toBe('row'); });
  it('地域コードを文字列として保持する', () => { expect(B.rows[0]?.area_code).toBe('R01000'); expect(B.rows[0]?.year).toBe(2012); });
  it('Aの元CSV行は4行目', () => { expect(observe(A, 'R01100', 'A1301').evidence.source_row).toBe(4); });
  it('Bの元CSV行は3行目、年は2012', () => { expect(observe(B, 'R01000', 'A1101', 2012).evidence).toMatchObject({ source_row: 3, year: 2012, unit: '人' }); });
  it('数でない***を0にせずrawも保存する', () => { expect(observe(A, 'R01204', 'A1301')).toMatchObject({ value: null, raw: '***', status: 'missing' }); });
  it('空セルを0にしない', () => { expect(observe(B, 'R03000', 'A1301', 2023).value).toBeNull(); });
  it('数値0は欠けではない', () => { expect(observe(A, 'R01203', 'A1101')).toMatchObject({ value: 0, status: 'ok' }); });
  it('Bの年省略を勝手に最新年にしない', () => { expect(observe(B, 'R01000', 'A1101')).toMatchObject({ value: null, status: 'ambiguous' }); });
  it('存在しない地域も根拠の識別子を返す', () => { expect(observe(A, 'R99999', 'A1301')).toMatchObject({ status: 'not_found', evidence: { area_code: 'R99999', item_code: 'A1301', year: 2020, source_row: null } }); });
  it('Aの別年指定では別の年の値を返さない', () => { expect(observe(A, 'R01100', 'A1101', 2026).value).toBeNull(); });
  it('BOM・CRLF・引用付きカンマに対応する', () => { const d = loadSSDSE('\uFEFF' + aText.replace('1000,100', '"1,000",100').replaceAll('\n', '\r\n'), 'A'); expect(observe(d, 'R01100', 'A1101').value).toBe(1000); });
  it('引用内改行があっても物理行番号を保持する', () => { const d = loadSSDSE(aText.replace('大きい市', '"大きい\n市"'), 'A'); expect(observe(d, 'R01224', 'A1101').evidence.source_row).toBe(6); });
  it('重複地域行はエラー', () => { expect(() => loadSSDSE(aText + aText.split('\n')[3] + '\n', 'A')).toThrow('重複'); });
  it('列数違いはエラー', () => { expect(() => loadSSDSE(aText.replace('1000,100,600', '1000,100'), 'A')).toThrow('列数'); });
  it('種類を誤指定するとエラー', () => { expect(() => loadSSDSE(aText, 'B')).toThrow(); });
  it('6項目外の単位を推測しない', () => { const d = loadSSDSE(aText.replaceAll('E2101', 'Z9999'), 'A'); expect(d.items.Z9999?.unit).toBeNull(); expect(compareValues(d, { type: 'count', left: ref('R01100', 'Z9999'), right: ref('R01224', 'Z9999') }).comparable).toBe(false); });
});

describe('手計算定数との一致', () => {
  it('100人→40人は差−60人、−60%', () => { expect(count()).toMatchObject({ comparable: true, difference: -60, percent_change: -60, point_difference: null, difference_unit: '人' }); });
  it('10%→20%は+10ポイント、人数の増減率はnull', () => { const r = share(); expect(r.values.map(v => v.value)).toEqual([10, 20]); expect(r).toMatchObject({ difference: 10, point_difference: 10, percent_change: null, difference_unit: 'ポイント' }); });
  it('分母0は比べられずNaNやInfinityもない', () => { const r = compareValues(A, { type: 'share', left: ref('R01203', 'A1301', 2020, true) }); expect(r.comparable).toBe(false); expect(r.reasons.map(x => x.code)).toContain('zero_denominator'); expect(r.values[0]?.value).toBeNull(); expect(JSON.parse(JSON.stringify(r))).toEqual(r); });
  it('欠けを含む比較は差を出さない', () => { const r = compareValues(A, { type: 'count', left: ref('R01100'), right: ref('R01204') }); expect(r).toMatchObject({ comparable: false, difference: null, percent_change: null }); });
  it('異年の同時点比較は不可', () => { const r = compareValues(B, { type: 'count', left: ref('R13000', 'A1301', 2012), right: ref('R13000', 'A1301', 2023) }); expect(r.reasons.map(x => x.code)).toContain('year_mismatch'); expect(r.difference).toBeNull(); });
  it('同項目の年次変化なら異年を許可、20→25は+25%', () => { const r = compareValues(B, { type: 'time', left: ref('R13000', 'A1301', 2012), right: ref('R13000', 'A1301', 2023) }); expect(r).toMatchObject({ comparable: true, difference: 5, percent_change: 25, duration_years: 11 }); });
  it('10%→8.333…%は−1.666…ポイント', () => { const r = compareValues(B, { type: 'time', left: ref('R13000', 'A1301', 2012, true), right: ref('R13000', 'A1301', 2023, true) }); expect(r.point_difference).toBeCloseTo(-1.6666666667, 8); expect(r.percent_change).toBeNull(); });
  it('異年・異集団の50÷1000=5%は算術値に限定', () => { const r = compareValues(A, { type: 'share', left: { ...ref('R01100', 'E2501'), denominator: { item_code: 'A1101' } } }); expect(r.values[0]?.value).toBe(5); expect(r.comparable).toBe(false); expect(r.reasons.map(x => x.code)).toEqual(expect.arrayContaining(['year_mismatch', 'population_mismatch'])); expect(r.formulas[0]).toContain('解釈不可'); });
  it('同年でも学校児童と住民人口の割合は不可', () => { const r = compareValues(B, { type: 'share', left: { ...ref('R13000', 'E2501', 2023), denominator: { item_code: 'A1101' } } }); expect(r.reasons.map(x => x.code)).toContain('population_mismatch'); expect(r.reasons.map(x => x.code)).not.toContain('year_mismatch'); });
  it('異地域の分母は不可', () => { const r = compareValues(A, { type: 'share', left: { ...ref('R01100'), denominator: { area_code: 'R01224', item_code: 'A1101' } } }); expect(r.reasons.map(x => x.code)).toContain('area_mismatch'); });
  it('人数と学校数を同じ単位として比較しない', () => { const r = compareValues(A, { type: 'count', left: ref('R01100', 'E2101'), right: ref('R01224', 'E2501') }); expect(r.reasons.map(x => x.code)).toContain('unit_mismatch'); });
  it('学校数5→2は−3校', () => { expect(compareValues(A, { type: 'count', left: ref('R01100', 'E2101'), right: ref('R01224', 'E2101') })).toMatchObject({ difference: -3, difference_unit: '校', percent_change: -60 }); });
  it('開始値0なら差は出すが率はnull', () => { const r = compareValues(B, { type: 'time', left: ref('R02000', 'A1301', 2012), right: ref('R02000', 'A1301', 2023) }); expect(r).toMatchObject({ comparable: true, difference: 10, percent_change: null }); expect(r.warnings[0]?.code).toBe('zero_baseline'); });
  it('軸500万で長さ100万→50万、−50%', () => { const r = getChallenge('Q3', B).results[0]!; expect(r.axis).toMatchObject({ origin: 'teaching_design', lower: 5000000, lengths: [1000000, 500000], percent_change: -50 }); expect(r.percent_change).toBeCloseTo(-8.3333333333, 8); expect(r.axis?.note).toContain('観測値ではありません'); });
  it('軸20万で長さ10万→5万、−50%', () => { const r = getChallenge('Q4', B).results[0]!; expect(r.axis?.lengths).toEqual([100000, 50000]); expect(r.axis?.percent_change).toBe(-50); expect(r.percent_change).toBeCloseTo(-16.6666666667, 8); });
  it('軸0なら人数と見える長さの率が一致', () => { const r = compareValues(A, { ...count().query, type: 'count', left: ref('R01100'), right: ref('R01224'), axis_lower: 0 }); expect(r.axis?.percent_change).toBe(-60); });
  it('値より高い軸を負の長さにしない', () => { const r = compareValues(A, { type: 'count', left: ref('R01100'), right: ref('R01224'), axis_lower: 50 }); expect(r.axis).toMatchObject({ valid: false, lengths: [50, null], percent_change: null }); expect(r.comparable).toBe(true); });
  it('長さ0の増減率はnull', () => { const r = compareValues(A, { type: 'count', left: ref('R01100'), right: ref('R01100'), axis_lower: 100 }); expect(r.axis?.percent_change).toBeNull(); expect(r.axis?.reasons[0]?.code).toBe('zero_visible_baseline'); });
  it('非有限軸もJSONに出せる', () => { const r = compareValues(A, { type: 'count', left: ref('R01100'), right: ref('R01224'), axis_lower: Infinity }); expect(r.axis?.lower).toBeNull(); expect(JSON.parse(JSON.stringify(r))).toEqual(r); });
  it('期間は両端の差11年と1年、同じ期間扱いは不可', () => { const r = getChallenge('Q6', B).results[0]!; expect(r.periods.map(p => p.duration_years)).toEqual([11, 1]); expect(r.periods.map(p => p.difference)).toEqual([-150000, -50000]); expect(r.periods[0]?.percent_change).toBe(-37.5); expect(r.reasons.map(x => x.code)).toContain('duration_mismatch'); });
  it('逆順の期間は不可', () => { const r = compareValues(B, { type: 'time', left: ref('R13000', 'A1301', 2023), right: ref('R13000', 'A1301', 2012) }); expect(r.reasons.map(x => x.code)).toContain('invalid_period'); });
  it('期間比較の同長期間なら変化の差も計算する', () => { const r = compareValues(B, { type: 'period', left: { start: ref('R13000', 'A1301', 2022), end: ref('R13000', 'A1301', 2023) }, right: { start: ref('R13000', 'A1301', 2022), end: ref('R13000', 'A1301', 2023) } }); expect(r).toMatchObject({ comparable: true, difference: 0 }); });
});

describe('出題条件とカード', () => {
  it('Q1は人数と割合の逆転時のみ出題', () => { expect(getChallenge('Q1', A).available).toBe(true); const r = getChallenge('Q1', A, ['R01100', 'R01202']); expect(r.available).toBe(false); expect(r.reasons[0]?.message).toContain('逆転'); });
  it('同一地域はQ1にしない', () => { expect(getChallenge('Q1', A, ['R01100', 'R01100']).available).toBe(false); });
  it('Q2は人数増・割合減がなければ理由を返す', () => { expect(getChallenge('Q2', B).available).toBe(true); expect(getChallenge('Q2', B, 'R04000')).toMatchObject({ available: false, expected_conclusion: null }); });
  it('Q3は軸条件に満たない地域を出題しない', () => { const r = getChallenge('Q3', B, 'R13000'); expect(r.available).toBe(false); expect(r.reasons[0]?.message).toContain('下限'); });
  it('Q4は増加地域を出題しない', () => { expect(getChallenge('Q4', B, 'R04000').available).toBe(false); });
  it('Q5は比較不可が正解でも課題を出せる', () => { expect(getChallenge('Q5', A)).toMatchObject({ available: true }); expect(getChallenge('Q5', A).expected_conclusion).toContain('4年'); });
  it('Q5は分母0地域を出題しない', () => { expect(getChallenge('Q5', A, 'R01203').available).toBe(false); });
  it('Q6は増加地域を出題しない', () => { expect(getChallenge('Q6', B, 'R04000').available).toBe(false); });
  it('必要年がない地域は出題しない', () => { expect(getChallenge('Q6', B, 'R03000').available).toBe(false); });
  it('データ種類が違う場合の理由', () => { expect(getChallenge('Q1', B).reasons[0]?.code).toBe('dataset_kind'); });
  it('カードに子どもの結論・値・式・年・出典・加工表示', () => { const c = getChallenge('Q1', A); const card = makeEvidenceCard(c, { conclusion: '人数と割合で順位が違う' }, c.results); expect(card.json.choices.conclusion).toBe('人数と割合で順位が違う'); expect(card.json.years).toEqual([2020]); expect(card.json.formulas).toContain('100 ÷ 1000 × 100 = 10 %'); expect(card.markdown).toContain('独立行政法人統計センター'); expect(card.markdown).toContain('公式教材ではありません'); expect(card.json.evidence[0]).toMatchObject({ dataset_version: 'SSDSE-A-2026', area_code: 'R01100', item_code: 'A1301', year: 2020 }); expect(JSON.parse(JSON.stringify(card))).toEqual(card); });
  it('不成立課題のカードを拒否', () => { const c = getChallenge('Q1', A, ['R01100', 'R01202']); expect(() => makeEvidenceCard(c, { conclusion: '適当' }, c.results)).toThrow(); });
  it('別データ版の結果を混ぜたカードを拒否', () => { const c = getChallenge('Q1', A); expect(() => makeEvidenceCard(c, { conclusion: '適当' }, getChallenge('Q2', B).results)).toThrow(); });
  it('軸を選び直した結果を式付きカードにできる', () => { const c = getChallenge('Q3', B); const q = c.queries[0]!; if (q.type === 'period') throw new Error('unexpected'); const changed = compareValues(B, { ...q, axis_lower: 0 }); const card = makeEvidenceCard(c, { conclusion: '軸0で確かめた' }, changed); expect(card.json.results[0]?.axis?.lower).toBe(0); expect(card.json.formulas.join('\n')).toContain('6000000 − 0'); });
  it('カードの値は入力から分離されたJSON', () => { const c = getChallenge('Q1', A); const card = makeEvidenceCard(c, { conclusion: '結論' }, c.results); c.results[0]!.values[0]!.value = 999; expect(card.json.results[0]?.values[0]?.value).toBe(100); });
  it('全公開関数の正常戻り値がJSONラウンドトリップする', () => { for (const v of [A, B, observe(A, 'R01100', 'A1101'), count(), share(), getChallenge('Q6', B)]) expect(JSON.parse(JSON.stringify(v))).toEqual(v); });
});
