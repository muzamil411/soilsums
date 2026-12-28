import { describe, expect, it } from 'vitest';
import { calculateRainBarrel } from './rain-barrel';

// Worked example on the page, from Nebraska Extension NebGuide G2220: one
// quarter of a 1,200 sq ft roof (300 sq ft) drains to one downspout, 1 inch
// of rain, one 55-gallon barrel in place. The guide rounds the factor to
// 0.623 and calls the result approximately 185 gallons; the exact factor
// (144/231 = 0.6234) gives 187 gallons, 3.4 barrels' worth, 132 gallons of
// overflow past the one barrel, and 0.294 inches of rain to fill it.
const base = {
  units: 'imperial',
  roofArea: 300,
  rainfall: 1,
  barrelSize: 55,
  barrelsHave: 1,
  collectionPercent: 100,
} as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateRainBarrel', () => {
  it('matches the worked example: 300 sq ft, 1 inch, one 55-gallon barrel', () => {
    const result = value(calculateRainBarrel(base));
    expect(result.gallonsPerInch).toBeCloseTo(187, 0);
    expect(result.gallons).toBeCloseTo(187, 0);
    expect(result.barrelsExact).toBeCloseTo(3.4, 1);
    expect(result.barrelsNeeded).toBe(4);
    expect(result.capturedGallons).toBe(55);
    expect(result.overflowGallons).toBeCloseTo(132, 0);
    expect(result.rainToFillOneInches).toBeCloseTo(0.294, 3);
    expect(result.rainToFillAllInches).toBeCloseTo(0.294, 3);
  });

  it('a 1,000 sq ft roof collects about 623 gallons per inch', () => {
    const result = value(calculateRainBarrel({ ...base, roofArea: 1000 }));
    expect(result.gallons).toBeCloseTo(623, 0);
    expect(result.barrelsNeeded).toBe(12);
  });

  it('no overflow when storage covers the storm, and none planned yet', () => {
    const covered = value(calculateRainBarrel({ ...base, barrelsHave: 4 }));
    expect(covered.overflowGallons).toBe(0);
    expect(covered.capturedGallons).toBeCloseTo(187, 0);
    expect(covered.rainToFillAllInches).toBeCloseTo(1.18, 2);

    const planning = value(calculateRainBarrel({ ...base, barrelsHave: 0 }));
    expect(planning.storageGallons).toBe(0);
    expect(planning.overflowGallons).toBeCloseTo(187, 0);
    expect(planning.rainToFillAllInches).toBeNull();
  });

  it('the collection share scales the runoff', () => {
    const result = value(calculateRainBarrel({ ...base, collectionPercent: 80 }));
    expect(result.gallons).toBeCloseTo(150, 0);
    expect(result.barrelsNeeded).toBe(3);
    expect(result.rainToFillOneInches).toBeCloseTo(0.368, 3);
  });

  it('metric inputs give the same water', () => {
    // 300 sq ft is 27.87 m2, 1 inch is 25.4 mm, 55 gallons is 208.2 liters.
    const result = value(
      calculateRainBarrel({
        units: 'metric',
        roofArea: 27.8709,
        rainfall: 25.4,
        barrelSize: 208.198,
        barrelsHave: 1,
        collectionPercent: 100,
      }),
    );
    expect(result.roofAreaSquareFeet).toBeCloseTo(300, 0);
    expect(result.gallons).toBeCloseTo(187, 0);
    expect(result.liters).toBeCloseTo(708, 0);
    expect(result.barrelsNeeded).toBe(4);
    expect(result.rainToFillOneMillimeters).toBeCloseTo(7.47, 2);
  });

  it('rejects missing and impossible inputs', () => {
    expect(calculateRainBarrel({ ...base, roofArea: 0 }).ok).toBe(false);
    expect(calculateRainBarrel({ ...base, rainfall: 0 }).ok).toBe(false);
    expect(calculateRainBarrel({ ...base, barrelSize: -55 }).ok).toBe(false);
    expect(calculateRainBarrel({ ...base, barrelsHave: 1.5 }).ok).toBe(false);
    expect(calculateRainBarrel({ ...base, barrelsHave: -1 }).ok).toBe(false);
    expect(calculateRainBarrel({ ...base, collectionPercent: 0 }).ok).toBe(false);
    expect(calculateRainBarrel({ ...base, collectionPercent: 101 }).ok).toBe(false);
  });
});
