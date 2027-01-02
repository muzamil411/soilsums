import Link from 'next/link';
import type { ReactNode } from 'react';

export function SeedPacket({
  no,
  title,
  children,
  href,
  action = 'Open',
  compact = false,
}: {
  no?: string;
  title: string;
  children?: ReactNode;
  href?: string;
  action?: string;
  compact?: boolean;
}) {
  return (
    <article className={`packet relative h-full ${compact ? 'p-4' : 'p-5'}`}>
      <div
        aria-hidden="true"
        className="text-ochre mb-2 flex items-center justify-between text-xs font-semibold tracking-widest"
      >
        {no}
        <span className="text-kale text-xl leading-none">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M3 13 13 3M4 3h9v9" />
          </svg>
        </span>
      </div>
      <h3 className={compact ? 'text-base' : 'text-xl'}>
        {href ? (
          <Link prefetch={false} href={href} className="no-underline after:absolute after:inset-0">
            <span className="sr-only">{action} </span>
            {title}
          </Link>
        ) : (
          title
        )}
      </h3>
      {children ? <p className="text-ink/80 mt-2 text-sm">{children}</p> : null}
    </article>
  );
}
