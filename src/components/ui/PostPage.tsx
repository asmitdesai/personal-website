import Link from 'next/link';
import { getAllPublishedPosts, type Post } from '@/db/queries';
import { UBUNTILS } from '@/lib/work';
import { headings, slugify, stripTitle } from '@/lib/utils';
import { Markdown } from './Markdown';
import { PostCard } from './PostCard';
import { PostHeader } from './PostHeader';
import { ReadingProgress } from './ReadingProgress';
import { TagPill } from './TagPill';
import { parseTags } from '@/lib/utils';

/** Shared layout for every post type: header, contents rail, body, what to read next. */
export async function PostPage({ post }: { post: Post }) {
  const toc = headings(post.body);
  const others = (await getAllPublishedPosts()).filter((p) => p.id !== post.id);
  const next = others.find((p) => p.type === post.type) ?? others[0];
  const tags = parseTags(post.tags);

  return (
    <>
      <ReadingProgress />
      <PostHeader post={post} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 lg:grid-cols-[minmax(0,720px)_minmax(0,1fr)]">
        <div>
          {post.slug === UBUNTILS.slug && (
            <p data-release-note className="mb-10 rounded-lg bg-surface-2 p-5 text-fg-2">
              This write-up covers the early releases. Version {UBUNTILS.version} has {UBUNTILS.rules} detection rules,
              offline analysis and Wazuh forwarding.{' '}
              <a href={UBUNTILS.repo} target="_blank" rel="noopener noreferrer" className="link">See the current release</a>
            </p>
          )}
          <article className="prose-custom">
            <Markdown body={stripTitle(post.body)} />
          </article>
          {tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-2">
              {tags.map((tag) => <TagPill key={tag} name={tag} slug={slugify(tag)} />)}
            </div>
          )}
        </div>
        {toc.length > 2 && (
          <nav aria-label="On this page" data-toc className="toc">
            <p className="mb-3 text-sm font-medium">On this page</p>
            <ol>
              {toc.map(({ id, text }) => <li key={id}><a href={`#${id}`}>{text}</a></li>)}
            </ol>
          </nav>
        )}
      </div>
      {next && (
        <section aria-labelledby="read-next" className="mt-24">
          <h2 id="read-next" className="section-title">Read next</h2>
          <PostCard post={next} showTags={false} />
          <Link href="/writeups/security" className="link mt-6 inline-block">All writing</Link>
        </section>
      )}
    </>
  );
}
