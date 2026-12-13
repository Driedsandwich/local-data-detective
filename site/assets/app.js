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

const form = find('#card-form');
const conclusion = find('#conclusion');
const chart = find('#plot');
const dialog = find('#source-dialog');
let snapshot;
let topic = topics[0];
let id = topic.questions[0];
let runs;
let observations;
let selected = 0;
let checked;
let card = null;
let plotModel;

function plot() {
  if (!plotModel || chart.clientWidth < 100) return;
  const width = chart.clientWidth;
  const height = width < 300 ? 200 : 260;
  chart.innerHTML = barChart(plotModel, width, height);
}
new ResizeObserver(plot).observe(chart);

function renderNavigation() {
  find('#topics').replaceChildren(...topics.map(group => {
    const tab = button(undefined, 'button topic', () => {
      activate(group, group.questions[0]);
      find('#topics [aria-pressed="true"]').focus();
    }, group.id === topic.id);
    tab.append(node('span', group.number, 'number'), node('span', group.label));
    return tab;
  }));
  find('#questions').replaceChildren(...topic.questions.map(questionId => button(
    `${questionId}　${questions[questionId].tabLabel ?? questions[questionId].title}`, 'button question', () => {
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
  container.setAttribute('role', 'group');
  container.setAttribute('aria-label', question.control);
  container.replaceChildren(node('span', question.control, 'control-label'), ...question.options.map((label, index) =>
    button(label, 'button outline', () => {
      if (index === selected) return;
      selected = index;
      checked.add(index);
      invalidateCard('見方を変えました。新しい根拠でカードを作れます。');
      renderExperiment();
      find('#control-options [aria-pressed="true"]').focus();
    }, index === selected),
  ));
}

function displayFinding(run) {
  const { result } = run;
  const contents = [];
  const add = (label, detail) => {
    const row = node('p');
    row.append(node('strong', label), document.createTextNode(`　${detail}`));
    contents.push(row);
  };
  if (id === 'Q5') {
    const value = result.values[0];
    add(result.verdict, result.comparable
      ? `15歳未満人口 ÷ 同じ年の総人口 × 100 ＝ ${withUnit(value.value, '%')}`
      : `割り算の答えは ${withUnit(value.value, '%')}。同年の住民の構成割合としては読み取れません。`);
  } else if (id === 'Q6') {
    const [a, b] = result.periods;
    add(result.verdict, `${a.duration_years}年間は${signed(a.difference, '人')}、${b.duration_years}年間は${signed(b.difference, '人')}。`);
    add('それぞれの期間全体の増減率', `${signed(a.percent_change, '%')} と ${signed(b.percent_change, '%')}`);
  } else if (result.axis) {
    add('人数の増減率', signed(result.percent_change, '%'));
    add('見える棒の長さの増減率', signed(result.axis.percent_change, '%'));
  } else if (result.difference !== null) {
    const left = plotModel.bars[0].label;
    const right = plotModel.bars[1].label;
    add(`${right} − ${left}`, signed(result.difference, result.difference_unit));
  }
  if (result.reasons.length || result.warnings.length) {
    contents.push(...[...result.reasons, ...result.warnings].map(reason => node('p', reason.message)));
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
    rows = [value.numerator, value.denominator].map(obs =>
      entry(yearLabel(obs.evidence), obs, [node('span', obs.name, 'rail-denominator')]));
  } else if (id === 'Q6') {
    rows = result.periods.map(period => {
      const [first, last] = period.values;
      const text = `${first.numerator.evidence.year}–${last.numerator.evidence.year}年度`;
      const range = node('span', `${number(first.value)} → ${withUnit(last.value, last.unit)}`, 'rail-denominator');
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
        population.append(node('span', '総人口'), document.createTextNode(' '),
          node('span', withUnit(ratio.denominator.value, '人')));
        details.push(population);
        if (selected === 1) details.push(node('span', `割合 ${withUnit(ratio.value, '%')}`, 'rail-share'));
      }
      return entry(questions[id].labels[index], numerator, details);
    });
  }
  find('#rail-rows').replaceChildren(...rows);
  const publisher = node('span', undefined, 'rail-publisher');
  publisher.append(node('span', '独立行政法人'), document.createTextNode(' '), node('span', '統計センター'));
  find('#rail-source').replaceChildren(publisher, node('span', run.data_version[0].id, 'rail-version'));
}

function renderExperiment() {
  const question = questions[id];
  const run = runs[selected];
  const pause = question.hypothesis.indexOf('、');
  const phrases = pause < 0 ? [question.hypothesis] : [question.hypothesis.slice(0, pause + 1), question.hypothesis.slice(pause + 1)];
  find('#hypothesis').replaceChildren(...phrases.map(phrase => node('span', phrase)));
  find('#context').textContent = question.context;
  find('#hint').textContent = question.hint;
  plotModel = chartOptions(id, run, question);
  find('#chart-heading').textContent = plotModel.title;
  const notes = [];
  if (run.result.axis) notes.push(`目盛りの始まり ${withUnit(run.result.axis.lower, '人')}（教材の設定）`);
  if (run.result.evidence.some(e => e.original_source.includes('人口推計'))) {
    notes.push('人口推計の公表値（国勢調査をもとに出生・死亡・移動などを反映）');
  }
  if (id === 'Q1' || id === 'Q2') notes.push(selected === 1 ? '分母は同じ地域・年の総人口' : '分母を使うときは「割合」に切り替え');
  if (id === 'Q5') notes.push(selected === 1 ? '2020年の住民どうしの集計' : '分子と分母で年と集計対象が異なる');
  if (id === 'Q6') notes.push('横軸は年度。期間の長さは終了年度 − 開始年度。');
  find('#chart-note').textContent = notes.join('　');
  renderRail(run);
  renderControls(question);
  displayFinding(run);
  find('#desk').hidden = false;
  plot();
}

find('#open-source').addEventListener('click', () => {
  const table = node('table', undefined, 'source-table');
  const headRow = table.createTHead().insertRow();
  for (const title of ['地域・項目', '年', '元の値', 'CSV行']) {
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
  const sources = observations.data_version.map(version =>
    `独立行政法人統計センター ${version.id}（${version.url}）／ ${version.retrieved_at.slice(0, 10)}取得 ／ SHA-256 ${version.sha256_prefix}…`);
  const originals = [...new Set(observations.observations.map(o => o.evidence.original_source))];
  const definitions = [...new Set(observations.observations.map(o => o.evidence.definition_source))];
  if (originals.some(source => source.includes('人口推計'))) {
    definitions.push('総務省統計局「人口推計」算出方法 https://www.stat.go.jp/data/jinsui/1.htm');
  }
  find('#source-content').replaceChildren(
    table, ...sources.map(source => node('p', source, 'source-detail')),
    node('p', `元統計　${originals.join('、')}`, 'source-detail'),
    node('p', `項目の解説　${definitions.join('、')}`, 'source-detail'),
    node('p', observations.sources.processing, 'source-detail'),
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
    find('#card-status').textContent = error.message;
  }
});

function renderCard(payload) {
  const { card: made } = payload;
  const heading = find('#preview-heading');
  heading.textContent = `${made.challenge.id}　${made.challenge.title}`;
  const evidence = node('ul');
  for (const e of made.evidence) evidence.append(node('li',
    `${areaName(snapshot, e)} / ${yearLabel(e)} / ${snapshot.datasets[e.kind].items[e.item_code].name} / CSV ${e.source_row ?? '該当なし'}行`));
  const detail = node('details');
  const formulas = node('ul');
  for (const formula of made.formulas) formulas.append(node('li', formula));
  detail.append(node('summary', '計算式・CSVの行を見る'), formulas, evidence);
  const examined = payload.conditions.checked.map(conditions =>
    runs.findIndex(run => JSON.stringify(run.conditions) === JSON.stringify(conditions)));
  find('#preview-content').replaceChildren(
    node('p', `選んだ答え　${answers[made.choices.answer]}`),
    node('p', made.choices.conclusion),
    node('p', `確かめた条件　${examined.map(index => questions[id].options[index]).join('・')}`),
    detail,
    node('p', payload.sources.processing, 'source-detail'),
  );
  find('#card-preview').hidden = false;
  find('#card-status').textContent = '調査カードができました。';
  heading.focus();
}
find('#save-card').addEventListener('click', () => {
  if (!card) return;
  const blob = new Blob([JSON.stringify(card, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = node('a');
  link.href = url;
  link.download = `data-detective-${card.id}-card.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  find('#card-status').textContent = '端末のダウンロード先を確認してください。';
});

try {
  const response = await fetch(new URL('./lesson.json', import.meta.url));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  snapshot = await response.json();
  activate(topic, id);
  find('#loading').hidden = true;
} catch (error) {
  const loading = find('#loading');
  loading.textContent = '統計データを読み込めませんでした。配信先に site のファイルがそろっているか確認してください。';
  loading.classList.add('status-error');
  console.error(error);
}
