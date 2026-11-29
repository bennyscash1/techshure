// Admin posts (every method checks the session):
//   GET                  all Blob posts (every status) and the read-only repo posts
//   POST     { ...post } create
//   PUT ?id= { ...post } update (replaces the editable fields)
//   DELETE ?id=          delete
// A cover image we uploaded is deleted with its post, and an old cover is deleted after it is replaced
// (only when no other post still uses it; a failed image delete never fails the request).
import { validatePostInput, type BlogPost, type PostInput } from '../../src/blog/post.js';
import { adminJson, readJson, sameOrigin } from '../_blog-http.js';
import { isAdmin } from '../_admin-auth.js';
import {
  deleteBlobPost,
  deleteUnusedImage,
  getBlobPost,
  hasBlob,
  isPostId,
  listBlobPosts,
  newPostId,
  repoPosts,
  saveBlobPost,
} from '../_blog-store.js';

const MAX_BODY = 200_000;
const INVALID = 'יש לתקן את השדות המסומנים.';

function guard(request: Request, write: boolean): Response | null {
  if (write && !sameOrigin(request)) return adminJson({ error: 'הבקשה נחסמה.' }, 403);
  if (!isAdmin(request)) return adminJson({ error: 'צריך להתחבר מחדש.' }, 401);
  if (!hasBlob()) return adminJson({ error: 'האחסון של הבלוג לא מחובר (Vercel Blob).' }, 503);
  return null;
}

function failed(err: unknown): Response {
  console.error('[admin] Blob operation failed', err instanceof Error ? err.message : 'unknown');
  return adminJson({ error: 'הפעולה נכשלה. נסו שוב בעוד רגע.' }, 502);
}

async function save(input: PostInput, existing: BlogPost | null): Promise<Response> {
  const all = await listBlobPosts();
  if (all.some((p) => p.slug === input.slug && p.id !== existing?.id)) {
    return adminJson({ error: INVALID, errors: { slug: 'הכתובת הזו כבר בשימוש בפוסט אחר.' } }, 409);
  }
  const now = new Date().toISOString();
  const publishedAt = existing?.publishedAt ?? (input.status === 'published' ? now : undefined);
  const post: BlogPost = {
    ...input,
    id: existing?.id ?? newPostId(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    ...(publishedAt ? { publishedAt } : {}),
    source: 'blob',
  };
  await saveBlobPost(post);
  const oldCover = existing?.coverImage?.url;
  if (oldCover && oldCover !== post.coverImage?.url) {
    await deleteUnusedImage(oldCover, [post, ...all.filter((p) => p.id !== post.id)]);
  }
  return adminJson({ post }, existing ? 200 : 201);
}

async function readInput(request: Request): Promise<{ input: PostInput } | { response: Response }> {
  const checked = validatePostInput(await readJson(request, MAX_BODY));
  return checked.ok ? { input: checked.value } : { response: adminJson({ error: INVALID, errors: checked.errors }, 400) };
}

const idParam = (request: Request) => new URL(request.url).searchParams.get('id') ?? '';

export async function GET(request: Request): Promise<Response> {
  const denied = guard(request, false);
  if (denied) return denied;
  try {
    return adminJson({ posts: await listBlobPosts(), repoPosts: repoPosts() });
  } catch (err) {
    return failed(err);
  }
}

export async function POST(request: Request): Promise<Response> {
  const denied = guard(request, true);
  if (denied) return denied;
  const body = await readInput(request);
  if ('response' in body) return body.response;
  try {
    return await save(body.input, null);
  } catch (err) {
    return failed(err);
  }
}

export async function PUT(request: Request): Promise<Response> {
  const denied = guard(request, true);
  if (denied) return denied;
  const id = idParam(request);
  if (!isPostId(id)) return adminJson({ error: 'הפוסט לא נמצא.' }, 404);
  const body = await readInput(request);
  if ('response' in body) return body.response;
  try {
    const existing = await getBlobPost(id);
    if (!existing) return adminJson({ error: 'הפוסט לא נמצא (ייתכן שנמחק).' }, 404);
    return await save(body.input, existing);
  } catch (err) {
    return failed(err);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const denied = guard(request, true);
  if (denied) return denied;
  const id = idParam(request);
  if (!isPostId(id)) return adminJson({ error: 'הפוסט לא נמצא.' }, 404);
  try {
    // Read the posts first, for the cover to clean up. If that fails, the post is still deleted.
    let all: BlogPost[] | null = null;
    try {
      all = await listBlobPosts();
    } catch {
      console.error('[admin] Could not read posts before delete; the cover image is kept');
    }
    await deleteBlobPost(id);
    if (all) await deleteUnusedImage(all.find((p) => p.id === id)?.coverImage?.url, all.filter((p) => p.id !== id));
    return adminJson({ ok: true });
  } catch (err) {
    return failed(err);
  }
}
