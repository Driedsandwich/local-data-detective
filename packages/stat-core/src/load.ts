import Papa from 'papaparse';
import type { Dataset, DataRow, Item, Kind, Observation } from './types.js';

const metadata: Record<string, Pick<Item, 'unit' | 'population' | 'year_label'>> = {
  A1101: { unit: '人', population: 'residents', year_label: '年' },
  A1301: { unit: '人', population: 'residents', year_label: '年' },
  A1302: { unit: '人', population: 'residents', year_label: '年' },
  A1303: { unit: '人', population: 'residents', year_label: '年' },
  E2101: { unit: '校', population: 'schools', year_label: '年度' },
  E2501: { unit: '人', population: 'school_pupils', year_label: '年度' },
};
export function loadSSDSE(csvText: string, kind: Kind): Dataset {
  if (kind !== 'A' && kind !== 'B') throw new Error('kind は A または B');
  const text = csvText.replace(/^\uFEFF/, '');
  const records: { cells: string[]; line: number }[] = [];
  let cursor = 0;
  let line = 1;
  Papa.parse<string[]>(text, {
    skipEmptyLines: false, delimiter: ',', dynamicTyping: false,
    step(result) {
      if (result.errors.length) throw new Error(`CSV解析エラー: ${result.errors[0]!.message}`);
      const raw = text.slice(cursor, result.meta.cursor);
      records.push({ cells: result.data, line });
      line += (raw.match(/\r\n|\r|\n/g) ?? []).length;
      cursor = result.meta.cursor;
    },
  });
  const headerCount = kind === 'A' ? 3 : 2;
  const codes = records[0]?.cells;
  const names = records[headerCount - 1]?.cells;
  if (!codes || !names || !new RegExp(`^SSDSE-${kind}-\\d{4}$`).test(codes[0] ?? '')) {
    throw new Error('SSDSE の版・種類・見出しが不正');
  }
  if (codes[1] !== (kind === 'A' ? 'Prefecture' : 'Code') ||
      codes[2] !== (kind === 'A' ? 'Municipality' : 'Prefecture') ||
      names[0] !== (kind === 'A' ? '地域コード' : '年度') ||
      names.length !== codes.length || codes.length < 4 || new Set(codes).size !== codes.length) {
    throw new Error('SSDSE の見出しが不正');
  }
  if (kind === 'A' && records[1]!.cells.length !== codes.length) throw new Error('項目年次の列数が不正');
  const dataset_version = codes[0]!;
  const definition_source = `https://www.nstac.go.jp/files/kaisetsu-${kind}-${dataset_version.slice(-4)}.pdf`;
  const items: Record<string, Item> = {};
  for (let i = 3; i < codes.length; i++) {
    const code = codes[i]!;
    if (!/^[A-Z]\d{4}(\d{2})?$/.test(code) || !names[i]?.trim()) throw new Error('項目コード・名称が不正');
    const year = kind === 'A' ? parseYear(records[1]!.cells[i]!) : 'row';
    // Definitions are verified only for the supplied 2026 edition and six requested items.
    const meta = dataset_version.endsWith('-2026') ? metadata[code] : undefined;
    items[code] = { code, name: names[i]!, year, definition_source, supported: !!meta,
      ...(meta ?? { unit: null, population: 'unknown', year_label: '未確認' }) };
  }
  const rows: DataRow[] = [];
  const keys = new Set<string>();
  for (const { cells, line: source_row } of records.slice(headerCount)) {
    if (cells.length === 1 && cells[0]!.trim() === '') continue;
    if (cells.length !== codes.length) throw new Error(`${source_row}行目の列数が不正`);
    const area_code = cells[kind === 'A' ? 0 : 1]!;
    if (!/^R\d{5}$/.test(area_code)) throw new Error(`${source_row}行目の地域コードが不正`);
    const year = kind === 'B' ? parseYear(cells[0]!) : null;
    const key = `${area_code}:${year}`;
    if (keys.has(key)) throw new Error(`重複行: ${key}`);
    keys.add(key);
    const values: DataRow['values'] = {};
    const raw: DataRow['raw'] = {};
    for (let i = 3; i < codes.length; i++) {
      const code = codes[i]!;
      raw[code] = cells[i]!;
      values[code] = parseNumber(cells[i]!);
    }
    rows.push({ area_code, year, source_row, values, raw,
      prefecture: cells[kind === 'A' ? 1 : 2]!, municipality: kind === 'A' ? cells[2]! : null });
  }
  return { dataset_version, kind, source_url: `https://www.nstac.go.jp/files/${dataset_version}.csv`, items, rows };
}
function parseYear(raw: string): number {
  if (!/^\d{4}$/.test(raw)) throw new Error(`観測年が不正: ${raw}`);
  return Number(raw);
}
function parseNumber(raw: string): number | null {
  const s = raw.trim();
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s)) return null;
  const n = Number(s.replaceAll(',', ''));
  return Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER ? n : null;
}
export function observe(ds: Dataset, area_code: string, item_code: string, year?: number): Observation {
  if (year !== undefined && (!Number.isInteger(year) || year < 1000 || year > 9999)) throw new Error('年は4桁の整数');
  const item = ds.items[item_code];
  const candidates = ds.rows.filter(r => r.area_code === area_code &&
    (year === undefined || (ds.kind === 'A' ? item?.year === year : r.year === year)));
  const row = item && candidates.length === 1 ? candidates[0]! : null;
  const actualYear = ds.kind === 'A' && typeof item?.year === 'number' ? item.year : row?.year ?? year ?? null;
  const value = row?.values[item_code] ?? null;
  const status = !item || candidates.length === 0 ? 'not_found' : candidates.length > 1 ? 'ambiguous' : value === null ? 'missing' : 'ok';
  return {
    value, raw: row?.raw[item_code] ?? null, name: item?.name ?? null, status,
    reasons: status === 'ok' ? [] : [{ code: status, message: status === 'ambiguous' ? '複数年があります。観測年を指定してください。' : status === 'missing' ? '数値ではないセルです。0には置き換えません。' : '指定した地域・項目・年の観測値がありません。' }],
    evidence: { dataset_version: ds.dataset_version, kind: ds.kind, area_code, item_code,
      year: actualYear, year_label: item?.year_label ?? '未確認', unit: item?.unit ?? null,
      source_row: row?.source_row ?? null, source_url: ds.source_url,
      definition_source: item?.definition_source ?? '',
      original_source: item?.population === 'residents' ?
        (ds.kind === 'A' || (actualYear !== null && actualYear % 5 === 0) ? '総務省統計局「国勢調査報告」' : '総務省統計局「人口推計」') :
        item?.supported ? '文部科学省「学校基本調査報告書」' : '未確認',
    },
  };
}
