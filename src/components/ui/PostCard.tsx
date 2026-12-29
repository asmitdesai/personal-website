import Link from 'next/link';
import { formatDate, parseTags, postPath, readingTime } from '@/lib/utils';
import { GitHubBadge } from './GitHubBadge';
import type { Post } from '@/db/queries';

export function PostCard({ post, showTags = true }: { post: Post; showTags?: boolean }) {
  const tags = parseTags(post.tags).slice(0, 4);
  return (
    <article data-post className="row group">
      <p className="text-sm text-muted md:pt-1.5">
        {post.published_at && formatDate(post.published_at)}
        <span className="md:block"><span className="md:hidden">, </span>{readingTime(post.body)} min read</span>
      </p>
      <div>
        <h3 className="row-title">
          <Link href={postPath(post)} className="stretched">{post.title}</Link>
        </h3>
        {post.excerpt && <p className="mt-3 line-clamp-3 max-w-[68ch] text-fg-2">{post.excerpt}</p>}
        {(showTags && tags.length > 0) || post.github_url ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
            {showTags && tags.map((tag) => <span key={tag}>{tag}</span>)}
            {post.github_url && <GitHubBadge url={post.github_url} />}
          </div>
        ) : null}
      </div>
    </article>
  );
}
