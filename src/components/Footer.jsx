import { Link } from 'react-router-dom';
const Footer = ({ page }) => {
  return <footer className={`site-footer section-wrap ${page === 'home' ? '' : 'learning-footer'}`} id="contact">
    <Link className="wordmark" to={'/'}><span className="wordmark-dot" /> Siddharth</Link>
    <p>Made with curiosity. Updated as I learn.</p>
    {page === 'home' && <><span className="footer-private">CONTACT DETAILS NOT SHARED</span><Link className="back-top" to="/" aria-label="Back to top">↑</Link></>}
    <small>© 2026 · STUDENT PORTFOLIO</small>
  </footer>;
}

export default Footer;
