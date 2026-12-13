import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { include: ['test/raw/*.test.mjs'] },
});
