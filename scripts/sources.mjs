import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { loadSSDSE, lessonQueries, questions } from "../site/assets/engine.js";
import { pathFromRoot } from './files.mjs';

const rawDirectory = 'packages/stat-core/data';
const readJSON = path => JSON.parse(readFileSync(pathFromRoot(path), 'utf8'));

export function collectSources() {
  const pinned = readJSON(`${rawDirectory}/manifest.json`);
  const fetched = readJSON(`${rawDirectory}/retrieval.json`);
  const inputs = {};
  const files = pinned.files.map(entry => {
    const bytes = readFileSync(pathFromRoot(rawDirectory, entry.file));
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    if (sha256 !== entry.sha256 || bytes.length !== entry.bytes) throw new Error(`原本が不一致: ${entry.file}`);
    if (entry.file.endsWith('.csv')) {
      const kind = entry.file.charAt(6);
      inputs[kind] = new TextDecoder('shift_jis', { fatal: true }).decode(bytes);
    }
    const receipt = fetched[entry.file];
    if (receipt && (receipt.sha256 !== sha256 || receipt.bytes !== bytes.length ||
      !Number.isFinite(Date.parse(receipt.retrieved_at)))) throw new Error(`取得記録が不一致: ${entry.file}`);
    return {
      ...entry,
      retrieved_at: receipt?.retrieved_at ?? entry.retrieved_at,
      original_retrieved_at: entry.retrieved_at,
    };
  });
  const licenses = [
    { url: 'https://www.nstac.go.jp/use/literacy/ssdse/', quote: '本コンテンツを利用する際は、出典を記載してください。' },
    { url: 'https://www.nstac.go.jp/info/site-policy/', quote: '編集・加工等を行ったことを記載してください。' },
  ];
  const data_version = ['A', 'B'].map(kind => {
    const file = files.find(file => file.file === `SSDSE-${kind}-2026.csv`);
    return {
      id: `SSDSE-${kind}-2026`, kind, url: file.url, retrieved_at: file.retrieved_at, sha256_prefix: file.sha256.slice(0, 12),
    };
  });
  return {
    inputs,
    manifest: { publisher: '独立行政法人統計センター', files, licenses },
    data_version,
  };
}

function getRefs(query) {
  const pair = query.type === 'period'
    ? [query.left.start, query.left.end, query.right.start, query.right.end]
    : [query.left, query.right].filter(Boolean);
  return pair.flatMap(ref => [
    ref,
    ...(ref.denominator ? [{
      item_code: ref.denominator.item_code,
      area_code: ref.denominator.area_code ?? ref.area_code,
      year: ref.denominator.year ?? ref.year,
    }] : []),
  ]);
}

export function prepareSnapshot({ inputs, data_version }) {
  const datasets = {};
  const metrics = {};
  for (const kind of ['A', 'B']) {
    const dataset = loadSSDSE(inputs[kind], kind);
    const refs = Object.entries(questions).filter(([, q]) => q.kind === kind)
      .flatMap(([id]) => lessonQueries(id, dataset).flatMap(getRefs));
    const codes = [...new Set(refs.map(ref => ref.item_code))].sort();
    const items = Object.fromEntries(codes.map(code => [code, dataset.items[code]]));
    const rows = dataset.rows.flatMap(row => {
      const selected = refs.filter(ref => row.area_code === ref.area_code &&
        (kind === 'A' ? items[ref.item_code].year : row.year) === ref.year);
      if (!selected.length) return [];
      const selectedCodes = [...new Set(selected.map(ref => ref.item_code))].sort();
      return [{
        ...row,
        values: Object.fromEntries(selectedCodes.map(code => [code, row.values[code]])),
        raw: Object.fromEntries(selectedCodes.map(code => [code, row.raw[code]])),
      }];
    });
    datasets[kind] = { ...dataset, items, rows };
    const metadata_rows = dataset.rows[0].source_row - 1;
    metrics[kind] = {
      source_data_rows: dataset.rows.length,
      metadata_rows,
      source_rows_including_headers: dataset.rows.length + metadata_rows,
      source_columns: inputs[kind].split(/\r?\n/, 1)[0].split(',').length,
      source_statistical_items: Object.keys(dataset.items).length,
      core_supported_items: Object.values(dataset.items).filter(item => item.supported).length,
      used_series: codes,
      distributed_rows: rows.length,
      distributed_observations: rows.reduce((sum, row) => sum + Object.keys(row.values).length, 0),
      source_area_count: new Set(dataset.rows.map(row => row.area_code)).size,
      source_years: [...new Set(kind === 'A' ? Object.values(dataset.items).map(item => item.year)
        : dataset.rows.map(row => row.year))].sort((a, b) => a - b),
    };
  }
  return { data_version, metrics, datasets };
}
