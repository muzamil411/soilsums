import Link from 'next/link';
import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { GardenSearch } from '@/components/layout/GardenSearch';
import { ArticleList, Pagination } from '@/components/blog/ArticleList';
import { pageMetadata } from '@/lib/seo/metadata';
import { articlePage, pageCount, publishedArticles, topics, guideTopic } from '@/lib/content/blog';

const articles = publishedArticles();
export const metadata: Metadata = pageMetadata({
  title: 'Gardening Guides for Soil, Seeds, Lawns & Houseplants',
  description:
    'Find practical advice on mixing potting soil, starting seeds, growing vegetables and caring for indoor plants. Browse all SoilSums guides by topic.',
  path: '/blog/',
  noIndex: !articles.length,
});
export default function BlogIndexPage() {
  return (
    <Container className="py-8">
      <Breadcrumbs trail={[{ name: 'Gardening guides', href: '/blog/' }]} />
      <h1 className="text-3xl sm:text-4xl">Gardening guides</h1>
      <GardenSearch scope="blog" />
      <h2 className="mt-8 mb-4 text-xl">Browse by topic</h2>
      {topics.map((topic) => {
        const list = articles
          .filter((a) => guideTopic(a.slug) === topic)
          .sort((a, b) => a.title.localeCompare(b.title));
        if (!list.length) return null;
        return (
          <details key={topic} className="border-rule mb-2 rounded-xl border bg-white">
            <summary className="text-kale px-4 py-3 font-semibold">
              {topic} <span className="text-sm font-normal">({list.length})</span>
            </summary>
            <ul className="border-rule space-y-2 border-t px-5 py-3 text-base">
              {list.map((a) => (
                <li key={a.slug}>
                  <Link prefetch={false} href={`/blog/${a.slug}/`}>
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
      <h2 className="mt-10 text-2xl">Latest guides</h2>
      <ArticleList articles={articlePage(1)} />
      <Pagination page={1} total={pageCount()} />
    </Container>
  );
}
