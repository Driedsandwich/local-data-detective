import { readFileSync } from 'node:fs';
import Papa from 'papaparse';
import { expect, it } from 'vitest';
import { collectSources, prepareSnapshot } from '../../scripts/sources.mjs';
import { loadSSDSE, observe } from '../../packages/stat-core/src/index.ts';

const originals = collectSources();
const prepared = prepareSnapshot(originals);
const shipped = JSON.parse(readFileSync(new URL('../../data/processed/lesson.json', import.meta.url), 'utf8'));
const pinned = JSON.parse(readFileSync(new URL('../../packages/stat-core/data/manifest.json', import.meta.url), 'utf8'));
const published = JSON.parse(readFileSync(new URL('../../data/manifests/source-manifest.json', import.meta.url), 'utf8'));

it.each(['A', 'B'])('%s: 原本の行と列を別に数え、台本の出力と一致を調べる', kind => {
  const rows = Papa.parse(originals.inputs[kind], { skipEmptyLines: 'greedy' }).data;
  const metrics = shipped.metrics[kind];
  expect(rows.length).toBe(metrics.source_rows_including_headers);
  expect(rows.length - metrics.metadata_rows).toBe(metrics.source_data_rows);
  expect(rows.every(row => row.length === metrics.source_columns)).toBe(true);
  expect(rows[0].length - 3).toBe(metrics.source_statistical_items);
  expect(prepared.metrics[kind]).toEqual(metrics);
});

it('加工済みデータの全観測値・生文字列・出典行を原本から再現できる', () => {
  expect(prepared.datasets).toEqual(shipped.datasets);
  for (const [kind, dataset] of Object.entries(shipped.datasets)) {
    const source = loadSSDSE(originals.inputs[kind], kind);
    for (const row of dataset.rows) {
      for (const [code, value] of Object.entries(row.values)) {
        const fromSource = observe(source, row.area_code, code, row.year ?? undefined);
        expect(fromSource).toMatchObject({ value, raw: row.raw[code], evidence: { source_row: row.source_row } });
      }
    }
  }
});

it('取得した全資料のハッシュとサイズ、配布済みマニフェストの版を確認', () => {
  expect(published.files).toHaveLength(6);
  for (const file of published.files) {
    const original = pinned.files.find(entry => entry.file === file.file);
    expect(file).toMatchObject({ bytes: original.bytes, sha256: original.sha256, url: original.url });
    expect(originals.manifest.files.find(entry => entry.file === file.file).sha256).toBe(file.sha256);
    expect(Number.isFinite(Date.parse(file.retrieved_at))).toBe(true);
  }
});
