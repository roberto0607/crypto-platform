/**
 * The OOS exam on SYNTHETIC data only (oosSynthetic.ts): no database is read,
 * so no real 2024+ row is ever touched by a test. Fewer resamples than the
 * real run (200) keep the suite fast; the real run reads 2,000 from
 * oosParams.
 */
import { describe, it, expect } from "vitest";
import { OOS_PREREGISTRATION as O, type OosHypothesis } from "../oosParams";
import { countIndependentWindows, evaluateHypothesis, judgeHypotheses, runOos } from "../oosEvaluate";
import { benjaminiHochberg, blockBootstrapP, blockBootstrapPOneSided } from "../../stats";
import { syntheticOos } from "./oosSynthetic";

const H1 = O.hypotheses[0]!;
const FAST = { resamples: 200 };
const data = (signal: "planted" | "noise" | "reversed", span: { from?: string; toExclusive?: string } = {}, seed = 7) =>
  syntheticOos({ feature: H1.feature, cutHigh: H1.cutHigh, signal, seed, ...span });
const withWindow = (d: ReturnType<typeof data>) => ({ ...O, window: { ...O.window, start: new Date(d.window.from * 1000).toISOString(), endExclusive: new Date(d.window.toExclusive * 1000).toISOString() } });

describe("one-sided block bootstrap p", () => {
  it("is 1/(B+1) for a perfect positive IC and 1 against its direction", () => {
    const x = Array.from({ length: 300 }, (_, i) => i);
    expect(blockBootstrapPOneSided(x, x, 42, 500, 1, 1)).toBeCloseTo(1 / 501, 12);
    expect(blockBootstrapPOneSided(x, x, 42, 500, 1, -1)).toBeCloseTo(1, 12);
  });

  it("agrees with the in-sample two-sided p: two-sided = min(1, 2 × the smaller one-sided count)", () => {
    const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const r = rng(3);
    const x = Array.from({ length: 400 }, () => r());
    const y = x.map((v) => v + 2 * r());
    const pos = blockBootstrapPOneSided(x, y, 42, 300, 11, 1);
    const neg = blockBootstrapPOneSided(x, y, 42, 300, 11, -1);
    expect(blockBootstrapP(x, y, 42, 300, 11)).toBeCloseTo(Math.min(1, 2 * Math.min(pos, neg)), 12);
  });
});

describe("Benjamini–Hochberg, checked by hand", () => {
  it("two p-values: sorted 0.03 (rank 1), 0.04 (rank 2) → both 0.04", () => {
    // rank 2: 0.04 × 2/2 = 0.04; rank 1: min(0.03 × 2/1, 0.04) = 0.04
    expect(benjaminiHochberg([0.04, 0.03])).toEqual([0.04, 0.04]);
  });

  it("two p-values: 0.01, 0.2 → 0.02, 0.2", () => {
    // rank 2: 0.2 × 2/2 = 0.2; rank 1: min(0.01 × 2/1, 0.2) = 0.02
    expect(benjaminiHochberg([0.01, 0.2])).toEqual([0.02, 0.2]);
  });

  it("one p-value: adjusted = raw (the registered H1-only case)", () => {
    expect(benjaminiHochberg([0.0731])).toEqual([0.0731]);
  });
});

describe("independent 7-day windows", () => {
  it("counts greedily, 42 bars (7 days) apart, first row always", () => {
    const h = 14_400;
    const t = [0, 10, 41, 42, 43, 84, 200].map((b) => b * h);
    // 0 counts; 10, 41 too close; 42 counts; 43 too close; 84 counts; 200 counts
    expect(countIndependentWindows(t, 42 * h)).toBe(4);
    expect(countIndependentWindows([], 42 * h)).toBe(0);
  });
});

describe("the exam on synthetic data", () => {
  it("planted positive IC → PASS on every criterion", () => {
    const out = runOos(data("planted"), O, FAST);
    const r = out.results[0]!;
    expect(r.stats.ic).toBeGreaterThan(0.3);
    expect(r.criteria.map((c) => c.pass)).toEqual([true, true, true, true]);
    expect(r.verdict).toBe("PASS");
    expect(out.verdictLine).toBe("H1: PASS");
  });

  it("noise → FAIL", () => {
    const r = runOos(data("noise"), O, FAST).results[0]!;
    expect(r.criteria[0]!.pass).toBe(false);
    expect(r.verdict).toBe("FAIL");
  });

  it("wrong sign (feature predicts the opposite) → FAIL on sign, economic side and years", () => {
    const r = runOos(data("reversed"), O, FAST).results[0]!;
    expect(r.stats.ic).toBeLessThan(0);
    expect(r.criteria[0]!.pass).toBe(false);
    expect(r.criteria[1]!.pass).toBe(false);
    expect(r.criteria[2]!.pass).toBe(false);
    expect(r.verdict).toBe("FAIL");
  });

  it("fewer than 30 independent high-tercile windows → FAIL even with a strong signal", () => {
    const d = data("planted", { toExclusive: "2024-06-01" });
    const r = runOos(d, withWindow(d), FAST).results[0]!;
    expect(r.stats.highWindows).toBeLessThan(30);
    expect(r.criteria[0]!.pass).toBe(true);
    expect(r.criteria[3]!.pass).toBe(false);
    expect(r.verdict).toBe("FAIL");
  });

  it("only rows from the window start get a sample; rows with a NULL value or no target are dropped", () => {
    const d = data("planted");
    d.rows[100]!.values[H1.feature] = null;
    const s = evaluateHypothesis(d, H1, O, FAST);
    // last decision bar with a target is 2026-11-23 16:00: the 43 bars after it have none
    expect(s.n).toBe(d.rows.length - 1 - 43);
    expect(s.lastBar).toBe(Date.parse(O.window.lastDecisionBar) / 1000);
  });

  it("a year is reversed by any opposite-sign IC; more than one reversed year fails criterion 3", () => {
    const base = evaluateHypothesis(data("planted"), H1, O, FAST);
    const judged = (yearIc: Record<number, { ic: number; n: number }>) =>
      judgeHypotheses([{ ...base, yearIc }], O)[0]!.criteria[2]!;
    expect(judged({ 2024: { ic: -0.001, n: 2000 }, 2025: { ic: 0.2, n: 2000 }, 2026: { ic: 0.2, n: 1900 } }).pass).toBe(true);
    expect(judged({ 2024: { ic: -0.001, n: 2000 }, 2025: { ic: -0.3, n: 2000 }, 2026: { ic: 0.2, n: 1900 } }).pass).toBe(false);
    expect(judged({ 2024: { ic: -0.5, n: 1 }, 2025: { ic: Number.NaN, n: 0 }, 2026: { ic: 0.2, n: 1900 } }).pass).toBe(true);
  });

  it("criterion 2 is strict: high-tercile R equal to the base fails", () => {
    const s = evaluateHypothesis(data("planted"), H1, O, FAST);
    const c = judgeHypotheses([{ ...s, high: { ...s.high, longRStress: s.base.longRStress } }], O)[0]!.criteria[1]!;
    expect(c.pass).toBe(false);
  });

  it("is deterministic: the same data gives the same p", () => {
    const d = data("planted");
    expect(evaluateHypothesis(d, H1, O, FAST).p).toBe(evaluateHypothesis(d, H1, O, FAST).p);
  });

  it("a predicted-negative hypothesis is judged with the mirrored direction", () => {
    const neg: OosHypothesis = { ...H1, id: "HX", sign: -1, highTercileVsBase: "below" };
    const r = runOos(data("reversed"), { ...O, hypotheses: [neg], test: { ...O.test, tests: 1 } }, FAST).results[0]!;
    expect(r.criteria.map((c) => c.pass)).toEqual([true, true, true, true]);
  });
});
