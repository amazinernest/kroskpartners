import { test, expect } from '@playwright/test';
import { collectErrors } from './helpers';

const PAGES = ['/', '/about', '/team', '/services', '/services/government-corporate-bonds', '/services/treasury-bills', '/services/money-market', '/services/eurobonds', '/calculator', '/insights', '/insights/money-bags', '/faq', '/contact', '/privacy', '/terms'];

test.describe('public pages', () => {
  for (const path of PAGES) {
    test(`renders ${path} with one h1, title, description, canonical and no JS errors`, async ({ page }) => {
      const errors = collectErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      expect(await page.title()).toMatch(/Krosk/);
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBeTruthy();
      const noAlt = await page.locator('img:not([alt])').count();
      expect(noAlt, 'images without alt').toBe(0);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'horizontal overflow').toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }

  test('every internal link on every page resolves (no broken links)', async ({ page, request }) => {
    const seen = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href')!));
      hrefs.filter((h) => h.startsWith('/') && !h.startsWith('//')).forEach((h) => seen.add(h.split('#')[0] || '/'));
    }
    const broken: string[] = [];
    for (const href of seen) {
      const r = await request.get(href, { maxRedirects: 0 });
      if (r.status() >= 400) broken.push(`${href} → ${r.status()}`);
    }
    expect(broken).toEqual([]);
    expect(seen.size).toBeGreaterThan(20);
  });

  test('unknown URLs return a styled 404 with navigation', async ({ page }) => {
    const res = await page.goto('/this-does-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('matured');
    await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible();
    const r2 = await page.goto('/insights/not-a-real-article');
    expect(r2?.status()).toBe(404);
    const r3 = await page.goto('/services/not-a-desk');
    expect(r3?.status()).toBe(404);
  });

  test('legacy .html URLs redirect permanently', async ({ request }) => {
    const r = await request.get('/services.html', { maxRedirects: 0 });
    expect(r.status()).toBe(308);
    expect(r.headers()['location']).toBe('/services');
  });

  test('desks dropdown navigates to a desk page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Trading Desks' }).click();
    await expect(page.locator('#desks-menu')).toBeVisible();
    await page.locator('#desks-menu').getByRole('link', { name: /Nigerian Eurobonds/ }).click();
    await expect(page).toHaveURL(/\/services\/eurobonds$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Eurobonds/);
  });

  test('indicative levels ticker shows database values with disclaimer', async ({ page }) => {
    await page.goto('/');
    const ticker = page.getByRole('region', { name: 'Indicative market levels' });
    await expect(ticker).toContainText('FGN 12.14% 2034');
    await expect(ticker).toContainText(/Not an offer to deal/);
  });

  test('calculator computes Treasury Bill true yield and bond price', async ({ page }) => {
    await page.goto('/calculator');
    // 18.50% discount, 182 days, ₦100m: consideration = 100m × (1 − .185×182/365)
    await expect(page.getByText('₦90,775,342.47')).toBeVisible();
    await page.getByRole('button', { name: '364d' }).click();
    await expect(page.getByText('22.69%').first()).toBeVisible();
    await page.getByRole('tab', { name: 'Coupon bonds' }).click();
    await page.getByLabel('Annual coupon').fill('19.5');
    await expect(page.getByText('100.0000')).toBeVisible(); // coupon = yield → par
    await expect(page.getByText('Par', { exact: true })).toBeVisible();
  });

  test('insights search, category filter, empty state and article page', async ({ page }) => {
    await page.goto('/insights');
    await page.getByRole('searchbox', { name: 'Search insights' }).fill('prospectus');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/q=prospectus/);
    await expect(page.getByRole('status')).toContainText('1 article');
    await expect(page.getByRole('heading', { name: 'NGN Deficit 101, 102, 103' })).toBeVisible();
    await page.goto('/insights?q=zzzzqqq');
    await expect(page.getByRole('heading', { name: 'Nothing matches that search.' })).toBeVisible();
    await page.goto('/insights');
    await page.getByRole('navigation', { name: 'Categories' }).getByRole('link', { name: 'Monetary Policy' }).click();
    await expect(page).toHaveURL(/category=Monetary/);
    await page.getByRole('link', { name: /WE GOING UP/ }).first().click();
    await expect(page).toHaveURL(/\/insights\/we-going-up/);
    await expect(page.locator('#article-body')).toContainText('500bps increase in CRR');
  });

  test('team filter and profile dialog (keyboard accessible)', async ({ page }) => {
    await page.goto('/team');
    await page.getByRole('tab', { name: /Executive/ }).click();
    await expect(page.locator('[role="tabpanel"] li')).toHaveCount(3);
    await page.getByRole('button', { name: /Lookman Oladimeji/ }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Chief Operating Officer');
    await expect(page).toHaveURL(/#lookman-oladimeji/);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    // deep link
    await page.goto('/team#rukayat-adisa');
    await expect(page.getByRole('dialog')).toContainText('Operations Specialist');
  });

  test('FAQ accordion toggles and exposes state', async ({ page }) => {
    await page.goto('/faq');
    const q = page.getByRole('button', { name: 'What are the minimum trade sizes?' });
    await expect(q).toHaveAttribute('aria-expanded', 'false');
    await q.click();
    await expect(q).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText('₦100,000,000 nominal for Treasury Bills')).toBeVisible();
  });

  test('skip link and keyboard focus are visible', async ({ page }) => {
    await page.goto('/about');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
  });

  test('content stays visible with reduced motion', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Four desks. One standard of execution.' })).toBeVisible();
    const hidden = await page.$$eval('[data-reveal]', (els) => els.filter((e) => getComputedStyle(e).opacity === '0').length);
    expect(hidden).toBe(0);
    await ctx.close();
  });

  test('SEO endpoints', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Sitemap:');
    const sm = await (await request.get('/sitemap.xml')).text();
    expect(sm).toContain('/services/treasury-bills');
    expect(sm).toContain('/insights/money-bags');
    const og = await request.get('/opengraph-image');
    expect(og.headers()['content-type']).toContain('image/png');
  });
});
