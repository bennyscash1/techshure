// GET /sitemap.xml (rewritten here by vercel.json): every page in both languages with hreflang alternates
// (Hebrew is x-default), then the blog (Hebrew only): /blog and every published post.
// New pages: add their base (Hebrew) path to PAGES.
import { postUrl } from '../src/blog/seo.js';
import { publishedPosts } from './_blog-store.js';

const SITE = 'https://www.tech-shure.dev';

const SOLUTION_SLUGS = ['phone-answering', 'whatsapp-bot', 'crm-erp', 'landing-page', 'custom-system', 'ai-consulting'];
const PAGES = ['/', '/solutions', ...SOLUTION_SLUGS.map((s) => `/solutions/${s}`), '/modules'];

const he = (base: string) => (base === '/' ? `${SITE}/` : `${SITE}${base}`);
const en = (base: string) => `${SITE}/en${base === '/' ? '' : base}`;

const xml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

function pageEntries(base: string): string {
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="he" href="${he(base)}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${en(base)}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${he(base)}" />`,
  ].join('\n');
  return [he(base), en(base)].map((loc) => `  <url>\n    <loc>${loc}</loc>\n${alternates}\n  </url>`).join('\n');
}

const blogEntry = (loc: string, lastmod?: string) =>
  `  <url>\n    <loc>${xml(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''}\n  </url>`;

export async function GET(): Promise<Response> {
  const { posts, degraded } = await publishedPosts();
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...PAGES.map(pageEntries),
    blogEntry(`${SITE}/blog`, posts[0]?.updatedAt),
    ...posts.map((p) => blogEntry(postUrl(p.slug), p.updatedAt)),
    '</urlset>',
    '',
  ].join('\n');
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': degraded ? 'no-store' : 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
