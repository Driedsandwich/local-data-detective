import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { include: ['packages/stat-core/test/**/*.test.ts', 'test/*.test.mjs'] },
});
