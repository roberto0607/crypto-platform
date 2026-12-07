/**
 * confluenceStudy.ts — the confluence factor study (Phase 2), run ONCE on
 * the in-sample backfill: 2019-05-19 → 2023-12-31, 2,000 bootstrap
 * resamples, seed 20261116, exactly as pre-registered in
 * docs/agents/confluence-preregistration.md (rules + addendum points 1–14).
 *
 * Usage (from apps/api, DATABASE_URL at a LOCAL research DB, never production):
 *   pnpm agent:study [--out-dir ../../docs/agents] [--name confluence-study-in-sample]
 *
 * Writes <name>.md and <name>.csv, with the Phase 3 verdict in the first
 * lines of both, and prints the report. Reads setup_features and
 * feature_candles only; writes nothing to the database.
 *
 * Takes no window, resample or seed option. Nothing from 2024-01-01 on is
 * read: the loader refuses it and the loaded data is checked again. Refuses
 * to overwrite an existing report, so a second run can't replace the first.
 */
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pool } from "../db/pool";
import { loadStudyData } from "../agents/confluence/study/studyData";
import { runStudy } from "../agents/confluence/study/study";
import {
  STUDY_RUN,
  assertInSample,
  assertLocalResearchDb,
  parseStudyArgs,
  renderStudyCsv,
  renderStudyMarkdown,
  verdictOf,
} from "../agents/confluence/study/studyReport";

const iso = (t: number) => new Date(t * 1000).toISOString().replace(".000Z", "Z");

function gitCommit(): string {
  try {
    const sha = execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { encoding: "utf8" }).trim();
    return dirty ? `${sha} (uncommitted changes)` : sha;
  } catch {
    return "unknown";
  }
}

async function main(): Promise<void> {
  const { outDir, name } = parseStudyArgs(process.argv.slice(2));
  const database = assertLocalResearchDb(process.env.DATABASE_URL);
  const mdPath = join(outDir, `${name}.md`);
  const csvPath = join(outDir, `${name}.csv`);
  for (const p of [mdPath, csvPath]) if (existsSync(p)) throw new Error(`${p} exists: the study runs once and never overwrites its report`);

  const started = Date.now();
  const w = STUDY_RUN.window;
  console.log(`[study] ${iso(w.from)} → ${iso(w.toExclusive)} (exclusive), ${STUDY_RUN.resamples} resamples, seed ${STUDY_RUN.seed}, DB ${database}`);
  const data = await loadStudyData(w);
  assertInSample(data);
  if (data.rows.length === 0) throw new Error("no setup_features backfill rows in the window: run pnpm agent:features:backfill first");
  console.log(`[study] loaded ${data.rows.length} feature rows and ${data.h4.length} 4h bars`);

  const outcome = runStudy(data, { resamples: STUDY_RUN.resamples, seed: STUDY_RUN.seed });
  const seconds = (Date.now() - started) / 1000;
  const meta = {
    ranAt: new Date(started).toISOString().replace(/\.\d{3}Z$/, "Z"),
    commit: gitCommit(),
    database,
    rows: data.rows.length,
    bars: data.h4.length,
    firstBar: iso(data.rows[0]!.barTime),
    lastBar: iso(data.rows[data.rows.length - 1]!.barTime),
    seconds,
  };

  mkdirSync(outDir, { recursive: true });
  const md = renderStudyMarkdown(outcome, meta, data);
  writeFileSync(mdPath, md);
  writeFileSync(csvPath, renderStudyCsv(outcome, meta));
  console.log(`\n${md}`);
  console.log(`[study] Phase 3 verdict: ${verdictOf(outcome).headline}. Wrote ${mdPath} and ${csvPath} in ${seconds.toFixed(1)} s`);
}

main()
  .catch((err) => {
    console.error("[study] failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
