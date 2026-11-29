import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { parseMarkdown, type Block, type Inline } from '../blog/markdown';

// Renders post content (the markdown subset in src/blog/markdown.ts) as React elements only: no raw HTML, ever.

function renderInline(nodes: Inline[], keyPrefix = ''): ReactNode[] {
  return nodes.map((node, i) => {
    const key = `${keyPrefix}${i}`;
    switch (node.type) {
      case 'text':
        return node.value;
      case 'strong':
        return <strong key={key}>{renderInline(node.children, `${key}-`)}</strong>;
      case 'em':
        return <em key={key}>{renderInline(node.children, `${key}-`)}</em>;
      case 'link': {
        const children = renderInline(node.children, `${key}-`);
        if (node.href.startsWith('/')) return <Link key={key} to={node.href}>{children}</Link>;
        if (node.href.startsWith('#') || /^(mailto|tel):/i.test(node.href)) return <a key={key} href={node.href}>{children}</a>;
        return (
          <a key={key} href={node.href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
      }
    }
  });
}

function renderLines(lines: Inline[][]): ReactNode[] {
  return lines.flatMap((line, i) => [...(i > 0 ? [<br key={`br${i}`} />] : []), ...renderInline(line, `l${i}-`)]);
}

function renderBlock(block: Block, i: number): ReactNode {
  switch (block.type) {
    case 'heading':
      return block.level === 2 ? <h2 key={i}>{renderInline(block.children)}</h2> : <h3 key={i}>{renderInline(block.children)}</h3>;
    case 'paragraph':
      return <p key={i}>{renderLines(block.lines)}</p>;
    case 'list': {
      const items = block.items.map((item, j) => <li key={j}>{renderInline(item)}</li>);
      return block.ordered ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
    }
    case 'quote':
      return <blockquote key={i}>{renderLines(block.lines)}</blockquote>;
    case 'image':
      return (
        <figure key={i}>
          <img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
          {block.alt && <figcaption>{block.alt}</figcaption>}
        </figure>
      );
    case 'divider':
      return <hr key={i} />;
  }
}

export function PostContent({ source, className = '' }: { source: string; className?: string }) {
  return <div className={`prose ${className}`.trim()}>{parseMarkdown(source).map(renderBlock)}</div>;
}
