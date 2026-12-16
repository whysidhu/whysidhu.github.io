import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Services from './pages/Services';
import Learning from './pages/Learning';
import Header from './components/Header';
import Footer from './components/Footer';
import Intro from './components/Intro';
import Assistant from './components/Assistant';
import { initializeEffects } from './effects';
import './portfolio.css';
import './styles.css';

const metadata = {
  home: ['Siddharth — Student Portfolio', 'A student portfolio in progress: learning, creative work, and future directions.'],
  learning: ['Learning Path — Siddharth', 'A dated learning timeline through programming, Linux, networking, security, and cloud foundations.'],
  services: ['Services — Siddharth', 'Explore custom AI agents, hosting and deployment, website creation, and AI photo and video services.'],
};

function App() {
  const location = useLocation();
  const page = location.pathname === '/learning' ? 'learning' : location.pathname === '/services' ? 'services' : 'home';
  const firstVisit = useRef(true);
  useLayoutEffect(() => {
    document.body.className = page === 'home' ? '' : `${page}-page`;
    document.title = metadata[page][0];
    document.querySelector('meta[name="description"]').content = metadata[page][1];
    if (firstVisit.current && page === 'home' && !location.hash && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.remove('intro-done');
      document.documentElement.classList.add('intro-pending');
    }
    firstVisit.current = false;
    return initializeEffects();
  }, [page]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView();
        if (target.id === 'main') target.focus({ preventScroll: true });
      } else window.scrollTo({ top: 0, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [location]);
  return <>
    <Link className="skip-link" to={`${location.pathname}#main`}>Skip to content</Link>
    {page === 'home' && <Intro />}
    <Header page={page} />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/learning" element={<Learning />} />
      <Route path="/services" element={<Services />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <Footer page={page} />
    <Assistant page={page} />
  </>;
}

createRoot(document.getElementById('root')).render(<HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></HashRouter>);
