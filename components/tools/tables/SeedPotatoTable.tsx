import { calculateSeedPotato } from '@/lib/calculators/seed-potato';
import { DataTable } from './DataTable';

/**
 * Seed pieces, seed weight and expected harvest for a single row at
 * 12-inch spacing, computed through the calculator itself so the table
 * cannot drift from the tool above it. Piece weight (1.5 to 2 ounces) and
 * yield (6 to 15 lb per 10-foot row) are University of Maryland Extension
 * figures; no extra allowance is included in these rows.
 */
const ROW_LENGTHS = [10, 20, 30, 50, 100] as const;

export function SeedPotatoTable() {
  return (
    <DataTable
      columns={['Row length', 'Seed pieces', 'Seed by weight', 'Expected harvest']}
      widths={['110px', '110px', '170px', '170px']}
      scrollLabel="Seed potatoes needed by row length"
    >
      {ROW_LENGTHS.map((length) => {
        const result = calculateSeedPotato({
          units: 'imperial',
          rows: 1,
          rowLength: length,
          spacing: 12,
          extraPercent: 0,
          bagSize: 5,
        });
        if (!result.ok) return null;
        const value = result.value;
        return (
          <tr key={length}>
            <td>{length} ft</td>
            <td>{value.piecesNeeded}</td>
            <td>
              {value.seedPoundsLow} to {value.seedPoundsHigh} lb
            </td>
            <td>
              {value.yieldPoundsLow} to {value.yieldPoundsHigh} lb
            </td>
          </tr>
        );
      })}
    </DataTable>
  );
}
