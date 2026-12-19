import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './query.js';
import Home from './pages/Home';
import Services from './pages/Services';
import Learning from './pages/Learning';
import Header from './components/Header';
import Footer from './components/Footer';
import Intro from './components/Intro';
// The chat lives in its own chunk: CopilotKit's markdown/mermaid deps (~3 MB
// raw) only load when the visitor first opens the assistant.
const Assistant = lazy(() => import('./components/AssistantWidget.jsx'));
import { initializeEffects } from './effects';

import { routeDetails, normalizeLegacyUrl } from './routes';
import './portfolio.css';
import './styles.css';

// Upgrade old hash/encoded-anchor links and normalize Pages directory redirects.
const cleanPath = normalizeLegacyUrl(window.location.pathname, window.location.hash);
if (cleanPath !== window.location.pathname || window.location.hash) {
  window.history.replaceState(null, '', cleanPath + window.location.search);
}

const metadata = {
  home: ['Siddharth — Student Portfolio', 'A student portfolio in progress: learning, creative work, and future directions.'],
  learning: ['Learning Path — Siddharth', 'A dated learning timeline through programming, Linux, networking, security, and cloud foundations.'],
  services: ['Services — Siddharth', 'Explore custom AI agents, hosting and deployment, website creation, and AI photo and video services.'],
};

const App = () => {
  const location = useLocation();
  const { page = 'home', section } = routeDetails[location.pathname] || {};
  const firstVisit = useRef(true);
  const previousPage = useRef(null);
  useLayoutEffect(() => {
    const changedPage = previousPage.current !== page;
    previousPage.current = page;
    const scrollToDestination = () => {
      const target = document.getElementById(section);
      if (target) {
        target.scrollIntoView(changedPage ? { behavior: 'instant' } : undefined);
        if (target.id === 'main') target.focus({ preventScroll: true });
      } else window.scrollTo({ top: 0, behavior: 'instant' });
    };
    // Position a newly mounted page before its scroll tracker and first paint.
    if (changedPage) {
      document.body.className = page === 'home' ? '' : `${page}-page`;
      scrollToDestination();
      return;
    }
    const frame = requestAnimationFrame(scrollToDestination);
    return () => cancelAnimationFrame(frame);
  }, [location, page, section]);

  useLayoutEffect(() => {
    document.body.className = page === 'home' ? '' : `${page}-page`;
    document.title = metadata[page][0];
    document.querySelector('meta[name="description"]').content = metadata[page][1];
    if (firstVisit.current && page === 'home' && !section && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.remove('intro-done');
      document.documentElement.classList.add('intro-pending');
    }
    firstVisit.current = false;
    return initializeEffects();
  }, [page]);
  return <>
    <button className="skip-link" onClick={() => {
      const main = document.getElementById('main');
      main?.scrollIntoView();
      main?.focus({ preventScroll: true });
    }}>Skip to content</button>
    {page === 'home' && <Intro />}
    <Header page={page} />
    <Routes>
      {Object.entries(routeDetails).map(([path, details]) => <Route key={path} path={path} element={details.page === 'learning' ? <Learning /> : details.page === 'services' ? <Services /> : <Home />} />)}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <Footer page={page} />
    <Suspense fallback={null}>
      <Assistant page={page} />
    </Suspense>
  </>;
}

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></BrowserRouter>
  </QueryClientProvider>
);
