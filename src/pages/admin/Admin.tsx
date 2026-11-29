// /admin: blog management. Loaded on demand (React.lazy in App.tsx), so none of this reaches the public pages.
// Views: login, the posts list, and the editor (/admin?post=new or /admin?post={id}).
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { BlogPost } from '../../blog/post';
import { postPath } from '../../blog/seo';
import { formatDate } from '../../blog/ui';
import { useSeo } from '../../i18n/seo';
import * as api from './api';
import { AdminEditor } from './AdminEditor';
import './admin.css';

type Session = { status: 'checking' } | { status: 'out'; configured: boolean } | { status: 'in'; storage: boolean };

export default function Admin() {
  useSeo('ניהול הבלוג | Tech-shure', 'ניהול הבלוג', false);
  const [session, setSession] = useState<Session>({ status: 'checking' });

  const check = useCallback(async () => {
    const res = await api.getSession();
    if (!res.ok) setSession({ status: 'out', configured: true });
    else if (res.authenticated) setSession({ status: 'in', storage: Boolean(res.storage) });
    else setSession({ status: 'out', configured: res.configured });
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  return (
    <div className="adm" dir="rtl" lang="he">
      <header className="adm-bar">
        <div className="adm-wrap adm-bar-row">
          <Link to="/admin" className="adm-brand">
            <span dir="ltr">Tech-shure</span> ניהול הבלוג
          </Link>
          <div className="adm-bar-actions">
            <a href="/blog" target="_blank" rel="noopener noreferrer">לבלוג באתר</a>
            {session.status === 'in' && (
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                onClick={async () => {
                  await api.logout();
                  setSession({ status: 'out', configured: true });
                }}
              >
                יציאה
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="adm-wrap adm-main" id="main">
        {session.status === 'checking' && <p role="status">בודק חיבור...</p>}
        {session.status === 'out' && <Login configured={session.configured} onDone={check} />}
        {session.status === 'in' && <Panel storage={session.storage} onSignedOut={() => setSession({ status: 'out', configured: true })} />}
      </main>
    </div>
  );
}

function Login({ configured, onDone }: { configured: boolean; onDone: () => void }) {
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await api.login(user, password);
    setBusy(false);
    if (res.ok) {
      setPassword('');
      onDone();
    } else setError(res.error);
  }

  return (
    <form className="adm-panel adm-login" onSubmit={submit} noValidate>
      <h1>כניסה לניהול הבלוג</h1>
      {!configured && (
        <p className="adm-alert" role="alert">
          הכניסה לניהול עדיין לא הוגדרה. צריך להגדיר שם משתמש וסיסמה למנהל בהגדרות השרת ב-Vercel.
        </p>
      )}
      <div className="adm-field">
        <label htmlFor="adm-user">שם משתמש</label>
        <input id="adm-user" name="username" autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} required dir="auto" />
      </div>
      <div className="adm-field">
        <label htmlFor="adm-pass">סיסמה</label>
        <input
          id="adm-pass"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          dir="ltr"
        />
      </div>
      {error && <p className="adm-alert" role="alert">{error}</p>}
      <button type="submit" className="adm-btn" disabled={busy || !user || !password}>
        {busy ? 'נכנס...' : 'כניסה'}
      </button>
    </form>
  );
}

function Panel({ storage, onSignedOut }: { storage: boolean; onSignedOut: () => void }) {
  const [params, setParams] = useSearchParams();
  const editing = params.get('post');
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [repoPosts, setRepoPosts] = useState<BlogPost[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await api.listPosts();
    if (res.ok) {
      setPosts(res.posts);
      setRepoPosts(res.repoPosts);
    } else if (res.status === 401) onSignedOut();
    else {
      setPosts([]);
      setMessage({ ok: false, text: res.error });
    }
  }, [onSignedOut]);

  useEffect(() => {
    if (storage) void load();
  }, [load, storage]);

  const open = (id: string | null) => {
    setMessage(null);
    setParams(id ? { post: id } : {});
  };

  if (!storage) {
    return (
      <p className="adm-alert" role="alert">
        האחסון של הבלוג (Vercel Blob) לא מחובר לסביבה הזו, ולכן אי אפשר לשמור פוסטים. אפשר לחבר אותו ב-Vercel, בלשונית Storage של הפרויקט.
      </p>
    );
  }

  if (editing) {
    const post = editing === 'new' ? undefined : posts?.find((p) => p.id === editing);
    if (editing !== 'new' && !posts) return <p role="status">טוען...</p>;
    if (editing !== 'new' && !post) {
      return (
        <div className="adm-panel">
          <p>הפוסט לא נמצא (ייתכן שנמחק).</p>
          <button type="button" className="adm-btn" onClick={() => open(null)}>חזרה לרשימה</button>
        </div>
      );
    }
    return (
      <AdminEditor
        key={editing}
        post={post}
        onBack={() => open(null)}
        onSaved={(saved, created) => {
          setPosts((list) => [saved, ...(list ?? []).filter((p) => p.id !== saved.id)]);
          if (created) setParams({ post: saved.id }, { replace: true });
        }}
        onDeleted={(id) => {
          setPosts((list) => (list ?? []).filter((p) => p.id !== id));
          setMessage({ ok: true, text: 'הפוסט נמחק.' });
          setParams({});
        }}
        onSignedOut={onSignedOut}
      />
    );
  }

  async function togglePublish(post: BlogPost) {
    setBusyId(post.id);
    setMessage(null);
    const res = await api.updatePost(post.id, { ...api.toInput(post), status: post.status === 'published' ? 'draft' : 'published' });
    setBusyId(null);
    if (res.ok) {
      setPosts((list) => (list ?? []).map((p) => (p.id === post.id ? res.post : p)));
      setMessage({ ok: true, text: res.post.status === 'published' ? 'הפוסט פורסם.' : 'הפוסט הוחזר לטיוטה.' });
    } else if (res.status === 401) onSignedOut();
    else setMessage({ ok: false, text: res.errors?.content ?? res.error });
  }

  async function remove(post: BlogPost) {
    if (!window.confirm(`למחוק את "${post.title}"? אי אפשר לבטל את המחיקה.`)) return;
    setBusyId(post.id);
    const res = await api.deletePost(post.id);
    setBusyId(null);
    if (res.ok) {
      setPosts((list) => (list ?? []).filter((p) => p.id !== post.id));
      setMessage({ ok: true, text: 'הפוסט נמחק.' });
    } else if (res.status === 401) onSignedOut();
    else setMessage({ ok: false, text: res.error });
  }

  const sorted = [...(posts ?? [])].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <>
      <div className="adm-head">
        <h1>פוסטים</h1>
        <button type="button" className="adm-btn" onClick={() => open('new')}>פוסט חדש</button>
      </div>
      {message && (
        <p className={message.ok ? 'adm-note' : 'adm-alert'} role={message.ok ? 'status' : 'alert'}>{message.text}</p>
      )}
      {!posts ? (
        <p role="status">טוען...</p>
      ) : sorted.length === 0 ? (
        <p className="adm-panel">עדיין אין פוסטים. לחיצה על "פוסט חדש" פותחת עורך ריק.</p>
      ) : (
        <ul className="adm-list" aria-label="פוסטים">
          {sorted.map((p) => (
            <li key={p.id} className="adm-row">
              <div className="adm-row-main">
                <button type="button" className="adm-row-title" onClick={() => open(p.id)}>{p.title}</button>
                <span className="adm-row-meta">
                  <span className={`adm-badge${p.status === 'published' ? ' adm-badge--live' : ''}`}>
                    {p.status === 'published' ? 'מפורסם' : 'טיוטה'}
                  </span>
                  עודכן {formatDate(p.updatedAt)}
                </span>
              </div>
              <div className="adm-row-actions">
                <button type="button" className="adm-btn adm-btn--ghost" onClick={() => open(p.id)}>עריכה</button>
                <button type="button" className="adm-btn adm-btn--ghost" disabled={busyId === p.id} onClick={() => togglePublish(p)}>
                  {p.status === 'published' ? 'החזרה לטיוטה' : 'פרסום'}
                </button>
                {p.status === 'published' && (
                  <a className="adm-btn adm-btn--ghost" href={postPath(p.slug)} target="_blank" rel="noopener noreferrer">צפייה</a>
                )}
                <button type="button" className="adm-btn adm-btn--danger" disabled={busyId === p.id} onClick={() => remove(p)}>מחיקה</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {repoPosts.length > 0 && (
        <section className="adm-repo" aria-labelledby="adm-repo-title">
          <h2 id="adm-repo-title">פוסטים מקבצים במאגר הקוד</h2>
          <p className="adm-hint">אלה נכתבו כקבצים בתיקייה content/blog ונערכים שם. פוסט מהניהול עם אותה כתובת מחליף אותם באתר.</p>
          <ul className="adm-list">
            {repoPosts.map((p) => (
              <li key={p.id} className="adm-row">
                <div className="adm-row-main">
                  <span className="adm-row-title adm-row-title--static">{p.title}</span>
                  <span className="adm-row-meta">
                    <span className={`adm-badge${p.status === 'published' ? ' adm-badge--live' : ''}`}>
                      {p.status === 'published' ? 'מפורסם' : 'טיוטה'}
                    </span>
                    <span dir="ltr">/blog/{p.slug}</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
