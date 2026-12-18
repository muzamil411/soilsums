'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { ResultTable } from '@/components/ui/ResultTable';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateTreeSpacing, type TreeLayout } from '@/lib/calculators/tree-spacing';

const PARAMS = {
  plotLength: 'l',
  plotWidth: 'w',
  treeSpacing: 'ts',
  rowSpacing: 'rs',
  layout: 'la',
} as const;
const KINDS: Record<string, FieldKind> = {
  plotLength: 'span',
  plotWidth: 'span',
  treeSpacing: 'span',
  rowSpacing: 'span',
};

// The worked example on the page: 120 x 80 ft at 20 x 20 ft spacing.
const IMPERIAL = {
  plotLength: '120',
  plotWidth: '80',
  treeSpacing: '20',
  rowSpacing: '20',
  layout: 'square',
};
const METRIC = {
  plotLength: '36.6',
  plotWidth: '24.4',
  treeSpacing: '6.1',
  rowSpacing: '6.1',
  layout: 'square',
};

export function TreeSpacingCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    metricDefaults: METRIC,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';
  const layout: TreeLayout = values.layout === 'triangular' ? 'triangular' : 'square';

  const result = useMemo(
    () =>
      calculateTreeSpacing({
        units,
        plotLength: num(values, 'plotLength'),
        plotWidth: num(values, 'plotWidth'),
        treeSpacing: num(values, 'treeSpacing'),
        rowSpacing: num(values, 'rowSpacing'),
        layout,
      }),
    [units, values, layout],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;

  const sentence = output ? (
    <p>
      <strong>
        {output.totalTrees} tree{output.totalTrees === 1 ? '' : 's'}
      </strong>{' '}
      — {output.rows} row{output.rows === 1 ? '' : 's'} of {output.treesPerRow}
      {layout === 'triangular' && output.treesPerOffsetRow !== null
        ? `, alternating with rows of ${output.treesPerOffsetRow}`
        : ''}
      , on {output.areaSquareFeet.toLocaleString('en-US')} sq ft ({output.acres} acres). At
      this spacing the theoretical density is {output.treesPerAcre} trees per acre, or{' '}
      {output.treesPerHectare} per hectare.
    </p>
  ) : null;

  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={output ? String(output.totalTrees) : null}
      headlineUnit={output ? (output.totalTrees === 1 ? 'tree' : 'trees') : undefined}
      sentence={sentence}
      copyText={
        output
          ? `${output.totalTrees} trees at ${values.treeSpacing} x ${values.rowSpacing} ${imperial ? 'ft' : 'm'} spacing (${layout} layout), ${output.treesPerAcre} per acre. Calculated at soilsums.com`
          : ''
      }
      extra={
        output ? (
          <ResultTable
            caption="Rows, density and the other layout"
            columns={['Measure', 'Value']}
            rows={[
              {
                key: 'rows',
                cells: [
                  'Rows x trees per row',
                  `${output.rows} x ${output.treesPerRow}${
                    layout === 'triangular' ? ` / ${output.treesPerOffsetRow} offset` : ''
                  }`,
                ],
              },
              {
                key: 'area',
                cells: [
                  'Plot area',
                  `${output.areaSquareFeet.toLocaleString('en-US')} sq ft (${output.acres} acres)`,
                ],
              },
              {
                key: 'per-tree',
                cells: [
                  'Ground per tree in this plot',
                  output.squareFeetPerTree === null
                    ? '—'
                    : `${output.squareFeetPerTree.toLocaleString('en-US')} sq ft`,
                ],
              },
              {
                key: 'acre',
                cells: ['Trees per acre at this spacing', String(output.treesPerAcre)],
              },
              {
                key: 'hectare',
                cells: ['Trees per hectare at this spacing', String(output.treesPerHectare)],
              },
              {
                key: 'compare',
                cells: [
                  layout === 'square' ? 'Staggered layout would fit' : 'Square layout would fit',
                  String(
                    layout === 'square'
                      ? output.triangularLayoutTrees
                      : output.squareLayoutTrees,
                  ),
                ],
              },
            ]}
          />
        ) : null
      }
    >
      <NumberField
        label="Plot length"
        value={values.plotLength ?? ''}
        onChange={(value) => setValue('plotLength', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.plotLength}
        hint="The side the rows run along"
      />
      <NumberField
        label="Plot width"
        value={values.plotWidth ?? ''}
        onChange={(value) => setValue('plotWidth', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.plotWidth}
        hint="Across the rows"
      />
      <NumberField
        label="Spacing between trees"
        value={values.treeSpacing ?? ''}
        onChange={(value) => setValue('treeSpacing', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.treeSpacing}
        hint="Center to center in the row — from the nursery tag or your plan"
      />
      <NumberField
        label="Spacing between rows"
        value={values.rowSpacing ?? ''}
        onChange={(value) => setValue('rowSpacing', value)}
        suffix={imperial ? 'ft' : 'm'}
        error={errors.rowSpacing}
        hint={
          layout === 'triangular'
            ? 'Used for the square-layout comparison only'
            : 'Center to center across the rows'
        }
      />
      <div className="col-span-2">
        <RadioGroup
          legend="Layout"
          value={layout}
          onChange={(value) => setValue('layout', value)}
          options={[
            { value: 'square', label: 'Square grid' },
            { value: 'triangular', label: 'Staggered rows' },
          ]}
        />
      </div>
    </CalculatorFrame>
  );
}
