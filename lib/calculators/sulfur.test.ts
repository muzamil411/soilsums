import { describe, expect, it } from 'vitest';
import { calculateSulfur } from './sulfur';

// Worked example on the page: 400 sq ft of silt loam, pH 7.5 to 6.5,
// product bag labeled 90% elemental sulfur.
const base = {
  units: 'imperial',
  area: 400,
  currentPh: 7.5,
  targetPh: 6.5,
  texture: 'silt-loam',
  productPercent: 90,
} as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateSulfur', () => {
  it('matches the worked example: 400 sq ft silt loam, pH 7.5 to 6.5, 90% product', () => {
    const result = value(calculateSulfur(base));
    // Ohio State AGF-507 Table 1: 600 lb/acre; 600 / 43.56 = 13.8 lb/1,000 sq ft.
    expect(result.lbPerAcre).toBe(600);
    expect(result.lbPer1000SqFt).toBeCloseTo(13.8, 1);
    expect(result.lbPer100SqFt).toBeCloseTo(1.38, 2);
    // 13.77 x 0.4 = 5.51 lb pure; at 90% that is 6.12 lb of product.
    expect(result.purePounds).toBeCloseTo(5.51, 2);
    expect(result.productPounds).toBeCloseTo(6.12, 2);
    // Under the 20 lb per 1,000 sq ft cap: one application.
    expect(result.applications).toBe(1);
  });

  it('clay to pH 5.5 splits under the 20 lb cap', () => {
    const result = value(
      calculateSulfur({ ...base, area: 1000, texture: 'clay', targetPh: 5.5, productPercent: 100 }),
    );
    // 3,050 lb/acre = 70.0 lb/1,000 sq ft; ceil(70 / 20) = 4 applications.
    expect(result.lbPerAcre).toBe(3050);
    expect(result.lbPer1000SqFt).toBeCloseTo(70.0, 1);
    expect(result.applications).toBe(4);
    expect(result.productPoundsPerApplication).toBeCloseTo(17.5, 1);
  });

  it('sand needs a quarter of the clay rate for the same move', () => {
    const sand = value(calculateSulfur({ ...base, texture: 'sand' }));
    const clay = value(calculateSulfur({ ...base, texture: 'clay' }));
    expect(sand.lbPerAcre).toBe(300);
    expect(clay.lbPerAcre).toBe(1200);
  });

  it('metric area gives the same product weight in kilograms', () => {
    const imperial = value(calculateSulfur(base));
    const metric = value(calculateSulfur({ ...base, units: 'metric', area: 37.1616 }));
    expect(metric.productKilograms).toBeCloseTo(imperial.productKilograms, 2);
    expect(metric.kgPer100SqM).toBeCloseTo(6.73, 1);
  });

  it('rejects pH values the published table does not cover', () => {
    expect(calculateSulfur({ ...base, currentPh: 7.2 }).ok).toBe(false);
    expect(calculateSulfur({ ...base, targetPh: 6.0 }).ok).toBe(false);
    expect(calculateSulfur({ ...base, currentPh: 6.5 }).ok).toBe(false);
  });

  it('rejects missing area and impossible product percentages', () => {
    expect(calculateSulfur({ ...base, area: undefined }).ok).toBe(false);
    expect(calculateSulfur({ ...base, area: 0 }).ok).toBe(false);
    expect(calculateSulfur({ ...base, productPercent: 0 }).ok).toBe(false);
    expect(calculateSulfur({ ...base, productPercent: 110 }).ok).toBe(false);
  });
});
