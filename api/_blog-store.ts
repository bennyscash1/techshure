// Blog storage: one JSON document per post in Vercel Blob (blog/posts/{id}.json), images under blog/images/,
// plus the read-only posts from content/blog/*.md (bundled at build time). The SDK reads BLOB_READ_WRITE_TOKEN,
// which Vercel provides for the connected store. Without it (local dev) only the repo posts exist.
import { randomBytes } from 'node:crypto';
import { del, list, put } from '@vercel/blob';
import { isPublished, mergePosts, parseStoredPost, repoPostFromFile, type BlogPost } from '../src/blog/post.js';
import { REPO_POST_FILES } from './_repo-posts.generated.js';

const POSTS_PREFIX = 'blog/posts/';
const IMAGES_PREFIX = 'blog/images/';

export const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export const isPostId = (id: string) => /^[a-z0-9]{6,40}$/.test(id);

export const newPostId = () => `${Date.now().toString(36)}${randomBytes(6).toString('hex')}`;

const postPath = (id: string) => `${POSTS_PREFIX}${id}.json`;

/* ---------------- Repo posts ---------------- */

let repoCache: BlogPost[] | null = null;

export function repoPosts(): BlogPost[] {
  if (!repoCache) {
    repoCache = [];
    for (const file of REPO_POST_FILES) {
      const result = repoPostFromFile(file.name, file.source);
      if ('post' in result) repoCache.push(result.post);
      else console.error('[blog] Skipped repo post', result.error);
    }
  }
  return repoCache;
}

/* ---------------- Blob posts ---------------- */

/** The version query defeats the Blob CDN cache after an overwrite. */
async function readPost(url: string, uploadedAt: Date): Promise<BlogPost | null> {
  const res = await fetch(`${url}?v=${uploadedAt.getTime()}`);
  if (!res.ok) return null;
  const post = parseStoredPost(await res.json());
  if (!post) console.error('[blog] Invalid post document', url);
  return post;
}

export async function listBlobPosts(): Promise<BlogPost[]> {
  if (!hasBlob()) return [];
  const blobs: { url: string; uploadedAt: Date; pathname: string }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: POSTS_PREFIX, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  const posts = await Promise.all(blobs.filter((b) => b.pathname.endsWith('.json')).map((b) => readPost(b.url, b.uploadedAt)));
  return posts.filter((p): p is BlogPost => p !== null);
}

export async function getBlobPost(id: string): Promise<BlogPost | null> {
  if (!hasBlob() || !isPostId(id)) return null;
  const { blobs } = await list({ prefix: postPath(id), limit: 1 });
  const blob = blobs.find((b) => b.pathname === postPath(id));
  return blob ? readPost(blob.url, blob.uploadedAt) : null;
}

export async function saveBlobPost(post: BlogPost): Promise<void> {
  const { source: _source, ...stored } = post;
  await put(postPath(post.id), JSON.stringify(stored), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json; charset=utf-8',
    cacheControlMaxAge: 60,
  });
}

export async function deleteBlobPost(id: string): Promise<void> {
  if (isPostId(id)) await del(postPath(id));
}

/**
 * True only for an image we uploaded ourselves: a Vercel Blob storage host and a path under blog/images/.
 * Anything else (a repo image, an outside link) is never deleted.
 */
export function isOwnImageUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('.blob.vercel-storage.com') && u.pathname.startsWith(`/${IMAGES_PREFIX}`);
  } catch {
    return false;
  }
}

/**
 * Deletes a cover image that is no longer used: only our own uploads, and only when none of `stillUsing`
 * (the remaining Blob posts) nor any repo post has it as a cover or inside the content. Never throws: a failed delete only leaves an
 * unused file behind, so it must not fail the request.
 */
export async function deleteUnusedImage(url: string | undefined, stillUsing: BlogPost[]): Promise<void> {
  if (!isOwnImageUrl(url)) return;
  if ([...stillUsing, ...repoPosts()].some((p) => p.coverImage?.url === url || p.content.includes(url))) return;
  try {
    await del(url);
  } catch (err) {
    console.error('[blog] Unused image was not deleted', err instanceof Error ? err.message : 'unknown');
  }
}

export async function uploadImage(bytes: Uint8Array, contentType: string, ext: string): Promise<string> {
  const { url } = await put(`${IMAGES_PREFIX}image.${ext}`, Buffer.from(bytes), {
    access: 'public',
    addRandomSuffix: true,
    contentType,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
  return url;
}

/* ---------------- Public view ---------------- */

/**
 * Every published post, newest first (repo and Blob merged; the same slug in both: Blob wins).
 * `degraded` is true when Blob could not be read, so callers should not cache the result for long.
 */
export async function publishedPosts(): Promise<{ posts: (BlogPost & { publishedAt: string })[]; degraded: boolean }> {
  let blob: BlogPost[] = [];
  let degraded = false;
  try {
    blob = await listBlobPosts();
  } catch (err) {
    degraded = true;
    console.error('[blog] Blob read failed', err instanceof Error ? err.message : 'unknown');
  }
  return { posts: mergePosts(repoPosts(), blob).filter(isPublished), degraded };
}
