'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Fuse from 'fuse.js';
import { LINKS } from '@/lib/site';
import { PROJECTS } from '@/lib/work';
import { parseTags, postPath, typeLabel } from '@/lib/utils';
import type { Post } from '@/db/queries';

interface Item { title: string; kind: string; href: string; text?: string }

const PAGES: Item[] = [
  { title: 'Home', kind: 'Page', href: '/' },
  { title: 'Work', kind: 'Page', href: '/projects', text: 'projects' },
  { title: 'Writing', kind: 'Page', href: '/writeups/security', text: 'security posts blog' },
  { title: 'TryHackMe writeups', kind: 'Page', href: '/writeups/thm', text: 'thm ctf' },
  { title: 'About', kind: 'Page', href: '/about', text: 'experience skills internship education' },
];
const STATIC: Item[] = [
  ...PAGES,
  ...PROJECTS.map((p) => ({ title: p.name, kind: 'GitHub', href: p.href, text: `${p.summary} ${p.stack.join(' ')}` })),
  ...LINKS.map((l) => ({ title: l.label, kind: 'Profile', href: l.href, text: 'contact social' })),
];

export function CommandMenu() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const requested = useRef(false);
  const [posts, setPosts] = useState<Item[] | null>(null);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [shown, setShown] = useState(false);

  const open = useCallback(() => {
    if (dialog.current?.open) return;
    setQuery('');
    setCursor(0);
    setShown(true);
    dialog.current?.showModal();
    if (requested.current) return;
    requested.current = true;
    fetch('/api/posts')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { posts: Post[] }) =>
        setPosts(data.posts.map((p) => ({
          title: p.title,
          kind: typeLabel(p.type),
          href: postPath(p),
          text: `${p.excerpt ?? ''} ${parseTags(p.tags).join(' ')}`,
        }))))
      .catch(() => {
        requested.current = false; // allow a retry next time it opens
        setPosts([]);
      });
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]');
      if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        open();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const items = useMemo(() => [...PAGES, ...(posts ?? []), ...STATIC.slice(PAGES.length)], [posts]);
  const fuse = useMemo(
    () => new Fuse(items, { keys: [{ name: 'title', weight: 2 }, 'text', 'kind'], threshold: 0.35, ignoreLocation: true }),
    [items],
  );
  const results = query.trim() ? fuse.search(query.trim()).slice(0, 8).map((r) => r.item) : items;

  function go(item: Item) {
    dialog.current?.close();
    if (item.href.startsWith('/')) router.push(item.href);
    else window.open(item.href, '_blank', 'noopener,noreferrer');
  }

  function move(to: number) {
    if (!results.length) return;
    const next = (to + results.length) % results.length;
    setCursor(next);
    list.current?.children[next]?.scrollIntoView({ block: 'nearest' });
  }

  return (
    <>
      <button type="button" onClick={open} data-open-search className="nav-item flex items-center gap-2" aria-label="Search the site">
        <span>Search</span>
        <kbd className="hidden rounded border border-border-hover px-1.5 font-sans text-xs text-muted sm:inline">⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search the site"
        className="command-menu"
        onClose={() => setShown(false)}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      >
        <div>
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-activedescendant={results.length ? `command-${cursor}` : undefined}
            aria-label="Search projects, writing and pages"
            placeholder="Search projects, writing and pages"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setCursor(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); move(cursor + 1); }
              if (e.key === 'ArrowUp') { e.preventDefault(); move(cursor - 1); }
              if (e.key === 'Enter' && results[cursor]) { e.preventDefault(); go(results[cursor]); }
            }}
          />
          <ul ref={list} id="command-list" role="listbox" aria-label="Results">
            {shown && results.map((item, i) => (
              <li
                key={item.href}
                id={`command-${i}`}
                role="option"
                aria-selected={i === cursor}
                onPointerMove={() => setCursor(i)}
                onClick={() => go(item)}
              >
                <span className="truncate">{item.title}</span>
                <span className="shrink-0 text-sm text-muted">{item.kind}</span>
              </li>
            ))}
          </ul>
          {results.length === 0 && <p className="px-5 pb-5 pt-3 text-fg-2">Nothing matches “{query.trim()}”.</p>}
        </div>
      </dialog>
    </>
  );
}
