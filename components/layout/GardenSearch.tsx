import { Finder } from '../ui/Finder';
import { publishedTools } from '@/data/tools';
import { crops } from '@/data/crops';
import { listPublished } from '@/lib/content/mdx';
import { publishedArticles } from '@/lib/content/blog';

const aliases: Record<string, string> = {
  'potting-soil-calculator': '5 gallon bucket tapered pots container bags planter',
  'soil-volume-converter': 'quarts qt cu ft gallons liters litres convert 25 50 32',
  'planting-date-calculator': 'calendar sow seeds frost transplant',
  'compost-ratio-calculator': 'proportions greens browns',
  'raised-bed-soil-calculator': '4x8 4 8 dirt fill raised beds',
  'fertilizer-calculator': 'fertiliser npk nitrogen',
};
export function GardenSearch({ scope = 'all' }: { scope?: 'tools' | 'all' | 'blog' }) {
  const tools = publishedTools.map((t) => ({
    title: t.name,
    href: `/tools/${t.slug}/`,
    type: 'Calculator',
    terms: t.summary + ' ' + (aliases[t.slug] ?? ''),
  }));
  const plants = listPublished('crops').map((c) => ({
    title: crops.find((p) => p.slug === c.slug)?.name ?? c.frontmatter.title,
    href: `/crops/${c.slug}/`,
    type: 'Crop guide',
    terms: c.frontmatter.title,
  }));
  const guides = publishedArticles().map((a) => ({
    title: a.title,
    href: `/blog/${a.slug}/`,
    type: 'Guide',
  }));
  return (
    <Finder
      items={
        scope === 'tools' ? tools : scope === 'blog' ? guides : [...tools, ...plants, ...guides]
      }
      placeholder={
        scope === 'tools'
          ? 'Find a calculator'
          : scope === 'blog'
            ? 'Search gardening guides'
            : 'Search tools, crops, guides'
      }
    />
  );
}
