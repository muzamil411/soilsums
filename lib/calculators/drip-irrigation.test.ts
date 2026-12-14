import { describe, expect, it } from 'vitest';
import { calculateDripIrrigation } from './drip-irrigation';

// The UC Master Gardener worked example: 4 x 8 ft bed, 21 emitters at
// 0.5 GPH, 1 inch per week split across 7 daily sessions.
const base = {
  units: 'imperial',
  length: 8,
  width: 4,
  emitters: 21,
  emitterFlow: 0.5,
  depthPerWeek: 1,
  sessionsPerWeek: 7,
} as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateDripIrrigation', () => {
  it('matches the UC Master Gardener 4 by 8 foot bed example', () => {
    const result = value(calculateDripIrrigation(base));
    expect(result.areaSquareFeet).toBe(32);
    expect(result.zoneGallonsPerHour).toBe(10.5);
    // 32 sq ft x 1 in x 144/231 = 19.95 gal, quoted as 20 by UC.
    expect(result.gallonsPerWeek).toBeCloseTo(19.95, 2);
    // 19.95 gal / 10.5 GPH = 114 min a week, 16.3 min a day (UC: 17).
    expect(result.minutesPerWeek).toBeCloseTo(114, 0);
    expect(result.minutesPerSession).toBeCloseTo(16.3, 1);
  });

  it('zone flow in gallons per minute is hourly flow divided by 60', () => {
    const result = value(calculateDripIrrigation({ ...base, emitters: 80, emitterFlow: 1 }));
    expect(result.zoneGallonsPerHour).toBe(80);
    expect(result.zoneGallonsPerMinute).toBeCloseTo(1.33, 2);
  });

  it('application rate is zone flow spread over the bed', () => {
    const result = value(calculateDripIrrigation(base));
    // 10.5 GPH over 32 sq ft: 10.5 / (32 x 0.6234) = 0.526 in/hr.
    expect(result.applicationInchesPerHour).toBeCloseTo(0.526, 3);
    expect(result.applicationMmPerHour).toBeCloseTo(13.4, 1);
  });

  it('gives the same run time in metric as in imperial', () => {
    // 8 ft = 2.4384 m, 4 ft = 1.2192 m, 0.5 GPH = 1.8927 L/h, 1 in = 25.4 mm.
    const metric = value(
      calculateDripIrrigation({
        units: 'metric',
        length: 2.4384,
        width: 1.2192,
        emitters: 21,
        emitterFlow: 1.8927,
        depthPerWeek: 25.4,
        sessionsPerWeek: 7,
      }),
    );
    expect(metric.minutesPerWeek).toBeCloseTo(114, 0);
    expect(metric.litersPerWeek).toBeCloseTo(75.5, 0);
  });

  it('rejects missing, non-positive and fractional-count input', () => {
    expect(calculateDripIrrigation({ ...base, length: undefined }).ok).toBe(false);
    expect(calculateDripIrrigation({ ...base, emitterFlow: 0 }).ok).toBe(false);
    expect(calculateDripIrrigation({ ...base, emitters: 10.5 }).ok).toBe(false);
    expect(calculateDripIrrigation({ ...base, sessionsPerWeek: 0 }).ok).toBe(false);
  });
});
