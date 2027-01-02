'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { SelectField } from '@/components/ui/SelectField';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculatePottingSoil, type ContainerShape } from '@/lib/calculators/potting-soil';
import { containerPresets, getContainerPreset } from '@/data/containers';

const PARAMS = {
  preset: 'p',
  baseWidth: 'bw',
  capacity: 'cap',
  shape: 'sh',
  width: 'w',
  length: 'l',
  depth: 'd',
  quantity: 'q',
  bagSize: 'b',
} as const;

const KINDS: Record<string, FieldKind> = {
  width: 'short',
  baseWidth: 'short',
  capacity: 'liquid-volume',
  length: 'short',
  depth: 'short',
  bagSize: 'dry-volume',
};

const IMPERIAL = {
  preset: 'pot-12in',
  baseWidth: '9',
  capacity: '5',
  shape: 'round',
  width: '12',
  length: '24',
  depth: '10',
  quantity: '1',
  bagSize: '25',
};

const METRIC = {
  ...IMPERIAL,
  width: '30',
  baseWidth: '23',
  capacity: '18.92705892',
  length: '60',
  depth: '25',
  bagSize: '50',
};

const SHAPES = [
  { value: 'capacity', label: 'Known volume' },
  { value: 'tapered', label: 'Tapered round pot' },
  { value: 'round', label: 'Round pot' },
  { value: 'square', label: 'Square planter' },
  { value: 'rectangular', label: 'Rectangular box' },
  { value: 'half-barrel', label: 'Half barrel' },
];

export function PottingSoilCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    metricDefaults: METRIC,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';
  const shape = (SHAPES.map((option) => option.value) as string[]).includes(values.shape ?? '')
    ? (values.shape as ContainerShape)
    : 'round';

  // Choosing a preset fills the dimensions in, then they can be edited freely.
  function applyPreset(slug: string) {
    setValue('preset', slug);
    if (slug === 'bucket') {
      setValue('shape', 'capacity');
      setValue('capacity', imperial ? '5' : '18.92705892');
      return;
    }
    const preset = getContainerPreset(slug);
    if (!preset) return;
    const scale = imperial ? 1 : 2.54;
    setValue('shape', preset.shape);
    setValue('width', String(Math.round(preset.widthInches * scale * 10) / 10));
    setValue('depth', String(Math.round(preset.depthInches * scale * 10) / 10));
    if (preset.lengthInches !== undefined) {
      setValue('length', String(Math.round(preset.lengthInches * scale * 10) / 10));
    }
  }

  function edit(field: string, value: string) {
    setValue('preset', 'custom');
    setValue(field, value);
  }

  const result = useMemo(
    () =>
      calculatePottingSoil({
        units,
        shape,
        capacity: num(values, 'capacity'),
        baseWidth: num(values, 'baseWidth'),
        width: num(values, 'width'),
        length: num(values, 'length'),
        depth: num(values, 'depth'),
        quantity: num(values, 'quantity'),
        bagSize: num(values, 'bagSize'),
      }),
    [units, shape, values],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;
  const shortUnit = imperial ? 'in' : 'cm';
  const bagUnit = imperial ? 'dry qt' : 'L';
  const headline = output ? (imperial ? output.dryQuarts : output.liters) : null;

  const bagLabel = output?.bagSize
    ? `${output.bags} bag${output.bags === 1 ? '' : 's'} of ${Number(output.bagSize.toPrecision(5))} ${bagUnit}`
    : '';
  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={headline === null ? null : String(headline)}
      headlineUnit={imperial ? 'US dry quarts' : 'liters'}
      sentence={
        output ? (
          <p>
            {output.quantity === 1
              ? 'That container holds'
              : `Those ${output.quantity} containers hold`}{' '}
            about{' '}
            <strong>
              {imperial ? `${output.dryQuarts} US dry quarts` : `${output.liters} liters`}
            </strong>{' '}
            of mix
            {bagLabel ? (
              <>
                {' '}
                — <strong>{bagLabel}</strong>
              </>
            ) : null}
            .
            {output.quantity > 1
              ? ` Each one takes about ${imperial ? output.dryQuartsPerContainer : output.litersPerContainer} ${bagUnit}.`
              : ''}{' '}
            {shape === 'capacity'
              ? 'Use the actual fill volume. Leave room for watering and subtract any existing root ball.'
              : shape === 'tapered'
                ? 'This assumes the sides slope evenly from base to fill line.'
                : shape === 'round' || shape === 'half-barrel'
                  ? 'If the pot narrows at the base, choose Tapered round pot for a closer estimate.'
                  : null}
          </p>
        ) : null
      }
      copyText={
        output
          ? `${output.dryQuarts} US dry quarts (${output.liters} L, ${output.cubicFeet} cu ft) of potting mix${bagLabel ? ' — ' + bagLabel : ''}. Calculated at soilsums.com`
          : ''
      }
      extra={
        output ? (
          <ResultTable
            caption="The same volume in other units"
            columns={['Unit', 'Amount', 'Note']}
            rows={[
              {
                key: 'dry',
                cells: [
                  'US dry quarts',
                  output.dryQuarts,
                  'How bagged potting mix is sold in the US',
                ],
              },
              {
                key: 'liquid',
                cells: [
                  'US liquid quarts',
                  output.liquidQuarts,
                  'The liquid quart is smaller, so the count is higher',
                ],
              },
              { key: 'gal', cells: ['US liquid gallons', output.usGallons, 'For watering maths'] },
              { key: 'cuft', cells: ['Cubic feet', output.cubicFeet, 'For bulk or bagged soil'] },
              { key: 'l', cells: ['Liters', output.liters, 'How mix is sold outside the US'] },
            ]}
          />
        ) : null
      }
    >
      <div className="col-span-2">
        <SelectField
          label="Start from a common container"
          value={values.preset ?? ''}
          onChange={applyPreset}
          options={[
            { value: 'custom', label: 'My own measurements' },
            { value: 'bucket', label: '5 US gallon bucket · full capacity' },
            ...containerPresets.map((preset) => ({
              value: preset.slug,
              label: `${preset.name} — ${preset.note}`,
            })),
          ]}
        />
      </div>

      <SelectField
        label="Shape"
        value={shape}
        onChange={(value) => edit('shape', value)}
        options={SHAPES}
      />

      {shape === 'capacity' ? (
        <NumberField
          label="Fill volume per container"
          displayPrecision={5}
          value={values.capacity ?? ''}
          onChange={(v) => edit('capacity', v)}
          suffix={imperial ? 'US gal' : 'L'}
          error={errors.capacity}
          hint="Use actual volume, not a nursery trade size."
        />
      ) : (
        <>
          <NumberField
            label={
              shape === 'tapered'
                ? 'Diameter at fill line'
                : shape === 'round' || shape === 'half-barrel'
                  ? 'Diameter across the top'
                  : 'Width'
            }
            value={values.width ?? ''}
            onChange={(value) => edit('width', value)}
            suffix={shortUnit}
            error={errors.width}
          />

          {shape === 'tapered' && (
            <NumberField
              label="Inside base diameter"
              value={values.baseWidth ?? ''}
              onChange={(v) => edit('baseWidth', v)}
              suffix={shortUnit}
              error={errors.baseWidth}
            />
          )}
          {shape === 'rectangular' ? (
            <NumberField
              label="Length"
              value={values.length ?? ''}
              onChange={(value) => edit('length', value)}
              suffix={shortUnit}
              error={errors.length}
            />
          ) : null}

          <NumberField
            label="Soil depth"
            value={values.depth ?? ''}
            onChange={(value) => edit('depth', value)}
            suffix={shortUnit}
            error={errors.depth}
            hint="Inside base to the fill line"
          />
        </>
      )}

      <NumberField
        label="How many containers"
        value={values.quantity ?? ''}
        onChange={(value) => setValue('quantity', value)}
        error={errors.quantity}
      />

      <NumberField
        label="Bag size"
        displayPrecision={5}
        value={values.bagSize ?? ''}
        onChange={(value) => setValue('bagSize', value)}
        suffix={bagUnit}
        error={errors.bagSize}
      />
    </CalculatorFrame>
  );
}
