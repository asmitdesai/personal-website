import type { Metadata } from 'next';
import { getPublishedPosts } from '@/db/queries';
import { PostCard } from '@/components/ui/PostCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProjectRow } from '@/components/ui/ProjectRow';
import { PROJECTS } from '@/lib/work';

export const metadata: Metadata = { title: 'Work' };

export default async function ProjectsPage() {
  const posts = await getPublishedPosts('project');

  return (
    <main className="wrap page">
      <PageHeader title="Work" subtitle="Open-source tools for detection, forensics and incident response." />
      <section aria-labelledby="write-ups">
        <h2 id="write-ups" className="section-title">With a full write-up</h2>
        {posts.length === 0 ? <EmptyState /> : posts.map((post) => <PostCard key={post.id} post={post} />)}
      </section>
      <section aria-labelledby="on-github" className="mt-20">
        <h2 id="on-github" className="section-title">On GitHub</h2>
        {PROJECTS.map((project) => <ProjectRow key={project.name} project={project} />)}
      </section>
    </main>
  );
}
