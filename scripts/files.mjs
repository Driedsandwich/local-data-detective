import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const pathFromRoot = (...parts) => resolve(root, ...parts);
export function write(relativePath, contents) {
  const path = pathFromRoot(relativePath);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
}
export const writeJSON = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
