import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        learning: resolve(import.meta.dirname, 'learning.html'),
        services: resolve(import.meta.dirname, 'services.html'),
      },
    },
  },
});
