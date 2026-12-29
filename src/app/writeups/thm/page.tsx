import type { Metadata } from 'next';
import { getPublishedPosts } from '@/db/queries';
import { TagFilter } from '@/components/ui/TagFilter';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { WritingTabs } from '@/components/ui/WritingTabs';
import { THM_USERNAME } from '@/lib/thm';

export const metadata: Metadata = { title: 'TryHackMe writeups' };

export default async function ThmPage() {
  const posts = await getPublishedPosts('thm');

  return (
    <main className="wrap page">
      <PageHeader title="Writing" subtitle="Walkthroughs of TryHackMe rooms and learning paths." />
      <WritingTabs active="thm" />
      {posts.length === 0 ? (
        <EmptyState>
          <a href={`https://tryhackme.com/p/${THM_USERNAME}`} target="_blank" rel="noopener noreferrer" className="link">
            See my TryHackMe profile
          </a>
        </EmptyState>
      ) : (
        <TagFilter posts={posts} />
      )}
    </main>
  );
}
