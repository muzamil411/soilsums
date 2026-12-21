/**
 * Sulfur calculator.
 *
 * How much elemental sulfur to lower soil pH, from Ohio State University
 * Extension AGF-507 Table 1 (see data/sulfur-rates.ts): the reader picks the
 * current pH, target pH and soil texture the table is published for, and the
 * calculator scales the published rate to their area and to the sulfur
 * percentage printed on their product bag. No rate is interpolated between
 * table rows — a pH the table does not cover is not given an invented figure.
 *
 * Totals above the University of Wisconsin soil lab cap of 20 lb per
 * 1,000 sq ft in one application are reported as a number of split
 * applications, because most of the clay and acid-lover rows exceed it.
 */
import {
  SULFUR_CURRENT_PH,
  SULFUR_MAX_LB_PER_1000SQFT_PER_APPLICATION,
  SULFUR_RATES_LB_PER_ACRE,
  SULFUR_TARGET_PH,
  type SulfurTexture,
} from '@/data/sulfur-rates';
import {
  lbPer1000SqFtToKgPer100SqM,
  poundsToKilograms,
  squareMetersToSquareFeet,
  type UnitSystem,
} from './shared/units';
import { round, toSignificant } from './shared/round';
import {
  collect,
  fail,
  ok,
  requirePositive,
  requireRange,
  type Calculation,
} from './shared/validate';

export type SulfurInput = {
  readonly units: UnitSystem;
  /** Square feet (imperial) or square meters (metric). */
  readonly area?: number;
  /** One of the table's starting values: 7.0, 7.5, 8.0 or 8.5. */
  readonly currentPh?: number;
  /** One of the table's targets: 6.5 or 5.5. */
  readonly targetPh?: number;
  readonly texture: SulfurTexture;
  /** Elemental sulfur percentage printed on the product bag, 1-100. */
  readonly productPercent?: number;
};

export type SulfurOutput = {
  readonly areaSquareFeet: number;
  readonly areaSquareMeters: number;
  /** Published rate, pounds of elemental sulfur per acre. */
  readonly lbPerAcre: number;
  readonly lbPer1000SqFt: number;
  readonly lbPer100SqFt: number;
  readonly kgPer100SqM: number;
  /** Pure elemental sulfur for the whole area. */
  readonly purePounds: number;
  readonly pureKilograms: number;
  /** Product to buy at the entered sulfur percentage. */
  readonly productPounds: number;
  readonly productKilograms: number;
  /** Split count under the 20 lb per 1,000 sq ft single-application cap. */
  readonly applications: number;
  readonly productPoundsPerApplication: number;
  readonly productKilogramsPerApplication: number;
};

function nearest(value: number, allowed: readonly number[]): number | null {
  const match = allowed.find((candidate) => Math.abs(candidate - value) < 1e-9);
  return match ?? null;
}

export function calculateSulfur(input: SulfurInput): Calculation<SulfurOutput> {
  const errors = collect([
    requirePositive(input.area, 'area', 'area'),
    requireRange(input.currentPh, 7.0, 8.5, 'currentPh', 'current pH'),
    requireRange(input.targetPh, 5.5, 6.5, 'targetPh', 'target pH'),
    requireRange(input.productPercent, 1, 100, 'productPercent', 'sulfur percentage'),
  ]);
  if (errors.length > 0) return fail(errors);

  const currentPh = nearest(input.currentPh as number, SULFUR_CURRENT_PH);
  const targetPh = nearest(input.targetPh as number, SULFUR_TARGET_PH);
  if (currentPh === null || targetPh === null) {
    return fail([
      {
        field: currentPh === null ? 'currentPh' : 'targetPh',
        message:
          'Ohio State publishes rates only from pH 7.0, 7.5, 8.0 and 8.5, to targets of 6.5 or 5.5 — pick the nearest row rather than an interpolated figure',
      },
    ]);
  }

  const lbPerAcre = SULFUR_RATES_LB_PER_ACRE[currentPh]?.[targetPh]?.[input.texture];
  if (lbPerAcre === undefined) {
    return fail([{ field: 'currentPh', message: 'No published rate for that pH combination' }]);
  }
  // The fact sheet's own conversion: divide pounds per acre by 43.56.
  const lbPer1000SqFt = lbPerAcre / 43.56;

  const areaSquareFeet =
    input.units === 'imperial'
      ? (input.area as number)
      : squareMetersToSquareFeet(input.area as number);
  const areaSquareMeters = areaSquareFeet / squareMetersToSquareFeet(1);

  const purePounds = (lbPer1000SqFt * areaSquareFeet) / 1000;
  const productPounds = purePounds / ((input.productPercent as number) / 100);
  const applications = Math.max(
    1,
    Math.ceil(lbPer1000SqFt / SULFUR_MAX_LB_PER_1000SQFT_PER_APPLICATION),
  );

  return ok({
    areaSquareFeet: toSignificant(areaSquareFeet, 5),
    areaSquareMeters: toSignificant(areaSquareMeters, 5),
    lbPerAcre,
    lbPer1000SqFt: round(lbPer1000SqFt, 1),
    lbPer100SqFt: round(lbPer1000SqFt / 10, 2),
    kgPer100SqM: round(lbPer1000SqFtToKgPer100SqM(lbPer1000SqFt), 2),
    purePounds: toSignificant(purePounds, 3),
    pureKilograms: toSignificant(poundsToKilograms(purePounds), 3),
    productPounds: toSignificant(productPounds, 3),
    productKilograms: toSignificant(poundsToKilograms(productPounds), 3),
    applications,
    productPoundsPerApplication: toSignificant(productPounds / applications, 3),
    productKilogramsPerApplication: toSignificant(
      poundsToKilograms(productPounds / applications),
      3,
    ),
  });
}
