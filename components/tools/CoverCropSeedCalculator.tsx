'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { errorMap } from './errors';
import { NumberField } from '@/components/ui/NumberField';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { SelectField } from '@/components/ui/SelectField';
import { num, useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateCoverCropSeed, type SowingMethod } from '@/lib/calculators/cover-crop-seed';
import { COVER_CROP_SOURCE, coverCropRates } from '@/data/cover-crop-rates';

const PARAMS = { area: 'a', species: 's', method: 'm' } as const;
const KINDS: Record<string, FieldKind> = { area: 'area' };
const IMPERIAL = { area: '600', species: 'crimson-clover', method: 'broadcast' };

export function CoverCropSeedCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: IMPERIAL,
    params: PARAMS,
    kinds: KINDS,
  });

  const imperial = units === 'imperial';
  const method: SowingMethod = values.method === 'drilled' ? 'drilled' : 'broadcast';

  const result = useMemo(
    () =>
      calculateCoverCropSeed({
        units,
        area: num(values, 'area'),
        speciesSlug: values.species ?? '',
        method,
      }),
    [units, values, method],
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
      headline={output ? String(imperial ? output.ouncesMid : output.gramsMid) : null}
      headlineUnit={output ? (imperial ? 'oz of seed' : 'g of seed') : undefined}
      sentence={
        output ? (
          <p>
            Buy about{' '}
            <strong>
              {imperial
                ? `${output.ouncesMid} ounces (${output.poundsMid} lb)`
                : `${output.gramsMid} grams (${output.kilogramsMid} kg)`}
            </strong>{' '}
            of {output.speciesName.toLowerCase()} seed for{' '}
            {imperial
              ? `${output.areaSquareFeet} square feet`
              : `${output.areaSquareMeters} square meters`}
            , {method === 'broadcast' ? 'broadcast' : 'sown in rows'}. That is the midpoint of
            SARE&apos;s published {method === 'broadcast' ? 'broadcast' : 'drilled'} range of{' '}
            {output.rateLowLbPerAcre} to {output.rateHighLbPerAcre} lb per acre — the full range
            for your area is {output.poundsLow} to {output.poundsHigh} lb. Sow {output.depth}{' '}
            deep.
          </p>
        ) : null
      }
      copyText={
        output
          ? `${output.ouncesMid} oz (${output.poundsMid} lb) of ${output.speciesName} seed for ${output.areaSquareFeet} sq ft, ${method}. Calculated at soilsums.com`
          : ''
      }
      notes={output ? [output.note] : []}
      extra={
        output ? (
          <div className="space-y-4">
            <div className="border-rule border-t pt-4">
              <p className="text-sm font-semibold">The rate in garden units</p>
              <p className="text-ink/90 mt-2 text-sm">
                The midpoint rate is {output.rateMidLbPerAcre} lb per acre, which is{' '}
                {output.poundsPer1000SqFt} lb per 1,000 sq ft, or about {output.ouncesPer100SqFt}{' '}
                oz per 100 sq ft. Your area is {output.acres} acre. Sown the other way —{' '}
                {method === 'broadcast' ? 'drilled in rows' : 'broadcast'} — SARE&apos;s range for{' '}
                {output.speciesName.toLowerCase()} is {output.alternateLowLbPerAcre} to{' '}
                {output.alternateHighLbPerAcre} lb per acre, because seed placed in the soil
                germinates more reliably than seed scattered on the surface.
              </p>
              <p className="text-ink/90 mt-2 text-sm">
                In a mix, cut each species back: SARE suggests halving both rates for a simple
                two-species mix, or cutting a vigorous partner like cereal rye to 20-25% of its
                full rate while keeping a clover at 70-80% so the rye does not outgrow it.
              </p>
            </div>

            <div className="border-rule border-t pt-4">
              <p className="text-sm font-semibold">Where this rate comes from</p>
              <p className="text-ink/70 mt-2 text-xs">{COVER_CROP_SOURCE}</p>
            </div>
          </div>
        ) : null
      }
    >
      <NumberField
        label="Area to sow"
        value={values.area ?? ''}
        onChange={(value) => setValue('area', value)}
        suffix={imperial ? 'sq ft' : 'm²'}
        error={errors.area}
      />

      <SelectField
        label="Cover crop"
        value={values.species ?? ''}
        onChange={(value) => setValue('species', value)}
        options={coverCropRates.map((rate) => ({
          value: rate.slug,
          label: `${rate.name} — ${rate.role}`,
        }))}
        error={errors.species}
      />

      <div className="col-span-2">
        <RadioGroup
          legend="How will you sow it?"
          value={method}
          onChange={(value) => setValue('method', value)}
          options={[
            { value: 'broadcast', label: 'Broadcast (scattered, then raked in)' },
            { value: 'drilled', label: 'In rows (drilled or furrowed)' },
          ]}
        />
      </div>
    </CalculatorFrame>
  );
}
