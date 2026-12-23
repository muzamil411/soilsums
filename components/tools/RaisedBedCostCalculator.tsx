'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateRaisedBedCost } from '@/lib/calculators/raised-bed-cost';

const PARAMS = {
  length: 'l',
  width: 'w',
  height: 'h',
  beds: 'n',
  boardWidth: 'bw',
  boardLength: 'bl',
  boardPrice: 'bp',
  soilPrice: 'sp',
  hardwarePerBed: 'hw',
  delivery: 'dl',
} as const;
const KINDS: Record<string, FieldKind> = {
  length: 'span',
  width: 'span',
  height: 'short',
  boardWidth: 'short',
  boardLength: 'span',
};

// The worked example on the page. The prices are examples to replace with
// local shelf prices, not a survey: $12 a board, $45 a cubic yard of soil.
const IMPERIAL = {
  length: '8',
  width: '4',
  height: '12',
  beds: '1',
  boardWidth: '5.5',
  boardLength: '8',
  boardPrice: '12',
  soilPrice: '45',
  hardwarePerBed: '15',
  delivery: '0',
};
const METRIC = {
  ...IMPERIAL,
  length: '2.44',
  width: '1.22',
  height: '30',
  boardWidth: '14',
  boardLength: '2.44',
  soilPrice: '59',
};

function money(value: number): string {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function RaisedBedCostCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    metricDefaults: METRIC,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';
  const result = useMemo(
    () =>
      calculateRaisedBedCost({
        units,
        length: num(values, 'length'),
        width: num(values, 'width'),
        height: num(values, 'height'),
        beds: num(values, 'beds'),
        boardWidth: num(values, 'boardWidth'),
        boardLength: num(values, 'boardLength'),
        boardPrice: num(values, 'boardPrice'),
        soilPrice: num(values, 'soilPrice'),
        hardwarePerBed: num(values, 'hardwarePerBed'),
        delivery: num(values, 'delivery'),
      }),
    [units, values],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;
  const beds = num(values, 'beds');

  const sentence = output ? (
    <>
      <p>
        About <strong>{money(output.totalCost)}</strong> to build and fill{' '}
        {beds === 1 ? 'one bed' : `${beds} beds`} at the prices you entered —{' '}
        {money(output.costPerBed)} a bed, or {money(output.costPerSquareFoot)} per square foot of
        growing space. The frame takes {output.boards} {output.boards === 1 ? 'board' : 'boards'} in{' '}
        {output.rows} {output.rows === 1 ? 'row' : 'rows'}, and the fill is{' '}
        {imperial
          ? `${output.soilCubicFeet} cubic feet (${output.soilCubicYards} cubic yards)`
          : `${output.soilCubicMeters} cubic meters`}{' '}
        of soil.
      </p>
      <p className="text-ink/75 mt-2 text-sm">
        The stacked rows reach {output.builtHeightInches} inches; soil is priced to the height you
        entered, so fill below the rim or trim the top row. Board count is a cutting plan with no
        allowance for saw kerf or a split board — buy one spare.
      </p>
    </>
  ) : null;

  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={output === null ? null : money(output.totalCost)}
      headlineUnit="total to build and fill"
      sentence={sentence}
      copyText={
        output
          ? `Raised bed cost: ${money(output.totalCost)} for ${beds} bed${beds === 1 ? '' : 's'} (${money(output.costPerBed)} a bed, ${money(output.costPerSquareFoot)} per sq ft) — ${output.boards} boards (${money(output.lumberCost)}), ${output.soilCubicYards} cu yd soil (${money(output.soilCost)}), hardware ${money(output.hardwareCost)}, delivery ${money(output.deliveryCost)}. Calculated at soilsums.com`
          : ''
      }
      extra={
        output ? (
          <div className="space-y-4">
            <ResultTable
              caption="Where the money goes"
              columns={['Item', 'Quantity', 'Cost']}
              rows={[
                {
                  key: 'lumber',
                  cells: [
                    `Boards (${output.rows} rows high)`,
                    `${output.boards} to buy`,
                    money(output.lumberCost),
                  ],
                },
                {
                  key: 'soil',
                  cells: [
                    'Bulk soil to fill',
                    imperial
                      ? `${output.soilCubicFeet} cu ft (${output.soilCubicYards} cu yd)`
                      : `${output.soilCubicMeters} m³`,
                    money(output.soilCost),
                  ],
                },
                {
                  key: 'hardware',
                  cells: [
                    'Screws, brackets, corner posts',
                    `${beds} bed${beds === 1 ? '' : 's'}`,
                    money(output.hardwareCost),
                  ],
                },
                {
                  key: 'delivery',
                  cells: ['Delivery (whole order)', '—', money(output.deliveryCost)],
                },
                {
                  key: 'total',
                  cells: ['Total', `${money(output.costPerBed)} a bed`, money(output.totalCost)],
                },
                {
                  key: 'area',
                  cells: [
                    'Growing area',
                    `${output.areaSquareFeet} sq ft`,
                    `${money(output.costPerSquareFoot)} / sq ft`,
                  ],
                },
              ]}
            />
            <p className="text-ink/75 text-xs">
              Every price is yours to enter: the opening figures are a worked example, not a price
              survey, and lumber and soil prices move by store and season. Materials only — tools,
              plants and your time are not in the total.
            </p>
          </div>
        ) : null
      }
    >
      <NumberField
        label="Bed length (inside)"
        value={values.length ?? ''}
        onChange={(value) => setValue('length', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.length}
      />
      <NumberField
        label="Bed width (inside)"
        value={values.width ?? ''}
        onChange={(value) => setValue('width', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.width}
        hint="Clemson Extension: about 3 to 4 ft wide reaches the center without stepping in"
      />
      <NumberField
        label="Bed height"
        value={values.height ?? ''}
        onChange={(value) => setValue('height', value)}
        suffix={imperial ? 'in' : 'cm'}
        error={errors.height}
      />
      <NumberField
        label="Number of beds"
        value={values.beds ?? ''}
        onChange={(value) => setValue('beds', value)}
        error={errors.beds}
      />
      <NumberField
        label="Actual board width"
        value={values.boardWidth ?? ''}
        onChange={(value) => setValue('boardWidth', value)}
        suffix={imperial ? 'in' : 'cm'}
        error={errors.boardWidth}
        hint="A nominal 2x6 is really 5.5 in wide; a 2x12 is 11.25 in"
      />
      <NumberField
        label="Board length you will buy"
        value={values.boardLength ?? ''}
        onChange={(value) => setValue('boardLength', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.boardLength}
      />
      <NumberField
        label="Price per board"
        value={values.boardPrice ?? ''}
        onChange={(value) => setValue('boardPrice', value)}
        suffix="$"
        error={errors.boardPrice}
        hint="Example price — replace it with your store's shelf price"
      />
      <NumberField
        label={imperial ? 'Bulk soil price per cubic yard' : 'Bulk soil price per cubic meter'}
        value={values.soilPrice ?? ''}
        onChange={(value) => setValue('soilPrice', value)}
        suffix="$"
        error={errors.soilPrice}
        hint="Example price — replace it with your local quote"
      />
      <NumberField
        label="Hardware per bed"
        value={values.hardwarePerBed ?? ''}
        onChange={(value) => setValue('hardwarePerBed', value)}
        suffix="$"
        error={errors.hardwarePerBed}
        hint="Screws, brackets and corner posts"
      />
      <NumberField
        label="Delivery fee (whole order)"
        value={values.delivery ?? ''}
        onChange={(value) => setValue('delivery', value)}
        suffix="$"
        error={errors.delivery}
        hint="Leave at 0 if you are collecting"
      />
    </CalculatorFrame>
  );
}
