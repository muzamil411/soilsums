import { CROP_DLI_RANGES, calculateGrowLightDli } from '@/lib/calculators/grow-light-dli';
import { DataTable } from './DataTable';

/**
 * Suggested DLI by crop with the PPFD that reaches it over a 16-hour day,
 * computed through the calculator itself so the table cannot drift from
 * the tool above it. The ranges are Virginia Cooperative Extension
 * SPES-720NP, Table 3.
 */
export function CropDliTable() {
  return (
    <DataTable
      columns={['Crop', 'Suggested DLI', 'PPFD for 16 hours']}
      widths={['160px', '140px', '140px']}
      scrollLabel="Suggested daily light integral by crop"
    >
      {CROP_DLI_RANGES.map((row) => {
        const low = calculateGrowLightDli({
          ppfd: 1,
          hours: 16,
          targetDli: row.low,
          naturalDli: 0,
        });
        const high = calculateGrowLightDli({
          ppfd: 1,
          hours: 16,
          targetDli: row.high,
          naturalDli: 0,
        });
        if (!low.ok || !high.ok) return null;
        return (
          <tr key={row.crop}>
            <td>{row.crop}</td>
            <td>
              {row.low}–{row.high} mol/m²/day
            </td>
            <td>
              {Math.round(low.value.requiredPpfd)}–{Math.round(high.value.requiredPpfd)}{' '}
              µmol/m²/s
            </td>
          </tr>
        );
      })}
    </DataTable>
  );
}
