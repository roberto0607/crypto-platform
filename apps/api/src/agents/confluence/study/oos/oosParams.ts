/**
 * The out-of-sample exam's pre-registration, as code. Every value is copied
 * from the JSON block of docs/agents/confluence-oos-preregistration.md,
 * merged to main in #266 (896b416) before any 2024+ data existed.
 * oosParams.test.ts compares this object with that block, and the runner
 * compares it again with the copy on origin/main before it reads anything.
 * Don't edit one without the other, and don't edit either after the run.
 */

export interface OosHypothesis {
  id: string;
  feature: string;
  /** Predicted sign of the IC. */
  sign: 1 | -1;
  cutLow: number;
  cutHigh: number;
  tercile: "high";
  /** Where the high tercile's mean long stress R must sit relative to the base. */
  highTercileVsBase: "above" | "below";
}

export const OOS_PREREGISTRATION = {
  oosPreregistration: "2026-12-08",
  inSampleResultCommit: "a0d2855",
  data: {
    symbol: "BTC-USD",
    featureVersion: 1,
    origin: "backfill",
    barSeconds: 14400,
  },
  window: {
    start: "2024-01-01T00:00:00Z",
    endExclusive: "2026-12-01T00:00:00Z",
    lastDecisionBar: "2026-11-23T16:00:00Z",
    requiredDataThrough: "2026-11-30T20:00:00Z",
    years: [2024, 2025, 2026],
  },
  target: {
    horizonBars: 42,
    return: "ln(close_k_plus_42 / open_k_plus_1)",
    side: "long",
    stopAtr: 1.5,
    atrPeriod: 14,
    costs: "stress",
    feeBpsPerSide: 10,
    slippageBpsPerSide: 10,
  },
  test: {
    ic: "spearman",
    bootstrap: "moving_blocks_of_pairs",
    blockLength: 42,
    resamples: 2000,
    seed: 20261116,
    pValue: "one_sided_percentile_plus_one",
    correction: "benjamini_hochberg",
    q: 0.1,
    tests: 1,
  },
  hypotheses: [
    {
      id: "H1",
      feature: "l_res_1w_atr",
      sign: 1,
      cutLow: 5.198259492680183,
      cutHigh: 11.842976685808145,
      tercile: "high",
      highTercileVsBase: "above",
    },
  ] as OosHypothesis[],
  dropped: [
    {
      id: "H2",
      feature: "p_funding_8h",
      droppedOn: "2026-12-08",
      reason: "in-sample high-tercile long stress R 0.218 > base 0.167, contradicting its own criterion 2",
    },
  ],
  pass: {
    maxAdjustedP: 0.1,
    maxReversedYears: 1,
    reversedYearMinRows: 2,
    minIndependentHighWindows: 30,
    independentWindowBars: 42,
  },
};

export type OosPreregistration = typeof OOS_PREREGISTRATION;

/** The single JSON block of the pre-registration doc, parsed. */
export function parseOosPreregistration(doc: string): unknown {
  const blocks = [...doc.matchAll(/```json\n([\s\S]*?)\n```/g)];
  if (blocks.length !== 1) throw new Error(`the OOS pre-registration must have exactly one JSON block (found ${blocks.length})`);
  return JSON.parse(blocks[0]![1]!);
}
