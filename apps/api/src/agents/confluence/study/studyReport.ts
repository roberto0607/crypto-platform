/**
 * PR 2b: the pre-registered run's configuration, the guards around it, and
 * the report + CSV. The Phase 3 verdict is in the first lines of both.
 *
 * Guards: the window is the in-sample period and nothing that closes on or
 * after 2024-01-01 may be in the loaded data (assertInSample), and the
 * database must be a local one (assertLocalResearchDb).
 */
import type { Candle } from "../../../indicators/shared";
import type { StudyData } from "./studyData";
import { studyWindow } from "./studyData";
import type { FeatureResult } from "./evaluate";
import type { StudyOutcome, StudyStage } from "./study";
import type { BacktestResult } from "./backtest";
import { STUDY_ADDENDUM as A, STUDY_PREREGISTRATION as S } from "./studyParams";

const H4 = 14_400;
const HORIZON_LABELS = ["1d", "3d", "7d"] as const;
const D7 = S.targets.horizonBars.indexOf(S.featureBar.decidingHorizonBars);
const YEARS = [2019, 2020, 2021, 2022, 2023];
const TERCILE = ["low", "mid", "high"] as const;

/** The one pre-registered run: the full in-sample window, 2,000 resamples, the fixed seed. */
export const STUDY_RUN = {
  window: studyWindow(),
  resamples: S.significance.resamples,
  seed: A.bootstrapMethod.seed,
} as const;

/** CLI options. Only where to write: the window, resamples and seed are fixed (STUDY_RUN). */
export function parseStudyArgs(argv: string[]): { outDir: string; name: string } {
  const out = { outDir: "../../docs/agents", name: "confluence-study-in-sample" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a !== "--out-dir" && a !== "--name") throw new Error(`unknown option ${a}: the study takes only --out-dir and --name (the window, resamples and seed are pre-registered)`);
    const v = argv[++i];
    if (v === undefined || v.startsWith("--")) throw new Error(`${a} needs a value`);
    if (a === "--out-dir") out.outDir = v;
    else out.name = v;
  }
  return out;
}

const OOS = Date.parse(`${S.inSample.endExclusive}T00:00:00Z`) / 1000;

/** Throws if anything in the loaded data closes on or after 2024-01-01. */
export function assertInSample(data: StudyData): void {
  if (data.window.toExclusive > OOS) throw new Error(`out of sample: window ends after ${S.inSample.endExclusive}`);
  const lastCandle = data.h4.reduce((m, c) => Math.max(m, c.time), -Infinity);
  if (lastCandle + H4 > OOS) throw new Error(`out of sample: a 4h candle closes after ${S.inSample.endExclusive}`);
  const lastRow = data.rows.reduce((m, r) => Math.max(m, r.barTime), -Infinity);
  if (lastRow + H4 > OOS) throw new Error(`out of sample: a feature row's bar closes after ${S.inSample.endExclusive}`);
}

/** The DB name, if DATABASE_URL points at this machine; throws otherwise (never echoing credentials). */
export function assertLocalResearchDb(url: string | undefined): string {
  if (!url) throw new Error("DATABASE_URL is not set");
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new Error("DATABASE_URL is not a valid URL");
  }
  if (!["localhost", "127.0.0.1", "[::1]"].includes(u.hostname)) {
    throw new Error(`the study runs on a local research DB only (DATABASE_URL host is ${u.hostname})`);
  }
  return decodeURIComponent(u.pathname.replace(/^\//, ""));
}

export interface StudyRunMeta {
  ranAt: string;
  commit: string;
  database: string;
  rows: number;
  bars: number;
  firstBar: string;
  lastBar: string;
  seconds: number;
}

export interface Verdict {
  headline: "PROPOSE PHASE 3" | "BAR NOT MET" | "NO EDGE FOUND";
  detail: string;
}

export function verdictOf(o: StudyOutcome): Verdict {
  if (o.full.build.verdict === "no_edge") {
    return { headline: "NO EDGE FOUND", detail: `The full in-sample selection admitted ${o.full.build.G} evidence group(s), fewer than ${S.scorecard.minGroups}, so no scorecard was built (${o.full.build.reason}). Phase 3 is not proposed.` };
  }
  if (o.phase3.pass) return { headline: "PROPOSE PHASE 3", detail: "Every pre-registered Phase 3 check passed." };
  const failed = o.phase3.checks.filter((c) => !c.pass).map((c) => c.name);
  return { headline: "BAR NOT MET", detail: `A scorecard was built, but ${failed.length} of ${o.phase3.checks.length} Phase 3 checks failed: ${failed.join("; ")}. Phase 3 is not proposed.` };
}

// ── formatting ──────────────────────────────────────────────────────────────
const fin = (x: number | null | undefined): x is number => typeof x === "number" && Number.isFinite(x);
const f = (x: number | null | undefined, d = 3) => (fin(x) ? x.toFixed(d) : "–");
const sgn = (x: number | null | undefined, d = 3) => (fin(x) ? `${x >= 0 ? "+" : ""}${x.toFixed(d)}` : "–");
const pct = (x: number | null | undefined, d = 1) => (fin(x) ? `${(x * 100).toFixed(d)}%` : "–");
const pctPts = (x: number | null | undefined, d = 2) => (fin(x) ? `${x.toFixed(d)}%` : "–");
const iso = (t: number) => new Date(t * 1000).toISOString().replace(".000Z", "Z");
const terc = (t: 0 | 1 | 2 | null) => (t === null ? "–" : TERCILE[t]);
const pVal = (x: number | undefined) => (fin(x) ? (x < 0.001 ? x.toExponential(1) : x.toFixed(3)) : "–");
const cell = (s: string) => s.replace(/\|/g, "\\|");

function sameSignYears(r: FeatureResult): string {
  const ic = r.ic[D7];
  const ys = Object.values(r.yearIc);
  if (!fin(ic) || ys.length === 0) return "–";
  return `${ys.filter((y) => Math.sign(y) === Math.sign(ic)).length}/${ys.length}`;
}

function checkValue(name: string, v: number | null): string {
  if (v === null) return "–";
  return name.includes("calls") ? String(v) : f(v, 3);
}

function backtestLines(bt: BacktestResult | null, label: string): string[] {
  if (!bt) return [`No backtest: no scorecard for the ${label}.`, ""];
  const longs = bt.trades.filter((t) => t.side === 1);
  const shorts = bt.trades.filter((t) => t.side === -1);
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
  const wins = bt.trades.filter((t) => t.r > 0).length;
  return [
    "| Calls | Long / short | Win rate | Avg R (base) | Avg R (stress) | Avg R long | Avg R short | CAGR | Max DD | MAR |",
    "|---|---|---|---|---|---|---|---|---|---|",
    `| ${bt.calls} | ${longs.length} / ${shorts.length} | ${bt.calls ? pct(wins / bt.calls) : "–"} | ${sgn(bt.avgR)} | ${sgn(bt.avgRStress)} | ${sgn(mean(longs.map((t) => t.r)))} | ${sgn(mean(shorts.map((t) => t.r)))} | ${pct(bt.cagrPct, 2)} | ${pctPts(bt.maxDrawdownPct)} | ${f(bt.mar, 2)} |`,
    "",
  ];
}

function scorecardLines(stage: StudyStage): string[] {
  const b = stage.build;
  if (b.verdict === "no_edge") return [`**No scorecard:** ${b.reason}.`, ""];
  const c = b.scorecard;
  const byName = new Map(stage.results.map((r) => [r.name, r]));
  const out = [
    `**Scorecard:** G = ${c.G} group(s), m = ${c.m}. LONG at score ≥ ${c.m}, SHORT at ≤ −${c.m}, else NO-TRADE; NO-TRADE whenever a gate is active.`,
    "",
    "| Voter | Group | IC₇d | Cuts (low ≤ · > high) | Votes LONG in | Votes SHORT in |",
    "|---|---|---|---|---|---|",
    ...c.voters.map((v) => `| ${v.name} | ${v.group ?? "–"} | ${sgn(byName.get(v.name)?.ic[D7])} | ${f(v.cuts[0], 4)} · ${f(v.cuts[1], 4)} | ${terc(v.longTercile)} | ${terc(v.shortTercile)} |`),
    "",
  ];
  if (c.gates.length) {
    out.push("| Gate | Cuts (low ≤ · > high) | No-trade tercile |", "|---|---|---|", ...c.gates.map((g) => `| ${g.name} | ${f(g.cuts[0], 4)} · ${f(g.cuts[1], 4)} | ${terc(g.tercile)} |`), "");
  } else out.push("No gate qualified, so no no-trade zone.", "");
  if (b.dropped.length) out.push("Dropped for independence:", ...b.dropped.map((d) => `- ${d.name} (${d.group}): ${d.reason}`), "");
  return out;
}

function featureTable(results: FeatureResult[]): string[] {
  return [
    "| Feature | Group | Role | Coverage (y) | Non-null | n | IC 1d | IC 3d | IC₇d | adj p 1d | adj p 3d | adj p 7d | Same sign | Qualified | Why not |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
    ...results.map((r) => {
      const q = r.qualified
        ? r.role === "gate"
          ? `gate: no-trade ${terc(r.noTradeTercile)}`
          : `long ${terc(r.longTercile)} / short ${terc(r.shortTercile)}`
        : "no";
      return `| ${r.name} | ${r.group} | ${r.role}${r.oi ? " (OI)" : ""} | ${f(r.coverageYears, 2)} | ${pct(r.nonNull)} | ${r.n} | ${sgn(r.ic[0])} | ${sgn(r.ic[1])} | ${sgn(r.ic[2])} | ${pVal(r.adjP[0])} | ${pVal(r.adjP[1])} | ${pVal(r.adjP[2])} | ${sameSignYears(r)} | ${q} | ${cell(r.reasons.join("; ") || "–")} |`;
    }),
    "",
  ];
}

function yearIcTable(results: FeatureResult[], years: number[]): string[] {
  return [
    `| Feature | ${years.join(" | ")} |`,
    `|---|${years.map(() => "---").join("|")}|`,
    ...results.map((r) => `| ${r.name} | ${years.map((y) => sgn(r.yearIc[y])).join(" | ")} |`),
    "",
  ];
}

function tercileTable(results: FeatureResult[]): string[] {
  return [
    "| Feature | Cuts | low n | low L / S R | mid L / S R | high L / S R | base L / S R | low hit L / S | high hit L / S | base hit L / S |",
    "|---|---|---|---|---|---|---|---|---|---|",
    ...results
      .filter((r) => r.role === "directional" && r.cuts)
      .map((r) => {
        const t = r.tercile;
        const ls = (i: number) => `${sgn(t[i]?.longR, 3)} / ${sgn(t[i]?.shortR, 3)}`;
        const hit = (i: number) => `${pct(t[i]?.hitLong)} / ${pct(t[i]?.hitShort)}`;
        return `| ${r.name} | ${f(r.cuts![0], 4)} · ${f(r.cuts![1], 4)} | ${t[0]?.n ?? 0} | ${ls(0)} | ${ls(1)} | ${ls(2)} | ${sgn(r.base.longR)} / ${sgn(r.base.shortR)} | ${hit(0)} | ${hit(2)} | ${pct(r.base.hitLong)} / ${pct(r.base.hitShort)} |`;
      }),
    "",
  ];
}

function gateYearTable(results: FeatureResult[], years: number[]): string[] {
  const gates = results.filter((r) => r.role === "gate" && r.cuts);
  return [
    "Average R (long / short) per tercile and year. A gate qualifies on a tercile where both are ≤ −0.10R in enough years.",
    "",
    "| Gate | Year | low L / S | mid L / S | high L / S |",
    "|---|---|---|---|---|",
    ...gates.flatMap((r) =>
      years
        .filter((y) => r.yearTercile[y])
        .map((y) => {
          const ts = r.yearTercile[y]!;
          return `| ${r.name} | ${y} | ${ts.map((t) => `${sgn(t.longR, 2)} / ${sgn(t.shortR, 2)}`).join(" | ")} |`;
        }),
    ),
    "",
  ];
}

function tradeLines(bt: BacktestResult | null, h4: Candle[] | undefined, label: string): string[] {
  if (!bt || bt.trades.length === 0) return [`No ${label} trades.`, ""];
  const at = (k: number) => (h4?.[k] ? iso(h4[k]!.time + H4) : `bar ${k}`);
  return [
    "| # | Decided at | Side | Exit at | R (base) | R (stress) | P&L ($) |",
    "|---|---|---|---|---|---|---|",
    ...bt.trades.map((t, i) => `| ${i + 1} | ${at(t.k)} | ${t.side === 1 ? "LONG" : "SHORT"} | ${at(t.exitIndex)} | ${sgn(t.r)} | ${sgn(t.rStress)} | ${t.pnlUsd.toFixed(0)} |`),
    "",
  ];
}

function qualifiedSummary(stage: StudyStage): string {
  const dir = stage.results.filter((r) => r.role === "directional" && r.qualified).map((r) => r.name);
  const gates = stage.results.filter((r) => r.role === "gate" && r.qualified).map((r) => r.name);
  return `Qualifying directional features: ${dir.length ? dir.join(", ") : "none"}. Qualifying gates: ${gates.length ? gates.join(", ") : "none"}.`;
}

export function renderStudyMarkdown(o: StudyOutcome, meta: StudyRunMeta, data?: StudyData): string {
  const v = verdictOf(o);
  const n = S.phase3.nested;
  return [
    `# Confluence factor study: in-sample result (${S.inSample.start} → 2023-12-31)`,
    "",
    `**Phase 3 verdict: ${v.headline}**`,
    "",
    v.detail,
    "",
    "| Phase 3 check | Value | Pass |",
    "|---|---|---|",
    ...o.phase3.checks.map((c) => `| ${c.name} | ${checkValue(c.name, c.value)} | ${c.pass ? "yes" : "no"} |`),
    "",
    "## The run",
    "",
    `- Ran once, ${meta.ranAt}, at commit \`${meta.commit}\`, on the local research DB \`${meta.database}\`.`,
    `- Rules: [confluence-preregistration.md](confluence-preregistration.md), the 2026-11-16 rules plus addendum points 1–14. Nothing was changed after the run.`,
    `- Window: ${S.inSample.start} → ${S.inSample.endExclusive} (exclusive). Nothing from ${S.inSample.endExclusive} on was read: the loader refuses it and the CLI checks the loaded data again.`,
    `- Data: ${meta.rows} feature rows and ${meta.bars} 4h bars, ${meta.firstBar} → ${meta.lastBar} (bar open times).`,
    `- Bootstrap: moving blocks of length = horizon, ${STUDY_RUN.resamples} resamples, seed ${STUDY_RUN.seed}. Benjamini–Hochberg at q = ${S.significance.q} over ${A.bhFamily.tests} tests (${A.bhFamily.features} features × ${A.bhFamily.horizons} horizons), separately for the full and the nested selection.`,
    `- Costs: ${S.targets.feeBpsPerSide} bps fee + ${S.targets.slippageBpsPerSide} bps slippage per side (stress ×${S.targets.stressCostMultiplier}). R = 7-day outcome with a ${S.targets.stopAtr} × ATR ${S.targets.atrPeriod} stop.`,
    `- OI features are studied but excluded from the scorecard (the live OI overlap check failed, 2026-11-23).`,
    `- Runtime: ${meta.seconds.toFixed(1)} s.`,
    "",
    `## 1. Full in-sample (${S.inSample.start} → 2023-12-31)`,
    "",
    qualifiedSummary(o.full),
    "",
    ...scorecardLines(o.full),
    "### Backtest of the scorecard",
    "",
    ...backtestLines(o.full.backtest, "full in-sample"),
    "### Feature bar, all 45 features",
    "",
    "IC = Spearman with the forward log return; adj p = Benjamini–Hochberg-corrected bootstrap p. Same sign = years whose IC₇d has the pooled sign.",
    "",
    ...featureTable(o.full.results),
    "### IC₇d by year",
    "",
    ...yearIcTable(o.full.results, YEARS),
    "### 7-day R and hit rate by tercile (directional features)",
    "",
    "L / S R = average long / short R after base costs. Hit L / S = share of rows whose 7-day return is > 0 / < 0.",
    "",
    ...tercileTable(o.full.results),
    "### Gates by year",
    "",
    ...gateYearTable(o.full.results, YEARS),
    `## 2. Nested check (select ${n.selectStart} → 2021-12-31, test ${n.testStart} → 2023-12-31)`,
    "",
    "Selection rules per addendum point 1: coverage ≥ 2 years, same sign 3/3 (OI 2/2), gate 3/3. Selection targets close before 2022-01-01.",
    "",
    qualifiedSummary(o.nested),
    "",
    ...scorecardLines(o.nested),
    "### Backtest on 2022 → 2023",
    "",
    ...backtestLines(o.nested.backtest, "nested check"),
    "### Feature bar on the selection window",
    "",
    ...featureTable(o.nested.results),
    "### IC₇d by year (selection window)",
    "",
    ...yearIcTable(o.nested.results, YEARS.slice(0, 3)),
    "## 3. Trades",
    "",
    "### Full in-sample",
    "",
    ...tradeLines(o.full.backtest, data?.h4, "full in-sample"),
    "### Nested test (2022 → 2023)",
    "",
    ...tradeLines(o.nested.backtest, data?.h4, "nested test"),
  ].join("\n");
}

// ── CSV ─────────────────────────────────────────────────────────────────────
const CSV_COLUMNS = [
  "stage", "feature", "group", "role", "oi", "coverage_years", "non_null", "n",
  ...HORIZON_LABELS.map((h) => `ic_${h}`), ...HORIZON_LABELS.map((h) => `p_${h}`), ...HORIZON_LABELS.map((h) => `adj_p_${h}`),
  ...YEARS.map((y) => `year_ic_7d_${y}`),
  "cut_low", "cut_high",
  ...TERCILE.flatMap((t) => [`${t}_n`, `${t}_long_r`, `${t}_short_r`, `${t}_long_r_stress`, `${t}_short_r_stress`, `${t}_hit_long`, `${t}_hit_short`]),
  "base_long_r", "base_short_r", "base_hit_long", "base_hit_short",
  "long_tercile", "short_tercile", "no_trade_tercile", "qualified", "reasons",
];

const num = (x: number | null | undefined) => (fin(x) ? String(x) : "");
const safe = (s: string) => s.replace(/[,\n\r"]/g, ";");

function csvRow(stage: string, r: FeatureResult): string {
  return [
    stage, r.name, r.group, r.role, String(r.oi), num(r.coverageYears), num(r.nonNull), String(r.n),
    ...r.ic.map(num), ...r.p.map(num), ...r.adjP.map(num),
    ...YEARS.map((y) => num(r.yearIc[y])),
    num(r.cuts?.[0]), num(r.cuts?.[1]),
    ...[0, 1, 2].flatMap((i) => {
      const t = r.tercile[i];
      return t ? [String(t.n), num(t.longR), num(t.shortR), num(t.longRStress), num(t.shortRStress), num(t.hitLong), num(t.hitShort)] : ["0", "", "", "", "", "", ""];
    }),
    num(r.base.longR), num(r.base.shortR), num(r.base.hitLong), num(r.base.hitShort),
    r.longTercile === null ? "" : TERCILE[r.longTercile], r.shortTercile === null ? "" : TERCILE[r.shortTercile],
    r.noTradeTercile === null ? "" : TERCILE[r.noTradeTercile], String(r.qualified), safe(r.reasons.join("; ")),
  ].join(",");
}

export function renderStudyCsv(o: StudyOutcome, meta: StudyRunMeta): string {
  const v = verdictOf(o);
  return [
    `phase3_verdict,${v.headline}`,
    ...o.phase3.checks.map((c) => `phase3_check,${safe(c.name)},${c.value === null ? "" : c.value},${c.pass ? "pass" : "fail"}`),
    `run,${meta.ranAt},${meta.commit},${safe(meta.database)},rows=${meta.rows},bars=${meta.bars},resamples=${STUDY_RUN.resamples},seed=${STUDY_RUN.seed}`,
    "",
    CSV_COLUMNS.join(","),
    ...o.full.results.map((r) => csvRow("full", r)),
    ...o.nested.results.map((r) => csvRow("nested", r)),
    "",
  ].join("\n");
}
