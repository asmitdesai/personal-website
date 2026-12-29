import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPostBySlug } from '@/db/queries';
import { PostPage } from '@/components/ui/PostPage';
import { postMetadata, postJsonLd } from '@/lib/seo';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug, 'security');
  return post ? postMetadata(post) : { title: 'Not Found' };
}

export default async function SecurityPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug, 'security');
  if (!post) notFound();

  return (
    <main className="wrap page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: postJsonLd(post) }}
      />
      <PostPage post={post} />
    </main>
  );
}
