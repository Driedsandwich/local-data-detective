import { compareValues, uniqueEvidence } from './compare.js';
import type { Challenge, ChallengeId, CompareQuery, Dataset, MeasureRef } from './types.js';

export type ChallengeArea = string | [string, string];
const ref = (area_code: string, item_code: string, year?: number, share = false): MeasureRef => ({
  area_code, item_code, ...(year === undefined ? {} : { year }),
  ...(share ? { denominator: { item_code: 'A1101' } } : {}),
});
const titles: Record<ChallengeId, string> = {
  Q1: '人数と割合①', Q2: '人数と割合②', Q3: '目盛り①',
  Q4: '目盛り②', Q5: '年①', Q6: '年②',
};
export function getChallenge(id: ChallengeId, ds: Dataset, area?: ChallengeArea): Challenge {
  if (!Object.hasOwn(titles, id)) throw new Error('課題IDはQ1〜Q6');
  const requiredKind = id === 'Q1' || id === 'Q5' ? 'A' : 'B';
  const challenge: Challenge = { id, dataset_version: ds.dataset_version, title: titles[id], prompt: '',
    available: false, reasons: [], queries: [], results: [], evidence: [], expected_conclusion: null };
  if (ds.kind !== requiredKind) {
    challenge.reasons.push({ code: 'dataset_kind', message: `${id}にはSSDSE-${requiredKind}が必要です。` });
    return challenge;
  }
  const first = Array.isArray(area) ? area[0] : area;
  let queries: CompareQuery[];
  if (id === 'Q1') {
    const a = first ?? 'R01100';
    const b = Array.isArray(area) ? area[1] : 'R01224';
    queries = [
      { type: 'count', left: ref(a, 'A1301', 2020), right: ref(b, 'A1301', 2020) },
      { type: 'share', left: ref(a, 'A1301', 2020, true), right: ref(b, 'A1301', 2020, true) },
    ];
    challenge.prompt = `${a}と${b}の15歳未満人口を、人数と総人口に占める割合で比べよう。`;
  } else if (id === 'Q2') {
    const a = first ?? 'R13000';
    queries = [
      { type: 'time', left: ref(a, 'A1301', 2012), right: ref(a, 'A1301', 2023) },
      { type: 'time', left: ref(a, 'A1301', 2012, true), right: ref(a, 'A1301', 2023, true) },
    ];
    challenge.prompt = `${a}の2012年から2023年で、15歳未満人口の人数と割合は同じ向きに変わった？`;
  } else if (id === 'Q3' || id === 'Q4') {
    const a = first ?? 'R01000';
    const item = id === 'Q3' ? 'A1101' : 'E2501';
    const lower = id === 'Q3' ? 5_000_000 : 200_000;
    queries = [{ type: 'time', left: ref(a, item, 2022), right: ref(a, item, 2023), axis_lower: lower }];
    challenge.prompt = `${a}の${item}を2022年次から2023年次で比べよう。軸を${lower}から始めると見える長さの増減率はどう変わる？`;
  } else if (id === 'Q5') {
    const a = first ?? 'R01100';
    queries = [{ type: 'share', left: { ...ref(a, 'E2501', 2024), denominator: { item_code: 'A1101', year: 2020 } } }];
    challenge.prompt = `${a}の2024年度の小学校児童数÷2020年の総人口を、同じ年の住民の構成割合と説明してよい？`;
  } else {
    const a = first ?? 'R01000';
    queries = [{ type: 'period',
      left: { start: ref(a, 'E2501', 2012), end: ref(a, 'E2501', 2023) },
      right: { start: ref(a, 'E2501', 2022), end: ref(a, 'E2501', 2023) },
    }];
    challenge.prompt = `${a}の小学校児童数の2012〜2023年度と2022〜2023年度の減り方を調べよう。何年間の変化？`;
  }
  challenge.queries = queries;
  challenge.results = queries.map(q => compareValues(ds, q));
  challenge.evidence = uniqueEvidence(challenge.results.flatMap(r => r.evidence));
  const [a, b] = challenge.results;
  let condition = false;
  let conclusion = '';
  let conditionText = '';
  if (id === 'Q1') {
    condition = a!.comparable && b!.comparable && a!.difference !== null && b!.point_difference !== null && a!.difference * b!.point_difference < 0;
    const codes = a!.values.map(v => v.numerator.evidence.area_code);
    conclusion = `人数は${codes[a!.difference! < 0 ? 0 : 1]}、割合は${codes[b!.point_difference! < 0 ? 0 : 1]}が上。分母の総人口が違う。`;
    conditionText = '人数と割合の順位が逆転する、同年の2地域が必要です（同順位は不可）。';
  } else if (id === 'Q2') {
    condition = a!.comparable && b!.comparable && a!.difference! > 0 && b!.point_difference! < 0;
    conclusion = '15歳未満人口の人数は増えたが、総人口に占める割合は下がった。人数の増減率は%、割合の差はポイント。';
    conditionText = '2012年から2023年で、人数が増え、割合が下がる地域が必要です。';
  } else if (id === 'Q3' || id === 'Q4') {
    condition = a!.comparable && a!.difference! < 0 && a!.axis?.valid === true &&
      a!.percent_change !== null && a!.axis.percent_change !== null &&
      Math.abs(a!.axis.percent_change) > Math.abs(a!.percent_change);
    conclusion = '軸の下限を上げると、見える長さの減少率は大きくなる。人数の増減率とは別の値。';
    conditionText = '指定した軸の下限より両年の値が大きく、実数は減少し、見える減少率が大きくなる地域が必要です。';
  } else if (id === 'Q5') {
    const v = a!.values[0]!;
    condition = v.numerator.status === 'ok' && v.denominator?.status === 'ok' && v.denominator.value! > 0 &&
      v.numerator.evidence.year! - v.denominator.evidence.year! === 4 &&
      a!.reasons.some(r => r.code === 'year_mismatch') && a!.reasons.some(r => r.code === 'population_mismatch');
    conclusion = '比べられない。年が4年違い、学校の児童数と地域の人口では集団も違う。計算できても同年の構成割合とは言えない。';
    conditionText = '4年違いの人口と児童数が存在し、人口が0より大きい地域が必要です。';
  } else {
    const [long, short] = a!.periods;
    condition = !!long?.comparable && !!short?.comparable && long.duration_years === 11 && short.duration_years === 1 &&
      long.difference! < short.difference! && short.difference! < 0;
    conclusion = '2012〜2023年度は11年間、2022〜2023年度は1年間。期間全体の減少率を1年間の減少率として説明できない。';
    conditionText = '2012・2022・2023年度がそろい、11年間の減少数が直近1年間より大きい地域が必要です。';
  }
  challenge.available = condition;
  challenge.expected_conclusion = condition ? conclusion : null;
  if (!condition) challenge.reasons = [
    { code: 'condition_not_met', message: conditionText },
    ...challenge.results.flatMap(r => r.reasons),
  ];
  return challenge;
}
