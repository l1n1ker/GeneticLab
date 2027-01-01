/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    slowTestThreshold: 3000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/domain/**', 'src/inspector3d/helix.ts'],
      exclude: ['**/*.test.*', 'src/domain/data/**'],
      thresholds: { lines: 70, functions: 70, branches: 65, statements: 70 },
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'domain',
          include: [
            'src/domain/**/*.test.ts',
            'src/inspector3d/**/*.test.ts',
            'src/test/**/*.test.ts',
          ],
          environment: 'node',
          testTimeout: 5000,
        },
      },
      {
        extends: true,
        test: {
          name: 'ui',
          include: [
            'src/App*.test.tsx',
            'src/workspace/**/*.test.ts',
            'src/workspace/**/*.test.tsx',
            'src/inspector3d/**/*.test.tsx',
          ],
          environment: 'jsdom',
          testTimeout: 40000,
        },
      },
    ],
  },
});
