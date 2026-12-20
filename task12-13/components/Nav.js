'use client';
// Навигация: next/link вместо <a href> — переход между страницами без полной перезагрузки.
// "use client" нужен из-за хука usePathname (подсветка активной ссылки).
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Операции' },
  { href: '/add', label: '+ Добавить' },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="header">
      <Link href="/" className="logo">
        Zen-Money
      </Link>
      <nav className="nav">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href ? 'nav__link active' : 'nav__link'}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
