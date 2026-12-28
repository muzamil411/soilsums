'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateRainBarrel } from '@/lib/calculators/rain-barrel';

const PARAMS = {
  roofArea: 'a',
  rainfall: 'rn',
  barrelSize: 'bs',
  barrelsHave: 'bh',
  collectionPercent: 'cp',
} as const;

const KINDS: Record<string, FieldKind> = {
  roofArea: 'area',
  rainfall: 'rainfall',
  barrelSize: 'liquid-volume',
  barrelsHave: 'none',
  collectionPercent: 'none',
};

// Nebraska Extension's worked example: a quarter of a 1,200 sq ft roof
// draining to one downspout, 1 inch of rain, one 55-gallon barrel.
const IMPERIAL = {
  roofArea: '300',
  rainfall: '1',
  barrelSize: '55',
  barrelsHave: '1',
  collectionPercent: '100',
};
const METRIC = {
  roofArea: '28',
  rainfall: '25',
  barrelSize: '200',
  barrelsHave: '1',
  collectionPercent: '100',
};

export function RainBarrelCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    metricDefaults: METRIC,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';

  const result = useMemo(
    () =>
      calculateRainBarrel({
        units,
        roofArea: num(values, 'roofArea'),
        rainfall: num(values, 'rainfall'),
        barrelSize: num(values, 'barrelSize'),
        barrelsHave: num(values, 'barrelsHave'),
        collectionPercent: num(values, 'collectionPercent'),
      }),
    [units, values],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;

  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={output ? String(imperial ? output.gallons : output.liters) : null}
      headlineUnit={output ? (imperial ? 'gallons collected' : 'liters collected') : undefined}
      sentence={
        output ? (
          <p>
            That rain sends about{' '}
            <strong>{imperial ? `${output.gallons} gallons` : `${output.liters} liters`}</strong> to
            this downspout — {output.barrelsExact} barrels&rsquo; worth, so{' '}
            <strong>
              {output.barrelsNeeded} barrel{output.barrelsNeeded === 1 ? '' : 's'} of{' '}
              {imperial ? `${output.barrelGallons} gallons` : `${output.barrelLiters} liters`}
            </strong>{' '}
            to hold it all.
            {output.overflowGallons > 0
              ? ` With the storage you have, about ${
                  imperial ? `${output.overflowGallons} gallons` : `${output.overflowLiters} liters`
                } overflows.`
              : ' The storage you have holds it with room to spare.'}{' '}
            One empty barrel fills after about{' '}
            {imperial
              ? `${output.rainToFillOneInches} inches`
              : `${output.rainToFillOneMillimeters} mm`}{' '}
            of rain.
          </p>
        ) : null
      }
      copyText={
        output
          ? `${output.gallons} gallons from ${output.roofAreaSquareFeet} sq ft of roof in ${output.rainfallInches} in of rain — ${output.barrelsNeeded} x ${output.barrelGallons} gal barrels to hold it. Calculated at soilsums.com`
          : ''
      }
      notes={
        output
          ? [
              'Roof area is the flat footprint draining to this downspout, measured from the ground — not the sloped shingle surface, and not the whole roof unless one downspout drains it all.',
              'The collection share starts at 100%, the Nebraska Extension formula as published. Lower it for splash-off, gutter overflow or a first-flush diverter if you want a cautious figure.',
            ]
          : []
      }
      extra={
        output ? (
          <ResultTable
            caption="How the figure breaks down"
            columns={['', 'Amount']}
            rows={[
              {
                key: 'per',
                cells: [
                  imperial ? 'Runoff per inch of rain' : 'Runoff per millimeter of rain',
                  imperial ? `${output.gallonsPerInch} US gal` : `${output.litersPerMillimeter} L`,
                ],
              },
              {
                key: 'storm',
                cells: [
                  'Runoff from this rain',
                  imperial
                    ? `${output.gallons} US gal (${output.liters} L)`
                    : `${output.liters} L (${output.gallons} US gal)`,
                ],
              },
              {
                key: 'barrels',
                cells: [
                  'Barrels to hold it all',
                  `${output.barrelsNeeded} (${output.barrelsExact} barrels' worth)`,
                ],
              },
              {
                key: 'storage',
                cells: [
                  'Storage you have',
                  imperial
                    ? `${output.storageGallons} US gal`
                    : `${Math.round(output.storageGallons * 3.78541)} L`,
                ],
              },
              {
                key: 'overflow',
                cells: [
                  'Overflow past your storage',
                  imperial ? `${output.overflowGallons} US gal` : `${output.overflowLiters} L`,
                ],
              },
              {
                key: 'fill',
                cells: [
                  'Rain to fill one empty barrel',
                  imperial
                    ? `${output.rainToFillOneInches} in`
                    : `${output.rainToFillOneMillimeters} mm`,
                ],
              },
            ]}
          />
        ) : null
      }
    >
      <NumberField
        label="Roof area to this downspout"
        value={values.roofArea ?? ''}
        onChange={(value) => setValue('roofArea', value)}
        suffix={imperial ? 'sq ft' : 'm²'}
        error={errors.roofArea}
        hint="Flat footprint, measured from the ground — a quarter of a 1,200 sq ft roof is 300"
      />

      <NumberField
        label="Rainfall"
        value={values.rainfall ?? ''}
        onChange={(value) => setValue('rainfall', value)}
        suffix={imperial ? 'in' : 'mm'}
        error={errors.rainfall}
        hint={
          imperial ? 'One inch is the usual planning storm' : '25 mm is the usual planning storm'
        }
      />

      <NumberField
        label="Barrel size"
        value={values.barrelSize ?? ''}
        onChange={(value) => setValue('barrelSize', value)}
        suffix={imperial ? 'gal' : 'L'}
        error={errors.barrelSize}
        hint={
          imperial
            ? 'Rain barrels generally hold 50 to 100 gallons; 55 is typical'
            : 'Rain barrels generally hold about 190 to 380 liters'
        }
      />

      <NumberField
        label="Barrels you have"
        value={values.barrelsHave ?? ''}
        onChange={(value) => setValue('barrelsHave', value)}
        suffix="barrels"
        error={errors.barrelsHave}
        hint="At this downspout — enter 0 while still planning"
      />

      <NumberField
        label="Share that reaches the barrel"
        value={values.collectionPercent ?? ''}
        onChange={(value) => setValue('collectionPercent', value)}
        suffix="%"
        error={errors.collectionPercent}
        hint="100% is the published formula; lower it for losses"
      />
    </CalculatorFrame>
  );
}
