/**
 * The OOS exam's report: docs/agents/confluence-oos-result.md and .csv.
 * Plain-English summary (5 lines at most) first, then the run's record,
 * PASS/FAIL per criterion, and the numbers behind them.
 */
import type { HypothesisResult, OosOutcome, OosTercile } from "./oosEvaluate";
import type { OosPreregistration } from "./oosParams";

export interface OosRunMeta {
  ranAt: string;
  commit: string;
  preregSha: string;
  database: string;
  rows: number;
  bars: number;
  seconds: number;
}

const f = (v: number, d = 3) => (Number.isFinite(v) ? v.toFixed(d) : "n/a");
const sgn = (v: number, d = 3) => (Number.isFinite(v) ? `${v >= 0 ? "+" : ""}${v.toFixed(d)}` : "n/a");
const pct = (v: number) => (Number.isFinite(v) ? `${(100 * v).toFixed(1)}%` : "n/a");
const iso = (t: number | null) => (t === null ? "–" : new Date(t * 1000).toISOString().replace(":00.000Z", "Z"));

export function summaryLines(r: HypothesisResult, o: OosPreregistration): string[] {
  const s = r.stats;
  const h = s.hypothesis;
  const failed = r.criteria.map((c, i) => (c.pass ? null : `${i + 1} (${c.name})`)).filter(Boolean);
  return [
    `${h.id} (${h.feature} high tercile → ${h.highTercileVsBase === "above" ? "better" : "worse"} 7-day longs) ${r.verdict === "PASS" ? "PASSED" : "FAILED"} its one out-of-sample test, ${iso(s.firstBar)} → ${iso(s.lastBar)} decision bars.`,
    `IC ${sgn(s.ic, 4)} (predicted ${h.sign > 0 ? "positive" : "negative"}); one-sided p ${f(r.adjP, 4)} after BH (threshold ${o.pass.maxAdjustedP}).`,
    `High-tercile longs averaged ${sgn(s.high.longRStress)}R after stress costs, vs ${sgn(s.base.longRStress)}R for all bars.`,
    `${r.reversedYears.length} of ${o.window.years.length} years reversed; ${s.highWindows} independent high-tercile 7-day windows (need ${o.pass.minIndependentHighWindows}).`,
    failed.length ? `Failed criteria: ${failed.join("; ")}.` : "All four criteria passed.",
  ];
}

function tercileRow(name: string, t: OosTercile): string {
  return `| ${name} | ${t.n} | ${sgn(t.longRStress)} | ${sgn(t.longR)} | ${pct(t.hitLong)} |`;
}

export function renderOosMarkdown(out: OosOutcome, o: OosPreregistration, meta: OosRunMeta): string {
  const L: string[] = [];
  L.push("# Confluence study: out-of-sample result", "");
  L.push(`**Verdict: ${out.verdictLine}**`, "");
  for (const r of out.results) L.push(...summaryLines(r, o).map((l) => `${l}  `), "");
  L.push("## The run", "");
  L.push(`- Ran once, ${meta.ranAt}, at commit \`${meta.commit}\`, on the local research DB \`${meta.database}\`.`);
  L.push(`- Rules: [confluence-oos-preregistration.md](confluence-oos-preregistration.md), as merged on origin/main at \`${meta.preregSha}\`. Nothing was changed after the run.`);
  L.push(`- Window: decision bars from ${o.window.start}; window end ${o.window.endExclusive} (exclusive); a row needs bar k+42 to close before it.`);
  L.push(`- Data: ${meta.rows} feature rows in the window, ${meta.bars} 4h bars loaded.`);
  L.push(`- Test: Spearman IC with the 7-day log return; one-sided moving-block bootstrap, block ${o.test.blockLength}, ${o.test.resamples} resamples, seed ${o.test.seed}; Benjamini–Hochberg over ${o.test.tests} test(s).`);
  L.push(`- Costs: stress, ${o.target.feeBpsPerSide} bps fee + ${o.target.slippageBpsPerSide} bps slippage per side. R = 7-day long outcome with a ${o.target.stopAtr} × ATR ${o.target.atrPeriod} stop.`);
  L.push(`- Dropped before the run (not tested): ${o.dropped.map((d) => `${d.id} \`${d.feature}\``).join(", ") || "none"}.`);
  L.push(`- Runtime: ${meta.seconds.toFixed(1)} s.`, "");

  for (const r of out.results) {
    const s = r.stats;
    const h = s.hypothesis;
    L.push(`## ${h.id}: \`${h.feature}\` — ${r.verdict}`, "");
    L.push("| # | Criterion | Value | Pass |", "|---|---|---|---|");
    r.criteria.forEach((c, i) => L.push(`| ${i + 1} | ${c.name} | ${c.value} | ${c.pass ? "yes" : "no"} |`));
    L.push("");
    L.push("| Measure | Value |", "|---|---|");
    L.push(`| n bars (value + target) | ${s.n} |`);
    L.push(`| first / last decision bar | ${iso(s.firstBar)} / ${iso(s.lastBar)} |`);
    L.push(`| independent 7-day windows, all / high tercile | ${s.allWindows} / ${s.highWindows} |`);
    L.push(`| IC₇d | ${sgn(s.ic, 4)} |`);
    L.push(`| raw one-sided p | ${f(s.p, 4)} |`);
    L.push(`| BH-adjusted p | ${f(r.adjP, 4)} |`);
    L.push(`| high-tercile vs base long stress R | ${sgn(s.high.longRStress)} vs ${sgn(s.base.longRStress)} |`);
    L.push(`| high-tercile vs base hit rate (7-day return > 0) | ${pct(s.high.hitLong)} vs ${pct(s.base.hitLong)} |`);
    L.push("");
    L.push("| Year | n | IC₇d | Reversed |", "|---|---|---|---|");
    for (const y of o.window.years) {
      const yi = s.yearIc[y];
      L.push(`| ${y} | ${yi?.n ?? 0} | ${sgn(yi?.ic ?? NaN, 4)} | ${r.reversedYears.includes(y) ? "yes" : "no"} |`);
    }
    L.push("");
    L.push(`Terciles use the frozen in-sample cuts ${h.cutLow} · ${h.cutHigh} (≤ first = low, > second = high).`, "");
    L.push("| Tercile | n | long stress R | long R (base costs) | hit rate |", "|---|---|---|---|---|");
    L.push(tercileRow("low", s.low), tercileRow("mid", s.mid), tercileRow("high", s.high), tercileRow("all (base)", s.base), "");
  }
  return L.join("\n");
}

export function renderOosCsv(out: OosOutcome, meta: OosRunMeta): string {
  const L: string[] = [];
  L.push(`verdict,${out.verdictLine}`);
  L.push(`run,${meta.ranAt},${meta.commit},prereg=${meta.preregSha},${meta.database},rows=${meta.rows},bars=${meta.bars}`);
  L.push("");
  L.push("hypothesis,feature,verdict,n,first_bar,last_bar,all_windows,high_windows,ic,p_one_sided,adj_p,high_n,high_long_r_stress,base_long_r_stress,high_long_r,base_long_r,high_hit_long,base_hit_long,low_n,low_long_r_stress,mid_n,mid_long_r_stress,year_ics,reversed_years,c1,c2,c3,c4");
  for (const r of out.results) {
    const s = r.stats;
    const years = Object.entries(s.yearIc).map(([y, v]) => `${y}:${v.ic}:${v.n}`).join(" ");
    L.push([
      s.hypothesis.id, s.hypothesis.feature, r.verdict, s.n, iso(s.firstBar), iso(s.lastBar), s.allWindows, s.highWindows,
      s.ic, s.p, r.adjP, s.high.n, s.high.longRStress, s.base.longRStress, s.high.longR, s.base.longR, s.high.hitLong, s.base.hitLong,
      s.low.n, s.low.longRStress, s.mid.n, s.mid.longRStress, years, r.reversedYears.join(" "),
      ...r.criteria.map((c) => (c.pass ? "pass" : "fail")),
    ].join(","));
  }
  return `${L.join("\n")}\n`;
}
