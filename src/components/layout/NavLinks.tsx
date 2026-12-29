'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isActivePath } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/projects', label: 'Work', section: '/projects' },
  { href: '/writeups/security', label: 'Writing', section: '/writeups' },
  { href: '/about', label: 'About', section: '/about' },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <>
      {NAV_LINKS.map(({ href, label, section }) => (
        <Link key={href} href={href} aria-current={isActivePath(pathname, section) ? 'page' : undefined} className="nav-item">
          {label}
        </Link>
      ))}
    </>
  );
}
