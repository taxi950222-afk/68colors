/** Compatibility re-export — golden samples are the Phase-1 quality baseline. */
export {
  GOLDEN_SAMPLE_COUNT as PHASE1_CASE_COUNT,
  GOLDEN_SAMPLES as PHASE1_SEEDS,
  assertGoldenSampleCount as assertPhase1Only,
  type GoldenSample as Phase1Seed,
} from "@/lib/persona/cases/goldenSamples";
