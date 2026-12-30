'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateGrowLightDli } from '@/lib/calculators/grow-light-dli';

const PARAMS = {
  ppfd: 'p',
  hours: 'h',
  targetDli: 't',
  naturalDli: 'n',
} as const;

// PPFD, hours and DLI are the same numbers in both unit systems, so no
// field converts when the toggle flips.
const KINDS: Record<string, FieldKind> = {
  ppfd: 'none',
  hours: 'none',
  targetDli: 'none',
  naturalDli: 'none',
};

// Virginia Cooperative Extension's worked example: LEDs at 200 µmol/m²/s
// for 16 hours, against the low end of its lettuce range.
const DEFAULTS = {
  ppfd: '200',
  hours: '16',
  targetDli: '12',
  naturalDli: '0',
};

export function GrowLightDliCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: DEFAULTS,
    metricDefaults: DEFAULTS,
    params: PARAMS,
    kinds: KINDS,
  });

  const result = useMemo(
    () =>
      calculateGrowLightDli({
        ppfd: num(values, 'ppfd'),
        hours: num(values, 'hours'),
        targetDli: num(values, 'targetDli'),
        naturalDli: num(values, 'naturalDli'),
      }),
    [values],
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
      headline={output ? String(output.totalDli) : null}
      headlineUnit={output ? 'mol/m²/day DLI' : undefined}
      sentence={
        output ? (
          <p>
            Your light delivers a DLI of <strong>{output.lampDli} mol/m²/day</strong>
            {output.totalDli !== output.lampDli
              ? `, ${output.totalDli} with the sunlight you entered`
              : ''}
            .{' '}
            {output.meetsTarget ? (
              <>That meets your target — no extra hours or intensity needed.</>
            ) : (
              <>
                That is <strong>{output.gapDli} mol short</strong> of your target. Reach it with{' '}
                <strong>{output.requiredPpfd} µmol/m²/s</strong> in the hours you entered
                {output.hoursImpossible
                  ? ', because at your current PPFD the hours alone cannot get there — a stronger light or a lower hanging height is the fix.'
                  : `, or by running your current light about ${output.requiredHours} hours a day.`}
              </>
            )}
          </p>
        ) : null
      }
      copyText={
        output
          ? `DLI ${output.totalDli} mol/m2/day from ${values.ppfd} PPFD for ${values.hours} hours — target ${values.targetDli}. Calculated at soilsums.com`
          : ''
      }
      notes={
        output
          ? [
              'PPFD is the reading at the top of the plants, not the fixture’s total output — measure at leaf height or use the maker’s PPFD chart for your hanging height.',
              'The target is yours to set from the crop table below. Virginia Cooperative Extension calls the correct DLI somewhat subjective, so treat the range as a starting point, not a pass mark.',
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
                key: 'lamp',
                cells: ['DLI from your light', `${output.lampDli} mol/m²/day`],
              },
              {
                key: 'total',
                cells: ['Total DLI with sunlight', `${output.totalDli} mol/m²/day`],
              },
              {
                key: 'gap',
                cells: [
                  'Short of your target',
                  output.meetsTarget ? 'None — target met' : `${output.gapDli} mol/m²/day`,
                ],
              },
              {
                key: 'ppfd',
                cells: [
                  'PPFD needed in your hours',
                  `${output.requiredPpfd} µmol/m²/s`,
                ],
              },
              {
                key: 'hours',
                cells: [
                  'Hours needed at your PPFD',
                  output.hoursImpossible
                    ? `${output.requiredHours} h — past a full day, raise the PPFD instead`
                    : `${output.requiredHours} h/day`,
                ],
              },
            ]}
          />
        ) : null
      }
    >
      <NumberField
        label="PPFD at the leaves"
        value={values.ppfd ?? ''}
        onChange={(value) => setValue('ppfd', value)}
        suffix="µmol/m²/s"
        error={errors.ppfd}
        hint="At the top of the plants, from a PAR meter or the fixture chart"
      />

      <NumberField
        label="Hours the light runs"
        value={values.hours ?? ''}
        onChange={(value) => setValue('hours', value)}
        suffix="h/day"
        error={errors.hours}
        hint="Timer hours each day, up to 24"
      />

      <NumberField
        label="Target DLI"
        value={values.targetDli ?? ''}
        onChange={(value) => setValue('targetDli', value)}
        suffix="mol/m²/day"
        error={errors.targetDli}
        hint="From the crop table below — lettuce starts at 12, tomato at 20"
      />

      <NumberField
        label="Natural sunlight DLI"
        value={values.naturalDli ?? ''}
        onChange={(value) => setValue('naturalDli', value)}
        suffix="mol/m²/day"
        error={errors.naturalDli}
        hint="Sunlight already reaching the plants; 0 for a light-only shelf"
      />
    </CalculatorFrame>
  );
}
