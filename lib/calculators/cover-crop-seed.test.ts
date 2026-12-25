import { describe, expect, it } from 'vitest';
import { calculateCoverCropSeed } from './cover-crop-seed';

// Worked example on the page: a 20 x 30 ft plot (600 sq ft) broadcast with
// crimson clover. SARE's published broadcast range is 22-30 lb per acre,
// midpoint 26. 600 / 43,560 = 0.01377 acre, so the midpoint amount is
// 0.01377 x 26 = 0.358 lb, about 5.73 oz.
const base = {
  units: 'imperial',
  area: 600,
  speciesSlug: 'crimson-clover',
  method: 'broadcast',
} as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateCoverCropSeed', () => {
  it('matches the worked example: 600 sq ft of broadcast crimson clover', () => {
    const result = value(calculateCoverCropSeed(base));
    expect(result.rateLowLbPerAcre).toBe(22);
    expect(result.rateHighLbPerAcre).toBe(30);
    expect(result.rateMidLbPerAcre).toBe(26);
    expect(result.acres).toBeCloseTo(0.01377, 4);
    expect(result.poundsMid).toBeCloseTo(0.358, 3);
    expect(result.ouncesMid).toBeCloseTo(5.73, 2);
    expect(result.poundsLow).toBeCloseTo(0.303, 3);
    expect(result.poundsHigh).toBeCloseTo(0.413, 3);
    // 26 lb/acre is 26 / 43.56 = 0.597 lb per 1,000 sq ft.
    expect(result.poundsPer1000SqFt).toBeCloseTo(0.597, 3);
  });

  it('drilled rates are lower than broadcast for the same species', () => {
    const drilled = value(calculateCoverCropSeed({ ...base, method: 'drilled' }));
    expect(drilled.rateLowLbPerAcre).toBe(15);
    expect(drilled.rateHighLbPerAcre).toBe(20);
    expect(drilled.poundsMid).toBeLessThan(value(calculateCoverCropSeed(base)).poundsMid);
    // The alternate range shown is the broadcast one.
    expect(drilled.alternateLowLbPerAcre).toBe(22);
    expect(drilled.alternateHighLbPerAcre).toBe(30);
  });

  it('scales to a full acre exactly', () => {
    const result = value(
      calculateCoverCropSeed({ ...base, area: 43_560, speciesSlug: 'cereal-rye' }),
    );
    // Broadcast rye is 90-160 lb/acre, midpoint 125, so one acre takes 125 lb.
    expect(result.acres).toBe(1);
    expect(result.poundsMid).toBe(125);
    expect(result.poundsLow).toBe(90);
    expect(result.poundsHigh).toBe(160);
  });

  it('metric area gives the same seed weight', () => {
    // 600 sq ft is 55.74 m2.
    const result = value(
      calculateCoverCropSeed({ ...base, units: 'metric', area: 55.7418 }),
    );
    expect(result.areaSquareFeet).toBeCloseTo(600, 0);
    expect(result.poundsMid).toBeCloseTo(0.358, 3);
    expect(result.gramsMid).toBeCloseTo(162, 0);
  });

  it('rejects a missing area and an unknown species', () => {
    expect(calculateCoverCropSeed({ ...base, area: 0 }).ok).toBe(false);
    expect(calculateCoverCropSeed({ ...base, area: -10 }).ok).toBe(false);
    expect(calculateCoverCropSeed({ ...base, speciesSlug: 'kudzu' }).ok).toBe(false);
  });
});
