import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAnyBySlug } from '@/db/queries';
import { PostPage } from '@/components/ui/PostPage';

interface Props {
  params: Promise<{ slug: string }>;
}

// Drafts must never be indexed.
export const metadata: Metadata = {
  title: 'Preview',
  robots: { index: false, follow: false },
};

export default async function PreviewPage({ params }: Props) {
  const { slug } = await params;
  const post = await getAnyBySlug(slug);
  if (!post) notFound();

  return (
    <main className="wrap page">
      <p className="mb-10 rounded-lg border border-border-hover px-5 py-3 text-sm text-fg-2">
        {post.published ? 'Preview. This post is published.' : 'Draft preview. This post is not published.'}
      </p>
      <PostPage post={post} />
    </main>
  );
}
