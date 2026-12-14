'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateDripIrrigation } from '@/lib/calculators/drip-irrigation';

const PARAMS = {
  length: 'l',
  width: 'w',
  emitters: 'e',
  emitterFlow: 'f',
  depthPerWeek: 'd',
  sessionsPerWeek: 's',
} as const;
const KINDS: Record<string, FieldKind> = {
  length: 'span',
  width: 'span',
  emitters: 'none',
  emitterFlow: 'none',
  depthPerWeek: 'rainfall',
  sessionsPerWeek: 'none',
};

// The UC Master Gardener example bed: 8 x 4 ft, 21 emitters at 0.5 GPH,
// 1 inch a week over 3 sessions.
const IMPERIAL = {
  length: '8',
  width: '4',
  emitters: '21',
  emitterFlow: '0.5',
  depthPerWeek: '1',
  sessionsPerWeek: '3',
};
const METRIC = {
  length: '2.4',
  width: '1.2',
  emitters: '21',
  emitterFlow: '1.9',
  depthPerWeek: '25',
  sessionsPerWeek: '3',
};

export function DripIrrigationCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    metricDefaults: METRIC,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';
  const result = useMemo(
    () =>
      calculateDripIrrigation({
        units,
        length: num(values, 'length'),
        width: num(values, 'width'),
        emitters: num(values, 'emitters'),
        emitterFlow: num(values, 'emitterFlow'),
        depthPerWeek: num(values, 'depthPerWeek'),
        sessionsPerWeek: num(values, 'sessionsPerWeek'),
      }),
    [units, values],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;

  const sentence = output ? (
    <p>
      Run this zone about <strong>{output.minutesPerSession} minutes per session</strong> —{' '}
      {output.minutesPerWeek} minutes a week in total. That delivers{' '}
      <strong>
        {imperial ? `${output.gallonsPerWeek} gallons` : `${output.litersPerWeek} liters`}
      </strong>{' '}
      a week over {imperial ? `${output.areaSquareFeet} square feet` : `${output.areaSquareMeters} square meters`},
      at an application rate of{' '}
      {imperial
        ? `${output.applicationInchesPerHour} inches per hour`
        : `${output.applicationMmPerHour} mm per hour`}
      . Check the soil a few inches down before watering — the target depth is a guide, not a
      rule.
    </p>
  ) : null;

  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={output ? String(output.minutesPerSession) : null}
      headlineUnit={output ? 'min / session' : undefined}
      sentence={sentence}
      copyText={
        output
          ? `${output.minutesPerSession} min per drip session (${output.minutesPerWeek} min/week, ${output.gallonsPerWeek} gal/week). Calculated at soilsums.com`
          : ''
      }
      extra={
        output ? (
          <ResultTable
            caption="Zone flow and weekly water"
            columns={['Measure', 'Value']}
            rows={[
              {
                key: 'zone-flow',
                cells: [
                  'Zone flow',
                  imperial
                    ? `${output.zoneGallonsPerHour} GPH (${output.zoneGallonsPerMinute} GPM)`
                    : `${output.zoneLitersPerHour} L/h`,
                ],
              },
              {
                key: 'weekly-volume',
                cells: [
                  'Water per week',
                  imperial
                    ? `${output.gallonsPerWeek} gal (${output.litersPerWeek} L)`
                    : `${output.litersPerWeek} L (${output.gallonsPerWeek} gal)`,
                ],
              },
              {
                key: 'application-rate',
                cells: [
                  'Application rate',
                  imperial
                    ? `${output.applicationInchesPerHour} in/hr`
                    : `${output.applicationMmPerHour} mm/hr`,
                ],
              },
              {
                key: 'weekly-runtime',
                cells: ['Run time per week', `${output.minutesPerWeek} min`],
              },
            ]}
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
        label="Number of emitters"
        value={values.emitters ?? ''}
        onChange={(value) => setValue('emitters', value)}
        error={errors.emitters}
        hint="Every emitter on this one valve or zone"
      />
      <NumberField
        label="Flow per emitter"
        value={values.emitterFlow ?? ''}
        onChange={(value) => setValue('emitterFlow', value)}
        suffix={imperial ? 'GPH' : 'L/h'}
        error={errors.emitterFlow}
        hint="Printed on the emitter or the tubing label"
      />
      <NumberField
        label="Water depth per week"
        value={values.depthPerWeek ?? ''}
        onChange={(value) => setValue('depthPerWeek', value)}
        suffix={imperial ? 'in' : 'mm'}
        error={errors.depthPerWeek}
        hint="About 1 inch a week is the usual summer guide for vegetables"
      />
      <NumberField
        label="Sessions per week"
        value={values.sessionsPerWeek ?? ''}
        onChange={(value) => setValue('sessionsPerWeek', value)}
        error={errors.sessionsPerWeek}
        hint="How many waterings you split the week across"
      />
    </CalculatorFrame>
  );
}
