/**
 * oosParams.ts must be the merged OOS pre-registration, number for number:
 * the JSON block of docs/agents/confluence-oos-preregistration.md is parsed
 * and compared. Also checks that the values it shares with the in-sample
 * study (seed, costs, horizon, cuts) agree with the in-sample code and CSV.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { OOS_PREREGISTRATION as O, parseOosPreregistration } from "../oosParams";
import { STUDY_ADDENDUM, STUDY_COSTS, STUDY_PREREGISTRATION } from "../../studyParams";

const docAt = (p: string) => readFileSync(new URL(`../../../../../../../../docs/agents/${p}`, import.meta.url), "utf8");

describe("oosParams", () => {
  it("matches the pre-registration's JSON block exactly", () => {
    expect(O).toEqual(parseOosPreregistration(docAt("confluence-oos-preregistration.md")));
  });

  it("parseOosPreregistration refuses a doc without exactly one JSON block", () => {
    expect(() => parseOosPreregistration("no block")).toThrow(/exactly one/);
  });

  it("tests one hypothesis, H1 on l_res_1w_atr, positive, high tercile above base", () => {
    expect(O.hypotheses).toHaveLength(1);
    expect(O.test.tests).toBe(O.hypotheses.length);
    expect(O.hypotheses[0]).toMatchObject({ id: "H1", feature: "l_res_1w_atr", sign: 1, tercile: "high", highTercileVsBase: "above" });
  });

  it("reuses the in-sample seed, resamples, horizon, stop and stress costs", () => {
    expect(O.test.seed).toBe(STUDY_ADDENDUM.bootstrapMethod.seed);
    expect(O.test.resamples).toBe(STUDY_PREREGISTRATION.significance.resamples);
    expect(O.test.blockLength).toBe(O.target.horizonBars);
    expect(O.target.horizonBars).toBe(STUDY_PREREGISTRATION.targets.decisionHorizonBars);
    expect(O.target.stopAtr).toBe(STUDY_PREREGISTRATION.targets.stopAtr);
    expect(O.target.feeBpsPerSide).toBe(STUDY_COSTS.stress.feeBps);
    expect(O.target.slippageBpsPerSide).toBe(STUDY_COSTS.stress.slippageBps);
  });

  it("uses the in-sample CSV's frozen cuts for l_res_1w_atr", () => {
    const csv = docAt("confluence-study-in-sample.csv").split("\n");
    const header = csv[8]!.split(",");
    const row = csv.find((l) => l.startsWith("full,l_res_1w_atr,"))!.split(",");
    const col = (name: string) => Number(row[header.indexOf(name)]);
    expect(O.hypotheses[0]!.cutLow).toBe(col("cut_low"));
    expect(O.hypotheses[0]!.cutHigh).toBe(col("cut_high"));
  });

  it("window: last decision bar and required data follow from the window end", () => {
    const end = Date.parse(O.window.endExclusive) / 1000;
    const bar = O.data.barSeconds;
    expect(Date.parse(O.window.lastDecisionBar) / 1000).toBe(end - 2 * bar - O.target.horizonBars * bar);
    expect(Date.parse(O.window.requiredDataThrough) / 1000).toBe(end - bar);
  });
});
