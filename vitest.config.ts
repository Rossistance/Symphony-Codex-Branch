import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      sqlite: 'node:sqlite'
    }
  },
  ssr: {
    external: ['node:sqlite', 'sqlite']
  },
  test: {
    server: {
      deps: {
        external: ['node:sqlite', 'sqlite']
      }
    }
  }
});
