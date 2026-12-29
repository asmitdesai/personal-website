import { eq, desc, and } from 'drizzle-orm';
import { db } from './index';
import { posts, tags } from './schema';
import { parseTags, slugify } from '@/lib/utils';

export type Post = {
  id: number;
  slug: string;
  title: string;
  type: string;
  body: string;
  excerpt: string | null;
  tags: string | null;
  github_url: string | null;
  published: number | null;
  published_at: string | null;
  updated_at: string | null;
};

export type Tag = {
  id: number;
  name: string;
  slug: string;
};

export async function getAllPublishedPosts(): Promise<Post[]> {
  return db
    .select()
    .from(posts)
    .where(eq(posts.published, 1))
    .orderBy(desc(posts.published_at));
}

export async function getPublishedPosts(type: string): Promise<Post[]> {
  return db
    .select()
    .from(posts)
    .where(and(eq(posts.published, 1), eq(posts.type, type)))
    .orderBy(desc(posts.published_at));
}

export async function getPostBySlug(slug: string, type: string): Promise<Post | null> {
  const results = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.type, type), eq(posts.published, 1)))
    .limit(1);
  return results[0] ?? null;
}

export async function getAnyBySlug(slug: string): Promise<Post | null> {
  const results = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .limit(1);
  return results[0] ?? null;
}

// Reads `posts.tags`, the same list the UI shows, rather than the `post_tags` pivot:
// the pivot is not reliably populated, which left tag pages empty.
export async function getPostsByTag(tagSlug: string): Promise<Post[]> {
  const published = await getAllPublishedPosts();
  return published.filter((post) => parseTags(post.tags).some((tag) => slugify(tag) === tagSlug));
}

export async function getTagBySlug(tagSlug: string): Promise<Tag | null> {
  const results = await db
    .select()
    .from(tags)
    .where(eq(tags.slug, tagSlug))
    .limit(1);
  return results[0] ?? null;
}
