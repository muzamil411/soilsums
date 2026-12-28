import { calculateRainBarrel } from '@/lib/calculators/rain-barrel';
import { DataTable } from './DataTable';

/**
 * Gallons from one inch of rain by roof area draining to one downspout,
 * computed through the calculator itself so the table cannot drift from
 * the tool above it. The formula is Nebraska Extension NebGuide G2220:
 * roof area in square feet times rainfall in inches times 0.623.
 */
const ROOF_AREAS = [100, 200, 300, 500, 750, 1000, 1200] as const;

export function RainBarrelTable() {
  return (
    <DataTable
      columns={[
        'Roof area to the downspout',
        'Gallons from 1 inch of rain',
        '55-gallon barrels to hold it',
        'Rain that fills one barrel',
      ]}
      widths={['150px', '130px', '130px', '130px']}
      scrollLabel="Rain barrel gallons by roof area"
    >
      {ROOF_AREAS.map((area) => {
        const result = calculateRainBarrel({
          units: 'imperial',
          roofArea: area,
          rainfall: 1,
          barrelSize: 55,
          barrelsHave: 1,
          collectionPercent: 100,
        });
        if (!result.ok) return null;
        const value = result.value;
        return (
          <tr key={area}>
            <td>{area.toLocaleString('en-US')} sq ft</td>
            <td>{value.gallons} gal</td>
            <td>
              {value.barrelsNeeded} ({value.barrelsExact} barrels&rsquo; worth)
            </td>
            <td>{value.rainToFillOneInches} in</td>
          </tr>
        );
      })}
    </DataTable>
  );
}
