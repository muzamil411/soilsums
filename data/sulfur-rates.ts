/**
 * Elemental sulfur rates for lowering soil pH.
 *
 * Table 1 of Ohio State University Extension fact sheet AGF-507, "Soil
 * Acidification: How to Lower Soil pH", verified on the source page
 * 2026-12-21: pounds of elemental sulfur per acre to decrease pH to a depth
 * of 6 inches, by soil texture. The fact sheet's own conversion to pounds per
 * 1,000 sq ft is to divide by 43.56.
 *
 * Assumptions stated in the fact sheet: cation exchange capacity of 5 meq/100 g
 * for sand, 10 for silt loam and 20 for clay, and soils that are not
 * calcareous (no free calcium carbonate). On a calcareous soil the table does
 * not describe the result at any rate.
 */

export type SulfurTexture = 'sand' | 'silt-loam' | 'clay';

export const SULFUR_TEXTURES: readonly {
  slug: SulfurTexture;
  name: string;
  description: string;
}[] = [
  { slug: 'sand', name: 'Sand', description: 'Gritty, drains fast, will not hold a ball' },
  { slug: 'silt-loam', name: 'Silt loam', description: 'Smooth and floury, holds together weakly' },
  { slug: 'clay', name: 'Clay', description: 'Sticky when wet, rolls into a ribbon' },
];

/** Current pH values the Ohio State table starts from. */
export const SULFUR_CURRENT_PH = [7.0, 7.5, 8.0, 8.5] as const;

/** Target pH values the Ohio State table aims at: vegetables, acid-lovers. */
export const SULFUR_TARGET_PH = [6.5, 5.5] as const;

/** Pounds of elemental sulfur per acre, AGF-507 Table 1. */
export const SULFUR_RATES_LB_PER_ACRE: Readonly<
  Record<number, Readonly<Record<number, Readonly<Record<SulfurTexture, number>>>>>
> = {
  7.0: {
    6.5: { sand: 180, 'silt-loam': 360, clay: 720 },
    5.5: { sand: 640, 'silt-loam': 1290, clay: 2580 },
  },
  7.5: {
    6.5: { sand: 300, 'silt-loam': 600, clay: 1200 },
    5.5: { sand: 760, 'silt-loam': 1530, clay: 3050 },
  },
  8.0: {
    6.5: { sand: 340, 'silt-loam': 670, clay: 1340 },
    5.5: { sand: 800, 'silt-loam': 1600, clay: 3190 },
  },
  8.5: {
    6.5: { sand: 370, 'silt-loam': 730, clay: 1460 },
    5.5: { sand: 830, 'silt-loam': 1660, clay: 3310 },
  },
};

export const SULFUR_RATE_SOURCE = {
  institution: 'Ohio State University Extension',
  title: 'Soil Acidification: How to Lower Soil pH (AGF-507)',
  url: 'https://ohioline.osu.edu/factsheet/agf-507',
  detail:
    'Table 1, elemental sulfur worked into the top 6 inches; CEC 5/10/20 meq/100 g for sand, silt loam and clay; non-calcareous soils',
} as const;

/**
 * University of Wisconsin soil lab guidance, relayed through Ask Extension
 * and verified on that page 2026-12-21: do not apply more than 20 lb of
 * sulfur per 1,000 sq ft at any one time. Larger totals are split.
 */
export const SULFUR_MAX_LB_PER_1000SQFT_PER_APPLICATION = 20;

export const SULFUR_CAP_SOURCE = {
  institution: 'University of Wisconsin soil lab, via Ask Extension',
  title: 'Elemental Sulfur Application Rate',
  url: 'https://ask.extension.org/kb/faq.php?id=902254',
} as const;
