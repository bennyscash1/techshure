import { useEffect, useState } from 'react';
import { BlogCard } from '../components/BlogCard';
import { Contact } from '../components/Contact';
import type { PostSummary } from '../blog/post';
import { BLOG_DESCRIPTION, BLOG_TITLE, blogJsonLd, blogUrl } from '../blog/seo';
import { BLOG_UI, cachedList, fetchPosts } from '../blog/ui';
import { useSeo } from '../i18n/seo';
import blogImg from '../assets/pages/blog.webp';

type State = { status: 'loading' } | { status: 'ready'; posts: PostSummary[] } | { status: 'error' };

export default function BlogList() {
  const [state, setState] = useState<State>(() => {
    const cached = cachedList();
    return cached ? { status: 'ready', posts: cached } : { status: 'loading' };
  });

  useEffect(() => {
    const ctrl = new AbortController();
    fetchPosts(ctrl.signal)
      .then((posts) => setState({ status: 'ready', posts }))
      .catch(() => {
        if (!ctrl.signal.aborted) setState((s) => (s.status === 'ready' ? s : { status: 'error' }));
      });
    return () => ctrl.abort();
  }, []);

  const posts = state.status === 'ready' ? state.posts : [];
  useSeo(BLOG_TITLE, BLOG_DESCRIPTION, true, { canonical: blogUrl(), alternates: false, jsonLd: blogJsonLd(posts) });

  return (
    <>
      <section className="page-hero blog-hero">
        <div className="container container--narrow">
          <span className="kicker">{BLOG_UI.kicker}</span>
          <h1>{BLOG_UI.title}</h1>
          <p className="hero-lead">{BLOG_UI.lead}</p>
          <img src={blogImg} alt={BLOG_UI.imageAlt} className="page-art" width={1200} height={896} loading="eager" decoding="async" />
        </div>
      </section>

      <section className="section section--flush blog-list">
        <div className="container">
          {state.status === 'loading' && (
            <p className="blog-status" role="status">{BLOG_UI.loading}</p>
          )}
          {state.status === 'error' && (
            <p className="blog-status" role="alert">{BLOG_UI.loadError}</p>
          )}
          {state.status === 'ready' &&
            (posts.length ? (
              <ul className="blog-grid" aria-label={BLOG_UI.listLabel}>
                {posts.map((p, i) => (
                  <BlogCard key={p.slug} post={p} eager={i < 3} />
                ))}
              </ul>
            ) : (
              <p className="blog-empty">{BLOG_UI.empty}</p>
            ))}
        </div>
      </section>

      <Contact title={BLOG_UI.listContactTitle} sub={BLOG_UI.listContactSub} />
    </>
  );
}
