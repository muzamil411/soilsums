/**
 * Cover crop seed calculator.
 *
 * Scales a published pounds-per-acre seeding rate (SARE, Managing Cover
 * Crops Profitably, Chart 3B — see data/cover-crop-rates.ts) down to a
 * garden bed or plot. The published figure is a range, so the output is a
 * range too: low, high, and the midpoint between them, labeled as
 * arithmetic rather than a recommendation.
 *
 * An acre is exactly 43,560 square feet, so the only conversion here is
 * that division; everything else is the rate times the area.
 */
import { getCoverCropRate } from '@/data/cover-crop-rates';
import {
  OUNCES_PER_POUND,
  areaToSquareFeet,
  poundsToGrams,
  poundsToKilograms,
  squareFeetToSquareMeters,
  type UnitSystem,
} from './shared/units';
import { toSignificant } from './shared/round';
import {
  collect,
  fail,
  ok,
  requirePositive,
  type Calculation,
  type FieldError,
} from './shared/validate';

export type SowingMethod = 'broadcast' | 'drilled';

export const SQUARE_FEET_PER_ACRE = 43_560;

export type CoverCropSeedInput = {
  readonly units: UnitSystem;
  /** Square feet (imperial) or square meters (metric). */
  readonly area: number;
  readonly speciesSlug: string;
  readonly method: SowingMethod;
};

export type CoverCropSeedOutput = {
  readonly areaSquareFeet: number;
  readonly areaSquareMeters: number;
  readonly acres: number;
  readonly speciesName: string;
  readonly role: string;
  readonly method: SowingMethod;
  /** The published range for the chosen method, lb per acre. */
  readonly rateLowLbPerAcre: number;
  readonly rateHighLbPerAcre: number;
  /** Midpoint of the published range — arithmetic, not a recommendation. */
  readonly rateMidLbPerAcre: number;
  /** The same range for the other method, so the choice is easy to check. */
  readonly alternateLowLbPerAcre: number;
  readonly alternateHighLbPerAcre: number;
  /** Seed for the entered area at the low, midpoint and high rates. */
  readonly poundsLow: number;
  readonly poundsMid: number;
  readonly poundsHigh: number;
  readonly ouncesMid: number;
  readonly kilogramsMid: number;
  readonly gramsMid: number;
  /** Midpoint rate in garden units. */
  readonly poundsPer1000SqFt: number;
  readonly ouncesPer100SqFt: number;
  readonly depth: string;
  readonly note: string;
};

export function calculateCoverCropSeed(
  input: CoverCropSeedInput,
): Calculation<CoverCropSeedOutput> {
  const { units } = input;
  const areaLabel =
    units === 'imperial' ? 'area in square feet' : 'area in square meters';

  const errors: FieldError[] = collect([requirePositive(input.area, 'area', areaLabel)]);

  const rate = getCoverCropRate(input.speciesSlug);
  if (!rate) {
    errors.push({ field: 'speciesSlug', message: 'Choose a cover crop' });
  }

  if (errors.length > 0 || !rate) {
    return fail(errors);
  }

  const areaSquareFeet = areaToSquareFeet(input.area, units);
  const acres = areaSquareFeet / SQUARE_FEET_PER_ACRE;

  const [rateLow, rateHigh] =
    input.method === 'broadcast' ? rate.broadcastLbPerAcre : rate.drilledLbPerAcre;
  const [alternateLow, alternateHigh] =
    input.method === 'broadcast' ? rate.drilledLbPerAcre : rate.broadcastLbPerAcre;
  const rateMid = (rateLow + rateHigh) / 2;

  const poundsLow = rateLow * acres;
  const poundsMid = rateMid * acres;
  const poundsHigh = rateHigh * acres;

  return ok({
    areaSquareFeet: toSignificant(areaSquareFeet, 4),
    areaSquareMeters: toSignificant(squareFeetToSquareMeters(areaSquareFeet), 4),
    acres: toSignificant(acres, 4),
    speciesName: rate.name,
    role: rate.role,
    method: input.method,
    rateLowLbPerAcre: rateLow,
    rateHighLbPerAcre: rateHigh,
    rateMidLbPerAcre: rateMid,
    alternateLowLbPerAcre: alternateLow,
    alternateHighLbPerAcre: alternateHigh,
    poundsLow: toSignificant(poundsLow, 3),
    poundsMid: toSignificant(poundsMid, 3),
    poundsHigh: toSignificant(poundsHigh, 3),
    ouncesMid: toSignificant(poundsMid * OUNCES_PER_POUND, 3),
    kilogramsMid: toSignificant(poundsToKilograms(poundsMid), 3),
    gramsMid: toSignificant(poundsToGrams(poundsMid), 3),
    poundsPer1000SqFt: toSignificant(rateMid / (SQUARE_FEET_PER_ACRE / 1000), 3),
    ouncesPer100SqFt: toSignificant(
      (rateMid / (SQUARE_FEET_PER_ACRE / 100)) * OUNCES_PER_POUND,
      3,
    ),
    depth: rate.depth,
    note: rate.note,
  });
}
