import { answers, areaName, getObservations, makeCard, questions, topics, variants } from './engine.js';
import { barChart, chartOptions, number, signed, withUnit, yearLabel } from './chart.js';

const find = selector => document.querySelector(selector);
const node = (tag, content, className) => {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  if (className) element.className = className;
  return element;
};
const button = (label, className, run, pressed) => {
  const control = node('button', label, className);
  control.type = 'button';
  if (pressed !== undefined) control.setAttribute('aria-pressed', String(pressed));
  control.addEventListener('click', run);
  return control;
};
const optionValue = (question, run) => run.conditions[question.key];
const questionLabels = {
  Q1: '札幌と千歳の子ども', Q2: '東京の子どもの変化',
  Q3: '北海道の人口', Q4: '北海道の小学生',
  Q5: '札幌の小学生と住民', Q6: '北海道の小学生を比べる期間',
};

const form = find('#card-form');
const conclusion = find('#conclusion');
const chart = find('#plot');
const dialog = find('#source-dialog');
const textMetrics = document.createElement('canvas').getContext('2d');
let snapshot;
let topic = topics[0];
let id = topic.questions[0];
let runs;
let observations;
let selected = 0;
let checked;
let card = null;
let plotModel;

find('.answers').replaceChildren(...Object.entries(answers).map(([value, text]) => {
  const label = node('label');
  const input = node('input');
  input.type = 'radio';
  input.name = 'answer';
  input.value = value;
  input.required = true;
  label.append(input, text);
  return label;
}));

function plot() {
  if (!plotModel || !chart.clientWidth) return;
  const width = chart.clientWidth;
  const height = width < 300 ? 280 : 330;
  const family = getComputedStyle(chart).fontFamily;
  chart.innerHTML = barChart(plotModel, width, height, {
    measureValue: (label, size) => {
      textMetrics.font = `760 ${size}px ${family}`;
      return textMetrics.measureText(label).width;
    },
  });
}
new ResizeObserver(plot).observe(chart);
document.fonts.addEventListener('loadingdone', plot);

function renderNavigation() {
  find('#topics').replaceChildren(...topics.map(group => {
    return button(group.label, 'button topic', () => {
      if (group.id === topic.id) return;
      activate(group, group.questions[0]);
      find('#topics [aria-pressed="true"]').focus();
    }, group.id === topic.id);
  }));
  find('#questions').replaceChildren(...topic.questions.map(questionId => button(
    questionLabels[questionId], 'button question', () => {
      activate(topic, questionId);
      find('#questions [aria-pressed="true"]').focus();
    }, questionId === id,
  )));
}

function activate(group, questionId) {
  if (runs && id === questionId) return;
  topic = group;
  id = questionId;
  selected = 0;
  runs = variants(snapshot, id);
  observations = getObservations(snapshot, id);
  checked = new Set([selected]);
  form.reset();
  invalidateCard('');
  renderNavigation();
  renderExperiment();
}

function renderControls(question) {
  const container = find('#control-options');
  const title = {
    view: '人数と割合を切り替えよう',
    axis: '目盛りの始まりを変えよう',
    year: id === 'Q5' ? '割り算に使う人数を選ぼう' : '比べる期間を変えよう',
  }[question.key];
  find('#control-heading').textContent = title;
  container.setAttribute('role', 'group');
  container.setAttribute('aria-labelledby', 'control-heading');
  container.replaceChildren(...question.options.map((label, index) =>
    button(label, 'button outline', () => {
      if (index === selected) return;
      selected = index;
      checked.add(index);
      invalidateCard('見方を変えました。この見方でカードを作れます。');
      renderExperiment();
      find('#control-options [aria-pressed="true"]').focus();
    }, index === selected),
  ));
}

function displayFinding(run) {
  const { result } = run;
  const contents = [];
  const add = (label, ...detail) => {
    const row = node('p');
    row.append(node('strong', label));
    if (detail.length) row.append('　', ...detail);
    contents.push(row);
  };
  if (id === 'Q5') {
    const value = result.values[0];
    if (result.comparable) {
      add(result.verdict, `15歳未満の住民 ÷ 同じ年の住民全員 × 100 ＝ ${withUnit(value.value, '%')}`);
    } else {
      const schoolYear = yearLabel(value.numerator.evidence);
      const residentYear = yearLabel(value.denominator.evidence);
      add(result.verdict, `割り算の答えは ${withUnit(value.value, '%')}。住民のうち何％が子どもかは分かりません。`);
      add('調べた年がちがう', `学校は${schoolYear}、住民は${residentYear}です。`);
      add('数えた人がちがう', '学校に通う児童と、まちに住む人の数です。');
    }
  } else if (id === 'Q6') {
    const [a] = result.periods;
    add(result.verdict);
    for (const period of result.periods) {
      const [first, last] = period.values.map(value => value.numerator.evidence);
      const change = period.difference === null ? 'データなし' : period.difference === 0 ? '増減なし'
        : `${withUnit(Math.abs(period.difference), '人')}${period.difference < 0 ? '減' : '増'}`;
      const duration = result.comparable ? '' : `（${period.duration_years}年間）`;
      add(`${first.year}→${yearLabel(last)}${duration}`, `${change}（${signed(period.percent_change, '%')}）`);
    }
    if (result.comparable) {
      const original = runs[0].result.periods[0];
      contents.push(node('p', `最初の${original.duration_years}年間から、最初の${a.duration_years}年間を取り出しました。`));
    }
  } else if (result.axis) {
    add('人数と棒は同じくらい変わった？',
      `人数 ${signed(result.percent_change, '%')} ／ 棒の見える長さ ${signed(result.axis.percent_change, '%')}`);
  } else if (result.difference !== null) {
    const share = result.difference_unit === 'ポイント';
    const [left, right] = plotModel.bars.map(bar => bar.label);
    if (id === 'Q1') {
      const larger = result.difference < 0 ? left : right;
      const detail = result.difference === 0 ? 'どちらも同じ。'
        : `${larger}が${withUnit(Math.abs(result.difference), result.difference_unit)}${share ? '高い' : '多い'}。`;
      add(share ? '割合が高いのは？' : '人数が多いのは？', detail);
    } else {
      add(share ? '割合の差は？' : '人数の差は？',
        node('span', `${left} → ${right}で`, 'finding-unit'), ' ',
        node('span', `${signed(result.difference, result.difference_unit)}。`, 'finding-unit'));
    }
    if (share) contents.push(node('p', 'ポイントは、％どうしを引いた差です。'));
  }
  for (const { code, message } of [...result.reasons, ...result.warnings]) {
    if (id === 'Q5' && ['year_mismatch', 'population_mismatch'].includes(code)) continue;
    const explanation = {
      duration_mismatch: '長さがちがう期間は、同じ年数の変化として比べられません。',
      school_scope: '2016年度から、義務教育学校は小学校と分けて数えます。小学生の数の差だけでは、まちの子ども全体が減ったかどうかは分かりません。',
    }[code];
    contents.push(node('p', explanation ?? message));
  }
  find('#finding').replaceChildren(...contents);
}

function renderRail(run) {
  const { result } = run;
  const entry = (label, obs, details = []) => {
    const box = node('div', undefined, 'rail-entry');
    box.append(node('span', label, 'rail-name'), node('span', withUnit(obs.value, obs.evidence.unit), 'rail-value'), ...details);
    return box;
  };
  let rows;
  if (id === 'Q5') {
    const value = result.values[0];
    const peopleCounted = selected === 0 ? '小学校の児童' : '15歳未満の住民';
    rows = [value.numerator, value.denominator].map((obs, index) =>
      entry(yearLabel(obs.evidence), obs, [node('span', index === 0 ? peopleCounted : '住民全員', 'rail-denominator')]));
  } else if (id === 'Q6') {
    rows = result.periods.map(period => {
      const [first, last] = period.values;
      const text = `${first.numerator.evidence.year}–${last.numerator.evidence.year}年度`;
      const range = node('span', undefined, 'rail-denominator');
      range.append(node('span', withUnit(first.value, first.unit)), document.createTextNode(' → '),
        node('span', withUnit(last.value, last.unit)));
      const box = node('div', undefined, 'rail-entry');
      box.append(node('span', text, 'rail-name'), node('span', `${period.duration_years}年間`, 'rail-value'), range);
      return box;
    });
  } else {
    rows = result.values.map(({ numerator }, index) => {
      const ratio = id === 'Q1' || id === 'Q2' ? runs[1].result.values[index] : null;
      const details = [];
      if (ratio?.denominator) {
        const population = node('span', undefined, 'rail-denominator total');
        population.append(node('span', '住民全員'), document.createTextNode(' '),
          node('strong', withUnit(ratio.denominator.value, '人')));
        details.push(population);
        if (selected === 1) details.push(node('span', `割合 ${withUnit(ratio.value, '%')}`, 'rail-share'));
      }
      return entry(questions[id].labels[index], numerator, details);
    });
  }
  find('#rail-rows').replaceChildren(...rows);
  const publisher = node('span', undefined, 'rail-publisher');
  publisher.append(node('span', '独立行政法人'), document.createTextNode(' '), node('span', '統計センター'));
  const { id: version, kind } = run.data_version[0];
  const series = kind === 'A' ? '市区町村の表' : '都道府県の年ごとの表';
  find('#rail-source').replaceChildren(publisher, node('span', version, 'rail-version'), node('span', series));
}

function renderExperiment() {
  const question = questions[id];
  const run = runs[selected];
  find('#hypothesis').textContent = question.hypothesis;
  find('#context').textContent = {
    Q1: '札幌市・千歳市｜2020年', Q2: '東京都｜2012年と2023年',
    Q3: '北海道｜2022年と2023年', Q4: '北海道｜2022年度と2023年度',
    Q5: '札幌市｜元の表で年を見よう', Q6: '北海道｜年ごとの小学生の数',
  }[id];
  find('#hint').textContent = {
    Q1: selected === 0 ? 'まず「割合」を押してみよう。' : '棒の高さは逆？ 住民全員の数も見よう。',
    Q2: selected === 0 ? '「割合」を押すと、増え方はどう見える？' : '人数と割合は同じ向きに変わった？',
    Q3: '始まりを変えると、棒の長さはどう見える？',
    Q4: '見える棒と、元の人数を見比べよう。',
    Q5: selected === 0 ? '元の表で、いつのだれを数えたか見よう。' : '同じ年の住民どうしになったか見よう。',
    Q6: '終わりの年度から始まりの年度を引こう。',
  }[id];
  plotModel = chartOptions(id, run, question);
  find('#chart-heading').textContent = plotModel.title;
  const notes = [];
  if (run.result.axis) notes.push(`目盛りの始まり ${withUnit(run.result.axis.lower, '人')}（教材の設定）`);
  if (id === 'Q1' || id === 'Q2') {
    notes.push(selected === 1 ? '子どもの人数 ÷ 同じ年・地域の住民全員 × 100' : '子ども＝15歳未満の住民');
  }
  if (id === 'Q5') notes.push(selected === 1 ? '同じ年の住民どうし' : '学校に通う児童数と住民全員の数');
  if (id === 'Q6') notes.push('横の数字は年度。表で比べる期間を見よう。');
  find('#chart-note').textContent = notes.join('　');
  renderRail(run);
  renderControls(question);
  displayFinding(run);
  find('#desk').hidden = false;
  plot();
}

const sourceCitation = version =>
  `独立行政法人統計センター ${version.id}（${version.retrieved_at.slice(0, 10)} 取得）`;

function sourceAttribution(versions, ...more) {
  const sources = versions.map(version => node('p', sourceCitation(version), 'source-detail'));
  const details = node('details');
  details.append(node('summary', 'くわしい情報'), ...versions.map(version => node('p',
    `${version.url} ／ SHA-256 ${version.sha256_prefix}…`, 'source-detail')), ...more);
  return [...sources, details];
}

find('#open-source').addEventListener('click', () => {
  const table = node('table', undefined, 'source-table');
  const headRow = table.createTHead().insertRow();
  for (const title of ['地域・数えたもの', '年', '元の数', '表の行']) {
    const heading = node('th', title);
    heading.scope = 'col';
    headRow.append(heading);
  }
  const body = table.createTBody();
  for (const obs of observations.observations) {
    const row = body.insertRow();
    for (const text of [
      `${obs.region} / ${obs.name ?? obs.evidence.item_code}`, yearLabel(obs.evidence),
      withUnit(obs.value, obs.evidence.unit), obs.evidence.source_row ?? 'データなし',
    ]) row.insertCell().textContent = text;
  }
  const originals = [...new Set(observations.observations.map(o => o.evidence.original_source))];
  const definitions = [...new Set(observations.observations.map(o => o.evidence.definition_source))];
  if (originals.some(source => source.includes('人口推計'))) {
    definitions.push('総務省統計局「人口推計」は、国勢調査をもとに出生・死亡・移動などを反映。算出方法 https://www.stat.go.jp/data/jinsui/1.htm');
  }
  if (runs[0].conditions.view) definitions.push('割合は、15歳未満の住民の人数を、同じ年・同じ地域に住む人全員の数で割って求めます。');
  find('#source-content').replaceChildren(
    table, ...sourceAttribution(observations.data_version,
      node('p', `元の統計　${originals.join('、')}`, 'source-detail'),
      node('p', `数字の説明　${definitions.join('、')}`, 'source-detail')),
    node('p', 'まちのデータ探偵が、元の表から数字を取り出して計算しました。', 'source-detail'),
  );
  dialog.showModal();
});
find('#close-source').addEventListener('click', () => dialog.close());

function invalidateCard(status) {
  card = null;
  find('#card-preview').hidden = true;
  find('#card-status').textContent = status;
  find('#create-card').disabled = !form.elements.answer.value || !conclusion.value.trim();
}
form.addEventListener('input', () => invalidateCard(card ? '内容を書き換えました。カードを作り直せます。' : ''));
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const question = questions[id];
    const selections = index => ({ [question.key]: optionValue(question, runs[index]) });
    card = makeCard(snapshot, id, form.elements.answer.value, conclusion.value,
      selections(selected), [...checked].map(selections));
    renderCard(card);
  } catch (error) {
    find('#card-status').textContent = 'カードを作れませんでした。答えを選び、わかったことを160字までで書いてください。';
    console.error(error);
  }
});

function renderCard(payload) {
  const { card: made } = payload;
  const heading = find('#preview-heading');
  heading.textContent = questionLabels[made.challenge.id];
  const evidence = node('ul');
  for (const e of made.evidence) {
    const row = e.source_row == null ? '元の表にデータなし' : `元の表の${e.source_row}行目`;
    evidence.append(node('li',
      `${areaName(snapshot, e)} / ${yearLabel(e)} / ${snapshot.datasets[e.kind].items[e.item_code].name} / ${row}`));
  }
  const formulas = node('ul');
  const items = snapshot.datasets[questions[id].kind].items;
  for (const formula of made.formulas) {
    const text = formula
      .replace(/^[A-Z]\d+(?= =)/, code => items[code]?.name ?? code)
      .replace('解釈不可の算術値: ', 'この割り算では住民の割合は分かりません。');
    formulas.append(node('li', text));
  }
  const examined = payload.conditions.checked.map(conditions =>
    runs.findIndex(run => JSON.stringify(run.conditions) === JSON.stringify(conditions)));
  find('#preview-content').replaceChildren(
    node('p', `選んだ答え　${made.choices.explanation}`),
    node('p', made.choices.conclusion),
    node('p', `試した見方　${examined.map(index => questions[id].options[index]).join('・')}`),
    node('h4', '出典'),
    ...sourceAttribution(payload.data_version, node('p', '計算の式'), formulas, node('p', '元の表の行'), evidence),
    node('p', 'まちのデータ探偵が、元の表から数字を取り出して計算しました。', 'source-detail'),
  );
  find('#card-preview').hidden = false;
  find('#card-status').textContent = '調査カードができました。';
  heading.focus();
}
find('#save-card').addEventListener('click', () => {
  if (!card) return;
  const saved = {
    ...card,
    card: { ...card.card, sources: card.data_version.map(sourceCitation), source_details: card.card.sources },
  };
  const blob = new Blob([JSON.stringify(saved, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = node('a');
  link.href = url;
  link.download = `data-detective-${card.id}-card.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  find('#card-status').textContent = 'カードは端末のダウンロード先にあります。';
});

const loading = find('#loading');
loading.textContent = 'データを読み込んでいます。';
loading.hidden = false;
try {
  const response = await fetch(new URL('./lesson.json', import.meta.url));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  snapshot = await response.json();
  activate(topic, id);
  loading.hidden = true;
} catch (error) {
  loading.textContent = 'データを読み込めませんでした。ページを開き直してみてください。直らないときは先生に伝えてください。';
  loading.classList.add('status-error');
  console.error(error);
}
