'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateSeedPotato } from '@/lib/calculators/seed-potato';

const PARAMS = {
  rows: 'r',
  rowLength: 'rl',
  spacing: 'sp',
  extraPercent: 'ex',
  bagSize: 'bs',
} as const;

const KINDS: Record<string, FieldKind> = {
  rows: 'none',
  rowLength: 'span',
  spacing: 'short',
  extraPercent: 'none',
  bagSize: 'mass',
};

// Three 10-foot rows at 12-inch spacing: the worked example on the page.
const IMPERIAL = {
  rows: '3',
  rowLength: '10',
  spacing: '12',
  extraPercent: '10',
  bagSize: '5',
};
const METRIC = {
  rows: '3',
  rowLength: '3',
  spacing: '30',
  extraPercent: '10',
  bagSize: '2',
};

export function SeedPotatoCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    metricDefaults: METRIC,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';

  const result = useMemo(
    () =>
      calculateSeedPotato({
        units,
        rows: num(values, 'rows'),
        rowLength: num(values, 'rowLength'),
        spacing: num(values, 'spacing'),
        extraPercent: num(values, 'extraPercent'),
        bagSize: num(values, 'bagSize'),
      }),
    [units, values],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;

  const seedRange = output
    ? imperial
      ? `${output.seedPoundsLow} to ${output.seedPoundsHigh} lb`
      : `${output.seedKgLow} to ${output.seedKgHigh} kg`
    : '';
  const yieldRange = output
    ? imperial
      ? `${output.yieldPoundsLow} to ${output.yieldPoundsHigh} lb`
      : `${output.yieldKgLow} to ${output.yieldKgHigh} kg`
    : '';

  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={output ? String(output.piecesNeeded) : null}
      headlineUnit={output ? 'seed pieces to buy' : undefined}
      sentence={
        output ? (
          <p>
            Your rows hold <strong>{output.totalPlants} plants</strong> ({output.plantsPerRow} per
            row), so buy <strong>{output.piecesNeeded} seed pieces</strong> with your allowance —
            about <strong>{seedRange}</strong> of seed potatoes at 1.5 to 2 ounces a piece, which is{' '}
            <strong>
              {output.bagsNeeded} bag{output.bagsNeeded === 1 ? '' : 's'} of{' '}
              {imperial ? `${output.bagPounds} lb` : `${output.bagKg} kg`}
            </strong>
            . At Maryland Extension&rsquo;s approximate yield, expect roughly {yieldRange} of
            potatoes back.
          </p>
        ) : null
      }
      copyText={
        output
          ? `${output.piecesNeeded} seed potato pieces (${seedRange}) for ${output.totalPlants} plants in ${output.totalRowFeet} row-feet — ${output.bagsNeeded} bags. Calculated at soilsums.com`
          : ''
      }
      notes={
        output
          ? [
              'Seed weight is a range because Maryland Extension puts a seed piece at 1.5 to 2 ounces; bags round up from the heavy end so the order covers it.',
              'The extra allowance is your own planning choice for pieces that rot or fail, not a published rate. Set it to 0 to buy exactly one piece per plant.',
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
                key: 'plants',
                cells: ['Plants', `${output.totalPlants} (${output.plantsPerRow} per row)`],
              },
              {
                key: 'pieces',
                cells: ['Seed pieces to buy', `${output.piecesNeeded}`],
              },
              {
                key: 'seed',
                cells: [
                  'Seed potatoes by weight',
                  imperial
                    ? `${output.seedPoundsLow} to ${output.seedPoundsHigh} lb (${output.seedKgLow} to ${output.seedKgHigh} kg)`
                    : `${output.seedKgLow} to ${output.seedKgHigh} kg (${output.seedPoundsLow} to ${output.seedPoundsHigh} lb)`,
                ],
              },
              {
                key: 'bags',
                cells: [
                  'Bags to buy',
                  `${output.bagsNeeded} x ${imperial ? `${output.bagPounds} lb` : `${output.bagKg} kg`}`,
                ],
              },
              {
                key: 'rowfeet',
                cells: [
                  'Total row length',
                  imperial
                    ? `${output.totalRowFeet} ft`
                    : `${output.totalRowMeters} m (${output.totalRowFeet} ft)`,
                ],
              },
              {
                key: 'yield',
                cells: ['Expected harvest, approximate', yieldRange],
              },
            ]}
          />
        ) : null
      }
    >
      <NumberField
        label="Rows"
        value={values.rows ?? ''}
        onChange={(value) => setValue('rows', value)}
        suffix="rows"
        error={errors.rows}
        hint="Rows 30 to 36 inches apart, per Minnesota Extension"
      />

      <NumberField
        label="Row length"
        value={values.rowLength ?? ''}
        onChange={(value) => setValue('rowLength', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.rowLength}
        hint="Length of one row, end to end"
      />

      <NumberField
        label="Spacing in the row"
        value={values.spacing ?? ''}
        onChange={(value) => setValue('spacing', value)}
        suffix={imperial ? 'in' : 'cm'}
        error={errors.spacing}
        hint={
          imperial
            ? '10 to 12 in is standard; 9 in for new potatoes'
            : '25 to 30 cm is standard; about 23 cm for new potatoes'
        }
      />

      <NumberField
        label="Extra allowance"
        value={values.extraPercent ?? ''}
        onChange={(value) => setValue('extraPercent', value)}
        suffix="%"
        error={errors.extraPercent}
        hint="Your allowance for pieces that rot or fail"
      />

      <NumberField
        label="Bag size"
        value={values.bagSize ?? ''}
        onChange={(value) => setValue('bagSize', value)}
        suffix={imperial ? 'lb' : 'kg'}
        error={errors.bagSize}
        hint="The size seed potatoes are sold in where you buy"
      />
    </CalculatorFrame>
  );
}
