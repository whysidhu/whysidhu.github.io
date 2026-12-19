# Siddharth’s portfolio

React 18 + Vite 6 + Tailwind CSS 3 + TanStack Query 5. The portfolio, learning path, services, animations, and light/dark theme are preserved. The chat widget is powered by CopilotKit: the browser talks to the CopilotKit Intelligence runtime (Python `copilotkit-intelligence-runtime`) mounted by the FastAPI backend in `qa-Agent-profile`, which proxies runs to the Microsoft Agent Framework agent over AG-UI. Server state (anonymous identity, learning plan, follow-up submissions) goes through TanStack Query (`src/query.js`).

## Chat identity

Each visitor gets a per-visitor anonymous identity: the frontend calls `POST /anon-identity` once, stores the HMAC-signed token in `localStorage`, and sends it as an `Authorization: Bearer` header on every runtime request. The backend verifies the signature and the Intelligence runtime scopes threads to that visitor, so anonymous visitors never see each other's chats. See the `qa-Agent-profile` README for the server-side setup (`CPK_INTELLIGENCE_API_KEY`, `ANON_IDENTITY_SECRET`).

## Chat widget pieces

- `src/components/AssistantWidget.jsx` — CopilotKit provider + `<CopilotChat>`; registers the `showTreasureHuntVideo` component tool (Components-as-Tools pattern). The agent passes the video-card description as a tool argument sourced from its knowledge (`About-me.md`), so nothing is hardcoded in the frontend.
- `src/components/suggestions.jsx` — suggestion pills docked above the composer.
- `src/components/FollowUpForm.jsx` — inline email follow-up, submitted through a TanStack mutation to `/follow-up`.
- `src/assistant-api.js` — endpoint URLs, deduped anonymous-identity fetch, 401 self-heal (stale tokens are replaced and the request retried once), follow-up mutation hook.
- `src/query.js` — the app-wide QueryClient; `src/pages/Learning.jsx` loads `/learning.json` through `useQuery`.
- The widget is lazy-loaded (`React.lazy`), so CopilotKit's markdown/mermaid dependencies never ride the first page load.

## Develop locally

Use Node.js 22 and npm:

```sh
npm ci
npm run dev
```

A convenience script `dev.sh` at the workspace root starts the Python backend and this frontend together (ports overridable via `BACKEND_PORT` / `FRONTEND_PORT`).

To use a local Python agent, copy `.env.example` to `.env` and set `VITE_ASSISTANT_API_URL=http://127.0.0.1:8000`. Restart Vite after changing it. The default is the existing Railway agent. `VITE_COPILOTKIT_RUNTIME_URL` optionally overrides the runtime endpoint (default derives from `VITE_ASSISTANT_API_URL` + `/api/copilotkit`). Configure the Python backend’s `ALLOWED_ORIGINS` to include your local frontend origin (normally `http://localhost:5173`) and published domain.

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

Browser tests mock the CopilotKit runtime endpoints; they do not send questions to the live agent or OpenAI.

## GitHub Pages

GitHub Pages supports this app: Vite produces static HTML, JavaScript, CSS, and public assets in `dist/`. The workflow in `.github/workflows/pages.yml` installs dependencies, tests, builds, and publishes `dist/` when changes reach `main`.

In **Settings → Pages**, select **GitHub Actions** as the source. Optionally set the repository Actions variable `VITE_ASSISTANT_API_URL` to override the Railway URL at build time. `public/CNAME` preserves `whysidhu.me`; change or remove it if deploying without that custom domain.

One source `index.html` loads the React app. React Router handles `/`, `/learning`, and `/services` with clean URLs. The build copies the same React entry into a route directory for every page and section in `src/routes.js` so GitHub Pages can serve direct visits and refreshes with HTTP 200. These are generated hosting files, not separately maintained HTML pages. A generated `404.html` also loads the app for unmatched URLs (with an HTTP 404 status).

GitHub Pages may redirect a direct visit to a trailing-slash URL; the app normalizes it back to `/learning` or `/services`. Previously shared `/#/learning` and `/#/services` links are converted to clean URLs. Section links also use clean paths: `/about`, `/interests`, `/projects`, `/direction`, `/learning/timeline`, `/services/offerings`, and `/services/contact-us`. Old anchor links (including encoded ones) are normalized to these paths. Assets use root-relative URLs for the `whysidhu.me` custom domain/user site; deploying under a repository subpath requires changing the base and router configuration.

GitHub Pages serves the frontend only; the Python API runs separately (Railway or another host). The chat widget streams through the CopilotKit runtime; unanswered questions surface an inline email form that posts to `/follow-up` with a UUID idempotency key. Failed sends show a retry (↻) button. Conversation lives in the per-visitor thread scope.

## Edit the site

- `src/pages/`: React page content.
- `src/components/`: shared navigation, footer, introduction, timeline, chat widget, suggestions, follow-up form.
- `src/portfolio.css`: preserved custom design, responsive rules, and animation styles.
- `src/copilot-theme.css`: CopilotKit v2 token remap so the chat matches the site theme.
- `src/styles.css` and `tailwind.config.js`: Tailwind utilities and shared styles. Preflight is disabled to preserve the established design.
- `src/effects.js`: lifecycle-managed scroll reveals and presentation animations.
- `src/assistant-api.js`, `src/query.js`, `src/followup-state.js`, `src/hooks/useFollowUpObserver.js`: chat plumbing (identity, TanStack Query, follow-up state, observer).
- `public/learning.json`: editable learning milestones, also published at `/learning.json` for the Python agent. Rebuild after edits.
- `public/assets/`: published static assets.