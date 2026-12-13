/**
 * Frost date calculator.
 *
 * There is no frost-date database here and no zone table: frost dates vary
 * over short distances, and a lookup would print a confident date that is
 * wrong for a cold hollow. The reader supplies their own average last spring
 * frost date (and optionally first fall frost), and this works out what
 * follows from it — growing season length, the tender-crop transplant window,
 * and seed-starting milestones for staple crops.
 *
 * Every week offset comes from data/crops.ts, where each crop carries its
 * extension source; nothing is invented here. Dates are UTC YYYY-MM-DD.
 */
import { getCrop } from '@/data/crops';
import { fail, ok, type Calculation, type FieldError } from './shared/validate';

export type FrostDateInput = {
  /** Average last spring frost date, YYYY-MM-DD. */
  readonly lastFrostDate: string;
  /** Optional average first fall frost date, YYYY-MM-DD. */
  readonly firstFallFrostDate?: string;
};

/** Staple crops shown as milestones, in the order gardeners ask about them. */
export const FROST_MILESTONE_CROPS = [
  'tomato',
  'pepper',
  'cucumber',
  'zucchini',
  'lettuce',
  'carrot',
  'spinach',
  'bean',
] as const;

export type FrostMilestone = {
  readonly slug: string;
  readonly name: string;
  /** Weeks before last frost to sow indoors, or null if not started indoors. */
  readonly sowIndoorsWeeksBefore: number | null;
  readonly sowIndoorsDate: string | null;
  /** Weeks relative to last frost for transplanting / direct sowing. */
  readonly plantOutWeeksRelative: number | null;
  readonly plantOutDate: string | null;
  readonly plantOutKind: 'transplant' | 'direct sow' | null;
  /** Extension institution behind this crop's offsets. */
  readonly source: string;
};

export type FrostDateOutput = {
  readonly lastFrostDate: string;
  readonly firstFallFrostDate: string | null;
  readonly growingSeasonDays: number | null;
  readonly growingSeasonWeeks: number | null;
  /** Tender crops go out from last frost to two weeks after it. */
  readonly tenderWindowStart: string;
  readonly tenderWindowEnd: string;
  readonly milestones: readonly FrostMilestone[];
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

function parseUtcDate(value: string): Date | null {
  if (!ISO_DATE.test(value)) return null;
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(timestamp)) return null;
  const date = new Date(timestamp);
  return date.toISOString().slice(0, 10) === value ? date : null;
}

function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addWeeks(date: Date, weeks: number): Date {
  return new Date(date.getTime() + weeks * 7 * MS_PER_DAY);
}

export function calculateFrostDates(input: FrostDateInput): Calculation<FrostDateOutput> {
  const errors: FieldError[] = [];

  const lastFrost = parseUtcDate(input.lastFrostDate);
  if (!lastFrost) {
    errors.push({
      field: 'lastFrostDate',
      message: 'Enter your average last spring frost date as a real date',
    });
  }

  let firstFallFrost: Date | null = null;
  if (input.firstFallFrostDate !== undefined && input.firstFallFrostDate !== '') {
    firstFallFrost = parseUtcDate(input.firstFallFrostDate);
    if (!firstFallFrost) {
      errors.push({
        field: 'firstFallFrostDate',
        message: 'Enter your average first fall frost date as a real date, or leave it blank',
      });
    }
  }

  if (lastFrost && firstFallFrost && firstFallFrost <= lastFrost) {
    errors.push({
      field: 'firstFallFrostDate',
      message: 'Your first fall frost date should come after your last spring frost date',
    });
  }

  if (errors.length > 0 || !lastFrost) return fail(errors);

  const milestones: FrostMilestone[] = FROST_MILESTONE_CROPS.flatMap((slug) => {
    const crop = getCrop(slug);
    if (!crop) return [];
    const sowWeeks = crop.sowIndoorsWeeksBeforeLastFrost;
    const transplantWeeks = crop.transplantWeeksAfterLastFrost;
    const directWeeks = crop.directSowWeeksRelativeToLastFrost;
    const plantOutWeeks = transplantWeeks ?? directWeeks;
    return [
      {
        slug: crop.slug,
        name: crop.name,
        sowIndoorsWeeksBefore: sowWeeks,
        sowIndoorsDate: sowWeeks === null ? null : formatUtcDate(addWeeks(lastFrost, -sowWeeks)),
        plantOutWeeksRelative: plantOutWeeks,
        plantOutDate:
          plantOutWeeks === null ? null : formatUtcDate(addWeeks(lastFrost, plantOutWeeks)),
        plantOutKind:
          transplantWeeks !== null ? 'transplant' : directWeeks !== null ? 'direct sow' : null,
        source: crop.source?.institution ?? 'University extension guidance',
      },
    ];
  });

  const growingSeasonDays = firstFallFrost
    ? Math.round((firstFallFrost.getTime() - lastFrost.getTime()) / MS_PER_DAY)
    : null;

  return ok({
    lastFrostDate: formatUtcDate(lastFrost),
    firstFallFrostDate: firstFallFrost ? formatUtcDate(firstFallFrost) : null,
    growingSeasonDays,
    growingSeasonWeeks:
      growingSeasonDays === null ? null : Math.round((growingSeasonDays / 7) * 10) / 10,
    tenderWindowStart: formatUtcDate(lastFrost),
    tenderWindowEnd: formatUtcDate(addWeeks(lastFrost, 2)),
    milestones,
  });
}
