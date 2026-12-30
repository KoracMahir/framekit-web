import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@framekit/fixtures': path.resolve(__dirname, 'packages/fixtures/src/index.ts'),
      '@framekit/contracts': path.resolve(__dirname, 'packages/contracts/src/index.ts'),
      '@framekit/domain': path.resolve(__dirname, 'packages/domain/src/index.ts'),
      '@framekit/renderer': path.resolve(__dirname, 'packages/renderer/src/index.ts'),
      '@framekit/services': path.resolve(__dirname, 'packages/services/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
    include: ['packages/**/*.test.ts', 'apps/**/*.test.ts'],
  },
});