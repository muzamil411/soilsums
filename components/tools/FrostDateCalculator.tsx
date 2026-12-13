'use client';

import { useMemo } from 'react';
import { CalculatorFrame } from './CalculatorFrame';
import { DateField } from '@/components/ui/DateField';
import { ResultTable } from '@/components/ui/ResultTable';
import { useToolState, type FieldKind } from '@/lib/hooks/useToolState';
import { calculateFrostDates } from '@/lib/calculators/frost-date';

const PARAMS = { lastFrost: 'lf', fallFrost: 'ff' } as const;
const KINDS: Record<string, FieldKind> = {};
const DEFAULTS = { lastFrost: '', fallFrost: '' };

/** Formats an ISO date for reading: 2027-04-15 becomes "Thu 15 Apr 2027". */
function readable(iso: string | null): string {
  if (!iso) return '—';
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function FrostDateCalculator({ toolSlug }: { toolSlug: string }) {
  const { values, units, setValue, setUnits, reset, shareUrl } = useToolState({
    imperialDefaults: DEFAULTS,
    params: PARAMS,
    kinds: KINDS,
  });

  const result = useMemo(
    () =>
      calculateFrostDates({
        lastFrostDate: values.lastFrost ?? '',
        firstFallFrostDate: values.fallFrost ?? '',
      }),
    [values.lastFrost, values.fallFrost],
  );

  const output = result.ok ? result.value : null;
  const lastError = result.ok
    ? undefined
    : result.errors.find((error) => error.field === 'lastFrostDate')?.message;
  const fallError = result.ok
    ? undefined
    : result.errors.find((error) => error.field === 'firstFallFrostDate')?.message;

  const sentence = output ? (
    <p>
      Frost-tender crops such as tomatoes and peppers can go out from{' '}
      <strong>{readable(output.tenderWindowStart)}</strong> to{' '}
      <strong>{readable(output.tenderWindowEnd)}</strong> — an average last frost date is a
      midpoint, so half of years still see a frost after it.
      {output.growingSeasonDays !== null ? (
        <>
          {' '}
          Your frost-free growing season is about{' '}
          <strong>
            {output.growingSeasonDays} days ({output.growingSeasonWeeks} weeks)
          </strong>
          .
        </>
      ) : null}
    </p>
  ) : null;

  return (
    <CalculatorFrame
      toolSlug={toolSlug}
      units={units}
      onUnitsChange={setUnits}
      shareUrl={shareUrl}
      onReset={reset}
      headline={
        output
          ? output.growingSeasonDays !== null
            ? String(output.growingSeasonDays)
            : readable(output.tenderWindowEnd).replace(/^\w+ /, '').replace(/ \d{4}$/, '')
          : null
      }
      headlineUnit={
        output
          ? output.growingSeasonDays !== null
            ? 'frost-free days'
            : 'tender crops out by'
          : undefined
      }
      sentence={sentence}
      waitingMessage="Enter your average last spring frost date to see your season and seed-starting dates."
      inputsLabel="Your frost dates"
      copyText={
        output
          ? `Last frost ${readable(output.lastFrostDate)}; tender crops out ${readable(output.tenderWindowStart)} to ${readable(output.tenderWindowEnd)}${output.growingSeasonDays !== null ? `; ${output.growingSeasonDays} frost-free days` : ''}. Calculated at soilsums.com`
          : ''
      }
      extra={
        output ? (
          <ResultTable
            caption="Seed-starting milestones from your last frost date"
            columns={['Crop', 'Sow indoors', 'Plant out', 'Source']}
            rows={output.milestones.map((milestone) => ({
              key: milestone.slug,
              cells: [
                milestone.name,
                milestone.sowIndoorsDate
                  ? `${readable(milestone.sowIndoorsDate)} (${milestone.sowIndoorsWeeksBefore} wk before)`
                  : 'Not started indoors',
                milestone.plantOutDate
                  ? `${readable(milestone.plantOutDate)} (${milestone.plantOutKind})`
                  : '—',
                milestone.source,
              ],
            }))}
          />
        ) : null
      }
    >
      <DateField
        label="Average last spring frost"
        value={values.lastFrost ?? ''}
        onChange={(value) => setValue('lastFrost', value)}
        error={lastError}
        hint="Your local average — see below for how to find it"
      />
      <DateField
        label="Average first fall frost (optional)"
        value={values.fallFrost ?? ''}
        onChange={(value) => setValue('fallFrost', value)}
        error={fallError}
        hint="Add it to get your growing season length"
      />
    </CalculatorFrame>
  );
}
