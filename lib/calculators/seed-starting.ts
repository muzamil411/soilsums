/**
 * Seed starting calculator.
 *
 * How many seeds to sow, cells to fill and trays to set up for a target
 * number of finished transplants, given the germination percentage on the
 * packet and a reserve for seedlings that germinate but do not make the
 * grade. Pure arithmetic: every rate is entered by the reader, so the
 * calculator invents no germination figure of its own. The empty-cell
 * chance is the binomial complement — with g the germination fraction and
 * s seeds per cell, a cell stays empty with probability (1 - g)^s.
 */
import { toSignificant } from './shared/round';
import {
  collect,
  fail,
  ok,
  requireCount,
  requireRange,
  type Calculation,
} from './shared/validate';

export type SeedStartingInput = {
  /** Finished transplants wanted. */
  readonly plantsWanted?: number;
  /** Germination percentage printed on the packet, 1 to 100. */
  readonly germinationPercent?: number;
  /** Extra plants to grow beyond the target, as a percentage, 0 to 200. */
  readonly reservePercent?: number;
  /** Seeds sown in each cell, thinned later to the strongest seedling. */
  readonly seedsPerCell?: number;
  /** Cells in one tray. */
  readonly cellsPerTray?: number;
  /** Seeds in one packet, for the packets-to-buy count. */
  readonly seedsPerPacket?: number;
};

export type SeedStartingOutput = {
  /** Seeds to sow so the expected usable count meets target plus reserve. */
  readonly seedsToSow: number;
  /** Cells to fill at the chosen seeds per cell. */
  readonly cellsNeeded: number;
  /** Whole trays to set up. */
  readonly traysNeeded: number;
  /** Empty cells left in the last tray. */
  readonly spareCells: number;
  /** Expected seedlings before thinning: seeds sown times germination. */
  readonly expectedSeedlings: number;
  /** Chance one cell stays empty, as a percentage. */
  readonly emptyCellPercent: number;
  /** Expected cells with at least one seedling, before thinning. */
  readonly expectedFilledCells: number;
  /** Whole packets to buy. */
  readonly packetsNeeded: number;
  /** Seeds left in the last packet after sowing. */
  readonly leftoverSeeds: number;
};

export function calculateSeedStarting(
  input: SeedStartingInput,
): Calculation<SeedStartingOutput> {
  const errors = collect([
    requireCount(input.plantsWanted, 'plantsWanted', 'number of plants wanted'),
    requireRange(input.germinationPercent, 1, 100, 'germinationPercent', 'germination rate'),
    requireRange(input.reservePercent, 0, 200, 'reservePercent', 'reserve percentage'),
    requireCount(input.seedsPerCell, 'seedsPerCell', 'seeds per cell'),
    requireCount(input.cellsPerTray, 'cellsPerTray', 'cells per tray'),
    requireCount(input.seedsPerPacket, 'seedsPerPacket', 'seeds per packet'),
  ]);
  if (errors.length > 0) return fail(errors);

  const germination = (input.germinationPercent as number) / 100;
  const targetWithReserve =
    (input.plantsWanted as number) * (1 + (input.reservePercent as number) / 100);
  const seedsToSow = Math.ceil(targetWithReserve / germination);
  const cellsNeeded = Math.ceil(seedsToSow / (input.seedsPerCell as number));
  const traysNeeded = Math.ceil(cellsNeeded / (input.cellsPerTray as number));
  const emptyCellChance = Math.pow(1 - germination, input.seedsPerCell as number);
  const packetsNeeded = Math.ceil(seedsToSow / (input.seedsPerPacket as number));

  return ok({
    seedsToSow,
    cellsNeeded,
    traysNeeded,
    spareCells: traysNeeded * (input.cellsPerTray as number) - cellsNeeded,
    expectedSeedlings: toSignificant(seedsToSow * germination, 4),
    emptyCellPercent: toSignificant(emptyCellChance * 100, 3),
    expectedFilledCells: toSignificant(cellsNeeded * (1 - emptyCellChance), 4),
    packetsNeeded,
    leftoverSeeds: packetsNeeded * (input.seedsPerPacket as number) - seedsToSow,
  });
}
