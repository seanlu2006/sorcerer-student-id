import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'playwright-report', 'test-results', 'src/fonts'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    languageOptions: { globals: globals.browser },
    rules: { 'no-console': 'error', eqeqeq: 'error' },
  },
  {
    files: ['scripts/**/*.mjs', '*.mjs', 'e2e/**/*.ts', '*.ts'],
    languageOptions: { globals: globals.node },
  },
);
