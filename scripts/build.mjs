import { readFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { build } from 'esbuild';
import { pathFromRoot, write, writeJSON } from './files.mjs';
import { documentOpenAPI } from './openapi.mjs';

const dataPath = 'data/processed/lesson.json';
const browserPath = 'site/assets/engine.js';
await build({
  absWorkingDir: pathFromRoot(), entryPoints: ['app/lesson.mjs'], outfile: browserPath,
  bundle: true, platform: 'browser', format: 'esm', target: 'es2022', minify: false,
  banner: { js: '// Generated from app/lesson.mjs by npm run build.' },
});

const engine = await import('../site/assets/engine.js');
if (process.argv.includes('--from-raw')) {
  const { collectSources, prepareSnapshot } = await import('./sources.mjs');
  const raw = collectSources();
  const snapshot = prepareSnapshot(raw);
  writeJSON('data/manifests/source-manifest.json', raw.manifest);
  writeJSON(dataPath, snapshot);
  console.log(JSON.stringify(snapshot.metrics, null, 2));
}
const snapshot = JSON.parse(readFileSync(pathFromRoot(dataPath), 'utf8'));
copyFileSync(pathFromRoot(dataPath), pathFromRoot('site/assets/lesson.json'));
const api = engine.apiIndex(snapshot);
writeJSON('site/api/v1/index.json', api);
writeJSON('site/api/v1/challenges.json', engine.listChallenges(snapshot));
for (const id of Object.keys(engine.questions)) {
  writeJSON(`site/api/v1/observations/${id}.json`, engine.getObservations(snapshot, id));
  writeJSON(`site/api/v1/results/${id}.json`, engine.allResults(snapshot, id));
}
writeJSON('site/openapi.json', documentOpenAPI(api));

const fontPackage = 'node_modules/@fontsource-variable/noto-sans-jp';
const fontDir = 'site/assets/fonts';
mkdirSync(pathFromRoot(fontDir), { recursive: true });
const css = readFileSync(pathFromRoot(fontPackage, 'index.css'), 'utf8');
for (const [, filename] of css.matchAll(/url\(\.\/files\/([^)]*)\)/g)) {
  copyFileSync(pathFromRoot(fontPackage, 'files', filename), pathFromRoot(fontDir, filename));
}
write('site/assets/fonts.css', css.replaceAll('./files/', './fonts/'));
copyFileSync(pathFromRoot(fontPackage, 'LICENSE'), pathFromRoot(fontDir, 'OFL.txt'));
copyFileSync(pathFromRoot('node_modules/papaparse/LICENSE'), pathFromRoot('site/assets/papaparse-LICENSE.txt'));
console.log(`生成済み: ${Object.keys(engine.questions).length}題 / ${Object.keys(documentOpenAPI(api).paths).length} APIファイル`);
