import { Link } from 'react-router-dom';

const Services = () => {
  return (<main className="services-main section-wrap" id="main" tabIndex={-1}>
      <p className="services-breadcrumb"><Link to="/">HOME</Link><span aria-hidden="true">/</span> SERVICES</p>
      <section className="services-hero" aria-labelledby="services-title">
        <div className="services-heading">
          <p className="eyebrow"><span className="status-dot"></span> IDEAS, BUILT WITH CARE</p>
          <h1 id="services-title">Practical help for<br /><span className="serif-accent">your next idea.</span></h1>
          <p className="services-intro">From useful AI tools to visual stories, explore services for turning a project idea into something people can use or see.</p>
          <Link className="button button-primary services-jump" to="/services/offerings">Explore services <span aria-hidden="true">↓</span></Link>
        </div>
        <aside className="services-overview glass-card" aria-label="Services overview">
          <span className="services-overview-kicker">FOUR WAYS TO BUILD</span>
          <strong>Plan it.<br />Make it.<br /><span className="serif-accent">Bring it to life.</span></strong>
          <span className="services-overview-note">Every project starts with a conversation about its goals and scope.</span>
        </aside>
      </section>

      <section className="services-offerings" id="offerings" aria-labelledby="offerings-title">
        <div className="services-section-heading">
          <div><p className="eyebrow">01 / WHAT WE CAN HELP WITH</p><h2 id="offerings-title">Services that fit<br /><span className="serif-accent">the project.</span></h2></div>
          <p className="services-scope-note">Scope and pricing are discussed for each project, based on its requirements and the work involved.</p>
        </div>
        <div className="services-grid">
          <article className="service-card glass-card"><span className="service-number">01</span><span className="service-icon" aria-hidden="true">⌘</span><p className="service-label">AI · AUTOMATION</p><h3>Custom AI agents</h3><p>For clients who need more automation, I develop custom AI agents for specific tasks and workflows. I can help plan what the agent should do, build it for the use case, and prepare it for hosting and deployment.</p><span className="service-tag">PLAN · BUILD · REFINE</span></article>
          <article className="service-card glass-card"><span className="service-number">02</span><span className="service-icon" aria-hidden="true">↗</span><p className="service-label">CLOUD · DELIVERY</p><h3>Hosting &amp; deployment</h3><p>I help prepare apps for launch, configure deployment, and host them on a suitable platform so they can be made available to users.</p><span className="service-tag">CONFIGURE · DEPLOY</span></article>
          <article className="service-card glass-card"><span className="service-number">03</span><span className="service-icon" aria-hidden="true">▤</span><p className="service-label">DESIGN · DEVELOPMENT</p><h3>Website creation</h3><p>I build websites to present a business, service, portfolio, or project online. Depending on your needs, I can plan the site structure, design its pages, and build features that help visitors find information or get in touch.</p><span className="service-tag">DESIGN · CREATE</span></article>
          <article className="service-card glass-card"><span className="service-number">04</span><span className="service-icon" aria-hidden="true">◉</span><p className="service-label">GENERATIVE · MEDIA</p><h3>AI photos &amp; videos</h3><p>I create promotional visuals and short-form video content to help creators, businesses, and individuals present their ideas clearly and catch viewers’ attention. Services can include custom YouTube thumbnails and Instagram Reels, planned around your content and audience.</p><p>For thumbnails, I can help develop a visual concept, arrange the main image and text, and create a design that fits the video topic. For Reels, I can shape an idea into a short video concept with an opening hook, a simple scene sequence, on-screen text, and a closing call to action. I can also create AI-assisted ad visuals and other campaign content from a project brief.</p><span className="service-tag">IMAGINE · CREATE</span></article>
        </div>
        <p className="services-pricing-note"><span className="note-icon" aria-hidden="true">i</span><span><strong>Project-based pricing:</strong> Each quote depends on the details, complexity, and amount of work. Share what you’re trying to make to discuss the scope.</span></p>
        <div className="services-process"><p>Every project starts with a conversation about your idea, audience, goals, preferred style, platform, and requirements. You don’t need every detail figured out—we can refine the plan together, then shape a solution around your project.</p><p><strong>Interested in working together?</strong> <Link className="text-link" to="/services/contact-us">Get in touch to discuss your idea <span aria-hidden="true">↗</span></Link></p></div>
      </section>

      <section className="services-contact glass-card" id="contact-us" aria-labelledby="contact-title">
        <span className="principle-mark" aria-hidden="true">↗</span>
        <div><p className="eyebrow">02 / START A CONVERSATION</p><h2 id="contact-title">Contact us.</h2><p>Tell us about your goals, the features or content you need, and your timeline. We can then discuss a suitable scope and project-based pricing.</p><p className="services-contact-note">For privacy, direct contact details are not published on this student portfolio. Please use a parent or guardian approved contact method.</p></div>
      </section>
    </main>);
}

export default Services;
