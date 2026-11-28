// GET /api/blog/{slug}: one published post, plus up to 3 more posts for the end of the page.
import { isValidSlug, toPublic, toSummary } from '../../src/blog/post.js';
import { json, PUBLIC_CACHE, routeParam } from '../_blog-http.js';
import { publishedPosts } from '../_blog-store.js';

export async function GET(request: Request): Promise<Response> {
  const slug = routeParam(request, 'slug');
  if (!isValidSlug(slug)) return json({ error: 'not-found' }, 404, { 'Cache-Control': PUBLIC_CACHE });
  const { posts, degraded } = await publishedPosts();
  const cache = degraded ? 'no-store' : PUBLIC_CACHE;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return json({ error: 'not-found' }, 404, { 'Cache-Control': cache });
  const more = posts.filter((p) => p.slug !== slug).slice(0, 3).map(toSummary);
  return json({ post: toPublic(post), more }, 200, { 'Cache-Control': cache });
}
