/** The OOS report on SYNTHETIC outcomes: summary of 5 lines at most, verdict first, every criterion listed. */
import { describe, it, expect } from "vitest";
import { OOS_PREREGISTRATION as O } from "../oosParams";
import { runOos } from "../oosEvaluate";
import { renderOosCsv, renderOosMarkdown, summaryLines } from "../oosReport";
import { syntheticOos } from "./oosSynthetic";

const H1 = O.hypotheses[0]!;
const meta = { ranAt: "2026-12-10T00:00:00Z", commit: "abc1234", preregSha: "896b416", database: "cp_conf", rows: 10, bars: 20, seconds: 1 };
const outcome = (signal: "planted" | "noise") => runOos(syntheticOos({ feature: H1.feature, cutHigh: H1.cutHigh, signal }), O, { resamples: 100 });

describe("oosReport", () => {
  it("has a plain-English summary of at most 5 lines, right after the verdict", () => {
    const out = outcome("planted");
    expect(summaryLines(out.results[0]!, O).length).toBeLessThanOrEqual(5);
    const md = renderOosMarkdown(out, O, meta);
    const lines = md.split("\n");
    expect(lines[2]).toBe("**Verdict: H1: PASS**");
    expect(lines[4]).toMatch(/^H1 \(l_res_1w_atr .*PASSED/);
    expect(md).toContain("All four criteria passed.");
    expect(md).toContain("`896b416`");
  });

  it("names the failed criteria on a FAIL", () => {
    const md = renderOosMarkdown(outcome("noise"), O, meta);
    expect(md).toContain("**Verdict: H1: FAIL**");
    expect(md).toMatch(/Failed criteria: 1 \(/);
    expect(md).toContain("| 2024 |");
    expect(md).toContain("| 2026 |");
  });

  it("CSV starts with the verdict and has one row per hypothesis", () => {
    const csv = renderOosCsv(outcome("planted"), meta).trim().split("\n");
    expect(csv[0]).toBe("verdict,H1: PASS");
    const header = csv[3]!.split(",");
    const row = csv[4]!.split(",");
    expect(row).toHaveLength(header.length);
    expect(row.slice(-4)).toEqual(["pass", "pass", "pass", "pass"]);
  });
});
