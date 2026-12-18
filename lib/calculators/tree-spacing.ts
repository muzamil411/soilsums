/**
 * Tree spacing calculator.
 *
 * How many trees fit in a rectangular plot at a given in-row and between-row
 * spacing, in square or triangular (staggered) layout, plus the theoretical
 * density per acre and per hectare. Pure arithmetic: the reader enters the
 * spacing from the nursery tag or their planting plan, so the calculator
 * invents no species figure of its own.
 *
 * Edge convention matches the plant spacing calculator: half the spacing is
 * left at each end of a row, so trees per row is floor(length / spacing).
 * Triangular rows sit spacing x sqrt(3)/2 apart, which is where the roughly
 * 15 percent higher density per acre comes from; in a small plot the whole
 * numbers can still make triangular fit fewer trees, and both totals are
 * reported so that is visible rather than hidden.
 */
import { lengthToFeet, type UnitSystem } from './shared/units';
import { round, toSignificant } from './shared/round';
import { collect, fail, ok, requirePositive, type Calculation } from './shared/validate';

export type TreeLayout = 'square' | 'triangular';

export type TreeSpacingInput = {
  readonly units: UnitSystem;
  /** Feet (imperial) or meters (metric). */
  readonly plotLength?: number;
  readonly plotWidth?: number;
  /** Center-to-center spacing within a row, feet or meters. */
  readonly treeSpacing?: number;
  /** Between-row spacing, feet or meters. Square layout only. */
  readonly rowSpacing?: number;
  readonly layout: TreeLayout;
};

export type TreeSpacingOutput = {
  readonly layout: TreeLayout;
  readonly areaSquareFeet: number;
  readonly acres: number;
  readonly rows: number;
  readonly treesPerRow: number;
  readonly treesPerOffsetRow: number | null;
  readonly totalTrees: number;
  readonly squareLayoutTrees: number;
  readonly triangularLayoutTrees: number;
  /** Row pitch actually used, in feet. */
  readonly rowPitchFeet: number;
  readonly squareFeetPerTree: number | null;
  /** Theoretical density at this spacing, before plot edges: 43,560 / (in-row x row). */
  readonly treesPerAcre: number;
  readonly treesPerHectare: number;
};

const SQFT_PER_ACRE = 43560;
const SQFT_PER_HECTARE = 107639.104;
export const TRIANGULAR_ROW_FACTOR = Math.sqrt(3) / 2;

function fitAlong(span: number, spacing: number): number {
  const ratio = span / spacing;
  const nearest = Math.round(ratio);
  if (nearest > 0 && Math.abs(ratio - nearest) <= nearest * 1e-9) return nearest;
  return Math.floor(ratio);
}

export function calculateTreeSpacing(
  input: TreeSpacingInput,
): Calculation<TreeSpacingOutput> {
  const unit = input.units === 'imperial' ? 'feet' : 'meters';
  const errors = collect([
    requirePositive(input.plotLength, 'plotLength', `plot length in ${unit}`),
    requirePositive(input.plotWidth, 'plotWidth', `plot width in ${unit}`),
    requirePositive(input.treeSpacing, 'treeSpacing', `tree spacing in ${unit}`),
    requirePositive(input.rowSpacing, 'rowSpacing', `row spacing in ${unit}`),
  ]);
  if (errors.length > 0) return fail(errors);

  const length = lengthToFeet(input.plotLength as number, input.units);
  const width = lengthToFeet(input.plotWidth as number, input.units);
  const spacing = lengthToFeet(input.treeSpacing as number, input.units);
  const rowSpacing = lengthToFeet(input.rowSpacing as number, input.units);

  const squareRows = fitAlong(width, rowSpacing);
  const perRow = fitAlong(length, spacing);
  const squareTotal = squareRows * perRow;

  const triangularPitch = spacing * TRIANGULAR_ROW_FACTOR;
  const triangularRows = fitAlong(width, triangularPitch);
  const slack = length - perRow * spacing;
  const perOffsetRow =
    perRow === 0 ? 0 : slack >= spacing / 2 - spacing * 1e-9 ? perRow : perRow - 1;
  const triangularTotal =
    Math.ceil(triangularRows / 2) * perRow + Math.floor(triangularRows / 2) * perOffsetRow;

  const triangular = input.layout === 'triangular';
  const rows = triangular ? triangularRows : squareRows;
  const total = triangular ? triangularTotal : squareTotal;
  const pitch = triangular ? triangularPitch : rowSpacing;
  const area = length * width;

  return ok({
    layout: input.layout,
    areaSquareFeet: toSignificant(area, 5),
    acres: toSignificant(area / SQFT_PER_ACRE, 4),
    rows,
    treesPerRow: perRow,
    treesPerOffsetRow: triangular ? perOffsetRow : null,
    totalTrees: total,
    squareLayoutTrees: squareTotal,
    triangularLayoutTrees: triangularTotal,
    rowPitchFeet: round(pitch, 2),
    squareFeetPerTree: total === 0 ? null : toSignificant(area / total, 4),
    treesPerAcre: toSignificant(SQFT_PER_ACRE / (spacing * pitch), 4),
    treesPerHectare: toSignificant(SQFT_PER_HECTARE / (spacing * pitch), 4),
  });
}
