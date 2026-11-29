// Admin login for the blog: one fixed user from Vercel env vars, an HMAC-signed session cookie,
// and a best-effort per-IP limit on failed logins. Secrets are never logged or returned.
//   BLOG_ADMIN_USER, BLOG_ADMIN_PASSWORD   required; without them every login fails (closed)
//   BLOG_SESSION_SECRET                    optional HMAC key; otherwise derived from the password
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'ts_admin';
const SESSION_DAYS = 7;
const SESSION_SECONDS = SESSION_DAYS * 24 * 60 * 60;
const KEY_SALT = 'tech-shure-blog-session-key-v1';

type Credentials = { user: string; password: string };

function credentials(): Credentials | null {
  const user = process.env.BLOG_ADMIN_USER?.trim() ?? '';
  const password = process.env.BLOG_ADMIN_PASSWORD ?? '';
  return user && password ? { user, password } : null;
}

export const authConfigured = () => credentials() !== null;

const sha256 = (value: string) => createHash('sha256').update(value, 'utf8').digest();

function sessionKey(creds: Credentials): Buffer {
  const secret = process.env.BLOG_SESSION_SECRET ?? '';
  return secret ? sha256(secret) : sha256(`${creds.password}${KEY_SALT}`);
}

/** Constant-time comparison of the SHA-256 hashes (equal length, so timingSafeEqual never throws). */
const sameHash = (a: string, b: string) => timingSafeEqual(sha256(a), sha256(b));

export function credentialsMatch(user: string, password: string): boolean {
  const creds = credentials();
  if (!creds) return false;
  // Both comparisons always run.
  const userOk = sameHash(user, creds.user);
  const passOk = sameHash(password, creds.password);
  return userOk && passOk;
}

const b64url = (buf: Buffer) => buf.toString('base64url');

function sign(payload: string, key: Buffer): string {
  return b64url(createHmac('sha256', key).update(payload).digest());
}

/** A signed token "payload.signature"; the payload carries the user hash and the expiry (unix seconds). */
export function createSessionToken(now = Date.now()): string | null {
  const creds = credentials();
  if (!creds) return null;
  const payload = b64url(
    Buffer.from(JSON.stringify({ u: b64url(sha256(creds.user)).slice(0, 16), exp: Math.floor(now / 1000) + SESSION_SECONDS })),
  );
  return `${payload}.${sign(payload, sessionKey(creds))}`;
}

export function verifySessionToken(token: string | undefined, now = Date.now()): boolean {
  const creds = credentials();
  if (!creds || !token) return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return false;
  const expected = Buffer.from(sign(payload, sessionKey(creds)));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { u?: unknown; exp?: unknown };
    return data.u === b64url(sha256(creds.user)).slice(0, 16) && typeof data.exp === 'number' && data.exp > now / 1000;
  } catch {
    return false;
  }
}

export function readCookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return undefined;
}

export const isAdmin = (request: Request) => verifySessionToken(readCookie(request, SESSION_COOKIE));

export const sessionCookie = (token: string) =>
  `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`;

export const clearedSessionCookie = () => `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

/* ---------------- Failed-login limit (in memory, per function instance: best effort) ---------------- */

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; first: number }>();

export function isLockedOut(ip: string, now = Date.now()): boolean {
  const entry = failures.get(ip);
  if (!entry) return false;
  if (now - entry.first > WINDOW_MS) {
    failures.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

export function recordFailure(ip: string, now = Date.now()): void {
  const entry = failures.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) failures.set(ip, { count: 1, first: now });
  else entry.count++;
  // Keep the map small on a long-lived instance.
  if (failures.size > 5000) {
    for (const [key, value] of failures) if (now - value.first > WINDOW_MS) failures.delete(key);
  }
}

export function clearFailures(ip: string): void {
  failures.delete(ip);
}
