import 'server-only';
import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db, schema } from './db';
import { notifyNewEnquiry } from './email';
import type { ContactInput, RfqInput } from './validation';

function makeReference(kind: 'CONTACT' | 'RFQ') {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  return `${kind === 'RFQ' ? 'RFQ' : 'ENQ'}-${ymd}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

type Meta = { sourcePath?: string; ipHash?: string; spam?: boolean };

export async function createContactEnquiry(input: ContactInput, meta: Meta) {
  return save('CONTACT', {
    institution: input.institution,
    name: input.name,
    email: input.email,
    phone: input.phone,
    category: input.category,
    desk: input.topic,
    message: input.message,
  }, meta);
}

export async function createRfq(input: RfqInput, meta: Meta) {
  return save('RFQ', {
    institution: input.institution,
    name: input.name,
    email: input.email || null,
    phone: input.phone,
    category: input.category,
    desk: input.desk,
    mandate: input.mandate,
    notional: input.notional,
    message: input.instrument ? `Instrument: ${input.instrument}` : null,
  }, meta);
}

async function save(
  kind: 'CONTACT' | 'RFQ',
  values: Omit<typeof schema.enquiries.$inferInsert, 'reference' | 'kind'>,
  meta: Meta,
) {
  const [row] = await db
    .insert(schema.enquiries)
    .values({ ...values, kind, reference: makeReference(kind), sourcePath: meta.sourcePath?.slice(0, 200), ipHash: meta.ipHash, status: meta.spam ? 'SPAM' : 'NEW' })
    .returning();
  if (!meta.spam) {
    const sent = await notifyNewEnquiry(row);
    if (sent) await db.update(schema.enquiries).set({ emailNotified: true }).where(eq(schema.enquiries.id, row.id));
  }
  return row;
}
