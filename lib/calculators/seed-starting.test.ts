import { describe, expect, it } from 'vitest';
import { calculateSeedStarting } from './seed-starting';

// Worked example on the page: 24 plants wanted, 85 percent germination,
// 10 percent reserve, 2 seeds per cell, 72-cell trays, 50 seeds a packet.
const base = {
  plantsWanted: 24,
  germinationPercent: 85,
  reservePercent: 10,
  seedsPerCell: 2,
  cellsPerTray: 72,
  seedsPerPacket: 50,
} as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateSeedStarting', () => {
  it('matches the worked example: 24 plants at 85 percent germination', () => {
    const result = value(calculateSeedStarting(base));
    // 24 x 1.10 = 26.4 target; 26.4 / 0.85 = 31.06, so sow 32 seeds.
    expect(result.seedsToSow).toBe(32);
    expect(result.cellsNeeded).toBe(16);
    expect(result.traysNeeded).toBe(1);
    expect(result.spareCells).toBe(56);
    expect(result.expectedSeedlings).toBeCloseTo(27.2, 1);
    // (1 - 0.85)^2 = 0.0225, so about 2.25 percent of cells stay empty.
    expect(result.emptyCellPercent).toBeCloseTo(2.25, 2);
    expect(result.expectedFilledCells).toBeCloseTo(15.64, 2);
    expect(result.packetsNeeded).toBe(1);
    expect(result.leftoverSeeds).toBe(18);
  });

  it('at 100 percent germination with no reserve, seeds equal plants', () => {
    const result = value(
      calculateSeedStarting({ ...base, germinationPercent: 100, reservePercent: 0, seedsPerCell: 1 }),
    );
    expect(result.seedsToSow).toBe(24);
    expect(result.cellsNeeded).toBe(24);
    expect(result.emptyCellPercent).toBe(0);
    expect(result.expectedFilledCells).toBe(24);
  });

  it('halving germination doubles the seeds to sow', () => {
    const result = value(
      calculateSeedStarting({ ...base, plantsWanted: 10, germinationPercent: 50, reservePercent: 0 }),
    );
    expect(result.seedsToSow).toBe(20);
  });

  it('rounds trays and packets up to whole units', () => {
    const result = value(
      calculateSeedStarting({
        plantsWanted: 100,
        germinationPercent: 80,
        reservePercent: 0,
        seedsPerCell: 1,
        cellsPerTray: 72,
        seedsPerPacket: 50,
      }),
    );
    // 100 / 0.80 = 125 seeds, 125 cells, 2 trays (144 cells), 3 packets.
    expect(result.seedsToSow).toBe(125);
    expect(result.traysNeeded).toBe(2);
    expect(result.spareCells).toBe(19);
    expect(result.packetsNeeded).toBe(3);
    expect(result.leftoverSeeds).toBe(25);
  });

  it('rejects out-of-range and fractional-count input', () => {
    expect(calculateSeedStarting({ ...base, germinationPercent: 0 }).ok).toBe(false);
    expect(calculateSeedStarting({ ...base, germinationPercent: 101 }).ok).toBe(false);
    expect(calculateSeedStarting({ ...base, reservePercent: -5 }).ok).toBe(false);
    expect(calculateSeedStarting({ ...base, plantsWanted: 10.5 }).ok).toBe(false);
    expect(calculateSeedStarting({ ...base, cellsPerTray: undefined }).ok).toBe(false);
  });
});
