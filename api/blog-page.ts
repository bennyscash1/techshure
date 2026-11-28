// GET /blog and /blog/{slug} (rewritten here by vercel.json): the app's index.html with the page's own head tags,
// so link previews (WhatsApp, Facebook, LinkedIn, X) and crawlers that do not run JavaScript see the post title,
// description, cover and JSON-LD. The browser then runs the app as usual (src/pages/BlogPost.tsx sets the same tags).
// The template is the built index.html, written into api/_spa-template.generated.ts by `vite build`
// (config/blog-build.ts). Any failure falls back to the plain template, so the page always loads.
import { isValidSlug, toPublic, toSummary } from '../src/blog/post.js';
import {
  BLOG_DEFAULT_IMAGE,
  BLOG_DESCRIPTION,
  BLOG_TITLE,
  absoluteImage,
  blogJsonLd,
  blogUrl,
  jsonLdText,
  postDescription,
  postJsonLd,
  postTitle,
  postUrl,
} from '../src/blog/seo.js';
import { PUBLIC_CACHE, routeParam } from './_blog-http.js';
import { publishedPosts } from './_blog-store.js';
import { SPA_TEMPLATE } from './_spa-template.generated.js';

type Head = {
  title: string;
  description: string;
  url: string;
  image: string;
  imageAlt: string;
  type: 'website' | 'article';
  published?: string;
  modified?: string;
  jsonLd: object[];
  /** The default image has known 1200x630 dimensions; covers do not. */
  customImage: boolean;
};

const attr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replaces a tag when the template has it; a changed template only loses that tag, never the page. */
function setTag(html: string, pattern: RegExp, replacement: string): string {
  return html.replace(pattern, () => replacement);
}

export function applyHead(template: string, head: Head): string {
  const meta = (a: 'name' | 'property', key: string) => new RegExp(`<meta ${a}="${key}" content="[^"]*" />`);
  const t = attr(head.title);
  const d = attr(head.description);
  const img = attr(head.image);
  let html = template;
  html = setTag(html, /<title>[^<]*<\/title>/, `<title>${t}</title>`);
  html = setTag(html, meta('name', 'description'), `<meta name="description" content="${d}" />`);
  html = setTag(html, meta('property', 'og:type'), `<meta property="og:type" content="${head.type}" />`);
  html = setTag(html, meta('property', 'og:title'), `<meta property="og:title" content="${t}" />`);
  html = setTag(html, meta('property', 'og:description'), `<meta property="og:description" content="${d}" />`);
  html = setTag(html, meta('property', 'og:url'), `<meta property="og:url" content="${attr(head.url)}" />`);
  html = setTag(html, meta('property', 'og:image'), `<meta property="og:image" content="${img}" />`);
  html = setTag(html, meta('property', 'og:image:secure_url'), `<meta property="og:image:secure_url" content="${img}" />`);
  html = setTag(html, meta('property', 'og:image:alt'), `<meta property="og:image:alt" content="${attr(head.imageAlt)}" />`);
  html = setTag(html, meta('name', 'twitter:image'), `<meta name="twitter:image" content="${img}" />`);
  html = setTag(html, meta('name', 'twitter:title'), `<meta name="twitter:title" content="${t}" />`);
  html = setTag(html, meta('name', 'twitter:description'), `<meta name="twitter:description" content="${d}" />`);
  html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${attr(head.url)}" />`);
  // The blog is Hebrew only: no English alternate, and the og:locale alternate goes too.
  html = html.replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g, '');
  html = html.replace(/\s*<meta property="og:locale:alternate" content="[^"]*" \/>/g, '');
  if (head.customImage) {
    html = html.replace(/\s*<meta property="og:image:(width|height|type)" content="[^"]*" \/>/g, '');
  }
  const extra = [
    ...(head.published ? [`<meta property="article:published_time" content="${attr(head.published)}" />`] : []),
    ...(head.modified ? [`<meta property="article:modified_time" content="${attr(head.modified)}" />`] : []),
    ...(head.type === 'article' ? ['<meta property="article:author" content="Tech-shure" />'] : []),
    ...head.jsonLd.map((data) => `<script type="application/ld+json" data-seo="blog">${jsonLdText(data)}</script>`),
  ];
  return html.replace('</head>', `    ${extra.join('\n    ')}\n  </head>`);
}

/** The built index.html; on a fresh dev setup (empty template) the deployed one, with the visitor's cookies. */
async function template(request: Request): Promise<string> {
  if (SPA_TEMPLATE) return SPA_TEMPLATE;
  const res = await fetch(new URL('/index.html', request.url), { headers: { cookie: request.headers.get('cookie') ?? '' } });
  if (!res.ok) throw new Error(`index.html: ${res.status}`);
  return res.text();
}

function html(body: string, status: number, cache: string): Response {
  return new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': cache } });
}

export async function GET(request: Request): Promise<Response> {
  let base: string;
  try {
    base = await template(request);
  } catch (err) {
    console.error('[blog-page] No HTML template', err instanceof Error ? err.message : 'unknown');
    return html('<!doctype html><meta charset="utf-8"><title>Tech-shure</title><p>Loading failed. Please refresh.</p>', 503, 'no-store');
  }

  const raw = new URL(request.url).searchParams.get('slug');
  const slug = raw === null ? null : routeParam(request, 'slug');
  try {
    const { posts, degraded } = await publishedPosts();
    const cache = degraded ? 'no-store' : PUBLIC_CACHE;

    if (slug === null || slug === '') {
      const head: Head = {
        title: BLOG_TITLE,
        description: BLOG_DESCRIPTION,
        url: blogUrl(),
        image: BLOG_DEFAULT_IMAGE,
        imageAlt: 'Tech-shure',
        type: 'website',
        jsonLd: blogJsonLd(posts.map(toSummary)),
        customImage: false,
      };
      return html(applyHead(base, head), 200, cache);
    }

    const found = isValidSlug(slug) ? posts.find((p) => p.slug === slug) : undefined;
    // Unknown posts: the app shows its not-found page; the status tells crawlers.
    if (!found) return html(base, 404, cache);
    const post = toPublic(found);
    const head: Head = {
      title: postTitle(post),
      description: postDescription(post),
      url: postUrl(post.slug),
      image: absoluteImage(post.coverImage?.url ?? BLOG_DEFAULT_IMAGE),
      imageAlt: post.coverImage?.alt ?? post.title,
      type: 'article',
      published: post.publishedAt,
      modified: post.updatedAt,
      jsonLd: postJsonLd(post),
      customImage: Boolean(post.coverImage),
    };
    return html(applyHead(base, head), 200, cache);
  } catch (err) {
    console.error('[blog-page] Head failed', err instanceof Error ? err.message : 'unknown');
    return html(base, 200, 'no-store');
  }
}
