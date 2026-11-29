import { Link } from 'react-router-dom';
import type { PostSummary } from '../blog/post';
import { postPath } from '../blog/seo';
import { formatDate, readingLabel } from '../blog/ui';

/** Date and reading time, as one quiet line. */
export function PostMeta({ publishedAt, readingMinutes }: { publishedAt: string; readingMinutes: number }) {
  return (
    <p className="blog-meta">
      <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{readingLabel(readingMinutes)}</span>
    </p>
  );
}

/** A post card; the whole card is the link. Posts without a cover get a quiet abstract pattern. */
export function BlogCard({ post, level = 2, eager = false }: { post: PostSummary; level?: 2 | 3; eager?: boolean }) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <li className="card blog-card">
      <Link to={postPath(post.slug)} className="blog-card-link">
        <div className="blog-card-media">
          {post.coverImage ? (
            <img src={post.coverImage.url} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" width={1200} height={675} />
          ) : (
            <span className="blog-art" aria-hidden="true" />
          )}
        </div>
        <div className="blog-card-body">
          <PostMeta publishedAt={post.publishedAt} readingMinutes={post.readingMinutes} />
          <Heading>{post.title}</Heading>
          <p className="blog-card-excerpt">{post.excerpt}</p>
        </div>
      </Link>
    </li>
  );
}
