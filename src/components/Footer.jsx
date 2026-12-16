import { Link } from 'react-router-dom';
export default function Footer({ page }) {
  return <footer className={`site-footer section-wrap ${page === 'home' ? '' : 'learning-footer'}`} id="contact">
    <Link className="wordmark" to={'/#top'}><span className="wordmark-dot" /> Siddharth</Link>
    <p>Made with curiosity. Updated as I learn.</p>
    {page === 'home' && <><span className="footer-private">CONTACT DETAILS NOT SHARED</span><Link className="back-top" to="/#top" aria-label="Back to top">↑</Link></>}
    <small>© 2026 · STUDENT PORTFOLIO</small>
  </footer>;
}
