/**
 * Pre-registration addendum points 12–14 (approved 2026-12-07): the tercile
 * edges, and which no-trade tercile a gate gets when more than one
 * qualifies. The merged code already did this; these tests pin it.
 */
import { describe, it, expect } from "vitest";
import { tercileOf } from "../stats";
import { gateNoTradeTercile, FULL_RULES, NESTED_RULES } from "../evaluate";

const BAD = { longR: -0.2, shortR: -0.15 }; // both sides ≤ −0.10R
const OK = { longR: 0.1, shortR: -0.3 };

/** yearTercile where tercile t is bad in the years listed for it. */
function yt(years: number[], bad: Record<0 | 1 | 2, number[]>) {
  return Object.fromEntries(years.map((y) => [y, ([0, 1, 2] as const).map((t) => (bad[t].includes(y) ? BAD : OK))]));
}

describe("point 12: tercile edges", () => {
  const cuts: [number, number] = [10, 20];

  it("a value exactly at the first cut is low", () => {
    expect(tercileOf(10, cuts)).toBe(0);
    expect(tercileOf(9.999, cuts)).toBe(0);
  });

  it("a value exactly at the second cut is middle; only above it is high", () => {
    expect(tercileOf(10.0001, cuts)).toBe(1);
    expect(tercileOf(20, cuts)).toBe(1);
    expect(tercileOf(20.0001, cuts)).toBe(2);
  });

  it("equal cuts: at the cut is low, above it is high, nothing is middle", () => {
    expect(tercileOf(5, [5, 5])).toBe(0);
    expect(tercileOf(5.0001, [5, 5])).toBe(2);
  });
});

describe("point 13: several qualifying gate terciles", () => {
  const Y = [2019, 2020, 2021, 2022, 2023];

  it("takes the tercile with more qualifying years, whichever position it is in", () => {
    // low qualifies in 4 years, high in all 5 → high
    expect(gateNoTradeTercile(yt(Y, { 0: [2019, 2020, 2021, 2022], 1: [], 2: Y }), FULL_RULES)).toBe(2);
    // middle 5, low 4 → middle
    expect(gateNoTradeTercile(yt(Y, { 0: [2020, 2021, 2022, 2023], 1: Y, 2: [] }), FULL_RULES)).toBe(1);
  });
});

describe("point 14: tie in qualifying years", () => {
  const Y = [2019, 2020, 2021, 2022, 2023];

  it("takes the lower tercile", () => {
    expect(gateNoTradeTercile(yt(Y, { 0: [], 1: [2019, 2020, 2021, 2022], 2: [2020, 2021, 2022, 2023] }), FULL_RULES)).toBe(1);
    expect(gateNoTradeTercile(yt(Y, { 0: Y, 1: Y, 2: Y }), FULL_RULES)).toBe(0);
    expect(gateNoTradeTercile(yt(Y, { 0: [2019, 2020, 2021, 2023], 1: [], 2: [2019, 2020, 2021, 2022] }), FULL_RULES)).toBe(0);
  });

  it("the same in the nested selection window (3 of 3)", () => {
    const N = [2019, 2020, 2021];
    expect(gateNoTradeTercile(yt(N, { 0: [], 1: N, 2: N }), NESTED_RULES)).toBe(1);
  });
});
