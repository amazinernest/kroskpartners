import 'server-only';
import { NextResponse } from 'next/server';
import type { ZodType } from 'zod';
import { fieldErrors } from './validation';
import { rateLimit } from './rate-limit';
import { clientIpHash } from './auth';
import { SITE } from './content/site';

/**
 * Shared handling for public form endpoints: same-origin check, size limit,
 * rate limit, honeypot/timing spam signals and schema validation.
 */
export async function handlePublicForm<T>(req: Request, schema: ZodType<T>, save: (data: T, meta: { sourcePath?: string; ipHash: string; spam: boolean }) => Promise<{ reference: string }>) {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ message: 'Cross-site submissions are not allowed.' }, { status: 403 });
  }
  const raw = await req.text();
  if (raw.length > 20_000) return NextResponse.json({ message: 'Submission too large.' }, { status: 413 });

  const ipHash = await clientIpHash();
  const rl = rateLimit(`form:${ipHash}`, 6, 10 * 60_000);
  if (!rl.ok) {
    return NextResponse.json({ message: `Too many submissions. Please wait a few minutes or call ${SITE.phone}.` }, { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 600) } });
  }

  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ message: 'Invalid request.' }, { status: 400 }); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Please check the highlighted fields.', errors: fieldErrors(parsed.error as never) }, { status: 422 });
  }

  // Spam signals: honeypot filled, or submitted implausibly fast. Stored as SPAM (no alert) but the bot sees success.
  const started = Number(body.startedAt);
  const spam = Boolean(body.company_website) || (Number.isFinite(started) && Date.now() - started < 2500);
  const sourcePath = typeof body.sourcePath === 'string' ? body.sourcePath.slice(0, 200) : undefined;

  try {
    const { reference } = await save(parsed.data, { sourcePath, ipHash, spam });
    return NextResponse.json({ reference }, { status: 201 });
  } catch (err) {
    console.error('[form] failed to save submission', err);
    return NextResponse.json({ message: `We couldn't save your request. Please call ${SITE.phone} or email ${SITE.email}.` }, { status: 500 });
  }
}
