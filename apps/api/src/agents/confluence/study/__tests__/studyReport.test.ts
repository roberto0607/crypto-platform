/**
 * PR 2b: the run configuration, the in-sample and local-DB guards, and the
 * report + CSV (Phase 3 verdict in the first lines of both).
 */
import { describe, it, expect } from "vitest";
import { runStudy } from "../study";
import { STUDY_FEATURES } from "../studyParams";
import { STUDY_RUN, parseStudyArgs, assertInSample, assertLocalResearchDb, verdictOf, renderStudyMarkdown, renderStudyCsv, type StudyRunMeta } from "../studyReport";
import { syntheticData, T_END } from "./synthetic";

const H4 = 14_400;
const meta: StudyRunMeta = {
  ranAt: "2026-12-07T00:00:00Z",
  commit: "abc1234",
  database: "cp_conf",
  rows: 10_000,
  bars: 10_200,
  firstBar: "2019-05-19T00:00:00Z",
  lastBar: "2023-12-31T20:00:00Z",
  seconds: 12.3,
};

describe("STUDY_RUN", () => {
  it("is the pre-registered run: in-sample window, 2,000 resamples, the fixed seed", () => {
    expect(STUDY_RUN.window).toEqual({ from: Date.parse("2019-05-19T00:00:00Z") / 1000, toExclusive: Date.parse("2024-01-01T00:00:00Z") / 1000 });
    expect(STUDY_RUN.resamples).toBe(2000);
    expect(STUDY_RUN.seed).toBe(20261116);
  });
});

describe("assertInSample", () => {
  const data = syntheticData({ planted: [] });

  it("passes in-sample data", () => {
    expect(() => assertInSample(data)).not.toThrow();
  });

  it("refuses a window reaching past 2024-01-01", () => {
    expect(() => assertInSample({ ...data, window: { ...data.window, toExclusive: T_END + H4 } })).toThrow(/out of sample/);
  });

  it("refuses a candle that closes after 2024-01-01", () => {
    const last = data.h4[data.h4.length - 1]!;
    expect(() => assertInSample({ ...data, h4: [...data.h4, { ...last, time: T_END }] })).toThrow(/out of sample/);
  });

  it("refuses a row whose bar closes after 2024-01-01", () => {
    const last = data.rows[data.rows.length - 1]!;
    expect(() => assertInSample({ ...data, rows: [...data.rows, { ...last, barTime: T_END - H4 + 1 }] })).toThrow(/out of sample/);
  });
});

describe("assertLocalResearchDb", () => {
  it("accepts a local research DB and returns its name", () => {
    expect(assertLocalResearchDb("postgresql://cp:cp@localhost:5435/cp_conf")).toBe("cp_conf");
    expect(assertLocalResearchDb("postgresql://cp:cp@127.0.0.1:5435/cp_conf")).toBe("cp_conf");
  });

  it("refuses anything that isn't localhost", () => {
    expect(() => assertLocalResearchDb("postgresql://u:p@db.example.rlwy.net:1234/railway")).toThrow(/local/);
    expect(() => assertLocalResearchDb(undefined)).toThrow(/DATABASE_URL/);
  });

  it("never puts the password in its error", () => {
    try {
      assertLocalResearchDb("postgresql://u:s3cret@db.example.rlwy.net:1234/railway");
    } catch (e) {
      expect(String(e)).not.toContain("s3cret");
    }
  });
});

describe("report on an outcome with a scorecard", () => {
  const data = syntheticData({ planted: ["m_rsi14_4h", "t_d_sma50_dist", "s_fng"], seed: 5, noise: 0.2 });
  const outcome = runStudy(data, { resamples: 400 }); // 400: enough for planted features to survive BH over 135 tests
  const md = renderStudyMarkdown(outcome, meta);
  const csv = renderStudyCsv(outcome, meta);
  const lines = md.split("\n");

  it("states the Phase 3 verdict in the first lines", () => {
    expect(lines[0]).toMatch(/^# /);
    const v = verdictOf(outcome);
    expect(lines.slice(0, 4).join("\n")).toContain(`**Phase 3 verdict: ${v.headline}**`);
    expect(v.headline).toBe(outcome.phase3.pass ? "PROPOSE PHASE 3" : "BAR NOT MET");
  });

  it("lists every Phase 3 check with its value and pass/fail", () => {
    for (const c of outcome.phase3.checks) expect(md).toContain(c.name);
  });

  it("has a row for each of the 45 features in both stages", () => {
    for (const f of STUDY_FEATURES) expect(md).toContain(`| ${f.name} |`);
    const body = csv.split("\n").filter((l) => /^(full|nested),/.test(l));
    expect(body).toHaveLength(2 * STUDY_FEATURES.length);
  });

  it("names the scorecard's voters and m", () => {
    expect(outcome.full.build.verdict).toBe("scorecard");
    if (outcome.full.build.verdict !== "scorecard") return;
    for (const v of outcome.full.build.scorecard.voters) expect(md).toContain(v.name);
    expect(md).toContain(`m = ${outcome.full.build.scorecard.m}`);
  });

  it("CSV: verdict first, then the run, then one header row and the feature rows", () => {
    const c = csv.split("\n");
    expect(c[0]).toBe(`phase3_verdict,${verdictOf(outcome).headline}`);
    const header = c.find((l) => l.startsWith("stage,"))!;
    const cols = header.split(",");
    expect(cols).toEqual(expect.arrayContaining(["stage", "feature", "group", "role", "qualified", "ic_7d", "adj_p_7d", "cut_low", "cut_high", "reasons"]));
    for (const l of c.filter((l) => /^(full|nested),/.test(l))) expect(l.split(",")).toHaveLength(cols.length);
  });

  it("is deterministic", () => {
    expect(renderStudyMarkdown(outcome, meta)).toBe(md);
    expect(renderStudyCsv(outcome, meta)).toBe(csv);
  });
});

describe("report when nothing qualifies", () => {
  const outcome = runStudy(syntheticData({ planted: [], noiseFeatures: ["m_rsi14_4h"] }), { resamples: 50 });

  it("leads with 'no edge found'", () => {
    const md = renderStudyMarkdown(outcome, meta);
    expect(verdictOf(outcome).headline).toBe("NO EDGE FOUND");
    expect(md.split("\n").slice(0, 4).join("\n")).toContain("**Phase 3 verdict: NO EDGE FOUND**");
    expect(renderStudyCsv(outcome, meta).split("\n")[0]).toBe("phase3_verdict,NO EDGE FOUND");
  });
});

describe("parseStudyArgs", () => {
  it("defaults to docs/agents/confluence-study-in-sample", () => {
    expect(parseStudyArgs([])).toEqual({ outDir: "../../docs/agents", name: "confluence-study-in-sample" });
    expect(parseStudyArgs(["--out-dir", "/tmp/x", "--name", "r"])).toEqual({ outDir: "/tmp/x", name: "r" });
  });

  it("takes no window or sample options: the run is the pre-registered one", () => {
    for (const a of [["--from", "2019-01-01"], ["--to", "2025-01-01"], ["--confirm-oos"], ["--resamples", "100"], ["--seed", "1"]]) {
      expect(() => parseStudyArgs(a)).toThrow(/unknown option/);
    }
  });

  it("needs a value after --out-dir / --name", () => {
    expect(() => parseStudyArgs(["--out-dir"])).toThrow(/needs a value/);
  });
});
