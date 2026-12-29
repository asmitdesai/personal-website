import Link from 'next/link';
import type { Post } from '@/db/queries';
import { backLink, formatDate, readingTime } from '@/lib/utils';

export function PostHeader({ post }: { post: Post }) {
  const back = backLink(post.type);
  return (
    <header data-post-header className="mb-14 max-w-[900px]">
      <Link href={back.href} className="link text-sm">{back.label}</Link>
      <h1 className="display mt-6 text-[clamp(2rem,3.8vw,3.25rem)]">{post.title}</h1>
      {post.excerpt && <p className="mt-6 max-w-[64ch] text-[1.125rem] text-fg-2">{post.excerpt}</p>}
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        {post.published_at && <span>{formatDate(post.published_at, { month: 'long', year: 'numeric' })}</span>}
        <span>{readingTime(post.body)} min read</span>
        {post.github_url && <a href={post.github_url} target="_blank" rel="noopener noreferrer" className="link">Source on GitHub</a>}
      </p>
    </header>
  );
}
