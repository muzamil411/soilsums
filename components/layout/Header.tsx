import Link from 'next/link';
import { MobileNav } from './MobileNav';
import { navLinks } from './nav-links';
import { site } from '@/lib/seo/site';

export function Header() {
  return (
    <header className="masthead bg-kale text-paper relative z-30">
      <div className="wide flex items-center justify-between gap-4 py-4">
        <Link href="/" className="brand flex items-center gap-2 no-underline">
          <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
            <path
              fill="#e7eea0"
              d="M31 36C17 37 10 28 10 18c13-1 22 5 21 18Zm2-7C32 14 43 9 55 10c0 12-7 21-22 19Z"
            />
            <path stroke="#e7eea0" strokeWidth="4" d="M32 47V27" />
            <path
              d="M10 51Q32 37 54 51"
              stroke="#f4b653"
              fill="none"
              strokeLinecap="round"
              strokeWidth="5"
            />
          </svg>
          {site.name}
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-7 text-sm font-semibold">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="py-3 no-underline hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <MobileNav links={navLinks} />
      </div>
    </header>
  );
}
