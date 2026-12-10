/**
 * The OOS runner's refusals, tested without a database or a real run:
 * --confirm-oos, the local cp_conf DB only, one result file only, the
 * pre-registration on origin/main and identical to oosParams, and data that
 * reaches the window's end (checked from counts / max timestamps only).
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { assertDataReachesWindowEnd, assertOosDb, assertNoResult, parseOosArgs, verifyPreregOnMain } from "../oosGuards";
import { OOS_PREREGISTRATION as O } from "../oosParams";

const doc = readFileSync(new URL("../../../../../../../../docs/agents/confluence-oos-preregistration.md", import.meta.url), "utf8");

describe("parseOosArgs", () => {
  it("refuses to run without --confirm-oos", () => {
    expect(() => parseOosArgs([])).toThrow(/--confirm-oos/);
  });

  it("accepts --confirm-oos and nothing else", () => {
    expect(parseOosArgs(["--confirm-oos"])).toEqual({ confirmed: true });
    expect(() => parseOosArgs(["--confirm-oos", "--seed", "1"])).toThrow(/unknown option --seed/);
    expect(() => parseOosArgs(["--confirm-oos", "--resamples", "10"])).toThrow(/unknown option/);
  });
});

describe("assertOosDb", () => {
  it("accepts only the local cp_conf", () => {
    expect(assertOosDb("postgresql://cp:cp@localhost:5435/cp_conf")).toBe("cp_conf");
    expect(assertOosDb("postgresql://cp:cp@127.0.0.1:5435/cp_conf")).toBe("cp_conf");
  });

  it("refuses other DBs and remote hosts, never echoing credentials", () => {
    expect(() => assertOosDb("postgresql://cp:cp@localhost:5435/cp")).toThrow(/cp_conf/);
    expect(() => assertOosDb("postgresql://cp:cp@localhost:5435/cp_conf_test")).toThrow(/cp_conf/);
    expect(() => assertOosDb("postgresql://u:secretpw@db.example.com:5432/cp_conf")).toThrow(/local/);
    try {
      assertOosDb("postgresql://u:secretpw@db.example.com:5432/cp_conf");
    } catch (e) {
      expect(String(e)).not.toContain("secretpw");
    }
    expect(() => assertOosDb(undefined)).toThrow(/not set/);
  });
});

describe("assertNoResult", () => {
  it("refuses if the result report or its CSV exists", () => {
    expect(() => assertNoResult(["a.md", "a.csv"], () => false)).not.toThrow();
    expect(() => assertNoResult(["a.md", "a.csv"], (p) => p === "a.csv")).toThrow(/runs once/);
  });
});

describe("verifyPreregOnMain", () => {
  const git = (files: Record<string, string>) => (args: string[]): string => {
    if (args[0] === "fetch") return "";
    if (args[0] === "log") return files.sha ?? "";
    if (args[0] === "show") {
      if (files.doc === undefined) throw new Error("fatal: path not in origin/main");
      return files.doc;
    }
    throw new Error(`unexpected git ${args.join(" ")}`);
  };

  it("returns the commit SHA when the doc on origin/main matches oosParams", () => {
    expect(verifyPreregOnMain(git({ doc, sha: "896b416c04717406a668c14ad794a7c735780a88" }))).toBe("896b416c04717406a668c14ad794a7c735780a88");
  });

  it("refuses when the doc is not on origin/main", () => {
    expect(() => verifyPreregOnMain(git({ sha: "" }))).toThrow(/origin\/main/);
  });

  it("refuses when the doc on origin/main differs from oosParams", () => {
    const changed = doc.replace(`"seed": ${O.test.seed}`, `"seed": 1`);
    expect(() => verifyPreregOnMain(git({ doc: changed, sha: "abc" }))).toThrow(/differ/);
  });
});

describe("assertDataReachesWindowEnd", () => {
  const need = Date.parse(O.window.requiredDataThrough) / 1000;
  it("passes when both the feature rows and the 4h bars reach the required bar", () => {
    expect(() => assertDataReachesWindowEnd({ lastFeatureBar: need, lastH4Bar: need })).not.toThrow();
  });

  it("refuses when either stops short", () => {
    expect(() => assertDataReachesWindowEnd({ lastFeatureBar: need - 14_400, lastH4Bar: need })).toThrow(/backfill/);
    expect(() => assertDataReachesWindowEnd({ lastFeatureBar: need, lastH4Bar: null })).toThrow(/backfill/);
  });
});
