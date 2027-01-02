'use client';
import { useState, useId } from 'react';
import Link from 'next/link';
export type Choice = { href: string; title: string; type: string; terms?: string };

export function Finder({ items, placeholder }: { items: Choice[]; placeholder: string }) {
  const [q, setQ] = useState('');
  const id = useId();
  const [active, setActive] = useState(false);
  const words = q
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const matches = words.length
    ? items.filter((i) =>
        words.every((w) =>
          (i.title + ' ' + i.type + ' ' + (i.terms ?? '')).toLowerCase().includes(w),
        ),
      )
    : [];
  return (
    <div
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(false);
      }}
      onFocus={() => setActive(true)}
      role="search"
      className="finder no-print relative"
    >
      <div className="border-kale flex items-center gap-3 rounded-xl border bg-white px-4">
        <svg
          aria-hidden="true"
          width="21"
          height="21"
          className="shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
        <input
          autoComplete="off"
          type="search"
          className="min-w-0 grow py-3.5 text-base"
          aria-label={placeholder}
          placeholder={placeholder}
          value={q}
          aria-controls={id}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setQ('');
            if (e.key === 'Enter' && matches.length)
              document.getElementById(id)?.querySelector('a')?.click();
          }}
        />
      </div>
      <span role="status" className="sr-only">
        {words.length ? `${matches.length} results` : ''}
      </span>
      <div id={id} className="search-list">
        {active && words.length ? (
          matches.length ? (
            matches.map((i) => (
              <Link
                key={i.href}
                href={i.href}
                prefetch={false}
                className="border-rule hover:bg-paper flex items-center justify-between gap-3 border-b px-4 py-3 text-base font-semibold no-underline"
              >
                {i.title}
                <span className="text-ink/70 text-xs font-normal">{i.type}</span>
              </Link>
            ))
          ) : (
            <p className="p-4 text-base">No matches. Try a shorter word or browse below.</p>
          )
        ) : null}
      </div>
    </div>
  );
}
