import 'server-only';
import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { and, eq, gt, lt } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db, schema } from './db';
import type { User } from './db/schema';

export const SESSION_COOKIE = 'kp_session';
const SESSION_DAYS = 7;
// bcrypt hash of a random string: compared against when the email is unknown, so timing doesn't reveal accounts
const DUMMY_HASH = '$2b$12$68lGFOMVj2MVDrlOPfMBWuIExnAhB9Q7NyI3A8a5pMRwlzN7AeZSG';

const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

export type SessionUser = Pick<User, 'id' | 'email' | 'name' | 'role'>;

export async function verifyCredentials(email: string, password: string): Promise<User | null> {
  const user = await db.query.users.findFirst({ where: eq(schema.users.email, email.trim().toLowerCase()) });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok || !user.active) return null;
  return user;
}

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const h = await headers();
  await db.insert(schema.sessions).values({ id: hashToken(token), userId, expiresAt, userAgent: h.get('user-agent')?.slice(0, 300) });
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, userId));
  // opportunistic cleanup of expired sessions
  await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date()));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await db
    .select({ id: schema.users.id, email: schema.users.email, name: schema.users.name, role: schema.users.role, active: schema.users.active })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.sessions.userId, schema.users.id))
    .where(and(eq(schema.sessions.id, hashToken(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  const u = rows[0];
  if (!u || !u.active) return null;
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(schema.sessions).where(eq(schema.sessions.id, hashToken(token)));
  jar.delete(SESSION_COOKIE);
}

/** Use in admin pages and server actions. Redirects to login when unauthenticated. */
export async function requireUser(role?: 'ADMIN'): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect('/admin/login');
  if (role === 'ADMIN' && user.role !== 'ADMIN') redirect('/admin?denied=1');
  return user;
}

export async function audit(userId: string | null, action: string, entity: string, entityId?: string, detail?: string) {
  await db.insert(schema.auditLog).values({ userId, action, entity, entityId, detail: detail?.slice(0, 500) });
}

export async function clientIpHash() {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? h.get('x-real-ip') ?? 'unknown').split(',')[0].trim();
  return crypto.createHmac('sha256', process.env.AUTH_SECRET ?? 'dev').update(ip).digest('hex').slice(0, 32);
}
