import { compareValues, getChallenge, makeEvidenceCard } from '../packages/stat-core/src/index.js';
export { loadSSDSE } from '../packages/stat-core/src/index.js';

export const topics = [
  { id: 'ratio', label: '人数と割合', number: 1, questions: ['Q1', 'Q2'] },
  { id: 'axis', label: 'グラフの目盛り', number: 2, questions: ['Q3', 'Q4'] },
  { id: 'years', label: '年をそろえる', number: 3, questions: ['Q5', 'Q6'] },
];

export const questions = {
  Q1: {
    kind: 'A', title: '札幌市と千歳市の子ども', hypothesis: '子どもが多いまちは、割合も高い？',
    context: '北海道 札幌市・千歳市 / 2020年 / 15歳未満人口',
    control: '見方', options: ['人数', '割合'], key: 'view', labels: ['札幌市', '千歳市'],
    hint: '「割合」に切り替えて、棒の高さと割り算に使った総人口を見てみよう。',
  },
  Q2: {
    kind: 'B', title: '東京都の子どもの変化', hypothesis: '子どもの人数が増えたら、割合も上がる？',
    context: '東京都 / 2012年と2023年 / 15歳未満人口',
    control: '見方', options: ['人数', '割合'], key: 'view', labels: ['2012年', '2023年'],
    hint: '人数と割合は、同じ向きに変わったかな？',
  },
  Q3: {
    kind: 'B', title: '北海道の人口と棒の長さ', hypothesis: '棒がぐっと短く見えたら、人口も大きく減った？',
    context: '北海道 / 2022年と2023年 / 総人口',
    control: '目盛りの始まり', options: ['0人から', '500万人から'], key: 'axis', labels: ['2022年', '2023年'],
    hint: '目盛りの始まりを動かして、人数と見える棒の長さを見比べよう。',
  },
  Q4: {
    kind: 'B', title: '北海道の小学校児童数', hypothesis: '短く見える棒から、何人減ったか分かる？',
    context: '北海道 / 2022年度と2023年度 / 小学校児童数',
    control: '目盛りの始まり', options: ['0人から', '20万人から'], key: 'axis', labels: ['2022年度', '2023年度'],
    hint: '元の人数と、目盛りを途中から始めたときの棒の長さを見比べよう。',
  },
  Q5: {
    kind: 'A', title: '札幌市の児童数と総人口', tabLabel: '札幌の児童数と人口', hypothesis: '小学校の児童数を住民全員の数で割ると、子どもの割合が分かる？',
    context: '北海道 札幌市 / 小学校児童数・総人口・15歳未満人口',
    control: '年と項目', options: ['児童数を使う', '同じ年の15歳未満'], key: 'year',
    hint: '元表で年と集計の対象を確かめよう。そろえるときに、どの項目を選び直したかな？',
  },
  Q6: {
    kind: 'B', title: '北海道の児童数を比べる期間', tabLabel: '北海道の児童数の期間', hypothesis: '減った人数が多いほうが、1年あたりの減り方も大きい？',
    context: '北海道 / 2012〜2023年度 / 小学校児童数',
    control: '期間の長さ', options: ['11年間と1年間', '1年間どうし'], key: 'year',
    hint: '両端の年を引いて、何年間の変化か確かめよう。',
  },
};

export const answers = {
  correct: '問いのとおりだった',
  revise: '最初の考えを言い直す',
  incomparable: 'この比べ方はできない',
};

const selectionsByControl = {
  view: ['count', 'share'], axis: ['zero', 'cropped'], year: ['original', 'aligned'],
};

export const assumptions = [
  '構成割合は同じ地域・年の15歳未満人口 ÷ 総人口 × 100。',
  '人数の増減率は開始値に対する変化。割合どうしの差はポイント。',
  '見える棒の長さは値から目盛りの下限を引く。下限は教材の設定。',
  '期間の長さは終了年 − 開始年。期間どうしは等しい長さで比較する。',
  '欠けは0に置き換えず、年や対象集団が異なる場合は比較を止める。',
];

export function lessonQueries(id, dataset) {
  const { available, queries } = getChallenge(id, dataset);
  if (!available) throw new Error(`${id} の出題条件を満たしていません。`);
  if (id === 'Q1' || id === 'Q2') return queries;
  const [base] = queries;
  if (id === 'Q3' || id === 'Q4') return [{ ...base, axis_lower: 0 }, base];
  if (id === 'Q5') {
    return [base, {
      ...base, left: { ...base.left, item_code: 'A1301', year: base.left.denominator.year },
    }];
  }
  return [base, { ...base, left: { ...base.left, end: { ...base.left.end, year: base.left.start.year + 1 } } }];
}

export function getDataset(snapshot, id) {
  if (!Object.hasOwn(questions, id)) throw new Error('題のIDはQ1〜Q6です。');
  return snapshot.datasets[questions[id].kind];
}

export function evidenceId(e) {
  return [e.dataset_version, e.area_code, e.item_code, e.year, e.source_row].join(':');
}

function envelope(snapshot, ids, conditions, evidence, data) {
  const kinds = new Set(ids.map(id => questions[id].kind));
  return {
    schema_version: '1.0',
    data_version: snapshot.data_version.filter(version => kinds.has(version.kind)),
    sources: {
      publisher: '独立行政法人統計センター',
      catalog_url: 'https://www.nstac.go.jp/use/literacy/ssdse/',
      policy_url: 'https://www.nstac.go.jp/info/site-policy/',
      processing: 'SSDSE-A/B-2026を加工して、まちのデータ探偵が作成。',
      csv_urls: snapshot.data_version.filter(version => kinds.has(version.kind)).map(version => version.url),
    },
    conditions,
    evidence_ids: [...new Set(evidence.map(evidenceId))],
    ...data,
  };
}

export function compare(snapshot, id, selections = {}) {
  const dataset = getDataset(snapshot, id);
  const question = questions[id];
  const changes = Object.entries(selections).filter(([, value]) => value !== undefined);
  if (changes.some(([key, value]) => key !== question.key || !selectionsByControl[key].includes(value))) {
    throw new Error(`この題では ${question.key}（${selectionsByControl[question.key].join(' / ')}）を指定できます。`);
  }
  const selection = selections[question.key] ?? selectionsByControl[question.key][0];
  const query = lessonQueries(id, dataset)[selectionsByControl[question.key].indexOf(selection)];
  const result = compareValues(dataset, query);
  return envelope(snapshot, [id], { [question.key]: selection, query }, result.evidence, { id, result });
}

export function variants(snapshot, id) {
  getDataset(snapshot, id);
  const { key } = questions[id];
  return selectionsByControl[key].map(value => compare(snapshot, id, { [key]: value }));
}

export function getObservations(snapshot, id) {
  const runs = variants(snapshot, id);
  const observations = new Map();
  const uses = runs.map(({ conditions, result }) => ({
    conditions,
    values: result.values.map(({ numerator, denominator }) => {
      const track = observation => {
        const { evidence } = observation;
        const evidence_id = evidenceId(evidence);
        observations.set(evidence_id, {
          evidence_id, ...observation,
          region: areaName(snapshot, evidence),
        });
        return evidence_id;
      };
      return { numerator: track(numerator), denominator: denominator ? track(denominator) : null };
    }),
  }));
  const all = [...observations.values()];
  return envelope(snapshot, [id], { variants: runs.map(r => r.conditions) }, all.map(o => o.evidence), {
    id, observations: all, uses,
  });
}

export function areaName(snapshot, evidence) {
  const row = snapshot.datasets[evidence.kind].rows.find(row => row.area_code === evidence.area_code);
  return row?.municipality ?? row?.prefecture ?? evidence.area_code;
}

export function listChallenges(snapshot) {
  const ids = Object.keys(questions);
  const evidence = ids.flatMap(id => variants(snapshot, id).flatMap(run => run.result.evidence));
  return envelope(snapshot, ids, { assumptions }, evidence, {
    answers,
    topics: topics.map(topic => ({
      ...topic,
      questions: topic.questions.map(id => {
        const { title, hypothesis, kind, key } = questions[id];
        const runs = variants(snapshot, id);
        const from = runs.flatMap(run => run.result.evidence);
        return {
          id, title, hypothesis, kind,
          series: [...new Set(from.map(e => e.item_code))],
          regions: [...new Map(from.map(e => [e.area_code, { code: e.area_code, name: areaName(snapshot, e) }])).values()],
          years: [...new Set(from.map(e => e.year))].sort((a, b) => a - b),
          options: runs.map(({ conditions }) => conditions[key]),
          control: key,
          observations: `./observations/${id}.json`,
          results: `./results/${id}.json`,
        };
      }),
    })),
  });
}

export function allResults(snapshot, id) {
  const runs = variants(snapshot, id);
  return envelope(snapshot, [id], { variants: runs.map(run => run.conditions) },
    runs.flatMap(run => run.result.evidence), { id, variants: runs });
}

export function apiIndex(snapshot) {
  const catalog = listChallenges(snapshot);
  return {
    schema_version: catalog.schema_version, data_version: catalog.data_version,
    sources: catalog.sources, conditions: catalog.conditions, evidence_ids: catalog.evidence_ids,
    endpoints: {
      index: './index.json', challenges: './challenges.json',
      observations: Object.fromEntries(Object.keys(questions).map(id => [id, `./observations/${id}.json`])),
      results: Object.fromEntries(Object.keys(questions).map(id => [id, `./results/${id}.json`])),
      openapi: '../../openapi.json', llms: '../../llms.txt',
    },
  };
}

export function makeCard(snapshot, id, answer, conclusion, selected = {}, checked = []) {
  const dataset = getDataset(snapshot, id);
  if (!Object.hasOwn(answers, answer)) throw new Error('答えを選んでください。');
  if (typeof conclusion !== 'string' || !conclusion.trim() || /[\r\n]/.test(conclusion.trim()) || conclusion.trim().length > 160) {
    throw new Error('結論を改行せず160文字以内で書いてください。');
  }
  const main = compare(snapshot, id, selected);
  const seen = new Map([[JSON.stringify(main.conditions), main]]);
  for (const conditions of checked) {
    const run = compare(snapshot, id, conditions);
    seen.set(JSON.stringify(run.conditions), run);
  }
  const runs = [...seen.values()];
  const challenge = { ...getChallenge(id, dataset), title: questions[id].title, prompt: questions[id].hypothesis };
  const { json, markdown } = makeEvidenceCard(challenge, {
    conclusion: conclusion.trim(), explanation: answers[answer],
  }, runs.map(run => run.result));
  return envelope(snapshot, [id], { selected: main.conditions, checked: runs.map(run => run.conditions) },
    json.evidence, { id, card: { ...json, choices: { ...json.choices, answer } }, markdown });
}
