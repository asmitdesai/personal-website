import Link from 'next/link';
import { CommandMenu } from '@/components/ui/CommandMenu';
import { NavLinks } from './NavLinks';

export function Nav() {
  return (
    <nav aria-label="Main" className="site-nav">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Asmit Desai, home" className="nav-item !text-fg font-medium">
          <span className="sm:hidden">Asmit</span>
          <span className="hidden sm:inline">Asmit Desai</span>
        </Link>
        <div className="flex items-center gap-4 sm:gap-8">
          <NavLinks />
          <CommandMenu />
        </div>
      </div>
    </nav>
  );
}
