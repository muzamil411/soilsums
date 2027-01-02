export type NavLink = { href: string; label: string };

export const navLinks: readonly NavLink[] = [
  { href: '/tools/', label: 'Calculators' },
  { href: '/crops/', label: 'Crop guides' },
  { href: '/blog/', label: 'Gardening guides' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];

export const footerLinks: readonly NavLink[] = [
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
  { href: '/data-sources/', label: 'How this data is checked' },
  { href: '/privacy-policy/', label: 'Privacy policy' },
  { href: '/terms/', label: 'Terms' },
  { href: '/disclaimer/', label: 'Disclaimer' },
  { href: '/cookie-policy/', label: 'Cookie policy' },
];
