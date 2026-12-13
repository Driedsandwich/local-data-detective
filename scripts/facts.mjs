import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { assumptions, listChallenges, variants } from '../site/assets/engine.js';
import { signed, withUnit, yearLabel } from '../site/assets/chart.js';
import { pathFromRoot, writeJSON } from './files.mjs';

const read = name => JSON.parse(readFileSync(pathFromRoot(name), 'utf8'));
const snapshot = read('data/processed/lesson.json');
const catalog = listChallenges(snapshot);
const screens = read('submission/screens/check.json');
const questions = catalog.topics.flatMap(topic => topic.questions);
const site = 'site';
const [q1Counts, q1Shares] = variants(snapshot, 'Q1').map(run => run.result.values);
const [, q3] = variants(snapshot, 'Q3').map(run => run.result);
const [q3Start, q3End] = q3.values.map(value => yearLabel(value.numerator.evidence));
const headlineCandidates = [
  `${yearLabel(q1Counts[0].numerator.evidence)}の15歳未満の住民は札幌市${withUnit(q1Counts[0].value, '人')}、千歳市${withUnit(q1Counts[1].value, '人')}。住民全員のうち15歳未満の割合は札幌市${withUnit(q1Shares[0].value, '%')}、千歳市${withUnit(q1Shares[1].value, '%')}。`,
  `北海道の総人口は${q3Start}から${q3End}に${signed(q3.percent_change, '%')}。目盛りを${withUnit(q3.axis.lower, '人')}から始めると、棒の見える長さは${signed(q3.axis.percent_change, '%')}。`,
  `人数と割合、目盛り、年・期間を調べる教材の問題は全部で${questions.length}問。`,
];

const filesIn = dir => readdirSync(pathFromRoot(dir), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile()).map(entry => `${entry.parentPath ?? entry.path}/${entry.name}`);
const totalBytes = location => filesIn(location).reduce((sum, file) => sum + statSync(file).size, 0);
const print = (command, args) =>
  execFileSync(process.execPath, [pathFromRoot(command), ...args], { cwd: pathFromRoot(), stdio: 'inherit' });

mkdirSync(pathFromRoot('.working'), { recursive: true });
function runTests(name, extra = []) {
  const report = `.working/${name}.json`;
  print('node_modules/vitest/vitest.mjs', ['run', '--reporter=json', `--outputFile=${report}`, ...extra]);
  const { numTotalTests, numPassedTests } = read(report);
  return { total: numTotalTests, passed: numPassedTests };
}
const tests = runTests('regular');
print('scripts/verify-data.mjs', []);
const raw = runTests('raw', ['--config', 'vitest.raw.config.mjs']);
const tsc = spawnSync(process.execPath, [pathFromRoot('node_modules/typescript/bin/tsc'), '--noEmit'], {
  cwd: pathFromRoot(), encoding: 'utf8',
});
if (tsc.error) throw tsc.error;
if (tsc.status !== 0) throw new Error(tsc.stdout + tsc.stderr);
const tscErrors = (tsc.stdout.match(/error TS\d+/g) ?? []).length;
const mcp = new Client({ name: 'local-data-detective-facts', version: '1.0.0' });
let mcpTools;
try {
  await mcp.connect(new StdioClientTransport({ command: process.execPath, args: [pathFromRoot('mcp/server.mjs')] }));
  mcpTools = (await mcp.listTools()).tools.map(tool => tool.name);
} finally {
  await mcp.close();
}
const siteBytes = totalBytes(site);
const processedBytes = totalBytes('data/processed');
assert.ok(siteBytes + processedBytes <= 20_000_000);
const claims = {
  tests_total: tests.total + raw.total,
  tests_passed: tests.passed + raw.passed,
  tsc_errors: tscErrors,
  site_bytes: siteBytes,
  api_files: filesIn('site/api/v1').filter(file => file.endsWith('.json')).length,
  mcp_tools: mcpTools.length,
  overflow_390_px: screens.overflow_390_px,
};
const facts = {
  data_version: snapshot.data_version,
  headline_candidates: headlineCandidates,
  datasets: snapshot.metrics,
  counts: {
    topics: catalog.topics.length, questions: questions.length,
    comparison_variants: questions.reduce((count, question) => count + question.options.length, 0),
    used_series_unique: new Set(questions.flatMap(question => question.series)).size,
    used_series_by_dataset_total: Object.values(snapshot.metrics).reduce((sum, data) => sum + data.used_series.length, 0),
    used_areas_unique: new Set(questions.flatMap(question => question.regions.map(region => region.code))).size,
    screenshots: filesIn('submission/screens').filter(file => file.endsWith('.png')).length,
    submission_figures: filesIn('submission/figures').filter(file => file.endsWith('.svg')).length,
  },
  scope: {
    lesson_areas: [...new Map(questions.flatMap(question => question.regions.map(region => [region.code, region]))).values()],
    years_in_lesson: [...new Set(questions.flatMap(question => question.years))].sort((a, b) => a - b),
    series_by_question: Object.fromEntries(questions.map(question => [question.id, question.series])),
  },
  assumptions,
  verification: {
    npm_test: tests,
    raw_source_tests: raw,
    browser: {
      engine: screens.browser,
      checked_at: screens.checked_at,
      capture_mode: screens.capture_mode,
      checked_states: screens.states.length,
      screenshots: screens.screenshots,
      min_control_height_px: screens.minimum_measured_control_height_px,
      external_requests: screens.external_requests.length,
      download_checks: screens.downloads.length,
      cross_browser_390: Object.fromEntries(
        Object.entries(screens.cross_browser ?? {}).map(([engine, { states, ...summary }]) => [
          engine, { ...summary, checked_states: states?.length },
        ]),
      ),
    },
    mcp_tools: mcpTools,
    processed_bytes: processedBytes,
    site_and_processed_bytes: siteBytes + processedBytes,
    reproducible_with: [
      'npm run fetch:data', 'npm run verify:data', 'npm run build -- --from-raw',
      'npm test', 'npm run test:raw', 'npx tsc --noEmit', 'npm run screens -- --cross-browser', 'npm run figures', 'npm run facts',
    ],
  },
};
writeJSON('submission/facts.json', { claims, ...facts });
console.log(JSON.stringify({ claims, counts: facts.counts, tests: facts.verification.npm_test }));
