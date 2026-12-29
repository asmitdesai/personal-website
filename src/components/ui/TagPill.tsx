import Link from 'next/link';

export function TagPill({ name, slug }: { name: string; slug: string }) {
  return <Link href={`/tags/${slug}`} className="chip">{name}</Link>;
}
