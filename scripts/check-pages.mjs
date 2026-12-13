import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { chromium } from 'playwright-core';
import { pathFromRoot } from './files.mjs';
import { serve } from './serve.mjs';

const { server, url } = await serve();
const mount = new URL(url);
const publicOrigin = new URL('https://driedsandwich.github.io');
const mimeTypes = {
  html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json',
  txt: 'text/plain', svg: 'image/svg+xml', woff2: 'font/woff2',
};
const requested = new Set();
const missingPaths = ['授業/調査/見つからない.html', 'api/v1/results/missing.json'];
const sourceLinks = [
  ['統計でみる都道府県・市区町村のすがた', 'https://www.stat.go.jp/data/ssds/'],
  ['SSDSE の出典と利用条件', 'https://www.nstac.go.jp/use/literacy/ssdse/'],
];

async function request(target, type, status = 200) {
  assert.equal(target.origin, mount.origin, target.href);
  assert.ok(target.pathname.startsWith(mount.pathname), target.href);
  const response = await fetch(target, { redirect: 'manual' });
  assert.equal(response.status, status, target.pathname);
  assert.equal(response.headers.get('content-type')?.split(';')[0], mimeTypes[type], target.pathname);
  requested.add(target.pathname);
  return response;
}

async function checkMarkup(html, base) {
  const urls = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)]
    .filter(([attribute, link]) => !attribute.startsWith('href=') || !sourceLinks.some(([, url]) => url === link))
    .map(([, link]) => link);
  await Promise.all(urls.map(async link => {
    if (link.startsWith('#')) {
      assert.ok(html.includes(`id="${link.slice(1)}"`), link);
      return;
    }
    const target = new URL(link, base);
    const type = target.pathname.endsWith('/') ? 'html' : target.pathname.split('.').at(-1);
    await (await request(target, type)).arrayBuffer();
  }));
}

let browser;
try {
  const top = new URL(url);
  const landing = await (await request(top, 'html')).text();
  await checkMarkup(landing, top);

  const fonts = new URL('assets/fonts.css', url);
  const css = await (await request(fonts, 'css')).text();
  const fontSources = new Set([...css.matchAll(/url\(([^)]+)\)/g)].map(([, link]) => link.replace(/['"]/g, '')));
  assert.ok(fontSources.size > 0);
  await Promise.all([...fontSources].map(async link => {
    await (await request(new URL(link, fonts), 'woff2')).arrayBuffer();
  }));
  const apiBase = new URL('api/v1/index.json', url);
  const openapi = await (await request(new URL('openapi.json', url), 'json')).json();
  const llms = await (await request(new URL('llms.txt', url), 'txt')).text();
  assert.ok(llms.includes('まちのデータ探偵'));
  const publicBase = new URL(openapi.servers[0].url);
  assert.equal(publicBase.origin, publicOrigin.origin);
  assert.equal(publicBase.pathname + '/', mount.pathname);
  const schemaId = 'urn:local-data-detective:openapi';
  const ajv = new Ajv2020({ strict: false });
  addFormats(ajv);
  ajv.addSchema({ $id: schemaId, components: openapi.components });
  const api = new Map();
  for (const [route, operations] of Object.entries(openapi.paths)) {
    assert.deepEqual(Object.keys(operations), ['get'], route);
    const published = new URL(publicBase.href + route);
    const target = new URL(published.pathname, mount.origin);
    const json = await (await request(target, 'json')).json();
    const { $ref } = operations.get.responses['200'].content['application/json'].schema;
    const validator = ajv.compile({ $ref: schemaId + $ref });
    assert.ok(validator(json), `${route}: ${ajv.errorsText(validator.errors)}`);
    assert.deepEqual(json, JSON.parse(await readFile(pathFromRoot('site', route.slice(1)), 'utf8')));
    api.set(target.href, json);
  }
  const publicLinks = new Set(llms.match(/https:\/\/[^\s]+/g));
  const documented = [...publicLinks].map(link => new URL(link)).filter(link => link.origin === publicOrigin.origin);
  assert.ok(documented.some(link => link.pathname === mount.pathname));
  for (const link of documented) {
    const local = new URL(link.pathname, mount.origin);
    assert.ok(requested.has(local.pathname), link.href);
  }

  const endpoints = api.get(apiBase.href).endpoints;
  const referenced = [
    endpoints.index, endpoints.challenges, ...Object.values(endpoints.observations), ...Object.values(endpoints.results),
  ];
  assert.deepEqual(referenced.map(link => new URL(link, apiBase).href).sort(), [...api.keys()].sort());
  assert.equal(new URL(endpoints.openapi, apiBase).href, new URL('openapi.json', url).href);
  assert.equal(new URL(endpoints.llms, apiBase).href, new URL('llms.txt', url).href);
  const catalogURL = new URL(endpoints.challenges, apiBase);
  const catalog = api.get(catalogURL.href);
  for (const { id, observations, results } of catalog.topics.flatMap(topic => topic.questions)) {
    for (const link of [observations, results]) {
      assert.equal(api.get(new URL(link, catalogURL).href)?.id, id);
    }
  }

  for (const path of missingPaths) {
    const missing = new URL(path, url);
    const html = await (await request(missing, 'html', 404)).text();
    assert.equal(html, await readFile(pathFromRoot('site/404.html'), 'utf8'));
    await checkMarkup(html, missing);
  }

  browser = await chromium.launch({ executablePath: process.env.DETECTIVE_CHROMIUM || undefined });
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  const unexpected = [];
  await page.route('**/*', route => {
    const requestURL = new URL(route.request().url());
    if (requestURL.origin === mount.origin && requestURL.pathname.startsWith(mount.pathname)) return route.continue();
    unexpected.push(requestURL.href);
    return route.abort();
  });
  page.on('pageerror', error => unexpected.push(error.message));
  page.on('response', response => {
    const missing = missingPaths.some(path => new URL(path, url).href === response.url());
    if (!response.ok() && !(missing && response.status() === 404)) {
      unexpected.push(`${response.status()} ${response.url()}`);
    }
  });
  for (const path of missingPaths) {
    const response = await page.goto(new URL(path, url).href);
    assert.equal(response.status(), 404);
    await page.getByRole('heading', { name: 'ページが見つかりません' }).waitFor();
    await page.getByRole('link', { name: 'まちのデータ探偵に戻る' }).click();
    assert.equal(page.url(), url);
    await page.locator('#desk').waitFor();
  }
  for (const [name, href] of sourceLinks) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), href);
  }
  await page.getByRole('button', { name: '割合', exact: true }).click();
  await page.getByRole('button', { name: '元の表を見る' }).click();
  const dialog = page.getByRole('dialog');
  const rows = await dialog.locator('tbody tr').allTextContents();
  assert.ok(rows.some(row => row.includes('1,973,395人')));
  await dialog.getByRole('button', { name: '閉じる' }).click();
  const answer = 'revise';
  const conclusion = '人数と割合で順番が変わった。';
  await page.getByRole('radio', { name: catalog.answers[answer] }).check();
  await page.locator('#conclusion').fill(conclusion);
  await page.getByRole('button', { name: '調査カードを作る' }).click();
  const preview = page.locator('#card-preview');
  const citation = preview.getByText(/^独立行政法人統計センター SSDSE-A-2026（\d{4}-\d{2}-\d{2} 取得）$/);
  const hash = preview.getByText(/SHA-256 [0-9a-f]{12}…/);
  assert.ok(await citation.isVisible());
  assert.ok(await hash.isHidden());
  await preview.getByText('くわしい情報', { exact: true }).click();
  assert.ok(await hash.isVisible());
  const started = page.waitForEvent('download');
  await page.getByRole('button', { name: '端末に保存' }).click();
  const download = await started;
  const saved = JSON.parse(await readFile(await download.path(), 'utf8'));
  const q1 = api.get(new URL(endpoints.results.Q1, apiBase).href);
  assert.deepEqual(saved.card.results, [q1.variants[1].result, q1.variants[0].result]);
  assert.deepEqual(saved.card.sources, [await citation.textContent()]);
  assert.ok(saved.card.source_details.every(text => text.includes(q1.data_version[0].url)));
  assert.equal(saved.card.choices.answer, answer);
  assert.equal(saved.card.choices.explanation, catalog.answers[answer]);
  assert.equal(saved.card.choices.conclusion, conclusion);
  assert.equal(download.suggestedFilename(), 'data-detective-Q1-card.json');
  assert.equal((await context.cookies()).length, 0);
  await page.route('**/assets/lesson.json', route => route.abort());
  await page.reload();
  const loading = page.locator('#loading.status-error');
  await loading.waitFor();
  assert.equal(await loading.textContent(), 'データを読み込めませんでした。ページを開き直してみてください。直らないときは先生に伝えてください。');
  assert.deepEqual(unexpected, []);
  console.log(JSON.stringify({
    mount: mount.pathname, health: 'OK', http_paths: requested.size, api_schema_checks: api.size,
    font_paths: fontSources.size, custom_404_returns: missingPaths.length, source_rows: rows.length,
    card_download: download.suggestedFilename(),
  }));
} finally {
  await browser?.close();
  server.close();
}
