import { z } from 'zod';
import { CONTACT_TOPICS, COUNTERPARTY_CATEGORIES, MANDATE_TYPES } from './content/site';
import { RFQ_DESKS } from './content/desks';

const clean = (max: number) => z.string().trim().max(max).transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ''));
const required = (label: string, max: number) => clean(max).pipe(z.string().min(2, `${label} is required`));
const phone = z
  .string()
  .trim()
  .min(5, 'Enter a phone number or Bloomberg ID')
  .max(60)
  .regex(/^[0-9A-Za-z+()\-\s.@_]+$/, 'Use digits, spaces or a Bloomberg ID');

/** Honeypot + timing fields shared by public forms. */
const antiSpam = {
  company_website: z.string().max(500).optional(),
  startedAt: z.coerce.number().optional(),
};

export const contactSchema = z.object({
  institution: required('Institution', 160),
  name: required('Your name', 120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(160),
  phone,
  category: z.enum(COUNTERPARTY_CATEGORIES, { message: 'Choose a category' }),
  topic: z.enum(CONTACT_TOPICS, { message: 'Choose a desk or topic' }),
  message: clean(4000).pipe(z.string().min(10, 'Please add a few words about your enquiry')),
  consent: z.literal(true, { message: 'Please confirm we may contact you' }),
  ...antiSpam,
});

export const rfqSchema = z.object({
  institution: required('Institution', 160),
  name: required('Trader name', 120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(160).optional().or(z.literal('')),
  phone,
  category: z.enum(COUNTERPARTY_CATEGORIES, { message: 'Choose a category' }),
  desk: z.enum(RFQ_DESKS, { message: 'Choose a desk' }),
  mandate: z.enum(MANDATE_TYPES, { message: 'Choose a mandate type' }),
  notional: required('Size', 80),
  instrument: clean(200).optional(),
  consent: z.literal(true, { message: 'Please confirm we may contact you' }),
  ...antiSpam,
});

export type ContactInput = z.infer<typeof contactSchema>;
export type RfqInput = z.infer<typeof rfqSchema>;

export const fieldErrors = (err: z.ZodError) => {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? 'form');
    if (!out[k]) out[k] = issue.message;
  }
  return out;
};
