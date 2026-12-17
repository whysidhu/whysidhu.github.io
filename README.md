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

One source `index.html` loads the React app. React Router handles `/`, `/learning`, and `/services` with clean URLs. The build copies the same React entry into a route directory for every page and section in `src/routes.js` so GitHub Pages can serve direct visits and refreshes with HTTP 200. These are generated hosting files, not separately maintained HTML pages. A generated `404.html` also loads the app for unmatched URLs (with an HTTP 404 status).

GitHub Pages may redirect a direct visit to a trailing-slash URL; the app normalizes it back to `/learning` or `/services`. Previously shared `/#/learning` and `/#/services` links are converted to clean URLs. Section links also use clean paths: `/about`, `/interests`, `/projects`, `/direction`, `/learning/timeline`, `/services/offerings`, and `/services/contact-us`. Old anchor links (including encoded ones) are normalized to these paths. Assets use root-relative URLs for the `whysidhu.me` custom domain/user site; deploying under a repository subpath requires changing the base and router configuration.

GitHub Pages serves the frontend only; the Python API remains on Railway. A future CopilotKit integration will need a compatible backend/runtime.

## Edit the site

- `src/pages/`: React page content.
- `src/components/`: shared navigation, footer, introduction, timeline, and chat.
- `src/portfolio.css`: preserved custom design, responsive rules, and animation styles.
- `src/styles.css` and `tailwind.config.js`: Tailwind utilities and shared styles. Preflight is disabled to preserve the established design.
- `src/effects.js`: lifecycle-managed scroll reveals and presentation animations.
- `public/learning.json`: editable learning milestones, also published at `/learning.json` for the Python agent. Rebuild after edits.
- `public/assets/`: published video and other static assets.

The chat POSTs `{ "question": "..." }` to `/chat` and reads `answer` and `needs_email`. When an answer needs follow-up, the next submission sends the original question, visitor email, and a UUID idempotency key to `/follow-up`. Failed sends retain the question and reuse the key when retrying the same email. Conversation and pending follow-up exist only in React memory, persist across React page navigation, and reset on reload.
