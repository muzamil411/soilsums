'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { ResultTable } from '@/components/ui/ResultTable';
import { SelectField } from '@/components/ui/SelectField';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateSulfur } from '@/lib/calculators/sulfur';
import {
  SULFUR_CAP_SOURCE,
  SULFUR_CURRENT_PH,
  SULFUR_MAX_LB_PER_1000SQFT_PER_APPLICATION,
  SULFUR_RATE_SOURCE,
  SULFUR_TARGET_PH,
  SULFUR_TEXTURES,
  type SulfurTexture,
} from '@/data/sulfur-rates';

const PARAMS = {
  area: 'a',
  currentPh: 'cp',
  targetPh: 'tp',
  texture: 'tx',
  productPercent: 'pp',
} as const;
const KINDS: Record<string, FieldKind> = { area: 'area' };

// The worked example on the page: 400 sq ft silt loam, pH 7.5 to 6.5, 90% bag.
const IMPERIAL = {
  area: '400',
  currentPh: '7.5',
  targetPh: '6.5',
  texture: 'silt-loam',
  productPercent: '90',
};
const METRIC = { ...IMPERIAL, area: '37.2' };

export function SulfurCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    metricDefaults: METRIC,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';
  const texture = (SULFUR_TEXTURES.map((entry) => entry.slug) as string[]).includes(
    values.texture ?? '',
  )
    ? (values.texture as SulfurTexture)
    : 'silt-loam';
  const selected = SULFUR_TEXTURES.find((entry) => entry.slug === texture);

  const result = useMemo(
    () =>
      calculateSulfur({
        units,
        area: num(values, 'area'),
        currentPh: num(values, 'currentPh'),
        targetPh: num(values, 'targetPh'),
        texture,
        productPercent: num(values, 'productPercent'),
      }),
    [units, values, texture],
  );

  const errors = errorMap(result, values);
  const output = result.ok ? result.value : null;
  const unit = imperial ? 'lb' : 'kg';
  const product = output ? (imperial ? output.productPounds : output.productKilograms) : null;
  const perApplication = output
    ? imperial
      ? output.productPoundsPerApplication
      : output.productKilogramsPerApplication
    : null;
  const mustSplit = output !== null && output.applications > 1;

  const sentence = output ? (
    <>
      <p>
        About{' '}
        <strong>
          {product} {unit}
        </strong>{' '}
        of your {values.productPercent}% sulfur product (
        {imperial ? output.purePounds : output.pureKilograms} {unit} of pure elemental sulfur) to
        move {selected?.name.toLowerCase()} soil from pH {values.currentPh} to pH {values.targetPh}{' '}
        over{' '}
        {imperial
          ? `${output.areaSquareFeet.toLocaleString('en-US')} square feet`
          : `${output.areaSquareMeters} square meters`}{' '}
        — that is {output.lbPer1000SqFt} lb per 1,000 sq ft, worked into the top 6 inches.
      </p>
      <p className="text-ink/75 mt-2 text-sm">
        {mustSplit
          ? `Split it across ${output.applications} applications of about ${perApplication} ${unit} each, retesting between them — no single application should exceed ${SULFUR_MAX_LB_PER_1000SQFT_PER_APPLICATION} lb per 1,000 sq ft. `
          : ''}
        Sulfur works through soil bacteria, so expect months of warm, moist soil before the pH moves
        — not days. On calcareous soil (free lime present) it may barely move at all.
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
      headline={product === null ? null : String(product)}
      headlineUnit={imperial ? 'lb of product' : 'kg of product'}
      sentence={sentence}
      copyText={
        output
          ? `${output.productPounds} lb of ${values.productPercent}% sulfur product (${output.purePounds} lb pure) to lower ${texture} soil from pH ${values.currentPh} to ${values.targetPh} over ${output.areaSquareFeet} sq ft, at ${output.lbPer1000SqFt} lb per 1,000 sq ft${mustSplit ? `, split across ${output.applications} applications` : ''}. Calculated at soilsums.com`
          : ''
      }
      extra={
        output ? (
          <div className="space-y-4">
            <ResultTable
              caption="Rate and totals at every scale"
              columns={['Measure', 'Value']}
              rows={[
                {
                  key: 'rate-acre',
                  cells: [
                    'Published rate (Ohio State AGF-507)',
                    `${output.lbPerAcre.toLocaleString('en-US')} lb per acre`,
                  ],
                },
                {
                  key: 'rate-1000',
                  cells: ['Per 1,000 sq ft', `${output.lbPer1000SqFt} lb`],
                },
                {
                  key: 'rate-100',
                  cells: ['Per 100 sq ft', `${output.lbPer100SqFt} lb`],
                },
                {
                  key: 'rate-metric',
                  cells: ['Per 100 m²', `${output.kgPer100SqM} kg`],
                },
                {
                  key: 'pure',
                  cells: [
                    'Pure elemental sulfur for your area',
                    imperial ? `${output.purePounds} lb` : `${output.pureKilograms} kg`,
                  ],
                },
                {
                  key: 'product',
                  cells: [`Product at ${values.productPercent}% sulfur`, `${product} ${unit}`],
                },
                {
                  key: 'applications',
                  cells: [
                    'Applications (20 lb per 1,000 sq ft cap)',
                    mustSplit
                      ? `${output.applications} × about ${perApplication} ${unit}`
                      : '1 — under the cap',
                  ],
                },
              ]}
            />
            <p className="text-ink/75 text-xs">
              Rates from {SULFUR_RATE_SOURCE.institution},{' '}
              <a href={SULFUR_RATE_SOURCE.url} rel="nofollow">
                {SULFUR_RATE_SOURCE.title}
              </a>{' '}
              — {SULFUR_RATE_SOURCE.detail}. Single-application cap from{' '}
              {SULFUR_CAP_SOURCE.institution},{' '}
              <a href={SULFUR_CAP_SOURCE.url} rel="nofollow">
                {SULFUR_CAP_SOURCE.title}
              </a>
              .
            </p>
          </div>
        ) : null
      }
    >
      <NumberField
        label="Area to treat"
        value={values.area ?? ''}
        onChange={(value) => setValue('area', value)}
        suffix={imperial ? 'sq ft' : 'm²'}
        error={errors.area}
      />
      <SelectField
        label="Soil texture"
        value={texture}
        onChange={(value) => setValue('texture', value)}
        options={SULFUR_TEXTURES.map((entry) => ({ value: entry.slug, label: entry.name }))}
        hint={selected?.description}
      />
      <SelectField
        label="Current pH"
        value={values.currentPh ?? '7.5'}
        onChange={(value) => setValue('currentPh', value)}
        options={SULFUR_CURRENT_PH.map((ph) => ({
          value: String(ph),
          label: `pH ${ph.toFixed(1)}`,
        }))}
        hint="From a soil test — pick the nearest published row"
      />
      <SelectField
        label="Target pH"
        value={values.targetPh ?? '6.5'}
        onChange={(value) => setValue('targetPh', value)}
        options={SULFUR_TARGET_PH.map((ph) => ({
          value: String(ph),
          label: ph === 6.5 ? 'pH 6.5 — vegetables' : 'pH 5.5 — acid-lovers',
        }))}
        hint="The two targets Ohio State publishes rates for"
      />
      <NumberField
        label="Sulfur in your product"
        value={values.productPercent ?? ''}
        onChange={(value) => setValue('productPercent', value)}
        suffix="%"
        error={errors.productPercent}
        hint="Elemental sulfur percentage printed on the bag"
      />
    </CalculatorFrame>
  );
}
