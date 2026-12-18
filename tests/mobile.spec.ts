import { test, expect } from '@playwright/test';

test('mobile menu opens, lists every section and navigates', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open menu' });
  await expect(toggle).toBeVisible();
  await toggle.click();
  const menu = page.locator('#mobile-menu');
  await expect(menu).toBeVisible();
  for (const name of ['About', 'Trading Desks', 'Team', 'Insights', 'Calculator', 'FAQ', 'Contact']) {
    await expect(menu.getByRole('link', { name: new RegExp(`^${name}`) })).toBeVisible();
  }
  await menu.getByRole('link', { name: /^Calculator/ }).click();
  await expect(page).toHaveURL(/\/calculator$/);
  await expect(menu).toBeHidden();
});

test('no horizontal overflow and tap targets are large enough', async ({ page }) => {
  for (const path of ['/', '/services', '/team', '/contact', '/calculator', '/insights/money-bags']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} overflow`).toBeLessThanOrEqual(0);
    const small = await page.$$eval('main a[href], main button, header button', (els) =>
      els.filter((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && s.visibility !== 'hidden' && (r.height < 24 || r.width < 24) && !e.closest('p, li, dd, label'); }).map((e) => e.textContent?.trim() || e.getAttribute('aria-label')),
    );
    expect(small, `${path} small targets`).toEqual([]);
  }
});

test('RFQ is reachable from mobile hero', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Request a quote' }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
});
