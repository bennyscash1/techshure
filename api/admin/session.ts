// GET /api/admin/session: whether the browser has a valid admin session, and whether login is set up at all.
import { adminJson } from '../_blog-http.js';
import { authConfigured, isAdmin } from '../_admin-auth.js';
import { hasBlob } from '../_blog-store.js';

export async function GET(request: Request): Promise<Response> {
  const authenticated = isAdmin(request);
  return adminJson({ authenticated, configured: authConfigured(), ...(authenticated ? { storage: hasBlob() } : {}) });
}
