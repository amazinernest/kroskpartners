import { test, expect } from '@playwright/test';
import { humanPause, login } from './helpers';

const stamp = `E2E ${Date.now()}`;

test.describe.serial('forms reach the database and the admin', () => {
  test('RFQ modal validates, then submits and returns a reference', async ({ page }) => {
    await page.goto('/services/treasury-bills');
    await page.getByRole('button', { name: 'Request a quote on this desk' }).click();
    const dialog = page.getByRole('dialog', { name: 'Tell us what you need to move.' });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('#f-desk')).toHaveValue('Treasury Bills');
    await humanPause(page);
    await dialog.getByRole('button', { name: 'Send request' }).click();
    await expect(dialog.getByText('Institution is required')).toBeVisible();
    await expect(dialog.getByText('Please confirm we may contact you')).toBeVisible();

    await dialog.getByLabel('Institution').fill(`${stamp} Pension Managers`);
    await dialog.getByLabel('Trader name').fill('Ada Test');
    await dialog.getByLabel('Desk phone or Bloomberg ID').fill('+234 800 000 0000');
    await dialog.getByLabel('Counterparty type').selectOption('Pension Fund Administrator (PFA)');
    await dialog.locator('#f-mandate').selectOption('Firm buy order');
    await dialog.getByLabel('Size (face value)').fill('₦500,000,000');
    await dialog.getByLabel('Instrument or maturity').fill('364-day NTB');
    await dialog.getByRole('checkbox').check();
    await dialog.getByRole('button', { name: 'Send request' }).click();
    await expect(dialog.getByRole('heading', { name: 'Request received' })).toBeVisible();
    await expect(dialog.getByText(/^RFQ-\d{6}-[0-9A-F]{6}$/)).toBeVisible();
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(dialog).toBeHidden();
  });

  test('contact form validates email and submits', async ({ page }) => {
    await page.goto('/contact?topic=Counterparty%20onboarding%20%26%20compliance');
    const form = page.getByRole('form', { name: 'Send the desk a message' });
    await expect(form.getByLabel('Desk or topic')).toHaveValue('Counterparty onboarding & compliance');
    await form.getByLabel('Institution').fill(`${stamp} Bank`);
    await form.getByLabel('Your name').fill('Tunde Test');
    await form.getByLabel('Work email').fill('not-an-email');
    await form.getByLabel('Phone').fill('+234 801 000 0000');
    await form.getByLabel('Your organisation').selectOption('FMDQ dealing bank');
    await form.getByLabel('Message').fill('We would like to onboard as a counterparty for the bills desk.');
    await form.getByRole('checkbox').check();
    await humanPause(page);
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Enter a valid email address')).toBeVisible();
    await form.getByLabel('Work email').fill('tunde@example.com');
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: /your message is with the desk/ })).toBeVisible();
    await expect(page.getByText(/^ENQ-\d{6}-[0-9A-F]{6}$/)).toBeVisible();
  });

  test('admin sees both submissions, updates status and exports CSV', async ({ page }) => {
    await login(page);
    await page.goto(`/admin/enquiries?q=${encodeURIComponent(stamp)}`);
    await expect(page.getByRole('link', { name: `${stamp} Pension Managers` })).toBeVisible();
    await expect(page.getByRole('link', { name: `${stamp} Bank` })).toBeVisible();
    await page.getByRole('link', { name: `${stamp} Pension Managers` }).click();
    await expect(page.getByText('₦500,000,000')).toBeVisible();
    await expect(page.getByText('Instrument: 364-day NTB')).toBeVisible();
    await page.getByLabel('Status').selectOption('IN_PROGRESS');
    await page.getByLabel('Internal notes').fill('Called back — E2E');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Status')).toHaveValue('IN_PROGRESS');
    const csv = await page.request.get(`/admin/enquiries/export?q=${encodeURIComponent(stamp)}`);
    expect(csv.status()).toBe(200);
    const text = await csv.text();
    expect(text).toContain(`${stamp} Bank`);
    expect(text).toContain('Called back');
  });
});

test.describe('form API hardening', () => {
  test('rejects cross-origin posts', async ({ request }) => {
    const r = await request.post('/api/contact', { headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' }, data: {} });
    expect(r.status()).toBe(403);
  });
  test('returns field errors for invalid input', async ({ request }) => {
    const r = await request.post('/api/rfq', { data: { institution: 'x' } });
    expect(r.status()).toBe(422);
    const j = await r.json();
    expect(j.errors.institution).toBeTruthy();
    expect(j.errors.phone).toBeTruthy();
  });
  test('honeypot submissions look successful but are filed as spam', async ({ request, page }) => {
    const r = await request.post('/api/contact', {
      data: { institution: 'Bot Ltd SPAMTEST', name: 'Bot', email: 'bot@example.com', phone: '12345', category: 'Other institution', topic: 'General enquiry', message: 'buy cheap things now', consent: true, company_website: 'http://spam', startedAt: Date.now() - 10000 },
    });
    expect(r.status()).toBe(201);
    await login(page);
    await page.goto('/admin/enquiries?status=SPAM&q=SPAMTEST');
    await expect(page.getByRole('link', { name: 'Bot Ltd SPAMTEST' }).first()).toBeVisible();
  });
});
