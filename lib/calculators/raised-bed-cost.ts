/**
 * Raised bed cost calculator.
 *
 * Prices a DIY raised bed from the reader's own local prices: boards for the
 * frame, bulk soil to fill it, a hardware allowance per bed and an optional
 * delivery fee. Every price is entered by the reader — the defaults on the
 * page are a worked example, not a price survey — so the only figures this
 * file owns are geometry: how many board rows reach the height, how the side
 * pieces pack onto stock boards, and the soil volume.
 *
 * Board count is a cutting plan, not a perimeter division. Each row needs two
 * pieces the length of the bed and two the width; those pieces are packed
 * onto stock boards longest-first (first-fit decreasing), so an 8 ft board
 * supplies both 4 ft ends of a 4 x 8 bed. Saw kerf and defects are not
 * allowed for, which the page says plainly: buy a spare board.
 */
import {
  CUBIC_FEET_PER_CUBIC_YARD,
  CM_PER_INCH,
  CUBIC_METERS_PER_CUBIC_YARD,
  INCHES_PER_FOOT,
  METERS_PER_FOOT,
  type UnitSystem,
} from './shared/units';
import { round } from './shared/round';
import {
  collect,
  fail,
  ok,
  requireCount,
  requireNonNegative,
  requirePositive,
  type Calculation,
} from './shared/validate';

export type RaisedBedCostInput = {
  readonly units: UnitSystem;
  /** Inside length: feet (imperial) or meters (metric). */
  readonly length?: number;
  /** Inside width: feet or meters. */
  readonly width?: number;
  /** Frame height: inches or centimeters. */
  readonly height?: number;
  /** How many identical beds. */
  readonly beds?: number;
  /** Actual board width (a nominal 2x6 is 5.5 in): inches or centimeters. */
  readonly boardWidth?: number;
  /** Stock board length you will buy: feet or meters. */
  readonly boardLength?: number;
  /** Price per stock board, in the reader's currency. */
  readonly boardPrice?: number;
  /** Bulk soil price per cubic yard (imperial) or per cubic meter (metric). */
  readonly soilPrice?: number;
  /** Screws, brackets and corner posts, per bed. */
  readonly hardwarePerBed?: number;
  /** One delivery fee for the whole order; 0 if collecting. */
  readonly delivery?: number;
};

export type RaisedBedCostOutput = {
  readonly rows: number;
  /** Stock boards for the whole order, from the cutting plan. */
  readonly boards: number;
  readonly boardsPerBed: number;
  readonly lumberCost: number;
  readonly soilCubicFeet: number;
  readonly soilCubicYards: number;
  readonly soilCubicMeters: number;
  readonly soilCost: number;
  readonly hardwareCost: number;
  readonly deliveryCost: number;
  readonly totalCost: number;
  readonly costPerBed: number;
  /** Growing area of all beds, square feet. */
  readonly areaSquareFeet: number;
  readonly costPerSquareFoot: number;
  /** The frame height the stacked rows actually reach, inches. */
  readonly builtHeightInches: number;
};

/** First-fit decreasing: pack pieces (feet) onto stock boards (feet). */
function packBoards(pieces: readonly number[], stockLength: number): number {
  const remaining: number[] = [];
  for (const piece of [...pieces].sort((a, b) => b - a)) {
    const slot = remaining.findIndex((left) => left + 1e-9 >= piece);
    if (slot === -1) remaining.push(stockLength - piece);
    else remaining[slot] = (remaining[slot] as number) - piece;
  }
  return remaining.length;
}

export function calculateRaisedBedCost(
  input: RaisedBedCostInput,
): Calculation<RaisedBedCostOutput> {
  const errors = collect([
    requirePositive(input.length, 'length', 'bed length'),
    requirePositive(input.width, 'width', 'bed width'),
    requirePositive(input.height, 'height', 'bed height'),
    requireCount(input.beds, 'beds', 'number of beds'),
    requirePositive(input.boardWidth, 'boardWidth', 'board width'),
    requirePositive(input.boardLength, 'boardLength', 'board length'),
    requireNonNegative(input.boardPrice, 'boardPrice', 'board price'),
    requireNonNegative(input.soilPrice, 'soilPrice', 'soil price'),
    requireNonNegative(input.hardwarePerBed, 'hardwarePerBed', 'hardware cost'),
    requireNonNegative(input.delivery, 'delivery', 'delivery fee'),
  ]);
  if (errors.length > 0) return fail(errors);

  const imperial = input.units === 'imperial';
  const lengthFt = imperial ? (input.length as number) : (input.length as number) / METERS_PER_FOOT;
  const widthFt = imperial ? (input.width as number) : (input.width as number) / METERS_PER_FOOT;
  const heightIn = imperial ? (input.height as number) : (input.height as number) / CM_PER_INCH;
  const boardWidthIn = imperial
    ? (input.boardWidth as number)
    : (input.boardWidth as number) / CM_PER_INCH;
  const boardLengthFt = imperial
    ? (input.boardLength as number)
    : (input.boardLength as number) / METERS_PER_FOOT;
  const beds = input.beds as number;

  if (boardLengthFt + 1e-9 < Math.max(lengthFt, widthFt)) {
    return fail([
      {
        field: 'boardLength',
        message:
          'The boards you buy must be at least as long as the longest side of the bed, or the side cannot be cut from one board',
      },
    ]);
  }

  const rows = Math.ceil(round(heightIn / boardWidthIn, 6));
  const pieces: number[] = [];
  for (let bed = 0; bed < beds; bed += 1) {
    for (let row = 0; row < rows; row += 1) {
      pieces.push(lengthFt, lengthFt, widthFt, widthFt);
    }
  }
  const boards = packBoards(pieces, boardLengthFt);
  const lumberCost = boards * (input.boardPrice as number);

  const soilCubicFeet = lengthFt * widthFt * (heightIn / INCHES_PER_FOOT) * beds;
  const soilCubicYards = soilCubicFeet / CUBIC_FEET_PER_CUBIC_YARD;
  const soilCubicMeters = soilCubicYards * CUBIC_METERS_PER_CUBIC_YARD;
  const soilCost = (imperial ? soilCubicYards : soilCubicMeters) * (input.soilPrice as number);
  const hardwareCost = beds * (input.hardwarePerBed as number);
  const deliveryCost = input.delivery as number;
  const totalCost = lumberCost + soilCost + hardwareCost + deliveryCost;
  const areaSquareFeet = lengthFt * widthFt * beds;

  const money = (value: number) => round(value, 2);
  return ok({
    rows,
    boards,
    boardsPerBed: round(boards / beds, 2),
    lumberCost: money(lumberCost),
    soilCubicFeet: round(soilCubicFeet, 2),
    soilCubicYards: round(soilCubicYards, 2),
    soilCubicMeters: round(soilCubicMeters, 3),
    soilCost: money(soilCost),
    hardwareCost: money(hardwareCost),
    deliveryCost: money(deliveryCost),
    totalCost: money(totalCost),
    costPerBed: money(totalCost / beds),
    areaSquareFeet: round(areaSquareFeet, 2),
    costPerSquareFoot: money(totalCost / areaSquareFeet),
    builtHeightInches: round(rows * boardWidthIn, 2),
  });
}
