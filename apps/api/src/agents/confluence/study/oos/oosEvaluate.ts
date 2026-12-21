/**
 * The out-of-sample exam (docs/agents/confluence-oos-preregistration.md),
 * pure: given loaded data and the pre-registration, compute each
 * hypothesis's statistics and judge the four criteria. Targets, stress
 * costs, Spearman IC, the block bootstrap and tercile edges are the
 * in-sample study's own functions, unchanged.
 *
 * 1. one-sided p (BH-adjusted over the registered tests) ≤ 0.10, and the
 *    pooled IC has the predicted sign
 * 2. high-tercile mean long stress R on the predicted side of the base
 *    (strict)
 * 3. at most 1 calendar year whose IC has the opposite sign (any size)
 * 4. ≥ 30 independent (7 days apart) windows in the high tercile
 * Anything else is FAIL.
 */
import type { StudyData } from "../studyData";
import { STUDY_PREREGISTRATION as S } from "../studyParams";
import { benjaminiHochberg, blockBootstrapPOneSided, spearman, tercileOf } from "../stats";
import { targetsAt, type RowTargets } from "../targets";
import type { OosHypothesis, OosPreregistration } from "./oosParams";

export interface OosTercile {
  n: number;
  longR: number;
  longRStress: number;
  /** Share of 7-day returns > 0. */
  hitLong: number;
}

export interface HypothesisStats {
  hypothesis: OosHypothesis;
  /** Rows with a value and a target. */
  n: number;
  firstBar: number | null;
  lastBar: number | null;
  ic: number;
  /** One-sided p in the predicted direction. */
  p: number;
  yearIc: Record<number, { ic: number; n: number }>;
  low: OosTercile;
  mid: OosTercile;
  high: OosTercile;
  base: OosTercile;
  allWindows: number;
  highWindows: number;
}

export interface Criterion {
  name: string;
  value: string;
  pass: boolean;
}

export interface HypothesisResult {
  stats: HypothesisStats;
  adjP: number;
  reversedYears: number[];
  criteria: Criterion[];
  verdict: "PASS" | "FAIL";
}

export interface OosOutcome {
  results: HypothesisResult[];
  verdictLine: string;
}

const D7 = S.targets.horizonBars.indexOf(S.targets.decisionHorizonBars);
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const sec = (iso: string) => Date.parse(iso) / 1000;

/** Greedy count of rows at least `spacing` seconds after the last counted one; times sorted ascending. */
export function countIndependentWindows(times: number[], spacing: number): number {
  let count = 0;
  let next = -Infinity;
  for (const t of times) {
    if (t >= next) {
      count++;
      next = t + spacing;
    }
  }
  return count;
}

function assertRegistered(o: OosPreregistration): void {
  if (o.target.side !== "long" || o.target.costs !== "stress") throw new Error("the exam is registered on long stress R only");
  if (o.target.horizonBars !== S.targets.decisionHorizonBars || D7 < 0) throw new Error("horizon differs from the in-sample targets");
  if (o.test.tests !== o.hypotheses.length) throw new Error(`registered ${o.test.tests} test(s) but ${o.hypotheses.length} hypothesis(es)`);
}

export function evaluateHypothesis(data: StudyData, h: OosHypothesis, o: OosPreregistration, opts: { resamples?: number } = {}): HypothesisStats {
  assertRegistered(o);
  const from = sec(o.window.start);
  const end = sec(o.window.endExclusive);
  const bar = o.data.barSeconds;
  const samples: Array<{ t: number; year: number; v: number; tg: RowTargets }> = [];
  for (const r of data.rows) {
    if (r.barTime < from || r.barTime + bar > end) continue;
    const v = r.values[h.feature];
    if (v === null || v === undefined) continue;
    const tg = targetsAt(data.h4, r.k, r.atr, end);
    if (tg) samples.push({ t: r.barTime, year: r.year, v, tg });
  }
  samples.sort((a, b) => a.t - b.t);

  const x = samples.map((s) => s.v);
  const y = samples.map((s) => s.tg.ret[D7]!);
  const ic = samples.length >= 2 ? spearman(x, y) : NaN;
  const p = Number.isFinite(ic) ? blockBootstrapPOneSided(x, y, o.test.blockLength, opts.resamples ?? o.test.resamples, o.test.seed, h.sign) : 1;

  const yearIc: HypothesisStats["yearIc"] = {};
  for (const year of o.window.years) {
    const ss = samples.filter((s) => s.year === year);
    yearIc[year] = { ic: ss.length >= 2 ? spearman(ss.map((s) => s.v), ss.map((s) => s.tg.ret[D7]!)) : NaN, n: ss.length };
  }

  const stats = (ss: typeof samples): OosTercile => ({
    n: ss.length,
    longR: mean(ss.map((s) => s.tg.longR)),
    longRStress: mean(ss.map((s) => s.tg.longRStress)),
    hitLong: ss.length ? ss.filter((s) => s.tg.ret[D7]! > 0).length / ss.length : NaN,
  });
  const cuts: [number, number] = [h.cutLow, h.cutHigh];
  const byTercile = [0, 1, 2].map((t) => samples.filter((s) => tercileOf(s.v, cuts) === t));
  const spacing = o.pass.independentWindowBars * bar;

  return {
    hypothesis: h,
    n: samples.length,
    firstBar: samples[0]?.t ?? null,
    lastBar: samples[samples.length - 1]?.t ?? null,
    ic,
    p,
    yearIc,
    low: stats(byTercile[0]!),
    mid: stats(byTercile[1]!),
    high: stats(byTercile[2]!),
    base: stats(samples),
    allWindows: countIndependentWindows(samples.map((s) => s.t), spacing),
    highWindows: countIndependentWindows(byTercile[2]!.map((s) => s.t), spacing),
  };
}

export function judgeHypotheses(all: HypothesisStats[], o: OosPreregistration): HypothesisResult[] {
  const adj = benjaminiHochberg(all.map((s) => s.p));
  return all.map((s, i): HypothesisResult => {
    const h = s.hypothesis;
    const adjP = adj[i]!;
    const signOk = Number.isFinite(s.ic) && Math.sign(s.ic) === h.sign;
    const hi = s.high.longRStress;
    const base = s.base.longRStress;
    const sideOk = h.highTercileVsBase === "above" ? hi > base : hi < base;
    const reversedYears = o.window.years.filter((y) => {
      const yi = s.yearIc[y];
      return !!yi && yi.n >= o.pass.reversedYearMinRows && Number.isFinite(yi.ic) && Math.sign(yi.ic) === -h.sign;
    });
    const f = (v: number, d = 3) => (Number.isFinite(v) ? v.toFixed(d) : "n/a");
    const criteria: Criterion[] = [
      {
        name: `adjusted one-sided p ≤ ${o.pass.maxAdjustedP} and IC ${h.sign > 0 ? "> 0" : "< 0"}`,
        value: `adj p ${f(adjP, 4)}, IC ${f(s.ic, 4)}`,
        pass: adjP <= o.pass.maxAdjustedP && signOk,
      },
      {
        name: `high-tercile long stress R ${h.highTercileVsBase} base`,
        value: `${f(hi)}R vs ${f(base)}R`,
        pass: sideOk,
      },
      {
        name: `reversed years ≤ ${o.pass.maxReversedYears}`,
        value: `${reversedYears.length} (${reversedYears.join(", ") || "none"})`,
        pass: reversedYears.length <= o.pass.maxReversedYears,
      },
      {
        name: `independent high-tercile windows ≥ ${o.pass.minIndependentHighWindows}`,
        value: String(s.highWindows),
        pass: s.highWindows >= o.pass.minIndependentHighWindows,
      },
    ];
    return { stats: s, adjP, reversedYears, criteria, verdict: criteria.every((c) => c.pass) ? "PASS" : "FAIL" };
  });
}

export function runOos(data: StudyData, o: OosPreregistration, opts: { resamples?: number } = {}): OosOutcome {
  const results = judgeHypotheses(o.hypotheses.map((h) => evaluateHypothesis(data, h, o, opts)), o);
  return { results, verdictLine: results.map((r) => `${r.stats.hypothesis.id}: ${r.verdict}`).join(", ") };
}
