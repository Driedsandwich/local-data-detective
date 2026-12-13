import { observe } from './load.js';
import type { AxisView, CompareQuery, ComparisonResult, ComputedValue, Dataset, Evidence, MeasureRef, Reason } from './types.js';

const reason = (code: string, message: string): Reason => ({ code, message });
const finite = (n: number): number | null => Number.isFinite(n) ? n : null;
export function uniqueEvidence(values: Evidence[]): Evidence[] {
  return [...new Map(values.map(e => [JSON.stringify(e), e])).values()];
}
function measure(ds: Dataset, ref: MeasureRef): ComputedValue {
  const numerator = observe(ds, ref.area_code, ref.item_code, ref.year);
  const den = ref.denominator;
  const denominator = den ? observe(ds, den.area_code ?? ref.area_code, den.item_code, den.year ?? ref.year) : null;
  const reasons = [...numerator.reasons, ...(denominator?.reasons ?? [])];
  const item = ds.items[ref.item_code];
  if (!item?.supported || (den && !ds.items[den.item_code]?.supported)) {
    reasons.push(reason('unverified_definition', '項目の単位・集団の定義が未確認です。'));
  }
  let value = numerator.value;
  let formula = `${ref.item_code} = ${value ?? '欠け'} ${item?.unit ?? '単位未確認'}`;
  if (denominator) {
    const n = numerator.evidence;
    const d = denominator.evidence;
    if (n.year !== d.year) {
      const observationYear = ({ year, year_label }: Evidence) => year === null ? '年不明' : `${year}${year_label}`;
      reasons.push(reason('year_mismatch', `分子（${observationYear(n)}）と分母（${observationYear(d)}）で、調べた年が違います。`));
    }
    if (n.area_code !== d.area_code) reasons.push(reason('area_mismatch', '分子と分母の地域が違います。'));
    if (n.unit !== d.unit) reasons.push(reason('unit_mismatch', '分子と分母の単位が違い、割合(%)にできません。'));
    // This core supports the requested resident age shares only; school-location
    // counts cannot establish a subset of resident population.
    if (!['A1101', 'A1301', 'A1302', 'A1303'].includes(ref.item_code) || den!.item_code !== 'A1101') {
      reasons.push(reason('population_mismatch', '分子が分母の集団の一部であると確認できません。学校の児童数と地域の人口は集計対象が違います。'));
    }
    if (denominator.value === 0) reasons.push(reason('zero_denominator', '分母が0なので割合を計算できません。'));
    if (denominator.value !== null && denominator.value < 0) reasons.push(reason('negative_denominator', '分母は正の値である必要があります。'));
    if (numerator.value !== null && denominator.value !== null && numerator.value > denominator.value) {
      reasons.push(reason('not_subset', '分子が分母を超えており、この構成割合を解釈できません。'));
    }
    value = numerator.value !== null && denominator.value !== null && denominator.value > 0 ?
      finite(numerator.value / denominator.value * 100) : null;
    formula = `${numerator.value ?? '欠け'} ÷ ${denominator.value ?? '欠け'} × 100 = ${value ?? '計算不可'} %`;
  }
  if (numerator.value !== null && numerator.value < 0) reasons.push(reason('negative_count', '人数・学校数に負の値は使えません。'));
  return { value, unit: denominator ? '%' : numerator.evidence.unit, numerator, denominator,
    formula, comparable: reasons.length === 0, reasons };
}

function axisView(values: ComputedValue[], lower: number): AxisView {
  const reasons: Reason[] = [];
  const validLower = Number.isFinite(lower) && lower >= 0;
  if (!validLower) reasons.push(reason('invalid_axis', '軸の下限は0以上の有限数にしてください。'));
  const lengths = values.map(v => {
    if (!validLower || v.value === null) return null;
    if (lower > v.value) {
      reasons.push(reason('axis_above_value', '軸の下限が値を超えるため、この棒の長さは定義しません。'));
      return null;
    }
    return finite(v.value - lower);
  });
  if (lengths.some(x => x === null)) reasons.push(reason('missing_length', '見える長さを計算できない値があります。'));
  const [a, b] = lengths;
  if (a === 0 && b !== undefined) reasons.push(reason('zero_visible_baseline', '最初の見える長さが0なので、その増減率は定義できません。'));
  const percent_change = reasons.length === 0 && a != null && b != null && a > 0 ? finite((b - a) / a * 100) : null;
  return { origin: 'teaching_design', note: '見える長さは教材の軸設計による値で、観測値ではありません。',
    lower: Number.isFinite(lower) ? lower : null, lengths, percent_change,
    valid: reasons.length === 0, reasons,
    formulas: [...values.map((v, i) => `${v.value ?? '欠け'} − ${Number.isFinite(lower) ? lower : '不正'} = ${lengths[i] ?? '計算不可'}（見える長さ）`),
      ...(percent_change === null ? [] : [`(${b} − ${a}) ÷ ${a} × 100 = ${percent_change} %（見える長さの増減率）`])],
  };
}

/** Arithmetic candidates remain in values when invalid; only comparable results have differences. */
export function compareValues(ds: Dataset, query: CompareQuery): ComparisonResult {
  if (!['count', 'share', 'time', 'period'].includes(query.type)) throw new Error('課題の種類が不正');
  if (query.type === 'period') {
    const left = compareValues(ds, { type: 'time', left: query.left.start, right: query.left.end });
    const right = compareValues(ds, { type: 'time', left: query.right.start, right: query.right.end });
    const reasons = [...left.reasons, ...right.reasons];
    if (left.duration_years !== right.duration_years) reasons.push(reason('duration_mismatch', '期間の長さが違うため、期間全体の増減を同じ長さの変化として比べられません。'));
    if (query.left.start.area_code !== query.right.start.area_code ||
        query.left.start.item_code !== query.right.start.item_code ||
        query.left.start.denominator?.item_code !== query.right.start.denominator?.item_code) {
      reasons.push(reason('series_mismatch', '期間どうしの地域・項目・分母が違います。'));
    }
    const comparable = reasons.length === 0;
    const difference = comparable && left.difference !== null && right.difference !== null ? finite(right.difference - left.difference) : null;
    return { query: JSON.parse(JSON.stringify(query)) as CompareQuery, values: [...left.values, ...right.values], periods: [left, right],
      difference, difference_unit: left.difference_unit, percent_change: null,
      point_difference: left.difference_unit === 'ポイント' ? difference : null,
      duration_years: null, comparable, verdict: comparable ? '比べられる' : '比べられない',
      reasons, warnings: [...left.warnings, ...right.warnings],
      formulas: [...left.formulas, ...right.formulas, ...(difference === null ? [] : [`${right.difference} − (${left.difference}) = ${difference} ${left.difference_unit}`])],
      axis: null, evidence: uniqueEvidence([...left.evidence, ...right.evidence]),
    };
  }
  const refs = [query.left, ...(query.right ? [query.right] : [])];
  for (const ref of refs) {
    for (const y of [ref.year, ref.denominator?.year]) {
      if (y !== undefined && (!Number.isInteger(y) || y < 1000 || y > 9999)) throw new Error('年は4桁の整数');
    }
  }
  const values = refs.map(ref => measure(ds, ref));
  const reasons = values.flatMap(v => v.reasons);
  const warnings: Reason[] = [];
  if (query.type !== 'share' && !query.right) reasons.push(reason('missing_right', '比較先を指定してください。'));
  const isShare = values[0]!.denominator !== null;
  if ((query.type === 'share' && values.some(v => !v.denominator)) ||
      (query.type === 'count' && values.some(v => v.denominator))) {
    reasons.push(reason('query_kind_mismatch', '割合には分母が必要です。人数どうしの比較には分母を指定しません。'));
  }
  const a = values[0]!;
  const b = values[1];
  let duration_years: number | null = null;
  if (b) {
    if (refs[0]!.item_code !== refs[1]!.item_code) reasons.push(reason('population_mismatch', '比べる項目の対象集団が違います。同じ項目を選んでください。'));
    if (a.unit !== b.unit) reasons.push(reason('unit_mismatch', '比べる値の単位が違います。'));
    if (refs[0]!.denominator?.item_code !== refs[1]!.denominator?.item_code) reasons.push(reason('denominator_mismatch', '割合の分母の定義が違います。'));
    const ay = a.numerator.evidence.year;
    const by = b.numerator.evidence.year;
    if (query.type === 'time') {
      if (refs[0]!.area_code !== refs[1]!.area_code) reasons.push(reason('area_mismatch', '時点の差には同じ地域を選んでください。'));
      if (ay !== null && by !== null) {
        duration_years = by - ay;
        if (duration_years <= 0) reasons.push(reason('invalid_period', '終了年は開始年より後にしてください。'));
      }
      if (refs[0]!.item_code === 'E2501' && ay !== null && by !== null && ay < 2016 && by >= 2016) {
        warnings.push(reason('school_scope', '2016年度以降の義務教育学校は小学校と別枠です。小学校児童数の差を、地域の子ども全体の減少とは解釈できません。'));
      }
    } else if (ay !== by) {
      reasons.push(reason('year_mismatch', '同時点の比較なのに観測年が違います。年次変化には type: time を使ってください。'));
    }
  }
  const comparable = reasons.length === 0;
  const difference = comparable && a.value !== null && b?.value != null ? finite(b.value - a.value) : null;
  // % change is reserved for counts. Subtracting two percentages gives points.
  const percent_change = !isShare && difference !== null && a.value !== null && a.value > 0 ? finite(difference / a.value * 100) : null;
  if (!isShare && difference !== null && a.value === 0) warnings.push(reason('zero_baseline', '開始値が0なので増減率(%)は定義できません。差は計算できます。'));
  const point_difference = isShare ? difference : null;
  const formulas = values.map(v => `${v.comparable ? '' : '解釈不可の算術値: '}${v.formula}`);
  if (difference !== null) formulas.push(`${b!.value} − ${a.value} = ${difference} ${isShare ? 'ポイント' : a.unit}`);
  if (percent_change !== null) formulas.push(`(${b!.value} − ${a.value}) ÷ ${a.value} × 100 = ${percent_change} %`);
  if (duration_years !== null) formulas.push(`${b!.numerator.evidence.year} − ${a.numerator.evidence.year} = ${duration_years} 年間（両端の差）`);
  const axis = query.axis_lower === undefined ? null : axisView(values, query.axis_lower);
  // Invalid axis numbers are represented as null, never NaN or Infinity in JSON.
  const serializedQuery = JSON.parse(JSON.stringify(query)) as CompareQuery;
  return { query: serializedQuery, values, difference, difference_unit: a.unit === '%' ? 'ポイント' : a.unit,
    percent_change, point_difference, duration_years, periods: [], comparable,
    verdict: comparable ? '比べられる' : '比べられない', reasons, warnings,
    formulas: [...formulas, ...(axis?.formulas ?? [])], axis,
    evidence: uniqueEvidence(values.flatMap(v => [v.numerator.evidence, ...(v.denominator ? [v.denominator.evidence] : [])])),
  };
}
