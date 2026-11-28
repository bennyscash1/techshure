// Admin API calls. The session is an httpOnly cookie, sent automatically (same origin).
import type { BlogPost, FieldErrors, PostInput } from '../../blog/post';

export type ApiResult<T> = ({ ok: true } & T) | { ok: false; status: number; error: string; errors?: FieldErrors };

async function call<T>(path: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(path, { credentials: 'same-origin', ...init, headers: { Accept: 'application/json', ...init.headers } });
  } catch {
    return { ok: false, status: 0, error: 'אין חיבור לשרת. בדקו את האינטרנט ונסו שוב.' };
  }
  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON error page.
  }
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error: typeof data.error === 'string' ? data.error : 'משהו השתבש. נסו שוב.',
      errors: (data.errors as FieldErrors | undefined) ?? undefined,
    };
  }
  return { ok: true, ...(data as T) };
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const getSession = () => call<{ authenticated: boolean; configured: boolean; storage?: boolean }>('/api/admin/session');
export const login = (user: string, password: string) => call<object>('/api/admin/login', jsonInit('POST', { user, password }));
export const logout = () => call<object>('/api/admin/logout', { method: 'POST' });
export const listPosts = () => call<{ posts: BlogPost[]; repoPosts: BlogPost[] }>('/api/admin/posts');
export const createPost = (input: PostInput) => call<{ post: BlogPost }>('/api/admin/posts', jsonInit('POST', input));
export const updatePost = (id: string, input: PostInput) =>
  call<{ post: BlogPost }>(`/api/admin/posts?id=${encodeURIComponent(id)}`, jsonInit('PUT', input));
export const deletePost = (id: string) => call<object>(`/api/admin/posts?id=${encodeURIComponent(id)}`, { method: 'DELETE' });

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export async function uploadImage(file: File): Promise<ApiResult<{ url: string }>> {
  if (!IMAGE_TYPES.includes(file.type)) return { ok: false, status: 415, error: 'אפשר להעלות רק JPG, PNG או WEBP.' };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, status: 413, error: 'התמונה גדולה מדי (עד 4MB).' };
  return call<{ url: string }>('/api/admin/upload', { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
}

/** The editable fields of a stored post. */
export const toInput = (post: BlogPost): PostInput => ({
  title: post.title,
  slug: post.slug,
  excerpt: post.excerpt,
  content: post.content,
  status: post.status,
  ...(post.coverImage ? { coverImage: post.coverImage } : {}),
  ...(post.seoTitle ? { seoTitle: post.seoTitle } : {}),
  ...(post.seoDescription ? { seoDescription: post.seoDescription } : {}),
});
