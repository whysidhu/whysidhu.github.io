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
test('chat preserves API contract and safe links', async ({ page }) => {
  await page.route('**/chat', async route => {
    expect(route.request().postDataJSON()).toEqual({ question: 'Tell me about your project' });
    await route.fulfill({ json: { answer: 'See https://whysrini.github.io for more.' } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: /Ask about me/ }).click();
  await expect(page.getByRole('textbox')).toBeFocused();
  await page.getByRole('button', { name: 'Tell me about your project', exact: true }).click();
  await expect(page.locator('.assistant-inline-link')).toHaveAttribute('href', 'https://whysrini.github.io');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: /Ask about me/ })).toBeFocused();
});
test('chat failure permits retry and displays request reference', async ({ page }) => {
  await page.route('**/chat', route => route.fulfill({ status: 503, headers: { 'X-Request-ID': 'test123', 'Access-Control-Expose-Headers': 'X-Request-ID' }, json: { detail: 'Unavailable' } }));
  await page.goto('/services');
  await page.getByRole('button', { name: /Ask about services/ }).click();
  await page.getByRole('textbox').fill('Hello');
  await page.getByRole('button', { name: 'Send question' }).click();
  await expect(page.getByText(/Reference: test123/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send question' })).toBeEnabled();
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
