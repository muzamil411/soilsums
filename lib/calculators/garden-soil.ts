/**
 * Garden soil calculator.
 *
 * Volume of garden soil for an in-ground bed or plot: length x width x depth,
 * in cubic feet, cubic yards and liters, plus bag counts at the standard
 * sizes garden soil is sold in. Pure volume arithmetic — the same sum as the
 * raised bed calculator, without the frame, the shape choice or the mix.
 */
import { fillCubicFeet, footprintSquareFeet } from './shared/geometry';
import {
  cubicFeetToCubicYards,
  cubicFeetToLiters,
  depthToInches,
  lengthToFeet,
  squareFeetToSquareMeters,
  type UnitSystem,
} from './shared/units';
import { roundUp, toSignificant } from './shared/round';
import { collect, fail, ok, requirePositive, type Calculation } from './shared/validate';

export type GardenSoilInput = {
  readonly units: UnitSystem;
  /** Feet (imperial) or meters (metric). */
  readonly length?: number;
  readonly width?: number;
  /** Inches (imperial) or centimeters (metric). Depth of soil to add. */
  readonly depth: number;
};

/** Bag sizes garden soil is sold in, cubic feet (imperial) or liters (metric). */
export const GARDEN_SOIL_BAG_SIZES = {
  imperial: [0.75, 1, 1.5, 2],
  metric: [20, 40, 50, 70],
} as const;

export type BagCount = {
  readonly bagSize: number;
  readonly bags: number;
};

export type GardenSoilOutput = {
  readonly areaSquareFeet: number;
  readonly areaSquareMeters: number;
  readonly cubicFeet: number;
  readonly cubicYards: number;
  readonly liters: number;
  readonly cubicMeters: number;
  /** Bag counts at each standard size, in the reader's bag unit. */
  readonly bagCounts: readonly BagCount[];
  /** Square feet one cubic yard covers at this depth. */
  readonly coveragePerCubicYard: number;
};

export function calculateGardenSoil(input: GardenSoilInput): Calculation<GardenSoilOutput> {
  const { units } = input;
  const errors = collect([
    requirePositive(input.length, 'length', units === 'imperial' ? 'length in feet' : 'length in meters'),
    requirePositive(input.width, 'width', units === 'imperial' ? 'width in feet' : 'width in meters'),
    requirePositive(input.depth, 'depth', 'depth'),
  ]);
  if (errors.length > 0) return fail(errors);

  const areaSquareFeet = footprintSquareFeet({
    shape: 'rectangle',
    lengthFeet: lengthToFeet(input.length as number, units),
    widthFeet: lengthToFeet(input.width as number, units),
  });
  const depthInches = depthToInches(input.depth, units);
  const cubicFeet = fillCubicFeet(areaSquareFeet, depthInches);
  const liters = cubicFeetToLiters(cubicFeet);

  const totalInBagUnits = units === 'imperial' ? cubicFeet : liters;
  const bagCounts = GARDEN_SOIL_BAG_SIZES[units].map((bagSize) => ({
    bagSize,
    bags: roundUp(totalInBagUnits / bagSize),
  }));

  return ok({
    areaSquareFeet: toSignificant(areaSquareFeet, 4),
    areaSquareMeters: toSignificant(squareFeetToSquareMeters(areaSquareFeet), 4),
    cubicFeet: toSignificant(cubicFeet, 4),
    cubicYards: toSignificant(cubicFeetToCubicYards(cubicFeet), 3),
    liters: toSignificant(liters, 4),
    cubicMeters: toSignificant(liters / 1000, 3),
    bagCounts,
    // 27 cu ft spread depthInches deep: 324 / depth square feet, exact.
    coveragePerCubicYard: toSignificant(324 / depthInches, 4),
  });
}
