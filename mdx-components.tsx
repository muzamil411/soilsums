import { sectionId } from '@/lib/content/headings';
import { PotProfile } from '@/components/tools/PotProfile';
import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import { Figure } from '@/components/ui/Figure';
import { LimeMonths, LimeMonthsCapitalised, LimeTimingNote } from '@/components/content/LimeTiming';
import { BagVolumeTable } from '@/components/tools/tables/BagVolumeTable';
import { BedPlanTable } from '@/components/tools/tables/BedPlanTable';
import { CompostMaterialTable } from '@/components/tools/tables/CompostMaterialTable';
import { CropSpacingTable, SpacingGridTable } from '@/components/tools/tables/CropSpacingTable';
import { CropWaterTable } from '@/components/tools/tables/CropWaterTable';
import { CoverCropRateTable } from '@/components/tools/tables/CoverCropRateTable';
import { CropYieldTable } from '@/components/tools/tables/CropYieldTable';
import { GrassSeedRateTable } from '@/components/tools/tables/GrassSeedRateTable';
import { LimeComparisonTable } from '@/components/tools/tables/LimeComparisonTable';
import { LimeRateTable } from '@/components/tools/tables/LimeRateTable';
import { NitrogenSourceTable } from '@/components/tools/tables/NitrogenSourceTable';
import { PlantingOffsetTable } from '@/components/tools/tables/PlantingOffsetTable';
import { RainBarrelTable } from '@/components/tools/tables/RainBarrelTable';
import { SeedPotatoTable } from '@/components/tools/tables/SeedPotatoTable';
import { CropDliTable } from '@/components/tools/tables/CropDliTable';
import {
  DirectSowOnlyTable,
  IndoorSowingTable,
} from '@/components/tools/tables/SeedStartingTables';
import {
  AnnualNitrogenTable,
  FeedCalendarTable,
  LawnWaterTable,
} from '@/components/tools/tables/LawnCareTables';
import { SeedingRateTable } from '@/components/tools/tables/SeedingRateTable';
import { SfgDensityTable, SfgFallbackTable } from '@/components/tools/tables/SfgDensityTable';
import { isDraftContentHref } from '@/lib/content/draft-links';

/**
 * The App Router MDX convention: every .mdx file renders through these
 * components. Long-form styling lives in the .prose-notebook class in
 * app/globals.css, so this file only handles behaviour — internal links go
 * through next/link, links to unpublished articles degrade to plain text,
 * tables get a scroll container on narrow screens — and exposes the components
 * an article is allowed to use.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h2: ({ children, ...props }) => (
      <h2 id={typeof children === 'string' ? sectionId(children) : undefined} {...props}>
        {children}
      </h2>
    ),
    a: ({ href, children, ...props }) => {
      const target = typeof href === 'string' ? href : '';

      // A link to an article or crop guide that has not been published yet
      // would 404, since the static export only builds published routes. The
      // sentence still reads correctly without the anchor, and the link
      // appears by itself once the target goes live.
      if (isDraftContentHref(target)) {
        return <span {...props}>{children}</span>;
      }

      if (target.startsWith('/')) {
        return (
          <Link href={target} {...props}>
            {children}
          </Link>
        );
      }
      return (
        <a href={target} rel="nofollow noopener noreferrer" target="_blank" {...props}>
          {children}
        </a>
      );
    },
    table: ({ children, ...props }) => (
      <div className="my-5 overflow-x-auto">
        <table {...props}>{children}</table>
      </div>
    ),
    Callout,
    Figure,
    PotProfile,
    // The lime timing figure, read from data/lime-rates.ts wherever prose
    // states it. See lib/content/lime-timing.ts for why.
    LimeMonths,
    LimeMonthsCapitalised,
    LimeTimingNote,
    // Tables generated from the data files. An agronomic figure that a data
    // file covers is never written into Markdown by hand: that is how four
    // tool pages ended up contradicting their own calculators, and
    // lib/content/mdx-figures.test.ts now fails the build if it happens again.
    BagVolumeTable,
    BedPlanTable,
    CompostMaterialTable,
    CropSpacingTable,
    CropWaterTable,
    CoverCropRateTable,
    DirectSowOnlyTable,
    CropYieldTable,
    GrassSeedRateTable,
    IndoorSowingTable,
    LimeComparisonTable,
    LimeRateTable,
    NitrogenSourceTable,
    PlantingOffsetTable,
    RainBarrelTable,
    SeedPotatoTable,
    CropDliTable,
    AnnualNitrogenTable,
    FeedCalendarTable,
    LawnWaterTable,
    SeedingRateTable,
    SfgDensityTable,
    SfgFallbackTable,
    SpacingGridTable,
    ...components,
  };
}
