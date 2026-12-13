import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium, firefox, webkit } from 'playwright-core';
import { pathFromRoot, writeJSON } from './files.mjs';
import { serve } from './serve.mjs';

const output = 'submission/screens';
const measureOnly = process.argv.includes('--measure-only');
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

function waitForLayout(page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function layout(page) {
  await waitForLayout(page);
  return page.evaluate(async () => {
    const doc = document.documentElement;
    const controls = [...document.querySelectorAll('button, input[type="text"], .answers label, summary, .card-next a')];
    const canvas = document.createElement('canvas').getContext('2d');
    canvas.font = '18px "Noto Sans JP Variable"';
    const fontSample = '調べる画面';
    await document.fonts.load(canvas.font, fontSample);
    const rects = controls.filter(element => element.getClientRects().length).map(element => element.getBoundingClientRect());
    const svg = document.querySelector('.chart-svg');
    const labels = [...svg.querySelectorAll('text')].map(text => text.getBBox());
    const clipped = labels.filter(box => box.x < 0 || box.x + box.width > svg.viewBox.baseVal.width);
    const values = [...svg.querySelectorAll('.value')].map(text => text.getBBox());
    const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
      a.y < b.y + b.height && b.y < a.y + a.height;
    const valueOverlaps = values.flatMap((a, index) => values.slice(index + 1).filter(b => overlap(a, b)));
    const finding = document.querySelector('#finding').getBoundingClientRect();
    const next = document.querySelector('.card-next a').getBoundingClientRect();
    return {
      viewport_width: window.innerWidth,
      viewport_height: window.innerHeight,
      document_width: doc.scrollWidth,
      body_width: document.body.scrollWidth,
      overflow_px: Math.max(0, doc.scrollWidth - window.innerWidth, document.body.scrollWidth - window.innerWidth),
      smallest_control_px: Math.min(...rects.map(rect => rect.height)),
      japanese_text_width_px: canvas.measureText(fontSample).width,
      plot_width_px: svg.viewBox.baseVal.width,
      bar_widths_px: [...svg.querySelectorAll('rect')].map(bar => bar.getBoundingClientRect().width),
      svg_text_clipped_count: clipped.length,
      svg_value_label_overlaps: valueOverlaps.length,
      finding_frame: {
        scroll_y_px: window.scrollY,
        finding_top_px: finding.top,
        finding_bottom_px: finding.bottom,
        next_action_top_px: next.top,
        next_action_bottom_px: next.bottom,
        both_visible: finding.top >= 0 && next.bottom <= window.innerHeight,
      },
    };
  });
}

function checkLayout(measurements, label) {
  assert.ok(measurements.japanese_text_width_px > 10, '日本語の文字幅を確認');
  assert.equal(measurements.overflow_px, 0, `${label} の横はみ出し`);
  assert.ok(measurements.smallest_control_px >= 44, `${label} の操作部品は44px以上`);
  assert.equal(measurements.svg_text_clipped_count, 0, `${label} のグラフの文字の見切れ`);
  assert.equal(measurements.svg_value_label_overlaps, 0, `${label} の棒の値の重なり`);
}

async function measure(page, label) {
  const measurements = await layout(page);
  checkLayout(measurements, label);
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
        scroll_y_px: window.scrollY,
      };
    });
    assert.equal(firstView.scroll_y_px, 0, `${file} の初期位置`);
    assert.ok(firstView.card_link_bottom_px <= page.viewportSize().height, `${file} の調査カードへの導線`);
    states.at(-1).first_view = firstView;
  }
  if (!measureOnly) {
    await page.screenshot({ path: pathFromRoot(output, file), animations: 'disabled' });
    screenshots.push(file);
  }
}

async function frameResult(page) {
  await waitForLayout(page);
  const together = await page.evaluate(() => {
    window.scrollTo(0, 0);
    const next = document.querySelector('.card-next a');
    window.scrollTo(0, Math.max(0, Math.ceil(next.getBoundingClientRect().bottom - window.innerHeight)));
    return document.querySelector('#finding').getBoundingClientRect().top >= 0 &&
      next.getBoundingClientRect().bottom <= window.innerHeight;
  });
  assert.ok(together, '計算結果と調査カードへの導線を同じ画面で読める');
}

async function reselectTheme(page) {
  const theme = page.locator('#topics [aria-pressed="true"]');
  const question = page.locator('#questions [aria-pressed="true"]');
  const option = page.locator('#control-options [aria-pressed="true"]');
  const before = await Promise.all([question.textContent(), option.textContent()]);
  const answer = page.getByRole('radio', { name: '最初の考えを言い直す' });
  const draft = '元の人数と比べる条件を確かめた。';
  await answer.check();
  await page.locator('#conclusion').fill(draft);
  await page.locator('#create-card').click();
  await theme.click();
  assert.deepEqual(await Promise.all([question.textContent(), option.textContent()]), before);
  assert.equal(await page.locator('#conclusion').inputValue(), draft);
  assert.ok(await answer.isChecked());
  assert.ok(await page.locator('#card-preview').isVisible());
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
    const railFonts = await page.locator('#rail-rows').evaluate(rail =>
      Object.fromEntries(['name', 'value', 'denominator.total strong', 'share'].map(key =>
        [key, parseFloat(getComputedStyle(rail.querySelector('.rail-' + key)).fontSize)])));
    assert.ok(Object.values(railFonts).every(size => size >= 16), '右欄の地域名と主要数値は16px以上');
    states.at(-1).rail_font_px = railFonts;
    if (viewport.width === mobile.width) {
      assert.ok(states.at(-1).bar_widths_px.every(width => width >= 60), '390px幅のQ1の棒');
    }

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
    assert.match(await page.locator('#preview-content').textContent(), /試した見方.*割合・人数/);
    await page.locator('#card-desk').evaluate(element => element.scrollIntoView({ block: 'start' }));
    await capture(page, '03-card');
    const downloadEvent = page.waitForEvent('download');
    await page.getByRole('button', { name: '端末に保存' }).click();
    const download = await downloadEvent;
    const saved = JSON.parse(readFileSync(await download.path(), 'utf8'));
    const api = await (await fetch(new URL('api/v1/results/Q1.json', url))).json();
    assert.equal(download.suggestedFilename(), 'data-detective-Q1-card.json');
    assert.deepEqual(saved.card.results, [api.variants[1].result, api.variants[0].result]);
    assert.equal(saved.card.choices.conclusion, '札幌市は人数が多く、千歳市は割合が高い。');
    assert.equal(saved.card.choices.explanation, '最初の考えを言い直す');
    downloads.push({ width: viewport.width, filename: download.suggestedFilename(), matched_api: true });
    await page.getByRole('button', { name: '人数', exact: true }).click();
    assert.ok(await page.locator('#card-preview').isHidden());
    assert.equal(await page.locator('#conclusion').inputValue(), '札幌市は人数が多く、千歳市は割合が高い。');

    await page.getByRole('button', { name: '東京の子どもの変化' }).click();
    assert.equal(await page.locator('#conclusion').inputValue(), '');
    assert.match(await page.locator('#finding').textContent(), /19,000人/);
    await frameResult(page);
    await measure(page, 'Q2-count');
    await page.getByRole('button', { name: '割合', exact: true }).click();
    assert.match(await page.locator('#finding').textContent(), /-0\.55ポイント/);
    const points = page.locator('#finding .finding-unit').last();
    assert.equal(await points.textContent(), '-0.55ポイント。');
    assert.equal(await points.evaluate(element => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getClientRects().length;
    }), 1);
    await frameResult(page);
    await capture(page, '07-q2-share');
    await reselectTheme(page);

    await page.getByRole('button', { name: /グラフの目盛り/ }).click();
    assert.match(await page.locator('#finding').textContent(), /-0\.93%/);
    await frameResult(page);
    await measure(page, 'Q3-zero');
    await page.getByRole('button', { name: '500万人から' }).click();
    assert.match(await page.locator('#finding').textContent(), /-34\.29%/);
    assert.match(await page.locator('.chart-svg desc').textContent(), /5,000,000人から.*5,140,000人/);
    await frameResult(page);
    await capture(page, '04-axis');

    await page.getByRole('button', { name: '北海道の小学生', exact: true }).click();
    await frameResult(page);
    await measure(page, 'Q4-zero');
    await page.getByRole('button', { name: '20万人から' }).click();
    assert.match(await page.locator('#finding').textContent(), /-21\.83%/);
    await frameResult(page);
    await capture(page, '08-q4-cropped');
    await reselectTheme(page);

    await page.getByRole('button', { name: /年をそろえる/ }).click();
    const catalog = await (await fetch(new URL('api/v1/challenges.json', url))).json();
    const q5 = catalog.topics.flatMap(topic => topic.questions).find(question => question.id === 'Q5');
    assert.equal(await page.locator('#hypothesis').textContent(), q5.hypothesis);
    assert.deepEqual(await page.locator('.answers label').allTextContents(), Object.values(catalog.answers));
    assert.match(await page.locator('#finding').textContent(), /比べられない.*調べた年がちがう.*2024年度.*2020年.*数えた人がちがう/);
    await frameResult(page);
    await capture(page, '05-year-original');
    await page.getByRole('button', { name: '同じ年の15歳未満', exact: true }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられる.*10\.91%/);
    await frameResult(page);
    await capture(page, '06-year-aligned');

    await page.getByRole('button', { name: '北海道の小学生を比べる期間' }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられない.*11年間.*1年間/);
    assert.match(await page.locator('.chart-svg desc').textContent(), /2012年度.*2022年度.*2023年度/);
    await frameResult(page);
    await capture(page, '09-q6-original');
    await page.getByRole('button', { name: '1年間どうし' }).click();
    const periods = await page.locator('#finding p').allTextContents();
    assert.equal(periods[0], '比べられる');
    assert.match(periods[1], /2012→2013年度.*3,653人減/);
    assert.match(periods[2], /2022→2023年度.*5,975人減/);
    assert.match(periods[3], /最初の11年間から、最初の1年間を取り出し/);
    assert.match(await page.locator('.chart-svg desc').textContent(), /2012年度.*2013年度.*2022年度.*2023年度/);
    await frameResult(page);
    await capture(page, '10-q6-aligned');
    await reselectTheme(page);
    assert.equal((await context.cookies()).length, 0);
  } finally {
    await context.close();
  }
}

async function measureIntermediateWidths() {
  const page = await browser.newPage({ viewport: mobile });
  try {
    await page.goto(url);
    await page.locator('.chart-svg').waitFor();
    await page.getByRole('button', { name: '年をそろえる' }).click();
    await page.getByRole('button', { name: '北海道の小学生を比べる期間' }).click();
    for (const width of [520, 525, 530, 600, 601]) {
      await page.setViewportSize({ ...mobile, width });
      for (const [option, label] of [['11年間と1年間', 'original'], ['1年間どうし', 'aligned']]) {
        await page.getByRole('button', { name: option }).click();
        await frameResult(page);
        await measure(page, `Q6-${label}-${width}`);
      }
    }
  } finally {
    await page.close();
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
    let page;
    let timer;
    try {
      page = await Promise.race([
        alternate.newPage({ viewport: mobile }),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('測定ページの起動が時間切れ')), 12000);
        }),
      ]);
    } catch {
      return { status: '測定できず', reason: '測定ページを開けない' };
    } finally {
      clearTimeout(timer);
    }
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
          await frameResult(page);
          const measurements = await layout(page);
          checkLayout(measurements, `${engine.name()} ${problem} ${option}`);
          measured.push({ problem, option, ...measurements });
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
  await measureIntermediateWidths();
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(badResponses, []);
  assert.deepEqual(external, []);
  assert.ok([...requests].every(request => request.startsWith('GET ')));
  const overflow = Math.max(...states.filter(state => state.viewport_width === 390).map(state => state.overflow_px));
  const browserVersion = browser.version();
  const crossBrowser = process.argv.includes('--cross-browser')
    ? { webkit: await measureBrowser(webkit), firefox: await measureBrowser(firefox) }
    : { webkit: { status: '未測定' }, firefox: { status: '未測定' } };
  writeJSON(`${output}/check.json`, {
    browser: `Chromium ${browserVersion}`, mount_path: new URL(url).pathname,
    capture_mode: measureOnly ? '測定のみ' : '撮影と測定',
    screenshots, overflow_390_px: overflow, minimum_measured_control_height_px: minimumControlHeight,
    states, downloads, external_requests: external, page_errors: pageErrors,
    non_get_requests: [...requests].filter(request => !request.startsWith('GET ')),
    runtime_json_requests: [...requests].filter(request => request.endsWith('.json')),
    cookie_count: 0, checked_at: new Date().toISOString(),
    cross_browser: crossBrowser,
  });
  console.log(JSON.stringify({
    browser: `Chromium ${browserVersion}`, states: states.length, screenshots: screenshots.length,
    overflow_390_px: overflow, minimum_control_height_px: minimumControlHeight,
    cross_browser: Object.fromEntries(Object.entries(crossBrowser).map(([engine, { states, ...summary }]) =>
      [engine, { ...summary, checked_states: states?.length }])),
  }));
} finally {
  await browser?.close();
  server.close();
}
