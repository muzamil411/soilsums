/**
 * Cover crop seeding rates.
 *
 * Every range below is the drilled and broadcast seeding rate in pounds per
 * acre from Chart 3B ("Planting") of SARE's *Managing Cover Crops
 * Profitably*, 3rd edition — the standard US reference table, reproduced by
 * equipment and extension sites. Depths are the same chart's seeding depth.
 *
 * The ranges are wide on purpose: SARE's cover crop book (ch. 6) notes there
 * is no single exact rate for a species — it moves with seed size, goal and
 * whether the crop is sown alone or in a mix. The calculator therefore shows
 * the whole published range and labels its midpoint as arithmetic, not as a
 * recommendation of its own.
 */

export type CoverCropRate = {
  readonly slug: string;
  readonly name: string;
  /** What gardeners sow it for, in a few words. */
  readonly role: string;
  /** Drilled (in rows) rate, lb per acre, [low, high]. */
  readonly drilledLbPerAcre: readonly [number, number];
  /** Broadcast rate, lb per acre, [low, high]. */
  readonly broadcastLbPerAcre: readonly [number, number];
  /** Seeding depth from the same chart, as printed. */
  readonly depth: string;
  readonly note: string;
};

export const COVER_CROP_SOURCE =
  'SARE (Sustainable Agriculture Research and Education), Managing Cover Crops ' +
  'Profitably, 3rd edition, Chart 3B: drilled and broadcast seeding rates in ' +
  'pounds per acre and seeding depths. Broadcast guidance and mix adjustments: ' +
  'SARE cover crop book, chapter 6, "Simple Steps for Getting Started With ' +
  'Cover Crops".';

export const coverCropRates: readonly CoverCropRate[] = [
  {
    slug: 'cereal-rye',
    name: 'Cereal rye',
    role: 'winter cover, weeds and biomass',
    drilledLbPerAcre: [60, 120],
    broadcastLbPerAcre: [90, 160],
    depth: '3/4 to 2 inches',
    note: 'The latest-sown winter cover there is; SARE notes it tolerates late-fall sowing that would fail for other species, though erosion control and rooting suffer.',
  },
  {
    slug: 'oats',
    name: 'Oats',
    role: 'fast fall cover that winter-kills',
    drilledLbPerAcre: [80, 110],
    broadcastLbPerAcre: [110, 140],
    depth: '1/2 to 1-1/2 inches',
    note: 'Sown in fall, oats usually die over winter in cold climates and break down into a spring seedbed with no termination work.',
  },
  {
    slug: 'winter-wheat',
    name: 'Winter wheat',
    role: 'overwintering cereal cover',
    drilledLbPerAcre: [60, 120],
    broadcastLbPerAcre: [60, 150],
    depth: '1/2 to 1-1/2 inches',
    note: 'A mid-fall sowing that overwinters; less biomass than cereal rye but easier to terminate in spring.',
  },
  {
    slug: 'barley',
    name: 'Barley',
    role: 'overwintering cereal cover',
    drilledLbPerAcre: [50, 100],
    broadcastLbPerAcre: [80, 125],
    depth: '3/4 to 2 inches',
    note: 'Sown mid-fall like wheat; winter survival is less reliable than rye in cold regions.',
  },
  {
    slug: 'annual-ryegrass',
    name: 'Annual ryegrass',
    role: 'fine roots and quick ground cover',
    drilledLbPerAcre: [10, 20],
    broadcastLbPerAcre: [20, 30],
    depth: '0 to 1/2 inch',
    note: 'Small seed sown shallow; establishes well broadcast, but can be hard to terminate cleanly in spring.',
  },
  {
    slug: 'buckwheat',
    name: 'Buckwheat',
    role: 'fast summer smother crop',
    drilledLbPerAcre: [48, 70],
    broadcastLbPerAcre: [50, 90],
    depth: '1/2 to 1-1/2 inches',
    note: 'A warm-season cover: sow after frost risk passes, and terminate before it sets seed or it will reseed itself.',
  },
  {
    slug: 'crimson-clover',
    name: 'Crimson clover',
    role: 'nitrogen and spring flowers',
    drilledLbPerAcre: [15, 20],
    broadcastLbPerAcre: [22, 30],
    depth: '1/4 to 1/2 inch',
    note: 'A legume, so it adds nitrogen as it grows. Overwinters in milder regions and acts as an annual where winters are hard.',
  },
  {
    slug: 'hairy-vetch',
    name: 'Hairy vetch',
    role: 'nitrogen and heavy spring residue',
    drilledLbPerAcre: [15, 20],
    broadcastLbPerAcre: [25, 40],
    depth: '1/2 to 1-1/2 inches',
    note: 'One of the most cold-hardy legume covers; often sown with cereal rye, which holds the vetch up off the ground.',
  },
  {
    slug: 'red-clover',
    name: 'Red clover',
    role: 'nitrogen and longer-term cover',
    drilledLbPerAcre: [8, 10],
    broadcastLbPerAcre: [10, 12],
    depth: '1/4 to 1/2 inch',
    note: 'A weak perennial rather than a one-season annual, so it suits ground that will rest for more than a single winter.',
  },
  {
    slug: 'field-peas',
    name: 'Field peas (Austrian winter peas)',
    role: 'nitrogen and soft spring residue',
    drilledLbPerAcre: [50, 80],
    broadcastLbPerAcre: [90, 100],
    depth: '1-1/2 to 3 inches',
    note: 'Large seed sown deep; SARE notes peas dislike wet soil and drought and prefer well-drained heavy soils.',
  },
  {
    slug: 'forage-radish',
    name: 'Forage radish (daikon)',
    role: 'deep roots that break up compaction',
    drilledLbPerAcre: [8, 13],
    broadcastLbPerAcre: [10, 20],
    depth: '1/4 to 1/2 inch',
    note: 'Small round seed that broadcast-establishes easily; SARE suggests boosting its broadcast rate less than most species.',
  },
  {
    slug: 'mustard',
    name: 'Mustard',
    role: 'fast fall cover and biofumigant',
    drilledLbPerAcre: [5, 12],
    broadcastLbPerAcre: [10, 15],
    depth: '1/4 to 3/4 inch',
    note: 'Grows fast in cool fall weather and usually winter-kills; terminate before seed set.',
  },
];

export function getCoverCropRate(slug: string): CoverCropRate | undefined {
  return coverCropRates.find((rate) => rate.slug === slug);
}
