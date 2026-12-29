// Blog UI strings (the blog is Hebrew only for now) and small display helpers.
import type { PostSummary, PublicPost } from './post';

export const BLOG_UI = {
  nav: 'בלוג',
  kicker: 'בלוג',
  title: 'מאמרים לבעלי עסקים',
  lead: 'תשובות קצרות לשאלות שעולות כשרוצים שהעסק יעבוד טוב יותר עם טכנולוגיה.',
  imageAlt: 'רובוט מציג כרטיסים של מאמרים',
  listLabel: 'כל המאמרים',
  empty: 'המאמרים הראשונים יעלו כאן בקרוב.',
  loading: 'טוען...',
  loadError: 'לא הצלחנו לטעון את המאמרים. כדאי לרענן את הדף.',
  more: 'עוד מאמרים',
  all: 'לכל המאמרים',
  ctaTitle: 'רוצה לבדוק מה מתאים לעסק שלך?',
  ctaText: 'ספר לנו בכמה מילים מה קורה אצלך, ונחזור אליך עם כיוון ברור.',
  listContactTitle: 'יש נושא שהיית רוצה שנכתוב עליו?',
  listContactSub: 'השאר פרטים וכתוב לנו מה מעניין אותך. נחזור אליך.',
  postContactTitle: 'מה מעסיק אותך בעסק?',
  postContactSub: 'השאר שם וטלפון, ונחזור אליך לשיחה קצרה.',
  notFoundTitle: 'המאמר לא נמצא',
  notFoundMeta: 'המאמר לא נמצא | Tech-shure',
  notFoundText: 'ייתכן שהקישור השתנה או שהמאמר הוסר.',
};

const DATE = new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'long', year: 'numeric' });

export const formatDate = (iso: string) => DATE.format(new Date(iso));

export const readingLabel = (minutes: number) => (minutes <= 1 ? 'דקת קריאה' : `${minutes} דקות קריאה`);

/* ---------------- Public API (small in-memory cache, so going back to the list does not flash) ---------------- */

let listCache: PostSummary[] | null = null;
const postCache = new Map<string, { post: PublicPost; more: PostSummary[] }>();

export const cachedList = () => listCache;
export const cachedPost = (slug: string) => postCache.get(slug);

export async function fetchPosts(signal?: AbortSignal): Promise<PostSummary[]> {
  const res = await fetch('/api/blog', { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`blog list: ${res.status}`);
  const data = (await res.json()) as { posts?: PostSummary[] };
  listCache = Array.isArray(data.posts) ? data.posts : [];
  return listCache;
}

/** null when the post does not exist (or is not published). */
export async function fetchPost(slug: string, signal?: AbortSignal): Promise<{ post: PublicPost; more: PostSummary[] } | null> {
  const res = await fetch(`/api/blog/${encodeURIComponent(slug)}`, { signal, headers: { Accept: 'application/json' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`blog post: ${res.status}`);
  const data = (await res.json()) as { post: PublicPost; more?: PostSummary[] };
  const value = { post: data.post, more: Array.isArray(data.more) ? data.more : [] };
  postCache.set(slug, value);
  return value;
}
