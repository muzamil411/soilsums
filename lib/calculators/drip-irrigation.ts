/**
 * Drip irrigation calculator.
 *
 * How long to run a drip zone to apply a target depth of water over a bed:
 * bed area x depth gives the volume (1 inch over 1 sq ft is exactly
 * 144/231 = 0.6234 US gallons), and emitter count x emitter flow gives the
 * rate it is delivered at. Pure arithmetic — the only guidance figure is
 * the default target depth, which the reader sets.
 */
import {
  US_GALLONS_PER_SQFT_INCH,
  lengthToFeet,
  squareFeetToSquareMeters,
  type UnitSystem,
} from './shared/units';
import { toSignificant } from './shared/round';
import {
  collect,
  fail,
  ok,
  requireCount,
  requirePositive,
  type Calculation,
} from './shared/validate';

/** Exact: 1 US gallon = 3.785411784 liters by definition. */
const LITERS_PER_US_GALLON = 3.785411784;
const MM_PER_INCH = 25.4;

export type DripIrrigationInput = {
  readonly units: UnitSystem;
  /** Feet (imperial) or meters (metric). */
  readonly length?: number;
  readonly width?: number;
  /** Number of emitters on the zone. */
  readonly emitters?: number;
  /** Flow per emitter: gallons per hour (imperial) or liters per hour (metric). */
  readonly emitterFlow?: number;
  /** Target water depth per week: inches (imperial) or millimeters (metric). */
  readonly depthPerWeek?: number;
  /** Watering sessions the weekly depth is split across. */
  readonly sessionsPerWeek?: number;
};

export type DripIrrigationOutput = {
  readonly areaSquareFeet: number;
  readonly areaSquareMeters: number;
  /** Total zone flow. */
  readonly zoneGallonsPerHour: number;
  readonly zoneGallonsPerMinute: number;
  readonly zoneLitersPerHour: number;
  /** Water volume for the target weekly depth. */
  readonly gallonsPerWeek: number;
  readonly litersPerWeek: number;
  /** How fast the zone applies water over the bed. */
  readonly applicationInchesPerHour: number;
  readonly applicationMmPerHour: number;
  /** Run time to deliver the weekly depth. */
  readonly minutesPerWeek: number;
  readonly minutesPerSession: number;
};

export function calculateDripIrrigation(
  input: DripIrrigationInput,
): Calculation<DripIrrigationOutput> {
  const { units } = input;
  const errors = collect([
    requirePositive(input.length, 'length', units === 'imperial' ? 'length in feet' : 'length in meters'),
    requirePositive(input.width, 'width', units === 'imperial' ? 'width in feet' : 'width in meters'),
    requireCount(input.emitters, 'emitters', 'number of emitters'),
    requirePositive(input.emitterFlow, 'emitterFlow', 'emitter flow rate'),
    requirePositive(input.depthPerWeek, 'depthPerWeek', 'water depth per week'),
    requireCount(input.sessionsPerWeek, 'sessionsPerWeek', 'watering sessions per week'),
  ]);
  if (errors.length > 0) return fail(errors);

  const areaSquareFeet =
    lengthToFeet(input.length as number, units) * lengthToFeet(input.width as number, units);
  const depthInches =
    units === 'imperial' ? (input.depthPerWeek as number) : (input.depthPerWeek as number) / MM_PER_INCH;
  const emitterGallonsPerHour =
    units === 'imperial'
      ? (input.emitterFlow as number)
      : (input.emitterFlow as number) / LITERS_PER_US_GALLON;

  const zoneGallonsPerHour = (input.emitters as number) * emitterGallonsPerHour;
  const gallonsPerWeek = areaSquareFeet * depthInches * US_GALLONS_PER_SQFT_INCH;
  const minutesPerWeek = (gallonsPerWeek / zoneGallonsPerHour) * 60;
  const applicationInchesPerHour =
    zoneGallonsPerHour / (areaSquareFeet * US_GALLONS_PER_SQFT_INCH);

  return ok({
    areaSquareFeet: toSignificant(areaSquareFeet, 4),
    areaSquareMeters: toSignificant(squareFeetToSquareMeters(areaSquareFeet), 4),
    zoneGallonsPerHour: toSignificant(zoneGallonsPerHour, 4),
    zoneGallonsPerMinute: toSignificant(zoneGallonsPerHour / 60, 3),
    zoneLitersPerHour: toSignificant(zoneGallonsPerHour * LITERS_PER_US_GALLON, 4),
    gallonsPerWeek: toSignificant(gallonsPerWeek, 4),
    litersPerWeek: toSignificant(gallonsPerWeek * LITERS_PER_US_GALLON, 4),
    applicationInchesPerHour: toSignificant(applicationInchesPerHour, 3),
    applicationMmPerHour: toSignificant(applicationInchesPerHour * MM_PER_INCH, 3),
    minutesPerWeek: toSignificant(minutesPerWeek, 4),
    minutesPerSession: toSignificant(minutesPerWeek / (input.sessionsPerWeek as number), 4),
  });
}
