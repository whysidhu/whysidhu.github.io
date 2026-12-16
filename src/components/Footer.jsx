export default function Footer({ page }) {
  return <footer className={`site-footer section-wrap ${page === 'home' ? '' : 'learning-footer'}`} id="contact">
    <a className="wordmark" href={page === 'home' ? '#top' : './index.html#top'}><span className="wordmark-dot" /> Siddharth</a>
    <p>Made with curiosity. Updated as I learn.</p>
    {page === 'home' && <><span className="footer-private">CONTACT DETAILS NOT SHARED</span><a className="back-top" href="#top" aria-label="Back to top">↑</a></>}
    <small>© 2026 · STUDENT PORTFOLIO</small>
  </footer>;
}
