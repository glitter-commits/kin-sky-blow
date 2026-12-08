'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  ['☾', 'Today', '/'],
  ['◎', 'My chart', '/tools/natal-birth-chart'],
  ['✧', 'Tools', '/tools'],
  ['☿', 'Learn', '/learn'],
  ['ⓘ', 'About', '/about'],
] as const;

export default function NavLinks() {
  const path = usePathname();
  return (
    <nav className="tabbar" aria-label="Main">
      {LINKS.map(([icon, name, href]) => {
        const active = href === '/' ? path === '/' : href === '/tools' ? path === '/tools' || (path.startsWith('/tools/') && path !== '/tools/natal-birth-chart') : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
            <span aria-hidden>{icon}</span>{name}
          </Link>
        );
      })}
    </nav>
  );
}
