import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { routeDetails } from './src/routes.js';
import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/',
  plugins: [react(), {
    name: 'github-pages-react-routes',
    async writeBundle(options) {
      const output = resolve(options.dir);
      // Every URL loads the same React app; there are no separate page sources.
      for (const route of Object.keys(routeDetails).filter(path => path !== '/').map(path => path.slice(1))) {
        await mkdir(resolve(output, route), { recursive: true });
        await copyFile(resolve(output, 'index.html'), resolve(output, route, 'index.html'));
      }
      await copyFile(resolve(output, 'index.html'), resolve(output, '404.html'));
    },
  }],
});
