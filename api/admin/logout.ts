// POST /api/admin/logout: clears the admin session cookie.
import { adminJson, sameOrigin } from '../_blog-http.js';
import { clearedSessionCookie } from '../_admin-auth.js';

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return adminJson({ error: 'הבקשה נחסמה.' }, 403);
  return adminJson({ ok: true }, 200, { 'Set-Cookie': clearedSessionCookie() });
}
