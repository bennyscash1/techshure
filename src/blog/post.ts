// Blog post model, slugs, validation and the repo file format (content/blog/*.md).
// Shared by the site and the api/ functions, so relative imports carry the .js extension (Node ESM on Vercel).
import { readingMinutes, safeImageUrl } from './markdown.js';

export type PostStatus = 'draft' | 'published';

export interface PostImage {
  url: string;
  alt: string;
}

/** A blog post as stored (one JSON document per post in Vercel Blob). Dates are ISO 8601 strings. */
export interface BlogPost {
  id: string;
  /** URL segment: /blog/{slug}. Hebrew letters, latin letters, digits and hyphens. */
  slug: string;
  title: string;
  /** Short summary on cards; also the default meta description. */
  excerpt: string;
  /** Body in the markdown subset (./markdown.ts). */
  content: string;
  coverImage?: PostImage;
  status: PostStatus;
  createdAt: string;
  updatedAt: string;
  /** Set the first time the post is published. */
  publishedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  /** Where the post comes from: the admin (Blob) or a markdown file in the repo. Not stored. */
  source?: 'blob' | 'repo';
}

/** What the post editor sends. The server sets id and dates. */
export type PostInput = Pick<BlogPost, 'title' | 'slug' | 'excerpt' | 'content' | 'status' | 'coverImage' | 'seoTitle' | 'seoDescription'>;

/** A published post on cards (no body). */
export interface PostSummary {
  slug: string;
  title: string;
  excerpt: string;
  coverImage?: PostImage;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
}

/** A published post as the public API returns it. */
export interface PublicPost extends PostSummary {
  content: string;
  seoTitle?: string;
  seoDescription?: string;
}

export const LIMITS = {
  title: 120,
  slug: 120,
  excerpt: 300,
  content: 60_000,
  coverUrl: 1000,
  coverAlt: 200,
  seoTitle: 70,
  seoDescription: 170,
} as const;

const SLUG_RE = /^[a-z0-9א-ת]+(?:-[a-z0-9א-ת]+)*$/;

export function isValidSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= LIMITS.slug && SLUG_RE.test(slug);
}

/** Builds a URL slug from a Hebrew or English title: letters, digits and single hyphens. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFC')
    .replace(/[֑-ׇ]/g, '') // niqqud and cantillation marks
    .replace(/["'`׳״’”]/g, '')
    .replace(/[^a-z0-9א-ת]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, '');
}

export function isPublished(post: BlogPost): post is BlogPost & { publishedAt: string } {
  return post.status === 'published' && Boolean(post.publishedAt);
}

/** Newest first, by publish date (drafts by last update). */
export function sortPosts<T extends BlogPost>(posts: T[]): T[] {
  const key = (p: BlogPost) => p.publishedAt ?? p.updatedAt;
  return [...posts].sort((a, b) => key(b).localeCompare(key(a)));
}

/** Repo posts and Blob posts together. The same slug in both: the Blob post wins (also when it is a draft). */
export function mergePosts(repo: BlogPost[], blob: BlogPost[]): BlogPost[] {
  const bySlug = new Map<string, BlogPost>();
  for (const p of repo) bySlug.set(p.slug, p);
  for (const p of blob) bySlug.set(p.slug, p);
  return sortPosts([...bySlug.values()]);
}

export function toSummary(post: BlogPost & { publishedAt: string }): PostSummary {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    ...(post.coverImage ? { coverImage: post.coverImage } : {}),
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    readingMinutes: readingMinutes(post.content),
  };
}

export function toPublic(post: BlogPost & { publishedAt: string }): PublicPost {
  return {
    ...toSummary(post),
    content: post.content,
    ...(post.seoTitle ? { seoTitle: post.seoTitle } : {}),
    ...(post.seoDescription ? { seoDescription: post.seoDescription } : {}),
  };
}

/* ---------------- Validation (server side, also used by the editor) ---------------- */

export type FieldErrors = Partial<Record<keyof PostInput | 'coverUrl' | 'coverAlt' | 'form', string>>;

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
/** Control characters other than tab and newline. */
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

/**
 * Checks raw editor input. Accepts either { coverImage: { url, alt } } or flat { coverUrl, coverAlt }.
 * Returns the cleaned input or Hebrew error messages per field.
 */
export function validatePostInput(raw: unknown): { ok: true; value: PostInput } | { ok: false; errors: FieldErrors } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, errors: { form: 'הבקשה לא תקינה.' } };
  const r = raw as Record<string, unknown>;
  const cover = r.coverImage && typeof r.coverImage === 'object' ? (r.coverImage as Record<string, unknown>) : {};
  const title = str(r.title);
  const slug = str(r.slug);
  const excerpt = str(r.excerpt);
  const content = typeof r.content === 'string' ? r.content.replace(/\r\n?/g, '\n').trim() : '';
  const coverUrl = str(cover.url ?? r.coverUrl);
  const coverAlt = str(cover.alt ?? r.coverAlt);
  const seoTitle = str(r.seoTitle);
  const seoDescription = str(r.seoDescription);
  const status = r.status === 'published' ? 'published' : r.status === 'draft' || r.status === undefined ? 'draft' : null;

  const errors: FieldErrors = {};
  const tooLong = (n: number) => `עד ${n} תווים.`;

  if (!title) errors.title = 'צריך כותרת.';
  else if (title.length > LIMITS.title) errors.title = tooLong(LIMITS.title);

  if (!slug) errors.slug = 'צריך כתובת לפוסט.';
  else if (!isValidSlug(slug)) errors.slug = 'רק אותיות בעברית או באנגלית קטנה, ספרות ומקפים בודדים.';

  if (!excerpt) errors.excerpt = 'צריך תקציר קצר.';
  else if (excerpt.length > LIMITS.excerpt) errors.excerpt = tooLong(LIMITS.excerpt);

  if (content.length > LIMITS.content) errors.content = tooLong(LIMITS.content);
  else if (status === 'published' && !content) errors.content = 'אי אפשר לפרסם פוסט בלי תוכן.';

  if (coverUrl) {
    if (coverUrl.length > LIMITS.coverUrl || !safeImageUrl(coverUrl)) errors.coverUrl = 'כתובת התמונה לא תקינה.';
    if (!coverAlt) errors.coverAlt = 'צריך תיאור קצר לתמונה (לנגישות ולגוגל).';
    else if (coverAlt.length > LIMITS.coverAlt) errors.coverAlt = tooLong(LIMITS.coverAlt);
  }

  if (seoTitle.length > LIMITS.seoTitle) errors.seoTitle = tooLong(LIMITS.seoTitle);
  if (seoDescription.length > LIMITS.seoDescription) errors.seoDescription = tooLong(LIMITS.seoDescription);
  if (!status) errors.status = 'סטטוס לא תקין.';

  for (const [key, value] of Object.entries({ title, slug, excerpt, coverAlt, seoTitle, seoDescription })) {
    if (CONTROL.test(value) || value.includes('\n')) errors[key as keyof FieldErrors] ??= 'השדה מכיל תווים לא תקינים.';
  }
  if (CONTROL.test(content.replace(/\t/g, ''))) errors.content ??= 'התוכן מכיל תווים לא תקינים.';

  if (Object.keys(errors).length || !status) return { ok: false, errors };
  return {
    ok: true,
    value: {
      title,
      slug,
      excerpt,
      content,
      status,
      ...(coverUrl ? { coverImage: { url: coverUrl, alt: coverAlt } } : {}),
      ...(seoTitle ? { seoTitle } : {}),
      ...(seoDescription ? { seoDescription } : {}),
    },
  };
}

/** Checks a stored document (from Blob). Returns null when it is not a valid post. */
export function parseStoredPost(json: unknown): BlogPost | null {
  if (!json || typeof json !== 'object') return null;
  const r = json as Record<string, unknown>;
  const checked = validatePostInput(r);
  const iso = (v: unknown) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : undefined);
  const id = typeof r.id === 'string' && /^[a-z0-9]{6,40}$/.test(r.id) ? r.id : undefined;
  const createdAt = iso(r.createdAt);
  const updatedAt = iso(r.updatedAt);
  if (!checked.ok || !id || !createdAt || !updatedAt) return null;
  const publishedAt = iso(r.publishedAt);
  return { ...checked.value, id, createdAt, updatedAt, ...(publishedAt ? { publishedAt } : {}), source: 'blob' };
}

/* ---------------- Repo posts: content/blog/*.md ---------------- */

/** Splits "---\nkey: value\n---\nbody". Values may be wrapped in single or double quotes. */
export function parseFrontMatter(source: string): { data: Record<string, string>; body: string } | null {
  const text = source.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) return null;
  const data: Record<string, string> = {};
  for (const line of (m[1] ?? '').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([A-Za-z][A-Za-z0-9_]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) continue;
    let value = (kv[2] ?? '').trim();
    if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
      value = value.slice(1, -1);
    }
    data[(kv[1] ?? '').toLowerCase()] = value;
  }
  return { data, body: m[2] ?? '' };
}

/** A YYYY-MM-DD date is taken as 09:00 Israel time that day; a full ISO date is kept. */
function repoDate(value: string): string | null {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const ms = day ? Date.parse(`${value}T09:00:00+02:00`) : Date.parse(value);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

/** One markdown file from content/blog as a post, or the reason it was skipped. */
export function repoPostFromFile(fileName: string, source: string): { post: BlogPost } | { error: string } {
  const parsed = parseFrontMatter(source);
  if (!parsed) return { error: `${fileName}: missing front matter (--- ... ---)` };
  const d = parsed.data;
  const checked = validatePostInput({
    title: d.title,
    slug: d.slug || slugify(d.title ?? ''),
    excerpt: d.excerpt,
    content: parsed.body,
    status: d.status || 'draft',
    coverUrl: d.cover,
    coverAlt: d.coveralt,
    seoTitle: d.seotitle,
    seoDescription: d.seodescription,
  });
  if (!checked.ok) return { error: `${fileName}: ${Object.entries(checked.errors).map(([k, v]) => `${k}: ${v}`).join(' | ')}` };
  const date = d.date ? repoDate(d.date) : null;
  if (!date) return { error: `${fileName}: date is missing or not a valid date (use YYYY-MM-DD)` };
  const updated = d.updated ? repoDate(d.updated) : null;
  const post: BlogPost = {
    ...checked.value,
    id: `repo-${checked.value.slug}`,
    createdAt: date,
    updatedAt: updated ?? date,
    ...(checked.value.status === 'published' ? { publishedAt: date } : {}),
    source: 'repo',
  };
  return { post };
}
