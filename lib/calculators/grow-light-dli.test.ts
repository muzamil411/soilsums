import { describe, expect, it } from 'vitest';
import { CROP_DLI_RANGES, calculateGrowLightDli } from './grow-light-dli';

// Worked example on the page, from Virginia Cooperative Extension
// SPES-720NP: LEDs producing a PPFD of 200 µmol/m²/s run 16 hours a day
// give a DLI of 11.5 mol/m²/day (200 × 3,600 × 16 ÷ 1,000,000 = 11.52).
const base = { ppfd: 200, hours: 16, targetDli: 12, naturalDli: 0 } as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateGrowLightDli', () => {
  it('matches the Virginia Extension example: 200 PPFD for 16 hours', () => {
    const result = value(calculateGrowLightDli(base));
    expect(result.lampDli).toBeCloseTo(11.5, 1);
    expect(result.totalDli).toBeCloseTo(11.5, 1);
    expect(result.meetsTarget).toBe(false);
    expect(result.gapDli).toBeCloseTo(0.48, 2);
  });

  it('solves backward for required PPFD and required hours', () => {
    const result = value(calculateGrowLightDli(base));
    // 12 ÷ (16 × 0.0036) = 208 PPFD; 12 ÷ (200 × 0.0036) = 16.7 hours.
    expect(result.requiredPpfd).toBeCloseTo(208, 0);
    expect(result.requiredHours).toBeCloseTo(16.7, 1);
    expect(result.hoursImpossible).toBe(false);
  });

  it('natural sunlight DLI counts toward the target', () => {
    const result = value(calculateGrowLightDli({ ...base, naturalDli: 5 }));
    expect(result.totalDli).toBeCloseTo(16.5, 1);
    expect(result.meetsTarget).toBe(true);
    expect(result.gapDli).toBe(0);
    // Only 7 mol still to find: 7 ÷ (16 × 0.0036) = 122 PPFD.
    expect(result.requiredPpfd).toBeCloseTo(122, 0);
    expect(result.requiredHours).toBeCloseTo(9.72, 2);
  });

  it('flags a target no photoperiod can reach at the entered PPFD', () => {
    // Tomato-range target of 25 at a weak 100 PPFD needs 69.4 hours.
    const result = value(calculateGrowLightDli({ ...base, ppfd: 100, targetDli: 25 }));
    expect(result.requiredHours).toBeCloseTo(69.4, 1);
    expect(result.hoursImpossible).toBe(true);
  });

  it('crop ranges match Virginia Extension Table 3', () => {
    const byCrop = new Map(CROP_DLI_RANGES.map((row) => [row.crop, row]));
    expect(byCrop.get('Seedlings')).toMatchObject({ low: 5, high: 10 });
    expect(byCrop.get('Lettuce')).toMatchObject({ low: 12, high: 17 });
    expect(byCrop.get('Tomato')).toMatchObject({ low: 20, high: 30 });
    expect(CROP_DLI_RANGES).toHaveLength(15);
  });

  it('rejects missing and impossible inputs', () => {
    expect(calculateGrowLightDli({ ...base, ppfd: 0 }).ok).toBe(false);
    expect(calculateGrowLightDli({ ...base, hours: 0 }).ok).toBe(false);
    expect(calculateGrowLightDli({ ...base, hours: 25 }).ok).toBe(false);
    expect(calculateGrowLightDli({ ...base, targetDli: -12 }).ok).toBe(false);
    expect(calculateGrowLightDli({ ...base, naturalDli: -1 }).ok).toBe(false);
  });
});
