import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { pathFromRoot, writeJSON } from './files.mjs';
import { serve } from './serve.mjs';

const output = 'submission/screens';
mkdirSync(pathFromRoot(output), { recursive: true });
const { server, url } = await serve();
let browser;
const desktop = { width: 1440, height: 1050 };
const mobile = { width: 390, height: 920 };
const screenshots = [];
const states = [];
const downloads = [];
const requests = new Set();
const badResponses = [];
const pageErrors = [];
const external = [];
let minimumControlHeight = Infinity;

async function measure(page, label) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const measurements = await page.evaluate(() => {
    const doc = document.documentElement;
    const controls = [...document.querySelectorAll('button, input[type="text"], .answers label, summary, .top-card')];
    const canvas = document.createElement('canvas').getContext('2d');
    canvas.font = '18px "Noto Sans JP Variable"';
    const rects = controls.filter(element => element.getClientRects().length).map(element => element.getBoundingClientRect());
    return {
      viewport_width: window.innerWidth,
      viewport_height: window.innerHeight,
      document_width: doc.scrollWidth,
      body_width: document.body.scrollWidth,
      overflow_px: Math.max(0, doc.scrollWidth - window.innerWidth, document.body.scrollWidth - window.innerWidth),
      smallest_control_px: Math.min(...rects.map(rect => rect.height)),
      japanese_text_width_px: canvas.measureText('実験机').width,
    };
  });
  assert.ok(measurements.japanese_text_width_px > 10, '日本語の文字幅を確認');
  assert.equal(measurements.overflow_px, 0, `${label} の横はみ出し`);
  assert.ok(measurements.smallest_control_px >= 44, `${label} の操作部品は44px以上`);
  minimumControlHeight = Math.min(minimumControlHeight, measurements.smallest_control_px);
  states.push({ state: label, ...measurements });
}

async function capture(page, name) {
  await measure(page, name);
  const file = `${page.viewportSize().width}-${name}.png`;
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
    await capture(page, '01-initial');

    await page.getByRole('button', { name: '割合', exact: true }).click();
    assert.match(await page.locator('.chart-svg desc').textContent(), /10\.91%.*13\.28%/);
    await capture(page, '02-share');

    await page.getByRole('button', { name: '元表を開く' }).click();
    await page.getByRole('dialog').waitFor();
    assert.match(await page.getByRole('dialog').textContent(), /1,973,395人/);
    await measure(page, 'observations');
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });

    await page.getByRole('radio', { name: '言い直す', exact: true }).check();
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

    await page.getByRole('button', { name: /Q2/ }).click();
    assert.equal(await page.locator('#conclusion').inputValue(), '');
    assert.match(await page.locator('#finding').textContent(), /19,000人/);
    await measure(page, 'Q2-count');
    await page.getByRole('button', { name: '割合', exact: true }).click();
    assert.match(await page.locator('#finding').textContent(), /-0\.55ポイント/);
    await measure(page, 'Q2-share');

    await page.getByRole('button', { name: /グラフの目盛り/ }).click();
    assert.match(await page.locator('#finding').textContent(), /-0\.93%/);
    await measure(page, 'Q3-zero');
    await page.getByRole('button', { name: '500万人から' }).click();
    assert.match(await page.locator('#finding').textContent(), /-34\.29%/);
    assert.match(await page.locator('.chart-svg desc').textContent(), /5,000,000人から.*5,140,000人/);
    await frameResult(page);
    await capture(page, '04-axis');

    await page.getByRole('button', { name: /Q4/ }).click();
    await measure(page, 'Q4-zero');
    await page.getByRole('button', { name: '20万人から' }).click();
    assert.match(await page.locator('#finding').textContent(), /-21\.83%/);
    await measure(page, 'Q4-cropped');

    await page.getByRole('button', { name: /年をそろえる/ }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられない.*年が違い.*集計対象が違い/);
    await frameResult(page);
    await capture(page, '05-year-original');
    await page.getByRole('button', { name: '同年の15歳未満人口を使う' }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられる.*10\.91%/);
    await frameResult(page);
    await capture(page, '06-year-aligned');

    await page.getByRole('button', { name: /Q6/ }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられない.*11年間.*1年間/);
    await measure(page, 'Q6-original');
    await page.getByRole('button', { name: '1年間どうし' }).click();
    assert.match(await page.locator('#finding').textContent(), /比べられる.*1年間.*1年間/);
    await measure(page, 'Q6-aligned');
    assert.equal((await context.cookies()).length, 0);
  } finally {
    await context.close();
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
  writeJSON(`${output}/check.json`, {
    browser: `Chromium ${browserVersion}`, mount_path: new URL(url).pathname,
    screenshots, overflow_390_px: overflow, minimum_measured_control_height_px: minimumControlHeight,
    states, downloads, external_requests: external, page_errors: pageErrors,
    non_get_requests: [...requests].filter(request => !request.startsWith('GET ')),
    runtime_json_requests: [...requests].filter(request => request.endsWith('.json')),
    cookie_count: 0, checked_at: new Date().toISOString(),
  });
  console.log(`${screenshots.length}枚 / 390pxはみ出し ${overflow}px / 最小操作高 ${minimumControlHeight}px`);
} finally {
  await browser?.close();
  server.close();
}
