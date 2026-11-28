// Content rule reminders in the editor (docs/BLOG.md). They never block saving; they only point at what to fix.
// Characters that must not appear in site copy are written as code points, so this file stays free of them.

const HE = '\\u05d0-\\u05ea';
const DASHES = /[\u2013\u2014]/;
/** The brand spelled in Hebrew letters, with or without a space or hyphen. */
const HEBREW_BRAND = /\u05d8\u05e7[\s-]?\u05e9\u05d5?\u05e8/;
const WEAK_WORDS = new RegExp(`(^|[^${HE}])[\u05d5\u05d4\u05e9\u05db\u05dc\u05de\u05d1]{0,2}(\u05d6\u05d5\u05dc(?!\u05ea)|\u05d1\u05e1\u05d9\u05e1\u05d9)`, 'u');
/** The day of rest, as a word (with prefixes), not inside other words. */
const REST_DAY = new RegExp(`(^|[^${HE}])[\u05d5\u05d4\u05e9\u05db\u05dc\u05de\u05d1]{0,2}\u05e9\u05d1\u05ea(\u05d5\u05ea)?(?=$|[^${HE}])`, 'u');

export function contentWarnings(fields: { title: string; excerpt: string; content: string; seoTitle: string; seoDescription: string; coverAlt: string }, words: number): string[] {
  const all = Object.values(fields).join('\n');
  const out: string[] = [];
  if (DASHES.test(all)) out.push('יש בטקסט מקף ארוך. במקומו: פסיק, נקודתיים או מקף רגיל.');
  if (HEBREW_BRAND.test(all)) out.push('שם המותג נכתב רק באותיות לועזיות: Tech-shure.');
  if (WEAK_WORDS.test(all)) out.push('יש מילה שלא משתמשים בה באתר לתיאור מחיר או רמה. במקומה: מהיר, יעיל, משתלם.');
  if (REST_DAY.test(all)) out.push('השירות פעיל 24/7. לא מזכירים ימי מנוחה.');
  if (fields.content.trim() && (words < 250 || words > 600)) out.push(`אורך מומלץ: 250 עד 600 מילים (עכשיו ${words}).`);
  if (fields.content.trim() && !/\]\(\/solutions/.test(fields.content)) out.push('כדאי להוסיף קישור לעמוד הפתרון המתאים (/solutions/...).');
  return out;
}
