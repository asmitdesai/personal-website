import type { Metadata } from 'next';
import { getPublishedPosts } from '@/db/queries';
import { TagFilter } from '@/components/ui/TagFilter';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { WritingTabs } from '@/components/ui/WritingTabs';

export const metadata: Metadata = { title: 'Security writing' };

export default async function SecurityPage() {
  const posts = await getPublishedPosts('security');

  return (
    <main className="wrap page">
      <PageHeader title="Writing" subtitle="On writing better detections, and what the industry reports really say." />
      <WritingTabs active="security" />
      {posts.length === 0 ? <EmptyState /> : <TagFilter posts={posts} />}
    </main>
  );
}
