// GET /api/blog: published posts (repo and admin), newest first, without the body.
import { toSummary } from '../../src/blog/post.js';
import { json, PUBLIC_CACHE } from '../_blog-http.js';
import { publishedPosts } from '../_blog-store.js';

export async function GET(): Promise<Response> {
  const { posts, degraded } = await publishedPosts();
  return json({ posts: posts.map(toSummary) }, 200, { 'Cache-Control': degraded ? 'no-store' : PUBLIC_CACHE });
}
