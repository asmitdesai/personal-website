import type { Project } from '@/lib/work';

export function ProjectRow({ project }: { project: Project }) {
  return (
    <article className="row group">
      <p className="text-sm text-muted md:pt-1.5">{project.status}</p>
      <div className="grid gap-x-12 gap-y-3 lg:grid-cols-2">
        <div>
          <h3 className="row-title">
            <a href={project.href} target="_blank" rel="noopener noreferrer" className="stretched">
              {project.name} <span aria-hidden className="text-muted transition-colors group-hover:text-fg">↗</span>
            </a>
          </h3>
          <p className="mt-3 text-sm text-muted">{project.stack.join(', ')}</p>
        </div>
        <div>
          <p className="text-[1.0625rem]">{project.summary}</p>
          <p className="mt-2 text-fg-2">{project.detail}</p>
        </div>
      </div>
    </article>
  );
}
