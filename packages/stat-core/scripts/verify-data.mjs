import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../data/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'));
for (const entry of manifest.files) {
  const bytes = readFileSync(new URL(entry.file, root));
  if (bytes.byteLength !== entry.bytes || createHash('sha256').update(bytes).digest('hex') !== entry.sha256) {
    throw new Error(`原本の検証に失敗: ${entry.file}`);
  }
  console.log(`OK ${entry.file} (${entry.bytes} bytes)`);
}
