import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function Header({ page }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('portfolio-theme') === 'light' ? 'light' : 'dark'; }
    catch { return 'dark'; }
  });
  const home = '/';
  useEffect(() => {
    document.documentElement.classList.toggle('theme-light', theme === 'light');
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#ffffff' : '#05080f';
    try { localStorage.setItem('portfolio-theme', theme); } catch { /* Storage is optional. */ }
  }, [theme]);
  useEffect(() => {
    const close = event => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, []);
  return <header className="site-header">
    <Link className="wordmark" to={`${home}#top`} aria-label="Siddharth’s portfolio home"><span className="wordmark-dot" /> Siddharth <span className="wordmark-caption">FIELD NOTES · 2026</span></Link>
    <button className="menu-toggle" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}><span /><span /></button>
    <nav className={`site-nav ${open ? 'is-open' : ''}`} id="site-nav" aria-label="Main navigation" onClick={event => { if (event.target.closest('a')) setOpen(false); }}>
      {['About', 'Interests', 'Projects', 'Direction'].map(label => <Link key={label} data-section={page === 'home' ? label.toLowerCase() : undefined} to={`${home}#${label.toLowerCase()}`}>{label}</Link>)}
      <Link to="/learning" aria-current={page === 'learning' ? 'page' : undefined}>Learning path</Link>
      <Link to="/services" aria-current={page === 'services' ? 'page' : undefined}>Services</Link>
      <button className="theme-toggle" type="button" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} aria-pressed={theme === 'light'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}><span className="theme-icon" aria-hidden="true">☼</span><span className="theme-label">{theme === 'light' ? 'Dark' : 'Light'}</span></button>
      <Link className="nav-cta" to={'/services#contact-us'}>Contact us <span aria-hidden="true">↗</span></Link>
    </nav>
  </header>;
}
