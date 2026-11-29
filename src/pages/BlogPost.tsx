import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BlogCard, PostMeta, TitleLines } from '../components/BlogCard';
import { Contact } from '../components/Contact';
import { Icon } from '../components/Icon';
import { PostContent } from '../components/PostContent';
import type { PostSummary, PublicPost } from '../blog/post';
import { BLOG_DESCRIPTION, BLOG_TITLE, absoluteImage, postDescription, postJsonLd, postTitle, postUrl } from '../blog/seo';
import { BLOG_UI, cachedPost, fetchPost } from '../blog/ui';
import { useLang } from '../i18n';
import { useSeo } from '../i18n/seo';

type State =
  | { status: 'loading' }
  | { status: 'ready'; post: PublicPost; more: PostSummary[] }
  | { status: 'missing' }
  | { status: 'error' };

function initial(slug: string): State {
  const cached = cachedPost(slug);
  return cached ? { status: 'ready', ...cached } : { status: 'loading' };
}

export default function BlogPost() {
  const slug = (useParams().slug ?? '').normalize('NFC');
  const [state, setState] = useState<State>(() => initial(slug));

  useEffect(() => {
    setState(initial(slug));
    const ctrl = new AbortController();
    fetchPost(slug, ctrl.signal)
      .then((value) => setState(value ? { status: 'ready', ...value } : { status: 'missing' }))
      .catch(() => {
        if (!ctrl.signal.aborted) setState((s) => (s.status === 'ready' ? s : { status: 'error' }));
      });
    return () => ctrl.abort();
  }, [slug]);

  const post = state.status === 'ready' ? state.post : null;
  // While loading, the page stays indexable (the raw HTML from api/blog-page.ts already has the post's head);
  // only a missing post is marked noindex.
  const loading = state.status === 'loading';
  useSeo(
    post ? postTitle(post) : loading ? BLOG_TITLE : BLOG_UI.notFoundMeta,
    post ? postDescription(post) : loading ? BLOG_DESCRIPTION : BLOG_UI.notFoundText,
    Boolean(post) || loading,
    post
      ? {
          canonical: postUrl(post.slug),
          alternates: false,
          type: 'article',
          image: post.coverImage ? absoluteImage(post.coverImage.url) : undefined,
          imageAlt: post.coverImage?.alt ?? post.title,
          published: post.publishedAt,
          modified: post.updatedAt,
          jsonLd: postJsonLd(post),
        }
      : { alternates: false, canonical: postUrl(slug) },
  );

  if (state.status === 'loading') {
    return (
      <section className="section">
        <div className="container container--narrow">
          <p className="blog-status" role="status">{BLOG_UI.loading}</p>
        </div>
      </section>
    );
  }
  if (state.status !== 'ready') return <PostNotFound error={state.status === 'error'} />;

  const { more } = state;
  const p = state.post;
  return (
    <>
      <article className="section blog-article">
        <div className="container container--narrow">
          <Breadcrumbs title={p.title} />
          <header className="post-head">
            <h1><TitleLines title={p.title} /></h1>
            <PostMeta publishedAt={p.publishedAt} readingMinutes={p.readingMinutes} />
          </header>
          {p.coverImage && (
            <div className="post-cover">
              <img src={p.coverImage.url} alt={p.coverImage.alt} width={1200} height={675} decoding="async" />
            </div>
          )}
          <PostContent source={p.content} />
          <aside className="post-cta" aria-label={BLOG_UI.ctaTitle}>
            <div>
              <p className="post-cta-title">{BLOG_UI.ctaTitle}</p>
              <p>{BLOG_UI.ctaText}</p>
            </div>
            <ContactLink />
          </aside>
        </div>
      </article>

      {more.length > 0 && (
        <section className="section section--sand blog-more">
          <div className="container">
            <div className="blog-more-head">
              <h2>{BLOG_UI.more}</h2>
              <Link to="/blog" className="text-link">
                {BLOG_UI.all} <Icon name="arrow" size={16} />
              </Link>
            </div>
            <ul className="blog-grid">
              {more.map((m) => (
                <BlogCard key={m.slug} post={m} level={3} />
              ))}
            </ul>
          </div>
        </section>
      )}

      <Contact title={BLOG_UI.postContactTitle} sub={BLOG_UI.postContactSub} />
    </>
  );
}

/** The site's contact link (the contact section at the end of the page), as in the header. */
function ContactLink() {
  const { t } = useLang();
  return (
    <Link to={{ hash: '#contact' }} className="btn btn-primary">
      {t.nav.contact}
    </Link>
  );
}

function Breadcrumbs({ title }: { title: string }) {
  const { t } = useLang();
  return (
    <nav className="crumbs" aria-label={t.a11y.breadcrumbs}>
      <ol>
        <li><Link to="/">{t.nav.home}</Link></li>
        <li><Link to="/blog">{BLOG_UI.nav}</Link></li>
        <li aria-current="page">{title}</li>
      </ol>
    </nav>
  );
}

function PostNotFound({ error }: { error: boolean }) {
  return (
    <section className="section">
      <div className="container container--narrow not-found">
        <h1>{error ? BLOG_UI.loadError : BLOG_UI.notFoundTitle}</h1>
        {!error && <p className="blog-status">{BLOG_UI.notFoundText}</p>}
        <Link to="/blog" className="btn btn-primary btn-lg">{BLOG_UI.all}</Link>
      </div>
    </section>
  );
}
