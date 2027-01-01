import Link from 'next/link';
import { Hero } from '@/components/sections/Hero';
import { EmptyState } from '@/components/ui/EmptyState';
import { NoiseFigure } from '@/components/ui/NoiseFigure';
import { PostCard } from '@/components/ui/PostCard';
import { ProjectRow } from '@/components/ui/ProjectRow';
import { getPublishedPosts } from '@/db/queries';
import { PIPELINE, PLANS, PROJECTS, SECPOD, UBUNTILS } from '@/lib/work';

export default async function HomePage() {
  const writing = (await getPublishedPosts('security')).slice(0, 3);

  return (
    <main>
      <Hero />

      <section id="work" aria-labelledby="work-title" className="wrap section">
        <h2 id="work-title" className="section-title">Work</h2>
        <article className="rise border-t border-border pb-20 pt-10">
          <div className="mb-12 grid gap-x-16 gap-y-6 lg:grid-cols-2">
            <div>
              <h3 className="display text-[clamp(2rem,3.8vw,3.25rem)]">ubuntils</h3>
              <p className="mt-3 text-sm text-muted">Version {UBUNTILS.version}, Python, open source</p>
            </div>
            <div>
              <p className="text-[1.125rem]">
                Run it on an Ubuntu machine you think is compromised. It finds how an attacker would stay in,
                builds a timeline, and tells you what to look at first.
              </p>
              <p className="mt-3 text-fg-2">
                {UBUNTILS.rules} detection rules across {UBUNTILS.mechanisms} kinds of persistence, guided fixes with
                rollback, and findings forwarded to Wazuh. It makes no network calls of its own. It&apos;s on PyPI and
                listed on awesome-incident-response.
              </p>
              <p className="mt-6 flex flex-wrap gap-x-7 gap-y-2">
                <Link href={`/projects/${UBUNTILS.slug}`} className="link">How I built it</Link>
                <a href={UBUNTILS.repo} target="_blank" rel="noopener noreferrer" className="link">Source on GitHub</a>
              </p>
            </div>
          </div>
          <NoiseFigure />
        </article>
        {PROJECTS.map((project) => <ProjectRow key={project.name} project={project} />)}
      </section>

      <section aria-labelledby="secpod-title" className="band">
        <div className="wrap">
          <div className="grid gap-x-16 gap-y-6 lg:grid-cols-2">
            <h2 id="secpod-title" className="display text-[clamp(1.75rem,3.4vw,2.75rem)]">
              At SecPod, I run the SIEM, test the products and take apart the releases.
            </h2>
            <p className="text-fg-2 lg:pt-2">
              I first interned on the Infosec team in summer 2025, and came back in June 2026.{' '}
              <Link href="/about#experience" className="link">Everything I&apos;ve worked on there</Link>
            </p>
          </div>
          <div data-secpod className="mt-14 grid gap-x-12 gap-y-8 md:grid-cols-3">
            {SECPOD.areas.map(({ name, highlight }) => (
              <div key={name} className="border-t border-border-hover pt-6">
                <h3 className="text-[1.125rem] font-medium">{name}</h3>
                <p className="mt-2 text-fg-2">{highlight}</p>
              </div>
            ))}
          </div>
          <p className="mt-16 text-fg-2">One pipeline I built there, and the path an alert takes through it:</p>
          <ol data-pipeline className="pipeline">
            {PIPELINE.map(({ tool, does }) => (
              <li key={tool}>
                <h3 className="font-medium">{tool}</h3>
                <p className="mt-2 text-[0.9375rem] text-fg-2">{does}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="writing-title" className="wrap section">
        <div className="flex items-baseline justify-between gap-6">
          <h2 id="writing-title" className="section-title">Writing</h2>
          <Link href="/writeups/security" className="link">All writing</Link>
        </div>
        {writing.length === 0 ? <EmptyState /> : writing.map((post) => <PostCard key={post.id} post={post} showTags={false} />)}
      </section>

      <section id="plans" aria-labelledby="plans-title" className="wrap section">
        <h2 id="plans-title" className="section-title">What I&apos;m doing next</h2>
        <div className="grid border-t border-border md:grid-cols-3 md:gap-x-12">
          {PLANS.map(({ when, items }) => (
            <div key={when} className="rise pt-8">
              <h3 className="text-sm text-muted">{when}</h3>
              {items.map(({ title, text }) => (
                <div key={title} className="mt-5">
                  <p className="text-[1.125rem] font-medium">{title}</p>
                  <p className="mt-1.5 text-fg-2">{text}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
