import { describe, expect, it } from 'vitest';
import { calculateRaisedBedCost } from './raised-bed-cost';

// Worked example on the page: one 8 x 4 ft bed, 12 in tall, built from 8 ft
// boards 5.5 in wide (a nominal 2x6) at an example $12 a board, bulk soil at
// an example $45 a cubic yard and $15 of hardware. Prices are the reader's.
const base = {
  units: 'imperial',
  length: 8,
  width: 4,
  height: 12,
  beds: 1,
  boardWidth: 5.5,
  boardLength: 8,
  boardPrice: 12,
  soilPrice: 45,
  hardwarePerBed: 15,
  delivery: 0,
} as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateRaisedBedCost', () => {
  it('matches the worked example: 8 x 4 ft, 12 in, 2x6 boards', () => {
    const result = value(calculateRaisedBedCost(base));
    // ceil(12 / 5.5) = 3 rows; each row is two 8 ft sides and two 4 ft ends,
    // and one 8 ft board cuts into both ends, so 3 boards a row, 9 in all.
    expect(result.rows).toBe(3);
    expect(result.boards).toBe(9);
    expect(result.builtHeightInches).toBeCloseTo(16.5, 2);
    expect(result.lumberCost).toBe(108);
    // 8 x 4 x 1 ft = 32 cu ft = 1.19 cu yd; at $45 a yard that is $53.33.
    expect(result.soilCubicFeet).toBe(32);
    expect(result.soilCubicYards).toBeCloseTo(1.19, 2);
    expect(result.soilCost).toBeCloseTo(53.33, 2);
    expect(result.totalCost).toBeCloseTo(176.33, 2);
    expect(result.costPerBed).toBeCloseTo(176.33, 2);
    expect(result.costPerSquareFoot).toBeCloseTo(5.51, 2);
  });

  it('packs offcuts across beds and adds delivery once', () => {
    const result = value(calculateRaisedBedCost({ ...base, beds: 3, delivery: 40 }));
    expect(result.boards).toBe(27);
    expect(result.hardwareCost).toBe(45);
    expect(result.deliveryCost).toBe(40);
    // 27 x $12 lumber + 3.56 cu yd soil at $45 + $45 hardware + $40 delivery.
    expect(result.totalCost).toBeCloseTo(324 + 160 + 45 + 40, 2);
    expect(result.costPerBed).toBeCloseTo(result.totalCost / 3, 2);
  });

  it('wider boards need fewer rows', () => {
    // A nominal 2x12 is 11.25 in wide: two rows pass 12 in, 6 boards.
    const result = value(calculateRaisedBedCost({ ...base, boardWidth: 11.25 }));
    expect(result.rows).toBe(2);
    expect(result.boards).toBe(6);
  });

  it('metric inputs give the same bed and soil volume', () => {
    const result = value(
      calculateRaisedBedCost({
        ...base,
        units: 'metric',
        length: 2.4384,
        width: 1.2192,
        height: 30.48,
        boardWidth: 13.97,
        boardLength: 2.4384,
        soilPrice: 45 / 0.764554857984,
      }),
    );
    expect(result.rows).toBe(3);
    expect(result.boards).toBe(9);
    expect(result.soilCubicMeters).toBeCloseTo(0.906, 3);
    expect(result.totalCost).toBeCloseTo(176.33, 1);
  });

  it('rejects boards shorter than the longest side', () => {
    expect(calculateRaisedBedCost({ ...base, boardLength: 6 }).ok).toBe(false);
  });

  it('rejects missing dimensions, fractional beds and negative prices', () => {
    expect(calculateRaisedBedCost({ ...base, length: undefined }).ok).toBe(false);
    expect(calculateRaisedBedCost({ ...base, beds: 1.5 }).ok).toBe(false);
    expect(calculateRaisedBedCost({ ...base, boardPrice: -1 }).ok).toBe(false);
    expect(calculateRaisedBedCost({ ...base, height: 0 }).ok).toBe(false);
  });

  it('allows zero prices for materials already on hand', () => {
    const result = value(
      calculateRaisedBedCost({ ...base, boardPrice: 0, soilPrice: 0, hardwarePerBed: 0 }),
    );
    expect(result.totalCost).toBe(0);
    expect(result.boards).toBe(9);
  });
});
