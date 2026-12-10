/**
 * The OOS runner's refusals. Each one is checked before any OOS feature
 * value, return or label is read:
 * - --confirm-oos must be passed, and no other option exists
 * - DATABASE_URL must be the local cp_conf
 * - the result report must not exist yet (one run only)
 * - the pre-registration must be on origin/main, with a JSON block equal to
 *   oosParams; its commit SHA goes in the report
 * - the backfill must reach the window's end (max timestamps only)
 */
import { isDeepStrictEqual } from "node:util";
import { OOS_PREREGISTRATION, parseOosPreregistration } from "./oosParams";

export const PREREG_PATH = "docs/agents/confluence-oos-preregistration.md";
export const OOS_DB = "cp_conf";

export function parseOosArgs(argv: string[]): { confirmed: true } {
  for (const a of argv) if (a !== "--confirm-oos") throw new Error(`unknown option ${a}: the OOS run takes only --confirm-oos (everything else is pre-registered)`);
  if (!argv.includes("--confirm-oos")) throw new Error("this reads the out-of-sample data, once: pass --confirm-oos to run it");
  return { confirmed: true };
}

/** The DB name if DATABASE_URL is the local cp_conf; throws otherwise, never echoing credentials. */
export function assertOosDb(url: string | undefined): string {
  if (!url) throw new Error("DATABASE_URL is not set");
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new Error("DATABASE_URL is not a valid URL");
  }
  if (!["localhost", "127.0.0.1", "[::1]"].includes(u.hostname)) throw new Error(`the OOS run uses a local research DB only (host is ${u.hostname})`);
  const name = decodeURIComponent(u.pathname.replace(/^\//, ""));
  if (name !== OOS_DB) throw new Error(`the OOS run uses the local ${OOS_DB} only (DATABASE_URL names ${name})`);
  return name;
}

export function assertNoResult(paths: string[], exists: (p: string) => boolean): void {
  for (const p of paths) if (exists(p)) throw new Error(`${p} exists: the OOS exam runs once and never overwrites its result`);
}

/**
 * Fetches origin/main, requires the pre-registration there, and requires its
 * JSON block to equal OOS_PREREGISTRATION. Returns the SHA of the last
 * commit on origin/main that touched the doc. `git` runs at the repo root.
 */
export function verifyPreregOnMain(git: (args: string[]) => string): string {
  git(["fetch", "-q", "origin", "main"]);
  const sha = git(["log", "-1", "--format=%H", "origin/main", "--", PREREG_PATH]).trim();
  if (!sha) throw new Error(`${PREREG_PATH} is not on origin/main: merge the pre-registration before the run`);
  let doc: string;
  try {
    doc = git(["show", `origin/main:${PREREG_PATH}`]);
  } catch {
    throw new Error(`${PREREG_PATH} is not on origin/main: merge the pre-registration before the run`);
  }
  if (!isDeepStrictEqual(parseOosPreregistration(doc), JSON.parse(JSON.stringify(OOS_PREREGISTRATION)))) {
    throw new Error(`oosParams and the pre-registration on origin/main differ: the run uses the merged rules only`);
  }
  return sha;
}

/** Refuses unless the feature rows and the 4h bars reach requiredDataThrough (bar open, seconds). */
export function assertDataReachesWindowEnd(last: { lastFeatureBar: number | null; lastH4Bar: number | null }): void {
  const need = Date.parse(OOS_PREREGISTRATION.window.requiredDataThrough) / 1000;
  const iso = (t: number | null) => (t === null ? "none" : new Date(t * 1000).toISOString());
  if (last.lastFeatureBar === null || last.lastFeatureBar < need || last.lastH4Bar === null || last.lastH4Bar < need) {
    throw new Error(
      `the backfill stops short of ${OOS_PREREGISTRATION.window.requiredDataThrough}: last feature row ${iso(last.lastFeatureBar)}, last 4h bar ${iso(last.lastH4Bar)}`,
    );
  }
}
