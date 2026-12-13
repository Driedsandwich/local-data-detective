import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium, firefox, webkit } from 'playwright-core';
import { pathFromRoot, writeJSON } from './files.mjs';
import { serve } from './serve.mjs';

const output = 'submission/screens';
mkdirSync(pathFromRoot(output), { recursive: true });
const { server, url } = await serve();
let browser;
const desktop = { width: 1440, height: 1050 };
const mobile = { width: 390, height: 900 };
const screenshots = [];
const states = [];
const downloads = [];
const requests = new Set();
const badResponses = [];
const pageErrors = [];
const external = [];
let minimumControlHeight = Infinity;

async function layout(page) {
  await page.evaluate(async () => { await document.fonts.ready; });
  return page.evaluate(() => {
    const doc = document.documentElement;
    const controls = [...document.querySelectorAll('button, input[type="text"], .answers label, summary, .card-next a')];
    const canvas = document.createElement('canvas').getContext('2d');
    canvas.font = '18px "Noto Sans JP Variable"';
    const rects = controls.filter(element => element.getClientRects().length).map(element => element.getBoundingClientRect());
    const svg = document.querySelector('.chart-svg');
    const labels = [...svg.querySelectorAll('text')].map(text => text.getBBox());
    const clipped = labels.filter(box => box.x < 0 || box.x + box.width > svg.viewBox.baseVal.width);
    const values = [...svg.querySelectorAll('.value')].map(text => text.getBBox());
    const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
      a.y < b.y + b.height && b.y < a.y + a.height;
    const valueOverlaps = values.flatMap((a, index) => values.slice(index + 1).filter(b => overlap(a, b)));
    return {
      viewport_width: window.innerWidth,
      viewport_height: window.innerHeight,
      document_width: doc.scrollWidth,
      body_width: document.body.scrollWidth,
      overflow_px: Math.max(0, doc.scrollWidth - window.innerWidth, document.body.scrollWidth - window.innerWidth),
      smallest_control_px: Math.min(...rects.map(rect => rect.height)),
      japanese_text_width_px: canvas.measureText('実験机').width,
      svg_text_clipped_count: clipped.length,
      svg_value_label_overlaps: valueOverlaps.length,
    };
  });
}

async function measure(page, label) {
  const measurements = await layout(page);
  assert.ok(measurements.japanese_text_width_px > 10, '日本語の文字幅を確認');
  assert.equal(measurements.overflow_px, 0, `${label} の横はみ出し`);
  assert.ok(measurements.smallest_control_px >= 44, `${label} の操作部品は44px以上`);
  assert.equal(measurements.svg_text_clipped_count, 0, `${label} のグラフの文字の見切れ`);
  assert.equal(measurements.svg_value_label_overlaps, 0, `${label} の棒の値の重なり`);
  minimumControlHeight = Math.min(minimumControlHeight, measurements.smallest_control_px);
  states.push({ state: label, ...measurements });
}

async function capture(page, name) {
  await measure(page, name);
  const file = `${page.viewportSize().width}-${name}.png`;
  if (name === '01-initial' || name === '02-share') {
    const firstView = await page.evaluate(() => {
      const chart = document.querySelector('.chart-panel').getBoundingClientRect();
      const plot = document.querySelector('.chart-svg').getBoundingClientRect();
      const path = document.querySelector('.chart-svg .vertical-axis');
      return {
        chart_top_px: Math.round(chart.top),
        chart_height_px: Math.round(chart.height),
        plot_axis_height_px: Math.round(path.getBBox().height * plot.height / path.ownerSVGElement.viewBox.baseVal.height),
        card_link_bottom_px: Math.round(document.querySelector('.card-next a').getBoundingClientRect().bottom),
      };
    });
    assert.ok(firstView.card_link_bottom_px <= page.viewportSize().height, `${file} の調査カードへの導線`);
    states.at(-1).first_view = firstView;
  }
  await page.screenshot({ path: pathFromRoot(output, file), animations: 'disabled' });
  screenshots.push(file);
}

async function frameResult(page) {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.querySelector('#finding').scrollIntoView({ block: 'nearest' });
  });
}

async function visit(viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.route('**/*', route => {
      const request = route.request();
      const requestURL = new URL(request.url());
      if (requestURL.origin !== new URL(url).origin) {
        external.push(request.url());
        return route.abort();
      }
      requests.add(`${request.method()} ${requestURL.pathname}`);
      return route.continue();
    });
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') pageErrors.push(message.text());
    });
    page.on('response', response => {
      if (response.status() >= 400) badResponses.push([response.status(), response.url()]);
    });
    await page.goto(url);
    await page.locator('#desk').waitFor({ state: 'visible' });
    await page.locator('.chart-svg').waitFor();
    assert.match(await page.locator('.chart-svg desc').textContent(), /215,366人.*13,012人/);
    assert.match(await page.locator('#hint').textContent(), /「割合」を押して/);
    await capture(page, '01-initial');

    await page.getByRole('button', { name: '割合', exact: true }).click();
    assert.match(await page.locator('.chart-svg desc').textContent(), /10\.91%.*13\.28%/);
    assert.deepEqual(await page.locator('.chart-svg .value').allTextContents(), ['10.91%', '13.28%']);
    assert.match(await page.locator('#hint').textContent(), /棒の高さは逆？/);
    await capture(page, '02-share');

    await page.getByRole('button', { name: '元の表を見る' }).click();
    await page.getByRole('dialog').waitFor();
    assert.match(await page.getByRole('dialog').textContent(), /1,973,395人/);
    await measure(page, 'observations');
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });

    await page.getByRole('radio', { name: '最初の考えを言い直す', exact: true }).check();
    assert.ok(await page.locator('#create-card').isDisabled());
    await page.locator('#conclusion').fill('札幌市は人数が多く、千歳市は割合が高い。');
    await page.locator('#create-card').click();
    assert.match(await page.locator('#preview-content').textContent(), /確かめた条件.*割合・人数/);
    await page.locator('#card-desk').evaluate(element => element.scrollIntoView({ block: 'start' }));
    await capture(page, '03-card');
    const downloadEvent = page.waitForEvent('download');
    await page.getByRole('button', { name: '端末に保存（JSON）' }).click();
    const download = await downloadEvent;
    const saved = JSON.parse(readFileSync(await download.path(), 'utf8'));
    const api = await (await fetch(new URL('api/v1/results/Q1.json', url))).json();
    assert.equal(download.suggestedFilename(), 'data-detective-Q1-card.json');
    assert.deepEqual(saved.card.results, [api.variants[1].result, api.variants[0].result]);
    assert.equal(saved.card.choices.conclusion, '札幌市は人数が多く、千歳市は割合が高い。');
    downloads.push({ width: viewport.width, filename: download.suggestedFilename(), matched_api: true });
    await page.getByRole('button', { name: '人数', exact: true }).click();
    assert.ok(await page.locator('#card-preview').isHidden());
    assert.equal(await page.locator('#conclusion').inputValue(), '札幌市は人数が多く、千歳市は割合が高い。');

    await page.getByRole('button', { name: '東京の子どもの変化' }).click();
    assert.equal(await page.locator('#conclusion').inputValue(), '');
    assert.match(await page.locator('#finding').textContent(), /19,000人/);
    await measure(page, 'Q2-count');
    await page.getByRole('button', { name: '割合', exact: true }).click();
    assert.match(await page.locator('#finding').textContent(), /-0\.55ポイント/);
    await frameResult(page);
    await capture(page, '07-q2-share');

    await page.getByRole('button', { name: /グラフの目盛り/ }).click();
    assert.match(await page.locator('#finding').textContent(), /-0\.93%/);
    await measure(page, 'Q3-zero');
    await page.getByRole('button', { name: '500万人から' }).click();
    assert.match(await page.locator('#finding').textContent(), /-34\.29%/);
    assert.match(await page.locator('.chart-svg desc').textContent(), /5,000,000人から.*5,140,000人/);
    await frameResult(page);
    await capture(page, '04-axis');

    await page.getByRole('button', { name: '北海道の小学生' }).click();
    await measure(page, 'Q4-zero');
    await page.getByRole('button', { name: '20万人から' }).click();
    assert.match(await page.locator('#finding').textContent(), /-21\.83%/);
    await frameResult(page);
    await capture(page, '08-q4-cropped');

    await page.getByRole('button', { name: /年をそろえる/ }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられない.*調べた年がちがう.*2024年度.*2020年.*数えた人がちがう/);
    await frameResult(page);
    await capture(page, '05-year-original');
    await page.getByRole('button', { name: '同じ年の15歳未満', exact: true }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられる.*10\.91%/);
    await frameResult(page);
    await capture(page, '06-year-aligned');

    await page.getByRole('button', { name: '北海道の児童数の期間' }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられない.*11年間.*1年間/);
    assert.match(await page.locator('.chart-svg desc').textContent(), /2012年度.*2022年度.*2023年度/);
    await frameResult(page);
    await capture(page, '09-q6-original');
    await page.getByRole('button', { name: '1年間どうし' }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられる.*1年間.*1年間/);
    assert.match(await page.locator('.chart-svg desc').textContent(), /2012年度.*2013年度.*2022年度.*2023年度/);
    await frameResult(page);
    await capture(page, '10-q6-aligned');
    assert.equal((await context.cookies()).length, 0);
  } finally {
    await context.close();
  }
}

async function measureBrowser(engine) {
  let alternate;
  try {
    alternate = await engine.launch({ timeout: 15000 });
  } catch (error) {
    return { status: '起動できず', reason: error.name === 'TimeoutError' ? '起動が時間切れ' : 'ブラウザを実行できない' };
  }
  try {
    const page = await alternate.newPage({ viewport: mobile });
    page.setDefaultTimeout(12000);
    await page.goto(url);
    await page.locator('.chart-svg').waitFor();
    const measured = [];
    const themes = page.locator('#topics button');
    const questions = page.locator('#questions button');
    const controls = page.locator('#control-options button');
    for (let t = 0; t < await themes.count(); t++) {
      await themes.nth(t).evaluate(button => button.click());
      for (let q = 0; q < await questions.count(); q++) {
        await questions.nth(q).evaluate(button => button.click());
        const problem = await questions.nth(q).textContent();
        for (let v = 0; v < await controls.count(); v++) {
          await controls.nth(v).evaluate(button => button.click());
          const option = await controls.nth(v).textContent();
          measured.push({ problem, option, ...await layout(page) });
        }
      }
    }
    return {
      status: '測定済み', version: alternate.version(),
      overflow_390_px: Math.max(...measured.map(state => state.overflow_px)),
      states: measured,
    };
  } finally {
    await alternate.close();
  }
}

try {
  browser = await chromium.launch({ executablePath: process.env.DETECTIVE_CHROMIUM || undefined });
  await visit(desktop);
  await visit(mobile);
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(badResponses, []);
  assert.deepEqual(external, []);
  assert.ok([...requests].every(request => request.startsWith('GET ')));
  const overflow = Math.max(...states.filter(state => state.viewport_width === 390).map(state => state.overflow_px));
  const browserVersion = browser.version();
  const crossBrowser = process.argv.includes('--cross-browser')
    ? { webkit: await measureBrowser(webkit), firefox: await measureBrowser(firefox) }
    : undefined;
  writeJSON(`${output}/check.json`, {
    browser: `Chromium ${browserVersion}`, mount_path: new URL(url).pathname,
    screenshots, overflow_390_px: overflow, minimum_measured_control_height_px: minimumControlHeight,
    states, downloads, external_requests: external, page_errors: pageErrors,
    non_get_requests: [...requests].filter(request => !request.startsWith('GET ')),
    runtime_json_requests: [...requests].filter(request => request.endsWith('.json')),
    cookie_count: 0, checked_at: new Date().toISOString(),
    cross_browser: crossBrowser,
  });
  console.log(`${screenshots.length}枚 / 390pxはみ出し ${overflow}px / 最小操作高 ${minimumControlHeight}px`);
} finally {
  await browser?.close();
  server.close();
}
