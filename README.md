# Siddharth’s portfolio

React 18 + Vite 6 + Tailwind CSS 3. The portfolio, learning path, services, animations, light/dark theme, and Python-backed chat are preserved. CopilotKit is deferred to the next step.

## Develop locally

Use Node.js 22 and npm:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. To use a local Python agent, copy `.env.example` to `.env` and set `VITE_ASSISTANT_API_URL=http://127.0.0.1:8000`. Restart Vite after changing it. The default is the existing Railway agent. Configure the Python backend’s `ALLOWED_ORIGINS` to include your local frontend origin (normally `http://localhost:5173`) and published domain.

`VITE_*` values are public and compiled into the browser bundle. Keep OpenAI and Resend keys in the Python backend, never here.

## Build and check

```sh
npm test
npm run build
npm run preview
# One-time browser installation, then desktop and mobile checks:
npx playwright install chromium
npm run test:e2e
```

Browser tests mock chat responses; they do not send questions to the live agent or OpenAI.

## GitHub Pages

GitHub Pages supports this app: Vite produces static HTML, JavaScript, CSS, and public assets in `dist/`. The workflow in `.github/workflows/pages.yml` installs dependencies, tests, builds, and publishes `dist/` when changes reach `main`.

In **Settings → Pages**, select **GitHub Actions** as the source. Optionally set the repository Actions variable `VITE_ASSISTANT_API_URL` to override the Railway URL at build time. `public/CNAME` preserves `whysidhu.me`; change or remove it if deploying without that custom domain.

One `index.html` loads the React app. React Router handles `/#/`, `/#/learning`, and `/#/services`, including direct visits, refreshes, and browser back/forward on GitHub Pages. The old `/learning.html` and `/services.html` URLs are removed; update bookmarks to the new hash routes. Relative asset paths support repository subpaths. GitHub Pages serves the frontend only; the Python API remains on Railway. A future CopilotKit integration will need a compatible backend/runtime.

## Edit the site

- `src/pages/`: React page content.
- `src/components/`: shared navigation, footer, introduction, timeline, and chat.
- `src/portfolio.css`: preserved custom design, responsive rules, and animation styles.
- `src/styles.css` and `tailwind.config.js`: Tailwind utilities and shared styles. Preflight is disabled to preserve the established design.
- `src/effects.js`: lifecycle-managed scroll reveals and presentation animations.
- `public/learning.json`: editable learning milestones, also published at `/learning.json` for the Python agent. Rebuild after edits.
- `public/assets/`: published video and other static assets.

The chat continues to POST `{ "question": "..." }` to `/chat` and read `{ "answer": "..." }`. Conversation exists only in React memory, persists across React page navigation, and resets on reload. The backend’s separate email follow-up feature is not added by this migration.
