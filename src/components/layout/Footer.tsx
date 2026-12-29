import { LINKS } from '@/lib/site';

export function Footer() {
  return (
    <footer className="mt-32 border-t border-border">
      <div className="wrap grid gap-10 py-16 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="display max-w-[18ch] text-[clamp(1.75rem,3.4vw,2.75rem)]">Want to talk detection?</p>
          <p className="mt-4 text-fg-2">LinkedIn is the quickest way to reach me.</p>
        </div>
        <ul className="flex flex-wrap gap-x-8 gap-y-2">
          {LINKS.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="link inline-block py-2">{label}</a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">© {new Date().getFullYear()} Asmit Desai</p>
      </div>
    </footer>
  );
}
