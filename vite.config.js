import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { routeDetails } from './src/routes.js';
import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

// The @copilotkit/react-core v2 bundle side-effect imports its own Tailwind-4-style
// CSS, which the project's Tailwind 3 PostCSS pipeline rejects (@layer without
// @tailwind directives). Neutralize that internal import; main.jsx injects the
// stylesheet raw via a ?raw import instead.
const copilotKitSidecarCssNoop = {
  name: 'copilotkit-sidecar-css-noop',
  enforce: 'pre',
  resolveId(source, importer) {
    // Any CSS side-effect import originating inside node_modules (e.g. the v2
    // entry's `import "./index.css"`) bypasses the project PostCSS pipeline;
    // app code in src/ still imports it via ?raw.
    if (/\.css(\?|$)/.test(source) && importer && importer.includes('node_modules')) {
      return '\0copilotkit-empty-css';
    }
    return null;
  },
  load(id) {
    if (id === '\0copilotkit-empty-css') return 'export default ""';
    return null;
  },
};

export default defineConfig({
  base: '/',
  plugins: [copilotKitSidecarCssNoop, react(), {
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
