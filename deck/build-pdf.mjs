import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const width = 1920;
const height = 1080;
const minimumFont = 24;
const viewport = { width, height };
const deckUrl = new URL('./index.html', import.meta.url);
const screensUrl = new URL('../submission/screens/', deckUrl);
const fontStylesUrl = new URL('../site/assets/fonts.css', deckUrl);
const fontsUrl = new URL('./fonts/', fontStylesUrl);
const out = new URL('./out/', deckUrl);
const pngDir = new URL('png/', out);
const report = {
  ok: false, pages: 0, overflow: 0, min_font_px: null, images_ok: false,
  external_requests: 0, pdf_pages: null, page_checks: [], external_urls: [], errors: [],
};

function isLocalResource(url) {
  if (url === deckUrl.href || url === fontStylesUrl.href) return true;
  return (url.startsWith(screensUrl.href) &&
    /^[A-Za-z0-9_-]+\.png$/.test(url.slice(screensUrl.href.length))) ||
    (url.startsWith(fontsUrl.href) &&
    /^noto-sans-jp-[a-z0-9-]+-wght-normal\.woff2$/.test(url.slice(fontsUrl.href.length)));
}

async function inspect(page) {
  return page.locator('main > section').evaluateAll(async (slides, { width, height }) => {
    await document.fonts.ready;
    return Promise.all(slides.map(async slide => {
      const frame = slide.getBoundingClientRect();
      let overflow = Math.max(0, slide.scrollWidth - width, slide.scrollHeight - height,
        Math.abs(frame.width - width), Math.abs(frame.height - height));
      let minFont = Infinity;
      const outliers = new Set();

      function checkBounds(rect, label) {
        const excess = Math.max(0, frame.left - rect.left, rect.right - frame.right,
          frame.top - rect.top, rect.bottom - frame.bottom);
        if (excess > 0.1) {
          overflow = Math.max(overflow, excess);
          outliers.add(label);
        }
      }

      for (const element of slide.querySelectorAll('*')) {
        for (const rect of element.getClientRects()) checkBounds(rect, element.localName);
      }
      const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent.trim()) continue;
        const style = getComputedStyle(node.parentElement);
        if (style.visibility === 'hidden') continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = [...range.getClientRects()];
        if (!rects.length) continue;
        minFont = Math.min(minFont, parseFloat(style.fontSize));
        for (const rect of rects) checkBounds(rect, node.textContent.trim().slice(0, 50));
      }

      const images = await Promise.all([...slide.querySelectorAll('img')].map(async img => {
        let decoded = false;
        try {
          await img.decode();
          decoded = img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
        } catch {
          // A broken file must be reported even when the browser can paint its alt text.
        }
        return { src: img.getAttribute('src'), ok: decoded };
      }));
      return {
        id: slide.id,
        overflow_px: Math.ceil(overflow),
        min_font_px: Number.isFinite(minFont) ? minFont : null,
        images,
        outliers: [...outliers],
      };
    }));
  }, viewport);
}

await mkdir(pngDir, { recursive: true });
let browser;
try {
  const executablePath = process.env.DETECTIVE_CHROMIUM;
  // Chromium otherwise blocks repository-relative web fonts on file: pages.
  browser = await chromium.launch({ executablePath, args: ['--allow-file-access-from-files'] });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const attempts = [];
  await context.route(/^(?!file:)/i, route => route.abort());
  const page = await context.newPage();
  page.on('request', request => {
    if (!isLocalResource(request.url())) attempts.push(request.url());
  });
  page.on('pageerror', error => report.errors.push(error.message));
  await page.addInitScript(() => {
    window.deckPolicyViolations = [];
    document.addEventListener('securitypolicyviolation', event => {
      window.deckPolicyViolations.push(event.blockedURI);
    });
  });

  await page.goto(deckUrl.href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const slides = page.locator('main > section');
  report.pages = await slides.count();
  if (!report.pages) throw new Error('資料に頁がありません。');

  // Repository-relative citations stay clickable in HTML. PDF links use public URLs.
  await page.locator('a[href]').evaluateAll(links => {
    for (const link of links) {
      if (link.protocol !== 'file:' || link.pathname === location.pathname) continue;
      link.dataset.printHref = link.getAttribute('href');
      link.removeAttribute('href');
    }
  });
  const pdf = await page.pdf({
    path: fileURLToPath(new URL('deck.pdf', out)),
    preferCSSPageSize: true,
    printBackground: true,
  });
  await page.locator('a[data-print-href]').evaluateAll(links => {
    for (const link of links) {
      link.setAttribute('href', link.dataset.printHref);
      delete link.dataset.printHref;
    }
  });
  const pdfText = pdf.toString('latin1');
  report.pdf_pages = [...pdfText.matchAll(/\/Type\s*\/Page\b/g)].length;
  const boxes = [...pdfText.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/g)];
  if (report.pdf_pages !== report.pages || boxes.length !== report.pages || boxes.some(
    ([, w, h]) => Number(w) !== width * 0.75 || Number(h) !== height * 0.75,
  )) report.errors.push('PDF の頁数または用紙寸法が資料と一致しません。');

  const generated = new Set();
  for (let index = 0; index < report.pages; index++) {
    const name = `${String(index + 1).padStart(2, '0')}.png`;
    const path = fileURLToPath(new URL(name, pngDir));
    await slides.nth(index).screenshot({ path, animations: 'disabled', scale: 'css' });
    generated.add(name);
    const png = await readFile(path);
    if (png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) {
      report.errors.push(`${name} の寸法が資料と一致しません。`);
    }
  }

  const screen = await inspect(page);
  await page.emulateMedia({ media: 'print' });
  const print = await inspect(page);
  report.page_checks = screen.map((entry, index) => ({ screen: entry, print: print[index] }));
  const layouts = [...screen, ...print];
  report.overflow = Math.max(...layouts.map(entry => entry.overflow_px));
  report.min_font_px = Math.min(...layouts.map(entry => entry.min_font_px ?? 0));
  report.images_ok = layouts.every(entry => entry.images.every(img => img.ok));
  attempts.push(...await page.evaluate(() => window.deckPolicyViolations));
  report.external_urls = [...new Set(attempts)];
  report.external_requests = attempts.length;

  report.ok = report.overflow === 0 && report.min_font_px >= minimumFont &&
    report.images_ok && report.external_requests === 0 && report.errors.length === 0;
  if (report.ok) {
    for (const name of await readdir(pngDir)) {
      if (/^\d{2,}\.png$/.test(name) && !generated.has(name)) await unlink(new URL(name, pngDir));
    }
  }
} catch (error) {
  report.ok = false;
  report.errors.push(String(error.message).split('\n')[0]);
} finally {
  await writeFile(new URL('check.json', out), JSON.stringify(report, null, 2) + '\n');
  await browser?.close();
}

const { ok, pages, overflow, min_font_px, images_ok, external_requests, errors } = report;
console.log(JSON.stringify({ ok, pages, overflow, min_font_px, images_ok, external_requests, errors }));
if (!report.ok) process.exitCode = 1;
