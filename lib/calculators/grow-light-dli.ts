/**
 * Grow light DLI calculator.
 *
 * Virginia Cooperative Extension (SPES-720NP, Calculating and Using Daily
 * Light Integral) gives the formula for electric lights: DLI in
 * mol/m²/day = PPFD at the top of the canopy (µmol/m²/s) × 3,600 ×
 * operating hours ÷ 1,000,000. The 3,600 turns hours into seconds and the
 * 1,000,000 turns micromoles into moles, so the whole conversion folds
 * into one exact factor: 0.0036.
 *
 * Everything else here is that equation rearranged: the PPFD needed to
 * reach a target DLI in the hours available, the hours needed at the PPFD
 * a fixture actually delivers, and the gap between a target and what the
 * light plus any natural sunlight DLI already provides. The crop ranges
 * below are Table 3 of the same guide, suggested average DLI by crop.
 */
import { toSignificant } from './shared/round';
import {
  collect,
  fail,
  ok,
  requireNonNegative,
  requirePositive,
  requireRange,
  type Calculation,
} from './shared/validate';

/** 3,600 seconds per hour ÷ 1,000,000 micromoles per mole. */
export const DLI_FACTOR = 0.0036;

/**
 * Suggested average DLI ranges by crop, mol/m²/day — Virginia Cooperative
 * Extension SPES-720NP, Table 3. A reference, not a fixed prescription:
 * the guide says the correct DLI is somewhat subjective and depends on
 * plant type, age and production goals.
 */
export const CROP_DLI_RANGES: readonly {
  readonly crop: string;
  readonly low: number;
  readonly high: number;
}[] = [
  { crop: 'Seedlings', low: 5, high: 10 },
  { crop: 'Cuttings', low: 5, high: 10 },
  { crop: 'Microgreens', low: 9, high: 12 },
  { crop: 'Lettuce', low: 12, high: 17 },
  { crop: 'Spinach', low: 14, high: 20 },
  { crop: 'Parsley', low: 10, high: 15 },
  { crop: 'Cilantro', low: 15, high: 20 },
  { crop: 'Basil', low: 15, high: 25 },
  { crop: 'Impatiens', low: 8, high: 12 },
  { crop: 'Begonia', low: 12, high: 19 },
  { crop: 'Geranium', low: 12, high: 19 },
  { crop: 'Petunia', low: 20, high: 25 },
  { crop: 'Tomato', low: 20, high: 30 },
  { crop: 'Cucumber', low: 20, high: 30 },
  { crop: 'Zucchini', low: 20, high: 30 },
];

export type GrowLightDliInput = {
  /** PPFD at the top of the canopy, µmol/m²/s. */
  readonly ppfd: number;
  /** Hours the light runs each day. */
  readonly hours: number;
  /** Target DLI to reach, mol/m²/day. */
  readonly targetDli: number;
  /** Natural sunlight DLI already reaching the plants, mol/m²/day; 0 indoors. */
  readonly naturalDli: number;
};

export type GrowLightDliOutput = {
  /** DLI the light itself delivers, mol/m²/day. */
  readonly lampDli: number;
  /** Lamp DLI plus natural sunlight DLI. */
  readonly totalDli: number;
  /** Target minus total, floored at 0. */
  readonly gapDli: number;
  /** True when total DLI meets or passes the target. */
  readonly meetsTarget: boolean;
  /** PPFD needed in the entered hours to reach the target, after sunlight. */
  readonly requiredPpfd: number;
  /** Hours needed at the entered PPFD to reach the target, after sunlight. */
  readonly requiredHours: number;
  /** True when required hours pass 24 — more PPFD is the only fix. */
  readonly hoursImpossible: boolean;
};

export function calculateGrowLightDli(input: GrowLightDliInput): Calculation<GrowLightDliOutput> {
  const errors = collect([
    requirePositive(input.ppfd, 'ppfd', 'PPFD at the leaves'),
    requireRange(input.hours, 0.1, 24, 'hours', 'hours of light per day'),
    requirePositive(input.targetDli, 'targetDli', 'target DLI'),
    requireNonNegative(input.naturalDli, 'naturalDli', 'natural sunlight DLI'),
  ]);
  if (errors.length > 0) {
    return fail(errors);
  }

  const lampDli = input.ppfd * input.hours * DLI_FACTOR;
  const totalDli = lampDli + input.naturalDli;
  const supplementalNeeded = Math.max(0, input.targetDli - input.naturalDli);
  const requiredHours = supplementalNeeded / (input.ppfd * DLI_FACTOR);

  return ok({
    lampDli: toSignificant(lampDli, 3),
    totalDli: toSignificant(totalDli, 3),
    gapDli: toSignificant(Math.max(0, input.targetDli - totalDli), 3),
    meetsTarget: totalDli >= input.targetDli,
    requiredPpfd: toSignificant(supplementalNeeded / (input.hours * DLI_FACTOR), 3),
    requiredHours: toSignificant(requiredHours, 3),
    hoursImpossible: requiredHours > 24,
  });
}
