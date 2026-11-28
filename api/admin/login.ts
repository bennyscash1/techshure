// POST /api/admin/login { user, password }: sets the admin session cookie.
import { adminJson, clientIp, readJson, sameOrigin } from '../_blog-http.js';
import {
  authConfigured,
  clearFailures,
  createSessionToken,
  credentialsMatch,
  isLockedOut,
  recordFailure,
  sessionCookie,
} from '../_admin-auth.js';

const NOT_CONFIGURED = 'הכניסה לניהול עדיין לא הוגדרה. צריך להגדיר שם משתמש וסיסמה למנהל בהגדרות השרת ב-Vercel.';

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return adminJson({ error: 'הבקשה נחסמה.' }, 403);
  if (!authConfigured()) return adminJson({ error: NOT_CONFIGURED }, 503);

  const ip = clientIp(request);
  if (isLockedOut(ip)) return adminJson({ error: 'יותר מדי ניסיונות כושלים. נסו שוב בעוד 15 דקות.' }, 429);

  const body = (await readJson(request, 4_000)) as { user?: unknown; password?: unknown } | undefined;
  const user = typeof body?.user === 'string' ? body.user.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!user || !password || !credentialsMatch(user, password)) {
    recordFailure(ip);
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 600));
    return adminJson({ error: 'שם משתמש או סיסמה שגויים.' }, 401);
  }

  const token = createSessionToken();
  if (!token) return adminJson({ error: NOT_CONFIGURED }, 503);
  clearFailures(ip);
  return adminJson({ ok: true }, 200, { 'Set-Cookie': sessionCookie(token) });
}
