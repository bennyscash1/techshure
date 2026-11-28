import { useEffect, useRef, useState, type ReactNode } from 'react';
import { wordCount } from '../../blog/markdown';
import { LIMITS, slugify, validatePostInput, type BlogPost, type FieldErrors, type PostInput, type PostStatus } from '../../blog/post';
import { BLOG_SITE_URL, postPath } from '../../blog/seo';
import { PostContent } from '../../components/PostContent';
import * as api from './api';
import { contentWarnings } from './lint';

type Props = {
  post?: BlogPost;
  onBack: () => void;
  onSaved: (post: BlogPost, created: boolean) => void;
  onDeleted: (id: string) => void;
  onSignedOut: () => void;
};

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: ReactNode; error?: string; children: ReactNode }) {
  return (
    <div className="adm-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="adm-error">{error}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="adm-hint">{hint}</p>
      )}
    </div>
  );
}

const counter = (value: string, max: number) => `${value.length}/${max} תווים`;
const describedBy = (id: string, error?: string) => (error ? `${id}-error` : `${id}-hint`);

/** Toolbar buttons. `line` items start a new block; the others wrap the selection. */
type Tool = { label: string; title: string; before: string; after?: string; placeholder: string; line?: boolean };

const TOOLBAR: Tool[] = [
  { label: 'כותרת', title: 'כותרת משנה (##)', before: '## ', placeholder: 'כותרת', line: true },
  { label: 'כותרת קטנה', title: 'כותרת קטנה (###)', before: '### ', placeholder: 'כותרת', line: true },
  { label: 'B', title: 'מודגש (**טקסט**)', before: '**', after: '**', placeholder: 'טקסט מודגש' },
  { label: 'I', title: 'נטוי (*טקסט*)', before: '*', after: '*', placeholder: 'טקסט נטוי' },
  { label: '• רשימה', title: 'רשימה (- פריט)', before: '- ', placeholder: 'פריט', line: true },
  { label: '1. רשימה', title: 'רשימה ממוספרת (1. פריט)', before: '1. ', placeholder: 'פריט', line: true },
  { label: 'ציטוט', title: 'ציטוט (> טקסט)', before: '> ', placeholder: 'ציטוט', line: true },
  { label: 'קישור', title: 'קישור ([טקסט](כתובת))', before: '[', after: '](/solutions)', placeholder: 'טקסט הקישור' },
];

export function AdminEditor({ post, onBack, onSaved, onDeleted, onSignedOut }: Props) {
  const [title, setTitle] = useState(post?.title ?? '');
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [slugEdited, setSlugEdited] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [coverUrl, setCoverUrl] = useState(post?.coverImage?.url ?? '');
  const [coverAlt, setCoverAlt] = useState(post?.coverImage?.alt ?? '');
  const [seoTitle, setSeoTitle] = useState(post?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(post?.seoDescription ?? '');
  const [status, setStatus] = useState<PostStatus>(post?.status ?? 'draft');
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const inlineInput = useRef<HTMLInputElement>(null);

  const effectiveSlug = slugEdited ? slug : slugify(title);
  const words = wordCount(content);
  const warnings = contentWarnings({ title, excerpt, content, seoTitle, seoDescription, coverAlt }, words);

  // Ask before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  /** Wraps a setter so any edit marks the form as changed. */
  const edit =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setDirty(true);
    };

  async function upload(file: File | undefined, done: (url: string) => void) {
    if (!file) return;
    setUploading(true);
    setMessage(null);
    const res = await api.uploadImage(file);
    setUploading(false);
    if (res.ok) {
      done(res.url);
      setDirty(true);
    } else if (res.status === 401) onSignedOut();
    else setMessage({ ok: false, text: res.error });
  }

  /** Wraps the selection (or inserts at the cursor) in the content textarea. */
  function insert(before: string, after = '', placeholder = '') {
    const el = contentRef.current;
    const start = el?.selectionStart ?? content.length;
    const end = el?.selectionEnd ?? content.length;
    const selected = content.slice(start, end) || placeholder;
    setContent(content.slice(0, start) + before + selected + after + content.slice(end));
    setDirty(true);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  /** Starts a block (heading, list...) on its own line. */
  function insertLine(prefix: string, placeholder: string, after = '') {
    const start = contentRef.current?.selectionStart ?? content.length;
    const needsBreak = start > 0 && content[start - 1] !== '\n';
    insert(`${needsBreak ? '\n\n' : ''}${prefix}`, after, placeholder);
  }

  async function save() {
    const input = {
      title,
      slug: effectiveSlug,
      excerpt,
      content,
      status,
      coverImage: coverUrl ? { url: coverUrl, alt: coverAlt } : undefined,
      seoTitle,
      seoDescription,
    };
    const checked = validatePostInput(input);
    if (!checked.ok) {
      setErrors(checked.errors);
      setMessage({ ok: false, text: checked.errors.form ?? 'יש לתקן את השדות המסומנים.' });
      return;
    }
    setSaving(true);
    setErrors({});
    setMessage(null);
    const value: PostInput = checked.value;
    const res = post ? await api.updatePost(post.id, value) : await api.createPost(value);
    setSaving(false);
    if (res.ok) {
      setDirty(false);
      setSlug(res.post.slug);
      setSlugEdited(true);
      setMessage({ ok: true, text: res.post.status === 'published' ? 'נשמר ופורסם באתר.' : 'נשמר כטיוטה.' });
      onSaved(res.post, !post);
    } else if (res.status === 401) onSignedOut();
    else {
      setErrors(res.errors ?? {});
      setMessage({ ok: false, text: res.error });
    }
  }

  async function remove() {
    if (!post || !window.confirm(`למחוק את "${post.title}"? אי אפשר לבטל את המחיקה.`)) return;
    const res = await api.deletePost(post.id);
    if (res.ok) {
      setDirty(false);
      onDeleted(post.id);
    } else if (res.status === 401) onSignedOut();
    else setMessage({ ok: false, text: res.error });
  }

  const googleTitle = seoTitle || (title ? `${title} | Tech-shure` : 'כותרת המאמר');
  const googleDescription = seoDescription || excerpt || 'התיאור יופיע כאן.';

  return (
    <div className="adm-editor">
      <div className="adm-head">
        <button
          type="button"
          className="adm-btn adm-btn--ghost"
          onClick={() => {
            if (!dirty || window.confirm('יש שינויים שלא נשמרו. לצאת בלי לשמור?')) onBack();
          }}
        >
          חזרה לרשימה
        </button>
        <h1>{post ? 'עריכת פוסט' : 'פוסט חדש'}</h1>
      </div>

      <div className="adm-editor-grid">
        <form
          id="post-form"
          className="adm-stack"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <section className="adm-panel adm-stack">
            <Field id="title" label="כותרת" error={errors.title} hint={counter(title, LIMITS.title)}>
              <input
                id="title"
                className="adm-input adm-input--title"
                value={title}
                maxLength={LIMITS.title}
                onChange={(e) => edit(setTitle)(e.target.value)}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={describedBy('title', errors.title)}
                required
              />
            </Field>

            <Field
              id="slug"
              label="כתובת (נוצרת מהכותרת, אפשר לשנות)"
              error={errors.slug}
              hint={<span dir="ltr">{BLOG_SITE_URL.replace(/^https:\/\//, '')}/blog/{effectiveSlug || '...'}</span>}
            >
              <input
                id="slug"
                className="adm-input"
                value={effectiveSlug}
                maxLength={LIMITS.slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  edit(setSlug)(e.target.value);
                }}
                onBlur={() => setSlug(slugify(effectiveSlug))}
                aria-invalid={Boolean(errors.slug)}
                aria-describedby={describedBy('slug', errors.slug)}
              />
            </Field>

            <Field id="excerpt" label="תקציר" error={errors.excerpt} hint={`מוצג בכרטיס המאמר ובגוגל. מומלץ 120 עד 160 תווים. ${counter(excerpt, LIMITS.excerpt)}`}>
              <textarea
                id="excerpt"
                className="adm-input"
                rows={3}
                value={excerpt}
                maxLength={LIMITS.excerpt}
                onChange={(e) => edit(setExcerpt)(e.target.value)}
                aria-invalid={Boolean(errors.excerpt)}
                aria-describedby={describedBy('excerpt', errors.excerpt)}
              />
            </Field>
          </section>

          <section className="adm-panel">
            <div className="adm-tabs-row">
              <span className="adm-label" id="content-label">תוכן</span>
              <div role="tablist" aria-label="תצוגת התוכן" className="adm-tabs">
                {(['write', 'preview'] as const).map((t) => (
                  <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
                    {t === 'write' ? 'כתיבה' : 'תצוגה מקדימה'}
                  </button>
                ))}
              </div>
            </div>

            <div hidden={tab !== 'write'}>
              <div className="adm-toolbar" role="toolbar" aria-label="עיצוב טקסט">
                {TOOLBAR.map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    title={b.title}
                    aria-label={b.title}
                    onClick={() => (b.line ? insertLine(b.before, b.placeholder) : insert(b.before, b.after, b.placeholder))}
                  >
                    {b.label}
                  </button>
                ))}
                <button type="button" disabled={uploading} onClick={() => inlineInput.current?.click()}>
                  {uploading ? 'מעלה...' : '+ תמונה'}
                </button>
                <input
                  ref={inlineInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  onChange={(e) => {
                    void upload(e.target.files?.[0], (url) => insertLine('![', 'תיאור התמונה', `](${url})`));
                    e.target.value = '';
                  }}
                />
              </div>
              <textarea
                ref={contentRef}
                id="content"
                className="adm-input adm-content"
                aria-labelledby="content-label"
                aria-describedby={describedBy('content', errors.content)}
                aria-invalid={Boolean(errors.content)}
                rows={20}
                value={content}
                onChange={(e) => edit(setContent)(e.target.value)}
              />
              {errors.content ? (
                <p id="content-error" className="adm-error">{errors.content}</p>
              ) : (
                <p id="content-hint" className="adm-hint">
                  שורה ריקה: פסקה חדשה. ## כותרת. **מודגש**. - רשימה. [קישור](/solutions). {words} מילים.
                </p>
              )}
            </div>

            {tab === 'preview' && (
              <div className="adm-preview">
                {content.trim() ? <PostContent source={content} /> : <p className="adm-hint">אין עדיין תוכן.</p>}
              </div>
            )}
          </section>

          <section className="adm-panel adm-stack" aria-labelledby="seo-title">
            <h2 id="seo-title" className="adm-section-title">גוגל ושיתוף (לא חובה)</h2>
            <Field id="seoTitle" label="כותרת לגוגל" error={errors.seoTitle} hint={`אם ריק, הכותרת של המאמר. ${counter(seoTitle, LIMITS.seoTitle)}`}>
              <input
                id="seoTitle"
                className="adm-input"
                value={seoTitle}
                maxLength={LIMITS.seoTitle}
                onChange={(e) => edit(setSeoTitle)(e.target.value)}
                aria-invalid={Boolean(errors.seoTitle)}
                aria-describedby={describedBy('seoTitle', errors.seoTitle)}
              />
            </Field>
            <Field id="seoDescription" label="תיאור לגוגל" error={errors.seoDescription} hint={`אם ריק, התקציר. ${counter(seoDescription, LIMITS.seoDescription)}`}>
              <textarea
                id="seoDescription"
                className="adm-input"
                rows={2}
                value={seoDescription}
                maxLength={LIMITS.seoDescription}
                onChange={(e) => edit(setSeoDescription)(e.target.value)}
                aria-invalid={Boolean(errors.seoDescription)}
                aria-describedby={describedBy('seoDescription', errors.seoDescription)}
              />
            </Field>
            <div className="adm-google" role="group" aria-label="כך זה ייראה בגוגל">
              <p className="adm-google-url" dir="ltr">tech-shure.dev › blog › {effectiveSlug || '...'}</p>
              <p className="adm-google-title">{googleTitle}</p>
              <p className="adm-google-desc">{googleDescription}</p>
            </div>
          </section>
        </form>

        <aside className="adm-stack adm-side">
          <section className="adm-panel adm-stack">
            <Field id="status" label="סטטוס">
              <select id="status" className="adm-input" value={status} onChange={(e) => edit(setStatus)(e.target.value as PostStatus)}>
                <option value="draft">טיוטה (לא מוצג באתר)</option>
                <option value="published">מפורסם (מוצג באתר)</option>
              </select>
            </Field>
            <button type="submit" form="post-form" className="adm-btn adm-btn--block" disabled={saving || uploading}>
              {saving ? 'שומר...' : 'שמירה'}
            </button>
            {message && (
              <p className={message.ok ? 'adm-note' : 'adm-alert'} role={message.ok ? 'status' : 'alert'}>{message.text}</p>
            )}
            {post?.status === 'published' && !dirty && (
              <a href={postPath(post.slug)} target="_blank" rel="noopener noreferrer">צפייה במאמר באתר</a>
            )}
          </section>

          <section className="adm-panel adm-stack" aria-labelledby="cover-title">
            <h2 id="cover-title" className="adm-section-title">תמונה ראשית</h2>
            {coverUrl ? (
              <img src={coverUrl} alt="" className="adm-cover" />
            ) : (
              <div className="adm-cover adm-cover--empty">אין תמונה</div>
            )}
            <div className="adm-row-actions">
              <button type="button" className="adm-btn adm-btn--ghost" disabled={uploading} onClick={() => coverInput.current?.click()}>
                {uploading ? 'מעלה...' : coverUrl ? 'החלפת תמונה' : 'העלאת תמונה'}
              </button>
              {coverUrl && (
                <button type="button" className="adm-btn adm-btn--danger" onClick={() => edit(setCoverUrl)('')}>הסרה</button>
              )}
            </div>
            <input
              ref={coverInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={(e) => {
                void upload(e.target.files?.[0], setCoverUrl);
                e.target.value = '';
              }}
            />
            <Field id="coverAlt" label="תיאור התמונה (לנגישות ולגוגל)" error={errors.coverAlt ?? errors.coverUrl}>
              <input
                id="coverAlt"
                className="adm-input"
                value={coverAlt}
                maxLength={LIMITS.coverAlt}
                onChange={(e) => edit(setCoverAlt)(e.target.value)}
                aria-invalid={Boolean(errors.coverAlt)}
              />
            </Field>
            <p className="adm-hint">JPG, PNG או WEBP, עד 4MB. מומלץ 1200 על 675. רק עיצוב מופשט או רובוט בלי מגדר, בלי דמויות אנשים.</p>
          </section>

          {warnings.length > 0 && (
            <section className="adm-panel adm-warnings" aria-labelledby="warn-title">
              <h2 id="warn-title" className="adm-section-title">לבדוק לפני פרסום</h2>
              <ul>
                {warnings.map((w) => <li key={w}>{w}</li>)}
              </ul>
            </section>
          )}

          {post && (
            <section className="adm-panel adm-delete">
              <span>מחיקת הפוסט</span>
              <button type="button" className="adm-btn adm-btn--danger" onClick={remove}>מחיקה</button>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
