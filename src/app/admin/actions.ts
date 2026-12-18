'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { and, eq, ne, sql } from 'drizzle-orm';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import sharp from 'sharp';
import { db, schema } from '@/lib/db';
import { audit, createSession, destroySession, requireUser, verifyCredentials } from '@/lib/auth';
import { isLimited, rateLimit } from '@/lib/rate-limit';
import { slugify } from '@/lib/format';

export type ActionState = { error?: string; ok?: string; fields?: Record<string, string> } | undefined;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();

function revalidatePublic(...paths: string[]) {
  for (const p of ['/', '/insights', '/team', '/about', '/sitemap.xml', ...paths]) revalidatePath(p);
  revalidatePath('/services/[slug]', 'page');
}

// ── Auth ──────────────────────────────────────────────────────────────────
export async function loginAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = str(fd, 'email').toLowerCase();
  const password = String(fd.get('password') ?? '');
  const ip = ((await headers()).get('x-forwarded-for') ?? 'local').split(',')[0];
  const key = `login:${ip}:${email}`;
  // Only failed attempts count towards the limit: 5 failures locks that email from that IP for 15 minutes
  if (isLimited(key, 5)) return { error: 'Too many failed attempts. Please wait 15 minutes and try again.' };
  if (!email || !password) return { error: 'Enter your email and password.' };
  const user = await verifyCredentials(email, password);
  if (!user) {
    rateLimit(key, 5, 15 * 60_000);
    await audit(null, 'login_failed', 'user', undefined, email);
    return { error: 'Email or password is incorrect.' };
  }
  await createSession(user.id);
  await audit(user.id, 'login', 'user', user.id);
  const next = str(fd, 'next');
  redirect(next.startsWith('/admin') ? next : '/admin');
}

export async function logoutAction() {
  await destroySession();
  redirect('/admin/login');
}

export async function changePasswordAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const current = String(fd.get('current') ?? '');
  const next = String(fd.get('next') ?? '');
  if (next.length < 12) return { error: 'New password must be at least 12 characters.' };
  if (next !== String(fd.get('confirm') ?? '')) return { error: 'The new passwords do not match.' };
  const ok = await verifyCredentials(me.email, current);
  if (!ok) return { error: 'Your current password is incorrect.' };
  await db.update(schema.users).set({ passwordHash: await bcrypt.hash(next, 12), updatedAt: new Date() }).where(eq(schema.users.id, me.id));
  // Sign out other sessions
  await db.execute(sql`delete from sessions where user_id = ${me.id} and created_at < now() - interval '1 second'`);
  await createSession(me.id);
  await audit(me.id, 'password_changed', 'user', me.id);
  return { ok: 'Password updated. Other sessions have been signed out.' };
}

// ── Media ─────────────────────────────────────────────────────────────────
const IMAGE_SIGNATURES: [string, (b: Buffer) => boolean][] = [
  ['image/jpeg', (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ['image/png', (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))],
  ['image/webp', (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP'],
  ['image/avif', (b) => b.subarray(4, 12).toString().startsWith('ftypavi')],
];

/** Validates an uploaded image by its bytes, re-encodes it to WebP (stripping metadata) and stores it. */
async function storeImage(file: File | null, userId: string, maxWidth = 2000): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (file.size > 8 * 1024 * 1024) throw new Error('Images must be 8 MB or smaller.');
  const buf = Buffer.from(await file.arrayBuffer());
  if (!IMAGE_SIGNATURES.some(([, test]) => test(buf))) throw new Error('Upload a JPEG, PNG, WebP or AVIF image.');
  const out = await sharp(buf, { limitInputPixels: 50_000_000 }).rotate().resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  const [row] = await db
    .insert(schema.media)
    .values({ filename: `${slugify(file.name.replace(/\.[^.]+$/, '')) || 'image'}.webp`, mime: 'image/webp', size: out.data.length, width: out.info.width, height: out.info.height, data: out.data, uploadedBy: userId })
    .returning({ id: schema.media.id });
  return `media:${row.id}`;
}

// ── Enquiries ─────────────────────────────────────────────────────────────
const enquiryUpdate = z.object({ status: z.enum(['NEW', 'IN_PROGRESS', 'CLOSED', 'SPAM']), internalNotes: z.string().max(5000) });

export async function updateEnquiryAction(id: string, _: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const parsed = enquiryUpdate.safeParse({ status: str(fd, 'status'), internalNotes: str(fd, 'internalNotes') });
  if (!parsed.success) return { error: 'Invalid status.' };
  await db.update(schema.enquiries).set({ ...parsed.data, updatedAt: new Date() }).where(eq(schema.enquiries.id, id));
  await audit(me.id, 'update', 'enquiry', id, parsed.data.status);
  revalidatePath('/admin', 'layout');
  return { ok: 'Saved.' };
}

export async function deleteEnquiryAction(id: string) {
  const me = await requireUser('ADMIN');
  await db.delete(schema.enquiries).where(eq(schema.enquiries.id, id));
  await audit(me.id, 'delete', 'enquiry', id);
  revalidatePath('/admin', 'layout');
  redirect('/admin/enquiries?deleted=1');
}

// ── Articles ──────────────────────────────────────────────────────────────
const articleSchema = z.object({
  title: z.string().min(3, 'Title is required').max(200),
  slug: z.string().max(90).optional(),
  category: z.string().min(2, 'Category is required').max(80),
  deskTag: z.string().max(80).optional(),
  authorName: z.string().min(2, 'Author is required').max(120),
  authorRole: z.string().max(160).optional(),
  excerpt: z.string().min(10, 'Add a short summary (10+ characters)').max(400),
  pullQuote: z.string().max(500).optional(),
  body: z.string().min(50, 'The article body is too short').max(60_000),
  coverAlt: z.string().max(200).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  publishedAt: z.string().optional(),
});

export async function saveArticleAction(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const raw = Object.fromEntries(['title', 'slug', 'category', 'deskTag', 'authorName', 'authorRole', 'excerpt', 'pullQuote', 'body', 'coverAlt', 'status', 'publishedAt'].map((k) => [k, str(fd, k)]));
  const parsed = articleSchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((i) => (fields[String(i.path[0])] ||= i.message));
    return { error: 'Please fix the highlighted fields.', fields };
  }
  const v = parsed.data;
  const slug = slugify(v.slug || v.title);
  if (!slug) return { error: 'Could not create a URL slug from the title.', fields: { slug: 'Enter a slug' } };
  const clash = await db.query.articles.findFirst({ where: id ? and(eq(schema.articles.slug, slug), ne(schema.articles.id, id)) : eq(schema.articles.slug, slug) });
  if (clash) return { error: 'Another article already uses that URL.', fields: { slug: 'Choose a different slug' } };

  let cover: string | null = null;
  try { cover = await storeImage(fd.get('cover') as File | null, me.id); } catch (e) { return { error: (e as Error).message, fields: { cover: (e as Error).message } }; }

  const existing = id ? await db.query.articles.findFirst({ where: eq(schema.articles.id, id) }) : null;
  const publishedAt = v.status === 'PUBLISHED' ? (v.publishedAt ? new Date(v.publishedAt) : existing?.publishedAt ?? new Date()) : v.publishedAt ? new Date(v.publishedAt) : null;
  const values = {
    title: v.title, slug, category: v.category, deskTag: v.deskTag || null, authorName: v.authorName, authorRole: v.authorRole || null,
    excerpt: v.excerpt, pullQuote: v.pullQuote || null, body: v.body, coverAlt: v.coverAlt || null, status: v.status, publishedAt, updatedAt: new Date(),
    ...(cover ? { coverImage: cover } : fd.get('removeCover') === 'on' ? { coverImage: null } : {}),
  };
  let savedId = id;
  if (id) {
    await db.update(schema.articles).set(values).where(eq(schema.articles.id, id));
  } else {
    const [row] = await db.insert(schema.articles).values(values).returning({ id: schema.articles.id });
    savedId = row.id;
  }
  await audit(me.id, id ? 'update' : 'create', 'article', savedId!, `${v.status}: ${v.title}`);
  revalidatePublic(`/insights/${slug}`, ...(existing && existing.slug !== slug ? [`/insights/${existing.slug}`] : []));
  redirect(`/admin/articles/${savedId}?saved=1`);
}

export async function deleteArticleAction(id: string) {
  const me = await requireUser();
  const a = await db.query.articles.findFirst({ where: eq(schema.articles.id, id) });
  await db.delete(schema.articles).where(eq(schema.articles.id, id));
  await audit(me.id, 'delete', 'article', id, a?.title);
  if (a) revalidatePublic(`/insights/${a.slug}`);
  redirect('/admin/articles?deleted=1');
}

// ── Market levels ─────────────────────────────────────────────────────────
const quoteSchema = z.object({
  code: z.string().min(2).max(60),
  category: z.enum(['Bonds', 'T-Bills', 'Eurobonds', 'Money Market', 'Macro']),
  yieldPct: z.string().regex(/^\d{1,3}(\.\d{1,4})?$/, 'Use a number like 18.45'),
  changeBps: z.coerce.number().int().min(-5000).max(5000),
  tenor: z.string().max(20).optional(),
  price: z.string().regex(/^$|^\d{1,4}(\.\d{1,4})?$/, 'Use a number like 94.20').optional(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  visible: z.boolean(),
});

export async function saveQuoteAction(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const parsed = quoteSchema.safeParse({
    code: str(fd, 'code'), category: str(fd, 'category'), yieldPct: str(fd, 'yieldPct'), changeBps: str(fd, 'changeBps') || '0',
    tenor: str(fd, 'tenor'), price: str(fd, 'price'), sortOrder: str(fd, 'sortOrder') || '0', visible: fd.get('visible') === 'on',
  });
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${String(i.path[0])}: ${i.message}`).join(' · ') };
  const v = { ...parsed.data, tenor: parsed.data.tenor || null, price: parsed.data.price || null, updatedAt: new Date() };
  if (id) await db.update(schema.marketQuotes).set(v).where(eq(schema.marketQuotes.id, id));
  else await db.insert(schema.marketQuotes).values(v);
  await audit(me.id, id ? 'update' : 'create', 'market_quote', id ?? undefined, `${v.code} ${v.yieldPct}`);
  revalidatePublic();
  return { ok: id ? `Updated ${v.code}.` : `Added ${v.code}.` };
}

export async function deleteQuoteAction(id: string) {
  const me = await requireUser();
  await db.delete(schema.marketQuotes).where(eq(schema.marketQuotes.id, id));
  await audit(me.id, 'delete', 'market_quote', id);
  revalidatePublic();
  revalidatePath('/admin/market');
}

/** Marks all visible levels as re-confirmed today without changing values. */
export async function touchQuotesAction() {
  const me = await requireUser();
  await db.update(schema.marketQuotes).set({ updatedAt: new Date() }).where(eq(schema.marketQuotes.visible, true));
  await audit(me.id, 'confirm_all', 'market_quote');
  revalidatePublic();
  revalidatePath('/admin/market');
}

// ── Team ──────────────────────────────────────────────────────────────────
const memberSchema = z.object({
  name: z.string().min(2, 'Name is required').max(120),
  role: z.string().min(2, 'Role is required').max(120),
  group: z.enum(['Executive', 'Brokers', 'Governance']),
  bio: z.string().min(10, 'Add a short bio').max(2000),
  sortOrder: z.coerce.number().int().min(0).max(999),
  visible: z.boolean(),
});

export async function saveMemberAction(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const parsed = memberSchema.safeParse({ name: str(fd, 'name'), role: str(fd, 'role'), group: str(fd, 'group'), bio: str(fd, 'bio'), sortOrder: str(fd, 'sortOrder') || '0', visible: fd.get('visible') === 'on' });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((i) => (fields[String(i.path[0])] ||= i.message));
    return { error: 'Please fix the highlighted fields.', fields };
  }
  let photo: string | null = null;
  try { photo = await storeImage(fd.get('photo') as File | null, me.id, 1200); } catch (e) { return { error: (e as Error).message, fields: { photo: (e as Error).message } }; }
  const v = { ...parsed.data, updatedAt: new Date(), ...(photo ? { photo } : {}) };
  let savedId = id;
  if (id) await db.update(schema.teamMembers).set(v).where(eq(schema.teamMembers.id, id));
  else {
    let slug = slugify(v.name);
    if (await db.query.teamMembers.findFirst({ where: eq(schema.teamMembers.slug, slug) })) slug = `${slug}-${Date.now().toString(36)}`;
    const [row] = await db.insert(schema.teamMembers).values({ ...v, slug }).returning({ id: schema.teamMembers.id });
    savedId = row.id;
  }
  await audit(me.id, id ? 'update' : 'create', 'team_member', savedId!, v.name);
  revalidatePublic();
  redirect(`/admin/team?saved=1`);
}

export async function deleteMemberAction(id: string) {
  const me = await requireUser();
  await db.delete(schema.teamMembers).where(eq(schema.teamMembers.id, id));
  await audit(me.id, 'delete', 'team_member', id);
  revalidatePublic();
  redirect('/admin/team?deleted=1');
}

// ── Users (admins only) ───────────────────────────────────────────────────
const newUserSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(160),
  role: z.enum(['ADMIN', 'EDITOR']),
  password: z.string().min(12, 'Temporary password must be at least 12 characters'),
});

export async function createUserAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser('ADMIN');
  const parsed = newUserSchema.safeParse({ name: str(fd, 'name'), email: str(fd, 'email').toLowerCase(), role: str(fd, 'role'), password: String(fd.get('password') ?? '') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const exists = await db.query.users.findFirst({ where: eq(schema.users.email, parsed.data.email) });
  if (exists) return { error: 'A user with that email already exists.' };
  const [u] = await db.insert(schema.users).values({ name: parsed.data.name, email: parsed.data.email, role: parsed.data.role, passwordHash: await bcrypt.hash(parsed.data.password, 12) }).returning({ id: schema.users.id });
  await audit(me.id, 'create', 'user', u.id, parsed.data.email);
  revalidatePath('/admin/users');
  return { ok: `Created ${parsed.data.email}. Share the temporary password securely and ask them to change it under Account.` };
}

export async function updateUserAction(id: string, fd: FormData) {
  const me = await requireUser('ADMIN');
  const role = str(fd, 'role') === 'ADMIN' ? 'ADMIN' : 'EDITOR';
  const active = fd.get('active') === 'on';
  if (id === me.id && (role !== 'ADMIN' || !active)) redirect('/admin/users?self=1');
  await db.update(schema.users).set({ role, active, updatedAt: new Date() }).where(eq(schema.users.id, id));
  if (!active) await db.delete(schema.sessions).where(eq(schema.sessions.userId, id));
  await audit(me.id, 'update', 'user', id, `${role} active=${active}`);
  revalidatePath('/admin/users');
}
