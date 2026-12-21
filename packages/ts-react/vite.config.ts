import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    react(),
    dts({
      insertTypesEntry: true,
    }),
  ],
  build: {
    emptyOutDir: true,
    lib: {
      entry: {
        index: 'src/index.ts',
        firebase: 'src/firebase/index.ts',
      },
      formats: ['es', 'cjs'],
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
      output: {
        globals: {},
      },
    },
  },
});
