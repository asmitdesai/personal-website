import Link from 'next/link';

const TABS = [
  { id: 'security', href: '/writeups/security', label: 'Security' },
  { id: 'thm', href: '/writeups/thm', label: 'TryHackMe' },
] as const;

export function WritingTabs({ active }: { active: (typeof TABS)[number]['id'] }) {
  return (
    <nav aria-label="Writing sections" className="mb-8 flex gap-7">
      {TABS.map(({ id, href, label }) => (
        <Link key={id} href={href} aria-current={id === active ? 'page' : undefined} className="nav-item">{label}</Link>
      ))}
    </nav>
  );
}
