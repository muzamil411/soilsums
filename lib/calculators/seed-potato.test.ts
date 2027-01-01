import { describe, expect, it } from 'vitest';
import { calculateSeedPotato } from './seed-potato';

// Worked example on the page: three 10-foot rows at 12-inch spacing, 10%
// extra, 5 lb bags. Ten plants per row, 30 plants, 33 pieces with the
// allowance. At Maryland Extension's 1.5 to 2 ounces per piece that is
// 3.09 to 4.13 lb of seed, so one 5 lb bag covers it. Maryland's
// approximate yield of 6 to 15 lb per 10-foot row gives 18 to 45 lb from
// 30 row-feet.
const base = {
  units: 'imperial',
  rows: 3,
  rowLength: 10,
  spacing: 12,
  extraPercent: 10,
  bagSize: 5,
} as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateSeedPotato', () => {
  it('matches the worked example: three 10-foot rows at 12 inches', () => {
    const result = value(calculateSeedPotato(base));
    expect(result.plantsPerRow).toBe(10);
    expect(result.totalPlants).toBe(30);
    expect(result.piecesNeeded).toBe(33);
    expect(result.seedPoundsLow).toBeCloseTo(3.09, 2);
    expect(result.seedPoundsHigh).toBeCloseTo(4.13, 2);
    expect(result.bagsNeeded).toBe(1);
    expect(result.yieldPoundsLow).toBe(18);
    expect(result.yieldPoundsHigh).toBe(45);
  });

  it('a 100-foot row at 12 inches takes 100 pieces, about 9.4 to 12.5 lb', () => {
    const result = value(
      calculateSeedPotato({ ...base, rows: 1, rowLength: 100, extraPercent: 0 }),
    );
    expect(result.totalPlants).toBe(100);
    expect(result.seedPoundsLow).toBeCloseTo(9.38, 2);
    expect(result.seedPoundsHigh).toBeCloseTo(12.5, 2);
    expect(result.bagsNeeded).toBe(3);
    expect(result.yieldPoundsLow).toBe(60);
    expect(result.yieldPoundsHigh).toBe(150);
  });

  it('closer spacing for new potatoes packs more plants in', () => {
    // Maryland Extension: 9 inches apart if mainly harvesting new potatoes.
    const result = value(calculateSeedPotato({ ...base, rows: 1, spacing: 9, extraPercent: 0 }));
    expect(result.plantsPerRow).toBe(13);
  });

  it('a partial space never becomes a plant', () => {
    const result = value(
      calculateSeedPotato({ ...base, rows: 1, rowLength: 10.5, extraPercent: 0 }),
    );
    expect(result.plantsPerRow).toBe(10);
  });

  it('metric inputs give the same planting', () => {
    // Three 3.048 m rows (10 ft) at 30.48 cm (12 in), 2.268 kg bags (5 lb).
    const result = value(
      calculateSeedPotato({
        units: 'metric',
        rows: 3,
        rowLength: 3.048,
        spacing: 30.48,
        extraPercent: 10,
        bagSize: 2.268,
      }),
    );
    expect(result.totalPlants).toBe(30);
    expect(result.piecesNeeded).toBe(33);
    expect(result.seedKgLow).toBeCloseTo(1.4, 1);
    expect(result.seedKgHigh).toBeCloseTo(1.87, 2);
    expect(result.bagsNeeded).toBe(1);
    expect(result.yieldKgLow).toBeCloseTo(8.16, 2);
    expect(result.yieldKgHigh).toBeCloseTo(20.4, 1);
  });

  it('rejects missing and impossible inputs', () => {
    expect(calculateSeedPotato({ ...base, rows: 0 }).ok).toBe(false);
    expect(calculateSeedPotato({ ...base, rows: 1.5 }).ok).toBe(false);
    expect(calculateSeedPotato({ ...base, rowLength: 0 }).ok).toBe(false);
    expect(calculateSeedPotato({ ...base, spacing: 0 }).ok).toBe(false);
    expect(calculateSeedPotato({ ...base, extraPercent: -5 }).ok).toBe(false);
    expect(calculateSeedPotato({ ...base, extraPercent: 101 }).ok).toBe(false);
    expect(calculateSeedPotato({ ...base, bagSize: 0 }).ok).toBe(false);
    // A row shorter than one spacing holds no plants.
    expect(calculateSeedPotato({ ...base, rowLength: 0.5 }).ok).toBe(false);
  });
});
