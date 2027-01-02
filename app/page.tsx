import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { GardenSearch } from '@/components/layout/GardenSearch';
import { SeedPacket } from '@/components/ui/SeedPacket';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo/metadata';
import { organizationSchema, websiteSchema } from '@/lib/seo/schema';
import { toolCategories, publishedTools, toolCountWord, type ToolCategory } from '@/data/tools';
import { publishedArticles } from '@/lib/content/blog';

export const metadata: Metadata = pageMetadata({
  title: 'SoilSums | Free Gardening Calculators for Soil & Planting',
  description:
    'Calculate soil volume, bags of potting mix, mulch, plant spacing and sowing dates. See the math, switch units and share a garden plan for free.',
  path: '/',
});
const groups = Object.keys(toolCategories) as ToolCategory[];
const shortcuts = [
  ['Raised beds', 'raised-bed-soil-calculator'],
  ['Pots & buckets', 'potting-soil-calculator'],
  ['Convert soil units', 'soil-volume-converter'],
];
const projects = [
  [
    'A new raised bed',
    'Measure the inside of the frame. Work out how much soil you need before comparing bulk and bag prices.',
    'What to fill the bed with',
    '/blog/what-to-fill-raised-garden-beds-with/',
    'Estimate the full cost',
    '/tools/raised-bed-cost-calculator/',
  ],
  [
    'A container garden',
    'Check whether the pot label gives a trade size or a true capacity. Use the inside measurements if you are unsure.',
    'Mix your own potting soil',
    '/blog/how-to-make-potting-soil/',
    'Size a pot or bucket',
    '/tools/potting-soil-calculator/',
  ],
  [
    'A seed tray',
    'Start with the frost date for your own garden. Count back to a sowing window, then work out how many cells to fill.',
    'Starting seeds indoors',
    '/blog/how-to-start-seeds-indoors/',
    'Plan your sowing dates',
    '/tools/planting-date-calculator/',
  ],
] as const;
export default function HomePage() {
  return (
    <>
      <JsonLd data={websiteSchema()} />
      <JsonLd data={organizationSchema()} />
      <div className="garden-hero">
        <div className="wide hero-grid">
          <section className="relative z-10">
            <p className="eyebrow">Free gardening calculators</p>
            <h1>How much does your garden need?</h1>
            <p className="mt-4 max-w-md text-base sm:text-lg">
              Turn bed measurements into bags of soil, plan your planting dates or see how many
              plants will fit.
            </p>
            <GardenSearch />
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
              {shortcuts.map(([label, slug]) => (
                <Link key={slug} href={`/tools/${slug}/`}>
                  {label}
                </Link>
              ))}
            </div>
          </section>
          <picture>
            <source media="(max-width: 640px)" srcSet="/garden-small.webp" />
            <Image
              unoptimized
              src="/garden.webp"
              width={960}
              height={640}
              alt=""
              fetchPriority="high"
              loading="eager"
              className="w-full"
            />
          </picture>
        </div>
      </div>
      <div className="wide">
        <nav
          aria-label="Calculator categories"
          className="jump flex flex-wrap items-center gap-x-6 gap-y-3 py-5"
        >
          <span className="eyebrow">{toolCountWord} calculators</span>
          {groups.map((k) => (
            <a key={k} href={'#' + k}>
              {toolCategories[k].name} <span aria-hidden="true">↓</span>
            </a>
          ))}
        </nav>
        {groups.map((k) => (
          <section className="catalog" key={k} id={k}>
            <h2>{toolCategories[k].name}</h2>
            <p className="text-ink/80 mt-1">{toolCategories[k].blurb}</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {publishedTools
                .filter((t) => t.category === k)
                .map((t) => (
                  <li key={t.slug}>
                    <SeedPacket no={t.no} title={t.name} href={`/tools/${t.slug}/`}>
                      {t.summary}
                    </SeedPacket>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        <section className="catalog">
          <h2>Plan a garden project</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {projects.map(([name, intro, read, post, action, tool]) => (
              <div className="border-kale border-t-2 pt-4" key={name}>
                <h3 className="text-xl">{name}</h3>
                <p className="my-3 text-base">{intro}</p>
                <Link className="block text-base" href={post}>
                  {read}
                </Link>
                <Link className="mt-2 block text-base font-semibold" href={tool}>
                  {action} →
                </Link>
              </div>
            ))}
          </div>
        </section>
        <section className="catalog grid gap-8 md:grid-cols-2">
          <div>
            <h2>What are you growing?</h2>
            <p className="my-4">
              Find seed dates, plant spacing and harvest estimates in each crop guide. The
              calculators open with your crop selected.
            </p>
            <div className="flex flex-wrap gap-4 text-base">
              {['Tomato', 'Carrot', 'Pepper', 'Asparagus', 'Basil', 'Watermelon'].map((c) => (
                <Link key={c} href={`/crops/${c.toLowerCase()}/`}>
                  {c}
                </Link>
              ))}
            </div>
            <Link className="mt-5 inline-block font-semibold" href="/crops/">
              All crop guides →
            </Link>
          </div>
          <div>
            <h2>Latest garden guides</h2>
            <ol className="mt-4 space-y-2 text-base">
              {publishedArticles()
                .slice(0, 4)
                .map((a) => (
                  <li key={a.slug}>
                    <Link href={`/blog/${a.slug}/`}>{a.title}</Link>
                  </li>
                ))}
            </ol>
            <Link className="mt-5 inline-block font-semibold" href="/blog/">
              Browse by topic →
            </Link>
          </div>
        </section>
        <section className="catalog grid gap-8 md:grid-cols-2">
          <div>
            <h2>Before you measure</h2>
            <p className="mt-3">
              Use inside dimensions. If a bed measures 8 by 4 feet on the outside and its walls are
              each 2 inches thick, subtract 4 inches from both measurements. Measure from the
              existing soil up to the intended fill line.
            </p>
            <p className="mt-3">
              Check the volume printed on the bag before rounding up. For example, a bed that needs
              32 cubic feet takes 16 bags at 2 cubic feet each, or 22 at 1.5 cubic feet each.
              Multiply by the number of beds before you round so leftover mix can fill the next one.
            </p>
          </div>
          <div>
            <h2>How the numbers work</h2>
            <p className="mt-3">
              Muzamil Ali builds the calculators and publishes worked examples alongside them.
              Change a measurement to update your result, then copy a link to take to the store. The
              calculations run in your browser.
            </p>
            <p className="mt-3">
              A volume follows directly from your measurements. A yield, fertilizer rate or planting
              window also depends on your soil, climate and variety. Check the assumptions on each
              page and use your local soil test when planning amendments.
            </p>
            <div className="mt-4 flex gap-5 text-base">
              <Link href="/data-sources/">Sources and methods</Link>
              <Link href="/about/">About SoilSums</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
