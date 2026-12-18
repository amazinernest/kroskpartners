import { test, expect } from '@playwright/test';
import { ADMIN, login } from './helpers';

test.describe.serial('admin & CMS', () => {
  test('admin routes require authentication', async ({ page, request }) => {
    await page.goto('/admin/articles');
    await expect(page).toHaveURL(/\/admin\/login/);
    const csv = await request.get('/admin/enquiries/export');
    expect(csv.status()).toBe(401);
  });

  test('wrong password is rejected without revealing which field', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Password').fill('wrong-password-123');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Email or password is incorrect.')).toBeVisible();
  });

  test('repeated failed sign-ins are throttled', async ({ page }) => {
    for (let i = 0; i < 6; i++) {
      await page.goto('/admin/login');
      await page.getByLabel('Email').fill('nobody@example.com');
      await page.getByLabel('Password').fill(`wrong-${i}`);
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page.getByText(/incorrect|Too many/).first()).toBeVisible();
    }
    await expect(page.getByText('Too many failed attempts. Please wait 15 minutes and try again.')).toBeVisible();
  });

  test('session cookie is httpOnly', async ({ page, context }) => {
    await login(page);
    const c = (await context.cookies()).find((x) => x.name === 'kp_session');
    expect(c?.httpOnly).toBe(true);
    expect(c?.sameSite).toBe('Lax');
  });

  const title = `E2E article ${Date.now()}`;
  test('create, publish and see an article on the public site, with uploaded cover', async ({ page }) => {
    await login(page);
    await page.goto('/admin/articles/new');
    await page.getByLabel('Title').fill(title);
    await page.getByLabel('Summary').fill('An automated test article checking that publishing reaches the public website.');
    await page.getByLabel('Article body').fill('First paragraph of the automated test article, long enough to pass validation.\n\n## A subheading\n\n> A quoted line.\n\nClosing paragraph.');
    await page.getByLabel('Category').fill('Market Structure');
    await page.getByLabel('Status').selectOption('PUBLISHED');
    await page.locator('input[name="cover"]').setInputFiles('public/images/desks/bonds.webp');
    await page.getByLabel('Image description (alt text)').fill('Test cover');
    await page.getByRole('button', { name: 'Create article' }).click();
    await expect(page.getByText('Saved. Public pages have been refreshed.')).toBeVisible();

    await page.goto('/insights');
    await expect(page.getByRole('link', { name: title })).toBeVisible();
    await page.getByRole('link', { name: title }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('.prose-k h2')).toHaveText('A subheading');
    await expect(page.locator('.prose-k blockquote')).toHaveText('A quoted line.');
    const cover = page.getByRole('img', { name: 'Test cover' }).first();
    await expect(cover).toBeVisible();
    await cover.scrollIntoViewIfNeeded();
    await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth), { timeout: 15000 }).toBeGreaterThan(100);
  });

  test('rejects a non-image upload', async ({ page }) => {
    await login(page);
    await page.goto('/admin/articles/new');
    await page.getByLabel('Title').fill('Bad upload test');
    await page.getByLabel('Summary').fill('Testing that non-images are rejected by the uploader.');
    await page.getByLabel('Article body').fill('x'.repeat(80));
    await page.getByLabel('Category').fill('Test');
    await page.locator('input[name="cover"]').setInputFiles({ name: 'evil.png', mimeType: 'image/png', buffer: Buffer.from('<script>alert(1)</script>') });
    await page.getByRole('button', { name: 'Create article' }).click();
    await expect(page.getByText('Upload a JPEG, PNG, WebP or AVIF image.').first()).toBeVisible();
  });

  test('unpublish and delete removes the article from the site', async ({ page }) => {
    await login(page);
    await page.goto('/admin/articles');
    await page.getByRole('link', { name: title }).click();
    await page.getByLabel('Status').selectOption('DRAFT');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
    await page.goto('/insights');
    await expect(page.getByRole('link', { name: title })).toHaveCount(0);
    await page.goto('/admin/articles');
    await page.getByRole('link', { name: title }).click();
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('Article deleted.')).toBeVisible();
  });

  test('editing a market level updates the homepage ticker', async ({ page }) => {
    await login(page);
    await page.goto('/admin/market');
    const add = page.getByRole('region', { name: 'Add a level' });
    await add.getByLabel('Instrument').fill('E2E TEST 2099');
    await add.getByLabel('Yield %').fill('12.34');
    await add.getByLabel('Δ bps').fill('-7');
    await add.getByRole('button', { name: 'Add' }).click();
    await expect(add.getByText('Added E2E TEST 2099.')).toBeVisible();
    await page.goto('/');
    await expect(page.getByRole('region', { name: 'Indicative market levels' })).toContainText('E2E TEST 2099');
    await page.goto('/admin/market');
    const row = page.getByRole('region', { name: 'Current levels' }).locator('form').filter({ has: page.locator('input[value="E2E TEST 2099"]') });
    page.once('dialog', (d) => d.accept());
    await row.getByRole('button', { name: 'Remove' }).click();
    await expect(page.locator('input[value="E2E TEST 2099"]')).toHaveCount(0);
  });

  test('team edits flow to the public team page', async ({ page }) => {
    await login(page);
    await page.goto('/admin/team/new');
    await page.getByLabel('Full name').fill('Test Person E2E');
    await page.getByLabel('Role').fill('QA Analyst');
    await page.getByLabel('Bio').fill('Automated test profile that should appear and then be removed.');
    await page.getByRole('button', { name: 'Add team member' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
    await page.goto('/team');
    await expect(page.getByRole('button', { name: /Test Person E2E/ })).toBeVisible();
    await page.goto('/admin/team');
    await page.getByRole('link', { name: /Test Person E2E/ }).click();
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByText('Removed.')).toBeVisible();
  });

  test('admin can create an editor who cannot reach user management', async ({ page, browser }) => {
    await login(page);
    await page.goto('/admin/users');
    const email = `editor${Date.now()}@example.com`;
    await page.getByLabel('Name').fill('Editor Test');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Temporary password').fill('Temporary-Pass-123');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText(`Created ${email}`)).toBeVisible();

    const ctx = await browser.newContext();
    const p2 = await ctx.newPage();
    await p2.goto('/admin/login');
    await p2.getByLabel('Email').fill(email);
    await p2.getByLabel('Password').fill('Temporary-Pass-123');
    await p2.getByRole('button', { name: 'Sign in' }).click();
    await expect(p2).toHaveURL(/\/admin$/);
    await expect(p2.getByRole('link', { name: 'Users' })).toHaveCount(0);
    await p2.goto('/admin/users');
    await expect(p2).toHaveURL(/denied=1/);
    await ctx.close();
  });

  test('sign out ends the session', async ({ page }) => {
    await login(page);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
