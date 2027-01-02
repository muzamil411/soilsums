import type { MetadataRoute } from 'next';

// Required by output: 'export' — the file is written once at build time.
export const dynamic = 'force-static';
import { absoluteUrl } from '@/lib/seo/site';
import { publishedTools } from '@/data/tools';
import { getContent, listPublished } from '@/lib/content/mdx';

/**
 * Built at build time and contains published pages only. A tool, crop or
 * article that has no finished content is not in here and has no page.
 *
 * Section index pages (/tools/, /crops/, /blog/) appear only once they have at
 * least one published child, so an empty listing is never submitted to Google.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const modified = (value?: string) => (value ? new Date(value) : undefined);
  const crops = listPublished('crops');
  const articles = listPublished('blog');

  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/about/'), changeFrequency: 'yearly', priority: 0.4 },
    { url: absoluteUrl('/contact/'), changeFrequency: 'yearly', priority: 0.3 },
    {
      url: absoluteUrl('/data-sources/'),

      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: absoluteUrl('/privacy-policy/'),

      changeFrequency: 'yearly',
      priority: 0.2,
    },
    { url: absoluteUrl('/terms/'), changeFrequency: 'yearly', priority: 0.2 },
    {
      url: absoluteUrl('/disclaimer/'),

      changeFrequency: 'yearly',
      priority: 0.2,
    },
    {
      url: absoluteUrl('/cookie-policy/'),

      changeFrequency: 'yearly',
      priority: 0.2,
    },
  ];

  if (publishedTools.length > 0) {
    entries.push({
      url: absoluteUrl('/tools/'),

      changeFrequency: 'weekly',
      priority: 0.9,
    });
    for (const tool of publishedTools) {
      entries.push({
        url: absoluteUrl(`/tools/${tool.slug}/`),
        lastModified: modified(getContent('tools', tool.slug)?.frontmatter.updated),

        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  }

  if (crops.length > 0) {
    entries.push({ url: absoluteUrl('/crops/herbs/') });
    entries.push({
      url: absoluteUrl('/crops/'),

      changeFrequency: 'weekly',
      priority: 0.7,
    });
    for (const crop of crops) {
      entries.push({
        url: absoluteUrl(`/crops/${crop.slug}/`),
        lastModified: modified(crop.frontmatter.updated),
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  }

  if (articles.length > 0) {
    entries.push({
      url: absoluteUrl('/blog/'),

      changeFrequency: 'weekly',
      priority: 0.7,
    });
    for (const article of articles) {
      entries.push({
        url: absoluteUrl(`/blog/${article.slug}/`),
        lastModified: modified(article.frontmatter.updated ?? article.frontmatter.published),
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  }

  return entries;
}
