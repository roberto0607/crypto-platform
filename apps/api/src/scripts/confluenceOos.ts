/**
 * confluenceOos.ts — the confluence study's out-of-sample exam, run ONCE,
 * exactly as pre-registered in docs/agents/confluence-oos-preregistration.md
 * (merged in #266 before any 2024+ data existed).
 *
 * Usage (from apps/api, DATABASE_URL = the local cp_conf):
 *   pnpm agent:oos --confirm-oos
 *
 * Takes no other option: the window, hypothesis, cuts, seed and resamples
 * are read from oosParams.ts, which must equal the JSON block of the doc on
 * origin/main. Before any OOS value is read it refuses to run if:
 *   - --confirm-oos is missing
 *   - DATABASE_URL is not the local cp_conf
 *   - docs/agents/confluence-oos-result.md or .csv already exists
 *   - tracked files have uncommitted changes (the report records the commit)
 *   - the pre-registration is not on origin/main or differs from oosParams
 *   - the backfill does not reach the window's end (max timestamps only)
 * Writes the .md and .csv reports; writes nothing to the database.
 */
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pool } from "../db/pool";
import { OOS_PREREGISTRATION as O } from "../agents/confluence/study/oos/oosParams";
import { assertDataReachesWindowEnd, assertNoResult, assertOosDb, parseOosArgs, verifyPreregOnMain } from "../agents/confluence/study/oos/oosGuards";
import { loadOosData, oosDataExtent } from "../agents/confluence/study/oos/oosData";
import { runOos } from "../agents/confluence/study/oos/oosEvaluate";
import { renderOosCsv, renderOosMarkdown } from "../agents/confluence/study/oos/oosReport";

const git = (root: string) => (args: string[]): string => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

async function main(): Promise<void> {
  parseOosArgs(process.argv.slice(2));
  const database = assertOosDb(process.env.DATABASE_URL);
  const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  const mdPath = join(root, "docs/agents/confluence-oos-result.md");
  const csvPath = join(root, "docs/agents/confluence-oos-result.csv");
  assertNoResult([mdPath, csvPath], existsSync);

  const g = git(root);
  if (g(["status", "--porcelain", "--untracked-files=no"]).trim()) throw new Error("tracked files have uncommitted changes: commit the runner first, so the report's commit is the code that ran");
  const commit = g(["rev-parse", "--short", "HEAD"]).trim();
  const preregSha = verifyPreregOnMain(g);
  console.log(`[oos] pre-registration on origin/main at ${preregSha}; runner at ${commit}; DB ${database}`);

  const extent = await oosDataExtent(O);
  assertDataReachesWindowEnd(extent);

  const started = Date.now();
  console.log(`[oos] ${O.window.start} → ${O.window.endExclusive} (exclusive), ${O.test.resamples} resamples, seed ${O.test.seed}`);
  const data = await loadOosData(O);
  if (data.rows.length === 0) throw new Error("no OOS feature rows in the window");
  const outcome = runOos(data, O);
  const seconds = (Date.now() - started) / 1000;
  const meta = {
    ranAt: new Date(started).toISOString().replace(/\.\d{3}Z$/, "Z"),
    commit,
    preregSha,
    database,
    rows: data.rows.length,
    bars: data.h4.length,
    seconds,
  };
  const md = renderOosMarkdown(outcome, O, meta);
  writeFileSync(mdPath, md);
  writeFileSync(csvPath, renderOosCsv(outcome, meta));
  console.log(`\n${md}`);
  console.log(`[oos] ${outcome.verdictLine}. Wrote ${mdPath} and ${csvPath} in ${seconds.toFixed(1)} s`);
}

main()
  .catch((err) => {
    console.error("[oos] failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
