import { sectionId } from '@/lib/content/headings';
import type { Faq } from '@/lib/content/mdx';
export function GuideContents({
  headings,
  faqs,
}: {
  headings: readonly string[];
  faqs: readonly Faq[];
}) {
  if (headings.length + faqs.length < 4) return null;
  return (
    <nav
      className="no-print border-rule mt-5 max-w-prose rounded-xl border bg-white/70 px-4 text-base"
      aria-label="In this guide"
    >
      <details>
        <summary className="text-kale py-3 font-semibold">In this guide</summary>
        <ul className="mb-4 space-y-2">
          {headings.map((title) => (
            <li key={sectionId(title)}>
              <a href={'#' + sectionId(title)}>{title}</a>
            </li>
          ))}
          {faqs.map((faq, index) => (
            <li key={faq.question}>
              <a href={'#question-' + (index + 1)}>{faq.question}</a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
