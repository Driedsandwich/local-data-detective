import { uniqueEvidence } from './compare.js';
import type { CardChoices, Challenge, ComparisonResult, EvidenceCard } from './types.js';

const escape = (text: string): string => text.replace(/([\\`*_{}\[\]()#+.!|<>])/g, '\\$1').replace(/\r?\n/g, '  \n');
export function makeEvidenceCard(challenge: Challenge, choices: CardChoices,
  result: ComparisonResult | ComparisonResult[]): EvidenceCard {
  if (!challenge.available) throw new Error('出題条件を満たさない課題のカードは作れません。');
  if (typeof choices.conclusion !== 'string' || !choices.conclusion.trim()) throw new Error('子どもの選んだ結論を入力してください。');
  const results = Array.isArray(result) ? result : [result];
  if (results.length === 0 || results.some(r => r.evidence.length === 0 ||
    r.evidence.some(e => e.dataset_version !== challenge.dataset_version))) {
    throw new Error('課題と同じデータ版の計算結果を渡してください。');
  }
  const evidence = uniqueEvidence(results.flatMap(r => r.evidence));
  const years = [...new Set(evidence.flatMap(e => e.year === null ? [] : [e.year]))].sort((a, b) => a - b);
  const sources = [...new Set(evidence.map(e =>
    `出典：独立行政法人統計センター ${e.dataset_version}（${e.source_url}）。元統計：${e.original_source}。解説：${e.definition_source}`))];
  const processing = 'SSDSEをもとに「まちのデータ探偵」が割合・差・増減率・軸の見える長さを計算して加工。統計センターの公式教材ではありません。';
  const json: EvidenceCard['json'] = JSON.parse(JSON.stringify({ schema_version: '1.0',
    challenge: { id: challenge.id, title: challenge.title, prompt: challenge.prompt }, choices,
    results, evidence, years, formulas: results.flatMap(r => r.formulas), sources, processing, official: false }));
  const lines = [`# 調査カード ${challenge.id}：${escape(challenge.title)}`, '',
    escape(challenge.prompt), '', '## 子どもの選んだ結論', '', escape(choices.conclusion),
    ...(choices.explanation ? ['', escape(choices.explanation)] : []), '', '## 値・式・年・元の行', ''];
  for (const [i, r] of results.entries()) {
    lines.push(`### 計算 ${i + 1}：${r.verdict}`, '');
    for (const v of r.values) {
      for (const o of [v.numerator, ...(v.denominator ? [v.denominator] : [])]) {
        const e = o.evidence;
        lines.push(`- ${escape(e.dataset_version)} / ${e.area_code} / ${e.item_code} ${escape(o.name ?? '未確認')}：${o.value ?? '欠け'} ${e.unit ?? '単位未確認'} / ${e.year ?? '未確認'}${e.year_label} / CSV ${e.source_row ?? '該当なし'}行`);
      }
    }
    lines.push('', ...r.formulas.map(f => `- ${escape(f)}`), '',
      ...r.reasons.map(x => `- 比べられない理由：${escape(x.message)}`),
      ...r.warnings.map(x => `- 留意点：${escape(x.message)}`));
    if (r.axis) lines.push('', escape(r.axis.note), ...r.axis.reasons.map(x => escape(x.message)));
    for (const p of r.periods) lines.push('', `期間：${p.duration_years}年間 / ${p.verdict} / 増減率 ${p.percent_change ?? '計算不可'} %`);
    lines.push('');
  }
  lines.push('## 出典と加工', '', ...uniqueEvidence(evidence).map(e =>
    `- 出典：[独立行政法人統計センター ${escape(e.dataset_version)}](${e.source_url}) / [解説](${e.definition_source}) / 元統計：${escape(e.original_source)}`)
    .filter((line, i, all) => all.indexOf(line) === i), '', processing, '');
  return { json, markdown: lines.join('\n') };
}
