import { defineConfig } from 'vitest/config';

export default defineConfig({
  // 相對路徑，放在任何子目錄都能開
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'] },
});
