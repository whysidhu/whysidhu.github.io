// Shared by React and the static-hosting build: each URL loads the same app.
export const routeDetails = {
  '/': { page: 'home' },
  '/about': { page: 'home', section: 'about' },
  '/interests': { page: 'home', section: 'interests' },
  '/projects': { page: 'home', section: 'projects' },
  '/direction': { page: 'home', section: 'direction' },
  '/learning': { page: 'learning' },
  '/learning/timeline': { page: 'learning', section: 'timeline' },
  '/services': { page: 'services' },
  '/services/offerings': { page: 'services', section: 'offerings' },
  '/services/contact-us': { page: 'services', section: 'contact-us' },
};

export const normalizeLegacyUrl = (pathname, hash) => {
  let path = pathname;
  if (hash.startsWith('#/')) path = hash.slice(1);
  else if (hash) path += hash;
  try { path = decodeURIComponent(path); } catch { /* Leave malformed escapes to the router. */ }
  path = path.replace(/\/+$/, '') || '/';
  const [base, section] = path.split('#');
  if (section) {
    if (section === 'top' || section === 'main') path = base || '/';
    else path = `${base.replace(/\/$/, '')}/${section}`;
  }
  return Object.hasOwn(routeDetails, path) ? path : pathname.replace(/\/+$/, '') || '/';
}
