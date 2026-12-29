'use client';

import { useState } from 'react';
import { PostCard } from './PostCard';
import { parseTags } from '@/lib/utils';
import type { Post } from '@/db/queries';

export function TagFilter({ posts }: { posts: Post[] }) {
  const [active, setActive] = useState<string | null>(null);
  const tags = Array.from(new Set(posts.flatMap((p) => parseTags(p.tags))));
  const shown = active ? posts.filter((p) => parseTags(p.tags).includes(active)) : posts;

  return (
    <div>
      {posts.length > 1 && tags.length > 1 && (
        <div role="group" aria-label="Filter by topic" className="mb-8 flex flex-wrap gap-2">
          {[null, ...tags].map((tag) => (
            <button key={tag ?? 'all'} type="button" aria-pressed={active === tag} onClick={() => setActive(tag)} className="chip">
              {tag ?? 'All'}
            </button>
          ))}
        </div>
      )}
      {shown.map((post) => <PostCard key={post.id} post={post} />)}
    </div>
  );
}
