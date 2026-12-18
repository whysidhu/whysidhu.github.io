import { test, expect } from '@playwright/test';
test('all existing pages render without errors or horizontal overflow', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const path of ['/', '/index.html', '/learning', '/services']) {
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (path === '/learning') {
      await expect(page.locator('.learning-timeline-item')).toHaveCount(7);
      await expect(page.locator('.curve-node')).toHaveCount(7);
    }
  }
  expect(errors).toEqual([]);
});
test('navigation and theme persist across page loads', async ({ page }, testInfo) => {
  await page.goto('/');
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveClass(/theme-light/);
  await page.locator('.site-nav').getByRole('link', { name: 'Learning path' }).click();
  await expect(page).toHaveURL(/\/learning$/);
  await expect(page.locator('html')).toHaveClass(/theme-light/);
  await expect(page.locator('.menu-toggle')).toHaveAttribute('aria-expanded', 'false');
});
// The mocked runtime failures make CopilotKit show an error banner that can
// cover the assistant toggle on small viewports; dismiss it before clicking.
async function dismissCopilotErrorBanner(page) {
  const banner = page.locator('[data-testid="copilot-error-banner"]');
  for (let i = 0; i < 15 && !(await banner.count()); i++) {
    await page.waitForTimeout(200);
  }
  if (await banner.count()) {
    await banner.getByRole('button').last().click({ timeout: 2000 }).catch(() => {});
  }
}

test('assistant panel opens with CopilotKit chat controls and Escape restores focus', async ({ page }) => {
  await page.route('**/anon-identity', route => route.fulfill({ json: { token: 'test-token', user_id: 'test-user' } }));
  await page.goto('/');
  await dismissCopilotErrorBanner(page);
  await page.getByRole('button', { name: /Ask about me/ }).click();
  await expect(page.getByRole('textbox')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();
  // Stock CopilotKit boilerplate must never surface (chatDisclaimerText: '').
  await expect(page.getByText(/AI can make mistakes/i)).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: /Ask about me/ })).toBeFocused();
});
test('chat surface probes the CopilotKit runtime and degrades gracefully when it fails', async ({ page }) => {
  const runtimeRequests = [];
  await page.route('**/anon-identity', route => route.fulfill({ json: { token: 'test-token', user_id: 'test-user' } }));
  await page.route('**/api/copilotkit/**', route => {
    runtimeRequests.push(new URL(route.request().url()).pathname);
    return route.fulfill({ status: 500, json: { detail: 'mocked runtime failure' } });
  });
  await page.goto('/services');
  await dismissCopilotErrorBanner(page);
  await page.getByRole('button', { name: /Ask about services/ }).click();
  await page.getByRole('textbox').fill('Hello');
  await expect.poll(() => runtimeRequests.length, { timeout: 15000 }).toBeGreaterThan(0);
  await expect(page.getByRole('textbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});
test('published data and video remain available', async ({ request }) => {
  expect((await (await request.get('/learning.json')).json()).stages).toHaveLength(7);
  const video = await request.get('/assets/treasure-hunt-ai-video.mp4', { headers: { Range: 'bytes=0-100' } });
  expect(video.ok()).toBe(true);
  expect(video.headers()['content-type']).toContain('video/mp4');
});

test('SIDHU startup is visible through its ancestors and completes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/intro-pending/);
  await expect(page.locator('.intro-name')).toHaveText('SIDHU');
  await expect.poll(() => page.locator('.intro-name').evaluate(element => {
    for (let current = element; current; current = current.parentElement) {
      const style = getComputedStyle(current);
      if (style.opacity === '0' || style.visibility === 'hidden' || style.display === 'none') return false;
    }
    return true;
  })).toBe(true);
  await expect.poll(() => page.locator('.intro-name b').first().evaluate(element => Number(getComputedStyle(element).opacity))).toBeGreaterThan(.9);
  await expect(page.locator('main')).toHaveCSS('opacity', '0');
  await expect(page.locator('html')).toHaveClass(/intro-done/, { timeout: 12000 });
  await expect(page.locator('main')).toHaveCSS('opacity', '1');
  await expect(page.locator('.intro-screen')).toBeHidden();
});

test('React routes support refresh, back, and section links without reloading', async ({ page }, testInfo) => {
  await page.goto('/learning');
  await page.reload();
  await expect(page).toHaveTitle('Learning Path — Siddharth');
  await page.evaluate(() => { window.routeTestMarker = 'same-document'; });
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.locator('.site-nav').getByRole('link', { name: 'Services', exact: true }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page).toHaveTitle('Services — Siddharth');
  expect(await page.evaluate(() => window.routeTestMarker)).toBe('same-document');
  await page.goBack();
  await expect(page).toHaveTitle('Learning Path — Siddharth');
  await page.getByRole('link', { name: /See the project log/ }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.locator('#projects')).toBeInViewport();
  await expect(page.locator('html')).not.toHaveClass(/intro-pending/);
  expect(await page.evaluate(() => window.routeTestMarker)).toBe('same-document');
});

test('clean routes are real static entries and legacy links resolve', async ({ page, request }) => {
  for (const route of ['learning', 'services']) {
    const response = await request.get(`/${route}`);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('id="root"');
    await page.goto(`/#/${route}`);
    await expect(page).toHaveURL(new RegExp(`/${route}$`));
    await page.reload();
    await expect(page).toHaveURL(new RegExp(`/${route}$`));
    await expect(page.locator('main h1')).toBeVisible();
  }
});

test('section URLs have no hashes and support direct visits and legacy links', async ({ page, request }) => {
  for (const [route, section] of [['/about', 'about'], ['/projects', 'projects'], ['/learning/timeline', 'timeline'], ['/services/contact-us', 'contact-us']]) {
    expect((await request.get(route)).status()).toBe(200);
    await page.goto(route);
    await expect(page).toHaveURL(new RegExp(`${route}$`));
    await expect(page.locator(`#${section}`)).toBeInViewport();
    expect(await page.locator('a[href*="#"]').count()).toBe(0);
  }
  await page.goto('/#/%23about');
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator('#about')).toBeInViewport();
});

test('page navigation clears the previous home section indicator', async ({ page }, testInfo) => {
  const nav = page.locator('.site-nav');
  const section = testInfo.project.name === 'mobile' ? 'About' : 'Direction';
  const openNav = async () => {
    if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Open navigation' }).click();
  };
  await page.goto('/' + section.toLowerCase());
  await page.locator('#' + section.toLowerCase()).evaluate(el => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 100, behavior: 'instant' }));
  await openNav();
  await expect(nav.getByRole('link', { name: section, exact: true })).toHaveAttribute('aria-current', 'location');
  await nav.getByRole('link', { name: 'Learning path', exact: true }).click();
  await openNav();
  await expect(nav.locator('a[aria-current]')).toHaveCount(1);
  await expect(nav.getByRole('link', { name: 'Learning path', exact: true })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: section, exact: true }).click();
  await page.locator('#' + section.toLowerCase()).evaluate(el => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 100, behavior: 'instant' }));
  await openNav();
  await expect(nav.getByRole('link', { name: section, exact: true })).toHaveAttribute('aria-current', 'location');
  await nav.getByRole('link', { name: 'Services', exact: true }).click();
  await openNav();
  await expect(nav.locator('a[aria-current]')).toHaveCount(1);
  await expect(nav.getByRole('link', { name: 'Services', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('cross-page section navigation does not sweep through other indicators', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const source of ['/learning', '/services']) {
    await page.goto(source);
    if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.evaluate(() => {
      window.activeSections = [];
      window.activeObserver = new MutationObserver(records => {
        for (const record of records) {
          if (record.target.getAttribute('aria-current') === 'location') {
            window.activeSections.push(record.target.textContent);
          }
        }
      });
      window.activeObserver.observe(document.querySelector('.site-nav'), { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
    });
    await page.locator('.site-nav').getByRole('link', { name: 'Direction', exact: true }).click();
    await expect(page).toHaveURL(/\/direction$/);
    await expect(page.locator('.site-nav a[aria-current="location"]')).toHaveText('Direction');
    await expect(page.locator('#direction')).toBeInViewport();
    // Observe long enough to catch the previous smooth-scroll traversal.
    await page.waitForTimeout(1000);
    const sections = await page.evaluate(() => {
      window.activeObserver.disconnect();
      return window.activeSections;
    });
    expect(sections.length).toBeGreaterThan(0);
    expect([...new Set(sections)]).toEqual(['Direction']);
  }
});
