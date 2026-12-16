'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateSeedStarting } from '@/lib/calculators/seed-starting';

const PARAMS = {
  plantsWanted: 'p',
  germinationPercent: 'g',
  reservePercent: 'r',
  seedsPerCell: 'c',
  cellsPerTray: 't',
  seedsPerPacket: 'k',
} as const;
const KINDS: Record<string, FieldKind> = {
  plantsWanted: 'none',
  germinationPercent: 'none',
  reservePercent: 'none',
  seedsPerCell: 'none',
  cellsPerTray: 'none',
  seedsPerPacket: 'none',
};

// The worked example on the page: 24 plants, 85 percent germination,
// 10 percent reserve, 2 seeds per cell in a 72-cell tray.
const DEFAULTS = {
  plantsWanted: '24',
  germinationPercent: '85',
  reservePercent: '10',
  seedsPerCell: '2',
  cellsPerTray: '72',
  seedsPerPacket: '50',
};

export function SeedStartingCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: DEFAULTS,
    metricDefaults: DEFAULTS,
    params: PARAMS,
    kinds: KINDS,
  });

  const result = useMemo(
    () =>
      calculateSeedStarting({
        plantsWanted: num(values, 'plantsWanted'),
        germinationPercent: num(values, 'germinationPercent'),
        reservePercent: num(values, 'reservePercent'),
        seedsPerCell: num(values, 'seedsPerCell'),
        cellsPerTray: num(values, 'cellsPerTray'),
        seedsPerPacket: num(values, 'seedsPerPacket'),
      }),
    [values],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;

  const sentence = output ? (
    <p>
      Sow <strong>{output.seedsToSow} seeds</strong> across{' '}
      <strong>{output.cellsNeeded} cells</strong> — {output.traysNeeded}{' '}
      {output.traysNeeded === 1 ? 'tray' : 'trays'} at this tray size, with {output.spareCells}{' '}
      spare {output.spareCells === 1 ? 'cell' : 'cells'}. Expect about{' '}
      {output.expectedSeedlings} seedlings before thinning, in about {output.expectedFilledCells}{' '}
      filled cells. That is {output.packetsNeeded}{' '}
      {output.packetsNeeded === 1 ? 'packet' : 'packets'} to buy, with {output.leftoverSeeds}{' '}
      seeds left over.
    </p>
  ) : null;

  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={output ? String(output.seedsToSow) : null}
      headlineUnit={output ? 'seeds to sow' : undefined}
      sentence={sentence}
      copyText={
        output
          ? `Sow ${output.seedsToSow} seeds in ${output.cellsNeeded} cells (${output.traysNeeded} trays). Calculated at soilsums.com`
          : ''
      }
      extra={
        output ? (
          <ResultTable
            caption="Cells, trays and packets"
            columns={['Measure', 'Value']}
            rows={[
              { key: 'cells', cells: ['Cells to fill', String(output.cellsNeeded)] },
              {
                key: 'trays',
                cells: ['Trays to set up', `${output.traysNeeded} (${output.spareCells} spare cells)`],
              },
              {
                key: 'expected',
                cells: ['Expected seedlings before thinning', String(output.expectedSeedlings)],
              },
              {
                key: 'empty',
                cells: ['Chance a cell stays empty', `${output.emptyCellPercent}%`],
              },
              {
                key: 'filled',
                cells: ['Expected filled cells', String(output.expectedFilledCells)],
              },
              {
                key: 'packets',
                cells: [
                  'Packets to buy',
                  `${output.packetsNeeded} (${output.leftoverSeeds} seeds left over)`,
                ],
              },
            ]}
          />
        ) : null
      }
    >
      <NumberField
        label="Plants wanted"
        value={values.plantsWanted ?? ''}
        onChange={(value) => setValue('plantsWanted', value)}
        error={errors.plantsWanted}
        hint="Finished transplants you want to end up with"
      />
      <NumberField
        label="Germination rate"
        value={values.germinationPercent ?? ''}
        onChange={(value) => setValue('germinationPercent', value)}
        suffix="%"
        error={errors.germinationPercent}
        hint="Printed on the seed packet"
      />
      <NumberField
        label="Reserve"
        value={values.reservePercent ?? ''}
        onChange={(value) => setValue('reservePercent', value)}
        suffix="%"
        error={errors.reservePercent}
        hint="Extra plants beyond your target, for weak seedlings"
      />
      <NumberField
        label="Seeds per cell"
        value={values.seedsPerCell ?? ''}
        onChange={(value) => setValue('seedsPerCell', value)}
        error={errors.seedsPerCell}
        hint="Thinned later to the strongest seedling"
      />
      <NumberField
        label="Cells per tray"
        value={values.cellsPerTray ?? ''}
        onChange={(value) => setValue('cellsPerTray', value)}
        error={errors.cellsPerTray}
        hint="Count the cells in one of your trays"
      />
      <NumberField
        label="Seeds per packet"
        value={values.seedsPerPacket ?? ''}
        onChange={(value) => setValue('seedsPerPacket', value)}
        error={errors.seedsPerPacket}
        hint="From the packet label, for the packets-to-buy count"
      />
    </CalculatorFrame>
  );
}
