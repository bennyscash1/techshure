// Head data of the blog pages: titles, descriptions, canonical URLs and JSON-LD.
// Shared by the site (src/i18n/seo.ts via the blog pages) and api/blog-page.ts (raw HTML for link previews).
import type { PostSummary, PublicPost } from './post.js';

export const BLOG_SITE_URL = 'https://www.tech-shure.dev';
export const BLOG_LOGO = `${BLOG_SITE_URL}/logo.png`;
/** Preview image for the list page and posts without a cover. */
export const BLOG_DEFAULT_IMAGE = `${BLOG_SITE_URL}/og-tech-shure-2026b.jpg`;

export const BLOG_TITLE = 'בלוג | Tech-shure';
export const BLOG_NAME = 'הבלוג של Tech-shure';
export const BLOG_DESCRIPTION = 'מאמרים קצרים ומעשיים לבעלי עסקים על מערכות, אוטומציה ו-AI בעסק. כל מאמר עונה על שאלה אחת.';

export const blogUrl = () => `${BLOG_SITE_URL}/blog`;
export const postPath = (slug: string) => `/blog/${encodeURIComponent(slug)}`;
export const postUrl = (slug: string) => `${BLOG_SITE_URL}${postPath(slug)}`;

export const postTitle = (post: Pick<PublicPost, 'title' | 'seoTitle'>) => post.seoTitle || `${post.title} | Tech-shure`;
export const postDescription = (post: Pick<PublicPost, 'excerpt' | 'seoDescription'>) => post.seoDescription || post.excerpt;

/** Absolute URL of an image (covers may be site-relative). */
export const absoluteImage = (url: string) => (url.startsWith('/') ? `${BLOG_SITE_URL}${url}` : url);

const ORGANIZATION = {
  '@type': 'Organization',
  name: 'Tech-shure',
  url: `${BLOG_SITE_URL}/`,
  logo: { '@type': 'ImageObject', url: BLOG_LOGO },
};

export function postJsonLd(post: PublicPost): object[] {
  const url = postUrl(post.slug);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: postDescription(post),
      image: absoluteImage(post.coverImage?.url ?? BLOG_DEFAULT_IMAGE),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      inLanguage: 'he-IL',
      url,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      author: ORGANIZATION,
      publisher: ORGANIZATION,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'דף הבית', item: `${BLOG_SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'בלוג', item: blogUrl() },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ];
}

export function blogJsonLd(posts: PostSummary[]): object[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: BLOG_NAME,
      description: BLOG_DESCRIPTION,
      url: blogUrl(),
      inLanguage: 'he-IL',
      publisher: ORGANIZATION,
      blogPost: posts.slice(0, 20).map((p) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        url: postUrl(p.slug),
        datePublished: p.publishedAt,
        author: ORGANIZATION,
      })),
    },
  ];
}

/** JSON for a <script type="application/ld+json"> tag; "<" is escaped so the text can never close the tag. */
export const jsonLdText = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
