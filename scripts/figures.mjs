import { readFileSync } from 'node:fs';
import { questions, variants } from '../site/assets/engine.js';
import { barChart, chartOptions, signed, withUnit, xml } from '../site/assets/chart.js';
import { pathFromRoot, write } from './files.mjs';

const snapshot = JSON.parse(readFileSync(pathFromRoot('data/processed/lesson.json'), 'utf8'));
const figureWidth = 1024;
const figureHeight = 492;
const paneWidth = 466;
const graphHeight = 230;
const signedPercent = value => signed(value, '%').replace(/^-/, '−');

function figure(id, filename, title, subtitle, describe, panelLabel, detail) {
  const runs = variants(snapshot, id);
  const caption = describe(runs);
  const dataset = runs[0].data_version[0];
  const panes = runs.map((run, index) => {
    const model = chartOptions(id, run, questions[id]);
    const x = 36 + index * 486;
    const graph = barChart(model, paneWidth - 28, graphHeight, { id: `${id}-${index}` })
      .replace('<svg class="chart-svg"', `<svg x="${x + 14}" y="163" width="${paneWidth - 28}" height="${graphHeight}" class="chart-svg"`);
    return `<rect x="${x}" y="108" width="${paneWidth}" height="298" rx="12" fill="#fff" stroke="#c9d8d2"/>
      <rect x="${x + 9}" y="117" width="${paneWidth - 18}" height="40" rx="6" fill="#e5f1ed"/>
      <text x="${x + paneWidth / 2}" y="144" class="panel-heading" text-anchor="middle">${xml(panelLabel(run, index))}</text>
      ${graph}`;
  }).join('');
  const facts = runs.map(run => detail(run)).join('　／　');
  write(`submission/figures/${filename}`, `<svg xmlns="http://www.w3.org/2000/svg" width="${figureWidth}" height="${figureHeight}" viewBox="0 0 ${figureWidth} ${figureHeight}" role="img" aria-labelledby="title description">
  <title id="title">${xml(title)}</title>
  <desc id="description">${xml(`${subtitle}。${facts}。${caption}`)}</desc>
  <style>
    text { fill: #17352f; font-family: "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif; }
    .title { font-size: 29px; font-weight: 700; }
    .panel-heading { font-size: 19px; font-weight: 700; }
    .value { font-weight: 700; }
    .secondary, .tick { fill: #4d665f; }
    .subtitle, .facts { font-size: 16px; }
    .source { font-size: 13px; }
  </style>
  <rect width="${figureWidth}" height="${figureHeight}" fill="#f4f7f6"/>
  <text x="36" y="51" class="title">${xml(title)}</text>
  <text x="36" y="79" class="subtitle secondary">${xml(subtitle)}</text>
  ${panes}
  <text x="36" y="433" class="facts">${xml(facts)}</text>
  <text x="36" y="457" class="source secondary">${xml(caption)}</text>
  <text x="36" y="477" class="source secondary">出典　独立行政法人統計センター ${dataset.id} をもとに「まちのデータ探偵」が加工（SHA-256 ${dataset.sha256_prefix}…）</text>
</svg>
`);
}

figure('Q1', 'counts-and-shares.svg', '人数と割合で、順位が逆になる',
  '札幌市・千歳市　2020年の15歳未満人口',
  () => '分母は同じ地域・年の総人口。元統計は総務省統計局「国勢調査報告」。',
  (run, index) => index === 0 ? '人数で見る' : '総人口に占める割合で見る',
  ({ result }) => {
    const [a, b] = result.values;
    const winner = result.difference < 0 ? a : b;
    const name = result.difference < 0 ? '札幌市' : '千歳市';
    return `${a.unit === '%' ? '割合' : '人数'}の上位は${name}（${withUnit(winner.value, winner.unit)}）`;
  });

figure('Q3', 'axis-start.svg', '目盛りの始まりで、棒の長さが変わる',
  '北海道の総人口　2022年から2023年',
  runs => `実際の人口変化は両図とも${signedPercent(runs[0].result.percent_change)}。見える棒の長さ＝人数 − 目盛りの下限。`,
  ({ result }) => `目盛りを${withUnit(result.axis.lower, '人')}から始める`,
  ({ result }) => {
    const { lower, percent_change } = result.axis;
    const start = lower >= 10_000 && lower % 10_000 === 0 ? withUnit(lower / 10_000, '万人') : withUnit(lower, '人');
    return `${start}からの棒 ${signedPercent(percent_change)}`;
  });
