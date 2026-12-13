import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { observe, getChallenge, makeEvidenceCard } from '../../src/index.js';
import type { ChallengeId, Dataset } from '../../src/index.js';
const snapshot = JSON.parse(readFileSync(new URL('../../../../data/processed/lesson.json', import.meta.url), 'utf8')) as {
  datasets: { A: Dataset; B: Dataset };
};
const { A, B } = snapshot.datasets;
const rounded = (n: number | null | undefined) => n == null ? null : Number(n.toFixed(2));

// Independent constants transcribed from the user's acceptance criteria.
it('Q1: 札幌と千歳、人数と割合の順位逆転', () => {
  const c = getChallenge('Q1', A);
  expect(c.available).toBe(true);
  const [count, share] = c.results;
  expect(count!.values.map(v => v.value)).toEqual([215366, 13012]);
  expect(share!.values.map(v => v.denominator?.value)).toEqual([1973395, 97950]);
  expect(share!.values.map(v => rounded(v.value))).toEqual([10.91, 13.28]);
  expect(share!.values[0]!.value).toBeCloseTo(10.91347652142678, 8);
  expect(count!.difference).toBeLessThan(0);
  expect(share!.point_difference).toBeGreaterThan(0);
  expect(share!.evidence.every(e => e.year === 2020)).toBe(true);
});
it('Q2: 東京2012→2023、人数は増加・割合は減少', () => {
  const c = getChallenge('Q2', B);
  expect(c.available).toBe(true);
  const [count, share] = c.results;
  expect(count!.values.map(v => v.value)).toEqual([1494000, 1513000]);
  expect(count!.difference).toBe(19000);
  expect(rounded(count!.percent_change)).toBe(1.27);
  expect(share!.values.map(v => v.denominator?.value)).toEqual([13234000, 14086000]);
  expect(share!.values.map(v => rounded(v.value))).toEqual([11.29, 10.74]);
  expect(rounded(share!.point_difference)).toBe(-0.55);
  expect(share!.percent_change).toBeNull();
});
it('Q3: 北海道の総人口と軸500万の見える長さ', () => {
  const c = getChallenge('Q3', B);
  expect(c.available).toBe(true);
  const r = c.results[0]!;
  expect(r.values.map(v => v.value)).toEqual([5140000, 5092000]);
  expect(r.difference).toBe(-48000);
  expect(rounded(r.percent_change)).toBe(-0.93);
  expect(r.axis!.lengths).toEqual([140000, 92000]);
  expect(rounded(r.axis!.percent_change)).toBe(-34.29);
});
it('Q4: 北海道の児童数と軸20万の見える長さ', () => {
  const c = getChallenge('Q4', B);
  expect(c.available).toBe(true);
  const r = c.results[0]!;
  expect(r.values.map(v => v.value)).toEqual([227372, 221397]);
  expect(r.difference).toBe(-5975);
  expect(rounded(r.percent_change)).toBe(-2.63);
  expect(r.axis!.lengths).toEqual([27372, 21397]);
  expect(rounded(r.axis!.percent_change)).toBe(-21.83);
});
it('Q5: 札幌の異年・異集団の4.43%を構成割合としない', () => {
  const c = getChallenge('Q5', A);
  expect(c.available).toBe(true);
  const r = c.results[0]!;
  const v = r.values[0]!;
  expect(v.numerator.value).toBe(87431);
  expect(v.denominator!.value).toBe(1973395);
  expect(rounded(v.value)).toBe(4.43);
  expect([v.numerator.evidence.year, v.denominator!.evidence.year]).toEqual([2024, 2020]);
  expect(r.comparable).toBe(false);
  expect(r.reasons.map(x => x.code)).toEqual(expect.arrayContaining(['year_mismatch', 'population_mismatch']));
  const card = makeEvidenceCard(c, { conclusion: '比べられない。年も集団も違う。' }, r);
  expect(card.json.years).toEqual([2020, 2024]);
});
it('Q6: 北海道の児童数の11年間と1年間', () => {
  const c = getChallenge('Q6', B);
  expect(c.available).toBe(true);
  const [long, short] = c.results[0]!.periods;
  expect(long!.values.map(v => v.value)).toEqual([265023, 221397]);
  expect(long!.difference).toBe(-43626);
  expect(rounded(long!.percent_change)).toBe(-16.46);
  expect(long!.duration_years).toBe(11);
  expect(short!.difference).toBe(-5975);
  expect(rounded(short!.percent_change)).toBe(-2.63);
  expect(short!.duration_years).toBe(1);
  expect(long!.warnings.map(x => x.code)).toContain('school_scope');
});
it('配布データの元CSV行・対象項目の単位・年度を確認', () => {
  expect(A.items.A1101).toMatchObject({ year: 2020, unit: '人' });
  expect(A.items.A1301).toMatchObject({ year: 2020, unit: '人' });
  expect(A.items.E2501).toMatchObject({ year: 2024, unit: '人' });
  expect(observe(A, 'R01100', 'A1101').evidence.source_row).toBe(4);
});
it('実データの6題からカードを生成してJSON化できる', () => {
  for (const id of ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'] as ChallengeId[]) {
    const c = getChallenge(id, id === 'Q1' || id === 'Q5' ? A : B);
    const card = makeEvidenceCard(c, { conclusion: c.expected_conclusion! }, c.results);
    expect(JSON.parse(JSON.stringify(card))).toEqual(card);
    expect(card.json.sources.every(x => x.includes('https://www.nstac.go.jp/files/SSDSE-'))).toBe(true);
  }
});
