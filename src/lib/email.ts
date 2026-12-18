import 'server-only';
import nodemailer from 'nodemailer';
import type { Enquiry } from './db/schema';
import { SITE } from './content/site';

const esc = (s: string | null | undefined) =>
  (s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.ENQUIRY_NOTIFY_TO);
}

/** Sends the desk an alert for a new enquiry. Returns false (and logs) when SMTP isn't configured or sending fails. */
export async function notifyNewEnquiry(e: Enquiry): Promise<boolean> {
  if (!mailConfigured()) {
    console.info(`[email] SMTP not configured — enquiry ${e.reference} stored without email alert.`);
    return false;
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  const rows: [string, string | null][] = [
    ['Reference', e.reference],
    ['Type', e.kind === 'RFQ' ? 'Request for quote' : 'Contact enquiry'],
    ['Institution', e.institution],
    ['Name', e.name],
    ['Email', e.email],
    ['Phone / BBG', e.phone],
    ['Category', e.category],
    ['Desk / topic', e.desk],
    ['Mandate', e.mandate],
    ['Size', e.notional],
    ['Message', e.message],
    ['Submitted from', e.sourcePath],
  ];
  const filled = rows.filter(([, v]) => v);
  const html = `<div style="font-family:Arial,sans-serif;color:#07111F">
    <h2 style="margin:0 0 12px">New ${e.kind === 'RFQ' ? 'RFQ' : 'enquiry'} — ${esc(e.institution)}</h2>
    <table cellpadding="6" style="border-collapse:collapse">${filled
      .map(([k, v]) => `<tr><td style="color:#5b6474;vertical-align:top">${k}</td><td><strong>${esc(v).replace(/\n/g, '<br>')}</strong></td></tr>`)
      .join('')}</table>
    <p style="margin-top:16px"><a href="${SITE.url}/admin/enquiries/${e.id}">Open in the admin dashboard</a></p></div>`;
  try {
    await transport.sendMail({
      from: process.env.MAIL_FROM ?? `Krosk Partners Website <no-reply@kroskpartners.com>`,
      to: process.env.ENQUIRY_NOTIFY_TO,
      replyTo: e.email ?? undefined,
      subject: `[${e.reference}] ${e.kind === 'RFQ' ? 'RFQ' : 'Enquiry'}: ${e.institution} — ${e.desk}`,
      text: filled.map(([k, v]) => `${k}: ${v}`).join('\n'),
      html,
    });
    return true;
  } catch (err) {
    console.error(`[email] failed to send alert for ${e.reference}:`, err);
    return false;
  }
}
