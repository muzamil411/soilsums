import { describe, expect, it } from 'vitest';
import { calculateGardenSoil } from './garden-soil';

const base = { units: 'imperial', length: 10, width: 4, depth: 6 } as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateGardenSoil', () => {
  it('works out a 10 by 4 foot bed at 6 inches deep', () => {
    const result = value(calculateGardenSoil(base));
    // 40 sq ft x 6 in / 12 = 20 cu ft
    expect(result.areaSquareFeet).toBe(40);
    expect(result.cubicFeet).toBe(20);
    expect(result.cubicYards).toBeCloseTo(0.741, 3);
    expect(result.liters).toBeCloseTo(566.3, 0);
  });

  it('gives bag counts at every standard size, rounded up', () => {
    const result = value(calculateGardenSoil(base));
    const bySize = Object.fromEntries(result.bagCounts.map((b) => [b.bagSize, b.bags]));
    expect(bySize[0.75]).toBe(27); // 20 / 0.75 = 26.67
    expect(bySize[1]).toBe(20);
    expect(bySize[1.5]).toBe(14); // 20 / 1.5 = 13.33
    expect(bySize[2]).toBe(10);
  });

  it('coverage per cubic yard is 324 divided by depth in inches', () => {
    expect(value(calculateGardenSoil(base)).coveragePerCubicYard).toBe(54);
    expect(value(calculateGardenSoil({ ...base, depth: 3 })).coveragePerCubicYard).toBe(108);
  });

  it('gives the same volume in metric as in imperial', () => {
    // 10 ft = 3.048 m, 4 ft = 1.2192 m, 6 in = 15.24 cm
    const metric = value(
      calculateGardenSoil({ units: 'metric', length: 3.048, width: 1.2192, depth: 15.24 }),
    );
    expect(metric.cubicFeet).toBeCloseTo(20, 1);
    expect(metric.liters).toBeCloseTo(566.3, 0);
    const bySize = Object.fromEntries(metric.bagCounts.map((b) => [b.bagSize, b.bags]));
    expect(bySize[50]).toBe(12); // 566.3 / 50 = 11.33
  });

  it('rejects missing or non-positive input', () => {
    expect(calculateGardenSoil({ ...base, length: undefined }).ok).toBe(false);
    expect(calculateGardenSoil({ ...base, width: 0 }).ok).toBe(false);
    expect(calculateGardenSoil({ ...base, depth: -2 }).ok).toBe(false);
  });
});
