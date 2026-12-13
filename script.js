const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const themeButton = document.querySelector('.theme-toggle');
const themeLabel = document.querySelector('.theme-label');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const pageHeader = document.querySelector('.site-header');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion && document.documentElement.classList.contains('intro-pending')) {
  const logoRevealDuration = 2200;
  const formedNameHold = 3000;
  const foldDuration = 3800;
  const letterStagger = 110;
  const introScreen = document.querySelector('.intro-screen');
  const foldLetters = document.querySelectorAll('.fx-fold b');
  const foldShutDuration = foldDuration - logoRevealDuration + (foldLetters.length - 1) * letterStagger;
  const introProgressFill = introScreen?.querySelector('.intro-progress-fill');
  const introProgressGlow = introScreen?.querySelector('.intro-progress-glow');
  const introPercent = document.getElementById('intro-percent');
  const introStatus = document.getElementById('intro-progress-status');
  const introTrack = document.getElementById('intro-progress-track');
  const totalIntroMs = logoRevealDuration + formedNameHold + foldShutDuration + 650;

  const setProgress = (ratio) => {
    const value = Math.max(0, Math.min(1, ratio));
    document.documentElement.style.setProperty('--intro-progress', value.toFixed(4));
    if (introTrack) introTrack.setAttribute('aria-valuenow', String(Math.round(value * 100)));
    if (introPercent) introPercent.textContent = `${String(Math.round(value * 100)).padStart(3, '0')}%`;
    if (introStatus) {
      let state = 'loading';
      let label = 'INITIALISING';
      if (value >= 0.18 && value < 0.4) { state = 'fold'; label = 'FOLDING BYTES'; }
      else if (value >= 0.4 && value < 0.78) { state = 'ready'; label = 'OBJECT FOUND'; }
      else if (value >= 0.78) { state = 'signed'; label = 'SIGNED · SIDHU'; }
      introStatus.dataset.state = state;
      introStatus.textContent = label;
    }
  };

  setProgress(0);
  let introStartTs = null;
  let introProgressFrame = 0;
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const renderIntroProgress = (now) => {
    if (introStartTs === null) introStartTs = now;
    const elapsed = now - introStartTs;
    const ratio = Math.min(1, elapsed / totalIntroMs);
    const eased = easeInOut(ratio);
    setProgress(eased);
    if (ratio < 1) {
      introProgressFrame = window.requestAnimationFrame(renderIntroProgress);
    } else {
      introProgressFrame = 0;
    }
  };
  if (introProgressFill && introPercent) {
    introProgressFrame = window.requestAnimationFrame(renderIntroProgress);
  }

  window.setTimeout(() => introScreen?.classList.add('intro-hold'), logoRevealDuration);
  window.setTimeout(() => {
    introScreen?.classList.remove('intro-hold');
    window.setTimeout(() => {
      document.documentElement.classList.add('intro-fading');
      window.setTimeout(() => {
        document.documentElement.classList.remove('intro-pending', 'intro-fading');
        document.documentElement.classList.add('intro-done');
        document.documentElement.style.removeProperty('--intro-progress');
        if (introProgressFrame) window.cancelAnimationFrame(introProgressFrame);
      }, 650);
    }, foldShutDuration);
  }, logoRevealDuration + formedNameHold);
} else if (prefersReducedMotion && document.documentElement.classList.contains('intro-pending')) {
  document.documentElement.classList.remove('intro-pending');
  document.documentElement.classList.add('intro-done');
}

if (menuButton && navigation) {
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
  };

  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    navigation.classList.toggle('is-open', !expanded);
  });

  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

if (themeButton) {
  const root = document.documentElement;
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('portfolio-theme');
  } catch {
    // Keep the default theme when storage is unavailable.
  }

  const applyTheme = (theme) => {
    const isLight = theme === 'light';
    root.classList.toggle('theme-light', isLight);
    themeColorMeta?.setAttribute('content', isLight ? '#ffffff' : '#05080f');
    themeButton.setAttribute('aria-pressed', String(isLight));
    themeButton.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} theme`);
    if (themeLabel) themeLabel.textContent = isLight ? 'Dark' : 'Light';
  };

  applyTheme(savedTheme === 'light' ? 'light' : 'dark');
  themeButton.addEventListener('click', () => {
    const nextTheme = root.classList.contains('theme-light') ? 'dark' : 'light';
    applyTheme(nextTheme);
    try {
      localStorage.setItem('portfolio-theme', nextTheme);
    } catch {
      // The toggle still works for the current page view.
    }
  });
}

const revealTargets = document.querySelectorAll(
  '.intro-grid > div, .section-heading, .section-number, .interest-card, .skill-note, .project-card, .timeline-item, .future-note, .next-inner > *, .next-list p, .services-section-heading, .services-grid > *, .services-contact, .services-overview, .learning-section-heading, .learning-timeline-item, .learning-overview, .learning-principle'
);

// Headings inside sections deserve the more dramatic "rise" reveal;
// everything else gets the lighter "fade-up".  This mix matches the
// design-system research: big moments go big, body details stay quiet.
const riseSelectors = new Set([
  '.intro-grid > div h2',
  '.section-heading h2',
  '.next-inner h2',
  '.project-details h3',
  '.services-section-heading h2',
  '.services-overview strong',
  '.services-contact h2'
]);
const isRiseElement = (el) => {
  if (el.matches('h1,h2,h3')) return true;
  for (const sel of riseSelectors) {
    if (el.querySelector(sel)) return true;
  }
  return false;
};

const assignRevealAttributes = (element, index) => {
  const attr = isRiseElement(element) ? 'data-reveal-rise' : 'data-reveal-fade-up';
  if (!element.hasAttribute(attr)) element.setAttribute(attr, '');
  element.style.setProperty('--reveal-stagger', String(index));
};

if (revealTargets.length) {
  if (!('IntersectionObserver' in window)) {
    // No IO?  Show everything immediately so it stays readable.
    revealTargets.forEach((el, i) => assignRevealAttributes(el, i));
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    document.body.classList.add('has-reveals');
    if (prefersReducedMotion) {
      revealTargets.forEach((el, i) => {
        assignRevealAttributes(el, i);
        el.classList.add('is-visible');
      });
    } else {
      // Pre-set attributes so opacity:0 applies before observer fires
      // (avoids a flash of fully-visible content).
      revealTargets.forEach((el, i) => assignRevealAttributes(el, i));

      // Auto-number per-parent siblings for staggering that reads as
      // a single sweep inside a row rather than a global cascade.
      revealTargets.forEach((element) => {
        const siblings = element.parentElement
          ? [...element.parentElement.children].filter((c) => c.hasAttribute('data-reveal-fade-up') || c.hasAttribute('data-reveal-rise'))
          : [];
        const localIndex = siblings.indexOf(element);
        element.style.setProperty('--reveal-stagger', String(Math.min(localIndex, 5)));
      });

      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

      revealTargets.forEach((element) => revealObserver.observe(element));
    }
  }
}

const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
let scrollFrame = 0;

const updateScrollState = () => {
  scrollFrame = 0;
  if (pageHeader) pageHeader.classList.toggle('is-scrolled', window.scrollY > 12);

  const currentSection = observedSections
    .filter((section) => section.getBoundingClientRect().top <= 150)
    .at(-1);

  navLinks.forEach((link) => {
    const isActive = currentSection && link.getAttribute('href') === `#${currentSection.id}`;
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};

const requestScrollUpdate = () => {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollState);
};

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate, { passive: true });
updateScrollState();

const canUseMagneticHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion;
const magneticButton = document.querySelector('.button-primary');

if (canUseMagneticHover && magneticButton) {
  magneticButton.addEventListener('pointermove', (event) => {
    const bounds = magneticButton.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left - bounds.width / 2) * 0.08;
    const offsetY = (event.clientY - bounds.top - bounds.height / 2) * 0.08;
    magneticButton.style.setProperty('--mag-x', `${offsetX.toFixed(1)}px`);
    magneticButton.style.setProperty('--mag-y', `${offsetY.toFixed(1)}px`);
  });

  magneticButton.addEventListener('pointerleave', () => {
    magneticButton.style.setProperty('--mag-x', '0px');
    magneticButton.style.setProperty('--mag-y', '0px');
  });
}

  