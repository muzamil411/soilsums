import { coverCropRates } from '@/data/cover-crop-rates';
import { DataTable } from './DataTable';

/**
 * Cover crop seeding rates from data/cover-crop-rates.ts (SARE, Managing
 * Cover Crops Profitably, Chart 3B), as used by the calculator on this page.
 *
 * The per-1,000-square-foot column is the broadcast midpoint divided by
 * 43.56 — an acre is 43,560 square feet — computed here from the data file
 * rather than written into the Markdown, so the table cannot drift from the
 * calculator above it.
 */
export function CoverCropRateTable() {
  return (
    <DataTable
      columns={[
        'Species',
        'Drilled lb/acre',
        'Broadcast lb/acre',
        'Broadcast midpoint per 1,000 sq ft',
        'Depth',
      ]}
      widths={['132px', '84px', '96px', '118px', '84px']}
      scrollLabel="Cover crop seeding rates by species"
    >
      {coverCropRates.map((rate) => {
        const midpoint = (rate.broadcastLbPerAcre[0] + rate.broadcastLbPerAcre[1]) / 2;
        return (
          <tr key={rate.slug}>
            <td>{rate.name}</td>
            <td>
              {rate.drilledLbPerAcre[0]}–{rate.drilledLbPerAcre[1]}
            </td>
            <td>
              {rate.broadcastLbPerAcre[0]}–{rate.broadcastLbPerAcre[1]}
            </td>
            <td>{(midpoint / 43.56).toFixed(2)} lb</td>
            <td>{rate.depth}</td>
          </tr>
        );
      })}
    </DataTable>
  );
}
