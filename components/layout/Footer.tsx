import Link from 'next/link';
import { footerLinks } from './nav-links';
import { site } from '@/lib/seo/site';

export function Footer() {
  return (
    <footer className="bg-kale text-paper mt-16">
      <div className="wide py-10">
        <p className="font-display text-lg">{site.name}</p>
        <p className="text-paper/80 mt-1 max-w-md text-sm">
          Gardening calculators and growing guides from {site.author}. For local recommendations,
          start with your soil test and extension service.
        </p>
        <nav aria-label="Footer" className="mt-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-paper hover:text-paper underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-paper/70 mt-6 text-sm">
          <a href={`mailto:${site.email}`} className="text-paper hover:text-paper underline">
            {site.email}
          </a>
        </p>
        <p className="text-paper/70 mt-2 text-xs">
          © {site.founded}–{new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
