import { expect, type Page } from '@playwright/test';

// Credentials of an admin in the TEST database (create one with `npm run admin:create`). Never use production accounts.
export const ADMIN = { email: process.env.E2E_ADMIN_EMAIL ?? 'admin@kroskpartners.com', password: process.env.E2E_ADMIN_PASSWORD ?? '' };
if (!ADMIN.password) throw new Error('Set E2E_ADMIN_PASSWORD (and E2E_ADMIN_EMAIL) to an admin of the test database before running the suite.');

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/404 \(Not Found\)/.test(m.text())) errors.push(m.text()); });
  return errors;
}

export async function login(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

/** Forms reject submissions made faster than a human could type; wait past that threshold. */
export const humanPause = (page: Page) => page.waitForTimeout(2700);
