/**
 * Seed potato calculator.
 *
 * University of Maryland Extension (Growing Potatoes in a Home Garden,
 * updated 25 March 2026) gives the figures this tool is built on: seed
 * pieces of 1.5 to 2 ounces with 1 to 3 eyes, spacing of 8 to 12 inches in
 * the row (9 inches for new potatoes, up to 20 for large storage potatoes),
 * and an approximate yield of 6 to 15 pounds per 10-foot row. University of
 * Minnesota Extension puts pieces 10 to 12 inches apart in rows 30 to 36
 * inches apart, which is why the default spacing here is 12 inches.
 *
 * Everything else is arithmetic: plants per row is the row length divided
 * by the spacing, rounded down so a partial space never becomes a plant;
 * seed weight is the piece count times the published 1.5 to 2 ounce range,
 * so the answer is a range rather than a false single figure; bags round
 * up from the heavy end of that range so the order covers it. The extra
 * percentage is the reader's own allowance for pieces that rot or fail,
 * defaulting to 10% as a planning choice, not a published rate.
 */
import {
  CM_PER_INCH,
  GRAMS_PER_OUNCE,
  INCHES_PER_FOOT,
  KILOGRAMS_PER_POUND,
  METERS_PER_FOOT,
  OUNCES_PER_POUND,
  type UnitSystem,
} from './shared/units';
import { roundUp, toSignificant } from './shared/round';
import {
  collect,
  fail,
  ok,
  requireCount,
  requirePositive,
  requireRange,
  type Calculation,
  type FieldError,
} from './shared/validate';

/** Maryland Extension seed piece weight range, ounces. */
export const PIECE_OUNCES_LOW = 1.5;
export const PIECE_OUNCES_HIGH = 2;
/** Maryland Extension approximate yield, pounds per 10-foot row. */
export const YIELD_LB_PER_10FT_LOW = 6;
export const YIELD_LB_PER_10FT_HIGH = 15;

export type SeedPotatoInput = {
  readonly units: UnitSystem;
  /** Number of rows. */
  readonly rows: number;
  /** Length of one row: feet (imperial) or meters (metric). */
  readonly rowLength: number;
  /** Spacing between pieces in the row: inches or centimeters. */
  readonly spacing: number;
  /** Reader's allowance for failed pieces, percent. */
  readonly extraPercent: number;
  /** Bag size as sold: pounds (imperial) or kilograms (metric). */
  readonly bagSize: number;
};

export type SeedPotatoOutput = {
  readonly plantsPerRow: number;
  readonly totalPlants: number;
  /** Pieces to buy, total plants plus the extra allowance, rounded up. */
  readonly piecesNeeded: number;
  readonly totalRowFeet: number;
  readonly totalRowMeters: number;
  /** Seed weight range from the 1.5 to 2 ounce piece range. */
  readonly seedPoundsLow: number;
  readonly seedPoundsHigh: number;
  readonly seedKgLow: number;
  readonly seedKgHigh: number;
  /** Bags to buy, rounded up from the heavy end of the weight range. */
  readonly bagsNeeded: number;
  readonly bagPounds: number;
  readonly bagKg: number;
  /** Expected harvest range from Maryland's 6 to 15 lb per 10-foot row. */
  readonly yieldPoundsLow: number;
  readonly yieldPoundsHigh: number;
  readonly yieldKgLow: number;
  readonly yieldKgHigh: number;
};

export function calculateSeedPotato(input: SeedPotatoInput): Calculation<SeedPotatoOutput> {
  const { units } = input;
  const imperial = units === 'imperial';

  const errors: FieldError[] = collect([
    requireCount(input.rows, 'rows', 'rows'),
    requirePositive(
      input.rowLength,
      'rowLength',
      imperial ? 'row length in feet' : 'row length in meters',
    ),
    requirePositive(
      input.spacing,
      'spacing',
      imperial ? 'spacing in inches' : 'spacing in centimeters',
    ),
    requireRange(input.extraPercent, 0, 100, 'extraPercent', 'extra allowance'),
    requirePositive(
      input.bagSize,
      'bagSize',
      imperial ? 'bag size in pounds' : 'bag size in kilograms',
    ),
  ]);
  if (errors.length > 0) {
    return fail(errors);
  }

  const rowLengthInches = imperial
    ? input.rowLength * INCHES_PER_FOOT
    : (input.rowLength / METERS_PER_FOOT) * INCHES_PER_FOOT;
  const spacingInches = imperial ? input.spacing : input.spacing / CM_PER_INCH;
  const plantsPerRow = Math.floor(rowLengthInches / spacingInches);
  if (plantsPerRow < 1) {
    return fail([
      {
        field: 'rowLength',
        message: 'That row is shorter than one spacing — lengthen the row or close up the spacing',
      },
    ]);
  }

  const totalPlants = plantsPerRow * input.rows;
  const piecesNeeded = roundUp(totalPlants * (1 + input.extraPercent / 100));
  const totalRowFeet = (rowLengthInches / INCHES_PER_FOOT) * input.rows;

  const seedPoundsLow = (piecesNeeded * PIECE_OUNCES_LOW) / OUNCES_PER_POUND;
  const seedPoundsHigh = (piecesNeeded * PIECE_OUNCES_HIGH) / OUNCES_PER_POUND;
  const bagPounds = imperial ? input.bagSize : input.bagSize / KILOGRAMS_PER_POUND;

  const yieldPoundsLow = (totalRowFeet / 10) * YIELD_LB_PER_10FT_LOW;
  const yieldPoundsHigh = (totalRowFeet / 10) * YIELD_LB_PER_10FT_HIGH;

  return ok({
    plantsPerRow,
    totalPlants,
    piecesNeeded,
    totalRowFeet: toSignificant(totalRowFeet, 3),
    totalRowMeters: toSignificant(totalRowFeet * METERS_PER_FOOT, 3),
    seedPoundsLow: toSignificant(seedPoundsLow, 3),
    seedPoundsHigh: toSignificant(seedPoundsHigh, 3),
    seedKgLow: toSignificant(seedPoundsLow * KILOGRAMS_PER_POUND, 3),
    seedKgHigh: toSignificant(seedPoundsHigh * KILOGRAMS_PER_POUND, 3),
    bagsNeeded: roundUp(seedPoundsHigh / bagPounds),
    bagPounds: toSignificant(bagPounds, 3),
    bagKg: toSignificant(bagPounds * KILOGRAMS_PER_POUND, 3),
    yieldPoundsLow: toSignificant(yieldPoundsLow, 3),
    yieldPoundsHigh: toSignificant(yieldPoundsHigh, 3),
    yieldKgLow: toSignificant(yieldPoundsLow * KILOGRAMS_PER_POUND, 3),
    yieldKgHigh: toSignificant(yieldPoundsHigh * KILOGRAMS_PER_POUND, 3),
  });
}

/** Grams in one seed piece at each end of the Maryland range, for prose. */
export const PIECE_GRAMS_LOW = Math.round(PIECE_OUNCES_LOW * GRAMS_PER_OUNCE);
export const PIECE_GRAMS_HIGH = Math.round(PIECE_OUNCES_HIGH * GRAMS_PER_OUNCE);
