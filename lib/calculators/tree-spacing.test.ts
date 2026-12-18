import { describe, expect, it } from 'vitest';
import { calculateTreeSpacing } from './tree-spacing';

// Worked example on the page: 120 x 80 ft plot, 20 ft in-row, 20 ft rows.
const base = {
  units: 'imperial',
  plotLength: 120,
  plotWidth: 80,
  treeSpacing: 20,
  rowSpacing: 20,
  layout: 'square',
} as const;

function value<T>(result: { ok: true; value: T } | { ok: false; errors: unknown }): T {
  if (!result.ok)
    throw new Error(`expected a result, got errors: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('calculateTreeSpacing', () => {
  it('matches the worked example: 120 x 80 ft at 20 x 20 ft', () => {
    const result = value(calculateTreeSpacing(base));
    expect(result.treesPerRow).toBe(6);
    expect(result.rows).toBe(4);
    expect(result.totalTrees).toBe(24);
    expect(result.areaSquareFeet).toBe(9600);
    // 43,560 / 400 = 108.9 trees per acre.
    expect(result.treesPerAcre).toBeCloseTo(108.9, 1);
    expect(result.treesPerHectare).toBeCloseTo(269.1, 0);
  });

  it('triangular rows sit 0.866 x spacing apart and raise density per acre', () => {
    const result = value(calculateTreeSpacing({ ...base, layout: 'triangular' }));
    expect(result.rowPitchFeet).toBeCloseTo(17.32, 2);
    // 43,560 / (20 x 17.32) = about 125.8, roughly 15 percent denser.
    expect(result.treesPerAcre).toBeCloseTo(125.8, 0);
    // In this plot whole rows make triangular fit fewer: 4 rows of 6/5/6/5.
    expect(result.triangularLayoutTrees).toBe(22);
    expect(result.squareLayoutTrees).toBe(24);
  });

  it('one acre at 10 x 10 ft is 435.6 trees per acre in theory', () => {
    const result = value(
      calculateTreeSpacing({ ...base, plotLength: 660, plotWidth: 66, treeSpacing: 10, rowSpacing: 10 }),
    );
    expect(result.treesPerAcre).toBeCloseTo(435.6, 1);
    expect(result.totalTrees).toBe(66 * 6);
  });

  it('metric inputs give the same count for the same plot', () => {
    const result = value(
      calculateTreeSpacing({
        units: 'metric',
        plotLength: 36.576,
        plotWidth: 24.384,
        treeSpacing: 6.096,
        rowSpacing: 6.096,
        layout: 'square',
      }),
    );
    expect(result.totalTrees).toBe(24);
  });

  it('rejects missing and non-positive input', () => {
    expect(calculateTreeSpacing({ ...base, plotLength: undefined }).ok).toBe(false);
    expect(calculateTreeSpacing({ ...base, treeSpacing: 0 }).ok).toBe(false);
    expect(calculateTreeSpacing({ ...base, rowSpacing: -5 }).ok).toBe(false);
  });
});
