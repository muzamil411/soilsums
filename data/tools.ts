/**
 * The tool registry. Nav, the home page, /tools/, related-tool blocks and the
 * sitemap all read from here, so a tool exists in exactly one place.
 *
 * `published` gates a tool out of the build until its calculator and MDX
 * content both exist (Phase 3). Nothing thin ships.
 */
export type ToolCategory = 'soil-and-beds' | 'feeding-and-soil-health' | 'timing-and-planning';

export type Tool = {
  /** Catalogue number stamped on the seed packet card. */
  readonly no: string;
  readonly slug: string;
  readonly name: string;
  /** One line, shown on cards. Sentence case, no trailing period. */
  readonly summary: string;
  readonly category: ToolCategory;
  readonly related: readonly string[];
  readonly published: boolean;
};

export const toolCategories: Record<ToolCategory, { name: string; blurb: string }> = {
  'soil-and-beds': {
    name: 'Soil and beds',
    blurb: 'Work out volumes and bag counts before you get to the garden centre.',
  },
  'feeding-and-soil-health': {
    name: 'Feeding and soil health',
    blurb: 'Fertilizer rates, compost balance and pH corrections.',
  },
  'timing-and-planning': {
    name: 'Timing and planning',
    blurb: 'Sowing dates, spacing, watering and what a bed will actually produce.',
  },
};

export const tools: readonly Tool[] = [
  {
    no: 'No. 01',
    slug: 'raised-bed-soil-calculator',
    name: 'Raised bed soil calculator',
    summary: 'Cubic feet, cubic yards, liters and how many bags',
    category: 'soil-and-beds',
    related: ['mulch-calculator', 'potting-soil-calculator', 'soil-volume-converter'],
    published: true,
  },
  {
    no: 'No. 02',
    slug: 'fertilizer-calculator',
    name: 'Fertilizer calculator',
    summary: 'Turn an N-P-K label into pounds of product for your plot',
    category: 'feeding-and-soil-health',
    related: ['lime-calculator', 'compost-ratio-calculator', 'grass-seed-calculator'],
    published: true,
  },
  {
    no: 'No. 03',
    slug: 'mulch-calculator',
    name: 'Mulch calculator',
    summary: 'How much mulch a bed needs at the depth you want',
    category: 'soil-and-beds',
    related: [
      'raised-bed-soil-calculator',
      'garden-watering-calculator',
      'potting-soil-calculator',
    ],
    published: true,
  },
  {
    no: 'No. 04',
    slug: 'plant-spacing-calculator',
    name: 'Plant spacing calculator',
    summary: 'How many plants fit, in square or triangular layout',
    category: 'timing-and-planning',
    related: ['square-foot-garden-planner', 'garden-yield-estimator', 'planting-date-calculator'],
    published: true,
  },
  {
    no: 'No. 05',
    slug: 'grass-seed-calculator',
    name: 'Grass seed calculator',
    summary: 'Seed by the pound for a new lawn or for overseeding',
    category: 'feeding-and-soil-health',
    related: ['fertilizer-calculator', 'lime-calculator', 'garden-watering-calculator'],
    published: true,
  },
  {
    no: 'No. 06',
    slug: 'compost-ratio-calculator',
    name: 'Compost ratio calculator',
    summary: 'Check the carbon to nitrogen balance of your pile',
    category: 'feeding-and-soil-health',
    related: ['fertilizer-calculator', 'raised-bed-soil-calculator', 'lime-calculator'],
    published: true,
  },
  {
    no: 'No. 07',
    slug: 'garden-watering-calculator',
    name: 'Garden watering calculator',
    summary: 'Gallons or liters per week, adjusted for rainfall',
    category: 'timing-and-planning',
    related: ['mulch-calculator', 'garden-yield-estimator', 'planting-date-calculator'],
    published: true,
  },
  {
    no: 'No. 08',
    slug: 'planting-date-calculator',
    name: 'Planting date calculator',
    summary: 'Sow, transplant and direct-sow dates from your frost date',
    category: 'timing-and-planning',
    related: ['square-foot-garden-planner', 'plant-spacing-calculator', 'garden-yield-estimator'],
    published: true,
  },
  {
    no: 'No. 09',
    slug: 'square-foot-garden-planner',
    name: 'Square foot garden planner',
    summary: 'Fill a grid crop by crop and print the plan',
    category: 'timing-and-planning',
    related: ['plant-spacing-calculator', 'raised-bed-soil-calculator', 'garden-yield-estimator'],
    published: true,
  },
  {
    no: 'No. 10',
    slug: 'potting-soil-calculator',
    name: 'Container potting soil calculator',
    summary: 'Dry quarts, gallons, cubic feet and liters per pot',
    category: 'soil-and-beds',
    related: ['soil-volume-converter', 'raised-bed-soil-calculator', 'mulch-calculator'],
    published: true,
  },
  {
    no: 'No. 11',
    slug: 'lime-calculator',
    name: 'Lime calculator',
    summary: 'Limestone needed to raise soil pH, by soil texture',
    category: 'feeding-and-soil-health',
    related: ['fertilizer-calculator', 'compost-ratio-calculator', 'grass-seed-calculator'],
    published: true,
  },
  {
    no: 'No. 12',
    slug: 'garden-yield-estimator',
    name: 'Garden yield estimator',
    summary: 'A realistic harvest range for what you have planted',
    category: 'timing-and-planning',
    related: ['plant-spacing-calculator', 'square-foot-garden-planner', 'planting-date-calculator'],
    published: true,
  },
  {
    // Built in response to Search Console: four distinct queries in the first
    // five days were people converting a bag size, with no page to land on.
    no: 'No. 13',
    slug: 'soil-volume-converter',
    name: 'Soil volume converter',
    summary: 'Dry quarts, cubic feet, liters and cubic yards, both ways',
    category: 'soil-and-beds',
    related: ['potting-soil-calculator', 'raised-bed-soil-calculator', 'mulch-calculator'],
    published: true,
  },
  {
    no: 'No. 14',
    slug: 'bulk-soil-calculator',
    name: 'Bulk soil calculator',
    summary: 'Cubic yards, coverage, bags and what it actually weighs',
    category: 'soil-and-beds',
    related: ['raised-bed-soil-calculator', 'soil-volume-converter', 'mulch-calculator'],
    published: true,
  },
  {
    no: 'No. 15',
    slug: 'companion-planting-chart',
    name: 'Companion planting chart',
    summary: 'What to plant near a crop, what to keep away, and why',
    category: 'timing-and-planning',
    related: ['plant-spacing-calculator', 'square-foot-garden-planner', 'planting-date-calculator'],
    published: true,
  },
  {
    // Built in response to Search Console: "garden soil calculator" was
    // getting impressions with no page to land on (Dec 2026).
    no: 'No. 16',
    slug: 'garden-soil-calculator',
    name: 'Garden soil calculator',
    summary: 'Cubic feet, cubic yards, liters and bags for a bed or plot',
    category: 'soil-and-beds',
    related: ['bulk-soil-calculator', 'raised-bed-soil-calculator', 'soil-volume-converter'],
    published: true,
  },
  {
    // Built in response to Search Console: "frost date calculator" was
    // getting impressions with no page to land on (Dec 2026).
    no: 'No. 17',
    slug: 'frost-date-calculator',
    name: 'Frost date calculator',
    summary: 'Season length and seed-starting dates from your frost dates',
    category: 'timing-and-planning',
    related: ['planting-date-calculator', 'square-foot-garden-planner', 'garden-yield-estimator'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); drip run time
    // was the gap next to the garden watering calculator.
    no: 'No. 18',
    slug: 'drip-irrigation-calculator',
    name: 'Drip irrigation calculator',
    summary: 'Run time and zone flow from emitters and weekly depth',
    category: 'timing-and-planning',
    related: ['garden-watering-calculator', 'mulch-calculator', 'plant-spacing-calculator'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); seed quantities
    // were the gap next to the planting date calculator's sowing dates.
    no: 'No. 19',
    slug: 'seed-starting-calculator',
    name: 'Seed starting calculator',
    summary: 'Seeds, cells, trays and packets for the plants you want',
    category: 'timing-and-planning',
    related: ['planting-date-calculator', 'frost-date-calculator', 'square-foot-garden-planner'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); tree-scale
    // spacing and trees per acre were the gap next to plant spacing.
    no: 'No. 20',
    slug: 'tree-spacing-calculator',
    name: 'Tree spacing calculator',
    summary: 'Trees that fit, rows, and trees per acre at your spacing',
    category: 'timing-and-planning',
    related: ['plant-spacing-calculator', 'mulch-calculator', 'garden-watering-calculator'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); the sulfur
    // article already ranked for the calculator query with no tool behind it.
    no: 'No. 21',
    slug: 'sulfur-calculator',
    name: 'Sulfur calculator',
    summary: 'Elemental sulfur to lower soil pH, by texture and target',
    category: 'feeding-and-soil-health',
    related: ['lime-calculator', 'fertilizer-calculator', 'compost-ratio-calculator'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); the cost of the
    // frame plus fill was the gap next to the raised bed soil calculator.
    no: 'No. 22',
    slug: 'raised-bed-cost-calculator',
    name: 'Raised bed cost calculator',
    summary: 'Boards, lumber, soil and hardware, total per bed',
    category: 'soil-and-beds',
    related: ['raised-bed-soil-calculator', 'bulk-soil-calculator', 'square-foot-garden-planner'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); cover crop
    // seeding rates are published per acre, gardeners buy by the ounce.
    no: 'No. 23',
    slug: 'cover-crop-seed-calculator',
    name: 'Cover crop seed calculator',
    summary: 'Ounces or pounds of cover crop seed for your bed or plot',
    category: 'feeding-and-soil-health',
    related: ['compost-ratio-calculator', 'fertilizer-calculator', 'grass-seed-calculator'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); roof runoff
    // sizing was the gap next to the garden watering calculator.
    no: 'No. 24',
    slug: 'rain-barrel-calculator',
    name: 'Rain barrel calculator',
    summary: 'Gallons off your roof, barrels to hold a storm, overflow',
    category: 'timing-and-planning',
    related: ['garden-watering-calculator', 'drip-irrigation-calculator', 'mulch-calculator'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); indoor light
    // was the gap next to the seed starting calculator.
    no: 'No. 25',
    slug: 'grow-light-dli-calculator',
    name: 'Grow light DLI calculator',
    summary: 'PPFD and hours into daily light integral, by crop target',
    category: 'timing-and-planning',
    related: ['seed-starting-calculator', 'planting-date-calculator', 'potting-soil-calculator'],
    published: true,
  },
  {
    // Muzamil's 3-calculators-a-week instruction (Dec 2026); seed potatoes
    // are sold by weight but planted by the piece, which was the gap next
    // to the plant spacing calculator.
    no: 'No. 26',
    slug: 'seed-potato-calculator',
    name: 'Seed potato calculator',
    summary: 'Seed pieces, pounds of seed and bags for your rows',
    category: 'timing-and-planning',
    related: ['plant-spacing-calculator', 'garden-yield-estimator', 'planting-date-calculator'],
    published: true,
  },
];

export const publishedTools = tools.filter((tool) => tool.published);

/**
 * How many tools there are, in words, for prose that counts them.
 *
 * Three sentences said "all twelve" while thirteen were live, and adding the
 * companion planting chart would have made it fourteen. A number written into
 * prose is a number that goes stale, so it is derived here instead.
 */
const NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
  'twenty-one',
  'twenty-two',
  'twenty-three',
  'twenty-four',
  'twenty-five',
] as const;

export const toolCountWord: string =
  NUMBER_WORDS[publishedTools.length] ?? String(publishedTools.length);

/** The same word capitalised, for the sentences that open with it. */
export const ToolCountWord: string = toolCountWord.charAt(0).toUpperCase() + toolCountWord.slice(1);

export function getTool(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function toolsByCategory(category: ToolCategory): readonly Tool[] {
  return tools.filter((tool) => tool.category === category);
}
