// Small HTTP helpers for the blog and admin functions. The underscore keeps Vercel from deploying this file.

export const PUBLIC_CACHE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=600';
export const NO_STORE = 'no-store';

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': NO_STORE, ...headers } });
}

/** Admin responses: never cached, never indexed. */
export function adminJson(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return json(body, status, { 'X-Robots-Tag': 'noindex, nofollow', ...headers });
}

export function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
}

/**
 * Cross-site requests are refused: when the browser sends an Origin, its host must be this site's host.
 * (The session cookie is SameSite=Strict as well; this is a second line.)
 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? new URL(request.url).host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads a JSON body up to `maxBytes`. Returns undefined for a missing, oversized or invalid body. */
export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  try {
    const raw = await request.text();
    if (!raw || raw.length > maxBytes) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/** A query parameter, or the last path segment (Vercel dynamic routes such as api/blog/[slug].ts). */
export function routeParam(request: Request, name: string): string {
  const url = new URL(request.url);
  const raw = url.searchParams.get(name) ?? url.pathname.split('/').filter(Boolean).pop() ?? '';
  try {
    return decodeURIComponent(raw).normalize('NFC');
  } catch {
    return raw;
  }
}
