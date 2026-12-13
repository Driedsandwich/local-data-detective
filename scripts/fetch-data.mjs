import { createHash } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../packages/stat-core/data/', import.meta.url);
const records = new URL('./retrieval.json', root);
const manifest = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'));
const history = existsSync(records) ? JSON.parse(readFileSync(records, 'utf8')) : {};
const files = manifest.files.filter(({ file }) => /\.(csv|pdf)$/.test(file));
let failures = 0;
for (const entry of files) {
  try {
    const file = new URL(entry.file, root);
    const bytes = execFileSync('curl', ['--silent', '--show-error', '--fail', '--location',
      '--retry', '2', '--connect-timeout', '10', '--max-time', '50', entry.url], { maxBuffer: 8_000_000 });
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    if (bytes.length !== entry.bytes || sha256 !== entry.sha256) throw new Error('元の記録とサイズまたはSHA-256が一致しません');
    const incoming = new URL(entry.file + '.incoming', root);
    writeFileSync(incoming, bytes);
    renameSync(incoming, file);
    history[entry.file] = { retrieved_at: new Date().toISOString(), bytes: bytes.length, sha256 };
    console.log(`OK ${entry.file} ${sha256}`);
  } catch (error) {
    failures++;
    console.error(`FAIL ${entry.file}: ${error.message}`);
  }
}
writeFileSync(records, JSON.stringify(history, null, 2) + '\n');
if (failures) process.exitCode = 1;
