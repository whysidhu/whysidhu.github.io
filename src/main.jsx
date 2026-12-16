import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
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

const filename = window.location.pathname.split('/').pop();
const page = filename === 'learning.html' ? 'learning' : filename === 'services.html' ? 'services' : 'home';
document.body.className = page === 'home' ? '' : `${page}-page`;
if (page === 'home' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('intro-pending');
}

function App() {
  useEffect(initializeEffects, []);
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    {page === 'home' && <Intro />}
    <Header page={page} />
    {page === 'learning' ? <Learning /> : page === 'services' ? <Services /> : <Home />}
    <Footer page={page} />
    <Assistant page={page} />
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
