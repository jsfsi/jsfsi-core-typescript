import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    react(),
    dts({
      insertTypesEntry: true,
      entryRoot: '.',
      exclude: ['**/*.test.ts', '**/*.test.tsx', 'test/**', 'vite.config.ts', 'vitest.config.ts'],
    }),
  ],
  build: {
    minify: false,
    emptyOutDir: true,
    lib: {
      entry: {
        index: 'src/index.ts',
        firebase: 'src/firebase/index.ts',
      },
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'mjs' : 'cjs'}`,
    },
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'inversify',
        'react-router-dom',
        'react-hook-form',
        'dequal',
        '@jsfsi-core/ts-crossplatform',
        /^firebase(\/.*)?$/,
      ],
      // One output per format. Code that both entry points use (e.g. the auth failures) lands in
      // one shared chunk, so `instanceof` sees one class whichever entry it came from.
      output: [
        { format: 'es', globals: {}, chunkFileNames: 'shared-[hash].mjs' },
        { format: 'cjs', globals: {}, chunkFileNames: 'shared-[hash].cjs' },
      ],
    },
  },
});
