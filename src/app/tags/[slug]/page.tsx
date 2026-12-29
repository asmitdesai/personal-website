import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getTagBySlug, getPostsByTag } from '@/db/queries';
import { PostCard } from '@/components/ui/PostCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  return { title: tag ? tag.name : 'Tag Not Found' };
}

export default async function TagPage({ params }: Props) {
  const { slug } = await params;
  const [tag, posts] = await Promise.all([
    getTagBySlug(slug),
    getPostsByTag(slug),
  ]);

  if (!tag) notFound();

  return (
    <main className="wrap page">
      <PageHeader title={tag.name} subtitle={`${posts.length} ${posts.length === 1 ? 'post' : 'posts'} on this topic.`} />
      {posts.length === 0 ? <EmptyState /> : posts.map((post) => <PostCard key={post.id} post={post} />)}
    </main>
  );
}
