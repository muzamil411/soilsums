'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateGardenSoil } from '@/lib/calculators/garden-soil';

const PARAMS = { length: 'l', width: 'w', depth: 'd' } as const;
const KINDS: Record<string, FieldKind> = { length: 'span', width: 'span', depth: 'short' };

const IMPERIAL = { length: '10', width: '4', depth: '6' };
const METRIC = { length: '3', width: '1.2', depth: '15' };

export function GardenSoilCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    metricDefaults: METRIC,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';
  const result = useMemo(
    () =>
      calculateGardenSoil({
        units,
        length: num(values, 'length'),
        width: num(values, 'width'),
        depth: num(values, 'depth'),
      }),
    [units, values],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;
  const bagUnit = imperial ? 'cu ft' : 'L';
  const mainBags = output?.bagCounts.find((count) => count.bagSize === (imperial ? 1.5 : 50));

  const sentence = output ? (
    <p>
      You need about <strong>{output.cubicFeet} cubic feet</strong> of garden soil
      {imperial ? '' : ` (${output.liters} liters)`} — that is{' '}
      <strong>{output.cubicYards} cubic yards</strong> loose
      {mainBags ? (
        <>
          , or{' '}
          <strong>
            {mainBags.bags} bag{mainBags.bags === 1 ? '' : 's'}
          </strong>{' '}
          of {mainBags.bagSize} {bagUnit}
        </>
      ) : null}
      . One cubic yard covers {output.coveragePerCubicYard} square feet at this depth. Buy a
      little extra — fresh soil settles after the first watering.
    </p>
  ) : null;

  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={output ? String(output.cubicFeet) : null}
      headlineUnit={output ? 'cu ft' : undefined}
      sentence={sentence}
      copyText={
        output
          ? `${output.cubicFeet} cu ft of garden soil (${output.cubicYards} cu yd, ${output.liters} L). Calculated at soilsums.com`
          : ''
      }
      extra={
        output ? (
          <ResultTable
            caption="Bag counts at standard sizes"
            columns={['Bag size', 'Bags needed']}
            rows={output.bagCounts.map((count) => ({
              key: String(count.bagSize),
              cells: [`${count.bagSize} ${bagUnit}`, count.bags],
            }))}
          />
        ) : null
      }
    >
      <NumberField
        label="Bed length"
        value={values.length ?? ''}
        onChange={(value) => setValue('length', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.length}
      />
      <NumberField
        label="Bed width"
        value={values.width ?? ''}
        onChange={(value) => setValue('width', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.width}
      />
      <NumberField
        label="Soil depth"
        value={values.depth ?? ''}
        onChange={(value) => setValue('depth', value)}
        suffix={imperial ? 'in' : 'cm'}
        error={errors.depth}
        hint="How deep a layer you are adding"
      />
    </CalculatorFrame>
  );
}
