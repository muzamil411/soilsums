/**
 * Rain barrel calculator.
 *
 * Nebraska Extension (NebGuide G2220, Stormwater Management: Rainwater
 * Harvesting with Rain Barrels) gives the estimate as roof collection area
 * in square feet, times rainfall in inches, times 0.623 — the conversion
 * from inches of rain over a square foot to US gallons. The exact factor
 * is 144 cubic inches (one inch over one square foot) divided by 231 cubic
 * inches (one US gallon), which is 0.6234; G2220 rounds it to 0.623, so
 * this calculator's gallons sit a fraction above the guide's rounded
 * example. Everything after that is division: barrels to hold the storm,
 * overflow past the storage already in place, and the rain that fills one
 * barrel.
 *
 * The collection share is the reader's own estimate, defaulting to 100% so
 * the headline matches the Nebraska formula. Splash-off, gutter overflow
 * and a first-flush diverter all take a cut the formula cannot see, so the
 * field exists for readers who want a cautious figure — no default loss is
 * invented for them.
 */
import {
  LITERS_PER_CUBIC_FOOT,
  MM_PER_INCH,
  US_GALLONS_PER_CUBIC_FOOT,
  US_GALLONS_PER_SQFT_INCH,
  areaToSquareFeet,
  squareFeetToSquareMeters,
  type UnitSystem,
} from './shared/units';
import { roundUp, toSignificant } from './shared/round';
import {
  collect,
  fail,
  ok,
  requireNonNegative,
  requirePositive,
  requireRange,
  type Calculation,
  type FieldError,
} from './shared/validate';

/** US gallons to liters, from the exact cubic-foot definitions. */
export const LITERS_PER_US_GALLON = LITERS_PER_CUBIC_FOOT / US_GALLONS_PER_CUBIC_FOOT;

export type RainBarrelInput = {
  readonly units: UnitSystem;
  /** Roof area draining to the downspout: sq ft (imperial) or m² (metric). */
  readonly roofArea: number;
  /** Rainfall: inches (imperial) or millimetres (metric). */
  readonly rainfall: number;
  /** One barrel's capacity: US gallons (imperial) or liters (metric). */
  readonly barrelSize: number;
  /** Barrels already in place at this downspout; 0 while still planning. */
  readonly barrelsHave: number;
  /** Share of the runoff that reaches the barrel, percent, reader's estimate. */
  readonly collectionPercent: number;
};

export type RainBarrelOutput = {
  readonly roofAreaSquareFeet: number;
  readonly roofAreaSquareMeters: number;
  readonly rainfallInches: number;
  readonly rainfallMillimeters: number;
  readonly barrelGallons: number;
  readonly barrelLiters: number;
  /** Gallons this roof share sends down per inch of rain, after the share. */
  readonly gallonsPerInch: number;
  readonly litersPerMillimeter: number;
  /** Runoff from the entered rainfall. */
  readonly gallons: number;
  readonly liters: number;
  /** Barrels of the entered size to hold it all, exact and rounded up. */
  readonly barrelsExact: number;
  readonly barrelsNeeded: number;
  /** Storage already in place, and what the entered rain does with it. */
  readonly storageGallons: number;
  readonly capturedGallons: number;
  readonly overflowGallons: number;
  readonly overflowLiters: number;
  /** Rain that fills one empty barrel, and all the barrels in place. */
  readonly rainToFillOneInches: number;
  readonly rainToFillOneMillimeters: number;
  readonly rainToFillAllInches: number | null;
};

export function calculateRainBarrel(input: RainBarrelInput): Calculation<RainBarrelOutput> {
  const { units } = input;
  const imperial = units === 'imperial';

  const errors: FieldError[] = collect([
    requirePositive(
      input.roofArea,
      'roofArea',
      imperial ? 'roof area in square feet' : 'roof area in square meters',
    ),
    requirePositive(
      input.rainfall,
      'rainfall',
      imperial ? 'rainfall in inches' : 'rainfall in millimeters',
    ),
    requirePositive(
      input.barrelSize,
      'barrelSize',
      imperial ? 'barrel size in gallons' : 'barrel size in liters',
    ),
    requireNonNegative(input.barrelsHave, 'barrelsHave', 'barrels you have'),
    requireRange(input.collectionPercent, 1, 100, 'collectionPercent', 'collection share'),
  ]);
  if (Number.isFinite(input.barrelsHave) && !Number.isInteger(input.barrelsHave)) {
    errors.push({ field: 'barrelsHave', message: 'Enter a whole number for barrels you have' });
  }
  if (errors.length > 0) {
    return fail(errors);
  }

  const roofAreaSquareFeet = areaToSquareFeet(input.roofArea, units);
  const rainfallInches = imperial ? input.rainfall : input.rainfall / MM_PER_INCH;
  const barrelGallons = imperial ? input.barrelSize : input.barrelSize / LITERS_PER_US_GALLON;
  const share = input.collectionPercent / 100;

  const gallonsPerInch = roofAreaSquareFeet * US_GALLONS_PER_SQFT_INCH * share;
  const gallons = gallonsPerInch * rainfallInches;
  const storageGallons = barrelGallons * input.barrelsHave;
  const overflowGallons = Math.max(0, gallons - storageGallons);

  return ok({
    roofAreaSquareFeet: toSignificant(roofAreaSquareFeet, 4),
    roofAreaSquareMeters: toSignificant(squareFeetToSquareMeters(roofAreaSquareFeet), 4),
    rainfallInches: toSignificant(rainfallInches, 3),
    rainfallMillimeters: toSignificant(rainfallInches * MM_PER_INCH, 3),
    barrelGallons: toSignificant(barrelGallons, 3),
    barrelLiters: toSignificant(barrelGallons * LITERS_PER_US_GALLON, 3),
    gallonsPerInch: toSignificant(gallonsPerInch, 3),
    litersPerMillimeter: toSignificant((gallonsPerInch * LITERS_PER_US_GALLON) / MM_PER_INCH, 3),
    gallons: toSignificant(gallons, 3),
    liters: toSignificant(gallons * LITERS_PER_US_GALLON, 3),
    barrelsExact: toSignificant(gallons / barrelGallons, 3),
    barrelsNeeded: roundUp(gallons / barrelGallons),
    storageGallons: toSignificant(storageGallons, 3),
    capturedGallons: toSignificant(Math.min(gallons, storageGallons), 3),
    overflowGallons: toSignificant(overflowGallons, 3),
    overflowLiters: toSignificant(overflowGallons * LITERS_PER_US_GALLON, 3),
    rainToFillOneInches: toSignificant(barrelGallons / gallonsPerInch, 3),
    rainToFillOneMillimeters: toSignificant((barrelGallons / gallonsPerInch) * MM_PER_INCH, 3),
    rainToFillAllInches:
      input.barrelsHave > 0 ? toSignificant(storageGallons / gallonsPerInch, 3) : null,
  });
}
