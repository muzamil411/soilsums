import { describe, expect, it } from 'vitest';
import { calculateFrostDates } from './frost-date';

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateFrostDates', () => {
  it('works out the growing season between the two frost dates', () => {
    const result = value(
      calculateFrostDates({ lastFrostDate: '2027-04-15', firstFallFrostDate: '2027-10-15' }),
    );
    expect(result.growingSeasonDays).toBe(183);
    expect(result.growingSeasonWeeks).toBeCloseTo(26.1, 1);
  });

  it('the tender window runs from last frost to two weeks after', () => {
    const result = value(calculateFrostDates({ lastFrostDate: '2027-04-15' }));
    expect(result.tenderWindowStart).toBe('2027-04-15');
    expect(result.tenderWindowEnd).toBe('2027-04-29');
    expect(result.growingSeasonDays).toBeNull();
  });

  it('milestones use the sourced crop offsets', () => {
    const result = value(calculateFrostDates({ lastFrostDate: '2027-04-15' }));
    const tomato = result.milestones.find((m) => m.slug === 'tomato');
    // Tomato: sow indoors 6 weeks before, transplant 1 week after (Cornell).
    expect(tomato?.sowIndoorsDate).toBe('2027-03-04');
    expect(tomato?.plantOutDate).toBe('2027-04-22');
    expect(tomato?.plantOutKind).toBe('transplant');
    expect(tomato?.source).toBe('Cornell Garden-Based Learning');
    const carrot = result.milestones.find((m) => m.slug === 'carrot');
    // Carrot is direct sown 2 weeks before last frost, never started indoors.
    expect(carrot?.sowIndoorsDate).toBeNull();
    expect(carrot?.plantOutDate).toBe('2027-04-01');
    expect(carrot?.plantOutKind).toBe('direct sow');
  });

  it('every milestone carries its extension source', () => {
    const result = value(calculateFrostDates({ lastFrostDate: '2027-04-15' }));
    expect(result.milestones.length).toBeGreaterThan(0);
    for (const milestone of result.milestones) {
      expect(milestone.source.length).toBeGreaterThan(0);
    }
  });

  it('rejects impossible dates and a fall frost before the spring one', () => {
    expect(calculateFrostDates({ lastFrostDate: '2027-02-30' }).ok).toBe(false);
    expect(calculateFrostDates({ lastFrostDate: '' }).ok).toBe(false);
    expect(
      calculateFrostDates({ lastFrostDate: '2027-04-15', firstFallFrostDate: '2027-04-01' }).ok,
    ).toBe(false);
  });
});
