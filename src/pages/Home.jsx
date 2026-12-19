import { Link } from 'react-router-dom';

const Home = () => {
  return (<main id="main" tabIndex={-1}>
      <section className="hero section-wrap" id="top" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="hero-intro-panel">
            <p className="eyebrow"><span className="status-dot"></span> CLASS 12 · MPC · SRI CHAITANYA</p>
            <p className="hero-intro">A student exploring the space between code, cloud, security, and storytelling. This is a snapshot of what I’m learning and where I hope to go.</p>
          </div>
          <h1 id="hero-title">Curious by<br /><span className="serif-accent">nature.</span> Building<br />my next chapter.</h1>
          <div className="hero-outro">
            <div className="hero-actions"><Link className="button button-primary" to="/projects">Explore my work <span aria-hidden="true">↓</span></Link><Link className="button button-secondary" to="/learning">Learning path <span aria-hidden="true">↗</span></Link><Link className="text-link" to="/about">A little about me <span aria-hidden="true">↘</span></Link></div>
            <p className="hero-footnote"><span className="tiny-star">✳</span> A work in progress, by design.</p>
          </div>
        </div>
        <Link className="hero-feature" to="/projects" aria-label="View featured project: Treasure hunt AI video">
          <div className="hero-feature-art"><span className="feature-index">01 — CREATIVE PROJECT</span><div className="feature-orbit"><span>TH</span></div><span className="feature-state">IN PROGRESS <b>↗</b></span></div>
          <div className="hero-feature-caption"><span>FEATURED / 01</span><span>VIDEO · STORY</span></div>
          <strong>Treasure hunt<br /><em>AI video</em></strong>
          <span className="feature-link">VIEW PROJECT <span aria-hidden="true">↗</span></span>
        </Link>
        <div className="hero-image" role="img" aria-label="Atmospheric fixed image for the hero section"></div>
        <div className="hero-image-veil" aria-hidden="true"></div>
        <span className="hero-image-corner hero-image-corner-tl" aria-hidden="true"></span>
        <span className="hero-image-corner hero-image-corner-tr" aria-hidden="true"></span>
        <span className="hero-image-corner hero-image-corner-bl" aria-hidden="true"></span>
        <span className="hero-image-corner hero-image-corner-br" aria-hidden="true"></span>
        <div className="hero-backdrop-letter" aria-hidden="true">S</div>
        <div className="hero-meta"><span>PORTFOLIO / 01</span><span>SCROLL TO EXPLORE <span className="scroll-line"></span></span><span>EST. 2026</span></div>
      </section>

      <section className="intro-band" id="about">
        <div className="section-wrap intro-grid">
          <p className="eyebrow section-number">01 / INTRODUCTION</p>
          <div><h2>Still learning.<br /><span className="serif-accent">Already curious.</span></h2><p className="body-copy">I’m a Class 12 MPC student at Sri Chaitanya. I’m drawn to how technology works behind the scenes—from the systems that power the cloud to the stories we tell on screen. I have basic familiarity with Python and am at the beginning of my programming journey.</p><p className="body-copy muted-copy">Outside the classroom, I enjoy filmmaking and storytelling, and I’ve practised Taekwondo since childhood. I’m using this space to share what I explore as it grows into real work.</p></div>
          <div className="about-card glass-card"><span className="card-kicker">CURRENTLY</span><strong>Learning how<br />things connect.</strong><div className="card-rule"></div><span className="card-note">Maths · Physics · Chemistry<br />Class 12 student</span><span className="card-spark">✳</span></div>
        </div>
      </section>

      <section className="section-wrap interests-section" id="interests">
        <div className="section-heading"><div><p className="eyebrow section-number">02 / AREAS OF CURIOSITY</p><h2>Things I’m <span className="serif-accent">drawn to.</span></h2></div><p className="heading-note">Interests are starting points.<br />The learning comes next.</p></div>
        <div className="interest-grid">
          <article className="interest-card glass-card"><span className="interest-no">01</span><span className="interest-icon">⌘</span><h3>Computer science</h3><p>Understanding how software works and how ideas become useful tools.</p><span className="interest-tag">FOUNDATIONS</span></article>
          <article className="interest-card glass-card"><span className="interest-no">02</span><span className="interest-icon">⌁</span><h3>Cloud &amp; security</h3><p>Exploring Linux, cloud computing, and the fundamentals of keeping systems safe.</p><span className="interest-tag">EXPLORING</span></article>
          <article className="interest-card glass-card"><span className="interest-no">03</span><span className="interest-icon">◉</span><h3>Film &amp; story</h3><p>Scenes, sound, pacing, and the small choices that make a story land.</p><span className="interest-tag">CREATIVE PRACTICE</span></article>
          <article className="interest-card glass-card"><span className="interest-no">04</span><span className="interest-icon">↗</span><h3>Learning abroad</h3><p>Considering postgraduate study overseas after a BTech in India. Australia is one possibility.</p><span className="interest-tag">FUTURE POSSIBILITY</span></article>
        </div>
        <div className="skill-note"><span className="note-icon">i</span><p><strong>Where I’m starting:</strong> I have basic familiarity with Python, but I haven’t written programs yet. C++, cybersecurity, and cloud platforms are areas I’m interested in learning. I’ll add evidence as I build it.</p></div>
      </section>

      <section className="projects-section" id="projects">
        <div className="section-wrap">
          <div className="section-heading"><div><p className="eyebrow section-number">03 / PROJECT LOG</p><h2>Making things<br /><span className="serif-accent">take shape.</span></h2></div><p className="heading-note">The first project is underway.<br />More will follow.</p></div>
          <article className="project-card">
            <div className="project-visual"><iframe className="project-video" src="https://www.youtube-nocookie.com/embed/gPYyy37RvVI" title="Treasure hunt AI video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin"></iframe><div className="project-stamp">PERSONAL<br />CREATIVE WORK</div></div>
            <div className="project-details"><div className="project-meta"><span>CREATIVE PROJECT</span><span className="project-status"><span className="status-dot"></span> IN PROGRESS</span></div><h3>Treasure hunt<br /><span className="serif-accent">AI video</span></h3><p>A treasure hunt story brought to life as a video. Watch the current cut here; the project can grow with notes on the story, process, and next version.</p><div className="project-fields"><div><span>FORMAT</span><strong>Video / story</strong></div><div><span>MY ROLE</span><strong>To be documented</strong></div></div><div className="project-bottom"><span>Reflection comes with the next draft.</span><span className="project-arrow" aria-hidden="true">↗</span></div></div>
          </article>
          <p className="project-caption"><span className="tiny-star">✳</span> No tools, roles, or outcomes assumed. I’ll add them when they’re confirmed.</p>
        </div>
      </section>

      <section className="section-wrap direction-section" id="direction">
        <div className="section-heading"><div><p className="eyebrow section-number">04 / THE LONG VIEW</p><h2>A direction, <span className="serif-accent">not a script.</span></h2></div><p className="heading-note">Plans can change.<br />Curiosity stays.</p></div>
        <div className="timeline">
          <article className="timeline-item"><span className="timeline-marker">01</span><div><span className="timeline-label">RIGHT NOW</span><h3>Build the foundations</h3><p>Start with programming fundamentals; explore Linux, networking, security, and introductory cloud learning. Keep making room for creative projects.</p></div><span className="timeline-aside">CLASS 12</span></article>
          <article className="timeline-item"><span className="timeline-marker">02</span><div><span className="timeline-label">NEXT CHAPTER</span><h3>BTech in India</h3><p>Study technology in depth, get hands-on, and learn which parts of the field feel most meaningful.</p></div><span className="timeline-aside">AIM</span></article>
          <article className="timeline-item"><span className="timeline-marker">03</span><div><span className="timeline-label">AFTER THAT</span><h3>Keep postgraduate options open</h3><p>Consider an MSc or MTech abroad. Australia and Deakin University are possibilities to research, not a final decision.</p></div><span className="timeline-aside">EXPLORING</span></article>
        </div>
        <div className="future-note glass-card"><span className="future-symbol">↗</span><p>Cloud security engineering is one career path I’m curious about. I admire Amazon and Microsoft, and Seattle interests me as a possible long-term destination. These are ambitions, not promises; I expect my plans to evolve as I learn.</p><span className="future-caption">A LONG-TERM POSSIBILITY</span></div>
      </section>

      <section className="next-section">
        <div className="section-wrap next-inner"><div><p className="eyebrow">05 / WHAT’S NEXT</p><h2>Small steps.<br /><span className="serif-accent">Real progress.</span></h2></div><div className="next-list"><p><span>01</span> Write a first small Python program.</p><p><span>02</span> Explore Linux, networking, and security basics.</p><p><span>03</span> Develop the treasure-hunt video into a shareable draft.</p><p><span>04</span> Research future study options over time.</p></div></div>
      </section>
    </main>);
}

export default Home;
